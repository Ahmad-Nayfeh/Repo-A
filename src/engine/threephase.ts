/**
 * Three-phase phasor relations for the `3ph` lab (research/20 §C3, canonical values research/27 SYS.seq, SYS.a).
 * RMS phasors, passive sign convention, phase-to-neutral voltages unless named "line". Pure and deterministic.
 */
import { c, add, sub, mul, div, scale, conj, abs, A120, A240, type C } from './math/complex';
import { sinCosDeg } from './math/dmath';

export type Seq = 'ABC' | 'ACB';
export type Three = [C, C, C];
const SQ3 = Math.sqrt(3);

export function polar(mag: number, deg: number): C { const [s, co] = sinCosDeg(deg); return c(mag * co, mag * s); }

/** Balanced phase-to-neutral set: Va = V∠θ, Vb = V∠θ∓120°, Vc = V∠θ±120° (ABC: b lags a). */
export function phaseSet(vPh: number, seq: Seq = 'ABC', deg = 0): Three {
  return seq === 'ABC' ? [polar(vPh, deg), polar(vPh, deg - 120), polar(vPh, deg + 120)] : [polar(vPh, deg), polar(vPh, deg + 120), polar(vPh, deg - 120)];
}
/** Line voltages [Vab, Vbc, Vca] from phase voltages. */
export const lineVoltages = (v: Three): Three => [sub(v[0], v[1]), sub(v[1], v[2]), sub(v[2], v[0])];

/** 4-wire star load: phase (= line) currents and the neutral current In = Ia + Ib + Ic. */
export function starLoad(v: Three, z: Three): { i: Three; iN: C } {
  const i: Three = [div(v[0], z[0]), div(v[1], z[1]), div(v[2], z[2])];
  return { i, iN: sum3(i) };
}
/** Delta load on line voltages: branch currents [Iab, Ibc, Ica] and line currents Ia = Iab − Ica (cyclic). */
export function deltaLoad(vLine: Three, z: Three): { iPh: Three; iLine: Three } {
  const iPh: Three = [div(vLine[0], z[0]), div(vLine[1], z[1]), div(vLine[2], z[2])];
  return { iPh, iLine: [sub(iPh[0], iPh[2]), sub(iPh[1], iPh[0]), sub(iPh[2], iPh[1])] };
}
export const sum3 = (x: Three): C => add(add(x[0], x[1]), x[2]);

/** Fortescue (a = 1∠120°): I0 = (Ia+Ib+Ic)/3, I1 = (Ia+aIb+a²Ic)/3, I2 = (Ia+a²Ib+aIc)/3. */
export function sequence(x: Three): { s0: C; s1: C; s2: C } {
  return {
    s0: scale(sum3(x), 1 / 3),
    s1: scale(add(add(x[0], mul(A120, x[1])), mul(A240, x[2])), 1 / 3),
    s2: scale(add(add(x[0], mul(A240, x[1])), mul(A120, x[2])), 1 / 3),
  };
}
export function fromSequence(s0: C, s1: C, s2: C): Three {
  return [add(add(s0, s1), s2), add(add(s0, mul(A240, s1)), mul(A120, s2)), add(add(s0, mul(A120, s1)), mul(A240, s2))];
}
/**
 * Unbalance factor |X2|/|X1| relative to the supply's own sequence (0 for a balanced set). With an ACB supply the
 * ABC-referenced components swap roles, so the ratio is |X1|/|X2| in ABC terms.
 */
export function unbalance(x: Three, seq: Seq = 'ABC'): number { const s = sequence(x); return seq === 'ABC' ? abs(s.s2) / abs(s.s1) : abs(s.s1) / abs(s.s2); }

/** Total complex power S = Σ V·I* (valid balanced or not). */
export function power(v: Three, i: Three): C { return add(add(mul(v[0], conj(i[0])), mul(v[1], conj(i[1]))), mul(v[2], conj(i[2]))); }
/** Balanced shortcut S = √3·V_LL·I_L (magnitude only); valid only for a balanced set. */
export const sBalanced = (vLL: number, iL: number) => SQ3 * vLL * iL;

/** Instantaneous total power p(θ) = Σ v_k(θ)·i_k(θ), with v = √2·Re(V·e^{jθ}); θ in degrees of the cycle. */
export function instantPower(v: Three, i: Three, thetaDeg: number): { p: number; pk: [number, number, number] } {
  const [s, co] = sinCosDeg(thetaDeg);
  const inst = (x: C) => Math.SQRT2 * (x.re * co - x.im * s);
  const pk = [0, 1, 2].map((k) => inst(v[k]!) * inst(i[k]!)) as [number, number, number];
  return { p: pk[0] + pk[1] + pk[2], pk };
}

/** Δ → Y: Za = Zab·Zca/ΣZ (cyclic). */
export function deltaToStar(zab: C, zbc: C, zca: C): Three {
  const s = add(add(zab, zbc), zca);
  return [div(mul(zab, zca), s), div(mul(zab, zbc), s), div(mul(zbc, zca), s)];
}
/** Y → Δ: Zab = (ZaZb + ZbZc + ZcZa)/Zc (cyclic). */
export function starToDelta(za: C, zb: C, zc: C): Three {
  const n = add(add(mul(za, zb), mul(zb, zc)), mul(zc, za));
  return [div(n, zc), div(n, za), div(n, zb)];
}
