import { shortCircuit } from '../../engine/shortcircuit';
import { elementTime, type ElementSetting } from '../../engine/protection';
import { epr, hemiRadius, surfaceV, touchV, stepV, rodR, wrong } from '../../engine/earth';
import { PROTECTION, SYSTEM } from '../../data/params';
import { EA } from '../../data/constants';
import { radial } from '../kit/grid';

/**
 * Numbers for the earthing lab (docs/labs/earth.md). Fault currents are the `sc` lab's engine call (game calculation:
 * c 1.0, operating R) on «شبكتك»; the clearing time is the game's earth element (`idmt`); potentials and the rod come
 * from src/engine/earth.ts. Cross-checked in validation/check_earth.py; tests/unit/earth-lab.test.ts pins them.
 */
export type Earthing = 'ner' | 'solid';
const KV = SYSTEM.mvKV.value;
/** Phase voltage of the 13.8 kV system (V), for EPR as a share of it. */
export const U_PH = (KV * 1000) / Math.sqrt(3);

/** 3I₀ (A) of an SLG fault `km` from the grid station (NER 1000 A or solid), as the `sc` lab computes it. */
export function slg(km: number, earthing: Earthing = 'ner'): number {
  return shortCircuit(radial(km, { earthing }), { bus: km <= 1e-9 ? 'GS' : 'RMU' }, 'SLG', { cFactor: 1.0, maxCase: false }).ikA;
}
/** 3PH current (A) at the same place (W-04 only). */
export const ik3 = (km: number) => shortCircuit(radial(km), { bus: km <= 1e-9 ? 'GS' : 'RMU' }, '3PH', { cFactor: 1.0, maxCase: false }).ikA;

export const EARTH_EL: ElementSetting = { curve: PROTECTION.earthCurve.value, pickupA: PROTECTION.earthPickupA.value, tms: PROTECTION.earthTms.value };
export const T_CB = PROTECTION.breakerOpenS.value;
/** Earth-element operate time (s) for 3I₀; the breaker adds T_CB. */
export const relayT = (i3i0: number) => elementTime(EARTH_EL, i3i0);

/** Screen 1: the fault, the share into the local electrode and the EPR. */
export function s1(km: number, earthing: Earthing, rE: number, share: number) {
  const i3 = slg(km, earthing), iE = share * i3, e = epr(iE, rE), t = relayT(i3);
  return { i3, iE, epr: e, pct: (e / U_PH) * 100, tRelay: t, tClear: t + T_CB };
}

/** The lab's case (spec §3): 2 km, NER, R_E 5 Ω, all current into the electrode, ρ 100 Ω·m. */
export const CASE = { km: 2, rE: 5, rho: 100 };
export const I_NER = slg(CASE.km, 'ner');
export const I_SOLID = slg(CASE.km, 'solid');
export const I_BUS = slg(0, 'ner');
export const I_3PH = ik3(CASE.km);
/** C2 key and wrong models (W-02 I₀, W-03 NER rating, W-04 3PH current); the spec rounds 3I₀ to 855 A in the stem. */
export const C2 = { key: 855 * 5, w02: (855 / 3) * 5, w03: EA.nerGame.value * 5, w04: 11370 * 5 };
/** C3: solid EPR and ratio (spec V-03: 5.00 kA × 5 Ω). */
export const C3 = { solid: 5000 * 5, ratio: (5000 * 5) / (855 * 5) };

/** Screen 2 (hemisphere): profile, touch and step for ρ, I_E and R_E. */
export function s2(rho: number, iE: number, rE: number) {
  const r0 = hemiRadius(rho, rE);
  return { r0, epr: epr(iE, rE), v: (r: number) => surfaceV(rho, iE, r, r0), touch: touchV(rho, iE, rE), step: (r: number) => stepV(rho, iE, rE, r) };
}
const R0 = hemiRadius(100, 5);
/** C5: V at 10 m (ρ 100, 855 A, r₀ 3.18 m) and wrong models W-07, W-08. */
export const C5 = { key: surfaceV(100, 855, 10, R0), w07: wrong.edge(100, 855, 10, R0), w08: wrong.fullSpace(100, 855, 10) };
/** C6: touch with feet 1 m beyond the edge and steps at 5, 10, 20 m. */
export const C6 = { touch: touchV(100, 855, 5), s5: stepV(100, 855, 5, 5), s10: stepV(100, 855, 5, 10), s20: stepV(100, 855, 5, 20) };
/** W-06: the linear profile to 0 at 20 m, at r₀ + 1. */
export const W06 = wrong.linear(4275, R0 + 1, R0);

/** Screen 3: the rod. SEC rod 16 mm ⇒ radius 8 mm. */
export const A_ROD = EA.rod.value.dMm / 2000;
export const LENGTHS = [1.2, 2.4, 3.6, 4.8] as const;
export const NRODS = [1, 2, 3, 4, 8, 12] as const;
export const RHOS = [10, 30, 50, 100, 300, 500, 1000] as const;
export const dwight = (rho: number, l: number) => rodR(rho, l, A_ROD);
/** SEC Table 1 (2.4 m × 16 mm): one rod at each ρ; n rods only at 100 Ω·m (as typed in the spec). Undefined elsewhere. */
export function secR(rho: number, l: number, n: number): number | undefined {
  if (l !== 2.4) return undefined;
  if (n === 1) return EA.table1.value.one.find(([r]) => r === rho)?.[1];
  if (rho !== 100) return undefined;
  return EA.table1.value.at100.find(([m]) => m === n)?.[1];
}
/** The rod of one-rod reference for R/n: SEC's value where it exists, else Dwight. */
export const oneRod = (rho: number, l: number) => secR(rho, l, 1) ?? dwight(rho, l);
/** C8 key and W-12 (diameter for radius); C7: 4.8 m and W-13. */
export const C8 = { key: dwight(100, 2.4), w12: rodR(100, 2.4, 2 * A_ROD) };
export const C7 = { r48: dwight(100, 4.8), ratio: dwight(100, 4.8) / dwight(100, 2.4), w13: dwight(100, 2.4) / 2 };
/** Crowding ratio SEC / (R₁/n) at 100 Ω·m. */
export const crowd = (n: number) => (secR(100, 2.4, n) ?? NaN) / (35.38 / n);

/** «افهم» worked examples (spec §4): E1 EPR, E2 profile, E3 rod. */
export const E1 = { a: epr(600, 2), b: epr(600, 5) };
export const E2 = { r0: hemiRadius(50, 4), epr: epr(500, 4), v3: surfaceV(50, 500, 3, hemiRadius(50, 4)), touch: touchV(50, 500, 4) };
export const E3 = { r: rodR(200, 3, 0.008) };

/** «للمتقدمين» §6.4: touch as a share of EPR at ρ 30 and 300 Ω·m (R_E 5, 855 A). */
export const touchShare = (rho: number) => touchV(rho, 855, 5) / epr(855, 5);
