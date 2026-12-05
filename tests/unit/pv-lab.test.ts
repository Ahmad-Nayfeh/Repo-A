/** Rooftop PV lab numbers equal docs/labs/pv.md §11 (engine-computed); engine rules of src/engine/pv.ts. */
import { describe, it, expect } from 'vitest';
import { solveFeeder, solveExport, qAbsAt, pvOutput, transformerDay, approxRise, lineCurrent } from '../../src/engine/pv';
import * as M from '../../src/lab/pv/model';
import { q1, q2, q4, Q1_LENS, Q2_LENS, e1Steps, e2Steps, e3Steps } from '../../src/lab/pv/PvLab';
import { S, C1, C3, C4, C6, C7, C9, C10, C11, C13, C15, C16, C17, Q3, Q5 } from '../../src/lab/pv/strings';
import { splitmix32 } from '../../src/engine/rng';
import { PV, PF } from '../../src/data/constants';
import { lang } from '../../src/i18n/i18n';

const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

describe('pv engine', () => {
  it('V-01 transformer: ur 0.94 %, ux 4.9108 %, R_T 3.008 mΩ, X_T 15.7147 mΩ (from TRAFOS, as the tx lab)', () => {
    expect(M.TX.ur).toBeCloseTo(0.94, 12); expect(M.TX.ux).toBeCloseTo(4.9108, 4);
    expect(M.RT * 1000).toBeCloseTo(3.008, 9); expect(M.XT * 1000).toBeCloseTo(15.7147, 4);
    expect(M.R_KM).toBe(PF.lvR.value); expect(M.X_KM).toBe(0.1); expect(M.I_MAX).toBe(310);
  });
  it('the sweep converges to |ΔV| < 1e-9 V and conserves power (source = load + losses)', () => {
    const f = M.feeder(0.6);
    const r = solveFeeder(f, -120, 30);
    expect(r.converged).toBe(true);
    // source power E·I* three-phase = end power + I²R
    const sEnd = -120, pLoss = r.lossKW;
    const eI = (3 * (f.eLL / Math.sqrt(3)) * (r.iPh.re)) / 1000; // E real: P_source = 3·E·Re(I)
    expect(eI).toBeCloseTo(sEnd + pLoss, 9);
  });
  it('Q(V): SEC points (V-22) and the dead band', () => {
    const cv = { ...PV.qv.value, qMax: 0.33 };
    expect(qAbsAt(cv, 1.04)).toBe(0); expect(qAbsAt(cv, 1.06)).toBeCloseTo(0.066, 12); expect(qAbsAt(cv, 1.075)).toBeCloseTo(0.165, 12);
    expect(qAbsAt(cv, 1.1)).toBeCloseTo(0.33, 12); expect(qAbsAt(cv, 1.2)).toBeCloseTo(0.33, 12); expect(qAbsAt(cv, 0.9)).toBeCloseTo(-0.33, 12); expect(qAbsAt(cv, 0.925)).toBeCloseTo(-0.165, 12);
  });
  it('PV output and the day: kWp × G/1000 × (1 − loss)', () => {
    expect(pvOutput(300, 1003.42, 1 - 0.7353)).toBeCloseTo(221.3444178, 9); expect(pvOutput(300, 1003.42, 0.14)).toBeCloseTo(258.88236, 9);
    const d = transformerDay([10, 10], [0, 1000], 10, 0.14);
    expect(d.net).toEqual([10, 10 - 8.6]); expect(d.reverseHours).toEqual([]);
  });
});

describe('pv lab numbers (spec §11)', () => {
  it('V-02/V-03/V-04 C2: 15.600 V; W-02 27.130, W-03 9.0067, W-04 19.681; exact cable-only 414.873 V, 167.00 A; with transformer 415.561 / 400.711 V, 166.72 A', () => {
    expect(M.C2.key).toBeCloseTo(15.6, 9);
    expect(M.C2W.w02).toBeCloseTo(27.130, 3); expect(M.C2W.w03).toBeCloseTo(9.0067, 4); expect(M.C2W.w04).toBeCloseTo(19.681, 3);
    const a = solveExport(M.feeder(0.4, 400, false), 120); expect(a.vEnd).toBeCloseTo(414.873, 3); expect(a.i).toBeCloseTo(167.00, 2);
    const b = solveExport(M.feeder(0.4), 120); expect(b.vEnd).toBeCloseTo(415.561, 3); expect(b.vBus).toBeCloseTo(400.711, 3); expect(b.i).toBeCloseTo(166.72, 2);
  });
  it('V-05 C3: load drop 19.544 V (Q 39.442 kvar) vs export rise 15.600 V; exact cable-only drop 20.675 V', () => {
    expect(M.C3.drop).toBeCloseTo(19.544, 3); expect(120 * M.TAN95).toBeCloseTo(39.442, 3);
    expect(400 - solveFeeder(M.feeder(0.4, 400, false), 120, 120 * M.TAN95).vEnd).toBeCloseTo(20.675, 3);
  });
  it('V-06/V-07 hosting by voltage and by current, PF 1, 400 V', () => {
    const L = [0.2, 0.3, 0.4, 0.6, 0.8, 1.0];
    expect(L.map((x) => Math.round(M.hostV(x) * 10) / 10)).toEqual([301.5, 206.3, 156.8, 106.1, 80.1, 64.4]);
    expect(L.map((x) => Math.round(M.hostI(x) * 10) / 10)).toEqual([222.9, 226.5, 230.0, 237.0, 243.8, 250.5]);
  });
  it('V-08 crossing 0.273 km at 225.5 kW; V-09 C5 98.756 kW (W-07 102.564, W-08 197.511, W-06 214.774)', () => {
    const x = M.crossing(); expect(x.lenKm).toBeCloseTo(0.273, 3); expect(x.pKW).toBeCloseTo(225.5, 1);
    expect(M.C5).toBeCloseTo(98.756, 3); expect(M.C5W.w07).toBeCloseTo(102.564, 3); expect(M.C5W.w08).toBeCloseTo(197.511, 3); expect(M.C5W.w06).toBeCloseTo(214.774, 3);
  });
  it('V-10 PF 0.95 absorbing: 363.0 / 258.5 / 164.8 / 121.1 / 95.8 kW; thermal at 0.6 km 216.9 kW; V-11 410.256 V → 51.05 kW', () => {
    expect([0.3, 0.4, 0.6, 0.8, 1.0].map((x) => Math.round(M.hostV(x, 3, 0.95) * 10) / 10)).toEqual([363.0, 258.5, 164.8, 121.1, 95.8]);
    expect(M.hostI(0.6, 3, 0.95)).toBeCloseTo(216.9, 1);
    expect(M.busV(4)).toBeCloseTo(410.256, 3); expect(M.hostV(0.6, 4)).toBeCloseTo(51.05, 2);
  });
  it('V-12…V-14 worked examples E1, E2, E3', () => {
    expect(M.E1.pr).toBeCloseTo(8.4016, 4); expect(M.E1.exact).toBeCloseTo(8.1338, 4);
    expect(M.E2.q).toBeCloseTo(32.868, 3); expect(M.E2.pr).toBeCloseTo(17.0020, 4); expect(M.E2.qx).toBeCloseTo(5.3998, 4); expect(M.E2.approx).toBeCloseTo(11.6022, 4);
    expect(M.E2.exact).toBeCloseTo(10.7241, 4); expect(M.E2PF1.exact).toBeCloseTo(16.0347, 4);
    expect(M.E3.approx).toBeCloseTo(145.4, 1); expect(M.E3.exact).toBeCloseTo(156.8, 1);
    for (const st of [e1Steps(), e2Steps(), e3Steps()]) for (const s of st) expect(Number.isFinite(s.value)).toBe(true);
    expect(e2Steps()[5]!.value).toBeCloseTo(11.60, 2); expect(e3Steps()[1]!.value).toBeCloseTo(145.4, 1);
  });
  it('PV factor (review PV-I2): PVGIS yield ÷ in-plane irradiation = 1777.24 / 2416.93 = 0.73533 → 0.7353; the chip does not claim 14 %', () => {
    const [, gi, yld] = PV.yield.value;
    expect(PV.derate.value).toBe(Math.round((yld / gi) * 1e4) / 1e4); expect(PV.derate.value).toBe(0.7353);
    expect(M.LOSS).toBeCloseTo(0.2647, 12); expect(PV.derate.chip.ar).not.toContain('14'); expect(PV.derate.chip.en).toContain('0.735');
    // the keys of C7 and C10 hold with the new factor: March noon is the minimum and negative, and lower than June's
    expect(M.day(300, 'jun').net[12]!).toBeCloseTo(-53.07, 2); expect(M.day(300, 'mar').net[12]!).toBeLessThan(M.day(300, 'jun').net[12]!);
    expect(M.day(300, 'jun').minHour).toBe(12); expect(M.day(300, 'dec').min).toBeLessThan(0);
  });
  it('V-15/V-16/V-17 duck: −61.34 kW at 12:00 (min), 330 kW at 20:00 (max), ramp 391.34, reverse 10–14; W-12 −141.03, W-13 −140, W-14 +381.34, W-15 (14 % only) −98.88', () => {
    expect(PV.pvgis.value.mar).toEqual([0, 0, 0, 0, 0, 0, 0.88, 100.48, 329.57, 593.23, 796.85, 950.08, 1003.42, 959.71, 853.75, 635.19, 398.63, 146.34, 0, 0, 0, 0, 0, 0]);
    const d = M.day(300);
    expect(d.min).toBeCloseTo(-61.34, 2); expect(d.minHour).toBe(12); expect(d.peak).toBe(330); expect(d.peakHour).toBe(20); expect(d.ramp).toBeCloseTo(391.34, 2);
    expect(d.reverseHours).toEqual([10, 11, 12, 13, 14]); expect(M.C8).toBeCloseTo(-61.34, 2); expect(M.C8W.sign).toBeCloseTo(61.34, 2);
    expect(M.C8W.w12).toBeCloseTo(-141.03, 2); expect(M.C8W.w13).toBe(-140); expect(M.C8W.w14).toBeCloseTo(381.34, 2); expect(M.C8W.w15).toBeCloseTo(-98.88, 2);
    // every wrong model lies outside C8's 2 % tolerance
    for (const w of [M.C8W.w12, M.C8W.w13, M.C8W.w14, M.C8W.w15, M.C8W.sign]) expect(rel(w, M.C8)).toBeGreaterThan(0.05);
    expect(PV.pvgis.value.jun[12]).toBe(965.92); expect(PV.pvgis.value.dec[12]).toBe(895.04);
  });
  it('V-18 C12 175.731 A (W-17 166.945, W-18 158.597, W-19 304.375); V-20 ratios', () => {
    expect(M.C12).toBeCloseTo(175.731, 3); expect(M.C12W.w17).toBeCloseTo(166.945, 3); expect(M.C12W.w18).toBeCloseTo(158.597, 3); expect(M.C12W.w19).toBeCloseTo(304.375, 3);
    expect(lineCurrent(1, 400, 0.95) / lineCurrent(1, 400)).toBeCloseTo(1.05263, 5);
  });
  it('V-19/V-22/V-23 screen 4 modes at 0.6 km, 120 kW', () => {
    const [p1, p95, sec, ieee] = M.MODES.map((m) => M.s4(m));
    expect(p1!.vEnd).toBeCloseTo(422.43, 2); expect(p95!.vEnd).toBeCloseTo(415.13, 2);
    expect(p1!.vBus).toBeCloseTo(400.64, 2); expect(p95!.vBus).toBeCloseTo(399.05, 2);
    expect(p1!.i).toBeCloseTo(164.01, 2); expect(p95!.i).toBeCloseTo(175.68, 2);
    expect(p1!.lossKW).toBeCloseTo(6.537, 3); expect(p95!.lossKW).toBeCloseTo(7.500, 3);
    expect(M.approx4(1)).toBeCloseTo(24.302, 3); expect(M.approx4(0.95)).toBeCloseTo(16.837, 3);
    expect(sec!.vEnd).toBeCloseTo(421.79, 2); expect(sec!.qAbs).toBeCloseTo(3.55, 2); expect(sec!.i).toBeCloseTo(164.33, 2);
    expect(ieee!.vEnd).toBeCloseTo(418.29, 2); expect(ieee!.qAbs).toBeCloseTo(22.64, 2); expect(ieee!.i).toBeCloseTo(168.55, 2);
    expect(p95!.lossKW / p1!.lossKW).toBeGreaterThan(1.1);
  });
  it('V-21 C14: R/X 1.300 kvar/kW (W-21 0.769); transformer R/X 0.1914; 0.33 kvar/kW cancels 25.4 % of the cable rise', () => {
    expect(M.C14.key).toBeCloseTo(1.3, 12); expect(M.C14.w21).toBeCloseTo(0.769, 3); expect(M.RT / M.XT).toBeCloseTo(0.1914, 4);
    expect(approxRise(1, 0.33, 0, M.X_KM) / approxRise(1, 0, M.R_KM, 0)).toBeCloseTo(-0.254, 3);
  });
});

describe('pv lab items', () => {
  it('MCQ keys and wrong-answer feedback for every wrong option', () => {
    for (const q of [C1, C3, C4, C6, C7, C9, C10, C11, C13, C15, C16, C17, Q3, Q5]) {
      for (const o of q.options) if (o.id !== q.answer) expect(q.wrong[o.id], `${q.id}:${o.id}`).toBeTruthy();
      expect(q.options.some((o) => o.id === q.answer)).toBe(true);
    }
  });
  it('V-25 seeded Q1, Q2, Q4: every wrong value kept is ≥ 3 % from the key; Q1 drops 0.8 km (W-07 within 3 %)', () => {
    expect(Q1_LENS).toEqual([0.2, 0.3, 0.4, 0.5, 0.6, 0.7]);
    expect(Q2_LENS).toEqual([0.3, 0.4, 0.5, 0.6, 0.7]); // review PV m-8: W-07 always ≥ 3 % away, graded wrong with its note
    for (const make of [q1, q2, q4]) for (let s = 1; s <= 300; s++) {
      const g = splitmix32(s * 7919); const q = make(() => g() / 4294967296);
      expect(Number.isFinite(q.answer) && q.answer > 0).toBe(true);
      const kept = q.wrong.filter((w) => rel(w.value, q.answer) > 0.03);
      for (const w of kept) expect(rel(w.value, q.answer)).toBeGreaterThanOrEqual(0.03);
      // every wrong model is either the key itself (Q4 at PF 1, dropped from the map) or ≥ 3 % from it, so none is graded wrong without its note
      for (const w of q.wrong) { const d = rel(w.value, q.answer); expect(d < 1e-9 || d >= 0.03).toBe(true); }
      // the wrong models that differ are never accepted within the item's tolerance
      for (const w of q.wrong) if (rel(w.value, q.answer) > 1e-9) expect(rel(w.value, q.answer)).toBeGreaterThan(q.tol);
      expect(q.prompt.ar).not.toMatch(/NaN|undefined/); expect(q.prompt.en).not.toMatch(/NaN|undefined/);
      // never a Try item: C2 is cable-only 0.4 km / 120 kW; C5 is 0.6 km; C12 is 120 kW at 0.95 and 415 V
      expect(q.prompt.en).not.toMatch(/^An inverter exports 120 kW at power factor 0\.95.*415 V/);
    }
  });
  it('the inverter is never «leading/lagging» (W-26): only the advanced sign note quotes SEC\'s words', () => {
    const all: string[] = [];
    const walk = (o: unknown, path: string) => { if (typeof o === 'string') { if (!path.startsWith('adv.sign.')) all.push(o); } else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walk(v, path ? `${path}.${k}` : k); };
    walk(S, '');
    expect(all.filter((s) => /متقدم|متأخر|leading|lagging/i.test(s))).toEqual([]);
    expect(S.adv.sign.en).toContain('0.95 leading');
  });
  it('dated chips: SEC v3.2 shows (2020), SERA shows 13 Nov 2026; the old 15 % / 3 % rule is labelled former; assumptions carry status A', () => {
    for (const c of [PV.immunity, PV.band, PV.qCap, PV.modes, PV.qv, PV.reconnect, PV.interface, PV.lom, PV.faultI]) { expect(c.chip.ar).toContain('(2020)'); expect(c.chip.en).toContain('(2020)'); }
    expect(PV.sera.chip.en).toContain('13 Nov 2026'); expect(PV.ecra.chip.ar).toContain('قاعدة سابقة');
    for (const c of [PV.load, PV.derate, PV.stiff, PV.r90, PV.lumped, PV.bus410]) expect(c.status).toBe('A');
    expect(PV.ieee.status).toBe('Vs'); expect(PV.model.status).toBe('D');
  });
  it('strings: the screen-later note names its screen; English stems exist', () => {
    expect(S.later.en).toContain('{n}'); expect(S.later.ar).toContain('{n}');
    const was = lang.value; lang.value = 'en';
    expect(S.q4(100, '0.95', 410).en).toContain('absorbing'); expect(S.q4(100, '1.00', 410).en).not.toContain('absorbing');
    lang.value = was;
  });
});

describe('plot labels in Arabic (review PV-I1)', () => {
  it('svgText: RTL isolate, Latin runs in LTR isolates, a leading «(unit)» moves to the end; English unchanged', async () => {
    const { svgText } = await import('../../src/lab/kit/teach');
    const was = lang.value;
    lang.value = 'en';
    expect(svgText(S.yQ.en)).toBe(S.yQ.en); expect(svgText('(V) جهد الخط')).toBe('(V) جهد الخط');
    lang.value = 'ar';
    const q = svgText(S.yQ.ar);
    expect(q.startsWith('⁧') && q.endsWith('⁩')).toBe(true);
    expect(q).toContain('يمتص (+)'); expect(q).toContain('يُنتج (−)'); expect(q).toContain('(⁦kvar⁩)');
    expect(svgText('(V) جهد الخط')).toBe('⁧جهد الخط (⁦V⁩)⁩');
    expect(svgText('500 kVA')).toBe('500 kVA');
    lang.value = was;
  });
  it('no Arabic plot label or legend of this lab ends with a bare sign or slash, and each sign sits beside its word', () => {
    const labels = [S.xKm, S.yV, S.profL, S.limL, S.yKw, S.curV, S.curI, S.curMin, S.crossL, S.xH, S.yKw3, S.sLoad, S.sPv, S.sNet, S.sRated, S.xPu, S.yQ, S.sSec, S.sIeee, S.sOp, S.yBarV, S.yBarI];
    for (const l of labels) expect(l.ar, l.ar).not.toMatch(/[+−\-/]\s*$/);
    expect(S.yQ.ar).toMatch(/^يمتص \(\+\) \/ يُنتج \(−\)/);
  });
});
