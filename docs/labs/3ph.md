# Lab spec: `3ph` (Three-phase · الأنظمة ثلاثية الأطوار)

Type: **concept lab, predict first** (PLAN §2 row 3). Content: research/20 §C3 (equations, E3.1–E3.3), canonical values research/27 (SYS.seq ABC, SYS.a, V.MV_IEC, PQ.unbal, TR.vector). Engine: `src/engine/threephase.ts`; cross-check `validation/check_3ph.py` (11 cases, 416 comparisons). Terms: docs/terms.md. Badge: «أساسي · FE» is **not** claimed; the sheet says "core three-phase circuit theory".

## 1. Objectives → SkillIds

| SkillId | Objective (Arabic) | Screen |
|---|---|---|
| `3ph.yd` | تربط جهد الخط بجهد الطور وتيار الخط بتيار الطور في التوصيلة النجمية (Y) والمثلثية (Δ)، وتعرف أين يأتي √3 والإزاحة 30°. | 1 |
| `3ph.neutral` | تحسب تيار التعادل لحمل نجمي غير متوازن بالجمع الطوري، وتشرح لماذا يكون صفرًا في الحمل المتوازن. | 2 |
| `3ph.power` | تحسب القدرة الكلية، وتعرف أن اختصار √3·U·I صالح للحمل المتوازن فقط، وأن القدرة اللحظية الكلية للحمل المتوازن ثابتة. | 3 |

## 2. Misconceptions and wrong-answer models

| # | Wrong model | Value for the lab case |
|---|---|---|
| W-01 | Neutral current = arithmetic sum of phase currents | 100 + 80 + 60 = **240 A** vs 34.64 A |
| W-02 | Neutral current = largest − smallest | **40 A** vs 34.64 A |
| W-03 | Neutral current is always zero in a star load | **0 A** vs 34.64 A |
| W-04 | Line current = phase current in delta | **20 A** vs 34.64 A |
| W-05 | √3 applied the wrong way (÷ instead of ×) | **11.55 A** vs 34.64 A |
| W-06 | Total power = S (no power factor) | **8000 W** vs 6400 W |
| W-07 | Power of one phase reported as total | **2133 W** vs 6400 W |
| W-08 | Balanced delta-equivalent star impedance = Z_Δ/√3 | **17.32 Ω** vs 10 Ω |
| W-09 | "Total three-phase power pulses like single-phase power" | balanced: constant |

## 3. Screens («جرّب»)

All screens start on «شبكتك»: the LV side of a 1000 kVA Dyn11 transformer, 400/230 V, ABC. A phasor diagram (LTR, counter-clockwise, never mirrored) shows the three voltages and currents; a time strip shows v, i and p over one cycle.

1. **Y and Δ.** Toggle Y/Δ; per-phase impedance 16 + j12 Ω (E3.1). Readouts: phase and line voltage, phase and line current, angle between Va and Vab (+30° ABC, −30° ACB). Predict C1, C2; numeric C3.
2. **Unbalanced star and the neutral.** Sliders Ia, Ib, Ic (0–150 A, resistive). The neutral current is drawn as the closing side of the phasor polygon. Opening values 100/80/60 A (E3.2). Predict C4; numeric C5.
3. **Power.** Balanced/unbalanced toggle, power factor 0.6–1.0. Time strip shows p_a, p_b, p_c and their sum. Predict C6; numeric C7; the √3 shortcut is greyed out when loads differ.

| id | Screen | Type | Objective | Item | Key | Wrong map |
|---|---|---|---|---|---|---|
| C1 | 1 | (i) predict | `3ph.yd` | Phase voltage 230 V in star; line voltage? | 400 V | 230 (equal), 690 (×3) |
| C2 | 1 | (i) predict | `3ph.yd` | Delta, branch current 20 A; line current? | 34.64 A | W-04, W-05, 60 A (×3) |
| C3 | 1 | (ii) numeric | `3ph.yd` | E3.1 star: line current for 16 + j12 Ω at 400 V | 11.547 A | 20 A (line voltage on Z), 34.64 A (delta) |
| C4 | 2 | (i) predict | `3ph.neutral` | Balanced 100 A each: neutral current? | 0 | 100, 300 |
| C5 | 2 | (ii) numeric | `3ph.neutral` | 100/80/60 A resistive: |In| | 34.64 A | W-01, W-02, W-03 |
| C6 | 3 | (i) predict | `3ph.power` | Balanced load: total instantaneous power over a cycle? | constant | W-09; "zero on average" |
| C7 | 3 | (ii) numeric | `3ph.power` | E3.1 star total P | 6400 W | W-06, W-07, 19 200 (delta) |
| C8 | «افهم» | (ii) numeric | `3ph.yd` | Balanced Δ 30 Ω per branch → equivalent Y | 10 Ω | W-08, 90 Ω |

## 4. «افهم» — «الفكرة» (4 paragraphs)

1. ثلاثة جهود متساوية، بين كل واحد والذي يليه 120°. في التسلسل ABC يتأخر B عن A، ويتأخر C عن B.
2. الجهد بين خطّين هو الفرق الطوري بين جهدي طورين، فطوله √3 مرة جهد الطور ويسبق جهد الطور الأول بـ 30°. في النجمة تيار الخط هو تيار الطور، وفي المثلث جهد الطور هو جهد الخط وتيار الخط √3 مرة تيار الفرع.
3. تيار التعادل هو مجموع تيارات الأطوار الثلاثة كمتّجهات. في الحمل المتوازن يُلغي بعضها بعضًا فيكون صفرًا؛ وفي الحمل غير المتوازن يبقى فرق، وهو أصغر بكثير من المجموع الحسابي.
4. القدرة الكلية مجموع قدرات الأطوار. في الحمل المتوازن تساوي √3·U·I·cosφ، والقدرة اللحظية الكلية ثابتة لا تنبض (لذلك تدور المحرّكات ثلاثية الأطوار بعزم منتظم). في الحمل غير المتوازن نجمع الأطوار واحدًا واحدًا.

Formulas: `U_{LL}=\sqrt{3}\,U_{ph}`, `I_N=I_a+I_b+I_c`, `P=\sqrt{3}\,U_{LL}\,I_L\cos\varphi`.

## 5. «تحقّق»

- **Q1 · `3ph.neutral` · numeric, seeded.** Ia, Ib, Ic ∈ 20–150 A step 10, resistive, ABC → |In|. Wrong map W-01, W-02, W-03.
- **Q2 · `3ph.power` · MCQ.** «حمل غير متوازن على 400/230 V بمعامل قدرة 1: Ia = 100 A و Ib = 80 A و Ic = 60 A. قاس فنّي تيار الطور A وحده وحسب P = √3 × 400 × 100 = 69.3 kW. ما القدرة الفعلية؟» (a) 69.3 kW; (b) **55.4 kW (230.9 × 240)**; (c) 166 kW (√3 × 400 × 240). Note: with unity PF on every phase the average-current shortcut happens to agree (√3·400·80 = 55.4 kW); the error is using one phase.
- **Q3 · `3ph.yd` · numeric, seeded.** Balanced delta, U_LL ∈ {380, 400, 13 800} V, |Z| per branch seeded → line current. Wrong map W-04, W-05.

## 6. «للمتقدمين»

1. Symmetrical components (graphical first): live bars I0, I1, I2 and the unbalance |I2|/|I1| for screen 2 (E3.2: 80 A, 11.55 A, 14.43 %). In = 3·I0.
2. Unbalance limits are for the **voltage** negative sequence: 1 % MV, 2 % LV (STD-17 PC.5.1.5). The current figure above is not that limit.
3. ACB: same |In| for resistive loads, mirrored angles; a motor turns the other way; Dyn11 shift becomes −30°.
4. Triplen harmonics (3rd, 9th …) add in the neutral instead of cancelling.
5. 13.8 kV is IEC 60038 Series II; LV 230/400 V (KSA new areas), legacy 220/380 V.

## 7. «في الشبكة»

- The game solves the 13.8 kV network as balanced per phase except during unbalanced faults (SLG, DLG, LL). An SLG fault is the strongest unbalance: seed 28 (normal), 3I₀ = 843 A. Link `#/play?v=1&s=28&d=normal`.
- Honest note: the game has no LV phase-by-phase loads; LV unbalance is lab-only.

## 8. Lab-specific musts

- The phasor diagram is LTR and counter-clockwise in both languages; ABC is the default.
- The balanced √3 shortcut is never shown as valid when loads differ.
- Instantaneous power uses the engine (`instantPower`), not a drawing.
