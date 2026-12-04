/**
 * Evaluate the TypeScript engine on the fixed cross-check case list and write validation/out/engine.json.
 * Each case carries its full input (network, fault, options) so the Python references (validation/check_*.py)
 * rebuild the same network independently from the same parameter values (src/data/params.ts).
 *
 * Run (no tsx in this repo; esbuild is in node_modules):
 *   npx esbuild validation/dump_engine.ts --bundle --platform=node --format=esm --outfile=<tmp>/dump.mjs && node <tmp>/dump.mjs
 * validation/run_all.sh does this.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { shortCircuit, type FaultLocation, type FaultType, type ScOptions, type BranchFault } from '../src/engine/shortcircuit';
import { bases, changeBase, feederZ, transformerZ, ukrFromPk, oneLine, toPu, fromPu, type OneLineElement, type OneLineSource } from '../src/engine/perunit';
import { CABLE_3x300AL, SOURCE, TRAFOS } from '../src/data/params';
import { phaseSet, lineVoltages, starLoad, deltaLoad, sequence, unbalance, power, instantPower, deltaToStar, starToDelta, polar, type Three } from '../src/engine/threephase';
import { seriesZ, inst, rms, complexPower, powerInfo, instantSplit, tanPhi, qcFor, qOf, currentAtPf, lineLoss3, withBank, capC, capQ, bankAt, truePf, resonanceOrder } from '../src/engine/power';
import { div } from '../src/engine/math/complex';
import { txData, ikInfinite, regulation, u2Held, tapPct, lvNoLoadPu, losses, efficiency, kMaxEff, groupShift, hvLineCurrents, dynTurns, parallel, loadZ, emf, zOnBase, shareIEC, type Group } from '../src/engine/transformer';
import { customerMinutes, indices, restorationPlan, planEvents, yearEvents, kwOf, type Ring, type Timing, type Mode, type YearEvent } from '../src/engine/reliability';
import type { Network, CableType } from '../src/engine/model';
import type { C } from '../src/engine/math/complex';

// output directory: argv[2], else validation/out under the current directory (run from the repository root)
const OUT = join(process.argv[2] ?? join(process.cwd(), 'validation', 'out'), 'engine.json');

// ── networks ─────────────────────────────────────────────────────────────────────────────────────────────────
const NER_OHM = (13.8 * 1000) / Math.sqrt(3) / SOURCE.nerCurrentA.value; // 1000 A NER ⇒ 7.967 Ω

function cableType(withC0: boolean): CableType {
  const { ampacity40C: _a, ...t } = CABLE_3x300AL;
  void _a;
  return withC0 ? t : { ...t, c0nF: 0 };
}

/** 13.8 kV radial: GS —C1 2.0 km— B1 —C2 1.5 km— B2, 3×300 Al, game source (450 MVA, R/X 0.07, NER 1000 A). */
function mvRadial(withC0: boolean, skMinMVA?: number): Network {
  return {
    buses: [{ id: 'GS', kind: 'source', vnKV: 13.8 }, { id: 'B1', kind: 'rmu', vnKV: 13.8 }, { id: 'B2', kind: 'rmu', vnKV: 13.8 }],
    sources: [{
      id: 'S', bus: 'GS', vSetPu: 1, skMVA: SOURCE.skMVA.value, ...(skMinMVA ? { skMinMVA } : {}), rx: SOURCE.rx.value,
      earthing: { kind: 'resistance', rOhm: NER_OHM }, z0OverZ1: SOURCE.z0OverZ1.value,
      ...(withC0 ? { restC0nF: SOURCE.restC0nF.value } : {}),
    }],
    cableTypes: [cableType(withC0)],
    cables: [
      { id: 'C1', from: 'GS', to: 'B1', type: CABLE_3x300AL.id, lengthKm: 2.0 },
      { id: 'C2', from: 'B1', to: 'B2', type: CABLE_3x300AL.id, lengthKm: 1.5 },
    ],
    switches: [], transformerTypes: [], transformers: [], loads: [], fpis: [], relays: [], fMainsHz: 60,
  };
}

/**
 * Closed 13.8 kV ring GS–R1–R2–GS (1.2, 2.5, 3.0 km) for κ method C. The two paths must have different R/X or
 * method C equals the radial κ, so K2/K3 use an illustrative overhead-line type (R 0.27, X 0.37 Ω/km at 60 Hz,
 * [A] test data only, not a game parameter).
 */
function mvRing(): Network {
  const n = mvRadial(false);
  const ohl: CableType = { ...cableType(false), id: 'OHL-test', r20: 0.27, rOp: 0.33, x: 0.37, r0: 0.45, x0: 1.2 };
  return {
    ...n,
    buses: [{ id: 'GS', kind: 'source', vnKV: 13.8 }, { id: 'R1', kind: 'rmu', vnKV: 13.8 }, { id: 'R2', kind: 'rmu', vnKV: 13.8 }],
    cableTypes: [...n.cableTypes, ohl],
    cables: [
      { id: 'K1', from: 'GS', to: 'R1', type: CABLE_3x300AL.id, lengthKm: 1.2 },
      { id: 'K2', from: 'R1', to: 'R2', type: ohl.id, lengthKm: 2.5 },
      { id: 'K3', from: 'R2', to: 'GS', type: ohl.id, lengthKm: 3.0 },
    ],
  };
}

/** research/27 §4.4: 13.8 kV infeed (R/X 0.1, solid) → SEC 1000 kVA Dyn11 → 0.4 kV bus. */
function lvNet(skMVA: number, kva = 1000): Network {
  return {
    buses: [{ id: 'MV', kind: 'source', vnKV: 13.8 }, { id: 'LV', kind: 'lv', vnKV: 0.4 }],
    sources: [{ id: 'S', bus: 'MV', vSetPu: 1, skMVA, rx: 0.1, earthing: { kind: 'solid' }, z0OverZ1: 1 }],
    cableTypes: [], cables: [], switches: [],
    transformerTypes: TRAFOS, transformers: [{ id: 'TX', hv: 'MV', lv: 'LV', type: `T${kva}`, vector: 'Dyn11' }],
    loads: [], fpis: [], relays: [], fMainsHz: 60,
  };
}

// ── SC cases ─────────────────────────────────────────────────────────────────────────────────────────────────
interface ScCase { name: string; net: Network; loc: FaultLocation; type: FaultType; opts: ScOptions }
const S20 = Math.sqrt(3) * 13.8 * 20;
const LVMAX = (c: number): ScOptions => ({ includeTransformers: true, maxCase: true, cQ: 1.1, c, applyKT: true });
const LVMIN: ScOptions = { includeTransformers: true, maxCase: false, cQ: 1.0, c: 0.95, applyKT: true };
const types: FaultType[] = ['3PH', 'SLG', 'LL', 'DLG'];

const sc: ScCase[] = [];
for (const t of types) sc.push({ name: `MV-${t}-B2-C0off-game`, net: mvRadial(false), loc: { bus: 'B2' }, type: t, opts: {} });
for (const t of types) sc.push({ name: `MV-${t}-B2-C0off-ext`, net: mvRadial(false), loc: { bus: 'B2' }, type: t, opts: { includeTransformers: true } });
for (const t of types) sc.push({ name: `MV-${t}-B2-C0on-game`, net: mvRadial(true), loc: { bus: 'B2' }, type: t, opts: {} });
sc.push({ name: 'MV-SLG-B2-C0on-zf5', net: mvRadial(true), loc: { bus: 'B2' }, type: 'SLG', opts: { zfOhm: 5 } });
for (const t of ['3PH', 'SLG'] as FaultType[]) {
  sc.push({ name: `MV-${t}-C2mid-C0off`, net: mvRadial(false), loc: { cable: 'C2', frac: 0.5 }, type: t, opts: {} });
  sc.push({ name: `MV-${t}-C2mid-C0on`, net: mvRadial(true), loc: { cable: 'C2', frac: 0.5 }, type: t, opts: {} });
}
for (const [sk, tag] of [[400, '400'], [S20, '478']] as const) for (const c of [1.05, 1.1]) for (const t of ['3PH', 'SLG'] as FaultType[]) {
  sc.push({ name: `LV-${t}-${tag}MVA-c${c.toFixed(2)}-KT`, net: lvNet(sk), loc: { bus: 'LV' }, type: t, opts: LVMAX(c) });
}
sc.push({ name: 'LV-3PH-400MVA-min', net: lvNet(400), loc: { bus: 'LV' }, type: '3PH', opts: LVMIN });
sc.push({ name: 'LV-SLG-400MVA-min', net: lvNet(400), loc: { bus: 'LV' }, type: 'SLG', opts: LVMIN });
const MVMIN: ScOptions = { maxCase: false, cQ: 1.0, c: 1.0, thetaEndC: 90 };
sc.push({ name: 'MV-3PH-B2-min-ext', net: mvRadial(false, 0.8 * SOURCE.skMVA.value), loc: { bus: 'B2' }, type: '3PH', opts: MVMIN });
sc.push({ name: 'MV-SLG-B2-min-ext', net: mvRadial(false, 0.8 * SOURCE.skMVA.value), loc: { bus: 'B2' }, type: 'SLG', opts: MVMIN });
sc.push({ name: 'MV-3PH-B2-min-game', net: mvRadial(false), loc: { bus: 'B2' }, type: '3PH', opts: { cFactor: 1.0, maxCase: false } });
sc.push({ name: 'MV-SLG-B2-min-game', net: mvRadial(false), loc: { bus: 'B2' }, type: 'SLG', opts: { cFactor: 1.0, maxCase: false } });
for (const t of ['3PH', 'LL', 'SLG'] as FaultType[]) sc.push({ name: `LV-${t}-Dyn11-MVside`, net: lvNet(400), loc: { bus: 'LV' }, type: t, opts: LVMAX(1.05) });
sc.push({ name: 'LV-3PH-Ith-0.2s', net: lvNet(400), loc: { bus: 'LV' }, type: '3PH', opts: { ...LVMAX(1.05), ithTkS: 0.2 } });
sc.push({ name: 'LV-3PH-Ith-1s', net: lvNet(400), loc: { bus: 'LV' }, type: '3PH', opts: { ...LVMAX(1.05), ithTkS: 1.0 } });
sc.push({ name: 'MV-3PH-B2-Ith-0.2s', net: mvRadial(false), loc: { bus: 'B2' }, type: '3PH', opts: { includeTransformers: true, ithTkS: 0.2 } });
sc.push({ name: 'MV-3PH-ring-R1-methodC', net: mvRing(), loc: { bus: 'R1' }, type: '3PH', opts: { kappaMethod: 'C' } });
sc.push({ name: 'MV-3PH-ring-R1-radialK', net: mvRing(), loc: { bus: 'R1' }, type: '3PH', opts: { includeTransformers: true } });

const cxj = (z: C) => [z.re, z.im];
const bf = (b: BranchFault) => ({ ia: b.ia, ib: b.ib, ic: b.ic, i3i0: b.i3i0, iMax: b.iMax });
const scOut = sc.map((k) => {
  const r = shortCircuit(k.net, k.loc, k.type, k.opts);
  return {
    name: k.name, net: k.net, loc: k.loc, type: k.type, opts: k.opts,
    out: {
      ikA: r.ikA, earthCurrentA: r.earthCurrentA, ipA: r.ipA, kappa: r.kappa, z1: cxj(r.z1), z0: cxj(r.z0),
      ipFaultA: r.ipFaultA ?? null, ithA: r.ithA ?? null,
      cables: Object.fromEntries([...r.cables].map(([id, b]) => [id, bf(b)])),
      sources: Object.fromEntries(r.sources),
      transformers: Object.fromEntries([...(r.transformers ?? new Map<string, { hv: BranchFault; lv: BranchFault }>())].map(([id, t]) => [id, { hv: bf(t.hv), lv: bf(t.lv) }])),
    },
  };
});

// ── per-unit cases ───────────────────────────────────────────────────────────────────────────────────────────
type PuCase = { name: string; fn: string; args: unknown[]; out: unknown };
const pu: PuCase[] = [];
const rec = (name: string, fn: string, args: unknown[], out: unknown) => pu.push({ name, fn, args, out });
for (const [s, v] of [[1, 13.8], [1, 0.4], [100, 13.8], [100, 132], [0.5, 0.4]] as const) {
  const b = bases(s, v);
  rec(`bases S=${s} V=${v}`, 'bases', [s, v], { zOhm: b.zOhm, iA: b.iA });
}
{
  const b = bases(100, 13.8);
  for (const [q, val] of [['Z', 0.3809], ['I', 18826.3], ['V', 14.49], ['S', 478.05]] as const) {
    rec(`toPu ${q}=${val} @100MVA/13.8kV`, 'toPu', [q, val, 100, 13.8], toPu(q, val, b));
    rec(`fromPu ${q} 0.731 @100MVA/13.8kV`, 'fromPu', [q, 0.731, 100, 13.8], fromPu(q, 0.731, b));
  }
}
for (const a of [[0.06, 1, 100, 13.8, 13.8], [0.06, 1, 100, 13.8, 13.2], [0.295, 67, 100, 132, 132], [0.05, 0.5, 1, 13.8, 13.2], [0.12, 30, 100, 33, 34.5]] as const) {
  rec(`changeBase ${a.join('/')}`, 'changeBase', [...a], changeBase(a[0], a[1], a[2], a[3], a[4]));
}
for (const a of [[1.0, 1, 500, 0], [1.1, 100, 450, 0.07], [1.1, 100, 400, 0.1], [1.0, 100, Math.sqrt(3) * 13.8 * 20, 0.1]] as const) {
  rec(`feederZ c=${a[0]} Sb=${a[1]} Sk=${a[2].toFixed(2)} rx=${a[3]}`, 'feederZ', [...a], cxj(feederZ(a[0], a[1], a[2], a[3])));
}
for (const t of TRAFOS) {
  const ukr = t.zPct / Math.sqrt(1 + t.xr * t.xr);
  rec(`transformerZ ${t.id} on 100 MVA`, 'transformerZ', [t.zPct, t.sMVA, 100, ukr, 13.8, 13.8], cxj(transformerZ(t.zPct, t.sMVA, 100, { ukrPct: ukr })));
  rec(`ukrFromPk ${t.id}`, 'ukrFromPk', [t.pkkW, t.sMVA], ukrFromPk(t.pkkW, t.sMVA));
}
rec('transformerZ T1000 on 100 MVA, 13.2 kV zone', 'transformerZ', [6, 1, 100, 0.9, 13.8, 13.2], cxj(transformerZ(6, 1, 100, { ukrPct: 0.9, urKV: 13.8, vBaseKV: 13.2 })));

const chains: { name: string; sBase: number; src: OneLineSource; chain: OneLineElement[] }[] = [
  {
    name: 'E5.1 (research/20 C5.3)', sBase: 1, src: { kV: 13.8, skMVA: 500, c: 1 },
    chain: [
      { kind: 'transformer', id: 'T1', srMVA: 1, ukPct: 6, ukrPct: ukrFromPk(9, 1), hvKV: 13.8, lvKV: 0.4 },
      { kind: 'cable', id: 'C1', rOhmPerKm: 0.130, xOhmPerKm: 0.100, lengthKm: 0.1 },
    ],
  },
  {
    name: 'E5.1 on 100 MVA', sBase: 100, src: { kV: 13.8, skMVA: 500, c: 1 },
    chain: [
      { kind: 'transformer', id: 'T1', srMVA: 1, ukPct: 6, ukrPct: 0.9, hvKV: 13.8, lvKV: 0.4 },
      { kind: 'cable', id: 'C1', rOhmPerKm: 0.130, xOhmPerKm: 0.100, lengthKm: 0.1 },
    ],
  },
  {
    name: '132 kV grid → 67 MVA 132/13.8 → 3 km 3x300Al → 1500 kVA → 50 m LV', sBase: 100, src: { kV: 132, skMVA: 5000, c: 1.1, rx: 0.1 },
    chain: [
      { kind: 'transformer', id: 'GT', srMVA: 67, ukPct: 29.5, ukrPct: 0.5, hvKV: 132, lvKV: 13.8 },
      { kind: 'cable', id: 'F1', rOhmPerKm: CABLE_3x300AL.r20, xOhmPerKm: CABLE_3x300AL.x, lengthKm: 3 },
      { kind: 'transformer', id: 'DT', srMVA: 1.5, ukPct: 6, ukrPct: ukrFromPk(14, 1.5), hvKV: 13.8, lvKV: 0.4 },
      { kind: 'cable', id: 'L1', rOhmPerKm: 0.130, xOhmPerKm: 0.100, lengthKm: 0.05 },
    ],
  },
  {
    name: 'off-nominal: 13.2 kV zone, 13.8/0.4 kV 500 kVA', sBase: 10, src: { kV: 13.2, skMVA: 300, c: 1, rx: 0.07 },
    chain: [
      { kind: 'cable', id: 'F1', rOhmPerKm: 0.1, xOhmPerKm: 0.108, lengthKm: 4 },
      { kind: 'transformer', id: 'T5', srMVA: 0.5, ukPct: 5, ukrPct: ukrFromPk(4.7, 0.5), hvKV: 13.8, lvKV: 0.4 },
    ],
  },
];
for (const ch of chains) {
  const r = oneLine(ch.sBase, ch.src, ch.chain);
  rec(`oneLine ${ch.name}`, 'oneLine', [ch.sBase, ch.src, ch.chain], {
    elements: r.elements.map((e) => ({ id: e.id, z: cxj(e.zPu) })),
    buses: r.buses.map((b) => ({ id: b.id, vKV: b.bases.vKV, z: cxj(b.zPu), zAbs: b.zAbsPu, ik3A: b.ik3A })),
    nSteps: r.steps.length, formulas: r.steps.map((s) => s.formula),
  });
}

// ── three-phase cases (research/20 §C3.4 E3.1–E3.3 plus unbalanced, ACB, delta and power cases) ─────────────────
type TpCase = { name: string; seq: 'ABC' | 'ACB'; vLL: number; conn: 'Y4' | 'D'; z: [number, number][]; out: unknown };
const tp: TpCase[] = [];
const cj = (x: C) => [x.re, x.im];
const tj = (x: Three) => x.map(cj);
const TP_CASES: Omit<TpCase, 'out'>[] = [
  { name: 'E3.1 star balanced 16+j12', seq: 'ABC', vLL: 400, conn: 'Y4', z: [[16, 12], [16, 12], [16, 12]] },
  { name: 'E3.1 delta balanced 16+j12', seq: 'ABC', vLL: 400, conn: 'D', z: [[16, 12], [16, 12], [16, 12]] },
  { name: 'star unbalanced R 2.3094/2.8868/3.849 (E3.2 currents)', seq: 'ABC', vLL: 400, conn: 'Y4', z: [[400 / Math.sqrt(3) / 100, 0], [400 / Math.sqrt(3) / 80, 0], [400 / Math.sqrt(3) / 60, 0]] },
  { name: 'same, ACB', seq: 'ACB', vLL: 400, conn: 'Y4', z: [[400 / Math.sqrt(3) / 100, 0], [400 / Math.sqrt(3) / 80, 0], [400 / Math.sqrt(3) / 60, 0]] },
  { name: 'star one phase open-ish (1e6 Ω)', seq: 'ABC', vLL: 400, conn: 'Y4', z: [[5, 1], [1e6, 0], [5, 1]] },
  { name: 'star mixed R/L/C', seq: 'ABC', vLL: 400, conn: 'Y4', z: [[10, 0], [6, 8], [6, -8]] },
  { name: 'delta unbalanced 10/20/30 Ω', seq: 'ABC', vLL: 400, conn: 'D', z: [[10, 0], [20, 0], [30, 0]] },
  { name: 'delta unbalanced inductive, ACB', seq: 'ACB', vLL: 13800, conn: 'D', z: [[300, 200], [250, 50], [400, 300]] },
  { name: 'MV star balanced 13.8 kV, 0.85 PF', seq: 'ABC', vLL: 13800, conn: 'Y4', z: [[161.9, 100.3], [161.9, 100.3], [161.9, 100.3]] },
  { name: 'LV star 380 V legacy, unbalanced', seq: 'ABC', vLL: 380, conn: 'Y4', z: [[3, 1], [4, 2], [2.5, 0.5]] },
  { name: 'star capacitive balanced', seq: 'ACB', vLL: 400, conn: 'Y4', z: [[0, -20], [0, -20], [0, -20]] },
];
for (const k of TP_CASES) {
  const v = phaseSet(k.vLL / Math.sqrt(3), k.seq);
  const z = k.z.map(([a, b]) => ({ re: a, im: b })) as Three;
  if (k.conn === 'Y4') {
    const r = starLoad(v, z), sq = sequence(r.i);
    tp.push({ ...k, out: { v: tj(v), vl: tj(lineVoltages(v)), i: tj(r.i), iN: cj(r.iN), s0: cj(sq.s0), s1: cj(sq.s1), s2: cj(sq.s2), unb: unbalance(r.i, k.seq), S: cj(power(v, r.i)), p: [0, 37, 90, 200].map((t) => instantPower(v, r.i, t).p) } });
  } else {
    const vl = lineVoltages(v), r = deltaLoad(vl, z), sq = sequence(r.iLine);
    tp.push({ ...k, out: { v: tj(v), vl: tj(vl), iPh: tj(r.iPh), iLine: tj(r.iLine), s1: cj(sq.s1), s2: cj(sq.s2), unb: unbalance(r.iLine, k.seq), S: cj(power(vl, r.iPh)), Sline: cj(power(v, r.iLine)), y: tj(deltaToStar(z[0], z[1], z[2])), back: tj(starToDelta(...deltaToStar(z[0], z[1], z[2]))) } });
  }
}
tp.push({ name: 'polar 100∠−120, 60∠+120 (E3.2 phasors)', seq: 'ABC', vLL: 0, conn: 'Y4', z: [], out: { a: cj(polar(80, -120)), b: cj(polar(60, 120)), c: cj(polar(1, 37.5)) } });

// ── AC power and power factor (research/20 §C1.5 E1.2–E1.3, §C2.6 E2.1–E2.4; the power lab's cases) ──────────────
const pw: { name: string; kind: string; in: unknown; out: unknown }[] = [];
const pwRec = (name: string, kind: string, inp: unknown, out: unknown) => pw.push({ name, kind, in: inp, out });
const SER: [string, number, number, number, number][] = [ // name, V, R Ω, L H, C F
  ['E1.2 series RL 10 Ω 50 mH', 230, 10, 0.05, 0],
  ['E1.3 series RLC +100 µF', 230, 10, 0.05, 100e-6],
  ['pure R 23 Ω', 230, 23, 0, 0],
  ['near-pure C 0.01 Ω, 300 µF', 230, 0.01, 0, 300e-6],
  ['RLC at resonance-side 20 Ω, 80 mH, 120 µF', 400, 20, 0.08, 120e-6],
];
for (const [name, v, r, l, cf] of SER) {
  const z = seriesZ(r, l, cf), vv = { re: v, im: 0 }, i = div(vv, z), s = complexPower(vv, i), info = powerInfo(s.re, s.im);
  const th = [0, 37, 90, 200, 333];
  pwRec(name, 'series', { v, r, l, c: cf, f: 60 }, {
    z: cj(z), i: cj(i), S: cj(s), pf: info.pf, kind: info.kind, phi: info.phiDeg,
    split: th.map((t) => { const x = instantSplit(vv, i, t); return [t, x.p, x.pP, x.pQ]; }),
  });
}
{
  const v = { re: 230 * Math.cos(Math.PI / 6), im: 230 * Math.sin(Math.PI / 6) };
  const pts = Array.from({ length: 360 }, (_, k) => inst(v, k));
  pwRec('E1.1 230∠30° sampled waveform', 'wave', { v: cj(v), n: 360 }, { rms: rms(pts), samples: [0, 15, 60, 150, 299].map((k) => [k, pts[k]]) });
}
const PFC: [string, number, number, number, number, 'single' | 'star' | 'delta'][] = [ // name, P W, pf1, pf2, U, conn
  ['E2.1 single phase 5 kW 0.75 → 0.95, 230 V', 5000, 0.75, 0.95, 230, 'single'],
  ['E2.2 300 kW 0.80 → 0.93, 400 V delta', 300e3, 0.8, 0.93, 400, 'delta'],
  ['E2.2 same, star', 300e3, 0.8, 0.93, 400, 'star'],
  ['E2.3 1000 kVA 850 kW 0.85 → 0.95 (lab screen 4)', 850e3, 0.85, 0.95, 400, 'delta'],
  ['lab E1 1500 kVA 0.80 → 0.95', 1200e3, 0.8, 0.95, 400, 'delta'],
  ['lab E2 500 kVA 0.75 → 0.95', 375e3, 0.75, 0.95, 400, 'delta'],
  ['MV 13.8 kV 4 MW 0.70 → 0.95', 4e6, 0.7, 0.95, 13800, 'star'],
];
for (const [name, p, pf1, pf2, u, conn] of PFC) {
  const qc = qcFor(p, pf1, pf2), q1 = qOf(p, pf1), after = withBank(p, q1, qc, u), c0 = capC(qc, u, conn);
  pwRec(name, 'pfc', { p, pf1, pf2, u, conn, f: 60 }, {
    tan1: tanPhi(pf1), tan2: tanPhi(pf2), q1, qc, cF: c0, qBack: capQ(c0, u, conn),
    i1: currentAtPf(p, pf1, u), i2: currentAtPf(p, pf2, u), after: { q: after.q, s: after.s, pf: after.pf, kind: after.kind, iA: after.iA },
  });
}
{
  const p = 850e3, q1 = qOf(p, 0.85);
  pwRec('E2.3 bank sweep 0–1000 kvar (over-correction)', 'sweep', { p, q1, u: 400 },
    Array.from({ length: 21 }, (_, k) => { const r = withBank(p, q1, k * 50e3, 400); return [k * 50e3, r.q, r.s, r.pf, r.kind, r.iA]; }));
  const R = 0.13 * 0.2;
  pwRec('lab screen 3: 150 kW at 400 V, 0.2 km, PF sweep', 'cable', { p: 150e3, u: 400, r: R },
    [0.6, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1].map((pf) => { const i = currentAtPf(150e3, pf, 400); return [pf, i, lineLoss3(i, R)]; }));
  pwRec('bank rating, true PF, resonance order', 'misc', {}, {
    bankAt: [[300, 440, 400, bankAt(300, 440, 400)], [100, 415, 400, bankAt(100, 415, 400)], [50, 400, 380, bankAt(50, 400, 380)]],
    truePf: [[0.95, 0.4, truePf(0.95, 0.4)], [1, 0.4, truePf(1, 0.4)], [0.9, 0.25, truePf(0.9, 0.25)]],
    hr: [[1e6 / 0.06, 250e3, resonanceOrder(1e6 / 0.06, 250e3)], [450e6, 2e6, resonanceOrder(450e6, 2e6)]],
  });
}

// ── distribution transformer (research/20 §C4.7 E4.1–E4.5, IEC 60076-8 §7.5 and clause 6; the tx lab's cases) ────────
const txc: { name: string; kind: string; in: unknown; out: unknown }[] = [];
const txRec = (name: string, kind: string, inp: unknown, out: unknown) => txc.push({ name, kind, in: inp, out });
for (const t of TRAFOS) {
  const d = txData(t);
  txRec(`nameplate ${t.id}`, 'plate', { kva: d.sKVA, uk: t.zPct, p0: t.p0kW, pk: t.pkkW, uhv: 13.8, ulv: 0.4 },
    { inHv: d.inHvA, inLv: d.inLvA, ur: d.ur, ux: d.ux, zkLv: cxj(d.zkLv), zkHv: cxj(d.zkHv), ik: ikInfinite(d.inLvA, d.uk), ratio: d.ratio });
}
const REG: [string, number, number, number, number, boolean][] = [ // name, ur %, ux %, k, pf, leading
  ['E4.2 1000 kVA full load 0.85 lagging (lab C5)', 0.9, Math.sqrt(36 - 0.81), 1, 0.85, false],
  ['E4.2 1000 kVA unity', 0.9, Math.sqrt(36 - 0.81), 1, 1, false],
  ['E4.2 1000 kVA 0.85 leading', 0.9, Math.sqrt(36 - 0.81), 1, 0.85, true],
  ['IEC 60076-8 §7.5 golden k 0.5 x 15 % r 0.7 % cos 0.8', 0.7, 15, 0.5, 0.8, false],
  ['lab E1 500 kVA full load 0.90', 0.94, Math.sqrt(25 - 0.94 * 0.94), 1, 0.9, false],
  ['lab E2 1500 kVA k 0.75 0.80', 14 / 15, Math.sqrt(36 - (14 / 15) ** 2), 0.75, 0.8, false],
  ['1000 kVA k 0.8 0.85 (in the grid)', 0.9, Math.sqrt(36 - 0.81), 0.8, 0.85, false],
];
for (const [name, ur, ux, k, pf, lead] of REG) {
  const r = regulation(ur, ux, k, pf, lead);
  txRec(name, 'reg', { ur, ux, k, pf, lead }, { a: r.a, b: r.b, exact: r.exact, approx2: r.approx2 });
}
{
  const d = txData(TRAFOS[1]!);
  const pts: [number, number, number, number, number, number][] = []; // u1 pu, tap %, k, pf, lead?0/1, U2 pu
  for (const [u1, pos, k, pf, lead] of [[1, 3, 1, 0.85, 0], [0.95, 5, 1, 0.85, 0], [0.95, 3, 1, 0.85, 0], [0.95, 4, 0.5, 0.85, 0], [1.03, 1, 0.8, 0.9, 0], [1, 2, 1.2, 0.85, 1], [0.97, 4, 0.3, 1, 0]] as const) {
    const e = lvNoLoadPu(u1, tapPct(pos));
    pts.push([u1, tapPct(pos), k, pf, lead, u2Held(e, d.ur, d.ux, k, pf, lead === 1)]);
  }
  txRec('U1 held: LV on-load voltage with taps (lab screen 4)', 'held', { ur: d.ur, ux: d.ux, sMVA: 1, uhv: 13.8, ulv: 0.4 }, pts);
  txRec('SEC taps: LV no-load voltage, MV 13.11 and 13.8 kV', 'taps', {}, [13.11, 13.8, 14.145].flatMap((u) => [1, 2, 3, 4, 5].map((p) => [u, tapPct(p), lvNoLoadPu(u / 13.8, tapPct(p)) * 400])));
  const e = [0.25, 0.3496, 0.5, 0.8, 1, 1.2].map((k) => [k, losses(1.1, 9, k).total, efficiency(1000, 1.1, 9, k, 0.85)]);
  txRec('E4.4 losses and efficiency 1000 kVA, PF 0.85', 'eff', { s: 1000, p0: 1.1, pk: 9, pf: 0.85 }, { pts: e, kStar: kMaxEff(1.1, 9) });
  const n = dynTurns(13.8, 0.4);
  const cases: [string, Group, [number, number][]][] = [
    ['LV SLG 2000 A on a, Dyn11 (lab C14)', 'Dyn11', [[2000, 0], [0, 0], [0, 0]]],
    ['LV balanced 1443.4 A at 0.85 lag, Dyn11', 'Dyn11', [0, -120, 120].map((a) => { const r = (a - 31.788) * Math.PI / 180; return [1443.4 * Math.cos(r), 1443.4 * Math.sin(r)] as [number, number]; })],
    ['LV LL b–c 10 kA, Dyn11', 'Dyn11', [[0, 0], [0, -10000], [0, 10000]]],
    ['LV SLG 2000 A on a, Dyn1', 'Dyn1', [[2000, 0], [0, 0], [0, 0]]],
  ];
  for (const [name, g, lv] of cases) {
    const h = hvLineCurrents(lv.map(([re, im]) => ({ re, im })) as never, n, g);
    txRec(name, 'dyn', { g, n, lv, shift: groupShift(g) }, h.map(cxj));
  }
  const z = zOnBase(d.ur, d.ux, 1000, 1000);
  const par: [string, number, number, number, Group, number][] = [ // name, tapA %, tapB %, ukB %, groupB, load kVA (pf 0.85)
    ['parallel taps 3/4, no load (lab C16)', 0, -2.5, 6, 'Dyn11', 0],
    ['parallel taps 3/1, load 1500 kVA', 0, 5, 6, 'Dyn11', 1500],
    ['parallel equal taps, uk 6 % / 5 %, load 1800 kVA', 0, 0, 5, 'Dyn11', 1800],
    ['parallel Dyn11 with Dyn1, no load (lab C17)', 0, 0, 6, 'Dyn1', 0],
  ];
  for (const [name, ta, tb, ukB, gB, load] of par) {
    const zB = zOnBase(d.ur, Math.sqrt(ukB * ukB - d.ur * d.ur), 1000, 1000);
    const r = parallel(emf(1, ta, 30), emf(1, tb, groupShift(gB)), z, zB, load > 0 ? loadZ(load / 1000, 0.85) : undefined);
    txRec(name, 'par', { ta, tb, ukA: 6, ukB, ur: d.ur, gB, load, pf: 0.85, sMVA: 1 }, { v: cxj(r.v), iA: cxj(r.iA), iB: cxj(r.iB), iL: cxj(r.iL), ic: cxj(r.ic) });
  }
  const a = txData(TRAFOS[0]!), zA = zOnBase(a.ur, a.ux, 500, 1000);
  const r = parallel(emf(1, 0, 30), emf(1, 0, 30), zA, z, loadZ(1.2, 0.85));
  txRec('sharing 500 kVA uk 5 % with 1000 kVA uk 6 %, 1200 kVA (lab C18)', 'share', { s: 1200, pf: 0.85, a: [500, a.ur, a.ux], b: [1000, d.ur, d.ux] },
    { v: cxj(r.v), iA: cxj(r.iA), iB: cxj(r.iB), iec: shareIEC(1200, 500, 5, 1000, 6), iecEx: shareIEC(27, 10, 10, 20, 12) });
}


// ── reliability indices and FLISR (research/07 §1, GT-1…GT-3; docs/labs/rel.md, the rel lab's cases) ─────────────
// Inputs are written out in full (ring, times, year) so validation/check_rel.py rebuilds them without the lab code.
const rel: { name: string; kind: string; in: unknown; out: unknown }[] = [];
{
  const relRec = (name: string, kind: string, input: unknown, out: unknown) => rel.push({ name, kind, in: input, out });
  const ring: Ring = {
    rmus: [['A1', 80, 45], ['A2', 120, 60], ['A3', 40, 30], ['A4', 80, 45], ['B3', 80, 55], ['B2', 120, 60], ['B1', 80, 55]].map(([id, customers, peakA]) => ({ id: id as string, customers: customers as number, peakA: peakA as number })),
    nop: 3, ratingA: CABLE_3x300AL.ampacityA, midBreaker: null,
  };
  const tm: Timing = { manual: { dispatch: 10, drive: 15, hop: 6, fpiRead: 2, op: 5, remoteCb: 1 }, remote: { review: 3, op: 2, check: 2 }, auto: { locate: 0.25, op: 0.125, check: 0.125 }, repair: 360 };
  const ix = (ev: { customers: number; minutes: number; kw?: number }[], nt: number) => { const r = indices(ev, nt); return { ...r, caidi: Number.isNaN(r.caidi) ? null : r.caidi }; };
  relRec('GT-1 Ofgem merge 2 + (2) + 30 min', 'cm', { groups: [{ customers: 1, intervals: [[0, 2], [4, 34]] }], thr: 3, merge: true }, customerMinutes([{ customers: 1, intervals: [[0, 2], [4, 34]] }], 3, true));
  relRec('GT-3 300 customers back at 4 min (Ofgem)', 'cm', { groups: [{ customers: 300, intervals: [[0, 4]] }], thr: 3, merge: true }, customerMinutes([{ customers: 300, intervals: [[0, 4]] }], 3, true));
  relRec('GT-3 300 customers back at 4 min (IEEE)', 'cm', { groups: [{ customers: 300, intervals: [[0, 4]] }], thr: 5 + 1e-9, merge: false }, customerMinutes([{ customers: 300, intervals: [[0, 4]] }], 5 + 1e-9, false));
  const idxCases: [string, [number, number, number?][], number][] = [
    ['GT-2 / E1 10000 served, 300·40 + 200·75 + 100·360', [[300, 40], [200, 75], [100, 360]], 10000],
    ['E2 2000 served, 250·12 + 150·50 + 60·180', [[250, 12], [150, 50], [60, 180]], 2000],
    ['C11 4000 served, 500·1 + 300·12 + 100·200', [[500, 1], [300, 12], [100, 200]], 4000],
    ['boundary 50·5.0 (momentary) + 70·5.01, 100 served', [[50, 5], [70, 5.01]], 100],
    ['ENS one group 40 A for 90 min', [[1, 90, kwOf(40)]], 1],
  ];
  for (const [name, ev, nt] of idxCases) relRec(name, 'ix', { ev, nt }, ix(ev.map(([customers, minutes, kw]) => ({ customers, minutes, kw })), nt));
  const plan = (r: Ring, c: number, mode: Mode, level: number) => { const p = restorationPlan(r, c, mode, tm, level); return { ...p, events: planEvents(r, p, level, 0.85, 13.8) }; };
  for (const mode of ['manual', 'remote', 'auto'] as const) {
    const p = plan(ring, 2, mode, 0.62);
    relRec(`screen 1: cable A2–A3 at night, ${mode}`, 'plan', { ring, tm, cable: 2, mode, level: 0.62 }, { ...p, ix: ix(p.events, 600) });
  }
  for (const level of [1, 0.62]) for (let c = 0; c <= 7; c++) for (const mode of ['manual', 'auto'] as const) {
    const p = plan(ring, c, mode, level);
    relRec(`plan cable ${c} ${level === 1 ? 'peak' : 'night'} ${mode}`, 'plan', { ring, tm, cable: c, mode, level }, { ...p, ix: ix(p.events, 600) });
  }
  for (const c of [3, 1, 6]) {
    const r = { ...ring, midBreaker: 2 }, p = plan(r, c, 'manual', 1);
    relRec(`mid breaker after RMU 2: cable ${c} peak manual`, 'plan', { ring: r, tm, cable: c, mode: 'manual', level: 1 }, { ...p, ix: ix(p.events, 600) });
  }
  const year: YearEvent[] = [
    { kind: 'cable', cable: 2, level: 0.62 }, { kind: 'cable', cable: 1, level: 1 }, { kind: 'cable', cable: 6, level: 0.62 },
    { kind: 'cable', cable: 4, level: 1 }, { kind: 'tx', rmu: 'B2', minutes: 240, level: 1 }, { kind: 'cable', cable: 3, level: 1 },
  ];
  for (const mode of ['manual', 'remote', 'auto'] as const) for (const mb of [false, true]) {
    const r = mb ? { ...ring, midBreaker: 2 } : ring;
    relRec(`screen 2 year: ${mode}${mb ? ' + mid breaker' : ''}`, 'year', { ring: r, tm, year, mode }, ix(yearEvents(r, year, mode, tm, 0.85, 13.8).flat(), 600));
  }
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ generated: 'validation/dump_engine.ts', sc: scOut, pu, tp, pw, tx: txc, rel }, null, 1));
console.log(`wrote ${OUT}: ${scOut.length} SC cases, ${pu.length} per-unit cases, ${tp.length} three-phase cases, ${pw.length} power cases, ${txc.length} transformer cases, ${rel.length} reliability cases`);
