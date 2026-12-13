/**
 * «المعرض» (3D RMU explorer) and «الميدان» (field procedures on the same model): the flags and links the district
 * map and the catalogue read (src/map/places.ts can use `RMU_PLACES.gallery.ready` / `.field.ready` and `.href`).
 * Pure data, safe for the entry chunk. `ready: false` until the independent review rounds converge (safety wording,
 * as for the labs: D-045…D-049); the routes work by direct link and with the developer flag `gs.dev.labs`.
 */
import { labOpen, type LabId } from '../lab/registry';

export const RMU_PLACES = {
  gallery: { ready: true, href: '#/gallery/rmu' },
  /** «المعرض»: the distribution-transformer cutaway (EXPANSION item 4, D-072) */
  galleryTx: { ready: true, href: '#/gallery/tx' },
  /** «المعرض»: the MV cable cut-back (EXPANSION §1, D-079; released after review round 1) */
  galleryCable: { ready: true, href: '#/gallery/cable' },
  /** «المعرض»: the package substation with opening doors (EXPANSION §1, D-080; released after review round 1) */
  gallerySub: { ready: true, href: '#/gallery/substation' },
  field: { ready: true, href: '#/field/isolate' },
} as const;

/** Skill evidence ids recorded by the field procedures (src/lab/kit/evidence.ts; first attempt per step). */
export const FIELD_SKILLS = ['field.isolate', 'field.restore'] as const;

/**
 * The lab links of an exhibit part, without the labs not yet released (unless the developer flag is set): a part may
 * name a lab still in its review rounds (review ilock-r1 I-6).
 */
export function openLabLinks<T extends { href: string }>(links: readonly T[] | undefined, devAll: boolean): T[] {
  return (links ?? []).filter((l) => { const id = /^#\/lab\/([^/?]+)/.exec(l.href)?.[1]; return !id || labOpen(id as LabId, devAll); });
}

/** Routes handled by src/rmu/route.tsx. */
export const isRmuPath = (p: string) => p === '/gallery' || p.startsWith('/gallery/') || p === '/field' || p.startsWith('/field/');

/** Catalogue cards (entry chunk: two short strings each, kept here rather than in the shared dictionaries). */
export const RMU_CARDS = [
  { id: 'gallery', href: RMU_PLACES.gallery.href, ready: RMU_PLACES.gallery.ready, ar: ['المعرض: وحدة الحلقة الرئيسية', 'مجسّم ثلاثي الأبعاد بمقطع، وأقفالها الميكانيكية'], en: ['Gallery: the ring main unit', 'A 3D model with a cutaway, and its interlocks'] },
  { id: 'galleryTx', href: RMU_PLACES.galleryTx.href, ready: RMU_PLACES.galleryTx.ready, ar: ['المعرض: محوّل التوزيع', 'مجسّم ثلاثي الأبعاد بمقطع: القلب والملفّات والزيت'], en: ['Gallery: the distribution transformer', 'A 3D cutaway: core, windings and oil'] },
  { id: 'galleryCable', href: RMU_PLACES.galleryCable.href, ready: RMU_PLACES.galleryCable.ready, ar: ['المعرض: كابل الجهد المتوسط', 'مجسّم ثلاثي الأبعاد مقشور طبقةً بعد طبقة'], en: ['Gallery: the medium-voltage cable', 'A 3D cut-back, stripped layer by layer'] },
  { id: 'gallerySub', href: RMU_PLACES.gallerySub.href, ready: RMU_PLACES.gallerySub.ready, ar: ['المعرض: محطة التوزيع المدمجة', 'مجسّم ثلاثي الأبعاد بأبواب تُفتح ومسار القدرة'], en: ['Gallery: the package substation', 'A 3D model with opening doors and the power flow'] },
  { id: 'field', href: RMU_PLACES.field.href, ready: RMU_PLACES.field.ready, ar: ['الميدان: عزل قسم وإعادته', 'قواعد السلامة الخمس خطوةً خطوة على وحدتين'], en: ['Field: isolate and restore a section', 'The five safety rules, step by step, on two RMUs'] },
] as const;

/** The exhibits of «المعرض»: the nav on each gallery page and the chips of the map's gallery place. */
export const EXHIBITS = [
  { id: 'rmu', href: RMU_PLACES.gallery.href, ready: RMU_PLACES.gallery.ready, ar: 'وحدة الحلقة الرئيسية\u00a0(RMU)', en: 'Ring main unit (RMU)' },
  { id: 'tx', href: RMU_PLACES.galleryTx.href, ready: RMU_PLACES.galleryTx.ready, ar: 'محوّل التوزيع', en: 'Distribution transformer' },
  { id: 'cable', href: RMU_PLACES.galleryCable.href, ready: RMU_PLACES.galleryCable.ready, ar: 'كابل الجهد المتوسط', en: 'Medium-voltage cable' },
  { id: 'substation', href: RMU_PLACES.gallerySub.href, ready: RMU_PLACES.gallerySub.ready, ar: 'محطة التوزيع المدمجة', en: 'Package substation' },
] as const;

/** The exhibits a gallery page's tabs show: the ready ones, plus all with the developer flag `gs.dev.labs`. */
export const exhibitsShown = (dev: boolean) => EXHIBITS.filter((e) => e.ready || dev);
