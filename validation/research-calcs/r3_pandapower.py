"""Round-3 network-solver cross-checks with pandapower 3.5.6 (offline, test-time only; BSD-3).

Run:  python3 validation/research-calcs/r3_pandapower.py
1. IEC 60909 LV faults behind a SEC 1000 kVA Dyn11 (uk 6 %, Pk 9 kW) for the SEC-derived LV c (+6 % row: 1.05)
   and the +10 % row (1.10), with the research/21 D1-2 infeed (400 MVA) and with the SEC design level 20 kA (478 MVA).
2. Dyn11 phase convention: no-load power flow with shift_degree = 330 -> LV angle must be +30 deg (LV leads HV).
3. Transformer regulation by power flow (rated current, 0.85 lag) vs the IEC 60076-8 complete formula (research/20 E4.2).
4. Per-unit example research/20 E5.1 fault levels (c = 1 equivalent) via the min case (cmin LV 0.95, MV 1.00).
5. IDMT constants: pandapower.protection OCRelay IEC constants vs src/engine/protection.ts, and the D2-2 grading.
"""
import math, cmath, warnings
warnings.filterwarnings("ignore")
import pandapower as pp
import pandapower.shortcircuit as sc
from pandapower.protection.protection_devices.ocrelay import OCRelay

S3 = math.sqrt(3)
out = []


def chk(name, ref, got, tol=1e-4):
    rel = abs(got - ref) / max(abs(ref), 1e-12)
    out.append(rel <= tol)
    print(f"{'OK ' if rel <= tol else 'BAD'} {name:62s} ref={ref:<12.6g} got={got:<12.6g} rel={rel:.2e}")


def hand_lv(sk, cl, use_kt=True):
    Ur, Sr, uk, ukr = 0.4, 1.0, 0.06, 0.009
    ZT = uk * Ur**2 / Sr; RT = ukr * Ur**2 / Sr; XT = math.sqrt(ZT**2 - RT**2); xT = XT / (Ur**2 / Sr)
    KT = 0.95 * cl / (1 + 0.6 * xT) if use_kt else 1.0
    ZQt = 1.1 * 13.8**2 / sk / (13.8 / 0.4)**2; XQt = ZQt / math.sqrt(1.01); RQt = 0.1 * XQt
    Z1 = complex(RQt + KT * RT, XQt + KT * XT); Z0 = KT * complex(RT, XT)
    ik3 = cl * 400 / (S3 * abs(Z1)); ik1 = S3 * cl * 400 / abs(2 * Z1 + Z0)
    kap = 1.02 + 0.98 * math.exp(-3 * Z1.real / Z1.imag)
    return ik3 / 1e3, ik1 / 1e3, kap * math.sqrt(2) * ik3 / 1e3, KT


def net_lv(sk, shift=330):
    net = pp.create_empty_network(f_hz=60)
    b0 = pp.create_bus(net, 13.8); b1 = pp.create_bus(net, 0.4)
    pp.create_ext_grid(net, b0, s_sc_max_mva=sk, rx_max=0.1, s_sc_min_mva=sk, rx_min=0.1, x0x_max=1.0, r0x0_max=0.1)
    pp.create_transformer_from_parameters(net, b0, b1, sn_mva=1.0, vn_hv_kv=13.8, vn_lv_kv=0.4, vk_percent=6,
        vkr_percent=0.9, pfe_kw=0.0, i0_percent=0.0, vector_group="Dyn", vk0_percent=6, vkr0_percent=0.9,
        mag0_percent=100, mag0_rx=0, si0_hv_partial=0.9, shift_degree=shift)
    return net, b0, b1


print("== 1. IEC 60909-0 LV terminal faults, 1000 kVA Dyn11 ==")
for sk, label in ((400, "D1-2 infeed 400 MVA"), (S3 * 13.8 * 20, "SEC 20 kA (478 MVA)")):
    for tol, cl in ((6, 1.05), (10, 1.10)):
        ik3, ik1, ip, KT = hand_lv(sk, cl)
        net, b0, b1 = net_lv(sk)
        sc.calc_sc(net, case="max", ip=True, topology="radial", lv_tol_percent=tol)
        r3 = net.res_bus_sc.loc[b1]
        sc.calc_sc(net, fault="1ph", case="max", lv_tol_percent=tol)
        r1 = net.res_bus_sc.loc[b1]
        print(f"   {label}, LV +{tol}% (cmax {cl}): KT={KT:.5f}")
        chk(f"   Ik3 kA  [{label}, c {cl}]", ik3, r3.ikss_ka)
        chk(f"   ip kA   [{label}, c {cl}]", ip, r3.ip_ka)
        chk(f"   Ik1 kA  [{label}, c {cl}]", ik1, r1.ikss_ka)
# research/21 printed values for the 6 % case
chk("D1-2 research/21 printed Ik3 (6 %)", 25.034, hand_lv(400, 1.05)[0], 2e-4)
chk("D1-2 research/21 printed Ik1 (6 %)", 25.418, hand_lv(400, 1.05)[1], 2e-4)
chk("D1-2 research/21 printed Ik3 (10 %)", 25.086, hand_lv(400, 1.10)[0], 2e-4)
# min case for the SEC LV c (cmin 0.95) -- no KT in min case
net, b0, b1 = net_lv(400)
sc.calc_sc(net, case="min", topology="radial", lv_tol_percent=6)
ik3min = 0.95 * 400 / (S3 * abs(complex(0.1 * (13.8**2 / 400 / 34.5**2) / math.sqrt(1.01) + 0.00144,
                                          (13.8**2 / 400 / 34.5**2) / math.sqrt(1.01) + math.sqrt(0.0096**2 - 0.00144**2)))) / 1e3
chk("   Ik3 min kA (cmin 0.95, cQmin 1.0, no KT)", ik3min, net.res_bus_sc.loc[b1].ikss_ka)

print("== 2. Dyn11 phase convention (power flow, no load) ==")
net, b0, b1 = net_lv(400, shift=330)
pp.runpp(net, calculate_voltage_angles=True)
va = net.res_bus.va_degree.loc[b1]
print(f"   shift_degree=330 -> LV va = {va:.3f} deg (pandapower: LV angle = HV angle - shift)")
chk("   LV leads HV by +30 deg (IEC 60076-1: Dyn11 LV lags 330 deg)", 30.0, ((va + 180) % 360) - 180 if va > 180 else va, 1e-6)

print("== 3. Regulation by power flow (rated current, pf 0.85 lag) ==")
net, b0, b1 = net_lv(400)
net.ext_grid.at[0, "s_sc_max_mva"] = 1e9
ld = pp.create_load(net, b1, p_mw=0.85, q_mvar=0.5268)
v2 = 1.0
for _ in range(50):
    s = v2 * 1.0  # |S| = V2 * I_rated (pu) keeps |I| at rated current
    net.load.at[ld, "p_mw"] = 0.85 * s; net.load.at[ld, "q_mvar"] = math.sin(math.acos(0.85)) * s
    pp.runpp(net)
    v2 = net.res_bus.vm_pu.loc[b1]
vr_pf = (1 / v2 - 1) * 100
ur, ux = 0.9, math.sqrt(36 - 0.81)
sn = math.sin(math.acos(0.85))
# IEC 60076-8 eq.(69) is exact when A, B use z relative to the ON-LOAD voltage U2: k_eff = I/I_r * U_r/U2.
k = 1 / v2
A = k * (ur * 0.85 + ux * sn) / 100; B = k * (ux * 0.85 - ur * sn) / 100
chk("   VR % (U20/U2-1) power flow vs eq.(69) with k = I*Ur/U2", (abs(1 + A + 1j * B) - 1) * 100, vr_pf, 1e-4)
print(f"   at U1 = rated, I = rated: U2 = {v2:.5f} pu -> (U20-U2)/U20 = {(1-v2)*100:.3f} %, (U20-U2)/U2 = {vr_pf:.3f} %")
print("   research/20 E4.2 (3.990 %) = operating point with U2 held at rated voltage; label the reference in the lab")
chk("   research/20 E4.2 3.990 % vs drop relative to U20 at rated U1", 3.990, (1 - v2) * 100, 2e-3)

print("== 4. Per-unit example E5.1 (grid 500 MVA pure X, cable 100 m 4x300 Al) ==")
net = pp.create_empty_network(f_hz=60)
b0 = pp.create_bus(net, 13.8); b1 = pp.create_bus(net, 0.4); b2 = pp.create_bus(net, 0.4)
pp.create_ext_grid(net, b0, s_sc_max_mva=500, rx_max=0.0, s_sc_min_mva=500, rx_min=0.0)
pp.create_transformer_from_parameters(net, b0, b1, sn_mva=1.0, vn_hv_kv=13.8, vn_lv_kv=0.4, vk_percent=6,
    vkr_percent=0.9, pfe_kw=0, i0_percent=0, vector_group="Dyn", shift_degree=330)
pp.create_line_from_parameters(net, b1, b2, length_km=0.1, r_ohm_per_km=0.130, x_ohm_per_km=0.100,
    c_nf_per_km=0, max_i_ka=0.31, endtemp_degree=20)
sc.calc_sc(net, case="min", topology="radial", lv_tol_percent=6)   # cmin LV 0.95, ext grid cmin 1.0, no KT
chk("   LV busbar kA at c = 1 (pp min / 0.95)", 23.29, net.res_bus_sc.loc[b1].ikss_ka / 0.95, 2e-4)
chk("   cable end kA at c = 1 (pp min / 0.95)", 9.42, net.res_bus_sc.loc[b2].ikss_ka / 0.95, 2e-4)

print("== 5. IDMT: pandapower OCRelay constants and D2-2 grading ==")
eng = {"standard_inverse": (0.14, 0.02), "very_inverse": (13.5, 1), "extremely_inverse": (80, 2), "long_inverse": (120, 1)}
for ct, (k, a) in eng.items():
    r = object.__new__(OCRelay); r.curve_type = ct; r._select_k_alpha()
    chk(f"   {ct} k (protection.ts)", k, r.k, 0); chk(f"   {ct} alpha (protection.ts)", a, r.alpha, 0)
r = object.__new__(OCRelay); r.curve_type = "standard_inverse"; r._select_k_alpha()
tpp = lambda i, Is, tms: tms * r.k / ((i / Is)**r.alpha - 1)   # pandapower IDMT formula (t_grade = 0)
t2 = tpp(10872.8, 600, 0.05); t1 = tpp(10872.8, 800, 0.20)
chk("   D2-2 t2 (pp formula)", 0.11734, t2, 1e-4)
chk("   D2-2 t1 TMS 0.20 (pp formula)", 0.52264, t1, 1e-4)
chk("   D2-2 margin at max fault", 0.405, t1 - t2, 2e-3)

print(f"\n{len(out)} checks, {out.count(False)} outside tolerance")
