/**
 * «المسار» — one guided learning path (D-095, research/PROPOSAL-identity-3d.md §C). Everyone starts at lesson 1 and
 * walks the same ordered units; nothing is locked (a later station opens when tapped), but only one station is offered
 * as the next step.
 *
 * Pure data and pure functions. The state of every station is DERIVED from what the app already stores, so no learner
 * loses progress and nothing is migrated:
 *   lesson N       `gs.career` done list has `lessonN` (lesson 1 also `gs.tutorial = 1`)
 *   lab            every objective of the lab has at least one recorded attempt (`gs.skills.<skill>.n > 0`); a passed
 *                  skip test marks the skills known, which records them, so a skipped lab counts as done
 *   check          every objective of the unit's labs is proficient (streak ≥ 3: practice or a passed check/skip test)
 *   design review  any `sld:*` in the done list · inspection: any `inspect:*`
 *   gallery, field the station was opened (`gs.path.seen`, the one new key; additive). These stations are optional:
 *                  they are offered as the next step only while the learner has not gone past them.
 */
export type StationKind = 'lesson' | 'lab' | 'gallery' | 'field' | 'check' | 'review' | 'inspect';
export interface Station {
  id: string;
  kind: StationKind;
  /** lab id, lesson number (as text), exhibit id, field route or unit number */
  ref: string;
  /** optional stations never hold back the next step once a later required station is done */
  optional?: boolean;
}
export interface Unit { n: number; id: string; stations: Station[] }

const lesson = (n: number): Station => ({ id: `lesson${n}`, kind: 'lesson', ref: String(n) });
const lab = (id: string): Station => ({ id: `lab:${id}`, kind: 'lab', ref: id });
const gallery = (id: string): Station => ({ id: `gallery:${id}`, kind: 'gallery', ref: id, optional: true });
const check = (n: number): Station => ({ id: `check:${n}`, kind: 'check', ref: String(n) });

/** The path. A lab that is not open in this build (not ready, no developer flag) is left out, so a new lab such as
 * `ilock` appears in its unit the day it is released. */
export const UNITS: Unit[] = [
  { n: 1, id: 'shift', stations: [lesson(1), lesson(2), gallery('rmu')] },
  { n: 2, id: 'fault', stations: [lab('sc'), lesson(3), check(2)] },
  { n: 3, id: 'protection', stations: [lab('idmt'), lab('tprot'), gallery('tx'), check(3)] },
  { n: 4, id: 'safety', stations: [{ id: 'field:isolate', kind: 'field', ref: 'isolate', optional: true }, lab('ilock'), lab('earth'), lesson(4), gallery('substation'), check(4)] },
  { n: 5, id: 'cable', stations: [lab('cable'), gallery('cable'), lab('rel'), { id: 'review', kind: 'review', ref: 'c1' }, { id: 'inspect', kind: 'inspect', ref: 'R1-1' }, check(5)] },
  { n: 6, id: 'tx', stations: [lab('tx'), lab('load'), lab('pv'), check(6)] },
  { n: 7, id: 'basics', stations: [lab('3ph'), lab('power'), check(7)] },
];

/** What the path needs to know. Injected, so the logic is testable without storage. */
export interface PathCtx {
  open: (lab: string) => boolean;
  skills: (lab: string) => string[];
  streak: (skill: string) => number;
  tries: (skill: string) => number;
  done: readonly string[];
  tutorial: boolean;
  seen: readonly string[];
}

export const PROFICIENT = 3;

/** The units as this build shows them: closed labs dropped; a check without any open lab dropped. */
export function units(c: PathCtx): Unit[] {
  return UNITS.map((u) => {
    const st = u.stations.filter((s) => s.kind !== 'lab' || (c.open(s.ref) && c.skills(s.ref).length > 0));
    const labs = st.some((s) => s.kind === 'lab');
    return { ...u, stations: st.filter((s) => s.kind !== 'check' || labs) };
  }).filter((u) => u.stations.length > 0);
}

/** Labs of a unit (open ones), for its check. */
export function unitLabs(c: PathCtx, n: number): string[] {
  return (units(c).find((u) => u.n === n)?.stations ?? []).filter((s) => s.kind === 'lab').map((s) => s.ref);
}

export function stationDone(s: Station, c: PathCtx): boolean {
  switch (s.kind) {
    case 'lesson': return c.done.includes(s.id) || (s.ref === '1' && c.tutorial);
    case 'lab': { const k = c.skills(s.ref); return k.length > 0 && k.every((x) => c.tries(x) > 0); }
    case 'check': { const k = unitLabs(c, Number(s.ref)).flatMap((l) => c.skills(l)); return k.length > 0 && k.every((x) => c.streak(x) >= PROFICIENT); }
    case 'review': return c.done.some((d) => d.startsWith('sld:'));
    case 'inspect': return c.done.some((d) => d.startsWith('inspect:'));
    default: return c.seen.includes(s.id);
  }
}

export interface PathState {
  units: Unit[];
  flat: Station[];
  done: Set<string>;
  /** the one station offered as the next step; null when the whole path is done */
  next: Station | null;
  /** the unit of the next station (or the last unit when everything is done) */
  unit: number;
  /** required stations done / required stations in the build */
  count: { done: number; total: number };
}

/**
 * The next step is the first station not done, in path order, that is either required or lies after the last done
 * required station (so a returning learner is not sent back to view an exhibit, but a learner going in order sees it).
 */
export function pathState(c: PathCtx): PathState {
  const us = units(c);
  const flat = us.flatMap((u) => u.stations);
  const done = new Set(flat.filter((s) => stationDone(s, c)).map((s) => s.id));
  let last = -1;
  flat.forEach((s, i) => { if (!s.optional && done.has(s.id)) last = i; });
  const next = flat.find((s, i) => !done.has(s.id) && (!s.optional || i > last)) ?? null;
  const unitOf = (s: Station) => us.find((u) => u.stations.includes(s))!.n;
  const req = flat.filter((s) => !s.optional);
  return {
    units: us, flat, done, next,
    unit: next ? unitOf(next) : (us[us.length - 1]?.n ?? 1),
    count: { done: req.filter((s) => done.has(s.id)).length, total: req.length },
  };
}

/** Where a station opens. Labs and checks can be skipped with a short test (`#/recall?skip=lab:<id>` / `unit:<n>`). */
export function stationHref(s: Station): string {
  switch (s.kind) {
    case 'lesson': return s.ref === '1' ? '#/tutorial' : `#/training?t=${Number(s.ref) - 2}`;
    case 'lab': return `#/lab/${s.ref}`;
    case 'gallery': return `#/gallery/${s.ref}`;
    case 'field': return `#/field/${s.ref}`;
    case 'check': return `#/recall?skip=unit:${s.ref}`;
    case 'review': return `#/review?c=${s.ref}`;
    case 'inspect': return `#/inspect?s=${s.ref}`;
  }
}
export const skipHref = (s: Station): string | null => (s.kind === 'lab' ? `#/recall?skip=lab:${s.ref}` : null);

/** The station a route belongs to, for `gs.path.seen` (gallery and field pages record a visit). */
export function seenIdOf(path: string): string | null {
  const m = /^\/(gallery|field)\/([a-z]+)$/.exec(path);
  return m ? `${m[1]}:${m[2]}` : path === '/gallery' ? 'gallery:rmu' : null;
}
export function addSeen(list: readonly string[], id: string): string[] {
  return list.includes(id) ? [...list] : [...list, id].slice(-50);
}
