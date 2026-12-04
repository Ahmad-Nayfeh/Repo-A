# 20 — Content research: AC fundamentals, power, three-phase, transformer, per-unit, cables (Tayyar / تيّار labs C1–C6)

_Research round for the Tayyar interactive labs. Written 2026-12-04. Scope: the physics and standards each lab must get right, worked examples solved by hand (later usable as unit tests), and what a lab can honestly show._

**Rules applied.** Every number has a source ID (`AC-xx`, or an existing repo ID such as `[T12-c]`), or it is labelled **derived** (computed here from sourced inputs), or **assumption** (a choice made for a lab, not a fact). An "example input" is a number chosen only to make an exercise concrete; it is not presented as typical. D-004 applies: no alfanar values are used. Status words: **verified** = I read the primary or authoritative secondary text; **verified-secondary** = read in a manufacturer or university document that reproduces the standard; **snippet-only** = seen only in a search snippet.

**Key verified anchors from this round (read in the document):**
- IEC 60038:2009 Table 1: 230/400 V is a standard 50 Hz and 60 Hz system. Table 3, Series II: **13.8 kV nominal, 14.52 kV highest voltage for equipment**, with footnote b, "should not be used for new public distribution systems" [AC-01].
- IEC 60076-5:2006 Table 1, minimum short-circuit impedance: **25–630 kVA 4.0 %; 631–1250 kVA 5.0 %; 1251–2500 kVA 6.0 %**. Table 2: system short-circuit power for Um 7.2/12/17.5/24 kV is **500 MVA** [AC-02].
- IEC 60076-1 (via IS 2026-1:2011, based on IEC 60076-1:2000), 3.10.6: phasors rotate counter-clockwise, and "rising numbers indicate increasing phase lag". The worked example in clause 6 reads: "Dyn11 … The LV winding lags the HV by 330°". **So Dyn11 means the LV leads the HV by 30°** [AC-03].
- IEC 60076-8:1997 (via IS 2026-8:2009, identical text) clause 7.5 gives a worked voltage-drop example: 4.8 % to first order, 5.0 % complete. It is a golden test [AC-04].
- SEC DPS 2004 has cable R/X at 60 Hz, cable ratings at **35 °C ground, 2.0 K·m/W, 1.0 m depth**, voltage-drop allocations, a voltage-drop formula with K constants, and "PF ≥ 0.85 lagging, never leading" [AC-10].

---

## 0. Conventions used across all six labs (decide once, apply everywhere)

| # | Convention | Choice | Justification / source |
|---|---|---|---|
| K1 | Time reference | **Cosine**: v(t) = √2·V·cos(ωt + θ) ↔ phasor **V = V∠θ** | Power-engineering norm; Utah ECE 3600 notes write `v(t) = √2·V1·cos(377t+θ) ↔ V1∠θ (RMS)` [AC-11] |
| K2 | Phasor magnitude | **RMS**, not peak | Same source [AC-11]: "Use RMS in power calculations". With RMS phasors, S = V·I* has no ½ factor. If peak phasors were used, S = ½·V·I*, a classic source of factor-2 bugs |
| K3 | Frequency | **60 Hz**, ω = 2π·60 = **376.991 rad/s** (derived) | KSA 60 Hz [KSA-03 via research/01] |
| K4 | Sign convention | **Passive (load) sign convention.** Current is defined as entering the + terminal of the element, so P > 0 means absorbed | Lets "load P, Q > 0" match bills and SEC rules ("lagging PF") |
| K5 | Complex power | **S = V·I\*** = P + jQ (RMS phasors) | [AC-11]. The engine already uses `I_load = conj(S/V)` (src/engine/powerflow.ts line 9), which is consistent |
| K6 | Reactive sign | **Q > 0 for an inductive load** (absorbs vars); Q < 0 for a capacitor | [AC-11]: "inductors → +Q", capacitive "Reactive power is negative" |
| K7 | Power-factor naming | PF = P/|S| ∈ [0, 1] plus a word: **lagging** (I lags V, Q > 0) or **leading** | [AC-11]; SEC writes "0.85 lagging" [AC-10]. Never show a signed PF without the word |
| K8 | Angle of impedance | φ = θv − θi = arg(Z). Positive means inductive | derived from K4–K6 |
| K9 | Phase sequence | **ABC (positive), counter-clockwise rotation**: Vb = Va∠−120°, Vc = Va∠+120°. Saudi Grid Code: "R-Y-B counter-clock-wise phase rotation" | [KSA-03 via research/01 line 17]; IS 2026-1 6 "counter-clockwise, giving the sequence I — II — III" [AC-03] |
| K10 | Operator | a = 1∠120° = −½ + j√3/2 | [F-10 via research/02] |
| K11 | 3-phase quoted voltages | Line-to-line RMS (400 V, 13.8 kV); per-phase equivalent star uses V/√3 | IEC 60038 Table 3 note a: "values indicated are voltages between phases" [AC-01] |
| K12 | Per-unit bases | S_base = 3-phase, V_base = line-to-line; Z_base = V_base²/S_base | [AC-12] |

**Lab rule:** every phasor diagram carries a small badge reading "RMS · cos-reference · ABC". Every Q readout carries an "inductive +" tooltip. A "peak phasor" toggle can exist as an advanced view, but then S = ½·V·I* must also switch.

---

## C1. Phasors and AC basics

### C1.1 Model and equations
- Sinusoid: v(t) = Vm·cos(ωt + θ). Here Vm is the peak in V, ω = 2πf in rad/s, and θ is in rad or °.
- RMS: V = √[(1/T)∫v² dt]. For a sinusoid, **V = Vm/√2** [AC-11]. This holds only for pure sinusoids. The lab must not apply √2 to a distorted wave ([AC-11]: "Most AC meters don't measure true RMS").
- Phasor: **V = V∠θ = V·cosθ + j·V·sinθ**, and v(t) = Re{√2·V·e^{jωt}} [AC-11].
- Element impedances, with Z = V/I in Ω:
  - R: Z = R, φ = 0°.
  - L: Z = jωL = jX_L, with X_L = ωL. Current lags voltage by 90°.
  - C: Z = 1/(jωC) = −jX_C, with X_C = 1/(ωC). Current leads by 90°.
- Series: Z = ΣZk. Parallel: 1/Z = Σ1/Zk (admittance Y = G + jB).
- Series RLC: Z = R + j(ωL − 1/(ωC)). Resonance is at ω0 = 1/√(LC); there |Z| = R (minimum) and φ = 0.
- Parallel RLC: |Z| is maximum at the same ω0, for an ideal L and C.
- The complex plane uses the real axis = 0°. Angles are measured counter-clockwise (K9).

### C1.2 Assumptions and validity
- Linear, time-invariant elements, in sinusoidal steady state at one frequency. Phasors do not describe transients (switching, inrush) or harmonics; each harmonic needs its own phasor.
- Lumped elements: valid when the line is short compared with the wavelength. At 60 Hz, λ ≈ c/f ≈ 5000 km (derived), so every distribution circuit is "short".

### C1.3 Common simplifications and their errors
- Using peak instead of RMS gives power 2× too large (derived).
- A sine vs cosine reference only shifts every angle by 90°. Ratios, powers and PF are unchanged, but mixing the two in one diagram is wrong.
- An ideal inductor (no R) gives φ = 90° exactly. A real coil does not.

### C1.4 Standards
None normative. The conventions follow textbook and university notes [AC-11]. IEC 60050 (vocabulary) was not consulted.

### C1.5 Worked examples (hand-solved)

**E1.1 — time domain → phasor.** v(t) = √2·230·cos(376.99t + 30°) V.
- RMS phasor: V = 230∠30° V.
- Rectangular: 230·cos30° = 230 × 0.866025 = **199.19 V**. 230·sin30° = **115.00 V**.
- V = 199.19 + j115.00 V. Peak = 230√2 = 325.27 V.

**E1.2 — series RL at 60 Hz.** R = 10 Ω, L = 50 mH, V = 230∠0° V.
1. X_L = ωL = 376.991 × 0.05 = **18.850 Ω**.
2. Z = 10 + j18.850. |Z| = √(100 + 355.32) = √455.32 = **21.338 Ω**. φ = atan(18.850/10) = **62.05°**.
3. I = V/Z = 230/21.338 ∠−62.05° = **10.779 A ∠−62.05°** (lagging).
4. S = V·I\* = 230 × 10.779 ∠+62.05° = **2479.2 VA ∠62.05°**. P = I²R = 116.19 × 10 = **1161.9 W**. Q = I²X_L = 116.19 × 18.850 = **2190.0 var**.
5. PF = cos62.05° = **0.4686 lagging**.
- Test tolerance: 1e-3 relative.

**E1.3 — series RLC, capacitive side of resonance.** As E1.2, plus C = 100 µF in series.
1. X_C = 1/(376.991 × 100e-6) = **26.526 Ω**.
2. Z = 10 + j(18.850 − 26.526) = 10 − j7.676 Ω. |Z| = **12.607 Ω**. φ = **−37.51°**, so the circuit is capacitive and the current leads.
3. |I| = 230/12.607 = **18.244 A**, at ∠+37.51°.
4. Resonance: f0 = 1/(2π√(0.05 × 100e-6)) = 1/(2π × 2.2361e-3) = **71.18 Hz**. Above 60 Hz, so at 60 Hz the capacitor dominates. This is consistent with step 2.
- Teaching point: at resonance |I| = 230/10 = 23 A, and the voltage across L alone = 23 × ωL > 230 V. That is resonant overvoltage.

### C1.6 Lab notes
- Show a rotating phasor and its cos projection, side by side.
- Sliders for R, L and C. Show the impedance triangle.
- A frequency sweep shows resonance. Clamp the sweep to 1–200 Hz, or label anything above as "idealised elements".

---

## C2. Power and power factor

### C2.1 Model and equations (single-phase, RMS phasors, passive convention)
- Instantaneous power, for v = √2·V·cos ωt and i = √2·I·cos(ωt − φ) (derived by the product-to-sum identity):
  **p(t) = V·I·cosφ·(1 + cos2ωt) + V·I·sinφ·sin2ωt**.
  - The first term never goes negative. Its average is **P = V·I·cosφ** (W).
  - The second term averages zero. Its amplitude is **Q = V·I·sinφ** (var).
  - p(t) pulses at **2f = 120 Hz** (derived).
- Complex power S = V·I\* = P + jQ. |S| = V·I in VA. PF = P/|S| = cosφ for sinusoids [AC-11][AC-06 eq.1].
- Reactive demand factor: tanφ = Q/P [AC-06 eq.2].
- Conservation (Tellegen): ΣS over all elements = 0, so P and Q each balance separately.
- **Correction capacitor size** for a sinusoidal waveform:
  - [AC-06 eq.3]: **Qc = P·(tanφ1 − tanφ2)**.
  - Kc = tanφ1 − tanφ2 is tabulated in [AC-06 Table 2] (e.g. 0.80 → 0.93: Kc = 0.355).
- **Capacitance**, verified in [AC-06 formulae (5), p.152]. f_r is the rated frequency; U_r is the rated voltage (line-to-line for 3-phase).

| Connection | C (per capacitor) | Capacitor current | Line current |
|---|---|---|---|
| Single-phase | C = Qr / (2πf_r·U_r²) | Ir = 2πf_r·C·U_r | Il = Ir |
| 3-phase **star** | **C = Qr / (2πf_r·U_r²)** (each leg sees U_r/√3) | Ir = 2πf_r·C·U_r/√3 | Il = Ir |
| 3-phase **delta** | **C = Qr / (3·2πf_r·U_r²)** | Ir = 2πf_r·C·U_r | Il = √3·Ir |

  - [AC-06]: for the same Qr, "the star-connection requires a capacity 3 times larger" with √3 less voltage and current per capacitor.
  - Derivation check (derived): star Q = 3·ωC·(U/√3)² = ωCU². Delta Q = 3·ωC·U².
- **Displacement vs true PF** (derived, consistent with [AC-19] snippet). With a sinusoidal voltage and distorted current:
  - P = V·I1·cosφ1, because only the fundamental carries average power.
  - I_rms = I1·√(1 + THDi²), so **PF_true = cosφ1 / √(1 + THDi²)**.
  - cosφ1 is the displacement PF (DPF), which capacitors correct. The distortion term needs filters, not capacitors.
  - IEEE 1459 defines these quantities. The 2010 edition is now inactive and replaced by 1459-2025 [AC-20], snippet-only, not read.

### C2.2 Assumptions and validity
- The Qc formula assumes P stays constant and the voltage is sinusoidal and nominal. A capacitor's Q scales with V²: at 0.95·U, Q = 0.9025·Qr (derived).
- With harmonics, capacitors can resonate with the transformer inductance. [AC-06 p.151] lists "sensitivity to overvoltages and to the presence of non-linear loads" as disadvantages.
- The lab must warn that it shows **displacement PF correction only**.
- Over-correction makes the PF leading. SEC forbids presenting a leading PF [AC-10 §1.7; AC-17].

### C2.3 Simplifications and their errors
- Taking tanφ from a rounded table (Kc 0.355 vs exact 0.35479 for 0.80→0.93) gives an error of +0.06 % (derived).
- Ignoring that a capacitor bank in kvar is rated at U_r: if the bank's U_r (e.g. 415 V or 440 V) exceeds the system voltage (400 V), the delivered Q = Qr·(400/U_r)². This can be a 17 % shortfall at 440 V (derived: (400/440)² = 0.826). The lab should expose the U_r field.

### C2.4 Saudi PF requirements (with status)

| Rule | Value | Source | Status |
|---|---|---|---|
| SEC DPS 2004 §1.7 | "Each customer shall maintain a power factor of 0.85 lagging or higher at the interface. No customer shall present a leading power factor to the SEC system." | [AC-10] | verified (old document) |
| Saudi Grid Code, Distribution Entities, >1 MVA contracted | 0.85 → **0.90 after 5 yr, 0.95 after 10 yr** from 21-10-1433 H | [K2-01 via research/09] | verified (in repo) |
| Distribution Code (users with demand) | ≥0.85 lagging; improve to 0.90, then 0.95 by 21.10.1443 H; no leading PF unless generation is agreed | [AC-17] Scribd copy | snippet-only |
| Tariff schedule 2022 | Industrial/government/commercial customers >1 MVA: minimum PF **0.90**; 5 halala per extra kvarh when kvarh > **48.4 %** of kWh | [AC-18] | snippet-only. Consistency check (derived): tan(acos 0.90) = 0.4843, so 48.4 % is exactly the 0.90 boundary |

**Lab default:** target PF 0.95 lagging, with an "SEC rule" card showing the stepped requirement. The 0.90 tariff threshold is shown as snippet-level.

### C2.5 Typical values
[AC-06 Table 1] typical PF:
- Motor at full load 0.7–0.85; motor at no load 0.15.
- Transformer at no load 0.1–0.15.
- Compensated fluorescent 0.9.
- AC drives 0.95–0.97.

[AC-06 p.151] LV capacitors have losses below 0.5 W/kvar and discharge to 75 V within 3 minutes (as stated there from the capacitor standard IEC 60831-1).

### C2.6 Worked examples

**E2.1 — single-phase correction.** 230 V, 5 kW, PF 0.75 lagging → target 0.95 lagging, 60 Hz.
1. tanφ1 = tan(acos0.75) = **0.88192**. tanφ2 = tan(acos0.95) = **0.32868**.
2. Qc = 5000 × (0.88192 − 0.32868) = **2766.2 var**.
3. C = Qc/(ωV²) = 2766.2/(376.991 × 52 900) = 2766.2/19 942 824 = **138.70 µF**.
4. Current falls from 5000/(230 × 0.75) = **28.99 A** to 5000/(230 × 0.95) = **22.88 A**.

**E2.2 — three-phase bank, reproduces ABB's example [AC-06 p.150] and adds 60 Hz capacitance.** 400 V, 300 kW, 0.80 → 0.93.
1. tanφ1 = 0.75000. tanφ2 = tan(acos0.93) = 0.39523. Kc = **0.35477**. Qc = **106.43 kvar**. ABB, using table Kc 0.355, gets 106.5 kvar.
2. Delta: C per phase = 106 430/(3 × 376.991 × 400²) = 106 430/180 955 680 = **588.2 µF**, each across 400 V.
3. Star: C = 106 430/(376.991 × 400²) = **1764.5 µF** per leg, each across 230.9 V. This is 3× the delta value, as ABB states.
4. Line current: 300 000/(√3 × 400 × 0.80) = **541.3 A** → 300 000/(√3 × 400 × 0.93) = **465.6 A**, a 14.0 % reduction.
   - ABB prints "540 A to 460 A (≈15 %)". That is rounding; test against 541.3/465.6.

**E2.3 — release transformer capacity (SEC 1000 kVA).** Full load 1000 kVA at PF 0.85 lagging → correct to 0.95.
1. P = 850 kW. Q1 = 1000·sin(acos0.85) = **526.78 kvar**.
2. Q2 = 850 × 0.32868 = **279.38 kvar**. Qc = **247.40 kvar**.
3. The new S for the same P = 850/0.95 = **894.74 kVA**. So 105.3 kVA of transformer capacity is released.

**E2.4 — true PF with harmonics (derived formula).** DPF 0.95, THDi 40 %, voltage sinusoidal.
- PF = 0.95/√(1 + 0.16) = 0.95/1.07703 = **0.8821**.
- A capacitor can at best raise this to 1/1.07703 = **0.9285**. It cannot reach 0.95.

---

## C3. Three-phase systems

### C3.1 Model and equations
- **Balanced positive sequence (ABC):** Va = V∠0, Vb = V∠−120°, Vc = V∠+120° (phase-to-neutral RMS).
  - Line voltage: V_ab = Va − Vb = **√3·V∠+30°**. It leads Va by 30° in ABC sequence (derived).
  - For ACB: Vb = V∠+120°, so V_ab = √3·V∠−30° (derived).
- **Star (Y):** I_line = I_phase. V_LL = √3·V_ph.
- **Delta (Δ):** V_phase = V_LL. I_line = √3·I_phase. In ABC, I_a lags I_ab by 30° (derived).
- **Power (balanced):**
  - P = √3·V_LL·I_L·cosφ = 3·V_ph·I_ph·cosφ.
  - Q = √3·V_LL·I_L·sinφ.
  - φ is the angle of the **phase** impedance, not the angle between line voltage and line current.
  - Instantaneous total power of a balanced set is **constant** = P. The 2ω terms cancel (derived; cf. [AC-11] week-3 notes "Single phase power pulses at 120 Hz").
- **Unbalanced:** S = Va·Ia\* + Vb·Ib\* + Vc·Ic\*. The √3 shortcut is invalid.
- **Neutral current (4-wire star):** **In = Ia + Ib + Ic** (phasor sum). It is zero only if the set is balanced.
  - Triplen harmonics (3rd, 9th, …) are in phase in all three phases, so they **add** in the neutral (derived from the 120°·n shift; a standard result).
  - SEC DPS notes that "neutral current produces a voltage drop which has to be added" for LV feeders [AC-10 §3.6(c)].
- **Symmetrical components (Fortescue), with a = 1∠120°** [F-10 via research/02]:
  - I0 = (Ia + Ib + Ic)/3
  - I1 = (Ia + a·Ib + a²·Ic)/3
  - I2 = (Ia + a²·Ib + a·Ic)/3
  - Inverse: Ia = I0 + I1 + I2, Ib = I0 + a²I1 + aI2, Ic = I0 + aI1 + a²I2.
  - Unbalance factor = |V2|/|V1| (or |I2|/|I1|).
  - Neutral current In = 3·I0 (derived).
- **Δ ↔ Y conversion** (derived, standard):
  - Za = Zab·Zca/(Zab+Zbc+Zca), and cyclic.
  - Zab = (ZaZb + ZbZc + ZcZa)/Zc, and cyclic.
  - Balanced: Z_Y = Z_Δ/3.

### C3.2 Standard voltages (verified)

| Level | Value | Source / status |
|---|---|---|
| LV | **230/400 V** in IEC 60038 Table 1, both 50 Hz and 60 Hz columns. Footnote a: it evolved from 220/380 and 240/415 V, which "still exist" | [AC-01] verified |
| LV range | Annex A Table A.1 (informative), 60 Hz 230/400 V: highest supply/utilisation **253/440 V**, lowest supply **207/360 V**, lowest utilisation **198/344 V** (i.e. ±10 % at supply; utilisation also allows the 4 % drop of IEC 60364-5-52:2001 cl.525) | [AC-01] verified |
| KSA LV | 400/230 V for new areas; older 380/220 and 220/127 V; SEC limits 380/218.5 – 420/241.5 V (±5 %) | [KSA-01][KSA-04 via research/01] |
| MV | **13.8 kV is IEC 60038 Series II** (North-American practice). Highest voltage for equipment **14.52 kV**. Footnote b: "These values should not be used for new public distribution systems". Series II tolerance: +5 % / −10 % (Note 2) | [AC-01] verified. KSA uses 13.8 kV anyway (legacy); a lab may say so honestly |
| SEC MV utilisation | 13.8 kV: 12.8–14.5 kV (−7.5 %/+5 %) | [AC-10 Table 1.4] verified |

### C3.3 Assumptions, validity and simplifications
- The per-phase equivalent (single-line) is valid **only for balanced** sources and loads. Its error grows directly with unbalance, so use full 3-phase phasors when any load differs.
- The SEC DPS itself admits that assuming balance "is an over simplification" because real LV phases are unequally loaded [AC-10 §3.6(a)].
- Phase-sequence reversal (ACB) does not change |In| for resistive loads, but it mirrors the angles. It **reverses motor rotation** and flips the sign of the transformer phase shift (C4.6).
- Unbalance limits:
  - SEC DPS 2004: negative sequence ≤2 % [K2-04].
  - Current SERA/SADC: 1 % at MV and 2 % at LV [K2-05].
  - Grid Code: 1 % at the connection point [research/09].

### C3.4 Worked examples

**E3.1 — balanced star vs delta.** 400 V ABC supply, Z = 16 + j12 = 20∠36.87° Ω per phase.
- Star:
  1. V_ph = 400/√3 = **230.94 V**. I = 230.94/20 = **11.547 A**.
  2. P = 3 × 11.547² × 16 = **6400 W**. Q = **4800 var**. S = **8000 VA**.
  3. Check: √3 × 400 × 11.547 = 8000 ✓. PF 0.80 lagging.
- Delta (same Z):
  1. I_ph = 400/20 = **20 A**. I_L = √3 × 20 = **34.64 A**.
  2. P = 3 × 400 × 20 × 0.8 = **19 200 W**, which is 3× the star value (derived: a delta draws 3× star power from the same Z).

**E3.2 — unbalanced 4-wire star, resistive loads.** Ia = 100∠0°, Ib = 80∠−120°, Ic = 60∠+120° A (ABC).
1. Neutral:
   - Real: 100 + 80(−0.5) + 60(−0.5) = 30.
   - Imag: 80(−0.86603) + 60(+0.86603) = −17.321.
   - **In = 30 − j17.321 = 34.641 A ∠−30°.**
2. Sequence components:
   - a·Ib = 80∠0° and a²·Ic = 60∠360° = 60∠0°, so **I1 = (100 + 80 + 60)/3 = 80∠0° A**.
   - a²·Ib = 80∠120° and a·Ic = 60∠240°. Sum with Ia: 30 + j17.321. So **I2 = 10 + j5.774 = 11.547∠30° A**.
   - **I0 = In/3 = 11.547∠−30° A**.
3. Check: I0 + I1 + I2 = (10 − j5.774) + 80 + (10 + j5.774) = 100 = Ia ✓.
4. Current unbalance |I2|/|I1| = **14.43 %**.
5. With ACB sequence (Ib at +120°, Ic at −120°): In = 30 + j17.321 = **34.641∠+30°**. Same magnitude, mirrored angle.

**E3.3 — Δ→Y conversion, unequal.** Zab = 10, Zbc = 20, Zca = 30 Ω (sum 60).
1. Za = 10·30/60 = **5 Ω**. Zb = 10·20/60 = **3.333 Ω**. Zc = 20·30/60 = **10 Ω**.
2. Reverse check: (5·3.333 + 3.333·10 + 10·5)/10 = 100/10 = 10 = Zab ✓.

### C3.5 Lab notes
- Let the learner drag the three load magnitudes. Draw In as the closing side of the phasor polygon.
- Show a 3-bar "sequence" readout (I0, I1, I2).
- An ABC/ACB toggle shows the mirrored diagram and a motor icon that reverses.
- Show the balanced √3 shortcut **greyed out** whenever the loads differ.

---

## C4. Transformer

### C4.1 Equivalent circuits (per phase, equivalent star)
- **Exact (T) circuit**, referred to side 1, with a = N1/N2 (UIUC notes [AC-13]):
  - R1 + jX1 → shunt branch Rc ∥ jXm → a²R2 + j·a²X2 → ideal transformer.
  - Referring to side 2 divides impedances by a², divides voltage by a and multiplies current by a [AC-13].
- **Approximate circuit:** move the shunt branch to the input terminals and lump the series terms: R1eq = R1 + a²R2, X1eq = X1 + a²X2 [AC-13].
  - IEC 60076-8 uses the same structure. The magnetising admittance sits at the input, and "the voltage drop is independent of the actual voltage as the voltage-dependent magnetizing current is neglected" [AC-04 §7.2].
- **Relative impedance:** z = r + jx = 100·Z/Zref, with Zref = Uref²/Sref [AC-04 §7.2].
  - "The relative, or percentage, value of impedance is presupposed to be one and the same regardless which of the two involved windings is energized" [AC-04, citing IEC 60076-1 3.7.1].
  - For a 3-phase unit, Z and Zref are per phase in equivalent star [AC-04].
- Short-circuit impedance and load loss are referred to **75 °C** for oil-immersed transformers [AC-03 §10.1].

### C4.2 Tests and parameter extraction
Formulas from [AC-13]. The 3-phase form is derived by applying them per phase in equivalent star.

| Test | Done on | Applied | Gives | Formulas (3-phase, line quantities) |
|---|---|---|---|---|
| Open-circuit (no-load) | **LV side**, HV open, **rated voltage** | U_r, measure P0, I0 | Rc, Xm (referred to LV) | Rc = U²/P0. Q0 = √((√3·U·I0)² − P0²). Xm = U²/Q0 |
| Short-circuit (load-loss) | **HV side**, LV shorted, **rated current** | U_sc (≈ uk·U_r), measure Pk | Req, Xeq (referred to HV) | Zeq = (U_sc/√3)/I. Req = Pk/(3I²). Xeq = √(Zeq² − Req²) |

- [AC-13] states the SC test is done at rated current, with applied voltage "around 5-10 % of the rated voltage", and that Rc and Xm are ignored there.
- **Source-quality note:** a search summary misattributed that "5–10 %" figure to the open-circuit test. The lecture itself (read) applies it to the SC test.
- In %: uk = 100·U_sc/U_r, ur = 100·Pk/S_r, ux = √(uk² − ur²) (derived from the definitions in [AC-04]).

### C4.3 Voltage regulation (drop)
- Definition: the arithmetic difference between no-load and on-load secondary voltage, for rated primary voltage [AC-04 §7.2, citing IEC 60076-1 3.7.2 and IEC 60050-421].
- **Complete (IEC 60076-8 eq. 69)**, with S/Sr = load ratio k and φ the load angle (inductive positive):
  - A = k·(ur·cosφ + ux·sinφ)/100
  - B = k·(ux·cosφ − ur·sinφ)/100
  - **U20/U2 = |1 + A + jB|**, so **VR = |1 + A + jB| − 1** (relative to the on-load voltage U2) [AC-04 §7.5].
- **First-order:** VR ≈ A [AC-04].
- **Second-order** (derived from the series expansion in [AC-04] eq. 67): VR ≈ A + B²/2 (in %: A% + B%²/200). This is where the familiar "/200" comes from.
- A capacitive load gives a negative drop, i.e. a voltage rise [AC-04 §7.4].

### C4.4 Efficiency
- η = k·S_r·cosφ / (k·S_r·cosφ + P0 + k²·Pk) (derived; P0 constant, load loss ∝ I²).
- **Maximum efficiency** occurs when copper loss = core loss: **k\* = √(P0/Pk)**. This is derived by setting dη/dk = 0. It does not depend on cosφ, but η_max does.
- Loss tolerance (IEC 60076-1 Table 1 via [AC-03]): +10 % on total losses; +15 % on each component, provided the total is not exceeded. Impedance tolerance is ±10 % of the declared value when uk < 10 % (principal tapping). No-load current +30 %.

### C4.5 Typical values for Saudi 13.8/0.4 kV distribution transformers

| Rating (kVA) | uk SEC [T12-h] | uk minimum IEC 60076-5 Table 1 [AC-02] | P0 / Pk max SEC (W) [T12-c] | EU Tier 2 Po / Pk (W) [AC-16] |
|---|---|---|---|---|
| 300 | 4 % | 4.0 % (25–630) | 520 / 3200 | — (400: 387 / 3250) |
| 500 | 5 % | 4.0 % | 750 / 4700 | 459 / 3900 |
| 1000 | 6 % | 5.0 % (631–1250) | 1100 / 9000 | 693 / 7600 |
| 1500 | 6 % | 6.0 % (1251–2500) | 1700 / 14000 | — (1250: 855 / 9500; 1600: printed "180", an obvious typo for 1080 = 1200 − 10 %) |

Notes:
- SEC impedances are **at or above** the IEC recognised minimum in every row (derived comparison).
- The IEC minimums are "commonly recognized minimum values"; lower values need agreement on withstand [AC-02 3.2.2.3].
- EU Table I.1 covers liquid-immersed transformers, Um ≤ 24 kV / ≤ 1.1 kV. Tier 1 applied from 1 July 2015, Tier 2 from 1 July 2021 [AC-16].
- SEC vector group **Dyn11** [T12-g]. SEC off-load taps ±2.5/±5 % [T12-f].
- IEC 60076-5 Table 2 [AC-02]: when the purchaser does not specify system fault power, use 500 MVA for Um 7.2–24 kV. Cross-check (derived): SEC's 21 kA at 13.8 kV [KSA-02 via research/01] → √3 × 13.8 × 21 = 502 MVA. The two agree.

### C4.6 Vector groups and clock notation (verified)
- Letters: HV in capitals (Y, D, Z), LV in lower case (y, d, z). N/n marks a neutral brought out [AC-03 §6].
- Clock number: put the HV phase-I phasor at 12 o'clock. The LV phase-I phasor then points to the hour = displacement in 30° steps. Phasors rotate counter-clockwise, and "rising numbers indicate increasing phase lag" [AC-03 3.10.6].
  - The displacement is defined for a **positive-sequence** voltage applied to the HV terminals in alphabetical/numerical order [AC-03 3.10.6].
- **Dyn11:** "LV winding lags the HV by 330°" (IEC example, distribution transformer 20 kV delta / 400 V star-neutral) [AC-03]. **Equivalently, the LV leads the HV by 30°** (derived: −330° ≡ +30°).
  - Secondary sources agree [AC-15]. Note that one widely copied blog says "clockwise" convention; ignore it.
- **How to draw Dyn11** (derived; terminal naming follows national practice per [AC-03] note):
  1. Draw the HV delta triangle with A at 12 o'clock and B and C at 4 and 8 o'clock (ABC, counter-clockwise).
  2. The LV phase-a winding sits on the limb whose HV winding is connected **A–B**, so van ∥ V_AB.
  3. In ABC, V_AB = √3·V_AN∠+30°. So van points to 11 o'clock, i.e. LV leads by 30° → **Dyn11**.
  4. If the a-winding sits on the A–C limb (van ∥ V_AC = √3∠−30°), you get **Dyn1**.
- **Sequence caveat (derived):**
  - Positive-sequence quantities shift by +30° through Dyn11; negative-sequence quantities shift by −30°.
  - If the supply is ACB, the observed shift flips to "LV lags 30°". The nameplate clock number assumes ABC.
  - The lab must show this, because it is a frequent field confusion.
- Zero sequence: the delta HV blocks LV zero-sequence current from reaching the HV lines (standard theory; see research/02 for fault use).

### C4.7 Worked examples (SEC 1000 kVA, 13.8/0.4 kV, Dyn11, uk 6 %, P0 1100 W, Pk 9000 W — all inputs from [T12-c, T12-h])

**E4.1 — parameters from nameplate and tests.**
1. Rated currents: LV I_r = 10⁶/(√3 × 400) = **1443.4 A**. HV I_r = 10⁶/(√3 × 13 800) = **41.837 A**.
2. Base impedances: LV Z_ref = 400²/10⁶ = **0.16 Ω**. HV Z_ref = 13 800²/10⁶ = **190.44 Ω**.
3. ur = 9000/10⁶ = **0.90 %**. ux = √(36 − 0.81) = **5.9321 %**.
4. Referred to LV: Zk = 0.06 × 0.16 = **9.600 mΩ**, Rk = **1.440 mΩ**, Xk = **9.491 mΩ**.
5. Referred to HV: Zk = **11.426 Ω**, Rk = **1.714 Ω**, Xk = **11.297 Ω**.
6. Check: 11.426/190.44 = 0.0096/0.16 = 0.06 ✓ (same pu both sides).
7. SC test simulation: U_sc = 0.06 × 13 800 = **828 V** at 41.837 A.
   - Zeq = (828/√3)/41.837 = 478.05/41.837 = **11.426 Ω** ✓.
   - Req = 9000/(3 × 41.837²) = **1.714 Ω** ✓.
8. OC test simulation at 400 V, P0 = 1100 W, with **example input** I0 = 14.434 A (1 % of rated; illustrative, not a sourced typical value):
   - Rc = 400²/1100 = **145.45 Ω**.
   - S0 = √3 × 400 × 14.434 = 10 000 VA. Q0 = √(10 000² − 1100²) = **9939.3 var**.
   - Xm = 160 000/9939.3 = **16.098 Ω** (equivalent star, LV).
9. Bolted LV fault current with an infinite source (derived) = I_r/uk = 1443.4/0.06 = **24.06 kA**. It drops once the source impedance is included (see E5.1).

**E4.2 — regulation at full load (k = 1), complete IEC formula.**
- 0.85 lagging (sinφ = 0.52678):
  - A = 0.90 × 0.85 + 5.9321 × 0.52678 = 0.7650 + 3.1249 = **3.8899 %**.
  - B = 5.9321 × 0.85 − 0.90 × 0.52678 = 5.0423 − 0.4741 = **4.5682 %**.
  - |1.038899 + j0.045682| = √(1.079311 + 0.002087) = √1.081398 = 1.039903, so **VR = 3.990 %**.
  - First order 3.890 %; second order 3.8899 + 4.5682²/200 = **3.994 %**.
- Unity PF: A = 0.900 %, B = 5.932 %, so **VR = 1.074 %**. First order 0.900 % is a 16 % relative error, which shows why the B² term matters at high PF.
- 0.85 leading: A = −2.3599 %, B = 5.5164 %, so **VR = −2.204 %** (voltage rises).

**E4.3 — IEC 60076-8 golden example (verbatim inputs [AC-04 §7.5]).** k = 0.5, x = 15 %, r = 0.7 %, cosφ = 0.8 inductive.
1. A = 0.5(0.15 × 0.6 + 0.007 × 0.8) = 0.5 × 0.0956 = **0.0478**.
2. B = 0.5(0.15 × 0.8 − 0.007 × 0.6) = 0.5 × 0.1158 = **0.0579**.
3. |1.0478 + j0.0579| − 1 = **4.94 %**.
4. The standard prints "1 + 0.048 + j0.058" and "**5.0 %**", with first approximation "**4.8 %**".
- Test: first-order = 4.78 % ±0.05; complete = 4.94 % ±0.06 (the standard rounds to 5.0).

**E4.4 — efficiency.**
1. Full load, PF 0.85: out = 850 kW, losses = 1.1 + 9.0 = 10.1 kW → η = 850/860.1 = **98.83 %**.
2. Maximum-efficiency load: k\* = √(1100/9000) = √0.12222 = **0.3496**, i.e. 349.6 kVA.
3. Losses there = 2 × 1100 = 2200 W. At PF 0.85: out = 297.17 kW → η_max = 297.17/299.37 = **99.27 %**.
4. Half load, PF 0.85: η = 425/(425 + 1.1 + 2.25) = **99.22 %**.
- SEC loss capitalisation (T = P + 11000·C + 4000·W SAR [T12-l]) can drive a "which transformer is cheaper over life" lab.

**E4.5 — Dyn11 phase shift (no load).**
1. HV: V_AN = 13 800/√3 = 7967.4∠0° V.
2. LV: van = 230.94∠**+30°** V. The ratio of line voltages is 13 800/400 = 34.5. The delta winding turns ratio is 13 800/230.94 = 59.76 (derived).
3. With an ACB supply, van = 230.94∠−30° relative to V_AN (derived, C4.6).

---

## C5. Per-unit system

### C5.1 Model
Per [AC-12][AC-14]:
- Choose S_base (3-phase, one value for the whole system) and V_base (line-to-line) per voltage zone. V_base changes at each transformer in the ratio of its rated voltages; S_base does not.
- **I_base = S_base/(√3·V_base)** and **Z_base = V_base²/S_base**. The per-phase form gives the same Z_base [AC-12][AC-14].
- **Change of base** [AC-12]: **z_new = z_old · (S_base,new/S_base,old) · (V_old/V_new)²**. The V term drops out when the device rated voltage equals the zone base.
- **Why a transformer has the same pu value on both sides** (derived):
  - Z_HV = (V_HV/V_LV)²·Z_LV, and Z_base,HV = (V_HV/V_LV)²·Z_base,LV.
  - The ratio is the same, provided the zone bases follow the transformer rated ratio.
  - IEC states the same thing for relative impedance [AC-04].
  - If V_base does not follow the rated ratio (e.g. an off-nominal tap), an off-nominal ratio element is needed.
- Grid infeed from short-circuit power: Z_Q = c·U_n²/S″_kQ [N-05 via research/02]. In pu: **z_Q = c·S_base/S″_kQ**.
  - c = 1.10 (max) or 1.00 (min) for MV in IEC 60909-0:2016 [N-03].
  - The pu lab below uses c = 1.0 to keep the arithmetic clean (assumption, labelled).
- Dyn11 phase shift: it is ignored in balanced magnitude calculations. It must be applied for angles and for unbalanced (sequence) work (C4.6).

### C5.2 Simplifications and errors
- Treating the grid as pure reactance (R = 0) is an assumption. For S″k = 500 MVA, z_Q = 0.002 pu on 1 MVA, which is tiny next to the transformer's 0.06.
  - Giving z_Q an R/X of 0.1 changes the LV busbar fault by only ~0.03 % (derived).
  - Dropping z_Q entirely (infinite bus) raises it from 23.29 kA to 24.06 kA, i.e. +3.3 % (derived from E5.1).
- Ignoring the IEC 60909 c factor (1.0 vs 1.1) changes the fault current by 10 %. Show c as a visible knob.

### C5.3 Worked example — one-line, step by step
Inputs: grid S″k = 500 MVA at 13.8 kV [AC-02 Table 2 default, consistent with SEC 21 kA] → SEC 1000 kVA Dyn11, uk 6 %, Pk 9 kW [T12] → LV cable 4×300 mm² Al, R = 0.130 Ω/km and X = 0.100 Ω/km at 60 Hz [AC-10 Table 1.9], **example input** length 100 m → load **example input** 200 kVA, PF 0.85 lagging.
- The 200 kVA load gives 288.7 A, which is below SEC's 310 A rating for 4×300 Al [AC-10 Table 1.5].

1. **Bases:** S_base = 1 MVA. V_base = 13.8 kV (HV zone) and 0.4 kV (LV zone).
   - Z_base,HV = 190.44 Ω. Z_base,LV = 0.16 Ω.
   - I_base,HV = 41.837 A. I_base,LV = 1443.4 A.
2. **Grid:** z_Q = 1.0 × 1/500 = **j0.0020 pu**. (In ohms at 13.8 kV: 0.3809 Ω; with c = 1.1 it would be 0.41897 Ω.)
3. **Transformer** (own base = system base): z_T = **0.0090 + j0.05932 pu**.
4. **Cable:** Z = (0.130 + j0.100) × 0.1 = 0.013 + j0.010 Ω, so z_C = 0.013/0.16 + j0.010/0.16 = **0.08125 + j0.06250 pu**.
   - Lesson: 100 m of LV cable has more resistance than the whole transformer.
5. **Load:** s = 0.2 pu at PF 0.85, so i ≈ 0.2∠−31.79° pu if v ≈ 1.
6. **Total series impedance:** z = 0.09025 + j0.12382 pu. |z| = **0.15322 pu**.
7. **Voltage drop (approximate):** Δv ≈ i(r·cosφ + x·sinφ) = 0.2 × (0.09025 × 0.85 + 0.12382 × 0.52678) = 0.2 × 0.141939 = **2.839 %**.
   - Exact, holding the load voltage at 1 pu: |1 + i·z| = **1.02845**, so the drop is **2.845 %** (derived).
8. **Fault levels (c = 1):**
   - LV busbar: |z_Q + z_T| = |0.0090 + j0.06132| = 0.061978 → 16.135 pu × 1443.4 A = **23.29 kA**.
   - Cable end: 1/0.15322 = 6.527 pu → **9.42 kA**.
9. **Change-of-base exercise:**
   - The same transformer on a 100 MVA base: z = 0.06 × 100/1 = **6.0 pu**.
   - On 100 MVA with a 13.2 kV base (rated 13.8 kV): z = 0.06 × 100 × (13.8/13.2)² = 6 × 1.09298 = **6.558 pu**.

---

## C6. Cable voltage drop and current rating

### C6.1 Voltage-drop model
- **Exact (per phase):** V_s = V_r + I·(R + jX)·L. Drop = |V_s| − |V_r|. This is the arithmetic drop; the vector drop |I·Z| is larger (same logic as [AC-04] Fig. 24).
- **Approximate** [AC-06 eq.1]: **ΔU = k·I_b·(L/n)·(r·cosφ + x·sinφ)**.
  - k = 2 for single-phase and √3 for three-phase.
  - L in km, n = parallel conductors, r and x in Ω/km.
  - Δu % = 100·ΔU/U_r [AC-06 eq.2].
  - The error is the omitted term ≈ [I·L(x·cosφ − r·sinφ)]²/(2V). It is negligible for typical distribution drops (E6.1: 0.002 V of 8.16 V).
- **SEC form** [AC-10 §2.4.2]: **%VD = kVA·(R·cosφ + X·sinφ)·L / (10·kV²)**, with L in km, R and X in Ω/km, and kV the 3-phase sending voltage.
  - Simplified form: %VD = kVA·L/K, with K tabulated at PF 0.85.
  - Consistency check (derived) for 13.8 kV 3×185 Cu, using the DPS's own R_AC = 0.129 and X = 0.116 Ω/km: K = 10 × 13.8²/(0.129 × 0.85 + 0.116 × 0.52678) = **11 153**. The table says 11 020 (1.2 % apart).
  - For 3×300 Cu: 15 166 vs 14 712 (3 %). Good enough to call the formula confirmed.
  - The LV K values (380 V) imply R ≈ 0.11 Ω/km for 4×300 Al, not the tabulated 0.130 (derived). That is an open question.
- **Resistance at temperature:**
  - R_t = R20·[1 + α20(t − 20)], with **α20 = 0.00393 K⁻¹ (annealed Cu)** and **0.00403 K⁻¹ (Al)**, as given by [AC-09] citing IEC 60228 Annex B.
  - Equivalent forms (derived): 1/0.00393 = 254.5 → (234.5 + t)/254.5; 1/0.00403 = 248 → (228 + t)/248.
  - research/02 N-13 uses 0.004 K⁻¹ for fault-end temperature per IEC 60909. That is a different context; keep both.
- **IEC 60228 class 2 maximum DC resistance at 20 °C (Ω/km)** [AC-09] (2004 ed. "Table 2"; 2023 ed. Table 4 per [AC-09]):

| mm² | 16 | 25 | 35 | 50 | 70 | 95 | 120 | 150 | 185 | 240 | 300 | 400 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Cu | 1.15 | 0.727 | 0.524 | 0.387 | 0.268 | 0.193 | 0.153 | 0.124 | 0.0991 | 0.0754 | 0.0601 | 0.0470 |
| Al | 1.91 | 1.20 | 0.868 | 0.641 | 0.443 | 0.320 | 0.253 | 0.206 | 0.164 | 0.125 | 0.100 | 0.0778 |

  - SEC DPS Table 1.9 R_DC values match these (e.g. 0.0991, 0.0601, 0.100, 0.164), **except** "4×95 mm² Al 0.4100". That is a likely typo for 0.320 (derived), so do not embed it.
- **Reactance, typical:**
  - ABB, 50 Hz, multicore LV: 0.074–0.118 Ω/km for 1.5–300 mm². "In case of 60 Hz, the reactance value shall be multiplied by 1.2" [AC-06 Tables 1–2, p.55].
  - SEC at 60 Hz: LV 0.08–0.15 Ω/km; MV 3-core 0.108–0.144 Ω/km [AC-10 Table 1.9].
- **Cross-check of temperature correction (derived):** 3-core 95 mm² Cu at 80 °C: 0.193 × (1 + 0.00393 × 60) = 0.2385 Ω/km. ABB's table gives 0.241 (+1 %, includes AC effects).

### C6.2 Voltage-drop limits (status)

| Rule | Limit | Source | Status |
|---|---|---|---|
| IEC 60364-5-52:2001 cl.525 (note) | ≤4 % from origin of installation to equipment | quoted in [AC-01] Annex A and [AC-06 p.54] | verified-secondary |
| IEC 60364-5-52:2009 Annex G (informative) Table G.52.1 | Type A (public LV supply): **lighting 3 %, other 5 %**. Type B (private LV supply, own transformer): **6 % / 8 %**. Final circuits should, as far as possible, stay within type A. Applies to steady state, not motor starting | [AC-07] | **snippet-only** (EIG page returned 403) |
| SEC DPS Table 1.3 (utility allocation) | Regulator band 1.0 + primary feeder 1.5 + transformer 2.5 + secondary feeder 3.5 + service 1.5 = **10 %** service drop; customer wiring **2.5 %**; total utilisation 12.5 %. The transformer's built-in +5 % ratio boost does not extend the 10 % | [AC-10 §1.10.1] | verified (2004) |
| IEC 60204-1 cl.13.5 (machines) | ≤5 % | [AC-06 p.54] | verified-secondary |

### C6.3 Current rating (ampacity)
- **Principle (IEC 60287):** a steady-state thermal ladder. Details and status are in research/05 §3.2. The full equation is unverified there.
- **IEC 60364-5-52 tabulated method:** I_z = I_0·k1·k2·k3 [AC-06 p.47].
  - Reference conditions:
    - Air 30 °C.
    - **Ground 20 °C, soil 2.5 K·m/W, depth 0.7 m**, verified in the 2001 TOC [AC-05] and [AC-06 pp.42–45]. The 2009 edition keeps 20 °C / 2.5 K·m/W per the EIG snippet [AC-26].
  - Edition caveat: in the 2001 edition, method D means multicore cable **in buried ducts**. Later editions split it into D1 (ducts) and D2 (direct). This was **not verified**, so treat the embedded table as "in ducts".
- **Embedded table A — IEC 60364-5-52 (2001), method D, XLPE/EPR, 3 loaded conductors, A** [AC-06 Table 15, p.47]:

| mm² | 16 | 25 | 35 | 50 | 70 | 95 | 120 | 150 | 185 | 240 | 300 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Cu | 79 | 101 | 122 | 144 | 178 | 211 | 240 | 271 | 304 | 351 | 396 |
| Al | 61 | 78 | 94 | 112 | 138 | 164 | 186 | 210 | 236 | 272 | 308 |

- **Correction factors** [AC-06]:
  - **Ground temperature k1**, XLPE (Table 10): 25 °C 0.96; 30 °C 0.93; **35 °C 0.89**; 40 °C 0.85; 45 °C 0.80; 50 °C 0.76. PVC: 35 °C 0.84; 40 °C 0.77.
  - **Air temperature**, XLPE (Table 4, reference 30 °C): 40 °C 0.91; 45 °C 0.87; **50 °C 0.82**; 55 °C 0.76. PVC at 50 °C: 0.71. Search snippets agree (0.91/0.87/0.82).
  - **Soil resistivity k3**, ducts (Table 14): 1.0 → 1.18; 1.5 → 1.10; **2.0 → 1.05**; 2.5 → 1.00; 3.0 → 0.96. "Overall accuracy … within ±5 %". Direct-laid factors below 2.5 are higher. Direct-buried values per the EIG snippet [AC-26]: 1.0 → 1.5, 2.0 → 1.12, 3.0 → 0.90 (snippet-only).
  - **Grouping k2**, multicore in single-way ducts (Table 12), touching: 2 circuits 0.85, 3 → 0.75, 4 → 0.70, 6 → 0.60.
- **Embedded table B — SEC utility ratings (KSA conditions)** [AC-10 Appendix A, Table 1.5].
  - Conditions: ground **35 °C**; soil **2.0 K·m/W** (with dry-out allowance: "all soil within the 50 °C isotherm … assumed to be dry"); depth 1.0 m; XLPE 90 °C; daily loss-load factor 0.8; 0.30 m circuit spacing; calculated per IEC 287 (1982).
  - LV Al 4-core: 70 → 135 A; 95 → 160; 120 → 200; 185 → 230; 300 → 310; 500 → 400 A.
  - MV 13.8 kV: 3×185 Cu 290 A; 3×300 Cu 390 A; 3×300 Al 300 A.
  - SEC correction factors:
    - Depth (Table 1.6): 0.8 m 1.02; 1.5 m 0.96.
    - Soil (Table 1.7): 1.2 → 1.14; 2.5 → 0.92; 3.0 → 0.86.
    - Ground (Table 1.8): 30 °C 1.04; 40 °C 0.95.
- Saudi MV 3-core cable catalogue data (SCC, ground 30 °C / soil 1.2 K·m/W basis) is in research/11 §6 [AS2-13]. The rule there applies: **always pair a base table with factors from the same document.**

### C6.4 Worked examples

**E6.1 — LV feeder drop, exact vs approximate.** 4×300 Al: R = 0.130 Ω/km, X = 0.100 Ω/km (60 Hz) [AC-10]. L = 0.2 km, I = 250 A, PF 0.85 lagging, U_r = 400 V. (L, I and PF are example inputs.)
1. R·L = 0.026 Ω. X·L = 0.020 Ω.
2. Approximate: ΔU = √3 × 250 × (0.026 × 0.85 + 0.020 × 0.52678) = 433.01 × (0.02210 + 0.010536) = 433.01 × 0.032636 = **14.132 V** = **3.533 %**.
3. Exact: V_r = 230.940∠0°. I = 212.5 − j131.696 A.
   - I·Z = (212.5 × 0.026 + 131.696 × 0.020) + j(212.5 × 0.020 − 131.696 × 0.026) = 8.1589 + j0.8259 V.
   - |V_s| = |239.0990 + j0.8259| = 239.1004 V.
   - Drop = 8.1603 V per phase → **14.134 V line, 3.534 %**.
   - The approximation is 0.002 V low (derived).
4. Verdict: 3.53 % exceeds SEC's 3.5 % secondary-feeder allocation [AC-10 Table 1.3]. It is within IEC Annex G type-A "other uses" 5 % (snippet-only status).

**E6.2 — MV feeder against the SEC allocation.** 13.8 kV, 3×185 Cu: R = 0.129 Ω/km, X = 0.116 Ω/km [AC-10 Table 1.9]. Example inputs: 5 MVA, PF 0.85, 5 km.
1. I = 5×10⁶/(√3 × 13 800) = **209.2 A**, below the 290 A rating [AC-10].
2. SEC formula: %VD = 5000 × (0.129 × 0.85 + 0.116 × 0.52678) × 5/(10 × 13.8²) = 5000 × 0.170757 × 5/1904.4 = **2.242 %**. The exact phasor method gives 2.242 % too (derived).
3. Verdict: exceeds the 1.5 % primary-feeder allocation [AC-10 Table 1.3], even though the cable is thermally fine. **Voltage, not heat, limits long MV feeders.** This is a key lab insight and the DPS says it explicitly for LV: "the voltage drop … is reached before the thermal limit" [AC-10 §3.6(f)].

**E6.3 — temperature correction of R.**
- Cu 240 mm²: R90 = 0.0754 × (1 + 0.00393 × 70) = 0.0754 × 1.2751 = **0.09614 Ω/km** (DC).
- Al 240 mm²: 0.125 × (1 + 0.00403 × 70) = 0.125 × 1.2821 = **0.16026 Ω/km**.
- Loss at 250 A for 3 phases × 0.2 km, Al 240 at 90 °C: 3 × 250² × 0.16026 × 0.2 = **6.01 kW** (derived).

**E6.4 — ampacity derating, two sources and two answers.** LV 4-core Al XLPE 240 mm², buried in ducts, Saudi ground 35 °C, soil 2.0 K·m/W.
1. IEC route [AC-06]: I_0 = 272 A × k1(35 °C) 0.89 × k3(2.0) 1.05 = **254.2 A**. With two touching circuits (k2 0.85): **216.1 A**.
2. Same route for 300 mm²: 308 × 0.89 × 1.05 = **287.8 A**. SEC Table 1.5 says **310 A** for 4×300 Al at 35 °C / 2.0 / 1.0 m.
   - The difference (+7.7 %) is explained by different bases: SEC is direct-buried, IEC-287 calculated, with a 0.8 loss-load factor (cyclic); IEC 60364 is ducts, continuous load.
3. Lab teaching point: **a rating is meaningless without its reference conditions.** The lab must display the basis next to every ampere figure.

### C6.5 What a lab can honestly show
- **Can show (with embedded tables and labels):**
  - Exact and approximate voltage drop.
  - R(T) with α20.
  - IEC 60364 tabulated ampacity × k1·k2·k3, from Table A + factors (label: "IEC 60364-5-52:2001 method D in ducts, via ABB handbook").
  - SEC utility ratings, from Table B (label: "SEC DPS 2004, 35 °C / 2.0 K·m/W / 1.0 m, cyclic LF 0.8").
  - SEC drop allocations.
- **Must label "simplified":**
  - Mixing factors from one source with a base from another.
  - Any temperature beyond the tables, such as ground >50 °C or air >60 °C. Do not extrapolate.
  - Any cable size or type not tabulated.
  - Dynamic and cyclic ratings.
  - Soil dry-out.
- **Must not show:**
  - A "computed IEC 60287 ampacity". The equation is unverified (research/05 §3.2).
  - The SEC "4×95 Al 0.41 Ω/km" row.

---

## Sources

| ID | Title | Publisher / author, year | URL | Status | Supports |
|---|---|---|---|---|---|
| AC-01 | IEC 60038:2009 "IEC standard voltages", Ed. 7.0 | IEC, 2009 (public copy, "Edict of government", law.resource.org) | https://law.resource.org/pub/us/cfr/ibr/inc/iec/iec.60038.2009.pdf | **verified (read: Tables 1, 3, A.1, notes)** | 230/400 V; 13.8 kV Series II, Um 14.52 kV, footnote b; ±10 %/+5−10 %; Annex A 4 % note |
| AC-02 | IEC 60076-5:2006 "Power transformers – Part 5: Ability to withstand short circuit" (preview) | IEC via iTeh Standards, 2006 | https://cdn.standards.iteh.ai/samples/12942/4a1bf912eee042b0969fd9d9e336b7d2/IEC-60076-5-2006.pdf | **verified (read 3.2.2.1–3.2.2.4, Tables 1–2)** | Minimum uk table; 500 MVA default system fault power; category I 25–2500 kVA |
| AC-03 | IS 2026 (Part 1):2011 "Power transformers – General", based on IEC 60076-1:2000 | Bureau of Indian Standards, 2011 (law.resource.org) | https://law.resource.org/pub/in/bis/S05/is.2026.1.2011.pdf | **verified (read 3.10.6, 6, Table 1, 10.1)**. IEC-equivalent: national modifications concern ambient only, per its foreword | Clock notation; Dyn11 = LV lags 330°; tolerances; 75 °C reference |
| AC-04 | IS 2026 (Part 8):2009, identical with IEC 60076-8:1997 "Application guide" | BIS, 2009 (law.resource.org) | https://law.resource.org/pub/in/bis/S05/is.2026.8.2009.pdf | **verified (read clause 7.2–7.5)** | Relative impedance same both sides; voltage-drop equations; golden example 4.8/5.0 % |
| AC-05 | IEC 60364-5-52:2001 (preview: TOC, clauses 520–521) | IEC via iTeh, 2001 | https://cdn.standards.iteh.ai/samples/11003/357aae4f61974b02a62eb87f34431c1e/IEC-60364-5-52-2001.pdf | verified (TOC only) | Reference 30 °C air / 20 °C ground / 2.5 K·m/W; clause 525 voltage drop exists |
| AC-06 | ABB SACE "Electrical installation handbook Vol. 2 – Electrical devices" (1SDC010001D0201) | ABB SACE, 2003 | https://library.e.abb.com/public/a5861200ea7c59fec1256dc50039e0ed/1SDC010001D0201.pdf | **verified (read pp.30–31, 42–47, 54–61, 146–153)**. Based on IEC 60364-5-52:2001 | Ampacity method D table; k1/k2/k3; ΔU formula; r/x tables (×1.2 for 60 Hz); PF Qc, Kc table, star/delta C formulas; example 300 kW |
| AC-07 | "Maximum voltage drop" (Table G.52.1), Electrical Installation Guide wiki | Schneider Electric, current | https://www.electrical-installation.org/enwiki/Maximum_voltage_drop | snippet-only (HTTP 403) | 3/5 % and 6/8 % limits |
| AC-08 | "Calculation of voltage drop in steady load conditions", EIG wiki | Schneider Electric | https://www.electrical-installation.org/enwiki/Calculation_of_voltage_drop_in_steady_load_conditions | snippet-only (403) | EIG uses ρ = 23.7 (Cu) / 37.6 (Al) Ω·mm²/km; not used here |
| AC-09 | "IEC 60228 DC resistance" knowledge base | mycableengineering.com (citing BS EN IEC 60228:2024 Tables 3–4, Annex B) | https://mycableengineering.com/conductor-resistance/ | verified-secondary (read) | Class 2 R20 table; α20 0.00393/0.00403 |
| AC-10 | SEC Distribution Planning Standard (DPS), March 2004 (= [KSA-02]) | Saudi Electricity Company, 2004 | https://mm4design.wordpress.com/wp-content/uploads/2014/09/dps-sec.pdf | **verified (read §1.7, 1.10, 2.4.2, 3.6, 3.8, App. A Tables 1.5–1.9)**; old, third-party host | PF 0.85 lag/no leading; drop allocations; %VD formula and K; cable R/X 60 Hz; KSA rating conditions and factors |
| AC-11 | ECE 3600 lecture notes, weeks 1–3 (complex numbers and phasors, AC power and RMS, 3-phase power) | Univ. of Utah, ECE 3600 (notes dated 2009, F22 set) | https://my.ece.utah.edu/~ece3600/ECE3600_Week02_F22.pdf | verified (read) | RMS cos phasors; S = VI\*; inductive Q +; lagging naming |
| AC-12 | ECE 3600 Per-Unit Notes | Univ. of Utah | https://my.ece.utah.edu/~ece3600/Notes_PerUnit.pdf | verified (read) | Bases; Z_base = V²/S; change-of-base formula; S_base unchanged by transformers |
| AC-13 | ECE 330 Lecture 9 "Transformers (3)" | H. Sowidan, Univ. of Illinois, 2018 | https://courses.grainger.illinois.edu/ece330/sp2018/lectures/Lecture9.pdf | verified (read) | Approximate circuit; OC test on LV at rated V; SC test on HV at rated I, 5–10 % V |
| AC-14 | EE 303 "Per-unit" (B4) notes | J. McCalley, Iowa State Univ., 2017 | https://home.engineering.iastate.edu/jdm/OldClasses/ee303-Fall2017/EE.PSE.B4.pdf | verified (partially read) | Per-phase vs 3-phase bases identical in pu |
| AC-15 | "Vector group" | Wikipedia (citing IEC 60076-1 ed3.0) | https://en.wikipedia.org/wiki/Vector_group | verified-secondary | Counter-clockwise; digit = LV lag in 30° steps; consistent with AC-03 |
| AC-16 | Commission Regulation (EU) No 548/2014, Annex I Table I.1 | EU, 2014 (legislation.gov.uk copy) | https://legislation.gov.uk/eur/2014/548/annex/I/division/1/adopted | verified (read via fetch; 1600 kVA Tier-2 Po typo noted) | EU Tier 1/Tier 2 loss limits |
| AC-17 | Saudi Arabian Distribution Code (unofficial copy) | SEC/ECRA (Scribd upload) | https://www.scribd.com/document/454178868/Dist-Code-2 | snippet-only | PF 0.85 → 0.90 → 0.95; no leading PF |
| AC-18 | Saudi Arabia Tariff Schedule 2022 | ESMAP RISE library copy | https://rise.esmap.org/data/files/library/saudi-arabia/Renewable%20Energy/Saudi%20Arabia%20Tariff%20Schedule_2022.pdf | snippet-only (403) | PF 0.90 for >1 MVA; kvarh > 48.4 % of kWh |
| AC-19 | "Harmonics and how they relate to power factor" | W. M. Grady, R. Gilleskie (OSTI record) | https://www.osti.gov/biblio/376834 | snippet-only | PF_true = DPF × distortion factor |
| AC-20 | IEEE Std 1459-2010 status page | IEEE SA | https://standards.ieee.org/standard/1459-2010.html | snippet-only | Inactive-reserved; superseded by 1459-2025 |
| AC-21 | Saudi Cable Company MV catalogue (= [AS2-13]) | SCC, 2026 upload | see research/11 | verified (in repo) | MV 3-core ratings and factors at 30 °C / 1.2 K·m/W |
| AC-22 | SEC 51-SDMS-04 Rev.02 (= [T12-01]) | SEC, 2019 | see research/12 | verified (in repo) | 1000 kVA uk 6 %, losses, Dyn11, taps |
| AC-23 | Saudi Grid Code (= [KSA-03], [K2-01]) | SEC/SERA | see research/01, 09 | verified (in repo) | 60 Hz R-Y-B counter-clockwise; distribution-entity PF steps |
| AC-24 | Research/02 (IEC 60909, symmetrical components: [N-03], [N-05], [F-10]) | this repo | research/02-faults-short-circuit.md | verified (in repo) | c factor; Z_Q formula; operator a |
| AC-25 | IEC 60152 "Identification by hour numbers" (preview listing) | IEC via VDE | https://www.vde-verlag.de/iec-normen/preview-pdf/info_iec60152{ed2.0}b.pdf | snippet-only | each hour number = 30° |
| AC-26 | "General method for cable sizing", EIG wiki | Schneider Electric | https://www.electrical-installation.org/enwiki/General_method_for_cable_sizing | snippet-only | ground 20 °C / 2.5 K·m/W reference; direct-buried resistivity factors |

---

## Open questions for round 2

1. **IEC 60364-5-52:2009+A1 tables.** Read the current Annex G (G.52.1) and Annex B tables directly (B.52.2–B.52.5 method D1/D2, B.52.14–16). In particular: did the method-D values change from 2001 ("ducts") when D1/D2 were split, and are the 3/5/6/8 % figures still current after AMD1:2024? The EIG site blocks automated fetches, so a human download is needed.
2. **SEC current Distribution Code PF clause.** Get the official ECRA/SERA Distribution Code text and the current tariff schedule (both snippet-only) to confirm 0.90 vs 0.95 and the 48.4 % kvarh rule.
3. **SEC DPS LV K constants.** They imply R ≈ 0.11 Ω/km for 4×300 Al, not 0.130. Find which R and temperature SEC used, and whether a newer DPS (post-2011, 400/230 V) replaced the 380 V tables.
4. **SEC DPS Table 1.9 column header "R_AC 20 °C".** The values (e.g. 0.129 for 185 Cu) look like ~90 °C AC resistance (derived: 0.0991 × 1.275 = 0.126 + skin effect). Confirm the header is mislabelled before embedding R_AC.
5. **Transformer no-load current and typical Rc/Xm for SEC sizes.** No public SEC or IEC value was found, so E4.1 uses an example input. Find a public manufacturer datasheet (non-alfanar) for 13.8/0.4 kV 1000 kVA I0 %.
6. **IEC 60076-1:2011 (Ed. 3) wording.** Check that the 3.10.6 note and the Dyn11 example are unchanged from the 2000 text read via IS 2026-1 (the clause numbering moved to 7.1.2 per the TOC snippet).
7. **Capacitor detuning and harmonic resonance at Saudi 400 V.** If a PF lab adds harmonics, source a manufacturer application guide for detuned reactors (e.g. 7 %/14 %) and the resonance-order formula h = √(S_sc/Q_c).
8. **Direct-buried (D2) resistivity factors** at 2.0–3.0 K·m/W from a primary IEC 60364 copy (currently snippet-only, [AC-26]), and whether any Saudi municipal code (SBC 401) sets its own voltage-drop limits.
9. **EU Tier 2 1600 kVA Po** printed "180" on legislation.gov.uk. Confirm 1080 W on EUR-Lex (cosmetic, only needed if a comparison table is shown).
