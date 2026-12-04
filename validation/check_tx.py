"""Distribution transformer cross-check: src/engine/transformer.ts (validation/out/engine.json, key "tx") vs independent
references.

Run:  python3 validation/check_tx.py [validation/out/engine.json]      (validation/run_all.sh runs everything)

References (written from the formulas in research/20 §C4 and IEC 60076-8, not from the TypeScript):
  np     numpy/cmath restatements: In = S/(√3·U), Zk = uk·U²/S with ur = Pk/S; regulation by the phasor circuit
         E = U2 + I·z (U2 = 1∠0, I = k∠∓φ) so the drop is |E| − 1; losses P0 + k²·Pk and efficiency, the maximum found
         by a numerical argmax on a fine grid; U1-held voltage by solving the quadratic |E|² = |U2 + I·z|² with numpy
         roots; Dyn currents by symmetrical components (HV = LV/ratio with positive sequence shifted ∓30°, negative
         sequence ±30°, zero sequence blocked); parallel units by an own nodal solve.
  pp     pandapower 3.5.6 power flows (calculate_voltage_angles): trafo with tap_side 'hv', 2.5 % steps (SEC Table 5),
         shift_degree 330 (Dyn11) or 30 (Dyn1), pfe 0, i0 0; loads as PQ (U1-held case: P, Q = U2·k·(cosφ, sinφ) with the
         engine's U2, so pandapower must land on the same U2) or as constant-impedance shunts (parallel cases).
  r20    research/20 §C4.7 printed values (E4.1, E4.2, E4.4, E4.5).
  iec    IEC 60076-8:1997 printed examples (via IS 2026-8): §7.5 regulation 4.8 % / 5.0 %; eq. 58 example (p 0.01,
         z 0.1 → 1/20); eq. 59 example (10 MVA 10 % ‖ 20 MVA 12 %, 27 MVA → 1.01 / 0.84).
"""
import cmath
import json
import math
import sys
import warnings

import numpy as np

warnings.filterwarnings("ignore")
import pandapower as pp  # noqa: E402

ROWS = []
T_NP, T_PP, T_PRINT = 1e-11, 1e-7, 5e-4
SQ3 = math.sqrt(3)


def row(case, qty, ref_name, ref, got, tol, scale=None):
    err = abs(got - ref) / max(abs(ref), scale or 0.0, 1e-300)
    ROWS.append((case, qty, ref_name, ref, got, err, tol, "OK" if err <= tol else "FAIL"))


def crow(case, qty, ref_name, ref, got, tol, scale=None):
    ref = complex(ref)
    got = complex(*got)
    sc = max(abs(ref), scale or 0.0)
    row(case, qty + " re", ref_name, ref.real, got.real, tol, scale=sc)
    row(case, qty + " im", ref_name, ref.imag, got.imag, tol, scale=sc)


def trafo(net, hv, lv, sn, vk, vkr, tap_pct=0.0, shift=330):
    return pp.create_transformer_from_parameters(
        net, hv, lv, sn_mva=sn, vn_hv_kv=13.8, vn_lv_kv=0.4, vkr_percent=vkr, vk_percent=vk, pfe_kw=0, i0_percent=0,
        shift_degree=shift, tap_side="hv", tap_neutral=0, tap_min=-2, tap_max=2, tap_step_percent=2.5,
        tap_pos=int(round(tap_pct / 2.5)), tap_changer_type="Ratio")


def net0(u1=1.0):
    n = pp.create_empty_network(sn_mva=1, f_hz=60)
    hv = pp.create_bus(n, 13.8)
    lv = pp.create_bus(n, 0.4)
    pp.create_ext_grid(n, hv, vm_pu=u1, va_degree=0)
    return n, hv, lv


def main(path):
    tx = json.load(open(path))["tx"]
    by = {k["name"]: k for k in tx}
    for k in tx:
        name, inp, out = k["name"], k["in"], k["out"]
        if k["kind"] == "plate":
            s, uk, pk = inp["kva"], inp["uk"], inp["pk"]
            ur = pk / s * 100
            ux = math.sqrt(uk ** 2 - ur ** 2)
            row(name, "In HV", "np", s / (SQ3 * 13.8), out["inHv"], T_NP)
            row(name, "In LV", "np", s / (SQ3 * 0.4), out["inLv"], T_NP)
            row(name, "ur", "np", ur, out["ur"], T_NP)
            row(name, "ux", "np", ux, out["ux"], T_NP)
            crow(name, "Zk LV", "np", complex(ur, ux) / 100 * 0.4 ** 2 / (s / 1000), out["zkLv"], T_NP)
            crow(name, "Zk HV", "np", complex(ur, ux) / 100 * 13.8 ** 2 / (s / 1000), out["zkHv"], T_NP)
            row(name, "Ik LV (In/uk)", "np", s / (SQ3 * 0.4) / (uk / 100), out["ik"], T_NP)
            # pandapower: bolted LV fault through the trafo from a stiff source equals In/uk only with c = 1, so check Zk
            n, hv, lv = net0()
            trafo(n, hv, lv, s / 1000, uk, ur)
            pp.create_load(n, lv, p_mw=0, q_mvar=0)
            pp.runpp(n)
            row(name, "ratio (pp no-load U2 = 1 pu)", "pp", 1.0, n.res_bus.vm_pu[lv], T_PP)
        elif k["kind"] == "reg":
            ur, ux, kk, pf, lead = inp["ur"], inp["ux"], inp["k"], inp["pf"], inp["lead"]
            phi = math.acos(pf) * (-1 if lead else 1)
            i = cmath.rect(kk, -phi)
            z = complex(ur, ux) / 100
            e = 1 + i * z
            row(name, "A = Re(I·z)", "np", (i * z).real, out["a"], T_NP)
            row(name, "B = Im(I·z)", "np", (i * z).imag, out["b"], T_NP)
            row(name, "|U2 + I·z| − 1", "np", abs(e) - 1, out["exact"], T_NP)
            row(name, "A + B²/2", "np", (i * z).real + (i * z).imag ** 2 / 2, out["approx2"], T_NP)
        elif k["kind"] == "held":
            ur, ux = inp["ur"], inp["ux"]
            z = complex(ur, ux) / 100
            for u1, tp, kk, pf, lead, u2 in out:
                tag = f"U1 {u1} tap {tp:+g} % k {kk} pf {pf}{' lead' if lead else ''}"
                phi = math.acos(pf) * (-1 if lead else 1)
                e = u1 / (1 + tp / 100)
                # numpy: |E|² = (U2 + a)² + b², a + jb = k∠−φ·z ⇒ U2² + 2a·U2 + a² + b² − E² = 0, larger root
                w = cmath.rect(kk, -phi) * z
                roots = np.roots([1, 2 * w.real, w.real ** 2 + w.imag ** 2 - e * e])
                row(name, f"U2 ({tag})", "np", float(max(roots.real)), u2, 1e-12)
                n, hv, lv = net0(u1)
                trafo(n, hv, lv, 1, math.hypot(ur, ux), ur, tap_pct=tp)
                pp.create_load(n, lv, p_mw=u2 * kk * math.cos(phi), q_mvar=u2 * kk * math.sin(phi))
                pp.runpp(n, tolerance_mva=1e-12)
                row(name, f"U2 ({tag})", "pp", n.res_bus.vm_pu[lv], u2, T_PP)
        elif k["kind"] == "taps":
            for u, tp, v in out:
                row(name, f"MV {u} kV tap {tp:+g} %", "np", 400 * (u / 13.8) / (1 + tp / 100), v, T_NP)
                n, hv, lv = net0(u / 13.8)
                trafo(n, hv, lv, 1, 6, 0.9, tap_pct=tp)
                pp.runpp(n, tolerance_mva=1e-12)
                row(name, f"MV {u} kV tap {tp:+g} %", "pp", 400 * n.res_bus.vm_pu[lv], v, T_PP)
        elif k["kind"] == "eff":
            s, p0, pk, pf = inp["s"], inp["p0"], inp["pk"], inp["pf"]
            for kk, tot, eta in out["pts"]:
                row(name, f"losses k {kk}", "np", p0 + kk * kk * pk, tot, T_NP)
                row(name, f"η k {kk}", "np", kk * s * pf / (kk * s * pf + p0 + kk * kk * pk), eta, T_NP)
            g = np.linspace(0.01, 1.5, 1_490_001)
            eta = g * s * pf / (g * s * pf + p0 + g * g * pk)
            row(name, "k* (numerical argmax)", "np", float(g[np.argmax(eta)]), out["kStar"], 2e-6)
            row(name, "k* = √(P0/Pk)", "np", math.sqrt(p0 / pk), out["kStar"], T_NP)
        elif k["kind"] == "dyn":
            n_t, shift, lv = inp["n"], inp["shift"], [complex(*x) for x in inp["lv"]]
            a = cmath.rect(1, 2 * math.pi / 3)
            i0 = (lv[0] + lv[1] + lv[2]) / 3
            i1 = (lv[0] + a * lv[1] + a * a * lv[2]) / 3
            i2 = (lv[0] + a * a * lv[1] + a * lv[2]) / 3
            ratio = n_t / SQ3  # line-voltage ratio 34.5
            h1 = i1 / ratio * cmath.rect(1, -math.radians(shift))
            h2 = i2 / ratio * cmath.rect(1, math.radians(shift))
            ref = [h1 + h2, a * a * h1 + a * h2, a * h1 + a * a * h2]  # zero sequence blocked by the delta
            sc = max(abs(x) for x in ref)
            for ph, r_, g_ in zip("ABC", ref, out):
                crow(name, f"I{ph} MV", "np", r_, g_, 1e-12, scale=sc)
            row(name, "MV 3I0 = 0", "np", 0.0, abs(sum(complex(*x) for x in out)), 1e-12, scale=sc)
            _ = i0
        elif k["kind"] in ("par", "share"):
            if k["kind"] == "par":
                zA = complex(inp["ur"], math.sqrt(inp["ukA"] ** 2 - inp["ur"] ** 2)) / 100
                zB = complex(inp["ur"], math.sqrt(inp["ukB"] ** 2 - inp["ur"] ** 2)) / 100
                sB = 1.0
                eA = cmath.rect(1 / (1 + inp["ta"] / 100), math.radians(30))
                eB = cmath.rect(1 / (1 + inp["tb"] / 100), math.radians(30 if inp["gB"] == "Dyn11" else -30))
                load, units = inp["load"] / 1000, [(1.0, inp["ukA"], inp["ur"], inp["ta"], 330), (sB, inp["ukB"], inp["ur"], inp["tb"], 330 if inp["gB"] == "Dyn11" else 30)]
            else:
                (sa, ura, uxa), (sb, urb, uxb) = inp["a"], inp["b"]
                zA = complex(ura, uxa) / 100 * (1000 / sa)
                zB = complex(urb, uxb) / 100 * (1000 / sb)
                eA = eB = cmath.rect(1, math.radians(30))
                load = inp["s"] / 1000
                units = [(sa / 1000, math.hypot(ura, uxa), ura, 0, 330), (sb / 1000, math.hypot(urb, uxb), urb, 0, 330)]
            pf = inp["pf"]
            yL = 0 if load == 0 else complex(load * pf, -load * math.sqrt(1 - pf * pf))  # 1/zL = conj(S) at 1 pu
            Y = np.array([[1 / zA + 1 / zB + yL]])
            v = complex(np.linalg.solve(Y, np.array([eA / zA + eB / zB]))[0])
            iA, iB = (eA - v) / zA, (eB - v) / zB
            crow(name, "V LV", "np", v, out["v"], T_NP)
            crow(name, "I unit A", "np", iA, out["iA"], T_NP, scale=1)
            crow(name, "I unit B", "np", iB, out["iB"], T_NP, scale=1)
            if k["kind"] == "par":
                crow(name, "Ic = (EA − EB)/(zA + zB)", "np", (eA - eB) / (zA + zB), out["ic"], T_NP, scale=1)
            # pandapower: two transformers on one LV bus, constant-impedance load as a shunt
            n, hv, lv = net0()
            ids = [trafo(n, hv, lv, sn, vk, vkr, tap_pct=tp, shift=sh) for sn, vk, vkr, tp, sh in units]
            if load > 0:
                pp.create_shunt(n, lv, p_mw=load * pf, q_mvar=load * math.sqrt(1 - pf * pf))
            pp.runpp(n, calculate_voltage_angles=True, init="flat", tolerance_mva=1e-12)  # flat start: power-balance equations also admit V = 0 when nothing is loaded
            iBase = 1 / (SQ3 * 0.4)  # kA per pu on the 1 MVA base
            row(name, "|V LV|", "pp", n.res_bus.vm_pu[lv], abs(complex(*out["v"])), T_PP)
            row(name, "|I A| LV (kA)", "pp", n.res_trafo.i_lv_ka[ids[0]], abs(complex(*out["iA"])) * iBase, 1e-6)
            row(name, "|I B| LV (kA)", "pp", n.res_trafo.i_lv_ka[ids[1]], abs(complex(*out["iB"])) * iBase, 1e-6)
            if k["kind"] == "share":
                sa_, sb_ = out["iec"]
                row(name, "IEC eq. 59 Sa", "np", 1200 * (500 / 5) / (500 / 5 + 1000 / 6), sa_, T_NP)
                row(name, "IEC eq. 59 Sb", "np", 1200 * (1000 / 6) / (500 / 5 + 1000 / 6), sb_, T_NP)
                ex = out["iecEx"]
                row(name, "IEC example Sa/Sra = 1.01", "iec", 1.01, ex[0] / 10, 5e-3)
                row(name, "IEC example Sb/Srb = 0.84", "iec", 0.84, ex[1] / 20, 5e-3)
                row(name, "complex share vs IEC eq. 59 (500 kVA unit)", "np", sa_, abs(complex(*out["iA"])) / abs(complex(*out["iA"]) + complex(*out["iB"])) * 1200, 1e-3)

    # printed values
    p = by["nameplate T1000"]["out"]
    for q, ref, got in [("In LV", 1443.4, p["inLv"]), ("In HV", 41.837, p["inHv"]), ("ux", 5.9321, p["ux"]), ("Rk LV mΩ", 1.440, p["zkLv"][0] * 1e3),
                        ("Xk LV mΩ", 9.491, p["zkLv"][1] * 1e3), ("Rk HV Ω", 1.714, p["zkHv"][0]), ("Xk HV Ω", 11.297, p["zkHv"][1]), ("Ik kA", 24.06, p["ik"] / 1e3)]:
        row("E4.1 (r20)", q, "r20", ref, got, T_PRINT)
    for nm, ref in [("E4.2 1000 kVA full load 0.85 lagging (lab C5)", 3.990), ("E4.2 1000 kVA unity", 1.074), ("E4.2 1000 kVA 0.85 leading", -2.204)]:
        row("E4.2 (r20)", nm.split(" ", 4)[-1], "r20", ref, by[nm]["out"]["exact"] * 100, T_PRINT)
    g = by["IEC 60076-8 §7.5 golden k 0.5 x 15 % r 0.7 % cos 0.8"]["out"]
    row("IEC 60076-8 §7.5 (iec)", "first order 4.8 % (printed, 2 digits)", "iec", 4.8, g["a"] * 100, 0.05 / 4.8)
    row("IEC 60076-8 §7.5 (iec)", "complete 5.0 % (printed; the standard rounds 4.94 up)", "iec", 5.0, g["exact"] * 100, 0.07 / 5.0)
    row("IEC 60076-8 §7.5 (r20)", "complete 4.94 %", "r20", 4.94, g["exact"] * 100, 1e-3)
    e = {round(kk, 4): (tot, eta) for kk, tot, eta in by["E4.4 losses and efficiency 1000 kVA, PF 0.85"]["out"]["pts"]}
    row("E4.4 (r20)", "η full load 98.83 %", "r20", 98.83, e[1][1] * 100, T_PRINT)
    row("E4.4 (r20)", "η half load 99.22 %", "r20", 99.22, e[0.5][1] * 100, T_PRINT)
    row("E4.4 (r20)", "η max 99.27 %", "r20", 99.27, e[0.3496][1] * 100, T_PRINT)
    row("E4.4 (r20)", "k* 0.3496", "r20", 0.3496, by["E4.4 losses and efficiency 1000 kVA, PF 0.85"]["out"]["kStar"], T_PRINT)
    held = by["U1 held: LV on-load voltage with taps (lab screen 4)"]["out"][0]
    row("research/27 §4.2", "U2 0.96006 pu (U1 rated, rated current, 0.85)", "r20", 0.96006, held[5], 1e-5)
    c16 = by["parallel taps 3/4, no load (lab C16)"]["out"]
    row("lab C16", "Ic 308.4 A", "np", 308.4, abs(complex(*c16["ic"])) * 1000 / (SQ3 * 0.4), T_PRINT)
    row("IEC 60076-8 eq. 58 (iec)", "p 0.01, z 0.1 → 1/20 of rated", "iec", 0.05, 0.01 / (2 * 0.1), T_NP)
    c14 = by["LV SLG 2000 A on a, Dyn11 (lab C14)"]["out"]
    row("lab C14", "33.47 A on lines A and B", "np", 33.47, abs(complex(*c14[0])), T_PRINT)

    bad = [r for r in ROWS if r[7] != "OK"]
    w = max(len(r[0]) for r in ROWS)
    q = max(len(r[1]) for r in ROWS)
    print(f"{'case':{w}}  {'quantity':{q}}  ref    {'reference':>15} {'engine':>15} {'rel.err':>9} {'tol':>7}  ok")
    for case, qty, rn, ref, got, err, tol, st in ROWS:
        print(f"{case:{w}}  {qty:{q}}  {rn:6} {ref:15.8g} {got:15.8g} {err:9.2e} {tol:7.0e}  {st}")
    names = {r[0] for r in ROWS}
    print(f"\ntransformer: {len(ROWS)} comparisons over {len(names)} named cases, {len(bad)} failed")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "validation/out/engine.json"))
