# INDEX: the catalogue

One row per file or file pattern, grouped by area. Scheme and rules: `AGENTS.md`. Every add, move or delete of a file
updates this table in the same commit; `tests/unit/catalogue.test.ts` checks both directions.

Pattern rows: `<id>` stands for each lab id below (every lab must have the file); any other `<name>` or `*` matches
any text inside one path segment. Rows ending in `/` are folders.

Lab ids (`src/lab/registry.ts`): idmt, sc, 3ph, power, tx, rel, load, cable, pv, earth, tprot, ilock

| area | path | what it is |
|---|---|---|
| root | `AGENTS.md` | Organisation scheme: folders, naming, where things live, the maintenance rule |
| root | `INDEX.md` | This catalogue |
| root | `CLAUDE.md` | Session notes: pointer to AGENTS.md and INDEX.md, the site move |
| root | `README.md` | Public description with screenshots |
| root | `PLAN.md` | The platform plan (labs + game + one engine), section numbers cited as PLAN §n |
| root | `LICENSE` | MIT licence |
| root | `package.json` | Scripts (dev, build, test, e2e, lint) and dependencies |
| root | `package-lock.json` | Locked dependency tree |
| root | `tsconfig.json` | TypeScript settings for `src` and `tests` |
| root | `vite.config.ts` | Vite build (plugins from scripts/vite) and the Vitest config |
| root | `playwright.config.ts` | Playwright: tests/e2e against `vite preview` |
| root | `eslint.config.js` | Lint rules, including the engine Math ban and lab import rules |
| root | `capacitor.config.json` | Capacitor (Android app) settings |
| root | `index.html` | Page shell with the preload scripts |
| src | `src/main.tsx` | Entry: fonts, language strings, mounts the app |
| src | `src/app.tsx` | Hash router: every `#/…` route and its lazy chunk |
| src | `src/native.ts` | Android layer (status bar, back button, insets); no-op on the web |
| src | `src/sw-register.ts` | Registers the offline service worker on the website only |
| src | `src/*.css` | Global CSS: styles.css (visual system, tokens), mobile.css (phone rules), phone.css (phone tokens, M3 chrome, D-098), native.css (Android app only), sections.css (identity per section, D-095) |
| src | `src/audio/synth.ts` | Synthesised trip chime |
| src | `src/workshop/bigpicture.ts` | RMU workshop chapter 1 content, with source ids |
| src | `src/world/rtu.ts` | RTU / SCADA points of one RMU |
| src | `src/assets/fonts/` | Self-hosted fonts (Readex Pro, Arabic text subset), OFL |
| engine | `src/engine/model.ts` | Network model shared by every mode (SI units) |
| engine | `src/engine/sim.ts` | Event-driven simulation (integer ms) |
| engine | `src/engine/topology.ts` | Switch states → electrical nodes |
| engine | `src/engine/powerflow.ts` | Balanced power flow (FIDELITY F1) |
| engine | `src/engine/shortcircuit.ts` | Short-circuit calculation (F2); `sc` lab |
| engine | `src/engine/protection.ts` | Overcurrent protection (F3) |
| engine | `src/engine/coordination.ts` | Coordination helpers for the labs (`idmt`) |
| engine | `src/engine/fuse.ts` | Fuse models |
| engine | `src/engine/grading.ts` | Grading mode: incomer → feeder → tee-off → transformer |
| engine | `src/engine/evidence.ts` | FPI evidence logic on an open ring (game fault finding) |
| engine | `src/engine/reliability.ts` | Reliability indices and FLISR; `rel` lab |
| engine | `src/engine/thermal.ts` | Transformer thermal model (IEC 60076-7) |
| engine | `src/engine/loading.ts` | Transformer loading in heat and EV charging; `load` lab |
| engine | `src/engine/perunit.ts` | Per-unit system |
| engine | `src/engine/threephase.ts` | Three-phase phasor relations; `3ph` lab |
| engine | `src/engine/power.ts` | AC power and power factor; `power` lab |
| engine | `src/engine/transformer.ts` | Distribution transformer; `tx` lab |
| engine | `src/engine/cable.ts` | MV cable checks; `cable` lab |
| engine | `src/engine/pv.ts` | Rooftop PV on an LV feeder; `pv` lab |
| engine | `src/engine/earth.ts` | Earthing and potentials; `earth` lab |
| engine | `src/engine/tprot.ts` | Transformer protection built up; `tprot` lab |
| engine | `src/engine/interlock.ts` | Interlocking and blocking timing; `ilock` lab |
| engine | `src/engine/switchgear.ts` | Generic SF6 RMU and its mechanical interlocks |
| engine | `src/engine/switching.ts` | Guided field procedures «الميدان» |
| engine | `src/engine/bot.ts` | Reference strategy ("par") and oracle |
| engine | `src/engine/rng.ts` | Seeded PRNG (sfc32) |
| engine | `src/engine/version.ts` | Engine + data version carried by seeds and replays |
| engine | `src/engine/scenario/district.ts` | Procedural district: open rings between two grid stations |
| engine | `src/engine/math/*.ts` | Exact maths: complex.ts (complex numbers), linalg.ts (complex LU), dmath.ts (deterministic sin/cos/atan2) |
| data | `src/data/constants.ts` | Canonical values for the labs, with source ids and status |
| data | `src/data/params.ts` | Parameter tables of the 13.8 kV network |
| data | `src/data/cables.ts` | MV cable table data (`cable` lab) |
| data | `src/data/substation.ts` | Source chips of the package-substation exhibit |
| i18n | `src/i18n/i18n.ts` | Language, digits, `store` (localStorage wrapper), lazy dictionaries |
| i18n | `src/i18n/*.ts` | Main dictionaries ar.ts and en.ts (entry strings only) |
| lab | `src/lab/registry.ts` | Lab ids, ready flags, lazy loads, learner order per start mode |
| lab | `src/lab/Catalogue.tsx` | Lab route (`#/lab/<id>`) and the stored start mode |
| lab | `src/lab/CataloguePage.tsx` | Catalogue page with one line per lab |
| lab | `src/lab/ModePicker.tsx` | «من أين تبدأ؟» start-mode question |
| lab | `src/lab/<id>/*Lab.tsx` | The lab page (e.g. `ScLab.tsx`, `ThreePhLab.tsx`) |
| lab | `src/lab/<id>/strings.ts` | The lab's text, both languages, and its items |
| lab | `src/lab/<id>/teach.ts` | Template data: symbols, step formulas, worked examples, notes |
| lab | `src/lab/<id>/<id>.texmap` | The lab's formulas in TeX, MathML at build |
| lab | `src/lab/*/model.ts` | Lab-side numbers (10 labs; not `tprot`, `ilock`) |
| lab | `src/lab/*/items.ts` | Seeded «تحقّق» items kept apart for validation dumps (earth, ilock, pv, tprot) |
| lab | `src/lab/idmt/live.texmap` | IDMT formulas with live number slots |
| lab | `src/lab/ilock/ilock.css` | Styles of the interlocking lab |
| lab | `src/lab/sc/path.ts` | Fault-current path data per screen (D-102) |
| lab | `src/lab/sc/FaultPath.tsx` | Fault-current path drawing «مسار تيار العطل» (D-102) |
| lab kit | `src/lab/kit/Shell.tsx` | Lab frame: «جرّب» → «افهم» → «تحقّق» |
| lab kit | `src/lab/kit/template.tsx` | Lab template (teaching rules 1-12): symbol table, step formula, example, case card |
| lab kit | `src/lab/kit/templateText.ts` | The one wording of the template |
| lab kit | `src/lab/kit/teach.tsx` | Source chips, quiz with wrong-answer map, numeric challenge, faded example |
| lab kit | `src/lab/kit/ButSoChain.tsx` | The "but… so…" chain (docs/METHOD-but-so.md) |
| lab kit | `src/lab/kit/OpeningChain.tsx` | Opening chain screen of a released lab |
| lab kit | `src/lab/kit/Formula.tsx` | Build-time MathML formula, LTR island |
| lab kit | `src/lab/kit/LogLog.tsx` | Log-log time-current plot |
| lab kit | `src/lab/kit/LinPlot.tsx` | Linear-axis plot |
| lab kit | `src/lab/kit/Phasors.tsx` | Phasor diagram |
| lab kit | `src/lab/kit/controls.tsx` | Sliders and inputs with units, 44 px targets |
| lab kit | `src/lab/kit/FromShift.tsx` | «من مناوبتك»: numbers of the player's own shift |
| lab kit | `src/lab/kit/locked.tsx` | Parts that wait for a «جرّب» screen |
| lab kit | `src/lab/kit/bidi.tsx` | LTR isolation of Latin and number runs in Arabic |
| lab kit | `src/lab/kit/format.ts` | Quantity formatting (Western digits, Latin units) |
| lab kit | `src/lab/kit/evidence.ts` | Skill evidence `gs.skills.<id>`, once-per-item rule |
| lab kit | `src/lab/kit/grid.ts` | «شبكتك»: the game's source and cable for the labs |
| lab kit | `src/lab/kit/size.ts` | Plot box width in CSS px |
| lab kit | `src/lab/kit/*texmap*` | texmap.d.ts (type of a `*.texmap` import), sample.texmap |
| lab kit | `src/lab/kit/*.css` | Kit styles (template, but-so chain) |
| 3D | `src/three/stage.ts` | Scene shell of the 3D kit |
| 3D | `src/three/controls.ts` | Camera rig (orbit / map controls) |
| 3D | `src/three/overlay.ts` | HTML label overlay |
| 3D | `src/three/tiers.ts` | GPU quality tiers, `gs.q3d` override |
| 3D | `src/three/gpu.ts` | Renderer facts without three.js (entry-safe) |
| 3D | `src/three/diag.ts` | 3D self-check report and fallback level (`gs.diag3d`, `gs.q3dFallback`; D-108), entry-safe, shown in Settings |
| 3D | `src/three/anim.ts` | Photosensitive-safe time effects |
| 3D | `src/three/declutter.ts` | Hotspot declutter rule (pure) |
| 3D | `src/three/spots.ts` | Numbered part pins shared by the exhibits |
| 3D | `src/three/museum.ts` | Museum lighting of the gallery |
| 3D | `src/three/strings.ts` | Strings of the lazy 3D chunk |
| 3D | `src/three/textures.ts` | Procedural textures |
| 3D | `src/three/city.ts` | Night city view of the district |
| 3D | `src/three/world.ts` | Streets and buildings of the neighbourhood |
| 3D | `src/three/equipment.ts` | Equipment and vehicles built in code |
| 3D | `src/three/kit.ts` | Shared city building blocks |
| 3D | `src/three/sky.ts` | Night sky dome shader |
| 3D | `src/three/<exhibit>/model.ts` | Geometry facts of an exhibit, pure data (tx, cable, sub) |
| 3D | `src/three/<exhibit>/*Scene.ts` | Exhibit scene (txScene, cableScene, subScene) |
| 3D | `src/three/rmu/scene.ts` | RMU exhibit scene, driven by the switchgear engine |
| 3D | `src/three/rmu/parts.ts` | Procedural RMU parts (also used by the substation) |
| 3D | `src/three/rmu/pose.ts` | Engine state → what the RMU shows (pure) |
| 3D | `src/three/rmu/rig.ts` | RMU motion (levers, shutters) |
| 3D | `src/three/rmu/explode.ts` | Exploded-view groups of the RMU (D-102) |
| gallery | `src/rmu/route.tsx` | Gallery and field routes |
| gallery | `src/rmu/RmuPage.tsx` | «المعرض» RMU explorer and «الميدان» field procedures |
| gallery | `src/rmu/TxPage.tsx` | Transformer exhibit `#/gallery/tx` |
| gallery | `src/rmu/CablePage.tsx` | MV cable exhibit `#/gallery/cable` |
| gallery | `src/rmu/SubPage.tsx` | Package substation exhibit `#/gallery/substation` |
| gallery | `src/rmu/*3D.tsx` | Stage3D.tsx (the 3D stage of every exhibit page), Tap3D.tsx (start on tap for weak GPUs) |
| gallery | `src/rmu/SeqPanel.tsx` | Switching sequence step by step |
| gallery | `src/rmu/sequence.ts` | Switching sequence data (engine-driven) |
| gallery | `src/rmu/tour*.ts` | Guided tours: tour.ts (mechanics), tours.ts (the four exhibits' stops) |
| gallery | `src/rmu/paint.ts` | Start a scene once the page is shown |
| gallery | `src/rmu/places.ts` | Gallery flags and links for the map |
| gallery | `src/rmu/*Strings.ts` | Text of each exhibit page (tx, cable, sub) |
| ui | `src/ui/Game.tsx` | Game screen |
| ui | `src/ui/GameRoute.tsx` | Game routes in their own chunk |
| ui | `src/ui/session.ts` | Game session: scoring, stars, stored bests |
| ui | `src/ui/daily.ts` | Modes, training set-ups, daily seed and condition |
| ui | `src/ui/NetworkView.tsx` | Network drawing of the game |
| ui | `src/ui/Scada.tsx` | SCADA alarm and RTU point screen |
| ui | `src/ui/Grading.tsx` | Grading mode screen |
| ui | `src/ui/gradingRules.ts` | Grading rules as a table |
| ui | `src/ui/Results.tsx` | Results screen «لماذا؟» links |
| ui | `src/ui/whyLinks.tsx` | Strings of the «لماذا؟» links |
| ui | `src/ui/Demo.tsx` | Narrated incident replay |
| ui | `src/ui/ThreeView.tsx` | 3D city view in the game |
| ui | `src/ui/tutorial.ts` | Lesson 1 tutorial |
| ui | `src/ui/hints.ts` | Goal line and tiered hints |
| ui | `src/ui/spotlight.ts` | Spotlight highlight |
| ui | `src/ui/NavBar.tsx` | App bar and navigation bar |
| ui | `src/ui/PageHead.tsx` | Page header |
| ui | `src/ui/Pages.tsx` | Control room page and shared page parts |
| ui | `src/ui/TextPages.tsx` | Text pages: model notes, glossary, about |
| ui | `src/ui/Settings.tsx` | Settings page |
| ui | `src/ui/glossary.ts` | Glossary data `#/glossary` |
| ui | `src/ui/notes.ts` | Model notes, simplification ids `S-Fx-nn` |
| ui | `src/ui/motion.ts` | Motion setting `gs.motion` |
| ui | `src/ui/history.ts` | In-app back versus up |
| ui | `src/ui/sheetDrag.ts` | Drag a bottom sheet down to close it (D-104) |
| ui | `src/ui/colour.ts` | Status bar and theme-color helpers |
| ui | `src/ui/icons.tsx` | Icon set |
| ui | `src/ui/seam.ts` | Bot runs for the test seam |
| areas | `src/*/strings.ts` | Lazy strings of an area (map, path, review, rmu, three, journey) |
| areas | `src/*/live.ts` | An area's context from device storage (path, review, ui) |
| areas | `src/*/route.tsx` | An area's lazy route (review, rmu, why) |
| areas | `src/*/*.css` | An area's styles (map, path, review, rmu, journey) |
| path | `src/path/PathHome.tsx` | Home «المسار» |
| path | `src/path/path.ts` | The learning path: units and stations |
| path | `src/path/titles.ts` | A station's visible name |
| journey | `src/journey/JourneyPage.tsx` | The 3D lesson player `#/journey/<id>` (D-106): play, pause, back, next, checks, text list |
| journey | `src/journey/journeyScene.ts` | The 3D world of the journeys: plant to houses on a bright day (D-107), flights, highlights, flows, labels, shadows by tier (lazy, three.js) |
| journey | `src/journey/props.ts` | Unit 1's demonstration models and the wave board (its Dyn11 clock, D-108): water analogy, generator, transformer windings, test cables (D-107; three.js, part of the scene chunk) |
| journey | `src/journey/closeup.ts` | Unit 2's close-up models on their pad: the package substation opened, the gallery's RMU baked, the transformer and the MV cable from the gallery's facts, a fuse; cut, pulled apart and lit in the shader (D-108; three.js, part of the scene chunk) |
| journey | `src/journey/palette.ts` | One accent colour per voltage level, for the in-scene labels and the flows (D-107; pure data) |
| journey | `src/journey/layout.ts` | Where each part stands, camera views, flow, label, prop and board ids, Unit 2's set and how its models stand (`Look`) (pure data) |
| journey | `src/journey/lesson.ts` | Types of a 3D lesson (steps, checks, a lesson's own labels, props, board) and the autoplay time of a step |
| journey | `src/journey/lessons.ts` | The 3D lessons by id |
| journey | `src/journey/u0.ts` | Unit 0 «رحلة الكهرباء»: the journey of electricity, 17 steps |
| journey | `src/journey/u1.ts` | Unit 1's four 3D lessons (D-107): voltage, current and power; AC and 60 Hz; three phases; why the voltage is raised and lowered (13 steps each) |
| journey | `src/journey/u2.ts` | Unit 2's four 3D lessons (D-108): the package substation; the RMU from the inside; the transformer from the inside; the MV cable (13 or 14 steps each) |
| journey | `src/journey/concepts.ts` | The concept map: concepts, prerequisites, units, what each station teaches and uses |
| journey | `src/journey/progress.ts` | Progress `gs.journey.<id>`, the lessons' titles and step counts for the path |
| map | `src/map/MapPage.tsx` | «استكشف» map page `#/explore` |
| map | `src/map/Art.tsx` | Illustrated district (SVG) |
| map | `src/map/artTokens.ts` | Colour tokens of the illustration |
| map | `src/map/places.ts` | Map places; `LAB_SKILLS` per lab |
| map | `src/map/next.ts` | Suggested next step |
| review | `src/review/ReviewPage.tsx` | Spaced review page `#/recall` |
| review | `src/review/bank.ts` | Seeded generators per lab and skill |
| review | `src/review/items.ts` | Turns a generator into a review item |
| review | `src/review/schedule.ts` | Spacing and skip-test logic (pure) |
| why | `src/why/payload.ts` | «لماذا؟» payloads and cases (data only) |
| why | `src/why/replay.ts` | Rebuilds a trip case by replaying the game |
| why | `src/why/resume.ts` | Rebuilds a shift from its payload |
| why | `src/why/park.ts` | The shift a «لماذا؟» link left |
| why | `src/why/target.ts` | Which lab and screen explains each kind |
| career | `src/career/Hub.tsx` | Control room work-order inbox `#/control` |
| career | `src/career/Codex.tsx` | Codex page `#/codex` |
| career | `src/career/codex.ts` | Codex cards with sources |
| career | `src/career/Inspect.tsx` | RMU inspection job |
| career | `src/career/Review.tsx` | SLD design-review job |
| career | `src/career/Sld.tsx` | Single-line diagram renderer |
| career | `src/career/sldCases.ts` | SLD review cases |
| career | `src/career/store.ts` | Career profile |
| career | `src/career/transfer.ts` | Progress transfer code (all `gs.` keys) |
| career | `src/career/merge.ts` | Merge two sets of `gs.` keys |
| tests | `tests/setup-i18n.ts` | Vitest setup: dictionaries |
| tests | `tests/unit/*.test.ts` | Unit tests, one per feature or module |
| tests | `tests/unit/<id>-lab.test.ts` | Unit tests of each lab |
| tests | `tests/unit/catalogue.test.ts` | This catalogue against the tree (D-103) |
| tests | `tests/unit/__snapshots__/` | Vitest snapshots |
| tests | `tests/e2e/*.spec.ts` | Playwright specs, one per feature |
| tests | `tests/e2e/*-lab.spec.ts` | Lab e2e specs (idmt: `idmt-chain.spec.ts`) |
| tests | `tests/golden/*.test.ts` | Engine against published references |
| tests | `tests/golden/*.ts` | fetch.ts downloads reference data; helpers.ts |
| tests | `tests/property/*.test.ts` | Property tests (physics, night shift) |
| tests | `tests/baseline/baseline.test.ts` | Pinned game baseline of seeded runs |
| tests | `tests/baseline/baseline.json` | The pinned baseline values |
| scripts | `scripts/gates.mjs` | The automated release gates and budgets |
| scripts | `scripts/deploy-site.sh` | Publish the build to the site repository |
| scripts | `scripts/build-apk.sh` | Build the signed Android APK |
| scripts | `scripts/build_docs.mjs` | Render linked documents into public/docs |
| scripts | `scripts/check-imports.mjs` | Engine import boundary check |
| scripts | `scripts/check_sources.mjs` | Source ids, simplification ids, employer-data check |
| scripts | `scripts/dashes.mjs` | Teaching rule 12: no en or em dash in user text |
| scripts | `scripts/merge_sources.py` | Merge research/sources into research/SOURCES.md |
| scripts | `scripts/fonts/subset-arabic.py` | Arabic text font subset |
| scripts | `scripts/vite/mathml.mjs` | `*.texmap` → MathML at build |
| scripts | `scripts/vite/texsteps.mjs` | Step-by-step formulas from `\st{n}{…}` |
| scripts | `scripts/vite/sw.mjs` | Emits the offline service worker |
| scripts | `scripts/vite/*Preload.mjs` | Preload of the display font and of one language's strings |
| docs | `docs/STATUS.md` | Read first: current phase, done, open |
| docs | `docs/DECISIONS.md` | Decision log `D-NNN` |
| docs | `docs/NEEDS-AHMAD.md` | Questions and tasks waiting for the owner |
| docs | `docs/RELEASE-CHECKLIST.md` | Manual release gates, Lighthouse results |
| docs | `docs/ROADMAP.md` | Roadmap in priority order |
| docs | `docs/LIMITS.md` | What is simplified, unverified or left out |
| docs | `docs/VALIDATION.md` | Engine results against published references |
| docs | `docs/TEACHING-RULES.md` | How every page teaches (12 rules, D-097) |
| docs | `docs/METHOD-but-so.md` | The "but… so…" chain method |
| docs | `docs/CONCEPT-MAP.md` | The concept map: units 0-5, concepts and prerequisites, where each station, lab and exhibit sits (D-106) |
| docs | `docs/terms.md` | Arabic term decisions `T01…` |
| docs | `docs/site-move.md` | The move to the owner's site; how to publish |
| docs | `docs/LICENSES-DEPENDENCIES.md` | Dependency licences |
| docs | `docs/labs/<id>.md` | Lab spec: skills, items, worked examples, formulas |
| docs | `docs/design/*.md` | GDD.md (game design), ARCHITECTURE.md, FIDELITY.md (simplification ids S-Fx-nn), REVIEW-phase3.md |
| docs | `docs/org/README.md` | Departments as gates |
| docs | `docs/org/*.md` | One charter per department |
| docs | `docs/qc/REVIEW-*.md` | Release QC reviews |
| docs | `docs/media/` | README screenshots and gameplay media |
| research | `research/<nn>-<topic>.md` | Numbered research notes |
| research | `research/REVIEW-<topic>-r<n>.md` | Independent review, round n |
| research | `research/AUDIT-*.md` | Audits (state of the app, teaching rules) |
| research | `research/*.md` | Top-level research: REPORT, SYNTHESIS, EXPANSION, X1-X3 expansion directions, plus the reviews and audits below |
| research | `research/SOURCES.md` | Merged bibliography (generated) |
| research | `research/sources/<nn>-<topic>.md` | Bibliography per topic, stable source ids |
| research | `research/*-img/` | Screenshots of a review or proposal |
| validation | `validation/run_all.sh` | Python cross-check of the engine (a gate) |
| validation | `validation/check_<topic>.py` | Cross-check of one topic |
| validation | `validation/dump_<topic>.ts` | TypeScript engine dump read by the checks |
| validation | `validation/research-calcs/` | One-off research calculations |
| public | `public/assets3d/` | 3D textures and their licences |
| public | `public/voice/ar/` | Arabic lesson voice clips |
| public | `public/icon.svg` | App icon |
| android | `android/app/src/main/java/com/ahmadnayfeh/tayyar/MainActivity.java` | Android activity (edge to edge, insets) |
| android | `android/app/src/main/AndroidManifest.xml` | Android manifest |
| branding | `branding/` | Icon SVGs; `render.cjs` and `splash.cjs` render icons and splash screens |
| video | `video/silent/` | Current silent explainer pipeline |
| video | `video/legacy/` | Old narrated video pipeline |
| site | `pages-redirect/index.html` | Forwarding page of this repository's Pages address |
| ci | `.github/workflows/ci.yml` | CI: typecheck, lint, sources, tests, build, e2e |
| ci | `.github/workflows/pages.yml` | Deploys the forwarding page |
