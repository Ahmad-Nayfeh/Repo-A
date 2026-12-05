# Lab spec: `load` (transformer loading in summer heat and EV charging · تحميل المحوّل في حرّ الصيف وشحن السيارات الكهربائية)

Type: **concept lab, predict first**, with one procedure part (steady-state hot-spot and ageing rate) taught by worked examples with backward fading in «افهم» (research/EXPANSION item 6; research/X1 "heat + EV"). It uses the validated IEC 60076-7:2005 model in `src/engine/thermal.ts` **read-only** (outputs unchanged; the game baseline guards them). New pure helpers live in `src/engine/loading.ts`. Lab model: `src/lab/load/model.ts`; strings: `src/lab/load/strings.ts`.

The lab's transformer is the game's and the `tx` lab's SEC 500 kVA unit: 13.8/0.4 kV, ONAN, P0 0.75 kW and Pk 4.7 kW (SEC maxima, `TRAFOS`), so R = Pk/P0 = 6.267. Screen 1 links to `tx` screen 3 (losses).

**Honest note, always visible**: a teaching model, the IEC 60076-7 equations at given parameters, not a measurement of any real transformer. The limit that applies is the operating utility's own loading guide.

## 0. Source status of every value

| Value | Source | Status | Chip |
|---|---|---|---|
| Top-oil rise 45 K; hot-spot 98 °C at a 35 °C design ambient | SEC 51-SDMS-04 Rev.02 (re-read 2026-12-04, as for `tx`) | **V** | «SEC 51-SDMS-04» |
| Hot-spot gradient Δθhr = 98 − 35 − 45 = 18 K | derived from the row above | **D** | «مشتق» |
| Distribution ONAN: x 0.8, y 1.6, τo 180 min, τw 4 min, k11 1, k21 1, k22 2 | IEC 60076-7:2005 Table 5 [TH-02] | **V** | «IEC 60076-7 الجدول 5» |
| V = 2^((θh − 98)/6) for Kraft (non-upgraded) paper; upgraded paper eq. 3 for comparison | IEC 60076-7:2005 eq. 2, eq. 3 | **V** | «IEC 60076-7 المعادلة 2» |
| Limits for distribution units: 120 °C hot-spot (normal cyclic), 140 °C (gas bubble risk) | IEC 60076-7:2005 Table 4 and §7 | **V** | «IEC 60076-7 الجدول 4» |
| Kiosk: +15 K (Table 6, 500 kVA) halved on the top-oil rise = +7.5 K | IEC 60076-7:2005 Table 6, eq. 11 | **V** | «IEC 60076-7 الجدول 6» |
| Riyadh July: mean daily min 29.4 °C, mean daily max 43.4 °C (NOAA 1991–2020, Riyadh Old); monthly mean 36.9 °C (JMA 40438) | read 2026-12-04 via the Wikipedia climate table and JMA | **Vs** (secondary page quoting the primary) | «NOAA 1991–2020، الرياض، يوليو (قُرئ 2026-12-04)» |
| Daily air shape: half-cosines, minimum 05:00, maximum 15:00 | lab assumption | **A** | «افتراض» |
| Load shape: the game's `LOAD_SHAPE_SUMMER` (peak 14–15 h, KSA-22: residential peak near 3 PM), PF 0.85 | src/data/params.ts | **A** | «شكل حمل اللعبة» |
| Chargers 7.4 kW (230 V × 32 A) and 11 kW (√3 × 400 V × 16 A) | derived from the supply ratings | **D** | «مشتق» |
| 10 kWh per car per day; arrival starts spread 18:00–21:00; managed starts spread 23:00–05:00; PF 1 | lab assumptions | **A** | «افتراض» |

The paper type is **not stated** in the SEC specification we read. Its rated hot-spot of 98 °C is the IEC reference of Kraft paper, so the lab uses the Kraft formula and says so (paper note on screen 2, «للمتقدمين»).

The task brief asked for "a 24 h load profile with an evening AC peak". The data we hold (KSA-22, the game's summer shape) put the residential summer peak near 15:00, with load staying high into the evening. The lab keeps the data and does not invent an evening peak. The EV evening peak on screen 4 comes from the arrival charging. This is listed for the owner (DECISIONS D-061).

## 1. Objectives → SkillIds

| SkillId | Objective (Arabic) | Screen |
|---|---|---|
| `load.hs` | تحسب درجة النقطة الأسخن في الحالة المستقرة: الهواء + ارتفاع الزيت العلوي + فرق النقطة الأسخن، وتعرف أن الهواء يُضاف كما هو وأن الكشك يزيد ارتفاع الزيت. | 1 |
| `load.age` | تحسب معدّل التقادم النسبي V لورق الكرافت (يتضاعف كل 6 K فوق 98 °C)، وتجمع فقد العمر V × الزمن على مراحل اليوم، لا على متوسط الحرارة. | 2 |
| `load.day` | تقرأ يوم صيف في الرياض: النقطة الأسخن تتأخر عن ذروة الحمل والهواء بسبب ثابت زمن الزيت، وموجة حرّ +5 K تضرب فقد العمر في 2^(5/6). | 3 |
| `load.ev` | تحسب الحمل الظاهري بعد إضافة شواحن منزلية (جمع اتجاهي)، وتعرف أن الشحن المُدار ينقل الطاقة نفسها إلى ساعات أبرد وأقل حملًا فيقلّ التقادم. | 4 |

## 2. Misconceptions and wrong-answer models

Evidence grade as research/18: these rows are [D], taken from teaching experience in public course notes (not measured).

| # | Wrong model | Code | Value for the lab case |
|---|---|---|---|
| W-01 | The load alone sets the hot-spot, or the air adds more than one to one | C1 b/c | — |
| W-02 | Rated hot-spot is the answer whatever the air | `w2rated` | C2: 98 |
| W-03 | Leaves out the hot-spot gradient (top oil only) | `w2grad` | C2: 88.4 |
| W-04 | Adds the rated hot-spot to the air | `w2add` | C2: 141.4 |
| W-05 | Uses the IEC 20 °C reference rise instead of the SEC basis | `w2iec` | C2: 121.4 |
| W-06 | Ageing linear in degrees | C3 a, `w4lin` | C4: 2.5 |
| W-07 | Number of doublings taken as the rate | `w4ratio` | C4: 1.5 |
| W-08 | Upgraded-paper formula for Kraft | `w4up` | C4: 0.734 |
| W-09 | "Doubles every 10 degrees" | `w4ten` | C4: 1.866 |
| W-10 | Averages the temperature before ageing | `w5avg` | C5: 14.27 h |
| W-11 | Clock time, not ageing | `w5day` | C5: 24 h |
| W-12 | Peak hours only | `w5peak` | C5: 8 h |
| W-13 | Peak hot-spot at the peak hour (no thermal lag); or at midnight | C6 a/c | — |
| W-14 | Ageing scales with the load ratio, or with K² | C9 a/b | — |
| W-15 | kW added to kVA arithmetically | `w8arith` | C8: 510 |
| W-16 | Wrong charger rating | `w8slow` | C8: 464.5 (7.4 kW); 474 (7.4 kW arithmetic) |
| W-17 | "Same energy, same ageing" | C10 a | — |

## 3. Screens («جرّب»)

Predict first, as `power` and `tx` (D-050, D-055). Each screen's items appear **one after another**, because a later stem or solution can name an earlier answer. An item shows only after the previous one has had an attempt. Controls, plots and readouts open once every item of the screen has had an attempt, right or wrong (`useGate`, keys `gs.labload.open.N` and `gs.labload.done.N`). Quiz options are shuffled by `optionOrder`.

1. **Heat and load.** Load K 0–1.5 (opening 1); air 20–50 °C (opening 43.4 °C); kiosk yes/no (opening no). Plot: hot-spot against K at 25, 35 and 45 °C, with lines at 98 and 120 °C. Readouts: top oil, hot-spot, V. Notes: kiosk (Table 6), limits (120/140 °C). Link to `tx` screen 3.
2. **Insulation ageing.** Hot-spot 80–128 °C (opening 104 °C). Plot: V against θh, Kraft (the model) and thermally upgraded (comparison). Readouts: V Kraft, V upgraded, "a whole day at this temperature uses … days". Paper note.
3. **A summer day.** Peak load 0.5–1.2 (opening 0.9); air relative to the July normal −10 to +6 K; kiosk yes/no (opening yes). Plots: air, top oil and hot-spot through the day; load through the day. Readouts: highest hot-spot and its time, highest K, loss of life in days. Method note (exact exponential step each minute, two warm-up days).
4. **Home charging.** Cars 0–60 (opening 40); charger 7.4 / 11 kW; on arrival (18:00–21:00) or managed (after 23:00). The same plots with the no-EV day drawn for comparison. Readouts as screen 3 plus the difference from the day without EVs. Balanced-EV note.

| id | Screen | Type | Objective | Item | Key | Wrong map |
|---|---|---|---|---|---|---|
| C1 | 1 | (i) predict | `load.hs` | Air 10 °C hotter, same load: the steady hot-spot… | rises by about 10 °C (a) | W-01 |
| C2 | 1 | (ii) numeric | `load.hs` | K = 1, SEC basis, air 43.4 °C, outside a kiosk: hot-spot | **106.4 °C** | W-02…W-05 |
| C3 | 2 | (i) predict | `load.age` | 104 °C instead of 98 °C: Kraft paper ages… | twice as fast (b) | W-06 |
| C4 | 2 | (ii) numeric | `load.age` | θh 107 °C, Kraft: V | **2.828** | W-06…W-09 |
| C5 | 2 | (ii) numeric | `load.age` | 2 h at 110 °C + 22 h at 92 °C: loss of life | **19 h** | W-10…W-12 |
| C6 | 3 | (i) predict | `load.day` | When is the hot-spot highest on the July day? | 16:00–17:00 (b); model **16:43**, 98.90 °C | W-13 |
| C7 | 3 | (i) predict | `load.day` | Heatwave +5 K all day: the day's loss of life… | about 1.8 times (b); 2^(5/6) = **1.782** | W-06 |
| C8 | 4 | (ii) challenge | `load.ev` | 400 kVA at 0.85 + 10 × 11 kW at PF 1: new load | **496.9 kVA** | W-15, W-16 |
| C9 | 4 | (i) predict | `load.age` / `load.ev` | Steady state at 40 °C, K 0.8 → 1.0: ageing grows… | about 7 times (c); **7.11** (86.0 → 103.0 °C) | W-14 |
| C10 | 4 | (i) predict | `load.ev` | 40 × 7.4 kW moved from arrival to after 23:00: the peak hot-spot… | back close to the no-EV day (b) | W-17 |

C10 numbers (peak 0.9, kiosk): no EVs 98.90 °C at 16:43, loss of life 0.348 day; on arrival 106.44 °C at 20:11, highest K 1.035, 0.592 day; managed 99.03 °C, 0.367 day. C7: the heatwave day reaches 103.90 °C with 0.620 day (= 0.348 × 1.782).

**Item order and leak check** (e2e `load-lab.spec.ts`, "no key visible before its item has had an attempt"). No key appears before its item's first attempt in any of these places:
- intros, stems, earlier solutions, notes, readouts, plots, aria labels and `aria-valuetext`;
- both sheets, which are reachable from the first load and carry no key (the advanced sheet avoids "doubles" and avoids formulas).

The governance question ("whose guide governs?") was dropped from the quiz, because the always-visible honest note states its key. Q5 (time constants) took its place.

## 4. «افهم»

Four short paragraphs: losses heat the oil (ONAN), the steady sum, V and loss of life along the curve, the day dynamics and EV timing. Then the honest paragraph. Formulas (`load.texmap`): hs, v, l, o (Annex C top-oil step).

- **E1 (worked, all steps shown):** K 0.8 at 40 °C, SEC basis, no kiosk. R 6.267 → loss ratio 0.690 → top-oil rise 33.42 K → gradient 12.60 K → θh **86.02 °C** → V **0.251**.
- **E2 (faded, steps 2–5 blank):** K 1.2 at 30 °C. Loss ratio 1.379 → 58.21 K → 24.10 K → **112.30 °C** → V **5.22**.

## 5. «تحقّق»

| Q | Kind | Objective | Content |
|---|---|---|---|
| Q1 | seeded numeric | `load.hs` | Air 30–48 °C, kiosk or not (without a kiosk, 34.5–35.5 °C moved 2 K up: the key would be within 1 % of 98, review m-2): θh = air + 45 (+7.5) + 18. Wrong: 98, without gradient, 98 + air |
| Q2 | seeded numeric | `load.age` | θh 86–130 °C without 97–99 and 103–105 (linear or 10-degree model within 3 %, review m-2) and 107 (C4): V Kraft. Wrong: linear, upgraded, 10-degree rule |
| Q3 | seeded numeric | `load.age` | h hours at 104/110/116 °C, the rest at 80/86/92 °C (C5's case replaced): L. Wrong: averaged, 24, peak only |
| Q4 | seeded numeric | `load.ev` | 300–450 kVA at 0.85 + 5–15 chargers (C8's case replaced; redrawn while the arithmetic sum is within 2 %, tolerance 0.5 %, review m-2): |S|. Wrong: arithmetic sum |
| Q5 | MCQ | `load.day` | Load step at 18:00, one hour later: gradient nearly done, top oil keeps warming for hours (b) |
| Q6 | MCQ | `load.ev` | Why managed charging lowers ageing: charging moves to cooler, lighter hours (b; key shortened, review m-4) |

## 6. «للمتقدمين»

These paragraphs state no item's key:
- ONAN, ONAF, OF and OD, each with its own Table 5 parameters;
- the distribution ONAN parameters and the time constants τo and τw, and why k21 = 1 gives no overshoot;
- the method (Annex C solved exactly per step, checked against Annex C and Annex E, the 2018 edition not read);
- paper (the Kraft assumption; the 2018 moisture and oxygen effects not read);
- the SEC basis and the emergency table, which the model meets (VALIDATION §3b).

## 7. «في الشبكة»

The game's package substations are these SEC units. The game does not compute transformer temperature or ageing, and has no EVs; the honest note says so. Links: `#/play?v=1&s=6&d=normal` and `#/lab/tx`.

## 8. Lab-specific musts

- Every temperature says which basis applies (SEC, kiosk or not) and which air. Every V says it is for Kraft paper.
- The honest note shows on every screen. The utility's loading guide governs.
- Climate values carry their dated chips. Assumptions are marked «افتراض».
- Loss of life is always computed along the curve (V × dt), never on a mean temperature.

## 9. Limits

These are recorded in docs/LIMITS.md:
- one 500 kVA unit at the SEC loss maxima;
- IEC 60076-7:2005 only;
- Kraft paper assumed; no moisture or oxygen effects;
- balanced three-phase: single-phase chargers counted as if spread over the phases;
- the load shape, the air shape, the EV energy and the start windows are assumptions;
- no ageing of the oil, no tap changer or cooling change;
- no claim about any real transformer.

## 10. Trace table (trace gate)

| Objective | Challenges (type) | In-lab quiz | Gate |
|---|---|---|---|
| `load.hs` | C1 (i), C2 (ii), E1, E2 | Q1 | pass |
| `load.age` | C3 (i), C4 (ii), C5 (ii), C9 (i) | Q2, Q3 | pass |
| `load.day` | C6 (i), C7 (i) | Q5 | pass |
| `load.ev` | C8 (ii), C10 (i) | Q4, Q6 | pass |

## Method

Every number above is computed by `src/engine/thermal.ts` (unchanged) and `src/engine/loading.ts` at run time. `tests/unit/load-lab.test.ts` pins them. They are independently recomputed in Python by `validation/check_load.py`: an own IEC 60076-7 implementation, the printed Table 2, the Annex C and Annex E examples, the SEC emergency table, days checked by an own exact update and by forward differences at 0.1 min. That run makes 593 comparisons over 37 named cases with 0 failed.
