# Lab spec: `pv` (rooftop PV on LV feeders · الألواح الشمسية على مغذّيات الجهد المنخفض)

Type: **concept lab, predict first**, with one procedure part (estimating the hosting limit of a feeder) taught by worked examples with backward fading in «افهم» (research/EXPANSION.md row 9; research/X1 topic T7 and rank 7; place «مكتب التصميم»). Scope: **balanced three-phase only** (one equivalent phase, all customers on a feeder lumped at its far end). Single-phase inverters, phase imbalance, the 16 A rule and a broken neutral need a 4-wire LV model and are out of this lab (§9, «للمتقدمين»). Engine: a new `src/engine/pv.ts` (radial complex sweep source → transformer → cable → end bus, constant-power end bus), reusing the transformer impedances of `src/engine/transformer.ts`. Cross-check: `validation/check_pv.py` (§11). Terms: a new docs/terms.md §B8 (proposed in §12; terms.md is not edited by this spec). Badge: none claimed; the sheet says "distribution planning concepts, not a connection study".

The lab is a **fixed teaching feeder, not a study tool** (X1 §6 "power-flow studies out"): every screen says «مغذٍّ تعليمي ثابت؛ ليس دراسة ربط».

The lab's network is the game's SEC package substation and an SEC LV cable:
- Transformer SEC 500 kVA, 13.8/0.4 kV, Dyn11, uk 5 %, Pk 4.7 kW (SEC 51-SDMS-04 maxima, as in `tx`): ur 0.940 %, ux 4.9108 %, on the 400 V side **R_T = 3.008 mΩ, X_T = 15.715 mΩ**. The MV side is held at 13.8 kV (infinitely strong source; the `sc` lab covers source impedance), tap 3, so the LV busbar is **400 V at no load**.
- Feeder: 4×300 mm² Al XLPE, **R = 0.130 Ω/km, X = 0.100 Ω/km at 60 Hz** (SEC DPS 2004 Table 1.9; R is the AC value at 90 °C, research/27 CAB.R_AC90, C-10), rating **310 A** (DPS Table 1.5). Length 0.1–1.0 km (slider).
- Limit lines: **380–420 V** (±5 %, Distribution Code 2026 PC.5.1.3.3; the same table is in the SEC PV standard §6.9.7.1 Table 3).

## 0. Evidence items and source status

Status codes as the other specs: **V** verified in the primary public source (read on the date given); **Vs** verified in a public secondary source (named); **S** snippet or news only; **D** derived here (computed); **A** assumption / exercise value (chip «قيمة افتراضية للتمرين»). Every URL below was opened on **2026-12-04**.

| id | Value or statement | Where | Status | Chip (Arabic) |
|---|---|---|---|---|
| PV-E01 | SEC *Technical Standards for the Connection of small-scale solar PV systems to the LV and MV Distribution Networks of SEC*, **Version 3.2**, DNV GL for SEC, issued **3 Mar 2020**, 45 pages. Applies to PV systems of 1 kW to 2 MW "as defined in ECRA Regulations" (ERD-TA-012 v.02/19). §1.1 warns it "may be superseded at any time". | PDF p. 1–5, §1, §4 | **V** (re-read in full with pdftotext) | «معايير SEC للربط v3.2 (2020)» |
| PV-E02 | Continuous operation range **90–110 % of nominal voltage** at the connection point; frequency continuous 58.8–60.5 Hz. *This is an immunity range for the inverter, not the supply-quality band.* | PV-E01 §6.5 Tables 1–2 | **V** | «SEC v3.2 §6.5» |
| PV-E03 | The PV system shall not cause the voltage at its own or any other customer's connection point to vary by more than **±5 %**; 400/230 V → **380/218.5 … 420/241.5 V**; 13.8 kV → 13.1 … 14.5 kV. | PV-E01 §6.9.7.1 Table 3 | **V** | «SEC v3.2 §6.9.7.1» |
| PV-E04 | Same ±5 % LV band in the current Distribution Code (June 2026). | PC.5.1.3.3 (STD-17, read for `tx`) | **V** | «كود التوزيع السعودي PC.5.1.3.3» |
| PV-E05 | Reactive capability: ≤ 11 kW triangle to **cos φ 0.95** both ways; > 11 kW rectangle, **cos φ 0.95 at P = 1 pu**. Footnote 4: "0.95 leading (inductive reactive power absorbed) to 0.95 lagging (inductive reactive power generated)" — SEC uses the generator sign convention. | PV-E01 §6.8.1, fn. 4 | **V** | «SEC v3.2 §6.8.1» |
| PV-E06 | Control modes: fixed Q, fixed cos φ, cos φ(P), Q(V); one at a time; SEC chooses. **Defaults: fixed Q = 0, fixed cos φ = 1.** | PV-E01 §6.8.2, §6.8.2.1 | **V** | «SEC v3.2 §6.8.2» |
| PV-E07 | cos φ(P) defaults: A (P = 0, cos φ 1), B (P = 0.5 Pnom, cos φ 1), C (P = Pnom, cos φ 0.95); lock-in / lock-out voltage settable 90–110 %. | PV-E01 §6.8.2.2 | **V** | «SEC v3.2 §6.8.2.2» |
| PV-E08 | Q(V) (systems > 11 kW): Qmax "e.g. **0.33 Pnom**"; V1 > 27< threshold, V4 < 59> threshold; "possible default values" **V1 0.90, V2 0.95, V3 1.05, V4 1.10 Vnom**. | PV-E01 §6.8.2.3 | **V** (the curve shape is in Fig. 8, an image; the linear lines between points are read from the text "three connecting lines") | «SEC v3.2 §6.8.2.3» |
| PV-E09 | Power reduction at rising voltage is *allowed* (logic chosen by the manufacturer), no steps or oscillation. | PV-E01 §6.8.3 | **V** | «SEC v3.2 §6.8.3» |
| PV-E10 | Connection and **reconnection after a trip**: 59.5–60.05 Hz and **95–105 % Vnom for at least 300 s**; ramp ≤ 10 % Pnom/min; synchronising step ≤ 4 %. | PV-E01 §6.9.1, §6.9.3 | **V** | «SEC v3.2 §6.9.3» |
| PV-E11 | Interface protection default settings (Annex B Table 4): **27< 90 % 0.4 s; 27<< 40 % 0.3 s; 59> 110 % 3 s; 59>> 120 % 0.2 s; 81>> 62.5 Hz 0.1 s; 81< 57.5 Hz 1800 s; 81<< 57 Hz 30 s**. (Table 4 lists no 81> single-stage value.) Applied only if SEC gives no other settings. | PV-E01 §6.9.4, Annex B | **V** | «SEC v3.2 الملحق B» |
| PV-E12 | Loss-of-mains: island detected and the PV system **ceases to energise within 2 s**, unless SEC specifies otherwise for MV auto-reclose; all PV systems disconnected **before the MV reclose attempt**. LOM tested to SASO IEC 62116. | PV-E01 §6.9.4 | **V** | «SEC v3.2 §6.9.4» |
| PV-E13 | "PV System can contribute **1.2 times** of the maximum current rating of the PV panel. Hence it is not required to make any changes existing protection setting of the overcurrent relays." (SEC's wording; "panel" is likely "inverter"). | PV-E01 §6.4 | **V** (quote); the reasoning is SEC's | «SEC v3.2 §6.4» |
| PV-E14 | Three-phase inverters required; ≤ 11 kW may use single/two-phase units spread over phases, **max imbalance 16 A (3.52 kW at 220 V)**; DC injection < 0.5 % of rated AC current; connect/disconnect step ≤ 3 %. | PV-E01 §6.9.7.2, §6.9.7.4, §6.9.7.5 | **V** | «SEC v3.2 §6.9.7» (advanced sheet only) |
| PV-E15 | SEC *Guidelines for Consumers, Consultants and Contractors to connect a small-scale solar PV system*, Version 3 (PDF created 21 Oct 2021): eligibility under the ECRA Regulations included aggregate PV ≤ **3 % of the previous year's peak load** and ≤ **15 % of the rating of the feeding transformer**; technical assessment of hosting capacity mandatory **above 50 kW** (ECRA V02/19). | Guidelines v3 §7.2.4, §7.2.6 | **V** that the guideline said it; **not current**: the 2017 framework it rests on was replaced on 13 Nov 2026 (PV-E16). Shown only as history. | «إرشادات SEC v3 (قاعدة سابقة)» |
| PV-E16 | SERA Board Decision **9/68/2026** approves the *Renewable Energy for Self-Consumption Regulation* (لائحة الطاقة المتجددة للاستهلاك الذاتي), published in Umm Al-Qura **13 Nov 2026**, in force on publication; it **replaces the 2017 small-scale PV framework and the 2022 self-consumption framework**. | uqn.gov.sa items 4002392 (decision) and 4002394 (text) | **V** (official gazette pages; read through a fetch summary that quoted the Arabic) | «لائحة SERA 2026» |
| PV-E17 | The 2026 regulation, Art. 1/2: «السعة الاستيعابية: السعة القصوى المجمّعة للتيار المتردد من مصادر الطاقة التي يمكن ربطها بجزء من الشبكة الكهربائية دون تجاوز الحدود الفنية.» Art. 5/1/10 and 8/3: the distributor publishes updated available hosting capacity. Art. 6/1/4: grid-connected capacity ≤ the **contracted load**. Art. 7/5 categories: **1–11 kW; > 11–50 kW; > 50 kW–2 MW; > 2–50 MW**. No percentage-of-transformer limit and no numeric hosting value were found in the text. | uqn.gov.sa 4002394 | **V** (quoted text; article numbers as given by the page) | «لائحة SERA 2026 م 1/2» |
| PV-E18 | News: fees per category (SAR 700 for 11–50 kW, SAR 2,300 for 50 kW–2 MW, …), 1–11 kW notification only, net-billing credits valid 12 months. | pv-magazine 23 Nov 2026 | **S** (not read in the regulation) — not shown | — |
| PV-E19 | Riyadh solar resource, PVGIS v5.3 (JRC), radiation PVGIS-SARAH3 2005–2023, 24.713 N 46.675 E, 646 m: horizontal **2248 kWh/m²·year** (6.16 kWh/m²·day); optimum fixed plane **25° tilt, azimuth 7°** **2417 kWh/m²·year**; yield with the default 14 % system loss **1777 kWh/kWp·year** (horizontal 1646). | PVGIS API `PVcalc` (URLs in §12) | **V** (tool output, dated) | «PVGIS 5.3 · الرياض» |
| PV-E20 | Riyadh hourly *average* global irradiance on the 25° plane (PVGIS `DRcalc`, local standard time UTC+3), hour 12:00: **March 1003 W/m², June 966 W/m², December 895 W/m²**; horizontal June 1025 W/m². Full March profile in §11 (V-14). | PVGIS API `DRcalc` | **V** (tool output) | «PVGIS 5.3 · الرياض · آذار/مارس» |
| PV-E21 | IEC 61727:2004 (Ed. 2.0) scope: utility-interconnected PV with static non-islanding inverters; "specific recommendations for systems rated at **10 kVA or less** … single or three phase"; LV interconnection. Clause titles 5.1–5.4 (loss of utility voltage, over/under voltage and frequency, islanding protection, response to utility recovery). Trip values inside the clauses were **not read**. | VDE-Verlag preview PDF | **V** (scope and contents only) | «IEC 61727 (النطاق)» |
| PV-E22 | IEEE 1547-2018: two reactive-power performance categories; **Category B default volt-var** points **0.92 / 0.98 / 1.02 / 1.08 pu** with **±44 % of S_rated** (Category A: 0.90 / 1.10 pu, ±25 %); constant PF and volt-var mandatory for both categories. | EPRI (A. Huque) slides, PV Systems Symposium, Sandia, 2 May 2018 | **Vs** (secondary, not the standard) | «IEEE 1547-2018 (عبر EPRI)» |
| PV-E23 | IEEE 1547-2018 anti-islanding default "Trip within 2 seconds of the formation of an unintentional island"; constant PF default unity. | Maryland PSC MSDS (19 Oct 2022) | **Vs** | «IEEE 1547-2018 (عبر Maryland PSC)» |
| PV-E24 | DG protection problems named in the literature: blinding of protection, failure to auto-reclose, unintentional islanding, loss of mains, false tripping of (healthy) feeders. | Ogden & Yang, Aston University, "Impacts of DG on LV distribution network protection" | **Vs** (student paper, read) | «مفهوم عام (أدبيات)» |
| PV-E25 | Hosting capacity: no simple rule of thumb; the usual binding issue is overvoltage; snapshot at minimum load and maximum PV. | research/06 §3.3 [PQ-42] | **S** | (text only, no chip) |
| PV-E26 | Load profiles of the transformer (24 h, March) and customer counts. | — | **A** | «ملف حمل افتراضي للتمرين» |
| PV-E27 | PV AC output = kWp × G/1000 × **0.7353**: the yearly factor PVGIS itself implies for this plane, yield ÷ in-plane irradiation = 1777.24 kWh/kWp ÷ 2416.93 kWh/m² = 0.73533 (PV-E19), rounded to 4 digits. It contains PVGIS's own losses (temperature and low irradiance −11.49 %, angle of incidence −2.43 %, spectrum −0.99 %) and the 14 % system loss (total −26.47 %). One yearly factor at every hour: at a Riyadh noon the temperature loss is above the yearly mean, so the noon output is still slightly high; clipping and soiling events are not modelled. (Before review round 1 the lab used 0.86, which is the 14 % system loss alone; review PV-I2.) | derived from PV-E19 | **A** | «تقريب: عامل سنوي 0.735 من PVGIS» |
| PV-E28 | Every voltage, current and hosting value in this spec. | Computed (§11) | **D** | «ناتج النموذج» |

Open: X-U2 (is v3.2 still SEC's current PV standard after the SERA 2026 regulation, which refers to "technical requirements for distributed generation" without naming a document?). Until resolved every SEC chip carries the issue date «(2020)».

## 1. Objectives → SkillIds

| SkillId | Objective (Arabic) | Screen |
|---|---|---|
| `pv.rise` | تشرح لماذا يرتفع الجهد في آخر المغذّي حين تُصدِّر الألواح أكثر مما تستهلكه البيوت، وتحسب الارتفاع التقريبي ΔU ≈ (P·R − Q·X)/U، وتقارنه بالهبوط ΔU ≈ (P·R + Q·X)/U عند الحمل. | 1 |
| `pv.host` | تعرّف السعة الاستيعابية، وتبيّن أن حدّ الجهد (+5 %) يُبلغ قبل حدّ تيار الكابل في المغذّيات الطويلة، وتقدّر أقصى قدرة شمسية يتحمّلها مغذٍّ معطى، وتعرف أن رفع جهد القضبان يقلّلها. | 2, «افهم» |
| `pv.duck` | تقرأ منحنى الحمل الصافي للمحوّل خلال اليوم («منحنى البطة»)، وتحدّد ساعات السريان العكسي للقدرة عبر المحوّل، وتعرف أن الألواح لا تخفض ذروة المساء. | 3 |
| `pv.q` | تشرح كيف يخفض امتصاص العاكس للقدرة غير الفعّالة (معامل قدرة ثابت أو منحنى Q(V)) ارتفاع الجهد، وتحسب ثمنه: تيار ومفاقيد أكبر، وتعرف أن أثره في كابل الجهد المنخفض محدود لأن R أكبر من X. | 4 |
| `pv.prot` | تذكر مشكلات الحماية مع التوليد الموزّع (عمى الحماية، والفصل الخاطئ لمغذٍّ سليم، والتغذية من جهة المستهلك بعد الفصل)، وتعرف أن العاكس يتوقف خلال ثانيتين من الانعزال ويعود بعد 300 ثانية من استقرار الشبكة، وأن الطاقم يعامل الكابل كأنه حيّ حتى يُتحقّق من غياب الجهد ويؤرَّض. | 5 |

## 2. Misconceptions and wrong-answer models

Evidence grade as research/18, research/25 ([A] measured, [B] reported, [C] expert opinion, [D] hypothesis). PV-specific learner evidence was not found in research/18 or /25, so most rows are [D] (teaching experience in public course notes), except where noted.

| # | Wrong model | Code | Value for the lab case |
|---|---|---|---|
| W-01 | "Voltage always falls along a feeder" (PV cannot raise it) | [C] | categorical |
| W-02 | Phase voltage 230 V used in ΔU ≈ P·R/U for three-phase P | M6-like [D] | **27.13 V** vs 15.60 V |
| W-03 | I·R (one phase) taken as the line-voltage rise | M6 [D] | **9.01 V** vs 15.60 V |
| W-04 | \|Z\|·I·√3 (angle ignored, X added in full) | M5 [S] | **19.68 V** vs 15.60 V |
| W-05 | Rise from export = drop from the same kW of load (symmetry) | [D] | categorical; drop at 0.95 lag **19.54 V** vs rise at unity **15.60 V** |
| W-06 | "The cable rating is the limit" (thermal before voltage on every feeder) | [C] (PV-E25) | 0.8 km: thermal **243.8 kW** vs voltage **80.1 kW**; C5: **214.8 kW** vs 98.8 kW |
| W-07 | Transformer left out of the hosting estimate | [D] | **102.6 kW** vs 98.8 kW (accepted with a note: within 4 %; the screen shows why the transformer counts) |
| W-08 | The inverter's 90–110 % operating range (PV-E02) used as the supply limit | [D] | **197.5 kW** vs 98.8 kW |
| W-09 | Raising the LV busbar (tap) does not change hosting, or increases it | [D] | categorical; 0.6 km: **106.1 → 51.1 kW** |
| W-10 | "PV only reduces the load; power cannot flow back through the transformer" | [C] | categorical |
| W-11 | Net load is lowest at night | [D] | categorical; minimum at 12:00 (−61.3 kW) |
| W-12 | Output factor forgotten (kWp × G/1000) | [D] | **−141.0 kW** vs −61.3 kW |
| W-13 | kWp taken as the AC output | [D] | **−140.0 kW** vs −61.3 kW |
| W-14 | Sign error: export added to the load | [D] | **+381.3 kW** (160 + 221.3) vs −61.3 kW |
| W-15 | "Rooftop PV lowers the evening peak, so the transformer can be smaller" | [C] | categorical; 20:00 peak **330 kW** unchanged |
| W-16 | "Reactive power reduces the current" (Q seen as a saving) | M1 [A] (power lab) | categorical |
| W-17 | Q ignored in the current | M2 [A] | **166.94 A** vs 175.73 A |
| W-18 | Multiplied by PF instead of dividing | [D] | **158.60 A** vs 175.73 A |
| W-19 | √3 left out | M6 | **304.38 A** vs 175.73 A |
| W-20 | Q(V) "always works a little" (dead band ignored) | [D] | categorical; at 1.04 pu Q = 0 |
| W-21 | X/R used instead of R/X for the kvar needed per kW | [D] | **0.77** vs 1.30 kvar/kW |
| W-22 | "1 kvar cancels 1 kW" | [D] | **1.00** vs 1.30 kvar/kW |
| W-23 | Inverter PV cannot affect feeder protection at all | [C] | categorical |
| W-24 | "The inverter switches off by itself, so the cable is dead" | safety [C] | categorical |
| W-25 | Inverters reconnect the moment the supply returns | [D] | categorical; ≥ 300 s within 95–105 % (PV-E10) |
| W-27 | Only PVGIS's 14 % system loss taken (× 0.86), its temperature, angle and spectrum losses left out | [D] (review PV-I2) | **−98.9 kW** vs −61.3 kW |
| W-26 | "Leading/lagging" for an inverter read with the load convention (SEC's "0.95 leading" = absorbing inductive Q) | [D] (PV-E05) | categorical; the lab avoids the words (§8) |

## 3. Screens («جرّب»)

Predict first (D-050, as `power`, `tx`): each screen's check items appear **one after another** (an item shows only after the previous one has had an attempt). Controls, plots and readouts open after every item of the screen has had one attempt. Opened screens stay open (`gs.labpv.open.N`, attempts `gs.labpv.done.N`). Intros never state an answer. Every screen carries «مغذٍّ تعليمي ثابت؛ ليس دراسة ربط».

1. **The feeder-end voltage (opening screen; titled neutrally, review PV m-1).** «شبكتك»: the 500 kVA package substation, one 4×300 Al LV feeder, a cluster of houses at its end. Controls: length 0.1–1.0 km; house load 0–200 kW at PF 0.95 lagging; PV output 0–250 kW at unity. Plot: voltage profile busbar → end (V), band 380–420 V shaded, arrow showing the direction of P. Readouts: net P at the end (with «استيراد / تصدير»), approximate ΔU (P·R term and Q·X term separately, V and %), exact end voltage (label «ناتج النموذج»), current, cable loading (% of 310 A). Formula card: drop `ΔU ≈ (P·R + Q·X)/U`, rise `ΔU ≈ (P·R − Q·X)/U` where P is exported and Q absorbed by the inverter.
2. **Hosting capacity: voltage or heat first?** «شبكتك»: same feeder, minimum load (0 kW, the worst case) and PV rising. Controls: length; LV busbar no-load voltage 400 / 410 V (410 V = tap 4 of `tx`, label «من مختبر المحوّل: الوضع 4»); PV power factor 1 / 0.95 (absorbing). Plot: PV allowed (kW) against feeder length, two curves «حدّ الجهد 420 V» and «حدّ تيار الكابل 310 A», the lower one bold; crossing marked (≈ 0.27 km at 400 V, unity). Readouts: hosting by voltage (exact and approximate), by current, which binds. Definition card: SERA 2026 Art. 1/2 (PV-E17) with chip. History card: the old 15 % / 3 % rule (PV-E15) labelled «قاعدة سابقة — استُبدلت في نوفمبر 2026».
3. **The duck curve on the transformer** («منحنى البطة على المحوّل»). 500 kVA transformer, March day (PV-E20 profile, PV-E26 load). Controls: installed PV under the transformer 0–400 kWp; month March / June / December (irradiance from PVGIS; the load profile stays the March one and is labelled so). Plot: 24-h curves of load, PV output and net transformer power (kW; negative shaded «سريان عكسي»), rated ±500 kVA lines. Readouts: minimum net (kW, hour), evening peak (kW, hour), ramp minimum → peak (kW), hours of reverse flow. Note card: «المحوّل يعمل في الاتجاهين؛ السريان العكسي لا يضرّه بحدّ ذاته، لكن جهد الجهد المنخفض يرتفع وتنظيم جهد المغذّي صُمّم لاتجاه واحد.»
4. **Inverter reactive power.** Feeder 0.6 km, PV 120 kW, zero load (opening values). Mode: «معامل قدرة 1» / «معامل قدرة ثابت 0.95 (امتصاص)» / «Q(V) — قيم SEC الافتراضية (للأنظمة فوق 11 kW)» / «Q(V) — IEEE 1547 الفئة B» (comparison only, chip PV-E22). Plot 1: the Q(V) characteristic with the operating point; plot 2: end voltage and current for the four modes (bars). Readouts: Q absorbed (kvar), end voltage, current, cable losses (kW). Card: «امتصاص Q يخفض الارتفاع لكنه يزيد التيار والمفاقيد؛ وفي كابل الجهد المنخفض R > X فأثره محدود.»
5. **Protection and safety (concept, no computation).** A two-feeder LV board under one transformer, PV on feeder 2. Three animated cases, each a picture with arrows and no numbers: (a) fault on feeder 1: PV on feeder 2 feeds the fault through the busbar → «فصل خاطئ لمغذٍّ سليم» (sympathetic tripping); (b) fault far down feeder 2 beyond the PV: part of the fault current comes from the PV, so the feeder fuse sees less → «عمى الحماية» (blinding); (c) feeder opened at the substation for work: PV must stop within 2 s (PV-E12); the crew still isolates, proves dead and earths at the work site. Card with SEC's statement on inverter fault current (PV-E13), labelled «نصّ SEC» and with the note that inverters limit their current, which is why the issue is small today and grows with more PV (PV-E24). Safety card, **in full from the start, above the questions** (D-064 review round 1, m-3): a PV house can keep a "dead" LV feeder live; before touching: isolate and lock, «التحقّق من غياب الجهد» (T124), earth at the work site and at the house side; the inverter's 2 s stop is required but not relied on; «إجراء عام تعليمي — اتبع تعليمات جهة عملك.»

| id | Screen | Type | Objective | Item | Key | Wrong map |
|---|---|---|---|---|---|---|
| C1 | 1 | (i) predict | `pv.rise` | Noon: the houses at the end export more than they use. End voltage vs busbar? | higher than the busbar | lower (W-01), equal |
| C2 | 1 | (ii) numeric | `pv.rise` | 4×300 Al, 0.4 km (R 0.052 Ω), net export 120 kW at PF 1, 400 V: approximate rise along the cable | 15.60 V (3.90 %) | W-02, W-03, W-04 |
| C3 | 1 | (i) predict | `pv.rise` | Same cable: 120 kW **load** at PF 0.95 lagging, or 120 kW **export** at PF 1 — which moves the end voltage more? | the load (its Q·X adds) | equal (W-05), the export |
| C4 | 2 | (i) predict | `pv.host` | 0.8 km feeder, no load, PV grows: what is reached first? | the +5 % voltage limit | cable current 310 A (W-06), transformer rating |
| C5 | 2 | (ii) numeric | `pv.host` | 0.6 km, no load, PF 1, busbar 400 V, limit 420 V, R_T 3.008 mΩ: hosting by the approximate formula P ≈ ΔU·U/(R_T + R_c) | 98.76 kW | W-07 (accepted with note), W-08, W-06 |
| C6 | 2 | (i) predict | `pv.host` | The busbar is raised to 410 V (tap 4) to help the evening drop. Hosting at 0.6 km … | falls to about half | unchanged, rises (W-09) |
| C7 | 3 | (i) predict | `pv.duck` | March day, 300 kWp under the 500 kVA transformer: when is the net transformer power lowest, and its sign? | around noon, negative (reverse flow) | night (W-11); noon but never below zero (W-10) |
| C8 | 3 | (ii) numeric | `pv.duck` | 12:00: load 160 kW, G = 1003.42 W/m², 300 kWp, output factor 0.7353 (PVGIS): net transformer power (kW, sign) | −61.3 kW | W-12, W-13, W-14, W-27 |
| C9 | 3 | (i) predict | `pv.duck` | Does the 300 kWp lower the 20:00 peak? | no: 330 kW, PV is zero after 18:00 | yes (W-15) |
| C10 | 3 | (i) predict | `pv.duck` | Riyadh, 25° roofs: worst month for reverse flow, March or June? | March: noon irradiance about the same (1003 vs 966 W/m²), cooling load much lower | June (hotter = more sun), same |
| C11 | 4 | (i) predict | `pv.q` | The inverter absorbs Q at PF 0.95: the end voltage … and the current … | voltage falls, current rises | current falls (W-16) |
| C12 | 4 | (ii) numeric | `pv.q` | 120 kW at PF 0.95, end voltage 415 V: line current | 175.73 A | W-17, W-18, W-19 |
| C13 | 4 | (i) predict | `pv.q` | SEC default Q(V) (systems > 11 kW; the 120 kW of houses taken as one system): end voltage 1.04 pu (416 V). Reactive power? | zero (dead band 0.95–1.05) | a little absorption (W-20), full 0.33 Pn |
| C14 | «افهم» | (ii) numeric | `pv.q` | 4×300 Al alone: kvar to absorb per kW exported to cancel the cable rise | 1.30 kvar/kW | W-21, W-22 |
| C15 | 5 | (i) predict | `pv.prot` | Fault on feeder 1; PV on feeder 2. What can happen on feeder 2? | its protection may trip although it is healthy | nothing (W-23); its PV must be removed |
| C16 | 5 | (i) apply | `pv.prot` | Feeder 2 open and locked at the substation; at the work site the tester shows no voltage; PV houses on the feeder. Next step before touching? (applies the safety card, which is visible from the start) | earth at the work site and at the house side | nothing, the test showed no voltage (W-24); open the substation breaker again |
| C17 | 5 | (i) predict | `pv.prot` | Supply returns. When do the inverters reconnect? | after ≥ 300 s within 95–105 % and 59.5–60.05 Hz | at once (W-25) |

Item order check: C2's stem gives export, not the direction of the voltage (C1's answer); C3 compares magnitudes only; C5's stem gives the limit, not which limit binds (C4); C6 names 410 V but not the result; C8's stem gives G but not the sign; C9 follows C8; C12's stem gives PF 0.95 (shown after C11 states the effect); C13 shows the curve's points but not the reading at 1.04; C16 follows C15 and applies the safety card, which is never withheld (safety first, D-064). Each screen's controls open only after all its items.

## 4. «افهم»

«الفكرة» (6 paragraphs):
1. تيار المغذّي يسري من المحوّل إلى البيوت فيهبط الجهد على طوله. عند الظهر قد تُنتج الألواح أكثر مما تستهلكه البيوت فينعكس اتجاه القدرة ويرتفع الجهد نحو آخر المغذّي بدل أن يهبط.
2. الصيغة التقريبية للفرق بين طرفي المغذّي: ΔU ≈ (P·R + Q·X)/U للحمل، و ΔU ≈ (P·R − Q·X)/U حين تُصدِّر الألواح P ويمتص العاكس Q. U هو الجهد بين الخطوط، و P و Q للأطوار الثلاثة معًا.
3. السعة الاستيعابية هي أقصى قدرة شمسية يمكن ربطها بجزء من الشبكة دون تجاوز الحدود الفنية. في المغذّي الطويل يُبلغ حدّ الجهد (420 V) قبل حدّ تيار الكابل؛ وفي القصير يحدث العكس. أسوأ حالة: حمل أدنى وشمس قصوى.
4. على المحوّل يظهر الأثر في منحنى الحمل الصافي («منحنى البطة»): ينخفض ظهرًا وقد يصير سالبًا (سريان عكسي)، ثم يرتفع بسرعة مساءً. الألواح لا تخفض ذروة المساء.
5. يستطيع العاكس امتصاص قدرة غير فعّالة فيخفض الارتفاع، لكن التيار يزيد بنسبة 1/PF والمفاقيد بنسبة 1/PF². في كابل الجهد المنخفض R أكبر من X، فكل kvar يعوّض أقل من kW.
6. الحماية: الألواح تغيّر التيار الذي تراه الحماية (عمى، فصل خاطئ). وإذا فُصل المغذّي يجب أن يتوقف العاكس خلال ثانيتين، ولا يعود قبل 300 ثانية من استقرار الجهد والتردد. الطاقم لا يعتمد على ذلك: عزل، والتحقّق من غياب الجهد، وتأريض.

Formulas (texmap): `\Delta U\approx\frac{P\,R+Q\,X}{U}`, `\Delta U_{\uparrow}\approx\frac{P_{g}\,R-Q_{abs}\,X}{U}`, `P_{host}\approx\frac{\Delta U_{max}\,U}{R_T+r\,L}`, `I=\frac{P}{\sqrt{3}\,U\,\mathrm{PF}}`, `\frac{Q}{P}\Big|_{\Delta U=0}=\frac{R}{X}`.

Worked examples (backward fading), never a check answer (lengths and powers differ from C2, C5, C12):
- **E1 (full): rise with the transformer.** 0.3 km, 80 kW export, PF 1: R = 3.008 mΩ + 0.039 Ω = 0.042008 Ω; P·R/U = **8.40 V** (2.10 %); exact model rise 8.13 V.
- **E2 (fade: Q term and result blank):** 0.5 km, 100 kW at PF 0.95 absorbing: Q = 100 × 0.32868 = 32.87 kvar; R = 0.068008 Ω, X = 0.065715 Ω; P·R/U = 17.00 V; Q·X/U = 5.40 V; **ΔU ≈ 11.60 V** (exact 10.72 V); at PF 1 it would be 17.00 V (exact 16.03 V).
- **E3 (fade: all blank) hosting:** 0.4 km, 400 V busbar, PF 1: P ≈ 20 × 400 / (0.003008 + 0.052) = **145.4 kW** (exact model 156.8 kW).
- Then C14.

## 5. «تحقّق»

- **Q1 · `pv.rise` · numeric, seeded.** L ∈ {0.2, 0.3, …, 0.8} km, export P ∈ {40, 50, …, 160} kW, PF 1, 4×300 Al with the 500 kVA transformer → approximate rise (V). Wrong map W-02, W-03, W-07 (cable only; shown with feedback because it is within tolerance only for long feeders: tolerance 1 % relative, generator drops instances where W-07 is within 3 %).
- **Q2 · `pv.host` · numeric, seeded.** L ∈ {0.3, …, 0.7} km (0.8–1.0 dropped: there W-07, cable only, is within 3 % of the key; review m-8), busbar 400 V, limit 420 V, PF 1 → approximate hosting (kW). Wrong map W-08, W-06 (thermal √3·400·310 = 214.8 kW).
- **Q3 · `pv.duck` · MCQ.** «حيّ فيه ألواح كثيرة: متى يكون الحمل الصافي على المحوّل في أدنى قيمة؟» (a) منتصف الليل (W-11); (b) **قرابة الظهر، وقد يكون سالبًا**; (c) في ذروة المساء.
- **Q4 · `pv.q` · numeric, seeded.** P ∈ {40, …, 200} kW, PF ∈ {0.90, 0.95, 1.00} absorbing, U ∈ {405, 410, 415} V → current (A). Wrong map W-17, W-18, W-19.
- **Q5 · `pv.prot` · MCQ.** «فُصل المغذّي من المحطة لأعمال صيانة، وعليه بيوت فيها ألواح. ما الصحيح؟» (a) العاكسات تتوقف تلقائيًا فالكابل آمن (W-24); (b) **يُعزل ويُتحقّق من غياب الجهد ويؤرَّض في موقع العمل قبل لمسه**; (c) يكفي الانتظار 300 ثانية.

## 6. «للمتقدمين»

1. Exact vs approximate: the approximation uses U = 400 V and drops the quadrature term, so it **overestimates** the rise (0.6 km, 120 kW: 24.30 V vs 22.43 V) and **underestimates** hosting (98.8 vs 106.1 kW) — on the safe side.
2. Distributed customers: with PV spread evenly along the feeder the end rise is about **half** of the lumped value (the lab lumps them; §9).
3. SEC's Q(V) mode is for systems above 11 kW (smaller ones: fixed cos φ or cos φ(P)); its defaults (PV-E08) start absorbing only above **1.05 pu**, i.e. outside the ±5 % band; at 0.6 km / 120 kW the model settles at **421.8 V with 3.5 kvar** (still above 420 V). IEEE 1547 Category B (PV-E22, secondary) starts at 1.02 pu: **418.3 V with 22.6 kvar**. Utilities choose the settings; SEC says so (PV-E06).
4. Sign conventions: SEC calls absorbing inductive Q "0.95 leading" (generator convention, PV-E05). The `power` lab uses the load convention (Q > 0 inductive = lagging). The lab says «يمتص» / «يُنتج» only.
5. Single-phase PV (≤ 11 kW) and the 16 A imbalance rule (PV-E14): unbalanced rise is larger on the loaded phase and shifts the neutral; needs a 4-wire model (X1, LIMITS).
6. History: ECRA framework 2017 (ERD-TA-012 V02/19) with the 15 % of the feeding transformer limit and the 3 % limit on the **aggregate** small-scale PV connected to SEC's network against the previous year's peak load (PV-E15; not a per-feeder figure) → SERA regulation 13 Nov 2026 (PV-E16, PV-E17): categories 1–11 kW / 11–50 kW / 50 kW–2 MW / 2–50 MW, capacity ≤ contracted load, distributors publish hosting capacity.
7. Other mitigations named, not computed: active power curtailment at high voltage (PV-E09), on-load tap changers, feeder reinforcement, batteries.
8. Interface protection defaults (PV-E11) and why PV must trip before the MV reclose (PV-E12).

## 7. «في الشبكة»

- The game's network is 13.8 kV; each package substation is a lumped load. **There is no LV feeder and no PV in the game** (honest note). The lab's transformer is the game's 500 kVA unit with its SEC values. Link: `#/play?v=1&s=6&d=normal`.
- Link to `tx` screen 4 (taps) for C6, and to `power` screen 3 for the 1/PF current and 1/PF² loss rule.
- Safety tie-in for «الميدان» (X1 §6): every isolation procedure names PV backfeed once this lab exists.

## 8. Lab-specific musts

- Every voltage says which formula (approximate or exact model) and every value its chip; exact values carry «ناتج النموذج».
- Two limits are never confused: **±5 % supply band** (PV-E03/E04) vs the inverter's **90–110 % operating range** (PV-E02); the card shows both with their purpose.
- Inverter reactive power is described as «يمتص» / «يُنتج» قدرة غير فعّالة, never «متقدم/متأخر» (W-26).
- Reverse flow is «السريان العكسي للقدرة»; the game's «التغذية العكسية» (T88, backfeed through the NOP) is not reused for it.
- The SERA 2026 regulation is the current rule; the 15 % rule appears only as history. No fee, tariff or eligibility value from news (PV-E18) is shown.
- Protection screen has no numbers and no relay settings advice; the safety card is always visible **in full** (review round 1 m-3: it was withheld until C16's attempt; reversed, safety first).
- The load profile is labelled «ملف حمل افتراضي للتمرين» on every plot that uses it.

## 9. Limits

Balanced three-phase steady state at 60 Hz, one equivalent phase; all customers lumped at the feeder end; constant-power end bus; MV held at 13.8 kV (no MV impedance, no MV voltage rise from other PV); tap fixed; cable R at 90 °C (DPS value; at midday the conductor is cooler, so R and the rise are slightly overstated); PV output = kWp × G/1000 × 0.7353, PVGIS's yearly factor for this plane (no hourly temperature model, so noon output is slightly high; no clipping); hourly average irradiance (clouds and dust events not shown); one load profile (assumption); no harmonics, flicker or DC injection; no unbalance or neutral; protection shown as concepts only; no dynamic inverter behaviour. Not a connection or hosting study. Recorded in docs/LIMITS.md (by the build round).

## 10. Trace table (trace gate)

| Objective | Challenges (type) | In-lab quiz | Gate |
|---|---|---|---|
| `pv.rise` | C1 (i), C2 (ii), C3 (i), E1 | Q1 | pass |
| `pv.host` | C4 (i), C5 (ii), C6 (i), E3 | Q2 | pass |
| `pv.duck` | C7 (i), C8 (ii), C9 (i), C10 (i) | Q3 | pass |
| `pv.q` | C11 (i), C12 (ii), C13 (i), C14 (ii), E2 | Q4 | pass |
| `pv.prot` | C15 (i), C16 (i), C17 (i) | Q5 | pass |

## 11. Validation cases for `validation/check_pv.py`

Model: single equivalent phase, E = 400/√3 V behind Z_T = 3.008 + j15.7147 mΩ (from uk 5 %, Pk 4.7 kW, 500 kVA, 400 V) then Z_c = (0.130 + j0.100)·L Ω; end bus constant power S = (P_load − P_pv) + j(Q_load − Q_abs) for three phases; fixed-point sweep to |ΔV| < 1e-9 V. References: (py) numpy/cmath restatement; (pp) pandapower with an ext_grid on the LV busbar side of a `trafo` (sn 0.5 MVA, vk 5 %, vkr 0.94 %, pfe 0, i0 0) and a `line` from parameters, `sgen` for PV, `load` for houses; (ap) the printed approximate formula. Tolerances: exact cases 1e-4 relative py vs pp; approximate cases to the printed digits.

| id | Case | Expected |
|---|---|---|
| V-01 | Transformer impedances | ur 0.9400 %, ux 4.9108 %, R_T 3.0080 mΩ, X_T 15.7147 mΩ |
| V-02 | C2 approx, cable only, 0.4 km, 120 kW export, PF 1 | 15.600 V; W-02 27.130, W-03 9.0067, W-04 19.681 V |
| V-03 | C2 exact, cable only | end 414.873 V (rise 14.873 V), I 167.00 A |
| V-04 | C2 exact with transformer | end 415.561 V, busbar 400.711 V, I 166.72 A |
| V-05 | C3 approx | load drop (120 kW, Q 39.442 kvar) 19.544 V vs export rise 15.600 V; exact cable-only drop 20.675 V |
| V-06 | Hosting by voltage (exact, PF 1, 400 V, 420 V limit), L = 0.2 / 0.3 / 0.4 / 0.6 / 0.8 / 1.0 km | 301.5 / 206.3 / 156.8 / 106.1 / 80.1 / 64.4 kW |
| V-07 | Hosting by current 310 A (exact, PF 1), same L | 222.9 / 226.5 / 230.0 / 237.0 / 243.8 / 250.5 kW |
| V-08 | Crossing length voltage = current limit (PF 1, 400 V) | 0.273 km at 225.5 kW |
| V-09 | C5 approx 0.6 km | 98.756 kW; W-07 102.564, W-08 197.511, W-06 214.774 kW |
| V-10 | Hosting PF 0.95 absorbing, exact, L = 0.3 / 0.4 / 0.6 / 0.8 / 1.0 km (scan upward from 0, first crossing of 420 V) | 363.0 / 258.5 / 164.8 / 121.1 / 95.8 kW; thermal at 0.6 km 216.9 kW |
| V-11 | C6 busbar 410.256 V (400/0.975), 0.6 km, PF 1 | 51.05 kW |
| V-12 | E1 | P·R/U 8.4016 V; exact rise 8.1338 V |
| V-13 | E2 | Q 32.868 kvar; 17.0020 − 5.3998 = 11.6022 V; exact 10.7241 V; PF 1 exact 16.0347 V |
| V-14 | E3 | approx 145.43 kW; exact 156.8 kW |
| V-15 | March profile G(i) 25°/7°, hours 6–17 (W/m², PVGIS DRcalc, as fetched 2026-12-04) | 0.88, 100.48, 329.57, 593.23, 796.85, 950.08, 1003.42, 959.71, 853.75, 635.19, 398.63, 146.34 (other hours 0) |
| V-16 | Load profile (A), hours 0–23 (kW) | 180, 160, 150, 145, 145, 150, 170, 180, 170, 160, 155, 155, 160, 165, 170, 180, 200, 240, 290, 320, 330, 320, 290, 230 |
| V-17 | Duck, 300 kWp, factor 0.7353 (= round(1777.24/2416.93, 4)) | net 12:00 −61.34 kW (minimum; PV 221.34 kW); 20:00 330 kW (maximum); ramp 391.34 kW; reverse flow at hours 10–14; W-12 −141.03, W-13 −140.0, W-14 +381.34, W-27 −98.88 kW; June 12:00 −53.07 kW (March stays lower) |
| V-18 | C12 | 175.731 A; W-17 166.945, W-18 158.597, W-19 304.375 A |
| V-19 | C11 exact 0.6 km, 120 kW: PF 1 vs PF 0.95 absorbing | end 422.43 → 415.13 V; busbar 400.64 → 399.05 V; I 164.01 → 175.68 A; losses 6.537 → 7.500 kW; approx 24.302 → 16.837 V |
| V-20 | Ratios | I ×1/0.95 = 1.05263; losses ×1/0.95² = 1.10803 |
| V-21 | C14 | R/X cable 1.300 kvar/kW (W-21 0.769); transformer R/X 0.1914; 0.33 kvar/kW cancels 25.4 % of the cable rise |
| V-22 | SEC Q(V) default (V1 0.90, V2 0.95, V3 1.05, V4 1.10, Qmax 0.33 Pn, linear) | Q(1.04) = 0; Q(1.06) = −0.066 Pn; Q(1.075) = −0.165 Pn; Q(1.10) = −0.33 Pn; equilibrium 0.6 km/120 kW: 421.79 V, 3.55 kvar absorbed, 164.33 A |
| V-23 | IEEE 1547 Cat B (0.92/0.98/1.02/1.08, ±0.44 S, S = 120 kVA assumed) | equilibrium 418.29 V, 22.64 kvar absorbed, 168.55 A |
| V-24 | PVGIS totals | horizontal 2248.2 kWh/m²·a, 6.16 kWh/m²·d, 1646.14 kWh/kWp; 25°/7°: 2416.93 kWh/m²·a, 1777.24 kWh/kWp; noon G(i) Mar 1003.42, Jun 965.92, Dec 895.04 W/m² |
| V-25 | Seeded Q1, Q2, Q4 | every wrong-model value ≥ 3 % from the key in every instance kept |

The PVGIS numbers are frozen in the spec (a later PVGIS release may differ); the script compares against these frozen values and does not call PVGIS.

## 12. Sources (opened 2026-12-04)

- SEC, *Technical Standards for the Connection of small-scale solar PV systems to the LV and MV Distribution Networks of SEC*, v3.2, DNV GL, 3 Mar 2020 (= KSA-01) — https://www.se.com.sa/-/media/sec/Business/Procurement/10SECStandardsfortheconnectionofsmallscalesolarPVv312Clean.ashx — **V**, full text read (§1, §4, §6.4–6.9, Annex B).
- SEC, *Guidelines for Consumers, Consultants and Contractors to connect a small-scale solar PV system to SEC distribution networks*, Version 3 — https://www.se.com.sa/-/media/sec/Sustainability/Solar-PV/ProceduresandGuides/3-SEC--Connection-Guidelinesv3Clean.ashx — **V** (§7.2.4, §7.2.6 read); superseded basis.
- SERA Board Decision 9/68/2026, approval of the Renewable Energy for Self-Consumption Regulation, Umm Al-Qura 13 Nov 2026 — https://www.uqn.gov.sa/decisions-and-regulations/4002392 — **V**.
- SERA, لائحة الطاقة المتجددة للاستهلاك الذاتي (text) — https://www.uqn.gov.sa/decisions-and-regulations/4002394 — **V** (Art. 1/2, 5/1/10, 6/1/4, 7/5, 8/3 via fetch summary quoting Arabic; re-read in a browser before release).
- pv-magazine, "Saudi Arabia expands self-consumption rules to 50 MW", 23 Nov 2026 — https://www.pv-magazine.com/2026/11/23/saudi-arabia-expands-self-consumption-rules-to-50-mw/ — **S** (fees, not shown).
- ECRA, *Regulatory Framework for Small-Scale Solar PV Systems* ERD-TA-012 (V02/19), ESMAP RISE copy — https://rise.esmap.org/data/files/library/saudi-arabia/Renewable%20Energy/Kingdom%20of%20Saudi%20Arabia_Regulatory%20Framework%20for%20Small-%20Scale%20Solar%20PV%20Systems.pdf — **not read** (HTTP 403); its 15 %/3 % rules are taken only from the SEC guideline.
- JRC PVGIS 5.3 API, Riyadh — https://re.jrc.ec.europa.eu/api/v5_3/PVcalc?lat=24.713&lon=46.675&peakpower=1&loss=14&optimalangles=1&outputformat=json ; https://re.jrc.ec.europa.eu/api/v5_3/PVcalc?lat=24.713&lon=46.675&peakpower=1&loss=14&angle=0&aspect=0&outputformat=json ; https://re.jrc.ec.europa.eu/api/v5_3/DRcalc?lat=24.713&lon=46.675&month=3&angle=25&aspect=7&global=1&clearsky=1&localtime=1&outputformat=json (also month=6, month=12; and month=6&angle=0) — **V** (tool output).
- IEC 61727:2004 Ed. 2.0 preview — https://www.vde-verlag.de/iec-normen/preview-pdf/info_iec61727{ed2.0}b.pdf — **V** (scope, contents).
- A. Huque (EPRI), *Smart Inverters and Grid Support Requirements, IEEE 1547-2018*, PV Systems Symposium, 2 May 2018 — https://pvpmc.sandia.gov/download/4307 — **Vs**.
- Maryland PSC, *Maryland Smart Inverter Settings for Distributed Generators, MSDS*, 19 Oct 2022 — https://www.psc.state.md.us/electricity/wp-content/uploads/sites/2/PC44-IWG-Minimum-Statewide-Default-Standard-MSDS.pdf — **Vs**.
- R. Ogden, J. Yang, "Impacts of Distributed Generation on Low-Voltage Distribution Network Protection", Aston University — https://publications.aston.ac.uk/id/eprint/27821/1/Distributed_generation_on_low_voltage_distribution_network_protection.pdf — **Vs**.
- Not reachable this session: NREL TP-5D00-77156 and the NRECA *Guide to IEEE 1547-2018* (proxy 502) — re-try for a primary-adjacent reading of the 1547 defaults.
- Project sources reused: SEC DPS 2004 Tables 1.5, 1.9 (KSA-02/AC-10); SEC 51-SDMS-04 (T12-01, as in `tx`); Distribution Code June 2026 (STD-17); research/27 CAB.*; research/06 §3.3.

Proposed terms (for docs/terms.md §B8, owner sign-off): «السعة الاستيعابية» (hosting capacity; SERA's own word), «السريان العكسي للقدرة» (reverse power flow), «العاكس» (inverter), «الحماية البينية» (interface protection, SEC 6.9.4), «فقد المصدر / الانعزال» (loss of mains / islanding), «عمى الحماية» (protection blinding), «الفصل الخاطئ» (sympathetic tripping), «منحنى البطة» (duck curve, with «منحنى الحمل الصافي» on first use).

## 13. Open questions

1. X-U2: is SEC v3.2 (2020) still current under the SERA 2026 regulation? The regulation refers to "technical requirements for distributed generation" without a title. Until answered, chips say «(2020)».
2. The SERA 2026 text was read through a fetch summary; article numbers and quotes need one direct re-read before release.
3. Does SERA 2026 (or a companion document) keep any percentage-of-transformer limit? None found; the lab shows none as current.
4. IEEE 1547 numbers are secondary (EPRI slide); IEC 61727 trip values were not read. Both stay comparison-only.
5. LV no-load busbar voltage in SEC practice (400 V vs a raised tap): the lab offers 400 / 410 V; a public SEC value was not found.
6. A sourced Saudi residential load profile for March and June (X-U7). Until then the profile is an assumption.
7. Term overlap: «التغذية العكسية» (T88) vs reverse flow; owner to confirm the §12 proposals.

## Method

Numbers in this spec were computed in a scratch Python restatement (complex fixed-point sweep, bisection and upward scan for hosting); `src/engine/pv.ts` and `validation/check_pv.py` (numpy + pandapower) must reproduce §11 before the lab is marked ready. SEC, SERA, IEC and PVGIS values were read from the public sources in §12 on 2026-12-04.
