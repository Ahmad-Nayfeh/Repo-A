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

/**
 * 3I₀ (A) of an SLG fault `km` from the grid station (NER 1000 A or solid), as the `sc` lab computes it. `zfOhm` is a
 * fault impedance in the loop (I = 3E/|Z1 + Z2 + Z0 + 3Zf|); `zfOhm = 0` is the bolted fault of the `sc` lab.
 */
export function slg(km: number, earthing: Earthing = 'ner', zfOhm = 0): number {
  return shortCircuit(radial(km, { earthing }), { bus: km <= 1e-9 ? 'GS' : 'RMU' }, 'SLG', { cFactor: 1.0, maxCase: false, zfOhm }).ikA;
}
/** 3PH current (A) at the same place (W-04 only). */
export const ik3 = (km: number) => shortCircuit(radial(km), { bus: km <= 1e-9 ? 'GS' : 'RMU' }, '3PH', { cFactor: 1.0, maxCase: false }).ikA;

export const EARTH_EL: ElementSetting = { curve: PROTECTION.earthCurve.value, pickupA: PROTECTION.earthPickupA.value, tms: PROTECTION.earthTms.value };
export const T_CB = PROTECTION.breakerOpenS.value;
/** Earth-element operate time (s) for 3I₀; the breaker adds T_CB. */
export const relayT = (i3i0: number) => elementTime(EARTH_EL, i3i0);

/**
 * Screen 1: the fault, the share into the local electrode and the EPR (review EARTH-I1). The electrode is in the fault
 * loop: the earth path adds s·R_E as a fault impedance, i.e. 3·s·R_E to the zero-sequence loop, where s is the share of
 * 3I₀ that enters the electrode (the rest returns on the screens, taken as impedance-free). Then
 * 3I₀ = 3E/|Z1 + Z2 + Z0 + 3sR_E|, I_E = s·3I₀ and EPR = I_E·R_E = 3I₀·sR_E, which stays below the phase voltage E.
 */
export function s1(km: number, earthing: Earthing, rE: number, share: number) {
  const i3 = slg(km, earthing, share * rE), iE = share * i3, e = epr(iE, rE), t = relayT(i3);
  return { i3, iE, epr: e, pct: (e / U_PH) * 100, tRelay: t, tClear: t + T_CB };
}

/** The lab's case (spec §3): 2 km, NER, R_E 5 Ω, all current into the electrode, ρ 100 Ω·m. I_NER etc. are bolted (zf 0). */
export const CASE = { km: 2, rE: 5, rho: 100 };
export const I_NER = slg(CASE.km, 'ner');
export const I_SOLID = slg(CASE.km, 'solid');
export const I_BUS = slg(0, 'ner');
export const I_3PH = ik3(CASE.km);
/** The lab's case with the 5 Ω electrode in the loop (review EARTH-I1): 3I₀ = I_E (share 100 %), NER and solid. */
export const I_LOOP = slg(CASE.km, 'ner', CASE.rE);
export const I_LOOP_SOLID = slg(CASE.km, 'solid', CASE.rE);
/** The current the stems state (I_LOOP rounded to 557 A). */
export const I_E = 557;
/** C2 key and wrong models (W-02 I₀, W-03 NER rating, W-04 3PH current); the stem states 3I₀ = 557 A. */
export const C2 = { key: I_E * 5, w02: (I_E / 3) * 5, w03: EA.nerGame.value * 5, w04: 11370 * 5 };
/** C3: solid EPR (1226 A × 5 Ω, as the solution states it) and the engine's ratio solid / NER. */
export const C3 = { solid: 1226 * 5, ratio: I_LOOP_SOLID / I_LOOP };

/** Screen 2 (hemisphere): profile, touch and step for ρ, I_E and R_E. */
export function s2(rho: number, iE: number, rE: number) {
  const r0 = hemiRadius(rho, rE);
  return { r0, epr: epr(iE, rE), v: (r: number) => surfaceV(rho, iE, r, r0), touch: touchV(rho, iE, rE), step: (r: number) => stepV(rho, iE, rE, r) };
}
const R0 = hemiRadius(100, 5);
/** C5: V at 10 m (ρ 100, 557 A, r₀ 3.18 m) and wrong models W-07, W-08. */
export const C5 = { key: surfaceV(100, I_E, 10, R0), w07: wrong.edge(100, I_E, 10, R0), w08: wrong.fullSpace(100, I_E, 10) };
/** C6: touch with feet 1 m beyond the edge and steps at 5, 10, 20 m. */
export const C6 = { touch: touchV(100, I_E, 5), s5: stepV(100, I_E, 5, 5), s10: stepV(100, I_E, 5, 10), s20: stepV(100, I_E, 5, 20) };
/** W-06: the linear profile to 0 at 20 m, at r₀ + 1. */
export const W06 = wrong.linear(I_E * 5, R0 + 1, R0);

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
export const E1 = { a: epr(600, 2), pct: (epr(600, 2) / U_PH) * 100 };
export const E2 = { r0: hemiRadius(50, 4), epr: epr(500, 4), v3: surfaceV(50, 500, 3, hemiRadius(50, 4)), touch: touchV(50, 500, 4) };
export const E3 = { r: rodR(200, 3, 0.008) };

/** «للمتقدمين» §6.4: touch as a share of EPR at ρ 30 and 300 Ω·m (R_E 5, 557 A). */
export const touchShare = (rho: number) => touchV(rho, I_E, 5) / epr(I_E, 5);
