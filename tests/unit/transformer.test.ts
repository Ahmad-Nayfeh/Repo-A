/** Engine transformer relations vs research/20 §C4.7 (E4.1–E4.5), IEC 60076-8 printed examples and identities. */
import { describe, it, expect } from 'vitest';
import { txData, ikInfinite, regulation, u2Held, tapPct, lvNoLoadPu, losses, efficiency, kMaxEff, groupShift, clockHour, hvLineCurrents, dynTurns, parallel, loadZ, emf, zOnBase, shareIEC, SEC_TAPS } from '../../src/engine/transformer';
import { TRAFOS } from '../../src/data/params';
import { c, abs, sub } from '../../src/engine/math/complex';
import { atan2Deg } from '../../src/engine/math/dmath';
import { sum3, polar, type Three } from '../../src/engine/threephase';

const T = (kva: number) => txData(TRAFOS.find((t) => t.id === `T${kva}`)!);
const ang = (z: { re: number; im: number }) => atan2Deg(z.im, z.re);

describe('nameplate (research/20 E4.1)', () => {
  it('1000 kVA: In 1443.4 / 41.837 A, ur 0.90 %, ux 5.9321 %, Zk 1.440 + j9.491 mΩ (LV), 1.714 + j11.297 Ω (HV), 24.06 kA', () => {
    const d = T(1000);
    expect(d.ratio).toBeCloseTo(34.5, 12);
    expect(d.inLvA).toBeCloseTo(1443.376, 3); expect(d.inHvA).toBeCloseTo(41.837, 3);
    expect(d.ur).toBeCloseTo(0.9, 12); expect(d.ux).toBeCloseTo(5.9321, 4);
    expect(d.zbLv).toBeCloseTo(0.16, 12);
    expect(d.zkLv.re * 1000).toBeCloseTo(1.44, 3); expect(d.zkLv.im * 1000).toBeCloseTo(9.491, 3); expect(abs(d.zkLv) * 1000).toBeCloseTo(9.6, 9);
    expect(d.zkHv.re).toBeCloseTo(1.714, 3); expect(d.zkHv.im).toBeCloseTo(11.297, 3); expect(abs(d.zkHv)).toBeCloseTo(11.426, 3);
    expect(ikInfinite(d.inLvA, d.uk)).toBeCloseTo(24056.26, 1);
  });
  it('500 and 1500 kVA presets', () => {
    expect(T(500).inLvA).toBeCloseTo(721.69, 2); expect(ikInfinite(T(500).inLvA, 5)).toBeCloseTo(14433.76, 1);
    expect(T(1500).inLvA).toBeCloseTo(2165.06, 2); expect(ikInfinite(T(1500).inLvA, 6)).toBeCloseTo(36084.39, 1);
  });
});

describe('regulation (research/20 E4.2, E4.3; research/27 §4.2)', () => {
  const d = T(1000);
  it('0.85 lagging: A 3.8899 %, B 4.5682 %, complete 3.990 %, second order 3.994 %', () => {
    const r = regulation(d.ur, d.ux, 1, 0.85);
    expect(r.a * 100).toBeCloseTo(3.8899, 4); expect(r.b * 100).toBeCloseTo(4.5682, 4);
    expect(r.exact * 100).toBeCloseTo(3.99032, 5); expect(r.approx2 * 100).toBeCloseTo(3.9943, 4);
  });
  it('unity 1.074 %, 0.85 leading −2.204 % (rise)', () => {
    expect(regulation(d.ur, d.ux, 1, 1).exact * 100).toBeCloseTo(1.07423, 5);
    expect(regulation(d.ur, d.ux, 1, 0.85, true).exact * 100).toBeCloseTo(-2.20423, 5);
  });
  it('IEC 60076-8 §7.5 golden: k 0.5, x 15 %, r 0.7 %, cosφ 0.8: first order 4.78 %, complete 4.94 %', () => {
    const r = regulation(0.7, 15, 0.5, 0.8);
    expect(r.approx * 100).toBeCloseTo(4.78, 2); expect(r.exact * 100).toBeCloseTo(4.94, 2);
  });
  it('U1 held at rated, rated current, 0.85 lagging: U2 0.96006 pu, U20/U2 − 1 = 4.1605 % (pandapower, research/27 §4.2)', () => {
    const u2 = u2Held(1, d.ur, d.ux, 1, 0.85);
    expect(u2).toBeCloseTo(0.96006, 5); expect((1 / u2 - 1) * 100).toBeCloseTo(4.16052, 4);
    // consistency: E = |U2 + I·z| with I = 1∠−φ
    const i = polar(1, -31.788330), z = c(d.ur / 100, d.ux / 100);
    expect(abs({ re: u2 + i.re * z.re - i.im * z.im, im: i.re * z.im + i.im * z.re })).toBeCloseTo(1, 4);
    expect(Number.isNaN(u2Held(0.01, d.ur, d.ux, 1, 0.85))).toBe(true);
  });
});

describe('losses and efficiency (research/20 E4.4)', () => {
  it('full load 98.826 %, half load 99.218 %, k* 0.34960, η_max 99.265 %', () => {
    expect(efficiency(1000, 1.1, 9, 1, 0.85) * 100).toBeCloseTo(98.8257, 4);
    expect(efficiency(1000, 1.1, 9, 0.5, 0.85) * 100).toBeCloseTo(99.2179, 4);
    const k = kMaxEff(1.1, 9); expect(k).toBeCloseTo(0.3496, 4);
    expect(efficiency(1000, 1.1, 9, k, 0.85) * 100).toBeCloseTo(99.2651, 4);
    expect(efficiency(1000, 1.1, 9, k * 1.01, 0.85)).toBeLessThan(efficiency(1000, 1.1, 9, k, 0.85));
    expect(efficiency(1000, 1.1, 9, k * 0.99, 0.85)).toBeLessThan(efficiency(1000, 1.1, 9, k, 0.85));
    expect(losses(1.1, 9, 0.5).total).toBeCloseTo(3.35, 12);
    expect(efficiency(1000, 1.1, 9, 0, 0.85)).toBe(0);
  });
});

describe('taps (SEC 51-SDMS-04 Table 5)', () => {
  it('positions 1…5 = +5, +2.5, 0, −2.5, −5 %; −5 % on a 5 % low MV restores 1 pu', () => {
    expect([1, 2, 3, 4, 5].map(tapPct)).toEqual([5, 2.5, 0, -2.5, -5]);
    expect(SEC_TAPS.length).toBe(5);
    expect(lvNoLoadPu(0.95, -5)).toBeCloseTo(1, 12);
    expect(400 * lvNoLoadPu(13.11 / 13.8, -2.5)).toBeCloseTo(389.744, 3);
    expect(400 * lvNoLoadPu(13.11 / 13.8, 2.5)).toBeCloseTo(370.732, 3);
  });
});

describe('Dyn11 (research/20 C4.6, E4.5)', () => {
  it('shift +30° (clock 11), Dyn1 −30° (clock 1)', () => {
    expect(groupShift('Dyn11')).toBe(30); expect(clockHour(30)).toBe(11); expect(clockHour(-30)).toBe(1); expect(clockHour(0)).toBe(0);
  });
  it('balanced LV currents map to HV with the same +30° (Dyn11) / −30° (Dyn1) and ratio 34.5', () => {
    const n = dynTurns(13.8, 0.4); expect(n).toBeCloseTo(59.756, 3);
    const lv: Three = [polar(1000, 0), polar(1000, -120), polar(1000, 120)];
    const h11 = hvLineCurrents(lv, n, 'Dyn11'), h1 = hvLineCurrents(lv, n, 'Dyn1');
    expect(abs(h11[0])).toBeCloseTo(1000 / 34.5, 9); expect(ang(h11[0])).toBeCloseTo(-30, 9); expect(ang(h1[0])).toBeCloseTo(30, 9);
  });
  it('LV SLG 2000 A on a: MV 33.47 / 33.47 / 0 A, no zero sequence on MV', () => {
    const h = hvLineCurrents([c(2000), c(0), c(0)], dynTurns(13.8, 0.4), 'Dyn11');
    expect(abs(h[0])).toBeCloseTo(33.4695, 3); expect(abs(h[1])).toBeCloseTo(33.4695, 3); expect(abs(h[2])).toBe(0);
    expect(abs(sum3(h))).toBeLessThan(1e-12);
  });
});

describe('parallel operation (IEC 60076-8 clause 6)', () => {
  const d = T(1000), z = zOnBase(d.ur, d.ux, 1000, 1000);
  it('taps 3 and 4, no load: circulating 0.21368 pu = 308.41 A; load-free unit currents equal and opposite', () => {
    const r = parallel(emf(1, 0, 30), emf(1, -2.5, 30), z, z);
    expect(abs(r.ic)).toBeCloseTo(0.213675, 6); expect(abs(r.ic) * d.inLvA).toBeCloseTo(308.414, 2);
    expect(abs(sub(r.iA, r.ic))).toBeLessThan(1e-12); expect(abs(r.iA)).toBeCloseTo(abs(r.iB), 12);
  });
  it('IEC eq. 58 example: p 0.01, z 0.1 → 1/20 of rated', () => {
    const zz = c(0, 0.1), r = parallel(c(1.005), c(0.995), zz, zz);
    expect(abs(r.ic)).toBeCloseTo(0.05, 12);
  });
  it('Dyn11 ‖ Dyn1: ΔE = 1 pu, 8.33 × In = 12.03 kA', () => {
    const r = parallel(emf(1, 0, 30), emf(1, 0, -30), z, z);
    expect(abs(r.ic)).toBeCloseTo(1 / 0.12, 9); expect(abs(r.ic) * d.inLvA / 1000).toBeCloseTo(12.028, 3);
  });
  it('load splits by zB/(zA + zB); 500 kVA (5 %) ‖ 1000 kVA (6 %) at 1200 kVA: 450.08 / 750.13 kVA; IEC eq. 59 450 / 750', () => {
    const a = T(500);
    const za = zOnBase(a.ur, a.ux, 500, 1000);
    const r = parallel(emf(1, 0, 30), emf(1, 0, 30), za, z, loadZ(1.2, 0.85));
    const share = abs(r.iA) / (abs(r.iA) + abs(r.iB));
    expect(abs(r.iA) / abs(r.iL) * 1200).toBeCloseTo(450.078, 2); expect(abs(r.iB) / abs(r.iL) * 1200).toBeCloseTo(750.131, 2);
    expect(share).toBeGreaterThan(0.37);
    const [sa, sb] = shareIEC(1200, 500, 5, 1000, 6); expect(sa).toBeCloseTo(450, 9); expect(sb).toBeCloseTo(750, 9);
    const [x, y] = shareIEC(27, 10, 10, 20, 12); expect(x / 10).toBeCloseTo(1.0125, 4); expect(y / 20).toBeCloseTo(0.84375, 5);
  });
});
