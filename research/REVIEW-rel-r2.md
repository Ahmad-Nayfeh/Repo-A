# Review: rel lab (reliability indices and FLISR), round 2

Reviewer: independent (Claude Code session), 2026-12-04. Revision: `claude/tayyar-platform` at **4e2d005**, which holds the round 1 fixes. I tested from a `git worktree` in the scratchpad, because the main tree had other sessions' uncommitted work (a cable lab and RMU tests). Nothing under `src/` or `tests/` was edited, and nothing was committed. Round 1 is `research/REVIEW-rel-r1.md`.

**Result: converged.** There are no Critical or Important findings. Both round 1 Important findings are fixed, and I measured each fix in both languages. The round 1 Minors are unchanged and still Minor. I found two new Minor points (m-9, m-10).

## How it was checked

- **Build and tests** (worktree at 4e2d005)
  - `npx vite build --outDir …/rel-r2-dist`: passed. Preview ran on port 4291.
  - `npx vitest run tests/unit`: 203/203 passed.
  - `npx vitest run tests/baseline tests/golden/reliability.test.ts tests/unit/replay.test.ts`: 7/7 passed.
  - `bash validation/run_all.sh`: CROSS-CHECK PASSED.
  - `PW_PORT=4291 npx playwright test tests/e2e/rel-lab.spec.ts --workers 1`: 5/5 passed, including the new REL-I1/REL-I2 test.
- **Numbers**: I built my own model from the step times in spec §5 (no engine import, and not `check_rel.py`). See §2.
- **Browser walk**: Playwright with chromium, one browser at a time.
  - Six full runs: ar and en, at 360 and 390 px, once answering wrong and once answering right. Each run captured 59 states, 354 in all.
  - Before and after every item (C1–C11, Q2, Q4), each run dumped:
    - the visible body text, with the options of an unanswered quiz removed;
    - every `aria-label` (plot and diagram labels included);
    - any open sheet.
  - The run also exercised the following:
    - every mode and breaker radio on screens 1 and 2;
    - screen 2 under FLISR **after C7–C9 but before C10**, with and without the breaker;
    - all four fault cables × night/peak at stage 5 on screen 3, and stages 1–5 of the C9/C10 case;
    - screen 2 under FLISR again after C10;
    - «افهم» with C11 and E2;
    - «تحقّق» (Q1/Q3 tried twice, Q2, Q4);
    - both sheets.
  - Every state was checked for each of these:
    - the page's `scrollWidth − clientWidth`;
    - elements lying outside the viewport;
    - the year table's `scrollWidth` against its wrapper's `clientWidth`;
    - axe-core on `.lab`;
    - page and console errors.
  - The dumps were grepped for the key of every item not yet attempted.
- **Keyboard** (ar, 360 px)
  - C1–C3 were answered by keyboard only.
  - The mode radios were moved with the arrow keys.
  - The year table wrapper was reached with Tab.
  - The FLISR stepper was driven with Enter.
- **Screenshots** (360 px, ar and en): the year table under remote and FLISR, the table focused, and the `yearLater` note.

## 1. Round 1 findings: both fixes hold

### REL-I1 (screen 2 named C10's answer): **fixed**

- **The fix:** `RelLab.tsx` sets `hideAuto = mode === 'auto' && gs.labrel.open.3 !== '1'`. While it is true, the FLISR year table and `yearNote` are not rendered, and the neutral `yearLater` note takes their place. `open.3` is set only once C7, C8, C9 **and** C10 have all had an attempt, so the condition is stricter than "C10 attempted". The table is conditionally rendered, so it is absent from the DOM rather than just hidden.
- **What was measured:**
  - **Screen 2 under FLISR before screen 3:** in all six runs, both breaker settings were dumped with FLISR selected (states `s2-mb0/mb1-mode2-auto`).
  - **After C7–C9 but before C10:** both settings were dumped again (`s2-afterc9-auto-mb0/mb1`). Screen 1 under FLISR was also dumped at this point.
  - **Pattern:** the C10 pattern matched **nothing** in any of these, in ar or en. It covers `245`, `A2 at the peak`, `cannot carry it`, `leaves A2 off`, `A3 and A4 only`, `stays off until the repair`, «ووحدة A2 في الذروة», «لا يحملها», «ويترك A2», «A3 و A4 فقط», «تبقى A2» and «بقي جزء منقطعًا».
  - **Same states, what does show:** the readout (SAIDI 120, SAIFI 0.4, CAIDI 300, MAIFI 2.33, ENS 12.4 MWh), the two bar charts and their aria-labels, and `yearLater`.
- **After C10:** the table (6 rows) and `yearNote` come back (`s2-afterc10-auto-*`).
- **What remains is inference, not naming.** Under FLISR, SAIFI 0.40 means 240 sustained customer interruptions in the year. Under remote, the table's "Cable A1–A2, summer peak" row shows 45720 customer·min against about 3300 for the other cable faults. A learner could reason from this to "something on that event waits for the repair". Nothing names A2, the 300 A limit or the partial transfer. I do not count this as a leak.
- **Note:** `yearLater` reads correctly in Arabic at 360 px (screenshot: «جدول أحداث السنة مع FLISR الآلي يظهر بعد أن تجيب عن أسئلة الشاشة 3، لأنه يكشف إحدى إجاباتها.»).

### REL-I2 (year table cut off, axe `scrollable-region-focusable`): **fixed**

- **The fix:** short English headers ("Sust.", "Mom."), "B2 transformer, …", and `k-tight` cell padding (6 px). The wrapper also now has `tabIndex=0 role="region" aria-label`, so it stays usable if a larger font ever makes it scroll again.
- **Fit**, measured as table `scrollWidth` against wrapper `clientWidth` in every state where the table was shown:

  | | 360 px | 390 px |
  |---|---|---|
  | ar | 300 / 300 | 330 / 330 |
  | en | 306 / 306 | 330 / 330 |

  The table is never clipped and the wrapper never scrolls. The English table is 305.9 px in a 306 px wrapper, so it fits with almost no room to spare. A user font scale above 100 % will make it scroll, but the wrapper is focusable and labelled, so that case stays accessible.
- **axe** across all 354 states, including screen 2 open at 360 px in both languages: **no serious or critical violations**. The only finding is `heading-order` (moderate), the same as in round 1.
- **Keyboard:** one Tab from the breaker radios reaches the wrapper. It has `role=region`, the label «أحداث السنة» / "The year's events", and a visible 2 px focus outline.

## 2. Numbers: independent recomputation (all match)

I built the model from spec §5 step times: remote review 3, 2 per switch, check 2; FLISR 0.25 locate, 0.125 per action; repair 360; peak loads A 45/60/30/45 A, B 55/60/55 A; night 0.62; P = √3·13.8·I·0.85.

| Item | Mine | Lab |
|---|---|---|
| Remote year, no breaker: per-event customer·min | 3360, 45720, 3320, 1960, 28800, 3200 = **86360**; CI 1640 | table and C5 stem ✓ |
| C5 | 86360 / 600 = 143.93; CAIDI 52.66; SAIFI 2.733 | ✓ |
| Remote with breaker | CI 1040 (SAIFI 1.733); customer·min 80880 (SAIDI 134.8; per-event savings 2280 + 1400 + 1800) | ✓ |
| C4 solution | SAIFI −36.6 %, SAIDI −6.3 % | ✓ |
| FLISR year | (43200 + 28800) / 600 = 120.0; SAIFI 240 / 600 = 0.40; CAIDI 300; MAIFI 1400 / 600 = 2.333 (no breaker), 800 / 600 = 1.333 (breaker) | ✓ |
| FLISR ENS | Σ I·t = 36476.9 A·min, so ENS = 12.35 MWh, shown as 12.4. This value includes the momentary interruptions' energy; it would be 12.19 without them. | ✓ |
| Screen 1 | remote 9 / 13 min, 3360; FLISR 0.625 / 0.875; manual 60 / 77, 21240, ENS 2535.0 kWh | ✓ |
| C9 / C10 / night | 170 + 135 = 305 A; shedding A2 gives 245 A; night 105.4 + 83.7 = 189.1 A | ✓ |
| C11, E1, E2 | 0.1 (MAIFI 0.125); 63000 / 6.3 / 0.06 / 105; 21300 / 10.65 / 0.23 / 46.30 | ✓ |

The manual year was not rebuilt here. Round 1 rebuilt it in full (including the NOP-side hop on feeder B), and `check_rel.py` still passes.

## 3. Fresh pass

- **Leak walk:** across all 354 dumps, no key appeared before its item's first attempt. The pattern did hit in these places, and each was examined:
  - **C6 pattern before C6:** this is C5's solution, "CAIDI = 86360 / 1640 = 52.7 min". It gives C6's starting value, not its answer (that CAIDI rises). This is the intended sequence.
  - **C8 pattern on screen 1, open:** "recloses feeder A breaker: A1, A2 back". This is round 1's m-2, a near-transfer case, and is unchanged.
  - **Q4 pattern on screen 3's aside and in «افهم» ¶5:** this is the safety teaching itself, and Q4 in «تحقّق» checks it. It is intended.
  - **No hits** for C1–C5, C7, C9, C10, C11 or Q2 before their attempts. Round 1's m-1 (the free-navigation «افهم» and «للمتقدمين» text) is still present, and is out of reach of the walk order.
- **Overflow:** the page's `scrollWidth − clientWidth` was **0 px** in all 354 states, and no element lay outside the viewport. There were no page or console errors.
- **Keyboard:** C1–C3 work by keyboard, and the radios move with the arrow keys. The stepper works with Enter, but see m-4.
- **Safety wording and sources:** unchanged since 78ce3b4 (round 1 §4), and still correct. Isolation is never presented as safe to work; the steps are lock, prove dead, earth, permit, under the operator's rules. The automatic logic never overloads. Ofgem and IEEE are labelled. ENS is marked as derived.
- **Evidence:** `recordEvidence` dedups by item. When a learner comes back to a screen, its quizzes render unanswered again (their component state is lost on remount), but answering them again does not inflate the skill counters.

## 4. Findings

### Critical

None.

### Important

None.

### Minor (carried from round 1, unchanged at 4e2d005)

- **m-1 · «افهم» and «للمتقدمين» state keys one tab away.**
  - «افهم» ¶1 gives C1, C8, and part of C10: "RMUs the backfeed cannot carry wait for the repair".
  - ¶2 gives C3.
  - ¶4 gives C4 and C6.
  - `adv.ofgem` gives Q2.
  - The lab allows free navigation, so this is noted only.
- **m-2 · Screen 1's step list teaches C8 on the neighbouring cable.** It shows "reclose: A1, A2 back" for the A2–A3 fault.
- **m-3 · Text alternatives are incomplete.**
  - The ring diagram's aria-label ends with «الكابل A2–A3» without saying it is the fault.
  - The YearBars label "2.73 / 1.73" does not say which value is without the breaker and which is with it.
  - The timeline label does not mention the 5-min line.
- **m-4 · The stepper loses focus.** Measured again in ar: after the fifth Enter on «المرحلة التالية», the button is disabled and `document.activeElement` is `BODY`. The next Tab goes to «من البداية». Move focus to that button or to the status line.
- **m-5 · Terms against `docs/terms.md` §B6.**
  - «مؤشر العطل» for T86 «مؤشر مرور العطل» (`act.read`, Q4 option c).
  - FLISR is never expanded in Arabic (T85).
  - «انقطاع مشترك» in C5's stem (T82).
- **m-6 · The SEC −17 % / −19 % figures are under-sourced.** They are attributed to press reports. research/09 places them in SEC's 2024 Annual Report and also records −13 % / −14 %.
- **m-7 · No «أزمنة افتراضية» chip on C2's stem or screen 3's intro before the gate.**
- **m-8 · The timeline legend sits in raw text inside `figure dir="ltr"`.** In Arabic, «(IEEE 1366)» is read before «5 دقائق».

### Minor (new)

- **m-9 · Abbreviated English headers have no expansion.** "Sust." and "Mom." (`thCi` and `thMci` in en) are read letter by letter or as words by screen readers, and the table does not say what they stand for.
  - **Fix:** `<abbr title="Sustained interruptions">` / `<abbr title="Momentary interruptions">`, or a visually hidden full label.
  - **Related:** `S.thCmi` is defined but unused, because the third header is hard-coded `customer·min`.
- **m-10 · Gaps in the regression test.**
  - The REL-I1 e2e test asserts only the English string ("feeder B cannot carry it"), so an Arabic regression of `yearNote` would not be caught.
  - It checks screen 2 only after screen 1, not after C7–C9 with C10 untried. That is the case where a learner is most likely to try the FLISR radio.
  - **Suggest:** add `ووحدة A2 في الذروة` / `لا يحملها` to the not-contains check, and a step that answers C7–C9 before returning to screen 2.
- **Cosmetic, no action needed:**
  - The FLISR SAIFI is shown as "0.4" (bars and readout, trailing zero trimmed by `num`), while C6's solution says "0.40".
  - The English year table fits with 0.1 px to spare (see REL-I2), so any copy change to an event label should re-run the 360 px check.

## 5. Verdict

**Converged.** No Critical or Important findings remain. REL-I1 and REL-I2 are fixed and verified in both languages at 360 and 390 px. The ten Minor items are optional polish. m-4 and m-10 are the cheapest worth doing.
