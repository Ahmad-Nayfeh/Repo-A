/**
 * The district map's places (research/EXPANSION §1, X3 option C; D-056). A place is one entry: add it here with a
 * `ready` predicate and it appears on the map, in the list of links and in the next-step logic. A place shows only
 * when `ready` says its content exists (a ready lab, or a feature that ships); nothing on the map is ever locked.
 *
 * Pure data and pure functions: the map chunk (src/map/MapPage.tsx) draws them; tests/unit/map.test.ts checks them.
 */
import { EXHIBITS, RMU_PLACES } from '../rmu/places';

export type PlaceId = 'control' | 'lab' | 'yard' | 'auto' | 'codex' | 'field' | 'gallery' | 'design';

/** What a place needs to know about the learner and the build. Injected, so the logic is testable without storage. */
export interface PlaceCtx {
  /** lab is open: `ready` in src/lab/registry.ts, or the developer flag `gs.dev.labs` */
  open: (lab: string) => boolean;
  /** first-attempt streak of a skill (src/lab/kit/evidence.ts); proficient at 3 */
  streak: (skill: string) => number;
  /** number of first attempts recorded for a skill */
  tries: (skill: string) => number;
  certs: number; certsTotal: number;
  codex: number; codexTotal: number;
}

/** Objectives (SkillIds) per lab, from each spec's §1 table (docs/labs/<id>.md). A new lab adds one line. */
export const LAB_SKILLS: Record<string, string[]> = {
  idmt: ['idmt.read', 'idmt.time', 'idmt.settings', 'idmt.cti', 'idmt.curve'],
  sc: ['sc.ik3', 'sc.earth', 'sc.pu', 'sc.lv'],
  '3ph': ['3ph.yd', '3ph.neutral', '3ph.power'],
  power: ['power.ac', 'power.pq', 'power.cable', 'power.pfc'],
  tx: ['tx.ratio', 'tx.reg', 'tx.eff', 'tx.tap', 'tx.dyn', 'tx.par'],
  rel: ['rel.ci', 'rel.idx', 'rel.flisr'],
  load: ['load.hs', 'load.age', 'load.day', 'load.ev'],
  cable: ['cable.amp', 'cable.vd', 'cable.sc', 'cable.size'],
  pv: ['pv.rise', 'pv.host', 'pv.duck', 'pv.q', 'pv.prot'],
  earth: ['earth.why', 'earth.epr', 'earth.profile', 'earth.rod', 'earth.safe'],
  tprot: ['tprot.chain', 'tprot.fuse', 'tprot.relay', 'tprot.ct'],
  ilock: ['ilock.chain', 'ilock.seq', 'ilock.key', 'ilock.block', 'ilock.pick'],
};
export const ALL_LABS = ['idmt', 'sc', '3ph', 'power', 'tx', 'rel', 'load', 'cable', 'pv', 'earth', 'tprot', 'ilock'];
export const PROFICIENT = 3;

export interface Place {
  id: PlaceId;
  /** labs whose skills make up the place's progress (only the open ones count) */
  labs: string[];
  /** labs offered as direct links on the place's card (besides the place link itself) */
  chips?: boolean;
  ready: (c: PlaceCtx) => boolean;
  href: (c: PlaceCtx) => string;
  /** extra links shown as chips on the place's card (the gallery's exhibits) */
  links?: readonly { id: string; href: string; ar: string; en: string }[];
  /** progress kind: skills (from labs), certifications (the shift), cards (the codex) */
  measure: 'skills' | 'certs' | 'cards';
}

const firstOpen = (c: PlaceCtx, labs: string[]) => labs.find((l) => c.open(l));

export const PLACES: Place[] = [
  { id: 'control', labs: [], measure: 'certs', ready: () => true, href: () => '#/control' },
  { id: 'lab', labs: ['idmt', 'sc', '3ph', 'power', 'tx', 'rel', 'load', 'cable', 'pv', 'earth', 'tprot', 'ilock'], measure: 'skills', ready: (c) => ALL_LABS.some((l) => c.open(l)), href: () => '#/lab' },
  { id: 'yard', labs: ['tx', 'load', 'power'], chips: true, measure: 'skills', ready: (c) => !!firstOpen(c, ['tx', 'load', 'power']), href: (c) => `#/lab/${firstOpen(c, ['tx', 'load', 'power']) ?? 'tx'}` },
  { id: 'auto', labs: ['rel'], measure: 'skills', ready: (c) => c.open('rel'), href: () => '#/lab/rel' },
  { id: 'codex', labs: [], measure: 'cards', ready: () => true, href: () => '#/codex' },
  // «مكتب التصميم» (EXPANSION §2 items 8–9): the cable sizing lab and the rooftop PV lab.
  { id: 'design', labs: ['cable', 'pv'], chips: true, measure: 'skills', ready: (c) => !!firstOpen(c, ['cable', 'pv']), href: (c) => `#/lab/${firstOpen(c, ['cable', 'pv']) ?? 'cable'}` },
  // «المعرض» (EXPANSION items 3–4): the 3D RMU and transformer exhibits, both listed as chips (D-072).
  { id: 'gallery', labs: [], measure: 'skills', links: EXHIBITS.filter((e) => e.ready), ready: () => EXHIBITS.some((e) => e.ready), href: () => '#/gallery' },
  // Not on the map yet: it appears when `ready` says so.
  { id: 'field', labs: [], measure: 'skills', ready: () => RMU_PLACES.field.ready, href: () => RMU_PLACES.field.href },
];

export const visiblePlaces = (c: PlaceCtx) => PLACES.filter((p) => p.ready(c));

export interface Progress { done: number; total: number; started: boolean }

/** Skills of the open labs of a place. */
export function placeSkills(p: Place, c: PlaceCtx): string[] {
  return p.labs.filter((l) => c.open(l)).flatMap((l) => LAB_SKILLS[l] ?? []);
}

export function progress(p: Place, c: PlaceCtx): Progress {
  if (p.measure === 'certs') return { done: c.certs, total: c.certsTotal, started: c.certs > 0 };
  if (p.measure === 'cards') return { done: c.codex, total: c.codexTotal, started: c.codex > 0 };
  const s = placeSkills(p, c);
  return { done: s.filter((k) => c.streak(k) >= PROFICIENT).length, total: s.length, started: s.some((k) => c.tries(k) > 0) };
}

/** The place a lab lives in on the map (the most specific one; the catalogue otherwise). */
export function placeOfLab(lab: string): PlaceId {
  return PLACES.find((p) => p.id !== 'lab' && p.labs.includes(lab))?.id ?? 'lab';
}
