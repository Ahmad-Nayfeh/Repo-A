import { t, lang } from '../i18n/i18n';
import { EXHIBITS } from '../rmu/places';
import type { PlaceId } from '../map/places';
import { placeOfLab } from '../map/places';
import type { Station } from './path';
import { P } from './strings';
import { JOURNEYS } from '../journey/progress';

export const px = (s: { ar: string; en: string }, p: Record<string, string | number> = {}) => {
  let r = lang.value === 'ar' ? s.ar : s.en;
  for (const [k, v] of Object.entries(p)) r = r.split(`{${k}}`).join(String(v));
  return r;
};

/** A station's visible name. */
export function stationTitle(s: Station): string {
  switch (s.kind) {
    case 'journey': { const j = JOURNEYS[s.ref]; return j ? px(j.title) : s.ref; }
    case 'lesson': return s.ref === '1' ? t('lesson1') : `${t('lessonN', { n: s.ref })} · ${t(`trDesc${Number(s.ref) - 2}`)}`;
    case 'lab': return t(`lab_${s.ref}`);
    case 'gallery': { const e = EXHIBITS.find((x) => x.id === s.ref); return e ? px(e) : s.ref; }
    case 'field': return px(P.field);
    case 'check': return px(P.check);
    case 'review': return px(P.review);
    case 'inspect': return px(P.inspect);
  }
}

/** The verb on the button that opens a station (M-6: one rule for the home hero, «استكشف» and the control room). */
export function nextLabel(s: Station, fresh: boolean): string {
  return px(fresh ? P.start1 : s.kind === 'gallery' || s.kind === 'field' ? P.open : P.go);
}

/** The map place a station belongs to (to light its pin on «استكشف»). */
export function placeOfStation(s: Station): PlaceId {
  switch (s.kind) {
    case 'lab': return placeOfLab(s.ref);
    case 'gallery': return 'gallery';
    case 'field': return 'field';
    case 'check': return 'lab';
    case 'review': return 'design';
    default: return 'control';
  }
}
