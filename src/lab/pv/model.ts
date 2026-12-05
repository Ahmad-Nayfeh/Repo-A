import { txData, tapPct, lvNoLoadPu } from '../../engine/transformer';
import { solveFeeder, solveExport, hostByVoltage, hostByCurrent, crossingLength, qvOperatingPoint, transformerDay, approxRise, approxDrop, approxHost, lineCurrent, tanOf, type Feeder, type QvCurve } from '../../engine/pv';
import { TRAFOS } from '../../data/params';
import { PF, PV } from '../../data/constants';

/**
 * Numbers for the rooftop PV lab (docs/labs/pv.md). Every value is computed by src/engine/pv.ts (cross-checked in
 * validation/check_pv.py) from the game's SEC 500 kVA unit (`TRAFOS`, as the `tx` lab) and the SEC DPS 4×300 Al LV
 * cable (PF.lvR, PV.lvX, PV.lvAmp); tests/unit/pv-lab.test.ts pins them.
 */
export const TX = txData(TRAFOS.find((t) => t.id === 'T500')!, 13.8, 0.4);
export const R_KM = PF.lvR.value, X_KM = PV.lvX.value, I_MAX = PV.lvAmp.value;
export const U_N = 400, LIMIT = PV.band.value[1], LOW = PV.band.value[0];
/** No-load busbar voltage: tap 3 (400 V) or tap 4 (400/0.975 = 410.26 V; tx lab screen 4). */
export const busV = (tap: 3 | 4) => lvNoLoadPu(1, tapPct(tap)) * U_N;
export const feeder = (lenKm: number, eLL = U_N, withTx = true): Feeder => ({ eLL, zt: withTx ? TX.zkLv : { re: 0, im: 0 }, r: R_KM, x: X_KM, lenKm });
export const RT = TX.zkLv.re, XT = TX.zkLv.im;
export const TAN95 = tanOf(0.95);
export const SQ3 = Math.sqrt(3);

// ── screen 1: drop and rise ────────────────────────────────────────────────────────────────────────────────────
/** House load (kW at PF 0.95 lagging) and PV (kW at unity) at the end of a feeder of lenKm. */
export function s1(lenKm: number, loadKW: number, pvKW: number) {
  const f = feeder(lenKm), qL = loadKW * TAN95, net = loadKW - pvKW;
  const fl = solveFeeder(f, net, qL);
  const rC = R_KM * lenKm, xC = X_KM * lenKm;
  return { f, fl, net, q: qL, pr: (net * 1000 * rC) / U_N, qx: (qL * 1000 * xC) / U_N, loading: fl.i / I_MAX };
}
/** C2: 0.4 km, 120 kW export, PF 1, cable only. */
export const C2 = { r: R_KM * 0.4, x: X_KM * 0.4, key: approxRise(120, 0, R_KM * 0.4, 0) };
export const C2W = {
  w02: (120000 * C2.r) / 230, // 27.13 V
  w03: lineCurrent(120, U_N) * C2.r, // 9.007 V
  w04: Math.hypot(C2.r, C2.x) * lineCurrent(120, U_N) * SQ3, // 19.68 V
};
/** C3: 120 kW load at 0.95 lagging vs 120 kW export at PF 1 on the same cable. */
export const C3 = { drop: approxDrop(120, 120 * TAN95, C2.r, C2.x), rise: C2.key };

// ── screen 2: hosting capacity ─────────────────────────────────────────────────────────────────────────────────
export const hostV = (lenKm: number, tap: 3 | 4 = 3, pf = 1) => hostByVoltage(feeder(lenKm, busV(tap)), LIMIT, pf);
export const hostI = (lenKm: number, tap: 3 | 4 = 3, pf = 1) => hostByCurrent(feeder(lenKm, busV(tap)), I_MAX, pf);
/** Approximate hosting (PF 1): P ≈ ΔU·U/(R_T + r·L) with ΔU from the no-load busbar to 420 V. */
export const hostApprox = (lenKm: number, tap: 3 | 4 = 3) => approxHost(LIMIT - busV(tap), U_N, RT + R_KM * lenKm);
export const C5 = hostApprox(0.6); // 98.76 kW
export const C5W = {
  w07: approxHost(20, U_N, R_KM * 0.6), // cable only, 102.56 kW (accepted with a note)
  w08: approxHost(40, U_N, RT + R_KM * 0.6), // 110 % as the limit, 197.51 kW
  w06: (SQ3 * U_N * I_MAX) / 1000, // thermal 214.77 kW
};
export const crossing = (tap: 3 | 4 = 3, pf = 1) => crossingLength((L) => feeder(L, busV(tap)), LIMIT, I_MAX, pf);
export const LENS = Array.from({ length: 19 }, (_, k) => Math.round((0.1 + k * 0.05) * 100) / 100);

// ── screen 3: the transformer's day ────────────────────────────────────────────────────────────────────────────
export type Month = 'mar' | 'jun' | 'dec';
export const LOAD = PV.load.value;
export const G = PV.pvgis.value;
export const LOSS = 1 - PV.derate.value;
export const day = (kWp: number, m: Month = 'mar') => transformerDay(LOAD, G[m], kWp, LOSS);
export const C8 = day(300).net[12]!; // −61.34 kW (factor 0.7353, review PV-I2)
export const C8W = { w12: 160 - (300 * 1003.42) / 1000, w13: 160 - 300, w14: 160 + (300 * 1003.42 * PV.derate.value) / 1000, w15: 160 - (300 * 1003.42 * 0.86) / 1000, sign: -C8 };

// ── screen 4: inverter reactive power ──────────────────────────────────────────────────────────────────────────
export const S4 = { lenKm: 0.6, pvKW: 120 };
export const SEC_QV: QvCurve = { ...PV.qv.value, qMax: PV.qv.value.qMax * S4.pvKW };
/** IEEE 1547 Category B with S rated = 120 kVA (assumed, spec V-23). */
export const IEEE_QV: QvCurve = { ...PV.ieee.value, qMax: PV.ieee.value.qMax * S4.pvKW };
export type Mode = 'pf1' | 'pf95' | 'qvSec' | 'qvIeee';
export const MODES: Mode[] = ['pf1', 'pf95', 'qvSec', 'qvIeee'];
export function s4(mode: Mode) {
  const f = feeder(S4.lenKm);
  if (mode === 'pf1' || mode === 'pf95') {
    const pf = mode === 'pf1' ? 1 : 0.95, r = solveExport(f, S4.pvKW, pf);
    return { vEnd: r.vEnd, qAbs: S4.pvKW * tanOf(pf), i: r.i, lossKW: r.lossKW, vBus: r.vBus };
  }
  const o = qvOperatingPoint(f, S4.pvKW, mode === 'qvSec' ? SEC_QV : IEEE_QV, U_N);
  return { ...o, vBus: solveFeeder(f, -S4.pvKW, o.qAbs).vBus };
}
export const C12 = lineCurrent(120, 415, 0.95); // 175.73 A
export const C12W = { w17: lineCurrent(120, 415), w18: lineCurrent(120, 415) * 0.95, w19: (120000 / (415 * 0.95)) };
/** Approximate rise at 0.6 km, 120 kW, transformer included: PF 1 and PF 0.95 absorbing (spec V-19). */
export const approx4 = (pf: number) => approxRise(S4.pvKW, S4.pvKW * tanOf(pf), RT + R_KM * S4.lenKm, XT + X_KM * S4.lenKm);

// ── «افهم» ─────────────────────────────────────────────────────────────────────────────────────────────────────
export const C14 = { key: R_KM / X_KM, w21: X_KM / R_KM, w22: 1 };
/** Worked examples (spec §4): E1 0.3 km 80 kW; E2 0.5 km 100 kW at 0.95 absorbing; E3 hosting at 0.4 km. */
export function rise(lenKm: number, pKW: number, pf: number) {
  const R = RT + R_KM * lenKm, X = XT + X_KM * lenKm, q = pKW * tanOf(pf);
  const exact = solveExport(feeder(lenKm), pKW, pf).vEnd - U_N;
  return { R, X, q, pr: (pKW * 1000 * R) / U_N, qx: (q * 1000 * X) / U_N, approx: approxRise(pKW, q, R, X), exact };
}
export const E1 = rise(0.3, 80, 1);
export const E2 = rise(0.5, 100, 0.95);
export const E2PF1 = rise(0.5, 100, 1);
export const E3 = { R: RT + R_KM * 0.4, approx: hostApprox(0.4), exact: hostV(0.4) };
export { lineCurrent, approxRise, approxHost, tanOf };
