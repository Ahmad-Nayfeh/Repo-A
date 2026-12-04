/**
 * Per-unit helpers (src/engine/perunit.ts).
 * Hand-checked values: research/20 C5.3 worked example E5.1 (S_base 1 MVA, 13.8/0.4 kV, grid 500 MVA, SEC 1000 kVA
 * Dyn11 uk 6 % Pk 9 kW, 100 m 4×300 Al 0.130 + j0.100 Ω/km), independently re-run in research/27 §4.3
 * (validation/research-calcs/r3_examples.py and r3_pandapower.py).
 */
import { describe, it, expect } from 'vitest';
import {
  bases, toPu, fromPu, zToPu, zFromPu, changeBase, changeBaseFactor, feederZ, transformerZ, ukrFromPk, oneLine,
  type OneLineElement,
} from '../../src/engine/perunit';
import { abs, c as cx } from '../../src/engine/math/complex';

const rel = (a: number, b: number) => Math.abs(a - b) / Math.max(Math.abs(b), 1e-12);

describe('bases (E5.1 step 1)', () => {
  it('13.8 kV and 0.4 kV on 1 MVA', () => {
    const hv = bases(1, 13.8), lv = bases(1, 0.4);
    expect(rel(hv.zOhm, 190.44)).toBeLessThan(1e-14);
    expect(rel(lv.zOhm, 0.16)).toBeLessThan(1e-14);
    expect(rel(hv.iA, 41.837)).toBeLessThan(1e-5);   // printed 41.837 A
    expect(rel(lv.iA, 1443.4)).toBeLessThan(5e-5);   // printed 1443.4 A
    expect(rel(lv.iA, 1000 / (Math.sqrt(3) * 0.4))).toBeLessThan(1e-15);
  });
  it('rejects non-positive bases', () => {
    expect(() => bases(0, 13.8)).toThrow();
    expect(() => bases(1, -1)).toThrow();
  });
});

describe('toPu / fromPu', () => {
  const b = bases(100, 13.8); // Z_base 1.9044 Ω, I_base 4183.7 A
  it('round trips for Z, I, V, S', () => {
    for (const [q, v] of [['Z', 0.3809], ['I', 18826], ['V', 14.49], ['S', 478]] as const) {
      expect(rel(fromPu(q, toPu(q, v, b), b), v)).toBeLessThan(1e-15);
    }
  });
  it('hand values: 1.9044 Ω = 1 pu; 13.8 kV = 1 pu; 50 MVA = 0.5 pu; 4183.7 A ≈ 1 pu', () => {
    expect(rel(toPu('Z', 1.9044, b), 1)).toBeLessThan(1e-15);
    expect(toPu('V', 13.8, b)).toBe(1);
    expect(toPu('S', 50, b)).toBe(0.5);
    expect(rel(toPu('I', 4183.7, b), 1)).toBeLessThan(1e-5);
  });
  it('complex Z: E5.1 cable 0.013 + j0.010 Ω at 0.4 kV → 0.08125 + j0.0625 pu', () => {
    const lv = bases(1, 0.4);
    const z = zToPu(cx(0.013, 0.010), lv);
    expect(rel(z.re, 0.08125)).toBeLessThan(1e-14);
    expect(rel(z.im, 0.0625)).toBeLessThan(1e-14);
    const back = zFromPu(z, lv);
    expect(rel(back.re, 0.013)).toBeLessThan(1e-15);
  });
});

describe('change of base (E5.1 step 9)', () => {
  it('0.06 pu on 1 MVA → 6.0 pu on 100 MVA', () => {
    expect(rel(changeBase(0.06, 1, 100, 13.8, 13.8), 6.0)).toBeLessThan(1e-15);
  });
  it('0.06 pu on 1 MVA, 13.8 kV → 6.55785 pu on 100 MVA, 13.2 kV (research/27 §4.3)', () => {
    expect(rel(changeBase(0.06, 1, 100, 13.8, 13.2), 6.55785)).toBeLessThan(1e-6);
    expect(rel(changeBaseFactor(1, 100, 13.8, 13.2), 109.298)).toBeLessThan(5e-6);
  });
  it('same result via ohms: 6.0 pu × 190.44/100 Ω = 11.4264 Ω → / (13.2²/100)', () => {
    const ohm = fromPu('Z', 0.06, bases(1, 13.8));
    expect(rel(toPu('Z', ohm, bases(100, 13.2)), changeBase(0.06, 1, 100, 13.8, 13.2))).toBeLessThan(1e-14);
  });
  it('complex impedance scales both parts', () => {
    const z = changeBase(cx(0.009, 0.0593), 1, 100, 13.8, 13.8);
    expect(rel(z.re, 0.9)).toBeLessThan(1e-14);
    expect(rel(z.im, 5.93)).toBeLessThan(1e-14);
  });
});

describe('feeder and transformer (E5.1 steps 2–3)', () => {
  it('z_Q = c·S_base/S″kQ: 1·1/500 = j0.002 pu; c 1.1 → 0.41897 Ω at 13.8 kV', () => {
    const zq = feederZ(1, 1, 500);
    expect(zq.re).toBe(0);
    expect(rel(zq.im, 0.002)).toBeLessThan(1e-15);
    expect(rel(abs(zFromPu(feederZ(1.1, 1, 500), bases(1, 13.8))), 0.41897)).toBeLessThan(1e-5);
  });
  it('R/X 0.1: X = z/√1.01, R = 0.1·X (research/27 SC.RQ_XQ)', () => {
    const zq = feederZ(1.1, 100, 400, 0.1);
    expect(rel(abs(zq), 1.1 * 100 / 400)).toBeLessThan(1e-15);
    expect(rel(zq.re / zq.im, 0.1)).toBeLessThan(1e-15);
  });
  it('SEC 1000 kVA: u_R = 9/1000 = 0.9 %, z_T = 0.0090 + j0.05932 pu on 1 MVA', () => {
    expect(rel(ukrFromPk(9, 1), 0.9)).toBeLessThan(1e-15);
    const zt = transformerZ(6, 1, 1, { ukrPct: 0.9 });
    expect(rel(zt.re, 0.009)).toBeLessThan(1e-15);
    expect(rel(zt.im, 0.05932)).toBeLessThan(5e-5);
    expect(rel(abs(zt), 0.06)).toBeLessThan(1e-15);
  });
  it('transformer on a 13.2 kV zone base reproduces the change-of-base exercise', () => {
    expect(rel(abs(transformerZ(6, 1, 100, { urKV: 13.8, vBaseKV: 13.2 })), 6.55785)).toBeLessThan(1e-6);
  });
  it('rejects u_R > u_k', () => {
    expect(() => transformerZ(4, 1, 1, { ukrPct: 5 })).toThrow();
  });
});

describe('oneLine: E5.1 chain step by step (steps 2–8)', () => {
  const chain: OneLineElement[] = [
    { kind: 'transformer', id: 'T1', srMVA: 1, ukPct: 6, ukrPct: ukrFromPk(9, 1), hvKV: 13.8, lvKV: 0.4 },
    { kind: 'cable', id: 'C1', rOhmPerKm: 0.130, xOhmPerKm: 0.100, lengthKm: 0.1 },
  ];
  const r = oneLine(1, { kV: 13.8, skMVA: 500, c: 1 }, chain);
  it('element impedances', () => {
    const [q, t, cab] = r.elements;
    expect(rel(q!.zPu.im, 0.002)).toBeLessThan(1e-15);
    expect(rel(t!.zPu.re, 0.009)).toBeLessThan(1e-15);
    expect(rel(cab!.zPu.re, 0.08125)).toBeLessThan(1e-14);
    expect(rel(cab!.zPu.im, 0.0625)).toBeLessThan(1e-14);
  });
  it('total z = 0.09025 + j0.12382, |z| = 0.153221 pu (research/27 §4.3)', () => {
    const end = r.buses[2]!;
    expect(rel(end.zPu.re, 0.09025)).toBeLessThan(1e-14);
    expect(rel(end.zPu.im, 0.12382)).toBeLessThan(5e-5);
    expect(rel(end.zAbsPu, 0.153221)).toBeLessThan(5e-6);
  });
  it('fault levels at c = 1: LV busbar 23.29 kA (23.2885), cable end 9.42 kA (9.42021)', () => {
    expect(rel(r.buses[1]!.ik3A / 1e3, 23.2885)).toBeLessThan(5e-6);
    expect(rel(r.buses[2]!.ik3A / 1e3, 9.42021)).toBeLessThan(5e-6);
    expect(rel(r.buses[0]!.ik3A, 500 / (Math.sqrt(3) * 13.8) * 1000)).toBeLessThan(1e-14);
  });
  it('zone bases follow the transformer ratio', () => {
    expect(r.buses[1]!.bases.vKV).toBeCloseTo(0.4, 15);
    expect(rel(r.buses[2]!.bases.zOhm, 0.16)).toBeLessThan(1e-14);
  });
  it('records every step with a formula id, in order', () => {
    const ids = r.steps.map((s) => s.formula);
    expect(ids.slice(0, 4)).toEqual(['PU.Zbase', 'PU.Ibase', 'PU.zQ', 'PU.Ik3']);
    expect(ids).toContain('PU.zT');
    expect(ids).toContain('PU.changeBase');
    expect(ids).toContain('PU.zCable');
    expect(ids.filter((x) => x === 'PU.sum')).toHaveLength(2);
    expect(ids[ids.length - 1]).toBe('PU.Ik3');
  });
  it('is invariant to S_base (fault currents in A do not depend on the base)', () => {
    const r100 = oneLine(100, { kV: 13.8, skMVA: 500, c: 1 }, chain);
    for (let i = 0; i < 3; i++) expect(rel(r100.buses[i]!.ik3A, r.buses[i]!.ik3A)).toBeLessThan(1e-13);
  });
});
