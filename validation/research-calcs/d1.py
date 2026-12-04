import math, cmath
import pandapower as pp, pandapower.shortcircuit as sc
s3=math.sqrt(3)
# ---- Hand calc D1-1: MV feeder + cable
Un=13.8; Sk=400.0; rx=0.1; c=1.1
ZQ=c*Un**2/Sk; XQ=ZQ/math.sqrt(1+rx**2); RQ=rx*XQ
Rc=0.125*2; Xc=2*math.pi*60*0.30e-3*2
Z=complex(RQ+Rc, XQ+Xc)
Ik=c*Un*1e3/(s3*abs(Z))
k=1.02+0.98*math.exp(-3*Z.real/Z.imag); ip=k*math.sqrt(2)*Ik
print("D1-1 ZQ",ZQ,"XQ",XQ,"RQ",RQ,"Rc",Rc,"Xc",Xc,"Z",Z,abs(Z),"Ik kA",Ik/1e3,"R/X",Z.real/Z.imag,"kappa",k,"ip kA",ip/1e3)
# at the 13.8 kV bus (no cable)
Ikb=c*Un*1e3/(s3*ZQ); kb=1.02+0.98*math.exp(-3*rx); print("D1-1bus Ik kA",Ikb/1e3,"kappa",kb,"ip",kb*math.sqrt(2)*Ikb/1e3)
# min case at cable end: cmin=1.0, Sk_min=0.8*Sk (illustrative), cable at 90C: R=R20*(1+0.004*70)
cmin=1.0; Skmin=320.0
ZQm=cmin*Un**2/Skmin; XQm=ZQm/math.sqrt(1+rx**2); RQm=rx*XQm
Rcm=Rc*(1+0.004*(90-20))
Zm=complex(RQm+Rcm, XQm+Xc); Ikm=cmin*Un*1e3/(s3*abs(Zm))
print("D1-1min ZQm",ZQm,"Rcm",Rcm,"Zm",Zm,abs(Zm),"Ikmin kA",Ikm/1e3)

# ---- pandapower cross-check D1-1
net=pp.create_empty_network(f_hz=60)
b0=pp.create_bus(net,13.8); b1=pp.create_bus(net,13.8)
pp.create_ext_grid(net,b0,s_sc_max_mva=400,rx_max=0.1,s_sc_min_mva=320,rx_min=0.1)
pp.create_line_from_parameters(net,b0,b1,length_km=2,r_ohm_per_km=0.125,x_ohm_per_km=2*math.pi*60*0.30e-3,c_nf_per_km=270,max_i_ka=0.4,endtemp_degree=90)
sc.calc_sc(net,case="max",ip=True,topology="radial")
print(net.res_bus_sc)
sc.calc_sc(net,case="min",topology="radial")
print("min",net.res_bus_sc)

# ---- D1-2: LV terminals of 1000 kVA Dyn11, uk 6%, Pk 9 kW
for lvtol,cl in ((10,1.10),(6,1.05)):
    Ur=0.4; Sr=1.0; uk=0.06; ukr=0.009
    ZT=uk*Ur**2/Sr; RT=ukr*Ur**2/Sr; XT=math.sqrt(ZT**2-RT**2); xT=XT/(Ur**2/Sr)
    KT=0.95*cl/(1+0.6*xT)
    tr=13.8/0.4
    ZQt=1.1*13.8**2/400/tr**2; XQt=ZQt/math.sqrt(1.01); RQt=0.1*XQt
    Z1=complex(RQt+KT*RT, XQt+KT*XT)
    Z0=complex(KT*RT,KT*XT)
    Ik3=cl*400/(s3*abs(Z1)); Ik1=s3*cl*400/abs(2*Z1+Z0)
    k=1.02+0.98*math.exp(-3*Z1.real/Z1.imag)
    print(f"D1-2 lvtol{lvtol} ZT {ZT*1e3:.4f} mOhm RT {RT*1e3:.4f} XT {XT*1e3:.4f} xT {xT:.6f} KT {KT:.5f} ZQt {ZQt*1e3:.5f} mOhm RQt {RQt*1e3:.5f} XQt {XQt*1e3:.5f} Z1 {Z1*1e3} |Z1| {abs(Z1)*1e3:.4f} Ik3 {Ik3/1e3:.4f} kA kappa {k:.4f} ip {k*math.sqrt(2)*Ik3/1e3:.3f} Z0 {Z0*1e3} Ik1 {Ik1/1e3:.4f} kA ratio {Ik1/Ik3:.4f}")
    # without KT
    Z1n=complex(RQt+RT,XQt+XT); print("   noKT Ik3",cl*400/(s3*abs(Z1n))/1e3, "Ik1", s3*cl*400/abs(2*Z1n+complex(RT,XT))/1e3)
    net=pp.create_empty_network(f_hz=60)
    b0=pp.create_bus(net,13.8); b1=pp.create_bus(net,0.4)
    pp.create_ext_grid(net,b0,s_sc_max_mva=400,rx_max=0.1,s_sc_min_mva=320,rx_min=0.1,x0x_max=1.0,r0x0_max=0.1)
    pp.create_transformer_from_parameters(net,b0,b1,sn_mva=1.0,vn_hv_kv=13.8,vn_lv_kv=0.4,vk_percent=6,vkr_percent=0.9,pfe_kw=1.1,i0_percent=0.2,
        vector_group="Dyn",vk0_percent=6,vkr0_percent=0.9,mag0_percent=100,mag0_rx=0,si0_hv_partial=0.9,shift_degree=150)
    sc.calc_sc(net,case="max",ip=True,topology="radial",lv_tol_percent=lvtol)
    print("  pp3ph", net.res_bus_sc.loc[1].to_dict())
    sc.calc_sc(net,fault="1ph",case="max",lv_tol_percent=lvtol)
    print("  pp1ph", net.res_bus_sc.loc[1].to_dict())
