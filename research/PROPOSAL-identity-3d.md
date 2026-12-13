# Proposal: section identities, stronger 3D, one guided path, mobile rework

Branch `claude/design-proposal` (proposal only; not merged, not deployed). Date 2026-12-13.
Owner requests answered here, translated: (1) more and better 3D, "3D or 2D wherever each fits best"; (2) the look is "gloomy and dull" and "the same style everywhere": each feature should have something of its own, inside one site, not a theme switch; (C) "one clear way to begin, everyone on the same path, not 50,000 buttons"; (D) "the app on a phone is not good: button sizes, elements, images, 3D, everything mobile must be reworked".

**Decision (recommended, to implement in one pass):** direction **A «حيوي» (vivid)** for the section identities, **light theme as the default** (it follows the device setting; dark stays fully supported), the **guided path** of §C replaces the map as home, and the **mobile rules** of §D apply everywhere, starting with the 3D stage. The 3D plan in §B starts with items 1 to 3.

---

## A. Per-section visual identities

### What is wrong now
One graphite and amber look on every page (`overview-before-light.jpg`, `overview-before-dark.jpg`). The light theme is a warm off-white, but every page still has the same surface, the same amber, the same header and no texture, so nothing tells you where you are. Dark is the default theme (`gs.theme` falls back to `dark`), so most first visits see the darkest version.

### Shared bones (unchanged in both directions)
Type scale `--fs-1…5`, spacing `--sp-1…7`, content widths, card anatomy, three button weights, page header (`PageHead`), focus ring, 44 px targets, logical properties and RTL rules, the state palette (live cyan, dead slate, alarm red, ok green, warning amber), Readex Pro display and Tayyar Arabic text faces. A section changes only: surface and background tokens, its accent, a CSS-gradient motif (no image files), one header ornament, one micro-motion, and the tint of its tile on the home map. So a learner moves through one product whose rooms have different light.

### The sections (direction A, vivid)

| Section | Routes | Character | Accent (light / dark) | Surface and motif | Header | Micro-motion |
|---|---|---|---|---|---|---|
| Home «الحي» | `#/` | Dawn over the district | burnt orange `#b4480b` / `#ffb357` | peach-to-sky dawn glow; dark: dusk violet | title in an orange-to-rose gradient | none (the map moves already) |
| Control room and game | `#/control`, game, grading, design review, inspection | A lit SCADA console | teal `#006b80` / cyan `#2fe0ff` | cool steel panels, 24 px console grid; dark: navy with scan lines and cyan glow | mono kicker, green "online" LED before the title, cards with a lit top edge | LED breathes (2.4 s, opacity only) |
| Labs «المختبر» | `#/lab`, `#/lab/*` | Engineering notebook (light) / blueprint (dark) | blueprint blue `#1d4ed8` / `#8cc8ff` | cream graph paper (24 px and 120 px rules); dark: blueprint navy with white grid | marker underline under the title; cards with a pen-offset shadow | the underline draws in once |
| Gallery «المعرض» | `#/gallery/*` | Museum stage, spot-lit exhibits | wine `#7a2648` / gold `#e9c27a` | gallery-wall greige with a top spotlight; dark: black stage, warm light cone | short plaque rule under the title; the 3D stage framed like a vitrine | spotlight fades up on the stage |
| Field «الميدان» | `#/field/*` | High-visibility safety | dark amber text `#7a5800` with hi-vis yellow `#ffd000` buttons on black ink / yellow `#ffd400` | off-white with a yellow wash; dark: asphalt black | yellow and black hazard band above the title; danger notes get a red tag edge | the hazard band slides once |
| Encyclopedia «الموسوعة» | `#/codex`, glossary, notes | Warm reference book | terracotta `#9a3412` / gold `#e8b86b` | paper ivory with a fine grain; dark: brown leather | double rule under the header; cards with a bookmark edge | cards rise in, staggered |
| Review «المراجعة» | `#/recall` | Flash cards that come back | violet `#6d28d9` / `#c4a7ff` | lavender with violet and mint light | — | cards rise in |
| Settings | `#/settings`, about | Quiet workshop | brand amber `#9a5d00` / `#f4b740` | neutral warm grey, no motif | — | none |

The game's own screens (`#/play`) keep their SCADA network colours; they pick up the control room's accent in buttons.

### Two directions

- **A «حيوي» — vivid (recommended).** Each section has its own surfaces, motif and accent, as in the table. Screens: `overview-vivid-light.jpg`, `overview-vivid-dark.jpg`, `phone-light-*.jpg` (middle column), `desk-light-*.jpg`, `desk-dark-*.jpg`.
- **B «هادئ فاخر» — calm premium.** One neutral base for the whole app (warm white / soft charcoal); the section shows only in its accent, a 40 px colour rule above the title, a faint accent glow at the top, and the field's short hazard rule. No textures. Screens: `overview-calm-light.jpg`, `overview-calm-dark.jpg`, `phone-light-*.jpg` (right column).

**Why A:** the owner's words are "gloomy", "dull" and "everything the same". B fixes the gloom (it is lighter and warmer) but keeps everything looking alike, which is the second complaint. A answers both, and its motifs are pure CSS gradients, so it costs no download. A also carries meaning: the colour of a place on the home path is the colour of the room it opens, and the field's yellow and black means safety, as it does on site. B stays available as the fallback if A feels too busy after a week of use: it is the same token blocks without the motifs.

### Accessibility, motion, budget
- **Contrast.** Every token block passes WCAG AA, checked by `research/proposal-palettes.py` (run it: `python3 research/proposal-palettes.py`) over all 32 blocks (8 sections × 2 themes × 2 looks): text, muted, faint, kicker and link colours ≥ 4.5:1 on the page background and on panels; button ink on accent ≥ 4.5:1; focus ≥ 3:1. Yellow is never used as text on a light background; the field's yellow buttons carry black ink and a black border.
- **Motion.** One micro-motion per section, only when `html[data-motion='full']` (D-074), opacity or position only, nothing above 3 Hz.
- **Budget.** `src/sections.css` adds about 23 KB raw, about 5 KB gzip, to the entry CSS (most of it the 32 token blocks; the chosen direction alone is about half). No images, no fonts, no JS beyond 12 lines in `app.tsx`. All 9 gates pass on the branch.
- **Not done in the prototype:** the SCADA network and map art colours are fixed values; the full pass should move them onto tokens so that dark and light keep matching.

### Prototype on this branch
- `src/sections.css` (imported after `styles.css` in `src/main.tsx`): token blocks per `[data-section]` × theme, the calm look under `[data-look='calm']`, motifs, headers and micro-motion.
- `src/app.tsx`: `sectionOf(path)` sets `<html data-section>`; `data-look` comes from `localStorage gs.look` (`vivid` when absent; `calm` for B).
- To view B: `localStorage.setItem('gs.look','calm')` and reload.

---

## B. 3D plan

### Audit of what exists
Four gallery exhibits (RMU with cutaway, transformer cutaway, MV cable cut-back with explode slider, package substation with opening doors and a power-flow overlay) and the night city in the game, all on the shared kit (Stage, CameraRig, Overlay, TextAlt; D-052). PBR materials, Neutral tone mapping, RoomEnvironment through PMREM (no HDR file), baked contact shadows, real shadows on medium and high. Tiers by GPU (low: DPR 1, no shadows; medium: DPR 1.5, 1024² shadows; high: 2048² shadows and GTAO on desktop), a one-way frame-time probe, render on demand, flicker ≤ 3 Hz, dispose to zero. On software GL the gallery waits for a tap (D-084). Budgets: shared `three` chunk 151.5 of 160 KB gzip, scenes 5 to 21 KB of 40 KB, entry free of three.

Weak points found:
1. **On phones the 3D is small and late.** The stage is 4:3 inside the page column (328 × 246 px at 360 px wide) and starts 670 to 1000 px down, under the intro text and the safety card (`mobile-worst-pages.jpg`). Up to 14 numbered pins sit on a 328 px stage.
2. **The canvas traps the page scroll on touch.** `.rmu-host canvas { touch-action: none }` on a full-width canvas: a finger that lands on the 3D cannot scroll the page.
3. **Operations jump.** Switch shafts and indicators ease, but there is no sequence: you never see a switch move from closed to earthed with its interlock, which is the most valuable thing the exhibits could teach.
4. **The 3D is only in the gallery and the game.** The labs that teach space (fault-current path, protection on a real panel, cables grouped in a trench) are 2D only.
5. **The look is studio-flat.** One key, one rim, one fill and a grey floor: correct, but not the "wow" of the explainer video.

### Ranked improvements

| # | Improvement | Value | Cost | Risk |
|---|---|---|---|---|
| 1 | **Mobile 3D stage**: a full-bleed stage near the top of the page (the 3D first, the text under it), 1:1 on phones and 16:10 from 700 px; pins thinned to the 5 main parts plus a "show all parts" toggle; a bottom sheet for the part card; `touch-action: pan-y` until the learner taps "rotate" (two-finger orbit, or one finger after the tap); large ± and reset buttons | high: every phone user sees the 3D | 2 days | low (CSS, plus one setting in CameraRig) |
| 2 | **Animated operation sequences** in the RMU and the substation: close → open → earth with the interlock visibly blocking the wrong step (the blocked handle shakes once, the interlock part glows, and the reason is announced in the live region); doors swing on their hinges; a cable-box cover cannot open until earthed | high: it teaches the interlocks D-068 describes in text | 3 to 4 days | medium (safety wording must stay exact; reduced motion cuts to the end state as today) |
| 3 | **Exhibit lighting and stage (museum look)**: a warm key spot and a cool rim on a dark stage, a soft floor reflection (a flipped low-cost copy on medium/high), a slow 6° idle turntable for 8 s after load on medium/high only, and a short guided tour (4 to 6 camera stops with captions, Next/Back) on each exhibit | high: the "wow" the owner liked in the video | 2 to 3 days | low (scene chunks stay ≤ 40 KB; the tour is data) |
| 4 | **3D in the short-circuit lab: the fault-current path** (feeder, RMU, cable, the fault) with the current drawn as a moving glow whose width follows the computed kA; transformer and source impedance shown as "narrowings"; the same numbers as the 2D step | high: it makes the abstract number visible | 4 days | medium (one more scene chunk; numbers come from the existing engine) |
| 5 | **Exploded views** for the transformer (core, windings, tank, conservator) and the RMU (tank, switches, cable boxes) with one slider, as the cable has | medium | 2 days | low |
| 6 | **Protection on a real panel** (tprot and idmt labs): a CT on the cable, wires to a relay face; pick-up and trip shown on the relay's display and an LED, then the breaker opens in 3D | medium-high | 4 days | medium |
| 7 | **Cable trench grouping** (cable lab): 1 to 4 circuits in a trench, heat shown as a colour field from the derating factor already computed; the learner drags circuits apart and sees the rating rise | medium | 3 days | medium (keep it a visual of the table values, not a thermal solver) |
| 8 | **A 3D district on the home path** (the map's isometric art as a small three scene) | low-medium: the 2D art already reads well and loads instantly | 4+ days | high: it puts three.js on the first page and breaks the entry budget; **not recommended** |

**Where 2D stays better:** time-current curves, phasors, plots and tables, single-line diagrams, the SCADA network in the game (it must be readable at a glance), the home path, and every quiz. 3D is used where space matters: what is inside, how parts move, where current flows.

**Constraints kept:** offline (no new assets over 50 KB per scene; procedural textures as today), weak phones (low tier unchanged; tap-to-start on software GL; the tour and turntable only on medium/high), reduced motion (every sequence has an end-state cut), budgets (each new scene ≤ 40 KB gzip; the shared `three` chunk has 8.5 KB of headroom, enough for no more than one more add-on).

### Prototype stills
- `still-substation-before-after.jpg`: the substation exhibit in today's dark gallery page and inside the proposed gallery identity (black stage, warm spotlight cone, gold plaque rule, framed vitrine). The model and lighting are today's; this still shows the page frame of item 3, not its new scene lighting.
- `still-rmu-light-dark.jpg`: the RMU exhibit in the proposed gallery, light and dark.
- Rendered with software GL, where the frame-time probe drops the scene to the low tier whatever is asked, so the model looks the same in both; item 3's warm key spot, floor reflection and turntable need a GPU tier and are specified above, not rendered here.

---

## C. One guided learning path

### What is wrong now
The phone home page offers 29 tap targets before any learning starts (`path-home-full.jpg`, left): a next-step card, the map with 8 pins, 8 place cards, 3 start modes («طالب هندسة · جديد في التوزيع · مهندس»), 4 skip tests and the video. The control room adds lessons, work orders and modes again; the lab catalogue asks «من أين تبدأ؟» a second time. Everything is reachable, so there is no single first step.

### Proposal
- **Home becomes «المسار»**: one hero card with one primary button (new learner: «ابدأ من هنا» → lesson 1; returning: «خطوتك التالية» → the exact next station, for example «تابع المختبر: الخطوة 2 من 3»), the progress bar for the whole path, then the units as a vertical list of stations, with the current unit open and the later ones folded as «لاحقًا». Nothing is locked: a later station opens if tapped, but it is never offered as the next one.
- **Free roam moves to «استكشف»** (the current map, the places, the catalogue and the gallery list), one tab away. The 3 start modes are removed; their purpose is covered by «أعرف هذا: اختبر نفسك وتخطَّ المحطة», which runs the existing skip test (`#/recall?skip=`) and marks the station done.
- **Navigation on phones**: a bottom tab bar «المسار · استكشف · الموسوعة · الإعدادات» (64 px plus the safe area); on desktop the same four tabs stay in the top bar.

Mockups (phone, Arabic, vivid home palette): `path-home-before-after.jpg` (before | new learner | returning learner) and `path-home-full.jpg` (the full scroll, before and after).

### The path (7 units, 28 stations)
Order rule: start concrete (a real fault in the game), then explain why with a lab, then see it in 3D, then a 2 to 4 minute check (mixed review items). This is the existing «جديد في التوزيع» order (`ORDER.newDist`), which the app already recommends by default, with the gallery, field and lessons slotted in where they explain the step before.

| Unit | Stations, in order | Why here |
|---|---|---|
| 1 أول مناوبة | Lesson 1 «انطفأت الأنوار» · Lesson 2 «القواطع والمفاتيح» · Gallery: RMU · Check | A win in 3 minutes; then see the switches you just used |
| 2 تيار العطل | Lab `sc` · Lesson 3 «الفرق تقرأ المؤشرات» · Check | The size of a fault before learning to clear it |
| 3 الحماية | Lab `idmt` · Lab `tprot` · Gallery: transformer · Check | Who trips first, then the transformer it protects |
| 4 السلامة والتأريض | Field: isolate and restore · Lab `earth` · Lesson 4 «المهلة والتأريض والتصاريح» · Gallery: package substation · Check | The five rules before any further switching work |
| 5 الكابل والموثوقية | Lab `cable` · Gallery: MV cable · Lab `rel` · Design review (SLD) and RMU inspection · Check | Sizing, then what an outage costs and how FLISR helps |
| 6 المحوّل والأحمال | Lab `tx` · Lab `load` · Lab `pv` · Check | Planning topics once operation is secure |
| 7 ما تحت الغطاء | Lab `3ph` · Lab `power` · Check | The theory, for those who want it, with the whole system as context |
| after the path | The daily shift, grading and certifications (already in the control room) | Practice that never ends |

### Progress: nothing is lost, no migration of data
Station state is computed from the keys the app already writes:
- lesson N done: `gs.career.done` contains `lessonN` (lesson 1 also `gs.tutorial = 1`);
- lab done: every skill of the lab is proficient in `gs.skills.<skill>` (the map's rule today), or the lab's skip test passed (which already writes those skills);
- design review and inspection: `gs.career.done` entries `sld:*` and `inspect:*`;
- check: the unit's review items answered (existing evidence log);
- gallery and field stations: one new additive key `gs.path.seen` (list of station ids opened). They are **optional** for the "next" pointer, so a returning learner is never sent back to look at an exhibit.

The next station is the first station not done in path order. A learner who already finished labs lands on the first gap, not on lesson 1. `gs.mode` stays readable (old exports import as before) but no longer changes the order. The path definition is one data file (unit → station → route and done-rule), unit-tested against the lab registry so a new lab cannot be left out.

---

## D. Mobile audit and rules

Measured with a script on the current build (the shipping branch) at 360 × 740 and 390 × 844, Arabic and English, 17 routes (home, control, game, lesson 1, catalogue, labs idmt/sc/cable, gallery rmu/substation, field, codex, recall, settings, design review, inspection, grading): 68 page loads.

### Findings
- **No horizontal overflow** on any route (good; the D-078 layout guard works).
- **Small text everywhere: 13 px is the smallest step** (`--fs-1`) and it is used for the tab labels (`a.tb-item > span.tb-label`, all 14 nav routes), progress lines (`span.mp-prog > small`), every table cell and header in the gallery and field (`tr > td`, `tr > th`, `span.bd`: about 400 text runs on 4 routes), chips, sources (`p.src`), the map legend, segmented controls in Settings (`div.seg > button`), lab step numbers (`button.lab-step > span.n`), the game toolbar (`div.toolbar > button.tool`), and 11 to 12 px labels in the inspection diagram (`div.c3-label.rmu > b`, `small`).
- **Game targets far below 44 px**: switch indicators `g.rmu.v3 > g.ind.closed` 20 × 20 px (56 per screen), breakers `g.cb-g` 23 × 23, cables `g.cable-g` 20 px wide, ring tabs `div.ring-tabs > button` 40 px high (`mobile-worst-game.jpg`).
- **Other small targets**: language toggle on the gallery and field (`details.rmu-other-lang > summary` 33 × 32), the cut slider (`label.rmu-cut > input`, 32 px high), Settings switches (`input.switch` 50 × 30), the inspection SCADA/RTU toggle (40 px high), the lab "next step" ghost button (36 px), the breadcrumb's short items (25 px wide), the grading checkbox (22 px).
- **The first action is far down**: the lab idmt primary button at y = 1164 px on a 740 px screen (`mobile-worst-pages.jpg`), the field's first operation at about 1000 px, the gallery's 3D at 670 to 1000 px; page heights reach 3500 to 3800 px (catalogue, inspection).
- **Headers take a third of the first screen**: tab bar (53 px) + breadcrumb + a title of 2 to 3 lines at 28 to 36 px (labs, gallery, field, design review) put the first content at about 260 to 300 px.
- **Navigation is at the top only and scrolls away**: on a long page the way back is 3000 px up.
- **3D on touch**: stage 328 × 246 px, 14 pins, canvas traps scroll (`touch-action: none`), no visible zoom or reset control on the stage (keyboard only), the parts list repeats the pins under the stage as a 14-button column.
- **Images**: the home map art is capped at `62svh` and reads well; screenshots and figures in labs are capped at 560 px and fine; the 3D canvas is the only "image" that is too small.

### Rules for the rework (apply to every page)
1. **Sizes**: smallest text 14 px on phones (`--fs-1: .875rem` under 600 px), body 16 px, table text 14 px with tables turned into stacked cards under 480 px; every target ≥ 44 × 44 px, game SVG targets get an invisible 44 px hit circle around each indicator.
2. **One primary action per screen in the thumb zone**: a sticky bottom action bar on labs, field and quizzes («التالي», «تحقّق», «نفّذ الخطوة»), 56 px high, above the bottom tabs and the safe area.
3. **Bottom tab bar on phones** (§C), top bar on desktop; the breadcrumb becomes a single back button on phones.
4. **Compact headers on phones**: title 24 to 26 px, intro clipped to 2 lines with «المزيد», safety cards folded to one line with an icon (opened on tap), so the content starts above 200 px.
5. **Full-bleed 3D**: the stage first, edge to edge, 1:1 on phones; `touch-action: pan-y` until a "rotate" tap; pinch to zoom; on-stage ± and reset buttons (44 px); 5 pins by default with «كل الأجزاء»; part card in a bottom sheet; the parts list folded under the stage.
6. **Spacing**: 16 px side gutter, 12 px between stacked buttons, one column for choices (already the rule).
7. **Verify**: extend `tests/e2e/layout.spec.ts` with the audit's checks (min font 14 px, min target 44 px including SVG hit areas, first primary action above the fold on lab, field and gallery pages) at 360 and 390 px in both languages.

Worst-case screenshots: `mobile-worst-pages.jpg` (home, gallery RMU, lab idmt, field: full pages at 360 px), `mobile-worst-game.jpg`, `mobile-worst-inspect.jpg`.

---

## Implementation order (one pass)
1. Tokens and section CSS from this branch (`src/sections.css`, `sectionOf`), light as the default theme following the device, token-based colours for the map art and the SCADA view.
2. Mobile rules 1 to 7, with the layout tests.
3. The path: data file, home «المسار», «استكشف» tab, bottom bar, `gs.path.seen`.
4. 3D items 1 to 3 (mobile stage, operation sequences, museum stage and tours), then 4 and 5.

## Files

Prototype code: `src/sections.css`, `src/app.tsx` (`sectionOf`, `data-look`), `src/main.tsx` (import).

Images in `research/proposal-img/` (JPEG, phone shots at 390 × 844 and desktop at 1440 × 900, both rendered at deviceScaleFactor 2 and reduced for size; Arabic):
- `overview-{before,vivid,calm}-{light,dark}.jpg`: all ten pages per look (home, control room, game, catalogue, lab / gallery, field, encyclopedia, review, settings).
- `phone-light-<page>.jpg`, `phone-dark-<page>.jpg`: before | A vivid | B calm, for each page: home, control, game, catalogue, lab, gallery, field, codex, recall, settings.
- `desk-light-<page>.jpg` (home, control, lab, gallery, field, codex, recall) and `desk-dark-<page>.jpg` (lab, gallery, control, codex): before | A vivid.
- `still-substation-before-after.jpg`, `still-rmu-light-dark.jpg`: 3D stills (§B).
- `path-home-before-after.jpg`, `path-home-full.jpg`: guided path mockups (§C).
- `mobile-worst-pages.jpg`, `mobile-worst-game.jpg`, `mobile-worst-inspect.jpg`: mobile audit (§D).
