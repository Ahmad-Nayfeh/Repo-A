import { describe, it, expect } from 'vitest';
import { BIDI_RUN } from '../../src/lab/kit/teach';
import * as P3 from '../../src/lab/3ph/strings';
import * as SC from '../../src/lab/sc/strings';
import * as ID from '../../src/lab/idmt/strings';
import * as PW from '../../src/lab/power/strings';
import * as TX from '../../src/lab/tx/strings';

/** Every Arabic lab string: no Latin letter, digit or symbol may stay outside an isolated LTR run (review T-I2). */
function arabic(o: unknown, out: string[] = [], seen = new Set<unknown>()): string[] {
  if (!o || typeof o !== 'object' || seen.has(o)) return out;
  seen.add(o);
  for (const [k, v] of Object.entries(o as Record<string, unknown>)) {
    if (k === 'ar' && typeof v === 'string') out.push(v);
    else if (typeof v === 'object') arabic(v, out, seen);
  }
  return out;
}

describe('bidi runs cover every Arabic lab string', () => {
  const all = [...arabic(P3), ...arabic(SC), ...arabic(ID), ...arabic(PW), ...arabic(PW.S.q1(450, 0.8)), ...arabic(PW.S.q3(15, 60)),
    ...arabic(TX), ...arabic(TX.S.q1(1500, 4.5)), ...arabic(TX.S.q2(1000, 0.8, 0.85)), ...arabic(TX.S.q3(500, 0.35))];
  it('found strings', () => expect(all.length).toBeGreaterThan(100));
  it('no stray LTR characters', () => {
    const bad: string[] = [];
    for (const s of all) {
      const parts = s.split(new RegExp(BIDI_RUN.source, 'g'));
      parts.forEach((p, i) => {
        if (i % 2 === 0 && /[A-Za-z0-9Ωφθω∠µ²]/.test(p)) bad.push(`${p} ⟵ ${s}`);
        // a sign left just before a run that starts with a digit is drawn on the wrong side in RTL (review N5-I1)
        if (i % 2 === 0 && /[−+-]$/.test(p) && /^[0-9]/.test(parts[i + 1] ?? '')) bad.push(`sign: ${p}|${parts[i + 1]} ⟵ ${s}`);
      });
    }
    expect(bad).toEqual([]);
  });
});
