"""Round-3 independent re-computation of worked examples in research/20 and research/21.

Run:  python3 validation/research-calcs/r3_examples.py
Pure Python/numpy (no pandapower; see r3_pandapower.py for the network-solver cross-checks).
Each check prints the reference value (from the research file), our value, and the relative difference.
"""
import math, cmath
import numpy as np

W = 2 * math.pi * 60
S3 = math.sqrt(3)
results = []


def chk(name, ref, got, tol=1e-3):
    rel = abs(got - ref) / max(abs(ref), 1e-12)
    ok = rel <= tol
    results.append((name, ref, got, rel, ok))
    print(f"{'OK ' if ok else 'BAD'} {name:58s} ref={ref:<12.6g} got={got:<12.6g} rel={rel:.2e}")


tan = lambda pf: math.tan(math.acos(pf))

# ---------------------------------------------------------------- PF correction (research/20 E2.1-E2.3)
P = 5000; qc = P * (tan(0.75) - tan(0.95))
chk("E2.1 Qc var", 2766.2, qc)
chk("E2.1 C uF (60 Hz)", 138.70, qc / (W * 230**2) * 1e6)
chk("E2.1 I before A", 28.99, P / (230 * 0.75))
chk("E2.1 I after A", 22.88, P / (230 * 0.95))
qc = 300e3 * (tan(0.80) - tan(0.93))
chk("E2.2 Qc kvar", 106.43, qc / 1e3)
chk("E2.2 delta C uF/phase", 588.2, qc / (3 * W * 400**2) * 1e6)
chk("E2.2 star C uF/leg", 1764.5, qc / (W * 400**2) * 1e6)
chk("E2.2 I before A", 541.3, 300e3 / (S3 * 400 * 0.80))
chk("E2.2 I after A", 465.6, 300e3 / (S3 * 400 * 0.93))
q1 = 1000 * math.sin(math.acos(0.85)); q2 = 850 * tan(0.95)
chk("E2.3 Qc kvar", 247.40, q1 - q2)
chk("E2.3 S after kVA", 894.74, 850 / 0.95)
# independent phasor check of E2.1: build the load as an impedance and add the capacitor in parallel
V = 230.0
S_load = P / 0.75 * cmath.exp(1j * math.acos(0.75))
Z_load = V**2 / S_load.conjugate()
C = 2766.2 / (W * V**2)
Y = 1 / Z_load + 1j * W * C
S_tot = V**2 * Y.conjugate()
chk("E2.1 phasor: resulting PF", 0.95, S_tot.real / abs(S_tot), 2e-4)
# tariff threshold consistency: tan(acos 0.90) = 0.484
chk("tariff 48.4 % = tan(acos 0.90)", 0.484, tan(0.90), 1e-3)

# ---------------------------------------------------------------- Transformer (research/20 E4.1-E4.4)
S, U, uk, Pk, P0 = 1e6, 400, 0.06, 9000, 1100
ur = Pk / S; ux = math.sqrt(uk**2 - ur**2)
chk("E4.1 ux %", 5.9321, ux * 100)
chk("E4.1 Xk LV mOhm", 9.491, ux * U**2 / S * 1e3)
chk("E4.1 Zk HV Ohm", 11.426, uk * 13800**2 / S)


def vr_complete(k, ur, ux, pf, lead=False):
    s = math.sin(math.acos(pf)) * (-1 if lead else 1)
    A = k * (ur * pf + ux * s); B = k * (ux * pf - ur * s)
    return abs(1 + A + 1j * B) - 1, A


vr, a = vr_complete(1, ur, ux, 0.85)
chk("E4.2 VR complete 0.85 lag %", 3.990, vr * 100)
chk("E4.2 VR first order %", 3.8899, a * 100)
chk("E4.2 VR unity %", 1.074, vr_complete(1, ur, ux, 1.0)[0] * 100)
chk("E4.2 VR 0.85 lead %", -2.204, vr_complete(1, ur, ux, 0.85, True)[0] * 100)
# independent check by circuit solution: fix U2 = 1 pu, load current 1 pu at 0.85 lag, U20 = |U2 + I*z|
z = ur + 1j * ux; I = cmath.exp(-1j * math.acos(0.85))
chk("E4.2 VR by phasor circuit %", 3.990, (abs(1 + I * z) - 1) * 100)
vr, a = vr_complete(0.5, 0.007, 0.15, 0.8)
chk("E4.3 IEC 60076-8 golden first-order %", 4.78, a * 100)
chk("E4.3 IEC 60076-8 golden complete %", 4.94, vr * 100, 2e-3)
eta = lambda k, pf: k * S * pf / (k * S * pf + P0 + k * k * Pk)
chk("E4.4 eta full load 0.85 %", 98.83, eta(1, 0.85) * 100, 1e-4)
kstar = math.sqrt(P0 / Pk)
chk("E4.4 k* max efficiency", 0.3496, kstar)
chk("E4.4 eta max %", 99.27, eta(kstar, 0.85) * 100, 1e-4)
# brute-force max of eta (independent of the analytic k*)
ks = np.linspace(0.01, 1.5, 200001)
etas = ks * S * 0.85 / (ks * S * 0.85 + P0 + ks**2 * Pk)
chk("E4.4 argmax eta (numeric)", kstar, float(ks[np.argmax(etas)]), 1e-4)

# params.ts trafo(): X/R derived from SEC Pk max
for kva, zp, pk in ((500, 5, 4.7), (1000, 6, 9.0), (1500, 6, 14.0)):
    r = pk / kva * 100; x = math.sqrt(zp**2 - r**2)
    print(f"    params.ts T{kva}: r%={r:.3f} x%={x:.3f} X/R={x/r:.2f}  (LV bolted, infinite source: {kva/(S3*0.4)/ (zp/100)/1e3:.2f} kA)")

# ---------------------------------------------------------------- Per-unit (research/20 E5.1)
zQ = 1j * 1.0 / 500
zT = ur + 1j * ux
zC = (0.130 * 0.1 + 1j * 0.100 * 0.1) / 0.16
chk("E5.1 zC.re pu", 0.08125, zC.real)
ztot = zQ + zT + zC
chk("E5.1 |z| pu", 0.15322, abs(ztot))
i = 0.2 * cmath.exp(-1j * math.acos(0.85))
chk("E5.1 drop exact %", 2.845, (abs(1 + i * ztot) - 1) * 100, 2e-3)
Ib = 1e6 / (S3 * 400)
chk("E5.1 LV busbar kA (c=1)", 23.29, Ib / abs(zQ + zT) / 1e3)
chk("E5.1 cable end kA (c=1)", 9.42, Ib / abs(ztot) / 1e3)
chk("E5.1 change of base 100 MVA", 6.0, 0.06 * 100 / 1)
chk("E5.1 change of base 100 MVA, 13.2 kV", 6.558, 0.06 * 100 * (13.8 / 13.2)**2)
# independent: ohmic route (convert to ohms on HV side, re-base at 13.2 kV / 100 MVA)
Zohm = 0.06 * 13.8**2 / 1.0
chk("E5.1 change of base via ohms", 6.558, Zohm / (13.2**2 / 100))

# ---------------------------------------------------------------- Cable (research/20 E6.1-E6.3)
R, X, L, Ia = 0.130, 0.100, 0.2, 250
dU = S3 * Ia * L * (R * 0.85 + X * math.sin(math.acos(0.85)))
chk("E6.1 approx drop V", 14.132, dU)
Vr = 400 / S3; Iph = Ia * cmath.exp(-1j * math.acos(0.85))
chk("E6.1 exact drop V (line)", 14.134, (abs(Vr + Iph * (R + 1j * X) * L) - Vr) * S3)
chk("E6.2 SEC %VD", 2.242, 5000 * (0.129 * 0.85 + 0.116 * math.sin(math.acos(0.85))) * 5 / (10 * 13.8**2))
chk("E6.3 Cu240 R90", 0.09614, 0.0754 * (1 + 0.00393 * 70))
chk("E6.3 Al240 R90", 0.16026, 0.125 * (1 + 0.00403 * 70))
# adiabatic k from IEC 60949 constants (K, beta): Al 148/228, Cu 226/234.5, XLPE 90 -> 250 C
kAl = 148 * math.sqrt(math.log((250 + 228) / (90 + 228)))
kCu = 226 * math.sqrt(math.log((250 + 234.5) / (90 + 234.5)))
chk("conductor k Al XLPE (params.ts 94)", 94, kAl, 1e-2)
chk("conductor k Cu XLPE (IEC 60364-4-43: 143)", 143, kCu, 1e-2)

# ---------------------------------------------------------------- IEC 60909 hand (research/21 D1-1, D1-2 with SEC c)
c = 1.1; ZQ = c * 13.8**2 / 400; XQ = ZQ / math.sqrt(1.01); RQ = 0.1 * XQ
Zk = complex(RQ + 0.25, XQ + W * 0.30e-3 * 2)
chk("D1-1 Ik3 max kA", 10.873, c * 13.8 / (S3 * abs(Zk)))
kap = 1.02 + 0.98 * math.exp(-3 * Zk.real / Zk.imag)
chk("D1-1 kappa", 1.3114, kap)
# MV bus with the game's source: 450 MVA -> Ik
chk("params.ts SOURCE 450 MVA -> Ik3 kA (c cancels)", 18.83, 450 / (S3 * 13.8))
print(f"    fault levels: 20 kA @13.8 kV = {S3*13.8*20:.1f} MVA; 21 kA = {S3*13.8*21:.1f} MVA; IEC 60076-5 default 500 MVA = {500/(S3*13.8):.2f} kA")


def ith_ratio(kappa, f, tk):
    a = math.log(kappa - 1)
    m = (math.exp(4 * f * tk * a) - 1) / (2 * f * tk * a)
    return math.sqrt(m + 1)


chk("Ith/Ik 60 Hz kappa 1.746 Tk 0.2", 1.0687, ith_ratio(1.746, 60, 0.2))
chk("Ith/Ik 50 Hz kappa 1.746 Tk 0.2", 1.0820, ith_ratio(1.746, 50, 0.2))

# ---------------------------------------------------------------- IDMT (research/21 D2-1, D2-2)
CURVES = {"SI": (0.14, 0, 0.02), "VI": (13.5, 0, 1), "EI": (80, 0, 2),
          "MI": (0.0515, 0.114, 0.02), "IVI": (19.61, 0.491, 2), "IEI": (28.2, 0.1217, 2)}


def t(curve, M, tms):
    k, cc, a = CURVES[curve]
    M = min(M, 20)
    return tms * (k / (M**a - 1) + cc)


chk("D2-1 SI M10 TMS0.1", 0.29706, t("SI", 10, 0.1))
chk("D2-1 VI M10", 0.15, t("VI", 10, 0.1))
chk("D2-1 EI M10", 0.080808, t("EI", 10, 0.1))
chk("D2-1 IEEE MI M10 TD1", 1.20676, t("MI", 10, 1))
chk("D2-1 IEEE VI M10 TD1", 0.68908, t("IVI", 10, 1))
chk("D2-1 IEEE EI M10 TD1", 0.40655, t("IEI", 10, 1))
If = 10872.8
t2 = t("SI", If / 600, 0.05)
chk("D2-2 t2 s", 0.11734, t2)
f1 = t("SI", If / 800, 1)
chk("D2-2 TMS1 min (CTI 0.3)", 0.15971, (t2 + 0.3) / f1)
chk("D2-2 t1 at TMS 0.2", 0.52264, t("SI", If / 800, 0.2))
chk("D2-2 margin @3000 A TMS1 0.15", 0.570, t("SI", 3000 / 800, 0.15) - t("SI", 3000 / 600, 0.05), 2e-3)
# grading property: margin minimum at max fault current (scan)
Is = np.linspace(900, If, 2000)
marg = np.array([t("SI", x / 800, 0.2) - t("SI", x / 600, 0.05) for x in Is])
print(f"    D2-2 margin scan 900 A..{If:.0f} A: min {marg.min():.4f} s at {Is[marg.argmin()]:.0f} A (expect at max fault)")
# numeric solve of TMS by bisection (independent of the closed form)
lo, hi = 0.01, 1.0
for _ in range(60):
    mid = (lo + hi) / 2
    if t("SI", If / 800, mid) - t2 < 0.3: lo = mid
    else: hi = mid
chk("D2-2 TMS1 by bisection", 0.15971, hi)

# ---------------------------------------------------------------- Motor dip (research/21 D4-1, D4-2)
chk("D4-1 SEC DPS VD %", 10.85, 100 * 5019.3 / (13.8 * 1726 * S3 + 5019.3), 2e-3)
In = 75000 / (S3 * 400 * 0.94 * 0.86); Sst = S3 * 400 * 7 * In / 1e3; Ssc = S3 * 400 * 22805 / 1e3
chk("D4-2 DOL dip SEC formula %", 3.948, 100 * Sst / (Ssc + Sst))

# ---------------------------------------------------------------- Earthing (research/21 D3-1..3)
chk("D3-1 B32 Zs,max Ohm", 1.366, 0.95 * 230 / 160)
chk("D3-2 TT Ut V", 209.1, 230 / 55 * 50)
chk("D3-3 IT Id A", 0.2601, 3 * W * 1e-6 * 230)

# ---------------------------------------------------------------- SEC presets vs Distribution Code 2026 Table 12
# LV-terminal I"k3 / I"k1 (IEC 60909, LV cmax 1.05, KT, Z0T = ZT) behind each SEC transformer with the 20 kA (478 MVA)
# MV design level as infeed (R/X 0.1). Table 12 design levels at 400/230 V: 20 kA (<= 500 kVA load), 30 kA (>= 500 kVA).
for kva, uk, pk in ((500, 0.05, 4.7), (1000, 0.06, 9.0), (1500, 0.06, 14.0)):
    Sr, Ur, cl, sk = kva / 1000, 0.4, 1.05, S3 * 13.8 * 20
    ZT = uk * Ur**2 / Sr; RT = (pk / kva) * Ur**2 / Sr; XT = math.sqrt(ZT**2 - RT**2)
    KT = 0.95 * cl / (1 + 0.6 * XT / (Ur**2 / Sr))
    ZQt = 1.1 * 13.8**2 / sk / (13.8 / 0.4)**2; XQt = ZQt / math.sqrt(1.01)
    Z1 = complex(0.1 * XQt + KT * RT, XQt + KT * XT); Z0 = KT * complex(RT, XT)
    print(f"    T{kva}: KT {KT:.4f}  I\"k3 {cl*400/(S3*abs(Z1))/1e3:.2f} kA  I\"k1 {S3*cl*400/abs(2*Z1+Z0)/1e3:.2f} kA")

bad = [r for r in results if not r[4]]
print(f"\n{len(results)} checks, {len(bad)} outside tolerance")
for r in bad: print("  BAD:", r)
