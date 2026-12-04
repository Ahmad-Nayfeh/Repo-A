/**
 * MV cable checks for the `cable` lab (docs/labs/cable.md; research/20 §C6, research/11 §6, research/05 §3.4):
 * current-carrying capacity from a table times correction factors (given data, never IEC 60287 computed), voltage
 * drop on a radial feeder, and the adiabatic short-circuit withstand I²t = k²S² (IEC 60949).
 *
 * Conventions: currents in A, lengths in km, R and X in Ω/km per phase, voltages line-to-line in kV; percentages are
 * percent of the nominal line voltage. φ is the load angle, lagging positive.
 *
 * Pure and deterministic: arithmetic, Math.sqrt and dmath only (no implementation-approximated Math).
 */
import { log } from './math/dmath';
import { operateTime } from './protection';
import { SCC, SECTIONS, type Section, type Steps } from '../data/cables';

const SQ3 = Math.sqrt(3);

/** Factor at a tabulated point. Throws off the table: the lab offers tabulated points only (no interpolation). */
export function factorAt(t: Steps, x: number): number {
  for (const [a, f] of t) if (Math.abs(a - x) < 1e-9) return f;
  throw new Error(`no tabulated factor at ${x}`);
}

/** Installation conditions of a buried 3-core cable (SCC basis: 30 °C, 1.2 K·m/W, 0.8 m, one cable). */
export interface Laying { groundC: number; soil: number; depthM: number; cables: number; spacingM: number }
export const SCC_BASIS: Laying = { groundC: 30, soil: 1.2, depthM: 0.8, cables: 1, spacingM: 0.3 };

/** The four SCC factors for a section and laying (grouping 1 for a single cable). */
export function sccFactors(s: Section, l: Laying) {
  const ground = factorAt(SCC.ground, l.groundC);
  const depth = factorAt(SCC.depth, l.depthM);
  const soil = factorAt(s <= 150 ? SCC.soilSmall : SCC.soilLarge, l.soil);
  let group = 1;
  if (l.cables > 1) {
    const row = SCC.group[l.cables], j = SCC.spacings.findIndex((x) => Math.abs(x - l.spacingM) < 1e-9);
    if (!row || j < 0) throw new Error('grouping off the table');
    group = row[j]!;
  }
  return { ground, depth, soil, group, product: ground * depth * soil * group };
}

/** Derated rating Iz = I0 · kθ · kd · kρ · kg (A), from the SCC table and its own factors. */
export function ampacity(s: Section, l: Laying) {
  const base = SCC.amps[s], f = sccFactors(s, l);
  return { base, ...f, iz: base * f.product };
}

/** Line current of a three-phase load (A) for S in kVA at U in kV. */
export const lineCurrent = (sKVA: number, uKV: number) => sKVA / (SQ3 * uKV);

/**
 * Voltage drop along a radial feeder with the load at its end (receiving-end voltage at nominal).
 * approx: ΔU = √3·I·L·(R cosφ + X sinφ); exact: |Vs| − |Vr| per phase with Vs = Vr + I·(R + jX)·L, times √3.
 */
export function voltageDrop(iA: number, lenKm: number, r: number, x: number, pf: number, uKV: number) {
  const sn = Math.sqrt(Math.max(0, 1 - pf * pf));
  const approxV = SQ3 * iA * lenKm * (r * pf + x * sn);
  const vr = (uKV * 1000) / SQ3;
  const ire = iA * pf, iim = -iA * sn; // current lags the receiving-end voltage
  const re = vr + (ire * r - iim * x) * lenKm, im = (ire * x + iim * r) * lenKm;
  const exactV = SQ3 * (Math.sqrt(re * re + im * im) - vr);
  const u = uKV * 1000;
  return { approxV, exactV, approxPct: (approxV / u) * 100, exactPct: (exactV / u) * 100 };
}

/** Adiabatic constant k = K·√(ln((θf + β)/(θi + β))) (IEC 60949), A·√s/mm². */
export function kAdiabatic(K: number, beta: number, thetaI: number, thetaF: number): number {
  return K * Math.sqrt(log((thetaF + beta) / (thetaI + beta)));
}

/** Largest current (kA) a conductor of S mm² withstands for t s: I = k·S/√t. */
export const withstandKA = (k: number, s: number, t: number) => (k * s) / Math.sqrt(t) / 1000;
/** Smallest section (mm²) for a fault of I kA lasting t s: S = I·√t/k. */
export const minSection = (iKA: number, t: number, k: number) => (iKA * 1000 * Math.sqrt(t)) / k;
/** A 1-s rating scaled to t s (I²t constant): I_t = I_1s/√t. */
export const ratingAt = (i1sKA: number, t: number) => i1sKA / Math.sqrt(t);

/** Fault clearing time (s): IEC standard inverse relay (capped at M 20, as the game) plus the breaker. */
export function clearingTime(iA: number, pickupA: number, tms: number, breakerS: number): number {
  return operateTime('IEC_SI', iA, pickupA, tms) + breakerS;
}

/**
 * The screen check as the game makes it (sim.ts doTrip, review CABLE-I3): only the earth-fault current flows in the
 * metallic screens, and it lasts until the relay trips. On an earth fault both relay elements see about the same
 * current; the earth element (lower setting) is the faster one, so the time is the smaller of the two element times
 * plus the breaker. The screen's 1-s rating is scaled to that time by I²t (ratingAt).
 */
export interface Element { pickupA: number; tms: number }
export function screenCheck(ieA: number, i1sKA: number, phase: Element, earth: Element, breakerS: number) {
  const t = Math.min(clearingTime(ieA, phase.pickupA, phase.tms, breakerS), clearingTime(ieA, earth.pickupA, earth.tms, breakerS));
  const allowedKA = ratingAt(i1sKA, t);
  return { t, allowedKA, ok: ieA / 1000 <= allowedKA };
}

/** The three checks for each offered section, and the smallest section that passes all three. */
export interface Design { sKVA: number; uKV: number; pf: number; lenKm: number; laying: Laying; vdLimitPct: number; faultKA: number; tS: number; k: number }
export interface SizeRow { s: Section; iz: number; vdPct: number; minS: number; amp: boolean; vd: boolean; sc: boolean; ok: boolean }
export function sizeFeeder(d: Design, r: Record<Section, number>, x: Record<Section, number>): { iA: number; rows: SizeRow[]; pick: Section | null } {
  const iA = lineCurrent(d.sKVA, d.uKV), minS = minSection(d.faultKA, d.tS, d.k);
  const rows = SECTIONS.map((s) => {
    const iz = ampacity(s, d.laying).iz, vdPct = voltageDrop(iA, d.lenKm, r[s], x[s], d.pf, d.uKV).approxPct;
    const amp = iz >= iA, vd = vdPct <= d.vdLimitPct, sc = s >= minS;
    return { s, iz, vdPct, minS, amp, vd, sc, ok: amp && vd && sc };
  });
  return { iA, rows, pick: rows.find((q) => q.ok)?.s ?? null };
}
