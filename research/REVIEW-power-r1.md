# Review: power lab, round 1

Reviewer: independent (Claude Code session), 2026-12-04. Revision: `claude/tayyar-platform` at **b0634c1**. Nothing under `src/` or `tests/` was edited. The working tree also had another session's uncommitted 3D changes (`src/three/*`, `src/ui/*`); none of them touch the lab.

## How it was checked

- `npx vite build`: passed. `npx vitest run`: 30 files, 194/194 passed. `bash validation/run_all.sh`: CROSS-CHECK PASSED (power: 340 comparisons over 22 named cases, 0 failed).
- `tests/e2e/power-lab.spec.ts`: 4/4 passed against this build (`PW_PORT=4183`). On the default port 4173 three of the tests failed, because a server from another worktree was already running there (`reuseExistingServer`). That is an environment effect, not a lab fault.
- Physics: an independent Python script (`math`/`cmath` only, no engine import) recomputed every key and wrong-map value (§1).
- Browser: Playwright with chromium and an empty store. Before load, `gs.dev.labs=1`, `gs.mode=student` and `gs.lang` were set to `ar` or `en`.
  - **Leak walk** (ar and en, 360 px). On each screen, before each item, the script dumped the lab body text (quiz options removed) together with every aria-label, aria-valuetext and SVG title/desc. It matched the dump against regexes for the keys of this item and of every later item on the screen, then answered wrongly.
  - **Overflow sweep** (ar and en, 360 and 390 px; a pass with wrong answers and a pass with right ones; 42 measurements per run, 336 in all). The script answered every item, opened every `<details>`, moved every slider to both ends, chose the 300 µF capacitor, completed E1, E2 and C13, answered Q1–Q4 plus ten new seeded questions, and opened both sheets. After each action it measured `scrollWidth − clientWidth` and looked for visible elements outside the viewport.
  - **Bidi**: every text node outside a `bdi` or LTR element that holds math or neutral characters was listed. Suspect paragraphs, the readouts, the legends and the SVG labels were then rebuilt in visual order from per-character `Range` rectangles at 360 and 390 px.
  - **axe-core** run on each screen (locked and open), on «افهم», on «تحقّق» and on both sheets, ar and en. The screens were also answered by keyboard only, and the bank slider was moved with the arrow keys.
- Saudi rule: the public Distribution Code PDF (se.com.sa, "Version: June 2026", 198 pp.) was downloaded and PC.5.2.5 was read in it.

---

## 1. Physics: independent recomputation (all match)

| Item / value | Python | Lab |
|---|---|---|
| C1 peak | 325.27 V (W-01: 162.6) | 325 / 325.3 ✓ |
| C2/C3 X, \|Z\|, ∠Z, \|I\| | 18.850 Ω, 21.338 Ω, 62.05°, 10.779 A | ✓ |
| W-02 / W-03r / W-03x / W-04 / W-05 (50 Hz) | 7.972 / 23 / 12.202 / 15.244 / 12.352 A | ✓ |
| C4 P, Q | 1150 W, 1991.9 var | ✓ |
| C6 \|S\| | 10 kVA (W-09: 14, 2) | ✓ |
| C7 | I(PF 1) 216.51 A → 309.29 A, ×1.4286 | ✓ |
| C8 | 270.63 A; W-10 216.5, W-11 468.75, W-12 173.2 | ✓ |
| C9 | 2.0408 (W-13: 1.4286) | ✓ |
| Screen 3 loss at PF 0.8 | 3·270.63²·0.026 = 5.713 kW | 5.71 kW ✓ |
| C11 | 247.401 kvar; W-15 279.381, W-16 526.783, W-17 214.533, W-18 100 | ✓ |
| C12 | Q = −273.22 kvar, \|S\| 892.83 kVA, PF 0.9520 leading | ✓ (readout at 800 kvar: «0.952 متقدم») |
| 0.95 leading marker | 806.16 kvar | ✓ |
| C13 | 247.93 kvar (W-20 300; linear 272.73); shortfall 17.4 % | ✓ |
| E1 | P 1200, tanφ1 0.75, Q1 900, tanφ2 0.328684, Q2 394.42, Qc 505.58, S2 1263.16 | ✓ |
| E2 | P 375, tanφ1 0.881917, Q1 330.72, Q2 123.26, Qc 207.46, S2 394.74 | ✓ |
| Capacitance, 247.4 kvar at 400 V, **60 Hz** | Δ 1367.2 µF per unit, Y 4101.6 µF (at 50 Hz Δ would be 1640.6 µF) | ✓ (60 Hz, correct for KSA: Distribution Code PC.5.1.2) |
| True PF, DPF 0.95, THD 40 % | 0.8821; ceiling 0.9285 | ✓ |
| Resonance | Ssc 16.67 MVA, h 8.165 (489.9 Hz); 7 % detuned 3.780 (226.8 Hz) | ✓ |
| «في الشبكة» | 33.47 A, 28.45 A at 13.8 kV | ✓ |
| Q2 / Q4 | (0.75/0.95)² = 0.6233; current ratio 0.789; Q = 72 kvar | ✓ |
| Q1 seeds (17 × 4) | no wrong-map value is within 3 % of the key | ✓ |

The sign conventions are correct: Q > 0 is inductive and called lagging, Q < 0 is leading, and the PF is always shown with its word. The engine's p(θ) split `P(1+cos2θ) + Q·sin2θ` is right. RMS = peak/√2 is right. Capacitor Q scales with U² (C13), and the star/delta formulas are right.

## 2. Saudi rule wording

The PDF has (line-for-line): "PC.5.2.5 Power Factor — MV Customers, and LV Customers (only where required by the DSP), shall maintain a power factor of not less than 0.95 lagging at the Connection Point with the DSP, measured as 15‑minute averages. No User shall operate with a leading power factor unless expressly agreed or instructed by the DSP." The rule card (`strings.ts:112`) gives this accurately: the scope, 15-minute averages, and "unless agreed or instructed". `ruleLab` (`strings.ts:113`) correctly says that 0.95 is the exercise target on the LV case. The rule card does not overclaim. The history sentence does compress the rule a little (m-5).

---

## 3. Findings

### P1-I1 · Important · The conventions note answers C2 before its first attempt (ar and en)

- **Where:** `PowerLab.tsx:78` renders `S.conv` (`strings.ts:12`) above the Predict block on screen 1, so it is visible from the first load.
- **What it says:** «في الحمل الحثّي Q موجبة ومعامل القدرة «متأخر»، وفي السعوي Q سالبة و«متقدم»» / "An inductive load has positive Q and a «lagging» power factor; a capacitive load … «leading»".
- **Which item it answers:** C2 (`strings.ts:25–27`) asks whether the current of a series coil (R 10 Ω, L 50 mH) lags, leads or is in phase. The key is «يتأخر عن الجهد». C2 is the item that measures M4 / W-06 ("a coil makes the current lead").
- **Leak walk:** before C1 and before C2, in both languages, the body text contains «متأخر» / "lagging" tied to "inductive load".
- **Failure scenario:** a learner who holds M4 reads the note two lines above, matches «حثّي» (coil) to «متأخر», and picks «يتأخر». `recordEvidence('power.ac', true, 'power.c2')` then records the misconception as mastered.
- **Same class as before:** this is the 3ph round-3 finding, where intro1's «400/230 V» answered C1.
- **Fix:** keep the sign convention, but show it after C2 has had its attempt. It could open with the controls, or the note could say only «قيم فعّالة (RMS)، مرجع جيب التمام، 60 Hz» before C2. Then extend the e2e leak test to check that «متأخر|lagging» is absent from the body before C2.

### Minor

- **m-1 · The rule card cues C12.** The card is always visible on screen 4 (`PowerLab.tsx:214–218`, `strings.ts:112`). It says a leading power factor is not allowed. C12's key is the only option that says "leading: not allowed" (`strings.ts:102`). The card does not give 0.952 or say that 800 kvar overshoots, so this is a strong cue, not the answer. **Fix:** move the card into the opened part, or after C12.
- **m-2 · C7's solution takes most of the work out of C8.**
  - C7's solution (`strings.ts:74`) states «216.5 A تصبح 309.3 A» for the same 150 kW / 400 V load, and C7's wrong feedback a gives I = P/(√3·U·PF).
  - C8 is then 216.5 / 0.8, so W-11 (the missing √3) can no longer be observed.
  - **Fix:** drop the amperes from c7s and keep only the 1/0.7 = 1.43 ratio.
- **m-3 · Seeded check items can repeat a Try item, with the answer already shown.**
  - Q1 can draw P = 850, PF 0.85, which is C11 exactly. Its key, 247.40, is printed in C11's solution.
  - Q3 can draw R = 10, L = 50 mH, which is C3 (key 10.779).
  - The chances are 1/68 and 1/54. **Fix:** exclude those seeds (`PowerLab.tsx:254–269`).
- **m-4 · Q3 can accept a 50 Hz answer as correct.** Q3's tolerance is 2 %, and the 50 Hz wrong value is filtered out of the map when it lies within 3 % of the key. In 4 of the 54 seeds the 50 Hz habit (W-05) is therefore **accepted as correct**: (R, L) = (20, 20), (25, 20), (30, 20), (30, 30). For example, at 30 Ω and 20 mH the key is 7.435 A and 50 Hz gives 7.504 A. **Fix:** drop those seeds, or use a tighter tolerance for Q3.
- **m-5 · The history sentence drops the rule's scope.** `adv.hist` (`strings.ts:140`) ends «وكود التوزيع 2026 يطلب 0.95» / "the 2026 Distribution Code asks for 0.95", without "MV customers; LV where the DSP requires". The rule card has the scope, but this sheet is read on its own. **Fix:** add «من مشتركي الجهد المتوسط».
- **m-6 · Q2's solution shows one formula mirrored in Arabic.** In `strings.ts:164`, «I ∝ 1/PF» has «∝» outside any run. Measured at 360 and 390 px, it is displayed as «1/PF ∝ I», and the same happens to «∝ 1/PF²». Proportionality is symmetric, so the statement stays true, but it is not the LTR order used everywhere else. **Fix:** add «∝» to the RUN class, or write «I ∝ 1/PF» as one run.
- **m-7 · The plot descriptions are English inside Arabic.** The aria-labels of the plots and phasor diagrams in Arabic mix an Arabic title with English words: «… v 325.3 V peak», «PF 0.8: I 125 %, loss 156 %» (`PowerLab.tsx:91, 135, 171, 201`). A screen reader will read "peak" and "loss" with Arabic voice rules. Otherwise the titles and descriptions are present and informative.
- **m-8 · Term «سعة المكثّفات» for the kvar size.** C11, Q1 and the E-steps (`strings.ts:95, 132, 126`) use «سعة المكثّفات Qc بالـ kvar». In Arabic electrical usage «السعة» is capacitance (µF; compare «المفاعلة السعوية», T71). That clashes with the advanced sheet, which computes µF. docs/terms.md T68 has «مجموعة مكثّفات». **Suggested:** «قدرة مجموعة المكثّفات Qc» or «حجم مجموعة المكثّفات».
- **m-9 · Wording.**
  - «في الشبكة» g1 (`strings.ts:143`) says «800 kVA = 680 kW», which equates kVA with kW. Write «800 kVA، أي 680 kW عند 0.85».
  - `adv.res` (`strings.ts:137`) uses «ترنّ», which is unusual; «يحدث رنين قرب…» reads more naturally. It also omits the spec's "infinite source" assumption behind Ssc ≈ 16.7 MVA.
- **m-10 · «افهم» paragraph 5 states C10's key.** «ولا تتغيّر P» (`strings.ts:121`) is one tab away and can be read before C10. The kit allows free step navigation, and earlier reviews did not count «افهم» as a leak, so this is noted only.
- **m-11 · axe: moderate heading-order only.** axe reports `heading-order` (moderate) on each quiz `h3` (`#q-c1`, `#q-c4`, `#q-c7`, `#q-c10`, `#q-q2`). This is a kit pattern shared with the other labs.

## 4. Checks that passed

- **Gating:** every screen stays locked until all of its items have had an attempt. Items appear one after another. No plot, readout, aria-valuetext or SVG description is rendered before opening. Apart from P1-I1 and m-1, no key of the current or a later item was found in the text before its attempt, in ar or en.
- **Wrong-answer feedback:** every message names the real misconception (W-01…W-20, as in the spec). The over-correction message explains that the current rises again past Q1. The W-16 message correctly warns that a fixed bank turns the PF leading at light load.
- **Fading:** E1 is shown in full, step by step («التالي»). E2 blanks Q2 and Qc, and the steps after the current one show only «…». Q2 is never visible before it is typed, because step 6's formula, which contains it, is hidden until then. Neither example uses C11's numbers.
- **Overflow:** across 336 measurements (ar and en; 360 and 390 px; wrong and right passes; everything answered, every `<details>` open, sliders at both ends, both sheets), the largest `scrollWidth − clientWidth` was **0 px**, and no visible element lay outside the viewport. There were no page errors or console errors.
- **Bidi in Arabic** (rebuilt from character positions):
  - Readouts read «0.952 متقدم», «−273.2 kvar», «−1150 var», «×1.56», «−30 °».
  - Slider labels and outputs are in the correct places.
  - Legend and axis labels («(kvar) مجموعة المكثّفات», «متأخر 0.95», «PF 1», «متقدم 0.95») read correctly in the LTR figure, and the three markers do not overlap at 360 px.
  - Negative signs stay with their numbers («−62.05°», «−273.22 kvar»).
  - The rule card reads in order, with «PC.5.2.5» and «(يونيو 2026)» correctly placed.
- **Accessibility:**
  - axe found no serious or critical violations in any state (ar and en, every screen locked and open, «افهم», «تحقّق», both sheets).
  - All items can be answered by keyboard (Enter on an option, typing plus Enter in an input).
  - The range slider moves with the arrow keys and announces «50 kvar».
  - Every SVG has `role="img"` and an aria-label made of the title plus a description.
- **Terms:** apart from m-8, the words match docs/terms.md B4: القيمة الفعّالة، الذروة، متأخر/متقدم، القدرة الفعّالة/غير الفعّالة/الظاهرية، معامل القدرة، مثلث القدرة، مجموعة مكثّفات، المفاقيد.

## Verdict

One Important finding: **P1-I1**. The conventions note, visible from the first load, tells the learner that an inductive load is «متأخر» / "lagging" before C2 asks exactly that. C2 is the item that measures M4. Every number in the lab checked out, the Saudi rule is quoted faithfully, nothing scrolls sideways at 360 or 390 px, and axe is clean at serious and critical level.

Not converged
