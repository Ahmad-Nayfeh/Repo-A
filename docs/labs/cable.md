# Lab spec: `cable` (MV cable sizing · تحجيم كابل الجهد المتوسط)

Type: **procedure lab, predict first** (research/EXPANSION row 8, place «مكتب التصميم»). Three checks on a buried 13.8 kV three-core aluminium XLPE cable, then a design task that combines them: current rating from a table × correction factors, voltage drop along a radial feeder, adiabatic short-circuit withstand. Content: research/20 §C6 (C6.1–C6.5, E6.1–E6.4), research/11 §6, research/05 §3.4, canonical values research/27 C-09/C-10, PLAN §11 (278 vs 285 A). Engine: `src/engine/cable.ts`; data: `src/data/cables.ts`; cross-check `validation/check_cable.py` (via `validation/dump_cable.ts`). Terms: docs/terms.md §B8. Badge: none claimed.

**Ampacity is given data, never computed.** research/REPORT §8 keeps IEC 60287 out of the product. The lab takes a base rating from a published table and multiplies it by **the same document's** correction factors (research/20 §C6.3, research/27 C-09); it never interpolates or extrapolates (the controls offer tabulated points only, and `factorAt` throws off the table).

## 0. Source status of every cable value

Both documents were **re-read from their public PDFs on 2026-12-04** (pdftotext).

| Value | Where | Status | Chip |
|---|---|---|---|
| Base rating in ground, 3-core Al XLPE unarmoured: 70…300 mm² → 171, 203, 232, 260, 294, 340, 384 A (basis 90 °C conductor, ground 30 °C, 0.8 m, 1.2 K·m/W) | Saudi Cable Company MV catalogue p. 155 [AS2-13] | **V** | «كتالوج الكابلات السعودية ص 155» |
| Factors: ground temperature 20–50 °C (p. 79), depth 0.8–3.0 m up to 300 mm² (p. 79), soil resistivity 0.8–2.5 K·m/W for 25–150 and 185–400 mm² (p. 80), multicore flat direct-buried grouping 2–6 cables, touching to 0.60 m (p. 81) | same, pp. 79–81 | **V** | «كتالوج الكابلات السعودية ص 79–81» |
| R AC at 90 °C (8.5/15 kV column) and X at 60 Hz, 3-core | same, pp. 151, 157 | **V** | «… ص 151 و 157» |
| Al conductor 0.0937·S kA for 1 s, 90 → 250 °C (cross-check only) | same, p. 82 | **V** | — |
| Game cable 3×300 Al: 300 A at 35 °C, 2.0 K·m/W, 1.0 m, 0.30 m spacing, daily loss-load factor 0.8 | SEC DPS 2004 Table 1.5 [KSA-02] | **V** | «SEC DPS 2004 الجدول 1.5» |
| DPS factors (depth, soil, ground 30/35/40 °C → 1.04/1/0.95) | DPS Tables 1.6–1.8 | **V** | «SEC DPS 2004 الجداول 1.6–1.8» |
| Game cable R 0.130, X 0.108 Ω/km | DPS Table 1.9 (column header misprinted; research/27 C-10) | **V** | «SEC DPS 2004 الجدول 1.9» |
| **278 A at 40 °C** (the game's `ampacity40C`) = 384 × 0.90 × 0.82 × 0.98 = 277.7 A by the SCC route; **285 A** = 300 × 0.95 by the DPS route | research/27 C-09; PLAN §11 (owner pick U13 pending) | **D** | «قيمة اللعبة الحالية (مشتقة؛ اختيار المالك معلّق)» |
| 1.5 % primary-feeder voltage-drop allocation | DPS 2004 Table 1.3 (§1.10.1); a 2004 planning guideline, current status unknown | **V** (labelled guideline) | «إرشاد تخطيط SEC DPS 2004 الجدول 1.3» |
| ±5 % supply band at every point (the binding rule) | Distribution Code June 2026 PC.5.1.3.3 [STD-17] | **V** | «كود التوزيع السعودي PC.5.1.3.3» |
| Adiabatic k: K 148, β 228 (Al), K 226, β 234.5 (Cu), XLPE 90 → 250 °C → k Al 94.48, Cu 143.1 A·√s/mm² | IEC 60949 constants via TH-11 | **D** (0.8 % above the catalogue's 0.0937) | «مشتق من ثوابت IEC 60949» |
| Screen 7.0 kA for 1 s | D3-19, borrowed datasheet value for 3×240/50 | **A** | «قيمة مستعارة من كتالوج (افتراض اللعبة)» |
| Catalogue screen 3.7 kA for 1 s = 0.148 × 25 mm² (the catalogue lists 3×300 Al as 300/25, p. 155); about half the game's 7.0 kA, said in «للمتقدمين» (review m-3) | SCC pp. 82, 155 | **D** | «مشتق من كتالوج الكابلات السعودية ص 82 و 155» |
| Relay: IEC SI, Is 400 A, TMS 0.1, breaker 0.06 s (params.ts `PROTECTION`) | game relay | **A** | «إعداد مرحّل اللعبة (افتراض)» |
| Design fault 20 kA at 13.8 kV | Distribution Code Table 12 [STD-17] | **V** | «كود التوزيع السعودي 2026» |

The cross-section drawing is generic (conductor, XLPE, copper screen, filler, sheath), drawn to no product's dimensions. No manufacturer's internal data.

## 1. Objectives → SkillIds

| SkillId | Objective (Arabic) | Screen |
|---|---|---|
| `cable.amp` | تحسب السعة المصحّحة Iz = I0 × kθ × kρ × kd × kg من جدول منشور ومعاملاته (من الوثيقة نفسها)، وتعرف أن السعة ليست رقمًا ثابتًا للكابل بل تتبع ظروف التركيب. | 1 |
| `cable.vd` | تحسب هبوط الجهد على مغذٍّ شعاعي ΔU ≈ √3·I·L·(R cosφ + X sinφ) نسبةً إلى الجهد الاسمي، وتقارنه بالتخصيص 1.5 % (إرشاد 2004) وبالحدّ الملزم ±5 %. | 2 |
| `cable.sc` | تحسب أصغر مقطع يتحمّل القصر من I²·t = k²·S² بتيار العطل من مختبر القصر وزمن الفصل من مختبر الحماية، وتعرف لماذا تُفحص الشاشة في الأعطال الأرضية. | 3 |
| `cable.size` | تختار أصغر مقطع ينجح في الفحوص الثلاثة لحمل وطول وظروف وعطل معطاة. | 4 |

## 2. Misconceptions and wrong-answer models

Evidence grade as research/18 ([A] measured, [B] reported, [C] expert opinion, [D] hypothesis).

| # | Wrong model | Code | Value for the lab case |
|---|---|---|---|
| M1 | **"Ampacity is a fixed number of the cable"** (the catalogue figure applies anywhere) [C, research/20 §C6.3 "a rating is meaningless without its reference conditions"] | W-01 | C2: 384 A |
| M2 | Reductions add instead of multiplying [D] | W-02 | C2: 384 × (1 − 0.05 − 0.18 − 0.02) = 288.0 A |
| M3 | Only one condition matters (one factor) [D] | W-03 | C2: 314.9 A (soil only), 364.8 A (ground only) |
| M4 | Base from one document, factors from another, or another document's figure [C, research/27 C-09] | W-04 | C2: 300 A (DPS) |
| M5 | Neighbouring cables do not matter (C3 option a) or share the load (b) [D] | C3 | key: falls; 234.5 A touching |
| M6 | Voltage drop follows current only, not length (C4 c), or grows with the square (C4 b) [D] | C4 | key: doubles |
| M7 | √3 left out | W-05 | C5: 1.456 % |
| M8 | Resistance only | W-06 | C5: 1.664 % |
| M9 | Line drop divided by the phase voltage | W-07 | C5: 4.367 % |
| M10 | \|Z\| instead of R cosφ + X sinφ | W-08 | C5: 2.545 % |
| M11 | "Within its rating means the voltage is fine" [C, research/20 E6.2 "voltage, not heat, limits long MV feeders"] | C6 a | key: rejected on voltage |
| M12 | Withstand set by the section alone (C7 b), or proportional to 1/t (C7 a) [D] | C7 | key: × √2 ≈ 1.41 |
| M13 | t instead of √t | W-09 | C8: 34.50 mm² |
| M14 | 1 s instead of the clearing time | W-10 | C8: 120.3 mm² |
| M15 | Copper k for aluminium | W-11 | C8: 42.55 mm² |
| M16 | One check decides: the table rating alone (150, 185), the fault alone (120 or 113.3), or "the largest is safe" (300) | W-12…W-15 | C10 |

The seeded «تحقّق» items reuse W-01…W-03 (Q1), W-05…W-07 (Q2) and W-09…W-11 (Q3).

## 3. Screens («جرّب»)

Predict first, as `tx` (D-050/D-055): each screen's items appear **one after another**; controls, plots and readouts open after every item has had one attempt. Opened screens stay open (`gs.labcable.open.N`, attempts `gs.labcable.done.N`). Intros never state an answer.

1. **Rating × factors (opening screen).** «شبكتك»: the game's 3×300 Al in Riyadh soil; the cross-section drawing. Controls: section 70…300 mm²; ground 20–50 °C (5 °C steps); soil 0.8–2.5 K·m/W and depth 0.8–3.0 m (tabulated points); cables 1–6 and spacing (touching … 0.60 m). Plot: Iz against ground temperature. Readouts: I0, each factor, product, Iz. Card «كابل اللعبة»: DPS 300 A at 35 °C; at 40 °C **278 A marked «قيمة اللعبة الحالية»** with the D chip, beside 285 A by DPS Table 1.8 (PLAN §11, owner pick pending).
2. **Voltage drop.** Cable: the game's 3×300 Al (DPS R/X) or an SCC section; I 0–400 A; L 0.5–8 km; PF 0.70–1.00 lagging. Plot: Δu against length with the 1.5 % line. Readouts: R, X, ΔU (V), Δu approximate and full phasor. Reference line: receiving end at 13.8 kV; ±5 % (Distribution Code) is the binding band, 1.5 % a 2004 planning allocation.
3. **Fault withstand.** Section; fault current 1–25 kA (opening value 11.37 kA, sc lab screen 1, 2 km); clearing time 0.05–3 s (opening 0.287 s, idmt lab). Log-log plot: k·S/√t against time, the phase fault as a dot read against the conductor curve only; for 300 mm² also the screen curve 7.0/√t (assumption) with its **own dot: the earth-fault current in the screens (0.5–15 kA, opening 1 kA) at the game relay's time for that current**, which is the earth element (SI, Is 150 A, TMS 0.1) plus the breaker: **0.422 s at 1 kA** (the game's `doTrip` uses the actual trip time; review CABLE-I3). A note says that only the earth-fault current flows in the screens and the phase-fault current is not compared with the screen curve. Readouts: k, withstand, minimum section, the game relay's time for a phase fault at this current; earth element's time and the screen withstand at that time. Links `#/lab/sc` and `#/lab/idmt` (in the C8 stem and under the readouts).
4. **Design task.** The whole screen (C10 included) waits until screens 1–3 are open, with a note saying why: its table computes Iz and Δu for any laying, so it would print C2's 293.2 A and C3's 234.5 A, and C10's solution names derating factors (review CABLE-I1). Load 0.5–8 MVA at PF 0.85; length 0.5–6 km; ground; soil; cables and spacing; design fault 5–25 kA (time from the game relay). Table: each section with Iz (✓/✗), Δu (✓/✗), fault (passes/fails) and verdict; the smallest passing section.

| id | Screen | Type | Objective | Item | Key | Wrong map |
|---|---|---|---|---|---|---|
| C1 | 1 | (i) predict | `cable.amp` | 384 A at 30 °C/1.2/0.8 m; Riyadh trench 35 °C/2.0/1.0 m: the same cable carries… | less than 384 A | 384 A, "a number of the cable" (W-01); more, deeper is cooler |
| C2 | 1 | (ii) numeric | `cable.amp` | Factors 0.95, 0.82, 0.98 given: Iz | 293.15 A (tol 1 %) | W-01…W-04 |
| C3 | 1 | (i) predict | `cable.amp` | A second identical cable touching: each may carry… | falls | unchanged, rises (shares) |
| C4 | 2 | (i) predict | `cable.vd` | Double the length, same I and PF: drop… | doubles | ×4, unchanged |
| C5 | 2 | (ii) numeric | `cable.vd` | Game cable, 300 A, 4 km, PF 0.85: Δu | 2.521 % (tol 0.5 %) | W-05…W-08 |
| C6 | 2 | (i) predict | `cable.vd` | Same, against the 1.5 % allocation | rejected on voltage although thermally fine | acceptable (M11); "matters only on LV" |
| C7 | 3 | (i) predict | `cable.sc` | Clearing time halved: largest withstood current… | rises about 1.4 × | doubles, unchanged |
| C8 | 3 | (ii) numeric | `cable.sc` | 11.37 kA cleared in 0.287 s, k 94.5: minimum section | 64.43 mm² (tol 1 %) | W-09…W-11 |
| C9 | 3 | (i) predict | `cable.sc` | Why the game checks the screen on earth faults only | earth-fault current returns through the screens | phase faults clear faster; other |
| C10 | 4 | (ii) numeric | `cable.size` | 4.5 MVA, 2.5 km, two circuits 0.60 m, 40 °C, 2.5 K·m/W, 20 kA, 1.5 %: smallest section | **240 mm²** (Iz 204.2 A ≥ 188.3 A) | 185 (W-12), 150 (W-13), 120 / 113.3 (W-14), 300 (W-15) |

Design case per section (Iz A / Δu % / withstand kA at 0.287 s): 70: 105.5/3.23/12.4; 95: 125.2/2.43/16.8; 120: 143.1/1.97/21.2; 150: 160.3/1.67/26.5; 185: 176.5/1.39/32.6; **240: 204.2/1.10/42.4**; 300: 230.6/0.94/52.9. Load 188.3 A; the fault needs 113.3 mm².

Item order check: C1's stem gives the conditions, not the factors; C2 (shown after C1) gives the factors, which reveal "less"; C3's stem does not give the grouping factor; C5's stem does not say how the drop scales with length (C4); C6's stem (after C5) does not state C5's result; C8's stem does not state how withstand scales with time (C7's key appears only after C7, in C7's solution); C9 is independent; C10 is alone on its screen, and screen 4 opens only after screens 1–3. The intro of screen 1 asks the question without hinting at the direction.

## 4. «افهم»

«الفكرة»: one paragraph per screen, each shown only once its screen is open (otherwise the note «يظهر هذا الجزء بعد أن تجيب عن أسئلة الشاشة n»), with its formulas (texmap `iz`, `du`, `dup`, `i2t`, `k`) and worked example:
- **E1 (full, screen 1):** 240 mm², 45 °C, 1.5 K·m/W, 1.25 m → 340 × 0.85 × 0.92 × 0.96 = **255.2 A**.
- **E2 (faded, screen 2):** 185 mm², 200 A, 2 km, PF 0.9 → sinφ 0.4359; R cosφ + X sinφ = 0.2360 Ω/km; ΔU 163.5 V; **1.185 %**.
- **E3 (faded last step, screen 3):** 15 kA, 0.5 s → S = 112.3 mm² → next section **120 mm²**.

## 5. «تحقّق»

Each item waits for its screen (a hint, option or solution can name a «جرّب» key):
- **Q1 · `cable.amp` · numeric, seeded** (screen 1). Section × ground {25, 35, 40, 45, 50} °C × soil {1.0, 1.5, 2.0, 2.5} × depth {0.8, 1.0, 1.5, 2.0} → Iz; C2's combination and the game's 40 °C case are excluded. Wrong map W-01, W-02, W-03.
- **Q2 · `cable.vd` · numeric, seeded** (screen 2). Section × I {100…300 step 20} × L {1…6 step 0.5} × PF {0.80, 0.85, 0.90, 0.95} → Δu %; E2 excluded. Wrong map W-05, W-06, W-07.
- **Q3 · `cable.sc` · numeric, seeded** (screen 3). I {8…20 step 2} kA × t {0.2, 0.3, 0.4, 0.6, 0.8, 1.0} s → minimum section. Wrong map W-09, W-10, W-11.
- **Q4 · `cable.size` · MCQ** (screens 1–3). Passes rating and fault, fails the drop: which change fixes it? (a) faster protection; (b) **a larger section or a shorter feeder**; (c) burying deeper.
- **Q5 · `cable.sc` · MCQ** (screen 3). Fails the I²t check only: fix without changing the cable? (a) **faster clearing**; (b) less load; (c) more spacing.

## 6. «للمتقدمين»

Gated per screen (1: hot, two, cyc; 2: vd; 3: sc):
1. **Why the cable runs hotter in a Saudi summer:** soil at cable depth warms and dries, its resistivity rises; summer failures in Riyadh and SEC's cement-stabilised sand bedding; DPS assumes dry soil inside the 50 °C isotherm. Catalogue: 1.2 → 2.5 K·m/W is × 0.74, 30 → 45 °C is × 0.85.
2. Two documents, two numbers (293 A vs 300 A) and why the base and the factors must come from one document.
3. **Cyclic rating** is mentioned only: DPS uses a daily loss-load factor 0.8, the catalogue is continuous; IEC 60853 and IEC 60287 are outside the lab.
4. The DPS kVA form of the drop formula; approximate vs full phasor.
5. Backup time or 1-s equipment rating in design; screen rating 0.148 × area (catalogue p. 82): the catalogue's 300/25 cable gives 3.7 kA for 1 s, about half the game's borrowed 7.0 kA (still passes at the NER's ~1 kA); IEC 60949 non-adiabatic factor not used.

## 7. «في الشبكة»

- All game cables are 3×300 Al with DPS R/X (always shown). After screen 1: 300 A at 35 °C and **278 A at 40 °C (the game's current value, marked; 285 A is the alternative)**.
- «دقائق فوق سعة الكابل» in the shift results counts minutes above that rating (backfeed through the open point).
- The game checks the conductor and the screen during faults (screen 3). Link `#/play?v=1&s=6&d=normal`.
- The overload «لماذا؟» link from the results screen opens screen 1 with a «من مناوبتك» card (cable, highest current above rating, minutes, ground temperature; the game's rating once screen 1 is open) and a way back to the same result (D-081).

## 8. Lab-specific musts

- Every ampere figure shows its basis and source chip; the base and the factors always come from one document.
- No interpolation or extrapolation; only the tabulated points are offered.
- The 1.5 % allocation is labelled a 2004 planning guideline; the ±5 % band is the binding rule.
- 278 A is labelled the game's current value with owner pick pending; 285 A shown beside it.
- The screen rating is labelled an assumption (borrowed value).

## 9. Limits

Given tables, not IEC 60287; continuous rating for one or several identical, equally loaded, flat-formation direct-buried 3-core cables; factors multiplied as the catalogue says; tabulated points only; R at 90 °C at any load; voltage drop with all the load at the feeder end, receiving end at nominal; adiabatic heating from 90 °C (non-adiabatic factor ignored); the clearing time from the game relay at the given current; the screen rating scaled by I²t only; the game is not changed. Recorded in docs/LIMITS.md.

## 10. Trace table (trace gate)

| Objective | Challenges (type) | In-lab quiz | Gate |
|---|---|---|---|
| `cable.amp` | C1 (i), C2 (ii), C3 (i), E1 | Q1 | pass |
| `cable.vd` | C4 (i), C5 (ii), C6 (i), E2 | Q2 | pass |
| `cable.sc` | C7 (i), C8 (ii), C9 (i), E3 | Q3, Q5 | pass |
| `cable.size` | C10 (ii) | Q4 | pass |

## Method

Every number above is computed by `src/engine/cable.ts` and independently in Python (`validation/check_cable.py`: the tables typed again from the PDFs and compared value by value, numpy/cmath restatements, the SCC p. 82 figure, research/20 E6.1/E6.2 printed values, the DPS 285 A route). `tests/unit/cable-lab.test.ts` pins the lab values.

## Opening "but… so…" chain (D-088, docs/METHOD-but-so.md)

«جرّب» opens on «السلسلة», listed before screens 1–4. The screens keep their numbers, addresses (`?s=1…4`), items, keys and gates. A «لماذا؟» shift case or a payload opens screen 1 as before. The chain gates nothing and records no evidence; its progress is `gs.labcable.chain`.

Goal: carry the load to distant customers without overheating, voltage sag or fault damage. Simplest build: the smallest section.

| # | But… | So you add… | Name | Waits for |
|---|---|---|---|---|
| 1 | The small section runs above its insulation limit | the section by its catalogue current | current rating | — (predict check) |
| 2 | The catalogue figure holds only in its reference trench | correction factors from the same catalogue | corrected rating Iz | screen 1 |
| 3 | A loaded neighbour heats the soil | grouping factor, eased by spacing | grouping factor | screen 1 |
| 4 | On a long feeder the voltage falls below the allocation while the cable stays cool | voltage-drop check | allowed voltage drop | screen 2 |
| 5 | Fault current heats faster than heat leaves | I²t check with the real clearing time | short-circuit withstand | screen 3 |
| 6 | Earth-fault current returns in the thin metal screen | screen check | screen withstand | screen 3 |
| 7 | Each check gives its own minimum | smallest standard section passing all | choosing the section | screen 4 |

**No key leaks.** Steps 2–7 state the answers of C1–C10 in words, so each waits for the screen whose items predict it (`needs`): the screen's items are the prediction. The chain has no digit and no MCQ key text. Tests: tests/unit/opening-chains.test.ts and tests/e2e/opening-chains.spec.ts (row `cable`). cable-lab.spec opens `?s=1`; the layout routes add `/lab/cable`.
