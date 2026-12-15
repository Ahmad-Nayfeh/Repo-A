import { useMemo, useState } from 'preact/hooks';
import type { LabProps } from '../registry';
import { splitmix32 } from '../../engine/rng';
import { deltaToStar, type Seq } from '../../engine/threephase';
import { c, abs } from '../../engine/math/complex';
import { LabShell, type StepId } from '../kit/Shell';
import { Slider, Choices } from '../kit/controls';
import { LinPlot } from '../kit/LinPlot';
import { Phasors, type Arrow } from '../kit/Phasors';
import { Challenge, Quiz, tx, type Text, type WrongEntry, type NStep, type WInput, Rx, RxS, SymProse } from '../kit/teach';
import { StepFormula, WorkedExample, CaseCard, Note, LabOverview, TopicList, Topic, HowTo, VariantTable } from '../kit/template';
import { later as mkLater, Locked as LockedCard } from '../kit/locked';
import { recordEvidence, itemSeed } from '../kit/evidence';
import { num } from '../kit/format';
import { store } from '../../i18n/i18n';
import F from './3ph.texmap';
import { S, C1, C4, C6, Q2 } from './strings';
import { yd, neutral, powerCase, ang, U_PH } from './model';
import { SYMS, FORMULAS, TOPICS, NOTES, HOWTO, OVERVIEW, WORKED, VARIANTS } from './teach';

/**
 * Three-phase lab, built from docs/labs/3ph.md (concept lab, predict first). Numbers from src/engine/threephase.ts,
 * cross-checked in validation/check_3ph.py; tests/unit/3ph-lab.test.ts pins the lab values.
 */
const deg = (x: number) => `${num(x, 1)}°`;
const pol = (m: number, a: number, u: string) => `${num(m, 2)} ${u} ∠${deg(a)}`;

function Readout({ rows }: { rows: [Text, string][] }) {
  return <dl class="k-readout">{rows.map(([l, v], i) => <div key={i}><dt><Rx t={l} /></dt><dd dir="ltr">{v}</dd></div>)}</dl>;
}
function Field({ label, children }: { label: Text; children: preact.ComponentChildren }) {
  return <div class="k-field"><span class="k-lbl"><Rx t={label} /></span>{children}</div>;
}

/**
 * Predict-first gate (review T-I3): a screen's check items come first; its controls, drawings and readouts open once every
 * item has had one attempt, so first-try evidence measures prediction, not reading. Opened screens stay open (gs.lab3ph.open.N).
 */
export const screenOpen = (n: number) => store.get(`gs.lab3ph.open.${n}`) === '1';
function useGate(screen: number, ids: string[]) {
  const key = `gs.lab3ph.open.${screen}`;
  const [open, setOpen] = useState(() => store.get(key) === '1');
  const dKey = `gs.lab3ph.done.${screen}`; // attempts survive switching screens (round-5 Minor)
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

function Screen1() {
  const [conn, setConn] = useState<'Y' | 'D'>('Y');
  const [seq, setSeq] = useState<Seq>('ABC');
  const r = yd(conn, seq);
  const vMax = 420, iMax = conn === 'Y' ? 13 : 36;
  const arrows: Arrow[] = [
    ...r.v.map((z, k) => ({ z, cls: 'c2', label: `V${'abc'[k]}` })),
    { z: r.vl[0], cls: 'c3', label: 'Vab', dash: true },
    ...r.iLine.map((z, k) => ({ z: { re: (z.re * vMax) / iMax, im: (z.im * vMax) / iMax }, cls: 'c1', label: `I${'abc'[k]}` })),
  ];
  const g = useGate(1, ['c1', 'c2', 'c3']);
  return (
    <>
      <p><Rx t={S.intro1} /></p>
      <Predict>
        <Quiz items={[C1]} onAnswer={(id, ok) => { recordEvidence('3ph.yd', ok, `3ph.${id}`); g.mark('c1'); }} />
        {g.done('c1') && <>{/* C3's stem names 400 V, C1's answer: show it only after C1 (review N-I2) */}
        <Challenge prompt={<p><Rx t={S.c2} /></p>} enStem={S.c2.en} answer={20 * Math.sqrt(3)} tol={0.01} unit="A" skill="3ph.yd" item="3ph.c2" test="c2" onTry={() => g.mark('c2')}
          wrongMap={[{ value: 20, why: S.w04 }, { value: 20 / Math.sqrt(3), why: S.w05 }, { value: 60, why: S.w3x }]}
          solution={<p class="k-ltr">Ia = Iab − Ica = √3 · 20 A ∠−30° = {num(20 * Math.sqrt(3), 2)} A</p>} />
        <Challenge prompt={<p><Rx t={S.c3} /></p>} enStem={S.c3.en} answer={U_PH / 20} tol={0.01} unit="A" skill="3ph.yd" item="3ph.c3" test="c3" onTry={() => g.mark('c3')}
          wrongMap={[{ value: 20, why: S.c3w }, { value: 400 * Math.sqrt(3) / 20, why: S.c3d }]}
          solution={<p class="k-ltr">I = 230.94 V / 20 Ω = {num(U_PH / 20, 3)} A</p>} /></>}
      </Predict>
      {!g.open ? <Locked /> : <>
      <Field label={S.connL}><Choices name="conn" value={conn} options={[{ id: 'Y', label: tx(S.conn.Y) }, { id: 'D', label: tx(S.conn.D) }]} onChange={(v) => setConn(v as 'Y' | 'D')} /></Field>
      <Field label={S.seqL}><Choices name="seq" value={seq} options={[{ id: 'ABC', label: 'ABC' }, { id: 'ACB', label: 'ACB' }]} onChange={(v) => setSeq(v as Seq)} /></Field>
      <Phasors items={arrows} max={vMax} title={tx(S.diag)} desc={`Va ${pol(abs(r.v[0]), ang(r.v[0]), 'V')}, Vab ${pol(abs(r.vl[0]), ang(r.vl[0]), 'V')}, Ia ${pol(abs(r.iLine[0]), ang(r.iLine[0]), 'A')}`}>
        <span class="lg c2"><i aria-hidden="true" />V</span><span class="lg c3"><i aria-hidden="true" />Vab</span><span class="lg c1"><i aria-hidden="true" />I (×{num(vMax / iMax, 0)})</span>
      </Phasors>
      <Readout rows={[[S.vPh, `${num(conn === 'Y' ? abs(r.v[0]) : abs(r.vl[0]), 1)} V`], [S.vLL, `${num(abs(r.vl[0]), 1)} V`], [S.shift, deg(ang(r.vl[0]) - ang(r.v[0]))]]} />
      <Readout rows={[[S.iPh, `${num(abs(r.iPh[0]), 3)} A`], [S.iL, `${num(abs(r.iLine[0]), 3)} A`]]} />
      </>}
    </>
  );
}

function Screen2() {
  const [ia, setIa] = useState(100);
  const [ib, setIb] = useState(80);
  const [ic, setIc] = useState(60);
  const [seq, setSeq] = useState<Seq>('ABC');
  const r = neutral(ia, ib, ic, seq);
  const max = Math.max(ia, ib, ic, 20);
  // polygon: Ia from the origin, Ib from the tip of Ia, Ic from the tip of Ia + Ib; In closes it from the origin
  const ab = { re: r.i[0].re + r.i[1].re, im: r.i[0].im + r.i[1].im };
  const arrows: Arrow[] = [
    { z: r.i[0], cls: 'c2', label: 'Ia' }, { z: r.i[1], cls: 'c2', label: 'Ib', from: r.i[0], dash: true, labelAt: 'mid' }, { z: r.i[2], cls: 'c2', label: 'Ic', from: ab, dash: true, labelAt: 'mid' },
    { z: r.n, cls: 'c1', label: 'In', labelAt: 'mid' },
  ];
  const g = useGate(2, ['c4', 'c5']);
  return (
    <>
      <p><Rx t={S.intro2} /></p>
      <Predict>
        <Quiz items={[C4]} onAnswer={(id, ok) => { recordEvidence('3ph.neutral', ok, `3ph.${id}`); g.mark('c4'); }} />
        <Challenge prompt={<p><RxS t={S.c5} /></p>} enStem={S.c5.en} answer={abs(neutral(100, 80, 60).n)} tol={0.02} unit="A" skill="3ph.neutral" item="3ph.c5" test="c5" onTry={() => g.mark('c5')}
          wrongMap={[{ value: 240, why: S.w01 }, { value: 40, why: S.w02 }, { value: 0, why: S.w03, absTol: 0.5 }]} solution={<p><RxS t={S.c5s} /></p>} />
      </Predict>
      {!g.open ? <Locked /> : <>
      <Phasors items={arrows} max={max * 1.05} title={tx(S.diag)} desc={`Ia ${ia} A, Ib ${ib} A, Ic ${ic} A → In ${pol(abs(r.n), ang(r.n), 'A')}`}>
        <span class="lg c2"><i aria-hidden="true" />Ia, Ib, Ic</span><span class="lg c1"><i aria-hidden="true" /><Rx t={S.iN} /></span>
      </Phasors>
      <Slider label="Ia" value={ia} min={0} max={150} step={5} unit="A" frac={0} onChange={setIa} test="ia" />
      <Slider label="Ib" value={ib} min={0} max={150} step={5} unit="A" frac={0} onChange={setIb} test="ib" />
      <Slider label="Ic" value={ic} min={0} max={150} step={5} unit="A" frac={0} onChange={setIc} test="ic" />
      <Field label={S.seqL}><Choices name="seq2" value={seq} options={[{ id: 'ABC', label: 'ABC' }, { id: 'ACB', label: 'ACB' }]} onChange={(v) => setSeq(v as Seq)} /></Field>
      <Readout rows={[[S.iN, pol(abs(r.n), ang(r.n), 'A')], [S.arith, `${ia + ib + ic} A`]]} />
      </>}
    </>
  );
}

function Screen3() {
  const [bal, setBal] = useState<'b' | 'u'>('b');
  const [pf, setPf] = useState(0.8);
  const mags: [number, number, number] = bal === 'b' ? [100, 100, 100] : [100, 80, 60];
  const r = useMemo(() => powerCase(mags, pf), [mags[1], mags[2], pf]);
  const kw = (x: number) => x / 1000;
  const yMax = Math.ceil(kw(Math.max(...r.pts.map((p) => p.p))) / 10) * 10 + 10;
  const g = useGate(3, ['c6', 'c7']);
  return (
    <>
      <p><Rx t={S.intro3} /></p>
      <Predict>
        <Quiz items={[C6]} onAnswer={(id, ok) => { recordEvidence('3ph.power', ok, `3ph.${id}`); g.mark('c6'); }} />
        <Challenge prompt={<p><Rx t={S.c7} /></p>} enStem={S.c7.en} answer={yd('Y').S.re} tol={0.02} unit="W" skill="3ph.power" item="3ph.c7" test="c7" onTry={() => g.mark('c7')}
          wrongMap={[{ value: 8000, why: S.w06 }, { value: 6400 / 3, why: S.w07 }, { value: 19200, why: S.w19 }]} solution={<p><Rx t={S.c7s} /></p>} />
      </Predict>
      {!g.open ? <Locked /> : <>
      <Field label={S.loadL}><Choices name="bal" value={bal} options={[{ id: 'b', label: tx(S.bal.b) }, { id: 'u', label: tx(S.bal.u) }]} onChange={(v) => setBal(v as 'b' | 'u')} /></Field>
      <Slider label={tx(S.pf)} value={pf} min={0.6} max={1} step={0.05} unit="" frac={2} onChange={(v) => setPf(Math.round(v * 100) / 100)} test="pf" />
      <LinPlot x={[0, 360]} y={[-10, yMax]} xStep={90} yStep={yMax > 60 ? 20 : 10} xLabel={tx(S.xDeg)} yLabel={tx(S.yKW)} title={tx(S.plotP)} desc={`${tx(S.sum)}: ${num(kw(Math.min(...r.pts.map((p) => p.p))), 1)}-${num(kw(Math.max(...r.pts.map((p) => p.p))), 1)} kW`}
        series={[
          { id: 'a', pts: r.pts.map((p) => [p.t, kw(p.pk[0])]), cls: 'c3', label: tx(S.pa), dash: true },
          { id: 'b', pts: r.pts.map((p) => [p.t, kw(p.pk[1])]), cls: 'c4', label: tx(S.pb), dash: true },
          { id: 'c', pts: r.pts.map((p) => [p.t, kw(p.pk[2])]), cls: 'c2', label: tx(S.pc), dash: true },
          { id: 's', pts: r.pts.map((p) => [p.t, kw(p.p)]), cls: 'c1', label: tx(S.sum) },
        ]} />
      <dl class="k-readout">
        <div><dt><Rx t={S.sumP} /></dt><dd dir="ltr">{num(kw(r.S.re), 2)} kW</dd></div>
        <div class={r.balanced ? '' : 'k-greyed'}><dt><Rx t={S.short} /></dt><dd dir="ltr">{num(kw(r.shortcut), 2)} kW</dd></div>
      </dl>
      </>}
    </>
  );
}

/** Worked examples (teaching rule 4, D-100): every input first with its usual source, then the steps in symbols. */
const SQ3 = Math.sqrt(3);
export const IN_E1: WInput[] = [
  { sym: 'U_LL', value: '400', unit: 'V', src: 'sld' }, { sym: 'R', value: '20', unit: 'Ω', src: 'datasheet' }, { sym: 'X', value: '15', unit: 'Ω', src: 'datasheet' },
];
export function e1(): NStep[] {
  const z = Math.hypot(20, 15), uph = 400 / SQ3, ib = 400 / z;
  return [
    { label: S.st1[0]!, sym: '|Z| = √(R² + X²)', formula: '√(20² + 15²)', value: z, unit: 'Ω', frac: 3 },
    { label: S.st1[1]!, sym: 'U_br = U_ph = U_LL/√3', formula: '400 V/√3', value: uph, unit: 'V', frac: 2 },
    { label: S.st1[2]!, sym: 'I_L = I_br = U_br/|Z|', formula: `${num(uph, 2)} V/${num(z, 0)} Ω`, value: Number(num(uph, 2)) / z, unit: 'A', frac: 3 },
    { label: S.st1[3]!, sym: 'I_br = U_LL/|Z|', formula: `400 V/${num(z, 0)} Ω`, value: ib, unit: 'A', frac: 3 },
    { label: S.st1[4]!, sym: 'I_L = √3·I_br', formula: `√3 × ${num(ib, 0)} A`, value: SQ3 * ib, unit: 'A', frac: 2, absTol: 0.05 },
  ];
}
export const IN_E2: WInput[] = [
  { sym: 'I_a', value: '125', unit: 'A', src: 'survey' }, { sym: 'I_b', value: '95', unit: 'A', src: 'survey' }, { sym: 'I_c', value: '45', unit: 'A', src: 'survey' },
  { sym: 'φ', value: '0', unit: '°', src: 'datasheet', note: { ar: '(أحمال مقاومية)', en: '(resistive loads)' } },
];
export function e2(): NStep[] {
  const re = 125 - (95 + 45) / 2, im = (SQ3 / 2) * (45 - 95), n = Math.hypot(re, im);
  return [
    { label: S.st2[0]!, sym: 'Re(I_N) = I_a − (I_b + I_c)/2', formula: '125 − (95 + 45)/2', value: re, unit: 'A', frac: 2 },
    { label: S.st2[1]!, sym: 'Im(I_N) = (√3/2)·(I_c − I_b)', formula: '0.8660 × (45 − 95)', value: im, unit: 'A', frac: 2 },
    { label: S.st2[2]!, sym: '|I_N| = √(Re² + Im²)', formula: `√(${num(re, 2)}² + ${num(Math.abs(im), 2)}²)`, value: n, unit: 'A', frac: 2, absTol: 0.1 },
  ];
}
export const IN_E3: WInput[] = [
  { sym: 'U_LL', value: '400', unit: 'V', src: 'sld' },
  { sym: 'I_a', value: '125', unit: 'A', src: 'survey' }, { sym: 'I_b', value: '95', unit: 'A', src: 'survey' }, { sym: 'I_c', value: '45', unit: 'A', src: 'survey' },
  { sym: 'cos φ', value: '0.90', unit: '', src: 'datasheet' },
];
export function e3(): NStep[] {
  const uph = 400 / SQ3, sum = 125 + 95 + 45;
  return [
    { label: S.st3[0]!, sym: 'U_ph = U_LL/√3', formula: '400 V/√3', value: uph, unit: 'V', frac: 2 },
    { label: S.st3[1]!, sym: 'I_a + I_b + I_c', formula: '125 + 95 + 45', value: sum, unit: 'A', frac: 0 },
    { label: S.st3[2]!, sym: 'P = U_ph·(I_a + I_b + I_c)·cos φ', formula: `${num(uph, 2)} V × ${sum} A × 0.90`, value: (Number(num(uph, 2)) * sum * 0.9) / 1000, unit: 'kW', frac: 2, absTol: 0.05 },
  ];
}

/** Seeded numeric item (Q1, Q3). */
function SeededQ({ id, make }: { id: string; make: (r: () => number) => { prompt: Text; answer: number; wrong: WrongEntry[]; solution: string; skill: string } }) {
  const [seed, setSeed] = useState(() => itemSeed(id));
  const g = splitmix32(seed);
  const q = make(() => g() / 4294967296);
  return (
    <div>
      <Challenge key={seed} prompt={<p><RxS t={q.prompt} /></p>} enStem={q.prompt.en} answer={q.answer} unit="A" tol={0.02} skill={q.skill} item={`${id}:${seed}`}
        wrongMap={q.wrong.filter((w) => Math.abs(w.value - q.answer) > 0.03 * Math.max(q.answer, 1))} solution={<p class="k-ltr"><SymProse s={q.solution} /></p>} />
      <button class="ghost" onClick={() => setSeed(itemSeed(id, true))}><Rx t={S.newQ} /></button>
    </div>
  );
}

export function q1(r: () => number) {
  const pick = () => 20 + 10 * Math.floor(r() * 14);
  const a = pick(), b = pick();
  let cc = pick();
  if (a === b && b === cc) cc = cc === 150 ? 140 : cc + 10;
  const n = neutral(a, b, cc).n;
  const re = a - 0.5 * b - 0.5 * cc, im = 0.8660254037844386 * (cc - b);
  return { prompt: S.q1(a, b, cc), answer: abs(n), skill: '3ph.neutral',
    wrong: [{ value: a + b + cc, why: S.w01 }, { value: Math.max(a, b, cc) - Math.min(a, b, cc), why: S.w02 }, { value: 0, why: S.w03, absTol: 0.5 }],
    solution: `Re = ${a} − 0.5·${b} − 0.5·${cc} = ${num(re, 2)};  Im = 0.866·(${cc} − ${b}) = ${num(im, 2)};  |I_N| = ${num(abs(n), 2)} A` };
}
export function q3(r: () => number) {
  const u = ([380, 400, 13800] as const)[Math.floor(r() * 3)]!;
  const z = u > 1000 ? 200 + 50 * Math.floor(r() * 9) : 10 + 5 * Math.floor(r() * 7);
  const i = (Math.sqrt(3) * u) / z;
  return { prompt: S.q3(u, z), answer: i, skill: '3ph.yd',
    wrong: [{ value: u / z, why: S.w04 }, { value: u / z / Math.sqrt(3), why: S.w05 }],
    solution: `I_branch = ${u}/${z} = ${num(u / z, 2)} A;  I_line = √3 · ${num(u / z, 2)} = ${num(i, 2)} A` };
}

export default function ThreePhLab({ go, screen }: LabProps) {
  const [step, setStep] = useState<StepId>('try');
  const [scr, setScr] = useState(() => (screen === '2' ? 1 : screen === '3' ? 2 : 0));
  // «افهم» parts open with their screen (D-100): each formula and example states a «جرّب» key
  const op = [1, 2, 3].map((n) => step !== 'try' && screenOpen(n));
  const lu = mkLater();
  const goScr = (n: number) => { setScr(n - 1); setStep('try'); };
  const tryStep = (
    <>
      <Field label={S.scrL}><Choices name="screen" value={String(scr)} options={S.scr.map((s, i) => ({ id: String(i), label: `${i + 1} · ${tx(s)}` }))} onChange={(v) => setScr(Number(v))} /></Field>
      {scr === 0 && <Screen1 />}
      {scr === 1 && <Screen2 />}
      {scr === 2 && <Screen3 />}
    </>
  );
  const y = deltaToStar(c(30), c(30), c(30))[0];
  const sf = (k: string) => <StepFormula f={FORMULAS[k]!} math={F} syms={SYMS} open={screenOpen} />;
  // teaching template (rule 10, D-100): topics, one section each, then how to use. Titles, transition lines and case cards
  // are open; the prose, formulas, notes and worked examples of a topic wait for its screen
  const understand = (
    <>
      <TopicList topics={(['yd', 'neutral', 'power'] as const).map((id) => ({ id, title: TOPICS[id].title }))} />
      <Topic id="yd" n={1} title={TOPICS.yd.title}>
        <CaseCard {...TOPICS.yd.case} test="case-yd" />
        {op[0] ? <div data-test="u-yd">
          <p><RxS t={S.u[0]} /></p><p><RxS t={S.u[1]} /></p>
          {sf('ull')}{sf('ibr')}{sf('il')}
          <VariantTable {...VARIANTS.yd} test="variants-yd" />
          <Note kind="assume"><p><RxS t={NOTES.grid} /></p></Note>
          <WorkedExample title={S.E1} intro={WORKED.e1} inputs={IN_E1} steps={e1()} blank={[4]} />
          <Challenge prompt={<p><Rx t={S.c8} /></p>} enStem={S.c8.en} answer={y.re} tol={0.02} unit="Ω" skill="3ph.yd" item="3ph.c8" test="c8"
            wrongMap={[{ value: 30 / Math.sqrt(3), why: S.w08 }, { value: 90, why: S.w90 }]} solution={<p><RxS t={S.c8s} /></p>} />
        </div> : lu(1)}
      </Topic>
      <Topic id="neutral" n={2} title={TOPICS.neutral.title} bridge={TOPICS.neutral.bridge}>
        <CaseCard {...TOPICS.neutral.case} test="case-neutral" />
        {/* topics 2 and 3 print 400 V and 34.64 A, keys of screen 1, so they wait for it too (review r4, cross-screen test) */}
        {op[1] && !op[0] ? lu(1) : op[1] ? <div data-test="u-neutral">
          <p><RxS t={S.u[2]} /></p>
          {sf('in')}
          <Note kind="note"><p><RxS t={NOTES.phasor} /></p><p><RxS t={NOTES.limits} /></p></Note>
          <WorkedExample title={S.E2} intro={WORKED.e2} inputs={IN_E2} steps={e2()} blank={[2]} />
        </div> : lu(2)}
      </Topic>
      <Topic id="power" n={3} title={TOPICS.power.title} bridge={TOPICS.power.bridge}>
        <CaseCard {...TOPICS.power.case} test="case-power" />
        {op[2] && !op[0] ? lu(1) : op[2] ? <div data-test="u-power">
          <p><RxS t={S.u[3]} /></p>
          {sf('psum')}{sf('p')}
          <VariantTable {...VARIANTS.p} test="variants-p" />
          <Note kind="assume"><p><RxS t={NOTES.samePf} /></p></Note>
          <WorkedExample title={S.E3} intro={WORKED.e3} inputs={IN_E3} steps={e3()} blank={[2]} />
        </div> : lu(3)}
      </Topic>
      <LockedCard need={lu} screens={S.scr} done={screenOpen} onGo={goScr} />
      <HowTo items={HOWTO} />
    </>
  );
  // «تحقّق» and «للمتقدمين» wait for the screens whose keys they print (review r4 C-3): Q1 and Q2 state 400/230 V (C1)
  // and the neutral and power methods (C4/C5, C6/C7); Q3 the delta line current (C2)
  const lc = mkLater();
  const o = (n: number) => screenOpen(n);
  const ck = [1, 2, 3].map((n) => step !== 'try' && o(n));
  const check = (
    <>
      {ck[0] && ck[1] ? <SeededQ id="3ph.q1" make={q1} /> : lc(ck[0] ? 2 : 1)}
      {ck[0] && ck[2] ? <Quiz items={[Q2]} onAnswer={(id, ok) => recordEvidence('3ph.power', ok, `3ph.${id}`)} /> : lc(ck[0] ? 3 : 1)}
      {ck[0] ? <SeededQ id="3ph.q3" make={q3} /> : lc(1)}
      <LockedCard need={lc} screens={S.scr} done={screenOpen} onGo={goScr} />
    </>
  );
  const sq = neutral(100, 80, 60);
  const advanced = (
    <>
      {o(1) && o(2) && <><p><RxS t={S.adv.seq} /></p>
        <p class="k-ltr"><SymProse s={`I_0 = ${pol(abs(sq.s.s0), ang(sq.s.s0), 'A')} · I_1 = ${pol(abs(sq.s.s1), ang(sq.s.s1), 'A')} · I_2 = ${pol(abs(sq.s.s2), ang(sq.s.s2), 'A')} · |I_2|/|I_1| = ${num(sq.unb * 100, 2)} %`} /></p>
        <p><RxS t={S.adv.limit} /></p>
        <p><RxS t={S.adv.harm} /></p></>}
      {o(1) && o(2) && <p><RxS t={S.adv.acb} /></p>}
      {o(1) && <p><RxS t={S.adv.volt} /></p>}
      {!(o(1) && o(2)) && <p class="k-note" data-test="adv-later"><RxS t={S.adv.later} /></p>}
    </>
  );
  const inGrid = (
    <>
      <p><RxS t={S.grid.g1} /></p><a class="btn ghost" href="#/play?v=1&s=28&d=normal"><RxS t={S.grid.open} /></a>
      <p class="k-note"><RxS t={S.grid.note} /></p>
    </>
  );
  return <LabShell title={tx(S.title)} overview={<LabOverview what={OVERVIEW} syms={SYMS} open={screenOpen} />} fromGame={false} step={step} onStep={setStep} go={go} steps={{ try: tryStep, understand, check }} advanced={advanced} inGrid={inGrid} />;
}
