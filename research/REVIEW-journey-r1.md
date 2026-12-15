# Review: D-106 (concept map, the 3D lesson player and Unit 0 «رحلة الكهرباء»), round 1

_Independent review, 2026-12-15. Commits 20338cc and 2047fe5 on `claude/tayyar-platform`, read as
`git diff 0b98805..2047fe5` (34 files, +2221 / -97), against the design brief the author was given (not the author's
notes). No app code was changed by this review; the probe scripts were throwaway and are not committed._

## Summary

| Rating | Count |
|---|---|
| Critical | 0 |
| Important | 4 |
| Minor | 12 |

What was checked, and how:

- **Build and tests.** `npm ci`; `npx vitest run`: 62 files, 614 tests passed. `node scripts/gates.mjs`: 8 of 9 gates
  passed (types, lint, import boundary, sources, vitest, build, bundle budgets, 3D budgets and entry free of three);
  the Python cross-check failed only because `pandapower` is not installed on the review machine (not related to
  this diff). Entry chunk 27.0 KB gzip without three.js; `JourneyPage` 4.1 KB gzip and imports no three chunk;
  `journeyScene` 7.7 KB is its own lazy chunk.
- **E2E.** `PW_PORT=4403 npx playwright test tests/e2e/journey.spec.ts tests/e2e/path.spec.ts --trace off --workers 1`:
  15 of 15 passed (Chromium).
- **Own probes** (`vite preview`, Chromium/SwiftShader, `gs.q3d=low` unless stated): every step at 360 × 740 and
  412 × 915, ar and en, `isMobile`, `hasTouch`; bounding boxes of the stage, the in-scene labels and choices, the
  caption, the controls and the fixed tab bar (`elementFromPoint` for tappability); `renderer.info`; axe with the
  stage included; the Tab order on a check step; 22 deep-link navigations in a row; the first launch with no saved
  quality (low tier, so «اعرض المجسّم ثلاثي الأبعاد»); autoplay durations from `stepSeconds`.
- **Facts.** Every caption of `src/journey/u0.ts`, every definition in `src/journey/concepts.ts` and
  docs/CONCEPT-MAP.md, against research/sources/01-ksa.md and textbook physics.

What holds (no finding):

- **Saudi facts:** 60 Hz (KSA-02, KSA-03 §2.4.2); transmission voltages 110, 115, 132, 230, 380 kV, so "110 to 380 kV"
  (KSA-03 §2.4.3); 380/132 kV bulk supply (KSA-32), 132/13.8 kV substations (KSA-31), 13.8 kV rings with RMUs and
  package substations 500/1000/1500 kVA (KSA-02), 400/230 V (KSA-01, KSA-33). "Stepped down three times"
  (380 → 132 → 13.8 → 0.4 kV) is right. No employer name, SEC/Qiyas branding, customer or project in any user text.
- **Physics:** losses ∝ I² ("doubling the current makes four times the heat"); same power at higher voltage needs
  less current; step-up at the plant, step-down at bulk, grid and distribution transformers; ring fed from two
  sides; RMU with two ring switches and a tee-off to the transformer; Dyn11 (LV 30° ahead), line = √3 × phase
  (400/230 V), three-position switch passes through open, a dark VPIS lamp does not prove dead, the five safety
  rules, 6 K doubling of paper ageing (IEC 60076-7), EPR = earth current × earthing resistance, FPI fault location
  between the last raised and the first lowered flag. Dot density per metre on screen falls from the generator to
  380 kV and rises again on 13.8 kV and LV, as the captions say.
- **Pedagogy:** the first launch goes straight into the player (`#/` replaced by `#/journey/u0`, Back does not bounce);
  step 1 is the whole picture with five part names in the scene and no question; a ring and dimming on the part
  talked about; checks only at the end and they teach nothing new (unit test); the last teaching step pulls back to
  the same whole view; every caption is one or two sentences in both languages, no en or em dash; 17 steps (15
  teaching, 2 checks); about 2.5 min (ar) and 3.3 min (en) of autoplay, so "3 دقائق" is fair.
- **Concept-order test:** `tests/unit/concepts.test.ts` walks the path in order (a journey split into its steps) and
  fails on any concept used before it is taught, taught twice or never, or taught before its prerequisites; every
  lab, exhibit, game lesson, field procedure, encyclopedia stage and card and glossary term is mapped. (It checks the
  declared `teaches`/`uses` lists, not the caption text: see m-2.)
- **Player:** lesson as data (`Step` states the whole scene, so a deep link or Back needs no replay); play, pause,
  back, next, step counter, per-step progress bar, autoplay that stops at a question; deep links from «الموسوعة»
  open paused on the step; the caption is a polite live region; the steps as text with sources and the «افتراض» /
  «ملاحظة» notes; without WebGL the checks are buttons under the caption; reduced motion cuts (no flight), the dots
  stand still and the loop goes idle (≤ 1 frame in 3 s); the end heading takes focus.
- **Keyboard and axe:** Tab order on a check step is back arrow → the three in-scene choices (role=button, Enter
  works) → Back → Play → Next → the text list; axe (serious/critical) clean with the stage included on steps 1 and
  16; every control and choice is 48 px or more; the encyclopedia «تُشرح في المسار» link is 48 px high.
- **Phones:** no sideways scroll at 360 or 412 px in either language; the canvas has `touch-action: pan-y pinch-zoom`
  and the overlay is `pointer-events: none` (no scroll trap); draw calls 61-67 on the whole view and 14-37 on close
  views, 66 k triangles; DPR capped by tier (1 on low, 1.5 on mobile medium); the dots are one `Points` object per
  flow; the loop idles when paused.
- **Progress:** every station id of 1.6.0 is kept; `gs.journey.<id>` is the only new key and is additive; a broken
  value reads as null; `mergeValue` merges it "finished first, then furthest" and the transfer path carries every
  `gs.` key; a 1.6.0 learner with lessons and a gallery done keeps them done and is not redirected (e2e).

## Important

### I-1 On a 360 × 740 phone the fixed tab bar covers the player's controls; the e2e check that should catch it is vacuous

- **Files:** src/journey/journey.css:109 (`.jr-stage` `block-size: clamp(240px, 50svh, 520px)` at ≤ 600 px),
  tests/e2e/journey.spec.ts:143 (`page.locator('.tb-nav')`).
- **Evidence** (step 1, page not scrolled): the bottom tab bar `.tb-items` (fixed, src/phone.css:70) starts at
  y = 660. Arabic: Back/Next 690-738, Play 686-742, so `elementFromPoint` at their centres hits the tab bar, not the
  buttons. English: the caption ends at 727 and the controls are at 735-791, below the screen. At 412 × 915 they fit
  (Play ends at 831 ar, 837 en against the bar at 835: 2 px under it in English). The brief asks for the controls
  above the bottom navigation bar; on the commonest small phone the learner sees a playing scene and a caption
  partly hidden, with no visible Pause or Next until they scroll. The test looks for `.tb-nav`, which does not exist,
  so `bar` is null and it compares with the viewport height, and it only runs in Arabic.
- **Suggested fix:** keep the panel on the first screen: on phones size the stage from what is left,
  e.g. `block-size: clamp(200px, calc(100svh - var(--navbar-h) - <app bar + title + panel height>), 520px)`, or hide the
  page sub-title and shrink the stage to `42svh` at ≤ 400 px height-class; alternatively make `.jr-ctl`
  `position: sticky; inset-block-end: calc(var(--navbar-h) + var(--safe-b))` with the page background. Fix the test:
  use `.tb-items`, check both languages and the longest caption (step 12 in English), and assert that
  `elementFromPoint` at the centre of Back, Play and Next returns the button.

### I-2 Autoplay runs behind «اعرض المجسّم ثلاثي الأبعاد» and while the scene loads

- **File:** src/journey/JourneyPage.tsx:44 (`playing` starts true), 49-50 and 100-105 (the timer depends on
  `playing`, `i`, `lg`, `ended`, not on `state`).
- **Evidence:** first launch with no saved quality on a low-tier GPU (SwiftShader): the home sends the learner to the
  journey, the stage shows the start-3D button, and after 20 s the counter has moved from "Step 1 of 17" to
  "Step 2 of 17" with nothing drawn. On a weak phone, which is exactly where the tap gate appears, the first
  minutes of the advance organiser play as text over an empty stage; when the learner taps, the scene starts at
  step 3 or 4 and the whole-picture step is gone. The Tap3D text also says "The parts list below works without it",
  but this page has no parts list.
- **Suggested fix:** start paused while `state` is `'tap'` or `'loading'` (`const live = state === 'ok' || state ===
  'nogl'`; run the timer only when `playing && live`), and start playing on the tap. Give Tap3D a `hint` prop so the
  journey says «الخطوات نصًا أدناه تعمل دونه» / "The steps as text below work without it". Add an e2e case with no
  `gs.q3d` (start-3d visible, counter unchanged after one step's duration).

### I-3 Check 1's right answer, and the "Power plant" name of the opening view, are cut off by the stage edge on phones

- **Files:** src/journey/journeyScene.ts:532-555 (`declutter` slides labels inwards horizontally only) and 438-452
  (`ask`: choice buttons are never clamped); src/journey/u0.ts:105-114 (check 1 at `VIEW_ALL`, choice `gsu` 40 m above
  the step-up transformer).
- **Evidence** (stage box vs element box): step 16, choice «محوّل الرفع» / "Step-up transformer" (the correct answer)
  starts at x = -8 (360 ar), -46 (360 en), -2 (412 ar), -40 (412 en); at 360 en it also ends 5 px below the stage
  bottom. Its text is cut ("p-up transformer") and it is the only partly hidden choice. Step 1 and step 15
  (the two whole views), label «محطة التوليد» / "Power plant": y = 539 for a stage ending at 532 (360 ar), 615 + 25
  for a stage ending at 622 (412): the first name of the advance organiser is clipped at every phone size.
  `overflow: hidden` on `.jr-stage` hides the rest.
- **Suggested fix:** in `declutter`, clamp `y` into `[hh + 2, H - hh - 2]` as `x` already is, and run the same clamp
  (both axes, using the element's own size) over `choiceEls` each frame; or give the whole view a portrait variant
  (camera target a little west and lower so the plant sits inside, e.g. a `VIEW_ALL_PORTRAIT` picked when
  `w / h < 0.8`). Add to the phone e2e test: every visible `.jr-tag` and `.jr-choice` lies inside `[data-test=jr-stage]`
  on steps 1, 15, 16 and 17.

### I-4 "Power = voltage × current, in watts" is taught without saying it is a simplification, and Unit 1 contradicts it

- **Files:** src/journey/u0.ts:44-48 (step `power`), src/journey/concepts.ts:39 (`power-basic`: "voltage × current,
  in watts (W)") against concepts.ts:66 (`pq`: "S = voltage × current") and 75 (`power-3ph`: S = √3 × line voltage ×
  current).
- **Evidence:** V × I is apparent power in VA; it equals the active power in W only at unity power factor, and for a
  three-phase circuit the product needs √3 and the line voltage. The concept map itself defines "power" as V × I in
  W at unit 0 and V × I as S at unit 1, so a learner meets two definitions of the same product. TEACHING-RULES rule 11
  asks for assumptions to be labelled; the lesson already does this for 400/230 V (third note) but not here. The
  "fewer dots" reasoning (steps `fewer`, `losses`) is unaffected: it only needs I ∝ 1/V at the same power.
- **Suggested fix:** add a lesson note of kind `assume`: «في هذه الرحلة: القدرة = الجهد × التيار. الوحدة 1 تضيف معامل
  القدرة و√3 للأنظمة ثلاثية الأطوار.» / "In this journey, power = voltage × current. Unit 1 adds the power factor
  and the √3 of three-phase systems." Reword `power-basic`'s definition the same way ("in the simplest case") and
  start `pq`'s definition from it ("V × I of Unit 0 is S, in VA; P = S × power factor, in W").

## Minor

### m-1 Step `lv`: "The current is larger here" does not say larger than what

- **File:** src/journey/u0.ts:96. Rule 6 (no ambiguous words): the comparison has no reference. **Fix:** «التيار هنا
  أكبر منه في كابل 13.8 kV الذي يغذّي المحوّل، لأن الجهد منخفض، فالنقاط أكثر.» / "The current here is larger than
  in the 13.8 kV cable that feeds the transformer, because the voltage is low, so there are more dots."

### m-2 Step 1 is declared to teach `grid`, but its caption does not; "distribution" is never defined

- **Files:** src/journey/u0.ts:29-33, 84-88; src/journey/concepts.ts:35.
- **Evidence:** `grid` is "generation, then transmission, then distribution"; step 1 says only "the journey of
  electricity from the power plant to the homes". «التوزيع» / "distribution" is then used ("distribution points",
  "distribution transformer") without being defined, and step `rmu` speaks of "the transformer" one step before the
  distribution transformer is introduced. The advance organiser also names no part of the district (ring, RMU),
  the app's main subject. The concept test cannot see this: it checks the declared ids, not the words.
- **Fix:** step 1: «… ثلاث مراحل: التوليد، ثم النقل بجهد عالٍ، ثم التوزيع داخل الأحياء. سنتبعها جزءًا جزءًا …»
  (still two sentences); in step `rmu` say «… ومخرج ثالث يغذّي محوّل التوزيع (الخطوة التالية)»; add `ring` to step 1's
  labels if it stays readable at 360 px. Add a unit test that each concept a step teaches appears in its caption by
  its name or a listed synonym.

### m-3 Step `power` introduces the megawatt, which the lesson never uses again

- **File:** src/journey/u0.ts:46. Coherence (no extra words, brief): drop «والميغاواط MW يساوي مليون واط» / "one
  megawatt (MW) is a million watts", or use it in a later caption.

### m-4 Two facts stated more widely than their source

- **Files:** src/journey/u0.ts:76 and concepts.ts:49 (13.8 kV "the medium voltage that is distributed inside the
  districts"); u0.ts:36 and concepts.ts:36 (generation).
- **Evidence:** KSA-09 lists 11, 13.8, 33 and 34.5 kV as MV in use in Saudi Arabia; the definition hedges ("in this
  app"), the caption does not. The plant caption names fuel only, while the definition says generators turn
  "sunlight" into electricity: PV panels have no generator, and sunlight is not "stored".
- **Fix:** caption «… 13.8 kV، الجهد المتوسط في معظم المدن، …» or a note; definition «مكان يحوّل طاقة الوقود (بمولّدات)
  أو ضوء الشمس (بألواح) إلى كهرباء».

### m-5 Two of the six cited facts rest on snippet-only sources, shown without that status

- **Files:** u0.ts:72, 77 (`src: 'KSA-32'`, `'KSA-31'`); docs/CONCEPT-MAP.md says "snippet-only" but the text list
  prints only the id. **Fix:** show the status next to the id in the text list (as `SourceChip` does), or back the
  132 kV and 380 kV values with KSA-03 (verified, §2.4.3) and keep 380/132 and 132/13.8 as "typical, Riyadh example".

### m-6 Three checks keep their ids but now cover different labs, so a derived "done" can change for a 1.6.0 learner

- **File:** src/path/path.ts:39-49. **Evidence** (old `UNITS` from the diff): `check:3` was idmt + tprot, now
  sc + idmt + tprot; `check:5` was cable + rel, now cable + load + pv + rel; `check:6` was tx + load + pv, now tx;
  `check:2` (sc) is retired. A learner proficient in idmt and tprot but not sc sees `check:3` turn from done to not
  done after the update. No stored data is lost (checks are derived from skill evidence), and the code comment says
  so, but the brief's "a 1.6.0 learner must lose nothing" is about what the learner sees too.
- **Fix:** record the changed meaning in D-106 and in docs/CONCEPT-MAP.md, add a path.test case that pins it; or,
  if it should not regress, treat a check as done when either its new lab set or its 1.6.0 lab set is proficient.

### m-7 Per-frame allocations and a buffer upload every frame in `tick`

- **File:** src/journey/journeyScene.ts:515-516 (`new THREE.Color(...)` for each kiosk lamp, then
  `instanceColor.needsUpdate = true`, on every frame, changed or not); 495 (`v(0, fl.lift …)` per flight frame).
  **Fix:** two cached colours, update the lamps only when `mvOn` changes; reuse one vector for the lift.

### m-8 Dot size is read from the pixel ratio before the start probe can change it

- **File:** src/journey/journeyScene.ts:398 (`size: f.size * px`, built in `build()`), then 137 (`this.stage.probe()`
  may drop the tier and call `setDpr`). After a drop (desktop high → medium 2 → 1.5, or phone medium → low 1.5 → 1)
  the dots stay at the old ratio, i.e. 1.33-1.5 × too large. **Fix:** set the point sizes after `probe()` (and in
  `onResize`) from the current ratio.

### m-9 The play button carries both `aria-pressed` and a label that switches between Play and Pause

- **File:** src/journey/JourneyPage.tsx:161. A screen reader announces "Pause, toggle button, pressed": two states for
  one thing. **Fix:** keep `aria-pressed` with a fixed label «تشغيل» / "Play", or keep the switching label and drop
  `aria-pressed`.

### m-10 Glossary terms are mapped but not linked; one string is unused

- **Files:** src/journey/concepts.ts `TERM_CONCEPTS` (used only by the unit test), src/journey/strings.ts:18
  (`J.stage`, unused). The brief asks every encyclopedia entry to link back; «الموسوعة» does, the glossary page
  (`#/glossary`) does not. **Fix:** add the same `Taught` link to glossary entries or say in CONCEPT-MAP that the
  glossary is out of scope; remove `J.stage`.

### m-11 `glOk()` opens a WebGL2 context and never releases it

- **File:** src/journey/JourneyPage.tsx:33-35, called on every scene effect (each mount and each language switch).
  `start3d()` in src/rmu/paint.ts releases its probe context with `WEBGL_lose_context`. Not observed failing (22 deep
  links in a row, the scene's context was not lost), but browsers cap live contexts (Chrome 16) and drop the oldest.
  **Fix:** reuse `start3d() === 'nogl'`, or call `getExtension('WEBGL_lose_context')?.loseContext()` before returning.

### m-12 A deep link from «الموسوعة» moves the resume point and raises `max`

- **File:** src/journey/JourneyPage.tsx:59 (`saveJourney(id, i)` on mount, also for `?s=`). A learner at step 6 who
  looks up "Grid substation" (step 10) resumes the lesson at step 10 next time, and `max` = 9 wins a merge against a
  device that really reached step 8. **Fix:** on a deep-linked open, save only after the learner moves (or save
  `step` without raising `max`).

## Not checked

- Frame rate on a real mid-range phone: SwiftShader draws about one frame a second, so only draw calls, triangles,
  the DPR cap and the idle loop were measured. While the lesson plays, the loop runs every frame (flows, ring pulse)
  with bloom and MSAA ×4 on the medium tier for about three minutes; worth one measurement on a device.
- Firefox and WebKit (only Chromium is installed here).

## Outcome (author, D-106)

| finding | outcome |
|---|---|
| I-1 | **Fixed.** On phones the stage takes what is left: `clamp(190px, 100svh - app bar - navigation bar - 330px, 520px)` (src/journey/journey.css), the title is smaller and the subtitle hidden; the controls are also `position: sticky` above the navigation bar as a safety net for long captions. The e2e test now uses `.tb-items`, runs at 360 × 740 and 412 × 915 in both languages on steps 1, 12 (the longest English caption), 15, 16 and 17, and checks with `elementFromPoint` that Back, Play and Next are tappable above the bar. |
| I-2 | **Fixed.** Autoplay runs only once the scene is drawn (or in the text-only fallback); behind «اعرض المجسّم ثلاثي الأبعاد» and while loading the lesson waits on step 1, and the tap starts it playing. The start button's line says «الخطوات نصًا أدناه تعمل دونه» (new `hint` of `Tap3D`). New e2e case with no saved quality: the counter stays at step 1 past its reading time, then plays after the tap. |
| I-3 | **Fixed.** Labels are clamped inside the stage on both axes; the choices of a check are clamped every frame with their own size and authored offset (a second frame measures new buttons). The phone e2e test checks every visible label and choice lies inside the stage on steps 1, 12, 15, 16 and 17. |
| I-4 | **Fixed.** Step `power` says «في أبسط حالة تساوي الجهد × التيار»; a new «افتراض» note says the journey uses P = V × I and that Unit 1 adds the power factor and √3; `power-basic` says "in the simplest case" and `pq` starts from it (V × I of Unit 0 is S, in VA; P = S × power factor). |
| m-1 | **Fixed** as suggested (larger than in the 13.8 kV cable that feeds the transformer). |
| m-2 | **Fixed in the captions:** step 1 names the three stages (generation, transmission at high voltage, distribution inside the districts); step `rmu` says the third way out feeds "the distribution transformer beside it". **Not done:** the caption-word test (it needs a synonym list per concept; the declared ids stay the contract) and a `ring` label in the whole view (it collides with the substation label at 360 px). |
| m-3 | **Fixed:** the megawatt is gone. |
| m-4 | **Fixed:** the plant caption says it is a thermal plant; `generation` separates generators (fuel) from panels (sunlight); 13.8 kV is "the medium voltage on this journey" in the caption and `mv` names 11, 33 and 34.5 kV as also in use (KSA-09). |
| m-5 | **Fixed:** steps citing KSA-31 and KSA-32 show «مصدر مقتطف من بحث، لم يُقرأ كاملًا» / "a search snippet, not read in full" next to the id in the text list. |
| m-6 | **Accepted and recorded:** check:3, check:5 and check:6 now close their new units; D-106 and docs/CONCEPT-MAP.md say so, and tests/unit/path.test.ts pins it. Nothing stored changes; every lab, lesson and exhibit station keeps its state. |
| m-7 | **Fixed** (commit 960b938, before this review arrived): lamp colours change only when the supply changes; the flight allocates nothing per frame. |
| m-8 | **Fixed:** point sizes are set after the start probe and on every resize from the current pixel ratio. |
| m-9 | **Fixed** (960b938): the play button keeps the switching name and has no `aria-pressed`. |
| m-10 | **Fixed:** each glossary term links to the station that teaches it («تُشرح في المسار», 48 px); `J.stage` removed. |
| m-11 | **Fixed:** the probe context is released with `WEBGL_lose_context`. |
| m-12 | **Fixed:** a deep link stores nothing until the learner moves on. |
