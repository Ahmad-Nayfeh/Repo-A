"""MV cable cross-check: src/engine/cable.ts (validation/out/cable.json, from validation/dump_cable.ts) vs independent
references.

Run:  python3 validation/check_cable.py [validation/out/cable.json]      (validation/run_all.sh runs everything)

References (written from the sources, not from the TypeScript):
  tab    the tables typed again here from the printed pages (SCC MV catalogue pp. 79–82, 151, 155, 157; SEC DPS 2004
         Tables 1.3, 1.5, 1.8), compared value by value with the tables the engine uses.
  np     numpy/cmath restatements: Iz = I0·kθ·kd·kρ·kg with the factors looked up here; ΔU ≈ √3·I·L·(R cosφ + X sinφ)
         and the exact drop from the phasor circuit Vs = Vr + I·(R + jX)·L (receiving end at nominal); the IEC 60949
         adiabatic k = K·√ln((θf + β)/(θi + β)); IEC 60255 standard inverse t = TMS·0.14/(M^0.02 − 1), M capped at 20,
         plus the breaker; the sizing rule as three independent checks.
  print  printed results: SCC p. 82 (Al 0.0937·S kA for 1 s; 1 % apart from the IEC constants, see below);
         research/20 §C6.4 E6.1 (14.132 V approx., 14.134 V exact, 3.533 %) and E6.2 (209.2 A, 2.242 %);
         SEC DPS Table 1.5 (300 A at 35 °C) × Table 1.8 (0.95 at 40 °C) = 285 A as the game's alternative value.
"""
import cmath
import json
import math
import sys

ROWS = []
T_NP, T_PRINT = 1e-12, 5e-4
SQ3 = math.sqrt(3)

# ── the printed tables, typed again from the PDFs ─────────────────────────────────────────────────────────────────
SEC = [70, 95, 120, 150, 185, 240, 300]
AMPS = dict(zip(SEC, [171, 203, 232, 260, 294, 340, 384]))  # SCC p. 155, 3-core Al unarmoured, in ground
R90 = dict(zip(SEC, [0.568, 0.41, 0.324, 0.264, 0.209, 0.158, 0.126]))  # SCC p. 151, 8.5/15 kV
X60 = dict(zip(SEC, [0.12, 0.12, 0.11, 0.11, 0.11, 0.10, 0.10]))  # SCC p. 157
GROUND = {20: 1.09, 25: 1.04, 30: 1.0, 35: 0.95, 40: 0.90, 45: 0.85, 50: 0.80}  # SCC p. 79, XLPE
DEPTH = {0.8: 1.0, 1.0: 0.98, 1.25: 0.96, 1.5: 0.95, 1.75: 0.94, 2.0: 0.92, 2.5: 0.91, 3.0: 0.90}  # p. 79, ≤ 300 mm²
SOIL_S = {0.8: 1.14, 0.9: 1.10, 1.0: 1.07, 1.2: 1.0, 1.5: 0.93, 2.0: 0.84, 2.5: 0.76}  # p. 80, 25–150 mm²
SOIL_L = {0.8: 1.16, 0.9: 1.11, 1.0: 1.07, 1.2: 1.0, 1.5: 0.92, 2.0: 0.82, 2.5: 0.74}  # p. 80, 185–400 mm²
SPACING = [0, 0.15, 0.30, 0.45, 0.60]
GROUP = {2: [0.80, 0.84, 0.88, 0.90, 0.92], 3: [0.70, 0.74, 0.79, 0.83, 0.86], 4: [0.64, 0.69, 0.75, 0.79, 0.83],
         5: [0.58, 0.65, 0.72, 0.77, 0.80], 6: [0.56, 0.62, 0.70, 0.75, 0.79]}  # p. 81, multicore flat, direct
DPS_300, DPS_40, DPS_VD = 300, 0.95, 1.5


def row(case, qty, ref_name, ref, got, tol):
    err = abs(got - ref) / max(abs(ref), 1e-300)
    ROWS.append((case, qty, ref_name, ref, got, err, tol, "OK" if err <= tol else "FAIL"))


def amp_ref(s, l):
    g = GROUND[l["groundC"]] * DEPTH[l["depthM"]] * (SOIL_S if s <= 150 else SOIL_L)[l["soil"]]
    if l["cables"] > 1:
        g *= GROUP[l["cables"]][SPACING.index(l["spacingM"])]
    return AMPS[s] * g


def vd_ref(i, l, r, x, pf, u):
    sn = math.sqrt(1 - pf * pf)
    approx = SQ3 * i * l * (r * pf + x * sn)
    vr = u * 1000 / SQ3
    vs = vr + cmath.rect(i, -math.acos(pf)) * complex(r, x) * l
    exact = SQ3 * (abs(vs) - vr)
    return approx, exact, approx / (u * 10), exact / (u * 10)


def k_ref(K, beta, ti=90, tf=250):
    return K * math.sqrt(math.log((tf + beta) / (ti + beta)))


def t_ref(i, pickup, tms, brk):
    m = min(i / pickup, 20)
    return tms * 0.14 / (m ** 0.02 - 1) + brk


def main(path):
    with open(path) as f:
        data = json.load(f)
    scc, dps = data["tables"]["scc"], data["tables"]["dps"]

    # the engine's tables equal the pages as typed here
    for s in SEC:
        row("tables (SCC pp. 151, 155, 157)", f"I0, R, X {s} mm² equal", "tab", 1,
            int([AMPS[s], R90[s], X60[s]] == [scc["amps"][str(s)], scc["rAc90"][str(s)], scc["x60"][str(s)]]), 0)
    for name, ref in (("ground", GROUND), ("depth", DEPTH), ("soilSmall", SOIL_S), ("soilLarge", SOIL_L)):
        got = sorted((a, b) for a, b in scc[name])
        row("tables (SCC pp. 79–80)", f"{name}: {len(ref)} points equal", "tab", 1, int(got == sorted(ref.items())), 0)
    for n, r in GROUP.items():
        row("tables (SCC p. 81)", f"grouping {n} cables: 5 spacings equal", "tab", 1, int(scc["group"][str(n)] == r), 0)
    row("tables (SEC DPS 1.3, 1.5, 1.8)", "300 A, 0.95 at 40 °C, 1.5 %", "tab", DPS_300 + DPS_40 + DPS_VD,
        dps["amps300Al"] + dict((a, b) for a, b in dps["ground"])[40] + dps["vdPrimaryPct"], 0)

    k_al = None
    for c in data["cases"]:
        n, i, o = c["name"], c["in"], c["out"]
        if c["kind"] == "amp":
            row(n, "Iz (A)", "np", amp_ref(i["s"], i["l"]), o["iz"], T_NP)
            if n.startswith("game 40"):
                row(n, "rounds to the game's 278 A", "print", 278, round(o["iz"]), 0)
                row(n, "DPS route 300 × 0.95", "print", 285.0, DPS_300 * DPS_40, T_NP)
        elif c["kind"] == "vd":
            a, e, ap, ep = vd_ref(i["i"], i["l"], i["r"], i["x"], i["pf"], i["u"])
            row(n, "ΔU approx (V)", "np", a, o["approxV"], T_NP)
            row(n, "ΔU exact (V)", "np", e, o["exactV"], 1e-9)
            row(n, "Δu approx (%)", "np", ap, o["approxPct"], T_NP)
            if n.startswith("research/20 E6.1"):
                row(n, "approx 14.132 V", "print", 14.132, o["approxV"], T_PRINT)
                row(n, "exact 14.134 V", "print", 14.134, o["exactV"], T_PRINT)
                row(n, "3.533 %", "print", 3.533, o["approxPct"], T_PRINT)
            if n.startswith("research/20 E6.2"):
                row(n, "I 209.2 A", "print", 209.2, i["i"], T_PRINT)
                row(n, "2.242 %", "print", 2.242, o["approxPct"], T_PRINT)
                row(n, "exact 2.242 % too", "print", 2.242, o["exactPct"], 2e-3)
        elif c["kind"] == "k":
            k_al = k_ref(i["al"]["K"], i["al"]["beta"])
            row(n, "k Al", "np", k_al, o["al"], T_NP)
            row(n, "k Cu", "np", k_ref(i["cu"]["K"], i["cu"]["beta"]), o["cu"], T_NP)
        elif c["kind"] == "k1s":
            row(n, "kA per mm² for 1 s vs printed 0.0937", "print", 0.0937, o["perMm2"], 1.0e-2)
        elif c["kind"] == "sc":
            t = t_ref(i["i"] * 1000, i["pickup"], i["tms"], i["brk"])
            row(n, "clearing time (s)", "np", t, o["t"], 1e-12)
            row(n, "minimum section (mm²)", "np", i["i"] * 1000 * math.sqrt(t) / k_al, o["minS"], T_NP)
            row(n, "withstand 70 mm² (kA)", "np", k_al * 70 / math.sqrt(t) / 1000, o["w70"], T_NP)
            row(n, "withstand 300 mm² (kA)", "np", k_al * 300 / math.sqrt(t) / 1000, o["w300"], T_NP)
            if n.startswith("lab C8"):
                row(n, "0.287 s (idmt lab)", "print", 0.287, o["t"], 2e-3)
        elif c["kind"] == "minS":
            row(n, "S (mm²)", "np", i["i"] * 1000 * math.sqrt(i["t"]) / i["k"], o["minS"], T_NP)
            row(n, "next section 120 mm²", "np", 120, min(s for s in SEC if s >= o["minS"]), 0)
        elif c["kind"] == "screen":
            for t, got in zip(i["ts"], o):
                row(n, f"at {t} s (kA)", "np", i["i1s"] / math.sqrt(t), got, T_NP)
        elif c["kind"] == "screenE":
            # the game's doTrip: the earth-fault current (in kA) against the 1-s screen rating scaled to the trip time,
            # the faster of the two SI elements seeing that current, plus the breaker
            for ie, got in zip(i["ies"], o):
                ia = ie * 1000
                ts = [t_ref(ia, e["pickupA"], e["tms"], i["brk"]) for e in (i["phase"], i["earth"]) if ia > e["pickupA"]]
                t = min(ts)
                allowed = i["i1s"] / math.sqrt(t)
                row(n, f"{ie} kA: trip time (s)", "np", t, got["t"], 1e-12)
                row(n, f"{ie} kA: screen withstand (kA)", "np", allowed, got["allowedKA"], T_NP)
                row(n, f"{ie} kA: verdict", "np", int(ie <= allowed), int(got["ok"]), 0)
                if ie == 1:
                    row(n, "1 kA: 0.422 s (earth element SI 150 A, TMS 0.1, + 0.06 s)", "print", 0.422, got["t"], 2e-3)
                    row(n, "1 kA: screen 10.8 kA at that time", "print", 10.8, got["allowedKA"], 5e-3)
        elif c["kind"] == "size":
            d = i["d"]
            ia = d["sKVA"] / (SQ3 * d["uKV"])
            row(n, "load current (A)", "np", ia, o["iA"], T_NP)
            mins = d["faultKA"] * 1000 * math.sqrt(d["tS"]) / d["k"]
            pick = None
            for r in o["rows"]:
                s = r["s"]
                iz = amp_ref(s, d["laying"])
                vp = vd_ref(ia, d["lenKm"], R90[s], X60[s], d["pf"], d["uKV"])[2]
                ok = iz >= ia and vp <= d["vdLimitPct"] and s >= mins
                row(n, f"{s} mm² Iz", "np", iz, r["iz"], T_NP)
                row(n, f"{s} mm² Δu %", "np", vp, r["vdPct"], T_NP)
                row(n, f"{s} mm² verdict", "np", int(ok), int(r["ok"]), 0)
                if ok and pick is None:
                    pick = s
            row(n, "smallest passing section", "np", pick, o["pick"], 0)
            row(n, "the lab's key 240 mm²", "print", 240, o["pick"], 0)

    bad = [r for r in ROWS if r[7] != "OK"]
    w = max(len(r[0]) for r in ROWS)
    q = max(len(r[1]) for r in ROWS)
    print(f"{'case':{w}}  {'quantity':{q}}  ref    {'reference':>15} {'engine':>15} {'rel.err':>9} {'tol':>7}  ok")
    for case, qty, rn, ref, got, err, tol, st in ROWS:
        print(f"{case:{w}}  {qty:{q}}  {rn:6} {ref:15.8g} {got:15.8g} {err:9.2e} {tol:7.0e}  {st}")
    names = {r[0] for r in ROWS}
    print(f"\ncable: {len(ROWS)} comparisons over {len(names)} named cases, {len(bad)} failed")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "validation/out/cable.json"))
