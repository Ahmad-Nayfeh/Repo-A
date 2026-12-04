import { stepExact, steadyState, hotSpot, ageingRate, IEC_DISTRIBUTION_ONAN, type ThermalParams, type ThermalState } from './thermal';
import { sinCosDeg } from './math/dmath';

/**
 * Transformer loading under summer heat and EV charging (the `load` lab, docs/labs/load.md). Uses the validated
 * IEC 60076-7:2005 thermal model in thermal.ts read-only (tests/golden/thermal.test.ts); this file only builds its
 * inputs (SEC rating basis, a daily ambient and load profile, home EV charging) and runs it over a day.
 * Cross-checked by an independent Python implementation in validation/check_load.py.
 */

/** SEC 51-SDMS-04 rating basis (T12-01 §5.2.1, §5.2.9): top-oil rise 45 K, hot-spot 98 °C at 35 °C ⇒ Δθhr 18 K [D]. */
export const SEC_RISE = { dThetaOr: 45, dThetaHr: 18, designAmbient: 35 } as const;

/**
 * Thermal parameters of a SEC ONAN distribution unit: SEC rises, R = Pk/P0 from the SEC maximum losses, IEC Table 5
 * distribution ONAN exponents and time constants, Kraft paper. `extraTopOilK` is the enclosure correction Δ(Δθor)
 * of IEC 60076-7 eq. (11) (kiosk: Table 6 value divided by two).
 */
export function secOnan(p0kW: number, pkkW: number, extraTopOilK = 0): ThermalParams {
  return { ...IEC_DISTRIBUTION_ONAN, dThetaOr: SEC_RISE.dThetaOr + extraTopOilK, dThetaHr: SEC_RISE.dThetaHr, R: pkkW / p0kW };
}

/** Steady-state top-oil and hot-spot (°C) at load factor K and ambient θa. */
export function steady(p: ThermalParams, K: number, thetaA: number): { thetaO: number; thetaH: number; v: number } {
  const s = steadyState(p, K, thetaA), h = hotSpot(s);
  return { thetaO: s.thetaO, thetaH: h, v: ageingRate(h, p.paper) };
}

/** Loss of life (hours of normal life at the reference hot-spot) of piecewise-constant hot-spot levels [hours, θh]. */
export function lossOfLifeHours(levels: readonly (readonly [number, number])[], paper: ThermalParams['paper'] = 'kraft'): number {
  let l = 0;
  for (const [h, th] of levels) l += h * ageingRate(th, paper);
  return l;
}

/**
 * Daily air temperature (°C) at `minute` (0–1440): half-cosine rise from `lo` at `tMin` to `hi` at `tMax`, half-cosine
 * fall back to `lo` at the next `tMin`. The extremes are climate normals; the shape is an assumption.
 */
export function ambientAt(minute: number, lo: number, hi: number, tMin = 300, tMax = 900): number {
  const m = ((minute % 1440) + 1440) % 1440;
  const rise = tMax - tMin;
  if (m >= tMin && m < tMax) { const f = (m - tMin) / rise; return lo + ((hi - lo) * (1 - sinCosDeg(180 * f)[1])) / 2; }
  const f = (((m - tMax) % 1440) + 1440) % 1440 / (1440 - rise);
  return hi - ((hi - lo) * (1 - sinCosDeg(180 * f)[1])) / 2;
}

/** Hourly shape (value at hh:00, 24 values) interpolated linearly at `minute`. */
export function shapeAt(minute: number, shape: readonly number[]): number {
  const m = ((minute % 1440) + 1440) % 1440, h = Math.floor(m / 60), f = m / 60 - h;
  return shape[h]! * (1 - f) + shape[(h + 1) % 24]! * f;
}

/**
 * Home EV charging: `n` cars, each needing `kwh` a day at `kw`. Starts spread evenly over a window [start, start + span)
 * minutes (car i starts at start + i·span/n); each charges at full power until its energy is delivered.
 */
export interface EvFleet { n: number; kw: number; kwh: number; start: number; span: number }
/** Mean EV power (kW) over the minute [minute, minute + 1), wrapping at midnight. */
export function evKW(minute: number, f: EvFleet): number {
  if (f.n <= 0 || f.kw <= 0) return 0;
  const dur = (f.kwh / f.kw) * 60;
  let e = 0;
  for (let i = 0; i < f.n; i++) {
    const s = (f.start + (i * f.span) / f.n) % 1440;
    for (const off of [-1440, 0]) { // a charge that started late yesterday still runs after midnight
      const a = Math.max(minute, s + off), b = Math.min(minute + 1, s + off + dur);
      if (b > a) e += b - a;
    }
  }
  return f.kw * e;
}

/** Apparent power (kVA) of a base load `baseKVA` at power factor `pf` (lagging) plus `evKw` at unity power factor. */
export function withEvKVA(baseKVA: number, pf: number, evKw: number): number {
  const p = baseKVA * pf + evKw, q = baseKVA * Math.sqrt(Math.max(0, 1 - pf * pf));
  return Math.sqrt(p * p + q * q);
}

export interface DayRun { k: number[]; thetaA: number[]; thetaO: number[]; thetaH: number[]; maxH: number; atMin: number; lolMin: number; maxK: number }
/**
 * One periodic day at 1-min steps with the exact exponential update (thermal.ts `stepExact`): load factor `kAt` and
 * ambient `aAt` are taken at each minute's midpoint. Starts from the steady state at minute 0 and repeats the day
 * `warmDays` times before recording, so the result does not depend on the start (τo = 180 min).
 * lolMin: minutes of normal life used in the recorded day (1440 = one normal day).
 */
export function simulateDay(p: ThermalParams, kAt: (m: number) => number, aAt: (m: number) => number, warmDays = 2): DayRun {
  let s: ThermalState = steadyState(p, kAt(0.5), aAt(0.5));
  const out: DayRun = { k: [], thetaA: [], thetaO: [], thetaH: [], maxH: -Infinity, atMin: 0, lolMin: 0, maxK: 0 };
  for (let d = 0; d <= warmDays; d++) {
    const rec = d === warmDays;
    if (rec) s = { ...s, lossOfLifeMin: 0 };
    for (let m = 0; m < 1440; m++) {
      const K = kAt(m + 0.5), a = aAt(m + 0.5);
      s = stepExact(p, s, K, a, 1);
      if (!rec) continue;
      const h = hotSpot(s);
      out.k.push(K); out.thetaA.push(a); out.thetaO.push(s.thetaO); out.thetaH.push(h);
      if (h > out.maxH) { out.maxH = h; out.atMin = m + 1; }
      if (K > out.maxK) out.maxK = K;
    }
  }
  out.lolMin = s.lossOfLifeMin;
  return out;
}
