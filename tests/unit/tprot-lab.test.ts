import { describe, it, expect } from 'vitest';
import * as T from '../../src/engine/tprot';
import { CHAIN, S, QA } from '../../src/lab/tprot/strings';
import { q1, q2, q3, Q2_CASES, Q3_CASES, SK_MVA } from '../../src/lab/tprot/items';
import { LABS, ORDER } from '../../src/lab/registry';
import { LAB_SKILLS, placeOfLab } from '../../src/map/places';
import { GENS } from '../../src/review/bank';
import { SKILL } from '../../src/review/strings';
import { splitmix32 } from '../../src/engine/rng';

/** Transformer protection lab (docs/labs/tprot.md, D-083): engine fixtures, the chain's rules, registration. */
const F = (tms: number) => ({ curve: 'IEC_SI' as const, pickupA: 400, tms });
const near = (a: number, b: number, rel = 1e-3) => expect(Math.abs(a - b) / Math.abs(b)).toBeLessThan(rel);

describe('engine: the transformer', () => {
  it('rated, through-fault and inrush currents (§4)', () => {
    near(T.ratedA(1000), 41.84); near(T.throughFaultA(1000, 6, SK_MVA), 672.38); near(T.throughFaultA(500, 5, SK_MVA), 409.27);
    near(T.inrushA(1000), 502.1); near(T.throughFaultA(1000, 6), 697.3);
  });
  it('withstand: 2 s at In/uk, constant I²t below, nothing under 2·In', () => {
    for (const kva of T.SIZES) {
      const uk = T.UK[kva]!;
      near(T.damageTime(T.damageEnd(kva, uk), kva, uk), 2, 1e-12);
      const i = 5 * T.ratedA(kva);
      near(T.damageTime(i, kva, uk) * i * i, T.damageTime(2 * i, kva, uk) * 4 * i * i, 1e-12);
      expect(T.damageTime(1.9 * T.ratedA(kva), kva, uk)).toBe(Infinity);
    }
  });
  it('feeder relay alone: a 500 kVA LV fault is below 1.1·Is (not guaranteed); 1000 kVA clears inside the withstand', () => {
    expect(T.feederOnly(500, F(0.1), SK_MVA).guaranteed).toBe(false);
    const f = T.feederOnly(1000, F(0.1), SK_MVA);
    expect(f.guaranteed && f.inTime).toBe(true);
    near(f.t, 1.401, 2e-3);
  });
});

describe('engine: the fuse', () => {
  it('smallest fuse per size; none for 2000 kVA (the size break)', () => {
    expect(T.SIZES.map((k) => T.smallestFuse(k, SK_MVA))).toEqual([31.5, 63, 100, null]);
  });
  it('a 50 A fuse on 1000 kVA melts on inrush; 63 A rides through; no fuse sees a 20 A earth fault', () => {
    const a = T.fuseCheck(1000, 50, SK_MVA, 20), b = T.fuseCheck(1000, 63, SK_MVA, 20);
    expect([a.inrush, b.inrush]).toEqual([false, true]);
    near(a.tInrush, 0.0826, 1e-3);
    for (const r of T.FUSE_RATINGS) expect(T.fuseCheck(1000, r, SK_MVA, 20).earth).toBe(false);
    expect(b.protects && b.overload).toBe(true);
  });
  it('between Imin and I3 the striker opening time is added', () => {
    const inF = 63, i = 2.5 * inF;
    near(T.fuseClear(inF, i), T.fuseMelt(inF, i) + T.STRIKER_OPEN_S, 1e-12);
    near(T.fuseClear(inF, 4 * inF), T.fuseMelt(inF, 4 * inF) + 0.01, 1e-12);
  });
});

describe('engine: the relay', () => {
  const iMax = 12189.2;
  it('C3 key and the defaults: LV window and grading fail at SI 65 A / TMS 0.1 under the game feeder', () => {
    near(T.relayTime({ curve: 'IEC_SI', isA: 65, tms: 0.1 }, 672.4), 0.29265, 1e-4);
    const c = T.relayCheck(1000, { curve: 'IEC_SI', isA: 65, tms: 0.1 }, F(0.1), iMax, SK_MVA, 40, 20);
    expect([c.load, c.inrush, c.lv, c.damage, c.upstream, c.earth]).toEqual([true, true, false, true, false, false]);
  });
  it('a valid set: SI 65 A, TMS 0.15, I>> 900 A, Ie> 15 A under the feeder at TMS 0.15 (not at 0.1)', () => {
    const r = { curve: 'IEC_SI' as const, isA: 65, tms: 0.15, i2A: 900 };
    const ok = T.relayCheck(1000, r, F(0.15), iMax, SK_MVA, 15, 20);
    expect([ok.load, ok.inrush, ok.lv, ok.damage, ok.upstream, ok.earth].every(Boolean)).toBe(true);
    near(ok.sweep.worst.margin, 0.3401, 1e-3);
    expect(T.relayCheck(1000, r, F(0.1), iMax, SK_MVA, 20, 20).upstream).toBe(false);
  });
  it('earth lamp uses the start rule: Ie> 20 A does not start on a 20 A fault (review I-1); 18 A does', () => {
    const r = { curve: 'IEC_SI' as const, isA: 65, tms: 0.15, i2A: 900 };
    expect(T.relayCheck(1000, r, F(0.15), iMax, SK_MVA, 20, 20).earth).toBe(false);
    expect(T.relayCheck(1000, r, F(0.15), iMax, SK_MVA, 18, 20).earth).toBe(true);
  });
  it('an I>> below 1.3 × the LV fault, or below inrush, is caught', () => {
    const c = T.relayCheck(1000, { curve: 'IEC_SI', isA: 65, tms: 0.15, i2A: 450 }, F(0.15), iMax, SK_MVA, 20, 20);
    expect(c.lv).toBe(false); expect(c.inrush).toBe(false);
  });
  it('a pickup above the LV fault fails the withstand (the relay never operates there)', () => {
    expect(T.relayCheck(500, { curve: 'IEC_SI', isA: 400, tms: 0.1 }, F(0.3), iMax, SK_MVA, 20, 20).damage).toBe(false);
  });
});

describe('engine: the CT', () => {
  it('the owner\'s guide worked example (§7.5): 3760 / 4873 / 6274 A', () => {
    const rb = T.burdenOhm(0.1);
    expect([50, 100, 200].map((r) => Math.round(T.accurateA(r, rb)))).toEqual([3760, 4873, 6274]);
    near(T.accurateA(100, 0.116), 4870.1, 1e-4);
  });
  it('a heavier burden lowers the limit; self-power wakes only from 0.2 A', () => {
    expect(T.accurateA(100, T.burdenOhm(3))).toBeLessThan(T.accurateA(100, T.burdenOhm(0.1)) / 4);
    const r = { curve: 'IEC_SI' as const, isA: 65, tms: 0.15, i2A: 900 };
    expect(T.RATIOS.map((x) => T.ctCheck(1000, x, 0.1, r, 20).wake)).toEqual([true, false, false, false]); // the 20 A fault current, not the setting (review I-1)
  });
  it('saturation sketch: a perfect copy below E_ALF/R_loop, a smaller one above', () => {
    const rb = T.burdenOhm(0.1);
    const lim = (T.eAlf(200) / (T.rct(200) + rb)) * 200;
    const below = T.saturation(0.95 * lim, 200, rb), above = T.saturation(2 * lim, 200, rb);
    expect(below.saturated).toBe(false); near(below.rmsReal, below.rmsIdeal, 1e-9);
    expect(above.saturated).toBe(true); expect(above.rmsReal).toBeLessThan(0.9 * above.rmsIdeal);
    expect(above.pts).toHaveLength(180);
  });
});

describe('the chain (docs/METHOD-but-so.md)', () => {
  it('every step has one break and one fix in both languages; checks are well formed', () => {
    expect(CHAIN.length).toBe(15);
    expect(new Set(CHAIN.map((s) => s.id)).size).toBe(CHAIN.length);
    for (const s of CHAIN) {
      for (const t of [s.but, s.so]) { expect(t.ar.length).toBeGreaterThan(10); expect(t.en.length).toBeGreaterThan(10); }
      if (s.check) { expect(s.check.answer).toBeGreaterThanOrEqual(0); expect(s.check.answer).toBeLessThan(s.check.options.length); }
      if (s.sim) expect([2, 3, 4]).toContain(s.sim.n);
    }
    // predict first: at least half the breaks are predicted before they are shown, and the key is not always first
    const checks = CHAIN.filter((s) => s.check);
    expect(checks.length).toBeGreaterThanOrEqual(7);
    const pos = checks.map((s) => s.check!.answer);
    for (const k of [0, 1, 2]) { expect(pos.filter((x) => x === k).length).toBeGreaterThan(0); expect(pos.filter((x) => x === k).length).toBeLessThanOrEqual(Math.ceil(0.6 * pos.length)); }
  });
  it('predict checks are not answerable by length, and every wrong option has its own note (review I-5)', () => {
    const checks = CHAIN.filter((s) => s.check).map((s) => s.check!);
    for (const lng of ['ar', 'en'] as const) {
      // the key's length rank (0 shortest … 2 longest) and its position are spread: no rank or slot gives it away (r2 n-5)
      const rank = checks.map((c) => { const l = c.options.map((o) => o[lng].length); return l.filter((x) => x < l[c.answer]!).length; });
      const cap = Math.ceil(0.6 * checks.length);
      for (const r of [0, 1, 2]) expect(rank.filter((x) => x === r).length, `${lng} rank ${r}: ${rank}`).toBeLessThanOrEqual(cap);
      expect(new Set(rank).size, `${lng} ranks ${rank}`).toBeGreaterThanOrEqual(3);
      for (const c of checks) { const l = c.options.map((o) => o[lng].length); expect(Math.max(...l) / Math.min(...l), `${lng} ${c.q.en}`).toBeLessThan(1.8); }
    }
    for (const c of checks) c.options.forEach((_, k) => { if (k !== c.answer) expect(c.notes?.[k], c.q.en).toBeTruthy(); else expect(c.notes?.[k] ?? null).toBeNull(); });
    const qa = QA.options.map((o) => o.text.ar.length);
    expect(Math.max(...qa) / Math.min(...qa)).toBeLessThan(1.6);
  });
  it('a part is named only from its own fix on, in both languages (M4; review m-2)', () => {
    // core nouns per step; the grid station's breaker and relay are named in the start box, so «قاطع المغذّي» is allowed early
    const CORE: Record<string, string[]> = {
      lbs: ['مفتاح فصل الحمل', 'LBS', 'load-break switch'], fuse: ['مصهر', 'مصاهر', 'fuse'], striker: ['إبرة', 'striker'],
      vcb: ['قاطع فراغ', 'VCB', 'vacuum'], relay: ['مرحّل الحماية', 'protection relay'], ct: ['محوّل التيار', 'محوّل تيار', 'CT', 'current transformer'],
      idmt: ['IDMT', 'زمن عكسي', 'inverse'], hs: ['I>>', 'الضبط العالي', 'high-set'], earth: ['3I₀', '50N', 'earth-fault element'],
      sat: ['ALF', 'فئة', 'class'], self: ['ذاتي التغذية', 'self-powered'], dual: ['مزدوج', 'dual'], trip: ['مُشغِّل فصل', 'trip actuator', 'two trip paths'], grade: ['هامش التنسيق', 'grading margin'],
    };
    const text = (s: (typeof CHAIN)[number]) => [s.but, s.so, s.check?.q, ...(s.check?.options ?? []), ...(s.check?.notes ?? []), s.check?.why].filter(Boolean).flatMap((t) => [t!.ar, t!.en]).join(' ');
    CHAIN.forEach((s, i) => {
      for (const c of CORE[s.id] ?? []) for (const e of CHAIN.slice(0, i)) expect(text(e), `${s.id} «${c}» in ${e.id}`).not.toContain(c);
      // and the name is shown no earlier than its own fix: the step's own break does not use it either
      for (const c of CORE[s.id] ?? []) expect([s.but.ar, s.but.en].join(' '), `${s.id} break names «${c}»`).not.toContain(c);
    });
  });
  it('no key of a «جرّب» item is printed in the chain (the chain is qualitative)', () => {
    const text = CHAIN.flatMap((s) => [s.but, s.so, s.check?.q, ...(s.check?.options ?? []), s.check?.why].filter(Boolean).flatMap((t) => [t!.ar, t!.en])).join(' ');
    for (const key of ['409', '502', '0.293', '0.29 ', '4870', '4873', '0.1 A', '0.211', '1004']) expect(text).not.toContain(key);
  });
  it('the result and the summary exist; QA has wrong-answer notes for every distractor', () => {
    expect(S.result.ar).toContain('محوّل التيار');
    for (const o of QA.options) if (o.id !== QA.answer) expect(QA.wrong[o.id]).toBeDefined();
  });
});

describe('items and registration', () => {
  const draw = (make: (r: () => number) => { answer: number; skill: string }, seed: number) => { const g = splitmix32(seed); return make(() => g() / 4294967296); };
  it('seeded items report their skill with finite keys', () => {
    for (let s = 1; s < 40; s++) {
      expect(draw(q1, s).skill).toBe('tprot.fuse'); expect(draw(q2, s).skill).toBe('tprot.relay'); expect(draw(q3, s).skill).toBe('tprot.ct');
      for (const m of [q1, q2, q3]) expect(Number.isFinite(draw(m, s).answer)).toBe(true);
    }
    expect(Q2_CASES.length).toBe(36); expect(Q3_CASES.length).toBe(16);
  });
  it('lab registered and released after review round 2 (D-086); skills, place, order, review generators', () => {
    const l = LABS.find((x) => x.id === 'tprot');
    expect(l?.ready).toBe(true);
    expect(LAB_SKILLS.tprot).toEqual(['tprot.chain', 'tprot.fuse', 'tprot.relay', 'tprot.ct']);
    expect(placeOfLab('tprot')).toBe('lab');
    for (const m of ['student', 'newDist', 'engineer'] as const) expect(ORDER[m]).toContain('tprot');
    for (const id of ['tprot.q1', 'tprot.q2', 'tprot.q3']) { const g = GENS.find((x) => x.id === id); expect(g?.lab).toBe('tprot'); expect(SKILL[g!.skill]).toBeDefined(); }
  });
});
