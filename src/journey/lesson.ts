import type { FlowId, LabelId, PartId, V3, View } from './layout';

/**
 * A 3D lesson is data (D-106): an ordered list of steps, played by src/journey/JourneyPage.tsx on the scene in
 * src/journey/journeyScene.ts. Every step states the WHOLE scene (camera, highlight, labels, flows, lights), so any step can
 * be shown directly (Back, a deep link from the encyclopedia, reduced motion) without replaying the ones before it.
 *
 * Teaching rules (docs/TEACHING-RULES.md, D-097): one short caption per step (one or two sentences), every term defined
 * where it first appears, "-" never an en or em dash. Mayer's principles (D-106): the first step is the whole picture
 * with the names of the parts (pre-training, an advance organiser); a highlight on the part being talked about
 * (signalling); labels inside the scene, not in a text block (spatial contiguity); the learner sets the pace
 * (segmenting). A question (`ask`) comes only after what it asks about has been taught: tests/unit/concepts.test.ts.
 */
export type Text = { ar: string; en: string };

export interface Choice {
  id: string;
  /** where the choice's button stands in the scene */
  at: V3;
  label: Text;
  ok: boolean;
  /** one sentence: why this answer is right or wrong */
  why: Text;
  /** screen offset of the button in px (upwards when negative), where two anchors are close on a phone */
  dy?: number;
}

export interface Step {
  id: string;
  view: View;
  /** parts highlighted (a ring under them; the other parts are dimmed) */
  focus: PartId[];
  /** labels shown inside the scene */
  labels: LabelId[];
  /** particle flows running (each with its own density: the current) */
  flows: FlowId[];
  /** light level of the focus street (0 dark … 1 lit) and of the rest of the district */
  lights: number;
  city: number;
  caption: Text;
  /** concept ids (src/journey/concepts.ts) this step teaches, and those it relies on */
  teaches: string[];
  uses: string[];
  /** source ids of the facts in the caption (research/SOURCES.md) */
  src?: string;
  /** the source is a search snippet, not read in full (research/sources: "snippet-only"), said in the text list */
  snippet?: boolean;
  /** an in-scene check: tap the right part, or choose between the options shown in the scene */
  ask?: { kind: 'tap' | 'choose'; choices: Choice[] };
}

export interface Lesson {
  id: string;
  /** concept-map unit (docs/CONCEPT-MAP.md) */
  unit: number;
  title: Text;
  /** one line under the title */
  sub: Text;
  steps: Step[];
  /** assumptions and notes of the lesson, shown with the text list of the steps */
  notes: { kind: 'assume' | 'note'; text: Text }[];
}

/** Seconds a step stays on screen in autoplay: time to read the caption (about 2.5 words a second) plus the flight. */
export function stepSeconds(s: Step, lang: 'ar' | 'en'): number {
  const words = s.caption[lang].split(/\s+/).filter(Boolean).length;
  return Math.max(6, Math.round((2.5 + words / 2.5) * 10) / 10);
}
