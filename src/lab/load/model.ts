import { secOnan, steady, lossOfLifeHours, ambientAt, shapeAt, evKW, withEvKVA, simulateDay, SEC_RISE, type EvFleet, type DayRun } from '../../engine/loading';
import { ageingRate } from '../../engine/thermal';
import { exp2, pow } from '../../engine/math/dmath';
import { TRAFOS, LOAD_SHAPE_SUMMER, SUBSTATION_LOAD } from '../../data/params';
import { LD } from '../../data/constants';

/**
 * Numbers for the load lab (docs/labs/load.md). Every value comes from src/engine/loading.ts on top of the validated
 * IEC 60076-7 model (src/engine/thermal.ts, read-only), cross-checked in validation/check_load.py;
 * tests/unit/load-lab.test.ts pins them. The unit is the game's 500 kVA package substation (SEC presets).
 */
export const KVA = 500;
const T5 = TRAFOS.find((t) => t.id === 'T500')!;
export const PF = SUBSTATION_LOAD.powerFactor.value; // 0.85
export const [AMB_LO, AMB_HI] = [LD.riyadh.value[0], LD.riyadh.value[1]];
export const KIOSK = LD.kiosk.value;
export const EV_KWH = 10;
export const WIN = { now: [18 * 60, 180], managed: [23 * 60, 360] } as const;
export type Mode = keyof typeof WIN;

/** Thermal parameters: SEC 500 kVA, optionally in a kiosk (IEC eq. 11, Table 6 / 2). */
export const params = (kiosk: boolean) => secOnan(T5.p0kW, T5.pkkW, kiosk ? KIOSK : 0);
const P0 = params(false);

/** Screen 1: steady state against load K at ambient θa; curves of θh against K for three ambients. */
export function s1(K: number, thetaA: number, kiosk: boolean) {
  const p = params(kiosk), st = steady(p, K, thetaA);
  const ks = Array.from({ length: 31 }, (_, i) => i * 0.05);
  return { ...st, curves: [25, 35, 45].map((a) => ks.map((k) => [k, steady(p, k, a).thetaH] as [number, number])) };
}
export const C2 = steady(P0, 1, AMB_HI).thetaH; // 43.4 + 45 + 18 = 106.4 °C
export const C2W = { rated: 98, noGrad: AMB_HI + SEC_RISE.dThetaOr, addRated: 98 + AMB_HI, iecRef: 98 + (AMB_HI - 20) };

/** Screen 2: ageing rate V against θh for Kraft (the model) and thermally upgraded paper (for comparison). */
export function s2(thetaH: number) {
  const ts = Array.from({ length: 49 }, (_, i) => 80 + i);
  return { v: ageingRate(thetaH, 'kraft'), vUp: ageingRate(thetaH, 'upgraded'), kraft: ts.map((t) => [t, ageingRate(t, 'kraft')] as [number, number]), up: ts.map((t) => [t, ageingRate(t, 'upgraded')] as [number, number]) };
}
export const C4 = ageingRate(107, 'kraft'); // 2^(9/6) = 2.828
export const C4W = { lin: 1 + 9 / 6, ratio: 9 / 6, up: ageingRate(107, 'upgraded'), ten: exp2(9 / 10) };
export const C5 = lossOfLifeHours([[2, 110], [22, 92]]); // 2·4 + 22·0.5 = 19 h
export const C5W = { avg: 24 * ageingRate((2 * 110 + 22 * 92) / 24, 'kraft'), day: 24, peakOnly: 8 };

/** Day inputs: base load (pu of rating at the shape peak), EV fleet, ambient offset, kiosk. */
export interface DayIn { peak: number; n: number; kw: number; mode: Mode; dA: number; kiosk: boolean }
export const fleet = (n: number, kw: number, mode: Mode): EvFleet => ({ n, kw, kwh: EV_KWH, start: WIN[mode][0], span: WIN[mode][1] });
export const baseKVA = (m: number, peak: number) => shapeAt(m, LOAD_SHAPE_SUMMER.value) * peak * KVA;
export function day(d: DayIn): DayRun & { ev: number[] } {
  const f = fleet(d.n, d.kw, d.mode);
  const kAt = (m: number) => withEvKVA(baseKVA(m, d.peak), PF, evKW(Math.floor(m), f)) / KVA;
  const r = simulateDay(params(d.kiosk), kAt, (m) => ambientAt(m, AMB_LO, AMB_HI) + d.dA);
  return { ...r, ev: Array.from({ length: 1440 }, (_, m) => evKW(m, f)) };
}
/** Plot points every `step` minutes (hours on x). */
export const pts = (ys: number[], step = 10): [number, number][] => ys.filter((_, i) => i % step === 0 || i === ys.length - 1).map((y, j, a) => [j === a.length - 1 ? 24 : (j * step) / 60, y]);

export const DAY0: DayIn = { peak: 0.9, n: 0, kw: 7.4, mode: 'now', dA: 0, kiosk: true };
export const D0 = day(DAY0); // no EVs: maximum ≈ 98.9 °C near 16:40
export const C7 = day({ ...DAY0, dA: 5 }).lolMin / D0.lolMin; // 2^(5/6) = 1.782
export const C8 = withEvKVA(400, PF, 10 * 11); // 496.9 kVA
export const C8W = { arith: 400 + 110, slow: withEvKVA(400, PF, 10 * 7.4), kvaArith74: 400 + 74 };
const st = (K: number) => steady(P0, K, 40).thetaH;
export const C9 = ageingRate(st(1), 'kraft') / ageingRate(st(0.8), 'kraft'); // ≈ 7.1
export const C10 = { none: D0, now: day({ ...DAY0, n: 40 }), managed: day({ ...DAY0, n: 40, mode: 'managed' }) };
/** «افهم» worked steps: steady state hot-spot at K and θa (no kiosk). */
export function steps(K: number, thetaA: number) {
  const r = P0.R, oil = SEC_RISE.dThetaOr * pow((1 + K * K * r) / (1 + r), 0.8), grad = SEC_RISE.dThetaHr * pow(K, 1.6);
  const h = thetaA + oil + grad;
  return { r, ratio: (1 + K * K * r) / (1 + r), oil, grad, h, v: ageingRate(h, 'kraft') };
}
