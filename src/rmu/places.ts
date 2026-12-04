/**
 * «المعرض» (3D RMU explorer) and «الميدان» (field procedures on the same model): the flags and links the district
 * map and the catalogue read (src/map/places.ts can use `RMU_PLACES.gallery.ready` / `.field.ready` and `.href`).
 * Pure data, safe for the entry chunk. `ready: false` until the independent review rounds converge (safety wording,
 * as for the labs: D-045…D-049); the routes work by direct link and with the developer flag `gs.dev.labs`.
 */
export const RMU_PLACES = {
  gallery: { ready: false, href: '#/gallery/rmu' },
  field: { ready: false, href: '#/field/isolate' },
} as const;

/** Skill evidence ids recorded by the field procedures (src/lab/kit/evidence.ts; first attempt per step). */
export const FIELD_SKILLS = ['field.isolate', 'field.restore'] as const;

/** Routes handled by src/rmu/route.tsx. */
export const isRmuPath = (p: string) => p === '/gallery' || p.startsWith('/gallery/') || p === '/field' || p.startsWith('/field/');

/** Catalogue cards (entry chunk: two short strings each, kept here rather than in the shared dictionaries). */
export const RMU_CARDS = [
  { id: 'gallery', href: RMU_PLACES.gallery.href, ready: RMU_PLACES.gallery.ready, ar: ['المعرض: وحدة الحلقة الرئيسية', 'مجسّم ثلاثي الأبعاد بمقطع، وأقفالها الميكانيكية'], en: ['Gallery: the ring main unit', 'A 3D model with a cutaway, and its interlocks'] },
  { id: 'field', href: RMU_PLACES.field.href, ready: RMU_PLACES.field.ready, ar: ['الميدان: عزل قسم وإعادته', 'قواعد السلامة الخمس خطوةً خطوة على وحدتين'], en: ['Field: isolate and restore a section', 'The five safety rules, step by step, on two RMUs'] },
] as const;
