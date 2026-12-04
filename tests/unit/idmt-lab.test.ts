/** The IDMT lab's numbers equal docs/labs/idmt.md (computed by the engine; this pins the spec to the code). */
import { describe, it, expect } from 'vitest';
import { gameFault, maxFault, lvFaultMv, steps, minTms, F_GAME, INT } from '../../src/lab/idmt/model';
import { elementTime } from '../../src/engine/protection';
import { marginSweep } from '../../src/engine/coordination';

describe('IDMT lab numbers (docs/labs/idmt.md)', () => {
  it('§3 fault currents and clearing times at 2/4/5/7 km', () => {
    const exp: [number, number, number][] = [[2, 11369, 0.287], [4, 7844, 0.288], [5, 6764, 0.301], [7, 5287, 0.324]];
    for (const [km, i, tc] of exp) {
      const I = gameFault(km);
      expect(Math.round(I)).toBe(i);
      expect(steps(F_GAME, I).clear).toBeCloseTo(tc, 3);
    }
    expect(steps(F_GAME, gameFault(2)).capped).toBe(true);
  });
  it('§4B: max through-fault 12 189 A at 2 km, 7 709 A at 5 km; LV fault 1 039.6 A; In,T 62.76 A', () => {
    expect(Math.round(maxFault(2))).toBe(12189);
    expect(maxFault(5)).toBeCloseTo(7709.4, 0);
    expect(lvFaultMv(2)).toBeCloseTo(1039.6, 0);
    expect(INT).toBeCloseTo(62.76, 2);
  });
  it('C4/C5/C6/C7 answers', () => {
    const T = { curve: 'IEC_SI' as const, pickupA: 120, tms: 0.15 };
    expect(elementTime(T, 753.1)).toBeGreaterThan(0.1);
    expect(elementTime(T, lvFaultMv(2))).toBeCloseTo(0.476, 3);
    expect(minTms(T, { curve: 'IEC_SI', pickupA: 400 }, maxFault(2))).toBe(0.3);
    expect(minTms(T, { curve: 'IEC_SI', pickupA: 400 }, maxFault(5))).toBe(0.3);
    const w = marginSweep(T, { curve: 'IEC_SI', pickupA: 400, tms: 0.275 }, maxFault(5), { ctiS: 0.3 });
    expect(w.ok).toBe(false);
    const E = { curve: 'IEC_EI' as const, pickupA: 120, tms: 1.5 };
    const s = marginSweep(E, { curve: 'IEC_SI', pickupA: 400, tms: 0.3 }, maxFault(2), { ctiS: 0.3 });
    expect(s.ok).toBe(false);
    expect(s.worst.margin).toBeCloseTo(0.073, 3);
    expect(minTms(E, { curve: 'IEC_SI', pickupA: 400 }, maxFault(2))).toBe(0.325);
  });
});
