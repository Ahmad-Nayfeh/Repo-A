/**
 * Earthing at a 13.8 kV package substation for the `earth` lab (docs/labs/earth.md §11). Potentials only: earth
 * potential rise, the ground-surface potential of a hemisphere electrode in uniform soil, touch and step voltages as
 * potential differences, and the resistance of one driven rod (Dwight). Nothing here judges a voltage as tolerable:
 * the lab has no shock criterion until the owner decides (spec §0, O-1).
 *
 * Pure and deterministic: arithmetic, Math.sqrt and the deterministic log of ./math/dmath (no implementation-
 * approximated Math; ESLint rule).
 */
import { log } from './math/dmath';

const TWO_PI = 2 * Math.PI;

/** Earth potential rise (V) of an electrode of `rE` Ω carrying `iE` A into the soil. */
export const epr = (iE: number, rE: number): number => iE * rE;

/** Radius (m) of the hemisphere electrode with resistance `rE` in soil of resistivity `rho` (R = ρ/(2πr₀)). */
export const hemiRadius = (rho: number, rE: number): number => rho / (TWO_PI * rE);

/**
 * Ground-surface potential (V, against remote earth) at distance `r` (m) from the centre of a hemisphere electrode of
 * radius `r0` carrying `iE` A: ρ·I/(2πr) outside, the electrode's own potential (EPR) inside.
 */
export function surfaceV(rho: number, iE: number, r: number, r0: number): number {
  return (rho * iE) / (TWO_PI * Math.max(r, r0));
}

/** Touch voltage (V): hand on metal at EPR, feet `reach` m beyond the electrode's edge (U_T = EPR − V(r₀ + reach)). */
export function touchV(rho: number, iE: number, rE: number, reach = 1): number {
  const r0 = hemiRadius(rho, rE);
  return epr(iE, rE) - surfaceV(rho, iE, r0 + reach, r0);
}

/** Step voltage (V): feet at `r` and `r + span` m from the centre (U_S = V(r) − V(r + span)). */
export function stepV(rho: number, iE: number, rE: number, r: number, span = 1): number {
  const r0 = hemiRadius(rho, rE);
  return surfaceV(rho, iE, r, r0) - surfaceV(rho, iE, r + span, r0);
}

/** Dwight's resistance (Ω) of one driven rod of length `l` m and radius `a` m in uniform soil: ρ/(2πL)·(ln(4L/a) − 1). */
export function rodR(rho: number, l: number, a: number): number {
  return (rho / (TWO_PI * l)) * (log((4 * l) / a) - 1);
}

/** Wrong models of the spec §2 (shown as feedback, never as results). */
export const wrong = {
  /** W-06: a straight line from EPR at r₀ to 0 at `r1` m */
  linear: (eprV: number, r: number, r0: number, r1 = 20) => (r >= r1 ? 0 : (eprV * (r1 - Math.max(r, r0))) / (r1 - r0)),
  /** W-07: distance measured from the electrode's edge */
  edge: (rho: number, iE: number, r: number, r0: number) => (rho * iE) / (TWO_PI * (r - r0)),
  /** W-08: the full-space formula ρI/(4πr) */
  fullSpace: (rho: number, iE: number, r: number) => (rho * iE) / (2 * TWO_PI * r),
};
