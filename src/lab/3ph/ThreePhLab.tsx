import { useMemo, useState } from 'preact/hooks';
import type { LabProps } from '../registry';
import { splitmix32 } from '../../engine/rng';
import { deltaToStar, type Seq } from '../../engine/threephase';
import { c, abs } from '../../engine/math/complex';
import { LabShell, type StepId } from '../kit/Shell';
import { Slider, Choices } from '../kit/controls';
import { LinPlot } from '../kit/LinPlot';
import { Phasors, type Arrow } from '../kit/Phasors';
import { Formula } from '../kit/Formula';
import { Challenge, Quiz, tx, type Text, type WrongEntry, Rx, bidi } from '../kit/teach';
import { recordEvidence, itemSeed } from '../kit/evidence';
import { num } from '../kit/format';
import { store } from '../../i18n/i18n';
import F from './3ph.texmap';
import { S, C1, C4, C6, Q2 } from './strings';
import { yd, neutral, powerCase, ang, U_PH } from './model';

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
        <Challenge prompt={<p><Rx t={S.c5} /></p>} enStem={S.c5.en} answer={abs(neutral(100, 80, 60).n)} tol={0.02} unit="A" skill="3ph.neutral" item="3ph.c5" test="c5" onTry={() => g.mark('c5')}
          wrongMap={[{ value: 240, why: S.w01 }, { value: 40, why: S.w02 }, { value: 0, why: S.w03, absTol: 0.5 }]} solution={<p><Rx t={S.c5s} /></p>} />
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
      <LinPlot x={[0, 360]} y={[-10, yMax]} xStep={90} yStep={yMax > 60 ? 20 : 10} xLabel={tx(S.xDeg)} yLabel={tx(S.yKW)} title={tx(S.plotP)} desc={`${tx(S.sum)}: ${num(kw(Math.min(...r.pts.map((p) => p.p))), 1)}–${num(kw(Math.max(...r.pts.map((p) => p.p))), 1)} kW`}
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

/** Seeded numeric item (Q1, Q3). */
function SeededQ({ id, make }: { id: string; make: (r: () => number) => { prompt: Text; answer: number; wrong: WrongEntry[]; solution: string; skill: string } }) {
  const [seed, setSeed] = useState(() => itemSeed(id));
  const g = splitmix32(seed);
  const q = make(() => g() / 4294967296);
  return (
    <div>
      <Challenge key={seed} prompt={<p>{bidi(tx(q.prompt))}</p>} enStem={q.prompt.en} answer={q.answer} unit="A" tol={0.02} skill={q.skill} item={`${id}:${seed}`}
        wrongMap={q.wrong.filter((w) => Math.abs(w.value - q.answer) > 0.03 * Math.max(q.answer, 1))} solution={<p class="k-ltr">{q.solution}</p>} />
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
    solution: `Re = ${a} − 0.5·${b} − 0.5·${cc} = ${num(re, 2)};  Im = 0.866·(${cc} − ${b}) = ${num(im, 2)};  |In| = ${num(abs(n), 2)} A` };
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
  const tryStep = (
    <>
      <Field label={S.scrL}><Choices name="screen" value={String(scr)} options={S.scr.map((s, i) => ({ id: String(i), label: `${i + 1} · ${tx(s)}` }))} onChange={(v) => setScr(Number(v))} /></Field>
      {scr === 0 && <Screen1 />}
      {scr === 1 && <Screen2 />}
      {scr === 2 && <Screen3 />}
    </>
  );
  const y = deltaToStar(c(30), c(30), c(30))[0];
  const understand = (
    <>
      <h2 class="k-h"><Rx t={S.idea} /></h2>
      {S.u.map((p, i) => <p key={i}><Rx t={p} /></p>)}
      <Formula mathml={F.ull!} label={tx(S.fL[0])} />
      <Formula mathml={F.in!} label={tx(S.fL[1])} />
      <Formula mathml={F.p!} label={tx(S.fL[2])} />
      <Challenge prompt={<p><Rx t={S.c8} /></p>} enStem={S.c8.en} answer={y.re} tol={0.02} unit="Ω" skill="3ph.yd" item="3ph.c8" test="c8"
        wrongMap={[{ value: 30 / Math.sqrt(3), why: S.w08 }, { value: 90, why: S.w90 }]} solution={<p><Rx t={S.c8s} /></p>} />
    </>
  );
  const check = (<><SeededQ id="3ph.q1" make={q1} /><Quiz items={[Q2]} onAnswer={(id, ok) => recordEvidence('3ph.power', ok, `3ph.${id}`)} /><SeededQ id="3ph.q3" make={q3} /></>);
  const sq = neutral(100, 80, 60);
  const advanced = (
    <>
      <p><Rx t={S.adv.seq} /></p>
      <p class="k-ltr">I0 = {pol(abs(sq.s.s0), ang(sq.s.s0), 'A')} · I1 = {pol(abs(sq.s.s1), ang(sq.s.s1), 'A')} · I2 = {pol(abs(sq.s.s2), ang(sq.s.s2), 'A')} · |I2|/|I1| = {num(sq.unb * 100, 2)} %</p>
      <p><Rx t={S.adv.limit} /></p>
      <p><Rx t={S.adv.acb} /></p>
      <p><Rx t={S.adv.harm} /></p>
      <p><Rx t={S.adv.volt} /></p>
    </>
  );
  const inGrid = (
    <>
      <p><Rx t={S.grid.g1} /></p><a class="btn ghost" href="#/play?v=1&s=28&d=normal"><Rx t={S.grid.open} /></a>
      <p class="k-note"><Rx t={S.grid.note} /></p>
    </>
  );
  return <LabShell title={tx(S.title)} fromGame={false} step={step} onStep={setStep} go={go} steps={{ try: tryStep, understand, check }} advanced={advanced} inGrid={inGrid} />;
}
