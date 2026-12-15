import { describe, it, expect } from 'vitest';
import { BIDI_RUN } from '../../src/lab/kit/teach';
import * as P3 from '../../src/lab/3ph/strings';
import * as SC from '../../src/lab/sc/strings';
import * as ID from '../../src/lab/idmt/strings';
import * as PW from '../../src/lab/power/strings';
import * as TX from '../../src/lab/tx/strings';
import * as LO from '../../src/lab/load/strings';
import * as RE from '../../src/lab/rel/strings';
import * as CA from '../../src/lab/cable/strings';
import { CB, CB3D } from '../../src/data/cables';
import * as CAB3D from '../../src/rmu/cableStrings';
import * as SUB3D from '../../src/rmu/subStrings';
import { SUB } from '../../src/data/substation';
import * as PVS from '../../src/lab/pv/strings';
import { PV, EA } from '../../src/data/constants';
import * as EAS from '../../src/lab/earth/strings';
import { stepText, swName } from '../../src/lab/rel/RelLab';
import { s1, flisr, MODES } from '../../src/lab/rel/model';
import { lang } from '../../src/i18n/i18n';
import * as RV from '../../src/review/strings';
import * as TPS from '../../src/lab/tprot/strings';
import { TP, IL } from '../../src/data/constants';
import * as ILS from '../../src/lab/ilock/strings';
import * as TPT from '../../src/lab/tprot/teach';
import * as SCT from '../../src/lab/sc/teach';
import * as IDT from '../../src/lab/idmt/teach';
import * as CAT from '../../src/lab/cable/teach';
import * as TXT from '../../src/lab/tx/teach';
import * as P3T from '../../src/lab/3ph/teach';
import * as POT from '../../src/lab/power/teach';
import * as LOT from '../../src/lab/load/teach';
import * as EAT from '../../src/lab/earth/teach';
import * as PVT from '../../src/lab/pv/teach';
import * as RET from '../../src/lab/rel/teach';
import * as ILT from '../../src/lab/ilock/teach';
import * as TPLT from '../../src/lab/kit/templateText';

/** The rel lab builds its step lines and switch names at run time: collect them in Arabic. */
function relRuntime(): { ar: string }[] {
  const was = lang.value; lang.value = 'ar';
  const out = [...MODES.flatMap((m) => s1(m).p.steps), ...[0, 1, 2, 3].flatMap((c) => [...flisr(c, 1).steps, ...flisr(c, 0.62).steps])].map((x) => ({ ar: stepText(x) }));
  out.push(...['A1.L', 'A4.R', 'B1.R', 'CB-A', 'CB-B'].map((x) => ({ ar: swName(x) })));
  out.push(...[RE.S.q1(2500, 400, 150, 20, 40, 120), RE.S.q3(40, 90), RE.S.cbName('A'), RE.S.mbName('A2 (نحو A3)'), RE.S.cable('A1', 'A2')].map((x) => ({ ar: x.ar })));
  lang.value = was;
  return out;
}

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
    ...arabic(TX), ...arabic(TX.S.q1(1500, 4.5)), ...arabic(TX.S.q2(1000, 0.8, 0.85)), ...arabic(TX.S.q3(500, 0.35)),
    ...arabic(RE), ...relRuntime().map((x) => x.ar),
    ...arabic(LO), ...arabic(LO.S.q1(43.5, true)), ...arabic(LO.S.q1(30, false)), ...arabic(LO.S.q2(113)), ...arabic(LO.S.q3(3, 116, 86)), ...arabic(LO.S.q4(350, 12, 7.4)),
    ...arabic(CA), ...arabic(CB), ...arabic(CAB3D), ...arabic(CB3D), ...arabic(SUB3D), ...arabic(SUB), ...arabic(CA.S.q1(240, 45, 1.5, 1.25)), ...arabic(CA.S.q2(185, 200, 2.5, 0.85)), ...arabic(CA.S.q3(12, 0.4)), CA.S.later.ar.replace('{n}', '3'),
    ...arabic(PVS), ...arabic(PV), ...arabic(PVS.S.q1(0.5, 120)), ...arabic(PVS.S.q2(0.7)), ...arabic(PVS.S.q4(100, '0.95', 410)), ...arabic(PVS.S.q4(60, '1.00', 405)), PVS.S.later.ar.replace('{n}', '4'),
    ...arabic(EAS), ...arabic(EA), ...arabic(EAS.S.q1(500, 3)), ...arabic(EAS.S.q2(100, 800, '3.18', 10)), ...arabic(EAS.S.q3(300, '3.6')), EAS.S.later.ar.replace('{n}', '2'), EAS.S.eprShare.ar.replace('{s}', '100'),
    ...arabic(TPS), ...arabic(TP), ...arabic(TPS.S.q1(1000)), ...arabic(TPS.S.q2(1000, 6, 65, 0.15, '672.4')), ...arabic(TPS.S.q3(100, '0.5', '0.116')), TPS.S.smallest.ar.replace('{r}', '63'), TPS.S.lbl.progress.ar.replace('{n}', '3').replace('{of}', '14'),
    TPS.S.fromRelay.ar.replace('{is}', '65').replace('{hs}', '900 A').replace('{ie}', '20'), TPS.S.fromRelay.ar.replace('{hs}', TPS.S.hsOffWord.ar),
    ...arabic(ILS), ...arabic(IL), ...arabic(ILS.S.q1(40, 5, 10, 10, 20)), ...arabic(ILS.S.q2(100, 500)), ...arabic(ILS.S.q3(120, 30, 5, 10, 20)), ILS.S.wait.ar.replace('{n}', '2'), ILS.S.go.ar.replace('{n}', '3'),
    ILS.S.barDesc.ar.replace('{a}', '65').replace('{t}', '100'), ILS.S.pickScore.ar.replace('{n}', '6').replace('{of}', '7'), ILS.S.lbl.progress.ar.replace('{n}', '3').replace('{of}', '15'),
    ...arabic(TPT), ...arabic(SCT), ...arabic(IDT), ...arabic(CAT), ...arabic(TXT), ...arabic(P3T), ...arabic(POT), ...arabic(LOT), ...arabic(EAT), ...arabic(PVT), ...arabic(RET), ...arabic(ILT), ...arabic(TPLT),
    ...arabic(RV), RV.R.meta.ar.replace('{n}', '4').replace('{m}', '8'), RV.R.prog.ar.replace('{n}', '2').replace('{of}', '5')];
  it('found strings', () => expect(all.length).toBeGreaterThan(100));
  it('keeps ≈, ≤, ≥, ≠, ±, ×, · and ÷ inside a run', () => {
    for (const e of ['ΔU ≈ √3·I·L·(R cosφ + X sinφ)', 'k ≈ 94.5', 'Iz ≥ 188.3 A', 'Δu ≤ 1.5 %', '±5 %', 'a ≠ b', '36 kA ÷ 34.5', '0.95 × 0.82'])
      expect(`قبل ${e} بعد`.split(new RegExp(BIDI_RUN.source, 'g'))).toEqual(['قبل ', e, ' بعد']);
  });
  it('no stray LTR characters', () => {
    const bad: string[] = [];
    for (const s of all) {
      const parts = s.split(new RegExp(BIDI_RUN.source, 'g'));
      parts.forEach((p, i) => {
        if (i % 2 === 0 && /[A-Za-z0-9Ωφθω∠µ²τ§ΔαΣκρπ₀ℓβη]/.test(p)) bad.push(`${p} ⟵ ${s}`);
        // a sign left just before a run that starts with a digit is drawn on the wrong side in RTL (review N5-I1)
        if (i % 2 === 0 && /[−+±-]$/.test(p) && /^[0-9]/.test(parts[i + 1] ?? '')) bad.push(`sign: ${p}|${parts[i + 1]} ⟵ ${s}`);
        // an operator left at paragraph level between two runs lays the two sides out right to left: «ΔU ≈ √3·…» drawn
        // as «√3·… ≈ ΔU» (review CABLE-I2), and «(107 − 98)/6» as two pieces around «)/» (review LOAD-I2); an operator between
        // two Latin runs belongs inside one run. A bracket alone in the gap is fine: it opens or closes Arabic-led content
        if (i % 2 === 0 && i > 0 && i < parts.length - 1 && /^[\s≈≤≥=≠±×÷·/^<>()+\-−]+$/.test(p) && /[≈≤≥=≠±×÷·/^<>+\-−]/.test(p)) bad.push(`operator between runs: ${parts[i - 1]}|${p}|${parts[i + 1]} ⟵ ${s}`);
      });
    }
    expect(bad).toEqual([]);
  });
});
