# Lab spec: `earth` (earthing at 13.8 kV, earth potential rise, touch and step · التأريض وارتفاع جهد الأرض)

Type: **concept lab, predict first**, with two small procedure parts (EPR = I_E × R_E, and the resistance of one rod) taught by worked examples with backward fading in «افهم» (research/EXPANSION.md row 11 "concept-first (no numeric shock criterion until the owner decides)"; research/X1 topic T4 and rank 10; place «المختبر»). Scope: the **13.8 kV distribution side** — why the system is earthed, what the earth-fault current does at a package substation's electrode, the ground-surface potential around it, touch and step voltage **as potentials**, electrode resistance, transferred potential, and the safety rules for earths. LV earthing systems (TN-C-S / TT / IT, loop impedance, disconnection times, broken PEN) are **out** of this lab (they need the 4-wire LV model; research/REPORT §5.2 D3; X1 T4) and appear only as one transferred-potential card.

Engine: a new `src/engine/earthing.ts` (pure): EPR, hemisphere potential profile, touch/step potentials for a fixed geometry, Dwight rod resistance, a table lookup of SEC's rod tables. Fault currents come from `src/engine/shortcircuit.ts` through the `sc` lab's call (NER 1000 A or solid), clearing times from `src/engine/protection.ts` (the game's earth element). Cross-check: `validation/check_earth.py` (§11). Terms: a proposed §B11 for docs/terms.md (§12; terms.md is not edited by this spec). Badge: none claimed.

**The one rule of this lab: no pass/fail shock verdict.** research/REPORT §8 keeps "numeric shock risk from IEC 60479" out of the product, and EXPANSION item 11 says "no numeric shock criterion until the owner decides". So:
- The lab computes **potentials** (EPR, V(r), touch and step *voltages* in volts) — these are physics, not a criterion.
- It never computes a tolerable voltage, a body current, a fibrillation probability or a "safe / unsafe" colour for a person.
- The three published approaches (IEEE 80, IEC TS 60479-1, EN 50522) are described **side by side, as methods**, on one card that carries the banner «لم يُحدِّد مالك المشروع معيار أمان بعد؛ لذلك لا يحكم هذا المختبر على أي جهد بأنه آمن أو خطر.» (owner decision O-1, §13).
- The plots therefore show no red "limit line" for touch or step. The only limit lines are **SEC's electrode-resistance targets** (≤ 5 Ω substation, ≤ 10 Ω LV panel), which are design values in a Saudi code, not shock criteria.

«شبكتك» values (the game district, as in `sc` and `idmt`): 13.8 kV, S″k 450 MVA, NER 1000 A (Rn = 7.967 Ω) **[A]**, cable 3×300 Al (r0 1.9 Ω/km [A], screen-return model), earth element SI Is 150 A TMS 0.1, breaker 0.06 s. Engine SLG at 2 km, bolted: **3I₀ = 855 A**, earth element **0.395 s + 0.06 s = 0.455 s** (`sc` lab §4B; `idmt` W-10). Solid earthing at 2 km, bolted: **5.00 kA** (`sc` lab, daily condition G12).

**Fault-loop model (review EARTH-I1, D-070).** The substation electrode is part of the earth-fault loop. With a share s of 3I₀ entering it (the rest returns on the screens, taken as impedance-free), the earth path adds s·R_E as a fault impedance, i.e. 3·s·R_E to the zero-sequence loop: 3I₀ = 3E/|Z1 + Z2 + Z0 + 3sR_E|, I_E = s·3I₀, EPR = I_E·R_E. EPR therefore always stays below the phase voltage E = 7967 V. At 2 km with R_E 5 Ω and s = 100 %: **NER 556.9 A, EPR 2784 V (35 % of E), clearing 0.527 + 0.06 = 0.587 s; solid 1225.9 A, EPR 6129 V (77 %)**; NER with R_E 25 Ω: 232 A, 5807 V. Stems use **557 A**. (The first build multiplied the bolted 855 A / 5.00 kA by R_E, which gave EPR above E: 25 kV, 313 % for solid; corrected here.)

## 0. Evidence items and source status

Status codes as the other specs: **V** verified in the primary public source (read on the date given); **Vs** verified in a public secondary source (named); **S** snippet only; **D** derived here (computed); **A** assumption / exercise value (chip «قيمة افتراضية للتمرين»). URLs in §12. SEC documents were downloaded and read with pdftotext on **2026-12-04**; OSHA on **2026-12-05**.

| id | Value or statement | Where | Status | Chip (Arabic) |
|---|---|---|---|---|
| EA-E01 | SEC grounding objectives: (a) "direct safely the un-desirable currents from the equipment to earth"; (b) "assure that the persons are not exposed to the danger of critical electrical shocks"; (b) is achieved by "a ground system of adequately low resistance and arranged in such a way as to limit to safe levels the touch, step and transferred potentials in the events of ground faults." Factors: fault current magnitude and duration, "portion of ground fault current which will pass to the ground", soil resistivity, corrosion. | SDCS-03 Part I Rev.01 (12 Sep 2007) §1.2–1.3; same words in Part II Rev.03 (Oct 2023) §1.2–1.3 | **V** | «SEC SDCS-03 §1.2» |
| EA-E02 | "MV neutral of power transformers is grounded **solidly or thru low resistance**" (at HV/MV substations); MV is a 3-wire system, cable screen/armour grounded at all terminations; distribution transformers DYn11, "secondary side is solidly grounded and **connected with MV grounding**". | SDCS-03 Part I §1.4.1; Part II §1.4.1 | **V** | «SEC SDCS-03 §1.4.1» |
| EA-E03 | Distribution Code: "The Distribution System may be **directly earthed or earthed through an impedance**. All associated equipment shall be designed to withstand the voltages imposed under such earthing arrangements." The DSP gives each user "the values of earth fault currents, earthing impedance, and the earthing method" (PC.6.3.7.3). | Saudi Arabian Distribution Code, June 2026, PC.5.2.1.2, PC.6.3.7.3 | **V** | «كود التوزيع السعودي PC.5.2.1» |
| EA-E04 | **Table 11** recommended earth-resistance limits: system earthing ≤ 5 Ω; all distribution substations ≤ 5 Ω; surge arresters ≤ 5 Ω; LV distribution panel ≤ 10 Ω. (SDCS-03 Part I §3: same, "LV Distribution Pillar 10 Ohms"; Part II: MV/LV poles 20 Ω.) | Distribution Code 2026 PC.5.2.1.2 Table 11; SDCS-03 Part I §3, Part II §3 | **V** | «كود التوزيع السعودي الجدول 11» |
| EA-E05 | SEC buys neutral grounding resistors for 11–34.5 kV primary substations (57-SDMS-01, Apr 2017; 10 s rating); **the ohmic value and initial fault current are blank** in the public data schedule. A 56-SDMS-05 mobile-substation schedule is filled "Grounding: Solidly" for 13.8 kV. | research/09 §3 [K2-11], research/REVIEW-phase1 R1-08 [K2-06] | **V** (project sources) | «SEC 57-SDMS-01» |
| EA-E06 | The game's NER limit **1000 A** is an assumption in the 100–2000 A range (`params.ts` `nerCurrentA`, label A); solid earthing is a daily condition. | `src/data/params.ts`; D-006; FIDELITY | **A** | «افتراض اللعبة: NER 1000 A» |
| EA-E07 | SLG at 2 km with NER, bolted: 3I₀ **855 A**; earth element 0.395 s (+0.06 s breaker); solid: **5.00 kA**; SLG at the busbar 1008 A. With the 5 Ω electrode in the loop: **556.9 A** (NER), **1225.9 A** (solid); earth element 0.527 s (+0.06). | `sc` lab §4B, `idmt` W-10 (engine) | **D** | «ناتج النموذج (مختبر القصر)» |
| EA-E08 | SEC rod: copper-weld steel, **16 mm diameter, 1 × 2400 mm** (or 2 × 1200 mm); 70 mm² bare Cu for MV grounding; ≥ 4 rods per MV installation; adjacent rods **not closer than 4 m** (2 m for 1.2 m rods); "6 m of wire length equivalent to one rod" at ≥ 500 mm depth. | SDCS-03 Part I §1.5.1, §1.5.2, §3 | **V** | «SEC SDCS-03 §1.5» |
| EA-E09 | Rod resistance tables, 16 mm rod: **2.4 m, 1 rod: 3.54 / 10.62 / 17.7 / 35.38 / 106.2 / 177 / 354 Ω at ρ 10 / 30 / 50 / 100 / 300 / 500 / 1000 Ω·m**; at 100 Ω·m: 2 rods 20.52, 3 rods 15.2, 4 rods 12.03, 8 rods 7.43, 12 rods 5.31 Ω. Table 2 (1.2 m) has a misprint: 100 Ω·m, 1 rod "14.16" (the row scale gives ≈ 64). | SDCS-03 **Part III** Rev.01 (14 May 2008) Tables 1–2 | **V** (the misprint noted, the 1.2 m table not used) | «SEC SDCS-03 الجزء 3 الجدول 1» |
| EA-E10 | "Two (2) ground rods when spaced one meter apart and interconnected have combined ground resistance approximately **40 % more** than … when spaced 4 meters apart." Moisture "decrease[s] the ground resistance considerably. However beyond approximately **20 %** the moisture has less effect"; lower soil temperature raises resistance; deeper rods help because surface layers are drier. | SDCS-03 Part III §1.3.1–1.3.2 | **V** | «SEC SDCS-03 الجزء 3 §1.3» |
| EA-E11 | "In the areas with resistivity up to **100 Ohm-meters** grounding shall be carried out using additional rods … higher than 100 ohm-meter **Low Resistivity Materials (LRM)** shall be used"; "for medium to high soil resistivity, it is difficult to get less than 25 Ω … by using rods only"; "rocky and arid sandy terrains" → longer rods (3.6 / 4.8 m) in LRM-filled augered holes; large substations need "about 1 Ω" and grids. | SDCS-03 Part III §3, §4.1 | **V** | «SEC SDCS-03 الجزء 3 §3» |
| EA-E12 | Saudi soil resistivity values: a 380 kV line survey (Shoaiba–Al-Lith, 2013) reported **0.3 to 3698 Ω·m**. | Scribd copy of a contractor report (search snippet only) | **S** — not shown | — |
| EA-E13 | Dry vs damp sand resistivity for the lab sliders: **dry sand 1000 Ω·m, damp sand 100 Ω·m, wet saline ground 10 Ω·m** (exercise values chosen inside SEC's tabulated range 10–1000 Ω·m). No public Saudi sand measurement was read. | — | **A** | «قيمة افتراضية للتمرين» |
| EA-E14 | IEEE Std 80 (2000 edition as presented): purpose "establish … the safe limits of potential differences" in a substation; definitions of **GPR** ("maximum voltage that a substation grounding grid may attain relative to remote earth"), **remote earth**, **step voltage** (feet 1 m apart), **touch voltage**, **mesh voltage**, **transferred voltage** ("special case of touch voltage when a voltage is transferred to a remote location"); design steps; Dalziel's tolerable body current **I_B = 0.116/√t_s (50 kg), 0.157/√t_s (70 kg)**; body resistance **1000 Ω**; foot resistance 3ρ_s; **E_touch = (1000 + 1.5·C_s·ρ_s)·k/√t_s**, **E_step = (1000 + 6·C_s·ρ_s)·k/√t_s**; C_s = 1 − 0.09(1 − ρ/ρ_s)/(2h_s + 0.09). | D. L. Garrett, *IEEE Standard 80-2000*, IEEE Substations Committee tutorial, 19 May 2011 | **Vs** (IEEE committee tutorial; the standard itself not read; the current edition was not checked) | «IEEE 80 (عرض لجنة IEEE، 2011)» — **comparison card only** |
| EA-E15 | IEC TS 60479-1 approach: body current/time zones AC-1…AC-4; inside AC-4 curves c1 (fibrillation probability ≈ 0), c2 (up to ≈ 5 %), c3 (up to ≈ 50 %); body impedance depends on touch voltage, path, skin and contact area, given for 5 / 50 / 95 % of the population; **heart-current factor** converts other paths to left-hand–feet. | TU Graz master's thesis (Weingartsberger, June 2021) ch. 3; ABB QT3 [FP-03] zones 1–4 | **Vs** | «IEC 60479-1 (ملخص منشور)» — picture and words only |
| EA-E16 | EN 50522 approach (as described): U_Tp = I_B(t_f) · (1/HF) · Z_T(U_T) · BF, with I_B from **curve c2**, body impedance **not exceeded by 50 %** of the population, fault duration = clearing time of the protection, solved iteratively because Z_T depends on U_T; contact cases LH–RH, RH–BF, LH–BF, BH–BF with HF 0.4/0.8/1/1 and BF 1/0.75/0.75/0.5. Worked example in the thesis: 200 ms, hand–both feet → **≈ 419 V**. ELEK: "EN 50522 uses … 50 % percentile and the C2 curve", BS 50522 the 5 % percentile. **The EN 50522 table/curve values were not read** (paywalled); the amendment A1:2024 changes Annex A (search snippet). | TU Graz thesis ch. 4; ELEK article | **Vs** (method); values **not verified** | «EN 50522 (ملخص منشور)» — method only |
| EA-E17 | IEC 60364 / SBC LV conventional touch-voltage limit 50 V a.c. (LV installations). | research/21 D3.1 [FP-03] | **Vs** | not used in this lab (LV), named only so the learner does not carry it to MV (W-10) |
| EA-E18 | Temporary protective grounds: placed "in such a manner that the employer can demonstrate will prevent each employee from being exposed to hazardous differences in electric potential" (equipotential zone); **test and verify the absence of nominal voltage before** installing a ground; **attach the ground-end connection first**, then the line end with a live-line tool; on removal, the line end first, **the ground end last**. | US OSHA 29 CFR 1910.269(n)(3), (n)(5), (n)(6) | **V** (a US federal rule, quoted as one public example, not a Saudi rule) | «OSHA 1910.269(n) (مثال منشور)» |
| EA-E19 | Distribution Code safety: earthing points are agreed, identified and maintained by the implementing safety coordinator; isolation is not removed "until it is confirmed … that all Earthing has been removed"; "the only situation in which any safety precautions may be removed without first cancelling the RISSP is when Earthing is removed for the purpose of testing"; "adequate facilities for safety Earthing shall be provided at either side of the Connection Point". | Distribution Code 2026 OC.10.4 item 7; OC Appendix E | **V** | «كود التوزيع السعودي OC.10» |
| EA-E20 | Operating order (UK DNO manual): all isolation before earths, earths before the safety document; on restoration the reverse. Five rules (EN 50110-1, secondary). | research/07 §3.1–3.3 [OP-07/08, OP-13] (already used by «الميدان», D-060) | **V** / **S** | as «الميدان» |
| EA-E21 | SEC overhead practice: "A ground mat shall be provided under the switch operating handle/control cabinet to establish an **equipotential zone**." | SDCS-03 Part II §4.4 | **V** | «SEC SDCS-03 الجزء 2 §4.4» |
| EA-E22 | Learner evidence: "Neutral and earth are the same conductor" held by **88 %** of one measured cohort. | research/18 M8, LRN-01 [A] | **V** (project source) | — |
| EA-E23 | Dwight's formula for one driven rod in uniform soil, **R = ρ/(2πL)·(ln(4L/a) − 1), a = rod radius** (equivalently ln(8L/d) − 1 with the diameter d). | Textbook form (Dwight 1936; IEEE Std 142); **not re-read this session** | **S** until re-read (open question Q-3) | «صيغة Dwight (مرجع منشور؛ تُراجع)» |
| EA-E24 | Hemisphere electrode in uniform soil: R = ρ/(2π·r₀); surface potential V(r) = ρ·I/(2π·r) for r ≥ r₀; V(r₀) = EPR. | Textbook field theory (current spreading in a half-space); consistent with SEC Part III §1.3.1 "the soil which is far from the electrode has little effect" | **D** (derived; standard physics) | «نموذج تعليمي: نصف كرة» |
| EA-E25 | Share of the earth-fault current that enters the local electrode (the rest returns through the cable screens): slider 10–100 %, opening value **100 % (upper bound)**. research/10 SP2-09 (snippet) says most returns via earth on one Polish network; the game's r0 model assumes screen return. Not settled. | — | **A** | «قيمة افتراضية للتمرين (حصة الأرض)» |
| EA-E26 | Every EPR, V(r), touch, step and rod value in §3–§5. | Computed (§11) | **D** | «ناتج النموذج» |

Not used anywhere in the lab: a tolerable touch/step voltage, a body current, a probability, a colour verdict.

## 1. Objectives → SkillIds

| SkillId | Objective (Arabic) | Screen |
|---|---|---|
| `earth.why` | تشرح لماذا تُؤرَّض نقطة التعادل في محطة 13.8 kV (مسار يعود فيه تيار العطل الأرضي فتعمل الحماية، وتحديد ارتفاع الجهد)، وتقارن التأريض المباشر بالتأريض عبر NER من حيث تيار العطل الأرضي. | 1 |
| `earth.epr` | تحسب ارتفاع جهد الأرض EPR = I_E × R_E لمحطة توزيع، وتعرف أن I_E هو الجزء من تيار العطل الذي يدخل قطب المحطة إلى الأرض. | 1, «افهم» |
| `earth.profile` | تصف كيف يهبط جهد سطح الأرض حول القطب (V ∝ 1/r)، وتفرّق بين جهد اللمس وجهد الخطوة، وتحسبهما لنموذج نصف كرة، دون حكم على الأمان. | 2 |
| `earth.rod` | تقدّر مقاومة قضيب تأريض واحد، وتعرف أثر مقاومية التربة (رطبة/جافة) وطول القضيب، ولماذا لا تقسم القضبان المتوازية المقاومة على عددها. | 3 |
| `earth.safe` | تشرح الجهد المنقول عبر شاشات الكابلات والتعادل إلى أماكن بعيدة، وتعرف قواعد السلامة: لا يُفصل موصل تأريض عن جهاز حيّ، والتأريض المؤقت يُوصل بعد التحقق من غياب الجهد وطرفه الأرضي أولًا ويُزال آخرًا. | 4 |

## 2. Misconceptions and wrong-answer models

Evidence grade as research/18, /25. Earthing-specific learner evidence exists only for M8 (EA-E22); other rows are [C] (expert sources) or [D].

| # | Wrong model | Grade | Value for the lab case |
|---|---|---|---|
| W-01 | "Earth is always at zero volts" (the substation earth cannot rise) | [C] (EA-E01 names the hazard) | categorical; key **2785 V** |
| W-02 | I₀ used for I_E (one third of 3I₀) | [D] (as `sc` W-06) | **928 V** vs 2785 V |
| W-03 | The NER rating used as the fault current at any distance | [D] (`sc` W-06) | **5000 V** vs 2785 V |
| W-04 | The three-phase fault current used for an earth fault | [D] | **56 850 V** (11.37 kA × 5 Ω) |
| W-05 | "The NER makes no difference to the earth's voltage" / solid earthing lowers EPR | [D] | NER 2784 V vs solid **6129 V** (× 2.20) at 2 km, R_E 5 Ω in the loop, all current to earth |
| W-06 | Surface potential falls linearly with distance | [D] | at 1 m beyond the edge: linear (to 0 at 20 m) **2619 V** vs 1/r **2119 V** |
| W-07 | Distance measured from the electrode's edge instead of its centre in V(r) | [D] | at r = 10 m: **1300 V** vs 886 V |
| W-08 | Full-space formula ρI/(4πr) for a surface electrode | [D] | at r = 10 m: **443 V** vs 886 V |
| W-09 | "Touch voltage = EPR" (the feet are at remote earth) | [C] | **2785 V** vs 666 V (feet 1 m out, hemisphere) |
| W-10 | The LV 50 V conventional limit (EA-E17) carried over to MV substations as "the safe value" | [D] | categorical; the lab gives no MV limit (§0 rule) |
| W-11 | Step voltage grows with distance from the electrode | [D] | 1 m step at 5→6 m **296 V**, at 10→11 m **81 V**, at 20→21 m **21 V** |
| W-12 | Diameter used where the radius belongs in ln(4L/a) | [D] | **35.79 Ω** vs 40.39 Ω (see note below) |
| W-13 | "Twice the length, half the resistance" | [D] | 4.8 m: **20.19 Ω** vs 22.49 Ω (ratio 0.557) |
| W-14 | n rods in parallel give R/n | [C] (EA-E10) | 4 rods at 100 Ω·m: **8.85 Ω** vs SEC 12.03 Ω |
| W-15 | "Soil resistivity matters little; the rod does the work" | [D] | dry sand 1000 Ω·m → **354 Ω** vs damp 100 Ω·m 35.38 Ω (SEC Table 1, ×10) |
| W-16 | "Neutral and earth are the same conductor", so nothing on the LV side can rise during an MV earth fault | [A] M8, 88 % (EA-E22) | categorical |
| W-17 | "An earth lead found disconnected on live equipment should be refitted / removed at once by hand" | safety [C] (EA-E18, EA-E19) | categorical |
| W-18 | Temporary earth: line end first (or ground end removed first) | safety [C] (EA-E18) | categorical |

Note on W-12: SEC's Table 1 value for the 2.4 m × 16 mm rod at 100 Ω·m is **35.38 Ω** (EA-E09), close to the diameter-for-radius result 35.79 Ω and 12.4 % below Dwight with the radius (40.39 Ω). The lab therefore shows the SEC table value as "SEC's figure" and Dwight as "the textbook estimate", and C8 states the formula with **a = radius = 8 mm** in the stem so W-12 is only an arithmetic slip, not a disagreement with SEC (open question Q-3).

## 3. Screens («جرّب»)

Predict first (D-050, as `power`, `tx`, `pv`): each screen's check items appear **one after another**; controls, plots and readouts open after every item of the screen has had one attempt. Opened screens stay open (`gs.labearth.open.N`, attempts `gs.labearth.done.N`). Intros never state an answer. Every screen carries the criterion banner (§0) in its footer: «المختبر يحسب الجهود فقط؛ لا يحكم على سلامة الإنسان (قرار المالك معلّق).»

1. **Why earth, and EPR (opening screen).** «شبكتك»: grid station with its NER, the ring cable, a package substation 2 km out, its electrode drawn below ground, and a far "remote earth" marker. Controls: earthing NER / solid (the `sc` lab's toggle); fault distance 0–7 km; R_E 1–25 Ω (5 Ω and 10 Ω marked «حدّ SEC الموصى به: محطة توزيع ≤ 5 Ω»); share into the local electrode 10–100 % (EA-E25, opening 100 %). Animation: current path phase → fault → electrode → soil → grid-station earth → NER → star point; with the screen-return share the arrow splits (screen / soil). Readouts: 3I₀ (A, one decimal, «ناتج النموذج · مختبر القصر»), I_E (A), EPR (V and as % of the phase voltage 7967 V, always < 100 % with the electrode in the loop), earth-element clearing time (s, from `idmt`). A note states the loop model. Card «ما الذي يحدّد التأريض؟» quotes EA-E02 / EA-E03 (both solid and resistance are allowed; the NER value is not public, EA-E05).
2. **The ground around the electrode: touch and step.** Hemisphere model (labelled «نموذج تعليمي: نصف كرة؛ القطب الحقيقي قضبان وموصلات»). Controls: ρ 10–1000 Ω·m (tabulated 10, 30, 50, 100, 300, 500, 1000); R_E fixed by the slider of screen 1 (so r₀ = ρ/(2π R_E) is shown); I_E from screen 1. Plot: V(r) from r₀ to 50 m (log-free linear axis), shaded potential "funnel" in a side section; a draggable person: «يلمس الغلاف» (hand on metal at EPR, feet at r₀ + 1 m) or «يمشي» (feet 1 m apart at a chosen r). Readouts: V at the feet, touch voltage, step voltage (V). **No limit line.** Card «كيف تحكم المعايير؟» (closed by default, inside the screen): the three approaches side by side (§6.3), banner on top.
3. **Electrodes and soil.** Controls: soil (dry sand 1000 / damp sand 100 / wet saline 10 Ω·m — chip A, EA-E13 — or the SEC table points); rod length 1.2 / 2.4 / 3.6 / 4.8 m; diameter 16 mm (SEC, EA-E08); number of rods 1, 2, 3, 4, 8, 12 at 4 m spacing. Readouts: Dwight estimate (D, one rod), SEC Table 1 value where it exists (V, 2.4 m), R/n (shown greyed with the label «لو لم تتزاحم القضبان»), the ratio SEC / (R/n). Plot: R against number of rods (SEC points and the R/n curve). Card: SEC's two thresholds (≤ 100 Ω·m more rods; > 100 Ω·m LRM) and the "40 % more at 1 m spacing" sentence (EA-E10, EA-E11). A drawing of two rods' overlapping potential funnels explains why they do not add perfectly.
4. **Transferred potential and safety (concept, few numbers).** Picture 1: the faulted substation at EPR; the cable screen bonded there and at the next RMU / grid station carries part of the potential away (arrows), and the LV neutral, bonded to the substation earth (EA-E02 "connected with MV grounding"), carries it into the LV network to the meter-box N–E link (Distribution Code CC.6.7.2) → «جهد منقول» on a customer's appliance case. Only one number: the substation EPR from screen 1 with the label «حدّ أعلى؛ تعدّد نقاط تأريض التعادل يخفّضه، ولا يحسبه المختبر». Picture 2: a technician near a substation earth bar that is found disconnected while the equipment is live. Picture 3: applying portable earths on a dead, proved-dead cable (link «الميدان» `#/field/isolate`). Safety card always visible: «إجراء عام تعليمي — اتبع تعليمات جهة عملك وتصريح العمل. لا تفصل موصل تأريض عن جهاز حيّ أبدًا. التأريض المؤقت: تحقّق من غياب الجهد، اربط الطرف الأرضي أولًا، وفُكّه آخرًا.»

| id | Screen | Type | Objective | Item | Key | Wrong map |
|---|---|---|---|---|---|---|
| C1 | 1 | (i) predict | `earth.why` | SLG at the package substation 2 km out. The substation's earth bar, measured against a far "remote earth": | rises by some kilovolts during the fault | stays at 0 V (W-01); rises to the full 13.8 kV |
| C2 | 1 | (ii) numeric | `earth.epr` | 3I₀ = 557 A (2 km, electrode in the loop), all of it enters the electrode, R_E = 5 Ω: EPR? | **2785 V** (tol 1 %) | W-02 928, W-03 5000, W-04 56 850 |
| C3 | 1 | (i) predict | `earth.why` | Same fault, the grid station is solidly earthed instead of through the NER. EPR at this substation… | higher, about twice (1226 vs 557 A; 6130 vs 2785 V, × 2.2) | unchanged (W-05), lower |
| C4 | 2 | (i) predict | `earth.profile` | Walking away from the electrode, the ground-surface voltage… | falls fast near it, then slowly | falls evenly (W-06); stays at EPR until a "boundary" |
| C5 | 2 | (ii) numeric | `earth.profile` | ρ 100 Ω·m, I_E 557 A, hemisphere r₀ 3.18 m: V at r = 10 m from the centre | **886.5 V** (tol 1 %) | W-07 1300, W-08 443 |
| C6 | 2 | (i) predict | `earth.profile` | Person A touches the enclosure with feet 1 m out; person B walks 10 m away (1 m step). Who has the larger voltage across the body? | A (touch ≈ 666 V vs step ≈ 81 V) | B (W-11); equal |
| C7 | 3 | (i) predict | `earth.rod` | One 2.4 m rod is replaced by a 4.8 m rod, same soil: resistance… | falls, but to more than half | halves (W-13); unchanged |
| C8 | 3 | (ii) numeric | `earth.rod` | Dwight R = ρ/(2πL)(ln(4L/a) − 1), ρ 100 Ω·m, L 2.4 m, **a = 8 mm (radius)** | **40.39 Ω** (tol 1 %) | W-12 35.79 |
| C9 | 3 | (i) predict | `earth.rod` | Four such rods, 4 m apart, joined: total resistance compared with a quarter of one rod | more than a quarter (SEC 12.03 vs 8.85 Ω) | exactly a quarter (W-14); less |
| C10 | 3 | (i) predict | `earth.rod` | The trench sand dries out from 100 to 1000 Ω·m. Rod resistance… | rises about ten times | changes little (W-15); falls |
| C11 | 4 | (i) predict | `earth.safe` | An MV earth fault at the substation; a house on its LV feeder (meter-box N–E link). Can the case of a washing machine rise in voltage? | yes: the LV neutral is bonded to the substation earth and carries part of the rise | no, neutral and earth are separate / the neutral is always 0 V (W-16) |
| C12 | 4 | (i) predict | `earth.safe` | A crew finds the substation's earth lead disconnected; the equipment is live. What first? | do not touch it; treat it as possibly at a dangerous voltage, keep away, report and follow the operator's procedure | refit it by hand at once (W-17); remove it completely |
| C13 | 4 | (i) predict | `earth.safe` | Portable earths on a cable proved dead: order of connection and removal | earth end first, line end with an insulated tool; remove the line end first, the earth end last | line end first (W-18); any order once dead |

Item order check: C2's stem gives I_E and R_E but not whether the earth rises (C1); C3 names solid earthing but not the current (1226 A appears after C3 in its solution and the readouts); C5's stem gives r₀ but not the 1/r shape (C4's key) — the formula appears only in C5's own feedback; C6's numbers appear only in its solution; C8 is independent of C7's key (the 4.8 m result is not given); C9's stem gives no SEC value; C10 follows C9; C12 and C13 are independent. Screen 4's pictures do not show the answers before C11–C13 are attempted.

## 4. «افهم»

«الفكرة» (5 paragraphs, each shown once its screen is open):
1. تُؤرَّض نقطة التعادل في محطة التحويل لسببين: أن يجد تيار العطل الأرضي طريقًا يعود فيه إلى المصدر فتراه الحماية وتفصل، وأن يبقى ارتفاع الجهد أثناء العطل محدودًا. يسمح كود التوزيع بالتأريض المباشر أو عبر ممانعة؛ ومقاومة تأريض التعادل (NER) تحدّ تيار العطل الأرضي (في اللعبة 1000 A، قيمة افتراضية).
2. حين يدخل تيار I_E إلى الأرض عبر قطب مقاومته R_E يرتفع جهد القطب وكل ما يتصل به بالنسبة للأرض البعيدة: EPR = I_E × R_E. ليس كل تيار العطل يدخل الأرض عند المحطة؛ جزء يعود عبر شاشات الكابلات.
3. يهبط الجهد في التربة حول القطب سريعًا قربه ثم ببطء: في نموذج نصف الكرة V(r) = ρ·I/(2π r). جهد اللمس: الفرق بين جسم معدني تلمسه اليد والأرض تحت القدمين. جهد الخطوة: الفرق بين القدمين على بعد 1 m. المختبر يحسب هذه الجهود ولا يحكم على سلامتها.
4. مقاومة القضيب تتناسب طرديًا مع مقاومية التربة، وتقل بزيادة الطول ولكن ليس بالنسبة نفسها. القضبان المتقاربة تتزاحم في التربة نفسها، فمقاومتها معًا أكبر من R/n؛ لذلك تطلب SEC تباعدًا لا يقل عن 4 m.
5. الجهد ينتقل مع المعدن: شاشة الكابل والتعادل الموصولان بأرض المحطة يحملان جزءًا من ارتفاعها إلى أماكن بعيدة. ولا يُفصل موصل تأريض عن جهاز حيّ أبدًا، والتأريض المؤقت يُركَّب بعد التحقق من غياب الجهد: الطرف الأرضي أولًا، ويُفكّ آخرًا.

Formulas (texmap): `\mathrm{EPR}=I_E\,R_E`, `I_E=s\cdot 3I_0`, `R_0=\frac{\rho}{2\pi r_0}`, `V(r)=\frac{\rho\,I_E}{2\pi r}`, `U_T=\mathrm{EPR}-V(r_0+1)`, `U_S=V(r)-V(r+1)`, `R_{rod}=\frac{\rho}{2\pi L}\left(\ln\frac{4L}{a}-1\right)`.

Worked examples (backward fading; inputs differ from every check item):
- **E1 (full): EPR.** I_E 600 A, R_E 2 Ω → **1200 V**, then **15.1 %** of the 7967 V phase voltage ("the SEC limit is a resistance target, not a voltage"; EPR is only part of E because the electrode is in the loop). The first build's second step (same 600 A with R_E 5 Ω → 3000 V) was dropped: with the electrode in the loop the current would fall.
- **E2 (fade: touch step blank): profile.** ρ 50 Ω·m, R_E 4 Ω → r₀ = 50/(2π·4) = **1.989 m**; I_E 500 A → EPR 2000 V; V(3 m) = 50·500/(2π·3) = **1326.3 V**; touch with feet 1 m beyond the edge = 2000·(1 − 1.989/2.989) = **669.0 V** (blank).
- **E3 (fade: all blank): rod.** ρ 200 Ω·m, L 3.0 m, a 8 mm → 200/(2π·3)·(ln 1500 − 1) = **66.99 Ω**.

## 5. «تحقّق»

- **Q1 · `earth.epr` · numeric, seeded.** I_E ∈ {200, 300, …, 900} A × R_E ∈ {1, 2, 3, 5, 8, 10} Ω with I_E·R_E < 3984 V, half the phase voltage (35 pairs; capped at E/2 after review round 2 m-5) → EPR (V). 1000 A left out (W-03 would equal the key). Wrong map W-02 (÷3), W-03 (1000 A), W-04 (×13.3 for the 2 km 3PH/SLG ratio; shown only when the stem names the 3PH current).
- **Q2 · `earth.profile` · numeric, seeded.** ρ ∈ {30, 50, 100, 300} Ω·m × I_E ∈ {200, 300, 500} A (R_E 5 Ω, so r₀ is stated) × r ∈ {5, 8, 10, 15, 20} m (r > r₀ guaranteed) → V(r). Wrong map W-07, W-08. Generator drops instances where a wrong value is within 3 % of the key.
- **Q3 · `earth.rod` · numeric, seeded.** ρ ∈ {30, 50, 100, 300} × L ∈ {1.2, 2.4, 3.6} m, a 8 mm → Dwight R. C8's instance excluded. Wrong map W-12, W-13 (only when L ≠ 2.4).
- **Q4 · `earth.safe` · MCQ.** «وُجد موصل تأريض المحطة مفصولًا والمعدّات في الخدمة. ما التصرّف الصحيح؟» (a) أعِد ربطه فورًا باليد (W-17); (b) **لا تلمسه وابتعد، وبلّغ واتبع إجراء جهة التشغيل**; (c) افصله تمامًا حتى انتهاء العطل.
- **Q5 · `earth.why` · MCQ.** «لماذا تُؤرَّض نقطة تعادل محوّل محطة التحويل 13.8 kV؟» (a) لتصبح الأرض بجهد صفر دائمًا (W-01); (b) **ليعود تيار العطل الأرضي إلى المصدر فتعمل الحماية، ولتحديد ارتفاع الجهد**; (c) لأن التعادل والأرض موصل واحد (W-16).

## 6. «للمتقدمين»

Gated per screen (1: 1–2; 2: 3–5; 3: 6–7; 4: 8–9):
1. **NER vs solid in numbers** (link `#/lab/sc?screen=2&earthing=solid`): with the 5 Ω electrode in the loop at 2 km, 557 A vs 1226 A and EPR 2784 V vs 6129 V (× 2.2); bolted, 855 A vs 5.00 kA. The electrode in the loop limits solid earthing far more than the NER. The NER rating is not the fault current away from the busbar (`sc` W-06). SEC's public NER spec leaves the ohms blank (EA-E05): the game's 1000 A is an assumption, and the counter-evidence ("Solidly" in a filled schedule) is named.
2. **Current split.** Part of 3I₀ returns through the cable screens (bonded at both ends, EA-E02) and never enters the substation electrode; the share depends on screen and soil impedances. The game's r0 model assumes screen return; a published study (snippet) found most current in the earth. The lab keeps a slider and opens at 100 % as an upper bound (EA-E25).
3. **How the standards judge these voltages (side by side, no verdict).** Banner: «لم يُحدِّد مالك المشروع معيار أمان بعد؛ لذلك لا يحكم هذا المختبر على أي جهد بأنه آمن أو خطر.»

   | | IEEE Std 80 | IEC TS 60479-1 | EN 50522 |
   |---|---|---|---|
   | What it gives | tolerable touch and step voltages for a substation design | effects of current through the body (zones, curves) | permissible touch voltage U_Tp against fault duration for HV installations |
   | Body current | Dalziel: k/√t, k = 0.116 (50 kg) or 0.157 (70 kg) | curves c1/c2/c3 in zone AC-4 | curve c2 of IEC 60479-1 |
   | Body | constant 1000 Ω; foot 3ρ_s; surface layer C_s | impedance depends on voltage, path, skin; 5/50/95 % tables; heart-current factor | 50 % body impedance, body and heart factors per contact case, iterative |
   | Time | the shock duration t_s (fault clearing) | the current duration | the fault duration (protection clearing time) |
   | Source status | Vs (IEEE committee tutorial, 2000 ed.) | Vs (thesis, ABB) | Vs (method only; values not read) |

   Each column is text; **no number is computed** for the lab's case (O-1). The card says which inputs each method would need from the lab (clearing time 0.587 s in the lab's case: the earth element at 557 A + 0.06 s, surface resistivity, contact case) so the learner sees why the choice matters.
4. **Touch depends on soil, not only on R_E.** Same R_E 5 Ω and 557 A: at ρ 30 Ω·m (r₀ 0.95 m) the touch voltage with feet 1 m out is **51 %** of EPR (1425 V); at 300 Ω·m (r₀ 9.5 m) **9.5 %**. A small electrode in good soil gives a steep funnel. Real substations use a mesh and a perimeter conductor to flatten it; SEC puts a ground mat under operating handles "to establish an equipotential zone" (EA-E21).
5. The LV 50 V limit (EA-E17) belongs to LV installations with their disconnection times; it is not an MV substation criterion (W-10).
6. **SEC's table vs Dwight.** SEC Table 1 (35.38 Ω at 100 Ω·m) is 12 % below Dwight with the radius (40.39 Ω); the method behind the SEC table is not stated. The 1.2 m table carries a misprint (14.16 for ≈ 64). Both are labelled.
7. **High-resistivity ground in KSA.** SEC: above 100 Ω·m use LRM; in "rocky and arid sandy terrains" longer rods in LRM-filled augered holes; rods alone rarely reach 25 Ω in medium-to-high resistivity; horizontal wire at 0.5 m "found to be adequate for applications in the Kingdom"; large substations need about 1 Ω and a grid (EA-E11). Moisture matters up to about 20 % (EA-E10). No Saudi sand resistivity is quoted as fact (EA-E12 is a snippet; the slider values are A).
8. **Transferred potential paths.** Screens bonded at both ends export a fraction of the EPR to the remote end; the LV neutral (multiple-earthed, short-linked to the customer's earth at the meter box, CC.6.7.2) exports part of it into the LV network. Multiple earthing along the LV network shares and reduces it; the lab does not compute this. SDCS-03 Part I §2.0 also contains a 4 m MV/LV ground separation sentence that conflicts with §1.4.1; the project keeps it out (research/24 §5) — named here only as "SEC texts differ; the 2023 Part II keeps only 'always be kept bonded'".
9. **Temporary earths and the equipotential zone.** OSHA 1910.269(n) as one published example (EA-E18); the Distribution Code's RISSP rules on earthing points (EA-E19); «الميدان» procedures (EA-E20). The card repeats: generic, educational, follow your employer's rules.

## 7. «في الشبكة»

- The game's grid station is earthed through an NER of 1000 A [A]; the daily condition «تأريض مباشر» makes it solid. Link `#/play?v=1&s=28&d=normal` (SLG, 3I₀ 843 A, `sc` G5) and the `sc` lab screen 2.
- The game models no substation electrode, no EPR and no touch/step: **honest note** «اللعبة لا تحسب جهد الأرض؛ هذا المختبر يشرحه بقيم من مختبر القصر».
- The game's crews earth cables before work (G-14, D-060); link `#/field/isolate` for the order (prove dead → earth → permit).
- Link `cable` screen 3 (earth-fault current in the screens) and `idmt` (earth-element clearing time: 0.455 s for the bolted fault there; 0.587 s here with the electrode in the loop, used only as a readout).

## 8. Lab-specific musts

- **No tolerable-voltage number, no body current, no probability, no safe/unsafe colour, no limit line on touch or step plots** until owner decision O-1. The criterion banner is on every screen.
- Every potential says «ناتج النموذج» and names the model (hemisphere, uniform soil); EPR always says which I_E share was used.
- The SEC 5 Ω / 10 Ω values are labelled «حدّ مقاومة موصى به (تصميم)», never as a safety verdict.
- The NER 1000 A is labelled an assumption with the counter-evidence (EA-E05/E06).
- Soil values for dry/damp sand are labelled «قيمة افتراضية للتمرين»; no Saudi soil value is shown as measured.
- Safety wording: never present earthing as optional; "never disconnect an earth on live equipment" and "earth end first, last off" appear on screen 4 and in Q4; the disclaimer «إجراء عام تعليمي — اتبع تعليمات جهة عملك» is always visible.
- «التعادل» and «الأرض» are never used as synonyms (W-16); «الأرض البعيدة» is defined on first use.

## 9. Limits

Uniform soil; hemisphere electrode for the potential profile (a rod/mesh is shown only through its resistance); one electrode in isolation (no grid-station electrode resistance, no mutual coupling with other substations); steady 60 Hz values (no transients, no DC offset); fault current from the `sc` engine at the chosen distance with the electrode in the loop as fault impedance s·R_E (no other fault resistance, the screen return impedance-free, the grid-station electrode not modelled); share into earth is a free parameter, not computed from screen and earth-return impedances; Dwight's formula for one rod; multiple rods only from SEC's table; no surface layer, no body, no shoes; transferred potential qualitative; no LV earthing systems (TN/TT/IT) and no broken PEN; no numeric shock criterion (O-1). Recorded in docs/LIMITS.md by the build round.

## 10. Trace table (trace gate)

| Objective | Challenges (type) | In-lab quiz | Gate |
|---|---|---|---|
| `earth.why` | C1 (i), C3 (i) | Q5 | pass |
| `earth.epr` | C2 (ii), E1 | Q1 | pass |
| `earth.profile` | C4 (i), C5 (ii), C6 (i), E2 | Q2 | pass |
| `earth.rod` | C7 (i), C8 (ii), C9 (i), C10 (i), E3 | Q3 | pass |
| `earth.safe` | C11 (i), C12 (i), C13 (i) | Q4 | pass |

## 11. Validation cases for `validation/check_earth.py`

Model: 3I₀ = 3E/|Z1 + Z2 + Z0 + 3sR_E| (the electrode in the loop), EPR = s·3I₀·R_E; hemisphere r₀ = ρ/(2πR_E), V(r) = ρI_E/(2πr); touch U_T = EPR − V(r₀ + 1); step U_S(r) = V(r) − V(r + 1); Dwight R = ρ/(2πL)(ln(4L/a) − 1). References: (py) numpy restatement; (sc) the `sc` engine values via `validation/dump_*` as the `sc` checks do; (sec) SDCS-03 Part III Table 1 typed again from the PDF. Tolerance 1e-6 relative for formulas; SEC table values exact.

| id | Case | Expected |
|---|---|---|
| V-01 | Fault currents from the engine (NER 1000 A; solid), 2 km, bolted | 3I₀ 855 A; solid 5.00 kA; busbar NER 1008 A; earth element 0.395 s (+0.06) |
| V-01b | The electrode in the loop (zf = s·R_E), 0/2/5 km × NER/solid × R_E 1/5/25 Ω × s 1/0.5, against check_sc.py's numpy harness | 2 km, 5 Ω, s 1: NER 556.9 A, 2784 V (35 %), 0.587 s; solid 1225.9 A, 6129 V (77 %); NER 25 Ω: 232 A, 5807 V; every EPR < 7967 V |
| V-02 | C2 EPR, 557 A, R_E 5 Ω | 2785 V; W-02 928.33, W-03 5000, W-04 56 850 V |
| V-03 | C3 solid | 1226 × 5 = 6130 V; ratio 2.201 (engine currents) |
| V-04 | r₀ for ρ 100, R_E 5 | 3.18310 m |
| V-05 | V(r), I_E 557 A, ρ 100: r = r₀, r₀+1, 5, 6, 10, 20, 50, 100 m | 2785.0, 2119.23, 1772.99, 1477.49, 886.49, 443.25, 177.30, 88.65 V |
| V-06 | C5 wrong models at 10 m | W-07 1300.43 V; W-08 443.25 V |
| V-07 | C6 touch (feet 1 m beyond edge) and step, 557 A | touch 665.77 V (0.23906·EPR); step 5→6 m 295.50, 10→11 m 80.59, 20→21 m 21.11 V |
| V-08 | W-06 linear profile to 0 at 20 m, at r₀+1 | 2619.39 V |
| V-09 | §6.4 touch fraction, R_E 5, ρ 30 / 300 | 0.51153 (1424.60 V) / 0.094793 |
| V-10 | Dwight, a = 8 mm: ρ 100, L 2.4 / 4.8 m | 40.3861 / 22.4913 Ω; ratio 0.55691; W-12 (a = 16 mm) 35.7895 Ω; W-13 20.1930 Ω |
| V-11 | Dwight, L 2.4, a 8 mm, ρ 30 / 300 / 1000 | 12.1158 / 121.158 / 403.861 Ω |
| V-12 | SEC Table 1 (2.4 m, 16 mm) | 1 rod: 3.54, 10.62, 17.7, 35.38, 106.2, 177, 354 Ω at 10…1000 Ω·m; 100 Ω·m: 2 → 20.52, 3 → 15.2, 4 → 12.03, 8 → 7.43, 12 → 5.31 Ω |
| V-13 | Crowding ratio SEC / (R₁/n) at 100 Ω·m | 2: 1.160; 3: 1.289; 4: 1.360; 8: 1.680; 12: 1.801 |
| V-14 | E1 | 1200 V; 15.06 % of 7967 V |
| V-15 | E2 | r₀ 1.98944 m; V(3) 1326.29 V; touch 669.02 V |
| V-16 | E3 | 66.9853 Ω |
| V-17 | Seeded Q1–Q3 | every kept instance: each wrong-model value ≥ 3 % from the key |
| V-18 | **Reserved, not shown (O-1):** IEEE 80 tolerable values for t_s 0.587 s (the lab case's clearing time), C_s 1, ρ_s 100 Ω·m | 50 kg: touch 174.16 V, step 242.31 V; 70 kg: 235.72 V, 327.95 V — kept only so a later owner decision can be checked; the UI must not print them |

## 12. Sources

- SEC, *SDCS-03 Part-I Rev.01, Distribution Network Grounding Construction Standard (Underground)*, 12 Sep 2007 — https://www.se.com.sa/-/media/211F2BAFB4FD42B4A25BB66570FFB18F.ashx — **V**, read 2026-12-04 (§1.2–1.5, §2, §3, §4, §5, §7, §8.3, §9).
- SEC, *SDCS-03 Part-II Rev.03, Overhead Network Grounding*, Oct 2023 — https://www.se.com.sa/-/media/149816A2B8C5449297C0FA02A0789530.ashx — **V**, read 2026-12-04 (§1.2–1.5, §2, §3, §4.4).
- SEC, *SDCS-03 Part-III Rev.01, Grounding Resistance Measurements and Improvement*, 14 May 2008 — https://www.se.com.sa/-/media/A85CB7B79164463B9D8E51132A22C5D3.ashx — **V**, read 2026-12-04 (§1.3, §3 Tables 1–3, §4.1 Tables 4–6).
- *The Saudi Arabian Distribution Code*, Version June 2026 (SERA-approved; hosted by SEC) — https://www.se.com.sa/-/media/sec/Electricity-Information/THE-SAUDI-ARABIAN-DISTRIBUTION-CODE.ashx — **V**, read 2026-12-04 (PC.5.2.1 and Table 11, PC.6.3.7.3, CC.6.7, OC.10.4, OC Appendix E).
- SEC, *57-SDMS-01 Rev.00, Neutral Grounding Resistor 11–34.5 kV*, Apr 2017 — https://www.se.com.sa/-/media/0C7741D93F5E49F89B0FDB5CABC3E862.ashx — **V** (re-downloaded 2026-12-04; content as research/09 §3).
- D. L. Garrett, *IEEE Standard 80-2000*, IEEE Substations Committee annual meeting, CIGRE colloquium, Chicago, 19 May 2011 — https://ewh.ieee.org/cmte/substations/scm0/Chicago%20Meeting/Conference%20PDFs/tutorial%20handouts/Colloquium/Grounding%20Guide%2080%20-%20Garrett.pdf — **Vs**, read 2026-12-04.
- S. Weingartsberger, *Quantification of Personal Safety for Real Influence Situations*, Dipl.-Ing. thesis, TU Graz, June 2021 — https://www.tugraz.at/fileadmin/user_upload/tugrazExternal/83b7d5e5-91ff-43e4-aa7a-6aa30ac5c9f1/Master_abgeschlossen/Quantification_of_Personal_Safety_for_Real_Influence_Situations.pdf — **Vs**, read 2026-12-04 (ch. 3–4: IEC 60479-1 zones, heart factor; EN 50522:2010 Annex A method, Table 4.1, 419 V example).
- ELEK, *Safety Limit Calculations to IEEE and IEC Standards* (no date or author on the page) — https://elek.com/articles/safety-limit-calculations-to-ieee-and-iec-standards — **Vs** (text only; its formulas are images and were not read), read 2026-12-04.
- US OSHA, 29 CFR 1910.269(n) — https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.269 — **V**, read 2026-12-05.
- ABB SACE QT3 (2006) [FP-03] for IEC 60479 zones; research/07 §3 [OP-07/08/13] for operating order; research/18 LRN-01 for M8 — project sources, as recorded there.
- **Not verified:** EN 50522 table/curve values (paywalled; an EN 50522 A1:2024 change to Annex A seen in a search snippet only); the current IEEE 80 edition's text; Dwight 1936 / IEEE Std 142 (formula from public textbooks, not re-read); Saudi sand resistivity (only a Scribd snippet, 0.3–3698 Ω·m).

### Proposed terms (for docs/terms.md as **§B11**, owner sign-off pending)

The brief named "§B10"; docs/terms.md already uses §B10 for the RMU explorer and field procedures (T117–T128), so this proposal is §B11 with provisional numbers T129–T141 (renumber on merge if another lab takes them first).

| # | Arabic choice | English | Symbol | Rejected alternatives (why) | Justification |
|---|---|---|---|---|---|
| T129 | **ارتفاع جهد الأرض** | earth potential rise (GPR in IEEE 80) | EPR | «ارتفاع الجهد الأرضي» (accepted in text); «جهد الأرضي» | [P]; EA-E14 |
| T130 | **الأرض البعيدة** | remote earth | — | «الأرض الصفرية» (implies W-01) | [P]; EA-E14 |
| T131 | **جهد اللمس** | touch voltage | U_T | «فولتية اللمس» | [P] |
| T132 | **جهد الخطوة** | step voltage | U_S | «جهد الخطو» | [P] |
| T133 | **الجهد المنقول** | transferred potential | — | «الجهد المحوَّل» (clashes with transformer) | [P]; SDCS-03 §1.2 "transferred potentials" |
| T134 | **قطب التأريض**؛ **قضيب التأريض** | earth electrode; earth rod | — | «الوتد الأرضي» (spoken); «جراوند رود» | [P]; SDCS-03 "ground rod" |
| T135 | **مقاومة التأريض** (مقاومة القطب إلى الأرض) | earthing (electrode) resistance | R_E | «مقاومة الأرضي» | [P]; T18 «التأريض» |
| T136 | **مقاومية التربة** | soil resistivity | ρ (Ω·m) | «المقاومة النوعية» (accepted synonym); «مقاومة التربة» (that is a resistance, Ω) | [P] |
| T137 | **شبكة التأريض** | earthing grid / mesh | — | «حصيرة التأريض» (used only for SEC's "ground mat", T138) | [P] |
| T138 | **منطقة تساوي الجهد**؛ «حصيرة تأريض» | equipotential zone; ground mat | — | «منطقة متعادلة» (clashes with neutral) | [P]; SDCS-03 Part II §4.4 |
| T139 | **التأريض المؤقت** (وصلات التأريض المؤقتة) | temporary (portable) protective earths | — | «الأرضي المتنقل» | [P]; EA-E18 |
| T140 | **مواد خفض المقاومية** | low resistivity materials | LRM | «مواد محسّنة» (vague) | [P]; SDCS-03 Part III |
| T141 | **حصة التيار الداخل إلى الأرض** | earth-current share (split / reduction factor) | s | «معامل الانقسام» (accepted in «للمتقدمين») | [P] |

Owner questions on terms: (a) «جهد اللمس / جهد الخطوة» natural in Saudi practice, or «فرق جهد اللمس»? (b) «الأرض» vs «الأرضي» as the noun in speech (R7 "also heard").

## 13. Open questions and owner decisions

Owner decisions (to be listed in docs/NEEDS-AHMAD.md by the coordinator; this spec does not edit it):
- **O-1 (blocking for any numeric verdict, not for the build).** Which shock criterion, if any, may the lab show? Options: (A) none — concept only, as specified here (default); (B) IEEE 80 tolerable touch/step as a *comparison* line, labelled with its body weight and clearing time (needs a primary or committee-verified IEEE 80 text and an edition decision; values V-18 are ready); (C) EN 50522 U_Tp curve (needs the standard's values — paid); (D) B and C side by side. Any choice reverses REPORT §8's "no numeric shock risk" for this lab and needs a DECISIONS entry.
- **O-2.** Keep the game's NER at 1000 A [A] or show a range? (No public SEC value; EA-E05.)
- **O-3.** Sign-off of the §B11 terms.

Open questions:
1. Q-1: current IEEE 80 edition text (2013?) — formulas here are from a 2011 committee tutorial on the 2000 edition.
2. Q-2: EN 50522:2022 + A1:2024 values were not read; the method is secondary.
3. Q-3: Dwight's formula not re-read this session; SEC Table 1 is 12 % below it — what method did SEC use?
4. Q-4: a public, dated Saudi measurement of sand resistivity (dry/wet). Until found, the slider values are assumptions.
5. Q-5: the share of earth-fault current entering a package-substation electrode on SEC's screened 3-core cables (screen vs earth return) — no public value.
6. Q-6: SDCS-03 Part I §2.0 (4 m separation) vs §1.4.1 (bonded): kept out; Part II 2023 says "always be kept bonded".
7. Q-7: a Saudi public rule text for temporary earths (order of connection); until then OSHA is quoted as a labelled foreign example.

## Method

Numbers in this spec were computed in a scratch Python restatement on 2026-12-04/05; fault currents and clearing times are the `sc`/`idmt` engine values recorded in those specs. `src/engine/earthing.ts` and `validation/check_earth.py` must reproduce §11 before the lab is marked ready. SEC and Distribution Code values were read from the PDFs in §12 with pdftotext.

## Opening "but… so…" chain (D-089, docs/METHOD-but-so.md)

«جرّب» opens on «السلسلة», listed before screens 1–4, which keep their numbers, addresses (`?s=1…4`), items, keys and gates. The owner banner shows under the chain too. The chain gates nothing and records no evidence; its progress is `gs.labearth.chain`.

The chain has six steps:
1. Insulated frame at phase voltage → earthing. Waits for screen 1 and «تحقّق» Q5, whose answer this step states.
2. The electrode lifts everything bonded to it → limit the current with the NER and keep R_E low: EPR. Waits for screen 1.
3. The ground is not at one voltage → touch and step voltage, with the ground mat. Waits for screen 2.
4. One rod in dry sand → several spaced rods or low-resistivity materials. Waits for screen 3.
5. Metal leaving the substation carries the rise → transferred potential. Waits for screen 4.
6. A disconnected lead or a wrong order → working rules. Waits for screen 4 and Q4.

No digit and no safety verdict or tolerable value appear (O-1). There is no MCQ key text and none of C3/C7/C9/C10's word keys (unit test `opening-chains`, row `earth`). `ButSoStep.afterItems` makes a step wait for a «تحقّق» item's first attempt, read from `gs.evItems`.
