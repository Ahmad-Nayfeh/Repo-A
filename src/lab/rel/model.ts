import { restorationPlan, planEvents, yearEvents, indices, totalCustomers, type Ring, type Timing, type Mode, type YearEvent, type Interruption } from '../../engine/reliability';
import { OPERATIONS, CABLE_3x300AL, SUBSTATION_LOAD, SYSTEM } from '../../data/params';

/**
 * Numbers for the reliability and FLISR lab (docs/labs/rel.md). Every value is computed by src/engine/reliability.ts
 * (cross-checked in validation/check_rel.py); tests/unit/rel-lab.test.ts pins them.
 *
 * The ring is illustrative (customers and loads are not SEC data): the game's layout (district.ts) with 7 RMUs, the
 * game's customers per substation (0.08 per kVA: 40 / 80 / 120), 3×300 Al feeders rated 300 A (KSA-02).
 */
export const RING: Ring = {
  rmus: [
    { id: 'A1', customers: 80, peakA: 45 }, { id: 'A2', customers: 120, peakA: 60 }, { id: 'A3', customers: 40, peakA: 30 }, { id: 'A4', customers: 80, peakA: 45 },
    { id: 'B3', customers: 80, peakA: 55 }, { id: 'B2', customers: 120, peakA: 60 }, { id: 'B1', customers: 80, peakA: 55 },
  ],
  nop: 3, ratingA: CABLE_3x300AL.ampacityA, midBreaker: null,
};
export const RING_MB: Ring = { ...RING, midBreaker: 2 };
export const NT = totalCustomers(RING);
/** Night load as a share of the peak (the game's summer load shape at night, ≈ 0.62 [A]). */
export const NIGHT = 0.62;
export const PF_LOAD = SUBSTATION_LOAD.powerFactor.value;
export const KV = SYSTEM.mvKV.value;

/**
 * Step times in minutes. Crew dispatch, a manual switching operation, reading an FPI and a remote breaker operation are
 * the game's own values (params.ts OPERATIONS, assumptions except the remote one). Driving times, the operator's
 * validation times and the automatic times are lab assumptions, chosen inside the public ranges: automatic FLISR
 * "typically less than one minute", operator-validated actions "five minutes or more" [OP-04].
 */
export const TIMES: Timing = {
  manual: { dispatch: OPERATIONS.crewDispatchMin.value, drive: 15, hop: 6, fpiRead: OPERATIONS.fpiReadMin.value, op: OPERATIONS.manualOpMin.value, remoteCb: OPERATIONS.remoteOpMin.value },
  remote: { review: 3, op: 2, check: 2 },
  auto: { locate: 0.25, op: 0.125, check: 0.125 },
  repair: 360,
};
export const MODES: Mode[] = ['manual', 'remote', 'auto'];

/** Screen 1: one fault on cable 2 (A2–A3), at night. */
export const S1_CABLE = 2;
export const s1Plan = (mode: Mode) => restorationPlan(RING, S1_CABLE, mode, TIMES, NIGHT);
export function s1(mode: Mode) {
  const p = s1Plan(mode);
  const ev = planEvents(RING, p, NIGHT, PF_LOAD, KV);
  return { p, ev, ix: indices(ev, NT) };
}

/** Screen 2: an illustrative year of six events on the ring (four cable faults on both feeders, one at the NOP cable, one transformer fuse). */
export const YEAR: YearEvent[] = [
  { kind: 'cable', cable: 2, level: NIGHT },
  { kind: 'cable', cable: 1, level: 1 },
  { kind: 'cable', cable: 6, level: NIGHT },
  { kind: 'cable', cable: 4, level: 1 },
  { kind: 'tx', rmu: 'B2', minutes: 240, level: 1 },
  { kind: 'cable', cable: 3, level: 1 },
];
export function year(mode: Mode, breaker: boolean) {
  const per = yearEvents(breaker ? RING_MB : RING, YEAR, mode, TIMES, PF_LOAD, KV);
  const all: Interruption[] = per.flat();
  return { per: per.map((ev) => indices(ev, NT)), ix: indices(all, NT) };
}

/** Screen 3: FLISR on cable `cable`, night or peak. */
export const flisr = (cable: number, level: number) => restorationPlan(RING, cable, 'auto', TIMES, level);

/** What the ring diagram shows at FLISR stage 0…5 (before, trip, locate, isolate, upstream, downstream). */
export interface RingView { off: string[]; open: string[]; flags: string[]; fault: number | null; dead: number[] }
export function ringState(ring: Ring, p: ReturnType<typeof restorationPlan> | null, cable: number | null, stage: number): RingView {
  const nopSw = `${ring.rmus[ring.nop]!.id}.R`;
  const open = new Set([nopSw]);
  let off = new Set<string>(), flags: string[] = [];
  if (p && stage >= 1) { off = new Set(p.interrupted); open.add(p.device); }
  if (p && stage >= 2) flags = p.flagged;
  if (p && stage >= 3) for (const s of p.isolate) open.add(s);
  if (p && stage >= 4 && p.upstream.length) { open.delete(p.device); for (const id of p.upstream) off.delete(id); }
  if (p && stage >= 5 && p.downstream.length) { if (p.shed) open.add(p.shed); open.delete(nopSw); for (const id of p.downstream) off.delete(id); }
  // a cable is live when one of its ends is live through a closed switch; the faulted cable is dead from the trip on
  const n = ring.rmus.length, dead: number[] = [];
  const liveNode = (k: number) => k < 0 || k >= n || !off.has(ring.rmus[k]!.id);
  for (let c = 0; c <= n; c++) {
    const lSw = c === 0 ? 'CB-A' : `${ring.rmus[c - 1]!.id}.R`, rSw = c === n ? 'CB-B' : `${ring.rmus[c]!.id}.L`;
    const live = (liveNode(c - 1) && !open.has(lSw)) || (liveNode(c) && !open.has(rSw));
    if (!live || (p && stage >= 1 && c === cable)) dead.push(c);
  }
  return { off: [...off], open: [...open], flags, fault: cable, dead };
}
