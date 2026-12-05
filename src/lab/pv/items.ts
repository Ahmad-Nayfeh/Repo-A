import type { Text, WrongEntry } from '../kit/teach';
import { num } from '../kit/format';
import { S } from './strings';
import { RT, R_KM, U_N, LIMIT, C5W, lineCurrent, approxHost } from './model';

/**
 * Seeded «تحقّق» items of the PV lab (spec §5, V-25). Kept apart from PvLab.tsx so validation/dump_pv.ts can bundle
 * them without JSX; validation/check_pv.py regenerates the same instance spaces independently.
 */
export interface Made { prompt: Text; answer: number; wrong: WrongEntry[]; solution: string; skill: string; unit: string; tol: number }
const f6 = (x: number) => num(x, 6);
const pickOf = <T,>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
/** Q1 lengths: 0.2…0.8 km, without those where the cable-only answer (W-07) lies within 3 % of the key (spec §5). */
export const Q1_LENS = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8].filter((L) => Math.abs(R_KM * L - (RT + R_KM * L)) / (RT + R_KM * L) >= 0.03);
export const Q1_PS = Array.from({ length: 13 }, (_, k) => 40 + 10 * k);
export function q1(r: () => number): Made {
  const L = pickOf(r, Q1_LENS), P = pickOf(r, Q1_PS), R = RT + R_KM * L, key = (P * 1000 * R) / U_N;
  return { prompt: S.q1(L, P), answer: key, skill: 'pv.rise', unit: 'V', tol: 0.01,
    wrong: [{ value: (P * 1000 * R) / 230, why: S.w02 }, { value: lineCurrent(P, U_N) * R, why: S.w03 }, { value: (P * 1000 * R_KM * L) / U_N, why: S.w07q }],
    solution: `R = ${f6(RT)} + 0.130 × ${num(L, 1)} = ${f6(R)} Ω;  ΔU ≈ ${P * 1000} × ${f6(R)} / 400 = ${num(key, 2)} V` };
}
/** Q2 lengths: 0.3…1.0 km, without those where the cable-only answer (W-07) lies within 3 % of the key (0.8–1.0 km), so W-07
 * is always graded wrong with its explanation, as in Q1 (review PV m-8). */
export const Q2_LENS = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0].filter((L) => RT / (R_KM * L) >= 0.03); // |W-07 − key| / key = R_T / (R_c·L)
export function q2(r: () => number): Made {
  const L = pickOf(r, Q2_LENS), R = RT + R_KM * L, key = approxHost(LIMIT - U_N, U_N, R);
  return { prompt: S.q2(L), answer: key, skill: 'pv.host', unit: 'kW', tol: 0.02,
    wrong: [{ value: approxHost(40, U_N, R), why: S.w08 }, { value: C5W.w06, why: S.w06 }, { value: approxHost(20, U_N, R_KM * L), why: S.w07q }],
    solution: `R = ${f6(RT)} + 0.130 × ${num(L, 1)} = ${f6(R)} Ω;  P ≈ 20 × 400 / ${f6(R)} = ${num(key, 1)} kW` };
}
/** Q4 instances: P 40…200 kW, PF 0.90/0.95/1.00 absorbing, U 405/410/415 V, without C12's own case (120 kW, 0.95, 415 V). */
export const Q4_CASES = Array.from({ length: 9 }, (_, k) => 40 + 20 * k).flatMap((P) => ([0.9, 0.95, 1] as const).flatMap((pf) => ([405, 410, 415] as const).map((U) => ({ P, pf, U }))))
  .filter((c) => !(c.P === 120 && c.pf === 0.95 && c.U === 415));
export function q4(r: () => number): Made {
  const { P, pf, U } = pickOf(r, Q4_CASES), key = lineCurrent(P, U, pf);
  return { prompt: S.q4(P, num(pf, 2, 2), U), answer: key, skill: 'pv.q', unit: 'A', tol: 0.01,
    wrong: [{ value: lineCurrent(P, U), why: S.w17 }, { value: lineCurrent(P, U) * pf, why: S.w18 }, { value: (P * 1000) / (U * pf), why: S.w19 }],
    solution: `I = ${P * 1000} / (1.732 × ${U} × ${num(pf, 2, 2)}) = ${num(key, 2)} A` };
}

