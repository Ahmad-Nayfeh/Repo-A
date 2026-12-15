import { describe, it, expect } from 'vitest';
import { CONCEPTS, CONCEPT, STATION_CONCEPTS, OTHER_CONCEPTS, TERM_CONCEPTS, taughtAt, teachingStation } from '../../src/journey/concepts';
import { LESSONS } from '../../src/journey/lessons';
import { UNITS } from '../../src/path/path';
import { LABS } from '../../src/lab/registry';
import { EXHIBITS } from '../../src/rmu/places';
import { GLOSSARY } from '../../src/ui/glossary';
import { CODEX } from '../../src/career/codex';
import { STAGES } from '../../src/workshop/bigpicture';

/**
 * The concept map (D-106, docs/CONCEPT-MAP.md). Fails when a journey step, a lab or a lesson uses a concept whose
 * prerequisites were not taught at an earlier station; when a concept is taught twice or never; and when a lab, an
 * exhibit, a lesson, a field procedure, an encyclopedia entry or a glossary term has no place on the map.
 */
const stations = UNITS.flatMap((u) => u.stations.map((s) => ({ ...s, unit: u.n })));

/** The stations in path order; a journey is split into its steps (each step is an earlier point than the next). */
function points() {
  const out: { where: string; unit: number; teaches: string[]; uses: string[]; ask: boolean }[] = [];
  for (const s of stations) {
    if (s.kind === 'journey') {
      const l = LESSONS[s.ref]!;
      l.steps.forEach((st, i) => out.push({ where: `${s.id} step ${i + 1} (${st.id})`, unit: s.unit, teaches: st.teaches, uses: st.uses, ask: !!st.ask }));
    } else {
      const x = STATION_CONCEPTS[s.id];
      out.push({ where: s.id, unit: s.unit, teaches: x?.teaches ?? [], uses: x?.uses ?? [], ask: false });
    }
  }
  return out;
}

describe('concept map (D-106): every concept, its prerequisites and its place', () => {
  it('concept ids are unique, prerequisites exist, and the prerequisite graph has no cycle', () => {
    expect(new Set(CONCEPTS.map((c) => c.id)).size).toBe(CONCEPTS.length);
    for (const c of CONCEPTS) for (const p of c.pre) expect(CONCEPT.has(p), `${c.id} needs unknown ${p}`).toBe(true);
    const seen = new Set<string>(), stack = new Set<string>();
    const visit = (id: string) => {
      if (stack.has(id)) throw new Error(`cycle through ${id}`);
      if (seen.has(id)) return;
      stack.add(id); for (const p of CONCEPT.get(id)!.pre) visit(p); stack.delete(id); seen.add(id);
    };
    for (const c of CONCEPTS) visit(c.id);
  });

  it('every concept is taught exactly once, at a station of its own unit; every name and definition is in both languages', () => {
    const taught = points().flatMap((p) => p.teaches.map((t) => ({ t, unit: p.unit, where: p.where })));
    for (const c of CONCEPTS) {
      const at = taught.filter((x) => x.t === c.id);
      expect(at.length, `${c.id} taught ${at.length} times`).toBe(1);
      expect(at[0]!.unit, `${c.id} belongs to unit ${c.unit} but is taught at ${at[0]!.where}`).toBe(c.unit);
      for (const k of ['ar', 'en'] as const) { expect(c.name[k].trim().length).toBeGreaterThan(0); expect(c.def[k].trim().length).toBeGreaterThan(0); }
    }
    for (const x of taught) expect(CONCEPT.has(x.t), `${x.where} teaches unknown ${x.t}`).toBe(true);
  });

  it('no station uses a concept before it is taught, and nothing is taught before its prerequisites', () => {
    const known = new Set<string>();
    const errors: string[] = [];
    for (const p of points()) {
      for (const u of p.uses) {
        if (!CONCEPT.has(u)) errors.push(`${p.where} uses unknown ${u}`);
        else if (!known.has(u)) errors.push(`${p.where} uses ${u} before it is taught`);
      }
      // a lab may build its own concepts in its own order; a journey step only on what came before or on this step
      const here = new Set(p.teaches);
      for (const t of p.teaches) for (const pre of CONCEPT.get(t)?.pre ?? []) if (!known.has(pre) && !here.has(pre)) errors.push(`${p.where} teaches ${t} before its prerequisite ${pre}`);
      for (const t of p.teaches) known.add(t);
    }
    expect(errors).toEqual([]);
  });

  it('retrieval comes after teaching: a journey opens without a question, and a question teaches nothing new', () => {
    for (const l of Object.values(LESSONS)) {
      expect(l.steps[0]!.ask, `${l.id} opens with a question`).toBeUndefined();
      for (const s of l.steps.filter((x) => x.ask)) expect(s.teaches, `${l.id}/${s.id}`).toEqual([]);
      // the questions are at the end only
      const first = l.steps.findIndex((s) => s.ask);
      if (first >= 0) expect(l.steps.slice(first).every((s) => s.ask), `${l.id}: a teaching step after a question`).toBe(true);
    }
  });

  it('every path station is on the map; every lab, exhibit and lesson of the app has its station', () => {
    for (const s of stations) if (s.kind !== 'journey') expect(STATION_CONCEPTS[s.id], `${s.id} has no concepts`).toBeDefined();
    for (const id of Object.keys(STATION_CONCEPTS)) expect(stations.some((s) => s.id === id), `${id} is not a station`).toBe(true);
    for (const l of LABS) expect(stations.some((s) => s.id === `lab:${l.id}`), l.id).toBe(true);
    for (const e of EXHIBITS) expect(stations.some((s) => s.id === `gallery:${e.id}`), e.id).toBe(true);
    for (const n of [1, 2, 3, 4]) expect(stations.some((s) => s.id === `lesson${n}`)).toBe(true);
    expect(stations.some((s) => s.id === 'field:isolate')).toBe(true);
  });

  it('every encyclopedia entry and glossary term belongs to a concept, and links back to the station that teaches it', () => {
    expect(CONCEPT.has(OTHER_CONCEPTS['field:restore']!)).toBe(true);
    for (const st of STAGES) {
      const k = `stage:${st.id}`;
      expect(CONCEPT.has(OTHER_CONCEPTS[k] ?? ''), k).toBe(true);
      expect(teachingStation(k)?.href, k).toMatch(/^#\/journey\/u0\?s=\d+$/);
    }
    for (const c of CODEX) {
      const k = `card:${c.id}`;
      expect(CONCEPT.has(OTHER_CONCEPTS[k] ?? ''), k).toBe(true);
      expect(teachingStation(k), k).not.toBeNull();
    }
    for (const g of GLOSSARY) expect(CONCEPT.has(TERM_CONCEPTS[g.en] ?? ''), g.en).toBe(true);
    for (const c of CONCEPTS) expect(taughtAt(c.id), c.id).not.toBeNull();
  });

  it('units run 0 to 5 in order, unit 0 is the 3D journey, and the concepts cover every unit', () => {
    expect(UNITS.map((u) => u.n)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(UNITS[0]!.stations.map((s) => s.id)).toEqual(['journey:u0']);
    for (const n of [0, 1, 2, 3, 4, 5]) expect(CONCEPTS.filter((c) => c.unit === n).length, `unit ${n}`).toBeGreaterThan(3);
  });
});
