# Lab spec: `power` (AC power and power factor · القدرة ومعامل القدرة)

Type: **concept lab, predict first** (PLAN §2 row 4), with one procedure part (capacitor sizing) taught by a worked example with backward fading in «افهم». Content: research/20 §C1 (E1.2, E1.3) and §C2 (E2.1–E2.4), conventions research/20 §0 K1–K8, canonical values research/27 §1.6 (PF.req, PF.DPS2004, PF.GridCode, PF.Qc, PF.Ur_cap, PF.true, PF.hr, PF.detune, PF.cap_discharge). Misconception codes: research/18 (M1–M5), research/25 (N3, N4, N9, N11). Engine: `src/engine/power.ts`; cross-check `validation/check_power.py` (22 named cases, 340 comparisons). Terms: docs/terms.md §B4. Badge: none claimed; the sheet says "core AC power theory".

Conventions shown on screen (research/20 K1–K8): RMS phasors, cosine reference, 60 Hz; passive sign convention, so **Q > 0 for an inductive load** and the power factor is then «متأخر» (lagging); Q < 0 is «متقدم» (leading). A power factor is never shown as a signed number without its word.

## 0. The 0.95 rule and its source status

- **0.95 lagging is a common utility requirement** for customers with large or MV supplies; the lab uses it as the correction target.
- **Saudi value (verified, public):** The Saudi Arabian Distribution Code, Version June 2026 (approved by SERA, hosted by SEC), **PC.5.2.5 Power Factor** (p. 44): "MV Customers, and LV Customers (only where required by the DSP), shall maintain a power factor of not less than 0.95 lagging at the Connection Point with the DSP, measured as 15-minute averages. No User shall operate with a leading power factor unless expressly agreed or instructed by the DSP." Source STD-17 (research/24), re-read on 2026-12-04 from the public PDF. Status **V**. Chip: «كود التوزيع السعودي (يونيو 2026) PC.5.2.5».
- The lab's worked case sits on the LV side of a 1000 kVA transformer. The code applies to LV customers only where the distribution system operator requires it, so the lab says that 0.95 is used here **as the target of the exercise**, not as a compliance statement about any installation.
- History (advanced sheet): SEC DPS 2004 §1.7 "0.85 lagging or higher … no leading" (AC-10, V, old document); Saudi Grid Code 2021 2.5.6: distribution entities > 1 MVA 0.85 → 0.90 → 0.95 (K2-01, V). The tariff threshold 0.90 / 48.4 % kvarh (AC-18) is snippet-only and **not shown**.

## 1. Objectives → SkillIds

| SkillId | Objective (Arabic) | Screen |
|---|---|---|
| `power.ac` | تعرف أن القيمة الفعّالة (RMS) لموجة جيبية هي قيمة الذروة ÷ √2، وتحسب ممانعة دائرة R–L–C على 60 Hz وتيارها، وتقول هل يتأخر التيار عن الجهد أو يتقدّم عليه. | 1 |
| `power.pq` | تحسب P و Q و S ومعامل القدرة وترسم مثلث القدرة، وتشرح أن Q طاقة تذهب وتعود فلا تُستهلك. | 2 |
| `power.cable` | تشرح لماذا يحمّل Q الكابل: عند القدرة الفعّالة نفسها يزيد التيار بنسبة 1/PF وتزيد مفاقيد I²R بنسبة 1/PF². | 3 |
| `power.pfc` | تحسب سعة مجموعة مكثّفات Qc = P(tanφ1 − tanφ2) لرفع معامل القدرة إلى 0.95 متأخر، وتعرف أن الزيادة تقلبه متقدمًا (غير مسموح). | 4, «افهم» |

## 2. Misconceptions and wrong-answer models

Evidence grade from research/18 and research/25 ([A] measured, [B] reported, [C] expert opinion, [D] hypothesis).

| # | Wrong model | Code | Value for the lab case |
|---|---|---|---|
| W-01 | RMS taken as the peak (no √2), or √2 applied the wrong way | M-rms [D] | 230 V or **162.6 V** vs peak 325.3 V |
| W-02 | AC voltages (or R and X) add as numbers | M5 [S] | E1.2: 230/(10 + 18.85) = **7.97 A** vs 10.78 A |
| W-03 | Inductance ignored (R only) / resistance ignored (X only) | [D] | **23 A** / **12.20 A** vs 10.78 A |
| W-04 | Peak voltage used where RMS is meant | [D] | **15.24 A** vs 10.78 A |
| W-05 | 50 Hz reactance (textbook habit) on the 60 Hz Saudi grid | [D] | **12.35 A** vs 10.78 A |
| W-06 | Lead and lag read the wrong way ("a coil makes the current lead") | M4 [B] | categorical |
| W-07 | Power = V × I, phase ignored | M2 [A] | **2300 W** vs 1150 W |
| W-08 | Reactive power is consumed or wasted as heat | M1 [A], N3, N4 | categorical |
| W-09 | S = P + Q as numbers / S = P − Q | M5 | **14 kVA** / **2 kVA** vs 10 kVA |
| W-10 | "Same kW, same current" (PF does not matter to the cable) | M1, M2 | **216.5 A** vs 270.6 A |
| W-11 | √3 left out of the three-phase current | M6 (research/18) | **468.8 A** vs 270.6 A |
| W-12 | Multiplied by PF instead of dividing | [D] | **173.2 A** vs 270.6 A |
| W-13 | Losses grow like the current, not its square | [D] | ratio **1.43** vs 2.04 |
| W-14 | A capacitor bank lowers the load's kW | M3 [B] | categorical |
| W-15 | Qc = Q after correction (P·tanφ2) | [D] | **279.4 kvar** vs 247.4 kvar |
| W-16 | Compensate all of Q (correct to unity) | M3 [B] | **526.8 kvar** vs 247.4 kvar |
| W-17 | Qc = S·(sinφ1 − sinφ2) (keeps S fixed instead of P) | [D] | **214.5 kvar** vs 247.4 kvar |
| W-18 | Qc = S·(PF2 − PF1) | [D] | **100 kvar** vs 247.4 kvar |
| W-19 | "More kvar is always better" (over-correction improves PF) | M3 [B] | 800 kvar: PF 0.952 **leading** |
| W-20 | Bank delivers its nameplate kvar at any voltage | [D] | 440 V bank at 400 V: **300 kvar** vs 247.9 kvar; linear ratio **272.7 kvar** |

## 3. Screens («جرّب»)

Predict first (as `3ph`, review T-I3): each screen's check items come first and appear **one after another** (an item shows only after the previous one has had an attempt, because a later stem or solution can name an earlier answer). The controls, plots, phasors and readouts open after every item of the screen has had one attempt, right or wrong. Opened screens stay open (`gs.labpow.open.N`, attempts `gs.labpow.done.N`). Intros never state an answer.

1. **AC and phasors (opening screen).** 230 V, 60 Hz single phase; series R, L (slider) and C (choice none / 100 µF / 300 µF). Plot: v(t) and i(t) against **time at one point** in ms (N11), with a dashed DC line at 230 V "same heating as this AC" (N9). Phasor diagram V and I (LTR, counter-clockwise). Readouts: peak, RMS, |Z|, φ, |I| with «متأخر/متقدم/في الطور».
2. **P, Q, S.** V = 230 V and I = 10 A fixed; only the angle of the current changes (M2: −90°…+90°). Plot p(t) and its two parts (energy part, back-and-forth part) over one cycle; power triangle P, Q, S. Readouts P, Q, S, PF with its word.
3. **Why Q loads the cable.** «شبكتك»: a 150 kW three-phase load at 400 V on a 0.2 km LV feeder, R = 0.130 Ω/km per phase for 4×300 Al at 60 Hz (AC-10, SEC DPS 2004, as used in research/20 E6.1). PF slider 0.6–1.0. Plot: current and I²R loss against PF. Readouts I, loss, ratio to PF 1.
4. **Correcting to 0.95.** «شبكتك»: a 1000 kVA Dyn11 transformer at full load, PF 0.85 lagging (E2.3). Capacitor-bank slider 0–850 kvar. Plot: supply kVA against Qc (falls to P at Qc = Q1, rises again), markers at 0.95 lagging (247.4 kvar) and 0.95 leading (806.2 kvar). Readouts: P (unchanged), Q, S, PF + word, transformer loading. Rule card with the source chip (§0).

| id | Screen | Type | Objective | Item | Key | Wrong map |
|---|---|---|---|---|---|---|
| C1 | 1 | (i) predict | `power.ac` | Mains 230 V (RMS). Peak of the voltage waveform? | 325 V | 230 (W-01), 163 (W-01 reversed), 460 (×2) |
| C2 | 1 | (i) predict | `power.ac` | Series coil R 10 Ω, L 50 mH on 230 V 60 Hz: the current … | lags the voltage | leads (W-06), in phase (L ignored) |
| C3 | 1 | (ii) numeric | `power.ac` | E1.2: \|I\| | 10.779 A | W-02, W-03 ×2, W-04, W-05 |
| C4 | 2 | (i) predict | `power.pq` | 230 V, 10 A, current lags 60°: wattmeter reads? | 1150 W | 2300 W (W-07), 1992 W (sin) |
| C5 | 2 | (i) predict | `power.pq` | Load with φ = 90° (Q only): energy over a whole cycle? | flows in and back, net zero | heat (W-08), stored for good |
| C6 | 2 | (ii) numeric | `power.pq` | P = 8 kW, Q = 6 kvar: \|S\| | 10 kVA | 14 (W-09), 2 (W-09) |
| C7 | 3 | (i) predict | `power.cable` | Same 150 kW, PF 1.0 → 0.7: the cable current … | rises ×1.43 | unchanged (W-10), falls |
| C8 | 3 | (ii) numeric | `power.cable` | 150 kW, PF 0.8, 400 V: line current | 270.6 A | W-10, W-11, W-12 |
| C9 | 3 | (ii) numeric | `power.cable` | Loss at PF 0.7 ÷ loss at PF 1.0 | 2.04 | 1.43 (W-13) |
| C10 | 4 | (i) predict | `power.pfc` | Adding a capacitor bank: the load's kW … | unchanged | falls (W-14), rises |
| C11 | 4 | (ii) numeric | `power.pfc` | 850 kW, 0.85 → 0.95 lagging: Qc | 247.4 kvar | W-15, W-16, W-17, W-18 |
| C12 | 4 | (i) predict | `power.pfc` | 800 kvar on the same load: PF? | ≈ 0.95 **leading**, not allowed | better than 0.95 (W-19), exactly 1 |
| C13 | «افهم» | (ii) numeric | `power.pfc` | 300 kvar bank rated 440 V on 400 V: delivered Q | 247.9 kvar | 300 (W-20), 272.7 (W-20 linear) |

## 4. «افهم»

«الفكرة» (5 paragraphs):
1. الجهد المتردد يتغيّر مع الزمن في النقطة نفسها؛ قيمته الفعّالة (RMS) هي الجهد المستمر الذي يعطي التسخين نفسه، وهي الذروة ÷ √2 للموجة الجيبية. «230 V» قيمة فعّالة؛ ذروتها 325 V.
2. الممانعة Z = R + jX. في الملف يتأخر التيار عن الجهد، وفي المكثّف يتقدّم عليه. المقاومة والمفاعلة تُجمعان كمتّجهين لا كعددين.
3. القدرة اللحظية جزءان: جزء متوسطه P يصل إلى الحمل ويُستهلك، وجزء متوسطه صفر يذهب ويعود كل نصف دورة، سعته Q. S = P + jQ ومعامل القدرة P/|S|.
4. Q لا تُستهلك لكنها تحتاج تيارًا: عند P نفسها يزيد التيار بنسبة 1/PF، والمفاقيد I²R بنسبة 1/PF²، وتشغل سعة المحوّل والكابل.
5. المكثّف يعطي Q محليًا فيقل ما تنقله الشبكة؛ P لا تتغيّر. الحجم Qc = P(tanφ1 − tanφ2). الزيادة تقلب معامل القدرة متقدمًا، والكود يمنعه إلا باتفاق.

Worked example with backward fading (`FadedSteps`), steps: P = S·PF; tanφ1; Q1 = P·tanφ1; tanφ2 (0.95); Q2 = P·tanφ2; Qc = Q1 − Q2; S2 = P/0.95.
- **E1 (full, step by step):** 1500 kVA at full load, PF 0.80 → 0.95: P 1200 kW, tanφ1 0.75, Q1 900 kvar, tanφ2 0.32868, Q2 394.42 kvar, **Qc 505.58 kvar**, S2 1263.16 kVA.
- **E2 (faded, blanks Q2 and Qc):** 500 kVA at full load, PF 0.75: P 375 kW, tanφ1 0.88192, Q1 330.72 kvar, Q2 123.26 kvar, **Qc 207.46 kvar**, S2 394.74 kVA.
Both differ from C11 (1000 kVA, 0.85), so the example never shows a check answer.

Then C13 (bank voltage rating). Formulas: `S=P+jQ=V\,I^{*}`, `\mathrm{PF}=P/|S|`, `I=P/(\sqrt{3}\,U\,\mathrm{PF})`, `Q_c=P(\tan\varphi_1-\tan\varphi_2)`.

## 5. «تحقّق»

- **Q1 · `power.pfc` · numeric, seeded.** P ∈ 100–900 kW (step 50), PF1 ∈ {0.70, 0.75, 0.80, 0.85}, target 0.95 lagging → Qc (kvar). Wrong map W-15, W-16, W-17.
- **Q2 · `power.cable` · MCQ.** «حمل ثابت القدرة الفعّالة تحسّن معامل قدرته من 0.75 إلى 0.95. ماذا يحدث لمفاقيد I²R في الكابل الذي يغذّيه؟» (a) لا تتغيّر (W-10); (b) **تنخفض إلى 62 % تقريبًا ((0.75/0.95)² = 0.623)**; (c) تنخفض إلى 79 % (W-13).
- **Q3 · `power.ac` · numeric, seeded.** 230 V, 60 Hz, series R ∈ 5–30 Ω, L ∈ 20–100 mH → |I|. Wrong map W-02, W-04, W-05.
- **Q4 · `power.pq` · MCQ.** «عدّاد يقرأ 120 kVA و 96 kW لحمل حثّي. كم Q؟» (a) 24 kvar (W-09); (b) **72 kvar**; (c) 216 kvar (W-09).

## 6. «للمتقدمين»

1. True power factor with harmonics: PF = DPF/√(1 + THD²). DPF 0.95, THDi 40 % → 0.882; a capacitor alone can reach at most 0.928 (E2.4, derived). Capacitors correct the displacement part only; distortion needs filters.
2. Resonance: a bank Qc with the network short-circuit power Ssc resonates near h = √(Ssc/Qc). Behind a 1000 kVA, 6 % transformer (Ssc ≈ 16.7 MVA, infinite source) a 250 kvar bank gives h ≈ 8.2 (≈ 490 Hz). Detuned banks: 7 % → 3.78th harmonic (227 Hz at 60 Hz); do not copy 50 Hz figures (research/27 PF.detune, Vs/D).
3. Star or delta bank: C_Y = Q/(ωU²), C_Δ = Q/(3ωU²) (AC-06, V). For 247.4 kvar at 400 V, 60 Hz: Δ 1367 µF per capacitor, Y 4102 µF (3×).
4. Safety: a disconnected capacitor still holds charge. IEC 60831-1 (via AC-06, Vs) requires discharge to below 75 V within 3 minutes; wait, then prove dead and earth before touching. The lab teaches calculation only, never work on equipment.
5. History of the Saudi rule (§0).

## 7. «في الشبكة»

- The game gives every distribution substation a load power factor of 0.85 (`SUBSTATION_LOAD.powerFactor`, a planning basis from SEC DPS 2004, not the 2026 customer rule). For example, a 1000 kVA substation at 80 % of its rating draws 800 kVA = 680 kW: **33.5 A** at 13.8 kV; at PF 1 the same 680 kW would draw **28.4 A**. When the player backfeeds through the normally open point, the other feeder carries both halves, and this extra current is part of what overloads it. Link: `#/play?v=1&s=6&d=normal`.
- Honest note: the game has no capacitor banks, shows no P and Q per cable, and keeps PF fixed; correction is in this lab only.

## 8. Lab-specific musts

- Q is shown with its sign and the PF with its word; the rule card names its document, clause and status.
- The kW readout on screen 4 is visibly unchanged by the bank slider (M3).
- Waveform axis: time at one point, never a sine drawn along a conductor (N11).
- Over-correction is shown as not allowed, not as "better".

## 9. Limits

Single frequency, sinusoidal voltage, linear loads; constant P while correcting; a bank's Q scales with U² (shown in C13); no harmonics or resonance computed (advanced text only); no switching transients; the game is not changed (PF 0.85 fixed). Recorded in docs/LIMITS.md.

## 10. Trace table (trace gate)

| Objective | Challenges (type) | In-lab quiz | Gate |
|---|---|---|---|
| `power.ac` | C1 (i), C2 (i), C3 (ii) | Q3 | pass |
| `power.pq` | C4 (i), C5 (i), C6 (ii) | Q4 | pass |
| `power.cable` | C7 (i), C8 (ii), C9 (ii) | Q2 | pass |
| `power.pfc` | C10 (i), C11 (ii), C12 (i), C13 (ii) | Q1 | pass |

## Method

Every number above was computed by `src/engine/power.ts` and independently in Python (`validation/check_power.py`, numpy with `cmath`); research/20 E1.2, E1.3, E2.1–E2.4 printed values are reproduced. `tests/unit/power-lab.test.ts` pins the lab values.
