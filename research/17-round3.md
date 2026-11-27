# 17 — Round 3: protection settings, ATS, operator screens, SLD-review mistakes, city realism, build plan

Research date: 2026-11-27. Builds on `15-rmu-workshop.md` (round 1) and `16-integration-round2.md` (round 2). New source IDs are **[R17-xx]**. Earlier IDs (R15-xx, R16-xx, T12-xx, [KSA-xx]…) are reused as they are.

**Labels**
- **read**: I fetched the document and read the text, or viewed the page image for drawings and screenshots.
- **snippet-only**: I saw only a search-engine summary. Treat it as a lead, not a fact.
- **[assumption]**: my own engineering, design or effort judgment. It is not a sourced rule.
- **NOT FOUND**: I searched and found no public source.

No alfanar material was searched for, opened or cited. Two SEC control-centre case studies (R17-09, R17-10) name their system integrators. Neither integrator is the excluded company. They are cited only for what the screenshots show.

---

## 0. New sources

| ID | Document | URL | Status |
|---|---|---|---|
| R17-01 | Schneider Electric, *VIP40, VIP45 Electrical Network Protection Reference Manual*, NRJED311207EN 12/2011 (self-powered RMU transformer relay). Linked from the SE FAQ FA307960 | https://se.my.site.com/ckmContent/sfc/servlet.shepherd/document/download/069Kj00000jRlFQIA0 (FAQ: https://www.se.com/sa/en/faqs/FA307960/) | **read** (pdftotext, pp.36–42) |
| R17-02 | ABB, *Distribution Automation Handbook*, Section 8.2 "Relay Coordination", 1MRS757285 | https://library.e.abb.com/public/eccfd9ab4d23ca1dc125795f0042c8db/DAHandbook_Section_08p02_Relay_Coordination_757285_ENa.pdf | **read** |
| R17-03 | GE MiCOM P64x transformer protection manual, Chapter 9 "Current Protection Functions", printed p.208 (ManualsLib viewer p.232) | https://www.manualslib.com/manual/1208766/Ge-P642.html?page=232 | **read** (that single page) |
| R17-04 | D. Durand, *Overcurrent Protection & Coordination for Industrial Applications*, IEEE Continuing Education Seminar, Houston, 3–4 Nov 2015 (120 slides; 13.8 kV examples) | https://r5.ieee.org/houston/wp-content/uploads/sites/32/2016/01/2015-11-03-Overcurrent-Coordination-Industrial-Applications.pdf | **read** (slides 36–44, 68–75) |
| R17-05 | DEWA connection / substation guidelines (0.300 s grading margin, private-party incomer). Same lead as R16-09 | https://www.dewa.gov.ae/-/media/Files/Consultants-and-Contractors/2-4-1-Shams-Dubai/DEWAConnectionGuidelinesVersion21October2020-1.ashx | **snippet-only** (the server returns HTML to scripted fetches) |
| R17-06 | King Abdulaziz University research paper (Arabic) listing 13.8 kV time-discrimination ranges | https://admission.kau.edu.sa/Files/306/Researches/68283_40787.pdf | **snippet-only** (host unreachable, HTTP 502) |
| R17-07 | SEC **32-SDMS-12 Rev.1** (02/2021): App. 1 logic sheet p.38, App. 2 pp.47–49 (same file as R16-01) | https://www.se.com.sa/-/media/E742054DB54645AF84F457A6907A56C3.ashx | **read** (pages viewed as images at 110–500 dpi) |
| R17-08 | Internet Archive "available" API for the 32-SDMS-11 URL (R16-03) | https://archive.org/wayback/available?url=se.com.sa/-/media/D9C30CAF77514BA69A2FB8CB6E00E65D.ashx | **read**: `"archived_snapshots": {}` (no snapshot) |
| R17-09 | COPA-DATA success story, *Saudi Electricity Company: Transforming the electricity supply* (southern-region overhead switchgear automation, four control centres), with HMI screenshots | https://www.copadata.com/hubfs/Downloads/Success%20Stories/CD-CEE_SUS_SaudiElectricity2/SEC_AIOjami_SUS_final.pdf | **read** (text and screenshots) |
| R17-10 | COPA-DATA success story, *Saudi Energy: Enhancing electricity supply reliability* (RMUs and overhead lines, several control centres incl. Makkah), screenshots "© SE" | https://www.copadata.com/hubfs/Downloads/Success%20Stories/CD-CEE_SUS_Saudi_Energy/Success_Story_SE-EPSE_EN_final.pdf | **read** (text and screenshots) |
| R17-11 | Oracle Utilities Network Management System user guide, "Off-Nominal (Abnormal) Status Symbology" | https://docs.oracle.com/en/industries/energy-water/network-management-system/25021/nms-users-guide/NMS_USER_25021/02_Web_Workspace.03.058.html | **read** |
| R17-12 | Oracle NMS user guide, "Working with the Map" | https://docs.oracle.com/en/industries/energy-water/network-management-system/2601/nms-users-guide/NMS/28_FlexOps.29.05.html | **read** |
| R17-13 | Ministry of Municipalities and Housing (MOMAH), دليل إنارة الشوارع والميادين (*Street and Square Lighting Guide*), 41 pp. | https://momah.gov.sa/sites/default/files/2022-02/%D8%A3%D8%AF%D8%A7%D8%A9%20%D8%A7%D9%84%D8%A5%D8%B5%D8%AF%D8%A7%D8%B1%20%2B%20%D8%AF%D9%84%D9%8A%D9%84%20%D8%A7%D9%95%D9%86%D8%A7%D8%B1%D8%A9%20%D8%A7%D9%84%D8%B4%D9%88%D8%A7%D8%B1%D8%B9%20%D9%88%D8%A7%D9%84%D9%85%D9%8A%D8%A7%D8%AF%D9%8A%D9%86.pdf | **read** (text searched; see §5.1) |
| R17-14 | MENAFN, "Riyadh utilizes LED lamps in street lighting system", 2 Jan 2024 | https://menafn.com/1093849008/Riyadh-utilizes-LED-lamps-in-street-lighting-system | **snippet-only** |
| R17-15 | Royal Commission for **AlUla** (RCU), *External Lighting Requirements* (≤2700 K warm light) | https://www.rcu.gov.sa/getmedia/24cbc41d-cebb-4a11-a0fd-4f96b737d184/RCU-Public-Board-Resolution-External-Lighting-Requirements-ENG-Ver-0.pdf | **snippet-only**. The RCU here is AlUla, **not Riyadh** |
| R17-16 | SEC **SDCS-02** (Oct 2016), *Protective Barriers*, pp.4–5 (text) and p.12 (Fig. F drawing) (same file as R16-35) | https://www.se.com.sa/-/media/AB59562525674100A0CEC1185BCAFFE4.ashx | **read** |
| R17-17 | IVECO press release, "IVECO and Arabian Auto Agency supply 102 Eurocargo to Saudi Electricity Company", Riyadh, 7 Mar 2024 | https://www.iveco.com/africa-mideast-en/discover-iveco/press-room/Press-Releases-en/2024/IVECO-and-Arabian-Auto-Agency-supply-102-Eurocargo-to-Saudi-Electricity-Company-in-Saudi-Arabia | **read** |
| R17-18 | Arab News, "Saudi Electricity Co. launches new corporate identity — Saudi Energy" (27 Feb 2026, citing SPA) | https://www.arabnews.com/node/2634637 | **read** |
| R17-19 | three.js **r180** example list `examples/files.json` and the example sources named in Part 2 | https://raw.githubusercontent.com/mrdoob/three.js/r180/examples/files.json | **read** |
| R17-20 | three.js r180 `examples/jsm/lighting/TiledLighting.js` and `tsl/lighting/TiledLightsNode.js`; current docs page *ClusteredLighting* (dev branch, after r180) | https://raw.githubusercontent.com/mrdoob/three.js/r180/examples/jsm/tsl/lighting/TiledLightsNode.js ; https://threejs.org/docs/pages/ClusteredLighting.html | **read** |
| R17-21 | three.js r180 sources: `examples/jsm/postprocessing/EffectComposer.js`, `src/core/RenderTarget.js`, `src/constants.js`, `UnrealBloomPass.js`, `GTAOPass.js` | https://github.com/mrdoob/three.js/tree/r180 | **read** |
| R17-22 | web.dev, "WebGPU is now supported in major browsers" (Nov 2025) | https://web.dev/blog/webgpu-supported-major-browsers | **snippet-only** |
| R17-23 | three.js forum threads on point-light cost: "Point lights and performance, revisited"; "Performance when handling large number of lights in a city game" | https://discourse.threejs.org/t/point-lights-and-performance-revisited/49316 ; https://discourse.threejs.org/t/performance-when-handling-large-number-of-lights-in-a-city-game/11802 | **snippet-only** |
| R17-24 | A. Courrèges, "GTA V — Graphics Study", 2 Nov 2015 | https://www.adriancourreges.com/blog/2015/11/02/gta-v-graphics-study/ | **read** (through a summarising fetch; quotes checked against the page text it returned) |
| R17-25 | J. van Dongen, "Interior Mapping: A new technique for rendering realistic buildings", CGI 2008 | https://www.proun-game.com/Oogst3D/CODING/InteriorMapping/InteriorMapping.pdf | **read** (abstract and introduction) |
| R17-26 | web.dev case study, "Slow Roads" | https://web.dev/case-studies/slow-roads | **read** |
| R17-27 | Poly Haven public API: models, textures, HDRIs (category "night") | https://api.polyhaven.com/assets?t=models ; https://api.polyhaven.com/assets?t=hdris&c=night | **read** (licence CC0 per [14-graphics §3.1]) |
| R17-28 | ambientCG API v2: query "facade", query "decal" | https://ambientcg.com/api/v2/full_json?type=Material&q=facade&limit=30 | **read** (licence CC0 per [14-graphics §3.1]) |
| R17-29 | `InstancedMesh2` (agargaro/instanced-mesh), README | https://github.com/agargaro/instanced-mesh | **read** (MIT) |
| R17-30 | Quaternius, *Ultimate Modular Characters* pack | https://quaternius.com/packs/ultimatemodularcharacters.html | **read** (CC0, 11 characters, 24 animations) |
| R17-31 | Wikipedia, "Riyadh" (climate section and tables, 1991–2020 normals) | https://en.wikipedia.org/wiki/Riyadh | **read** (secondary) |
| R17-32 | Al-Monitor, "New 'architectural openness' remaking Saudi streets", Jul 2022 | https://www.al-monitor.com/originals/2022/07/new-architectural-openness-remaking-saudi-streets | **snippet-only** |

Reused without re-reading: R15-02 (32-SDMS-04 relay appendix), R15-03 (32-SDMS-13), R15-10 (IEC 62271-105), R16-01 (32-SDMS-12), R16-04 (WPD TP4B/3), R16-08 (ABB REJ603), R16-11 (TasNetworks), R16-12 (grey HMI), R16-14 (PcVue DNC), R16-33 (SEC layout drawings), R16-34 (SEC fence spec), T12-01 (SEC transformer spec; impedance 6 % above 500 kVA, `12-sec-distribution-transformer-spec.md` T12-h), and the budgets and asset lists in `14-graphics.md`.

---

# Part 1 — Round-2 open questions

## 1. Relay settings for a 1000–1500 kVA transformer tee-off, and grading margins

### 1.1 Public worked example (vendor, self-powered RMU relay) — R17-01, read

The Schneider VIP40/45 is a CT-powered relay "dedicated to protecting MV/LV transformers" in substations "without an auxiliary power supply" (p.~10).

- **One setting drives the whole phase curve.** "The I> set point is the only setting for this protection function. It should be set to a value higher than or equal to the rated current for the MV/LV transformer to be protected." (p.36)
- **The published worked example (p.39):** "Typically, the set point is defined at the setting immediately above the rated current … For a transformer 1 MVA - 11 kV/0.4 kV where In = 52.5 A: With the VIP 100 A, I> is set at 60 A. With the VIP 200 A, I> is set at 55 A."
- **Three zones built from I> (pp.37–38):**

| Zone | Range | Behaviour (quoted or close paraphrase) |
|---|---|---|
| Overload | 1.2–3.5 I> | Thermal model, "τ … defined at 10 minutes, typical value for MV/LV transformers"; asymptote 1.2 I> |
| "Secondary fault" | 3.5–20 I> | IDMT "FUSE" curve, "A '1/I³' slope to obtain a slope comparable with the LV or MV blown fuse curves". It integrates per IEC 60255-151 "to ensure discrimination between the VIP curve and an upstream protection relay" |
| "Primary fault" | > 20 I> | DT, instantaneous. "If the I> set point is set to a value higher than or equal to the rated current … this high set point, above 20 In, does not see faults at the secondary." Trip <20 ms (relay already powered) for currents >40 I>. An optional 30 ms minimum trip time exists for breaker breaking capacity |

  The FUSE-curve equation is an image and was not extracted.

- **LV circuit-breaker grading (p.38–39).** The "CB curve" adds a 600 ms minimum time between 8 I> and 20 I>, because the LV trip unit's short-time stage "is usually set with a DT time delay of 0.2 s to 0.4 s". Use it when the "minimum discrimination interval of 200 ms" to the LV breaker is not met. Leave it OFF with LV fuses.
- **Inrush (p.39).** Inrush peaks are "around 5 to 15 times the rated transformer current". With I> ≥ In the IDMT curve "will not be affected by the inrush currents". The relay measures the fundamental, and "the maximum current measured by the VIP during closing will be 35% of the inrush current peak value" (1/√2 for rms × 1/2 for removing the DC component).
- **Earth fault (pp.40–42).** DT element. Io> = 5, 8, 15, 25, 40, 70, 120, 200 A or OFF (200 A sensor version). to> = 0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8 or 1 s. **Second-harmonic restraint at a fixed 17 %** blocks EF during energisation. It "is always active". An optional 1 s "inrush current delay" exists.
- **Wake-up caveat (p.42, note 1).** On closing onto a fault, the trip time is the set delay plus the pick-up time, 15–120 ms for EF current >10 A. Below 10 A the pick-up time "can exceed the time interval that guarantees time discrimination with the upstream relay", so both relays may trip.

SEC context (round 1, read): the SEC RMU relay is 50/51 + 50N/51N. Phase IDMT must "coordinate with upstream IDMT and definite time delay relay", minimum pickup 0.1 In, with inrush restraint. Earth fault is DT 0.1–1.0 s. The relay must be "Naturally quicker than the MV protection device immediately upstream" (R15-02 App. 2.1–2.4).

### 1.2 Textbook / seminar worked example at 13.8 kV — R17-04, read

Slide 70 sets the primary relay for a **2.576 MVA, 13.8/0.48 kV, 5.75 % Z** transformer:
- "FLC = 2.576 MVA/(√3 x 13.8) = 107.8 A". "Relay PU must be ≤ 600% FLC". CT 200/5, setting 2.0 × CT → "PU = 2 x 200 = 400 A … 400 / 107.8 = 371% so okay" (US NEC 450.3(A) rule, slide 68).
- The secondary main breaker trip is "≤ 250% FLC".
- Transformer damage (withstand) curve per IEEE C37.91, "25 x FLC @ 2s" (slide 69).

Other points from the same slides:
- **LV phase-to-phase fault on a Δ-Y transformer (slide 71).** The primary sees 0.5 / 1.0 / 0.5 while the secondary sees 0.86. "A phase-phase fault on the secondary appears more severe in one phase on the primary." So "Setting the CTI based on a three-phase fault is not as conservative as for a phase-phase fault". The example CTI drops from 0.3 s to 0.25 s. This is the same case WPD calls "the most onerous" (R16-04 §4.1, 2:1:1).
- **LV phase-to-earth fault (slides 72, 75).** It appears as **58 % (1/√3)** phase current on the primary. "A secondary L-G fault is not sensed by the ground (zero sequence) devices on the primary (∆) side." So the HV earth-fault element of the tee-off relay **cannot** see LV earth faults. They are left to LV protection and the HV phase element.
- **Inrush (slide 73).** "Use of 8-12 times FLC @ 0.1 s is an empirical approach … (based on a 1944 AIEE paper)". "The inrush is not over at 0.1 s."
- **Instantaneous (50) element (slide 74).** It "should not trip due to the inrush or secondary fault current". It was common to use the asymmetrical secondary-fault current (1.6 × sym) for the pickup, "but most modern relays filter out the DC component".

### 1.3 High-set above the LV-fault current — R17-03, read

GE P64x, Chapter 9: on the transformer HV side "it is usual to apply a high set instantaneous overcurrent element in addition to the time delayed low-set". "Typically, this will be set to approximately **1.3 times the LV fault level**, so that it will only operate for HV faults." "A 30% safety margin is sufficient due to the low transient overreach". It "should remain inoperative during transformer energisation".

### 1.4 Grading margin (CTI)

| Source | Margin | Basis | Status |
|---|---|---|---|
| ABB DA Handbook (R17-02) | **DT stages: 150 ms** = 2 × 25 ms tolerance + 50 ms CB + 30 ms retardation + 20 ms safety. **IDMT: 360 ms** in the worked case (relay 1 at 4× setting, 1.0 s; E1 = 8 %, E2 = 14 % → 260 ms + 50 + 30 + 20). Formulas (8.2.2) and (8.2.3) | numerical relays | read |
| IEEE seminar (R17-04 slides 40–44) | **0.3 s** (field-tested EM relays) / **0.4 s** (hand-set), = 0.08 s breaker + 0.10 s disk overtravel + 0.12/0.22 s CT and relay errors. IEEE 242 (Buff Book) components 0.35 / 0.30 s. With a static relay downstream and an EM relay upstream, CTI 0.3 s; with static upstream, **0.2 s** | US industrial practice | read |
| VIP manual (R17-01) | **200 ms** minimum discrimination interval, VIP to LV breaker | vendor | read |
| DEWA (R17-05) | **0.300 s** between DEWA's end and the private party's panel, on maximum fault current | Dubai utility | snippet-only |
| KAU paper (R17-06) | 13.8 kV feeders about 0.35–0.61 s, busbars about 0.73–1.05 s (garbled extraction, attributed to a transmission company) | Saudi academic | snippet-only |
| **SEC margin between feeder relay and RMU tee-off, or customer incomer** | — | — | **NOT FOUND** |

### 1.5 Worked game example: SEC 1000 / 1500 kVA tee-off under the existing feeder relay [assumption]

This is my calculation with the game's own engine formula (`src/engine/protection.ts`, IEC SI: t = TMS × 0.14 / (M^0.02 − 1), M capped at 20).

**Inputs**
- 13.8 kV; transformer Z = 6 % (SEC, T12-h).
- Source 450 MVA (game parameter `SOURCE.skMVA`, labelled D).
- Feeder relay IEC SI, 400 A, TMS 0.1 (game `PROTECTION`, labelled A).
- Tee-off pickup 1.2 × In [assumption, VIP-style "first step above In"].

| Quantity | 1000 kVA | 1500 kVA | Basis |
|---|---|---|---|
| In (13.8 kV) | 41.8 A | 62.8 A | S/(√3·V) |
| LV 3-phase terminal fault, seen at HV (450 MVA source) | 672 A | 991 A | series MVA [assumption] |
| Same, infinite source (In / 0.06) | 697 A | 1046 A | |
| Inrush check point 10 × In for 0.1 s | 418 A | 628 A | R16-04 §4.1; R17-04 says 8–12× |
| Tee-off IDMT time at the LV fault, TMS 0.1 | 0.263 s | 0.265 s | engine formula |
| Tee-off IDMT time at 10 × In | 0.323 s (> 0.1 s, rides through) | 0.323 s | engine formula |
| Feeder relay time at the same LV fault | 1.34 s | 0.765 s | engine formula |
| **Margin feeder − tee-off** | 1.08 s | **0.50 s** | ≥ 0.36 s (R17-02) ✓ |
| High-set 50 = 1.3 × LV fault | ≈ 875 A | ≈ 1290 A | R17-03 |
| High-set above inrush 10 × In? | 875 > 418 ✓ | 1290 > 628 ✓ | |
| Feeder relay at a 10 kA HV fault | 0.227 s | 0.227 s | engine formula (M capped at 20) |

What the example shows:
- With TMS 0.1, the tee-off clears an LV terminal fault about 0.5 s before the feeder relay for 1500 kVA. That meets the ABB 360 ms IDMT margin and SEC's "quicker than upstream" rule.
- If the player sets **TMS 0.3** at 1500 kVA, the tee-off takes 0.79 s, which is **slower than the feeder** (0.765 s). The feeder breaker trips first and half the ring goes dark. This is a good in-game failure, sourced to R15-02 App. 2.1.1 and R17-02.
- If the high-set is set **below the LV fault level** (e.g. 600 A at 1500 kVA), an LV fault trips the tee-off instantly. The relay is then no longer "selective with the LV protection device" (R15-02 App. 2.1.2). The customer's LV fuses never get the chance to clear a fault on one outgoing LV way, so the whole substation goes dark instead of one street.
- Setting the high-set below the inrush level (e.g. 500 A at 1500 kVA) trips on energisation (R17-03, R17-04 slide 74).
- **Self-powered wake-up** [assumption based on R17-01 note 1]: when an HV-side fault is closed onto with a CT-powered relay, add up to 120 ms. The tee-off then needs 0.03 + 0.12 s against the feeder's 0.227 s, which leaves less than the ABB 150 ms DT margin. A feeder trip on "close onto fault" is therefore plausible. It makes a good advanced puzzle, and the game must label it as an inference.

---

## 2. SEC 32-SDMS-12 App. 2 ATS I/O; ATS delay; 32-SDMS-11

### 2.1 App. 2 pages 47–49 (R17-07, read as images)

**p.48: "DATA POINTS LIST FOR 2L1T SMART MRMU (LVL) with integrated ATS"** (columns Bay/Circuit, Point name, IOA, Remarks)

| Group | Points (IOA) |
|---|---|
| DO commands | Circuit1 (LBS) close/open (1); Circuit2 (TRx) close/open (5); Circuit3 (LBS) close/open (9); **COMMON "ATS SWITCH IN/OUT" (17)** |
| DI per circuit | close/open indication (11000 / 11001 / 11002); lock/unlock (1000 / 1002 / 1004); ground indication (1001 / 1003 / 1005); **"CVI (ATS voltage presence)" (2000 / 2001 / 2002)**, one per circuit including Circuit2 (TRx) |
| DI common | Remote/Local (11004, "Alarm"); Battery low 1008; Gas Low 1009; AC power fail 1010; Door open 1011; DC power fail 1012 ("Main DC power for charger/Circuit Breaker"); Motor CIRCUIT fail 1013 ("Regrouped information for all circuits (Spring charger, DC motor)"); RTU Self diagnostic 1277; EFI 1278; Protection Health 1279; Protection Trip Earth 1280; Protection Trip Phase 1281; Load Management operate 1283; **ATS SWITCH IN/OUT 2004; ATS TRIP (Act / Deact) 2005** |

**pp.47 and 49: "ANALOG INPUT (AI) MEASUREMENTS"** (the two pages carry the same table)
- Per circuit: I_A, I_B, I_C, I_N (Circuit1 13015–13018; Circuit2 13019–13022; Circuit3 13023–13026).
- S, P, Q per circuit (13057–13059, 13064–13066, 13068–13070). For the LBS circuits these are "Calculated from power factor and voltage value from TRx".
- Voltages only on Circuit2 (TRx): V A-B, B-C, C-A "Phase to phase" (13060–13062), V_N (13063), Power Factor 13067.
- Common: transformer external temperature "if available" (13100), internal temperature of RMU/SS (13101).
- Footnote: "**there is one circuit (LBS) has no measurements and it will be calculated in ADMS in control center (power flow)**".

**[assumption] Game use:** the operator's RMU detail screen should show exactly these points. The footnote is a free teaching moment: one ring circuit's current is *estimated* by the ADMS power flow, not measured. The game's power-flow engine can show it with an "estimated" badge.

### 2.2 ATS transfer delay

- App. 1 text (round 2, R16-01 p.41): close the healthy side "after a configurable time delay ('TO BE PROVIDE BY SEC')". **read**
- App. 1 logic sheet p.38 (R17-07, rendered at 500 dpi and cropped): both TON timers ("Delay Time") have the preset literal **`T#2s`** (IEC 61131-3 notation for 2 seconds). **read, from a low-resolution embedded image. The characters are legible but blurred.**
- **Interpretation [assumption]:** 2 s is the example or default value on SEC's own logic drawing. The binding value is set by SEC per site ("to be provided"). In the game, ship 2 s as the default, label it "SEC logic sheet example", and make it a parameter.
- Same sheet: interlocks are fed by "GAS PRESSURE LOW" and "MOTOR CIRCUIT FAIL" through NOT gates, named "SF6 GAS PRESSURE HELTHY – C7" and "MOTOR SUPPLY HELTHY – C8". "ATS at IN Position – C5". Opening is through a ≥1 (OR) block, closing through RS latch → TON → AND. **read**

### 2.3 32-SDMS-11

- Wayback: the availability API returns no snapshot for the SEC URL (R17-08). **NOT FOUND**
- A search for "32-SDMS-11" returned only unrelated consumer "smart ring" products. **NOT FOUND**
- Status unchanged from round 2: content still **NOT FOUND**. The R16-03 snippet stays a lead only.

---

## 3. Distribution control-centre HMIs (calibrating the look)

### 3.1 SEC / Saudi Energy screens (best local evidence; R17-09, R17-10, read)

**Southern-region SEC system (R17-09)**
- Four regional control centres and about 2,400 overhead switchgear sites integrated over 4G.
- "the default window is a geographical overview displaying the location and status of each asset". "When requiring more detailed information, … can dig deeper." The system "reports all failure incidents".

**Second deployment (R17-10)**
- RMUs and overhead lines; Makkah communications moved from SIM to fibre after Hajj congestion.
- The "system reports all failure events and stores them in a data log".

What the published screenshots show (my description of the images):

| Screen | What is visible |
|---|---|
| **Overview map** (R17-09 p.2, left) | Light-grey street map with clustered device icons. Header bar: system title, USER NAME / PROFILE, TIME / DATE, "CURRENT SERVER", "CONTROL AUTHORITY". Tool buttons: SNAPSHOT, ALARMS, EVENTS, NETWORK, HOME, SETTING. Right panel: the office name (e.g. "ASIR_BISHA_OFFICE") with a mini-map, a device list and a zoom slider. **Bottom row of tabs, one per district office** (HOME SCREEN, area overview, office names), with the active office in orange. **Alarm banner at the very bottom**: a large red "ALARM OVERVIEW" indicator, alarm rows with red icons, and an "Acknowledge" button |
| **Device detail** (R17-09 p.2, right) | Title "DEVICE DETAIL". Device path (area / office / device ID / station name), vendor and model. Panels: FEEDER_BRANCH / NODE; UPSTREAM_SIDE voltages R-S-T and N (kV); DOWNSTREAM_SIDE voltages; Current A/B/C/N; POWER P (kW), Q (kVAR), PF; a picture of the device; CB_STATUS; Control_Mode; Command Interlock; Latitude / Longitude; IP address. Right side: a filtered alarm list for that device with Acknowledge / Acknowledge All, and a small trend plot |
| **RMU/FTU faceplate** (R17-10 p.3, left) | Dark navy background. Device list on the left. Title with the device ID. Top tiles: Frequency (Hz), Total Power (kW), Power Factor, Current A (red when abnormal). "ONLINE / HISTORICAL TREND" chart (green line on black). Right column "STATUS / ALARMS" with round lamps: CLOSE STATUS, REMOTE MODE, LOCKOUT, CONTROL BLOCKED, FAULT INDICATOR A/B/C/N, SEF INDICATOR, GAS LOW ALARM, HIGH-CURRENT TRIP, VOLTAGE TRIP, FREQUENCY TRIP, FTU AC POWER LOSS, FTU BATTERY FAULT, FTU CHARGER ALARM, FTU MALFUNCTION ALARM, FTU DOOR OPEN. A red "REMOTE RESET" button. Bottom tabs with city/office names (Qassim West, Buraydah, Al Mithnab, Unayzah, Ar Rass) |
| **Alarm list** (R17-10 p.3, right) | Title "PCC ALARM MESSAGE LIST". Black background. Columns: time received, time cleared, time acknowledged, identification, text, variable name, value, user, computer, comment. Unacknowledged rows in red text, cleared in green, with small coloured status dots. Buttons on the right: Acknowledge, Acknowledge page, Acknowledge all, Confirm page acknowledgements; counters "Total" and "Not acknowledged". Filter / Save / Import / Export / Delete on top |

**Takeaways [assumption]:**
- Real SEC screens are dense, utilitarian and English-labelled. Their navigation is map → area/office tab → device detail. The alarm list is a separate full page, and a persistent alarm banner sits at the bottom.
- They do **not** follow the grey high-performance HMI style (R16-12); one variant uses a black/navy background.
- The game should borrow the *structure* (header with time / user / control authority; office tabs; bottom alarm banner; device detail with upstream/downstream V, I, P/Q/PF, CB status, control mode, command interlock; ack buttons). It should keep the calmer grey palette from round 2 for readability. Real SEC screens are proprietary, so **do not copy their art or use SEC logos** (see §5.3 on the rebrand).

### 3.2 Generic ADMS conventions (R17-11, R17-12, read)

- Oracle NMS (a widely sold outage/DMS product):
  - "The symbol for Switch C changes from **red (closed) to green (open)**, and a green circle appears around it to indicate that it is abnormally open." An abnormally closed switch is red with a red circle; partially abnormal is yellow with a yellow circle; per-phase colour blocks are green (open) / red (closed). (R17-11)
  - The same red-closed / green-open convention as SEC's field flags (R15-01 §5.4.1), so the game's colour language is consistent with both.
- Map highlighting: "yellow conductor signifies a patrolled section, pink signifies the probably/predicted extent of an outage, and **gray signifies a de-energized section**". "Predicted De-energized" and "Confirmed De-energized" highlights each "adds a glow". The selected object is "highlighted or outlined in yellow". (R17-12)
- Geographic, schematic and single-feeder views are switchable (Oracle map controls, search summary). **snippet-only**
- Control dialog with select → execute → confirm, and the user-rights symbol: see ZEE600 (R16-16, round 2). SEC's RTU rule "No more than one control point shall be selected at any given time" (32-SDMS-12 §5.1, text re-read in this round via R17-07; also R15-03 §5.1.4). **read**

**[assumption] Normal vs abnormal:** an "abnormal state" ring (a device not in its normal position, e.g. NOP closed) is worth adding to the game. It teaches the normal-open-point idea directly.

---

## 4. In-game "SLD review" mistakes with consequences

Each row: mistake → rule → source → what happens in the network model → label. "Consequence" is how the game should play it out. It is an [assumption] unless the source states the consequence itself.

| # | Mistake on the SLD / settings sheet | Rule broken | Source (status) | Consequence in the network | Label |
|---|---|---|---|---|---|
| M1 | Relay (50/51/50N/51N) drawn on a **ring LBS** | A switch "may be capable of making, but not breaking, short-circuit currents"; relay must trip a CB | IEV 441-14-10 via R15-15; R15-02 §4.5 (read) | Fault downstream is not cleared locally → grid-station feeder CB trips → whole half-ring dark; LBS shown with "operated under fault" damage flag | rule sourced; consequence [assumption] |
| M2 | Relay with **no CT** or **no trip path** (no trip coil / striker) | CT + relay supplied as one package; trip via striker and coil | R15-02 App. 2.8; R15-03 §4.5.9 (read) | Relay "operates" in the event log but CB stays closed → feeder CB trips (backup) | sourced rule; [assumption] consequence |
| M3 | **Fuse-switch tee-off** on a new SEC RMU | SEC specs require CB tee-off | R15-01 §5.3; R15-02 §4.5 (read) | Review rejected (non-compliant); if forced, no remote trip/status, no "Protection Trip" point in SCADA | sourced |
| M4 | Fuse-switch on a **>1500 kVA** transformer (private RMU) | Vendor/DNO limits 1500–2000 kVA, CB + relay above | R16-05 (1500 kVA, read); R15-19 (1600); R16-07 (2 MVA) | LV ph-ph fault not cleared in time (2:1:1 case) → transformer damage curve exceeded → transformer out for days | sourced limits (non-SEC); consequence [assumption] using R16-04 §4.1, R17-04 slide 69 |
| M5 | Tee-off **pickup below In** (e.g. 0.8 × In) | I> "higher than or equal to the rated current" | R17-01 p.36 (read) | Trips on evening peak/overload → customers off with no fault | sourced (vendor) |
| M6 | Tee-off **TMS too high**, slower than the feeder at the LV fault level (e.g. TMS 0.3 at 1500 kVA: 0.79 s vs 0.765 s) | Must be "quicker than the MV protection device immediately upstream"; margin ≥ 0.36 s (IDMT) | R15-02 App. 2.1.1; R17-02 (read) | Feeder CB trips first → half-ring outage, AC-fail alarms at every RMU, FLISR job created | sourced rule; numbers §1.5 [assumption] |
| M7 | **High-set below LV fault level** (< 1.3 × I_LVfault) | High-set ≈ 1.3 × LV fault so it operates only for HV faults | R17-03 (read); R15-02 App. 2.1.2 | LV fault on one outgoing way trips the whole substation instead of one LV fuse | sourced rule; consequence [assumption] |
| M8 | **High-set below inrush** / no inrush restraint | Must ride through ~10 × In for 0.1 s; 2nd-harmonic restraint | R16-04 §4.1; R17-04 slide 73–74; R17-01 p.40 (17 % H2); R16-08 (read) | Transformer trips every time it is energised (commissioning job fails; after an outage restoration fails) | sourced |
| M9 | Expecting the **HV earth-fault element to see an LV earth fault** (EF set as LV backup) | Δ-Y: secondary L-G fault "not sensed by the ground (zero sequence) devices on the primary (∆) side"; appears as 58 % phase current | R17-04 slides 72, 75 (read) | Player's "EF backup" never operates for LV earth faults; codex explains the delta | sourced |
| M10 | EF time > SEC range or EF set too sensitive with no H2 restraint | SEC EF DT 0.1–1.0 s; H2 restraint | R15-02 App. 2.4; R17-01 p.40 (read) | Out-of-range → review rejected; too sensitive → nuisance trip on energising | sourced |
| M11 | **CB not in the middle** / wrong circuit numbering | Tee-off in the middle; L–T–L = 1–2–3 | R15-01 §4.1.10; R16-01 §4.20 (read) | Review rejected; in the game, SCADA IOAs (Circuit2 = TRx) do not match the drawing → wrong device operated warning | sourced rule; consequence [assumption] |
| M12 | **Metering VT on the bus side** of the CB | VTs "at the feeder side of the circuit breaker" | R16-01 §4.15 (read) | Review rejected; metering continues to read voltage when CB is open (customer billed / "load" shown wrongly) | sourced rule; consequence [assumption] |
| M13 | **ATS without CVI on both sides**, or ATS allowed with gas low / motor fail | ATS needs voltage presence on the closing side; blocked by gas low and motor circuit fail | R16-01 App. 1 p.41; R17-07 p.38 (read) | ATS closes onto a dead (faulted) feeder → re-energises the fault → second feeder trips | sourced logic; consequence [assumption] (R16 §A3 caution) |
| M14 | **No EFI**, or EFI on the wrong (non-left) line feeder | EFI on the left-hand line feeder | R15-01 §5.12.2 (read) | Fault-location job loses one indication → longer patrol (more customer-minutes) | sourced rule; consequence [assumption] |
| M15 | Earthing switch with **no fault-making rating (E0)** | SEC earth switch must close onto a fault | R15-01 §5.2.2; R15-11 (read) | Closing earth onto a live/faulted cable → internal arc event, crew injured → job failed | sourced rule; consequence [assumption] |
| M16 | **Customer incomer without O/C + E/F CB**, or graded slower than the utility tee-off | Customer protection must operate first; 0.3 s (Dubai) | R17-05 / R16-09 (**snippet-only**); R16-05 (UK, read) | Customer-internal fault trips the utility CB (the utility's other customer on that RMU loses supply too) | snippet; label "Dubai practice"; SEC value NOT FOUND |
| M17 | Missing **interlocks** in the BOM (cable box, motor vs handle) | SEC interlock list | R15-01 §5.5; R15-02 §4.8 (read) | Crew can open the cable box while live → safety stop | sourced |
| M18 | Transformer protected by a device that also protects another transformer | One device must not protect more than one ground-mounted transformer | R16-04 §2.1.1 (read; UK) | Fault in either transformer takes both out | sourced (UK) |

---

## 5. Quick items

### 5.1 Riyadh LED street-light colour temperature
- MOMAH *Street and Square Lighting Guide* (R17-13): searched the full 41-page text for Kelvin values, "CCT", "درجة حرارة اللون" and 2700/3000/4000/5000/5700/6500. **No colour-temperature requirement found.** It does require compliance with SASO 2927 and LED temperature sensing. **read; CCT NOT FOUND**
- Riyadh has more than 290,000 LED lighting units in city streets (R17-14). **snippet-only**
- The ≤2700 K warm-light rule found applies to **AlUla** (RCU), not Riyadh (R17-15). **snippet-only**
- **Riyadh CCT: NOT FOUND.** [assumption] for the render: neutral-white LED, about 4000 K (RGB ≈ #FFD9B0 to #FFF1E0), with a minority of older high-pressure-sodium heads (≈2000 K, #FFB45E as in today's `city.ts`). Round 2 sources confirm the sodium-to-LED replacement (R16-37, R16-38).

### 5.2 SEC unit-substation barriers and fence (R17-16, read; adds to R16-34/35)
- Purpose: "providing safety and protection from cars crashing".
- **Heavy** barrier: steel pipe OD **203 mm × 5 mm**, "in the centers of the roads". **Light** barrier: OD **152 mm × 3 mm**.
- Painted **yellow RAL 1018** with **183 mm black stripes**, "top most stripe shall be yellow".
- Concrete base slope 45°.
- Fig. F (1500 kVA unit substation + 4-way RMU) post detail:
  - about **1000 mm** above walkway level, 600 mm deep in a 450 mm concrete footing;
  - posts ringed around the unit substation and RMU footprint, about 250–350 mm off the equipment, at roughly 1.3–1.6 m centres. (Dimensions are read from the drawing image; read.)
- The SDCS-02-11 fence text (types A–D, 3.0 m): official URL still **NOT FOUND**. 60-SDMS-01 (R16-34) remains the fence material spec.

### 5.3 SEC crew vehicles
- 102 IVECO **Eurocargo ML120E22 4×2** rigid trucks, each with a **200 kW generator** mounted in Riyadh, for "supplying electric service in remote areas" (R17-17, 7 Mar 2024). **Livery not described.** **read**
- **Livery / colours: NOT FOUND.**
- **Rebrand:** on 27 Feb 2026 Saudi Electricity Co. announced its new identity as **"Saudi Energy"** ("Around you, For you") (R17-18). **read**
- [assumption] Keep the game's generic white truck with amber beacon, no logo and no name. That avoids both the old and the new branding.

---

# Part 2 — Realism for three.js (night Riyadh streets)

**Baseline today (`src/three/city.ts`, read):**
- `WebGLRenderer` (three ^0.180) + EffectComposer: RenderPass → GTAOPass (high tier) → UnrealBloomPass (0.85 / 0.55 / 0.82) → OutputPass.
- ACES tone mapping; FogExp2 0.0011; Poly Haven moonrise HDRI at environmentIntensity 0.14; one moon DirectionalLight with a 2048² PCF-soft shadow.
- Street lamps are emissive heads + additive "pool" decals (no real lights). Windows use emissive canvas textures per feeder group.
- Box buildings with plaster PBR, instanced palms, tanks, ACs and parked cars; trucks moving on the grid.

## 6. What to change, ranked by realism gain per cost

The ranking is [assumption]. Each technique carries its source, and parameters are quoted where the source gives them.

### 6.1 Fix anti-aliasing first (cheap, large gain)
- **Finding (read, R17-21):** `EffectComposer` creates its own `WebGLRenderTarget(… { type: HalfFloatType })` with the RenderTarget default **`samples: 0`**. The `antialias: true` flag on the canvas therefore does **not** apply to the composited image. Today's city is rendered **without AA** whenever the composer is used.
- **Options:**
  - (a) Pass a target with `samples: 4` to `new EffectComposer(renderer, rt)` (MSAA on WebGL2).
  - (b) Add `SMAAPass` (present in r180, example `webgl_postprocessing_smaa`) or `FXAAPass`/shader (`webgl_postprocessing_fxaa`) before OutputPass.
  - (c) `TAARenderPass` (`webgl_postprocessing_taa`). Its own description says it accumulates "When there is no motion in the scene", so it suits a parked camera but not panning [R17-19, read].
  - Real TAA with motion vectors (`traa()`, `webgpu_postprocessing_traa`) exists only on the WebGPU/TSL path.
- GTA V used FXAA as its post AA (R17-24).
- [assumption] Use MSAA 4× on high tier, SMAA on low tier.

### 6.2 Tone mapping and colour grading (cheap)
- r180 offers `AgXToneMapping` (6) and `NeutralToneMapping` (7) besides ACES (4) (R17-21 `constants.js`, read). The WebGPU volumetric example uses `NeutralToneMapping` with exposure 2 (R17-19).
- `LUTPass` with `.cube` LUTs and an `intensity` 0–1 (example `webgl_postprocessing_3dlut`, which ships "NightLUT" among its LUTs) (R17-19, read).
- GTA V uses a Hable filmic curve with slow eye adaptation: "there are never abrupt changes" (R17-24).
- [assumption] Try AgX or Neutral at exposure 1.2–1.6, plus a mild teal-shadow / amber-highlight night LUT at intensity 0.4–0.6. Ship one LUT (~50 KB).

### 6.3 Many street lights: keep "fake" lighting, make it richer
- Forward rendering in WebGL evaluates every light per pixel. Forum reports put the practical limit at a handful to about 15 point lights, with 30+ dropping frames in a city scene (R17-23, **snippet-only**). Shadows are the bigger cost.
- Real many-light options:
  - r180 has **`TiledLighting`** for `WebGPURenderer` only, default `maxLights = 1024`, `tileSize = 32`. Its example uses 1000 point lights (R17-19, R17-20, read). It uses a compute pass, so it needs the WebGPU/TSL renderer. [assumption] It is not a drop-in for today's WebGL renderer.
  - Newer three.js (after r180) replaces it with **`ClusteredLighting`** (Forward+ clustered: `maxLights 1024`, `tileSize 32`, `zSlices 24`) (R17-20, read).
  - WebGPU now ships in Chrome, Edge, Safari 26 (including iOS) and desktop Firefox. On Android it covers only some devices (Chrome 121+, Android 12+, Qualcomm/ARM GPUs), and Firefox Android is not shipped (R17-22, **snippet-only**).
- **Recommendation [assumption]:** stay on WebGL with no per-lamp lights. Instead:
  1. replace the single-quad pool with an **oriented projected pool decal** per lamp (ellipse along the road, warm core, soft falloff), drawn additively on road and pavement only;
  2. add a **vertical light gradient on nearby walls** by baking a per-building "lamp-facing" brightness term into vertex colour at build time (distance to the nearest lamps), so façades glow at street level;
  3. use **3–8 real PointLights** only near the camera focus (selected RMU, the crew truck). Reassign them each frame to the nearest lamps, with no shadows;
  4. add glare: an instanced billboard **halo sprite** per lamp head, plus the existing bloom.

  This is the "light pooling" approach, and it keeps draw calls flat (one instanced mesh per element type).

### 6.4 Haze / volumetric glow around lamps
- r180 WebGPU example `webgpu_volume_lighting`: `VolumeNodeMaterial` with **`steps = 12`**, Bayer-16 dithering, a volumetric pass at **0.25 resolution**, then `gaussianBlur(…, 0.6)` and added to the scene pass. It uses a 128³ 3D noise texture (R17-19, read). GTA V renders light shafts "at half the resolution, by ray-marching each pixel and evaluating against the sun shadow map" (R17-24).
- [assumption] On WebGL, the cheap equivalent is one instanced **cone mesh per lamp**: additive, depth-test on, depth-write off, opacity fading with height and view angle (fresnel), with a 0.03–0.08 alpha. Add **height fog**: a custom FogExp2 that thickens near the ground, as in the `webgpu_custom_fog` example idea. Riyadh dust haze makes a mild orange-grey fog plausible.

### 6.5 Road reflections — dry city, not "wet GTA look"
- Riyadh has a hot desert climate (BWh), with about **100–108 mm** of rain a year on **14–15 days** of ≥1 mm (R17-31, read, 1991–2020 normals). Wet streets would look wrong most nights [assumption].
- Options:
  - Screen-space reflections: WebGL `SSRPass` with `ReflectorForSSRPass` (`webgl_postprocessing_ssr`); WebGPU `ssr()` with defaults `maxDistance 0.5`, `thickness 0.015`, `quality 0.5` and a packed metal/rough attachment (`webgpu_postprocessing_ssr`). WebGPU also has `webgpu_reflection_roughness` (R17-19, read).
  - GTA V uses an environment cubemap (128×128 per face) and a low-res planar reflection for water only (240×120) (R17-24).
- [assumption] Skip SSR. Instead:
  - (a) vary asphalt **roughness** spatially (polished wheel tracks at ~0.45, rest 0.8–0.9) with Poly Haven asphalt maps;
  - (b) give car paint and glass a small local env-map (one `CubeCamera` render at start-up or a night HDRI);
  - (c) optional **"after rain" weather event** (rare, matching ~14 rainy days) that lowers road roughness to 0.15–0.25 and turns on SSR on the high tier only.

### 6.6 Building façades (the biggest "looks like Riyadh" gain)
- **Interior mapping** (R17-25): "raycasting in the pixel shader is used to calculate the positions of floors and walls behind the windows". "The number of rooms rendered does not influence the framerate or memory usage". Written for cities like those in the Grand Theft Auto series. It is a direct upgrade of today's flat lit-window texture [assumption: ~150 lines of `onBeforeCompile` shader].
- **Riyadh vocabulary.** Najdi / Salmani features include small or vertical openings, triangular vents, stepped or crenellated parapets and recessed windows. A 2018 Saudi building-code update pushes toward larger windows (R17-32, **snippet-only**).
- [assumption] Procedural additions per building, all merged per feeder group:
  - stepped parapet caps;
  - recessed window frames as a thin inset box;
  - **mashrabiya / screen panels** as alpha-tested instanced quads on 10–20 % of windows;
  - balconies on apartment blocks;
  - ground-floor **shop band** with emissive signboards (Arabic signage via canvas texture);
  - villa boundary walls with gates;
  - split-AC units on façades.
- CC0 façade materials: ambientCG **Facade001–Facade020C** (27 assets) and decals RoadLines006–011, Grate001, Rust001 (R17-28, read). Poly Haven plaster and concrete textures: `grey_plaster`, `clay_plaster`, `patterned_clay_plaster`, `concrete_tile_facade`, `painted_plaster_wall`, `large_sandstone_blocks` (R17-27, read).

### 6.7 Traffic and pedestrians
- **Cars.**
  - One InstancedMesh (body) + one for the emissive light quads. Headlights are white-warm emissive with a small additive ground pool; taillights are red emissive with an optional brake flare.
  - Move on lane splines with simple car-following, and update the instance matrices each frame.
  - `InstancedMesh2` (MIT) adds per-instance frustum culling, LOD (`addLOD`) and shadow LOD (R17-29, read).
- **Pedestrians.**
  - Quaternius *Ultimate Modular Characters*: CC0, 11 characters, 24 animations (R17-30, read).
  - three.js r180 animates instances via `webgl_instancing_morph` (morph targets) or WebGPU `webgpu_skinning_instancing` (R17-19, read).
  - [assumption] At the city camera distance, use 50–200 instanced low-poly figures with a 2–4 frame vertex animation (morph) and **no shadows**. Near mosques, shops and parks only; very few after midnight.
- Budget reference: GTA V's day frame had 4155 draw calls (R17-24). This game's mobile budget is ≤100 draw calls (`14-graphics.md` §1.3), so everything must be instanced or merged.

### 6.8 Sky and moon
- Poly Haven night HDRIs (CC0, 61 in the "night" category) include `qwantani_night`, `qwantani_moonrise` (used now), `moonlit_golf`, `rogland_clear_night`, `satara_night` / `satara_night_no_lamps`, `kloppenheim_02_puresky` and `modern_buildings_night` (R17-27, read).
- [assumption] Use a **"_puresky"** variant as background, so the horizon has no foreign buildings. Add a separate moon sprite and a faint additive **city-glow gradient** at the horizon (sodium-orange skyglow).

### 6.9 Shadows, AO, LOD
- GTA V: 4 cascades in a 1024×4096 atlas; SSAO at half resolution; LOD transitions dithered (R17-24).
- three.js r180 has `webgl_shadowmap_csm`, `webgl_postprocessing_gtao`, `webgl_lod`, `webgl_batch_lod_bvh` and `webgl_loader_gltf_progressive_lod` (R17-19).
- [assumption]
  - Moonlight shadows are faint at night, so render the moon shadow **once** (`shadowMap.autoUpdate = false`) because the city is static. Re-render only when trucks move near the focus, or drop truck shadows.
  - Run GTAO at half resolution (GTAOPass takes width/height).
  - Use a zoom-tier LOD (already proposed in `14-graphics.md` §4).

### 6.10 Performance budget (mid-range phone)
- `14-graphics.md` §1.3: ≤100 draw calls, ≤150k triangles, ≤64 MB textures, DPR ≤2 with a dynamic drop, bloom at half resolution, post FX off on the low tier.
- Slow Roads: "offering settings for adapting the most likely bottlenecks"; only 52 % of players got above 55 FPS; WebP halved the bundle (R17-26, read).
- [assumption] Tier map:

| Tier | Settings |
|---|---|
| Low | no GTAO, FXAA, no cones/halos, 0 real lights, DPR 1 |
| Mid | SMAA, halos, pools, cones, 3 real lights, DPR 1.5, static shadow 1024² |
| High | MSAA 4×, GTAO half-res, LUT, 8 real lights, interior mapping, DPR 2, optional SSR in rain |

  Choose the tier with a 2 s frame-time probe (`14-graphics.md` §4).

### 6.11 CC0 / permissive assets usable now (R17-27, R17-28, read)
- **Poly Haven models (CC0):**
  - street furniture: `street_lamp_01`, `street_lamp_02`, `flood_lights`, `security_light`, `utility_box_01/02`, `modular_electricity_poles`, `modular_electric_cables`, `concrete_road_barrier(_02)`, `fire_hydrant`, `metal_trash_can`, `water_manhole_cover`, `modular_chainlink_fence`, `modular_street_seating`, `power_box_01`;
  - no ordinary cars except `covered_car`.

  Many of these are European in style: check the look, and decimate them for mobile.
- **Poly Haven textures (CC0):** `asphalt_01…07`, `clean_asphalt`, `aerial_asphalt_01`, `concrete_floor*`, `hexagonal_concrete_paving`, `patterned_paving(_02)`, `park_sand`, `dense_sand`, plasters as in §6.6.
- **ambientCG (CC0):** Facade001–020C, RoadLines006–011.
- **Kenney / Quaternius (CC0)** for cars and people, from `14-graphics.md` §3.1. Kenney is stylised. Re-material it with PBR paint (metalness 0.6–0.8, roughness 0.25–0.4) to sit in a realistic scene [assumption].
- Electrical equipment stays procedural (`14-graphics.md` §3.2), now with SEC dimensions and colours (R16-32, R15-01, R17-16).

---

# Part 3 — Build plan inputs

The priority order and effort estimates are **[assumption]**, for one developer. "S" < 1 day, "M" 1–3 days, "L" 1–2 weeks.

## (a) Integrated game loop

| P | Change | Sources | Effort |
|---|---|---|---|
| 1 | **Work-order board** (inbox) shared by all modes: Design review, Commission, Operate, Inspect, Fault. Each order points at a real asset in the one network model, and carries a difficulty label | R16-18, R16-21, R16-24 | M |
| 2 | **SLD review → persisted asset.** The approved RMU type, CB/relay settings and ATS presence are written into the network model and used later by the fault engine. Mistakes M1–M18 (§4) produce their consequence in a later shift | §4; R16-26 | L |
| 3 | **Protection-settings puzzle** for tee-off relays: pickup, TMS, high-set, EF Io>/to>, with TCC plot against the feeder relay and LV fuse. Pass criteria: margin ≥0.36 s IDMT / ≥0.15 s DT (ABB), high-set ≥1.3×LV fault and >inrush (GE, WPD), pickup ≥In (VIP). Uses §1.5 numbers as the first level | R17-01..04; R15-02 App. 2 | M (extends existing Grading mode) |
| 4 | **Commissioning job: ATS site test**, SEC's three situations (open LBS3, open LBS4, both dead) with the 2 s default delay | R16-01 App. 1 p.44; R17-07 p.38 | M |
| 5 | **Certification tiers** gate job types (Operator I → Switching → Protection reviewer → Bulk-customer reviewer) | R16-18, R16-31 | S–M |
| 6 | **Codex unlocked by doing**, with read/snippet/assumption badges on every entry | R16-29 | M |
| 7 | **Alarm triage scoring** (urgent within 10–30 min, non-urgent within 1–2 h, unknown treated as urgent) | R16-11 §13.3.4 | S |

## (b) Engine and data model (`src/engine/model.ts`, `sim.ts`)

| P | Change | Sources | Effort |
|---|---|---|---|
| 1 | **Tee-off CB + relay per RMU.** New `Switch` kind usage (`CB` at circuit 2) with a `Relay` (phase IDMT + high-set; EF DT) and a transformer `Fault` location type (HV terminal, LV terminal, LV way). `RelayState` already supports `instA`/`instDelayS` | R15-02; R17-01; `protection.ts` | M |
| 2 | **Inrush model** on energising a transformer: 10×In decaying (τ 0.1–0.5 s per VIP) with an H2 flag that blocks EF (and phase if "restraint" is set) | R16-04 §4.1; R17-01 p.40–41; R17-04 slide 73 | M |
| 3 | **Δ-Y fault mapping** for LV faults: 3φ → 1.0 pu; φ-φ → 1.0 pu on one HV phase (0.5/1.0/0.5); φ-E → 0.577 pu, zero sequence 0 on HV | R17-04 slides 71–75; R16-04 §4.1 | S |
| 4 | **Three-position switch state** `on | off | earth` replacing the `closed` + `earthed` booleans, with SEC interlocks (no ON↔Earth direct; cable box only in Earth; motor blocked with handle in or earth on) | R15-01 §5.2.2, §5.5; R15-02 §4.8 | M |
| 5 | **SF6 state** `normal | alarm | block` per RMU (SEC 32-SDMS-13: yellow blocks closing; red blocks all electrical operation and tripping) | R15-03 §4.1.6 | S |
| 6 | **Local/Remote** per RMU (local blocks remote and vice versa) and **lock/unlock** per circuit | R15-03 §4.4.2; R17-07 p.48 | S |
| 7 | **RTU point list as data**: DO (1, 5, 9, 17), DI (11000–11004, 1000–1005, 1008–1013, 1277–1283, 2000–2005), AI (13015–13070, 13100–13101), each with type (single/double point), source circuit and "estimated by ADMS" flag for the unmeasured LBS. Drive SCADA screens and alarm bursts from it | R17-07 pp.47–49; R16-01 App. 2 | M |
| 8 | **ATS automaton** per SEC App. 1: inputs (ATS IN, LBS positions, CVI1/CVI2, gas healthy, motor healthy), timer default 2 s, cases A–D incl. "open LBS + transformer CB + ATS block" | R16-01 App. 1; R17-07 p.38 | M |
| 9 | **Select-before-execute** command object (one point selected at a time, 3 s operate, operator ID logged) and **DO-NOT-OPERATE tags** | R15-03 §5.1.4–5.1.6; R16-11 | S–M |
| 10 | **Abnormal-state flag** per device (actual ≠ normal position) for the NOP teaching ring | R17-11 | S |

## (c) Realism upgrades (`src/three/city.ts`)

| P | Change | Sources | Effort |
|---|---|---|---|
| 1 | **Anti-aliasing fix**: MSAA render target (`samples: 4`) for EffectComposer; SMAA on low tier | R17-21; R17-19 | S |
| 2 | **Tone map + LUT**: try AgX/Neutral; add LUTPass night grade | R17-21; R17-19; R17-24 | S |
| 3 | **Lamp system v2**: neutral-white LED majority + some sodium, oriented pool decals, halo sprites, light cones, 3–8 dynamic PointLights near focus | R17-23; R16-37; §5.1; R17-19 | M |
| 4 | **Façade v2**: interior-mapped windows, recessed frames, stepped parapets, mashrabiya panels, shop band with Arabic signs, ambientCG facade materials | R17-25; R17-28; R17-32 | L |
| 5 | **SEC street kit to spec**: unit substation 2.4×1.8×2.2 m RAL 7035 + RMU 1.5×1.1×1.7 m, yellow/black bollards (OD 152/203 mm, 1.0 m high, 183 mm stripes), grey mesh fence 3.0 m, red Arabic/English danger plate, villa-wall niche layout | R16-32, R15-01 §5.10, R17-16, R16-34, R16-33 | M |
| 6 | **Traffic** (instanced cars with head/tail lights on lane splines) and **sparse pedestrians** (instanced morph-animated CC0 figures) | R17-29, R17-30, R17-19 | M–L |
| 7 | **Haze**: height fog + lamp cones; optional WebGPU volumetric later | R17-19 (`webgpu_volume_lighting`), R17-24 | S–M |
| 8 | **Sky**: `_puresky` night HDRI, moon sprite, horizon skyglow | R17-27 | S |
| 9 | **Performance tiers** with frame-time probe; static shadow map; GTAO half-res | `14-graphics.md` §1.3, §4; R17-26 | M |
| 10 | **Rare "after rain" event** with low road roughness and SSR on high tier | R17-31; R17-19 | M |
| 11 | **SCADA screen restyle** using SEC structure (header with time/user/control authority, office tabs, bottom alarm banner, device detail panels) but the calm grey palette and SEC flag colours | R17-09, R17-10, R17-11, R16-12 | M |
| Later | Evaluate **WebGPURenderer** (TiledLighting / ClusteredLighting, TRAA, SSR) once Android coverage is wider; keep WebGL as fallback | R17-20, R17-22 (snippet) | L |

---

## NOT FOUND (round 3)

1. SEC grading margin (feeder relay ↔ RMU tee-off ↔ customer incomer); SEC relay setting guide DES-P04; DPMS-02.
2. The binding SEC ATS delay. The logic sheet shows `T#2s` as an example, and the text says the delay is "to be provided by SEC".
3. 32-SDMS-11 content: no Wayback snapshot and no other copy found.
4. Riyadh street-light colour temperature (not in the MOMAH guide).
5. SEC / Saudi Energy crew-vehicle livery.
6. SDCS-02-11 fence text at an official URL.

---

## Facts for the game (new in round 3)

1. A vendor's self-powered RMU relay sets its one phase setting just above the transformer's rated current; for 1 MVA at 11 kV (52.5 A) that is 55 A or 60 A. Source: R17-01 p.39. [verified, vendor]
2. That relay trips instantly above 20× its setting, a level chosen so that faults on the transformer's LV side are not seen. Source: R17-01 p.38. [verified, vendor]
3. Transformer inrush peaks are around 5 to 15 times rated current; a relay that measures only the 50/60 Hz component sees about 35 % of the peak. Source: R17-01 p.39. [verified, vendor]
4. Earth-fault elements in RMU relays are blocked during energisation by detecting second harmonic; one vendor uses a fixed 17 % threshold. Source: R17-01 p.40. [verified, vendor]
5. A transformer HV high-set overcurrent element is typically set at about 1.3 times the LV fault level so it operates only for HV faults. Source: R17-03. [verified, vendor manual]
6. A worked numerical-relay example needs 150 ms between definite-time stages and 360 ms between inverse-time stages. Source: R17-02. [verified]
7. Older practice used 0.3 s (tested) or 0.4 s (hand-set) between electromechanical relays, and about 0.2 s between static relays. Source: R17-04 slides 40–44. [verified, US practice]
8. On a delta-star transformer, an LV phase-to-phase fault shows up as full fault current in one HV phase. An LV earth fault shows up as 58 % phase current and is invisible to HV earth-fault relays. Source: R17-04 slides 71–75. [verified]
9. Engineers check that transformer protection rides through 8–12 times full-load current for 0.1 s. Source: R17-04 slide 73; R16-04 §4.1. [verified]
10. With the game's feeder relay, a 1500 kVA 13.8 kV tee-off relay at pickup 75 A, TMS 0.1, clears an LV terminal fault in about 0.27 s, about 0.5 s before the feeder breaker. Basis: §1.5. [assumption: calculation with game parameters]
11. SEC's ATS logic drawing shows a 2 s delay before closing the healthy side; the spec says SEC provides the final value. Source: R17-07 p.38; R16-01 p.41. [verified, image]
12. SEC's metered RMU with ATS adds a remote "ATS in/out" command and reports voltage presence for each circuit, ATS in/out and ATS trip. Source: R17-07 p.48. [verified]
13. In SEC's metered RMU point list, one ring circuit has no measurements; its values are calculated by the control centre's power flow. Source: R17-07 pp.47/49. [verified]
14. SEC control centres open on a geographic overview of asset status, with drill-down device screens and a stored log of every failure event. Sources: R17-09, R17-10. [verified]
15. Saudi distribution SCADA faceplates show items such as remote mode, lockout, control blocked, fault indicators per phase, gas low, FTU AC power loss, battery and charger alarms, and door open. Source: R17-10 screenshot. [verified, image]
16. A common DMS convention draws a closed switch red and an open switch green, circles devices that are not in their normal position, and greys de-energised sections. Sources: R17-11, R17-12. [verified]
17. SEC crash bollards are steel pipes 152 mm (light) or 203 mm (heavy) in diameter, about 1 m tall, painted yellow with 183 mm black stripes. Source: R17-16. [verified]
18. Saudi Electricity Company took the new name "Saudi Energy" in February 2026. Source: R17-18. [verified]
19. Riyadh gets about 100 mm of rain a year on about 14 days, so its night streets are normally dry. Source: R17-31. [verified, secondary]
