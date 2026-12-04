"""AC power and power-factor cross-check: src/engine/power.ts (validation/out/engine.json) vs an own numpy restatement.

Run:  python3 validation/check_power.py [validation/out/engine.json]      (validation/run_all.sh runs everything)

References (written from the formulas in research/20 §C1.1 and §C2.1, not from the TypeScript):
  np    numpy/cmath: Z = R + j(2πfL − 1/(2πfC)), I = V/Z, S = V·conj(I), PF = cos(angle S), p(t) = v(t)·i(t) with
        v = √2|V|cos(ωt + ∠V), RMS by numpy over the samples, Qc = P(tan(arccos pf1) − tan(arccos pf2)) with numpy
        tan/arccos, C = Q/(ωU²) (×1/3 for delta), Q(U) = Qr(U/Ur)², PF_true = DPF/√(1+THD²), h = √(Ssc/Qc).
        The p(t) split is checked against a direct product and against a numerical mean over one cycle.
  phasor an independent check of correction by phasors: the bank's capacitance is inserted in parallel with the load
        impedance (Z_load from P and Q1 at U), and the PF of the parallel combination is computed (research/27 §4 check
        "inserting that C in parallel with the load impedance gives PF 0.950002").
  r20   research/20 §C1.5/§C2.6 printed values (E1.2, E1.3, E2.1–E2.4).
"""
import cmath
import json
import math
import sys

import numpy as np

ROWS = []
T_NP, T_PRINT = 1e-11, 5e-4
W = 2 * math.pi * 60


def row(case, qty, ref_name, ref, got, tol, scale=None):
    err = abs(got - ref) / max(abs(ref), scale or 0.0, 1e-300)
    ROWS.append((case, qty, ref_name, ref, got, err, tol, "OK" if err <= tol else "FAIL"))


def crow(case, qty, ref_name, ref, got, tol, scale=None):
    ref = complex(ref)
    got = complex(*got)
    sc = max(abs(ref), scale or 0.0)
    row(case, qty + " re", ref_name, ref.real, got.real, tol, scale=sc)
    row(case, qty + " im", ref_name, ref.imag, got.imag, tol, scale=sc)


def kind(q, s):
    return "unity" if abs(q) <= 1e-9 * max(s, 1) else ("lagging" if q > 0 else "leading")


def check_kind(case, ref, got):
    ROWS.append((case, "PF word", "np", ref, got, 0.0 if ref == got else 1.0, 0, "OK" if ref == got else "FAIL"))


def main(path):
    pw = json.load(open(path))["pw"]
    by = {}
    for k in pw:
        name, inp, out = k["name"], k["in"], k["out"]
        by[name] = k
        if k["kind"] == "series":
            v = complex(inp["v"])
            z = complex(inp["r"], W * inp["l"] - (1 / (W * inp["c"]) if inp["c"] > 0 else 0))
            i = v / z
            s = v * i.conjugate()
            crow(name, "Z", "np", z, out["z"], T_NP)
            crow(name, "I", "np", i, out["i"], T_NP)
            crow(name, "S", "np", s, out["S"], T_NP)
            row(name, "PF", "np", math.cos(cmath.phase(s)), out["pf"], T_NP, 1.0)
            row(name, "φ (°)", "np", math.degrees(cmath.phase(s)), out["phi"], T_NP, 90.0)
            check_kind(name, kind(s.imag, abs(s)), out["kind"])
            for t, p, pp, pq in out["split"]:
                wt = math.radians(t)
                pv = math.sqrt(2) * abs(v) * math.cos(wt + cmath.phase(v)) * math.sqrt(2) * abs(i) * math.cos(wt + cmath.phase(i))
                row(name, f"p({t}°)", "np", pv, p, T_NP, abs(s))
                row(name, f"pP+pQ({t}°)", "np", pv, pp + pq, T_NP, abs(s))
            th = np.radians(np.arange(3600) / 10)
            pmean = np.mean(2 * abs(v) * abs(i) * np.cos(th + cmath.phase(v)) * np.cos(th + cmath.phase(i)))
            row(name, "mean p = P", "np", pmean, out["S"][0], 1e-9, abs(s))
        elif k["kind"] == "wave":
            v = complex(*inp["v"])
            th = np.radians(np.arange(inp["n"]))
            x = math.sqrt(2) * abs(v) * np.cos(th + cmath.phase(v))
            row(name, "RMS (numpy over samples)", "np", float(np.sqrt(np.mean(x * x))), out["rms"], T_NP)
            row(name, "RMS = |V|", "np", abs(v), out["rms"], T_NP)
            for n, got in out["samples"]:
                row(name, f"v({n}°)", "np", float(x[n]), got, T_NP, abs(v))
        elif k["kind"] == "pfc":
            p, pf1, pf2, u, conn = inp["p"], inp["pf1"], inp["pf2"], inp["u"], inp["conn"]
            t1, t2 = float(np.tan(np.arccos(pf1))), float(np.tan(np.arccos(pf2)))
            qc = p * (t1 - t2)
            row(name, "tanφ1", "np", t1, out["tan1"], T_NP)
            row(name, "tanφ2", "np", t2, out["tan2"], T_NP)
            row(name, "Q1", "np", p * t1, out["q1"], T_NP)
            row(name, "Qc", "np", qc, out["qc"], T_NP)
            cf = qc / ((3 if conn == "delta" else 1) * W * u * u)
            row(name, f"C ({conn})", "np", cf, out["cF"], T_NP)
            row(name, "Q from C (round trip)", "np", qc, out["qBack"], T_NP)
            if conn != "single":  # three-phase line current I = P/(√3·U·PF)
                row(name, "I before", "np", p / (math.sqrt(3) * u * pf1), out["i1"], T_NP)
                row(name, "I after", "np", p / (math.sqrt(3) * u * pf2), out["i2"], T_NP)
            s2 = abs(complex(p, p * t2))
            row(name, "S after", "np", s2, out["after"]["s"], T_NP)
            row(name, "PF after", "np", pf2, out["after"]["pf"], T_NP, 1.0)
            check_kind(name, "lagging", out["after"]["kind"])
            # independent phasor check: load impedance from (P, Q1) at U, bank capacitance in parallel
            if conn == "single":
                vph, cph = u, cf
                pph, qph = p, p * t1
            else:
                vph = u / math.sqrt(3)
                cph = cf * 3 if conn == "delta" else cf  # delta C per branch ⇔ 3C per leg of the equivalent star
                pph, qph = p / 3, p * t1 / 3
            zl = vph ** 2 / complex(pph, -qph)  # S = |V|²/Z* ⇒ Z = |V|²/conj(S)
            ztot = 1 / (1 / zl + 1j * W * cph)
            st = vph * (vph / ztot).conjugate()
            row(name, "PF with C in parallel", "phasor", pf2, math.cos(cmath.phase(st)), 1e-12, 1.0)
        elif k["kind"] == "sweep":
            p, q1, u = inp["p"], inp["q1"], inp["u"]
            row(name, "Q1 = P·tan(arccos 0.85)", "np", p * float(np.tan(np.arccos(0.85))), q1, T_NP)
            for qc, q, s, pf, kd, ia in out:
                qq = q1 - qc
                ss = math.hypot(p, qq)
                row(name, f"Q @ {qc / 1e3:.0f} kvar", "np", qq, q, T_NP, ss)
                row(name, f"S @ {qc / 1e3:.0f} kvar", "np", ss, s, T_NP)
                row(name, f"PF @ {qc / 1e3:.0f} kvar", "np", p / ss, pf, T_NP, 1.0)
                row(name, f"I @ {qc / 1e3:.0f} kvar", "np", ss / (math.sqrt(3) * u), ia, T_NP)
                check_kind(f"{name} @ {qc / 1e3:.0f} kvar", kind(qq, ss), kd)
        elif k["kind"] == "cable":
            for pf, i, loss in out:
                ii = inp["p"] / (math.sqrt(3) * inp["u"] * pf)
                row(name, f"I @ PF {pf}", "np", ii, i, T_NP)
                row(name, f"3I²R @ PF {pf}", "np", 3 * ii * ii * inp["r"], loss, T_NP)
        elif k["kind"] == "misc":
            for qr, ur, u, got in out["bankAt"]:
                row(name, f"bank {qr} kvar/{ur} V at {u} V", "np", qr * (u / ur) ** 2, got, T_NP)
            for dpf, thd, got in out["truePf"]:
                row(name, f"true PF {dpf}, THD {thd}", "np", dpf / math.sqrt(1 + thd ** 2), got, T_NP)
            for ssc, qc, got in out["hr"]:
                row(name, f"h_r Ssc {ssc:.3g}, Qc {qc:.3g}", "np", math.sqrt(ssc / qc), got, T_NP)

    # printed research/20 values
    e12 = by["E1.2 series RL 10 Ω 50 mH"]["out"]
    row("E1.2 (r20)", "|Z|", "r20", 21.338, abs(complex(*e12["z"])), T_PRINT)
    row("E1.2 (r20)", "φ (°)", "r20", 62.05, e12["phi"], T_PRINT)
    row("E1.2 (r20)", "|I|", "r20", 10.779, abs(complex(*e12["i"])), T_PRINT)
    row("E1.2 (r20)", "P", "r20", 1161.9, e12["S"][0], T_PRINT)
    row("E1.2 (r20)", "Q", "r20", 2190.0, e12["S"][1], T_PRINT)
    row("E1.2 (r20)", "PF", "r20", 0.4686, e12["pf"], T_PRINT)
    e13 = by["E1.3 series RLC +100 µF"]["out"]
    row("E1.3 (r20)", "|Z|", "r20", 12.607, abs(complex(*e13["z"])), T_PRINT)
    row("E1.3 (r20)", "φ (°)", "r20", -37.51, e13["phi"], T_PRINT)
    row("E1.3 (r20)", "|I|", "r20", 18.244, abs(complex(*e13["i"])), T_PRINT)
    e21 = by["E2.1 single phase 5 kW 0.75 → 0.95, 230 V"]["out"]
    row("E2.1 (r20)", "Qc (var)", "r20", 2766.2, e21["qc"], T_PRINT)
    row("E2.1 (r20)", "C (µF)", "r20", 138.70, e21["cF"] * 1e6, T_PRINT)
    e22 = by["E2.2 300 kW 0.80 → 0.93, 400 V delta"]["out"]
    row("E2.2 (r20)", "Qc (kvar)", "r20", 106.43, e22["qc"] / 1e3, T_PRINT)
    row("E2.2 (r20)", "C delta (µF)", "r20", 588.2, e22["cF"] * 1e6, T_PRINT)
    row("E2.2 (r20)", "C star (µF)", "r20", 1764.5, by["E2.2 same, star"]["out"]["cF"] * 1e6, T_PRINT)
    row("E2.2 (r20)", "I before (A)", "r20", 541.3, e22["i1"], T_PRINT)
    row("E2.2 (r20)", "I after (A)", "r20", 465.6, e22["i2"], T_PRINT)
    e23 = by["E2.3 1000 kVA 850 kW 0.85 → 0.95 (lab screen 4)"]["out"]
    row("E2.3 (r20)", "Q1 (kvar)", "r20", 526.78, e23["q1"] / 1e3, T_PRINT)
    row("E2.3 (r20)", "Qc (kvar)", "r20", 247.40, e23["qc"] / 1e3, T_PRINT)
    row("E2.3 (r20)", "S after (kVA)", "r20", 894.74, e23["after"]["s"] / 1e3, T_PRINT)
    misc = by["bank rating, true PF, resonance order"]["out"]
    row("E2.4 (r20)", "true PF", "r20", 0.8821, misc["truePf"][0][2], T_PRINT)
    row("E2.4 (r20)", "ceiling", "r20", 0.9285, misc["truePf"][1][2], T_PRINT)

    bad = [r for r in ROWS if r[7] != "OK"]
    w = max(len(r[0]) for r in ROWS)
    q = max(len(r[1]) for r in ROWS)
    print(f"{'case':{w}}  {'quantity':{q}}  ref    {'reference':>15} {'engine':>15} {'rel.err':>9} {'tol':>7}  ok")
    for case, qty, rn, ref, got, err, tol, st in ROWS:
        if isinstance(ref, str):
            print(f"{case:{w}}  {qty:{q}}  {rn:6} {ref:>15} {got:>15} {'':>9} {'':>7}  {st}")
        else:
            print(f"{case:{w}}  {qty:{q}}  {rn:6} {ref:15.8g} {got:15.8g} {err:9.2e} {tol:7.0e}  {st}")
    names = {r[0].split(" @ ")[0] for r in ROWS}
    print(f"\npower: {len(ROWS)} comparisons over {len(names)} named cases, {len(bad)} failed")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "validation/out/engine.json"))
