# X1 — Expansion directions: from a 13.8 kV game + 3 labs to a broader platform

_Research note, 2026-12-04. No code changed. Written after reading README.md, PLAN.md (§2–§3, §11), docs/LIMITS.md, docs/STATUS.md, docs/ROADMAP.md, research/REPORT.md, and the headings of research/06, 07 and 15. About 35 web searches and fetches were run in several rounds; §9 lists every source used._

**Labels used here** (same scheme as the project):
- **[V]**: read in the source text.
- **[S]**: search snippet or secondary summary only.
- **[D]**: my design inference.
- **[A]**: assumption.
- **[U]**: uncertain. It must be checked before anything ships.

---

## 0. Summary

1. **Finish the core five first.** `power` and `tx` are already specified in PLAN §3.1 and have the best evidence behind them: 63.6 % of one measured cohort hold the reactive-power misconception (REPORT §3.2), and both labs carry exam badges. They are the cheapest large gain.
2. **The biggest new, Saudi-specific gaps are field procedures and DER/EV.**
   - Field procedures: safe switching and RMU interlocks, the "five safety rules", proving dead, earthing.
   - DER and EV on LV feeders:
     - rooftop PV voltage rise and interface protection, using SEC's public Technical Standards v3.2;
     - SERA's new self-consumption framework of Nov 2026;
     - EV evening load on transformers in summer heat.
   - I found no free, browser-based, educational tool for either topic. The existing trainers are commercial VR products, research code, or PowerFactory plug-ins.
3. **Reuse beats new physics.** Several strong directions mostly reuse validated engine parts:
   - the IEC 60076-7 thermal model (validated, not yet in a lab), for heat + EV loading;
   - CML/CI reliability metrics (already in `sim.ts`), for SAIDI/SAIFI + FLISR;
   - the three.js equipment kit plus the SEC dimensions, for the 3D explorer;
   - the power flow, for cable voltage drop and PV.
4. **Some ideas collide with earlier "will not do" decisions** (REPORT §8):
   - harmonics simulation beyond the PF card;
   - computed IEC 60287 ampacity;
   - numeric shock risk;
   - power-flow studies as a product feature.

   The ranking below works around each one. Reversing any of them needs an explicit new D-entry.
5. **Identity.** Keep the «تيّار» brand. Grow from two rooms to four or five «أجنحة» (wings) on one engine:
   - غرفة التحكم (control room);
   - المختبر (lab);
   - الميدان (field procedures);
   - المعرض (equipment explorer);
   - a learning map across all of them [D].

## 1. Baseline: what exists and what was decided (do not re-decide silently)

**Exists:**
- the game: Night Shift (training, daily, free play), Grading mode, the 2D and 3D night city;
- the career shell: RMU inspection in 3D, SLD design review, SCADA/RTU points, codex, certifications;
- labs `idmt`, `sc`, `3ph`;
- in the engine:
  - balanced power flow;
  - IEC 60909-path short circuit;
  - per-unit through Dyn11;
  - IDMT, fuse and grading;
  - IEC 60076-7 transformer thermal model (validated against Annex C/E);
  - reliability CML/CI per Ofgem and IEEE (golden-tested);
  - deterministic `dmath`;
- 831 Python cross-checks.

**Planned but not built:**
- `power` and `tx` (core five);
- labs 6–10 (`cable`, `pu`, `phasor`, `earth`, `motor`);
- ENGINE_VERSION bump;
- progress v2;
- LV cable Z0;
- Heatwave mode (needs LV transfer);
- persistent home district;
- case files (sag types, capacitor resonance, broken PEN).

**Explicitly out** (REPORT §8, PLAN §3.5):
- power-flow studies as a feature, transients, arc flash;
- harmonics simulation beyond the PF info card;
- computed IEC 60287 ampacity;
- numeric shock risk from IEC 60479;
- accounts, servers, AI, telemetry;
- leaderboards and streaks as the main loop;
- locked lessons;
- official exam-prep claims and SCE/Qiyas branding.

**Simplification that limits new topics:** the network is solved balanced per phase, with no LV phase-by-phase loads (LIMITS §1). Anything about single-phase PV or EV imbalance, or broken PEN, needs a new 4-wire LV model.

## 2. Audiences in KSA (public evidence only)

| Audience | Evidence | What they need from Tayyar | Status |
|---|---|---|---|
| **EE students (final years)** | Programme pages show tens to low hundreds per university, for example UQU EE 360 enrolled and 87 new in 1445; KAU Power & Machines 214 enrolled (2026). There is no national total. | Concept repair (P/Q/PF, three-phase, transformer, per-unit); worked examples; English terms next to Arabic, because FE and Jahiziyah are in English | [S] figures; national total **unknown**. REPORT §3.4 already forbids publishing a national estimate |
| **New graduates hired by utilities and contractors** | 25 % Saudization of engineering professions from 21 Jul 2024 (firms with ≥ 5 engineers); a later HRSD item says 30 % across 46 engineering professions, date unclear. Graduate programmes exist with SEC partners (e.g. an Elsewedy 1-year programme "in collaboration with SEC" for 2023–25 graduates). SEC once reported > 23,000 Saudi engineers and technicians running its system (undated). | Field context: RMU anatomy, switching sequences, why interlocks exist, reading SLDs, distribution specs (SDMS), PV/EV connection rules | [S]; 30 % date **[U]** |
| **Manufacturer staff** (switchgear, transformers, pillars) | Localisation push: Invest Saudi lists opportunities for LV, MV and GIS switchgear assembly; local makers of distribution transformers, unit substations and MV switchgear; SEC's 2024 "first locally manufactured smart RMU". | Equipment anatomy (3D explorer), how the product is used in the network, test and rating meaning (kA·s, IAC, vector group, losses) | [S]. **Employer caution:** no manufacturer material may be used. Generic SEC public specs only |
| **Technicians** (SEC institutes, National Power Academy, TVTC, Energy & Water Academy) | The National Power Academy (SEC co-founded) trains with a job on graduation; HRDF signed with the Energy & Water Academy (2025) for electricity, electromechanical maintenance and OSH. No TVTC curriculum page was found. | Safe procedures, the meaning of the indicators they see (FPI, flags, gauges), LV fuses, metering, Arabic-first | [S]; TVTC curriculum **not found [U]** |
| **Engineers preparing for SCE professional classification or FE** | 34,440 SCE-registered EEs (REPORT §3.4); NCEES FE runs in KSA | Honest outline-linked practice only; never "exam prep" | [V] in REPORT |

**Design consequence [D]:** the current start-mode choice (طالب · جديد في التوزيع · مهندس) should gain «فنّي» (technician), with a procedure-first path that is light on maths. This is the audience the field-procedure wing serves best.

## 3. Topic areas: value, simulator, physics, existing tools, gap

Effort scale (relative to this project's measured pace; one lab = spec, engine, Python cross-check, review, UI):
- **S**: under half a lab round;
- **M**: about one lab round;
- **L**: two or more rounds, or a new engine model.

| # | Topic | Learning value (who) | What the sim/visual shows | Physics complexity / engine | Existing free tools | Gap Tayyar fills |
|---|---|---|---|---|---|---|
| T1 | **AC power & PF** (`power`) | Very high, students: M1–M3 grade-A/B misconceptions | Waveform + phasor + power triangle + meter; capacitor sweep to the SEC 0.95 lagging rule (Code 2026) | Low; `threephase.ts`, complex math present | PhET CCK: AC (no phasor or PF); FahadApp PF lab (no phasor, online, ads) | Linked representations, Arabic-first, offline; already specified |
| T2 | **Transformers** (`tx`): losses, regulation, taps, vector groups, parallel operation | High, students + new grads + manufacturers | OC/SC test derivation; efficiency peak; Dyn11 clock; **parallel pair**: circulating current from unequal taps or uk, and a forbidden vector-group mismatch (Dyn11 ‖ Dyn1 → 60° shift) | Low–medium; per-unit + Dyn11 exist; parallel operation is a 2-source loop in `powerflow` | No free browser simulator found for parallel operation or vector groups (only MATLAB examples and vendor PC software) | Clear gap; the SEC 300–1500 kVA presets are already in research/12 |
| T3 | **Cable sizing, ampacity, voltage drop** | High, new grads (connection design), students (FE 10.B VD) | Feeder with load slider: voltage profile along the cable against the ±5 % band (Code 2026); loading against ampacity; derating factors (ground temperature, grouping) as multipliers | Medium. VD from `powerflow` exists. **Ampacity is tabulated and derated, not computed IEC 60287** (decision kept) | Many calculators (BS 7671/IEC apps, some Arabic), but black-box, unvalidated, not teaching | Teaches why; links to the game `overload` kind; ampacity 278/285 pick pending (U13) |
| T4 | **Earthing & step/touch** (IEEE 80 concepts) + **LV earthing systems** | Very high for safety; M8 neutral ≠ earth held by 88 % (grade A) | Fault path animation TN-C-S (SEC functional arrangement), TT; broken PEN; GPR and touch/step as a ground-surface potential map (concept) | Medium–high. Needs `earthing.ts` and a 4-wire LV model. IEEE 80 tolerable-voltage formulas (0.116/√t for 50 kg; 1000 + 1.5·Cs·ρs) are public in secondary form, but they are a **numeric shock criterion** | ELEK free touch/step calculator; a hobby IEEE 80 tool; Bentley XGSLab (free for academics, desktop) | Concept-first, Arabic, linked to the NER fault the game already has. **High correctness and safety risk** (§6) |
| T5 | **Power quality / harmonics** | Medium; mostly advanced students, industrial | Spectrum ↔ waveform; THD; true PF vs displacement PF; capacitor resonance hr ≈ √(Ssc/Qc) | Medium–high (harmonic load flow). Ruled out beyond the PF card (REPORT §8) | PhET *Fourier: Making Waves*; MATLAB demos; commercial (Danfoss, EasyPower) | Small gap for distribution practice; resonance case file is already on ROADMAP §11 |
| T6 | **Reliability indices** (SAIDI/SAIFI/CAIDI, CML/CI) | High for utility new grads; SEC reports SAIDI −17 % and SAIFI −19 % in 2024 | Same fault, three restorations (manual, remote switching, automatic FLISR): customer-minutes bar per step; IEEE 1366 vs Ofgem rule | **Low; already in `sim.ts` and golden-tested** | Textbook examples only | Strong reuse; ties the game score to the utility KPI |
| T7 | **Rooftop PV on LV/MV feeders** | High and timely: SERA framework updated Nov 2026 (up to 50 MW self-consumption; tiers 1–11 kW notify, 11–50 kW study, 50 kW–2 MW network impact assessment) | LV feeder from a mini-pillar: noon PV against load → voltage rise, reverse flow through the transformer; Q(V) droop (SEC defaults V1 0.90, V2 0.95, V3 1.05, V4 1.10 Vn; Qmax ≈ 0.33 Pn); interface protection 27/59/81 and the 300 s reconnection window; 16 A phase-imbalance rule; **backfeed hazard to crews** | Medium for a balanced 3φ approximation (power flow with negative load); **L** for single-phase imbalance (needs 4-wire LV) | No browser educational tool found: research nomogram, Jupyter tutorials, PowerFactory plug-in, NREL Python tools | Clear gap; numbers from SEC public PV standard v3.2 [V] |
| T8 | **EV charging load** | Medium–high, timely: EVIQ target 5,000 fast chargers at 1,000 sites by 2030; SEC "EV charging gate" connection platform | Evening EV + AC peak on a 500/1000 kVA unit; hot-spot temperature and ageing (IEC 60076-7); smart vs dumb charging | **Low–medium: thermal engine validated**; EV profiles are [A] | NREL and academic papers; no Saudi residential-feeder study with summer derating found | Unique: summer-heat transformer ageing + EV, Arabic, offline |
| T9 | **MV switchgear / RMU anatomy, switching sequences, interlocks** | Very high, new grads + technicians + manufacturer staff | 3D RMU: load-break switch, earthing switch, fuse-switch, cable compartment, interlocks (earth switch ↔ main switch, door ↔ earth); state machine refuses unsafe steps and **explains why**; SEC flags (ON red, OFF green, EARTH yellow) | Low physics (topology + interlock logic); `topology.ts`, 3D RMU and SLD exist; facts in research/15 (32-SDMS-01/-04/-13, IEC 62271-200/-102/-105) | Commercial VR (GE, Program-Ace, Russelectric); research VR (ESOPE-VR, ManeVRa) | Free, offline, Arabic, generic; none at RMU level for free |
| T10 | **Metering** (kWh/kvarh, CT-metered RMU, smart meters) | Medium; SEC installed > 10 M smart meters | CT ratio and burden; metered RMU (32-SDMS-02); kvarh and PF billing | Low | Vendor docs | Fold into T1/T2 as screens, not a lab [D] |
| T11 | **SCADA / DMS / FLISR automation** | High for utility engineers: automated RMU specs 32-SDMS-11, smart RMU 32-SDMS-13 (RTU + modem for the distribution automation system); SEC smart-grid contracts (~US$720 M, 60,000 devices; date **[U]**) | Select-before-execute (already in game), RTU points, FLISR timeline; comms loss | Low; reuses sim + RTU points | None free at the distribution level | Merge with T6 into one «الأتمتة والموثوقية» lab [D] |
| T12 | **LV networks & fuses** | Medium–high, technicians | Mini-pillar (31-SDMS-02A Rev 2.3: NH size 2, 200 A gG fuse rails); fuse–MCB discrimination; LV fault loop impedance; why a far-end LV fault may not blow the fuse | Medium; needs LV cable Z0 (PLAN §11 open) and gG curves (only gate points allowed per LIMITS) | Calculators | Good, but blocked by LV Z0 and fuse-data limits |
| T13 | **Substation layouts** (package unit substation 56-SDMS-01, MV/LV room) | Medium | 3D walk-through: transformer, RMU, LV panel, clearances, earthing bar | Low physics; 3D cost | Vendor brochures | Part of the 3D explorer (T9 assets) |
| T14 | **Motor starting** (`motor`, planned) | Medium (industrial customers; voltage dip at connection) | DOL vs soft start; RVC limits (Code 2026 MV 3–5 %) | Medium; planned lab 10 | Calculators | Keep as planned |

## 4. Experience formats beyond labs

| Format | What it is | Evidence / precedent | Fit, risk | Effort |
|---|---|---|---|---|
| **Guided field procedures «الميدان»** | Step-by-step generic procedures on the 3D RMU and SLD: disconnect → secure → prove dead → earth → barrier (EN 50110-1 "five rules" as given in secondary sources); a switching schedule; phasing before closing a ring (research/07 §3.7). Wrong steps are refused, with a reason. | EN 50110-1 rules in DEHN, ABB and SEW secondary sources [S]; UK DNO manual (research/07, [V]); SASO "Control of Hazardous Energy" document exists (title page only, [S]); VR trainers show the format works commercially | Highest value for technicians and new grads. **Safety-critical wording** (§6). Must say «إجراء عام تعليمي — اتبع تعليمات جهة عملك» | M |
| **3D equipment explorer «المعرض»** | Rotate, open and cut away an RMU, a package substation, an ONAN transformer (tap changer, conservator), a mini-pillar, a cable joint; each part links to a codex card and a lab | `src/three` already builds the RMU and unit substation to SEC dimensions; SEC specs public | Low physics risk; must stay **generic**: no vendor geometry or logos | M |
| **Scenario campaigns** | Linked shifts across a "home district" over days: PV growth, a heatwave, EV adoption, a new automated RMU. Each episode opens a lab | ROADMAP v1.x item 1 (persistent district) and case files | Builds on the existing game; keep the replay hash rules (U11) | M–L |
| **Learning map / path «الخريطة»** | Skills graph across labs, game feats and procedures; mode-specific routes (طالب / جديد / مهندس / فنّي); nothing locked | PLAN already has a skill model and modes | Low risk; makes "a bigger platform" navigable | S–M |
| **Spaced review** | Seeded quiz items from all labs resurfaced at expanding intervals; interleaved | Spacing g ≈ 0.50–0.74 in general meta-analyses, but only g ≈ 0.28 in mathematics, and the STEM effect is inconsistent (Bego 2024) [S] | Cheap; claim nothing about effect size | S |
| **Daily / challenge modes** | Daily lab puzzle (e.g. "grade these two relays", "size this capacitor", "find the safe switching order"); seeded, same for everyone, local result only | Game daily already exists (7 conditions); digital game-based STEM learning g ≈ 0.62 vs conventional (Gui 2023) [S] | No leaderboards or streak pressure (REPORT §8) | S |

## 5. Ranked top 10

Ranking criteria (my weighting [D]):
- learner value and audience breadth, 30 %;
- gap versus free tools, 20 %;
- reuse of the validated engine, 20 %;
- correctness and safety risk (inverse), 20 %;
- Saudi timeliness, 10 %.

| Rank | Direction | Effort | Engine dependencies | Main risks (correctness / safety) | Why this rank |
|---|---|---|---|---|---|
| **1** | **`power` lab: AC power & PF (+ phasor opening screen, metering screen)** | M | `threephase.ts`, complex math; new numpy cross-check (E2.1–E2.3 planned) | Low. Tariff PF threshold 0.90 unverified (U8): use Code 2026 0.95 only | Specified; strongest misconception evidence; exam outline badges; completes the student path |
| **2** | **`tx` lab, extended**: losses, regulation, efficiency, Dyn11 clock, **taps and parallel operation** (circulating current; vector-group mismatch shown as forbidden) | M (+S for parallel) | per-unit, Dyn11, `powerflow` for the loop; `thermal.ts` for a loading aside | Medium. SEC uk/P0/Pk from research/12 to re-check (U1). The parallel-operation demo must label the circulating current as model output | Specified; no free browser tool for parallel operation or vector groups; serves manufacturers too |
| **3** | **Field procedures wing «الميدان»**: RMU anatomy + interlocks + generic switching schedule + five safety rules | M | `topology.ts`, 3D RMU, SLD renderer, SCADA select-before-execute; **no new physics** | **High safety risk if wording implies authority.** Generic only; source each step; "not a substitute for employer rules and training"; never show an unsafe shortcut as acceptable | Biggest unmet need for technicians and new grads; only commercial VR exists |
| **4** | **Heat + EV transformer loading** (Heatwave-lite lab): AC + EV evening peak, hot-spot, ageing, smart charging | S–M | **`thermal.ts` (validated IEC 60076-7)**, ambient profiles | Medium. EV and AC load profiles are [A] and must say so; SEC thermal parameters already sourced | Cheapest new lab with high reuse; timely (EVIQ 2030); prepares the Heatwave mode |
| **5** | **`cable` lab**: voltage drop, loading, derating; unlocks the game `overload` «لماذا؟» kind | M | `powerflow`; tabulated ampacity + derating factors | Medium. 278 vs 285 A owner pick (U13); no computed IEC 60287 | Planned lab 6; closes the third «لماذا؟» kind; FE 10.B partial |
| **6** | **Reliability & automation lab**: SAIDI/SAIFI/CAIDI/CML; manual vs remote vs FLISR on the same fault; automated and smart RMU (32-SDMS-11/-13) | S–M | **`sim.ts` CML/CI (golden-tested)**, RTU points, existing scenarios | Low. Do not quote SEC absolute SAIDI (not found; only −17 % and −19 % in 2024) | Very high reuse; links game score to the utility KPI |
| **7** | **Rooftop PV lab** (balanced first): voltage rise, reverse flow, hosting limit, Q(V), interface protection, backfeed safety; the SERA 2026 tiers as an info card | M (balanced); **L** with single-phase imbalance | `powerflow` with negative loads; later a new 4-wire LV model | Medium–high. The SERA 2026 framework is reported by pv-magazine; the official text was not read **[U]**. SEC v3.2 dates from 2020 and may have been superseded **[U]**. Backfeed is a safety message | Clear gap; Saudi-timely; well sourced from SEC v3.2 |
| **8** | **Learning map + spaced review + daily lab challenge** (platform layer and new «فنّي» mode) | S–M | progress model (skills), quiz templates, seeded RNG | Low. No learning-effect claims | Makes a bigger app coherent; cheap |
| **9** | **3D equipment explorer «المعرض»**: RMU, unit substation, transformer, mini-pillar, cable joint, LV panel | M | `src/three` kit; codex | Low–medium. Generic geometry only (no vendor designs; employer rule); bundle budget on mid-range phones (U6) | Strong visual identity for "the platform"; serves manufacturers and technicians |
| **10** | **`earth` lab**: neutral ≠ earth, TN-C-S vs TT fault paths, broken PEN, GPR and step/touch **concept** | M (concept); L (with a numeric IEEE 80 criterion) | NER SLG from `shortcircuit.ts`; new `earthing.ts`; 4-wire LV for broken PEN | **High.** A numeric tolerable-voltage criterion conflicts with "no numeric shock risk" (REPORT §8): this needs an owner decision. The Saudi LV earthing name is inferred (U15) | Grade-A misconception (88 %) but the highest correctness and safety exposure; ship concept-first |

**Just outside the top 10:**
- harmonics / PQ: L, ruled out beyond the PF card; PhET Fourier covers the basics;
- LV fuses & discrimination: blocked by LV Z0 and fuse-curve limits;
- `motor`: planned;
- `pu` / `phasor` as standalone labs: already inside `sc` and `power`;
- substation layout: inside the explorer;
- scenario campaigns: M–L, after ranks 4, 6 and 7 exist, because each campaign episode needs them.

**Suggested sequence [D]:** 1 → 2 (finish the core) → 8 (map, cheap) → 4 and 6 (high reuse) → 3 → 5 → 7 → 9 → 10.

## 6. Cross-cutting risks and guard-rails

- **Safety wording (ranks 3, 7, 10).**
  - Procedures are generic and educational.
  - Every step cites a public source (EN 50110-1 via secondary sources, UK DNO manual, IEC 62271-200 interlocks, SASO hazardous-energy document).
  - Every procedure screen says it does not replace employer rules or authorised training.
  - Never present "proving dead" or earthing as optional.
  - Backfeed from PV and generators must appear in every isolation procedure once PV exists.
- **Employer and IP.**
  - SEC public specs (SDMS) are fine and already used.
  - No manufacturer drawings, catalogue geometry or internal procedures; the owner's employer context makes this stricter (README "Sources").
  - Generic 3D only.
- **Standards drift.**
  - The SERA framework changed in Nov 2026.
  - SEC PV standard v3.2 is from 2020.
  - Saudization is 25 % or 30 %.

  Each needs a dated source chip and a re-check before release.
- **Decisions to revisit explicitly.**
  - numeric touch/step criterion (rank 10);
  - balanced-only LV (ranks 7 and 10);
  - "power-flow studies out": PV and EV labs are fixed teaching feeders, not study tools; say so in LIMITS.
- **Scope creep and quality.** The ship rule (spec, gates, links, Python cross-check, independent review) should stay per lab. A broader platform with half-validated labs would erode the "why trust it" story, which is the product's main differentiator.
- **Bundle and offline.** 3D explorer assets and more labs: lazy-load per wing and keep the current bundle budgets (gate 8).

## 7. Identity note: «تيّار» as a broader platform [D]

- Keep the name and the one-engine promise. Restate the tagline as a platform covering the whole distribution chain, from the 13.8 kV feeder to the meter.
- Navigation: tabs stay few, with wings inside them:
  - غرفة التحكم (game, campaigns);
  - المختبر (labs by topic family: أساسيات AC · المحوّلات والكابلات · الأعطال والحماية · الشبكة الحديثة PV/EV/أتمتة);
  - الميدان (procedures + المعرض explorer);
  - الموسوعة (codex + map).
- U10 (hallway test of section names) applies again to any new wing names.

## 8. Uncertain items to resolve

| # | Item | Why it matters | How to resolve |
|---|---|---|---|
| X-U1 | SERA Nov 2026 self-consumption framework: official text, effective date, LV/MV thresholds | PV lab info card | Read the SERA/SPA release text; until then cite pv-magazine [S] |
| X-U2 | Whether SEC "Technical Standards for small-scale PV" v3.2 (3 Mar 2020) is still current | PV numbers (Q(V), 27/59/81 ranges, 300 s, 16 A) | Check the SEC site for a newer version |
| X-U3 | SEC absolute SAIDI/SAIFI values | Reliability lab context | SEC annual or ESG report, SERA annual report; until then use only relative changes |
| X-U4 | Saudization rate in engineering: 25 % (Jul 2024) or 30 % (date unknown) | Audience text only | HRSD decision text |
| X-U5 | TVTC electrical curriculum content | «فنّي» mode content | TVTC catalogue (not found by search) |
| X-U6 | SASO "Control of Hazardous Energy" content | Field-procedures sourcing | Read the full PDF (only its title was seen) |
| X-U7 | EV and AC load profiles for KSA residential feeders | Rank 4 lab | Public studies (none Saudi-specific with summer derating found); label [A] |
| X-U8 | IEEE 80 formulas used only from secondary sources | Rank 10 | Owner decision whether a numeric criterion is shown at all |
| X-U9 | EN 50110-1 exact wording of rules 4–5 (sources differ: "earth and short-circuit" vs "cover adjacent live parts") | Rank 3 | Use the standard order as listed by DEHN/ABB (5 rules incl. both) and label it secondary |

## 9. Sources

Saudi regulation and utility:
- SEC, *Technical Standards for the Connection of small-scale solar PV systems to the LV and MV Distribution Networks of SEC*, v3.2, DNV GL, 3 Mar 2020 [V: §6.8–6.9 read] — https://www.se.com.sa/-/media/sec/Business/Procurement/10SECStandardsfortheconnectionofsmallscalesolarPVv312Clean.ashx
- pv-magazine, "Saudi Arabia expands self-consumption rules to 50 MW", 23 Nov 2026 [V article; regulation itself not read] — https://www.pv-magazine.com/2026/11/23/saudi-arabia-expands-self-consumption-rules-to-50-mw/
- ESMAP RISE copy of the ECRA Small-Scale Solar PV regulatory framework (403 on fetch) [S] — https://rise.esmap.org/data/files/library/saudi-arabia/Renewable%20Energy/Kingdom%20of%20Saudi%20Arabia_Regulatory%20Framework%20for%20Small-%20Scale%20Solar%20PV%20Systems.pdf
- ERRA presentations (Almutairi 2024; Alotaibi 2023) [S] — https://erranet.org/wp-content/uploads/2024/03/Almutairi_Saudi-Arabia_Support-Schemes_Istanbul_2024.pdf ; https://erranet.org/wp-content/uploads/2022/12/Alotaibi_Regulatory-Aspects-for-Renewable-Energy-for-Self-Consumption_ERRA_RE-COM_Oct_2023.pdf
- Shamsi portal news [S] — https://www.eqmagpro.com/saudi-authority-launches-shamsi-to-evaluate-feasibility-of-solar-pv-systems-in-homes/
- SEC FY2024 results (SAIDI −17 %, SAIFI −19 %) [S] — https://www.se.com.sa/-/media/sec/Investors/Earning-Reports/earnings-release-updated-fy-2024.ashx ; https://www.arabianbusiness.com/industries/energy/saudi-electricity-company-sees-revenue-surge-18-to-23-6bn ; https://www.alwatan.com.sa/article/1162012
- SEC 10 M smart meters [S] — https://www.arabnews.com/node/1842396 ; https://english.aawsat.com/home/article/2916411/saudi-electricity-company-installs-over-10m-smart-electric-meters
- SEC automated/smart RMU specs and news [S; 32-SDMS-13 read in research/15] — https://www.se.com.sa/-/media/9BEF53D749EA47DFBFDA74CC331DCE8A.ashx ; https://www.se.com.sa/en/news/corporatenews/corporatenews17 ; https://www.scribd.com/document/611761079/32-SDMS-11-Rev-1
- SEC smart-grid contracts (~US$720 M) [S, date unclear] — https://www.arabnews.pk/node/2216081/business-economy
- SEC mini-pillar 31-SDMS-02A Rev 2.3 (NH size 2, 200 A gG) [S] — https://www.scribd.com/document/704798746/31-SDMS-02A-R2-2023
- EV charging regulation and EVIQ targets [S] — https://saudigazette.com.sa/article/624140/SAUDI-ARABIA/Energy-Ministry-Regulatory-preparations-complete-for-rollout-of-EV-charging-stations ; https://thenationalnews.com/business/economy/2023/10/09/saudi-arabia-sets-up-new-ev-infrastructure-company-and-plans-5000-chargers-by-2030 ; https://momah.gov.sa/sites/default/files/2023-06/technical-requirements-for-electric-vehicles-charging.pdf ; https://zawya.com/press-release/companies-news/eviq-launches-its-first-highway-ev-charging-station-at-sasco-aljazeera-on-riyadh-qassim-highway-mahm5xig
- Saudi EV studies [S] — https://www.mdpi.com/2032-6653/13/5/84 ; https://www.frontiersin.org/articles/10.3389/fenrg.2024.1396899/full ; https://arxiv.org/pdf/2411.09990.pdf ; https://research-hub.nrel.gov/en/publications/distribution-service-transformer-loading-analysis-with-ev-grid-in/
- SASO, *Occupational safety and health — The Control of Hazardous Energy* [S, title only] — https://saso.gov.sa/en/Laws-And-Regulations/public_multimedia/Documents/Occupational-safety-health-The-Control-of-Hazardous-Energy.pdf
- HRSD OSH industrial hazards guide (2025/26) [S] — https://www.hrsd.gov.sa/sites/default/files/2026-03/dlyl-astrshady--dlyl-almkhatr-alsna-yt-almt-lqt-balslamt-walsht-almhnyt--wkyfyt-alt-aml-m-ha-anjlyzy.pdf

Audiences:
- HRSD engineering Saudization guide and news [S] — https://hrsd.gov.sa/en/knowledge-centre/decisions-and-regulations/regulation-and-procedures/21012024 ; https://www.saudigazette.com.sa/article/644339/SAUDI-ARABIA/Saudi-Arabia-to-implement-25-nationalization-of-engineering-professions-starting-Sunday ; https://gulfnews.com/world/gulf/saudi/saudi-arabia-raises-saudisation-targets-in-engineering-and-procurement-professions-1.500398145
- National Power Academy [S] — https://saudipedia.com/en/national-power-academy
- HRDF and Energy & Water Academy [S] — https://hrdf.org.sa/en/media-center/news/general/hrdf-supports-nationals-in-electricity-services/
- SEC workforce (> 23,000 Saudi engineers and technicians) [S, undated] — https://arabnews.pk/node/1193426 ; https://www.zawya.com/en/business/saudi-electricity-company-plans-to-increase-jobs-for-nationals-dkmnox3q
- Graduate programme with SEC (Elsewedy) [S] — https://www.founditgulf.com/job/construction-engineer-graduate-program-elsewedy-electric-power-systems-projects-saudi-arabia-52974861
- University EE enrolment pages [S] — https://uqu.edu.sa/en/ee/19440 ; https://kau.edu.sa/programs/electrical-engineering-power-and-machines-bachelor-of-science
- Localisation [S] — https://investsaudi.sa/en/sectors-opportunities/energy/localization-of-mv-switchgear-production ; https://investsaudi.sa/en/sectors-opportunities/energy/localization-of-low-voltage-switchgear-production

Existing tools (gap analysis):
- PhET CCK: AC virtual lab; Fourier: Making Waves [V listing] — https://phet.colorado.edu/en/simulations/circuit-construction-kit-ac-virtual-lab ; https://phet.colorado.edu/en/simulations/fourier-making-waves
- Falstad / CircuitJS (single-phase transformer, no saturation) [S] — https://www.falstad.com/circuit/e-transformer.html ; https://lushprojects.com/circuitjs/
- Transformer parallel/OLTC tools (MATLAB, vendor PC software) [S] — https://in.mathworks.com/help/sps/ug/oltc-regulating-transformer-phasor-model.html ; https://www.a-eberle.de/en/?p=58841 ; https://www.energyadvice.lt/en/parallel-operation-of-electrical-power-transformers/
- Earthing tools: ELEK free calculator; IEEE 80 formula summaries [S] — https://elek.com/resources/free-electrical-calculators/touch-step-voltage-calculator/ ; https://elek.com/articles/safety-limit-calculations-to-ieee-and-iec-standards ; https://ewh.ieee.org/cmte/substations/scm0/Chicago%20Meeting/Conference%20PDFs/tutorial%20handouts/Colloquium/Grounding%20Guide%2080%20-%20Garrett.pdf ; https://www.bentley.com/products/xgslab
- Harmonics demos [S] — https://www.mathworks.com/matlabcentral/fileexchange/69072-power-quality-harmonic-interactive-demo
- PV hosting-capacity tools (research and plug-ins) [S] — https://ui.adsabs.harvard.edu/abs/2022IJEPE.13407409C/abstract ; https://github.com/Team-Nando/Tutorial-DERHostingCapacity-3-VoltWatt_LV ; https://actu.epfl.ch/news/project-results-pv-hosting-capacity-estimator-plug
- Cable apps (Arabic-capable calculators) [S] — https://apps.apple.com/sa/app/cable-calc/id1044306956?l=ar ; https://apps.apple.com/app/id6752301246
- Switchgear VR trainers [S] — https://link.springer.com/chapter/10.1007/978-3-031-37649-8_30 ; https://www.osti.gov/biblio/390039 ; https://dergipark.org.tr/tr/download/article-file/5208865 ; https://www.ge.com/news/reports/virtual-reality-heavy-lifting-grid-technicians-training ; https://catalog.program-ace.com/training/universal-products/hard-skills-training/1144
- Five safety rules (secondary) [S] — https://www.dehn-international.com/en/work-according-five-safety-rules ; https://www.manualslib.com/manual/2108300/Abb-Mns-Up.html?page=11

Pedagogy:
- Spacing and retrieval meta-analyses (Bego et al. 2024, IJ STEM Ed; citing Latimier 2021, Rowland 2014, Yang 2021) [S] — https://stemeducationjournal.springeropen.com/articles/10.1186/s40594-024-00468-5
- Digital game-based STEM learning meta-analysis (Gui et al. 2023) [S] — https://link.springer.com/doi/10.1186/s40594-023-00424-9
- Wang et al. 2022 [S] — https://link.springer.com/10.1186/s40594-022-00344-0

Project files used: README.md, PLAN.md, docs/LIMITS.md, docs/STATUS.md, docs/ROADMAP.md, research/REPORT.md, research/15, research/27 (canonical values), `src/engine/*.ts` headers.
