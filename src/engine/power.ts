/**
 * AC power and power factor for the `power` lab (research/20 §C1–C2, conventions K1–K8; canonical values research/27 §1.6).
 * RMS phasors, cosine reference (v = √2·Re(V·e^{jθ})), passive sign convention: Q > 0 is inductive and the power factor
 * is then "lagging"; Q < 0 is capacitive, "leading". Pure and deterministic (no implementation-approximated Math).
 */
import { c, mul, conj, type C } from './math/complex';
import { sinCosDeg, atan2Deg } from './math/dmath';

const SQ3 = Math.sqrt(3);

/** ω = 2πf in rad/s (60 Hz in Saudi Arabia: 376.991 rad/s). */
export const omega = (fHz: number) => 2 * Math.PI * fHz;
/** Inductive reactance X_L = ωL (Ω), L in H. */
export const xL = (lH: number, fHz = 60) => omega(fHz) * lH;
/** Capacitive reactance X_C = 1/(ωC) (Ω), C in F. */
export const xC = (cF: number, fHz = 60) => 1 / (omega(fHz) * cF);

/** Series R–L–C impedance Z = R + j(ωL − 1/(ωC)); cF ≤ 0 means no series capacitor. */
export function seriesZ(rOhm: number, lH: number, cF = 0, fHz = 60): C {
  return c(rOhm, xL(lH, fHz) - (cF > 0 ? xC(cF, fHz) : 0));
}

/** Instantaneous value of an RMS phasor at the cycle angle θ (degrees): x(θ) = √2·(Re X·cosθ − Im X·sinθ). */
export function inst(x: C, thetaDeg: number): number {
  const [s, co] = sinCosDeg(thetaDeg);
  return Math.SQRT2 * (x.re * co - x.im * s);
}
/** Root mean square of samples taken evenly over whole cycles. */
export function rms(samples: number[]): number {
  let s = 0;
  for (const x of samples) s += x * x;
  return Math.sqrt(s / Math.max(samples.length, 1));
}

/** Complex power S = V·I* (RMS phasors, so no ½ factor). */
export const complexPower = (v: C, i: C): C => mul(v, conj(i));

export type PfKind = 'lagging' | 'leading' | 'unity';
export interface PowerInfo { p: number; q: number; s: number; pf: number; kind: PfKind; phiDeg: number }
/** P, Q, |S|, PF = P/|S| with its word (K7: never a signed PF), and φ = ∠S in degrees. */
export function powerInfo(p: number, q: number): PowerInfo {
  const s = Math.sqrt(p * p + q * q);
  const pf = s > 0 ? Math.abs(p) / s : 1;
  const kind: PfKind = Math.abs(q) <= 1e-9 * Math.max(s, 1) ? 'unity' : q > 0 ? 'lagging' : 'leading';
  return { p, q, s, pf, kind, phiDeg: atan2Deg(q, p) };
}

/**
 * Single-phase instantaneous power and its two parts (research/20 §C2.1):
 * p(θ) = P·(1 + cos 2(θ+θv)) + Q·sin 2(θ+θv). The first part never goes negative and averages P (energy delivered);
 * the second averages zero (energy that flows in and back out every half cycle), amplitude Q.
 */
export function instantSplit(v: C, i: C, thetaDeg: number): { p: number; pP: number; pQ: number } {
  const S = complexPower(v, i);
  const thv = atan2Deg(v.im, v.re);
  const [s2, c2] = sinCosDeg(2 * (thetaDeg + thv));
  return { p: inst(v, thetaDeg) * inst(i, thetaDeg), pP: S.re * (1 + c2), pQ: S.im * s2 };
}

/** tanφ for a power factor (0 < pf ≤ 1): √(1 − pf²)/pf (= Q/P). */
export function tanPhi(pf: number): number { return Math.sqrt(1 - pf * pf) / pf; }
/** sinφ for a power factor: √(1 − pf²). */
export function sinPhi(pf: number): number { return Math.sqrt(1 - pf * pf); }
/** Reactive power of a load P at a lagging power factor (Q = P·tanφ). */
export const qOf = (p: number, pfLag: number) => p * tanPhi(pfLag);

/** Capacitor bank size to move a load P from pf1 lagging to pf2 lagging: Qc = P·(tanφ1 − tanφ2) [AC-06 eq.3]. */
export function qcFor(p: number, pf1: number, pf2: number): number { return p * (tanPhi(pf1) - tanPhi(pf2)); }

/** Line current of a balanced three-phase load: I = |S|/(√3·U_LL). */
export const lineCurrent = (sVA: number, uLL: number) => sVA / (SQ3 * uLL);
/** Line current for a load P (W) at power factor pf on U_LL: I = P/(√3·U·pf). */
export const currentAtPf = (p: number, pf: number, uLL: number) => p / (SQ3 * uLL * pf);
/** I²R loss of a three-phase line, R per phase in Ω. */
export const lineLoss3 = (iA: number, rOhm: number) => 3 * iA * iA * rOhm;

/** A load (P, Q1) with a shunt capacitor bank of Qc at the same bus: what the supply sees (Q = Q1 − Qc; P unchanged). */
export function withBank(p: number, q1: number, qc: number, uLL: number): PowerInfo & { iA: number } {
  const r = powerInfo(p, q1 - qc);
  return { ...r, iA: lineCurrent(r.s, uLL) };
}

export type BankConn = 'single' | 'star' | 'delta';
/**
 * Capacitance per unit for a reactive power Q at the voltage U (for 'single', U across the capacitor; for three-phase,
 * U line-to-line) [AC-06 formulae (5)]: single and star C = Q/(ωU²); delta C = Q/(3ωU²).
 */
export function capC(qVar: number, u: number, conn: BankConn, fHz = 60): number {
  return qVar / ((conn === 'delta' ? 3 : 1) * omega(fHz) * u * u);
}
/** Reactive power of a capacitor bank of C per unit (inverse of capC). */
export function capQ(cF: number, u: number, conn: BankConn, fHz = 60): number {
  return cF * (conn === 'delta' ? 3 : 1) * omega(fHz) * u * u;
}
/** A bank rated Qr at Ur delivers Qr·(U/Ur)² at the voltage U (constant capacitance). */
export const bankAt = (qr: number, ur: number, u: number) => qr * (u / ur) * (u / ur);

/** True power factor with a sinusoidal voltage and distorted current: PF = DPF/√(1 + THDi²) (research/20 §C2.1). */
export const truePf = (dpf: number, thd: number) => dpf / Math.sqrt(1 + thd * thd);
/** Parallel resonance order of a bank Qc with a network of short-circuit power Ssc: h = √(Ssc/Qc) (research/27 PF.hr). */
export const resonanceOrder = (sscVA: number, qcVar: number) => Math.sqrt(sscVA / qcVar);
