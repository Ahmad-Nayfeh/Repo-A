import type { C } from './math/complex';
import { add, abs, c as cx, scale } from './math/complex';

/**
 * Per-unit system (PLAN §4 "new perunit.ts"; research/20 C5; research/27 PU.formulas).
 *
 * Conventions (research/27 SYS.conv, PU.*):
 * - S is the **three-phase** apparent power in **MVA**; one S_base for the whole system.
 * - V is the **line-to-line** RMS voltage in **kV**; one V_base per voltage zone. V_base changes at each transformer
 *   in the ratio of its rated voltages (research/20 C5.1).
 * - I is the line current in **A**; Z is the per-phase (star-equivalent) impedance in **Ω**.
 * - Bases: I_base = S_base/(√3·V_base) (A, with S in MVA and V in kV: ×1000), Z_base = V_base²/S_base (Ω).
 * - Change of base: z_new = z_old·(S_new/S_old)·(V_old/V_new)².
 * - Network feeder (IEC 60909-0): z_Q = c·S_base/S″kQ, X_Q = z_Q/√(1 + (R/X)²), R_Q = (R/X)·X_Q.
 * - Transformer: z_T = u_k/100 on its own rating (S_rT, U_rT), u_R = P_k/S_rT; then changed to the system base.
 *
 * Pure and deterministic: only + − × ÷ and Math.sqrt (correctly rounded in every engine).
 */

/** Formula ids recorded in a step list so a lab can show the formula next to each number. */
export type PuFormulaId =
  | 'PU.Zbase'      // Z_base = V_base²/S_base
  | 'PU.Ibase'      // I_base = S_base/(√3·V_base)
  | 'PU.Vbase'      // V_base,next = V_base·(U_r,LV/U_r,HV)
  | 'PU.zQ'         // z_Q = c·S_base/S″kQ ; X = z/√(1+(R/X)²), R = (R/X)·X
  | 'PU.zT'         // z_T = (u_R + j·u_X)/100 on (S_rT, U_rT), u_X = √(u_k² − u_R²)
  | 'PU.changeBase' // z_new = z_old·(S_new/S_old)·(V_old/V_new)²
  | 'PU.zCable'     // z = (r + jx)·L / Z_base
  | 'PU.sum'        // z_total = Σ z (series)
  | 'PU.Ik3';       // I″k3 = c/|z|·I_base

/** Bases of one voltage zone. */
export interface PuBases {
  /** three-phase base power (MVA) */
  sMVA: number;
  /** line-to-line base voltage (kV) */
  vKV: number;
  /** base impedance V²/S (Ω) */
  zOhm: number;
  /** base line current S/(√3·V) (A) */
  iA: number;
}

/** Bases for S_base (MVA, three-phase) and V_base (kV, line-to-line): Z_base in Ω, I_base in A. */
export function bases(sMVA: number, vKV: number): PuBases {
  if (!(sMVA > 0) || !(vKV > 0)) throw new Error('per-unit bases need S_base > 0 and V_base > 0');
  return { sMVA, vKV, zOhm: (vKV * vKV) / sMVA, iA: (sMVA * 1000) / (Math.sqrt(3) * vKV) };
}

/** Quantity kinds and their SI units: Z in Ω, I in A, V in kV (line-to-line), S in MVA (three-phase). */
export type PuQuantity = 'Z' | 'I' | 'V' | 'S';

const baseOf = (q: PuQuantity, b: PuBases): number => (q === 'Z' ? b.zOhm : q === 'I' ? b.iA : q === 'V' ? b.vKV : b.sMVA);

/** SI value → per-unit. Units: Z Ω, I A, V kV (line-to-line), S MVA (three-phase). */
export function toPu(q: PuQuantity, value: number, b: PuBases): number {
  return value / baseOf(q, b);
}

/** Per-unit → SI value (Z Ω, I A, V kV line-to-line, S MVA three-phase). */
export function fromPu(q: PuQuantity, pu: number, b: PuBases): number {
  return pu * baseOf(q, b);
}

/** Complex impedance in Ω → per-unit. */
export function zToPu(zOhm: C, b: PuBases): C {
  return scale(zOhm, 1 / b.zOhm);
}

/** Complex per-unit impedance → Ω. */
export function zFromPu(zPu: C, b: PuBases): C {
  return scale(zPu, b.zOhm);
}

/**
 * Change of base: z_new = z_old·(S_new/S_old)·(V_old/V_new)². S in MVA, V in kV (line-to-line).
 * Works on a real magnitude or a complex impedance (both parts scale by the same real factor).
 */
export function changeBase(zOld: number, sOldMVA: number, sNewMVA: number, vOldKV: number, vNewKV: number): number;
export function changeBase(zOld: C, sOldMVA: number, sNewMVA: number, vOldKV: number, vNewKV: number): C;
export function changeBase(zOld: number | C, sOldMVA: number, sNewMVA: number, vOldKV: number, vNewKV: number): number | C {
  const r = vOldKV / vNewKV;
  const k = (sNewMVA / sOldMVA) * r * r;
  return typeof zOld === 'number' ? zOld * k : scale(zOld, k);
}

/** Change-of-base factor (S_new/S_old)·(V_old/V_new)² on its own (dimensionless). */
export function changeBaseFactor(sOldMVA: number, sNewMVA: number, vOldKV: number, vNewKV: number): number {
  const r = vOldKV / vNewKV;
  return (sNewMVA / sOldMVA) * r * r;
}

/**
 * Network feeder (IEC 60909-0 §6.2, research/27 SC.ZQ, PU.formulas): z_Q = c·S_base/S″kQ in pu of S_base, with the
 * feeder's own nominal voltage as V_base. `rx` = R_Q/X_Q (default 0: pure reactance, research/20 E5.1).
 * S_base and S″kQ in MVA.
 */
export function feederZ(c: number, sBaseMVA: number, skMVA: number, rx = 0): C {
  const z = (c * sBaseMVA) / skMVA;
  const x = z / Math.sqrt(1 + rx * rx);
  return cx(rx * x, x);
}

/** u_R (%) of a transformer from its load loss: u_R = P_k/S_rT·100 (P_k in kW, S_rT in MVA). */
export function ukrFromPk(pkKW: number, srMVA: number): number {
  return (pkKW / (srMVA * 1000)) * 100;
}

/**
 * Transformer impedance in per-unit of the system base (research/20 C5.3 step 3).
 * - `ukPct` short-circuit voltage u_k (%), `ukrPct` its resistive part u_R (%) (default 0: pure reactance);
 *   u_X = √(u_k² − u_R²).
 * - `srMVA` rated power; `sBaseMVA` system base (MVA).
 * - `urKV` rated voltage of the side the zone base refers to and `vBaseKV` that zone's base (kV, line-to-line);
 *   default equal (the voltage term drops out).
 * z = (u_R + j·u_X)/100 · (S_base/S_rT) · (U_r/V_base)².
 */
export function transformerZ(ukPct: number, srMVA: number, sBaseMVA: number, opts: { ukrPct?: number; urKV?: number; vBaseKV?: number } = {}): C {
  const ur = opts.ukrPct ?? 0;
  if (ur < 0 || ur > ukPct) throw new Error('transformer: need 0 ≤ u_R ≤ u_k');
  const ux = Math.sqrt(ukPct * ukPct - ur * ur);
  const own = cx(ur / 100, ux / 100);
  const v = opts.urKV ?? 1, vb = opts.vBaseKV ?? v;
  return changeBase(own, srMVA, sBaseMVA, v, vb);
}

// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
// One-line helper: a radial chain source → (transformers | cables)* turned into per-unit impedances, step by step.
// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────

/** Grid infeed at the head of the chain (IEC 60909 network feeder). */
export interface OneLineSource {
  /** nominal (and zone-base) voltage at the infeed, kV line-to-line */
  kV: number;
  /** initial symmetrical short-circuit power S″kQ (MVA) */
  skMVA: number;
  /** voltage factor c used in z_Q (research/27 PU.c_lab: 1.0 in the per-unit lab) */
  c?: number;
  /** R_Q/X_Q (default 0) */
  rx?: number;
}

export type OneLineElement =
  | {
      kind: 'transformer'; id: string;
      /** rated power (MVA) */
      srMVA: number;
      /** u_k (%) */
      ukPct: number;
      /** u_R (%) (default 0); use ukrFromPk for P_k */
      ukrPct?: number;
      /** rated voltages (kV, line-to-line); the next zone's base is V_base·(lvKV/hvKV) */
      hvKV: number; lvKV: number;
    }
  | {
      kind: 'cable'; id: string;
      /** per-phase resistance and reactance (Ω/km) */
      rOhmPerKm: number; xOhmPerKm: number;
      /** length (km) */
      lengthKm: number;
    };

/** One recorded arithmetic step. `value` is a real number or a complex per-unit impedance. */
export interface OneLineStep {
  /** element id ('source' for the infeed, the element's id otherwise) or the bus after it */
  id: string;
  formula: PuFormulaId;
  /** what was computed, in words (English, for logs; the lab supplies its own text) */
  what: string;
  value: number | C;
  unit: 'Ω' | 'A' | 'kV' | 'pu';
}

/** A bus of the chain: the point after each element (index 0 = the infeed bus). */
export interface OneLineBus {
  id: string;
  bases: PuBases;
  /** series per-unit impedance from the ideal source to this bus */
  zPu: C;
  /** |zPu| */
  zAbsPu: number;
  /** three-phase fault current at this bus, I″k3 = c/|z|·I_base (A), with the source's c */
  ik3A: number;
}

export interface OneLineResult {
  sBaseMVA: number;
  /** per-unit impedance of each element on the system base, in chain order ('source' first) */
  elements: { id: string; kind: 'source' | 'transformer' | 'cable'; zPu: C }[];
  buses: OneLineBus[];
  steps: OneLineStep[];
}

/**
 * Turn a radial chain into per-unit impedances on one S_base (MVA) with zone bases that follow the transformers'
 * rated ratios (research/20 C5.1, C5.3). Every intermediate value is recorded in `steps` with its formula id.
 * A transformer whose HV rating differs from the zone base is changed to the zone base (PU.changeBase).
 */
export function oneLine(sBaseMVA: number, source: OneLineSource, chain: OneLineElement[]): OneLineResult {
  const steps: OneLineStep[] = [];
  const c = source.c ?? 1;
  let b = bases(sBaseMVA, source.kV);
  steps.push({ id: 'source', formula: 'PU.Zbase', what: `Z_base at ${b.vKV} kV`, value: b.zOhm, unit: 'Ω' });
  steps.push({ id: 'source', formula: 'PU.Ibase', what: `I_base at ${b.vKV} kV`, value: b.iA, unit: 'A' });
  const zq = feederZ(c, sBaseMVA, source.skMVA, source.rx ?? 0);
  steps.push({ id: 'source', formula: 'PU.zQ', what: 'grid infeed z_Q', value: zq, unit: 'pu' });

  const elements: OneLineResult['elements'] = [{ id: 'source', kind: 'source', zPu: zq }];
  let z = zq;
  const bus = (id: string): OneLineBus => {
    const za = abs(z);
    return { id, bases: b, zPu: z, zAbsPu: za, ik3A: (c / za) * b.iA };
  };
  const buses: OneLineBus[] = [bus('source')];
  steps.push({ id: 'source', formula: 'PU.Ik3', what: 'I″k3 at the infeed bus', value: buses[0]!.ik3A, unit: 'A' });

  for (const el of chain) {
    let ze: C;
    if (el.kind === 'transformer') {
      const own = transformerZ(el.ukPct, el.srMVA, el.srMVA, { ukrPct: el.ukrPct ?? 0 });
      steps.push({ id: el.id, formula: 'PU.zT', what: 'z_T on its own rating', value: own, unit: 'pu' });
      ze = changeBase(own, el.srMVA, sBaseMVA, el.hvKV, b.vKV);
      steps.push({ id: el.id, formula: 'PU.changeBase', what: `z_T on ${sBaseMVA} MVA, ${b.vKV} kV`, value: ze, unit: 'pu' });
      const vNext = b.vKV * (el.lvKV / el.hvKV);
      b = bases(sBaseMVA, vNext);
      steps.push({ id: el.id, formula: 'PU.Vbase', what: 'V_base of the next zone', value: vNext, unit: 'kV' });
      steps.push({ id: el.id, formula: 'PU.Zbase', what: `Z_base at ${vNext} kV`, value: b.zOhm, unit: 'Ω' });
      steps.push({ id: el.id, formula: 'PU.Ibase', what: `I_base at ${vNext} kV`, value: b.iA, unit: 'A' });
    } else {
      const zOhm = cx(el.rOhmPerKm * el.lengthKm, el.xOhmPerKm * el.lengthKm);
      ze = zToPu(zOhm, b);
      steps.push({ id: el.id, formula: 'PU.zCable', what: 'cable z = (r + jx)·L/Z_base', value: ze, unit: 'pu' });
    }
    elements.push({ id: el.id, kind: el.kind, zPu: ze });
    z = add(z, ze);
    steps.push({ id: el.id, formula: 'PU.sum', what: 'series sum up to here', value: z, unit: 'pu' });
    const bb = bus(el.id);
    buses.push(bb);
    steps.push({ id: el.id, formula: 'PU.Ik3', what: 'I″k3 at the bus after this element', value: bb.ik3A, unit: 'A' });
  }
  return { sBaseMVA, elements, buses, steps };
}
