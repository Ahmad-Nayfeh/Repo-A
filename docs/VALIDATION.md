# VALIDATION — engine results vs published references

_Generated from test output on 2026-11-13 (engine version 1). Re-run with `npx vitest run` (61 tests) and `npx playwright test` (5 e2e). Every row is a passing automated test unless marked otherwise._

Label key: **published** = value printed in the source; **our-3-solver** = agreement of three independent solvers (ours, numpy, pandapower) on the same data (research/04 PF-C1).

## 1. Power flow (`tests/golden/powerflow-33bus.test.ts`)

| Case | Source | Reference | Engine | Tolerance | Result |
|---|---|---|---|---|---|
| Baran & Wu 33-bus, total losses | MATPOWER `case33bw` data (fetched at test time, D-005); literature 202.67–202.68 kW [S]; our-3-solver 202.677 kW [D] | 202.677 kW | 202.6771 kW | ±0.1 % | pass |
| same, minimum voltage | as above | 0.913090 pu @ bus 18 | 0.913090 pu @ B18 | ±1e-4 pu, same bus | pass |
| same, power balance | property | P_source = ΣP_load + losses | |error| < 1e-9 MW | 1e-9 | pass |

Note: the 1989 paper itself was not read; its printed solution is reported to be inconsistent with its data [PF-10]. The golden value belongs to the MATPOWER data variant.

## 2. Short circuit (`tests/golden/shortcircuit.test.ts`)

| Case | Source | Published | Engine | Tolerance | Result |
|---|---|---|---|---|---|
| GT-3 3-phase, Glover/Sarma/Overbye 5e Ex 9.2 | [SC-04] | 7.558 pu | 7.5578 pu | ±0.05 % | pass |
| GT-3 SLG Ex 9.3, Ia | [SC-04] | 5.8928 pu (24.65 kA) | 5.8928 pu | ±0.05 % | pass |
| GT-3 SLG healthy-phase voltages | [SC-04] | 1.179 pu | 1.179 pu | ±0.1 % | pass |
| GT-3 LL Ex 9.4, Ib | [SC-04] | 6.391 pu (26.74 kA) | 6.3913 pu | ±0.05 % | pass |
| GT-3 DLG Ex 9.5, Ib / In | [SC-04] | 6.8983 / 5.0202 pu | 6.8983 / 5.0204 pu | ±0.05 % | pass |
| GT-5 Schneider CT18 §4.1 (36 kV): 3PH / SLG / LL / DLG | [SC-02] | 17 / 18 / 15 / 17.6 kA (rounded) | 17.04 / 18.18 / 15.06 / 17.62 kA | ±1.5 % | pass |
| GT-1 Schneider CT158 §2.4 (20 kV, 500 MVA + 2 km line), I''k | [SC-01] | 6,415 A (published; 6,378 A recomputed without rounding) | 6,373 A | ±1 % of published | pass (0.65 %) |
| GT-1 peak current ip | [SC-01] | 10,887 A | 10,861 A | ±1 % | pass |
| GT-4 Schneider CT18 §4.3: SLG with 100 Ω NER + 1 µF network capacitance (5.5 kV) | [SC-02] | 31.75 + j2.99 A (|I| 31.89 A) | 31.895 A | ±1 % | pass |
| GT-4 healthy phases rise to line voltage | [SC-02] | 5,500 V | 5,500 V | ±1 % | pass |
| GT-R2-A Dyn 33/11 kV, 10 %, solid SLG | blog example [S2-07] (low authority, recomputed) | 10,497 A | 10,497.3 A | ±0.5 % | pass |
| GT-R2-A same with 15.9 Ω NER | [S2-07] | 399.1 A | 399.1 A | ±0.5 % | pass |

Not yet a golden test: CT158 §3.5 (30 kV network with transformer zero-sequence topology), IEC TR 60909-4 network (needs generators and 3-winding transformers — out of v1 scope).

## 3. Protection (`tests/golden/protection.test.ts`)

| Case | Source | Reference | Engine | Tolerance | Result |
|---|---|---|---|---|---|
| IEC SI/VI/EI/LTI and IEEE MI/VI/EI at M = 1.5, 2, 5, 10, 20 (35 points) | constants verified in 4 docs [PR-01,02,05,07]; table values derived [D] | e.g. SI 10.029 s @ 2×, 2.971 s @ 10× | 10.029 s, 2.971 s | max(0.1 %, ±0.0005 s table rounding) | pass |
| ABB DA Handbook IDMT grading: NI relay at 4.0×, TMS 0.201 | [PR-07] | 1.00 s | 1.0009 s | ±0.5 % | pass |
| ABB: relay-2 TMS 0.172 at 2.4× gives ≥ 1.36 s (1.0 s + 0.36 s margin) | [PR-07] | ≥ 1.355 s | pass | — | pass |
| Chakrabarti Ex 3.7.1 / 3.7.2 / 3.7.4 (graph-read) | [PR-24] | 1.575 / 0.945 / 0.56 s | 1.648 / 0.989 / 0.594 s | ±6 % (book reads a printed curve) | pass |
| Travel integral: constant current operates at t(M); half-travel leaves t/2 | property | — | exact to 1e-12 | — | pass |

## 3b. Transformer thermal (`tests/golden/thermal.test.ts`) — engine ready for the Heatwave mode

| Case | Source | Published | Engine | Tolerance | Result |
|---|---|---|---|---|---|
| IEC 60076-7:2005 Annex C, 41-step difference equations, hot-spot every step | [TH-02] | 90.5 … 176.1 (peak) … 99.3 °C | worst error 0.050 K | ±0.15 K | pass |
| Annex C cumulative loss of life (thermally upgraded paper) | [TH-02] | 8,851 min (6.15 days) | 8,851 min | ±1 % | pass |
| Annex E OF unit, 30-min overload 0.8 → 1.4 (exponential method) | [TH-02] | θo 76.7 °C, θh 114.2 °C | 76.68 / 114.22 °C | ±0.1 K | pass |
| Annex E after the overload and daily loss of life | [TH-02] | θh 92.9 °C one minute later; 0.14 day | not reproduced by design: 0.150 day | — | **documented difference**: the 2005 decreasing-step formula (eq. 8) applies the new gradient instantly; our model keeps Annex C winding dynamics |
| Ageing points: V(110 °C, Kraft) = 4, V(98 °C) = 1, TUP V(110 °C) = 1 | [TH-02] | 4 / 1 / 1 | exact | 1e-10 | pass |
| SEC 51-SDMS-04 emergency table (one-sided): from 75 % load, 133 % for 240/155 min and 150 % for 98/65 min at 30/40 °C keep θh ≤ 140 °C | [T12-d] | requirement | θh 116.4–120.8 °C for 500/1000/1500 kVA with SEC parameters (Δθor 45 K, Δθhr 18 K [D]) | ≤ 140 °C | pass |

## 4. Reliability metrics (`tests/golden/reliability.test.ts`)

| Case | Source | Reference | Engine | Result |
|---|---|---|---|---|
| Ofgem interruption sequence: 2 off, 2 on, 30 off ⇒ 34 min | [OP-02 §2.27] | 34 | 34 | pass |
| Staged night restoration 300×40 + 200×75 + 100×360 | constructed; formulas [OP-01,03] | 63,000 customer-min, CAIDI 105 | 63,000, 105 | pass |
| Threshold edge: 4-min interruption | [OP-01] vs [OP-03] | Ofgem 1,200; IEEE 0 | 1,200; 0 | pass |

The CML/CI rule moved unchanged from `sim.ts` into `src/engine/reliability.ts` (`customerMinutes`, D-057); these goldens, the baseline and the replay tests still pass, and `validation/check_rel.py` restates them (§7b).

## 5. Deterministic math and RNG (`tests/unit`)

| Check | Result |
|---|---|
| dmath.exp vs Math.exp on [−700, 700] (40,002 points) | max relative error < 4e-16 |
| dmath.log on 80,000 points incl. subnormal-range and near 1 | max error < 4e-16 |
| dmath.pow at relay/thermal exponents (0.02, 0.8, 1.6, 1, 2) | < 1e-15 relative |
| Complex LU on a random 30×30 system | solution error < 1e-12 |
| sfc32 RNG | reproducible; known-answer snapshot; uniformity |

## 6. Gates on generated scenarios (`tests/property/nightshift.test.ts`)

| Gate | Result |
|---|---|
| Reference bot finishes 40/40 seeds per difficulty (easy, normal, hard) with no star-removing event | pass (120/120) |
| Replay determinism: same seed + recorded actions ⇒ identical state hash | pass |
| Pre-fault networks (60 seeds): power flow converges; every MV bus within the 13.1–14.5 kV service band [KSA-02/04]; cable loading within difficulty target (+5 % generator tolerance) | pass |

## 6b. Physics properties (`tests/property/physics.test.ts`, added after release review P-03)

| Property | Cases | Result |
|---|---|---|
| Power balance: P_source = ΣP_load + losses (1e-5 MW) | 210 generated networks, random load levels | pass |
| Voltage non-increasing from each grid station to the NOP | 210 networks | pass |
| Fault current non-increasing with fault resistance (SLG, 3PH) | 210 random cable positions × 5 Rf | pass |
| Every fault current ≤ c_max bolted value of the same type; I_SLG ≤ I_3PH where |Z0| ≥ |Z1|; below 21 kA rating | 210 × 4 fault types | pass |
| Relay operate time non-increasing with current, all 7 curves | sweep 1.01×–40× | pass |
| **FPI indication logic**: only indicators on the source→fault path flag; none flag off-path (incl. cable charging); earth-only types dark on symmetrical faults | 30 generated faults | pass |

## 6c. Grading mode (`tests/unit/grading.test.ts`, e2e)

| Check | Result |
|---|---|
| Fault currents ordered LV < cable < busbar, min < max; busbar 3PH = S″k/(√3·Un) exactly | pass (30 seeds) |
| Reference grading exists and passes all rules (load, inrush 12×In 100 ms, CTI 0.3 s at all fault cases, primary ≤ 2 s) | pass (60 seeds) |
| Rules detect violations (zero margin, pickup below overload, high-set below inrush) | pass |
| e2e: reference settings loaded by link show "All rules pass" and ★★★ | pass |

## 7. Browser (`tests/e2e/app.spec.ts`, Playwright)

| Check | Local (Chromium) | CI (Chromium, Firefox, WebKit) — all 15 passed in run 43453723047 |
|---|---|---|
| Home EN/AR renders, correct `dir`, no console errors, axe: 0 serious/critical | pass | runs on every push |
| Game screen: relay record visible, axe 0 critical, checklist dialog on re-close of the tripped breaker | pass | " |
| **Cross-engine determinism**: bot-run state hash in the browser equals Node's (easy/normal/hard) | pass (V8) | **pass on Chromium 153, Firefox 155 (SpiderMonkey), WebKit 26.6 (JavaScriptCore)** — CI run 43453723047: "15 passed" (5 tests × 3 engines) |
| Full shift to the shift report with stars and share text | pass | " |

## 7b. Independent Python cross-check (`validation/`, platform round, 2026-12-04)

Run `bash validation/run_all.sh` (numpy 2.4.6, pandapower 3.5.6). The script bundles the TypeScript engine, evaluates it on a fixed case list (`validation/dump_engine.ts`) and compares with references written from the formulas, not from the TypeScript. It is gate 6 of `scripts/gates.mjs`; `deploy-site.sh` refuses to publish if it fails.

| Area | Script | Named cases | Comparisons | Failed | References |
|---|---|---|---|---|---|
| Short circuit (MV 3PH/SLG/LL/DLG with NER, C0 on/off, cable midpoint, LV terminals with KT at c 1.05/1.10, min case, Dyn11 MV-side currents, closed ring, Ith 60 Hz) | `check_sc.py` | 40 | 265 | 0 | pandapower `calc_sc`; own numpy harness (with C0, Dyn11 shifts) |
| Per-unit (bases, change of base, feeder and transformer z, one-line chains) | `check_pu.py` | 35 | 150 | 0 | numpy restatement; research/20 E5.1 printed values |
| Three-phase (Y/Δ, ±30°, neutral, sequence components, unbalance incl. ACB, S and p(t), Δ↔Y) | `check_3ph.py` | 16 | 416 | 0 | numpy restatement; research/20 E3.1–E3.3 printed values |
| AC power and power factor (series R–L–C, RMS of a sampled wave, S = V·I*, PF and its word, p(t) split, Qc = P(tanφ1 − tanφ2), C star/delta, currents, bank sweep 0–1000 kvar into leading, cable I²R vs PF, bank voltage rating, true PF, resonance order) | `check_power.py` | 22 | 340 | 0 | numpy/cmath restatement; independent phasor check (bank capacitance in parallel with the load impedance gives the target PF to 1e-12); research/20 E1.2, E1.3, E2.1–E2.4 printed values |
| Distribution transformer (rated currents and LV fault level for 500/1000/1500 kVA, regulation first-order and exact at lagging, unity and leading PF, U2 with U1 held, the five SEC off-load taps, losses and efficiency with the maximum-efficiency point, Dyn11/Dyn1 phase shift and MV line currents for an LV single-phase load with zero MV 3I0, parallel units with a tap difference: circulating current and load sharing, IEC 60076-8 eq. 59 sharing) | `check_tx.py` | 31 | 224 | 0 | numpy restatement of the formulas; pandapower 2-winding transformer (taps on HV, shift_degree, parallel units with init "flat"); IEC 60076-8 clause 6 printed examples (p 0.01, z 0.1 → 1/20; 10 MVA 10 % ‖ 20 MVA 12 % at 27 MVA → 1.01 / 0.84) |
| Reliability and FLISR (Ofgem CML/CI with merging, IEEE 1366 SAIDI/SAIFI/CAIDI/MAIFI with the 5-min split and the exact-5.0 boundary, ENS; FLISR plans on the open ring for every cable at peak and night, manual and automatic: tripping device, flagged FPIs, isolating switches, upstream/downstream/left-off RMUs, shed switch, other-feeder current, minutes off per RMU; mid-feeder breaker; the lab's six-event year in every mode; research/07 GT-1/2/3/5 and docs/labs/rel.md printed values) | `check_rel.py` | 61 | 1033 | 0 | plain-Python restatement on the physical ring (graph search over switch states); research/07 and rel.md printed values |
| Transformer loading, IEC 60076-7:2005 (Table 2 ageing printed values for Kraft and upgraded paper; Annex C 41 steps at ±0.15 K and loss of life 8851 min; Annex E 76.7/114.2 °C; the SEC 500 kVA steady state on a load × air × kiosk grid; the C9 ageing ratio; SEC 51-SDMS-04 emergency table for 500/1000/1500 kVA at 30/40 °C, one-sided; loss of life over mixed days; Riyadh July air profile; summer load shape; EV fleets on arrival and managed, with wrap past midnight; apparent power with EVs at PF 1; six whole days with EVs, heatwave and overload) | `check_load.py` (with `dump_load.ts`) | 37 | 593 | 0 | own Python IEC 60076-7 implementation (steady state, ageing, exact exponential update); days also checked by forward differences at 0.1 min; IEC printed examples |
| MV cable sizing (SCC catalogue tables typed again from the PDF and compared value by value; Iz for the lab cases, two touching circuits, the game's 40 °C value (rounds to 278 A; DPS route 285 A), six cables at 0.15 m on the small-section soil row and the design laying for every section; voltage drop approximate and full phasor for C5, E2, research/20 E6.1 and E6.2, unity PF; IEC 60949 k for Al and Cu; SCC p. 82 0.0937 kA/mm² for 1 s; clearing times of the game relay at 11.37 and 20 kA (M capped at 20); minimum section and withstand; screen 7.0 kA scaled; the screen check with the earth-fault current at the relay's time (earth element, 0.422 s at 1 kA); the C10 sizing table and its pick 240 mm²) | `check_cable.py` (with `dump_cable.ts`) | 30 | 108 | 0 | numpy/cmath restatement; IEC 60255 SI formula; SCC catalogue and research/20 printed values |
| Rooftop PV on LV feeders (the 500 kVA unit's Z_T from uk/Pk; exact constant-power sweeps for C2, C3, C11, E1, E2, screen 1 and a grid of load/export cases, end and busbar voltage, current, losses; hosting by voltage (PF 1 and 0.95 absorbing, 400 V and 410.26 V busbar) and by the 310 A rating; the crossing length; approximate rise, drop and hosting with the wrong-answer values W-02…W-08; the duck curve for 0/150/300/400 kWp in March, June and December (minimum, peak, ramp, reverse-flow hours, W-12…W-14); C12 and W-17…W-19; ratios 1/0.95 and 1/0.95²; C14 R/X; SEC v3.2 Q(V) points and the Q(V) and IEEE 1547 Cat B equilibria; frozen PVGIS profiles and totals; the seeded Q1/Q2/Q4 instance spaces regenerated here (V-25)) | `check_pv.py` (with `dump_pv.ts`) | 60 | 493 | 0 | numpy/cmath restatement (fixed-point sweep, own hosting scan and bisection, own Q(V) bisection); pandapower `runpp` (ext_grid on 13.8 kV, `trafo` vk 5 % vkr 0.94 %, `line` from parameters) to 1e-4; docs/labs/pv.md §11 printed values |
| Earthing and earth potential rise (the SLG loop with the substation electrode as fault impedance s·R_E for 0/2/5 km × NER/solid × R_E 1/5/25 Ω × s 1/0.5 against `check_sc.py`'s numpy harness, EPR < E in every case (review EARTH-I1); the `sc` engine's bolted SLG currents NER/solid at 2 km and the busbar, the 3PH current for W-04, the earth element's IEC SI time and the clearing time; C2/C3 EPR with W-02…W-05; r₀; V(r) at eight distances; C5 with W-07, W-08; touch and steps (C6, W-11); the W-06 linear profile; touch share at ρ 30/300; Dwight with the radius for 2.4/4.8 m and ρ 30…1000, W-12, W-13; SEC Table 1 exact and the crowding ratios; E1–E3; a 135-point grid of every engine function; the seeded Q1–Q3 instance spaces regenerated here (V-17); the reserved IEEE 80 values (V-18) computed and checked absent from the lab's sources) | `check_earth.py` (with `dump_earth.ts`) | 193 | 3960 | 0 | `check_sc.py` numpy sequence-network harness (to 1e-7); numpy/math restatement; IEC 60255 SI formula; SDCS-03 Part III Table 1 typed again; docs/labs/earth.md §11 printed values |

One documented difference (shown as KNOWN, not a failure): **D-1**, minimum-case earth faults. The frozen game path heats only R1; pandapower also heats R0 as IEC 60909-0 §7.1.2 asks. The labs' path heats R0 when θe is given (D-040), and the harness row with heated R0 equals pandapower.

## 7c. Lab numbers (`tests/unit/*-lab.test.ts`)

Every number a lab shows is computed by the engine at run time; the lab specs (docs/labs/*.md) list the expected values and the unit tests pin them:
- IDMT (`idmt-lab.test.ts`): E1–E4, C1–C7 keys and wrong-answer values, the grading steps, gG gates.
- Short circuit (`sc-lab.test.ts`): I″k3 vs distance (game and max case), the 8 kA distance (3.877 / 4.71 km), SLG with the NER (1008 → 619 A), solid earthing (5.00 kA), the per-unit chain (33.14 / 22.47 kA), IEC max case (35.87 / 36.95 kA, κ 1.603, ip 81.3 kA), the Dyn11 MV side (1039.6 A; 618 / 618 / 0 A), κ and ip at the busbar and 2 km, LL and DLG, seeded-item sanity, bidi runs.
- Three-phase (`3ph-lab.test.ts`, `threephase.test.ts`): E3.1–E3.3, constant balanced p(t), Q2 55.4 kW, seeded-item sanity, deterministic trig vs Math within 4e-15.
- Power (`power-lab.test.ts`, `power.test.ts`): research/20 E1.2/E1.3 (10.779 A lagging, 18.244 A leading), E2.1–E2.4 (2766.2 var, 106.43 kvar, 247.40 kvar, true PF 0.8821), C1–C13 keys and wrong-answer values (W-01…W-20), 800 kvar → 0.952 leading, worked examples (505.58 / 207.46 kvar), the 440 V bank at 400 V (247.93 kvar), seeded-item sanity, every MCQ wrong option has feedback.
- Transformer (`tx-lab.test.ts`, `transformer.test.ts`): SEC presets and source status, C2 1443.4 A, C3 24.06 kA, C5 3.990 % (first order 3.890 % named as the approximation), C8 3.35 kW, C9 349.6 kVA, C11 389.74 V on tap 5 at 13.11 kV, C14 33.47 A / 0 A on the MV lines, C16 308.4 A circulating (IEC 300.7 A accepted with a note), C17 12.03 kA for Dyn11 ‖ Dyn1, C18 450.08 kVA (IEC 450), worked examples E1 3.0646 % and E2 3.2748 %, in-grid 3.18 % / 6.86 kW, wrong-answer values W-01…W-33, seeded Q1–Q3 sanity, every MCQ wrong option has feedback.
- Reliability (`rel-lab.test.ts`): GT-1/2/3, exactly 5.0 min momentary, ENS 1219.02 kWh; plans (FPIs, isolation, capacity shed A3.L at 305 A → 245 A, mirrored feeder B, mid breaker); screen 1 manual 60/77 min and C2 21240, remote 9/13, FLISR 0.625/0.875 (all momentary); the year SAIDI 143.93, SAIFI 2.733 → 1.733 with the breaker, FLISR SAIFI 0.40 and CAIDI 300; ring view per FLISR stage; E1/E2/C11; MCQ keys with feedback for every wrong option; seeded Q1/Q3 with wrong values ≥ 5 % from the key; switch names and SEC source status (no absolute SEC index shown).
- Loading (`load-lab.test.ts`): SEC basis on IEC Table 5 ONAN (θh 98 °C at K 1 and 35 °C by construction), R 6.267, kiosk +7.5 K; C2 106.4 °C (wrong 98, 88.4, 141.4, 121.4); C4 V(107) 2.828 (wrong 2.5, 1.5, 0.734, 1.866); C5 19 h (averaged 14.27); the July day at peak 0.9 in a kiosk 98.90 °C at 16:43, loss of life 0.348 day; heatwave ×1.782; C8 496.9 kVA; C9 ×7.11; C10 106.44 °C on arrival (20:11) vs 99.03 °C managed vs 98.90 °C; EV energy conserved (10 kWh per car); periodic day; E1 86.02 °C, V 0.251; MCQ keys with feedback for every wrong option; seeded Q1–Q4 never repeat the Try items. The thermal engine is used unchanged (§3b goldens and the game baseline unchanged).
- Cable (`cable-lab.test.ts`): tables as printed and the chips' status (278 A D, screen and relay A); C2 293.15 A (wrong 384, 288.0, 314.9, 364.8, 300); C3 234.5 A; 40 °C 277.7 A → game 278 vs DPS 285; C5 2.521 % (wrong 1.456, 1.664, 4.367, 2.545), full phasor slightly higher; C6 1.5 % at 2.38 km; k 94.48 / 143.1; 0.2867 s at 11.37 kA; C8 64.43 mm² (wrong 34.50, 120.3, 42.55); E1 255.24 A, E2 1.1851 %, E3 112.26 mm²; C10 188.3 A and pick 240 mm²; MCQ keys with feedback for every wrong option; seeded Q1–Q3 never repeat a Try item or a worked example.
- Rooftop PV (`pv-lab.test.ts`): V-01…V-25 of docs/labs/pv.md: Z_T 3.008 + j15.7147 mΩ; C2 15.600 V (wrong 27.130, 9.0067, 19.681), exact 414.873 / 415.561 V; C3 19.544 V drop vs 15.600 V rise; hosting 301.5 / 206.3 / 156.8 / 106.1 / 80.1 / 64.4 kW by voltage and 222.9…250.5 kW by current, crossing 0.273 km at 225.5 kW; C5 98.756 kW (wrong 102.564, 197.511, 214.774); PF 0.95 hosting 363.0…95.8 kW; C6 51.05 kW; E1 8.4016 / 8.1338 V; E2 11.6022 / 10.7241 V; E3 145.43 / 156.8 kW; C8 −98.88 kW, ramp 428.88 kW, reverse flow 10–14; C12 175.731 A; C11 422.43 → 415.13 V; Q(V) 421.79 V / 3.55 kvar, IEEE 418.29 V / 22.64 kvar; dated SEC v3.2 / SERA chips; no “leading/lagging” for the inverter; MCQ keys with feedback for every wrong option; seeded Q1/Q2/Q4 never repeat a Try item.
- Earthing (`earth-lab.test.ts`): V-01…V-17 of docs/labs/earth.md: bolted 3I₀ 855 A (NER, 2 km), 5.00 kA solid, 1008 A busbar, 11.37 kA 3PH, earth element 0.395 s + 0.06 s; with the electrode in the loop 556.86 A / 2784.28 V (34.95 %), solid 1225.88 A / 6129.42 V (76.93 %), 25 Ω 232.28 A / 5807.0 V, clearing 0.587 s; EPR < 7967 V over the whole slider range; C2 2785 V (wrong 928.33, 5000, 56 850), solid 6130 V (× 2.2014); r₀ 3.18310 m; V(r) 2785.0…88.65 V; C5 886.49 V (wrong 1300.43, 443.25); touch 665.77 V, steps 295.50 / 80.59 / 21.11 V; W-06 2619.39 V; touch share 0.51153 / 0.094793; Dwight 40.3861 / 22.4913 Ω (W-12 35.7895, W-13 20.1930); SEC Table 1 exact, crowding 1.160…1.801; E1–E3; dmath ln values; no IEEE 80 tolerable value, body current or probability in the strings; banner and safety card text; quiz keys spread over positions.

Two independent review rounds per lab recomputed these numbers in Python (research/REVIEW-idmt-lab.md, REVIEW-round2-labs.md, REVIEW-round3-labs.md).

## 8. Not validated (stated openly)

- Saudi-specific numbers that are assumptions (crew times, customers per substation, cold-load pickup, NER current, FPI thresholds, switchgear duty counts) — no public data; labelled `assumption` in the in-game Model notes.
- Phase-unbalanced behaviour in the game, transients, transformer thermal ageing — not modelled in the game (FIDELITY F9). The three-phase lab computes unbalanced LV loads with its own engine module; the game does not.
- The reference bot ("par") is a documented heuristic, not an optimum; the "informed reference" is not a strict lower bound (it shares the backfeed heuristic).
