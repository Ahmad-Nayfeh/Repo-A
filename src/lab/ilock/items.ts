import type { Text, WrongEntry } from '../kit/teach';
import { arrival, minDelay, maxPath } from '../../engine/interlock';
import { S } from './strings';

/**
 * Seeded «تحقّق» items of the interlocking lab (docs/labs/ilock.md §5): the timing of a reverse-blocking scheme. Kept
 * apart from the lab so the spaced review (src/review/items.ts) and validation/dump_ilock.ts load them without JSX.
 * validation/check_ilock.py recomputes every instance from its own prompt. All times are whole milliseconds.
 */
export interface Made { prompt: Text; answer: number; wrong: WrongEntry[]; solution: string; skill: string; unit: string; tol: number }
const pickOf = <T,>(r: () => number, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;

/** the «جرّب» item C5 (screen 4): kept out of the seeded space so its key is never printed before its attempt */
export const C5 = { start: 30, out: 5, path: 0, input: 10, margin: 20 } as const;
const isC5 = (c: { start: number; out: number; path: number; input: number; margin: number }) =>
  c.start === C5.start && c.out === C5.out && c.path === C5.path && c.input === C5.input && c.margin === C5.margin;

/** Q1 (ilock.block): the shortest selective incomer delay. */
export const Q1_CASES = [20, 30, 40, 50].flatMap((start) => [3, 5, 10].flatMap((out) => [0, 4, 10].flatMap((path) => [5, 10, 15].flatMap((input) => [15, 20, 30].map((margin) => ({ start, out, path, input, margin }))))))
  .filter((c) => !isC5(c));
export function q1(r: () => number): Made {
  const c = pickOf(r, Q1_CASES), a = arrival(c), key = minDelay(c, c.margin);
  return { prompt: S.q1(c.start, c.out, c.path, c.input, c.margin), answer: key, skill: 'ilock.block', unit: 'ms', tol: 0.005,
    wrong: [{ value: a, why: S.q1w }, ...(c.start !== c.margin ? [{ value: key - c.start, why: S.c5w.noStart }] : [])], // equal values would repeat (review r1 m-13)
    solution: `t = ${c.start} + ${c.out} + ${c.path} + ${c.input} = ${a} ms; T = ${a} + ${c.margin} = ${key} ms` };
}

/** Q2 (ilock.block): how much earlier a busbar fault is cleared with blocking than with a time-graded incomer. */
export const Q2_CASES = [60, 80, 100, 120, 150].flatMap((td) => [300, 400, 500, 600, 700].map((graded) => ({ td, graded })));
export function q2(r: () => number): Made {
  const c = pickOf(r, Q2_CASES), key = c.graded - c.td;
  return { prompt: S.q2(c.td, c.graded), answer: key, skill: 'ilock.block', unit: 'ms', tol: 0.005,
    wrong: [{ value: c.td, why: S.q2w }, { value: c.graded, why: S.q2w }],
    solution: `Δt = ${c.graded} − ${c.td} = ${key} ms` };
}

/** Q3 (ilock.block): the longest signal path an incomer delay allows (cases with at least 2 ms left). */
export const Q3_CASES = [80, 100, 120, 150].flatMap((td) => [20, 30, 40].flatMap((start) => [3, 5, 8].flatMap((out) => [5, 10].flatMap((input) => [15, 20, 25].map((margin) => ({ td, start, out, input, margin }))))))
  .filter((c) => maxPath(c.td, c, c.margin) >= 2);
export function q3(r: () => number): Made {
  const c = pickOf(r, Q3_CASES), key = maxPath(c.td, c, c.margin);
  return { prompt: S.q3(c.td, c.start, c.out, c.input, c.margin), answer: key, skill: 'ilock.block', unit: 'ms', tol: 0.005,
    wrong: [{ value: key + c.margin, why: S.q3w }],
    solution: `t_path = ${c.td} − ${c.margin} − ${c.start} − ${c.out} − ${c.input} = ${key} ms` };
}
