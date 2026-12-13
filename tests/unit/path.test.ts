import { describe, it, expect } from 'vitest';
import { UNITS, units, pathState, stationDone, stationHref, skipHref, seenIdOf, addSeen, unitLabs, type PathCtx } from '../../src/path/path';
import { LAB_SKILLS } from '../../src/map/places';
import { LABS } from '../../src/lab/registry';
import { EXHIBITS } from '../../src/rmu/places';

type Ev = Record<string, { streak: number; n: number }>;
const ctx = (o: Partial<PathCtx> & { ev?: Ev; openAll?: boolean } = {}): PathCtx => {
  const ev = o.ev ?? {};
  const ready = new Set(LABS.filter((l) => l.ready).map((l) => l.id as string));
  return {
    open: o.open ?? ((l) => (o.openAll ? l in LAB_SKILLS : ready.has(l))),
    skills: o.skills ?? ((l) => LAB_SKILLS[l] ?? []),
    streak: (k) => ev[k]?.streak ?? 0,
    tries: (k) => ev[k]?.n ?? 0,
    done: o.done ?? [],
    tutorial: o.tutorial ?? false,
    seen: o.seen ?? [],
  };
};
const tried = (lab: string, streak = 1): Ev => Object.fromEntries((LAB_SKILLS[lab] ?? []).map((k) => [k, { streak, n: Math.max(1, streak) }]));

describe('path (D-095): one ordered path, derived from existing progress keys', () => {
  it('a fresh learner starts at lesson 1 and nothing is done', () => {
    const s = pathState(ctx());
    expect(s.next?.id).toBe('lesson1');
    expect(stationHref(s.next!)).toBe('#/tutorial');
    expect(s.done.size).toBe(0);
    expect(s.unit).toBe(1);
    expect(s.count.done).toBe(0);
    expect(s.count.total).toBeGreaterThan(15);
  });

  it('every ready lab is on the path exactly once, and every station of the data is valid', () => {
    const labs = UNITS.flatMap((u) => u.stations).filter((s) => s.kind === 'lab').map((s) => s.ref);
    for (const l of LABS.filter((x) => x.ready)) expect(labs.filter((x) => x === l.id)).toHaveLength(1);
    for (const s of UNITS.flatMap((u) => u.stations).filter((x) => x.kind === 'gallery')) expect(EXHIBITS.some((e) => e.id === s.ref)).toBe(true);
    const ids = UNITS.flatMap((u) => u.stations).map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('a lab that is not open in the build (e.g. ilock before release) is left out; its unit keeps the rest', () => {
    const closed = units(ctx({ open: (l) => l !== 'ilock' && l !== 'earth' && l in LAB_SKILLS }));
    const u4 = closed.find((u) => u.n === 4)!;
    expect(u4.stations.map((s) => s.id)).not.toContain('lab:ilock');
    expect(u4.stations.map((s) => s.id)).not.toContain('lab:earth');
    expect(u4.stations.map((s) => s.id)).toContain('field:isolate');
    // once open (and with objectives), ilock sits right after the field procedure
    const open = units(ctx({ open: () => true, skills: (l) => (l === 'ilock' ? ['ilock.a'] : LAB_SKILLS[l] ?? []) })).find((u) => u.n === 4)!;
    const ids = open.stations.map((s) => s.id);
    expect(ids.indexOf('lab:ilock')).toBe(ids.indexOf('field:isolate') + 1);
  });

  it('a returning learner keeps everything: lesson 1 from gs.tutorial alone, lessons from the career list, labs from evidence', () => {
    const c = ctx({ tutorial: true, done: ['lesson2', 'lesson3', 'sld:c1', 'inspect:R1-1'], ev: { ...tried('sc'), ...tried('idmt') } });
    const s = pathState(c);
    for (const id of ['lesson1', 'lesson2', 'lesson3', 'lab:sc', 'lab:idmt', 'review', 'inspect']) expect(s.done.has(id), id).toBe(true);
    // the RMU exhibit (optional) and the unit-2 check (not yet proficient) were passed by: next is the first required gap
    expect(s.done.has('gallery:rmu')).toBe(false);
    expect(s.next?.id).toBe('check:2');
  });

  it('optional stations (exhibits, field) are offered in order, but never send a learner back', () => {
    const inOrder = pathState(ctx({ tutorial: true, done: ['lesson1', 'lesson2'] }));
    expect(inOrder.next?.id).toBe('gallery:rmu');
    expect(stationHref(inOrder.next!)).toBe('#/gallery/rmu');
    const seen = pathState(ctx({ tutorial: true, done: ['lesson1', 'lesson2'], seen: ['gallery:rmu'] }));
    expect(seen.next?.id).toBe('lab:sc');
    const ahead = pathState(ctx({ tutorial: true, done: ['lesson1', 'lesson2'], ev: tried('sc') }));
    expect(ahead.next?.id).toBe('lesson3');
  });

  it('skip tests: a passed lab skip (skills known, streak 3) marks the lab done; the unit check needs every unit skill proficient', () => {
    const lab = ctx({ ev: tried('sc', 3) });
    expect(stationDone(UNITS[1]!.stations.find((s) => s.id === 'lab:sc')!, lab)).toBe(true);
    expect(stationDone(UNITS[1]!.stations.find((s) => s.id === 'check:2')!, lab)).toBe(true);
    const part = ctx({ ev: { ...tried('idmt', 3), ...tried('tprot', 1) } });
    const check3 = UNITS[2]!.stations.find((s) => s.id === 'check:3')!;
    expect(stationDone(check3, part)).toBe(false);
    expect(stationDone(check3, ctx({ ev: { ...tried('idmt', 3), ...tried('tprot', 3) } }))).toBe(true);
    expect(unitLabs(ctx(), 3)).toEqual(['idmt', 'tprot']);
    expect(skipHref(UNITS[1]!.stations[0]!)).toBe('#/recall?skip=lab:sc');
    expect(stationHref(check3)).toBe('#/recall?skip=unit:3');
  });

  it('everything done: no next station, the last unit', () => {
    const ev: Ev = Object.assign({}, ...Object.keys(LAB_SKILLS).map((l) => tried(l, 3)));
    const seen = UNITS.flatMap((u) => u.stations).filter((s) => s.optional).map((s) => s.id);
    const s = pathState(ctx({ tutorial: true, done: ['lesson1', 'lesson2', 'lesson3', 'lesson4', 'sld:c1', 'inspect:R1-1'], ev, seen }));
    expect(s.next).toBeNull();
    expect(s.count.done).toBe(s.count.total);
  });

  it('routes: deep links of every station exist; gallery and field pages record a visit', () => {
    const hrefs = UNITS.flatMap((u) => u.stations).map(stationHref);
    for (const h of hrefs) expect(h).toMatch(/^#\/(tutorial|training\?t=[0-2]|lab\/[a-z0-9]+|gallery\/[a-z]+|field\/isolate|recall\?skip=unit:\d|review\?c=c1|inspect\?s=R1-1)$/);
    expect(seenIdOf('/gallery/substation')).toBe('gallery:substation');
    expect(seenIdOf('/field/isolate')).toBe('field:isolate');
    expect(seenIdOf('/gallery')).toBe('gallery:rmu');
    expect(seenIdOf('/lab/sc')).toBeNull();
    expect(addSeen(['a'], 'a')).toEqual(['a']);
    expect(addSeen(['a'], 'b')).toEqual(['a', 'b']);
  });
});
