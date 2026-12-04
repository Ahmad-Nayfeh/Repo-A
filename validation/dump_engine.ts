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

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ generated: 'validation/dump_engine.ts', sc: scOut, pu, tp }, null, 1));
console.log(`wrote ${OUT}: ${scOut.length} SC cases, ${pu.length} per-unit cases, ${tp.length} three-phase cases`);
