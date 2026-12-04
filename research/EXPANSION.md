# EXPANSION — the bigger Tayyar (round X, 2026-12-04)

Owner brief (2026-12-04): grow the app much further, accept a new identity, research widely, build in rounds, much more 3D with high-quality graphics. Inputs: research/X1-expansion-directions.md (topics, audiences, ranked top 10), research/X2-3d-graphics.md (3D audit and kit), research/X3-identity-structure.md (identity options, learning science). This file turns them into decisions and a build order. Decisions are logged as D-050 onward in docs/DECISIONS.md.

## 1. Identity (X3 option C, adopted)
- Name stays «تيّار · Tayyar». Line: «شبكة 13.8 kV كاملة بين يديك: شغّلها، وافهم لماذا تعمل» / "A whole 13.8 kV grid in your hands. Run it. Understand it."
- The organising idea is **one district** (one engine, one grid). The app is a set of **places** in that district, reached from an illustrated 2D map (fast on any phone; WebGL only when a place's 3D scene is opened):
  - غرفة التحكم — the shift game (operate).
  - المختبر — the labs (understand).
  - الميدان — field procedures on 3D equipment: RMU anatomy, interlocks, a generic switching schedule, the five safety rules (do it safely).
  - المعرض — 3D equipment explorer with cutaways: RMU, distribution transformer, cable cross-section, pad-mounted substation (see inside).
  - later: ساحة المحوّلات (heat/EV loading), مكتب التصميم (cable sizing, PV), مركز التحكم الآلي (reliability, FLISR).
- Nothing is locked (D-032 stands): every place is open; certificates gate only kinds of game work; progress is per skill.
- Tabs: the four tabs stay until the map exists; then «المناوبة · الخريطة · الموسوعة · ملفي» (settings inside ملفي). This renames D-032's tabs; recorded as a decision, flagged for owner review in NEEDS-AHMAD.
- Visual: keep the night palette (amber #f4b740, energised cyan #3cc0ff; red/green/amber keep their meanings). Fonts: IBM Plex Sans Arabic (body) + one OFL heading face if the entry budget allows. Motion carries meaning; honour reduced motion everywhere, including 3D.

## 2. Content order (X1 ranking, adjusted for what already exists)
| # | Item | Place | Effort | Note |
|---|---|---|---|---|
| 1 | `power` lab (AC, P/Q/S, PF correction) | المختبر | M | building now |
| 2 | 3D hygiene + 3D kit + 3D gates (X2 §10 steps 1–4) | all 3D | M | fixes a 6.4 Hz flicker (WCAG 2.3.1) and battery drain in the live game |
| 3 | 3D RMU explorer + field procedures (3-position switch, earthing switch, interlocks, switching schedule, five safety rules, generic and sourced) | المعرض, الميدان | M–L | biggest gap found (X1 §2) |
| 4 | `tx` lab (losses, taps, vector groups, parallel operation) + 3D transformer cutaway | المختبر, المعرض | M | |
| 5 | District map home + identity pass | الخريطة | M | |
| 6 | Heat + EV transformer loading (reuses the validated IEC 60076-7 thermal model) | ساحة المحوّلات | S–M | |
| 7 | Reliability + FLISR lab (reuses CML/CI from sim.ts) | مركز التحكم الآلي | S–M | |
| 8 | `cable` lab (ampacity tables as given data, voltage drop, cross-section in 3D) | مكتب التصميم | M | unlocks the game's overload «لماذا؟» |
| 9 | Rooftop PV on LV feeders (balanced first; SEC PV connection standard v3.2 public values with dated chips) | مكتب التصميم | M | |
| 10 | Spaced, mixed review in the inbox; skip tests per place | all | S–M | learning science X3 §2 |
| 11 | `earth` lab, concept-first (no numeric shock criterion until the owner decides) | المختبر | M | |

Each item: spec → engine + Python cross-check (where there is physics) → build → independent review rounds until no Critical/Important finding → `ready: true`. Nothing is deployed to the live site without the owner.

## 3. 3D rules (from X2)
- WebGL 2 only (WebGPU not yet on enough Android devices). One shared three.js chunk ≤ 160 KB gzip, ≤ 40 KB gzip per scene, entry chunk never imports three (new gate).
- Quality tiers by GPU, not screen width; user override. DPR ≤ 1.5 on phones. Render on demand; stop the loop when idle or hidden.
- Lighting: runtime RoomEnvironment through PMREM (no HDR file), Neutral tone mapping, baked AO and contact shadows; N8AO only on the high tier.
- Geometry fully procedural (extrude, lathe, tube, instancing); no downloaded or vendor models. Cutaways by clipping planes with caps.
- Arabic labels as HTML overlays; every 3D scene has a text alternative (state table + live region) and keyboard control; reduced motion removes flashes and camera flights.
- Tests: SwiftShader Playwright screenshots at a fixed frame, draw-call and leak checks.

## 4. Risks kept in view
Scope creep (a place ships only with real content and its check); safety wording in procedures (generic, sourced, "does not replace your employer's rules"); 3D size and low-end phones; Arabic readability; correctness as topics grow; recent Saudi rule changes need dated source chips.
