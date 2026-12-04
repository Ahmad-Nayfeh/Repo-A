"""Three-phase cross-check: src/engine/threephase.ts (validation/out/engine.json) vs an own numpy restatement.

Run:  python3 validation/check_3ph.py [validation/out/engine.json]      (validation/run_all.sh runs everything)

References (written from the formulas in research/20 §C3.1, not from the TypeScript):
  np    numpy: phasors with cmath.rect, In = ΣI, Fortescue matrix with a = exp(j2π/3), S = ΣV·conj(I),
        p(t) = Σ √2|V|cos(ωt+∠V)·√2|I|cos(ωt+∠I), Δ↔Y by the standard formulas
  r20   research/20 §C3.4 printed values (E3.1 11.547 A, 6400 W / 4800 var, 34.64 A, 19 200 W; E3.2 In 34.641∠−30°,
        I1 80, I2 11.547∠30°, unbalance 14.43 %; E3.3 5 / 3.333 / 10 Ω)
"""
import cmath
import json
import math
import sys

import numpy as np

ROWS = []
T_NP, T_PRINT = 1e-11, 5e-4
A = cmath.exp(2j * math.pi / 3)
F = np.array([[1, 1, 1], [1, A, A * A], [1, A * A, A]]) / 3


def row(case, qty, ref_name, ref, got, tol, scale=None):
    err = abs(got - ref) / max(abs(ref), scale or 0.0, 1e-300)
    ROWS.append((case, qty, ref_name, ref, got, err, tol, "OK" if err <= tol else "FAIL"))


def crow(case, qty, ref_name, ref, got, tol, scale=None):
    ref = complex(ref)
    got = complex(*got)
    sc = max(abs(ref), scale or 0.0)
    row(case, qty + " re", ref_name, ref.real, got.real, tol, scale=sc)
    row(case, qty + " im", ref_name, ref.imag, got.imag, tol, scale=sc)


def phases(vll, seq):
    vph = vll / math.sqrt(3)
    d = [0, -120, 120] if seq == "ABC" else [0, 120, -120]
    return np.array([cmath.rect(vph, math.radians(x)) for x in d])


def p_inst(v, i, deg):
    w = math.radians(deg)
    return sum(math.sqrt(2) * abs(a) * math.cos(w + cmath.phase(a)) * math.sqrt(2) * abs(b) * math.cos(w + cmath.phase(b)) for a, b in zip(v, i))


def main(path):
    tp = json.load(open(path))["tp"]
    for k in tp:
        name, out = k["name"], k["out"]
        if name.startswith("polar"):
            crow(name, "80∠−120", "np", cmath.rect(80, math.radians(-120)), out["a"], T_NP)
            crow(name, "60∠+120", "np", cmath.rect(60, math.radians(120)), out["b"], T_NP)
            crow(name, "1∠37.5", "np", cmath.rect(1, math.radians(37.5)), out["c"], T_NP)
            continue
        v = phases(k["vLL"], k["seq"])
        z = np.array([complex(a, b) for a, b in k["z"]])
        vl = np.array([v[0] - v[1], v[1] - v[2], v[2] - v[0]])
        for n in range(3):
            crow(name, f"V{'abc'[n]}", "np", v[n], out["v"][n], T_NP)
            crow(name, f"V{['ab', 'bc', 'ca'][n]}", "np", vl[n], out["vl"][n], T_NP)
        if k["conn"] == "Y4":
            i = v / z
            seq = F @ i
            sc = max(abs(i))
            for n in range(3):
                crow(name, f"I{'abc'[n]}", "np", i[n], out["i"][n], T_NP, sc)
            crow(name, "In", "np", i.sum(), out["iN"], T_NP, sc)
            for n, key in enumerate(["s0", "s1", "s2"]):
                crow(name, f"I{n}", "np", seq[n], out[key], T_NP, sc)
            pos, neg = (seq[1], seq[2]) if k["seq"] == "ABC" else (seq[2], seq[1])
            row(name, "unbalance (supply sequence)", "np", abs(neg) / abs(pos), out["unb"], T_NP, 1.0)
            s = (v * np.conj(i)).sum()
            crow(name, "S", "np", s, out["S"], T_NP)
            for deg, got in zip([0, 37, 90, 200], out["p"]):
                row(name, f"p({deg}°)", "np", p_inst(v, i, deg), got, T_NP, abs(s))
        else:
            ip = vl / z
            il = np.array([ip[0] - ip[2], ip[1] - ip[0], ip[2] - ip[1]])
            sc = max(abs(il))
            for n in range(3):
                crow(name, f"I{['ab', 'bc', 'ca'][n]}", "np", ip[n], out["iPh"][n], T_NP, sc)
                crow(name, f"I{'abc'[n]} line", "np", il[n], out["iLine"][n], T_NP, sc)
            seq = F @ il
            crow(name, "I1 line", "np", seq[1], out["s1"], T_NP, sc)
            crow(name, "I2 line", "np", seq[2], out["s2"], T_NP, sc)
            s = (vl * np.conj(ip)).sum()
            crow(name, "S (branches)", "np", s, out["S"], T_NP)
            crow(name, "S (lines, = branches)", "np", s, out["Sline"], T_NP)
            tot = z.sum()
            y = [z[0] * z[2] / tot, z[0] * z[1] / tot, z[1] * z[2] / tot]
            for n in range(3):
                crow(name, f"Z{'abc'[n]} (Δ→Y)", "np", y[n], out["y"][n], T_NP)
                crow(name, f"Z{['ab', 'bc', 'ca'][n]} (Y→Δ→back)", "np", z[n], out["back"][n], T_NP)

    # printed research/20 values
    by = {k["name"]: k["out"] for k in tp}
    e31y, e31d = by["E3.1 star balanced 16+j12"], by["E3.1 delta balanced 16+j12"]
    row("E3.1 (r20)", "|I| star", "r20", 11.547, abs(complex(*e31y["i"][0])), T_PRINT)
    row("E3.1 (r20)", "P star", "r20", 6400, e31y["S"][0], T_PRINT)
    row("E3.1 (r20)", "Q star", "r20", 4800, e31y["S"][1], T_PRINT)
    row("E3.1 (r20)", "|I_L| delta", "r20", 34.64, abs(complex(*e31d["iLine"][0])), T_PRINT)
    row("E3.1 (r20)", "P delta", "r20", 19200, e31d["S"][0], T_PRINT)
    e32 = by["star unbalanced R 2.3094/2.8868/3.849 (E3.2 currents)"]
    n = complex(*e32["iN"])
    row("E3.2 (r20)", "|In|", "r20", 34.641, abs(n), T_PRINT)
    row("E3.2 (r20)", "∠In (°)", "r20", -30, math.degrees(cmath.phase(n)), T_PRINT)
    row("E3.2 (r20)", "|I1|", "r20", 80, abs(complex(*e32["s1"])), T_PRINT)
    row("E3.2 (r20)", "|I2|", "r20", 11.547, abs(complex(*e32["s2"])), T_PRINT)
    row("E3.2 (r20)", "unbalance", "r20", 0.1443, e32["unb"], T_PRINT)
    acb = complex(*by["same, ACB"]["iN"])
    row("E3.2 ACB (r20)", "∠In (°)", "r20", 30, math.degrees(cmath.phase(acb)), T_PRINT)
    d = by["delta unbalanced 10/20/30 Ω"]["y"]
    for nme, ref, got in zip("abc", [5, 10 / 3, 10], d):
        row("E3.3 (r20)", f"Z{nme}", "r20", ref, got[0], T_PRINT)

    bad = [r for r in ROWS if r[7] != "OK"]
    w = max(len(r[0]) for r in ROWS)
    q = max(len(r[1]) for r in ROWS)
    print(f"{'case':{w}}  {'quantity':{q}}  ref    {'reference':>15} {'engine':>15} {'rel.err':>9} {'tol':>7}  ok")
    for case, qty, rn, ref, got, err, tol, st in ROWS:
        print(f"{case:{w}}  {qty:{q}}  {rn:6} {ref:15.8g} {got:15.8g} {err:9.2e} {tol:7.0e}  {st}")
    print(f"\nthree-phase: {len(ROWS)} comparisons over {len({r[0] for r in ROWS})} named cases, {len(bad)} failed")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "validation/out/engine.json"))
