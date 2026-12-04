/** Transformer lab numbers equal docs/labs/tx.md (engine-computed). */
import { describe, it, expect } from 'vitest';
import { s1, s2, s3, s4, s5, s6, C2, C3, C5, C5W, C8, C9, C11, C11W, C14, C14W, C16, C16W, C17, C18, share, regSteps, td } from '../../src/lab/tx/model';
import { q1, q2, q3 } from '../../src/lab/tx/TxLab';
import { C1, C4, C6, C7, C10, C12, C13, C14 as C14Q, C15, C17 as C17Q, Q4, Q5, Q6 } from '../../src/lab/tx/strings';
import { splitmix32 } from '../../src/engine/rng';
import { TR } from '../../src/data/constants';
import { TRAFOS } from '../../src/data/params';
import { efficiency, regulation } from '../../src/engine/transformer';

describe('tx lab (docs/labs/tx.md)', () => {
  it('uses the game presets and their source status', () => {
    expect(TRAFOS.map((t) => [t.sMVA * 1000, t.zPct, t.p0kW, t.pkkW])).toEqual([[500, 5, 0.75, 4.7], [1000, 6, 1.1, 9], [1500, 6, 1.7, 14]]);
    expect(TR.uk.value).toEqual([5, 6, 6]); expect(TR.losses.value).toEqual([[0.75, 4.7], [1.1, 9.0], [1.7, 14.0]]);
    expect(TR.taps.value).toEqual([5, 2.5, 0, -2.5, -5]);
    for (const x of [TR.ur, TR.uk, TR.losses, TR.taps, TR.vector, TR.band, TR.parallel]) expect(x.status).toBe('V');
    expect(TR.derived.status).toBe('D');
  });
  it('screen 1: C2 1443.4 A (W-02 2500, W-03 833.3, W-04 41.84); C3 24.06 kA (W-05 0.0866, W-06 0.2406, W-07 160.4)', () => {
    expect(C2).toBeCloseTo(1443.38, 2); expect(C3 / 1000).toBeCloseTo(24.056, 3);
    expect(s1(1000).d.ratio).toBeCloseTo(34.5, 12); expect(s1(1000).d.inHvA).toBeCloseTo(41.837, 3);
    expect(C2 * 0.06 / 1000).toBeCloseTo(0.0866, 4); expect(C2 / 6 / 1000).toBeCloseTo(0.2406, 4); expect(C2 / 0.009 / 1000).toBeCloseTo(160.38, 2);
    expect(s1(500).ik / 1000).toBeCloseTo(14.434, 3); expect(s1(1500).ik / 1000).toBeCloseTo(36.084, 3);
  });
  it('screen 2: C5 3.990 % (W-08 6, W-09 0.765/3.125, W-10 3.890, W-11 4.161); unity 1.074; 0.85 leading −2.204', () => {
    expect(C5).toBeCloseTo(3.9903, 4);
    expect(C5W.kz).toBe(6); expect(C5W.r).toBeCloseTo(0.765, 3); expect(C5W.x).toBeCloseTo(3.1249, 3); expect(C5W.first).toBeCloseTo(3.8899, 4); expect(C5W.u1).toBeCloseTo(4.1605, 4);
    for (const w of Object.values(C5W)) expect(Math.abs(w - C5) / C5).toBeGreaterThan(0.005);
    expect(s2(1000, 1, 1, false).r.exact * 100).toBeCloseTo(1.0742, 4);
    expect(s2(1000, 1, 0.85, true).r.exact * 100).toBeCloseTo(-2.2042, 4);
    expect(s2(1000, 1, 0.85, false).u2 * 400).toBeCloseTo(384.02, 2);
  });
  it('screen 3: C8 3.35 kW (W-15 5.60, W-16 2.80, W-17 10.10); C9 349.6 kVA (W-18 122.2); half-load η 99.218 %', () => {
    expect(C8).toBeCloseTo(3.35, 12); expect(C9).toBeCloseTo(349.60, 2); expect((1.1 / 9) * 1000).toBeCloseTo(122.22, 2);
    const a = s3(1000, 0.5, 0.85); expect(a.eta * 100).toBeCloseTo(99.2179, 4); expect(a.kStar).toBeCloseTo(0.3496, 4);
    expect(efficiency(1000, 1.1, 9, 0.8, 0.85) * 100).toBeCloseTo(99.00, 2);
  });
  it('screen 4: C10 position 5 gives 400 V; C11 389.74 V (W-20 370.73, W-21 380); on load at tap 5, k 1: 384.0 V', () => {
    expect(s4(13.11, 5, 0).noLoad).toBeCloseTo(400, 9); expect(s4(13.11, 3, 0).noLoad).toBeCloseTo(380, 9);
    expect(C11).toBeCloseTo(389.744, 3); expect(C11W.rev).toBeCloseTo(370.732, 3); expect(C11W.none).toBeCloseTo(380, 9);
    expect(s4(13.11, 5, 1).onLoad).toBeCloseTo(384.02, 2); expect(s4(13.11, 3, 1).onLoad).toBeCloseTo(364.0, 1);
    expect(s4(13.8 * 1.025, 2, 0).noLoad).toBeCloseTo(400, 9); // Q4
  });
  it('screen 5: Dyn11 +30°, Dyn1 −30°; C14 33.47 A on two MV lines, 0 on the third (W-25 57.97 A), MV 3I0 = 0', () => {
    expect(s5('Dyn11', 0).shift).toBe(30); expect(s5('Dyn1', 0).shift).toBe(-30);
    expect(C14).toBeCloseTo(33.47, 2); expect(C14W).toBeCloseTo(57.97, 2);
    const a = s5('Dyn11', 2000); expect(Math.hypot(a.iHv[2].re, a.iHv[2].im)).toBe(0); expect(a.i0Hv).toBeLessThan(1e-12);
  });
  it('screen 6: C16 308.4 A (W-28 616.8, W-29 534.2, W-30 300.7 accepted); C17 12.03 kA; equal taps no circulation', () => {
    expect(C16).toBeCloseTo(308.41, 2); expect(C16W.one).toBeCloseTo(616.83, 2); expect(C16W.noRt3).toBeCloseTo(534.19, 2); expect(C16W.iec).toBeCloseTo(300.70, 2);
    expect(C17 / 1000).toBeCloseTo(12.028, 3);
    expect(s6(3, 6, 'Dyn11', 0).ic).toBeLessThan(1e-9);
    const l = s6(3, 6, 'Dyn11', 1600); expect(l.loadA).toBeCloseTo(l.loadB, 12);
  });
  it('«افهم»: E1 3.0646 %, E2 3.2748 %; C18 450.08 kVA (IEC eq. 59: 450), W-32 400, W-33 600', () => {
    const e1 = regSteps(500, 1, 0.9); expect(e1.a).toBeCloseTo(2.9866, 4); expect(e1.b).toBeCloseTo(4.0100, 4); expect(e1.exact).toBeCloseTo(3.0646, 4);
    const e2 = regSteps(1500, 0.75, 0.8); expect(e2.a).toBeCloseTo(3.2271, 4); expect(e2.b).toBeCloseTo(3.1362, 4); expect(e2.exact).toBeCloseTo(3.2748, 4);
    expect(C18).toBeCloseTo(450.08, 2); expect(share(1200).iec[0]).toBeCloseTo(450, 9); expect(share(1200).b).toBeCloseTo(750.13, 2);
  });
  it('«في الشبكة»: 1000 kVA at 80 %, 0.85: drop 3.18 %, losses 6.86 kW', () => {
    const d = td(1000); expect(regulation(d.ur, d.ux, 0.8, 0.85).exact * 100).toBeCloseTo(3.177, 3); expect(1.1 + 0.64 * 9).toBeCloseTo(6.86, 9);
  });
  it('MCQ keys and wrong-answer feedback for every wrong option', () => {
    for (const [it_, key] of [[C1, 'b'], [C4, 'b'], [C6, 'b'], [C7, 'b'], [C10, 'b'], [C12, 'b'], [C13, 'b'], [C14Q, 'b'], [C15, 'b'], [C17Q, 'b'], [Q4, 'b'], [Q5, 'b'], [Q6, 'c']] as const) {
      expect(it_.answer).toBe(key);
      for (const o of it_.options) if (o.id !== key) expect(it_.wrong[o.id]).toBeDefined();
    }
  });
  it('seeded Q1–Q3: finite answers, clean stems, wrong answers apart from the key', () => {
    let minGap = Infinity;
    for (let s = 1; s < 120; s++) for (const make of [q1, q2, q3]) {
      const g = splitmix32(s * 7919); const q = make(() => g() / 4294967296);
      expect(Number.isFinite(q.answer) && q.answer > 0).toBe(true);
      expect(q.prompt.ar + q.prompt.en + q.solution).not.toMatch(/NaN|undefined|\d\.\d{7,}/);
      if (make === q2) { const ap = q.wrong[2]!.value; minGap = Math.min(minGap, Math.abs(ap - q.answer) / q.answer); }
    }
    expect(minGap).toBeGreaterThan(0.0074); // first-order vs complete: the 0.3 % tolerance separates them (tx.md §5)
  });
});
