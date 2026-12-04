# Review round 5: labs convergence check (idmt, sc, 3ph)

Reviewer: independent (Claude Code session), 2026-12-04. Revision: `claude/tayyar-platform` at **39f01e9**. Nothing under `src/` or `tests/` was edited.

How it was checked:
- `npx vite build` passed. `npx vitest run`: 27 files, 167/167 passed.
- `npx vite preview --port 4182`, Playwright (chromium), with `gs.dev.labs=1`, `gs.mode=student` and `gs.lang` set to `ar` or `en` before load.
- **N-I1 sweep** (ar; 360 px and 390 px; two passes, 180 measurements). In every lab, on every step and on every «جرّب» screen, the script did the following and measured after each action:
  - picked an option in every quiz (pass A: first option; pass B: last option), then «التالي»;
  - answered every numeric challenge, wrong twice in pass A; in pass B, right where the key is known (3ph c2, c3, c5, c7, c8; idmt c3; sc c1, c2, c8);
  - pressed every grading, tee-off and mixed-curve check button three times;
  - completed every faded example through the reveal path;
  - opened every `<details>`.
  - Checks: `documentElement.scrollWidth − clientWidth`, any visible element outside the viewport (ignoring scrollable containers), and, for every wrapped `bdi.k-long`, the screen position of each word (reading order).
- **N-I2 walk** (ar and en, 360 px, empty store): 3ph screens in the order 1 → 2 → 3. The script dumped the body text (minus the quiz options), aria-label, aria-valuetext, SVG title/desc/text and the readouts before and after every item, then went back to screens 1 and 2 with C7 still pending, and reloaded.
- **C3**: independent Python (`python3 -I`, no engine), then the browser (ar and en): pre-attempt text and aria dump, each wrong-map value entered, and the solution text.
- `git log` / `git diff 1165678..39f01e9 -- src`. Commits after 1165678: b159008 (docs), d1c8733 (round-3 fixes, game-route performance), 0076d1d (docs), 39f01e9 (D-048).
- No console errors or page errors in any run.

---

## 1. Round-4 items

| ID | Status | Evidence |
|---|---|---|
| N-I1: long runs overflow at 360 px (ar) | **Fixed** | `teach.tsx:22` adds `k-long` to runs of more than 22 characters, and `styles.css:1089` lets them wrap. After every item was answered, every solution shown and every `<details>` opened, the largest `scrollWidth − clientWidth` was **0 px** in 3ph, sc and idmt at both 360 and 390 px, in both passes. No visible element lay outside the viewport. Every wrapped run keeps its words left-to-right on each line, and line order is correct (21 distinct wrapped runs, all in order). Examples at 360 px: «Vab = Va − Vb = √3 · 230.9 V ⏎ ∠+30° = 400 V», «Ia + Ib + Ic = 100∠0° + ⏎ 100∠−120° + 100∠+120° = 0», «Za = Zab·Zca/(Zab + Zbc + Zca) = ⏎ 30·30/90 = 10 Ω», «P = 230.9 × (100 + 80 + 60) = ⏎ 55.4 kW». One sign is misplaced in the C5 solution; that is not a wrapping fault (see N5-I1). |
| N-I2: 3ph answers on screen before first attempt | **Fixed** | **Screen 1, locked:** only the intro, the predict note and C1. C2 and C3 are not rendered, so C3's «400 V» is no longer visible before C1. They appear after C1 (`ThreePhLab.tsx:69`). No readouts, no SVG, aria-labels only «إجابتك». **Screen 1, opened:** the readout has no total-power row (`:84`). Going back to screen 1 (and to screen 2) while C7 is pending shows no 6400 / 6.4 kW anywhere in text, readouts, aria or SVG desc, in ar or en. **Screens 2 and 3:** locked until their items are attempted; no key in text or aria. The gate state survives a reload. The only number repeated before an item is 34.64 A (C2's solution, and the Δ line-current readout on screen 1), which equals C5's key. That is a different quantity that happens to have the same value; it is the known Minor m-4 and is not a leak. |
| idmt C3 at TMS 0.15 | **Fixed / correct** | See §2. |

## 2. idmt C3: independent recomputation

Python: M = 11 369 / 400 = 28.42, capped to 20. t = 0.15 · 0.14 / (20^0.02 − 1) = **0.3401 s**; clearing time = **0.4001 s**.

| Value | Python | Lab (wrong map / key) | Feedback shown (ar / en) |
|---|---|---|---|
| Answer: clearing time, capped | 0.4001 s | `steps(F15, gameFault(2)).clear`, absTol 0.015 | «صحيح. 0.4 s» / "Correct. 0.4 s" |
| Cap missed (M = 28.42), with breaker | 0.3633 s | `0.15·0.14/((I/400)^0.02 − 1) + T_CB` | cap message «نسيت سقف 20·Is…» / "You missed the 20·Is cap…" |
| Relay only (no breaker) | 0.3401 s | `steps(F15,…).t` | «هذا زمن تشغيل المرحّل وحده…» / "That is the relay time alone…" |
| TMS taken as seconds | 0.15, 0.21 | 0.15, 0.15 + T_CB | «TMS ليس زمنًا…» / "TMS is not seconds…" |
| Cap missed and no breaker | 0.3033 s | (not mapped) | generic «ليست قريبة بما يكفي» |

- The wrong-map entries are at least 0.023 s apart from each other and from the key, so absTol 0.015 cannot catch a neighbouring entry.
- The cap-missed 0.363 s matches D-048.
- **Solution text** (ar and en, identical LTR block): «M = 28.42 → 20; t = 0.15·0.14/(20^0.02 − 1) = 0.34 s; + 0.06 = 0.4 s». This is correct.
- **Stem:** ar «…TMS = 0.15 (المنحنى SI وتيار الضبط 400 A كما في اللعبة)…»; en "…TMS 0.15 (SI curve and 400 A setting as in the game)…". The en sub-stem in ar mode is "Same 2 km fault (11 369 A), SI 400 A, TMS 0.15…". These are consistent.
- **Pre-attempt leak check** (ar and en): all four faded examples were completed and every `<details>` opened. Searching the «جرّب» body text and aria for 0.400 / 0.40 / 0.4 s / 0.340 / 0.34 / 0.363 found nothing.
  - E1 and «لاحظ» still show 0.287 s, which is the TMS 0.1 case. Getting from there to 0.400 s takes the ×1.5 TMS scaling, so this counts as a computation, not a copy.
  - The other 0.15 / 0.40 strings (`gNote`, `c4ok`, `c5`, `adv.g5` "0.40 s" for the earth element) belong to other relays and other steps.
  - `tests/e2e/labs.spec.ts` uses 0.363 and 0.400, which match.

## 3. Regressions since 1165678

Nothing new at Critical or Important level came from the changed code:
- `dmath.ts`: the wrap and atan2 fixes. Round 4 verified these.
- `LinPlot` −0 ticks; Phasors mid labels.
- `Game.tsx` / `ThreeView.gpuGlOk`: a 2D default on software WebGL, first run only.
- `NetworkView`: the glow filter is replaced by a `.cable-halo` line, which is defined at `styles.css:401`.
- D-048 lab changes: §1 and §2.

---

## 4. New findings

### N5-I1 · Important · 3ph C5 worked solution: the leading minus of a term is detached and shown on the wrong side (ar)

- **Where:** `src/lab/3ph/strings.ts` `c5s` (ar): «… ؛ تخيّلي: −0.866·80 + 0.866·60 = −17.32؛ …». The cause is in `src/lab/kit/teach.tsx:16`: `RUN` must start with `[A-Za-z0-9…]`, so the leading «−» falls outside the `<bdi dir="ltr">`. In the RTL paragraph it resolves to R and is drawn to the **right** of the isolated block.
- **Measured** (ar, 390 px): the «−» glyph is at x 335–345 px. The run «0.866·80 + 0.866·60 = −17.32» is at x 114–335 px on the same line, so the minus sits after the block's right end, not before «0.866».
- At 360 px the block wraps and the minus lands next to the trailing «=». Screenshot: scratchpad `r5/c5s.png`; full page `r5/3ph-s0-scr1.png`.
- **Failure scenario:** a learner on screen 2 tries C5 (|In| for 100/80/60 A) and opens «الحل خطوة بخطوة». The equation reads «0.866·80 + 0.866·60 = −17.32». That is false: it equals +121.24, and the first term has lost its sign. Someone who correctly wrote −0.866·80 now thinks their own working is wrong, and someone checking the arithmetic cannot reproduce −17.32. This worked solution is the feedback the item exists to give. English is not affected.
- **Same root cause, lower impact** (advanced sheets only):
  - 3ph `adv.acb` «…إزاحة Dyn11 تصبح −30°» renders as «30°» with the minus to its right.
  - idmt `advMixed` «أسوأ هامش −1.707 s» renders as «1.707 s» with the minus to its right.
- **Why tests miss it:** `tests/unit/bidi-strings.test.ts` only flags Latin letters, digits and Ω/φ/θ/∠ outside runs. A sign directly before a run passes.
- **Fix** (any one):
  - let `RUN` begin with an optional sign when it is followed by a digit, e.g. a prefix `[−\-+]?(?=[0-9])`;
  - or rewrite the term as «0.866·(60 − 80) = −17.32»;
  - also add a unit check that no `ar` string has `[−+\-]` immediately before a run.

### Minor

- **m5-1 · A number can be split from its unit, or a complex number from its imaginary part, inside a wrapping long run.** Seen at 360/390 px: «69.3 ⏎ kW», «55.4 ⏎ kW», «1500 ⏎ kVA» (idmt), «16 + ⏎ j12 Ω (|Z| = 20 Ω)» (C3 stem), «0.130 + ⏎ j0.108 Ω/km» (sc). D-048 says short runs never break, but the parts inside a long run can. Using U+00A0 between a number and its unit (and inside «a + jb») in the strings would keep them together.
- **m5-2 · Gate progress is component state, so it is lost on a screen switch.** This was pre-existing; D-048 extends it to C2/C3.
  - Answer C1, go to screen 2, come back: C1 is shown unanswered again, and C2/C3 are hidden until it is answered again. No second evidence is recorded (`evidence.ts` dedupes by item), so this is not a dead end.
  - Likewise, C6 answered on one visit and C7 on another leaves screen 3 locked: in the walk, «S3 opened … locked true». The learner has to answer C6 again.
  - Persisting `done` per screen (like `gs.lab3ph.open.N`) would remove the repeat.
- **m5-3 · `num()` drops trailing zeros in C3's feedback:** «صحيح. 0.4 s» and «= 0.34 s; + 0.06 = 0.4 s». It is correct, but «0.400 s» would match the three-decimal precision of the other idmt times.
- **Still open from round 4, as D-048 lists:** m-1 (sc readouts can be set to item values), m-3 (3ph advanced sheet shows I0 for 100/80/60), m-4 (C2/C5 share 34.64 A), m-5 (no live announcement when a gate opens), m-6 (template strings not in the bidi test), m-7, m-8.

---

## Verdict

- N-I1 is fixed: no sideways scroll anywhere, and wrapped equations keep their order.
- N-I2 is fixed.
- idmt C3 is correct in its key, its wrong map, its solution and its stems (ar and en), and its answer is not visible before the attempt.
- One Important finding: N5-I1. It is pre-existing and outside the D-048 changes, but it falls under check 1's "equations in worked solutions read in the right order". In Arabic, the C5 worked solution shows a term without its minus sign, so the displayed equation is false.

Not converged
