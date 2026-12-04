import { describe, it, expect } from 'vitest';
import { marginSweep } from '../../src/engine/coordination';
import { elementTime } from '../../src/engine/protection';
import { GG_GATES, ggConventional, ggGate, mvFuseOutcome, mvMeltTime, mvSelectionChecks } from '../../src/engine/fuse';

describe('grading margin sweep (engineer review E9)', () => {
  const down = { curve: 'IEC_EI' as const, pickupA: 100, tms: 1.0 };
  const up = { curve: 'IEC_SI' as const, pickupA: 300, tms: 0.15 };
  it('counter-example: passes at the maximum (2000 A), fails at mid currents', () => {
    const t = (s: typeof down | typeof up, i: number) => elementTime(s, i);
    expect(t(up, 2000) - t(down, 2000)).toBeCloseTo(0.34, 2);
    expect(t(up, 600) - t(down, 600)).toBeCloseTo(-0.78, 2);
    expect(t(up, 400) - t(down, 400)).toBeCloseTo(-1.69, 2);
    const r = marginSweep(down, up, 2000);
    expect(r.ok).toBe(false);
    expect(r.worst.iA).toBeLessThan(600);
    expect(r.worst.margin).toBeLessThan(-1.5);
  });
  it('same-shape SI relays graded at the maximum pass the whole sweep', () => {
    const d = { curve: 'IEC_SI' as const, pickupA: 200, tms: 0.1 };
    const u = { curve: 'IEC_SI' as const, pickupA: 400, tms: 0.3 };
    const r = marginSweep(d, u, 8000);
    expect(r.points.length).toBe(80);
    expect(r.points[r.points.length - 1]!.iA).toBe(8000);
    expect(r.ok).toBe(r.worst.margin >= 0.3);
    // the worst point of same-shape curves is at the high-current end of the sweep, not in the middle
    expect(r.worst.iA).toBeGreaterThan(r.points[40]!.iA);
  });
});

describe('LV gG fuse data (IEC 60269-1, research/24 §8.1)', () => {
  it('20 rated currents 16–1250 A; gates ordered', () => {
    expect(GG_GATES.length).toBe(20);
    for (const g of GG_GATES) {
      expect(g.imin10s).toBeLessThan(g.imax5s);
      expect(g.imin01s).toBeLessThan(g.imax01s);
      expect(g.imax5s).toBeLessThan(g.imax01s);
      expect(g.imin10s).toBeGreaterThan(1.6 * g.inA); // must not melt in 10 s at the conventional fusing current
    }
    expect(ggGate(63)).toEqual({ inA: 63, imin10s: 160, imax5s: 320, imin01s: 450, imax01s: 820 });
  });
  it('conventional currents and times; < 16 A disabled', () => {
    const c63 = ggConventional(63);
    expect(c63.inf).toBeCloseTo(78.75, 9); expect(c63.iff).toBeCloseTo(100.8, 9); expect(c63.tConvH).toBe(1);
    expect(ggConventional(100).tConvH).toBe(2);
    expect(ggConventional(400).tConvH).toBe(3);
    expect(ggConventional(630).tConvH).toBe(4);
    expect(() => ggConventional(10)).toThrow();
  });
});

describe('MV back-up fuse (illustrative, IEC 60282-1 behaviour)', () => {
  // 1000 kVA at 13.8 kV: In_T = 41.84 A, inrush 502 A for 0.1 s (research/21 D2.4); illustrative 63 A fuse
  const f = { inA: 63, iminMult: 2, kS: 2, i3Mult: 3, arcS: 0.01 };
  const inT = 1000 / (Math.sqrt(3) * 13.8);
  it('passes the selection rules', () => {
    expect(mvSelectionChecks(f, inT)).toEqual({ inrush: true, overload: true });
    expect(mvMeltTime(f, 12 * inT)).toBeGreaterThan(0.1);
  });
  it('no clearing between Imin and I3: the striker trips the LBS', () => {
    expect(mvFuseOutcome(f, 100)).toEqual({ kind: 'none' });
    expect(mvFuseOutcome(f, 150).kind).toBe('striker');
    const c = mvFuseOutcome(f, 1000);
    expect(c.kind).toBe('clears');
  });
  it('pre-arcing I²t tends to a constant at high current', () => {
    const i2t = (i: number) => i * i * mvMeltTime(f, i);
    expect(Math.abs(i2t(20000) / i2t(40000) - 1)).toBeLessThan(0.01);
  });
});
