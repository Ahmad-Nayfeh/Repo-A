# Review: D-102 (fault-current path in the sc lab, exploded views of the transformer and the RMU), round 1

_Independent review, 2026-12-15. Commits 43b4665 and ef4e99f on `claude/tayyar-platform`, read as
`git diff 80ec324..ef4e99f` (29 files, +1146 / -72). No app code was changed by this review._

## Summary

| Rating | Count |
|---|---|
| Critical | 0 |
| Important | 4 |
| Minor | 10 |

What was checked, and how:

- **Leaks.** The sc items and their keys (src/lab/sc/strings.ts: C1, C2, C3, C5 key b "under 1 kA", C6 key b "none",
  C8, C9 key a "larger", C10 key b "two phases, no 3I₀") were compared with every open text of `PATH` and `PATH_UI`
  (src/lab/sc/path.ts), the labels drawn in the SVG, the legend and the step list, with empty storage, on all three
  screens, in both languages (Playwright on a scratch build, text of each `[data-test=fault-path-N]` dumped).
- **Electrical.** Compared with the engine (src/engine/shortcircuit.ts: the source's star point is earthed through
  `3·R` at the source bus; Dyn11 units block zero sequence from the MV side; the LV star is solidly earthed and
  Z0T = ZT) and with the lab's formulas (src/lab/sc/model.ts `zParts`, `puChain`: Z = Z_Q + Z_L;
  z_Lv = z_Q + z_C + z_T; Z_0 = Z_0Q + 3R_N + Z_0L with C_0 in parallel).
- **Phone, keyboard, motion.** Scratch build (`npx vite build --outDir` in a separate worktree), `vite preview`,
  Chromium at 360 and 412 px, ar and en: sc screens 1-3, #/gallery/tx and #/gallery.
- **Budgets.** `node scripts/gates.mjs` from the worktree: **all 9 gates passed** (types, lint, import boundary,
  sources, vitest, Python cross-check, build, bundle budgets, 3D budgets and entry free of three). In the scratch
  build the entry chunk is 26.4 KB gzip and contains no three.js; ScLab is 33.6 KB gzip (budget 60 KB) and imports
  no 3D chunk; RmuPage and TxPage import no three chunk statically.

What holds (no finding):

- Every step that states the key or reason of C5, C6, C9 or C10 waits for that item; the waiting line names only the
  screen; gated parts (`ret`, `lvStar`, `lvRet`) are not drawn; no step prints a current value.
- Screen 1 return through the other two phases (3I₀ = 0), screen 2 loop (phase a, fault, cable screen and earth,
  station earth grid, NER, station star point), screen 3 Dyn11 LV loop (LV star solidly earthed, Z_0 = transformer
  alone) and the 13.8 kV side (two phases, 3I₀ = 0, nothing in the NER) all agree with the engine. For Dyn11
  (LV leads HV by 30°) the LV a-phase winding is across HV A-B, so lighting `cabA` and `cabB` is right.
- Impedance order matches the formulas: Z_Q then Z_L (screen 1), z_Q + z_C + z_T (screen 3), 3R_N in Z_0 (screen 2).
- Dyn11 definition (LV 30° ahead, clock 11), three-limb core, LV winding inner / MV outer, conservator, SF6 tank,
  three-position switch, earthing switch (IEC 62271-102), fuse-switch striker tripping all three poles
  (IEC 62271-105), vacuum interrupter, cable compartment interlocked with the earthing switch: correct generic terms.
- No en or em dash in any new user-facing string (unit tests and a grep of the diff).
- Reduced motion: with the system preference set to reduce, `data-motion=reduce`, there is no play button and no
  `.fp-flow` element; the 3D explode is a cut (`poseExplode(to)` at once, camera `cut`), and `showStage` scrolls with
  `behavior: 'instant'`.
- Text equivalent: the path's ordered step list and polite live region; the exploded view's ordered group list
  with the part numbers.
- Keyboard: Tab order prev, next, from the start, the steps summary; Next keeps focus at the end (aria-disabled);
  the explode button toggles with Enter and Space and keeps focus.
- Phones: no sideways scroll on any sc screen or either gallery at 360 and 412 px (ar, en); every FaultPath button
  and summary is at least 48 × 48 px; the explode button is 107-120 × 48 px; SVG labels are not clipped.
- The explode button is `disabled` until the scene is `ok`, so on a device that needs «اعرض المجسّم ثلاثي
  الأبعاد» (data-test=start-3d) it is enabled only after that tap. (On the review machine the stage started on its
  own, so start-3d was not shown; the disabled-before / enabled-after states were both observed.)

## Important

### I-1 Screen 3, step `lv1`: the drawing shows the LV earth fault fed by the transformer alone

- **File:** src/lab/sc/path.ts, `PATH[3].steps` id `lv1` (`on: ['dtx', 'lv', 'lvf1']`).
- **Evidence:** at step `lv1` every 13.8 kV part (grid, station transformer, bus, cable, RMU) goes dark, and only the
  distribution transformer, LV phase a and the return are lit. The legend says «خط متصل: تيار العطل من المصدر إلى
  العطل» / "Solid line: the fault current from the source to the fault", so the picture says the source of this
  fault current is the distribution transformer. In the engine (and in reality) the positive- and negative-sequence
  currents of this fault come from the 132 kV grid through the station transformer and two phases of the 13.8 kV
  cable; only the zero-sequence loop is confined to the transformer. The caption says "the zero-sequence path is
  the transformer winding alone", which is right, but the drawing draws phase currents, not sequence paths. The
  step `mv` relights the MV side one step later, after C10, so a learner who answered C9 and not C10 sees the wrong
  picture as the last open step.
- **Why it is not trivially fixed by lighting the MV side:** lighting `cabA`, `cabB` at `lv1` would state C10's key
  (two phases) before C10.
- **Suggested fix:** at `lv1`, keep the 13.8 kV parts that were lit at `lv3` drawn in a neutral "feeds this fault,
  shown in the next step" style (or keep grid, station transformer, bus and RMU lit and leave the three cable phases
  unlit), and add one clause to the caption: «ويأتي التيار نفسه من المصدر عبر جهة 13.8 kV؛ كيف، في الخطوة التالية» /
  "the current itself still comes from the source through the 13.8 kV side; how, in the next step". Add a unit test
  that every MV-side step after `lv3` keeps `grid` and `stx` in `on`.

### I-2 The gas pressure gauge is grouped with, and defined as carried by, the enclosure

- **Files:** src/three/rmu/explode.ts (`RMU_PART_EX.gauge = 'shell'`), src/rmu/strings.ts `exNames().shell`
  («الغلاف الخارجي ومقياس ضغط الغاز» / "Enclosure and the gas pressure gauge"), src/ui/glossary.ts "Enclosure":
  "it carries the gas pressure gauge and the lifting lugs".
- **Evidence:** the gauge (manometer or density monitor) measures the SF6 tank's pressure and is fitted on the gas
  tank, seen through a window in the front panel. In the exploded view it moves 1.3 m back with the enclosure, away
  from the tank, and the glossary says the enclosure carries it. A learner would take the wrong arrangement away;
  a field engineer would notice at once.
- **Suggested fix:** move `gauge` to the `tank` group (`RMU_PART_EX.gauge = 'tank'`, `RMU_EX_MAIN` pins another
  enclosure part such as the lifting lugs or none), rename the groups «خزان غاز SF6 ومقياس ضغطه» / "SF6 gas tank and
  its pressure gauge" and «الغلاف الخارجي» / "Enclosure", and in the glossary say the gauge is on the tank and seen
  through the front panel. Update tests/unit/explode3d.test.ts accordingly.

### I-3 The exploded view's glossary link is a 21 px target on phones

- **File:** src/rmu/Stage3D.tsx `ExplodePanel` (`<a href="#/glossary" data-test="ex-gloss">`), src/rmu/rmu.css.
- **Evidence:** measured bounding box at 360 and 412 px: 125 × 21 px (ar), 218 × 21 px (en) on both #/gallery/tx and
  #/gallery. The link stands alone in its own paragraph (not inline in a sentence), so the 48 px phone rule
  (`--tap: 48px` in src/phone.css) applies. The e2e test checks only the explode button's size.
- **Suggested fix:** `.rmu-ex a { display: inline-flex; align-items: center; min-height: var(--tap); }` (as
  `.page .doc-links a` already does), and add the link to the size check in tests/e2e/explode3d.spec.ts.

### I-4 (pre-existing, outside the diff) The open readouts on screens 2 and 3 state the keys the path waits for

- **File:** src/lab/sc/ScLab.tsx `Screen2` and `Screen3` (`Readout` rows), unchanged by these commits.
- **Evidence (empty storage, en):** screen 2 shows "Phase-to-earth I″k1 0.86 kA (855 A) / Three-phase I″k3 11.37 kA"
  (C5's key "under 1 kA"); screen 3 shows "I″k3 35.87 kA / I″k1 36.95 kA" (C9's key "larger") and "What the 13.8 kV
  relay sees ... Phase-to-earth 618 / 618 / 0 A ... Earth element time No trip" (C10's key "two phases, no 3I₀"),
  all a few lines below the quiz and the path. DECISIONS records "sc has no screen gates (its readouts are open by
  design)", so this is a known choice, but it makes the path's careful gating moot on screens 2 and 3, and
  requirement 1 of this round ("no answer leaks") cannot be met on those screens as a whole. tests/e2e/sc-path.spec.ts
  checks only inside `[data-test=fault-path-N]`, so it cannot see this.
- **Suggested fix (owner decision):** either wait the I″k1, LV and "what the 13.8 kV relay sees" readouts for their
  item's first attempt (as `pv` m-2 and `load` m-12 did for their screens), or record in DECISIONS that the sc
  quizzes are "read the readout" items and drop the path gating as unnecessary. Either way, extend the leak test to
  the whole screen.

## Minor

### m-1 Screen 1: open steps give C1's reason, which the lab gates elsewhere

- **File:** src/lab/sc/path.ts `PATH[1]` steps `cable` and `fault`.
- **Evidence:** "Z_L = z′_L·ℓ follows Z_Q in series ... What limits the current is the impedance of the whole path,
  |Z_Q + Z_L|" is open before C1. It is the reason of C1 (the current does not halve because Z_Q does not double;
  C1's wrong note `c1w`) and the same content as `S.u[0]`, which ScLab waits for screen 1 (`op[0]`). The leak is
  weak (the screen 1 readout already gives I″k3 at any distance), so Minor.
- **Suggested fix:** keep "in series" and drop "|Z_Q + Z_L| limits the current" from `fault` until C1 is tried
  (`wait: ['sc.c1']` on a split step), or accept and note it in DECISIONS.

### m-2 Screen 2: the return omits the capacitive share that the lab's Z_0 includes

- **File:** src/lab/sc/path.ts `PATH[2]` step `ner`.
- **Evidence:** "from the earth grid through the NER to the star point ... which closes the loop". The lab's Z_0
  (teach.ts `Z0`, `C0`) holds the other feeders' zero-sequence capacitance in parallel with Z_0Q + 3R_N, so a small
  part of the earth-fault current returns through the healthy phases' capacitance, not the NER.
- **Suggested fix:** add «ويعود جزء صغير عبر سعة الأطوار السليمة في بقية المغذّيات (C_0)» / "a small part returns
  through the capacitance of the healthy phases of the other feeders (C_0)".

### m-3 Screen 1: phase a drawn as "go", b and c as "return"

- **File:** src/lab/sc/path.ts `PATH[1]` step `return` (`back: ['cabB', 'cabC']`).
- **Evidence:** in a balanced three-phase fault the three currents are equal and 120° apart; the drawing can be read
  as "a goes out, b and c come back".
- **Suggested fix:** one clause in the caption: «أيّ طور يصلح مرجعًا؛ نرسم a ذاهبًا والآخرين عائدين» / "any phase
  can be the reference; a is drawn going, the other two returning".

### m-4 Tap changer term and standard

- **Files:** src/ui/glossary.ts "Off-load tap changer", src/rmu/txStrings.ts `TX_EX_NAMES.cover`.
- **Evidence:** the definition (operated only de-energised) is right, but "off-load" is often read as "energised,
  no load". IEC 60214-1 calls it a de-energized tap-changer (DETC); IEC 60076-1 uses "off-circuit".
- **Suggested fix:** "Off-circuit (de-energised) tap changer" with IEC 60214-1 as the source; keep «مبدّل الجهد بلا
  حمل» only if docs/terms.md records it as the accepted Arabic term.

### m-5 Transformer axis text: "the windings slide up off the core limbs"

- **File:** src/rmu/txStrings.ts `exAxis`; src/three/tx/model.ts comment.
- **Evidence:** windings come off the limbs only after the top yoke is unstacked; the text reads as if they slide
  off an assembled core.
- **Suggested fix:** «(في الواقع بعد فكّ النير العلوي)» / "(in practice after the top yoke is unstacked)".

### m-6 Names in the exploded lists that the glossary does not define (Rule 1)

- **Files:** src/rmu/strings.ts `exNames`, src/rmu/txStrings.ts `TX_EX_NAMES`, src/rmu/Stage3D.tsx `exGloss`
  ("Each part is defined in the glossary").
- **Evidence:** VPIS, mimic, lever sockets, stored-energy spring, fuse canister, cable connector, earth bar, rating
  plate, fins and earthing terminal appear in the group names and are not glossary entries (some are defined in the
  RMU hotspot cards, not in the glossary the panel links to).
- **Suggested fix:** add short entries for VPIS (IEC 62271-213), mimic diagram, fuse canister and earth bar at least,
  or change `exGloss` to "The main parts are defined in the glossary".

### m-7 Sources for the RMU part definitions (Rule 5)

- **File:** src/ui/glossary.ts.
- **Evidence:** busbar, three-position switch, SF6 gas tank, operating mechanism, enclosure, vacuum interrupter and
  exploded view name no source, while the transformer entries do.
- **Suggested fix:** IEC 62271-200 (enclosure, compartments, busbars), IEC 62271-103 (switches, three-position
  switch), IEC 62271-100 (circuit-breaker, vacuum interrupter), IEC 62271-1 (operating mechanism).

### m-8 Bushing standard scope

- **File:** src/ui/glossary.ts "Bushing".
- **Evidence:** IEC 60137 covers bushings above 1000 V; the entry says "each phase and the LV neutral has its own
  (IEC 60137)".
- **Suggested fix:** "(MV bushings: IEC 60137; LV bushings: EN 50386)", or cite IEC 60137 for the MV ones only.

### m-9 The live region repeats the caption, with raw symbol spellings

- **File:** src/lab/sc/FaultPath.tsx (`<span class="sr-only" aria-live="polite">`).
- **Evidence:** a screen reader in browse mode reads the caption twice (the visible `fp-cap` and the sr-only span);
  the span uses `tx(caption)`, so it reads "Z_Q", "z′_L·ℓ", "3R_N" as written (underscore spoken in some readers),
  while the visible caption renders them as subscripts.
- **Suggested fix:** put `aria-live="polite"` on the visible `fp-cap` paragraph and drop the span, or strip `_` in
  the span text.

### m-10 Dangling test reference in a doc comment

- **File:** src/three/rmu/explode.ts header: "tests/unit/rmu-explode.test.ts checks the gaps".
- **Evidence:** no such file; the checks are in tests/unit/explode3d.test.ts.
- **Suggested fix:** correct the path.

## Not findings, for the record

- IEEE Std 142-2007 is an industrial and commercial practice; for utility distribution neutral earthing IEEE
  C62.92.4 is the closer reference. Optional to add.
- docs/terms.md uses "—" as an empty-cell placeholder in the new rows, as the existing rows do; it is not
  user-facing text (Rule 12 covers src/ and index.html).
- TEACHING-RULES says targets of at least 44 px; the phone stylesheet sets `--tap: 48px`, and the new controls meet
  48 px except I-3.

## Outcomes (fixed on `claude/tayyar-platform`, 2026-12-15)

All four Important findings and all ten Minor findings are fixed. The decision on I-4 was made on the owner's behalf by the coordinator: gate the values, as in D-099…D-101.

| Finding | Outcome |
|---|---|
| I-1 | **Fixed.** Step `lv1` keeps the source side drawn as "also carries this fault, explained in the next step" (`pend`: grid, station transformer, bus, all three cable phases, RMU), dotted and faint in the live colour, with a third legend line «خط منقّط…» / "Dotted line: also carries this fault, explained in the next step"; all three phases are dotted, so no phase count (C10's key) shows. Caption clause added as suggested. Unit test: every screen 3 step from `lv3` on keeps grid, stx, bus and rmu lit or dotted; dotted parts name all three cable phases or none. |
| I-2 | **Fixed.** The gauge (bezel, dial, needle) is its own object in the tank's group (`RMU_PART_EX.gauge = 'tank'`) with an extra depth move `RMU_GAUGE_DZ = -0.276 m`, so when apart it rests on the tank's front face (2 mm clear) instead of leaving with the enclosure; tank and enclosure offsets widened (-0.47, -1.33 m) to keep every gap at least 0.06 m. Groups renamed «خزان غاز SF6 ومقياس ضغطه» / "SF6 gas tank and its pressure gauge" and «الغلاف الخارجي» / "Enclosure"; the RMU axis text names the gauge with the tank. Glossary: the gauge is on the tank, read through a window in the front panel; the enclosure carries the lifting lugs and the rating plate. Pins while apart: one per group with a listed part (seven; the enclosure has none of its own). Unit test for the gauge's resting place; e2e checks the tank row names the gauge. |
| I-3 | **Fixed.** `.rmu-ex-gl a { display: inline-flex; align-items: center; min-height: var(--tap) }`; the 360 and 412 px e2e test checks the link is at least 48 px tall on both galleries. |
| I-4 | **Fixed (owner decision by the coordinator: gate).** Screen 2: the phase-to-earth readout and the earth element time show «بعد السؤال أعلاه» / "after the question above", and the plot, Example 1, the earth element note and Example 2 are replaced by one waiting line until C5's first attempt. Screen 3: I″k1 at the LV terminals waits for C9; what the 13.8 kV relay sees for that fault (618 / 618 / 0 A, earth element) waits for C10. Answering on the page opens them without a reload (`useRecheck`). No stored key or item id changes (gs.evItems ids, `sc.e2b`, skills unchanged; e2e checks the ids recorded). The sc-path leak test now reads the whole visible screen (quiz items left out, their options hold the keys by design) after walking every step; a new e2e test checks each value appears once its item is tried. DECISIONS' "readouts open by design" note updated in D-102. |
| m-1 | **Fixed.** Screen 1's `fault` step keeps only the three phases joined; a new step `limit` («|Z_Q + Z_L| … مضاعفة ℓ لا تنصّف التيار») waits for C1. The cable step keeps "in series". |
| m-2 | **Fixed.** Step `ner` adds the small share returning through the healthy phases' capacitance to earth in the other feeders (C_0). |
| m-3 | **Fixed.** Step `return` adds «أيّ طور يصلح مرجعًا؛ نرسم a ذاهبًا والآخرين عائدين». |
| m-4 | **Fixed.** Glossary entry "Off-circuit tap changer (de-energised, DETC)", IEC 60214-1, "often called an off-load tap changer"; the transformer's exploded group name says off-circuit (de-energised); terms T204 updated (Arabic «مبدّل الجهد بلا حمل» kept, recorded there). The tx lab and tour keep "off-load", now defined as the synonym. |
| m-5 | **Fixed.** Transformer axis text: «(في الواقع بعد فكّ النير العلوي)» / "(in practice after the top yoke is unstacked)". |
| m-6 | **Fixed (both).** New glossary entries: VPIS (IEC 62271-213, with "a lamp that is off does not prove the cable dead"), mimic diagram, fuse canister (IEC 62271-105), earth bar; the stored-energy spring is in the operating mechanism's entry; `exGloss` now says "The main parts are defined in the glossary". |
| m-7 | **Fixed.** Sources added: busbar and enclosure IEC 62271-200, three-position switch IEC 62271-103 and -102, SF6 tank IEC 62271-200, operating mechanism IEC 62271-1, vacuum interrupter IEC 62271-100. "Exploded view" is a drawing term and keeps no standard. |
| m-8 | **Fixed.** Bushing: "MV bushings: IEC 60137; LV bushings: EN 50386". |
| m-9 | **Fixed.** The visible caption is the polite live region; the second, raw sr-only copy is gone (e2e checks there is one). |
| m-10 | **Fixed.** The comment names tests/unit/explode3d.test.ts. |
| Not findings | IEEE C62.92.4 not added (optional); terms.md placeholders unchanged. |

Checks after the fixes: 9 gates pass (vitest 594 of 594); Playwright on Chromium, one worker: sc-path, sc-lab, teaching, explode3d 112; rmu, tx3d, labs, chrome 20; layout 28; stage3d, sub3d 16; all passed.
