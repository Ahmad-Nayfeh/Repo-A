"""Earthing and earth potential rise: src/engine/earth.ts and src/lab/earth (validation/out/earth.json, from
validation/dump_earth.ts) vs independent references (docs/labs/earth.md §11, V-01..V-18).

Run:  python3 validation/check_earth.py [validation/out/earth.json]      (validation/run_all.sh runs everything)

References (written from the spec, not from the TypeScript):
  py     numpy/math restatement: EPR = s·3I₀·R_E; hemisphere r₀ = ρ/(2πR_E), V(r) = ρI/(2π·max(r, r₀));
         U_T = EPR − V(r₀ + 1); U_S(r) = V(r) − V(r + 1); Dwight R = ρ/(2πL)(ln(4L/a) − 1) with numpy's log;
         IEC standard-inverse time 0.14/((I/Is)^0.02 − 1)·TMS.
  sec    SDCS-03 Part III Table 1 (2.4 m × 16 mm) typed again from the PDF values in the spec (exact).
  sc     validation/check_sc.py's numpy sequence-network harness (checked there against pandapower) on the dumped
         network, with the electrode in the loop as a fault impedance s·R_E (review EARTH-I1).
  print  the values printed in the spec §11 to their printed digits (the fault currents are the `sc` engine values,
         themselves cross-checked against pandapower in validation/check_sc.py).
V-17 regenerates the seeded Q1–Q3 instance spaces here, checks each dumped instance belongs to its space and has the
right key, and that every wrong value shown is ≥ 3 % from the key (the lab drops the others).
V-01b rebuilds the SLG loop with the electrode as fault impedance s·R_E in check_sc.py's harness.
V-18 computes the reserved IEEE 80 values and checks that the lab's strings never print them (owner decision O-1).
"""
import json
import math
import re
import sys
from pathlib import Path

import numpy as np

sys.dont_write_bytecode = True  # no __pycache__ in validation/
sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_sc import harness  # noqa: E402  (the numpy sequence-network harness, itself checked against pandapower)

ROWS = []
T_PY = 1e-9
T_SC = 1e-7  # engine vs numpy harness: separate matrix solutions; the 0 km cases with a fault impedance differ by ~1e-9


def row(case, qty, ref_name, ref, got, tol, absolute=False):
    err = abs(got - ref) if absolute else abs(got - ref) / max(abs(ref), 1e-300)
    ROWS.append((case, qty, ref_name, ref, got, err, tol, "OK" if err <= tol else "FAIL"))


def r0_of(rho, re_):
    return rho / (2 * math.pi * re_)


def v_of(rho, i, r, r0):
    return rho * i / (2 * math.pi * max(r, r0))


def touch(rho, i, re_):
    r0 = r0_of(rho, re_)
    return i * re_ - v_of(rho, i, r0 + 1, r0)


def step(rho, i, re_, r):
    r0 = r0_of(rho, re_)
    return v_of(rho, i, r, r0) - v_of(rho, i, r + 1, r0)


def dwight(rho, l, a):
    return rho / (2 * math.pi * l) * (float(np.log(4 * l / a)) - 1)


def si_time(i, pickup, tms):
    m = min(i / pickup, 20)  # IEC 60255 curves are defined up to 20 × Is; the game's relay caps M there (protection.ts M_CAP)
    return tms * 0.14 / (m ** 0.02 - 1)


E_PH = 13800 / math.sqrt(3)
LOOP = {}
SEC_ONE = {10: 3.54, 30: 10.62, 50: 17.7, 100: 35.38, 300: 106.2, 500: 177, 1000: 354}
SEC_100 = {1: 35.38, 2: 20.52, 3: 15.2, 4: 12.03, 8: 7.43, 12: 5.31}


def seeded_space(item):
    if item == "q1":
        return {(i, r): i * r for i in range(200, 901, 100) for r in (1, 2, 3, 5, 8, 10) if i * r < 0.5 * E_PH}  # capped at E/2 (review EARTH m-5)
    if item == "q2":
        sp = {}
        for rho in (30, 50, 100, 300):
            for i in (200, 300, 500):
                for d in (5, 8, 10, 15, 20):
                    r0 = r0_of(rho, 5)
                    k = v_of(rho, i, d, r0)
                    ws = [rho * i / (2 * math.pi * (d - r0)) if d > r0 else math.inf, rho * i / (4 * math.pi * d)]
                    if d > r0 + 0.5 and all(abs(w - k) >= 0.03 * k for w in ws):
                        sp[(rho, i, d)] = k
        return sp
    return {(rho, l): dwight(rho, l, 0.008) for rho in (30, 50, 100, 300) for l in (1.2, 2.4, 3.6) if not (rho == 100 and l == 2.4)}


def parse(item, prompt):
    nums = [float(x) for x in re.findall(r"(?<![A-Za-z_₀])(\d+(?:\.\d+)?)", prompt)]
    if item == "q1":
        return (int(nums[0]), int(nums[1]))
    if item == "q2":  # ρ, I, r0, r
        return (int(nums[0]), int(nums[1]), int(nums[3]))
    return (int(nums[3]), nums[2])  # "16 mm", "a = 8 mm", L, ρ


def main(path):
    data = json.loads(Path(path).read_text())
    for c in data["cases"]:
        n, k, i, o = c["name"], c["kind"], c["in"], c["out"]
        if k == "sc":
            row(n, "3I0 NER 2 km (A)", "print", 855, round(o["ner"]), 0, True)
            row(n, "3I0 solid 2 km (kA)", "print", 5.00, round(o["solid"] / 1000, 2), 0, True)
            row(n, "3I0 busbar NER (A)", "print", 1008, round(o["bus"]), 0, True)
            row(n, "3PH 2 km (kA)", "print", 11.37, round(o["ik3"] / 1000, 2), 0, True)
            row(n, "earth element (s)", "py", si_time(o["ner"], i["pickup"], i["tms"]), o["tRelay"], T_PY)
            row(n, "earth element printed (s)", "print", 0.395, round(o["tRelay"], 3), 0, True)
            row(n, "clearing printed (s)", "print", 0.455, round(o["tClear"], 3), 0, True)
        elif k == "loop":
            h = harness(i)
            share, re_ = i["share"], i["rE"]
            row(n, "3I0 (A)", "sc", h["ikA"], o["i3"], T_SC)
            row(n, "I_E (A)", "sc", share * h["ikA"], o["iE"], T_SC)
            row(n, "EPR (V)", "sc", share * h["ikA"] * re_, o["epr"], T_SC)
            row(n, "EPR % of E", "sc", 100 * share * h["ikA"] * re_ / E_PH, o["pct"], T_SC)
            row(n, "EPR < E", "py", 1, 1 if o["epr"] < E_PH else 0, 0, True)
            row(n, "clearing (s)", "py", si_time(h["ikA"], i["pickup"], i["tms"]) + i["cb"], o["tClear"], T_PY)
            if i["km"] == 2 and re_ == 5 and share == 1:
                LOOP[i["earthing"]] = (o["i3"], o["epr"], o["tClear"])
                pr = {"ner": (557, 2784, 35), "solid": (1226, 6129, 77)}[i["earthing"]]
                row(n, "3I0 printed", "print", pr[0], round(o["i3"]), 0, True)
                row(n, "EPR printed", "print", pr[1], round(o["epr"]), 0, True)
                row(n, "% printed", "print", pr[2], round(o["pct"]), 0, True)
            if i["km"] == 2 and re_ == 25 and share == 1 and i["earthing"] == "ner":
                row(n, "3I0 printed (review)", "print", 232, round(o["i3"]), 0, True)
                row(n, "EPR printed (review)", "print", 5807, round(o["epr"]), 0, True)
        elif k == "c2":
            row(n, "EPR", "py", 557 * 5, o["key"], T_PY)
            for key, ref in (("w02", 557 / 3 * 5), ("w03", 5000), ("w04", 56850)):
                row(n, key, "print", ref, o[key], T_PY)
        elif k == "c3":
            row(n, "solid EPR", "print", 6130, o["solid"], T_PY)
            row(n, "ratio = solid/NER loop current", "py", o["iSolid"] / o["iNer"], o["ratio"], T_PY)
            row(n, "ratio printed", "print", 2.20, round(o["ratio"], 2), 0, True)
        elif k == "r0":
            row(n, "r0 (m)", "py", r0_of(100, 5), o, T_PY)
            row(n, "r0 printed", "print", 3.18310, round(o, 5), 0, True)
        elif k == "profile":
            r0 = r0_of(i["rho"], i["rE"])
            printed = [2785.0, 2119.23, 1772.99, 1477.49, 886.49, 443.25, 177.30, 88.65]
            for r, got, pr in zip(i["r"], o, printed):
                row(n, f"V({r:.3f})", "py", v_of(i["rho"], i["i"], r, r0), got, T_PY)
                row(n, f"V({r:.3f}) printed", "print", pr, round(got, 2), 0, True)
        elif k == "c5":
            r0 = r0_of(100, 5)
            row(n, "key", "py", v_of(100, 557, 10, r0), o["key"], T_PY)
            row(n, "W-07 edge", "py", 100 * 557 / (2 * math.pi * (10 - r0)), o["w07"], T_PY)
            row(n, "W-08 full space", "py", 100 * 557 / (4 * math.pi * 10), o["w08"], T_PY)
            row(n, "key printed", "print", 886.49, round(o["key"], 2), 0, True)
            row(n, "W-07 printed", "print", 1300.43, round(o["w07"], 2), 0, True)
            row(n, "W-08 printed", "print", 443.25, round(o["w08"], 2), 0, True)
        elif k == "c6":
            row(n, "touch", "py", touch(100, 557, 5), o["touch"], T_PY)
            row(n, "touch printed", "print", 665.77, round(o["touch"], 2), 0, True)
            row(n, "touch/EPR printed", "print", 0.23906, round(o["touch"] / 2785, 5), 0, True)
            for key, r, pr in (("s5", 5, 295.50), ("s10", 10, 80.59), ("s20", 20, 21.11)):
                row(n, f"step {r}", "py", step(100, 557, 5, r), o[key], T_PY)
                row(n, f"step {r} printed", "print", pr, round(o[key], 2), 0, True)
        elif k == "w06":
            ref = i["epr"] * (i["r1"] - i["r"]) / (i["r1"] - i["r0"])
            row(n, "linear", "py", ref, o, T_PY)
            row(n, "linear printed", "print", 2619.39, round(o, 2), 0, True)
        elif k == "share":
            for rho, got, pr in zip(i["rhos"], o, (0.51153, 0.094793)):
                row(n, f"touch/EPR ρ {rho}", "py", touch(rho, 557, 5) / (557 * 5), got, T_PY)
                row(n, f"touch/EPR ρ {rho} printed", "print", pr, round(got, 5 if rho == 30 else 6), 0, True)
            row(n, "touch ρ 30 printed (V)", "print", 1424.60, round(o[0] * 2785, 2), 0, True)
        elif k == "rod":
            row(n, "Dwight 2.4 m", "py", dwight(100, 2.4, 0.008), o["key"], T_PY)
            row(n, "Dwight 4.8 m", "py", dwight(100, 4.8, 0.008), o["r48"], T_PY)
            row(n, "W-12 a = 16 mm", "py", dwight(100, 2.4, 0.016), o["w12"], T_PY)
            row(n, "W-13 half", "py", dwight(100, 2.4, 0.008) / 2, o["w13"], T_PY)
            for key, pr, d in (("key", 40.3861, 4), ("r48", 22.4913, 4), ("ratio", 0.55691, 5), ("w12", 35.7895, 4), ("w13", 20.1930, 4)):
                row(n, f"{key} printed", "print", pr, round(o[key], d), 0, True)
        elif k == "rods":
            for rho, got, pr, d in zip(i["rhos"], o, (12.1158, 121.158, 403.861), (4, 3, 3)):
                row(n, f"ρ {rho}", "py", dwight(rho, 2.4, 0.008), got, T_PY)
                row(n, f"ρ {rho} printed", "print", pr, round(got, d), 0, True)
        elif k == "sec":
            for rho, got in zip((10, 30, 50, 100, 300, 500, 1000), o["one"]):
                row(n, f"1 rod ρ {rho}", "sec", SEC_ONE[rho], got, 0, True)
            for m, got in zip((2, 3, 4, 8, 12), o["at100"]):
                row(n, f"{m} rods ρ 100", "sec", SEC_100[m], got, 0, True)
        elif k == "crowd":
            for m, got, pr in zip(i["n"], o, (1.160, 1.289, 1.360, 1.680, 1.801)):
                row(n, f"{m} rods", "sec", SEC_100[m] / (SEC_ONE[100] / m), got, T_PY)
                row(n, f"{m} rods printed", "print", pr, round(got, 3), 0, True)
        elif k == "e1":
            row(n, "E1 a", "print", 1200, o["a"], 0, True)
            row(n, "E1 share of E (%)", "py", 100 * 1200 / E_PH, o["pct"], T_PY)
        elif k == "e2":
            r0 = r0_of(50, 4)
            row(n, "r0", "py", r0, o["r0"], T_PY)
            row(n, "V(3)", "py", v_of(50, 500, 3, r0), o["v3"], T_PY)
            row(n, "touch (closed form)", "py", 2000 * (1 - r0 / (r0 + 1)), o["touch"], T_PY)
            for key, pr, d in (("r0", 1.98944, 5), ("v3", 1326.29, 2), ("touch", 669.02, 2)):
                row(n, f"{key} printed", "print", pr, round(o[key], d), 0, True)
        elif k == "e3":
            row(n, "R", "py", dwight(200, 3, 0.008), o["r"], T_PY)
            row(n, "R printed", "print", 66.9853, round(o["r"], 4), 0, True)
        elif k == "grid":
            for g in o:
                rho, cur, re_, r, l = g["rho"], g["i"], g["rE"], g["r"], g["l"]
                z = r0_of(rho, re_)
                e = cur * re_
                ref = [e, z, v_of(rho, cur, r, z), touch(rho, cur, re_), step(rho, cur, re_, r), dwight(rho, l, 0.008),
                       rho * cur / (2 * math.pi * r), rho * cur / (4 * math.pi * r)]
                zz = min(z, 19)
                ref.append(0 if r >= 20 else e * (20 - max(r, zz)) / (20 - zz))
                for j, (a, b) in enumerate(zip(ref, g["out"])):
                    row(f"grid ρ{rho} I{cur} R{re_} r{r}", f"q{j}", "py", a, b, T_PY, absolute=abs(a) < 1e-9)
        elif k == "seeded":
            item = i["item"]
            sp = seeded_space(item)
            worst = math.inf
            for q in o:
                key = parse(item, q["prompt"])
                ok = key in sp
                row(n, f"instance {key} in space", "py", 1, 1 if ok else 0, 0, True)
                if not ok:
                    continue
                row(n, f"key {key}", "py", sp[key], q["answer"], T_PY)
                for w in q["wrong"]:
                    d = abs(w - q["answer"]) / q["answer"]
                    if d > 0.03:  # the lab shows it
                        worst = min(worst, d)
            row(n, "closest shown wrong ≥ 3 %", "py", 1, 1 if worst >= 0.03 else 0, 0, True)
            print(f"{n}: {len(o)} instances from {len(sp)}; closest shown wrong model {worst * 100:.2f} % from the key")
        else:
            raise SystemExit(f"unknown case kind {k}")

    # V-18: reserved IEEE 80 values (not shown; O-1), at the lab case's clearing time (NER, 2 km, R_E 5 Ω in the loop)
    ts, cs, rs = LOOP["ner"][2], 1.0, 100.0
    row("V-18 clearing time printed", "t_s", "print", 0.587, round(ts, 3), 0, True)
    ieee = {"t50": (1000 + 1.5 * cs * rs) * 0.116 / math.sqrt(ts), "s50": (1000 + 6 * cs * rs) * 0.116 / math.sqrt(ts),
            "t70": (1000 + 1.5 * cs * rs) * 0.157 / math.sqrt(ts), "s70": (1000 + 6 * cs * rs) * 0.157 / math.sqrt(ts)}
    for key, pr in (("t50", 174.16), ("s50", 242.31), ("t70", 235.72), ("s70", 327.95)):
        row("V-18 reserved IEEE 80 (not shown)", key, "print", pr, round(ieee[key], 2), 0, True)
    ui = "".join(p.read_text() for p in (Path(__file__).resolve().parent.parent / "src" / "lab" / "earth").glob("*.ts*"))
    for key, v in ieee.items():
        for txt in (f"{v:.2f}", f"{v:.1f}", f"{v:.0f} V"):
            hits = len(re.findall(rf"(?<![0-9.]){re.escape(txt)}", ui))
            row("V-18 UI never prints it", f"{key} '{txt}'", "py", 0, hits, 0, True)

    bad = [r for r in ROWS if r[7] != "OK"]
    w = max(len(r[0]) for r in ROWS)
    q = max(len(r[1]) for r in ROWS)
    print(f"{'case':{w}}  {'quantity':{q}}  ref    {'reference':>15} {'engine':>15} {'err':>9} {'tol':>7}  ok")
    for case, qty, rn, ref, got, err, tol, st in ROWS:
        if st != "OK" or not case.startswith("grid"):
            print(f"{case:{w}}  {qty:{q}}  {rn:6} {ref:15.8g} {got:15.8g} {err:9.2e} {tol:7.0e}  {st}")
    names = {r[0] for r in ROWS}
    print(f"\nearth: {len(ROWS)} comparisons over {len(names)} named cases, {len(bad)} failed")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "validation/out/earth.json"))
