import { describe, it, expect } from 'vitest';
import { CH, CHAIN_IDMT, S, C2, Q3 } from '../../src/lab/idmt/strings';

/** The idmt lab's opening "but… so…" chain (D-087): METHOD rules and no key of the lab's reviewed items. */
const texts = (s: (typeof CHAIN_IDMT)[number]) => [s.but, s.so, s.name, s.check?.q, ...(s.check?.options ?? []), ...(s.check?.notes ?? []), s.check?.why].filter(Boolean) as { ar: string; en: string }[];
const all = [CH.goal, CH.start, CH.result, CH.intro, CH.done, ...CHAIN_IDMT.flatMap(texts)];

describe('idmt opening chain', () => {
  it('one break and one fix per step; checks well formed, keys spread over position and length rank, a note per wrong option', () => {
    expect(CHAIN_IDMT.length).toBe(7);
    const checks = CHAIN_IDMT.filter((s) => s.check).map((s) => s.check!);
    expect(checks.length).toBeGreaterThanOrEqual(4);
    for (const c of checks) {
      expect(c.options).toHaveLength(3);
      c.options.forEach((_, k) => (k === c.answer ? expect(c.notes?.[k] ?? null).toBeNull() : expect(c.notes?.[k]).toBeTruthy()));
      for (const lng of ['ar', 'en'] as const) { const l = c.options.map((o) => o[lng].length); expect(Math.max(...l) / Math.min(...l), c.q.en).toBeLessThan(1.8); }
    }
    for (const lng of ['ar', 'en'] as const) {
      const rank = checks.map((c) => { const l = c.options.map((o) => o[lng].length); return l.filter((x) => x < l[c.answer]!).length; });
      expect(rank.filter((r) => r === 2).length, `${lng} longest ${rank}`).toBeLessThanOrEqual(Math.ceil(0.6 * checks.length));
      expect(new Set(rank).size, `${lng} ${rank}`).toBeGreaterThanOrEqual(2);
    }
  });
  it('no digit anywhere in the chain, so no numeric key of C1, C3, C5, C6, E1–E4, Q1, Q2 can appear', () => {
    for (const t of all) { expect(t.ar, t.en).not.toMatch(/\d/); expect(t.en).not.toMatch(/\d/); }
  });
  it('no word key of C2, C7 or Q3: start not guaranteed near the setting, check the whole range / mid current', () => {
    const txt = all.flatMap((t) => [t.ar, t.en]).join(' ');
    for (const k of ['غير مضمون', 'not guaranteed', 'المدى كله', 'whole range', 'تيار متوسط', 'mid current', 'mid-range', S.band.ar, C2.options.find((o) => o.id === C2.answer)!.text.ar, Q3.options.find((o) => o.id === Q3.answer)!.text.ar])
      expect(txt, k).not.toContain(k);
  });
  it('a part is named only from its own fix on', () => {
    const CORE: Record<string, string[]> = { dt: ['DT', 'زمن محدّد', 'definite'], inv: ['IDMT', 'زمن عكسي', 'inverse'], knobs: ['TMS', 'تيار الضبط', 'setting current'], cti: ['CTI', 'هامش التنسيق', 'grading margin'], max: ['أقصى تيار عطل مارّ', 'through-fault'], earth: ['عنصر العطل الأرضي', 'earth-fault element'] };
    const flat = (s: (typeof CHAIN_IDMT)[number]) => texts(s).filter((t) => t !== s.name).flatMap((t) => [t.ar, t.en]).join(' ');
    CHAIN_IDMT.forEach((s, i) => {
      for (const c of CORE[s.id] ?? []) {
        for (const e of CHAIN_IDMT.slice(0, i)) expect(flat(e), `${s.id} «${c}» in ${e.id}`).not.toContain(c);
        expect([s.but.ar, s.but.en, s.check?.q.ar ?? '', s.check?.q.en ?? ''].join(' '), `${s.id} names «${c}» before its fix`).not.toContain(c);
      }
    });
    for (const t of [CH.goal, CH.start]) for (const c of Object.values(CORE).flat()) expect(`${t.ar} ${t.en}`, c).not.toContain(c);
  });
});
