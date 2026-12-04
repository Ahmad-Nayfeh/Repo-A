import { ComplexLU } from './math/linalg';
import { exp, log } from './math/dmath';
import type { C } from './math/complex';
import { add, sub, mul, div, scale, c as cx, abs, A120, A240 } from './math/complex';
import type { Network } from './model';
import { indexById } from './model';
import { buildTopology } from './topology';

/**
 * Short-circuit calculation (FIDELITY F2).
 * IEC 60909-0 style equivalent voltage source c·Un/√3 at the fault location; loads, line charging in
 * the positive/negative sequence, and motors neglected; far-from-generator (I''k = Ib = Ik).
 * Sequence networks: Z2 = Z1; zero sequence includes source earthing (3·Zn), cable Z0 and cable
 * phase-to-earth capacitance C0 (π-model, half at each end). Dyn11 distribution transformers block
 * zero sequence from the MV side and carry no source, so they are omitted for MV faults.
 * Formulas: research/02 F-01..F-04 (symmetrical components; Glover/Sarma/Overbye ch. 9; Schneider CT18).
 */

export type FaultType = '3PH' | 'SLG' | 'LL' | 'DLG';
export type FaultLocation = { bus: string } | { cable: string; frac: number };

export interface SeqCurrents { i0: C; i1: C; i2: C }

/** Fault sequence currents at the fault point from Thevenin sequence impedances (phase a reference; LL/DLG on b–c). */
export function faultSequenceCurrents(type: FaultType, e: C, z1: C, z2: C, z0: C, zf: C): SeqCurrents {
  const zero = cx(0);
  switch (type) {
    case '3PH': {
      const i1 = div(e, add(z1, zf));
      return { i0: zero, i1, i2: zero };
    }
    case 'SLG': {
      const i = div(e, add(add(add(z1, z2), z0), scale(zf, 3)));
      return { i0: i, i1: i, i2: i };
    }
    case 'LL': {
      const i1 = div(e, add(add(z1, z2), zf));
      return { i0: zero, i1, i2: scale(i1, -1) };
    }
    case 'DLG': {
      const z0f = add(z0, scale(zf, 3));
      const par = div(mul(z2, z0f), add(z2, z0f));
      const i1 = div(e, add(z1, par));
      const i2 = scale(div(mul(i1, z0f), add(z2, z0f)), -1);
      const i0 = scale(div(mul(i1, z2), add(z2, z0f)), -1);
      return { i0, i1, i2 };
    }
  }
}

/** Phase quantities from sequence quantities (a-phase reference). */
export function seqToPhase(s: SeqCurrents): { a: C; b: C; c: C } {
  return {
    a: add(add(s.i0, s.i1), s.i2),
    b: add(add(s.i0, mul(A240, s.i1)), mul(A120, s.i2)),
    c: add(add(s.i0, mul(A120, s.i1)), mul(A240, s.i2)),
  };
}

export interface BranchFault {
  /** sequence currents flowing from → to (A) */
  seq: SeqCurrents;
  ia: number; ib: number; ic: number;
  /** residual current magnitude |3I0| (A) */
  i3i0: number;
  /** max phase current magnitude (A) */
  iMax: number;
}

export interface ShortCircuitResult {
  type: FaultType;
  ikA: number;                 // fault current magnitude at the fault: max phase current (3PH/LL/DLG) or |Ia| (SLG)
  earthCurrentA: number;       // |3I0| at the fault
  ipA: number;                 // peak short-circuit current κ·√2·I''k (3PH basis)
  kappa: number;
  z1: C; z2: C; z0: C;         // Thevenin impedances at the fault (Ω)
  cables: Map<string, BranchFault>;
  /** per source: phase-current max and 3I0 (A) */
  sources: Map<string, { iMax: number; i3i0: number }>;
  /** healthy-phase voltages at the fault (V, phase-to-earth) for SLG insight */
  vPhase: { a: number; b: number; c: number };
  /** the bus id used for the fault point (a synthetic id when on a cable) */
  faultBus: string;
  /** whether the fault point is energised at all */
  energised: boolean;
  /** per-unit path only: transformer currents, HV side (Dyn11 shift applied) and LV side, in amperes of each side */
  transformers?: Map<string, { hv: BranchFault; lv: BranchFault }>;
  /** per-unit path only: peak current for the requested fault type, κ·√2·I″k (IEC 60909 uses the 3PH κ) */
  ipFaultA?: number;
  /** per-unit path only, when ithTkS is given: thermal equivalent current (A) */
  ithA?: number;
}

export interface ScOptions {
  cFactor?: number; maxCase?: boolean; zfOhm?: number;
  /**
   * Platform options (PLAN §4, D-033). All opt-in: when none is given the original game path runs unchanged
   * (pinned by tests/baseline). Any of them selects the per-unit path `shortCircuitExt`.
   */
  /** include Dyn11 distribution transformers and LV buses (IEC 60909 network transformer) */
  includeTransformers?: boolean;
  /** voltage factor used for the network feeder impedance Z_Q = c_Q·U²/S″k (default: cFactor rule) */
  cQ?: number;
  /** voltage factor of the equivalent source at the fault, c·Un/√3 (default: cFactor rule) */
  c?: number;
  /** apply IEC 60909 K_T to transformer Z1/Z2/Z0T (maximum case only) */
  applyKT?: boolean;
  /** c_max of the transformer LV side used inside K_T (default: c) */
  ktCmax?: number;
  /** cable conductor end temperature (°C): R = R20·[1 + 0.004(θe − 20)] (default: r20 max case, rOp min case) */
  thetaEndC?: number;
  /** κ method: 'radial' (from the Thevenin R/X, default) or 'C' (equivalent frequency fc = 24 Hz at 60 Hz) */
  kappaMethod?: 'radial' | 'C';
  /** fault duration (s) for the thermal equivalent current Ith (IEC 60909, n = 1) */
  ithTkS?: number;
  /** frequency used in the Ith formula (default 60 Hz; pandapower hard-codes 50) */
  ithFreqHz?: number;
}

const EXT_KEYS = ['includeTransformers', 'cQ', 'c', 'applyKT', 'ktCmax', 'thetaEndC', 'kappaMethod', 'ithTkS', 'ithFreqHz'] as const;
const usesExt = (o: ScOptions) => EXT_KEYS.some((k) => o[k] !== undefined);

const FAULT_NODE = '__FAULT__';

/** Insert a fault node on a cable at fraction `frac` from its `from` end (returns a modified copy). */
export function withFaultNode(net: Network, loc: FaultLocation): { net: Network; bus: string } {
  if ('bus' in loc) return { net, bus: loc.bus };
  const cab = net.cables.find((x) => x.id === loc.cable);
  if (!cab) throw new Error(`no cable ${loc.cable}`);
  const f = Math.min(Math.max(loc.frac, 0.001), 0.999);
  const kv = net.buses.find((b) => b.id === cab.from)!.vnKV;
  return {
    bus: FAULT_NODE,
    net: {
      ...net,
      buses: [...net.buses, { id: FAULT_NODE, kind: 'node', vnKV: kv }],
      cables: [
        ...net.cables.filter((x) => x.id !== cab.id),
        { ...cab, id: `${cab.id}`, to: FAULT_NODE, lengthKm: cab.lengthKm * f },
        { ...cab, id: `${cab.id}#2`, from: FAULT_NODE, lengthKm: cab.lengthKm * (1 - f) },
      ],
    },
  };
}

export function shortCircuit(netIn: Network, loc: FaultLocation, type: FaultType, opts: ScOptions = {}): ShortCircuitResult {
  if (usesExt(opts)) return shortCircuitExt(netIn, loc, type, opts);
  const maxCase = opts.maxCase ?? true;
  const cF = opts.cFactor ?? (maxCase ? 1.1 : 1.0);
  const zf = cx(opts.zfOhm ?? 0);
  const { net, bus: fbus } = withFaultNode(netIn, loc);
  const topo = buildTopology(net);
  const busById = indexById(net.buses);
  const types = indexById(net.cableTypes);
  const omega = 2 * Math.PI * net.fMainsHz;

  const fnode = topo.nodeOf.get(fbus)!;
  const island = topo.islands[topo.islandOf.get(fnode)!]!;
  const empty: ShortCircuitResult = {
    type, ikA: 0, earthCurrentA: 0, ipA: 0, kappa: 0, z1: cx(0), z2: cx(0), z0: cx(0),
    cables: new Map(), sources: new Map(), vPhase: { a: 0, b: 0, c: 0 }, faultBus: fbus, energised: false,
  };
  if (!island.energised) return empty;

  const nodes = island.nodes.filter((n) => busById.get(n)!.kind !== 'lv');
  const idx = new Map<string, number>();
  nodes.forEach((n, i) => idx.set(n, i));
  const n = nodes.length;
  const unKV = busById.get(fbus)!.vnKV;
  const eV = (cF * unKV * 1000) / Math.sqrt(3);

  // Build Y1 (=Y2) and Y0 (siemens)
  const y1r = new Float64Array(n * n), y1i = new Float64Array(n * n);
  const y0r = new Float64Array(n * n), y0i = new Float64Array(n * n);
  const addBranch = (yr: Float64Array, yi: Float64Array, a: number, b: number, g: number, bsus: number) => {
    yr[a * n + a] = yr[a * n + a]! + g; yi[a * n + a] = yi[a * n + a]! + bsus;
    yr[b * n + b] = yr[b * n + b]! + g; yi[b * n + b] = yi[b * n + b]! + bsus;
    yr[a * n + b] = yr[a * n + b]! - g; yi[a * n + b] = yi[a * n + b]! - bsus;
    yr[b * n + a] = yr[b * n + a]! - g; yi[b * n + a] = yi[b * n + a]! - bsus;
  };
  const addShunt = (yr: Float64Array, yi: Float64Array, a: number, g: number, bsus: number) => {
    yr[a * n + a] = yr[a * n + a]! + g; yi[a * n + a] = yi[a * n + a]! + bsus;
  };
  interface CabInfo { id: string; a: number; b: number; y1: C; y0: C; kV: number }
  const cabInfos: CabInfo[] = [];
  for (const cab of net.cables) {
    const na = topo.nodeOf.get(cab.from)!, nb = topo.nodeOf.get(cab.to)!;
    const ia = idx.get(na), ib = idx.get(nb);
    if (ia === undefined || ib === undefined || ia === ib) continue;
    const t = types.get(cab.type)!;
    const r1 = (maxCase ? t.r20 : t.rOp) * cab.lengthKm, x1 = t.x * cab.lengthKm;
    const r0 = t.r0 * cab.lengthKm, x0 = t.x0 * cab.lengthKm;
    const y1 = div(cx(1), cx(r1, x1));
    addBranch(y1r, y1i, ia, ib, y1.re, y1.im);
    let y0 = cx(0);
    if (r0 > 0 || x0 > 0) { y0 = div(cx(1), cx(r0, x0)); addBranch(y0r, y0i, ia, ib, y0.re, y0.im); }
    const bc = omega * t.c0nF * 1e-9 * cab.lengthKm; // total phase-earth susceptance
    if (bc > 0) { addShunt(y0r, y0i, ia, 0, bc / 2); addShunt(y0r, y0i, ib, 0, bc / 2); }
    cabInfos.push({ id: cab.id, a: ia, b: ib, y1, y0, kV: busById.get(cab.from)!.vnKV });
  }
  interface SrcInfo { id: string; k: number; y1: C; y0: C }
  const srcInfos: SrcInfo[] = [];
  for (const s of net.sources) {
    const k = idx.get(topo.nodeOf.get(s.bus)!);
    if (k === undefined) continue;
    const kv = busById.get(s.bus)!.vnKV;
    // IEC 60909: Z_Q = c·U_nQ² / S''_kQ ; X = Z/√(1+(R/X)²), R = (R/X)·X
    const zq = (cF * kv * kv) / s.skMVA;
    const xq = zq / Math.sqrt(1 + s.rx * s.rx);
    const zq1 = cx(s.rx * xq, xq);
    const y1 = div(cx(1), zq1);
    addShunt(y1r, y1i, k, y1.re, y1.im);
    let y0 = cx(0);
    if (s.earthing.kind !== 'isolated') {
      let z0 = scale(zq1, s.z0OverZ1);
      if (s.earthing.kind === 'resistance') z0 = add(z0, cx(3 * s.earthing.rOhm));
      y0 = div(cx(1), z0);
      addShunt(y0r, y0i, k, y0.re, y0.im);
    }
    if (s.restC0nF) addShunt(y0r, y0i, k, 0, omega * s.restC0nF * 1e-9); // rest-of-busbar feeders (D3-17)
    srcInfos.push({ id: s.id, k, y1, y0 });
  }

  const lu1 = new ComplexLU(n, y1r, y1i);
  const lu0 = new ComplexLU(n, y0r, y0i);
  const kf = idx.get(fnode)!;
  const unit = (k: number) => { const r = new Float64Array(n), i = new Float64Array(n); r[k] = 1; return { r, i }; };
  const u = unit(kf);
  const col1 = lu1.solve(u.r, u.i);
  const col0 = lu0.singular ? null : lu0.solve(u.r, u.i);
  const z1 = cx(col1.re[kf]!, col1.im[kf]!);
  const z2 = z1;
  const z0 = col0 ? cx(col0.re[kf]!, col0.im[kf]!) : cx(1e12, 0); // isolated & no capacitance: open
  const e = cx(eV);
  const seq = faultSequenceCurrents(type, e, z1, z2, z0, zf);
  const ph = seqToPhase(seq);

  // node sequence voltages: V1 = E − Z1_jk·I1 ; V2 = −Z2_jk·I2 ; V0 = −Z0_jk·I0
  const v1 = (j: number) => sub(e, mul(cx(col1.re[j]!, col1.im[j]!), seq.i1));
  const v2 = (j: number) => scale(mul(cx(col1.re[j]!, col1.im[j]!), seq.i2), -1);
  const v0 = (j: number) => (col0 ? scale(mul(cx(col0.re[j]!, col0.im[j]!), seq.i0), -1) : cx(0));

  const mk = (s: SeqCurrents): BranchFault => {
    const p = seqToPhase(s);
    const ia = abs(p.a), ib = abs(p.b), ic = abs(p.c);
    return { seq: s, ia, ib, ic, i3i0: 3 * abs(s.i0), iMax: Math.max(ia, ib, ic) };
  };
  const cables = new Map<string, BranchFault>();
  for (const ci of cabInfos) {
    const s: SeqCurrents = {
      i1: mul(ci.y1, sub(v1(ci.a), v1(ci.b))),
      i2: mul(ci.y1, sub(v2(ci.a), v2(ci.b))),
      i0: mul(ci.y0, sub(v0(ci.a), v0(ci.b))),
    };
    const id = ci.id.endsWith('#2') ? ci.id : ci.id;
    cables.set(id, mk(s));
  }
  const sources = new Map<string, { iMax: number; i3i0: number }>();
  for (const si of srcInfos) {
    // current injected by source into node k: y_src·(E_src − V) with E_src = E (equivalent source) for seq 1
    const s: SeqCurrents = {
      i1: mul(si.y1, sub(e, v1(si.k))),
      i2: scale(mul(si.y1, v2(si.k)), -1),
      i0: scale(mul(si.y0, v0(si.k)), -1),
    };
    const bf = mk(s);
    sources.set(si.id, { iMax: bf.iMax, i3i0: bf.i3i0 });
  }

  const ikA = type === 'SLG' ? abs(ph.a) : Math.max(abs(ph.a), abs(ph.b), abs(ph.c));
  // κ from R/X of the positive-sequence Thevenin impedance (IEC 60909 method for radial networks)
  const rx = z1.im !== 0 ? z1.re / z1.im : 0;
  const kappa = 1.02 + 0.98 * exp(-3 * rx);
  const ik3 = abs(div(e, z1));
  // phase-to-earth voltages at the fault point
  const vs = { i0: v0(kf), i1: v1(kf), i2: v2(kf) };
  const vp = seqToPhase(vs);
  return {
    type, ikA, earthCurrentA: 3 * abs(seq.i0), ipA: kappa * Math.SQRT2 * ik3, kappa, z1, z2, z0,
    cables, sources, vPhase: { a: abs(vp.a), b: abs(vp.b), c: abs(vp.c) }, faultBus: fbus, energised: true,
  };
}

// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Per-unit path (PLAN §4, D-033). Used only when a platform option is given; the game path above is untouched.
//
// Model (IEC 60909-0, research/27 SC.*):
// - Per-unit on S_base = 100 MVA with each node's base voltage = its bus nominal voltage. Transformer rated
//   voltages must equal the bus nominal voltages (13.8 / 0.4 kV, research/29 B-01); off-nominal ratios throw.
// - Network feeder: z_Q = c_Q·S_base/S″kQ (S″k,min in the minimum case), R/X from the source; zero sequence
//   z0/z1 · z_Q + 3·R_N; rest-of-busbar C0. Equivalent source at the fault: E = c (pu of the fault bus).
// - Cables: R20 (max) / rOp (min) or R20·[1 + 0.004(θe − 20)] when thetaEndC is given (SC.alpha_min).
// - Dyn transformer: Z1 = Z2 series HV–LV; Z0T = Z_T as a shunt at the LV bus (LV star solidly earthed), no
//   zero-sequence path to the MV side (SC.Z0T). K_T = 0.95·c_max/(1 + 0.6·x_T) on Z1, Z2 and Z0T, maximum
//   case only, never on 3·Z_N (SC.KT).
// - Dyn11 phase shift: positive sequence on the LV side leads the HV side by +30°, negative sequence lags by
//   30° (C-19). The matrices are solved without the shift (valid for radial transformer paths and parallel
//   units of one vector group); branch currents are then rotated by the zone angle relative to the fault zone.
// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────

const S_BASE = 100;
const COS30 = Math.sqrt(3) / 2;

function rot(z: C, k: number): C {
  // multiply by e^{j·30°·k} for k ∈ {-2,-1,0,1,2}; cos/sin of multiples of 30° are exact constants
  if (k === 0) return z;
  const tbl: Record<number, C> = { 1: cx(COS30, 0.5), [-1]: cx(COS30, -0.5), 2: cx(0.5, COS30), [-2]: cx(0.5, -COS30) };
  return mul(z, tbl[k]!);
}

export function shortCircuitExt(netIn: Network, loc: FaultLocation, type: FaultType, opts: ScOptions = {}): ShortCircuitResult {
  const maxCase = opts.maxCase ?? true;
  const cRule = opts.cFactor ?? (maxCase ? 1.1 : 1.0);
  const cFault = opts.c ?? cRule;
  const cQ = opts.cQ ?? cRule;
  const withTx = opts.includeTransformers ?? false;
  const useKT = (opts.applyKT ?? false) && maxCase;
  const ktC = opts.ktCmax ?? cFault;
  const zfOhm = opts.zfOhm ?? 0;
  const { net, bus: fbus } = withFaultNode(netIn, loc);
  const topo = buildTopology(net);
  const busById = indexById(net.buses);
  const types = indexById(net.cableTypes);
  const txTypes = indexById(net.transformerTypes);
  const f = net.fMainsHz;
  const omega = 2 * Math.PI * f;

  const fnode = topo.nodeOf.get(fbus)!;
  const island = topo.islands[topo.islandOf.get(fnode)!]!;
  const empty: ShortCircuitResult = {
    type, ikA: 0, earthCurrentA: 0, ipA: 0, kappa: 0, z1: cx(0), z2: cx(0), z0: cx(0),
    cables: new Map(), sources: new Map(), vPhase: { a: 0, b: 0, c: 0 }, faultBus: fbus, energised: false,
    transformers: new Map(), ipFaultA: 0,
  };
  if (!island.energised) return empty;
  if (!withTx && busById.get(fbus)!.kind === 'lv') return empty;

  const nodes = island.nodes.filter((nd) => withTx || busById.get(nd)!.kind !== 'lv');
  const idx = new Map<string, number>();
  nodes.forEach((nd, i) => idx.set(nd, i));
  const n = nodes.length;
  const kvOfNode = (nd: string) => busById.get(nd)!.vnKV; // node id = a representative bus id (union-find root)
  const zBase = (kv: number) => (kv * kv) / S_BASE;
  const iBaseA = (kv: number) => (S_BASE * 1000) / (Math.sqrt(3) * kv);

  // zone angle (multiples of 30°) of each node: +1 on the LV side of a Dyn11 unit
  const zone = new Int8Array(n);

  const newMat = () => ({ r: new Float64Array(n * n), i: new Float64Array(n * n) });
  const addBranch = (m: { r: Float64Array; i: Float64Array }, a: number, b: number, y: C) => {
    m.r[a * n + a]! += y.re; m.i[a * n + a]! += y.im; m.r[b * n + b]! += y.re; m.i[b * n + b]! += y.im;
    m.r[a * n + b]! -= y.re; m.i[a * n + b]! -= y.im; m.r[b * n + a]! -= y.re; m.i[b * n + a]! -= y.im;
  };
  const addShunt = (m: { r: Float64Array; i: Float64Array }, a: number, y: C) => { m.r[a * n + a]! += y.re; m.i[a * n + a]! += y.im; };

  /** Build Y1 with all reactances scaled by `xs` (1 normally; fc/f for κ method C). Returns branch data too. */
  const build = (xs: number) => {
    const y1 = newMat(), y0 = newMat();
    const cab: { id: string; a: number; b: number; y1: C; y0: C; kv: number }[] = [];
    for (const cb of net.cables) {
      const ia = idx.get(topo.nodeOf.get(cb.from)!), ib = idx.get(topo.nodeOf.get(cb.to)!);
      if (ia === undefined || ib === undefined || ia === ib) continue;
      const t = types.get(cb.type)!;
      const kv = busById.get(cb.from)!.vnKV;
      const zb = zBase(kv);
      // IEC 60909-0 §7.1.2 heats line and return conductors, so an explicit θe also scales R0 (D-040, validation D-1).
      // Without θe the game convention (rOp on R1 only) is kept, so this path still equals the game path.
      const heat = opts.thetaEndC !== undefined ? 1 + 0.004 * (opts.thetaEndC - 20) : 1;
      const r = opts.thetaEndC !== undefined ? t.r20 * heat : maxCase ? t.r20 : t.rOp;
      const ya = div(cx(1), cx((r * cb.lengthKm) / zb, (xs * t.x * cb.lengthKm) / zb));
      addBranch(y1, ia, ib, ya);
      let yz = cx(0);
      if (t.r0 > 0 || t.x0 > 0) { yz = div(cx(1), cx((heat * t.r0 * cb.lengthKm) / zb, (t.x0 * cb.lengthKm) / zb)); addBranch(y0, ia, ib, yz); }
      const bc = omega * t.c0nF * 1e-9 * cb.lengthKm * zb;
      if (bc > 0) { addShunt(y0, ia, cx(0, bc / 2)); addShunt(y0, ib, cx(0, bc / 2)); }
      cab.push({ id: cb.id, a: ia, b: ib, y1: ya, y0: yz, kv });
    }
    const src: { id: string; k: number; y1: C; y0: C; kv: number }[] = [];
    for (const s of net.sources) {
      const k = idx.get(topo.nodeOf.get(s.bus)!);
      if (k === undefined) continue;
      const kv = busById.get(s.bus)!.vnKV;
      const sk = maxCase ? s.skMVA : (s.skMinMVA ?? s.skMVA);
      const zq = (cQ * S_BASE) / sk;
      const xq = zq / Math.sqrt(1 + s.rx * s.rx);
      const zq1 = cx(s.rx * xq, xs * xq);
      const ya = div(cx(1), zq1);
      addShunt(y1, k, ya);
      let yz = cx(0);
      if (s.earthing.kind !== 'isolated') {
        let z0 = scale(cx(s.rx * xq, xq), s.z0OverZ1);
        if (s.earthing.kind === 'resistance') z0 = add(z0, cx((3 * s.earthing.rOhm) / zBase(kv)));
        yz = div(cx(1), z0);
        addShunt(y0, k, yz);
      }
      if (s.restC0nF) addShunt(y0, k, cx(0, omega * s.restC0nF * 1e-9 * zBase(kv)));
      src.push({ id: s.id, k, y1: ya, y0: yz, kv });
    }
    const tx: { id: string; hv: number; lv: number; y1: C; y0: C; kvHv: number; kvLv: number }[] = [];
    if (withTx) for (const t of net.transformers) {
      const ih = idx.get(topo.nodeOf.get(t.hv)!), il = idx.get(topo.nodeOf.get(t.lv)!);
      if (ih === undefined || il === undefined || ih === il) continue;
      const tt = txTypes.get(t.type)!;
      const kvHv = busById.get(t.hv)!.vnKV, kvLv = busById.get(t.lv)!.vnKV;
      if ((tt.urHvKV !== undefined && tt.urHvKV !== kvHv) || (tt.urLvKV !== undefined && tt.urLvKV !== kvLv)) {
        throw new Error(`transformer ${t.id}: rated voltages differ from bus nominal voltages (off-nominal ratio not supported)`);
      }
      const zr = tt.zPct / 100;                    // pu on own rating
      const rr = zr / Math.sqrt(1 + tt.xr * tt.xr); // R from X/R
      const xr = rr * tt.xr;
      const kt = useKT ? (0.95 * ktC) / (1 + 0.6 * xr) : 1;
      const k = (kt * S_BASE) / tt.sMVA;           // to system base
      const yt = div(cx(1), cx(k * rr, xs * k * xr));
      addBranch(y1, ih, il, yt);
      const yt0 = div(cx(1), cx(k * rr, k * xr)); // Z0T = ZT (KT applied), LV side only
      addShunt(y0, il, yt0);
      tx.push({ id: t.id, hv: ih, lv: il, y1: yt, y0: yt0, kvHv, kvLv });
    }
    return { y1, y0, cab, src, tx };
  };

  const B = build(1);
  // zone angles: propagate from source nodes over cables (same zone) and transformers (+1 on LV)
  {
    const seen = new Uint8Array(n);
    const adj: { to: number; d: number }[][] = Array.from({ length: n }, () => []);
    for (const c of B.cab) { adj[c.a]!.push({ to: c.b, d: 0 }); adj[c.b]!.push({ to: c.a, d: 0 }); }
    for (const t of B.tx) { adj[t.hv]!.push({ to: t.lv, d: 1 }); adj[t.lv]!.push({ to: t.hv, d: -1 }); }
    const stack = B.src.map((s) => s.k);
    for (const k of stack) seen[k] = 1;
    while (stack.length) {
      const a = stack.pop()!;
      for (const e of adj[a]!) if (!seen[e.to]) { seen[e.to] = 1; zone[e.to] = zone[a]! + e.d; stack.push(e.to); }
    }
  }

  const lu1 = new ComplexLU(n, B.y1.r, B.y1.i);
  const lu0 = new ComplexLU(n, B.y0.r, B.y0.i);
  const kf = idx.get(fnode)!;
  const kvF = kvOfNode(fbus === fnode ? fbus : fnode);
  const unit = (k: number) => { const r = new Float64Array(n), i = new Float64Array(n); r[k] = 1; return { r, i }; };
  const u = unit(kf);
  const col1 = lu1.solve(u.r, u.i);
  const col0 = lu0.singular ? null : lu0.solve(u.r, u.i);
  const z1 = cx(col1.re[kf]!, col1.im[kf]!);
  const z0 = col0 ? cx(col0.re[kf]!, col0.im[kf]!) : cx(1e12, 0);
  const e = cx(cFault);
  const zf = cx(zfOhm / zBase(kvF));
  const seq = faultSequenceCurrents(type, e, z1, z1, z0, zf);
  const ph = seqToPhase(seq);
  const v1 = (j: number) => sub(e, mul(cx(col1.re[j]!, col1.im[j]!), seq.i1));
  const v2 = (j: number) => scale(mul(cx(col1.re[j]!, col1.im[j]!), seq.i2), -1);
  const v0 = (j: number) => (col0 ? scale(mul(cx(col0.re[j]!, col0.im[j]!), seq.i0), -1) : cx(0));

  const zf0 = zone[kf]!;
  /** sequence currents (pu, solved frame) → amperes at `kv` in the frame of a branch of zone `zb` */
  const mk = (s: SeqCurrents, kv: number, zb: number): BranchFault => {
    const d = zb - zf0;
    const ib = iBaseA(kv);
    const sa: SeqCurrents = { i0: scale(s.i0, ib), i1: scale(rot(s.i1, d), ib), i2: scale(rot(s.i2, -d), ib) };
    const p = seqToPhase(sa);
    const a = abs(p.a), b = abs(p.b), c = abs(p.c);
    return { seq: sa, ia: a, ib: b, ic: c, i3i0: 3 * abs(sa.i0), iMax: Math.max(a, b, c) };
  };

  const cables = new Map<string, BranchFault>();
  for (const c of B.cab) {
    cables.set(c.id, mk({ i1: mul(c.y1, sub(v1(c.a), v1(c.b))), i2: mul(c.y1, sub(v2(c.a), v2(c.b))), i0: mul(c.y0, sub(v0(c.a), v0(c.b))) }, c.kv, zone[c.a]!));
  }
  const sources = new Map<string, { iMax: number; i3i0: number }>();
  for (const s of B.src) {
    const bf = mk({ i1: mul(s.y1, sub(e, v1(s.k))), i2: scale(mul(s.y1, v2(s.k)), -1), i0: scale(mul(s.y0, v0(s.k)), -1) }, s.kv, zone[s.k]!);
    sources.set(s.id, { iMax: bf.iMax, i3i0: bf.i3i0 });
  }
  const transformers = new Map<string, { hv: BranchFault; lv: BranchFault }>();
  for (const t of B.tx) {
    const i1 = mul(t.y1, sub(v1(t.hv), v1(t.lv))), i2 = mul(t.y1, sub(v2(t.hv), v2(t.lv)));
    const i0lv = scale(mul(t.y0, v0(t.lv)), -1); // from the earthed LV star into the LV bus
    transformers.set(t.id, {
      hv: mk({ i1, i2, i0: cx(0) }, t.kvHv, zone[t.hv]!),
      lv: mk({ i1, i2, i0: i0lv }, t.kvLv, zone[t.lv]!),
    });
  }

  const ibF = iBaseA(kvF);
  const ikA = (type === 'SLG' ? abs(ph.a) : Math.max(abs(ph.a), abs(ph.b), abs(ph.c))) * ibF;
  let rx = z1.im !== 0 ? z1.re / z1.im : 0;
  if (opts.kappaMethod === 'C') {
    const fc = f === 60 ? 24 : 20; // SC.kappa_C_fc
    const C = build(fc / f);
    const luc = new ComplexLU(n, C.y1.r, C.y1.i);
    const colc = luc.solve(u.r, u.i);
    const zc = cx(colc.re[kf]!, colc.im[kf]!);
    rx = zc.im !== 0 ? (zc.re / zc.im) * (fc / f) : 0;
  }
  const kappa = 1.02 + 0.98 * exp(-3 * rx);
  const ik3 = abs(div(e, z1)) * ibF;
  let ithA: number | undefined;
  if (opts.ithTkS !== undefined && opts.ithTkS > 0) {
    // IEC 60909-0: Ith = I″k·√(m + n), n = 1 (far from generator); m = [e^{4·f·Tk·ln(κ−1)} − 1] / [2·f·Tk·ln(κ−1)]
    const fi = opts.ithFreqHz ?? 60;
    const lnk = log(kappa - 1);
    const m = (exp(4 * fi * opts.ithTkS * lnk) - 1) / (2 * fi * opts.ithTkS * lnk);
    ithA = ikA * Math.sqrt(m + 1);
  }
  const vp = seqToPhase({ i0: v0(kf), i1: v1(kf), i2: v2(kf) });
  const vb = (kvF * 1000) / Math.sqrt(3);
  const zb = zBase(kvF);
  return {
    type, ikA, earthCurrentA: 3 * abs(seq.i0) * ibF, ipA: kappa * Math.SQRT2 * ik3, kappa,
    z1: scale(z1, zb), z2: scale(z1, zb), z0: scale(z0, zb),
    cables, sources, vPhase: { a: abs(vp.a) * vb, b: abs(vp.b) * vb, c: abs(vp.c) * vb }, faultBus: fbus, energised: true,
    transformers, ipFaultA: kappa * Math.SQRT2 * ikA, ithA,
  };
}
