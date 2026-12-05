"""Rooftop PV on LV feeders: src/engine/pv.ts and src/lab/pv (validation/out/pv.json, from validation/dump_pv.ts) vs
independent references (docs/labs/pv.md §11, V-01..V-25).

Run:  python3 validation/check_pv.py [validation/out/pv.json]      (validation/run_all.sh runs everything)

References (written from the spec, not from the TypeScript):
  py     numpy/cmath restatement: one equivalent phase, E = U/√3 behind Z_T (from uk 5 %, Pk 4.7 kW, 500 kVA, 400 V)
         then (0.130 + j0.100)·L Ω, constant-power end bus, fixed-point sweep to |ΔV| < 1e-12 V; hosting by an upward
         1 kW scan and bisection; Q(V) equilibrium by bisection; the duck curve net = load − kWp·G/1000·0.7353
         (0.7353 = PVGIS 1777.24 kWh/kWp ÷ 2416.93 kWh/m², review PV-I2).
  pp     pandapower: ext_grid on a 13.8 kV bus, `trafo` (sn 0.5 MVA, vk 5 %, vkr 0.94 %, pfe 0, i0 0), `line` from
         parameters, `load` at the end bus (negative P for export); ext_grid on the LV bus for the cable-only cases.
  ap     the approximate formulas ΔU ≈ (P·R − Q·X)/U, P ≈ ΔU·U/R, I = P/(√3·U·PF).
  print  the values printed in the spec §11 (to the printed digits) and the frozen PVGIS numbers (no PVGIS call).
V-25 regenerates the seeded Q1/Q2/Q4 instance spaces here and checks every wrong-answer value is ≥ 3 % from the key
(or equal to it, where the lab drops it), and that each dumped instance belongs to the space.
"""
import cmath
import json
import math
import sys
import warnings

import numpy as np

ROWS = []
SQ3 = math.sqrt(3)
T_PY, T_PP = 1e-9, 1e-4

# ── the network, typed from the spec ───────────────────────────────────────────────────────────────────────────────
S_T, UK, PK, U = 500e3, 0.05, 4.7e3, 400.0
UR = PK / S_T
UX = math.sqrt(UK ** 2 - UR ** 2)
ZB = U ** 2 / S_T
ZT = complex(UR * ZB, UX * ZB)
R_KM, X_KM, I_MAX, LIMIT = 0.130, 0.100, 310.0, 420.0
TAN95 = math.sqrt(1 - 0.95 ** 2) / 0.95
# PV output factor (review PV-I2): PVGIS 5.3 yield ÷ in-plane irradiation at 25°/7° (PV-E19), rounded to 4 digits
DERATE = round(1777.24 / 2416.93, 4)  # 0.7353
LOAD = [180, 160, 150, 145, 145, 150, 170, 180, 170, 160, 155, 155, 160, 165, 170, 180, 200, 240, 290, 320, 330, 320, 290, 230]
G = {
    "mar": [0] * 6 + [0.88, 100.48, 329.57, 593.23, 796.85, 950.08, 1003.42, 959.71, 853.75, 635.19, 398.63, 146.34] + [0] * 6,
    # June and December: PVGIS 5.3 DRcalc, Riyadh, 25°/7°, as fetched 2026-12-04 (frozen in src/data/constants.ts)
    "jun": [0] * 6 + [45.8, 228.03, 452.31, 662.92, 826.98, 937.22, 965.92, 929.52, 810.27, 636.16, 421.02, 200.08, 36.67] + [0] * 5,
    "dec": [0] * 7 + [76.11, 315.16, 546.21, 743.08, 857.13, 895.04, 834.22, 696.94, 469.35, 204.91, 0.17] + [0] * 6,
}


def row(case, qty, ref_name, ref, got, tol, absolute=False):
    err = abs(got - ref) if absolute else abs(got - ref) / max(abs(ref), 1e-300)
    ROWS.append((case, qty, ref_name, ref, got, err, tol, "OK" if err <= tol else "FAIL"))


def sweep(L, p_kw, q_kvar, e=U, tx=True):
    """End and busbar line voltages, current, losses for S = p + jq drawn (3 phases) at the end of L km."""
    z = (ZT if tx else 0) + complex(R_KM, X_KM) * L
    zt = ZT if tx else 0
    E = e / SQ3
    s1 = complex(p_kw, q_kvar) * 1000 / 3
    v = complex(E, 0)
    for _ in range(500):
        i = (s1 / v).conjugate()
        nv = E - i * z
        if abs(nv - v) < 1e-12:
            v = nv
            break
        v = nv
    i = (s1 / v).conjugate()
    return dict(vEnd=SQ3 * abs(v), vBus=SQ3 * abs(E - i * zt), i=abs(i), loss=3 * abs(i) ** 2 * z.real / 1000)


def export(L, pv, pf=1.0, e=U):
    q = pv * (math.sqrt(1 - pf * pf) / pf)
    return sweep(L, -pv, q, e)


def host_v(L, pf=1.0, e=U):
    a, b = 0.0, 1.0
    while export(L, b, pf, e)["vEnd"] < LIMIT:
        a, b = b, b + 1.0
    while b - a > 1e-7:
        m = (a + b) / 2
        a, b = (a, m) if export(L, m, pf, e)["vEnd"] >= LIMIT else (m, b)
    return a


def host_i(L, pf=1.0, e=U):
    a, b = 0.0, 2000.0
    while b - a > 1e-7:
        m = (a + b) / 2
        a, b = (a, m) if export(L, m, pf, e)["i"] >= I_MAX else (m, b)
    return a


def q_abs(cv, v):
    """Absorbed reactive power (+) per the piecewise-linear Q(V) curve; produced is negative."""
    return float(np.interp(v, [cv["v1"], cv["v2"], cv["v3"], cv["v4"]], [-cv["qMax"], 0, 0, cv["qMax"]]))


def qv_eq(L, pv, cv):
    f = lambda v: export_q(L, pv, q_abs(cv, v / U))["vEnd"] - v
    a, b = 380.0, 480.0
    for _ in range(200):
        m = (a + b) / 2
        a, b = (m, b) if f(m) > 0 else (a, m)
    v = (a + b) / 2
    q = q_abs(cv, v / U)
    return dict(vEnd=v, qAbs=q, **{k: x for k, x in export_q(L, pv, q).items() if k != "vEnd"})


def export_q(L, pv, q):
    return sweep(L, -pv, q)


# ── pandapower ─────────────────────────────────────────────────────────────────────────────────────────────────────
def pp_flow(L, p_kw, q_kvar, e=U, tx=True):
    import pandapower as pp
    net = pp.create_empty_network()
    lv = pp.create_bus(net, 0.4)
    end = pp.create_bus(net, 0.4)
    if tx:
        hv = pp.create_bus(net, 13.8)
        pp.create_ext_grid(net, hv, vm_pu=e / U)
        pp.create_transformer_from_parameters(net, hv, lv, sn_mva=0.5, vn_hv_kv=13.8, vn_lv_kv=0.4, vkr_percent=0.94,
                                              vk_percent=5.0, pfe_kw=0, i0_percent=0, shift_degree=0)
    else:
        pp.create_ext_grid(net, lv, vm_pu=e / U)
    pp.create_line_from_parameters(net, lv, end, length_km=L, r_ohm_per_km=R_KM, x_ohm_per_km=X_KM, c_nf_per_km=0,
                                   max_i_ka=I_MAX / 1000)
    pp.create_load(net, end, p_mw=p_kw / 1000, q_mvar=q_kvar / 1000)
    pp.runpp(net, tolerance_mva=1e-11, max_iteration=50, numba=False)
    return dict(vEnd=net.res_bus.vm_pu[end] * U, vBus=net.res_bus.vm_pu[lv] * U, i=net.res_line.i_ka[0] * 1000,
                loss=(net.res_line.pl_mw[0] + (net.res_trafo.pl_mw[0] if tx else 0)) * 1000)


def main(path):
    warnings.filterwarnings("ignore")
    cases = json.load(open(path))["cases"]
    try:
        import pandapower  # noqa: F401
        have_pp = True
    except ImportError:
        have_pp = False
        print("pandapower not installed: pp rows skipped")
    for c in cases:
        n, k, d, o = c["name"], c["kind"], c["in"], c["out"]
        if k == "tx":
            row(n, "ur %", "py", UR * 100, o["ur"], T_PY)
            row(n, "ux %", "py", UX * 100, o["ux"], T_PY)
            row(n, "R_T Ω", "py", ZT.real, o["rt"], T_PY)
            row(n, "X_T Ω", "py", ZT.imag, o["xt"], T_PY)
            row(n, "ux % printed", "print", 4.9108, round(o["ux"], 4), 0)
            row(n, "X_T mΩ printed", "print", 15.7147, round(o["xt"] * 1000, 4), 0)
        elif k == "flow":
            ref = sweep(d["len"], d["p"], d["q"], d["e"], d["tx"])
            for q in ("vEnd", "vBus", "i", "loss"):
                row(n, q, "py", ref[q], o[q], T_PY)
            if have_pp:
                ppr = pp_flow(d["len"], d["p"], d["q"], d["e"], d["tx"])
                for q in ("vEnd", "vBus", "i", "loss"):
                    row(n, q, "pp", ppr[q], o[q], T_PP)
            pr = {"V-03 C2 exact, cable only, 0.4 km, 120 kW export": [("vEnd", 414.873, 3), ("i", 167.00, 2)],
                  "V-04 C2 exact with transformer": [("vEnd", 415.561, 3), ("vBus", 400.711, 3), ("i", 166.72, 2)],
                  "V-19 C11 PF 1, 0.6 km 120 kW": [("vEnd", 422.43, 2), ("vBus", 400.64, 2), ("i", 164.01, 2), ("loss", 6.537, 3)],
                  "V-19 C11 PF 0.95 absorbing": [("vEnd", 415.13, 2), ("vBus", 399.05, 2), ("i", 175.68, 2), ("loss", 7.500, 3)],
                  "V-12 E1 exact, 0.3 km 80 kW": [("vEnd", 408.1338, 4)],
                  "V-13 E2 exact, 0.5 km 100 kW at 0.95 absorbing": [("vEnd", 410.7241, 4)],
                  "V-13 E2 at PF 1": [("vEnd", 416.0347, 4)]}.get(n, [])
            for q, v, dg in pr:
                row(n, q + " printed", "print", v, round(o[q], dg), 0)
            if n.startswith("V-05"):
                row(n, "cable-only drop printed", "print", 20.675, round(400 - o["vEnd"], 3), 0)
        elif k == "approxC2":
            i = d["p"] * 1000 / (SQ3 * d["u"])
            refs = dict(key=d["p"] * 1000 * d["r"] / d["u"], w02=d["p"] * 1000 * d["r"] / 230, w03=i * d["r"],
                        w04=SQ3 * i * math.hypot(d["r"], d["x"]))
            for q, v in refs.items():
                row(n, q, "ap", v, o[q], T_PY)
            for q, v, dg in (("key", 15.600, 3), ("w02", 27.130, 3), ("w03", 9.0067, 4), ("w04", 19.681, 3)):
                row(n, q + " printed", "print", v, round(o[q], dg), 0)
        elif k == "approxC3":
            q = d["p"] * TAN95
            row(n, "Q kvar", "ap", q, o["q"], T_PY)
            row(n, "load drop", "ap", (d["p"] * d["r"] + q * d["x"]) * 1000 / d["u"], o["drop"], T_PY)
            row(n, "export rise", "ap", d["p"] * 1000 * d["r"] / d["u"], o["rise"], T_PY)
            row(n, "drop printed", "print", 19.544, round(o["drop"], 3), 0)
            row(n, "Q printed", "print", 39.442, round(o["q"], 3), 0)
        elif k == "hostV":
            pr = {"V-06 hosting by voltage, PF 1, 400 V": [301.5, 206.3, 156.8, 106.1, 80.1, 64.4],
                  "V-10 hosting PF 0.95 absorbing (scan upward)": [363.0, 258.5, 164.8, 121.1, 95.8],
                  "V-11 C6 busbar 410.256 V, 0.6 km": [51.05]}.get(n)
            for j, L in enumerate(d["lens"]):
                ref = host_v(L, d["pf"], d["e"])
                row(n, f"{L} km kW", "py", ref, o[j], 1e-6)
                if have_pp and j % 3 == 0:
                    v = pp_flow(L, -o[j], o[j] * math.sqrt(1 - d["pf"] ** 2) / d["pf"], d["e"])["vEnd"]
                    row(n, f"{L} km V at host", "pp", LIMIT, v, T_PP)
                if pr:
                    dg = 2 if len(pr) == 1 else 1
                    row(n, f"{L} km printed", "print", pr[j], round(o[j], dg), 0)
        elif k == "hostI":
            pr = {"V-07 hosting by current 310 A, PF 1": [222.9, 226.5, 230.0, 237.0, 243.8, 250.5],
                  "V-10 thermal at 0.6 km, PF 0.95": [216.9]}.get(n)
            for j, L in enumerate(d["lens"]):
                row(n, f"{L} km kW", "py", host_i(L, d["pf"], d["e"]), o[j], 1e-6)
                if pr:
                    row(n, f"{L} km printed", "print", pr[j], round(o[j], 1), 0)
        elif k == "cross":
            a, b = 0.05, 1.5
            while b - a > 1e-7:
                m = (a + b) / 2
                a, b = (m, b) if host_v(m) > host_i(m) else (a, m)
            row(n, "length km", "py", a, o["lenKm"], 1e-5)
            row(n, "P kW", "py", host_i(a), o["pKW"], 1e-5)
            row(n, "length printed", "print", 0.273, round(o["lenKm"], 3), 0)
            row(n, "P printed", "print", 225.5, round(o["pKW"], 1), 0)
        elif k == "approxC5":
            refs = dict(key=20 * U / (d["rt"] + d["r"] * d["len"]) / 1000, w07=20 * U / (d["r"] * d["len"]) / 1000,
                        w08=40 * U / (d["rt"] + d["r"] * d["len"]) / 1000, w06=SQ3 * U * I_MAX / 1000)
            for q, v in refs.items():
                row(n, q, "ap", v, o[q], T_PY)
            for q, v in (("key", 98.756), ("w07", 102.564), ("w08", 197.511), ("w06", 214.774)):
                row(n, q + " printed", "print", v, round(o[q], 3), 0)
        elif k == "rise":
            R = ZT.real + R_KM * d["len"]
            X = ZT.imag + X_KM * d["len"]
            q = d["p"] * math.sqrt(1 - d["pf"] ** 2) / d["pf"]
            row(n, "R Ω", "py", R, o["R"], T_PY)
            row(n, "P·R/U", "ap", d["p"] * 1000 * R / U, o["pr"], T_PY)
            row(n, "approx", "ap", (d["p"] * R - q * X) * 1000 / U, o["approx"], T_PY)
            row(n, "exact rise", "py", export(d["len"], d["p"], d["pf"])["vEnd"] - U, o["exact"], T_PY)
            if n.startswith("V-12"):
                row(n, "P·R/U printed", "print", 8.4016, round(o["pr"], 4), 0)
                row(n, "exact printed", "print", 8.1338, round(o["exact"], 4), 0)
            else:
                row(n, "Q printed", "print", 32.868, round(o["q"], 3), 0)
                row(n, "P·R/U printed", "print", 17.0020, round(o["pr"], 4), 0)
                row(n, "Q·X/U printed", "print", 5.3998, round(o["qx"], 4), 0)
                row(n, "approx printed", "print", 11.6022, round(o["approx"], 4), 0)
                row(n, "exact printed", "print", 10.7241, round(o["exact"], 4), 0)
                row(n, "PF 1 exact printed", "print", 16.0347, round(o["pf1exact"], 4), 0)
        elif k == "e3":
            R = ZT.real + R_KM * d["len"]
            row(n, "R Ω", "py", R, o["R"], T_PY)
            row(n, "approx kW", "ap", 20 * U / R / 1000, o["approx"], T_PY)
            row(n, "exact kW", "py", host_v(d["len"]), o["exact"], 1e-6)
            # spec prints 145.40; the formula gives 145.43 (printed to one decimal: 145.4)
            row(n, "approx printed (1 decimal)", "print", 145.4, round(o["approx"], 1), 0)
            row(n, "exact printed", "print", 156.8, round(o["exact"], 1), 0)
        elif k == "profile":
            for h in range(24):
                row(n, f"G({h})", "print", G["mar"][h], o[h], 0)
        elif k == "profiles":
            for m in ("jun", "dec"):
                row(n, f"{m} 24 values", "print", 0, float(np.max(np.abs(np.array(G[m]) - np.array(o[m])))), 0, True)
        elif k == "load":
            row(n, "24 values", "print", 0, float(np.max(np.abs(np.array(LOAD) - np.array(o)))), 0, True)
        elif k == "duck":
            row(n, "lab loss = 1 − PVGIS factor", "py", 1 - DERATE, d["loss"], T_PY)
            pv = np.array(G[d["month"]]) * d["kwp"] / 1000 * DERATE
            net = np.array(LOAD) - pv
            row(n, "PV max |Δ| kW", "py", 0, float(np.max(np.abs(pv - np.array(o["pv"])))), 1e-9, True)
            row(n, "net max |Δ| kW", "py", 0, float(np.max(np.abs(net - np.array(o["net"])))), 1e-9, True)
            row(n, "minimum", "py", float(net.min()), o["min"], T_PY)
            row(n, "minimum hour", "py", int(net.argmin()), o["minHour"], 0)
            row(n, "peak", "py", float(net.max()), o["peak"], T_PY)
            row(n, "peak hour", "py", int(net.argmax()), o["peakHour"], 0)
            row(n, "ramp", "py", float(net.max() - net.min()), o["ramp"], T_PY)
            rev = [h for h in range(24) if net[h] < 0]
            row(n, "reverse hours", "py", 0, 0 if rev == o["reverseHours"] else 1, 0, True)
            if d["kwp"] == 300 and d["month"] == "mar":
                row(n, "net 12:00 printed", "print", -61.34, round(o["net"][12], 2), 0)
                row(n, "ramp printed", "print", 391.34, round(o["ramp"], 2), 0)
                row(n, "reverse hours printed 10–14", "print", 0, 0 if o["reverseHours"] == [10, 11, 12, 13, 14] else 1, 0, True)
        elif k == "duckW":
            for q, v, pr in (("w12", d["load"] - d["kwp"] * d["g"] / 1000, -141.03), ("w13", d["load"] - d["kwp"], -140.0),
                             ("w14", d["load"] + d["kwp"] * d["g"] / 1000 * DERATE, 381.34),
                             ("w15", d["load"] - d["kwp"] * d["g"] / 1000 * 0.86, -98.88)):
                row(n, q, "ap", v, o[q], T_PY)
                row(n, q + " printed", "print", pr, round(o[q], 2), 0)
        elif k == "c12":
            i = d["p"] * 1000 / (SQ3 * d["u"])
            for q, v, pr in (("key", i / d["pf"], 175.731), ("w17", i, 166.945), ("w18", i * d["pf"], 158.597),
                             ("w19", d["p"] * 1000 / (d["u"] * d["pf"]), 304.375)):
                row(n, q, "ap", v, o[q], T_PY)
                row(n, q + " printed", "print", pr, round(o[q], 3), 0)
        elif k == "approx4":
            R = ZT.real + R_KM * d["len"]
            X = ZT.imag + X_KM * d["len"]
            row(n, "PF 1", "ap", d["p"] * 1000 * R / U, o["pf1"], T_PY)
            row(n, "PF 0.95", "ap", (d["p"] * R - d["p"] * TAN95 * X) * 1000 / U, o["pf95"], T_PY)
            row(n, "PF 1 printed", "print", 24.302, round(o["pf1"], 3), 0)
            row(n, "PF 0.95 printed", "print", 16.837, round(o["pf95"], 3), 0)
        elif k == "ratios":
            row(n, "current", "ap", 1 / 0.95, o["i"], T_PY)
            row(n, "losses", "ap", 1 / 0.95 ** 2, o["loss"], T_PY)
            row(n, "current printed", "print", 1.05263, round(o["i"], 5), 0)
            row(n, "losses printed", "print", 1.10803, round(o["loss"], 5), 0)
        elif k == "c14":
            row(n, "R/X cable", "ap", d["r"] / d["x"], o["key"], T_PY)
            row(n, "W-21 X/R", "ap", d["x"] / d["r"], o["w21"], T_PY)
            row(n, "transformer R/X", "py", ZT.real / ZT.imag, o["txRX"], T_PY)
            row(n, "0.33 kvar/kW cancels", "ap", 0.33 * d["x"] / d["r"], o["cancel33"], T_PY)
            row(n, "transformer R/X printed", "print", 0.1914, round(o["txRX"], 4), 0)
            row(n, "cancels printed %", "print", 25.4, round(o["cancel33"] * 100, 1), 0)
        elif k == "qv":
            for v, got in zip(d["v"], o):
                row(n, f"Q({v}) absorbed pu", "py", q_abs(d["cv"], v), got, 1e-12, True)
            pr = {1.04: 0, 1.06: -0.066, 1.075: -0.165, 1.10: -0.33}  # printed in generator sign: negative = absorbed
            for v, q in pr.items():
                row(n, f"Q({v}) printed", "print", q, round(-o[d["v"].index(v)], 3) + 0.0, 0, True)
        elif k == "qvEq":
            ref = qv_eq(d["len"], d["p"], d["cv"])
            row(n, "V end", "py", ref["vEnd"], o["vEnd"], 1e-8)
            row(n, "Q absorbed", "py", ref["qAbs"], o["qAbs"], 1e-6)
            row(n, "I", "py", ref["i"], o["i"], 1e-8)
            if have_pp:
                ppr = pp_flow(d["len"], -d["p"], o["qAbs"])
                row(n, "V end at engine Q", "pp", ppr["vEnd"], o["vEnd"], T_PP)
                row(n, "Q(V) consistent", "py", q_abs(d["cv"], ppr["vEnd"] / U), o["qAbs"], 1e-3)
            pr = {"V-22 SEC Q(V) equilibrium 0.6 km 120 kW": (421.79, 3.55, 164.33),
                  "V-23 IEEE 1547 Cat B equilibrium (S 120 kVA)": (418.29, 22.64, 168.55)}.get(n)
            if pr:
                row(n, "V printed", "print", pr[0], round(o["vEnd"], 2), 0)
                row(n, "Q printed", "print", pr[1], round(o["qAbs"], 2), 0)
                row(n, "I printed", "print", pr[2], round(o["i"], 2), 0)
        elif k == "pvgis":
            for j, v in enumerate([2248.2, 2416.93, 1777.24, 1646.14]):
                row(n, f"yield {j}", "print", v, o["yield"][j], 0)
            row(n, "PV factor = yield ÷ in-plane irradiation (4 digits)", "py", DERATE, o["derate"], T_PY)
            row(n, "horizontal per day printed", "print", 6.16, round(o["yield"][0] / 365, 2), 0)
            for j, v in enumerate([1003.42, 965.92, 895.04]):
                row(n, f"noon {('Mar', 'Jun', 'Dec')[j]}", "print", v, o["noon"][j], 0)
        elif k == "approx":
            row(n, "drop", "ap", (100 * 0.05 + 30 * 0.04) * 1000 / 400, o["drop"], T_PY)
            row(n, "rise", "ap", (100 * 0.05 - 30 * 0.04) * 1000 / 400, o["rise"], T_PY)
            row(n, "host", "ap", 20 * 400 / 0.05 / 1000, o["host"], T_PY)
            row(n, "solveExport with load", "py", sweep(0.5, 20 - 50, 5 + 50 * TAN95)["vEnd"], o["solveExport"], T_PY)
        elif k == "seeded":
            check_seeded(n, d["item"], o)
        else:
            row(n, "unknown kind", "py", 0, 1, 0, True)

    bad = [r for r in ROWS if r[7] != "OK"]
    w = max(len(r[0]) for r in ROWS)
    q = max(len(r[1]) for r in ROWS)
    print(f"{'case':{w}}  {'quantity':{q}}  ref    {'reference':>15} {'engine':>15} {'err':>9} {'tol':>7}  ok")
    for case, qty, rn, ref, got, err, tol, st in ROWS:
        print(f"{case:{w}}  {qty:{q}}  {rn:6} {ref:15.8g} {got:15.8g} {err:9.2e} {tol:7.0e}  {st}")
    names = {r[0] for r in ROWS}
    print(f"\npv: {len(ROWS)} comparisons over {len(names)} named cases, {len(bad)} failed")
    return 1 if bad else 0


def space(item):
    """The seeded instance spaces of spec §5, rebuilt here: list of (key, [wrong values])."""
    RT = ZT.real
    out = []
    if item == "q1":
        for L in (0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8):
            R = RT + R_KM * L
            if RT / R < 0.03:  # cable-only answer within 3 % of the key: length left out
                continue
            for P in range(40, 170, 10):
                key = P * 1000 * R / U
                out.append((key, [P * 1000 * R / 230, P * 1000 / (SQ3 * U) * R, P * 1000 * R_KM * L / U], []))
    elif item == "q2":
        for L in (0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0):
            R = RT + R_KM * L
            if RT / (R_KM * L) < 0.03:  # cable-only answer within 3 % of the key: length left out (review PV m-8)
                continue
            # W-08 and W-06 are the spec's wrong map; W-07 (cable only) is an extra the lab shows only where ≥ 3 % away
            out.append((20 * U / R / 1000, [40 * U / R / 1000, SQ3 * U * I_MAX / 1000], [20 * U / (R_KM * L) / 1000]))
    else:
        for P in range(40, 220, 20):
            for pf in (0.9, 0.95, 1.0):
                for u in (405, 410, 415):
                    if (P, pf, u) == (120, 0.95, 415):
                        continue
                    i = P * 1000 / (SQ3 * u)
                    out.append((i / pf, [i, i * pf, P * 1000 / (u * pf)], []))
    return out


def check_seeded(n, item, dumped):
    sp = space(item)
    worst, equal, extra_drop = math.inf, 0, 0
    for key, wrong, extra in sp:
        for w in wrong:
            d = abs(w - key) / key
            if d < 1e-12:
                equal += 1  # equals the key (Q4 at PF 1: W-17 and W-18 are the key); the lab drops it from the map
            else:
                worst = min(worst, d)
        extra_drop += sum(1 for w in extra if abs(w - key) / key < 0.03)
    row(n, f"space {len(sp)}: spec wrong models ≥ 3 % from key", "py", 0.03, min(worst, 0.03), 0)
    print(f"{n}: {len(sp)} instances; closest spec wrong model {worst * 100:.2f} % from the key; {equal} equal to it "
          f"(dropped); {extra_drop} extra W-07 values within 3 % (dropped by the lab)")
    bad = 0
    for q in dumped:
        got = sorted(round(x, 6) for x in q["wrong"])
        if not any(abs(k - q["answer"]) <= 1e-9 * k and sorted(round(x, 6) for x in w + e) == got for k, w, e in sp):
            bad += 1
    row(n, f"{len(dumped)} dumped instances (key and wrong models) in the space", "py", 0, bad, 0, True)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "validation/out/pv.json"))
