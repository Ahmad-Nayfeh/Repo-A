# 24 — Round 2: standards check (Tayyar / تيّار)

Date: 2026-12-04. Scope: settle the standards questions left open in research/20 (AC-xx), research/21 (FP-xx), research/02, 03, 10 and SOURCES.md.

New source IDs are **[STD-xx]**, listed in the table at the end. Older IDs (FP-, AC-, K2-, KSA-) refer to SOURCES.md, research/20 or research/21.

**Status words:**
- **verified**: I read the text myself (PDF text extract or page image).
- **verified-secondary**: I read the text, but it is a vendor, university or third-party summary, not the standard.
- **snippet-only**: I saw only a search snippet, or the page would not load.
- **memory**: a value I believe is right but could not find in any source this round. It is shown only so it can be checked. Do not ship it.

Two IEC texts are now readable in part. The iTeh / SIS / VDE preview PDFs of several standards include more than the front matter:
- IEC 60364-4-41 previews include **Table 41.1 itself**, for both 2005 and AMD1:2017.
- **The SEC website now hosts a new Saudi Arabian Distribution Code, "Version: June 2026"**, approved by SERA. That one document settles items 2, 5 (in part) and 6.

---

## Headline results

| # | Question | Answer | Status | Confidence |
|---|---|---|---|---|
| 1a | IEC 60909-0 LV c, +6 % tolerance | cmax **1.05**, cmin **0.95** | verified-secondary (4 independent sources agree) | high |
| 1b | IEC 60909-0 LV c, +10 % tolerance | cmax **1.10**, cmin **0.90** (2016 and 2026). The 0.95 seen in some sources is most likely the 2001 table | verified-secondary (DIgSILENT FAQ citing the 2026 Table 1, AES 2026 summary, Electrisim, pandapower code) | medium-high |
| 1c | MV/HV c | cmax **1.10**, cmin **1.00** | verified (1988 via IS 13234) + secondary for 2016/2026 | high |
| 1d | 2026 Ed. 3.0 | Exists (2026-07). Changes listed: "restructuring and complementing of the clauses, especially … Clause 6" and "restructuring of subscripts" | verified [STD-01] | high |
| 1e | KT | Max case only (min case: correction factors = 1). Also applied to the transformer's negative- and zero-sequence impedances, not to 3ZN | secondary [STD-05][STD-07] | medium |
| 1f | Ith m factor | Depends on f: use f = 60 Hz for KSA. Normative formulas are in Annex A (2016) / Annex B (2026) | verified (clause and annex locations) + code | high |
| 2 | SEC LV tolerance | **±5 %** (Distribution Code June 2026, PC.5.1.3.3 and Table 3) → use the "+6 %" row: **cmax 1.05, cmin 0.95** | verified [STD-17] | high |
| 3 | Table 41.1 | TN a.c. 0.8 / 0.4 / 0.2 / 0.1 s; TT a.c. 0.3 / 0.2 / 0.07 / 0.04 s. TN d.c. at 120–230 V changed **5 s → 1 s** in AMD1:2017. Scope ≤ 32 A (2005) → ≤ 63 A with sockets / ≤ 32 A fixed (2017) | **verified (primary)** [STD-09][STD-10] | high |
| 4 | Voltage-drop limits | IEC 60364-5-52 AMD1:2024 keeps Annex G / Table G.52.1, and clause 525 now points to the annex. Values 3/5 % (public LV) and 6/8 % (private) are verified only as Schneider "typical values". SBC 401:2007 recommends ≤ 4 % | partly verified | medium |
| 4b | D1 vs 2001 method D | **The 2009 D1 values are 4–8 % lower** than the 2001 "method D" values used in research/20 Table A (Cu XLPE 3-core 240 mm²: 324 A vs 351 A) | verified-secondary [STD-14] vs [AC-06] | medium-high |
| 5 | Saudi public LV earthing | **Functionally TN-C-S**: multiple-earthed 4-wire neutral, and the customer earth terminal is short-linked to the neutral in the SEC meter box. The words "TN-C-S" / "PME" never appear in SEC text | verified [STD-17 CC.6.7.2][STD-18 §1.4.1, §8.3, Fig 15] | high (arrangement); the name is an inference |
| 6 | Distribution Code PF, motor starting, voltage steps | PF **≥ 0.95 lagging** (MV customers, and LV only where the DSP requires it), 15-min averages, no leading PF. RVC: MV 5 % (≤ 4/day), 4 % (≤ 2/h and > 4/day), 3 % (2–10/h). LV: 3.3–6 % per IEC 61000-3-3. The old DPS "7 %, ≤ 3/day" has no counterpart in the 2026 code | verified [STD-17 PC.5.2.5, PC.5.1.7] | high |
| 7 | IEC 61000-3-3 limits | Current edition 3.2 (2013 + A1:2017 + A2:2021). The 2013 technical change is "takes account of IEC 61000-4-15:2010" only. The clause-5 numbers (dc 3.3 %, dmax 4/6/7 %, Pst 1.0, Plt 0.65) are not seen in Ed. 3 text, and are carried from the 1994+A2 text. The scope is 220–250 V **at 50 Hz** | partly verified | medium-high |
| 8a | gG fuse conventional currents and gates | Inf 1.25·In, If 1.6·In for 16 A ≤ In; 1 h (≤ 63 A), 2 h (≤ 160 A), 3 h (≤ 400 A), 4 h (> 400 A); full gate table 16–1250 A | verified (IEC 269-1:1986 via IS 13703-1); gates unchanged per Mersen 2012 spot checks | high (≥ 16 A); < 16 A rows unverified |
| 8b | IEEE C37.112-2018 constants | Same A, B, p as 1996: MI 0.0515/0.114/0.02, VI 19.61/0.491/2, EI 28.2/0.1217/2 | snippet-only / secondary | medium |

---

## 1. IEC 60909-0: voltage factor c, KT, κ, Ith

### 1.1 Editions (verified)
- **Ed. 1 2001.** Replaced by Ed. 2.
- **Ed. 2.0 2016-01** [STD-02].
  - Foreword: "This second edition cancels and replaces the first edition published in 2001."
  - Significant changes: "a) contribution of windpower station units … b) contribution of power station units with ful size converters … c) new document structure."
  - **No change to c is listed.**
- **Ed. 3.0 2026-07** [STD-01].
  - Foreword: "This third edition cancels and replaces the second edition published in 2016 … a) restructuring and complementing of the clauses, especially restructuring and updating of Clause 6. b) restructuring of subscripts."
  - Scope: still LV and HV three-phase AC at 50 Hz or 60 Hz. Systems ≥ 550 kV with long lines are excluded. New sentence: it "does not distinguish between grid-forming and grid-following converters."
  - The Introduction says results can feed IEEE 1584 arc-flash calculations.
- **IEC TR 60909-4:2021** (worked examples) was revised for "adaption to IEC 60909-0:2016" [STD-03]. It is the place to get golden numbers once a copy can be read.
- **pandapower** (research/21 [FP-02]) cites the 2016 edition, not 2026.

### 1.2 Where the relevant items sit (verified from the two tables of contents)

| Item | 2016 (Ed. 2) | 2026 (Ed. 3) |
|---|---|---|
| Table 1 voltage factor c | in 5.3.1 "Equivalent voltage source", p.22 | in 5.2.2, p.23 |
| KT (network transformers) | 6.3.3 "Impedance correction factors for two- and three-winding network transformers" | 6.3.3, same title. The KT formula becomes Formula (17) (was 12a) [STD-05] |
| Max / min currents | 7.1.2 "Maximum and minimum short-circuit currents" | 7.1.2 max / **7.1.3 min** |
| Peak current, single-fed (κ = 1.02 + 0.98·e^(−3R/X)) | 8.1.1 | 8.1 (κ is Formula (60) [STD-05]) |
| Peak current, meshed (methods A/B/C) | 8.1.2 "Multiple-fed short circuit" | 8.2 "Multiple-fed three-phase short circuits" |
| κ figure | Figure 12 | Figure 10 |
| Ith and Joule integral | Clause 14 | Clause 14 |
| m and n formulas | **Annex A (normative)** | **Annex B (normative)** |
| m, n figures | Figures 18, 19 | Figures 16, 17 |

### 1.3 Voltage factor c (Table 1)
- **What the standard text (not read) is reported to say:**
  - **DIgSILENT FAQ** [STD-04], now citing "IEC 60909-0:2026 Page 23 Table 1 – Voltage factor c": "For networks with a tolerance of 6% … cmax=1.05 and cmin=0.95. For networks with voltage tolerance of 10% cmin is set to 0.90 and cmax to 1.1." An earlier search snippet of the same FAQ cited "2016 Page 22 Table 1". Both page numbers match the verified tables of contents.
  - **AES Innovation 2026 summary** [STD-05] lists under "What remains unchanged": "1.05 (±6%) or 1.10 (±10%) for maximum current at low voltage … 0.95 or 0.90 for minimum current respectively; 1.10 and 1.00 above 1 kV (Table 1)."
  - **Electrisim cheat sheet** [STD-06]: LV +6 % 1.05 / 0.95; LV +10 % 1.10 / 0.90; > 1 kV 1.10 / 1.00.
  - **pandapower code** [STD-07][FP-02]: `lv_tol_percent=10` gives c_min 0.9.
- **Contrary sources:** the pandapower paper (arXiv 1802.01502) prints 0.95 for both tolerances, and mycableengineering does too. Both are probably copying the **2001** table, which (from memory, not verified) had a single LV cmin of 0.95.
- **Verdict for 2016 and 2026:** cmin(LV, +10 %) = **0.90**. Status verified-secondary, confidence medium-high.
- **Pre-2001 (IEC 909:1988, via IS 13234:1992) [STD-08], verified:**
  - Table I splits LV into "230 V/400 V" and "Other voltages". The values are in research/21 [FP-01].
  - The 1988 text explains the choice: "the highest voltage in a normal system does not differ, on average, by more than +5 % (LV) or +10 % (HV) approximately from the nominal voltage."
  - Note "cUn should not exceed the highest voltage Um" (kept in later editions).
- **Note on copies seen but not used:** a pdfcoffee/kupdf copy of the 2016 text appears in search snippets showing "1,10 … 0,90". These are unauthorised copies, so I did not open them, and they are not cited as evidence.

### 1.4 KT = 0.95·cmax/(1 + 0.6·xT)
- **Formula:** unchanged 2016 → 2026, Formula 12a → Formula 17 [STD-05], secondary.
- **Second KT formula removed:** the optional formula for known long-term pre-fault operating conditions is "not included in the new edition; only the basic formula remains" [STD-05], secondary.
- **Max only:** the 2026 summary says the "Basic conditions for minimum short-circuit current: correction factors are taken as 1" (clause 7.1.3) [STD-05]. pandapower applies KT only for `case="max"` [STD-07]. Status: secondary, two independent sources. Confidence medium-high.
- **Zero sequence:** pandapower also multiplies KT into Z0T, and leaves an NER (3ZN) uncorrected [FP-02].
  - From memory, the 2016 text says KT "shall also be applied to the negative-sequence and the zero-sequence impedance", and that star-point impedances enter as 3ZN "without correction factor".
  - **Not verified in text.** Confidence medium.
- **cmax in KT:** the value for the LV side of the transformer, so it depends on the LV tolerance (pandapower; research/21 §D1).

### 1.5 κ methods
- **Single-fed:** κ = 1.02 + 0.98·e^(−3R/X). Verified in the 1988 text [FP-01]. The 2016 / 2026 locations are given in §1.2.
- **Method B, 1988 text (verified)** [STD-08]:
  - "κ = 1.15·κb, where 1.15 is a safety factor to cover inaccuracies caused by using the ratio R/X from a meshed network reduction with complex impedances … In low-voltage networks the product 1.15κb is limited to 1.8 and in high-voltage networks to 2.0."
  - **There is no R/X < 0.3 exemption in 1988.**
- **R/X < 0.3 exemption (2001+):** pandapower drops 1.15 when **any** parallel path to the bus has R/X < 0.3 (`_kappa_method_b`) [STD-07].
  - From memory, the 2001/2016 wording is "if R/X remains smaller than 0.3 in **all** branches, it is not necessary to use the factor 1.15". That would be a different condition from pandapower's "any".
  - Status: **memory, unverified.** Treat the exemption as non-normative until read.
- **Method C (verified 1988):** fc = 20 Hz for 50 Hz systems and **24 Hz for 60 Hz systems**; R/X = (Rc/Xc)·(fc/f) [STD-08]. pandapower is the same [STD-07].
- **R/X constant (2026 summary [STD-05], secondary):** 2026 keeps 0.42 "only for the imaginary resistance used in the calculation of the peak current coefficient (6.9.3 and 8.1)" and uses 0.4 for the equivalent group impedance. This concerns motor groups, not our radial labs.

### 1.6 Ith, m and n (60 Hz)
- **Formulas:**
  - Ith = I″k·√(m + n).
  - m = [e^(4·f·Tk·ln(κ−1)) − 1] / [2·f·Tk·ln(κ−1)]. **f appears explicitly.**
  - n = 1 far from generators.
- **Status:**
  - The location of the formulas is verified (Annex A 2016 / Annex B 2026, normative).
  - The formula text is from pandapower `_calc_ith` [STD-07], which **hard-codes f = 50** and sets m = 0 for κ > 1.99.
- **Numeric check** (research/21 §D1, 0.2 s): κ = 1.746 gives Ith/I″k 1.0820 at 50 Hz vs **1.0687 at 60 Hz**.
- **Lab rule:** compute m with f = 60 in our own code. Do not take pandapower Ith as golden for KSA.
- IEC 865 (1986, IS 13235) gives m and n as figures only (not opened as images).

---

## 2. SEC LV voltage tolerance → choice of c (verified)

**Saudi Arabian Distribution Code, Version June 2026** [STD-17]. Prepared by Saudi Energy, Marafiq and SPARK; approved by SERA.

- **PC.5.1.3.1 Table 3 "Standard Service Voltage"**, 10-minute RMS values:

  | Nominal | Lowest | Highest |
  |---|---|---|
  | 220/127 V | 209/120 V | 231/134 V |
  | 400/230 V | 380/218.5 V | 420/241.5 V |
  | 13.8 kV | 13.1 kV | 14.5 kV |
  | 33 kV | 31.4 kV | 34.7 kV |
  | 69 kV | 65.5 kV | 72.5 kV |

  - Note: the change from 220/127 V to 400/230 V "will be completed in accordance with Council of Ministers No. (782) dated 08/11/1446H".
- **Table 4 "Non-Standard Voltage":** 380/220 V (360/209–400/231 V), 11 kV, 34.5 kV.
- **PC.5.1.3.3:** "the voltage variation at all points in the Distribution System, including the Connection Point of the Users, shall remain within the normal voltage variation of **±5%** of the nominal MV and LV voltage levels."
- The same ±5 % table appears in the SEC PV standard [KSA-01] (re-read this round: Table 3, §6.9.7.1), citing the 2008/2018 code.
- **Decision for c:**
  - SEC LV upper tolerance is +5 %, which is inside the IEC "+6 %" class. So **LV cmax = 1.05, cmin = 0.95**. MV stays at cmax 1.10 / cmin 1.00.
  - Show 1.10 / 0.90 as the "IEC 60038 ±10 % (230/400 V)" alternative, with the edition named.
  - Confidence high on the SEC band. Medium-high on the mapping, which is my reading of the Table 1 footnotes as described by secondary sources.
- **Bonus data from the same code:**
  - **Frequency** (PC.5.1.2.1): nominal 60 Hz, "nominal fluctuation between 59.9Hz and 60.1Hz", exceptionally 57.0–62.5 Hz.
  - **Design fault levels** (PC.5.2.9 Table 12), RMS symmetrical:

    | Connection | Load size | Fault level |
    |---|---|---|
    | 220/127 V | ≤ 152 kVA | 21 kA |
    | 220/127 V | ≥ 152 kVA | 45 kA |
    | 400/230 V | ≤ 500 kVA | 20 kA |
    | 400/230 V | ≥ 500 kVA | 30 kA |
    | 11 / 13.8 kV | all | **20 kA** |
    | 33 / 34.5 kV | all | 16 kA |
    | 69 kV | all | 31.5 kA |

    "IEC 60909 shall be used as the reference standard"; preferred rated short-circuit duration 1 s.
  - Research/21 used 21 kA for 13.8 kV equipment. **The 2026 code says 20 kA.**

---

## 3. IEC 60364-4-41: disconnection times (verified primary text)

### 3.1 Edition 5.0 2005-12 [STD-09] (iTeh sample includes the clause)
- **411.3.2.2:** "The maximum disconnection time stated in Table 41.1 shall be applied to final circuits not exceeding 32A."
- **Table 41.1 – Maximum disconnection times (s):**

  | System | 50 < U0 ≤ 120 V a.c. | d.c. | 120 < U0 ≤ 230 V a.c. | d.c. | 230 < U0 ≤ 400 V a.c. | d.c. | U0 > 400 V a.c. | d.c. |
  |---|---|---|---|---|---|---|---|---|
  | TN | 0.8 | Note 1 | 0.4 | **5** | 0.2 | 0.4 | 0.1 | 0.1 |
  | TT | 0.3 | Note 1 | 0.2 | 0.4 | 0.07 | 0.2 | 0.04 | 0.1 |

  - Table text: "Where in TT systems the disconnection is achieved by an overcurrent protective device and the protective equipotential bonding is connected with all extraneous-conductive-parts within the installation, the maximum disconnection times applicable to TN systems may be used."
  - "U0 is the nominal a.c. or d.c. line to earth voltage."
- **411.3.2.3:** TN, "not exceeding **5 s** … for distribution circuits, and for circuits not covered by 411.3.2.2."
- **411.3.2.4:** TT, "not exceeding **1 s**" for the same circuits.
- **411.4.4 (TN):** **Zs × Ia ≤ U0**.
  - Ia is the current giving operation within the 411.3.2.2/3 time.
  - With an RCD, Table 41.1 times "relate to prospective residual fault currents significantly higher than the rated residual operating current of the RCD (typically 5 IΔn)".
- **411.4.5:** "A residual current protective device (RCD) shall not be used in TN-C systems." In TN-C-S, no PEN on the load side of an RCD.
- **411.5.2:** "Generally in TT systems, RCDs shall be used for fault protection."
- **411.5.3:** **RA × IΔn ≤ 50 V**, "Where RA is not known, it may be replaced by ZS."
- **411.5.4:** with an overcurrent device in TT, Zs × Ia ≤ U0, where Zs includes both electrodes.
- **411.4.1 Note 1 (useful for the PEN lab):** example supply conditions are "the PEN is connected to earth at a number of points" and **RB/RE ≤ 50/(U0 − 50)**.
- **2005 changes vs 2001** [STD-26]: "disconnection requirements for TT systems clarified; IT systems considered more fully; … additional protection of socket-outlets by means of a 30 mA RCD".

### 3.2 Amendment 1:2017 [STD-10] (SIS preview, verified)
- **New 411.3.2.2:** final circuits with rated current not exceeding "**63 A with one or more socket-outlets, and 32 A supplying only fixed connected current-using equipment**."
- **New Table 41.1:** identical to 2005 **except TN d.c. at 120 < U0 ≤ 230 V = 1 s** (was 5 s). Footnote a: "Disconnection may be required for reasons other than protection against electric shock."
- **411.3.3** (renamed): 30 mA RCD for a.c. socket-outlets ≤ 32 A for ordinary persons, and for outdoor mobile equipment ≤ 32 A.
- **411.6.2 (IT first fault):** **RA × Id ≤ 50 V**, with a new note that touch voltage is not limited in d.c. IT systems.
- **411.6.3.1:** first fault indicated by IMD (optionally with IFLS) or RCM. 411.6.3.2 deleted.
- The current IEC state is 2005 + AMD1:2017 (consolidated Ed. 5.1).
- **Lab default:** use the 2017 scope wording. Note that SBC 401 still words it as "≤ 32 A" (below).

### 3.3 IT second fault
- **2005 Table 41.1 note (verified):** IT second-fault disconnection follows 411.6.4 "following the rules of this subclause". IEC removed the separate IT time table in 2005.
- **SBC 401:2007 (older IEC basis) [STD-11], verified:**
  - 41-3.1.5.5: groups/individual earthing → TT rules; collective → TN rules.
  - 41-3.1.5.6: **Zs ≤ √3·U0/(2·Ia)** (neutral not distributed); **Z′s ≤ U0/(2·Ia)** (neutral distributed).
  - Table 41-2 (s): 127/220 V 0.8 (no N) / 5 (N); 220/380 V 0.4 / 0.8.
  - This matches research/21 [FP-03] Table 5.
- **The 2005 411.6.4 wording is not read** (the 2005 / 2017 previews stop before it). From memory, the 2005 form is Zs ≤ U/(2Ia) and Z′s ≤ U0/(2Ia), with times per Table 41.1 (TN). This is the same formula, because U = √3·U0. **Memory only.**

### 3.4 Saudi Building Code SBC 401
- **SBC 401:2007 (English, first issue) [STD-11], verified (third-party host):**
  - **Table 41-1 "Maximum disconnecting times for TN systems": U0 127 V → 0.8 s; 220 V → 0.4 s**, "Values based on SASO 182".
  - 41-3.1.3.4: applies to final circuits supplying class I hand-held or portable equipment (the pre-2005 IEC scope).
  - 41-3.1.3.5: 5 s for distribution circuits.
  - Table 41-3 (special locations, 25 V): TN 127 V 0.35 s, 220 V 0.2 s.
  - **Note:** in the IEC 2005 table, U0 = 127 V falls in the 120–230 V band (0.4 s), but SBC 2007 gives 0.8 s.
- **SBC 401:2018:**
  - The PCIC paper [K2-19] (re-read) says SBC 401 Table 41-1 is aligned with IEC 60364-4-41, applied "to final circuits not exceeding 32A", with "a conventional disconnecting time not exceeding 5 s" for distribution circuits in TN, and the TT values per Sec. 411.3.2.2 (Table 41.1), 411.3.2.3 and 411.3.2.4.
  - That is the **2005** scope, not the 2017 63 A scope.
  - The 2018 table values themselves: **not read** (the rashud.com copy returns HTTP 502; only a pdfcoffee copy exists, not used).

---

## 4. IEC 60364-5-52: voltage drop (Annex G) and D1/D2

- **Current edition:** **IEC 60364-5-52:2009 + AMD1:2024 (CSV Ed. 3.1, 2024-11)** [STD-12], verified.
  - It keeps "Annex G (informative) Voltage drop in consumers' installations" with "Table G.52.1 – Voltage drop".
  - AMD1 change list: "Clause 525 introduces changes in the maximum value of voltage drop permitted between the origin of the consumer's installation and the equipment which should not be greater than that given in the relevant annex." Other listed changes: 521.4, 523.6 (harmonics), new 523.9, 526, 528, 529.
  - **No change to Annex B ampacity tables is listed.**
  - The 2009 edition "cancels and replaces the second edition, published in 2001".
- **Values of Table G.52.1:** not read in IEC text.
  - Schneider EIG (2009 chapter G, Fig. G25) [STD-13], verified-secondary, gives "typical values":

    | Supply | Lighting | Other uses |
    |---|---|---|
    | LV service from a public network | 3 % | 5 % |
    | Consumer MV/LV substation fed from public MV | 6 % | 8 % |

  - These match the research/20 snippet [AC-07]. Status: values medium-high; IEC-table status still secondary. Whether AMD1:2024 changed the numbers is **unknown**.
- **SBC 401:2007 52-5** [STD-11], verified: "It is recommended that in practice the voltage drop between the origin of consumer's installation and the equipment should not be greater than **4 %** of the nominal voltage of the installation." Motor starting and transients are excluded. This is the old IEC 60364-5-52:2001 cl.525 note.
  - The Distribution Code 2026 sets supply-side limits only (±5 %, PC.5.1.3).
- **D1/D2:**
  - 2009 split method D into **D1 = cables in ducts in the ground** and **D2 = buried directly in the ground**, with separate grouping tables B.52.19 (D1) and B.52.18 (D2) [STD-12, ToC].
  - Reference conditions: 20 °C ground, 2.5 K·m/W (B.52.15 / B.52.16).
  - Siemens SIMARIS note [STD-14] reproduces 2009 Tables B.52.3 / B.52.5 (XLPE 90 °C, 20 °C soil, 2.5 K·m/W, 3 loaded cores):

    | mm² | 16 | 25 | 35 | 50 | 70 | 95 | 120 | 150 | 185 | 240 | 300 |
    |---|---|---|---|---|---|---|---|---|---|---|---|
    | Cu D1 (ducts) | 75 | 96 | 115 | 135 | 167 | 197 | 223 | 251 | 281 | 324 | 365 |
    | Cu D2 (direct) | 84 | 107 | 129 | 153 | 188 | 226 | 257 | 287 | 324 | 375 | 419 |
    | Al D1 | 59 | 75 | 90 | 106 | 130 | 154 | 174 | 197 | 220 | 253 | 286 |
    | Al D2 | 64 | 82 | 98 | 117 | 144 | 172 | 197 | 220 | 250 | 290 | 326 |

  - **Compare research/20 "Table A"** (2001 method D via ABB [AC-06]): Cu 79 … 351, 396; Al 61 … 272, 308.
    - **2009 D1 is about 5–8 % lower** than the 2001 values (Cu 240: 324 vs 351).
    - 2009 D2 is about 6 % higher than 2001 D.
  - SIMARIS also states that DIN VDE 0298-4 method D and IEC D1 "are identical".
  - **Action:** relabel or replace research/20 Table A. Take the D1/D2 values above from a 2009 table, flagged "via Siemens SIMARIS note". Confidence medium-high: the transcription is clean, but it is a vendor copy.

---

## 5. Saudi public LV supply earthing arrangement

**Verdict:** SEC supplies a **4-wire LV network with a multiple-earthed combined neutral**, and **the consumer's earth terminal is bonded to the SEC neutral at the meter box**. By IEC 60364 definitions (TN-C-S = PEN in part of the system, separate N and PE after that point), this is **TN-C-S**, functionally the same as UK PME. No SEC, SERA or SBC text uses the words "TN-C-S" or "PME" for the public supply. The 2026 code leaves the arrangement to the DSP's connection offer.

**Evidence (all verified):**
1. **SDCS-03 Part-I Rev.01, "Distribution Network Grounding Construction Standard (Underground)", SEC, 12 Sep 2007** [STD-18]:
   - §1.4.1(b): "It is a 4-wire system and the LV neutral is multiple grounded at all cable terminations, at MV / LV substations, distribution pillars, and consumer locations."
   - §1.4.1(a): "Distribution transformers have DYn11 connections. The secondary side is solidly grounded and connected with MV grounding."
   - §1.4.2: metalwork "connected to system neutral at MV/LV substations, distribution pillars, and consumer locations".
   - §7.3: "LV neutral shall be grounded at LV panels, LV Distribution pillars, and SEC consumer interface points. The neutral of each LV feeder shall be grounded through minimum of 4 ground rods. These rods include the ground rods required to be installed at consumer premises."
   - **§8.3 LV metering:** "It shall be essential for the customer to provide grounding at his interface … The ground wire of the customer shall be connected to the ground terminal inside the meter box. **The ground terminal shall be short linked with the neutral.**" Up to four kWh meters per ground rod.
   - **Fig. 15** "Whole current kWh-meters grounding installation" (page image read): customer-side terminals 1-2-3-N-G with a "Short Link" N–G; "Customer Ground Wire (35 mm² bare copper)".
   - §5.2 (customer fed from transformer terminals): the customer's 35 mm² ground conductor "shall be connected to the neutral terminal of the transformer".
   - Recommended resistances: system ground 5 Ω, substations 5 Ω, arresters 5 Ω, LV pillar 10 Ω.
   - **Internal inconsistency:** §2.0 requires the LV neutral ground to be separated from MV equipment ground by ≥ 4 m, while §1.4.1(a) says the secondary is "connected with MV grounding". Keep this out of the lab.
2. **SDCS-02-02 Rev.02 (Nov 2021)** [STD-19] §4.18: "All meter boxes grounding shall be in accordance with SEC construction standard for grounding SDCS-03 Part 1." So the 2007 Part I is still the governing reference in 2021.
3. **Distribution Code June 2026** [STD-17]:
   - **CC.6.7.2 "Earthing of LV Metering Installations"** repeats the rule: "1. The User shall provide Earthing at its interface; … 4. **The Earthing terminal shall be short-linked with the neutral**; 5. Up to four Meters may be Connected to one Earth rod."
   - PC.5.2.1.1: "The Earthing arrangement provided at the Connection Point shall be defined by the DSP and stated in the offer of terms for connection and in the Connection Agreement."
   - Table 11: System earthing ≤ 5 Ω; distribution substations ≤ 5 Ω; surge arrestors ≤ 5 Ω; LV distribution panel ≤ 10 Ω.
4. **SEC PV standard [KSA-01] Annex C** (page images): 400/230 V and 220/127 V 4-wire star with an earthed N symbol; also a **3-wire 220 V** configuration (no neutral).
5. **SERA "Electrical Service Provision Guide" (دليل تقديم الخدمات الكهربائية, 2022)** [STD-20]:
   - Table 1, new service: item 8 "عمل التأريض" (earthing to be done).
   - Small loads: a breaker with earth-leakage sensitivity of at least 30 mA, and "at least one earth rod".
   - No TN/TT naming.
6. **SBC 401:2007** Chapter 31 lists TN-S / TN-C-S / TN-C / TT / IT with figures but **does not state the public-supply type**. 31-3.1 only requires the designer to "ascertain" supply characteristics.

**Lab default:** "TN-C-S (SEC: multiple-earthed neutral; customer earth short-linked to neutral in meter box — SDCS-03 Part I §8.3, Distribution Code CC.6.7.2)". Keep TT and IT selectable for teaching. The 3-wire 220 V legacy case has no neutral, so it cannot be TN-C-S at the customer. Flag it as out of scope.

---

## 6. Distribution Code: power factor, motor starting, voltage steps

### 6.1 Editions
| Edition | Notes | Status |
|---|---|---|
| Issue 01 Rev 00, Nov 2008 | Board resolution 29/18/04 | [KSA-04] |
| Issue 03 Rev 02, Oct 2018 | Cited by [KSA-01] | — |
| **Version June 2026** | Official PDF on se.com.sa, 198 pp. [STD-17]. PDF dated 16 Jul 2026 | **read this round** |

Under GC.5, the code applies to each User from its Connection Agreement, and Retrospective Modifications apply to existing equipment.

### 6.2 Power factor
- **PC.5.2.5 (2026):** "MV Customers, and LV Customers (only where required by the DSP), shall maintain a power factor of **not less than 0.95 lagging** at the Connection Point with the DSP, **measured as 15-minute averages**. No User shall operate with a leading power factor unless expressly agreed or instructed by the DSP." Generators must also not run leading unless permitted.
- **History:**
  - The PV standard [KSA-01] footnote cites the 2008/2018 clause as **DPC2.4** (verified clause number).
  - DPS 2004 §1.7: ≥ 0.85 lagging [AC-10].
  - Grid Code: 0.85 → 0.90 → 0.95 stepped from 21-10-1433 H [K2-01].
- **Lab:** the "SEC rule" card is now firm: **0.95 lagging, 15-min average, MV customers (LV only if required)**. The 0.90 tariff threshold from research/20 remains unverified (it is a tariff matter, not a code matter).

### 6.3 Rapid voltage change and motor starting (2026, verified)

**PC.5.1.7 Table 10** ("Emission limits for Rapid Voltage Changes (MV Users)", per IEC 61000-3-7):

| Number of changes n | Limit |
|---|---|
| n ≤ 4 per day | **5 %** |
| n ≤ 2 per hour and > 4 per day | **4 %** |
| 2 < n ≤ 10 per hour | **3 %** |

- **LV:** "LV Users shall not exceed rapid voltage changes in the range of **3.3% – 6%** of the nominal voltage, in accordance with IEC 61000-3-3, depending on the number of changes within a given time period."
- **PC.5.2.7:** disturbing loads "such as motors, welders" must comply per IEC 61000-3-7 and the SERA PQ Rules.
- **No explicit "motor starting dip ≤ 7 %, ≤ 3/day" clause** appears in the 2026 code. That rule is DPS 2004 §1.8.1 [K2-04] (verified 2004).
- **PV connection** [KSA-01] §6.9.7.2: connect/disconnect ≤ 3 %.
- **Lab:** replace "SEC 7 %" with the 2026 table. Keep DPS 7 % only as "SEC planning practice 2004".
  - Applied to research/21 §D4, the DOL 3.9 % dip at MV is **within the 4 % / 5 % bands** if the motor starts ≤ 2/h, or ≤ 4/day.

### 6.4 Flicker, unbalance, harmonics (2026, verified)
- **Flicker** (PC.5.1.6 Table 9): MV Pst ≤ 0.9, Plt ≤ 0.7; LV Pst ≤ 1.0, **Plt ≤ 0.8**. These are network limits, not the IEC 61000-3-3 equipment limit of 0.65.
- **Unbalance** (PC.5.1.5): MV NPS ≤ 1 %, LV ≤ 2 %. This settles the research/09 conflict.
- **THD planning levels** (Table 5): ≤ 1 kV 5 %; 11 / 13.8 kV **4.5 %** (research/09 had 4.0 %); 33–69 kV 3.7 %. Individual-order Tables 6–8 are in the code.

---

## 7. IEC 61000-3-3
- **Current text:** **Ed. 3.2 (2021-03) = 3rd ed. 2013 + AMD1:2017 + AMD2:2021**, plus a corrigendum on "Plt shall not be evaluated" in A.16 [STD-15], verified.
- **2013 technical change vs Ed. 2:** "a) This edition takes account of the changes made in IEC 61000-4-15:2010" [STD-15], verified.
- **Scope (verified):** equipment ≤ 16 A per phase, "intended to be connected to public low-voltage distribution systems of between 220 V and 250 V line to neutral **at 50 Hz**", not subject to conditional connection. Failing equipment may be assessed per IEC 61000-3-11 (≤ 75 A).
  - **KSA is 60 Hz**, so a strict claim of IEC 61000-3-3 compliance on Saudi 60 Hz supply is out of scope. The Distribution Code nonetheless cites it for LV users.
- **Limits:**
  - The Ed. 3 sample tables of contents show "Table C.1 – Test specification for dc – dmax – t d(t) > 3,3 %", which confirms the d(t) 3.3 % threshold and the dc / dmax structure [STD-16].
  - Clause 5 itself was not in any preview. The values dc ≤ 3.3 %, dmax 4 % / 6 % / 7 % (with conditions), d(t) > 3.3 % for ≤ 500 ms, Pst ≤ 1.0, Plt ≤ 0.65 are **verified for 1994 + A1 + A2** [FP-07] and **assumed unchanged in Ed. 3**, since the only listed change concerns the flickermeter.
  - Confidence medium-high. Mark as "IEC 61000-3-3 (limits as in 1994+A2; Ed. 3 unchanged per foreword)".

---

## 8. Fuses and IEEE inverse-time constants

### 8.1 gG conventional times, currents and gates (verified, IEC 269-1:1986 via IS 13703 (Part 1):1993) [STD-21]

**5.6.2 Table II "Conventional time and current for gG fuse-links"** (page image read):

| In (A) | Conventional time | Inf | If |
|---|---|---|---|
| In < 16 | 1 h | "under consideration" | "under consideration" |
| 16 ≤ In ≤ 63 | 1 h | 1.25 In | 1.6 In |
| 63 < In ≤ 160 | 2 h | 1.25 In | 1.6 In |
| 160 < In ≤ 400 | 3 h | 1.25 In | 1.6 In |
| 400 < In | 4 h | 1.25 In | 1.6 In |

**5.6.3 Table III "Gates for specified pre-arcing times of gG and gM fuse-links"** (A):

| In | Imin(10 s) | Imax(5 s) | Imin(0.1 s) | Imax(0.1 s) |
|---|---|---|---|---|
| 16 | 33 | 65 | 85 | 150 |
| 20 | 42 | 85 | 110 | 200 |
| 25 | 52 | 110 | 150 | 260 |
| 32 | 75 | 150 | 200 | 350 |
| 40 | 95 | 190 | 260 | 450 |
| 50 | 125 | 250 | 350 | 610 |
| 63 | 160 | 320 | 450 | 820 |
| 80 | 215 | 425 | 610 | 1100 |
| 100 | 290 | 580 | 820 | 1450 |
| 125 | 355 | 715 | 1100 | 1910 |
| 160 | 460 | 950 | 1450 | 2590 |
| 200 | 610 | 1250 | 1910 | 3420 |
| 250 | 750 | 1650 | 2590 | 4500 |
| 315 | 1050 | 2200 | 3420 | 6000 |
| 400 | 1420 | 2840 | 4500 | 8060 |
| 500 | 1780 | 3800 | 6000 | 10600 |
| 630 | 2200 | 5100 | 8060 | 14140 |
| 800 | 3060 | 7000 | 10600 | 19000 |
| 1000 | 4000 | 9500 | 14140 | 24000 |
| 1250 | 5000 | 13000 | 19000 | 35000 |

- Definitions: "Imin(10 s) is the minimum value of current for which the pre-arcing time is not less than 10 s. Imax(5 s) is the maximum value of current for which the operating time is not more than 5 s."
- Overload test: 1.45·Iz cable check (8.4.3.5).
- **Still current?**
  - Mersen EduPack 2012 [STD-22], verified, prints "Gates for some ratings as per IEC 60269": 25 A 52/110/150/260; 80 A 215/425/610/1100; 250 A 750/1650/2590/4500; 800 A 3060/7000/10600/19000; 1250 A 5000/13000/19000/35000. These are **identical** to 1986, as are 1.25 In / 1.6 In and "1 h to 4 h".
  - IEC 60269-1:2024 still has "Table 3 – Conventional time and current for gG and gM" and "Table 4 – Gates" [FP-11]. Values not seen.
  - Confidence high for ≥ 16 A.
- **Rows for In < 16 A** (from memory: ≤ 4 A, 1.5/2.1 In; 4–16 A, 1.5/1.9 In; 1 h): **not verified**. Do not use them.
- **Lab use:** draw a gG band through the four gate points per rating: (Imin10s, 10 s), (Imax5s, 5 s), (Imin0.1s, 0.1 s), (Imax0.1s, 0.1 s). Label it "IEC 60269-1 gates (1986 text, unchanged per Mersen 2012)".

### 8.2 IEEE C37.112-2018 vs 1996
- **Verified:**
  - IEEE C37.112-2018 "supersedes" 1996. Abstract: it defines the inverse-time characteristics with "operating equations and allowances", "an integral equation for microprocessor relays that ensures coordination … for any current condition of varying magnitude", and electromechanical reset characteristics [STD-23].
  - The IEEE page gives no change list.
- **Constants:** A, B, p are MI 0.0515 / 0.114 / 0.02; VI 19.61 / 0.491 / 2; EI 28.2 / 0.1217 / 2. Reset tr values are 4.85 / 21.6 / 29.1.
  - These appear consistently across relay-test calculators citing C37.112 [STD-24]. A text extract of the 2018 standard (studylib, not opened) contains the sequence 0.0515 … 4.85 … 19.61 … 21.6 … 28.2 … 29.1 [STD-25].
  - Status **snippet-only / secondary**. **Constants unchanged: medium confidence.**

---

## Sources

| ID | Title | Publisher / author, date | URL | Status | Supports |
|---|---|---|---|---|---|
| STD-01 | IEC 60909-0 Ed. 3.0 2026-07, preview (cover, ToC, foreword, intro, scope, bibliography) | IEC via VDE Verlag | https://www.vde-verlag.de/iec-normen/preview-pdf/info_iec60909-0{ed3.0}en.pdf | verified (preview pages) | 2026 change list; clause, table and annex numbers (Table 1 p.23, 6.3.3, 7.1.3, 8.1/8.2, Cl. 14, Annex B m,n) |
| STD-02 | IEC 60909-0:2016 Ed. 2.0 sample | IEC via iTeh | https://cdn.standards.iteh.ai/samples/20022/510fbd170a1747efaeef82f084e788d7/IEC-60909-0-2016.pdf | verified (ToC, foreword) | 2016 change list; clause numbers (5.3.1 Table 1 p.22, 6.3.3, 8.1.1/8.1.2, Cl. 14, Annex A) |
| STD-03 | IEC TR 60909-4:2021 Ed. 2.0 preview | IEC via VDE Verlag | https://www.vde-verlag.de/iec-normen/preview-pdf/info_iectr60909-4{ed2.0}en.pdf | verified (foreword, scope) | Examples revised to IEC 60909-0:2016 |
| STD-04 | "Why are the results of short-circuit calculation depending on max voltage tolerance?" FAQ | DIgSILENT, fetched 2026-12-04 | https://www.digsilent.de/en/faq-reader-powerfactory/why-are-the-results-of-short-citcuit-calculation-depending-on-max-voltage-tolerance.html | verified-secondary | LV c: 6 % → 1.05/0.95; 10 % → 1.10/0.90 (cites 2026 Table 1 p.23) |
| STD-05 | "IEC 60909-0:2026 Short Circuit Calculation: What's Changed in the New Edition?" | AES Innovation, 23 Nov 2026 | https://aesinn.com/en/iec-60909-0-2026-kisa-devre-hesabi-yeni-baski/ | verified-secondary (WebFetch summary) | c table unchanged incl. 0.90; KT Formula 17, second KT formula removed; min: correction factors = 1 (7.1.3); κ Formula 60; R/X 0.42/0.4 |
| STD-06 | Power system formulas cheat sheet | Electrisim, undated | https://electrisim.com/assets/downloads/electrisim-power-system-formulas.pdf | verified-secondary | c table: 1.05/0.95, 1.10/0.90, 1.10/1.00 |
| STD-07 | pandapower `shortcircuit/kappa.py`, `currents.py`, `calc_sc.py` (develop branch) | e2nIEE, 2026 | https://github.com/e2nIEE/pandapower/tree/develop/pandapower/shortcircuit | verified (code read) | Method B 1.15 and R/X < 0.3 rule; fc 20/24 Hz; Ith m formula, f hard-coded to 50 |
| STD-08 | IS 13234:1992 (= IEC 909:1988), text | BIS / Public.Resource.Org (archive.org) | https://archive.org/download/gov.in.is.13234.1992/is.13234.1992.txt | verified | +5 % LV / +10 % HV rationale; method B 1.15 caps 1.8/2.0 (no 0.3 exemption); fc 20/24 Hz |
| STD-09 | IEC 60364-4-41 Ed. 5.0 2005-12 sample | IEC via iTeh | https://cdn.standards.iteh.ai/samples/10887/b410f7c10853465e9e7f293d9e18fd98/IEC-60364-4-41-2005.pdf | **verified (primary clauses)** | Table 41.1; 411.3.2.2–.6; 411.4.1 notes; 411.4.4; 411.4.5; 411.5.1–.4; 411.6.1 |
| STD-10 | IEC 60364-4-41:2005/AMD1:2017 preview | IEC via SIS | https://www.sis.se/api/document/preview/8025536/ | **verified** | 63 A / 32 A scope; new Table 41.1 (TN d.c. 1 s); 411.3.3; 411.6.2 RA·Id ≤ 50 V; IMD/RCM; Annex D |
| STD-11 | SBC 401 Electrical Requirements, 2007 (first issue), English | Saudi Building Code National Committee (copy hosted by fkec.com.sa) | https://fkec.com.sa/website/uploads/Electrical_Requirements.pdf | verified (third-party host) | Table 41-1 (127 V 0.8 s, 220 V 0.4 s, "based on SASO 182"); IT Table 41-2 and formulas; Table 41-3; 52-5 voltage drop 4 %; Ch. 31 earthing types |
| STD-12 | IEC 60364-5-52:2009+AMD1:2024 CSV (Ed. 3.1) redline preview | IEC via VDE Verlag (also iTeh sample) | https://assets.vde-verlag.de/iec-normen/preview-pdf/info_iec60364-5-52%7Bed3.1%7Den.pdf | verified (ToC, foreword) | Annex G / Table G.52.1 kept; clause 525 change; D1 ducts / D2 direct; B.52.15/16 |
| STD-13 | Electrical Installation Guide 2009, Chapter G "Sizing and protection of conductors" | Schneider Electric (mirror at geocities.ws) | http://www.geocities.ws/andrikuncoro/Electrical/EIG-G-sizing-protection-conductors.pdf | verified-secondary | Fig. G25: 3 %/5 % public LV; 6 %/8 % own MV/LV substation |
| STD-14 | "Cable sizing with SIMARIS design for cable burying" (technical note) | Siemens, undated | https://assets.new.siemens.com/siemens/assets/api/uuid:67a80dedb6ca9bf3a87bc00b8128cc9759955257/12-cable-sizing-with-simaris-design-for-cable-burying.pdf | verified-secondary | IEC 60364-5-52:2009 B.52.3/B.52.5 D1/D2 XLPE values; D (VDE) = D1 |
| STD-15 | IEC 61000-3-3 Ed. 3.2 2021-03 CSV preview | IEC via VDE Verlag | https://www.vde-verlag.de/iec-normen/preview-pdf/info_iec61000-3-3{ed3.2}en.pdf | verified (foreword, scope) | Edition history; 2013 change list; 50 Hz / 220–250 V scope; corrigendum |
| STD-16 | IEC 61000-3-3:2013 sample | IEC via iTeh | https://cdn.standards.iteh.ai/samples/19367/fd810aef7ac74d34bd649233540f3dff/IEC-61000-3-3-2013.pdf | verified (ToC only) | dc–dmax–t d(t) > 3.3 % structure; clause 5 "Limits" exists |
| STD-17 | The Saudi Arabian Distribution Code, Version June 2026 | Saudi Energy, Marafiq, SPARK; approved by SERA (hosted by SEC) | https://www.se.com.sa/-/media/sec/Electricity-Information/THE-SAUDI-ARABIAN-DISTRIBUTION-CODE.ashx | **verified (read)** | PC.5.1.2 frequency; PC.5.1.3 ±5 % and Tables 3/4; PC.5.1.4–7 THD, unbalance, flicker, RVC; PC.5.2.1 earthing; PC.5.2.5 PF 0.95; PC.5.2.9 Table 12 fault levels; CC.6.7.2 meter-box N–E link; GC.5 |
| STD-18 | SDCS-03 Part-I Rev.01 "Distribution Network Grounding Construction Standard (Underground)" | SEC, 12 Sep 2007 | https://www.se.com.sa/-/media/211F2BAFB4FD42B4A25BB66570FFB18F.ashx | **verified** | §1.4.1 multiple-grounded LV neutral; §2.0 4 m separation; §3 resistance values; §5.2; §7.3; §8.3 short link; Fig. 15 |
| STD-19 | SDCS-02-02 Rev.02 "Construction Standard for Underground Distribution Network" | SEC Distribution Services Sector, Nov 2021 | https://www.se.com.sa/-/media/4F097519799744A2988E513B123E42B8.ashx | verified (§4.18) | Meter-box grounding still per SDCS-03 Part 1 |
| STD-20 | دليل تقديم الخدمات الكهربائية (Electrical Service Provision Guide) | SERA (formerly WERA), PDF dated Dec 2022 (Argaam copy) | https://argaamplus.s3.amazonaws.com/2781bea0-e544-4ebf-b473-69ed92325fa0.pdf | verified (Table 1) | Earthing required for a new service; ≥ 1 earth rod and ≤ 30 mA earth-leakage breaker for small loads |
| STD-21 | IS 13703 (Part 1):1993 (= IEC 269-1:1986) "LV fuses … General requirements" | BIS / Public.Resource.Org (archive.org) | https://archive.org/download/gov.in.is.13703.1.1993/is.13703.1.1993.pdf | **verified (pp. 16–17 page images)** | Table II conventional times/currents; Table III gates; definitions |
| STD-22 | EduPack TM-104 "IEC 60269 gG & aM standard low voltage fuses" | Mersen, 2012 | https://www.mersen.com/sites/default/files/files_imported_ep/TM-104-Mersen-EduPack-IEC60269-gG-aM-Standard-Low-Voltage-Fuses.pdf | verified-secondary | Gates at 25/80/250/800/1250 A identical to 1986; 1.25/1.6 In; 1–4 h; aM gates |
| STD-23 | IEEE C37.112-2018 standard page | IEEE SA | https://standards.ieee.org/ieee/C37.112/7036/ | verified (abstract only) | Supersedes 1996; scope (integral equation, reset) |
| STD-24 | IDMT relay curve calculator (cites IEEE C37.112 constants) | fesotest.com, undated | https://fesotest.com/idmt-relay-curve-calculator/ | snippet-only | MI/VI/EI A, B, p |
| STD-25 | Text extract of IEEE C37.112-2018 (third-party upload) | studylib.net | https://studylib.net/doc/27492195/ieee-c37112-2018-standard-for-inverse-time-characteristic... | snippet-only (not opened) | Sequence 0.0515 / 4.85 / 19.61 / 21.6 / 28.2 / 29.1 present in 2018 text |
| STD-26 | IEC 60364-4-41 Ed. 5.0 2005-12 bilingual preview | IEC via VDE Verlag | https://www.vde-verlag.de/iec-normen/preview-pdf/info_iec60364-4-41{ed5.0}b.pdf | verified (foreword) | 2005 change list vs 2001 |

Existing IDs re-used: KSA-01 (re-read: DPC2.4 footnote, ±5 % table, Annex C images), K2-19 (PCIC SA22_68, re-read), FP-01, FP-03, FP-07, FP-11, AC-06, AC-07, AC-10, K2-01, K2-04.

---

## Remaining unknowns
1. **IEC 60909-0 Table 1 footnotes in the standard's own words** (2016 or 2026). Four secondary sources agree on cmin 0.90 for +10 %, but the table itself was not read. Also the 2001 table, to confirm that it is the source of "0.95 for both".
2. **KT on negative / zero sequence, and min-case wording**: secondary only (AES summary plus pandapower).
3. **Normative status of "1.15 not needed if R/X < 0.3"**: is the condition "all branches" or "any path"? pandapower uses "any".
4. **IEC 60364-4-41 411.6.4 (IT second fault) 2005 wording**: only the old SBC/IEC form was read.
5. **SBC 401:2018 Table 41-1 values**: no legal copy found. The SBC portal requires login, and rashud.com returns 502.
6. **IEC 60364-5-52 Table G.52.1 numbers after AMD1:2024**: is 3/5/6/8 % unchanged? Schneider "typical values" only.
7. **IEC 61000-3-3 Ed. 3 clause 5 text**: assumed unchanged.
8. **IEC 60269-1 rows for In < 16 A** (1.5/2.1 and 1.5/1.9 In): not verified.
9. **IEEE C37.112-2018 constants**: no authoritative text read.
10. **Distribution Code 2008/2018 text** (the old DPC2.4 wording and the 2018 PF steps): Scribd and dokumen.tips are blocked. This matters less now that the June 2026 version is read.
11. **The 0.90 PF tariff threshold** (research/20): not addressed by any code. It is a tariff document.

## Decisions this enables
1. **c defaults:**
   - LV cmax **1.05** / cmin **0.95**, labelled "SEC ±5 % (Distribution Code 2026 PC.5.1.3.3) → IEC 60909-0 '+6 %' row".
   - MV 1.10 / 1.00.
   - Keep a toggle for "+10 %: 1.10 / 0.90 (IEC 60909-0:2016/2026)".
   - Update research/21 D1-2 (it used LV c = 1.10). The 6 % variant is already computed there: I″k3 25.034 kA.
2. **KT:** apply only in the max case. Apply to Z1/Z2/Z0 of the transformer, never to 3ZN. Cite IEC 60909-0 6.3.3 (2016 and 2026), and label KT-on-Z0 as "secondary".
3. **Ith:** our engine computes m with **f = 60 Hz** (Annex A 2016 / Annex B 2026). pandapower Ith is not a golden reference for KSA (f is hard-coded to 50).
4. **κ:** radial labs use the single-fed formula (8.1.1 / 8.1). Meshed labs default to method C with **fc = 24 Hz**. Method B uses 1.15 with caps 1.8 / 2.0, and the R/X < 0.3 exemption is off by default.
5. **Table 41.1:** embed the 2017 table (TN d.c. 120–230 V = 1 s). Scope text: "≤ 63 A with sockets / ≤ 32 A fixed (IEC 2017); SBC 401 says ≤ 32 A". Add 5 s TN / 1 s TT for distribution circuits. This is now primary-verified, so the round-1 "secondary" flag on the TT column can be removed.
6. **Earthing lab default = TN-C-S**, citing SDCS-03 Part I §8.3 and Distribution Code CC.6.7.2 (meter-box N–E short link, multiple-earthed neutral). Resistance targets: system and substation ≤ 5 Ω, LV panel / pillar ≤ 10 Ω.
7. **SEC rule cards:**
   - PF ≥ **0.95 lagging, 15-min average** (MV customers).
   - RVC 5 / 4 / 3 % by frequency (MV); 3.3–6 % (LV).
   - Flicker LV Pst 1.0 / Plt 0.8.
   - Unbalance MV 1 % / LV 2 %.
   - THD 13.8 kV **4.5 %**.
   - Frequency 59.9–60.1 Hz.
   - 13.8 kV design fault level **20 kA**.
   - Retire "7 %, 3/day" to a "DPS 2004 history" note.
8. **Cable lab:** replace research/20 Table A with **2009 D1 / D2 values** (Siemens transcription), labelled. Show the 2001 → 2009 change (about −8 % for ducts) as a "standards evolve" aside. Voltage-drop card:
   - SBC 401 4 % (installation)
   - IEC Annex G 3/5 % and 6/8 % (informative)
   - SEC supply ±5 %
9. **Fuse lab:** draw the gG gate box from Table III (16–1250 A) with conventional 1.25 / 1.6 In. Disable ratings below 16 A until verified.
10. **IDMT lab:** keep the C37.112 constants. Label the source as "IEEE C37.112 (1996; 2018 reported unchanged)".
