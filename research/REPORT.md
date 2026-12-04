# REPORT — From game to platform: synthesis of the Tayyar / تيّار research phase

_Written 2026-12-04. Synthesis only: no new research. Every claim cites the source IDs used in research/AUDIT.md and research/18–28. Read those files for the evidence; read this one for the decisions. Labels follow the project convention: [V] read in the primary source, [Vs] verified-secondary, [S] snippet-only, [D] design inference, [A] assumption._

> Note: the build order and lab flow in §8 are the research recommendation. PLAN.md (revision 2) supersedes them after the teacher and engineer reviews (research/REVIEW-plan-*.md).

---

## 1. Summary

**The gap.** No product found combines all five of the following for power engineering (18 §A2.2; 23 §2.1):
1. Arabic-first RTL.
2. Offline use with no account.
3. Linked representations: phasor, waveform, power triangle and meter.
4. Protection, earthing, per-unit and IEC 60909 depth.
5. A link to an MV fault-response game.

The competitors each cover only part of this:
- PhET has no phasor, PF, three-phase, per-unit or protection sim in any of its 128 HTML sims (R2S-18).
- FahadApp is the one serious Arabic competitor (LRN-38, R2S-11). It is free, but it is online-only, carries ads and loads MathJax from a CDN. It already links a waveform to a phasor in one three-phase neutral demo (R2S-14), but it has no protection, earthing, per-unit or IEC 60909 depth (R2S-12).
- The power-education literature finds few interactive materials (LRN-10). It also finds that misconceptions about reactive power and earth/neutral are common: 63.6 % and 88 % in one measured cohort (LRN-01).

**What the platform will be.** One app, still called «تيّار», with:
- the existing 13.8 kV Night Shift game (the «غرفة التحكم», or control room);
- an «المختبر» (lab) of up to ten interactive labs: phasors, power and PF, three-phase, transformer, per-unit, cable, short circuit, IDMT and grading, earthing, motor starting.

Both rooms share the game's validated physics core (AUDIT §0.1, §9.2) and one progress model based on skills (28 §4.4). A «لماذا؟» (why?) button on each game failure opens the matching lab, preloaded with the player's own case (R2P-03, R2P-07, R2P-10; 28 §4.2). Finishing a lab adds a readout or a job to the game. It never unlocks a door that was locked (28 §1.3). The excellent core is five labs, in this build order: **D2 IDMT → D1 short circuit → C2 power & PF (with a phasor screen) → C4 transformer → C3 three-phase** (28 §5.2).

**What it will not be.** It will not be:
- an official exam-prep product, or a product carrying SCE, Qiyas or ETEC branding;
- a power-flow study tool, a transients tool or an arc-flash tool;
- an account- or server-backed service;
- a product with leaderboards, narrative cut-scenes or lessons locked behind other lessons.

It will make no claim that it improves operator or protection performance, because there is no controlled evidence for power-system simulators (R2P-34…R2P-39; 25 Q4).

---

## 2. Method

| Round | Tracks | Output |
|---|---|---|
| 0 | Codebase audit: engine read line by line; vitest, `vite build`, `tsc`, `eslint` run | AUDIT.md |
| 1 | Five tracks: learners and gap (18), pedagogy (19), AC/machines content C1–C6 (20), faults/protection content D1–D4 (21), product platform (22) | 5 notes, each with open questions |
| 2 | Four tracks on round 1's open questions: Saudi context and exams (23), standards check (24), pedagogy evidence (25), engineering data plus hands-on measurements (26) | Saudi Distribution Code 2026 read (STD-17); SEC/SCC cable anomalies resolved (R2D-15/16); MathML, SVG and Lighthouse measured in this container (26 Part B) |
| 3 | Canonical values (27) and game↔lab connection design (28) | One table of every constant; C-01…C-24 resolved; **95 independent recomputations** (63 hand/numpy, 32 pandapower 3.5.6) of the research/20–21 worked examples, all agreeing to ≤ 0.1 % and most to 1e-5 (27 §0, §4; `validation/research-calcs/r3_examples.py`, `r3_pandapower.py`). Verdict: content has converged, and further research would not change the build (27 §5) |

**Source labels.** Each file defines its own ID prefix and a sources table:
- LRN (18), PED (19), AC (20), FP (21), PRD (22);
- R2S (23), STD (24), R2P (25), R2D (26);
- R3V (27), R3C (28).

Older IDs (KSA, K2, T12, N, F, Z, PR, PQ, SC, S2/SP2) are defined in research/SOURCES.md.

Status words are [V]/verified, [Vs]/verified-secondary, [S]/snippet-only, [D]/derived or design, [A]/assumption, and "memory" in 24, which means never ship. 27 §1 adds a column: every displayed limit carries a source chip, for example "SEC Distribution Code 2026", "typical value" or "illustrative".

---

## 3. Learners and the gap

### 3.1 Hardest topics (evidence)

- Measured in one cohort of 120 third-year EE students (LRN-01 [V]):
  - Active vs reactive power: 63.6 % hold the misconception.
  - Reactive power: 45.3 %.
  - Earth vs neutral: 88 %.
  - Impedance vs inductance: 76.8 %.
  - 70 % blamed rote teaching.
- Textbooks themselves seed the reactive-power confusion (LRN-02 [V]). An Arabic explainer repeats the "unused energy" idea (LRN-43 [V]).
- AC misconceptions are under-studied. In a 20-year review of circuit misconceptions, only 2 of 15 papers dealt with AC, and none tried to fix what they found (LRN-03 [V]).
- **No validated concept inventory exists for any power topic** (R2P-30 [V]; 25 §1.1). For per-unit, symmetrical components and relay coordination, there are only instructor reports (R2P-25, R2P-56).
- Game-based learning in power rarely measures learning: only 37–42 % of papers do (LRN-11 [S]).

### 3.2 Misconception table with evidence grade

Grades follow 25 §1.1:
- **A**: measured student responses.
- **B**: instructor or course report.
- **C**: textbook or conceptual analysis.
- **S**: snippet-only.

25 grades M1, M2, M8 and N1–N12 explicitly. The other M grades below are our classification on that scale [D].

| # | Misconception | Grade | Source | Lab move |
|---|---|---|---|---|
| M1 | Reactive power is consumed or wasted | A | LRN-01, LRN-02, LRN-43 | p(t) split; energy per cycle; I²R still rises (C2) |
| M2 | P = V·I, with the phase ignored | A | LRN-01; LRN-13 [S] | sweep the angle at fixed V and I (C2/C1) |
| M3 | Capacitors lower kW; more kvar is always better | B | LRN-07, LRN-41 | sweep C: kW flat, PF turns leading (C2) |
| M4 | A single waveform has a phase; lead/lag read wrong | B/S | LRN-06, LRN-12 | phase shown only once a reference is chosen (C1) |
| M5 | AC voltages add as numbers | S | LRN-12 | V_R + V_L ≠ V_supply on the meters (C1) |
| M6 | Line and phase quantities are interchangeable (√3 misplaced) | B, weak | LRN-08; prep blogs | star/delta toggle side by side (C3) |
| M7 | Total three-phase power pulsates | C (exam item) | LRN-53 q7 | plot p_a + p_b + p_c (C3) |
| M8 | Neutral and earth are the same conductor | A (88 %) | LRN-01 | TN-S / TN-C-S / TT fault paths (D3) |
| M9 | Per-unit is just dividing by a base | S | LRN-14 | same feeder in Ω and pu (C5) |
| M10 | A relay curve is a single number | S | LRN-15, LRN-22 | drag pickup and TMS (D2) |
| N1 | Induced EMF copies the flux shape | A | R2P-21 (25 % correct; 29 % equate the two) | φ(t) and e(t) together; DC step (C4) |
| N2 | Cause direction = effect direction | A | R2P-21 (28 % correct) | predict secondary/CT polarity (C4) |
| N3 | Electricity is a substance that gets used up; seniors hide it behind vocabulary | A | R2P-24 | prediction items, not definitions |
| N4 | Reactive power is a threshold concept | C | R2P-27 | more variants, delayed retest |
| N5 | Q₃φ has no time-domain meaning | C | R2P-26 | per-phase Q vs flat sum (C3) |
| N6 | Flux rises with load current or with N₁ | C | R2P-23 | «توقّع» items (C4) |
| N7 | Symmetrical components are the first obstacle | B | R2P-25 | graphical-first sequence screen (C3) |
| N8 | Protection becomes prescriptive | B | R2P-25 | challenges ask *why* (D2) |
| N9 | AC forced into a DC framework | B/C | R2P-28 | DC vs AC at the same RMS (C1) |
| N10 | Phase relationships | A (reported) | R2P-33 [S] | confirms M4 |
| N11 | The sine is a spatial property of the wire | A (reported) | R2P-29 [S] | axis = time at one point |
| N12 | Per-unit base and √3 errors | B | R2P-56 [S] | checker detects the wrong-√3 answers (C5) |

Rule: tag every challenge with its M/N codes. Compute the wrong answer each misconception would produce and match learner input against it (the STACK pattern, PED-40). Log anonymised local counts so the grade-B/C items can be tested later (25 §1.3, decision 20).

### 3.3 Competitors (condensed)

| Product | Strength | Gap for Tayyar's audience |
|---|---|---|
| PhET (CCK AC, Faraday, Generator; Arabic builds) | Best interaction design; free (LRN-16/17/18, R2S-18) | No phasor, PF, three-phase, per-unit or protection sim in any of 128 sims; AC kits have `ar`/`ar_MA` builds, not `ar_SA` (R2S-18) |
| FahadApp (Saudi, free, no sign-up) | 20 calculators; PF lab; neutral-current lab with waveform + phasor; FE review; 80k YouTube subscribers (R2S-11…16) | Not a PWA and online-only (MathJax CDN); AdSense ads; PF lab has no phasor or waveform; neutral lab has fixed angles and no PF; SC calculator is a labelled «تقدير مبسط» (simplified estimate); no protection/earthing/per-unit (R2S-14/15/12) |
| Virtual Labs India (vlab.co.in) | Load flow, stability; Dayalbagh OC-relay PSM/TSM (LRN-20/21/22) | English only; procedure format; partly Flash- or login-bound; PS-II has no faults |
| Calculators (IDMT, IEC 60364 VD, IEC 60909) | Quick answers (LRN-31/32/33) | Black box; free ones unvalidated; no teaching |
| Pro tools (PowerWorld 13-bus, PSCAD Free, DIgSILENT, ETAP) | Industry-grade (LRN-25…28) | Windows, licences or university-gated; no concept scaffolding |
| Grid games / OTS (Blackout USA, Griddle, INL; GE Vernova, EPRI) | Game framing; realistic control rooms (LRN-34…37) | English; transmission focus; prototypes or US$1,600 courses; none at the MV RMU/feeder level |
| Arabic text/video (m3aarf, e3arabi, JoVE, RapidTables-ar) | Accessible (LRN-42…44, R2S-32/33) | Not interactive; RapidTables translates the symbols themselves (V → «الخامس») — a counter-example (R2S-17) |

**Honest gap statement** (23 decision 3). Lead with these four points, in order:
1. Offline, installable, ad-free, no account.
2. Angle-aware phasors: lagging/leading PF and unbalanced angles.
3. Protection, earthing, per-unit and IEC 60909 at practitioner depth.
4. The 13.8 kV game connected to the labs.

Do **not** claim to be the first Arabic phasor or three-phase demo; FahadApp's neutral lab already links waveform and phasor. Consider a respectful cross-link with FahadApp rather than duplicating its calculators (23 decision 4).

### 3.4 Exams and what each lab may claim

- **NCEES FE Electrical & Computer** (July 2020 spec, [V] LRN-46):
  - 110 questions.
  - Power Systems has 8–12 questions: 10.A power theory, 10.B T&D incl. voltage drop and delta/wye, 10.C transformers, 10.D motors and generators.
  - Circuit Analysis has 11–17: 6.E waveforms, 6.F phasors, 6.G impedance.
  - Safety 3.C names "grounding".
  - NCEES runs it in KSA under an SCE agreement, year-round in Dammam and Riyadh (LRN-47 [V], R2S-10 [S]).
- **SCE/Qiyas Engineering Fundamentals, EE discipline**:
  - 50 questions.
  - **EE-T2 Power = 7 questions (14 %)**, which includes transformers ("EE-T2-08").
  - Machines has no separate topic.
  - **Snippet-only** (R2S-01 [S]). Nine rows from separate snippets sum to exactly 50 and 100 %. The PDFs were never readable: saudieng.sa and web.archive.org reset every connection (23 §1.1).
- **ETEC Jahiziyah EE**:
  - English, 120 min, programme-quality measure that does not affect graduation (R2S-05 [V], R2S-08 [V, third-party]).
  - No blueprint is published. The test is "built from" the 2025 Academic Standards, which have **no power GKU**.
  - Power enters only through SKU 1.2 SLO 4–7: waveforms; phasors and star-delta; balanced three-phase; AC power and PF correction (LRN-54, R2S-06 [V]).

| Lab | May claim (badge) | Must say |
|---|---|---|
| C1 Phasors | FE 6.E–6.G; «ضمن معايير جاهزية» SKU 1.2 (4)(5) | "within the standards", not "in the Jahiziyah test" |
| C2 Power & PF | FE 10.A; Jahiziyah 1.2 (7); SCE EE-T2 «غير مؤكَّد: من مقتطفات» | SCE badge marked snippet |
| C3 Three-phase | FE 10.A, 10.B; Jahiziyah 1.2 (5)(6); SCE EE-T2 [S]; Qiyas 2013 q7 (historical) | — |
| C4 Transformer | FE 10.C, 10.A (regulation); SCE EE-T2-08 [S] | **no** Jahiziyah badge (no power GKU) |
| C6 Cable | FE 10.B (voltage drop) — partial | ampacity not named in FE |
| D4 Motor | FE 10.D — partial | starting methods not named |
| D3 Earthing | FE 3.C (safety) — partial; IEC 60364-4-41 | — |
| C5 Per-unit, D1 Short circuit, D2 IDMT | «تطبيقي · فوق FE» (practice · **beyond FE**) | never an FE badge |

Sources for the table: 18 §A3.3, 28 §4.3, 23 decision 1.

Every badge opens a sheet with the document name, date and status. Never write "covers the SCE exam" until the SCE Standards PDF is read (28 §4.3). All three exams are in English, so quiz stems show the English term next to the Arabic (23 decision 2).

**Audience.** The firm figures are:
- 34,440 SCE-registered electrical engineers (LRN-57 [V]);
- of all SCE members, about 35 % are Saudi and 22 % Egyptian (LRN-58 [V]).

There is no national EE-graduate or TVTC figure. KSU graduates 72–112 EE students a year (R2S-26), so "low thousands" nationally is an inference and must not be published (23 §5). The two target groups are final-year EE students and newly hired distribution engineers and technicians (18 §A4).

---

## 4. How to teach: principles the evidence supports

| # | Principle | Evidence (effect size) |
|---|---|---|
| T1 | **Interact first, explain second.** One obvious manipulation; «الفكرة» comes after the first interaction | Students learn by interacting, not watching (PED-02/04/05). A sim lab beat real equipment on the final exam (PED-05) |
| T2 | **Light guidance; scaffold through design** (slider ranges, defaults, colour links, 2–3 screens that relax constraints); help only on request | Exploration 85 % / 68 % / 9 % under light / moderate / heavy guidance (PED-07 [S]); implicit scaffolding (PED-01) |
| T3 | **Linked representations, consistent colours across labs and game**; 1–3-word labels | PED-01, PED-03, PED-04 |
| T4 | **Schematic visuals, thin story** | Schematic d 0.45 vs realistic 0.01 n.s. (R2P-01); more contextualisation → smaller gains, b = −0.07 (PED-10) |
| T5 | **Game supplemented by instruction, at the moment of failure** | Games d 0.29 learning / 0.36 retention; supplemented 0.41 vs 0.20 (PED-09). Instructional support d 0.34 overall, **0.62 on skills/transfer** (R2P-01). Just-in-time worked example d 0.56 vs 0.06 not-JIT (R2P-07, one unpublished study). In-game worksheet beat control (transfer d 0.67); pre-game worksheet alone did not (R2P-03) |
| T6 | **The «لماذا؟» flow**: highlight the decisive quantity → 3–5-step worked example → one menu-based "which principle?" question → retry the same fault | Feedback d 0.49, modeling 0.46, reflection 0.29; generic advice 0.13 n.s. (R2P-01). Give the principle, ask for application: transfer d 0.77, vs 0.53 only for those who generated it correctly (R2P-04). Prompts alone n.s. (0.44); examples + reflection 0.95 (R2P-13) |
| T7 | **Build on the learner's own solution** (preload their case and settings) | PS-I fidelity: instruction building on student solutions g 0.56 vs 0.20 (R2P-10) |
| T8 | **Failure-first for concepts only; worked example first for procedures** | PS-I g 0.36 on concepts/transfer, **−0.03 n.s. on procedures** (R2P-10); novices need worked examples (PED-14); expertise reversal (PED-15) |
| T9 | **Built-in structured debrief** (own timeline → key decision → principle → "next time") | Debriefs d 0.67; facilitated 0.75 vs non-facilitated 0.25 (k = 2), so structure has to stand in for a facilitator (R2P-11) |
| T10 | **Many short sessions** (labs 5–10 min) | Multiple sessions g 0.44 vs a single session 0.08 n.s. (PED-10) |
| T11 | **Predict before reveal («توقّع»)** — useful for engineers in "performance mode" | PED-02, PED-33 |
| T12 | **Mistake-specific feedback after the attempt; no grades; praise sparingly** | Shute (PED-28); STACK response trees (PED-40) |
| T13 | **Retrieval, spacing, interleaving.** Review at +2/+7/+21/+60 days; ≥ ⅔ of review items interleaved, pairing look-alike problems; full solution shown after every item | Tested 56 % vs restudied 42 % after a week (PED-19). Interleaved maths d 0.83, 61 % vs 38 % (R2P-14); caveats: needs corrective feedback, some blocked practice first (R2P-14/15). Cepeda gap rule applies to facts only, so the intervals are a design choice (R2P-16; 25 unknown 5) |
| T14 | **Mastery rule**: 2 blocked items; Proficient = 3 consecutive correct without hints (a misconception error resets the streak, a slip freezes it); Mastered = Proficient + 2 spaced reviews + 1 game-context transfer item; levels can drop | 3-CCR adequate, 5-CCR better for transfer (R2P-17); BKT 0.95 (R2P-18); Khan's up/down levels (PED-30, R2P-19 [S]) |
| T15 | **Checker = test vectors.** Fixed cases are shown in advance, plus 2–4 randomised cases. A failure is shown as a gap on the TCC. Feedback nudges to the objective, never to the setting value. Invalid states halt the run. Correctness is separate from the optimum | TIS-100 random seeds (R2P-43/44); "what failed" alone does not help (R2P-46); objective nudges (R2P-47); Opus Magnum halts (R2P-41) |
| T16 | **Accessibility from day one**: State + Responsive descriptions; short alerts | PED-06, R2P-48, R2P-49 |

**What we deliberately do not do:**
- **Narrative.** No benefit: narrative d 0.11 n.s. (R2P-01). The trend favoured games without narrative (PED-09), and seductive story content hurt in *Cache 17* (R2P-03). A work order is enough framing.
- **Leaderboards or cross-player comparison.**
  - Individual competition showed no benefit (PED-10).
  - Normative comparison is discouraged (PED-28).
  - Optimisation is scored against the player's own best and a precomputed engineering optimum, with a "within x % of optimum" mark (25 decision 15).
  - Streaks are never the main loop (PED-24; 28 §4.4).
- **Locks and quiz gates.**
  - Extrinsic quiz gates are "chocolate-dipped broccoli" (PED-24). Intrinsic integration won (PED-11/12).
  - None of the studied products gates the core activity for users who can show competence (R3C-02, R3C-07, R3C-09, R3C-14, R3C-15).
  - The rules are recommend-an-order, test-out «اختبار تجاوز» (checkrides), and a first-run start mode. Nothing is ever locked, and existing gates get an OR route (28 §2.2 P9–P12, §4.4).

---

## 5. Engineering content

### 5.1 Conventions (all labs)

- **Phasors**: RMS phasors, cosine reference, passive sign convention, S = V·I*, Q > 0 for an inductive load. PF is always shown with the word "lagging" or "leading" (AC-11; 20 §0 K1–K12).
- **Supply**: ABC counter-clockwise ("R-Y-B", Saudi Grid Code), 60 Hz (KSA-03; STD-17 PC.5.1.2.1).
- **Per-unit bases**: S_base three-phase, V_base line-to-line (AC-12).
- **Badge**: every phasor plot carries "RMS · cos-ref · ABC".

### 5.2 Per lab: model, standard, Saudi values, key simplifications

| Lab | Model | Standard / source | Saudi values (canonical, 27 §1) | Key simplifications (shown on screen) |
|---|---|---|---|---|
| **C1 Phasors** | v = √2·V·cos(ωt+θ); Z_R, Z_L, Z_C; series/parallel RLC; resonance | textbook conventions (AC-11); no normative standard | 60 Hz, ω = 376.991 rad/s | linear, single frequency; √2 only for pure sinusoids; sweep clamped to 1–200 Hz |
| **C2 Power & PF** | p(t) split; Qc = P(tanφ1 − tanφ2); C_star = Q/(ωU²), C_delta = Q/(3ωU²); true PF = DPF/√(1+THD²) | AC-06 (ABB/IEC 60364 basis) | Rule card **≥ 0.95 lagging, 15-min average, MV customers, no leading** (STD-17 PC.5.2.5). Timeline: 0.85 (DPS 2004) → 0.90 → 0.95 (AC-10, K2-01). Tariff 0.90 / 48.4 % kvarh stays [S] (AC-18, R3V-05) | displacement PF correction only; Q ∝ V², with the U_r field exposed (440 V bank at 400 V gives 82.6 %); resonance h_r = √(S_sc/Q_c) [D]; detuning at 60 Hz: 7 % → 227 Hz (R2D-13) |
| **C3 Three-phase** | star/delta; P = √3·V·I·cosφ (balanced only); In = Ia+Ib+Ic; Fortescue; Δ↔Y | AC-01 (IEC 60038), F-10 | 400/230 V and 13.8 kV, ±5 % (STD-17 Table 3); unbalance MV 1 %, LV 2 % (STD-17 PC.5.1.5); 13.8 kV = IEC 60038 Series II, "not for new public systems" (AC-01) | √3 shortcut greyed out when unbalanced; ACB toggle mirrors the angles and reverses the motor |
| **C4 Transformer** | approximate equivalent circuit; OC test (LV, rated V) and SC test (HV, rated I); regulation \|1+A+jB\|−1 (IEC 60076-8 eq. 69); η, k* = √(P0/Pk); Dyn11 clock | AC-03, AC-04 (IS 2026 = IEC 60076-1/-8), AC-13 | SEC 300/500/1000/1500 kVA: uk 4/5/6/6 %; P0 max 0.52/0.75/1.10/1.70 kW; Pk max 3.2/4.7/9.0/14.0 kW at 75 °C (T12-c/h); I0 1.0/0.7/0.6 %, slider 0.3–1.0 % (R2D-02); Tier 2 preset 1000 kVA r 0.0076, x 0.0469 pu (R2D-01); taps ±2.5/±5 % | magnetising branch at the input; **Dyn11: LV leads HV by +30°** (AC-03; pandapower check R3V-04); oil 75 °C vs cast-resin 120 °C never mixed in one chart (R2D-03/04) |
| **C5 Per-unit** | I_base = S/(√3V); Z_base = V²/S; change of base; z_Q = c·S_base/S″kQ | AC-12, AC-14, N-05 | S_base 1 MVA (lab), 100 MVA (change-of-base exercise) [A]; c = 1 for clean arithmetic, with the c knob shown [A] | built first as a component inside D1/C4 (28 §5.2) |
| **C6 Cable** | exact and approximate ΔU; SEC %VD formula; R(T) with α20 (Cu 0.00393, Al 0.00403); I_z = I_0·k1·k2·k3; adiabatic I²t ≤ (kS)² | AC-06, AC-09 (IEC 60228), STD-12/14 (IEC 60364-5-52:2009 D1/D2), KSA-02 (DPS) | **SEC DPS ratings** at 35 °C, 2.0 K·m/W, 1.0 m (4×300 Al 310 A; 3×300 Al 300 A), cross-checked against SCC catalogues within −2…+5 % (R2D-15/16); SEC supply ±5 % (STD-17); SBC 401 ≤ 4 % (STD-11); IEC Annex G 3/5/6/8 % "typical values" [Vs] (STD-13); k = 94 Al / 143 Cu (27 CAB.k_adiab) | "a rating is meaningless without its reference conditions": the basis is shown beside every ampere figure; no computed IEC 60287 rating; no D2 resistivity factors ([S]); no extrapolation beyond the tables (20 §C6.5) |
| **D1 Short circuit** | E = c·Un/√3; Z_Q, Z_T, K_T = 0.95·cmax/(1+0.6x_T) (max case only; on Z1/Z2/Z0T, never 3Z_N); κ = 1.02+0.98e^(−3R/X); Ith with **f = 60 Hz**; SLG via sequence networks; Dyn blocks Z0 | FP-01 (IEC 909:1988 via IS 13234), STD-01/02/04/05/07 (60909-0 2016/2026) | MV c 1.10/1.00; **LV c 1.05/0.95** (SEC ±5 % → IEC "+6 %" row); lab infeed **478 MVA = 20 kA design level** (STD-17 Table 12); R/X 0.1; S″k,min default 0.8·max [A]; θe 90 °C [A] | far from generators (I″k = Ib = Ik); no motors; no KG/KS; main tap only; radial κ by default, method C (fc 24 Hz) for closed rings, method B 1.15 with the R/X < 0.3 exemption **off**; pandapower's Ith is not golden (it hard-codes f = 50) |
| **D2 IDMT & grading** | t = TMS·(k/(M^α−1)+c), drawn 1.1·Is … 20·Is, constant above; travel integral; CTI default 0.30 s (slider 0.2–0.4); grade at the maximum through-fault | IEC 60255-151 constants (PR-01…07, R3V-02); IEEE C37.112 1996 constants, 2018 "reported unchanged" (R3V-01 [Vs]) | gG gates 16–1250 A and 1.25/1.6·In (STD-21 [V], STD-22); inrush 12·In for 0.1 s (PR-08); 1000 kVA → 41.84 A, 502 A/0.1 s | MV fuse is a labelled "illustrative generic fuse – not a product curve"; gG < 16 A disabled; 2nd-harmonic block 15–20 % shown only as "typical" [S] |
| **D3 Earthing** | TN: Zs·Ia ≤ U0 (design 0.95·U0/Ia); TT: RA·IΔn ≤ 50 V; IT first fault RA·Id ≤ 50 V; Ut = U0·m/(1+m) | **IEC 60364-4-41:2005+AMD1:2017 Table 41.1 [V primary]** (STD-09/10); SBC 401:2007 (STD-11); FP-03, FP-05 | TN 0.8/0.4/0.2/0.1 s; TT 0.3/0.2/0.07/0.04 s; distribution circuits 5 s (TN) / 1 s (TT); scope ≤ 63 A sockets / ≤ 32 A fixed (IEC) vs ≤ 32 A (SBC); resistances ≤ 5 Ω system/substation, ≤ 10 Ω LV pillar (STD-17 Table 11) | IEC 60479 zones as a picture only, no risk computed; 3-wire 220 V legacy out of scope; the SDCS-03 internal inconsistency (4 m separation) kept out (24 §5) |
| **D4 Motor** | DOL, Y-Δ (×⅓), autotransformer (×k²), soft start (I ∝ V, T ∝ V²); dip = 100·S_st/(S_sc+S_st) plus the exact phasor divider; double-cage torque–speed curve | FP-08/09/10; IEC 60034-12:2016 design N (R2D-07 [V]); NEMA MG 1 (R2D-08) | 75 kW reference motor fitted to the ABB M3BP catalogue row (R2D-12), labelled "model fitted to catalogue data"; starting PF slider 0.15–0.55, default from the TDEC table (R2D-09), 0.2 conservative (R2D-11); **verdicts by Code 2026 RVC**: MV 5/4/3 % by frequency, LV 3.3–6 % (STD-17 PC.5.1.7); DPS 7 %/3 per day = history | catalogue is 50 Hz on a 60 Hz lab, labelled; single-cage Kloss under-states locked-rotor torque (0.36·T_N vs 2.5) and is not used (26 §A2.4) |

### 5.3 Contradictions resolved (C-01…C-24, 27 §2)

| # | Resolution |
|---|---|
| C-01 | 20 kA = design fault level (STD-17); 21 kA 1 s = RMU equipment rating (KSA-08). These are two quantities, not a conflict |
| C-02 | PF rule ≥ 0.95 lagging (Code 2026); 0.85/0.90 kept as a timeline; the game's load PF of 0.85 is a planning basis, not a compliance claim |
| C-03 | Motor-dip verdicts use Code 2026 RVC; DPS 7 %/3 per day is history |
| C-04 | LV cmax/cmin 1.05/0.95 by default (effect on D1-2: −0.21 %) |
| C-05 | "+10 %" toggle 1.10/**0.90** (2016/2026; earlier 0.95 is likely the 2001 table) |
| C-06, C-07 | Unbalance MV 1 %/LV 2 %; THD at 13.8 kV 4.5 % (Code 2026) |
| C-08 | IEC 2009 D1/D2 ampacity replaces 2001 method D (D1 ≈ −8 %); SEC DPS stays the Saudi direct-burial reference |
| C-09 | 3×300 Al at 40 °C: 285 A (DPS factor, same-document rule) recommended over 278 A — owner's one-line pick (27 R-5) |
| C-10, C-11 | DPS "R_AC 20 °C" column = R_AC at **90 °C**; 4×95 Al is 0.320 Ω/km DC (0.411 AC 90 °C), never "0.41 DC" |
| C-12 | MV lower limit 13.1 kV (±5 %), not 12.8 kV |
| C-13 | 127 V legacy: SBC 0.8 s and IEC 0.4 s, both shown, labelled |
| C-14 | α20 (losses, drop) and 0.004 (IEC 60909 min case), each used in its own context |
| C-15 | IDMT curve starts at 1.1·Is (1.3·Is = BS 142 history) |
| C-16 | Starting PF now sourced (TDEC/IEEE 399) |
| C-17, C-18 | New labelling rules (§5.4) |
| C-19 | Dyn11 LV leads by +30° |
| C-20 | Lab infeed 478 MVA; worked examples keep their own inputs as golden tests |
| C-21 | The "5–10 % voltage" belongs to the SC test, not the OC test |
| C-22 | Saudi LV = TN-C-S arrangement; EXPRO "TN-S" is a downstream installation |
| C-23 | CTI default 0.30 s |
| C-24 | Table 41.1 TT column now primary-verified |

### 5.4 Labelling rules (must carry into the UI spec)

1. **Regulation reference (C-17).** The regulation of 3.990 % (E4.2) is IEC 60076-8 with U2 held at rated voltage. A power-flow lab with U1 at rated and rated current shows **4.161 %**. The screen must say which reference it uses: "IEC 60076-8 (U2 = rated)" (27 §4.2).
2. **1500 kVA LV fault level vs 30 kA (C-18).** At the 20 kA infeed with K_T and c 1.05, the LV busbar of a SEC 1500 kVA, uk 6 % unit gives I″k3 **37.1 kA** and I″k1 **37.8 kA**. That is above the Code 2026 Table 12 figure of 30 kA for ≥ 500 kVA, which is a design level at the *customer connection point*. Label the two values "busbar of the substation" and "customer connection point", and explain why LV boards there need > 30 kA (27 §4.4).
3. **c-factor toggle (C-04/C-05).**
   - Default label: "IEC 60909-0, +6 % row (SEC ±5 %, Distribution Code 2026 PC.5.1.3.3)".
   - Toggle label: "±10 % systems: 1.10 / 0.90 (IEC 60909-0:2016/2026, as reported by DIgSILENT/AES)".
   - c is always a visible knob, because 1.0 vs 1.1 moves the result by 10 % (20 §C5.2).
4. **TN-C-S "inferred from SEC text" (C-22).** The arrangement is verified: a multiple-earthed neutral, and a customer earth short-linked to N in the meter box (STD-17 CC.6.7.2; STD-18 §8.3, Fig. 15). The *name* "TN-C-S" appears in no SEC, SERA or SBC text. Label: "TN-C-S (inferred from SEC text: SDCS-03 Part I §8.3, Distribution Code CC.6.7.2)". TT and IT remain selectable for teaching (24 §5).
5. **Source chips.** These come from 27 §1:
   - "SEC Distribution Code 2026", "SEC DPS 2004 (historic)", "IEC …", "typical value", "illustrative", "model fitted to catalogue data".
   - Values marked [S] are either omitted or chip-marked "unverified" (tariff PF 0.90, 2nd-harmonic block).
6. **Same engine, same options.** The «لماذا؟» lab recomputes with the game's own call and options (`cFactor 1.0, maxCase false`, `rOp`). It shows `observed` beside its own result. A mismatch is a bug and becomes a test (28 §0.2, §4.2).

---

## 6. Product and platform

### 6.1 Arabic conventions adopted (23 §4.2, decision 6)

- **Digits.** Western digits for every quantity, readout, axis tick and formula. Arabic-Indic digits are an opt-in for prose ordinals only.
  - Always pass `-u-nu-latn` explicitly, because CLDR 48 makes `ar-SA` default to Arabic-Indic (PRD-10, measured).
  - Saudi engineering material does the same (R2S-12/14/24/25).
- **Symbols.** Latin/Greek only (V, I, P, Q, S, Z, cos φ, I″k). Never Arabic-letter symbols; RapidTables shows what goes wrong (R2S-17).
- **Formulas and plots.** Formulas are LTR islands. Plots, phasors, triangles, TCCs and one-lines are **never mirrored**; only the chrome mirrors (PRD-05/06; R2S-14). Sliders tied to an unmirrored axis get `dir="ltr"` (22 §1.6).
- **Units.** Latin SI symbols in readouts. The Arabic unit name goes in the glossary and at first mention («كيلو فولت (kV)»). **No «ك.ف» in readouts or the UI**; it appears only as a variant inside the kV glossary card (R2S-23).
- **Terms.** One `<Term>` component and one glossary: «عربي (<bdi lang=en>English</bdi>)» at first use (PRD-01, PRD-08; R2S-24). Quantities are wrapped as `<span dir=ltr>13.8&#x202F;kV</span>`, and I″k is written with U+2033 (22 §1.1).
- **Defaults and branding.** 60 Hz, 13.8 kV, 400/230 V. The brand tag uses "kV", not «ك.ف» (28 §3.3).
- **Names.** Keep the single brand «تيّار». The two sections are named as places: «غرفة التحكم» and «المختبر». Verbs go on buttons («جرّب»، «توقّع»، «لماذا؟»). This follows D-027 "one game" (28 §3).

### 6.2 Math pipeline

- **Pipeline.** TeX in lab data → **Temml 0.14.0 (MIT) → MathML at build time**. Runtime math JS is 0 KB, against 77 KB gzip for the KaTeX runtime (PRD-17, PRD-19).
- **Fonts.** Native MathML Core needs a math font, and Android ships none with a MATH table (PRD-11, PRD-14). Bundle:
  - a **Noto Sans Math subset**: 17.7 KB minimal to 48.8 KB broad; start broad, trim later;
  - **Temml.woff2 (9.4 KB) and Temml's CSS**. Without them the primes in I″ break, and without a MATH font the parentheses do not stretch (26 §B1, measured).
- **Layout rules.**
  - Formulas with fractions go in display mode.
  - Live values appear in a separate readout line and are never re-typeset (22 §2.5).
  - KaTeX HTML line-breaks inside RTL text, so it needs `nowrap` if ever used; it is the fallback only (26 §B1).

### 6.3 Diagrams (measured)

- Hand-rolled SVG with one `<path>` per trace, Preact signals, and one rAF-coalesced effect per plot (PRD-20, PRD-23).
- Measured at 4× CPU throttling: SVG phasor + 4×500-point waveforms hold **60 fps** and use **7.8 ms** of main-thread time per frame. That is about 47 % of the budget; budget ≤ ~2,000 path points per frame (26 §B2).
- No uPlot (23 KB gzip, and a canvas accessibility gap; PRD-19/22).
- Controls: native range inputs, `aria-valuetext` with the unit, ≥ 44 px touch targets, ± step buttons (PRD-24/25).
- Each plot gets a `<figure>`, a "Values" table and a throttled `aria-live` sentence (PRD-26).

### 6.4 Offline

- **Web.** `vite-plugin-pwa` 2.0.0 / Workbox 7.4.1 (MIT), `generateSW`, `registerType: 'prompt'`, `injectRegister: false` (PRD-27/28).
  - `sw.js` sits next to `index.html`, so its scope is exactly `/apps/grid-shift/app/` and it cannot touch the information page (PRD-30).
  - Precache woff2 only. The 3D city, its assets and voice use `CacheFirst` on first use, plus an opt-in "download everything" button (22 §4.2).
- **Not in the APK.** Register only when `!Capacitor.isNativePlatform()`. A service worker can break plugin injection (PRD-31/32 [S]), and the APK already holds its assets. Keep the APK's `latest.json` update path (22 §4.3).
- **Storage.** localStorage in a versioned envelope; `navigator.storage.persist()` after the first completed lab or shift (PRD-33/34).

### 6.5 Budgets and quality gates

- **Bundle budgets** (PRD-40/41/42):
  - entry ≤ 130 KB gzip (today 117.8);
  - lab-kit ≤ 25;
  - each lab ≤ 35, lazy on `#/lab/<id>`;
  - glossary ≤ 15;
  - math runtime 0.
  - A CI script fails the build on overrun.
- **Lighthouse 13.7.0 baseline** on the current home page, mobile throttling, median of 3 (26 §B3; R2D-18):
  - EN: Performance **97**, Accessibility **100**, LCP 2.5 s.
  - AR: Performance **92–93**, Accessibility **100**, **LCP 3.3 s** (Arabic font bytes).
  - Opportunities: 54 KiB of unused entry JS, 22 KiB of unused CSS, render-blocking CSS.
  - Gate: Performance ≥ 90 in **both** languages; run AR with `--accept-lang=ar-SA` plus `LANG`. The PWA category no longer exists in Lighthouse (PRD-36).
- **Font diet** (26 §B4). The build ships 1,118 KiB of fonts. Cumulative savings:

  | Step | Saves | Remaining |
  |---|---|---|
  | Drop all woff | 585 KiB | 533 KiB |
  | Drop non-arabic/latin subsets | 134.5 KiB | 399 KiB |
  | Drop Noto Sans Arabic | 117.6 KiB | **281 KiB** (−75 %) |
  | Optional: Plex Sans Arabic 400/700 only | ≈ 128 KiB | ≈ 153 KiB; also cuts Arabic LCP |

  Before removing Noto, three dependencies must be handled:
  - Noto's "math" subset currently draws the UI's **Greek letters** (Ω, θ, κ, Δ); keep that subset or move Greek into the math font.
  - `three/textures.ts:140` uses Noto for the 3D labels.
  - The credit line in `Pages.tsx:167` names Noto.

### 6.6 Accessibility on Android

- TalkBack with semantic HTML/ARIA is the primary path, following the State/Responsive model (R2P-48/49).
- Web Speech "Voicing" is enabled only after a runtime check finds an `ar*` voice with `localService === true` and a test phrase succeeds. Chrome on Android lists voices that are not installed and silently falls back to English; Edge returns an empty list (R2P-51).
- Spoken strings spell out units and symbols in Arabic words (25 §6.3).

---

## 7. The current codebase (AUDIT)

### 7.1 Reusable as the shared engine (move to `engine/core`, no game imports)

- `math/*`: complex numbers, dense complex LU, and deterministic `exp/log/pow`.
- `model.ts`, `topology.ts`.
- `powerflow.ts`: Z-bus fixed point; MATPOWER 33-bus 202.677 kW.
- `shortcircuit.ts`: 4 fault types, sequence networks, NER and C0, κ, ip.
- `protection.ts`: IEC/IEEE curves, travel integral.
- `thermal.ts`: IEC 60076-7, validated, unused by the game.
- `rng.ts`.

All are pure and deterministic. The cross-engine hash is checked in CI (AUDIT §0.1, §9.2). They are protected by **84 passing Vitest tests** in 14 files, with golden cases from MATPOWER, Glover, Schneider CT18/CT158, IEC 60076-7 and IEC/IEEE curve points, plus 16 e2e tests × 3 browsers (AUDIT §3.1). `tsc` and `eslint` are clean.

**`sim.ts` (816 lines) is the game, not an engine.** It is hard-wired to ring-end relays (`sim.ts:294`) and to the constant `CABLE_3x300AL` (`:157, :327, :343`). Labs must not depend on it. Split it into a generic "network state + events" layer and the Night Shift rules (AUDIT §9.3.1).

### 7.2 Must be added (AUDIT §2.9, §9.3; 27 R-1; 28 §6)

| Area | Addition |
|---|---|
| SC | Transformer branch in SC (positive sequence; zero sequence per vector group) with K_T; LV faults; LV c 1.05/0.95; separate S″k,min; Ith at 60 Hz; κ method C/B. Then retire the `TX` fake-cable trick in `grading.ts:63` |
| PF | Per-bus, branch and source P/Q; angles; shunt capacitors; ZIP loads; optional magnetising branch and taps |
| New core modules | `perunit`, `phasor` (`arg/atan2`; deterministic trig or "display-only" outside hashed state), `transformer` (OC/SC, regulation, η), `cable` (VD helper, `adiabaticOk`, sourced derating tables), `earthing` (LV TN/TT/IT; nothing exists today), `motor` (nothing exists) |
| Grading | Generic N-relay chain; earth-fault elements; IEEE reset; fuse/gG gates |
| «لماذا؟» payload | `RelayRecord.{tOpS, settings}`; breaker→fault distance; FPI current snapshot; SLD case numbers generated from the engine instead of hand-typed (28 §1.1 G1–G3, G15). None may change hashed state unless `ENGINE_VERSION` is bumped |
| Progress | One versioned envelope `gs.p` (v2): career + game + skills + labs. `m1to2` reads every legacy `gs.*` key; `TY1.` codes still import; exports become `TY2.`; legacy keys kept one release; golden migration tests from real codes (AUDIT §5, §9.1; 28 §4.4) |
| i18n | One term registry for glossary, codex and labs; translate the Model-notes table; per-lab strings in lab chunks (AUDIT §6; 22 §5.3) |
| Release | `deploy-site.sh` to run tests and `tsc`; `build-apk.sh` to always rebuild `dist`; versioned builds `/v/<n>/` before the first physics change; dev-only pandapower validation (AUDIT §9.3.9–10) |
| Validation | Transformer power-flow golden case; IEC TR 60909-4 or textbook SC with transformers; the 27 §4.4 values (LV faults behind 1000/1500 kVA) as new goldens |

**Contracts to preserve** (AUDIT §9.1):
- relative `base: './'`, hash routes, `../#video`;
- `gs.*` keys and the `TY1.` reader;
- `ENGINE_VERSION`: any engine change bumps it, which changes replays and the daily seed;
- the Android app id and signing key;
- publishing only to `public/apps/grid-shift/app/` of the site repository (CLAUDE.md).

### 7.3 Bugs and defects found

1. **Grading never records completion.** There is no `complete('grading', …)` call (`ui/Grading.tsx:34`). So the Hub's protection job (+20 XP, `career/Hub.tsx:33`) never clears or pays, and the `protection` certificate is reachable only via SLD c9/c10 (AUDIT §0.9).
2. **Training stars are overwritten, not maxed** (`session.ts:121`) (AUDIT §8.2).
3. **`Results.tsx:21` labels the breaker current (`rec.iMaxA`) as "fault current"**; the two are equal only on a single radial path (28 §1.1 G2).
4. **Inline glossary** (`Pages.tsx:117-133`) breaks the conventions: Arabic-Indic digits and «ك.ف» inside technical terms (28 §0.7).
5. **SLD cases c9/c10 use hand-typed numbers**, so they can drift from the engine (28 G15).
6. `topology.ts` accepts `excludeEarthed` and ignores it (`:15`, `:71`), so earth switches have no electrical effect (AUDIT §2.2).
7. `math/complex.ts:23` has a dangling "atan" doc comment and no function; there is no `arg`/`atan2` (AUDIT §2.8).
8. `shortcircuit.ts:221` is a no-op ternary (AUDIT §2.4).
9. **`deploy-site.sh` publishes without tests or typecheck**, and `build-apk.sh` can reuse a stale `dist/` (AUDIT §7.3).
10. Performance and storage:
    - `GameSession` runs the bot twice per finished game.
    - `Hub` regenerates a scenario on every render.
    - `gs.daily.*` is never pruned.
    - Duplicate woff/woff2 fonts are shipped.
    (AUDIT §8.2, §7.1)
11. **Doc drift.** VALIDATION says 61 tests and STATUS says 64; the actual count is 84 Vitest. D-025 is cited but missing from DECISIONS (AUDIT §3.4).

---

## 8. What the platform will do and will not do

**Will do**
- Keep one app, «تيّار», with four tabs: غرفة التحكم · المختبر · الموسوعة · الإعدادات (R3C-12; 28 §4).
- Ship up to ten labs, in the build order D2 → D1 → C2 (+phasor) → C4 → C3 → C6 → C5 → C1 → D3 → D4. D3 first gets a cheap concept card for M8 (28 §5.2).
- Share one engine between game and labs. Labs recompute game cases exactly; a mismatch is a test failure.
- Put a «لماذا؟» on every game failure. It opens the player's own case and ends in a retry of the same fault through the replay link cut before the failure (28 §4.1).
- Give every shift a structured debrief.
- Track one skills-based progress model offline: spaced and interleaved review, checkrides, a transfer item from the game, and export/import codes instead of accounts.
- Show a source chip on every displayed limit, and keep honest exam badges.
- Run offline: a PWA on the web and an APK on Android, Arabic-first, accessible through TalkBack.

**Will not do**
- Power-flow studies (as a product feature), transients, harmonics simulation beyond the PF info card, arc flash, CT saturation, generator dynamics, ferroresonance (AUDIT §8.3 FIDELITY F9; 21 §D1.2).
- Accounts, servers, telemetry or cloud sync. Misconception counts stay local (25 decision 20).
- Claims of proven operator or protection benefit. Only general simulation-based-learning evidence may be cited: g 0.85 (R2P-13; 25 decision 19).
- Official exam prep. No SCE, Qiyas, ETEC or NCEES branding or logos, and no "covers the SCE exam". Badges cite the outline items only (28 §4.3).
- Leaderboards, cross-player histograms, streaks as the main loop, narrative cut-scenes, or locked lessons and quiz gates.
- Computed IEC 60287 ampacity; MV fuse or gG (< 16 A) curves presented as product data; numeric shock-risk from IEC 60479.
- KaTeX or MathJax runtimes, or a service worker inside the APK.
- Reintroducing the old hub address, or publishing anywhere but the site repository's `public/apps/grid-shift/app/` (CLAUDE.md).

---

## 9. Remaining unknowns and how each is handled

| # | Unknown | Handling |
|---|---|---|
| U1 | **SCE EE Standards and Study Guide text** (the EE-T2 indicator list; the 7/50 weight as printed) | **Owner task:** open the four Wayback links in an ordinary browser and save the PDFs into `research/sources/` (23 §1.1). Until then, the SCE badges stay marked «غير مؤكَّد» |
| U2 | Whether the local SCE/Qiyas FE still runs in 2026; Jahiziyah EE question count and weights | Badges cite outline items only; no weights shown (23 unknowns 2–3) |
| U3 | **TalkBack with Arabic**: reading order of mixed Arabic/Latin text, digits, `lang` spans, MathML | **Real-device test** on 3–4 common KSA Android phones (Samsung, Pixel) (25 unknown 8; PRD open question 8) |
| U4 | **Offline Arabic TTS**: does installed "Arabic (Saudi Arabia)" voice data synthesise with no network? | Hidden diagnostic screen that lists `getVoices()` and speaks a test phrase with digits, «كيلو فولت», "13.8 kV" and "√3", online and offline. Voicing stays hidden unless it passes (25 §6.3) |
| U5 | **MathML on a real Android WebView** (Capacitor) and Chrome: stretchy glyphs after subsetting | Device QA of the actual lab formula set. Fallback: build-time KaTeX `htmlAndMathml` with `nowrap`, still 0 KB runtime (22 §2.5; 26 §B1) |
| U6 | SVG/canvas frame cost with GPU raster on a real phone; production-host TTFB | Measure on a Galaxy A-series phone; Lighthouse on the live URL (26 unknowns 10–11) |
| U7 | Paywalled texts: IEC 60909-0 Table 1 wording, K_T on Z0, the R/X < 0.3 rule; IEEE C37.112-2018 table; IEC 60364-5-52 Annex B/G after 2024; IEC 60034-12 Ed. 4; IEC 61000-3-3 Ed. 3 clause 5 | Values are consistent across ≥ 2 carriers and shipped as [Vs] with chips. Buying the texts is optional polish, not a blocker (27 R-3) |
| U8 | Tariff PF 0.90 / 48.4 % kvarh; the 2027 tariff | Omitted, or shown as "billing threshold – unverified". The rule card uses Code 2026 0.95 (27 R-4) |
| U9 | Grade-A evidence for M6, M9, N7, N8, N12 | Feedback text treated as a hypothesis; local wrong-answer counts collected (25 unknown 1) |
| U10 | Section labels «غرفة التحكم» / «المختبر» | 5-person hallway test with Saudi EE students or engineers before committing (28 §3.3) |
| U11 | Engine payload changes vs hashed state | Keep them out of the hash, or bump `ENGINE_VERSION` with versioned builds (28 §6.2; AUDIT §9.4) |
| U12 | Peak making capacity of SEC RMUs (for the "trips again on close" explanation) | D1 states no limit until sourced (28 §6.4) |
| U13 | `ampacity40C` 278 vs 285 A | Owner's one-line decision; 285 follows the same-document rule (27 R-5) |
| U14 | DPS LV K constants (imply R ≈ 0.11 Ω/km); I0 for Tier-2 units; 13.8 kV-specific datasheets; double-cage fit uniqueness | Do not use the DPS LV K table; I0 is a slider; presets labelled as 10–11 kV-class catalogue data; motor curve labelled as a fit (26 unknowns) |
| U15 | Saudi LV earthing *name*; SBC 401:2018 Table 41-1 values; IT second-fault 2005 wording | TN-C-S labelled "inferred from SEC text"; SBC 2007 values labelled by edition (24 unknowns 4–5) |
| U16 | Capacitor + service worker in Capacitor 7 | Moot: no service worker in the APK (22 §4.3) |
| U17 | Learning effect of Tayyar itself | No claim. If the owner runs a pilot, use pre/post with a delayed test (post-only designs inflate effects about 3×; R2P-01) (25 Q4) |

Wayback links for U1 (from 23 §1.1):
- https://web.archive.org/web/20220119160702/https://saudieng.sa/Arabic/Documents/Electrical%20Eng%20Study%20Guide.pdf
- https://web.archive.org/web/20220805111921/https://saudieng.sa/Arabic/Documents/Electrical%20Eng%20Standards.pdf
- https://web.archive.org/web/20250409135756/https://saudieng.sa/Arabic/Documents/General%20Eng%20Standards.pdf
- https://web.archive.org/web/20260213192607/https://www.saudieng.sa/Arabic/Documents/PE%20Documents/ElectricalpowerEngineeringExamStudyGuide.pdf
