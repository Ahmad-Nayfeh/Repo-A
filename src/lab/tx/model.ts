import { txData, ikInfinite, regulation, u2Held, tapPct, lvNoLoadPu, losses, efficiency, kMaxEff, groupShift, hvLineCurrents, dynTurns, parallel, loadZ, emf, zOnBase, shareIEC, type Group, type TxData } from '../../engine/transformer';
import { c, abs, type C } from '../../engine/math/complex';
import { phaseSet, type Three } from '../../engine/threephase';
import { atan2Deg } from '../../engine/math/dmath';
import { TRAFOS } from '../../data/params';

/**
 * Numbers for the transformer lab (docs/labs/tx.md). Every value is computed by src/engine/transformer.ts (cross-checked
 * in validation/check_tx.py) from the game's SEC presets (`TRAFOS`); tests/unit/tx-lab.test.ts pins them.
 */
export const KVAS = [500, 1000, 1500] as const;
export type Kva = (typeof KVAS)[number];
export const U_HV = 13.8, U_LV = 0.4;
export const td = (kva: number): TxData => txData(TRAFOS.find((t) => t.id === `T${kva}`)!, U_HV, U_LV);
export const ang = (z: C) => atan2Deg(z.im, z.re);
const T1 = td(1000);

/** Screen 1: rated currents, impedance, LV fault current with an infinite source; I_k against uk 3–8 %. */
export function s1(kva: number) {
  const d = td(kva);
  return { d, ik: ikInfinite(d.inLvA, d.uk), curve: Array.from({ length: 51 }, (_, i) => { const u = 3 + i * 0.1; return [u, ikInfinite(d.inLvA, u) / 1000] as [number, number]; }) };
}
export const C2 = T1.inLvA; // 1443.38 A
export const C3 = ikInfinite(T1.inLvA, T1.uk); // 24 056 A

/** Screen 2: regulation at load k, power factor pf (lagging or leading); exact and first-order curves against k. */
export function s2(kva: number, k: number, pf: number, lead: boolean) {
  const d = td(kva), r = regulation(d.ur, d.ux, k, pf, lead);
  const ks = Array.from({ length: 25 }, (_, i) => i * 0.05);
  return {
    d, r, u2: u2Held(1, d.ur, d.ux, k, pf, lead),
    exact: ks.map((x) => [x, regulation(d.ur, d.ux, x, pf, lead).exact * 100] as [number, number]),
    approx: ks.map((x) => [x, regulation(d.ur, d.ux, x, pf, lead).approx * 100] as [number, number]),
  };
}
export const C5 = regulation(T1.ur, T1.ux, 1, 0.85).exact * 100; // 3.990 %
export const C5W = {
  kz: T1.uk, // W-08: 6 %
  r: T1.ur * 0.85, // W-09: 0.765 %
  x: T1.ux * Math.sqrt(1 - 0.85 * 0.85), // W-09: 3.125 %
  first: regulation(T1.ur, T1.ux, 1, 0.85).approx * 100, // W-10: 3.890 %
  u1: (1 / u2Held(1, T1.ur, T1.ux, 1, 0.85) - 1) * 100, // W-11: 4.161 %
};

/** Screen 3: losses and efficiency at load k (kW, fraction); curves against k. */
export function s3(kva: number, k: number, pf: number) {
  const d = td(kva), l = losses(d.p0kW, d.pkkW, k), ks = Array.from({ length: 27 }, (_, i) => i * 0.05), kStar = kMaxEff(d.p0kW, d.pkkW);
  return {
    d, l, eta: efficiency(d.sKVA, d.p0kW, d.pkkW, k, pf), out: k * d.sKVA * pf, kStar,
    etaCurve: ks.filter((x) => x > 0).map((x) => [x, efficiency(d.sKVA, d.p0kW, d.pkkW, x, pf) * 100] as [number, number]),
    loadCurve: ks.map((x) => [x, losses(d.p0kW, d.pkkW, x).load] as [number, number]),
  };
}
export const C8 = losses(1.1, 9, 0.5).total; // 3.35 kW
export const C9 = kMaxEff(1.1, 9) * 1000; // 349.6 kVA

/** Screen 4: MV voltage u1 (kV) at the substation, tap position, load k at PF 0.85 lagging on the 1000 kVA unit. */
export const PF4 = 0.85;
export function s4(u1kV: number, pos: number, k: number) {
  const d = T1, e = lvNoLoadPu(u1kV / U_HV, tapPct(pos));
  const ks = Array.from({ length: 25 }, (_, i) => i * 0.05);
  return {
    noLoad: e * U_LV * 1000, onLoad: u2Held(e, d.ur, d.ux, k, PF4) * U_LV * 1000,
    curves: [1, 2, 3, 4, 5].map((p) => { const ep = lvNoLoadPu(u1kV / U_HV, tapPct(p)); return ks.map((x) => [x, u2Held(ep, d.ur, d.ux, x, PF4) * U_LV * 1000] as [number, number]); }),
  };
}
export const U1_LOW = 13.11; // kV, 5 % low
export const C11 = lvNoLoadPu(U1_LOW / U_HV, -2.5) * 400; // 389.74 V
export const C11W = { rev: lvNoLoadPu(U1_LOW / U_HV, 2.5) * 400, none: lvNoLoadPu(U1_LOW / U_HV, 0) * 400 };

/** Screen 5: HV and LV phase voltages (pu) and the MV line currents for an LV earth fault of ifA on phase a. */
export const N_DYN = dynTurns(U_HV, U_LV);
export function s5(g: Group, ifA: number) {
  const hv = phaseSet(1), lv = phaseSet(1, 'ABC', groupShift(g));
  const iLv: Three = [c(ifA), c(0), c(0)];
  const iHv = hvLineCurrents(iLv, N_DYN, g);
  return { hv, lv, shift: groupShift(g), iHv, i0Hv: abs({ re: iHv[0].re + iHv[1].re + iHv[2].re, im: iHv[0].im + iHv[1].im + iHv[2].im }) };
}
export const C14 = abs(hvLineCurrents([c(2000), c(0), c(0)], N_DYN, 'Dyn11')[0]); // 33.47 A
export const C14W = 2000 / 34.5; // 57.97 A

/** Screen 6: unit A 1000 kVA uk 6 % tap 3, Dyn11; unit B 1000 kVA tap posB, uk ukB (ur 0.9 %), group gB; load kVA at PF 0.85. */
export function s6(posB: number, ukB: number, gB: Group, loadKVA: number) {
  const zA = zOnBase(T1.ur, T1.ux, 1000, 1000), zB = zOnBase(T1.ur, Math.sqrt(ukB * ukB - T1.ur * T1.ur), 1000, 1000);
  const r = parallel(emf(1, 0, 30), emf(1, tapPct(posB), groupShift(gB)), zA, zB, loadKVA > 0 ? loadZ(loadKVA / 1000, PF4) : undefined);
  const In = T1.inLvA;
  return { r, ic: abs(r.ic) * In, iA: abs(r.iA) * In, iB: abs(r.iB) * In, iL: abs(r.iL) * In, loadA: abs(r.iA), loadB: abs(r.iB), In };
}
export const C16 = s6(4, 6, 'Dyn11', 0).ic; // 308.41 A
export const C16W = { one: C16 * 2, noRt3: (400 * (1 / 0.975 - 1)) / (2 * abs(T1.zkLv)), iec: (0.025 / (2 * 0.06)) * T1.inLvA };
export const C17 = s6(3, 6, 'Dyn1', 0).ic; // 12 028 A

/** C18: 500 kVA (uk 5 %) ‖ 1000 kVA (uk 6 %) carry 1200 kVA at PF 0.85: load on the 500 kVA unit (exact) and IEC eq. 59. */
export function share(totalKVA: number) {
  const a = td(500), zA = zOnBase(a.ur, a.ux, 500, 1000), zB = zOnBase(T1.ur, T1.ux, 1000, 1000);
  const r = parallel(emf(1, 0, 30), emf(1, 0, 30), zA, zB, loadZ(totalKVA / 1000, PF4));
  const iL = abs(r.iL);
  return { a: (abs(r.iA) / iL) * totalKVA, b: (abs(r.iB) / iL) * totalKVA, iec: shareIEC(totalKVA, 500, 5, 1000, 6) };
}
export const C18 = share(1200).a; // 450.08 kVA

/** Worked regulation steps (ur, ux, A, B, complete) for a preset at load k and power factor pf lagging. */
export function regSteps(kva: number, k: number, pf: number) {
  const d = td(kva), r = regulation(d.ur, d.ux, k, pf);
  return { d, sin: Math.sqrt(1 - pf * pf), a: r.a * 100, b: r.b * 100, exact: r.exact * 100 };
}
export { abs };
