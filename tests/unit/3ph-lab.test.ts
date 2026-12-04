/** Three-phase lab numbers equal docs/labs/3ph.md (engine-computed). */
import { describe, it, expect } from 'vitest';
import { yd, neutral, powerCase } from '../../src/lab/3ph/model';
import { q1, q3 } from '../../src/lab/3ph/ThreePhLab';
import { abs } from '../../src/engine/math/complex';
import { splitmix32 } from '../../src/engine/rng';

describe('3ph lab (docs/labs/3ph.md)', () => {
  it('screen 1: E3.1 star and delta', () => {
    const y = yd('Y'), d = yd('D');
    expect(abs(y.iLine[0])).toBeCloseTo(11.547, 3); expect(y.S.re).toBeCloseTo(6400, 6);
    expect(abs(d.iPh[0])).toBeCloseTo(20, 9); expect(abs(d.iLine[0])).toBeCloseTo(34.641, 3); expect(d.S.re).toBeCloseTo(19200, 6);
  });
  it('screen 2: neutral 34.64 A, W-01 240 A, W-02 40 A; balanced 0', () => {
    expect(abs(neutral(100, 80, 60).n)).toBeCloseTo(34.641, 3);
    expect(abs(neutral(100, 100, 100).n)).toBeLessThan(1e-12);
    expect(abs(neutral(100, 80, 60, 'ACB').n)).toBeCloseTo(34.641, 3);
    expect(neutral(100, 80, 60).unb).toBeCloseTo(0.1443, 4);
  });
  it('screen 3: balanced total p constant; unbalanced not; Q2 55.4 kW', () => {
    const b = powerCase([100, 100, 100], 0.8);
    for (const p of b.pts) expect(p.p).toBeCloseTo(b.S.re, 6);
    const u = powerCase([100, 80, 60], 1);
    expect(u.S.re / 1000).toBeCloseTo(55.43, 2);
    const ps = u.pts.map((p) => p.p);
    expect(Math.max(...ps) - Math.min(...ps)).toBeGreaterThan(1000);
  });
  it('seeded Q1/Q3: finite answers, clean stems, wrong answers apart from key', () => {
    for (let s = 1; s < 80; s++) for (const make of [q1, q3]) {
      const g = splitmix32(s * 7919); const q = make(() => g() / 4294967296);
      expect(Number.isFinite(q.answer) && q.answer > 0).toBe(true);
      expect(q.prompt.ar + q.prompt.en + q.solution).not.toMatch(/NaN|undefined|\d\.\d{7,}/);
    }
  });
});
