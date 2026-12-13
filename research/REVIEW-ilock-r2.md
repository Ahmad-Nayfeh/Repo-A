# Review: interlocking lab `ilock`, round 2

Reviewer: independent (Claude Code session), 2026-12-13. Revision: `claude/interlock-lab` at **e6d372d**, tested in place. Nothing under `src/`, `tests/`, `docs/` or `validation/` was edited. Nothing was committed or pushed, and `scripts/deploy-site.sh` was not run. All probe scripts and cross-check output went to the session scratchpad.

**Verdict: not converged.** 0 Critical, 2 Important, 7 Minor.

All 11 round-1 Critical and Important items are resolved, in the code and in the running app. Two new Important problems come from the fixes themselves:
- **N-1** comes from I-1. The generator is now described as "behind an automatic changeover", but a changeover is exactly the device that stops backfeed. That contradicts C1's key and screen 3.
- **N-2** comes from I-3. Chain step 11 now contradicts the reworded C6.

Both are text fixes. The engine does not need to change.

## How it was checked

- **Build and static checks**
  - `npm ci`, then `node scripts/build_docs.mjs && npx vite build`: passed.
  - `npx tsc --noEmit` and `eslint` on src/lab/ilock, src/engine/interlock.ts and src/rmu/places.ts: clean.
- **Unit tests**
  - `vitest run tests/unit/ilock-lab.test.ts tests/unit/bidi-strings.test.ts`: 24/24.
  - All of `tests/unit`: 377/377.
- **Cross-check**
  - `esbuild validation/dump_ilock.ts` wrote 63 992 line-up rows and 7 776 timing cases.
  - `check_ilock.py` gave **42 643 comparisons, 0 failed**. That is 26 more than r1, from the new `joins_live` / `e-sync` / `close-unsync` rows and the new L-04 row for mechanical + keys.
- **E2E** (`vite preview --port 4391`, started by me)
  - `ilock-lab.spec.ts`: 10/10.
  - `--repeat-each 3 -g "no key|key task"`: 9/9.
  - `layout.spec.ts -g ilock`: 6/6.
- **Engine probes** (my own esbuild script against `src/engine/interlock.ts`):
  - `reach(NORMAL)` hazards per layer set:
    - all layers: none;
    - electrical only: none;
    - mechanical + keys: `close-unsync` only;
    - mechanical only: 7 hazards, `close-unsync` among them.
  - `gen on` from NORMAL;
  - `e-sync` refusing the LV breaker close;
  - the screen-3 restore paths.
- **Browser** (Playwright chromium):
  - **Release gating**: the RMU gallery parts `shafts` and `cable` and the lab list, with and without `gs.dev.labs`, in ar and en.
  - **Leak walk** in ar and en, with the text of quiz options removed so that only explanations and feedback count. At each stage I dumped the try screens 1–4, «افهم», «تحقّق» and both sheets:
    - fresh, with the chain walked to its first wait;
    - after C1/C2, with 78 operations on screen 2 under three layer sets (mechanical; electrical; mechanical + electrical) and the log opened;
    - after C3/C4, with the keys turned on.

    I searched for the key phrases of C1–C6.
  - **Screen 3 at 360 px** (ar): screenshots of the procedure refusal and the detector panel; sideways scroll 0 px.
- **Option ranks**: code-point lengths of every chain check and of the screen items C1–C4 and C6, in both languages.

---

## Status of the round-1 Critical and Important items

| Item | Status | Evidence |
|---|---|---|
| **C-1** proving dead stays above the interlocks | **Resolved** | See below. |
| **I-1** unsynchronised close | **Resolved in the engine**; its wording created N-1 | See below. |
| **I-2** screen 2 gave away C3/C4 | **Resolved** | See below. |
| **I-3** C6/C1 answered before their attempt | **Resolved**; the C6 rewrite created N-2 | See below. |
| **I-4** «في الشبكة» "only within one panel" | **Resolved** | g1 (:254) now ends «…فهذا الإجراء: الطرف البعيد للكابل لا يراه أي تعشيق». No panel-only claim, and no QA key. |
| **I-5** h6/h7 accept the electrical interlock | **Resolved** | `also: ['elec']` on both (:204–205), with the reason «…في دائرة الإغلاق ومنطق الخلية». |
| **I-6** links to the unreleased lab | **Resolved** | See below. |
| **I-7** goal and bridges into steps 12–13 | **Resolved** | See below. |
| **I-8** «مفتاح» switch/key | **Resolved** for the chain up to the keys step | Steps 1–3 and 7 say «جهاز الفصل» / «مفتاح الفصل الرئيسي» / «أجهزة الفصل». c1s and `earth-live` say «مفتاح التأريض». A unit test guards it. One ambiguous row is left on screen 5 (m-1). |
| **I-9** option length ranks and positions | **Resolved** | See below. |
| **I-10** flaky e2e and narrow KEYS | **Resolved** | See below. |

**C-1, proving dead.** All three places r1 named are fixed:
- **Result** (`strings.ts:36`): «والإجراء يبقى فوقها كلها، لا بعدها… التحقّق من غياب الجهد قبل التأريض وعند مكان العمل دائمًا (التعشيق يمنع الترتيب الخطأ، ولا يثبت أن موصلًا ميت)».
- **«افهم» table**: the fifth row is «الإجراء (فوق كل الطبقات)».
- **Screen 3**:
  - Both earthing and opening the door are refused with «الإجراء يمنع ذلك» until a dead reading is taken in the same state, cb|ds|lv|gen (`IlockLab.tsx:294–296`). I saw both refusals in the browser.
  - The reading is from the engine (`cableLive` / `txLive`).
  - The goal lamps, intro3 and `puzzleDone` all say that the keys do not prove dead.

**I-1, unsynchronised close.**
- `joinsLive` (`interlock.ts:171`) covers two cases: the CB closing onto a generator-backfed transformer, and the LV breaker closing with both sides live.
- `hazardOf` returns `close-unsync`, and `elec` refuses with `e-sync`.
- `check_ilock.py` restates both (`joins_live`, :79). L-04 now expects exactly `{close-unsync}` for mechanical + keys.
- In the e2e, closing the LV breaker with the generator still running gives a hazard, and stopping the generator first completes the task.

**I-2, screen 2 and C3/C4.**
- The `fit-key` toggle and the `keyEarth` lamp are absent until `screenOpen(3)` (`IlockLab.tsx:229–240`). The e2e checks this.
- My operations walk on screen 2 showed no C3/C4 key text.
- The key names are just «المفتاح L/S».

**I-3, C6 and C1.**
- `adv.perm`, `adv.lan` and `adv.backup` wait for `screenOpen(4)`.
- intro4 and intro2 no longer state the answers.
- C6 now asks about a cut wire on a healthy feeder (key a: selective, defect hidden). It no longer asks for something the glossary and chain state.
- The leak walk found no C1 or C6 key before its attempt.

**I-6, release gating.** `openLabLinks` (`places.ts:27`) is used in RmuPage, SubPage, CablePage and TxPage.
- In the browser without the flag, the RMU parts `shafts` and `cable` show no lab link and no empty "labs" row, in ar and en.
- With the flag, the link is back.
- The helper has a unit test, but there is no e2e without the flag (m-7).

**I-7, goal and bridges.**
- The goal (:34) adds «ولا عطل يبقى يُغذّى، ولا إغلاق على عطل أو بين جهتين لا تتفقان».
- Step 12 opens «الحجب يجعل الحماية تفصل القاطع الصحيح بسرعة. لكن…».
- Step 13 opens «فُصل العطل من كل مصادره. لكن…».

**I-9, option ranks** (chain checks; length ranks are shortest/middle/longest):

| | Length ranks | Positions |
|---|---|---|
| Arabic | 3 / 6 / 2 | 3 / 4 / 4 |
| English | 2 / 5 / 4 | 3 / 4 / 4 |

This matches the author's figures, and no English key is now the strictly shortest in a cluster. The screen items are outside r1's scope; see m-2.

**I-10, the e2e.**
- Radios are clicked through their labels. 3 of 3 repeats were stable.
- `KEYS` covers C3, C4, C6 and QA in both languages, and the sheets are checked too.
- My wider leak walk agrees: no key before its attempt.

---

## New findings

### Important

#### N-1. "Behind an automatic changeover" contradicts the backfeed that C1, screen 3 and the new hazard rely on

**Where**
- `src/lab/ilock/strings.ts:44` (intro2: «ومولّد احتياطي يتصل بلوحة الجهد المنخفض عبر مبدّل تلقائي حين تفقد اللوحة تغذيتها»).
- `strings.ts:135` (intro3: «والمولّد الاحتياطي جاهز خلف مبدّله التلقائي»).
- `src/engine/interlock.ts:166–170` (`joinsLive` comment: "The generator sits behind a changeover… it never runs in parallel by itself").
- The same claim is in docs/labs/ilock.md:68–69 and in the e2e comment `tests/e2e/ilock-lab.spec.ts:124`.

**The problem**
- An automatic changeover (transfer switch) selects either the mains input (here, the LV breaker from the transformer) or the generator. It is break-before-make, so it never connects both.
- When the board loses the grid, the changeover disconnects the mains side before it connects the generator. Through a working changeover, the generator therefore **cannot** backfeed the transformer.
- The lab's own physics says the opposite:
  - C1's key (b) is "you earth a cable the generator feeds back through the transformer";
  - `txLive` counts `lv closed && gen` as energised;
  - screen 3 shows the transformer still live after the CB opens.
- So the I-1 fix replaced one inconsistency (a standby set running in parallel) with another (a changeover that backfeeds).

**What it does to the learner**
- A learner who knows what a changeover does reasons that the changeover isolates the transformer, and picks C1's option c, "nothing". They are then marked wrong, and the note «المحوّل يعمل في الاتجاهين» does not answer their real reason. This is the same pattern r1 rated Important in I-5: a defensible answer marked wrong.
- It also teaches a wrong idea of what a changeover is for, inside a safety lab.

**The engine is also ambiguous about the same state.** With **all layers healthy**, "start the generator" from NORMAL is allowed with no hazard (`operate(NORMAL, {op:'gen', on:true})` gives `ok, hazard null`). That lands in cb, ds and lv closed with the generator running, which is the very state that `joinsLive` treats as a forbidden join when it is reached by a close. The e2e does exactly this on screen 2 (`gen:true` first). Under the changeover story the state means "waiting"; under the backfeed story it means "paralleled". The model cannot tell which.

**Fix** (text only; the engine can stay as it is). Describe the source as what the engine actually models: a generator on the LV board that **runs in parallel with the grid** (embedded generation such as a CHP set; a PV inverter would do too).
- When it starts, it synchronises itself.
- When the grid side opens, it keeps feeding the board and, through the closed LV breaker, the transformer, unless its loss-of-mains protection trips it, and nobody may count on that.

Under this story every rule is physically right:
- starting it is fine (it has its own synchroniser);
- C1 is backfeed after the CB opens;
- re-closing the CB onto the islanded transformer, or the LV breaker onto a grid-fed transformer while the generator runs islanded, is `close-unsync`;
- the clean restore stops it first (or would resynchronise it);
- it also foreshadows chain steps 12–14 (intertrip, islanding, synchronism check).

Suggested Arabic:
- intro2: «…ومولّد على جهة الجهد المنخفض يعمل موازيًا للشبكة (يتزامن معها بنفسه حين يبدأ)، ويبقى يغذّي اللوحة إن انفصلت جهة الشبكة ما لم تفصله حمايته».
- intro3: «…والمولّد يعمل موازيًا للشبكة على جهة الجهد المنخفض».
- Rename `dev.gen` / `genL` from «الاحتياطي» to «مولّد جهة الجهد المنخفض».

Update the `joinsLive` comment, docs/labs/ilock.md §screen 2/3 and the e2e comment to match. Alternatively, keep "standby", call it «موصول دون مبدّل يعزل جهة المحوّل», and judge `gen on` with lv, cb and ds closed as `close-unsync` (that one needs engine and check_ilock.py changes).

#### N-2. Chain step 11 now contradicts the reworded C6

**Where**: `strings.ts:372` (step `superv`, `but`): «إن انقطع سلك الإشارة أو خرج مرحّل مغذٍّ من الخدمة فلا تصل الإشارة أبدًا: يفصل الوارد على **كل** عطل مغذٍّ.» / "…the incomer trips for **every** feeder fault."

**The problem**
- This step waits for screen 4. The learner reaches it just after C6, whose solution says: «السلك المقطوع لا يؤثّر إلا على عطل في المغذّي 3» (the cut wire matters only for a fault on feeder 3). The two texts now disagree.
- The step is also inaccurate in engineering terms:
  - A lost branch, or one feeder relay out of service, only affects faults on that feeder.
  - When that feeder's own relay is out, the incomer tripping fast is the correct backup, not an over-trip.
  - Only a break in the common blocking wire at the incomer turns every feeder fault into an over-trip.

**Fix**: «إن انقطع سلك الحجب من مغذٍّ فلا تصل إشارته أبدًا: على أي عطل في ذلك المغذّي يفصل الوارد بعد تأخيره القصير، فتنطفئ اللوحة كلها؛ وإن انقطع السلك المشترك عند الوارد فعلى كل عطل مغذٍّ. هذا المخطّط يفشل نحو الفصل الزائد، لا نحو ترك العطل.» Drop "or a feeder relay out of service", or say it leaves that feeder to the incomer. English the same.

### Minor

- **m-1. Screen 5 h3 uses «مفتاح» for a switch and for a key in the same row.** Where: `strings.ts:201`. The row text «أمر إغلاق… لمفتاح في محطة» means a switch, and its reason «لا يد تحمل مفتاحًا عن بُعد» means a key. The I-8 unit test stops at the keys step, so it does not see this. Fix: «…لجهاز فصل في محطة».
- **m-2. The keys of the screen predictions sit at the long end and never at position c.** Measured in code points:
  - Arabic: the key is the longest in C2, C3 and C4. C3 is the clearest: 41 against 29 and 28.
  - English: the key is the longest in C1, C4 and C6. C4 is the clearest: 72 against 42 and 45.
  - The positions are b, b, b, a, a.

  M7 applies to these items too. Fix: shorten the C4 key («L محبوس في قفل التأريض، وS في الباب يُبقي التأريض» / "L is trapped in the earthing lock while S holds the earth on") and the C3 key (Arabic «افتح قاطع الجهد المنخفض أولًا»), or lengthen a distractor. Move one or two keys to c.
- **m-3. Screen 4's "blocking wire cut" no longer says whose wire.** Where: `strings.ts:177`. After C6 has taught that only the faulted feeder's own wire matters, a bare «سلك الحجب مقطوع» with the result "overtrip" reads like a contradiction. Fix: «سلك حجب هذا المغذّي مقطوع» / "this feeder's blocking wire cut".
- **m-4. `earth-live` says every earthing switch survives fault-making "a few times".** Where: `strings.ts:123`. Class E0 has no making capacity; the game's own codex card `earth-class` says so. Fix: «مفتاح التأريض من فئة E1 أو E2 مصمَّم ليصمد لذلك مرّات قليلة…».
- **m-5. After a hazard during the restore, screen 3 quietly cannot complete.** Where: `IlockLab.tsx:302, 308`. Once `hazAfter > 0`, `puzzle-done` never appears until a reset, and nothing tells the learner. Fix: when a hazard occurs after entry, show «حدث خطر أثناء الإعادة: ابدأ من الوضع العادي لتنجز المهمة». Do not name the generator; that would give the answer away.
- **m-6. At 360 px the detector panel is far from the refusal that sends you to it.** Where: `IlockLab.tsx:319`. The «ليس بعد: تحقّق من غياب الجهد…» refusal shows in the disconnector card, while the detector sits below the six device cards and both key cards, about 900 px lower. Fix: render the prove panel above the line-up, or add «(الكاشف أسفل المفاتيح)» to `proveNeed`.
- **m-7. Housekeeping.**
  - `S.lamp4.fast` (`strings.ts:184`) is unused since the m-2 lamp was removed.
  - r1 I-6 asked for an e2e without the developer flag; only a unit test was added. My browser check passed, so this is not blocking.

---

## What is good (keep)

- **Proving dead is now a habit, not a sentence.** Screen 3's procedure refusals use the same feedback, log and live region as the interlock refusals. A reading stays valid only while cb, ds, lv and gen do not change. The result and the «افهم» table put the procedure above the layers.
- **The new rule is tidy.** `joinsLive` is one shared predicate, used by both `elec` and `hazardOf`. It is restated independently in Python and covered by L-04. Mechanical + keys honestly reach only the unsynchronised close, and the lab says so ("keys guard access, not paralleling").
- **The gating holds under a much wider leak walk than r1's**: 78 operations on screen 2, both sheets, «افهم» and «تحقّق» at every stage. No key text appeared before its attempt.
- **The e2e is stable**, and axe, sideways scroll and tap targets pass at 360 and 1280 px in both languages.

---

## Resolution (author, 2026-12-13; D-094)

- **N-1 fixed (text; the engine already modelled it).** The LV source is now a generator on the LV side that runs in parallel with the grid and synchronises itself when it starts (intro2, C1's stem, intro3, the device name «مولّد جهة الجهد المنخفض (موازٍ للشبكة)», chain step 4's break «…يبقى يغذّي عكسيًا…», the `joinsLive` comment, docs/labs/ilock.md, the e2e comment). Starting it is fine; it keeps feeding the board and, through a closed LV breaker, the transformer when the grid side opens; re-joining the islands is `close-unsync`. No "changeover" claim is left in the lab.
- **N-2 fixed.** Step `superv`: a cut feeder wire bites on a fault on that feeder (the whole board goes dark); the common wire at the incomer, on every feeder fault; "the defect sleeps until the fault comes". The "feeder relay out of service" clause is dropped.
- **Minors:** m-1 h3 «لجهاز فصل»; m-2 C3 key «افتح قاطع الجهد المنخفض أولًا», C4 key «L محبوس في قفل التأريض، وS في الباب يُبقي التأريض» (shorter; positions come from the kit's per-item hash and stay); m-3 «سلك حجب هذا المغذّي مقطوع»; m-4 «مفتاح التأريض من فئة E1 أو E2…»; m-5 a note after a hazard during the restore («حدث خطر أثناء الإعادة: ابدأ من الوضع العادي…», not naming the cause); m-6 the detector panel now sits above the line-up; m-7 the unused lamp string removed (the I-6 e2e without the flag stays a unit test plus the reviewer's browser check).
