# 23 — Round 2: Saudi context (SCE / ETEC exams, FahadApp and Arabic tools, PhET Arabic, Saudi Arabic conventions, audience)

_Round 2, researched 2026-12-04. Settles the open questions left by 18-learners-gap.md (LRN-xx), 22-product-platform.md (PRD-xx) and 19-pedagogy.md. Round-1 findings are not repeated, only corrected or extended._
_Labels follow the project convention: **[V]** read in the primary source (or in a rendered page image of it); **[V-part]** only part of the primary source was readable; **[S]** search snippet only; **[D]** our own inference or recommendation. Source IDs R2S-xx are in the table at the end._

---

## 0. TL;DR

1. **SCE EE fundamentals exam: Power Systems is 7 of 50 questions (14%)** [S]. The full nine-topic table can be put together from search snippets, and it sums to exactly 50 questions and 100% (R2S-01, LRN-48). The PDFs themselves are still unread. saudieng.sa resets every connection. Wayback Machine snapshots exist (R2S-04 [V]), but web.archive.org also resets from this environment. A Scribd copy gave only the first pages (R2S-02 [V-part]).
2. **Jahiziyah EE has no separate blueprint document.** ETEC's 2026 student guide links "Electrical Engineering" directly to the same Academic Standards PDF read in round 1 (R2S-05 [V], LRN-54). Its GKU weights are **curriculum credit weights**, not stated test weights (R2S-06 [V]). The test is in English, 120 minutes, and does not affect graduation (R2S-08 [V], third-party). Power appears only through SKU 1.2 outcomes 5–7: phasors and star-delta, balanced three-phase, and AC power with PF correction.
3. **Which FE is current:** both routes appear to run in 2025–2026 [S]. SCE announced its 2025 fundamentals (FE/FA) and professional (PE/PA) test dates, with registration through Qiyas/ETEC (R2S-09). SCE's FAQ says the local fundamentals test runs every April and November, and that the NCEES FE is offered year-round at test centres in Dammam and Riyadh (R2S-10).
4. **FahadApp** is free and needs no registration ("بلا تسجيل"). It is funded by Google AdSense, is **not an offline PWA** (no manifest or service worker; it loads MathJax from a CDN), and has 20 calculators, 10+ labs and a 16-topic FE review (R2S-11 to R2S-16 [V]). **Correction to round 1:** its three-phase neutral-current lab *does* link an instantaneous waveform with a phasor sum. It is limited to the magnitude of each phase current, with the 120° spacing and unity PF fixed (R2S-14 [V]). The PF lab shows a power triangle and result plots, but no phasor or waveform (R2S-15 [V]).
5. **PhET (all 128 HTML sims, from PhET's own metadata API):** no sim in any language covers phasors, power factor, three-phase, per-unit or protection. Arabic builds exist for CCK AC/DC (both with Virtual Lab), Faraday's Law, Faraday's Electromagnetic Lab, Generator, Magnets and Electromagnets, Ohm's Law, Resistance in a Wire and Capacitor Lab: Basics. The AC kits have only `ar` and `ar_MA` builds, not `ar_SA` (R2S-18 [V]).
6. **Saudi Arabic engineering convention:** Latin symbols, LTR formulas, Western digits for every quantity, and Latin SI unit symbols in technical text. Arabic-Indic digits survive only in **prose ordinals or labels** (e.g. "مثال ٣-١", "طور ١") and in older typed or scanned government letters. Arabic unit abbreviations ("ك.ف" for kV) appear in government Arabic documents, not in engineering calculations. Plots run left to right (R2S-11 to R2S-15, R2S-19 to R2S-25 [V]).
7. **Audience:** no national figure for EE bachelor's graduates or TVTC electrical trainees was found. King Saud University's EE department graduated 72 students in 2023-24 and 86 in 2024-25 (R2S-26 [V]). ETEC ran Jahiziyah for about 36k students (2025) and about 68k students (2026) across all majors (R2S-29, R2S-30 [S]).

---

## 1. SCE exam documents and which exam is current

### 1.1 Access attempts (for the record)

| Route | Result |
|---|---|
| saudieng.sa / www.saudieng.sa direct (curl, WebFetch) | Connection reset / HTTP 503 |
| portal.saudieng.sa | HTTP 404 |
| archive.org Wayback availability API | **Works [V]**. Snapshots exist: Standards 2022-08-05, Study Guide 2022-01-19, General Eng Standards 2025-04-09, PE Electric Power Study Guide 2026-02-13 (R2S-04) |
| web.archive.org raw (`id_`) download | Connection reset (curl, WebFetch); the text-proxy route is blocked for web.archive.org |
| Google Translate proxy (`*.translate.goog`) | HTTP 400 for PDFs |
| Scribd copy "Electrical Eng Study Guide" (doc 517427806) | Direct fetch gives a bot challenge. The text proxy returns only the preview pages: ©2014 QIYAS and SCE, objectives, two 3-hour sessions, the 14 general topics (R2S-02 [V-part]) |
| studocu / dokumen / pdfcoffee / vdocuments | No copy found by search |

**Owner action [D]:** the four snapshot URLs below open in an ordinary browser. Saving the PDFs into `research/sources/` would close this gap for good.
- `https://web.archive.org/web/20220119160702/https://saudieng.sa/Arabic/Documents/Electrical%20Eng%20Study%20Guide.pdf`
- `https://web.archive.org/web/20220805111921/https://saudieng.sa/Arabic/Documents/Electrical%20Eng%20Standards.pdf`
- `https://web.archive.org/web/20250409135756/https://saudieng.sa/Arabic/Documents/General%20Eng%20Standards.pdf`
- `https://web.archive.org/web/20260213192607/https://www.saudieng.sa/Arabic/Documents/PE%20Documents/ElectricalpowerEngineeringExamStudyGuide.pdf`

### 1.2 What is known about the SCE / Qiyas Engineering Fundamentals Exam, EE discipline

Structure (R2S-02 [V-part]; R2S-01 [S]):
- Copyright 2014, QIYAS and SCE.
- Two sessions of 3 hours each. Session 1 is General Engineering (14 topics, including "Electricity and Magnetism"). Session 2 is the discipline, with **50 questions**.
- The guide calls itself "the bridge between the developed Electrical Engineering Standards and the actual phrased questions", so the Standards PDF is the indicator list and the Study Guide is the blueprint.

Table of Specifications, EE discipline, assembled from separate snippets (R2S-01, LRN-48) [S]:

| Code | Topic | Questions | % of test | Snippet source |
|---|---|---|---|---|
| EE-T1 | Electric circuits | 8 | 16% | R2S-01 |
| **EE-T2** | **Power (systems)** | **7** | **14%** | R2S-01 (shown as "T2 Power … 7 14%") |
| EE-T3 | Electromagnetics | 3 | 6% | R2S-01 |
| — | Control systems | 5 | 10% | LRN-48 |
| — | Communications | 5 | 10% | R2S-01 |
| — | Signal processing | 4 | 8% | R2S-01 |
| EE-T7 | Electronics | 7 | 14% | R2S-01 |
| — | Digital systems | 6 | 12% | LRN-48 |
| — | Computer systems | 5 | 10% | LRN-48 |
| | **Total** | **50** | **100%** | [D] arithmetic check |

- **[D]** The nine rows come from different snippets, yet they add up to exactly 50 questions and 100%. That is good evidence the set is complete. The T-codes for the rows marked "—" were not visible.
- Cognitive levels: 15 questions (30%) remember/understand, 25 (50%) apply/analyse, 10 (20%) evaluate/create (R2S-01 [S]).
- EE-T2 indicators seen in snippets: "EE-T2-02 Model and calculate parameters of transmission lines" (LRN-48) and "EE-T2-08 Analyze and assess performance of transformers" (R2S-01) [S]. There is **no separate Machines topic** in the table. Machines and transformers therefore sit inside T2 Power [D].
- The Standards PDF is described in a snippet as built on nine core topics, including circuits, power systems, electromagnetics and control (R2S-03 [S]). The full EE-T2 indicator list (at least 8 items) remains unread.

### 1.3 Which exam is current for EE graduates (2025–2026)

| Exam | Status 2025–2026 | Evidence |
|---|---|---|
| SCE/Qiyas "اختبار أساسيات الهندسة" (local FE, EE discipline) | Runs. SCE announced the 2025 FE/FA and PE/PA dates, with registration "عبر قياس". A snippet gives a 28 Apr 2025 sitting. The FAQ says April and November each year | R2S-09, R2S-10 [S] |
| NCEES FE Electrical and Computer, via SCE | Runs year-round. The FAQ names centres in Dammam (معاهد البسام) and Riyadh (مركز أنظمة توباز). SCE approval needed, US$250 (LRN-47) | R2S-10 [S], LRN-47 [V] |
| ETEC Jahiziyah EE graduate test | Runs every February for expected graduates. Programme quality measure: "does not affect graduation". 120 min, English, 55–85 MCQs depending on the major | LRN-55 [V], R2S-05 [V], R2S-08 [V, third-party] |

SCE's FAQ says both fundamentals routes are accredited by SCE (R2S-10 [S]). One user post claims the local test is "not recognised outside Saudi Arabia" (R2S-10 snippet, unverified).

### 1.4 Jahiziyah EE "blueprint"

- The ETEC 2026 student guide, section 3 ("المعايير الأكاديمية للتخصصات المستهدفة"), links **"الهندسة الكهربائية" to `https://f.etec.gov.sa/j/Electrical_Engineering.pdf`** (R2S-05 [V], link extracted from the PDF). This is exactly LRN-54. No separate test blueprint with weights is published.
- The LRN-54 weights (Circuits 25%, Electronics 25%, Electromagnetics 15%, Signals and Systems 20%, Digital 15%) are described as "the acceptable range of topic distribution … weighting of the credits … based on a minimum of 48 GKU credits" (R2S-06 [V]). They are **curriculum weights**. The only evidence that they also set test weights is that the test is "built from" the standards (LRN-55) [D].
- The power-relevant outcomes are SKU 1.2: (4) RMS, average, frequency and phase from waveforms; (5) phasor analysis including star-delta; (6) balanced three-phase; (7) AC power and PF correction (R2S-06 [V]).
- A third-party prep site (jahziah.app, InterfaceLab OÜ, "not affiliated with ETEC") organises its EE guide exactly as GKU 1–5 with no power unit (R2S-07 [V]).

---

## 2. FahadApp and other Arabic power-engineering tools

### 2.1 FahadApp (fahadapp.com, م. فهد رفاعي), facts settled this round

| Question | Answer | Source |
|---|---|---|
| Pricing | Free. Calculators run "في المتصفح بلا تسجيل". Paid courses sit on a separate site (fahdacademy.org, 11 courses, "more than 8,000 trainees"). The site shows **Google AdSense** ads with personalised-ad cookies | R2S-12, R2S-13, R2S-11 [V] |
| Accounts | None needed for the labs or calculators | R2S-12 [V] |
| Offline / PWA | **No.** `/manifest.json`, `/sw.js` and `/service-worker.js` return 404, and no fetched page registers a service worker. The neutral-current lab loads MathJax 3 from cdn.jsdelivr.net, so its formulas need a network connection | R2S-11, R2S-14 [V] (fetched 2026-12-04) |
| Reach | "أكثر من 80 ألف مشترك" (YouTube); founder of the TKNE community ("380k engineers and students") | R2S-11 [V] |
| Calculators (20) | **Circuits:** Ohm's law; equivalent resistance; cable voltage drop (1-ph/3-ph/DC, ΔV = 2·I·R·L); P-Q-S and power triangle; energy and cost (kWh). **Motors/transformers:** 3-ph motor FLC; induction-motor slip; transformer ratio; transformer efficiency vs load; motor torque. **Power systems:** PF correction (kVAr and µF per phase, star/delta); balanced 3-ph star/delta loads; **approximate short-circuit current "I_sc ≈ S/(√3·V·u_k)", labelled "تقدير مبسط"**; reactive power; demand/diversity factor. **Solar (5):** panel count, battery bank, inverter size, energy yield, payback | R2S-12 [V] |
| Labs / simulators | 4 phenomena (corona, skin effect, Ferranti, transformer magnetism); solar lab; DC machines lab; generator-synchronisation control room; PF correction; harmonics lab; **neutral current in three-phase**; Saudi bill calculator; home "electricity fingerprint"; "EE student desktop"; Tesla AC/resonance lab; plotter; frequency 50/60 Hz page | R2S-11, R2S-16 [V] |
| Other content | 212-page encyclopedia (also in English); 17 home-wiring lessons; 161 video lessons; 299 interview questions; 41-course open curriculum; FE review in 16 topics | R2S-11 [V] |

**What the two relevant labs show [V]:**
- *PF correction* (R2S-15): single phase, 60 Hz, 220 V, 1000 W inductive load. It has a static power triangle (P, S before and after, Q), the formulas S = V×I, PF = P/S, S² = P² + Q², I = P/(V×PF), and a capacitor selector that updates PF, source current and VA, with two result charts and a results table. It is framed as a lab worksheet (equipment list, procedure, safety). There is no phasor and no time-domain waveform.
- *Neutral current* (R2S-14): three sliders set |I₁|, |I₂| and |I₃| (default 100 A). It shows an animated instantaneous waveform of I₁, I₂, I₃ and I_N, a "الجمع الشعاعي (Phasors)" panel with the closing polygon, and a closed-form I_N = √(I₁² + I₂² + I₃² − (I₁I₂ + I₂I₃ + I₃I₁)) with a step-by-step derivation. Phase angles are fixed at 0/−120/+120°. There is no load PF, no unbalanced angles and no line/phase toggle.

**[D] Updated gap statement** (it replaces part of the round-1 positioning in 18 §A2): FahadApp already has linked waveform and phasor for one three-phase phenomenon, and an approximate short-circuit calculator. Tayyar's defensible differences are:
1. Offline and installable (FahadApp is online-only, with ads and a CDN dependency).
2. PF and phasors linked to the waveform *with angle* (lagging/leading).
3. Protection (IDMT/TCC), earthing, per-unit and IEC 60909 depth (the c-factor, X/R, i_p), none of which FahadApp has.
4. The 13.8 kV fault game connected to the labs.

Overlap to acknowledge rather than duplicate: voltage-drop and PF calculators, the three-phase neutral demo, and generator sync.

### 2.2 Other Arabic tools found

| Tool | What it is | Quality note | Source |
|---|---|---|---|
| RapidTables Arabic (rapidtables.org/ar) | Machine-translated calculators (PF, kVA, etc.) | Symbols are garbled by translation. V becomes "الخامس" ("the fifth"), Q becomes "س", P becomes "ف", cos becomes "كوس", and kVAR becomes "كيلو فولت" (kV). **Counter-example: do not translate symbols** | R2S-17 [V] |
| viox.com/ar, gahzly.com, voltiat.com, electa3lim, kahraba4u | Arabic articles with formulas, some with a simple calculator | Static explainers | R2S-36 [S] |
| m3aarf.com power courses ("منظومة القوى الكهربية", "هندسة القوى الكهربية") | Free video courses with certificate | Video, not interactive | R2S-32 [S] |
| JoVE Arabic pages ("three-phase voltages", "system protection") | Subscription video library with Arabic pages | Not interactive; content not readable here | R2S-33 [S] |
| Edraak / Rwaq | No power-engineering course found by search | — | R2S-35 [S] |

No other Arabic **interactive** power-engineering lab (phasor, PF with angle, TCC, per-unit, earthing) was found [S, negative search result].

---

## 3. PhET Arabic list (complete, from PhET's metadata API)

Method: `phet.colorado.edu/services/metadata/1.3/simulations?format=json&type=html&summary` lists 128 HTML sims with every localisation (R2S-18 [V]). 120 have an `ar` build; 103 have `ar_MA`, 56 `ar_SA` and 27 `ar_LY`.

Electricity and magnetism sims with an Arabic build:

| Sim | Arabic title (ar) | Locales |
|---|---|---|
| Circuit Construction Kit: AC | ادوات بناء الدائرة: AC | ar, ar_MA |
| CCK: AC – Virtual Lab | بناء الدائرة الكهربائية: مختبر محاكاة AC | ar, ar_MA |
| CCK: DC / DC – Virtual Lab | أدوات بناء الدارة الكهربائية: التيار المستمر / … المعمل الافتراضي | ar, ar_MA |
| Faraday's Electromagnetic Lab | مختبر فاراداي الكهرومغناطيسي | ar, ar_LY, ar_MA |
| Faraday's Law | قانون فاراداي | ar, ar_MA, ar_SA |
| Generator | مولد كهربائي | ar, ar_LY |
| Magnets and Electromagnets | المغناطيسات والمغناطيسات الكهربائية | ar, ar_LY |
| Ohm's Law / Resistance in a Wire | قانون أوم / مقاومة سلك | ar, ar_MA, ar_SA |
| Capacitor Lab: Basics | مختبر أساسيّات المكثّف | ar, ar_MA |
| Charges and Fields, Coulomb's Law, Balloons and Static Electricity | — | ar (+ ar_SA) |

**Confirmed [V]:** no PhET HTML sim, in any language, has phasor, power-factor, three-phase, transformer-loading, per-unit or protection content. Generator and Magnets and Electromagnets are physics of induction only. The round-1 conclusion holds and now covers the whole catalogue.

---

## 4. Arabic engineering conventions in Saudi material

### 4.1 Evidence table

Digits were judged from **rendered pages** where possible. The MOMAH case below shows that PDF text extraction can report Western digits where the page displays Arabic-Indic ones.

| Source (Saudi unless noted) | Digits | Symbols | Units | Formulas | Plots / diagrams | ID |
|---|---|---|---|---|---|---|
| SEC distribution material specs (56-SDMS-01/-05/-06, 50-SDMS-03) | Western | Latin | Latin ("13.8KV", "33/13.8KV") | LTR | LTR | R2S-25 [V]. **Documents are English; Arabic appears only in the letterhead** |
| MOMAH 2010, conditions for 13.8–132 kV substations (typed body) | Western: "13.8-33/132 ك.ف", "1431هـ - 2010م" | — | **Arabic abbreviation "ك.ف"** | — | — | R2S-23 [V] (rendered p.2) |
| Same file, scanned ministerial cover letter | **Arabic-Indic**: "(١٣٢ك.ف ، ١١٠ ك.ف)", "١٤٣١/٣/٢٢" | — | ك.ف | — | — | R2S-23 [V] (rendered p.1) |
| KSU physics slides (Arabic-taught, 2019) | **Arabic-Indic only in labels** ("مثال ٣-١"); Western in every value and equation ("10 A", "8.48 × 10²⁸") | Latin (I, V, P, U, n, e, S) | Latin (A, mm², g/cm³, m/s, "kw-h", "Watt.sec"), English term beside the Arabic heading ("Electric current التيار الكهربي") | LTR | — | R2S-24 [V] (rendered slides 6, 20) |
| FahadApp (Saudi engineer-trainer) | Western values ("100A", "220 V", "1000 W"); Arabic-Indic in list ordinals and phase labels ("١.", "طور ١") | Latin (I_N, V_Line, cos φ, P, Q, S, u_k) | Latin (kW, kVAr, kVA, µF, Hz) | LTR (MathJax / code spans with `dir="ltr"`) | Chart SVGs `dir="ltr"`. **Waveform time axis runs left to right** (T/2 label at x = 220, T at x = 395) | R2S-12, R2S-14, R2S-15 [V] |
| Arabic Wikipedia "قدرة كهربائية" / "معامل القدرة" | Western | Latin (P, V, I, S = P + jQ, cos φ) | Arabic words in the infobox ("واط، فولت أمبير، فار"); Latin in the body ("KW", "KVAR") | LTR `<math>` | Power-triangle image, unmirrored | R2S-20, R2S-21 [V] |
| PhET CCK AC, Arabic build | No Arabic-Indic digits in the build | — | Mostly Latin ("{{voltage}} V", "Ω", "A", "Hz"); a few Arabic variants ("{{voltage}} فولت", "{{resistance}} أوم") | — | Unmirrored | R2S-19 [V] |
| RapidTables Arabic (machine translation, not Saudi) | Western | **Arabic letters substituted** (س, ف, "الخامس") | Arabic words, wrong | Mixed | — | R2S-17 [V], counter-example |
| SCE study guide, ETEC Jahiziyah EE | — | — | — | — | — | English-language exams (R2S-02, R2S-08) |

Not reachable this round: TVTC curriculum PDFs (cdd.tvtc.gov.sa redirects to a portal; tvtc.gov.sa file links return 404 or HTML) (R2S-34), Arabic Khan Academy (page failed to load), the Saudi school physics textbook, and SEC Arabic customer pages (bot protection). Arabic Wikipedia has **no article** at "نظام الوحدة النسبية" or "تيار القصر", and English "Per-unit system" has no Arabic interlanguage link (R2S-22 [V]).

### 4.2 Conventions to adopt [D, from the table]

1. **Symbols:** Latin/Greek only (V, I, P, Q, S, Z, cos φ, I″k, u_k). Never Arabic-letter symbols (ج، ت، ق): no Saudi source uses them, and the one tool that does is visibly broken (R2S-17). This confirms PRD §1.3.
2. **Formulas:** always LTR islands. FahadApp, KSU and Wikipedia all do this. This confirms PRD §1.3.
3. **Digits:** Western digits for **every quantity, readout, axis tick and formula**. This is what Saudi engineering material does, even where Arabic-Indic digits appear in labels (R2S-14, R2S-24). Arabic-Indic digits can appear, optionally, only in prose ordinals such as step numbers. **Keep Western as the default and keep the toggle prose-only (PRD §1.4).** Always pass `-u-nu-latn` explicitly, because `ar-SA` defaults to Arabic-Indic (PRD-10).
4. **Units:** Latin SI symbols in readouts and formulas (kV, kA, MVA, kVAr, Ω, Hz). Put the Arabic unit name in the glossary and at first mention, e.g. "كيلو فولت (kV)". Do **not** use "ك.ف" in the UI. Mention it in the glossary card as the abbreviation seen in Arabic government documents (R2S-23).
5. **Bilingual headings:** "Arabic term + English term" side by side is normal Saudi teaching practice (R2S-24, R2S-15). This supports the `<Term>` component.
6. **Plots and diagrams:** time and current axes increase left to right, and phasors, triangles and one-lines are not mirrored. The one Saudi interactive example (R2S-14) and every static source agree. This settles PRD open question 2. The A/B test in PRD open question 3 becomes optional.
7. **Frequency:** KSA is 60 Hz (FahadApp's PF lab uses 60 Hz and 220 V). Default the labs to 60 Hz, 13.8 kV, 380/220 V or 400/230 V as appropriate [D; KSA voltages are already covered in 01/09].

---

## 5. Audience numbers (light)

| Item | Figure | Status |
|---|---|---|
| KSU EE department, BSc | Enrolment / graduates: 2020-21 393/112; 2021-22 376/96; 2022-23 385/100; **2023-24 375/72**; 2024-25 414/86 | R2S-26 [V] |
| KAU Electrical and Computer Eng dept graduates | 94 (2022-23), 120 (2023-24), 133 (2024-25), combined department | R2S-27 [S] |
| UQU EE graduates | 65 (2023/24) | R2S-28 [S] |
| All majors in Jahiziyah | Over 575 programmes, 50 universities, over 36k students (2025); about 68k students (2026) | R2S-29, R2S-30 [S] |
| Engineering, manufacturing and construction graduates, KSA | 22,644 (2021), 22,574 (2022), 21,394 (2023); the underlying dataset is not named | R2S-31 [S] |
| National EE graduates; TVTC electrical trainees | **Not found.** The MoE statistics tables found in search date from 1430–31 AH, the NLO graduate report is unreachable, and no TVTC trainee count by specialisation turned up | — |

**[D]** Large public universities graduate roughly 65–130 EE students a year each. With around 30 universities offering EE, a national figure in the low thousands per year is plausible, but **it is an inference, not a number to publish**. Use the SCE figure (34,440 registered electrical engineers, LRN-57) as the only firm audience size.

---

## Remaining unknowns

1. **Full SCE EE Standards (EE-T2 indicator list) and the Study Guide table as printed.** Blocked by network resets on both saudieng.sa and web.archive.org. Needs the owner to save the four Wayback URLs (§1.1). Until then, the 7/50 (14%) Power weight stays [S].
2. **Whether the SCE/Qiyas local fundamentals test still runs in 2026**, and its exact current form. Evidence is from 2025 snippets only. SCE pages return 503 and the X post is paywalled to bots.
3. **Jahiziyah EE question count** (55–85 is the all-majors range, from a third party) and whether the test weights equal the GKU curriculum weights. ETEC publishes no blueprint.
4. **TVTC curricula conventions and electrical trainee numbers.** The TVTC document hosts were unreachable.
5. **Saudi school-physics textbook conventions** (what a first-year student is used to) and Arabic Khan Academy. Not fetched.
6. **FahadApp internals:** the short-circuit calculator's assumptions beyond "تقدير مبسط", the harmonics and sync labs, and whether a native app exists (a `/lab` "app" page is listed but was not inspected).
7. **National EE enrolment and graduate counts** (MoE/GASTAT open data not reached).

## Decisions this enables

1. **Exam labelling:** label the power labs "SCE fundamentals EE-T2 Power (7 of 50 questions)", marked "per SCE study-guide table, snippet-verified", until the PDF is read. Label PF/three-phase/phasor content "Jahiziyah EE SKU 1.2 (5)–(7)" and the NCEES FE E&C codes (LRN-46). Keep protection, earthing and per-unit labelled "beyond FE / practice".
2. **Language of exam prep:** the Jahiziyah EE test and both FE routes are in English, so quiz items should show the English stem term (via `<Term>`) next to the Arabic. This confirms the Arabic-first-with-English-terms choice.
3. **Competitive positioning vs FahadApp:** lead with *offline, installable, ad-free, no account*, then *angle-aware phasors* (lagging/leading PF, unbalanced angles), *protection, earthing and per-unit at IEC depth*, and *the 13.8 kV game*. Do not claim to be "the first Arabic three-phase/phasor demo": FahadApp's neutral lab already links waveform and phasor.
4. **Consider a respectful cross-link or collaboration with FahadApp** (Saudi, 80k subscribers, a complementary calculator set) rather than duplicating its voltage-drop and PF calculators [D].
5. **PhET:** no Arabic or English PhET sim competes on power topics, so Tayyar can cite PhET as a design model, not as a competitor.
6. **Conventions:** adopt §4.2 as the project rule. Western digits for quantities by default with `-u-nu-latn` explicit; Latin symbols; LTR formulas and plots; Latin SI units with Arabic names in the glossary; never "ك.ف" in readouts; 60 Hz defaults. This closes PRD open question 2 and makes PRD open question 3 (the A/B test) optional.
7. **Glossary gap = content opportunity:** Arabic Wikipedia has no per-unit or short-circuit-current article, and its PF article is a stub. Tayyar's glossary cards for نظام الوحدة النسبية, تيار القصر and معامل القدرة would be among the few Arabic references on these topics.

---

## Sources

| ID | Title | Publisher / year | URL | Status | Supports |
|---|---|---|---|---|---|
| R2S-01 | Engineering Fundamentals Exam — Study Guide for Electrical Engineering Exam | QIYAS & SCE, ©2014 | https://www.saudieng.sa/Arabic/Documents/Electrical%20Eng%20Study%20Guide.pdf | snippet-only (several search snippets: T1 8/16%, T2 7/14%, T3 3/6%, T7 7/14%, comms 5/10%, SP 4/8%; 50 Q; cognitive split; EE-T2-08) | §1.2 table |
| R2S-02 | "Electrical Eng Study Guide" (Scribd upload of R2S-01) | Scribd doc 517427806 | https://www.scribd.com/document/517427806/Electrical-Eng-Study-Guide | verified-part (preview pages via a text proxy: ©2014, objectives, two 3-h sessions, 14 general topics) | §1.2 structure |
| R2S-03 | Electrical Eng Standards | SCE | https://www.saudieng.sa/Arabic/Documents/Electrical%20Eng%20Standards.pdf | snippet-only ("nine core topics") | §1.2 |
| R2S-04 | Wayback Machine availability API for the four SCE PDFs | Internet Archive | https://archive.org/wayback/available?url=saudieng.sa/Arabic/Documents/Electrical%20Eng%20Standards.pdf | verified (snapshot timestamps returned); raw PDFs not downloadable from here | §1.1 owner action |
| R2S-05 | دليل الطالب للاختبارات المعيارية لخريجي مؤسسات التعليم الجامعي (جاهزية) – المرحلة الرابعة 2026 | ETEC (copy on SEU site), 2026 | https://seu.edu.sa/media/1116873/دليل-الطالب-جاهزية-2026-عربي.pdf | verified (read; EE link to f.etec.gov.sa/j/Electrical_Engineering.pdf extracted; EE 120 min) | §1.3, §1.4 |
| R2S-06 | Academic Standards for Electrical Engineering Programs 2025 v2.0 (= LRN-54), Table 2 and SKU 1.2 re-read | ETEC, 2025 | https://f.etec.gov.sa/j/Electrical_Engineering.pdf | verified (read) | §1.4 curriculum weights, SKU 1.2 outcomes |
| R2S-07 | Signals and systems study guide (Electrical Engineering, Jahziah exam) | jahziah.app (InterfaceLab OÜ), 2026 | https://www.jahziah.app/study-guide/electrical/signals | verified (read) | §1.4 GKU-structured prep, no power |
| R2S-08 | اختبار جاهزية: الحقائق الأساسية | jahziah.app, 2026 | https://www.jahziah.app/ar/jahziah-exam-facts | verified (read; third-party, not ETEC) | §1.3 English, 120 min, 55–85 Q, no effect on graduation |
| R2S-09 | هيئة المهندسين تحدد مواعيد اختبارات أساسيات الهندسة والعمارة ومحترفي الهندسة والعمارة لعام 2025 (+ X post) | SCE, 2025 | https://www.saudieng.sa/Arabic/MediaCenter/News/Pages/SetsExam-.aspx ; https://x.com/Eng_Council/status/1885006694259773693 | snippet-only (site 503; X 402) | §1.3 local FE runs 2025 via Qiyas |
| R2S-10 | الأسئلة الشائعة — الاختبارات المهنية / اختبار NCEES | SCE | https://www.saudieng.sa/Arabic/Eservices/Pages/FAQ.aspx | snippet-only | §1.3 April/November; NCEES year-round; Dammam/Riyadh centres |
| R2S-11 | فهد آب — home page | م. فهد رفاعي, fetched 2026-12-04 | https://fahadapp.com/ | verified (read; manifest/sw.js 404) | §2.1 lab list, reach, no PWA |
| R2S-12 | الحاسبات الهندسية (20 calculators) | FahadApp | https://fahadapp.com/engineering-tools/ | verified (read) | §2.1 calculator list, "بلا تسجيل"; §4 conventions |
| R2S-13 | سياسة الخصوصية | FahadApp | https://fahadapp.com/other/privacy-policy.html | verified (read) | §2.1 AdSense, cookies |
| R2S-14 | محاكاة تيار النيوترال والاتزان | FahadApp | https://fahadapp.com/lab/neutral-current-simulation.html | verified (HTML inspected) | §2.1 waveform + phasor; §4 LTR time axis, digits, MathJax CDN |
| R2S-15 | تصحيح معامل القدرة (lab) | FahadApp | https://fahadapp.com/power-factor-lab.html | verified (HTML inspected) | §2.1 no phasor/waveform; §4 charts dir=ltr, 60 Hz |
| R2S-16 | خريطة الموقع | FahadApp | https://fahadapp.com/other/sitemap.html | verified (read) | §2.1 full app list |
| R2S-17 | حاسبة معامل القدرة (Arabic) | RapidTables | https://www.rapidtables.org/ar/calc/electric/power-factor-calculator.html | verified (read) | §2.2, §4 counter-example |
| R2S-18 | PhET simulation metadata API v1.3 (HTML sims, all locales) | PhET, Univ. of Colorado | https://phet.colorado.edu/services/metadata/1.3/simulations?format=json&type=html&summary | verified (parsed: 128 sims, locale lists) | §3 |
| R2S-19 | Circuit Construction Kit: AC, Arabic build (re-inspected, = LRN-16) | PhET | https://phet.colorado.edu/sims/html/circuit-construction-kit-ac/latest/circuit-construction-kit-ac_ar.html | verified (strings inspected) | §4 unit strings |
| R2S-20 | قدرة كهربائية (wikitext) | Arabic Wikipedia | https://ar.wikipedia.org/wiki/قدرة_كهربائية | verified (read via API) | §4 |
| R2S-21 | معامل القدرة | Arabic Wikipedia | https://ar.wikipedia.org/wiki/معامل_القدرة | verified (read) | §4; stub status |
| R2S-22 | نظام الوحدة النسبية; تيار القصر; en "Per-unit system" langlinks | Wikipedia | https://ar.wikipedia.org/wiki/نظام_الوحدة_النسبية ; https://ar.wikipedia.org/wiki/تيار_القصر | verified (404; no ar langlink for Per-unit system) | §4, decision 7 |
| R2S-23 | الضوابط البلدية والفنية والاشتراطات الخاصة بإقامة محطات التحويل الكهربائية جهد (13.8-33/132، 13.8-33/110 ك.ف) | Ministry of Municipal and Rural Affairs (MOMAH), 1431 AH / 2010 | https://momah.gov.sa/sites/default/files/2022-02/أداة الإصدار + ضوابط البلدية و الفنيه والاشتراطات الخاصة بإقامة محطات تحويل الكهربائية.pdf | verified (pages 1–2 rendered and viewed) | §4 ك.ف; Western vs Arabic-Indic; text-layer caveat |
| R2S-24 | Electric current التيار الكهربي (chapter 3 slides) | KSU faculty site, 2019 | https://faculty.ksu.edu.sa/sites/default/files/chapter_03_electric_current_1.pdf | verified (slides 6 and 20 rendered) | §4 labels in Arabic-Indic, values Western, Latin symbols/units |
| R2S-25 | SEC Distribution Materials Specifications 56-SDMS-01 (2004), 56-SDMS-05 and 56-SDMS-06 (2013), 50-SDMS-03 (2013) | Saudi Electricity Company | https://www.se.com.sa/-/media/66DAAD85EEFB437DBBDF96D3E34E244B.ashx (and …/9E762770D7FE45BBB7B0858569A22144.ashx, …/E20DE87EAA2B488C974731B419101057.ashx, …/BE38D9095E8A40A7AA4C458FB32B4C91.ashx) | verified (text extracted: English documents, Arabic letterhead only) | §4 SEC engineering docs are English |
| R2S-26 | Students (College of Engineering statistics) | King Saud University | https://engineering.ksu.edu.sa/en/node/6502 | verified (read) | §5 |
| R2S-27 | بكالوريوس العلوم في الهندسة الكهربائية — graduates | King Abdulaziz University | https://www.kau.edu.sa/ar/programs/electrical-engineering-electronics-and-communications-bachelor-of-science | snippet-only | §5 |
| R2S-28 | بيانات التخرج والقبول — الهندسة الكهربائية | Umm Al-Qura University | https://uqu.edu.sa/ee/19440 | snippet-only | §5 |
| R2S-29 | هيئة تقويم التعليم والتدريب تختتم تطبيق اختبارات جاهزية لأكثر من (575) برنامجًا … (36) ألف طالب | SPA, 2025 | https://www.spa.gov.sa/N2255854 | snippet-only (title) | §5 |
| R2S-30 | "تقويم التعليم" تطلق اختبارات "جاهزية" لـ 68 ألف طالب | 25h.app, 27 Jan 2026 | https://25h.app/2026/01/27/تقويم-التعليم-تطلق-اختبارات-جاهزية-ل/ | snippet-only (title) | §5 |
| R2S-31 | More Graduates, Fewer Matches? … Higher Education and Labor Market Needs in Saudi Arabia | Social Sciences 15(7):481 (MDPI) | https://www.mdpi.com/2076-0760/15/7/481 | snippet-only (403 on fetch) | §5 engineering graduates 2021–23 |
| R2S-32 | منظومة القوى الكهربية / هندسة القوى الكهربية (video courses) | m3aarf.com | https://www.m3aarf.com/certificate/17309/منظومة-القوى-الكهربية-video | snippet-only | §2.2 |
| R2S-33 | Three-phase voltages; System protection (Arabic pages) | JoVE | https://www.jove.com/ar/science-education/v/15128/three-phase-voltages | snippet-only (page empty on fetch) | §2.2 |
| R2S-34 | TVTC curriculum documents (e.g. ElectricalPowersFieldPlan.pdf, cdd.tvtc.gov.sa/…/nsr_khrbyy_0.pdf) | TVTC | https://tvtc.gov.sa/ar/Training-Units/Boys-Colleges/JazanTC/DocLib/قسم التقنية الكهربائية/ملفات/ElectricalPowersFieldPlan.pdf | not reachable (404 / redirect to portal); titles snippet-only | §4 gap, §5 gap |
| R2S-35 | Edraak search for AC / electricity courses | — | https://www.edraak.org/ | snippet-only (no result) | §2.2 |
| R2S-36 | Arabic voltage-drop explainers | viox.com/ar; gahzly.com | https://viox.com/ar/how-to-calculate-voltage-drop/ | snippet-only | §2.2 |
