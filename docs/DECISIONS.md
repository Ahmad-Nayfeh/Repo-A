# Decision log

Format: **D-NNN — title** (date). Context → Decision → Alternatives rejected → Evidence → Reversibility.

## D-001 — Work on branch `claude/new-session-k41b2n` (2026-11-13)
- Context: The session can only push to this development branch.
- Decision: All work is committed there. Deployment/merge to `main` handled per D-later (see NEEDS-AHMAD if blocked).
- Reversible: yes.

## D-002 — Research split into 8 parallel topics (2026-11-13)
- Context: Brief requires broad then deep research before design.
- Decision: 8 independent topics (see STATUS). Each agent writes notes + a per-topic bibliography with stable IDs (KSA-, SC-, PR-, PF-, TH-, PQ-, OP-, GD-). The lead merges into research/SOURCES.md and writes SYNTHESIS.md, then a second, deeper round targets gaps.
- Alternatives: one sequential researcher (too slow, less breadth); finer split (more overlap/merge cost).
- Reversible: yes.

## D-003 — Deployment path deferred until a deployable build exists (2026-11-13)
- Evidence: repo has a single branch `claude/new-session-k41b2n` (no `main`). Enabling GitHub Pages (Source = GitHub Actions) is a repository setting this session cannot change through its tools.
- Decision: build a Pages workflow that deploys on push; create `main` via PR when the first playable build passes gates; document the one-time Pages settings click in NEEDS-AHMAD.
- Reversible: yes.

## D-004 — No employer-sourced data in the model, even if public (2026-11-13)
- Context: Research round 1 (topic 05) cited the alfanar public MV cable catalogue. alfanar is the owner's employer; the brief forbids anything from any employer.
- Decision: alfanar documents may remain in research notes only as a flagged cross-check; the game model must take every value from non-employer sources (NKT, Nexans, Top Cable, Eland, Schneider, ABB, standards). Round 2 must supply replacements.
- Alternatives: use it since it is public (rejected — rule 5 is about avoiding any appearance of using employer material).
- Reversible: yes.

## D-005 — Golden tests store published results, not third-party input files (2026-11-13)
- Evidence: IEEE PES test-feeder files say "All rights reserved" with no open licence; MATPOWER excludes its case files from its BSD licence [PF-01, PF-09].
- Decision: The repo contains (a) our own original networks, (b) short published *result* values with citations (facts used for comparison), and (c) where an input network from a paper is needed (e.g., Baran & Wu 33-bus line/load table), it is re-typed from the published paper as numeric data with a citation, treated as factual data — and flagged in VALIDATION.md. Raw .m/.zip/.xls files are never committed. Cross-validation with pandapower (BSD-3) happens offline/dev-only.
- Alternatives: commit raw files (licence risk); skip published cases (loses validation).
- Risk/uncertainty: whether numeric tables from papers are protected is a legal question we cannot settle; impact is small and reversible (remove the fixture).
- Reversible: yes.

## D-006 — Saudi parameters default to SEC public documents, labelled by edition (2026-11-13)
- Decision: Network defaults follow SEC DPS 2004 / Grid Code 2021 / SDMS specs (13.8 kV, 60 Hz, open loop between grid stations, 50 % loading, ≤7.5 km to NOP, 3×300 Al XLPE, package substations 500/1000/1500 kVA Dyn11, RMU 400 A 21 kA 1 s). Where SEC data is not public (NER value, FPI settings, crew times, UFLS table), values are labelled **assumption** in Model notes, and made scenario parameters.
- MV earthing default: low-resistance earthed (SEC has an NER spec, 57-SDMS-01) with an assumed limit chosen in FIDELITY.md; solid earthing is selectable.
- Operational procedure (halving by customers, backfeed via NOP, re-energisation delays, duty counts) follows documented UK DNO practice (SSEN), labelled as such, because no SEC operating manual is public.
- Reversible: yes (data tables).

## D-007 — Ten departments as gates (2026-11-13)
- See docs/org/README.md for the list and rationale. Merged Performance into Engineering (physics cost negligible per PF benchmark); added Safety & Integrity (operational content risk); omitted marketing/community (no server).
- Departments run as CI checks + fresh-context review subagents. Reversible: yes.

## D-004a — Employer rule extended (2026-11-13, after review R1-02)
- No values from the owner's work knowledge, type-test reports, supplier data/TCCs, tenders, or customer-internal (SEC) documents. Only publicly posted documents (e.g., SEC specifications published on se.com.sa) are allowed. NEEDS-AHMAD must never ask for data.

## D-005 (revised, after review R1-05/R1-06) — Golden-test data
- Supersedes D-005 (c). Committed golden tests use: (1) textbook/vendor worked examples (published numbers, cited); (2) **our own authored feeders**, cross-checked offline with pandapower *code* (BSD-3) on *our* data — these are the primary power-flow golden tests; (3) the 33-bus case only via a **test-time fetch** of MATPOWER `case33bw.m` from its public repository (never committed); expected values labelled [D]+[S]. The 1989 paper is not re-typed (not read; known inconsistency).

## D-008 — Scoring keeps safety separate from performance (2026-11-13, after review R1-03)
- Re-energisation guards (delay, staff exclusion, duty limit, risk-assessment step) are hard gates in Night Shift; a separate safety & asset record is shown and cannot be traded for CML. Any recorded violation removes stars.

## D-009 — Transformer thermal parameters from SEC 51-SDMS-04 Rev.02 (2026-11-13, after review R1-10)
- Δθor 45 K, hot-spot 98 °C at rating with 35 °C design temperature ⇒ Δθhr 18 K [D]; R from SEC max-loss table; IEC 60076-7:2005 exponents and time constants. Validated against the SEC emergency-loading table as a one-sided check. Alternatives rejected: IEC normal-ambient defaults (would predict ~76× ageing on Riyadh afternoons — not representative of SEC units).

## D-010 — Versioned seeds and links (2026-11-13, after review R1-15)
- Every seed/share/replay carries `v=<engine+data version>`; a model changelog maps changes to source IDs; old links show a notice when replayed on a newer engine.

## D-011 — v1 cut line (2026-11-13, after design review D3-21)
- Adopted the reviewer's cut line (REVIEW-phase3.md §F) with one change: **tee-off fuse operation and transformer tee-off faults are also cut**, because no fuse time-current curves were sourced (the lead caught an unsupported "digitised curves" claim in its own FIDELITY draft).
- Above the line (v1): dmath/PRNG; topology; per-island power flow; full SC (4 types, Zf, NER/solid, C0, rest-of-bus C0); IEC + DT source-CB protection with travel integral; FPIs (earth-only/3-ph, latch, reset, [A] reliability); conductor & screen I²t; cable steady rating 35/40 °C; CLPU [A]; crews; reliability log (Ofgem 3-min + IEEE 5-min CML); Night Shift with training (3 faded faults), daily, free play, Easy/Normal/Hard, evidence sources, safety model, end state with permit, reference bot + oracle; replay URLs; results timeline; Model notes; glossary; AR/EN; themes; keyboard; phone ring view; CI; Pages.
- Below the line (v1.x, absent from v1 UI — not placeholders): transformer thermal (Heatwave), IEEE curves, CT saturation, self-powered relays, switchgear derating, fuse operation, tee-off faults, SAIFI/SAIDI system display, 69-bus golden, Expert, evolving/second faults, career, home district, phasor views, audio beyond one chime, PWA, paralleling, Live shift.
- Evidence: reviewer's scope analysis; measured progress (engine core + 3 golden suites done in ~1 h).

## D-012 — Two review agents per release instead of ten passes (D3-30)
- Gates still exist; CI covers Engineering/Localisation key coverage; two independent agents cover the rest. Reversible.

## D-013 — Dense LU kept for v1; versioned builds for long-lived links (D3-23, D3-25)
- Measured LU cost (n=80: 0.40 ms) is within budget for v1 island sizes; sparse ordering deferred. Release tags build into `/v/<n>/`.

## D-008a — Safety scoring clarified (D3-11)
- Pre-switching checklist verified by the engine (not a click-through); blocked attempts are logged as near misses (no star loss); stars are removed only by events that actually happened (energising a section with an unattended damage report; exceeding switchgear duty).

## D-014 — Remaining design-review findings
- D3-01..D3-07, D3-09, D3-12..D3-20, D3-22, D3-24, D3-26..D3-29: adopted as written into GDD v2 / FIDELITY v2 / ARCHITECTURE v2 / charters. None rejected. D3-13 LBS making-class counts and D3-17 rest-of-bus C0 remain [A] pending sources.

## D-015 — Release review 2 (playtest) resolution (2026-11-13)
- Fixed: G-01 replay double-advance (regression test `tests/unit/replay.test.ts`); G-02 keyboard focus (lowercase `tabindex`, feeder breakers in the switching-points list; e2e keyboard test); G-03 protection settles within 5 s of any action; G-04 1-based crew numbers; G-05 checklist confirm disabled until all items pass, focus trap and Esc; G-06 stage-based training hints incl. repair and return-to-normal; G-07 quiet advance capped at 30 min; G-08 repaired state; G-09 read-but-dark FPI marker ○; G-10 non-sticky header on phones; G-13 SCADA reads show flag timestamps or "predates this shift"; G-14 earth closes when the crew finishes and prove-dead is required; G-15 Arabic template digits normalised (Arabic-Indic applied by setting); G-16 units/share text localised; G-17 wording (مُفعَّل, أقفِل); G-18 IDs wrapped in <bdi>; G-19 44 px targets and labelled sound toggle; G-20 breaker IDs shown beside grid stations with a hit area; G-21 duplicate breaker label; G-22 locked switches hide close buttons, CML 3-min note, "permit issued/cancelled", earth-only sentence only when relevant; G-23 notes table scrolls with readable values.
- G-11 handled with release review 1 (P-01 fault-type mix).
- **G-12 (overload had no consequence):** ★★★ now also requires minutes above cable rating ≤ the reference strategy's. CML stays a pure regulatory metric. Relays still do not trip below their 400 A pickup — that is physically correct; managing overload is the operator's job.
- Deferred to v1.x (ROADMAP): compact replay encoding (G-22), Hard always 15:00 summer (variety comes with the condition-of-the-day rotation), stronger par on Easy.

## D-016 — Next mode is Grading (relay chain), not Heatwave (2026-11-13)
- Evidence: in the v1 network model, moving normally-open points does not change transformer load (each transformer serves its own customers), so a Heatwave mode would need LV load-transfer or demand-response modelling first (D3-14 observed the same). The transformer thermal engine is built and validated (VALIDATION §3b) and waits for that.
- Grading uses only validated parts (IEC curves, short circuit) plus sourced constraints (CTI 0.25–0.4 s, inrush 12×In 100 ms, pickup above load). Fuse curves remain unsourced, so the chain uses a breaker-type RMU tee-off (SEC 32-SDMS-04).
- Reversible: yes.

## D-017 — Condition-of-the-day rotation for the daily (2026-11-13, D3-04)
- Seven conditions cycle by UTC day: standard, solidly earthed district, heat (40 °C ground, 15:00 summer), one crew, SCADA comms trouble, stale indicators, digger strike with damage report. Each is a generator override; every condition is gated by the reference bot finishing 20/20 seeds (tests/property/nightshift.test.ts).

## D-018 — Grading review fixes (2026-11-13, docs/qc/REVIEW-grading.md)
- GR-01: margins now checked at the close-in feeder fault (busbar level: feeder vs incomer) and at the RMU tee-off side (cable-end level: tee-off vs feeder).
- GR-02: LV-terminal faults are no longer scored for speed; the tee-off must take ≥ 0.4 s there (LV discrimination [A]) and ≤ 2 s (transformer withstand, SEC 51-SDMS-04 [V]).
- GR-03: high-set must be ≥ 1.3 × max LV fault (no reach through the transformer).
- GR-04/GR-12: LV minimum = LV earth fault seen as 1/√3 through Dyn11 [D]; minimum cases use 0.5 × S″k (one grid transformer out) [D].
- GR-05: number fields commit on change, no per-keystroke clamping. GR-08: Arabic "incomer" = قاطع الوارد, bidi-isolated reference line. GR-09: score named "relay operating time". GR-11: duplicate/∞ messages fixed. GR-13/15: CT simplification and greedy (non-optimal) reference stated in the UI.
- **GR-06 partly rejected with reasons:** a backup ≤ 2 s rule is enforced for MV faults; for LV-terminal faults on small transformers it is physically infeasible with inverse-time feeder relays (fault current ≈ feeder load, e.g. 445 A vs 300 A for 500 kVA), which is exactly why the tee-off breaker is the transformer's protection. Stated in-game.

## D-019 — v2 player experience: guided first lesson, tiered hints, solution player, readable mimic (2026-11-20)
- Trigger: the owner, an electrical engineer, could not work out how to play v1 and found the visuals cheap. Research: research/13-onboarding-ftue.md (FTUE, hints, solution replays), research/14-graphics.md (rendering, art direction, assets).
- **Lesson 1** (`#/tutorial`, src/ui/tutorial.ts): first launch goes straight into a 3-minute guided incident. One action at a time, target spotlighted, everything else softly dimmed; off-step actions are explained, not executed. Jargon (FPI, NOP, isolated) is named after the player has used it.
  - **Rejected from the research note:** "close the NOP first for a win in 60 s". It would re-energise the fault from the other station. The lesson keeps the safe order: read indicators → isolate both ends → re-close the breaker → close the NOP. First homes return after about 5 clicks.
- **Goal line** always states the current phase (locate / isolate / restore / make safe / repair / return to normal) from the player's own evidence; it never reveals the hidden fault.
- **Tiered hints** (src/ui/hints.ts): 1 where to look, 2 why (principle), 3 exact next step (may use the true fault; caps the shift at ★★), 4 watch the solution (caps at ★). Tier 3 includes sectionalising by trial closes, dead switching before a breaker trial close (P-09), damage reports first, and backfeed overload handling. Gate: following tier 3 alone finishes 120/120 seeds with zero safety star-events (tests/unit/hints.test.ts covers 36).
- **Solution player** (src/ui/Demo.tsx): the reference strategy replayed like a narrated video (captions AR/EN, pause, step, 1×/2×, take over from here). Generated from the deterministic engine, so it always matches the incident. Stated limitation: it plays from the start of the incident, not from the player's current state. Demo sessions never write scores.
- **Readable mimic** (NetworkView v2): glowing live cables with moving current dashes in the supply direction, homes that light or go dark, single-line switch symbols, indicator flags, trucks, a legend; custom icons replace emoji. Phones get a vertical layout. The 3D view (research/14) is phase 2.
- Reversible: yes. Engine unchanged; replays and determinism unaffected (help use is not part of the action list).

## D-020 — Arabic narrated explainer video (2026-11-20, owner request)
- 4-minute 1080p video: what the game is, why it is useful, a full walk-through of Lesson 1, hints, the solution player, other modes. First published on the old hub under `grid-shift/about/`; since 2026-11-20 the video is on the game's page https://ahmadnayfeh.com/apps/grid-shift/#video (D-021), linked from the game's home.
- Pipeline (video/): `script.json` (narration) → per-scene TTS → `stage.html` (animated infographic scenes + the real game in an iframe, driven step by step) → CDP screencast in real time (`record.cjs`) → ffmpeg (`encode.cjs`) with sentence-level captions (burned in + WebVTT).
- **Voice:** Microsoft Edge neural voice ar-SA-Hamed via the `edge-tts` client. It was the only natural-sounding free Arabic voice reachable here. Licence caveat: the terms for using this online service outside Microsoft Edge are not clearly published (recorded in NEEDS-AHMAD §5). Rejected: Piper ar_JO "kareem" (base voice trained on the Blizzard-2013 Lessac data, non-commercial research licence; Arabic dataset licence not found), Meta MMS-TTS (CC-BY-NC). The page states the narration is synthetic.
- Verification: Whisper (small) transcription of every clip matched the script; station letters "A/B" were respelled after the check. Frames of every scene were inspected.
- Reversible: yes. Re-recording with a human voice needs only new audio files (same script, `node record.cjs`).

## D-021 — Game moved to ahmadnayfeh.com (2026-11-20, owner request)
- The owner retired the hub repository `Ahmad-Nayfeh/Ahmad-Nayfeh.github.io`. The game now runs at https://ahmadnayfeh.com/apps/grid-shift/app/ and its information page (with the explainer video) is https://ahmadnayfeh.com/apps/grid-shift/ (Arabic: https://ahmadnayfeh.com/ar/apps/grid-shift/).
- Changes: the home screen's explainer link is `../#video` (was `./about/#video`); `scripts/deploy-site.sh` publishes `dist/` to `public/apps/grid-shift/app/` in `Ahmad-Nayfeh/ahmadnayfeh.com`; the old `about/` page is no longer published (its text lives in the site repository, `content/apps/details/grid-shift.ts`); in-game document links use `blob/HEAD` of this repository instead of the working branch name.
- No migration of saved progress (local storage is tied to the address; there were no players). No compatibility layer for the old address.
- Full record, testing and what still waits for the owner: docs/site-move.md.
- Reversible: yes.

## D-022 — Project documents published with the game; repository can be private (2026-11-27, owner request)
- The owner wants this repository private. The game's Model notes and About screens linked to five documents here (FIDELITY, VALIDATION, DECISIONS, SOURCES, SYNTHESIS), which would break.
- `scripts/build_docs.mjs` (marked, MIT) renders those five files into `public/docs/*.html` at build time; they ship inside the game folder and are served at `https://ahmadnayfeh.com/apps/grid-shift/app/docs/`. The in-game links use `./docs/<NAME>.html`. Links from those pages to other project files are shown as plain text. `npm run build` and `scripts/deploy-site.sh` both run it; `public/docs/` is generated, not committed.
- E2E test: every in-game document link answers 200 and no in-game link points to GitHub.
- Consequence once private: the forwarding page at this repository's own Pages address stops (Pages on private repositories needs a paid plan); nothing links to it.

## D-023 — Realistic 3D city view (2026-11-27, owner: "REALITY graphics")
- New default view when WebGL is available (`src/three/city.ts`, lazy chunk ~147 KB gzip; the main bundle is unchanged). The 2D mimic stays one tap away ("Diagram") and is the fallback without WebGL.
- Night district built from the scenario: 50 m street grid; Riyadh-style plastered villas with boundary walls and apartment blocks, glass windows with frames, rooftop water tanks and AC units, palms, parked cars, mosques, gardens, empty lots; street lamps with light pools; RMU + package-substation kiosk on a plinth at each site; walled grid stations with power transformers; crew trucks with beacons.
- Engine link: every building and street lamp belongs to its nearest RMU, so a blackout is the real one — windows and lamps go dark (with a short flicker) where `isEnergised` is false; the surrounding city (other feeders) stays lit. Cable routes run along the streets: glowing with moving current when live, grey when dead, red pulse on the cable the player's evidence has located, green when earthed.
- Labels are HTML (Arabic shaping, spotlight, keyboard); a tap on a label or on equipment opens the device card. Seeded scenery RNG; render layer only.
- Assets: CC0 only (ambientCG textures, Poly Haven night sky) — `public/assets3d/LICENSES.md`. All models are built in code.
- Quality: high (shadows, ambient occlusion, bloom) on large screens; low on phones; `gs.q3d` overrides.
- Honest limit: this is a realistic *aerial night* look built from procedural geometry; close-ups are clean but not photographic (no hand-modelled assets).

## D-024 — Lesson voice, sound design, moving crew trucks (2026-11-27)
- Lesson 1 is narrated in Arabic: one short clip per step (`public/voice/ar/l1_*.mp3`, script `video/lesson1-voice.json`, same voice and caveat as D-020), played when the step starts; a speaker button in the lesson card turns it off (`gs.voice`). Off-step taps get a short spoken "not yet".
- Synthesized sound effects (no files): breaker trip, switch clunk, indicator read, power restored, blocked action. All respect the mute setting.
- 3D: one truck per crew drives along the street grid to its destination and back to base (animation only; the engine's travel times are unchanged).

## D-026 — SCADA tab and realism batch 1 (2026-11-27, research rounds 1–3: research/15, 16, 17)
- SCADA tab: standing alarms for the network and the RTU point list of the selected automated RMU, with SEC's IEC object addresses (32-SDMS-12 Rev.1 App. 2), derived from the live simulation; a switch shows the same points from the RMU/RTU side (DI/DO) and from the SCADA side (status/control). Derivation assumptions are listed per point.
- 3D: MSAA on the post-processing target (the canvas flag did not apply, R17-21), SMAA on the low tier; equipment to SEC dimensions and colours (unit substation ≈2.4×1.8×2.2 m, RMU 1.5×1.1×1.7 m, RAL 7035, danger plates, yellow/black RAL 1018 bollards with 183 mm stripes); SEC position flags (ON red, OFF green, EARTH yellow) driven by the simulation; LED/sodium street-lamp mix with glare halos; instanced night traffic with head- and tail-lights. AgX tone mapping was tried and rejected (washed-out night); ACES kept.

## D-027 — One integrated game: control room, work orders, design review, inspection, codex (2026-11-27)
- Owner: "one game, not separate games — life is integrated". The RMU Workshop screens were folded into the main game; `#/workshop` now opens the codex.
- Home = control room: XP, certifications (Operator I, Switching, Inspector, Design reviewer, Protection) and one work-order inbox: incidents, lessons, SLD design reviews, RMU inspections, protection settings (the grading mode), the daily shift (research/16 C patterns: PCBS/CMS inbox, MSFS certificates, KSP persistence).
- Design review (`src/career/`): IEC-style SLD with clickable units/settings; 10 cases built from research/17 §4 (M1–M8, M11–M16); feedback states rule, consequence in the network and source with label. A wrong approval puts an incident into the inbox (the design carries into operation). Cases are teaching drawings, not utility designs.
- Inspection: the same city (lesson-2 district, before the fault), nameplate to SEC 32-SDMS-01, functional-unit SLD (LBS–CB–LBS), RTU point list, three questions.
- Codex: 26 sourced cards (research/15–17) unlocked by doing, plus the system journey.
- Fix: finishing lesson 1 is now recorded (it ends at restoration, so the shift-complete hook never ran).

## D-028 — Owner feedback on the flat diagram and phone inspection (2026-11-27)
- Owner (phone screenshot): the flat ring diagram was cramped and unclear ("many squares stuck together"), and the inspection page showed it instead of the real equipment.
- Inspection now always opens the 3D city when WebGL works and flies to an inspection distance (the RMU, kiosk, SEC flags, plates and bollards fill the view). Phone overflow fixed.
- Flat diagram v3: one clear card per RMU with both ring switches inside it as large indicators (filled = closed, hollow orange = open, green ring = earthed), one house + count per RMU, no squares on the cable, no cable labels.
- Everyone who had switched to the diagram is moved back to the 3D city once (`gs.viewV3`); the diagram stays one tap away.
- Cable overlay in 3D made thinner and lower (it read as a large glowing pipe up close).

## D-029 — Finishing pass (2026-11-27)
- Solution player in the 3D city: the camera flies to the site of every step (the city is rebuilt only when the district changes).
- Remote commands use select-before-execute (SEC smart RMU, R15-03 §5.1.4–5.1.6), outside lesson 1.
- City: apartment balconies; ground-floor shops with lit Arabic signs that go dark with their feeder; faint lamp haze cones shown only near the camera; frame-time probe drops AO/shadows/DPR on slow devices.
- 3D labels level of detail: far away only the RMU number shows (red = no supply), so labels never pile up.
- Site page (ahmadnayfeh.com/apps/grid-shift/): new features and screenshots; the explainer video is labelled as showing an earlier version.

## D-030 — Full review and polish (2026-11-27)
- Owner: review every part and improve graphics and texts "dramatically, everywhere".
- Texts: every Arabic and English string reviewed (natural Arabic, shorter, consistent terms); codex inrush card states 10× (SEC utility practice) vs 12× (vendor) with sources; lesson-1 voice clip `l1_read` re-recorded.
- Interface: styles rewritten ("control room": graphite base, amber accent); IBM Plex Sans Arabic + Plex Mono are bundled (OFL, no Google Fonts requests).
- 3D city rebuilt (`src/three/` split into kit, textures, sky, world, equipment): one shared light map for lamps, shops and gates (pools fall on facades, no white blobs), recessed windows with frames and mashrabiya, villa walls and gates, lane markings, crossings, medians with palms, LED arm lamps, moon, stars and ground haze, detailed RMU and kiosk with state-driven flags, grid-station transformers and gantries, new vehicles. All procedural; no new asset files (CC0 only, see public/assets3d/LICENSES.md).

## D-031 — Android app «تيّار · Tayyar» (2026-11-27)
- Owner: a professional Android app (APK) of the game, published on the site, with a better name than Grid Shift. Name chosen by the owner from proposals: «تيّار · Tayyar». The displayed name changes everywhere; URLs (`/apps/grid-shift/`), routes and saved progress keys (`gs.*`) stay, so no link and no progress breaks.
- Build: Capacitor 7 (MIT), the web build bundled inside the APK, so the app works offline. Package `com.ahmadnayfeh.tayyar`, minSdk 26 (Android 8), target 35. Native layer `src/native.ts`: back button walks back through the screens and leaves the app on the home screen, dark status bar, splash hides on first draw.
- "Sync with the site" (owner's choice): (1) content — the app reads `https://ahmadnayfeh.com/apps/grid-shift/latest.json` (the site's existing APK convention) and offers the newer APK when one is published; (2) progress — a manual transfer code in Settings (no accounts, no server, no personal data).
- Signing: release key generated for the owner, kept OUTSIDE the repository (NEEDS-AHMAD §8). `scripts/build-apk.sh` builds and verifies the signed APK; `scripts/deploy-site.sh` also publishes `tayyar.apk` + `latest.json` when `TAYYAR_KEYSTORE_PROPS` is set.
- Icon and splash: an open ring (a ring main with its open point) around a current bolt, amber on graphite; drawn in SVG (`branding/`), rendered to PNG with Chromium.
- Not verified: running on a real phone or emulator (no KVM in the build container). Verified: apksigner (v2 signature), aapt2 badging (name, package, version, permissions = INTERNET only).
- Site placement (owner, same day): Tayyar now has web + phone, so it is listed with Munazara and Voxa under "Web and phone, in sync" (the group note no longer says "one account", which Tayyar has not). Page laid out like Munazara's: APK as the main button, the browser as the second, its own page look (`app-theme-tayyar`), screenshots retaken from the current version.

## D-032 — Identity: one app «تيّار», two rooms (2026-12-04)
- Owner brief: grow Tayyar into a platform of interactive labs plus the game, sharing one engine. Research rounds 1–3 (research/REPORT.md) and two plan reviews (research/REVIEW-plan-*.md).
- One brand; «غرفة التحكم» (game) and «المختبر» (labs); tabs غرفة التحكم · المختبر · الموسوعة · الإعدادات. Reason: D-027 "one game"; product evidence in research/28 §3.
- Nothing is locked; the existing locks get OR-routes. Start mode (طالب / جديد في التوزيع / مهندس) only changes the recommended order; inferred for existing players. Reason: research/25, 28 §2 (no studied product gates competent users).

## D-033 — Engine: one shared engine, game physics frozen (2026-12-04)
- Every new engine behaviour is opt-in and defaults to today's output bit-for-bit; a pinned baseline is committed before any engine edit. Reason: engineer review E1–E4 (game networks do contain transformers; current hash tests cannot see drift).
- Transformer SC is built in per-unit with Dyn11 ±30° sequence shifts (E2).
- Game physics is frozen for this build; known simplifications (rating check on min case, grading fake-cable transformer with 0.5·S″k min, ampacity40C) are labelled in the labs and collected for one planned ENGINE_VERSION bump (E5, E11, E14).
- Fuses split: MV back-up illustrative; LV gG gate box only (the illustrative formula cannot pass the gG gates, E6). Grading check sweeps the current range (E9).
- «لماذا؟» payload = replay prefix through GameSession, tolerance ±1 ms + breaker time (E10).

## D-034 — Platform conventions (2026-12-04)
- Western digits for every quantity in the whole app (the game too); kV/A/s/ms in readouts; acronyms (RMU, IDMT, TMS, CT, NER, FPI, SCADA) allowed in Arabic. A term decision table comes before lab 1; owner signs it off. Reason: research/23 §4.2; teacher review T11.
- Formulas: TeX → MathML at build time (Temml in Node), 0 KB math runtime. Draft 1's lazy runtime was reversed: Temml runtime is 59 KB gzip and the entry chunk has 11 KB headroom (E16).
- Progress v2 `gs.p`: idempotent merge migration at every start; TY1 import merges and never deletes; TY2 export; Mastered deferred (teacher T10, engineer E15).
- Budgets and all gates run inside deploy-site.sh.

## D-035 — Links built with each lab (2026-12-04)
- A lab does not ship without its «لماذا؟» kind, «في الشبكة», codex card and game addition. Integration (next-step card, inbox kinds, lab XP, bridge card) is in the platform round. Reason: teacher T2.
- «لماذا؟» answers inline on the results screen first; priority gradingCheck → tripAgain → overload; `trip` is optional curiosity (every shift starts with that trip). Reason: teacher T4, research/25 §2.5.

## D-036 — Lab order (2026-12-04)
- Build order: idmt (kit pilot) → sc → 3ph → power → tx; labs 6–10 only after the core passes all gates. Learner order is separate, per start mode. Reason: engineer E20, teacher T3.

## D-037 — Lab structure (2026-12-04)
- Each lab begins with a content spec (docs/labs/<id>.md): objectives → skills, ≥ 5 wrong-answer models, worked example on the game district, typed challenges, quiz templates; trace gate. Reason: teacher T1, T8, T9, T13.
- 3-step flow جرّب → افهم → تحقّق; «للمتقدمين» and «في الشبكة» are sheets; formulas end «افهم». Challenges are predict-then-set or entry-with-attempts; slider wiggling never counts as evidence. Reason: teacher T5–T7.
- A think-aloud with real students cannot happen in this build: owner task; labs carry "not yet tested with learners" until then.

## D-038 — Plan converged (2026-12-04)
- Three review passes on PLAN.md: engineer (20 findings), teacher (20), then an independent convergence check of rev 2 (2 Critical, 5 Important, 5 Minor). The convergence check's Critical items were text-level (replay path vs import rule; payload missing mode/training/date). All of them are applied in rev 2.1, and no finding changes the architecture. Criterion met: the last review asked only for text fixes, so the plan is treated as converged and the build starts.
- The replay for «لماذا؟» always runs in ghost mode, so it can never overwrite a player's scores.
- Progress merge rules are set per key family (lower CML and grading score are better; sets are unioned).
- Gates are split into automated (deploy refuses to publish on failure) and a manual signed checklist.

## D-039 — Progress: keep the gs.* keys, merge on import, no TY2 (2026-12-04)
- Plan §5 proposed one envelope `gs.p` with a migration from the 13 old key families, dual-writing for one release, and a new `TY2.` code. Replaced by a simpler design with the same guarantees:
  - Game data stays in its current keys.
  - New platform data gets its own keys in the same namespace: `gs.lab.<id>`, `gs.skills.<id>`, `gs.mode`, `gs.why`. Each new value is JSON with `updatedAt` and its own `v`.
  - Importing a code **merges** by key family (`src/career/merge.ts`): the better result wins, sets are unioned, the newest lab record wins, and nothing is deleted. It used to delete every gs.* key.
- Reasons:
  - With no migration there is no dual-write and no window where an old tab writes keys a one-time migration never sees (E15).
  - `TY1.` keeps working both ways with old APKs and old web tabs, which removes N11.
  - The game writers stay untouched (less regression risk).
- Bugs fixed in the same change:
  - lesson stars are now best-of (they were overwritten, `session.ts`);
  - a passing grading now records `complete('grading', 20)`, which was never recorded, so the protection job never paid;
  - the results text now says the feeder breaker *measured* the phase and earth currents (it was mislabelled "fault current"), with A instead of «أمبير».

## D-040 — Zero-sequence cable resistance at end temperature (validation finding D-1)

The pandapower cross-check (`validation/check_sc.py`) showed minimum-case earth-fault currents 5.9–6.3 % above pandapower. Cause: the engine heated only R1/R2 of cables; IEC 60909-0 §7.1.2 heats line *and return* conductors, so R0 must scale too.

Decision: in the labs' per-unit path, an explicit `thetaEndC` now scales R0 by the same factor 1 + 0.004(θe − 20). Without `thetaEndC` that path keeps the game convention, so it still equals the game path, and the frozen game path (rOp on R1 only) is unchanged; the pinned baseline proves this. The game difference stays listed as known D-1 in the cross-check and in the "simplified" list. Labs that teach minimum earth-fault currents must pass `thetaEndC`.

## D-041 — Defaults for the open questions in the lab specs (owner can overturn; docs/NEEDS-AHMAD.md §9)

The pedagogy specs (docs/labs/idmt.md, sc.md, docs/terms.md) left 13 questions. Work must not wait, so these defaults apply until the owner answers:
- Terms: «التعادل» for neutral (game wording); «قضيب التوزيع»; «تيار العطل المارّ» for through-fault; «مرحّل» in all text.
- «تيار الضبط Is» replaces «تيار الالتقاط» everywhere, game included (one term across the platform; the meaning does not change).
- Curve names follow the game: SI «عكسي قياسي», VI «عكسي جدًا», EI «عكسي للغاية».
- Badge «تطبيقي · فوق FE»; the standard's name is in the sheet that opens on tap.
- Trace gate: lab and practice quiz templates both count as quiz items.
- The IDMT lab adds a hypothetical tee-off relay T on «شبكتك»; the game does not get tee-off relays in this build.
- The lab draws the 1.1·Is band itself; the engine stays as is (game physics frozen).
- CTI 0.30 s includes the breaker: the margin formula is t_up − t_down ≥ CTI (no t_CB added); W-05 in idmt.md.
- PLAN §3.1 wording: an SLG with NER gives "about 1 kA or less, falling with distance" (855 A at 2 km, 619 A at 7 km).
- Out of this build: a date/condition parameter for replay links; CT-ratio practice item P3 stays in «للمتقدمين» only.

## D-042 — Game strings follow the unit and term rules (terms.md §C)

Arabic game text now writes units in Latin (kV, kVA, MVA, kA, A, s, ms, km) after Western digits, uses «تيار الضبط» for the setting current, «مرحّل IDMT» in the glossary, and «مقاومة تأريض التعادل (NER)». Prose that names a unit in words («0.1 ثانية») stays as prose. The digits setting stays as it is: Western digits by default; a player who explicitly chooses Arabic-Indic digits gets them in all game text (their own choice; the labs always show quantities in Western digits). No physics or rule changed; the pinned baseline passes.

## D-043 — Lab kit after the independent IDMT review (research/REVIEW-idmt-lab.md)

The review found 2 Critical and 16 Important items. Fixed in the kit and the IDMT lab:
- R-1 (JSX inside template strings shown as text) and R-2 (unrounded TMS in Q1). The e2e tests now fail on `$<`, `<Rx`, `{S.`, `NaN`, `undefined`, long float tails and duplicate ids in the page text.
- Evidence (I-1, I-2, I-4, K-5, K-6): each item records evidence once per learner (`recordEvidence(skill, ok, item)`, list in `gs.evItems`). Grading passes count only within one TMS step of the optimum; C4's lamps are judged on «افحص», not live. Quiz evidence is recorded per answer. Seeded items use a per-learner base and a persisted per-item counter (`itemSeed`), so a return visit shows a new instance. Lab steps stay mounted while hidden, so switching steps keeps entries.
- Challenge: English stem, per-entry tolerance in the wrong-answer map, an "accepted with a note" result (idmt Q2: one step high), and the solution after the first answer.
- FadedSteps: per-step tolerance; a full example opens one step at a time.
- Bidi runs include √, |, –, → and a trailing > (I>>); unit test of the run pattern.
- IDMT text: first mentions of IDMT and TMS, a «تحتاج هذا» refresher, M defined, the calculator note, the 1.1·Is band on every grading and family plot, C1 before the plot (predict first), advanced items 4 (textbook mixed curves) and 6 (CT ratio, no evidence), terms per terms.md (RMU, إبرة الإطلاق, مفتاح فصل الحمل, ينصهر, عكسي طويل الزمن, إعادة ضبط المرحّل, زمن التشغيل), E-4 (earth element trips first, not alone).

Deferred, with reason (Minor or larger than this round): complex R/X entry fields (K-4a; magnitudes are entered and the complex values are shown), a generic log/lin `Plot` (LinPlot was added instead), accessible data tables for plots (X-2), refined margin sweep (E-1, verdicts unchanged), digit grouping rule (A-5), teacher presets and the exam badge slot (K-10).

## D-044 — Short-circuit lab build choices (docs/labs/sc.md)

- Three screens are a choice row inside «جرّب»; `?screen=2|3` opens a screen directly.
- Screen 1 E2 (3 km) shows Z_Q, Z_L and |Z|; its last step is challenge C2 with the W-01…W-04 map (the spec says E2's blank is C2's first attempt). Screen 3 E2 (1000 kVA, 3 km) blanks the base change and the LV sum; its last step is C8 with the W-07…W-10 map.
- C1 hides the curve beyond 2 km until it is solved or the learner asks to see it.
- No «لماذا؟» link into this lab yet: the game's evidence panel links trips to IDMT only. Listed in PLAN as a later link.

## D-045 — Round-2 review of the labs (research/REVIEW-round2-labs.md)

- N-1 (Critical): all three lab steps were displayed because `.lab-body { display: grid }` overrode `[hidden]`. Fixed; an e2e test asserts one visible step per lab.
- S-C1 (Critical): the sc note said c = 1.05 and KT = 0.963 "nearly cancel". Wrong: KT < 1 lowers the transformer impedance, so both raise the LV maximum current (+5 % and +3.5 %). Text, spec and PLAN corrected; a unit test pins KT on > KT off.
- S-I1: C11 now offers the two named settings only (game call / IEC max case); KT is available in the max case only. The game call at the LV terminals equals the per-unit chain (33.14 kA), pinned by a test.
- S-I2: the SLG formula is |2Z1 + Z0| with Z0 = Z0Q + Z0L + 3Rn (3Rn no longer counted twice).
- S-I3: predict items (sc C1, C5, C9, C10) come before the plots and readouts that answer them.
- S-I4: per-unit refresher before screen 3, c defined before the toggles, KT named «معامل تصحيح المحوّل», English first mention of "fault level". Remaining Minor items stay in the review file.

## D-046 — Game routes: performance on weak or software-rendered devices

- Lighthouse (headless Chrome, simulated slow CPU) scored `#/play` 49: the 3D city drew through software WebGL. The first-run view is now 3D only when the WebGL renderer is a real GPU (`gpuGlOk()` in ThreeView.tsx rejects SwiftShader, llvmpipe, softpipe, "software", "basic render"); otherwise 2D. A player's own choice (`gs.view`) is never overridden after first run.
- In the 2D view, each live cable used an SVG Gaussian-blur filter that was redrawn under the flow animation every frame. It is now a static wide, faint halo line (same look, no filter).
- Result (3 runs each, same machine): `#/play?s=6` performance 91–93, accessibility 100; `#/daily` 87–90 (median 88), accessibility 100; labs 95+; home 94. Daily stays just under 90 in this lab measurement; the remaining time is the game's own start-up scripting. Recorded as a known gap, not hidden (docs/RELEASE-CHECKLIST.md).

## D-047 — Round-3 review of the labs (research/REVIEW-round3-labs.md)

- T-I1: `sinCosDeg` returned [−1, 0] for tiny negative angles (−1e-15 + 360 rounds to 360). The reduction now folds 360 back to 0; `atan2Deg` keeps (−180°, 180°]. Unit tests added.
- T-I2: the Latin-run isolation regex now covers Ω, φ, θ and ∠. A unit test runs every Arabic string of the three labs through it and fails on any Latin letter, digit or symbol left outside a run. "بالـ A" uses a no-break space so the unit never wraps alone.
- T-I3: predict first, enforced. On each 3ph «جرّب» screen the check items come first; the controls, the diagram and the readouts open only after every item has had one attempt (right or wrong), so first-try evidence measures prediction. An opened screen stays open (`gs.lab3ph.open.N`). The intro no longer states 400 V (C1's answer).
- T-I4: the neutral-current polygon labels Ib, Ic and In at the middle of their sides (the tips meet by construction).
- Minor items fixed now: Q1 "0 A" wrong answer, the "−0" axis tick, contrast of the greyed √3 shortcut, the game described as balanced except for unbalanced faults (SLG, DLG, LL). Other Minor items stay listed in the review file.

## D-048 — Round-4 review of the labs (research/REVIEW-round4-labs.md)

- Round-3 items T-I1, T-I2, T-I4 confirmed fixed; T-I3 partly.
- N-I1: long Latin runs (worked solutions) no longer forced onto one line: a run longer than 22 characters may wrap at its spaces (`bdi.k-long`); short runs such as «400 V» still never break. An e2e test checks for no sideways scroll at 360 px after answering.
- N-I2: 3ph C2 and C3 appear only after C1 has been tried (C3's stem names 400 V); screen 1 no longer shows total power (C7's answer, a screen-3 item).
- idmt C3 (review Minor, fixed because it records evidence): the fully worked E1 already showed the answer 0.287 s. C3 now asks the same fault at TMS 0.15 (0.400 s; the cap-missed answer 0.363 s is in the wrong map).
- Left as Minor (listed in the review): sc readouts can be set to an item's values by hand; the 3ph advanced sheet shows I0 for 100/80/60 A; no live announcement when a gate opens; template-function strings not in the bidi test.

## D-049 — Round-5 review (research/REVIEW-round5-labs.md) and lab freeze

- N-I1, N-I2 and the idmt C3 change confirmed fixed (no sideways scroll at 360/390 px on any step of the three labs; no 3ph answer visible before its attempt; C3 numbers recomputed in Python).
- N5-I1 (Important): a minus sign right before a number («−0.866·80») sat outside the LTR run and was drawn on the wrong side in Arabic, so the C5 solution read as a false equation. A run may now start with a sign when a digit follows; the bidi unit test fails on any sign left just before a digit run (checked: it fails on the old pattern). Browser check: in the C5 solution, «100» is left of «30» and «−0.866» keeps its sign.
- 3ph gate attempts now persist per screen (`gs.lab3ph.done.N`), so switching screens does not ask again (round-5 Minor).
- Convergence: no Critical or Important finding is open after this fix. The labs idmt, sc and 3ph are set `ready: true`. Remaining Minor items stay in the round 3–5 review files.

## D-050 — Power lab (`power`) built, not yet released

- Spec docs/labs/power.md (4 objectives `power.ac`, `power.pq`, `power.cable`, `power.pfc`; 13 check items C1–C13 with wrong-answer maps W-01…W-20 named by misconception M1–M5, N3, N4, N9, N11; faded worked example; 4 «تحقّق» items, 2 of them MCQ). Engine `src/engine/power.ts` (deterministic: arithmetic, sqrt, dmath only), cross-checked in `validation/check_power.py` (22 named cases, 340 comparisons, gate 6).
- The 0.95 lagging target is stated as a common utility requirement, and its Saudi value is cited from the public Distribution Code (June 2026) PC.5.2.5, re-read from the SEC-hosted PDF on 2026-12-04 (status V). The rule's scope is shown (MV customers; LV only where the operator requires it), and the lab says that on its LV case 0.95 is an exercise target. The 2022 tariff threshold (snippet-only) is not shown.
- Predict first as in `3ph`, tightened: each screen's items appear one after another, because a later stem or solution names an earlier answer (C11's stem keeps P = 850 kW, which answers C10). The worked examples in «افهم» use 1500 and 500 kVA cases so they never show C11's answer.
- Kit: the bidi run pattern now keeps µ, ω and ² inside runs («100 µF», «I²R») and takes a leading «+» with the number, like «−» (D-049). The bidi unit test covers the power strings and fails on µ, ω or ² left outside a run. Plot legends and axis labels are plain text in an LTR figure, so in this lab they are pure Arabic or put the Latin unit first.
- `ready: false`: the lab opens only with the developer flag until its independent review rounds (correctness, Arabic/pedagogy, accessibility) converge, as the other labs did (D-045…D-049).

## D-051 — 3D hygiene in the live city (EXPANSION §2 item 2, research/X2 §1.4)

- Photosensitivity (WCAG 2.3.1): the blackout flicker was `sin(t·40)` = 6.4 Hz; it is now 2.5 Hz (`src/three/anim.ts`), so at most 3 flashes in any second (unit test counts flashes; the old rate fails it). Under `prefers-reduced-motion` there is no flicker, fade, cable flow, fault pulse, beacon blink or traffic, trucks appear at their stop, and camera flights cut. The in-app motion setting (D-074) feeds the stage's `reduced`.
- Render on demand: frames are drawn only while something moves (light fades, trucks, a camera flight, control damping) and for 20 s of ambient motion (traffic, cable flow, beacons) after the last input or state change; then the loop stops and the last frame stays. Hidden tab, off-screen view (IntersectionObserver) and a lost context stop it too. `update()` redraws only when the scene's state key changes. The low tier has no ambient motion (battery saver).
- `preserveDrawingBuffer` removed: no feature reads the canvas back (no screenshot or share of the 3D view; tests use the page screenshot).
- Quality tier by GPU, not screen width (`src/three/tiers.ts`): the `gs.q3d` override (Settings now offers automatic / low / medium / high), else the renderer string and max texture size (software GL and weak mobile GPUs → low, unknown phones → medium, strong GPUs and desktops → high), then a 3-frame probe at start (render + 1-pixel read; median > 45 ms drops one tier, never raises). DPR cap: low 1, phones ≤ 1.5 on every tier, 2 only for high on desktops. Shadows 1024² on medium, 2048² on high; GTAO on high only; the low tier's SMAA pass is replaced by MSAA ×4 on the composer target. The software-renderer regex is shared with `gpuGlOk()` (D-046) through `src/three/gpu.ts`.
- `dispose()` frees every GPU resource (geometries, instance buffers, materials and all their textures, the shared light-map and window atlases, the environment, the composer's targets and passes) and releases the context. After dispose, `renderer.info.memory` reads 0 geometries / 0 textures (it left 1 / 42 before).
- The 1.27 MB night HDR (used only for reflections at intensity 0.1) is replaced by three.js RoomEnvironment through PMREM at start-up, tinted to moonlight (0.86, 0.92, 1). Same view, same intensity, SwiftShader screenshots: mean colour within 2 levels per channel of the HDR version, 4% of pixels differ by more than 16/255 (untinted RoomEnvironment: 8%; no environment: 54%). The file and its licence line are removed.
- Measured (SwiftShader, `#/play?s=6`): idle frames over 1 s after settling: 0 (before: the loop never stopped; 30 render calls per second). City chunk 212.8 → 173.8 KB gzip (HDRLoader and SMAA gone). Entry 125.1 → 125.4 KB (the shared regex module and one Settings label).
- Not done here (later step): three.js r180 → r187 upgrade (PCFSoftShadowMap, Clock and RoomEnvironment/PMREM changes; research/X2 W9), behind the new 3D tests.

## D-052 — Reusable 3D kit; the city moved onto it (EXPANSION §2 item 2, research/X2 §3)

- `src/three/stage.ts` (`Stage`): renderer (WebGL 2, antialias, no preserveDrawingBuffer), GPU tier and DPR cap (tiers.ts), tone mapping (Neutral by default for equipment scenes; the city keeps ACES for its night mood), on-demand loop (`invalidate()` / `wake()` / per-frame callbacks that return "still moving"; hidden tab, off-screen host and context loss stop it; ambient motion window after input), resize, `roomEnv()` (RoomEnvironment through PMREM, optional tint), the start probe, `own()` for render targets and passes, and `dispose()` / `disposeObject()` that free geometries, instance buffers, materials, every texture they hold and the context.
- `src/three/controls.ts` (`CameraRig`): wraps three's OrbitControls/MapControls (touch and mouse as before) and adds keyboard control on the canvas (arrows orbit, Shift+arrows move, + / − zoom, Home frames all; left/right physical, not mirrored in RTL), eased `flyTo()` that cuts under reduced motion, and damping that keeps the loop alive only until it settles. camera-controls was not added: the own rig is about 1 KB and the existing controls already cover touch.
- `src/three/overlay.ts`: `Overlay.hotspot()` (HTML labels anchored in 3D, role=button, Enter or Space activates; Arabic shaped by the browser) and `TextAlt` (visually hidden state table + polite live region). The city now publishes a table (site, supply, switch positions, customers, crews) and announces "R1-3: supply lost / restored". Its strings live in the lazy chunk (`src/three/strings.ts`), not the entry dictionaries. The canvas is focusable with role=application and a key-help label.
- The city uses all four; its build, look and game logic are unchanged (same e2e results, same memory and idle numbers as D-051). Kit cost: about 2.4 KB gzip on the city chunk.
- Not done here: equipment-scene pieces of X2 §3.1 (materials, geometry helpers, cutaways, a tiered post module, a generic Preact `Scene3D` host): they come with the first explorer (EXPANSION item 3).

## D-053 — Review round 1 of the `power` lab (research/REVIEW-power-r1.md)
- P1-I1 (Important): the sign-convention note («inductive load → lagging») sat above the questions and answered C2. It now appears only when screen 1 opens; the e2e test checks that "lagging" is absent before the attempts.
- Minor items fixed because they touch evidence: the PF rule card (answers C12) moved inside the opened part of screen 4; C7's solution no longer gives 216.5 A (C8's first step); seeded Q3 now uses R and L where a 50 Hz answer is ≥ 8 % off, so it can no longer be accepted. Other Minor items stay in the review file.
- Physics: all keys and wrong-answer values recomputed independently in Python by the reviewer; 60 Hz confirmed for KSA; the Distribution Code PC.5.2.5 wording checked against the June 2026 PDF.

## D-054 — 3D chunks and gates (EXPANSION §3, research/X2 §3.7)

- `vite.config.ts` `manualChunks`: three.js core plus the add-ons every scene shares (controls, CSS2D, RoomEnvironment, utils) go into one cached `three` chunk; post-processing passes and their shaders into `three-post`; each scene's own code stays in its own lazy chunk. Measured (vite, gzip): `three` 141.4 kB, `three-post` 11.6 kB, `city` 24.9 kB (before: one `city` chunk of 212.8 kB). Entry unchanged at 125.4 kB.
- `scripts/gates.mjs` gains "3D budgets and entry free of three": exactly one shared `three` chunk ≤ 160 KiB gzip; `three-post` ≤ 20 KiB (bloom, GTAO, composer; research/X2 suggested 12 for bloom alone); any chunk that statically imports a three chunk is a scene and must be ≤ 40 KiB; no other chunk may bundle three.js (marker `THREE.WebGLRenderer`); the entry chunk must not reach a three chunk through any static import, and index.html must not preload one; `public/assets3d` ≤ 2 MB (now 0.42 MB). Checked against the old build: it fails it (three bundled inside `city`); and against an entry patched to import `three`: it fails it.
- Tests (`tests/e2e/three.spec.ts`, SwiftShader, about 4.5 min): the city renders (automatic tier = low on a software renderer; canvas focusable; state table has one row per label; one live region); the loop draws 0 frames in 1 s once idle, wakes on an arrow key and settles again; on the high tier with reduced motion a camera flight is a cut (≤ 3 frames) and the loop idles; the opening blackout flickers at ≤ 3 flashes per second by count and by frequency (animation time; a mutated 6.4 Hz build measures 6.7 Hz and fails), and under reduced motion levels jump 1 → 0 with no flicker; `dispose()` leaves `renderer.info.memory` at 0 geometries / 0 textures, also for the old view after a rebuild (one canvas left). Unit tests (`tests/unit/three-tiers.test.ts`) cover the tier table, DPR caps, the probe and the flash counters.

## D-054b — `power` lab converged and released in the catalogue
- Review round 2 (research/REVIEW-power-r2.md): Converged. Two Minor leaks fixed before release: C2's solution no longer gives the 60 Hz reactance (C3's step), and the bank-connection example in «للمتقدمين» uses 300 kvar instead of C11's key. `ready: true`.

## D-055 — Transformer lab (`tx`) built, not yet released

- Spec docs/labs/tx.md (6 objectives `tx.ratio`, `tx.reg`, `tx.eff`, `tx.tap`, `tx.dyn`, `tx.par`; 6 screens with 18 check items C1–C18 and wrong-answer maps W-01…W-33; faded worked examples E1/E2 in «افهم»; 6 «تحقّق» items, 3 seeded). Engine `src/engine/transformer.ts` (deterministic: arithmetic, sqrt, the existing dmath helpers; no Math transcendental calls), cross-checked in `validation/check_tx.py` (31 named cases, 224 comparisons, numpy and pandapower, gate 6). No existing engine output changed; `TR` added to `src/data/constants.ts` with status per value.
- Sources: SEC 51-SDMS-04 Rev.02 re-read from the public PDF on 2026-12-04: Table 3 loss maxima, §5.2.6 Table 5 (all five off-load tap positions on the HV side, +5 % … −5 %; research/12 had only the first three), §5.2.7 Dyn11, §5.2.8 uk, §11 13.8 kV and 400/230 V; all status V. Parallel operation, circulating current p/(za + zb) and load sharing from IEC 60076-8 clause 6 (read through IS 2026-8, identical text), whose printed examples the harness reproduces. LV band ±5 % from the Distribution Code PC.5.1.3.3. A "typical ±2×2.5 %" range was not read in a primary source, so the lab shows only the SEC table.
- Regulation: the exact value |1 + A + jB| − 1 with U2 at rated voltage (IEC 60076-8) is the key; the first-order A is accepted only as "approximate" (named in the feedback), and the 0.3 % tolerance of seeded Q2 separates them (minimum gap 0.75 % over the seeds). U1-held results (screen 4) use U2 = √(E² − B²) − A.
- Losses use SEC maxima and are labelled «حدّ SEC الأقصى», not typical values. Thermal loading and ageing (IEC 60076-7) are only named in «للمتقدمين» as a separate future lab, not computed here.
- Safety: the tap screen states that the off-load changer is moved only with the transformer switched off on both sides, isolated, proved dead and earthed, and the lab never shows a live operation. Dyn11 ‖ Dyn1 is shown as forbidden with its circulating current (12.03 kA); the zero-sequence screen links to the sc lab (`#/lab/sc?s=3`).
- Predict first as in `power`: items appear one after another within each screen, because later stems name earlier answers (C11's tap 4 answers C10; C16's stem describes a circulating current, which answers C15). New Arabic terms T72–T79 in docs/terms.md §B5 (owner sign-off pending).
- `ready: false`: the lab opens only with the developer flag until its independent review rounds converge (D-045…D-049, D-053/D-054).

## D-056 — District map and the tab bar «المناوبة · الخريطة · الموسوعة · الإعدادات» (EXPANSION §2 item 5, research/X3 option C)
- New route `#/map` «الخريطة» (`src/map/`): an isometric night illustration of the district drawn as inline SVG (no image files; amber #f4b740 lamps and windows, energised cyan #3cc0ff cables flowing from a grid station through every place; red and green are not used for decoration). It is its own lazy chunk (`MapPage` about 9 KB gzip JS + 2 KB CSS; target ≤ 25 KB); the entry grew by about 0.2 KB (tab, icon, loader, two keys).
- Places are data (`src/map/places.ts`): one entry per place with a `ready` predicate, its labs, its link and how its progress is measured. Shown today: غرفة التحكم (`#/`, progress = certifications), المختبر (`#/lab`, all open labs), ساحة المحوّلات (the `tx` lab when it is open, else `power`; both offered as links), مركز التحكم الآلي (only when the `rel` lab is open), الموسوعة (`#/codex`, cards collected). الميدان، المعرض، مكتب التصميم are listed with `ready: () => false` and never drawn. "Open" is the registry's `ready` or the developer flag `gs.dev.labs`, exactly as the catalogue. Lab progress = proficient skills (3 first-attempt successes in a row, D-037) over the lab's SkillIds (`LAB_SKILLS`, from each spec's §1 table; a new lab adds one line). Places sit in slots computed from their order (phones: a zig-zag down one street; desktop: an avenue), so adding a place needs no art coordinates; an unknown place gets a generic building.
- Accessibility: the SVG is decorative (`aria-hidden`); the map for keyboard and screen readers is the list of places under it (one link each: name, one-line purpose, progress as text and a bar). Pins over the illustration are pointer-only links (`tabindex=-1`, `aria-hidden`), at least 44 px tall; focusing or hovering a list item lights its building. Fits the width at 360 px (no pinch, no sideways scroll); map strings live in the chunk (`src/map/strings.ts`), Arabic without stray Latin.
- Motion: the cable flow is a moving dash (no flash); the control-room beacon fades at 0.42 Hz; the next-step pin ring pulses every 2.2 s. All three stop under `prefers-reduced-motion` (and under `html[data-motion=reduce]`, ready for an in-app switch; the app has none yet).
- Next-step card (`src/map/next.ts`, unit-tested): new in distribution (or no start mode yet) → lesson 1 until done; otherwise the first open lab in the start mode's registry ORDER that was started and is not yet proficient in every skill, else the first not started, else one with skills left; all proficient → today's shift. The card also sets the start mode (same `gs.mode` as the catalogue). It only suggests: every place stays a link.
- Tabs (revises D-032's labels; EXPANSION §1): «المناوبة» (Shift, `/`, the former home, unchanged), «الخريطة» (Map, `/map`; `/lab` highlights it), «الموسوعة», «الإعدادات». The catalogue keeps its route and links; new keys `nav_shift`, `nav_map`; `nav_home` and `nav_lab` stay (the catalogue title uses `nav_lab`). Settings stays a tab until «ملفي» exists. Game screens unchanged. Flagged for the owner (NEEDS-AHMAD §11).
- Tests: `tests/e2e/map.spec.ts` (axe serious/critical clean in ar and en, tab labels and current tab, keyboard reaches every place with a visible focus ring, 44 px links, 360 px without sideways scroll, reduced motion leaves no running map animation, places open the right routes, developer flag, next-step card follows mode and evidence) and `tests/unit/map.test.ts` (next-step rules, visible places, progress, Arabic strings).

## D-057 — Reliability and FLISR lab (`rel`) built, not yet released

(D-056 is used by the parallel map work in `src/map/`; this entry takes the next free number.)

- Spec docs/labs/rel.md (3 objectives `rel.ci`, `rel.idx`, `rel.flisr`; 3 screens with C1–C10, C11 in «افهم», wrong-answer maps W-01…W-19; faded worked examples E1/E2; 4 «تحقّق» items, 2 seeded). Engine `src/engine/reliability.ts`: IEEE 1366 indices (SAIDI, SAIFI, CAIDI, MAIFI), Ofgem CI/CML, ENS, and a restoration planner for the open RMU ring (trip, locate from FPIs, isolate both ends, reclose upstream, backfeed downstream through the NOP after a capacity check, shed what does not fit). Cross-checked in `validation/check_rel.py` (61 named cases, 1033 comparisons, plain-Python graph restatement; gate 6).
- The game's CML/CI rule moved from the private `cml()` in `sim.ts` into `customerMinutes` with the same arithmetic in the same order; `sim.ts` calls it. No game output changed: the baseline, golden (research/07 GT-1…GT-3) and replay tests pass unchanged.
- Sources and honesty: IEEE 1366 definitions via LBNL 2018 and DOE 2014 (Vs/V); Ofgem RIIO-ED2 (V). SEC's absolute SAIDI/SAIFI are not public; the lab quotes only SEC's 36.4 % automation share (V, FY2024 results) and the press-reported 2024 changes −17 % / −19 % (S), and never shows an SEC index value. The ring, customers, loads, year of faults and step times are illustrative (status A, chips «قيم توضيحية» / «أزمنة افتراضية»); the cable rating 300 A is SEC DPS 2004 (V).
- An interruption of exactly 5.0 min is momentary (engine threshold 5 min + 1e-9, as in the game); the boundary is uncertain in the sources (research/07 GT-3) and is listed in docs/LIMITS.md.
- Safety: remote and automatic switching follow the same operating rules; the automatic logic never exceeds its set limit (C10: it sheds A2 rather than load feeder B to 305 A on a 300 A cable); isolation is not safe-to-work (screen 3 aside and Q4: isolate and lock, prove dead, earth, permit, under the operator's rules). No shortcut is taught.
- Predict first as in `power`/`tx`: items appear one after another within each screen because later stems name earlier answers (C2's stem lists who went off, C1's key; C5's stem gives the year totals; C8's stem names the isolated cable, C7's key). New Arabic terms T80–T88 in docs/terms.md §B6 (owner sign-off pending).
- `ready: false`: the lab opens only with the developer flag until its independent review rounds converge. Registered in ORDER after `idmt` (student), after `sc`/`idmt` (newDist, engineer). The map's `LAB_SKILLS` (src/map/places.ts, D-056) lists its three skills.

## D-058 — Review round 1 of the `tx` lab (research/REVIEW-tx-r1.md); option order in every quiz
- TX-I1/TX-I2: C1's and C4's solutions gave C2's and C5's keys (1443.4 A, 3.99 %). Both solutions now explain the reason without the numbers; e2e checks the keys are absent after C1/C4.
- TX-I3: the tap-changer safety card repeated C12's key; it now shows only when screen 4 opens.
- TX-I4 (all labs): the key sat in the same place (12 of 13 tx keys were "b") and options were never reordered. `Quiz` now places each item's key in a slot fixed by a hash of the item id (`optionOrder` in teach.tsx): stable between visits, different between items. Key slots across the labs are now spread (tx 4/4/5). Tests pick options by `data-opt` id, not position.

## D-059 — `tx` lab converged and released
- Review round 2 (research/REVIEW-tx-r2.md): Converged; the shared option order grades correctly in all labs. Minor fixes for all labs: source chips go through the bidi wrapper (an SEC spec number read reversed in Arabic), and the "correct" line keeps number and unit in LTR order. The «للمتقدمين» note no longer gives C5's key. `ready: true`.

## D-060 — «المعرض» (3D RMU explorer) and «الميدان» (isolation and restoration) built, not yet released (EXPANSION §2 item 3)
- Engine `src/engine/switchgear.ts` (pure, deterministic): a generic SF6 RMU, not any manufacturer's design and labelled so on the model and the page. Two ring three-position switches (closed / open / earthed) and a tee-off (fuse-switch with striker trip, or circuit-breaker with its own earthing switch); cable test access, cable cover, VPIS per function, padlocks on the main and earth shafts, gas pressure. Interlocks (IEC 62271-200 §5.11, IEC 62271-102 earthing switch classes, IEC 62271-105 striker, SEC 32-SDMS-01 §5.5, IEC 62271-1 gas): no closed↔earthed without passing open; earth only when open (and the CB open); cover and test access only when earthed; locked shafts do not move; low gas blocks operation; one blown fuse opens all three phases. Each refusal has a code and a kind (interlock / safety / state); earthing a live section and closing onto an earth are "safety". Live/earthed/short by union-find over a two-RMU ring (`pairNet`).
- Procedures `src/engine/switching.ts`: isolation (open both ends and lock, VPIS, prove the detector, test dead, prove again, earth both ends and lock, screen the adjacent live units, issue the permit, then the cable cover opened under the permit) and restoration (cover refitted under the permit, clear the permit, remove screens, unlock and un-earth, unlock, close one end, phase the other, close). Every step is checked: engine refusals first, then procedure refusals naming the danger (VPIS is not proof of dead; phasing before closing a ring). Five rules after EN 50110-1 (secondary sources) and the UK DNO manual (research/07 §3).
- Scene `src/three/rmu/` (own lazy chunk, 11.1 KB gzip, shared three chunk): procedural PBR model, Neutral tone mapping, RoomEnvironment, soft contact shadow and a shadow on medium/high; kit orbit with touch, mouse and keyboard; cutaway by clipping planes with stencil caps on medium/high (closed solids only; decals in a separate uncapped batch) and BackSide flat section colour on low. `Stage` gains an opt-in `stencil` (three r163+ defaults it off). Operations animate from the engine state and cut under reduced motion; a refusal shows a steady red ring on the shaft for 1.4 s (no animation frames under reduced motion). Arabic HTML hotspots (44 px, number in the accessible name) explain 14 parts and link to `sc`, `idmt`, `power`, `tx`. Text alternative: the kit's state table and live region.
- Page `src/rmu/` (lazy chunk 20.5 KB gzip + 1.9 KB CSS; the entry gained only `places.ts` and two route lines): `#/gallery/rmu`, `#/field/isolate`, `#/field/restore`; RTL page, LTR stage, Latin units via the bidi wrapper. Both pages: bilingual disclaimer (generic training; not a substitute for employer rules, switching schedules, permits or authorised persons; never work live) and the "generic model, no manufacturer's design" line. Field: the learner's role, five-rules checklist tied to the steps, switching log, hint, first-attempt evidence `field.isolate` / `field.restore` per step (item `field.<proc>.<step>`).
- `ready: false` in `RMU_PLACES` (`src/rmu/places.ts`): the catalogue shows both cards only with the developer flag; the map can read `RMU_PLACES.gallery/field.ready` and `.href`, and `FIELD_SKILLS` for `LAB_SKILLS`. Release after independent review rounds, as for the labs.
- Tests: `tests/unit/switchgear.test.ts` (every illegal transition refused with its code, exhaustive reachable-state invariants, procedure refusals, restore order); `tests/e2e/rmu.spec.ts` (renders at the low tier under SwiftShader, catalogue link, whole isolation and restoration from the keyboard, refusals announced, reduced motion, 360 px, axe serious/critical clean, dispose to zero memory).
- **Review round 1** (research/REVIEW-rmu-r1.md, five Important, twelve Minor) fixed:
  - RMU-I1: the «through-open» refusal now says what the interlock does (this unit cannot earth its own live busbars or close them onto its own earth) and what it cannot (see the far end; only opening the far end and proving dead at both ends prevents earthing a cable live from the other side), consistent with «earth-live». The gallery intro now says which wrong moves the interlocks stop "and which they cannot". The safety-refusal heading now says the trainer stops it and real switchgear would not.
  - RMU-I2: both pages show the disclaimer and the generic-model line.
  - RMU-I3: the state-table wrapper is a focusable region labelled with the table's name, with tighter cells at ≤ 420 px; the e2e test opens every `<details>` and runs axe at 360 px in both languages on all three routes.
  - RMU-I4: the page deletes `window.__rmu` when it disposes the scene that set it; the e2e restore step waits for a new, undisposed scene and step 1 of 8.
  - RMU-I5 (**decision**): the learner plays the authorised person who carries out the approved switching schedule under the operator's rules; the permit step is "issue the permit to work to the person in charge of the work" (they read it back and may check isolation and earth points), and the text says the employer's rules decide who may switch and who may issue a permit. Order: the cable cover is opened **after** the permit, labelled the first act of the work under it; on restoration it is refitted as the last act of the work, **before** the permit is cleared (new procedure codes `permit-first`; `cover-first` now guards clearing). Sources: the UK DNO manual (research/07 §3.1–3.2: all isolation before earths, earths before any safety document, the same senior authorised person issues the permit, the reverse on restoration) and the EN 50110-1 five rules as publicly summarised (research/07 §3.3: all five are in place before work starts). Evidence item ids are unchanged (`field.isolate.access` is now the last step).
  - Minor: m-1 the prove–test–prove steps say that in reality it is done at each end (the model shows one cycle for both); m-2 the VPIS card says a detector on the same capacitive sockets shares the coupling, the interface is checked, and only the earthing switch gives the dead state, with an IEC 62271-213 / 61243-5 chip (status S) and a sources line; m-3 the CB trip says to report the trip and flags, and reclosing a relay-tripped CB in the gallery is refused until the cause is known (reset clears it); m-4 the low-gas text says manual switching is blocked and protection (striker, relay trip) still acts in the model; m-5 the clear step says a repaired cable is normally tested under its own safety document first, outside this exercise; m-6 terms aligned with T05–T07 («قاطع دائرة»، «مفتاح فصل الحمل»، «مفتاح بمصهر»), «مفتاح عزل» for the disconnector, safety terms added as §B10 (T117–T128, owner sign-off pending); m-7 hotspots whose point projects outside the stage are hidden (not focusable); m-8 the field Views buttons follow the real view (also from the canvas number keys); m-9 the kit's hidden state table is `aria-hidden` on these pages (the page's visible table is the one table); m-10 `getFn` accepts only `${rmu}.${fn}` with a known fn (own keys), and `fault` refuses a phase outside 0–2; m-11 this text, and `scripts/gates.mjs` budgets the `RmuPage` chunk at 32 KB gzip (measured 22.6 KB after this round).
  - Deferred: m-12 (44 px hotspot discs cover the panel indicators at 360 px; the state table carries the same information; shrinking them would break the 44 px target size, so a different layout is needed).

## D-061 — Transformer loading lab (`load`) built, not yet released (EXPANSION item 6, X1 heat + EV)

- Spec docs/labs/load.md: four objectives (`load.hs`, `load.age`, `load.day`, `load.ev`); four screens with C1–C10; wrong-answer maps W-01…W-17; faded worked examples E1/E2; six «تحقّق» items, four of them seeded.
- Engine: new pure helpers in `src/engine/loading.ts`:
  - SEC rating basis on IEC parameters; steady state; loss of life;
  - Riyadh air profile; load shape; EV fleet power and |S| with EVs;
  - a periodic day at 1-min steps with the exact exponential update and two warm-up days.
- `src/engine/thermal.ts` is used read-only, so no game or golden output changed (§3b goldens and baseline pass unchanged). Numbers use dmath only (ESLint rule).
- Parameters:
  - SEC 51-SDMS-04: Δθor 45 K and θh 98 °C at 35 °C, giving Δθhr 18 K (derived, D).
  - The other parameters come from IEC 60076-7:2005 Table 5 distribution ONAN.
  - R comes from the SEC 500 kVA loss maxima (`TRAFOS`, the `tx` lab's unit).
  - Kiosk: +7.5 K on the top-oil rise (Table 6, eq. 11).
  - Paper: Kraft. SEC's paper type was not found; its 98 °C rated hot-spot is the IEC Kraft reference. The lab says so, and upgraded paper is shown for comparison only.
- Climate: Riyadh July mean daily min and max 29.4 / 43.4 °C (NOAA 1991–2020) and the 36.9 °C monthly mean (JMA 40438). Both were read on 2026-12-04 through a secondary page (status Vs) and carry dated chips. The daily half-cosine shape (minimum 05:00, maximum 15:00) is an assumption.
- Load shape: the game's `LOAD_SHAPE_SUMMER` at PF 0.85. The brief asked for an evening AC peak, but the data we hold (KSA-22, the game shape) put the residential summer peak near 15:00, so no evening peak was invented. The evening peak in the lab comes from charging on arrival. **Owner to confirm** whether a measured Saudi evening-peak profile exists.
- EVs:
  - Chargers: 7.4 kW single-phase and 11 kW three-phase (D).
  - Assumptions (A), with chips: 10 kWh per car per day; PF 1; starts spread over 18:00–21:00 (on arrival) or 23:00–05:00 (managed).
  - Phases: balanced (LIMITS).
- Honesty: every screen shows that this is the IEC method at given parameters, not a real transformer, and that the utility's loading guide governs. The governance question was dropped from the quiz because that always-visible note would leak its key; Q5 (time constants) replaced it.
- Predict first as `power`/`tx`/`rel`: items appear one after another; the controls open after every item has had an attempt. Quiz options are shuffled by `optionOrder`. No key appears before its attempt in any stem, solution, note, readout, plot, aria label or sheet; an e2e test checks this.
- Registry: `{ id: 'load', type: 'concept', ready: false }`. ORDER places it after `tx` for every audience. i18n `lab_load`, `lab_load_d`.
- Map: the map test requires every ORDER lab to have skills and a place, so `src/map/places.ts` (the D-056 map area) gained `LAB_SKILLS.load`, `load` in `ALL_LABS` and in the lab place, and `load` beside `tx` and `power` in the yard place. This is a small edit in another workstream's file.
- Validation: `validation/check_load.py`, a separate dump `validation/dump_load.ts` and an independent Python IEC implementation, wired into `validation/run_all.sh`: 593 comparisons over 37 named cases, 0 failed (VALIDATION §7b). Unit `tests/unit/load-lab.test.ts` (10 tests), e2e `tests/e2e/load-lab.spec.ts` (4 tests: both languages with axe, gate and leak check, 360 px Arabic).
- Release follows the labs' rule: after independent review rounds converge.

## D-062 — MV cable sizing lab (`cable`) built, not yet released (EXPANSION item 8, «مكتب التصميم»)

- Spec docs/labs/cable.md: four objectives (`cable.amp`, `cable.vd`, `cable.sc`, `cable.size`); four screens with C1–C10; wrong-answer maps W-01…W-15; worked examples E1 (full), E2 and E3 (faded); five «تحقّق» items, three of them seeded.
- **Ampacity stays given data** (REPORT §8: no IEC 60287): the base rating and its correction factors come from one document, the Saudi Cable Company MV catalogue (pp. 79–81, 155; R and X pp. 151, 157), re-read 2026-12-04; status V with page chips. The lab offers only tabulated points (`factorAt` throws off the table): no interpolation, no extrapolation. The game cable keeps its SEC DPS 2004 values (Table 1.5 300 A, Table 1.9 R/X).
- **278 vs 285 A (PLAN §11, U13):** the lab shows the game's current value 278 A (SCC route 384 × 0.90 × 0.82 × 0.98 = 277.7 A) marked «قيمة اللعبة الحالية» with a D chip, beside 285 A by DPS Table 1.8 (300 × 0.95). The owner's pick is still pending; the game is not changed.
- Voltage drop: ΔU ≈ √3·I·L·(R cosφ + X sinφ), the full phasor value beside it. The 1.5 % primary-feeder figure is labelled a 2004 planning guideline (DPS Table 1.3, current status unknown); the binding rule shown is ±5 % (Distribution Code PC.5.1.3.3).
- Fault withstand: I²t = k²S² with k from IEC 60949 constants (Al XLPE 90 → 250 °C, 94.48; status D, 0.8 % above the catalogue's 0.0937 kA/mm² for 1 s). Screen 3 starts from the `sc` lab's 11.37 kA at 2 km and the `idmt` lab's 0.287 s (game relay via `operateTime`), and links both labs. The screen's 7.0 kA 1 s stays an assumption (A).
- Engine `src/engine/cable.ts` (pure; dmath `log` for k) and data `src/data/cables.ts`; the game engine is not touched.
- Predict first as `tx`: items appear one after another; controls open after every item has had an attempt (`gs.labcable.*`). «افهم» paragraphs, formulas and examples, «للمتقدمين» notes, «في الشبكة» 278 A card and every «تحقّق» item wait for the screen whose key they could name.
- Registry `{ id: 'cable', type: 'procedure', ready: false }`, ORDER after `idmt`; i18n `lab_cable`, `lab_cable_d`. Map: `LAB_SKILLS.cable`, `cable` in `ALL_LABS` and the lab place, and «مكتب التصميم» (`design`) now holds `cable` and is ready when the lab is open (href `#/lab/cable`).
- **Overload «لماذا؟» not wired.** The results screen (src/ui/Results.tsx) has no return path from a lab, so a plain link would drop the finished shift; the clean way is a `why` payload kind `overload` (PLAN's future why-kinds) carrying the replay, as the idmt trip link does. Left for that round; the lab's «في الشبكة» does not claim the link.
- Validation: `validation/check_cable.py` with a separate dump `validation/dump_cable.ts`, wired into `validation/run_all.sh`: 94 comparisons over 29 named cases (tables typed again from the PDFs, numpy/cmath restatements, SCC p. 82, research/20 E6.1/E6.2 printed values).
- Release follows the labs' rule: after independent review rounds converge.
- **Review round 1** (research/REVIEW-cable-r1.md, not converged: three Important) fixed:
  - CABLE-I1: screen 4's table worked as a calculator for screen 1 (293.2 A and 234.5 A before C2/C3). The whole of screen 4, C10 included, now waits until screens 1–3 are open, with a note saying why (C10's solution also names derating factors). New e2e test: screen 4 first shows only the note; after screens 1–2 still locked; after screen 3 the task and table open.
  - CABLE-I2: the shared kit's `BIDI_RUN` (src/lab/kit/teach.tsx) keeps ≈ ≠ ± ÷ inside a run like = (≤ ≥ × · were already in), and ± before a digit joins the run like − and +; «ΔU ≈ √3·I·L·(R cosφ + X sinφ)» is now one isolate. A scan of every lab's Arabic strings showed the change only joins runs that had an operator between them (c5, u[1], c7s, u[2], `36 kA ÷ 34.5`, «±5 %»). tests/unit/bidi-strings.test.ts now fails on an operator (≈ ≤ ≥ = ≠ ± × ÷ · / ^ < > + −, with brackets, e.g. «)/» of LOAD-I2) left between two runs; two sc strings it caught were reworded (c3 «8 kA، أي 20 × Is», the Z0 note «+ مقاومة التعادل 3Rn»).
  - CABLE-I3: screen 3 plots the phase fault against the conductor curve only; for 300 mm² the screen curve comes with its own dot, the earth-fault current at the game relay's time for that current (`screenCheck` in src/engine/cable.ts: the faster of the two SI elements plus the breaker, as `sim.ts` `doTrip` uses the actual trip time; the earth element, Is 150 A, TMS 0.1 from params.ts `PROTECTION`, gives 0.422 s at 1 kA and 10.8 kA screen withstand). A note says only the earth-fault current flows in the screens. check_cable.py restates it (now 108 comparisons over 30 cases); unit tests pin 0.42202 s and the 13.07 kA boundary.
  - Minor: m-1 (Δu 1.10 % for 240 mm² in c10s and the spec), m-3 (the catalogue's 300/25 cable gives 0.148 × 25 = 3.7 kA for 1 s, about half the game's 7.0 kA, said in «للمتقدمين» with a D chip `CAB.SCC_screen` beside the A chip), m-9 (terms §B8: «الشاشة المعدنية», «التصنيف الدوري», «مقاومة تأريض التعادل (NER)», «معامل فقد حمل يومي 0.8», strings header §B8), m-11 (y-axis labels «Iz (A)», «Δu (%)»).
  - Deferred (Minor): m-2 (Q1 sum ≈ product draws, Q3 t = 1.0 s), m-4 (C8/C10 maximum-case current and 1 s duration clauses), m-5 (C10 wrong map for 95 and the "same load" stem), m-6 (chips repeating «افتراض»), m-7 (40 °C also on hard networks), m-8 (C6 verdict wording), m-10 (C9 key option length), m-12 (note only).

## D-063 — Reliability and FLISR lab (`rel`) released

- Review round 1 (research/REVIEW-rel-r1.md) found two Important items: REL-I1, the FLISR year table and note on screen 2 named C10's answer before its attempt; REL-I2, the English year table was cut off at 360/390 px and its scrolling wrapper failed axe `scrollable-region-focusable`. Fixed in 4e2d005: the FLISR year rows and note render only once screen 3's gate is open; the table uses tighter cell padding, shorter English headers (spelled out in `<abbr title>`), and a focusable labelled wrapper. A new e2e test covers both.
- Review round 2 (research/REVIEW-rel-r2.md) converged: no Critical or Important finding; numbers re-derived independently; 354 browser states checked for leaks, layout and axe.
- `ready: true`. The district map's «مركز التحكم الآلي» place appears by its existing `ready` predicate. Minor items m-1…m-10 stay listed in REVIEW-rel-r2.md for a later pass.

## D-064 — Rooftop PV on LV feeders lab (`pv`) built, not yet released (EXPANSION item 9, «مكتب التصميم»)

- Spec docs/labs/pv.md: five objectives (`pv.rise`, `pv.host`, `pv.duck`, `pv.q`, `pv.prot`); five screens with C1–C17; wrong-answer maps W-01…W-26; worked examples E1 (full), E2 and E3 (faded); five «تحقّق» items, three of them seeded (Q1, Q2, Q4).
- Engine `src/engine/pv.ts` (pure, `Math.sqrt` and the complex helpers only): one equivalent phase, E behind the 500 kVA unit's Z_T (taken from `TRAFOS` through `txData`, as the `tx` lab) and the SEC DPS 4×300 Al cable (R from `PF.lvR`; X 0.100 Ω/km and 310 A added as `PV.lvX`, `PV.lvAmp` with DPS chips), constant-power end bus, fixed-point sweep to 1e-9 V; hosting by an upward 1 kW scan then bisection (first crossing of 420 V); Q(V) operating point by bisection on V. The game engine is not touched.
- **Sign words:** inverter reactive power is «يمتص / يُنتج» (absorbs / produces) everywhere; no “leading/lagging” for the inverter (SEC uses generator convention, the `power` lab load convention). The only place the words appear is the «للمتقدمين» note that explains why the lab avoids them; a unit test checks every other string. House load is called “inductive”.
- **Sources and status:** SEC PV connection standard v3.2 values carry chips ending «(2020)» (X-U2: whether v3.2 is still current under SERA 2026 is open); the SERA regulation chip carries its date (13 Nov 2026) and is shown as the current rule with no percentage limit; ECRA 15 % / 3 % appears only as history. IEEE 1547 Cat B (secondary, EPRI slide, Vs) is comparison only, with S = 120 kVA assumed (spec V-23). Assumptions labelled A in the app: the load profile, the 0.86 derate (0.7353 since review round 1, PV-I2), a stiff MV bus, R at 90 °C, houses lumped at the feeder end, the 410 V busbar option.
- **PVGIS profiles:** March as printed in the spec (V-15); June and December fetched from PVGIS 5.3 DRcalc (Riyadh, 25°/7°) on 2026-12-04 by the build round and frozen in `PV.pvgis`; the validation does not call PVGIS.
- **Predict first and leaks** (same pattern as `tx`, `rel`, `cable`; `gs.labpv.*`): items appear one after another and controls open after every item on a screen has an attempt. Changes from the spec to keep every key hidden before its first attempt: the full rise formula with Q (screen 1 card) and the PF 0.95 option on screen 2 appear only once screen 4 is open; «افهم» ¶2 is split and its Q part moved to a later paragraph shown after C14; the Q·X formula waits for C14's attempt; each «افهم» part, «تحقّق» item and «للمتقدمين» note waits for its screen (“later” note); the screen 5 safety card is always visible but stays neutral (no “prove dead at the house side” wording) until C16 has an attempt (reversed in review round 1, m-3: the full card shows from the start). Q4's generator leaves out C12's own case (120 kW, 0.95, 415 V); Q1 drops lengths where the cable-only answer (W-07) is within 3 % (0.8 km), so its lengths are 0.2–0.7 km.
- **Simplified from the spec:** screen 5's pictures (normal, islanding, blinding, sympathetic trip) are static SVGs chosen by a case selector, not animations; no tables (bars and plots only), so nothing needs a scrolling wrapper at 360 px. In Q4 at PF 1, W-17 and W-18 equal the key and are dropped from the wrong map; Q2 shows W-07 (cable only) only where it is ≥ 3 % from the key.
- **E3 printed value:** the spec prints “approx 145.40 kW”; the formula gives 145.43 kW (145.4 to the shown digit). The lab shows 145.4; the spec's second decimal looks like a rounding slip.
- Registry `{ id: 'pv', type: 'concept', ready: false }`; ORDER after `cable` (student) and after `load` (new distribution engineer, engineer); i18n `lab_pv`, `lab_pv_d`. Map: `LAB_SKILLS.pv`, `pv` in `ALL_LABS` and the lab place; «مكتب التصميم» (`design`) now holds `cable` and `pv`, is ready when either is open, and links to the first open one.
- Validation: `validation/check_pv.py` with a separate dump `validation/dump_pv.ts`, wired into `validation/run_all.sh`: 493 comparisons over 60 named cases (numpy/cmath restatement, pandapower `runpp` with a real `trafo` to 1e-4, spec §11 printed values, V-25 instance spaces regenerated). Terms §B9 (T109–T116) proposed, owner sign-off pending.
- Release follows the labs' rule: after independent review rounds converge.
- **Review round 1** (research/REVIEW-pv-r1.md, at 6bd5818; two Important, fifteen Minor):
  - **PV-I1 (Arabic plot labels, shared kit):** an SVG `<text>` in the LTR figure had no direction, so «(kvar) يمتص + / يُنتج −» put the minus beside «يمتص», and legend items lost their units. New kit helper `svgText()` (teach.tsx): in Arabic, a label with Arabic letters is wrapped in an RTL isolate with every Latin/number run (the runs `bidi()` isolates) in an LTR isolate, and a leading «(unit)» group written for the old LTR layout moves to the end, so every Arabic axis reads title first, unit last. Used for axis titles and marker labels in `LinPlot`, `LogLog`, the pv bars and the rel bars/timeline; legend items in `LinPlot`/`LogLog` go through `bidi()`, and a CSS rule gives every Arabic `.k-legend .lg` its own RTL isolate (covers the labs' own legend spans). English output is byte-identical (no Arabic letter → unchanged). The pv label is now «يمتص (+) / يُنتج (−) (kvar)», each sign beside its word. This also settles load's deferred m-15 («الحمل K» read "K الحمل").
  - **PV-I2 (output factor):** 0.86 was only PVGIS's 14 % system loss. The lab now uses PVGIS's own yearly factor for the plane, yield ÷ in-plane irradiation = 1777.24 / 2416.93 = 0.73533, rounded to **0.7353** (PVGIS total −26.47 %); the chip reads «تقريب: عامل سنوي 0.735 من PVGIS», and C8's stem gives the factor. Changed numbers (300 kWp, March): noon PV 258.88 → **221.34 kW**; C8 / minimum net −98.88 → **−61.34 kW**; ramp 428.88 → **391.34 kW**; W-14 +418.88 → **+381.34 kW**; sign answer +98.88 → +61.34; new wrong model W-27 "14 % only" = −98.88 kW (own feedback). Unchanged: W-12 −141.03, W-13 −140, reverse-flow hours 10–14, peak 330 kW at 20:00. June noon −53.07 kW (March stays lower, so C10's key holds; C7's minimum is still at noon and negative). `check_pv.py` restates the factor from the PVGIS totals and checks the dump's loss against it; the dump now takes the duck from the lab's own `day()` (it used to pass 0.14 itself, so a change in the lab could not be caught); the engine's `pvOutput`/`transformerDay` no longer default to 0.14.
  - **m-3 decision — safety first:** the full safety card (a PV house can keep a "dead" LV feeder live; isolate and lock, verify the absence of voltage, earth at the work site and at the house side; the inverter's 2 s stop is required but not relied on; follow your employer's instructions) now stands on screen 5 from the start, above the questions; nothing of it is withheld. C16 stays an evidence item but becomes an application: the feeder is open and locked and the tester shows no voltage, what is the next step before touching? (key: earth at the work site and the house side; wrong: nothing, the test showed no voltage; open the breaker again). Its options are balanced in length. The e2e leak list no longer treats the procedure as a key.
  - Minor fixed: m-5 (term readouts say «موجب = هبوط»), m-7 («قرابة 18:00»), m-9 (the 3 % is the aggregate of small systems on SEC's network against the previous year's peak), m-10 (§6.9.7.5), m-11 (Q(V) mode label, C13 stem and the advanced note say "systems above 11 kW"; the 120 kW block is taken as one system), m-13 («التحقّق من غياب الجهد» per T124 everywhere in the lab; «منحنى البطة» in the screen 3 title and on first use in «افهم»), m-14 (spec V-14 145.43 kW).
  - **Deferred** (owner asked to save usage): m-1 (neutral wording of `adv.mitig` and screen titles), m-2 (reverse-order leaks), m-4 (screen 1 plot clipping at 360/440 V), m-6 (C10's cooling-load reasoning), m-8 (Q2 vs C5 on "transformer left out"), m-12 (IEEE Cat B point above the assumed 120 kVA), m-15 (option lengths of C17 and Q5; C16 is balanced by its rework). Still `ready: false`.

## D-065 — Loading lab (`load`) released

- Review round 1 (research/REVIEW-load-r1.md): LOAD-I1 (Annex C formula overflowed its box at 360 px and could not take focus) fixed in the shared Formula kit: a formula wider than its box becomes a labelled focusable region; LOAD-I2 (Arabic C4 solution displayed a false equation) needed two rounds: rewording alone did not stop `bidi()` splitting at brackets; c4s, c7s and c9s now hold each equation in one LTR run.
- Round 2 (REVIEW-load-r2.md) confirmed LOAD-I1, found LOAD-I2 still open; round 3 (REVIEW-load-r3.md) confirmed LOAD-I2 fixed by per-character measurement and found LOAD-I3: «τo = 180 min» in «للمتقدمين» drawn as «o = 180 minτ» because the run pattern lacked τ (also § in source chips, m-14). Fixed in d9a6568 by adding τ and § to BIDI_RUN; checked in the browser at 360 px Arabic by per-character rectangles (τo=180min, τw=4min, SEC 51-SDMS-04 §5.2.9 in order); all lab e2e specs (38) and unit tests (306) pass.
- No Critical or Important finding remains. `ready: true`. Deferred Minor items: m-12 (keys shown when screens are taken out of order), m-15 (SVG plot labels in Arabic laid out LTR), m-1…m-9, m-11 as listed in the three review files.

## D-066 — Cable lab (`cable`) released

- Review round 1 (research/REVIEW-cable-r1.md) found three Important items, fixed in f282c9d (see D-062 "Review round 1"): CABLE-I1 screen 4 worked as a calculator for screen 1's keys → screen 4 opens only after screens 1–3; CABLE-I2 «ΔU ≈ …» split at ≈ in Arabic → ≈ ≠ ± ÷ kept inside bidi runs; CABLE-I3 the screen was checked with the phase-fault current → `screenCheck` uses the earth-fault current at the earth element's time (0.42202 s at 1 kA from the game's protection settings).
- Review round 2 (research/REVIEW-cable-r2.md) converged: all three fixes hold in both languages at 360/390/1280 px; physics re-derived independently; the shared bidi change re-checked over 1466 Arabic strings of every lab (7 joins, all correct, one sc option fixed by it); no Critical or Important finding.
- `ready: true`; the district map's «مكتب التصميم» place appears by its existing predicate. Deferred Minor items: round 1 m-2, m-4…m-8, m-10, m-12; round 2 m-13…m-16 (legend swatches, plot title and Arabic aria-label wording, readout wrap, phase dot near the screen curve).

## D-067 — Spaced, mixed review in the inbox; skip tests per place (EXPANSION §2 item 10, research/X3 §2)

- **Spacing rule** (pure, `src/review/schedule.ts`): a skill with a seeded «تحقّق» generator comes back after a number of calendar days (learner's time zone) set by its first-attempt streak: streak 0 (last answer wrong) or 1 → 1 day, 2 → 3, 3 → 7, 4 → 21, 5+ → 60. A wrong answer resets the streak, so the skill is back tomorrow. Reason: X3 §2 (Dunlosky 2013: practice testing and distributed practice are the high-utility techniques; Cepeda 2008: best gap ≈ 20–40 % of a one-week and 5–10 % of a one-year retention interval, so gaps that grow roughly 1 d → 3–4 d → 2 wk → 2 mo). A fixed ladder is simple, deterministic, testable and explainable on screen; adaptive models (SM-2, FSRS) need more data per learner than a lab gives.
- **No new stored state, no migration**: the rule reads the existing `gs.skills.<id>` records (`streak`, `n`, `updatedAt` = last first attempt). Streaks earned inside a lab count too (a learner who reached proficiency in one sitting gets the first review after 7 days, not 60). The only format change is an optional `known` time on a skill record written by a passed skip test; older readers ignore it, the merge rule (newest `updatedAt`) is unchanged; unit test reads an old record and writes over a new one.
- **Selection and interleaving** (X3-30/31, Rohrer 2020): due skills, most overdue first, spread round-robin over labs, at most 5; when fewer than 3 are due the review is padded with the started skills due soonest from other labs (never one answered today). One item per skill. Order: greedy interleave — never two neighbours from the same lab when that is possible (unit property test over 2000 random lists). Only open labs contribute (`ready: true`, or the developer flag `gs.dev.labs`). Seeds: hash of the learner seed, the skill and the day, so the items are stable for the day (reloading cannot fish for easier numbers) and new on another day; a skill with two generators (`rel.idx`, `load.age`) alternates them.
- **Items**: the labs' own seeded generators (`src/review/bank.ts` lists generator → lab → skill; unit test checks each generator reports that skill over 59 seeds in both languages). `src/review/items.ts` loads the lab's chunk on demand and applies the same tolerance and wrong-answer filter as that lab's SeededQ. Answered in `#/recall` (own lazy chunk) with the kit's `Challenge`: wrong-answer feedback, solution only after the first attempt, evidence through `recordEvidence` with item id `review.<gen>:<seed>` (counts once). One item at a time; later items are not rendered. A lab chip names where each item comes from. The results list each skill with its next review date. `idmt` q1/q2 gained `export`; no lab behaviour changed.
- **Inbox**: one work order «مراجعة مختلطة من المختبرات» with a count chip and the time cost (about 2 min an item, 3–10 min), only when something is due; no XP, no reminder, no notification (never nag). So the feature is visible only to a learner with lab evidence; no flag.
- **Skip tests**: a «اختبار تخطٍّ قصير» link on each map place whose open labs have seeded items and a skill below proficient (shown with no evidence at all: the point is to save time). Up to 3 items, different labs and skills first (a place with fewer generators gets fewer: «مركز التحكم الآلي» has 2). Pass = every first attempt right; then each tested skill's streak is raised to proficient (`markKnown`), so the next-step card skips it. Fail: the answers count as usual, nothing else changes, retake with other numbers. Every visit takes a new seed, so a reload after seeing solutions gives other questions. Nothing is ever locked (D-032): the labs stay open either way, and only the skills actually tested are marked.
- Test seam: with the developer flag only, `window.__recall` holds the key of the item on screen, for e2e runs that must answer right on the first attempt; it is not in the page.
- Tests: `tests/unit/review.test.ts` (ladder across simulated days and time zones, reset, open labs only, padding, interleave property, determinism, skip planning, generator bank, stored format); `tests/e2e/review.spec.ts` (inbox card across simulated days with `page.clock`, key not on the page before the attempt, interleaved order, keyboard only, axe at desktop and 360 px in both languages, no sideways scroll, skip pass/fail from the map, reload gives other questions); review strings in `tests/unit/bidi-strings.test.ts`.

## D-068 — «المعرض» and «الميدان» (3D RMU explorer and field procedures) released

- Review round 1 (research/REVIEW-rmu-r1.md): five Important items (interlock overclaim, disclaimer on both pages, state table axe at 360 px, flaky restore e2e, learner's role and cover-after-permit order), fixed in 8aae6ad (see D-060).
- Review round 2 (research/REVIEW-rmu-r2.md) converged: no Critical or Important finding; safety wording re-checked against research/07 and the EN 50110-1 five rules as publicly summarised; 0 interlock violations in state searches and random walks; rmu e2e 3/3 runs.
- Round-2 minors fixed here: m-A role sentence now says "a senior authorised person" issues the permit (research/07 §3.2 does not say it is the person who switched); m-D «مصاهر» per T07; m-E the reclose warning no longer repeats «خطر:» under the danger heading. Deferred: m-B (engine `apply()` accepts out-of-set values through the API only; the UI cannot send them), m-C (reminder line after a gallery earth), m-12 (hotspot discs at 360 px).
- `RMU_PLACES.gallery.ready` and `.field.ready` set to `true`. The §B10 safety terms (T117–T128) remain pending owner sign-off before any deploy (NEEDS-AHMAD).

## D-069 — Rooftop PV lab (`pv`) released

- Review round 1 (research/REVIEW-pv-r1.md): PV-I1 (Arabic plot labels and legends laid out LTR; the Q(V) axis paired signs with the wrong words) fixed in the shared kit with `svgText()`; PV-I2 (0.86 output factor mislabelled) replaced by 0.7353 derived from the cited PVGIS yield; m-3 safety card shown from the start with C16 reworked as an applied question (see D-064 "Review round 1").
- Review round 2 (research/REVIEW-pv-r2.md) converged: 96 Arabic SVG labels across all nine labs in order at 360 px; numbers re-derived; no key before its attempt in screen order; axe clean at 360 px in both languages.
- `ready: true`. Deferred minors: round 1 m-1, m-2, m-4, m-6, m-8, m-12, m-15; round 2 m-16 (chip title wording), m-17 (yearly factor at noon), m-18. The §B9 terms remain pending owner sign-off before any deploy.

## D-070 — Earthing lab (`earth`) built, not released

- Spec docs/labs/earth.md (EXPANSION item 11): five objectives (`earth.why`, `earth.epr`, `earth.profile`, `earth.rod`, `earth.safe`); four screens with C1–C13; wrong-answer maps W-01…W-18; worked examples E1 (full), E2 (touch step blank) and E3 (all blank); five «تحقّق» items, three seeded (Q1 EPR, Q2 V(r), Q3 Dwight) and registered for the spaced review (`earth.q1…q3` in `src/review/bank.ts`, adapter in `src/review/items.ts`, skill names in `src/review/strings.ts`).
- **No shock criterion (owner decision O-1 pending):** the lab computes potentials only (EPR, V(r), touch and step in volts). No tolerable voltage, body current, probability, safe/unsafe colour or limit line on the touch/step plot. The banner «لم يُحدِّد مالك المشروع معيار أمان بعد؛ لذلك لا يحكم هذا المختبر على أي جهد بأنه آمن أو خطر. المختبر يحسب الجهود فقط.» is on every screen, «افهم», «تحقّق» and «للمتقدمين» (the spec's two banner sentences joined into one). IEEE 80, IEC TS 60479-1 and EN 50522 appear only as the side-by-side text table (screen 2's closed card and «للمتقدمين»), in a focusable labelled wrapper. The only limit lines are SEC's 5 Ω / 10 Ω earth-resistance design targets on the rod plot, labelled «حدّ مقاومة موصى به (تصميم)». The V-18 IEEE 80 values exist only in `validation/check_earth.py`, which also checks that the lab's sources never print them; an e2e test checks the touch/step plot for verdict words, markers and extra series in both languages.
- Engine `src/engine/earth.ts` (the brief's name; the spec says `earthing.ts`): pure, arithmetic, `Math.sqrt` and `dmath.log` (existing, unit-tested; known values of ln 1200/1500/600/2400 pinned again in `earth-lab.test.ts`). Fault currents are the `sc` lab's engine call on `radial()` (NER 1000 A or solid; c 1.0), the clearing time the game's earth element (SI 150 A, TMS 0.1) + 0.06 s: 855.39 A, 4995.5 A, 1008.4 A at the busbar, 0.395 s + 0.06 s for the bolted fault, all equal to the spec. Chips in `EA` (`src/data/constants.ts`), dated, with the spec's statuses (Dwight S «تُراجع»; soil values and the earth share A «قيمة افتراضية للتمرين»; standards Vs).
- **Predict first and leaks** (as `pv`; `gs.labearth.*`): items one after another, controls after every item has an attempt. Screen 2's plot and readouts and screen 4's EPR figure also wait for screen 1's gate (they would show screen 1's EPR, C2's key). Screen 4's safety card is visible from the start (as `pv`, D-064), so C12/C13's procedures are not treated as hidden keys. Each «افهم» part, «تحقّق» item and «للمتقدمين» note waits for its screen.
- **Changes from the spec:** the current-path "animation" is a static SVG (arrow split when the share < 100 %); the person on screen 2 is a choice (touch / walk with a distance slider) and the feet are dots on the curve; SEC's multi-rod values appear only where the spec typed them (2.4 m, 100 Ω·m), elsewhere «غير موجودة في الجدول المنقول هنا» and the plot keeps only R/n (R₁ = SEC's one-rod value where it exists, else Dwight); Q1 has no W-04 entry (its stem never names a 3PH current) and drops W-03 when I_E = 1000 A (equal to the key); Q2 fixes R_E 5 Ω so r₀ is stated in the stem and keeps r > r₀ + 0.5 m. C2's key uses the stem's rounded current (557 A × 5 Ω = 2785 V); the readout shows currents to one decimal (556.9 A) and EPR 2784 V, and C2's solution says so (review m-1).
- Shared kit: the bidi run pattern (`BIDI_RUN`) now also takes ρ and π and one level of nested Latin brackets, so «R = ρ/(2πL)·(ln(4L/a) − 1)» stays one LTR run; the bidi string test checks ρ, π and ₀ outside runs too.
- Registry `{ id: 'earth', type: 'concept', ready: false }`; ORDER after `pv` (student) and after `sc` (new distribution engineer, engineer); i18n `lab_earth`, `lab_earth_d`; `LAB_SKILLS.earth`, `earth` in `ALL_LABS` and in «المختبر» (`lab` place).
- Validation: `validation/check_earth.py` with `validation/dump_earth.ts`, wired into `validation/run_all.sh` (numpy restatement, SEC Table 1 typed again, spec §11 printed values, IEC SI time, V-17 instance spaces regenerated, V-18 reserved). Terms §B11 (T129–T141) added to docs/terms.md, owner sign-off pending (O-3). LIMITS row added.
- **Review round 1 (research/REVIEW-earth-r1.md), EARTH-I1 fixed: the electrode is in the fault loop.** The first build multiplied the bolted 3I₀ by R_E, so EPR could exceed the phase voltage (solid 24 977 V, 313 % of 7967 V; C3 "5.85 times"), against the lab's own C1 feedback. Now the earth path adds s·R_E as a fault impedance (3·s·R_E in the zero-sequence loop; the engine's existing `zfOhm`): 3I₀ = 3E/|Z1 + Z2 + Z0 + 3sR_E|, I_E = s·3I₀, EPR = I_E·R_E < E. Assumptions: the screen return path impedance-free, no other fault resistance, the grid-station electrode not modelled. Changed numbers (2 km, R_E 5 Ω, s 100 %): 3I₀ 855 → **556.9 A**, EPR 4277 → **2784 V (35 %)**, clearing 0.455 → **0.587 s**; solid 4995 → **1225.9 A**, 24 977 → **6129 V (77 %)**, ratio 5.85 → **2.20**; NER at 25 Ω 232 A / 5807 V (the reviewer's values reproduced). C2 stem 557 A, key **2785 V** (W-02 928, W-03 5000, W-04 56 850); C3 key «أعلى، نحو الضعف» (1226 A, 6130 V); C5 I_E 557 A, key **886.5 V** (W-07 1300.4, W-08 443.2); C6 touch **666 V** vs step **81 V**; W-06 2619 V; W-11 296 / 81 / 21 V; §6.4 1425 V; E1's second step is now "15.1 % of E" (the same 600 A at 5 Ω no longer holds); Q1 I_E 200…900 A with I_E·R_E < 7967 V (46 pairs; 1000 A dropped so W-03 never equals the key); Q2 I_E {200, 300, 500} A; reserved V-18 at t_s 0.587 s: 174.16 / 242.31 V (50 kg), 235.72 / 327.95 V (70 kg). `check_earth.py` rebuilds the loop with `check_sc.py`'s numpy sequence-network harness (fault impedance s·R_E) for 36 cases; a unit test checks EPR < E (and the % readout < 100 %) over the whole slider range. Spec §0, §2, §3, §4, §5, §6, §9, §11 updated.
- Release follows the labs' rule: after independent review rounds converge, and O-1/O-2/O-3 stay with the owner.

## D-071 — Earth lab (`earth`) released

- Review round 1 (research/REVIEW-earth-r1.md): safety and the owner's rule held (voltages only, no verdict, banner on every screen); one Important item EARTH-I1 — EPR computed outside the fault loop could exceed the phase voltage. Fixed in 7f3c018: the electrode is in the loop (3·s·R_E in the zero-sequence path); NER 556.9 A / 2784 V, solid 1225.9 A / 6129 V at 2 km, 5 Ω; EPR < phase voltage over the whole slider range (unit test).
- Review round 2 (research/REVIEW-earth-r2.md) converged with an independent model. `ready: true`.
- Deferred minors: m-2 (C12 «جهد خطِر» wording kept as a hazard warning, owner may reword), m-3 (safety card states C12/C13's gist by design), m-4, m-5 (optional Q1 cap). Owner decisions O-1 (shock criterion, default none), O-2 (NER value), O-3 (§B11 terms) remain open in NEEDS-AHMAD.

## D-072 — «المعرض»: 3D distribution-transformer cutaway (EXPANSION item 4, 3D part)

- Route `#/gallery/tx`, its own page chunk (`src/rmu/TxPage.tsx`, loaded by `src/rmu/route.tsx`) and its own 3D chunk (`src/three/tx/txScene.ts`) on the 3D kit (Stage, CameraRig, Overlay, TextAlt), the RMU gallery's pattern. Pure data in `src/three/tx/model.ts` (dimensions, cut, anchors, views) and `src/rmu/txStrings.ts` (texts, lab links, sources). Procedural geometry only.
- Content: a generic oil-immersed ONAN unit, 500 kVA 13.8 kV / 400 V as in the game data, **conservator type** (hermetic named in the text); corrugated fins on three sides, conservator with oil-level gauge and silica-gel breather, three HV and four LV bushings (a, b, c, n), off-load tap-changer head (dial 1–5, "DE-ENERGISED ONLY"), three-limb core with LV (inner) and HV (outer) windings, leads, oil surface, rating plate (generic, says so) and tank earthing terminal. 11 Arabic HTML hotspots with English mirror; each part card links the labs that explain it (tx: losses, taps, vector group; load: heat, oil, hot-spot; sc: impedance; earth: the terminal) and carries `TR` source chips where it quotes a value (uk 5 %, P0 0.75 kW, taps, Dyn11, 13.8/0.4 kV).
- Safety: the tap changer is described only as operated de-energised on both sides, isolated, proved dead and earthed, by an authorised person under the employer's rules; never in service. A safety note on the page links «الميدان» (`#/field/isolate`); a unit test checks the wording in both languages.
- Cutaway: one clipping plane (as the RMU) cuts the tank walls, fins, skids, core, windings and leads, never the cover and what stands on it; stencil caps on medium/high, back-face section colour on low. Inside hotspots appear from cut 0.4; picking an inside part opens the cut at 0.75 (through the HV and LV windings, in front of the core limb).
- Accessibility: parts list (buttons), visible parts table (the scene's copy hidden from screen readers), live region (part picked, view, cut), canvas keyboard (arrows, Shift+arrows, + / −, Home, 1–4), Tab through the hotspots, reduced motion = cuts (CameraRig), render on demand (no ambient motion), dispose to zero GPU memory, text fallback without WebGL.
- Links: catalogue card `galleryTx`; an «المعروضات» nav on both gallery pages; the map's «المعرض» place is now shown (`ready` when an exhibit is ready) and lists both exhibits as chips (`Place.links`); `#/gallery` opens the RMU exhibit. The «الميدان» place stays off the map (unchanged).
- Budgets: `scripts/gates.mjs` checks one `TxPage-*` chunk ≤ 32 KB gzip and one `txScene-*` chunk ≤ 40 KB gzip (measured 8.3 KB and 5.5 KB; the shared kit chunk 3.9 KB, the RMU scene 11.0 KB, entry 128.2 KB of 130 KB). The kit (stage, controls, overlay) is now a shared chunk between the two scenes; the entry chunk stays free of three.
- Tests: `tests/unit/tx3d.test.ts` (parts and anchors, lab links exist, safety wording, values vs the game unit, cut geometry, routes and map links); `tests/e2e/tx3d.spec.ts` (low tier under SwiftShader, keyboard to all 11 hotspots, reduced motion, axe and no sideways scroll at 1280 and 360 px in both languages, dispose → 0, WebGL off). Terms §B12 (T142–T150) pending owner sign-off; LIMITS row added.
- `ready: true` so the links show; like the RMU pages it should get an independent review round (safety wording, technical text) before any deploy.

## D-073 — Transformer exhibit (#/gallery/tx) released

- Review round 1 (research/REVIEW-tx3d-r1.md): technical text and safety wording correct; three Important items fixed here: TX3D-I1 the oil surface sat below the cover (a gas space in a conservator unit) → `OIL_Y` 1.135, just under the cover; TX3D-I2 «المحايد» → «التعادل» (T16); TX3D-I3 values split from units at 360 px in Arabic → `.rmu-page bdi` (not `.k-long`) kept on one line, checked in the browser: no split run left on the page with every card open.
- Verification: tx3d and rmu e2e 12/12, bidi unit tests, gates. Round 2 was not run separately: the three fixes are small and each was checked directly (owner asked to save usage).
- `RMU_PLACES.galleryTx.ready = true` (D-072 said ready: true at build; it was held at false until this review). Deferred minors M1–M5, M7 (wording nuances: name "de-energised" once in the tap card, hermetic variants, "largely sets" uk, "near earth potential", P0 wording, summary helper).

## D-074 — In-app motion setting («الحركة»)

- Settings → «العرض» has a third choice row «الحركة»: «حسب الجهاز» (default, follows `prefers-reduced-motion`), «مخفَّفة» (reduce), «كاملة» (full). Stored in `gs.motion` (absent = device; «حسب الجهاز» removes the key; no migration). It travels with the transfer code like every `gs.` key.
- One source of truth: `src/ui/motion.ts` — `resolveMotion(pref, osReduce)`, `reducedMotion()`, `onMotionChange()`, `initMotion()` (called in main.tsx before the first render). The 3D stage reads `reducedMotion()` and subscribes, so the city, RMU and transformer scenes (camera flights, flicker, ambient motion) follow it live; `reducedMotionQuery()` in tiers.ts is gone.
- CSS: `initMotion()` keeps `html[data-motion]` = `reduce` | `full` (the resolved value, updated on a setting or OS change). Every reduced-motion rule is now written as `:root[data-motion='reduce'] …` instead of `@media (prefers-reduced-motion: reduce)` (styles.css global kill switch, map cable/beacon/pin ring, RMU hotspot transition), so «كاملة» overrides an OS request and «مخفَّفة» applies without one. No CSS uses the media query directly any more; the game's animations and the crew trucks are CSS or 3D and so follow too. Cost: without JS the media query no longer applies, which is moot (the app is JS).
- Tests: tests/unit/motion.test.ts (resolution table, storage, attribute, live notify); tests/e2e/motion.spec.ts (OS no-preference + reduce: map cable stopped, city flight and RMU operation are cuts; OS reduce + full: cable runs, city not reduced; keyboard choice applies live without reload; 360 px axe clean in AR and EN).

## D-075 — Expansion closed for this round; two items deferred (2026-12-05)

- Done since EXPANSION (D-050…D-074): power, tx, rel, load, cable, pv and earth labs released after independent reviews; district map; 3D RMU gallery and field procedures; 3D transformer exhibit; spaced mixed review and skip tests; in-app motion setting. Full e2e suite 98/98 (one tx3d assertion made to wait for the React effect that sets the cut: a test race, not a product bug).
- Deferred, with reason: three.js r180 → r187 (the current version passes every 3D gate and test; an upgrade is risk without a user-visible gain now); a separate map review round (the map is covered by unit and e2e tests incl. axe, keyboard and 360 px; the owner asked to save usage). Both stay listed in STATUS "Next".
- Version 1.3.0. Nothing deployed; deploy only on the owner's «انشر».

## D-076 — three.js r180 → r187 (research/X2 W9; deferred in D-075, now done)

- `three` and `@types/three` pinned exactly at 0.187.0 (no caret; 0.187.0 was published 2026-10-30). The r181–r187 changes that touch Tayyar: `PCFSoftShadowMap` is removed for WebGLRenderer (r186; it logged a warning and fell back to PCF, which has been soft since r182), so the city, RMU and transformer scenes now set `PCFShadowMap`; RoomEnvironment (r183) and PMREM (r187) changed internally, which shifts image-based light slightly. Not used, so nothing to do: `THREE.Clock` (removed from the city in D-051), the async WebGPU-renderer methods, `Matrix3.scale/rotate/translate`, `iridescenceThicknessRange`. The shader chunks `kit.ts` and `sky.ts` patch (`project_vertex`, `map_fragment`, `roughnessmap_fragment`, `emissivemap_fragment`, `fog_fragment`, `color_vertex`, `tonemapping_fragment`, `colorspace_fragment`) all still exist.
- Sizes (vite, gzip, as `gates.mjs` reports in KiB): `three` 139.6 → 151.2 (budget 160), `three-post` 11.3 → 11.5, `city` 20.8, RMU `scene` 11.0, `txScene` 5.5, overlay 3.9 (unchanged); entry 131.8 kB unchanged and still free of three.
- Look (SwiftShader, DPR 1, medium tier, before/after screenshots): city identical (no pixel differs by more than 16/255; mean +0.5 level); RMU and transformer cutaways a little brighter from the RoomEnvironment/PMREM change (mean +2.7 and +4.4 levels; 8.7 % and 2.4 % of pixels differ by more than 16/255, spread over env-lit surfaces, no change in shape, shadows or colours). Accepted as the upstream look; no compensation.
- Tests: the first render test of `three.spec`, `rmu.spec` and `tx3d.spec` now also fails on any `THREE.` console warning or error (shader compile errors, deprecations). Results: `node scripts/gates.mjs` all 9 gates pass (incl. vitest with three-tiers); e2e three, rmu, tx3d, motion and map specs 30/30 (Chromium, SwiftShader, one worker). No `THREE.` warning in the console before or after the upgrade.
