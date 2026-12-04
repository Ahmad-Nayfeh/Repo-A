import { seriesZ, inst, complexPower, powerInfo, instantSplit, qOf, currentAtPf, lineLoss3, withBank, qcFor, bankAt, tanPhi } from '../../engine/power';
import { c, div, abs, type C } from '../../engine/math/complex';
import { atan2Deg, sinCosDeg } from '../../engine/math/dmath';
import { PF } from '../../data/constants';

/**
 * Numbers for the power lab (docs/labs/power.md). Every value is computed by src/engine/power.ts (cross-checked in
 * validation/check_power.py); tests/unit/power-lab.test.ts pins them.
 */
export const F_HZ = 60;
export const V1 = 230;
export const PERIOD_MS = 1000 / F_HZ;
export const ang = (z: C) => atan2Deg(z.im, z.re);
const polar = (m: number, deg: number): C => { const [s, co] = sinCosDeg(deg); return c(m * co, m * s); };

/** Screen 1: 230 V, series R, L (mH), C (µF; 0 = none). Waveforms over one cycle against time in ms. */
export function acCase(r: number, lmH: number, cuF: number) {
  const v = c(V1), z = seriesZ(r, lmH / 1000, cuF / 1e6, F_HZ), i = div(v, z);
  const s = complexPower(v, i), info = powerInfo(s.re, s.im);
  const pts = Array.from({ length: 97 }, (_, k) => { const th = k * 3.75; return { t: (th / 360) * PERIOD_MS, v: inst(v, th), i: inst(i, th) }; });
  return { v, z, i, info, pts, peak: V1 * Math.SQRT2 };
}

/** Screen 2: V = 230 V and I = 10 A fixed; the current lags by φ (negative φ: leads). p(θ) and its two parts. */
export function pqCase(phiDeg: number) {
  const v = c(V1), i = polar(10, -phiDeg), s = complexPower(v, i), info = powerInfo(s.re, s.im);
  const pts = Array.from({ length: 73 }, (_, k) => { const th = k * 5; return { th, ...instantSplit(v, i, th) }; });
  return { v, i, s, info, pts };
}

/** Screen 3: 150 kW three-phase at 400 V on 0.2 km of 4×300 Al (R per phase 0.130 Ω/km). */
export const CAB = { p: 150e3, u: 400, km: 0.2, rPerKm: PF.lvR.value };
export const cabR = CAB.rPerKm * CAB.km;
export function cableCase(pf: number) {
  const i = currentAtPf(CAB.p, pf, CAB.u), loss = lineLoss3(i, cabR);
  const i1 = currentAtPf(CAB.p, 1, CAB.u), l1 = lineLoss3(i1, cabR);
  return { i, loss, iRatio: i / i1, lossRatio: loss / l1 };
}

/** Screen 4: 1000 kVA transformer at full load, PF 0.85 lagging (research/20 E2.3), with a bank of qc kvar. */
export const TX = { kva: 1000, pf1: 0.85, u: 400 };
export const P4 = TX.kva * TX.pf1; // kW
export const Q4 = qOf(P4, TX.pf1); // kvar
export function bankCase(qcKvar: number) {
  const r = withBank(P4 * 1000, Q4 * 1000, qcKvar * 1000, TX.u);
  return { ...r, loading: r.s / (TX.kva * 1000) };
}
/** Qc for 0.95 lagging (247.40 kvar) and the bank that gives 0.95 leading (806.16 kvar). */
export const QC95 = qcFor(P4, TX.pf1, PF.req.value);
export const QC95LEAD = Q4 + P4 * tanPhi(PF.req.value);

/** Worked example steps (P = S·PF, tanφ1, Q1, tanφ2, Q2, Qc, S2) for a transformer at full load. */
export function pfcSteps(kva: number, pf1: number, pf2 = PF.req.value) {
  const p = kva * pf1, t1 = tanPhi(pf1), t2 = tanPhi(pf2), q1 = p * t1, q2 = p * t2;
  return { p, t1, q1, t2, q2, qc: q1 - q2, s2: p / pf2 };
}

/** C13: a bank rated 300 kvar at 440 V on a 400 V bus. */
export const C13 = { qr: 300, ur: 440, u: 400, q: bankAt(300, 440, 400) };
export { abs };
