# PLAN — Tayyar (تيّار) as one platform: «غرفة التحكم» + «المختبر»

Status: **revision 2.1 (2026-12-04), converged**. Draft 1 was written after research rounds 1–3 (research/REPORT.md,
research/AUDIT.md, research/18–28). It then had two independent critical reviews:
- research/REVIEW-plan-engineer.md (20 findings, 5 blockers);
- research/REVIEW-plan-teacher.md (20 findings, 4 critical).

Every Critical and Important finding is applied below. §10 shows where each one went. Decisions are logged in
docs/DECISIONS.md, D-032 to D-037.

---

## 1. Goal in one paragraph

Tayyar becomes one Arabic-first, offline, free app with two sides:
- people **understand** power engineering in interactive labs;
- they **operate** it in the existing 13.8 kV control-room game.

Both sides call the **same physics engine**. A number in the game is therefore the same number in the lab, or the lab says
on screen why it differs (a labelled game simplification). The two sides link both ways:
- The game answers «لماذا؟» at the player's real failures, inline first, using the player's own case.
- Labs open on the player's own district («شبكتك»).
- Every lab ships with its links back to the game.

One local progress model records skills (understanding) and game feats (operation).

## 2. Identity and structure (D-032)

- **One brand: «تيّار · Tayyar».** It is one building with two rooms, as D-027 requires ("one game"):
  - **«غرفة التحكم»** (operate: today's home and game);
  - **«المختبر»** (understand: the labs).

  Verbs (جرّب، افهم، تحقّق، لماذا؟) go on buttons, not on section names.
- **Tabs:** غرفة التحكم · المختبر · الموسوعة · الإعدادات (bottom on phone, top on desktop).
- **Nothing is locked.** The platform round removes the existing locks:
  - the gates at `Hub.tsx:27` and `:33` get OR-routes;
  - the certificate lock icon (`Hub.tsx:43`) becomes an empty circle;
  - codex cards get «اعرض على أي حال» (`Codex.tsx:38`).
- **Start mode:**
  - New users see a dismissible card «من أين تبدأ؟» (not a modal) with three choices: طالب · جديد في التوزيع · مهندس.
  - For existing players the mode is inferred, and they are asked once only if it cannot be inferred. All lessons done, or any certificate, gives «مهندس».
  - The mode changes only the next-step card and the recommended order.
- **Learner order differs from build order.** The recommended order per mode is used by the catalogue and the next-step card:
  - طالب: `power` (with its AC/phasor opening screen) → `3ph` → `tx` → `sc` → `idmt`;
  - جديد في التوزيع: `sc` → `idmt` → `tx` → `3ph` → `power`;
  - مهندس: «لماذا؟» and the test-out checkrides; the order is only a suggestion.
- **Existing players get a bridge.** After the update they see one next-step card «جديد: المختبر» in the hero slot. It opens the lab that explains *their last shift*.

## 3. Scope of this build

### 3.1 The core five labs: build order, type, and what the learner must be able to do

Build order (D-036):
1. `idmt` is the kit pilot.
2. `sc`.
3. `3ph` (before `tx`, because it teaches √3, Y/Δ and sequence components).
4. `power` (with an AC/phasor opening screen, so the student path covers the exam basics within the core).
5. `tx`.

| # | Lab | Type | Objectives (draft; the lab spec finalises them) | In the main flow | Moved to «للمتقدمين» |
|---|---|---|---|---|---|
| 1 | **IDMT & grading** (`idmt`) | procedure (worked example first) | read t from a curve; compute t from Is, TMS, curve and I; set two relays to a margin at the maximum through-fault; explain why mixed curves can miscoordinate at mid currents | IEC SI/VI/EI; Is, TMS; two-relay grading with a current sweep; the 1.1·Is start and 20·Is cap shown as vendor conventions | LTI, IEEE families and reset, instantaneous stage, fuses (MV back-up illustrative; LV gG gate box only) |
| 2 | **Short circuit** (`sc`) | procedure | I″k from source + cable impedance; why SLG with an NER is ~1 kA; carry a fault through a transformer to LV using per-unit | 3 staged screens: (1) 3PH vs distance on the game feeder; (2) SLG vs 3PH with the NER; (3) through the Dyn11 to LV, per-unit as the tool | κ, ip, Ith (60 Hz), KT, the c-factor toggle with the KT note (KT and c both raise the LV max current), max/min, C-18 labels |
| 3 | **Three-phase** (`3ph`) | concept (predict first) | line vs phase in Y and Δ; neutral current of an unbalanced load; total 3φ power is constant; the ±30° of Y↔Δ | Y/Δ toggle, balanced/unbalanced sliders, neutral current, p_a + p_b + p_c | sequence components (graphical-first), ACB sequence |
| 4 | **Power & PF** (`power`) | concept | RMS, impedance, lead/lag (opening screen); P/Q/S and why Q still loads the cable; size a capacitor bank to SEC 0.95 lagging | waveform + phasor + triangle; capacitor sweep; SEC rule card (Code 2026) | true PF with THD, resonance/detuning, Y vs Δ bank sizing details |
| 5 | **Transformer** (`tx`) | flux part concept; regulation/efficiency procedure | In = S/(√3·U); I_sc from uk; regulation (reference stated); efficiency peak; the Dyn11 clock | SEC 300–1500 kVA presets, game units first; OC/SC test derivation | exact vs approximate regulation, cast-resin vs oil, taps |

Labs 6–10 (`cable`, `pu`, `phasor`, `earth`, `motor`) are built **only after** the core five pass every gate and their links work. Before then:
- `earth` gets one cheap concept card in the codex (neutral ≠ earth, M8);
- `pu` lives inside `sc` screen 3.

**Ship rule:** a lab ships only when all of the following hold. Anything unfinished is listed in §11 and in the owner message, never shipped half-done.
- It passes every §8 gate.
- Its spec is complete.
- Its own links work: «لماذا؟» kind, «في الشبكة», codex idea card, game addition, transfer items.

### 3.2 Lab content spec: the first step of every lab (D-037)

Each lab starts with `docs/labs/<id>.md`, reviewed before any UI code for that lab. It contains:
1. **Objectives**: 3–5 "after this lab you can…", each mapped to a `SkillId`.
2. **Misconceptions**: M/N codes, plus ≥ 5 wrong-answer models (each one a computed wrong answer, or a categorical choice). Each is marked [A]/[B]/[C] by evidence, or [D] as a hypothesis. The seed lists come from REVIEW-plan-teacher #9.
3. **Opening move**:
   - concept lab: a «توقّع» item (choice or number committed before the reveal);
   - procedure lab: a worked example with backward fading.
4. **Worked example on the game district** («شبكتك»): S″k 450 MVA, R/X 0.07, NER 1000 A, 3×300 Al, 500/1000/1500 kVA Dyn11. The first `sc`/`idmt` example is the research/28 §4.2 fixture (3PH at 2 km ≈ 11.4 kA, M capped at 20, ≈ 0.29 s). Each step is computed by the engine; nothing is typed by hand.
5. **Challenges**, each one typed (D-037):
   - (i) predict-then-set: commit a number or choice, then run;
   - (ii) set-by-entry with an attempt count: after 3 failures the worked example is offered; the optimum is shown after success;
   - (iii) open exploration: no pass/fail, no skill evidence.

   Each challenge names the objective it tests.
6. **Quiz templates**:
   - 3 items in the lab and more in `#/practice`;
   - seeded random values in realistic ranges;
   - a wrong-answer map;
   - **the full worked solution after every answer**;
   - ≥ 2 MCQ items per core lab with misconception distractors;
   - an English-stem view (one tap).
7. **«في الشبكة»**: game situations by research/28 §1.1 IDs, with working seeds.
8. **Links**: «لماذا؟» kind(s), codex idea card, game addition (research/28 §1.3), transfer items.
9. **Exam badge**: «مرتبط بـ …» only where research/28 §4.3 allows. Tapping it opens the source sheet (document, version and date, [V]/[S]).
10. **Formulas**: the 1–2 working formulas that end «افهم», plus the «للمتقدمين» list.
11. **«للمدرّس»**: 2–3 discussion questions and preset links. Optional; Minor.
12. **Opening state and prerequisites:**
    - The lab **opens on «شبكتك»** (the game district values) with a «من غرفة التحكم» tag; textbook presets come second.
    - A one-screen «تحتاج هذا» refresher covers any prerequisite from a lab later in the learner's order, without blocking:
      - √3 and line/phase in `tx` and `power`;
      - per-unit in `sc`.
13. **Lab-specific musts from the reviews:**
    - `idmt`:
      - a challenge in which the 20·Is cap changes the answer;
      - IEEE "TD" labelled as the IEEE multiplier, with the note that vendor dials differ;
      - IEC instantaneous reset labelled as an engine and relay-setting choice.
    - `sc`:
      - kA as the main unit;
      - the reason I″k1 > I″k3 at the LV terminals (Z0T = ZT);
      - KT shown as a calculation correction.

**Trace gate:** every challenge and quiz item traces to an objective, and every objective has at least one challenge and one quiz item.

### 3.3 Lab flow: 3 steps (D-037)

1. **«جرّب»**: the sim plus the opening move plus the first challenge. At 390×844 the sim and its controls are visible together, usable with one thumb.
2. **«افهم»**: «الفكرة» (≤ 5 short paragraphs, `<Term>` at first use), the worked example, the 1–2 formulas, then the other challenges.
3. **«تحقّق»**: 3 quiz items.

«للمتقدمين» and «في الشبكة» are bottom sheets, not steps. The time claim is "about 5 minutes per step", not per lab.

### 3.4 Game changes

- **«لماذا؟», inline first.** On the results screen, the debrief and «لماذا؟» are merged into one card:
  - the decisive quantity;
  - a 3-step worked example with the player's numbers;
  - one "which principle?" question (a menu choice);
  - «افتح المختبر» as the secondary button.

  Kinds, in priority order:
  1. `gradingCheck` (a failed margin, with the player's own settings);
  2. `tripAgain` (closing onto the fault: the operating rule from the `h2_*` strings, plus the physics);
  3. `overload` (once `cable` exists).

  `trip` is an optional «اشرح هذا الفصل», because every shift starts with that trip and it is not the player's failure.
- **Debrief.** It is shown in full only when stars were lost or a «لماذا؟» kind fired. Otherwise it is one line, «القرار الأهم».
- **Bug fixes:**
  - grading completion is never recorded (`Grading.tsx:34`);
  - lesson stars are overwritten instead of best-of (`session.ts:121`);
  - `Results.tsx:21` labels the breaker current as "fault current";
  - inline glossary digits and «ك.ف» (`Pages.tsx:117-133`).

  None of these touches physics or the hash.
- **Conventions applied to the game's strings too** (D-034). Across all of `ar.ts`:
  - kV, A, s and ms in readouts, and the tagline with kV;
  - the digits toggle applies to prose ordinals only, so quantities are always Western (`i18n.ts:38`);
  - standard acronyms (RMU, IDMT, TMS, CT, NER, FPI, SCADA) are allowed in Arabic text.
- **Game physics is frozen for this whole build** (D-033). The known simplifications are labelled in the labs, not changed. They are collected for one future planned `ENGINE_VERSION` bump with versioned builds (§11):
  - the rating check against the minimum-case current;
  - the grading fake-cable transformer;
  - `ampacity40C`.

### 3.5 Out of scope

- Power-flow and network studies, transients and dynamics.
- Accounts, servers, ads, AI, paid APIs, telemetry.
- Claims of proven operator benefit.
- Presenting the app as official exam prep, or SCE/Qiyas/ETEC/NCEES branding.
- Copying any course, textbook, simulation or exam question.
- The «للاختبار» filter carries the line «ليس إعدادًا رسميًا للاختبار؛ يغطي الفهم لا شكل الأسئلة كله».

## 4. Shared engine design (D-033)

**Principles**
- Pure, deterministic TypeScript in `src/engine/`.
- **Every new behaviour is opt-in, and its default reproduces today's behaviour bit-for-bit.** The game's existing call (`sim.ts:254`: `cFactor 1.0, maxCase false, zfOhm`) must give pinned results.
- **Step 0 of the engine round, before any engine edit: commit a pinned baseline** (`tests/baseline/`):
  - `sim.hash()` and CML for 40 seeds × 3 difficulties under the bot;
  - daily seeds for a fixed date list;
  - the 3 training lessons;
  - `generateGrading` + `referenceGrading` for 60 seeds;
  - SC currents, FPI flags, relay currents and trip times at fixed district faults;
  - Z1/Z0 of a generated district.

  The "No regressions" gate compares against these stored values. Today's tests compare two runs of the same build and cannot see drift.
- **Import direction** (ESLint):
  - `src/lab/**` may not import `sim`, `bot`, `evidence` or `scenario/*`;
  - grading's network builder and evaluator move to a shared `engine/grading-core.ts`;
  - `Math.pow/exp/log/sin/cos/atan2` are banned in modules reachable from `sim.ts`.

**Module work**

| Module | Work |
|---|---|
| `math/*` | add display-only `atan2`/`hypot`/polar helpers (outside the hashed path, enforced by the lint rule) |
| `shortcircuit.ts` | **Opt-in transformer support**: `ScOptions.includeTransformers` (default false, so the node set, order and LU stay byte-identical). With it on, the Y matrices are built **in per-unit** (S_base, V_base per voltage zone), the transformer is Z1 = Z2 series and Z0 is LV-side only for Dyn. **Dyn11 sequence shifts**: +30° positive, −30° negative, applied when MV-side branch currents are reconstructed, which exposes the MV-side phase currents for LV faults. New fields, each defaulting to today's behaviour: `Source.skMinMVA` (default = `skMVA`); `cQ` for the feeder Z_Q, separate from the fault-side `c` that builds E and KT (default: both = `cFactor`); `applyKT` (default false); `thetaEndC` (default: none, so the current `rOp` is used); `kappaMethod` (`'radial'` default, or `'C'`); `ithFreqHz` (60). `ip` is reported per fault type (ip1 = κ·√2·I″k1), and the old `ipA` is kept as "3PH basis". **Resistance:** today `maxCase` selects `r20` or `rOp` (`shortcircuit.ts:155`); that stays the default, and `thetaEndC` overrides it only when given. **Rated LV voltage:** 0.4 kV by default, a field on the transformer type (research/29 B-01, [S]). **Z0 and KT:** Z0T = ZT on the LV side with the LV neutral solidly earthed, and Dyn blocks Z0 to the MV side (research/27 SC.Z0T). KT = 0.95·cmax/(1 + 0.6·xT) applies to Z1, Z2 and Z0T, never to 3·ZN, and in the maximum case only (research/27 SC.KT). **Result shape:** a new `transformers: Map<id, {hv: BranchFault, lv: BranchFault}>` gives the MV-side and LV-side phase currents and 3I0 in amperes of each side. `z1/z2/z0` are always returned in **ohms at the fault-bus voltage**. Per-unit is internal only. **Tests:** flag off gives bit-identical results (baseline); flag on, an MV fault equals the flag-off result within 1e-9 relative; the LV golden values of research/27 §4.4 hold; the Dyn11 MV-side ratios of §8 hold |
| `protection.ts` | **Grading check with a sweep**: the worst margin on a log sweep from 1.1·max(Is) to the maximum through-fault; reports the worst point. The counter-example (EI 100 A/1.0 under SI 300 A/0.15) is a test vector. **Fuses split**: (a) MV back-up (IEC 60282-1) uses the illustrative K/((I/Imin)²−1) curve, the no-clearing zone below I3 and the 12·In/0.1 s inrush gate, labelled "illustrative generic fuse – not a product curve"; (b) LV gG (IEC 60269) shows the verified gate box and the conventional currents only. If a curve is ever drawn it is a monotone log-log interpolation with a test that it passes every gate for all 20 ratings |
| `powerflow.ts` | expose bus/branch P, Q; shunt capacitor; existing outputs unchanged |
| **new** `perunit.ts` | in the engine round (the SC transformer build and `sc` screen 3 need it) |
| **new** `threephase.ts`, `ac.ts`, `power.ts`, `transformer.ts` | built in **their own lab rounds**, after each lab spec has fixed the objectives (research/20 C1–C4, canonical values research/27) |
| **later** `cable.ts`, `earthing.ts`, `motor.ts` | with labs 6–10 |
| `src/data/constants/*.ts` | research/27 values (id, value, unit, source, status, UI chip); `check_sources.mjs` extended |
| «لماذا؟» payload | **Game kinds** (`tripAgain`, `trip`, later `overload`) carry `{v, kind, mode, seed, difficulty, training?, date?, actions prefix to t}`. These are the same fields `Demo.tsx:82` uses, so the daily condition and the training overrides are rebuilt exactly. **`gradingCheck`** carries `{v, seed, settings}`, matching `#/grading?s=&r=` (`Grading.tsx:35`). Its inline card sits on the grading result panel, not the shift results screen. **Replay path:** a new `src/why/replay.ts`, outside `src/lab`, rebuilds the case. It always uses `ghost: true`, so a replay never writes scores, stars or career. Labs receive only a plain data object (`WhyCase`) and never import the game. A deterministic replay must match the game **exactly**. The ±1 ms + breaker-time tolerance applies only to a lab's own constant-current *recompute* in the worked example. The single-interval worked example is shown only for one-interval trips; otherwise the travel sum is shown. `relayRecords` stays unhashed. `ENGINE_VERSION` moves from `src/ui/session.ts:11` to `src/engine/version.ts`, and `session.ts` re-exports it |

**The game's grading mode** keeps its numbers in this build (D-033 option b):
- the transformer is modelled as an HV-referred fake cable, with no KT;
- the minimum source is 0.5·S″k ("one of two grid transformers").

The lab labels these values "simplified grading model" and shows the `sc` lab value beside them. Moving grading to the transformer SC (option a) is in the planned bump (§11). **The minimum-source definition is always stated on screen**:
- the game uses S″k at c = 1.0, which is realistic;
- grading uses 0.5·S″k;
- the `sc` lab uses an S″k,min field with the definition shown.

## 5. Platform (D-034)

- **Routes:** these are added, and all existing routes stay unchanged:
  - `#/lab`, `#/lab/<id>`, `#/lab/<id>?s=`, `#/lab/<id>?p=&ret=`;
  - `#/lab/<id>/checkride`;
  - `#/why?p=`;
  - `#/practice`.
- **Lab kit** (`src/lab/kit/`):
  - `LabShell`, the 3-step flow with sheets;
  - `Slider` and `NumberField` (native range input, `aria-valuetext` with the unit, ≥ 44 px, LTR when tied to an axis);
  - SVG primitives `Axes`, `LogLog`, `PhasorPlot`, `Wave`, `OneLine`;
  - `Term`, `Formula`, `Challenge` (the 3 types), `Quiz`, `WorkedExample` (fading), `SourceChip`, `ExamBadge`, and a live-region announcer.

  The kit API is frozen after the `idmt` pilot review.
- **Terms first:**
  - `src/content/glossary.ts` holds a **term decision table** (Arabic choice, English, acronym, justification and source). It is written before lab 1 and covers طور/فاز, مرحّل, قصر, معامل القدرة, القيمة النسبية, تيار الضبط, TMS and others.
  - Labs, quizzes, the codex and the game all use it.
  - The owner signs off the term table (owner task).
- **Math:** formulas are TeX in content files, converted to **MathML at build time** by Temml in Node (one prebuild script). The math runtime is 0 KB.
  - Live numbers fill `<mn>` slots at runtime.
  - A Noto Sans Math subset plus Temml's prime font are bundled.
  - The KaTeX `htmlAndMathml` + `nowrap` fallback is used only if the device QA (U5) fails.
- **Offline:**
  - The web build gets a service worker (vite-plugin-pwa, prompt-to-update, scope `/apps/grid-shift/app/`).
  - It is never registered in the Capacitor app.
  - Fonts: woff2 only, Arabic + Latin subsets. The Greek glyphs move to the math font first; the 3D labels and the credit line are updated.
- **Budgets:** these are a §8 gate, measured by `scripts/check-budgets.mjs` from the platform round on:
  - entry ≤ 130 KB gzip (today 119);
  - kit ≤ 25;
  - each lab ≤ 35;
  - math runtime 0.

  Lab strings and the glossary body stay out of the entry chunk. **If the entry budget is exceeded:**
  - first, lazy-load the start-mode card, the bridge card, the migration of rarely present key families, and `workbox-window`;
  - then trim the 54 KiB of unused entry JS that Lighthouse reports;
  - never raise the budget silently. Any change is logged in DECISIONS.
- **Lint for determinism:** ESLint `no-restricted-properties` bans `Math.pow/exp/log/sin/cos/atan2` in an explicit file glob (`src/engine/{sim,bot,evidence,shortcircuit,protection,powerflow,topology,model}.ts`, `src/engine/scenario/**`). `scripts/check-imports.mjs` walks the import graph from `sim.ts` and fails if a file outside that glob is reachable.
- **Progress v2** — *superseded by D-039 (2026-12-04): the game keys stay as they are; new data goes in `gs.lab.*`, `gs.skills.*`, `gs.mode` and `gs.why`; an import merges by key family (`src/career/merge.ts`); `TY1.` remains the only code format. The mastery, review-queue, persist and storage-note rules below still apply; the envelope, dual-write and TY2 items do not.* Original text:
  - Schema: research/28 §4.4 (career, game, skills, labs, why, miss).
  - **Migration is an idempotent merge from the old `gs.*` keys, run at every start.** The merge rule depends on the key family:
    - "better" depends on the family:
      - stars: higher (`gs.training.*`);
      - `gs.best.*` CML: lower;
      - `gs.grading.*` `scoreS`: lower;
    - XP and counters: maximum;
    - sets (`career.done`, certificates, codex seen): union;
    - daily results: keep the first finished result per date and version;
    - settings (`gs.lang`, `gs.digits`, sound and others): the most recently written value wins;
    - lab and skill records: newest `updatedAt` wins.

    Each rule gets a test.
  - The game writes through one writer API that dual-writes the old keys and `gs.p` for one release.
  - **A TY1 import merges, never deletes:** it keeps `gs.p.labs` and `skills`, then re-runs the merge.
  - Exports are `TY2.`; `TY1.` is still read. Old APKs and old web tabs cannot read `TY2.`. Settings therefore offers «رمز للإصدار القديم» (a TY1 export of game progress only) for one release, and the import error for an unknown prefix says «حدّث التطبيق».
  - Mastery for v1 is Familiar → Proficient: 3 correct in a row without hints. A misconception error resets the streak; a slip freezes it.
  - There is one due-review queue: +2/+7/+21/+60 days, interleaved, 5–8 items.
  - **Mastered and the transfer flag are deferred**; the `skills` schema keeps room for them.
  - `navigator.storage.persist()` runs after the first completed lab.
  - The honest note «تقدمك محفوظ على هذا الجهاز فقط» appears next to the transfer code, and the user is invited to install the app.
- **Integration lands in the platform round, not at the end:**
  - the next-step card (research/28 §4.3 rule, by mode);
  - the inbox kinds «تدريب» and «مراجعة»;
  - lab XP into `career.xp`, and a skills strip on the control-room screen;
  - certificate OR-routes;
  - removal of the locks;
  - codex idea/term kinds;
  - the existing-player bridge card.
- **English:** full parity for the UI and quiz stems. The English «الفكرة» is written from the Arabic master and reviewed in the same gate.

## 6. Links (D-035)

- Each lab ships with its own links (§3.1 ship rule); there is no separate link round.
- The trip/grading «لماذا؟» for `idmt` + `sc` is pulled forward and built right after lab 2. This validates the payload early.
- «لماذا؟» inline card → optional lab with the player's case (replay payload) → «ارجع إلى المناوبة» (replay cut before the failure).
- Lab → game: «في الشبكة» situations, and finishing a lab adds a readout or job (research/28 §1.3). A lab never unlocks a door.
- Local counter: the share of results screens where «لماذا؟» was opened. Reviewed after release (owner task).

## 7. Build rounds (owner's rule: each round converges before the next)

Each step is: build → independent reviews (correctness; pedagogy and Arabic; design and QA at 390 px) → fix → re-review. It repeats until no Critical or Important finding remains.

1. **Engine round, limited to what labs 1–2 need.** Steps:
   - the pinned baseline (done: `tests/baseline/`, commit 0ee0095);
   - `engine/version.ts`;
   - `perunit.ts`;
   - opt-in SC transformer with the Dyn11 shifts and the new options;
   - the grading sweep;
   - the fuse split;
   - `grading-core`;
   - the «لماذا؟» replay module and payloads;
   - constants for SC and protection;
   - lint rules and `check-imports`;
   - `validation/*.py` for per-unit and SC (§8 cases), with three-phase added in the `3ph` round.
2. **Platform round.** Steps:
   - tabs and routes, kit, glossary with the term table, build-time MathML;
   - progress v2 with merge migration, TY2 and non-destructive TY1;
   - start mode and bridge card;
   - integration items (§5);
   - game string conventions;
   - bug fixes;
   - SW, budgets, and gates in `deploy-site.sh`.
3. **Lab `idmt` (pilot).** Spec → build → review → kit API freeze.
4. **Lab `sc`, then the «لماذا؟» `gradingCheck`/`tripAgain`/`trip` cards.**
5. **Labs `3ph` → `power` → `tx`.** Each is spec → engine module + validation → build → review.
6. **Polish/release round.** Steps:
   - accessibility, Lighthouse (AR + EN), offline, fonts, APK;
   - docs: README AR/EN, SOURCES, VALIDATION, the simplified/unverified/left-out list;
   - GitHub Release.
7. Labs 6–10, only if the core is complete; otherwise they go in §11.

## 8. Quality gates (release only when all pass)

Gates are of two kinds:
- **[A] Automated.** `scripts/gates.mjs` runs tests, tsc, lint, check-imports, budgets and the Python cross-check. `deploy-site.sh` refuses to publish if it fails. `--hotfix` skips only the Python step, and that skip is logged.
- **[M] Manual.** A signed checklist in `docs/RELEASE-CHECKLIST.md` is completed before a release: Lighthouse, phone screenshots, offline APK, frame time, Arabic/pedagogy review.

Below, each gate is marked [A] or [M].

| Gate | Check |
|---|---|
| Baseline [A] | game outputs equal the pinned baseline (§4 step 0); the game's exact SC call gives pinned results; `includeTransformers` off gives a bit-identical Z1/Z0 |
| Engine validation [A] | unit tests from independently solved worked examples (research/20, 21, 27 §4), tolerances stated |
| Cross-check [A] | `validation/*.py`, ≥ 10 cases each for three-phase, per-unit and SC. SC cases are named: MV 3PH/SLG/LL/DLG with NER (C0 = 0 vs pandapower; own numpy harness with C0); fault at a cable midpoint; LV terminal 3PH/SLG at c 1.05 and 1.10 with KT (research/27 §4.4); minimum case; Dyn11 MV-side currents for LV 3PH/LL/SLG (1:1:1; 2/√3:1/√3:1/√3; 1/√3:1/√3:0); closed ring with method C; Ith at 60 Hz (own harness). Also: transformer (pandapower trafo, OC/SC, regulation 3.990 % and 4.161 % with labels), power/PF (numpy, E2.1–E2.3), IDMT (pandapower `OCRelay`) |
| Physics sanity [A] | power conservation; balanced 3φ gives I_N = 0; relay time **non-increasing** for I > Is, **strictly decreasing** for 1.1·Is ≤ I ≤ 20·Is on inverse curves, constant above 20·Is (test with M > 20); κ ∈ [1.02, 2.0]; efficiency peak where Pcu = P0; total 3φ instantaneous power constant when balanced; LV gG gates (if a curve exists) |
| Labelling [A: e2e text checks] | regulation "IEC 60076-8 (U2 = rated)" 3.990 %; Dyn11 "LV leads HV by +30° (ABC)"; C-18 busbar vs connection point; c/KT note; 1.1·Is and 20·Is chips; the game's minimum-case value labelled; grading's simplified model labelled; source chip on every limit |
| No regressions [A] | all existing unit/golden/e2e tests; old `gs.*` and TY1 import; **TY1 import onto a v2 profile keeps lab progress; double migration is idempotent; old keys written after migration merge; stars best-of**; an existing TY1 profile sees exactly one lab entry in the hero and one in the inbox |
| Pedagogy spec [A: trace script + M: review] | the trace gate (§3.2); challenge types (i)/(ii) only count as evidence; every quiz item shows its worked solution |
| Arabic [M] | the term table is used consistently; acronyms allowed; Western digits for quantities everywhere, the game included; no «ك.ف» in readouts |
| Budgets [A] | entry ≤ 130 KB gzip, kit ≤ 25, lab ≤ 35, math runtime 0 |
| Lighthouse [M] | Performance ≥ 90 and Accessibility ≥ 90 (target 100), mobile, Arabic and English |
| Offline [M] | the web works offline after the first visit; the APK works with the network blocked |
| Phone [M] | 390×844 screenshots of every lab step; step 1 sim and controls visible together; frame time under 4× CPU throttle |

## 9. Teams (separate agents, separate briefs)

| Team | Role |
|---|---|
| Engineering-correctness | engine, baseline, worked-example tests, `validation/`, physics review of every lab |
| Pedagogy | lab specs, challenges, quizzes, wrong-answer maps, «لماذا؟» cards |
| Game design | next-step card, start mode, bridge, debrief, «في الشبكة», game additions |
| Design | lab kit, plots, phone layout, RTL/LTR |
| R&D | data gaps found during the build (first: LV no-load voltage and tr) |
| QA | independent reviewers per round: correctness, Arabic/pedagogy, accessibility/design |
| Testing | unit, e2e, migration, budgets, Lighthouse, offline |
| Release | deploy (only after the gates), signed APK + GitHub Release, docs |

## 10. Critical review of draft 1: what changed

| Finding | Severity | Applied in |
|---|---|---|
| E1 transformers exist in game networks; SC must stay byte-identical unless opted in | Critical | §4 `shortcircuit`, §8 Baseline |
| E2 no ratio and no ±30° shifts | Critical | §4 per-unit build + Dyn11 shifts; §8 cross-check |
| E3 new options would move game numbers | Critical | §4 defaults = today's behaviour |
| E4 hash tests cannot detect drift | Critical | §4 step 0 pinned baseline; §8 Baseline |
| E5 grading uses another SC model | Important | §4 option (b) labelled; (a) in §11 |
| E6 gG curve cannot pass its gates | Critical | §4 fuse split |
| E7 sanity gate wording | Important | §8 Physics sanity |
| E8 1.1·Is / 20·Is conventions | Important | §3.1 `idmt`; §8 Labelling |
| E9 grading must sweep | Important | §4 `protection` |
| E10 «لماذا؟» cannot recompute multi-interval trips | Important | §4 replay payload + tolerance |
| E11 game rating check uses the min case | Important | §3.4 frozen, labelled; §11 |
| E12/E13 C-18, c/KT, cQ vs c, ip per type, LV cable Z0 | Important | §4; §3.1 `sc` (LV limited to transformer terminals + MV cable; no LV cable Z0) |
| E14 ENGINE_VERSION policy | Important | §3.4 freeze; §11 one planned bump |
| E15 migration and TY1 data loss | Important | §5 merge migration; §8 tests |
| E16 budget headroom, lazy Temml | Important | §5 build-time MathML; §8 Budgets; deploy runs gates |
| E17 cross-check cases | Important | §8 named cases |
| E18/E19 labelling tests, lint direction | Minor | §8 Labelling; §4 import rule |
| E20 / T3 order | Important | §3.1 build order; §2 learner order per mode |
| T1 no objectives or spec | Critical | §3.2 spec + trace gate |
| T2 links come last | Critical | §3.1 ship rule; §5 integration in the platform round; §6 |
| T4 «لماذا؟» aimed at the wrong moments | Important | §3.4 inline card, kind priority |
| T5 slider-wiggle challenges | Important | §3.2 challenge types |
| T6 six parts too heavy | Important | §3.3 3-step flow |
| T7 formulas hidden | Important | §3.3 formulas end «افهم» |
| T8 worked examples underspecified | Important | §3.1 type column; §3.2 fading, solution after every item, 3-failure hatch, slip rule (§5) |
| T9 misconception lists | Important | §3.2 ≥ 5 wrong-answer models |
| T10 Mastered over-built, iOS storage | Important | §5 Mastered deferred, persist, storage note |
| T11 terms and game conventions | Important | §5 term table; §3.4 game strings; §8 Arabic |
| T12 exam badges | Important | §3.2 item 9, MCQ + English stem; §3.5 line |
| T13 labs on «شبكتك» | Important | §3.2 item 4 |
| T14 existing players | Important | §2 bridge, inferred mode; §8 test |
| T15 `sc` overloaded | Important | §3.1 3 staged screens |
| T16 no learner tries a lab | Important | §11 owner think-aloud on `idmt` before lab 2 is released; owner signs the terms |
| T17–T20 | Minor | §3.4 short debrief; §2 locks; §3.2 item 11; §5 English |

Convergence review of rev 2 (one more independent reviewer) found 2 Critical, 5 Important and 5 Minor problems, plus partly-resolved items. All of them are applied in rev 2.1:
- N1/N2: replay path and payload fields;
- N3/N4: 0.4 kV default, result shape, Z0T/KT;
- N5: merge rules per key family;
- N6: narrower engine round;
- N7: [A]/[M] gates;
- N8–N12: tolerance scope, lint mechanism, budget fallback, TY1 export for old versions, `engine/version.ts`;
- partial items: §3.2 items 12–13, the skills strip, the NCEES re-check.

Note on `overload`: until `cable` exists, only two game kinds ship (`tripAgain`, optional `trip`) plus `gradingCheck`. This is accepted and stated.

Rejected or partly rejected:
- **T1 move LTI/IEEE to later.** These are kept in «للمتقدمين», not removed, because the engine already has them validated and game relays use them.
- **T16 as a hard gate before lab 2.** A think-aloud needs real students, which this build cannot provide. It becomes an owner task, and the lab is labelled "not yet tested with learners".

## 11. Left out / later (kept current)

- **One planned `ENGINE_VERSION` bump** with versioned builds `/v/1/`. It will contain:
  - the rating check at the maximum case;
  - grading moved to the transformer SC (option a), with old grading bests labelled;
  - `ampacity40C` 278 → 285 (owner pick);
  - a mid-current case in game grading.

  The bump rolls over at 00:00 UTC, with `gs.daily` keyed by version.
- Splitting `sim.ts`.
- Mastered + transfer flag (v2 of progress).
- Labs 6–10 if not reached.
- LV cable Z0 (needed for connection-point faults).
- **Owner and real-device tasks:**
  - think-aloud with 3–5 students on `idmt`;
  - sign-off of the term table;
  - TalkBack with Arabic and MathML;
  - offline Arabic TTS;
  - MathML in Android WebView;
  - frame time on a mid-range phone;
  - the SCE PDFs from the Wayback links (research/REPORT.md §9 U1);
  - re-check that the NCEES FE E&C specification (July 2020) is still current before release (Release team, done in the release round);
  - the 278/285 pick;
  - review of the «لماذا؟» and `miss` counters after release.
