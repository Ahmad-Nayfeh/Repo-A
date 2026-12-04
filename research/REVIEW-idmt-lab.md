# Review: IDMT lab (`#/lab/idmt`), independent pass

Reviewer: independent (Claude Code session), 2026-12-04.
Revision reviewed: branch `claude/tayyar-platform` at `756efdc` (lab body from `249a3cc`, «لماذا؟» case card from `756efdc`), plus an uncommitted working-tree refactor by another session (`radial()` moved from `src/lab/idmt/model.ts` to `src/lab/kit/grid.ts`; numbers unchanged).
Line numbers refer to that revision.

How it was checked:
- Read `docs/labs/idmt.md` in full, `docs/terms.md`, `docs/DECISIONS.md` D-034/D-037/D-041, the lab, the kit and the engine files.
- Recomputed every number independently in Python (no engine import): source/cable impedances from `params.ts`, the IEC curve equation, my own 80-point and dense (0.1 % step) margin sweeps, C4 pass sets, and the Q2 seed distribution.
- `npx vite build` and `npx vite preview --port 4174`. Chromium (Playwright) at 390 × 844 in `ar` and `en`, at 1× and 2×. Took full-page screenshots of all three steps and both sheets, read glyph positions for bidi, ran axe on the open sheets and on «افهم» after C7, and drove C5, C4 and the seeded quiz.
- `npx vitest run tests/unit/idmt-lab.test.ts`: 3/3 pass. `npx playwright test tests/e2e/labs.spec.ts --trace off`: 3/3 pass. Both pass even with the Critical defects below, so the tests do not cover them.

---

## 1. Engineering correctness

### Verified correct (independent recomputation)

| Item | Shown | Recomputed |
|---|---|---|
| Game 3PH at 2/4/5/7 km | 11 369 / 7 844 / 6 764 / 5 287 A | 11 369 / 7 844 / 6 764 / 5 287 A |
| E1–E4 M, den, t, t_clear | 28.42→20, 0.06175, 0.2267, 0.287 · 19.61, 0.06133, 0.2283, 0.288 · 16.91, 0.05819, 0.2406, 0.301 · 13.22, 0.05299, 0.2642, 0.324 | same |
| Max through-fault (c 1.1, R20) 2 km / 5 km | 12 189 / 7 709 A | 12 189.2 / 7 709.4 A |
| LV 3PH behind 1500 kVA seen at 13.8 kV | 1 040 A | 1 039.8 A (c 1.05, K_T 0.963) |
| C1 (2 000 A) / wrong 4 000 A | 0.428 / 0.297 s | 0.4280 / 0.2971 s |
| C2 at 420 A / 440 A | 14.3 / 7.34 s | 14.34 / 7.34 s |
| C3 key and wrong map | 0.287; 0.262 (cap), 0.227 (no CB), 0.1/0.16 (TMS) | 0.2867; 0.2622; 0.2267. Windows (±0.015 s) do not overlap the key except 0.272–0.277, where the key is checked first. Correct. |
| C4 lamps | Is ≥ 94.1 A; 12·In = 753 A > 0.1 s; ≥ 0.4 s at 1 040 A; T 120/0.15 → 0.476 s | 94.13 A; 753.1 A; 0.476 s. Passing minima per Is: 100/0.15 (0.438 s), 110/0.15, 120/0.15, 130/0.125 … 190/0.1. |
| §4B grading steps | t_T 0.340, 0.640, 2.267, 0.2823 → 0.300 | 0.3401, 0.6401, 2.2674, 0.2823 → 0.300 |
| C5 (2 km) | opt 0.300; 0.275 fails (0.283 s at 8 005 A) | 80-pt: 0.275 → 0.2834 at 8 005 A (fail); 0.300 → 0.340 (ok). Dense sweep gives the same. Cap ignored on both relays → 0.2611 → 0.275 (W-03 key correct). |
| C6 (5 km) | opt 0.300; 0.275 = graded at 6 764 A, fails 0.291 at 7 709 A | graded at 6 764 A → 0.2660 → 0.275; margin at 7 709 A = 0.2915 (fail); 0.300 → 0.349 (ok). M_F 19.27 (not capped). |
| C7 (EI 120/1.5 under SI 400/0.3) | 0.380 s at 12 189 A; worst 0.073 s at 642 A; fix 0.325 | 0.3795 at max; 80-pt worst 0.0731 at 642 A; fix 0.325 (worst 0.409 at 699 A). |
| Q2 key formula | ceil((tD+0.3)/f(min(M,20))/0.025)·0.025 | Correct. Example 0.37 s / 16 kA / 550 A → 0.2955 → 0.300 ✓. Seeds with M_F > 20: 54 % (spec "half") ✓. |
| Q1 key and wrong map | elementTime; uncapped; SI constants; t = TMS; t + 0.06 | Correct; values within 4 % of the key are filtered out ✓. Answers range 0.010–13.3 s. |
| Q3, C7 feedback numbers, high-set 1.3 × 1 040 = 1 352 A, gG 400 A gates 1 420/2 840/4 500/8 060 A | — | Correct |
| Margin formula (texmap `margin`) | t_up − t_down ≥ CTI = 0.3 s, no t_CB | Matches D-041; the spec §10 "kit conflict" is resolved. |

### Findings

**E-1 · Minor · `src/engine/coordination.ts:96-104`, shown in `strings.ts:58` (c7fb), `strings.ts:124` (Q3 solution).** The 80-point sweep misses the true minimum of the mixed-curve pair. Dense sweep: **0.0696 s at ≈ 656 A**, against the displayed 0.073 s at 642 A. Verdicts do not change here (the margin needs 0.3 s, and the fix 0.325 has a true worst of 0.407 s), but a pair near the threshold could pass on samples and fail between them. Fix: after the coarse pass, refine around the worst sample (golden-section on log I between its neighbours), then let the text read the refined value.

**E-2 · Minor · `strings.ts:106` vs `src/data/constants.ts:31`.** C2's solution says «IEC 60255-151 يضمن البدء من 1.1·Is». The source chip for the same constant (`PR.start`, shown next to «الفكرة» ¶3) says «اصطلاح المصنّعين», and ¶3 says «اصطلاحان من المعيار والمصنّعين». The page names two different authorities for one fact. Fix: use one attribution, the one research/27 PR-05 supports, in the C2 solution, the chip and ¶3.

**E-3 · Minor · `IdmtLab.tsx:184-188`.** Between 400 and 440 A the readout shows a definite relay time (14.3 s at 420 A) with no caveat, although C2 teaches that start is not guaranteed there. Fix: when `iF < 1.1·Is`, show «بدء التشغيل غير مضمون» next to the time.

**E-4 · Minor · `strings.ts:83` (G5).** «فالعنصر الأرضي … يفصل وليس عنصر الطور» is wrong in a subtle way. At 843 A the phase element also picks up (843 > 400 A). It is just slower (0.914 s vs 0.395 s). Fix: «يفصل العنصر الأرضي أولًا (0.40 s) قبل عنصر الطور (0.91 s)». The same applies to `why.earthNote` (`strings.ts:96`).

**E-5 · Minor · `model.ts:34`.** `steps()` picks α with `SI ? 0.02 : VI ? 1 : 2`, so LTI (α 1) and the IEEE curves would get the wrong denominator. It is only called with F_GAME today. Fix: `const a = CURVES[s.curve].alpha`.

**E-6 · Minor · `model.ts:41-47`.** `minTms` returns `NaN` above TMS 1.0, which would render "TMS NaN" in `GradeChallenge`. Unreachable with the current pairs. Fix: return `null` and let the caller hide the optimum.

**Safe practice.** No unsafe advice was found. One point is missing, though: the over-graded message (`strings.ts:62`) presents a high TMS only as "more than needed". It does not say why that matters (slower clearing, so more fault energy and arc-flash exposure, and more damage). Minor. Fix: append «… وكل زيادة في TMS تطيل زمن إزالة العطل وتزيد طاقة العطل».

---

## 2. Defects found by running it

**R-1 · Critical · `IdmtLab.tsx:51, 54, 58, 168, 169`.** Five template literals contain JSX as text, `` `$<Rx t={S.F} />` ``. The page shows the literal string `$<Rx t={S.F} />` in:
- the main plot legend («$<Rx t={S.F} /> · SI 400 A · TMS 0.1»);
- the C5/C6/C7b slider labels and the aria-labels of their ± buttons («TMS ($<Rx t={S.F} />)»);
- the C5/C6/C7b success message («$<Rx t={S.over} /> 0.3»);
- all four plot `<desc>` texts that screen readers read.

Seen in both languages in the screenshots. Fix: use `` `${tx(S.F)} · SI 400 A · TMS 0.1` ``, `` `TMS (${tx(S.F)})` ``, `` `${tx(S.over)} ${num(opt, 3)}` `` and so on. Add an e2e assertion that `.lab` innerText and every `desc` contain neither `$<` nor `{S.`.

**R-2 · Critical · `IdmtLab.tsx:122` (and `:132`, `strings.ts:67`).** `tms = 0.05 + 0.025·k` is put raw into the Q1 stem and solution. For 5 of the 19 TMS values (0.075, 0.15, 0.225, 0.35, 0.475) the learner sees, for example, «TMS = 0.22500000000000003» (third seed on screen). Fix: `tms = Math.round((0.05 + 0.025*k)*1000)/1000` and print it with `num(tms, 3)`. Add a test that no seeded stem matches `/\d\.\d{6,}/`.

---

## 3. Spec coverage

| Spec item | Status | Note |
|---|---|---|
| E1 full example | **partial** | All steps are shown at once; the spec says "each step revealed on tap" (`IdmtLab.tsx:175`, `blank: []`). |
| E2 (S5 blank), E3 (S4–S5), E4 (S1–S5) | implemented | Two wrong entries reveal the step ✓. The specific «M أقل من 20: لا يُطبَّق السقف» message on a wrong S2 is not given at entry; it appears only after reveal. |
| eNotice line under E4 | implemented | Numbers correct. |
| C1 | **partial** | The wrong map works. But the cursor is not hidden: the fault slider and readout above C1 give the exact time at 2 000 A, so "commit, then drag" is not enforced (I-3). |
| C2 | implemented | Band 400–440 A labelled ✓. |
| C3 | implemented | Wrong map ✓. The readout above shows 0.287 s at load (Minor, M-9). |
| C4 | **partial** | Predicate ✓. The lamps are live (I-2), the failure text is wrong, and there is no §4B help after 3 failures. |
| C5 | implemented, logic defect | W-03 message at 0.275 ✓. The over-graded logic is wrong (I-1). |
| C6 | implemented | Two currents in the stem ✓, W-04 ✓. The "M_F 19.3, cap not active" note is missing (Minor). |
| C7 (a) + (b) | implemented | The 618 A marker on the axis is missing (Minor). |
| C8 | **partial** | Family viewer ✓ and TD note ✓. The toggle label is «أظهر منحنيات IEEE», not «IEEE: مضاعف TD», and the TD-1 values at M 10 (1.207/0.689/0.407 s) are not shown. |
| C9 | **partial** | Text only: no "is this point inside the gate?" check, and no Inf/If (500/640 A, 3 h). |
| Q1 | **partial** | Key and wrong map ✓. Missing: per-learner seed (I-4), English stem, slip rule. R-2 bug. |
| Q2 | **partial** | Key ✓. The "no rounding" wrong never fires (tolerance 0.1 %, M-6). The W-05 entry says «ناجح» inside a red "wrong" box. No English stem. |
| Q3 | implemented | English stem ✓, distractor feedback ✓, solution ✓. |
| «في الشبكة» G1 | implemented | s6 link, numbers ✓ (287 ms = 0.2267 + 0.06). s3/h21 are not offered. |
| G5 | implemented | s28 link ✓. Wording issue E-4. s19/s4 (DLG) are not offered. |
| G14 | **partial** | `#/grading?s=42` ✓. The spec caveat text «قيمة تقريبية في وضع التنسيق» and the reference settings are not shown. |
| Replay links | Minor | `v=1` is hard-coded (`IdmtLab.tsx:247-248`); the spec says `v=<ENGINE_VERSION>`. Import `ENGINE_VERSION`. |
| «للمتقدمين» 1 (LTI, IEEE, TD, vendor dials) | partial | See C8. |
| 2 (reset label) | implemented | Term T57, see A-1. |
| 3 (high-set) | implemented (text) | No c9/c10 link. |
| 4 (textbook mixed-curve vector) | **missing** | |
| 5 (fuse split) | partial | MV «توضيحي» chip ✓ and gG "no curve" ✓. Missing: the MV numbers (inrush 0.134 s; 1500 kVA fails inrush), the gate check, and Inf/If. |
| 6 (CT ratio, P3) | **missing** | D-041 places P3 here only, so it now exists nowhere. |
| §13 cap changes the answer | met | C5, C3. |
| §13 1.1·Is shading | **partial** | Main plot and C2 only; the spec says "on every curve". The grading plots (`:51`) and the family plot (`:237`) have none. |
| §13 sweep counter-example | met | C7, Q3. |
| §13 fuse split | met at text level | See item 5. |
| §13 IEEE TD labelled, vendor dials differ | met (text) | |
| §13 IEC instantaneous reset labelled | met | |
| §13 curve time and clearing time shown separately | met | Readout and S4/S5. |
| §12 opening state | implemented | F SI 400/0.1, 0.06 s, 11 369 A ✓; tag when opened from the game ✓; game current preloaded from `whyCase` ✓. |
| §12 «تحتاج هذا» refresher (where 11 369 A comes from) | **missing** | |
| §11 presets `?preset=fixture/grade2km/mixed` | missing | Optional. |
| §9 badge «تطبيقي · فوق FE» | **missing** | Not found anywhere in `src/`. |
| §4B faded grading, «أرني الحل» reveals one step | partial | Steps 4–6 blank ✓. No «أرني الحل» button; the step is revealed after 2 wrong entries instead. |
| D-037 "not yet tested with learners" label | missing | |

---

## 4. Pedagogy

**Beginner student.** The «جرّب» step asks for numeric work almost at once: E2's S5 and then E4 from scratch. Yet IDMT, TMS, Is and M are never introduced before «الفكرة» in step 2. `tryIntro` (`strings.ts:19`) says «TMS 0.1» without explaining it. terms.md T43/T47 require the first mention «مرحّل زيادة تيار بزمن عكسي (IDMT)» and «مضاعف ضبط الزمن (TMS)». E4 S3 needs M′^0.02 − 1 to 2 % on a value of about 0.053, which only works with a calculator, and the page never says so. The «جرّب» page is about 3 600 px long at 390 px (E1–E4, C3, C1, C2). → **I-6**.

**New distribution engineer.** The G1/G5/G14 links and the «لماذا؟» case card connect well to the game. The weak point is C4 (I-2): live lamps let the learner reach a correct setting by trial without reasoning about load, inrush and LV discrimination.

**Engineer.** The «تحقّق» items are sound. «للمتقدمين» is thin for this audience: no textbook vector, no CT-ratio item, the gG gates as text only, and no IEEE TD numbers.

**Feedback after every answer.**
- Present for Challenge, FadedSteps, GradeChallenge, Quiz and C7a.
- Generic where the wrong-answer map has no entry («ليست قريبة بما يكفي»), with no hint.
- C4 failure says «الهامش غير كافٍ» (`IdmtLab.tsx:86`, `S.failAt`), which is about grading margin, not tee settings: misleading.
- After a wrong Challenge answer the worked solution appears only from the second try, and then collapsed (`teach.tsx:113`). The spec says "full worked solution after every answer".

**Dead ends.** There are no hard dead ends: Challenge reveals after 2 tries, FadedSteps after 2 wrong entries, GradeChallenge after 3 checks. C4 has no reveal (M-10).

**Losing work.** `LabShell` renders only the active step (`Shell.tsx`, `steps[step]`). Going to «افهم» and back resets every entry and fading state in «جرّب», and every component then counts as a new first attempt (I-4).

### Important findings

**I-1 · Important · `IdmtLab.tsx:46, 58`, `strings.ts:62`.** Any passing TMS above the optimum is reported as «أعلى من اللازم بخطوة», and first-check evidence records success. Tested: TMS 1.0 in C5 shows «…بخطوة … 0.3» and writes `gs.skills.idmt.cti = {ok:1}`. Pushing the slider to its maximum therefore earns `idmt.cti` evidence, against D-037 ("slider wiggling never counts"). Fix:
- `steps = Math.round((tms − opt)/0.025)`, with text for 1 step (W-05) and for n steps;
- record `ok` only when `tms ≤ opt + 0.025` (the spec accepts one step over); otherwise record `false`.

**I-2 · Important · `IdmtLab.tsx:76-86`.** C4 evaluates the three lamps live while the sliders move. First-check evidence (`:78`) is then always success after wiggling, against D-037. The failure text is also wrong (see above), and the spec's "after 3 failures offer §4B" is missing. Fix:
- show the lamps as unknown until «افحص», and evaluate on commit only;
- failure text naming the failed rule (for example «يفصل قبل انقضاء تيار الاندفاع»);
- after 3 checks, a link to the §4B T-settings steps.

**I-3 · Important · `IdmtLab.tsx:181-188, 194`.** C1 is specified as predict-then-set with the cursor hidden. On the page, the fault slider and readout directly above give 0.428 s at 2 000 A, so the "prediction" can be read off before committing. Fix:
- in C1, hide or lock the readout and dot until the learner commits (a `locked` prop on the plot block, or a separate small plot with no cursor);
- reveal the cursor afterwards, as the spec says ("then drag the cursor").

**I-4 · Important · `IdmtLab.tsx:107`; `teach.tsx:96`; `Shell.tsx` (renders `steps[step]` only).** Three problems combine:
- seeds start at 1 for every learner on every visit, so Q1/Q2 are identical for everyone and on every return;
- switching steps unmounts components, so returning resets `tries` to 0;
- every first try records evidence again.

As a result, Proficient (3 in a row) can be earned by answering the same memorised C3/Q1/Q2 three times. Fix:
- seed = hash(learner id, item id, attempt counter), with the counter persisted per item (spec §6);
- key evidence by (item id, seed) and record it once;
- keep step contents mounted (hidden) or lift their state into the lab.

**I-5 · Important · `src/lab/kit/LogLog.tsx:45-47`.** Every plot uses `id="ll-t"`/`id="ll-d"`. «افهم» has three plots after C7 (counted: 3 × `#ll-t`), so `aria-labelledby` on the 2nd and 3rd plot resolves to the first plot's title and description. The e2e axe run does not flag it (axe-core ≥ 4.7 dropped `duplicate-id-aria`). Fix: `const id = useId()` with `${id}-t`/`${id}-d`, plus an e2e check that ids are unique.

**I-6 · Important · `strings.ts:19` (tryIntro), `:21` (step labels).** Term first mentions are missing, and the spec's «تحتاج هذا» refresher (§12) is missing (see Beginner above). Fix:
- tryIntro: «مرحّل زيادة تيار بزمن عكسي (IDMT)… مضاعف ضبط الزمن (TMS) 0.1»;
- one line under E1 defining M = I/Is («مضاعف الضبط»);
- the §12 refresher sheet;
- «استخدم الآلة الحاسبة» on E2–E4.

**I-7 · Important · `IdmtLab.tsx:51, 237`.** The §13 must "1.1·Is band on every curve" is not met on the C5/C6/C7 grading plots or the family plot. Fix: add `bands={[{x0: 1.1*min(Is), …}]}` for each relay drawn (440 A for F, 132 A for T), or make it a LogLog option per series.

**I-8 · Important · advanced sheet `IdmtLab.tsx:233-243`.** «للمتقدمين» items 4 (textbook vector `coordination.test.ts`: EI 100/1.0 under SI 300/0.15, ok at max 0.343 s, worst −1.707 s at 414 A) and 6 (CT ratio, P3: 400/1, 1.0 A secondary, 4 000 A → 0.297 s; W-08 → 0.227 s) are missing. Because D-041 moved P3 here only, the `idmt.time` CT-ratio objective now has no item at all. Fix: add both, item 6 as a one-shot Challenge without evidence.

**I-9 · Important · term table (terms.md is the contract per D-041 and its own header).** The lab text departs from the chosen terms:

| Where | Lab text | terms.md choice |
|---|---|---|
| `strings.ts:78` | «المِقدح» | T09 «إبرة الإطلاق» |
| `strings.ts:78` | «مفتاح الحمل» | T06 «مفتاح فصل الحمل» |
| `strings.ts:78` | «يذوب» | T58 «انصهار» («الذوبان» rejected) → «ينصهر» |
| `strings.ts:10` | «عكسي طويل LTI» | T49 «عكسي طويل الزمن» |
| `strings.ts:76` | «إعادة الضبط» | T57: in labs «إعادة ضبط المرحّل» (clash with the game's Reset button) |
| `strings.ts:23, 26, 40, 53, 54` | «وحدة الحلقة» | T13: in text «RMU» |
| `strings.ts:17, 21` | «زمن المرحّل» | T50 «زمن التشغيل» (Minor on its own) |

Fix: replace as listed.

---

## 5. Arabic

All checked in the 2× screenshots and by reading bdi segments and glyph positions in the DOM.
- Western digits and Latin units are used throughout ✓ (D-034, R1–R2). Readouts and inputs are `dir="ltr"` ✓.
- Bidi isolation (`teach.tsx:16`) works for almost all runs: «SI 400 A»، «TMS 0.1»، «11 369 A»، «(c = 1.1، R عند 20 °C)»، «1500 kVA (In = 62.76 A)» read correctly right to left.

**A-1 · Minor · `teach.tsx:16`, shown at `strings.ts:77`.** «I>>» is split into [I] + ">>". The run must end on a letter, digit or one of `°%″₀`, so ">>" falls outside it, resolves RTL, is mirrored and placed left of the I. Glyph positions: I at x 231, the two ">" at 221 and 211. Fix: allow trailing `<>′″)` in the closing class.

**A-2 · Minor · `teach.tsx:16`, shown at `strings.ts:19`.** «400–440 A»: the en dash (U+2013) is not in the class, so the range becomes [400] – [440 A] and displays as "440 A–400". Fix: add `–` to the inner class. The same applies to `→` (G1 text).

**A-3 · Minor · `teach.tsx:63-64` with `styles.css:62` (`button` is an inline-flex with a gap).** In the Quiz option buttons each bdi becomes a flex item. This adds gaps («منحنى  EI  أسرع … SI  ،»; «يفصل في نحو  14 s») and makes long options wrap per item. Fix: wrap the option content in a single `<span>`.

**A-4 · Minor · grammar and naturalness.**
- `strings.ts:32` «TMS ليس ثواني» → «TMS ليس زمنًا بالثواني».
- `:32` «ضاعف TMS يتضاعف الزمن» → «إذا ضاعفت TMS تضاعف الزمن».
- `:47` «مقرّبًا لأعلى بخطوة 0.025» → «مقرّبًا إلى الأعلى إلى أقرب مضاعف لـ 0.025».
- `:51` «يترك 0.4 s لحماية الجهد المنخفض عند 1 040 A» → «يترك 0.4 s على الأقل لحماية الجهد المنخفض (عطل عند أطراف الجهد المنخفض: 1 040 A على 13.8 kV)».

Otherwise the register is clean MSA, matching R8.

**A-5 · Minor.** Number grouping is inconsistent. Prose uses «12 189 A» while kit output prints «12189 A» (grading step 1, plot marker «Imax 12189 A», gG line «1420 A»). `format.ts` says "no digit grouping". Fix: pick one rule (a narrow no-break space for ≥ 5 digits is common) and apply it in `num()` and the strings.

**A-6 · Minor.** Q1 and Q2 have no English stem (spec §6: "each item has a one-tap English stem"), and neither do C1/C3. Fix: pass `enStem` through `Challenge`/`SeededQ`.

---

## 6. Accessibility and mobile (390 px)

- No horizontal scroll at 390 px on any step, in either language (scrollWidth 390 = clientWidth) ✓.
- Touch targets: all lab buttons, inputs and choices are ≥ 44 × 44 except the header back button, 40 × 44 (`Shell.tsx`, `button.ghost`). Minor; fix `min-width: 44px`.
- Keyboard: tab order is logical (back, steps, slider ± and range, inputs, Check, options). Enter submits. Esc closes the sheets. Focus moves to the `h1` on a step change ✓.
- axe on both open sheets: no violations. «افهم»: `empty-table-header` (minor) from `<th />` in the constants table (`IdmtLab.tsx:216`). Fix: `<th><span class="sr">…</span></th>` or `<td>`.

**X-1 · Minor · `LogLog.tsx:56-61`.** Marker labels are anchored `start` at the marker line, so a marker near the right edge is clipped («Imax 12…» on the C5 plot). Fix: use `text-anchor="end"` when `px(m.x) > W − 80`.

**X-2 · Minor.** Plot alternative text. Beyond R-1 and I-5, the `desc` gives one point (main plot) or only the settings (grading plots, "IEC_SI, IEC_VI…" ids on the family plot). The margin result reaches screen readers through the status region, which is good, but the curve itself has no text alternative. Fix: a visually hidden 5-row table (I, t per series) per plot, or a `desc` that lists the worst-margin point.

**X-3 · Minor · `Formula.tsx`.** `role="math"` with `aria-label` replaces the MathML for screen readers, so the live values are never read. Fix: drop the `aria-label` (MathML is accessible) or move it to `aria-describedby`.

**X-4 · Minor · C7a `Choices`.** The radio sits above its label inside a 2-column card (screenshot «افهم», bottom). Readable, but the layout differs from Quiz options. Fix: inline the radio with its label.

- Contrast: axe reports no colour-contrast violations in the lab or the sheets.

---

## 7. Kit API: change before freezing (the `sc` lab needs these)

**K-1 · Important · bidi `RUN` (`teach.tsx:16`).** `sc.md` text is full of `√3`, `|Z|`, `|z_T|` and `Z_Q`. `√` and `|` are not in the class, so «I″k3 = c·U/(√3·|Z|)» will split and reorder like A-1. Fix:
- add `√|–→<>` (trailing `>`/`)` allowed);
- unit-test the regex on every string in idmt.md and sc.md (a table of input → expected bdi segments).

**K-2 · Important · strings with values.** R-1 and R-2 are both "string built by hand" bugs. Fix:
- provide `fmtText(t: Text, vars)` that formats numbers with `num()` and inserts `tx()` texts;
- lint or test: no `` `…$<`` in `src/lab/**`;
- e2e: no `$<`, `{S.`, `undefined`, `NaN` or `/\d\.\d{6,}/` in `.lab` text.

**K-3 · Important · Challenge.** It needs:
- (a) a three-state result: correct / accepted-with-note (idmt Q2 W-05, sc W-10 "quick upper bound") / wrong;
- (b) a per-entry tolerance for `wrongMap`, absolute or relative (today it reuses the key's relative tolerance, so idmt Q2's "no rounding" never matches);
- (c) an `enStem` prop;
- (d) the spec slip rule;
- (e) the solution after every answer, open, per spec §6.

**K-4 · Important · FadedSteps.** It needs:
- (a) multi-part values (sc C2/C8: complex Z as R and X fields);
- (b) per-step tolerance (sc C8 step 6: absolute 0.05) and a per-step wrong map;
- (c) "reveal on tap" for the full example (idmt E1, sc E1 on each screen);
- (d) a «أرني الحل» button (idmt §4B).

**K-5 · Important · Evidence and state.** These need to be in the kit API, not each lab:
- `recordEvidence` keyed by (item id, seed), idempotent;
- Quiz evidence recorded per item at answer time (today `onDone` fires only after «التالي» on the last item, so a learner who does not press Next leaves no evidence; `teach.tsx:55`);
- LabShell keeping step state across step switches;
- a kit `SeededQ` with persisted per-learner seeds (I-4).

**K-6 · Important · set-by-entry pattern.** `GradeChallenge` and `TeeSettings` are local to the lab and both break D-037 (I-1, I-2). sc C2/C8 are also set-by-entry. Fix: one kit `SetChallenge` that judges only on commit, grades distance from the optimum (steps over or under), and records evidence once.

**K-7 · Important · plotting.** sc needs current-vs-distance (lin–lin or lin–log) and SLG-vs-3PH plots; `LogLog` is log–log only. Fix:
- generalise it to `Plot` with per-axis `scale: 'log' | 'lin'`;
- unique ids (I-5) and marker-label edge handling (X-1);
- per-series threshold bands (I-7);
- an accessible data table (X-2).

**K-8 · Minor · controls.**
- No toggle or segmented control in `controls.tsx`. sc needs «حساب اللعبة»/«الحالة القصوى», NER/solid, c 1.0/1.05, K_T on/off and kVA size. idmt uses a raw checkbox (`IdmtLab.tsx:236`). Add `Segmented`/`Toggle` with ≥ 44 px targets and radiogroup semantics.
- `Slider` labels are plain strings with no bidi isolation, so a mixed label like «TMS (مرحّل المغذّي F)» needs it: accept `Text` and render with `Rx`.

**K-9 · Minor · format.**
- Add the `kA (A)` helper that sc.md requires («0.86 kA (855 A)»).
- Settle the grouping rule (A-5).
- Add a complex formatter («0.2896 + j0.6382 Ω», with a typographic minus).

**K-10 · Minor · Shell.** Slots for:
- sub-screens (sc has 3 screens; `LabProps.screen` exists but Shell ignores it);
- the exam badge (§9);
- "not yet tested with learners" (D-037);
- the «تحتاج هذا» refresher (§12);
- teacher presets (`?preset=`);
- a 44 px back button.

---

## 8. Other Minor items (with fixes)

- **M-1 · `IdmtLab.tsx:63`.** After 3 failures the C5/C6 hint shows only «أرني الحل: TMS 0.3». The spec asks for §4B, the worked steps. Fix: link to the faded grading block or show its steps inline.
- **M-2 · `strings.ts:52`.** «أحد الحلول الدنيا: Is 120 A و TMS 0.15» is fine as worded. Consider adding that 100/0.15 and 130/0.125 also pass (spec C4), so a learner with 100 A is not left unsure.
- **M-3 · `strings.ts:70` (Q2 `cb`).** «ناجح لكن أعلى بخطوة» appears inside a red "wrong" result, and the value can be up to 2 steps high. Fix: with K-3 (a), show it as "accepted with note" and compute the step count.
- **M-4 · C6.** The spec's note "M_F = 19.3: the cap is not active, which is why 2 km and 5 km give the same TMS for different reasons" is missing. Add it to the C6 success text.
- **M-5 · C7.** The 618 A marker (LV earth fault seen at 13.8 kV) is missing from the plot; the text mentions it. Add `markers: [{x: 618, …}]`.
- **M-6 · Q2 `round` wrong (`IdmtLab.tsx:139`).** With `tol 0.001` the entry matches only 4-digit exact typing (0.2823), not «0.282». Fix: a separate tolerance (K-3 b), or match any value in [unrounded − 2 %, ans) as "not rounded up".
- **M-7 · C8.** Toggle label and TD-1 values per spec.
- **M-8 · C9.** Interactive gate check plus Inf/If.
- **M-9 · `IdmtLab.tsx:184-188` vs C3.** The readout shows the C3 answer (0.287 s) at load. Acceptable as retrieval after E1, but the readout could start at another current (for example 4 km) so C3 is not answered by the screen above it.
- **M-10 · C4.** No reveal after repeated failure (see I-2).

---

## Verdict

**Not converged.**

Critical (must fix before anything else):
- **R-1** literal `$<Rx t={S.F} />` text in the legend, slider labels, success message and plot descriptions (`IdmtLab.tsx:51, 54, 58, 168, 169`);
- **R-2** Q1 shows TMS as `0.22500000000000003` for 5 of 19 TMS values (`IdmtLab.tsx:122, 132`).

Important:
- **I-1** over-graded message and evidence for any TMS above the optimum;
- **I-2** C4 live lamps (evidence by wiggling), wrong failure text, no help;
- **I-3** C1 answer readable before committing;
- **I-4** fixed seeds and re-recorded evidence after step switches;
- **I-5** duplicate plot ids;
- **I-6** term first mentions and the §12 refresher missing for beginners;
- **I-7** 1.1·Is band missing on the grading and family plots (§13);
- **I-8** «للمتقدمين» items 4 and 6 missing (P3 now has no home);
- **I-9** term-table deviations;
- kit, before freeze for `sc`: **K-1** bidi class (√, |, –, >), **K-2** value-in-text helper and tests, **K-3** Challenge (three-state, wrong-map tolerance, enStem, slip rule), **K-4** FadedSteps (multi-part, per-step tolerance and wrong map, reveal on tap), **K-5** evidence idempotency and step state, **K-6** kit set-by-entry challenge, **K-7** lin/log plot with unique ids.

Every engineering number the lab shows was reproduced independently and is correct. The only discrepancy is the sweep sampling in E-1, which is Minor.
