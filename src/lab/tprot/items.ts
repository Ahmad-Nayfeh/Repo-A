import type { Text, WrongEntry } from '../kit/teach';
import { num } from '../kit/format';
import { ratedA, inrushA, throughFaultA, relayTime, alfEff, rct, burdenOhm, UK, ALF_N, VA_N, BREAKER_S } from '../../engine/tprot';
import { S } from './strings';

/**
 * Seeded «تحقّق» items of the transformer protection lab (docs/labs/tprot.md §5). Kept apart from the lab so the spaced
 * review (src/review/items.ts) and validation/dump_tprot.ts load them without JSX. validation/check_tprot.py recomputes
 * every instance of each space.
 */
export interface Made { prompt: Text; answer: number; wrong: WrongEntry[]; solution: string; skill: string; unit: string; tol: number }
const pickOf = <T,>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
export const SK_MVA = 450;

/** Q1 (tprot.fuse): inrush point 12·In for a transformer size. */
export const Q1_KVA = [300, 500, 750, 1000, 1250, 1500, 2000, 2500] as const;
export function q1(r: () => number): Made {
  const kva = pickOf(r, Q1_KVA), inA = ratedA(kva), key = inrushA(kva);
  return { prompt: S.q1(kva), answer: key, skill: 'tprot.fuse', unit: 'A', tol: 0.02,
    wrong: [{ value: 10 * inA, why: S.q1w10 }, { value: key * (13.8 / 0.4), why: S.q1wLv }],
    solution: `I_n = ${kva}/(√3 × 13.8) = ${num(inA, 2)} A; 12 × I_n = ${num(key, 1)} A` };
}

/** Q2 (tprot.relay): SI relay time at the LV through-fault (source 450 MVA); the current is given, rounded to 0.1 A. */
export const Q2_CASES = ([500, 1000, 1500] as const).flatMap((kva) => [1.5, 1.75, 2].flatMap((m) => [0.1, 0.125, 0.15, 0.2].map((tms) => ({ kva, is: Math.ceil((m * ratedA(kva)) / 5) * 5, tms }))));
export function q2(r: () => number): Made {
  const c = pickOf(r, Q2_CASES), uk = UK[c.kva]!, itf = Math.round(throughFaultA(c.kva, uk, SK_MVA) * 10) / 10;
  const relay = { curve: 'IEC_SI' as const, isA: c.is, tms: c.tms }, key = relayTime(relay, itf);
  const m = itf / c.is;
  return { prompt: S.q2(c.kva, uk, c.is, c.tms, num(itf, 1)), answer: key, skill: 'tprot.relay', unit: 's', tol: 0.03,
    wrong: [{ value: c.tms, why: S.c3w.tms }, { value: relayTime({ ...relay, isA: ratedA(c.kva) }, itf), why: S.c3w.inA }, { value: key + BREAKER_S, why: S.c3w.brk }],
    solution: `M = ${num(itf, 1)}/${c.is} = ${num(m, 3)}; t = ${c.tms} × 0.14/(${num(m, 3)}^0.02 − 1) = ${num(key, 3)} s` };
}

/** Q3 (tprot.ct): highest accurate primary current with a real burden; the burden is given rounded to 0.001 Ω. */
export const Q3_CASES = ([50, 100, 200, 400] as const).flatMap((ratio) => [0.1, 0.5, 1, 3].map((va) => ({ ratio, rb: Math.round(burdenOhm(va) * 1000) / 1000 })));
export function q3(r: () => number): Made {
  const c = pickOf(r, Q3_CASES), a = alfEff(c.ratio, c.rb), key = a * c.ratio;
  return { prompt: S.q3(c.ratio, num(rct(c.ratio), 3), num(c.rb, 3)), answer: key, skill: 'tprot.ct', unit: 'A', tol: 0.02,
    wrong: [{ value: ALF_N * c.ratio, why: S.c5w.plate }, { value: (ALF_N * VA_N / c.rb) * c.ratio, why: S.c5w.noRct }],
    solution: `ALF_eff = ${ALF_N} × (${num(rct(c.ratio), 3)} + ${VA_N})/(${num(rct(c.ratio), 3)} + ${num(c.rb, 3)}) = ${num(a, 2)}; ${num(a, 2)} × ${c.ratio} = ${num(key, 0)} A` };
}
