import { describe, it, expect } from 'vitest';
import { TX_EX_GAP, TX_EX_MAIN, TX_EX_OFF, TX_EX_ORDER, TX_EX_SPAN, TX_PART_EX, TX_SPOTS, TANK, CORE, WIND, CONS } from '../../src/three/tx/model';
import { RMU_EX_GAP, RMU_EX_MAIN, RMU_EX_OFF, RMU_EX_ORDER, RMU_EX_SPAN, RMU_GAUGE_DZ, RMU_PART_DZ, RMU_PART_EX } from '../../src/three/rmu/explode';
import { TANK as RT, BUSH, FRONT, D } from '../../src/three/rmu/parts';
import { TX_EX_NAMES, TX_PARTS } from '../../src/rmu/txStrings';
import { exNames, parts } from '../../src/rmu/strings';
import { GLOSSARY } from '../../src/ui/glossary';

/** Exploded views of the transformer and the RMU (D-102): the parts never overlap when apart; every name is in the glossary. */
const gap = (order: readonly string[], span: Record<string, readonly [number, number]>, off: Record<string, number>) =>
  order.slice(1).map((g, i) => (span[g]![0] + off[g]!) - (span[order[i]!]![1] + off[order[i]!]!));

describe('transformer exploded view', () => {
  it('groups rise bottom to top with a clear gap at k = 1; spans follow the model', () => {
    for (const d of gap(TX_EX_ORDER, TX_EX_SPAN, TX_EX_OFF)) expect(d).toBeGreaterThanOrEqual(TX_EX_GAP - 1e-9);
    expect(TX_EX_OFF.tank).toBe(0);
    expect(TX_EX_SPAN.tank[1]).toBe(TANK.y1);
    expect(TX_EX_SPAN.core).toEqual([CORE.y0, CORE.y1]);
    expect(TX_EX_SPAN.lvWinding).toEqual([WIND.y0, WIND.y1]);
    expect(TX_EX_SPAN.conservator[1]).toBeCloseTo(CONS.y + CONS.r, 9);
  });
  it('every part moves with a group; one pin per group while apart', () => {
    for (const s of TX_SPOTS) expect(TX_EX_ORDER).toContain(TX_PART_EX[s.id]);
    const ids = TX_PARTS.map((p) => p.id) as string[];
    for (const m of TX_EX_MAIN) expect(ids).toContain(m);
    expect(new Set(TX_EX_MAIN.map((m) => TX_PART_EX[m as keyof typeof TX_PART_EX]))).toEqual(new Set(TX_EX_ORDER));
  });
});

describe('RMU exploded view', () => {
  it('groups move apart back to front along z with a clear gap; spans follow the model', () => {
    for (const d of gap(RMU_EX_ORDER, RMU_EX_SPAN, RMU_EX_OFF)) expect(d).toBeGreaterThanOrEqual(RMU_EX_GAP - 1e-9);
    expect(RMU_EX_SPAN.tank[0]).toBe(RT.z0);
    expect(RMU_EX_SPAN.tank[1]).toBeGreaterThan(RT.z1);
    expect(RMU_EX_SPAN.shell[0]).toBeLessThanOrEqual(-D / 2);
    expect(RMU_EX_SPAN.cable[0]).toBeLessThan(BUSH.z);
    expect(RMU_EX_SPAN.front[1]).toBeGreaterThan(FRONT);
  });
  it('every listed part of both tees moves with a group; one pin per group while apart', () => {
    for (const tee of ['fuse', 'cb'] as const) for (const p of parts(tee)) expect(RMU_EX_ORDER, p.id).toContain(RMU_PART_EX[p.id]);
    const ids = parts('fuse').map((p) => p.id);
    for (const m of RMU_EX_MAIN) expect(ids).toContain(m);
    // the enclosure has no listed part of its own (the gauge is on the tank, review r1 I-2)
    expect(new Set(RMU_EX_MAIN.map((m) => RMU_PART_EX[m]))).toEqual(new Set(RMU_EX_ORDER.filter((g) => g !== 'shell')));
    expect(RMU_EX_MAIN.length).toBe(RMU_EX_ORDER.length - 1);
  });
  it('the gas pressure gauge moves with the SF6 tank and rests on its front face when apart (review r1 I-2)', () => {
    expect(RMU_PART_EX.gauge).toBe('tank');
    expect(RMU_PART_DZ.gauge).toBe(RMU_GAUGE_DZ);
    // the bezel's back (FRONT - 0.002 in the model) lands 0-10 mm in front of the tank's front face, and inside the tank's span
    const back = FRONT - 0.002 + RMU_GAUGE_DZ, front = FRONT + 0.019 + RMU_GAUGE_DZ;
    expect(back).toBeGreaterThanOrEqual(RT.z1);
    expect(back - RT.z1).toBeLessThan(0.01);
    expect(front).toBeLessThanOrEqual(RMU_EX_SPAN.tank[1]);
  });
});

describe('the exploded views name their parts as the glossary does', () => {
  // each group's name → the glossary terms that define it (public, generic names)
  const TX_TERMS: Record<string, string[]> = {
    conservator: ['Conservator'], cover: ['Bushing', 'Off-circuit tap changer (de-energised, DETC)'], hvWinding: ['Winding (LV, MV)'], lvWinding: ['Winding (LV, MV)'],
    core: ['Core (three-limb)'], tank: ['Transformer tank'],
  };
  const RMU_TERMS: Record<string, string[]> = {
    front: ['Operating mechanism', 'Mimic diagram', 'Voltage presence indicating system (VPIS)'], cable: ['Cable compartment', 'Bushing', 'Earth bar'], fuse: ['MV fuse (fuse-switch)', 'Fuse canister', 'Vacuum interrupter'], switch: ['Three-position switch'],
    earthing: ['Earthing switch (earthing contacts)'], busbar: ['Busbar'], tank: ['SF6 gas tank'], shell: ['Enclosure'],
  };
  const terms = new Set(GLOSSARY.map((g) => g.en));
  it('every group has a glossary entry, and every name is in both languages', () => {
    for (const [g, ts] of [...Object.entries(TX_TERMS), ...Object.entries(RMU_TERMS)]) for (const t of ts) expect(terms.has(t), `${g}: ${t}`).toBe(true);
    expect(Object.keys(TX_EX_NAMES).sort()).toEqual(Object.keys(TX_TERMS).sort());
    for (const tee of ['fuse', 'cb'] as const) expect(Object.keys(exNames(tee)).sort()).toEqual(Object.keys(RMU_TERMS).sort());
    for (const n of [...Object.values(TX_EX_NAMES), ...Object.values(exNames('fuse')), ...Object.values(exNames('cb'))]) { expect(n.ar).toMatch(/[؀-ۿ]/); expect(n.en.length).toBeGreaterThan(3); }
    for (const g of GLOSSARY) { expect(g.def_ar).toMatch(/[؀-ۿ]/); expect(`${g.en}${g.ar}${g.def_en}${g.def_ar}`).not.toMatch(/[–—]/); }
  });
});
