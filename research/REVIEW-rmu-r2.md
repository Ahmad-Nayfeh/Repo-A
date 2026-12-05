# Review: «المعرض» (RMU explorer) and «الميدان» (field procedures), round 2

Reviewer: independent (Claude Code session), 2026-12-05.

- **Revision under review:** the round-1 fixes in **8aae6ad**.
- **Revision built and run in the browser:** **bb364d2**. Between the two, only the shared kit changed (`src/lab/kit/LinPlot.tsx`, `LogLog.tsx`, `evidence.ts`, `teach.tsx`). `src/rmu/`, `src/three/`, `switchgear.ts`, `switching.ts`, `tests/e2e/rmu.spec.ts` and `scripts/gates.mjs` are identical.
- **Setup:**
  - Temporary detached worktrees with `node_modules` symlinked.
  - Own build with `--outDir` in the scratchpad.
  - Own preview on port 4263, which was confirmed to answer before Playwright started.
  - `--workers 1`, one browser at a time.
- **Untouched:** nothing under `src/` or `tests/` was edited, and nothing was committed. The worktrees and the server were removed afterwards.
- **Scope:** at the owner's request to save usage, this round was narrowed:
  - verify the five round-1 Important fixes;
  - a safety-wording pass;
  - one automated axe, overflow and bidi pass;
  - `rmu.spec.ts` run three times.
  - Visual sweeps were not repeated.

## How it was checked

- **Gates (8aae6ad):** `node scripts/gates.mjs` passed all 9 gates.
  - 3D budgets: scene 11.0 KB and three 139.6 KB gzip; the entry chunk is free of three.
- **Own build (bb364d2):**
  - The `RmuPage` chunk is 23.4 KB gzip, under the new 32 KB budget.
  - The `scene` chunk is 11.3 KB.
  - The entry chunk contains no `WebGLRenderer`.
- **e2e:** `tests/e2e/rmu.spec.ts` was run 3 times in a row with `--workers 1` and passed **18 of 18** (6 tests per run, 1.7 to 1.9 min each run). Round 1 had 2 failures in 3 runs on the whole-procedure test.
- **Engine** (scratch script bundled with esbuild; it ran before the scope was narrowed, so it is reported here):
  - Breadth-first search with the round-1 invariants (no short, no access unless earthed, no earthed live port, no closing with a blown fuse, no move through a locked shaft or on low gas, refusal kinds match `REFUSAL_KIND`):
    - single RMU with the fuse tee-off: 24 577 states;
    - single RMU with the CB tee-off: 27 649 states;
    - first 120 000 states of `pairNet`.
    - Result: **0 violations**.
  - Every action through `act()` (all switchgear operations plus vpis, detect, phase, prove, screen, permit, clear and gas on both RMUs), as a full breadth-first search of each procedure:
    - isolation: 67 states;
    - restoration: 25 states;
    - 4 000 random 400-action walks for each.
  - The procedure invariants checked:
    - no earth before both ends are tested and the detector is proved twice;
    - no permit without both switch locks, both earth locks and both screens;
    - the cover is opened only with the permit issued;
    - under the permit, no earth, lock or screen comes off;
    - the permit is not cleared with the cover off;
    - B is not closed without phasing;
    - nothing is energised while locks or screens are on;
    - no other unit and no gas state changes.
    - Result: **0 violations**.
  - New codes, by targeted sequences:
    - `cover` at the screen step gives `no-screen`;
    - `cover` at the permit step gives **`permit-first`**;
    - `clear` as the first restore action gives **`cover-first`**;
    - unscreen or unlock-earth before clear gives `permit-open`;
    - the B cover or the A test access at the access step gives `order`.
- **Browser** (chromium with SwiftShader and `gs.dev.labs=1`):
  - **Grid:** ar and en × 360, 390 and 1280 px × `#/gallery/rmu`, `#/field/isolate` and `#/field/restore`.
  - **On each page:**
    - a refusal was shown (gallery: ring 2 «أرّض» from closed; isolate: «أصدر التصريح» at step 1; restore: «انتهى العمل» at step 1);
    - the hint was opened on the field pages and the VPIS part card on the gallery;
    - **every `<details>` was opened**.
  - **Measured:** `scrollWidth − clientWidth`; axe serious and critical on `.rmu-page`; both disclaimer lines.
  - **Arabic reading order:** measured on every page above. A click-through of the whole isolation and restoration then ran in Arabic at 390 and 1280 px. It measured after each step, with the hint shown, and after the `through-open`, `earth-unverified`, `permit-first`, `cover-first`, `close-order` and `phase-first` refusals and both completion texts. For each visible `<bdi>`, per-character `Range` rectangles were used to check three things:
    - the Arabic letter before it sits to its right on the same line;
    - the letter after it sits to its left;
    - its own characters go left to right.
- **Safety sources:**
  - research/07 §3.1 to 3.3, 3.6 and 3.7: the UK DNO operational safety manual, the safety-document chain, the EN 50110-1 five rules as publicly summarised, and the VPIS/VDS rule from IEC 62271-213 and SSEN;
  - docs/terms.md §B10.

## 1. Round-1 Important findings: all hold

| Finding | Verdict | Evidence |
|---|---|---|
| RMU-I1 interlock overclaim | **Fixed** | `through-open` now says the interlock stops *this unit* from earthing its own live busbars or closing them onto its own earth, and that it cannot see the far end of the cable. That agrees with `earth-live`. The gallery intro reads «أيّ الأخطاء تمنعها الأقفال الميكانيكية، وأيّها لا تستطيع منعه». The safety heading reads «المدرّب يمنعه هنا، والمعدّات الحقيقية لا تمنعه», which is true for both `earth-live` and `close-on-earth` (no interlock sees a far-end earth) and for the gallery's relay-trip reclose. |
| RMU-I2 disclaimer on both pages | **Fixed** | `[data-test=rmu-disclaimer]` (ar and en text) and `[data-test=rmu-generic]` appear on all 18 page, width and language combinations. |
| RMU-I3 state-table axe at 360 px | **Fixed** | The wrapper is `tabindex=0 role=region` with an `aria-label`. axe found 0 serious or critical issues in all 18 combinations with every `<details>` open, and the e2e test now opens them too. |
| RMU-I4 flaky e2e test | **Fixed** | The scene's cleanup deletes `window.__rmu`, and the restore wait requires a new scene that is not disposed, plus «الخطوة 1 من 8». The test passed 3 of 3 runs. |
| RMU-I5 role, permit and cover order | **Fixed** | The role is stated on the field page, and the permit step issues the permit to the person in charge, who reads it back and may check. Order on isolation: screens, permit, then `access` («تحت التصريح، أول خطوة في العمل»). Order on restoration: cover, `clear`, then everything else. The engine enforces this (`permit-first`, `cover-first`). This matches research/07: earths come before any safety document, the document comes before work, and on restoration the document is cancelled before earths come off. It also matches EN 50110-1, where all five rules are in place before work starts. |

The minors spot-checked from the code are fixed:
- **m-1:** "at each end" wording.
- **m-2:** VPIS coupling sentence and IEC 62271-213 chip.
- **m-3:** a relay-tripped CB cannot be reclosed in the gallery before the cause is known, and the trip note is shown.
- **m-4:** the low-gas text.
- **m-5:** the cable test is mentioned in `clear`.
- **m-8:** the views state.
- **m-9:** the kit table is `aria-hidden`.
- **m-10:** `getFn` own keys and the fault phase. This holds, but see m-B below.
- **m-11:** the budget.
- **m-7:** hotspots are hidden when their projection is off-stage. This was read in `scene.ts` and not re-measured in the browser.

## 2. Safety wording pass

Every step goal, hint, refusal, card, completion text and disclaimer was read in both languages. **Nothing teaches an unsafe act**, and the order is sound throughout:

- **Isolation:**
  1. Disconnect and lock or tag.
  2. Read VPIS, explicitly as "an indication, not proof".
  3. Prove the detector, test both ends, prove again, noting it is "at each end in reality".
  4. Earth and lock (earth and short-circuit).
  5. Hang notices on the adjacent live units.
  6. Issue the permit, by a person authorised to issue permits.
  7. The cover is opened under the permit.
- **Restoration:**
  1. The cover is refitted under the permit.
  2. The person in charge clears the permit (party, tools and extra earths withdrawn; the cable test is named as outside the exercise).
  3. Notices, then earths, then locks come off, in reverse rule order.
  4. Close A, check phasing at B across the open switch, close B.
- **Disclaimers** are honest and consistent on both pages: generic training; not the employer's rules, schedules, permits or authorised persons; never work live; not a manufacturer's design.
- **VPIS and detector:**
  - Dark lamps are never presented as proof.
  - The shared capacitive coupling is named.
  - "Only the earthing switch gives the dead state" agrees with IEC 62271-213 as publicly summarised and with SSEN §10.5.6 to 10.5.9.
- **Earthing switch making capacity:** «حماية من الخطأ، لا طريقة عمل». This is correct.

## 3. Findings

No Critical findings and no Important findings.

### Minor

- **m-A · The role sentence says more than its source.**
  - **Where:** `UI.role`:
    - «يصدر الشخص المخوَّل **نفسه** تصريح العمل…»;
    - "the **same** authorised person issues the permit".
  - **The source:** research/07 §3.2, from the UK manual, says only that the permit "is issued by a **Senior** Authorised Person". It does not say that this is the person who did the switching. D-060 repeats "the same senior authorised person".
  - **Why it is only Minor:** the next sentence («قواعد جهة عملك هي التي تحدّد من يحقّ له التبديل ومن يحقّ له إصدار التصريح») and the permit goal («لا يصدره إلا شخص مخوَّل بإصداره») contain the risk.
  - **Risk:** the text still implies that authority to switch carries authority to issue a permit.
  - **Fix:** «…يصدر تصريحَ العمل شخصٌ مخوَّل أوّل (Senior Authorised Person)، وكثيرًا ما يكون هو من نفّذ التبديل…» / "a senior authorised person, often the one who carried out the switching, issues the permit…". Correct D-060 the same way.
- **m-B · Engine API: values outside the allowed set are accepted, and the three-position rule can be bypassed through them.**
  - **Reproduce:**
    - `apply(singleNet(), {op:'set', port:'A.r2', to:'x'})` returns ok with `sw:'x'`.
    - Then `apply(net, {op:'set', port:'A.r2', to:'earthed'})` returns ok. This goes from closed to earthed without passing through open.
    - The same applies to `cover`/`test` with `to:'x'`, `cb` with `to:'x'`, `lock` with `shaft:'x'` or `on:'yes'`, and `gas` with `ok:'no'`.
  - **What it cannot do:**
    - The UI cannot send any of these.
    - `act()` is unaffected, because an operation must match a step key exactly.
    - The energy check still refuses any short.
  - **Fix:** validate the operation's fields against their allowed values at the top of `apply` (the m-10 follow-up), and add the chain to `tests/unit/switchgear.test.ts`.
- **m-C · Gallery: a successful earth from open shows only «مؤرَّض ⏚ · VPIS مطفأة».**
  - **Reproduce:** open `#/gallery/rmu`, choose «الحلقة 2», press «افتح O», then «أرّض ⏚».
  - **Why it matters:** this is the one place where "VPIS dark, then earth" succeeds with no word about rule 3, and the gallery is the first page a learner meets.
  - **Fix:** after a successful earth in the gallery, add one line: «في الميدان: تحقّق من غياب الجهد بكاشف مُختبَر قبل التأريض».
- **m-D · Terms against docs/terms.md.**
  - The plural «المصهرات» is used 5 times. T07 gives «مصاهر».
  - T123 «كاشف الجهد» never appears in full; only «الكاشف» / «بالكاشف» are used. Name it in full once, in `prove1` or the VPIS card.
  - The SEC sources line has «من مغلق إلى **أرضي**», where the T118 position name is «مؤرَّض».
  - All §B10 rows are still "owner sign-off pending". This is release-blocking by D-060's own rule, but it is not a review defect.
- **m-E · "Danger" appears twice in the gallery reclose refusal.** The heading «خطر: المدرّب يمنعه هنا…» is followed by text that begins «خطر: فصل المرحّل…». Drop the second «خطر:».
- **m-12 (deferred in D-060):** at 360 px the 44 px hotspot discs still cover the panel indicators. This was not re-measured this round.

## 4. Checks that passed

- **Overflow:** `scrollWidth − clientWidth` is **0** in all 18 combinations and at every step of both procedures at 390 and 1280 px.
- **axe:** **0** serious or critical issues in all 18 combinations, with every `<details>` open, a refusal shown, and the hint or part card shown.
- **Arabic reading order:**
  - No `<bdi>` was out of place in any measured state: 29 to 81 isolates per state, on all three routes at 360, 390 and 1280 px, plus 15 states of the full procedures at two widths.
  - The only Arabic text nodes with Latin characters or digits outside an isolate are «الخطوة n من m» and «صحيح من المحاولة الأولى: n من m خطوات». They contain digits only, which render correctly in RTL.
- **Procedures in the UI:**
  - Isolation completes with the text «…وصدر تصريح العمل للمسؤول عن العمل، وبدأ العمل تحت التصريح بفتح غطاء حجرة الكابل».
  - The restore link leads to step 1 of 8, and restoration completes.
  - Each refusal on the way named its danger.
  - No page errors occurred.
- **e2e:** 3 runs, 18 of 18 passed. The e2e suite also covers: the low tier under SwiftShader, reduced motion as a cut, the whole procedure by keyboard, the live-region announcements, and dispose to zero memory with one canvas.
- **Not repeated this round** (round 1 checked them and the code there is unchanged): the no-WebGL fallback, the full gallery visual sweep, and the evidence seeding.

## Verdict

**Converged.** All five round-1 Important findings hold:
- RMU-I1: interlock wording;
- RMU-I2: disclaimers;
- RMU-I3: state-table axe at 360 px;
- RMU-I4: e2e stability (3 of 3 runs);
- RMU-I5: role and permit-before-access order, enforced by `permit-first` and `cover-first`.

The safety wording teaches nothing unsafe and its disclaimers are consistent. Five Minor findings are open:
- m-A: "the same" person against the source's Senior Authorised Person;
- m-B: the engine accepts out-of-range values, an API-only bypass of the three-position rule;
- m-C: no rule-3 reminder on a gallery earth;
- m-D: term drift;
- m-E: "Danger" twice.

Release still depends on the owner signing off §B10.
