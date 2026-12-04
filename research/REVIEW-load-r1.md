# Review: load lab (transformer loading in summer heat and EV charging), round 1

Reviewer: independent (Claude Code session), 2026-12-04. Revision: `claude/tayyar-platform` at **3626f17**, tested from a `git worktree` in the scratchpad. The main tree had other sessions' uncommitted work (a cable lab, an RMU test), so it was not used. Nothing under `src/` or `tests/` was edited.

## How it was checked

- **Build and tests** (worktree at 3626f17)
  - `node scripts/build_docs.mjs && tsc --noEmit && vite build --outDir …/scratchpad/dist`: passed. Preview on port 4193.
  - `npx vitest run tests/unit tests/baseline tests/golden`: 34 files, 257/257 passed.
  - `git diff 3626f17~1 3626f17 -- src/engine/thermal.ts src/engine/sim.ts src/data/params.ts tests/baseline tests/golden`: empty. The game engine, its parameters and the pinned outputs are untouched.
  - `bash validation/run_all.sh`: CROSS-CHECK PASSED (loading: 593 comparisons over 37 cases, 0 failed).
  - `PW_PORT=4193 npx playwright test tests/e2e/load-lab.spec.ts --workers 1`: 4/4 passed.
  - `npx eslint src/lab/load src/engine/loading.ts` and the two load tests: clean.
- **Numbers**: my own Python model (`math` only; no engine import, `check_load.py` not read before). It uses the IEC 60076-7:2005 steady-state equations, eq. 2 and eq. 3, and Table 5 distribution ONAN. The day is integrated as the Annex C differential equations by RK4 at 0.25 min, with **continuous** load, air and EV inputs (the engine holds each minute constant and uses the exact exponential step). Four days are run and the last one is kept. Loss of life uses the trapezoid rule. See §1.
- **Browser** (Playwright chromium, one browser at a time, `gs.dev.labs=1`, `gs.mode=student`):
  - **Leak walk and overflow sweep**: ar and en at 360 and 390 px, once wrong and once right, plus a wrong pass at 1280 px (10 runs).
    - Before each of C1–C10 the script dumped three things: the lab body text with the options of the open quiz removed, every aria-label, aria-valuetext and title, and the SVG title and desc.
    - Each dump was matched against the key patterns of that item and of every later item, across all screens.
    - Both sheets, «افهم» and «تحقّق» were dumped from the first load.
    - After each gate opened, the script took every slider to Home and End, checked every radio and opened every `<details>`. It then filled «افهم», answered three rounds of «تحقّق», and opened both sheets.
    - `scrollWidth − clientWidth` and any visible element outside the viewport were measured after every action.
  - **axe-core**: in every run, on each screen locked and open, on «افهم», «تحقّق» and both sheets, at 360 px and 1280 px, in ar and en.
  - **Bidi**: Arabic at 360 px. Every mixed block in every state (locked, answered, solutions open, «افهم», «تحقّق», sheets) was rebuilt in visual order from per-character `Range` rectangles. The DOM was also scanned for LTR runs split by an operator outside the `<bdi>`.
  - **Keyboard**: in Arabic, C1 and C2 were answered by keyboard only. The K slider was moved with the arrow keys and the kiosk radio with the arrows; the readout followed.

---

## 1. Physics: independent recomputation (all values match)

| Item / value | My model | Lab / spec |
|---|---|---|
| R = Pk/P0 | 6.2667 | ✓ |
| C2 and its wrong answers | 106.4 °C; W-02 98, W-03 88.4, W-04 141.4, W-05 121.4 (43.4 + 78) | ✓ |
| C4 and its wrong answers | 2.8284; lin 2.5, ratio 1.5, upgraded 0.7340, 10-degree rule 1.8661 | ✓ |
| C5 | 19 h; averaged temperature 14.270 h, clock time 24, peak hours only 8 | ✓ |
| C8 | 496.89 kVA; 7.4 kW 464.54; arithmetic sums 510 and 474 | ✓ |
| C9 | 86.020 → 103.000 °C, ratio 7.111 | ✓ |
| E1 | ratio 0.68954, top oil 33.424 K, gradient 12.596 K, θh 86.020 °C, V 0.2506 | ✓ |
| E2 | 1.37945, 58.207 K, 24.097 K, 112.304 °C, V 5.220 | ✓ |
| Q5 | after 1 h: oil 1 − e^(−1/3) = 28.3 %; gradient (time constant k22·τw = 8 min) 99.9 % | ✓ |
| No-EV July day (peak 0.9, kiosk) | max 98.905 °C at 16:43; 0.3482 day | ✓ (98.90, 16:43, 0.348) |
| C7, heatwave +5 K | 103.905 °C, 0.6204 day, ratio 1.78180 = 2^(5/6) exactly | ✓ |
| C10, on arrival | 106.446 °C at 20:11; 0.5922 day | ✓ |
| C10, managed | 99.034 °C (peak at 16:40, the afternoon); 0.3672 day | ✓ |
| 40 × 11 kW | on arrival 107.26 °C at 20:06; managed 99.02 °C | (not in the spec; plausible) |
| SEC emergency table (from 75 % at equilibrium) | 133 % for 240 / 155 min: 116.3 / 120.5 °C; 150 % for 98 / 65 min: 116.2 / 120.4 °C | all ≤ 140 °C, as «للمتقدمين» says |

**Agreement between the two methods.** My day runs integrate continuous inputs, and the engine integrates per-minute constant inputs with the exact step. They agree to 0.01 K. The only gap is the highest K "on arrival": 1.047 instantaneous in my model against 1.035 as a minute mean in the engine. That gap is expected, because cars start every 4.5 min and each charge lasts 81.1 min. The C7 ratio is exactly 2^(5/6) because the model is linear in θa, so a constant +5 K shifts every hot-spot by 5 K.

**Climate.** I re-read the Wikipedia Riyadh climate table on 2026-12-04. It gives "Riyadh Old, 1991–2020" for July as mean max **43.4**, mean min **29.4** and daily mean 36.8 °C. This matches the chip. The 36.9 °C JMA mean is not used by the model.

**Parameters.** The following match research/05 and research/12:
- SEC 45 K top-oil rise and 98 °C at a 35 °C design temperature (T12-b, T12-i);
- Table 5 distribution ONAN: x 0.8, y 1.6, τo 180, τw 4, k11 1, k21 1, k22 2;
- kiosk: Table 6, 15 K for 500 kVA, halved under eq. 11;
- limits: 120 / 140 °C (Table 4, §7).

The paper-type statement is honest in three places: intro 2, the paper note and «للمتقدمين». Each says Kraft is *assumed* because SEC's 98 °C is the IEC Kraft reference.

**Seeded items.** I enumerated every Q1–Q3 draw (Q4 has only the arithmetic wrong answer, which is always far from the key). The degenerate draws are listed in m-2.

---

## 2. Findings

### LOAD-I1 · Important · axe serious `scrollable-region-focusable` on «افهم» at 360 px (ar and en, measured)

- **Where:** the fourth formula on «افهم», `F.o` in `load.texmap`, the Annex C top-oil step (`<span class="formula" dir="ltr" title="خطوة الزيت العلوي …">`).
- **What happens:** at 360 px the MathML is 320 px wide in a box of 298 px (ar) or 304 px (en). The box scrolls sideways, but it cannot take keyboard focus, so a keyboard user cannot reach the end of the equation, which is `−(θo − θa))`. axe reports this as **serious**, in both languages and in every run.
- **Desktop and the other labs:** the violation does not appear at 1280 px. The `tx` lab's «افهم» has no violation at 360 px.
- **Why the lab's e2e test misses it:** `axeClean` runs only at the default desktop width. The 360 px test checks overflow but does not run axe.
- **Reproduction:**
  1. Open `#/lab/load` at 360 × 900 with `gs.dev.labs=1`.
  2. Click «افهم».
  3. Run `new AxeBuilder({page}).include('.lab').analyze()`.
  4. The result is `scrollable-region-focusable` on `.formula:nth-child(11)`.
- **Fix:** do one of these:
  - In the `Formula` kit, give a formula box `tabindex="0"` plus an `aria-label` when it overflows, as the kit does for tables.
  - Break `F.o` over two lines, for example write `Dθo = (Δt/(k11τo))·(…)` with the bracket on its own line, or use `\displaystyle` with a smaller fraction.

  Then add an axe pass at 360 px (both languages, «افهم» and «تحقّق») to `load-lab.spec.ts`.

### LOAD-I2 · Important · C4's Arabic solution displays a false equation, «6 = 1.5/(107 − 98)» (measured)

- **Where:** `strings.ts:56`, `c4s` (ar) `'(107 − 98)/6 = 1.5 مضاعفة؛ …'`.
- **Cause:** the string starts with "(", so the bidi wrapper splits it into `(<bdi>107 − 98</bdi>)/<bdi>6 = 1.5</bdi>`. The parenthesis and the "/" are left at paragraph level (RTL).
- **What is on screen:** at 360 px the line reads, left to right, **«V = 2 ؛6 = 1.5/(107 − 98) مضاعفة»**. As an LTR equation this says 6 = 1.5/9. It was checked by per-character rectangles and by a 2× element screenshot. The same line also shows «V = 2» on its own, ahead of «مرفوعة للقوة».
- **Why it matters:** this is the worked solution of the lab's first numeric ageing item. The learner reads it right after their attempt, so the one step it teaches, doublings = (θh − 98)/6, is displayed wrongly.
- **Fix:** start the string with Arabic text so the whole expression is one run, for example «عدد المضاعفات (107 − 98)/6 = 1.5؛ V = 2^1.5 = 2.83». Or make `bidi()` keep a leading "(" and an operator between two runs inside a single run. A unit check in `bidi-strings.test.ts` that no "/", "=", "^" or "×" sits between two `<bdi>` runs would catch this class. The scan found no other case in the lab.

### Minor

- **m-1 · Earlier solutions give the method of the next numeric item.** This is the same class as TX m-1.
  - **c1s** (shown with C2) gives «النقطة الأسخن = حرارة الهواء + ارتفاع الزيت العلوي + فرق النقطة الأسخن». C2's stem then supplies 45 K, 18 K and 43.4 °C, so C2 becomes the addition of three given numbers. W-02 (rated 98), W-04 (98 + air) and W-05 (IEC basis) can hardly be observed.
  - **c3s** and **c3w.c** (shown with C4) give «V يتضاعف كل 6 K فوق 98 °C، وينتصف كل 6 K تحته». That removes W-06 and W-09 from C4 and gives C5 the 0.5 for 92 °C.
  - **Fix:** keep c1s qualitative («الهواء نقطة البداية، والحمل يحدد الارتفاع فوقه»), and give the 6 K rule in C4's solution instead of C3's. Alternatively, accept this as teaching and drop the wrong-answer models it makes moot.
- **m-2 · Some seeded draws cannot tell a wrong method from the right one.** I enumerated all draws:
  - **Q1** (a = 35.0 °C, no kiosk; 1 draw in 74): the key is 98 °C, which equals W-02. The filter removes W-02, so "98 whatever the air" is accepted as correct.
  - **Q2** (θh = 98): the linear and 10-degree models both give 1 and are accepted.
  - **Q2** (θh = 104): the linear model gives 2 and is accepted. This is also C3's case, and c3s prints «104 °C تعني V = 2».
  - **Q2** (θh = 103): the linear value is 2.9 % from the key. It is filtered out of the map but still graded wrong, so the learner gets a plain "no" without its explanation.
  - **Fix:** in Q1, skip a = 35 when kiosk is false. In Q2, draw from 86–130 °C excluding 97–99 and 103–105.
- **m-3 · «افهم» and «للمتقدمين» give cues to keys before their attempts.** Earlier reviews did not count these as leaks, so they are noted only:
  - The formula `F.v` and E1's last step (`2^((θh − 98)/6)`) let C3 and C4 be computed.
  - `u[3]` («الزيت بطيء والملف سريع») cues C6 and is Q5's key.
  - `u[4]` («الحمل نفسه يرفع الحرارة أكثر حين يأتي فوق حمل آخر وفي هواء حار») is the reasoning of C10 and Q6.
  - `adv.tau` (τo = 180 min) cues C6.
- **m-4 · Q6's key option is the longest by far.** It is 108 characters in en and 90 in ar, against 48/55 and 32/42 for the other two options. The length gives it away (as TX m-2). **Fix:** shorten it to «لأن الشحن ينتقل إلى ساعات أبرد وأقل حملًا» and keep "exponentially" for the solution.
- **m-5 · The air curve is clipped on screen 3 at the slider minimum.** At "air above the July normal" = −10 K, the air is below 20 °C from about 03:10 to 06:10 (minimum 19.4 °C). The plot's y range starts at 20 °C, and `LinPlot` clamps values, so the curve runs flat along the frame. **Fix:** use `y = [10, yMax]`, or derive the lower limit from `min(thetaA)`.
- **m-6 · Some source chips do not match their text.**
  - The intro on screen 1 carries `TR.ur` («SEC 51-SDMS-04 (2019)», the 13.8/0.4 kV voltages), but the sentence states no voltage.
  - The assumption chips repeat the word «افتراض»: «شكل اليوم افتراضي · افتراض» and «افتراض المختبر (…) · افتراض». The same happens in en with "assumed".
  - LIMITS says the Riyadh chip is on screens 1, 3 and 4. Screen 4 has none, and on screen 1 it appears only inside C2's solution.
- **m-7 · The honest note is not "always visible" or "on every screen".** This contradicts load.md (the honest-note line and §8), D-061 ("every screen shows…; that always-visible note") and LIMITS ("honest note on every screen").
  - In code, `S.honest` renders only in the opened part of screens 1, 3 and 4, and in «في الشبكة».
  - **Screen 2**, where the ageing numbers are, never shows it.
  - Before a gate opens, no screen shows it.
  - Nothing is mis-stated physically. But D-061 used "always visible" as the reason for dropping the governance question, and that reason does not hold as built.
  - **Fix:** render `S.honest` outside the gate on all four screens (it states no item's key), or correct the three documents.
- **m-8 · Solar gain is neither modelled nor stated.**
  - A July day in Riyadh with the kiosk in the sun is exactly the case where solar gain on the tank or kiosk matters.
  - research/05 lists solar gain as **NOT FOUND**.
  - Neither LIMITS nor the honest note says that the IEC model uses shade air temperature only.
  - **Fix:** add one clause to LIMITS and to `dayNote`: «حرارة الهواء في الظل؛ أثر الشمس على الخزان والكشك غير محسوب».
- **m-9 · Line wraps split numbers from their units** in «للمتقدمين» at 360 px (ar): «45 ⏎ K» and «35 ⏎ °C» in `adv.sec`, «110 ⏎ °C» in `adv.paper`, and «y = ⏎ 1.6» in `adv.tau`. The reading order is correct. This is the same class as TX m-9.
- **m-10 · Terms.**
  - c6s and Q5 use «ثابته الزمني» (2×) and «ثابت زمني» (1×) beside T98's «ثابت زمن» (4×).
  - The `strings.ts` header cites terms §B6; the load terms are §B7.
  - All other T89–T98 terms are used consistently: النقطة الأسخن، الزيت العلوي، فرق النقطة الأسخن، معدّل التقادم النسبي، فقد العمر، ورق الكرافت / المحسّن حراريًا، كشك، الشحن المُدار / عند الوصول، ONAN. None of the rejected alternatives appears.
- **m-11 · axe: moderate `heading-order` only**, on the quiz `h3`. This is the kit pattern shared with the other labs.

## 3. Checks that passed

- **Gate and leak walk**: 10 runs; ar and en; 360, 390 and 1280 px; wrong and right answers.
  - No key of C1–C10 was found before its item's first attempt. This covers:
    - the lab body, aria labels and SVG text;
    - both sheets and «تحقّق» from the first load;
    - every earlier solution and every piece of wrong-answer feedback.
  - Items appear one after another. Plots and readouts render only after every item of the screen has had an attempt, and the attempts persist.
  - The keys are spread by `optionOrder` as c, b, a, c, b, c for C1, C3, C6, C7, C9 and C10, and b, a for Q5 and Q6. No position repeats more than twice in a row.
- **Wrong-answer feedback**: every message names its misconception (W-01…W-17), and every wrong-map value is the one my model gives.
- **Safety and honesty**:
  - Limits of 120 / 140 °C are given with their source.
  - The kiosk correction is stated, including when it is not needed.
  - The evening-peak question is handled honestly. The summer shape peaks at 14–15 h, intro 3 says so, and the evening peak comes only from the EVs.
  - EV energy, the start windows and PF 1 are chipped «افتراض». The 7.4 and 11 kW ratings are marked derived (230 × 32 A; √3 × 400 × 16 A = 11.09 kW).
  - The balanced-phase assumption is stated on screen 4.
  - «في الشبكة» says the game computes no transformer temperature and has no EVs.
- **Overflow**: the largest `scrollWidth − clientWidth` was **0 px** in all 10 runs, after every action. No visible element lay outside the viewport (the overflowing formula scrolls inside its own box; see LOAD-I1). There were no page or console errors.
- **Bidi** (Arabic, rebuilt from character positions): apart from LOAD-I2 and the unit splits in m-9, every mixed run reads in order. This includes:
  - «29.4 و 43.4 °C»، «(1991–2020)»، «(18:00–21:00)»، «بعد 23:00 (حتى 05:00)»;
  - «15/2 = 7.5 K»، «L = 2 × 4 + 22 × 0.5 = 8 + 11 = 19 h»، c8s;
  - the readouts «98.9 °C · 16:43» and «+7.5 K · ×1.70»;
  - the seeded stems.
- **Keyboard**: in Arabic, C1 was answered with Tab and Enter and C2 by typing and Enter; the gate opened. The K slider stepped with the arrow keys (1 → 1.1), and the kiosk radio moved with the arrows. The readout updated to top oil 103.4 °C, hot-spot 124.3 °C and V 20.97, which my model confirms.
- **Game unchanged**:
  - Nothing changed in `thermal.ts`, `sim.ts`, `params.ts`, the baseline or the goldens.
  - The baseline, golden and unit suites pass.
  - `places.ts` only adds `load` to the lab and yard places, and those count it only when the lab is open (developer flag while `ready: false`).

## Verdict

Every number checks against an independent IEC 60076-7 model: the hot-spot and ageing keys, the July day, the heatwave, EV on arrival against managed charging, the worked examples and the SEC emergency table. The climate values match the 1991–2020 Riyadh table. No key appears before its item's attempt, and nothing scrolls sideways at 360 or 390 px.

There are two Important findings:
- **LOAD-I1**: a serious axe violation on «افهم» at 360 px in both languages. The Annex C formula overflows into a scroll box that cannot take focus.
- **LOAD-I2**: the Arabic C4 solution displays «6 = 1.5/(107 − 98)».

**Not converged.**
