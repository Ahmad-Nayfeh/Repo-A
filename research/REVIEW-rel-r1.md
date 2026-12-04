# Review: rel lab (reliability indices and FLISR), round 1

Reviewer: independent (Claude Code session), 2026-12-04. Revision: `claude/tayyar-platform` at **78ce3b4**, tested from a `git worktree` in the scratchpad. The main tree had other sessions' uncommitted work (an RMU explorer, a load lab), so it was not used. Nothing under `src/` or `tests/` was edited.

## How it was checked

- **Build and tests** (worktree at 78ce3b4)
  - `npx vite build --outDir …/rel-r1-dist`: passed. Preview on port 4187.
  - `npx vitest run tests/unit`: 26 files, 193/193 passed.
  - `npx vitest run tests/baseline tests/golden/reliability.test.ts tests/unit/replay.test.ts`: 7/7 passed. The commit does not touch `tests/baseline` or `tests/golden`, so the pinned game outputs are unchanged.
  - `bash validation/run_all.sh`: CROSS-CHECK PASSED (reliability: 1033 comparisons over 61 cases, 0 failed).
  - `PW_PORT=4187 npx playwright test tests/e2e/rel-lab.spec.ts`: 4/4 passed.
- **Engine refactor**: read `git show 78ce3b4 -- src/engine/sim.ts` and `src/engine/reliability.ts`. See §1.
- **Numbers**: my own Python model of the ring (written before reading `check_rel.py`, no engine import) recomputed every value. Values the lab exposes were also dumped through an esbuild bundle of `model.ts`. See §2.
- **Browser** (Playwright, chromium, one browser at a time, `gs.dev.labs=1`, `gs.mode=student`).
  - **Leak walk and overflow sweep**: ar and en, at 360 and 390 px, once answering wrong and once answering right (6 runs, 84 measurements each). Before each item the script dumped the body text, every aria-label, the SVG text and any open sheet, with the options of the unanswered quiz removed. The dumps were grepped for the key of every item (C1–C11, E2, Q2, Q4). After the gate opened it went through every mode, breaker, fault and load radio and all six FLISR stages, then «افهم» (E1, E2, C11), three rounds of «تحقّق» and both sheets.
  - **Bidi**: Arabic at 360 px. Every mixed Arabic/Latin block in every state was rebuilt in visual order from per-token `Range` rectangles. The timeline was checked on a screenshot.
  - **axe-core**: every screen locked and open, after the FLISR stepping, «افهم», «تحقّق» and both sheets, in each run.
  - **Keyboard**: in Arabic, C1–C3 answered by keyboard only; the mode radios moved with the arrow keys; the FLISR stepper driven with Enter.

---

## 1. Engine refactor: the game's behaviour is identical

`Simulation.cml(thresholdMin, merge)` now builds `{customers, intervals}` per load and calls `customerMinutes(groups, thresholdMin * MIN, merge, MIN)`. Against the old private loop:

- The interval list is built the same way: a copy of the outages, plus `[off, t]` while the load is still off.
- The threshold is the same: `thresholdMin * MIN`.
- The merge rule is the same: `a - last[1] < thr`.
- A segment counts under the same rule: `d >= thr`.
- The arithmetic is the same: `cml += customers * d / MIN`, in the same order.
- `ci` is added once per interrupted load, as before.

The callers are unchanged: Ofgem 3 min with merge, and IEEE 5 min + 1e-9 without merge (`sim.ts:780–781`). The baseline, golden and replay tests pass. **No behaviour change.**

## 2. Definitions and numbers (independent recomputation: all match)

| Item | Python | Lab / spec |
|---|---|---|
| NT | 600 | ✓ |
| Screen 1, manual off-times | A1/A2 60, A3/A4 77 min; CMI 21240; SAIDI share 35.40; ENS 2535.0 kWh | ✓ |
| Screen 1, remote | 9 / 13 min; CMI 3360 | ✓ |
| Screen 1, FLISR | 0.625 / 0.875 min; 0 sustained; 320 to MAIFI | ✓ |
| C2 key and wrongs | 21240; W-02 24640, W-03 19200, W-04 12000 / 9240, W-05 21920 | ✓ (all > 2 % apart) |
| Year, manual, no breaker / breaker | SAIDI 270.867 / 199.733; SAIFI 2.733 / 1.733; CAIDI 99.10 / 115.23 | ✓ |
| Year, remote | 143.933 / 134.800; 2.733 / 1.733; 52.66 / 77.77; ENS 14.54 MWh | ✓ |
| Year, FLISR | 120.0, 0.400, CAIDI 300 (both); MAIFI 2.333 / 1.333 | ✓ |
| C4 solution | SAIFI −36.6 % ("−37 %"); SAIDI −6.3 % ("about 6 %") | ✓ |
| C5 key and wrongs | 143.93; W-08 52.66, W-09 2.733 and 23.99 | ✓ |
| C6 solution | 2.73 → 0.40, 143.9 → 120, CAIDI 52.7 → 300 | ✓ |
| C9 / C10 (peak, cable A1–A2) | B 170 A; all moved 305 A (W-13 135 / 170, W-14 350); A3.L opened; A3 + A4 moved, 245 A; A2 (120 customers) off until repair | ✓ |
| Night, cable A1–A2 | all moved, 189.1 A | ✓ |
| Other FLISR cases | Cable CB–A1 peak: A1 and A2 left off, 245 A; night 217 A. A2–A3: 245 / 151.9 A. A3–A4: 215 / 133.3 A | ✓ |
| C11 | SAIFI 0.1; MAIFI 0.125; W-16 0.225, 0.025, W-17 0.444 | ✓ |
| E1 / E2 | 63000, 6.3, 0.06, 105 / 21300, **10.65**, 0.23, **46.30** | ✓ |
| Q1 / Q3 seeded spaces | Q1: the momentary term 4a is ≥ 6.6 % of the key in every draw; W-15 divides by ≤ 310 against NT ≥ 1000. Q3: the wrongs differ by ×1/√3, ×1/0.85 and ×60 | separated in every draw |

My first Python model differed on the manual year, by 1200 customer·min on the cable B2–B1 event. **The engine is right and my model was wrong.** The NOP switch is A4.R, so for a feeder-B fault the crew has to walk one hop further, to A4. The engine does this (`nopSite = nop + 1` in the B view).

**FLISR logic is correct.**

- The FPIs flag from the tripping device up to the fault.
- Isolation opens the switches at both ends of the cable.
- Upstream supply returns by reclosing the tripping device: the CB, or the mid breaker when it is fitted. The upstream set is empty when the fault is right after the device (`noUp`).
- Downstream supply returns through the NOP, after a capacity check on the other feeder's head current against 300 A.
- Downstream RMUs are shed contiguously from the fault side. This is the only topologically valid choice, because only a segment that touches the NOP can be backfed.
- A fault on the NOP cable (A4–B3) trips CB-B. It is isolated by B3.L alone and has no downstream part.

**Thresholds.** The IEEE threshold is `minutes < 5 + 1e-9`, which counts exactly 5.0 min as momentary. Secondary summaries of IEEE 1366 put "five minutes or less" as momentary and sustained as "more than five minutes" (e.g. [Umbrex IEEE 1366 summary](https://umbrex.com/resources/frameworks/energy-utilities-frameworks/ieee-1366-distribution-reliability-measurement/), [USDA RUS Bulletin 1730A-119](https://rd.usda.gov/sites/default/files/UEP_Bulletin_1730A-119.pdf)). The lab and spec §8 match this. Ofgem uses `d >= 3`, i.e. 3 min or longer, with short restorations merged; this matches RIIO-ED2. ENS uses P = √3·13.8·I·0.85, and is stated to be derived, not an IEEE index.

## 3. Findings

### REL-I1 · Important · Screen 2 answers C10 before its attempt (ar and en, measured)

- **Where:** `strings.ts` `yearNote`, rendered when screen 2 is open and the mode is FLISR (`RelLab.tsx`, `mode === 'auto'`).
- **What it says:** «مع FLISR الآلي يبقى في SAIFI حدثان: المحوّل … ووحدة A2 في الذروة، لأن المغذّي B لا يحملها» / "… and A2 at the peak, because feeder B cannot carry it".
- **Same case as C10:** C9 and C10 use exactly this case, cable A1–A2 at the peak. The same screen's table shows the event «كابل A1–A2، ذروة» with 120 sustained and 200 momentary. Together they give C10's key: FLISR restores A3 and A4 only, and leaves A2 off because feeder B cannot carry it. They also undercut W-15 ("all or nothing" and "close anyway").
- **Evidence:** the dumps `s2-open-auto-0/1` (ar and en) matched the C10 pattern `ووحدة A2 في الذروة|A2 at the peak`. Screens are visited in the order 1 → 2 → 3, so a learner who tries the FLISR radio on screen 2 sees this before C10.
- **Fix:** make the note neutral, for example «يبقى في SAIFI حدثان: المحوّل، وأحد أعطال الكابلات في الذروة؛ الشاشة 3 تبيّن السبب». Alternatively, show the note only once `gs.labrel.done.3` contains `c10`. Add an e2e assertion that `A2 at the peak` is absent from screen 2 while C10 is untried.

### REL-I2 · Important · Year table: axe **serious** `scrollable-region-focusable`, last column hidden on phones (en, 360 and 390 px)

- **Where:** screen 2, open, `<div class="table-wrap">` around `table.k-table[data-test=year]`.
- **What happens:** in English the table is 370 px wide, inside a wrapper of 306 px (360 viewport) or 330 px (390 viewport). The «Momentary» column is cut off and the wrapper scrolls on its own. The wrapper has no tabindex, so keyboard users cannot scroll it, and axe reports `scrollable-region-focusable` (serious) in all 4 English runs. Arabic fits (300/300).
- **Not a page scroll:** the page's `scrollWidth − clientWidth` stayed 0 px throughout.
- **Why the e2e test misses it:** `tests/e2e/rel-lab.spec.ts` runs axe at the desktop viewport.
- **Fix:** shorten the English header and event labels so the table fits, e.g. "customer·min" → "cust·min", or drop ", summer" and "(NOP cable)" into a footnote. Otherwise give the wrapper `tabindex="0" role="region" aria-label=…`. Then run the axe check at 360 px.

### Minor

- **m-1 · «افهم» and «للمتقدمين» state keys one tab away** (the kit allows free navigation; earlier reviews note this only).
  - «افهم» ¶1 gives C1 (the whole feeder goes off), C8 (before the fault, from the breaker) and part of C10 (RMUs the backfeed cannot carry wait).
  - ¶2 gives C3 (momentary → MAIFI).
  - ¶4 gives C4 (SAIFI falls) and C6 (CAIDI can rise).
  - `adv.ofgem` gives Q2's key ("between 3 and 5 min").
- **m-2 · Screen 1's step list teaches C7/C8 on the neighbouring cable.**
  - The open manual list shows "reads FPI at A2: flagged … A3: not flagged → fault on cable A2–A3" and "recloses feeder A breaker: A1, A2 back".
  - This is a near-transfer case, not the same one, so it is noted only. Consider hiding the step list's `located` and `reclose` lines until screen 3's items are tried, or accept it as intended teaching.
- **m-3 · Text alternatives are incomplete.**
  - The ring diagram's aria-label ends with «الكابل A2–A3» without saying it is the fault. Suggest «العطل في الكابل A2–A3».
  - The YearBars label gives "2.73 / 1.73" without saying which value is without the breaker and which is with it.
  - The timeline label does not mention the 5-min line.
- **m-4 · Focus is stranded on the stepper.** On the fifth «المرحلة التالية» the focused button becomes `disabled` and keeps focus. Move focus to the status line or to «من البداية».
- **m-5 · Terms against docs/terms.md §B6.**
  - T86: «مؤشر مرور العطل» is shortened to «مؤشر العطل» in the step text (`act.read`) and in Q4 option c («مؤشرات العطل»).
  - T85: FLISR is never expanded in Arabic («تحديد موقع العطل وعزله واستعادة التغذية»).
  - T82: C5's stem says «1640 انقطاع مشترك» where T82 has «انقطاعات المشتركين».
  - Otherwise T80, T81, T83, T84, T87 and T88 are used as listed.
- **m-6 · The SEC −17 % / −19 % figures are under-sourced, not over-claimed.**
  - The lab labels them as press reports (S, OP-27).
  - research/09 (K2-13) marks them as verified in SEC's 2024 Annual Report, possibly as SAIDI-D/SAIFI-D. It also notes a conflicting −13 % / −14 % in the SEC results deck (K2-12).
  - Suggest: "SEC's 2024 annual report gives −17 % / −19 % (likely distribution indices; another SEC document gives −13 % / −14 %)".
  - No SEC absolute index is shown anywhere. ✓
- **m-7 · Illustrative-value chips before the gate.**
  - C2's stem (60 / 77 min) is shown without «أزمنة افتراضية». That chip appears only once screen 1 opens.
  - Screen 3's intro has no chip before the gate.
  - The ring chip on screen 1's intro does cover the customers.
- **m-8 · Timeline legend reading order (ar).**
  - The legend sits inside `figure dir="ltr"`, as raw text. Read right to left it gives «(IEEE 1366)» before «5 دقائق», with the swatch at the reading end.
  - Wrap it in `Rx` / `dir="rtl"`, or put the swatch first in the Arabic order. Cosmetic.

## 4. What passed

- **Gate:** items appear one by one on every screen, and controls, plots and readouts open only after every item has had an attempt.
- **Leak walk:** no key appeared before its own attempt within its screen (ar and en: C1–C10, C11, E2 blanks, Q1/Q3 solutions).
- **Overflow:** 504 measurements (ar and en × 360 and 390 px × wrong and right, everything opened). The page's `scrollWidth − clientWidth` was **0 px** every time, and nothing visible lay outside the viewport (the year table scrolls inside its own wrapper, see REL-I2). There were no page or console errors.
- **Bidi** (ar, 360 px): every mixed block reads in logical order, including the step lines «t = … · الفريق: …», the switch names «A3 (نحو A2)», the readouts, the year table, «افهم» and the sheets. The only exception is m-8.
- **axe:** no serious or critical violations except REL-I2. The only other finding is `heading-order` (moderate).
- **Keyboard:** C1–C3 work by keyboard, the radios move with the arrow keys, and the stepper works with Enter.
- **Safety:**
  - Isolation is never presented as safe to work: screen 3's aside, Q4 and «افهم» ¶5 all give isolate and lock, prove dead, earth, permit, under the operator's rules.
  - The automatic logic never overloads; overloads are the operator's call (C10).
  - Re-energising follows the operator's rules (`adv.reenergise`).
  - There is no unsafe switching suggestion: C8's feedback forbids closing onto an isolated fault.
- **Feedback** names the misconception for every wrong option and every wrong-map value. W-01 … W-19 are all present.
- **Sources:**
  - The IEEE chip says "via LBNL 2018". Ofgem is V.
  - ENS is marked «مشتق».
  - The 300 A rating cites SEC DPS 2004.
  - EPB's 1200 switches / 171 circuits / 112 → 61.8 / 1.42 → 0.69 match research/07.
  - The 36.4 % automation share matches research/01.
  - The «في الشبكة» claims (1 min remote operation; 60 / 40 / 25 % automated; Ofgem score with an IEEE figure) match `params.ts` and `district.ts`.

Not converged
