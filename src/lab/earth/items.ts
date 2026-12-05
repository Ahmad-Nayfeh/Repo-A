import type { Text, WrongEntry } from '../kit/teach';
import { num } from '../kit/format';
import { epr, hemiRadius, surfaceV, rodR, wrong } from '../../engine/earth';
import { S } from './strings';

/**
 * Seeded «تحقّق» items of the earthing lab (spec §5, V-17). Kept apart from EarthLab.tsx so validation/dump_earth.ts
 * and the spaced review can load them without JSX; validation/check_earth.py regenerates the instance spaces.
 */
export interface Made { prompt: Text; answer: number; wrong: WrongEntry[]; solution: string; skill: string; unit: string; tol: number }
const pickOf = <T,>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
const far = (key: number, ws: number[]) => ws.every((w) => Math.abs(w - key) >= 0.03 * Math.abs(key));
const NER_A = 1000;
const A_ROD = 0.008;

/**
 * Q1: I_E 200…900 A × R_E {1, 2, 3, 5, 8, 10} Ω, without C2's own (557, 5) (not in the space anyway). 1000 A is left out
 * (W-03 would equal the key), and so is every pair whose EPR would reach the 7967 V phase voltage: with the electrode in
 * the fault loop the EPR stays below it (review EARTH-I1). Capped at half of it (review EARTH-r2 m-5): with the NER in the
 * loop a large current cannot flow through a large R_E, as on the lab's own screen.
 */
export const U_PH = 13800 / Math.sqrt(3);
export const Q1_CASES = Array.from({ length: 8 }, (_, k) => 200 + 100 * k).flatMap((i) => [1, 2, 3, 5, 8, 10].map((r) => ({ i, r })))
  .filter((c) => !(c.i === 557 && c.r === 5) && c.i * c.r < 0.5 * U_PH);
export function q1(r: () => number): Made {
  const { i, r: rE } = pickOf(r, Q1_CASES), key = epr(i, rE);
  return { prompt: S.q1(i, rE), answer: key, skill: 'earth.epr', unit: 'V', tol: 0.01,
    wrong: [{ value: key / 3, why: S.q1w02 }, { value: NER_A * rE, why: S.q1w03 }],
    solution: `EPR = I_E × R_E = ${i} × ${rE} = ${num(key, 0)} V` };
}

/** Q2: ρ {30, 50, 100, 300} × I_E {200, 300, 500} × r {5, 8, 10, 15, 20} with R_E 5 Ω; r > r₀ and W-07, W-08 ≥ 3 % off. */
export const Q2_RE = 5;
export const Q2_CASES = [30, 50, 100, 300].flatMap((rho) => [200, 300, 500].flatMap((i) => [5, 8, 10, 15, 20].map((d) => ({ rho, i, d }))))
  .filter(({ rho, i, d }) => {
    const r0 = hemiRadius(rho, Q2_RE);
    return d > r0 + 0.5 && far(surfaceV(rho, i, d, r0), [wrong.edge(rho, i, d, r0), wrong.fullSpace(rho, i, d)]);
  });
export function q2(r: () => number): Made {
  const { rho, i, d } = pickOf(r, Q2_CASES), r0 = hemiRadius(rho, Q2_RE), key = surfaceV(rho, i, d, r0);
  return { prompt: S.q2(rho, i, num(r0, 2, 2), d), answer: key, skill: 'earth.profile', unit: 'V', tol: 0.01,
    wrong: [{ value: wrong.edge(rho, i, d, r0), why: S.w07 }, { value: wrong.fullSpace(rho, i, d), why: S.w08 }],
    solution: `V(r) = ρ·I_E/(2πr) = ${rho} × ${i} / (2π × ${d}) = ${num(key, 1)} V` };
}

/** Q3: ρ {30, 50, 100, 300} × L {1.2, 2.4, 3.6} m, a 8 mm, without C8's (100, 2.4). W-13 only when L ≠ 2.4. */
export const Q3_CASES = [30, 50, 100, 300].flatMap((rho) => [1.2, 2.4, 3.6].map((l) => ({ rho, l }))).filter((c) => !(c.rho === 100 && c.l === 2.4));
export function q3(r: () => number): Made {
  const { rho, l } = pickOf(r, Q3_CASES), key = rodR(rho, l, A_ROD);
  const w: WrongEntry[] = [{ value: rodR(rho, l, 2 * A_ROD), why: S.w12 }];
  if (l !== 2.4) w.push({ value: (rodR(rho, 2.4, A_ROD) * 2.4) / l, why: S.w13q });
  return { prompt: S.q3(rho, num(l, 1, 1)), answer: key, skill: 'earth.rod', unit: 'Ω', tol: 0.01, wrong: w,
    solution: `R = ${rho}/(2π × ${num(l, 1, 1)}) × (ln(4 × ${num(l, 1, 1)}/0.008) − 1) = ${num(key, 2)} Ω` };
}
