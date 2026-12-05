/** Load lab numbers equal docs/labs/load.md (engine-computed on the unchanged IEC 60076-7 model). */
import { describe, it, expect } from 'vitest';
import { s1, s2, day, D0, DAY0, C2, C2W, C4, C4W, C5, C5W, C7, C8, C8W, C9, C10, steps, params, fleet, KIOSK } from '../../src/lab/load/model';
import { q1, q2, q3, q4 } from '../../src/lab/load/LoadLab';
import { C1, C3, C6, C7 as C7Q, C9 as C9Q, C10 as C10Q, Q5, Q6 } from '../../src/lab/load/strings';
import { ambientAt, evKW, steady, secOnan, withEvKVA, lossOfLifeHours } from '../../src/engine/loading';
import { IEC_DISTRIBUTION_ONAN } from '../../src/engine/thermal';
import { splitmix32 } from '../../src/engine/rng';
import { LD } from '../../src/data/constants';
import { TRAFOS } from '../../src/data/params';

describe('load lab (docs/labs/load.md)', () => {
  it('parameters: SEC rises on IEC Table 5 distribution ONAN, R = Pk/P0 of the SEC 500 kVA, Kraft paper; sources', () => {
    const p = params(false), t = TRAFOS.find((x) => x.id === 'T500')!;
    expect(p).toEqual({ ...IEC_DISTRIBUTION_ONAN, dThetaOr: 45, dThetaHr: 18, R: t.pkkW / t.p0kW });
    expect(p.R).toBeCloseTo(6.2667, 4); expect(p.paper).toBe('kraft');
    expect(params(true).dThetaOr).toBe(52.5); expect(KIOSK).toBe(7.5);
    expect(steady(p, 1, 35).thetaH).toBeCloseTo(98, 12); // SEC rating basis by construction
    for (const x of [LD.secRise, LD.onan, LD.ageing, LD.limits, LD.kiosk]) expect(x.status).toBe('V');
    expect(LD.riyadh.status).toBe('Vs'); expect(LD.grad.status).toBe('D'); expect(LD.ev.status).toBe('D');
    for (const x of [LD.dayShape, LD.loadShape, LD.evDay]) expect(x.status).toBe('A');
  });
  it('screen 1: C2 106.4 °C (98, 88.4, 141.4, 121.4 wrong); ambient adds one to one (C1)', () => {
    expect(C2).toBeCloseTo(106.4, 9);
    expect(C2W).toEqual({ rated: 98, noGrad: 88.4, addRated: 141.4, iecRef: expect.closeTo(121.4, 9) });
    for (const K of [0.5, 1, 1.3]) expect(s1(K, 45, true).thetaH - s1(K, 35, true).thetaH).toBeCloseTo(10, 9);
  });
  it('screen 2: C4 V(107) = 2.828 (W 2.5, 1.5, 0.734, 1.866); C5 19 h (W average 14.27, 24, 8); table points', () => {
    expect(C4).toBeCloseTo(2.8284, 4); expect(C4W.up).toBeCloseTo(0.7340, 4); expect(C4W.ten).toBeCloseTo(1.8661, 4);
    for (const w of Object.values(C4W)) expect(Math.abs(w - C4) / C4).toBeGreaterThan(0.03);
    expect(C5).toBeCloseTo(19, 9); expect(C5W.avg).toBeCloseTo(14.2705, 3);
    expect(s2(104).v).toBeCloseTo(2, 9); expect(s2(98).vUp).toBeCloseTo(0.2817, 4); expect(s2(140).v).toBeCloseTo(128, 6);
  });
  it('screen 3: the base day peaks at 98.9 °C near 16:43; loss of life 0.348 day; heatwave +5 K gives ×2^(5/6) = 1.782 (C6, C7)', () => {
    expect(D0.maxH).toBeCloseTo(98.905, 2); expect(D0.atMin).toBeGreaterThanOrEqual(16 * 60); expect(D0.atMin).toBeLessThanOrEqual(17 * 60);
    expect(D0.lolMin / 1440).toBeCloseTo(0.3482, 3); expect(D0.maxK).toBeCloseTo(0.9, 9);
    expect(C7).toBeCloseTo(Math.pow(2, 5 / 6), 6);
    expect(ambientAt(300, 29.4, 43.4)).toBeCloseTo(29.4, 9); expect(ambientAt(900, 29.4, 43.4)).toBeCloseTo(43.4, 9); expect(ambientAt(600, 29.4, 43.4)).toBeCloseTo(36.4, 9);
  });
  it('screen 4: C8 496.9 kVA (W 510, 464.5, 474); C9 ×7.1; C10 106.4 °C on arrival vs 99.0 °C managed vs 98.9 °C none', () => {
    expect(C8).toBeCloseTo(496.89, 2); expect(C8W.arith).toBe(510); expect(C8W.slow).toBeCloseTo(464.54, 2);
    expect(C9).toBeCloseTo(7.111, 3);
    expect(C10.now.maxH).toBeCloseTo(106.44, 1); expect(C10.managed.maxH).toBeCloseTo(99.03, 1); expect(C10.none.maxH).toBeCloseTo(98.90, 1);
    expect(C10.now.atMin).toBeGreaterThan(19.5 * 60); expect(C10.now.atMin).toBeLessThan(20.5 * 60);
    expect(C10.managed.maxH - C10.none.maxH).toBeLessThan(0.5); expect(C10.now.maxH - C10.none.maxH).toBeGreaterThan(7);
  });
  it('EV energy is conserved: each car gets 10 kWh in both modes, with wrap past midnight', () => {
    for (const mode of ['now', 'managed'] as const) for (const kw of [7.4, 11]) {
      const f = fleet(37, kw, mode); let e = 0;
      for (let m = 0; m < 1440; m++) e += evKW(m, f) / 60;
      expect(e).toBeCloseTo(370, 6);
    }
    expect(evKW(1439, { n: 1, kw: 11, kwh: 10, start: 1430, span: 0 })).toBeCloseTo(11, 9);
    expect(evKW(30, { n: 1, kw: 11, kwh: 10, start: 1430, span: 0 })).toBeCloseTo(11, 9); // 54.5 min run: 23:50 → 00:44.5
  });
  it('the day is periodic (warm-up removes the start) and a constant day equals the steady state', () => {
    const p = secOnan(0.75, 4.7);
    const r = day({ ...DAY0, n: 20 });
    expect(Math.abs(r.thetaO[0]! - r.thetaO[1439]!)).toBeLessThan(0.5);
    expect(steady(p, 0.9, 40).thetaH).toBeCloseTo(40 + 45 * Math.pow((1 + 0.81 * p.R) / (1 + p.R), 0.8) + 18 * Math.pow(0.9, 1.6), 9);
  });
  it('«افهم»: E1 K 0.8 at 40 °C → 86.02 °C, V 0.251; E2 K 1.2 at 30 °C', () => {
    const e1 = steps(0.8, 40); expect(e1.h).toBeCloseTo(86.020, 3); expect(e1.v).toBeCloseTo(0.2506, 4);
    const e2 = steps(1.2, 30); expect(e2.h).toBeGreaterThan(110); expect(Math.abs(e2.v - C4)).toBeGreaterThan(0.5);
    expect(lossOfLifeHours([[24, 98]])).toBeCloseTo(24, 12);
    expect(withEvKVA(100, 1, 0)).toBeCloseTo(100, 12);
  });
  it('MCQ keys and wrong-answer feedback for every wrong option', () => {
    for (const [q, key] of [[C1, 'a'], [C3, 'b'], [C6, 'b'], [C7Q, 'b'], [C9Q, 'c'], [C10Q, 'b'], [Q5, 'b'], [Q6, 'b']] as const) {
      expect(q.answer).toBe(key);
      for (const o of q.options) if (o.id !== key) expect(q.wrong[o.id]).toBeDefined();
    }
  });
  it('seeded Q1–Q4: finite answers, clean stems, never the Try item, wrong answers apart from the key', () => {
    for (let s = 1; s < 2000; s++) for (const make of [q1, q2, q3, q4]) {
      const g = splitmix32(s * 7919); const q = make(() => g() / 4294967296);
      expect(Number.isFinite(q.answer) && q.answer > 0).toBe(true);
      expect(q.prompt.ar + q.prompt.en + q.solution).not.toMatch(/NaN|undefined|\d\.\d{7,}/);
      expect(q.prompt.en).not.toMatch(/^Hot-spot 107 °C/);
      expect(q.prompt.en).not.toMatch(/110 °C for 2 hours and 92 °C/);
      expect(q.prompt.en).not.toMatch(/carries 400 kVA .* 10 cars .* 11 kW/);
      // review LOAD m-2: every wrong model at least 4 × the tolerance from the key (at most 3 %, at least 1 %), so none is
      // graded right, or wrong without its note
      for (const w of q.wrong) expect(Math.abs(w.value - q.answer) / q.answer, `${q.prompt.en} ${w.value}`).toBeGreaterThanOrEqual(Math.min(0.03, Math.max(4 * q.tol, 0.01)));
    }
  });
});
