# 21 — Content research: faults, protection, earthing and motor starting labs (Tayyar / تيّار)

Research for the interactive power-engineering labs. Each lab must be **correct**: its model, assumptions, standard clause, parameter ranges and hand-solved examples (unit-test candidates) are given below.

This note builds on `02-faults-short-circuit.md` ([SC-xx], [N-xx], [F-xx], [Z-xx]), `03-protection.md` ([PR-xx]), `06-pq-der-arcflash-lv.md` ([PQ-xx]), `10-sc-protection-round2.md` ([S2-xx], [SP2-xx]), `01`/`09` (KSA context, [KSA-xx], [K2-xx]) and `12` ([T12-xx]). Their findings are reused and cited by their IDs, not repeated. New sources are **[FP-xx]** (table at the end).

**Rules followed**
- Public sources only (lead note D-004).
- No constants are invented. Every number is either sourced, derived by hand from sourced formulas (**[D]**), or labelled **illustrative** (an input chosen for an example, not a claim about the world).

**Status tags**
- **verified**: read in the fetched text.
- **verified (old ed.)**: read, but in a superseded edition.
- **secondary**: read in a vendor or blog reproduction of a paywalled standard.
- **snippet-only**: seen only in a search snippet or tool summary.
- **uncertain**: sources conflict or the text is garbled.
- **NOT FOUND**: no source located.

**How the arithmetic was checked**
- Every worked example was recomputed in Python.
- The short-circuit examples D1-1 and D1-2 were also run in **pandapower 3.5.6** (installed from PyPI into a scratch venv). Its results match the hand calculation to at least 6 significant figures (§D1.9).

---

## D1. Short circuit: IEC 60909-0, simplified for a radial network

### D1.1 Model and equations

**Equivalent voltage source** at the fault: `E = c·Un/√3`. All other sources are shorted, and loads, line capacitance and non-rotating shunts are neglected (positive sequence).
- Sources: [N-01] (SC-05 eq. 6, SC-01 §3.3).
- Also IEC 909:1988 Clause 6 as adopted in IS 13234:1992 [FP-01]. **verified**

**Voltage factor c.** Three table versions exist. The engine must pick one and label it.

| Edition | LV cmax | LV cmin | MV/HV cmax | MV/HV cmin | Source / status |
|---|---|---|---|---|---|
| IEC 909:1988 (= IS 13234:1992) | 230/400 V: **1.00**; other LV: **1.05** | 230/400 V: **0.95**; other LV: **1.00** | **1.10** | **1.00** | [FP-01] Table I, **verified (old ed.)**; same as CT158 Fig. 25 [N-04] |
| IEC 60909-0:2016, LV tolerance +6 % | **1.05** | **0.95** | **1.10** | **1.00** | [N-03] (SC-05, SC-07); pandapower `lv_tol_percent=6` [FP-02]. **verified (secondary)** |
| IEC 60909-0:2016, LV tolerance +10 % | **1.10** | 0.95 (SC-05, SC-07) **or 0.90** (SC-08 DIgSILENT; pandapower code `c_min = 0.9` [FP-02]) | 1.10 | 1.00 | **uncertain**: sources still conflict (round-1 open question 1). pandapower's own authors print 0.95 in their paper [SC-05] but code 0.90 [FP-02]. |
| IEC 60909-0 Ed. 3.0 (2026-07) | — | — | — | — | A new edition is listed by a webstore preview [FP-13], **snippet-only**. Table 1 not seen. |

- The engine already uses MV cmax 1.10 / cmin 1.00 (`shortcircuit.ts` defaults). This matches every edition.
- **Lab rule:** show c as a labelled input with the edition named. For LV, default to cmax = 1.10 (10 % tolerance, conservative), cmin = 0.95, with a note that 0.90 is also published.
- The Saudi LV tolerance band (±? % around 230/400 V) is in the SEC Distribution Code table quoted in [KSA-01]. Map it to 6 % / 10 % only after reading that table: **open**.

**Network feeder (grid infeed) at Q:**
`ZQ = cQ·UnQ² / S"kQ = cQ·UnQ / (√3·I"kQ)`.
Referred to the other side of a transformer: `ZQt = ZQ / tr²`, with tr the rated ratio at the main tap.
- Sources: [N-05]; [FP-01] §8.3.2.1. **verified**
- **R/X guidance:** "if no accurate value is known … one may substitute **RQ = 0.1·XQ** where **XQ = 0.995·ZQ**". For HV feeders above 35 kV fed by overhead lines, ZQ may be taken as pure reactance. [FP-01] §8.3.2.1, **verified (old ed.)**.
- The exact split for R/X = 0.1 is XQ = ZQ/√1.01 = 0.99504·ZQ. pandapower uses this exact split [FP-02].
- The engine computes `zq = c·kV²/skMVA; xq = zq/√(1+rx²)` (identical).
- **Min case.** pandapower builds ZQ with c_min and `s_sc_min_mva` [FP-02 code]. The engine builds the min case with the same S"kQ as the max case. Expose `S"kQ,min` as a separate input; SC-07 says it should be at least 10 % below max [N-13].

**Two-winding transformer** [FP-01] §8.3.2.2 **verified**:
- `ZT = (ukr/100)·UrT²/SrT`
- `RT = (uRr/100)·UrT²/SrT = PkrT/(3·IrT²)`
- `XT = √(ZT² − RT²)`

**Transformer correction factor (network transformers), 2001+ editions:**
`KT = 0.95·cmax/(1 + 0.6·xT)`, with xT = XT/(UrT²/SrT) and cmax the value for the LV side [N-06] (SC-05 eq. 5).
- Not in the 1988 edition.
- pandapower behaviour [FP-02], **verified in code**:
  - (a) KT is applied **only for case = "max"** (comment cites "IEC 60909-0:2016 section 6.3.3"). This supports round-1 [N-07].
  - (b) KT is also multiplied into the transformer **zero-sequence** impedance (`pd2ppc_zero.py`). A neutral earthing resistor (NER) is explicitly **not** scaled.
  - (c) The cmax used is that of the LV bus (so it depends on `lv_tol_percent`).
- **Status:** formula verified (secondary). The clause numbers and the zero-sequence rule are confirmed only via pandapower code (**secondary**).

**Cable / line:** `ZL = (R'·ℓ) + j(X'·ℓ)`, with X' = 2πf·L'.
- **Max case:** R at 20 °C.
- **Min case:** `R = [1 + 0.004·(θe − 20 °C)]·R20`, with θe = 90 °C for XLPE cable in the SC-05 case study [N-13].
- pandapower applies the same correction through `endtemp_degree` [FP-02]. **verified**
- Default Saudi 13.8 kV cable data: NKT 3×240 Al table [SP2-06]. L' = 0.30 mH/km gives X' = 0.1131 Ω/km at **60 Hz** [D].

**Initial symmetrical current, three-phase (radial, single-fed):**
`I"k3 = c·Un / (√3·|ZQ + KT·ZT + ZL|)` [FP-01] §9.1.1.1; [F-01].
- "Resistances of the order Rk < 0.3·Xk may be neglected" (for I"k only) [FP-01]. Keep R in the lab anyway: κ needs it.

**Peak current:** `ip = κ·√2·I"k`, with `κ = 1.02 + 0.98·e^(−3R/X)` (approximate equation beside Fig. 8) [FP-01] §9.1.1.2; [N-08]. **verified**
- Range: κ → 2.0 as R/X → 0; κ = 1.02 + 0.98·e^(−∞) → 1.02 for large R/X.
- **Lab property:** 1.02 ≤ κ < 2.0 [D].

**Methods for meshed networks** (rings closed) [FP-01] §9.1.3.2, **verified (old ed.)**:
- **Method A:** uniform R/X. Use the smallest R/X of the branches carrying 80 % of the current. κ is limited to 1.8 in LV.
- **Method B:** R/X at the fault location from the complex Zk, then `κ = 1.15·κb`. The product is limited to 1.8 (LV) / 2.0 (HV).
  - pandapower drops the 1.15 when any path has R/X < 0.3 [FP-02 code]. This is a 2001+ refinement (**secondary**).
- **Method C:** equivalent frequency. Compute Zc = Rc + jXc with a source at **fc = 20 Hz (50 Hz systems) / 24 Hz (60 Hz)**, then `R/X = (Rc/Xc)·(fc/f)`. Default in pandapower (`kappa_method='C'`). For **Saudi 60 Hz, fc = 24 Hz** [FP-01][FP-02].
- **Engine status:** `shortcircuit.ts` uses the R/X of the Thevenin Z1 without the 1.15 factor. This is correct for radial (single-fed) faults [FP-01 §9.1.1.2]. For closed rings it is optimistic: use Method C, or Method B with 1.15.

**Breaking and steady-state current far from generators:** `Ib = Ik = I"k` [FP-01] eq. (15), (25); [N-09]. **verified**

**Thermal equivalent current** (round-1 [N-11] NOT FOUND; now **secondary** via pandapower code [FP-02]):
- `Ith = I"k·√(m + n)`, with n = 1 far from generators.
- `m = (e^(4·f·Tk·ln(κ−1)) − 1) / (2·f·Tk·ln(κ−1))`
- **Caveat:** pandapower hard-codes **f = 50** in `_calc_ith`, even for `f_hz=60` networks. At 60 Hz this slightly *over*-states Ith (conservative). Examples [D]:
  - κ = 1.311, Tk = 0.2 s: m = 0.0429 at 50 Hz vs 0.0357 at 60 Hz (Ith/I"k 1.0212 vs 1.0177).
  - κ = 1.746, Tk = 0.2 s: 1.0820 vs 1.0687.
- If the lab shows Ith, use f = 60 and cite IEC 60909-0 directly once read.

**Single-line-to-earth (SLG):** `I"k1 = √3·c·Un / |Z1 + Z2 + Z0|`, with Z2 = Z1 far from generators [F-02][F-05].

**Dyn11 zero-sequence behaviour**:
- Faults on the **LV (yn) side**: Z0 = Z0T (≈ ZT for Dyn, [Z-01]). The source Z0Q **does not appear**, because the delta winding blocks zero sequence ([Z-04]).
- Faults on the **MV side**: the Dyn transformer contributes nothing to Z0 (open from the delta side). The MV earth-fault current is set by the grid-station earthing (solid, or NER as 3·Rn) and the cable Z0 ([Z-05]; GT-R2-A [S2-07]).
- An LV SLG is seen on the MV side as current in **two** lines, with no residual (3I0 = 0) [SP2 GT-R2-A; PR-23 Δ-Y note].
- Consequence: at the LV terminals of a Dyn transformer with negligible feeder impedance, **I"k1 > I"k3** (because Z0T < Z1 = ZQt + ZT). See D1-2 below.

### D1.2 Assumptions and limits of a "simplified" lab (say these on screen)

The lab **omits**:
1. Motor (asynchronous) contribution, including the motor partial short-circuit currents and q-factors for Ib [N-09].
2. Near-to-generator decay (µ, λ factors). Every fault is far-from-generator: I"k = Ib = Ik.
3. Generator / power-station-unit correction factors (KG, KS, KSO).
4. Tap-changer positions other than the main tap. [FP-01] §8.3.2.2 lists when special care is needed: wide tap range, uk,min ≪ ukr, operating voltage ≥ 1.05·Un.
5. Load currents and pre-fault voltages. The equivalent voltage source replaces them; the superposition "Type C" method is not used.
6. Line charging in positive and negative sequence. The engine keeps C0 only for zero sequence.
7. Arc resistance (the 1988 text says arc resistances are not taken into account) [FP-01].
8. Fault evolution (a 3-phase fault stays 3-phase) [FP-01].
9. KT on the min case. Method A/B/C choice in closed rings (lab default: radial).
10. DC component decay, the asymmetrical breaking current, and the thermal integral beyond the m/n formula.

### D1.3 Realistic Saudi parameter ranges

| Quantity | Range / default | Source |
|---|---|---|
| 13.8 kV bus S"k | up to ≈ 500 MVA (21 kA equipment rating; planning cap 20 kA) | [KSA-02][KSA-07][KSA-08] |
| Feeder R/X | 0.1 default when unknown | [FP-01] |
| Distribution transformer | 300/500/1000/1500 kVA, Dyn11; uk 4 % (≤ 300 kVA), 5 % (500), 6 % (> 500); max load loss 3.2/4.7/9.0/14.0 kW | [T12-a,c,g,h] |
| 13.8 kV cable | 3×240 Al: R20 0.125 Ω/km, X 0.113 Ω/km at 60 Hz [D], R0 = R + 3·Rscreen | [SP2-06] |
| MV earthing | solid or low-resistance at grid station | [KSA-05][K2-06] |

### D1.4 Worked example D1-1: 13.8 kV, 3-phase fault at the end of a 2 km cable (max and min)

**Inputs (illustrative but realistic):**
- UnQ = 13.8 kV, S"kQ,max = 400 MVA, S"kQ,min = 320 MVA, RQ/XQ = 0.1.
- Cable 2 km NKT 3×240 Al: R20 = 0.125 Ω/km, L' = 0.30 mH/km, f = 60 Hz.
- cmax = 1.10, cmin = 1.00. θe = 90 °C for the min case.

**Max case:**
1. ZQ = 1.1 × 13.8² / 400 = **0.52371 Ω**. XQ = 0.52371/√1.01 = **0.52111 Ω**. RQ = **0.052111 Ω**.
2. Cable: RL = 0.125 × 2 = **0.25000 Ω**. XL = 2π·60·0.30×10⁻³ × 2 = **0.22619 Ω**.
3. Zk = (0.052111 + 0.25) + j(0.52111 + 0.22619) = **0.30211 + j0.74731 Ω**, |Zk| = **0.80606 Ω**.
4. I"k3 = 1.1 × 13 800 / (√3 × 0.80606) = **10.873 kA**.
5. R/X = 0.40427 → κ = 1.02 + 0.98·e^(−1.21280) = **1.3114** → ip = 1.3114 × √2 × 10.873 = **20.165 kA**.
6. At the 13.8 kV bus itself (no cable): I"k3 = 1.1·13 800/(√3·0.52371) = **16.735 kA**, κ = 1.02 + 0.98·e^(−0.3) = **1.7460**, ip = **41.322 kA**.

**Min case:**
1. ZQ,min = 1.0 × 13.8²/320 = **0.59513 Ω**. XQ = **0.59217**, RQ = **0.059217 Ω**.
2. RL(90 °C) = 0.25 × (1 + 0.004 × 70) = **0.32000 Ω**.
3. Zk = 0.37922 + j0.81837 Ω, |Zk| = **0.90196 Ω**.
4. I"k3,min = 13 800/(√3 × 0.90196) = **8.8335 kA**.

**pandapower check** [FP-02] (`case='max', ip=True, topology='radial'`; then `case='min'` with `endtemp_degree=90`):
- Bus: 16.734790 kA, ip 41.321871 kA.
- Cable end: 10.872826 kA, ip 20.164982 kA, min 8.833483 kA.
- **Exact match.** Test tolerance 1e-4 relative.

### D1.5 Worked example D1-2: 3-phase and SLG at the LV terminals of a SEC 1000 kVA Dyn11

**Inputs:**
- Same 13.8 kV infeed (400 MVA, R/X 0.1, cQ = 1.10).
- Transformer 1000 kVA, 13.8/0.4 kV, uk = 6 % [T12-h]. Load loss 9.0 kW [T12-c], so ukr = 9/1000 = 0.9 %.
- Z0T = ZT (Dyn, [Z-01]).
- LV c = 1.10 (10 % tolerance).

**Steps:**
1. ZT = 0.06 × 0.4²/1 = **9.6000 mΩ**. RT = 0.009 × 0.16 = **1.4400 mΩ**. XT = √(9.6² − 1.44²) = **9.4914 mΩ**. xT = 0.059321.
2. KT = 0.95 × 1.10/(1 + 0.6 × 0.059321) = **1.00908**.
3. ZQt = 0.52371 Ω/(13.8/0.4)² = **0.44000 mΩ**. XQt = **0.43782**, RQt = **0.043782 mΩ**.
4. Z1 = (0.043782 + 1.00908 × 1.44) + j(0.43782 + 1.00908 × 9.4914) = **1.4969 + j10.0154 mΩ**, |Z1| = **10.1267 mΩ**.
5. I"k3 = 1.10 × 400/(√3 × 10.1267 mΩ) = **25.086 kA**. R/X = 0.14946 → κ = **1.6459** → ip = **58.391 kA**.
6. Z0 = KT·ZT = **1.4531 + j9.5776 mΩ** (the source is blocked by the delta).
7. I"k1 = √3 × 1.10 × 400/|2Z1 + Z0| = √3 × 440/|4.4468 + j29.6084| mΩ = **25.454 kA**.
   - I"k1/I"k3 = **1.0147**, so SLG > 3-phase [D].
8. With 6 % tolerance (cmax = 1.05): KT = 0.96322, I"k3 = **25.034 kA**, ip = 58.277 kA, I"k1 = **25.418 kA**.
9. Without KT (10 %): I"k3 = 25.304 kA. KT changes the result by under 1 % here.

**pandapower check** [FP-02]:
- 3ph: 25.085674 kA, ip 58.390653 kA.
- 1ph: 25.453885 kA.
- 6 %: 25.033939 / 25.418353 kA.
- **Exact match.**
- Settings: `vector_group='Dyn'`, `vk0_percent=6`, `vkr0_percent=0.9`, `mag0_percent=100`, `si0_hv_partial=0.9`.

### D1.6 Worked example D1-3: reuse published golden tests
- CT158 §2.4 [GT-1 in 02]: 20 kV busbar, IA ≈ 6,415 A published / 6,378 A recomputed, κ ≈ 1.2.
- CT158 §3.5 [GT-2 in 02]: 30 kV, c = 1.1, I"k3 = 1.104 kA and I"k1 = 0.773 kA.
- GT-R2-A [S2-07]: Dyn 33/11 kV + NER 15.9 Ω, 399 A. This is the MV-side NER template.
- These cover the SLG-with-Z0 case on MV and the impedance method.

### D1.7 Golden properties for D1 (see also D5)
- I"k decreases monotonically with cable length.
- I"k,min < I"k,max.
- 1.02 ≤ κ < 2.
- ip ≤ 2√2·I"k.
- An LV-terminal SLG on Dyn is at least the 3-phase value when ZQt is small compared with ZT.
- An MV SLG with an NER is ≈ E/Rn when 3Rn ≫ Z1, Z0.

### D1.8 What pandapower implements (cross-check recipe)

Source: pandapower 3.5.6 code read [FP-02].
- **Standard:** docstring "DIN/IEC EN 60909"; code comments cite **IEC 60909-0:2016**. Not the 2026 Ed. 3.0 [FP-13].
- **Call:** `pandapower.shortcircuit.calc_sc(net, bus=None, fault='3ph'|'2ph'|'1ph', case='max'|'min', lv_tol_percent=10|6, topology='auto'|'radial'|'meshed', ip=False, ith=False, tk_s=1.0, kappa_method='C'|'B', r_fault_ohm, x_fault_ohm, branch_results, return_all_currents, use_pre_fault_voltage)`.
- **Results:** `net.res_bus_sc` (`ikss_ka`, `skss_mw`, `ip_ka`, `ith_ka`, `rk_ohm`, `xk_ohm`, plus `rk0_ohm`/`xk0_ohm` for 1ph).
- **c values:** MV/HV 1.1/1.0. LV 1.1/0.9 (10 %) or 1.05/0.95 (6 %).
- **KT:** max case only, also applied to Z0T.
- **κ:** for `topology='radial'`, `1.02 + 0.98·e^(−3R/X)` at the bus. Method C needs `net.f_hz` of 50 or 60 (fc 20 or 24 Hz). Method B uses 1.15 with caps 1.8 (LV) / 2.0.
- **Ith:** uses f = 50 always (caveat above).
- **Workflow:** build the same radial net (`ext_grid` with `s_sc_max_mva`, `rx_max`, `s_sc_min_mva`, `rx_min`, `x0x_max`, `r0x0_max`; lines with `endtemp_degree`; transformers with `vk0/vkr0/vector_group`). Export results to JSON as golden files. Assert the engine within 1e-3.
- **Licence:** BSD-3 (pandapower). Use offline at test time only. Nothing ships in the app.

---

## D2. Inverse-time overcurrent (IDMT), grading, fuses

### D2.1 Model

**Dependent-time element**, IEC 60255-151:2009 form:
`t(I) = TMS · [ k / ((I/Is)^α − 1) + c ]` for I > Is.
- c = 0 for IEC curves.
- The IEEE C37.112 form uses `TD·(A/(M^p − 1) + B)`.
- Constants [03 §1.3, PR-01/02/05/07], **verified**:

| Curve | k (A) | c (B) | α (p) | IEEE reset tr |
|---|---|---|---|---|
| IEC Standard Inverse (A) | 0.14 | 0 | 0.02 | — |
| IEC Very Inverse (B) | 13.5 | 0 | 1 | — |
| IEC Extremely Inverse (C) | 80 | 0 | 2 | — |
| IEC Long-Time Inverse | 120 | 0 | 1 | — |
| IEEE Moderately Inverse | 0.0515 | 0.1140 | 0.02 | 4.85 |
| IEEE Very Inverse | 19.61 | 0.491 | 2 | 21.6 |
| IEEE Extremely Inverse | 28.2 | 0.1217 | 2 | 29.1 |

- `protection.ts` has exactly these constants.
- The constants come from IEC 60255-151 Annex A Table A.1. The table's existence is verified [PR-06]; its values are read via four vendor documents.
- IEEE C37.112-2018 vs 1996: still open.

**Operating range:**
- Vendor implementations cap the dependent range at **20·Is** (constant time above) and guarantee operation above **1.1·Is** [PR-05].
- The 1.3·Is start figure in ABB's handbook is the older BS 142 practice [PR-07], **conflicting**.
- **Lab:** pickup = Is; draw curves from 1.1·Is to 20·Is (flagged vendor convention); constant time above 20·Is (engine `M_CAP = 20`).

**Definite-time (DT) and instantaneous stages:**
- Separate elements, each with its own pickup and delay.
- Example ranges, self-powered RMU relay: I> 0.9–2.5×Is, t> 0.05–3.0 s; I>> 1–20×Is, t>> 0.04–3.0 s [PR-13].
- An instantaneous high-set is only selective where the fault current changes enough along the feeder: `Ics ≥ 1.2·(1+kDC/100)·IK,max at the next relay` [PR-07 Eq. 8.2.4].

**Time-varying current:** travel integral ∫dt/t(M) = 1 [PR-03]. Already in `RelayState`.

### D2.2 Grading margin (coordination time interval, CTI)

- **Classic:** 0.3–0.4 s = 0.08 s breaker + 0.10 s overtravel + 0.12–0.22 s safety (CT error, setting error) [PR-22][PR-23].
- 0.25 s between digital relays [PR-22]; 0.2 s with a static upstream relay [PR-23].
- **ABB numerical:**
  - `Δt_IDMT = t1·[(1+E1)/(1−E2) − 1] + tR + tCB + tM` (360 ms example).
  - `Δt_DT = 2tE + tR + tCB + tM` = 150 ms [PR-07].
- **Grade at the maximum fault current at the downstream relay's location.** The margin between inverse curves is smallest there and grows as current falls [PR-23 slide 50]. Example D2-2 confirms this numerically.

### D2.3 Fuses: modelling honestly

- **MV fuses (IEC 60282-1 current-limiting)** [PR-08][PR-09]:
  - Back-up, general-purpose and full-range classes.
  - Back-up fuses cannot clear between minimum melting and I3 (I3 ≈ 3×In for ABB CEF). The striker trips the LBS (transfer current).
  - Selection must survive **inrush 12×In for 0.1 s** and 150 % overload. 1000 kVA at 15 kV → 63 A fuse.
  - IEC 60282-1 Ed. 7.1 has clauses 4.11 "time-current characteristics" and 6.7 (tests) [FP-14, snippet-only]. The tolerance band on published curves is **NOT FOUND**.
- **LV fuses (IEC 60269 gG):**
  - IEC 60269-1:2024 contains "Table 3 – Conventional time and current for gG and gM" and "Table 4 – Gates for specified pre-arcing times" [FP-11]. **verified (ToC only)**.
  - Conventional non-fusing current **1.25·In** and fusing current **1.6·In**, conventional time 1 h–4 h by rating [FP-12]. **snippet-only**.
  - Gate values **NOT FOUND** (paywalled). Do not encode gates.
- **No public equation** for a fuse time-current characteristic (TCC) was found ([03 §4], still true).
- **Honest lab model (proposal, labelled "illustrative generic fuse — not a product curve")** [D]:
  - Pre-arcing time `t_m(I) = K / ((I/Imin)² − 1)` for I > Imin. This is the IEC-EI shape.
    - For I ≫ Imin it tends to `t·I² = K·Imin²` = constant pre-arcing I²t. This is the adiabatic behaviour of a fuse element ([03 §4]: pre-arcing I²t tends to a minimum at high current).
    - It has a vertical asymptote at the minimum melting current Imin.
  - Total clearing = t_m + arcing time (fixed, illustrative).
  - Below I3, a back-up fuse **does not clear**. Show the striker → LBS hand-over instead.
  - Parameters are user-visible sliders. The default is fitted to satisfy the verified selection rules: no melt at (12·In_T, 0.1 s), no melt at 1.5·In_T continuous.
  - Relays with "HR-fuse/FR-fuse" curves exist [PR-13], so a fuse-like inverse curve is an accepted engineering shape.
- **Discrimination rules:**
  - Upstream relay vs downstream fuse: relay time ≥ fuse **total clearing** time + margin, at the maximum fault current through both.
  - Fuse vs inrush: fuse **minimum melting** curve above the inrush point.
  - Use true-RMS on digital relays coordinating with fuses [PR-22].

### D2.4 Inrush and SEC-relevant values
- Transformer inrush: 12×In for 0.1 s (fuse selection) [PR-08]; 8–12×FLC at 0.1 s, empirical [PR-23].
- 2nd-harmonic block 15–20 % typical (snippet-only) [PR-27/28].
- 1000 kVA at 13.8 kV: In = 1000/(√3·13.8) = **41.84 A**; inrush point = **502 A for 0.1 s** [D].
- SEC-specific relay settings: **NOT FOUND** (public). Glover's 13.8 kV fuse/recloser/relay case [GT-R2-2] is the best public 13.8 kV coordination example.

### D2.5 Worked example D2-1: curve points (exact)
Settings: TMS = 0.1, M = I/Is = 10.
- IEC SI: 0.1 × 0.14/(10^0.02 − 1) = 0.1 × 0.14/0.047129 = **0.29706 s**.
- IEC VI: 0.1 × 13.5/9 = **0.15000 s**.
- IEC EI: 0.1 × 80/99 = **0.080808 s**.
- IEEE MI (TD 1): 0.0515/(10^0.02 − 1) + 0.114 = **1.20676 s**. VI: 19.61/99 + 0.491 = **0.68908 s**. EI: 28.2/99 + 0.1217 = **0.40655 s**.
- Matches the [03 §1.4] table.

### D2.6 Worked example D2-2: grading two IEC-SI relays in series on a 13.8 kV radial feeder

**Inputs:**
- R1 at the feeder head, Is1 = 800 A. R2 downstream, Is2 = 600 A, TMS2 = 0.05.
- Maximum fault at R2's location: the D1-1 cable-end value, **10 872.8 A**. CTI 0.3 s.

**Steps:**
1. M2 = 10 872.8/600 = **18.121**; f2 = 0.14/(18.121^0.02 − 1) = **2.3469** → t2 = 0.05 × 2.3469 = **0.11734 s**.
2. M1 = 10 872.8/800 = **13.591**; f1 = 0.14/(13.591^0.02 − 1) = **2.6132**.
3. Required t1 ≥ 0.11734 + 0.30 = 0.41734 s → TMS1,min = 0.41734/2.6132 = **0.15971**. With CTI 0.4: **0.19797**.
4. Choose **TMS1 = 0.20** → t1 = **0.52264 s**, margin **0.405 s** at max fault.
5. Lower currents, margins larger (TMS1 = 0.15 shown, to show the trend):
   - At 3000 A: t2 = **0.21399 s**, t1 = **0.78394 s**, margin **0.570 s**.
   - At 1500 A: t2 = 0.37849 s, t1 = 1.65988 s, margin 1.281 s.
   - This confirms "grade at the maximum".

Both M values are < 20, so the cap is not involved. A separate test should include M > 20 to exercise the cap.

### D2.7 Worked example D2-3: fuse/relay discrimination check (illustrative fuse)

**Inputs:**
- Transformer 1000 kVA at 13.8 kV (In = 41.84 A), inrush point 502 A / 0.1 s.
- Generic fuse (illustrative): Imin = 100 A, K = 2.0 s, arcing 0.01 s.
- Upstream R2 from D2-2 (Is 600 A, TMS 0.05 SI).

**Steps:**
1. Inrush check: t_m(502 A) = 2.0/((5.02)² − 1) = 2.0/24.200 = **0.0826 s < 0.1 s → FAIL**. The fuse would melt on inrush.
2. Raise K to 3.0: t_m = **0.124 s > 0.1 s → pass**.
3. Discrimination at a transformer-terminal fault of 3000 A on the MV side:
   - Fuse total clearing = 3.0/(30² − 1) + 0.01 = 0.003337 + 0.01 = **0.0133 s**.
   - Relay R2: 0.05 × 0.14/((5)^0.02 − 1) = 0.05 × 4.2802 = **0.2140 s**.
   - Margin 0.20 s → discriminates.

All fuse numbers are illustrative and must be labelled so.

---

## D3. Earthing systems and protection against indirect contact (IEC 60364-1 / 60364-4-41)

### D3.1 Definitions and fault loops

**Letter code** [PQ-48 snippet; FP-03 §4, verified]:
- **First letter = source:** T = one point directly earthed; I = isolated or earthed through an impedance.
- **Second letter = exposed-conductive-parts:** T = own earth electrode; N = connected to the source's earthed point.
- **Third letter (TN):** S = separate N and PE; C = combined PEN; C-S = PEN in the supply part, separate after.
- SBC 401 defines TN, TN-S, TN-C-S, TN-C, TT and PEN in IEC 60364 terms [K2-18].

| System | Earth-fault loop | Fault current | Touch voltage on the faulty exposed part (prospective, to remote earth) |
|---|---|---|---|
| TN-S / TN-C-S | phase → fault → PE (or PEN) → source neutral; metallic | `If = U0/Zs` (hundreds of A to kA) | `Ut ≈ If·ZPE = U0·ZPE/(Zph,total + ZPE)`. For phase and PE of equal section with negligible upstream impedance, **Ut ≈ U0/2 = 115 V** [D]. For section ratio m = Sph/SPE, **Ut = U0·m/(1+m)** [FP-04, secondary; derived identically from Z ∝ 1/S] |
| TT | phase → fault → PE → consumer electrode RA → soil → source electrode RB | `Id ≈ U0/(RA + RB)`, a few A | `Ut = Id·RA` |
| IT (first fault) | phase → fault → Rt → soil → line-to-earth capacitances of healthy phases | `Id ≈ 3·ω·C·U0` (bolted, insulation R neglected) [same physics as E-08] | `Ut = Rt·Id` ≤ UL → no disconnection required [FP-03 §5.5] |

- **IT second fault:** behaves as TT (separate electrodes) or TN (collectively bonded) [FP-03 §5.5, verified].
  - Disconnection times for IT second fault (old table): 230/400 V **0.4 s (neutral not distributed) / 0.8 s (distributed)**; 120/240 V 0.8/5 s; 400/690 V 0.2/0.4 s [FP-03 Table 5, **verified (old ed.)**].
  - The QT3 conditions are `Zs ≤ U/(2Ia)` (neutral not distributed) and `Z's ≤ U0/(2Ia)` (distributed). They are printed as images; the text's "58 % smaller impedance" is consistent with them. **uncertain** (formulas not read as text).
- An insulation monitoring device (IEC 61557-8) is required in IT [FP-03].
- The **conventional touch-voltage limit UL = 50 V a.c.** (25 V in special locations). "Below 50 V the tolerance time is indefinite; at 50 V the tolerance time is 5 s" [FP-03 §5.1–5.2, verified]. SBC 401 Art. 41-1.3.2.5 aligns with the 50 V a.c. / 120 V d.c. reduced-voltage thresholds [K2-19, verified].

### D3.2 Disconnection conditions and times

**TN:** `Zs·Ia ≤ U0` — SBC 401 Art. 41-1.4.3, aligned with IEC 60364-4-41 411.4.4 [K2-19, verified].
- Zs = loop of source + phase conductor to the fault + PE back to the source.
- Ia = current giving disconnection within the Table 41.1 time (or 5 s where allowed).
- **Design practice:** add Cmin = 0.95 → `Zs ≤ 0.95·U0/Ia`. This Cmin comes from BS 7671 Appendix 3 [FP-05, verified]. It matches IEC 60909 cmin LV.
- Check against BS 7671 Table 41.3 values: 0.95·230/(5·32) = 1.366 Ω for B32.

**TT:** `RA·IΔn ≤ 50 V` with RCDs (RA = electrode + PE resistance). SBC 401 Art. 41-1.5.2 recommends RCDs for TT [K2-19, verified]; [FP-03] gives the same form.
- With overcurrent devices: `RA·Ia ≤ 50 V` [FP-03]. This usually needs RA well below 1 Ω, so it is impractical: QT3 gets RA ≤ 0.06 Ω for a 125 A MCCB with Ia(5 s) = 750 A [FP-03].

**Maximum disconnection times, IEC 60364-4-41:2005 Table 41.1** (final circuits ≤ 32 A; BS 7671:2018 changed this to ≤ 63 A socket circuits / ≤ 32 A fixed):

| System | 50 < U0 ≤ 120 V | 120 < U0 ≤ 230 V | 230 < U0 ≤ 400 V | U0 > 400 V |
|---|---|---|---|---|
| TN (a.c.) | 0.8 s | **0.4 s** | 0.2 s | 0.1 s |
| TT (a.c.) | 0.3 s | **0.2 s** | 0.07 s | 0.04 s |

Status of the table:
- The TN column (as U0 = 120/230/400/>400 V rows) is **verified (old ed.)** in [FP-03] Table 4.
- The TT column is **secondary** [FP-04]; also IET forum snippets for 230 V TT = 0.2 s.
- d.c. columns not captured.
- SBC 401 Table 41-1 is "aligned" with IEC Table 41.1 [K2-19]. The table there is an image: **values not read**.

**Distribution circuits and circuits > 32 A:** 5 s (TN), 1 s (TT) [K2-19, verified; SBC 401 aligned with 411.3.2.3/411.3.2.4].

**RCD trip-time limits** (IEC 61008-1): 0.3 s at IΔn, 0.15 s at 2IΔn, 0.04 s at 5IΔn [PQ-43].

**MCB instantaneous band** (IEC 60898-1): B 3–5×In, C 5–10×In, D 10–20×In [PQ-44].
- For a loop-impedance check use the **upper** bound (5/10/20×In) [K2-19 verified: "maximum value from the range is always chosen"].

### D3.3 IEC 60479-1 (context only)

Time–current zones for 15–100 Hz, body current vs duration [FP-03 Table 1, verified; QT3 uses zone numbers 1–4, current editions label them AC-1…AC-4]:
1. Usually no reaction.
2. Usually no harmful physiological effects.
3. Usually no organic damage. Likely muscular contractions and breathing difficulty; reversible heart disturbances "increasing with current magnitude and time".
4. As zone 3, plus a probability of ventricular fibrillation up to ≈ 5 % (curve c2) and 50 % (c3), and above 50 % beyond c3.

- 30 mA RCD rationale: [PQ-45].
- The lab should **show** the zones as a picture. Do **not** compute individual risk from them.
- Exact curve coordinates are not taken from a primary source: **not encoded**.

### D3.4 Saudi LV practice (status unchanged, one new data point)

- SEC supply: Dyn11, LV neutral solidly earthed at the transformer and multiply earthed (poles and consumer) [KSA-05][KSA-06].
  - Max earth resistances: **5 Ω** for system ground and distribution substations; **20 Ω** for MV/LV poles [KSA-05].
  - This behaves as TN-C(-S) / PME-like (inference, [K2] §6).
- **New:** an EXPRO (Saudi government projects authority) standard drawing for street lighting labels the installation "380/220V, 20KA 3Ø, 4W, 60HZ, **TN-S**" [FP-06, verified].
  - This is a consumer-side installation designation. It does not say what SEC supplies.
  - Vendor blogs say TN-C-S is most common in Saudi housing [K2 KSA-40; FP search snippet]. **low reliability**.
- An official SEC or SBC statement of the public-supply earthing type is still **NOT FOUND**.
- **Lab default:** "TN-C-S (inferred: SEC multiple-earthed neutral + TN-S installation)". Allow switching to TT and IT for teaching. Flag the inference on screen.

### D3.5 Picture-based lab design ideas
1. **Animated loop tracer.** Tap a fault point on a house cut-away (washing machine casing). The current path lights up: phase → casing → PE → MET → PEN → transformer star point (TN-C-S); or → electrode → soil → SEC 5 Ω electrode (TT). The loop impedance adds up segment by segment, with the formula beside it.
2. **Touch-voltage gauge.** A person-figure touches the casing. The gauge shows Ut, against a 50 V band and the time allowed (Table 41.1). A stopwatch races the device trip time (MCB curve band / RCD time). The outcome is green (disconnected in time), amber (Ut < 50 V, no time limit) or red.
3. **Slider pairs:** circuit length and cross-section (Rph, RPE) → Zs → If → which MCB types (B/C/D) still trip within 0.4 s → the "RCD needed" verdict. This mirrors the [K2-19] "permissible cable length" practice.
4. **TT electrode game:** dry Riyadh soil → high RA → show why an RCD is mandatory (RA ≤ 1667 Ω for 30 mA vs ≈ 0.06 Ω with an MCCB).
5. **Broken PEN** (reuse [PQ-46]): casing voltage rises towards U0 with no fault. Shows the TN-C-S weakness and the TT/open-PEN remedy (EV chargers).
6. **IT first fault:** a lamp keeps burning, the IMD alarm sounds, Ut is a few volts. A second fault on another phase → a trip as TN.

### D3.6 Worked examples

**D3-1 TN-S final circuit, 230 V.**
- Inputs (illustrative): Ze (source + upstream loop) = 0.30 Ω; circuit 30 m, phase 4 mm² Cu, PE 2.5 mm² Cu; ρ = 0.018 Ω·mm²/m at 20 °C (value used in CT158 [SC-01]); conductor temperature correction ignored.
1. Rph = 0.018 × 30/4 = **0.1350 Ω**. RPE = 0.018 × 30/2.5 = **0.2160 Ω**.
2. Zs = 0.30 + 0.135 + 0.216 = **0.6510 Ω** → If = 230/0.651 = **353.3 A**.
3. Ut ≈ If·RPE = **76.3 V** > 50 V → disconnection is required within **0.4 s**.
4. Device check, Zs,max = 0.95·230/Ia:
   - **B32**: Ia = 5 × 32 = 160 A → Zs,max = **1.366 Ω** ≥ 0.651 ✓ (instantaneous trip).
   - **C32**: 320 A → **0.683 Ω** ✓ (marginal).
   - **D32**: 640 A → **0.341 Ω** ✗ → needs an RCD or a larger cross-section.
- Sanity: with equal sections and Ze = 0, Ut = U0/2 = **115 V** [D].

**D3-2 TT house.**
- Inputs: RA = 50 Ω (consumer electrode, illustrative); RB = 5 Ω (the SEC maximum for system ground [KSA-05]); U0 = 230 V; conductor impedances neglected.
1. Id = 230/(50 + 5) = **4.182 A**.
2. Ut = Id·RA = **209.1 V**: dangerous. A B16 MCB needs 80 A → **no trip**.
3. With a 30 mA RCD: RA·IΔn = 50 × 0.03 = **1.5 V** ≤ 50 V ✓. RA,max = 50/0.03 = **1666.7 Ω**, matching QT3's 1666.6 Ω [FP-03]. With 300 mA: 166.7 Ω.

**D3-3 IT first fault, 230/400 V.**
- Inputs: total line-to-earth capacitance per phase C = 1 µF, f = 60 Hz, Rt = 10 Ω (illustrative).
1. Id ≈ 3·ω·C·U0 = 3 × 376.99 × 1×10⁻⁶ × 230 = **0.2601 A**.
2. Ut = Rt·Id = **2.60 V** ≤ 50 V → no disconnection is needed; the IMD alarms [FP-03].

---

## D4. Motor starting and voltage dip

### D4.1 Starting current and methods

**DOL starting current:**
- Usually **6–8×In**, sometimes > 10×In; up to 14×In exists. The magnetisation peak can exceed 20×In for the first instant [FP-08, verified].
- Binder: "up to 5 … 8-times rated current"; design target "usually 5 … 7 times" [FP-10, verified].
- Peak inrush can reach **2.8×** the RMS locked-rotor current (LRC). No standard limits peak inrush; NEMA Design B limits LRC [FP-09, verified].

**NEMA locked-rotor code letters (kVA/hp)** [FP-09 Table 1, from NEMA MG 1-2011, verified]:
- A 0–3.15; B 3.15–3.55; C 3.55–4.0; D 4.0–4.5; E 4.5–5.0; F 5.0–5.6; G 5.6–6.3; H 6.3–7.1; then 7.1–8.0, 8.0–9.0, 9.0–10.0, 10.0–11.2 (letters printed "I, J, K, L"). The table continues to V at ≈ +12.3 % per letter.
- Note: NEMA omits the letter I, so the source's "I" row is presumably J (**uncertain** labelling).
- LRC = hp × (kVA/hp)/(√3·kV).
- SEC: if unknown, assume starting kVA = **6 × hp (or kVA rating)** [KSA-02 DPS §4.5.5].

**Star-delta:**
- Line current **1/3** of DOL. Winding voltage 1/√3 → torque ∝ V² → **1/3** of DOL torque (theoretical); ABB says "a more true value is 25 %" [FP-08, verified].
- Only for motors that run in delta. SEC DPS treats star-delta as an autotransformer at tap 0.577 [KSA-02].

**Autotransformer, tap k:** motor voltage k·U; motor current k·IDOL; **line current k²·IDOL**; torque k²·TDOL. SEC DPS: "Adjusted Motor Starting kVA = (Tap)² × Motor Starting kVA"; taps 50/65/80 % [KSA-02 §4.5.3, §4.5.5, verified].

**Soft starter (voltage ramp):**
- Current ≈ ∝ V; torque ≈ ∝ V². "50 % voltage → about 50 % current, about 25 % torque" [FP-08, verified].
- Typical settings: initial voltage 30 %, ramp 5–10 s, current limit **3–5×Ie** depending on the application [FP-08 application tables, verified].

**VFD:** rated torque from standstill at about rated current; the drive trips at about 1.5×In [FP-08, verified].

### D4.2 Voltage dip at the point of common coupling (PCC)

**SEC DPS 2004 §4.5 manual method** [KSA-02, verified, pp. 70–75]:
`VD % = 100·S_st,adj / (S_sc + S_st,adj)`
- S_sc = √3·U_LL·I_sc (3-phase short-circuit kVA at the interface).
- S_st,adj = tap²·S_start.
- This is the impedance-magnitude divider (motor locked-rotor impedance in series with the source impedance).
- The common approximation `ΔV ≈ S_st/S_sc` is the first-order form and slightly overstates the dip [D].

**Exact phasor divider** [D]: `V_PCC/E = Z_m/(Z_sys + Z_m)`
- Z_m = (U²/S_st)·(cos φ_st + j sin φ_st).
- Z_sys from the short-circuit R/X.
- With a low-R/X system and starting pf 0.2–0.4 the phasors are nearly collinear, so the magnitude formula is within about 0.1 percentage point (example D4-2).
- Starting pf "0.2–0.4": **no source located** for the range. **NOT FOUND** — keep it as a labelled slider.

**Limits:**
- **SEC:** non-repetitive dips such as motor starting ≤ **7 %** of nominal, not more than **3 times per day** (DPS §1.8.1). Motors starting 2–3×/day may dip up to 7 % at the SEC–customer interface (§4.5.2). SEC will not approve the connection until the dip is within criteria (§4.5.3) [KSA-02, K2-04, verified].
- **IEC 61000-3-3** (equipment ≤ 16 A per phase, public LV, edition 1994+A1:2001+A2:2005) [FP-07, verified]:
  - Pst ≤ 1.0, Plt ≤ 0.65.
  - d(t) must not exceed 3.3 % for more than 500 ms.
  - dc ≤ 3.3 %.
  - dmax ≤ **4 %** without conditions; **6 %** for manually switched equipment, or automatic > 2/day with delayed or manual restart; **7 %** for attended equipment or ≤ 2/day with delayed restart.
  - Later editions (3.x) not checked. IEC 61000-3-11 covers ≤ 75 A with conditional connection (preview only, not read).
- **Typical "3 % / 6 %" utility guidance:** no public source located beyond the above. **NOT FOUND** as a separate rule; do not present it.

### D4.3 Torque–speed model (Kloss)

**Kloss function:** `T/Tb = 2 / (s/sb + sb/s)`.
- Breakdown slip sb = Rr'/Xr'; breakdown torque Tb ∝ U². It neglects stator resistance (Rs = 0) and assumes constant rotor parameters [FP-10, Binder eq. 4.2-36…39, verified].
- Low-voltage operation: "Too low voltage causes a drop of breakdown torque by square of voltage" (360/400 V → Tb × 0.81) [FP-10, verified].

**Limits to state in the lab:**
- Real cage rotors use **current displacement (deep-bar / double-cage)** to raise starting torque [FP-10 §4.2 f, verified]. A constant-parameter Kloss curve therefore **under-estimates locked-rotor torque**.
- ABB quotes starting torque 1.5–2.5×Tn for ≤ 30 kW and 2–3×Tn up to 250 kW [FP-08]. Kloss with Tb = 2.5·Tn and sb = 0.2 gives only 0.96·Tn at s = 1 (D4-3).
- **Lab recommendation:**
  - Use Kloss for the running region (s ≤ sb).
  - Take locked-rotor torque and current as separate nameplate-type inputs, joined by a monotone interpolation between s = 1 and s = sb. Label it "teaching curve, not a motor datasheet".
  - Or use the full equivalent circuit with an s-dependent rotor resistance (future).
- **Acceleration:** `J·dω/dt = T_m(s,V) − T_L(ω)`. Start succeeds only if T_m(V_dip) > T_L at all speeds. With star-delta (×1/3) this is often marginal [FP-08].

### D4.4 Worked examples

**D4-1 SEC DPS published example** (reproduce exactly) [KSA-02 §4.5.5 (c)–(d)]:
- Inputs: 2200 hp, 4160 V motor, NEMA code F (≈ 5.4×), autotransformer 65 % tap, 1 kVA/hp; interface I_sc = 1726 A at 13.8 kV.
1. Adjusted starting kVA = 0.65² × 5.4 × 2200 = **5019.3 kVA** (published 5,019).
2. S_sc = 13.8 × 1726 × √3 = **41 255 kVA** (published 41,255; the PDF prints "x 3" for √3).
3. VD = 100 × 5019.3/(41 255 + 5019.3) = **10.85 %** (published 10.8 %) > 7 % → not acceptable at that interface.
- The text's conclusion paragraph is garbled: it mentions 7 % and 4.0 % from the computer method. **Use only the arithmetic as the golden value.**

**D4-2 LV motor on the D1-2 transformer bus.**
- Inputs (illustrative): 75 kW, 400 V, η = 0.94, cos φ = 0.86, DOL I_st = 7×In. PCC = LV terminals of the 1000 kVA Dyn11. S_sc from I"k3 at c = 1.0: 25.0857/1.1 = 22.805 kA (same impedance as D1-2).
1. In = 75 000/(√3 × 400 × 0.94 × 0.86) = **133.91 A**. I_st = **937.37 A**. S_st = √3 × 400 × 937.37 = **649.43 kVA**.
2. S_sc = √3 × 400 × 22 805 = **15.800 MVA**.
3. DOL dip:
   - SEC formula: 100 × 649.43/(15 800 + 649.43) = **3.948 %**.
   - Approximation S_st/S_sc = 4.110 %.
   - Exact phasor (Z_sys angle from D1-2, R/X 0.149): pf_st 0.2 → **3.943 %**; 0.3 → 3.904 %; 0.4 → 3.822 %.
4. Other starters (SEC formula):
   - Star-delta (×1/3): S = 216.48 kVA → **1.352 %**.
   - Autotransformer 65 %: S = 274.38 kVA → **1.707 %**.
   - Soft-start at 3.5×In (×0.5): **2.014 %**.
   - All ≤ 7 % SEC. The DOL value of 3.9 % would exceed the IEC 61000-3-3 4 % class only if the motor were a ≤ 16 A appliance (not applicable here; context only).

**D4-3 Kloss torque points.**
- Inputs: Tb = 2.5·Tn, sb = 0.2 (illustrative).
- T/Tn = 2.5 × 2/(s/0.2 + 0.2/s):
  - s = 1 → **0.9615**
  - s = 0.5 → **1.7241**
  - s = 0.2 → **2.5000**
  - s = 0.05 → **1.1765**
  - s = 0.02 → **0.4950**
- Star-delta start at s = 1: 0.9615/3 = **0.3205·Tn**. If the load needs 0.5·Tn at standstill, the start fails.

---

## D5. Physics sanity properties (property-based tests)

**Short circuit (D1)**
1. I"k3 > 0 and finite for any energised bus.
2. I"k strictly decreases with added series impedance (cable length, transformer uk).
3. 1.02 ≤ κ < 2.0; ip ≤ 2√2·I"k; κ decreases as R/X increases.
4. I"k,min ≤ I"k,max (cmin ≤ cmax, S"kQ,min ≤ S"kQ,max, R(θe) ≥ R20).
5. Far from generators: Ib = Ik = I"k.
6. SLG with Z0 = Z1 equals the 3-phase value. With Z0 → ∞ (isolated, no C0) the SLG current → 0. Adding 3Rn lowers I"k1 monotonically. With 3Rn ≫ |Z1 + Z2 + Z0|: I"k1 → E/Rn.
7. LL = (√3/2)·I"k3 when Z2 = Z1.
8. An LV SLG on Dyn produces 3I0 = 0 on the MV side and current in two MV lines.
9. Doubling S"kQ never lowers I"k at any bus.
10. KT = 1 in the min case. KT decreases as xT increases. KT ≈ 1 ± 0.05 for distribution transformers [D].
11. The current divider sums: the fault current equals the sum of source contributions (Kirchhoff) within 1e-9.

**Protection (D2)**
12. t(I) = ∞ for I ≤ Is. t(I) is strictly decreasing for Is < I < 20·Is and constant above 20·Is (cap).
13. t scales linearly with TMS.
14. The order at high M is EI < VI < SI (for M above the crossing points). Test at M = 10: 0.0808 < 0.150 < 0.297 for TMS 0.1.
15. For two graded relays, margin(I) = t_up(I) − t_down(I) is smallest at the maximum through-fault current. It is ≥ CTI there, and hence everywhere for same-curve relays where Is_up > Is_down. Test numerically rather than assume.
16. Travel integral: for constant current, the operate time equals t(I). Travel ∈ [0, 1].
17. Illustrative fuse: t_melt is decreasing, and I²t → constant as I → ∞. No melt below Imin. Total clear > melt.

**Earthing (D3)**
18. TN: Ut ≤ U0, and Ut = U0·m/(1+m) with Ze = 0. Ut decreases when the PE section increases.
19. TT: Ut < U0 always. Ut → U0 as RB → 0. RA·IΔn ≤ 50 V ⇔ Ut,fault ≤ 50 V at Id = IΔn.
20. Zs ≤ 0.95·U0/Ia ⇔ "trips in time" for MCB types: Zs,max(B) > Zs,max(C) > Zs,max(D) for the same In.
21. IT first fault: Id ∝ C and f; Ut ≪ 50 V for typical C.

**Motor (D4)**
22. Star-delta line current = DOL/3 exactly (ideal); torque = DOL/3 (ideal).
23. Autotransformer: line current = k²·DOL; torque = k²·DOL.
24. Soft starter: current ∝ V, torque ∝ V².
25. The dip increases monotonically with S_st and decreases with S_sc. 0 < dip < 100 %. The SEC formula gives a dip ≤ S_st/S_sc.
26. Kloss: maximum at s = sb equal to Tb. Symmetric in ln(s/sb). T(s=0) = 0.
27. Energy and power balance (if the lab shows P/Q): S_motor,start = √3·U·I_st; P + jQ consistent with the pf slider.

---

## Engine notes (for the lead; no code changed)
- `shortcircuit.ts`:
  - Matches D1 for MV radial faults: c, ZQ, R/X split, κ formula, SLG sequence algebra.
  - Gaps: (a) the min case should use a separate `S"kQ,min` (pandapower convention); (b) no transformer KT / LV faults; (c) κ for closed rings should use Method C (fc = 24 Hz) or B (1.15); (d) no Ith.
- `protection.ts`: matches D2 constants and the 20× cap. Add fuse curves only as the labelled illustrative model.

---

## Sources

New IDs **[FP-xx]**. Existing IDs are cited inline and listed in `research/SOURCES.md`.

| ID | Title | Publisher / author, year | URL | Status | Supports |
|---|---|---|---|---|---|
| [FP-01] | IS 13234:1992 "Guide for short-circuit current calculation in three-phase a.c. systems" (identical to IEC Pub 909:1988), reaffirmed 2002 | Bureau of Indian Standards (public copy, Public.Resource.Org) | https://law.resource.org/pub/in/bis/S05/is.13234.1992.pdf | verified (old IEC edition) | Table I c factors (1988); ZQ = c·UnQ²/S"kQ and referral by tr²; RQ = 0.1·XQ, XQ = 0.995·ZQ; ZT/RT formulas; κ = 1.02 + 0.98e^(−3R/X); Methods A/B/C (1.15 factor, 1.8/2.0 caps, fc 20/24 Hz); Ib = Ik = I"k far from generators; neglected effects (arc R, fault evolution, taps) |
| [FP-02] | pandapower 3.5.6, modules `shortcircuit/calc_sc.py`, `kappa.py`, `currents.py`, `build_bus.py`, `build_branch.py`, `pd2ppc_zero.py` | Univ. Kassel / Fraunhofer IEE, 2016–2026 (BSD-3) | https://pypi.org/project/pandapower/ ; https://github.com/e2nIEE/pandapower | verified (code read; package run) | calc_sc options; c values incl. LV 10 % cmin 0.9; KT max-only and applied to Z0T (comment cites IEC 60909-0:2016 §6.3.3); κ methods B/C; Ith m-factor with f hard-coded 50; cross-check of D1-1/D1-2 |
| [FP-03] | Technical Application Papers No. 3 "Distribution systems and protection against indirect contact and earth fault" (1SDC007102G0201) | ABB SACE, May 2006 | https://library.e.abb.com/public/919c0020f203b3b2c125719c005205f4/1SDC007102G0201.pdf | verified (based on pre-2005 IEC 60364-4-41) | TN/TT/IT definitions and loops; 50 V/5 s, 25 V special locations; RA·IΔn ≤ 50 and RA·Ia ≤ 50 examples (0.06 Ω, 1666.6 Ω); Zs·Ia ≤ U0; TN Table 4 (0.8/0.4/0.2/0.1 s); IT first fault Rt·Id ≤ UL, IMD (IEC 61557-8), IT Table 5; IEC 60479-1 zones 1–4 |
| [FP-04] | "Why 0.4 seconds? Maximum disconnection times" | VIOX Electric (vendor blog), undated (fetched 2026-12-04) | https://viox.com/why-0-4-seconds-maximum-disconnection-times/ | secondary (WebFetch summary) | Table 41.1 TN/TT values incl. TT 0.3/0.2/0.07/0.04 s; 5 s TN / 1 s TT distribution circuits; Ut ≈ U0·m/(1+m) |
| [FP-05] | "Determining the maximum earth fault loop impedance for protective devices to BS EN 60898 / BS EN 60947-2", Wiring Matters Issue 94 | IET, March 2023 | https://electrical.theiet.org/wiring-matters/years/2023/94-march-2023/determining-the-maximum-earth-fault-loop-impedance-for-protective-devices-to-bs-en-60898-bs-en-60947-2/ | verified (WebFetch summary; formulas are images) | Zs ≤ Cmin·U0/Ia with Cmin = 0.95 (BS 7671 App. 3); 0.8 factor for measured-at-ambient comparison; D50 example 1000 A at 0.4 s → 0.22 Ω |
| [FP-06] | "Standard Drawing Single Line Diagram for Street Lighting, Sheet 1 of 1" | EXPRO (Expenditure Efficiency & Projects Authority, KSA), undated | https://www.expro.gov.sa/api/uploads/Standard%20Drawing%20Single%20Line%20Diagram%20for%20Street%20Lighting%20Sheet%201%20of%201.pdf | verified (pdftotext) | Installation labelled "380/220V, 20KA 3Ø, 4W, 60HZ, TN-S" (consumer side) |
| [FP-07] | IEC 61000-3-3:1994+A1:2001+A2:2005 (consolidated) sample pages | IEC via iTeh Standards | https://cdn.standards.iteh.ai/samples/6639/7b7f80fd83b54c43b128718985bd33fa/IEC-61000-3-3-1994.pdf | verified (clause 5 read; later editions not checked) | Pst ≤ 1.0, Plt ≤ 0.65, d(t) 3.3 % / 500 ms, dc ≤ 3.3 %, dmax 4/6/7 % with conditions |
| [FP-08] | Softstarter Handbook (1SFC132060M0201) | ABB, c. 2012 | https://library.e.abb.com/public/6b4e1a3530814df0c12579bb0030e58b/1SFC132060M0201.pdf | verified | DOL 6–8×In (up to 14×; >20× magnetisation peak); starting torque 1.5–2.5 / 2–3×Tn; star-delta 1/3 current and torque (≈25 % practical); soft starter I ∝ V, T ∝ V²; current-limit 3–5×Ie settings; VFD ≈ In, trip 1.5×In |
| [FP-09] | Motor Systems Tip Sheet #6 "Avoid Nuisance Tripping with Premium Efficiency Motors" (DOE/GO-102012-3731) | US DOE Advanced Manufacturing Office, Nov 2012 | https://www.energy.gov/sites/prod/files/2014/04/f15/avoid_nuisance_motorsys_ts6.pdf | verified | NEMA MG 1-2011 locked-rotor code letters A–L (kVA/hp), +12.3 %/letter to V; LRC formula; peak inrush up to 2.8× LRC; Design B limits LRC |
| [FP-10] | "Motor Development for Electrical Drive Systems" (lecture text book, SS 2017) | A. Binder, TU Darmstadt, Inst. for Electrical Energy Conversion | https://www.etit.tu-darmstadt.de/media/ew/rd/ew_vorlesungen/lv_md/Text_book.pdf | verified | Kloss function (Rs = 0) eq. 4.2-36…39; Tb ∝ U² (Ex. 4.3-2); starting current 5…8 (5…7)×In; rotor current displacement raises starting torque |
| [FP-11] | IEC 60269-1:2024 Ed. 5.0 sample (front matter) | IEC via iTeh Standards | https://cdn.standards.iteh.ai/samples/103793/ce909189015d482aa95279655a7e2fcc/IEC-60269-1-2024.pdf | verified (ToC only) | Existence of Table 3 (conventional time/current gG, gM), Table 4 (gates), clause 6.6.3/6.6.4 |
| [FP-12] | Mersen EduPack TM-104 "IEC 60269 gG/aM standard LV fuses" | Mersen, 2018 | https://ep-ca.mersen.com/sites/mersen_ca/files/2018-11/TM-104-Mersen-EduPack-IEC60269-gG-aM-Standard-Low-Voltage-Fuses.pdf | snippet-only (PDF 403) | gG 1.25·In / 1.6·In conventional currents; conventional time 1 h–4 h by rating |
| [FP-13] | IEC 60909-0 Ed. 3.0 (2026-07) preview listing | ANSI Webstore | https://webstore.ansi.org/preview-pages/IEC/preview_iec60909-0%7Bed3.0%7Den.pdf | snippet-only (403) | Existence of a 2026 edition; contents unknown |
| [FP-14] | IEC 60282-1 Ed. 7.1 (2014) preview | IEC Webstore | https://webstore.iec.ch/p-preview/info_iec60282-1%7Bed7.1%7Db.pdf | snippet-only | Clause 4.11 time-current characteristics; 6.7 tests (tolerance values not seen) |

**Existing IDs cited:**
- Faults and short circuit: SC-01, SC-02, SC-05, SC-07, SC-08 (+ round-1 claim IDs N-, F-, Z-, E-).
- Protection: PR-01…PR-07, PR-08, PR-09, PR-13, PR-22, PR-23, PR-27/28.
- Round 2: S2-07, SP2-06.
- Power quality and LV: PQ-43…PQ-48.
- KSA context: KSA-01, KSA-02 (DPS 2004, incl. §4.5), KSA-05, KSA-06, KSA-07, KSA-08, K2-04, K2-06, K2-18, K2-19 (PCIC SA22_68 now read in full: Zs·Ia ≤ U0 Art. 41-1.4.3; RA·IΔn ≤ 50 V Art. 41-1.5.2; 0.4 s ≤ 32 A; 5 s TN / 1 s TT; 50 V/120 V d.c. Art. 41-1.3.2.5; MCB upper-bound practice).
- Transformer spec: T12-c/g/h.

---

## Open questions for round 2
1. **IEC 60909-0 edition.**
   - Read Table 1 of the 2016 edition and the new **Ed. 3.0 (2026)**. Settle LV cmin for 10 % tolerance (0.95 vs 0.90).
   - Confirm that KT is max-only and applies to Z0T (currently pandapower code only).
   - Get the clause numbers for κ methods and Ith (m, n).
   - Decide whether the 1.15 drop below R/X 0.3 is normative.
2. **SEC LV tolerance band** (Distribution Code voltage table in [KSA-01]): map it to 6 % or 10 % for c selection.
3. **pandapower Ith at 60 Hz:** f is hard-coded to 50. Report upstream, or compute Ith in our own test harness.
4. **IEC 60364-4-41:2005 Table 41.1:** read a primary or authoritative copy (IEC preview, a national adoption such as IS 732, or BS 7671 extract) to verify the TT column and the d.c. columns. Read SBC 401 Table 41-1 (image) to confirm Saudi values and the ≤ 32 A scope.
5. **IT second-fault formulas** (Zs ≤ U/2Ia, Z's ≤ U0/2Ia): read as text in the 2005 edition.
6. **Saudi public LV supply earthing type** (TN-C-S vs TT): still not stated by SEC or SBC. Candidates: SEC LV service-connection standard, SDCS-01/02 underground grounding parts, SBC 401 chapter on supply systems.
7. **Fuse data:** IEC 60269-1 Table 3/4 values (conventional times, gates) and IEC 60282-1 TCC tolerance. A public 13.8 kV-applicable fuse TCC dataset would allow replacing the illustrative fuse.
8. **IEEE C37.112-2018** constants vs 1996 (unchanged?).
9. **Motor starting:** a public source for typical starting power factor (0.2–0.4 claimed in the brief). Also the current SEC Distribution Code clause on motor starting and dips (DPS 2004 is the only text read; check whether the 2020 Distribution Code changed 7 %/3 per day). Also IEC 61000-3-11 conditional-connection limits.
10. **Better torque–speed model:** a public deep-bar / double-cage parameter set, so the lab's locked-rotor torque is not a hand-tuned interpolation.
11. **IEC 61000-3-3 Ed. 3.x:** confirm that the limits are unchanged from the 1994+A2 text.
