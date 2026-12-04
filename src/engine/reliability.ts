/**
 * Reliability indices and fault location, isolation and service restoration (FLISR) on an open ring
 * (docs/labs/rel.md; research/07 §1–§2, sources OP-01, OP-02, OP-03, OP-04, OP-06).
 *
 * Deterministic: arithmetic and Math.sqrt only (ESLint bans the implementation-approximated Math functions here).
 *
 * `customerMinutes` is the game's own CML/CI rule, moved here from `Simulation.cml` (sim.ts calls it unchanged, so the
 * pinned game baseline and the golden reliability tests still hold). The lab computes every index through it.
 */

/** An interruption interval [start, end] in any time unit (the game uses ms, the lab minutes). */
export type Interval = readonly [number, number];

/**
 * Customer-minutes lost and customers interrupted. An interval counts when it lasts at least `thr`; with `merge`
 * (Ofgem [OP-02 §2.27]) a restoration shorter than `thr` is ignored and the two intervals become one. `unit` divides
 * the customer × time product (the game passes one minute in ms). Same arithmetic, in the same order, as the game had.
 */
export function customerMinutes(groups: readonly { customers: number; intervals: readonly Interval[] }[], thr: number, merge: boolean, unit = 1): { cml: number; ci: number } {
  let cml = 0, ci = 0;
  for (const g of groups) {
    const merged: [number, number][] = [];
    for (const [a, b] of g.intervals) {
      const last = merged[merged.length - 1];
      if (merge && last && a - last[1] < thr) last[1] = b; // short restoration ignored [OP-02 §2.27]
      else merged.push([a, b]);
    }
    let interrupted = false;
    for (const [a, b] of merged) {
      const d = b - a;
      if (d >= thr) { cml += (g.customers * d) / unit; interrupted = true; }
    }
    if (interrupted) ci += g.customers;
  }
  return { cml, ci };
}

/** IEEE 1366: a sustained interruption lasts more than 5 min ([OP-01] slide 3; the game uses the same 5 min + ε). */
export const IEEE_SUSTAINED_MIN = 5;
/** Ofgem: an interruption counts from 3 min ([OP-02 §2.7], [OP-03]). */
export const OFGEM_MIN = 3;
const EPS = 1e-9;

/** One customer group off supply for `minutes`, with its average load in kW (for ENS). */
export interface Interruption { customers: number; minutes: number; kw?: number }

export interface Indices {
  /** sustained customer-minutes (Σ Ni·ri, ri > 5 min) */ cmi: number;
  /** sustained customer interruptions (Σ Ni) */ ci: number;
  /** momentary customer interruptions (0 < ri ≤ 5 min) */ mci: number;
  saidi: number; saifi: number; /** NaN when there is no sustained interruption */ caidi: number; maifi: number;
  /** energy not supplied, kWh, over every interruption (momentary included) */ ens: number;
  /** all customer-minutes, momentary included (not an IEEE index; shown to explain the threshold) */ cmiAll: number;
  /** Ofgem CI and CML (≥ 3 min), per the whole served base: CI per 100 customers, CML minutes per customer */
  ofgemCi: number; ofgemCml: number;
}

/**
 * IEEE 1366 indices over `served` customers (research/07 §1.1, [OP-01]): SAIDI = Σ Ni·ri / NT, SAIFI = Σ Ni / NT,
 * CAIDI = SAIDI / SAIFI, MAIFI = Σ momentary Ni / NT; ENS = Σ Pi·ri (kWh; a common index, not part of IEEE 1366).
 * The sustained/momentary split goes through `customerMinutes` with the game's threshold (5 min + ε).
 */
export function indices(events: readonly Interruption[], served: number): Indices {
  const groups = events.map((e) => ({ customers: e.customers, intervals: [[0, e.minutes]] as Interval[] }));
  const ie = customerMinutes(groups, IEEE_SUSTAINED_MIN + EPS, false);
  const of = customerMinutes(groups, OFGEM_MIN, true);
  let mci = 0, ens = 0, cmiAll = 0;
  for (const e of events) {
    if (e.minutes > 0 && e.minutes < IEEE_SUSTAINED_MIN + EPS) mci += e.customers;
    ens += ((e.kw ?? 0) * e.minutes) / 60;
    cmiAll += e.customers * e.minutes;
  }
  return {
    cmi: ie.cml, ci: ie.ci, mci, saidi: ie.cml / served, saifi: ie.ci / served, caidi: ie.ci > 0 ? ie.cml / ie.ci : NaN, maifi: mci / served,
    ens, cmiAll, ofgemCi: (of.ci * 100) / served, ofgemCml: of.cml / served,
  };
}

// ── the open ring ─────────────────────────────────────────────────────────────────────────────────────────────────

/** One RMU (with its package substation): customers and its load current at 13.8 kV at the peak. */
export interface RmuSpec { id: string; customers: number; peakA: number }
/**
 * An open ring between grid station A (left) and grid station B (right), as in the game (district.ts): RMUs in order
 * from A to B; cable c joins RMU c−1 to RMU c (cable 0 starts at A's feeder breaker, cable n ends at B's). The normally
 * open point (NOP) is RMU `nop`'s right-hand switch, so feeder A supplies RMUs 0…nop and feeder B the rest.
 * `midBreaker` (optional) puts a protected, fault-breaking ring switch after that many RMUs on each feeder, counted
 * from the grid station; `ratingA` is the feeder cable's rating.
 */
export interface Ring { rmus: RmuSpec[]; nop: number; ratingA: number; midBreaker?: number | null }

export type Mode = 'manual' | 'remote' | 'auto';
/** Restoration step times in minutes (docs/labs/rel.md §0; assumptions except the FLISR and validated-action ranges). */
export interface Timing {
  manual: { dispatch: number; drive: number; hop: number; fpiRead: number; op: number; remoteCb: number };
  remote: { review: number; op: number; check: number };
  auto: { locate: number; op: number; check: number };
  /** minutes from the fault until the faulted cable is repaired (customers left off wait for it) */ repair: number;
}

export type Actor = 'protection' | 'crew' | 'control' | 'auto';
export type Action = 'trip' | 'read' | 'located' | 'open' | 'reclose' | 'check' | 'closeNop' | 'repair';
export interface Step { t: number; actor: Actor; action: Action; site: string; /** RMUs back on supply at this step */ restores: string[]; flagged?: boolean }

export interface Plan {
  /** the device that tripped: 'CB-A', 'CB-B' or the mid breaker, named by its RMU switch, e.g. 'A2.R' */ device: string;
  feeder: 'A' | 'B';
  /** RMU ids that lost supply, in order from the tripping device */ interrupted: string[];
  /** RMU ids whose FPI flagged (fault current passed through them) */ flagged: string[];
  /** switches opened to isolate the faulted cable: `${rmu}.L` or `${rmu}.R` */ isolate: string[];
  /** RMUs restored from the tripping device (upstream of the fault) */ upstream: string[];
  /** RMUs restored through the NOP (downstream) and RMUs left off because the other feeder cannot carry them */
  downstream: string[]; leftOff: string[];
  /** extra switch opened to leave the RMUs that do not fit off */ shed: string | null;
  /** other feeder's current before and after the transfer, and the transfer it would need for every downstream RMU */
  otherBefore: number; otherAfter: number; otherIfAll: number;
  steps: Step[];
  /** minutes each interrupted RMU was off */ off: Record<string, number>;
}

/**
 * The fault-isolation and restoration plan for a cable fault, by mode (research/07 §2.1 [OP-06 §12–13], §2.2 [OP-04]):
 * the tripping device opens; the fault is located from the FPIs (flagged up to the fault, not after it); the cable is
 * isolated by opening the switches at both its ends; the healthy part before it is restored by reclosing the tripping
 * device; the part after it through the NOP, after a capacity check on the other feeder; RMUs that would overload it
 * stay off (one more switch is opened) until the repair. `level` scales every load (1 = peak).
 */
export function restorationPlan(ring: Ring, cable: number, mode: Mode, tm: Timing, level = 1): Plan {
  const n = ring.rmus.length;
  if (!(cable >= 0 && cable <= n && Number.isInteger(cable))) throw new Error(`cable ${cable} not on the ring`);
  // Normalise so the fault is on the feeder that energises it, seen from its own grid station (index 0 = first RMU).
  const onA = cable <= ring.nop;
  const rm = onA ? ring.rmus.slice() : ring.rmus.slice().reverse();
  const nop = onA ? ring.nop : n - 2 - ring.nop; // last RMU of this feeder
  const f = onA ? cable : n - cable; // fault cable index in this view: 0 … nop + 1 (nop + 1 ends at the open NOP)
  const nopSite = onA ? nop : nop + 1; // index of the RMU that holds the NOP switch
  const side = (k: number, s: 'L' | 'R') => `${rm[k]!.id}.${onA ? s : s === 'L' ? 'R' : 'L'}`; // switch name, physical side
  const amps = (k: number) => rm[k]!.peakA * level;
  const other = (onA ? ring.rmus.slice(ring.nop + 1) : ring.rmus.slice(0, ring.nop + 1)).reduce((a, r) => a + r.peakA * level, 0);
  const mb = ring.midBreaker ?? null;
  const s = mb !== null && mb >= 1 && mb <= nop && mb <= f ? mb : 0; // first RMU behind the tripping device
  const feeder = onA ? 'A' : 'B';
  const device = s === 0 ? `CB-${feeder}` : side(s - 1, 'R');
  const ids = (a: number, b: number) => rm.slice(a, b + 1).map((r) => r.id);
  const interrupted = ids(s, nop);
  const flagged = ids(s, f - 1);
  const isolate = [...(f - 1 >= s ? [side(f - 1, 'R')] : []), ...(f <= nop ? [side(f, 'L')] : [])];
  const upstream = ids(s, f - 1);
  // capacity check: the smallest j ≥ f such that the other feeder can carry RMUs j … nop
  let j = f;
  let need = 0;
  for (let k = f; k <= nop; k++) need += amps(k);
  const otherIfAll = other + need;
  while (j <= nop && other + need > ring.ratingA + 1e-9) { need -= amps(j); j++; }
  const downstream = f <= nop ? ids(j, nop) : [];
  const leftOff = f <= nop ? ids(f, j - 1) : [];
  const shed = f <= nop && j > f && j <= nop ? side(j, 'L') : null;
  const otherAfter = other + (downstream.length ? need : 0);

  const steps: Step[] = [{ t: 0, actor: 'protection', action: 'trip', site: device, restores: [] }];
  const off: Record<string, number> = {};
  const restore = (t: number, actor: Actor, action: Action, site: string, who: string[]) => {
    steps.push({ t, actor, action, site, restores: who });
    for (const id of who) off[id] = t;
  };
  const located = `C${cable}`;
  const nopName = `${ring.rmus[ring.nop]!.id}.R`;
  if (mode === 'manual') {
    const m = tm.manual;
    let t = m.dispatch + m.drive, at = s;
    // the crew reads the FPIs from the tripping device onwards until the first one that has not flagged
    for (let k = s; k <= Math.min(f, nop); k++) {
      if (k > s) { t += m.hop; at = k; }
      t += m.fpiRead;
      steps.push({ t, actor: 'crew', action: 'read', site: rm[k]!.id, restores: [], flagged: k < f });
    }
    steps.push({ t, actor: 'crew', action: 'located', site: located, restores: [] });
    if (f <= nop) { t += m.op; steps.push({ t, actor: 'crew', action: 'open', site: side(f, 'L'), restores: [] }); }
    if (f - 1 >= s) {
      if (at !== f - 1) { t += m.hop * Math.abs(at - (f - 1)); at = f - 1; }
      t += m.op; steps.push({ t, actor: 'crew', action: 'open', site: side(f - 1, 'R'), restores: [] });
      t += m.remoteCb; restore(t, 'control', 'reclose', device, upstream);
    }
    if (downstream.length) {
      steps.push({ t, actor: 'control', action: 'check', site: `CB-${onA ? 'B' : 'A'}`, restores: [] });
      if (shed) { t += m.hop * Math.abs(at - j); at = j; t += m.op; steps.push({ t, actor: 'crew', action: 'open', site: shed, restores: [] }); }
      t += m.hop * Math.abs(at - nopSite); at = nopSite;
      t += m.op; restore(t, 'crew', 'closeNop', nopName, downstream);
    }
  } else {
    const r = mode === 'remote' ? tm.remote : tm.auto;
    const who: Actor = mode === 'remote' ? 'control' : 'auto';
    let t = mode === 'remote' ? tm.remote.review : tm.auto.locate;
    steps.push({ t, actor: who, action: 'located', site: located, restores: [] });
    if (f <= nop) { t += r.op; steps.push({ t, actor: who, action: 'open', site: side(f, 'L'), restores: [] }); }
    if (f - 1 >= s) {
      t += r.op; steps.push({ t, actor: who, action: 'open', site: side(f - 1, 'R'), restores: [] });
      t += r.op; restore(t, who, 'reclose', device, upstream);
    }
    if (downstream.length) {
      t += r.check; steps.push({ t, actor: who, action: 'check', site: `CB-${onA ? 'B' : 'A'}`, restores: [] });
      if (shed) { t += r.op; steps.push({ t, actor: who, action: 'open', site: shed, restores: [] }); }
      t += r.op; restore(t, who, 'closeNop', nopName, downstream);
    }
  }
  if (leftOff.length) restore(tm.repair, 'crew', 'repair', `C${cable}`, leftOff);
  steps.sort((a, b) => a.t - b.t);
  return { device, feeder, interrupted, flagged, isolate, upstream, downstream, leftOff, shed, otherBefore: other, otherAfter, otherIfAll, steps, off };
}

/** Active power of a three-phase load of `amps` at `kv` and power factor `pf`, in kW. */
export const kwOf = (amps: number, pf = 0.85, kv = 13.8) => Math.sqrt(3) * kv * amps * pf;

/** The interruptions of one plan, per RMU (customers, minutes off, average kW at 13.8 kV and PF `pf`). */
export function planEvents(ring: Ring, p: Plan, level = 1, pf = 0.85, kv = 13.8): Interruption[] {
  return p.interrupted.map((id) => {
    const r = ring.rmus.find((x) => x.id === id)!;
    return { customers: r.customers, minutes: p.off[id]!, kw: kwOf(r.peakA * level, pf, kv) };
  });
}

/** A year of events on the ring: cable faults by mode, plus faults that only one substation's fuse clears. */
export type YearEvent = { kind: 'cable'; cable: number; level: number } | { kind: 'tx'; rmu: string; minutes: number; level: number };
export function yearEvents(ring: Ring, year: readonly YearEvent[], mode: Mode, tm: Timing, pf = 0.85, kv = 13.8): Interruption[][] {
  return year.map((e) => {
    if (e.kind === 'cable') return planEvents(ring, restorationPlan(ring, e.cable, mode, tm, e.level), e.level, pf, kv);
    const r = ring.rmus.find((x) => x.id === e.rmu)!;
    return [{ customers: r.customers, minutes: e.minutes, kw: kwOf(r.peakA * e.level, pf, kv) }];
  });
}
export const totalCustomers = (ring: Ring) => ring.rmus.reduce((a, r) => a + r.customers, 0);
