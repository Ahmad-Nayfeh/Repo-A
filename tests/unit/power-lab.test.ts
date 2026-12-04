/** Power lab numbers equal docs/labs/power.md (engine-computed). */
import { describe, it, expect } from 'vitest';
import { acCase, pqCase, cableCase, bankCase, pfcSteps, P4, Q4, QC95, QC95LEAD, C13 } from '../../src/lab/power/model';
import { q1, q3, w17 } from '../../src/lab/power/PowerLab';
import { C1, C2, C4, C5, C7, C10, C12, Q2, Q4 as QQ4 } from '../../src/lab/power/strings';
import { abs } from '../../src/engine/math/complex';
import { tanPhi } from '../../src/engine/power';
import { splitmix32 } from '../../src/engine/rng';
import { PF } from '../../src/data/constants';

describe('power lab (docs/labs/power.md)', () => {
  it('screen 1: peak 325.3 V; E1.2 10.779 A lagging; 100 µF turns it leading', () => {
    const a = acCase(10, 50, 0);
    expect(a.peak).toBeCloseTo(325.27, 2); expect(abs(a.i)).toBeCloseTo(10.779, 3); expect(a.info.kind).toBe('lagging');
    expect(acCase(10, 50, 100).info.kind).toBe('leading'); expect(acCase(10, 0, 0).info.kind).toBe('unity');
    expect(Math.max(...a.pts.map((p) => p.v))).toBeCloseTo(325.27, 1);
  });
  it('screen 2: C4 1150 W, 1992 var; C5 φ = 90° gives P = 0 and a zero-mean p(t); C6 10 kVA', () => {
    const b = pqCase(60); expect(b.s.re).toBeCloseTo(1150, 6); expect(b.s.im).toBeCloseTo(1991.86, 2); expect(b.info.kind).toBe('lagging');
    const q = pqCase(90); expect(Math.abs(q.s.re)).toBeLessThan(1e-9);
    const mean = q.pts.slice(0, 72).reduce((s, p) => s + p.p, 0) / 72; expect(Math.abs(mean)).toBeLessThan(1e-9);
    expect(pqCase(-30).info.kind).toBe('leading');
    expect(Math.hypot(8, 6)).toBe(10);
  });
  it('screen 3: 270.6 A at 0.8; W-10 216.5, W-11 468.8, W-12 173.2; loss ratio 2.04 (W-13 1.43)', () => {
    expect(cableCase(0.8).i).toBeCloseTo(270.63, 2); expect(cableCase(1).i).toBeCloseTo(216.51, 2);
    expect(150e3 / (400 * 0.8)).toBeCloseTo(468.75, 2); expect(cableCase(1).i * 0.8).toBeCloseTo(173.21, 2);
    expect(cableCase(0.7).lossRatio).toBeCloseTo(2.0408, 4); expect(cableCase(0.7).iRatio).toBeCloseTo(1.4286, 4);
    expect(cableCase(0.8).loss).toBeCloseTo(5712.89, 1);
  });
  it('screen 4: E2.3 Qc 247.40 kvar; W-15 279.38, W-16 526.78, W-17 214.53, W-18 100; 800 kvar → 0.952 leading', () => {
    expect(P4).toBeCloseTo(850, 9); expect(Q4).toBeCloseTo(526.78, 2); expect(QC95).toBeCloseTo(247.40, 2);
    expect(P4 * tanPhi(0.95)).toBeCloseTo(279.38, 2); expect(w17(P4, 0.85)).toBeCloseTo(214.53, 2);
    expect(QC95LEAD).toBeCloseTo(806.16, 2);
    const ok = bankCase(QC95); expect(ok.pf).toBeCloseTo(0.95, 10); expect(ok.kind).toBe('lagging'); expect(ok.s / 1000).toBeCloseTo(894.74, 2);
    const o = bankCase(800); expect(o.kind).toBe('leading'); expect(o.pf).toBeCloseTo(0.952, 3); expect(o.p).toBe(850e3);
    expect(bankCase(0).loading).toBeCloseTo(1, 12);
    expect(PF.req.value).toBe(0.95); expect(PF.req.status).toBe('V');
  });
  it('worked examples and C13: 1500 kVA Qc 505.58; 500 kVA Qc 207.46; 440 V bank 247.93 kvar', () => {
    const e1 = pfcSteps(1500, 0.8); expect(e1.p).toBe(1200); expect(e1.q1).toBeCloseTo(900, 9); expect(e1.qc).toBeCloseTo(505.58, 2); expect(e1.s2).toBeCloseTo(1263.16, 2);
    const e2 = pfcSteps(500, 0.75); expect(e2.q2).toBeCloseTo(123.26, 2); expect(e2.qc).toBeCloseTo(207.46, 2);
    expect(C13.q).toBeCloseTo(247.93, 2);
  });
  it('MCQ keys and wrong-answer feedback for every wrong option', () => {
    for (const [it_, key] of [[C1, 'b'], [C2, 'a'], [C4, 'b'], [C5, 'b'], [C7, 'b'], [C10, 'b'], [C12, 'b'], [Q2, 'b'], [QQ4, 'b']] as const) {
      expect(it_.answer).toBe(key);
      for (const o of it_.options) if (o.id !== key) expect(it_.wrong[o.id]).toBeDefined();
    }
    expect((0.75 / 0.95) ** 2).toBeCloseTo(0.623, 3);
  });
  it('seeded Q1/Q3: finite answers, clean stems, wrong answers apart from key', () => {
    for (let s = 1; s < 80; s++) for (const make of [q1, q3]) {
      const g = splitmix32(s * 7919); const q = make(() => g() / 4294967296);
      expect(Number.isFinite(q.answer) && q.answer > 0).toBe(true);
      expect(q.prompt.ar + q.prompt.en + q.solution).not.toMatch(/NaN|undefined|\d\.\d{7,}/);
      for (const w of q.wrong) expect(Math.abs(w.value - q.answer)).toBeGreaterThan(0.005 * q.answer);
    }
  });
});
