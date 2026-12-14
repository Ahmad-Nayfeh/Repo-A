/**
 * Guided tours of the 3D exhibits (D-096 B3): 4 to 6 stops per exhibit, each a camera placement and a short caption,
 * with Back and Next. Pure data and a pure stepper: no three.js, no DOM (unit-tested in Node). The scene turns a stop's
 * camera into a flight (`tourTo`), which cuts under reduced motion like every other camera move.
 *
 * A camera is a direction from the target (normalised by the scene), a distance in metres and the target point, in the
 * exhibit's own world units; the scene widens the distance on narrow stages by the same rule as its preset views.
 */
export type Text = { ar: string; en: string };
export type V3 = readonly [number, number, number];
export interface TourCam { dir: V3; d: number; at: V3 }
export interface TourStop {
  id: string;
  cam: TourCam;
  caption: Text;
  /** the part the stop is about: its pin is shown (and kept clear of others), even in the main-parts view */
  part?: string;
  /** exhibit state the stop needs: cutaway (RMU, transformer), explode (cable), doors (substation) */
  cut?: number;
  explode?: number;
  doors?: boolean;
}
export interface Tour { stops: readonly TourStop[] }

export interface TourState { on: boolean; i: number }
export const TOUR_OFF: TourState = { on: false, i: 0 };

export type TourAction = 'start' | 'next' | 'prev' | 'end';
/** Next tour state: start at stop 1, Next and Back stay within the stops (Next on the last stop ends the tour). */
export function tourStep(s: TourState, a: TourAction, n: number): TourState {
  if (n <= 0) return TOUR_OFF;
  switch (a) {
    case 'start': return { on: true, i: 0 };
    case 'end': return TOUR_OFF;
    case 'next': return !s.on ? { on: true, i: 0 } : s.i + 1 >= n ? TOUR_OFF : { on: true, i: s.i + 1 };
    case 'prev': return !s.on ? s : { on: true, i: Math.max(0, s.i - 1) };
  }
}
