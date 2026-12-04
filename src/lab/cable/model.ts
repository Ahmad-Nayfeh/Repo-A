import { ampacity, voltageDrop, kAdiabatic, withstandKA, minSection, ratingAt, clearingTime, screenCheck, lineCurrent, sizeFeeder, factorAt, type Laying, type Design } from '../../engine/cable';
import { SCC, DPS, ADIABATIC, SECTIONS, type Section } from '../../data/cables';
import { CABLE_3x300AL, PROTECTION } from '../../data/params';

/**
 * Numbers for the cable lab (docs/labs/cable.md). Every value is computed by src/engine/cable.ts (cross-checked in
 * validation/check_cable.py) from the tables in src/data/cables.ts and the game's cable (`CABLE_3x300AL`);
 * tests/unit/cable-lab.test.ts pins them.
 */
export const U_KV = 13.8;
export const PF = 0.85;
/** Adiabatic k for Al XLPE 90 → 250 °C (IEC 60949 constants): 94.48 A·√s/mm². */
export const K_AL = kAdiabatic(ADIABATIC.al.K, ADIABATIC.al.beta, ADIABATIC.xlpe.thetaI, ADIABATIC.xlpe.thetaF);
export const K_CU = kAdiabatic(ADIABATIC.cu.K, ADIABATIC.cu.beta, ADIABATIC.xlpe.thetaI, ADIABATIC.xlpe.thetaF);
/** The game's cable as the game uses it (R at 90 °C and X from SEC DPS Table 1.9). */
export const GAME = { r: CABLE_3x300AL.rOp, x: CABLE_3x300AL.x, i35: CABLE_3x300AL.ampacityA, i40: CABLE_3x300AL.ampacity40C, screen1s: CABLE_3x300AL.screenIk1s_kA };
/** The game relay (params.ts PROTECTION): IEC SI, Is 400 A, TMS 0.1, breaker 0.06 s. */
export const tClear = (iA: number) => clearingTime(iA, PROTECTION.phasePickupA.value, PROTECTION.phaseTms.value, PROTECTION.breakerOpenS.value);

export const GROUNDS = SCC.ground.map(([t]) => t);
export const DEPTHS = SCC.depth.map(([d]) => d);
export const SOILS = SCC.soilSmall.map(([r]) => r);
export const lay = (groundC: number, soil: number, depthM: number, cables = 1, spacingM = 0.3): Laying => ({ groundC, soil, depthM, cables, spacingM });

/** Screen 1: derated rating and Iz against ground temperature 20–50 °C for the other conditions held. */
export function s1(s: Section, l: Laying) {
  const a = ampacity(s, l);
  return { a, curve: GROUNDS.map((g) => [g, ampacity(s, { ...l, groundC: g }).iz] as [number, number]) };
}
const RIYADH = lay(35, 2.0, 1.0);
export const C2 = ampacity(300, RIYADH).iz; // 293.15 A
export const C2W = {
  none: SCC.amps[300], // 384 A: no derating
  sum: SCC.amps[300] * (1 - (1 - 0.95) - (1 - 0.82) - (1 - 0.98)), // 288.0 A: reductions added
  soil: SCC.amps[300] * 0.82, // 314.9 A
  ground: SCC.amps[300] * 0.95, // 364.8 A
  dps: DPS.amps300Al, // 300 A: the other document's figure
};
/** Same conditions, a second cable touching (C3 solution) and the game's 40 °C value by the two routes. */
export const C3X = ampacity(300, { ...RIYADH, cables: 2, spacingM: 0 }).iz; // 234.5 A
export const GAME40 = { scc: ampacity(300, { ...RIYADH, groundC: 40 }).iz, dps: DPS.amps300Al * factorAt(DPS.ground, 40) }; // 277.7 / 285 A

/** Screen 2: drop along the game cable or an SCC section; Δu % against length 0–8 km. */
export type CableId = 'game' | `${Section}`;
export const rx = (id: CableId) => (id === 'game' ? { r: GAME.r, x: GAME.x } : { r: SCC.rAc90[Number(id) as Section], x: SCC.x60[Number(id) as Section] });
export function s2(id: CableId, iA: number, lenKm: number, pf: number) {
  const z = rx(id), d = voltageDrop(iA, lenKm, z.r, z.x, pf, U_KV);
  const ls = Array.from({ length: 33 }, (_, i) => i * 0.25);
  return { z, d, curve: ls.map((l) => [l, voltageDrop(iA, l, z.r, z.x, pf, U_KV).approxPct] as [number, number]) };
}
const SIN = Math.sqrt(1 - PF * PF);
export const C5 = voltageDrop(300, 4, GAME.r, GAME.x, PF, U_KV).approxPct; // 2.521 %
export const C5W = {
  noRt3: (C5 / Math.sqrt(3)), // 1.456 %
  rOnly: (Math.sqrt(3) * 300 * 4 * GAME.r * PF) / (U_KV * 10), // 1.664 %
  phase: C5 * Math.sqrt(3), // 4.367 %: divided by the phase voltage
  zAbs: (Math.sqrt(3) * 300 * 4 * Math.hypot(GAME.r, GAME.x)) / (U_KV * 10), // 2.545 %
};
export const C5_EXACT = voltageDrop(300, 4, GAME.r, GAME.x, PF, U_KV).exactPct;
/** Length at which the game cable at 300 A reaches the 1.5 % allocation (C6 solution). */
export const C6L = DPS.vdPrimaryPct / (C5 / 4);

/** Screen 3: withstand of a section for t s; the fault of the sc lab (screen 1, 2 km) cleared by the game relay. */
export const SC_2KM = 11369; // A: sc lab screen 1, three-phase fault 2 km from the grid station (docs/labs/sc.md E1)
export const T_2KM = tClear(SC_2KM); // 0.2867 s (docs/labs/idmt.md: 0.287 s)
export const C8 = minSection(SC_2KM / 1000, T_2KM, K_AL); // 64.43 mm²
export const C8W = { t: (SC_2KM * T_2KM) / K_AL, t1: minSection(SC_2KM / 1000, 1, K_AL), cu: minSection(SC_2KM / 1000, T_2KM, K_CU) };
/**
 * The game's screen check (sim.ts doTrip): the earth-fault current against the screen's 7.0 kA (1 s) scaled to the
 * relay's time at that current, which is the earth element's (SI, Is 150 A, TMS 0.1, params.ts PROTECTION) plus the
 * breaker: 0.422 s at 1 kA (review CABLE-I3; not the phase-fault clearing time).
 */
export const screen = (ieKA: number) => screenCheck(ieKA * 1000, GAME.screen1s,
  { pickupA: PROTECTION.phasePickupA.value, tms: PROTECTION.phaseTms.value }, { pickupA: PROTECTION.earthPickupA.value, tms: PROTECTION.earthTms.value }, PROTECTION.breakerOpenS.value);
export function s3(s: Section | 300, iKA: number, t: number, ieKA: number) {
  const ts = Array.from({ length: 41 }, (_, i) => 0.05 * Math.pow(10, i / 20)); // 0.05 … 5 s
  const e = screen(ieKA);
  return {
    withstand: withstandKA(K_AL, s, t), minS: minSection(iKA, t, K_AL), relayT: tClear(iKA * 1000),
    screenT: e.t, screenAt: e.allowedKA, screenOk: e.ok,
    curve: ts.map((x) => [x, withstandKA(K_AL, s, x)] as [number, number]),
    screenCurve: ts.map((x) => [x, ratingAt(GAME.screen1s, x)] as [number, number]),
  };
}

/** Screen 4: the design task. 4.5 MVA at PF 0.85 over 2.5 km; two circuits 0.60 m apart; 40 °C, 2.5 K·m/W, 1.0 m. */
export const DESIGN: Design = {
  sKVA: 4500, uKV: U_KV, pf: PF, lenKm: 2.5, laying: lay(40, 2.5, 1.0, 2, 0.6), vdLimitPct: DPS.vdPrimaryPct, faultKA: 20, tS: tClear(20000), k: K_AL,
};
export const size = (d: Design) => sizeFeeder(d, SCC.rAc90, SCC.x60);
export const C10 = size(DESIGN); // pick 240 mm²; 188.3 A
export { SECTIONS, SCC, DPS, lineCurrent, SIN };
