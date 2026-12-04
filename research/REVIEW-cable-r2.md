# Review: cable lab (MV cable sizing), round 2

Reviewer: independent (Claude Code session), 2026-12-04. Revision: `claude/tayyar-platform` at **f282c9d** (round 1 fixes). Testing used a `git worktree` in the scratchpad with `node_modules` symlinked; the main tree (other sessions' uncommitted work) was not used. The build went to its own `--outDir`; my own `vite preview` on port 4318 answered HTTP 200 before any Playwright run. One browser at a time, `--workers 1`. Nothing under `src/` or `tests/` was edited, and nothing was committed.

**Verdict: converged.** All three round-1 Important findings (CABLE-I1, CABLE-I2, CABLE-I3) are fixed and hold in both languages at 360, 390 and 1280 px. The shared bidi change causes no regression in any other lab; it also fixes two strings that displayed wrongly before. There is no Critical and no Important finding. The four new findings are all Minor (m-13 to m-16 below). The round-1 Minor findings deferred in D-062 remain open as recorded.

## How it was checked

- **Build and tests** (worktree at f282c9d):
  - `node scripts/build_docs.mjs && tsc --noEmit && vite build --outDir …/cab2-dist`: passed.
  - `npx vitest run tests/unit tests/baseline tests/golden`: 35 files, 268/268 passed.
  - `bash validation/run_all.sh`: CROSS-CHECK PASSED. For cable this is 108 comparisons over 30 cases, 0 failed.
  - `eslint` on the cable lab, `src/lab/kit`, `engine/cable.ts` and the two cable tests: clean.
  - `PW_PORT=4318 npx playwright test tests/e2e/cable-lab.spec.ts --workers 1`: 5/5 passed.
  - All the other lab e2e specs (`labs`, `3ph`, `power`, `rel`, `sc`, `tx`, `load`) with `--workers 1`: 29/29 passed.
- **Game unchanged.**
  - `git diff 537fffe f282c9d -- src/engine/sim.ts src/engine/thermal.ts src/data/params.ts tests/baseline tests/golden` is empty.
  - The only engine and data changes are additions to `src/engine/cable.ts` (`screenCheck`) and `src/data/cables.ts` (`CAB.SCC_screen`).
  - Nothing outside `src/lab/cable` imports `engine/cable`.
  - The baseline and golden tests pass.
- **Numbers.** I re-derived them with my own Python model (`math` only), working from `params.ts` `PROTECTION` and IEC 60949 (§2).
- **Browser** (Playwright chromium, `gs.dev.labs=1`):
  - **Leak, axe and overflow walk.** Eight runs:
    - ar and en at 360 px, wrong answers;
    - ar and en at 390 px, right answers;
    - ar at 360 px and en at 1280 px, in **reverse order** (3 → 2 → 1 → 4);
    - ar and en at 1280 px, natural order.

    Every run first visits screens 4, 3, 2 and 1 while they are locked. Before each of C1–C10, the script dumps the following and matches them against the key patterns of every item not yet attempted:
    - «جرّب», with the options of unanswered quizzes removed and hidden parts included;
    - «افهم» and «تحقّق»;
    - both sheets;
    - every aria-label, aria-valuetext and title.

    The C9 pattern now also covers the new texts: «العطل الأرضي وحده يمرّ», "against the screen", «يُقارن بالشاشة» and "hardly flows". After each screen opens, the script reopens screen 4 to check its lock. It also moves every slider to End and Home and checks every radio. axe (serious or critical) runs on every screen in every state, on «افهم», «تحقّق» and both sheets. Sideways scroll and off-viewport elements are measured throughout.
  - **I3 targeted runs** (en/ar × 360/390/1280). I read the plot's dot positions and classes, the legend, the colours, the aria-label, the readouts and both status lines at six (Ik, Ie) pairs, and for 240 mm².
  - **I2.** I rebuilt the visual order from per-character `Range` rectangles at 360, 390 and 1280 px (Arabic), for every block of every screen with solutions open, «افهم», «تحقّق» and the sheets.
  - **Kit regression sweep.** All seven other labs (idmt, sc, 3ph, power, tx, rel, load) in Arabic at 360 and 1280 px, with every gate opened through storage, every step and screen, and `<details>` open. In each state the sweep checked:
    - any text node made only of operators between two `<bdi>` runs;
    - the visual order of every block containing ≈ ≠ ± ÷;
    - sideways scroll;
    - axe serious or critical;
    - page errors.

    A targeted run covered the only other changed string that is rendered, sc's C10 option.
  - **Keyboard** (ar, 360 px):
    - C1–C3 were answered by keyboard, and the gate opened. The ground slider moved Iz from 293.2 A to 262.3 A.
    - On screen 3, C7–C9 were answered by keyboard. Tab reached the earth-fault slider, and two presses of ArrowRight (1 → 2 kA) moved the earth time from 0.422 s to 0.323 s and the screen withstand from 10.78 kA to 12.31 kA, with aria-valuetext "2 kA".

**Sweep results:** no leak pattern matched in any run, axe found no serious or critical violation, nothing scrolled sideways, and there were no page errors.

---

## 1. Round 1 findings

### CABLE-I1 (screen 4 a calculator for C2/C3): **fixed**

- **The fix.** `Screen4` renders only «locked4» until `screenOpen(1..3)`. The C10 stem, the inputs, the controls and the table all wait.
- **Measured in all eight runs**, including both reverse-order runs:
  - From a fresh state, screen 4 shows `locked4` with no table, no C10 and no slider.
  - After screens 1 and 2 (or 3 and 2) are opened, it is still locked.
  - Only when the third of screens 1–3 opens does the design task appear.
  - «293.2» and «234.5» are never visible before C2 and C3. No leak pattern matched on screen 4 in any state.
- **The note.** «locked4» says why the task waits and names no value. It is axe-clean at 360 and 1280 px in both languages.

### CABLE-I2 (the Arabic «ΔU ≈ …» split at ≈): **fixed**

- **C5 stem, visual order (left to right, per-character rectangles).**
  - **1280 px:** one LTR island, «ΔU ≈ √3·I·L·(R cosφ + X sinφ)».
  - **390 px:** line 4 ends with «ΔU ≈», and line 5 begins (at its right edge) with «√3·I·L·(R cosφ + X sinφ)».
  - **360 px:** line 5 ends (left edge) with «ΔU ≈ √3·I·L·(R», and line 6 begins (right edge) with «cosφ + X sinφ)».

  The equation now reads in its own order across the wrap. "≈ ΔU" no longer sits inside the bracket.
- **Same check on the other strings:**
  - u[1] «افهم»: same result at all three widths.
  - c7s: «√2 ≈ 1.41».
  - u[2]: «250 °C: k ≈ 94.5».
- **The new unit test** (operator between two runs) and the `≈ ≤ ≥ ≠ ± × · ÷` cases are in `tests/unit/bidi-strings.test.ts` and pass.

### CABLE-I3 (screen check with the wrong current and time): **fixed; the physics re-derived and consistent**

**My model.** The inputs are the game's `PROTECTION`: phase SI, Is 400 A, TMS 0.1; earth SI, Is 150 A, TMS 0.1; M capped at 20 (`protection.ts` `M_CAP`); breaker 0.06 s. On a single-line-to-ground fault both elements see Ie. The trip time is the faster element plus the breaker, which is what `sim.ts` `doTrip` uses as `tClear`. The screen limit is 7.0/√t kA.

| Ie (kA) | Earth element + breaker | Phase element + breaker | t used | Screen limit 7.0/√t | Verdict | Lab (en/ar, 360–1280) |
|---|---|---|---|---|---|---|
| 0.5 | 0.63444 s | 3.190 s | 0.634 s | 8.788 kA | pass | 0.634 s, 8.79 kA, pass ✓ |
| 1.0 | **0.42202 s** | 0.817 s | 0.422 s | **10.775 kA** | pass | 0.422 s, 10.78 kA, pass ✓ |
| 2.0 | 0.32330 s | 0.488 s | 0.323 s | 12.311 kA | pass | 0.323 s, 12.31 kA (keyboard run) ✓ |
| 3 to 15 | 0.28674 s (M = 20 cap from 3 kA) | from 8 kA, also 0.2867 s | 0.287 s | 13.072 kA | fails above **13.072 kA** | 13 → pass, 13.5 and 15 → "does not withstand" ✓ |

- **The earth element** is always the faster one, because it has the same curve and TMS with a lower pickup. The label «SI، 150 A، TMS 0.1، مع القاطع» is therefore accurate.
- **IEC 60949, adiabatic copper screen, 80 → 250 °C:** K = 226, β = 234.5, so K·√ln(484.5/314.5) = **148.57 A/mm² for 1 s**.
  - This matches the catalogue's "Is = 0.148 × q", re-found in `scc.txt` (THERMAL SHORT-CIRCUIT CURRENT RATINGS).
  - The catalogue's three-core aluminium row "300/25 … 384" (unarmoured, in ground) is confirmed. 0.148 × 25 = **3.71 kA**, so the new «للمتقدمين» sentence and the `CAB.SCC_screen` D chip are honest.
  - 7.0 kA corresponds to 47.1 mm² of copper, which fits the 240/50 cable that the A chip names.
  - Even with 3.7 kA, the 1 kA fault passes: the limit at 0.422 s is 5.70 kA. The sentence "passes with either value" is correct.
- **Plot, legend, status and note: consistent.** Measured in every language and width:
  - **Phase-fault dot** (class c2, amber) at (clearing-time slider, Ik). The legend reads "Phase fault (against the conductor)". The conductor curve is c1 (blue, solid).
  - **Earth-fault dot** (class c3, red) at (t_earth, Ie). At 1 kA it sits at x = 0.422, far below the dashed red screen curve. The legend reads "Earth fault (against the screen)".
  - **Moving Ik to 18 kA** moves only the amber dot. The screen verdict stays "The screen withstands this earth fault", and the earth time stays 0.422 s.
  - **For 240 mm²** the screen curve, the earth dot, the Ie slider, the note and the screen readout are all absent. The phase dot and the conductor status remain.
  - **Readouts.** The phase readout is now labelled "…time for a phase fault at this current". The earth time and the screen withstand have their own rows.
  - **The note** «تيار العطل الأرضي وحده يمرّ في الشاشات… لا يُقارن بمنحنى الشاشة» is shown under the plot.
- **No new key leak.**
  - Before C9's attempt, `scr-note`, `dot-e`, `ie3` and the plot are all absent, at every width and in both languages.
  - The new texts are inside the screen 3 gate (`scr-note`, `dot-e`, the legend and `etL`) or behind `o(3)` (`adv.sc` and the `CAB.SCC_screen` chip).
  - The extended C9 pattern never matched before C9's attempt.
- **Tests.** `check_cable.py` restates the check independently (np) and against the printed 0.422 s / 10.8 kA. The unit test pins 0.42202 s, 0.63444 s and the 13 / 13.5 kA boundary.

## 2. The bidi change in the shared kit: no regression

- **String level.** I split every Arabic string in all eight labs' string modules and `CB` (1466 strings) with the old and the new `BIDI_RUN`. Only **7** strings change:
  - 6 in cable: c5, u[1], c7s, u[2], and two «±5 %» strings;
  - 1 in sc: C10 option a, «3I₀ نحو 36 kA ÷ 34.5».

  In every one of them, the change joins two runs that had an operator between them, or a sign onto its number.
- **Other Arabic strings with ≈ ≠ ± ÷ in `src`.** The operator is either between Arabic words, or already inside a balanced Latin bracket group, so the string is unchanged:
  - sc `sqrt3`;
  - power «الذروة ÷ √2», and «(Ssc ≈ 16.7 MVA)» inside a bracket group;
  - rel w18 «(÷ 60)»;
  - the `data/constants.ts` chips «SEC ±5 %» and «±10 %: IEC…»: the operator now joins its run, which is an improvement. These chips are not rendered by any lab.
  - `career/sldCases.ts` does not go through `bidi()`.
- **Rendered.**
  - sc C10 option a: before the change it showed as «34.5 ÷ 36 kA». It is now **«36 kA ÷ 34.5»** at 360 and 1280 px, the same as the English. This is a fix, not a regression.
  - In the seven other labs (Arabic, 360 and 1280 px, every gate opened, every step and screen):
    - there is no operator-only gap between two `<bdi>` runs;
    - nothing scrolls sideways;
    - axe finds no serious or critical violation;
    - there are no page errors.
  - All 29 e2e tests of the other labs pass.

## 3. Fresh full pass

- **Numbers.** All round-1 values are confirmed again by my model:
  - C2 293.15 A, C3 234.52 A;
  - C5 2.5212 % (full phasor 2.5218 %), C6 2.380 km;
  - k = 94.484;
  - the phase time at 11.369 kA is 0.28674 s, and C8 is 64.433 mm²;
  - E1 255.24 A, E2 1.1851 %, E3 112.26 mm²;
  - C10: 188.27 A, minimum section 113.35 mm², key 240 mm².

  The round-1 m-1 correction is now right: 240 mm² gives Δu = 152.44 V / 13 800 V = **1.1046 % → 1.10 %**, and c10s and the spec both print 1.10.
- **Leaks.** In screen order 1 → 4 and in reverse, no text, aria, plot or sheet shows a key before its first attempt (see "How it was checked").
- **Arabic reading order.** I2 and every block with ≈ ≠ ± ÷ read in order, apart from m-15 below.
- **Keyboard.** It works; see "How it was checked".
- **axe and overflow.** Clean at 360, 390 and 1280 px in both languages.
- **Sources and chips.**
  - `CAB.SCC_screen` (D, derived from catalogue pp. 82 and 155) sits next to `CAB.screen` (A). Both statements are true against the catalogue text.
  - The terms fixes of round-1 m-9 are in place: «الشاشة المعدنية», «التصنيف الدوري», «مقاومة تأريض التعادل (NER)» and «معامل فقد حمل يومي 0.8».
  - The y-axis labels from m-11 read «Iz (A)» and «Δu (%)».
- **Game.** Unchanged (see "How it was checked").

## 4. Findings

There are no Critical and no Important findings.

### Minor (new in this round)

- **m-13 · Plot 3 legend: the screen curve and the earth-fault dot have identical swatches.**
  - The legend draws every entry as a short solid bar. "Screen (game, assumed)", the dashed red curve, and "Earth fault (against the screen)", a red dot, are both shown as the same red bar.
  - "Phase fault", a dot, is shown as a bar too.
  - A reader cannot tell from the legend which red mark is the curve and which is the dot. The dashed style of the curve is not shown in its swatch.
  - **Fix:** give dot entries a round swatch and dashed series a dashed swatch (kit `LogLog`/`LinPlot` legend). Or rename the curve entry «حدّ الشاشة 7.0/√t (افتراض)».
- **m-14 · Plot 3 title and Arabic aria-label.**
  - The title, which is also the start of the aria-label, still reads «أكبر تيار يتحمّله الموصل مقابل زمن الفصل» ("…the conductor withstands…"). The plot now also carries the screen curve and the earth-fault dot.
  - The `desc` part of the aria-label is hard-coded English even in Arabic: «… 52.64 kA for 0.29 s; phase fault 11.37 kA; earth fault 1 kA for 0.422 s, screen 10.78 kA». The fix added "phase fault", "earth fault" and "screen" to the English words "at" and "for" that screens 1–3 already had.
  - Other labs build `desc` with `tx()` (for example load, idmt and power).
  - **Fix:** use a title such as «تحمّل الموصل والشاشة مقابل زمن الفصل», and build `desc` from `tx()` strings (`S.dotPh`, `S.dotE`, `S.scrAtL`).
- **m-15 · «TMS 0.1» wraps apart in the new readout label at 360 and 390 px (Arabic).**
  - `etL` «زمن العنصر الأرضي لهذا التيار (SI، 150 A، TMS 0.1، مع القاطع)» is rendered in a `<dt>`.
  - The kit's `white-space: nowrap` for short runs covers only `.lab-body p`, `h3` and `.k-opt` (`styles.css:1089`), not `dt`.
  - Measured: «TMS» ends one line, and «0.1،» starts the next. The order is right, but the number is separated from its name.
  - **Fix:** add `.k-readout dt bdi` (or `.lab-body bdi:not(.k-long)`) to the nowrap rule.
- **m-16 · Note, not a defect: the phase-fault dot still sits above the dashed screen curve at large Ik** (for example 18 kA at 0.29 s).
  - The legend «(يُقارن بالموصل)», the note and the separate status lines now say plainly that it is not compared with that curve. The verdicts are correct.
  - Recorded only, in case the owner prefers to draw the screen curve lighter.

### Minor carried over from round 1 (deferred in D-062, still present at f282c9d)

- m-2: Q1 draws where the sum of the reductions is close to their product; Q3 with t = 1.0 s.
- m-4: C8 and C10 use the c = 1.0 current and the main-protection time without saying so.
- m-5: C10's wrong-answer map has no entry for 95 mm², and the stem does not say the second circuit is equally loaded.
- m-6: chips repeat «افتراض».
- m-7: 40 °C applies on hard networks too.
- m-8: the C6 verdict wording.
- m-10: the C9 key is the longest option.
- m-12: a note only.

## Reproduction

The scripts are in the session scratchpad (not committed):

- `cab2pw/walk.cjs`: the leak, axe and overflow walk, with the locked pre-visit and the screen-4 lock checks;
- `cab2pw/i3.cjs`: the plot, legend, readouts and status;
- `cab2pw/bidi.cjs <out> <width>`: visual order;
- `cab2pw/labs.cjs`: the kit regression sweep of the seven other labs;
- `cab2pw/sc10.cjs`: the sc C10 option;
- `cab2pw/kb.cjs` and `cab2pw/kb3.cjs`: keyboard;
- `cab2pw/runs.ts`: old against new `BIDI_RUN` over every Arabic string;
- `cab2model/i3.py`: the independent screen check, IEC 60949 and SI times.
