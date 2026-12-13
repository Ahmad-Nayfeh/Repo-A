# Review: interlocking lab `ilock` (the "but… so…" chain, line-up, keys, blocking, synthesis), round 1

Reviewer: independent (Claude Code session), 2026-12-13. Revision: `claude/interlock-lab` at **f720d7a**, tested in place. Nothing under `src/`, `tests/`, `docs/` or `validation/` was edited, nothing was committed or pushed, and `scripts/deploy-site.sh` was not run. The cross-check output went to the scratchpad, not `validation/out`.

**Verdict: not converged.** 1 Critical, 10 Important, 14 Minor.

The engine, the numbers, the gating of «افهم» and «تحقّق», axe, layout and bidi are in good shape. The work left is in three areas:
- one safety message (proving dead);
- predictions that are answered elsewhere before they are attempted (screen 2 for C3/C4, the sheet and the intros for C6 and C1);
- a few engineering and wording corrections.

## How it was checked

- **Build and tests**
  - `npm ci`, then `node scripts/build_docs.mjs && npx vite build` passed. `npx tsc --noEmit` was clean. `npx eslint src/lab/ilock src/engine/interlock.ts` was clean.
  - `npx vitest run tests/unit/ilock-lab.test.ts tests/unit/bidi-strings.test.ts` passed 22/22. The full `tests/unit` passed 375/375.
  - Cross-check: `esbuild validation/dump_ilock.ts` wrote 63 992 line-up rows and 7 776 timing cases. `python3 validation/check_ilock.py` gave **42 617 comparisons, 0 failed**. pandapower is not needed by this script.
  - E2E: `vite preview --port 4391 --strictPort` (started by me), then `PW_PORT=4391 npx playwright test tests/e2e/ilock-lab.spec.ts --workers 1 --trace off`.
    - Full run: **8 passed, 1 failed**: "no key before its attempt (en)", `locator.check: Element is outside of the viewport`.
    - Re-run of that test alone, twice: ar passed both times; en passed once and failed once. The test is flaky (I-10).
- **Engine probes**: my own esbuild script against `src/engine/interlock.ts`.
  - The screen-3 restore sequence, step by step.
  - `reach()` under mechanical only, mechanical + keys, electrical only, and all layers.
  - Key position and length rank of every chain check.
  - The Q1/Q3 case spaces.
  - Names before need: every step's name searched in the goal, the start, and every earlier step's break, fix, question, options, notes and `why`. **No violation in the chain text.**
- **Browser**: Playwright chromium, `gs.dev.labs=1`, `gs.mode=engineer`, ar and en, at 360 and 1280 px.
  - **Coverage**: every screen locked and open, with keys and the electrical layer fitted and an operation done; screen 4 with the wire cut; screen 5 checked; the chain walked to the end; «افهم», «تحقّق» and both sheets.
  - **axe** (all impacts): **no violations** anywhere.
  - **Sideways scroll: 0 px** everywhere.
  - **Tap targets**: every button, select, summary, link and radio label measured. Only the shared "step-by-step solution" summary is under 44 px (32 px; m-12). Every `.il-op`, key button, `select` and `.bs-sim` is ≥ 44 px.
  - **No page errors.**
  - **Leak walk**: I dumped the text of the screens, both sheets, the line-up feedback after operations, the RMU gallery, the substation and the codex, before each item's attempt.
  - **Bidi**: checked at 360 px in Arabic, on screenshots and in the DOM. Every «40 ms»-type run is in its own `<bdi dir=ltr>` and renders in order. The time bar is LTR in both languages, as the spec says.
  - **Release gating**: without `gs.dev.labs`, I opened the RMU gallery, the substation and `#/lab/ilock`.
- **Sources**: read against research/sources/03-pr.md (PR-32…PR-38) and 07-op.md (OP-43…OP-45). The statuses in the `IL` block match the source rows (V for read standards and papers, Vs for read maker documents, S for snippet-only, A for lab assumptions).

---

## 1. Numbers, recomputed

| Quantity | My computation | Lab | |
|---|---|---|---|
| C5: start 30, output 5, wire 0, input 10, margin 20 | arrival 45; T = 45 + 20 = **65 ms** | 65 (wrong map 45 = no margin, 35 = no start: 5 + 0 + 10 + 20) | ✓ |
| E1 arrival (aux relay path): 40 + 5 + 10 + 10 | **65 ms** | 65 (shown) | ✓ |
| E1 shortest selective delay: 65 + 20 | **85 ms** | 85 (blank) | ✓ |
| E1 busbar fault with blocking, delay set 100 ms, CB 60 ms | **160 ms** | 160 | ✓ (label, m-4) |
| E1 saving over a 500 ms graded incomer: (500 + 60) − (100 + 60) | **400 ms** | 400 (blank) | ✓ |
| Q1 space: start {20…50} × out {3,5,10} × path {0,4,10} × input {5,10,15} × margin {15,20,30} minus C5 | 324 − 1 = **323** cases; key = sum | 323; C5 excluded | ✓ (12 other cases also have key 65; harmless, Q1 waits for screen 4) |
| Q2 | key = graded − td (CB cancels) | same | ✓ |
| Q3 space with ≥ 2 ms left | **214** cases; key = td − m − start − out − input | same | ✓ |
| Screen 4 defaults (40/5/aux 10/10, m 20, td 100) | arrival 65, minimum 85, bus 160, graded 560 | readouts 65 / 85 / 160 / 560 | ✓ |

The seeded q1–q3 generate whole milliseconds from their own prompt. check_ilock.py recomputes every dumped instance, and I spot-checked q1 by hand. When start = margin (54 of 323 cases), q1's two wrong values are equal (m-13).

The numbers are labelled honestly:
- every time is an A chip ("illustrative", `IL.times`, `IL.lan`), shaped on PR-32;
- the lab says "A real relay's times come from its manual";
- the key locks are an A chip (`IL.keyLocks`).

---

## Critical

### C-1. The lab teaches that interlocks replace proving dead at the point of work

Three places together say that once the interlocks allow an action, it is safe, and that proving dead is only for what no interlock sees:
- **`S.result`** (`src/lab/ilock/strings.ts:36`): «…والإجراء (برنامج التبديل، والتحقّق من غياب الجهد، وتصريح العمل) يبقى لما لا تراه أي طبقة: الطرف البعيد للكابل.» This places proving dead *only* at "the far end of the cable".
- **Screen 3** is called "get into the transformer safely" (`intro3`, :133). It accepts the first door opening without a hazard as safe (`IlockLab.tsx` `act` → `recordEvidence('ilock.key', …)`) and ends with «أنجزت المهمة … والمفاتيح منعت كل خطوة خارج الترتيب». No step tests for absence of voltage, either before earthing or before touching inside the door.
- **Screen 5 h5** (:196) is the only place a detector appears, again for the far end only.

This is the unsafe habit the review was asked to look for. The lab's own C1 shows why it matters: the case where the interlocks pass and the cable is live (backfeed) is exactly the one that proving dead catches. In real practice the operator checks the voltage indicators (VPIS) before closing an earthing switch, and proves dead at the point of work before touching, whatever interlocks are fitted. An interlock refuses a wrong sequence; it never proves that a conductor is dead.

**Fix** (text and one goal lamp; no engine change):
1. Rewrite the result, ar and en: «…والإجراء يبقى فوق كل الطبقات: برنامج التبديل، والتحقّق من غياب الجهد قبل التأريض وعند مكان العمل دائمًا (التعشيق يمنع الترتيب الخطأ ولا يثبت أن الموصل ميت)، وتصريح العمل، ولما لا تراه أي طبقة كالطرف البعيد للكابل.»
2. On screen 3, add a note above the task and an extra goal lamp line: «قبل التأريض انظر إلى مؤشرات وجود الجهد، وقبل اللمس تحقّق من غياب الجهد بكاشف مُختبَر: المفاتيح لا تفعل ذلك عنك.» A "check indicators / prove dead" button that must be pressed before `ds:earthed` and before `door:open` would make it a habit rather than a sentence.
3. Change `puzzleDone` to «…والمفاتيح منعت كل خطوة خارج الترتيب، والتحقّق من غياب الجهد بقي عليك».
4. Add a row to the «افهم» layers table, or a sentence under it: "Procedure: reaches everything; fails when skipped; guarded by the permit to work. It is not a fifth layer to use when the others run out."

---

## Important

### I-1. A restore can close the breaker onto a transformer the generator is energising, out of step, and the lab calls it a clean restore

- **Where**: `src/engine/interlock.ts:165–176` (`hazardOf`) and `IlockLab.tsx` `START3 = { ...NORMAL, gen: true }`.
- **The probe**: with mechanical + keys and the generator running, I restored in this order: L back to the LV lock, DS closed, **LV breaker closed** (the generator now feeds the transformer and the cable up to the open CB), then **CB closed**. `operate` returns `ok: true, hazard: null` for the CB close, although `txLive(n)` was already true before it.
- **Result**: that is closing between two live systems without a synchronism check, the very break of chain step 14. `restored` turns on and «أنجزت المهمة» appears.
- **A related point**: screen 3's "normal service" already has the "standby" generator running in parallel with the grid through a closed LV breaker. A standby generator normally runs only on mains failure, behind a changeover.
- **Fix**, both of these:
  - Add `if (o.op === 'cb' && o.to === 'closed' && n.ds === 'closed' && txLive(n)) return 'close-unsync'` (and the same for `lv` closing onto a busbar-fed transformer while the generator runs). Give it a hazard string: «أغلقت بين جهتين حيّتين دون فحص تزامن».
  - Describe the source as «مولّد احتياطي موصول دون مبدّل، أو ربط بلوحة جهد منخفض أخرى» and start screen 3 with the generator running only after the MV side is opened. Alternatively, keep it running and make the restore goal require "generator stopped, or LV closed last".
  - Add the hazard to check_ilock.py's restatement and L-04.

### I-2. Screen 2 gives away C3 and C4 before screen 3's predictions

Screen 2 opens after C1/C2, and its layer toggles include the trapped keys. With keys fitted, before C3/C4 have been attempted:
- The key card reads **«المفتاح L (يحرّره قاطع الجهد المنخفض المفتوح)» / "Key L (freed by the open LV breaker)"** (`S.keyName.L`, :80). That is C3's key, «افتح قاطع الجهد المنخفض ليتحرّر المفتاح L».
- Trying "take L into your hand" from normal service shows «المفتاح L محبوس ما دام قاطع الجهد المنخفض مغلقًا: افتح القاطع أولًا» (`why['lv-closed-key']`). I captured this in both languages.
- Walking the sequence on screen 2 shows `why['L-trapped']`, «المفتاح L محبوس في قفل التأريض ما دامت جهة الكابل مؤرَّضة», and `lv-key-out`. Together these are C4's key.
- The e2e "no key" test does not see any of this. It only reads the screens without operating, and `KEYS` has just '65 ms' and one C4 phrase (`tests/e2e/ilock-lab.spec.ts:51`).

**Fix** (one of these):
- (a) Hide the "trapped keys" toggle on screen 2 until screen 3 is open (`screenOpen(3)`). The «see for yourself» lamp `keyEarth` moves to screen 3.
- (b) Move C3/C4 into screen 2's predict block.

Either way, rename the key labels to «المفتاح L» / «المفتاح S» and let the locks' refusals teach what frees them. Add C3's and C4's key texts to `KEYS`, and operate on screen 2 in the leak test.

### I-3. C6 (and C1) are answered by text shown before their attempt

- **C6** (key: the incomer trips after its short delay and the whole board goes dark) is stated, before C6 is attempted, in:
  - **«للمتقدمين»** (`adv.perm`, :240), which can be opened from the first second: «مخطّط الحجب يميل إلى الاعتمادية: إن ضاعت الإشارة فصل أكثر مما يلزم». Confirmed in the browser, ar and en. The e2e sheet check looks only for '65 ms'.
  - **`intro4`** (:156), directly above C6: «إن لم تصله إشارة، فالعطل على القضبان، فيفصل بعد تأخير قصير».
  - Chain step 9's fix, and the glossary «الحجب العكسي» («إن لم تصله إشارة فصل بعد تأخير قصير»).

  With all of these on show, C6 is recall, not prediction.
- **C1** (key: you earth a cable the generator feeds back) is pre-answered by **`intro2`** (:44): «…ومولّد احتياطي على جهة الجهد المنخفض يستطيع أن يغذّي عكسيًا عبر المحوّل». The same sentence refutes distractor c ("a transformer does not pass power from LV to MV").

**Fix**:
- Gate `adv.perm` (and `adv.backup`) on `screenOpen(4)`, as «افهم» does.
- Shorten intro4 to the layout («قاطع وارد وأربعة مغذّيات، وكل مرحّل مغذٍّ يرسل إشارة حجب حين يرى عطلًا»). Leave "no signal → trips" to the chain and the solution.
- Shorten intro2 to «…ومولّد احتياطي على جهة الجهد المنخفض».
- If the glossary must stay as it is, C6 should ask something it does not state. For example, put the cut wire on a *healthy* feeder while the fault is on another one: the answer is selective, and the hidden defect only bites later. Or ask what the operator sees in the control room.

### I-4. «في الشبكة» contradicts the lab: "interlocks only protect within one panel"

`S.grid.g1` (:246): «…وحين يمنعك تصريح العمل، فهذا الإجراء، لأن التعشيق يحمي داخل اللوحة الواحدة فقط.» / "…because interlocks only protect within one panel."

The whole lab teaches the opposite: keys and electrical interlocks reach between equipment and across substations. The sentence also states QA's key («لا يرى معدّات خارج اللوحة»), and the sheet is open before the chain is done.

**Fix**: «…لأن تعشيق اللوحة يرى لوحته فقط، ولا تعشيق يرى الطرف البعيد للكابل.» Gate the sheet's sentence on the chain, or keep it neutral.

### I-5. Screen 5 marks a correct answer wrong: the synchronism check is also an electrical (bay-control) interlock

- **Where**: `S.hz` h7 (:198), `a: 'prot', also: []`.
- **Why it is wrong**: the lab's own source for synchronism check, PR-38, is the ABB **REC650 bay control** IED. In practice synchrocheck (25) sits in the closing circuit or the bay control interlocking as often as in a protection relay. A learner who picks «التعشيق الكهربائي» is marked wrong for a defensible answer, and the screen draws a sharper line between "protection logic" and "electrical interlock" than practice does.
- **Fix**: `also: ['elec']`. Add to `w`: «…يجلس في دائرة الإغلاق أو منطق الخلية أو في مرحّل الحماية». h6 (reclose blocking) could also accept `elec` where the reclose function sits in the bay controller; that one is optional.

### I-6. Links to the unreleased lab are shown to every user (not gated by `labOpen`)

The refusal-box link (`RmuPage.tsx:98`) and the codex link (`Codex.tsx`) are gated. These three are not:
- the RMU gallery parts **"Operating-shaft sockets"** and **"Cable compartment"** (`src/rmu/strings.ts:246, 249`, `labs: [LAB.ilock]`, rendered at `RmuPage.tsx:311` with no filter);
- the substation part **"MV doors and interlocks"** (`src/rmu/subStrings.ts`, rendered at `SubPage.tsx:165`).

Without `gs.dev.labs`, in ar and en, both RMU part cards link to `#/lab/ilock`, and the substation's `part-interlock` card does too. The route opens the full, unreviewed lab, because the router does not check `ready`. Released users would land in a lab whose review rounds have not finished.

**Fix**: filter `sel.labs` through a helper that drops `#/lab/<id>` entries whose `labOpen(id, dev)` is false, in RmuPage, SubPage, CablePage and TxPage. Add an e2e check without the dev flag.

### I-7. The goal does not cover steps 12–15, and steps 12–13 are new breaks, not breaks caused or left by the previous fix (M1, M3, M3b)

- **The goal** (:34) ends with «ولا فصل أوسع أو أبطأ مما يلزم». Steps 13–15 are about **closing** (onto a permanent fault, out of step, onto a "dead" bus that is live). Step 12 is about a fault that stays fed from a second source. None of these is "tripping wider or slower".
- **Step 12** `itrip`: «الحماية تفصل القاطع الذي تتحكّم به فقط. لكن على المغذّي مصدرًا آخر…» has nothing to do with step 11's fix (channel supervision).
- **Step 13** `ar` does not follow from intertripping either.
- **Steps 9 and 15 are fine**: step 9 marks its left break («كل ما سبق يمنع إنسانًا من الخطأ. لكن الحماية…»), and step 15 is caused by step 14's fix.
- **Fix**:
  - Extend the goal: «…ولا فصل أوسع أو أبطأ مما يلزم، ولا عطل يبقى يُغذّى، ولا إغلاق على عطل أو بين جهتين لا تتفقان.»
  - Give 12 and 13 a bridge from the previous fix. Step 12: «الحجب يجعل اللوحة تفصل القاطع الصحيح بسرعة. لكن فصله لا يكفي حين على المغذّي مصدر آخر…». Step 13: «فُصل الطرفان. لكن قاطع المغذّي يعيد الإغلاق تلقائيًا…».
  - Optionally split the chain into two chapters, 1–8 (the person) and 9–15 (the protection) (M11; m-14).

### I-8. «مفتاح» = switch and key is ambiguous exactly where the keys are introduced

The header comment (:8) and terms §B16 promise that a key is always «مفتاح معدني», «المفتاح L/S» or «المفاتيح المحتجزة». The chain breaks this before and at the point where keys enter:
- **Step 7 check**: «…وبعض **المفاتيح** تُشغَّل من مركز التحكم. ما مشكلة **المفاتيح المعدنية** هنا؟» uses the same word for switches and keys in one sentence. Option c («أغلى بكثير من أي نوع آخر من الأقفال») does not resolve which is meant.
- **Step 1 option c**: «المفاتيح تبلى إن شُغّلت كثيرًا» (switches).
- **Step 3**: question «…الحركات الخطأ للمفاتيح» and break «الأقفال تمنع حركات المفاتيح» (switches). These come right before step 4 «مفاتيح معدنية».
- **c1s and `haz['earth-live']`**: «قصر عند المفتاح» (switch).

**Fix**: use «المفاتيح الكهربائية» or «أجهزة الفصل» wherever a switch is meant in the chain and the screens, at least from step 1 to step 7. Step 7's question becomes «…وبعض أجهزة الفصل تُشغَّل من مركز التحكم. ما مشكلة المفاتيح المعدنية هنا؟». Add a unit test: no bare «المفاتيح/المفتاح» in any Arabic string unless followed by «المعدني(ة)», «L», «S», «العزل», «ثلاثي» or «التأريض».

### I-9. In English the correct chain option is often the shortest, and position 2 is rare

Measured over the 11 chain checks (code points):
- **English**: the key is the strictly shortest option in **5 of 11** (cbds, ctl, fail, itrip, sync) and tied for shortest in a sixth (cover).
- **Arabic**: the key is mostly the middle length (rank 1 in 7, rank 0 in 3, rank 2 in 2), which is fine.
- **Positions**: 0 five times, 1 four times, 2 twice. METHOD M7 asks for keys "spread over positions and length ranks". The pilot's review rated the same pattern Important (tprot-r1 I-5).

**Fix**: lengthen the English key or shorten a distractor in those five (e.g. ctl: "An uncontrolled spare key left in a cabinet"; sync: "Both sides close enough in voltage, angle and frequency"). Move two keys to position 2. Extend the unit test that checks positions and ranks to cover both languages.

### I-10. The "no key before its attempt" e2e is flaky, and its key list is too narrow

- **Flaky**: `screen()` uses `locator.check({ force: true })` on a visually hidden radio. In en it intermittently fails with "Element is outside of the viewport": 2 failures in 3 runs.
- **Narrow**: `KEYS` (:51) covers C5's number and one C4 phrase. It misses the keys of C1, C2, C3 and C6 and the QA key. It never operates the line-up, and it checks the sheets only for '65 ms'. That is why I-2, I-3 and I-4 pass.
- **Fix**: click the radio's label, or use `dispatchEvent('click')` (I used this; it was stable). Add the key phrases of C1–C4, C6 and QA in both languages. Do the screen-2 operations listed in I-2 before C3/C4. Dump both sheets before screens 1 and 4 are done.

---

## Minor

- **m-1. Wire-cut overtrip ignores how fast the feeder clears; the incomer's own start time is ignored.** `feederFault` returns `overtrip` for a cut wire at any `td` up to 300 ms. A feeder with an instantaneous element (start + CB ≈ 100 ms) would clear before a 300 ms incomer delay, and the incomer would reset. Measuring `td` from fault inception also ignores the incomer's own start time (conservative). Fix: state both in `timesNote`, «يفترض النموذج أن المغذّي يزيل عطله بعد انتهاء تأخير الوارد القصير، ويعدّ التأخير من لحظة العطل», or add a feeder-clearing time and an `overtrip` only when `td` < feeder clearing.
- **m-2. The lamp "faster than a graded incomer" is always on.** It is `td < D.graded` (500), but the slider stops at 300 (`IlockLab.tsx` Screen4). Fix: let the learner set the graded time, or drop the lamp and keep the readout.
- **m-3. Screen 3's reset does not clear `reached`.** After «ابدأ من الوضع العادي», goal lamps 1 and 2 stay lit. Fix: `setReached(false)` in the reset handler. The evidence is already recorded once, which is fine.
- **m-4. E1 row 3 uses the 100 ms delay set, just after row 2 computed 85 ms.** A learner expects 85 + 60 = 145. Fix: label «مدة عطل القضبان مع الحجب (بالتأخير المضبوط 100 ms)».
- **m-5. `haz['ds-load']` says "cannot break the current" also when the disconnector is *closed* with the breaker closed** (`hazardOf` returns `ds-load` for `o.to === 'closed'`). Fix: «…قوس بين ملامسه: لا يقطع التيار ولا يصنعه بأمان».
- **m-6. `haz['earth-live']` ignores the earthing switch's making capacity.** The RMU gallery says the earthing switch is designed to survive closing onto a live cable a few times (IEC 62271-102 classes E1/E2). The lab says «قصر عند المفتاح، ومن يشغّله أمامه» with no nuance. `notModel` lists the making capacity as left out. Fix: one clause, «…مفتاح التأريض مصمَّم ليصمد لذلك مرّات قليلة، لكنه عطل حقيقي، وليس طريقة عمل».
- **m-7. The edition of IEC 62271-200 is not stated, and -102 is not cited.** OP-45 is Ed. 1 (2003, via IS/IEC). The clause numbers (5.11, 5.102.3, 6.102.2) are that edition's, and later editions renumber. Fix: chip «IEC 62271-200:2003 §5.11». If -102 (disconnectors and earthing switches) is used for the making-capacity clause (m-6), add it as S until read.
- **m-8. The codex card `interlock-kinds` has label 'V'** but cites OP-43 and PR-34, which are Vs. Fix: 'S' (the card type has no Vs), or cite only OP-45 for the V claims.
- **m-9. Gendered English**: "the arc happens at his hand" (step 1 break, :268), "in his pocket" (step 6 option, :313). Fix: "at the operator's hand", "in a pocket".
- **m-10. The screen picker names parts before their need.** «3 · المفاتيح» and «4 · الحجب» are visible from the start, together with the title «…إلى منطق الحجب». Fix: neutral tab names («3 · المهمة», «4 · التوقيت»). The title can stay, as in tprot.
- **m-11. A terse Arabic button label**: «أعِد» on the cover card reads as "repeat". Fix: «ركّب» or «أعِد الغطاء». The aria-label is already full.
- **m-12. Shared kit, seen here.** The `Challenge` "step-by-step solution" `<summary>` is 32 px tall (under 44). At 360 px the `ButSoTable` caption «الملخص: كل كسر وإصلاحه» wraps into a column about 90 px wide (seen in «افهم»). Fix in the kit; check tprot too.
- **m-13. q1 repeats a wrong value** when start = margin (54 of 323 cases). The arrival and "no start" values coincide; it is harmless because the first note wins. Fix: drop the second entry when the values are equal.
- **m-14. One chain of 15 steps holds two subjects** (people: 1–8; protection: 9–15). That is at the M11 limit. Two chapters would also give I-7's goal two clean sentences.

---

## What is good (keep)

- **The engine.** It is small and pure, and every refusal leaves the state unchanged (L-05). The electrical layer never governs *opening* or *tripping*, so the fail-safe design still lets the learner make things safer: the right model. L-04's safety claims hold in my own `reach()` runs:
  - all layers: no hazard;
  - mechanical + keys: no hazard;
  - electrical only: no hazard;
  - mechanical only: door-live, door-unearthed, energise-access, close-on-earth, earth-live, unearth-access.
- **Gating.** The chain's `needs` gating (steps 4, 5, 10, 11) and the «افهم»/«تحقّق» gating work. The chain text has no key and no name before its need. The MutationObserver e2e for transient answers passes.
- **Standards and sources.** The IEC 62271-200 statements in «للمتقدمين» match the cited clauses:
  - disconnector only with the CB open;
  - CB only with the disconnector in a definite position;
  - an interlock-controlled compartment only dead and earthed;
  - earthing through a CB: CB secured against opening;
  - non-mechanical interlocks: no improper situation on lack of auxiliary supply, emergency means identified with a procedure;
  - 50 attempts.

  Reverse blocking, dependability versus security, loss of block, intertripping, reclose on cables, synchrocheck and dead-bus arbitration are stated in line with PR-32…PR-38, with honest statuses.
- **Overrides.** The bypass and the spare key are shown as defeats, never as options, with «لا تتجاوز تعشيقًا» on «جرّب» and OP-08 cited.
- **Accessibility.** axe is clean, there is no sideways scroll and the tap targets pass at 360 and 1280 px in both languages. The bidi runs are isolated, and there is one live region in the line-up.

---

## Resolution (author, 2026-12-13; D-094)

Every Critical and Important finding is fixed; Minors fixed except m-12 (shared kit) and m-14 (left as one chain).

- **C-1 fixed.** The result now puts the procedure above every layer, not after them: proving dead before earthing and at the point of work every time, "an interlock refuses a wrong order; it never proves a conductor dead", the permit, and the far end. Screen 3 adds a "prove dead with a tested detector" panel (at the tee-off cable, at the transformer, with a live/dead reading); earthing and opening the door are refused by «الإجراء يمنع ذلك» until a dead reading taken in the same electrical state (CB, disconnector, LV breaker, generator). The goal lamps, intro and `puzzleDone` say the keys do not prove dead. The «افهم» table gains a fifth row, "the procedure (above every layer)". Source chip `IL.prove` (OP-08 §10.5, OP-13). Unit test on the result and intro; e2e walks the procedure refusals.
- **I-1 fixed.** New hazard `close-unsync` (`joinsLive`): closing the CB onto a transformer the generator backfeeds, or the LV breaker while both run. The generator is now described as behind an automatic changeover (it never parallels by itself). The electrical layer refuses it (`e-sync`); mechanical + keys do not (now stated: keys guard access, not paralleling). The restore goal needs no hazard after entry; e2e shows the hazard when the LV breaker is closed with the generator still on the board, and a clean restore (generator stopped first) completes the task. check_ilock.py restates the rule; L-04 updated.
- **I-2 fixed.** The keys toggle on screen 2 appears only once screen 3 is open (and its lamp with it); key names are just «المفتاح L/S». The e2e checks the toggle is absent before screen 3 and covers C3/C4 key phrases.
- **I-3 fixed.** `adv.perm`, `adv.lan` and `adv.backup` wait for screen 4. intro4 no longer states "no signal → trip"; intro2 no longer says the generator backfeeds. C6 reworded: the cut wire is on feeder 3, the fault on feeder 2 → selective, the defect stays hidden (the overtrip principle stays in the glossary and the chain, and C6 now asks what they do not state).
- **I-4 fixed.** g1: «…فهذا الإجراء: الطرف البعيد للكابل لا يراه أي تعشيق.» No panel-only claim, no QA key.
- **I-5 fixed.** h7 (synchronism check) and h6 (reclose blocking) accept the electrical interlock too, with the reason.
- **I-6 fixed.** `openLabLinks()` (src/rmu/places.ts) drops `#/lab/<id>` links to labs not released (unless `gs.dev.labs`), used by the RMU, substation, cable and transformer pages; unit test.
- **I-7 fixed.** The goal adds "no fault left fed, and no closing onto a fault or between two sides that disagree"; steps 12 and 13 now open from the previous fix («الحجب يجعل الحماية تفصل القاطع الصحيح بسرعة. لكن…», «فُصل العطل من كل مصادره. لكن…»).
- **I-8 fixed.** Up to the keys step a switch is «جهاز الفصل» / «مفتاح الفصل الرئيسي» / «مفتاح التأريض»; c1s and the earth-live hazard say «مفتاح التأريض». Unit test: no bare «المفتاح/المفاتيح» before the keys step.
- **I-9 fixed.** English key length ranks now 2/5/4 (shortest/middle/longest), Arabic 3/6/2; positions 3/4/4 (ctl and sync keys moved to position 2).
- **I-10 fixed.** Radios are clicked through their labels (no forced checks); `KEYS` covers C3, C4, C6 and QA phrases in both languages, also checked in the sheets; the no-key and key-task tests pass 3 of 3 with `--repeat-each 3`.
- **Minors:** m-1 `timesNote` states both model assumptions; m-2 the always-on lamp removed; m-3 reset clears the goals; m-4 E1 row 3 names the 100 ms delay; m-5 «لا يقطع التيار ولا يصنعه بأمان»; m-6 the earthing switch's making capacity named in the hazard; m-7 chips «IEC 62271-200:2003»; m-8 codex card label S; m-9 "the operator's hand", "a pocket"; m-10 screens «3 · المهمة», «4 · التوقيت»; m-11 «ركّب»; m-13 the duplicate wrong value dropped. m-12 partly: the kit's solution summary is now 44 px tall (all labs); the summary-table caption wrap at 360 px is left for a kit pass. Not done: m-14 (one 15-step chain kept; the goal now covers both halves).
