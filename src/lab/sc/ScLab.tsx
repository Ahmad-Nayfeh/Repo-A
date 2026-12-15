import { useMemo, useState } from 'preact/hooks';
import type { LabProps } from '../registry';
import { elementTime, type ElementSetting } from '../../engine/protection';
import { splitmix32 } from '../../engine/rng';
import { abs, add, type C } from '../../engine/math/complex';
import { SOURCE, CABLE_3x300AL, TRAFOS } from '../../data/params';
import { SC } from '../../data/constants';
import { LabShell, type StepId } from '../kit/Shell';
import { Slider, Choices } from '../kit/controls';
import { LinPlot } from '../kit/LinPlot';
import { Challenge, Quiz, FadedSteps, SourceChip, tx, type NStep, type Text, type WrongEntry, type WInput, RxS, SymProse } from '../kit/teach';
import { StepFormula, WorkedExample, CaseCard, Note, LabOverview, TopicList, Topic, HowTo, VariantTable, TPL } from '../kit/template';
import { later as mkLater, Locked as LockedCard } from '../kit/locked';
import { recordEvidence, itemSeed } from '../kit/evidence';
import { FromShift, FromShiftNone, itemTried, useRecheck } from '../kit/FromShift';
import { num } from '../kit/format';
import F from './sc.texmap';
import { S, S2, C5, C6, C9, C10, Q2, CHS, CHAIN_SC } from './strings';
import { OpeningChain, CHAIN_UI } from '../kit/OpeningChain';
import { FaultPath } from './FaultPath';
import { fault, ik3, ik1, zParts, distanceFor, puChain, lvIec, type Calc, type Earthing } from './model';
import { SYMS, FORMULAS, TOPICS, NOTES, HOWTO, OVERVIEW, WORKED, VARIANTS } from './teach';

/**
 * Short-circuit lab, built from docs/labs/sc.md: three staged screens (3PH vs distance, SLG with the NER, per-unit
 * through the Dyn11 to the LV terminals). Every number comes from the engine via ./model; tests/unit/sc-lab.test.ts pins them.
 */
type Kva = 500 | 1000 | 1500;
const U = 13800;
const EARTH: ElementSetting = { curve: 'IEC_SI', pickupA: 150, tms: 0.1 };
/** kA is the main unit; below 1 kA the amperes follow in brackets (sc.md §13). */
export const kAf = (a: number) => (a >= 1000 ? `${num(a / 1000, 2)} kA` : `${num(a / 1000, 2)} kA (${num(a, 0)} A)`);
const zs = (z: C, f = 4) => `${num(z.re, f)} ${z.im < 0 ? '−' : '+'} j${num(Math.abs(z.im), f)}`;
const XS = Array.from({ length: 61 }, (_, i) => i * 0.125);

/** Screen 1 hand-calculation steps (Ω, A → kA). */
function s1Steps(km: number): NStep[] {
  const z = zParts(km);
  return [
    { label: S.ZQ, sym: '|Z_Q| = c·U²/S″k → Z_Q = |Z_Q|·(R/X + j)/√(1 + (R/X)²)', formula: `1.0 × 13.8² / 450 → ${zs(z.ZQ)}`, value: abs(z.ZQ), unit: 'Ω', frac: 4 },
    { label: S.ZL, sym: "Z_L = z'_L·ℓ", formula: `(0.130 + j0.108) · ${km} = ${zs(z.ZL)}`, value: abs(z.ZL), unit: 'Ω', frac: 4 },
    { label: S.Zs, sym: '|Z_Q + Z_L|', formula: `|${zs(z.Z)}|`, value: abs(z.Z), unit: 'Ω', frac: 4 },
    { label: S.Ik3, sym: 'I″k3 = c·U/(√3·|Z_Q + Z_L|)', formula: `1.0 × 13.8 kV / (√3 · ${num(abs(z.Z), 4)})`, value: z.I / 1000, unit: 'kA', frac: 2 },
  ];
}
/** Wrong methods W-01..W-04 for a 3PH hand calculation at `km` (screen 1, Q1). */
function s1Wrong(km: number, sk = SOURCE.skMVA.value) {
  const z = zParts(km, sk);
  return [
    { value: U / (Math.sqrt(3) * abs(z.ZL)) / 1000, why: S.w01 },
    { value: U / abs(z.Z) / 1000, why: S.w02 },
    { value: U / (Math.sqrt(3) * (abs(z.ZQ) + abs(z.ZL))) / 1000, why: S.w03 },
    { value: U / (Math.sqrt(3) * z.zq) / 1000, why: S.w04 },
  ];
}

/** Screen 2 steps (engine Thevenin impedances at the fault; Z0 already holds 3Rn and the network C0). */
function s2Steps(km: number): NStep[] {
  const r = fault(km, 'SLG');
  const z2 = add(r.z1, r.z1), sum = add(z2, r.z0);
  return [
    { label: S.Z1x2, sym: '2Z_1 = 2·(Z_Q + Z_L)', formula: zs(z2), value: abs(z2), unit: 'Ω', frac: 4 },
    // the engine's cable is a π: half its own capacitance at each end (recomputed by hand in D-099)
    { label: S.Z0, sym: "Z_0 = ((Z_0Q + 3R_N) ∥ (C_0 + c'_0L·ℓ/2) + Z_0L) ∥ c'_0L·ℓ/2", formula: zs(r.z0, 3), value: abs(r.z0), unit: 'Ω', frac: 3 },
    { label: S.Zsum, sym: '|2Z_1 + Z_0|', formula: `|${zs(sum, 3)}|`, value: abs(sum), unit: 'Ω', frac: 2 },
    { label: S.Ik1, sym: 'I″k1 = √3·c·U/|2Z_1 + Z_0|', formula: `√3 · 1.0 × 13.8 kV / ${num(abs(sum), 2)}`, value: r.ikA / 1000, unit: 'kA', frac: 3 },
  ];
}

/** Screen 3: the 9-step per-unit chain of sc.md §4C. */
function puSteps(kva: Kva, km: number): NStep[] {
  const p = puChain(kva, km);
  const sMVA = kva / 1000;
  return [
    { label: S.pu.b, sym: 'I_b = S_b/(√3·U_b)', formula: '100 MVA / (√3 · 13.8 kV)', value: p.bMV.iA, unit: 'A', frac: 1 },
    { label: S.pu.zq, sym: 'z_Q = Z_Q/(U_b²/S_b)', formula: zs(p.zQ, 6), value: abs(p.zQ), unit: 'pu', frac: 6 },
    { label: S.pu.zc, sym: 'z_C = Z_L/(U_b²/S_b)', formula: zs(p.zC, 6), value: abs(p.zC), unit: 'pu', frac: 6 },
    { label: S.pu.sum1, sym: 'I = I_b/|z_Q + z_C|', formula: `|${zs(p.zRmu, 6)}| → I = ${num(p.iRmu, 0)} A`, value: abs(p.zRmu), unit: 'pu', frac: 6 },
    { label: S.pu.zt, sym: 'u_R = P_k/S_r; z_T(S_r) = u_R + j√(u_k² − u_R²)', formula: zs(p.zTown, 6), value: abs(p.zTown), unit: 'pu', frac: 4 },
    { label: S.pu.cb, sym: 'z_T = u_k·S_b/S_r', formula: `(${zs(p.zTown, 6)}) · 100 MVA / ${sMVA} MVA = ${zs(p.zT, 6)}`, value: abs(p.zT), unit: 'pu', frac: 4 },
    { label: S.pu.lv, sym: 'I_b = S_b/(√3·U_b)', formula: '100 MVA / (√3 · 0.4 kV)', value: p.bLV.iA, unit: 'A', frac: 1 },
    { label: S.pu.sum2, sym: '|z_Q + z_C + z_T|', formula: `|${zs(p.zLv, 6)}|`, value: abs(p.zLv), unit: 'pu', frac: 4 },
    { label: S.pu.ik, sym: 'I″k3 = I_b/|z_Q + z_C + z_T|', formula: `${num(p.bLV.iA, 1)} / ${num(abs(p.zLv), 4)}`, value: p.iLv / 1000, unit: 'kA', frac: 2 },
  ];
}
/** Worked-example inputs (teaching rule 4/5, D-097): symbol = value unit · usual source, before the steps. */
const inMV = (km: number): WInput[] => [
  { sym: 'U', value: '13.8', unit: 'kV', src: 'sld' }, { sym: 'c', value: '1.0', unit: '', src: 'assumption', note: { ar: '(حساب اللعبة؛ المعيار يحدّد قيم الحالة القصوى)', en: '(the game call; the standard sets the maximum-case values)' } },
  { sym: 'S″k', value: String(SOURCE.skMVA.value), unit: 'MVA', src: 'study', chip: SC.skStation }, { sym: 'R/X', value: String(SOURCE.rx.value), unit: '', src: 'assumption', chip: SC.rxSource },
  { sym: "z'_L", value: `${CABLE_3x300AL.rOp.toFixed(3)} + j${CABLE_3x300AL.x.toFixed(3)}`, unit: 'Ω/km', src: 'datasheet' }, { sym: 'ℓ', value: String(km), unit: 'km', src: 'sld' },
];
const inSLG = (km: number): WInput[] => [
  ...inMV(km), { sym: 'I_N', value: String(SOURCE.nerCurrentA.value), unit: 'A', src: 'nameplate', chip: SC.ner },
  { sym: "z'_0L", value: `${CABLE_3x300AL.r0.toFixed(2)} + j${CABLE_3x300AL.x0.toFixed(2)}`, unit: 'Ω/km', src: 'datasheet' }, { sym: 'Z_0Q/Z_Q', value: String(SOURCE.z0OverZ1.value), unit: '', src: 'assumption' },
  { sym: 'C_0', value: num(SOURCE.restC0nF.value / 1000, 2), unit: 'µF', src: 'assumption', note: { ar: '(بقية مغذّيات المحطة)', en: '(the station\'s other feeders)' } },
  { sym: "c'_0L", value: num(CABLE_3x300AL.c0nF / 1000, 3), unit: 'µF/km', src: 'datasheet' },
];
const inPU = (kva: Kva, km: number): WInput[] => {
  const tr = TRAFOS.find((t) => t.id === `T${kva}`)!;
  return [
    { sym: 'S_b', value: '100', unit: 'MVA', src: 'choice' }, { sym: 'U_b', value: '13.8 / 0.4', unit: 'kV', src: 'sld' },
    { sym: 'S″k', value: String(SOURCE.skMVA.value), unit: 'MVA', src: 'study', chip: SC.skStation }, { sym: 'ℓ', value: String(km), unit: 'km', src: 'sld' },
    { sym: 'S_r', value: String(kva), unit: 'kVA', src: 'nameplate', note: { ar: `(= ${tr.sMVA} MVA)`, en: `(= ${tr.sMVA} MVA)` } }, { sym: 'u_k', value: String(tr.zPct), unit: '%', src: 'nameplate' },
    { sym: 'P_k', value: String(tr.pkkW), unit: 'kW', src: 'test' },
  ];
};
/** Wrong methods W-07..W-10 for the LV value (kA). */
function puWrong(kva: Kva, km: number) {
  const p = puChain(kva, km);
  return [
    { value: p.bLV.iA / abs(add(p.zRmu, p.zTown)) / 1000, why: S.w07 },
    { value: p.bMV.iA / abs(p.zLv) / 1000, why: S.w08 },
    { value: (100e3 / 0.4) / abs(p.zLv) / 1000, why: S.w09 },
    { value: (kva / (Math.sqrt(3) * 0.4)) / (p.uk / 100) / 1000, why: S.w10 },
  ];
}

/** Minimal one-line: source → cable → fault point (LTR, decorative; the readout carries the values). */
function OneLine({ km, max = 7.5, lv = false }: { km: number; max?: number; lv?: boolean }) {
  const x = 60 + (km / max) * 240;
  return (
    <svg class="k-oneline" viewBox="0 0 360 64" dir="ltr" aria-hidden="true">
      <circle cx="30" cy="30" r="14" class="ol-src" /><text x="30" y="58" text-anchor="middle" class="tick">{tx(S2.gs)}</text>
      <line x1="44" y1="30" x2={x} y2="30" class="ol-cable" />
      <text x={(44 + x) / 2} y="22" text-anchor="middle" class="tick">{num(km, 2)} km</text>
      <rect x={x - 6} y="22" width="12" height="16" class="ol-rmu" />
      {lv ? <><line x1={x + 6} y1="30" x2={x + 30} y2="30" class="ol-cable" /><circle cx={x + 38} cy="30" r="8" class="ol-tx" /><circle cx={x + 48} cy="30" r="8" class="ol-tx" /><path d={`M${x + 62} 20 l6 10 h-6 l6 10`} class="ol-flt" /></>
        : <path d={`M${x + 10} 18 l6 12 h-6 l6 12`} class="ol-flt" />}
    </svg>
  );
}

function Readout({ rows }: { rows: [Text, string][] }) {
  return <dl class="k-readout">{rows.map(([l, v], i) => <div key={i}><dt><RxS t={l} /></dt><dd dir="ltr">{v}</dd></div>)}</dl>;
}

function Screen1() {
  const [km, setKm] = useState(2);
  const [calc, setCalc] = useState<Calc>('game');
  const [shown, setShown] = useState(false);
  const z = calc === 'game' ? zParts(km) : zParts(km, SOURCE.skMVA.value, 1.1, true);
  const g = useMemo(() => XS.map((d) => [d, ik3(d) / 1000] as [number, number]), []);
  const m = useMemo(() => XS.map((d) => [d, ik3(d, { calc: 'max' }) / 1000] as [number, number]), []);
  const cut = (pts: [number, number][]) => (shown ? pts : pts.filter(([d]) => d <= 2.01));
  const iNow = ik3(km, { calc });
  const target = distanceFor(8000);
  return (
    <>
      <p><RxS t={S.s1intro} /></p>
      <p class="k-note"><RxS t={S2.cDef} /></p>
      <Challenge prompt={<p><RxS t={S.c1} /></p>} enStem={S.c1.en} answer={ik3(4) / 1000} tol={0.1} unit="kA" skill="sc.ik3" item="sc.c1" test="c1" onSolved={() => setShown(true)}
        wrongMap={[{ value: ik3(2) / 2000, why: S.c1w }]} solution={<p class="k-ltr"><SymProse s={`I″k3(4 km) = ${kAf(ik3(4))}; |Z_Q| = ${num(abs(zParts(4).ZQ), 4)} Ω, |Z_Q + Z_L(4 km)| = ${num(abs(zParts(4).Z), 4)} Ω`} /></p>} />
      {/* the fault-current path of this screen (D-102); its return through the other phases waits for C6 */}
      <FaultPath screen={1} km={km} />
      <OneLine km={km} />
      <LinPlot x={[0, 7.5]} y={[0, 20]} xStep={1} yStep={5} xLabel={tx(S.xKm)} yLabel={tx(S.yKA)} title={tx(S.plot1)} desc={`${num(km, 2)} km → ${kAf(iNow)}`}
        series={[{ id: 'g', pts: cut(g), cls: 'c1', label: tx(S.calc.game) }, { id: 'm', pts: cut(m), cls: 'c2', label: tx(S.calc.max), dash: true }]}
        markers={[{ x: km, cls: 'c3', label: `${num(km, 2)} km` }]} dots={[{ x: km, y: iNow / 1000, cls: calc === 'game' ? 'c1' : 'c2' }]} />
      {!shown && <button class="ghost" onClick={() => setShown(true)}><RxS t={S2.reveal} /></button>}
      <Slider label={tx(S.dist)} value={km} min={0} max={7.5} step={0.05} unit="km" frac={2} onChange={setKm} test="km" />
      <div class="k-field"><span class="k-lbl"><RxS t={S2.calcL} /></span>
        <Choices name="calc1" value={calc} options={[{ id: 'game', label: tx(S.calc.game) }, { id: 'max', label: tx(S.calc.max) }]} onChange={(v) => setCalc(v as Calc)} /></div>
      <Readout rows={[[S.ZQ, `${zs(z.ZQ)} Ω`], [S.ZL, `${zs(z.ZL)} Ω`], [S.Ik3, kAf(iNow)]]} />
      <p class="k-note"><RxS t={S.sqrt3} /></p>
      <FadedSteps title={S.E1} inputs={inMV(2)} steps={s1Steps(2)} blank={[]} />
      <FadedSteps title={S.E2} inputs={inMV(3)} steps={s1Steps(3).slice(0, 3)} blank={[]} />
      <Challenge prompt={<p><RxS t={S2.c2final} /></p>} answer={zParts(3).I / 1000} tol={0.03} unit="kA" skill="sc.ik3" item="sc.c2" test="c2"
        wrongMap={s1Wrong(3)} solution={<p class="k-ltr">13.8 kV / (√3 · {num(abs(zParts(3).Z), 4)} Ω) = {kAf(zParts(3).I)}</p>} />
      <C3 target={target} />
    </>
  );
}

/** C3: drag the distance to where I″k3 = 8 kA (20 × Is of the feeder relay). */
function C3({ target }: { target: number }) {
  const [d, setD] = useState(1);
  const [n, setN] = useState(0);
  const [ok, setOk] = useState<boolean | null>(null);
  const check = () => { const good = Math.abs(d - target) <= 0.1; if (n === 0) recordEvidence('sc.ik3', good, 'sc.c3'); setN(n + 1); setOk(good); };
  return (
    <section class="k-chal">
      <p><RxS t={S.c3} /></p>
      <Slider label={tx(S.dist)} value={d} min={0} max={7.5} step={0.05} unit="km" frac={2} onChange={(v) => { setD(v); setOk(null); }} test="c3km" />
      <p class="k-ltr">I″k3 = {kAf(ik3(d))}</p>
      <button class="primary" onClick={check}><RxS t={S.check} /></button>
      {ok !== null && <p role="status" class={`k-fb ${ok ? 'ok' : 'no'}`}><RxS t={ok ? S.c3ok : S.c3no} /></p>}
    </section>
  );
}

function Screen2() {
  const [km, setKm] = useState(2);
  const [earth, setEarth] = useState<Earthing>('ner');
  const slg = useMemo(() => XS.map((d) => [d, ik1(d, { earthing: earth }) / 1000] as [number, number]), [earth]);
  const tph = useMemo(() => XS.map((d) => [d, ik3(d) / 1000] as [number, number]), []);
  const i1 = ik1(km, { earthing: earth }), i3 = ik3(km);
  const te = elementTime(EARTH, i1);
  const yMax = earth === 'ner' ? 1.2 : 20;
  // predict first (review r1 I-4, D-102): the phase-to-earth current (plot, readout, examples) states C5's key, so it
  // waits for C5's first attempt; answering on the page opens it without a reload
  useRecheck();
  const t5 = itemTried('sc.c5');
  const W = tx(S2.waitVal);
  return (
    <>
      <p><RxS t={S.s2intro} /></p>
      <Quiz items={[C5]} onAnswer={(id, ok) => recordEvidence('sc.earth', ok, `sc.${id}`)} />
      {/* the earth return through the NER is C5's reason: those steps wait for C5 (D-102) */}
      <FaultPath screen={2} km={km} />
      <OneLine km={km} />
      {t5 ? <LinPlot x={[0, 7.5]} y={[0, yMax]} xStep={1} yStep={earth === 'ner' ? 0.2 : 5} xLabel={tx(S.xKm)} yLabel={tx(S.yKA)} title={tx(S.plot2)} desc={`${num(km, 2)} km → ${kAf(i1)}`}
        series={[{ id: 's', pts: slg, cls: 'c2', label: tx(S.slg) }, ...(earth === 'solid' ? [{ id: 't', pts: tph, cls: 'c1', label: tx(S.tph), dash: true }] : [])]}
        markers={[{ x: km, cls: 'c3', label: `${num(km, 2)} km` }]} dots={[{ x: km, y: i1 / 1000, cls: 'c2' }]} />
        : <p class="k-note" data-test="sc2-wait"><RxS t={S2.waitPlot} /></p>}
      <Slider label={tx(S.dist)} value={km} min={0} max={7.5} step={0.05} unit="km" frac={2} onChange={setKm} test="km2" />
      <div class="k-field"><span class="k-lbl"><RxS t={S2.earthL} /></span>
        <Choices name="earth" value={earth} options={[{ id: 'ner', label: tx(S.earthing.ner) }, { id: 'solid', label: tx(S.earthing.solid) }]} onChange={(v) => setEarth(v as Earthing)} /></div>
      <Readout rows={[[S.slg, t5 ? kAf(i1) : W], [S.tph, kAf(i3)], [S2.earthT, !t5 ? W : Number.isFinite(te) ? `${num(te, 3)} s` : tx(S2.noTrip)]]} />
      {earth === 'solid' && <p class="k-note"><RxS t={S2.slgNote} /></p>}
      {t5 && <>
        <FadedSteps title={S.E1b} inputs={inSLG(2)} steps={s2Steps(2)} blank={[]} />
        <p class="k-note"><RxS t={S.earthEl} /></p>
        <FadedSteps title={S.E2b} inputs={inSLG(0)} steps={s2Steps(0)} blank={[3]} tol={0.03} onDone={(ok) => recordEvidence('sc.earth', ok, 'sc.e2b')} />
      </>}
      <Quiz items={[C6]} onAnswer={(id, ok) => recordEvidence('sc.earth', ok, `sc.${id}`)} />
    </>
  );
}

function Screen3() {
  const [kva, setKva] = useState<Kva>(1500);
  const [km, setKm] = useState(2);
  const p = puChain(kva, km);
  const v = lvIec(kva, km);
  const mv = [...v.mv1].sort((a, b) => b - a);
  // predict first (review r1 I-4, D-102): the LV phase-to-earth current states C9's key, what the 13.8 kV relay sees
  // for it states C10's; each waits for its item's first attempt
  useRecheck();
  const t9 = itemTried('sc.c9'), t10 = itemTried('sc.c10');
  const W = tx(S2.waitVal);
  return (
    <>
      <p><RxS t={S.s3intro} /></p>
      <details class="k-need"><summary><RxS t={S2.need} /></summary>{S2.puNeed.map((b, i) => <p key={i}><RxS t={b} /></p>)}</details>
      <Quiz items={[C9, C10]} onAnswer={(id, ok) => recordEvidence('sc.lv', ok, `sc.${id}`)} />
      {/* the LV earth return (C9's reason) and the two-phase current on 13.8 kV (C10's key) wait for those items (D-102) */}
      <FaultPath screen={3} km={km} />
      <OneLine km={km} lv />
      <Slider label={tx(S.rmuKm)} value={km} min={0.5} max={7.5} step={0.5} unit="km" frac={1} onChange={setKm} test="km3" />
      <div class="k-field"><span class="k-lbl"><RxS t={S2.kvaL} /></span>
        <Choices name="kva" value={String(kva)} options={[500, 1000, 1500].map((k) => ({ id: String(k), label: `${k} kVA` }))} onChange={(x) => setKva(Number(x) as Kva)} /></div>
      <Readout rows={[[S2.rmuIk, kAf(p.iRmu)], [S2.puRes, kAf(p.iLv)], ]} />
      <Readout rows={[[S.iec, `I″k3 ${kAf(v.ik3)}`], [S.slg, t9 ? `I″k1 ${kAf(v.ik1)}` : W]]} />
      <Readout rows={[[S.mvSees, `3PH ${num(v.mv3[0]!, 0)} A`], [S.slg, t10 ? `${num(mv[0]!, 0)} / ${num(mv[1]!, 0)} / ${num(mv[2]!, 0)} A` : W], [S2.earthT, t10 ? tx(S2.noTrip) : W]]} />
      <p class="k-note"><RxS t={S.atTerm} /></p>
      <FadedSteps title={S.E1c} inputs={inPU(1500, 2)} steps={puSteps(1500, 2)} blank={[]} />
      <p class="k-note"><RxS t={S2.e2steps} /></p>
      <FadedSteps title={S.E2c} inputs={inPU(1000, 3)} steps={puSteps(1000, 3).slice(0, 8)} blank={[5, 7]} tol={0.03} />
      <Challenge prompt={<><p><RxS t={S.c8} /></p><p><RxS t={S2.c8final} /></p></>} answer={puChain(1000, 3).iLv / 1000} tol={0.03} unit="kA" skill="sc.pu" item="sc.c8" test="c8"
        wrongMap={puWrong(1000, 3)} solution={<p class="k-ltr">144 337.6 A / {num(abs(puChain(1000, 3).zLv), 4)} = {kAf(puChain(1000, 3).iLv)}</p>} />
    </>
  );
}

/** C4: S″k and the calculation setting at the busbar and at 2 km. */
function C4() {
  const [sk, setSk] = useState(450);
  const [calc, setCalc] = useState<Calc>('game');
  // the two findings wait until the learner has changed S″k and the calculation (they state what the exploring shows)
  const [moved, setMoved] = useState<{ sk?: boolean; calc?: boolean }>({});
  return (
    <section class="k-chal">
      <p><RxS t={S.c4} /></p>
      <Slider label={tx(S.sk)} value={sk} min={250} max={600} step={25} unit="MVA" frac={0} onChange={(v) => { setSk(v); setMoved((m) => ({ ...m, sk: true })); }} test="c4sk" />
      <div class="k-field"><span class="k-lbl"><RxS t={S2.calcL} /></span>
        <Choices name="calc4" value={calc} options={[{ id: 'game', label: tx(S.calc.game) }, { id: 'max', label: tx(S.calc.max) }]} onChange={(v) => { setCalc(v as Calc); setMoved((m) => ({ ...m, calc: true })); }} /></div>
      <Readout rows={[[S.bus, kAf(ik3(0, { calc, skMVA: sk }))], [S.at2, kAf(ik3(2, { calc, skMVA: sk }))]]} />
      {moved.sk ? <p class="k-note" data-test="c4n1"><RxS t={S.c4n1} /></p> : <p class="k-note"><RxS t={S2.c4wait} /></p>}
      {moved.calc && <p class="k-note" data-test="c4n2"><RxS t={S.c4n2} /></p>}
    </section>
  );
}

/** C11: game call vs IEC 60909 max case at the LV terminals; KT shown as a calculation correction (max case only). */
function C11() {
  const [kva, setKva] = useState<Kva>(1500);
  const [calc, setCalc] = useState<Calc>('max');
  const [kt, setKt] = useState(true);
  const v = lvIec(kva, 2, { calc, kt });
  return (
    <section class="k-chal">
      <p><RxS t={S.c11} /></p>
      <Choices name="kva11" value={String(kva)} options={[500, 1000, 1500].map((k) => ({ id: String(k), label: `${k} kVA` }))} onChange={(x) => setKva(Number(x) as Kva)} />
      <div class="k-field"><span class="k-lbl"><RxS t={S2.calcL} /></span>
        <Choices name="calc11" value={calc} options={[{ id: 'game', label: tx(S.calc.game) }, { id: 'max', label: tx(S2.maxLv) }]} onChange={(x) => setCalc(x as Calc)} /></div>
      <label class="k-check"><input type="checkbox" checked={calc === 'max' && kt} disabled={calc !== 'max'} onChange={(e) => setKt((e.target as HTMLInputElement).checked)} /> <RxS t={S.ktOn} /></label>
      <Readout rows={[[S.tph, kAf(v.ik3)], [S.slg, kAf(v.ik1)], [S.mvSees, `${num(v.mv3[0]!, 0)} A`]]} />
      <p class="k-note"><RxS t={S.ktNote} /></p>
    </section>
  );
}

/** Seeded numeric item (Q1, Q3): new values on demand; worked solution after every answer. */
function SeededQ({ id, make }: { id: string; make: (r: () => number) => { prompt: Text; answer: number; wrong: WrongEntry[]; solution: string; skill: string } }) {
  const [seed, setSeed] = useState(() => itemSeed(id));
  const g = splitmix32(seed);
  const q = make(() => g() / 4294967296);
  return (
    <div>
      <Challenge key={seed} prompt={<p><RxS t={q.prompt} /></p>} enStem={q.prompt.en} answer={q.answer} unit="kA" tol={0.03} skill={q.skill} item={`${id}:${seed}`} solution={<p class="k-ltr"><SymProse s={q.solution} /></p>}
        wrongMap={q.wrong.filter((w) => Math.abs(w.value - q.answer) > 0.04 * q.answer)} />
      <button class="ghost" onClick={() => setSeed(itemSeed(id, true))}><RxS t={S.newQ} /></button>
    </div>
  );
}

export function q1(r: () => number) {
  const sk = 250 + 25 * Math.floor(r() * 15), d = 0.5 * (1 + Math.floor(r() * 14));
  const z = zParts(d, sk);
  const wrong = [...s1Wrong(d, sk), { value: zParts(d, sk, 1.0, true).I / 1000, why: S.q1r20 }];
  return { prompt: S.q1(sk, d), answer: z.I / 1000, wrong, skill: 'sc.ik3',
    solution: `|Z_Q| = 13.8²/${sk} = ${num(z.zq, 4)} Ω → Z_Q = ${zs(z.ZQ)};  Z_Q + Z_L = ${zs(z.Z)}, |Z_Q + Z_L| = ${num(abs(z.Z), 4)} Ω;  I″k3 = 13.8/(√3·${num(abs(z.Z), 4)}) = ${num(z.I / 1000, 2)} kA` };
}

export function q3(r: () => number) {
  const kva = ([500, 1000, 1500] as const)[Math.floor(r() * 3)]!, d = 1 + Math.floor(r() * 5);
  const p = puChain(kva, d);
  return { prompt: S.q3(kva, p.uk, num(p.iRmu / 1000, 2)), answer: p.iLv / 1000, wrong: puWrong(kva, d), skill: 'sc.lv',
    solution: `|z_RMU| = 4183.7/${num(p.iRmu, 0)} = ${num(abs(p.zRmu), 4)} pu;  z_T = ${p.uk} % · 100 MVA/${kva / 1000} MVA → ${num(abs(p.zT), 3)} pu;  |z_RMU + z_T| = ${num(abs(p.zLv), 4)};  I″k3 = 144337.6/${num(abs(p.zLv), 4)} = ${num(p.iLv / 1000, 2)} kA` };
}

/**
 * The lab has no screen gates; for the opening chain (D-091) a screen counts as answered once each of its items has had
 * its first attempt (gs.evItems), so a step that states a screen's key waits for those items.
 */
const SCREEN_ITEMS = [['c1', 'c2', 'c3'], ['c5', 'c6'], ['c9', 'c10', 'c8']];
export const screenOpen = (n: number) => (SCREEN_ITEMS[n - 1] ?? []).every((i) => itemTried(`sc.${i}`));

export default function ScLab({ go, screen, payload, shiftCase, back }: LabProps) {
  const [step, setStep] = useState<StepId>('try');
  // −1 = the opening chain (D-091), the default unless an address or a shift names a screen; 0…2 = the reviewed screens 1–3
  const [scr, setScr] = useState(() => (screen === '2' ? 1 : screen === '3' ? 2 : screen || payload || shiftCase ? 0 : -1));
  // «لماذا؟» from an earth fault (D-081): with a NER the shift's earth-fault current is nearly C5's answer at any
  // distance, so the current waits for C5's first attempt
  const from = shiftCase?.kind === 'earth-fault' ? shiftCase : null;
  const tryStep = (
    <>
      {from && <FromShift c={from} reveal={() => itemTried('sc.c5')} />}
      {payload && !shiftCase && <FromShiftNone />}
      <div class="k-field"><span class="k-lbl"><RxS t={S.scrL} /></span>
        <Choices name="screen" value={String(scr)} options={[{ id: '-1', label: tx(CHAIN_UI.chainName) }, ...S.scr.map((s, i) => ({ id: String(i), label: `${i + 1} · ${tx(s)}` }))]} onChange={(v) => setScr(Number(v))} /></div>
      {scr === -1 && <OpeningChain storeKey="gs.labsc.chain" texts={CHS} steps={CHAIN_SC} screenOpen={screenOpen} onGo={(n) => { setScr(n - 1); setStep('try'); if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 }); }} />}
      {scr === 0 && <Screen1 />}
      {scr === 1 && <Screen2 />}
      {scr === 2 && <Screen3 />}
    </>
  );
  const sf = (k: string) => <StepFormula f={FORMULAS[k]!} math={F} syms={SYMS} />;
  const goScr = (n: number) => { setScr(n - 1); setStep('try'); if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 }); };
  const lu = mkLater();
  const op = [1, 2, 3].map((n) => step !== 'try' && screenOpen(n));
  // teaching template (rule 10, D-097): topics, one section each, then how to use. Each worked example waits for its
  // screen's items (the phase-to-earth example prints C5's value; METHOD M8)
  const understand = (
    <>
      <TopicList topics={(['three', 'earth', 'pu', 'max'] as const).map((id) => ({ id, title: TOPICS[id].title }))} />
      <Topic id="three" n={1} title={TOPICS.three.title}>
        <CaseCard {...TOPICS.three.case} test="case-three" />
        {/* the topic's prose waits for its screen (review r2: S.u[4] states the keys of C9 and C10, S.u[2] points at C5) */}
        {op[0] && <div data-test="u-three"><p><RxS t={S.u[0]!} /></p><p><RxS t={S.u[1]!} /></p></div>}
        {sf('zq')}{sf('zl')}{sf('ik3')}
        <Note kind="assume"><p><RxS t={NOTES.rx} /></p></Note>
        <Note kind="note"><p><RxS t={NOTES.temp} /></p></Note>
        {op[0] ? <WorkedExample title={S.E1} intro={WORKED.e1} inputs={inMV(2)} steps={s1Steps(2)} blank={[]} /> : lu(1)}
      </Topic>
      <Topic id="earth" n={2} title={TOPICS.earth.title} bridge={TOPICS.earth.bridge}>
        <CaseCard {...TOPICS.earth.case} test="case-earth" />
        {op[1] && <p data-test="u-earth"><RxS t={S.u[2]!} /></p>}
        {sf('rn')}{sf('z0')}{sf('ik1')}
        {sf('ik')}
        <VariantTable {...VARIANTS} test="variants-ik" />
        <Note kind="note"><p><RxS t={NOTES.general} /></p></Note>
        <Note kind="assume"><p><RxS t={NOTES.ner} /> <SourceChip c={SC.ner} /></p><p><RxS t={NOTES.cap} /></p></Note>
        {op[1] ? <WorkedExample title={S.E1b} intro={WORKED.e1} inputs={inSLG(2)} steps={s2Steps(2)} blank={[]} /> : lu(2)}
      </Topic>
      <Topic id="pu" n={3} title={TOPICS.pu.title} bridge={TOPICS.pu.bridge}>
        <CaseCard {...TOPICS.pu.case} test="case-pu" />
        {op[2] && <div data-test="u-pu"><p><RxS t={S.u[3]!} /></p><p><RxS t={S.u[4]!} /></p></div>}
        {sf('ib')}{sf('zt')}{sf('ikpu')}
        <Note kind="note"><p><RxS t={NOTES.terminals} /></p></Note>
        {op[2] ? <WorkedExample title={S.E1c} intro={WORKED.e1} inputs={inPU(1500, 2)} steps={puSteps(1500, 2)} blank={[]} /> : lu(3)}
      </Topic>
      <Topic id="max" n={4} title={TOPICS.max.title} bridge={TOPICS.max.bridge}>
        <CaseCard {...TOPICS.max.case} test="case-max" />
        {sf('kt')}
        <C4 />
        {/* C11's explorer prints the LV phase-to-earth and three-phase currents side by side, C9's key: it waits for
            screen 3 (found by the extended leak test, review r5 I-6) */}
        {op[2] ? <C11 /> : lu(3)}
        <Note kind="note"><p><RxS t={NOTES.minCase} /></p></Note>
      </Topic>
      <LockedCard need={lu} screens={S.scr} done={screenOpen} onGo={goScr} />
      <HowTo items={HOWTO} />
    </>
  );
  // «تحقّق» and «للمتقدمين» wait for the screens they test or cue (D-100, the leak class of review r4 C-3/C-4)
  const lc = mkLater();
  const check = (
    <>
      {op[0] ? <SeededQ id="sc.q1" make={q1} /> : lc(1)}
      {op[1] ? <Quiz items={[Q2]} onAnswer={(id, ok) => recordEvidence('sc.earth', ok, `sc.${id}`)} /> : lc(2)}
      {op[2] ? <SeededQ id="sc.q3" make={q3} /> : lc(3)}
      <LockedCard need={lc} screens={S.scr} done={screenOpen} onGo={goScr} />
    </>
  );
  const advanced = ![1, 2, 3].every(screenOpen) ? <p class="k-note" data-test="adv-later"><RxS t={TPL.advLater} /></p> : (
    <>
      <p><RxS t={S.adv.kappa} /></p>
      <p><RxS t={S.adv.ith} /></p>
      <p><RxS t={S.ktNote} /></p>
      <p><RxS t={S.adv.minCase} /></p>
      <p><RxS t={S.adv.types} /></p>
      <p><RxS t={S.adv.c18} /></p>
    </>
  );
  const inGrid = (
    <>
      <p><RxS t={S.grid.g2} /></p><a class="btn ghost" href="#/play?v=1&s=6&d=normal"><RxS t={S.grid.open} /></a>
      <p><RxS t={S.grid.g5} /></p><a class="btn ghost" href="#/play?v=1&s=28&d=normal"><RxS t={S.grid.open} /></a>
      <p><RxS t={S.grid.g4} /></p>
    </>
  );
  return <LabShell title={tx(S.title)} overview={<LabOverview what={OVERVIEW} syms={SYMS} />} fromGame={!!from} ret={back} step={step} onStep={setStep} go={go} steps={{ try: tryStep, understand, check }} advanced={advanced} inGrid={inGrid} />;
}

