"""Per-unit cross-check: src/engine/perunit.ts (validation/out/engine.json) vs an own numpy restatement.

Run:  python3 validation/check_pu.py [validation/out/engine.json]      (validation/run_all.sh runs everything)

References:
  np    numpy restatement of research/27 PU.formulas (Ibase = S/(√3·V), Zbase = V²/S, z_new = z_old·(Sn/So)·(Vo/Vn)²,
        zQ = c·Sbase/S″kQ) and of the one-line reduction (series sum, I″k3 = c/|z|·Ibase), written from the formulas
        and not from the TypeScript
  r20   research/20 C5.3 worked example E5.1 printed values (re-run in research/27 §4.3, more digits where given)
"""
import json
import math
import sys

import numpy as np

SQ3 = math.sqrt(3)
ROWS = []
T_NP, T_PRINT = 1e-12, 5e-5


def row(case, qty, ref_name, ref, got, tol, scale=None):
    err = abs(got - ref) / max(abs(ref), scale or 0.0, 1e-300)
    ROWS.append((case, qty, ref_name, ref, got, err, tol, "OK" if err <= tol else "FAIL"))


def crow(case, qty, ref_name, ref, got, tol):
    """complex comparison: real and imaginary parts, each relative to |ref|"""
    ref = complex(ref)
    got = complex(*got) if isinstance(got, (list, tuple)) else complex(got)
    row(case, qty + " re", ref_name, ref.real, got.real, tol, scale=abs(ref))
    row(case, qty + " im", ref_name, ref.imag, got.imag, tol, scale=abs(ref))


def np_bases(s, v):
    return dict(zOhm=v * v / s, iA=s * 1000 / (SQ3 * v), vKV=v, sMVA=s)


def np_change(z, so, sn, vo, vn):
    return z * (sn / so) * (vo / vn) ** 2


def np_feeder(c, sb, sk, rx):
    z = c * sb / sk
    x = z / math.sqrt(1 + rx * rx)
    return complex(rx * x, x)


def np_tx(uk, sr, sb, ukr, ur, vb):
    return np_change(complex(ukr, math.sqrt(uk * uk - ukr * ukr)) / 100, sr, sb, ur, vb)


def np_oneline(sb, src, chain):
    """element impedances, zone voltages, cumulative Σz (numpy cumsum) and I″k3 = c/|Σz|·Ibase at every bus"""
    c = src.get("c", 1.0)
    v = src["kV"]
    ids, zs, vs = ["source"], [np_feeder(c, sb, src["skMVA"], src.get("rx", 0.0))], [v]
    for el in chain:
        if el["kind"] == "transformer":
            zs.append(np_tx(el["ukPct"], el["srMVA"], sb, el.get("ukrPct", 0.0), el["hvKV"], v))
            v = v * el["lvKV"] / el["hvKV"]
        else:
            zs.append(complex(el["rOhmPerKm"], el["xOhmPerKm"]) * el["lengthKm"] / (v * v / sb))
        ids.append(el["id"]); vs.append(v)
    zsum = np.cumsum(np.array(zs, dtype=complex))
    vs = np.array(vs)
    ik = c / np.abs(zsum) * sb * 1000 / (SQ3 * vs)
    return list(zip(ids, zs)), list(zip(ids, vs, zsum, ik))


def main(path):
    data = json.load(open(path))
    for k in data["pu"]:
        name, fn, args, out = k["name"], k["fn"], k["args"], k["out"]
        if fn == "bases":
            b = np_bases(*args)
            row(name, "Zbase (Ω)", "np", b["zOhm"], out["zOhm"], T_NP)
            row(name, "Ibase (A)", "np", b["iA"], out["iA"], T_NP)
        elif fn in ("toPu", "fromPu"):
            q, val, s, v = args
            b = np_bases(s, v)
            base = {"Z": b["zOhm"], "I": b["iA"], "V": b["vKV"], "S": b["sMVA"]}[q]
            row(name, q + (" (pu)" if fn == "toPu" else " (SI)"), "np", val / base if fn == "toPu" else val * base, out, T_NP)
        elif fn == "changeBase":
            row(name, "z_new (pu)", "np", np_change(*args), out, T_NP)
        elif fn == "feederZ":
            crow(name, "zQ (pu)", "np", np_feeder(*args), out, T_NP)
        elif fn == "transformerZ":
            crow(name, "zT (pu)", "np", np_tx(*args), out, T_NP)
        elif fn == "ukrFromPk":
            row(name, "uR (%)", "np", args[0] / (args[1] * 1000) * 100, out, T_NP)
        elif fn == "oneLine":
            sb, src, chain = args
            els, buses = np_oneline(sb, src, chain)
            for (eid, ze), eo in zip(els, out["elements"]):
                crow(name, f"z {eid}", "np", ze, eo["z"], T_NP)
            for (bid, vk, zz, ik), bo in zip(buses, out["buses"]):
                row(name, f"Vbase after {bid} (kV)", "np", vk, bo["vKV"], T_NP)
                crow(name, f"Σz to {bid}", "np", zz, bo["z"], T_NP)
                row(name, f"I″k3 at {bid} (A)", "np", ik, bo["ik3A"], T_NP)
            # step record: one Zbase/Ibase/zQ/Ik3 for the infeed; per element its formula chain
            want = ["PU.Zbase", "PU.Ibase", "PU.zQ", "PU.Ik3"]
            for el in chain:
                want += (["PU.zT", "PU.changeBase", "PU.Vbase", "PU.Zbase", "PU.Ibase"] if el["kind"] == "transformer"
                         else ["PU.zCable"]) + ["PU.sum", "PU.Ik3"]
            row(name, "step formula ids match (1 = yes)", "np", 1.0, float(out["formulas"] == want), 0)
    # research/20 E5.1 printed values (research/27 §4.3 digits where given)
    e51 = next(k for k in data["pu"] if k["name"] == "oneLine E5.1 (research/20 C5.3)")["out"]
    el = {e["id"]: complex(*e["z"]) for e in e51["elements"]}
    bus = {b["id"]: b for b in e51["buses"]}
    c = "E5.1 printed (research/20 C5.3)"
    row(c, "zQ im (pu)", "r20", 0.0020, el["source"].imag, T_PRINT)
    row(c, "zT re (pu)", "r20", 0.0090, el["T1"].real, T_PRINT)
    row(c, "zT im (pu)", "r20", 0.05932, el["T1"].imag, T_PRINT)
    row(c, "zC re (pu)", "r20", 0.08125, el["C1"].real, T_PRINT)
    row(c, "zC im (pu)", "r20", 0.06250, el["C1"].imag, T_PRINT)
    row(c, "Σz re (pu)", "r20", 0.09025, bus["C1"]["z"][0], T_PRINT)
    row(c, "Σz im (pu)", "r20", 0.12382, bus["C1"]["z"][1], T_PRINT)
    row(c, "|Σz| (pu)", "r27", 0.153221, bus["C1"]["zAbs"], 5e-6)
    row(c, "|zQ+zT| (pu)", "r20", 0.061978, abs(complex(*bus["T1"]["z"])), T_PRINT)
    row(c, "LV busbar I″k (kA)", "r27", 23.2885, bus["T1"]["ik3A"] / 1e3, 5e-6)
    row(c, "cable end I″k (kA)", "r27", 9.42021, bus["C1"]["ik3A"] / 1e3, 5e-6)
    cb = {k["name"]: k["out"] for k in data["pu"] if k["fn"] == "changeBase"}
    row(c, "change of base 100 MVA (pu)", "r20", 6.0, cb["changeBase 0.06/1/100/13.8/13.8"], 1e-12)
    row(c, "change of base 100 MVA 13.2 kV (pu)", "r27", 6.55785, cb["changeBase 0.06/1/100/13.8/13.2"], 5e-6)
    b1 = next(k for k in data["pu"] if k["name"] == "bases S=1 V=13.8")["out"]
    b2 = next(k for k in data["pu"] if k["name"] == "bases S=1 V=0.4")["out"]
    row(c, "Zbase HV (Ω)", "r20", 190.44, b1["zOhm"], 1e-12)
    row(c, "Zbase LV (Ω)", "r20", 0.16, b2["zOhm"], 1e-12)
    row(c, "Ibase HV (A)", "r20", 41.837, b1["iA"], T_PRINT)
    row(c, "Ibase LV (A)", "r20", 1443.4, b2["iA"], T_PRINT)
    # S_base invariance: E5.1 on 1 MVA and on 100 MVA give the same amperes
    e100 = next(k for k in data["pu"] if k["name"] == "oneLine E5.1 on 100 MVA")["out"]
    for b, b100 in zip(e51["buses"], e100["buses"]):
        row("S_base invariance (E5.1 1 vs 100 MVA)", f"I″k3 at {b['id']} (A)", "eng1", b["ik3A"], b100["ik3A"], 1e-13)
    return report("PU")


def report(title):
    w = max(len(r[0]) for r in ROWS)
    q = max(len(r[1]) for r in ROWS)
    print(f"{'case':{w}}  {'quantity':{q}}  ref    {'reference':>15} {'engine':>15} {'rel.err':>9} {'tol':>7}  ok")
    for case, qty, rn, ref, got, err, tol, st in ROWS:
        print(f"{case:{w}}  {qty:{q}}  {rn:6} {ref:15.8g} {got:15.8g} {err:9.2e} {tol:7.0e}  {st}")
    bad = [r for r in ROWS if r[7] != "OK"]
    print(f"\n{title}: {len(ROWS)} comparisons over {len({r[0] for r in ROWS})} named cases, {len(bad)} failed")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "validation/out/engine.json"))
