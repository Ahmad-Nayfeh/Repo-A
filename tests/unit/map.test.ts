import { describe, it, expect } from 'vitest';
import { nextStep, type Mode } from '../../src/map/next';
import { PLACES, LAB_SKILLS, visiblePlaces, progress, placeOfLab, type PlaceCtx } from '../../src/map/places';
import { PLACE_TEXT, M } from '../../src/map/strings';
import { ORDER } from '../../src/lab/registry';
import { BIDI_RUN } from '../../src/lab/kit/teach';

/** A learner: open labs and per-skill [tries, streak]. */
function ctx(open: string[], ev: Record<string, [number, number]> = {}): PlaceCtx {
  return {
    open: (l) => open.includes(l),
    tries: (s) => ev[s]?.[0] ?? 0,
    streak: (s) => ev[s]?.[1] ?? 0,
    certs: 1, certsTotal: 5, codex: 3, codexTotal: 26,
  };
}
const labs = ['idmt', 'sc', '3ph', 'power', 'tx', 'rel', 'future'];
const run = (mode: Mode | null, c: PlaceCtx, tutorialDone = true) => nextStep({ mode, order: ORDER[mode ?? 'newDist'], labs, ctx: c, tutorialDone });
const READY = ['idmt', 'sc', '3ph', 'power'];
const pro = (lab: string): Record<string, [number, number]> => Object.fromEntries(LAB_SKILLS[lab]!.map((s) => [s, [3, 3]]));

describe('next step (D-056)', () => {
  it('new in distribution (and no mode yet) starts with lesson 1 in the control room', () => {
    expect(run('newDist', ctx(READY), false)).toEqual({ kind: 'shift', what: 'tutorial' });
    expect(run(null, ctx(READY), false)).toEqual({ kind: 'shift', what: 'tutorial' });
  });
  it('student and engineer go straight to the first lab of their order, even before lesson 1', () => {
    expect(run('student', ctx(READY), false)).toMatchObject({ kind: 'lab', lab: 'power', why: 'start', place: 'yard' });
    expect(run('engineer', ctx(READY), false)).toMatchObject({ kind: 'lab', lab: 'idmt', why: 'start', place: 'lab' });
    expect(run('newDist', ctx(READY))).toMatchObject({ kind: 'lab', lab: 'sc', why: 'start' });
  });
  it('a closed lab is never suggested; the developer flag (open) makes it eligible', () => {
    expect(run('student', ctx(READY), true)).toMatchObject({ lab: 'power' });
    // tx is third for a student; with power and 3ph proficient, the next ready lab is sc, unless tx is open
    const ev = { ...pro('power'), ...pro('3ph') };
    expect(run('student', ctx(READY, ev))).toMatchObject({ lab: 'sc', why: 'start' });
    expect(run('student', ctx([...READY, 'tx'], ev))).toMatchObject({ lab: 'tx', why: 'start', place: 'yard' });
  });
  it('a started lab that is not yet proficient comes before a new one', () => {
    const c = ctx(READY, { 'idmt.read': [2, 0] });
    expect(run('student', c)).toEqual({ kind: 'lab', lab: 'idmt', place: 'lab', why: 'continue', left: 5 });
  });
  it('when every lab is started, practise the first with skills below proficient', () => {
    const ev: Record<string, [number, number]> = {};
    for (const l of READY) for (const s of LAB_SKILLS[l]!) ev[s] = [3, 3];
    ev['sc.pu'] = [1, 0];
    expect(run('engineer', ctx(READY, ev))).toMatchObject({ lab: 'sc', why: 'continue', left: 1 });
  });
  it('everything proficient → the shift: lesson 1 if never done, else today', () => {
    const ev = Object.assign({}, ...READY.map(pro));
    expect(run('engineer', ctx(READY, ev))).toEqual({ kind: 'shift', what: 'daily' });
    expect(run('engineer', ctx(READY, ev), false)).toEqual({ kind: 'shift', what: 'tutorial' });
  });
  it('a lab without listed skills (a new lab before its LAB_SKILLS line) is not suggested', () => {
    expect(run('engineer', ctx(['future']))).toEqual({ kind: 'shift', what: 'daily' });
  });
  it('the reliability lab, when open, lives in the automation centre', () => {
    expect(run('engineer', ctx(['rel']))).toMatchObject({ kind: 'lab', lab: 'rel', place: 'auto', why: 'start' });
  });
});

describe('places', () => {
  it('only places whose content exists are shown; nothing else', () => {
    expect(visiblePlaces(ctx(READY)).map((p) => p.id)).toEqual(['control', 'lab', 'yard', 'codex', 'gallery', 'field']);
    expect(visiblePlaces(ctx([...READY, 'tx', 'rel'])).map((p) => p.id)).toEqual(['control', 'lab', 'yard', 'auto', 'codex', 'gallery', 'field']);
    expect(visiblePlaces(ctx([])).map((p) => p.id)).toEqual(['control', 'codex', 'gallery', 'field']);
  });
  it('the design office appears with the cable lab and opens it; the lab lives there', () => {
    expect(visiblePlaces(ctx([...READY, 'cable'])).map((p) => p.id)).toEqual(['control', 'lab', 'yard', 'codex', 'design', 'gallery', 'field']);
    const d = PLACES.find((p) => p.id === 'design')!;
    expect(d.href(ctx(['cable']))).toBe('#/lab/cable');
    expect(placeOfLab('cable')).toBe('design');
    expect(progress(d, ctx(['cable'], { 'cable.amp': [3, 3] }))).toEqual({ done: 1, total: 4, started: true });
  });
  it('the design office also holds the PV lab: it appears with either lab, opens the first open one, lists both as chips', () => {
    const d = PLACES.find((p) => p.id === 'design')!;
    expect(visiblePlaces(ctx([...READY, 'pv'])).map((p) => p.id)).toEqual(['control', 'lab', 'yard', 'codex', 'design', 'gallery', 'field']);
    expect(d.href(ctx(['pv']))).toBe('#/lab/pv');
    expect(d.href(ctx(['cable', 'pv']))).toBe('#/lab/cable');
    expect(d.chips).toBe(true);
    expect(placeOfLab('pv')).toBe('design');
    expect(progress(d, ctx(['cable', 'pv'], { 'pv.rise': [3, 3], 'pv.q': [1, 0] }))).toEqual({ done: 1, total: 9, started: true });
  });
  it('the transformer yard opens the tx lab when it is ready, else power', () => {
    const yard = PLACES.find((p) => p.id === 'yard')!;
    expect(yard.href(ctx(READY))).toBe('#/lab/power');
    expect(yard.href(ctx([...READY, 'tx']))).toBe('#/lab/tx');
  });
  it('progress counts proficient skills of open labs, certifications, cards', () => {
    const yard = PLACES.find((p) => p.id === 'yard')!;
    expect(progress(yard, ctx(READY, { 'power.ac': [3, 3], 'power.pq': [1, 0] }))).toEqual({ done: 1, total: 4, started: true });
    expect(progress(yard, ctx([...READY, 'tx'])).total).toBe(10);
    expect(progress(PLACES[0]!, ctx(READY))).toEqual({ done: 1, total: 5, started: true });
    expect(progress(PLACES.find((p) => p.id === 'codex')!, ctx(READY))).toEqual({ done: 3, total: 26, started: true });
  });
  it('every lab in the registry order has skills and a place', () => {
    for (const l of ORDER.student) { expect(LAB_SKILLS[l]?.length).toBeGreaterThan(0); expect(placeOfLab(l)).toBeTruthy(); }
  });
  it('every place has Arabic and English text; Arabic text has no stray Latin or digits', () => {
    const ar = [...Object.values(PLACE_TEXT).flatMap((x) => [x.name.ar, x.purpose.ar]), ...Object.values(M).map((x) => x.ar)];
    for (const p of PLACES) expect(PLACE_TEXT[p.id].name.en.length).toBeGreaterThan(0);
    const bad = ar.map((s) => s.replace(/\{[a-z]+\}/g, '')).filter((s) => s.split(new RegExp(BIDI_RUN.source, 'g')).some((p, i) => i % 2 === 0 && /[A-Za-z0-9]/.test(p)));
    expect(bad).toEqual([]);
  });
});
