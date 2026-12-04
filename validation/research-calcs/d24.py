import math, cmath
s3=math.sqrt(3)
def iec(k,a,M,tms): return tms*k/(M**a-1)
def ieee(A,B,p,M,td): return td*(A/(M**p-1)+B)
print("D2-1 SI TMS0.1 M10", iec(0.14,0.02,10,0.1), "VI", iec(13.5,1,10,0.1), "EI", iec(80,2,10,0.1))
# D2-2 grading
If=10872.8
M2=If/600; M1=If/800
f2=0.14/(M2**0.02-1); f1=0.14/(M1**0.02-1)
t2=0.05*f2
print("M2",M2,"f2",f2,"t2(TMS0.05)",t2,"M1",M1,"f1",f1)
for cti in (0.3,0.4):
  need=t2+cti; tms=need/f1; print("CTI",cti,"t1 needed",need,"TMS1 min",tms)
tms1=0.15; t1=tms1*f1; print("TMS1 0.15 -> t1",t1,"margin",t1-t2)
# check at a lower current (fault further away) e.g. 3000 A
for I in (3000,1500):
  a=0.05*0.14/((I/600)**0.02-1); b=0.15*0.14/((I/800)**0.02-1); print("I",I,"t2",a,"t1",b,"margin",b-a)
# ABB eq 8.2.3 with E1, E2 example from PR-07 (reuse)
# D2-2b VI version
f2v=13.5/(M2-1); f1v=13.5/(M1-1); print("VI f2",f2v,"f1",f1v)
# IEEE MI contrast
print("IEEE MI TD1 M10",ieee(0.0515,0.114,0.02,10,1),"VI",ieee(19.61,0.491,2,10,1),"EI",ieee(28.2,0.1217,2,10,1))
# illustrative fuse
In_t=1000/(s3*13.8); print("1000kVA In 13.8kV",In_t,"inrush 12x",12*In_t)
# D4
P=75e3; eta=0.94; pf=0.86; U=400
In=P/(s3*U*eta*pf); Ist=7*In; Sst=s3*U*Ist
print("D4 In",In,"Ist",Ist,"Sst kVA",Sst/1e3)
Ik_c1=25.0857/1.1*1e3
Ssc=s3*U*Ik_c1; print("Ik c=1",Ik_c1,"Ssc MVA",Ssc/1e6)
for name,f in (("DOL",1),("SD",1/3),("AT65",0.65**2),("SS 3.5In",3.5/7)):
  S=Sst*f; print(name,"S kVA",S/1e3,"DPS VD%",100*S/(Ssc+S),"approx%",100*S/Ssc)
# exact impedance divider with phasors: Zsys from D1-2 lvtol10 Z1 but at c=1 basis: Z1 (ohm)
Z1=complex(1.496862568657406e-3,10.015421495513444e-3)
# note Z1 included KT and c in ZQ -> keep as system Thevenin impedance approx
Zs=U/(s3*Ik_c1)  # magnitude consistent with Ssc
Zsys=Zs*Z1/abs(Z1)
for pfst in (0.2,0.3,0.4):
  Zm=(U**2/Sst)*complex(pfst,math.sin(math.acos(pfst)))
  V=abs(Zm/(Zsys+Zm)); print("pf",pfst,"Vpcc",V,"dip%",100*(1-V))
# Kloss
Tb=2.5; sb=0.2
for s in (1,0.5,0.2,0.05,0.02):
  print("Kloss s",s,"T/Tn",Tb*2/(s/sb+sb/s))
# SEC DPS example
adj=0.65**2*5.4*2200; ssc=13.8*1726*s3; print("DPS adj",adj,"ssc",ssc,"VD",100*adj/(ssc+adj))
# D3
rho=0.018
Rph=rho*30/4; Rpe=rho*30/2.5; Ze=0.30; Zs_=Ze+Rph+Rpe; If_=230/Zs_
print("D3-1 Rph",Rph,"Rpe",Rpe,"Zs",Zs_,"If",If_,"Ut",If_*Rpe)
for t,m in (("B",5),("C",10),("D",20)): print(t,"Zsmax",0.95*230/(m*32))
print("TT Id",230/55,"Ut",230/55*50, "RAmax30mA",50/0.03,"300mA",50/0.3)
print("IT Id",3*2*math.pi*60*1e-6*230, "Ut", 10*3*2*math.pi*60*1e-6*230)
print("equal sections Ut",230*0.5, "with 0.8 conv", 0.8*230/2)
