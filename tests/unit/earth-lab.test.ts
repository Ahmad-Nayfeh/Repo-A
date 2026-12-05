/** Earthing lab numbers equal docs/labs/earth.md §11 (engine-computed); rules of src/engine/earth.ts; no shock criterion. */
import { describe, it, expect } from 'vitest';
import { epr, hemiRadius, surfaceV, touchV, stepV, rodR, wrong } from '../../src/engine/earth';
import { log } from '../../src/engine/math/dmath';
import * as M from '../../src/lab/earth/model';
import { q1, q2, q3, Q1_CASES, Q2_CASES, Q3_CASES, e1Steps, e2Steps, e3Steps } from '../../src/lab/earth/EarthLab';
import { S, C1, C3, C4, C6, C7, C9, C10, C11, C12, C13, Q4, Q5 } from '../../src/lab/earth/strings';
import { splitmix32 } from '../../src/engine/rng';
import { EA } from '../../src/data/constants';
import { LAB_SKILLS } from '../../src/map/places';
import { GENS } from '../../src/review/bank';
import { optionOrder } from '../../src/lab/kit/teach';

const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

describe('earth engine', () => {
  it('the deterministic log gives the known values the rod formula needs', () => {
    expect(log(1500)).toBeCloseTo(7.313220387090301, 14);
    expect(log(1200)).toBeCloseTo(7.090076835776092, 14);
    expect(log(600)).toBeCloseTo(6.396929655216146, 14);
    expect(log(2400)).toBeCloseTo(7.783224016336037, 14);
  });
  it('hemisphere: R = ρ/(2πr₀) round-trips, V(r₀) = EPR, V inside the electrode stays at EPR', () => {
    const r0 = hemiRadius(100, 5);
    expect(100 / (2 * Math.PI * r0)).toBeCloseTo(5, 12);
    expect(surfaceV(100, 855, r0, r0)).toBeCloseTo(epr(855, 5), 9);
    expect(surfaceV(100, 855, r0 / 2, r0)).toBeCloseTo(epr(855, 5), 9);
    expect(touchV(100, 855, 5, 0)).toBeCloseTo(0, 9);
  });
  it('step voltage falls with distance; resistance is proportional to ρ', () => {
    expect(stepV(100, 855, 5, 5)).toBeGreaterThan(stepV(100, 855, 5, 10));
    expect(rodR(1000, 2.4, 0.008) / rodR(100, 2.4, 0.008)).toBeCloseTo(10, 12);
  });
});

describe('earth lab numbers (spec §11)', () => {
  it('V-01 fault currents and clearing time from the engine', () => {
    expect(M.I_NER).toBeCloseTo(855, -0.5); expect(rel(M.I_NER, 855)).toBeLessThan(0.001);
    expect(rel(M.I_SOLID, 5000)).toBeLessThan(0.002); expect(rel(M.I_BUS, 1008)).toBeLessThan(0.001);
    expect(M.relayT(M.I_NER)).toBeCloseTo(0.395, 3); expect(M.T_CB).toBe(0.06);
    expect(M.relayT(M.I_NER) + M.T_CB).toBeCloseTo(0.455, 3); // bolted (the sc and idmt labs' case)
    expect(rel(M.I_3PH, 11370)).toBeLessThan(0.001);
  });
  it('V-01b the electrode in the loop (EARTH-I1): 3I₀ = 3E/|Z1 + Z2 + Z0 + 3sR_E|', () => {
    expect(M.I_LOOP).toBeCloseTo(556.86, 2); expect(M.I_LOOP_SOLID).toBeCloseTo(1225.88, 2);
    expect(M.s1(2, 'ner', 5, 1).epr).toBeCloseTo(2784.28, 2); expect(M.s1(2, 'ner', 5, 1).pct).toBeCloseTo(34.95, 2);
    expect(M.s1(2, 'solid', 5, 1).epr).toBeCloseTo(6129.42, 2); expect(M.s1(2, 'solid', 5, 1).pct).toBeCloseTo(76.93, 2);
    expect(M.s1(2, 'ner', 25, 1).i3).toBeCloseTo(232.28, 2); expect(M.s1(2, 'ner', 25, 1).epr).toBeCloseTo(5807.0, 1);
    expect(M.relayT(M.I_LOOP) + M.T_CB).toBeCloseTo(0.587, 3);
    expect(M.slg(2, 'ner', 0)).toBe(M.I_NER);
  });
  it('EPR stays below the phase voltage over the whole slider range (0–7 km, 1–25 Ω, 10–100 %, NER and solid)', () => {
    let max = 0;
    for (const e of ['ner', 'solid'] as const) for (let k = 0; k <= 14; k++) for (let r = 1; r <= 25; r++) for (let s = 1; s <= 10; s++) {
      const a = M.s1(k / 2, e, r, s / 10);
      expect(a.epr).toBeLessThan(M.U_PH);
      max = Math.max(max, a.pct);
    }
    expect(max).toBeLessThan(100);
  });
  it('V-02/V-03 C2 2785 V; W-02 928.33, W-03 5000, W-04 56 850; solid 6130 V, ratio 2.201', () => {
    expect(M.C2.key).toBe(2785); expect(M.C2.w02).toBeCloseTo(928.333, 3); expect(M.C2.w03).toBe(5000); expect(M.C2.w04).toBe(56850);
    expect(M.C3.solid).toBe(6130); expect(M.C3.ratio).toBeCloseTo(2.2014, 4);
  });
  it('V-04..V-08 profile, wrong models, touch and step (I_E 557 A)', () => {
    const r0 = hemiRadius(100, 5);
    expect(r0).toBeCloseTo(3.18310, 5);
    const want = [2785.0, 2119.23, 1772.99, 1477.49, 886.49, 443.25, 177.30, 88.65];
    [r0, r0 + 1, 5, 6, 10, 20, 50, 100].forEach((r, k) => expect(surfaceV(100, 557, r, r0)).toBeCloseTo(want[k]!, 2));
    expect(M.C5.key).toBeCloseTo(886.49, 2); expect(M.C5.w07).toBeCloseTo(1300.43, 2); expect(M.C5.w08).toBeCloseTo(443.25, 2);
    expect(M.C6.touch).toBeCloseTo(665.77, 2); expect(M.C6.touch / 2785).toBeCloseTo(0.23906, 5);
    expect(M.C6.s5).toBeCloseTo(295.50, 2); expect(M.C6.s10).toBeCloseTo(80.59, 2); expect(M.C6.s20).toBeCloseTo(21.11, 2);
    expect(M.W06).toBeCloseTo(2619.39, 2);
  });
  it('V-09 touch fraction at ρ 30 / 300', () => {
    expect(M.touchShare(30)).toBeCloseTo(0.51153, 5); expect(M.touchShare(30) * 2785).toBeCloseTo(1424.60, 2);
    expect(M.touchShare(300)).toBeCloseTo(0.094793, 6);
  });
  it('V-10/V-11 Dwight with the radius; W-12, W-13', () => {
    expect(M.C8.key).toBeCloseTo(40.3861, 4); expect(M.C7.r48).toBeCloseTo(22.4913, 4); expect(M.C7.ratio).toBeCloseTo(0.55691, 5);
    expect(M.C8.w12).toBeCloseTo(35.7895, 4); expect(M.C7.w13).toBeCloseTo(20.1930, 4);
    expect([30, 300, 1000].map((r) => M.dwight(r, 2.4))).toEqual([expect.closeTo(12.1158, 4), expect.closeTo(121.158, 3), expect.closeTo(403.861, 3)]);
  });
  it('V-12/V-13 SEC Table 1 exactly; crowding ratios; no SEC value outside the typed cells', () => {
    expect(M.RHOS.map((r) => M.secR(r, 2.4, 1))).toEqual([3.54, 10.62, 17.7, 35.38, 106.2, 177, 354]);
    expect([2, 3, 4, 8, 12].map((n) => M.secR(100, 2.4, n))).toEqual([20.52, 15.2, 12.03, 7.43, 5.31]);
    expect([2, 3, 4, 8, 12].map((n) => Math.round(M.crowd(n) * 1000) / 1000)).toEqual([1.16, 1.289, 1.36, 1.68, 1.801]);
    expect(M.secR(300, 2.4, 4)).toBeUndefined(); expect(M.secR(100, 1.2, 1)).toBeUndefined();
    expect(EA.limits.value).toEqual({ substation: 5, lvPanel: 10 });
  });
  it('V-14..V-16 worked examples', () => {
    expect(M.E1.a).toBe(1200); expect(M.E1.pct).toBeCloseTo(15.061, 3);
    expect(M.E2.r0).toBeCloseTo(1.98944, 5); expect(M.E2.v3).toBeCloseTo(1326.29, 2); expect(M.E2.touch).toBeCloseTo(669.02, 2);
    expect(M.E3.r).toBeCloseTo(66.9853, 4);
    for (const st of [...e1Steps(), ...e2Steps(), ...e3Steps()]) expect(Number.isFinite(st.value)).toBe(true);
    expect(e3Steps().at(-1)!.value).toBeCloseTo(66.9853, 4);
  });
  it('V-17 seeded items: every kept instance has each wrong value ≥ 3 % from the key; C2/C5/C8 instances excluded', () => {
    expect(Q1_CASES.some((c) => c.i === 557 && c.r === 5)).toBe(false);
    expect(Q1_CASES).toHaveLength(35); // capped at half the phase voltage (review EARTH m-5)
    for (const c of Q1_CASES) { expect(c.i * c.r).toBeLessThan(0.5 * M.U_PH); expect(Math.abs(1000 * c.r - c.i * c.r)).toBeGreaterThanOrEqual(0.03 * c.i * c.r); }
    expect(Q3_CASES.some((c) => c.rho === 100 && c.l === 2.4)).toBe(false);
    expect(Q2_CASES.length).toBeGreaterThan(30);
    for (const { rho, i, d } of Q2_CASES) {
      const r0 = hemiRadius(rho, 5), k = surfaceV(rho, i, d, r0);
      expect(d).toBeGreaterThan(r0);
      for (const w of [wrong.edge(rho, i, d, r0), wrong.fullSpace(rho, i, d)]) expect(rel(w, k)).toBeGreaterThanOrEqual(0.03);
    }
    for (let s = 1; s < 300; s++) for (const make of [q1, q2, q3]) {
      const g = splitmix32(s);
      const q = make(() => g() / 4294967296);
      expect(Number.isFinite(q.answer)).toBe(true);
      expect(q.prompt.ar).not.toMatch(/NaN|undefined/);
    }
    for (const id of ['earth.q1', 'earth.q2', 'earth.q3']) expect(GENS.find((x) => x.id === id)?.lab).toBe('earth');
  });
});

describe('earth lab content rules', () => {
  const allText = JSON.stringify(S);
  it('no tolerable-voltage number, body current or probability is printed (O-1; V-18 values stay reserved)', () => {
    for (const v of ['174.16', '174.2', '242.31', '235.72', '327.95', '419 V']) expect(allText).not.toContain(v);
    expect(allText).not.toMatch(/\bmA\b|fibrillation|probability|احتمال/);
  });
  it('the owner banner and the safety card are there in both languages', () => {
    expect(S.banner.ar).toContain('لم يُحدِّد مالك المشروع معيار أمان بعد');
    expect(S.safe.ar).toContain('لا تفصل موصل تأريض عن جهاز حيّ');
    expect(S.safe.ar).toContain('اربط الطرف الأرضي أولًا');
    expect(S.safe.en).toMatch(/earth end first/);
  });
  it('skills, items and option order: every quiz key is a real option, keys are spread over positions', () => {
    expect(LAB_SKILLS.earth).toEqual(['earth.why', 'earth.epr', 'earth.profile', 'earth.rod', 'earth.safe']);
    const qs = [C1, C3, C4, C6, C7, C9, C10, C11, C12, C13, Q4, Q5];
    const pos = qs.map((q) => optionOrder(q).findIndex((o) => o.id === q.answer));
    for (const p of pos) expect(p).toBeGreaterThanOrEqual(0);
    expect(new Set(pos).size).toBeGreaterThan(1);
  });
});
