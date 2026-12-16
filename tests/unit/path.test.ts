import { describe, it, expect } from 'vitest';
import { UNITS, units, pathState, stationDone, stationHref, skipHref, seenIdOf, addSeen, unitLabs, isFresh, has3d, type PathCtx } from '../../src/path/path';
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
    journeys: o.journeys ?? [],
  };
};
const tried = (lab: string, streak = 1): Ev => Object.fromEntries((LAB_SKILLS[lab] ?? []).map((k) => [k, { streak, n: Math.max(1, streak) }]));

describe('path (D-095, reordered by the concept map in D-106): one ordered path, derived from existing progress keys', () => {
  it('a fresh learner starts with Unit 0, the 3D journey, and nothing is done', () => {
    const s = pathState(ctx());
    expect(s.next?.id).toBe('journey:u0');
    expect(stationHref(s.next!)).toBe('#/journey/u0');
    expect(isFresh(s)).toBe(true);
    expect(s.done.size).toBe(0);
    expect(s.unit).toBe(0);
    expect(s.count.done).toBe(0);
    expect(s.count.total).toBeGreaterThan(15);
  });

  it('every ready lab is on the path exactly once, and every station of the data is valid', () => {
    const labs = UNITS.flatMap((u) => u.stations).filter((s) => s.kind === 'lab').map((s) => s.ref);
    for (const l of LABS.filter((x) => x.ready)) expect(labs.filter((x) => x === l.id)).toHaveLength(1);
    for (const s of UNITS.flatMap((u) => u.stations).filter((x) => x.kind === 'gallery')) expect(EXHIBITS.some((e) => e.id === s.ref)).toBe(true);
    const ids = UNITS.flatMap((u) => u.stations).map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    // the concept map's order (docs/CONCEPT-MAP.md)
    expect(UNITS.map((u) => u.id)).toEqual(['picture', 'basics', 'parts', 'fault', 'operate', 'plan']);
    expect(UNITS.map((u) => has3d(u))).toEqual([true, true, true, false, false, false]);
    // D-107: Unit 1's four 3D lessons come first in their unit, before the labs that practise them
    expect(UNITS[1]!.stations.map((s) => s.id)).toEqual(['journey:u1-1', 'journey:u1-2', 'journey:u1-3', 'journey:u1-4', 'lab:power', 'lab:3ph', 'check:7']);
    // D-108: Unit 2's four 3D lessons first, then its exhibits and the transformer lab as practice, then its check
    expect(UNITS[2]!.stations.map((s) => s.id)).toEqual(['journey:u2-1', 'journey:u2-2', 'journey:u2-3', 'journey:u2-4', 'gallery:substation', 'gallery:rmu', 'gallery:tx', 'lab:tx', 'gallery:cable', 'check:6']);
  });

  it('a lab that is not open in the build is left out; its unit keeps the rest', () => {
    const closed = units(ctx({ open: (l) => l !== 'ilock' && l !== 'earth' && l in LAB_SKILLS }));
    const u4 = closed.find((u) => u.n === 4)!;
    expect(u4.stations.map((s) => s.id)).not.toContain('lab:ilock');
    expect(u4.stations.map((s) => s.id)).not.toContain('lab:earth');
    expect(u4.stations.map((s) => s.id)).toContain('field:isolate');
    const open = units(ctx({ open: () => true, skills: (l) => (l === 'ilock' ? ['ilock.a'] : LAB_SKILLS[l] ?? []) })).find((u) => u.n === 4)!;
    const ids = open.stations.map((s) => s.id);
    expect(ids.indexOf('lab:ilock')).toBe(ids.indexOf('lesson4') + 1);
  });

  it('migration (D-106): a 1.6.0 learner keeps every station done, under the same ids; the new journey is the next step', () => {
    // a typical stored set of 1.6.0: lessons 1-3, design review, inspection, sc, idmt and tprot tried, two exhibits seen
    const c = ctx({ tutorial: true, done: ['lesson2', 'lesson3', 'sld:c1', 'inspect:R1-1'], ev: { ...tried('sc'), ...tried('idmt'), ...tried('tprot') }, seen: ['gallery:rmu', 'field:isolate'] });
    const s = pathState(c);
    const before = ['lesson1', 'lesson2', 'lesson3', 'lab:sc', 'lab:idmt', 'lab:tprot', 'review', 'inspect', 'gallery:rmu', 'field:isolate'];
    for (const id of before) expect(s.done.has(id), id).toBe(true);
    expect(s.count.done).toBe(before.length);
    expect(s.next?.id).toBe('journey:u0');
    expect(isFresh(s)).toBe(false);
    // once the journey is finished, the first gap in the new order: the basics, now Unit 1's first 3D lesson (D-107)
    expect(pathState({ ...c, journeys: ['u0'] }).next?.id).toBe('journey:u1-1');
    expect(pathState({ ...c, journeys: ['u0', 'u1-1', 'u1-2', 'u1-3', 'u1-4'] }).next?.id).toBe('lab:power');
  });

  it('since D-106 the exhibits and the field procedure are required stations (they teach what later stations use)', () => {
    const all = UNITS.flatMap((u) => u.stations);
    expect(all.filter((s) => s.optional)).toEqual([]);
    const U1 = ['u0', 'u1-1', 'u1-2', 'u1-3', 'u1-4', 'u2-1', 'u2-2', 'u2-3', 'u2-4'];
    const afterBasics = pathState(ctx({ journeys: U1, ev: { ...tried('power', 3), ...tried('3ph', 3) } }));
    expect(afterBasics.next?.id).toBe('gallery:substation');
    expect(stationHref(afterBasics.next!)).toBe('#/gallery/substation');
    const seen = pathState(ctx({ journeys: U1, ev: { ...tried('power', 3), ...tried('3ph', 3) }, seen: ['gallery:substation'] }));
    expect(seen.next?.id).toBe('gallery:rmu');
  });

  it('D-107: a 1.7.0 learner who did the basics labs keeps them done; the new 3D lessons are offered, nothing is lost', () => {
    const c = ctx({ journeys: ['u0'], ev: { ...tried('power', 3), ...tried('3ph', 3) } });
    const s = pathState(c);
    for (const id of ['journey:u0', 'lab:power', 'lab:3ph', 'check:7']) expect(s.done.has(id), id).toBe(true);
    expect(s.next?.id).toBe('journey:u1-1');
    expect(stationHref(s.next!)).toBe('#/journey/u1-1');
    expect(pathState({ ...c, journeys: ['u0', 'u1-1'] }).next?.id).toBe('journey:u1-2');
  });

  it('D-108: a 1.8.0 learner who saw the exhibits and did the transformer lab keeps them done; the new 3D lessons are offered, nothing is lost', () => {
    const U1 = ['u0', 'u1-1', 'u1-2', 'u1-3', 'u1-4'];
    const c = ctx({ journeys: U1, ev: { ...tried('power', 3), ...tried('3ph', 3), ...tried('tx', 3) }, seen: ['gallery:substation', 'gallery:rmu', 'gallery:tx', 'gallery:cable'] });
    const s = pathState(c);
    for (const id of ['gallery:substation', 'gallery:rmu', 'gallery:tx', 'lab:tx', 'gallery:cable', 'check:6']) expect(s.done.has(id), id).toBe(true);
    expect(s.next?.id).toBe('journey:u2-1');
    expect(stationHref(s.next!)).toBe('#/journey/u2-1');
    expect(pathState({ ...c, journeys: [...U1, 'u2-1', 'u2-2'] }).next?.id).toBe('journey:u2-3');
    expect(pathState({ ...c, journeys: [...U1, 'u2-1', 'u2-2', 'u2-3', 'u2-4'] }).next?.id).toBe('lab:sc');
  });

  it('skip tests: a passed lab skip marks the lab done; a unit check needs every lab of its new unit proficient', () => {
    const lab = ctx({ ev: tried('sc', 3) });
    const u3 = UNITS.find((u) => u.n === 3)!;
    expect(stationDone(u3.stations.find((s) => s.id === 'lab:sc')!, lab)).toBe(true);
    const check3 = u3.stations.find((s) => s.id === 'check:3')!;
    expect(check3.ref).toBe('3');
    expect(stationDone(check3, lab)).toBe(false);
    expect(stationDone(check3, ctx({ ev: { ...tried('sc', 3), ...tried('idmt', 3), ...tried('tprot', 3) } }))).toBe(true);
    expect(unitLabs(ctx(), 3)).toEqual(['sc', 'idmt', 'tprot']);
    expect(unitLabs(ctx(), 1)).toEqual(['power', '3ph']);
    // the basics check keeps its D-095 id and labs
    expect(UNITS[1]!.stations.find((s) => s.kind === 'check')!.id).toBe('check:7');
    expect(skipHref(u3.stations[0]!)).toBe('#/recall?skip=lab:sc');
    expect(stationHref(check3)).toBe('#/recall?skip=unit:3');
  });

  it('a check now closes its new unit (review r1 m-6): check:3 also needs sc, so its derived state can change after 1.6.0', () => {
    const check3 = UNITS.find((u) => u.n === 3)!.stations.find((s) => s.id === 'check:3')!;
    // 1.6.0: check:3 covered idmt and tprot only; now sc + idmt + tprot (nothing stored is lost; the lab stations stay done)
    const c = ctx({ ev: { ...tried('idmt', 3), ...tried('tprot', 3) } });
    expect(stationDone(check3, c)).toBe(false);
    expect(stationDone(UNITS[3]!.stations.find((s) => s.id === 'lab:idmt')!, c)).toBe(true);
  });

  it('everything done: no next station, the last unit', () => {
    const ev: Ev = Object.assign({}, ...Object.keys(LAB_SKILLS).map((l) => tried(l, 3)));
    const seen = UNITS.flatMap((u) => u.stations).filter((s) => s.kind === 'gallery' || s.kind === 'field').map((s) => s.id);
    const s = pathState(ctx({ tutorial: true, done: ['lesson1', 'lesson2', 'lesson3', 'lesson4', 'sld:c1', 'inspect:R1-1'], ev, seen, journeys: ['u0', 'u1-1', 'u1-2', 'u1-3', 'u1-4', 'u2-1', 'u2-2', 'u2-3', 'u2-4'] }));
    expect(s.next).toBeNull();
    expect(s.count.done).toBe(s.count.total);
    expect(s.unit).toBe(5);
  });

  it('routes: deep links of every station exist; gallery and field pages record a visit', () => {
    const hrefs = UNITS.flatMap((u) => u.stations).map(stationHref);
    for (const h of hrefs) expect(h).toMatch(/^#\/(journey\/u\d(-\d)?|tutorial|training\?t=[0-2]|lab\/[a-z0-9]+|gallery\/[a-z]+|field\/isolate|recall\?skip=unit:\d|review\?c=c1|inspect\?s=R1-1)$/);
    expect(seenIdOf('/gallery/substation')).toBe('gallery:substation');
    expect(seenIdOf('/field/isolate')).toBe('field:isolate');
    expect(seenIdOf('/gallery')).toBe('gallery:rmu');
    expect(seenIdOf('/lab/sc')).toBeNull();
    expect(addSeen(['a'], 'a')).toEqual(['a']);
    expect(addSeen(['a'], 'b')).toEqual(['a', 'b']);
  });
});
