/**
 * Rooftop PV on a low-voltage feeder for the `pv` lab (docs/labs/pv.md §11). Balanced three-phase, 60 Hz, one
 * equivalent phase: a stiff source E (line voltage at the LV busbar at no load) behind the transformer's LV-side
 * short-circuit impedance, then the feeder cable, then one end bus where every house is lumped.
 *
 * Conventions (spec §8, W-26):
 * - Powers are three-phase. At the end bus `p`, `q` are what the bus **draws** (load convention): houses importing give
 *   p > 0, net PV export gives p < 0. An inverter that **absorbs** inductive reactive power draws q > 0; one that
 *   **produces** it gives q < 0. Functions that speak of the inverter use `qAbs` (kvar absorbed, ≥ 0 or < 0 = produced),
 *   never leading/lagging.
 * - Voltages returned are line-to-line magnitudes (V); currents are line currents (A).
 *
 * Pure and deterministic: arithmetic and Math.sqrt only (no implementation-approximated Math; ESLint rule).
 */
import { c, sub, mul, div, abs, conj, scale, add, type C } from './math/complex';

const SQ3 = Math.sqrt(3);

/** The feeder: source line voltage at no load, transformer impedance (Ω, LV side, per phase), cable r, x (Ω/km), length. */
export interface Feeder { eLL: number; zt: C; r: number; x: number; lenKm: number }
export const cableZ = (f: Feeder): C => c(f.r * f.lenKm, f.x * f.lenKm);
export const totalZ = (f: Feeder): C => add(f.zt, cableZ(f));

export interface Flow {
  /** end-bus and busbar line voltages (V) */ vEnd: number; vBus: number;
  /** line current (A) */ i: number;
  /** I²R losses in transformer + cable, three phases (kW) */ lossKW: number;
  /** phasors of the end bus and busbar phase voltages (V) and the line current (A), for the profile */ vEndPh: C; vBusPh: C; iPh: C;
  iter: number; converged: boolean;
}

/**
 * Fixed-point sweep (spec §11): V_end = E − I·Z, I = conj(S/(3·V_end)), until |ΔV| < 1e-9 V. `pKW`, `qKvar` are drawn
 * by the end bus (see the conventions above). Returns converged = false (and NaN voltages) if the sweep fails.
 */
export function solveFeeder(f: Feeder, pKW: number, qKvar: number): Flow {
  const z = totalZ(f), e = c(f.eLL / SQ3), sPh = c((pKW * 1000) / 3, (qKvar * 1000) / 3);
  let v = e, it = 0, ok = false;
  for (; it < 500; it++) {
    const ip = conj(div(sPh, v));
    const vn = sub(e, mul(ip, z));
    const d = abs(sub(vn, v));
    v = vn;
    if (!Number.isFinite(d)) break;
    if (d < 1e-9) { ok = true; break; }
  }
  const iPh = conj(div(sPh, v));
  const vBusPh = sub(e, mul(iPh, f.zt));
  const ia = abs(iPh);
  if (!ok) return { vEnd: NaN, vBus: NaN, i: NaN, lossKW: NaN, vEndPh: v, vBusPh, iPh, iter: it, converged: false };
  return { vEnd: abs(v) * SQ3, vBus: abs(vBusPh) * SQ3, i: ia, lossKW: (3 * ia * ia * z.re) / 1000, vEndPh: v, vBusPh, iPh, iter: it, converged: true };
}

/** Line voltage at fraction s (0 = busbar, 1 = end) of the cable, for the voltage-profile plot. */
export function voltageAt(f: Feeder, fl: Flow, s: number): number {
  return abs(sub(fl.vBusPh, mul(fl.iPh, scale(cableZ(f), s)))) * SQ3;
}

/** PV export P (kW) at power factor pf with the inverter absorbing: the end bus draws −P and +P·tanφ. */
export const tanOf = (pf: number) => Math.sqrt(Math.max(0, 1 - pf * pf)) / pf;
export const solveExport = (f: Feeder, pvKW: number, pfAbs = 1, loadKW = 0, loadKvar = 0) => solveFeeder(f, loadKW - pvKW, loadKvar + pvKW * tanOf(pfAbs));

// ── approximate formulas (spec §4) ─────────────────────────────────────────────────────────────────────────────────
/** ΔU ≈ (P·R + Q·X)/U for a load (drop), P in kW, Q in kvar, R and X in Ω, U line voltage (V). Result in V. */
export const approxDrop = (pKW: number, qKvar: number, R: number, X: number, U = 400) => (pKW * 1000 * R + qKvar * 1000 * X) / U;
/** ΔU ≈ (P·R − Q·X)/U for an export P with the inverter absorbing Q (rise, V). */
export const approxRise = (pKW: number, qAbsKvar: number, R: number, X: number, U = 400) => (pKW * 1000 * R - qAbsKvar * 1000 * X) / U;
/** P_host ≈ ΔU_max·U/R (kW), PF 1. */
export const approxHost = (duMax: number, U: number, R: number) => (duMax * U) / R / 1000;
/** Line current I = P/(√3·U·PF) (A), P in kW. */
export const lineCurrent = (pKW: number, U: number, pf = 1) => (pKW * 1000) / (SQ3 * U * pf);

// ── hosting capacity (spec §3 screen 2, §11 V-06…V-11) ─────────────────────────────────────────────────────────────
/**
 * Largest PV export (kW, no load) before the end voltage first reaches `limitV`: an upward scan from 0 in `stepKW`
 * steps (first crossing, as spec V-10), then bisection to 1e-6 kW. 0 when the limit is already exceeded at no export.
 */
export function hostByVoltage(f: Feeder, limitV: number, pfAbs = 1, stepKW = 1, maxKW = 2000): number {
  const over = (p: number) => { const r = solveExport(f, p, pfAbs); return !r.converged || r.vEnd >= limitV; };
  if (over(0)) return 0;
  let a = 0, b = stepKW;
  while (!over(b)) { a = b; b += stepKW; if (b > maxKW) return NaN; }
  for (let k = 0; k < 80 && b - a > 1e-6; k++) { const m = (a + b) / 2; if (over(m)) b = m; else a = m; }
  return a;
}
/** Largest PV export (kW, no load) before the line current reaches `iMax` (A); bisection (current rises with P). */
export function hostByCurrent(f: Feeder, iMax: number, pfAbs = 1, maxKW = 2000): number {
  const over = (p: number) => { const r = solveExport(f, p, pfAbs); return !r.converged || r.i >= iMax; };
  let a = 0, b = maxKW;
  if (!over(b)) return NaN;
  for (let k = 0; k < 80 && b - a > 1e-6; k++) { const m = (a + b) / 2; if (over(m)) b = m; else a = m; }
  return a;
}
/** Feeder length (km) where the two limits meet, searched in [lo, hi] (voltage limit binds beyond it). */
export function crossingLength(mk: (lenKm: number) => Feeder, limitV: number, iMax: number, pfAbs = 1, lo = 0.05, hi = 1.5): { lenKm: number; pKW: number } {
  const g = (L: number) => hostByVoltage(mk(L), limitV, pfAbs) - hostByCurrent(mk(L), iMax, pfAbs);
  let a = lo, b = hi;
  if (g(a) < 0 || g(b) > 0) return { lenKm: NaN, pKW: NaN };
  for (let k = 0; k < 60 && b - a > 1e-9; k++) { const m = (a + b) / 2; if (g(m) > 0) a = m; else b = m; }
  return { lenKm: a, pKW: hostByCurrent(mk(a), iMax, pfAbs) };
}

// ── inverter reactive power: Q(V) characteristic (spec PV-E08, PV-E22) ─────────────────────────────────────────────
/** Four-point Q(V): produces qMax at or below v1, zero between v2 and v3, absorbs qMax at or above v4; linear between. */
export interface QvCurve { v1: number; v2: number; v3: number; v4: number; qMax: number }
/** kvar absorbed (> 0) or produced (< 0) at a voltage of vPu (per unit of the nominal voltage). */
export function qAbsAt(cv: QvCurve, vPu: number): number {
  if (vPu <= cv.v1) return -cv.qMax;
  if (vPu < cv.v2) return -cv.qMax * (cv.v2 - vPu) / (cv.v2 - cv.v1);
  if (vPu <= cv.v3) return 0;
  if (vPu < cv.v4) return cv.qMax * (vPu - cv.v3) / (cv.v4 - cv.v3);
  return cv.qMax;
}
/**
 * Steady operating point of an inverter on Q(V) at the end bus: the voltage V where the network's end voltage with
 * Q(V) absorbed equals V (bisection on V; the network voltage falls as absorption rises, so the root is unique).
 */
export function qvOperatingPoint(f: Feeder, pvKW: number, cv: QvCurve, uN = 400): { vEnd: number; qAbs: number; i: number; lossKW: number } {
  const net = (vPu: number) => { const q = qAbsAt(cv, vPu); const r = solveFeeder(f, -pvKW, q); return { r, q }; };
  let a = 0.8, b = 1.2;
  for (let k = 0; k < 200 && b - a > 1e-14; k++) {
    const m = (a + b) / 2;
    if (net(m).r.vEnd / uN > m) a = m; else b = m;
  }
  const { r, q } = net((a + b) / 2);
  return { vEnd: r.vEnd, qAbs: q, i: r.i, lossKW: r.lossKW };
}

// ── the transformer's day (spec §3 screen 3, V-15…V-17) ────────────────────────────────────────────────────────────
/** PV AC output (kW) = kWp × G/1000 × (1 − loss) (spec PV-E27: losses lumped; the lab passes 1 − 0.7353 from PVGIS). */
export const pvOutput = (kWp: number, gWm2: number, loss: number) => (kWp * gWm2 * (1 - loss)) / 1000;
export interface Day { pv: number[]; net: number[]; min: number; minHour: number; peak: number; peakHour: number; ramp: number; reverseHours: number[] }
/** Hourly net transformer power (kW) = load − PV; minimum, maximum, the ramp between them and the reverse-flow hours. */
export function transformerDay(loadKW: readonly number[], g: readonly number[], kWp: number, loss: number): Day {
  const pv = g.map((x) => pvOutput(kWp, x, loss));
  const net = loadKW.map((l, h) => l - (pv[h] ?? 0));
  let minHour = 0, peakHour = 0;
  net.forEach((v, h) => { if (v < net[minHour]!) minHour = h; if (v > net[peakHour]!) peakHour = h; });
  return { pv, net, min: net[minHour]!, minHour, peak: net[peakHour]!, peakHour, ramp: net[peakHour]! - net[minHour]!, reverseHours: net.flatMap((v, h) => (v < 0 ? [h] : [])) };
}
