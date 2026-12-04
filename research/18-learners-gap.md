# 18 — Learners and the gap: what is hard, what exists, what the exams ask, who the audience is

_Round 1, researched 2026-12-04. Scope: A1 hard topics and misconceptions, A2 existing tools (Arabic and English) and their gaps, A3 the Saudi exam outlines (SCE / Qiyas / ETEC) and the NCEES FE Electrical and Computer specification, mapped to the proposed Tayyar / تيّار labs, A4 the realistic KSA audience._
_Every claim cites a source ID (LRN-xx, table at the end). Labels follow the project convention: **[V]** read in the primary source; **[V-sec]** read in a faithful secondary write-up (news article, mirror copy); **[S]** search snippet or abstract only; **[D]** our own inference or design opinion, not a finding._

**Five things to know first**

1. The strongest measured evidence on misconceptions comes from small studies, not from a concept inventory. One test of 120 third-year EE students found 64% held the expected misconception on active vs reactive power, 45% on reactive power, and **88% on earth vs neutral ("zero-grounding")** (LRN-01) [V]. No validated concept inventory for power engineering turned up in this round (see Open questions).
2. **FahadApp (فهد آب)** is a direct Arabic competitor that this project has not recorded before. A Saudi engineer-trainer runs it, and it already offers Arabic interactive labs for power-factor correction, generator synchronisation and three-phase neutral current, 20 calculators (voltage drop, short circuit), and an Arabic FE review (LRN-38, LRN-39, LRN-40, LRN-41) [V]. The gap it leaves is depth, linked representations and offline use, not "nothing in Arabic exists".
3. The claim that "PhET in Arabic covers basic circuits only" is **only partly true**. Arabic builds exist for *Circuit Construction Kit: AC*, *CCK: AC Virtual Lab* and *Faraday's Electromagnetic Lab* (with transformer and generator) (LRN-16, LRN-17, LRN-18) [V]. What is true is that none of these builds shows phasors, power factor or three-phase systems (LRN-16, LRN-18) [V].
4. **The SCE's own "Electrical Engineering Standards" / study-guide PDFs could not be read.** saudieng.sa refused or reset every connection from this environment, and the Wayback Machine copies were blocked. What is known about them is snippet-only (LRN-48, LRN-49) [S]. Two related official documents were read in full: the 2013 Qiyas students' manual for the electrical discipline exam (LRN-53) and the ETEC 2025 Academic Standards for EE programs, which underpin ETEC's new "Jahiziyah" graduate test (LRN-54, LRN-55) [V].
5. In the verified outlines, the labs that map cleanly are **phasors, power and power factor, three-phase, transformer, voltage drop and motors**. **Per-unit, IEC 60909 short circuit, IDMT grading and TN/TT/IT earthing are not named** in the NCEES FE Electrical and Computer specification (LRN-46) [V]. They are practice-level topics (the PE / working-engineer layer), and the labs should be sold as such, not as FE prep.

---

## A1. Which topics are hardest, and why

### A1.1 What the evidence says

| Finding | Evidence | Label |
|---|---|---|
| **Active vs reactive power is misunderstood by most third-year students.** In a 20-item concept test given to 120 third-year EE students (Gazi University, Turkey), 63.6% picked the expected misconception on "Active and Reactive Power" and 45.3% on "Reactive Power". The authors say students treat "power" as something that is always "used or work", and many computed the coil's and the resistor's voltage with "the same actual power". 44.3% confused power with work. | LRN-01 | [V] |
| **Earth vs neutral is the worst item of all.** The "Zero-Grounding" item had the highest misconception rate, 88%. Students "cannot understand the difference between the earth and neutral", and they confuse "resetting" with grounding. Impedance vs inductance was 76.8%. | LRN-01 | [V] |
| **Students blame rote learning.** In the same study, 70% attributed their misconceptions to teacher-centred, memorisation-based teaching. | LRN-01 | [V] |
| **Textbooks themselves seed the reactive-power confusion.** Fetea and Petroianu (University of Cape Town) argue that textbooks first say reactive power is neither produced nor consumed, then derive "reactive power losses" on a line, which looks like a contradiction. They trace this to a drift in what "reactive power" means. | LRN-02 | [V] |
| **Popular Arabic content repeats the "wasted energy" idea.** An Arabic explainer describes reactive power as energy that is "غير المستخدمة" (unused). | LRN-43 | [V] |
| **AC misconceptions are under-studied at university level.** A 2018 ASEE systematic review of 20 years of circuit-misconception papers found 15 articles. Only 2 dealt with AC: "identifying what is alternating" and "interpreting characteristic phase behavior". **None of the 15 articles tried to fix the misconceptions they found.** | LRN-03 | [V] |
| The AC items in that review come from a Vanderbilt interview study with 18 students (Biswas et al., 1998). Sangam and Jesiek (IEEE Trans. Educ., 2015) found conceptual gaps shared across 5 circuits textbooks. | LRN-04, LRN-05 (cited in LRN-03) | [S] |
| **Phase is relative, and that trips students up.** An instructor-written open module lists "easily misunderstood" phasor ideas. A single waveform "cannot have a phase value at all". Students misread leading and lagging on an oscilloscope. +90° and −270° are the same shift. They assume the 0.707 RMS ratio holds for every waveform, although it holds "for perfect sine-waves only". Complex-number entry on calculators causes errors. | LRN-06 | [V] |
| Interactive lecture demonstrations improved phasor understanding, but confusion about leading vs lagging voltages, and about how phasors add, persisted. Students also add AC voltages without regard to phase. | LRN-12 | [S] |
| Experienced third-year students measuring active power fell back on "power = current × voltage" and ignored the phase shift. This is a work-in-progress paper. | LRN-13 | [S] |
| **Senior power students may not catch wrong power-factor-correction work.** At Georgia Tech (ECE 4320, a first power-systems course for seniors and first-year graduate students), students had to find and correct errors in ChatGPT answers to power-factor-correction problems. The authors report that many students struggled to spot the errors from the newer model. They warn that tolerating "errors in units, sign conventions, or phasor arithmetic" can turn into "megawatt-scale mistakes". | LRN-07 | [V] |
| **Three-phase: delta is the stumbling block.** In a 2025 ASEE course design, most students found three-phase analysis "more straightforward" after converting the delta to an equivalent wye. The course tests phase-to-neutral and line-to-line voltage, current and power. (This is an instructor observation, not a misconception study.) | LRN-08 | [V] |
| **Power-system dynamics feel abstract and maths-heavy**, and lab hardware is scarce. Students "find it hard to understand how system variables change during disturbances". | LRN-09 | [V] |
| **Power education materials have changed little.** A 2025 ASEE review says "the legacy nature of power systems has resulted in limited novelty in educational materials". It also cites a significant gap between power-engineering education and practice. | LRN-10 | [V] |
| **Per-unit is taught as arithmetic, not interactively.** The authors of a GUI per-unit / symmetrical-components tool note that every textbook covers per-unit, yet it "is still not an interactive method for teaching". | LRN-14 | [S] |
| **Protection is hard to teach in a short time.** Overcurrent-coordination teaching tools plot several time-current curves together so students can see how the settings interact. | LRN-15 | [S] |
| **Game-based learning in power rarely measures learning.** A structured review of 2002–2021 work found that only 42% of education papers and 37% of training papers evaluated learning efficacy, mostly through post-surveys. | LRN-11 | [S] |

### A1.2 Concrete misconceptions a simulation could target

[D] This list is drawn from the findings above. Each item names the evidence and a lab move that would create cognitive conflict, the strategy that LRN-01 recommends.

| # | Misconception (student's belief) | Evidence | Lab move that confronts it [D] |
|---|---|---|---|
| M1 | "Reactive power is wasted or consumed energy, like a loss." | LRN-01, LRN-02, LRN-43 | Show instantaneous p(t) splitting into a part with a non-zero average and a part that averages to zero. Integrate energy over one cycle: Q delivers no net energy, yet it raises the current and the I²R loss in the cable. |
| M2 | "Power = V × I" (phase ignored). | LRN-13, LRN-01 | Hold V and I fixed and sweep only the angle; a wattmeter reading falls to zero at 90°. |
| M3 | "A capacitor bank lowers the load's kW" / "more kvar compensation is always better". | LRN-07; LRN-41 notes that current rises again past the ideal point | Sweep the capacitance: source current and PF move, load kW stays flat, and overcompensation turns the PF leading. |
| M4 | "A single waveform has a phase" / lead and lag read the wrong way. | LRN-06, LRN-12 | Phase readout appears only when a reference is chosen. A time cursor shows which wave peaks first. |
| M5 | "AC voltages add as numbers." | LRN-12 | Series RL: V_R + V_L ≠ V_supply on the meters, and the phasor triangle closes. |
| M6 | "Line and phase quantities are interchangeable" / √3 applied in the wrong place. | LRN-08 (delta difficulty); line/phase errors are reported mainly by exam-prep blogs, see Open questions | Toggle star/delta on the same load, with V_LL, V_LN, I_line and I_phase shown side by side. |
| M7 | "Total three-phase instantaneous power pulsates like single-phase." | Qiyas sample question 7 tests exactly this (LRN-53) | Plot p_a + p_b + p_c (flat for a balanced load), then unbalance it. |
| M8 | "Neutral and earth are the same conductor." | LRN-01 (88%) | Earthing lab: TN-S vs TN-C-S vs TT, with a fault on each. Show where the fault current returns and the touch voltage. |
| M9 | "Per-unit is just dividing by a base" (no sense of whether values are reasonable). | LRN-14 [S] | The same feeder shown in ohms and in pu, with the transformer ratio disappearing in pu. |
| M10 | "A relay curve is a single number" (TMS/PSM interaction not seen). | LRN-15 [S]; LRN-22 has a lab on "the effect of PSM and TSM" | Drag the pickup and the TMS and watch the curve and the grading margin move. |

---

## A2. What already exists, and the gap each leaves

### A2.1 Notes on the main options

- **PhET (Univ. of Colorado).** *Circuit Construction Kit: AC* has an AC source, capacitors and inductors (strings found in the build). It has no "phasor", "power factor" or "three-phase" strings (LRN-16) [V]. *Faraday's Electromagnetic Lab* has transformer and generator content (LRN-18) [V]. Arabic builds of all three relevant sims load from phet.colorado.edu with Arabic titles: "أدوات بناء الدائرة: AC", "بناء الدائرة الكهربائية: مختبر محاكاة AC", "مختبر فاراداي الكهرومغناطيسي" (LRN-16, LRN-17, LRN-18) [V]. A mirror of PhET's Arabic list also shows the AC+DC kit (LRN-19) [S]. [D] PhET is pitched at school and early university physics. It stops where power engineering starts.
- **Virtual Labs India (vlab.co.in, Ministry of Education).** There are 30 electrical labs, including Power Systems II (IIT Roorkee), Virtual Power Lab (Dayalbagh), Electrical Machines (COEP, IIT Roorkee), High Voltage (IIT Kharagpur) and Substation Automation (NITK). Some older labs are Flash-based and need VirtualBox, and some require a login (LRN-20) [V]. Power Systems II offers 10 experiments: Y-bus, Gauss-Seidel, Newton-Raphson, fast-decoupled and DC load flow, SMIB transient stability, LFC droop, state estimation, contingency analysis and economic dispatch. It has **no fault or protection experiment** (LRN-21) [V]. The Dayalbagh Virtual Power Lab does cover an overcurrent relay "and the effect of PSM and TSM", transformer differential protection, the Buchholz relay, sequence reactances and the Ferranti effect (LRN-22) [V]. No language other than English was shown (LRN-20) [V].
- **Falstad CircuitJS.** Its example list includes "Power Factor", "Power Factor Correction", several transformers and a "Phase-Sequence Network" (LRN-23) [V]. A GPL offline desktop build exists (LRN-24) [S]. [D] It is a general circuit sandbox: English only, no power-system framing, and no three-phase example was found in the list.
- **Calculators.** IDMT calculators exist as a MATLAB File Exchange tool (IEC 60255-3 / IEEE C37.112) and as Schneider MiCOM/Sepam Excel sheets (LRN-31) [S]. Free IEC 60364-5-52 cable-sizing / voltage-drop web tools exist, such as elek.com (LRN-32) [S]. Free IEC 60909 web calculators found were personal, unvalidated pages. The credible implementations are in commercial packages: EasyPower, ETAP, SKM (LRN-33) [S]. [D] All of these compute an answer. None explains why the curve or the number looks the way it does.
- **Open courseware.** MIT OCW 6.061 (Kirtley) has free notes covering AC power flow, polyphase networks, symmetrical components and load flow (LRN-29) [S]. NPTEL has full video courses on power-system analysis (including symmetrical components and faults) and on protection (LRN-30) [S]. [D] These are strong on theory, non-interactive, and in English.
- **Professional packages.**
  - PowerWorld's free Simulator is limited to 13 buses, "licensed for educational use and evaluation purposes only", and runs on 64-bit Windows only (LRN-25) [V].
  - PSCAD Free Edition is limited to about 15 electrical nodes (LRN-26) [S].
  - DIgSILENT offers a free thesis licence and a 30-day demo; a student licence exists, cost unstated (LRN-27) [S].
  - ETAP gives no-fee student use only through participating universities (LRN-28) [S].
  - King Saud University's power-system simulator lab uses ETAP and PSCAD (LRN-45) [S].
- **Grid games and operator training.**
  - *Blackout USA* (Texas A&M, Birchfield group) is a free web prototype of grid operations. It is "simplified" for teaching, works best in Firefox, and does not work on mobile (LRN-34) [V].
  - *Griddle* (CITRIS / UC Berkeley) is a SimCity-like grid-building game for secondary school students (LRN-35) [S].
  - INL's *Grid Game* teaches load/generation balance in a resilient-control course (LRN-36) [S].
  - Commercial distribution operator-training simulators come from GE Vernova (DOTS, part of ADMS), SOS International, HSI, Schneider (EcoStruxure OTS) and EPRI GridEd. EPRI's course is listed at US$1,600 per person (LRN-37) [S].
  - [D] None is Arabic. None is about MV fault response at the RMU/feeder level that Tayyar's game covers.
- **Arabic resources.**
  - **FahadApp** (م. فهد رفاعي, Saudi power consultant and trainer) offers 4 phenomenon simulators (corona, skin effect, Ferranti, transformer magnetism), a generator-synchronisation control room, a power-factor-correction lab, a harmonics lab, "neutral current in three-phase systems", DC machines and solar labs, 20 calculators (voltage drop, short-circuit current, PF), a 212-page encyclopedia and an FE review (LRN-38, LRN-39) [V].
  - Its PF lab is single-phase at 60 Hz. It shows a power triangle, a results table and PF-vs-C and I-vs-C charts, but "does not show phasor diagrams or waveforms" (LRN-41) [V].
  - Its FE guide covers "FE Electrical and Computer" with 16 topics, says it does not represent NCEES, and gives no weights (LRN-40) [V].
  - Pricing, accounts and offline use are not stated (LRN-38, LRN-39) [V].
  - Other Arabic material: a school-level transformer turns-ratio simulation (LRN-42) [V], video courses on m3aarf.com (LRN-44) [S], and explainer articles (LRN-43) [V].

### A2.2 Comparison table

| Product | Audience | Language | Strengths | Gap for Tayyar's audience |
|---|---|---|---|---|
| PhET CCK: AC / AC Virtual Lab (LRN-16, LRN-17) | School and intro university physics | Many incl. **Arabic** [V] | Excellent interaction design; free; HTML5 | No phasors, PF, three-phase or power-system context |
| PhET Faraday's Electromagnetic Lab (LRN-18) | School physics | Incl. **Arabic** [V] | Transformer and generator induction | Physics of induction only; no equivalent circuit, loading, regulation or per-unit |
| Virtual Labs India, PS-II (IIT Roorkee) (LRN-21) | Indian BTech | English | Load flow, stability, LFC, dispatch | No faults or protection; not Arabic; partly login- or Flash-dependent (LRN-20) |
| Virtual Labs India, Virtual Power Lab (DEI) (LRN-22) | Indian BTech | English | Overcurrent relay PSM/TSM, differential, sequence reactances | Lab-procedure format, not exploratory; not Arabic |
| Falstad CircuitJS (LRN-23, LRN-24) | Hobbyists, students | English | Free, open source, offline build, PF examples | Generic circuit sandbox; no power-system framing; no three-phase example seen |
| IDMT / voltage-drop / IEC 60909 calculators (LRN-31, LRN-32, LRN-33) | Practising engineers | English | Quick answers | Black-box numbers; validation unclear for free ones; no teaching |
| MIT OCW 6.061, NPTEL (LRN-29, LRN-30) | University | English | Rigorous theory, free | Not interactive; not Arabic |
| PowerWorld free (13-bus), PSCAD Free, DIgSILENT, ETAP (LRN-25 to LRN-28) | University labs, industry | English | Industry-grade models | Windows, licences or university-gated; steep learning curve; no concept scaffolding |
| Blackout USA, Griddle, INL Grid Game (LRN-34 to LRN-36) | Students, school | English | Game framing of grid operation | Transmission/bulk-system focus; prototypes; not Arabic |
| Distribution OTS (GE Vernova, SOS, HSI, EPRI) (LRN-37) | Utility operators | English | Realistic control-room training | Expensive, utility-bound; not for learners at large |
| **FahadApp** (LRN-38 to LRN-41) | Saudi/Arab students, technicians, engineers | **Arabic** | Arabic-native; KSA context (bill calculator); PF, sync, three-phase neutral, harmonics; FE review | No phasor or waveform view in PF lab (LRN-41); offline, price and account status not stated; no protection-curve, per-unit or earthing labs listed (LRN-38) |
| m3aarf, e3arabi, fr71b (LRN-42 to LRN-44) | General Arabic learners | Arabic | Accessible | Video or text, or school-level; e3arabi repeats the "unused energy" framing (LRN-43) |

**[D] The gap Tayyar can honestly claim:** no source found combines (a) Arabic-first RTL, (b) offline and account-free use, (c) linked representations (phasor + waveform + triangle + meter, as PhET does) for **power-engineering** topics, (d) protection, earthing and per-unit at practitioner depth with IEC framing, and (e) a link to an MV fault-response game. FahadApp overlaps on (a) and partly on PF and three-phase, so the differentiation has to rest on (b) through (e), not on language alone.

---

## A3. The exam outlines and what each lab can honestly cover

### A3.1 Which exam is "the FE"? Status of each official document

| Document | What it is | Status |
|---|---|---|
| NCEES FE Electrical and Computer CBT specification, "Effective Beginning with the July 2020 Examinations" | 110 questions, 6 h, 17 knowledge areas with question ranges | **[V]** read in full (LRN-46) |
| NCEES FE exam page | "NCEES administers exams in Saudi Arabia under an agreement with the Saudi Council of Engineers (SCE)"; SCE approves first; US$250 FE fee | **[V]** (LRN-47) |
| SCE Professional Accreditation Guide 1445 / 2024 (published on the public-consultation platform) | Defines "درجة مشارك" (associate grade) as requiring passing "اختبار أساسيات الهندسة", and names the FE as "Fundamentals of Engineering Exam". The FE is required, for example, for graduates of programmes that are not academically accredited and for engineering technicians upgrading to engineer. | **[V]** (LRN-52). It is a consultation draft; the final text was not checked. |
| SCE "Engineering Fundamentals Exam — Study Guide for Electrical Engineering Exam" (saudieng.sa) | Copyright QIYAS and SCE; two 3-hour sessions; electrical topics coded EE-Tn (Topic 2 = Power Systems, e.g. indicator "EE-T2-02 Model and calculate parameters of transmission lines"); a "% of Test" table | **[S] snippet-only** (LRN-48). Snippets show Control Systems 10%, Digital Systems 12%, Computer Systems 10%; **the Power Systems weight was not visible**. One snippet lists nine topic areas (circuits, power systems, electromagnetics, control, communications, signal processing, electronics, digital, computer); another lists five. Unresolved. |
| SCE "Electrical Eng Standards.pdf" (saudieng.sa / portal.saudieng.sa) | Probably the "Electrical Engineering Standards" document the owner means | **[S] title only** (LRN-49). Could not be downloaded (connection reset; portal host returns 404). |
| SCE "General Eng Standards.pdf" | General part; snippet shows "Electricity and Magnetism 3%", "Engineering Drawing 4%" | **[S]** (LRN-51) |
| SCE PE Electric Power study guide, May 2019 | PE level; codes PWRE-T2 Electric Circuit Analysis, PWRE-T3.2 three-phase power transformers, PWRE-T5 Power System Operations; references SBC 401 | **[S]** (LRN-50) |
| Qiyas "Students Manual for the Exam: General Engineering and Electrical Engineering Discipline" (copyright 2013; Majmaah University copy) | Exit exam for final-year students "planned by the ministry of higher education and administered by Qiyas". Session 2 (electrical) has 50 MCQs, 100 marks, 3 h, covering **Power, Machines, Control, Communication, Electronics**. Sample questions include PF correction (4 MW load, 2 MVAR capacitor), total instantaneous power of a balanced three-phase load, and a transformer with turns ratio 11:1. | **[V]** (LRN-53). Historical: it is from 2013 and may describe a predecessor of the current SCE/Qiyas test. |
| ETEC Professional Engineer Test page | Comprehensive fundamentals test for working engineers seeking the associate rank; discipline part of 50 questions in 3 h; electrical is one of six disciplines; "developed and executed by NCA" under an agreement with SCE | **[S]** (LRN-56). The page rendered empty when fetched. |
| ETEC Academic Standards for Electrical Engineering Programs, 2025, v2.0 | Minimum knowledge units for BSc EE programmes. Core GKU weights: Electrical Circuits 25%, Electronics 25%, Electromagnetics 15%, Signals and Systems 20%, Digital Systems 15%. **There is no Power or Machines GKU.** | **[V]** (LRN-54) |
| ETEC "Jahiziyah" (جاهزية) graduate standardised tests guide, phase 4, 2026 | Covers 51 specialisations including **Electrical Engineering**; MCQ; 120 minutes for EE; held 1–17 Feb 2026 in university computer labs; targets students expected to graduate in 2025/2026; built from "وثيقة المعايير التخصصية ونواتج التعلم" for each specialisation | **[V]** (LRN-55) |

**Conclusion on the owner's terms [D].** "FE" for a Saudi electrical engineer most plausibly means the Fundamentals of Engineering exam that SCE requires for the associate grade (LRN-52). NCEES runs an FE in Saudi Arabia under an SCE agreement (LRN-47) [V]. SCE's site also describes a Qiyas-run electrical fundamentals test (LRN-63) [S]. Which one is current, or whether both run, could not be settled (see Open questions). "Electrical Engineering Standards" probably refers to the SCE PDF of that name (LRN-49) [S]. It may also be confused with ETEC's "Academic Standards for Electrical Engineering Programs" (LRN-54) [V], which is what ETEC's Jahiziyah graduate test is built on (LRN-55) [V]. **No SCE topic weight for power systems is recorded here, because none was read.**

### A3.2 NCEES FE Electrical and Computer: the parts relevant to Tayyar (verbatim headings, LRN-46 [V])

| Knowledge area | Number of questions (of 110) | Sub-items (verbatim) |
|---|---|---|
| 3. Ethics and Professional Practice | 4–6 | C. Safety (e.g., grounding, material safety data, PPE, radiation protection) |
| 5. Properties of Electrical Materials | 4–6 | B. Electrical (e.g., conductivity, resistivity, …); C. Thermal (e.g., conductivity, expansion) |
| 6. Circuit Analysis (DC and AC Steady State) | 11–17 | E. Waveform analysis (e.g., RMS, average, frequency, phase, wavelength); F. Phasors; G. Impedance |
| 9. Electronics | 7–11 | D. Instrumentation (e.g., measurements, …); E. Power electronics (e.g., rectifiers, inverters, converters) |
| 10. Power Systems | 8–12 | A. Power theory (e.g., power factor, single and three phase, voltage regulation); B. Transmission and distribution (e.g., real and reactive losses, efficiency, voltage drop, delta and wye connections); C. Transformers (e.g., single-phase and three-phase connections, reflected impedance); D. Motors and generators (e.g., synchronous, induction, dc) |

Power Systems is therefore about 7–11% of the exam. Circuit Analysis, where the phasor material sits, is about 10–15% (computed from LRN-46).

### A3.3 Lab-by-lab mapping (only what the verified text names)

Legend: **Yes** = named in the outline; **Partial** = part of the lab is named; **No** = not named; **?** = only a snippet-level document might cover it.

| Proposed lab | NCEES FE E&C (LRN-46) [V] | ETEC EE Academic Standards / Jahiziyah EE (LRN-54, LRN-55) [V] | Qiyas 2013 electrical session (LRN-53) [V] | SCE EE study guide / standards (LRN-48, LRN-49) |
|---|---|---|---|---|
| Phasors and AC basics | **Yes**: 6.E, 6.F Phasors, 6.G Impedance | **Yes**: SKU 1.2 topic "Sinusoids and phasors"; SLO 4 (RMS, phase…), SLO 5 (phasor analysis) | Partial: "Power" subject; no phasor-specific sample seen | ? (circuits topic exists; weight unread) |
| Power and power factor | **Yes**: 10.A "power factor" | **Yes**: SLO 7 "Calculate AC power and power factor corrections" | **Yes**: sample question 2 (PF correction) | ? |
| Three-phase systems | **Yes**: 10.A "single and three phase"; 10.B "delta and wye connections" | **Yes**: SLO 6 "Solve balanced three-phase circuits"; SLO 5 "star-delta and delta-star transformation" | **Yes**: sample question 7 (three-phase instantaneous power) | ? |
| Transformer | **Yes**: 10.C (single- and three-phase connections, reflected impedance); 10.A "voltage regulation" | **No** (Electromagnetics GKU covers fields and high-frequency lines, not transformers) | **Yes**: transformer sample question (220 V, 11:1) | ? (PE guide has PWRE-T3.2, [S], LRN-50) |
| Per-unit | **No** (not named) | **No** | Not seen | ? |
| Cable voltage drop and current rating | **Partial**: 10.B "voltage drop", "real and reactive losses, efficiency"; ampacity / current rating **not named** (5.C Thermal is materials-level) | **No** | Partial: "Power" subject | ? (snippet indicator "EE-T2-02 Model and calculate parameters of transmission lines", LRN-48 [S]) |
| Short circuit (IEC 60909 simplified) | **No** | **No** | Not seen | ? |
| IDMT protection and grading (IEC 60255-151) | **No** | **No** | Not seen | ? |
| Earthing TN/TT/IT | **Partial**: 3.C Safety "(e.g., grounding…)" only | **No** | Not seen | ? |
| Motor starting | **Partial**: 10.D "Motors and generators (… induction …)"; starting methods not named | **No** | **Partial**: "Machines" subject | ? |

**[D] Honest positioning.** Labs 1–4 and part of 6 and 10 can be labelled "covers FE topics …" with the exact NCEES item codes. Labs 5, 7, 8 and 9 should be labelled practice or design topics, beyond the FE. They match Tayyar's real strength (13.8 kV distribution) and the PE / working-engineer layer. Their FE link should not be claimed until the SCE standards PDF is read. One more fact matters here: ETEC's academic standards contain no power GKU (LRN-54) [V]. So the Jahiziyah EE graduate test can only reach power through SKU 1.2 (AC power, PF, balanced three-phase). Power-specific labs serve students in power tracks and new hires, not the generic graduate test.

---

## A4. Who the realistic audience is in KSA

| Segment | What the numbers say | Label |
|---|---|---|
| **Engineers registered with SCE** | Jan 2023: 100.84 thousand accredited engineers in KSA, of whom **34,440 were electrical engineers** (48,762 civil; 9,137 electronics and communications; 8,496 computer) | LRN-57 [V] |
| | Mar 2023: 427.21 thousand members (engineers, technicians, specialists), 35.58% Saudi | LRN-58 [V] |
| | Jul 2024: about 450 thousand engineers and technicians, 35% Saudi | LRN-59 [S] |
| **FE takers** | About 680 engineers passed the Fundamentals of Engineering / Architecture tests held at Qiyas centres on 3 Oct 2020. The number who sat was not published. Candidates include final-year students, recent graduates and working engineers seeking the associate rank. | LRN-60 [V-sec] |
| | NCEES FE in KSA requires SCE approval; US$250 fee | LRN-47 [V] |
| **Final-year EE students** | All 2025/2026 expected EE graduates were targeted by ETEC's Jahiziyah EE test (120 min, Feb 2026) | LRN-55 [V] |
| | King Saud University EE, 2020–21: 363 bachelor's enrolments and 106 bachelor's graduates (143 in 2019–20). One department only. | LRN-61 [S] |
| | Engineering's share of Saudi graduates rose from about 4% to 11% between 2009 and 2020; 2% of women vs 19% of men graduate in engineering | LRN-62 [S] |
| **Technicians and utility new hires** | No figures found for SEC new-hire intake or technician enrolments in this round | — |

**[D] Reading of the numbers.** The SCE figure of about 34k electrical engineers is mostly expatriate: about 35% of all SCE members are Saudi (LRN-58). This argues for Arabic-first *with* English technical terms, which is the project's current choice. Expatriate Egyptian engineers are Arabic speakers too (22% of members, LRN-58). Indian, Pakistani and Filipino engineers (about 42% combined, LRN-58) are not, which supports keeping the English terms visible. The two most reachable and motivated groups are (1) final-year EE students facing Jahiziyah and the FE, and (2) newly hired distribution engineers and technicians, for whom the game's fault-response framing matters most.

---

## Open questions for round 2

1. **Read the SCE PDFs.** Try from a network that can reach saudieng.sa, or ask the owner to download them: `Arabic/Documents/Electrical%20Eng%20Standards.pdf`, `Electrical%20Eng%20Study%20Guide.pdf`, `General%20Eng%20Standards.pdf`, `PE%20Documents/ElectricalpowerEngineeringExamStudyGuide.pdf` (LRN-48 to LRN-51). Record the exact topic list, the EE-T2 indicators and the "% of Test" for Power Systems. **This is the single most important gap.**
2. **Which FE is current in KSA:** the NCEES FE E&C via SCE (LRN-47), a Qiyas/ETEC electrical fundamentals test (LRN-56, LRN-63), or both by route? Check the SCE exams page and the ETEC Professional Engineer Test page from a browser. Check the final (not draft) Professional Accreditation Guide (LRN-52).
3. **Get the ETEC "specialised standards and learning outcomes" document used for Jahiziyah EE.** Is it the 2025 Academic Standards (LRN-54) or a separate test blueprint with weights?
4. **Find a power concept inventory.** Search "electric power concept inventory", "electric machines concept inventory", IEEE Trans. Educ. 2015–2026, and IJEEE (Smaill et al. on AC understanding, Kautz). Read LRN-12 and LRN-13 in full for their percentages.
5. **Find peer-reviewed evidence on line/phase (√3) and per-unit errors.** This round found only exam-prep blogs on √3 errors and a snippet on per-unit (LRN-14).
6. **FahadApp details:** pricing, whether the PWA works offline, and the full lab and calculator list. Check the three-phase neutral-current lab and the short-circuit calculator method (LRN-38).
7. **Check the full PhET Arabic list** on phet.colorado.edu (the translated-sims URL returned 404) to confirm no other AC or power sim exists in Arabic.
8. **Audience numbers:** national EE bachelor's enrolment and graduates (Ministry of Education statistics portal, GASTAT); SEC / National Grid / distribution new-hire intake; Technical and Vocational Training Corporation electrical diploma numbers; FE pass rates after 2020.
9. **Other Arabic resources:** Arabic YouTube power channels, Saudi university e-learning (KAU, KFUPM, KSU), and Edraak / Rwaq.

---

## Sources

| ID | Title | Publisher / author, year | URL | Status | Supports |
|---|---|---|---|---|---|
| LRN-01 | An Exploration of Student Misconceptions in Electrical and Electronics Engineering Department | Karaarslan & Çetin, ISVOS Journal 2(2), 2018 | https://dergipark.org.tr/tr/download/article-file/615195 | verified (read, full PDF) | A1 rates (P/Q 63.6%, Q 45.3%, earth/neutral 88%), causes; M1, M2, M8 |
| LRN-02 | Reactive Power: A Strange Concept? | Fetea & Petroianu, Univ. of Cape Town (year not shown; hosted on a ShanghaiTech course page) | https://faculty.sist.shanghaitech.edu.cn/faculty/zhoupq/Teaching/Fall15/ReactivePower_clarification.pdf | verified (read) | A1 textbook contradiction on reactive power; M1 |
| LRN-03 | A Systematic Literature Review of Misconceptions in Linear Circuit Analysis | Sambamurthy & Edgcomb, ASEE 2018 | https://peer.asee.org/29735.pdf | verified (read) | A1: few AC studies; none addressed misconceptions |
| LRN-04 | Analysis of student understanding of basic AC concepts (TR-CS-98-07) | Biswas et al., Vanderbilt, 1998 (cited in LRN-03) | — | snippet-only (via LRN-03) | A1 AC interview study |
| LRN-05 | Conceptual gaps in circuits textbooks: A comparative study | Sangam & Jesiek, IEEE Trans. Educ. 58(3), 2015 (cited in LRN-03) | — | snippet-only (via LRN-03) | A1 textbooks |
| LRN-06 | Modular Electronics Learning (ModEL) project, "Phasors" module, §1.2 Challenging concepts | Tony R. Kuphaldt (open module, rev. 2024) | https://ibiblio.org/kuphaldt/socratic/model/mod_phasor.pdf | verified (read) | A1 phase is relative, RMS ratio, calculators; M4 |
| LRN-07 | VArsity: Can Large Language Models Keep Power Engineering Students in Phase? | Talkington & Molzahn, Georgia Tech, arXiv 2507.20995, 2025 | https://arxiv.org/pdf/2507.20995 | verified (read) | A1 PF-correction errors, sign and phasor arithmetic; M3 |
| LRN-08 | Secure and Active Learning in Three-Phase Power Systems | Emami, USCGA, ASEE 2025 | https://peer.asee.org/secure-and-active-learning-in-three-phase-power-systems.pdf | verified (read abstract and method) | A1 delta-to-wye; M6 |
| LRN-09 | Integrating AI and Simulation for Teaching Power System Dynamics | Ogiesoba-Eguakun et al., Univ. of Tulsa, arXiv 2604.15697, 2026 | https://arxiv.org/pdf/2604.15697 | verified (read abstract and intro) | A1 abstraction, scarce hardware |
| LRN-10 | Gamification in Power System Education | Sizemore & Bihl, Marshall Univ., ASEE 2025 | https://peer.asee.org/gamification-in-power-system-education.pdf | verified (read intro) | A1 limited novelty in materials |
| LRN-11 | A structured review on game-based learning applied to electrical power and energy engineering | Giraldo, Kok, Paterakis, Comput. Appl. Eng. Educ. 32(1), 2024 | https://research.tue.nl/nl/publications/a-structured-review-on-game-based-learning-applied-to-electrical-/ | snippet-only (abstract) | A1 42%/37% evaluate learning |
| LRN-12 | Addressing student misconceptions of phasors and AC resonance | (academia.edu upload; authors not read) | https://www.academia.edu/4871845/Addressing_student_misconceptions_of_phasors_and_AC_resonance | snippet-only (403) | A1 lead/lag, phasor addition; M4, M5 |
| LRN-13 | Experienced Students' Errors in Electrical Engineering (WIP) | (academia.edu upload) | https://www.academia.edu/68790478/Experienced_Students_Errors_in_Electrical_Engineering | snippet-only (403) | A1 P = VI; M2 |
| LRN-14 | A GUI based per-unit representation of power system with symmetrical components: an e-learning approach | (IEEE conference paper; ResearchGate listing) | https://www.researchgate.net/publication/4153556 | snippet-only | A1 per-unit not interactive; M9 |
| LRN-15 | VPSfAV: A computational tool to aid the teaching of protection systems | IEEE EIT 2017 (index record) | https://harvester.ues.edu.sv/vufind/ProQuestFSGRecord/1946410321 | snippet-only | A1 protection teaching; M10 |
| LRN-16 | Circuit Construction Kit: AC (Arabic build) | PhET, Univ. of Colorado | https://phet.colorado.edu/sims/html/circuit-construction-kit-ac/latest/circuit-construction-kit-ac_ar.html | verified (build inspected: Arabic title and strings; no phasor/PF/three-phase strings) | A2 PhET, Arabic |
| LRN-17 | Circuit Construction Kit: AC – Virtual Lab (Arabic build) | PhET | https://phet.colorado.edu/sims/html/circuit-construction-kit-ac-virtual-lab/latest/circuit-construction-kit-ac-virtual-lab_ar.html | verified (build inspected) | A2 PhET Arabic |
| LRN-18 | Faraday's Electromagnetic Lab (Arabic build) | PhET | https://phet.colorado.edu/sims/html/faradays-electromagnetic-lab/latest/faradays-electromagnetic-lab_ar.html | verified (build inspected: transformer and generator content) | A2 PhET Arabic |
| LRN-19 | PhET translated sims: العربية (mirror) | TISS CLIx PhET mirror | https://clixplatform.tiss.edu/phet/en/simulations/translated/ar.html | snippet-only | A2 Arabic list |
| LRN-20 | Broad area: Electrical Engineering | Virtual Labs (vlab.co.in), Ministry of Education, India | https://www.vlab.co.in/broad-area-electrical-engineering | verified (read) | A2 vlabs scope, format |
| LRN-21 | Power System Lab II, list of experiments | IIT Roorkee, vlabs.ac.in | https://ps2-iitr.vlabs.ac.in/List%20of%20experiments.html | verified (read) | A2 no fault/protection |
| LRN-22 | Virtual Power Lab, list of experiments | Dayalbagh Educational Institute, vlabs.ac.in | https://vp-dei.vlabs.ac.in/List%20of%20experiments.html | verified (read) | A2 OC relay PSM/TSM etc.; M10 |
| LRN-23 | CircuitJS example list (setuplist.txt) | Falstad / Sharp | https://www.falstad.com/circuit/circuitjs1/setuplist.txt | verified (read) | A2 PF, transformer examples |
| LRN-24 | CircuitJS1 (GPL) and Desktop Mod | GitHub sharpie7 / SEVA77 | https://github.com/sharpie7/circuitjs1 | snippet-only | A2 offline, licence |
| LRN-25 | PowerWorld Simulator demo software | PowerWorld Corp. | https://www.powerworld.com/?p=248 | verified (read) | A2 13-bus, Windows-only |
| LRN-26 | PSCAD Product Editions / Free Edition | Manitoba Hydro International | https://www.pscad.com/software/pscad/free-edition | snippet-only | A2 node limit |
| LRN-27 | Software Editions and Licensing | DIgSILENT | https://digsilent.de/en/software-editions-licensing.html | snippet-only | A2 thesis/demo licences |
| LRN-28 | ETAP Academia FAQ / Student Edition | ETAP | https://etap.com/industries/academia | snippet-only | A2 university-gated |
| LRN-29 | 6.061 Introduction to Electric Power Systems (Spring 2011) | MIT OCW, Kirtley | https://ocw.mit.edu/courses/6-061-introduction-to-electric-power-systems-spring-2011/ | snippet-only | A2 OCW |
| LRN-30 | NPTEL Power System Analysis (noc21_ee77) and Power System Protection (noc20_ee73) | NPTEL / IIT Kharagpur | https://onlinecourses.nptel.ac.in/noc21_ee77/preview | snippet-only | A2 NPTEL |
| LRN-31 | IDMT Overcurrent Relay Calculator; Schneider IDMT curve tools FAQ | MathWorks File Exchange; Schneider Electric | https://www.mathworks.com/matlabcentral/fileexchange/76475-idmt-overcurrent-relay-calculator | snippet-only | A2 IDMT tools |
| LRN-32 | Cable sizing (IEC) calculator | elek.com | https://elek.com/calculators/cable-sizing-iec/ | snippet-only | A2 voltage-drop tools |
| LRN-33 | IEC 60909 short-circuit in EasyPower; personal web calculator | EasyPower; GitHub Pages | https://easypower.com/resources/article/iec-60909-short-circuit-in-easypower | snippet-only | A2 SC tools |
| LRN-34 | Blackout USA | Birchfield Research Group, Texas A&M | https://birchfield.engr.tamu.edu/blackout-usa/ | verified (read) | A2 grid game |
| LRN-35 | Griddle | CITRIS / UC Berkeley | https://citris-uc.org/research/project/griddle/ | snippet-only | A2 grid game |
| LRN-36 | INL releases new Grid desktop simulation | Idaho National Laboratory | https://inl.gov/feature-story/inl-releases-new-grid-desktop-simulation/ | snippet-only | A2 grid game |
| LRN-37 | Distribution operator training simulators (GE Vernova DOTS; SOS; HSI; EPRI GridEd) | various vendors | https://gevernova.com/software/blog/experiencing-control-room-simulation-training-distribution-grid-management | snippet-only | A2 OTS |
| LRN-38 | فهد آب (FahadApp), home page | م. فهد رفاعي | https://fahadapp.com/ | verified (read) | A2 Arabic competitor |
| LRN-39 | تطبيقات FahadApp الهندسية | م. فهد رفاعي | https://fahadapp.com/other/apps.html | verified (read) | A2 Arabic competitor |
| LRN-40 | دليل اختبار FE الكهربائي بالعربي | FahadApp | https://fahadapp.com/fe/ | verified (read) | A2/A3 Arabic FE guide, no weights |
| LRN-41 | Power factor correction lab | FahadApp | https://fahadapp.com/power-factor-lab.html | verified (read) | A2 PF lab scope; M3 |
| LRN-42 | محاكاة المحول الكهربائي التفاعلية | fr71b.com, 2026-04-21 | https://www.fr71b.com/2026/04/interactive-transformer-simulation.html | verified (read) | A2 Arabic school-level |
| LRN-43 | القدرة التفاعلية | e3arabi, 2020-11-16 | https://e3arabi.com/engineering/القدرة-التفاعلية/ | verified (read) | A1/A2 "unused energy" framing |
| LRN-44 | دورات الهندسة (PF, power systems) | m3aarf.com | https://www.m3aarf.com/certificate/25100/تأثير-تحسين-معامل-القدرة-video | snippet-only | A2 Arabic courses |
| LRN-45 | معمل محاكاة نظام القوى | King Saud University, College of Engineering | https://engineering.ksu.edu.sa/ar/EE_power_system_simulator_lab | snippet-only | A2 ETAP/PSCAD in KSA labs |
| LRN-46 | FE Electrical and Computer CBT Exam Specifications (effective July 2020) | NCEES | https://ncees.org/wp-content/uploads/2022/09/FE-Electrical-and-Computer-CBT-specs.pdf | verified (read, full) | A3 topics and question counts |
| LRN-47 | FE exam page (Saudi Arabia / SCE agreement) | NCEES | https://ncees.org/exams/fe-exam/ | verified (read) | A3/A4 NCEES via SCE, fee |
| LRN-48 | Engineering Fundamentals Exam Study Guide for Electrical Engineering Exam | QIYAS & SCE (undated) | https://www.saudieng.sa/Arabic/Documents/Electrical%20Eng%20Study%20Guide.pdf | snippet-only (site unreachable) | A3 EE-Tn coding, partial weights |
| LRN-49 | Electrical Eng Standards | SCE | https://www.saudieng.sa/Arabic/Documents/Electrical%20Eng%20Standards.pdf | snippet-only (title in search listing only) | A3 the owner's "standards" doc |
| LRN-50 | May 2019 Professional Engineering Exam, Electric Power Engineering Study Guide | SCE, 2019 | https://www.saudieng.sa/Arabic/Documents/PE%20Documents/ElectricalpowerEngineeringExamStudyGuide.pdf | snippet-only | A3 PE codes |
| LRN-51 | Engineering Fundamentals Exam, General Engineering Standards | SCE | https://www.saudieng.sa/Arabic/Documents/General%20Eng%20Standards.pdf | snippet-only | A3 general weights |
| LRN-52 | دليل الاعتماد المهني 1445هـ / 2024م (consultation draft) | SCE, via istitlaa.scbc.gov.sa | https://istitlaa.scbc.gov.sa/ar/trade/sce/pag/Documents/دليل%20الاعتماد%20المهني.pdf | verified (read) | A3 FE required for associate grade |
| LRN-53 | Students Manual for the Exam: General Engineering and Electrical Engineering Discipline | QIYAS, ©2013 (copy hosted by Majmaah University) | https://www.mu.edu.sa/sites/default/files/content/2017/01/Electrical_0.pdf | verified (read) | A3 session structure, sample questions; M7 |
| LRN-54 | Academic Standards for Electrical Engineering Programs 2025, Version 2.0 | ETEC | https://f.etec.gov.sa/j/Electrical_Engineering.pdf | verified (read) | A3 GKU weights, SKU 1.2 outcomes |
| LRN-55 | الدليل الإرشادي للاختبارات المعيارية لخريجي مؤسسات التعليم الجامعي (جاهزية) – المرحلة الرابعة 2026 | ETEC | https://media.etec.gov.sa/media/napb5ktb/الدليل-الإرشادي-جاهزية-2026.pdf | verified (read) | A3/A4 EE graduate test |
| LRN-56 | Professional Engineer Test | ETEC / Qiyas | https://etec.gov.sa/en/productsandservices/Qiyas/Profession/ProfessionalEngineerTest/Pages/default.aspx | snippet-only (page empty when fetched) | A3 50 Q / 3 h discipline part |
| LRN-57 | الهيئة السعودية للمهندسين: 100.8 ألف مهندس معتمد في المملكة | Argaam, 2023-01-21 | https://www.argaam.com/ar/article/articledetail/id/1616298 | verified (read) | A4 34,440 electrical engineers |
| LRN-58 | هيئة المهندسين: 427.2 ألف مهندس وفني منتسب لدينا.. 35.6% منهم سعوديون | Argaam, 2023-03-11 | https://www.argaam.com/ar/article/articledetail/id/1627531 | verified (read) | A4 members, nationality shares |
| LRN-59 | 450 ألف مهندس وفني مسجلون في هيئة المهندسين 35% منهم سعوديون | Aleqt, 2024-07-21 | https://www.aleqt.com/2024/07/21/article_2743696.html | snippet-only | A4 2024 total |
| LRN-60 | 680 مهندسًا يجتازون اختبارات «قياس» | Ajel, Oct 2020 | https://ajel.sa/local/mknzxf | verified (read; news report) | A4 FE passers 2020 |
| LRN-61 | Students Statistics, EE Department | King Saud University | https://engineering.ksu.edu.sa/en/students_stat | snippet-only | A4 one department's enrolment |
| LRN-62 | 2026 GEM Report country case study: Saudi Arabia | UNESCO | https://www.unesco.org/gem-report/en/2026-gem-report-country-case-studies/saudi-arabia | snippet-only | A4 engineering share of graduates |
| LRN-63 | Professional Examination (exams page) | SCE | https://www.saudieng.sa/English/Eservices/Accreditation/Pages/Exams.aspx | snippet-only (site returned 503) | A3 Qiyas provides electrical fundamentals test |
