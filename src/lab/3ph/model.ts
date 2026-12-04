import { phaseSet, lineVoltages, starLoad, deltaLoad, sequence, unbalance, power, instantPower, polar, sum3, type Seq, type Three } from '../../engine/threephase';
import { c, abs, type C } from '../../engine/math/complex';
import { atan2Deg } from '../../engine/math/dmath';

/** Numbers for the three-phase lab (docs/labs/3ph.md). «شبكتك»: LV side of a 1000 kVA Dyn11, 400/230 V, ABC. */
export const U_LL = 400;
export const U_PH = U_LL / Math.sqrt(3);
export const Z_E31 = c(16, 12);
export const ang = (z: C) => atan2Deg(z.im, z.re);

export function yd(conn: 'Y' | 'D', seq: Seq = 'ABC', z: C = Z_E31) {
  const v = phaseSet(U_PH, seq), vl = lineVoltages(v);
  if (conn === 'Y') { const r = starLoad(v, [z, z, z]); return { v, vl, iPh: r.i, iLine: r.i, S: power(v, r.i) }; }
  const r = deltaLoad(vl, [z, z, z]);
  return { v, vl, iPh: r.iPh, iLine: r.iLine, S: power(vl, r.iPh) };
}

/** Screen 2: resistive phase currents of given magnitudes in phase with their voltages. */
export function currents(ia: number, ib: number, ic: number, seq: Seq = 'ABC'): Three {
  const d = seq === 'ABC' ? [0, -120, 120] : [0, 120, -120];
  return [polar(ia, d[0]!), polar(ib, d[1]!), polar(ic, d[2]!)];
}
export function neutral(ia: number, ib: number, ic: number, seq: Seq = 'ABC') {
  const i = currents(ia, ib, ic, seq);
  const n = sum3(i), s = sequence(i);
  return { i, n, s, unb: unbalance(i, seq) };
}

/** Screen 3: per-phase loads (|I|, PF lagging) on 230 V; total P, the √3 shortcut, p(θ) samples over one cycle. */
export function powerCase(mags: [number, number, number], pf: number) {
  const v = phaseSet(U_PH);
  const phi = Math.acos(pf) * 57.29577951308232;
  const i: Three = [0, 1, 2].map((k) => { const vk = v[k]!; return polar(mags[k]!, ang(vk) - phi); }) as Three;
  const S = power(v, i);
  const balanced = mags[0] === mags[1] && mags[1] === mags[2];
  const pts = Array.from({ length: 73 }, (_, k) => k * 5).map((t) => { const r = instantPower(v, i, t); return { t, p: r.p, pk: r.pk }; });
  return { v, i, S, balanced, shortcut: Math.sqrt(3) * U_LL * mags[0] * pf, pts };
}
export { abs };
