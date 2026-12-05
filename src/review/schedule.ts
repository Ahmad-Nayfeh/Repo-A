/**
 * Spaced, mixed review and skip tests (EXPANSION §2 item 10, research/X3 §2; decision D-067). Pure and deterministic:
 * the caller passes the clock, the learner's evidence and which labs are open, so every rule is unit-tested without
 * storage or a browser (tests/unit/review.test.ts).
 *
 * Scheduling works on the skill records the labs already keep (`gs.skills.<id>` = { streak, ok, n, updatedAt },
 * src/lab/kit/evidence.ts): `streak` is the run of first-attempt successes and `updatedAt` the time of the last first
 * attempt. The record already says when the skill was last answered and whether that answer was right, so the review
 * needs no stored state of its own and no migration.
 */
import { GENS, type Gen } from './bank';

export const DAY_MS = 86_400_000;

/**
 * Days until a skill is due again, by its current first-attempt streak (index = streak, the last entry repeats):
 * a wrong answer (streak 0) or a first right answer brings it back the next day; then 3, 7, 21 and 60 days.
 * Expanding gaps after Cepeda et al. 2008 (X3-29: the best gap is about 20–40 % of a one-week retention interval and
 * 5–10 % of a one-year one; X3 §2 proposes roughly 1 d → 3–4 d → 2 wk → 2 mo).
 */
export const LADDER_DAYS = [1, 1, 3, 7, 21, 60] as const;
/** Items in one review: at most 5; padded up to 3 when fewer are due (so a review can still mix labs). */
export const REVIEW_MAX = 5;
export const REVIEW_MIN = 3;
/** Items in a skip test, and how many must be right on the first attempt to pass (all of them). */
export const SKIP_N = 3;
/** Minutes shown as the time cost (X3 §2: show the time cost of a review); about 2 min an item, 3–10 min. */
export const minutesFor = (n: number) => Math.min(10, Math.max(3, 2 * n));

export interface SkillRec { streak: number; n: number; updatedAt: number }

export const intervalDays = (streak: number) => LADDER_DAYS[Math.min(Math.max(0, Math.floor(streak)), LADDER_DAYS.length - 1)]!;

/** Calendar day number in the learner's time zone (`offsetMin` = minutes east of UTC, i.e. −getTimezoneOffset()). */
export const dayIndex = (ms: number, offsetMin = 0) => Math.floor((ms + offsetMin * 60_000) / DAY_MS);

/** Day on which the skill is due, or null if it was never tried (nothing to review yet). */
export function dueDay(e: SkillRec, offsetMin = 0): number | null {
  if (!(e.n > 0) || !(e.updatedAt > 0)) return null;
  return dayIndex(e.updatedAt, offsetMin) + intervalDays(e.streak);
}

export interface Ctx {
  now: number;
  /** minutes east of UTC */
  offsetMin?: number;
  /** a lab contributes only when it is open (released `ready: true`, or the developer flag) */
  open: (lab: string) => boolean;
  ev: (skill: string) => SkillRec;
}

/** One reviewable skill: its lab, its generators and how many days it is overdue (negative: due later). */
export interface Cand { skill: string; lab: string; gens: string[]; overdue: number; /** answered today already */ today: boolean }

/** Skills that have a seeded generator in an open lab, with their generators (in bank order). */
export function reviewable(open: (lab: string) => boolean, gens: readonly Gen[] = GENS): Map<string, { lab: string; gens: string[] }> {
  const m = new Map<string, { lab: string; gens: string[] }>();
  for (const g of gens) {
    if (!open(g.lab)) continue;
    const e = m.get(g.skill);
    if (e) e.gens.push(g.id); else m.set(g.skill, { lab: g.lab, gens: [g.id] });
  }
  return m;
}

/** Started skills of open labs with a generator, most overdue first (ties: bank order). */
export function candidates(c: Ctx, gens: readonly Gen[] = GENS): Cand[] {
  const today = dayIndex(c.now, c.offsetMin);
  const out: Cand[] = [];
  for (const [skill, v] of reviewable(c.open, gens)) {
    const e = c.ev(skill);
    const d = dueDay(e, c.offsetMin);
    if (d === null) continue;
    out.push({ skill, lab: v.lab, gens: v.gens, overdue: today - d, today: dayIndex(e.updatedAt, c.offsetMin) === today });
  }
  return out.map((x, i) => ({ x, i })).sort((a, b) => b.x.overdue - a.x.overdue || a.i - b.i).map((a) => a.x);
}

/** Skills due today or earlier. */
export const dueNow = (c: Ctx, gens: readonly Gen[] = GENS) => candidates(c, gens).filter((x) => x.overdue >= 0);

/**
 * Order items so that no two neighbours come from the same lab whenever that is possible (interleaving, X3-30/31).
 * Greedy: at each place take the first item (in the given priority order) of the lab with the most items left among
 * the labs other than the previous one. This always succeeds when no lab holds more than ceil(n/2) items; otherwise
 * the surplus of that lab comes last. Order inside a lab is kept.
 */
export function interleave<T extends { lab: string }>(xs: readonly T[]): T[] {
  const left = [...xs];
  const out: T[] = [];
  while (left.length) {
    const prev = out.at(-1)?.lab;
    const count = new Map<string, number>();
    for (const x of left) count.set(x.lab, (count.get(x.lab) ?? 0) + 1);
    let best = -1;
    for (let i = 0; i < left.length; i++) {
      const l = left[i]!.lab;
      if (l === prev) continue;
      if (best < 0 || count.get(l)! > count.get(left[best]!.lab)!) best = i;
    }
    if (best < 0) best = 0;
    out.push(left.splice(best, 1)[0]!);
  }
  return out;
}

/** Round-robin across labs (labs in order of their first item) so a short selection spans as many labs as it can. */
function spread<T extends { lab: string }>(xs: readonly T[], n: number): T[] {
  const by = new Map<string, T[]>();
  for (const x of xs) { const a = by.get(x.lab); if (a) a.push(x); else by.set(x.lab, [x]); }
  const out: T[] = [];
  for (let k = 0; out.length < n; k++) {
    let any = false;
    for (const a of by.values()) { if (a[k]) { any = true; if (out.length < n) out.push(a[k]!); } }
    if (!any) break;
  }
  return out;
}

/** 32-bit mix of a seed and a string (FNV-1a over the string, then a splitmix finaliser). */
export function mix(seed: number, s: string): number {
  let h = (0x811c9dc5 ^ (seed >>> 0)) >>> 0;
  for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 0x01000193) >>> 0; }
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export interface Pick { gen: string; lab: string; skill: string; seed: number; due: boolean }

const toPick = (c: Cand, base: number, salt: string, due: boolean): Pick => {
  const seed = mix(base, `${salt}|${c.skill}`);
  return { gen: c.gens[seed % c.gens.length]!, lab: c.lab, skill: c.skill, seed, due };
};

/**
 * Today's review: the due skills (most overdue first, spread over labs, at most REVIEW_MAX), padded to REVIEW_MIN with
 * the started skills due soonest (not those answered today), other labs first; then interleaved. One item per skill. Seeds depend on the learner's
 * seed, the skill and the day: the same items all day (reloading cannot fish for easier numbers), new numbers on
 * another day. Empty when nothing is due: the inbox shows no card then (never nag).
 */
export function planReview(c: Ctx, base: number, gens: readonly Gen[] = GENS): Pick[] {
  const all = candidates(c, gens);
  const due = all.filter((x) => x.overdue >= 0);
  if (!due.length) return [];
  const chosen = spread(due, REVIEW_MAX);
  if (chosen.length < REVIEW_MIN) {
    // never a skill answered today (its solution was just on screen)
    const rest = all.filter((x) => x.overdue < 0 && !x.today);
    const labs = new Set(chosen.map((x) => x.lab));
    const pad = [...rest.filter((x) => !labs.has(x.lab)), ...rest.filter((x) => labs.has(x.lab))];
    chosen.push(...spread(pad, REVIEW_MIN - chosen.length));
  }
  const salt = `review|${dayIndex(c.now, c.offsetMin)}`;
  return interleave(chosen.map((x) => toPick(x, base, salt, x.overdue >= 0)));
}

/**
 * A skip test for a place: up to SKIP_N items from the place's open labs, one lab after another (labs and generators in
 * a seeded order; a new `attempt` gives other items and numbers), different skills first, then interleaved. A place
 * whose open labs have fewer generators gets fewer items. It never needs earlier evidence.
 */
export function planSkip(labs: readonly string[], open: (lab: string) => boolean, base: number, attempt: number, gens: readonly Gen[] = GENS): Pick[] {
  const salt = `skip|${labs.join(',')}|${attempt}`;
  const pool = gens.filter((g) => labs.includes(g.lab) && open(g.lab));
  const labKey = (l: string) => mix(base, `${salt}|lab|${l}`);
  const genKey = (g: Gen) => mix(base, `${salt}|gen|${g.id}`);
  pool.sort((a, b) => labKey(a.lab) - labKey(b.lab) || genKey(a) - genKey(b));
  // inside each lab: one generator per skill first, repeats of a skill after
  const seen = new Set<string>();
  const firsts = pool.filter((g) => !seen.has(g.skill) && seen.add(g.skill));
  const ordered = [...firsts, ...pool.filter((g) => !firsts.includes(g))];
  const byLab = new Map<string, Gen[]>();
  for (const g of ordered) { const a = byLab.get(g.lab); if (a) a.push(g); else byLab.set(g.lab, [g]); }
  const flat = [...byLab.keys()].sort((a, b) => labKey(a) - labKey(b)).flatMap((l) => byLab.get(l)!);
  return interleave(spread(flat, SKIP_N).map((g) => ({ gen: g.id, lab: g.lab, skill: g.skill, seed: mix(base, `${salt}|${g.id}`), due: false })));
}

/** A skip test passes when every item was right on the first attempt. */
export const skipPassed = (firstOk: readonly boolean[]) => firstOk.length > 0 && firstOk.every(Boolean);

/** Days from today until the next review of a skill with this record (0 = today). */
export function daysUntil(e: SkillRec, now: number, offsetMin = 0): number | null {
  const d = dueDay(e, offsetMin);
  return d === null ? null : Math.max(0, d - dayIndex(now, offsetMin));
}
