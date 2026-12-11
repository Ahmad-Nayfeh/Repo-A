# Lab spec: `idmt` (IDMT & grading · الحماية الزمنية العكسية والتنسيق)

Status: **draft 1 (2026-12-04), Pedagogy team.** Follows PLAN §3.2 items 1–13 and §3.3. Reviewed before any UI code (D-037).
Type: **procedure lab** → opens with a worked example and backward fading, not predict-and-fail (PLAN §3.1, research/25).
Terms: `docs/terms.md` (every Arabic term below is a row there; quantities use Western digits and Latin units, R1–R2).
Every number in this file was computed by the engine on this branch (`src/engine/protection.ts`, `coordination.ts`, `shortcircuit.ts`, `fuse.ts`), not typed by hand. "Method" at the end says how.

Fixed game values used throughout («شبكتك», `src/data/params.ts`):
- feeder relay at the grid station: phase **SI, Is 400 A, TMS 0.1**; earth **SI, Is 150 A, TMS 0.1**; breaker opening **0.06 s**;
- source S″k 450 MVA, R/X 0.07, NER 1000 A; cable 3×300 Al;
- transformers 500 / 1000 / 1500 kVA Dyn11 (In,T at 13.8 kV = 20.92 / 41.84 / 62.76 A).

---

## 1. Objectives → SkillIds

After this lab you can:

| SkillId | Objective (Arabic, as shown) | Objective (English) | research/28 §4.4 transfer IDs it carries |
|---|---|---|---|
| `idmt.read` | تقرأ زمن التشغيل من منحنى الزمن–التيار، وتعرف أين لا يُضمن أن يبدأ المرحّل (تحت 1.1·Is). | Read an operating time off a time–current curve, and know where the relay is not guaranteed to start (below 1.1·Is). | — |
| `idmt.time` | تحسب زمن تشغيل مرحّل IDMT من Is و TMS ونوع المنحنى والتيار، مع سقف 20·Is، ثم زمن إزالة العطل. | Compute an IDMT operating time from Is, TMS, curve and current, with the 20·Is cap, and then the fault clearing time. | — |
| `idmt.settings` | تفرّق بين أثر Is وأثر TMS، وتختار Is فوق الحمل و TMS يتحمّل تيار الاندفاع. | Tell the effect of Is from the effect of TMS, and choose Is above load and a TMS that rides through inrush. | `idmt.pickup`, `idmt.tms` (merged: research/28 split them; one skill is enough for 3–5 objectives) |
| `idmt.cti` | تضبط مرحّلين متتاليين بهامش تنسيق عند أقصى تيار عطل مارّ. | Grade two relays in series to a margin at the maximum through-fault current. | `idmt.cti` |
| `idmt.curve` | تشرح لماذا قد يفشل التنسيق عند تيار متوسط إذا اختلف شكل المنحنيين، وتفحص المدى كله. | Explain why grading can fail at a mid current when the curve shapes differ, and check the whole range. | `idmt.curve` |

`idmt.highset` (research/28 §4.4) is **not** a core objective here; it lives in «للمتقدمين» (§10) and keeps its transfer path from SLD cases c9/c10.

## 2. Misconceptions and wrong-answer models

Codes: research/25 N-codes, research/18 M-codes, REVIEW-plan-teacher #9 seeds (RT-n). Evidence: [A] study with data; [B] course notes / multiple practitioner sources; [C] single expert source or the teacher review; [D] our hypothesis.
Every computed value below is the engine's answer to the wrong method, so the quiz can recognise it (wrong-answer map).

| # | Wrong model | Code | Evidence | Computed wrong answer (vs correct) |
|---|---|---|---|---|
| W-01 | **TMS read as seconds** ("TMS 0.1 means it trips in 0.1 s") or "higher TMS = faster". | M10, RT-2 | [C] (M10: LRN-15 [S]; teacher review) | Fixture: answers 0.1 s or 0.16 s (with breaker) vs **0.287 s**. Doubling TMS: learner predicts faster; engine 0.297 → **0.594 s** at 4000 A. |
| W-02 | **Is and TMS confused** (raising Is thought to act like raising TMS, i.e. scale all times). | M10, RT-3 | [C] | SI 400/0.1 at 4000 A: 0.297 s. Is → 800: learner predicts 0.594 (×2); engine **0.428 s** (M 10 → 5). |
| W-03 | **20·Is cap ignored** (the equation used past M = 20). | RT-7 | [C] | Fixture 11 369 A, M 28.42: uncapped 0.202 s (0.262 s with breaker) vs **0.227 s (0.287 s)**. In grading at 2 km: cap ignored on both relays → TMS_F 0.275, true margin **0.283 s → fails**; ignored on T only → 0.250, true margin 0.227 → fails. |
| W-04 | **Margin checked at the relay's own current** (e.g. at the downstream relay's setting, or at the game's c = 1.0 current) **instead of the maximum through-fault**. | RT-1 | [C] | RMU at 5 km: graded at 6 764 A (game call) → TMS_F 0.275; margin at the true maximum 7 709 A = **0.291 s → fails** (needs 0.300). |
| W-05 | **Breaker time added on top of the CTI** when the CTI value already includes it. | RT-5 | [C] | 2 km pair: TMS_F 0.3088 → step **0.325** instead of 0.300. Safe, not minimal; counted as "over-graded", not wrong, in challenge C5. The opposite error (breaker left out of a CTI that excludes it) is listed in the margin sheet. |
| W-06 | **Margin checked at the maximum only, when curve shapes differ** ("passes at max = passes everywhere"). | N8, RT-1 | [B] (N8: research/25, protection becomes prescriptive) | T EI 120 A TMS 1.5 under F SI 400 A TMS 0.3 at 2 km: margin at 12 189 A **0.380 s (passes)**; sweep worst at **642 A, 0.073 s (fails)**. |
| W-07 | **SI constants used for a VI (or EI) curve.** | RT-6 | [C] | VI with k 13.5, α 0.02: **28.6 s**; with k 0.14, α 1: **0.00156 s**; correct VI 0.150 s at M 10, TMS 0.1. |
| W-08 | **M from the primary current when Is is a secondary setting** (CT ratio ignored). | RT-4 | [C] | CT 400/1, Is 1.0 A secondary, fault 4 000 A primary: M = 4000 (capped 20) → **0.227 s** vs **0.297 s** (M 10). |
| W-09 | **"The relay starts at exactly Is"** (time read in the band Is…1.1·Is as a guaranteed trip). | — | [D] | At 420 A (1.05·Is) the equation gives 14.3 s; IEC 60255-151 guarantees start only from 1.1·Is (constants `PR.start`). Correct answer is categorical: "not guaranteed". |
| W-10 | **"The phase element clears every fault"** (an SLG with NER is expected to trip on the phase element). | M-D3 link, RT-8 | [D] | SLG at 2 km: 3I₀ = 855 A. Earth element SI 150/0.1 → **0.395 s** (0.455 s with breaker); phase element would need 0.914 s. |

## 3. Opening move: worked example with backward fading

Rule (research/25 §3, procedure labs): show one full example, then the same procedure on new numbers with the **last** step blank, then the last two, then the learner does it alone. Each blank is a numeric entry checked with the slip rule (§6). Each instance is a 3PH fault on «شبكتك» at a different RMU distance, so the curve point moves along the flat cap region and into the curved region.

Steps (formula ids for the kit's step list):
- S1 `IDMT.M`: M = I/Is
- S2 `IDMT.cap`: if M > 20, use M = 20 (vendor convention)
- S3 `IDMT.den`: M^α − 1
- S4 `IDMT.t`: t = TMS·k/(M^α − 1)
- S5 `IDMT.clear`: t_clear = t + t_CB

| Instance | Fault | I (engine, game call) | S1 M | S2 | S3 | S4 t (s) | S5 t_clear (s) | Learner fills |
|---|---|---|---|---|---|---|---|---|
| E1 (full) | 3PH at 2 km | 11 369 A | 28.42 | → 20 | 0.06175 | 0.2267 | **0.287** | nothing (each step revealed on tap) |
| E2 | 3PH at 4 km | 7 844 A | 19.61 | not capped | 0.06133 | 0.2283 | 0.288 | S5 |
| E3 | 3PH at 5 km | 6 764 A | 16.91 | not capped | 0.05819 | 0.2406 | 0.301 | S4, S5 |
| E4 (alone) | 3PH at 7 km | 5 287 A | 13.22 | not capped | 0.05299 | 0.2642 | 0.324 | S1–S5 |

What the learner should notice (one line under E4): from 2 km to 7 km the current falls by more than half, but the clearing time only moves from 0.287 to 0.324 s, because the SI curve is flat at high M; and at 2 km the cap is what sets the time.

Failure handling: a wrong S2 on E2 (learner caps at 20 when M = 19.61) shows «M أقل من 20: لا يُطبَّق السقف». Two wrong entries on one instance reveal that step and continue (no dead end).

## 4. Worked example on «شبكتك»

### 4A. The research/28 §4.2 fixture (confirmed)

3PH bolted fault at the RMU 2 km from the grid station, game call (c = 1.0, operating-temperature R):

1. Impedance to the fault: Z = 0.2896 + j0.6382 Ω, |Z| = 0.7008 Ω (source 0.4232 Ω + cable 2 km).
2. I″k3 = c·U/(√3·|Z|) = 13 800/(√3 × 0.7008) = **11 369 A** (11.4 kA).
3. M = 11 369/400 = 28.42 → **capped at 20**.
4. t = 0.1 × 0.14/(20^0.02 − 1) = 0.014/0.06175 = **0.2267 s**.
5. t_clear = 0.2267 + 0.06 = **0.287 s** (PLAN "≈ 0.29 s": confirmed).

Without the cap: 0.2022 s (0.262 s). That 25 ms is the point of challenge C5.

### 4B. Two-relay grading on «شبكتك» (used in «افهم» and in C5/C6)

The game has relays only at the grid station (G14 caveat, §7). The lab adds one relay **T** on the RMU tee-off circuit breaker feeding the 1500 kVA transformer, below the existing feeder relay **F**, so the learner grades on numbers they know.

T settings (worked in C4, all from the grading-mode rules `grading.ts` [A]):
- In,T = 1 500/(√3 × 13.8) = 62.76 A → Is ≥ 1.5·In = 94.1 A → **Is 120 A**.
- Inrush 12·In = 753 A for 0.1 s: T at 753 A = 0.561 s > 0.1 s → passes.
- LV-terminal 3PH fault seen at 13.8 kV = 1 039.6 A (engine, through Dyn11): T = 0.476 s ≥ 0.4 s (LV discrimination window) → passes. TMS 0.125 gives 0.397 s → fails. So **SI 120 A, TMS 0.15**.

Grading F above T at the RMU 2 km away:
1. Maximum through-fault at T: IEC max case (c = 1.1, R at 20 °C) = **12 189 A** (the game's 11 369 A is not the maximum; W-04).
2. T at 12 189 A: M_T = 101.6 → capped 20 → t_T = **0.340 s**.
3. Required t_F ≥ 0.340 + 0.30 (CTI, includes breaker, overtravel and safety) = **0.640 s**.
4. F: M_F = 12 189/400 = 30.47 → capped 20 → per unit TMS: 0.14/(20^0.02 − 1) = 2.267 s.
5. TMS_F ≥ 0.640/2.267 = 0.2823 → next step of 0.025 → **TMS_F = 0.300**.
6. Check across the range (marginSweep, 80 points from 440 A to 12 189 A): **ok**, worst margin **0.340 s at 8 005 A** (where F enters the cap).

Margin along the range (F TMS 0.3): 500 A 8.66 s · 800 A 2.47 s · 1 500 A 1.16 s · 3 000 A 0.681 s · 6 000 A 0.415 s · ≥ 8 000 A 0.340 s. Same-shape curves: the margin shrinks toward the high-current end only.

Fading in «افهم»: steps 1–3 shown, 4–6 blank on the first view; a «أرني الحل» button reveals one step at a time.

## 5. Challenges

Evidence rule: (i) and (ii) write skill evidence on first-attempt success (slip rule §6); (iii) writes none.

| id | Type | Objective | Setup | Learner action | Predicate (engine) | Feedback / reveal |
|---|---|---|---|---|---|---|
| C1 | (i) predict-then-set | `idmt.read` | SI 400 A, TMS 0.1 on the plot; cursor hidden. | Commit t at 2 000 A, then drag the cursor. | `abs(pred − elementTime(SI400/0.1, 2000))/0.428 ≤ 0.10` | Engine 0.428 s. If pred ≈ 0.297 → "you read at 4 000 A (M 10)". |
| C2 | (i) categorical | `idmt.read` | Same relay; **1.1·Is band shaded** (400–440 A) with label «بدء التشغيل غير مضمون». | At 420 A choose: (a) trips in about 14 s; (b) start not guaranteed; (c) never trips. | answer = b | The equation gives 14.3 s, but the standard guarantees start only from 1.1·Is = 440 A (7.34 s). Below that, the device may or may not start. |
| C3 | (i) predict-then-set | `idmt.time` | «شبكتك», 3PH at 2 km (the fixture), the relay card shows SI 400 A, TMS **0.15** (changed in round 4, D-048: E1 already shows the TMS 0.1 answer), breaker 0.06 s. | Commit the fault clearing time, then run the fault. | `abs(pred − 0.400) ≤ 0.015` | Wrong map: 0.262 → W-03 (cap); 0.227 → breaker forgotten; 0.1 or 0.16 → W-01. |
| C4 | (ii) set-by-entry, attempts counted | `idmt.settings` | Tee-off relay T for 1500 kVA; SI fixed. Is in 10 A steps, TMS in 0.025 steps. Three rule lamps: load, inrush, LV window. | Set Is and TMS so all three lamps pass. | `Is ≥ 1.5·62.76` ∧ `elementTime(T, 753.1) > 0.1` ∧ `elementTime(T, 1039.6) ≥ 0.4` | After success: "one minimal set is Is 120 A, TMS 0.15 (0.476 s at 1 040 A)". Other passing sets (Is 100/0.15, 130/0.125) are accepted. After 3 failures: offer §4B "T settings". |
| C5 | (ii) set-by-entry | `idmt.cti` | **The 20·Is cap changes the answer.** T = SI 120/0.15 (from C4) at the RMU 2 km away; F = SI 400 A, TMS free (0.05–1, step 0.025). Max through-fault 12 189 A shown. | Set TMS_F. | `marginSweep(T, F, 12189.2, {ctiS: 0.3}).ok` | Optimum **0.300**. 0.275 fails (worst 0.283 s at 8 005 A): that is the answer if the cap is ignored on both relays (W-03). 0.325 passes but is reported "over-graded by one step" (W-05). After 3 failures: §4B. |
| C6 | (ii) set-by-entry | `idmt.cti` | Same pair, RMU at 5 km. The screen shows **two** currents: "fault in the game today" 6 764 A and "maximum through-fault" 7 709 A. | Set TMS_F. | `marginSweep(T, F, 7709.4, {ctiS: 0.3}).ok` | Optimum **0.300**. 0.275 (graded at 6 764 A) fails with 0.291 s at 7 709 A (W-04). Here M_F = 19.3: the cap is not active, which is why 2 km and 5 km give the same TMS for different reasons. |
| C7 | (i) predict, then (ii) fix | `idmt.curve` | **Sweep counter-example.** T = **EI** 120 A, TMS 1.5 (fuse-like) under F = SI 400 A, TMS 0.3. Margin at 12 189 A shown: 0.380 s. | (a) Commit: "is grading OK at every current?" yes/no. (b) Then set TMS_F until the sweep passes. | (a) answer = no. (b) `marginSweep(T, F, 12189.2, {ctiS: 0.3}).ok` | Sweep worst **0.073 s at 642 A** (tT 4.339, tF 4.412). Mark 618 A on the axis: the MV-side current of an LV earth fault behind the 1500 kVA (§7 G15 note). Fix: TMS_F **0.325** (worst 0.409 s at 699 A). Engine test vector `tests/unit/coordination.test.ts` (EI 100/1.0 under SI 300/0.15 to 2 000 A: ok at max 0.343 s, worst −1.707 s at 414 A) is the textbook version shown in «للمتقدمين». |
| C8 | (iii) open | — | Curve family viewer: SI/VI/EI/LTI at the same Is and TMS; IEEE MI/VI/EI on a toggle labelled «IEEE: مضاعف TD». | Explore. | none | Note under the IEEE toggle: «TD هو مضاعف الزمن في IEEE C37.112؛ تختلف أقراص الأجهزة بين المصنّعين». |
| C9 | (iii) open | — | Fuse sheet (bottom sheet, «للمتقدمين»): MV back-up illustrative and LV gG gates (§10). | Explore. | none | — |

## 6. Quiz templates

Rules for every item (PLAN §3.2 item 6, research/25 §5.3):
- values seeded per learner (`seed = hash(learner, item, attempt)`), realistic ranges below;
- tolerance 3 % on numeric answers unless stated;
- **full worked solution after every answer**, right or wrong (the same step list as §3);
- slip rule: a numeric answer within 3 % of a value that differs from the correct one only by rounding of an intermediate is accepted; a second wrong attempt reveals the solution;
- Proficient = 3 correct in a row across lab and practice items of that skill;
- each item has a one-tap English stem.

### 6.1 In-lab «تحقّق» (3 items)

**Q1 · `idmt.time` · numeric.**
- Stem (ar): «مرحّل IDMT بمنحنى {curve}، تيار الضبط {Is} A و TMS = {tms}. مرّ به تيار عطل {I} A. ما زمن تشغيل المرحّل بالثواني؟»
- English stem: "An IDMT relay, curve {curve}, setting {Is} A, TMS {tms}, sees {I} A. Operating time in seconds?"
- Ranges: curve ∈ {SI, VI, EI}; Is ∈ 100–600 A step 50; TMS ∈ 0.05–0.5 step 0.025; I chosen so M ∈ [2, 30] (a third of seeds above 20, so the cap matters).
- Answer: `elementTime({curve, pickupA: Is, tms}, I)`.
- Wrong-answer map: uncapped (W-03); SI constants for VI/EI (W-07); t = TMS (W-01); t + 0.06 (clearing instead of operating: "you added the breaker; the question asks for the relay").
- Example instance: VI, Is 300 A, TMS 0.15, I 3 000 A → **0.225 s** (SI would give 0.446, EI 0.121).

**Q2 · `idmt.cti` · numeric.**
- Stem: «المرحّل الأدنى يعمل في {tD} s عند أقصى تيار عطل مارّ {Imax} A. المرحّل الأعلى SI بتيار ضبط {IsF} A. ما أصغر TMS (بخطوة 0.025) يحقق هامش تنسيق 0.3 s عند هذا التيار؟»
- English stem: "Downstream relay operates in {tD} s at the maximum through-fault {Imax} A. Upstream relay: SI, setting {IsF} A. Smallest TMS (0.025 steps) for a 0.3 s margin at that current?"
- Ranges: tD 0.1–0.5 s; IsF 300–600 A; Imax 4–16 kA (half the seeds with M_F > 20).
- Answer: ceil((tD + 0.3)/f(min(Imax/IsF, 20)) / 0.025)·0.025.
- Wrong map: uncapped f (W-03); tD + 0.3 + 0.06 (W-05, accepted as "safe, one step high" with a note, not as correct); no rounding up (answer below the step).
- Example instance: §4B → **0.300**.

**Q3 · `idmt.curve` · MCQ (misconception distractors).**
- Stem: «مرحّل EI تحت مرحّل SI. الهامش بينهما 0.38 s عند أقصى تيار عطل. ماذا تستنتج؟»
- English stem: "An EI relay is graded under an SI relay. The margin at maximum fault current is 0.38 s. What follows?"
- (a) التنسيق سليم عند كل التيارات. → W-06
- (b) **يجب فحص الهامش على مدى التيارات؛ قد يقلّ عند تيار متوسط.** (correct)
- (c) يكفي الفحص عند تيار الضبط للمرحّل الأدنى. → W-04
- (d) منحنى EI أسرع دائمًا من SI، فلا خطر. → "EI is faster at high M but much slower near Is; see the sweep."
- Solution: the C7 numbers (0.380 s at 12 189 A, 0.073 s at 642 A).

### 6.2 Practice templates (`#/practice`)

| id | Skill | Form | Template | Answer / wrong map |
|---|---|---|---|---|
| P1 | `idmt.read` | MCQ | «عند {k}·Is (k ∈ {1.02, 1.05, 1.08}) هل يُضمن بدء تشغيل المرحّل؟» English: "At {k}×Is, is relay start guaranteed?" | Not guaranteed (W-09). |
| P2 | `idmt.read` | numeric | Read t at a marked current on a plotted curve (cursor shows I only). | Engine value ±10 %. |
| P3 | `idmt.time` | numeric | CT ratio {n}/1, Is {x} A secondary, primary fault {I} A → t. Example: 400/1, 1.0 A, 4 000 A, SI, TMS 0.1 → **0.297 s**. | W-08 gives 0.227 s. |
| P4 | `idmt.settings` | MCQ | «ضاعفنا تيار الضبط Is (والتيار ثابت عند 10·Is الأصلي). ماذا يحدث للزمن؟» English: "Is is doubled; current stays at 10× the old Is. Time?" Options: doubles / rises but less than double (**correct**: 0.297 → 0.428 s) / halves / unchanged. | doubles → W-02; halves → W-01 reversed. |
| P5 | `idmt.settings` | numeric | TMS needed for a target time t* at M (SI). Example: 0.5 s at M 5 → **0.1168** (exact, no step). | Uses M^α wrong → flagged. |
| P6 | `idmt.settings` | MCQ | «عطل أرضي (طور–أرض) على المغذّي، التيار المتبقي 855 A. أي عنصر يفصل أولًا؟» English: "Earth fault, residual 855 A. Which element trips first?" (a) phase SI 400/0.1; (b) **earth SI 150/0.1 (0.395 s)**; (c) both together; (d) neither (below 1 kA). | (a) → W-10; (d) → "1 kA is the NER limit, not a threshold". |
| P7 | `idmt.cti` | numeric | Q2 with a different curve on F (VI). | as Q2. |
| P8 | `idmt.curve` | MCQ | Same-shape pair vs mixed pair: "where is the margin smallest?" (same shape: at the high-current end; mixed: possibly mid-range). | W-06. |

MCQ count with misconception distractors and an English stem: Q3, P1, P4, P6, P8 (≥ 2 required).

## 7. «في الشبكة» (game situations by research/28 §1.1 ID)

Links use the free-play replay route `#/play?v=<ENGINE_VERSION>&s=<seed>&d=<difficulty>` (seeds checked on this branch; first relay record).

| G-id | Situation | Seed(s) | What the bottom sheet shows | Skill |
|---|---|---|---|---|
| G1 | Feeder breaker trips at the grid station on a 3PH fault. | normal **s6** (3PH, 2.08 km, 10 981 A, M 27.5 capped, **287 ms**: closest to the fixture); normal **s3** (4.44 km, 7 092 A, M 17.7, 297 ms); hard **s21** (4.86 km, M 14.2, 317 ms) | "settings SI 400 A TMS 0.1 → predicted t; measured t" | `idmt.time` |
| G5 | Phase vs earth element. | normal **s28** (SLG, 2.10 km, earth element, 3I₀ 843 A, 458 ms); **s19** (SLG, 1.34 km, 902 A, 443 ms); **s4** (DLG, phase element, 8 759 A, 3I₀ 400 A, 287 ms) | Two-element card: which element reached its time first, and why the SLG is slow (NER keeps 3I₀ under 1 kA). | `idmt.settings` |
| G6 | Breaker trips again on a trial close. | any G1 seed with a reclose action | Relay reset is instantaneous in the engine (IEC, "engine and relay-setting choice"), so the time restarts from zero. | `idmt.time` |
| G9 / G18 | Overload or cold-load trip on load current through the NOP. | (scenario dependent; seeds not searched in this round: **to find**, see report) | Is 400 A vs load current; t at 1.1–1.5·Is is minutes to seconds. | `idmt.read` |
| G14 | Grading mode (`#/grading`). | **seed 42** (S″k 400 MVA, 2.1 km, 1 500 kVA, tee max 11 092 A, LV max 1 044 A; reference T EI 189/0.15, F SI 330/0.15) | Link straight into the job with the lab's T/F explanation. | `idmt.cti`, `idmt.curve` |
| G15 | SLD cases c9/c10 (high-set below inrush / below LV fault). | — | «للمتقدمين» only (`idmt.highset`). | — |

Caveat shown on the sheet for G14: the grading mode uses its own scenario (random S″k 250–500 MVA, transformer referred as an equivalent cable, no KT); its LV-fault current is about 1.2 % above the IEC value the `sc` lab shows (1 052.5 A vs 1 039.6 A for 1500 kVA at 2 km). The text says «قيمة تقريبية في وضع التنسيق».

Note for G1 text: the game relay TMS 0.1 is lower than the 0.300 the lab finds for F. Reason shown: «في اللعبة لا يوجد مرحّل تحت مرحّل المغذّي (التفرّعات بمفاتيح ومصاهر)، فلا حاجة لهامش فوقه. لو أُضيف مرحّل على التفرّع لاحتاج المغذّي TMS أكبر.»

## 8. Links

- **«لماذا؟» kinds** (`src/why/payload.ts`): `trip` and `tripAgain` (game), `gradingCheck` (grading mode). The lab opens with the player's relay, current and observed time pre-loaded (G1 payload).
- **Codex idea card**: `cti` (gains the idea card: "why 0.3 s, what it contains"); `relay` links to the lab's first screen.
- **Game addition** (research/28 §1.3, on Proficient in `idmt.time` + `idmt.cti`):
  - evidence panel trip record gains «الإعداد: SI 400 A، TMS 0.1 → المتوقع 0.29 s؛ المقيس 0.29 s» (needs `RelayRecord.tOpS` and settings, research/28 G1 "missing");
  - the grading job is recommended in the inbox before `op1`;
  - SLD cases c9/c10 move up;
  - debrief transfer item "which breaker trips first?".
- **Transfer items** (game evidence, research/28 §4.4): grading passed → `idmt.cti` and `idmt.settings`; debrief "which breaker trips first?" → `idmt.curve`; SLD c9/c10 → `idmt.highset` (advanced).

## 9. Exam badge

**«تطبيقي · فوق FE»** (practice · beyond FE). Never an FE badge. The tap sheet says: "Not named in the NCEES FE Electrical and Computer specification (July 2020) [V] or the ETEC EE standards [V]. The lab follows IEC 60255-151 (curves) as a practice skill." research/28 §4.3 had «تطبيقي · IEC 60255-151»; the standard name moves to the sheet (owner question).

## 10. Formulas and «للمتقدمين»

Formulas that end «افهم» (TeX; existing `idmt.texmap` keys `law`, `live`, `margin`):

```tex
t = \mathrm{TMS}\cdot\frac{k}{M^{\alpha}-1},\qquad M=\frac{I}{I_s}\ \ (M\le 20)
```

```tex
t_{\mathrm{up}}\!\left(I_{\max}\right) - t_{\mathrm{down}}\!\left(I_{\max}\right) \ge \mathrm{CTI}=0.3\ \mathrm{s}\quad(\text{CTI includes } t_{\mathrm{CB}})
```

Constants table beside the first formula: SI k 0.14, α 0.02 · VI 13.5, 1 · EI 80, 2 · LTI 120, 1.

**Kit conflict to resolve before build:** `src/lab/idmt/idmt.texmap` `margin` is `Δt = t_up − (t_down + t_CB) ≥ CTI`, which adds the breaker on top. With `PR.CTI` = 0.30 s (which already includes the breaker) and `marginSweep`'s default `breakerS: 0`, that is W-05. Either the texmap drops `t_CB` (this spec) or CTI becomes ≈ 0.22 s. Not edited here (kit files belong to another team).

«للمتقدمين» (bottom sheet):
1. LTI curve; IEEE C37.112 MI/VI/EI with **TD labelled as the IEEE multiplier** and the note that vendor dials differ (TD 1 at M 10: MI 1.207, VI 0.689, EI 0.407 s).
2. Reset: IEC reset is instantaneous in the engine. Label: «إعادة الضبط اللحظية خيار في المحرك وفي إعدادات المرحّل؛ بعض المرحّلات تعيد الضبط ببطء (IEEE)».
3. High-set stage I>> (`idmt.highset`): reach 1.3 × LV max (1.3 × 1 039.6 = 1 352 A for 1500 kVA) and above inrush; SLD c9/c10.
4. The textbook mixed-curve test vector (C7 note).
5. **Fuses, split as PLAN §3.1 requires:**
   - **MV back-up (illustrative, not a catalogue curve):** melt t = K/((I/Imin)² − 1) + arc. Example 63 A {Imin 2·In, K 2 s, I3 3·In, arc 0.01 s} on 1000 kVA (In 41.8 A): inrush 12·In melts in 0.134 s (> 0.1 s, passes); 100 A and 126 A no operation; **150 A: striker only (melts 4.79 s but below I3 = 189 A the fuse cannot clear; the striker opens the LBS)**; 189 A clears 1.61 s; 1 000 A 0.042 s; 11 369 A 0.010 s vs feeder relay 0.227 s. The same 63 A fuse on **1500 kVA fails inrush** (0.058 s at 753 A); 100 A passes (0.152 s). Label every MV curve «توضيحي».
   - **LV gG (IEC 60269-1): gates only, no curve.** Conventional currents 1.25·In (no melt) and 1.6·In (melt) within 1–4 h; gate box per rating, e.g. 400 A: Inf 500 / If 640 A, 3 h; Imin(10 s) 1 420 A, Imax(5 s) 2 840 A, Imin(0.1 s) 4 500 A, Imax(0.1 s) 8 060 A. Learner checks "is this point inside the gate?" only.
6. CT ratio and secondary settings (P3).

## 11. «للمدرّس» (optional)

- Why is the game's feeder TMS 0.1 "right" for the game and 0.3 "right" in this lab? (§7 note.)
- With SI everywhere, where along the current axis is grading tightest, and why does that change with an EI downstream?
- Presets: `#/lab/idmt?preset=fixture`, `?preset=grade2km`, `?preset=mixed` (preset names for the kit; route shape per PLAN §5).

## 12. Opening state and prerequisites

- Opens on «شبكتك» with the «من غرفة التحكم» tag: F = SI 400 A, TMS 0.1, breaker 0.06 s; fault at 11 369 A (E1). Textbook presets second.
- «تحتاج هذا» refresher (non-blocking): **where 11 369 A comes from** (one screen: I″k = U/(√3·|Z|) with the 2 km numbers, link to `sc` screen 1). No other prerequisite: `idmt` is first in build order.

## 13. Lab-specific musts (PLAN §3.2 item 13) and where they are met

| Must | Where |
|---|---|
| A challenge in which the 20·Is cap changes the answer | C5 (0.300 vs 0.275, which fails) and E1 (0.287 vs 0.262) and C3 at TMS 0.15 (0.400 vs 0.363) |
| 1.1·Is shading | C2, P1; plot band 400–440 A on every curve |
| Sweep counter-example (EI under SI) | C7, Q3, P8 |
| Fuse split (MV back-up illustrative; LV gG gates only) | §10 item 5, C9 |
| IEEE "TD" labelled as the IEEE multiplier, vendor dials differ | C8, §10 item 1 |
| IEC instantaneous reset labelled as an engine and relay-setting choice | §10 item 2, G6 |
| Both curve times and clearing times shown separately | §3 S4/S5, Q1 wrong map |

## 14. Three-step flow content

### «جرّب»
- Sim: the F relay curve on log–log axes (current left to right), 1.1·Is band shaded, cap region marked «سقف 20·Is (اصطلاح مصنّعين)», a fault-current cursor.
- Opening move: E1 (full, step by step), then E2 (last step blank).
- First challenge: **C3** (the fixture fault at TMS 0.15: the learner has just seen E1 at TMS 0.1, so this is transfer, not copying). Then C1, C2.

### «افهم»
«الفكرة» (5 paragraphs):

1. مرحّل IDMT يقيس تيار الطور، وإذا زاد على تيار الضبط Is بدأ يعدّ زمنًا يقصر كلما كبر التيار. لذلك يفصل العطل القريب الكبير بسرعة، ويصبر على زيادة الحمل القصيرة.
2. الزمن يحدّده أمران مستقلان: Is يحدّد من أين يبدأ المنحنى على محور التيار، و TMS يرفع المنحنى كله أو يخفضه. TMS ليس ثواني؛ هو مضاعف بلا وحدة. ضاعف TMS يتضاعف الزمن، أما مضاعفة Is فتغيّر M فيتغيّر الزمن بنسبة أخرى.
3. المعادلة تعطي زمنًا لأي تيار، لكن المرحّل لا يُضمن أن يبدأ إلا من 1.1·Is تقريبًا، ومعظم الأجهزة تثبّت الزمن فوق 20·Is. هذان اصطلاحان من المعيار والمصنّعين، لا من الفيزياء.
4. على المغذّي مرحّلات متتالية. نريد أن يفصل الأقرب إلى العطل أولًا، وأن ينتظر الأعلى هامش تنسيق (CTI) يغطي فتح القاطع وتجاوز الزمن وهامش أمان، ونموذجه 0.3 s. يُفحص الهامش عند أقصى تيار عطل مارّ، لأن الهامش بين منحنيين من الشكل نفسه يصغر كلما كبر التيار.
5. إذا اختلف شكل المنحنيين، مثل EI تحت SI، فقد يكون الهامش جيدًا عند أقصى عطل وضيقًا عند تيار متوسط. لذلك نفحص المدى كله، من 1.1·Is حتى أقصى عطل.

Then: §4B worked grading example (faded), the two formulas, challenges C4, C5, C6, C7; C8/C9 in «للمتقدمين».

### «تحقّق»
Q1, Q2, Q3 (§6.1), each followed by its full worked solution.

## 15. Trace table (trace gate, PLAN §3.2)

| Objective | Challenges (type) | In-lab quiz | Practice | Gate |
|---|---|---|---|---|
| `idmt.read` | C1 (i), C2 (i) | — | P1, P2 | **see note** |
| `idmt.time` | C3 (i) | Q1 | P3 | pass |
| `idmt.settings` | C4 (ii) | — | P4, P5, P6 | **see note** |
| `idmt.cti` | C5 (ii), C6 (ii) | Q2 | P7 | pass |
| `idmt.curve` | C7 (i)+(ii) | Q3 | P8 | pass |
| (none) | C8 (iii), C9 (iii) | — | — | (iii) needs no objective |

Note: PLAN §3.2 says "every objective has at least one challenge and one **quiz item**", and the lab has only 3 in-lab items for 5 objectives. This spec reads "quiz item" as lab **or** practice quiz template (both are quiz templates under item 6), so every objective has ≥ 1 challenge and ≥ 1 quiz item and every challenge/quiz item names one objective: **gate passes**. If the gate means in-lab only, the lab needs 5 items or 3 objectives; flagged to the owner.

## Method (how the numbers were made)

Throwaway TypeScript scripts in the session scratchpad, run with `npx --no-install tsx`, importing the repo's engine by absolute path: `shortCircuit` on a radial «شبكتك» equivalent built from `params.ts` (game call `{cFactor: 1.0, maxCase: false}`; max case `{cFactor: 1.1, maxCase: true}`), `elementTime` for every relay time, `marginSweep` (80 points, CTI 0.3 s, `breakerS` 0) for every grading verdict, `fuse.ts` for the fuse values, and `GameSession` (with a stub `localStorage`) for the seeds. Re-checked after the 2026-12-04 edit to `shortcircuit.ts`: unchanged.

## 16. Opening "but… so…" chain (D-087, docs/METHOD-but-so.md)

«جرّب» now has two screens: **1 «السلسلة»** (default) and **2 «الزمن والمنحنى»** (everything in §3–§5 «جرّب» as reviewed, unchanged). `?s=2` opens screen 2, `?s=3` screen 2 with «افهم» open (tprot's link to C5); a «لماذا؟» case (`?p=`) opens on screen 2 with its card. The chain gates nothing and records no evidence: items, keys, skills and progress records are unchanged; its own progress is `gs.labidmt.chain`.

Goal: on a feeder fault, open only the breaker nearest the fault, fast, without any breaker tripping on load or inrush. Simplest build: one feeder breaker, a relay that trips the instant the current exceeds a fixed threshold.

| # | But… | So you add… | Name | Predict | Link |
|---|---|---|---|---|---|
| 1 | Short healthy bursts (inrush, cold load) exceed the threshold | a fixed delay | DT | ✓ | — |
| 2 | A large fault waits as long as a mild overload; heating grows with I² | time that follows the current | IDMT curve | ✓ | screen 2 |
| 3 | Feeders differ in load and in the time asked of them | a start current above load and a multiplier that slides the curve | setting current and TMS | ✓ | screen 2 |
| 4 | The feeder breaker alone cuts the whole street | breakers nearer the loads, each with its relay | protection in stages | — | — |
| 5 | Both relays see the same fault and may trip together | a guaranteed time gap | grading margin (CTI) | ✓ | «افهم» |
| 6 | For curves of the same shape the gap shrinks on a larger fault | grade at the largest fault through the lower relay | maximum through-fault | ✓ | «افهم» |
| 7 | The neutral earthing resistor limits earth-fault current near or below the phase setting | a second element on the sum of the three currents | earth-fault element | ✓ | — |

**No key leaks.** The chain contains no digit, so no numeric key (C1 0.428 s, C3 0.400 s, C5/C6 TMS 0.300, C7 0.073 s / 0.325, E1–E4, Q1, Q2) can appear. It also avoids the word keys of C2 ("start not guaranteed" near the setting) and C7/Q3 (check the whole range, the margin can shrink at a mid current). Step 6 says "for curves of the same shape" on purpose, so C7's mixed-shape counter-example stays a surprise. Tests: tests/unit/idmt-chain.test.ts (no digit, no word key, name after need, checks well formed and spread) and tests/e2e/idmt-chain.spec.ts (keys absent at every chain step in screen order and in reverse order, no transient answer, focus after each reveal, axe at 360 and 1280 px, no sideways scroll, Arabic run order).
