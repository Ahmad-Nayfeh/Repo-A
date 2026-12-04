/**
 * Per-unit short-circuit path with Dyn11 transformers (PLAN §4, D-033).
 * Goldens: research/27 §4.4 (hand IEC 60909 and pandapower 3.5.6 agree to 1e-15; validation/research-calcs/r3_pandapower.py).
 */
import { describe, it, expect } from 'vitest';
import { shortCircuit, type FaultType } from '../../src/engine/shortcircuit';
import { generateScenario } from '../../src/engine/scenario/district';
import { TRAFOS } from '../../src/data/params';
import type { Network } from '../../src/engine/model';

const rel = (a: number, b: number) => Math.abs(a - b) / Math.max(Math.abs(b), 1e-12);

/** One 13.8 kV grid infeed (R/X 0.1, solid earthing) feeding a SEC 1000 kVA Dyn11 (uk 6 %, Pk 9 kW) to a 0.4 kV bus. */
function lvNet(skMVA: number, kva = 1000): Network {
  return {
    buses: [{ id: 'MV', kind: 'source', vnKV: 13.8 }, { id: 'LV', kind: 'lv', vnKV: 0.4 }],
    sources: [{ id: 'S', bus: 'MV', vSetPu: 1, skMVA, rx: 0.1, earthing: { kind: 'solid' }, z0OverZ1: 1 }],
    cableTypes: [], cables: [], switches: [],
    transformerTypes: TRAFOS, transformers: [{ id: 'TX', hv: 'MV', lv: 'LV', type: `T${kva}`, vector: 'Dyn11' }],
    loads: [], fpis: [], relays: [], fMainsHz: 60,
  };
}
const MAX = (c: number) => ({ includeTransformers: true, maxCase: true, cQ: 1.1, c, applyKT: true });

describe('IEC 60909 LV faults behind a 1000 kVA Dyn11 (research/27 §4.4)', () => {
  const S20 = Math.sqrt(3) * 13.8 * 20;
  const cases: [number, number, number, number, number][] = [
    // infeed MVA, LV c, I″k3 kA, ip kA, I″k1 kA
    [400, 1.05, 25.0339, 58.2771, 25.4184],
    [400, 1.10, 25.0857, 58.3907, 25.4539],
    [S20, 1.05, 25.2208, 58.6871, 25.5464],
    [S20, 1.10, 25.2647, 58.7835, 25.5765],
  ];
  for (const [sk, c, ik3, ip, ik1] of cases) {
    it(`S″kQ ${sk.toFixed(1)} MVA, c ${c}: I″k3, ip, I″k1`, () => {
      const r3 = shortCircuit(lvNet(sk), { bus: 'LV' }, '3PH', MAX(c));
      const r1 = shortCircuit(lvNet(sk), { bus: 'LV' }, 'SLG', MAX(c));
      expect(rel(r3.ikA / 1e3, ik3)).toBeLessThan(5e-6);
      expect(rel(r3.ipA / 1e3, ip)).toBeLessThan(5e-6);
      expect(rel(r1.ikA / 1e3, ik1)).toBeLessThan(5e-6);
      expect(r1.ikA).toBeGreaterThan(r3.ikA); // Z0T = ZT < ZQt + ZT (C-18)
    });
  }
  it('minimum case: cQ 1.0, c 0.95, no K_T → 21.9404 kA', () => {
    const r = shortCircuit(lvNet(400), { bus: 'LV' }, '3PH', { includeTransformers: true, maxCase: false, cQ: 1.0, c: 0.95, applyKT: true });
    expect(rel(r.ikA / 1e3, 21.9404)).toBeLessThan(5e-6);
  });
  it('SEC presets at the 20 kA design level, c 1.05 with K_T (C-18): 500/1500 kVA', () => {
    for (const [kva, ik3, ik1] of [[500, 15.28, 15.40], [1500, 37.12, 37.83]] as const) {
      const r3 = shortCircuit(lvNet(S20, kva), { bus: 'LV' }, '3PH', MAX(1.05));
      const r1 = shortCircuit(lvNet(S20, kva), { bus: 'LV' }, 'SLG', MAX(1.05));
      expect(Math.abs(r3.ikA / 1e3 - ik3)).toBeLessThan(0.006);
      expect(Math.abs(r1.ikA / 1e3 - ik1)).toBeLessThan(0.006);
    }
  });
});

describe('Dyn11: MV-side currents for LV faults (engineer review E2)', () => {
  const tr = 13.8 / 0.4;
  it('3PH: 1 : 1 : 1 of I″k/tr', () => {
    const r = shortCircuit(lvNet(400), { bus: 'LV' }, '3PH', MAX(1.05));
    const hv = r.transformers!.get('TX')!.hv;
    for (const x of [hv.ia, hv.ib, hv.ic]) expect(rel(x, r.ikA / tr)).toBeLessThan(1e-9);
    expect(hv.i3i0).toBeLessThan(1e-9);
  });
  it('LL: 2/√3 : 1/√3 : 1/√3 of I″k2/tr (the largest phase equals the 3PH current referred)', () => {
    const r = shortCircuit(lvNet(400), { bus: 'LV' }, 'LL', MAX(1.05));
    const hv = r.transformers!.get('TX')!.hv;
    const s = [hv.ia, hv.ib, hv.ic].sort((a, b) => b - a);
    const base = r.ikA / tr;
    expect(rel(s[0]!, (2 / Math.sqrt(3)) * base)).toBeLessThan(1e-9);
    expect(rel(s[1]!, base / Math.sqrt(3))).toBeLessThan(1e-9);
    expect(rel(s[2]!, base / Math.sqrt(3))).toBeLessThan(1e-9);
  });
  it('SLG: 1/√3 : 1/√3 : 0 of I″k1/tr, no residual on the MV side', () => {
    const r = shortCircuit(lvNet(400), { bus: 'LV' }, 'SLG', MAX(1.05));
    const hv = r.transformers!.get('TX')!.hv;
    const s = [hv.ia, hv.ib, hv.ic].sort((a, b) => b - a);
    expect(rel(s[0]!, r.ikA / tr / Math.sqrt(3))).toBeLessThan(1e-9);
    expect(rel(s[1]!, r.ikA / tr / Math.sqrt(3))).toBeLessThan(1e-9);
    expect(s[2]! / s[0]!).toBeLessThan(1e-9);
    expect(hv.i3i0).toBeLessThan(1e-6);
    // LV side carries the full fault current in the faulted phase with 3I0 = I″k1
    const lv = r.transformers!.get('TX')!.lv;
    expect(rel(lv.i3i0, r.ikA)).toBeLessThan(1e-9);
  });
});

describe('per-unit path reproduces the game path for MV faults', () => {
  it('district faults, all types, with transformers included: equal within 1e-9', () => {
    for (const [seed, d] of [[101, 'easy'], [4242, 'normal'], [31337, 'hard']] as const) {
      const sc = generateScenario(seed, d);
      for (const cab of sc.net.cables.slice(0, 8)) for (const type of ['3PH', 'SLG', 'LL', 'DLG'] as FaultType[]) {
        for (const [base, ext] of [
          [{ cFactor: 1.0, maxCase: false, zfOhm: 2 }, { cFactor: 1.0, maxCase: false, zfOhm: 2, includeTransformers: true }],
          [{}, { includeTransformers: true }],
        ] as const) {
          const a = shortCircuit(sc.net, { cable: cab.id, frac: 0.3 }, type, base);
          const b = shortCircuit(sc.net, { cable: cab.id, frac: 0.3 }, type, ext);
          expect(rel(b.ikA, a.ikA)).toBeLessThan(1e-9);
          expect(rel(b.earthCurrentA + 1, a.earthCurrentA + 1)).toBeLessThan(1e-9);
          expect(rel(b.z1.re, a.z1.re)).toBeLessThan(1e-9);
          expect(rel(b.z0.im, a.z0.im)).toBeLessThan(1e-9);
          for (const [id, bf] of a.cables) expect(Math.abs(b.cables.get(id)!.iMax - bf.iMax)).toBeLessThan(1e-9 * a.ikA + 1e-9);
        }
      }
    }
  });
  it('minimum source S″k,min is used only in the per-unit path', () => {
    const net = lvNet(400);
    net.sources[0]!.skMinMVA = 320;
    const a = shortCircuit(net, { bus: 'MV' }, '3PH', { maxCase: false });
    const b = shortCircuit(net, { bus: 'MV' }, '3PH', { maxCase: false, includeTransformers: true });
    expect(rel(a.ikA, (1.0 * 400) / (Math.sqrt(3) * 13.8) * 1000 / 1.0)).toBeLessThan(1e-12); // game path: S″k
    expect(rel(b.ikA, (320 / (Math.sqrt(3) * 13.8)) * 1000)).toBeLessThan(1e-12);
  });
});

describe('peak and thermal equivalent current', () => {
  it('Ith: m → 0 for long Tk (Ith → I″k); IEC formula at 60 Hz', () => {
    const r = shortCircuit(lvNet(400), { bus: 'LV' }, '3PH', { ...MAX(1.05), ithTkS: 1 });
    const k = r.kappa, f = 60, tk = 1, l = Math.log(k - 1);
    const m = (Math.exp(4 * f * tk * l) - 1) / (2 * f * tk * l);
    expect(rel(r.ithA!, r.ikA * Math.sqrt(m + 1))).toBeLessThan(1e-12);
    const long = shortCircuit(lvNet(400), { bus: 'LV' }, '3PH', { ...MAX(1.05), ithTkS: 100 });
    expect(rel(long.ithA!, long.ikA)).toBeLessThan(1e-3);
  });
  it('ip per fault type uses the requested fault current', () => {
    const r = shortCircuit(lvNet(400), { bus: 'LV' }, 'SLG', MAX(1.05));
    expect(rel(r.ipFaultA!, r.kappa * Math.SQRT2 * r.ikA)).toBeLessThan(1e-12);
  });
  it('κ method C: on a single radial path it equals the radial κ only at fc = f; here it stays within [1.02, 2)', () => {
    const r = shortCircuit(lvNet(400), { bus: 'LV' }, '3PH', { ...MAX(1.05), kappaMethod: 'C' });
    expect(r.kappa).toBeGreaterThanOrEqual(1.02);
    expect(r.kappa).toBeLessThan(2);
    // a purely series R–X path: Rc/Xc·(fc/f) equals R/X exactly, so method C gives the radial κ
    const rad = shortCircuit(lvNet(400), { bus: 'LV' }, '3PH', MAX(1.05));
    expect(rel(r.kappa, rad.kappa)).toBeLessThan(1e-12);
  });
  it('explicit θe heats R0 as well as R1 (IEC 60909-0 §7.1.2, D-040); without θe the game convention holds', () => {
    const sc = generateScenario(101, 'easy');
    const cab = sc.net.cables[0]!;
    const hot = shortCircuit(sc.net, { cable: cab.id, frac: 0.5 }, 'SLG', { maxCase: false, cFactor: 1.0, includeTransformers: true, thetaEndC: 90 });
    const net2 = structuredClone(sc.net);
    for (const t of net2.cableTypes) { t.r0 *= 1.28; t.r20 *= 1.28; }
    const ref = shortCircuit(net2, { cable: cab.id, frac: 0.5 }, 'SLG', { maxCase: false, cFactor: 1.0, includeTransformers: true, thetaEndC: 20 });
    expect(rel(hot.ikA, ref.ikA)).toBeLessThan(1e-12);
  });
});
