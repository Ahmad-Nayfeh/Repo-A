# PLAN — Tayyar (تيّار) as one platform: «غرفة التحكم» + «المختبر»

Status: **draft 1, written after research rounds 1–3** (research/REPORT.md, research/AUDIT.md, research/18–28).
This plan is reviewed critically (§10) before any build work starts. Every significant decision is also logged in
docs/DECISIONS.md (D-032 onwards).

---

## 1. Goal in one paragraph

One Arabic-first, offline, free app where people **understand** power engineering (interactive labs) and
**operate** it (the existing 13.8 kV control-room game). Both sides call the **same physics engine**, so a number
in the game is the same number in the lab. The game sends the player to the lab with their own case («لماذا؟»);
the lab sends the learner back to the game with a situation that uses what they just learned («في الشبكة»).
One local progress model records what the user understands (skills) and what they can do (game feats).

## 2. Identity and structure (decided — D-032)

- **One brand: «تيّار · Tayyar».** Two rooms in one building, as the owner's own rule says ("one game, life is
  integrated", D-027): **«غرفة التحكم»** (operate: today's home and game) and **«المختبر»** (understand: labs).
  Verbs (جرّب، توقّع، افهم) live on buttons, not on section names. [research/28 §3]
- **Bottom tabs (phone) / top tabs (desktop):** غرفة التحكم · المختبر · الموسوعة · الإعدادات.
- **Nothing is ever locked.** Order is *recommended*, never enforced. A first-run question «من أين تبدأ؟»
  (new to distribution / student / engineer) only changes the "next step" card. Every lab has a short
  test-out («اختبار تجاوز»). [research/19 B5, 25 §3, 28 §2]
- Routes, payloads and screens follow research/28 §4 (summary in §5 below).

## 3. Scope of this build

### 3.1 Labs, in build order (research/28 §5; evidence: game coverage, misconceptions, exam mapping, cost)

| # | Lab (id) | Why this position | Must have |
|---|---|---|---|
| 1 | **IDMT protection & grading** (`idmt`) | Explains every trip in the game; engine already validated; strong "why?" link | IEC 60255-151 SI/VI/EI/LTI + IEEE MI/VI/EI, pickup/TMS, instantaneous, two-relay grading checker with test vectors, illustrative gG fuse with verified gate box |
| 2 | **Short circuit** (`sc`) | Every fault current in the game; per-unit taught inside it | IEC 60909 simplified radial: grid S″k (max/min), Dyn11 transformer with KT, cable; 3PH/SLG at MV and LV; κ, ip, Ith at 60 Hz; c-factor toggle; per-unit screen |
| 3 | **Power & power factor** (`power`) | Most-measured misconceptions (P/Q 63.6 %); FE/ETEC/SCE | phasor + waveform + power triangle, P/Q/S, PF correction capacitor (1φ, Y, Δ), SEC rule 0.95 lagging (Code 2026) |
| 4 | **Transformer** (`tx`) | Design-review and inspection jobs; FE 10.C | equivalent circuit, OC/SC tests, regulation (states its reference), efficiency vs load, Dyn11 clock diagram, SEC/Tier-2 presets |
| 5 | **Three-phase** (`3ph`) | FE/ETEC; √3 and neutral-current misconceptions | star/delta, line vs phase, balanced/unbalanced, neutral current, sequence, sequence components (graphical-first) |
| 6 | Cable voltage drop & rating (`cable`) | Game overload/thermal alarms | SEC DPS R/X (corrected header), IEC 60364-5-52:2009 D1/D2 + factors, VD limits as labelled cards |
| 7 | Per-unit (`pu`) | Also lives inside `sc`/`tx` | base change, one-line to pu step by step |
| 8 | Phasors & AC basics (`phasor`) | Foundation; FE 6.E–G | rotating phasor + waveform, R/L/C, RMS, impedance plane |
| 9 | Earthing TN/TT/IT (`earth`) | 88 % earth/neutral confusion | picture lab, fault loop, touch voltage, Table 41.1 (2017), TN-C-S "inferred from SEC text" |
| 10 | Motor starting (`motor`) | FE 10.D partial | DOL/Y-Δ/soft starter, 75 kW double-cage reference motor, dip vs Code 2026 RVC limits |

**Scope rule (risk of scope explosion):** labs 1–5 are the *excellent core*. A lab ships only when it passes
every gate in §8. Labs 6–10 are built in order **only after** the core is complete and the links (§6) work.
Anything not finished is listed in §11 and in the final owner message — never shipped half-done.

### 3.2 Every lab has the same structure (research/19 B5, 25 decisions 1–15)

1. **المحاكاة** — controls + live SVG diagrams; first screen is one obvious action; phone-first.
2. **الفكرة** — ≤ 5 short Arabic paragraphs, each technical term `عربي (English)` on first use via `<Term>`.
3. **جرّب** — 3–5 challenges, checked as predicates on simulation state (plus test vectors for grading);
   failure shows the failing case, nudges to the concept, never gives the value.
4. **للمتقدمين** — formulas (MathML), assumptions, limits, the standard and clause, the source labels.
5. **اختبر نفسك** — 5–10 original items; numeric items use seeded random values in realistic ranges;
   known-wrong answers (missing √3, wrong base, …) are recomputed and mapped to targeted messages (M/N codes).
6. **في الشبكة** — the game situations this lab explains, each with a "play this" button.
- Concept labs open with «توقّع» (predict → reveal); procedure labs open with a faded worked example.
- Card shows exam badges **only** where research/18, 23, 28 §4.3 allow; SCE items marked «غير مؤكَّد».

### 3.3 Game changes

- «لماذا؟» on the results / trip screens (trip, re-trip, grading check fail; overload once `cable` exists).
- Shift debrief: 4-part structured (timeline → key decision → principle → next time).
- Fix the found bugs: grading never records completion; lesson stars overwritten instead of best-of;
  `Results.tsx` labels breaker current as "fault current" (AUDIT §0, research/28 §1).
- **No change in game physics** unless it fixes a real error (each such fix logged with before/after).

### 3.4 Out of scope (owner §8 + research)

Power-flow/network studies, transients/dynamics, accounts, servers, ads, AI, paid APIs; claims of proven
operator benefit; presenting the app as official exam prep; SCE/Qiyas branding; copying any course,
textbook, simulation or exam question.

## 4. Shared engine design (D-033)

**Principle:** one set of pure, deterministic TypeScript functions in `src/engine/`, with no imports from UI or game
rules (enforced by an ESLint `no-restricted-imports` rule). The game and the labs call the same functions;
the game passes its existing options explicitly, so its numbers do not move.

| Module | State | Work |
|---|---|---|
| `math/*` (complex, linear, dmath, rng) | exists, validated | add deterministic polar helpers for display (`atan2`, `hypot`) — display only, never hashed |
| `model.ts`, `topology.ts` | exists | add a `Transformer` branch type for SC (opt-in; game scenarios have none) |
| `powerflow.ts` | exists, 33-bus golden | expose branch/bus P, Q; add shunt capacitor; no change to existing outputs |
| `shortcircuit.ts` | exists (3PH/SLG/LL/DLG, sequence networks, earthing) | add Dyn transformer (Z1/Z2 series; Z0 LV-side only), KT (max case only), separate S″k,min, Ith with f = 60 Hz, κ method C (fc 24 Hz) for meshed; game unaffected (no transformers in its SC path) — proven by unchanged golden + state-hash tests |
| `protection.ts` | exists (IEC + IEEE curves, DT, travel) | add generic N-relay grading check with test vectors; IEEE reset; fuse (gG gate box verified, curve illustrative and labelled) |
| **new** `ac.ts` | — | phasors, RMS, impedance R/L/C, series/parallel |
| **new** `power.ts` | — | S = V·I*, P/Q/S/PF, PF correction (1φ, Y, Δ banks) |
| **new** `threephase.ts` | — | Y/Δ, line/phase, unbalanced phase sums, neutral current, symmetrical components (Fortescue) |
| **new** `perunit.ts` | — | bases, change of base, one-line conversion |
| **new** `transformer.ts` | — | equivalent circuit, OC/SC test derivation, regulation (exact + approx, reference stated), efficiency, vector group angle |
| **new** `cable.ts` | — | R(θ), VD exact/approx, % drop, ampacity with factors from embedded labelled tables |
| **new** `earthing.ts` | — | TN/TT/IT loop impedance, touch voltage, disconnection check vs Table 41.1 |
| **new** `motor.ts` | — | double-cage equivalent circuit, torque–speed, starting methods, PCC dip |
| `src/data/constants/*.ts` | — | the canonical values of research/27 (id, value, unit, source, status, UI label); `check_sources.mjs` extended to them |

**Game/engine split:** `sim.ts` (game rules) is **not** rewritten in this build. It already calls the shared
`shortcircuit`, `protection`, `powerflow`, `thermal`. Splitting it is recorded as later work (AUDIT §9.3.1) because
it risks game regressions for no lab benefit now.

**Determinism and versions:** `ENGINE_VERSION` stays 1 as long as golden tests and the cross-browser state hash
are unchanged. If a real physics fix changes game numbers, bump it, keep old replay links answering with the
existing version notice, and log the fix.

## 5. Platform structure (D-034)

- **Routes:** `#/lab`, `#/lab/<id>`, `#/lab/<id>?s=<screen>`, `#/lab/<id>?p=<payload>&ret=<hash>`,
  `#/lab/<id>/checkride`, `#/why?p=…`, `#/practice`; all existing routes unchanged (research/28 §4.1).
- **Shared lab kit (`src/lab/kit/`):** `LabShell` (screen tabs), `Slider`/`NumberField` (native range input,
  `aria-valuetext` with unit, ≥ 44 px, LTR when tied to an axis), SVG primitives (`Axes`, `LogLog`, `PhasorPlot`,
  `Wave`, `OneLine`), `Term` + glossary, `Formula` (MathML), `Challenge` (predicate + test vectors + feedback),
  `Quiz` (seeded generator, tolerance, both digit sets accepted, wrong-answer map), live-region announcer.
- **Glossary:** one file `src/content/glossary.ts` (id → ar, en, symbol, short definition, source); used by labs,
  quizzes, codex («الموسوعة» term cards) and game. The 15 inline glossary rows in `Pages.tsx` move into it
  (and lose Arabic-Indic digits and «ك.ف», research/23 §4.2).
- **Conventions (research/23 §4.2, 22 E1):** Western digits for quantities (`-u-nu-latn` explicit), Latin
  symbols, formulas and plots LTR and never mirrored, Latin SI units, every LTR island in `<bdi>`.
- **Math:** formulas authored as TeX in content files; rendered to MathML by **Temml** loaded lazily only in
  the «للمتقدمين» screen (and in the few inline formulas), bundled with a Noto Sans Math subset + Temml's prime
  font. Fractions in display mode. *(Deviation from research/22's "build-time only": a lazy chunk keeps the
  first load free of math code with far less build machinery; re-evaluated in §10.)*
- **Offline:** web build gets a service worker (vite-plugin-pwa, prompt-to-update, scope `/apps/grid-shift/app/`);
  never registered inside the Capacitor app. Fonts trimmed (woff2 only; Arabic + Latin subsets) after a Greek
  glyph check.
- **Budgets:** first load ≤ 130 KB gzip JS; lab kit ≤ 25 KB; each lab ≤ 35 KB lazy; checked by a script.
- **Progress v2 (`gs.p`):** schema of research/28 §4.4 (career, game, skills, labs, why, miss), written once per
  completed step; one-time migration from all `gs.*` progress keys (old keys kept one release); transfer code
  `TY2.` with a `TY1.` reader; mastery rule = Proficient after 3 consecutive correct randomized items without
  hints, Mastered after + 2 spaced reviews (+2/+7/+21/+60 days) + 1 game-context transfer item.

## 6. Links between game and labs (D-035)

- **«لماذا؟» payload** (versioned, research/28 §4.2): the lab **recomputes** from the payload with the same
  engine call and game options, shows the game's observed value beside it, and a mismatch is a test failure.
  First kinds: `trip` / `tripAgain` → `sc` + `idmt`; `gradingCheck` → `idmt`; later `overload` → `cable`,
  `sldDefect` → `tx`/`idmt`.
- **Flow:** decisive quantity highlighted → 3–5-step worked example with the player's numbers → one
  "which principle?" question → «ارجع إلى المناوبة» (replay link cut before the failure).
- **Lab → game:** «في الشبكة» lists situations; finishing a lab adds a work order or a readout (e.g. fault level,
  trip-time prediction) — it never unlocks a closed door.
- **Engine gaps to close for links:** store relay time-to-operate and breaker-to-fault distance in game records;
  keep FPI currents (not only flags).

## 7. Build order — in rounds, each round converges before the next (owner's rule)

Each step = **build → independent review (correctness, pedagogy/Arabic, design/QA on a 390 px phone) → fix →
re-review**, repeated until no Critical or Important finding remains.

1. **Engine round:** new modules + SC transformer/KT/LV + grading check + constants; unit tests from the
   worked examples in research/20, 21, 27; Python cross-checks in `validation/` (numpy; pandapower for SC,
   ≥ 10 cases each for three-phase, per-unit and SC); game golden/hash tests unchanged.
2. **Platform round:** tabs, `#/lab`, lab kit, glossary, Formula, progress v2 + migration + TY2, start question,
   bug fixes; regression e2e on every existing feature.
3. **Lab rounds:** labs 1→5, one at a time, each complete; then 6→10 as time allows.
4. **Link round:** «لماذا؟», debrief, «في الشبكة», reverse links.
5. **Polish/release round:** accessibility, Lighthouse (AR and EN), offline, fonts, APK, docs.

## 8. Quality gates (release only when all pass)

| Gate | Check |
|---|---|
| Engine validation | unit tests from independently solved worked examples, tolerances stated |
| Cross-check | `validation/*.py`: three-phase, per-unit and SC agree with numpy / pandapower on ≥ 10 cases each (Ith computed at 60 Hz in our harness) |
| Physics sanity | power conservation; balanced 3φ ⇒ I_N = 0; relay time strictly decreasing in current above pickup; κ ∈ [1.02, 2.0]; Y-Δ start current = DOL/3; efficiency max where Pcu = P0; … (research/21 D5) |
| No regressions | all existing unit/golden/e2e tests; state-hash e2e unchanged; old `gs.*` data and TY1 codes import; grading/lesson fixes tested |
| Arabic | every lab's text reviewed for clarity and glossary consistency; no English except `<Term>`/symbols |
| Lighthouse | Performance ≥ 90 and Accessibility ≥ 90 (target 100), mobile, Arabic and English |
| Offline | web works offline after first visit (SW); APK works with network blocked |
| Phone | 390 × 844 screenshots of every lab screen reviewed; frame time measured under 4× CPU throttle |

## 9. Teams (defined from the research; run as separate agents with separate briefs)

| Team | Role | Output |
|---|---|---|
| R&D | closes any data/standard gap a lab hits during build | research notes, constants with sources |
| Engineering-correctness | owns `src/engine`, worked-example tests, Python cross-checks; reviews every lab's physics | engine, `validation/`, VALIDATION.md |
| Pedagogy | owns lab screen design (predict/worked example, challenges, quizzes, misconception map, debrief) | content specs, review findings |
| Game design | «لماذا؟» flow, debrief, «في الشبكة», next-step card, start question | game changes |
| Design | lab kit, plots, phone layout, RTL/LTR rules, visual consistency with the game | kit components, screenshots |
| QA | independent reviewers per round (correctness, Arabic, a11y, design) | findings ranked Critical / Important / Minor |
| Testing | unit, e2e, migration, Lighthouse, offline, budgets | test suites, gate reports |
| Release | versioning, deploy (only after gates), signed APK + GitHub Release, docs | release, README, owner message |

## 10. Critical review of this plan

*(filled after independent review — skeptical senior engineer + skeptical teacher; fixes applied above)*

## 11. Left out / later (kept current)

- Splitting `sim.ts` into generic network events + game rules.
- Versioned builds `/v/<n>/` for old replay links (only needed if `ENGINE_VERSION` changes).
- Real-device checks the container cannot do: TalkBack reading of Arabic + MathML, offline Arabic TTS, MathML
  in Android WebView, frame time on a mid-range phone (owner task list).
- SCE Standards PDF not readable from this environment: SCE badges stay «غير مؤكَّد» (owner can download from
  the Web Archive links in research/23).
