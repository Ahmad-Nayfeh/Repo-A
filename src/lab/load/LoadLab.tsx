import { useMemo, useState } from 'preact/hooks';
import type { LabProps } from '../registry';
import { splitmix32 } from '../../engine/rng';
import { ageingRate } from '../../engine/thermal';
import { lossOfLifeHours, withEvKVA, SEC_RISE } from '../../engine/loading';
import { LabShell, type StepId } from '../kit/Shell';
import { Slider, Choices } from '../kit/controls';
import { LinPlot } from '../kit/LinPlot';
import { Challenge, Quiz, SourceChip, tx, type Text, type WrongEntry, type NStep, type WInput, Rx, RxS, SymProse } from '../kit/teach';
import { StepFormula, WorkedExample, CaseCard, Note, LabOverview, TopicList, Topic, HowTo } from '../kit/template';
import { later as mkLater, Locked as LockedCard } from '../kit/locked';
import { recordEvidence, itemSeed } from '../kit/evidence';
import { num } from '../kit/format';
import { store } from '../../i18n/i18n';
import { LD } from '../../data/constants';
import F from './load.texmap';
import { S, C1, C3, C6, C7, C9, C10, Q5, Q6 } from './strings';
import { s1, s2, day, pts, DAY0, C2, C2W, C4, C4W, C5, C5W, C8, C8W, PF, KIOSK, type Mode } from './model';
import { SYMS, FORMULAS, TOPICS, NOTES, HOWTO, OVERVIEW, WORKED } from './teach';

/**
 * Loading lab (summer heat and home EV charging), built from docs/labs/load.md (concept lab, predict first). Numbers from
 * src/engine/loading.ts on the validated IEC 60076-7 model (src/engine/thermal.ts, unchanged), cross-checked in
 * validation/check_load.py; tests/unit/load-lab.test.ts pins them.
 */
const deg = (x: number, f = 1) => `${num(x, f, f)} °C`;
const hhmm = (min: number) => { const m = Math.round(min) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };

function Readout({ rows }: { rows: [Text, string][] }) {
  return <dl class="k-readout">{rows.map(([l, v], i) => <div key={i}><dt><Rx t={l} /></dt><dd dir="ltr">{v}</dd></div>)}</dl>;
}
function Field({ label, children }: { label: Text; children: preact.ComponentChildren }) {
  return <div class="k-field"><span class="k-lbl"><Rx t={label} /></span>{children}</div>;
}

/**
 * Predict-first gate (as the power and tx labs, D-050): items appear one after another because a later stem or solution
 * can name an earlier answer; controls, plots and readouts open once every item has had one attempt. Opened screens and
 * attempts persist (gs.labload.open.N, gs.labload.done.N).
 */
export const screenOpen = (n: number) => store.get(`gs.labload.open.${n}`) === '1';
function useGate(screen: number, ids: string[]) {
  const key = `gs.labload.open.${screen}`;
  const [open, setOpen] = useState(() => store.get(key) === '1');
  const dKey = `gs.labload.done.${screen}`;
  const [done, setDone] = useState<string[]>(() => { try { return JSON.parse(store.get(dKey) || '[]') as string[]; } catch { return []; } });
  const mark = (id: string) => setDone((d) => {
    const n = d.includes(id) ? d : [...d, id];
    store.set(dKey, JSON.stringify(n));
    if (ids.every((x) => n.includes(x))) { store.set(key, '1'); setOpen(true); }
    return n;
  });
  return { open, mark, done: (id: string) => open || done.includes(id) };
}
function Predict({ children }: { children: preact.ComponentChildren }) {
  return <div class="k-predict"><p class="k-note"><Rx t={S.predict} /></p>{children}</div>;
}
function Locked() { return <p class="k-note k-locked" data-test="locked"><Rx t={S.locked} /></p>; }
const mcqAns = (skill: string, mark: (id: string) => void) => (id: string, ok: boolean) => { recordEvidence(skill, ok, `load.${id}`); mark(id); };
const YesNo = ({ name, v, set }: { name: string; v: boolean; set: (b: boolean) => void }) => (
  <Field label={S.kioskL}><Choices name={name} value={v ? 'y' : 'n'} options={[{ id: 'y', label: tx(S.yes) }, { id: 'n', label: tx(S.no) }]} onChange={(x) => set(x === 'y')} /></Field>
);
const flat = (y: number, x1 = 24): [number, number][] => [[0, y], [x1, y]];

function Screen1() {
  const [K, setK] = useState(1);
  const [a, setA] = useState(43.4);
  const [kiosk, setKiosk] = useState(false);
  const r = s1(K, a, kiosk);
  const g = useGate(1, ['c1', 'c2']);
  return (
    <>
      <p><Rx t={S.intro1} /> <SourceChip c={LD.secRise} /> <a href="#/lab/tx?s=3"><Rx t={S.toTx} /></a></p>
      <p class="k-note" data-test="honest"><Rx t={S.honest} /></p>
      <Predict>
        <Quiz items={[C1]} onAnswer={mcqAns('load.hs', g.mark)} />
        {g.done('c1') && <Challenge prompt={<p><RxS t={S.c2} /></p>} enStem={S.c2.en} answer={C2} absTol={0.3} unit="°C" skill="load.hs" item="load.c2" test="c2" onTry={() => g.mark('c2')}
          wrongMap={[{ value: C2W.rated, why: S.w2rated, absTol: 0.3 }, { value: C2W.noGrad, why: S.w2grad, absTol: 0.3 }, { value: C2W.addRated, why: S.w2add, absTol: 0.3 }, { value: C2W.iecRef, why: S.w2iec, absTol: 0.3 }]}
          solution={<p><RxS t={S.c2s} /> <SourceChip c={LD.riyadh} /></p>} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <Slider label={tx(S.kL)} value={K} min={0} max={1.5} step={0.05} unit="" frac={2} onChange={(v) => setK(Math.round(v * 100) / 100)} test="k1" />
        <Slider label={tx(S.aL)} value={a} min={20} max={50} step={0.1} unit="°C" frac={1} onChange={(v) => setA(Math.round(v * 10) / 10)} test="a1" />
        <YesNo name="kiosk1" v={kiosk} set={setKiosk} />
        <LinPlot x={[0, 1.5]} y={[20, 180]} xStep={0.25} yStep={20} xLabel={tx(S.xK)} yLabel={tx(S.yT)} title={tx(S.plotHs)}
          desc={`K ${num(K, 2)}, ${tx(S.aL)} ${deg(a)}: ${tx(S.hsL)} ${deg(r.thetaH)}`}
          series={[
            ...r.curves.map((c, i) => ({ id: `a${i}`, pts: c, cls: ['c3', 'c2', 'c4'][i]!, label: `${tx(S.air)} ${[25, 35, 45][i]} °C` })),
            { id: 'r98', pts: flat(98, 1.5), cls: 'c1', label: tx(S.m98), dash: true },
            { id: 'r120', pts: flat(120, 1.5), cls: 'c1', label: tx(S.m120), dash: true },
          ]}
          dots={[{ x: K, y: r.thetaH, cls: 'c1' }]} />
        <Readout rows={[[S.toL, deg(r.thetaO)], [S.hsL, deg(r.thetaH)], [S.vL, num(r.v, 3)]]} />
        <p class="k-note"><Rx t={S.kioskNote} /> <SourceChip c={LD.kiosk} /></p>
        <p class="k-note"><Rx t={S.limNote} /> <SourceChip c={LD.limits} /></p>
        <p><SourceChip c={LD.grad} /> <SourceChip c={LD.onan} /></p>
      </>}
    </>
  );
}

function Screen2() {
  const [th, setTh] = useState(104);
  const r = s2(th);
  const g = useGate(2, ['c3', 'c4', 'c5']);
  return (
    <>
      <p><Rx t={S.intro2} /> <SourceChip c={LD.ageing} /></p>
      <p class="k-note" data-test="honest"><Rx t={S.honest} /></p>
      <Predict>
        <Quiz items={[C3]} onAnswer={mcqAns('load.age', g.mark)} />
        {g.done('c3') && <Challenge prompt={<p><RxS t={S.c4} /></p>} enStem={S.c4.en} answer={C4} tol={0.02} unit="" skill="load.age" item="load.c4" test="c4" onTry={() => g.mark('c4')}
          wrongMap={[{ value: C4W.lin, why: S.w4lin }, { value: C4W.ratio, why: S.w4ratio }, { value: C4W.up, why: S.w4up }, { value: C4W.ten, why: S.w4ten }]} solution={<p><RxS t={S.c4s} /></p>} />}
        {g.done('c4') && <Challenge prompt={<p><RxS t={S.c5} /></p>} enStem={S.c5.en} answer={C5} tol={0.02} unit="h" skill="load.age" item="load.c5" test="c5" onTry={() => g.mark('c5')}
          wrongMap={[{ value: C5W.avg, why: S.w5avg }, { value: C5W.day, why: S.w5day }, { value: C5W.peakOnly, why: S.w5peak }]} solution={<p><RxS t={S.c5s} /></p>} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <Slider label={tx(S.thL)} value={th} min={80} max={128} step={1} unit="°C" frac={0} onChange={setTh} test="th2" />
        <LinPlot x={[80, 128]} y={[0, 32]} xStep={8} yStep={8} xLabel={tx(S.xTh)} yLabel={tx(S.yV)} title={tx(S.plotV)}
          desc={`${deg(th, 0)}: V ${num(r.v, 3)}; ${tx(S.upL)} ${num(r.vUp, 3)}`}
          series={[{ id: 'kr', pts: r.kraft, cls: 'c1', label: tx(S.kraftL) }, { id: 'up', pts: r.up, cls: 'c3', label: tx(S.upL), dash: true }]}
          markers={[{ x: 98, cls: 'c2', label: '98 °C' }]} dots={[{ x: th, y: r.v, cls: 'c1' }]} />
        <Readout rows={[[S.vL, num(r.v, 3)], [S.vUpL, num(r.vUp, 3)], [S.dayL, `${num(r.v, 3)} ${tx(S.daysU)}`]]} />
        <p class="k-note"><Rx t={S.paperNote} /> <SourceChip c={LD.secRise} /></p>
      </>}
    </>
  );
}

function DayPlots({ r, base, title }: { r: ReturnType<typeof day>; base?: ReturnType<typeof day>; title: Text }) {
  const yMax = Math.max(120, Math.ceil((Math.max(r.maxH, base?.maxH ?? 0) + 5) / 20) * 20);
  // the air can fall below 20 °C at the slider minimum (−10 K): the frame starts 10 K lower then, so no curve is clamped (review LOAD m-5)
  const yMin = Math.min(...r.thetaA, ...(base?.thetaA ?? [])) < 20 ? 0 : 20;
  const kMax = Math.max(1.2, Math.ceil(Math.max(r.maxK, base?.maxK ?? 0) * 5) / 5);
  return (
    <>
      <LinPlot x={[0, 24]} y={[yMin, yMax]} xStep={3} yStep={20} xLabel={tx(S.xH)} yLabel={tx(S.yTemp)} title={tx(title)}
        desc={`${tx(S.maxHL)} ${deg(r.maxH)} ${tx(S.atL)} ${hhmm(r.atMin)}${base ? `; ${tx(S.baseL)} ${deg(base.maxH)}` : ''}`}
        series={[
          { id: 'air', pts: pts(r.thetaA), cls: 'c3', label: tx(S.airL) },
          { id: 'oil', pts: pts(r.thetaO), cls: 'c2', label: tx(S.oilL) },
          ...(base ? [{ id: 'hb', pts: pts(base.thetaH), cls: 'c4', label: `${tx(S.hsL)}: ${tx(S.baseL)}`, dash: true }] : []),
          { id: 'hs', pts: pts(r.thetaH), cls: 'c1', label: tx(S.hsL) },
          { id: 'r120', pts: flat(120), cls: 'c4', label: tx(S.m120), dash: true },
        ]}
        markers={[{ x: r.atMin / 60, cls: 'c1', label: hhmm(r.atMin) }]} />
      <LinPlot x={[0, 24]} y={[0, kMax]} xStep={3} yStep={0.2} xLabel={tx(S.xH)} yLabel={tx(S.yK)} title={tx(S.plotK)}
        desc={`${tx(S.maxKL)} ${num(r.maxK, 3)}${base ? `; ${tx(S.baseL)} ${num(base.maxK, 3)}` : ''}`}
        series={[...(base ? [{ id: 'kb', pts: pts(base.k), cls: 'c4', label: tx(S.baseL), dash: true }] : []), { id: 'k', pts: pts(r.k), cls: 'c1', label: base ? tx(S.withL) : tx(S.yK) }, { id: 'k1', pts: flat(1), cls: 'c3', label: 'K = 1', dash: true }]} />
    </>
  );
}

function Screen3() {
  const [peak, setPeak] = useState(DAY0.peak);
  const [dA, setDA] = useState(0);
  const [kiosk, setKiosk] = useState(true);
  const g = useGate(3, ['c6', 'c7']);
  const r = useMemo(() => (g.open ? day({ ...DAY0, peak, dA, kiosk }) : null), [g.open, peak, dA, kiosk]);
  return (
    <>
      <p><Rx t={S.intro3} /> <SourceChip c={LD.riyadh} /> <SourceChip c={LD.loadShape} /> <SourceChip c={LD.dayShape} /></p>
      <p class="k-note" data-test="honest"><Rx t={S.honest} /></p>
      <Predict>
        <Quiz items={[C6]} onAnswer={mcqAns('load.day', g.mark)} />
        {g.done('c6') && <Quiz items={[C7]} onAnswer={mcqAns('load.day', g.mark)} />}
      </Predict>
      {!g.open || !r ? <Locked /> : <>
        <Slider label={tx(S.peakL)} value={peak} min={0.5} max={1.2} step={0.05} unit="" frac={2} onChange={(v) => setPeak(Math.round(v * 100) / 100)} test="peak3" />
        <Slider label={tx(S.dAL)} value={dA} min={-10} max={6} step={1} unit="K" frac={0} onChange={setDA} test="da3" />
        <YesNo name="kiosk3" v={kiosk} set={setKiosk} />
        <DayPlots r={r} title={S.plotDay} />
        <Readout rows={[[S.maxHL, `${deg(r.maxH)} · ${hhmm(r.atMin)}`], [S.maxKL, num(r.maxK, 3)], [S.lolL, `${num(r.lolMin / 1440, 3)} ${tx(S.lolU)}`]]} />
        <p class="k-note"><Rx t={S.dayNote} /> <SourceChip c={LD.onan} /></p>
      </>}
    </>
  );
}

function Screen4() {
  const [n, setN] = useState(40);
  const [kw, setKw] = useState(7.4);
  const [mode, setMode] = useState<Mode>('now');
  const g = useGate(4, ['c8', 'c9', 'c10']);
  const base = useMemo(() => (g.open ? day(DAY0) : null), [g.open]);
  const r = useMemo(() => (g.open ? day({ ...DAY0, n, kw, mode }) : null), [g.open, n, kw, mode]);
  return (
    <>
      <p><Rx t={S.intro4} /> <SourceChip c={LD.ev} /> <SourceChip c={LD.evDay} /></p>
      <p class="k-note" data-test="honest"><Rx t={S.honest} /></p>
      <Predict>
        <Challenge prompt={<p><RxS t={S.c8} /></p>} enStem={S.c8.en} answer={C8} tol={0.01} unit="kVA" skill="load.ev" item="load.c8" test="c8" onTry={() => g.mark('c8')}
          wrongMap={[{ value: C8W.arith, why: S.w8arith }, { value: C8W.slow, why: S.w8slow }, { value: C8W.kvaArith74, why: S.w8slow }]} solution={<p><RxS t={S.c8s} /></p>} />
        {g.done('c8') && <Quiz items={[C9]} onAnswer={mcqAns('load.ev', g.mark)} />}
        {g.done('c9') && <Quiz items={[C10]} onAnswer={mcqAns('load.ev', g.mark)} />}
      </Predict>
      {/* the day plots and readouts state C2's 106.4 °C and C6's peak time: they wait for screens 1–3 (review LOAD m-12) */}
      {!g.open || !r || !base ? <Locked /> : ![1, 2, 3].every(screenOpen) ? <p class="k-note" data-test="need-123"><Rx t={S.need123} /></p> : <>
        <Slider label={tx(S.nL)} value={n} min={0} max={60} step={1} unit="" frac={0} onChange={setN} test="n4" />
        <Field label={S.kwL}><Choices name="kw" value={String(kw)} options={[7.4, 11].map((k) => ({ id: String(k), label: `${k} kW` }))} onChange={(v) => setKw(Number(v))} /></Field>
        <Field label={S.modeL}><Choices name="mode" value={mode} options={[{ id: 'now', label: tx(S.now) }, { id: 'managed', label: tx(S.managed) }]} onChange={(v) => setMode(v as Mode)} /></Field>
        <DayPlots r={r} base={base} title={S.plotDay} />
        <Readout rows={[
          [S.maxKL, num(r.maxK, 3)], [S.maxHL, `${deg(r.maxH)} · ${hhmm(r.atMin)}`], [S.lolL, `${num(r.lolMin / 1440, 3)} ${tx(S.lolU)}`],
          [S.diffL, `${r.maxH >= base.maxH ? '+' : '−'}${num(Math.abs(r.maxH - base.maxH), 1)} K · ×${num(r.lolMin / base.lolMin, 2)}`],
        ]} />
        <p class="k-note"><Rx t={S.evNote} /></p>
      </>}
    </>
  );
}

/**
 * Worked examples (docs/labs/load.md §4; teaching rule 4, D-100): every input first with its usual source, then the steps
 * in symbols; each numeric line is computed from the rounded numbers it prints (review r3 m-2). The SEC 500 kVA unit:
 * P_0 0.75 kW, P_k 4.7 kW (SEC maximum losses), Δθ_or 45 K, Δθ_hr 18 K, IEC 60076-7 Table 5 exponents.
 */
const rd = (x: number, f: number) => Number(num(x, f, f).replace('−', '-'));
const inSteady = (K: number, a: number): WInput[] => [
  { sym: 'K', value: num(K, 1, 1), unit: '', src: 'survey' }, { sym: 'θ_a', value: num(a, 0), unit: '°C', src: 'survey' },
  { sym: 'P_0', value: '0.75', unit: 'kW', src: 'test', note: { ar: '(الحدّ الأعلى في مواصفة SEC)', en: '(SEC maximum)' }, chip: LD.secRise }, { sym: 'P_k', value: '4.7', unit: 'kW', src: 'test', note: { ar: '(الحدّ الأعلى في مواصفة SEC)', en: '(SEC maximum)' } },
  { sym: 'Δθ_or', value: String(SEC_RISE.dThetaOr), unit: 'K', src: 'planning' }, { sym: 'Δθ_hr', value: String(SEC_RISE.dThetaHr), unit: 'K', src: 'planning' },
  { sym: 'x', value: '0.8', unit: '', src: 'standard', chip: LD.onan }, { sym: 'y', value: '1.6', unit: '', src: 'standard' },
  { sym: 'θ_ref', value: '98', unit: '°C', src: 'standard', chip: LD.ageing }, { sym: 'Δθ_d', value: '6', unit: 'K', src: 'standard' },
];
function steps(K: number, a: number): NStep[] {
  const r = rd(4.7 / 0.75, 3), ratio = rd((1 + K * K * r) / (1 + r), 4);
  const oil = rd(SEC_RISE.dThetaOr * Math.pow(ratio, 0.8), 2), grad = rd(SEC_RISE.dThetaHr * Math.pow(K, 1.6), 2), h = rd(a + oil + grad, 2);
  return [
    { label: S.st[0]!, sym: 'R = P_k/P_0', formula: '4.7 kW/0.75 kW', value: r, unit: '', frac: 3, absTol: 0.01 },
    { label: S.st[1]!, sym: '(1 + K²·R)/(1 + R)', formula: `(1 + ${num(K, 2)}² × ${num(r, 3)})/(1 + ${num(r, 3)})`, value: ratio, unit: '', frac: 4, absTol: 0.002 },
    { label: S.st[2]!, sym: 'Δθ_or·[(1 + K²·R)/(1 + R)]^x', formula: `45 K × ${num(ratio, 4)}^0.8`, value: oil, unit: 'K', frac: 2, absTol: 0.1 },
    { label: S.st[3]!, sym: 'Δθ_hr·K^y', formula: `18 K × ${num(K, 2)}^1.6`, value: grad, unit: 'K', frac: 2, absTol: 0.1 },
    { label: S.st[4]!, sym: 'θ_h = θ_a + Δθ_or·[(1 + K²·R)/(1 + R)]^x + Δθ_hr·K^y', formula: `${num(a, 1)} + ${num(oil, 2)} + ${num(grad, 2)}`, value: h, unit: '°C', frac: 2, absTol: 0.15 },
    { label: S.st[5]!, sym: 'V = 2^((θ_h − θ_ref)/Δθ_d)', formula: `2^((${num(h, 2)} − 98)/6)`, value: Math.pow(2, (h - 98) / 6), unit: '', frac: 3, tol: 0.02 },
  ];
}
export { steps as steadyWorked };
const IN_EV: WInput[] = [
  { sym: 'S_0', value: '320', unit: 'kVA', src: 'survey' }, { sym: 'cos φ_0', value: '0.85', unit: '', src: 'survey', note: { ar: '(متأخر)', en: '(lagging)' } },
  { sym: 'n', value: '8', unit: '', src: 'planning' }, { sym: 'P_ch', value: '7.4', unit: 'kW', src: 'datasheet', chip: LD.ev },
];
export function evSteps(): NStep[] {
  const sn = rd(Math.sqrt(1 - 0.85 * 0.85), 5), p = rd(320 * 0.85 + 8 * 7.4, 1), q = rd(320 * sn, 2);
  return [
    { label: S.stEv[0]!, sym: 'P = S_0·cos φ_0 + n·P_ch', formula: '320 × 0.85 + 8 × 7.4', value: p, unit: 'kW', frac: 1 },
    { label: S.stEv[1]!, sym: 'Q = S_0·sin φ_0', formula: `320 × ${num(sn, 5)}`, value: q, unit: 'kvar', frac: 2 },
    { label: S.stEv[2]!, sym: 'S_new = √(P² + Q²)', formula: `√(${num(p, 1)}² + ${num(q, 2)}²)`, value: Math.hypot(p, q), unit: 'kVA', frac: 2, absTol: 0.5 },
  ];
}

/** Seeded numeric item (Q1–Q4). */
interface Made { prompt: Text; answer: number; wrong: WrongEntry[]; solution: string; skill: string; unit: string; tol: number }
function SeededQ({ id, make }: { id: string; make: (r: () => number) => Made }) {
  const [seed, setSeed] = useState(() => itemSeed(id));
  const g = splitmix32(seed);
  const q = make(() => g() / 4294967296);
  return (
    <div>
      <Challenge key={seed} prompt={<p><RxS t={q.prompt} /></p>} enStem={q.prompt.en} answer={q.answer} unit={q.unit} tol={q.tol} skill={q.skill} item={`${id}:${seed}`}
        wrongMap={q.wrong.filter((w) => Math.abs(w.value - q.answer) > Math.max(q.tol * 1.5, 0.005) * Math.abs(q.answer))} solution={<p class="k-ltr"><SymProse s={q.solution} /></p>} />
      <button class="ghost" onClick={() => setSeed(itemSeed(id, true))}><Rx t={S.newQ} /></button>
    </div>
  );
}
const pick = <T,>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;

export function q1(r: () => number): Made {
  let a = 30 + 0.5 * Math.floor(r() * 37); const kiosk = r() < 0.5; // 30…48 °C
  // near the design air without a kiosk the key is within 1 % of 98 °C, W-02's value: move the air 2 K up (review LOAD m-2)
  if (!kiosk && Math.abs(a - 35) < 1) a += 2;
  const rise = SEC_RISE.dThetaOr + (kiosk ? KIOSK : 0) + SEC_RISE.dThetaHr, ans = a + rise;
  return { prompt: S.q1(a, kiosk), answer: ans, skill: 'load.hs', unit: '°C', tol: 0.002,
    wrong: [{ value: 98, why: S.w2rated }, { value: a + SEC_RISE.dThetaOr + (kiosk ? KIOSK : 0), why: S.w2grad }, { value: 98 + a, why: S.w2add }],
    solution: `θ_h = ${num(a, 1)} + ${num(SEC_RISE.dThetaOr + (kiosk ? KIOSK : 0), 1)} + ${SEC_RISE.dThetaHr} = ${num(ans, 1)} °C` };
}
export function q2(r: () => number): Made {
  // 86…130 °C without 97–99 and 103–105, where the linear or 10-degree model lands within 3 % of the key (review LOAD m-2)
  const TH = Array.from({ length: 45 }, (_, k) => 86 + k).filter((t) => !(t >= 97 && t <= 99) && !(t >= 103 && t <= 105) && t !== 107); // 107: C4's case
  const th = pick(r, TH);
  const v = ageingRate(th, 'kraft');
  return { prompt: S.q2(th), answer: v, skill: 'load.age', unit: '', tol: 0.02,
    wrong: [{ value: 1 + (th - 98) / 6, why: S.w4lin }, { value: ageingRate(th, 'upgraded'), why: S.w4up }, { value: Math.pow(2, (th - 98) / 10), why: S.w4ten }],
    solution: `(${th} − 98)/6 = ${num((th - 98) / 6, 3)};  V = 2^${num((th - 98) / 6, 3)} = ${num(v, 3)}` };
}
export function q3(r: () => number): Made {
  let h = pick(r, [1, 2, 3, 4] as const), t1 = pick(r, [104, 110, 116] as const);
  const t2 = pick(r, [80, 86, 92] as const);
  if (h === 2 && t1 === 110 && t2 === 92) { h = 3; t1 = 116; } // C5's case
  const ans = lossOfLifeHours([[h, t1], [24 - h, t2]]);
  return { prompt: S.q3(h, t1, t2), answer: ans, skill: 'load.age', unit: 'h', tol: 0.02,
    wrong: [{ value: 24 * ageingRate((h * t1 + (24 - h) * t2) / 24, 'kraft'), why: S.w5avg }, { value: 24, why: S.w5day }, { value: h * ageingRate(t1, 'kraft'), why: S.w5peak }],
    solution: `L = ${h} × ${num(ageingRate(t1, 'kraft'), 3)} + ${24 - h} × ${num(ageingRate(t2, 'kraft'), 3)} = ${num(ans, 2)} h` };
}
export function q4(r: () => number): Made {
  let s: number, n: number, kw: number;
  // redraw while adding kW to kVA (W-08) lands within 2 % of the vector sum, four times the 0.5 % tolerance (review LOAD m-2)
  for (let k = 0; ; k++) {
    s = pick(r, [300, 350, 400, 450] as const); n = 5 + Math.floor(r() * 11); kw = pick(r, [7.4, 11] as const);
    if (s === 400 && n === 10 && kw === 11) { s = 350; n = 12; } // C8's case
    if (k > 60 || Math.abs(s + n * kw - withEvKVA(s, PF, n * kw)) >= 0.02 * withEvKVA(s, PF, n * kw)) break;
  }
  const ans = withEvKVA(s, PF, n * kw), p = s * PF + n * kw, q = s * Math.sqrt(1 - PF * PF);
  return { prompt: S.q4(s, n, kw), answer: ans, skill: 'load.ev', unit: 'kVA', tol: 0.005,
    wrong: [{ value: s + n * kw, why: S.w8arith }],
    solution: `P = ${s} × 0.85 + ${num(n * kw, 1)} = ${num(p, 1)} kW;  Q = ${num(q, 1)} kvar;  |S| = √(P² + Q²) = ${num(ans, 1)} kVA` };
}

export default function LoadLab({ go, screen }: LabProps) {
  const [step, setStep] = useState<StepId>('try');
  const [scr, setScr] = useState(() => (screen && /^[1-4]$/.test(screen) ? Number(screen) - 1 : 0));
  const tryStep = (
    <>
      <Field label={S.scrL}><Choices name="screen" value={String(scr)} options={S.scr.map((s, i) => ({ id: String(i), label: `${i + 1} · ${tx(s)}` }))} onChange={(v) => setScr(Number(v))} /></Field>
      {scr === 0 && <Screen1 />}
      {scr === 1 && <Screen2 />}
      {scr === 2 && <Screen3 />}
      {scr === 3 && <Screen4 />}
    </>
  );
  // «افهم», «تحقّق» and «للمتقدمين» parts open with the screen whose items they cue (review LOAD m-3)
  const op = [1, 2, 3, 4].map((n) => step !== 'try' && screenOpen(n));
  const lu = mkLater(), lc = mkLater();
  const goScr = (n: number) => { setScr(n - 1); setStep('try'); };
  const sf = (k: string) => <StepFormula f={FORMULAS[k]!} math={F} syms={SYMS} open={screenOpen} />;
  // teaching template (rule 10, D-100): topics, one section each, then how to use. Titles, transition lines and case cards
  // are open; the prose, formulas, notes and worked examples of a topic wait for its screen. E1 ends in V, the key of
  // C3/C4, so it waits for screen 2 as well (review LOAD m-3)
  const understand = (
    <>
      <TopicList topics={(['hs', 'age', 'day', 'ev'] as const).map((id) => ({ id, title: TOPICS[id].title }))} />
      <Topic id="hs" n={1} title={TOPICS.hs.title}>
        <CaseCard {...TOPICS.hs.case} test="case-hs" />
        {op[0] ? <div data-test="u-hs">
          <p><RxS t={S.u[0]!} /></p><p><RxS t={S.u[1]!} /></p>
          {sf('r')}{sf('hs')}
          <Note kind="assume"><p><RxS t={S.honest} /> <SourceChip c={LD.secRise} /></p></Note>
          <Note kind="note"><p><RxS t={S.kioskNote} /> <SourceChip c={LD.kiosk} /></p><p><RxS t={S.limNote} /> <SourceChip c={LD.limits} /></p></Note>
          {op[1] ? <WorkedExample title={S.E1} intro={WORKED.e1} inputs={inSteady(0.7, 35)} steps={steps(0.7, 35)} blank={[]} /> : lu(2)}
        </div> : lu(1)}
      </Topic>
      <Topic id="age" n={2} title={TOPICS.age.title} bridge={TOPICS.age.bridge}>
        <CaseCard {...TOPICS.age.case} test="case-age" />
        {op[1] ? <div data-test="u-age">
          <p><RxS t={S.u[2]!} /></p>
          {sf('v')}{sf('l')}
          <Note kind="assume"><p><RxS t={NOTES.kraft} /> <SourceChip c={LD.ageing} /></p><p><RxS t={S.paperNote} /> <SourceChip c={LD.secRise} /></p></Note>
          {op[0] ? <WorkedExample title={S.E2} intro={WORKED.e2} inputs={inSteady(1.2, 30)} steps={steps(1.2, 30)} blank={[2, 3, 4, 5]} onDone={(ok) => recordEvidence('load.hs', ok, 'load.e2')} /> : lu(1)}
        </div> : lu(2)}
      </Topic>
      <Topic id="day" n={3} title={TOPICS.day.title} bridge={TOPICS.day.bridge}>
        <CaseCard {...TOPICS.day.case} test="case-day" />
        {op[2] ? <div data-test="u-day">
          <p><RxS t={S.u[3]!} /></p>
          {sf('o')}
          <Note kind="note"><p><RxS t={NOTES.step} /> <SourceChip c={LD.onan} /></p></Note>
          <Note kind="assume"><p><RxS t={S.dayNote} /> <SourceChip c={LD.riyadh} /> <SourceChip c={LD.loadShape} /></p></Note>
        </div> : lu(3)}
      </Topic>
      <Topic id="ev" n={4} title={TOPICS.ev.title} bridge={TOPICS.ev.bridge}>
        <CaseCard {...TOPICS.ev.case} test="case-ev" />
        {op[3] ? <div data-test="u-ev">
          <p><RxS t={S.u[4]!} /></p>
          {sf('sev')}
          <Note kind="note"><p><RxS t={NOTES.evPf} /></p></Note>
          <Note kind="assume"><p><RxS t={S.evNote} /> <SourceChip c={LD.ev} /></p></Note>
          <WorkedExample title={S.E3} intro={WORKED.e3} inputs={IN_EV} steps={evSteps()} blank={[2]} />
        </div> : lu(4)}
      </Topic>
      <LockedCard need={lu} screens={S.scr} done={screenOpen} onGo={goScr} />
      <HowTo items={HOWTO} />
    </>
  );
  const check = (
    <>
      {op[0] ? <SeededQ id="load.q1" make={q1} /> : lc(1)}
      {op[1] ? <><SeededQ id="load.q2" make={q2} /><SeededQ id="load.q3" make={q3} /></> : lc(2)}
      {op[2] ? <Quiz items={[Q5]} onAnswer={(id, ok) => recordEvidence('load.day', ok, `load.${id}`)} /> : lc(3)}
      {op[3] ? <><SeededQ id="load.q4" make={q4} /><Quiz items={[Q6]} onAnswer={(id, ok) => recordEvidence('load.ev', ok, `load.${id}`)} /></> : lc(4)}
      <LockedCard need={lc} screens={S.scr} done={screenOpen} onGo={goScr} />
    </>
  );
  const o = (n: number) => screenOpen(n);
  const advanced = (
    <>
      <p><Rx t={S.adv.onan} /></p>
      {o(3) && <p><RxS t={S.adv.tau} /> <SourceChip c={LD.onan} /></p>}
      <p><Rx t={S.adv.method} /></p>
      {o(2) && <p><Rx t={S.adv.paper} /> <SourceChip c={LD.ageing} /></p>}
      {o(1) && <p><Rx t={S.adv.sec} /> <SourceChip c={LD.secRise} /></p>}
      {!(o(1) && o(2) && o(3)) && <p class="k-note" data-test="adv-later"><Rx t={S.adv.later} /></p>}
    </>
  );
  const inGrid = (
    <>
      <p><Rx t={S.grid.g1} /> <SourceChip c={LD.loadShape} /></p>
      <a class="btn ghost" href="#/play?v=1&s=6&d=normal"><Rx t={S.grid.open} /></a>
      <p class="k-note"><Rx t={S.grid.note} /></p>
      <p class="k-note"><Rx t={S.honest} /></p>
      <p><a href="#/lab/tx"><Rx t={S.toTx} /></a></p>
    </>
  );
  return <LabShell title={tx(S.title)} overview={<LabOverview what={OVERVIEW} syms={SYMS} open={screenOpen} />} fromGame={false} step={step} onStep={setStep} go={go} steps={{ try: tryStep, understand, check }} advanced={advanced} inGrid={inGrid} />;
}
