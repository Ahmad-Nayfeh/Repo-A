import { store } from '../i18n/i18n';
import { labOpen, type LabId } from '../lab/registry';
import { getEvidence } from '../lab/kit/evidence';
import { planReview, type Ctx } from './schedule';

/** The review's context from this device: open labs (released, or the developer flag), evidence, clock, time zone. */
export function liveReviewCtx(now = Date.now()): Ctx {
  const dev = store.get('gs.dev.labs') === '1';
  return { now, offsetMin: -new Date(now).getTimezoneOffset(), open: (l) => labOpen(l as LabId, dev), ev: (s) => getEvidence(s) };
}

/** Items in today's review (0: no inbox card). The count does not depend on the learner's seed. */
export const reviewCount = (now = Date.now()) => planReview(liveReviewCtx(now), 0).length;
