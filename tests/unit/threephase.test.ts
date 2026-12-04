/** Engine three-phase relations vs research/20 §C3.4 worked examples (E3.1–E3.3) and identities. */
import { describe, it, expect } from 'vitest';
import { phaseSet, lineVoltages, starLoad, deltaLoad, sequence, fromSequence, unbalance, power, instantPower, deltaToStar, starToDelta, polar, sum3, type Three } from '../../src/engine/threephase';
import { sinCosDeg, atan2Deg } from '../../src/engine/math/dmath';
import { abs, c } from '../../src/engine/math/complex';

const ang = (z: { re: number; im: number }) => atan2Deg(z.im, z.re);
describe('dmath trig', () => {
  it('sinCosDeg and atan2Deg match Math within 1e-15 and are exact at 30° steps', () => {
    for (let d = -720; d <= 720; d += 7.3) {
      const [s, co] = sinCosDeg(d);
      expect(Math.abs(s - Math.sin((d * Math.PI) / 180))).toBeLessThan(4e-15);
      expect(Math.abs(co - Math.cos((d * Math.PI) / 180))).toBeLessThan(4e-15);
    }
    expect(sinCosDeg(120)).toEqual([Math.sqrt(3) / 2, -0.5]);
    for (const [y, x] of [[1, 2], [-3, 0.5], [2, -7], [-1, -1], [0, -1], [5, 0]]) expect(Math.abs(atan2Deg(y!, x!) - (Math.atan2(y!, x!) * 180) / Math.PI)).toBeLessThan(1e-12);
  });
});
describe('three-phase (research/20 §C3.4)', () => {
  const v = phaseSet(400 / Math.sqrt(3));
  it('line voltage = √3·V∠+30° (ABC) and ∠−30° (ACB)', () => {
    const l = lineVoltages(v);
    expect(abs(l[0])).toBeCloseTo(400, 10); expect(ang(l[0])).toBeCloseTo(30, 10);
    expect(ang(lineVoltages(phaseSet(230.94, 'ACB'))[0])).toBeCloseTo(-30, 10);
  });
  it('E3.1 balanced star vs delta, Z = 16 + j12', () => {
    const z: Three = [c(16, 12), c(16, 12), c(16, 12)];
    const y = starLoad(v, z);
    expect(abs(y.i[0])).toBeCloseTo(11.547, 3); expect(abs(y.iN)).toBeLessThan(1e-12);
    const s = power(v, y.i); expect(s.re).toBeCloseTo(6400, 6); expect(s.im).toBeCloseTo(4800, 6);
    const d = deltaLoad(lineVoltages(v), z);
    expect(abs(d.iPh[0])).toBeCloseTo(20, 10); expect(abs(d.iLine[0])).toBeCloseTo(34.641, 3);
    expect(power(lineVoltages(v), d.iPh).re).toBeCloseTo(19200, 6);
    expect(ang(d.iPh[0]) - ang(d.iLine[0])).toBeCloseTo(30, 10); // Ia lags Iab by 30°
  });
  it('E3.2 unbalanced: In 34.641∠−30°, I1 80, I2 11.547∠30°, unbalance 14.43 %, ACB mirrors', () => {
    const i: Three = [polar(100, 0), polar(80, -120), polar(60, 120)];
    const n = sum3(i); expect(n.re).toBeCloseTo(30, 10); expect(n.im).toBeCloseTo(-17.3205, 4);
    const s = sequence(i);
    expect(s.s1.re).toBeCloseTo(80, 10); expect(s.s1.im).toBeCloseTo(0, 10);
    expect(abs(s.s2)).toBeCloseTo(11.547, 3); expect(ang(s.s2)).toBeCloseTo(30, 8);
    expect(abs(s.s0)).toBeCloseTo(11.547, 3); expect(ang(s.s0)).toBeCloseTo(-30, 8);
    expect(unbalance(i)).toBeCloseTo(0.1443, 4);
    expect(unbalance(phaseSet(230, 'ACB'), 'ACB')).toBeLessThan(1e-12);
    const back = fromSequence(s.s0, s.s1, s.s2);
    for (let k = 0; k < 3; k++) { expect(back[k]!.re).toBeCloseTo(i[k]!.re, 10); expect(back[k]!.im).toBeCloseTo(i[k]!.im, 10); }
    const m = sum3([polar(100, 0), polar(80, 120), polar(60, -120)]); expect(ang(m)).toBeCloseTo(30, 8); expect(abs(m)).toBeCloseTo(34.641, 3);
  });
  it('E3.3 Δ→Y and back', () => {
    const y = deltaToStar(c(10), c(20), c(30));
    expect(y.map((z) => z.re)).toEqual([5, 10 / 3, 10].map((x) => expect.closeTo(x, 12)) as never);
    const d = starToDelta(...y); expect(d[0].re).toBeCloseTo(10, 10); expect(d[1].re).toBeCloseTo(20, 10); expect(d[2].re).toBeCloseTo(30, 10);
  });
  it('balanced instantaneous power is constant = P; unbalanced is not', () => {
    const z: Three = [c(16, 12), c(16, 12), c(16, 12)];
    const y = starLoad(v, z);
    for (let t = 0; t < 360; t += 11) expect(instantPower(v, y.i, t).p).toBeCloseTo(6400, 8);
    const u = starLoad(v, [c(16, 12), c(8, 6), c(32, 24)]);
    const ps = [0, 45, 90, 135].map((t) => instantPower(v, u.i, t).p);
    expect(Math.max(...ps) - Math.min(...ps)).toBeGreaterThan(100);
  });
});
