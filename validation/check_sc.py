"""IEC 60909 short-circuit cross-check: TypeScript engine (validation/out/engine.json) vs references.

Run:  python3 validation/check_sc.py [validation/out/engine.json]      (validation/run_all.sh runs everything)

References (PLAN §8 "Cross-check", research/27 §1.3 SC.* and §4.4):
  pp     pandapower 3.5.6 `calc_sc` (3ph / 2ph / 1ph; no DLG; neglects line C0; Ith hard-codes 50 Hz so not used)
  np     own numpy sequence-network harness (this file): per-unit Y1/Y0 on 100 MVA, cable C0 as a π, NER, Dyn11 with
         Z0T at the LV side and K_T; faults solved in the PHASE domain (Z_abc = A·diag(Z0,Z1,Z2)·A⁻¹ with fault
         constraints), not with the engine's sequence-connection formulas; Dyn11 HV currents with explicit ±30°
         sequence shifts, cross-checked against the delta-winding relation I_A = (I_a − I_c)/(√3·t_r)
  r27    research/27 §4.4 printed values (hand IEC 60909 = pandapower to 1e-15), 6 significant figures
  own    own formula (Ith at 60 Hz, IEC 60909-0: Ith = I″k·√(m + n), n = 1)

Each case's network, fault and options come from engine.json (written by dump_engine.ts from src/data/params.ts),
so the references rebuild the same inputs independently; only outputs are compared.
"""
import cmath
import json
import math
import os
import sys
import warnings

import numpy as np

warnings.filterwarnings("ignore")
import pandapower as pp  # noqa: E402
import pandapower.shortcircuit as ppsc  # noqa: E402

S_BASE = 100.0
SQ3 = math.sqrt(3)
a = cmath.rect(1, 2 * math.pi / 3)
A = np.array([[1, 1, 1], [1, a * a, a], [1, a, a * a]])  # [Ia,Ib,Ic] = A·[I0,I1,I2]
AINV = np.linalg.inv(A)
EXT_KEYS = ("includeTransformers", "cQ", "c", "applyKT", "ktCmax", "thetaEndC", "kappaMethod", "ithTkS", "ithFreqHz")

ROWS = []
INFO = []


STRICT = os.environ.get("STRICT") == "1"


def row(case, qty, ref_name, ref, got, tol, scale=None, known=None):
    """One comparison. Relative error |got − ref|/max(|ref|, scale): `scale` (e.g. the fault current) keeps phases
    whose exact value is 0 from dividing by round-off. `known` = id of a diagnosed engine/reference model difference:
    the row is shown as KNOWN and does not fail the run (set STRICT=1 to make it fail); if it unexpectedly agrees,
    it fails so the note gets removed."""
    err = abs(got - ref) / max(abs(ref), scale or 0.0, 1e-300)
    ok = err <= tol
    status = ("OK" if ok else "FAIL") if not known else ("FAIL(known now agrees)" if ok else ("FAIL" if STRICT else f"KNOWN {known}"))
    ROWS.append((case, qty, ref_name, ref, got, err, tol, status))


# ── shared input handling ──────────────────────────────────────────────────────────────────────────────────────
def split_net(net, loc):
    """Insert the fault node on a cable (same clamp as the engine: 0.001 ≤ frac ≤ 0.999). Returns (net, fault bus)."""
    if "bus" in loc:
        return net, loc["bus"]
    net = json.loads(json.dumps(net))
    cab = next(c for c in net["cables"] if c["id"] == loc["cable"])
    f = min(max(loc["frac"], 0.001), 0.999)
    kv = next(b for b in net["buses"] if b["id"] == cab["from"])["vnKV"]
    net["buses"].append({"id": "F", "kind": "node", "vnKV": kv})
    net["cables"] = [c for c in net["cables"] if c["id"] != cab["id"]] + [
        dict(cab, to="F", lengthKm=cab["lengthKm"] * f),
        dict(cab, id=cab["id"] + "#2", **{"from": "F"}, lengthKm=cab["lengthKm"] * (1 - f)),
    ]
    return net, "F"


def resolve(opts):
    """The engine's option rules (shortcircuit.ts ScOptions) restated."""
    ext = any(k in opts for k in EXT_KEYS)
    maxc = opts.get("maxCase", True)
    crule = opts.get("cFactor", 1.1 if maxc else 1.0)
    return dict(
        ext=ext, maxc=maxc,
        c=opts.get("c", crule) if ext else crule,
        cQ=opts.get("cQ", crule) if ext else crule,
        tx=opts.get("includeTransformers", False),
        kt=opts.get("applyKT", False) and maxc,
        ktc=opts.get("ktCmax", opts.get("c", crule)),
        theta=opts.get("thetaEndC"),
        zf=opts.get("zfOhm", 0.0),
    )


def cable_r(t, o):
    if o["theta"] is not None:
        return t["r20"] * (1 + 0.004 * (o["theta"] - 20))
    return t["r20"] if o["maxc"] else t["rOp"]


# ── numpy harness ──────────────────────────────────────────────────────────────────────────────────────────────
def harness(case, xscale=1.0):
    net, fbus = split_net(case["net"], case["loc"])
    o = resolve(case["opts"])
    f = net["fMainsHz"]
    w = 2 * math.pi * f
    buses = [b for b in net["buses"] if o["tx"] or b["kind"] != "lv"]
    ix = {b["id"]: i for i, b in enumerate(buses)}
    kv = {b["id"]: b["vnKV"] for b in buses}
    zb = lambda k: k * k / S_BASE  # noqa: E731
    ib = lambda k: S_BASE * 1000 / (SQ3 * k)  # noqa: E731
    n = len(buses)
    Y1 = np.zeros((n, n), complex)
    Y0 = np.zeros((n, n), complex)

    def br(Y, i, j, y):
        Y[i, i] += y; Y[j, j] += y; Y[i, j] -= y; Y[j, i] -= y

    ctypes = {t["id"]: t for t in net["cableTypes"]}
    cabs, srcs, txs = [], [], []
    for cb in net["cables"]:
        t = ctypes[cb["type"]]; i, j = ix[cb["from"]], ix[cb["to"]]; L = cb["lengthKm"]; Zb = zb(kv[cb["from"]])
        y1 = 1 / complex(cable_r(t, o) * L / Zb, xscale * t["x"] * L / Zb)
        heat0 = 1 + 0.004 * (o["theta"] - 20) if o["theta"] is not None else 1.0   # D-040: explicit θe heats R0 too
        y0 = 1 / complex(heat0 * t["r0"] * L / Zb, t["x0"] * L / Zb)
        br(Y1, i, j, y1); br(Y0, i, j, y0)
        bc = w * t["c0nF"] * 1e-9 * L * Zb
        Y0[i, i] += 1j * bc / 2; Y0[j, j] += 1j * bc / 2
        cabs.append((cb["id"], i, j, y1, y0, kv[cb["from"]]))
    for s in net["sources"]:
        k = ix[s["bus"]]; Zb = zb(kv[s["bus"]])
        sk = s["skMVA"] if (o["maxc"] or not o["ext"]) else s.get("skMinMVA", s["skMVA"])
        zq = o["cQ"] * S_BASE / sk
        xq = zq / math.sqrt(1 + s["rx"] ** 2)
        y1 = 1 / complex(s["rx"] * xq, xscale * xq)
        Y1[k, k] += y1
        z0 = s["z0OverZ1"] * complex(s["rx"] * xq, xq)
        if s["earthing"]["kind"] == "resistance":
            z0 += 3 * s["earthing"]["rOhm"] / Zb
        y0 = 1 / z0 if s["earthing"]["kind"] != "isolated" else 0
        Y0[k, k] += y0
        Y0[k, k] += 1j * w * s.get("restC0nF", 0) * 1e-9 * Zb
        srcs.append((s["id"], k, y1, y0, kv[s["bus"]]))
    ttypes = {t["id"]: t for t in net["transformerTypes"]}
    if o["tx"]:
        for t in net["transformers"]:
            tt = ttypes[t["type"]]; h, l = ix[t["hv"]], ix[t["lv"]]
            uk = tt["zPct"] / 100; ur = uk / math.sqrt(1 + tt["xr"] ** 2); ux = math.sqrt(uk * uk - ur * ur)
            KT = 0.95 * o["ktc"] / (1 + 0.6 * ux) if o["kt"] else 1.0
            k = KT * S_BASE / tt["sMVA"]
            y1 = 1 / complex(k * ur, xscale * k * ux)
            y0 = 1 / complex(k * ur, k * ux)
            br(Y1, h, l, y1); Y0[l, l] += y0
            txs.append((t["id"], h, l, y1, y0, kv[t["hv"]], kv[t["lv"]]))

    Z1 = np.linalg.inv(Y1); Z0 = np.linalg.inv(Y0)
    kf = ix[fbus]
    z1, z0 = Z1[kf, kf], Z0[kf, kf]
    E = o["c"]
    zf = o["zf"] / zb(kv[fbus])
    # phase-domain Thevenin at the fault; pre-fault phase voltages E·[1, a², a]
    Zabc = A @ np.diag([z0, z1, z1]) @ AINV
    Vp = E * np.array([1, a * a, a])
    I = solve_fault_phase(case["type"], Zabc, Vp, zf)
    i0, i1, i2 = AINV @ I
    ibf = ib(kv[fbus])
    ik = (abs(I[0]) if case["type"] == "SLG" else max(abs(I))) * ibf
    V1 = lambda j: E - Z1[j, kf] * i1  # noqa: E731
    V2 = lambda j: -Z1[j, kf] * i2  # noqa: E731
    V0 = lambda j: -Z0[j, kf] * i0  # noqa: E731
    res = dict(ikA=ik, earthA=3 * abs(i0) * ibf, z1=z1 * zb(kv[fbus]), z0=z0 * zb(kv[fbus]), ik3A=abs(E / z1) * ibf,
               cables={}, sources={}, tx={})
    ph = lambda s0, s1, s2: np.abs(A @ np.array([s0, s1, s2]))  # noqa: E731
    for cid, i, j, y1, y0, k in cabs:
        s = (y0 * (V0(i) - V0(j)), y1 * (V1(i) - V1(j)), y1 * (V2(i) - V2(j)))
        res["cables"][cid] = dict(ph=ph(*s) * ib(k), i3i0=3 * abs(s[0]) * ib(k))
    for sid, k, y1, y0, kk in srcs:
        s = (-y0 * V0(k), y1 * (E - V1(k)), -y1 * V2(k))
        res["sources"][sid] = dict(iMax=max(ph(*s)) * ib(kk), i3i0=3 * abs(s[0]) * ib(kk))
    for tid, h, l, y1, y0, kh, kl in txs:
        t1, t2 = y1 * (V1(h) - V1(l)), y1 * (V2(h) - V2(l))
        t0 = -y0 * V0(l)
        lv = A @ np.array([t0, t1, t2]) * ib(kl)                  # LV line currents (A), fault-zone frame
        # Dyn11: LV positive sequence leads HV by +30°, negative lags by 30° (research/27 TR.vector, C-19).
        # Fault on the LV side ⇒ HV pos = LV pos·e^{−j30°}, HV neg = LV neg·e^{+j30°}, no zero sequence.
        hv = A @ np.array([0, t1 * cmath.rect(1, -math.pi / 6), t2 * cmath.rect(1, math.pi / 6)]) * ib(kh)
        # independent check: delta HV winding, I_A = (I_a − I_c)/(√3·t_r), t_r = U_rHV/U_rLV (line voltages)
        tr = kh / kl
        hv_delta = np.array([lv[0] - lv[2], lv[1] - lv[0], lv[2] - lv[1]]) / (SQ3 * tr)
        assert np.allclose(hv, hv_delta, rtol=1e-12, atol=1e-9 * max(abs(hv))), "harness: Dyn11 shift vs delta winding"
        res["tx"][tid] = dict(hv=np.abs(hv), lv=np.abs(lv), hv3i0=abs(sum(hv)), lv3i0=abs(sum(lv)))
    res["kappa"] = 1.02 + 0.98 * math.exp(-3 * z1.real / z1.imag)
    res["_ctx"] = (kf, f)
    return res


def solve_fault_phase(ftype, Z, Vp, zf):
    """Phase-domain fault: V = Vp − Z·I at the fault, with the fault's constraints (I = fault currents out of phases)."""
    if ftype == "3PH":                    # every phase to earth through zf (balanced)
        return np.linalg.solve(Z + zf * np.eye(3), Vp)
    if ftype == "SLG":                    # Va = zf·Ia, Ib = Ic = 0
        Ia = Vp[0] / (Z[0, 0] + zf)
        return np.array([Ia, 0, 0])
    if ftype == "LL":                     # Ib = −Ic = I, Vb − Vc = zf·I
        I = (Vp[1] - Vp[2]) / (Z[1, 1] - Z[1, 2] - Z[2, 1] + Z[2, 2] + zf)
        return np.array([0, I, -I])
    if ftype == "DLG":                    # Ia = 0, Vb = Vc = zf·(Ib + Ic)
        M = np.array([[Z[1, 1] + zf, Z[1, 2] + zf], [Z[2, 1] + zf, Z[2, 2] + zf]])
        Ib, Ic = np.linalg.solve(M, Vp[1:])
        return np.array([0, Ib, Ic])
    raise ValueError(ftype)


def harness_kappa_C(case):
    """IEC 60909 method C: Zc at fc = 24 Hz (60 Hz system) ⇒ R/X = (Rc/Xc)·(fc/f)."""
    f = case["net"]["fMainsHz"]
    fc = 24.0 if f == 60 else 20.0
    r = harness(case, xscale=fc / f)
    zc = r["z1"]
    rx = zc.real / zc.imag * fc / f
    return 1.02 + 0.98 * math.exp(-3 * rx)


def ith(ik, kappa, f, tk):
    lnk = math.log(kappa - 1)
    m = (math.exp(4 * f * tk * lnk) - 1) / (2 * f * tk * lnk)
    return ik * math.sqrt(m + 1)


# ── pandapower ─────────────────────────────────────────────────────────────────────────────────────────────────
def pandapower_sc(case):
    net, fbus = split_net(case["net"], case["loc"])
    o = resolve(case["opts"])
    case_pp = "max" if o["maxc"] else "min"
    lv_tol = 6 if abs(o["c"] - (1.05 if o["maxc"] else 0.95)) < 1e-12 else 10
    p = pp.create_empty_network(f_hz=net["fMainsHz"])
    bx = {b["id"]: pp.create_bus(p, b["vnKV"]) for b in net["buses"]}
    for s in net["sources"]:
        un = next(b for b in net["buses"] if b["id"] == s["bus"])["vnKV"]
        sk_max, sk_min = s["skMVA"], s.get("skMinMVA", s["skMVA"]) if o["ext"] else s["skMVA"]
        rn = s["earthing"]["rOhm"] if s["earthing"]["kind"] == "resistance" else 0.0
        # pandapower ext grid: X0 = x0x·X_Q, R0 = r0x0·X0 with X_Q = c·Un²/S″k/√(1+rx²) of the case ⇒ put 3·R_N in r0x0
        c_case = 1.1 if o["maxc"] else 1.0
        xq = c_case * un ** 2 / (sk_max if o["maxc"] else sk_min) / math.sqrt(1 + s["rx"] ** 2)
        k = s["z0OverZ1"]
        r0x0 = (k * s["rx"] * xq + 3 * rn) / (k * xq)
        pp.create_ext_grid(p, bx[s["bus"]], s_sc_max_mva=sk_max, rx_max=s["rx"], s_sc_min_mva=sk_min, rx_min=s["rx"],
                           x0x_max=k, r0x0_max=r0x0, x0x_min=k, r0x0_min=r0x0)
    ctypes = {t["id"]: t for t in net["cableTypes"]}
    for cb in net["cables"]:
        t = ctypes[cb["type"]]
        if o["maxc"]:
            r, temp = t["r20"], 20.0
        elif o["theta"] is not None:
            r, temp = t["r20"], o["theta"]
        else:   # game min case uses rOp = R20·[1 + 0.004(θ − 20)] ⇒ θ = 20 + (rOp/R20 − 1)/0.004 (95 °C for 0.13/0.10)
            r, temp = t["r20"], 20 + (t["rOp"] / t["r20"] - 1) / 0.004
        pp.create_line_from_parameters(p, bx[cb["from"]], bx[cb["to"]], length_km=cb["lengthKm"], r_ohm_per_km=r,
                                       x_ohm_per_km=t["x"], c_nf_per_km=0.0, max_i_ka=t["ampacityA"] / 1000,
                                       r0_ohm_per_km=t["r0"], x0_ohm_per_km=t["x0"], c0_nf_per_km=0.0,
                                       endtemp_degree=temp)
    ttypes = {t["id"]: t for t in net["transformerTypes"]}
    for t in net["transformers"]:
        tt = ttypes[t["type"]]
        hv = next(b for b in net["buses"] if b["id"] == t["hv"])["vnKV"]
        lv = next(b for b in net["buses"] if b["id"] == t["lv"])["vnKV"]
        vkr = tt["zPct"] / math.sqrt(1 + tt["xr"] ** 2)
        pp.create_transformer_from_parameters(p, bx[t["hv"]], bx[t["lv"]], sn_mva=tt["sMVA"], vn_hv_kv=hv, vn_lv_kv=lv,
                                              vk_percent=tt["zPct"], vkr_percent=vkr, pfe_kw=0, i0_percent=0,
                                              vector_group="Dyn", vk0_percent=tt["zPct"], vkr0_percent=vkr,
                                              mag0_percent=100, mag0_rx=0, si0_hv_partial=0.9, shift_degree=330)
    fault = {"3PH": "3ph", "LL": "2ph", "SLG": "1ph"}[case["type"]]
    ppsc.calc_sc(p, bus=bx[fbus], fault=fault, case=case_pp, ip=True, topology="radial", lv_tol_percent=lv_tol)
    r = p.res_bus_sc.loc[bx[fbus]]
    return dict(ikA=r.ikss_ka * 1e3, ipA=(r.ip_ka * 1e3 if "ip_ka" in r and fault == "3ph" else None),
                z1=complex(r.rk_ohm, r.xk_ohm))


# ── research/27 §4.4 printed values (kA): (infeed tag, c) → (I″k3, ip, I″k1) ────────────────────────────────────
R27 = {("400", "1.05"): (25.0339, 58.2771, 25.4184), ("400", "1.10"): (25.0857, 58.3907, 25.4539),
       ("478", "1.05"): (25.2208, 58.6871, 25.5464), ("478", "1.10"): (25.2647, 58.7835, 25.5765)}

T_PP, T_NP, T_R27, T_OWN = 1e-9, 1e-9, 5e-6, 1e-12

KNOWN = {
    "D-1": "minimum case, earth faults: the engine heats only the positive/negative-sequence cable resistance "
           "(thetaEndC / rOp); pandapower (pd2ppc_zero.py, case 'min') also multiplies the zero-sequence R0 by "
           "1 + 0.004(θe − 20), as IEC 60909-0 §7.1.2 asks for line and return conductors. The 'R0 at θe too' row shows "
           "the harness with heated R0 equals pandapower. Fixed for the labs' path when θe is given (D-040); the frozen game "
           "path (rOp on R1 only) keeps it.",
}


def main(path):
    data = json.load(open(path))
    for case in data["sc"]:
        name, typ, out = case["name"], case["type"], case["out"]
        h = harness(case)
        o = resolve(case["opts"])
        # numpy harness: always
        row(name, "I″k (A)", "np", h["ikA"], out["ikA"], T_NP)
        if typ in ("SLG", "DLG"):
            row(name, "|3I0| fault (A)", "np", h["earthA"], out["earthCurrentA"], T_NP)
            row(name, "|Z0| (Ω)", "np", abs(h["z0"]), math.hypot(*out["z0"]), T_NP)
        if typ == "3PH":
            row(name, "R1 (Ω)", "np", h["z1"].real, out["z1"][0], T_NP)
            row(name, "X1 (Ω)", "np", h["z1"].imag, out["z1"][1], T_NP)
            kap = harness_kappa_C(case) if case["opts"].get("kappaMethod") == "C" else h["kappa"]
            row(name, "ip 3PH basis (A)", "np", kap * math.sqrt(2) * h["ik3A"], out["ipA"], T_NP)
        for cid, b in out["cables"].items():
            if cid in h["cables"] and ("C0on" in name or typ == "DLG"):
                row(name, f"{cid} Imax (A)", "np", max(h["cables"][cid]["ph"]), b["iMax"], T_NP, scale=h["ikA"])
                if typ in ("SLG", "DLG"):
                    row(name, f"{cid} 3I0 (A)", "np", h["cables"][cid]["i3i0"], b["i3i0"], T_NP, scale=h["ikA"])
        if "C0on" in name and typ in ("SLG", "DLG"):
            for sid, s in out["sources"].items():
                row(name, f"source {sid} 3I0 (A)", "np", h["sources"][sid]["i3i0"], s["i3i0"], T_NP)
        # pandapower: C0 = 0 MV cases (3ph/2ph/1ph), LV terminal, minimum cases
        if ("C0off" in name or name.startswith("LV-") and "Dyn11" not in name and "Ith" not in name or "-min" in name) and typ != "DLG":
            r = pandapower_sc(case)
            hot_r0 = typ == "SLG" and not o["maxc"] and case["net"]["cables"] and o["theta"] is None
            row(name, "I″k (A)", "pp", r["ikA"], out["ikA"], T_PP, known="D-1" if hot_r0 else None)
            if hot_r0:   # diagnosis: harness with R0 also at θe reproduces pandapower
                hh = json.loads(json.dumps(case))
                theta = o["theta"] if o["theta"] is not None else None
                for t in hh["net"]["cableTypes"]:
                    fac = 1 + 0.004 * (theta - 20) if theta is not None else t["rOp"] / t["r20"]
                    t["r0"] *= fac
                row(name, "I″k, R0 at θe too (A)", "pp↔np", r["ikA"], harness(hh)["ikA"], T_PP)
            if typ == "3PH":
                row(name, "R1 (Ω)", "pp", r["z1"].real, out["z1"][0], T_PP)
                row(name, "X1 (Ω)", "pp", r["z1"].imag, out["z1"][1], T_PP)
                if r["ipA"] is not None and o["maxc"]:
                    row(name, "ip (A)", "pp", r["ipA"], out["ipA"], T_PP)
        # research/27 §4.4 printed
        if name.startswith("LV-") and "-KT" in name:
            tag = name.split("-")[2].replace("MVA", "")
            cstr = name.split("-")[3][1:]
            ik3, ip, ik1 = R27[(tag, cstr)]
            if typ == "3PH":
                row(name, "I″k3 (kA)", "r27", ik3, out["ikA"] / 1e3, T_R27)
                row(name, "ip (kA)", "r27", ip, out["ipA"] / 1e3, T_R27)
            else:
                row(name, "I″k1 (kA)", "r27", ik1, out["ikA"] / 1e3, T_R27)
        if name == "LV-3PH-400MVA-min":
            row(name, "I″k3 min (kA)", "r27", 21.9404, out["ikA"] / 1e3, T_R27)
        # Dyn11 MV-side phase currents, each phase separately (not sorted)
        if "Dyn11" in name:
            t, e = h["tx"]["TX"], out["transformers"]["TX"]
            for ph_i, ph_n in enumerate("abc"):
                row(name, f"HV I{ph_n} (A)", "np", t["hv"][ph_i], e["hv"]["i" + ph_n], T_NP, scale=max(t["hv"]))
            for ph_i, ph_n in enumerate("abc"):
                row(name, f"LV I{ph_n} (A)", "np", t["lv"][ph_i], e["lv"]["i" + ph_n], T_NP, scale=max(t["lv"]))
            row(name, "HV 3I0 (A, ≈0)", "np", 0.0, e["hv"]["i3i0"], T_NP, scale=max(t["hv"]))
            if typ == "SLG":
                row(name, "LV 3I0 (A)", "np", t["lv3i0"], e["lv"]["i3i0"], T_NP)
            # ratio statement of PLAN §8 (fraction of I″k/t_r)
            base = out["ikA"] / (13.8 / 0.4)
            want = {"3PH": [1, 1, 1], "LL": [2 / SQ3, 1 / SQ3, 1 / SQ3], "SLG": [1 / SQ3, 1 / SQ3, 0]}[typ]
            got = sorted([e["hv"]["ia"], e["hv"]["ib"], e["hv"]["ic"]], reverse=True)
            for k, (wv, gv) in enumerate(zip(want, got)):
                row(name, f"HV sorted[{k}]/(I″k/tr)", "ratio", wv, gv / base, 1e-9, scale=1.0)
        # Ith at 60 Hz (own formula with the harness κ and I″k)
        if "Ith" in name:
            tk = case["opts"]["ithTkS"]
            row(name, f"Ith 60 Hz Tk {tk} s (A)", "own", ith(h["ikA"], h["kappa"], 60, tk), out["ithA"], 1e-9)
            INFO.append(f"{name}: Ith/I″k = {out['ithA'] / out['ikA']:.6f} at 60 Hz; the 50 Hz formula (pandapower) "
                        f"would give {ith(1, h['kappa'], 50, tk):.6f}")
        if "methodC" in name:
            row(name, "κ method C", "np", harness_kappa_C(case), out["kappa"], T_NP)
        if "radialK" in name:
            row(name, "κ radial", "np", h["kappa"], out["kappa"], T_NP)
    # research/27 §4.6 Ith/I″k at κ 1.746, Tk 0.2 s: 1.06873 (60 Hz) vs 1.08196 (50 Hz): formula sanity
    row("Ith formula (r27 §4.6)", "Ith/I″k κ1.746 0.2 s 60 Hz", "r27", 1.06873, ith(1, 1.746, 60, 0.2), 5e-6)
    row("Ith formula (r27 §4.6)", "Ith/I″k κ1.746 0.2 s 50 Hz", "r27", 1.08196, ith(1, 1.746, 50, 0.2), 5e-6)
    return report("SC", data)


def report(title, data):
    w = max(len(r[0]) for r in ROWS)
    q = max(len(r[1]) for r in ROWS)
    print(f"{'case':{w}}  {'quantity':{q}}  ref    {'reference':>15} {'engine':>15} {'rel.err':>9} {'tol':>7}  ok")
    for case, qty, rn, ref, got, err, tol, st in ROWS:
        print(f"{case:{w}}  {qty:{q}}  {rn:6} {ref:15.8g} {got:15.8g} {err:9.2e} {tol:7.0e}  {st}")
    bad = [r for r in ROWS if r[7].startswith("FAIL")]
    known = [r for r in ROWS if r[7].startswith("KNOWN")]
    ncases = len({r[0] for r in ROWS})
    for line in INFO:
        print("info:", line)
    for k, txt in KNOWN.items():
        if any(r[7].endswith(k) for r in known):
            print(f"known {k}: {txt}")
    print(f"\n{title}: {len(ROWS)} comparisons over {ncases} named cases, {len(bad)} failed, {len(known)} known differences")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "validation/out/engine.json"))
