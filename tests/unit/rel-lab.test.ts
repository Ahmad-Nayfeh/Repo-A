/** Reliability/FLISR lab numbers equal docs/labs/rel.md (engine-computed); engine rules of src/engine/reliability.ts. */
import { describe, it, expect } from 'vitest';
import { customerMinutes, indices, restorationPlan, kwOf, type Ring } from '../../src/engine/reliability';
import { RING, NT, NIGHT, TIMES, s1, year, flisr, ringState } from '../../src/lab/rel/model';
import { q1, q3, C11, E1, E2, swName, stepText } from '../../src/lab/rel/RelLab';
import { C1, C3, C4, C6, C7, C8, C10, Q2, Q4, S } from '../../src/lab/rel/strings';
import { splitmix32 } from '../../src/engine/rng';
import { RL } from '../../src/data/constants';
import { lang } from '../../src/i18n/i18n';

describe('reliability engine', () => {
  it('customerMinutes is the game rule: GT-1 Ofgem 2 + 2 + 30 → 34 min, GT-3 threshold edge', () => {
    expect(customerMinutes([{ customers: 1, intervals: [[0, 2], [4, 34]] }], 3, true)).toEqual({ cml: 34, ci: 1 });
    expect(customerMinutes([{ customers: 300, intervals: [[0, 4]] }], 3, true).cml).toBe(1200);
    expect(customerMinutes([{ customers: 300, intervals: [[0, 4]] }], 5 + 1e-9, false).cml).toBe(0);
  });
  it('indices: GT-2 63000 customer-min, SAIDI 6.3, SAIFI 0.06, CAIDI 105; momentary to MAIFI; exactly 5 min is momentary', () => {
    const ix = indices([{ customers: 300, minutes: 40 }, { customers: 200, minutes: 75 }, { customers: 100, minutes: 360 }], 10000);
    expect(ix.cmi).toBe(63000); expect(ix.saidi).toBeCloseTo(6.3, 12); expect(ix.saifi).toBeCloseTo(0.06, 12); expect(ix.caidi).toBeCloseTo(105, 12);
    const m = indices([{ customers: 50, minutes: 5 }, { customers: 70, minutes: 5.01 }], 100);
    expect(m.ci).toBe(70); expect(m.mci).toBe(50); expect(m.maifi).toBe(0.5);
    expect(Number.isNaN(indices([{ customers: 10, minutes: 1 }], 100).caidi)).toBe(true);
    expect(indices([{ customers: 1, minutes: 90, kw: kwOf(40) }], 1).ens).toBeCloseTo(1219.02, 2);
  });
  it('plans: FPIs flag up to the fault; isolate both ends; capacity check sheds what does not fit', () => {
    const p = restorationPlan(RING, 1, 'auto', TIMES, 1);
    expect(p.flagged).toEqual(['A1']); expect(p.isolate).toEqual(['A1.R', 'A2.L']); expect(p.upstream).toEqual(['A1']);
    expect(p.downstream).toEqual(['A3', 'A4']); expect(p.leftOff).toEqual(['A2']); expect(p.shed).toBe('A3.L');
    expect([p.otherBefore, p.otherIfAll, p.otherAfter]).toEqual([170, 305, 245]);
    const n = restorationPlan(RING, 1, 'auto', TIMES, NIGHT); expect(n.leftOff).toEqual([]); expect(n.otherAfter).toBeCloseTo(189.1, 9);
    // feeder B, mirrored: cable 5 joins B3 and B2; the open point cable (4) has nothing downstream
    const b = restorationPlan(RING, 5, 'remote', TIMES, 1);
    expect(b.device).toBe('CB-B'); expect(b.isolate).toEqual(['B2.L', 'B3.R']); expect(b.upstream).toEqual(['B1', 'B2']); expect(b.downstream).toEqual(['B3']);
    const e = restorationPlan(RING, 4, 'remote', TIMES, 1);
    expect(e.isolate).toEqual(['B3.L']); expect(e.upstream).toEqual(['B1', 'B2', 'B3']); expect(e.downstream).toEqual([]);
    const h = restorationPlan(RING, 0, 'manual', TIMES, 1);
    expect(h.upstream).toEqual([]); expect(h.downstream).toEqual(['A3', 'A4']); expect(h.leftOff).toEqual(['A1', 'A2']);
    // the mid breaker trips alone for a fault beyond it
    const mb: Ring = { ...RING, midBreaker: 2 };
    const q = restorationPlan(mb, 3, 'remote', TIMES, 1); expect(q.device).toBe('A2.R'); expect(q.interrupted).toEqual(['A3', 'A4']);
    expect(() => restorationPlan(RING, 8, 'auto', TIMES)).toThrow();
  });
});

describe('rel lab (docs/labs/rel.md)', () => {
  it('screen 1: manual 60/77 min, C2 21240 customer-min; remote 9/13; FLISR 0.625/0.875 min (all momentary)', () => {
    const m = s1('manual');
    expect(m.p.off).toEqual({ A1: 60, A2: 60, A3: 77, A4: 77 }); expect(m.ix.cmi).toBe(21240); expect(m.ix.ci).toBe(320); expect(m.ix.saidi).toBeCloseTo(35.4, 12);
    expect(m.ix.ens).toBeCloseTo(2535.05, 2);
    const r = s1('remote'); expect(r.p.off).toEqual({ A1: 9, A2: 9, A3: 13, A4: 13 }); expect(r.ix.cmi).toBe(3360);
    const a = s1('auto'); expect(a.p.off).toEqual({ A1: 0.625, A2: 0.625, A3: 0.875, A4: 0.875 }); expect(a.ix.ci).toBe(0); expect(a.ix.mci).toBe(320);
    expect(NT).toBe(600);
    // wrong-answer values for C2 are all outside the key's 2 % band
    for (const w of [320 * 77, 320 * 60, 200 * 60, 120 * 77, 320 * 68.5]) expect(Math.abs(w - 21240) / 21240).toBeGreaterThan(0.03);
  });
  it('screen 2: the year — breaker lowers SAIFI 2.73 → 1.73; FLISR SAIFI 0.40, CAIDI 52.7 → 300; C5 SAIDI 143.93', () => {
    const r = year('remote', false).ix, rb = year('remote', true).ix, a = year('auto', false).ix, mn = year('manual', false).ix;
    expect(r.cmi).toBe(86360); expect(r.ci).toBe(1640); expect(r.saidi).toBeCloseTo(143.933, 3); expect(r.saifi).toBeCloseTo(2.7333, 4); expect(r.caidi).toBeCloseTo(52.659, 3);
    expect(rb.saifi).toBeCloseTo(1.7333, 4); expect(rb.saidi).toBeCloseTo(134.8, 9);
    expect(a.saifi).toBeCloseTo(0.4, 12); expect(a.saidi).toBe(120); expect(a.caidi).toBe(300); expect(year('auto', true).ix.saifi).toBeCloseTo(0.4, 12);
    expect(mn.saidi).toBeCloseTo(270.867, 3); expect(year('manual', true).ix.saifi).toBeCloseTo(1.7333, 4);
    expect(r.ens / 1000).toBeCloseTo(14.54, 2);
  });
  it('screen 3: C9 305 A; FLISR restores A3, A4 (245 A); ring view after each stage', () => {
    const p = flisr(1, 1); expect(p.otherIfAll).toBe(305);
    expect(ringState(RING, p, 1, 1).off).toEqual(['A1', 'A2', 'A3', 'A4']);
    expect(ringState(RING, p, 1, 2).flags).toEqual(['A1']);
    expect(ringState(RING, p, 1, 3).open.sort()).toEqual(['A1.R', 'A2.L', 'A4.R', 'CB-A']);
    expect(ringState(RING, p, 1, 4).off).toEqual(['A2', 'A3', 'A4']);
    const v5 = ringState(RING, p, 1, 5); expect(v5.off).toEqual(['A2']); expect(v5.open.sort()).toEqual(['A1.R', 'A2.L', 'A3.L']);
    expect(v5.dead).toEqual([1, 2]); // the faulted cable and the dead cable between A2 and A3
    expect(ringState(RING, null, 2, 0).dead).toEqual([]);
  });
  it('«افهم»: E1 63000 / 6.3 / 0.06 / 105; E2 21300 / 10.65 / 0.23 / 46.30; C11 SAIFI 0.1 (MAIFI 0.125)', () => {
    const e1 = indices(E1[1].map(([c, m]) => ({ customers: c, minutes: m })), E1[0]);
    expect([e1.cmi, e1.saidi, e1.saifi, e1.caidi].map((x) => Number(x.toFixed(4)))).toEqual([63000, 6.3, 0.06, 105]);
    const e2 = indices(E2[1].map(([c, m]) => ({ customers: c, minutes: m })), E2[0]);
    expect(e2.cmi).toBe(21300); expect(e2.saidi).toBeCloseTo(10.65, 12); expect(e2.saifi).toBeCloseTo(0.23, 12); expect(e2.caidi).toBeCloseTo(46.3043, 4);
    expect(C11.saifi).toBeCloseTo(0.1, 12); expect(C11.maifi).toBeCloseTo(0.125, 12);
  });
  it('MCQ keys and wrong-answer feedback for every wrong option', () => {
    for (const [q, key] of [[C1, 'c'], [C3, 'b'], [C4, 'a'], [C6, 'b'], [C7, 'b'], [C8, 'a'], [C10, 'b'], [Q2, 'b'], [Q4, 'b']] as const) {
      expect(q.answer).toBe(key);
      for (const o of q.options) if (o.id !== key) expect(q.wrong[o.id]).toBeDefined();
    }
  });
  it('seeded Q1/Q3: finite, clean stems, every wrong answer at least 5 % from the key', () => {
    for (let s = 1; s < 200; s++) for (const make of [q1, q3]) {
      const g = splitmix32(s * 7919); const q = make(() => g() / 4294967296);
      expect(Number.isFinite(q.answer) && q.answer > 0).toBe(true);
      expect(q.prompt.ar + q.prompt.en + q.solution).not.toMatch(/NaN|undefined|\d\.\d{7,}/);
      for (const w of q.wrong) expect(Math.abs(w.value - q.answer) / q.answer).toBeGreaterThan(0.05);
    }
  });
  it('names and sources: switches by the neighbour they face; SEC trend unverified, absolute values not shown', () => {
    lang.value = 'en';
    expect(swName('A3.L')).toBe('A3 (towards A2)'); expect(swName('B1.R')).toBe('B1 (towards grid station B)'); expect(swName('A4.R')).toBe('A4 (towards B3)');
    expect(stepText(s1('remote').p.steps.at(-1)!)).toBe('t = 13 min · Control centre: closes the open point A4 (towards B3): A3, A4 back');
    expect(RL.secTrend.status).toBe('S'); expect(RL.secAuto.status).toBe('V'); expect(RL.ring.status).toBe('A');
    // SEC: only the relative 2024 changes and the automation share; no absolute SAIDI/SAIFI number is quoted
    expect(S.adv.sec.en.match(/\d+(\.\d+)? ?%|\d{4}/g)).toEqual(['36.4 %', '2024', '2024', '17 %', '19 %', '13 %', '14 %']); // review REL m-6: both SEC sources
  });
});
