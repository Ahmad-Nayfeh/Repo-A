# Fit a double-cage induction-motor equivalent circuit to ABB catalogue data (M3BP 280 SMA 4, 75 kW, 400 V, 50 Hz).
import numpy as np, sys
SBT=float(sys.argv[1]); SBW=0.3
from scipy.optimize import least_squares
P, U, f, p_pairs = 75e3, 400.0, 50.0, 2
n, eta, pf, In, IlIn, TlTn, TbTn = 1484, 0.949, 0.85, 135.0, 6.9, 2.5, 2.8
ns = 60*f/p_pairs; s_n = (ns-n)/ns; ws = 2*np.pi*ns/60
Tn = P/(2*np.pi*n/60)
Vph = U/np.sqrt(3)
Pfw_fe = 0.30*P*(1/eta-1)  # ASSUMPTION: friction+windage+core = 30 % of total losses, modelled as constant
def Zin(x, s):
    R1,X1,Xm,Ro,Xo,Ri,Xi = np.exp(x)
    Zo = Ro/s + 1j*Xo; Zi = Ri/s + 1j*Xi
    Zr = 1/(1/Zo + 1/Zi)
    Zp = 1/(1/(1j*Xm) + 1/Zr)
    return R1 + 1j*X1 + Zp, Zr, Zp
def op(x, s):
    Z, Zr, Zp = Zin(x, s)
    I1 = Vph/Z; E = I1*Zp; Ir = E/Zr
    Pag = 3*abs(Ir)**2*np.real(Zr)  # Zr real part = Ro/s||... -> airgap power
    Te = Pag/ws
    return I1, Te, Pag
def res(x):
    I1, Te, Pag = op(x, s_n)
    Pin = 3*Vph*abs(I1)*np.cos(np.angle(I1))*1  # angle of I wrt V (V real)
    Pin = 3*Vph*np.real(I1)
    Pout = Te*2*np.pi*n/60 - Pfw_fe
    I1l, Tl, _ = op(x, 1.0)
    ss = np.linspace(0.005, 1, 400); TT=np.array([op(x, s)[1] for s in ss]); Tb=TT.max(); sbx=ss[TT.argmax()]
    # pull-up must not dip below 0.95*Tl-ish: penalise any torque below Tl between sb and 1 (design N/B shape)
    pu = min(0, TT[ss>=sbx].min()/(TlTn*Tn) - 0.9)
    return [SBW*(sbx/SBT-1), 5*pu, abs(I1)/In-1, (np.real(I1)/abs(I1))/pf-1, Pout/P-1, (Pout/Pin)/eta-1, abs(I1l)/(IlIn*In)-1, Tl/(TlTn*Tn)-1, Tb/(TbTn*Tn)-1]
Zb = U**2/P
x0 = np.log(np.array([0.01,0.05,3.0,0.03,0.08,0.008,0.20])*Zb)
best=None
for trial in range(40):
    xs = x0 + np.random.default_rng(trial).normal(0,0.5,7)
    r = least_squares(res, xs, bounds=(np.log(1e-4*Zb), np.log(20*Zb)))
    if best is None or r.cost < best.cost: best = r
x = best.x; v = np.exp(x)
names = ['R1','X1','Xm','Ro(outer)','Xo(outer)','Ri(inner)','Xi(inner)']
print('Zbase (ohm) =', round(Zb,4), ' s_n =', round(s_n,5), ' Tn =', round(Tn,1), 'N·m', ' residuals', np.round(res(x),4))
for nm, val in zip(names, v): print(f'{nm:10s} {val:.5f} ohm  {val/Zb:.4f} pu')
I1l, Tl, _ = op(x, 1.0)
print('locked-rotor pf =', round(np.real(I1l)/abs(I1l),3), ' Il =', round(abs(I1l),1), 'A')
ss = np.linspace(0.001,1,1000); T = np.array([op(x,s)[1] for s in ss]); sb = ss[T.argmax()]
print('breakdown slip =', round(sb,3), ' Tb/Tn =', round(T.max()/Tn,3))
print('pull-up (min T for s in [sb,1]) / Tn =', round(T[ss>=sb].min()/Tn,3))
for s in [1,0.8,0.6,0.4,0.3,0.2,0.15,0.1,0.05,0.02,s_n]:
    I1,Te,_ = op(x,s); print(f' s={s:.4f} n={ns*(1-s):6.0f} T/Tn={Te/Tn:5.2f} I/In={abs(I1)/In:5.2f} pf={np.real(I1)/abs(I1):.3f}')
# single-cage Kloss comparison: Tb=2.8, sb from fit
k = lambda s: 2*2.8/(s/sb+sb/s)
print('Kloss with same Tb, sb gives T(1)/Tn =', round(k(1),2))
