# X3 — Identity and structure for a bigger Tayyar (catalogue, worlds, home, progression, visual direction)

Research date: 2026-12-04. Scope: how strong learning platforms and simulators organise a large catalogue under one
identity, and what that means for «تيّار · Tayyar» as it grows from "game + 3 labs + codex" into a broad platform.
No code was changed. This builds on research/22 (platform tech), research/25 (pedagogy) and research/28 (game–lab
connection, which already covers Duolingo, Brilliant, Khan, Exercism, MSFS, Zachtronics, Chess.com and Material
navigation). This file adds the products and evidence the owner listed, then proposes identity options.

Labels: **[S]** = stated by the cited source. **[D]** = my design judgement built on cited facts. **[?]** = uncertain,
not verified, or from a secondary source only. Source IDs (X3-nn) are listed at the end.

Constraints carried through every option: free; offline; no accounts, server, ads or AI; Arabic first; not official
exam prep; no SCE or Qiyas branding; public sources only; hash routes and `base: './'` kept (CLAUDE.md); the game
physics stays frozen unless a planned ENGINE_VERSION bump (D-033); the 3D city stays a lazy chunk with a 2D fallback
(D-023, D-046).

---

## 0. Summary

1. Large catalogues that keep one identity all have **one organising object** that is not a menu: PhET has subjects
   and sims, Brilliant has learning paths of topics, Duolingo has one path, Schneider has "colleges", ElectroDroid has
   three fixed tabs (Calculators / Pinouts / Resources). The object Tayyar already owns, and no competitor has, is
   **the grid itself**: one engine, one district, one night shift.
2. The learning-science evidence is clear about **what** to build: retrieval practice and spacing are the two
   "high utility" techniques (Dunlosky 2013); interleaving had d = 0.83 in a 787-student classroom RCT (Rohrer 2020);
   worked examples help novices but reverse for experts (expertise reversal), so guidance must fade or be skippable.
3. Game evidence says the gain comes from **design, not the medium**: games beat non-game teaching only modestly
   (g ≈ 0.29–0.33), more when combined with other instruction and with support such as hints; gamification adds
   small effects (g = 0.36–0.49) and tangible/completion rewards can undermine intrinsic motivation (d ≈ −0.36).
   So: competence, autonomy and real consequences; no streak pressure, no loot.
4. Three options are proposed: **A. «عالم الشبكة»** (a walkable 3D world map is the home), **B. «أطلس التوزيع»**
   (a topic catalogue like PhET/Brilliant), **C. «المناوبة والخريطة»** (shift-first home + an illustrated district
   map as the learning map, with 3D places opened on demand).
5. **Recommendation: C.** It keeps D-027's "one integrated life", scales to many topics without a heavy 3D home
   screen, works on weak phones and offline, and turns the 3D city into the place where knowledge is *used*, not a
   menu you must fly through.

---

## 1. How strong platforms and simulators structure a large catalogue

### 1.1 Product notes (structure only)

| Product | Organising object | Navigation / home | Progression and gates | Lesson for Tayyar | Source |
|---|---|---|---|---|---|
| **PhET** (Univ. Colorado) | Subject (Physics, Math & Statistics, Chemistry, Earth & Space, Biology) → individual sims; filters by grade level and language; teacher activities sit beside the sims. | Catalogue grid; each sim is self-contained with a few "screens" (tabs) that go from simple to open. | None in the sim. Structure lives in teacher activity sheets. Design rule: **implicit scaffolding** — guidance is in affordances, constraints, feedback and cues, not text; scaffolding fades across a sim's tabs. | A lab should teach by its controls, not by paragraphs. A catalogue can be big if each item is small and self-contained. | X3-01 [S, partial], X3-02 [S], X3-03 [S] |
| **Brilliant** | Learning path → topic → concept. Concepts "mix explanations with hands-on practice". | Home shows the current path and streak. | **Topics need not be unlocked in order**; concepts inside a topic are sequential. Streak = 3 problems or 1 lesson a day; "streak charges" cover missed days. | Recommend an order, never lock topics. A small daily unit is fine; streak pressure is optional. | X3-04 [S], X3-05 [S] |
| **Duolingo** (path, 2022→) | One path of levels grouped into units and sections. | The home **is** the path; a floating arrow returns you to your spot; stories and practice inside the path. | Built on spacing: "Practice is also forward progress". Critics and a petition objected that users can no longer choose order. "Jump here" test-out (research/28 R3C-02). | One obvious next step works; a *forced* linear order annoys competent users. Put review inside the flow. | X3-06 [S], X3-07 [S], X3-08 [S] |
| **Khan Academy** | Course → unit → skill. | Course page with unit list. | Attempted → Familiar → Proficient → Mastered; a perfect first attempt can jump two levels; **Course Challenge** lets those who know the material skip ahead; "Reimagined" dropped course-mastery percentages and counts skills at Proficient. | Skills as the unit of progress; test-out instead of locks; avoid a single big % bar. | X3-09 [S], X3-10 [S] |
| **Falstad circuit simulator** | One sandbox + a "Circuits" menu of preset examples (Basics, A/C circuits … up to PLL and Tesla coil). | Opens straight into a running circuit. | None. | A sandbox plus *named, curated presets* is a cheap way to grow a catalogue. Tayyar's equivalent: one engine, many preset networks. | X3-11 [S], X3-12 [S] |
| **Kerbal Space Program / KerbalEdu** | One persistent sandbox; career mode adds contracts and tech tree. KerbalEdu adds classroom aids (e.g. an energy display of potential and kinetic energy). | Space centre buildings are the menu (VAB, tracking station, R&D…). | Career tech tree gates parts; sandbox mode has none. Teachers use "reach a stable orbit" as a lesson goal. | **Buildings-as-menu** is a proven way to make a hub feel like a place (closest precedent for a "grid world map"). Extra visual aids for teaching can sit on top of the same sim. | X3-13 [S], X3-14 [S] |
| **Factorio** | One factory; research tree. | Map. | Research unlocks recipes. An ASEE paper used it to let students compute cycle time with Little's Law and then watch it. | "Predict, then watch the system do it" in a realistic sim is usable in engineering courses. | X3-15 [S] |
| **Zachtronics** (TIS-100, Shenzhen I/O, Opus Magnum) | Puzzle list + an in-fiction reference manual beside it. | Puzzle select screen. | Puzzles in order but open-ended solutions; design via MDA (mechanics, dynamics, aesthetics). | The **codex is the manual**: always readable, never a gate (already research/28 P6). Open-ended solutions with honest metrics. | X3-16 [S], research/28 R3C-14 |
| **ElectroDroid / Electrodoc** | Three fixed tabs: Calculators, Pinouts, Resources; plugins extend it. | Long lists under each tab. | Pro tier adds items (Tayyar has no paid tier). | A reference app can grow to hundreds of items if the top level stays 3 stable categories. Tayyar needs a "tools/reference" shelf (calculators, tables) that is separate from learning. | X3-17 [S], X3-18 [S, secondary] |
| **Utility OTS / DTS** (GE Vernova DOTS, ABB, TAMU papers) | A replica of the control room (same displays, mapboard) driven by a power-system model and an **event scripter**; instructors pick scenarios from routine to rare emergencies. | The real control-room UI. | Instructor-led; papers argue for more "mundane" scenarios, not only emergencies. | Tayyar's game is a one-person DTS. Scenario library + scripted events is the right growth model; include ordinary shifts, not only faults. | X3-19 [S], X3-20 [S], X3-21 [S] |
| **Schneider Electric University** | "Colleges" (e.g. Data Center, Energy Efficiency) → 300+ free, vendor-neutral courses under 1 h. | Catalogue with filters by language and topic; "My courses". | None beyond course completion; registration required. | Short modules grouped into a handful of "colleges" scale well. (Tayyar cannot require registration.) | X3-22 [S] |
| **Siemens SITRAIN / Digital Industry Academy** | Learning Journeys, Learning Events, Learning Membership (SITRAIN access: modular web-based trainings + Virtual Exercise Lab). | Dashboard. | Paid subscription; free access is a trial tied to a booked course [S]. | "Journey" = a curated sequence over modules; exercises in a virtual lab beside the theory. | X3-23 [S] |
| **ABB MyLearning / Course Finder** | "Structured by customer need", 1000+ short courses (357 modules / 28 learning paths in 2020). | LMS sign-in. | Learning paths replaced product training for partners. | Learning paths by *role/need* (operator, designer, inspector) rather than by product. Free status not confirmed [?]. | X3-24 [S], X3-25 [S] |

### 1.2 Patterns that recur

- **N1. One organising object, three to five top-level doors.** Android guidance: a navigation bar holds 3–5
  destinations at the same level; use a rail on large screens (X3-26). PhET, ElectroDroid and Schneider keep 3–5
  top-level categories even with hundreds of items.
- **N2. The item is small and self-contained.** PhET sims, Schneider modules (< 1 h), Brilliant concepts, Falstad
  presets. Growth = add items, not depth of menus.
- **N3. Places as menus work when the place is the product.** KSP's space centre buildings, OTS replicas of the real
  control room. They fail when the user must traverse the place just to reach a list (my inference; no study found)
  [D].
- **N4. Recommend, don't lock.** Brilliant topics, Khan Course Challenge, Duolingo "jump", MSFS checkride
  (research/28). Duolingo's forced path is the one counter-example and drew organised user complaints (X3-07, X3-08).
- **N5. Review lives inside the main flow** (Duolingo "practice is forward progress", X3-06; Codecademy in research/28).
- **N6. Reference is separate from learning** (Zachtronics manual, ElectroDroid Resources, PhET teacher pages).
- **N7. Role-based paths** (ABB "by customer need", SITRAIN journeys) suit adult professionals better than grade
  levels.

---

## 2. Evidence from learning science and games

| Finding | Evidence | Implication for Tayyar [D] |
|---|---|---|
| Practice testing and distributed practice are the only two techniques rated **high utility**; rereading and highlighting are low. | Dunlosky et al. 2013, PSPI (X3-27, X3-28) | Every lab and codex card ends in retrieval (predict / answer), not a summary. Reviews come back spaced. |
| Optimal spacing gap ≈ 20–40 % of a 1-week retention interval, ≈ 5–10 % of a 1-year one. | Cepeda et al. 2008, N > 1,350 (X3-29) | Review intervals that grow: roughly 1 d → 3–4 d → 2 wk → 2 mo. Show the time cost of a review. |
| Interleaved practice: d = 0.83 on a test a month later, 54 classes; teachers said it took more time. | Rohrer et al. 2020, cluster RCT, WWC "without reservations" (X3-30, X3-31) | "Mixed shift": a night shift naturally interleaves fault types; the review queue should mix labs, not block by lab. |
| Worked examples help novices; the effect **reverses** with expertise; adaptive fading beats fixed fading. | Kalyuga 2007; Salden et al. 2010 (X3-32, X3-33) | Labs: worked example → faded → own problem, with a "skip to the challenge" for engineers. Start mode (D-032) sets the default fade level. |
| Implicit scaffolding: guidance through affordances, constraints, feedback and cues. | Podolefsky, Moore, Perkins (X3-02) | Lab controls limited at first (one slider), opened step by step; no wall of text. |
| Digital games beat non-game teaching modestly (g = 0.33); enhanced designs add g = 0.34; simpler visuals were as good or better. | Clark, Tanner-Smith, Killingsworth 2016 (X3-34, X3-35) | Realistic 3D is for meaning and motivation, not by itself a learning gain. Keep 2D/diagram views first-class. |
| Serious games: learning d = 0.29, retention d = 0.36, motivation **not** significantly higher; larger gains when combined with other instruction. Instructional support (hints, solutions) improves transfer (d ≈ 0.34). | Wouters et al. 2013; Wouters & van Oostendorp 2013 (X3-36, X3-37) | The game alone is not enough: the «لماذا؟» link to labs and debriefs is the multiplier. |
| Gamification: cognitive g = 0.49, motivational g = 0.36, behavioural less stable; game fiction and social interaction moderate behaviour effects. | Sailer & Homner 2020 (X3-38) | Fiction (the night shift, the district) is the useful part of gamification; points alone are weak. No social features (no accounts). |
| Engagement-, completion- and performance-contingent rewards undermined free-choice intrinsic motivation (d = −0.40, −0.36, −0.28). | Deci, Koestner, Ryan 1999, 128 studies (X3-39) | Avoid "do X to earn badge" loops. Certifications should *describe* demonstrated competence and open meaningful work, not pay for activity. |
| Games motivate to the extent they satisfy autonomy, competence, relatedness. | Ryan, Rigby, Przybylski 2006; PENS (X3-40, X3-41) | Autonomy = choose any place/topic; competence = clear, honest feedback with real consequences; relatedness = in-fiction crew and customers (no social network). |
| Seductive details (interesting but irrelevant content) mostly hurt learning, small effect; signalling relevance mitigates it. | Rey 2012 via later reviews; 2026 multilevel meta-analysis [?, secondary]; 2025 signalling study (X3-42, X3-43) | 3D scenery must not crowd a lab; in teaching moments, dim the city and highlight the device being taught. |
| Fidelity: what transfers is functional/cognitive fidelity; medium-fidelity simulators gave the best transfer in troubleshooting, especially for novices. | Korteling et al. via review; Doozandeh & Hedayati 2022; Hamstra et al. (X3-44, X3-45) | The engine (functional fidelity) is the core asset; photographic 3D is secondary. Do not spend budget on visual realism that the task does not need. |
| Reduced motion: WCAG 2.3.3 (AAA) — motion triggered by interaction should be disable-able; `prefers-reduced-motion` is a sufficient technique. | W3C (X3-46, X3-47) | Camera fly-ins and flow animation need a reduced-motion path (cut, not dolly). |

---

## 3. Design principles for the bigger Tayyar [D]

1. **The grid is the organising object.** Every new item must attach to a place, a device or an event in the same
   district and the same engine. Items that cannot (e.g. generic maths) live in the reference shelf, not on the map.
2. **One next step, many open doors.** The home shows one recommended action; every other place and topic is one tap
   away and never locked (D-032, research/28 P9–P12).
3. **Small items.** A lab "concept" is 5–10 minutes; a shift is ≤ 15 minutes; a codex card is one screen.
4. **Retrieve, space, interleave** are built in (review items in the inbox, mixed shifts), not a separate study tab.
5. **Fade or skip guidance.** Worked example → faded → own problem; competent users jump straight to the challenge or
   checkride.
6. **Function first, beauty second.** Engine correctness and readable diagrams beat photorealism; 3D is used where
   the place matters (location, layout, safety, consequences).
7. **Rewards describe competence.** Certifications and ranks are evidence of skills shown, and they unlock *kinds of
   work*, never knowledge.

---

## 4. Identity options

All three keep the name «تيّار · Tayyar», the night palette and the shared engine. They differ in what the home
screen is and how the catalogue is organised.

### Option A — «عالم الشبكة» / Grid World (the 3D world map is the home)

- **Positioning.** AR: «تيّار — شبكة حيّة تدخلها وتشغّلها وتفهمها». EN: "Tayyar — a living 13.8 kV grid you can walk
  into, run and understand."
- **Worlds / areas** (each a 3D place in one district):
  - غرفة التحكم (control room): the night shift, SCADA, switching.
  - محطة التحويل (grid substation, 132/13.8 kV): transformers, bus, feeder breakers, protection relays → IDMT, SC labs.
  - شارع الحلقة (RMU street): RMUs, package substations, cable routes → inspection, FPI, switching.
  - ساحة المحولات (transformer yard): distribution transformers, loading, thermal → transformer and power labs.
  - الورشة (workshop): equipment close-ups, nameplates, SF6 states, maintenance.
  - مكتب التصميم (design office): SLD design review, grading, planning.
  - المكتبة (library): codex and reference tables.
- **Home concept.** An orbit camera over the night district; tap a building to fly in; a floating card shows the
  next step. Like KSP's space centre (X3-13).
- **Connections.** Each place lists its labs, scenarios, codex cards and 3D explorer view. The game happens in the
  control room but its events light up places on the map (a fault in RMU street glows red there).
- **Progression.** Places are open from day one; each place shows skill rings (Familiar / Proficient); certifications
  open game mission types (with checkride OR-routes).
- **Strengths.** Strongest, most memorable identity; uses the 3D investment; feels like one world (D-027).
- **Weaknesses.** Home depends on WebGL and the 147 KB-gzip 3D chunk (D-023) — on weak phones the first screen is
  slow or must fall back to 2D anyway (D-046 measured software-rendered WebGL as a performance problem). Finding a
  topic by flying around is slower than a list (N3). Every new topic needs a 3D home, which raises content cost.
  Risk of seductive detail during learning (X3-42).

### Option B — «أطلس التوزيع» / Distribution Atlas (catalogue first)

- **Positioning.** AR: «تيّار — أطلس تفاعلي لشبكات التوزيع 13.8 kV». EN: "Tayyar — an interactive atlas of 13.8 kV
  distribution."
- **Areas = "wings"** (like Schneider colleges / PhET subjects): الأساسيات الكهربائية (three-phase, per-unit, power),
  الأعطال والحماية (SC, IDMT, earthing), المعدات (RMU, transformers, cables), التشغيل (switching, SCADA, restoration),
  التصميم والتخطيط (SLD, grading, planning), السلامة (isolation, earthing, arc flash).
- **Home concept.** "Continue" card + wing grid + search. The game is one wing («المناوبة») among others.
- **Connections.** Each topic page = lab + scenario + codex card + 3D view, side by side.
- **Progression.** Brilliant-style: topics open in any order; concepts inside a topic in order (skippable via test-out).
- **Strengths.** Scales to hundreds of items; fast; works on any phone; easy to search; clear for students.
- **Weaknesses.** Generic: looks like any course app; the game and 3D city become a side room, which conflicts with
  D-027 ("one game, life is integrated") and with the owner's 3D investment; weaker intrinsic motivation (no
  fiction, X3-38).

### Option C — «المناوبة والخريطة» / The Shift and the Map (recommended)

- **Positioning.** AR: «تيّار — شبكة 13.8 kV كاملة بين يديك: شغّلها، وافهم لماذا تعمل». EN: "Tayyar — a whole 13.8 kV
  grid in your hands: run it, and understand why it works."
  Short tag (store / splash): AR «شغّلها وافهمها» · EN "Run it. Understand it."
- **Top level (4 tabs, Material 3–5 rule, X3-26):**
  1. **المناوبة** (Shift) — today's control room home: next step, inbox (incidents, reviews, work orders), start a
     shift. Replaces the label «غرفة التحكم» in the tab bar (shorter on 360 px phones; research/28 §3.2 noted the
     length problem), while the screen title stays «غرفة التحكم».
  2. **الخريطة** (Map) — the learning map: an **illustrated 2D district map** (SVG, works offline and without WebGL)
     with 6–8 places. Each place opens a place page; a "view in 3D" button opens the 3D scene of that place on
     demand.
  3. **الموسوعة** (Codex) — cards, glossary, reference tables and calculators (the "manual", N6).
  4. **ملفي** (Profile) — certifications, skill map, export/import progress, settings (gear inside). Settings leaves
     the tab bar.
- **Places on the map** (same list as option A, plus «المختبر المركزي» for engine-level labs that are not tied to one
  place, such as three-phase and per-unit):

  | Place | 3D scene | Labs | Game content | Codex |
  |---|---|---|---|---|
  | غرفة التحكم | control room desk, mimic, SCADA | switching sequences, restoration | the night shift | SCADA, RTU, FPI |
  | محطة التحويل | 132/13.8 kV yard + relay room | IDMT, short circuit, earthing | protection settings, feeder trips | relays, CTs, NER |
  | شارع الحلقة | RMU street, cable routes | cable ampacity, fault location | inspections, fault finding | RMU, cable types |
  | ساحة المحولات | transformer yard / kiosk | transformer loading, losses, Dyn11 | overload events | transformer cards |
  | الورشة | equipment close-ups | device internals (SF6, mechanisms) | work orders | nameplates |
  | مكتب التصميم | (2D only) | grading, power flow | SLD design review | standards notes |
  | المختبر المركزي | (2D only) | three-phase, per-unit, phasors | — | fundamentals |

- **Home concept («المناوبة»).** Top: one primary card = the single next step chosen by rule (a shift, a lab concept,
  or a due review with its time cost). Below: the inbox. Below that: a small strip of the map showing places with new
  or due items. The 3D city remains the *game view*, not the menu.
- **How things connect.**
  - Game → lab: «لماذا؟» on a decisive event opens the exact lab state (D-035).
  - Lab → game: «في الشبكة» shows the same device in the district; finishing a lab checkride can open a matching
    shift scenario.
  - Map place → 3D explorer → codex: tapping equipment in 3D opens its codex card; codex cards show "where on the map".
  - Career: certifications are listed in «ملفي» and each one points to the places and checkrides that prove it.
- **Progression model (never locks competent users).**
  - Unit of progress = **skill** (research/28 P7), shared by labs, game and reviews. Levels: محاولة / مألوف / متمكّن
    (Attempted / Familiar / Proficient; Mastered stays deferred, D-034). Levels can drop with time (spacing).
  - **Everything on the map is open.** Places show a recommended order per start mode (طالب / جديد في التوزيع /
    مهندس, D-032).
  - **Checkride on every place** («اختبار تجاوز»): a short mixed test that sets the place's skills to Proficient
    (Khan Course Challenge, Duolingo jump, MSFS checkride).
  - **Certifications gate kinds of game work only** (e.g. protection settings jobs), each with two routes: earn it in
    play, or pass the checkride. Never "read X first".
  - Reviews: spaced, mixed across places (Rohrer interleaving), surfaced in the inbox with minutes.
  - Guidance fades: start mode sets default (worked example for طالب, straight to challenge for مهندس); a per-lab
    "show me the worked example" button stays available.
  - No streak penalty, no daily-loss mechanic. A gentle "nights on shift" count is acceptable (Brilliant-style
    charges are unnecessary without accounts) [D].
- **Strengths.** Keeps one identity built on the grid and the shift; 2D map is fast, searchable-adjacent, works on all
  devices and offline; 3D is used where place matters; scales by adding places and items per place; clear for both
  students (map) and engineers (shift + checkrides).
- **Weaknesses.** Two "homes" (shift and map) must not compete — the shift home must link clearly to the map. An
  illustrated map is new art work. Tab renaming changes D-032 and needs owner sign-off.

---

## 5. Visual direction (applies to all options; tuned for C)

### 5.1 Colour

- **Keep the existing night system** (`src/styles.css`): background `#080c13`, panels `#121925`, accent sodium-amber
  `#f4b740`, live cyan `#3cc0ff`, off/danger `#ff5468`, earthed/ok `#35d39a`; light theme already defined. It is
  already the brand: the night city, energised cyan, street-lamp amber.
- **Rule: semantic colours are reserved.** Cyan = energised, red = de-energised/fault/danger, green = earthed/safe,
  amber = attention/selection/brand. No place may use these for decoration [D].
- **Place tints** (map illustration only, never UI state): low-saturation hues per place so places are recognisable
  without competing with the semantic set (e.g. desaturated indigo for the control room, slate teal for the
  substation, warm sand for RMU street — Riyadh plaster). To be checked for contrast and colour-blind safety before
  use [?].
- Contrast: keep WCAG AA for text on panels in both themes (already gated at Lighthouse accessibility 100, D-046).

### 5.2 Arabic typography (open-licensed only)

| Face | Role | Licence | Notes |
|---|---|---|---|
| **IBM Plex Sans Arabic** | UI and body (keep) | OFL (Google Fonts/Fontsource) | Already bundled (research/22 §1.5). Pairs with Plex Mono for numbers. |
| **IBM Plex Mono** | live readouts, tabular numbers | OFL | `tabular-nums` on readouts. |
| **Readex Pro** | candidate body alternative | OFL-1.1, verified on Fontsource (X3-48) | Designed with the Lexend legibility method; variable `wght` 160–700 and a `HEXP` (expansion) axis. Worth a reading test against Plex for long codex text [?]. |
| **Alexandria** | display only: place names, titles, splash | OFL-1.1, verified (X3-49) | Arabic companion to Montserrat, variable 100–900; geometric, fits "engineering". |
| **Noto Kufi Arabic** | alternative display | OFL-1.1 (X3-50) | Unmodulated Kufi "mainly for larger sizes". |

Recommendation [D]: **two Arabic faces maximum** — Plex Sans Arabic (body/UI) + one display face (Alexandria
preferred; Noto Kufi Arabic as fallback) subset to the place names and headings actually used. Drop Noto Sans Arabic
from the precache if it is still shipped (research/22 found two Arabic body faces bundled). Body ≥ 16 px Arabic on
phones; line height ≈ 1.6–1.8 for Arabic body text [? — common practice, not a cited study].

### 5.3 Motion

- **Meaningful motion only:** current flow along live cables, flicker on de-energise, a short camera dolly from map
  to 3D place, a pulse on the next-step card. UI transitions 150–300 ms [D].
- **Reduced motion:** honour `prefers-reduced-motion` and an in-app switch: camera moves become cuts, flow becomes a
  static glow (already the 2D approach in D-046) (X3-46, X3-47).
- **3D quality tiers** stay as D-023/D-046: high (shadows, AO, bloom) only on real GPUs; low on phones; 2D fallback
  for software WebGL. Teaching moments dim the scene and spotlight the device (seductive-detail control).

---

## 6. Recommendation

**Choose option C («المناوبة والخريطة»).** Reasons:

1. It keeps the identity on the thing only Tayyar has — a realistic, engine-driven grid and a night shift — which is
   the useful part of game fiction (X3-38) and honours D-027.
2. The 2D map scales like a catalogue (N1, N2) without making the first screen depend on WebGL (D-046), so it stays
   fast and offline on weak Android phones.
3. Places map cleanly onto the curriculum and onto roles (operator → control room/RMU street; protection → substation;
   designer → design office), which is how ABB/Siemens structure professional paths (N7).
4. Progression follows the evidence: skills, spaced and interleaved reviews, fading guidance, checkrides instead of
   locks (§2), and rewards that describe competence rather than pay for activity (X3-39).
5. It reuses existing work: inbox, start modes, «لماذا؟» / «في الشبكة», codex, certifications, 3D city.

Changes it implies (for the owner to approve; not decided here): tab bar «المناوبة · الخريطة · الموسوعة · ملفي»
(revises D-032); settings moves into «ملفي»; a new illustrated district map; one display font.
Validate with a 5-person hallway test of the tab labels and the map (research/28 §3.3 recommended the same; still
not done).

---

## 7. Risks

| Risk | Why | Mitigation [D] |
|---|---|---|
| **Scope creep** | "Platform" invites many half-built places. Each place promises lab + 3D + codex + scenario. | Ship a place only when it has at least one lab or scenario *and* a checkride (extends D-035). Start with 3 places (control room, substation, RMU street); others show "قريبًا" (soon) or are hidden. |
| **Confusion between Shift and Map** | Two homes; users may not know where learning is. | Next-step card on «المناوبة» can point to the map; map shows "due" badges from the inbox; first-run tour shows both once. |
| **Identity drift into "course app"** | Catalogue growth pulls towards option B. | Rule 1 (§3): every item attaches to a place/device/event; generic content goes to the reference shelf. |
| **Performance** | More 3D places = bigger chunks; low-end Android WebView; 11 KB headroom in the entry chunk (D-034). | Each 3D place its own lazy chunk; the map is SVG; budgets enforced in deploy-site.sh gates; 2D fallback always. |
| **Arabic readability** | Display faces and mixed Arabic/English terms on small screens; bidi in SVG map labels (REVIEW-phase3 noted SVG text bidi issues). | Map labels as HTML overlays (as the 3D labels already are); Western digits and LTR islands (D-034, research/22); reading test before adding a font. |
| **Content accuracy at scale** | More topics = more claims about Saudi practice that are not public. | Keep source IDs and "assumption" labels; public sources only; no SCE/Qiyas branding; codex shows source per card. |
| **Gamification backfire** | Streaks or badges for activity undermine motivation (X3-39) and annoy engineers. | No streak loss, no reward for mere completion; certifications only for demonstrated skill. |
| **Owner decision load** | Option C revises D-032 tab names. | Present as a single decision with the hallway test result. |
| **Evidence limits** | Several product details come from secondary sources or old pages (marked [?]); no study directly compares map-hub vs list-hub navigation. | Treat N3 and the place/map choice as a design bet to test with users. |

---

## Sources

| ID | Source |
|---|---|
| X3-01 | PhET search/subject pages, https://phet.colorado.edu/en/search?q=HS ; third-party guide https://edtechbooks.org/onlinetools/phet-simulations [partial] |
| X3-02 | Podolefsky, Moore, Perkins, "Implicit scaffolding in interactive simulations", https://arxiv.org/abs/1306.6544v3 |
| X3-03 | Moore, Herzog, Perkins 2013, CERP, https://pubs.rsc.org/en/content/articlehtml/2013/rp/c3rp20157k |
| X3-04 | Brilliant, "What are learning paths", https://brilliant.org/help/features/what-are-learning-paths |
| X3-05 | Brilliant, "What is a streak?", https://brilliant.org/help/using-brilliant/what-is-a-streak |
| X3-06 | Duolingo blog, new home screen design, https://blog.duolingo.com/new-duolingo-home-screen-design/ |
| X3-07 | PiunikaWeb, backlash to path UI, https://piunikaweb.com/2022/12/16/duolingo-app-update-with-path-ui-faces-backlash-from-users/ [secondary] |
| X3-08 | change.org petition, https://www.change.org/p/no-you-are-not-an-apple-reinstate-the-non-linear-learning-path-on-duolingo [user opinion] |
| X3-09 | Khan Academy help, mastery levels, https://support.khanacademy.org/hc/tr/articles/5548760867853 |
| X3-10 | Khan Academy help, skill progress in Reimagined, https://support.khanacademy.org/hc/articles/47078681852045-Where-can-I-view-my-skill-progress-in-Khan-Academy-Reimagined |
| X3-11 | Falstad circuit simulator, https://falstad.com/circuit/ |
| X3-12 | Make: "Design circuits … web-based circuit simulator", https://makezine.com/article/education/design-circuits-web-based-circuit-simulator/ |
| X3-13 | KerbalEdu wiki, https://wiki.kerbalspaceprogram.com/wiki/KerbalEdu |
| X3-14 | "Using Video Games to Teach Kepler's Laws and Orbital Dynamics", https://arxiv.org/html/2508.13259 |
| X3-15 | ASEE, "Simulation of production and inventory control using the computer game Factorio", https://peer.asee.org/simulation-of-production-and-inventory-control-using-the-computer-game-factorio.pdf |
| X3-16 | Game Developer, Zachtronics team Q&A (MDA), https://gamedeveloper.com/business/dev-q-a-zachtronics-team-on-building-personality-into-puzzles ; "Zach-Like" via https://www.wikipedia.com/wiki/Zach_Barth |
| X3-17 | Hackaday, ElectroDroid review (2012), https://hackaday.com/2012/02/10/electrodroid-your-android-electronic-reference-app |
| X3-18 | Electrodoc release notes, https://www.apkmirror.com/apk/iodema-srl/electrodroid-electronics-in-your-hand [secondary] |
| X3-19 | Wikipedia, Dispatcher training simulator, https://en.wikipedia.org/wiki/Dispatcher_training_simulator |
| X3-20 | GE Vernova, "Experiencing the control room: simulation training for distribution grid management", https://www.gevernova.com/software/blog/experiencing-control-room-simulation-training-distribution-grid-management |
| X3-21 | Overbye group (TAMU) paper on DTS scenarios, https://overbye.engr.tamu.edu/wp-content/uploads/sites/146/2020/08/Paper-for-Alex-2_ARCHIVE.pdf |
| X3-22 | Schneider Electric University, https://www.se.com/us/en/about-us/university/ ; catalogue https://university.se.com/catalog |
| X3-23 | Siemens SITRAIN access, https://www.siemens.com/en-us/training/sitrain/access/ |
| X3-24 | ABB Electrification training, https://new.abb.com/service/electrification/training ; ABB US e-learning catalogue https://new.abb.com/us/education/abb-us-elearning-catalog |
| X3-25 | ABB news, "Learning paths replace product training for ABB channel partners", https://new.abb.com/news/detail/104404/learning-paths-replace-product-training-for-abb-channel-partners |
| X3-26 | Android developers, layouts and navigation patterns, https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns |
| X3-27 | Dunlosky et al. 2013, record https://scholars.duke.edu/publication/954654 |
| X3-28 | Dunlosky, "Strengthening the student toolbox", AFT 2013, https://www.aft.org/ae/fall2013/dunlosky |
| X3-29 | Cepeda et al. 2008, https://pubmed.ncbi.nlm.nih.gov/19076480/ |
| X3-30 | WWC review of Rohrer et al. 2020, https://ies.ed.gov/ncee/wwc/Study/88770 |
| X3-31 | IES award, efficacy study of interleaved mathematics practice, https://ies.ed.gov/use-work/awards/efficacy-study-interleaved-mathematics-practice |
| X3-32 | Kalyuga 2007, expertise reversal effect, https://www.uky.edu/~gmswan3/EDC608/Kalyuga2007_Article_ExpertiseReversalEffectAndItsI.pdf |
| X3-33 | Salden et al. 2010, adaptive fading, https://link.springer.com/doi/10.1007/s11251-009-9107-8 |
| X3-34 | Clark, Tanner-Smith, Killingsworth 2016, https://pmc.ncbi.nlm.nih.gov/articles/PMC4748544 |
| X3-35 | Joan Ganz Cooney Center commentary, https://joanganzcooneycenter.org/?p=16779 [secondary] |
| X3-36 | Wouters et al. 2013, https://research-portal.uu.nl/en/publications/a-meta-analysis-of-the-cognitive-and-motivational-effects-of-seri/ |
| X3-37 | Wouters & van Oostendorp 2013 (instructional support), https://dblp.uni-trier.de/rec/journals/ce/WoutersO13.html [effect size from secondary summary] |
| X3-38 | Sailer & Homner 2020, https://link.springer.com/article/10.1007/s10648-019-09498-w |
| X3-39 | Deci, Koestner, Ryan 1999, https://pubmed.ncbi.nlm.nih.gov/10589297/ |
| X3-40 | Ryan, Rigby, Przybylski 2006, https://www.doi.org/10.1007/S11031-006-9051-8 |
| X3-41 | SDT, PENS, https://selfdeterminationtheory.org/player-experience-of-needs-satisfaction-pens/ |
| X3-42 | Seductive details overview and reviews, https://en.wikipedia.org/wiki/Seductive_details ; https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10176302/ [secondary for Rey 2012] |
| X3-43 | Mitigating seductive details by topic and irrelevance signals, https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12879520/ |
| X3-44 | Doozandeh & Hedayati 2022, simulator fidelity and transfer, https://doozandeh.github.io/doozandeh/files\docs\Doozandeh_2022_01.pdf |
| X3-45 | Hamstra et al., reconsidering fidelity, https://mayoclinic.elsevierpure.com/en/publications/reconsidering-fidelity-in-simulation-based-training |
| X3-46 | W3C, Understanding SC 2.3.3, https://w3.org/WAI/WCAG21/Understanding/animation-from-interactions |
| X3-47 | W3C technique C39, https://www.w3.org/WAI/WCAG22/Techniques/css/C39.html |
| X3-48 | Fontsource, Readex Pro (OFL-1.1), https://fontsource.org/fonts/readex-pro/about |
| X3-49 | Fontsource, Alexandria (OFL-1.1), https://fontsource.org/fonts/alexandria/about |
| X3-50 | Fontsource, Noto Kufi Arabic (OFL-1.1), https://fontsource.org/fonts/noto-kufi-arabic/about ; IBM Plex Sans Arabic https://fontsource.org/fonts/ibm-plex-sans-arabic/about |

### Uncertainty notes
- PhET filter UI, ElectroDroid's current tabs, ABB "free" status and Siemens learning-path hierarchy were not
  confirmed from official pages in this round.
- Rey 2012 figures and the Wouters & van Oostendorp d = 0.34 come from secondary summaries.
- No study was found that compares a spatial "world map" home with a list home for learning apps; the choice of C over
  A is a design judgement to be tested.
- Arabic line-height and size guidance is common practice, not a cited study.
- Place tint colours are untested for contrast and colour-blind safety.
