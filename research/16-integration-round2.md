# 16 — Integration round 2: RMU gaps, SCADA operator view, career-sim patterns, street realism

Research date: 2026-11-27. Builds on `15-rmu-workshop.md` (round 1). Source IDs in this file are **[R16-xx]** (new) or IDs already in `SOURCES.md` / file 15 (reused, e.g. R15-01).

**Labels**
- **read**: I fetched the document and read the text (or, for drawings, viewed the rendered page image).
- **snippet-only**: I saw only a search-engine summary. Treat it as a lead, not a fact.
- **[assumption]**: my general engineering or design judgment. It is not a sourced rule.
- **NOT FOUND**: I searched and found no public source.

No alfanar material was searched for, opened or cited. SEC's prequalified-supplier lists came up in one search result. They name manufacturers (including the excluded one), so this file does not use them. The SEC drawings read here carry another manufacturer's title block (SDCS-02-12). That is noted only so the reader knows the drawing is a third-party drafting, and nothing else from that company is used.

---

## 0. New sources

| ID | Document | URL | Status |
|---|---|---|---|
| R16-01 | SEC **32-SDMS-12 Rev.1** (02/2021), *Specifications for MV Automated Metered Ring Main Unit for Bulk Load (400A & 630A) up to 36 kV*, 49 pp. Revision note: "Smart MRMU with ATS". Includes Appendix 1 "ATS design" (logic, functions, testing, pp.37–44) and Appendix 2 "Standard data base I/O list" (pp.45–49) | https://www.se.com.sa/-/media/E742054DB54645AF84F457A6907A56C3.ashx | **read** (text via pdftotext; App. 1 pp.38–44 and App. 2 p.46 read as rendered images) |
| R16-02 | SEC **SDCS-02-10A Rev.0** (15/03/2026), *Construction Standard for Installation of MV Smart Metered RMU up to 36 kV (SMRMU)*, 22 pp. | https://www.se.com.sa/-/media/0890292134C749B0B433C9A36F7EF6D0.ashx | **read** |
| R16-03 | SEC **32-SDMS-11** (search result title: "Specifications for MV Smart Ring Main Unit up to 38 kV", Rev.02, 01/2025) | https://www.se.com.sa/-/media/D9C30CAF77514BA69A2FB8CB6E00E65D.ashx | **snippet-only**. The URL returns HTTP 404 / an HTML page, so the content is still **NOT FOUND** |
| R16-04 | Western Power Distribution (now National Grid ED) **ST:TP4B/3**, *Relating to 11kV and 6.6kV Transformer Protection*, Oct 2021, 20 pp. | https://commercial.nationalgrid.co.uk/downloads-view-reciteme/450829 | **read** |
| R16-05 | WPD **ST:SD4OA**, *11kV and 6.6kV Connections to Customers and IDNOs – Secondary Type Switchgear Arrangements*, Apr 2019, 29 pp. | https://commercial.nationalgrid.co.uk/downloads-view-reciteme/326572 | **read** |
| R16-06 | ABB **SafeRing/SafePlus 12–24 kV catalogue** 1VDD006104, 07-2022 (same file as R15-19), printed pp.91–92 "Manometers/Pressure indicators" and the SafeRing/SafePlus general page | https://library.e.abb.com/public/bb38f74c9b404b4b89745cde2a4b0dba/1VDD006104_Catalogue_SR-SP_12-24kV_EN_07-2022.pdf | **read** |
| R16-07 | Lucy Electric **Sabre** RMU catalogue (09/2020) | https://www.lucyelectric.com/app/uploads/2020/09/Lucy-Electric-Sabre-_-0920.pdf | **read** |
| R16-08 | ABB **REJ603** *Self-powered feeder protection, Application Manual* 1MDU07221-YN D, 2017-10-30, §4.3 | https://library.e.abb.com/public/3507345bce9241c3939b2a5557c5d9e5/603_um_1MDU07221-YN_ENd.pdf | **read** |
| R16-09 | DEWA connection/substation guidelines (incomer CB with O/C + E/F; 0.300 s grading margin) | https://www.dewa.gov.ae/~/media/Files/Consultants%20and%20Contractors/2-4-1%20Shams%20Dubai/DEWAConnectionGuidelinesVersion21October2020%201.ashx ; https://studylib.net/doc/27835003/toaz.info-guideline-of-11-22-kv-substation-26012009docx-2... | **snippet-only** |
| R16-10 | KAHRAMAA *Distribution Planning Manual* Issue 4 (third-party copies) | https://www.scribd.com/document/446152869/Kahramaa-Distribution-Planning-Manual-Issue-4 ; https://pdfcoffee.com/kahramaa-distribution-planning-manual-issue-4-pdf-free.html | **snippet-only** |
| R16-11 | TasNetworks (Aurora) **DS O SW 01** *Distribution Network Operation Manual*, Rev 6 (Dec 2013), 113 pp. | https://www.tasnetworks.com.au/config/getattachment/547ef2d8-64e2-4668-a12e-59e76fe33618/distribution-network-operation-manual.pdf | **read** |
| R16-12 | D. Lynch, "Going Gray: A New HMI Standard", control.com, 7 Aug 2020 | https://control.com/technical-articles/going-gray/ | **read** |
| R16-13 | Emerson white paper on high-performance HMI (ISA 101 / ISA 18.2 colour rules) | https://s1-live.emerson.com/documents/automation/whitepaper-efficient-operations-using-advanced-operator-graphics-en-5091646.pdf | **snippet-only** |
| R16-14 | PcVue knowledge base, "The Dynamic Busbar Coloring Add-on" | https://www.pcvue.com/helpcenter/knowledge-base/the-dynamic-busbar-coloring-add-on/ | **read** |
| R16-15 | MDPI *Symmetry* 18(6):918 (2026), GIS-centric MV operational control (colour scheme red / grey / amber / purple) | https://doi.org/10.3390/sym18060918 | **snippet-only** (HTTP 403) |
| R16-16 | ABB **ZEE600** Operation Manual 2NGA000149 A (via ManualsLib), printed pp.31, 38 (viewer 44), 55 | https://www.manualslib.com/manual/2089465/Abb-Zee600.html | **read** (pages 37, 44 and 61 of the viewer, plus the TOC) |
| R16-17 | Velaga, Prabakar, Baggu, Schneider, *Evaluation of Centralized Model-Based FLISR in a Lab Setup*, NREL preprint, IEEE REPC 2021 | https://docs.nlr.gov/docs/fy21osti/79745.pdf | **read** (§III) |
| R16-18 | M. Nelson, "Microsoft Flight Simulator 2024: Creating a Career Mode for All Types of Players", Xbox Wire, 15 Nov 2024 | https://news.xbox.com/en-us/2024/11/15/microsoft-flight-simulator-2024-creating-career-mode-for-all-players/ | **read** |
| R16-19 | Factorio Friday Facts #284 "0.17 experimental" (Abregado, 1 Mar 2019), new-player-experience goals | https://factorio.com/blog/post/fff-284 | **read** |
| R16-20 | Factorio FFF #241, #261, #342 (new player experience / tutorial) | https://factorio.com/blog/post/fff-241 ; https://factorio.com/blog/post/fff-261 ; https://cf-www.factorio.com/blog/post/fff-342 | **snippet-only** |
| R16-21 | Car Mechanic Simulator 2021, Steam store page (Red Dot Games / PlayWay, 11 Aug 2021) | https://store.steampowered.com/app/1190000/Car_Mechanic_Simulator_2021/ | **read** |
| R16-22 | Car Throttle, "Car Mechanic Simulator Is Back For 2015…" (CEO D. Ruman on fixed vs varied jobs) | https://www.carthrottle.com/post/car-mechanic-simulator-is-back-for-2015-and-it-looks-better-than-ever | **snippet-only** |
| R16-23 | Unreal Engine developer interview, "Making realistic repairs in the race car mechanic simulator Wrench", 6 Mar 2019 | https://www.unrealengine.com/en-US/developer-interviews/making-realistic-repairs-in-the-race-car-mechanic-simulator-wrench | **snippet-only** (HTTP 403) |
| R16-24 | Wikipedia, "PC Building Simulator" | https://en.wikipedia.org/wiki/PC_Building_Simulator | **read** (secondary) |
| R16-25 | Game*Spark mini-interview with producer S. Morton (PC Building Simulator), 31 Mar 2018 (Japanese) | https://www.gamespark.jp/article/2018/03/31/79651.html | **snippet-only** |
| R16-26 | Wikipedia, "Kerbal Space Program" (game modes) | https://en.wikipedia.org/wiki/Kerbal_Space_Program | **read** (secondary) |
| R16-27 | Wikipedia, "Cities: Skylines" (development and gameplay) | https://en.wikipedia.org/wiki/Cities:_Skylines | **read** (secondary) |
| R16-28 | Dovetail Games support, "What is the Training Center?" / Train Sim World getting-started guides | https://support.dovetailgames.com/hc/en-us/articles/29343118933778 | **snippet-only** (HTTP 403) |
| R16-29 | A. Comella, "Learning Design Insights from Outer Wilds", *Learning About Learning*, 23 Nov 2023 | https://rigdern.github.io/a/learning-about-learning/learning-design-insights-from-outer-wilds/ | **read** |
| R16-30 | GDC 2020 talk "Curiosity-Driven Exploration: The Design of Outer Wilds" (A. Beachum, L. Verneau) | https://gdconf.com/news/attend-gdc-and-learn-how-outer-wilds-nailed-curiosity-driven-game-design | **snippet-only** |
| R16-31 | Truck Simulator Wiki, "Skills" (ETS2/ATS) | https://trucksimulator.wiki.gg/wiki/Skills | **read** (fan wiki) |
| R16-32 | SEC **56-SDMS-07C Rev.0** (10/2020), *Unit Substations up to 36 kV…* | https://www.se.com.sa/-/media/8FA152A02AD4445699C1B237F97659A6.ashx | **read** |
| R16-33 | SEC **SDCS-02-12 Rev.0** (08/2019), *Construction Standard … Part 12: Unit Substation + RMU Layout*, 3 pp. (drawings) | https://www.se.com.sa/-/media/BE628CC8451F48EEADED8D2BAE3081F8.ashx | **read** (pages viewed as images) |
| R16-34 | SEC **60-SDMS-01 Rev.00** (Feb 2025), *Specification of Security Fence for Unit Substation and RMU*, 18 pp. | https://www.se.com.sa/-/media/273A4B08854745D49BE39FCA8D683A73.ashx | **read** |
| R16-35 | SEC **SDCS-02** (Sep/Oct 2016), *Protective Barriers* (substation, RMU, LV pillar, poles) | https://www.se.com.sa/-/media/AB59562525674100A0CEC1185BCAFFE4.ashx | **read** |
| R16-36 | SEC **SDCS-02-11 Rev.02** (Feb 2025), security fence construction standard (third-party copy) | https://studylib.net/doc/28145705/sdcs-02-11-rev-02 | **snippet-only** (HTTP 429) |
| R16-37 | Arab News, "Saudi NESCO to replace 74,000 streetlamps with LEDs in Riyadh", 16 Apr 2021 | https://www.arabnews.com/business/saudi-nesco-to-replace-74000-streetlamps-with-leds-in-riyadh-1843851 | **read** |
| R16-38 | Asharq Al-Awsat, "5 Saudi Cities Replace 200,000 Streetlamps", 9 Jan 2019 | https://english.aawsat.com/node/1538441 | **read** |
| R16-39 | Plant & Equipment News, "Saudi Electricity Company orders over 100 IVECO Eurocargo trucks" | https://www.plantandequipment.news/news/middle-east-news/saudi-electricity-company-orders-over-100-iveco-eurocargo-trucks/ | **snippet-only** (redirects) |
| R16-40 | SEC SDCS-02 (Nov 2016), metered RMU SF6 room construction standard | https://www.se.com.sa/-/media/EC47B8C97D5B434BAF9155EA135EA2F8.ashx | **read** (headings and finish only) |

Reused: R15-01 (32-SDMS-01 Rev.03), R15-02 (32-SDMS-04), R15-03 (32-SDMS-13), R15-04 (32-SDMS-02), R15-06 (DPS), R15-07 (56-SDMS-01), R15-19 (ABB catalogue), R15-20 (RM6); [OP-05] SSEN manual; [S-33]/[S-34] SF6 red zone; [GD-15] KSP Steam; [GD-30] SpaceChem postmortem; [GD-40]/[GD-41] meta-analyses; [GD-44] PhET; [GD-88] colour-alone accessibility.

---

## A. Round-1 gaps

### A1. Transformer tee-off protection with an RMU circuit breaker

**What the CB + relay protects (sourced)**
- WPD lists the acceptable dedicated HV protective devices for a ground-mounted transformer: CB with time-lag fuses (TLFs), **CB with a phase-fault and earth-fault relay**, oil fuse switch, pole fuse, or ELSP + bay-o-net fuses. "It is not acceptable to use a WPD protection device to directly protect more than one ground mounted or padmount distribution transformer" (R16-04 §2.1.1). **read**
- The LV network is protected by LV fuses or LV breakers, and their ratings are "chosen to grade with the HV protection device, so far as is reasonably practicable" (R16-04 §2.1.2). **read**
- The design principles WPD quotes from ENA TS 12-6 / 12-8 (R16-04 §4.1). **read**
  - "Fuses shall withstand magnetising inrush assumed to be **10x rated current for 0.1 second**."
  - "Transformer overloads up to **150%** of nameplate rating shall be allowed for."
  - "Discrimination with LV fuses shall be possible."
  - TS 12-6: phase-to-earth faults in the **LV terminal zone** cleared by TLF protection within **5 s**. TS 12-8: 3-phase LV terminal-zone faults cleared within **1 s** by OFS fuses.
  - It assumes about 5 % impedance, and a **0.6×** factor for LV phase-earth terminal-zone fault current (source, fault and arc impedance).
  - "the most onerous case for discriminating between HV protection and LV protection is for a **phase to phase fault on the low voltage side** … due to the **2:1:1** current distribution that occurs at the HV connection."
- After any fuse operation, the whole fuse set is replaced before re-energising (R16-04 §2.1.3). **read**
- SEC: the RMU relay must be "Naturally quicker than the MV protection device immediately upstream" and "Naturally selective with the LV protection device" (R15-02 App. 2.1.1–2.1.2; round 1). Phase element IDMT with inrush restraint; earth fault DT 0.1–1.0 s (R15-02 App. 2.3–2.4, 2.1.3). **read (round 1)**
- KAHRAMAA: "Ground Mounted Transformers are controlled by circuit breakers and protected by EIDMT and High set instantaneous O/C & E/F Protection Relays" (R16-10). **snippet-only**

**Inrush handling in a real RMU relay (vendor example)**
- REJ603 blocks protection on **2nd-harmonic ratio**. "When an inrush case is detected, then the phase overcurrent and earth fault protection functions are immediately blocked." Condition: fundamental > 10 % of nominal and I2/I1 > the ratio setting (range **10–50 %**). It resets 20–30 ms after the condition clears (R16-08 §4.3, Table 13). **read, vendor-specific**
- A fuse cannot do this. It must simply be slow enough at 10×In / 0.1 s (R16-04 §4.1). **read**

**What the network sees (synthesis)**
- **[assumption]** For a fault inside the transformer or on the LV side beyond the LV fuses, the sequence follows from the facts above:
  - an LV fault downstream of an LV fuse is cleared by that fuse alone (grading, R16-04 §2.1.2);
  - an internal transformer fault, or an LV busbar fault upstream of the LV fuses, is cleared by the RMU tee-off CB;
  - the ring switches stay closed, so the rest of the open ring stays energised;
  - the grid-station feeder CB does not trip, because the RMU relay is faster than it (R15-02 App. 2.1.1).
- **[assumption]** In the game, only that one substation's LV customers go dark. SCADA shows "Protection Trip (Phase/Earth fault)" and the tee-off CB "Open" for that RMU (point list, §B3), with no feeder-breaker trip. The FPIs upstream of that RMU will have seen fault current. Whether they flag depends on the fault current versus the 25/50 A setting (R15-05).
- A CB with a relay makes it possible to grade against both upstream and downstream devices. A fuse cannot see small earth faults (Schneider R15-20 p.35, round 1). **read (round 1)**

**Fuse vs CB criteria (more data points)**

| Source | Rule | Status |
|---|---|---|
| WPD TP4B/3 §2.2 | WPD transformers **up to 1000 kVA**: standard = CB + XF-type TLF. CB + relay is acceptable but "non-standard". **All new HV customer connections, "including those supplying a single customer transformer", shall be protected by a CB fitted with a protection relay (typically a self-powered protection relay)** | read |
| WPD SD4OA Table 1 note [1] / Table 2 note [4] | TLFs "may only be used to protect a single IDNO owned transformer rated up to **1500 kVA**"; otherwise a self-powered relay | read |
| Lucy Sabre catalogue | TLFs with a CB-type RMU are a cost-effective protection for "a transformer of **2MVA** or less" (developed for EA 41-26, now ENA TS 41-36; fuse links per ENA TS 12-6). Self-powered relays (2 phase + 2 earth elements) are the alternative | read, vendor |
| ABB SafeRing (round 1) | switch-fuse up to 1600 kVA, CB + relay above | read, vendor |
| Schneider RM6 (round 1) | fuse-switch up to 2000 kVA, CB + relay up to 8000 kVA | read, vendor |

- **Why SEC moved from fuse to CB: NOT FOUND.** No public SEC document states the reason. The WPD rule above (new customer connections → CB + relay) is the closest public parallel. **[assumption]** The likely reasons are the ones the vendors give: no fuse stock to manage, better earth-fault sensitivity, settable grading, and a remote trip and status for automation. SEC's 32-SDMS-13 / -12 need a CB to give a tripping point that SCADA can report and command.
- **SEC kVA limit for fuse vs CB: still NOT FOUND.**

### A2. Bulk customers, private networks, extensible vs non-extensible

**SEC metered RMU (now read in its 2021 automated form, R16-01)**
- §4.1.1: "two load break switches and one circuit breaker. The circuit breaker panel shall be in the middle. One additional load break switch panel may be added to either side if requested." The configurations are **non-extensible**: "MRMU 2L1T: 3ways" and "MRMU 2L1T with ATS". **read**
- §4.20 circuit numbering is **L–T–L** = circuits 1–2–3, left to right ("L: LBS, T: Transformer"). **read**
- §4.5.1: the relay comes from the "SEC-DBU Unified List of Approved Relays (MRMU Relays List)" per **DPMS-02**. It is an **"Auxiliary – Powered Relay"** on 24 V DC "with redundant DC supply (Through UPS)", rear port IEC 60870-5-103/104 or DNP3. **read**
  - **Change from 2004:** 32-SDMS-02 required a "Self-powered" relay (R15-04 §4.5).
- §4.5.2: signals sent through the RTU are currents, WATCHDOG, "Segregated Phase and Earth fault Protection Operated Signals", protection DC supply fail, and settings/events/DFRs. **read**
- §4.14 load management: if the consumer exceeds the contracted kVA → "alarm then trips the breaker after a preset time delay". At peak time → alarm and trip/close "in a sequence and time delay provided by SEC", then **automatic restore** after the peak. Minimum peak-period trip setting **500 kVA**. **read**
- §4.15 metering:
  - VTs "at the feeder side of the circuit breaker", 13.8 kV/110 V (or 33 kV/110 V), 100 VA, class 1.
  - CTs **400/200/1-1 A** (400 A unit) or **600/300/1-1 A** (630 A unit), 5P20 15 VA protection, **0.2 SF5** 5 VA metering.
  - Note the change from the 2004 400/200/5-5 A, 5P10/0.5 (R15-04). **read**
- §4.1.6: gas gauge green/red only, safe zone −10 to **+55 °C**, "continue to work safely even if the gas pressure … goes down to the atmospheric pressure". **read**
- §4.1.2: "indoor, metal-enclosed, single bus-bar type". §4.1.7: CB panel ≤1000 mm wide, LBS panel ≤750 mm, height ≤2400 mm. **read**
- The construction standard (R16-02, 2026) cites **"32-SDMS-12 Rev. 02"** and a "maximum equipment configuration (4-ways)", so a **Rev.02 exists but is NOT FOUND publicly**. **read**

**Customer room (R16-02, read)**
- Indoor, controlled access, minimum **1 m** clearance at the front and both sides. Room at least **5000 × 4000 mm**.
- Not above sewers or water tanks. Temperature/humidity sensors with an alarm into the SMRMU monitoring. Two fans if forced ventilation, with a "ventilation failure alarm".
- 4 m wide four-leaf bi-fold steel doors opening outwards, with an SE standard padlock hasp. The **energy meter box is on the right of the front wall**.
- Four 150 mm PVC cable-entry pipes. Trench 600 × 1300 mm with checkered steel plates. Interior painted **pure white**, ≥2 LED fittings.
- Earthing: ≥4 rods, 70 mm² bare Cu, **≤5 Ω**, connection to the M12 terminal at the rear.

**Customer-owned switchgear and grading with the utility**
- DEWA: the party's incomer "should be Switchgear with CB, E/F & O/C protection" adjacent to DEWA's meter room. Relay coordination "on maximum fault current and the grading margin shall be kept at **0.300 seconds** between DEWA ends to private party's panel end". The private substation's protection must operate before DEWA's (R16-09). **snippet-only**
- WPD SD4OA (read):
  - The ownership boundary "is either the HV cable termination or the busbar connections inside the switchgear" and is recorded in the Connection Agreement (§6).
  - The utility metering CB must be "within **100m** of the HV customer's incoming switchgear", which "limits the length of customer cable and the amount of customer equipment protected and isolated by WPD's protection" (§4.2).
  - Every customer connection gets an **emergency trip button** in the metering room (§10.1, 10.3).
  - Arrangement 1, a single non-extensible CB (200 A), is unsuitable for customer cable connections "since the earth switch on the customer / IDNO side of the circuit breaker is not fully rated" (§3.1.1).
- **Incomer vs outgoing CB placement — sourced pattern:** utility side = LBS ring + **outgoing (tee-off) CB with relay** feeding the customer's metering. Customer side = **incomer CB with O/C + E/F**, graded below the utility CB (DEWA 0.3 s margin). Sources: R16-01 §4.1.1, R16-05 §3, R16-09. **Mixed read/snippet. The SEC-specific grading margin is NOT FOUND.**

**Extensible vs non-extensible (definitions)**
- ABB: SafeRing is the RMU and "can be delivered as an extendable ring main unit". SafePlus is "flexible, extendable compact switchgear", with up to five modules in one SF6 tank and more tanks joined "by using external busbars". Modules "can be delivered prepared for future extension" (R16-06 p.~10). **read**
- Lucy: "Non extensible ring main units are an ideal solution for compact outdoor substations … coupled to the distribution transformer, forming a compact outdoor package substation". The extensible range adds a function "on the left, right or both sides … without the need to transfer SF6 gas", via busbar extension bushings and couplings (R16-07 pp.10–12, 30). **read**
- WPD defines "Secondary Switchgear" as normally "non-extensible ring main units, and fuse switch equivalent circuit breakers, however a range of extensible secondary switchgear is also available" (R16-05 §2). **read**
- SEC: 32-SDMS-01 is titled "Non-Extensible" (R15-01). 32-SDMS-12 configurations are "non-extensible" (R16-01 §4.1.1). **read**
- **[assumption]** Game definition: *non-extensible* = one sealed tank with a fixed number of ways, which cannot be added to later. *Extensible* = side bushings that let a new panel be bolted on. Choose extensible when a site is expected to grow, such as a phased development or a future second transformer.

### A3. ATS / automatic changeover logic (now found, R16-01 App. 1, read as images)

**Purpose (§4.1.1, text, read)**
- "If it is placed in a **NOP** point and fed by feeder#1 and feeder#2 is open: As soon as there is no voltage on feeder#1 it will automatically balance on feeder#2", and the reverse.
- Hardware: a "CVI contact (DI) to RTU", an ATS ON/OFF switch and ATS ON/OFF lamps.

**Single line (p.41):** LBS1 and LBS2 each have a capacitive voltage indicator (**CVI1, CVI2**). The CB feeds the transformer. An RTU (ATS) reads both.

**Case A — LBS1 closed, LBS2 open (p.41).** ATS initiates when all of these hold:
1. the ATS selector switch is "IN";
2. LBS1 is closed;
3. CVI1 (at LBS1) signals voltage **not** available;
4. LBS2 is open ("NOTE–HARDWIRE INTERLOCK CONSIDER IN CLOSING LBS2 FOR MORE SAFETY INTERLOCK");
5. CVI2 (at LBS2) signals voltage **available** from feeder-2;
6. the motor supply is healthy **and** SF6 is at normal level.

Output: **open LBS1**, then **close LBS2 after a configurable time delay ("TO BE PROVIDE BY SEC")**. The logic sheet (p.38) shows an RS latch → **TON timer** ("Delay Time") → AND gate, with the timer preset illegible in the scan. **read; numeric delay NOT FOUND**

**Case B — LBS1 open, LBS2 closed (p.42):** the mirror image (open LBS2, delayed close LBS1).

**Case C / D — "FAULT ON BOTH LBS1 & 2" (p.43).** ATS IN, one LBS closed, **no voltage at both** CVIs, motor supply and SF6 healthy → "**OPEN LBS1 & OPEN TRANSFORMER VCB AND ATS BLOCK**" (Case D: LBS2).

**Inputs on the logic sheets (pp.38–39):** "13.8kV S1Q1 ON/OFF", "CVI VOLTAGE AVAILABLE / NOT AV", "ATS IN INDICATION", "GAS PRESSURE LOW", "MOTOR CIRCUIT FAIL". Outputs: "LBS1 ATS OFF/ON COMMAND", "LBS2 ATS OFF/ON COMMAND". **read**

**Site test (p.44), three substations in a row: upstream S/S (LBS3), smart RMU with ATS (LBS1, LBS2), downstream S/S (LBS4)**
- **Situation 1:** smart RMU is the NOP, fed from upstream (LBS3 closed, LBS1 closed, LBS2 open, LBS4 closed). Test: open LBS3 → ATS opens LBS1 and closes LBS2.
- **Situation 2:** fed from downstream. Open LBS4 → ATS opens LBS2, closes LBS1.
- **Situation 3:** as 1 but LBS4 open. Open LBS3 → no voltage either side → ATS opens LBS1 **and the CB of the smart RMU**.
- "To create the situation, the ATS shall be out and put it in before test." **read**

Comparison with round 1: 32-SDMS-13 says the final ATS logic is supplied privately (R15-03 App. 1). 32-SDMS-12 publishes this simple version. **[assumption]** The game can use it directly.

**Caution [assumption]:** an ATS that closes onto a dead feeder that is dead *because of a cable fault* would re-energise that fault. In this logic the closing side must show **voltage available** (CVI2), so the RMU only transfers onto a live source. The game should show that check.

### A4. SF6 pressure numbers (vendor examples)

| Source | Numbers | Status |
|---|---|---|
| ABB SafeRing/SafePlus (R16-06 printed pp.91–92) | Filling **1.4 bar abs at 20 °C**; leakage <0.1 %/yr. Pressure stays "better than **1.35 bar**" over life; type-tested at **1.3 bar**. Manometer scale 1–2 bar abs: **red 1.0–1.2**, **green 1.2–2.0** (or 1.2–1.7). On some models a **yellow 1.7–2.0** zone = **over-pressure** indication. Signalling contact (1 NO/NC) threshold **1.2 bar**. Density switch GMD1 threshold **1.15/1.25 bar**. Full pressure up to 1500 m altitude | read, vendor |
| ABB SafeLink, Trafag (round 1, [S-35]) | 1.2 / 1.1 bar abs; 120 kPa switch point | snippet-only |
| Lucy Sabre (R16-07) | Gauge "green and red sectors to indicate the minimum permissible pressure"; optional remote low-gas alarm 1 N/O. **No numbers** | read |
| SEC 32-SDMS-12 Rev.1 (R16-01 §4.1.6) | green/red only, −10 to +55 °C; safe down to atmospheric. **No numbers** | read |
| SEC 32-SDMS-13 (R15-03) | green / yellow (alarm, closing blocked) / red (all operation blocked). **No numbers** | read (round 1) |

**Watch the colour clash:** in ABB's gauge **yellow = over-pressure** (high), while in SEC 32-SDMS-13 **yellow = low-pressure alarm**. **read (both)**. The game must follow SEC's meaning and should not copy vendor gauge art.

### A5. 32-SDMS-11 and 32-SDMS-12

- **32-SDMS-12 Rev.1: FOUND and read** (R16-01). See §A2, §A3 and §B3. Rev.02 is cited by R16-02 but **NOT FOUND**.
- **32-SDMS-11: NOT FOUND.** The official URL that a search listed (R16-03) returns 404/HTML. The search summary (snippet-only) describes Rev.02 (01/2025) as an "MV Smart Ring Main Unit up to 38 kV" with an integrated RTU, a data concentrator polled by at least two masters, and "impedance-based fault location" sent to SCADA. It is marked internal-confidential, and none of this is verified.

---

## B. SCADA / ADMS operator experience (public)

### B1. Typical screens and functions

| Screen / function | Public evidence | Status |
|---|---|---|
| ADMS = "standard SCADA and FLISR functionality and advanced capabilities" | R16-01 §5.1; R15-03 §5.1 | read |
| **Bay / device dialog → control → confirmation window** | ZEE600: "On the bay dialog box, select the MAIN tab. Select a device in the bay control field", use close/open, then a **confirmation window** ("Confirming the command", Fig. 24). "Insufficient user rights are indicated by a yellow symbol in the form of a human silhouette" (printed p.31). Interlocking active is indicated on the tap-changer control (p.32) | read |
| **Select-before-execute** | SEC RTU: "Select-and-execute sequence", "No more than one control point shall be selected at any given time", operation within 3 s (R15-03 §5.1.4–5.1.6) | read (round 1) |
| **Alarm list / event list** | ZEE600 has an alarm list with states "Alarm received / cleared / acknowledged", "Acknowledge all", and a **chronological event list** with filters (printed pp.37–45) | read |
| Alarm priority | TasNetworks: **urgent** = "Any abnormal condition involving interruption to supply or loss of equipment", reach the origin "within 10–30 minutes". **Non-urgent** (e.g. DC under/over-voltage, AC or DC failure, trip supply failure) "within 1 to 2 hours". "If the type of alarm condition is unknown, then it should be treated as potentially urgent". Procedure: "Acknowledge and silence audible alarm … record indications … Examine protection relays – record indications" (R16-11 §13.3.4, PDF pp.104–105) | read |
| **Tagging** | TasNetworks: isolation items carry "'Isolation Point – Apply DO NOT OPERATE Tag'". The tag "shall only be removed by an Authorised Operator actioning a switching sheet corresponding to the detail on the tag". Where SCADA operates a device, "the Operator shall be identified" on the switching sheet (R16-11, PDF pp.43–46) | read |
| Switching schedules validated against the network model, then PTW | SSEN OSM §2.7 and the Wikipedia DMS article (search summary) | snippet-only |
| Dynamic network colouring | PcVue add-on shows "whether any specific part of the substation (e.g. busbar segment) is **earthed, energized, or de-energized**" and estimates voltage where there are no sensors (R16-14). The Bangladesh REB tender lists a "Dynamic Network Colouring (DNC) function [that] shall combine topological information with the electrical status information" | R16-14 read; REB snippet-only (HTTP 503) |
| IEC or ANSI symbols selectable | ZEE600 "select the electrical symbol standard": IEC or ANSI (printed p.55) | read |
| FLISR inputs | "FLISR depends on information from different sources—such as fault indicators, breaker status, reclosers, and remote terminal unit (RTU)". Centralised, distributed and substation-based variants exist (R16-17 §III) | read |

### B2. Colours and symbols

- **SEC field convention (strongest local source):** ON = white on **red**; OFF = white on **green**; EARTH = black on **yellow**. Smart RMU LEDs: red ON, green OFF, yellow earth (R15-01 §5.4.1; R15-03 §4.3.3). **read (round 1)**
- **High-performance HMI (ISA-101 idea):** "Color should be used sparingly and only where attention is needed". "When they see color on the screen it means attention is needed". It uses contrasting shades of grey for most objects (R16-12). Alarm colours should not be used for anything else (ISA 18.2, via R16-13). **read / snippet-only**
- **No single standard for breaker colours:** a utility forum post says red = closed / green = open is near-universal in North American utilities. A forum and vendor blog say IEC-style practice can be the reverse (search summary). **snippet-only; low reliability**
- One 2026 paper uses red = energised, **grey = de-energised**, amber = unverified, purple = indeterminate, and says it follows control-room practice (R16-15). **snippet-only**
- IEC 61850 / ISA-101 colour tables for distribution: **NOT FOUND** (the standards are paywalled).
- **[assumption]** For the game, use the SEC flag colours for device state (red closed / green open / yellow earthed), to match the 3D RMU flags. Draw energised lines bright, de-energised lines grey, and earthed sections with an earth symbol plus hatching. Keep alarm colours (e.g. flashing red/amber) reserved for alarms, and never use colour alone ([GD-88]).

### B3. What the operator sees when something trips — SEC point list (R16-01 App. 2, p.46, read)

"DATA POINTS LIST FOR 2L1T SMART MRMU (LVL)", columns *Bay/Circuit*, *Point name/Message*, *IOA / IEC object address*, *Remarks*:

| Group | Points (IOA) |
|---|---|
| **DO commands** | Circuit1 (LBS) close/open (1); Circuit2 (TRx) close/open (5); Circuit3 (LBS) close/open (9) |
| **DI per circuit** | close/open indication (double point 11000 / 11001 / 11002); lock/unlock (1000 / 1002 / 1004); ground indication (1001 / 1003 / 1005) |
| **DI common (alarms)** | Remote/Local (11004); **Battery low** (1008); **Gas Low** (1009); **AC power fail** (1010); **Door open** (1011); **DC power fail** (1012, "Main DC power for charger/Circuit Breaker"); **Motor CIRCUIT fail** (1013, "Regrouped information for all circuits"); **RTU Self diagnostic** (1277); **EFI (FAULT INDICATION)** (1278); **Protection Health** (1279); **Protection Trip (Earth fault)** (1280); **Protection Trip (Phase fault)** (1281); **Load Management system operate** (1283) |

**[assumption]** Plausible alarm bursts for the game, built only from these points and the round-1 facts:

- **Cable fault on the ring:**
  1. grid-station feeder CB trip (station alarm);
  2. EFI 1278 at each RMU the fault current passed through;
  3. every RMU on that half of the ring reports AC power fail 1010, and later Battery low if the outage lasts. The RTU has 12 h of battery (R15-03).
- **Transformer / LV-busbar fault at one RMU:** Protection Trip Phase 1281 (or Earth 1280) + Circuit2 open at that RMU only. The feeder CB stays closed.
- **Gas leak:** Gas Low 1009. In smart-RMU logic the yellow stage blocks closing (R15-03).
- **Comms loss:** a dedicated "communication failure" point is **NOT FOUND** in the SEC list. The nearest point is RTU self-diagnostic 1277. **[assumption]** A real master station flags a stale or no-response RTU on its own side.

---

## C. How career/simulation games integrate several professional activities

| Game | Pattern | Evidence | Status |
|---|---|---|---|
| **MS Flight Simulator 2024 career** | No prerequisites to start. "about 54 training courses in the certification tree". Experienced players can go straight to the exam. Training unlocks "more sophisticated activities", then "certifications, new types of planes, activities", then buying aircraft. Good flights "yield XP, money, and improve your pilot reputation". Missions carry a **difficulty rating** to keep novices out of conditions they are not ready for. "every airliner mission is based on a real-life activity", with domain experts consulted | R16-18 | read |
| **Factorio** (new-player design) | Goals: "The player must learn the game, not how to finish the scenario"; "Include as much organic learning as possible"; "limit the environment enough that the player cannot become confused with choice"; "Players should not receive help until they need it"; "No quests without purpose". Lessons: remove early obstacles (first assemblers need no power), teach belts and inserters separately, tie production to consumption | R16-19 | read |
| Factorio | Later reversal: showing new players more mid-game did not fit the vision (FFF #342). Tutorial dialogs avoided (FFF #261) | R16-20 | snippet-only |
| **Car Mechanic Simulator 2021** | "infinite number of randomly-generated orders"; "Revised part-examine mode"; cars "in various conditions"; "Skills and garage upgrade system"; barn finds / auctions / junkyard as side sources of jobs; "Over 4000 unique parts". 95 % positive of 17,381 reviews (snapshot 2026-11-27) | R16-21 | read |
| Car Mechanic Simulator 2015 | Moved from fixed, same-order missions (2014) to jobs of varying length with customers waiting | R16-22 | snippet-only |
| **Wrench** | Developers wanted people to "actually learn" from the game and called realistic repair assemblies the hardest problem | R16-23 | snippet-only |
| **PC Building Simulator** | Career = run a workshop, jobs arrive by in-game **Inbox** ("messages from potential customers"); pay rent and electricity monthly; "Most of the parts are fully licensed from various real-life brands"; a "How to Build a PC" tutorial. Producer: the full release extends both the learning-tool side and the fun side; inspired by Car Mechanic Simulator fans | R16-24 read; R16-25 snippet-only | mixed |
| **Kerbal Space Program** | "Science mode presents a limited selection of parts at the beginning". Career "adds funds, reputation, and contracts"; players "spend funds to purchase parts and upgrade buildings to unlock new features". Build at the space centre, then launch: **you fly what you built**. KerbalEdu adds lessons | R16-26; [GD-15] | read |
| **Cities: Skylines** | Utilities (power, water, sewage) come right after roads and zoning. Population tiers unlock services. Developers saw visible traffic congestion as "an easy-to-comprehend sign of larger problems in a city's design" | R16-27 | read |
| **Train Sim World** | Training Centre as the start hub, with "Start Journey" through the fundamental modules in order; per-train start-up ("cold & dark") procedures practised on foot | R16-28 | snippet-only |
| **Outer Wilds** | The ship log is "a 2D map that is an external representation of the player's knowledge": visited = colour, known only by clue = greyscale, unknown = "?" marks. A rumour view links clues. Its uses are reference, a pointer to what next, and visible progress. Failure is cheap and informative | R16-29 read; R16-30 snippet-only | mixed |
| **Euro Truck Simulator 2** | One skill point per level. Skills **gate job types** on the job board: ADR (hazardous, 6 classes), long distance (400 km → unlimited), high-value, fragile, just-in-time (urgent) | R16-31 | read (fan wiki) |
| SpaceChem postmortem (reused) | "We used too much text to explain things"; histograms over leaderboards | [GD-30] | read (earlier) |

**Extracted patterns** (each one is supported by the rows above)
1. **One hub, many job types arriving as work orders** (PCBS inbox, CMS orders, ETS2 job board).
2. **Certifications gate harder jobs** (MSFS cert tree, ETS2 ADR). The licence is earned by doing training or passing an exam.
3. **Difficulty labels on jobs** so novices pick suitable work (MSFS).
4. **Inspection mode** that reveals hidden condition (CMS "part-examine").
5. **Build then operate the same thing** (KSP; Cities: Skylines, where layout errors show up later as congestion).
6. **Knowledge log that fills in as you discover things** (Outer Wilds ship log). This maps to a codex unlocked by doing.
7. **Teach one concept at a time and keep early obstacles away** (Factorio). Help only when needed, and no purposeless quests.
8. **Economy pressure** (PCBS rent and bills) gives stakes but must not dominate.

---

## D. Visual realism references (Riyadh streets, SEC equipment)

**Public photos are scarce.** Wikimedia Commons' SEC category has 6 files, none of street equipment (checked). Most of the references below are therefore **SEC drawings and specs**, which are better for modelling than photos anyway.

| Item | What the source says | Source / status |
|---|---|---|
| **Package unit substation size** | 13.8 kV, maximum overall: 500 kVA **1800 L × 1500 W × 2200 H mm**; 1000 kVA **2200 × 1500 × 2200**; 1500 kVA **2400 × 1800 × 2200**. A unified concrete foundation for 500/1000/1500 kVA | R16-32 §4.3–4.4, read |
| Unit substation colour | 56-SDMS-07C (2020): "Finish color shall be **RAL 7035**". 56-SDMS-01 (2004): "Cement Gray **RAL 7033**" | R16-32 §4.6.2; R15-07 §4.6.2; read. **[assumption]** RAL 7035 is light grey, RAL 7033 a greenish cement grey; modern units are light grey |
| RMU enclosure | Steel, tamper- and weatherproof, IP54. Lockable doors, padlock hasp, louvres, lifting hooks. Finish "Cement Gray RAL 7035" (the spec pairs this name with 7035). Size 3-way **1500 W × 1100 D × 1700 H mm**; 4-way 1850 W; operating mechanism ≤1300 mm high | R15-01 §5.9–5.10, read |
| **Residential layout** | Drawing "Layout of unit substation and RMU on residential area". The unit substation + RMU stand on separate concrete foundations inside a **"Property of SEC" plot ≥5000 × 2500 mm**, set into the line of the **villa boundary walls** between two villas, facing a **15 m wide road**. **300 mm min. clearance** to the boundary wall. RMU beside the transformer | R16-33 p.2, read (image) |
| Commercial layout | "Layout … on parking area": plot ≥4500 × 3000 mm on the sidewalk side, between parking bays, on a **≥30 m road** in front of buildings | R16-33 p.3, read (image) |
| **Security fence** | Galvanised 2.0 mm steel sheet, powder-coated **RAL 7035**; 80×80 square tube posts; "decorative mesh"; stainless sliding door lock; danger plate; earthing bolt; precast concrete bases 500×500×700 | R16-34 Table 2, read |
| Fence types and height | Types A–D by how many sides have consumer walls (A = open space, B = beside a wall, C = walls on three sides, D = room façade/gate on a street). Height **3.0 m** | R16-36, snippet-only |
| **Danger plate** | MV: white "skull and crossbones" and "DANGER HIGH VOLTAGE" in **Arabic and English** on **red**, 150×150 mm aluminium. LV: 100×100 mm. Number plates: **yellow** 48×20 mm tags in a **black** holder | R16-34 §5.5, read |
| **Crash barriers** | Steel pipe bollards (heavy Ø203 mm for road centres / exposed sites; light Ø152 mm) painted **yellow RAL 1018 with black stripes 183 mm wide**, yellow at the top. Variants for substation, RMU, LV pillar and poles | R16-35 §3, read |
| Metered-RMU room | Pure-white interior, 4 m bi-fold steel doors, meter box on the right of the front wall | R16-02 §7.1.4, 7.1.7, read |
| **Position flags** | Red ON / green OFF / yellow earth | R15-01 §5.4.1, read |
| **Street lighting** | Riyadh started LED street lamps in 2014. In 2021 Tarshid (NESCO) agreed to replace "**74,000 traditional 'sodium' lamps**" in 8 Riyadh-region municipalities with LED, to SASO-aligned unified standards. In 2019, 5 other cities began replacing 200,000 lamps | R16-37, R16-38 read. **Colour temperature: NOT FOUND**. [assumption] mixed scene: mostly white LED, some older orange sodium |
| Kerb / pavement colours, villa wall finishes | NOT FOUND in any public standard | — |
| **Utility trucks** | SEC ordered 100+ IVECO Eurocargo trucks (ML120E22), some with generators fitted in Riyadh, and a crew cab for up to 6 + driver | R16-39, snippet-only. SEC livery photos: NOT FOUND |

---

## Facts for the game (new in round 2)

1. SEC's automated metered RMU for bulk loads is 2 LBS + 1 CB, with the CB panel in the middle, numbered L–T–L = 1–2–3, and is non-extensible. Source: R16-01 §4.1.1, §4.20. [verified]
2. Its relay is auxiliary-powered from 24 V DC with UPS backup and comes from SEC's approved-relay list. The 2004 metered RMU used a self-powered relay. Sources: R16-01 §4.5.1; R15-04 §4.5. [verified]
3. The metered RMU trips the customer after a time delay if the contracted kVA is exceeded. At peak it can shed and then restore automatically; the minimum peak trip setting is 500 kVA. Source: R16-01 §4.14. [verified]
4. Metering VTs sit on the feeder side of the CB. CTs are 400/200/1-1 A (400 A unit) or 600/300/1-1 A (630 A unit), 5P20 protection, 0.2 SF5 metering. Source: R16-01 §4.15. [verified]
5. A customer's metered RMU room is at least 5 × 4 m, white inside, with 1 m clearance at the front and sides, 4 m outward-opening doors and earth resistance ≤5 Ω. Source: R16-02 §7.1, §7.5. [verified]
6. SEC's ATS RMU sits at the normally-open point. When the closed side loses voltage and the open side has voltage, it opens the dead side and closes the live side after a delay set by SEC. Source: R16-01 §4.1.1, App. 1 pp.41–42. [verified]
7. The ATS acts only if its selector is IN, the motor supply is healthy and SF6 is normal. If both sides are dead, it opens the closed LBS and the transformer CB and blocks itself. Source: R16-01 App. 1 pp.41–44. [verified]
8. SEC's smart metered RMU point list includes Gas Low, Battery low, AC power fail, Door open, DC power fail, Motor circuit fail, RTU self-diagnostic, EFI fault indication, Protection health, and separate Earth-fault and Phase-fault trip points. Source: R16-01 App. 2 p.46. [verified]
9. Every SCADA point has an IEC object address. Switch positions are double points; commands are per-circuit close/open. Source: R16-01 App. 2 p.46. [verified]
10. A UK DNO forbids one protection device from protecting more than one ground-mounted transformer. Source: R16-04 §2.1.1. [verified]
11. Transformer HV protection must ride through magnetising inrush of about 10× rated current for 0.1 s, allow overloads up to 150 %, and still discriminate with LV fuses. Source: R16-04 §4.1. [verified]
12. The hardest grading case between HV and LV transformer protection is an LV phase-to-phase fault, because the HV side sees a 2:1:1 current split. Source: R16-04 §4.1. [verified]
13. A UK DNO requires a CB with a (typically self-powered) relay for all new HV customer connections, even for a single customer transformer. Source: R16-04 §2.2. [verified]
14. Vendor and DNO limits for fuse-type transformer protection range from 1000 kVA (WPD standard) to 1500 kVA (WPD, IDNO), 1600 kVA (ABB) and 2 MVA (Lucy); above that, a CB with relay. Sources: R16-04, R16-05, R15-19, R16-07. [verified, non-SEC]
15. Self-powered RMU relays can block overcurrent tripping during transformer energisation by detecting second-harmonic inrush current. Source: R16-08 §4.3. [verified, vendor]
16. The utility's CB for an HV customer should be within 100 m of the customer's incoming switchgear, to limit how much customer equipment the utility's protection covers. Source: R16-05 §4.2. [verified, UK]
17. In Dubai, the customer's incomer must be a CB with O/C and E/F relays, graded 0.3 s below the utility's protection. Source: R16-09. [snippet]
18. One vendor's SF6 RMU is filled to 1.4 bar abs at 20 °C. Its gauge is red below 1.2 bar, and its low-pressure contact switches at 1.2 bar. Source: R16-06 pp.91–92. [verified, vendor]
19. On that vendor's gauge yellow means over-pressure, whereas on SEC's smart RMU yellow means low-pressure alarm. Sources: R16-06; R15-03 §4.1.6. [verified]
20. Non-extensible RMUs are one sealed unit for compact package substations; extensible units can be extended left, right or both sides without handling SF6. Source: R16-07 pp.10–12. [verified, vendor]
21. Urgent control-room alarms (loss of supply or equipment) should be attended within 10–30 min, non-urgent ones within 1–2 h, and unknown alarms treated as urgent. Source: R16-11 §13.3.4.5. [verified, Tasmania]
22. A "DO NOT OPERATE" tag on an isolation point may be removed only by an authorised operator working the matching switching sheet. Source: R16-11 PDF p.46. [verified, Tasmania]
23. High-performance HMI practice keeps screens mostly grey and uses colour only where attention is needed. Source: R16-12. [verified]
24. FLISR uses fault indicators, breaker status, reclosers and RTU data. Source: R16-17 §III. [verified]
25. In SEC residential layouts the unit substation and RMU sit on their own concrete foundations in an SEC-owned plot of at least 5 × 2.5 m, set into the villas' boundary-wall line on a 15 m road. Source: R16-33 p.2. [verified]
26. SEC package unit substations are at most about 1.8–2.4 m long, 1.5–1.8 m wide and 2.2 m high, painted RAL 7035. Source: R16-32 §4.3, §4.6.2. [verified]
27. SEC RMU enclosures are about 1.5 m wide (3-way), 1.1 m deep and 1.7 m high. Source: R15-01 §5.10. [verified]
28. SEC danger plates show a white skull and crossbones with "DANGER HIGH VOLTAGE" in Arabic and English on red. Source: R16-34 §5.5.2. [verified]
29. SEC crash-protection bollards are painted yellow RAL 1018 with black stripes 183 mm wide. Source: R16-35 §3.3. [verified]
30. Riyadh has been replacing sodium street lamps with LED since 2014; 74,000 sodium lamps were contracted for replacement in 2021. Sources: R16-37, R16-38. [verified]

---

## Design implications for one integrated game

1. **One city, one network model, four job types on one work-order board.** Use Design review, Install/commission, Operate (SCADA) and Inspect/Fault. Orders arrive in an inbox like PCBS/CMS (R16-24, R16-21), each with a difficulty label like MSFS (R16-18). Every order points at a real asset in the shared model, so the work stays one career and does not split into mini-games.
2. **Persist the design into operation (KSP pattern, R16-26).**
   - An RMU type approved in a design review (e.g. 2L1T metered with ATS, R16-01) is the one later installed at that plot.
   - Its exact SCADA point list (R16-01 App. 2) appears in the operator's RMU detail screen.
   - A wrong approval (fuse tee-off on a large transformer, a relay drawn on an LBS) causes a sourced consequence later, such as an uncleared LV phase-phase fault (R16-04 §4.1) or a feeder trip instead of a local trip (R15-02 App. 2.1.1).
3. **Certifications gate job types (MSFS cert tree, ETS2 skills; R16-18, R16-31).**
   - Example tiers: *Operator I* (read SCADA, acknowledge alarms), *Switching authorisation* (tags, select-before-execute), *Protection reviewer* (fuse vs CB, grading), *Bulk-customer reviewer* (metered RMU, customer incomer grading). Pass each by playing a short training scenario first.
4. **SLD review as a compatibility checker with clear feedback (PCBS pattern).** Turn round 1's checklist (file 15 §4.4) plus these round-2 rules into named checks:
   - "CB not in middle" (R16-01 §4.1.1);
   - "VT on wrong side of CB" (§4.15.1);
   - "fuse on >1500 kVA transformer" (R16-05; vendor limits);
   - "customer incomer missing CB/O/C/E/F" (R16-09; snippet-only, so label it "Dubai practice").
   Each failed check cites its source in the codex.
5. **Operator screens built from SEC's own points (R16-01 App. 2).**
   - Overview map → feeder single-line → RMU detail with the point list and IOA numbers (shown as an expert toggle) → time-stamped alarm/event list with acknowledgement → control dialog using select → execute → confirm (R15-03 §5.1.4; R16-16 p.31).
   - Use the TasNetworks priorities for alarm triage scoring (R16-11).
6. **Colour language:** device state uses SEC flag colours, red ON / green OFF / yellow EARTH (R15-01), the same on the 3D flags and the SCADA symbols. Lines: energised bright, de-energised grey, earthed hatched + symbol (R16-14, R16-15 snippet). Keep the rest of the HMI grey so alarms stand out (R16-12), and back every colour with a shape or text ([GD-88]).
7. **ATS as a teachable automation event.** Script the SEC Appendix-1 cases A–D (R16-01 pp.41–44) and let the player run SEC's own three-situation site test (p.44) as a commissioning job. Show that the transfer happens only if the other side is live and SF6/motor are healthy.
8. **Fault scenarios that differ in "what the network sees".**
   - Transformer/LV fault → only one substation dark, Phase/Earth trip point at that RMU (R16-01; R15-02).
   - Ring cable fault → feeder CB trip, EFI chain, AC-fail alarms across half the ring, then FLISR/manual isolation (R16-17; [OP-05]).
   - Gas low → closing blocked (R15-03).
   These three cover protection, operations and inspection in one city.
9. **Inspection jobs with an "examine" view (CMS, R16-21).**
   - The gas gauge reads against SEC zones. Do **not** reuse ABB's yellow = over-pressure art (R16-06 vs R15-03).
   - Also: battery/charger alarms, door-open, crash-barrier and fence condition (R16-34, R16-35), and the danger plate present (R16-34 §5.5).
10. **Codex unlocked by doing (Outer Wilds ship log, R16-29).** Entries start as "?" and fill in when the player meets the item in a job, e.g. "Inrush 10×In/0.1 s" after energising a transformer (R16-04). Each entry carries its source ID and a read/snippet/assumption badge.
11. **Teach one concept at a time (Factorio, R16-19).** In early jobs only ring switches exist (no protection). The CB/relay arrives later, then automation. Offer help only on failure. No purposeless quests: every job restores or protects real customers.
12. **City modelling from SEC drawings.**
    - Residential plots get an SEC unit-substation niche in the villa wall line on 15 m roads (R16-33), light-grey RAL 7035 boxes at about 2.2 m high (R16-32) with the RMU beside (R15-01 §5.10), a grey steel fence with decorative mesh and a red Arabic/English danger plate (R16-34), and yellow/black bollards where cars can hit (R16-35).
    - Night lighting is a mix of white LED with some orange sodium (R16-37). The mix is an [assumption]; no colour temperature was found.

---

## Open questions for round 3

1. 32-SDMS-11 (Rev.02, 2025) and 32-SDMS-12 Rev.02 full texts: try SEC Arabic pages, tender portals (Etimad) or Wayback snapshots of the .ashx links.
2. The SEC ATS transfer delay and the 32-SDMS-12 App. 2 ATS I/O page (pp.47–48, not yet viewed). Also DPMS-02 relay specs and DES-P04 setting guidance.
3. The SEC grading margin between its feeder/RMU relays and a customer incomer (DEWA uses 0.3 s; SEC is unknown). Any SEC "requirements for direct 13.8 kV supply" document.
4. Public SEC or GCC control-centre screenshots (news photos of the Riyadh distribution control centre, ADMS vendor case studies) to calibrate the HMI look.
5. The SDCS-02-11 fence text (types A–D, 3.0 m) from an official SEC URL; and SDCS-02 protective barrier drawings for an RMU-only site (pages 12–13 not viewed).
6. Riyadh LED street-light colour temperature (Tarshid/SASO lighting specs), and kerb/pavement colour conventions (Amanah streetscape manuals).
7. Photos of SEC crews and vehicles (SEC newsroom / SPA Arabic) for truck livery.
8. A public worked example of an RMU relay setting for a 1000/1500 kVA, 13.8 kV transformer (pickup, high-set above LV-fault current, inrush) to calibrate the in-game protection-review puzzle.
9. Fuller design talks: Car Mechanic Simulator and PC Building Simulator postmortems (GDC Vault / Game Developer), and the KSP career-mode design history.
