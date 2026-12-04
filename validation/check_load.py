"""Transformer loading cross-check: src/engine/thermal.ts + src/engine/loading.ts (validation/out/load.json, written by
validation/dump_load.ts) vs independent references.

Run:  python3 validation/check_load.py [validation/out/load.json]      (validation/run_all.sh runs everything)

References (written from the IEC 60076-7:2005 equations as read in IS 2026 (Part 7):2009, research/05 §1, not from the
TypeScript):
  py     own restatements: ageing eq. (2) 2^((θh−98)/6) and eq. (3) exp(15000/383 − 15000/(θh+273)); the steady state
         θa + Δθor·[(1+K²R)/(1+R)]^x + Δθhr·K^y; the closed-form exponential response of eqs. (5)–(7) with f1, f2 for a
         load step; the Annex C forward-difference equations C.6–C.11; the daily ambient half-cosines; EV charging power
         as the overlap of each car's charging interval with each minute; |S| = |P + jQ|.
  fd     the same day solved independently by the Annex C forward-difference equations with 0.1-min sub-steps and
         ageing integrated by the trapezium rule (a different method: agreement within 0.15 K and 1 % of loss of life).
  iec    printed values: Table 2 (ageing rates, to the printed digits), Table C.2 (hot-spot at 41 steps, ±0.15 K) and
         the loss of life 8851 min, Annex E (θo 76.7 °C, θh 114.2 °C after 30 min).
  sec    SEC 51-SDMS-04 Table 4 emergency loading (research/12 T12-d): hot-spot ≤ 140 °C (one-sided).
"""
import json
import math
import sys

import numpy as np

ROWS = []
T_EX = 1e-9


def row(case, qty, ref_name, ref, got, tol, scale=None):
    err = abs(got - ref) / max(abs(ref), scale or 0.0, 1e-300)
    ROWS.append((case, qty, ref_name, ref, got, err, tol, "OK" if err <= tol else "FAIL"))


def arow(case, qty, ref_name, ref, got, abs_tol):
    """absolute tolerance, reported as a relative error against abs_tol/|ref| for the table"""
    err = abs(got - ref)
    ROWS.append((case, qty, ref_name, ref, got, err, abs_tol, "OK" if err <= abs_tol else "FAIL"))


def v_kraft(t):
    return 2.0 ** ((t - 98.0) / 6.0)


def v_up(t):
    return math.exp(15000.0 / 383.0 - 15000.0 / (t + 273.0))


def V(t, paper):
    return v_kraft(t) if paper == "kraft" else v_up(t)


def oil_rise(p, K):
    return p["dThetaOr"] * ((1 + K * K * p["R"]) / (1 + p["R"])) ** p["x"]


def sec(p0, pk, extra=0.0):
    return dict(dThetaOr=45.0 + extra, dThetaHr=18.0, R=pk / p0, x=0.8, y=1.6, k11=1.0, k21=1.0, k22=2.0, tauO=180.0, tauW=4.0, paper="kraft")


def steady_h(p, K, a):
    return a + oil_rise(p, K) + p["dThetaHr"] * K ** p["y"]


def step_response(p, k1, k2, a, t):
    """IEC eqs. (5)–(7): θo and θh t minutes after a step k1 → k2 from the steady state at k1."""
    doi = oil_rise(p, k1)
    dhi = p["dThetaHr"] * k1 ** p["y"]
    f1 = 1 - math.exp(-t / (p["k11"] * p["tauO"]))
    f2 = p["k21"] * (1 - math.exp(-t / (p["k22"] * p["tauW"]))) - (p["k21"] - 1) * (1 - math.exp(-t / (p["tauO"] / p["k22"])))
    to = a + doi + (oil_rise(p, k2) - doi) * f1
    dh = dhi + (p["dThetaHr"] * k2 ** p["y"] - dhi) * f2
    return to, to + dh


def amb(m, lo, hi, tmin=300, tmax=900):
    m = m % 1440
    if tmin <= m < tmax:
        f = (m - tmin) / (tmax - tmin)
        return lo + (hi - lo) * (1 - math.cos(math.pi * f)) / 2
    f = ((m - tmax) % 1440) / (1440 - (tmax - tmin))
    return hi - (hi - lo) * (1 - math.cos(math.pi * f)) / 2


def shape(m, sh):
    xs = np.arange(25) * 60.0
    ys = np.array(list(sh) + [sh[0]])
    return float(np.interp(m % 1440, xs, ys))


def ev_minutes(f):
    """kW in each minute: overlap of every car's charging interval [s, s+d) (wrapped at midnight) with [m, m+1)."""
    out = np.zeros(1440)
    if f["n"] <= 0:
        return out
    d = f["kwh"] / f["kw"] * 60.0
    for i in range(f["n"]):
        s = (f["start"] + i * f["span"] / f["n"]) % 1440
        e = s + d
        for lo, hi in ([(s, min(e, 1440.0))] + ([(0.0, e - 1440.0)] if e > 1440 else [])):
            for m in range(int(math.floor(lo)), min(1440, int(math.ceil(hi)))):
                out[m] += max(0.0, min(hi, m + 1) - max(lo, m))
    return out * f["kw"]


def day_inputs(d):
    ev = ev_minutes(dict(n=d["n"], kw=d["kw"], kwh=d["kwh"], start=d["start"], span=d["span"]))
    K, A = np.zeros(1440), np.zeros(1440)
    q = math.sqrt(1 - d["pf"] ** 2)
    for m in range(1440):
        sb = shape(m + 0.5, d["shape"]) * d["peak"] * 500.0
        K[m] = math.hypot(sb * d["pf"] + ev[m], sb * q) / 500.0
        A[m] = amb(m + 0.5, d["lo"], d["hi"]) + d["dA"]
    return K, A


def day_exact(p, K, A, warm=2):
    """per-minute exact exponential update of θo, Δθh1, Δθh2 (own code); V at each minute's end × 1 min"""
    th_o = A[0] + oil_rise(p, K[0])
    h1 = p["k21"] * p["dThetaHr"] * K[0] ** p["y"]
    h2 = (p["k21"] - 1) * p["dThetaHr"] * K[0] ** p["y"]
    eo, e1, e2 = math.exp(-1 / (p["k11"] * p["tauO"])), math.exp(-1 / (p["k22"] * p["tauW"])), math.exp(-1 / (p["tauO"] / p["k22"]))
    H, O, lol = [], [], 0.0
    for dd in range(warm + 1):
        for m in range(1440):
            oi = A[m] + oil_rise(p, K[m])
            g = p["dThetaHr"] * K[m] ** p["y"]
            th_o = oi + (th_o - oi) * eo
            h1 = p["k21"] * g + (h1 - p["k21"] * g) * e1
            h2 = (p["k21"] - 1) * g + (h2 - (p["k21"] - 1) * g) * e2
            if dd == warm:
                h = th_o + h1 - h2
                H.append(h)
                O.append(th_o)
                lol += v_kraft(h)
    return np.array(H), np.array(O), lol


def day_fd(p, K, A, warm=2, sub=10):
    """Annex C forward differences C.6–C.11 at Dt = 1/sub min; ageing by the trapezium rule"""
    dt = 1.0 / sub
    th_o = A[0] + oil_rise(p, K[0])
    h1 = p["k21"] * p["dThetaHr"] * K[0] ** p["y"]
    h2 = (p["k21"] - 1) * p["dThetaHr"] * K[0] ** p["y"]
    H, lol, prev = [], 0.0, None
    for dd in range(warm + 1):
        for m in range(1440):
            for _ in range(sub):
                g = p["dThetaHr"] * K[m] ** p["y"]
                d_o = dt / (p["k11"] * p["tauO"]) * (oil_rise(p, K[m]) - (th_o - A[m]))
                d1 = dt / (p["k22"] * p["tauW"]) * (p["k21"] * g - h1)
                d2 = dt / (p["tauO"] / p["k22"]) * ((p["k21"] - 1) * g - h2)
                th_o, h1, h2 = th_o + d_o, h1 + d1, h2 + d2
                h = th_o + h1 - h2
                if dd == warm and prev is not None:
                    lol += 0.5 * (v_kraft(prev) + v_kraft(h)) * dt
                prev = h
            if dd == warm:
                H.append(th_o + h1 - h2)
    return np.array(H), lol


TABLE2_KRAFT = [0.125, 0.25, 0.5, 1.0, 2.0, 4.0, 8.0, 16.0, 32.0, 64.0, 128.0]
TABLE2_UP = [0.036, 0.073, 0.145, 0.282, 0.536, 1.0, 1.83, 3.29, 5.8, 10.1, 17.2]
TABLE_C2 = [90.5, 91.6, 92.7, 93.2, 94.3, 95.6, 97.2, 98.6, 100.0, 101.6, 118.6, 132.1, 143.5, 152.4, 158.8, 163.6, 168.2, 171.5, 173.6, 175.7,
            176.1, 175.6, 173.8, 171.5, 167.8, 164.3, 160.1, 156.0, 151.1, 146.8, 136.9, 129.1, 122.8, 117.5, 113.1, 110.0, 106.6, 104.5, 102.6, 100.4, 99.3]


def main(path):
    with open(path, encoding="utf-8") as fh:
        data = json.load(fh)["load"]
    for c in data:
        name, kind, inp, out = c["name"], c["kind"], c["in"], c["out"]
        if kind == "ageing":
            printed = TABLE2_KRAFT if inp["paper"] == "kraft" else TABLE2_UP
            for t, got, pr in zip(inp["thetas"], out, printed):
                row(name, f"V({t} °C)", "py", V(t, inp["paper"]), got, T_EX)
                # half a unit of the last printed decimal
                dec = len(repr(pr).split(".")[1]) if "." in repr(pr) else 0
                arow(name, f"V({t} °C) printed {pr}", "iec", pr, got, 0.5 * 10 ** -dec + 1e-12)
        elif kind == "annexC":
            p = inp["p"]
            th_o = inp["thA"][0] + oil_rise(p, inp["K"][0])
            g0 = p["dThetaHr"] * inp["K"][0] ** p["y"]
            h1, h2, lol = p["k21"] * g0, (p["k21"] - 1) * g0, 0.0
            mine = [th_o + h1 - h2]
            for n in range(1, 41):
                K, a, dt = inp["K"][n], inp["thA"][n], inp["dt"]
                g = p["dThetaHr"] * K ** p["y"]
                th_o += dt / (p["k11"] * p["tauO"]) * (oil_rise(p, K) - (th_o - a))
                h1 += dt / (p["k22"] * p["tauW"]) * (p["k21"] * g - h1)
                h2 += dt / (p["tauO"] / p["k22"]) * ((p["k21"] - 1) * g - h2)
                mine.append(th_o + h1 - h2)
                lol += V(mine[-1], p["paper"]) * dt
            for n in range(41):
                row(name, f"θh step {n}", "py", mine[n], out["th"][n], T_EX)
                arow(name, f"θh step {n} printed {TABLE_C2[n]}", "iec", TABLE_C2[n], out["th"][n], 0.15)
            row(name, "loss of life 40 steps (min)", "py", lol, out["lol"][40], T_EX)
            row(name, "loss of life 8851 min printed (6.15 days)", "iec", 8851, out["lol"][40], 0.01)
        elif kind == "annexE":
            to, th = step_response(inp["p"], inp["k1"], inp["k2"], inp["thetaA"], inp["minutes"])
            row(name, "θo after 30 min", "py", to, out["thetaO"], 1e-9)
            row(name, "θh after 30 min", "py", th, out["thetaH"], 1e-9)
            arow(name, "θo 76.7 °C printed", "iec", 76.7, out["thetaO"], 0.1)
            arow(name, "θh 114.2 °C printed", "iec", 114.2, out["thetaH"], 0.1)
        elif kind == "steady":
            for g in out:
                p = sec(inp["p0"], inp["pk"], g["extra"])
                tag = f"K {g['K']}, {g['a']} °C, +{g['extra']} K"
                row(name, f"θo {tag}", "py", g["a"] + oil_rise(p, g["K"]), g["thetaO"], T_EX)
                row(name, f"θh {tag}", "py", steady_h(p, g["K"], g["a"]), g["thetaH"], T_EX)
                row(name, f"V {tag}", "py", v_kraft(steady_h(p, g["K"], g["a"])), g["v"], 1e-8)
                if g["K"] == 1 and g["a"] == 35 and g["extra"] == 0:
                    row(name, "SEC rating basis: 98 °C at K 1, 35 °C", "sec", 98.0, g["thetaH"], T_EX)
                if g["K"] == 1 and g["a"] == 43.4 and g["extra"] == 0:
                    row(name, "lab C2: 43.4 + 45 + 18 = 106.4 °C", "py", 106.4, g["thetaH"], T_EX)
        elif kind == "ratio":
            p = sec(inp["p0"], inp["pk"])
            h08, h10 = steady_h(p, 0.8, inp["a"]), steady_h(p, 1.0, inp["a"])
            row(name, "θh at 0.8", "py", h08, out["h08"], T_EX)
            row(name, "θh at 1.0", "py", h10, out["h10"], T_EX)
            row(name, "V ratio", "py", v_kraft(h10) / v_kraft(h08), out["ratio"], 1e-8)
        elif kind == "emergency":
            p = sec(1.0, inp["R"])
            for k2, t, key in [(1.33, inp["t133"], "h133"), (1.5, inp["t150"], "h150")]:
                _, th = step_response(p, 0.75, k2, inp["amb"], t)
                row(name, f"θh after {t} min at {k2}", "py", th, out[key], 1e-9)
                row(name, f"θh ≤ 140 °C after {t} min at {k2} (one-sided: 1 = met)", "sec", 1.0, 1.0 if out[key] <= 140.0 else 0.0, 0.0)
        elif kind == "lol":
            row(name, "loss of life (h)", "py", sum(h * v_kraft(t) for h, t in inp["levels"]), out, T_EX)
        elif kind == "ambient":
            for m, got in zip(inp["mins"], out):
                arow(name, f"θa at {m} min", "py", amb(m, inp["lo"], inp["hi"], inp["tMin"], inp["tMax"]), got, 1e-9)
        elif kind == "shape":
            for m, got in zip(inp["mins"], out):
                arow(name, f"shape at {m} min", "py", shape(m, inp["shape"]), got, 1e-12)
        elif kind == "ev":
            mine = ev_minutes(inp)
            arow(name, "max |ΔkW| over 1440 minutes", "py", 0.0, float(np.max(np.abs(mine - np.array(out)))), 1e-9)
            row(name, "energy (kWh) = n × 10 kWh", "py", inp["n"] * inp["kwh"], float(np.sum(out)) / 60.0, 1e-9)
        elif kind == "kva":
            q = math.sqrt(max(0.0, 1 - inp["pf"] ** 2))
            row(name, "|S| (kVA)", "py", math.hypot(inp["s"] * inp["pf"] + inp["ev"], inp["s"] * q), out, T_EX)
        elif kind == "day":
            p = sec(inp["p0"], inp["pk"], inp["extra"])
            K, A = day_inputs(inp)
            H, O, lol = day_exact(p, K, A)
            k = int(np.argmax(H))
            row(name, "max θh (exact update)", "py", float(H[k]), out["maxH"], 1e-9)
            row(name, "time of max (min)", "py", k + 1, out["atMin"], 0.0)
            row(name, "loss of life (min)", "py", lol, out["lolMin"], 1e-9)
            row(name, "max K", "py", float(np.max(K)), out["maxK"], 1e-9)
            got = np.array(out["thetaH"])
            arow(name, "θh every 30 min, max |Δ|", "py", 0.0, float(np.max(np.abs(H[29::30] - got))), 1e-8)
            arow(name, "θo every 30 min, max |Δ|", "py", 0.0, float(np.max(np.abs(O[29::30] - np.array(out["thetaO"])))), 1e-8)
            Hf, lolf = day_fd(p, K, A)
            arow(name, "max θh (forward differences)", "fd", float(np.max(Hf)), out["maxH"], 0.15)
            row(name, "loss of life (forward differences)", "fd", lolf, out["lolMin"], 0.01)
        else:
            raise SystemExit(f"unknown kind {kind}")

    by = {c["name"]: c for c in data}
    d0 = by["day: peak 0.9, kiosk, no EVs (screen 3)"]["out"]
    hw = by["day: heatwave +5 K (C7)"]["out"]
    row("lab C7", "heatwave loss-of-life ratio = 2^(5/6)", "py", 2 ** (5 / 6), hw["lolMin"] / d0["lolMin"], 1e-9)
    row("lab C6", "base day: hot-spot peak between 16:00 and 17:00", "py", 1.0, 1.0 if 960 <= d0["atMin"] <= 1020 else 0.0, 0.0)
    now, man = by["day: 40 × 7.4 kW on arrival (C10)"]["out"], by["day: 40 × 7.4 kW managed (C10)"]["out"]
    row("lab C10", "managed within 0.5 K of the no-EV day (scale 100 K)", "py", d0["maxH"], man["maxH"], 0.005)
    row("lab C10", "on arrival at least 7 K above the no-EV day", "py", 1.0, 1.0 if now["maxH"] - d0["maxH"] > 7 else 0.0, 0.0)
    row("lab C5", "19 h", "py", 19.0, by["loss of life 2 h at 110 °C + 22 h at 92 °C"]["out"], T_EX)
    row("lab C8", "496.9 kVA", "py", 496.89, by[f"apparent power 400 kVA at 0.85 + 110 kW"]["out"], 1e-4)

    bad = [r for r in ROWS if r[7] != "OK"]
    w = max(len(r[0]) for r in ROWS)
    q = max(len(r[1]) for r in ROWS)
    print(f"{'case':{w}}  {'quantity':{q}}  ref    {'reference':>15} {'engine':>15} {'err':>9} {'tol':>7}  ok")
    for case, qty, rn, ref, got, err, tol, st in ROWS:
        print(f"{case:{w}}  {qty:{q}}  {rn:6} {ref:15.8g} {got:15.8g} {err:9.2e} {tol:7.0e}  {st}")
    names = {r[0] for r in ROWS}
    print(f"\nloading: {len(ROWS)} comparisons over {len(names)} named cases, {len(bad)} failed")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "validation/out/load.json"))
