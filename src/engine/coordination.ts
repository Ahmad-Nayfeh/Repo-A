import { pow } from './math/dmath';
import { elementTime, type ElementSetting } from './protection';

/**
 * Coordination helpers for the labs (PLAN §4, D-033). Pure and deterministic. The game's own grading checks in
 * grading.ts are not changed (game rules are frozen for this build).
 *
 * Grading margin sweep (engineer review E9): "grade at the maximum through-fault" holds only for curves of the same
 * shape. Mixed shapes (e.g. EI downstream, SI upstream) can pass at the maximum and fail at mid currents, so the
 * margin is checked on a log-spaced sweep from 1.1·max(Is) to the maximum through-fault, and the worst point is
 * reported. Above 20·Is every inverse curve is flat (M_CAP, a vendor convention, research/27 PR.M_cap).
 */
export interface SweepPoint { iA: number; tDown: number; tUp: number; margin: number }
export interface SweepResult { worst: SweepPoint; points: SweepPoint[]; ok: boolean }

export function marginSweep(down: ElementSetting, up: ElementSetting, iMaxA: number, opts: { ctiS?: number; steps?: number; breakerS?: number } = {}): SweepResult {
  const cti = opts.ctiS ?? 0.3;
  const steps = Math.max(2, opts.steps ?? 80);
  const brk = opts.breakerS ?? 0;
  const i0 = 1.1 * Math.max(down.pickupA, up.pickupA);
  const points: SweepPoint[] = [];
  if (!(iMaxA > i0)) {
    const tDown = elementTime(down, iMaxA) + brk, tUp = elementTime(up, iMaxA);
    const p = { iA: iMaxA, tDown, tUp, margin: tUp - tDown };
    return { worst: p, points: [p], ok: p.margin >= cti - 1e-9 };
  }
  const r = iMaxA / i0;
  for (let k = 0; k < steps; k++) {
    const iA = k === steps - 1 ? iMaxA : i0 * pow(r, k / (steps - 1));
    const tDown = elementTime(down, iA) + brk, tUp = elementTime(up, iA);
    points.push({ iA, tDown, tUp, margin: tUp - tDown });
  }
  let worst = points[0]!;
  for (const p of points) if (p.margin < worst.margin) worst = p;
  return { worst, points, ok: worst.margin >= cti - 1e-9 };
}
