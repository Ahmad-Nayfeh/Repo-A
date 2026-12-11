# Review: transformer protection lab `tprot` and the "but… so…" chain (`ButSoChain`), round 1

Reviewer: independent (Claude Code session), 2026-12-11. Revision: `claude/tayyar-platform` at **1e2e043**. I tested it from a temporary `git worktree` (detached) in the scratchpad, with `node_modules` symlinked. Nothing under `src/` or `tests/` was edited and nothing was committed.

**Verdict: not converged.** 1 Critical, 7 Important, 13 Minor.

## How it was checked

- **Build and tests** (worktree at 1e2e043)
  - `node scripts/build_docs.mjs && tsc --noEmit && vite build --outDir …/scratchpad/dist-tprot` passed. Preview ran on its own port, 4297, and was confirmed to answer before Playwright started.
  - `npx vitest run tests/unit` passed 338/338. `tests/unit/tprot-lab.test.ts` and `bidi-strings` passed 22/22. eslint on the lab, kit and engine was clean.
  - `esbuild dump_tprot.ts` + `python3 validation/check_tprot.py` gave 1 223 comparisons and 0 failed.
  - `PW_PORT=4297 npx playwright test tests/e2e/tprot-lab.spec.ts --workers 1` passed 6/6.
- **Numbers**: my own Python model (`math` only). I wrote it from IEC 60255-151, IEC 60076-5 and the ALF relation, and did not read `check_tprot.py` before. See §1.
- **Browser** (Playwright chromium, `gs.dev.labs=1`, `gs.mode=engineer`):
  - **Chain**: walked keyboard-only in ar and en at 360 px. A MutationObserver flagged any predict question that showed feedback or a `.right` option before it was answered. After every reveal I logged `document.activeElement`.
  - **Leak walk**: in ar and en, in two orders:
    - A: screen order at 360 px.
    - B: reverse order (4 → 3 → 2) at 1280 px.

    Every item was answered wrong, so keys could appear only through solutions. Before each attempt I dumped the `.lab` textContent, including hidden step bodies, plus the dialogs and every `aria-label`, `aria-valuetext` and `title`, and matched them against the keys of every item not yet attempted. After each gate opened, every radio was checked and every slider was taken to Home and End. «افهم», «تحقّق» and both sheets were dumped at each stage.
  - **axe-core** (serious and critical) and **sideways scroll** were checked at 360 and 1280 px in ar and en: chain at start and complete, each screen locked and open, «افهم» and «تحقّق». **No violations and no overflow.**
  - **Arabic reading order** at 360 px used per-character `Range` rectangles. Every Latin or number run in every Arabic text block must render left to right on each line. This covered every chain question before and after its answer, the complete chain and the summary cards, the three open simulator screens, «افهم» and «تحقّق». The detector was validated on a planted unisolated «12 × In», which it flagged. **No violations.**

---

## 1. Engineering: independent recomputation

| Quantity | My model | Lab | |
|---|---|---|---|
| In, 500 / 1000 / 1500 / 2000 kVA at 13.8 kV | 20.918 / 41.837 / 62.756 / 83.674 A | same | ✓ |
| LV three-phase fault, 500 kVA, uk 5 %, 450 MVA (C1) | In/(0.05 + 0.5/450) = **409.27 A** | 409.3 | ✓ |
| Same, 1000 / 1500 / 2000 kVA (uk 6 %) | 672.38 / 990.88 / 1298.4 A | same | ✓ |
| Inrush point 12·In, 1000 kVA (C2) | **502.04 A** | engine 502.04, readout and E1 "502.0", solution text and spec "502.1" | m-1 |
| SI 65 A, TMS 0.1 at 672.4 A (C3) | M 10.345; 0.014/0.04784 = **0.2927 s** | 0.293 | ✓ |
| C5: 100/1 5P10 2.5 VA, R_CT 0.5 Ω, burden 0.116 Ω | 10·3/0.616·100 = **4870.1 A** | 4870 | ✓ |
| E3 with the exact wire (0.015688 Ω at 75 °C) | 4872.6 A; required max(1800, 1300) = 1800 A | 4873 / 1800 | ✓ |
| C6: 20 A through 200/1 | **0.100 A** | 0.1 | ✓ |
| E1 withstand at the through-fault | 2·(697.28/672.38)² = 2.151 s | 2.151 | ✓ |
| E2: SI 65 / TMS 0.15 at 672.4 A; 1.3 × LV fault | 0.439 s; 874.1 A | same | ✓ |
| Smallest fuse (illustrative family, Imin 2·In_F, 2 s) | 500 → 31.5 A (0.135 s at inrush), 1000 → 63 A (0.134 s; 50 A melts in 0.083 s), 1500 → 100 A (0.152 s; 80 A 0.095 s), 2000 → none (100 A 0.083 s) | same | ✓ |
| Feeder only, 500 kVA: 409.3 < 1.1 × 400 = 440 A | not guaranteed to start | same | ✓ |
| "All green" (1000 kVA): SI 65 A, TMS 0.15, I>> 900 A, Ie> 20 A, feeder TMS 0.15 | load 65 ≥ 62.76; t at inrush 0.503 s; t_LV 0.439 s ≥ 0.4 and 900 ≥ 874.1; withstand worst −1.65 s (relay + CB below the curve everywhere); grading worst margin **0.340 s at ≥ 8 kA** | lamps all on | ✓ only with the engine's M ≤ 20 cap (I-2); earth lamp (I-1) |
| Same grading, feeder TMS 0.1 / 0.125 | 0.227 / 0.283 s; fails | fails | ✓ |
| C4 stem: feeder SI 400 A, TMS 0.1 at 10 kA "about 0.23 s" | 0.227 s with M capped at 20; **0.211 s** from the IEC formula | 0.23 | I-2 |
| c4s: feeder TMS 0.15 "becomes 0.34 s" | 0.340 capped; **0.316 s** from the formula | 0.34 | I-2 |
| Grading at 12 189 A, feeder TMS 0.15, **no cap** | 0.021/0.0707 = **0.297 s < 0.3 s** | (cap: 0.340) | I-2 |

Sources re-checked against research/:
- IEC 62271-105 striker on all three poles, with the striker acting between the minimum melting current and I3: R15-10 Introduction, quoted. ✓
- SEC 32-SDMS-04 self-powered 50/51 + 50N/51N relay on the tee-off: R15-02 §4.5.2, App. 1.6. ✓
- SEC 32-SDMS-13: dual-powered relay; bushing CTs 300–600/1 5P15 15 VA "to cover cable termination faults"; trip by CB striker and by trip coil: R15-03 §4.5.1–4.5.9. ✓
- I>> at 1.3 × the LV fault: GE P64x, R17-03. ✓
- 8–12·In at 0.1 s, empirical: R17-04 slide 73. ✓
- IEC 60076-5 2 s thermal ability. For category I, IEC 60076-5 neglects the system impedance when it is ≤ 5 % of the transformer's. Here it is 0.5/450 = 1.1 % of 5 %, so drawing the 2 s point at In/uk is the standard's own rule; see m-6 for the wording.
- ALF_eff = ALF·(R_CT + R_n)/(R_CT + R_b): the standard resistive approximation (PR-12). E_ALF = 30 V for 100/1. ✓

---

## Critical

### C-1. The chain shows the next question's answer before it is attempted (stale `pick` after reveal)

`ButSoChain` keeps `pick` (the chosen option) across steps and clears it only in `useEffect(() => setPick(null), [n])`. That effect runs **after** the commit. When a step with a check is followed by another step with a check, the first render of the new step therefore has `answered === true` with the old option index:
- the new question's correct option gets class `right`;
- the other options are `disabled`;
- a `role=status` block is inserted with «صحيح/ليس هذا», the **new step's `why`** (the explanation of its answer) and a «اكشف الكسر» button.

The next frame removes it. This breaks M7 ("the break and the fix are not in the DOM until the check has an answer"), and with it the "no key before its attempt … in any aria" rule: a `role=status` region holding the answer is inserted into the accessibility tree. The e2e test cannot see this because it asserts after the frame has settled.

- **Reproduction**: ar or en, any width. Install a MutationObserver that records any `.bs-q` containing `.k-fb` or `.k-opt.right` whose question has not been answered yet. Then walk the chain. It fires on 6 transitions in each language: bsq-fuse, bsq-striker, bsq-inrush, bsq-limits, bsq-idmt and bsq-sat. Example capture (ar): `bsq-inrush` fb «صحيح عند الإغلاق يحتاج قلب الحديد دفعة تمغنط: 8 إلى 12 ضعف التيار المقنّن…», with the right option «لحظة تشغيل المحوّل…» marked. Script: §Appendix, `chain.mjs`.
- **Fix**: make the answer belong to its step. Use `const [pick, setPick] = useState<{ n: number; k: number } | null>(null)` with `answered = pick?.n === n`, or clear it inside `reveal()` before `open()`. Add an e2e step that checks synchronously, in the same task as the reveal click (`page.evaluate` that clicks and then reads the DOM), that the new `.bs-q` has no `.k-fb` and no `.right`.

---

## Important

### I-1. "All lamps on" is reached with Ie> = 20 A for a 20 A earth fault, which by the lab's own rules does not trip

`relayCheck` lights the earth lamp when `ieA <= earthA` (20 ≤ 20). The lab's relay engine, however, returns `operateTime(…, 20, 20, …) = Infinity` (`!(iA > pickupA)`). Screen 2 uses the IEC 60255-151 start rule, "guaranteed above 1.1·Is", to fail the feeder relay at 409 A < 440 A. Applied to the earth element, that rule requires Ie> ≤ 18.2 A.

The lamp text «يرى عطلًا أرضيًا 20 A» and the «كل المؤشرات تعمل: هذا ضبط صالح» banner therefore claim a trip that the model does not deliver. This is a protection-setting claim, so it touches safety.

- **Reproduction**: screen 3 open, SI 65 A, TMS 0.15, I>> on (900), Ie> slider to 20, feeder TMS 0.15. `[data-test=all-on]` appears (the e2e test asserts exactly this). `node -e` with the same engine: `elementTime({curve:'IEC_SI',pickupA:20,tms:0.1},20)` gives `Infinity`.
- **Knock-on**: with Ie> ≤ 15 A (slider step 5), the screen-4 wake lamp fails on 100/1 (0.15 A < 0.2 A) and passes on 50/1. 50/1 also passes the other screen-4 checks for 1000 kVA: continuous 41.8 ≤ 50, and accurate to 3757 A ≥ 1800. So the "all green" settings, C6's story («100/1 تعطي 0.2 A») and the e2e test all need revisiting together.
- **Fix**: earth lamp `1.1·Ie> ≤ 20 A`. Make the wake check use the fault current (20 A/ratio), not the setting. Re-derive the green recipe and the C6 solution.

### I-2. The grading verdict, C4's 0.23 s and c4s's 0.34 s depend on an unchipped "M capped at 20" convention

`protection.ts` holds the IEC curve flat above M = 20 (`M_CAP`). research/03 §171 lists this as a *configurable vendor detail*, not IEC 60255-151 behaviour. Nothing on screen 3 says so, and no chip carries it. The effects:
- **C4** says the feeder operates at 10 kA "in about 0.23 s". A learner who uses the formula the lab teaches gets **0.211 s**.
- **c4s** says that TMS 0.15 "becomes 0.34 s". The formula gives **0.316 s**.
- **The «كل المؤشرات تعمل» verdict**: the worst margin sits in the capped region (0.340 s at ≥ 8 kA). Without the cap the margin at the 12 189 A maximum fault is **0.297 s < 0.3 s**, so the lamp would be red and the feeder would need TMS 0.175.
- **Reproduction**: Python `0.15*0.14/((12189/400)**0.02-1)` gives 0.2969. `0.1*0.14/((10000/400)**0.02-1)` gives 0.2105.
- **Fix**: an A chip on screen 3 («المنحنى ثابت فوق 20 ضعف الضبط، كما في كثير من المرحّلات»), one sentence in c4s and in the formula text of «افهم», and a LIMITS entry.

### I-3. "LV fault" is defined at the LV terminals but "left to the LV breaker"

- **Where the terminal fault is defined**: C1 («عطل ثلاثي على أطراف الجهد المنخفض»), `throughFaultA` ("LV-terminal three-phase fault") and chain step 2 («على أطراف الجهد المنخفض»).
- **Where the LV breaker is said to clear it**:
  - lamp 3 («يترك عطل الجهد المنخفض لقاطعه: زمنه 0.4 s على الأقل»);
  - intro3;
  - c3s («أقل من 0.4 s التي تُترك لقاطع الجهد المنخفض: ارفع TMS»);
  - the idmt chain option («عطل الجهد المنخفض الذي يجب أن يزيله قاطعه»).

A fault on the transformer's LV terminals is upstream of the LV main breaker, so only MV protection can clear it. Telling the learner to wait 0.4 s *for the LV breaker* on that fault is wrong as a principle. The current is the right one to grade with, because it is the maximum through-fault and is ≈ the current at the LV breaker's load side. The wording is what is wrong.

- **Fix**: say «عطل بعد قاطع الجهد المنخفض مباشرة (تياره ≈ تيار عطل الأطراف)» for the LV-window lamp and c3s. Say in one line that a terminal fault is the tee-off's own job, which the withstand lamp covers.

### I-4. The chain breaks M3 ("one break → one fix") in three steps, and two breaks are not fixed by the fix that follows them

- **Step 5 `limits`** bundles five breaks: fixed curve, one shot, blind to a small earth fault, nothing to the control room, and no fuse for large transformers. Its one fix, the vacuum breaker, answers only "one shot" and, with a relay, "large transformers".
  - "Blind to a small earth fault" is not fixed by a breaker. It comes back as a fresh break at step 10 and is fixed there by 50N/51N.
  - "Nothing to the control room" is fixed by nothing until step 13 (dual power, comms).
  - Every "but" should be caused or left by the previous fix. Here a fix is shown against breaks it does not answer.
  - **Suggestion**: break = "one shot and no fuse fits large transformers" → VCB. Leave the earth fault to step 10, as it is now. Leave the control room to step 13.
- **Step 13 `dual`** adds two fixes: dual power, plus "two trip paths: trip coil and breaker striker". The second has no break. Either drop it to «للمتقدمين» (it is already there under `adv.power`), or give it its own step ("a trip coil needs energy too…").
- **Step 8 `idmt`**: its break includes "a fixed delay is slow on a large fault and fast on an overload", but no fixed-delay fix was ever added. Either add DT as its own step or drop that clause.

### I-5. The predict checks can be answered without thinking: the correct option is the longest in 10 of 10 chain checks, and in C4 and QA

Option lengths in characters (ar; the en strings show the same pattern):

| Check | Lengths | Correct |
|---|---|---|
| lbs | [28, **42**, 38] | 1 |
| fuse | [**114**, 20, 33] | 0 |
| striker | [31, 38, **64**] | 2 |
| inrush | [**62**, 28, 28] | 0 |
| limits | [29, **127**, 40] | 1 |
| ct | [34, 32, **88**] | 2 |
| idmt | [**131**, 27, 36] | 0 |
| earth | [**50**, 11, 17] | 0 |
| sat | [32, 13, **73**] | 2 |
| grade | [35, **56**, 11] | 1 |
| C4 | [30, **60**, 35] | b |
| QA | b = 109, others 25–33 | b |

Several distractors are strawmen: «ينفجر المرحّل», «الجهد 13.8 kV أعلى مما يتحمّله المحوّل», «مثله تمامًا», «تفصل لحظيًا». M7 also asks for "each wrong option with its own note". The chain checks have one shared `why`, so a wrong pick gets no note on its own misconception.

- **Fix**:
  - Balance the lengths: move the explanation out of the right option into `why`.
  - Use real misconceptions as distractors, for example for `sat`: «يرى المرحّل تيارًا أكبر من الحقيقي» and «يتأخّر فقط ولا يتغيّر المقدار».
  - Add per-option notes (a `wrong?: Text[]` on the check).
  - Unit test: the correct option is not always the longest.

### I-6. Reverse order leaks C1's key through «تحقّق»

q2 (SI relay time at the LV fault) opens with screen 3. Its 500 kVA instances, 12 of the 36 cases, state «تيار عطل الجهد المنخفض عند 13.8 kV هو **409.3 A**». That is C1's key. A learner who does screen 3 before screen 2 sees it before attempting C1.

- **Reproduction**: ar, 1280 px. Complete the chain. Screen 3: C3 = 0.1, C4 = c. Open «تحقّق» and press «سؤال جديد» on the q2 item until a 500 kVA prompt appears (one draw in three). Screen 2's C1 is still unattempted. Captured in pass B: «…بتيار ضبط 35 A و TMS 0.15، بلا ضبط عالٍ. تيار عطل الجهد المنخفض عند 13.8 kV هو 409.3 A».
- **Fix**: gate q2's 500 kVA instances on `screenOpen(2)` too (or gate q2 on both screens), or draw q2 only from 1000/1500 kVA until screen 2 is open.
- **Related, Minor**: QA's solution prints «1004 A», which is q1's key for its 2000 kVA instance. q1 opens only with screen 2, whose readout shows the same number, so the practical impact is small.

### I-7. Keyboard focus is lost after every reveal

The spec says "focus stays on the control the learner used". In fact, after «اكشف الكسر» or «ماذا ينكسر بعد ذلك؟», the button unmounts and `document.activeElement` becomes `<body>`. This happened in 13 of 14 reveals in both languages; the only exception was `self → dual`, where the same button stays. The next Tab starts again from the top of the page: up to 20 Tabs per step, **129 Tabs** for the keyboard-only chain at 360 px.

- **Fix**: after `open()`, move focus to the new `.bs-next` question group (or its first option), or to the new step's `<li>` (`tabIndex=-1`). Keep the polite announcement.

---

## Minor

- **m-1. 502.1 or 502.0.** The exact value is 502.04 A.
  - c2s, the spec (§3) and this round's brief print 502.1, from 12 × the rounded 41.84.
  - The screen-2 readout, the TCC desc and E1 step 3 print **502.0**.
  - Use «12 × 41.837 = 502.0 A», or round In to 41.84 only in prose.
  - The e2e `KEYS` list has '502.1'. A leak of the displayed form "502.0" would therefore pass the "no key before its attempt" test. Add both forms.
- **m-2. Name before need (M4).** Step 2's question and break name «قاطع المغذّي» and the feeder's «مرحّل» before steps 5 and 6 name the breaker and the relay. The unit test compares only the full English names ("circuit breaker", "protection relay"), so it cannot catch this.
  - Fix: name the grid station's breaker and relay once in the start box, as part of the network the learner already has.
  - Make the test compare the Arabic core noun as well.
- **m-3. The fuse "protects" lamp checks one point.** It compares only the clearing time at the LV fault with the withstand. The relay lamp sweeps the whole range from 2·In. With 100 A on 500 kVA, currents between 42 A and 200 A (< Imin) are never cleared, yet the lamp is green, which makes the fuse look better than the relay.
  - Fix: sweep like `relayCheck`, or reword the lamp to «عند عطل الجهد المنخفض».
  - The IEC 62271-105 transfer-current condition (fuses alone must clear the LV terminal fault, R15-10 §8.101.2) is never violated by the lab's ranges, but it is not named. Add one line in «للمتقدمين».
- **m-4. Vacuum arc.** «قارورة مفرّغة لا يجد القوس فيها ما يحترق» / "the arc has nothing to burn" is wrong. A vacuum arc burns in metal vapour from the contacts, and is interrupted at current zero when the vapour condenses. Suggest «يطفأ القوس عند أول مرور للتيار بالصفر لأن بخار المعدن يتكثّف بسرعة».
- **m-5. Fuse speed.** The en text "melts in milliseconds" overclaims for the LV-terminal fault: a 63 A fuse clears 672 A in about 83 ms. The ar text «أجزاء من الثانية» is right. Align the en.
- **m-6. Withstand wording.** «2 s عند أقصى تيار عطل مارّ» (u[0], TP.withstand) vs the curve's 2 s at In/uk, which gives 2.151 s at the 450 MVA through-fault in E1. Add «(IEC 60076-5 يهمل ممانعة المصدر لهذه القدرات)» so E1's 2.151 s does not look like an error.
- **m-7. Safety wording, step 1.** «لا تستطيع فصله للصيانة…» → «مفتاحًا يفتح ويغلق تيار الحمل». Opening an LBS does not make a transformer safe to work on: that needs isolating, earthing (SEC's three-position LBS, ON/OFF/Earth, R15-01) and locking. Use «لتغيير الحمل أو لعزله» in the break, or add «ثم يُؤرَّض قبل العمل» in «للمتقدمين».
- **m-8. Terms and Arabic** (§B15 and earlier rows):
  - The name chip «قاطع (VCB)» should be «قاطع فراغ (VCB)» (T178).
  - First mention of IDMT should be the long form «مرحّل زيادة تيار بزمن عكسي (IDMT)» (T43), and of TMS «مضاعف ضبط الزمن (TMS)» (T47).
  - «إبرة» is used for both the fuse striker (T09) and SEC's CB "striker", a low-energy trip actuator. These are different devices, so qualify the second as «إبرة فصل القاطع» or «مُشغِّل فصل منخفض الطاقة».
  - «طلقة واحدة» is a calque. Prefer «يعمل مرة واحدة ثم يُستبدل».
  - «إبرة تقفز من المصهر المنصهر» → «من المصهر بعد انصهاره».
  - «دليل المالك» (adv.guide) reads as "owner's manual". Write «دليل صاحب المنصّة».
- **m-9. Chain chrome.**
  - The progress line reads «0 من 14 خطوة» / "Step 0 of 14" on the first step, because it uses the opened count. Use `n + 1`.
  - The whole chain `<section>` is labelled `aria-label="الهدف/Goal"`. Label it «السلسلة» or by the lab title.
- **m-10. Records.**
  - D-083 says "9 with a predict check". The code has 10 (the spec table agrees with the code).
  - `check_tprot.py` mirrors the engine's M ≤ 20 cap, so it is not independent on the point behind I-2.
- **m-11. «في الشبكة» g1.** «لذلك يكفيه TMS صغير: لا مرحّل تحته يحتاج هامشًا» skips the fuses. The feeder must still grade with the tee-off fuses; it can be fast only because MV fuses clear large faults in tens of milliseconds. Rephrase.
- **m-12. Not computed, not stated.**
  - CT short-time thermal duty at 12 kA (50/1 ≈ 240·I_n).
  - Residual (50N) spill on inrush and on unequal CT saturation. VIP uses a fixed 17 % second-harmonic restraint on EF, R17-01.

  Add both to `adv.notModel` and LIMITS.
- **m-13. Result.** «هذا ما تراه في رسومات RMU الحقيقية» → qualify with "in RMUs whose tee-off is a breaker (SEC 32-SDMS-04)". The game's own tee-offs, and many RMUs, are fuse-switches.

---

## What holds

- **The engine**: every lab number reproduces in my model, including the illustrative fuse table, the feeder-only verdicts, E1–E3 and the guide's 3760 / 4873 / 6274 A. Sources match research/15 and research/17 quotes.
- **Predict-first gates**: the screens' gates hold in both orders, apart from C-1 and I-6. Answering wrong opens the break (no dead end). Evidence is recorded.
- **The other checks**: axe (serious and critical) is clean, there is no sideways scroll, and the Arabic reading order is clean at 360 px on the chain, its questions and the three screens. The 6 e2e tests pass, there are no page errors and no duplicate ids.
- **Arabic**: the text is generally natural and clear. «محوّل التيار وعد», «القاطع بلا حواس» and «أعمى عن العطل الأرضي الصغير» work well. Terms follow §B15, except for the points in m-8.

## Appendix: reproduction scripts (were in the scratchpad worktree, removed)

- `chain.mjs`:
  - walks the chain keyboard-only (Tab to an option, Enter, Tab to reveal, Enter) at 360 px in ar and en;
  - logs `activeElement` after each reveal;
  - runs a MutationObserver from `addInitScript` that records any `.bs-q` with `.k-fb` or `.k-opt.right` whose `aria-labelledby` id was not yet answered.
- `walk.mjs`:
  - leak passes A (screen order, 360 px) and B (reverse, 1280 px). Keys are matched by regex: C1 `409[.,]?[23]?`, C2 `502[.,][01]`, C3 `0\.29[23]`, C5 `48[67]\d|48\.7`, C6 `0\.10{0,2} ?A`. The text matched is `.lab` textContent, dialogs and aria/title attributes;
  - axe and an overflow probe at each stage;
  - the per-character reading-order detector. It extracts Latin/number runs, splits them at `.k-chip` boundaries, and requires left-to-right x order within each rendered line.
