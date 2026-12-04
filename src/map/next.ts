import { LAB_SKILLS, PROFICIENT, placeOfLab, type PlaceCtx, type PlaceId } from './places';

export type Mode = 'student' | 'newDist' | 'engineer';

/**
 * One suggested next step for the map's card (D-056). It never locks anything: it only picks what to show first.
 * Rules, in order:
 *  1. «جديد في التوزيع» (and no start mode chosen, which defaults to it, as in the catalogue) starts with the shift:
 *     lesson 1 until it is done.
 *  2. A lab already started and not yet proficient in every skill: continue it (first in the mode's order).
 *  3. Otherwise the first lab not yet started, in the mode's order (src/lab/registry.ts ORDER).
 *  4. Otherwise a lab with a skill still below proficient (practice).
 *  5. Everything proficient: lesson 1 if it was never done, else today's shift.
 */
export type Next =
  | { kind: 'lab'; lab: string; place: PlaceId; why: 'continue' | 'start' | 'practice'; left: number }
  | { kind: 'shift'; what: 'tutorial' | 'daily' };

export interface NextIn {
  mode: Mode | null;
  /** recommended order for the mode (registry ORDER); open labs missing from it go last */
  order: string[];
  labs: string[];
  ctx: PlaceCtx;
  tutorialDone: boolean;
}

export function nextStep({ mode, order, labs, ctx, tutorialDone }: NextIn): Next {
  if ((mode ?? 'newDist') === 'newDist' && !tutorialDone) return { kind: 'shift', what: 'tutorial' };
  const rank = (l: string) => { const i = order.indexOf(l); return i < 0 ? order.length : i; };
  const open = labs.filter((l) => ctx.open(l) && (LAB_SKILLS[l]?.length ?? 0) > 0).sort((a, b) => rank(a) - rank(b));
  const state = (l: string) => {
    const s = LAB_SKILLS[l]!;
    const left = s.filter((k) => ctx.streak(k) < PROFICIENT).length;
    return { left, started: s.some((k) => ctx.tries(k) > 0) };
  };
  const pick = (why: 'continue' | 'start' | 'practice', test: (x: { left: number; started: boolean }) => boolean): Next | null => {
    const l = open.find((x) => test(state(x)));
    return l ? { kind: 'lab', lab: l, place: placeOfLab(l), why, left: state(l).left } : null;
  };
  return pick('continue', (x) => x.started && x.left > 0)
    ?? pick('start', (x) => !x.started)
    ?? pick('practice', (x) => x.left > 0)
    ?? { kind: 'shift', what: tutorialDone ? 'daily' : 'tutorial' };
}
