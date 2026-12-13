# Lab spec: `tx` (distribution transformer · محوّل التوزيع)

Type: **concept lab, predict first**, with two procedure parts (regulation and load sharing) taught by worked examples with backward fading in «افهم» (PLAN §2 row 5; research/X1 item 2; research/EXPANSION row 4). Content: research/20 §C4 (C4.1–C4.7, E4.1–E4.5), canonical values research/27 §1.4 (TR.*) and §4.2 (C-17), research/12 (T12-a…T12-l). Parallel operation: IEC 60076-8:1997 clause 6 (read in its identical national adoption IS 2026 (Part 8):2009, source AC-04, re-read 2026-12-04, clauses 6, 6.1–6.3, eq. 56–59 and the two worked examples). Engine: `src/engine/transformer.ts`; cross-check `validation/check_tx.py` (numpy and pandapower). Terms: docs/terms.md §B5. Badge: none claimed; the sheet says "core transformer theory".

The lab's transformer is the game's: SEC 13.8/0.4 kV, Dyn11, ONAN, presets 500 / 1000 / 1500 kVA from `TRAFOS` (src/data/params.ts), shown with their source chips. Thermal loading and ageing (IEC 60076-7) are **not** in this lab: they are a separate future item (research/EXPANSION row 6, «ساحة المحوّلات»), mentioned once in «للمتقدمين».

## 0. Source status of every transformer value

SEC 51-SDMS-04 Rev.02 (2019) [T12-01] was **re-read from the public SEC PDF on 2026-12-04** (29 pages, pdftotext). Findings:

| Value | Clause | Status | Chip |
|---|---|---|---|
| Rated voltages 13.8 kV primary; 400/230 V secondary (dual 400/230 and 230/133 V; default link 400/230 V) | §11 items 2.6–2.7; §5.2.6 | **V** | «SEC 51-SDMS-04 (2019)» |
| uk at normal tap: 4 % (≤ 300 kVA), 5 % (500 kVA), 6 % (> 500 kVA) | §5.2.8 | **V** | «SEC 51-SDMS-04 §5.2.8» |
| Maximum losses P0 / Pk: 500 kVA 750 / 4700 W; 1000 kVA 1100 / 9000 W; 1500 kVA 1700 / 14 000 W, referred to 400 V; units over the maximum are rejected | §5.2.2 Table 3 | **V** (these are maxima, not typical values: label «حدّ SEC الأقصى») | «SEC 51-SDMS-04 الجدول 3» |
| Off-load tap changer on the **primary (HV) side**, lockable, 5 positions, manually operated: **1 = +5 %, 2 = +2½ %, 3 = 0 %, 4 = −2½ %, 5 = −5 %** of rated voltage | §5.2.6 Table 5 | **V** (research/12 had read only the first three; all five read now) | «SEC 51-SDMS-04 الجدول 5» |
| Vector group Dyn11 | §5.2.7 | **V** | «SEC 51-SDMS-04 §5.2.7» |
| ur = Pk/Sr, ux = √(uk² − ur²), X/R | — | **D** (derived) | «مشتق» |
| LV supply band ±5 % of nominal | Distribution Code June 2026 PC.5.1.3.3 (STD-17) | **V** | «كود التوزيع السعودي PC.5.1.3.3» |
| Parallel-operation conditions, circulating current p/(za + zb), load sharing eq. 59 | IEC 60076-8 clause 6 (via IS 2026-8, identical text) | **V** | «IEC 60076-8 البند 6» |
| ±2×2.5 % as a *typical* range elsewhere | IEC 60076-1 practice, not read in a primary source | not shown as a number; the lab shows only the SEC table | — |

The tap changer is a de-energised tap changer: IEC 60214-1 names the type "de-energized tap-changer"; SEC calls it "off-load". The lab says what that means for work: **the transformer is switched off on both sides, isolated, proved dead and earthed before the locked handle is moved** (safe practice only; the lab never shows a live operation).

## 1. Objectives → SkillIds

| SkillId | Objective (Arabic) | Screen |
|---|---|---|
| `tx.ratio` | تحسب التيار المقنّن على جهتي المحوّل I = S/(√3·U) ونسبة التحويل 13.8/0.4 = 34.5، وتشرح معنى جهد الممانعة uk وكيف يحدّد تيار القصر على الجهد المنخفض (I ≈ In/uk مع مصدر قوي جدًا). | 1 |
| `tx.reg` | تحسب هبوط الجهد في المحوّل تحت الحمل بمعامل قدرة معطى، بالصيغة التقريبية A وبالصيغة الكاملة |1 + A + jB| − 1، وتعرف أن الحمل الحثّي يزيد الهبوط وأن الحمل السعوي قد يرفع الجهد. | 2, «افهم» |
| `tx.eff` | تفرّق بين مفاقيد اللاحمل P0 (ثابتة) ومفاقيد الحمل k²·Pk، وتحسب الكفاءة، وتجد حمل الكفاءة القصوى k* = √(P0/Pk). | 3 |
| `tx.tap` | تختار وضع مبدّل الجهد (بلا حمل، على جهة الجهد المتوسط) الذي يصحّح جهد الجهد المنخفض في آخر مغذٍّ طويل، وتعرف أنه يُغيَّر والمحوّل مفصول ومؤرّض فقط. | 4 |
| `tx.dyn` | تقرأ مجموعة التوصيل Dyn11 (الجهد المنخفض يتقدّم 30°، أي يتأخر 330°) وتشرح لماذا يمنع المثلث مرور تيار التتابع الصفري إلى خطوط الجهد المتوسط. | 5 |
| `tx.par` | تذكر شروط التشغيل المتوازي (النسبة نفسها، المجموعة نفسها، uk متقارب)، وتحسب التيار الدائر عند اختلاف وضعي المبدّل، وتعرف أن اختلاف المجموعة ممنوع. | 6, «افهم» |

## 2. Misconceptions and wrong-answer models

Evidence grade as research/18, research/25 ([A] measured, [B] reported, [C] expert opinion, [D] hypothesis). The transformer rows of research/18 are thin, so most rows are [D] (from teaching experience in public course notes, not measured).

| # | Wrong model | Code | Value for the lab case |
|---|---|---|---|
| W-01 | Higher voltage side carries the higher current | [D] | categorical |
| W-02 | √3 left out of I = S/(√3·U) | M6 (research/18) | **2500 A** vs 1443.4 A |
| W-03 | S/(3·U) (phase count used instead of √3) | [D] | **833.3 A** vs 1443.4 A |
| W-04 | HV voltage used for the LV current | [D] | **41.84 A** vs 1443.4 A |
| W-05 | Fault current = In × uk (multiplied) | [D] | **0.0866 kA** vs 24.06 kA |
| W-06 | uk used as 6 instead of 0.06 | [D] | **0.2406 kA** vs 24.06 kA |
| W-07 | Only the resistance part ur limits the fault | [D] | **160.4 kA** vs 24.06 kA |
| W-08 | Voltage drop = \|I\|·\|Z\| (= k·uk), angle ignored | M5 [S] | **6 %** vs 3.990 % |
| W-09 | Only resistance (ur·cosφ) or only reactance (ux·sinφ) | [D] | **0.765 %** / **3.125 %** vs 3.990 % |
| W-10 | First-order formula given where the complete one is asked | [D] | **3.890 %** vs 3.990 % (named, not hidden: it is the approximation) |
| W-11 | U1-held reference (power-flow quantity) used where U2-held is asked | C-17 | **4.161 %** vs 3.990 % |
| W-12 | "More kW means more drop" (unity PF drops most) | [D] | categorical; unity 1.074 % vs 0.85 lag 3.990 % |
| W-13 | A leading load also drops the voltage | [D] | categorical; 0.85 lead −2.204 % (rise) |
| W-14 | Efficiency is highest at full load | [C] | categorical; k* = 0.350 |
| W-15 | Load loss grows like k, not k² | [D] | **5.60 kW** vs 3.35 kW at k = 0.5 |
| W-16 | No-load loss scales with load | [D] | **2.80 kW** vs 3.35 kW |
| W-17 | Full-load losses at any load | [D] | **10.10 kW** vs 3.35 kW |
| W-18 | k* = P0/Pk (square root forgotten) | [D] | **122.2 kVA** vs 349.6 kVA |
| W-19 | "+5 % tap raises the LV voltage" (HV tap read as an LV boost) | [D] | position 1 vs position 5 |
| W-20 | Tap direction reversed in the calculation | [D] | **370.7 V** vs 389.7 V |
| W-21 | Taps change the LV voltage under load only / do nothing at no load | [D] | **380 V** vs 389.7 V |
| W-22 | "Off-load" read as "no load current but still energised", or changed live with gloves | safety [C] | categorical |
| W-23 | Clock number read the wrong way (Dyn11 = LV lags 30°) | research/20 C4.6 [B] | categorical |
| W-24 | Clock number is a serial number, no phase shift | [D] | categorical |
| W-25 | The LV earth-fault current appears on all three MV lines as zero-sequence | [D] | **57.97 A** each vs 33.47 / 33.47 / 0 A |
| W-26 | The delta blocks the fault completely (no MV current) | [D] | categorical |
| W-27 | No load, so no current in parallel transformers | [D] | categorical |
| W-28 | Circulating current through one transformer's impedance only | [D] | **616.8 A** vs 308.4 A |
| W-29 | √3 left out (line voltage difference ÷ per-phase Ω) | M6 | **534.2 A** vs 308.4 A |
| W-30 | IEC first-order p = 2.5 % instead of 1/0.975 − 1 = 2.564 % | — | **300.7 A**: accepted with a note (IEC eq. 57 is approximate) |
| W-31 | Dyn11 ‖ Dyn1 "only a small 30° difference" | [D] | categorical; 60° → ΔU 1 pu → **12.03 kA** (8.3·In) |
| W-32 | Load shared by rating regardless of uk | [D] | **400 kVA** vs 450.1 kVA |
| W-33 | Load shared equally | [D] | **600 kVA** vs 450.1 kVA |

## 3. Screens («جرّب»)

Predict first, as `power` (D-050): each screen's check items appear **one after another** (an item shows only after the previous one has had an attempt, because a later stem or solution can name an earlier answer). Controls, plots, phasors and readouts open after every item of the screen has had one attempt. Opened screens stay open (`gs.labtx.open.N`, attempts `gs.labtx.done.N`). Intros never state an answer.

1. **Ratio, rated currents and uk (opening screen).** «شبكتك»: the game's package substation, 13.8/0.4 kV Dyn11; preset 500 / 1000 / 1500 kVA. Readouts: ratio 34.5, In HV, In LV, ur, ux, Zk (mΩ, LV side), LV terminal fault current with an infinitely strong MV source. Plot: LV fault current against uk 3–8 % for the chosen rating, marker at the SEC value. Note: the IEC 60909 value with the real source, c and KT is in the `sc` lab, screen 3 (`#/lab/sc?s=3`), 25.03 kA for 1000 kVA at c 1.05; this screen's value is the simple bound In/uk (c = 1, no source impedance).
2. **Voltage drop under load.** Preset; load k 0–1.2; PF 0.6–1 with «متأخر / متقدم». Drop diagram (LTR, not mirrored): I·r and I·x as arrows in %, their sum I·z, and its in-phase part A and quadrature part B. Plot: drop against load k, **two curves labelled «تقريبي: A» and «كامل: |1 + A + jB| − 1»**. Readouts: A, B, approximate, complete, and U2 at rated U1 (power-flow quantity, its own label, C-17). Reference line on screen: «المرجع: U2 عند جهده المقنّن، التيار k·In (IEC 60076-8)».
3. **Losses and efficiency.** Preset; PF; load k 0–1.3. Plot 1: P0 (flat) and k²·Pk crossing at k*. Plot 2: efficiency against k with a marker at k*. Readouts: P0, load loss, total, output, efficiency, k*, kVA at k*.
4. **Taps at the end of a long feeder.** «شبكتك»: MV voltage at the substation 12.9–14.2 kV (opening value 13.11 kV = 5 % low); tap 1–5 (SEC Table 5); load k 0–1.2 at PF 0.85 lagging. Plot: LV voltage against load for the five taps, band 380–420 V (±5 %). Readouts: LV no-load, LV on load (exact, U1 held), deviation, in band or not. Safety card: off-load = switched off on both sides, isolated, proved dead, earthed; then the locked handle.
5. **Dyn11.** Phasors HV A, B, C and LV a, b, c in per-unit (equal length), choice Dyn11 / Dyn1; readout angle a vs A and the clock hour. Earth fault on LV phase a (slider 0–25 kA): readouts MV line currents IA, IB, IC and MV 3I0 (always 0), LV 3I0 = If. Link to `sc` screen 3 (SLG behind the transformer).
6. **Parallel operation.** Two units on one LV busbar, both fed from 13.8 kV. Unit A: 1000 kVA, uk 6 %, tap 3. Unit B: 1000 kVA, tap 1–5, uk 5–7 % (step 0.5, ur 0.9 %), group Dyn11 / Dyn1. Load 0–2000 kVA at PF 0.85 (constant impedance). Readouts: circulating current (A and % In), current and loading of each unit, «model output» label. Conditions card (IEC 60076-8 cl. 6). With Dyn1 the screen says «ممنوع: كأنه قصر» and shows the current in kA; it never draws it as a normal state.

| id | Screen | Type | Objective | Item | Key | Wrong map |
|---|---|---|---|---|---|---|
| C1 | 1 | (i) predict | `tx.ratio` | 1000 kVA 13.8/0.4 kV at full load: which side carries the larger current? | LV, about 34.5 times | HV (W-01), equal |
| C2 | 1 | (ii) numeric | `tx.ratio` | 1000 kVA at 400 V: LV rated current | 1443.4 A | W-02, W-03, W-04 |
| C3 | 1 | (ii) numeric | `tx.ratio` | uk 6 %, infinitely strong MV source: LV terminal 3-phase fault current | 24.06 kA | W-05, W-06, W-07 |
| C4 | 2 | (i) predict | `tx.reg` | Full current: larger drop at PF 1.0 or 0.85 lagging? | 0.85 lagging | unity (W-12), equal (W-08) |
| C5 | 2 | (ii) numeric | `tx.reg` | E4.2: complete regulation, full load, 0.85 lagging, U2 rated | 3.990 % | W-08, W-09 ×2, W-10, W-11 |
| C6 | 2 | (i) predict | `tx.reg` | Full current, capacitive (leading) load: LV voltage … | rises above no-load | drops more (W-13), unchanged |
| C7 | 3 | (i) predict | `tx.eff` | At what load is the efficiency highest? | where load loss = no-load loss, about a third of rating | full load (W-14), very light load |
| C8 | 3 | (ii) numeric | `tx.eff` | 1000 kVA at half load: total losses (kW) | 3.35 kW | W-15, W-16, W-17 |
| C9 | 3 | (ii) numeric | `tx.eff` | Load (kVA) of maximum efficiency | 349.6 kVA | W-18, 1000, 500 |
| C10 | 4 | (i) predict | `tx.tap` | MV 13.11 kV (5 % low), LV 380 V at no load on tap 3: which tap brings LV back to 400 V? | 5 (−5 %) | 1 (+5 %, W-19), "taps cannot help" |
| C11 | 4 | (ii) numeric | `tx.tap` | MV 13.11 kV, tap 4 (−2.5 %): LV no-load voltage | 389.74 V | W-20, W-21 |
| C12 | 4 | (i) predict | `tx.tap` | How is the tap changed? | switched off both sides, isolated, proved dead, earthed; then the locked handle | live, it is only a selector (W-22); LV breaker open, HV live (W-22) |
| C13 | 5 | (i) predict | `tx.dyn` | Dyn11: LV phase-a voltage vs HV phase-A voltage | leads 30° (= lags 330°) | lags 30° (W-23), in phase (W-24) |
| C14 | 5 | (i) predict | `tx.dyn` | 2000 A LV earth fault on phase a: MV line currents? | 33.5 A on two lines, 0 on the third; no 3I0 on MV | 58 A on all three (W-25), none (W-26) |
| C15 | 6 | (i) predict | `tx.par` | Two identical units, B on tap 4, A on tap 3, no load: current? | a circulating current flows | none (W-27), magnetising only |
| C16 | 6 | (ii) numeric | `tx.par` | Same: circulating current, LV side (A) | 308.4 A | W-28, W-29, W-30 (accepted with note) |
| C17 | 6 | (i) predict | `tx.par` | B is Dyn1 instead of Dyn11: what happens on closing? | 60° → about 8× rated, like a short circuit; forbidden | small current (W-31), nothing |
| C18 | «افهم» | (ii) numeric | `tx.par` | 500 kVA (uk 5 %) ‖ 1000 kVA (uk 6 %) carry 1200 kVA: load on the 500 kVA unit | 450.1 kVA | W-32, W-33 |

Item order check (no later item visible before an earlier one has had its attempt): C3's stem does not state In (C2's answer); C5's stem does not say which PF drops more; C8's and C9's stems give P0 and Pk only; C10's stem gives 380 V at tap 3 only; C11's stem names tap 4 (shown after C10); C14's options name currents, not the phase shift; C16's stem implies a current flows (shown after C15). Each screen's controls and readouts open only after all its items.

## 4. «افهم»

«الفكرة» (6 paragraphs):
1. المحوّل ينقل القدرة نفسها تقريبًا من جهد إلى جهد: S = √3·U·I على الجهتين، فالتيار على الجهد المنخفض أكبر بنسبة الجهدين (13.8/0.4 = 34.5).
2. جهد الممانعة uk هو الجهد الذي يدفع التيار المقنّن والجهة الأخرى مقصورة، نسبةً إلى الجهد المقنّن. لذلك تيار القصر على أطراف الجهد المنخفض لا يزيد عن In/uk مع مصدر قوي جدًا. uk أكبر = قصر أصغر لكن هبوط أكبر.
3. هبوط الجهد: الممانعة r + jx، ومعظمها مفاعلة. مع حمل متأخر يقع هبوط I·x في اتجاه الجهد تقريبًا، فيكبر الهبوط؛ ومع حمل متقدم ينقلب فيرتفع الجهد. الصيغة التقريبية A = k(ur·cosφ + ux·sinφ)، والكاملة |1 + A + jB| − 1.
4. المفاقيد: P0 في القلب ثابتة ما دام الجهد موجودًا، و k²·Pk في الملفات. الكفاءة القصوى عند تساويهما: k* = √(P0/Pk).
5. مبدّل الجهد على جهة الجهد المتوسط: الوضع −5 % يعني لفّات أقل على الجهد المتوسط، فيرتفع الجهد المنخفض. يُغيَّر والمحوّل مفصول من الجهتين ومعزول ومؤرّض فقط.
6. Dyn11: الجهد المنخفض يتقدّم 30° على المتوسط. المثلث يحمل تيار التتابع الصفري داخله فلا يصل إلى خطوط الجهد المتوسط. التشغيل المتوازي يحتاج النسبة نفسها والمجموعة نفسها و uk متقاربًا؛ اختلاف النسبة يُنتج تيارًا دائرًا.

Formulas (texmap): `I_r=\frac{S_r}{\sqrt{3}\,U_r}`, `I_k\approx\frac{I_r}{u_k}`, `\Delta u=\left|1+A+jB\right|-1,\ A=k(u_r\cos\varphi+u_x\sin\varphi),\ B=k(u_x\cos\varphi-u_r\sin\varphi)`, `\eta=\frac{kS_r\cos\varphi}{kS_r\cos\varphi+P_0+k^2P_k},\ k^*=\sqrt{P_0/P_k}`, `I_c=\frac{\Delta E}{|z_A+z_B|}`.

Worked examples (backward fading), never a check answer:
- **E1 (full):** 500 kVA, uk 5 %, Pk 4.7 kW, full load, PF 0.90 lagging: ur 0.940 %, ux 4.9108 %, A 2.9866 %, B 4.0100 %, complete **3.0646 %**, first-order 2.987 %.
- **E2 (fade: A, B, result blank):** 1500 kVA, uk 6 %, Pk 14 kW, k = 0.75, PF 0.80 lagging: ur 0.9333 %, ux 5.9270 %, A 3.2271 %, B 3.1361 %, complete **3.2748 %**.
- Then C18 (load sharing, exact complex division of the load current: I_A = I·z_B/(z_A + z_B) on a common base; IEC eq. 59 gives 450 kVA, the complex value 450.08 kVA).

## 5. «تحقّق»

- **Q1 · `tx.ratio` · numeric, seeded.** S ∈ {300, 500, 1000, 1500} kVA with uk ∈ {4, 4.5, …, 8} %, 400 V, infinite source → LV fault current (kA). Wrong map W-05, W-06, W-02.
- **Q2 · `tx.reg` · numeric, seeded.** Preset 500/1000/1500, k ∈ {0.5, 0.6, …, 1.0}, PF ∈ {0.80, 0.85, 0.90, 0.95} lagging → complete regulation (%), tolerance 0.3 % relative. Wrong map W-08, W-09 (ux only), W-10 (first order; at least 0.75 % relative from the key in every instance, so the tolerance separates them).
- **Q3 · `tx.eff` · numeric, seeded.** Preset, k ∈ {0.25, 0.3, …, 1.2} → total losses (kW). Wrong map W-15, W-16, W-17.
- **Q4 · `tx.tap` · MCQ.** «الجهد المتوسط عند المحطة أعلى من المقنّن بـ 2.5 %، والحمل خفيف. أي وضع؟» (a) 4 (−2.5 %) W-19; (b) **2 (+2.5 %)**; (c) 3, the LV will be right anyway.
- **Q5 · `tx.dyn` · MCQ.** «لماذا لا يرى مرحّل الأرضي على الجهد المتوسط عطلًا أرضيًا على الجهد المنخفض خلف محوّل Dyn11؟» (a) the fuse clears it first; (b) **the delta keeps the zero-sequence current inside; MV lines carry no 3I0**; (c) the LV neutral is not earthed.
- **Q6 · `tx.par` · MCQ.** «أيّ شرط ليس لازمًا للتشغيل المتوازي؟» (a) same vector group; (b) same ratio; (c) **identical rated power** (ratings up to about 1:2 are fine, IEC 60076-8 cl. 6).

## 6. «للمتقدمين»

1. Second-order formula A + B²/2 (research/20 C4.3) and why the first-order error is large at unity PF (0.900 % vs 1.074 %).
2. C-17: two references for "regulation": U2 held at rated (IEC 60076-8 eq. 69, 3.990 %) vs U1 held at rated (power flow, U20/U2 − 1 = 4.161 %). Both exact, different operating points.
3. Loss tolerances (IEC 60076-1 Table 1 via AC-03): +15 % per component, +10 % total; uk ±10 %. SEC Table 3 values are hard maxima (no tolerance upward).
4. Loss capitalisation (SEC 2010, T12-l): T = P + 11 000·C + 4000·W SAR.
5. ACB supply: Dyn11 then shows LV lagging 30° (C4.6); positive sequence +30°, negative sequence −30°.
6. Parallel: ratings beyond 1:2 not advised; Dyn ‖ Yzn not recommended (zero-sequence); clock 1 or 5 with 11 or 7 only by reversing the sequence on both sides (IEC 60076-8 6.1) — explanation only, never a field instruction.
7. Thermal loading and ageing (IEC 60076-7, hot-spot, SEC emergency table T12-d) are a separate future lab; not here.

## 7. «في الشبكة»

- Every package substation in the game is one of these three units with the SEC values on screen 1 (`TRAFOS`, chips). The game models the transformer as a fixed ratio with uk and losses; **there is no tap changer and no parallel pair in the game** (honest note). Link: `#/play?v=1&s=6&d=normal`.
- Example: a 1000 kVA substation at 80 % load, PF 0.85: complete drop 3.18 %, losses 6.86 kW, efficiency 99.00 %.
- Link to `sc` screen 3 for the IEC 60909 LV fault behind the Dyn11.

## 8. Lab-specific musts

- Every regulation number says which formula (approximate A or complete) and which reference (U2 rated, or U1 rated on the tap screen).
- Taps: the five SEC positions only, labelled with their percent; tap changes are shown only as a de-energised operation.
- Losses are labelled «حدّ SEC الأقصى» (maxima, not a typical unit).
- Phasors counter-clockwise, 0° to the right, LTR in both languages.
- The circulating current is labelled model output; the Dyn1 case is shown as forbidden, never as a working state.

## 9. Limits

Balanced three-phase steady state at 60 Hz; equivalent star; magnetising branch left out of the drop and circulating-current calculations (P0 enters the efficiency only); uk and ur the same on every tap (SEC specifies uk at the normal tap); impedances referred to the LV side, the tap changes the ratio only; loss maxima at 75 °C; constant-current load on screens 2 and 4, constant-impedance load on screen 6; no thermal model, no inrush, no saturation, no harmonics; the game is not changed. Recorded in docs/LIMITS.md.

## 10. Trace table (trace gate)

| Objective | Challenges (type) | In-lab quiz | Gate |
|---|---|---|---|
| `tx.ratio` | C1 (i), C2 (ii), C3 (ii) | Q1 | pass |
| `tx.reg` | C4 (i), C5 (ii), C6 (i), E2 | Q2 | pass |
| `tx.eff` | C7 (i), C8 (ii), C9 (ii) | Q3 | pass |
| `tx.tap` | C10 (i), C11 (ii), C12 (i) | Q4 | pass |
| `tx.dyn` | C13 (i), C14 (i) | Q5 | pass |
| `tx.par` | C15 (i), C16 (ii), C17 (i), C18 (ii) | Q6 | pass |

## Method

Every number above is computed by `src/engine/transformer.ts` and independently in Python (`validation/check_tx.py`: numpy restatements, pandapower power flows for the tap, U1-held and parallel cases, IEC 60076-8 printed examples, research/20 E4.1–E4.5 printed values). `tests/unit/tx-lab.test.ts` pins the lab values.

## Opening "but… so…" chain (D-092, docs/METHOD-but-so.md)

«جرّب» opens on «السلسلة», listed before screens 1–6, which keep their numbers, addresses (`?s=1…6`), items, keys and gates. The chain gates nothing and records no evidence; its progress is `gs.labtx.chain2` (renamed after review r1 reordered the steps, so a count saved under the old order cannot open a step early).

Goal: bring power from the MV network to LV customers, within the voltage band at every load, with the least loss, without an LV fault endangering the network. Simplest build: connect the customers straight to the MV cable.

| # | But… | So you add… | Name | Waits for |
|---|---|---|---|---|
| 1 | Customers' appliances and wiring cannot take the cable's voltage | two windings on one core, turns in the voltage ratio | turns ratio | — (predict check) |
| 2 | The same power passes on both sides, so the LV current is far higher: a cable or fuse chosen for one side is wrong for the other | the current of each side from power and voltage | rated current | screen 1 |
| 3 | At the LV terminals only the unit limits the fault, which would otherwise exceed what switchgear and windings withstand | an impedance set by the specification for each rating | impedance voltage uk | screen 1 |
| 4 | The load current in that impedance changes the customers' voltage with load and power factor | the drop from r, x and the load angle | voltage drop | screen 2 |
| 5 | The core and the windings lose power all their life | a specification maximum for each of the no-load and load losses | no-load and load losses | screen 3 |
| 6 | At the end of a long feeder the LV starts at the bottom of its band at no load and leaves it once the load adds the drop | an MV-side changer, set once for the site with the unit off | off-load tap changer | screen 4 |
| 7 | An LV earth fault needs a way back to the unit | a star on LV with a brought-out, earthed neutral | star with an earthed neutral (yn) | screen 5 |
| 8 | The LV earth-fault current needs a balancing current in the MV winding; a star there either cannot carry it (the fault current shrinks) or carries it as MV earth current (the feeder may trip) | a delta on MV, in which the balancing current circulates | vector group (Dyn) | screen 5 and «تحقّق» Q5 |
| 9 | Two units on one busbar drive a current between them, and under load a uk difference splits the load out of proportion to the ratings | same ratio, same group, similar uk | parallel operation | screen 6 and «تحقّق» Q6 |

No digit, no MCQ key text and no tap direction appear (unit test `opening-chains`, row `tx`). Review r1 (research/REVIEW-chains-sc-tx-rel-r1.md) split the vector-group step so the delta arrives with its own break (step 8); that break is Q5's and C14's key, so the step waits for screen 5 and Q5.
