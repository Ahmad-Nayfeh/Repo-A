import { describe, it, expect } from 'vitest';
import { tourStep, TOUR_OFF, type Tour } from '../../src/rmu/tour';
import { CABLE_MAIN, CABLE_TOUR, RMU_MAIN, RMU_TOUR, SUB_MAIN, SUB_TOUR, TX_MAIN, TX_TOUR } from '../../src/rmu/tours';
import { parts } from '../../src/rmu/strings';
import { TX_PARTS } from '../../src/rmu/txStrings';
import { CABLE_PARTS } from '../../src/rmu/cableStrings';
import { SUB_PARTS } from '../../src/rmu/subStrings';
import { SUB_SPOTS } from '../../src/three/sub/model';
import { TX_SPOTS } from '../../src/three/tx/model';

/** D-096 B3: guided tours (stepper and data) and B1's main-part lists. */
// orbit limits of each scene's controls (src/three/*: minDistance / maxDistance, min/max polar angle)
const LIMITS = {
  rmu: { min: 0.6, max: 7, polMin: 0.15, polMax: 1.52 },
  tx: { min: 0.8, max: 8, polMin: 0.12, polMax: 1.52 },
  cable: { min: 0.45, max: 10, polMin: 0.08, polMax: 1.56 },
  sub: { min: 1.2, max: 14, polMin: 0.1, polMax: 1.5 },
};
const TOURS: [keyof typeof LIMITS, Tour, string[], string[]][] = [
  ['rmu', RMU_TOUR, [...parts('fuse'), ...parts('cb')].map((p) => p.id), RMU_MAIN],
  ['tx', TX_TOUR, TX_PARTS.map((p) => p.id), TX_MAIN],
  ['cable', CABLE_TOUR, CABLE_PARTS.map((p) => p.id), CABLE_MAIN],
  ['sub', SUB_TOUR, SUB_PARTS.map((p) => p.id), SUB_MAIN],
];

describe('tour stepper', () => {
  it('start → stop 1; next and back stay inside; next on the last stop ends; back on stop 1 stays', () => {
    let s = tourStep(TOUR_OFF, 'start', 5);
    expect(s).toEqual({ on: true, i: 0 });
    expect(tourStep(s, 'prev', 5)).toEqual({ on: true, i: 0 });
    for (let k = 1; k < 5; k++) { s = tourStep(s, 'next', 5); expect(s).toEqual({ on: true, i: k }); }
    expect(tourStep(s, 'next', 5)).toEqual(TOUR_OFF);
    expect(tourStep(s, 'prev', 5)).toEqual({ on: true, i: 3 });
    expect(tourStep(s, 'end', 5)).toEqual(TOUR_OFF);
    expect(tourStep(TOUR_OFF, 'prev', 5)).toEqual(TOUR_OFF);
    expect(tourStep(TOUR_OFF, 'next', 5)).toEqual({ on: true, i: 0 });
    expect(tourStep(TOUR_OFF, 'start', 0)).toEqual(TOUR_OFF);
  });
});

describe('tour data', () => {
  for (const [id, tour, ids, main] of TOURS) {
    it(`${id}: 4 to 6 stops, unique, both languages, short captions, parts exist, cameras inside the orbit limits`, () => {
      expect(tour.stops.length).toBeGreaterThanOrEqual(4);
      expect(tour.stops.length).toBeLessThanOrEqual(6);
      expect(new Set(tour.stops.map((s) => s.id)).size).toBe(tour.stops.length);
      const L = LIMITS[id];
      for (const s of tour.stops) {
        expect(s.caption.ar, s.id).toMatch(/[؀-ۿ]/);
        expect(s.caption.en.length, s.id).toBeGreaterThan(20);
        expect(s.caption.ar.length, `${id}.${s.id} stays short`).toBeLessThanOrEqual(170);
        if (s.part) expect(ids, s.id).toContain(s.part);
        const [x, y, z] = s.cam.dir, n = Math.hypot(x, y, z);
        expect(n).toBeGreaterThan(0.5);
        const polar = Math.acos(y / n);
        expect(polar, `${id}.${s.id} polar`).toBeGreaterThanOrEqual(L.polMin);
        expect(polar, `${id}.${s.id} polar`).toBeLessThanOrEqual(L.polMax);
        expect(s.cam.d).toBeGreaterThanOrEqual(L.min);
        expect(s.cam.d).toBeLessThanOrEqual(L.max);
        if (s.cut !== undefined) { expect(s.cut).toBeGreaterThanOrEqual(0); expect(s.cut).toBeLessThanOrEqual(1); }
        if (s.explode !== undefined) { expect(s.explode).toBeGreaterThanOrEqual(0); expect(s.explode).toBeLessThanOrEqual(1); }
      }
    });
    it(`${id}: main parts exist and about five show at once`, () => {
      for (const m of main) expect(ids, m).toContain(m);
      expect(main.length).toBeGreaterThanOrEqual(5);
      expect(main.length).toBeLessThanOrEqual(7);
    });
  }
  it('inside main parts: no more than five pins in the closed view of each exhibit', () => {
    const rmuInside = new Set(parts('fuse').filter((p) => p.inside).map((p) => p.id));
    expect(RMU_MAIN.filter((m) => !rmuInside.has(m)).length).toBeLessThanOrEqual(5);
    const txInside = new Set(TX_SPOTS.filter((s) => s.inside).map((s) => s.id));
    expect(TX_MAIN.filter((m) => !txInside.has(m as never)).length).toBeLessThanOrEqual(5);
    const subInside = new Set(SUB_SPOTS.filter((s) => s.inside).map((s) => s.id));
    expect(SUB_MAIN.filter((m) => !subInside.has(m as never)).length).toBeLessThanOrEqual(5);
  });
  it('safety sentences in the tours repeat the cards: tap changer de-energised, isolated, proved dead and earthed; a cable dead only once isolated, proved and earthed', () => {
    const tap = TX_TOUR.stops.find((s) => s.part === 'tap')!.caption;
    for (const w of ['مفصول', 'معزول', 'غياب الجهد', 'مؤرَّض', 'مخوَّل']) expect(tap.ar).toContain(w);
    expect(tap.en).toMatch(/de-energised.*isolated.*proved dead.*earthed.*authorised/);
    const cab = CABLE_TOUR.stops.find((s) => s.id === 'top')!.caption;
    expect(cab.en).toMatch(/isolated at every end, proved dead and earthed at every end/);
  });
});
