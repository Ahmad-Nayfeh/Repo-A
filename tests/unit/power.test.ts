/** Engine AC power relations vs research/20 §C1.5 and §C2.6 worked examples (E1.2, E1.3, E2.1–E2.4) and identities. */
import { describe, it, expect } from 'vitest';
import { seriesZ, xL, xC, inst, rms, complexPower, powerInfo, instantSplit, tanPhi, qcFor, qOf, lineCurrent, currentAtPf, lineLoss3, withBank, capC, capQ, bankAt, truePf, resonanceOrder, omega } from '../../src/engine/power';
import { c, div, abs } from '../../src/engine/math/complex';
import { atan2Deg } from '../../src/engine/math/dmath';

const ang = (z: { re: number; im: number }) => atan2Deg(z.im, z.re);
const V = c(230);

describe('AC basics (research/20 §C1.5)', () => {
  it('E1.2 series RL 10 Ω, 50 mH, 60 Hz: 21.338 Ω ∠62.05°, 10.779 A lagging, 1161.9 W, 2190.0 var, PF 0.4686', () => {
    expect(omega(60)).toBeCloseTo(376.991, 3);
    expect(xL(0.05)).toBeCloseTo(18.850, 3);
    const z = seriesZ(10, 0.05);
    expect(abs(z)).toBeCloseTo(21.338, 3); expect(ang(z)).toBeCloseTo(62.05, 2);
    const i = div(V, z);
    expect(abs(i)).toBeCloseTo(10.779, 3); expect(ang(i)).toBeCloseTo(-62.05, 2);
    const s = powerInfo(complexPower(V, i).re, complexPower(V, i).im);
    expect(s.p).toBeCloseTo(1161.9, 1); expect(s.q).toBeCloseTo(2190.0, 1); expect(s.s).toBeCloseTo(2479.2, 1);
    expect(s.pf).toBeCloseTo(0.4686, 4); expect(s.kind).toBe('lagging');
  });
  it('E1.3 + 100 µF: 10 − j7.676 Ω, φ −37.51°, 18.244 A leading', () => {
    expect(xC(100e-6)).toBeCloseTo(26.526, 3);
    const z = seriesZ(10, 0.05, 100e-6);
    expect(z.im).toBeCloseTo(-7.676, 3); expect(abs(z)).toBeCloseTo(12.607, 3); expect(ang(z)).toBeCloseTo(-37.51, 2);
    const i = div(V, z); expect(abs(i)).toBeCloseTo(18.244, 3); expect(ang(i)).toBeCloseTo(37.51, 2);
    expect(powerInfo(complexPower(V, i).re, complexPower(V, i).im).kind).toBe('leading');
  });
  it('RMS of the sampled sinusoid = peak/√2; instantaneous peak at the phasor angle', () => {
    const v = c(230 * Math.cos(Math.PI / 6), 230 * Math.sin(Math.PI / 6)); // 230∠30° (E1.1)
    const pts = Array.from({ length: 360 }, (_, k) => inst(v, k));
    expect(rms(pts)).toBeCloseTo(230, 9);
    expect(Math.max(...pts)).toBeCloseTo(230 * Math.SQRT2, 6);
    expect(inst(v, -30)).toBeCloseTo(230 * Math.SQRT2, 9);
    expect(powerInfo(100, 0).kind).toBe('unity');
  });
  it('p(θ) = P(1 + cos2θ) + Q·sin2θ; mean P; the Q part averages zero', () => {
    const i = div(V, seriesZ(10, 0.05));
    const S = complexPower(V, i);
    let mean = 0, meanQ = 0;
    for (let t = 0; t < 360; t++) { const r = instantSplit(V, i, t); expect(r.p).toBeCloseTo(r.pP + r.pQ, 8); expect(r.pP).toBeGreaterThanOrEqual(-1e-9); mean += r.p / 360; meanQ += r.pQ / 360; }
    expect(mean).toBeCloseTo(S.re, 8); expect(Math.abs(meanQ)).toBeLessThan(1e-9);
  });
});

describe('power factor correction (research/20 §C2.6)', () => {
  it('tanφ(0.95) 0.32868, tanφ(0.75) 0.88192', () => { expect(tanPhi(0.95)).toBeCloseTo(0.32868, 5); expect(tanPhi(0.75)).toBeCloseTo(0.88192, 5); });
  it('E2.1 single phase 5 kW 0.75 → 0.95: 2766.2 var, 138.70 µF, 28.99 → 22.88 A', () => {
    const q = qcFor(5000, 0.75, 0.95); expect(q).toBeCloseTo(2766.2, 1);
    expect(capC(q, 230, 'single') * 1e6).toBeCloseTo(138.70, 2);
    expect(5000 / (230 * 0.75)).toBeCloseTo(28.99, 2);
    expect(capQ(capC(q, 230, 'single'), 230, 'single')).toBeCloseTo(q, 9);
  });
  it('E2.2 300 kW 0.80 → 0.93 at 400 V: 106.43 kvar, Δ 588.2 µF, Y 1764.5 µF, 541.3 → 465.6 A', () => {
    const q = qcFor(300e3, 0.8, 0.93); expect(q / 1000).toBeCloseTo(106.43, 2);
    expect(capC(q, 400, 'delta') * 1e6).toBeCloseTo(588.2, 1); expect(capC(q, 400, 'star') * 1e6).toBeCloseTo(1764.5, 1);
    expect(currentAtPf(300e3, 0.8, 400)).toBeCloseTo(541.3, 1); expect(currentAtPf(300e3, 0.93, 400)).toBeCloseTo(465.6, 1);
  });
  it('E2.3 1000 kVA 0.85 → 0.95: Q1 526.78, Q2 279.38, Qc 247.40, S2 894.74; over-correction turns leading', () => {
    expect(qOf(850, 0.85)).toBeCloseTo(526.78, 2); expect(qOf(850, 0.95)).toBeCloseTo(279.38, 2);
    const qc = qcFor(850, 0.85, 0.95); expect(qc).toBeCloseTo(247.40, 2);
    const r = withBank(850e3, qOf(850e3, 0.85), qc * 1000, 400);
    expect(r.pf).toBeCloseTo(0.95, 12); expect(r.kind).toBe('lagging'); expect(r.s / 1000).toBeCloseTo(894.74, 2);
    expect(r.iA).toBeCloseTo(lineCurrent(894.7368e3, 400), 1);
    const o = withBank(850e3, qOf(850e3, 0.85), 800e3, 400);
    expect(o.kind).toBe('leading'); expect(o.pf).toBeCloseTo(0.95203, 5); expect(o.p).toBe(850e3);
  });
  it('E2.4 true PF 0.8821, ceiling 0.9285; bank voltage rating; resonance order', () => {
    expect(truePf(0.95, 0.4)).toBeCloseTo(0.8821, 4); expect(truePf(1, 0.4)).toBeCloseTo(0.9285, 4);
    expect(bankAt(300, 440, 400)).toBeCloseTo(247.93, 2);
    expect(resonanceOrder(1e6 / 0.06, 250e3)).toBeCloseTo(8.165, 3);
  });
  it('same kW at lower PF: current ×1/PF, I²R ×1/PF²', () => {
    const r = 0.13 * 0.2;
    expect(currentAtPf(150e3, 0.8, 400)).toBeCloseTo(270.63, 2);
    expect(lineLoss3(currentAtPf(150e3, 0.7, 400), r) / lineLoss3(currentAtPf(150e3, 1, 400), r)).toBeCloseTo(1 / 0.49, 10);
  });
});
