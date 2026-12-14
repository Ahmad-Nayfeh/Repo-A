# STATUS — read this first

_Last updated: 2026-12-14 (redesign D-095 phase 1 shipped to `claude/tayyar-platform`, not deployed)_

## Current phase — Tayyar platform (labs + game + one engine)
- **Redesign D-095 (2026-12-13, owner request):** home is «المسار» (`#/`, src/path/: one next step, 7 units of stations derived from existing progress; no migration), the map moved to «استكشف» (`#/explore`; `#/map` redirects), four tabs with a bottom bar on phones, a visual identity per section (src/sections.css), light theme following the device by default (old saved dark default migrated once), map art and game network on theme tokens, phone rules (src/mobile.css; text ≥ 14 px and targets ≥ 44 px enforced in layout.spec). Review round 1: research/REVIEW-redesign-r1.md (0 Critical, 6 Important, all fixed; re-verified in code 2026-12-14). **Phase 1 shipped 2026-12-14** (merged into `claude/tayyar-platform`; not deployed, no version bump): 9 gates pass, full Playwright suite passes on the build (192 of 192, Chromium); old deep links (`#/control`, `#/lab/*`, `#/gallery/*`, `#/field/isolate`, `#/shift`, `#/map`) covered in tests/e2e/path.spec.ts. Open: M-1 (overlapping 3D hotspots at 360 px) left to D-096; the field page still puts its intro before the 3D stage on phones. Proposal and evidence: research/PROPOSAL-identity-3d.md. Next: D-096 (3D B1–B3).
- Interlocking lab `ilock` (D-094, 2026-12-13, owner request; released after independent review rounds 1–3, research/REVIEW-ilock-r1…r3.md): «التعشيق: من القفل الميكانيكي إلى منطق الحجب», all four kinds (mechanical, trapped-key, electrical, protection logic: reverse blocking, intertripping, reclose blocking, synchro-check, dead-bus supervision) as a 15-step «لكن… فتضيف…» chain plus a line-up simulator, a key-transfer task, a blocking-timing screen and a which-layer-for-which-hazard screen; engine src/engine/interlock.ts, cross-check validation/check_ilock.py; spec docs/labs/ilock.md; terms §B16 pending sign-off.
- Version 1.5.1 (2026-12-12): new silent explainer video (D-090, `video/silent/`; old narrated pipeline in `video/legacy/`), published on the information page; home link «شاهد فيديو الشرح (3 دقائق)».
- Renamed «تيّار · Tayyar» (D-031). Plan: PLAN.md; decisions D-030…D-047 in docs/DECISIONS.md; research in research/ (REPORT.md, SOURCES.md, reviews round 1–4).
- Version 1.5.0 (2026-12-11), not deployed: D-079…D-089 (3D cable and substation exhibits, game «لماذا؟» links, design pass D-082, tprot lab and opening «لكن… لذلك…» chains, Lighthouse round 2) on top of the redesign D-078. Released labs (`ready: true`, each after independent review rounds with no Critical/Important finding left): transformer protection «لكن… فتضيف…» pilot (D-086), IDMT, short circuit, three-phase, power and PF, transformer (D-059), reliability and FLISR (D-063), transformer loading in heat + EV (D-065), MV cable sizing (D-066), rooftop PV on LV feeders (D-069). Places: district map home (D-056), 3D RMU gallery «المعرض» and field procedures «الميدان» (D-068); 3D transformer cutaway in «المعرض» `#/gallery/tx` (D-072, released D-073). Earth lab released (D-071), voltages only until the owner picks a shock criterion. Specs in docs/labs/. Links game → lab («لماذا؟»: trips → IDMT; from the results screen overload → cable, earth fault → sc, restoration → rel, each with a «من مناوبتك» card and a way back to the same shift, D-081) and each lab → game («في الشبكة»).
- Engine: threephase.ts, per-unit, IEC 60909 path, deterministic dmath (sin/cos/atan2 in degrees). Cross-checked in Python: validation/ (SC, PU, 3PH; docs/VALIDATION.md).
- Game frozen: pinned baseline of 120 seeded runs; new behaviour opt-in.
- 3D (D-051…D-054): the city runs on the 3D kit (`src/three/{stage,controls,overlay,tiers,anim}.ts`): GPU tiers with the `gs.q3d` override, on-demand loop, reduced motion, flicker ≤ 3 Hz, leak-free dispose, runtime environment (no HDR). three.js 0.187.0, pinned (D-076).
- Gates: `node scripts/gates.mjs` (9 gates, incl. 3D chunk budgets and the entry-free-of-three check); e2e incl. tests/e2e/three.spec.ts; Lighthouse and offline results in docs/RELEASE-CHECKLIST.md.
- Spaced, mixed review (D-067): a work order in the control-room inbox when lab skills are due (1 → 3 → 7 → 21 → 60 days, wrong → tomorrow), answered at `#/recall` with the labs' seeded items, interleaved across labs; optional skip tests on map places mark tested skills known. No new storage.
- Lighthouse/a11y/offline pass (D-084, 2026-12-11): every page ≥ 90 performance and 100 accessibility on mobile in Arabic and English (desktop 100) after round 2: game and engine out of the entry, one language's strings at load, Arabic font subset, metric-adjusted fallbacks, 3D gallery starts on a tap on software GL; lab steps open with a hidden h2; 3D exhibits start after the page is shown; offline e2e covers nine main routes. Table: docs/RELEASE-CHECKLIST.md.
- Design review round 1 (D-082, research/REVIEW-design-r1.md): all 37 findings fixed — values and units in logical order on every Arabic page (bidi() with U+202F and per-value isolates), home map as a landscape hero from 600 px and a short portrait hero on phones, pin safe area, even grids, measured plots, bottom sheets, one locked card per lab step, Readex Pro display face (self-hosted, OFL), ten lab icons, warm light theme; layout.spec adds reading-order, orphan-heading and ragged-grid checks.
- Redesign (D-078): the map is home (`#/`); control room at `#/control`; three tabs «الرئيسية · الموسوعة · الإعدادات»; one design system (tokens, card, buttons, page header) on every page, light theme kept; layout guard `tests/e2e/layout.spec.ts`.
- Motion setting (D-074): Settings «الحركة» = حسب الجهاز / مخفَّفة / كاملة (`gs.motion`), one helper `src/ui/motion.ts` + `html[data-motion]` for CSS and the 3D stage.
- What is simplified, unverified or left out: docs/LIMITS.md. Owner tasks: docs/NEEDS-AHMAD.md.

## Earlier phase (kept for history)
v3 shipped (D-019…D-029): realistic 3D night city (default), one integrated career (control room, work orders, SLD design review, RMU inspection, SCADA/RTU points, codex, certifications), lesson voice, select-before-execute. Published at https://ahmadnayfeh.com/apps/grid-shift/app/. Not done: engine depth (3-position switches, tee-off CB relay and transformer faults, SF6 states, ATS automaton), re-recording the explainer video, pedestrians.

## What exists (evidence)
- **Night Shift** (training ×3, daily, free play easy/normal/hard) and **Grading** (relay chain, TCC chart, reference grading), AR/EN, desktop + phone.
- Tests: 64 Vitest (unit, golden, property, gates, replay) + 8 Playwright e2e (CI runs them on Chromium, Firefox, WebKit); `node scripts/check_sources.mjs` in CI (source IDs, S-ID coverage, employer-data check).
- Golden results: docs/VALIDATION.md (power flow, short circuit, protection, reliability, thermal, grading).
- Release reviews: physics/safety — PASS on re-verification; playtest/UX/Arabic — pass-after-fixes, leftovers fixed (log translation regression, hints, Arabic gender, tap sizes). Reports in docs/qc/.
- README with screenshots + gameplay GIF/MP4 (refreshed after fixes).
- Deployment: the game runs at https://ahmadnayfeh.com/apps/grid-shift/app/ and its information page is https://ahmadnayfeh.com/apps/grid-shift/ (moved from the old hub on 2026-11-20; publishing is `scripts/deploy-site.sh`; full record in docs/site-move.md).

## Gates passed (evidence)
- Phase 1 exit: PASS — research/REVIEW-phase1.md §E.
- Phase 3 exit: PASS — docs/design/REVIEW-phase3.md §H.
- Release 1 physics/safety: PASS — docs/qc/REVIEW-release1-physics-safety.md (Re-verification).
- Grading review: engineering items GR-01..06 PASS on re-verification (docs/qc/REVIEW-grading.md).
- Daily condition-of-the-day rotation (D-017): 7 conditions, all gated solvable.
- Release 1 playtest: pass-after-fixes → fixes applied — docs/qc/REVIEW-release1-playtest.md (Re-verification) + D-015.

## Next (priority)
000. **`ilock` (D-094)**: owner sign-off on terms §B16 and on the assumed key sequence (NEEDS-AHMAD §12).
00. **«لكن… فتضيف…» method (D-083)**: docs/METHOD-but-so.md + kit `ButSoChain`; pilot lab `tprot` «حماية المحوّل: من المصهر إلى المرحّل» released (D-086) after review rounds 1–2 (research/REVIEW-tprot-r1.md, -r2.md); roll-out: `idmt` (D-087), `cable` (D-088), `earth` (D-089), `sc` (D-091), `tx` (D-092) and `rel` (D-093) opening chains; review r1 of the sc/tx/rel chains done and fixed (research/REVIEW-chains-sc-tx-rel-r1.md: 6 Important, 17 Minor; tx now 9 steps, rel reordered) — next: the owner's sign-off on terms §B15 and a retrofit chain screen for `idmt` and `cable` (METHOD §5).
0. Package substation gallery `#/gallery/substation` (D-080) released after review round 1 (research/REVIEW-sub3d-r1.md); terms §B14 pending owner sign-off. MV cable gallery `#/gallery/cable` (D-079) released after review round 1 (research/REVIEW-cable3d-r1.md). Owner items in docs/NEEDS-AHMAD.md §12. Deferred (D-075): a separate map review round (three.js r187 done, D-076). The Minor review items of D-062…D-073 are fixed (D-077) except the owner decisions listed there.
1. ~~Independent review of Grading mode~~ done: docs/qc/REVIEW-grading.md — fail → fixes (D-018) → re-verification pass-after-fixes; GR-07 phone layout fixed afterwards (sticky compact status, failing-rule count, larger chart labels).
2. Roadmap: home district & condition-of-the-day; earth-fault grading; Heatwave once LV transfer/demand response is modelled (D-016).

## Known problems / open
- Riyadh MV earthing practice, SEC FPI settings, crew times, cold-load pickup magnitude: not public → labelled assumptions.
- `main` branch does not exist (single working branch is the default) — see NEEDS-AHMAD §2.
