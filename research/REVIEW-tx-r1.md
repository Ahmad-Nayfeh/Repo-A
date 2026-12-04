# Review: tx lab (distribution transformer), round 1

Reviewer: independent (Claude Code session), 2026-12-04. Revision: `claude/tayyar-platform` at **db55ee1**. Nothing under `src/` or `tests/` was edited. Other sessions had uncommitted work in the tree (`src/app.tsx`, `src/engine/sim.ts`, `src/lab/rel/`, `src/map/`, the RL block in `src/data/constants.ts`, and others). None of it touches `src/lab/tx/`, `src/engine/transformer.ts` or the TR block, and the build passed with it, so the lab was tested on this tree. No worktree was needed.

## How it was checked

- **Build and tests**
  - `npx vite build` (to the scratchpad): passed.
  - `npx vitest run tests/unit/transformer.test.ts tests/unit/tx-lab.test.ts`: 26/26 passed.
  - `bash validation/run_all.sh`: CROSS-CHECK PASSED (transformer: 224 comparisons over 31 cases, 0 failed).
  - `tests/e2e/tx-lab.spec.ts` against the preview on port 4185: 4/4 passed.
- **Physics**: an independent Python script recomputed every key, every wrong-map value, every number in the solutions, every worked example and the seeded-item spaces (`math` only, no engine import). See §1.
- **Browser** (Playwright, chromium, `gs.dev.labs=1`, `gs.mode=student`, `gs.lang` ar or en):
  - **Leak walk** (ar and en, 360 px). Before each item on each screen the script dumped the lab body text, every aria-label and aria-valuetext, and the SVG title/desc. The options of the still-open quiz were removed from the dump. The dump was matched against regexes for the key of this item and of every later item on the same screen. The item was then answered wrongly.
  - **Overflow sweep**: ar and en × 360 and 390 px × a wrong pass and a right pass. The script answered every item, opened every `<details>`, clicked every radio, moved every slider to Home and End, stepped through E1, filled E2, answered C18, answered four rounds of Q1–Q3 (pressing «سؤال جديد» each round), answered Q4–Q6, and opened both sheets. After each action it measured `scrollWidth − clientWidth` and looked for visible elements outside the viewport.
  - **Bidi**: Arabic at 360 px. Every block that mixes Arabic and Latin text, on all six screens, «افهم», «تحقّق» and both sheets, was rebuilt in visual order from per-character `Range` rectangles.
  - **axe-core**: each screen locked and opened, «افهم», «تحقّق» and both sheets.
  - **Keyboard**: on screen 1 (Arabic) the C1–C3 items were answered with the keyboard only, and the kVA radios were moved with the arrow keys.

---

## 1. Physics: independent recomputation (all values match)

| Item / value | Python | Lab |
|---|---|---|
| Ratio, In LV / HV (1000 kVA) | 34.5; 1443.38 A; 41.837 A | ✓ |
| C2 wrong values W-02 / W-03 / W-04 | 2500 / 833.3 / 41.84 A | ✓ |
| ur, ux (1000 kVA) | 0.900 %, 5.9321 % | ✓ |
| C3, In/uk | 24.056 kA; W-05 0.0866, W-06 0.2406, W-07 160.38 kA | ✓ |
| C5, complete \|1+A+jB\|−1 | 3.9903 % (A 3.8899, B 4.5682) | ✓ |
| C5 wrong values | W-08 6; W-09 0.765 and 3.125; W-10 3.890; W-11 (U1 held) 4.1605 % | ✓ |
| C4 / C6 solution numbers | unity PF 1.074 %; 0.85 leading: A −2.360 %, complete −2.204 % | ✓ |
| C8, C9 | 3.35 kW (W-15 5.6, W-16 2.8, W-17 10.1); k* 0.34960, 349.60 kVA (W-18 122.2) | ✓ |
| c9s | losses at k*: 2.2 kW; η 99.265 % at PF 0.85 | ✓ |
| C10 tap direction | HV taps: tap 5 (−5 %) means fewer HV turns, so U2 = 13.11·0.4/(13.8·0.95) = 400.0 V. **Position 5 raises the LV voltage.** | ✓ |
| C11 | 389.744 V (W-20 reversed 370.73, W-21 380) | ✓ |
| Q4 | MV 2.5 % high: tap 2 (+2.5 %) gives 400 V; tap 3 gives 410 V | ✓ |
| Dyn11 | IEC clock notation: HV phasor at 12 o'clock, LV phasor at 11 o'clock. LV lags HV by 330°, i.e. **leads by 30°**. Dyn1 = LV lags 30°. The engine (+30° / −30°), C13's key and its feedback all agree. | ✓ |
| C14 (LV a-to-earth fault 2000 A, Dyn11) | turns ratio 13.8 kV / 230.94 V = 59.76; winding a on limb A–B (V_AB leads V_A by 30°, the Dyn11 phase); IA = 33.47 A, IB = 33.47 A, IC = 0, MV 3I0 = 0; W-25 2000/34.5 = 57.97 A | ✓ |
| C15 / C16 circulating current | ΔE = 1/0.975 − 1 = 2.5641 %; Ic = ΔE/\|zA+zB\| = 0.21368 pu = 308.41 A; W-28 616.83, W-29 534.19, W-30 (IEC p = 2.5 %) 300.70 A | ✓ |
| C17 Dyn11 ‖ Dyn1 | \|1∠30° − 1∠−30°\| = 1 pu; 1/0.12 = 8.33 pu = 12 028 A | ✓ |
| C18 load sharing (IEC 60076-8 eq. 59) | 1200·(500/5)/((500/5)+(1000/6)) = 450.00 kVA; exact complex current division 450.078 kVA | ✓ |
| E1 (500 kVA, PF 0.90, full load) | ur 0.940, ux 4.9108, A 2.9866, B 4.0100, complete 3.0646 % | ✓ |
| E2 (1500 kVA, k 0.75, PF 0.80) | ur 0.9333, ux 5.9270, A 3.2271, B 3.1362, complete 3.2748 % | ✓ |
| «في الشبكة» (1000 kVA, 80 %, PF 0.85) | drop 3.177 %, losses 6.86 kW, η 99.001 % | ✓ |
| «للمتقدمين» | U1-held 4.161 %; A at unity 0.900 % vs 1.074 % | ✓ |

The sign and convention choices are right:
- A lagging load has sinφ > 0.
- The HV tap model is U2 = U1/(Ur,HV·(1 + t)).
- The constant-current U1-held solution is U2 = √(E² − B²) − A.
- The `parallel` nodal solution with constant-impedance load is exact.

The tap direction, which was the main physics risk, is correct everywhere: in the key, in the feedback (`c10w.a`, `w20`), in «افهم» paragraph 5, in Q4, and on the screen 4 plot. Dyn11 is described correctly as LV leading by 30°, with the IEC-style "lags 330°" given alongside.

**Seeded items**:
- **Q1**: no wrong value lies within 73 % of the key.
- **Q2**: the closest wrong value is W-10, the first-order formula, at 0.746 % (500 kVA, k 0.5, PF 0.80). This is still above the 0.3 % tolerance, so the two are separated in every instance. D-055 says "minimum gap 0.75 %"; strictly it is 0.746 %.
- **Q3**: see m-6.

**Sources**:
- The TR chips are honest. Losses carry «حدّ SEC الأقصى (51-SDMS-04 الجدول 3)» everywhere they are shown, and intro 3 says «القيم حدود SEC القصوى لا قيم وحدة بعينها».
- Taps cite Table 5, the band cites PC.5.1.3.3, and parallel operation cites IEC 60076-8 clause 6. The derived ur and ux are marked «مشتق».
- The SEC PDF was not re-read in this review.

---

## 2. Findings

### TX-I1 · Important · C1's solution states C2's answer (ar and en, measured)

- **Where:** `strings.ts:24` (`c1s`), rendered by `Quiz` (`teach.tsx:73`) after **any** answer to C1. At the same moment `g.mark('c1')` reveals C2 (`TxLab.tsx:74`).
- **What is on screen when C2 appears:** «I = S/(√3·U): على 0.4 kV يكون 1443.4 A، وعلى 13.8 kV يكون 41.84 A» / "1443.4 A at 0.4 kV and 41.84 A at 13.8 kV".
- **Which item it answers:** C2 asks for the LV rated current of the same 1000 kVA, 400 V unit. Its key is 1443.4 A. The solution also gives the formula with √3, so C2 can no longer observe W-02, W-03 or W-04.
- **Leak walk:** before C2, in both languages, the body text matched `1443`. The existing e2e test checks for `1443` only before C1 and inside C3's box, so it misses this.
- **Fix:** keep c1s qualitative, for example «I = S/(√3·U)، والتيار يتناسب عكسيًا مع الجهد: نسبة 34.5». Then add an e2e assertion that the body does not contain `1443` after C1 is answered.

### TX-I2 · Important · C4's solution states C5's answer (ar and en, measured)

- **Where:** `strings.ts:51` (`c4s`). It is shown as soon as C4 is answered, and C5 opens at the same moment (`TxLab.tsx:117`).
- **What it says:** «3.99 % عند 0.85 متأخر مقابل 1.07 % عند 1.0» / "3.99 % at 0.85 lagging vs 1.07 % at 1.0".
- **Which item it answers:** C5 asks for the complete regulation of the same unit at full load, 0.85 lagging. Its key is 3.990 % (tolerance 0.5 %), so the learner can type 3.99 and be recorded as mastering `tx.reg`.
- **Leak walk:** `3.99` was found before C5 in ar and en.
- **Fix:** give the direction only in c4s («مع حمل متأخر يقع معظم هبوط I·x في اتجاه الجهد، فيكبر الهبوط»). The numbers can move to C5's solution or to the opened readouts.

### TX-I3 · Important · Screen 4's always-visible safety card states C12's answer (ar and en, measured)

- **Where:** `TxLab.tsx:208–211`. It renders `S.c12s` in an `<aside class="k-worked">` **outside** the gate, so it is visible from the first load of screen 4, before C10, C11 and C12.
- **What it says:** «يُفصل المحوّل من الجهتين ويُعزل ويُتحقق من انعدام الجهد ويُؤرَّض … ثم يُغيَّر الوضع» / "switched off on both sides, isolated, proved dead and earthed … then the position is changed".
- **Which item it answers:** C12's key option (b) repeats this sentence almost word for word.
- **Leak walk:** found before C10, before C11 and before C12, in ar and en.
- **Why it matters:** C12 is the item that measures W-22 ("off-load = no load current, still energised"), the only safety misconception in the lab. With the card visible, the learner copies the sentence and the misconception is recorded as mastered. This is the same class as P1-I1 in the power lab.
- **Fix:** keep the safety message, because it must be there, but render it inside the opened part (`g.open`) or after C12's first attempt. The intro can say «لتغيير الوضع شروط سلامة؛ السؤال 3 عنها» without stating them. Extend the e2e test to check that «انعدام الجهد|proved dead» is absent before C12.

### TX-I4 · Important (judgement) · 12 of the 13 multiple-choice keys are option b, and options are not shuffled

- **Where:**
  - `strings.ts:217–230`: C1, C4, C6, C7, C10, C12, C13, C14, C15, C17, Q4 and Q5 all have `answer` index 1. Only Q6 is c.
  - `Quiz` (`teach.tsx:63–67`) renders options in their source order.
- **Effect:**
  - After each answer, `Quiz` highlights the right option in green, so by the second or third item the learner has seen "the middle one" marked right twice.
  - Ten of these are predict-first evidence items. A learner who answers by position is recorded as having mastered `tx.ratio`, `tx.reg`, `tx.eff`, `tx.tap`, `tx.dyn` and `tx.par` without the knowledge.
  - The power lab varies the key position (C2 is a, for example).
- **Severity:** this is not a literal "answer on screen". It is graded Important because it systematically defeats the evidence of almost every MCQ in the lab.
- **Fix:** reorder options per item so the keys are spread over a, b and c (about four each, never more than two in a row). The `wrong` maps must be re-keyed to match. Alternatively, shuffle deterministically by item id in `Quiz`.

### Minor

- **m-1 · Earlier solutions give method steps to the next item.**
  - C15's feedback and solution (`c15w.a`, `c15s`) give ΔE = 2.56 % (1.000 vs 1.026 pu) just before C16, whose key is ΔE/0.12·In. The learner still has to know the two-impedance loop (W-28) and the per-unit step, so this is a cue rather than the answer.
  - C7's solution gives k* = √(P0/Pk) before C9, which removes W-18 (the forgotten square root) as an observable mistake.
  - **Fix:** in both solutions, state the principle without the formula or number that the next item asks for.
- **m-2 · C17's key option is the only long, technical option.** It also contains the word «ممنوع» / "forbidden" (`strings.ts:163`). The length cue gives it away. **Fix:** shorten it to «تيار كبير جدًا كأنه قصر» and put the 60° / 1 pu detail in the solution.
- **m-3 · The parallel-conditions card on screen 6 is always visible.** It lists «مجموعة التوصيل نفسها» and «النسبة نفسها» before C15 and C17 (`TxLab.tsx:271–274`). It does not state the circulating current or the 8× current, so it is a cue, not the answer. It also answers Q6 («القدرة المقنّنة نفسها تمامًا» is not on the list, and the 1:2 note is). **Fix:** render the card with the opened part.
- **m-4 · The sc cross-reference number needs its condition.**
  - c3s, `docs/labs/tx.md` §3 and `ikNote` say the sc lab gives 25.03 kA for 1000 kVA.
  - The sc lab, screen 3, opens on 1500 kVA at 2 km. For 1000 kVA it shows **24.64 kA** at the default 2 km. 25.03 kA appears only at the slider minimum of 0.5 km (measured).
  - c3s also lists "the real source impedance, c and KT" together as the reason the value is *higher* than In/uk. A learner can infer that source impedance raises the current. In fact c = 1.05 and KT < 1 raise it, while the source and cable impedance lower it.
  - «افهم» paragraph 2 says In/uk is the most the current can be («لا يزيد … عن In/uk»). That is true only at rated pre-fault voltage, and it conflicts with the 25.03 kA shown two lines earlier.
  - **Fix:** «… مع c = 1.05 و KT يرتفع، ومع ممانعة المصدر والكابل ينخفض: 25.03 kA على بعد 0.5 km (مختبر القصر، الشاشة 3)», and «عند الجهد المقنّن قبل العطل» in paragraph 2.
- **m-5 · «افهم» paragraph 5 drops "proved dead".** «يُغيَّر والمحوّل مفصول من الجهتين ومعزول ومؤرّض فقط» (`strings.ts:182`) leaves out «والتحقق من انعدام الجهد», which the spec (§0) and c12s include. A safety sequence should be quoted the same way everywhere.
- **m-6 · Some Q3 seeds cannot tell the right method from the wrong ones.**
  - At k = 1.0 (1 seed in 20), W-15 (P0 + k·Pk), W-16 (k·P0 + k²·Pk) and W-17 (P0 + Pk) all equal the key. The filter removes them, and any of those methods is accepted as correct.
  - At k = 0.5 on 1000 kVA, Q3 repeats C8, whose answer 3.35 kW is already printed in C8's solution.
  - Q2 can draw C5 exactly (1000 kVA, k 1.0, PF 0.85), with the answer printed in C5's solution.
  - **Fix:** leave k = 1.0 out of Q3, and leave the C5 and C8 seeds out of Q2 and Q3.
- **m-7 · Plots clamp out-of-range values to a flat line at the edge.** `LinPlot` clamps y (`LinPlot.tsx:12`).
  - Screen 2 (y −4…6 %): at k 1.2 and PF 0.6 the true drop is 6.42 % (1500 kVA lagging) or −4.91 % (1000 kVA leading).
  - Screen 3 efficiency (y 97–100 %): at k 0.05 and PF 0.7, η is 95.8–96.9 %.
  - Screen 4 (y 340–440 V): at 12.9 kV, tap 1 and k 1.2 the voltage is 336.8 V.
  - In each case the curve and the dot sit flat on the frame while the readout shows the true value. **Fix:** widen these ranges, or derive y from the current curves.
- **m-8 · The IEC wording is shown as a quotation.** c13s puts «الجهد المنخفض يتأخر 330°» / "LV lags HV by 330°" in quotation marks as IEC 60076-1's words. The physics is right, but this is a paraphrase of the clock-number definition. **Fix:** remove the quotation marks («بلغة IEC 60076-1: …»).
- **m-9 · Line wraps separate numbers from their units.**
  - Two long runs (k-long) wrap between the number and «%»: «2.56 ⏎ %» in c15s and «1.074 ⏎ %» in `adv.a2`.
  - In `adv.tol`, «10 ⏎ %» is split even though the run is short.
  - The reading order stays correct; only the line break falls inside the quantity.
- **m-10 · The plot aria-labels are in English inside Arabic.** Examples: "approximate … complete", "position 3", "at k". This is the same pattern as power m-7.
- **m-11 · axe: moderate `heading-order` only**, on the quiz `h3`. This is the kit pattern shared with the other labs.
- **m-12 · «افهم» states several keys one tab away.** It gives C10 («−5 % … فيرتفع الجهد المنخفض»), C13 («يتقدّم 30°»), C14/Q5 (the delta keeps the zero sequence) and C7 (k* formula). Earlier reviews did not count «افهم» as a leak, so this is noted only.

## 3. Checks that passed

- **Gating**:
  - Items appear one after another, and each screen stays locked until all its items have had an attempt.
  - Before opening, no plot, readout, aria-valuetext or SVG description is rendered.
  - Opened screens and attempts persist.
  - Apart from TX-I1, TX-I2 and TX-I3, the leak walk found no key of the current or a later item before its attempt, in ar or en, on any of the six screens:
    - C3 24.06 kA, C6 «rises»;
    - C8 3.35 kW, C9 349.6 kVA;
    - C11 389.7 V;
    - C13 «leads», C14 33.5 A;
    - C15 «circulating», C16 308 A, C17 12.0 kA or 60°.
- **Wrong-answer feedback**:
  - Every message names the real misconception, as in the spec W-01…W-33.
  - The first-order value is named as the approximation, and the U1-held value is named as another reference.
  - The IEC p = 2.5 % answer is accepted with a note.
  - The tap-direction feedback explains MV-side turns.
  - The Dyn11/Dyn1 feedback explains the clock direction.
- **Safety**:
  - The tap changer is described as de-energised (SEC "off-load", IEC 60214-1).
  - Both wrong options of C12 get feedback that explains the hazard ("no load is not no voltage").
  - The lab never shows a live operation and says «هذا المختبر للحساب فقط».
  - Dyn1 in parallel is shown only as «ممنوع: كأنه قصر» with 12.03 kA, never as a working state.
  - The clock 1/11 combination is marked "explanation, not a field instruction".
- **Honesty**:
  - The losses are labelled as SEC maxima.
  - «في الشبكة» says the game has no tap changer and no parallel pair.
  - The circulating current is labelled «ناتج النموذج».
  - Thermal loading is named only as a future lab.
- **Overflow**: across ar and en, 360 and 390 px, the wrong and right passes, every radio, every slider at both ends, «افهم», four rounds of seeded questions, Q4–Q6 and both sheets, the largest `scrollWidth − clientWidth` was **0 px**. No visible element lay outside the viewport, and there were no page or console errors.
- **Bidi** (Arabic, rebuilt from character positions):
  - Signs stay with their numbers: «(+5 %)», «(−2.5 %)», «−2.36 %», «+30°» and «−30°».
  - Tap labels read «1 · +5.0 %».
  - «Dyn11 (13.8/0.4 kV)», «k·In (IEC 60076-8)», «1000 kVA: z500 = 10 %» and «750 kVA (75 %)» read in order.
  - Long equations (c5s, c16s, c17s, `adv.cap`) wrap as LTR runs and read correctly.
  - The only issue found is the unit splits in m-9.
- **Accessibility**:
  - axe found no serious or critical violations in any state.
  - C1–C3 can be answered by keyboard; the radios move with the arrow keys.
  - Every SVG has `role="img"` and a title plus a description, for example «تيار القصر على الجهد المنخفض مقابل uk. 1500 kVA: uk 6 %, Ik 36.08 kA».
- **Terms**: the lab uses the docs/terms.md §B5 terms (T72–T79) consistently:
  - نسبة الجهدين، هبوط الجهد، مفاقيد اللاحمل/الحمل، الكفاءة القصوى، مبدّل الجهد، وضع المبدّل، التشغيل المتوازي، التيار الدائر، ملف الطور;
  - also مجموعة التوصيل (T04), التعادل (T16) and عطل أرضي (T27).

## Verdict

Every number in the lab checks out against an independent recomputation, including the HV-tap direction, the Dyn11 phase shift, the MV currents for an LV earth fault through the delta, the circulating current and the load sharing by uk. The source chips are honest, nothing scrolls sideways at 360 or 390 px, and axe is clean at serious and critical level.

There are four Important findings:
- Three answers are on screen before their attempts:
  - **TX-I1**: C1's solution gives C2's 1443.4 A.
  - **TX-I2**: C4's solution gives C5's 3.99 %.
  - **TX-I3**: the always-visible safety card gives C12's key.
- **TX-I4**: 12 of the 13 multiple-choice keys sit in position b.

Not converged
