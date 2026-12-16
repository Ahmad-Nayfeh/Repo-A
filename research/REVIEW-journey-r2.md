# Review: D-107 (the journey in daylight and Unit 1's four 3D lessons), round 2

**Summary: Critical 0 · Important 5 · Minor 12.** Outcomes (implementer, D-107): all 5 Important fixed; Minor: 10 fixed, m-10 partly fixed and partly accepted, m-12 accepted.

_Independent review, 2026-12-16. Commits 99c83ba and 8aa486d on `claude/tayyar-platform`, read as
`git diff 3a53406..8aa486d` (22 files, +1567 / -236), against the brief given to the implementer (the D-107 entries in
docs/DECISIONS.md and docs/STATUS.md were not read). No app code was changed by this review; the probe scripts were
throwaway and are not committed. Each finding has an empty **Outcome** line for the implementer._

## What was checked, and how

- **Tests.** `npx vitest run`: 620 of 620 passed. `PW_PORT=4403 npx playwright test tests/e2e/journey.spec.ts
  tests/e2e/path.spec.ts --trace off --workers 1`: 21 of 21 passed (2.2 min). `node scripts/gates.mjs`: 8 of 9 gates
  passed; the Python cross-check failed only because `pandapower` is not installed on the review machine (not related
  to this diff).
- **Chunks** (gates.mjs and `vite build`): entry `index` 27.4 KB gzip and free of three.js; `JourneyPage` 4.5 KB;
  `journeyScene` 14.9 KB (budget 40 KB); the lesson data `lessons` 17.3 KB, lazy; `three` 154.0 KB (budget 160 KB);
  assets3d 0.42 MB.
- **Own probes** (`vite preview --port 4403`, Chromium with SwiftShader, `isMobile`, `hasTouch`, deviceScaleFactor 2):
  every step of u1-1 … u1-4 (52 steps) opened by deep link `#/journey/u1-<k>?s=<n>` at 360 × 740 ar (low tier),
  360 × 740 en (low) and 412 × 915 en (medium); for each: stage, label, choice, caption and control boxes, the
  bottom bar's top, `elementFromPoint` at the centre of Back, Play and Next, labels hidden by `declutter`, sideways
  scroll, `__journey.calls`, `peakCalls`, `shadowsOn`, `tier`. Then: Next from a paused step with `gs.motion` full and
  reduce; frames counted over 3 s paused and playing, full and reduced motion; DOM positions of the Latin isolate and
  the Arabic text inside each in-scene label.
- **Facts.** Every caption, tag, check answer, `why` and note of src/journey/u1.ts against research/sources/01-ksa.md
  and textbook circuit physics (u0.ts is unchanged by this diff). Concept order in src/journey/concepts.ts,
  src/path/path.ts and tests/unit/concepts.test.ts.

## What holds (no finding)

- **Arithmetic.** 2000 ÷ 230 = 8.7 A; 10 ÷ 230 = 0.043 A; 2300 ÷ 230 = 10 A; 2 kW × 0.1 h = 0.2 kWh; 325 ÷ √2 = 230 V;
  1 ÷ 60 s = 16.7 ms; two poles at 60 Hz = 3600 turns a minute; 230 × 1.732 = 398 V, nominal 400 V; 13.8 ÷ 1.732 =
  7.97 kV; 10 MW at 13.8 kV: 725 A, 725² × 2 = 1 051 250 W = 10.5 %; at 132 kV: 75.8 A, 11 491 W = 0.115 %;
  (132 ÷ 13.8)² = 91.5; 13.8 kV × 100 ÷ 1000 = 1.38 kV; doubling the voltage quarters the losses. (The 11 491 W comes
  from the rounded 75.8 A; unrounded it is 11 478 W. Both round to 11.5 kW, so no finding.)
- **Saudi facts and sources.** 60 Hz and 59.9-60.1 Hz in normal operation (KSA-02; KSA-03 §2.4.2); 230 V and
  400/230 V (KSA-01); LV four-wire (KSA-05); the GCC interconnection at 50 Hz joined through back-to-back HVDC
  (KSA-19, KSA-20). The 50 Hz distractor's `why` is right. No employer, SEC or Qiyas branding, customer or project in
  any user text. No en or em dash in u1.ts, props.ts or palette.ts.
- **Physics.** RMS as the heating value; the mean over a cycle is zero; 120 reversals a second at 60 Hz (u1-2 `done`);
  balanced phase currents sum to zero; one phase's power pulses at 2f (120 a second) and three-phase power is steady;
  three conductors instead of six; a rotating field starts a motor by itself; line = √3 × phase "because the two
  phases do not peak together"; I²R; V1 ÷ V2 = N1 ÷ N2 and I2 ÷ I1 = N1 ÷ N2 for an ideal transformer; the star/delta
  caveat in `example` ("if its windings are connected the same way on both sides") is correct; why the voltage is
  lowered (insulation and clearances). Analogies are labelled as analogies in the caption, the dashed tag and a note,
  and step 6 states where the water analogy stops.
- **Order and pedagogy.** Each lesson has 13 steps, 11 teaching then 2 checks; checks teach nothing new; `teaches` /
  `uses` pass the concept-order test; the path is u0 → u1-1 … u1-4 → lab:power → lab:3ph → check:7; P = V × I is
  labelled as the simplest case wherever it is used (r1 I-4 holds).
- **Progress.** Station ids are kept; the only new keys are `gs.journey.u1-1` … `gs.journey.u1-4`; `merge.ts` merges
  every `gs.journey.*` key "furthest wins" by prefix; a 1.7.0 learner with u0 done and the power and 3ph labs tried
  keeps journey:u0, lab:power, lab:3ph and check:7 done (unit test and e2e).
- **Frame budget.** Peak draw calls per frame (shadow pass included): low tier 20-80 (whole views 80, close views
  20-56); medium tier 29-87 (whole views 87 with the shadow map kept; close views up to 76 with a shadow refresh).
  All within 110. Shadows only on medium/high and only refreshed for views ≤ 420 m. Paused: 0 frames in 3 s. Reduced
  motion: a Next is a cut (2-3 frames), then idle; "playing" under reduced motion draws 0 frames in 3 s. Rings pulse at
  0.8 Hz (no flicker). Disposal resets the shared uniforms, including the new `uGlass`.
- **Night city.** `equipMats()` defaults to `'night'` with the old values and `uGlass` defaults to the old constant
  (0.035, 0.045, 0.06), so the city's materials and shader are unchanged by construction (checked by diff, not by a
  screenshot comparison).
- **Accessibility.** The caption is a polite live region; the steps as text and the notes are there; checks work as
  buttons without WebGL (e2e); every control and in-scene choice is ≥ 48 px; at 360 × 740 ar every control is above
  the tab bar (top 660) and `elementFromPoint` hits it; white on each voltage colour is 5.3-6.5 : 1, the analogy chip
  11.2 : 1; no sideways scroll in any probe.

## Important

### I-1 On a cut (reduced motion, a deep link, the first frame) labels near the stage edge are cut off; the e2e check misses it

- **Where:** src/journey/journeyScene.ts:722 (`now` = cut), 843 (`wd = t.el.offsetWidth`, falls back to 100 px when 0),
  706 (the "second frame" fix exists for choices only); tests/e2e/journey.spec.ts:212 (sampled steps).
- **What:** same step, same phone, two ways in. With `gs.motion=full`, Next from step 8 of u1-1 flies and the label
  «مصباح 10 W: 0.043 A» ends at x 5..160 (inside). With `gs.motion=reduce`, the same Next cuts and it is at x -23..132,
  cut off by the stage's left edge ([screenshot](REVIEW-journey-r2-img/i1-label-cut-360-ar-u1-1-s9.png)). u1-3 step 5:
  «كابل الجهد المنخفض» 236..373 on a 360 px stage under reduced motion, 217..354 after a flight. Deep links show the
  same: 2 steps cut at 360 ar, 7 at 360 en (u1-1 s2 "Analogy: water, not electricity", s9 "Lamp 10 W: 0.043 A",
  u1-3 s1 and s11 "Transmission line", s2 "A three-phase generator, opened to show", s5 "Low-voltage cable"), 1 at
  412 en (u1-1 s2).
- **Why it matters:** the brief and r1 I-3 require every label inside the stage; learners with reduced motion see cut
  labels on every step where a label sits near the edge, and «الموسوعة» deep links land on such steps. Likely cause
  (not verified by a patch): on a cut, `declutter` runs before the CSS2D renderer has displayed the new label, so
  `offsetWidth` is 0, the clamp uses 100 px, and the loop goes idle before a second frame re-measures it.
- **Suggested fix:** after `applyLabels()` on a cut, request one more frame (as line 706 does for choices), or
  measure widths after `overlay.render`. Extend the Unit 1 e2e test to every step, in both languages, with
  `gs.motion=reduce`.
- **Outcome:** **Fixed.** On a cut a newly shown label has no width until the CSS2D renderer displays it; `declutter` now flags such a label (in the depth range, at most 3 tries) and the frame asks for one more, which measures and places it (journeyScene.ts `unmeasured`). New e2e: every step of u1-1 … u1-4 under reduced motion at 360 × 740, ar and en, checks every visible label and choice is wholly inside the stage. The reduced-motion idle test now waits for the cut to be drawn before it counts idle frames (a cut takes one measuring frame more).

### I-2 English captions of four to six lines run under the sticky controls at 360 and 412 px

- **Where:** src/journey/journey.css:75 (`.jr-ctl` `position: sticky; inset-block-end: …`) with the stage height at
  :71; the longest captions in src/journey/u1.ts (u1-2 `one`, u1-3 `root3`, u1-4 `down`).
- **What:** the caption's last line(s) sit behind Back / Play / Next on the first screen: 360 × 740 en on 9 of 52
  steps, by 13-42 px (u1-2 s1, s7, s9; u1-3 s4, s8; u1-4 s1, s7, s9, s10); 412 × 915 en on 3 steps, by 13-16 px
  (u1-2 s7, u1-3 s8, u1-4 s10) ([screenshot](REVIEW-journey-r2-img/i2-caption-under-controls-412-en-u1-2-s7.png):
  "…and back into alternating" ends mid-sentence). Arabic at 360 has no overlap (gap ≥ 12 px).
- **Why it matters:** the brief asks for nothing cut; while playing, the step advances before a learner thinks of
  scrolling. The r1 I-1 fix (sticky controls, commented in the CSS as "a safety net for long captions") moved the
  problem from the controls to the caption.
- **Suggested fix:** give the panel the room its longest caption needs on phones (reduce the stage's `block-size` term
  by the caption's real height, e.g. measure `.jr-cap` and set a CSS variable), or keep the stage height and shorten
  captions to at most four lines at 360 px in English (the three longest are also the longest in Arabic). Add an e2e
  assertion that the caption's bottom is above the controls' top on every step, both languages, both widths.
- **Outcome:** **Fixed.** Caption, answers and answer line are one box (`.jr-text`) whose height is the lesson's tallest: the longest teaching caption, or a check's question with its longest reason and «حاول مرة أخرى», measured once per lesson and language (and on resize or font load) by a hidden probe at the panel's width; on phones the stage takes what is left (`250px + --jr-cap-h`), so it never resizes between steps. New e2e: every step of u0 and u1-1 … u1-4, ar and en, 360 × 740 and 412 × 915: the text box ends above the controls' top.

### I-3 u1-1's closing line says the current changes direction 60 times a second

- **Where:** src/journey/u1.ts:42 (`U1_1.done`), both languages.
- **What:** «لماذا يتغيّر اتجاه التيار 60 مرة في الثانية» / "why the current changes direction 60 times a second".
  At 60 Hz the current reverses 120 times a second; u1-2's own `done` (line 147) says 120.
- **Why it matters:** a factual error on the screen that hands over to the AC lesson, contradicted one lesson later.
- **Suggested fix:** «لماذا يتغيّر اتجاه التيار 120 مرة في الثانية (60 دورة)» / "why the current changes direction 120
  times a second (60 cycles)", or "why the current alternates, 60 cycles a second".
- **Outcome:** **Fixed.** «… لماذا يعكس التيار اتجاهه 120 مرة في الثانية (60 دورة، وفي كل دورة انعكاسان)» / "why the current reverses 120 times a second (60 cycles, two reversals in each)". At 60 Hz each cycle has a positive and a negative half, so the current reverses twice per cycle.

### I-4 u1-2 promises "why 60 Hz in Saudi Arabia" and never says why

- **Where:** src/journey/u1.ts:146 (`sub`), step `ksa` (179-183) and `one` (191-195).
- **What:** the subtitle says «ولماذا 60 Hz في السعودية» / "and why 60 Hz in Saudi Arabia". The steps say that the
  grid runs at 60 Hz, the grid-code band, and why the 50 Hz GCC link needs a converter; none says why the Saudi grid
  chose 60 Hz rather than 50 Hz. research/sources/ has no source on that history.
- **Why it matters:** the brief lists "why 60 Hz in KSA, with sources" as content; the label promises it (teaching
  rule 6: labels say exactly what they mean).
- **Suggested fix:** either add one step with a public, cited source on the origin of 60 Hz in the Kingdom (add it to
  research/sources/01-ksa.md first), or change the subtitle to what is taught, e.g. «من أين يأتي التردد، وما تردد
  الشبكة السعودية» / "Where the frequency comes from, and the Saudi grid's frequency".
- **Outcome:** **Fixed by dropping the promise.** The bibliography has no public source on why the Kingdom chose 60 Hz rather than 50 Hz, and the rules forbid an unsourced claim; the subtitle now says what is taught: «من أين يأتي التردد، وما تردد الشبكة السعودية» / "Where the frequency comes from, and the Saudi grid's frequency". What is taught with sources stays: 60 Hz and its band (KSA-02, KSA-03) and the 50 Hz GCC link (KSA-19). Recorded in D-107.

### I-5 Voltage is taught as "the pressure", not as a difference between two points, but later lessons rely on "between"

- **Where:** src/journey/u1.ts:62-66 (`pressure`: tag «ضغط الماء ↔ الجهد V», caption "Voltage is like the pressure …
  as water does not run without pressure"), check 1's right answer (121); then u1-3 `vphase` (291) "between a phase
  and the neutral", "between two phases", and `mv` (309) "to earth".
- **What:** an honest water analogy maps voltage to a pressure **difference** between two points (the tank's head
  over the outlet); water at high pressure with no difference does not flow. u1-1 never says voltage is measured
  between two points. u1-3 then defines phase and line voltage by "between …" without that groundwork.
- **Why it matters:** "voltage at a point" is the classic misconception this analogy should prevent; the brief asks
  for honest analogies, and teaching rule 7 asks that a term be built before it is used.
- **Suggested fix:** in `pressure`: «الجهد يشبه فرق الضغط بين طرفي الأنبوب … ويُقاس دائمًا بين نقطتين» / "Voltage is
  like the pressure difference between the two ends of the pipe … and is always measured between two points"; tag
  «فرق الضغط ↔ الجهد V»; check 1's right answer «فرق ضغط الماء». The `limits` step can then keep its two limits.
- **Outcome:** **Fixed.** `pressure`: «الجهد يشبه فرق الضغط بين طرفي الأنبوب … ويُقاس بالفولت (V) دائمًا بين نقطتين. بلا فرق في الجهد لا يسري تيار، كما لا يجري الماء بين طرفين ضغطهما واحد.» (and English); tag «فرق الضغط ↔ الجهد V»; check 1's right answer «فرق ضغط الماء» with its reason. u1-3's "between …" now builds on it.

## Minor

### m-1 Voltage chips with Arabic text are forced LTR and read in the reverse order; Arabic is set in the mono font

- **Where:** src/journey/journeyScene.ts:662 (`el.dir = volt ? 'ltr' : …`); src/journey/journey.css:14 (`.jr-tag.volt`
  `font-family: var(--mono)`); tags `rms` (u1-2), `p230` and `p400` (u1-3 `vphase`).
- **What:** measured in the DOM at 360 ar: «القيمة الفعّالة 230 V» shows the Arabic at x 68 and «230 V» at x 154, so
  a right-to-left reader reads «230 V القيمة الفعّالة»; the neighbouring RTL chip «الذروة 325 V» reads in the authored
  order ([screenshot](REVIEW-journey-r2-img/m1-volt-chip-order-360-ar-u1-2-s9.png)). «230 V بين طور والتعادل» reads
  «بين طور والتعادل 230 V». The mono font gives the Arabic words wide gaps.
- **Suggested fix:** `el.dir = volt && !/[؀-ۿ]/.test(text) ? 'ltr' : pageDir`, and the mono font only on
  the `<bdi>` runs.
- **Outcome:** **Fixed.** A voltage chip with Arabic words keeps the page direction (only a pure value such as «380 kV» is LTR); the mono face applies to the Latin `<bdi>` run only.

### m-2 "Every line and cable … down to the street" has three conductors

- **Where:** src/journey/u1.ts:261-264 (u1-3 `wires`).
- **What:** two steps later the street cable has four conductors (KSA-05); a home's single-phase service has two;
  overhead lines also carry earth wires, and 380 kV lines often carry two circuits.
- **Suggested fix:** «ثلاثة موصلات للأطوار … وكابل الشارع يضيف رابعًا، التعادل» / "three phase conductors on each
  circuit … the street cable adds a fourth, the neutral".
- **Outcome:** **Fixed.** «ثلاثة موصلات للأطوار … وكابل الشارع يضيف رابعًا هو التعادل» / "three phase conductors … where the cable adds a fourth, the neutral".

### m-3 The 13.8 kV step switches from "phase to neutral" to "phase to earth" without saying why

- **Where:** src/journey/u1.ts:309-312 (u1-3 `mv`).
- **What:** phase voltage was defined one step earlier as "between a phase and the neutral"; the 13.8 kV network has
  three conductors and no neutral conductor, so the step says "to earth" (earthing is taught in Unit 2).
- **Suggested fix:** one clause: «… ولا تعادل في كابلات 13.8 kV، فجهد الطور يُقاس إلى الأرض» / "13.8 kV cables carry
  no neutral, so the phase voltage is taken to earth".
- **Outcome:** **Fixed.** «ولا تعادل في كابلاتها، فجهد كل طور يُقاس إلى الأرض» / "Its cables carry no neutral, so each phase voltage is taken to earth".

### m-4 "Phase angle" is defined only as current against voltage, then used for the 120° between phase voltages

- **Where:** src/journey/u1.ts:208-212 (u1-2 `phase`); u1-3 `gen3`, `waves`, `arrows`; concepts.ts `phase-angle`.
- **What:** the definition is "by how many degrees the current lags or leads the voltage"; u1-3 uses it for the
  angle between L1, L2 and L3, and the same word (طور / phase) now names both an angle and a conductor.
- **Suggested fix:** define it generally («بكم درجة تسبق موجةٌ موجةً أخرى في الدورة؛ مثلًا التيار والجهد») and add
  one sentence in u1-3 `gen3` that "phase" also names each of the three conductors.
- **Outcome:** **Fixed.** Phase angle defined generally (one wave leads or lags another, such as current and voltage) in u1-2 and in the concept's definition; u1-3 `gen3` says the name L1/L2/L3 is also given to each conductor.

### m-5 u1-4 `example` refers to how windings are connected before star and delta are taught

- **Where:** src/journey/u1.ts:409-413; `star-delta` is taught in lab:3ph.
- **Suggested fix:** add «(طرق التوصيل في مختبر الأطوار)» / "(the ways of connecting them are in the three-phase lab)".
- **Outcome:** **Fixed.** «(طرق التوصيل في مختبر الأطوار)» / "(the ways of connecting them are in the three-phase lab)".

### m-6 Arabic agreement error in u1-2 `whole`

- **Where:** src/journey/u1.ts:214-217: «ويرفع المحوّلات جهدها ويخفضه».
- **Suggested fix:** «وترفع المحوّلات جهدها وتخفضه».
- **Outcome:** **Fixed.** «وترفع المحوّلات جهدها وتخفضه».

### m-7 The Arabic time arrow on the wave board points the wrong way

- **Where:** src/journey/u1.ts:168 (u1-2 `cycle`, tag `t`): «الزمن ←» against "time →".
- **What:** the board is drawn left to right in both languages (the English arrow says so); arrows are not mirrored by
  the bidi algorithm, so the Arabic label says time runs to the left.
- **Suggested fix:** «الزمن →» (or «الزمن» with no arrow).
- **Outcome:** **Fixed.** «الزمن →».

### m-8 "A small part of the power" (Arabic only) has no value

- **Where:** src/journey/u1.ts:361 (u1-4 note): «يفقد جزءًا صغيرًا» against "loses part of the power".
- **What:** teaching rule 6 asks for a value or a pointer next to such words; the two languages also differ.
- **Suggested fix:** «يفقد جزءًا من القدرة» in both, or give the lab's example value with its source.
- **Outcome:** **Fixed.** «يفقد جزءًا من القدرة» in Arabic, matching the English.

### m-9 Under reduced motion, captions describe dots that swing, but nothing moves

- **Where:** src/journey/u1.ts:156-159 (u1-2 `swing`), the u1-2 note «تتأرجح النقاط ذهابًا وإيابًا», and the board
  steps (`cycle`, `hz`: "one cycle every two seconds").
- **What:** with reduced motion the loop draws 0 frames while "playing" (probe), which is right, but the text still
  says the dots swing and the board turns once every two seconds.
- **Suggested fix:** a reduced-motion variant of those sentences («… وفي وضع الحركة المخففة تبقى النقاط ثابتة»), or a
  static arrow pair on the dots under reduced motion.
- **Outcome:** **Fixed (note).** The u1-2 note adds: with reduced motion the dots, the board and the generator stand still, and the board shows the whole wave.

### m-10 At 360 px, a label the caption talks about is hidden by `declutter`

- **Where:** u1-4 `recall` and `whole` ("400/230 V" hidden; the caption ends "then 400/230 V"); u1-4 `coils` ("Iron
  core" hidden; the caption says "two windings on an iron core"). Seen in ar and en at 360 × 740.
- **Suggested fix:** for these views, lower the priority of a less-needed label (e.g. «محطة التحويل» on `coils`) or move
  the `core` tag so it does not collide.
- **Outcome:** **Partly fixed.** u1-4 `coils` no longer shows the far «محطة التحويل» label, so «قلب من الحديد» shows. **Accepted** for `recall` and `whole` at 360 px: «400/230 V» is the label that yields when the four voltage labels collide in the whole view; the caption names all four voltages, and the label shows at 412 px.

### m-11 On the low tier the camera's decorative drift keeps the loop drawing every frame while playing

- **Where:** src/journey/journeyScene.ts tick, `else if (this.view && moving)` (drift) and `moving = this.playing &&
  !f.reduced`.
- **What:** u1-2 step 4 playing on the low tier: 137 frames in 3 s (SwiftShader). Dots and the board are content, but
  the drift is ambient motion, which src/three/tiers.ts lists as "none (battery)" on low.
- **Suggested fix:** drift only when `f.ambient` (or tier ≠ low); keep dots and board moving.
- **Outcome:** **Fixed.** The camera drift runs only above the low tier (dots and models still move while playing).

### m-12 A returning learner who had finished far along the path is sent back to u1-1 and loses "path complete"

- **Where:** src/path/path.ts:46 and `pathState` (new required stations before done ones).
- **What:** no stored progress is lost (verified), but a 1.7.0 learner who had every station done now has 4 undone
  required stations and "next" = journey:u1-1; one in unit 4 is also pointed back to Unit 1.
- **Suggested fix:** an owner decision: keep it (the new lessons teach concepts the labs use), or mark the four new
  stations "new" on the path without moving "next" for a learner whose check:7 is done.
- **Outcome:** **Accepted (owner decision made on his behalf, D-107 decision 8).** The four lessons teach concepts the labs use, so they are required stations, as D-106 made the exhibits; nothing stored is lost and every done station stays done. A learner can open any later station from the path at any time.

## Not checked

- Frame time on a real mid-range phone (SwiftShader only; draw calls and idle behaviour were measured, not ms).
- A screenshot comparison of the night city before and after (checked by the diff of `equipMats` and `uGlass`).
- axe on Unit 1 steps, a screen reader pass, and import of a real 1.7.0 export (merge read in code, not run).
- Unit 0 at the new daytime look beyond what the e2e suite covers.
