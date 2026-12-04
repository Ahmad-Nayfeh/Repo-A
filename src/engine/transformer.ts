/**
 * Two-winding distribution transformer for the `tx` lab (docs/labs/tx.md; research/20 §C4, research/27 §1.4 TR.*,
 * IEC 60076-8 clause 6 via IS 2026-8). Balanced, 60 Hz, equivalent star, impedances referred to the LV side.
 *
 * Conventions:
 * - Percent quantities (uk, ur, ux, tap) are percent; per-unit quantities are on the transformer's own rating unless
 *   stated. k = I/Ir (load current relative to rated).
 * - φ is the load angle, inductive positive (a "lagging" load has sinφ > 0, a "leading" one sinφ < 0).
 * - Taps are on the HV side (SEC 51-SDMS-04 §5.2.6): a tap of t % sets the HV winding to Ur,HV·(1 + t/100), so the
 *   LV no-load voltage is U1/(Ur,HV·(1 + t/100))·Ur,LV. uk and ur are taken the same on every tap (limit, tx.md §9).
 * - Vector groups: Dyn11 LV leads HV by +30° (positive sequence, ABC), Dyn1 by −30° (research/20 C4.6).
 *
 * Pure and deterministic: arithmetic, Math.sqrt and dmath only (no implementation-approximated Math).
 */
import { c, add, sub, mul, div, abs, scale, type C } from './math/complex';
import { sinCosDeg } from './math/dmath';
import type { TransformerType } from './model';
import type { Three } from './threephase';

const SQ3 = Math.sqrt(3);

/** Rated values and impedances of a transformer type (voltages in kV, line-to-line). */
export interface TxData {
  sKVA: number; urHvKV: number; urLvKV: number;
  /** ratio of rated line voltages, U_HV/U_LV (13.8/0.4 = 34.5) */ ratio: number;
  inHvA: number; inLvA: number;
  uk: number; ur: number; ux: number; // %
  /** base impedance on the LV side, U²/S (Ω) */ zbLv: number;
  /** short-circuit impedance referred to the LV side (Ω) */ zkLv: C;
  /** referred to the HV side (Ω) */ zkHv: C;
  p0kW: number; pkkW: number;
}

/** Derived data: In = S/(√3·U); ur = Pk/S; ux = √(uk² − ur²); Zk = uk·U²/S (research/20 E4.1). */
export function txData(t: TransformerType, urHvKV = 13.8, urLvKV = 0.4): TxData {
  const sKVA = t.sMVA * 1000;
  const ur = (t.pkkW / sKVA) * 100, uk = t.zPct, ux = Math.sqrt(uk * uk - ur * ur);
  const zbLv = (urLvKV * urLvKV) / t.sMVA, zbHv = (urHvKV * urHvKV) / t.sMVA;
  return {
    sKVA, urHvKV, urLvKV, ratio: urHvKV / urLvKV,
    inHvA: ratedCurrent(sKVA, urHvKV), inLvA: ratedCurrent(sKVA, urLvKV),
    uk, ur, ux, zbLv, zkLv: c((ur / 100) * zbLv, (ux / 100) * zbLv), zkHv: c((ur / 100) * zbHv, (ux / 100) * zbHv),
    p0kW: t.p0kW, pkkW: t.pkkW,
  };
}
/** Rated line current (A) for S in kVA and U in kV (line-to-line). */
export const ratedCurrent = (sKVA: number, uKV: number) => sKVA / (SQ3 * uKV);
/** Bolted three-phase LV terminal fault current (A) with an infinitely strong source, c = 1: I = In/(uk/100). */
export const ikInfinite = (inA: number, ukPct: number) => inA / (ukPct / 100);

/** [cosφ, sinφ] of a load at power factor pf; leading gives sinφ < 0. */
export function pfAngle(pf: number, leading = false): [number, number] {
  const s = Math.sqrt(Math.max(0, 1 - pf * pf));
  return [pf, leading ? -s : s];
}

export interface Regulation {
  /** in-phase part A and quadrature part B of the relative drop k·z·(cosφ − j sinφ)… (fractions, not %) */ a: number; b: number;
  /** first-order approximation: A */ approx: number;
  /** second order: A + B²/2 */ approx2: number;
  /** complete (IEC 60076-8 eq. 69): |1 + A + jB| − 1, relative to the on-load voltage U2 held at rated */ exact: number;
}
/**
 * Voltage regulation (IEC 60076-8 §7.5 eq. 69 via research/20 C4.3): A = k(ur·cosφ + ux·sinφ), B = k(ux·cosφ − ur·sinφ),
 * U20/U2 = |1 + A + jB|. ur, ux in %; results as fractions (0.0399 = 3.99 %). U2 is the on-load voltage at rated value.
 */
export function regulation(urPct: number, uxPct: number, k: number, pf: number, leading = false): Regulation {
  const [co, si] = pfAngle(pf, leading);
  const a = (k * (urPct * co + uxPct * si)) / 100, b = (k * (uxPct * co - urPct * si)) / 100;
  return { a, b, approx: a, approx2: a + (b * b) / 2, exact: Math.sqrt((1 + a) * (1 + a) + b * b) - 1 };
}

/**
 * LV on-load voltage (pu of Ur,LV) with the source-side EMF held: |E| = |U2 + k·∠−φ·z|, U2 real. A constant-current load
 * k (pu of rated current) at angle φ to U2: U2 = √(|E|² − B²) − A (exact, closed form). Returns NaN when no solution.
 */
export function u2Held(ePu: number, urPct: number, uxPct: number, k: number, pf: number, leading = false): number {
  const r = regulation(urPct, uxPct, k, pf, leading);
  const d = ePu * ePu - r.b * r.b;
  return d >= 0 ? Math.sqrt(d) - r.a : NaN;
}

/** SEC 51-SDMS-04 Table 5: tap position (1…5) → percent of rated HV voltage. */
export const SEC_TAPS: readonly number[] = [5, 2.5, 0, -2.5, -5];
export const tapPct = (pos: number) => SEC_TAPS[pos - 1] ?? 0;
/** LV no-load voltage (pu of Ur,LV) for an HV voltage u1 (pu of Ur,HV) on a tap of t %: u1/(1 + t/100). */
export const lvNoLoadPu = (u1Pu: number, tPct: number) => u1Pu / (1 + tPct / 100);

/** Losses (kW) at load k: P0 + k²·Pk (P0 at rated voltage, Pk at rated current, 75 °C). */
export function losses(p0kW: number, pkkW: number, k: number) { const load = k * k * pkkW; return { p0: p0kW, load, total: p0kW + load }; }
/** Efficiency at load k and power factor pf: out/(out + P0 + k²·Pk), out = k·S·pf (research/20 C4.4). */
export function efficiency(sKVA: number, p0kW: number, pkkW: number, k: number, pf: number): number {
  const out = k * sKVA * pf;
  return out > 0 ? out / (out + p0kW + k * k * pkkW) : 0;
}
/** Load of maximum efficiency: k* = √(P0/Pk) (load loss = no-load loss; independent of pf). */
export const kMaxEff = (p0kW: number, pkkW: number) => Math.sqrt(p0kW / pkkW);

/** Clock shift of the LV positive-sequence voltages relative to HV (degrees, + = LV leads): Dyn11 +30°, Dyn1 −30°. */
export type Group = 'Dyn11' | 'Dyn1';
export const groupShift = (g: Group) => (g === 'Dyn11' ? 30 : -30);
/** Clock hour: LV lag in 30° steps (IEC 60076-1 3.10.6): +30° lead = 330° lag = 11. */
export const clockHour = (leadDeg: number) => { let h = Math.round(-leadDeg / 30) % 12; if (h < 0) h += 12; return h + 0; /* +0 turns −0 into 0 */ };

/** Rotate a phasor by deg degrees. */
export function rot(z: C, deg: number): C { const [s, co] = sinCosDeg(deg); return mul(z, c(co, s)); }

/**
 * MV line currents (A) for LV phase currents (A) through a Dyn transformer, from the winding connection (research/20
 * C4.6): the LV phase-x winding sits on one delta limb; its HV winding current is I_x/N with N = U_HV/(U_LV/√3) the
 * turns ratio. Dyn11: a on limb A–B, b on B–C, c on C–A; Dyn1: a on A–C, b on B–A, c on C–B. A limb X–Y carries its
 * current from X to Y, so the line current into terminal X is the sum of the limb currents leaving X minus those
 * entering it. The line currents always sum to zero: the delta carries any zero-sequence current inside.
 */
export function hvLineCurrents(iLv: Three, nTurns: number, g: Group): Three {
  const w = iLv.map((x) => scale(x, 1 / nTurns)) as Three; // winding currents, limbs in order (a, b, c)
  // limb endpoints for windings a, b, c (indices 0 = A, 1 = B, 2 = C)
  const limbs: [number, number][] = g === 'Dyn11' ? [[0, 1], [1, 2], [2, 0]] : [[0, 2], [1, 0], [2, 1]];
  const out: C[] = [c(0), c(0), c(0)];
  limbs.forEach(([x, y], k) => { out[x] = add(out[x]!, w[k]!); out[y] = sub(out[y]!, w[k]!); });
  return out as Three;
}
/** Turns ratio of a Dyn unit: HV line voltage over LV phase voltage (13.8 kV / 230.9 V = 59.76). */
export const dynTurns = (urHvKV: number, urLvKV: number) => urHvKV / (urLvKV / SQ3);

export interface ParallelResult {
  /** LV busbar voltage (pu) */ v: C;
  /** unit currents (pu on the common base), load current, circulating current (EA − EB)/(zA + zB) */ iA: C; iB: C; iL: C; ic: C;
}
/**
 * Two transformers in parallel on one LV busbar (exact linear circuit, per-unit on a common base): EMFs eA, eB behind
 * zA, zB; a constant-impedance load zL (omit for no load). Nodal solution v = (eA/zA + eB/zB)/(1/zA + 1/zB + 1/zL).
 * By superposition iA = iL·zB/(zA + zB) + ic, iB = iL·zA/(zA + zB) − ic with ic = (eA − eB)/(zA + zB) (IEC 60076-8
 * eq. 56–57 without the small-p approximation).
 */
export function parallel(eA: C, eB: C, zA: C, zB: C, zL?: C): ParallelResult {
  const yA = div(c(1), zA), yB = div(c(1), zB), yL = zL ? div(c(1), zL) : c(0);
  const v = div(add(mul(eA, yA), mul(eB, yB)), add(add(yA, yB), yL));
  const iA = mul(sub(eA, v), yA), iB = mul(sub(eB, v), yB);
  return { v, iA, iB, iL: mul(v, yL), ic: div(sub(eA, eB), add(zA, zB)) };
}
/** Constant-impedance load (pu) that draws s (pu, apparent) at power factor pf (lagging) at 1 pu voltage: z = 1/conj(S). */
export function loadZ(sPu: number, pf: number, leading = false): C {
  const [co, si] = pfAngle(pf, leading);
  return div(c(1), c(sPu * co, -sPu * si));
}
/** EMF (pu, LV side) of a unit on tap t % fed with u1 (pu), group shift in degrees. */
export const emf = (u1Pu: number, tPct: number, shiftDeg: number): C => rot(c(lvNoLoadPu(u1Pu, tPct)), shiftDeg);
/** Transformer impedance (pu) on a common base sBase (kVA): (ur + j·ux)/100 · sBase/S. */
export const zOnBase = (urPct: number, uxPct: number, sKVA: number, sBaseKVA: number): C => scale(c(urPct / 100, uxPct / 100), sBaseKVA / sKVA);
/** IEC 60076-8 eq. 59 (magnitudes only): Sa/Sra = S/(za·(Sra/za + Srb/zb)). Returns the loads [Sa, Sb] in kVA. */
export function shareIEC(sKVA: number, sra: number, za: number, srb: number, zb: number): [number, number] {
  const d = sra / za + srb / zb;
  return [(sKVA * sra) / za / d, (sKVA * srb) / zb / d];
}
export { abs };
