import { describe, it, expect, beforeEach } from 'vitest';
import { LESSONS } from '../../src/journey/lessons';
import { JOURNEYS, readJourney, saveJourney, journeysDone, journeyOpened } from '../../src/journey/progress';
import { stepSeconds } from '../../src/journey/lesson';
import { BOARD_MODES, FLOW_IDS, PARTS, PROP_IDS, camPos } from '../../src/journey/layout';
import { VOLT_COLOR } from '../../src/journey/palette';
import { LABELS } from '../../src/journey/strings';
import { mergeValue } from '../../src/career/merge';

/** The 3D lessons as data (D-106): the player's contract and the teaching rules on every caption. */
const FLOWS = new Set<string>(FLOW_IDS);
const sentences = (s: string) => s.split(/[.؟?!](?=\s|$)/).filter((x) => x.trim().length > 0).length;

describe('3D lessons (D-106)', () => {
  it('the path knows every lesson by its real title and step count', () => {
    expect(Object.keys(JOURNEYS).sort()).toEqual(Object.keys(LESSONS).sort());
    for (const [id, l] of Object.entries(LESSONS)) {
      expect(JOURNEYS[id]!.steps, id).toBe(l.steps.length);
      expect(JOURNEYS[id]!.title).toEqual(l.title);
      expect(JOURNEYS[id]!.unit).toBe(l.unit);
    }
  });

  it('Unit 0: 10 to 16 teaching steps, then one or two checks; whole first and last', () => {
    const u0 = LESSONS.u0!;
    const teach = u0.steps.filter((s) => !s.ask), asks = u0.steps.filter((s) => s.ask);
    expect(teach.length).toBeGreaterThanOrEqual(10);
    expect(teach.length).toBeLessThanOrEqual(16);
    expect(asks.length).toBeGreaterThanOrEqual(1);
    expect(asks.length).toBeLessThanOrEqual(2);
    // whole, then parts, then whole: the first step and the last teaching step show the whole world, with no focus
    expect(u0.steps[0]!.focus).toEqual([]);
    expect(teach[teach.length - 1]!.focus).toEqual([]);
    expect(teach[teach.length - 1]!.view).toEqual(u0.steps[0]!.view);
    // pre-training: the first step names the main parts inside the scene
    expect(u0.steps[0]!.labels.length).toBeGreaterThanOrEqual(4);
  });

  it('every caption: both languages, one or two sentences, no en or em dash (rules 6 and 12)', () => {
    for (const l of Object.values(LESSONS)) for (const s of l.steps) for (const k of ['ar', 'en'] as const) {
      const c = s.caption[k];
      expect(c.trim().length, `${s.id} ${k}`).toBeGreaterThan(10);
      expect(sentences(c), `${s.id} ${k}: ${c}`).toBeLessThanOrEqual(2);
      expect(c, `${s.id} ${k}`).not.toMatch(/[–—]/);
      for (const ch of s.ask?.choices ?? []) { expect(ch.why[k]).not.toMatch(/[–—]/); expect(ch.label[k].length).toBeGreaterThan(0); }
    }
    for (const n of Object.values(LABELS)) for (const k of ['ar', 'en'] as const) expect(n[k]).not.toMatch(/[–—]/);
  });

  it('every step states a whole, valid scene; a check has exactly one right answer, each with its reason', () => {
    for (const l of Object.values(LESSONS)) for (const s of l.steps) {
      for (const p of s.focus) expect(PARTS[p], `${s.id} focus ${p}`).toBeDefined();
      for (const x of s.labels) expect(LABELS[x], `${s.id} label ${x}`).toBeDefined();
      for (const f of s.flows) expect(FLOWS.has(f), `${s.id} flow ${f}`).toBe(true);
      expect(s.lights).toBeGreaterThanOrEqual(0); expect(s.lights).toBeLessThanOrEqual(1);
      expect(s.view.dist).toBeGreaterThan(0); expect(s.view.pitch).toBeGreaterThan(0); expect(s.view.pitch).toBeLessThan(90);
      expect(camPos(s.view)[1], `${s.id}: camera above the ground`).toBeGreaterThan(2);
      expect(s.focus.length).toBeLessThanOrEqual(2);
      expect(s.labels.length + (s.tags?.length ?? 0), `${s.id}: at most nine labels`).toBeLessThanOrEqual(9);
      for (const p of s.props ?? []) expect(PROP_IDS, `${l.id}/${s.id} prop ${p}`).toContain(p);
      if (s.board) expect(BOARD_MODES, `${l.id}/${s.id} board`).toContain(s.board.mode);
      for (const t of s.tags ?? []) for (const k of ['ar', 'en'] as const) { expect(t.text[k].trim().length, `${l.id}/${s.id}/${t.id}`).toBeGreaterThan(0); expect(t.text[k]).not.toMatch(/[–—]/); }
      expect(new Set((s.tags ?? []).map((t) => t.id)).size, `${l.id}/${s.id}: tag ids unique`).toBe(s.tags?.length ?? 0);
      if (s.ask) {
        expect(s.ask.choices.filter((c) => c.ok)).toHaveLength(1);
        expect(s.ask.choices.length).toBeGreaterThanOrEqual(2); expect(s.ask.choices.length).toBeLessThanOrEqual(3);
      }
      expect(stepSeconds(s, 'ar')).toBeGreaterThanOrEqual(6);
    }
  });

  it('Unit 1 (D-107): four lessons in concept-map order, 8 to 14 steps each, the checks only after the teaching', () => {
    const u1 = Object.values(LESSONS).filter((l) => l.unit === 1);
    expect(u1.map((l) => l.id)).toEqual(['u1-1', 'u1-2', 'u1-3', 'u1-4']);
    for (const l of u1) {
      expect(l.steps.length, l.id).toBeGreaterThanOrEqual(8);
      expect(l.steps.length, l.id).toBeLessThanOrEqual(14);
      const first = l.steps.findIndex((s) => s.ask);
      expect(first, `${l.id} has a check`).toBeGreaterThan(5);
      expect(l.steps.slice(first).every((s) => s.ask), `${l.id}: a teaching step after a check`).toBe(true);
      expect(l.done?.ar.length, `${l.id}: its own closing line`).toBeGreaterThan(10);
      expect(l.notes.some((n) => n.kind === 'note')).toBe(true);
    }
  });

  it('an analogy is labelled as one: every water step shows a dashed analogy label or names the analogy in its caption', () => {
    for (const l of Object.values(LESSONS)) for (const s of l.steps) if (s.props?.includes('water') && !s.ask) {
      const named = (s.tags ?? []).some((t) => t.kind === 'analogy');
      expect(named, `${l.id}/${s.id}`).toBe(true);
    }
  });

  it('Saudi facts in a caption carry their source id (60 Hz, 400/230 V, 230 V, the four LV wires, the 50 Hz GCC grid)', () => {
    const need: [RegExp, string][] = [[/60 Hz/, 'KSA-0'], [/400\/230 V|230 V/, 'KSA-01'], [/(أربعة موصلات|four conductors)/, 'KSA-05'], [/50 Hz/, 'KSA-19']];
    for (const l of Object.values(LESSONS).filter((x) => x.unit === 1)) for (const s of l.steps.filter((x) => !x.ask)) {
      for (const [re, src] of need) {
        // a fact first stated here (not a recap) names its source; recaps of an earlier step are allowed without
        if (re.test(s.caption.en) && /^(ksa|socket|vphase|lv4|one|rms|root3)$/.test(s.id)) expect(s.src ?? '', `${l.id}/${s.id}`).toContain(src);
      }
    }
  });

  it('one accent colour per voltage level, each keeping white label text at 4.5:1 or more (D-107)', () => {
    const lum = (h: string) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!; };
    const cols = Object.values(VOLT_COLOR);
    expect(new Set(cols).size).toBe(cols.length);
    for (const c of cols) expect((1.05 / (lum(c) + 0.05)), c).toBeGreaterThanOrEqual(4.5);
  });

  it('the lights come on only once the low-voltage cable is reached, and stay on', () => {
    const u0 = LESSONS.u0!, lv = u0.steps.findIndex((s) => s.flows.includes('lv'));
    expect(lv).toBeGreaterThan(0);
    u0.steps.forEach((s, i) => expect(s.lights, s.id).toBe(i < lv ? 0 : 1));
  });
});

describe('3D lesson progress `gs.journey.<id>` (D-106): additive, never lowered, merged furthest-wins', () => {
  const mem = new Map<string, string>();
  beforeEach(() => {
    mem.clear();
    (globalThis as unknown as { localStorage: Storage }).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k), clear: () => mem.clear(), key: () => null, length: 0 } as Storage;
  });
  it('opening records the step; finishing marks done; going back never lowers max or clears done', () => {
    expect(journeyOpened('u0')).toBe(false);
    saveJourney('u0', 0);
    expect(journeyOpened('u0')).toBe(true);
    saveJourney('u0', 9);
    saveJourney('u0', 3);
    expect(readJourney('u0')).toMatchObject({ step: 3, max: 9, done: false });
    saveJourney('u0', 16, true);
    saveJourney('u0', 0);
    expect(readJourney('u0')).toMatchObject({ step: 0, max: 16, done: true });
    expect(journeysDone()).toEqual(['u0']);
  });
  it('a broken value reads as nothing, not an error', () => {
    mem.set('gs.journey.u0', '{oops');
    expect(readJourney('u0')).toBeNull();
  });
  it('import merge: a finished lesson wins, then the furthest step', () => {
    const a = JSON.stringify({ step: 4, max: 8, done: false, updatedAt: 1 }), b = JSON.stringify({ step: 2, max: 3, done: true, updatedAt: 0 });
    expect(mergeValue('gs.journey.u0', a, b)).toBe(b);
    expect(mergeValue('gs.journey.u0', b, a)).toBe(b);
    const c = JSON.stringify({ step: 1, max: 2, done: false, updatedAt: 9 });
    expect(mergeValue('gs.journey.u0', a, c)).toBe(a);
  });
});
