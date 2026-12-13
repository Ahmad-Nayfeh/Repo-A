import { describe, it, expect } from 'vitest';
import * as I from '../../src/engine/interlock';
import { CHAIN, S, QA } from '../../src/lab/ilock/strings';
import { q1, q2, q3, Q1_CASES, Q2_CASES, Q3_CASES, C5 } from '../../src/lab/ilock/items';
import { LABS, ORDER } from '../../src/lab/registry';
import { LAB_SKILLS, placeOfLab } from '../../src/map/places';
import { GENS } from '../../src/review/bank';
import { SKILL } from '../../src/review/strings';
import { splitmix32 } from '../../src/engine/rng';
import { codexById } from '../../src/career/codex';
import { LAB_ICON } from '../../src/ui/icons';
import { openLabLinks } from '../../src/rmu/places';

/** Interlocking lab (docs/labs/ilock.md, D-094): the line-up logic, the safety property, timing, the chain's rules. */
const fit = (p: Partial<I.Fit>): I.Fit => ({ ...I.FIT_ALL, ...p });
const run = (ops: I.Op[], f: I.Fit, start: I.Lineup = I.NORMAL) => ops.reduce<{ n: I.Lineup; last: I.Result | null }>((acc, o) => {
  const r = I.operate(acc.n, o, f); return { n: r.net, last: r };
}, { n: start, last: null });

describe('engine: the line-up', () => {
  it('normal service: the transformer and cable are live; nothing earthed', () => {
    expect(I.txLive(I.NORMAL)).toBe(true); expect(I.cableLive(I.NORMAL)).toBe(true); expect(I.isolated(I.NORMAL)).toBe(false);
  });
  it('the mechanical interlock refuses the disconnector under load and the cover before earthing', () => {
    const r = I.operate(I.NORMAL, { op: 'ds', to: 'open' }, I.FIT_MECH);
    expect(r.ok).toBe(false); expect(r.refused[0]).toEqual({ layer: 'mech', why: 'cb-closed' });
    expect(I.operate(I.NORMAL, { op: 'cover', to: 'open' }, I.FIT_MECH).refused[0]!.why).toBe('cover-needs-earth');
    // with nothing fitted, the same move is allowed and is a hazard
    const n = I.operate(I.NORMAL, { op: 'ds', to: 'open' }, fit({ mech: false, key: false, elec: false }));
    expect(n.ok).toBe(true); expect(n.hazard).toBe('ds-load');
  });
  it('C1: with mechanical interlocks only, earthing a cable the LV generator feeds back is allowed: earth-live', () => {
    const { last } = run([{ op: 'gen', on: true }, { op: 'cb', to: 'open' }, { op: 'ds', to: 'open' }, { op: 'ds', to: 'earthed' }], I.FIT_MECH);
    expect(last!.ok).toBe(true); expect(last!.hazard).toBe('earth-live');
  });
  it('the trapped keys refuse the same earthing until key L proves the LV breaker open', () => {
    const f = fit({ elec: false });
    const { last } = run([{ op: 'gen', on: true }, { op: 'cb', to: 'open' }, { op: 'ds', to: 'open' }, { op: 'ds', to: 'earthed' }], f);
    expect(last!.ok).toBe(false); expect(last!.refused).toEqual([{ layer: 'key', why: 'earth-needs-L' }]);
    expect(I.operate(I.NORMAL, { op: 'key', key: 'L', to: 'hand' }, f).refused[0]!.why).toBe('lv-closed-key');
  });
  it('C3/C4: the key transfer sequence reaches the open door with no hazard, and nothing closes the LV breaker meanwhile', () => {
    const f = fit({ elec: false });
    const seq: I.Op[] = [{ op: 'lv', to: 'open' }, { op: 'key', key: 'L', to: 'hand' }, { op: 'cb', to: 'open' }, { op: 'ds', to: 'open' }, { op: 'key', key: 'L', to: 'earth' },
      { op: 'ds', to: 'earthed' }, { op: 'key', key: 'S', to: 'hand' }, { op: 'key', key: 'S', to: 'door' }, { op: 'door', to: 'open' }];
    let n: I.Lineup = { ...I.NORMAL, gen: true };
    for (const o of seq) { const r = I.operate(n, o, f); expect(r.ok, JSON.stringify(o)).toBe(true); expect(r.hazard).toBeNull(); n = r.net; }
    expect(I.isolated(n)).toBe(true);
    expect(I.operate(n, { op: 'lv', to: 'closed' }, f).refused[0]!.why).toBe('lv-key-out');
    expect(I.operate(n, { op: 'key', key: 'L', to: 'hand' }, f).refused[0]!.why).toBe('L-trapped');
    expect(I.operate(n, { op: 'key', key: 'S', to: 'hand' }, f).refused[0]!.why).toBe('S-trapped');
    // a spare key defeats it (chain step 6)
    const sp = I.operate(n, { op: 'lv', to: 'closed' }, { ...f, spare: true });
    expect(sp.ok).toBe(true); expect(sp.hazard).toBe('close-on-earth');
  });
  it('the electrical interlock: lost supply with a fail-safe design refuses; with a "block when energised" design it lets mistakes through', () => {
    const permit = I.operate(I.NORMAL, { op: 'ds', to: 'open' }, fit({ mech: false, key: false, aux: 'lost' }));
    expect(permit.refused[0]!.why).toBe('e-no-aux');
    const block = I.operate(I.NORMAL, { op: 'ds', to: 'open' }, fit({ mech: false, key: false, aux: 'lost', design: 'block' }));
    expect(block.ok).toBe(true); expect(block.hazard).toBe('ds-load');
    expect(I.operate(I.NORMAL, { op: 'ds', to: 'open' }, fit({ mech: false, key: false, bypass: true })).hazard).toBe('ds-load');
  });
  it('safety property: with all layers healthy no hazard is reachable; each weakened set reaches the hazards the lab teaches', () => {
    expect([...I.reach(I.NORMAL, I.FIT_ALL).hazards]).toEqual([]);
    // mechanical + keys guard every access hazard; joining the grid to the generator side needs the electrical layer (review r1 I-1)
    expect([...I.reach(I.NORMAL, fit({ elec: false })).hazards]).toEqual(['close-unsync']);
    expect([...I.reach(I.NORMAL, fit({ key: false, aux: 'lost' })).hazards]).toEqual([]); // fail-safe on lost supply
    const mech = I.reach(I.NORMAL, I.FIT_MECH).hazards;
    for (const h of ['earth-live', 'door-live', 'close-on-earth'] as const) expect(mech.has(h), h).toBe(true);
    for (const h of ['ds-load', 'cover-live'] as const) expect(mech.has(h), h).toBe(false);
    const keysOnly = I.reach(I.NORMAL, fit({ mech: false, elec: false })).hazards;
    expect(keysOnly.has('ds-load') && !keysOnly.has('door-live')).toBe(true);
    expect(I.reach(I.NORMAL, fit({ key: false, aux: 'lost', design: 'block' })).hazards.has('door-live')).toBe(true);
    expect(I.reach(I.NORMAL, fit({ elec: false, spare: true })).hazards.has('door-live')).toBe(true);
  });
  it('I-1: closing the breaker onto a transformer the generator backfeeds is an unsynchronised close; the electrical layer refuses it', () => {
    const backfed: I.Lineup = { ...I.NORMAL, cb: 'open', gen: true };
    expect(I.txLive(backfed)).toBe(true);
    const r = I.operate(backfed, { op: 'cb', to: 'closed' }, fit({ elec: false }));
    expect(r.ok).toBe(true); expect(r.hazard).toBe('close-unsync');
    expect(I.operate(backfed, { op: 'cb', to: 'closed' }, I.FIT_ALL).refused.map((x) => x.why)).toEqual(['e-sync']);
    // the LV generator runs in parallel with the grid and synchronises itself when it starts: starting it is no hazard
    expect(I.operate(I.NORMAL, { op: 'gen', on: true }, I.FIT_MECH).hazard).toBeNull();
  });
  it('a refused operation never changes the state; every operation answers', () => {
    for (const f of [I.FIT_ALL, I.FIT_MECH]) for (const n of I.reach(I.NORMAL, f).states.slice(0, 40)) for (const o of I.ALL_OPS) {
      const r = I.operate(n, o, f);
      if (!r.ok) { expect(r.net).toBe(n); expect(r.refused.length).toBeGreaterThan(0); }
    }
  });
});

describe('engine: blocking timing', () => {
  const b = { start: 30, out: 5, path: 0, input: 10 };
  it('C5: arrival 45 ms, shortest selective delay 65 ms; outcomes', () => {
    expect(I.arrival(b)).toBe(45); expect(I.minDelay(b, 20)).toBe(65);
    expect(I.feederFault(b, 65, 20, true, true)).toBe('selective');
    expect(I.feederFault(b, 50, 20, true, true)).toBe('no-margin');
    expect(I.feederFault(b, 40, 20, true, true)).toBe('overtrip');
    expect(I.feederFault(b, 100, 20, false, true)).toBe('overtrip'); // C6: the wire is cut
    expect(I.feederFault(b, 100, 20, true, false)).toBe('backup');
    expect(I.busClear(100, 60)).toBe(160);
    expect(I.maxPath(100, b, 20)).toBe(35);
  });
  it('defaults: the auxiliary-relay path needs 85 ms; 100 ms is selective', () => {
    const d = { start: I.DEFAULT_BLOCK.start, out: I.DEFAULT_BLOCK.out, path: I.PATH_MS.aux, input: I.DEFAULT_BLOCK.input };
    expect(I.minDelay(d, I.DEFAULT_BLOCK.margin)).toBe(85);
    expect(I.feederFault(d, I.DEFAULT_BLOCK.td, I.DEFAULT_BLOCK.margin, true, true)).toBe('selective');
  });
});

describe('the chain (docs/METHOD-but-so.md)', () => {
  it('15 steps, one break and one fix each, in both languages; checks well formed; sims point to screens', () => {
    expect(CHAIN.length).toBe(15);
    expect(new Set(CHAIN.map((s) => s.id)).size).toBe(CHAIN.length);
    for (const s of CHAIN) {
      for (const t of [s.but, s.so]) { expect(t.ar.length).toBeGreaterThan(10); expect(t.en.length).toBeGreaterThan(10); }
      expect(s.name, s.id).toBeDefined();
      if (s.check) { expect(s.check.answer).toBeGreaterThanOrEqual(0); expect(s.check.answer).toBeLessThan(s.check.options.length); expect(s.needs).toBeUndefined(); }
      if (s.sim) expect([2, 3, 4, 5]).toContain(s.sim.n);
    }
    const checks = CHAIN.filter((s) => s.check);
    expect(checks.length).toBeGreaterThanOrEqual(8);
    const pos = checks.map((s) => s.check!.answer);
    for (const k of [0, 1, 2]) { expect(pos.filter((x) => x === k).length).toBeGreaterThan(0); expect(pos.filter((x) => x === k).length).toBeLessThanOrEqual(Math.ceil(0.6 * pos.length)); }
  });
  it('predict checks are not answerable by length, and every wrong option has its own note', () => {
    const checks = CHAIN.filter((s) => s.check).map((s) => s.check!);
    for (const lng of ['ar', 'en'] as const) {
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
  it('a part is named only from its own fix on, in both languages (M4)', () => {
    const CORE: Record<string, string[]> = {
      mech: ['القفل الميكانيكي', 'mechanical interlock'], cbds: ['تعشيق القاطع', 'breaker–disconnector interlock'], cover: ['تعشيق الغطاء', 'cover interlock', 'interlock-controlled'],
      keys: ['المحتجز', 'trapped', 'key'], exch: ['تبادل', 'exchange'], ctl: ['مرمّز', 'coded'], elec: ['التعشيق الكهربائي', 'electrical interlock', 'ملامس مساعد', 'auxiliary contact'],
      fail: ['يفشل إلى المنع', 'fail-safe'], block: ['الحجب', 'blocking', 'إشارة حجب'], race: ['هامش زمن', 'time margin'], superv: ['مراقبة', 'supervision'],
      itrip: ['الفصل البيني', 'intertrip', 'transfer trip'], ar: ['حجب إعادة الإغلاق', 'reclose blocking'], sync: ['فحص التزامن', 'synchronism check', 'synchro'], deadbus: ['قضبان ميتة', 'dead-bus', 'dead bus'],
    };
    const text = (s: (typeof CHAIN)[number]) => [s.but, s.so, s.check?.q, ...(s.check?.options ?? []), ...(s.check?.notes ?? []), s.check?.why].filter(Boolean).flatMap((t) => [t!.ar, t!.en]).join(' ');
    const start = [S.goal, S.start].flatMap((t) => [t.ar, t.en]).join(' ');
    CHAIN.forEach((s, i) => {
      for (const c of CORE[s.id] ?? []) {
        for (const e of CHAIN.slice(0, i)) expect(text(e), `${s.id} «${c}» in ${e.id}`).not.toContain(c);
        expect([s.but.ar, s.but.en].join(' '), `${s.id} break names «${c}»`).not.toContain(c);
        expect(start, `${s.id} «${c}» in the goal/start`).not.toContain(c);
      }
    });
  });
  it('no key of a «جرّب» or «تحقّق» item is printed in the chain; steps that state a screen\'s key wait for it', () => {
    const text = CHAIN.flatMap((s) => [s.but, s.so, s.check?.q, ...(s.check?.options ?? []), ...(s.check?.notes ?? []), s.check?.why].filter(Boolean).flatMap((t) => [t!.ar, t!.en])).join(' ');
    expect(text).not.toMatch(/\d/); // the chain is qualitative (the ANSI number 25 lives only in the name)
    // c1/c2 (screen 2) → the keys step; c3/c4 (screen 3) → the exchange step; c5/c6 (screen 4) → race, supervision
    const by = Object.fromEntries(CHAIN.map((s) => [s.id, s]));
    expect(by.keys!.needs).toBe(2); expect(by.exch!.needs).toBe(3); expect(by.race!.needs).toBe(4); expect(by.superv!.needs).toBe(4);
    // and no step before them states those keys
    const early = CHAIN.slice(0, CHAIN.findIndex((s) => s.id === 'keys')).map((s) => [s.but.en, s.so.en].join(' ')).join(' ');
    expect(early).not.toMatch(/feeds? back|generator/i);
  });
  it('the result names all four layers, and proving dead stays above them (review r1 C-1)', () => {
    for (const w of ['القفل الميكانيكي', 'المفاتيح المحتجزة', 'التعشيق الكهربائي', 'منطق الحماية', 'الطرف البعيد', 'التحقّق من غياب الجهد قبل التأريض وعند مكان العمل']) expect(S.result.ar).toContain(w);
    expect(S.result.en).toMatch(/proving dead before earthing and at the point of work/);
    expect(S.intro3.en).toMatch(/do not prove dead for you/);
    for (const o of QA.options) if (o.id !== QA.answer) expect(QA.wrong[o.id]).toBeDefined();
  });
  it('«مفتاح» means a switch and a key: up to the keys step, the chain says «جهاز الفصل» for a switch, never a bare «المفتاح/المفاتيح» (review r1 I-8)', () => {
    const upto = CHAIN.slice(0, CHAIN.findIndex((s) => s.id === 'keys'));
    const ar = upto.flatMap((s) => [s.but, s.so, s.check?.q, ...(s.check?.options ?? []), ...(s.check?.notes ?? []), s.check?.why].filter(Boolean).map((t) => t!.ar)).join(' ');
    expect(ar).not.toMatch(/المفاتيح|المفتاح(?! الرئيسي)/);
    expect(S.goal.ar + S.start.ar).not.toMatch(/المفاتيح/);
  });
  it('every refusal and hazard code has its text in both languages', () => {
    for (const t of [...Object.values(S.why), ...Object.values(S.haz)]) { expect(t.ar.length).toBeGreaterThan(5); expect(t.en.length).toBeGreaterThan(5); }
  });
  it('the synthesis rows each have a key and an explanation; the far-end cable is the procedure\'s', () => {
    expect(S.hz.find((h) => h.id === 'h5')!.a).toBe('proc');
    for (const h of S.hz) { expect(Object.keys(S.kinds)).toContain(h.a); expect(h.w.ar.length).toBeGreaterThan(10); }
  });
});

describe('items and registration', () => {
  const draw = (make: (r: () => number) => { answer: number; skill: string }, seed: number) => { const g = splitmix32(seed); return make(() => g() / 4294967296); };
  it('seeded items report their skill with whole-millisecond keys; C5 is not in Q1\'s space', () => {
    for (let s = 1; s < 60; s++) for (const m of [q1, q2, q3]) { const q = draw(m, s); expect(q.skill).toBe('ilock.block'); expect(Number.isInteger(q.answer)).toBe(true); expect(q.answer).toBeGreaterThan(0); }
    expect(Q1_CASES.some((c) => c.start === C5.start && c.out === C5.out && c.path === C5.path && c.input === C5.input && c.margin === C5.margin)).toBe(false);
    expect(Q2_CASES.length).toBe(25); expect(Q3_CASES.every((c) => I.maxPath(c.td, c, c.margin) >= 2)).toBe(true);
  });
  it('lab registered: skills, place, order, review generators, icon, codex card', () => {
    expect(LABS.find((x) => x.id === 'ilock')?.ready).toBe(true);
    expect(LAB_SKILLS.ilock).toEqual(['ilock.chain', 'ilock.seq', 'ilock.key', 'ilock.block', 'ilock.pick']);
    expect(placeOfLab('ilock')).toBe('lab');
    for (const m of ['student', 'newDist', 'engineer'] as const) expect(ORDER[m].indexOf('ilock')).toBe(ORDER[m].indexOf('tprot') + 1);
    for (const id of ['ilock.q1', 'ilock.q2', 'ilock.q3']) { const g = GENS.find((x) => x.id === id); expect(g?.lab).toBe('ilock'); expect(SKILL[g!.skill]).toBeDefined(); }
    expect(LAB_ICON.ilock).toBe('lab-ilock');
    expect(codexById.get('interlock-kinds')?.lab).toBe('ilock');
    // exhibit part cards drop links to labs not yet released, unless the developer flag is set (review r1 I-6)
    const links = [{ href: '#/lab/ilock' }, { href: '#/lab/tprot' }, { href: '#/gallery/rmu' }];
    const ready = LABS.find((x) => x.id === 'ilock')!.ready;
    expect(openLabLinks(links, false).map((l) => l.href)).toEqual([...(ready ? ['#/lab/ilock'] : []), '#/lab/tprot', '#/gallery/rmu']);
    expect(openLabLinks(links, true)).toHaveLength(3);
  });
});
