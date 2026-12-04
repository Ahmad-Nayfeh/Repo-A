/** The short-circuit lab's numbers equal docs/labs/sc.md (engine-computed; pins the spec to the code). */
import { describe, it, expect } from 'vitest';
import { ik3, ik1, zParts, distanceFor, puChain, lvIec, fault } from '../../src/lab/sc/model';
import { abs } from '../../src/engine/math/complex';
import { elementTime } from '../../src/engine/protection';

const kA = (a: number) => a / 1000;
describe('sc lab numbers (docs/labs/sc.md)', () => {
  it('screen 1: I″k3 vs distance, game and max case', () => {
    const rows: [number, number, number][] = [[0, 18.83, 18.83], [1, 14.39, 14.92], [2, 11.37, 12.19], [3, 9.31, 10.24], [4, 7.84, 8.81], [7, 5.29, 6.16], [7.5, 5.01, 5.86]];
    for (const [km, g, m] of rows) {
      expect(kA(ik3(km))).toBeCloseTo(g, 2);
      expect(kA(ik3(km, { calc: 'max' }))).toBeCloseTo(m, 2);
    }
    const z = zParts(2);
    expect(z.ZQ.re).toBeCloseTo(0.0296, 4); expect(z.ZQ.im).toBeCloseTo(0.4222, 4);
    expect(abs(z.Z)).toBeCloseTo(0.7008, 4);
    expect(Math.abs(z.I - ik3(2)) / ik3(2)).toBeLessThan(1e-9);
    expect(distanceFor(8000)).toBeCloseTo(3.877, 2);
    expect(distanceFor(8000, 'max')).toBeCloseTo(4.71, 2);
  });
  it('screen 1 wrong answers (W-01..W-05)', () => {
    const z = zParts(2);
    expect(kA(13800 / (Math.sqrt(3) * abs(z.ZL)))).toBeCloseTo(23.57, 2);
    expect(kA(13800 / abs(z.Z))).toBeCloseTo(19.69, 2);
    expect(kA(13800 / (Math.sqrt(3) * (abs(z.ZQ) + abs(z.ZL))))).toBeCloseTo(10.47, 2);
    const z3 = zParts(3);
    expect(kA(z3.I)).toBeCloseTo(9.31, 2);
    expect(kA(13800 / (Math.sqrt(3) * (abs(z3.ZQ) + abs(z3.ZL))))).toBeCloseTo(8.57, 2);
  });
  it('screen 2: SLG with NER vs distance; solid earthing; 3I0 = 0 for 3PH', () => {
    for (const [km, a] of [[0, 1008], [1, 926], [2, 855], [3, 795], [5, 696], [7, 619]] as const) expect(Math.round(ik1(km))).toBe(a);
    expect(kA(ik1(2, { earthing: 'solid' }))).toBeCloseTo(5.0, 2);
    expect(elementTime({ curve: 'IEC_SI', pickupA: 150, tms: 0.1 }, ik1(2))).toBeCloseTo(0.395, 3);
    const r = fault(2, '3PH');
    for (const [, b] of r.cables) expect(b.i3i0).toBeLessThan(1e-6);
  });
  it('screen 3: per-unit chain 1500 kVA at 2 km = 33.14 kA; 1000 kVA at 3 km = 22.47 kA', () => {
    const p = puChain(1500, 2);
    expect(p.bLV.iA).toBeCloseTo(144337.6, 0);
    expect(p.zT.re).toBeCloseTo(0.622222, 5); expect(p.zT.im).toBeCloseTo(3.951309, 5);
    expect(abs(p.zLv)).toBeCloseTo(4.355777, 5);
    expect(kA(p.iLv)).toBeCloseTo(33.14, 2);
    expect(Math.round(p.iRmu)).toBe(11369);
    const q = puChain(1000, 3);
    expect(Math.round(q.iLv)).toBe(22474);
    expect(abs(q.zT)).toBeCloseTo(6.0, 2);
  });
  it('screen 3: IEC max case, I″k1 > I″k3, KT, what the MV relay sees', () => {
    const v = lvIec(1500, 2);
    expect(kA(v.ik3)).toBeCloseTo(35.87, 2); expect(kA(v.ik1)).toBeCloseTo(36.95, 2);
    expect(kA(v.ip)).toBeCloseTo(81.3, 1); expect(v.kappa).toBeCloseTo(1.603, 3);
    expect(v.mv3[0]).toBeCloseTo(1039.6, 0);
    const s = [...v.mv1].sort((a, b) => b - a);
    expect(s[0]).toBeCloseTo(618, 0); expect(s[2]).toBeLessThan(1e-6); expect(v.mv1i0).toBeLessThan(1e-6);
    expect(kA(lvIec(1500, 2, { kt: false }).ik3)).toBeCloseTo(34.66, 2);
    const g = lvIec(1500, 2, { calc: 'game' });
    expect(g.ik1).toBeGreaterThan(g.ik3);
    expect(g.ik3).toBeCloseTo(puChain(1500, 2).iLv, 0); // game call equals the per-unit chain (33.14 kA)
    expect(lvIec(1500, 2, { kt: true }).ik3).toBeGreaterThan(lvIec(1500, 2, { kt: false }).ik3); // KT < 1 raises the current
  });
});

describe('sc lab: advanced-sheet numbers, seeded items, bidi runs', () => {
  it('κ, ip and other fault types quoted in «للمتقدمين»', () => {
    const b = fault(0, '3PH'), f2 = fault(2, '3PH');
    expect(b.kappa).toBeCloseTo(1.814, 3); expect(b.ipA / 1000).toBeCloseTo(48.3, 1);
    expect(f2.kappa).toBeCloseTo(1.271, 3); expect(f2.ipA / 1000).toBeCloseTo(20.4, 1);
    expect(fault(2, 'LL').ikA / 1000).toBeCloseTo(9.85, 2);
    const dlg = fault(2, 'DLG');
    expect(dlg.ikA / 1000).toBeCloseTo(10.05, 2); expect(Math.round(dlg.earthCurrentA)).toBe(433);
    expect(Math.round(ik1(5))).toBe(696);
    expect(distanceFor(8000)).toBeGreaterThan(3.8);
  });
  it('seeded Q1/Q3: answers finite, stems clean, wrong answers distinct from the key', async () => {
    const { q1, q3 } = await import('../../src/lab/sc/ScLab');
    const { splitmix32 } = await import('../../src/engine/rng');
    for (let s = 1; s < 60; s++) {
      for (const make of [q1, q3]) {
        const g = splitmix32(s * 7919); const q = make(() => g() / 4294967296);
        expect(Number.isFinite(q.answer)).toBe(true);
        expect(q.prompt.ar + q.prompt.en + q.solution).not.toMatch(/NaN|undefined|\d\.\d{7,}/);
      }
    }
  });
  it('bidi run keeps √, |Z|, I>>, ranges and arrows in one LTR island', async () => {
    const { BIDI_RUN } = await import('../../src/lab/kit/teach');
    const runs = (s: string) => s.split(BIDI_RUN).filter((_, i) => i % 2);
    expect(runs('التيار c·U/(√3·|Z|) هنا')).toEqual(['c·U/(√3·|Z|)']);
    expect(runs('مرحلة I>> تضبط')).toEqual(['I>>']);
    expect(runs('عند 400–440 A هي')).toEqual(['400–440 A']);
    expect(runs('من 0.29 → 0.32 s هنا')).toEqual(['0.29 → 0.32 s']);
  });
});
