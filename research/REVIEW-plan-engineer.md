# Review of PLAN.md (draft 1): skeptical power-systems engineer and software architect

Date: 2026-12-04. Scope: PLAN.md checked against research/AUDIT.md, 20, 21, 22, 24, 27, `src/engine/*.ts`, `src/engine/scenario/district.ts`, `src/data/params.ts` and `tests/`. I did not edit any other file. I checked the arithmetic myself where a finding depends on it (fuse feasibility, grading margins).

Severity scale. **Critical**: the plan as written would ship a wrong number or a silent regression. **Important**: it would teach a wrong or misleading idea, or a gate would not catch a real failure. **Minor**: a gap in labelling or precision.

---

## Findings

### 1. "Game unaffected (no transformers in its SC path)" is false at the data level. Only the current code shape makes it true. (Critical)
- **Evidence.**
  - PLAN.md:85 says "game scenarios have none". PLAN.md:87 says "no transformers in its SC path".
  - Every game substation has a Dyn11 transformer and an LV bus: `district.ts:104` (`kind: 'lv'`) and `district.ts:115` (`net.transformers.push`). The power flow already uses them (`powerflow.ts:156-163`).
  - The short-circuit code avoids them for two reasons only: it loops over `net.cables` and `net.sources` alone (`shortcircuit.ts:152,169`), and it drops LV nodes (`shortcircuit.ts:131`).
- **Why it matters.**
  - Once `shortCircuit` reads `net.transformers`, every game fault calculation gets about 20–40 extra LV nodes.
  - The MV positive-sequence Z1 is unchanged in exact arithmetic, because the LV nodes are dangling with no source. But the sorted node order changes (`island.nodes` is sorted by id), so the LU elimination order changes. That changes the last bits of Z1.
  - Trip times are rounded to whole milliseconds (`sim.ts:309`), so a last-bit change can flip a trip by 1 ms. That changes the hash and the replays.
  - In the zero sequence, an LV node with no Z0 path makes Y0 singular. Then `col0 = null` and `z0 = 1e12` (`shortcircuit.ts:196,199`), which removes every MV earth fault.
- **Fix to the plan.**
  - Make transformer branches strictly opt-in: `ScOptions.includeTransformers?: boolean`, default `false`. With the default, the code path must stay byte-identical: same node set, same order, same LU.
  - Correct PLAN.md:85/87 to say "game networks contain transformers; SC ignores them unless the caller opts in".
  - Add a unit test that runs `shortCircuit` on a generated district with the flag off and compares Z1/Z0 bit-for-bit against a pinned snapshot.

### 2. The SC engine works in physical ohms at one voltage. A transformer needs a ratio and phase shifts, and the plan specifies neither. (Critical)
- **Evidence.**
  - Y1/Y0 are built in Ω/S with no per-unit system and no ratio (`shortcircuit.ts:139-188`).
  - E is taken from the fault bus kV (`:135-136`).
  - Z_Q is built from the source bus kV (`:173-176`).
  - PLAN.md:87 lists only "Z1/Z2 series; Z0 LV-side only".
- **Why it matters.**
  - (a) An LV fault would combine E = c·400/√3 with 13.8 kV-ohm impedances, which is meaningless. IEC 60909 refers Z_Q by 1/tr² (research/27 SC.ZQ).
  - (b) The MV-side branch currents for LV unbalanced faults need the Dyn11 shifts: +30° on positive sequence and −30° on negative sequence (research/27 TR.vector, C-19).
    - Without the shifts, an LV SLG appears on the MV side as phase currents 2/3, 1/3, 1/3.
    - With them it appears as 1/√3, 1/√3, 0, which is the correct "two lines, no residual" result (research/21:105).
    - The IDMT lab and the «لماذا؟» link both depend on what the MV relay or fuse sees for an LV fault.
- **Fix to the plan.**
  - Specify the build: either refer the whole matrix to the fault-side voltage using the rated ratio tr, or build the SC Y matrices in per-unit.
  - Apply the sequence-dependent phase shift when MV-side branch currents are reconstructed.
  - Expose the MV-side phase currents for LV faults.
  - Add validation cases for MV-side currents of LV 3PH, LL and SLG faults:
    - 3PH: 1 : 1 : 1 times I3/tr.
    - LL: 2/√3 : 1/√3 : 1/√3 of the LL current referred (equal to I3 in one phase).
    - SLG: 1/√3 : 1/√3 : 0, with zero residual.
  - Source the transformers' rated LV voltage (400 V or 415/433 V no-load). It sets tr and is not in research/27 §1.4.

### 3. The new SC options would change game numbers through options the game already passes. (Critical)
- **Evidence.**
  - The game calls `{ cFactor: 1.0, maxCase: false, zfOhm }` (`sim.ts:254`).
  - The plan adds a "separate S″k,min" (PLAN.md:87). research/27 SC.Sk_min (line 87) proposes "lab default 0.8·S″k,max".
- **Why it matters.** If the minimum case starts reading `skMinMVA ?? 0.8·skMVA`, or the θe = 90 °C resistance rule, whenever `maxCase:false`, every game fault current drops by about 20 %. Every trip time, replay and daily result would change. "The game passes its existing options explicitly" (PLAN.md:80) does not protect against this, because the game's existing options are exactly the ones that would trigger the new behaviour.
- **Fix to the plan.**
  - Each new behaviour (S″k,min, θe-based R, KT, LV c, method C, Ith) gets its own option or field, and its default reproduces today's behaviour:
    - `Source.skMinMVA` optional, defaulting to `skMVA`.
    - `kappaMethod` defaulting to `'radial'`.
  - Labs opt in.
  - Add a test that the game's exact call gives pinned results.

### 4. The current determinism tests cannot detect drift. "Proven by unchanged golden + state-hash tests" is not a proof. (Critical)
- **Evidence.**
  - `tests/e2e/app.spec.ts:46-50` compares the browser hash with the Node hash from the same build.
  - `tests/unit/replay.test.ts:14` and `tests/property/nightshift.test.ts:34-37` compare replay with live.
  - None of these compares against a stored value. Both sides move together if the physics changes.
  - The only snapshot file is `linalg-rng.test.ts.snap`.
  - `sim.hash()` (`sim.ts:804-813`) covers pf vPu, the log and CML, but no SC values.
- **Fix to the plan.** In the engine round, before any engine edit, commit a pinned baseline and make the "No regressions" gate (PLAN.md:167) compare against it:
  - `sim.hash()` plus CML for about 40 seeds × 3 difficulties under the bot.
  - Today's daily seeds for a fixed date list.
  - The 3 training lessons.
  - `generateGrading(seed)` cases plus `referenceGrading` for 60 seeds.
  - The golden SC currents at a few district faults (FPI flags, relay currents, trip times).

### 5. The game's grading mode uses a second, inconsistent short-circuit model that the labs would contradict. (Important)
- **Evidence.**
  - `grading.ts:58-64` models the transformer as a fake 13.8 kV "cable" (HV-referred Z, r0/x0 = 1e6).
  - The LV-terminal maximum uses c = 1.1 and no KT (`:68-69`).
  - The LV minimum uses the 3PH minimum divided by √3 at c = 1.0, not LV cmin = 0.95 (`:74`).
  - The minimum source is `SK_MIN_FACTOR = 0.5` (`:35`).
- **Why it matters.**
  - The app would then use three different "minimum" definitions: the game (same S″k, c = 1.0), grading (0.5·S″k) and the SC lab (0.8·S″k, research/27 SC.Sk_min).
  - It would also use two LV-maximum methods: no KT at c 1.1 MV, against KT at c 1.05 LV.
  - The `gradingCheck` «لماذا؟» rule (PLAN.md:135-136, "a mismatch is a test failure") forces the lab to reproduce the fake-cable numbers. The SC lab teaches KT. The learner sees two different LV fault levels for one transformer.
- **Fix to the plan.** Decide one of the following, and log it in DECISIONS:
  - (a) Move grading mode to the new transformer SC, and accept that `gs.grading.<seed>` best scores shift. Grading is not part of the replay hash, so no `ENGINE_VERSION` bump is needed, but old best scores must be reset or labelled.
  - (b) Keep it, and label the grading values in the lab "simplified: HV-referred transformer, no KT, minimum source = one of two grid transformers (0.5·S″k)".
  - In both cases, state the minimum-source definition on screen.
  - Also: `grading.ts` is game rules inside `src/engine`. The plan's import rule (PLAN.md:78-79) must say explicitly whether labs may import it. Better: move `generateGrading`'s network builder and `evaluate` into a shared module.

### 6. The "illustrative gG fuse with verified gate box" cannot be built with the research model. The curve would leave the box. (Critical for lab 1)
- **Evidence.**
  - PLAN.md:34 and :88.
  - The illustrative model in research/21 D2.3 (and research/27 FU.MV_model) is t = K/((I/Imin)² − 1).
  - The gG gates are in research/24 §8.1.
- **Check.** I checked feasibility for In = 16, 63, 100, 250 and 1000 A, with Imin swept from 1.0 to 1.7·In, against the four gates plus the conventional currents (1.25·In no melt within 1–4 h; 1.6·In melts within that time):
  - It is **infeasible for every rating**. For example, at 63 A with Imin = 1.4·In, the 10 s and 0.1 s gates need K ≥ 22.9 and K ≤ 8.5.
  - Ignoring the conventional currents, the gates can only be met with Imin ≈ 2–4·In. But then the fuse never melts at 1.6·In, which breaks the verified conventional fusing current.
- **Why it matters.** A curve labelled "gG" that misses its own verified gate box teaches a wrong idea, and a test would catch it.
- **Fix to the plan.**
  - Separate the two fuse types.
  - **MV back-up fuse (IEC 60282-1):** keep the K/((I/Imin)²−1) illustrative model. Add the no-clearing zone below I3 with the striker → LBS hand-over, and the 12·In / 0.1 s inrush gate. This is the device in the game (`FUSE_SWITCH`).
  - **LV gG (IEC 60269):** draw only the verified gate box and the conventional points. If a curve is wanted, use a monotone log-log interpolation (for example PCHIP on log t against log I) through points inside each gate, plus an asymptote between 1.25 and 1.6·In. Add a unit test that the curve passes through every gate for all 20 ratings.
  - When a gG fuse is plotted against an MV relay, refer the currents through tr. Apply the Dyn11 factor for the fault type (finding 2).

### 7. The physics-sanity gate "relay time strictly decreasing above pickup" is false for the engine as designed. (Important)
- **Evidence.**
  - PLAN.md:166.
  - `M_CAP = 20` gives constant time above 20·Is (`protection.ts:271,278`).
  - DT and high-set stages are flat.
- **Fix.** Rewrite the gate:
  - Non-increasing for all I > Is.
  - Strictly decreasing for 1.1·Is ≤ I ≤ 20·Is on inverse curves.
  - Constant above 20·Is.
  - Add a test with M > 20, as research/21 D2.6 asks.

### 8. The lab 1 "Must have" list omits the two vendor conventions the engine applies. The lab would present them as IEC physics. (Important)
- **Evidence.**
  - `protection.ts:275` operates for any I > Is. research/27 PR.start (line 185) says operation is guaranteed only from 1.1·Is, and research/21:241 says to draw from 1.1·Is.
  - `M_CAP` = 20 is labelled "vendor convention" (research/27 PR.M_cap).
- **Why it matters.** In game grading the tee relay pickup is about 2·In_T (≈ 84 A for 1000 kVA), and tee faults are ≈ 15–18 kA. So M is about 200, and the cap decides the time. A learner who uses the formula by hand gets a different number.
- **Fix.**
  - Lab 1 must:
    - shade 1.0–1.1·Is as "operation not guaranteed";
    - show the flat segment above 20·Is with a chip "vendor convention (not in the IEC formula)";
    - include a challenge in which the cap changes the answer.
  - Label IEEE "TD" as the IEEE multiplier, and say vendor dial scales differ.
  - Minor, to verify: vendor manuals also list dependent-reset constants for the IEC curves. The engine sets IEC tr = 0 (`protection.ts:262-265`). If the lab shows "IEEE reset" only, it must not imply that IEC curves have no defined reset. Label instantaneous reset as an engine and relay-setting choice.

### 9. The generic grading checker must sweep the current range. "Grade at maximum" holds only for curves of the same shape. (Important)
- **Evidence.**
  - PLAN.md:88 ("generic N-relay grading check with test vectors").
  - research/27 PR.grade_at.
  - `grading.ts:105-119` checks margins only at case currents.
- **Check.**
  - Downstream EI (Is 100 A, TMS 1.0) against upstream SI (Is 300 A, TMS 0.15):
    - margin +0.34 s at 2000 A (passes at the maximum);
    - −0.78 s at 600 A;
    - −1.69 s at 400 A (upstream trips first).
  - At 5000 A the margin falls to 0.16 s, because the EI cap flattens the downstream curve while SI keeps falling.
- **Fix.**
  - The checker evaluates the margin on a log-spaced sweep from 1.1·max(Is_down, Is_up) to the maximum through-fault at the downstream device. It reports the worst point.
  - The lab teaches "grade at maximum" as a rule for curves of the same type, and shows the counter-example.
  - Add the counter-example as a test vector.
  - Consider adding a mid-current case to game grading. This would be a rule change, so log it.

### 10. The «لماذا؟» recompute contract cannot hold for every trip as written. (Important)
- **Evidence.**
  - PLAN.md:135-136 (lab recomputes; a mismatch is a test failure).
  - Game trip time = travel integral over intervals with changing currents (`sim.ts:279-311`, `RelayState.advance`), plus `breakerOpenS`, rounded to whole ms (`:309`).
  - The relay current depends on the full switching state and on `rfOhm`.
- **Why it matters.** A constant-current recompute disagrees whenever travel carried over from an earlier interval (overload followed by fault, or a reschedule after switching). The network state needed is far larger than a "payload".
- **Fix.**
  - Define the payload as `{v: ENGINE_VERSION, seed, difficulty, actions prefix up to t}`, and let the lab replay through `GameSession`. Or store a compact snapshot at trip time: switch states, fault, rf, and per-interval (dt, I, 3I0) segments.
  - Specify the tolerance: ±1 ms plus breaker time.
  - Restrict the "single-interval" worked example to trips with one interval. Otherwise show the travel sum.
  - Design the payload in the engine round, because it decides which fields the game records store (`relayRecords` is not hashed today; keep it that way).

### 11. The equipment-rating check in the game uses the minimum-case current. A lab that explains it would teach the wrong case. (Important)
- **Evidence.** `sim.ts:254` runs SC with c = 1.0 and `rOp`. `sim.ts:340-346` compares that `ikA` (the total fault-point current, not the through-current at a switch) with `equipmentIk` 21 kA.
- **Why it matters.** Ratings are checked against the maximum case (c = 1.1, R20). The SC lab (C-01, design 20 kA against rating 21 kA) will teach the maximum case.
- **Fix.**
  - Do not change the game in this build. Changing it alters the log, the hash and `ENGINE_VERSION`.
  - Add it to §11 as a known game simplification for the next version bump.
  - In the lab and in «لماذا؟», label the game's value "minimum-case current (realistic, c = 1.0)" and show the maximum case next to it.
  - Batch all physics fixes into one future bump, not ad hoc (see finding 14).

### 12. LV fault-level labelling and the c-factor toggle are missing from the SC lab spec. (Important)
- **Evidence.**
  - research/27 C-18 (line 272): 1500 kVA LV busbar I″k3 = 37.1 kA and I″k1 = 37.8 kA, against Code Table 12's 30 kA at the connection point. C-18 is not in PLAN.md.
  - C-04 (line 258): toggling LV c from 1.05 to 1.10 moves I″k3 by only 0.2 %, because KT contains cmax.
- **Fix.** Add the following to lab 2's "Must have":
  - "busbar of the substation" against "customer connection point" labels;
  - I″k1 > I″k3 at the LV terminals, with an explanation (Z0T = ZT < ZQt + ZT);
  - kA as the primary unit (S″k in MVA at LV only as √3·Un·I″k with Un named);
  - a c-toggle note explaining the KT cancellation, so the learner does not conclude "c has no effect";
  - KT shown as a calculation correction, not as a physical change in impedance.
- **Scope gap.** If "cable" in lab 2 includes an LV service cable, needed for the connection-point value, an LV cable Z0 (4-core, neutral return) is needed. research/27 §1.7 has no sourced LV Z0. Either give it to R&D, or limit LV faults to the transformer terminals plus an MV cable.

### 13. Specify the c-factor split between cQ and c at the fault, and ip per fault type. (Important)
- **Evidence.**
  - One `cF` drives both E and Z_Q (`shortcircuit.ts:115,136,174`).
  - `ipA` is always κ·√2·I″k3 (`:240,245`).
- **Fix.**
  - Specify that `cQ` (1.1 or 1.0 for the MV feeder) builds Z_Q, and that c of the fault-side voltage (LV 1.05/0.95 by default, toggle 1.10/0.90) builds E and KT.
  - Report ip for the requested fault type, ip1 = κ·√2·I″k1 for SLG, or label `ipA` "3PH basis".
  - Make κ method C opt-in through an explicit `kappaMethod`. Do not auto-detect a closed ring, or game outputs could move.

### 14. The ENGINE_VERSION policy leaves the daily-seed and old-link consequences open. (Important)
- **Evidence.**
  - PLAN.md:103-105 and :68 ("no change in game physics unless it fixes a real error").
  - The daily seed contains `v${ENGINE_VERSION}` (`session.ts:22`), so a bump changes today's daily mid-day and orphans the stored `gs.daily.<date>` result.
  - There are no versioned builds (§11).
- **Fix.**
  - Freeze game physics for this whole build. Collect real fixes (finding 11, `ampacity40C` 278→285, the grading choice in finding 5 if it touches replays) for one planned bump, with versioned builds (`/v/1/`) shipped in the same release.
  - If a bump is unavoidable, roll it over at 00:00 UTC, keep `gs.daily` keyed by version, and test the old-link notice.

### 15. Progress v2 migration is one-time, and TY1 import deletes everything. Both risk silent data loss. (Important)
- **Evidence.**
  - PLAN.md:128-131.
  - AUDIT:314-316: `applyImport` deletes every `gs.*` key and writes the imported set.
  - AUDIT:15: the game writes `gs.training`, `gs.daily`, `gs.career` and `gs.grading` in `session.ts`, `Grading.tsx` and others.
- **Why it matters.**
  - Importing an old TY1 code after the update deletes `gs.p`, and with it all lab progress.
  - An old tab still open, the SW "prompt" update leaves old versions running, or an un-updated APK can write old keys after the one-time migration has run. A one-time migration never sees those writes.
- **Fix.**
  - Make migration a pure, idempotent max-merge from old keys into `gs.p` that runs at every start, rather than a one-time step.
  - Give the game a single writer API that dual-writes old keys plus `gs.p` for one release.
  - A TY1 import merges: it keeps `gs.p.labs` and `skills`, and re-runs the migration.
  - Add tests: TY1 import onto a v2 profile; migrating twice gives the same result; old keys changed after migration are merged; stars use best-of after migration.
  - Add the migration and import tests explicitly to the §8 "No regressions" row.

### 16. The bundle budget has almost no headroom, the lazy Temml deviation weakens it further, and the budget is not a §8 gate. (Important)
- **Evidence.**
  - Entry chunk today: 119.2 KB gzip (AUDIT:338). The budget is ≤ 130 KB (PLAN.md:127).
  - The platform round adds the tab bar, routes, progress v2 plus migration, the start question, workbox-window (2.4 KB, research/22:349), and a glossary that the game also uses.
  - The Temml runtime is 59.3 KB gzip (research/22:184), above the 35 KB per-lab budget. It needs a math font, and its README prefers Latin Modern (380 KB).
  - PLAN.md:120-123 also loads it for "the few inline formulas", which in practice means most الفكرة screens.
  - Research recommended build-time conversion with 0 KB of runtime math (research/22:26-28,185,225). The "far less build machinery" claim is weak: build-time conversion is one prebuild script of about 30 lines, of the same kind as `check_sources.mjs`.
- **Fix.**
  - Revert to build-time TeX → MathML (Temml in Node).
  - For formulas with the learner's numbers, render once with `\placeholder` slots and fill `<mn>` nodes at runtime. That needs no parser.
  - Keep lab strings and the glossary body out of the entry chunk (lazy per lab; the game gets only the terms it uses).
  - Add a "Budgets" row to §8 (entry ≤ 130, kit ≤ 25, lab ≤ 35, math runtime 0 KB). Measure it in CI from the platform round on.
  - `deploy-site.sh` publishes without running tests (AUDIT:18). Make it run the gate script, or §8 "release only when all pass" is not enforced.

### 17. The cross-check gate omits the cases that are most likely to be wrong, and lab 3/4 physics has no independent cross-check. (Important)
- **Evidence.**
  - PLAN.md:153 and :165 list three-phase, per-unit and SC only.
  - pandapower neglects cable C0 in SC, while the engine includes C0 and `restC0nF` in Y0 (`shortcircuit.ts:163-164,186`).
- **Fix.** Name the required SC cases:
  - MV 3PH/SLG/LL/DLG with an NER, with C0 = 0 for the pandapower comparison and an own numpy harness with C0;
  - a fault at a cable midpoint (`withFaultNode`);
  - LV terminal 3PH/SLG at c 1.05 and 1.10 with KT (golden values in research/27 §4.4);
  - the minimum case with S″k,min and θe;
  - Dyn11 MV-side currents for LV faults (finding 2);
  - a closed ring with method C;
  - Ith at 60 Hz (own harness; pandapower hard-codes 50 Hz).

  Add transformer (pandapower trafo: OC/SC derivation, regulation at both references, 3.990 % and 4.161 %, research/27 §4.2) and power/PF (numpy phasor, E2.1–E2.3) to the gate. Lab 1 cross-check: pandapower `OCRelay`, already run in research/27 §4.5. Make it a committed script.

### 18. Labelling rules that are partly in the plan should become explicit acceptance tests. (Minor)
- **Transformer regulation:** PLAN.md:37 "states its reference" is right. Add a test that the lab shows 3.990 % with the label "IEC 60076-8, U2 = rated". Any power-flow-derived voltage shown must carry 4.161 % with its own label (C-17).
- **Dyn11:** state "LV leads HV by +30° (ABC); ACB flips to −30°" in the lab 4 spec. Add the pandapower `shift_degree=330` → +30° check as a test (research/27 TR.vector).
- **IEC 60909 κ for SLG:** see finding 13.
- **Game cable resistance:** the game uses tabulated `rOp`, while the lab uses R20·[1 + 0.004(θe−20)]. If both appear in one «لماذا؟» view, label them.

### 19. Engine boundary rule and determinism hygiene. (Minor)
- **Evidence.**
  - PLAN.md:78-79 ("no imports from UI or game rules").
  - Game rules live inside `src/engine` (`sim.ts`, `bot.ts`, `evidence.ts`, `grading.ts`, `scenario/`).
  - `dmath` has no sin/cos/atan2 (AUDIT:194).
- **Fix.**
  - Write the lint rule with a direction: `src/lab/**` may not import `sim`, `bot`, `evidence` or `scenario`, and `grading` only through the shared module of finding 5.
  - Add a lint rule banning `Math.pow/exp/log/sin/cos/atan2` in any module reachable from `sim.ts`, so that "display only, never hashed" is enforced and not just stated.

### 20. Order and realism for labs 1–5. (Important, planning)
- Each lab is six screens, 3–5 challenges, 5–10 randomized items with wrong-answer maps, Arabic review, phone QA, and engine tests. Five labs at that standard is a large build.
- **Recommended order:**
  1. Engine round, limited to what labs 1–2 need: pinned baseline, opt-in SC transformer, grading module, fuse split, sweep checker. Also design the «لماذا؟» payload here.
  2. Platform round.
  3. **Lab 1 as the pilot.** Freeze the kit API after it, with a review.
  4. Lab 2.
  5. **Lab 5 (three-phase) before lab 4 (transformer).** The Dyn11 clock and the √3∠30° relation are taught in three-phase. Sequence components also underpin lab 2's SLG.
  6. Lab 3 (power). It needs a small phasor primer, because lab 8 (phasors) comes later.
  7. Lab 4.
- Pull the «لماذا؟» trip link for labs 1–2 forward to right after lab 2. It is the stated reason for their position (PLAN.md:34-35), and testing it early validates the payload design.

---

## Verdict: what must change before building

**Blockers (fix in the plan before the engine round):**
1. Make SC transformer support strictly opt-in. Specify ratio referral or per-unit, and the ±30° sequence shifts. Correct the false "game scenarios have none" claim (findings 1, 2).
2. Give every new SC behaviour (S″k,min, θe, KT, LV c, κ method, Ith) a default equal to today's behaviour (finding 3).
3. Pin a stored baseline before touching the engine. The current hash tests compare two runs of the same build, not today against yesterday (finding 4).
4. Replace "illustrative gG fuse" with separate MV back-up (illustrative) and LV gG (gate box and conventional points; any curve must pass the gates, with a test). The research model is mathematically incompatible with the gG gates (finding 6).
5. Decide the grading-mode short-circuit model and a single minimum-source definition, and decide how labs may reach it (finding 5).

**Must change in the plan text (before the lab rounds):**
- Findings 7–10 and 12–13: sanity-gate wording; the 1.1·Is and 20·Is conventions on screen; sweep-based grading check; replayable «لماذا؟» payload with stated tolerance; C-18 labels and the c/KT note; the cQ / c split; ip per fault type.
- Finding 14: freeze game physics, with one planned future bump.
- Finding 15: idempotent merge migration and non-destructive TY1 import.
- Finding 16: build-time MathML, a Budgets gate in §8, and deploy running the gates.
- Finding 17: named cross-check cases, including transformer and PF.
- Finding 20: revised lab order (1 → 2 → 5 → 3 → 4, lab 1 as the kit pilot).

The engineering content is sound and the canonical values are well sourced. The risks are in how the plan joins them to an engine and a game whose determinism contract the plan currently over-claims.
