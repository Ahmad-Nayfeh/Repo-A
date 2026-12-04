# 26 — Round 2: engineering data (Part A) and hands-on technical measurements (Part B)

Scope: this file adds new data. It does not repeat research/20, 21 or 22 and points to them where needed.
Rule kept: no alfanar data. Every number below comes from another manufacturer's public document, a standard, or a measurement made in this container.
Tags: **[verified]** = the document was downloaded or opened and the number read in it. **[snippet-only]** = seen only in a search snippet. **[derived]** = computed here from verified numbers. **[measured]** = measured in this container (Chromium 153.0.8010.12 headless, Playwright from the repo, Node 22.23.4).

Scratch folder (all scripts, raw outputs and screenshots):
`/tmp/claude-0/-home-user/d5e0b1ac-4d15-59ea-a8a8-20422fdfb285/scratchpad/r2tech/`. Below it is shortened to `$R2/`. Files there can be lost on cleanup. The numbers that matter are copied into this file.

---

## TL;DR

1. **Transformer lab inputs.** Public non-alfanar data for 500 / 1000 / 1500–1600 kVA at 10–11 kV is now in a table (A1). That includes **no-load current I0**: oil-immersed **1.0 / 0.7 / 0.6 %**, cast-resin **0.8–1.1 / 0.6–0.8 / 0.5–0.6 %**. One Schneider brochure also gives **R % and X % at 75 °C**: 1000 kVA → 0.76 % / 4.69 %.
2. **Motor starting.** IEC 60034-12:2016 Table 1 (design N torques) and Table 2 (S_l/P_N limits) were read in full. NEMA MG 1-2016 design B locked-rotor and breakdown tables were also read in full. A source for **starting pf** now exists: 0.54 (10 hp) falling to 0.25 (200 hp) [R2D-09]. That replaces the "NOT FOUND" in research/21 D4.2.
3. **Torque–speed curve.** We fitted a **double-cage equivalent circuit** to a verified ABB 75 kW 4-pole catalogue row. All 7 catalogue targets are matched within about 1 %. It gives a realistic curve: T_l 2.5, pull-up 2.25, T_b 2.8 at s ≈ 0.064, I_l 6.9·I_n, locked-rotor pf ≈ 0.40.
4. **SEC DPS cable anomalies resolved.** Saudi Cable Company's catalogues show:
   - The DPS "R_AC 20 °C" column is really **AC resistance at 90 °C** (185 Cu = 0.129 in both).
   - The "4×95 Al 0.41" entry is the **R_AC90 value (0.411)** sitting in the R_DC column; the true R_DC is 0.320.
   - Corrected to SEC conditions, SCC's ampacities land within 2–5 % of the DPS ratings.
5. **MathML.** Temml + a **17.7–48.8 KB** Noto Sans Math subset + Temml's own 9.4 KB prime font renders all six lab formulas cleanly in Chromium inside Arabic RTL text.
   - Without Temml's CSS and font, **primes break**.
   - Without a MATH-table font, **parentheses do not stretch**.
   - KaTeX HTML output **line-breaks formulas inside RTL paragraphs**, so each formula needs `nowrap`.
6. **SVG is fine.** At 4× CPU throttling, SVG phasor + 4×500-point waveforms run at a steady 60 fps and use **7.8 ms of main-thread work per frame**. Canvas2D measured *more* main-thread time in this GPU-less container (12.8 ms).
7. **Lighthouse 13.7.0 runs here.** On the current home page (mobile, median of 3):
   - **English:** Performance **97**, Accessibility **100**.
   - **Arabic:** Performance **93**, Accessibility **100**. Arabic LCP is **3.3 s**, against 2.5 s in English, because of Arabic font bytes.
   - Main opportunities: 54 KiB unused JS, 22 KiB unused CSS, render-blocking CSS.
8. **Font diet.** The build ships 1,118 KiB of fonts.
   - Dropping the woff files saves 585 KiB.
   - Then dropping unused subsets saves 134.5 KiB.
   - Then dropping Noto Sans Arabic saves 117.6 KiB.
   - That leaves **281 KiB** (−75 %).
   - Caveat: Noto's "math" subset currently supplies the **Greek letters (Ω, θ, κ, Δ …)** the UI uses.

---

# Part A — Engineering data

## A1. Distribution transformers 500 / 1000 / 1500–1600 kVA (non-alfanar, public)

None of the public datasheets found is for 13.8 kV specifically. The closest are 10–11 kV class (Um 12 kV) units with a 400–433 V secondary. A 13.8 kV unit (Um 17.5 kV) of the same rating normally has P0 and Pk in the same range, because EU Tier 2 and SEC both set one limit across that band. SEC's own maxima are already in research/20 §C4.5.

**Table A1 — example inputs for the transformer lab**

| Source | Type | HV / LV | kVA | P0 (W) | Pk (W) @ ref. temp | uk % | I0 % | Notes |
|---|---|---|---|---|---|---|---|---|
| Schneider "EcoDesign Tier 2" Fast Trans [R2D-01] | oil (mineral / Midel), Al windings | 11 kV / 433 V, Dyn11 | 500 | 459 | 3,900 @75 °C | 4.75 | — | R % 0.780, X % 4.69 (75 °C) |
| 〃 | 〃 | 〃 | 1000 | 693 | 7,600 @75 °C | 4.75 | — | R % 0.760, X % 4.69; R_LV 1.425 mΩ, X_LV 8.79 mΩ |
| 〃 | 〃 | 〃 | 1500 | 1,015 | 11,285 @75 °C | 5.50 | — | R % 0.7523, X % 5.45 |
| CNC Electric S11 (catalogue) [R2D-02] | oil | 6–11 kV ±5 % or ±2×2.5 % / 0.4 kV, Yyn0 or Dyn11 | 500 | 680 | 5,100 (Yyn0) / 5,410 (Dyn11) | 4.0 (≤ 630 kVA) | **1.0** | Chinese S11 class (not Tier 2) |
| 〃 | 〃 | 〃 | 1000 | 1,150 | 10,300 | 4.5 | **0.7** | |
| 〃 | 〃 | 〃 | 1600 | 1,640 | 14,500 | 4.5 | **0.6** | |
| CNC Electric S13 [R2D-02] | oil | same | 500 / 1000 / 1600 | 480 / 830 / 1,170 | same as S11 | same | 1.0 / 0.7 / 0.6 | lower-loss core |
| Siemens GEAFOL Neo, "standard 10 kV/11 kV" [R2D-03] | cast resin | 6–11 kV / 0.4 kV | 500 | 1,160 | 4,880 @120 °C | 4 (merged cell, inferred) | **0.8** | |
| 〃 | 〃 | 〃 | 1000 | 1,770 | 8,130 @120 °C | 6 | **0.6** | |
| 〃 | 〃 | 〃 | 1600 | 2,450 | 11,730 @120 °C | 6 | **0.5** | |
| Legrand Green T.HE, 12 kV class, AoAk, uk 6 % [R2D-04] | cast resin | 10 kV / 400 V | 500 | 850 | 5,800 @120 °C | 6 | **1.1** | BoAk 795 W / 5,800 W, 1.1 % |
| 〃 | 〃 | 〃 | 1000 | 1,300 | 9,000 @120 °C | 6 | **0.8** | BoBk: 1,550 W / 10,000 W / 0.6 % |
| 〃 | 〃 | 〃 | 1600 | 1,800 | 13,000 @120 °C | 6 | **0.6** | |
| Ellevio (Swedish utility spec v2.0) [R2D-05] | oil | 11 kV / 420 V, Dyn11 | 500 / 1000 | 459 / 693 | 3,900 / 7,600 | 4 / 6 | — | EN 50588-1 AA0/Ak; 1000 kVA impedance changed to 6 % in 2021 |
| Xbrele / Hengfengyou S11-M pages [R2D-06] | oil | 10–11 kV / 0.4 kV | 500 / 1000 / 1600 | 680 / 1,150 / 1,640 | — | — | 0.8 / 0.6 / 0.5 | **snippet-only**, agree with CNC within ±0.2 pt |

Notes:
- **I0 is not in Tier 2 or SEC tables.** The two verified sources that give it are CNC (oil) and Siemens/Legrand (cast resin). For a 1000 kVA oil unit, **I0 ≈ 0.6–0.7 %** is a fair lab default. Modern grain-oriented / Tier 2 units are often lower (≈ 0.3–0.5 %), but **no public verified Tier 2 I0 value was found**, so keep I0 as a slider in 0.3–1.0 %.
- **Reference temperature matters:**
  - Oil Pk is quoted at **75 °C**.
  - Cast-resin Pk is quoted at **120 °C** (Siemens, Legrand).
  - Do not mix them in one comparison chart without a label.
- **Lab-ready magnetising branch** [derived from Table A1, 1000 kVA oil, I0 0.7 %, P0 1,150 W (CNC)]:
  - i0 = 0.0070 pu
  - p0 = 0.00115 pu
  - i_m = √(0.0070² − 0.00115²) = 0.00690 pu
  - **Xm ≈ 145 pu**, **Rc ≈ 870 pu**
  - At 13.8 kV, Z_base = 190.4 Ω, so Xm ≈ 27.6 kΩ and Rc ≈ 166 kΩ per phase (star equivalent).
  - With the Tier 2 P0 = 693 W instead: Rc ≈ 1,443 pu.
- **Series branch** from R2D-01, 1000 kVA: r = 0.0076 pu, x = 0.0469 pu, so X/R ≈ 6.2.
  - Cross-check [derived]: Pk/S = 7,600/1,000,000 = 0.0076 pu. This matches the printed R %.
- **Siemens uk column:** pdftotext places "4" beside the 250 kVA row and "6" between the 1250 and 1600 rows. These are merged cells. Reading them as 4 % for ≤ 630 kVA and 6 % for 800–2500 kVA is an **inference**.

## A2. Induction-motor starting data

### A2.1 Starting (locked-rotor) power factor — the gap from research/21 D4.2 is now filled

| Source | Value | Status |
|---|---|---|
| NRECA/TDEC "Design Guide to Limit Objectionable Voltage Drop (Flicker)", Nov 2025, p. 47 [R2D-09] | Table "Approximate starting power factor, three-phase induction motors": **10 hp 0.54; 15 hp 0.50; 20 hp 0.47; 30 hp 0.42; 50 hp 0.38; 100 hp 0.32; 200 hp 0.25** (sin θ also given) | verified |
| Same guide, flicker-chart assumptions | "Motor starting power factors of 0.4 to 0.3 … generally applicable for 30 through 100 hp" | verified |
| Kohler, "Sizing generators for motor starting" [R2D-10] | "Starting power factors of motors vary from 0.3 to 0.5" | verified |
| SKM Systems Analysis KB 36345 [R2D-11] | default starting pf **0.2**, "based on the suggestion from the Brown book IEEE 399-1997, section 9.5.2" | verified (secondary for IEEE 399) |
| Knowledge-base article citing IEEE 141-1993 [R2D-19] | 0.1–0.2, "0.2 commonly used for medium-sized, medium-speed motors" | snippet-only, low-quality host |

**Lab default [recommendation]:**
- Slider range **0.15–0.55**.
- Default from the TDEC table interpolated on hp. For 37–110 kW (50–150 hp) that gives about **0.38–0.30**.
- Offer **0.2** as the "conservative IEEE 399 study value".
- The double-cage fit in A2.4 independently gives **0.40** for a 75 kW (100 hp) motor. That is consistent with the upper half of the published range.

### A2.2 IEC 60034-12:2016 design N limits [R2D-07, verified, full text]

**Table 1, minimum torques for design N, per unit of T_N, 4-pole column.** T_l = locked rotor, T_u = pull-up, T_b = breakdown.

| P_N (kW) | 16–25 | 25–40 | 40–63 | 63–100 | 100–160 | 160–250 |
|---|---|---|---|---|---|---|
| T_l | 1.4 | 1.3 | 1.2 | **1.1** | 1.0 | 0.9 |
| T_u | 1.0 | 1.0 | 0.9 | **0.8** | 0.8 | 0.7 |
| T_b | 1.9 | 1.9 | 1.8 | **1.8** | 1.7 | 1.7 |

2-pole values for 40–63 kW are 1.1 / 0.8 / 1.8. The 6-pole and 8-pole columns are similar (see the source).

**Table 2, maximum locked-rotor apparent power S_l/P_N, designs N and H:**

| P_N (kW) | 6.3–25 | 25–63 | 63–630 | 630–1600 |
|---|---|---|---|---|
| S_l/P_N | 12 | 11 | 10 | 9 |

Designs NE/HE (Table 3) are 2 points higher (14 / 13 / 12 / 11), "as increasing efficiency values require physically increasing values for locked rotor apparent power".

**Rules that go with the tables:**
- **I_l = (S_l/P_N) × P_N/(√3·U_N)** (§6.2).
- **§6.1:** torque at any speed up to breakdown must be ≥ **1.3 ×** a quadratic load curve equal to T_N at rated speed. "The factor 1,3 has been chosen with regard to an undervoltage of 10 %." This is a good on-screen fact for the dip lab.

Note: this is edition 3 (2016). Edition 4 (2024) exists. The VDE preview's table list shows Table 1 is still "Minimum values of torques for design N", but its values were not read (paywalled).

### A2.3 NEMA MG 1-2016 (Rev. 2018) design A/B [R2D-08, verified, nema.org watermark copy]

| hp | Locked-rotor torque, % FLT, 1800 rpm (Table 12-2) | Breakdown, % FLT, 1800 rpm (12.39.1) | LR current max at 230 V, design B (Table 12-1B) | Code letter |
|---|---|---|---|---|
| 50 | 140 | 200 | 725 A | G |
| 60 | 140 | 200 | 870 A | G |
| 75 | 140 | 200 | 1,085 A | G |
| 100 | 125 | 200 | 1,450 A | G |
| 125 | 110 | 200 | 1,815 A | G |
| 150 | 110 | 200 | 2,170 A | G |
| 200 | 100 | 200 | — | — |
| 250 | 80 | 175 | — | — |

- At 460 V the LR current is half the 230 V value, so 100 hp → 725 A.
- MG 1 states currents for other voltages are inversely proportional to voltage.
- The 3600 rpm column is lower: 50 hp 120 %, 100 hp 105 %.
- These NEMA minima sit *above* IEC design N for the same size (100 hp ≈ 75 kW: NEMA T_l 1.25 vs IEC 1.1).

### A2.4 A public-data double-cage parameter set for a realistic torque–speed curve [derived]

**Input data.** ABB M3000 "Motors for Process Industries" catalogue (07/2002), 1500 r/min, 400 V 50 Hz, row **M3BP 280 SMA (3GBP 282 210), 75 kW** [R2D-12, verified]:
- 1484 r/min
- η 94.9 %
- cos φ 0.85
- I_N 135 A
- **I_s/I_N 6.9**
- T_N 483 N·m
- **T_s/T_N 2.5**
- **T_max/T_N 2.8**

Neighbouring rows for other lab sizes:
- 37 kW M3BP 225 SMA: 1480 r/min, 0.84, 68 A, 6.6, 2.4, 2.5
- 55 kW M3BP 250 SMA: 1480 r/min, 0.86, 98 A, 7.5, 2.3, 2.8
- 90 kW M3BP 280 SMB: 1483 r/min, 0.86, 159 A, 7.2, 2.5, 2.7
- 110 kW M3BP 315 SMA: 1487 r/min, 0.86, 193 A, 7.2, 2.0, 2.5

**Fit method.** Script: `$R2/scripts/a2-fit.py` and `a2-fit2.py`. Raw outputs: `$R2/a2-fit.txt` and `$R2/a2-fit2-sweep.txt`.
- Model: stator R1 + jX1, magnetising jXm, two rotor branches in parallel (outer R_o + jX_o, inner R_i + jX_i).
- Least-squares fit to In, cos φ, P_out, η, I_l, T_l and T_b.
- Assumptions:
  - Friction, windage and core loss = 30 % of total losses, held constant.
  - Breakdown slip is steered toward **0.06**. A free fit puts breakdown at s = 0.58, a valid but unrealistic shape. This shows the problem is not unique.

**Result (sb target 0.06; all residuals ≤ 1.2 %).** Z_base = U²/P = 2.1333 Ω, per phase, star equivalent:

| Parameter | Ω | pu |
|---|---|---|
| R1 | 0.02686 | 0.0126 |
| X1 | 0.11899 | 0.0558 |
| Xm | 4.2632 | 1.998 |
| R_o (outer cage) | 0.17193 | 0.0806 |
| X_o (outer cage) | 0.11182 | 0.0524 |
| R_i (inner cage) | 0.02224 | 0.0104 |
| X_i (inner cage) | 0.27476 | 0.1288 |

**Curve it produces:**

| s | 1.0 | 0.8 | 0.6 | 0.4 | 0.3 | 0.2 | 0.15 | 0.10 | 0.064 | 0.05 | 0.02 | 0.0107 (rated) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T/T_N | 2.50 | 2.56 | 2.53 | 2.36 | 2.27 | 2.28 | 2.39 | 2.64 | **2.80** | 2.74 | 1.73 | 1.00 |
| I/I_N | 6.98 | 6.59 | 6.10 | 5.52 | 5.21 | 4.87 | 4.65 | 4.25 | — | 3.22 | 1.68 | 1.00 |
| pf | **0.400** | 0.419 | 0.432 | 0.434 | 0.435 | 0.455 | 0.490 | 0.569 | — | 0.740 | 0.864 | 0.85 |

**Checks against the standards [derived]:**
- IEC design N, 63–100 kW, 4-pole: T_l 2.5 ≥ 1.1, pull-up 2.25 ≥ 0.8, T_b 2.8 ≥ 1.8.
- S_l/P_N = √3·400·931.5/75,000 = **8.6 ≤ 10**.
- Single-cage Kloss with the same T_b and s_b gives T(s=1) = **0.36·T_N**. This is the research/21 D4.3 warning, now quantified.

Caveats:
- This is **our fit, not an ABB parameter set**. Label it on screen as "a model fitted to catalogue data".
- Changing the s_b target to 0.08–0.10 makes the fit worse (residuals 2–7 %) and pushes the locked-rotor pf up to 0.54–0.64. So **s_b ≈ 0.06 with LR pf ≈ 0.40** is the consistent solution.
- A published double-cage estimation paper (UPC, Pedra et al.) was found but returned HTTP 403 [R2D-17].

## A3. Detuned PF-correction capacitors (only if a PF lab mentions resonance)

- **Resonance order [derived, standard circuit algebra]:**
  - X_sc = U²/S_sc and X_c(h) = U²/(h·Q_c).
  - The parallel resonance with the supply is where h·X_sc = X_c/h, so **h_r = √(S_sc/Q_c)**.
  - Example: a 1000 kVA, uk 6 % transformer gives S_sc ≈ 16.7 MVA (infinite upstream source). With a 300 kvar bank, h_r = √(16.7/0.3) ≈ 7.5, close to the 7th harmonic. With 500 kvar, h_r = 5.8, close to the 5th.
  - No manufacturer document stating the formula in this form was opened. The Leonardo Energy note Cu0108 is the likely source but returned HTML, not the PDF.
- **Detuned (series-reactor) banks:**
  - p = X_L/X_C, so tuning order n = 1/√p.
  - Powerside application note [R2D-13, verified]:
    - Two standard options: **"Tune at 3.78th" = 7 % reactor** and **"Tune at 4.2nd" = 5.65 % reactor**.
    - 3.78th: "far below 5th but closer to 3rd".
    - 4.2nd: "balanced between 3rd and 5th".
  - 14 % gives n = 2.67, for loads rich in 3rd harmonic.
  - At **60 Hz** (Saudi) [derived]: 7 % → 227 Hz, 5.67 % → 252 Hz, 14 % → 160 Hz. Manufacturer brochures usually quote the 50 Hz figures (189 / 210 / 134 Hz), so do not copy those onto a 60 Hz screen.
- Schneider blog: choose the reactor so that "the resonance frequency is less than 90 % of the dominant harmonic" [R2D-14, snippet-only].

## A4. SEC DPS 2004 cable-table anomalies: corroboration from Saudi Cable Company catalogues

Sources:
- **SCC Medium Voltage Cables catalogue** [R2D-15 = research/11 S-24, re-downloaded]. Electrical pages: printed p. 70–71 (Cu R), 76 (3C star reactance at 60 Hz), 151–152 (Al R), 157.
- **SCC Low Voltage catalogue** (2026 edition) [R2D-16, verified, 0 occurrences of "alfanar"]. Printed pp. 57–58 (basis), 68 (3/4-core Al XLPE), 70 (Cu XLPE reactance), 71–72 (rating factors), voltage-drop tables at 60 Hz.

**MV 3-core XLPE, 8.7/15 kV (13.8 kV system):**

| Cable | R_DC 20 °C (Ω/km) | **R_AC 90 °C** (Ω/km) | X star 60 Hz (Ω/km) | Ampacity direct in ground, SCC basis (30 °C, 1.2 K·m/W, 0.8 m) | Same, corrected to SEC DPS basis (35 °C, 2.0 K·m/W, 1.0 m) [derived] | SEC DPS rating |
|---|---|---|---|---|---|---|
| 3×185 Cu | 0.0991 | **0.129** | 0.11 | 377 A | 377×0.95×0.82×0.98 = **288 A** | 290 A |
| 3×240 Cu | 0.0754 | 0.0993 | 0.11 | 434 A | 331 A | — |
| 3×300 Cu | 0.0601 | 0.0808 | 0.10 | 489 A | 373 A | 390 A |
| 3×185 Al | 0.164 | 0.209 | (Al reactance table mislabelled, use Cu) | 294 A | 224 A | — |
| 3×240 Al | 0.125 | 0.158 | 〃 | 340 A | 260 A | — |
| 3×300 Al | 0.100 | 0.126 | 〃 | 384 A | **293 A** | 300 A |

**LV 0.6/1 kV, 3/4-core, aluminium, XLPE, unarmoured, direct laid.** SCC basis: ground 35 °C, 1.2 K·m/W, 0.5 m. SCC says four-core ratings are taken equal to three-core.

| Cable | R_DC 20 °C | **R_AC 90 °C** | X 4-core (Cu XLPE table, frequency not printed; 60 Hz context) | Volt drop 60 Hz (mV/A/m) | SCC ampacity | Corrected to SEC basis (×0.84 for 2.0 K·m/W, ×0.93 for 1.0 m) [derived] | SEC DPS rating |
|---|---|---|---|---|---|---|---|
| 4×95 Al | 0.320 | **0.411** | 0.0963 | 0.68 | 214 A | **167 A** | 160 A |
| 4×185 Al | 0.164 | 0.212 | 0.0958 | 0.39 | 309 A | **241 A** | 230 A |
| 4×300 Al | 0.100 | 0.131 | 0.0935 | 0.27 | 406 A | **317 A** | 310 A |

**What this settles:**
1. **DPS "R_AC 20 °C" header is mislabelled.** The DPS value 0.129 Ω/km for 3×185 Cu equals SCC's *maximum AC resistance at 90 °C* for the same cable (0.129). The DC value at 20 °C is 0.0991. Treat the DPS column as **R_AC at 90 °C** [verified match].
2. **"4×95 Al 0.4100"** is SCC's **R_AC 90 °C (0.411)**, not a random typo. The correct R_DC 20 °C is 0.320 (SCC and IEC 60228). The DPS row therefore has the AC value in the DC column. Embed 0.320 (DC) and 0.411 (AC 90 °C).
3. **DPS reactance:** 0.116 Ω/km for 3×185 Cu vs SCC 0.11 (two decimals): within 5 %.
4. **DPS ratings reproduced:**
   - Corrected to SEC conditions, SCC ampacities are within **−2 … +5 %** of DPS Table 1.5 for all six cables checked.
   - SEC's cyclic factor (0.8) and dry-zone assumption roughly cancel.
   - So the lab can keep the DPS table (KSA basis) and show the SCC catalogue plus factors as an independent check.
5. **Still open:** the DPS LV K constants imply R ≈ 0.11 Ω/km for 4×300 Al, against SCC R_AC90 = 0.131. In Al, 0.11 Ω/km corresponds to a conductor temperature of roughly 45 °C [derived: (0.11/0.1 − 1)/0.00403 + 20]. The K constants may be based on a lower operating temperature. This remains unconfirmed.

**SCC catalogue errors to avoid:**
- MV p. 151's heading says "Aluminum … three core" but its footer says "1C".
- p. 152 lists *copper* DC values (0.0991 for 185) under a heading that the extraction associates with aluminium.
- Read the values by their DC column: 0.164 = Al, 0.0991 = Cu.

---

# Part B — Measurements in this container

## B1. MathML rendering: Temml vs KaTeX, system fonts vs bundled Noto Sans Math

**Setup:**
- Tools: temml 0.14.0 (MIT), katex 0.19.1 (MIT), @fontsource/noto-sans-math 5.3.0 (OFL-1.1), fonttools pyftsubset. Installed in `$R2/b1/`, not the repo.
- Generator script: `$R2/scripts/b1-gen.cjs`.
- Each formula sits in an Arabic `dir="rtl"` paragraph inside `<span dir="ltr" style="unicode-bidi:isolate">`.
- Body font: IBM Plex Sans Arabic 18 px (the app's font). Viewport 412 px, deviceScaleFactor 2.

**Formulas:**
- `I_k'' = c·U_n/(√3·|Z_k|)`
- `t = TMS·k/((I/I_s)^α − 1)`
- `S = V·I*`
- `Z_base = V_base²/S_base`
- `Z_new = Z_old·(V_old/V_new)²·S_new/S_old`
- `κ = 1.02 + 0.98·e^(−3R/X)`

**Sizes [measured], all six formulas together:**

| Output | Raw bytes (per formula) | Total raw | gzip (all 6) | Runtime JS | CSS | Fonts needed |
|---|---|---|---|---|---|---|
| **Temml MathML** | 501 / 370 / 180 / 265 / 599 / 282 | **2,197 B** | **537 B** | 0 (build-time) | Temml-Local.css 8,992 B (2,823 B gzip) | math font + Temml.woff2 **9.4 KB** (primes) |
| KaTeX `output:'mathml'` | 626 / 604 / 293 / 755 / 1,191 / 388 | 3,857 B | 768 B | 0 | ~0 | math font |
| KaTeX `htmlAndMathml` | 5,616 / 3,607 / 1,545 / 4,251 / 8,082 / 1,870 | **24,971 B** | 2,402 B | 0 | katex.min.css 24.8 KB (3.5 KB gzip) | Main-Regular 26.3 + Math-Italic 16.4 + Size2 5.2 + Size3 3.6 KB loaded, so **≈ 51 KB** (20 woff2 = 254 KB available) |

**Noto Sans Math subsets** (woff2, `--layout-features='*'`, MATH table kept; vertical variants: 31 in the broad subset, 10 in the minimal one):
- **Minimal**, exactly these formulas (ASCII + α κ ′ ″ − ∗ √ ⋅ + math-italic A–z): **17.7 KB**, 300 glyphs.
- **Broad lab set** (ASCII, Latin-1 signs, all Greek, U+2200–22FF operators, arrows, primes, math-italic Latin and Greek): **48.8 KB**, 839 glyphs.
- Full fontsource file: 270.5 KB.
- research/22's "27 KB" sits between the two; size depends on coverage.

**Screenshots** (in `$R2/b1/`; read and checked):

| File | What it shows |
|---|---|
| `shot-b-noto-subset-tcss.png` | **Recommended setup.** Temml + 48.8 KB Noto subset + Temml CSS/font, inline in RTL text |
| `shot-zoom-tcss.png` | Display mode, 3 columns: Temml+Noto, Temml without MATH font, KaTeX HTML |
| `shot-b-noto-subset.png`, `shot-zoom-display.png` | Same setup **without** Temml's CSS: broken primes |
| `shot-a2-no-math-table-tcss.png` | No MATH-table font (Android-like) |
| `shot-a-system-math(-tcss).png` | `font-family: math` on this Linux box |
| `shot-c-katex-mathml-noto-tcss.png` | KaTeX MathML + Noto subset |
| `shot-d-katex-html.png` | KaTeX HTML+MathML in RTL text |

**Rendering quality [measured, by eye at 2×]:**
- **Radicals:**
  - Temml+Noto: correct radical with vinculum over 3.
  - Without a MATH font: the √ glyph is not extended, but it is acceptable for a single digit.
- **Fractions:** clean bars in all variants. **Inline (text-style) fractions are small.** At 18 px the numerator/denominator are ≈ 13 px and their subscripts ≈ 9–10 px (e.g. `V_base²/S_base`). Use display mode (own line) for fraction formulas, or `math { font-size: 1.15em }` inline.
- **Primes:**
  - With Temml's CSS (`mo.tml-prime { font-family: Temml }`) and Temml.woff2, I″ is correct.
  - **Without them the double prime renders tiny and sits over the I**, and the same happens with KaTeX `output:'mathml'`.
  - So ship Temml-Local.css (or its ~1 KB of relevant rules) and Temml.woff2 (9.4 KB) with the build-time MathML.
- **Stretchy delimiters:**
  - The parentheses around V_old/V_new stretch correctly with Noto.
  - **Without a MATH-table font they stay text-size** and look broken. This confirms the font must be bundled (Android has none, research/22 §2.2).
- **Superscripts / sub-superscripts:** fine with Noto (V²_base stacks, e^(−3R/X) clear).
- **Font look:**
  - Noto Sans Math's italic capital I has serifs (by design, to tell it from l). It matches the sans UI better than KaTeX's TeX look.
  - `font-family: math` on this Linux box mixed serif digits with sans italics, which looks inconsistent. That case is not representative of Android.
- **RTL behaviour:**
  - In every MathML variant the isolated formula sits at the right place in the Arabic sentence, reads LTR inside, and is never broken across lines.
  - `math` computed `direction` was `ltr` in all cases.
  - **KaTeX HTML is the exception:** KaTeX inserts break opportunities after `=` and `+`. Inside RTL paragraphs long formulas were split: "Z_new =" ends one line and "Z_old(…)…" starts the next, and κ split after "+".
  - Fix if KaTeX HTML is ever used: `.katex { white-space: nowrap }` (or `display: inline-block`).

**Verdict:** this confirms research/22 §2.5, with two additions:
- (a) also bundle Temml's prime font + CSS;
- (b) render any formula containing a fraction in display mode.

Still unmeasured: a real Android WebView (research/22 open question 4).

## B2. SVG vs Canvas2D frame cost under 4× CPU throttling

**Setup:**
- Page: `$R2/b2/bench.html`. Runner: `$R2/scripts/b2-run.cjs`. Results: `$R2/b2/results-headless.json`.
- Plain HTML, no framework. Each rAF:
  - (a) moves **6 phasor arrows** (line + arrow-head path + label) and an angle arc;
  - (b) rebuilds **4 waveform `d` strings × 500 points** (`toFixed(1)`);
  - (c) does both.
- Mobile context 412×860 at DPR 2.
- CDP `Emulation.setCPUThrottlingRate` at 1 and 4.
- Measured over 5 s after 1 s warm-up: rAF interval, JS callback time, and CDP `Performance.getMetrics` deltas (TaskDuration, ScriptDuration, LayoutDuration, RecalcStyleDuration) per frame.

**Results [measured]:**

| Throttle | Tech | Scene | fps | p95 frame interval | JS in rAF (ms) | Main-thread task / frame (ms) | of which layout + style (ms) |
|---|---|---|---|---|---|---|---|
| 1× | SVG | phasor | 60.2 | 16.7 | 0.11 | 0.70 | 0.17 |
| 1× | SVG | 4×500 waves | 60.2 | 16.7 | 0.53 | 0.94 | 0.09 |
| 1× | SVG | both | 60.0 | 16.8 | 0.69 | 1.45 | 0.24 |
| 1× | Canvas | both | 60.0 | 16.7 | 0.15 | 3.00 | 0 |
| **4×** | **SVG** | phasor | 60.2 | 16.7 | 0.50 | 3.12 | 0.89 |
| **4×** | **SVG** | 4×500 waves | 60.2 | 16.8 | 2.50 | 4.37 | 0.52 |
| **4×** | **SVG** | **both** | **60.2** | **16.8** | **3.86** | **7.80** | **1.43** |
| 4× | Canvas | phasor | 60.2 | 16.8 | 0.21 | 3.79 | 0 |
| 4× | Canvas | 4×500 waves | 60.4 | 16.7 | 0.35 | 10.41 | 0 |
| 4× | Canvas | both | 60.0 | 16.7 | 0.55 | 12.84 | 0 |

**Reading:**
- Both hold 60 fps.
- SVG's worst case uses **~47 %** of the 16.7 ms budget at 4×. Most of it is building the 2,000-point `d` strings (2.5 ms). Dropping `toFixed` or decimating to ~250 points would roughly halve that.
- Canvas's JS is cheaper, but its rasterisation runs on the **main thread** in this GPU-less headless Chromium, so its total main-thread cost is higher (12.8 ms).
- SVG rasterisation happens off the main thread and is not counted. On a phone with GPU raster canvas would be cheaper than shown.
- So treat this as "SVG is comfortably inside budget", not as "canvas is slower".
- This confirms research/22 §3.1 for the 4×-throttled case. Screenshot of the scene: `$R2/b2/shot-svg.png`.

## B3. Lighthouse on the current app

**It runs here.**
- Tool: lighthouse 13.7.0 (Apache-2.0) from `$R2/b1/node_modules`, `CHROME_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, `--chrome-flags="--headless=new --no-sandbox"`.
- No `playwright install` needed.
- Build: `npx vite build --outDir $R2/dist` from the repo. Built in 2.5 s; repo untouched.
- Served by `$R2/scripts/serve.cjs`: gzip for text, immutable cache for `/assets/`.
- Throttling: simulated mobile (150 ms RTT, 1.6 Mbps, 4× CPU).

**Getting an Arabic run.** The app picks its language from `navigator.language` (`src/i18n/i18n.ts`). `--lang=ar` alone did **not** change it under Lighthouse. Adding `--accept-lang=ar-SA,ar` and `LANG=ar_SA.UTF-8` did, which was checked by the Arabic font requests.

| Run | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | SI | Bytes | Fonts |
|---|---|---|---|---|---|---|---|---|---|---|---|
| EN mobile ×3 | **97 / 97 / 97** | 100 | 100 | 100 | 0.9–1.5 s | **2.5 s** | 40–110 ms | 0 | 1.3–1.5 s | 217 KiB | 4 files, 73.8 KiB |
| AR mobile ×3 | **93 / 93 / 92** | 100 | 100 | 100 | 0.9–1.5 s | **3.3 s** | 40–50 ms | 0 | 1.2–1.5 s | 347 KiB | 7 files, 204.1 KiB |
| AR desktop | 100 | 100 | — | — | 0.2 s | 0.7 s | 0 | 0.012 | 0.4 s | 347 KiB | |

**Requests on the home page:**
- HTML 0.7 KiB
- `index-*.js` 116.6 KiB
- `index-*.css` 25.3 KiB
- Plex Sans Arabic arabic 400/600/700: 42–45 KiB each
- Plex Sans Arabic latin 400/600/700: 19–20 KiB each
- Plex Mono latin 600: 15.5 KiB
- icon.svg

**Main opportunities (both languages):**
1. **Unused JavaScript ≈ 54 KiB** of the entry chunk (est. 300–550 ms). This is the case for lazy routes and for keeping labs out of the entry (research/22 §5).
2. **Render-blocking CSS** (`index-*.css`, 25 KiB), est. 150–300 ms on FCP/LCP.
3. **Unused CSS ≈ 22 KiB.**
4. **Arabic LCP:**
   - LCP element is `p.lead`, the hero subtitle.
   - Phases: TTFB 4 ms, then 464 ms element render delay in the trace. In the simulation, the three Arabic weights add ~130 KiB on 1.6 Mbps.
   - Fewer Arabic weights, or `<link rel="preload">` of `arabic-400` only, are the levers.
5. TBT is already low (≤ 110 ms) and CLS is 0. Accessibility scores 100 with no failing audits.

Reports: `$R2/lh-mobile.report.html` (EN), `$R2/lh-mobile-ar2.report.html` (AR), plus JSON runs `$R2/lh-{en,ar}-run{2,3}.json` and `$R2/lh-ar-desktop.json`. `@lhci/cli` was not tried. Plain `lighthouse` is enough to script a budget check.

## B4. Font diet (computed from `$R2/dist/assets`, current build; repo unchanged)

Totals: 64 font files = **1,118.1 KiB**, of which **woff2 533.2 KiB** (32 files) and **woff 584.9 KiB** (32 files). These figures are in KiB; research/22's "592 + 656" came from an earlier build or a different unit.

**woff2 by family and subset (KiB):**

| Family | arabic | latin | latin-ext | cyrillic | cyrillic-ext | vietnamese | math | symbols | Total |
|---|---|---|---|---|---|---|---|---|---|
| IBM Plex Sans Arabic (4 weights) | 173.9 | 77.4 | 25.8 | — | — | — | — | — | 277.1 |
| IBM Plex Mono (500, 600) | — | 29.8 | 27.1 | 17.4 | 14.3 | 12.7 | — | — | 101.3 |
| Noto Sans Arabic (400, 700) | 96.7 | 20.9 | 12.8 | — | — | — | 15.2 | 9.2 | 154.8 |

**Savings, cumulative [derived]:**

| Step | Saves | Remaining |
|---|---|---|
| A. Drop all `.woff` (keep woff2; every target browser and Android WebView supports woff2) | **584.9 KiB** | 533.2 KiB |
| B. Also drop subsets other than arabic + latin (Plex Mono cyrillic/cyrillic-ext/vietnamese/latin-ext 71.5; Plex Sans Arabic latin-ext 25.8; Noto latin-ext 12.8 + math 15.2 + symbols 9.2) | **134.5 KiB** | 398.7 KiB |
| C. Also drop Noto Sans Arabic (arabic 96.7 + latin 20.9) | **117.6 KiB** | **281.1 KiB** (−75 %) |
| (Optional) D. Drop Plex Sans Arabic 500 + 600 weights (arabic 44.2 + 44.6, latin 19.6 + 20.0 KiB; their latin-ext files were already removed in B) if the design can live with 400/700 | ≈ 128 KiB | ≈ 153 KiB |

What users download at runtime is far smaller (unicode-range): EN 73.8 KiB, AR 204.1 KiB (B3). A–C matter mostly for **APK size and any service-worker precache** (research/22 §E4). D would also cut Arabic LCP.

**Hidden dependencies found while computing this (must handle before step B/C):**
- **Greek letters come from Noto.** `src` contains Ω (10×), θ (7×), κ, Δ, π, α, Σ, ω. IBM Plex Sans Arabic has no Greek. `--sans` falls back to `'Noto Sans Arabic'`, whose fontsource **"math" subset (U+0391–03C9, U+2200–22FF …)** currently draws them.
  - If Noto is dropped, Greek falls to the system font. On Android that is Roboto, which is acceptable but a different style.
  - Alternative: keep only Noto's 400 "math" subset (≈ 7.6 KiB) or put the Greek into the Noto Sans Math subset used for formulas.
- `src/three/textures.ts:140` draws city labels with `"Noto Sans Arabic"` first, on canvas. Dropping it changes the 3D labels to Plex.
- `src/ui/Pages.tsx:167` credits only Noto Sans Arabic. If Noto is removed, the credit line must change. Plex (OFL) is not credited today.
- Plex Mono latin-ext is unused by current text: no character in U+0100–024F etc. was found in `src`.

---

## Sources

| ID | Source | Status | Used for |
|---|---|---|---|
| R2D-01 | Schneider Electric, "Distribution Transformers – EcoDesign Tier 2" (UK, Fast Trans / Unit Substation), brochure 998-21295210, via https://whitepaperseries.com/wp-content/uploads/2021/12/99780_99821295210_Transformers_Ecodesign_Tier2_GMA_Brochure4.pdf | **verified** (downloaded, pp. 10–11 read) | A1 P0, Pk, uk, R %, X % |
| R2D-02 | CNC Electric Group, "Power Transformer Catalogue", https://www.cncele.com/uploads/Power-Transformer-Catalogue.pdf | **verified** (S11, S13 tables) | A1 incl. I0 |
| R2D-03 | Siemens, "GEAFOL Neo / CARECO" brochure, https://assets.new.siemens.com/siemens/assets/api/uuid:87d559ac-1ef0-4230-bff6-8ecd2897827a/gzbianyaqi.pdf | **verified** (ordering data 10 kV/11 kV; uk merged cells inferred) | A1 incl. I0 |
| R2D-04 | Legrand, "Green T.HE" cast-resin transformer catalogue, https://nova4-hermes-trading-assets.s3.amazonaws.com/Docs/High-Efficiency-Green-Transformers.pdf | **verified** (third-party host; 12 kV-class tables) | A1 incl. Io |
| R2D-05 | Ellevio, "Technical specifications – oil immersed distribution transformers" v2.0, https://ellevio.se/globalassets/content/materialspecifikationer/transformatorer/technical-specifications-oil-immersed-distribution-transformers.pdf | **verified** | A1 utility values, uk, inrush limits |
| R2D-06 | xbrele.com / hengfengyou.com S11-M product pages | snippet-only | A1 cross-check of I0 |
| R2D-07 | IEC 60034-12:2016 (Ed. 3), full text at https://law.resource.org/pub/us/cfr/ibr/inc/iec/iec.60034-12.2016.pdf | **verified** (Tables 1–3, §6.1–6.2) | A2.2 |
| R2D-08 | ANSI/NEMA MG 1-2016 (Rev. 2018) Part 12, https://www.nema.org/docs/default-source/standards-document-library/mg-1-part-12-watermark.pdf | **verified** (12.35, 12.38.1, 12.39.1, 12.40.1) | A2.3 |
| R2D-09 | NRECA Business & Technology Strategies / TDEC, "Design Guide to Limit Objectionable Voltage Drop (Flicker)", Nov 2025, https://www.cooperative.com/people-networking/tdec/Documents/TDEC-Report-Flicker-Guide-Nov-2025.pdf | **verified** (p. 47 table, flicker-chart assumptions) | A2.1 starting pf |
| R2D-10 | Kohler Power Systems, "Sizing Generators for Motor Starting" white paper, https://resources.kohler.com/power/kohler/industrial/pdf/Sizing_Generators_for_Motor_Starting_WP.pdf | **verified** | A2.1 |
| R2D-11 | SKM Systems Analysis KB 36345, https://support.skm.com/KB/View/36345-induction-motor-default-starting-pf-and-lra | **verified** (text part; cites IEEE 399-1997 §9.5.2) | A2.1 |
| R2D-12 | ABB, "M3000 Motors for Process Industries", catalogue 07/2002, https://library.e.abb.com/public/5d0a1066e51d7d8cc1257b130056f4dd/Process%20motors%20GB%2007_2002.pdf | **verified** (4-pole 400 V 50 Hz table) | A2.4 fit inputs |
| R2D-13 | Powerside, "Safeguard Against Resonance with Low Voltage Detuned Capacitor Banks", https://powerside.com/wp-content/uploads/2026/06/Powerside-Application-Note-Safeguard-Against-Resonance-with-Low-Voltage-Detuned-Capacitor-Banks.pdf | **verified** | A3 tuning 3.78 (7 %) / 4.2 (5.65 %) |
| R2D-14 | Schneider Electric blog, "What are detuned reactors", https://blog.se.com/power-management-metering-monitoring-power-quality/2015/10/07/what-are-detuned-reactors | snippet-only | A3 "< 90 % of dominant harmonic" |
| R2D-15 | Saudi Cable Company, "Medium Voltage Cables Catalogue", https://www.saudicable.com/wp-content/uploads/2026/06/MV-CATALOGUE-NEW.pdf (= research/11 S-24) | **verified** (electrical pp. 70–76, 151–157) | A4 MV R/X |
| R2D-16 | Saudi Cable Company, "Low Voltage Cables Catalogue" (2026), https://www.saudicable.com/wp-content/uploads/2026/06/LV-CATALOGUE-NEW.pdf | **verified** (pp. 57–72, volt-drop 60 Hz; no alfanar content) | A4 LV R/X/ampacity |
| R2D-17 | Pedra et al., double-cage parameter estimation from manufacturer data (UPCommons) | not accessible (HTTP 403) | A2.4 (not used) |
| R2D-18 | npm packages measured locally: temml 0.14.0 (MIT), katex 0.19.1 (MIT), @fontsource/noto-sans-math 5.3.0 (OFL-1.1), lighthouse 13.7.0 (Apache-2.0); fonttools (pip) | **verified** (installed, package.json read) | B1, B3 |
| R2D-19 | industrialmonitordirect.com KB, "Induction motor starting power factor" (cites IEEE 141-1993) | snippet-only, low-quality host | A2.1 (context only) |

Not used (rule): an alfanar LV cable catalogue appeared in search results and was deliberately not opened.

---

## Remaining unknowns

1. **Tier 2 / modern-core I0** for 1000 kVA oil units: no verified public value; only S11/S13 (0.6–0.7 %) and cast resin. A Schneider Minera or Hitachi Energy datasheet PDF was blocked (403) or lacked I0.
2. **13.8 kV-specific datasheets** (Um 17.5 kV) for 500/1000/1500 kVA from a non-alfanar maker. All data here is 10–11 kV class.
3. **Starting pf primary text:** IEEE 399 §9.5.2 and IEEE 141 tables were not read directly (paywalled). Only secondary sources (SKM) and the NRECA table were read.
4. **Double-cage fit uniqueness:** our parameter set depends on the s_b ≈ 0.06 assumption and the 30 % mechanical+core loss split. A manufacturer torque–speed curve (ABB/WEG datasheet curve for the same frame) would pin it down.
5. **IEC 60034-12 Ed. 4 (2024)** table values: not checked against Ed. 3.
6. **h_r = √(S_sc/Q_c)** is not cited from a manufacturer guide; it is derived. The ECI note Cu0108 is the likely citable source but returned HTML.
7. **DPS LV K constants** (R ≈ 0.11 Ω/km for 4×300 Al): which conductor temperature or pf SEC assumed is still unknown.
8. **SCC LV reactance table** does not print the frequency, and gives copper only. Aluminium sector cables are assumed similar.
9. **B1 on a real Android WebView** (Capacitor) and on TalkBack: not possible here.
10. **B2 with GPU raster** (real phone): canvas numbers here are pessimistic; SVG raster cost is not counted.
11. **B3:** Lighthouse scores are for the home page only, on a local server (TTFB ≈ 4 ms). The production host's TTFB and caching were not measured.

## Decisions this enables

1. **Transformer lab presets:**
   - 1000 kVA defaults: Pk 7.6 kW, P0 0.69 kW, r = 0.0076 pu, x = 0.0469 pu [R2D-01], with I0 slider 0.3–1.0 % (default 0.7 % [R2D-02]).
   - Offer a "SEC maximum" preset from research/20 C4.5 and a "Tier 2" preset from R2D-01.
   - Label Pk reference temperature (75 °C oil / 120 °C cast resin).
2. **Motor-start lab:**
   - Replace the "NOT FOUND" starting pf with the NRECA table (0.54 → 0.25 by hp) and a 0.2 "study default".
   - Ship the A2.4 double-cage set as the 75 kW reference motor.
   - Show the IEC design N minimum torque line and the 1.3 × quadratic-load rule as overlays.
   - Drop the hand-tuned interpolation recommended in research/21 D4.3.
3. **Cable lab:**
   - Embed the SEC DPS R/X table with the corrected header (**R_AC at 90 °C**) and the corrected 4×95 Al row (R_DC 0.320 / R_AC 0.411).
   - Use SCC's catalogue + factors as a second, independently checked rating path (agreement within 5 %).
4. **PF lab:** if resonance is shown, use h_r = √(S_sc/Q_c) and 60 Hz tuning frequencies (7 % → 227 Hz). No new data dependency.
5. **Math pipeline:**
   - Adopt build-time Temml → MathML.
   - Bundle the Noto Sans Math subset (start with the 48.8 KB broad set and trim later), plus Temml.woff2 (9.4 KB) and the Temml CSS rules.
   - Render formulas with fractions in display mode.
   - Never ship KaTeX HTML inside RTL text without `nowrap`.
6. **Diagrams:** go ahead with hand-rolled SVG for the phasor and waveform labs. Budget: ≤ ~2,000 path points per frame keeps the 4×-throttled main thread under 8 ms.
7. **Quality gate:**
   - Lighthouse 13.7 runs headless here, so a scripted check is feasible: Perf ≥ 90 for **both** EN and AR (run AR with `--accept-lang=ar-SA` + `LANG`), and A11y = 100.
   - The current baseline already passes: AR 92–93, EN 97.
   - Lab code must not land in the entry chunk (54 KiB is already unused at first load).
8. **Font diet (when the team chooses):**
   - Do A (drop woff) and the Plex Mono non-Latin subsets first: zero visual risk, −656 KiB from the build.
   - Decide Noto removal together with a Greek-glyph plan (keep Noto's math subset, or move Greek into the math-font subset) and the 3D-label font and credits.
   - Consider limiting Plex Sans Arabic to 400/700 to cut Arabic LCP.
