# Review: «المعرض» (RMU explorer) and «الميدان» (field procedures), round 1

Reviewer: independent (Claude Code session), 2026-12-04. Revision: `claude/tayyar-platform` at **9515b06**.

The review ran in a temporary detached worktree of that commit, with `node_modules` symlinked. It used its own build (`--outDir` in the scratchpad) and its own preview on port 4247. Nothing under `src/` or `tests/` was edited, and nothing was committed. The worktree and the server were removed afterwards.

## How it was checked

- **Gates**: `node scripts/gates.mjs` in the worktree passed all 9 gates:
  - tsc, eslint, import boundary, sources and vitest;
  - the Python cross-check;
  - the build;
  - the bundle budgets;
  - the 3D budgets with the entry chunk free of three. Measured sizes: scene 11.0 KB, three 139.6 KB, three-post 11.3 KB, assets3d 0.42 MB.
- **Own build** (gzip):
  - The `RmuPage` chunk is 20.1 KB and the `scene` chunk is 10.9 KB.
  - The entry chunk contains no `THREE.WebGLRenderer`.
  - `RmuPage` imports only `index`, `teach` and `evidence` statically.
- **e2e**: `tests/e2e/rmu.spec.ts` was run against port 4247 with `--workers 1`.
  - First run: 5 passed and 1 failed.
  - The whole-isolation test was then run on its own twice: 1 passed and 1 failed. It is flaky; see RMU-I4.
- **Engine attack** (scratch script bundled with esbuild that imports `switchgear.ts` and `switching.ts`):
  - A breadth-first search ran over every operation, including `gas`, `fault`, `replaceFuses`, covers and both padlocks. It explored every reachable state of one RMU (16 896 states with the fuse tee-off, 27 648 with the CB tee-off) and the first 60 000 states of the two-RMU `pairNet`.
  - It checked these invariants:
    - no live node is ever earthed (short);
    - no cover or test access is open unless the unit is earthed;
    - no earthed port is live;
    - no fuse-switch is closed with a blown fuse;
    - no move goes through a locked shaft;
    - no move happens with low gas;
    - every refusal's `kind` matches `REFUSAL_KIND`.
  - 3 000 random 400-action walks through `act()` were run for each procedure. They checked that nothing is earthed before both ends are tested with a detector proved twice, that no permit is issued without both earth padlocks, and that nothing is done in restore before the permit is cleared.
  - Targeted wrong orders were also tried.
- **Browser** (Playwright chromium, `gs.dev.labs=1`, one browser at a time):
  - **Full procedures**: isolation and restoration done by clicks in Arabic at 390 and 1280 px, with a hint opened at every step and a spread of refusals.
  - **Gallery sweep**: every part card and every operation on every unit, for both tee-off types, at 360 and 1280 px.
  - **Bidi**: after every action, each `<bdi>` was checked from per-character `Range` rectangles. The script checked that the Arabic letter before the run sits to its right and the one after it to its left on the same line, and that the characters inside the run go left to right. Any text node mixing Arabic and Latin outside a `<bdi>` was listed.
  - **Overflow and axe**: ar and en × 360, 390 and 1280 px × the three routes, with every `<details>` opened, the hint shown and a refusal shown. `scrollWidth − clientWidth` was measured, and axe was run on `.rmu-page`.
  - **No WebGL**: chromium was started with `--disable-webgl --disable-webgl2 --disable-3d-apis`.
  - **Reduced motion and keyboard**: reduced motion on the field page at the high tier; keyboard Tab order through the stage; hotspot activation with Enter.
  - **Evidence**: other labs' skills and `gs.evItems` were seeded, then isolation was done with one wrong move and one hint, then reset and redone.
- **Public sources** consulted for the safety check:
  - the EN 50110-1 five rules as publicly summarised;
  - IEC 62271-213 and the Schneider VPIS/VDS FAQ;
  - the project's research/07 §3 (UK DNO safety manual) and research/15.

---

## 1. Safety and correctness of the procedures

**The order is sound.** No step teaches earthing before proving dead.

Isolation runs in this order:
1. Open both ends, then padlock and tag each one (rules 1 and 2).
2. Read the VPIS lamps. They are labelled "an indication, not proof".
3. Prove the detector, test both ends, prove it again (rule 3).
4. Earth both ends and padlock each earth (rule 4).
5. Hang notices on the adjacent live units (rule 5).
6. Open the cable cover, then hand over for the permit.

Restoration runs in this order:
1. Clear the permit.
2. Refit the cover.
3. Remove the notices.
4. Unlock and remove the earths.
5. Remove the switch padlocks.
6. Close end A, check phasing at B, close B.

The procedure engine enforces each of these points:
- Earthing before the tests is refused (`earth-unverified`), and the refusal states that dark VPIS lamps are not proof.
- Earthing after the tests but before the second prove is refused (`prove-after`).
- Using the detector before it is proved is refused (`unproved`).
- Restoration cannot start while the permit is open (`permit-open`).
- No earth comes off before the cover is back (`cover-first`).
- Closing with the far-end earth still on is refused by the switchgear (`close-on-earth`).
- Closing the ring before the phasing check is refused (`phase-first`).
- Wrong switches are refused (`wrong-switch`).

None of the 6 000 random walks broke any of these rules.

The "VPIS is not proof" teaching agrees with IEC 62271-213 as publicly excerpted: such a system does not tell "voltage not present" from "dead", and it is the earthing switch that gives the dead state. The part card on the earthing contacts says the switch's making capacity is "a protection against error, never a method", which is right.

The field disclaimer is honest and bilingual: «لا يحلّ محلّ قواعد السلامة في جهة عملك … ولا تصاريح العمل، ولا الأشخاص المخوَّلين. لا تعمل أبدًا على معدّات حيّة.»

## 2. Findings

### RMU-I1 · Important · The «through-open» refusal over-claims what the interlock does, and contradicts «earth-live»

- **Where:** `src/rmu/strings.ts:132–133` (`REFUSAL['through-open']`):
  - «هذا قفل ميكانيكي يمنع تأريض موصل حيّ أو وصل الجهد على أرضيّة»
  - "This mechanical interlock stops earthing a live conductor or energising onto an earth."
- **Reproduce:** open `#/field/isolate` (or `#/gallery/rmu`), select RMU A · Ring 2 and press «أرّض ⏚». It is the first refusal most learners will see.
- **Why it matters:** the closed→open→earthed sequence stops the switch from earthing straight from its own live busbar. It does **not** stop the learner from earthing a cable that is live from the far end. That is exactly what `earth-live` (`strings.ts:152`) says, correctly: «القفل الميكانيكي … لا يرى الطرف البعيد». In a real RMU nothing mechanical prevents that second mistake. Teaching that "the interlock stops earthing a live conductor" builds the most dangerous misconception in RMU switching. The gallery intro reinforces it: «لترى كيف تمنعك الأقفال الميكانيكية من الخطأ» / "see how the mechanical interlocks stop a wrong move".
- **Fix:**
  - Narrow the sentence, for example: «… يمنع وصل الأرضي مباشرة بالباسبار الحيّ في هذه الوحدة. لا يرى الطرف البعيد للكابل: تأريض كابل حيّ من طرفه الآخر لا يمنعه إلا التحقق من غياب الجهد.»
  - Soften the gallery intro to «… كيف تمنع الأقفال بعض الأخطاء، ولماذا لا تمنعها كلها».

### RMU-I2 · Important · The safety disclaimer is missing from «المعرض», and the "not a manufacturer's design" line is missing from «الميدان»

- **Where:** `RmuPage.tsx`.
  - `Gallery` shows only `UI.generic` ("A generic teaching model; it shows no manufacturer's design.").
  - `Field` shows only `<Disclaimer/>`.
- **Reproduce:**
  - Open `#/gallery/rmu`: there is no `[data-test=rmu-disclaimer]`.
  - Open `#/field/isolate`: the text «لا يمثّل تصميم أي مُصنِّع» appears nowhere on the page.
- **Why it matters:**
  - The gallery invites the learner to operate earthing switches, covers and fuses on 13.8 kV equipment. It says "the trainer refuses" for safety cases, yet it never says that the employer's rules, schedules and authorised persons govern.
  - The field page runs a switching schedule on a model whose interlocks may differ from the learner's real switchgear, without saying so.
- **Fix:** render both `UI.generic` and `<Disclaimer/>` on both pages (D-060 already promises "labelled so on the model and the page").

### RMU-I3 · Important · State table: axe *serious* `scrollable-region-focusable` at 360 px (en)

- **Where:** `.rmu-table-wrap` (`RmuPage.tsx`, `StateTable`).
- **Reproduce:**
  1. Open `#/gallery/rmu`, `#/field/isolate` or `#/field/restore` with `gs.lang=en` at 360×800.
  2. Open «State table».
  3. Run axe on `.rmu-page`.
- **Result:** the table scrolls sideways inside its wrapper, and the wrapper cannot be focused, so keyboard users cannot scroll it. The e2e axe test misses this because it leaves the `<details>` closed.
- **Fix:**
  - Give the wrapper `tabIndex={0}`, `role="region"` and an `aria-label` of the caption, or let the table wrap.
  - Open the `<details>` in the axe test.

### RMU-I4 · Important (test) · The whole-procedure e2e test is flaky: restore actions are sent to the old page

- **Where:** `tests/e2e/rmu.spec.ts:126`. The test waits with `waitForFunction(() => !!__rmu && location.hash.includes('restore'))`.
- **The race:** `window.__rmu` still holds the *isolation* scene, which is disposed but not cleared. The wait therefore returns before the restore page mounts. `op-clear` then lands on the finished isolation, and every later action is refused with `permit-open`.
- **Measured:** 2 failures in 3 runs. The failure snapshot shows «الخطوة 1 من 8» with everything still earthed and locked.
- **Fix (test only):** wait for `[data-test=step-goal]` to contain the restore goal, or for a new `__rmu` (`!== old`), as the dispose test already does.

### RMU-I5 · Important (judgement) · Who does what: the learner switches and earths 13.8 kV, then "the authorised person, not you" issues the permit; the cable cover is opened before the permit

- **Where:**
  - `UI.completeIsolate`: «يصدر الشخص المخوَّل تصريح العمل الآن، لا أنت»;
  - `OPS.permit`: "Hand over to the authorised person for the permit";
  - step `access` (`switching.ts`, ISOLATE), which comes before `permit`.
- **The role problem:** in the practice the procedure cites (a UK DNO safety manual), the switching, earthing and permit issue are done by the same senior authorised person. A person who is not authorised for the permit should not be operating HV switchgear either. As written, the role is unclear, and the text could read as "anyone may switch; only the permit needs authority".
- **The cover problem:** opening the cable compartment is usually the working party's first act *under* the permit, or a step of the authorised person's own schedule. It is not a step taken before the safety document by an unnamed person.
- **Fix:**
  - State the learner's role once, for example «أنت في دور الشخص المخوَّل الذي ينفّذ برنامج التبديل المعتمد».
  - Word the permit step as issuing the permit to the person in charge of the work.
  - Either move `access` after `permit`, or label it as part of the authorised person's schedule.

### Minor

- **m-1 · Prove–test–prove across two substations.** The procedure proves the detector once, tests A and B, then proves once more. In practice A and B are separate sites, and the prove–test–prove cycle is done at each one. The logic is not unsafe (the second prove still comes before any earth), but the step text should say "at each end".
- **m-2 · Detector at the VPIS sockets.**
  - The VPIS part card says the detector plugs into the same capacitive-interface sockets as the lamps. A broken coupling would fool both, and the app does not say so.
  - IEC 61243-5 practice checks the interface itself. IEC 62271-213 says only the earthing switch gives the dead state.
  - **Fix:** add one sentence on checking the interface, or name it as a limit.
- **m-3 · Relay trip then immediate reclose.** In «المعرض» with the CB tee-off, press «عطل في جهة المحوّل» and then «أغلق القاطع». The breaker recloses at once and nothing warns. The fuse path does warn: «لا إغلاق قبل تبديل المصهرات … ومعرفة سبب العطل». Add the same "find the cause / control's instruction before reclosing" note to the CB path.
- **m-4 · Low gas blocks a manual CB open but not a relay trip.** In the engine, `cb` returns `gas-low`, but `fault` still trips. The text says every switching operation is blocked. Either say that protection trips are modelled as still working, or block both.
- **m-5 · Restore has no cable test.** It energises a cable whose termination was just replaced, with no mention of the post-work cable test that normally comes first, under its own safety document. Phasing is present. One sentence in `clear` or `closeA` would cover it.
- **m-6 · Terms.**
  - The strings depart from docs/terms.md:
    - «قاطع دارة» against T05 «قاطع (قاطع دائرة)»;
    - «مفتاح قطع حِمل» (part «switch») against T06 «مفتاح فصل الحمل»;
    - «مفتاح بمصهرات» against T07 «مفتاح بمصهر».
  - «الفاصل» (disconnector) has no row, and terms.md lists «مفتاح عزل» as the disconnector.
  - The safety vocabulary (تصريح العمل، الشخص المخوَّل، كاشف الجهد، مفتاح التأريض، إعادة التوصيل، لافتة «خطر – حيّ») has no rows. Add them for owner sign-off.
- **m-7 · Clipped hotspots can still be reached with Tab.**
  1. On `#/field/isolate`, choose «وحدة الحلقة B». The camera moves to B.
  2. Tab from the canvas.
  - Result: A1 and A2 take focus while lying outside the clipped stage, so the focus is invisible (WCAG 2.4.7). At 390 px, after choosing A, all three B hotspots are off-stage.
  - **Fix:** hide or `inert` hotspots whose projected point is outside the canvas.
- **m-8 · The field "Views" buttons always report «الوحدتان» as pressed.** `value={'both'}` is a constant, even after the view moves to A or B.
- **m-9 · Two state tables on the page.** The kit's hidden table and live region sit inside `.rmu-stage[dir=ltr]`, next to the page's visible table, so screen-reader users get two tables with the same content. Consider `aria-hidden` on one of them, and `dir="auto"` on the hidden one.
- **m-10 · Engine API robustness.**
  - `apply(net, { op: 'set', port: 'A.constructor', to: 'open' })` throws a `TypeError`. The same happens for `A.toString` and `A.__proto__`, because `fns[fn]` reads from the prototype.
  - `'A.r1.x'` is accepted as `A.r1`.
  - `fault` with `phase: 5` grows the fuse array.
  - None of these can happen from the UI. Use an own-property lookup and validate `fn ∈ FN_IDS` and `phase ∈ {0,1,2}`.
- **m-11 · Wording and gate gaps.**
  - D-060 says refusals "flash a ring". The code shows a steady 1.4 s ring, and it is drawn without animation frames under reduced motion. Fix the decision text.
  - The `RmuPage` chunk (20.1 KB) falls under no budget in `gates.mjs`, which only matches `Lab-*.js`.
- **m-12 · Hotspots cover the panel at 360 px.** On the field view the 44 px discs A1–B3 sit over the mimic, the VPIS lamps and the indicators. They are readable in the state table, but the model's own position indicators are hidden.

## 3. Checks that passed

- **Interlocks:**
  - The exhaustive search found no illegal state for one RMU (all 16 896 / 27 648 reachable states). The first 60 000 states of the two-RMU network were also clean.
  - Through the UI, every attempted illegal move was refused with its own code and kind: interlock, safety, state or procedure. The tries covered closed→earthed, cover while closed, a locked shaft, earthing live from the far end, closing onto a far earth, wrong switches and the CB tee at B.
- **3D:**
  - Software GL (SwiftShader) gives the low tier (e2e).
  - Without WebGL the page shows «العرض ثلاثي الأبعاد غير متاح…». The procedures still work, and the page's own live region is shown and announces refusals.
  - Under reduced motion, choosing RMU B is a one-frame camera cut and a refusal ring adds no frames.
  - Dispose returns `renderer.info.memory` to 0/0, and only one canvas remains after a route change (e2e).
  - The entry chunk is free of three, and the 3D budgets pass.
  - Every operation is a real button. Hotspots activate with Enter: A3 selects «الوحدة A · الحلقة 2». The canvas takes arrow, Shift, +/−, Home and number keys.
- **Arabic reading order:**
  - No `<bdi>` was out of place in any measured state:
    - all gallery part cards and operations for both tee-off types;
    - every field step goal, hint, refusal, log line and completion text, at 390 and 1280 px.
  - No mixed Arabic–Latin text node sat outside an isolate.
- **Overflow:** `scrollWidth − clientWidth` was **0** in every case: ar and en × 360, 390 and 1280 px × the three routes, and every gallery and field state swept.
- **axe:** no serious or critical issues apart from RMU-I3. Arabic was clean at all widths, and English was clean at 390 and 1280 px.
- **Evidence:**
  - First attempts are recorded per step as `field.isolate.<step>`. A wrong move or a hint before completing a step marks that step not-first-time; the run with one of each gave «7 من 9».
  - Resetting and redoing adds nothing: the per-learner item dedup works.
  - Seeded `gs.skills.sc.ik3` and the earlier `gs.evItems` entries were left unchanged.
  - The home screen and game still load afterwards. No page or console errors appeared.

## Verdict

The procedures teach the right order and the engine holds its interlocks: no route through the UI or the API reached an unsafe state, and the 3D, bidi, overflow and evidence checks pass.

**Not converged:** five Important findings remain.
- **RMU-I1**: the «through-open» refusal over-claims what the interlock prevents and contradicts «earth-live». This is a safety misconception.
- **RMU-I2**: each page is missing half of the disclaimer.
- **RMU-I3**: axe serious on the state table at 360 px (en).
- **RMU-I4**: the whole-procedure e2e test is flaky.
- **RMU-I5**: the learner's role, the permit issuer and the place of the cable-cover step are unclear.
