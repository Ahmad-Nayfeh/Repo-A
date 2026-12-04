import { shortCircuit, type FaultType } from '../../engine/shortcircuit';
import { bases, feederZ, transformerZ, ukrFromPk, zToPu } from '../../engine/perunit';
import { c as cx, add, abs, type C } from '../../engine/math/complex';
import { CABLE_3x300AL, SOURCE, SYSTEM, TRAFOS } from '../../data/params';
import { radial } from '../kit/grid';

/**
 * Numbers for the short-circuit lab (docs/labs/sc.md). Two named settings, never mixed silently:
 * «حساب اللعبة» (c 1.0, operating R) and «الحالة القصوى» (IEC 60909 max: c 1.1, R at 20 °C).
 */
export type Calc = 'game' | 'max';
export type Earthing = 'ner' | 'solid';
const KV = SYSTEM.mvKV.value;
const opt = (calc: Calc) => (calc === 'game' ? { cFactor: 1.0, maxCase: false } : { includeTransformers: true, maxCase: true, cQ: 1.1, c: 1.1 });

export function fault(km: number, type: FaultType, o: { calc?: Calc; skMVA?: number; earthing?: Earthing } = {}) {
  return shortCircuit(radial(km, { skMVA: o.skMVA, earthing: o.earthing }), { bus: km <= 1e-9 ? 'GS' : 'RMU' }, type, opt(o.calc ?? 'game'));
}
export const ik3 = (km: number, o: { calc?: Calc; skMVA?: number } = {}) => fault(km, '3PH', o).ikA;
export const ik1 = (km: number, o: { calc?: Calc; earthing?: Earthing } = {}) => fault(km, 'SLG', o).ikA;

/** Hand-calculation pieces of screen 1 (Ω). */
export function zParts(km: number, skMVA = SOURCE.skMVA.value, c = 1.0, r20 = false) {
  const zq = (c * KV * KV) / skMVA, rx = SOURCE.rx.value;
  const xq = zq / Math.sqrt(1 + rx * rx);
  const ZQ = cx(rx * xq, xq);
  const ZL = cx((r20 ? CABLE_3x300AL.r20 : CABLE_3x300AL.rOp) * km, CABLE_3x300AL.x * km);
  const Z = add(ZQ, ZL);
  return { ZQ, ZL, Z, zq, I: (c * KV * 1000) / (Math.sqrt(3) * abs(Z)) };
}

/** Distance (km) where the game-call I″k3 falls to `targetA` (bisection on the engine). */
export function distanceFor(targetA: number, calc: Calc = 'game'): number {
  let lo = 0, hi = 30;
  for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (ik3(m, { calc }) > targetA) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

/** Screen 3: per-unit chain (game call: c 1.0, no K_T, operating R) on S_base 100 MVA, steps as in sc.md §4C. */
export function puChain(kva: 500 | 1000 | 1500, km: number, sBase = 100) {
  const tr = TRAFOS.find((t) => t.id === `T${kva}`)!;
  const bMV = bases(sBase, KV), bLV = bases(sBase, 0.4);
  const zQ = feederZ(1.0, sBase, SOURCE.skMVA.value, SOURCE.rx.value);
  const zC = zToPu(cx(CABLE_3x300AL.rOp * km, CABLE_3x300AL.x * km), bMV);
  const zRmu = add(zQ, zC);
  const ukr = ukrFromPk(tr.pkkW, tr.sMVA);
  const zTown = transformerZ(tr.zPct, tr.sMVA, tr.sMVA, { ukrPct: ukr });
  const zT = transformerZ(tr.zPct, tr.sMVA, sBase, { ukrPct: ukr });
  const zLv = add(zRmu, zT);
  return { bMV, bLV, zQ, zC, zRmu, iRmu: bMV.iA / abs(zRmu), ukr, zTown, zT, zLv, iLv: bLV.iA / abs(zLv), inT: (tr.sMVA * 1000) / (Math.sqrt(3) * KV), uk: tr.zPct };
}

/** Screen 3: IEC values at the LV terminals and what the 13.8 kV relay sees (Dyn11). */
export function lvIec(kva: 500 | 1000 | 1500, km: number, o: { calc?: Calc; kt?: boolean } = {}) {
  const net = radial(km, { kva });
  // two named settings, never mixed (review round 2 S-I1): game call = c 1.0 everywhere, no KT, operating R;
  // IEC 60909 max case = cQ 1.1, c 1.05 on LV, R at 20 °C, KT optional (it exists only in the max case)
  const base = (o.calc ?? 'max') === 'game'
    ? { includeTransformers: true, maxCase: false, cQ: 1.0, c: 1.0, applyKT: false }
    : { includeTransformers: true, maxCase: true, cQ: 1.1, c: 1.05, applyKT: o.kt ?? true };
  const r3 = shortCircuit(net, { bus: 'LV' }, '3PH', base);
  const r1 = shortCircuit(net, { bus: 'LV' }, 'SLG', base);
  const hv3 = r3.transformers!.get('T')!.hv, hv1 = r1.transformers!.get('T')!.hv;
  return { ik3: r3.ikA, ik1: r1.ikA, kappa: r3.kappa, ip: r3.ipA, mv3: [hv3.ia, hv3.ib, hv3.ic], mv1: [hv1.ia, hv1.ib, hv1.ic], mv1i0: hv1.i3i0 };
}

export type { C };
