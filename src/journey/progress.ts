import { store } from '../i18n/i18n';

/**
 * Progress of the 3D lessons (D-106): `gs.journey.<id>` = JSON { step, max, done, updatedAt }. Additive (no older key
 * changes); merged on import by "furthest wins" (src/career/merge.ts). No three.js: the path and the entry read it.
 *   step   the step shown last (0-based), where the lesson reopens
 *   max    the furthest step reached
 *   done   the last step was finished
 */
export interface JourneyProgress { step: number; max: number; done: boolean; updatedAt: number }

/** The 3D lessons that exist, their titles (for the path) and their step counts (checked against the data by a test). */
export const JOURNEYS: Record<string, { title: { ar: string; en: string }; steps: number; unit: number }> = {
  u0: { title: { ar: 'رحلة الكهرباء', en: 'The journey of electricity' }, steps: 17, unit: 0 },
  // Unit 1 (D-107): new keys `gs.journey.u1-1` … `gs.journey.u1-4`, additive like u0's
  'u1-1': { title: { ar: 'الجهد والتيار والقدرة', en: 'Voltage, current and power' }, steps: 13, unit: 1 },
  'u1-2': { title: { ar: 'التيار المتردد و60 هرتز', en: 'Alternating current and 60 Hz' }, steps: 13, unit: 1 },
  'u1-3': { title: { ar: 'الأطوار الثلاثة', en: 'The three phases' }, steps: 13, unit: 1 },
  'u1-4': { title: { ar: 'لماذا نرفع الجهد ونخفّضه', en: 'Why the voltage is raised and lowered' }, steps: 13, unit: 1 },
  // Unit 2 (D-108): new keys `gs.journey.u2-1` … `gs.journey.u2-4`, additive like the others
  'u2-1': { title: { ar: 'محطة التوزيع المدمجة', en: 'The package substation' }, steps: 13, unit: 2 },
  'u2-2': { title: { ar: 'وحدة الحلقة الرئيسية من الداخل', en: 'The ring main unit from the inside' }, steps: 13, unit: 2 },
  'u2-3': { title: { ar: 'محوّل التوزيع من الداخل', en: 'The distribution transformer from the inside' }, steps: 14, unit: 2 },
  'u2-4': { title: { ar: 'كابل الجهد المتوسط', en: 'The medium-voltage cable' }, steps: 13, unit: 2 },
};

export function readJourney(id: string): JourneyProgress | null {
  try {
    const v = JSON.parse(store.get(`gs.journey.${id}`) ?? 'null') as Partial<JourneyProgress> | null;
    if (!v || typeof v !== 'object') return null;
    const step = Math.max(0, Math.floor(Number(v.step) || 0)), max = Math.max(step, Math.floor(Number(v.max) || 0));
    return { step, max, done: v.done === true, updatedAt: Number(v.updatedAt) || 0 };
  } catch { return null; }
}

/** Record the step shown; `done` once the last step is finished. Never lowers `max` or clears `done`. */
export function saveJourney(id: string, step: number, done = false) {
  const p = readJourney(id);
  const v: JourneyProgress = { step, max: Math.max(step, p?.max ?? 0), done: done || !!p?.done, updatedAt: Date.now() };
  store.set(`gs.journey.${id}`, JSON.stringify(v));
}

export const journeysDone = (): string[] => Object.keys(JOURNEYS).filter((id) => readJourney(id)?.done);
/** Opened at least once (the home sends a new learner to Unit 0 only until then). */
export const journeyOpened = (id: string) => readJourney(id) !== null;
