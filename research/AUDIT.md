# AUDIT — Tayyar (Grid Shift) codebase before the platform redesign

_Audited 2026-12-04 on branch `claude/tayyar-platform`. Method: read every engine file line by line, the UI/career/three modules at the level of structure and data flow, the tests, the docs (STATUS, VALIDATION, FIDELITY, DECISIONS, ROADMAP, NEEDS-AHMAD), and the scripts. Commands actually run: `npx vitest run`, `npx vite build` (output to a scratch folder, not `dist/`), `npx tsc --noEmit`, `npx eslint src tests`. Playwright was **not** run (see §7). Line numbers refer to the files as they are on this branch. Where something is inferred rather than read, it says so._

---

## 0. Summary (the ten most important findings)

1. **The physics core is small, clean and reusable**: `model.ts` (156 lines), `topology.ts` (79), `powerflow.ts` (203), `shortcircuit.ts` (248), `protection.ts` (69), `thermal.ts` (77), `math/` (258). Pure functions over a plain `Network` object, deterministic (own `exp/log/pow`, seeded RNG, cross-engine hash test in CI). These can become the shared engine almost as-is.
2. **`sim.ts` (816 lines) is NOT a general engine**: it is the Night Shift game rules (crews, permits, evidence, CML, stars) and is hard-wired to the generated district: relays must sit at ring ends (`sim.ts:294`), cable ratings are read from the constant `CABLE_3x300AL` instead of the network (`sim.ts:157, 327, 343`). Labs must not depend on it.
3. **Short circuit handles all four fault types (3PH, SLG, LL, DLG) with real sequence networks** (Z1 = Z2, Z0 with cable R0/X0, C0 π-shunts, source earthing solid / resistance / isolated, rest-of-busbar C0). But **transformers are excluded from SC** (`shortcircuit.ts:131` drops LV buses; no transformer branch in Y1/Y0). Grading works around this by modelling the transformer as a fake cable type `TX` (`grading.ts:63`). No KT correction, no motors, no Ib/Ith, κ only by the radial formula.
4. **Protection** implements IEC 60255-151 SI/VI/EI/LTI and IEEE C37.112 MI/VI/EI plus DT with `t = TMS·(k/(M^α−1)+c)`, M capped at 20, travel integral, instantaneous reset. IEEE reset constants `tr` are stored but unused. Grading (`grading.ts`) is a fixed 3-relay chain (T→F→I), phase elements only, CTI 0.3 s.
5. **Missing for the planned labs**: motor model / starting, LV earthing (TN/TT/IT, touch voltage, electrode resistance), unbalanced (three-phase per-phase) power flow, shunt elements (capacitors), ZIP loads, transformer magnetising branch / tap / phase shift / OC-SC test helpers, voltage-drop and ampacity-derating helpers, a public per-unit helper, a deterministic `atan2` for phasor angles, fuse curves.
6. **Validation is real and passing**: 84 Vitest tests in 14 files, all pass (7.6 s; ~13 s wall). Golden cases: MATPOWER 33-bus (losses 202.677 kW), Glover 9.2–9.5, Schneider CT18/CT158, IEC 60076-7 Annex C/E, IEC/IEEE curve points. pandapower was used once in research (scratch venv) to set the 33-bus reference; there is no Python validation tooling in the repo. **Gaps**: transformer branch in power flow has no golden test; no IEC TR 60909-4 case; docs counts are stale (VALIDATION says 61, STATUS says 64).
7. **Persisted state** is 13 key families under `gs.*` in `localStorage`, all written as strings, no schema version except inside the transfer code (`TY1.` prefix, `{"v":1,"keys":{…}}`). The transfer code copies *every* `gs.*` key verbatim (including settings). Any platform progress model must keep reading `gs.career`, `gs.training.N`, `gs.daily.YYYY-MM-DD`, `gs.best.*`, `gs.grading.<seed>` and must accept `TY1.` codes.
8. **Determinism is a contract**: `ENGINE_VERSION = 1` (`ui/session.ts:11`) is baked into daily seeds, replay links (`#/play?v=1&s=…&a=…`) and the cross-browser hash test. Any change to PF/SC/protection numerics changes replays and daily results. Versioned builds (`/v/<n>/`, D-013, ROADMAP item 5) are planned but not implemented.
9. **Bug found**: the Grading mode never records completion — no `complete('grading', …)` call anywhere (`ui/Grading.tsx:34` only stores the best score). The Hub's "Protection" job (+20 XP, `career/Hub.tsx:33`) therefore never disappears and never pays, and the `protection` certification can only be earned via SLD cases c9/c10 (`career/store.ts:32`).
10. **Build**: main chunk 334 KB (119 KB gzip), lazy 3D chunk 717 KB (213 KB gzip), CSS 96 KB, fonts shipped in both woff and woff2 (≈ 1.25 MB together), total `dist` ≈ 4.8 MB (3D assets 1.7 MB, voice 0.47 MB). `tsc` and `eslint` are clean. `deploy-site.sh` builds and publishes without running tests or typecheck (CI does, on push).

---

## 1. Inventory of `src/`

Total: 9,301 lines (incl. 956 lines CSS). Line counts from `wc -l`.

### 1.1 `src/engine/` — physics, rules, scenario (2,141 lines incl. sub-folders)

| File | Lines | What it does | Key exports |
|---|---|---|---|
| `model.ts` | 156 | Network data model (SI units). | `Network`, `Bus`, `BusKind`, `Source`, `Earthing`, `CableType`, `Cable`, `Switch`, `SwitchKind`, `TransformerType`, `Transformer`, `Load`, `Fpi`, `FpiType`, `Relay`, `CurveId`, `indexById()` |
| `topology.ts` | 79 | Union-find of closed switches → electrical nodes; islands; energisation. | `buildTopology(net)`, `Topology`, `isBusEnergised()` |
| `powerflow.ts` | 203 | Balanced positive-sequence load flow per energised island. | `solvePowerFlow(net, topo, loads, opts)`, `PowerFlowResult`, `LoadInjection`, `S_BASE_MVA` |
| `shortcircuit.ts` | 248 | IEC 60909-style SC with sequence networks, 4 fault types, fault on bus or at fraction of a cable. | `shortCircuit(net, loc, type, opts)`, `faultSequenceCurrents()`, `seqToPhase()`, `withFaultNode()`, `FaultType`, `FaultLocation`, `ShortCircuitResult`, `BranchFault`, `SeqCurrents`, `ScOptions` |
| `protection.ts` | 69 | IDMT/DT curves, high-set stage, travel integral. | `CURVES`, `M_CAP`, `operateTime()`, `elementTime()`, `RelayState`, `CurveConst`, `ElementSetting` |
| `thermal.ts` | 77 | IEC 60076-7:2005 transformer hot-spot + ageing. **Not used by the game** (only by `tests/golden/thermal.test.ts`). | `IEC_DISTRIBUTION_ONAN`, `ageingRate()`, `steadyState()`, `hotSpot()`, `step()`, `stepMinutes()`, `stepExact()`, `ThermalParams`, `ThermalState` |
| `sim.ts` | 816 | Night Shift event-driven simulation: protection scheduling, FPIs, crews, switching rules, permits, evidence, CML metrics, state hash. | `Simulation`, `Action`, `ActionResult`, `LogEntry`, `LogKind`, `Crew`, `FpiReading`, `RelayRecord`, `Metrics`, `MIN`, `Justification` |
| `grading.ts` | 166 | Grading mode: 3-relay chain scenario, rule checks, reference grid search. | `generateGrading()`, `evaluate()`, `referenceGrading()`, `defaultSettings()`, `relayTime()`, constants `CTI_S=0.3`, `MAX_CLEAR_S=2`, `INRUSH_MULT=12`, `INRUSH_S=0.1`, `T_OVERLOAD=1.5`, `MIN_OP_S=0.04`, `TMS_MIN=0.05`, `LV_MIN_S=0.4`, `WITHSTAND_S=2`, `HS_REACH=1.3`, `SK_MIN_FACTOR=0.5` |
| `bot.ts` | 220 | Reference strategy ("par") and oracle; plays a scenario through `Simulation.apply`. | `runBot(scenario, opts)`, `BotResult` |
| `evidence.ts` | 29 | FPI interval narrowing on an open ring. | `narrowInterval()`, `Reading` |
| `rng.ts` | 78 | sfc32 seeded by splitmix32, FNV-1a, state `Hasher`. | `Rng`, `Rng.stream(seed, name)`, `splitmix32`, `fnv1a32`, `Hasher` |
| `math/complex.ts` | 23 | Immutable complex ops, `A120`, `A240`. | `C`, `c`, `add`, `sub`, `mul`, `div`, `scale`, `conj`, `neg`, `abs`, `abs2`, `inv`, `ZERO`, `ONE`, `A120`, `A240` |
| `math/linalg.ts` | 88 | Dense complex LU (Doolittle, partial pivoting), re/im Float64Arrays. | `ComplexLU` (`.solve()`, `.singular`) |
| `math/dmath.ts` | 147 | Deterministic `exp`, `log`, `pow`, `exp2`, `pow2i` from IEEE-exact ops only (ECMA leaves `Math.exp` etc. implementation-approximated). | `exp`, `log`, `pow`, `exp2`, `pow2i`, `LN2` |
| `scenario/district.ts` | 201 | Procedural Riyadh-style open-ring district: grid stations GA/GB, rings of RMUs, package transformers, loads, FPIs, relays, fault spec, difficulty table. | `generateScenario(seed, difficulty, overrides)`, `Scenario`, `RingInfo`, `Site`, `FaultSpec`, `DifficultySpec`, `DIFFICULTY`, `Difficulty` |

### 1.2 `src/data/`

| File | Lines | Content |
|---|---|---|
| `params.ts` | 138 | Every network parameter with `label` (V/Vsec/D/A/S) and `src` source IDs: `SYSTEM` (60 Hz, 13.8 kV, 13.1–14.5 kV band, 1.5 % MV VD allocation, 7.5 km, 21 kA 1 s), `SOURCE` (S″k 450 MVA, R/X 0.07, Z0/Z1 1.0, NER 1000 A, rest C0), `CABLE_3x300AL`, `TRAFOS` (500/1000/1500 kVA from SEC 51-SDMS-04), `SUBSTATION_LOAD`, `LOAD_SHAPE_SUMMER`, `WINTER_FACTOR`, `COLD_LOAD`, `PROTECTION`, `FPI`, `OPERATIONS`, `FAULT_WEIGHTS`. Shown to players in Model notes. |

### 1.3 `src/ui/` (2,245 lines)

| File | Lines | Role |
|---|---|---|
| `Game.tsx` | 553 | Night Shift game screen: goal line, map (3D or 2D), device action cards, checklist dialog, drawer tabs (crews, evidence, log, SCADA), hints, demo, results. Largest UI file. |
| `hints.ts` | 339 | `analyze(scenario, sim)`: phase (locate/isolate/restore/safe/repair), goal line, tiered hints with spotlight targets. Imports `buildTopology`. |
| `Pages.tsx` | 196 | `Home` (hero, Hub, more modes), `ModelNotes` (params table), `Glossary` (15 inline entries), `About`, `HeroArt`. |
| `NetworkView.tsx` | 175 | 2D "control-room mimic" SVG. |
| `Settings.tsx` | 175 | Language, theme, digits, sound, voice, map default, 3D quality, progress transfer UI, links. |
| `Demo.tsx` | 151 | Solution player ("watch the solution") from `runBot` actions; take-over. |
| `session.ts` | 142 | `GameSession` (scenario + sim + actions + stars + storage writes), `ENGINE_VERSION=1`, `TRAINING`, `CONDITIONS`, daily seed/difficulty, replay encode/decode. |
| `Grading.tsx` | 134 | Grading mode UI + log-log TCC chart. |
| `tutorial.ts` | 64 | Lesson 1 step script. |
| `Scada.tsx` | 61 | Alarms + RTU point list. |
| `Results.tsx` | 57 | Shift report. |
| `icons.tsx` | 57 | SVG icon set. |
| `ThreeView.tsx` | 55 | Lazy loader of `three/city.ts`, `webglOk()`. |
| `notes.ts` | 37 | 31 simplification notes `S-Fx-nn` (en/ar), mirrored with FIDELITY.md (checked in CI). |
| `NavBar.tsx` | 30 | Bottom/top nav for `/`, `/codex`, `/settings`, … |
| `spotlight.ts` | 19 | Adds `.spot` classes to hinted targets. |

### 1.4 `src/career/` (717 lines) — D-027 "one integrated game"

| File | Lines | Role |
|---|---|---|
| `store.ts` | 34 | Profile `{xp, codex[], done[], incidents[]}` in `gs.career`; `unlock`, `complete`, `addIncident`, `closeIncident`; `CERTS` (op1, switching, inspector, reviewer, protection), `certsOf`. |
| `transfer.ts` | 116 | Progress transfer code (`TY1.z.` / `TY1.p.`). |
| `sldCases.ts` | 124 | 10 SLD review cases (c1–c10) with defects, rule, source, consequence. |
| `codex.ts` | 88 | 26 sourced codex cards (`{ar,en}` inline text). |
| `Inspect.tsx` | 93 | RMU inspection job (3 questions). |
| `Sld.tsx` | 85 | IEC 617-style SLD renderer. |
| `Review.tsx` | 74 | Design-review job. |
| `Hub.tsx` | 59 | Control-room inbox (lessons, reviews, inspections, protection, daily, incidents). Calls `generateScenario` on every render (`Hub.tsx:30`). |
| `Codex.tsx` | 44 | Codex page + "system journey" stages from `workshop/bigpicture.ts`. |

### 1.5 Other folders

| Folder / file | Lines | Role |
|---|---|---|
| `three/` (city 471, world 374, equipment 198, kit 197, textures 193, sky 40) | 1,473 | Procedural 3D night city, render-only; reads `Simulation` (`isEnergised`, switch states), own seeded RNG. Lazy chunk. |
| `world/rtu.ts` | 91 | RTU/SCADA point derivation (SEC 32-SDMS-12 App. 2 IOAs). |
| `workshop/bigpicture.ts` | 82 | "System journey" stages (generation → customer), used by the Codex page. `#/workshop` now routes to the Codex (D-027). |
| `audio/synth.ts` | 67 | Synthesised SFX + lesson voice playback, `gs.mute`, `gs.voice`. |
| `i18n/` (en 339, ar 328, i18n 55) | 722 | Flat dictionaries, `t()`, `fmt()`, `clock()`, `lang`/`digits` signals, `store` (localStorage wrapper). |
| `native.ts` | 83 | Capacitor layer: back button, status bar, splash, update check against `https://ahmadnayfeh.com/apps/grid-shift/latest.json`. No-op on the web. |
| `app.tsx` | 99 | Hash router and session construction. |
| `main.tsx` | 18 | Fonts, CSS, render, `initNative()`. |
| `styles.css` / `native.css` | 956 / 10 | All styling (single file). |

---

## 2. The physics engine in depth

### 2.1 Data model (`src/engine/model.ts`)

- **Units: SI throughout** (header `model.ts:1-5`): kV line-to-line, Ω, Ω/km, nF/km, A, MVA, MW. Per-unit appears only *inside* `powerflow.ts` (S_base 10 MVA, per-bus kV base). Short circuit works in Ω and V directly.
- `Bus` (`:9-15`): `id`, `kind: 'source'|'rmu'|'lv'|'node'`, `vnKV`, optional layout `x,y` (UI only).
- `Source` (`:18-30`): external grid at a busbar — `vSetPu` (slack set-point), `skMVA` (S″k max), `rx`, `earthing` (`solid` | `resistance{rOhm}` | `isolated`, `:32-35`), `z0OverZ1`, optional `restC0nF` (capacitance of other feeders on the busbar).
- `CableType` (`:37-50`): `r20` (max SC), `rOp` (losses, VD, min SC), `x`, `r0`, `x0`, `c0nF`, `ampacityA`, `conductorK`, `areaMm2`, `screenIk1s_kA`, `src`. No positive-sequence capacitance `c1`, no thermal time constant, no installation/derating data.
- `Cable` (`:52-58`): `from`, `to`, `type`, `lengthKm`.
- `Switch` (`:62-80`): `kind: 'CB'|'LBS'|'FUSE_SWITCH'`, `closed`, `remote`, `site`, `faultMakeLeft`, `earthed`, `fuseA?`, `fuseBlown?`. Switches are zero-impedance bus couplers (merged by topology).
- `TransformerType` (`:82-90`): `sMVA`, `zPct`, `xr`, `p0kW`, `pkkW`. `Transformer` (`:92-98`): `hv`, `lv`, `type`, `vector: 'Dyn11'` (only value allowed). No tap, no ratio other than the two buses' `vnKV`, no magnetising branch, no zero-sequence data.
- `Load` (`:100-109`): `bus`, `customers`, `pPeakMW`, `qPeakMvar`, `cls`. Constant-power only.
- `Fpi` (`:113-124`), `Relay` (`:126-134`: phase and earth elements each `{curve, pickupA, tms, instA?, instDelayS?}`, `breakerOpenS`), `CurveId` (`:136`): `IEC_SI|IEC_VI|IEC_EI|IEC_LTI|IEEE_MI|IEEE_VI|IEEE_EI|DT`.
- `Network` (`:138-150`): arrays of all of the above + `fMainsHz`.
- **Not in the model**: generators/DER, motors, shunt capacitors/reactors, overhead lines as a distinct type (a cable type with OHL values works, as `tests/golden/shortcircuit.test.ts:66` does), LV network/earthing system, per-phase (unbalanced) data, transformer vector groups other than Dyn11, CTs/VTs.

### 2.2 Topology (`topology.ts`)

- Union-find over closed, non-blown switches (`:30`); representative = lexicographically smallest bus id (deterministic). Cables and transformers then link nodes; islands by DFS; an island is energised if it contains a source.
- `opts.excludeEarthed` is accepted but ignored (`:15`, `void opts` at `:71`): applied earth switches do not change topology. Earthing safety is handled by rules in `sim.ts`, not by physics.

### 2.3 Power flow (`powerflow.ts`)

- **Method** (header and `:42-202`): balanced positive-sequence **current-injection fixed point** on the bus admittance matrix of each energised island:
  `Y_NN · V_N = I_load(V_N) − Y_NS · V_S`, with `I_load = conj(S/V)` and the injection `−(P − jQ)/conj(V)` (`:136-140`). Source buses are slack nodes held at `vSetPu∠0` (source impedance is *not* in the power flow). `Y_NN` is LU-factorised once per island per call (`:128`), then iterated (it is a Z-bus/implicit Gauss iteration, not Newton–Raphson).
- **Per-unit**: `S_BASE_MVA = 10` (`:13`), `zBase = kV²/S_base` per cable using the `from` bus kV (`:39`, `:73`); transformer `z = zPct/100 · S_base/S_rated`, `x = z/√(1+1/(X/R)²)`, `r = x/(X/R)` (`:79-82`). Implicitly assumes nominal ratio (13.8/0.4 kV) and no phase shift.
- **Cable resistance** used is `rOp` (operating temperature). **Neglected**: cable charging (S-F1-02), transformer no-load loss `p0kW` and magnetising current, taps/OLTC, Dyn11 30° shift.
- **Convergence**: `maxIter = 60`, `tol = 1e-10` on the max voltage update (`:48-49`, compared as `dmax < tol²` on squared magnitude); aborts as "not converged" if any |V| < 0.1 pu (`:152-153`) or LU singular. Golden 33-bus converges in 9 iterations.
- **Returns** (`PowerFlowResult`, `:17-37`): `converged`, `iterations`, per bus `vRe`, `vIm`, `vPu`; per cable `cableA` (A), `cableLoading` (× ampacity), `cableIRe/IIm` (pu); per transformer `trafoLoading` (by current); `lossesKW` (series I²R only, `:186`); `sourceMW` (`:197`); `loadOn`. **No** per-bus P/Q injections, no reactive power of sources, no branch P/Q flows, no voltage angle in degrees (would need `atan2`).

### 2.4 Short circuit (`shortcircuit.ts`)

- **Standard**: "IEC 60909-0 style" (header `:9-17`): equivalent voltage source `E = c·Un/√3` at the fault (`:136`); loads, line charging in positive/negative sequence, and motors neglected; far-from-generator (I″k = Ib = Ik assumed, nothing separate is computed).
- **c factor**: `cFactor` option; default `1.1` if `maxCase` else `1.0` (`:115`). The game calls it with `cFactor: 1.0, maxCase: false` (`sim.ts:254`), grading uses 1.1/max and 1.0/min (`grading.ts:68`).
- **Resistance**: max case uses `r20`, min case uses `rOp` (`:157`) — not the IEC end-of-fault temperature correction, but an operating-temperature value.
- **Source impedance**: `Z_Q = c·U_nQ²/S″_kQ`, `X_Q = Z_Q/√(1+(R/X)²)`, `R_Q = (R/X)·X_Q` (`:173-176`). Zero sequence: `Z0 = z0OverZ1·Z1 + 3·R_n` for resistance earthing; nothing (open) for isolated (`:180-185`); plus `ω·C_rest` shunt (`:186`).
- **Network elements included**: sources, cables (Z1 from `r20|rOp`, `x`; Z0 from `r0`, `x0`; C0 as π shunts `ωC0·ℓ/2` at each end in the zero sequence only, `:163-164`). **Transformers are not in the SC model**: LV buses are dropped (`:131`) and no transformer branch is stamped. A fault on an LV bus is impossible; MV faults ignore transformers (justified for Dyn11 zero sequence, and no source behind them). No KT impedance correction factor.
- **Fault types**: `'3PH' | 'SLG' | 'LL' | 'DLG'` with fault impedance `zf` (resistive, `zfOhm`) (`faultSequenceCurrents`, `:25-49`):
  - 3PH: `I1 = E/(Z1+Zf)`
  - SLG: `I0 = I1 = I2 = E/(Z1+Z2+Z0+3Zf)`
  - LL: `I1 = E/(Z1+Z2+Zf)`, `I2 = −I1`
  - DLG: `Z0f = Z0+3Zf`, `I1 = E/(Z1 + Z2‖Z0f)`, `I2 = −I1·Z0f/(Z2+Z0f)`, `I0 = −I1·Z2/(Z2+Z0f)`
  - Phase reconstruction `seqToPhase` with `a = −½ + j√3/2` (`:52-58`).
  So **single-phase-to-earth is handled with sequence networks**, not only 3-phase.
- **Thevenin impedances**: one LU per sequence (Y1, Y0), solve for the unit-injection column at the fault node → `Z1 = Z_ff`, `Z2 = Z1`, `Z0 = Z0_ff` (`:190-199`; if Y0 is singular, Z0 = 1e12 Ω). Branch sequence currents from node sequence voltages `V1 = E − Z1_jf·I1`, `V2 = −Z1_jf·I2`, `V0 = −Z0_jf·I0` (`:204-223`), per source (`:224-234`).
- **Peak current**: `κ = 1.02 + 0.98·e^(−3R/X)` with R/X of the positive-sequence Thevenin impedance (`:238-239`), `ip = κ·√2·I″k3` where `I″k3 = |E/Z1|` (`:240, :245`) — note `ip` is always on a 3-phase basis even when the requested type is SLG. No 1.15 factor (method B) or equivalent-frequency method (C) for meshed networks.
- **Returns**: `ikA` (max phase current; |Ia| for SLG), `earthCurrentA` (|3I0|), `ipA`, `kappa`, `z1/z2/z0` (Ω), per cable `BranchFault` {seq, ia, ib, ic, i3i0, iMax}, per source {iMax, i3i0}, healthy-phase voltages at the fault `vPhase`, `faultBus`, `energised`.
- **Fault on a cable**: `withFaultNode` splits the cable at `frac` (clamped 0.001–0.999) into `id` and `id#2` around a synthetic `__FAULT__` bus (`:93-111`). Line `:221` (`ci.id.endsWith('#2') ? ci.id : ci.id`) is a no-op.
- **Not computed**: Ib (breaking current), Ik (steady state), Ith (thermal equivalent, m and n factors), DC component, motor contribution, generator correction factors KG/KS, Petersen-coil earthing.

### 2.5 Protection (`protection.ts`) and grading (`grading.ts`)

- **Curve equation** (`:26-32`): `t = TMS · (k / (M^α − 1) + c)`, `M = min(I/Is, 20)` (`M_CAP = 20`, `:23`); `Infinity` if `I ≤ Is` (strict, no 1.1×Is start threshold); DT: `t = tms` (TMS field reused as the delay).
- **Constants** (`:13-21`):

| Curve | k | c | α | tr (stored, unused) |
|---|---|---|---|---|
| IEC_SI (normal inverse) | 0.14 | 0 | 0.02 | 0 |
| IEC_VI | 13.5 | 0 | 1 | 0 |
| IEC_EI | 80 | 0 | 2 | 0 |
| IEC_LTI | 120 | 0 | 1 | 0 |
| IEEE_MI | 0.0515 | 0.114 | 0.02 | 4.85 |
| IEEE_VI | 19.61 | 0.491 | 2 | 21.6 |
| IEEE_EI | 28.2 | 0.1217 | 2 | 29.1 |

- `elementTime` (`:37-41`): min of the IDMT/DT stage and an optional high-set stage (`instA`, `instDelayS`).
- `RelayState` (`:47-68`): travel integral `travel += dt/t(M)`, operate at 1; reset to 0 whenever the element drops below pickup (instantaneous reset; IEEE disc-emulation reset `TR/(M²−1)` not implemented, S-F3-01).
- **In the game** (`sim.ts:278-313`): each feeder CB relay sees the current of the ring's first cable from the SC result (`iMax` for phase, `i3i0` for earth) or the PF current when no fault; trip time = time-to-operate + `breakerOpenS` (0.06 s). Relays are looked up through `scenario.rings` (`sim.ts:294`, non-null assertion — a relay not at a ring end would throw).
- **Grading** (`grading.ts`): network = busbar → 0.01 km stub → feeder cable (0.8–7 km) → RMU → transformer as cable type `TX` (`:60-66`). Fault cases (`:70-83`): LV-terminal max 3PH, LV earth min as `I3PH/√3` (Dyn11 HV-side approximation), tee-off max, near-feeder max, far-end min LL, busbar max 3PH and min LL; min source = 0.5·S″k. Rules (`evaluate`, `:94-129`): pickup above load (T: 1.5·In, F: cable rating, I: incomer load), inrush 12×In for 0.1 s must not trip T and F, high-set reach ≥ 1.3×LV max, primary clears ≤ 2 s, T ≥ 0.4 s for LV faults, CTI ≥ 0.3 s between successive relays at each case's current, backup ≤ 2 s. Relay time floored at 0.04 s (`relayTime`, `:88`). Reference grading: greedy bottom-up grid search over SI/VI/EI × pickup multiples {1.1, 1.25, 1.5, 2} × TMS 0.05…1.0 step 0.025 (`:131-157`). Phase elements only; no earth-fault grading, no fuses.

### 2.6 Thermal (`thermal.ts`)

- IEC 60076-7:2005 Annex C difference equations (`step`, `:42-50`), automatic sub-stepping (`stepMinutes`), exact exponential update (`stepExact`, `:65-77`), steady state, hot spot `θh = θo + Δθh1 − Δθh2`.
- Oil target rise `((1+K²R)/(1+R))^x · Δθor` (`:28`). Ageing (`:24-26`): Kraft `V = 2^((θh−98)/6)`; thermally upgraded `V = exp(15000/383 − 15000/(θh+273))`.
- Default `IEC_DISTRIBUTION_ONAN` (`:22`): Δθor 55 K, Δθhr 23 K, R 5, x 0.8, y 1.6, k11 1, k21 1, k22 2, τo 180 min, τw 4 min.
- **Not wired into the game** (Heatwave mode was deferred, D-016). Validated against Annex C (41 steps, worst error 0.050 K) and Annex E.
- Cable "thermal" in the game is limited to: steady ampacity 300 A / 278 A (overload minutes, `sim.ts:157-160`), conductor adiabatic check `I²t > (k·S)²` with k = 94, S = 300 mm² (`sim.ts:341-344`), screen check `I_E > 7.0 kA/√t` (`sim.ts:324-329`), switchgear 21 kA check (`sim.ts:345-346`). All read the constant `CABLE_3x300AL`, not the network's cable types.

### 2.7 Simulation (`sim.ts`)

- Integer-millisecond game time (`MIN = 60_000`), a sorted event queue (`push` re-sorts on each insert, `:127-130`), event kinds `trip`, `crewArrive`, `crewDone`, `damageReport`, `calls`, `delayElapsed`, `repairDone`, `tick` (every 15 min up to 48 h, `:122`).
- `advance()` jumps to the next player-relevant event, never more than 30 min of quiet time (`:134-152`); `accumulate()` integrates overload/undervoltage minutes (`:154-166`).
- Each topology or fault change: `recompute()` (topology + PF + outage bookkeeping + FPI reset on voltage return) → SC if the fault is energised → FPI latching → `scheduleProtection()` (`:249-313`).
- Load = peak × summer shape × winter factor × cold-load multiplier (`:196-208`).
- Rules (actions, permits, checklist, duty, paralleling block, crews) in `applyInner` and helpers (`:432-750`). Metrics: Ofgem (≥ 3 min, merge short restorations) and IEEE (> 5 min) CML (`:764-798`). `hash()` (`:804-815`) covers t, switch states, crews, log kinds/times, bus voltages, CML.
- **Coupling to the game**: uses `Scenario` (rings, sites, fault, crews), `data/params` constants, and ring-structured relays. It is the game, not a reusable engine.

### 2.8 Math

- `complex.ts`: object-based complex numbers (allocation per op; fine at current sizes). Line 23 is a dangling doc comment ("Angle in degrees via deterministic atan") with **no function** after it: there is no `arg`/`atan2`/polar helper.
- `linalg.ts`: dense O(n³) complex LU; D-013 measured 0.40 ms at n = 80. No sparse solver, no real-valued solver, no Newton–Raphson Jacobian.
- `dmath.ts`: `exp` (Cody–Waite reduction + degree-18 Taylor), `log` (atanh series), `pow` (exact repeated multiplication for integer |y| ≤ 64, else `exp(y·log x)`), all ≤ 4e-16 relative error (tested). **No deterministic `sin`, `cos`, `atan2`** — phasor/three-phase labs need them (or accept `Math.*` outside replay-critical code).

### 2.9 Reusability for the planned labs

| Lab | Reusable now | Missing / needs work |
|---|---|---|
| Phasors / AC | `complex.ts`, `A120/A240`, `seqToPhase` | polar form, `arg`/`atan2`, deterministic `sin/cos`, RMS/instantaneous waveform helpers, impedance of R-L-C at f |
| Power & PF | `solvePowerFlow` gives V, I, losses, source MW | per-bus P/Q and branch P/Q outputs, source Q, shunt capacitor element (PF correction), ZIP/constant-Z loads, power-triangle helper |
| Three-phase | `seqToPhase`, `faultSequenceCurrents`, `A120` | star/delta conversion, line vs phase quantities helper, unbalanced load model, per-phase power flow (S-F1-01: balanced only), neutral current |
| Transformer | `TransformerType` (S, Z %, X/R, P0, Pk), branch model in PF | magnetising branch, OC/SC test derivation, regulation & efficiency, taps, ratio ≠ nominal, vector-group phase shift, zero-sequence model, inrush |
| Per-unit | logic exists inside `powerflow.ts:13,39-40,73,79` | no exported per-unit module; S_base hard-coded 10 MVA; base conversion helpers |
| Cable VD / ampacity | `CableType` R, X, ampacity; PF voltages; `SYSTEM.mvPlanningVdPct` | approximate VD formula helper (ΔU ≈ √3·I·ℓ·(R cosφ + X sinφ)), derating factors (IEC 60287 / 60364-5-52 tables are not sourced), more cable types, LV cables, adiabatic check as a function (now inline in `sim.ts:343`) |
| Short circuit IEC 60909 (simplified) | `shortCircuit` (4 types, c, κ, ip, Z1/Z0, C0, NER) | transformers in the SC network with KT, LV faults, Ib/Ik/Ith, κ for meshed networks (1.15 / method C), motor contribution, minimum-case resistance at end-of-fault temperature |
| IDMT curves & grading | `operateTime`, `elementTime`, `CURVES`, `RelayState`, `grading.ts` rules and reference search | generic N-relay chain (now fixed T/F/I), earth-fault grading, IEEE reset, fuse curves (no sourced data), CT ratio/secondary settings, relay tolerances |
| Earthing TN/TT/IT | MV neutral earthing (solid / NER / isolated with C0) in SC | LV earthing systems, PE/PEN impedances, touch voltage, earth electrode resistance, RCD/disconnection times (IEC 60364-4-41) — nothing exists |
| Motor starting | nothing | motor model (locked-rotor current, pf at start, starting methods DOL/Y-Δ/soft-start/autotransformer), constant-impedance load in PF or a dedicated voltage-dip calculation |

---

## 3. Validation status

### 3.1 Test inventory (counts from the `vitest run` output, 2026-12-04)

| File | Tests | Checks against |
|---|---|---|
| `tests/golden/powerflow-33bus.test.ts` | 1 | MATPOWER `case33bw` (fetched at test time, cached in `tests/golden/.fetched/case33bw.m`): losses 202.677 kW ±0.1 %, Vmin 0.913090 pu @ bus 18 ±1e-4, power balance 1e-9. Engine: 202.6771 kW, 9 iterations. |
| `tests/golden/shortcircuit.test.ts` | 8 | Glover/Sarma/Overbye 5e Ex 9.2–9.5 (sequence algebra, ±0.05 %); Schneider CT18 §4.1 (36 kV, all types, ±1.5 %); CT158 §2.4 network I″k and ip (±1 %); CT18 §4.3 NER + C0 SLG (±1 %); blog example GT-R2-A solid/NER SLG (±0.5 %). |
| `tests/golden/protection.test.ts` | 15 | 35 curve points (7 curves × M = 1.5, 2, 5, 10, 20); ABB DA Handbook grading example; Chakrabarti examples (±6 %, graph-read); travel integral; high-set. |
| `tests/golden/thermal.test.ts` | 11 | IEC 60076-7:2005 Annex C (41 steps, ±0.15 K) and loss of life; Annex E; ageing points; SEC 51-SDMS-04 emergency table (one-sided ≤ 140 °C). |
| `tests/golden/reliability.test.ts` | 3 | Ofgem 34-min sequence; staged restoration 63,000 customer-min; 3/5-min threshold edge. |
| `tests/property/physics.test.ts` | 6 | 210 generated networks: power balance, voltage monotonic GS→NOP, fault current non-increasing with Rf, ≤ cmax bolted, I_SLG ≤ I_3PH where |Z0|≥|Z1|, relay time monotonic, FPI indication pattern. |
| `tests/property/nightshift.test.ts` | 12 | Reference bot finishes 40/40 seeds × 3 difficulties with no star-removing event; daily conditions solvable; pre-fault networks in band. Slowest file (6.0 s). |
| `tests/unit/transfer.test.ts` | 8 | Transfer code round trip (plain/compressed), whitespace, error cases, summary. |
| `tests/unit/linalg-rng.test.ts` | 5 | LU 30×30 random to 1e-12; singular flag; RNG known-answer snapshot. |
| `tests/unit/dmath.test.ts` | 4 | exp/log/pow vs Math.* within 4e-16. |
| `tests/unit/hints.test.ts` | 4 | Tier-3 hints alone complete shifts; goal never reveals the fault before evidence. |
| `tests/unit/grading.test.ts` | 3 | Fault ordering; reference grading passes on 60 seeds; violations detected. |
| `tests/unit/replay.test.ts` | 3 | Replay links reproduce hash and CML. |
| `tests/unit/native.test.ts` | 1 | Version comparison. |
| **Total** | **84 in 14 files — all pass** | |

`tests/e2e/app.spec.ts`: 15 `test()` definitions, 16 test instances (the home test runs for `en` and `ar`). They cover home a11y (axe), the game screen and checklist, **cross-engine determinism (browser hash = Node hash)**, a full shift, keyboard, log translation, grading ★★★, lesson 1 (AR), hints → solution player → take over, lesson 1→2, published docs, 3D city lazy load, career (review, inspection, codex), settings transfer round trip. CI runs them on Chromium, Firefox and WebKit (`.github/workflows/ci.yml`). Locally only Chromium is configured (`playwright.config.ts`).

### 3.2 What is not validated

- **Transformer branch in power flow**: the golden PF case has no transformers; the transformer path (`powerflow.ts:77-84`) is exercised only by the property tests (power balance), not against a reference.
- SC: no IEC TR 60909-4 network case, no CT158 §3.5 (transformer zero sequence) — both listed as "not yet" in `docs/VALIDATION.md` §2.
- `grading.ts` rules are checked for self-consistency only (reference passes, violations detected), not against a published coordination study.
- UI/career modules (`Review`, `Inspect`, `sldCases`, `codex`, `store`, `Hub`) have no unit tests; e2e covers one path.
- `three/` has only the e2e smoke test.

### 3.3 Scripts and external tools

- No Python validation code in the repo. The only `.py` file is `scripts/merge_sources.py` (concatenates `research/sources/*.md` into `research/SOURCES.md`).
- **pandapower** was used during research in a scratch venv (pandapower 3.5.6, `research/04-power-flow.md:163`) to cross-check the 33-bus case (NR and bfsw) and to compute non-published variants (constant-Z/I loads, meshed 123.29 kW). `research/04-power-flow.md:168` recommends a dev-only `tools/validate/` Python script; it was never created.
- `scripts/check_sources.mjs` (CI): every source ID in `src/data/*.ts` exists in research; `S-Fx-nn` IDs match between `docs/design/FIDELITY.md` and `src/ui/notes.ts`; no excluded employer sources in `src/`.
- `scripts/build_docs.mjs`: renders FIDELITY, VALIDATION, DECISIONS, SOURCES, SYNTHESIS to `public/docs/*.html` (published with the game, D-022).

### 3.4 Doc drift

- `docs/VALIDATION.md` header says "61 tests" and "5 e2e"; `docs/STATUS.md` says "64 Vitest + 8 Playwright". Actual: 84 Vitest, 16 e2e instances. STATUS is dated 2026-11-13 although D-019…D-031 happened later.
- `docs/DECISIONS.md` has no D-025 entry, but `src/workshop/bigpicture.ts:1` and `src/career/Codex.tsx` cite D-025.

---

## 4. Player-facing features

### 4.1 Routes (`src/app.tsx:40-96`, hash routing)

| Route | Screen | Notes |
|---|---|---|
| `#/` | Home: hero with "Start lesson 1" / "Continue: lesson N" / "Daily", explainer link `../#video` (site) or the site page (app), **control-room Hub** (XP, 5 certifications, work-order inbox), cards for Daily, Grading, Free play | **What players see first** (NavBar visible). First button leads to lesson 1 for a new player (`Pages.tsx:23-35`). |
| `#/tutorial` | Lesson 1 "The lights went out" (guided, spotlight, Arabic voice) | seed `TUTORIAL.seed` |
| `#/training?t=0..2` | Lessons 2–4 (seeds 101, 202, 303) | `ui/session.ts:15-19` |
| `#/daily` | Daily challenge: UTC date seed, condition of the day (7 rotating), Friday = hard; one scored attempt | `session.ts:21-39` |
| `#/play?v=&s=&d=&t=&a=` | Free play / shared replay link (actions base64url JSON) | Notice when `v ≠ ENGINE_VERSION`; today's daily seed blocked until the daily is played |
| `#/grading?s=&r=` | Grading (relay chain T/F/I, TCC chart, reference via link `r`) | |
| `#/review?c=c1..c10` | SLD design review job | |
| `#/inspect?s=R1-1` | RMU inspection job (3D fly-to) | |
| `#/codex`, `#/workshop` | Codex (26 cards) + system journey | `/workshop` aliases the codex |
| `#/notes` | Model notes: 31 simplifications + parameter table with labels | English-only table headings |
| `#/glossary` | 15 bilingual terms (inline in `Pages.tsx:117-133`) | |
| `#/about` | About + links to published docs | |
| `#/settings` | Language, theme, digits, sound, voice, map default (3D/2D), 3D quality, **progress transfer code**, links | |

### 4.2 In-game features (Night Shift)

- Map: 3D night city (default when WebGL works, `three/` lazy chunk) or 2D mimic (`NetworkView.tsx`); toggle per game and default in settings.
- Device action cards: remote/crew switching (select-before-execute for remote outside lesson 1), dispatch crews, read FPIs (remote or local), secure, prove dead, earth, permit, repair, attend damage, stand clear, wait/advance.
- Pre-switching checklist (engine-verified), blocked actions explained, near-miss counting; stars removed only by real safety events (D-008a).
- Tiered hints (look → why → exact step → solution player), idle pulse after 25 s; using tier 3 caps stars at 2, demo caps at 1 (`session.ts:93-99`).
- Demo player from the reference bot, with "take over from here".
- Drawer tabs: crews, evidence, log (translated), SCADA alarms + RTU points.
- "Engineer view" shows bus voltage in kV (`Game.tsx:412`, hard-coded `× 13.8`).
- Results: CML (Ofgem and IEEE), stars vs par (reference bot CML, computed in the browser), relay record "measured vs actual", share text, replay link.

---

## 5. Persisted data

All through `store` in `src/i18n/i18n.ts:8-12` (try/catch wrappers around `localStorage`), except `Settings.tsx:72` (direct `removeItem('gs.q3d')`) and `transfer.ts` (any `KV`).

| Key | Format | Written by | Read by |
|---|---|---|---|
| `gs.lang` | `'ar'` \| `'en'` | `i18n.ts:24` | `i18n.ts:15` (fallback: browser language) |
| `gs.digits` | `'latn'` \| `'arab'` | `i18n.ts:25` | `i18n.ts:21` |
| `gs.theme` | `'dark'` \| `'light'` | `app.tsx:38` | `app.tsx:26` |
| `gs.mute` | `'1'` \| `'0'` | `audio/synth.ts:9` | `synth.ts:8` |
| `gs.voice` | `'1'` \| `'0'` (default on) | `synth.ts:60` | `synth.ts:59` |
| `gs.view` | `'3d'` \| `'2d'` | `Game.tsx:44,47`, `Settings.tsx:70` | `Game.tsx:45`, `Demo.tsx:116`, `Settings.tsx:48` |
| `gs.viewV3` | `'1'` (one-time migration flag, D-028) | `Game.tsx:44`, `Settings.tsx:70` | `Game.tsx:44` |
| `gs.q3d` | `'low'` \| `'high'` (absent = auto) | `Settings.tsx:72` | `ThreeView.tsx:28`, `Settings.tsx:49` |
| `gs.tutorial` | `'1'` | `Game.tsx:74`, `session.ts:123` | `Pages.tsx:22` |
| `gs.training.<0..2>` | stars `'0'..'3'` (overwritten, not max) | `session.ts:121` | `Pages.tsx:21`, `transfer.ts:148` |
| `gs.best.<easy\|normal\|hard>` | best Ofgem CML (number string) | `session.ts:117-119` | same (no UI reads it, as far as grep shows) |
| `gs.daily.<YYYY-MM-DD>` | JSON `{"cml":n,"stars":n}` — one key per day played, never pruned | `session.ts:120` | `session.ts:139` (`dailyResult`), `Pages.tsx` |
| `gs.grading.<seed>` | best score seconds (number string) | `Grading.tsx:34` | same line |
| `gs.career` | JSON `Profile {xp, codex[], done[], incidents[]}`; `done` ids: `lesson1..4`, `daily:<date>`, `sld:c<n>`, `inspect:<site>` | `career/store.ts:12` via `unlock/complete/addIncident/closeIncident` (callers: `session.ts:121-122`, `Game.tsx:74`, `Review.tsx:26-28`, `Inspect.tsx:48-49`) | `store.ts:8`, `Hub.tsx`, `transfer.ts:142` |

**Transfer code** (`src/career/transfer.ts`):
- Format: `TY1.z.<base64url(deflate-raw(json))>` or `TY1.p.<base64url(json)>`, `json = {"v":1,"keys":{…all gs.* keys…}}` (`:1-9`, `:54`, `:94-100`). Max 2,000,000 chars; whitespace stripped on paste.
- `applyImport` deletes every existing `gs.*` key and writes the imported set (`:97-101`), then the UI reloads at `#/`. Settings (language, theme, view) travel with progress.
- Validation: prefix, mode, base64url charset, UTF-8, `v === 1`, every key starts with `gs.`, every value is a string. Values themselves are not schema-checked (a malformed `gs.career` falls back to a new profile at load, `store.ts:8`).

**Migration implications**: there is no per-key schema version; `gs.career` has no `v` field; `gs.daily.*` grows by one key per day; `Profile.done` uses string conventions that certifications parse (`store.ts:27-33`). A platform progress model should wrap these (read old keys, write new ones under a versioned root), and must keep importing `TY1.` codes (`v:1`).

---

## 6. Internationalisation

- `src/i18n/en.ts` and `src/i18n/ar.ts`: flat objects, **665 keys each, identical key sets** (checked programmatically: none missing either way). Prefix groups: `rtu_` 50, `demo_` 26, `tr_` 25, `log_` 24, `blk_` 21, `ws_` 15, `sc_` 14, `ins_` 14, `rv_` 12, `tut_` 10, `st_` 10, … and 347 keys without a prefix.
- `t(key, params)` (`i18n.ts:35-41`): falls back to English, then to the key; `{param}` substitution; numbers formatted by `fmt()` with `Intl.NumberFormat('ar-SA-u-nu-latn|arab')`; optional Arabic-Indic digits for template digits only. `dir` set on `<html>` (`applyDocLang`). Latin digits by default.
- **Bilingual content outside the dictionaries** (inline `{ar, en}` or `lang === 'ar' ? … : …`): `career/codex.ts` (26 cards), `career/sldCases.ts` (10 cases + defects), `ui/notes.ts` (31 notes), `workshop/bigpicture.ts`, `world/rtu.ts` notes, `ui/Pages.tsx` (glossary 15 entries; About and glossary disclaimer text), `native.ts` update banner. The Model notes parameter table is English only (`Pages.tsx:104-110`).
- **Glossary**: one, `GLOSSARY` in `ui/Pages.tsx:117-133`, 15 terms `{en, ar, def_en, def_ar}`; the page states the Arabic terms were not checked against the KSGAAL / Ministry of Energy dictionary. Three dictionary keys `term_fpi`, `term_isolate`, `term_nop` exist separately. There is no single term registry shared by UI, codex and glossary.
- **Technical terms in Arabic**: written inline in Arabic strings, with English abbreviations (FPI, NOP, RMU, 3I₀) kept Latin inside RTL text; numbers and IDs wrapped in `<bdi dir="ltr">` in places. No mechanism to show "Arabic term (English term)" consistently.

---

## 7. Build, release and test runtime

### 7.1 Vite build (`npx vite build`, 6.3 s; scratch output folder)

| Chunk | Size | gzip |
|---|---|---|
| `index-*.js` (app + engine + UI + i18n) | 334.04 kB | 119.18 kB |
| `city-*.js` (three.js + `src/three/*`, lazy) | 716.71 kB | 212.82 kB |
| `web-*.js` ×2 (Capacitor web stubs) | 0.12 + 0.76 kB | — |
| `index-*.css` | 96.32 kB | 25.73 kB |
| Fonts: 32 woff2 (≈ 592 KB) + 32 woff (≈ 656 KB) | ≈ 1.25 MB | — |

Whole `dist`: ≈ 4.8 MB (assets 2.4 MB, `assets3d` CC0 textures 1.7 MB, `voice` 472 KB, `docs` 328 KB). Vite warns about the > 500 kB city chunk (it is already lazy). Shipping both woff and woff2 for every face is probably unnecessary for the supported browsers (inference; not measured on devices).

### 7.2 Quality gates run here

| Command | Result | Time |
|---|---|---|
| `npx vitest run` | 84/84 pass, 14 files | 7.6 s (13 s wall incl. startup) |
| `npx tsc --noEmit` | clean | 5.5 s |
| `npx eslint src tests` | clean | — |
| `npx playwright test` | **not run** (time; local config is Chromium-only). CI runs 16 × 3 browsers; VALIDATION cites CI run 43453723047 "15 passed" (before later tests were added). | — |

### 7.3 Release paths

- **Web**: `scripts/deploy-site.sh <checkout of ahmadnayfeh.com>` (76 lines): refuses wrong origin / non-main / dirty tree; runs `build_docs.mjs` + `vite build` (**no tests, no typecheck**); refuses if the build contains old addresses; replaces only `public/apps/grid-shift/app/`; optionally builds the APK and writes `tayyar.apk` + `latest.json` (versionCode = major·10000 + minor·100 + patch, size, sha256); commits and pushes to the site's `main`.
- **Android**: `scripts/build-apk.sh` (19 lines): needs `ANDROID_HOME` (platform/build-tools 35), JDK 21, `TAYYAR_KEYSTORE_PROPS`; builds `dist` if missing (**note: reuses a stale `dist/` if one exists**), `cap sync android`, `gradlew assembleRelease`, `apksigner verify`. App id `com.ahmadnayfeh.tayyar`, minSdk 26, target 35 (`android/variables.gradle`), version from `package.json` (`1.0.0`). Not verified on a real device (D-031).
- **CI** (`.github/workflows/ci.yml`): typecheck, lint, `check_sources.mjs`, vitest, vite build, Playwright on 3 engines. `pages.yml` only deploys a forwarding page.
- Package name is still `grid-shift`; URLs `/apps/grid-shift/` and keys `gs.*` were deliberately kept (D-031).

---

## 8. What works well / what is fragile

### 8.1 Works well

- Engine purity and determinism: own transcendental functions, seeded named RNG streams, state hash checked across V8/SpiderMonkey/JavaScriptCore in CI.
- Traceability: every parameter labelled V/D/A with source IDs, shown in-game; simplification IDs enforced both ways by CI.
- Golden tests against published numbers for PF, SC (all 4 fault types), curves, thermal, reliability.
- Sequence-network SC with NER and cable capacitance — already enough for an MV-earthing / earth-fault lab.
- Offline-capable by construction (no server calls except the optional APK update check; fonts bundled).
- Clean typecheck and lint; small files in the engine.

### 8.2 Fragile / hotspots

| Area | Evidence | Risk |
|---|---|---|
| `sim.ts` 816 lines, mixed physics + rules + bookkeeping | private state for relays, FPIs, crews, outages, evidence; protection via `scenario.rings` (`:294`, `:372`) | hard to reuse; any change shifts replay hashes |
| Hard-coded cable constants in sim | `CABLE_3x300AL` at `:157`, `:327`, `:343` | wrong results the moment a network has another cable type (labs will) |
| `Game.tsx` 553 lines, `hints.ts` 339, `three/city.ts` 471, `styles.css` 956 | single large components | UI redesign cost |
| SC without transformers | `shortcircuit.ts:131`; grading fakes the transformer as a cable (`grading.ts:63`) | LV faults and transformer labs need a real transformer branch |
| `ENGINE_VERSION` contract | `session.ts:11, 22`; replay URLs; daily seed | engine refactor silently changes old links unless versioned builds exist |
| Grading completion missing | no `complete('grading', …)`; `Hub.tsx:33`; `store.ts:32` | protection job never clears; XP not awarded |
| Training stars overwritten, not maxed | `session.ts:121` | replaying a lesson badly lowers stored stars (likely unintended; inference) |
| `gs.daily.*` unbounded | one key per day | slow growth of storage and transfer codes |
| `GameSession.par()` and `parOverload()` each run the bot | `session.ts:79-91` | two full bot runs per finished game (fine now, measurable on slow phones) |
| `Hub` generates a scenario on every render | `Hub.tsx:30` | minor cost on home screen |
| `topology.ts` ignores `excludeEarthed` | `:15`, `:71` | earth switches have no electrical effect (by design today, surprising for an engineering lab) |
| No deterministic `atan2/sin/cos` | `math/complex.ts:23` dangling comment | phasor labs |
| Doc drift | STATUS/VALIDATION counts; missing D-025 | onboarding confusion |
| Deploy without tests | `deploy-site.sh:34` | a local publish can ship an untested build |

### 8.3 Known open items from docs

- STATUS "Not done": engine depth (3-position switches, tee-off CB relay and transformer faults, SF6 states, ATS automaton), re-recording the explainer video, pedestrians.
- NEEDS-AHMAD §7–8: make the repo private, phone playtest, choose next feature (transformer faults / ATS / SF6 / more SLD cases / city detail), keep the Android signing key safe (lost key = users must uninstall).
- ROADMAP: home district persistence, evolving/second faults, stronger bot, versioned builds `/v/<n>/`, PWA offline (service worker), fuses and tee-off faults (needs sourced fuse curves), earth-fault grading, Heatwave (thermal engine ready), Planning mode, case files.
- FIDELITY F9 not modelled: unbalance and LV networks, CT saturation, transients, ferroresonance, arc flash, generator dynamics.
- Unverified Saudi assumptions: MV earthing practice (default NER 1000 A), FPI settings, crew times, cold-load pickup, fault-type mix.

---

## 9. Recommendations for the redesign

### 9.1 Preserve exactly

1. **Persisted keys and transfer codes**: keep reading every `gs.*` key in §5 and accepting `TY1.p.`/`TY1.z.` `v:1` codes. Add a versioned progress root (e.g. `gs.progress` with `v`) and a one-time migration that reads the old keys; keep writing the old keys until the old app versions are gone, or make the transfer code `v:2` with a `v:1` reader.
2. **Determinism contract**: dmath, Rng streams, `hash()`, cross-engine e2e. Any engine change must bump `ENGINE_VERSION` and decide what happens to old replay links and the current day's daily seed (seed string contains `v${ENGINE_VERSION}`, so a bump also changes every daily).
3. **Validation suite** (§3.1) as the regression net for the shared engine; parameter labels and `check_sources.mjs`.
4. **Relative base `./`, hash routes, `../#video` link**, Android app id and signing key, `latest.json` convention.

### 9.2 Shared engine as-is (move into an `engine/core` package with no game imports)

- `math/*`, `model.ts`, `topology.ts`, `powerflow.ts`, `shortcircuit.ts`, `protection.ts`, `thermal.ts`, `rng.ts`. Their only external import today is `grading.ts`/`sim.ts` → `data/params`; the core files themselves import nothing from the game (verified by reading the imports).

### 9.3 Extend / refactor

1. **Split `sim.ts`** into (a) a generic "network state + events" layer (switching → topology → PF/SC → relay travel → trips) driven by network data (relay → CB → measured branch stored in the model, not found through `scenario.rings`), and (b) Night Shift rules (crews, permits, evidence, CML, stars). Read cable ratings from `net.cableTypes`.
2. **Transformer in SC** (positive sequence always; zero sequence by vector group: Dyn passes on the LV side only), KT correction, LV faults. Then replace the `TX` fake cable in `grading.ts`.
3. **PF outputs**: per-bus P/Q, branch P/Q, source P/Q, angles; add shunt elements (capacitor/reactor), constant-Z/I loads (ZIP), optional transformer magnetising branch and taps. Keep the current method; it is validated.
4. **New core modules** for labs: `perunit` (bases and conversions), `phasor` (polar, deterministic `atan2/sin/cos` or an explicit "display-only, non-deterministic" rule), `transformer` (OC/SC tests, regulation, efficiency), `cable` (VD formula, adiabatic check function, derating hooks — needs sourced tables), `iec60909` extras (Ib, Ith, κ methods), `earthing` (LV TN/TT/IT loop impedance, touch voltage, disconnection time — needs IEC 60364-4-41 sources), `motor` (start current, voltage dip through the PF with a constant-Z starting load).
5. **Grading**: generic N-relay chain, earth-fault elements, IEEE reset; fuses only with sourced curves.
6. **"Why?" links**: the engine already returns everything needed to pre-fill a lab for the SC/protection case (fault location, type, `z1/z0`, `ikA`, `earthCurrentA`, relay settings, `RelayRecord` currents). Define a serialisable "lab input" (network subset + case) carried in the hash (`#/lab/sc?…`), not shared mutable state.
7. **Progress model**: one profile with namespaced activity ids (`game:lesson1`, `lab:sc:01`, …), XP and certs computed from it; fix the missing `complete('grading')`; keep best-of for stars.
8. **i18n**: one term registry (id → ar, en, abbreviation, definition, source) used by glossary, codex, labs and UI; move inline `{ar,en}` content to typed content files; translate the Model notes table.
9. **Release**: make `deploy-site.sh` run `npm test` and `tsc` first; make `build-apk.sh` always rebuild `dist`; implement versioned builds (`/v/<n>/`) before the first physics change; consider a service worker for web offline (ROADMAP 6).
10. **Validation additions** before labs ship: a transformer PF golden case (e.g. pandapower or a textbook example), an IEC TR 60909-4 or textbook network SC with transformers, a dev-only `tools/validate/` pandapower script as research/04 recommended (outputs committed as numbers only, D-005).

### 9.4 Risks of moving the game onto a shared engine

| Risk | Why | Mitigation |
|---|---|---|
| Replay links and daily results change | numeric changes alter hashes/CML (`session.ts:11,22`) | bump `ENGINE_VERSION`, versioned builds, keep a frozen v1 engine copy for old links |
| Labs need features that change game physics (e.g. transformer in SC, magnetising branch, ZIP loads) | today's game numbers depend on omitting them | feature flags in the core; game passes the v1 options explicitly; golden + gate tests must stay green |
| Bundle growth on phones | main chunk already 119 KB gzip; 3D 213 KB gzip | lazy-load each lab; keep core small; drop duplicate woff fonts |
| Hidden coupling in `sim.ts` (rings, constants) | §8.2 | refactor behind the existing tests (nightshift gates, replay, hints, e2e determinism) before adding lab features |
| Progress loss on migration | no schema versions; transfer imports overwrite all keys | migration tests with real exported codes; keep `v:1` reader |
| Determinism of new math (trig) | `Math.sin/atan2` are implementation-approximated | either deterministic implementations or keep trig out of hashed state |
| Unsourced lab parameters (derating tables, touch-voltage limits, motor data) | D-004/D-004a require public sources and labels | research step per lab with source IDs before code |
