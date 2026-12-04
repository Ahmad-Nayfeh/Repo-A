# Review: tx lab (distribution transformer), round 2

Reviewer: independent (Claude Code session), 2026-12-04. Revision: `claude/tayyar-platform` at **82e1039** ("tx review round 1 fixes; quiz option order by item id (D-058)"). Nothing under `src/` or `tests/` was edited and nothing was committed.

The shared working tree had other sessions' uncommitted work (`src/engine/sim.ts`, `src/lab/rel/`, `src/three/rmu/`, `src/i18n/*`, `src/lab/registry.ts` and others). To test exactly the commit, everything ran from a detached `git worktree` of 82e1039 in the scratchpad, built to `scratchpad/tx-r2-dist` and previewed on port 4186.

## How it was checked

- **Build and tests (82e1039 worktree)**
  - `npx vite build`: passed.
  - `npx vitest run tests/unit/transformer.test.ts tests/unit/tx-lab.test.ts`: 26/26 passed.
  - Playwright e2e against the preview, one worker: `tx-lab`, `power-lab`, `3ph-lab`, `sc-lab` and `labs` (idmt) specs, **17/17 passed**.
- **Physics**: an independent Python script (`math` and `cmath` only) recomputed every key (§1).
- **Leak walk** (Playwright chromium, 360 px, `gs.dev.labs=1`, `gs.mode=student`, ar and en, a wrong pass and a right pass):
  - Before each item on each of the six screens, the script dumped:
    - the visible lab body text, with the still-open quiz's own options removed;
    - every visible `aria-label`, `aria-valuetext` and `title`;
    - the SVG title and desc.
  - The dump was matched against key regexes for this item and for every later item on the screen.
  - The same was done for «افهم» (C18 and the E2 blanks) and for «تحقّق»:
    - Q1's key, computed from its seeded prompt;
    - Q4, Q5 and Q6, each checked before every other check item was answered.
  - **Detector sanity check**: the same script, run on a build of the round-1 commit db55ee1, reproduces all three round-1 leaks: 1443 before C2, 3.99 before C5, and "proved dead" before C10, C11 and C12. On 82e1039 it finds none.
- **Overflow**: ar and en × wrong and right pass at 360 px. The script measured after every answer, after every slider at Home and End, after every radio and with every `<details>` open. It also measured on «افهم» with C18 and E2 done, after four rounds of Q1–Q3 (pressing «سؤال جديد»), after Q4–Q6, and with both sheets open.
- **Bidi**: Arabic, 360 px. Every block that mixes Arabic and Latin, on all six screens (locked, then answered and opened), «افهم», «تحقّق» and both sheets, was measured from per-character `Range` rectangles:
  - each Latin or number run must read left to right;
  - consecutive runs separated by Arabic must follow right-to-left order;
  - a sign must sit before its number.
  - Flagged blocks were then confirmed with screenshots.
- **axe-core** (serious and critical): ar and en, each screen locked and opened, «افهم», «تحقّق» and both sheets.
- **Other labs** (Arabic, fresh context each): idmt, sc, 3ph and power. In «تحقّق» one quiz was answered with the option whose `data-opt` equals the item's answer id (idmt Q3, sc Q2, 3ph Q2 and power Q2, all answer id `b`). On the Try step, the first quiz (idmt C2, 3ph C1, power C1) was answered with a wrong id.
- **Key slots**: `optionOrder` was run through vite-node on every `QuizItem` exported by the five labs' `strings.ts`. Every option text was also scanned for wording that refers to a position.

---

## 1. Round-1 findings: verification

| Finding | Status | Evidence |
|---|---|---|
| **TX-I1** (C1's solution gave C2's 1443.4 A and the √3 formula) | **Fixed** | `c1s` is now qualitative: the same power on both sides, current inversely proportional to voltage, ratio 13.8/0.4 = 34.5. No "1443" and no `I = S/(√3·U)` is visible before C2's attempt, in ar or en, in the wrong pass or the right pass. `√3` first appears in C2's own wrong-answer feedback (W-02, W-03) and in `c2s`, after the attempt. The e2e check now runs after C1 (`tx-lab.spec.ts`). |
| **TX-I2** (C4's solution gave C5's 3.99 %) | **Fixed** | `c4s` now gives the direction only (I·x·sinφ adds along the voltage; at unity sinφ = 0). The leak walk found no "3.99" before C5 in ar or en, and no screen-2 readout or plot is rendered before the gate opens. |
| **TX-I3** (the always-visible safety card stated C12's key) | **Fixed** | The card (`safeH` and `c12s`) now renders inside `g.open` (`TxLab.tsx:207–211`). The walk logged "SAFETY-CARD before c12: absent" in all four runs. «انعدام الجهد» / "proved dead" is absent before C10, C11 and C12. The card appears once the screen opens. |
| **TX-I4** (12 of 13 keys in slot b, no reordering) | **Fixed** | See below. |

**TX-I4 in detail**

- **Mechanism**:
  - `optionOrder` (`teach.tsx`) puts the key at slot `FNV-1a("pos:" + id) % n`, so the slot depends on the item id only.
  - The other options keep their source order.
  - `data-opt` carries the option id.
  - The wrong-answer map is still keyed by option id, so the feedback follows the option the learner chose, not a position.
- **tx key slots** (screen order):

  | Item | C1 | C4 | C6 | C7 | C10 | C12 | C13 | C14 | C15 | C17 | Q4 | Q5 | Q6 |
  |---|---|---|---|---|---|---|---|---|---|---|---|---|---|
  | Slot | c | b | a | c | c | a | b | a | b | c | c | b | a |

  - That is **4 / 4 / 5** over a, b and c.
  - No slot repeats more than twice in a row.
  - No two multiple-choice items on the same screen, or in «تحقّق», share a slot. The two pairs of consecutive c's, C7–C10 and C17–Q4, each straddle a screen boundary.
- **Stable across reloads**: two fresh browser contexts with a reload in each gave the same `data-opt` order four times out of four: C1 `acb`, Q4 `acb`, Q5 `abc`, Q6 `cab`.
- **No option text refers to a position**: all 103 options in the five labs were scanned for "above", "both", "all of", "none of", «كل ما سبق», «كلا», «الخيار», "first", "second" and similar. The only hits are content words: "both sides", "two lines", "above the no-load voltage", "first" in «أولًا». None refers to another option.
- **Other labs**: the key slots are now:

  | Lab | a | b | c |
  |---|---|---|---|
  | idmt | 0 | 1 | 1 |
  | sc | 1 | 2 | 2 |
  | 3ph | 1 | 2 | 1 |
  | power | 2 | 3 | 4 |

## 2. Physics spot-check (Python, all keys match)

| Item | Python | Lab key |
|---|---|---|
| C1 / C2 | ratio 34.5; In LV 1443.38 A (HV 41.837 A) | b; 1443.38 |
| C3 | 24.056 kA | 24.056 |
| C4 / C5 / C6 | unity 1.074 %; 0.85 lagging: A 3.8899, B 4.5682, complete 3.9903 %; 0.85 leading: A −2.360, complete −2.204 % | b; 3.990; b |
| C7 / C8 / C9 | 3.35 kW; k* 0.34960, so 349.60 kVA | b; 3.35; 349.6 |
| C10 / C11 | 13.11 kV: tap 5 gives 400.00 V, tap 4 gives 389.74 V (tap 2 would give 370.73 V) | b (position 5); 389.74 |
| Q4 | 14.145 kV: tap 2 gives 400.00 V, tap 3 gives 410.0 V | b (position 2) |
| C13 / C14 | Dyn11 LV leads by 30°; 2000/59.76 = 33.47 A in two lines | b; b |
| C15 / C16 | ΔE 2.5641 %; Ic = 308.41 A | b; 308.41 |
| C17 | \|1∠30° − 1∠−30°\| = 1 pu; 8.33 pu = 12 028 A | b |
| C18 | 1200·100/(100 + 166.7) = 450.0 kVA | 450 |
| E1 / E2 | 500 kVA: 0.94, 4.9108, 2.9866, 4.0100, 3.0646 %; 1500 kVA: 0.9333, 5.9270, 3.2271, 3.1362, 3.2748 % | ✓ |

The rewritten `c1s` and `c4s` are physically correct. On `c4s`, see m2-5.

## 3. Fresh pass: findings

The leak walk found **no key of any evidence item visible before that item's first attempt** on any of the six screens. It covered ar and en and both passes, and looked at text, readouts, plots, aria-labels, SVG descriptions, other items' stems, solutions and feedback, and the worked examples on «افهم». Q1's key never appeared before its attempt, and neither did Q4, Q5 or Q6 before theirs.

No new Critical or Important problem was found.

### Minor (new or still open)

- **m2-1 · A source chip shows a SEC document number in reversed order** (Arabic, measured and screenshotted).
  - `TR.losses.chip.ar` = «حدّ SEC الأقصى (51-SDMS-04 الجدول 3)» renders as «(SDMS-04-51 …».
  - The cause: `SourceChip` (`teach.tsx:31`) prints `c.chip.ar` raw, without `Rx`/`bidi`, so the run «51-SDMS-04» is split by the bidi algorithm.
  - It appears on screens 1 and 3, before and after opening. It is the only chip in `constants.ts` with a digit–hyphen–Latin code.
  - **Fix**: wrap chip text in `Rx`, or put a `<bdi dir="ltr">` around the code in the string.
- **m2-2 · The numeric "correct" feedback reads unit-first** (kit `Challenge`, every lab).
  - `<p><b>صحيح.</b> 1443.376 A</p>` renders as «صحيح. 1443.376 A» with the «A» visually to the **left** of the number, unlike every other number–unit pair in the lab, which are wrapped LTR (for example «308.4 A» in c16s).
  - Seen for C2, C3, C8, C9, C11 and C16.
  - **Fix**: wrap `{num(answer, 3)} {unit}` in `<bdi dir="ltr">`.
- **m2-3 · Two «تحقّق» seeds can be read off the opened Try screens or the «افهم» worked example.**
  - Q2's space (KVAS × k 0.5…1.0 by 0.1 × PF 0.80…0.95) is exactly reachable with the opened screen-2 controls (k step 0.05, PF step 0.05). Its readout «هبوط الجهد، كامل» then gives the key.
  - The same holds for Q3 on screen 3 («المفاقيد الكلية»).
  - Q2 can also draw 500 kVA, k 1.0, PF 0.90 (1 in 72). That is E1, whose complete drop of 3.0646 % is printed in full on «افهم».
  - These are one tab away, like round-1 m-12. Round-1 m-6 (Q3 at k = 1.0; Q2 = C5 and Q3 = C8 seeds) is also unchanged.
- **m2-4 · «للمتقدمين» states C5's key.**
  - `adv.ref` gives «U2 ثابت عند المقنّن (IEC 60076-8، 3.990 %)». The sheet opens from the footer on any step, before C5.
  - It is one click away, and the unit and power factor are not stated, so it is graded as round-1 m-12. Remove the number, or say "C5's case" only after C5.
- **m2-5 · c4s slightly overstates the unity-PF case.**
  - «فيبقى هبوط المقاومة تقريبًا وحده» / "almost only the resistive drop remains" holds for the in-phase part A (0.900 %).
  - But the complete drop at unity is 1.074 %, about 19 % larger, because of B. `adv.a2` itself says A alone "is far off" there.
  - Suggest: «… فيبقى في اتجاه الجهد هبوط المقاومة وحده».
- **m2-6 · 4-option items never get slot d.**
  - With `h32 % 4`, the four 4-option items in the labs (idmt Q3, sc C5, sc Q2, power C1) land on b, b, c and b.
  - This is not a cue with so few items. It is noted for when more 4-option items are added.
- **Round-1 Minors not addressed by D-058, all still present:**
  - m-1: c15w.a and c15s give ΔE 2.56 % before C16; c7s gives the k* formula before C9.
  - m-2: C17's key is the only long option and contains «ممنوع».
  - m-3: the parallel-conditions card on screen 6 is always visible.
  - m-4: the sc cross-reference to 25.03 kA.
  - m-5: «افهم» paragraph 5 omits "proved dead".
  - m-6: the Q2 and Q3 seed overlaps.
  - m-7: the plot clamps.
  - m-8: the quoted IEC wording.
  - m-9: unit wraps.
  - m-10: English plot aria-labels.
  - m-11: moderate `heading-order`.
  - m-12: «افهم» keys.

## 4. Checks that passed

- **Gating**: every screen stays locked until all its items have an attempt, then opens. There was no stuck gate in any of the four runs.
- **Overflow**: the largest `scrollWidth − clientWidth` was **0 px** in all four runs (ar and en × wrong and right) at 360 px, across every state listed above. No visible element lay outside the viewport, and there were no page or console errors.
- **Bidi**: apart from m2-1 and m2-2, every mixed run reads in order, including the new `c1s` («13.8/0.4 = 34.5», «0.4 kV», «13.8 kV») and `c4s` («I·x·sinφ», «sinφ = 0»), the moved safety card, the tap labels and the signs («−2.5 %», «+30°»). The long c16s run wraps across lines but keeps its reading order; this is the round-1 m-9 pattern.
- **axe-core**: no serious or critical violations in any state, in ar or en. Only the moderate `heading-order` (round-1 m-11) remains.
- **Other labs (Arabic)**:

  | Lab | Right pick («تحقّق») | Key at slot | Wrong pick (Try step) |
  |---|---|---|---|
  | idmt | Q3 `b`: «صحيح.», `.right`, evidence `idmt.curve` n=1 ok=1 | b | C2 `a`: «ليس تمامًا.», `b` highlighted right, `a` marked wrong |
  | sc | Q2 `b`: «صحيح.», `.right`, `sc.earth` n=1 ok=1 | c | (no quiz on the first Try screen) |
  | 3ph | Q2 `b`: «صحيح.», `.right`, `3ph.power` n=1 ok=1 | b | C1 `a`: «ليس تمامًا.», right `b`, wrong `a` |
  | power | Q2 `b`: «صحيح.», `.right`, `power.cable` n=1 ok=1 | b | C1 `a`: «ليس تمامًا.», right `b`, wrong `a` |

  There were no page errors. The e2e specs for these labs pass with picks by `data-opt`.

## Verdict

All four round-1 Important findings are fixed and verified in the browser:
- C2's and C5's keys no longer appear in earlier solutions.
- The safety card appears only once screen 4 opens.
- Keys are spread 4/4/5, in an order that is stable across reloads, and no option text refers to a position.

The fresh pass found no new Critical or Important problem: no key is visible before its attempt, all keys check out in Python, there is no sideways scroll at 360 px, and axe is clean at serious and critical level. The shared `optionOrder` change grades correctly in idmt, sc, 3ph and power. What remains is Minor, chiefly the reversed «51-SDMS-04» chip (m2-1) and the unit-first "correct" feedback (m2-2).

Converged
