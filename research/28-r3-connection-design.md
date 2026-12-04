# 28 — Round 3: connecting the game and the labs (concept map, learn/do patterns, naming, information architecture, lab priority)

_Research round 3, design research. Written 2026-12-04. Inputs read first: `research/AUDIT.md` (§0, §1.4, §2, §4, §5, §9), `19-pedagogy.md` (B3, B4.4, B5), `25-r2-pedagogy.md` (Q1, §2.5, §3.3, §5.3, "Design decisions"), `22-product-platform.md` (§0, §1.2, §4.4, §5.3), `18-learners-gap.md` (A1, A3), `23-r2-saudi-context.md` (§0, §1, §4.2, decisions), `docs/DECISIONS.md` D-027. Code read: `src/engine/sim.ts`, `grading.ts`, `shortcircuit.ts` (result type), `src/engine/scenario/district.ts`, `src/data/params.ts`, `src/career/*`, `src/ui/{Game,Results,NavBar,Pages}.tsx`, `src/world/rtu.ts`, `src/ui/hints.ts`, `src/i18n/{ar,en}.ts`. Line numbers refer to the files as they are on this branch._

Labels: **[V]** read in a primary source; **[S]** snippet / secondary / third-party only; **[D]** design opinion or derivation made here; **[code]** read in this repository. Web sources are R3C-xx (table at the end). Earlier IDs (LRN-, PED-, R2P-, R2S-, PRD-) refer to research/18, 19, 25, 23, 22.

Lab IDs used below (from research/20 and 21): **C1** phasors & AC (`phasor`), **C2** power & PF (`power`), **C3** three-phase (`3ph`), **C4** transformer (`tx`), **C5** per-unit (`pu`), **C6** cable voltage drop & ampacity (`cable`), **D1** short circuit (`sc`), **D2** IDMT & grading (`idmt`), **D3** earthing (`earth`), **D4** motor starting (`motor`).

---

## 0. Summary

1. **The game already shows the player about 20 distinct physics-bearing situations** (§1.1). Almost all of them come from three engine results the game already computes: the short-circuit result `sim.sc` (`sim.ts:254`), the power-flow result `sim.pf`, and the relay records (`sim.ts:322`). **D1 (short circuit), D2 (IDMT) and C6 (cable) explain most of what happens on screen.** C4 (transformer) explains the design-review and inspection jobs. C1 and D4 have **no direct game situation** today.
2. **A "لماذا؟" payload is feasible today for D1, D2, C6 and the grading mode**, because every input is in the scenario or the sim. Four gaps need small engine changes: (a) relay time-to-operate is not stored in `RelayRecord`; (b) the electrical distance from breaker to fault is not stored; (c) the current through each FPI is reduced to two booleans; (d) the SLD cases' numbers (`In ≈ 42 A`, `≈ 1000 A`) are hand-typed strings, not engine output. One integrity rule matters most: **the lab must call the same engine function with the same options the game used** (`cFactor: 1.0, maxCase: false`, `rOp`), or the "why?" screen will show a different number from the shift.
3. **Learn/do patterns from products (§2):** a single "next step" on the home screen (Duolingo path, R3C-01); "test out" instead of locks (Duolingo Jump Here R3C-02, Khan course challenge R3C-07, MSFS 2024 "skip to the checkride" R3C-15); a learning mode that experienced users can switch off (Exercism, R3C-04/06); topics in any order with a recommended sequence (Brilliant, R3C-09); a reference manual that sits beside the puzzle and is not a gate (Zachtronics, R3C-14); review prompts inserted into the course flow (Codecademy, R3C-16). **None of the products studied gates the core activity behind lessons for users who can show competence.**
4. **Naming (§3):** keep the single brand **«تيّار»**. The owner's rule "one game, not separate games — life is integrated" (D-027) argues against two branded halves. Name the two sections as **places in the same world**: **«غرفة التحكم»** (the current home, already used in `hub_title`) and **«المختبر»**. Use verbs («جرّب»، «توقّع»، «افهم») for buttons, not for tabs.
5. **IA (§4):** 4 bottom tabs: **غرفة التحكم · المختبر · الموسوعة · الإعدادات** (Material/Android: 3–5 destinations, R3C-12). Lab routes are `#/lab/<id>`, with presets via `?p=`. "Why?" goes through `#/why?p=…&ret=…`, and `ret` is the existing replay link cut at the decision point. Spaced review is `#/practice`; `#/review` is already taken by the SLD job. Lab items appear in the same work-order inbox as «تدريب» jobs.
6. **Progress (§4.4):** one versioned envelope `gs.p` (v2) holds career, game and **skills**. Skills are the shared currency: lab challenges build them, and game events supply the "transfer item" that research/25 §3.3 requires for Mastered. The v1→v2 migration reads every legacy `gs.*` progress key. `TY1.` codes still import; exports become `TY2.`. **Nothing is ever locked.** Every existing gate (SLD level by certificate, the protection job behind `op1`) gets a second, lab-based route in, and a "checkride" route as well.
7. **Codex (§4.5):** merge into one «الموسوعة» with three card kinds. **fact** = today's 26 sourced cards, still unlocked by doing, with "show anyway". **idea** = each lab's «الفكرة» plus its formula, always readable. **term** = the glossary from research/22 §1.2, which absorbs the 15 inline terms in `Pages.tsx`. Those 15 terms currently break the research/23 §4.2 convention (Arabic-Indic digits and "ك.ف" inside technical terms).
8. **Priority (§5).** Build order: **D2 IDMT → D1 short circuit → C2 power & PF (with a phasor screen) → C4 transformer → C3 three-phase**. These five are the excellent core. Then C6 cable, C5 per-unit (folded into D1/C4 as a component first), C1 as a standalone lab, D3 earthing, D4 motor. Reasons: the strongest game links plus engine reuse (D2, D1); the strongest exam coverage plus grade-A misconception evidence (C2, C4, C3). D3 has the strongest single misconception figure (M8, 88%) but the highest build and sourcing risk; D4 has no game link and no engine.

---

## 1. Concept map from the actual game

### 1.1 Game situations → lab concepts → "لماذا؟" payload

"Payload" = what the «لماذا؟» button would pass to the lab (research/25 §2.5 rule 2: "pre-loaded with the player's own case"). "Computed?" says where the engine already has the value.

| # | What the player sees (where) | Lab(s) and concept | Payload values | Computed? (file:line) | Missing |
|---|---|---|---|---|---|
| G1 | **Feeder breaker trips at the grid station.** Log line `log_trip` "{cb} tripped ({element})" with `iA`, `i0A` (`sim.ts:351`); alarm `al_trip` (`rtu.ts:77`); evidence panel "phase current {ia} A · residual (3I₀) {i0} A · phases {ph}" (`Game.tsx:466-468`). | **D2** IDMT: why this element and why this time. **D1**: where the current came from. | Relay settings for that CB: phase and earth `{curve, pickupA, tms}` and `breakerOpenS` (`district.ts:146-150` from `PROTECTION`, `params.ts:87-95`: SI, 400 A, TMS 0.1; earth SI, 150 A, TMS 0.1; 0.06 s). Currents seen `iMaxA`, `i3i0A` (`sim.ts:316-322`). Observed trip time = trip log `t` − fault `t`. Element chosen. | Settings in `net.relays`; currents in `relayRecords` (`sim.ts:322`); the time can be recomputed with `elementTime` (`protection.ts:37-41`). | `RelayRecord` has no `tOpS` (time-to-operate) or the settings used. Relay settings are **never shown** to the player in the game. Store `{tOpS, settings}` in the record. |
| G2 | **"Fault current {ik} A, earth current {i0} A"** in the results "what happened" text (`Results.tsx:44`, `en.ts:140`), with cable, % along, fault type and cause. | **D1** short circuit (I″k vs distance; type 3PH/SLG/LL/DLG; c factor; min vs max case). **C5** if the lab shows Ω↔pu. | `skMVA` 450, `rx` 0.07, `z0OverZ1` 1.0, earthing `resistance{rOhm}` from `nerCurrentA` 1000 A or `solid` (`params.ts:24-35`, `district.ts:69`); cable type 3×300 Al `{rOp 0.130, r20 0.100, x 0.108, r0 1.9, x0 0.08, c0nF 273}` (`params.ts:37-55`); route length from the breaker to the fault (Σ ring cable lengths + `frac`·length); `type`, `rfOhm` (`district.ts:33-37, 188-198`); the game's options `cFactor 1.0, maxCase false` (`sim.ts:254`); observed `ikA`, `earthCurrentA`, `ipA`, `kappa`, `z1`, `z0` (`shortcircuit.ts:72-81, 236-245`). | All in `scenario` and `sim.sc`. | (a) The breaker→fault distance is not stored (walk `scenario.rings[].cables` up to `fault.cable`). (b) `Results.tsx:21` labels the current **through the breaker** (`rec.iMaxA`) as "fault current". This equals `sc.ikA` only for a radial path with no other contribution, so the lab should show both. (c) κ and ip are computed but never shown. |
| G3 | **Fault passage indicators** flag phase/earth at RMUs up to the fault (`sim.ts:255-272`); FPI types three-phase / earth-only / mixed by difficulty (`district.ts:26-28`); hint text "Indicators flag from the source up to the fault…" (`en.ts:242`); glossary "Earth-only FPI". | **D1** (current flows only between source and fault), **C3** / sequence (residual 3I₀ = 0 for 3PH and LL faults, so earth-only FPIs cannot see them), **D3** (MV neutral earthing sets the size of 3I₀). | Per FPI: segment `iMax`, `i3i0` (`sc.cables.get(seg)`), pickups 400 A phase / 60 A earth (`params.ts:97-100`), FPI type, the fault type, and which side of the fault the FPI sits on. | Computed transiently in `onTopologyOrFaultChange` (`sim.ts:256-270`). | Only booleans are kept (`FpiState`). Keep a snapshot `{fpi, iMaxA, i3i0A}` at latch time so the lab can draw the current profile along the ring. |
| G4 | **"Earth-only indicators cannot see a fault with no residual current"** (`Results.tsx:46`, `measuredVsActual`). | **C3** (phase vs residual; Σ of three phase currents), sequence networks (part of D1 or a C3 screen, N7 graphical-first). | `seq` of the CB segment (`BranchFault.seq`), `ia/ib/ic`, `i3i0`, fault type. | `BranchFault {seq, ia, ib, ic, i3i0, iMax}` (`shortcircuit.ts`, AUDIT §2.4). | **No angles**: no `atan2`/polar helper (AUDIT §2.8). The phasor view needs `arg()`, which is fine outside hashed state. |
| G5 | **Phase vs earth element** in the trip record and log. | **D2** (two elements, two pickups: 400 A vs 150 A), **D3** (NER limits earth-fault current to about 1000 A, so the phase element may not see an SLG). | Both elements' settings, `iMaxA`, `i3i0A`, NER ohms. | Yes (G1, G2). | As G1. |
| G6 | **Breaker trips again on a trial close** (toast `tripped_again`, `Game.tsx:119`; `dutyUsed` log "closed onto the fault (duty left {left})", `sim.ts:655-657`). | **D1** (making a short circuit: peak current ip = κ·√2·I″k), **D2** (the relay travel resets and starts again). | `ipA`, `kappa`, `ikA` at the new topology; `faultMakeLeft`. | `shortcircuit.ts:239-245`; `sim.ts:655`. | ip/κ are not shown anywhere. The making-capacity value of the switchgear is not in `params.ts`; only "21 kA 1 s" is (`params.ts:20`). Needs a sourced peak-making value before the lab claims a limit. |
| G7 | **Conductor overheated** (I²t above the adiabatic limit) (`sim.ts:341-344`, `log_conductorDamage`) and **cable screen overheated** (`sim.ts:324-329`, `log_screenDamage` with kA). | **C6** (short-time rating I²t ≤ (k·S)²; screen rating), **D1** (I″k and clearing time), **D2** (slow clearing, because time is the lever). | `ikA`, clearing time `tClear` (`sim.ts:340`), `conductorK` 94, `areaMm2` 300, `screenIk1s_kA` 7.0 (`params.ts:48-53`), `earthCurrentA`. | Yes, inline in `sim.ts`. | Not a reusable function (AUDIT §2.6). Extract `adiabaticOk(I, t, k, S)` into the core. `screenIk1s_kA` is [A], borrowed from NKT 3×240, so the lab must show it as an assumption. |
| G8 | **Fault current above the 21 kA switchgear rating** (`sim.ts:345-346`). | **D1** (equipment rating check). | `ikA`, `SYSTEM.equipmentIk` (`params.ts:20`). | Yes. | [D] Hardly reachable with defaults: S″k/(√3·13.8 kV) = 450/23.9 ≈ 18.8 kA at the busbar. The lab can make it reachable by sweeping S″k. |
| G9 | **Overload**: "Minutes above cable rating" in results (`Results.tsx:38`); backfeed through the NOP overloads the other feeder and **trips it on load current** (hint `h3_unbackfeed`, detection `hints.ts:214, 230`). | **C6** ampacity (300 A at 35 °C, 278 A at 40 °C; ring planning loading 50%), **D2** (pickup 400 A vs load current; IDMT trips on a sustained overload), **C2** (I = S/(√3·V); PF 0.85 raises current for the same kW). | Per-cable `pf.cableA`, `cableLoading`; ampacity for the scenario's `groundTempC` (`sim.ts:157`, `params.ts:51-52`); loads `pPeakMW`, `qPeakMvar` × load multiplier at that hour (`sim.ts:196-208`); cold-load multiplier 1.5 [A] (`params.ts:81-85`); relay phase setting. | `powerflow.ts` (`cableA`, `cableLoading`); `sim.ts:154-166`. | No branch P/Q and no source Q (AUDIT §2.3). Derating factors beyond the single 40 °C value are not sourced (AUDIT §9.4). Cold-load magnitude is [A] ("NOT FOUND"). |
| G10 | **Undervoltage minutes** (`sim.ts:162-164`, below 13.1 kV) and the **engineer view "V = x.xx kV"** at an RMU (`Game.tsx:412`); SCADA analog "V" and "I" points (`rtu.ts:58-66`). | **C6** voltage drop (ΔU ≈ √3·I·ℓ·(R cosφ + X sinφ); 1.5% MV planning allocation `params.ts:17`), **C5** (pu ↔ kV), **C2** (the Q part of the drop). | Bus `vPu` along the ring, cable lengths, `rOp`, `x`, loads P/Q, PF 0.85 (`params.ts:68`). | `pf.vPu`, `pf.cableA`. | No exported approximate-VD helper; no angle in degrees; the engineer view hard-codes `× 13.8` (AUDIT §4.2). |
| G11 | **Transformer nameplate at each RMU**: "{kva} kVA · 13.8/0.4 kV · Dyn11" (`Inspect.tsx:67`; `district.ts:114`: 500 / 1000 / 1500 kVA). | **C4** transformer (rated current In = S/(√3·U); Z % 5/6; losses P0/Pk; Dyn11 clock notation), **C5** (Z % on its own base). | `kva`, `zPct`, `xr`, `p0kW`, `pkkW` (`params.ts:56-63`), `pf.trafoLoading` for that unit. | `TRAFOS` and the PF transformer branch. | No magnetising branch, no tap, no phase shift (AUDIT §2.1). LV faults are impossible in the game's SC (`shortcircuit.ts:131`). |
| G12 | **Daily condition "Solidly earthed district"** vs the default low-resistance earthing (`cond_solid`, `district.ts:18, 69`). | **D3** (MV neutral earthing part), **D1** (SLG magnitude depends on Z0 + 3Rn). | `earthing`, `rOhm`, `earthCurrentA`, healthy-phase voltages `vPhase` at the fault (`shortcircuit.ts:81`). | Yes. | The D3 lab as specified in research/21 is **LV** TN/TT/IT; the MV-neutral comparison needs its own screen or a D1 screen. |
| G13 | **Daily condition "Heat: 40 °C ground, summer afternoon"** (`cond_heat`). | **C6** (derating with ground temperature: 300 → 278 A), **C2** (summer peak load shape, `params.ts:76-78`). | `groundTempC`, ampacity at that temperature, hour, load multiplier. | Yes. | As G9: one derating point only. |
| G14 | **Protection settings job = Grading mode** (`#/grading`, `grading.ts`): T/F/I relays, TCC chart, rules "load", "inrush", "hsReach", "primary", "lvWindow", "cti", "backup". | **D2** (directly: CTI 0.3 s, curve families, pickup vs load, high-set), **D1** (case currents: max with c = 1.1 / `r20`, min with 0.5·S″k and LL), **C4** (In, inrush 12×In for 0.1 s, LV fault referred through Dyn11 as I/√3), **C5** (transformer Z referred to 13.8 kV). | The whole `GradingScenario` (`seed, skMVA, cableKm, trafoKVA, inT, feederLoadA, incomerLoadA, lvMaxA, cases[]`, `grading.ts:38-46, 50-86`), the player's `Settings`, and the failing `CheckResult {id, relay, caseId, value, limit}` (`grading.ts:91-129`). The seed alone regenerates the scenario. | Fully. | **Grading never calls `complete()`** (AUDIT §0 item 9), so the protection job never clears. Phase elements only; no earth-fault grading; the fixed 3-relay chain. |
| G15 | **SLD review defects** (`sldCases.ts:27-67`): `relayOnLbs`, `relayNoCt`, `fuseTeeOffSec`, `fuseOverLimit`, `cbNotMiddle`, `vtBusSide`, `noEfi`, `efiRight`, `earthE0`, `incomerNoProt`, `pickupBelowIn`, `highsetBelowLv`, `highsetBelowInrush`. Each shows rule, consequence, source. | `pickupBelowIn` → **C4** (In) + **D2** (pickup). `highsetBelowLv` → **D1** (LV-terminal fault through Z %) + **D2** (high-set reach 1.3×). `highsetBelowInrush` → **C4** (inrush; N1 flux vs EMF) + **D2**. `fuseOverLimit` → **D2** fuse section (D2.3) + **C4**. `incomerNoProt` → **D2** (grading). `relayOnLbs`, `earthE0` → **D1** (breaking vs making short-circuit current). `relayNoCt` → **D2** (the relay–CT–trip-coil chain). `noEfi`, `efiRight` → **D1** (where fault current flows). `cbNotMiddle`, `vtBusSide`, `fuseTeeOffSec` → **no lab**; these are SEC practice and stay codex facts. | `txKVA`, `settings[].value` (c9: 1000 kVA, I> 48 A, I>> 300 A, 2nd-harmonic OFF; c10: 1500 kVA, I> 50 A, I>> 900 A, LV fault ≈ 1000 A) (`sldCases.ts:112-123`). | **No**: the values are hand-typed strings. [D] check: 1000 kVA → In = 41.8 A; 12×In = 502 A > 300 A (defect confirmed). 1500 kVA → In = 62.8 A; LV-terminal 3PH with an infinite source ≈ In/0.06 = 1046 A (≈ 1000 A as stated). | Generate these numbers from the transformer helper (C4) and D1 with a stated source S″k, so the case, the lab and the grading mode agree. Needs transformer-in-SC (AUDIT §0 item 3), or the `TX` cable trick that grading uses (`grading.ts:63`). |
| G16 | **Inspection questions** (`Inspect.tsx:27-40`): relay circuit, flag colours, DI/DO, SF6 zones, interlocks, "why no relay on an LBS". Nameplate "21 kA 1 s", "400 A ring / 200 A tee-off". | Mostly **codex facts** (no lab). "Why no relay on an LBS" → **D1/D2**. "21 kA 1 s" → **D1** (rating) and **C6** (I²t). | Site `kva`, ratings. | Static. | — |
| G17 | **SCADA points** (`rtu.ts:40-66`): DP/DI states, analog V (kV) and I (A) per ring circuit; alarms (`rtu.ts:69-91`). | **C2/C3** (a SCADA "I" is one balanced phase current; P = √3·V·I·cosφ), **C5/C6** (V in kV vs pu vs the 13.1–14.5 kV band). | `vPu`, `cableA`. | Yes. | Analog IOAs are [A]. No P/Q points, because no branch P/Q (G9). |
| G18 | **Cold-load pickup** after restoration (`sim.ts:196-208`); a backfed section can trip later. | **C2** (more current for the same kVA), **D2** (pickup and IDMT on overload), **D4** (motor starting is the physical cause behind air-conditioner cold-load; not modelled). | multiplier, decay, `cableA`. | Yes. | Magnitude is [A] ("NOT FOUND"). D4 has no engine (AUDIT §2.9). |
| G19 | **Loads**: customers and kVA per substation, PF 0.85 (`params.ts:66-70`), the summer/winter load shape. | **C2** (S, P, Q, PF), **C3** (balanced three-phase power). | `pPeakMW`, `qPeakMvar`, multiplier. | Yes. | — |
| G20 | **CML, stars, par, near misses, re-energisation delay, permits, prove dead, earths.** | **No lab** (reliability and safety procedure). Safety links are codex facts (`vpis`, `earth-class`, `three-pos`). D3 (LV earthing) is *not* the physics of working earths and must not be presented as such. | — | — | — |

### 1.2 Codex cards → lab concepts (`src/career/codex.ts`)

| Card | Lab link | Note |
|---|---|---|
| `loop`, `rmu-role` | none (system) | Context for D1 (two sources, NOP) |
| `package` (500/1000/1500 kVA, 13.8/0.4 kV) | **C4** | The source of the lab's default ratings |
| `lbs`, `cb` (make/break short-circuit current) | **D1** (making = peak ip; breaking = I″k), **D2** (relay needs a breaker) | |
| `sec-config`, `fuse-to-cb`, `flags`, `three-pos`, `sf6`, `local-remote`, `di-do`, `sbo`, `protocols`, `ats`, `metered`, `sld-symbols` | none | Practice facts; stay as codex "fact" cards |
| `ratings` (400 A / 200 A, 21 kA 1 s) | **D1**, **C6** | |
| `earth-class` (E0/E1/E2) | **D1** (making current) | |
| `vpis` | none (safety) | |
| `relay` (50/51, 50N/51N) | **D2** | |
| `inrush` (10–12×In, 0.1 s) | **C4** (N1), **D2** | |
| `dy-ef` (LV earth fault not seen by the HV EF element; ≈58% phase current) | **C4** (vector group, Dyn11) + **C3** (1/√3 = 0.577) | Strong idea card |
| `cti` (0.15 / 0.36 / 0.2–0.4 s; SEC margin NOT FOUND) | **D2** | |
| `efi` (25/50 A pickup) | **D1**, **D3** (MV earthing sets 3I₀) | The game uses 60 A ([A], `params.ts:99`); the card says 25/50 A (R15-05). The lab must name which value it uses. |
| `fuse-limit` (1500–2000 kVA, [S]) | **D2** (fuses), **C4** | |

### 1.3 Reverse direction: lab completion → game

Principle [D] (research/19 B5 #8 and #18, the Nandgame/Turing Complete component pattern): **finishing a lab adds something to the game** (a readout, a job, an explanation, a recommendation). **It never opens a door that was closed.**

| Lab completed (Proficient on its core skills) | What it adds in the game |
|---|---|
| **D2 IDMT** | Inbox: the protection-settings job (grading) is recommended even before `op1`. The trip record in the evidence panel gains "settings: SI 400 A TMS 0.1 → predicted 0.29 s; measured 0.29 s". SLD cases c9/c10 move up the inbox. A new transfer item: "predict which breaker trips first" in the debrief. |
| **D1 Short circuit** | Engineer view gains a **fault-level readout** per RMU (I″k3 max/min, computed once per scenario). Inspection nameplate gains "fault level here: x kA vs 21 kA". Results "what happened" gains κ, ip and Z1/Z0. Unlocks the "near vs far fault" free-play preset. |
| **C4 Transformer** | Inspection gains "In = S/(√3·U)" on the nameplate and a 4th question type (In, Z %, inrush). Design review cases c7, c9, c10 are recommended. The codex `dy-ef` and `inrush` fact cards gain their idea card. |
| **C6 Cable** | Results "minutes above cable rating" gains a "why?" that opens the backfeed case. The daily "Heat" condition card shows "278 A instead of 300 A". The engineer view shows each cable's loading % and ΔU %. A new work order: "can ring A take the full backfeed at 40 °C?" (a C6 transfer item). |
| **C2 Power & PF** | SCADA analog points gain P and Q (needs branch P/Q). A future work order: capacitor sizing for a bulk customer (research/20 C2.4 Saudi PF rules). |
| **C3 Three-phase** | The evidence "phases ABC" gains a mini phasor icon. The earth-only FPI lesson (G4) gets its idea card. |
| **C5 Per-unit** | Engineer view: a kV/pu toggle. The D1 lab can show its Ω and pu columns. |
| **D3 Earthing** | The "Solidly earthed district" condition card explains Rn and 3I₀. A future LV "broken PEN" case file (ROADMAP item 11). |
| **C1 Phasors** | Recommended before C2/C3 only; no game addition. |
| **D4 Motor** | A future work order: "a customer's 200 kW motor start dims the street" (voltage dip). No game hook today. |

---

## 2. How leading products structure "learn" and "do"

### 2.1 Product notes

| Product | Learn vs do structure | Progress model | Skip / unlock rule | Source |
|---|---|---|---|---|
| **Duolingo (path, 2022→)** | One linear path of levels grouped into units. Stories, guidebook tips and practice are *inside* the path. Practice Hub is a separate tab (subscribers). | Ordered by spaced repetition ("more effective to space out practice … than to cram"); concepts mixed. Legendary = harder no-hint version of a completed unit. | The tree became a path to give learners "a clear path to follow". **"Jump here"**: tap a later unit and take a test; if you fail, you start that unit. A floating arrow returns you to your spot. | R3C-01 [V], R3C-02 [S], R3C-03 [S] |
| **Brilliant** | Learning Paths = recommended order of topics; topics contain concepts that "mix explanations with hands-on practice problems". Each concept ends with a skill check; each unit with a mixed unit check. | Checks after concepts and units, mixing older material. | **Topics do not have to be unlocked in order.** Free users may start any topic but go through its concepts in sequence. No placement test; an assistant asks your goal and level. Renamed courses → topics, levels → units, lessons → concepts. | R3C-09 [V], R3C-10 [S] |
| **Khan Academy** | Videos/articles + exercises per skill; unit tests and course challenge. | Attempted → Familiar → Proficient → Mastered (50/80/100 points in the classic version). Mastered needs all correct on a unit test or course challenge; levels can drop. The reimagined classroom experience removed course-mastery goals. | **Course challenge**: a test across the course that can level many skills at once (test out). | R3C-07 [S, 403 on fetch], R3C-08 [S]; PED-30, R2P-19 |
| **Codecademy** | Courses/paths (learn) with in-browser exercises (do). Personalized practice ("Smart Practice") appears as a screen inside the course flow, and as flashcards in the mobile app. | Spaced repetition: "we prioritize things that you might be forgetting". | Review is pushed into the flow, not a separate destination one must remember. | R3C-16 [V-vendor] |
| **Exercism** | Concept exercises teach; practice exercises apply. A track's syllabus is a concept graph. | Per-concept "taught" state. | Concepts unlock practice exercises (**Learning Mode**). **Practice Mode** (for "a language that a student knows") has all exercises unlocked from the start; users can "Disable Learning Mode" on the track page. Docs note people often don't realise this. | R3C-04 [V], R3C-05 [V], R3C-06 [S] |
| **Flight sims: ground school / checkride** (MSFS 2024 career) | Training lessons → checkride → licence → mission types. Ground knowledge, then devices, then line-oriented scenarios (PED-42). | Licences and certifications gate mission types. | **You can skip all flight training and go straight to the PPL checkride**, and the same for commercial. Licences gate missions, lessons do not. | R3C-15 [S, third-party], R3C-17 [S]; PED-42 |
| **Zachtronics (TIS-100, Shenzhen I/O)** | A short, printable, in-fiction **reference manual** (~14 pages for TIS-100) sits *beside* the puzzles; the player is encouraged to print it and consult it. Puzzles never require reading it first. | Puzzle completion; histograms per solution (PED-35). | No gates on reading. Knowledge is pulled when needed. | R3C-14 [S] |
| **PhET + homework** | One open-ended sim; the structure sits in the activity sheet (teacher-written questions). | External (course grades). | — | PED-05, PED-07 (research/19 B3) |
| **Chess.com (game + lessons in one app)** | Bottom bar features **Play, Puzzles, Lessons**: the game and the lessons are sibling destinations. The web navbar has Play / Puzzles / Learn / Watch. | Ratings for play and puzzles; lesson completion. | Lessons never gate play. | R3C-11 [S, 403 on fetch] |
| **Android / Material navigation bar** | 3–5 destinations "across the same hierarchy level"; a navigation rail on large screens; a drawer for more than 5 is "not as ideal". | — | — | R3C-12 [V], R3C-13 [S] |

### 2.2 Patterns extracted [D]

**Home screen**
- **P1. One obvious next step.** Duolingo's path exists to answer "what do I do now?" (R3C-01). Tayyar's home already has a hero button ("Start lesson 1" / "Continue lesson N" / "Daily", `Pages.tsx:23-35`) and a Hub inbox. Keep it: **one primary card = the single recommended next step**, which may be a shift, a lab, or a due review. Choose it by rule (§4.3), not by a fixed path.
- **P2. Review lives inside the flow** (Codecademy R3C-16, Duolingo R3C-01). Due reviews appear as an inbox item «مراجعة: ٥ أسئلة · ٦ دقائق» with a visible time cost (research/25 §3.3 rule 6). Do not make the learner find a "practice" tab.
- **P3. Debrief → why → retry** is the game-side loop (research/25 §2.5). The results screen gets one «لماذا؟» per decisive event, not a list.

**Navigation**
- **P4. Game and lessons as siblings, not parent and child** (Chess.com R3C-11). The labs get their own tab; the game stays one tap away.
- **P5. 3–5 bottom destinations** (R3C-12). Tayyar has 3 today (Home, Codex, Settings, `NavBar.tsx:12-16`); adding «المختبر» makes 4. Do not add a 5th for "practice". Settings can stay a tab because the app has no top bar on the home screen; it could later move to a gear icon if a 5th destination is ever needed.
- **P6. The reference manual is separate from the course** (Zachtronics R3C-14). The codex/encyclopedia is the manual: always readable, searchable, linked from labs and game, never a gate.

**Single progress model**
- **P7. Skills are the shared unit**, not "lessons done" (Khan R3C-07, Exercism concepts R3C-05). Both labs and game emit evidence for the same skill IDs. XP and certificates are display layers on top.
- **P8. Levels can drop** (Khan; Duolingo strength decay; research/25 §3.3). Use the research/25 rule as-is.

**Unlock rules that don't block**
- **P9. Recommend an order, allow any order** (Brilliant R3C-09).
- **P10. Test out instead of locks** (Duolingo Jump Here R3C-02, Khan course challenge R3C-07, MSFS checkride R3C-15). Each lab has a short «اختبار تجاوز» ("checkride") that marks its skills Proficient.
- **P11. A learning mode that experienced users can switch off** (Exercism Practice Mode R3C-04/06). Tayyar has few gates, but those it has (SLD level by certificate, the protection job behind `op1`, the codex "?" cards) need a "practising engineer" mode or an alternative route. Exercism's note that users "don't realise you can disable Learning Mode" (R3C-06) argues for **asking at first run**, not hiding the switch in settings.
- **P12. Gate missions by demonstrated competence, never by reading** (MSFS: licences gate missions; lessons do not, R3C-15). In Tayyar a game "gate" may require a *game* feat or a *lab checkride*, never "lab X read".

---

## 3. Identity: naming the two sections

### 3.1 Constraint from the owner

D-027: **"one game, not separate games — life is integrated."** The RMU Workshop was folded into the game for exactly this reason. Any naming that makes Tayyar look like "an app with a game half and a course half" works against a recorded owner decision. The labs should read as **another room in the same building**, where the same engineer goes, with the same profile.

### 3.2 Options

| Option | Pros | Cons |
|---|---|---|
| **A. «افهم» / «شغّل»** (understand / operate) | Short, active, says what you do; good parallelism. | Verbs as tab labels break the noun pattern of the existing tabs («الرئيسية»، «الموسوعة»، «الإعدادات»). «شغّل» is ambiguous (run / play / operate / employ). It splits the app into "theory" and "practice" halves, the opposite of D-027. Better as **button** verbs. |
| **B. «المختبر» / «غرفة التحكم»** (the lab / the control room) | Both are **places in the same world**, which fits D-027. «غرفة التحكم» already exists (`hub_title`, `ar.ts:307`), so no renaming for current players. «مختبر» is the familiar word for a university lab course in Saudi EE programmes [D], and the labs are interactive sims, i.e. experiments. Nouns match the existing tab style. Engineers do not find "lab" childish. | «غرفة التحكم» is long for a 4-tab bar on a 360 px phone. A short label «التحكم» on very narrow screens loses some meaning. «المختبر» could suggest physical equipment; one line under the tab title fixes that («تجارب تفاعلية»). |
| **C. «تعلّم» / «مناوبة»** (learn / shift) | Very clear purpose; «مناوبة» evokes Night Shift. | «تعلّم» implies the game is not learning; experienced engineers may skip a tab called "learn". «مناوبة» is narrower than the career layer: design reviews and inspections are not shifts. |
| **D. «الأساسيات» / «الميدان»** (fundamentals / the field) | «الميدان» is a good word for field operations. | «الأساسيات» signals "beginner only", which is wrong for D1/D2 at IEC depth (PE-level, research/18 A3.3). |
| **E. «الدروس» / «العب»** | Familiar app idiom. | "Play" undercuts the serious-game positioning for engineers and new hires (research/18 A4); «الدروس» suggests passive content, but the labs are interactive. |
| **F. Two brands** (e.g. «تيّار · مختبر» as a separate app or name) | Could market the labs alone to students. | Splits the progress, the APK and the identity; directly against D-027. Also doubles the store-listing and site work (CLAUDE.md site move). |

### 3.3 Recommendation [D]

- **Keep the single name «تيّار» (Tayyar)** for the app, the APK and the site. The brand tag can widen from «غرفة تحكم شبكة 13.8 ك.ف» (`ar.ts:5`) to something like «شبكة 13.8 kV: شغّلها وافهمها» ("run it and understand it"), so that the verbs of option A live in the tagline, not the tabs. Note: research/23 §4.2 rule 4 says not to use «ك.ف» in the UI, so the tag should use "kV" anyway.
- **Section names: option B.** Use «غرفة التحكم» (home) and «المختبر» (labs). Tab labels: «غرفة التحكم» where it fits, falling back to «التحكم» under ~360 px (CSS container query); «المختبر»; «الموسوعة»; «الإعدادات». English: Control room / Lab / Codex / Settings.
- **Verbs belong on buttons and lab screens**: «جرّب» (try), «توقّع» (predict), «الفكرة» (the idea), «تحدٍّ» (challenge), «اختبر نفسك» (test yourself), «لماذا؟» (why?), «عُد إلى المناوبة» (back to the shift).
- **Reasoning:** it keeps D-027's "one world" (two rooms in one building, one engineer). It reuses a string players already know. It matches the noun style of the bar. It avoids signalling "beginner" or "game" to the two target audiences (final-year students and new distribution engineers, research/18 A4).
- **Test before committing:** a 5-person hallway test with Saudi EE students or engineers on label comprehension («ماذا تتوقع أن تجد هنا؟»). This was not done in this round.

---

## 4. Proposed information architecture

### 4.1 Routes (hash routing, `base: './'` kept; CLAUDE.md)

| Route | Screen | Status |
|---|---|---|
| `#/` | **غرفة التحكم** (Hub + hero "next step" card + inbox) | existing, extended |
| `#/tutorial`, `#/training?t=`, `#/daily`, `#/play?…`, `#/grading?…`, `#/review?c=`, `#/inspect?s=` | game screens (no tab bar) | unchanged |
| `#/lab` | **المختبر**: lab catalogue (cards, recommended order, filters "للاختبار" / "للميدان") | new |
| `#/lab/<id>` | a lab, first screen («جرّب») | new; `<id>` ∈ `phasor, power, 3ph, tx, pu, cable, sc, idmt, earth, motor` |
| `#/lab/<id>?s=<screen>` | deep link to a screen: `try`, `idea`, `predict`, `challenge-<n>`, `quiz`, `advanced`, `grid` («في الشبكة») | new |
| `#/lab/<id>?p=<b64url JSON>&ret=<encoded hash>` | lab pre-loaded with a case (the "why?" target) | new |
| `#/lab/<id>/checkride` | «اختبار تجاوز»: 5–8 mixed items; passing marks the lab's skills Proficient | new |
| `#/why?p=…&ret=…` | thin resolver: picks the lab and screen from the payload's `kind`, logs the event, redirects to `#/lab/<id>?p=…&ret=…` | new |
| `#/practice` | spaced, interleaved review session (5–8 items) | new; **not** `#/review`, which is the SLD job |
| `#/codex`, `#/codex/<cardId>`, `#/codex?k=term\|idea\|fact&q=` | **الموسوعة** (facts + ideas + terms + system journey) | existing, extended |
| `#/glossary` | redirect to `#/codex?k=term` | alias |
| `#/workshop` | redirect to `#/codex` | alias (as today) |
| `#/settings`, `#/notes`, `#/about` | unchanged; settings gains "طريقة البدء" (the start mode, §4.3) | existing |

`NAV_ROUTES` (`NavBar.tsx:5-7`) adds `'/lab': 'lab'`, `'/practice': 'home'`.

**The return path ("back to the shift").** `ret` is the existing replay link `#/play?v=&s=&d=&a=…` with the action list cut at the action **before** the failure. The game can replay deterministically to that point (`session.ts`; AUDIT §0 item 8), which gives research/25 §2.5 rule 6 ("retry the same fault") for free. If `v ≠ ENGINE_VERSION`, show the existing version notice and offer a fresh shift instead.

### 4.2 The "لماذا؟" payload (versioned)

```ts
// [D] sketch — one schema for every game→lab jump
interface WhyPayload {
  v: 1;                         // payload schema
  eng: number;                  // ENGINE_VERSION of the game that produced the numbers
  from: 'play' | 'daily' | 'training' | 'grading' | 'review' | 'inspect';
  kind: 'trip' | 'tripAgain' | 'fpi' | 'earthOnlyBlind' | 'overload' | 'undervoltage' | 'conductorDamage'
      | 'screenDamage' | 'ratingExceeded' | 'gradingCheck' | 'sldDefect';
  highlight: string;            // the one decisive quantity, e.g. 'tOp.F-R2' or 'i3i0'
  sc?: { skMVA: number; rx: number; c: number; rMode: 'rOp' | 'r20';
         earthing: { kind: 'solid' } | { kind: 'resistance'; rOhm: number } | { kind: 'isolated' };
         z0OverZ1: number; cableType: string; distKm: number; type: '3PH'|'SLG'|'LL'|'DLG'; rfOhm: number;
         observed: { ikA: number; i3i0A: number; ipA?: number } };
  relay?: { cb: string; phase: ElementSetting; earth: ElementSetting; breakerOpenS: number;
            iA: number; i0A: number; element: 'phase'|'earth'; tripS: number };
  cable?: { type: string; groundC: 35 | 40; ampacityA: number; loadA: number; lengthKm: number; pf: number; vPu?: number };
  tx?: { kVA: number; zPct: number; xr: number; p0kW: number; pkkW: number; loading?: number };
  grading?: { seed: number; settings: Settings; failed: CheckResult };
  sld?: { caseId: string; defect: DefectId };
}
```

- The lab **recomputes** from the inputs with the same engine call and options. It shows `observed` beside its own result, and a mismatch is a bug (it should become a test: "why-payload round trip equals the game's number").
- `eng` lets an old link warn when the engine changed (the same rule as replays).
- Size: about 300–600 bytes of JSON, so the URL is fine. Keep it out of storage unless the player bookmarks it.
- **Example [D, hand calculation, not engine output]:** 3PH fault 2 km from the breaker, game options (c = 1.0, `rOp`): Z_Q = 13.8²/450 = 0.423 Ω (R ≈ 0.030, X ≈ 0.422); cable 2 × (0.130 + j0.108) = 0.260 + j0.216 Ω; |Z| ≈ 0.701 Ω; I″k ≈ 7967/0.701 ≈ 11.4 kA. The relay sees M = min(11 400/400, 20) = 20 (capped), so t = 0.1·0.14/(20^0.02 − 1) ≈ 0.23 s, plus 0.06 s breaker ≈ 0.29 s. The "decisive quantity" line would read «تيار القصر عند القاطع ≈ 11.4 kA ⇒ M محدود عند 20 ⇒ زمن الفصل ≈ 0.29 s». The lab's own test must confirm these numbers before they are used as a fixture.

### 4.3 Screens

**غرفة التحكم (home), top to bottom**
1. **Next-step card** (one primary button). Rule [D], in order:
   - (i) an urgent incident (a wrong SLD approval, existing);
   - (ii) a pending «لماذا؟» the player skipped in the last results screen;
   - (iii) due reviews ≥ 3 items;
   - (iv) the next item for the chosen start mode:
     - "new to distribution": lesson → its recommended lab → next lesson;
     - "student / fundamentals": the next lab on the recommended order, with a shift every 2 labs;
     - "practising engineer": daily shift / free play; labs only through «لماذا؟» and checkrides.
2. **Rank, certificates** (existing) plus a compact **skills strip**: 10 lab dots, each coloured by the mean skill level.
3. **Inbox** (existing kinds + two new kinds):
   - «تدريب» (training): a lab recommended because of a game event or the path, with "+XP" and an estimate of «٥–١٠ دقائق»;
   - «مراجعة» (review due).
4. Cards for Daily, Grading, Free play (existing).

**First-run question** (P11; research/19 B5 #9 "prior knowledge decides order"): «من أين تبدأ؟» with three choices, each changeable later in settings and none ever locking anything:
- «جديد على شبكات التوزيع» → lesson 1;
- «طالب: أريد الأساسيات» → C2 «جرّب»;
- «مهندس: أدخلني المناوبة» → daily shift.

**المختبر (catalogue).** Cards in the recommended order: C1 → C2 → C3 → C4 → C5 → C6 → D1 → D2 → D3 → D4. Two filter chips: «للاختبار» (exam: C1–C4, part of C6/D4) and «للميدان» (field: D1, D2, C6, C4, D3). A "recommended after" note is shown, never a lock.

**Lab card contents**
- Arabic title + English term (`<Term>`, research/22 §1.2), e.g. «القصر الكهربائي · Short circuit».
- One-line hook framed as a question (research/19 B3, Nicky Case "make them love your question"), e.g. «لماذا فصل القاطع خلال 0.3 ثانية فقط؟».
- Type icon: «مفهوم» (concept: opens with a predict/try) or «حساب» (procedure: opens with a faded worked example), per research/25 decision 3.
- Time: «٥–١٠ دقائق».
- Skill dots (3–5 skills, each level 0–4).
- **«في الشبكة»** count: the number of game situations it explains (from §1.1), with a link to the list.
- **Exam badges** (below).
- Status: not started / in progress / «اجتزت» (checkride) / mastered. **No lock icon, ever.**

**Exam badges: what can honestly be claimed** (research/18 A3.3 [V], research/23 §1 and decision 1)

| Lab | Badge text (ar · en) | Evidence label to show on tap |
|---|---|---|
| C1 Phasors | «FE 6.E–6.G» · «جاهزية: معايير EE (1.2)» | NCEES FE E&C spec, July 2020 [V]. ETEC EE academic standards SKU 1.2 SLO 4–5 [V]; Jahiziyah is "built from" these standards, but there is no published test blueprint, so the badge says «ضمن معايير جاهزية», not «في اختبار جاهزية» |
| C2 Power & PF | «FE 10.A» · «جاهزية 1.2 (7)» · «SCE EE-T2» | FE [V]; ETEC SLO 7 [V]; SCE study-guide table [S] → show «(غير مؤكَّد: من مقتطفات)» |
| C3 Three-phase | «FE 10.A, 10.B» · «جاهزية 1.2 (5)(6)» · «SCE EE-T2» | as above; Qiyas 2013 sample q7 [V, historical] |
| C4 Transformer | «FE 10.C, 10.A (regulation)» · «SCE EE-T2-08» | FE [V]; EE-T2-08 [S]; **no** Jahiziyah badge (no power GKU, LRN-54) |
| C5 Per-unit | «تطبيقي · فوق FE» (practice · beyond FE) | Not named in FE/ETEC [V] |
| C6 Cable | «FE 10.B (voltage drop) جزئي» | FE names voltage drop; ampacity not named [V] |
| D1 Short circuit | «تطبيقي · IEC 60909 مبسّط» | Not in FE/ETEC [V] |
| D2 IDMT | «تطبيقي · IEC 60255-151» | Not in FE/ETEC [V] |
| D3 Earthing | «FE 3.C (السلامة) جزئي» · «IEC 60364-4-41» | FE "grounding" under Safety only [V] |
| D4 Motor | «FE 10.D جزئي» | Induction motors named; starting methods not named [V] |

Rule [D]: every badge opens a sheet that shows the document name, date and label. Never write "covers the SCE exam" until the SCE Standards PDF is read (research/23 remaining unknown 1).

**Lab screens** (from research/19 B5 and research/25 decisions; listed here only for the IA):
- «جرّب»: the first manipulation;
- «توقّع»: predict, then reveal;
- «الفكرة»: the idea, shown after the first interaction;
- «تحدٍّ ١…ن»: challenges checked as state predicates, with test vectors for D2 (research/25 §5.3);
- «اختبر نفسك»: randomised items tagged with M/N codes;
- «للمتقدمين»: assumptions and the exact engine result vs the textbook approximation;
- **«في الشبكة»**: the list of game situations from §1.1, each with a "play this" button. For example, D2 links to "a preset free-play seed where the second trial close trips" and to the grading mode.

### 4.4 Progress model

**Goals:** one model across labs and game; versioned; migrates every current `gs.*` progress key (AUDIT §5); still imports `TY1.` codes; small (localStorage, research/22 §4.4); written once per completed step.

```ts
// [D] sketch. Key: 'gs.p'. Settings keys (gs.lang, gs.digits, gs.theme, gs.mute, gs.voice, gs.view, gs.viewV3, gs.q3d)
// stay as they are: they are preferences, not progress, and the transfer code already carries them.
type Day = number;                       // days since 1970-01-01 UTC (local clock for review scheduling)
interface ProgressV2 {
  v: 2;
  createdDay: Day;
  start: 'new' | 'student' | 'engineer' | null;          // first-run answer (§4.3)
  career: { xp: number; codex: string[]; done: string[]; incidents: string[] };   // = today's Profile, unchanged
  game: {
    tutorial: boolean;                                    // gs.tutorial
    training: Record<string, number>;                     // gs.training.<n> → stars (keep max, fixes "overwritten, not max")
    best: Partial<Record<'easy' | 'normal' | 'hard', number>>;   // gs.best.*
    daily: Record<string, { cml: number; stars: number }>;       // gs.daily.YYYY-MM-DD (pruned to last 400 days)
    grading: Record<string, number>;                     // gs.grading.<seed> → best score s
  };
  skills: Record<SkillId, SkillState>;                    // e.g. 'idmt.tms', 'sc.ik3', 'pf.correction', '3ph.lineVsPhase'
  labs: Record<LabId, { screens: string[]; challenges: Record<string, { ok: boolean; best?: number; day: Day }>;
                        checkride?: { passedDay: Day } }>;
  why: Record<string, { n: number; lastDay: Day; skipped: number }>;   // by WhyPayload.kind
  miss: Record<string, number>;                          // "itemId:wrongKey" → count (research/25 decision 20; local only)
}
interface SkillState {
  lvl: 0 | 1 | 2 | 3 | 4;          // 0 not tried · 1 familiar · 2 proficient · 3 mastered · (4 reserved)
  streak: number;                   // consecutive correct without hint (3 ⇒ proficient)
  box: 0 | 1 | 2 | 3 | 4;           // review step: +2, +7, +21, +60 days (research/25 §3.3)
  due: Day | null;
  transfer: boolean;                // a game-context item answered correctly (required for mastered)
  lastDay: Day;
}
```

- **Shared currency = skills.** Lab items update `streak/lvl/box`. **Game events supply the transfer evidence**:
  - grading passed → `idmt.cti`, `idmt.pickup`, `idmt.tms` transfer;
  - the debrief "which breaker trips first?" answered correctly → `idmt.curve`;
  - "where is the fault?" answered from FPIs → `sc.path`;
  - SLD c9/c10 correct → `tx.in`, `idmt.highset`;
  - Inspection In question → `tx.in`.

  This is research/25 §3.3 rule 3 ("1 transfer item, a game-context question") made concrete.
- **XP** stays the career display. Lab challenges give modest XP (e.g. +5 per challenge, +15 per checkride), so the control-room rank reflects both rooms. No streak counters as a main loop (research/19 B3: Duolingo critique).
- **Certificates gain an OR route** (P12). For example:
  - `protection` = grading passed **or** sld c9/c10 **or** the D2 checkride;
  - `reviewer` = 4 SLD cases (unchanged).

  Fix the grading `complete('grading', 20)` bug (AUDIT §0 item 9) in the same change.
- **Existing gates become soft:**
  - `Hub.tsx:149` (SLD max level by certificate) also accepts the `start === 'engineer'` mode or the C4/D2 checkride;
  - `Hub.tsx:155` (protection job needs `op1`) also shows when the D2 lab is started or for `start === 'engineer'`.
  - Nothing new is gated.

**Migration** (research/22 §4.4 envelope + ordered migrations; AUDIT §9.4 "migration tests with real exported codes"):
1. On load: if `gs.p` exists and `v === 2`, use it. If `v > 2` (newer data on an older build), use it **read-only** and show a notice. Never downgrade.
2. If `gs.p` is absent, run `m1to2(readLegacyKeys())`:
   - `gs.career` → `career`, with `store.ts:8`'s fallback for malformed JSON;
   - `gs.tutorial` → `game.tutorial`;
   - `gs.training.N`, `gs.best.*`, `gs.daily.*`, `gs.grading.*` → `game.*`;
   - skills start at 0. Optionally seed `transfer: true` for skills whose game feats are already in `career.done`: `sld:c9`/`c10` → `tx.in`, `idmt.highset`.
3. Write `gs.p`, read it back, and compare. Only then **keep the legacy keys for one release** (so a rollback build still works), and delete them in the next release's `m2to3` or a cleanup step. The `gs.daily.*` pruning happens only inside `gs.p`.
4. Writers (`session.ts:117-123`, `Game.tsx:74`, `Grading.tsx:34`, `store.ts`) all move to one `progress.update(fn)` that writes `gs.p`. During the dual-key release they also write the legacy keys.
5. **Transfer code:** export `TY2.z.<…>` with `{"v":2,"keys":{"gs.p":…, settings…}}`. Import accepts `TY1` (writes the legacy keys, then runs `m1to2`) and `TY2`. Validation as today, plus a schema check of `gs.p` (today values are not schema-checked, AUDIT §5).
6. Call `navigator.storage.persist()` after the first completed lab challenge or shift (research/22 §4.4).
7. Tests: golden migration from three real `TY1` codes (new player, mid-career, heavy daily player); a round trip v2 export/import; a "newer version" read-only case.

### 4.5 The codex's future: one «الموسوعة», three card kinds

| Kind | Content | Unlock | Source |
|---|---|---|---|
| **fact** | today's 26 SEC/IEC practice cards (`codex.ts`), extended by new jobs | **Discovered by doing** (keep the Outer Wilds pattern, D-027), plus a «اعرض على أي حال» ("show anyway") button on locked cards and "show all" for the `engineer` start mode | sourced, labelled V/S/A as today |
| **idea** | one per lab skill: the «الفكرة» summary (2–4 sentences), one formula (MathML, built at build time, research/22 §0 item 4), one small figure, and links «جرّبها في المختبر» / «أين تراها في الشبكة» | **Always readable.** Reference material must not be locked for engineers (P6); a "seen in the lab" tick only | lab content (research/20, 21) |
| **term** | glossary entries `{id, ar, en, abbr?, symbol?, unit?, iec?, def_ar, def_en}` (research/22 §1.2) read by `<Term>` | always readable | IEC 60050 where possible |

- One data model: `{id, kind, topic, title{ar,en}, body{ar,en}, formula?, src, label, links: {labs: LabId[], game: string[] /*§1.1 ids*/, cards: string[]}}`. Lazy chunk `glossary.json` ≤ 15 KB gz (research/22 §5.3).
- **Merge the 15 inline glossary terms** (`Pages.tsx:117-133`) into `term` cards. While doing so, apply research/23 §4.2: Western digits for quantities ("132/13.8 kV", not «١٣٢/١٣٫٨ ك.ف»), and «ك.ف» only as a mentioned variant inside the kV card. The current inline glossary breaks both rules.
- **fact ↔ idea links** make the codex the hinge between the rooms: `dy-ef` → idea "LV earth fault through Dyn11 = 1/√3"; `inrush` → idea "flux follows ∫v dt (N1)"; `cti` → idea "grading margin at the maximum through-fault".
- The **system journey** (`workshop/bigpicture.ts`) stays as the codex's top section.
- Codex count in the Hub button (`Hub.tsx:162`): count fact cards only. Idea and term cards are reference, not collectibles.

### 4.6 Bundle and accessibility notes for the IA

- Each lab is a lazy chunk ≤ 35 KB gz behind `#/lab/<id>`; the catalogue and the home stay in the entry chunk (≤ 130 KB gz) (research/22 §5.3).
- Preload a lab chunk on `pointerenter`/`focus` of its card *and* when a results screen with a «لماذا؟» renders.
- The tab bar keeps `aria-current` (`NavBar.tsx:22`). Lab cards are `<a>` elements with an accessible name that includes the status text, never colour alone.

---

## 5. Lab priority

### 5.1 Scoring [D]

Scale: game link = number and weight of §1.1 situations explained (★ to ★★★). Exam = research/18 A3.3 / research/23 [V] coverage. Misconception = strongest evidence grade in research/18 A1.2 and research/25 §1.2. Build cost / risk = engine work and sourcing risk (AUDIT §2.9, §9.4).

| Lab | Game link | Exam | Misconception evidence | Engine reuse / cost | Sourcing risk | Notes |
|---|---|---|---|---|---|---|
| **D2 IDMT & grading** | ★★★ G1, G5, G6, G9, G14, G15 (c9, c10, incomer) | none (beyond FE) | M10 [S], N8 [B] | **Very high reuse**: `protection.ts`, `grading.ts`, reference search exist | Low (curves [V]; CTI range sourced) | Fixes the grading-completion bug on the way |
| **D1 Short circuit** | ★★★ G2–G8, G15, G16 | none (beyond FE) | none graded | **High reuse**: `shortCircuit` with 4 types; LV faults need transformer-in-SC | Low–medium (IEC 60909 golden cases exist; TR 60909-4 case missing) | Per-unit can be a screen here |
| **C2 Power & PF** | ★★ G9, G17, G19 | **FE 10.A, Jahiziyah SLO 7, Qiyas sample, SCE T2 [S]** | **M1–M3 grade A** (63.6% / 45.3%, LRN-01), N3, N4 | Medium: needs a shunt capacitor, branch P/Q, power triangle; a single-load lab can be closed-form | Low (Saudi PF rules partly sourced, research/20 C2.4) | Add a phasor/waveform screen (covers the C1 core: M2, M4, M5, N9, N11) |
| **C4 Transformer** | ★★ G11, G14, G15 (c7, c9, c10), codex `dy-ef`, `inrush` | **FE 10.C**, SCE T2-08 [S], Qiyas sample | **N1, N2 grade A**; N6 [C] | Medium–high: new model (magnetising branch, OC/SC tests, regulation); closed-form is enough for the lab | Low (SEC 51-SDMS-04 values [V] in `params.ts`) | Feeds the SLD numbers (G15 gap) |
| **C3 Three-phase** | ★★ G3, G4, G17, codex `dy-ef` | **FE 10.A/10.B, Jahiziyah SLO 5–6, Qiyas q7** | M6 [weak], M7 (Qiyas), N5 [C], N7 [B] | Medium: star/delta, line/phase helpers; balanced only at first; graphical sequence screen | Low | The earth-only FPI insight needs it |
| **C6 Cable VD & ampacity** | ★★★ G7, G9, G10, G13 (on-screen metrics) | FE 10.B partial | none graded | Medium: VD helper easy; derating needs sourced tables | **Medium–high** (IEC 60287 / 60364-5-52 tables not sourced, AUDIT §9.4) | First alternate for the core |
| **C5 Per-unit** | ★ (engineer view, G10) | none | M9 [S], N12 [B] | Low: logic exists in `powerflow.ts` | Low | Build first as a *component* inside D1/C4 (research/19 B5 #18); standalone later |
| **C1 Phasors** | ☆ (only via C2/C3) | **FE 6.E–6.G, Jahiziyah SLO 4–5** | M4, M5 [S], N9–N11 | Medium: needs `arg`/`atan2`, sin/cos (outside hashed state is fine) | Low | FahadApp and PhET (CCK AC) already cover parts; Tayyar's edge is angle-aware phasors (research/23 decision 3) |
| **D3 Earthing** | ★ (G12 MV neutral only; LV not in game) | FE 3.C partial | **M8 grade A, 88%** (LRN-01) | **Low reuse**: nothing exists for LV earthing (AUDIT §2.9) | **High** (touch-voltage limits, Saudi LV practice "status unchanged", research/21 D3.4) | Strongest misconception, weakest game and engine fit |
| **D4 Motor starting** | ☆ (only cold-load, [A]) | FE 10.D partial | none | **None exists** | Medium (motor data needs sources) | Natural later work order (voltage dip) |

### 5.2 Recommended order and the "excellent core" [D]

**Build order:**
1. **D2 IDMT & grading.** The game's most frequent event is a relay trip, and grading is already a mode. The engine is complete; the lab is mostly UI over `protection.ts`/`grading.ts`. It is also where Tayyar is unique (research/23 decision 3: protection at IEC depth; PhET and FahadApp have nothing). Risk is lowest.
2. **D1 Short circuit.** Every fault number in the game comes from it. Reuse is high. Start with MV faults (what the game computes) and add LV-terminal faults when the transformer branch lands. This lab also makes the "fault-level readout" game addition possible (§1.3). Include a per-unit screen (C5 as a component).
3. **C2 Power & PF, with a phasor/waveform opening screen.** This has the strongest exam alignment (FE, Jahiziyah, Qiyas) and the strongest *measured* misconception evidence (M1–M3, grade A). The phasor screen covers the C1 essentials (M2, M4, M5, N9, N11) without a separate lab.
4. **C4 Transformer.** FE 10.C, grade-A N1/N2 items (research/25 decision 10), and it removes the hand-typed numbers in SLD cases c9/c10 (G15). It also explains the inspection nameplate.
5. **C3 Three-phase**, including the graphical sequence-component screen (N7). It explains the earth-only FPI result (G4) and `dy-ef`, and covers Jahiziyah SLO 5–6 and FE 10.A/B.
6. **C6 Cable** (once derating data is sourced; until then a VD + short-time-rating lab with the single 35/40 °C pair, labelled).
7. **C5 Per-unit** standalone (it already exists as a component inside D1/C4).
8. **C1 Phasors** standalone (extends C2's opening screen).
9. **D3 Earthing.** Research the sourcing first; it has the strongest misconception (M8, 88%). Consider an early **concept-only** screen (TN-S vs TN-C-S vs TT fault-current path, no numeric touch-voltage limits) as a codex idea card, because that would address M8 cheaply.
10. **D4 Motor starting**, together with a new voltage-dip work order.

**Excellent core if time is short: D2, D1, C2 (+ phasor screen), C4, C3.** Justification:
- **It covers both audiences** (research/18 A4).
  - New distribution engineers get the two labs that explain what actually happens on screen in every shift (D1, D2).
  - Final-year students get all four FE-named power topics (10.A power theory, 10.B delta/wye, 10.C transformers) plus the Jahiziyah SLO 5–7 content (C2, C3, and C1 via the screen).
- **It addresses most of the grade-A misconception evidence**: M1–M3 (C2) and N1/N2 (C4). The exception is M8 (D3), which gets the cheap concept card above.
- **It reuses the engine where the engine is strongest** (SC, protection, grading are validated) and adds mostly closed-form models elsewhere (C2, C3, C4), avoiding the two unsourced areas (C6 derating, D3 limits).
- **It feeds the game back**: the fault-level readout (D1), the trip prediction in the evidence panel (D2), the SLD numbers (C4) and the FPI/earth insight (C3).
- **Trade-off stated honestly:** C6 has a stronger game link than C3 (overload minutes appear in every results table). If the owner weights the game over exam preparation, swap C3 for C6, provided the derating sources are found.

---

## 6. Open questions / work this needs

1. **Label test of «غرفة التحكم» / «المختبر»** with 5 Saudi EE students or engineers (not done).
2. **Engine changes for the payload** (§0 item 2): `RelayRecord.{tOpS, settings}`, fault distance, FPI current snapshot, and an `adiabaticOk` function. All four must not change hashed state, or `ENGINE_VERSION` must be bumped (AUDIT §0 item 8).
3. **The Results "fault current" label** (`Results.tsx:21`) shows the breaker current; decide whether to rename it or show both.
4. **Peak making capacity** of SEC RMUs (for G6) is not in `params.ts`; it needs a source before the D1 lab states a limit.
5. **Which skill IDs** each lab defines (3–5 each) and their M/N tags. These belong in each lab's content spec.
6. **Duolingo "Jump Here" and Khan course-challenge details** come from third-party or snippet sources (R3C-02, R3C-07); the pattern is safe to borrow, but the exact rules should not be cited as fact.

---

## Sources

| ID | Source | What it supports | Status |
|---|---|---|---|
| R3C-01 | Duolingo blog, "New Duolingo home screen design" — https://blog.duolingo.com/new-duolingo-home-screen-design/ | Path replaces tree for "a clear path to follow"; spaced repetition ordering; practice built into the path; Practice Hub; jump-back arrow | [V] (fetched) |
| R3C-02 | Lingoly, "What is Duolingo Jump Here Feature?" — https://lingoly.io/duolingo-jump-here/ | Jump Here = test on skipped material, fail → start of unit | [S] third-party (search summary) |
| R3C-03 | Duolingo blog, "Ways to practice in Duolingo" / "How to review lessons" — https://blog.duolingo.com/ways-to-practice-in-duolingo , https://blog.duolingo.com/how-to-review-lessons-on-duolingo | Legendary = harder, no hints; applies per unit | [S] snippet |
| R3C-04 | Exercism blog, "Independent Mode becomes Practice Mode" — https://exercism.org/blog/independent-mode-becomes-practice-mode | Mentored/learning vs Practice Mode ("working at your own pace … not learning it from scratch") | [V] (fetched) |
| R3C-05 | Exercism v3 "Rationale for v3" — https://github.com/exercism/v3/blob/master/docs/rationale-for-v3.md | Concept vs practice exercises; unlocking via concepts; Practice Mode for a known language | [V] (fetched) |
| R3C-06 | Exercism docs, "Unlocking exercises" — https://exercism.io/docs/building/product/unlocking-exercises ; forum note | Learning Mode vs Practice Mode (all unlocked); "Disable Learning Mode"; users don't realise | [S] (search summary) |
| R3C-07 | Khan Academy Help Center, mastery articles — https://support.khanacademy.org/hc/en-us/articles/115002552631 , https://support.khanacademy.org/hc/en-us/sections/18411186533517 | Familiar/Proficient/Mastered; 50/80/100 points (classic); Mastered via unit test or course challenge | [S] (403 on fetch; search snippets) |
| R3C-08 | Khan Academy Help Center, "Why don't I see Course Mastery in the reimagined experience" — https://support.khanacademy.org/hc/en-us/articles/47216131257997 | Reimagined classroom removed course-mastery goals | [S] snippet |
| R3C-09 | Brilliant Help, "What are learning paths" — https://brilliant.org/help/features/what-are-learning-paths | Recommended order; topics need not be unlocked in order; concept skill checks and mixed unit checks | [V] (fetched) |
| R3C-10 | Brilliant Help, "Why did the content change?" — https://brilliant.org/help/help-and-support/why-did-the-content-change/ | Courses → topics, levels → units, lessons → concepts | [S] snippet |
| R3C-11 | Chess.com News, "Try out the new Chess.com v4 on iOS and Android" — https://www.chess.com/news/view/chesscom-v4-ios-android | Bottom bar with Play, Puzzles, Lessons | [S] (403 on fetch; search snippet) |
| R3C-12 | Android Developers, "Layouts and navigation patterns" — https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns | Navigation bar 3–5 destinations; rail on large screens; drawer >5 "not as ideal" | [V] (fetched) |
| R3C-13 | Android Developers, Compose "Navigation bar" — https://developer.android.com/develop/ui/compose/components/navigation-bar | Destinations of equal importance at compact sizes | [S] snippet |
| R3C-14 | TIS-100: Wikipedia https://en.wikipedia.org/wiki/TIS-100 ; Giant Bomb https://giantbomb.com/wiki/Games/TIS_100 ; GOG forum https://www.gog.com/forum/tis100/is_the_manual_complete | ~14-page in-fiction reference manual, encouraged to print and consult | [S] secondary |
| R3C-15 | FSNews, MSFS 2024 career mode — https://fsnews.eu/microsoft-flight-simulator-2024-career-mode-mess/ | Skip all flight training, go straight to PPL/commercial checkride; licences gate mission types | [S] third-party (fetched) |
| R3C-16 | Codecademy blog, "Behind the build: Smart Practice" — https://www.codecademy.com/resources/blog/behind-the-build-smart-practice/ | Practice reminders inside courses/paths; spaced repetition; flashcards in the app | [V-vendor] (fetched) |
| R3C-17 | Xbox Wire, "Microsoft Flight Simulator 2024: creating career mode for all players" — https://news.xbox.com/en-us/2024/11/15/microsoft-flight-simulator-2024-creating-career-mode-for-all-players/ | Career mode structure (training, certifications) | [S] snippet |
