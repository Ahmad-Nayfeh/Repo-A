# Review: D-108 (Unit 2 «الأجزاء عن قرب», four 3D lessons on the journey player), round 3

**Outcomes (implementer, D-108): all 7 Important fixed; Minor: 5 fixed (m-1, m-3, m-4, m-5, m-7), 4 partly fixed with the rest accepted (m-2, m-6, m-8, m-10), 1 accepted (m-9).**

**Summary: Critical 0 · Important 7 · Minor 10.**

_Independent review, 2026-12-16. Commit c72743f on `claude/tayyar-platform`, read as `git diff d315eda..c72743f`
(18 files, +1447 / -71), against the brief given to the implementer (the D-108 entries in docs/DECISIONS.md and
docs/STATUS.md were not read before the findings were written). No app code was changed by this review; the probe
scripts were throwaway and are not committed. Each finding has an empty **Outcome** line for the implementer._

## What was checked, and how

- **Tests.** `npx vitest run`: 626 of 626 passed (62 files). `PW_PORT=4403 npx playwright test
  tests/e2e/journey.spec.ts tests/e2e/path.spec.ts --workers 1 --trace off`: 30 of 30 passed (14.2 min).
  `node scripts/gates.mjs`: 8 of 9 gates passed; the Python cross-check failed only because `pandapower` is not
  installed on the review machine (not related to this diff).
- **Chunks** (gates.mjs): `journeyScene` 22.5 KB gzip (budget 40 KB), `three` 154.4 KB (budget 160 KB), entry free of
  three.js, assets3d 0.42 MB.
- **Own probes** (`npm run build`, `npx vite preview --port 4403`, Playwright Chromium with SwiftShader, `isMobile`,
  `hasTouch`, `gs.motion=reduce` so every step is a cut, each step opened by deep link `#/journey/u2-<k>?s=<n>` and
  reloaded): all 53 steps of u2-1 … u2-4 at 360 × 740 ar (low tier), 360 × 740 en (low), 412 × 915 en (medium) and
  412 × 915 ar (medium), 212 step views. For each: every `.jr-tag` and `.jr-choice` box against the stage box, labels
  hidden by `declutter` (`visibility: hidden`), Back / Play / Next sizes and `elementFromPoint` at their centres,
  sideways scroll, `peakCalls`, `shadowsOn`, `tier`. Screenshots (deviceScaleFactor 1 and 2) of the close-ups: the
  open set, the RMU cut, earthing switch, three-position switch, interlock, VPIS and parts; the transformer cut,
  pulled apart, the tap, the Dyn11 board, uk; the cable stripped back and its checks. The caption HTML of the
  worked-example steps (bidi isolates). Frames drawn over 3 s paused and playing, full and reduced motion, on u2-2
  `threepos`, u2-3 `inside` and u2-4 `conductor`.
- **Facts.** Every caption, tag, check question, choice, `why`, `done`, `sub` and note of src/journey/u2.ts against
  research/sources/01-ksa.md (KSA-01, -02, -08, -09), research/sources/12-t12.md and src/data/constants.ts (T12-01),
  research/16-integration-round2.md and src/data/substation.ts (R16-32), research/sources/11-as2.md (AS2-13 and the
  SF6 gauge sources), src/data/cables.ts (`SCC_300`, `CB3D`), docs/labs/earth.md (EA-E02, EA-E08),
  research/sources/07-op.md (OP-08, OP-45), docs/terms.md; textbook circuit physics. Concept order in
  src/journey/concepts.ts, src/path/path.ts and docs/CONCEPT-MAP.md; the Dyn11 board shader in src/journey/props.ts;
  `Closeups.tick`, `set` and `dispose` in src/journey/closeup.ts and their use in journeyScene.ts.

## What holds (no finding)

- **Arithmetic.** 500 000 ÷ (1.732 × 400) = 721.7 → 722 A; 1 000 000 ÷ (1.732 × 400) = 1443 A; 1 000 000 ÷ 400 = 2500 A
  (the "√3 forgotten" distractor); 500 000 ÷ (1.732 × 13 800) = 20.92 → 20.9 A; 14 100 × 400 ÷ 13 800 = 408.70 V;
  408.70 ÷ 1.025 = 398.73 V; 13 500 × 400 ÷ 13 800 = 391.30 V; 391.30 ÷ 0.975 = 401.34 V; 0.05 × 13 800 = 690 V;
  0.75 + 0.25 × 4.7 = 1.925 → 1.93 kW; 13.8 ÷ 1.732 = 7.968 → 7.97 kV; 33 ÷ 1.732 = 19.05 → 19.1 kV; 33 × 1.732 =
  57.16 → 57.2 kV (the "× instead of ÷" distractor); 2² = 4.
- **Numbers against their sources.** 500 / 1000 / 1500 kVA (KSA-02 §3.7.1); main breaker 800 A, 8 ways of 300 A,
  screened louvres (R16-32, as recorded in src/data/substation.ts); ≥ 4 rods of 16 mm × 2.4 m (EA-E08); RMU with two
  ring switches and a breaker tee-off, 400 A, cable box opens only with the switch earthed (KSA-08 §4.1.9, §5.5 e);
  VPIS is no proof of dead (OP-08); taps +5 … −5 % in 2.5 % steps, Dyn11, uk 5 / 6 / 6 %, P0 0.75 kW and Pk 4.7 kW for
  500 kVA (T12-01 via `TR.*`); 8.7/15 kV, 300 mm² Al, 20.5 mm, XLPE 4.5 mm, 25 mm² Cu screen, PVC 3.6 mm, 90 / 250 °C,
  384 A at 30 °C, 0.8 m, 1.2 K·m/W (AS2-13 via `SCC_300`, `CB3D`); screen earthed at all terminations (EA-E02);
  33 kV in use (KSA-09); SF6 gauge green / red zones (AS2 S-33, S-34). No alfanar or employer source, no TH-10, no SEC
  or Qiyas branding beyond naming SEC's public specifications, no customer or project in any user text.
- **Physics.** Dyn11 board: A, B, C at 12, 4 and 8 o'clock, V_AB drawn from B's tip to A's and pointing to 11, a, b, c
  at 11, 3 and 7 (shader read, screenshot seen); the `why30` argument (a delta winding between A and B on one limb
  puts a in phase with V_AB, which leads V_A by 30°) gives Dyn11, not Dyn1, and is right. uk as the short-circuit
  test voltage in per cent of rated; "the smaller uk, the larger the LV fault current". Tap direction: a + tap adds MV
  turns and lowers the LV voltage; the right answer to the 13.5 kV check is −2.5 %. P0 fixed with voltage, Pk with
  I². The three-position switch always passes through open; the earthing switch joins the three conductors to earth
  and to each other; VPIS, prove the detector on a live source; SF6 insulates and quenches the arc; the screen holds
  the insulation's outside at earth potential and carries the earth-fault current back; U0 = 8.7 kV ≥ 7.97 kV.
- **No answer given away.** No check step shows a tag; no caption, tag or note before a check states its answer (the
  u2-3 note names 13.5 kV but not the tap); the text list shows captions and sources, not the checks' reasons. Every
  check has a distractor with its own reason.
- **Arabic and English; dashes.** Every string has both languages; no en or em dash in u2.ts (the tap values use the
  minus sign U+2212); every Latin run in captions and tags is a `<bdi dir="ltr">` isolate.
- **Concept order.** `teaches` / `uses` pass `tests/unit/concepts.test.ts`; `busbar` and `earthing` are taught in u2-1
  before u2-2 uses them; the path is u2-1 … u2-4, then the exhibits and `lab:tx` as practice, then `check:6`.
- **Layout.** In all 212 step views: no visible label or choice outside the stage (the r2 I-1 fix holds for Unit 2),
  no sideways scroll, Back / Play / Next ≥ 48 px and hit at their centres, every choice ≥ 48 px high; the e2e test
  "caption never under the controls" covers every Unit 2 step at 360 and 412 px in both languages and passes.
- **Performance.** Peak draw calls a frame, shadow pass included: low tier 34-78 (ar and en at 360 px), medium tier
  with sun shadows on 36-82 (412 px, ar and en); all within 110. The world's casters are switched off while a
  close-up shows. Idle: paused steps draw 0 frames in 3 s, and under reduced motion "playing" draws 0 after the cut (table under m-10). `Closeups.dispose`
  frees the depth materials it owns and the models' meshes are freed by `stage.dispose(scene)` (read in code, not
  measured with a heap snapshot).
- **Progress.** Station ids are kept (`gallery:*`, `lab:tx`, `check:6` unchanged); the only new keys are
  `gs.journey.u2-1` … `gs.journey.u2-4` (`JOURNEYS` in progress.ts); `merge.ts` merges `gs.journey.*` by prefix; the
  e2e "a 1.6.0 learner keeps every station done" and the Unit 2 check test (Unit 1 keys stay done) pass.

## Important

### I-1 `declutter` hides the labels the caption is about, including worked-example results and the Dyn11 answer

- **Where:** src/journey/journeyScene.ts `declutter()` (a label that still collides after one nudge is hidden); the tag
  positions in src/journey/u2.ts; tests/e2e/journey.spec.ts:285 skips hidden labels.
- **What:** labels hidden with every step opened by deep link under reduced motion (the same as after a cut):
  - 360 × 740 en (16 steps): u2-1 s1 "Distribution transformer", s2 "RMU" and "Transformer and LV board", **s3 "I =
    722 A"** (the result of the worked example), s4 "Transformer"; u2-2 s1 "Tee-off", **s7 "Earthed"** (one of the
    three positions the step teaches), s10 "Pressure gauge", **s11 four of the eight parts** ("Gas tank", "Earthing
    contacts", "Three-position switch", "Operating panel"); u2-3 s1 "Conservator" and "Tap changer", s2 "13.8 kV
    winding (outer)", s3 "Core", s4 "ONAN", **s5 the tap positions "+5 · +2.5 · 0 · −2.5 · −5 %"**, **s6 "Tap +2.5 %:
    398.7 V"** (the example's second result), **s7 "a: 11 o'clock"** (the "11" of Dyn11), **s9 "uk = 5 %"**.
  - 360 × 740 ar (11 steps): u2-1 s1-s4 (as in en, "I = 722 A" included), u2-2 s1 «التفرّع», s7 «مؤرَّض», s11
    «نقاط التأريض» and «المفتاح ثلاثي الأوضاع», u2-3 s1 «خزان التمدّد» and «مبدّل الجهد», s3 «القلب», s5 the tap
    positions, s6 «الوضع +2.5 %: 398.7 V».
  - 412 × 915 (6 steps in each language): "I = 722 A", "Transformer and LV board", "Earthed", "Three-position
    switch", "Tap changer", "Tap +2.5 %: 398.7 V" (ar and en), and "Earthing contacts" (en).
- **Why it matters:** these are not side labels: the caption names them, and several are the step's point (the
  three positions, the 11 o'clock of Dyn11, the uk value, the example's result next to its part). r2 m-10 accepted
  one such case for a whole view; in Unit 2 it is the common case on the smallest phone, and the e2e check passes
  because it ignores hidden labels.
- **Suggested fix:** per step, give the labels room (fewer tags, or spread them: e.g. u2-3 `tapex` puts the two results
  side by side, u2-2 `parts` shows four parts per step over two steps), and keep a tag the caption names from being
  the one that yields (a `keep` flag that `declutter` places first). Extend the e2e test: a tag marked `keep` is never
  hidden at 360 × 740, both languages.
- **Outcome:** Fixed. A lesson label now has `keep` (src/journey/lesson.ts): the scene places kept labels first, tries three rows each way and a shift sideways by the label's width, and never hides one (src/journey/journeyScene.ts `declutter`); 41 labels the captions name are marked (722 A, the three switch positions, a: 11 o'clock, uk = 5 %, the tap results, the tap positions, every exploded part). Crowded steps thinned or spread: u2-1 `what` lost the title chip and the world's transformer label on `kiosk`; u2-3 `tapex` puts the two results side by side; u2-2 `parts` is now two steps of four parts each (u2-2 has 14 steps). The reduced-motion e2e over every Unit 2 step at 360 px, both languages, now also fails when a kept label is hidden (`data-keep`).

### I-2 The 13.8 kV winding is labelled with the line current, but it is a delta winding and carries 12.1 A

- **Where:** src/journey/u2.ts:316-317 (u2-3 `currents`: tag `hv` «13.8 kV: 20.9 A» on `XE('hvWinding', …)`, caption
  "I1 = S ÷ (√3 × V1) = … = 20.9 A").
- **What:** I1 = S ÷ (√3 × V1) = 20.9 A is the current in each 13.8 kV *line*. Four steps later (u2-3 `dyn11`) the
  same winding is taught as a delta, whose winding current is I1 ÷ √3 = 20.9 ÷ 1.732 = 12.1 A. The tag sits on the
  winding, and the caption says "the 13.8 kV winding … the 400 V winding … because its current is larger". The
  400 V winding (star) does carry 722 A, so only the MV label is wrong.
- **Why it matters:** a value attached to the wrong thing, in the lesson that then teaches the delta; the transformer
  lab and `lab:tx` practise winding versus line quantities.
- **Suggested fix:** say "line current" in the tag and the caption («تيار خط 13.8 kV: 20.9 A») and move the tag to the
  bushings or the cable; or keep it on the winding with 12.1 A and add the step after Dyn11 is taught. The ratio
  argument (few heavy turns carry the larger current) holds either way.
- **Outcome:** Fixed. The tag reads «خط 13.8 kV: 20.9 A» / "13.8 kV line: 20.9 A" and the caption says it is the line current and that the delta winding carries I1 ÷ √3 = 12.1 A; the view is closer (dist 24) with the labels beside the windings (m-10 b).

### I-3 Earthing step: "current flows to earth and a breaker opens" teaches the wrong path for a fault on the LV side

- **Where:** src/journey/u2.ts:131 (u2-1 `earth`), both languages; concept `earthing`.
- **What:** «فإن لمس موصل حيّ المعدن سرى التيار إلى الأرض وفتح قاطع» / "If a live wire touches the metal, current flows
  to earth and a breaker opens." For a 400/230 V fault on the enclosure, the current that opens the breaker returns
  through the earth conductors to the transformer's neutral, which is joined to the same earth bar (EA-E02: the
  "secondary side is solidly grounded and connected with MV grounding"; KSA-05: LV neutral multiply grounded). Through
  the rods and the soil alone the current is far too small to open an 800 A main breaker or a 300 A way (230 V over a
  few ohms of earth resistance is tens of amperes).
- **Why it matters:** "earth rods clear faults" is the misconception that the earthing lab later has to undo, and it
  is a safety idea; the learner will build u2-2's earthing switch and u2-4's screen on it.
- **Suggested fix:** «… سرى التيار في موصل التأريض عائدًا إلى تعادل المحوّل، فكان كبيرًا بما يكفي لفتح القاطع؛ والقضبان في
  الأرض تُبقي المعدن قريبًا من جهد الأرض» / "… current flows back along the earth conductors to the transformer's
  neutral, large enough for a breaker to open; the rods keep the metal near the ground's potential", with EA-E02 in
  `src`. The earthing lab can keep the detail.
- **Outcome:** Fixed as suggested: the current returns along the earth conductor to the transformer's neutral, which is joined to the same earth bar, and opens a breaker; the rods hold the metal near earth potential. `src` adds EA-E02; the step now uses `neutral`.

### I-4 The "next" in u2-3 and u2-4 contradicts the path and each other

- **Where:** src/journey/u2.ts:294 (`U2_3.done`), :480 (`U2_4` `whole`), :409 (`U2_4.done`); the end screen's
  «التالي» button (JourneyPage.tsx:176, from `pathState`).
- **What:** u2-3's closing text says «بعد هذا: معارض الوحدة ومختبر المحوّل للتمرين» / "Next: the unit's exhibits and the
  transformer lab", but the path's next station, which the button just under that text offers, is u2-4 «كابل الجهد
  المتوسط». In u2-4 the summary step says "Next, unit 3: when something fails", and two steps later the closing text
  says "Next: the exhibits and the transformer lab to practise, then the unit check".
- **Why it matters:** two different "next"s on one screen (text against button), and a third in the step before; a
  learner does not know whether the cable lesson is part of the unit.
- **Suggested fix:** u2-3 `done`: «الدرس التالي: كابل الجهد المتوسط.» / "Next: the medium-voltage cable."; u2-4
  `whole`: drop "Next, unit 3" (the `done` text says what comes next).
- **Outcome:** Fixed. u2-3 `done`: «الدرس التالي: كابل الجهد المتوسط.» / "Next: the medium-voltage cable."; u2-4 `whole` drops "Next, unit 3" and ends "That completes the parts up close"; u2-4 `done` names the unit's exhibits, the transformer lab and the unit check, as the path does.

### I-5 384 A is taught as the rating of "the game's network cable", which the game, the planning standard and the gallery rate at 300 A

- **Where:** src/journey/u2.ts:474 (u2-4 `heat`, tag "384 A"), :426 ("This is the game's network cable"), the note at
  :415.
- **What:** the step says "the catalogue rates this cable 384 A buried" at 30 °C soil, 0.8 m, 1.2 K·m/W. The game rates
  the same cable 300 A (KSA-02 Table 1.5, SEC conditions 35 °C, 2.0 K·m/W, 1.0 m; research/27 `CAB.SEC_Iz`); the
  cable exhibit says both («سعته 384 A في جدول الكتالوج، و300 A في جدول SEC DPS بأساس آخر», src/rmu/cableStrings.ts:107);
  research/26 row "3×300 Al" gives 293 A at SEC conditions. The lesson's note says the cable lab works out other
  conditions, but nowhere says that Saudi conditions give a lower value than 384 A.
- **Why it matters:** the learner leaves the lesson with 384 A for the cable that trips on overload at 300 A in the
  game, and meets 300 A in the cable lab of Unit 5.
- **Suggested fix:** add the SEC value in the same step: «… وفي ظروف SEC (تربة 35 °C، و2.0 K·m/W، وعمق 1.0 m) 300 A»
  with KSA-02 in `src`, or move the rating to the exhibit and keep the lesson's point (the heat must cross the layers).
- **Outcome:** Fixed. u2-4 `heat` gives both ratings with their conditions and sources: 384 A in the catalogue (30 °C, 1.2 K·m/W, 0.8 m; AS2-13) and 300 A in the planning standard for hotter, drier soil (35 °C, 2.0 K·m/W, 1.0 m; KSA-02 Table 1.5), the game's value; the tag shows both; the note says each holds for its own conditions and the cable lab applies correction factors.

### I-6 The symbol U stands for two different voltages in one caption (15 kV, then 13.8 kV)

- **Where:** src/journey/u2.ts:444 (u2-4 `u0`), :501 (u2-4 `check2` right answer's reason).
- **What:** "U0 = 8.7 kV between conductor and screen, and **U = 15 kV** between two conductors. The 13.8 kV network
  voltage is a line voltage, so … **U_ph = U ÷ √3 = 13.8 ÷ 1.732** = 7.97 kV". U is the cable's rated voltage and then
  the network's line voltage in the next sentence; the check's reason reuses "U ÷ √3 = 33 ÷ 1.732".
- **Why it matters:** rule 1 (every symbol defined, one meaning) and rule 6 (no ambiguous wording); a learner who
  substitutes the U just defined gets 15 ÷ 1.732 = 8.66 kV, which is U0, and the step's comparison collapses.
- **Suggested fix:** name the network voltage U_n (or V_L, as in Unit 1): "U_ph = U_n ÷ √3 = 13.8 ÷ 1.732 = 7.97 kV",
  and the same in the check's reason.
- **Outcome:** Fixed. The network's line voltage is U_n: U_ph = U_n ÷ √3 = 13.8 ÷ 1.732 = 7.97 kV, compared with U0; the tag and the 33 kV check's reason use U_n too.

### I-7 The tap example and its check are numbers only: no formula, and its symbols are not defined

- **Where:** src/journey/u2.ts:335 (u2-3 `tapex`), :381-382 (check1 reasons), :329 (`tap`).
- **What:** "At tap 0, V2 = 14 100 × 400 ÷ 13 800 = 408.7 V; at tap +2.5 % … V2 = 14 100 × 400 ÷ (13 800 × 1.025) =
  398.7 V". The general form (V2 = V1 × V2r ÷ (V1r × (1 + t))) is never written; the rated voltages and the tap t have
  no symbols, and V1, V2 are used as "network" and "low voltage" without saying whether V1 is the network or the
  rated MV voltage (it is the network here, 13.8 kV is the rated one). The check then needs this formula with
  t = −2.5 % (0.975).
- **Why it matters:** rule 3 (formulas in symbols, numbers only in the worked example) and rule 4 (inputs first, then
  steps); the check asks the learner to reuse a relation they were only shown as arithmetic.
- **Suggested fix:** in `tap`, the formula with its symbols: «V2 = V1 × V2r ÷ (V1r × (1 + t))، V1 جهد الشبكة، V1r و V2r
  الجهدان المقنّنان (13.8 kV و400 V)، t وضع المبدّل»; in `tapex`, the inputs (V1 = 14.1 kV, V1r = 13.8 kV, V2r =
  400 V, t = 0 and +0.025), then the two steps.
- **Outcome:** Fixed. `tap` writes the formula in symbols with each symbol defined: V2 = V1 × V2r ÷ (V1r × (1 + t)), V1 the network voltage, V1r = 13.8 kV and V2r = 400 V the rated voltages, t the tap position; `tapex` lists the inputs (V1, V1r, V2r) then the two steps at t = 0 and t = +2.5 %; check1 asks for t and both reasons show the formula before the numbers.

## Minor

### m-1 "So at light load the core loss weighs most" does not follow from the example, where the winding loss is larger

- **Where:** src/journey/u2.ts:371 (u2-3 `lossex`).
- **What:** at half load the example gives k² × Pk = 1.175 kW against P0 = 0.75 kW, so the winding loss is already the
  larger one; "So at light load the core loss weighs most" is true only below k = √(P0 ÷ Pk) = √(0.75 ÷ 4.7) = 0.40,
  and "light" has no value (rule 6).
- **Suggested fix:** «تتساوى المفاقيدان عند k = √(P0 ÷ Pk) = 0.40: تحتها تغلب مفاقيد القلب، وفوقها مفاقيد الملفّات.» /
  "The two are equal at k = √(P0 ÷ Pk) = 0.40: below it the core loss is the larger, above it the winding loss."
- **Outcome:** Fixed as suggested: the two losses are equal at k = √(P0 ÷ Pk) = 0.40; below it the core loss is larger, above it the winding loss.

### m-2 Dyn11: why "11" means 30° ahead is not shown; the clock's direction of rotation is not said

- **Where:** src/journey/u2.ts:341, :346; the `why30` tag "V_AB = √3 × V_A".
- **What:** the caption says "11 means the low voltages lead … by 30°" and "a points to 11"; it does not say that the
  clock number counts 30° steps of *lag* (11 × 30° = 330° behind = 30° ahead) or that the phasors turn anticlockwise,
  so "11 o'clock is ahead of 12" cannot be worked out. The tag "V_AB = √3 × V_A" equates a phasor with a scaled one
  (they differ by 30°); it is the magnitudes. In Arabic, «عند 11 (SEC 51-SDMS-04)» is one LTR isolate, so the clock
  number reads as part of the citation.
- **Suggested fix:** one clause: «الأسهم تدور عكس عقارب الساعة، فالرقم 11 يعني 11 × 30° = 330° تأخّرًا، أي 30° تقدّمًا»;
  tag "|V_AB| = √3 × |V_A|"; split the isolate (`11` and the source).
- **Outcome:** Fixed: the caption says 11 counts 30° steps of lag (11 × 30° = 330° behind = 30° ahead) and that the arrows turn anticlockwise; the tag reads |V_AB| = √3 × |V_A|. The Arabic isolate split is left as the shared bidi rule makes it (accepted).

### m-3 Words that the rules list as ambiguous, without a value

- **Where:** u2-4 `semi` (:450) «توصل قليلًا» / "conducts a little"; u2-4 `xlpe` (:438) «لزمن قصير» / "briefly" for
  250 °C; u2-3 `tap` (:329) and check1 (:376) «قريبًا من 400 V» / "near 400 V".
- **What:** rule 6 names «قليلًا» and asks a value, tolerance or source beside such words. The 250 °C short-circuit limit
  has a duration in the catalogue (AS2-13 p. 82, the 1 s rating); "near 400 V" has the LV supply band of the
  Distribution Code (KSA-01 cites its 400/230 V band table).
- **Suggested fix:** «مادة موصليتها بين الموصل والعازل»; «حتى 250 °C أثناء القصر (الكتالوج يعطي تحمّل 1 s)»; «ضمن نطاق
  جهد التغذية المسموح» with that band and its source.
- **Outcome:** Fixed: «مادة موصليتها بين الموصل والعازل» / "conductivity between a conductor's and an insulator's"; 250 °C is now "rated from 90 to 250 °C in 1 s" (AS2-13 p. 82); "near 400 V" is gone from the tap step and the check asks for the position that brings V2 closest to 400 V.

### m-4 "Unit 3", "unit 4" and "lesson 3" are mixed; "(unit 4)" reads as this unit's lesson 4

- **Where:** u2-1 :110, :138 ("lesson 3"); u2-2 :210, :234 ("unit 3", "unit 4"); u2-3 :359; u2-4 :438, :462, :480.
- **What:** in u2-2 `interlock`, "which is opened and tested too (unit 4)" means Unit 4 of the concept map
  (operating the network), but u2-1 calls this unit's lessons "lesson 3", and lesson 4 of this unit is the cable
  lesson, which the sentence is about.
- **Suggested fix:** name the unit with its title the first time in each lesson («الوحدة الرابعة: تشغيل الشبكة»), or say
  «في وحدة التشغيل».
- **Outcome:** Fixed: other units are named with their titles («الوحدة الثالثة: حين يتعطّل شيء» / "Unit 3, when things go wrong", «الوحدة الرابعة: تشغيل الشبكة» / "Unit 4, operating the network"); "lesson 3" became "this unit's third lesson" and "the transformer lesson".

### m-5 "While it is open the switch cannot close" has no source

- **Where:** src/journey/u2.ts:234 (u2-2 `interlock`), `src` KSA-08 §5.5 e and OP-45 §5.11.
- **What:** KSA-08 §5.5 e (as recorded in src/data/substation.ts:16) forbids opening the cable box unless the switch is
  in Earth; OP-45 as summarised in research/sources/07-op.md says interlocked compartments open only when the part is
  dead and earthed. Neither records the reverse interlock (switch blocked while the cover is open). It is common on
  RMUs, but the project rule drops a claim without a source.
- **Suggested fix:** find the clause (32-SDMS-01 §5.5 may list it) and record it in 01-ksa.md, or drop the clause.
- **Outcome:** Fixed by dropping the clause: the interlock step now states only the sourced interlock (the cover opens only with the switch earthed, KSA-08 §5.5 e) and what it gives (whoever works on the cable works on an earthed cable).

### m-6 Terms and symbols differ from the glossary and between languages

- **Where:** u2-3 `tap` and `sub`; u2-3 `uk`; concept `mech-interlock` (concepts.ts) vs u2-2 `interlock`; u2-3 :359,
  :371.
- **What:** the tap changer is «مبدّل الجهد», the glossary's T76 / T204 is «مبدّل الجهد بلا حمل» (off-load), which is
  also why it is turned only with the transformer dead; uk is «جهد القصر النسبي» where T39 has «جهد الممانعة»; the concept
  card says «التعشيق الميكانيكي», the caption and T173 «القفل الميكانيكي»; the Arabic prints «Ur» and «Ir», the English
  "U_r" and "I_r" (a symbol's printed form is the same everywhere).
- **Suggested fix:** use the glossary forms (or record the new choice in docs/terms.md), and one symbol form.
- **Outcome:** Partly fixed: the tap changer is «مبدّل الجهد بلا حمل» / "off-load tap changer" where the lessons name it, and the symbols print U_r and I_r in both languages. Accepted: «جهد القصر النسبي» for uk stays as the concept map's name (the glossary row T39 can be aligned in docs/terms.md by the owner), and the caption's «القفل الميكانيكي» stays beside the concept name «التعشيق الميكانيكي» (both appear in the glossary).

### m-7 Sourced numbers without a `src` on their step

- **Where:** u2-3 `tapex`, `ukex`, `lossex`, `check1` (13.8 kV / 400 V, uk 5 %, P0, Pk, tap steps: T12-01); u2-2 `sf6`
  (green / red gauge: AS2 S-33, S-34); u2-1 `kiosk` / `what` share KSA-02 but `kva`'s 400 V cites only T12-01.
- **What:** rule 5 asks the usual source document for every number; the steps reuse the values of earlier steps, but the
  text list shows each step on its own.
- **Suggested fix:** add `src` to these steps (the same ids as the steps that introduce the values).
- **Outcome:** Fixed: `src` added to `kva` (KSA-01 for 400 V), `tapex`, `ukex`, `lossex`, u2-3 `check1` (T12-01) and `sf6` (the gallery's gauge text).

### m-8 Lesson shape: no «لكن… لذلك…» in u2-3 and u2-4, no summary step in u2-3, `pq` missing from a `uses`

- **Where:** U2_3 (0 «لكن», 1 «لذلك» in 14 captions), U2_4 (0 «لكن», 2 «لذلك»); U2_3 has no `whole` step (u2-1 and
  u2-4 do); u2-1 `kva` (:90) uses "apparent power" (concept `pq`, taught in `lab:power`) but lists only
  `package`, `power-3ph`, `line-phase`.
- **What:** the build-up style and rule 10 (overview, one section per topic, summary) hold in u2-1 and u2-2 only; the
  concept test cannot see a term a step does not list.
- **Suggested fix:** one "but… so…" link where the story needs it (e.g. `tap`: «لكن جهد الشبكة لا يبقى 13.8 kV، لذلك…»;
  u2-4 `screen`: «لكن العازل وحده يترك سطحه الخارجي عند جهد…، لذلك…»), a short summary step before u2-3's checks, and
  `pq` in `kva`'s `uses`.
- **Outcome:** Partly fixed: «لكن… لذلك…» added to u2-3 `tap` and u2-4 `screen`; `pq` added to `kva`'s uses. Accepted: no separate summary step in u2-3 (it already has 14 steps, the limit; its closing text is the summary).

### m-9 Long equations wrap in the middle in Arabic captions at 360 px

- **Where:** the `k-long` isolates of u2-1 `kva`, u2-3 `currents`, `tapex`, `lossex`, u2-4 `u0` (screenshots at
  360 × 740 ar).
- **What:** an LTR isolate that wraps inside an RTL line leaves "I1 =" or "V2 =" at the left end of one line and the
  rest at the right of the next; in u2-3 `currents` the inputs, "I1 =", the formula and "20.9 A" fall on four
  lines. It reads, but only with effort, in the language that comes first.
- **Suggested fix:** put each worked equation on its own line (a block `bdi` with `display: block`, or a line break
  before it), as rule 4's inputs-then-steps layout does in the labs.
- **Outcome:** Accepted for now: equations stay inline; the shared caption layout (block isolates) is a player change for all units, noted for the next round.

### m-10 Some close-ups do not show what the caption says, mainly under reduced motion

- **Where:** u2-2 `threepos` (:226, `sw: 'cycle'`; closeup.ts `tick`: `reduced && !moving` → open), u2-3 `currents`
  (:315, view dist 34), u2-2 `parts` (:250).
- **What:** (a) `threepos` teaches three positions, but under reduced motion the switch stands at open only (playing
  draws 0 frames), and the lit `rmu.switch` turns every blade of the three units orange, so the three tagged places
  cannot be told apart; at 360 px the "Earthed" tag is also hidden (I-1). With full motion the cycle runs only while
  playing. (b) `currents`: the pulled-apart transformer is small at the bottom of the stage with the two value labels
  in the sky above it; "many turns of thin wire, few turns of a heavy conductor" cannot be seen. (c) `parts`: the
  eight pulled-apart parts are a few pixels each at 360 px. Frame counts (low tier, SwiftShader, 3 s): see the
  evidence table below.
- **Suggested fix:** (a) under reduced motion, show the three positions as three still frames on Next, or draw the two
  other blade positions as faint ghosts; light only unit r2's switch. (b) a closer view on the windings (dist ≈ 20) with
  the labels beside them. (c) split into two steps or a closer view.
- **Outcome:** Partly fixed: (a) only ring switch 2's own shaft is lit (new part `rmu.sw2`), and the three position labels are kept and spread; under reduced motion the switch still stands at open (still frames for the cycle are left for later); (b) the pulled-apart transformer is closer (dist 24) with the labels beside the windings; (c) `parts` split into two closer steps.

**Frame evidence for m-10 and the idle check** (360 × 740 ar, low tier, 3 s windows):

| Step | Motion | Paused | Playing |
|---|---|---|---|
| u2-2 `threepos` (switch cycle) | full | 0 | 40 |
| u2-3 `inside` (lit core, pulsing) | full | 0 | 43 |
| u2-4 `conductor` (lit conductor) | full | 0 | 78 |
| the same three | reduced | 0 | 0 |

Paused steps go idle; under reduced motion even "playing" draws nothing after the cut, which is right for the idle
rule and is why (a) above shows one position only.

## Not checked

- Frame time on a real mid-range phone (SwiftShader only; draw calls and idle behaviour were measured, not ms).
- A heap snapshot across several opens and closes of a Unit 2 lesson (dispose was read in code).
- axe on the Unit 2 steps and a screen reader pass.
- The Dyn11 board's colours against the voltage colours for colour-blind readers.
