# 27 — Round 3: canonical values, contradictions, convergence check (Tayyar / تيّار)

Date: 2026-12-04. Scope: one table of every constant, default, limit, preset and lookup table that the planned labs (phasors/AC, power & PF, three-phase, transformer, per-unit, cable drop & ampacity, IEC 60909 short circuit, IDMT/grading/fuse, earthing, motor starting) or the shared engine use; every contradiction between research files resolved; snippet-only values upgraded or given a UI marking; worked examples re-computed independently; a convergence verdict.

Inputs read: research/20, 21, 24, 26 (in full), 01, 02, 09, 12, REVIEW-phase1, AUDIT, SOURCES (targeted), `src/data/params.ts`, `src/engine/shortcircuit.ts`, `protection.ts`, `grading.ts`, `sim.ts` (fault/rating code). New sources are **[R3V-xx]** (table at the end); all other IDs are defined in research/SOURCES.md, 20 (AC-), 21 (FP-), 24 (STD-), 26 (R2D-).

**Status words** (column "St."):
- **V** verified: the number was read in a primary text or an official national adoption.
- **Vs** verified-secondary: read in a manufacturer, university or code reproduction of a paywalled standard.
- **S** snippet-only: seen only in a search snippet or unauthorised copy; must carry a UI marking.
- **D** derived: computed from V/Vs inputs (formula and inputs stated).
- **A** assumption: a lab/game choice, shown as such.

**UI label** convention proposed: every displayed limit carries a short source chip, e.g. "SEC Distribution Code 2026", "IEC 60909-0", "SEC DPS 2004 (historic)", "typical value", "illustrative".

---

## 0. Summary

1. **The engineering content has converged.** 95 independent re-computations (63 hand/numpy, 32 pandapower 3.5.6) of research/20 and 21 examples agree to ≤ 0.1 % (most to 1e-5); none disagree (§4).
2. **One new labelling issue was found, not an error:** transformer regulation of 3.990 % (research/20 E4.2) is the IEC 60076-8 value for "U2 held at rated, rated current". A power-flow lab that holds U1 at rated and draws rated current shows U20/U2 − 1 = **4.161 %** (or (U20 − U2)/U20 = 3.994 %). The lab must state which reference it uses (§4.2, C-17).
3. **Second new finding:** behind a SEC 1500 kVA, uk 6 % unit the LV-terminal I″k3 is **≈ 37 kA**, above the Distribution Code 2026 Table 12 design level of 30 kA for ≥ 500 kVA LV connections. Not a contradiction (Table 12 is at the customer connection point, by load size), but a lab that shows both numbers side by side must explain it (C-18).
4. **No game-engine number is wrong.** Three small `params.ts` changes are recommended (labels/sources, plus one optional 278 → 285 A value; §3.3). The game's fault, protection and voltage behaviour does not change measurably.
5. **Still snippet-only after targeted search** (§2): IEC 60909-0 Table 1 text itself (cmin 0.90 for +10 %), IEEE C37.112-**2018** constants (now Vs via GE 845 and pandapower-independent agreement for 1996), the 2022 tariff PF 0.90 / 48.4 %, IEC 60364-5-52 Table G.52.1 numbers after 2024, gG rows < 16 A. Each has a UI marking; none changes the build.

---

## 1. Canonical values table

Columns: **id** · **value** · **unit** · **meaning** · **used by** (E = engine/game, L-xx = lab: AC phasors, PF, 3P three-phase, TR transformer, PU per-unit, CAB cable, SC short circuit, PR protection/fuse, ER earthing, MOT motor) · **source** · **St.** · **notes / UI label**.

### 1.1 System, voltages, conventions

| id | value | unit | meaning | used by | source | St. | notes / UI label |
|---|---|---|---|---|---|---|---|
| SYS.f | 60 | Hz | nominal frequency | E, all labs | KSA-03, K2-01, STD-17 PC.5.1.2.1 | V | "SEC Distribution Code 2026" |
| SYS.omega | 376.991 | rad/s | 2π·60 | all | — | D | |
| SYS.f_band | 59.9–60.1 | Hz | normal fluctuation | L-AC info card | STD-17 PC.5.1.2.1; KSA-03 | V | exceptional 57.0–62.5 Hz (STD-17) |
| SYS.seq | ABC (R-Y-B), counter-clockwise | — | phase sequence | L-AC, L-3P, L-TR | KSA-03 via 01; AC-03 | V | ACB toggle for teaching |
| SYS.conv | RMS phasors, cosine reference, passive sign, Q > 0 inductive, PF + word "lagging/leading" | — | conventions K1–K12 | all labs | AC-11, AC-12 | V | badge "RMS · cos-ref · ABC" |
| SYS.a | 1∠120° | — | Fortescue operator | L-3P, SC | F-10 | V | |
| V.MV_n | 13.8 | kV | MV nominal | E, L-PU, L-SC | KSA-01/02, STD-17 Table 3 | V | |
| V.MV_band | 13.1–14.5 | kV | service band (±5 %), all points incl. connection point | E (`serviceBandKV`), L-CAB | STD-17 PC.5.1.3.1/3, KSA-02 | V | supersedes DPS 2004 utilisation 12.8 kV (C-12) |
| V.MV_IEC | 13.8 kV = IEC 60038 Series II; Um 14.52 kV; "should not be used for new public systems" | — | IEC status | L-3P info | AC-01 | V | SEC equipment rated 17.5 kV (KSA-08) is the IEC 62271 rated-voltage step, not a contradiction |
| V.LV_n | 400/230 | V | LV nominal (new standard) | E (LV), all LV labs | STD-17 Table 3; AC-01 | V | |
| V.LV_band | 380/218.5 – 420/241.5 | V | ±5 % | L-CAB, L-SC (c choice) | STD-17 PC.5.1.3.3 | V | |
| V.LV_legacy | 220/127 (209/120–231/134); 380/220 non-standard (360/209–400/231) | V | legacy systems | info only | STD-17 Tables 3/4 | V | conversion per CoM 782 (1446H) |
| V.IEC_A1 | 207/360 – 253/440 (supply), 198/344 (utilisation) | V | IEC 60038 Annex A, 60 Hz 230/400 | L-3P aside | AC-01 | V | informative; IEC ±10 % ≠ SEC ±5 % |
| V.MV_eqp | 17.5 | kV | equipment rated voltage | E (codex text) | KSA-08 | V | |

### 1.2 Fault levels and ratings

| id | value | unit | meaning | used by | source | St. | notes / UI label |
|---|---|---|---|---|---|---|---|
| FL.MV_design | 20 | kA rms sym | design fault level 11/13.8 kV (all loads) | L-SC, L-PU, E (info) | STD-17 PC.5.2.9 Table 12; DPS 2004 (KSA-02) | V | "SEC Distribution Code 2026 – design level"; = 478.0 MVA [D] |
| FL.duration | 1 | s | preferred rated short-circuit duration | L-SC | STD-17 PC.5.2.9 | V | |
| FL.MV_eqp | 21 kA 1 s | kA, s | RMU switchgear rating (ring switch, CB, internal arc) | E (`equipmentIk`, rating check), codex | KSA-07, KSA-08, R15-01 | V | "SEC RMU spec 32-SDMS-01" = 501.9 MVA [D]; ≠ FL.MV_design (C-01) |
| FL.MV_make | 54.6 (Rev.03) / 50 (2008) | kA peak | making current | info | R15-01/02 | V | |
| FL.LV_400 | 20 (≤ 500 kVA load) / 30 (≥ 500 kVA) | kA | design level at 400/230 V connections | L-SC | STD-17 Table 12 | V | see C-18 |
| FL.LV_220 | 21 (≤ 152 kVA) / 45 (≥ 152 kVA) | kA | design level 220/127 V | info | STD-17 Table 12 | V | |
| FL.33_69 | 16 (33/34.5 kV), 31.5 (69 kV) | kA | design levels | info | STD-17 Table 12 | V | |
| FL.IEC_default | 500 | MVA | system S″k default when purchaser silent, Um 7.2–24 kV | L-TR, L-PU | AC-02 Table 2 | V | 20.92 kA at 13.8 kV [D] |
| FL.src_game | 450 | MVA | game grid-station infeed | E (`SOURCE.skMVA`) | KSA-31 (snippet), KSA-02 | D | 18.83 kA [D, r3_examples]; below 20 kA design level ✓ |
| FL.src_lab_default | 478 (= 20 kA) | MVA | lab default infeed for 13.8 kV | L-SC, L-PU, L-MOT | FL.MV_design | D | "SEC design level"; research/21 examples use 400 MVA (illustrative) |
| FL.trafo_withstand | 20× (500 kVA), 17× (1000/1500 kVA) full-load, 2 s | — | transformer SC withstand | L-TR info | T12-j | V | |

### 1.3 Short circuit (IEC 60909-0)

| id | value | unit | meaning | used by | source | St. | notes / UI label |
|---|---|---|---|---|---|---|---|
| SC.c_max_MV | 1.10 | — | voltage factor, max, > 1 kV | E (`shortcircuit.ts` default, `grading.ts`), L-SC | FP-01 (1988, V), STD-04/05/06 (2016/2026) | V | all editions agree |
| SC.c_min_MV | 1.00 | — | voltage factor, min, > 1 kV | E, L-SC | same | V | |
| SC.c_max_LV | **1.05** | — | LV max, "+6 %" row (SEC ±5 %) | L-SC, L-PU, L-ER | STD-04/05/06/07 + STD-17 PC.5.1.3.3 | Vs | default; "IEC 60909-0 (SEC ±5 % → +6 % row)" (C-04) |
| SC.c_min_LV | **0.95** | — | LV min, "+6 %" row | L-SC, L-ER | same | Vs | default |
| SC.c_LV_alt | 1.10 / 0.90 | — | LV "+10 %" row, 2016/2026 | L-SC toggle | STD-04/05/06, pandapower code | Vs | label "IEC 60909-0:2016/2026, ±10 % systems" (C-05) |
| SC.c_1988 | LV 230/400 V: 1.00 / 0.95; other LV 1.05 / 1.00 | — | IEC 909:1988 table | history aside only | FP-01 | V | "IEC 909:1988 (historic)" |
| SC.ZQ | ZQ = c·UnQ²/S″kQ ; referred by /tr² | Ω | grid infeed | E, L-SC, L-PU | FP-01 §8.3.2.1 | V | |
| SC.RQ_XQ | 0.1 ; XQ = ZQ/√1.01 (= 0.995·ZQ) | — | default infeed R/X | L-SC | FP-01 | V | game uses 0.07 (A, `SOURCE.rx`) – both acceptable |
| SC.KT | KT = 0.95·cmax/(1 + 0.6·xT), cmax of LV side | — | network-transformer correction | L-SC (LV faults) | N-06, FP-02, STD-05 | Vs | max case only (STD-05, FP-02); applied to Z1, Z2, Z0T, never to 3ZN (Vs) |
| SC.KT_values | 0.9689 (500 kVA), 0.9632 (1000/1500) at cmax 1.05; 1.0151 / 1.0091 at 1.10 | — | preset KT | L-SC | r3_examples | D | |
| SC.kappa | κ = 1.02 + 0.98·e^(−3R/X) | — | peak factor, single-fed/radial | E, L-SC | FP-01 §9.1.1.2; STD-05 (Formula 60) | V | 1.02 ≤ κ < 2 |
| SC.kappa_B | 1.15·κb, caps 1.8 (LV) / 2.0 (HV) | — | meshed, method B | L-SC (rings) | STD-08 (1988 V) | V | R/X < 0.3 exemption **off** (memory only) |
| SC.kappa_C_fc | 24 | Hz | method C equivalent frequency at 60 Hz | L-SC (rings) | FP-01, STD-08, FP-02 | V | 20 Hz at 50 Hz |
| SC.Ith | Ith = I″k·√(m+n), n = 1, m = [e^(4fTk·ln(κ−1)) − 1]/[2fTk·ln(κ−1)] with **f = 60** | — | thermal equivalent current | L-SC, L-CAB | STD-07 (formula), STD-01/02 (Annex B/A location) | Vs | pandapower hard-codes f = 50 – do not use as golden |
| SC.alpha_min | 0.004 | 1/K | R(θe) = [1 + 0.004(θe − 20)]·R20, min case | E (via `rOp`), L-SC | N-13, FP-02 | Vs | |
| SC.theta_e | 90 | °C | conductor end temperature in min case | L-SC | N-13 (case study) | A | label "assumption (XLPE operating temp.)" |
| SC.Sk_min | ≥ 10 % below S″k,max; lab default 0.8·S″k,max | — | min-case infeed | L-SC | N-13 (SC-07) | Vs / A | engine gap: uses same S″k (R-1) |
| SC.Z0T | Z0T = ZT (Dyn, LV side); delta blocks Z0 from MV | — | zero sequence | E, L-SC | Z-01, Z-04, FP-02 | V | |
| SC.far | Ib = Ik = I″k | — | far-from-generator | E, L-SC | FP-01 eq.15/25 | V | |
| SC.neglect_R | Rk < 0.3·Xk may be neglected for I″k (keep R for κ) | — | — | L-SC note | FP-01 | V | |

### 1.4 Transformer presets (13.8/0.4 kV Dyn11, SEC)

| id | value | unit | meaning | used by | source | St. | notes / UI label |
|---|---|---|---|---|---|---|---|
| TR.kVA | 300 / 500 / 1000 / 1500 | kVA | SEC ratings | E (500/1000/1500), L-TR | T12-01, KSA-02 | V | |
| TR.uk | 4 / 5 / 6 / 6 | % | short-circuit impedance | E `TRAFOS`, L-TR, L-SC | T12-h | V | "SEC 51-SDMS-04" |
| TR.P0_max | 0.52 / 0.75 / 1.10 / 1.70 | kW | max no-load loss | E, L-TR | T12-c | V | SEC maxima, not typical; label "SEC max" |
| TR.Pk_max | 3.2 / 4.7 / 9.0 / 14.0 | kW at 75 °C | max load loss | E, L-TR, L-SC (uRr) | T12-c, AC-03 §10.1 | V | ur = 0.94 / 0.90 / 0.93 % ⇒ X/R 5.22 / 6.59 / 6.35 [D] |
| TR.I0 | 1.0 / 0.7 / 0.6 | % | no-load current (oil, 500 / 1000 / **1600**) | L-TR | R2D-02 (CNC S11) | V | "typical (manufacturer catalogue)"; slider 0.3–1.0 %; 1500 kVA uses the 1600 kVA row |
| TR.Tier2 | P0/Pk 459/3900 (500), 693/7600 (1000), 855/9500 (1250), 1080/11000 printed "180" (1600) | W | EU Tier 2 comparison | L-TR (optional) | AC-16, R2D-01/05 | V / D | 1600 kVA P0 typo-corrected [D] |
| TR.uk_IEC_min | 4.0 (≤ 630) / 5.0 (631–1250) / 6.0 (1251–2500) | % | IEC 60076-5 minimum | L-TR info | AC-02 | V | SEC ≥ IEC in every row |
| TR.vector | Dyn11; LV **leads** HV by +30° (ABC) | — | vector group | E (topology), L-TR, L-3P | T12-g; AC-03 ("LV lags 330°"); pandapower shift 330 → +30° (r3_pandapower) | V | ACB supply flips to −30° [D] |
| TR.taps | ±2.5 / ±5 | % | off-load taps | L-TR | T12-f | V | |
| TR.tol | uk ±10 %; losses +10 % total, +15 % each; I0 +30 % | — | IEC tolerances | L-TR info | AC-03 Table 1 | V | |
| TR.Tref | oil 75 °C; cast resin 120 °C | °C | loss reference temperature | L-TR | AC-03 §10.1, R2D-03/04 | V | never mix in one chart |
| TR.inrush | 12·In for 0.1 s | — | fuse-selection inrush point | L-PR | PR-08 | Vs | 1000 kVA: 41.84 A → 502 A/0.1 s [D] |
| TR.capitalisation | 11 000 SAR/kW (no-load), 4 000 SAR/kW (load) | SAR/kW | loss capitalisation | L-TR (optional) | T12-l (2010) | V | "SEC 2010" |
| TR.VR_formula | VR = |1 + A + jB| − 1; A = k(ur cosφ + ux sinφ), B = k(ux cosφ − ur sinφ) | — | regulation (IEC 60076-8 eq. 69) | L-TR | AC-04 | V | golden 4.8 % / 5.0 % (§4.2) |
| TR.eta_max | k* = √(P0/Pk) | — | max-efficiency load | L-TR | — | D | |

### 1.5 Per-unit

| id | value | unit | meaning | used by | source | St. | notes |
|---|---|---|---|---|---|---|---|
| PU.Sbase | 1 (lab), 100 (change-of-base exercise) | MVA | base | L-PU | AC-12 | A | |
| PU.formulas | Ibase = S/(√3·V); Zbase = V²/S; z_new = z_old·(Sn/So)·(Vo/Vn)² ; zQ = c·Sbase/S″kQ | — | — | L-PU, L-SC | AC-12, AC-14, N-05 | V | |
| PU.c_lab | 1.0 | — | c used in the pu exercise | L-PU | — | A | label "c = 1 for clean arithmetic"; show c knob |

### 1.6 Power factor and compensation

| id | value | unit | meaning | used by | source | St. | notes / UI label |
|---|---|---|---|---|---|---|---|
| PF.req | **≥ 0.95 lagging**, 15-min average; no leading PF unless agreed | — | MV customers (LV only if DSP requires) | L-PF rule card, target default | STD-17 PC.5.2.5 | V | "SEC Distribution Code 2026" (C-02) |
| PF.DPS2004 | ≥ 0.85 lagging, never leading | — | historic | L-PF timeline | AC-10 §1.7 | V | "SEC DPS 2004 (historic)" |
| PF.GridCode | 0.85 → 0.90 (+5 yr) → 0.95 (+10 yr) from 21-10-1433 H | — | distribution entities > 1 MVA | L-PF timeline | K2-01 | V | "Saudi Grid Code 2021" |
| PF.tariff | 0.90; 5 halala/kvarh above 48.4 % of kWh | — | billing threshold > 1 MVA ind./gov./com. | L-PF (optional) | AC-18 | **S** | tan(acos 0.90) = 0.4843 [D] consistent; "Tariff schedule 2022 – unverified"; or drop (§2) |
| PF.game_load | 0.85 | — | aggregated substation load PF | E (`SUBSTATION_LOAD.powerFactor`) | KSA-02 (DPS voltage-drop basis) | V | a planning basis, not a compliance claim (C-02) |
| PF.Qc | Qc = P(tanφ1 − tanφ2); C_star = Q/(ωU²); C_delta = Q/(3ωU²) | — | — | L-PF | AC-06 | V | |
| PF.Ur_cap | bank rated U_r (e.g. 415/440 V) → Q = Qr(U/Ur)² | — | — | L-PF | — | D | 440 V bank at 400 V: 82.6 % |
| PF.typical | motor FL 0.7–0.85; motor NL 0.15; trafo NL 0.1–0.15; drives 0.95–0.97 | — | typical PF | L-PF | AC-06 Table 1 | Vs | "typical value" |
| PF.true | PF = DPF/√(1 + THDi²) | — | true vs displacement | L-PF | AC-19 (S), derivation | D | |
| PF.detune | 7 % → 3.78th (227 Hz at 60 Hz); 5.67 % → 4.2nd (252 Hz); 14 % → 2.67th (160 Hz) | — | detuned banks | L-PF (optional) | R2D-13 | Vs / D | do not copy 50 Hz figures |
| PF.hr | h_r = √(S_sc/Q_c) | — | parallel resonance order | L-PF (optional) | — | D | |
| PF.cap_discharge | < 75 V in 3 min; losses < 0.5 W/kvar | — | capacitor facts | L-PF info | AC-06 citing IEC 60831-1 | Vs | |

### 1.7 Cables: resistance, reactance, ampacity

| id | value | unit | meaning | used by | source | St. | notes / UI label |
|---|---|---|---|---|---|---|---|
| CAB.R20 | IEC 60228 class 2 table, 16–400 mm² (Cu 1.15 … 0.0470; Al 1.91 … 0.0778) | Ω/km | max DC R at 20 °C | L-CAB, L-SC | AC-09 (Vs), R2D-15/16 SCC (V spot values) | Vs | research/20 §C6.1 table |
| CAB.alpha20 | Cu 0.00393; Al 0.00403 | 1/K | temperature coefficient | L-CAB | AC-09 (IEC 60228 Annex B) | Vs | ≠ SC.alpha_min 0.004 (different use; C-14) |
| CAB.R_AC90 | DPS "R_AC 20 °C" column = R_AC at 90 °C: 3×185 Cu 0.129; 3×300 Cu 0.0808; 3×300 Al 0.130 (SCC 0.126) | Ω/km | operating R | E (`rOp`), L-CAB | KSA-02 Table 1.9; R2D-15 | V | relabel (C-10) |
| CAB.4x95Al | R_DC20 0.320; R_AC90 0.411 | Ω/km | corrects DPS typo | L-CAB | R2D-16 | V | never show DPS "0.41 DC" (C-11) |
| CAB.X_MV | 3×300 Al 0.108; 3×185 Cu 0.116; SCC 0.10–0.11 | Ω/km at 60 Hz | MV reactance | E (`x`), L-CAB | KSA-02, R2D-15 | V | |
| CAB.X_LV | 0.08–0.15 (DPS 60 Hz); ABB 50 Hz × 1.2 | Ω/km | LV reactance | L-CAB | KSA-02, AC-06 | V / Vs | |
| CAB.X60_factor | 1.2 | — | 50 → 60 Hz reactance | L-CAB | AC-06 p.55 | Vs | |
| CAB.Iz_D1D2 | IEC 60364-5-52:2009 B.52.3/B.52.5, XLPE, 3 loaded: Cu D1 75…324 (240)…365; Cu D2 84…375…419; Al D1 59…253…286; Al D2 64…290…326 | A | tabulated ampacity (20 °C soil, 2.5 K·m/W) | L-CAB | STD-14 (Siemens SIMARIS transcription) | Vs | "IEC 60364-5-52:2009 (via Siemens)"; replaces 2001 table (C-08) |
| CAB.Iz_2001D | Cu 79…351…396; Al 61…272…308 | A | 2001 method D (ducts) | L-CAB aside | AC-06 | Vs | "IEC 60364-5-52:2001 (superseded)" |
| CAB.ref | ground 20 °C, 2.5 K·m/W, depth 0.7 m; air 30 °C | — | IEC reference conditions | L-CAB | AC-05, AC-06, STD-12 | V / Vs | |
| CAB.k1_ground | XLPE: 25 °C 0.96; 30 °C 0.93; 35 °C 0.89; 40 °C 0.85; 45 °C 0.80; 50 °C 0.76 | — | ground-temperature factor | L-CAB | AC-06 Table 10 (2001) | Vs | assumed unchanged 2009 (AMD1 lists no Annex B change); label "via ABB" |
| CAB.k_air | XLPE ref 30 °C: 40 °C 0.91; 45 °C 0.87; 50 °C 0.82; 55 °C 0.76 | — | air-temperature factor | L-CAB | AC-06 Table 4 | Vs | |
| CAB.k3_duct | 1.0 → 1.18; 1.5 → 1.10; 2.0 → 1.05; 2.5 → 1.00; 3.0 → 0.96 | — | soil resistivity, ducts (D1) | L-CAB | AC-06 Table 14 | Vs | direct-buried (D2) factors S → **do not ship**; use SEC table for direct burial |
| CAB.k2_group | 2: 0.85; 3: 0.75; 4: 0.70; 6: 0.60 | — | grouping, multicore single-way ducts, touching | L-CAB | AC-06 Table 12 | Vs | |
| CAB.SEC_Iz | LV Al 4-core: 70 → 135; 95 → 160; 120 → 200; 185 → 230; 300 → 310; 500 → 400 A. MV 13.8 kV: 3×185 Cu 290; 3×300 Cu 390; 3×300 Al 300 A | A | SEC utility ratings (35 °C ground, 2.0 K·m/W, 1.0 m, LF 0.8, direct) | E (`ampacityA` 300), L-CAB | KSA-02 Table 1.5; SCC cross-check R2D-15/16 (−2…+5 %) | V | "SEC DPS 2004 – KSA conditions" |
| CAB.SEC_factors | depth 0.8 m 1.02, 1.5 m 0.96; soil 1.2 → 1.14, 2.5 → 0.92, 3.0 → 0.86; ground 30 °C 1.04, 40 °C 0.95 | — | SEC correction factors | E (40 °C variant), L-CAB | KSA-02 Tables 1.6–1.8 | V | |
| CAB.Iz_40C_game | 278 (now) → **285 recommended** | A | 3×300 Al at 40 °C ground | E (`ampacity40C`) | now SCC-derived (R1-19); recommended DPS 0.95 × 300 | D | C-09 |
| CAB.k_adiab | Al XLPE 94; Cu XLPE 143 (90 → 250 °C) | A·√s/mm² | adiabatic constant | E (`conductorK`), L-CAB, L-SC | TH-11 via IEC 60949 constants; recomputed 94.48 / 143.08 | D | |
| CAB.screen | 7.0 kA 1 s | — | screen withstand (borrowed NKT 3×240/50) | E | D3-19 | A | label "borrowed datasheet value" |

### 1.8 Voltage-drop limits and formulas

| id | value | unit | meaning | used by | source | St. | notes / UI label |
|---|---|---|---|---|---|---|---|
| VD.SEC_supply | ±5 % | — | supply voltage at all points incl. connection point | L-CAB | STD-17 PC.5.1.3.3 | V | "SEC Distribution Code 2026" |
| VD.SBC401 | ≤ 4 % origin → equipment (recommended) | — | installation | L-CAB | STD-11 §52-5 | V | "SBC 401:2007" |
| VD.IEC_G | 3 % lighting / 5 % other (public LV supply); 6 % / 8 % (own MV/LV substation) | — | IEC 60364-5-52 Annex G (informative) | L-CAB | STD-13 (Schneider EIG 2009 Fig. G25) | Vs | "typical values (IEC 60364-5-52 Annex G, informative)" |
| VD.IEC60204 | 5 % | — | machines | L-CAB info | AC-06 p.54 | Vs | |
| VD.DPS_alloc | regulator 1.0 + primary 1.5 + transformer 2.5 + secondary 3.5 + service 1.5 = 10 %; customer 2.5 % | — | SEC planning allocation | E (`mvPlanningVdPct` 1.5), L-CAB | KSA-02 Table 1.3 / §1.10.1 | V | "SEC DPS 2004 planning practice" |
| VD.formula | ΔU = k·I·L(r cosφ + x sinφ), k = √3 (3-ph) / 2 (1-ph); SEC %VD = kVA(R cosφ + X sinφ)L/(10 kV²) | — | approximate drop | L-CAB | AC-06, AC-10 §2.4.2 | V | exact phasor shown alongside |
| VD.K_LV_open | DPS LV K constants imply R ≈ 0.11 Ω/km for 4×300 Al (≈ 45 °C) | — | unexplained | — | R2D-16 analysis | D | do **not** use DPS LV K table; compute from R, X |

### 1.9 Protection: IDMT, grading, devices

| id | value | unit | meaning | used by | source | St. | notes / UI label |
|---|---|---|---|---|---|---|---|
| PR.IEC_SI | k 0.14, α 0.02 | — | IEC 60255-151 standard inverse | E `CURVES`, L-PR | PR-01/02/05/07; pandapower OCRelay [R3V-02] | Vs | engine = pandapower = vendors |
| PR.IEC_VI | 13.5, 1 | — | very inverse | E, L-PR | same | Vs | |
| PR.IEC_EI | 80, 2 | — | extremely inverse | E, L-PR | same | Vs | |
| PR.IEC_LTI | 120, 1 | — | long-time inverse | E, L-PR | same | Vs | |
| PR.IEEE_MI | A 0.0515, B 0.1140, p 0.02, tr 4.85 | — | IEEE moderately inverse | E, L-PR | PR-01/02/03/05; GE 845 Table 4-38 [R3V-01] | Vs | "IEEE C37.112 (1996 constants; 2018 edition reported unchanged)" |
| PR.IEEE_VI | 19.61, 0.491, 2, 21.6 | — | very inverse | E, L-PR | same | Vs | |
| PR.IEEE_EI | 28.2, 0.1217, 2, 29.1 | — | extremely inverse | E, L-PR | same | Vs | |
| PR.M_cap | 20 | ×Is | constant time above | E `M_CAP`, L-PR | PR-05 | Vs | "vendor convention" |
| PR.start | 1.1·Is (guaranteed operation) | — | curve drawn from | L-PR | PR-05 | Vs | 1.3·Is = BS 142 history (C-15) |
| PR.CTI | 0.30 default; slider 0.20–0.40; 0.25 digital-digital; 0.2 static upstream | s | grading margin | E (`grading.ts`), L-PR | PR-22, PR-23 | Vs | "typical" |
| PR.CTI_parts | breaker 0.08 + overtravel 0.10 + safety 0.12–0.22 | s | margin build-up | L-PR | PR-22/23 | Vs | |
| PR.DT_margin | 2tE + tR + tCB + tM = 150 ms (ABB) | s | numerical DT margin | L-PR aside | PR-07 | Vs | |
| PR.highset | Ics ≥ 1.2·(1 + kDC/100)·Ik,max at next relay | — | instantaneous selectivity | L-PR | PR-07 eq. 8.2.4 | Vs | |
| PR.grade_at | maximum through-fault current at downstream relay | — | rule | L-PR | PR-23; re-proved numerically (§4.5) | V / D | |
| PR.harm2 | 15–20 % | — | 2nd-harmonic inrush block | L-PR info | PR-27/28 | S | "typical setting"; optional |
| PR.RCD | 0.3 s at IΔn, 0.15 s at 2IΔn, 0.04 s at 5IΔn | s | RCD max trip times | L-ER | PQ-43 (IEC 61008-1) | Vs | |
| PR.MCB | B 3–5·In, C 5–10·In, D 10–20·In (use upper bound) | — | instantaneous bands | L-ER | PQ-44, K2-19 | Vs | |
| PR.game | phase 400 A / earth 150 A, IEC SI, TMS 0.1; breaker 0.06 s | A, s | game relay settings | E | params.ts | A | unchanged |

### 1.10 Fuses

| id | value | unit | meaning | used by | source | St. | notes / UI label |
|---|---|---|---|---|---|---|---|
| FU.gG_conv | Inf 1.25·In; If 1.6·In; t_conv 1 h (≤ 63 A), 2 h (≤ 160 A), 3 h (≤ 400 A), 4 h (> 400 A) | — | gG conventional currents/times (In ≥ 16 A) | L-PR | STD-21 (IEC 269-1:1986 via IS 13703-1), STD-22 | V | "IEC 60269-1" |
| FU.gG_gates | Table III 16–1250 A (Imin10s, Imax5s, Imin0.1s, Imax0.1s), e.g. 63 A: 160 / 320 / 450 / 820 | A | gate points | L-PR | STD-21, spot-checked STD-22 | V | research/24 §8.1 table |
| FU.gG_lt16 | (memory 1.5/2.1, 1.5/1.9 In) | — | In < 16 A | — | none | — | **disabled** |
| FU.MV_model | t_m = K/((I/Imin)² − 1) + arc 0.01 s | — | generic MV fuse | L-PR | research/21 §D2.3 [D] | A | "illustrative generic fuse – not a product curve" |
| FU.MV_backup | no clearing between min melt and I3 ≈ 3·In; striker → LBS | — | back-up fuse behaviour | L-PR | PR-08/09 | Vs | |
| FU.MV_select | no melt at 12·In_T for 0.1 s; 150 % overload; 1000 kVA/15 kV → 63 A | — | selection rules | L-PR | PR-08 | Vs | |

### 1.11 Earthing and indirect contact

| id | value | unit | meaning | used by | source | St. | notes / UI label |
|---|---|---|---|---|---|---|---|
| ER.T41_1 | TN a.c.: 0.8 / 0.4 / 0.2 / 0.1 s; TT a.c.: 0.3 / 0.2 / 0.07 / 0.04 s for U0 50–120 / 120–230 / 230–400 / > 400 V; TN d.c. 120–230 V = 1 s (AMD1:2017) | s | max disconnection, final circuits | L-ER | STD-09, STD-10 | V | "IEC 60364-4-41:2005+AMD1:2017 Table 41.1" |
| ER.scope | ≤ 63 A with sockets / ≤ 32 A fixed (IEC 2017); SBC 401: ≤ 32 A | — | Table 41.1 scope | L-ER | STD-10, K2-19 | V | |
| ER.dist | TN 5 s; TT 1 s | s | distribution circuits | L-ER | STD-09 411.3.2.3/4 | V | |
| ER.UL | 50 V a.c. (25 V special locations); 120 V d.c. | V | conventional touch-voltage limit | L-ER | FP-03, K2-19 | V | |
| ER.TN | Zs·Ia ≤ U0; design Zs ≤ 0.95·U0/Ia | — | TN condition | L-ER | STD-09 411.4.4; FP-05 (Cmin 0.95, BS 7671) | V / Vs | |
| ER.TT | RA·IΔn ≤ 50 V | — | TT condition | L-ER | STD-09 411.5.3 | V | RA,max 1666.7 Ω at 30 mA [D] |
| ER.IT1 | RA·Id ≤ 50 V; IMD required | — | IT first fault | L-ER | STD-10 411.6.2 | V | |
| ER.IT2 | Zs ≤ √3·U0/(2Ia) (no N); Z′s ≤ U0/(2Ia) (N distributed); 230/400 V: 0.4 / 0.8 s | — | IT second fault | L-ER | STD-11 (SBC 401:2007), FP-03 | V (old ed.) | label "SBC 401:2007 / pre-2005 IEC" |
| ER.PEN | RB/RE ≤ 50/(U0 − 50) | — | PEN example supply condition | L-ER (broken PEN) | STD-09 411.4.1 note | V | |
| ER.SBC_127 | 127 V → 0.8 s; 220 V → 0.4 s | s | SBC 401:2007 Table 41-1 | L-ER (legacy) | STD-11 | V | C-13 |
| ER.R_targets | system, substation, arrester ≤ 5 Ω; LV panel/pillar ≤ 10 Ω; overhead MV/LV pole ≤ 20 Ω | Ω | earthing resistance targets | L-ER | STD-17 Table 11; STD-18; KSA-05 | V | |
| ER.default | TN-C-S (multiple-earthed neutral; customer earth short-linked to N in meter box) | — | Saudi public LV arrangement | L-ER | STD-17 CC.6.7.2; STD-18 §8.3 | V (arrangement); name inferred | "TN-C-S (SDCS-03 Part I §8.3, Distribution Code CC.6.7.2)" |
| ER.rho_Cu | 0.018 | Ω·mm²/m | Cu resistivity at 20 °C for illustrative loops | L-ER | SC-01 (CT158) | Vs | |
| ER.IEC60479 | zones AC-1…AC-4 (picture only) | — | body-current effects | L-ER | FP-03 | Vs | no numeric risk |

### 1.12 Motor starting and voltage changes

| id | value | unit | meaning | used by | source | St. | notes / UI label |
|---|---|---|---|---|---|---|---|
| MOT.presets | ABB M3BP 1500 r/min, 400 V 50 Hz: 37 kW (68 A, Is/In 6.6, Ts/Tn 2.4, Tb 2.5, cos 0.84); 55 kW (98, 7.5, 2.3, 2.8, 0.86); **75 kW (135, 6.9, 2.5, 2.8, 0.85, η 94.9 %)**; 90 kW (159, 7.2, 2.5, 2.7, 0.86); 110 kW (193, 7.2, 2.0, 2.5, 0.86) | — | catalogue rows | L-MOT | R2D-12 | V | 50 Hz catalogue on a 60 Hz lab – label "catalogue values (50 Hz)" |
| MOT.dcage75 | R1 0.0126, X1 0.0558, Xm 1.998, Ro 0.0806, Xo 0.0524, Ri 0.0104, Xi 0.1288 | pu (Zb = U²/P) | fitted double cage, 75 kW | L-MOT | R2D-12 fit (a2-fit2.py) | D | "model fitted to catalogue data"; LR pf 0.40, sb 0.064 |
| MOT.IEC_N | Table 1 (4-pole, 63–100 kW): Tl 1.1, Tu 0.8, Tb 1.8; Table 2 Sl/PN: 12 / 11 / 10 / 9 (6.3–25 / 25–63 / 63–630 / 630–1600 kW); NE/HE +2 | — | IEC 60034-12:2016 design N | L-MOT checks | R2D-07 | V | Ed. 4 (2024) values not read |
| MOT.IEC_1p3 | torque ≥ 1.3 × quadratic load curve ("with regard to an undervoltage of 10 %") | — | design rule | L-MOT fact | R2D-07 §6.1 | V | |
| MOT.NEMA_B | 1800 r/min LRT % FLT: 50–75 hp 140; 100 hp 125; 125–150 hp 110; 200 hp 100; LR current 230 V: 100 hp 1450 A | — | NEMA MG 1 design B | L-MOT aside | R2D-08 | V | |
| MOT.code | NEMA code letters A 0–3.15 … L 10.0–11.2 kVA/hp | kVA/hp | locked-rotor code | L-MOT | FP-09 | V | |
| MOT.pf_start | TDEC: 10 hp 0.54 … 50 hp 0.38, 100 hp 0.32, 200 hp 0.25; conservative 0.2 (IEEE 399) | — | starting PF | L-MOT slider 0.15–0.55 | R2D-09, R2D-11 | V / Vs | replaces "NOT FOUND" (C-16) |
| MOT.DOL | 6–8·In typical (up to 14·In); peak up to 2.8 × LRC | — | starting current | L-MOT | FP-08, FP-09 | V | |
| MOT.starters | Y-Δ: line I and torque ×1/3 (≈ 25 % practical torque); autotransformer tap k: line I, torque × k² (SEC taps 50/65/80 %); soft-start I ∝ V, T ∝ V², limit 3–5·Ie | — | starter effects | L-MOT | FP-08, KSA-02 §4.5 | V | |
| MOT.SEC_default | starting kVA = 6 × hp if unknown | — | DPS rule | L-MOT | KSA-02 §4.5.5 | V | historic DPS |
| MOT.dip | VD % = 100·S_st/(S_sc + S_st) | — | SEC divider | L-MOT | KSA-02 §4.5 | V | exact phasor shown too |
| RVC.MV | 5 % (n ≤ 4/day); 4 % (n ≤ 2/h and > 4/day); 3 % (2 < n ≤ 10/h) | — | MV rapid voltage change | L-MOT verdict | STD-17 PC.5.1.7 Table 10 | V | "SEC Distribution Code 2026" (C-03) |
| RVC.LV | 3.3–6 % per IEC 61000-3-3 | — | LV users | L-MOT verdict | STD-17 PC.5.1.7 | V | |
| RVC.DPS | ≤ 7 %, ≤ 3/day | — | historic DPS | L-MOT aside | K2-04 §1.8.1 | V | "SEC DPS 2004 (historic)" |
| IEC3-3 | dc ≤ 3.3 %; dmax 4 / 6 / 7 % (conditions); d(t) > 3.3 % ≤ 500 ms; Pst 1.0; Plt 0.65 | — | equipment ≤ 16 A, 50 Hz scope | L-MOT aside | FP-07 (1994+A2), STD-15/16 | V (old ed.) | "IEC 61000-3-3 (limits as in 1994+A2; Ed. 3 unchanged per foreword)" |
| FLK.DC | MV Pst 0.9 / Plt 0.7; LV Pst 1.0 / Plt 0.8 | — | network flicker limits | L-MOT info | STD-17 Table 9 | V | |
| PQ.unbal | MV 1 %; LV 2 % | — | NPS unbalance | L-3P rule card | STD-17 PC.5.1.5 | V | (C-06) |
| PQ.THD | ≤ 1 kV 5 %; 11/13.8 kV 4.5 %; 33–69 kV 3.7 % | — | THD planning levels | L-PF info | STD-17 Table 5 | V | (C-07) |

---

## 2. Contradictions and their resolution

| # | Topic | Values in conflict (file) | Resolution for the app | Why | UI label |
|---|---|---|---|---|---|
| C-01 | 13.8 kV fault level | 21 kA (01, 15, params `equipmentIk`, i18n) vs 20 kA (01 planning, 24, Distribution Code 2026) | **Both, as different quantities.** 20 kA = design fault level the network is planned to (STD-17 Table 12). 21 kA 1 s = RMU equipment rating (KSA-08). Equipment rating ≥ design level, as it should be. | Two sources each verified; they answer different questions | "Design level 20 kA (SEC Distribution Code 2026)" and "Switchgear rating 21 kA 1 s (SEC RMU spec)" |
| C-02 | Power-factor requirement | 0.85 (DPS 2004, 20 §C2.4, params load PF) / 0.90 (Grid Code step, tariff 2022 snippet) / 0.95 (Grid Code final step, Distribution Code 2026) | **Rule card: ≥ 0.95 lagging, 15-min average, MV customers; no leading.** Timeline aside: 0.85 (2004) → 0.90 → 0.95. Tariff 0.90 shown only as "billing threshold, unverified" or omitted. Game load PF stays 0.85 (planning basis for aggregated mixed load, not a compliance statement). | Newest verified official text wins; tariff is a different instrument and still snippet | "SEC Distribution Code 2026" |
| C-03 | Motor-start dip limit | 7 %, ≤ 3/day (DPS 2004, 21 §D4.2) vs RVC 5/4/3 % by frequency (Code 2026) | **Use 2026 Table 10** for MV verdicts; LV 3.3–6 %. DPS 7 % only as history. research/21 D4-2 DOL dip 3.95 % passes 4 %/5 % bands at ≤ 2/h | Code supersedes DPS | "SEC Distribution Code 2026 PC.5.1.7" |
| C-04 | LV cmax default | 1.10 (21 §D1.1, conservative) vs 1.05 (24) | **1.05 / 0.95** (SEC ±5 % maps to IEC "+6 %" row). Effect on D1-2: I″k3 25.086 → 25.034 kA (−0.21 %) because KT contains cmax and nearly cancels it | Saudi tolerance now verified | "IEC 60909-0, +6 % row (SEC ±5 %)" + toggle |
| C-05 | LV cmin for +10 % | 0.95 (SC-05/07, pandapower paper, 21) vs 0.90 (DIgSILENT 2026, AES 2026, Electrisim, pandapower code) | **0.90** in the +10 % toggle; irrelevant to the SEC default (0.95) | Four 2016/2026-citing sources vs sources that likely copy 2001; IEC TR 60909-1:2002 sample read this round confirms only that values sit in "Table 1 of IEC 60909-0" [R3V-03] | toggle text "±10 % systems: 1.10 / 0.90 (IEC 60909-0:2016/2026)" |
| C-06 | Unbalance limit | 2 % (DPS 2004, 20 §C3.3) vs 1 % MV / 2 % LV (SERA draft, Code 2026) | **MV 1 %, LV 2 %** | Code 2026 verified | "SEC Distribution Code 2026" |
| C-07 | THD at 13.8 kV | 4.0 % (DPS 2004, SERA draft, 09) vs 4.5 % (Code 2026 Table 5); 1.5 % (Grid Code, transmission only) | **4.5 %** | newest verified | "SEC Distribution Code 2026" |
| C-08 | Cable ampacity table | 2001 method D (ducts) via ABB (20 Table A) vs 2009 D1/D2 via Siemens (24) | **2009 D1 (ducts) and D2 (direct)** for the IEC route; 2001 shown only as "standards evolve" aside (D1 ≈ −8 % vs 2001 D). For Saudi direct burial show **SEC DPS Table 1.5** (310 A for 4×300 Al) beside IEC D1×k1×k3 = 286 × 0.89 × 1.05 = 267 A [D] | 2009 is current (AMD1:2024 lists no Annex B change) | "IEC 60364-5-52:2009 (via Siemens)" / "SEC DPS 2004 – KSA conditions" |
| C-09 | 3×300 Al rating at 40 °C | 278 A (params, SCC factors, R1-19) vs 285 A (= 300 × DPS Table 1.8 factor 0.95) | **285 A** recommended (pair base and factor from the same document, research/20 rule) | consistency rule | "SEC DPS 2004 Table 1.8" |
| C-10 | DPS "R_AC 20 °C" column | 20 °C (DPS header) vs 90 °C AC (R1-04 inference) | **R_AC at 90 °C** — now matched exactly to SCC (0.129 = 0.129 for 185 Cu) | R2D-15 | "R at 90 °C (DPS column, header misprinted)" |
| C-11 | 4×95 Al resistance | 0.41 (DPS R_DC) vs 0.320 (IEC 60228) | 0.320 DC 20 °C / 0.411 AC 90 °C | R2D-16 | never show 0.41 as DC |
| C-12 | MV lower voltage | 12.8 kV utilisation (DPS 2004 −7.5 %) vs 13.1 kV (±5 % at all points, Code 2026) | **13.1 kV** (game already uses it) | Code 2026 | "SEC Distribution Code 2026" |
| C-13 | Disconnection time at U0 = 127 V | 0.8 s (SBC 401:2007, "based on SASO 182") vs 0.4 s (IEC 2005 band 120–230 V) | Lab default U0 = 230 V → 0.4 s in both; 127 V legacy shows **both** with labels | SBC 2018 table unreadable | "SBC 401:2007" / "IEC 60364-4-41" |
| C-14 | Temperature coefficient | 0.00393/0.00403 (IEC 60228, research/20) vs 0.004 (IEC 60909 min case) | **Both, per use**: drop/losses use material α20; IEC 60909 min case uses 0.004 (normative simplification) | different contexts | formula tooltip names the standard |
| C-15 | IDMT start of curve | 1.1·Is (vendor/IEC 60255-151) vs 1.3·Is (ABB handbook, BS 142) | **1.1·Is** | current standard practice | "IEC 60255-151" |
| C-16 | Starting PF | "0.2–0.4, NOT FOUND" (21) vs TDEC table 0.54…0.25 and IEEE 399 0.2 (26) | slider 0.15–0.55, default from TDEC by size (75 kW ≈ 0.32); 0.2 "conservative study value"; double-cage fit 0.40 consistent | sourced now | "TDEC/NRECA guide 2025" |
| C-17 | Transformer regulation reference | E4.2 3.990 % vs power-flow 4.161 % (new, §4.2) | Not a conflict: different operating points. The lab must state "U2 at rated voltage, rated current, IEC 60076-8" or show the power-flow quantity with its own label | both computed exactly | "IEC 60076-8 (U2 = rated)" |
| C-18 | LV fault level vs design level | 1500 kVA uk 6 % LV terminals: I″k3 37.1 kA, I″k1 37.8 kA (§4.4) vs Code 2026 Table 12 30 kA (≥ 500 kVA) | Not a conflict: Table 12 is the design level at a customer connection point (after the service cable, by load size). Lab shows the busbar value and explains why LV boards at 1500 kVA units need > 30 kA ratings | arithmetic verified twice | "busbar of the substation" vs "customer connection point" |
| C-19 | Dyn11 phase direction | "NOT FOUND" (02 Z-09); "clockwise" blog (20 note) vs IEC 60076-1 "LV lags 330°" | **LV leads HV by +30°** (ABC). pandapower `shift_degree=330` gives LV angle +30.000° | primary text + independent solver | "IEC 60076-1 clock notation" |
| C-20 | IEC 60909 infeed in labs | 400 MVA (21 examples), 450 MVA (game), 500 MVA (20 E5.1, IEC 60076-5) | Lab default **478 MVA = 20 kA design level**; examples keep their own inputs (they are golden tests). Effect on 1000 kVA LV fault: 25.03 → 25.22 kA (+0.75 %) | SEC level is now verified | "SEC design level 20 kA" |
| C-21 | Transformer test voltage "5–10 %" | attributed to OC test (search summary) vs SC test (lecture) | SC test | AC-13 read | — |
| C-22 | Saudi LV earthing | "TN-C-S (inferred)" (09, 21) vs EXPRO drawing "TN-S" (21) | **TN-C-S**: arrangement verified (multiple-earthed neutral, N–E link in meter box); EXPRO TN-S is a consumer installation designation downstream | STD-17, STD-18 | "TN-C-S (SDCS-03 §8.3; Code CC.6.7.2)" |
| C-23 | Grading margin | 0.3–0.4 s / 0.25 s / 0.2 s / 0.15 s (DT) | default 0.30 s, slider 0.2–0.4 | all are "typical" practice | "typical" |
| C-24 | IEC Table 41.1 TT column | secondary (21) vs primary (24) | primary-verified now; d.c. TN 120–230 V = 1 s (2017) | STD-09/10 | "IEC 60364-4-41:2005+AMD1:2017" |

### 2.1 What changes in code (newer research superseding params.ts / older research)

| File / constant | Now | Change | Expected effect on the game |
|---|---|---|---|
| `params.ts` `SYSTEM.equipmentIk` | 21 kA 1 s, src KSA-07/08 | value unchanged; keep as equipment rating. **Add** `SYSTEM.designIk = { kA: 20, s: 1 }`, src STD-17 PC.5.2.9 (label V) | none (game fault currents ≤ 18.8 kA at the busbar) |
| `params.ts` `SOURCE.skMVA` comment | "consistent with the 20 kA planning cap" | add STD-17 to `src` | none |
| `params.ts` `SYSTEM.serviceBandKV`, `fHz` | src KSA-02/04 | add STD-17 PC.5.1.3/PC.5.1.2 | none |
| `params.ts` `CABLE_3x300AL.rOp` comment | "[V table, D interpretation]" | "R_AC 90 °C, DPS column header misprinted; matches SCC 0.126 [R2D-15]" | none |
| `params.ts` `CABLE_3x300AL.ampacity40C` | 278 A | **285 A** (DPS Table 1.8 × 0.95), or keep 278 with label "SCC factors"; pick one | 40 °C overload alarms trigger at 285 A instead of 278 A (+2.5 %): a few minutes later in summer peak scenarios; no scoring change expected |
| `params.ts` `SUBSTATION_LOAD.powerFactor` | 0.85, label V "DPS voltage-drop basis" | value unchanged; note text "planning basis (DPS 2004), not the 2026 customer PF rule (0.95)" | none |
| `protection.ts` header | "IEEE C37.112 … verified" | "IEEE C37.112 (1996 constants; 2018 reported unchanged)" | none |
| `shortcircuit.ts` (labs, not the game) | MV only, no KT, same S″k for min, no Ith | add LV faults with KT (max only, on Z1/Z2/Z0T), LV c 1.05/0.95, separate S″k,min, Ith with f = 60, method C (fc 24 Hz) for closed rings | game MV results unchanged (radial, MV); labs gain LV correctness |
| research/21 D1-2 headline | LV c 1.10 | re-label: SEC default is the "6 %" row → 25.034 kA / ip 58.277 kA / I″k1 25.418 kA | none |
| research/20 Table A / E6.4 | 2001 method D | replace with 2009 D1; E6.4 becomes 253 × 0.89 × 1.05 = 236.4 A (240 mm²) and 286 × 0.89 × 1.05 = 267.3 A (300 mm²) [D] | none (lab only) |
| research/20 §C2.4 "Lab default 0.95 with stepped card" | — | keep; card source now STD-17 | none |

No other `params.ts` value is affected by the newer research. FPI, operations, fault weights and load shape are outside these labs' scope.

---

## 3. Snippet-only values: targeted search this round

| Value | Search this round | Result | Recommendation |
|---|---|---|---|
| IEC 60909-0 Table 1 own words (LV +10 % cmin 0.90) | IEC 60909-0:2001 preview, IEC TR 60909-1:2002 sample, Ed. 3 ANSI preview, web search | TR 60909-1 sample (read) gives the purpose of c and points to "Table 1 of IEC 60909-0" but no values [R3V-03]; the 2001 preview and ANSI Ed. 3 preview returned HTML/blocked. No free national adoption of the 2001+ editions found (IS 13234 is the 1988 text) | Keep **Vs**. The default (1.05/0.95) does not depend on it. Toggle label "IEC 60909-0:2016/2026 as reported by DIgSILENT/AES" |
| IEEE C37.112-2018 constants | web search; GE 845 manual (manualslib) | GE 845 Table 4-38 prints A/B/p/tr = 28.2/0.1217/2/29.1, 19.61/0.491/2/21.6, 0.0515/0.1140/0.02/4.85 "per IEEE C37.112-1996" [R3V-01]. No 2018 table text is free | Upgrade 1996 constants to **Vs (relay manual)**. Label "IEEE C37.112 (1996 constants; 2018 edition reported unchanged)" |
| IEC constants (k, α) independent check | pandapower 3.5.6 `protection_devices/ocrelay.py` | identical 0.14/0.02, 13.5/1, 80/2, 120/1 [R3V-02] | Vs; ship |
| Tariff PF 0.90 / 48.4 % kvarh | ESMAP PDF (Cloudflare block), se.com.sa tariff page (no content), web search | snippet repeats the rule and mentions a later 0.95 step "after a transition period" (cut off); new tariffs announced for 2027-01-01, contents on PF not found | Keep **S**. Do not show as fact; either omit or show in the PF timeline as "billing threshold (Tariff schedule 2022 – unverified)". The rule card uses the Code 2026 0.95 |
| IEC 60364-5-52 Table G.52.1 (3/5/6/8 %) after AMD1:2024 | web search for a free 2009/2024 table text | none free; only Schneider EIG (Vs) | Keep values, label "typical values – IEC 60364-5-52 Annex G (informative), via Schneider". The binding Saudi numbers on the card are SBC 401 4 % and SEC ±5 % |
| IEC 2009 D1/D2 ampacity table | web search, Eupen 2022 technical data (404) | no second transcription obtained | Keep **Vs (Siemens)**; label it. Show SEC DPS ratings as the Saudi reference |
| D2 direct-buried resistivity factors | — | still snippet (AC-26) | **Drop**; use D1 + duct factors, or SEC Table 1.7 for direct burial |
| gG rows In < 16 A | — | not found | **Disable** ratings < 16 A (as research/24) |
| 2nd-harmonic block 15–20 % | — | snippet | show only as "typical setting", or omit |
| KT on Z0T, min-case KT = 1 | — | pandapower code + AES 2026 summary | Vs; tooltip "as implemented in pandapower / IEC 60909-0 6.3.3 (secondary)" |
| IEC 61000-3-3 Ed. 3 clause 5 | — | assumed unchanged (foreword lists only 61000-4-15 change) | label as research/24 |
| Kloss/single cage vs double cage | — | double-cage fit (D) | label "model fitted to catalogue data" |

---

## 4. Independent cross-checks (task 4)

Scripts (new): `validation/research-calcs/r3_examples.py` (63 checks, pure Python/numpy) and `validation/research-calcs/r3_pandapower.py` (32 checks, pandapower 3.5.6). Both print `OK`/`BAD` per check; final run: **95 / 95 OK** (pandapower prints numba warnings only).

### 4.1 PF correction (research/20 E2.1–E2.3)
- E2.1: Qc 2766.16 var (ref 2766.2), C 138.705 µF (138.70), currents 28.986 → 22.883 A. Independent phasor check: inserting that C in parallel with the load impedance gives PF **0.950002**.
- E2.2: Qc 106.432 kvar; delta 588.17 µF; star 1764.50 µF; 541.27 → 465.60 A. E2.3: Qc 247.401 kvar; 894.737 kVA.
- Agreement ≤ 1.6e-4 relative.

### 4.2 Transformer regulation (E4.2, E4.3, E4.4)
- Formula: VR(0.85 lag) 3.99032 %, unity 1.07423 %, 0.85 lead −2.20423 %; same value by direct phasor circuit |1 + I·z| − 1. IEC 60076-8 golden 4.78 % / 4.940 % (standard prints 4.8 / 5.0). η full load 98.826 %, k* 0.34960 (numeric argmax 0.34960), η_max 99.265 %.
- **pandapower power flow** (U1 = rated, |I| = rated, pf 0.85, no magnetising): U2 = 0.96006 pu. U20/U2 − 1 = **4.16052 %**, equal to eq. (69) evaluated with k = I·Ur/U2 (rel 2e-10). (U20 − U2)/U20 = 3.994 % ≈ E4.2's 3.990 % (0.11 %). → C-17 labelling rule.

### 4.3 Per-unit change of base (E5.1)
- |z| 0.153221 pu; exact drop 2.84526 %; change of base 6.0 and **6.55785 pu** (also via ohms: 11.426 Ω / (13.2²/100)).
- pandapower min case (cmin LV 0.95, ext-grid cmin 1.0, no KT) ÷ 0.95: LV busbar **23.2885 kA**, cable end **9.42021 kA** (ref 23.29 / 9.42).

### 4.4 IEC 60909 LV fault behind 1000 kVA Dyn11 (pandapower vs hand)

| Infeed | LV c | KT | I″k3 kA | ip kA | I″k1 kA | pandapower agreement |
|---|---|---|---|---|---|---|
| 400 MVA (21 D1-2) | 1.05 (SEC default) | 0.96322 | 25.0339 | 58.2771 | 25.4184 | 1e-15 |
| 400 MVA | 1.10 | 1.00908 | 25.0857 | 58.3907 | 25.4539 | 1e-15 |
| 478 MVA (20 kA) | 1.05 | 0.96322 | 25.2208 | 58.6871 | 25.5464 | 1e-15 |
| 478 MVA | 1.10 | 1.00908 | 25.2647 | 58.7835 | 25.5765 | 1e-15 |
| 400 MVA, **min** | cmin 0.95, no KT | 1 | 21.9404 | — | — | 2e-16 |

- research/21 printed values (25.034 / 25.418 / 25.086 kA) reproduced to ≤ 1.4e-5.
- Dyn11 convention: pandapower no-load power flow with `shift_degree=330` → LV angle **+30.000°** (LV leads), confirming research/20 C4.6 and C-19.
- SEC presets at the 20 kA infeed (hand, KT, c 1.05): 500 kVA 15.28 / 15.40 kA; 1000 kVA 25.22 / 25.55 kA; **1500 kVA 37.12 / 37.83 kA** (C-18).
- Game source: 450 MVA → 18.83 kA at the 13.8 kV bus (below 20 kA design, below 21 kA rating).

### 4.5 IDMT and grading (research/21 D2-1, D2-2)
- Curve points at M = 10 (all six) agree to ≤ 4e-6. D2-2: t2 0.117345 s; TMS1,min 0.159706 (closed form) = 0.159706 (bisection); t1 0.522642 s at TMS 0.20; margin at 3000 A (TMS 0.15) 0.56996 s.
- Margin scan 900 A → 10 873 A (TMS 0.20/0.05): minimum **0.4053 s at the maximum fault current**, confirming "grade at maximum".
- Same D2-2 numbers from pandapower's own IDMT formula and constants (`OCRelay`): agreement ≤ 7e-4 (margin rounding).

### 4.6 Other spot checks
- Cable: E6.1 approx 14.1317 V / exact 14.1341 V; E6.2 2.2416 %; R90 values; adiabatic k from IEC 60949 constants: Al **94.48**, Cu **143.08** (params uses 94).
- IEC 60909: D1-1 10.8728 kA, κ 1.31142; Ith/I″k at κ 1.746, Tk 0.2 s: 1.06873 (60 Hz) vs 1.08196 (50 Hz).
- Motor: SEC DPS example 10.847 %; D4-2 3.948 %. Earthing: B32 Zs,max 1.3656 Ω; TT Ut 209.09 V; IT Id 0.2601 A. Tariff 48.4 % = tan(acos 0.90) = 0.4843.

---

## 5. Is the engineering content converged?

**Yes.** Every value a lab will display is now either verified (primary or national adoption), verified-secondary with a named carrier, derived from those, or an explicit assumption with a UI marking. Every worked example in research/20 and 21 that was re-run independently agrees, including against a separate solver. The contradictions found across research/01–26 and `params.ts` are all resolved by edition/date or by recognising two different quantities; none requires a physics change in the engine for the game.

Remaining items, none of which changes the build plan:
1. **R-1 Engine work already planned for the labs** (not new research): LV faults with KT, LV c 1.05/0.95, separate S″k,min, Ith at f = 60 Hz, method C (fc 24 Hz) in closed rings. Golden values for these now exist (§4.4).
2. **R-2 Two labelling rules to carry into the UI spec:** regulation reference (C-17) and busbar-vs-connection-point fault level (C-18).
3. **R-3 Paywalled texts** (IEC 60909-0 Table 1 wording, IEEE C37.112-2018 table, IEC 60364-5-52:2009 Annex B/G tables, IEC 60034-12 Ed. 4) would only move Vs → V; the numbers are consistent across ≥ 2 independent carriers each. Buying them is optional polish, not a blocker.
4. **R-4 Tariff PF 0.90** remains unverified; the plan already uses the Code 2026 0.95 and treats the tariff as optional.
5. **R-5 One-line decision for the team:** `ampacity40C` 278 A (SCC factors) or 285 A (DPS factor). Either is defensible; 285 A follows the "same document" rule.

Further research would not change the build.

---

## Sources (new this round)

| ID | Title | Publisher / author, date | URL | Status | Supports |
|---|---|---|---|---|---|
| R3V-01 | 845 Transformer Protection System instruction manual, Ch. 4 Setpoints, Table 4-38 "IEEE Inverse Time Curve Constants" | GE Grid Solutions (manualslib copy) | https://www.manualslib.com/manual/1299172/Ge-845.html?page=257 | verified-secondary (WebFetch) | IEEE MI/VI/EI A, B, p, tr; cites C37.112-1996 |
| R3V-02 | pandapower 3.5.6 `pandapower/protection/protection_devices/ocrelay.py` (`_select_k_alpha`, `protection_function`) | e2nIEE (BSD-3), installed package | https://github.com/e2nIEE/pandapower/blob/develop/pandapower/protection/protection_devices/ocrelay.py | verified (code read and run) | IEC SI/VI/EI/LTI k, α; IDMT time formula |
| R3V-03 | IEC TR 60909-1:2002 sample (pp. 1–23) | IEC via iTeh Standards | https://cdn.standards.iteh.ai/samples/iec/iec-tr-60909-1-2002/a642d3bf1e29457a9423b9767106a9a9/iec-tr-60909-1-2002.pdf | verified (read) | role of cmax/cmin; values located in IEC 60909-0 Table 1 (no values in sample) |
| R3V-04 | pandapower 3.5.6 power flow and `calc_sc` runs (this container) | measured | validation/research-calcs/r3_pandapower.py | measured | §4.2–4.5; Dyn11 shift_degree 330 → +30° |
| R3V-05 | Saudi Arabia Tariff Schedule 2022 (ESMAP RISE copy) | SEC/SERA via ESMAP | https://rise.esmap.org/data/files/library/saudi-arabia/Renewable%20Energy/Saudi%20Arabia%20Tariff%20Schedule_2022.pdf | snippet-only (Cloudflare block) | PF 0.90 for > 1 MVA; 48.4 % kvarh; later 0.95 step mentioned |
| R3V-06 | "Saudi Arabia announces revised electricity, water and wastewater tariffs effective January 1, 2027" | Saudi Gazette | https://saudigazette.com.sa/article/665754 | snippet-only | new tariff from 2027-01-01 (PF terms unknown) |
| R3V-07 | ADVC3 Operations Manual, Appendix E "IEEE Inverse Time Protection Tables" | Schneider Electric | https://www.productinfo.schneider-electric.com/advc-operationsmanual/pkr39809_advc_operations-manual/English/BM_ADVC3%20Operations%20Manual_0000999204.xml/$/TPC_ADVC3_OM_AppendixEIEEEInverseTimeProtectionTablesCPT_0001060656 | snippet-only | MI 0.0515/(M^0.02−1)+0.114; EI 28.2/(M²−1)+0.1217 |

Existing IDs used: AC-01…AC-19, FP-01…FP-14, STD-01…STD-26, R2D-01…R2D-16, KSA-01/02/03/05/07/08, K2-01/04/05/19, T12-01 (c, f, g, h, j, l), N-05/06/13, Z-01/04, F-10, PR-01…PR-09, PR-13, PR-22, PR-23, PR-27/28, PQ-43/44, SC-01, TH-11, R15-01/02, D3-19.
