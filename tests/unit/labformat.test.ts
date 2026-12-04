import { describe, it, expect } from 'vitest';
import { num, qty, sig, parseNum } from '../../src/lab/kit/format';

describe('lab quantity formatting (D-034)', () => {
  it('Western digits, no grouping, NNBSP before unit, real minus', () => {
    expect(num(11400.4, 0)).toBe('11400');
    expect(qty(13.8, 'kV', 1)).toBe('13.8 kV');
    expect(num(-0.78, 2)).toBe('−0.78');
    expect(sig(0.29706)).toBe('0.297');
    expect(sig(11384)).toBe('11384');
  });
  it('parses learner input in any digit set', () => {
    expect(parseNum('١٢٫٥')).toBe(12.5);
    expect(parseNum('۱۲٫۵')).toBe(12.5);
    expect(parseNum(' 11 400 ')).toBe(11400);
    expect(parseNum('0,3')).toBe(0.3);
    expect(parseNum('1,250')).toBe(1250); // comma + 3 digits = grouping
    expect(parseNum('1,25')).toBe(1.25);
    expect(parseNum('11,400.5')).toBe(11400.5);
    expect(parseNum('−3')).toBe(-3);
    expect(parseNum('abc')).toBeNull();
    expect(parseNum('')).toBeNull();
  });
});
