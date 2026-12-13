import { describe, it, expect, beforeEach } from 'vitest';
import {
  LADDER_DAYS, DAY_MS, intervalDays, dayIndex, dueDay, candidates, dueNow, planReview, planSkip, interleave, skipPassed,
  daysUntil, minutesFor, mix, REVIEW_MAX, REVIEW_MIN, SKIP_N, type Ctx, type SkillRec,
} from '../../src/review/schedule';
import { GENS } from '../../src/review/bank';
import { loadMaker } from '../../src/review/items';
import { SKILL, R } from '../../src/review/strings';
import { LAB_SKILLS, PLACES } from '../../src/map/places';
import { LABS } from '../../src/lab/registry';
import { getEvidence, recordEvidence, markKnown } from '../../src/lab/kit/evidence';
import { splitmix32 } from '../../src/engine/rng';
import { lang } from '../../src/i18n/i18n';

// Spaced, mixed review and skip tests (D-067): scheduling, selection, interleaving, seeding, evidence.
const T0 = Date.UTC(2026, 11, 1, 8, 0); // 1 Dec 2026, 08:00 UTC
const rec = (streak: number, at = T0, n = Math.max(1, streak)): SkillRec => ({ streak, n, updatedAt: at });
const ctxOf = (ev: Record<string, SkillRec>, now: number, open: (l: string) => boolean = () => true, offsetMin = 0): Ctx =>
  ({ now, offsetMin, open, ev: (s) => ev[s] ?? { streak: 0, n: 0, updatedAt: 0 } });

describe('spacing rule', () => {
  it('ladder: wrong or first right → 1 day; then 3, 7, 21, 60 days', () => {
    expect([...LADDER_DAYS]).toEqual([1, 1, 3, 7, 21, 60]);
    expect([0, 1, 2, 3, 4, 5, 6, 40].map(intervalDays)).toEqual([1, 1, 3, 7, 21, 60, 60, 60]);
  });
  it('a skill never tried is never due', () => {
    expect(dueDay({ streak: 0, n: 0, updatedAt: 0 })).toBeNull();
    expect(dueNow(ctxOf({}, T0 + 100 * DAY_MS))).toEqual([]);
  });
  it('due on calendar days in the learner’s time zone', () => {
    const ev = { 'tx.ratio': rec(1) };
    expect(dueNow(ctxOf(ev, T0 + 12 * 3600e3))).toEqual([]); // 20:00 the same day
    expect(dueNow(ctxOf(ev, Date.UTC(2026, 11, 2, 0, 0))).map((x) => x.skill)).toEqual(['tx.ratio']); // next midnight UTC
    // Riyadh (UTC+3): answered 11:00 local on 1 Dec; due from 00:00 local on 2 Dec = 21:00 UTC on 1 Dec
    expect(dueNow(ctxOf(ev, Date.UTC(2026, 11, 1, 20, 59), () => true, 180))).toEqual([]);
    expect(dueNow(ctxOf(ev, Date.UTC(2026, 11, 1, 21, 0), () => true, 180))).toHaveLength(1);
  });
  it('each step of the ladder across simulated days, and a wrong answer resets it', () => {
    for (const [streak, days] of [[1, 1], [2, 3], [3, 7], [4, 21], [5, 60]] as const) {
      const ev = { 'sc.ik3': rec(streak) };
      expect(dueNow(ctxOf(ev, T0 + (days - 1) * DAY_MS))).toEqual([]);
      expect(dueNow(ctxOf(ev, T0 + days * DAY_MS))).toHaveLength(1);
      expect(daysUntil(ev['sc.ik3'], T0)).toBe(days);
    }
    const wrong = { 'sc.ik3': { streak: 0, n: 6, updatedAt: T0 + 30 * DAY_MS } }; // was at 21 days, then a wrong answer
    expect(dueNow(ctxOf(wrong, T0 + 30 * DAY_MS))).toEqual([]);
    expect(dueNow(ctxOf(wrong, T0 + 31 * DAY_MS))).toHaveLength(1);
  });
  it('most overdue first', () => {
    const ev = { 'tx.ratio': rec(1, T0), 'power.pfc': rec(1, T0 - 5 * DAY_MS), 'sc.ik3': rec(2, T0 - 2 * DAY_MS) };
    expect(dueNow(ctxOf(ev, T0 + 1 * DAY_MS)).map((x) => [x.skill, x.overdue])).toEqual([['power.pfc', 5], ['sc.ik3', 0], ['tx.ratio', 0]]);
  });
  it('time cost shown: 3–10 minutes', () => { expect([1, 2, 3, 5, 9].map(minutesFor)).toEqual([3, 4, 6, 10, 10]); });
});

describe('selection', () => {
  const released = (l: string) => LABS.some((x) => x.id === l && x.ready);
  it('only open labs contribute (released, or the developer flag)', () => {
    const ev = { 'pv.rise': rec(1), 'tx.ratio': rec(1) };
    const later = T0 + 2 * DAY_MS;
    const closed = (l: string) => l !== 'pv';
    expect(planReview(ctxOf(ev, later, closed), 1).map((p) => p.lab)).toEqual(['tx']);
    expect(planReview(ctxOf(ev, later, () => true), 1).map((p) => p.lab).sort()).toEqual(['pv', 'tx']);
    // with the real registry: a skill of a lab that is not ready never appears
    for (const l of LABS.filter((x) => !x.ready).map((x) => x.id)) {
      const ev2 = Object.fromEntries((LAB_SKILLS[l] ?? []).map((k) => [k, rec(1)]));
      expect(planReview(ctxOf(ev2, later, released), 1)).toEqual([]);
    }
  });
  it('no card when nothing is due, even with started skills', () => {
    const ev = { 'tx.ratio': rec(3), 'sc.ik3': rec(2) };
    expect(planReview(ctxOf(ev, T0 + DAY_MS), 7)).toEqual([]);
  });
  it('at most 5 items, one per skill, spread over labs', () => {
    const ev = Object.fromEntries(GENS.map((g) => [g.skill, rec(1)]));
    const p = planReview(ctxOf(ev, T0 + 3 * DAY_MS), 42);
    expect(p).toHaveLength(REVIEW_MAX);
    expect(new Set(p.map((x) => x.skill)).size).toBe(REVIEW_MAX);
    expect(new Set(p.map((x) => x.lab)).size).toBe(REVIEW_MAX);
    for (const x of p) expect(GENS.find((g) => g.id === x.gen)!.skill).toBe(x.skill);
  });
  it('padded to 3 with skills due soonest from other labs, never one answered today', () => {
    const ev = {
      'tx.ratio': rec(1, T0 - DAY_MS), // due today
      'tx.reg': rec(2, T0 - DAY_MS), // same lab, due in 2 days
      'sc.ik3': rec(3, T0 - DAY_MS), // due in 6 days
      'power.pfc': rec(2, T0 - DAY_MS), // due in 2 days
      'idmt.time': rec(1, T0 + 3600e3), // answered today: not padded
    };
    const p = planReview(ctxOf(ev, T0 + 2 * 3600e3), 5);
    expect(p).toHaveLength(REVIEW_MIN);
    expect(p.filter((x) => x.due).map((x) => x.skill)).toEqual(['tx.ratio']);
    expect(p.map((x) => x.skill).sort()).toEqual(['power.pfc', 'sc.ik3', 'tx.ratio']);
    expect(p.map((x) => x.skill)).not.toContain('idmt.time');
  });
  it('deterministic; new numbers on another day and for another learner; stable within a day', () => {
    const ev = Object.fromEntries(GENS.map((g) => [g.skill, rec(1)]));
    const a = planReview(ctxOf(ev, T0 + 2 * DAY_MS), 99);
    expect(planReview(ctxOf(ev, T0 + 2 * DAY_MS + 3 * 3600e3), 99)).toEqual(a);
    const b = planReview(ctxOf(ev, T0 + 3 * DAY_MS), 99);
    const c = planReview(ctxOf(ev, T0 + 2 * DAY_MS), 100);
    expect(b.map((x) => x.seed)).not.toEqual(a.map((x) => x.seed));
    expect(c.map((x) => x.seed)).not.toEqual(a.map((x) => x.seed));
  });
  it('a skill with two generators uses both over the days (rel.idx: q1 and q3)', () => {
    const gens = new Set<string>();
    for (let d = 1; d < 30; d++) gens.add(planReview(ctxOf({ 'rel.idx': rec(0, T0) }, T0 + d * DAY_MS), 3)[0]!.gen);
    expect([...gens].sort()).toEqual(['rel.q1', 'rel.q3']);
  });
});

describe('interleaving', () => {
  it('never two neighbours from the same lab when avoidable; keeps order inside a lab; a permutation', () => {
    const g = splitmix32(2026);
    for (let k = 0; k < 2000; k++) {
      const n = 1 + Math.floor((g() / 2 ** 32) * 8);
      const labs = 1 + Math.floor((g() / 2 ** 32) * 4);
      const xs = Array.from({ length: n }, (_, i) => ({ lab: `L${Math.floor((g() / 2 ** 32) * labs)}`, i }));
      const out = interleave(xs);
      expect(out.map((x) => x.i).sort((a, b) => a - b)).toEqual(xs.map((x) => x.i));
      for (const l of new Set(xs.map((x) => x.lab))) expect(out.filter((x) => x.lab === l).map((x) => x.i)).toEqual(xs.filter((x) => x.lab === l).map((x) => x.i));
      const most = Math.max(...[...new Set(xs.map((x) => x.lab))].map((l) => xs.filter((x) => x.lab === l).length));
      const adj = out.slice(1).filter((x, i) => x.lab === out[i]!.lab).length;
      if (most <= Math.ceil(n / 2)) expect(adj).toBe(0);
      else expect(adj).toBe(most - (n - most) - 1); // the unavoidable minimum
    }
  });
  it('a real plan with several items from one lab alternates', () => {
    const ev = { 'tx.ratio': rec(1), 'tx.reg': rec(1), 'tx.eff': rec(1), 'load.hs': rec(1), 'load.age': rec(1) };
    const p = planReview(ctxOf(ev, T0 + 2 * DAY_MS), 3);
    expect(p).toHaveLength(5);
    for (let i = 1; i < p.length; i++) expect(p[i]!.lab).not.toBe(p[i - 1]!.lab);
  });
});

describe('skip tests', () => {
  it('a place gets up to 3 items from its open labs, different skills first, without any evidence', () => {
    const yard = PLACES.find((p) => p.id === 'yard')!;
    const s = planSkip(yard.labs, () => true, 77, 0);
    expect(s).toHaveLength(SKIP_N);
    expect(new Set(s.map((x) => x.skill)).size).toBe(SKIP_N);
    expect(new Set(s.map((x) => x.lab))).toEqual(new Set(['tx', 'load', 'power']));
    for (let i = 1; i < s.length; i++) expect(s[i]!.lab).not.toBe(s[i - 1]!.lab);
    // closed labs never contribute
    expect(planSkip(yard.labs, (l) => l === 'tx', 77, 0).every((x) => x.lab === 'tx')).toBe(true);
    expect(planSkip(['pv'], () => false, 77, 0)).toEqual([]);
  });
  it('a place with fewer generators gets fewer items (auto: rel q1, q3)', () => {
    const s = planSkip(['rel'], () => true, 5, 0);
    expect(s.map((x) => x.gen).sort()).toEqual(['rel.q1', 'rel.q3']);
  });
  it('a retake gives other numbers', () => {
    const a = planSkip(['tx', 'load', 'power'], () => true, 77, 0), b = planSkip(['tx', 'load', 'power'], () => true, 78, 0);
    expect(b.map((x) => x.seed)).not.toEqual(a.map((x) => x.seed));
    expect(planSkip(['tx', 'load', 'power'], () => true, 77, 0)).toEqual(a);
  });
  it('passes only with every first attempt right', () => {
    expect(skipPassed([true, true, true])).toBe(true);
    expect(skipPassed([true, false, true])).toBe(false);
    expect(skipPassed([])).toBe(false);
  });
  it('mix is a stable 32-bit hash', () => { expect(mix(1, 'a')).toBe(mix(1, 'a')); expect(mix(1, 'a')).not.toBe(mix(2, 'a')); expect(mix(1, 'a') >>> 0).toBe(mix(1, 'a')); });
});

describe('bank and generators', () => {
  it('every generator belongs to a known lab skill and has review text', () => {
    for (const g of GENS) {
      expect(LAB_SKILLS[g.lab]).toContain(g.skill);
      expect(SKILL[g.skill]).toBeDefined();
      expect(g.id.startsWith(`${g.lab}.`)).toBe(true);
    }
  });
  it('each generator reports its declared skill, with a finite answer and both languages, over many seeds', async () => {
    for (const g of GENS) {
      const make = await loadMaker(g.id);
      for (const l of ['ar', 'en'] as const) {
        lang.value = l;
        for (let s = 1; s < 60; s++) {
          const q = make(mix(s, g.id));
          expect(q.skill, g.id).toBe(g.skill);
          expect(Number.isFinite(q.answer), g.id).toBe(true);
          expect(q.prompt.ar.length > 10 && q.prompt.en.length > 10).toBe(true);
          expect(q.tol).toBeGreaterThan(0);
          // a wrong-answer entry never sits on the key (the kit would grade it as right first)
          for (const w of q.wrong) expect(Math.abs(w.value - q.answer)).toBeGreaterThan(q.tol * Math.abs(q.answer) * 0.999);
        }
      }
      // the same seed gives the same item
      expect(make(12345)).toEqual(make(12345));
    }
    lang.value = 'ar';
  }, 30_000); // loads every lab's generator module cold; 5 s was too tight once the gates run the whole suite in parallel (D-094)
  it('the review strings fill their placeholders', () => {
    for (const s of Object.values(R)) expect((s.ar.match(/\{\w+\}/g) ?? []).sort()).toEqual((s.en.match(/\{\w+\}/g) ?? []).sort());
  });
});

describe('evidence: skip-test marks and stored format', () => {
  let mem: Map<string, string>;
  beforeEach(() => {
    mem = new Map();
    (globalThis as unknown as { localStorage: Storage }).localStorage = {
      getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k),
      clear: () => mem.clear(), key: () => null, length: 0,
    } as Storage;
  });
  it('an existing record (format before D-067) reads unchanged and keeps working', () => {
    mem.set('gs.skills.tx.ratio', JSON.stringify({ streak: 2, ok: 4, n: 5, updatedAt: T0 }));
    expect(getEvidence('tx.ratio')).toEqual({ streak: 2, ok: 4, n: 5, updatedAt: T0 });
    expect(daysUntil(getEvidence('tx.ratio'), T0)).toBe(3);
  });
  it('markKnown raises the streak to proficient, keeps the real counts, and a later answer still counts', () => {
    mem.set('gs.skills.tx.reg', JSON.stringify({ streak: 1, ok: 1, n: 1, updatedAt: T0 }));
    const e = markKnown('tx.reg', T0 + 1000);
    expect(e).toMatchObject({ streak: 3, ok: 1, n: 1, updatedAt: T0 + 1000, known: T0 + 1000 });
    expect(getEvidence('tx.reg').streak).toBe(3);
    expect(markKnown('tx.reg', T0 + 2000).streak).toBe(3); // never lowers, idempotent
    mem.set('gs.skills.tx.eff', JSON.stringify({ streak: 5, ok: 5, n: 5, updatedAt: T0 }));
    expect(markKnown('tx.eff', T0).streak).toBe(5);
    const after = recordEvidence('tx.reg', false, 'review.tx.q2:1');
    expect(after).toMatchObject({ streak: 0, ok: 1, n: 2 });
    expect(recordEvidence('tx.reg', true, 'review.tx.q2:1')).toEqual(after); // same item counts once
  });
  it('the review keeps no state of its own: plans come from gs.skills.* only', () => {
    const ctx = ctxOf({ 'tx.ratio': rec(1) }, T0 + DAY_MS);
    expect(candidates(ctx).map((x) => x.skill)).toEqual(['tx.ratio']);
    expect(dayIndex(T0)).toBe(Math.floor(T0 / DAY_MS));
  });
});
