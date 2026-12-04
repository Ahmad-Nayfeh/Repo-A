# Review: load lab (transformer loading in summer heat and EV charging), round 3

Reviewer: independent (Claude Code session), 2026-12-04. Revision: `claude/tayyar-platform` at **592de68** (round 2 fixes: `c4s`, `c7s`, `c9s` in Arabic). I tested from a `git worktree` in the scratchpad with `node_modules` symlinked, built into my own `--outDir`, and ran my own `vite preview` on port 4391. I waited for HTTP 200 before any browser run and ran one browser at a time. Nothing under `src/` or `tests/` was edited, and nothing was committed.

## How it was checked

- **Build and tests**
  - `build_docs`, `tsc --noEmit` and `vite build` passed.
  - `vitest run tests/unit tests/baseline tests/golden`: 35 files, 267/267 passed.
  - `PW_PORT=4391 playwright test tests/e2e/load-lab.spec.ts --workers 1`: **5/5 passed**.
  - `git diff af1db4e 592de68 -- src tests` changes `src/lab/load/strings.ts` only (3 lines).
- **Visual order, measured with per-character `Range` rectangles**, not with screenshots:
  - **Runs:** Arabic at 360, 390 and 1280 px, with four passes at each width: every quiz answered with option a, then with b, then with c, then with the right answer. Every challenge received each of its wrong-map values and then the key. That makes 12 runs and 52–72 states each.
  - **In every state:**
    - every `<details>` was opened;
    - every block under `.lab` and the open sheet was rebuilt into visual lines;
    - every Latin/number expression in it was checked for left-to-right order on each line, and for top-to-bottom order across a wrap. An expression here is a non-Arabic stretch, split at unbalanced brackets, with a wrapping bracket pair stripped. About 1,000–1,600 expressions were checked per run.
  - **What the states cover:**
    - the stems and options;
    - the wrong-answer feedback and the solutions of C1–C10;
    - «افهم» (from the first load, and with E2 filled in);
    - «تحقّق» (Q1–Q4 over three «سؤال جديد» rounds, with their LTR solutions; Q5/Q6 with each option);
    - «للمتقدمين» and «في شبكتك» (at the first load and at the end);
    - the readouts at slider Home/End and at every radio.
  - **SVG plot text** was measured separately with `getExtentOfChar`.
- **Regression walk** (same script, plus English at 360/1280 px, passes a and right):
  - **Leaks:** in natural screen order 1→4, the key pattern of every item not yet attempted was checked in `innerText`, `aria-label`, `aria-valuetext`, `title`, `alt` and SVG title/desc. The options of a quiz still waiting for its answer were left out. Screens 1–4 were also checked while locked, and the sheets, «افهم» and «تحقّق» at the first load.
  - **Page width:** `scrollWidth − clientWidth` was measured, and any visible element outside the viewport that is not clipped by a scrolling ancestor was logged.
  - **axe** (on `.lab` or the open sheet) ran at 360 and 1280 px in both languages. It covered each screen locked and open, «افهم», «تحقّق» and both sheets.
  - **Errors:** page and console errors were logged.

## 1. LOAD-I2 (C4's Arabic solution displayed a false equation): **fixed**

The DOM now isolates `n = (107 − 98)/6 = 1.5` as one `<bdi>` run. `RUN` starts at `n` and accepts the balanced `(107 − 98)` group. `V = 2.83` is a second run, and the spoken power sits in an Arabic parenthetical.

Visual lines, left to right, with each solution open. The probes were C4 after a wrong entry and after the key, C7 after a and after b, and C9 after a and after c. They gave the same lines.

| | 360 px | 390 px | 1280 px |
|---|---|---|---|
| `c4s` | «؛n = (107 − 98)/6 = 1.5 تافعاضملا ددع» / «.)1.5 ةوقلل ةعوفرم 2 يأ( V = 2.83 ـف» | «ـف ؛n = (107 − 98)/6 = 1.5 تافعاضملا ددع» / «.)1.5 ةوقلل ةعوفرم 2 يأ( V = 2.83» | one line: «.)1.5 ةوقلل ةعوفرم 2 يأ( V = 2.83 ـف ؛n = (107 − 98)/6 = 1.5 تافعاضملا ددع» |
| `c7s` | «… في 1.78 (أي 2 مرفوعة للقوة» wraps before «5/6)» | wraps after «5/6)» | one line |
| `c9s` | «86.0 °C», «103.0 °C», «0.8», «1.0», «+17 K», «7.1», «17/6» each intact | same | wraps before «17/6)» |

- **Reading the table:** the visual strings are left-to-right glyph order, so Arabic appears reversed and a logical «(» shows as «)». The math reads correctly in every case: **n = (107 − 98)/6 = 1.5** and **V = 2.83**. The Arabic sentence reads in the right order.
- **No equation is split across directions.** The `7.1 مرة (أي 2 مرفوعة للقوة 17/6)` and `1.78 (أي … 5/6)` parentheticals wrap only at Arabic word boundaries.
- **m-13** (spoken-out exponents read as false equations «1.5 = 2.83», «5/6 = 1.78», «17/6 = 7.1»): **fixed** in all three strings. No LTR island now contains a false `=`.

## 2. Sweep of every rendered Arabic string

- **Clean:** every equation in a stem, solution or wrong-answer note, in «افهم» and in «تحقّق» reads left to right at all three widths, in all four passes. This includes:
  - `c2s`;
  - `c5s` «L = 2 × 4 + 22 × 0.5 = 8 + 11 = 19 h»;
  - `c8s` «|S| = √(450² + 210.7²) = 496.9 kVA»;
  - `kioskNote` «15/2 = 7.5 K»;
  - the `w4*` notes;
  - the E1/E2 step formulas;
  - the Q1–Q4 LTR solutions.
- **Measured defects:** the measurement found the two defects below. The other hits were harmless and are listed after them.

### LOAD-I3 · Important (new) · «للمتقدمين» shows «τo = 180 min» as «o = 180 minτ» (ar, all widths)

- **What is shown:** `S.adv.tau` (ar) contains «ثابت زمن الزيت τo = 180 min، وثابت زمن الملف τw = 4 min».
- **Why:** `RUN` in `src/lab/kit/teach.tsx` has no `τ`, neither in its first-character class nor in its body class. The isolate therefore starts at `o`, and the lone `τ` stays at paragraph level. Greek letters are strong L, but the isolate counts as a neutral between `τ` and the Arabic that follows, so it is laid out right to left relative to `τ`.
- **Measured, visual left to right:**
  - 360 px, line 3: «،o = 180 minτ تيزلا نمز تباثو»;
  - 360 px, line 4: «،w = 4 minτ فلملا نمز تباثو»;
  - 390 and 1280 px show the same «o = 180 minτ» and «w = 4 minτ».
- **The result:** the symbol is split from its subscript and drawn after the unit. A reader cannot recover «τo» or «τw».
- **Why Important:** this is the same class as LOAD-I2 and CABLE-I2, a parameter equation drawn in the wrong visual order. It is shown at every width, and it is the only place in the lab that names the two time constants by symbol. The impact is lower than LOAD-I2: the sheet is optional reference text, no graded answer depends on it, and the values 180 min and 4 min stay correct. If the owner rates «للمتقدمين» text below the Important bar, this drops to Minor, and the lab is otherwise converged.
- **Fix:** add `τ` to both character classes of `RUN`. `τ` appears in no other lab's Arabic strings, so this cannot change any other lab. Then add a unit test that every non-Arabic letter used in any Arabic lab string belongs to `RUN`'s class. A local alternative: write «ثابت زمن الزيت (τo) …» so that `τo` is its own run. That is fragile, so the kit fix is better.

### Minor (brief)

- **m-14 · `§` breaks a source chip:**
  - **Where:** `LD.secRise` reads «SEC 51-SDMS-04 §5.2.9» and is shown on screens 1 and 2 and in both sheets. It displays as «5.2.9§ SEC 51-SDMS-04» at all widths, because `§` is not in `RUN`.
  - **Effect:** the RTL reading order is still correct (spec, §, clause), but the citation reads wrongly as a Latin string.
  - **Scope:** this is kit-wide. The `TR` chips «§5.2.7» and «§5.2.8» (`src/data/constants.ts` l. 61, 66) behave the same in the transformer lab.
  - **Fix:** add `§` to `RUN`'s body class.
- **m-15 · Two SVG axis labels read in reverse order:**
  - **Cause:** plot text in SVG resolves as `direction: ltr`, which I measured.
  - **Effect:** `xK` «الحمل K» is drawn as «K» to the right of the Arabic, so it reads RTL as «K الحمل». `xTh` «النقطة الأسخن (°C)» puts «(°C)» on the right, so it reads unit-first.
  - **What already works:** the y labels (`yT`, `yTemp`) were already written «(°C) …» to compensate.
  - **Fix:** write `xTh` like `yT`, or set `direction="rtl"` (or `unicode-bidi: plaintext`) on Arabic `.axis` text in `LinPlot`.
- **Short runs wrap inside the sheets:**
  - **Where:** in the «للمتقدمين» sheet at 360/390 px, «y = 1.6» and «k22 = 2» wrap mid-run, for example «y» at the end of one line and «= 1.6» at the start of the next.
  - **Cause:** the rule `.lab-body p bdi { white-space: nowrap }` does not reach `dialog.sheet`, because the sheet is not inside `.lab-body`.
  - **Severity:** this is the same family as m-9.
  - **Fix:** extend the selector to `.sheet-body p bdi`.
- **Hits I checked and rejected:**
  - «مجموع V × الزمن»: the operand is Arabic, so it reads correctly from right to left;
  - `c2s` plus its chip: the sentence period sits correctly at the left;
  - «(tests/golden).»: a mirrored bracket pair.

## 3. Round 2 checks: no regression

- **Leaks, natural order 1→4:**
  - **Result:** no key of C1–C10 appeared before its item's first attempt. This held in ar (12 runs) and en (4 runs), in every state, attribute and slider or radio position.
  - **Locked screens and first load:** screens 1–4 while locked, and the sheets, «افهم» and «تحقّق» at the first load, carry no key pattern.
  - **One false positive:** my C3 pattern `يتضاعف` matched `c1w.b` «ولا يتضاعف بارتفاع الهواء» ("does not grow with the air"). That is not C3's key, "doubles every 6 K".
  - **Reverse order (m-12):** known and deferred, so it was not re-measured.
- **axe:** no serious or critical violation in any state, at 360 or 1280 px, in ar or en. The only finding is `heading-order` (moderate) on the quiz `h3`, which is m-11 and unchanged.
- **Sideways scroll:** `scrollWidth − clientWidth` was **0** in all 16 runs. No visible element lay outside the viewport unclipped. There were no page or console errors.
- **load e2e spec:** 5/5 passed. Unit, baseline and golden suites: 267/267 passed. The engine, data and pinned outputs are unchanged since round 2.
- **Other round 2 Minor items** (m-1 to m-11, k-1 to k-3): the code they refer to did not change in 592de68.

## Verdict

- **LOAD-I2: fixed.** C4's Arabic solution now reads **n = (107 − 98)/6 = 1.5** and **V = 2.83** at 360, 390 and 1280 px.
- **m-13: fixed.** C7 and C9 no longer show false equations either.
- **No regression** in gate leaks (natural order), axe, sideways scroll or the e2e spec.
- **The sweep of every rendered Arabic string found one new expression in the wrong visual order:**
  - **LOAD-I3 (Important):** «τo = 180 min» and «τw = 4 min» in «للمتقدمين» display as «o = 180 minτ» and «w = 4 minτ», because `τ` is missing from `RUN`. The fix is one character class plus a unit test.
- **New Minor items:**
  - m-14: `§` in source chips;
  - m-15: two SVG axis labels;
  - short-run wraps in the sheets.

**Not converged**, on LOAD-I3 alone. If the owner rates «للمتقدمين» text as Minor, the lab is converged.
