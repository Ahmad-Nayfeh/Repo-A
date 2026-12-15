import { useMemo, useState } from 'preact/hooks';
import type { LabProps } from '../registry';
import { splitmix32 } from '../../engine/rng';
import { seriesZ, qcFor, tanPhi, sinPhi, type PfKind } from '../../engine/power';
import { c, abs } from '../../engine/math/complex';
import { LabShell, type StepId } from '../kit/Shell';
import { Slider, Choices } from '../kit/controls';
import { LinPlot } from '../kit/LinPlot';
import { Phasors, type Arrow } from '../kit/Phasors';
import { Challenge, Quiz, SourceChip, tx, type Text, type WrongEntry, type NStep, type WInput, Rx, RxS, SymProse } from '../kit/teach';
import { StepFormula, WorkedExample, CaseCard, Note, LabOverview, TopicList, Topic, HowTo } from '../kit/template';
import { later as mkLater, Locked as LockedCard } from '../kit/locked';
import { recordEvidence, itemSeed } from '../kit/evidence';
import { num } from '../kit/format';
import { store } from '../../i18n/i18n';
import { PF } from '../../data/constants';
import F from './power.texmap';
import { S, C1, C2, C4, C5, C7, C10, C12, Q2, Q4 } from './strings';
import { acCase, pqCase, cableCase, bankCase, ang, P4, Q4 as Q4KVAR, QC95, QC95LEAD, CAB, C13, PERIOD_MS, V1 } from './model';
import { SYMS, FORMULAS, TOPICS, NOTES, HOWTO, OVERVIEW, WORKED } from './teach';

/**
 * Power lab, built from docs/labs/power.md (concept lab, predict first; capacitor sizing by a faded worked example).
 * Numbers from src/engine/power.ts, cross-checked in validation/check_power.py; tests/unit/power-lab.test.ts pins them.
 */
const deg = (x: number) => `${num(x, 1)}°`;
const kindTx = (k: PfKind) => tx(S.kind[k]);

function Readout({ rows }: { rows: [Text, string][] }) {
  return <dl class="k-readout">{rows.map(([l, v], i) => <div key={i}><dt><Rx t={l} /></dt><dd dir="ltr">{v}</dd></div>)}</dl>;
}
function Field({ label, children }: { label: Text; children: preact.ComponentChildren }) {
  return <div class="k-field"><span class="k-lbl"><Rx t={label} /></span>{children}</div>;
}
/** The PF with its word, never a signed number (research/20 K7). The word is Arabic in Arabic, so it sits outside the LTR value. */
function PfOut({ pf, kind }: { pf: number; kind: PfKind }) { return <>{num(pf, 3)} <span dir="auto">{kindTx(kind)}</span></>; }

/**
 * Predict-first gate (as the 3ph lab, review T-I3), with items shown one after another: a later stem or solution can name
 * an earlier answer (e.g. C11's stem keeps P = 850 kW, C10's answer). Controls, plots and readouts open once every item
 * has had one attempt. Opened screens and attempts persist (gs.labpow.open.N, gs.labpow.done.N).
 */
export const screenOpen = (n: number) => store.get(`gs.labpow.open.${n}`) === '1';
function useGate(screen: number, ids: string[]) {
  const key = `gs.labpow.open.${screen}`;
  const [open, setOpen] = useState(() => store.get(key) === '1');
  const dKey = `gs.labpow.done.${screen}`;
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

/** Largest of 1, 2, 5 × 10ⁿ such that x·k stays within lim (current drawn on a voltage axis). */
function scaleFor(x: number, lim: number) {
  let best = 1;
  for (const k of [0.5, 1, 2, 5, 10, 20, 50, 100]) if (x * k <= lim) best = k;
  return best;
}

function Screen1() {
  const [r, setR] = useState(10);
  const [l, setL] = useState(50);
  const [cu, setCu] = useState(0);
  const a = acCase(r, l, cu);
  const iPk = abs(a.i) * Math.SQRT2, k = scaleFor(iPk, 300);
  const key = abs(acCase(10, 50, 0).i);
  const z50 = abs(seriesZ(10, 0.05, 0, 50));
  const g = useGate(1, ['c1', 'c2', 'c3']);
  return (
    <>
      <p><Rx t={S.intro1} /></p>
      <Predict>
        <Quiz items={[C1]} onAnswer={(id, ok) => { recordEvidence('power.ac', ok, `power.${id}`); g.mark('c1'); }} />
        {g.done('c1') && <Quiz items={[C2]} onAnswer={(id, ok) => { recordEvidence('power.ac', ok, `power.${id}`); g.mark('c2'); }} />}
        {g.done('c2') && <Challenge prompt={<p><RxS t={S.c3} /></p>} enStem={S.c3.en} answer={key} tol={0.01} unit="A" skill="power.ac" item="power.c3" test="c3" onTry={() => g.mark('c3')}
          wrongMap={[{ value: 230 / (10 + 18.84955592153876), why: S.w02 }, { value: 23, why: S.w03r }, { value: 230 / 18.84955592153876, why: S.w03x, tol: 0.005 }, { value: key * Math.SQRT2, why: S.w04 }, { value: 230 / z50, why: S.w05, tol: 0.005 }]}
          solution={<p class="k-ltr">X = 2π·60·0.05 = 18.85 Ω; |Z| = √(10² + 18.85²) = {num(abs(seriesZ(10, 0.05)), 3)} Ω; I = 230/{num(abs(seriesZ(10, 0.05)), 3)} = {num(key, 3)} A</p>} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        {/* the sign convention names «lagging» for inductive loads, C2's answer: shown once the screen opens (review P1-I1) */}
        <p class="k-note"><Rx t={S.conv} /></p>
        <Slider label={tx(S.rL)} value={r} min={1} max={30} step={1} unit="Ω" frac={0} onChange={setR} test="r" />
        <Slider label={tx(S.lL)} value={l} min={0} max={100} step={5} unit="mH" frac={0} onChange={setL} test="l" />
        <Field label={S.cL}><Choices name="cap" value={String(cu)} options={[{ id: '0', label: tx(S.cNone) }, { id: '100', label: '100 µF' }, { id: '300', label: '300 µF' }]} onChange={(v) => setCu(Number(v))} /></Field>
        <LinPlot x={[0, PERIOD_MS]} y={[-350, 350]} xStep={4} yStep={100} xLabel={tx(S.xMs)} yLabel={tx(S.yV)} title={tx(S.plotW)}
          desc={`v ${num(a.peak, 1)} V peak, i ${num(iPk, 2)} A peak`}
          series={[
            { id: 'v', pts: a.pts.map((p) => [p.t, p.v]), cls: 'c2', label: 'v (V)' },
            { id: 'i', pts: a.pts.map((p) => [p.t, p.i * k]), cls: 'c1', label: `i (A ×${num(k, 1)})` },
            { id: 'dc', pts: [[0, V1], [PERIOD_MS, V1]], cls: 'c4', label: tx(S.dc), dash: true },
          ]} />
        <Phasors items={[{ z: a.v, cls: 'c2', label: 'V' }, { z: { re: a.i.re * k, im: a.i.im * k }, cls: 'c1', label: 'I' }]} max={Math.max(V1, abs(a.i) * k) * 1.05} title={tx(S.diag)}
          desc={`V 230 V ∠0°, I ${num(abs(a.i), 3)} A ∠${deg(ang(a.i))}`}>
          <span class="lg c2"><i aria-hidden="true" />V</span><span class="lg c1"><i aria-hidden="true" />I (×{num(k, 1)})</span>
        </Phasors>
        <Readout rows={[[S.peak, `${num(a.peak, 1)} V`], [S.rmsL, `${V1} V`], [S.zL, `${num(abs(a.z), 3)} Ω`], [S.phi, deg(a.info.phiDeg)], [S.iL, `${num(abs(a.i), 3)} A`]]} />
        <p role="status"><Rx t={S.iKind[a.info.kind]} /></p>
      </>}
    </>
  );
}

function triangle(p: number, q: number, qc?: number): Arrow[] {
  const items: Arrow[] = [{ z: c(p), cls: 'c4', label: 'P' }];
  if (qc === undefined) items.push({ z: c(0, q), from: c(p), cls: 'c3', label: 'Q', labelAt: 'mid' });
  else {
    items.push({ z: c(0, q), from: c(p), cls: 'c3', label: 'Q1', dash: true, labelAt: 'mid' });
    items.push({ z: c(0, -qc), from: c(p, q), cls: 'c2', label: 'Qc', labelAt: 'mid' });
  }
  items.push({ z: c(p, qc === undefined ? q : q - qc), cls: 'c1', label: 'S', labelAt: 'mid' });
  return items;
}

function Screen2() {
  const [phi, setPhi] = useState(30);
  const a = useMemo(() => pqCase(phi), [phi]);
  const g = useGate(2, ['c4', 'c5', 'c6']);
  return (
    <>
      <p><Rx t={S.intro2} /></p>
      <Predict>
        <Quiz items={[C4]} onAnswer={(id, ok) => { recordEvidence('power.pq', ok, `power.${id}`); g.mark('c4'); }} />
        {g.done('c4') && <Quiz items={[C5]} onAnswer={(id, ok) => { recordEvidence('power.pq', ok, `power.${id}`); g.mark('c5'); }} />}
        {g.done('c5') && <Challenge prompt={<p><RxS t={S.c6} /></p>} enStem={S.c6.en} answer={10} tol={0.01} unit="kVA" skill="power.pq" item="power.c6" test="c6" onTry={() => g.mark('c6')}
          wrongMap={[{ value: 14, why: S.w09a }, { value: 2, why: S.w09b }]} solution={<p><RxS t={S.c6s} /></p>} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <Slider label={tx(S.phiL)} value={phi} min={-90} max={90} step={5} unit="°" frac={0} onChange={setPhi} test="phi" />
        <LinPlot x={[0, 360]} y={[-3000, 5000]} xStep={90} yStep={1000} xLabel={tx(S.xDeg)} yLabel={tx(S.yW)} title={tx(S.plotP)}
          desc={`P ${num(a.s.re, 0)} W, Q ${num(a.s.im, 0)} var`}
          series={[
            { id: 'p', pts: a.pts.map((x) => [x.th, x.p]), cls: 'c1', label: tx(S.pTot) },
            { id: 'pp', pts: a.pts.map((x) => [x.th, x.pP]), cls: 'c4', label: tx(S.pPart), dash: true },
            { id: 'pq', pts: a.pts.map((x) => [x.th, x.pQ]), cls: 'c3', label: tx(S.qPart), dash: true },
          ]} />
        <p class="k-note"><Rx t={S.plotNote} /></p>
        <Phasors items={triangle(a.s.re, a.s.im)} max={2300 * 1.02} title={tx(S.tri)} desc={`P ${num(a.s.re, 0)} W, Q ${num(a.s.im, 0)} var, S 2300 VA`}>
          <span class="lg c4"><i aria-hidden="true" />P</span><span class="lg c3"><i aria-hidden="true" />Q</span><span class="lg c1"><i aria-hidden="true" />S</span>
        </Phasors>
        <Readout rows={[[S.pL, `${num(a.s.re, 0)} W`], [S.qL, `${num(a.s.im, 0)} var`], [S.sL, `${num(a.info.s, 0)} VA`]]} />
        <dl class="k-readout"><div><dt><Rx t={S.pfL} /></dt><dd><PfOut pf={a.info.pf} kind={a.info.kind} /></dd></div></dl>
      </>}
    </>
  );
}

function Screen3() {
  const [pf, setPf] = useState(0.8);
  const a = cableCase(pf);
  const key8 = cableCase(0.8).i, keyR = cableCase(0.7).lossRatio;
  const g = useGate(3, ['c7', 'c8', 'c9']);
  const xs = Array.from({ length: 41 }, (_, k) => 0.6 + k * 0.01);
  return (
    <>
      <p><Rx t={S.intro3} /> <SourceChip c={PF.lvR} /></p>
      <Predict>
        <Quiz items={[C7]} onAnswer={(id, ok) => { recordEvidence('power.cable', ok, `power.${id}`); g.mark('c7'); }} />
        {g.done('c7') && <Challenge prompt={<p><RxS t={S.c8} /></p>} enStem={S.c8.en} answer={key8} tol={0.01} unit="A" skill="power.cable" item="power.c8" test="c8" onTry={() => g.mark('c8')}
          wrongMap={[{ value: cableCase(1).i, why: S.w10 }, { value: CAB.p / (CAB.u * 0.8), why: S.w11 }, { value: cableCase(1).i * 0.8, why: S.w12 }]} solution={<p><RxS t={S.c8s} /></p>} />}
        {g.done('c8') && <Challenge prompt={<p><RxS t={S.c9} /></p>} enStem={S.c9.en} answer={keyR} tol={0.02} unit="×" skill="power.cable" item="power.c9" test="c9" onTry={() => g.mark('c9')}
          wrongMap={[{ value: 1 / 0.7, why: S.w13 }]} solution={<p><RxS t={S.c9s} /></p>} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <Slider label={tx(S.pfS)} value={pf} min={0.6} max={1} step={0.05} unit="" frac={2} onChange={(v) => setPf(Math.round(v * 100) / 100)} test="pf" />
        <LinPlot x={[0.6, 1]} y={[90, 290]} xStep={0.1} yStep={50} xLabel={tx(S.xPf)} yLabel={tx(S.yPct)} title={tx(S.plotC)}
          desc={`PF ${num(pf, 2)}: I ${num(a.iRatio * 100, 0)} %, loss ${num(a.lossRatio * 100, 0)} %`}
          series={[
            { id: 'i', pts: xs.map((x) => [x, 100 / x]), cls: 'c2', label: tx(S.curI) },
            { id: 'l', pts: xs.map((x) => [x, 100 / (x * x)]), cls: 'c3', label: tx(S.curL) },
          ]}
          dots={[{ x: pf, y: a.iRatio * 100, cls: 'c2' }, { x: pf, y: a.lossRatio * 100, cls: 'c3' }]} />
        <p class="k-note"><Rx t={S.curNote} /></p>
        <Readout rows={[[S.iLine, `${num(a.i, 1)} A`], [S.lossL, `${num(a.loss / 1000, 2)} kW`], [S.ratioL, `×${num(a.lossRatio, 2)}`]]} />
      </>}
    </>
  );
}

function Screen4() {
  const [qc, setQc] = useState(0);
  const a = bankCase(qc);
  const g = useGate(4, ['c10', 'c11', 'c12']);
  const xs = Array.from({ length: 86 }, (_, k) => k * 10);
  return (
    <>
      <p><Rx t={S.intro4} /></p>
      <Predict>
        <Quiz items={[C10]} onAnswer={(id, ok) => { recordEvidence('power.pfc', ok, `power.${id}`); g.mark('c10'); }} />
        {g.done('c10') && <Challenge prompt={<p><RxS t={S.c11} /></p>} enStem={S.c11.en} answer={QC95} tol={0.02} unit="kvar" skill="power.pfc" item="power.c11" test="c11" onTry={() => g.mark('c11')}
          wrongMap={[{ value: P4 * tanPhi(0.95), why: S.w15 }, { value: Q4KVAR, why: S.w16 }, { value: w17(P4, 0.85), why: S.w17 }, { value: 1000 * (0.95 - 0.85), why: S.w18 }]} solution={<p><RxS t={S.c11s} /></p>} />}
        {g.done('c11') && <Quiz items={[C12]} onAnswer={(id, ok) => { recordEvidence('power.pfc', ok, `power.${id}`); g.mark('c12'); }} />}
      </Predict>
      {!g.open ? <Locked /> : <>
        <Slider label={tx(S.qcL)} value={qc} min={0} max={850} step={25} unit="kvar" frac={0} onChange={setQc} test="qc" />
        <LinPlot x={[0, 850]} y={[800, 1020]} xStep={200} yStep={50} xLabel={tx(S.xKvar)} yLabel={tx(S.yKva)} title={tx(S.plotS)}
          desc={`Qc ${qc} kvar: |S| ${num(a.s / 1000, 1)} kVA, P ${num(P4, 0)} kW`}
          series={[
            { id: 's', pts: xs.map((x) => [x, bankCase(x).s / 1000]), cls: 'c1', label: tx(S.sNet) },
            { id: 'p', pts: [[0, P4], [850, P4]], cls: 'c4', label: tx(S.pFlat), dash: true },
          ]}
          markers={[{ x: QC95, cls: 'c2', label: tx(S.m95) }, { x: Q4KVAR, cls: 'c4', label: tx(S.m1) }, { x: QC95LEAD, cls: 'c3', label: tx(S.m95l) }]}
          dots={[{ x: qc, y: a.s / 1000, cls: 'c1' }]} />
        <Phasors items={triangle(P4, Q4KVAR, qc)} max={Math.max(abs(c(P4, Q4KVAR)), 900) * 1.02} title={tx(S.tri)} desc={`P ${num(P4, 0)} kW, Q1 ${num(Q4KVAR, 1)} kvar, Qc ${qc} kvar, S ${num(a.s / 1000, 1)} kVA`}>
          <span class="lg c4"><i aria-hidden="true" />P</span><span class="lg c3"><i aria-hidden="true" />Q1</span><span class="lg c2"><i aria-hidden="true" />Qc</span><span class="lg c1"><i aria-hidden="true" />S</span>
        </Phasors>
        <Readout rows={[[S.pL, `${num(a.p / 1000, 0)} kW`], [S.qL, `${num(a.q / 1000, 1)} kvar`], [S.sL, `${num(a.s / 1000, 1)} kVA`], [S.loadL, `${num(a.loading * 100, 1)} %`], [S.iLine, `${num(a.iA, 0)} A`]]} />
        <dl class="k-readout"><div><dt><Rx t={S.pfL} /></dt><dd data-test="pf4"><PfOut pf={a.pf} kind={a.kind} /></dd></div></dl>
        {/* the rule («no leading PF unless agreed») hints at C12: shown once the screen opens (review P1 m) */}
        <aside class="k-worked">
          <h3><Rx t={S.rule} /> <SourceChip c={PF.req} /></h3>
          <p><Rx t={S.ruleTxt} /></p>
          <p class="k-note"><Rx t={S.ruleLab} /></p>
        </aside>
      </>}
    </>
  );
}
/** W-17: the apparent power held fixed instead of P, S·(sinφ1 − sinφ2) (1000 kVA: 214.5 kvar). */
export const w17 = (p: number, pf: number) => (p / pf) * (sinPhi(pf) - sinPhi(0.95));

/**
 * Worked examples (docs/labs/power.md §4; teaching rule 4, D-100): every input first with its usual source, then the
 * steps in symbols. Each numeric line is computed from the rounded numbers it prints (review r3 m-2).
 */
const r = (x: number, f: number) => Number(num(x, f).replace('−', '-'));
export const IN_A: WInput[] = [
  { sym: 'U', value: '230', unit: 'V', src: 'standard' }, { sym: 'f', value: '60', unit: 'Hz', src: 'planning' },
  { sym: 'R', value: '12', unit: 'Ω', src: 'datasheet' }, { sym: 'L', value: '0.035', unit: 'H', src: 'datasheet', note: { ar: '(35 mH)', en: '(35 mH)' } },
];
export function eA(): NStep[] {
  const x = r(2 * Math.PI * 60 * 0.035, 3), z = r(Math.hypot(12, x), 3);
  return [
    { label: S.stA[0]!, sym: 'X = 2π·f·L', formula: '2π × 60 × 0.035', value: x, unit: 'Ω', frac: 3 },
    { label: S.stA[1]!, sym: '|Z| = √(R² + X²)', formula: `√(12² + ${num(x, 3)}²)`, value: z, unit: 'Ω', frac: 3 },
    { label: S.stA[2]!, sym: 'I = U/|Z|', formula: `230 V/${num(z, 3)} Ω`, value: 230 / z, unit: 'A', frac: 3, absTol: 0.02 },
    { label: S.stA[3]!, sym: 'φ = arctan(X/R)', formula: `arctan(${num(x, 3)}/12)`, value: (Math.atan(x / 12) * 180) / Math.PI, unit: '°', frac: 2 },
  ];
}
export const IN_B: WInput[] = [
  { sym: 'U', value: '230', unit: 'V', src: 'survey' }, { sym: 'I', value: '12', unit: 'A', src: 'survey' }, { sym: 'φ', value: '40', unit: '°', src: 'survey', note: { ar: '(التيار متأخر)', en: '(current lagging)' } },
];
export function eB(): NStep[] {
  const c40 = r(Math.cos((40 * Math.PI) / 180), 5), s40 = r(Math.sin((40 * Math.PI) / 180), 5);
  const p = r(230 * 12 * c40, 1), q = r(230 * 12 * s40, 1), sa = r(Math.hypot(p, q), 1);
  return [
    { label: S.stB[0]!, sym: 'P = U·I·cos φ', formula: `230 × 12 × ${num(c40, 5, 5)}`, value: p, unit: 'W', frac: 1 },
    { label: S.stB[1]!, sym: 'Q = U·I·sin φ', formula: `230 × 12 × ${num(s40, 5, 5)}`, value: q, unit: 'var', frac: 1 },
    { label: S.stB[2]!, sym: '|S| = √(P² + Q²)', formula: `√(${num(p, 1)}² + ${num(q, 1)}²)`, value: sa, unit: 'VA', frac: 1, absTol: 2 },
    { label: S.stB[3]!, sym: 'PF = P/|S|', formula: `${num(p, 1)}/${num(sa, 1)}`, value: p / sa, unit: '', frac: 3 },
  ];
}
export const IN_C: WInput[] = [
  { sym: 'P', value: '200', unit: 'kW', src: 'survey' }, { sym: 'U_LL', value: '400', unit: 'V', src: 'sld' }, { sym: 'PF', value: '0.75', unit: '', src: 'survey' },
  { sym: 'r', value: '0.130', unit: 'Ω/km', src: 'datasheet', chip: PF.lvR }, { sym: 'ℓ', value: '0.15', unit: 'km', src: 'sld' },
];
export function eC(): NStep[] {
  const i = r(200000 / (Math.sqrt(3) * 400 * 0.75), 2), rc = r(0.13 * 0.15, 4);
  return [
    { label: S.stC[0]!, sym: 'I_L = P/(√3·U_LL·PF)', formula: '200 000 W/(√3 × 400 V × 0.75)', value: i, unit: 'A', frac: 2 },
    { label: S.stC[1]!, sym: 'R_c = r·ℓ', formula: '0.130 Ω/km × 0.15 km', value: rc, unit: 'Ω', frac: 4 },
    { label: S.stC[2]!, sym: 'P_loss = 3·I_L²·R_c', formula: `3 × ${num(i, 2)}² × ${num(rc, 4)} / 1000`, value: (3 * i * i * rc) / 1000, unit: 'kW', frac: 3, absTol: 0.02 },
  ];
}
const inPfc = (kva: number, pf1: number): WInput[] => [
  { sym: 'S_r', value: String(kva), unit: 'kVA', src: 'nameplate', note: { ar: '(بحمله الكامل)', en: '(at full load)' } },
  { sym: 'PF_1', value: num(pf1, 2, 2), unit: '', src: 'survey' }, { sym: 'PF_2', value: '0.95', unit: '', src: 'planning', chip: PF.req },
];
/** P = S_r·PF_1, tan φ_1, Q_1, tan φ_2, Q_2, Q_c, |S_2| for a transformer at full load (each line from the printed numbers). */
function steps(kva: number, pf1: number): NStep[] {
  // tan φ printed with 5 decimals, so P × tan φ from the printed numbers gives the printed Q (review r3 m-2)
  const p = kva * pf1, t1 = Math.sqrt(1 - pf1 * pf1) / pf1, t2 = Math.sqrt(1 - 0.95 * 0.95) / 0.95;
  const q1 = r(p * t1, 2), q2 = r(p * t2, 2);
  return [
    { label: S.st[0]!, sym: 'P = S_r·PF_1', formula: `${kva} × ${num(pf1, 2, 2)}`, value: p, unit: 'kW', frac: 1 },
    { label: S.st[1]!, sym: 'tan φ_1 = √(1 − PF_1²)/PF_1', formula: `√(1 − ${num(pf1, 2, 2)}²)/${num(pf1, 2, 2)}`, value: t1, unit: '', frac: 5, absTol: 0.002 },
    { label: S.st[2]!, sym: 'Q_1 = P·tan φ_1', formula: `${num(p, 0)} × ${num(t1, 5)}`, value: q1, unit: 'kvar', frac: 2 },
    { label: S.st[3]!, sym: 'tan φ_2 = √(1 − PF_2²)/PF_2', formula: '√(1 − 0.95²)/0.95', value: t2, unit: '', frac: 5, absTol: 0.002 },
    { label: S.st[4]!, sym: 'Q_2 = P·tan φ_2', formula: `${num(p, 0)} × ${num(t2, 5)}`, value: q2, unit: 'kvar', frac: 2 },
    { label: S.st[5]!, sym: 'Q_c = Q_1 − Q_2', formula: `${num(q1, 2)} − ${num(q2, 2)}`, value: q1 - q2, unit: 'kvar', frac: 2 },
    { label: S.st[6]!, sym: '|S_2| = P/PF_2', formula: `${num(p, 0)}/0.95`, value: p / 0.95, unit: 'kVA', frac: 2 },
  ];
}
export { steps as pfcWorked };

/** Seeded numeric item (Q1, Q3). */
interface Made { prompt: Text; answer: number; wrong: WrongEntry[]; solution: string; skill: string; unit: string }
function SeededQ({ id, make }: { id: string; make: (r: () => number) => Made }) {
  const [seed, setSeed] = useState(() => itemSeed(id));
  const g = splitmix32(seed);
  const q = make(() => g() / 4294967296);
  return (
    <div>
      <Challenge key={seed} prompt={<p><RxS t={q.prompt} /></p>} enStem={q.prompt.en} answer={q.answer} unit={q.unit} tol={0.02} skill={q.skill} item={`${id}:${seed}`}
        wrongMap={q.wrong.filter((w) => Math.abs(w.value - q.answer) > 0.03 * Math.max(q.answer, 1))} solution={<p class="k-ltr"><SymProse s={q.solution} /></p>} />
      <button class="ghost" onClick={() => setSeed(itemSeed(id, true))}><Rx t={S.newQ} /></button>
    </div>
  );
}

export function q1(r: () => number): Made {
  const p = 100 + 50 * Math.floor(r() * 17);
  const pf = ([0.7, 0.75, 0.8, 0.85] as const)[Math.floor(r() * 4)]!;
  const qc = qcFor(p, pf, 0.95), t1 = tanPhi(pf), t2 = tanPhi(0.95);
  return { prompt: S.q1(p, pf), answer: qc, skill: 'power.pfc', unit: 'kvar',
    wrong: [{ value: p * t2, why: S.w15 }, { value: p * t1, why: S.w16 }, { value: w17(p, pf), why: S.w17 }],
    solution: `tan φ_1 = ${num(t1, 4)};  tan φ_2 = ${num(t2, 4)};  Q_c = ${p} × (${num(t1, 4)} − ${num(t2, 4)}) = ${num(qc, 1)} kvar` };
}
export function q3(r: () => number): Made {
  // X must dominate enough that a 50 Hz answer falls outside the 2 % tolerance (≥ 8 % apart; review P1 m: 50 Hz was accepted on 4 of 54 seeds)
  const R = 5 + 5 * Math.floor(r() * 3);
  const l = 40 + 10 * Math.floor(r() * 7);
  const x = 2 * Math.PI * 60 * (l / 1000), z = abs(seriesZ(R, l / 1000)), i = 230 / z;
  return { prompt: S.q3(R, l), answer: i, skill: 'power.ac', unit: 'A',
    wrong: [{ value: 230 / (R + x), why: S.w02 }, { value: i * Math.SQRT2, why: S.w04 }, { value: 230 / abs(seriesZ(R, l / 1000, 0, 50)), why: S.w05 }],
    solution: `X = 2π·60·${num(l / 1000, 3)} = ${num(x, 2)} Ω;  |Z| = √(${R}² + ${num(x, 2)}²) = ${num(z, 2)} Ω;  I = 230/${num(z, 2)} = ${num(i, 2)} A` };
}

export default function PowerLab({ go, screen }: LabProps) {
  const [step, setStep] = useState<StepId>('try');
  const [scr, setScr] = useState(() => (screen && /^[1-4]$/.test(screen) ? Number(screen) - 1 : 0));
  // «افهم» parts open with their screen (D-100): each formula and example states a «جرّب» key
  const op = [1, 2, 3, 4].map((n) => step !== 'try' && screenOpen(n));
  const lu = mkLater();
  const goScr = (n: number) => { setScr(n - 1); setStep('try'); };
  const tryStep = (
    <>
      <Field label={S.scrL}><Choices name="screen" value={String(scr)} options={S.scr.map((s, i) => ({ id: String(i), label: `${i + 1} · ${tx(s)}` }))} onChange={(v) => setScr(Number(v))} /></Field>
      {scr === 0 && <Screen1 />}
      {scr === 1 && <Screen2 />}
      {scr === 2 && <Screen3 />}
      {scr === 3 && <Screen4 />}
    </>
  );
  const sf = (k: string) => <StepFormula f={FORMULAS[k]!} math={F} syms={SYMS} open={screenOpen} />;
  // teaching template (rule 10, D-100): topics, one section each, then how to use. Titles, transition lines and case cards
  // are open; the prose, formulas, notes and worked examples of a topic wait for its screen
  const understand = (
    <>
      <TopicList topics={(['ac', 'pq', 'cable', 'pfc'] as const).map((id) => ({ id, title: TOPICS[id].title }))} />
      <Topic id="ac" n={1} title={TOPICS.ac.title}>
        <CaseCard {...TOPICS.ac.case} test="case-ac" />
        {op[0] ? <div data-test="u-ac">
          <p><RxS t={S.u[0]!} /></p><p><RxS t={S.u[1]!} /></p>
          {sf('um')}{sf('x')}{sf('z')}{sf('i')}
          <Note kind="note"><p><RxS t={S.conv} /></p></Note>
          <Note kind="assume"><p><RxS t={NOTES.ideal} /></p></Note>
          <WorkedExample title={S.EA} intro={WORKED.ea} inputs={IN_A} steps={eA()} blank={[2]} />
        </div> : lu(1)}
      </Topic>
      <Topic id="pq" n={2} title={TOPICS.pq.title} bridge={TOPICS.pq.bridge}>
        <CaseCard {...TOPICS.pq.case} test="case-pq" />
        {op[1] ? <div data-test="u-pq">
          <p><RxS t={S.u[2]!} /></p>
          {sf('p')}{sf('q')}{sf('s')}{sf('pf')}
          <Note kind="note"><p><RxS t={NOTES.sine} /></p></Note>
          <WorkedExample title={S.EB} intro={WORKED.eb} inputs={IN_B} steps={eB()} blank={[2]} />
        </div> : lu(2)}
      </Topic>
      <Topic id="cable" n={3} title={TOPICS.cable.title} bridge={TOPICS.cable.bridge}>
        <CaseCard {...TOPICS.cable.case} test="case-cable" />
        {op[2] ? <div data-test="u-cable">
          <p><RxS t={S.u[3]!} /></p>
          {sf('il')}{sf('rc')}{sf('loss')}
          <Note kind="assume"><p><RxS t={NOTES.cable} /> <SourceChip c={PF.lvR} /></p></Note>
          <Note kind="note"><p><RxS t={NOTES.same} /></p></Note>
          <WorkedExample title={S.EC} intro={WORKED.ec} inputs={IN_C} steps={eC()} blank={[2]} />
        </div> : lu(3)}
      </Topic>
      <Topic id="pfc" n={4} title={TOPICS.pfc.title} bridge={TOPICS.pfc.bridge}>
        <CaseCard {...TOPICS.pfc.case} test="case-pfc" />
        {op[3] ? <div data-test="u-pfc">
          <p><RxS t={S.u[4]!} /></p>
          {sf('tan')}{sf('qc')}{sf('s2')}
          <Note kind="note"><p><RxS t={NOTES.bank} /></p></Note>
          <Note kind="note"><p><RxS t={S.ruleTxt} /> <SourceChip c={PF.req} /></p><p><RxS t={S.ruleLab} /></p></Note>
          <WorkedExample title={S.E1} intro={WORKED.e1} inputs={inPfc(1500, 0.8)} steps={steps(1500, 0.8)} blank={[]} />
          <WorkedExample title={S.E2} intro={WORKED.e2} inputs={inPfc(500, 0.75)} steps={steps(500, 0.75)} blank={[4, 5]} tol={0.02} onDone={(ok) => recordEvidence('power.pfc', ok, 'power.e2')} />
          <Challenge prompt={<p><RxS t={S.c13} /></p>} enStem={S.c13.en} answer={C13.q} tol={0.02} unit="kvar" skill="power.pfc" item="power.c13" test="c13"
            wrongMap={[{ value: C13.qr, why: S.w20 }, { value: (C13.qr * C13.u) / C13.ur, why: S.w20l }]} solution={<p><RxS t={S.c13s} /></p>} />
        </div> : lu(4)}
      </Topic>
      <LockedCard need={lu} screens={S.scr} done={screenOpen} onGo={goScr} />
      <HowTo items={HOWTO} />
    </>
  );
  // «تحقّق», «للمتقدمين» and «في الشبكة» wait for the screens whose keys they hold (review r4 C-4): Q3 the coil current
  // (screen 1), Q4 the power triangle (2), Q2 losses ∝ 1/PF² (3), Q1 the bank size (4); g1 states C7's direction
  const lc = mkLater();
  const o = (n: number) => screenOpen(n);
  const ck = [1, 2, 3, 4].map((n) => step !== 'try' && o(n));
  const check = (
    <>
      {ck[0] ? <SeededQ id="power.q3" make={q3} /> : lc(1)}
      {ck[1] ? <Quiz items={[Q4]} onAnswer={(id, ok) => recordEvidence('power.pq', ok, `power.${id}`)} /> : lc(2)}
      {ck[2] ? <Quiz items={[Q2]} onAnswer={(id, ok) => recordEvidence('power.cable', ok, `power.${id}`)} /> : lc(3)}
      {ck[3] ? <SeededQ id="power.q1" make={q1} /> : lc(4)}
      <LockedCard need={lc} screens={S.scr} done={screenOpen} onGo={goScr} />
    </>
  );
  const advanced = (
    <>
      <p><RxS t={S.adv.safe} /> <SourceChip c={PF.discharge} /></p>
      {o(2) && o(3) && o(4) && <><p><RxS t={S.adv.thd} /></p>
        <p><RxS t={S.adv.res} /></p>
        <p><RxS t={S.adv.yd} /></p>
        <p><RxS t={S.adv.hist} /> <SourceChip c={PF.dps2004} /> <SourceChip c={PF.gridCode} /> <SourceChip c={PF.req} /></p></>}
      {!(o(2) && o(3) && o(4)) && <p class="k-note" data-test="adv-later"><RxS t={S.adv.later} /></p>}
    </>
  );
  const inGrid = (
    <>
      {o(3) ? <p><RxS t={S.grid.g1} /> <SourceChip c={PF.gameLoad} /></p> : <p class="k-note" data-test="grid-later"><RxS t={S.grid.later} /></p>}
      <p><RxS t={S.grid.g2} /></p>
      <a class="btn ghost" href="#/play?v=1&s=6&d=normal"><Rx t={S.grid.open} /></a>
      <p class="k-note"><RxS t={S.grid.note} /></p>
    </>
  );
  return <LabShell title={tx(S.title)} overview={<LabOverview what={OVERVIEW} syms={SYMS} open={screenOpen} />} fromGame={false} step={step} onStep={setStep} go={go} steps={{ try: tryStep, understand, check }} advanced={advanced} inGrid={inGrid} />;
}
