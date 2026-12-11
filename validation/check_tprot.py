"""Transformer protection built up: src/engine/tprot.ts and src/lab/tprot/items.ts (validation/out/tprot.json, from
validation/dump_tprot.ts) vs an independent Python restatement (docs/labs/tprot.md §11, P-01..P-13).

Run:  python3 validation/check_tprot.py [validation/out/tprot.json]      (validation/run_all.sh runs everything)

References (written from the spec, not from the TypeScript):
  py     math restatement: In = S/(√3·13.8 kV); LV through-fault In/(uk + S/S″k); inrush point 12·In;
         withstand I²t = 2 s·(In/uk)² from 2·In; IEC 60255-151 curves t = TMS·k/(min(M, 20)^α − 1) (SI 0.14/0.02,
         VI 13.5/1, EI 80/2), instantaneous stage 0 s; back-up fuse t_m = 2/((I/2In_F)² − 1), I3 = 3·In_F, arc 0.01 s,
         striker opening added between Imin and I3; grading sweep on 80 log points from 1.1·max(Is) to the maximum
         fault, CTI 0.3 s; CT ALF_eff = 10·(R_CT + 2.5)/(R_CT + R_b), E_ALF = 10·(R_CT + 2.5).
  sat    the saturation sketch re-implemented with Python's sin (same flux-limit rule), plus the analytic facts it must
         obey: below the limit (I_s·R_loop ≤ E_ALF) the copy is perfect (rms = I_s); above it the copy is smaller.
  guide  the owner's guide's worked example (§7.5): 50/1 → 3760 A, 100/1 → 4873 A, 200/1 → 6274 A with 0.1 VA +
         3 m of 4 mm² Cu at 75 °C (checked to the guide's printed digits; the guide's CT data are illustrative).
P-11..P-13 recompute every dumped seeded instance from its own parameters and check it belongs to its space.
"""
import json
import math
import sys
from pathlib import Path

ROWS = []
SQ3 = math.sqrt(3)
CURVES = {"IEC_SI": (0.14, 0.02), "IEC_VI": (13.5, 1.0), "IEC_EI": (80.0, 2.0)}
INF = float("inf")


def row(case, qty, ref_name, ref, got, tol, absolute=False):
    if isinstance(ref, bool) or isinstance(got, bool) or ref is None or got is None:
        ok = ref == got
        ROWS.append((case, qty, ref_name, ref, got, 0.0 if ok else 1.0, tol, "OK" if ok else "FAIL"))
        return
    if math.isinf(ref) or math.isinf(got) or got is None:
        ok = ref == got
        ROWS.append((case, qty, ref_name, ref, got, 0.0 if ok else 1.0, tol, "OK" if ok else "FAIL"))
        return
    err = abs(got - ref) if absolute else abs(got - ref) / max(abs(ref), 1e-300)
    ROWS.append((case, qty, ref_name, ref, got, err, tol, "OK" if err <= tol else "FAIL"))


def num(x):
    return INF if x is None else x  # JSON has no Infinity: the dump writes null for it


def rated(kva):
    return kva / (SQ3 * 13.8)


def through(kva, uk, sk=INF):
    return rated(kva) / (uk / 100 + (kva / 1000 / sk if math.isfinite(sk) else 0))


def damage(i, kva, uk):
    isc = rated(kva) / (uk / 100)
    return 2 * isc * isc / (i * i) if i >= 2 * rated(kva) else INF


def op_time(curve, i, is_, tms, i2=None, cap=True):
    t1 = INF
    if i > is_:
        k, a = CURVES[curve]
        m = min(i / is_, 20) if cap else i / is_
        t1 = tms * k / (m ** a - 1)
    t2 = 0.0 if (i2 is not None and i > i2) else INF
    return min(t1, t2)


def fuse_melt(inf_, i):
    imin = 2 * inf_
    return 2.0 / ((i / imin) ** 2 - 1) if i > imin else INF


def fuse_clear(inf_, i, striker):
    m = fuse_melt(inf_, i)
    if math.isinf(m):
        return INF
    return m + 0.01 if i >= 3 * inf_ else m + striker


def logspace(a, b, n):
    return [a * (b / a) ** (k / (n - 1)) for k in range(n)]


def relay_check(c):
    kva, uk, sk, r = c["kva"], c["uk"], c["sk"], c["relay"]
    in_, itf = rated(kva), through(kva, uk, sk)
    i2 = r.get("i2A")
    t = lambda i: op_time(r["curve"], i, r["isA"], r["tms"], i2)  # noqa: E731
    tlv, tin = t(itf), t(12 * in_)
    worst = t(itf) + c["cb"] - damage(itf, kva, uk)
    lo = max(2 * in_, 1.1 * r["isA"])
    if lo < itf:
        for i in logspace(lo, itf, 41):
            worst = max(worst, t(i) + c["cb"] - damage(i, kva, uk))
    f = c["feeder"]
    i0 = 1.1 * max(r["isA"], f["is"])
    pts = logspace(i0, c["iMax"], 80) if c["iMax"] > i0 else [c["iMax"]]
    pts[-1] = c["iMax"]
    margin = min(op_time("IEC_SI", i, f["is"], f["tms"]) - t(i) for i in pts)
    return {
        "load": r["isA"] >= 1.5 * in_, "inrush": tin > 0.1,
        "lv": math.isfinite(tlv) and tlv >= 0.4 and (i2 is None or i2 >= 1.3 * itf),
        "damage": worst <= 0, "upstream": margin >= 0.3 - 1e-9, "earth": 1.1 * c["ie"] <= c["earth"],
        "tLv": tlv, "tInrush": tin, "worstMargin": margin,
    }


def saturation(i_f, ratio, rb, rct, e_alf, step=2):
    i, r, lim, dth = i_f / ratio, rct + rb, math.sqrt(2) * e_alf, step * math.pi / 180
    lam = -min(math.sqrt(2) * i * r, lim)
    sat = math.sqrt(2) * i * r >= lim
    n = round(360 / step)
    s2i = s2r = 0.0
    anyd = False
    for k in range(2 * n):
        ip = math.sqrt(2) * i * math.sin(math.radians(k * step))
        if sat and ip * lam > 0:
            is_ = 0.0
        else:
            sat = False
            is_ = ip
            lam += r * is_ * dth
            if abs(lam) >= lim:
                lam = lim if lam > 0 else -lim
                sat = True
        if k >= n:
            s2i += ip * ip
            s2r += is_ * is_
            anyd = anyd or abs(is_ - ip) > 1e-9
    return math.sqrt(s2i / n), math.sqrt(s2r / n), anyd


def alf_eff(ratio, rb):
    rct = 0.005 * ratio
    return 10 * (rct + 2.5) / (rct + rb)


def main():
    path = Path(sys.argv[1] if len(sys.argv) > 1 else "validation/out/tprot.json")
    data = json.loads(path.read_text())
    T = 1e-9
    for c in data["cases"]:
        name, kind, inp, out = c["name"], c["kind"], c["in"], c["out"]
        if kind == "tx":
            row(name, "In", "py", rated(inp["kva"]), out["inA"], T)
            row(name, "I_tf (S″k)", "py", through(inp["kva"], inp["uk"], inp["sk"]), out["itf"], T)
            row(name, "I_tf (∞)", "py", through(inp["kva"], inp["uk"]), out["itfInf"], T)
            row(name, "inrush", "py", 12 * rated(inp["kva"]), out["inrush"], T)
        elif kind == "damage":
            for i, got in zip(inp["i"], out):
                row(name, f"t_w @ {i:.1f} A", "py", damage(i, inp["kva"], inp["uk"]), num(got), T)
            row(name, "t_w at In/uk", "py", 2.0, num(out[-1]), T)
        elif kind == "feeder":
            itf = through(inp["kva"], inp["uk"], inp["sk"])
            t = op_time("IEC_SI", itf, inp["is"], inp["tms"]) + inp["cb"]
            g = itf >= 1.1 * inp["is"]
            row(name, "guaranteed", "py", g, out["guaranteed"], 0)
            row(name, "t", "py", t, num(out["t"]), T)
            row(name, "inTime", "py", g and t <= damage(itf, inp["kva"], inp["uk"]), out["inTime"], 0)
        elif kind == "fuse":
            kva, uk, inf_ = inp["kva"], inp["uk"], inp["inF"]
            itf, in_ = through(kva, uk, inp["sk"]), rated(kva)
            tin, tth = fuse_melt(inf_, 12 * in_), fuse_clear(inf_, itf, inp["strikerS"])
            row(name, "inrush", "py", tin > 0.1, out["inrush"], 0)
            row(name, "overload", "py", math.isinf(fuse_melt(inf_, 1.5 * in_)), out["overload"], 0)
            row(name, "protects", "py", tth <= damage(itf, kva, uk), out["protects"], 0)
            row(name, "earth", "py", math.isfinite(fuse_clear(inf_, inp["earth"], inp["strikerS"])), out["earth"], 0)
            row(name, "t_melt @ inrush", "py", tin, num(out["tInrush"]), T)
            row(name, "t_clear @ I_tf", "py", tth, num(out["tThrough"]), T)
        elif kind == "smallest":
            in_ = rated(inp["kva"])
            ref = next((r for r in inp["ratings"] if fuse_melt(r, 12 * in_) > 0.1 and math.isinf(fuse_melt(r, 1.5 * in_))), None)
            row(name, "smallest", "py", ref, out, 0)
        elif kind == "relay":
            ref = relay_check(inp)
            for k in ("load", "inrush", "lv", "damage", "upstream", "earth"):
                row(name, k, "py", ref[k], out[k], 0)
            row(name, "t_LV", "py", ref["tLv"], num(out["tLv"]), T)
            row(name, "t_inrush", "py", ref["tInrush"], num(out["tInrush"]), T)
            row(name, "worst margin", "py", ref["worstMargin"], out["worstMargin"], 1e-7, absolute=True)
        elif kind == "ct":
            row(name, "ALF_eff", "py", alf_eff(inp["ratio"], inp["rb"]), out["alf"], T)
            row(name, "accurate", "py", alf_eff(inp["ratio"], inp["rb"]) * inp["ratio"], out["acc"], T)
            row(name, "E_ALF", "py", 10 * (0.005 * inp["ratio"] + 2.5), out["eAlf"], T)
        elif kind == "sat":
            ri, rr, anyd = saturation(inp["iF"], inp["ratio"], inp["rb"], inp["rct"], inp["eAlf"])
            row(name, "rms ideal", "sat", ri, out["rmsIdeal"], 1e-9)
            row(name, "rms real", "sat", rr, out["rmsReal"], 2e-3)
            limit = inp["iF"] / inp["ratio"] * (inp["rct"] + inp["rb"]) > inp["eAlf"]
            row(name, "saturates (analytic)", "sat", limit, out["saturated"], 0)
            if not limit:
                row(name, "perfect copy below the limit", "sat", inp["iF"] / inp["ratio"], out["rmsReal"], 1e-9)
        elif kind == "wire":
            row(name, "R_wire", "py", 0.0172 * (1 + 0.00393 * 55) * 3 / 4, out, T)
        elif kind == "wave":
            in_ = rated(inp["kva"])
            for t, got in zip(inp["t"], out):
                s = math.sin(2 * math.pi * 60 * t)
                ref = math.sqrt(2) * 12 * in_ * math.exp(-t / 0.1) * s * s if s > 0 else 0.0
                row(name, f"i({t})", "py", ref, got, 1e-9, absolute=True)
        elif kind == "cap":
            # independent on the flat-above-20·Is point: both readings computed, and the lab must name the one it draws
            f = lambda tms, i, cap: op_time("IEC_SI", i, 400, tms, cap=cap)  # noqa: E731
            row(name, "C4 feeder @10 kA, formula", "py", 0.211, round(f(0.1, 10000, False), 3), 0)
            row(name, "C4 feeder @10 kA, capped", "py", 0.227, round(f(0.1, 10000, True), 3), 0)
            row(name, "c4s TMS 0.15, formula", "py", 0.316, round(f(0.15, 10000, False), 3), 0)
            row(name, "c4s TMS 0.15, capped", "py", 0.340, round(f(0.15, 10000, True), 3), 0)
            for txt in ("0.211 s",):
                row(name, f"C4 prints {txt}", "text", True, txt in inp["c4"], 0)
            for txt in ("0.211 s", "0.316 s", "0.227 s", "0.340 s", "20 times"):
                row(name, f"c4s prints {txt}", "text", True, txt in inp["c4s"], 0)
            # the green recipe: margin to the feeder over the sweep, with and without the cap
            r = inp["recipe"]["relay"]
            def worst(tms, cap):
                i0 = 1.1 * 400
                pts = logspace(i0, inp["recipe"]["iMax"], 80)
                return min(f(tms, i, cap) - op_time("IEC_SI", i, r["isA"], r["tms"], r["i2A"], cap=cap) for i in pts)
            row(name, "recipe passes capped at 0.15", "py", True, worst(0.15, True) >= 0.3, 0)
            row(name, "recipe fails uncapped at 0.15", "py", True, worst(0.15, False) < 0.3, 0)
            tmin = next(t / 1000 for t in range(50, 1001, 25) if worst(t / 1000, False) >= 0.3)
            row(name, "uncapped feeder TMS needed", "py", 0.175, tmin, 1e-12)
            row(name, "capNote names 0.175 and 20", "text", True, "0.175" in inp["capNote"] and "20 times" in inp["capNote"], 0)
            row(name, "engine: capped verdict", "py", True, out["upstream015"], 0)
        elif kind == "wake":
            for ratio, got in zip(inp["ratios"], out):
                row(name, f"wake {ratio}/1 on {inp['earth']} A", "py", inp["earth"] / ratio >= 1.1 * inp["wake"] - 1e-12, got, 0)
        elif kind == "q1":
            space = set(inp["space"])
            for q in out:
                kva = int(q["prompt"]["en"].split(" ")[1])
                row(name, f"Q1 {kva} in space", "py", True, kva in space, 0)
                row(name, f"Q1 {kva} key", "py", 12 * rated(kva), q["answer"], T)
                row(name, f"Q1 {kva} skill", "py", True, q["skill"] == "tprot.fuse", 0)
        elif kind == "q2":
            space = {(c["kva"], c["is"], c["tms"]) for c in inp["space"]}
            for q in out:
                w = q["prompt"]["en"].replace(",", "").split()
                kva, is_, tms, itf = int(w[1]), int(w[w.index("setting") + 1]), float(w[w.index("TMS") + 1]), float(w[w.index("is") + 1])
                row(name, f"Q2 {kva}/{is_}/{tms} in space", "py", True, (kva, is_, tms) in space, 0)
                uk = {500: 5, 1000: 6, 1500: 6}[kva]
                row(name, f"Q2 {kva} I_tf shown", "py", round(through(kva, uk, inp["sk"]) * 10) / 10, itf, 1e-12)
                row(name, f"Q2 {kva}/{is_}/{tms} key", "py", op_time("IEC_SI", itf, is_, tms), q["answer"], T)
        elif kind == "q3":
            space = {(c["ratio"], c["rb"]) for c in inp["space"]}
            for q in out:
                w = q["prompt"]["en"].replace(",", "").split()
                ratio, rb = int(w[1].split("/")[0]), float(w[w.index("burden") + 1])
                row(name, f"Q3 {ratio}/{rb} in space", "py", True, (ratio, rb) in space, 0)
                row(name, f"Q3 {ratio}/{rb} key", "py", alf_eff(ratio, rb) * ratio, q["answer"], T)
    # the owner's guide's worked example, to its printed digits (§7.5)
    rb = 0.1 + 0.0172 * (1 + 0.00393 * 55) * 3 / 4
    for ratio, printed in ((50, 3760), (100, 4873), (200, 6274)):
        row(f"G-01 guide §7.5 {ratio}/1", "accurate up to", "guide", printed, round(alf_eff(ratio, rb) * ratio), 0.5, absolute=True)

    fails = [r for r in ROWS if r[7] != "OK"]
    for r in fails[:40]:
        print("FAIL", r)
    print(f"tprot: {len(ROWS)} comparisons, {len(fails)} failed")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
