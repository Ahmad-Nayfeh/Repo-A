/** Cable lab numbers equal docs/labs/cable.md (engine-computed); the tables equal the re-read sources. */
import { describe, it, expect } from 'vitest';
import { K_AL, K_CU, GAME, GAME40, C2, C2W, C3X, C5, C5W, C5_EXACT, C6L, SC_2KM, T_2KM, C8, C8W, DESIGN, C10, s1, s3, screen, size, lay, tClear } from '../../src/lab/cable/model';
import { q1, q2, q3, distinct } from '../../src/lab/cable/CableLab';
import { C1, C3, C4, C6, C7, C9, Q4, Q5, S } from '../../src/lab/cable/strings';
import { ampacity, voltageDrop, minSection, factorAt, withstandKA, ratingAt } from '../../src/engine/cable';
import { SCC, DPS, CB, SECTIONS } from '../../src/data/cables';
import { CABLE_3x300AL } from '../../src/data/params';
import { splitmix32 } from '../../src/engine/rng';

describe('cable lab (docs/labs/cable.md)', () => {
  it('tables as printed (SCC pp. 79–82, 151, 155, 157; DPS Tables 1.3, 1.5–1.9) and the chips\' status', () => {
    expect(SECTIONS.map((s) => SCC.amps[s])).toEqual([171, 203, 232, 260, 294, 340, 384]);
    expect(factorAt(SCC.ground, 35)).toBe(0.95); expect(factorAt(SCC.soilLarge, 2.0)).toBe(0.82); expect(factorAt(SCC.soilSmall, 2.0)).toBe(0.84);
    expect(factorAt(SCC.depth, 1.0)).toBe(0.98); expect(SCC.group[2]![0]).toBe(0.8); expect(SCC.group[6]![4]).toBe(0.79);
    expect(() => factorAt(SCC.ground, 37)).toThrow();
    expect([DPS.amps300Al, DPS.vdPrimaryPct, factorAt(DPS.ground, 40)]).toEqual([300, 1.5, 0.95]);
    expect([GAME.r, GAME.x, GAME.i35, GAME.i40, GAME.screen1s]).toEqual([CABLE_3x300AL.rOp, CABLE_3x300AL.x, 300, 278, 7.0]);
    expect([CB.scc.status, CB.sccF.status, CB.dps.status, CB.vd.status, CB.band.status]).toEqual(['V', 'V', 'V', 'V', 'V']);
    expect([CB.game40.status, CB.k949.status, CB.screen.status, CB.relay.status]).toEqual(['D', 'D', 'A', 'A']);
    expect(CB.game40.value).toBe(278);
  });
  it('screen 1: C2 293.15 A (W-01 384, W-02 288.0, W-03 314.9/364.8, W-04 300); C3 234.5 A; 40 °C 277.7 (game 278) vs 285', () => {
    expect(C2).toBeCloseTo(293.15, 2);
    expect(C2W.none).toBe(384); expect(C2W.sum).toBeCloseTo(288.0, 6); expect(C2W.soil).toBeCloseTo(314.88, 2); expect(C2W.ground).toBeCloseTo(364.8, 6); expect(C2W.dps).toBe(300);
    for (const w of Object.values(C2W)) expect(Math.abs(w - C2) / C2).toBeGreaterThan(0.015);
    expect(C3X).toBeCloseTo(234.52, 2);
    expect(GAME40.scc).toBeCloseTo(277.72, 2); expect(Math.round(GAME40.scc)).toBe(GAME.i40); expect(GAME40.dps).toBeCloseTo(285, 9);
    const c = s1(300, lay(35, 2.0, 1.0)).curve; expect(c[0]![1]).toBeGreaterThan(c[c.length - 1]![1]);
  });
  it('screen 2: C5 2.521 % (W-05 1.456, W-06 1.664, W-07 4.367, W-08 2.5455); exact 2.55 %; C6 limit at 2.38 km', () => {
    expect(C5).toBeCloseTo(2.5212, 4); expect(C5W.noRt3).toBeCloseTo(1.4556, 4); expect(C5W.rOnly).toBeCloseTo(1.6643, 4); expect(C5W.phase).toBeCloseTo(4.3668, 4); expect(C5W.zAbs).toBeCloseTo(2.5455, 4);
    for (const w of Object.values(C5W)) expect(Math.abs(w - C5) / C5).toBeGreaterThan(0.0075);
    expect(C5_EXACT).toBeGreaterThan(C5); expect(C5_EXACT - C5).toBeLessThan(0.05);
    expect(C6L).toBeCloseTo(2.380, 3);
    expect(voltageDrop(200, 2, 0.209, 0.11, 0.9, 13.8).approxPct).toBeCloseTo(1.1851, 4); // E2
  });
  it('screen 3: k Al 94.48, Cu 143.1; fault 11.37 kA cleared at 0.2867 s; C8 64.43 mm² (W-09 34.5, W-10 120.3, W-11 42.5)', () => {
    expect(K_AL).toBeCloseTo(94.48, 2); expect(K_CU).toBeCloseTo(143.08, 1);
    expect(Math.abs(K_AL / 1000 / SCC.alKA1sPerMm2 - 1)).toBeLessThan(0.01); // SCC p. 82: 0.0937·S kA for 1 s (0.8 % apart)
    expect(T_2KM).toBeCloseTo(0.2867, 4); expect(SC_2KM).toBe(11369);
    expect(C8).toBeCloseTo(64.43, 2); expect(C8W.t).toBeCloseTo(34.50, 2); expect(C8W.t1).toBeCloseTo(120.33, 2); expect(C8W.cu).toBeCloseTo(42.55, 2);
    expect(withstandKA(K_AL, 70, T_2KM)).toBeCloseTo(12.35, 2); expect(ratingAt(7, 0.25)).toBe(14);
    // the screen: earth-fault current at the earth element's time (sim.ts doTrip), not the phase-fault time (review CABLE-I3)
    expect(screen(1).t).toBeCloseTo(0.42202, 5); expect(screen(1).allowedKA).toBeCloseTo(10.775, 3); expect(screen(1).ok).toBe(true);
    expect(s3(300, 18, 0.05, 1).screenT).toBe(s3(300, 1, 3, 1).screenT); // the phase-fault current and time do not enter
    expect(s3(300, 1, 1, 13).screenOk).toBe(true); expect(s3(300, 1, 1, 13.5).screenOk).toBe(false); // 7.0/√0.2867 = 13.07 kA
    expect(s3(300, 1, 1, 0.5).screenT).toBeCloseTo(0.63444, 5);
    expect(minSection(15, 0.5, K_AL)).toBeCloseTo(112.26, 2); // E3
  });
  it('screen 4: 188.3 A; 70–185 fail at least one check, 240 mm² is the smallest that passes all three', () => {
    expect(C10.iA).toBeCloseTo(188.27, 2); expect(DESIGN.tS).toBeCloseTo(tClear(20000), 12);
    expect(C10.pick).toBe(240);
    const r = Object.fromEntries(C10.rows.map((q) => [q.s, q]));
    expect(r[185]!.amp).toBe(false); expect(r[185]!.vd).toBe(true);
    expect(r[150]!.vd).toBe(false); expect(r[95]!.sc).toBe(false); expect(r[120]!.sc).toBe(true);
    expect(r[240]!.iz).toBeCloseTo(204.16, 2); expect(r[300]!.ok).toBe(true);
    expect(size({ ...DESIGN, sKVA: 20000 }).pick).toBeNull();
  });
  it('E1: 240 mm², 45 °C, 1.5 K·m/W, 1.25 m → 255.24 A', () => {
    expect(ampacity(240, lay(45, 1.5, 1.25)).iz).toBeCloseTo(255.24, 2);
  });
  it('MCQ keys and wrong-answer feedback for every wrong option', () => {
    for (const [q, key] of [[C1, 'b'], [C3, 'c'], [C4, 'a'], [C6, 'b'], [C7, 'c'], [C9, 'b'], [Q4, 'b'], [Q5, 'a']] as const) {
      expect(q.answer).toBe(key);
      for (const o of q.options) if (o.id !== key) expect(q.wrong[o.id]).toBeDefined();
    }
  });
  it('seeded Q1–Q3: finite answers, clean stems, never a Try item or a worked example', () => {
    for (let s = 1; s < 2000; s++) for (const make of [q1, q2, q3]) {
      const g = splitmix32(s * 7919); const q = make(() => g() / 4294967296);
      expect(Number.isFinite(q.answer) && q.answer > 0).toBe(true);
      expect(distinct(q)).toBe(true); // every wrong model ≥ 3 % from the key (review CABLE m-2)
      expect(q.prompt.ar + q.prompt.en + q.solution).not.toMatch(/NaN|undefined|\d\.\d{7,}/);
      if (make === q1) { expect(Math.abs(q.answer - C2)).toBeGreaterThan(0.01); expect(Math.abs(q.answer - GAME40.scc)).toBeGreaterThan(0.01); }
      if (make === q2) expect(Math.abs(q.answer - 1.18509)).toBeGreaterThan(1e-4);
    }
  });
  it('the screen-later note names its screen', () => { expect(S.later.en).toContain('{n}'); expect(S.later.ar).toContain('{n}'); });
});
