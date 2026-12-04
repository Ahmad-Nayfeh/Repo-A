# Review: load lab (transformer loading in summer heat and EV charging), round 2

Reviewer: independent (Claude Code session), 2026-12-04. Revision: `claude/tayyar-platform` at **af1db4e** (round 1 fixes), tested from a `git worktree` in the scratchpad with `node_modules` symlinked. The main tree had other sessions' uncommitted work, so it was not used. Nothing under `src/` or `tests/` was edited, and nothing was committed.

## How it was checked

- **Build and tests** (worktree at af1db4e)
  - `node scripts/build_docs.mjs && tsc --noEmit && vite build --outDir …/scratchpad/dist`: passed. I ran my own `vite preview` on port 4297 and waited for HTTP 200 before any browser run.
  - `npx vitest run tests/unit tests/baseline tests/golden`: 35 files, 267/267 passed.
  - `bash validation/run_all.sh`: CROSS-CHECK PASSED.
  - `PW_PORT=4297 npx playwright test tests/e2e/load-lab.spec.ts --workers 1`: 5/5 passed. This includes the new 360 px axe tests in ar and en.
  - `git diff 537fffe af1db4e -- src/engine src/data tests/baseline tests/golden`: empty. The game engine, its parameters and the pinned outputs are untouched.
- **Numbers**: my own Python model (`math` only; I did not read the engine's integrator or `check_load.py`). It uses IEC 60076-7 eq. 2 and eq. 3 and Table 5 distribution ONAN. For the day runs it integrates the Annex C differential equations by RK4 at 0.25 min with continuous load, air and EV inputs, over 4 days, keeping the last. Inputs come from `LOAD_SHAPE_SUMMER`, the half-cosine air shape (29.4 / 43.4 °C, minimum at 05:00, maximum at 15:00), and 500 kVA with P0 0.75 kW and Pk 4.7 kW.
- **Browser** (Playwright chromium, one browser at a time; `gs.dev.labs=1`, `gs.mode=student`):
  - **Kit sweep**: all 8 labs that use `Formula` (idmt, sc, 3ph, power, tx, rel, cable, load) × ar/en × 360/390/1280 px. In «جرّب» and «افهم», after answering every screen, I measured each formula's `scrollWidth`/`clientWidth`, `tabindex`, `role` and `aria-label`, the focus ring on focusable ones, and keyboard scrolling. axe was run on `.lab`.
  - **LOAD-I2**: per-character `Range` rectangles of the C4 solution, rebuilt into visual order line by line, at 360/390/1280 px in ar and en, with the solution `<details>` open. I also took a 2× element screenshot at 360 px.
  - **Leak, overflow and axe walk**: 12 runs, covering ar and en at 360 and 1280 px, plus 390 px in both languages. Each run answered every item either wrong or right, and visited the screens either in **natural order (1→4)** or in **reverse order (4→1)**. Each run covers 59 states:
    - from the first load, «افهم», «تحقّق» and both sheets;
    - each screen while locked;
    - before and after every item, with every `<details>` opened after each attempt;
    - each screen once open, with every slider taken to Home and End and every radio checked;
    - «افهم» with E2 filled in;
    - three rounds of «تحقّق» with «سؤال جديد».

    In every state the script dumped `textContent` (minus the options of any quiz still open) and every `aria-label`, `aria-valuetext`, `title` and `alt`. It grepped the dump for the key pattern of **every item not yet attempted** in that run, whatever its screen. It also measured `scrollWidth − clientWidth` and any visible element outside the viewport that is not clipped by a scrolling ancestor, and logged page and console errors. axe ran on every screen (locked and open), «افهم», «تحقّق» and both sheets, at 360 and 1280 px.
  - **Keyboard** (ar, 360 px): C1 was answered with Tab and Enter, and C2 by typing and Enter, after which the gate opened. The K slider was moved with the arrow keys. The readout went to top oil 94.8 °C, hot-spot 115.8 °C and V 7.794 at K = 1.1, 43.4 °C, no kiosk. My model gives 94.79 / 115.76 / 7.80.

---

## 1. Round 1 findings

### LOAD-I1 (Annex C formula box not focusable at 360 px): **fixed**

- **The fix:** `Formula.tsx` measures `scrollWidth > clientWidth + 1` in a layout effect and again from a `ResizeObserver`. A formula that overflows gets `tabindex=0`, `role=region` and `aria-label` (the formula's label). One that fits has none of them.
- **Load lab, measured:**

  | | 360 px | 390 px | 1280 px |
  |---|---|---|---|
  | ar, `F.o` | 320 / 298, focusable | 328 / 328, not focusable | 786 / 786, not focusable |
  | en, `F.o` | 320 / 304, focusable | 328 / 328, not focusable | 786 / 786, not focusable |

  - The other three load formulas fit everywhere and are not tab stops.
  - The focusable box is reached by one Tab from the step bar.
  - It shows a 2 px `--focus` outline (`:focus-visible` matched).
  - The arrow keys and End scroll it to its end (scrollLeft 0 → 22 in ar, 0 → 16 in en). The label reads «خطوة الزيت العلوي (IEC 60076-7 الملحق C)» / "Top-oil step (IEC 60076-7 Annex C)".
- **axe**: no `scrollable-region-focusable` and no serious or critical violation in any of the 12 walk runs, including «افهم» at 360 px in both languages.

### LOAD-I2 (C4's Arabic solution displays a false equation): **NOT fixed** (still Important)

- **The change:** `c4s` (ar) now starts with Arabic: «عدد المضاعفات (107 − 98)/6 = 1.5؛ V = 2 مرفوعة للقوة 1.5 = 2.83.»
- **Why it does not help:**
  - The split comes from `bidi()`. Its `RUN` pattern must start with a letter or digit and does not accept an unbalanced ")". The DOM is therefore still `(<bdi>107 − 98</bdi>)/<bdi>6 = 1.5</bdi>`.
  - The "(", ")" and "/" stay at paragraph level (RTL), so the two isolates are still laid out right to left.
  - The Arabic prefix sets nothing, because the paragraph direction comes from `dir="rtl"`, not from the first strong character.
- **Measured, visual order left to right** (per-character rectangles, solution open):
  - **360 px**: line 1 is «؛ 6 = 1.5/(107 − 98) عدد المضاعفات». Line 2 is «.1.5 = 2.83 مرفوعة للقوة V = 2».
  - **390 px**: line 1 is «V = 2 ؛6 = 1.5/(107 − 98) عدد المضاعفات».
  - **1280 px**: one line, «.1.5 = 2.83 مرفوعة للقوة V = 2 ؛6 = 1.5/(107 − 98) عدد المضاعفات».
  - **The result:** the math island still reads **6 = 1.5/(107 − 98)** in every width. The 2× screenshot at 360 px shows the same thing. English is fine at every width.
- **Why the tests missed it:** no test measures the visual order, and the commit message's "reads as one run" does not hold in the DOM.
- **Scan:** I ran the same `RUN` split over every Arabic string in all labs and looked for two runs separated only by brackets or operators. `c4s` is the only real case. The other hits are a run followed by an Arabic parenthetical, such as «690 V (3 مرات)», and those display correctly.
- **Fix:** make the expression start with a letter, so that the bracket group is inside one run. `RUN` already accepts balanced `( … )` groups after the first character. For example:
  - «عدد المضاعفات n = (107 − 98)/6 = 1.5؛ …», or
  - «عدد المضاعفات 9/6 = 1.5 (لأن 107 − 98 = 9)؛ …».

  A different fix is to let `RUN` begin with a balanced Latin bracket group. That change affects every lab, so rerun the bidi tests afterwards. Also add a unit test in `bidi-strings.test.ts` that no gap between two `<bdi>` runs consists only of brackets and operators. The scan above is that test.

### Round 1 minor findings: status

- **Fixed**:
  - **m-10** (terms): «ثابت زمنه» / «ثابت زمن» are now used, and the header now cites §B7.
  - **m-8** (sun heating): `docs/LIMITS.md` now states it. `dayNote` and the honest note still do not, so m-8 is closed in the docs only.
- **Unchanged** in the code at af1db4e:
  - m-1, solutions giving the next item's method;
  - m-2, degenerate Q1/Q2 draws (the `q1`/`q2` ranges are unchanged);
  - m-3, cues in «افهم» and «للمتقدمين»;
  - m-4, Q6's key is the longest option;
  - m-5, the screen 3 y axis starts at 20 °C;
  - m-6, chip mismatches;
  - m-7, `S.honest` still renders only inside the open gate, and not at all on screen 2;
  - m-9, number and unit wraps;
  - m-11, `heading-order`.

  None of these has become worse.

## 2. The shared `Formula` change in the other labs

All 8 labs were tested in ar and en at 360/390/1280 px, after every screen had been answered.

| Lab | Formulas that become tab stops | Otherwise |
|---|---|---|
| idmt | `F.law` in **ar at 360 px only** (303 / 298 px) | 390 and 1280 px fit; en fits everywhere |
| sc | `F.ik1` (333 px) at **360 and 390 px**, ar and en | `F.ik3` fits |
| 3ph, power, tx, rel | none (all fit: 298/304/328/786 px boxes) | — |
| cable | none (see k-2) | — |
| load | `F.o` at 360 px, ar and en | — |

- **Tab stops:** extra stops appear only where a formula really overflows. Every one of them is labelled, has `role=region`, shows the 2 px focus outline and scrolls with the keyboard.
- **Sideways scroll:** none, in any lab, language or width.
- **No page errors.**
- **axe:** no new violation in any lab. What remains was already there before the change:
  - `heading-order` (moderate) on the quiz `h3`, everywhere;
  - `empty-table-header` (minor) on the IDMT constants table in «افهم». That table's first header cell is empty (`<th />`); this predates af1db4e and does not involve `Formula`.
- **No Critical or Important issue in the other labs.** Three latent kit weaknesses:
  - **k-1 · Minor · A slot change does not trigger a re-measure.** `fit` runs on mount, when `mathml` or `label` changes, and on a resize of the box. Slot text written into a box of fixed width (IDMT's `F.live`, filled from `num(r.Mc)`, `num(r.t)` or `'∞'`) changes `scrollWidth` without any of these, so the tab-stop state can go stale. Today `F.live` fits with a margin (298 / 298 in ar at 360 px), so there is no current defect. **Fix:** call `fit()` at the end of the slot effect as well, or observe the `<math>` child.
  - **k-2 · Minor · `.formula` is an inline `<span>` with no `display` rule.** It is a block box only because its parent in the other labs is a flex or grid container. In the cable lab's «افهم», the formulas sit in a plain `<div>`, so they render inline:
    - `clientWidth` and `scrollWidth` are 0;
    - `overflow-x` has no effect;
    - the padding, border and background are drawn as an inline box.

    All five cable formulas fit today (contents 222 px wide at most in a 300 px column), so nothing overflows. But if one ever does, it would push the page sideways, and the new focus logic would never trigger. **Fix:** add `display: block` (or `inline-block; max-width: 100%`) to `.formula` in `styles.css`.
  - **k-3 · Minor · Two IDMT formulas share one label.** `F.law` and `F.live` both carry «معادلة IEC 60255-151». If both ever overflow at once, the page would have two regions with the same name (axe `landmark-unique`). Today only `F.law` overflows, in ar at 360 px. **Fix:** give `F.live` its own label, for example "… at the current setting".

## 3. Numbers: independent recomputation (all match)

| Item / value | My model | Lab / spec |
|---|---|---|
| R = Pk/P0 | 6.2667 | ✓ |
| C2 and its wrong answers | 106.4 °C; W 98, 88.4, 141.4, 121.4 | ✓ |
| C4 and its wrong answers | 2.8284; lin 2.5, ratio 1.5, upgraded 0.7340, 10-degree rule 1.8661 | ✓ |
| C5 | 19.0 h; averaged temperature 14.270 h | ✓ |
| C8 | 496.89 kVA; 7.4 kW 464.54 | ✓ |
| C9 | 86.020 → 103.000 °C, ratio 7.111 | ✓ |
| E1 | ratio 0.68954; oil 33.424 K; gradient 12.596 K; θh 86.020 °C; V 0.2506 | ✓ |
| E2 | 1.37945; 58.207 K; 24.097 K; 112.304 °C; V 5.220 | ✓ |
| Q5 | after 1 h, oil 28.3 %, gradient 99.9 % (k22·τw = 8 min) | ✓ |
| No-EV July day (peak 0.9, kiosk) | 98.905 °C at 16:42; 0.3482 day | ✓ (98.9, 16:43, 0.348) |
| C7, heatwave +5 K | 103.905 °C; 0.6204 day; ratio 1.78180 = 2^(5/6) | ✓ |
| C10, on arrival | 106.446 °C at 20:10; 0.5922 day | ✓ (106.4, 20:11) |
| C10, managed | 99.034 °C (afternoon peak, 16:40); 0.3672 day | ✓ (99.0) |
| 40 × 11 kW | on arrival 107.26 °C at 20:06; managed 99.02 °C | plausible, not in the spec |
| Screen 1, K = 1.1, 43.4 °C, kiosk | 103.38 / 124.34 °C, V 20.97 | ✓ (round 1's readout) |

The one-minute difference in the peak times comes from my continuous inputs against the engine's per-minute exact step. It is the same difference round 1 reported.

## 4. Fresh pass

### Leaks: natural order clean, out of order not

- **Natural order (1→4)**, 8 runs (ar/en × 360/390/1280, wrong and right):
  - No key of C1–C10 appears before its item's first attempt.
  - This holds in every text, aria and title attribute and SVG title/desc, and in every slider and radio state of every opened screen.
  - «افهم», «تحقّق» and both sheets from the first load carry no key pattern. Round 1's m-3 *cues* (the formula, «الزيت بطيء والملف سريع» and others) are still there; my patterns do not count cues as keys.

### m-12 · Minor (new) · Taken out of order, screens 3 and 4 state the keys of earlier screens (measured)

- **Why this can happen:** the screen chooser is free (radios 1–4). Items are chained within a screen but not across screens, and `docs/labs/load.md` §3 says nothing about the order of screens. The lab opens on screen 1, and nothing links straight to screen 3 or 4 today. Still, "Home charging" is the screen a learner is most likely to jump to.
- **What the reverse walk (4→3→2→1) found**, in ar and en, at 360 and 1280 px:
  - **C3's key, before C3:**
    - In the wrong pass, after C9 option b, `c9w.b` shows «لكن V يتضاعف كل 6 K» / "but V doubles every 6 K".
    - `c9s` gives «2 مرفوعة للقوة 17/6».
    - On screen 3, after C7, `c7w.a` shows «التقادم يتضاعف كل 6 K», and `c7s` shows «2 مرفوعة للقوة 5/6».

    The doubling rule is also C4's method, and it makes C5 a lookup.
  - **C6's exact model key, before C6:** on open screen 4, setting the car slider to 0 (Home) gives the readout «98.9 °C · 16:43» and the plot marker «16:43». Choosing "managed" gives «16:39» and puts the afternoon peak in view. The dashed no-EV hot-spot curve, which peaks after 16:00, is drawn in every state.
  - **C2's key, before C2:** `c10s` prints «106.4 °C» (on arrival). That value coincides with C2's key, so it matches the C2 pattern. `c9s` also gives «103.0 °C عند 1.0» at 40 °C air, which with C1's rule gives 106.4 at 43.4 °C. This is inference rather than a statement of the key.
- **Why Minor:** this is the same class as REL-I1, which was Important. There, the leak sat on the natural path. Here, the learner has to leave the numbered order.
- **Fix:** do one of these:
  - Show screen N's items only after screen N−1 has opened. For example, render a "finish screen N−1 first" note in place of the items. The chooser can stay free for review once all screens are done.
  - Or keep cross-screen keys out of solutions and readouts:
    - change `c9w.b` and `c7w.a` to say "exponentially" rather than "doubles every 6 K";
    - in `c9s` and `c7s`, give the ratio only;
    - hide the time in screen 4's readout and marker until `gs.labload.done.3` includes c6.

  Whichever option is chosen, add a reverse-order case to the e2e leak test.

### m-13 · Minor (new) · Spoken-out exponents render as false equations inside their LTR island (ar)

- **The pattern:** `c4s` «V = 2 مرفوعة للقوة **1.5 = 2.83**», `c7s` «2 مرفوعة للقوة **5/6 = 1.78**» and `c9s` «2 مرفوعة للقوة **17/6 = 7.1**». Each isolated run reads, as an equation, 1.5 = 2.83, 5/6 = 1.78 or 17/6 = 7.1.
- **Measured:** the logical order is kept (per-character check), so the Arabic sentence reads correctly as "2 raised to the power 17/6 = 7.1". But the bold run, isolated and left to right, looks like a statement on its own. The English uses `2^(17/6) = 7.1` and has no such problem.
- **Fix:** write the power as one Latin run, «V = 2^1.5 = 2.83», as Q2's solution already does (`2^${…}`). Or put the result in Arabic: «… مرفوعة للقوة 17/6، أي نحو 7.1 مرة».

### Other checks that passed

- **Overflow:**
  - The largest `scrollWidth − clientWidth` was **0 px** in all 12 runs × 59 states.
  - No visible element lay outside the viewport unclipped.
  - There were no page or console errors.
- **axe:** no serious or critical violation in any state, at 360 or 1280 px, in ar or en. This covers every screen locked and open, «افهم» after E2, «تحقّق» after a round, and both sheets. The only finding is `heading-order` (moderate), m-11.
- **Wrong-answer feedback:**
  - every wrong path in the walk produced its named misconception;
  - every wrong-map value matches my model (§3).
- **Seeded items:** three rounds of «سؤال جديد» in each run, with no NaN, `undefined` or leaked template text.
- **Sources and assumptions:** these are as round 1 found them:
  - limits 120 / 140 °C;
  - the kiosk correction, Table 6 / 2;
  - the 1991–2020 Riyadh normals (29.4 / 43.4 °C);
  - EV energy and windows chipped «افتراض»;
  - balanced phases stated;
  - the paper type stated as assumed.

  Round 1's m-6 chip notes still apply.
- **Keyboard (ar):** C1 and C2 can be answered by keyboard only, the gate opens, and the slider and readout follow (see "How it was checked").
- **Game unchanged:** no diff in `src/engine`, `src/data`, the baseline or the goldens. The baseline and golden suites pass.

## Verdict

- **LOAD-I1 is fixed.** The `Formula` change behaves well across the seven other labs: tab stops appear only where a formula overflows (idmt ar 360, sc 360/390, load 360), each is labelled with a visible focus ring and scrolls by keyboard, and there is no new axe issue.
- **LOAD-I2 is not fixed.** The Arabic prefix does not change how `bidi()` splits the string, so C4's Arabic solution still displays **6 = 1.5/(107 − 98)** at 360, 390 and 1280 px. **Important.**
- **New findings, all Minor:**
  - m-12: cross-screen key leaks when the screens are taken out of order;
  - m-13: spoken-out exponents look like false equations;
  - k-1 to k-3: latent kit weaknesses (no re-measure after a slot change; `.formula` inline outside flex parents; a duplicate IDMT label).
- Every number matches my independent IEC 60076-7 model.

**Not converged** (LOAD-I2 open).
