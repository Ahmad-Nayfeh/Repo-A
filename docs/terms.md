# Term decision table (PLAN §5 "Terms first", D-034)

Status: **draft 1 (2026-12-04), Pedagogy team. Every row: owner sign-off pending.**
Scope: every term the `idmt` and `sc` labs need, plus the terms the game's existing strings (`src/i18n/ar.ts`, inline glossary `src/ui/Pages.tsx:117-133`) already use. Later labs (`3ph`, `power`, `tx`) add their rows in their own rounds.
This file is the source for `src/content/glossary.ts` (term cards). Labs, quizzes, the codex and the game use only the "Arabic choice" column; the "Rejected" column lists words the Arabic review must flag.

## A. Writing rules (apply to every row)

| # | Rule | Source |
|---|---|---|
| R1 | **Western digits for every quantity**, readout, axis tick and formula, in the labs *and* the game: `13.8 kV`, never «١٣٫٨ ك.ف». The digits setting affects prose ordinals only (step numbers). | research/23 §4.1 (SEC specs, KSU slides R2S-24, FahadApp R2S-12/14 all use Western digits for values); §4.2 rule 3 |
| R2 | **Latin unit symbols** after the number: `kV`, `V`, `A`, `kA`, `s`, `ms`, `MVA`, `kVA`, `Ω`, `mΩ`, `Hz`, `km`, `pu`, `%`. Never «ك.ف», «ك.ف.أ», «م.ف.أ», «أ», «ك.أ», «ث», «م.ث», «أمبير» in a readout. The Arabic unit name appears once, in the glossary card and at first mention in a lab: «كيلو فولت (kV)». «ك.ف» is shown only inside the kV glossary card as "the abbreviation seen in Arabic government documents". | research/23 §4.2 rule 4; R2S-23 (MOMAH uses «ك.ف»); R2S-25 (SEC specs write "13.8KV") |
| R3 | **Latin/Greek symbols only**: `I″k`, `Is`, `M`, `t`, `TMS`, `Z`, `R`, `X`, `c`, `κ`, `ip`, `uk`, `S″k`, `3I₀`. Never Arabic-letter symbols (ت، ج، م). | research/23 §4.2 rule 1; R2S-17 (machine-translated symbols are visibly broken) |
| R4 | **Acronyms stay Latin inside Arabic text**: RMU, IDMT, TMS, CT, VT, NER, FPI, SCADA, CB, LBS, CTI, SI/VI/EI, IEC, IEEE, SEC, NOP, kV. They are not translated, transliterated («آر إم يو») or glossed every time; the glossary gives the expansion. | PLAN §3.4, D-034; teacher review #11; SEC engineering documents are English (R2S-25) |
| R5 | **Formulas are LTR islands** (MathML), never mirrored; plots keep current and time increasing left to right. | research/23 §4.2 rules 2, 6 |
| R6 | **Bilingual first mention**: «تيار القصر · Short-circuit current» via `<Term>`; afterwards the Arabic term alone. Quiz items have a one-tap English stem. | research/23 §4.2 rule 5 (R2S-24, R2S-15); decision 2 |
| R7 | **Spoken loanwords** (فاز، ريليه، بريكر، فيوز، باسبار، نيوترال) are listed in the glossary as "also heard" so search finds them, but are not used in lab or game text, except where this table chooses the loanword. | practice, owner to confirm |
| R8 | **Register**: short sentences, Modern Standard Arabic as Saudi engineers write it in reports; no rhetorical flourishes; second person singular for instructions («اضبط»، «توقّع»). | practice, owner to confirm |

## B. Decisions

Legend for "Justification": **[S-AR]** a Saudi or Arabic engineering source in research/23 or in the game; **[game]** the word the shipped game already uses (counts from `src/i18n/ar.ts` on this branch); **[P]** practice, owner to confirm.

### B1. System and equipment

| # | Arabic choice | English | Acronym / symbol | Rejected alternatives (why) | Justification | Status |
|---|---|---|---|---|---|---|
| T01 | **طور** (ج. أطوار)؛ «تيار الطور»، «جهد الطور» | phase | a, b, c (L1/L2/L3) | فاز (spoken loan; keep as "also heard"); صفحة؛ مرحلة (means *stage*, needed for relay stages, T27) | [S-AR] FahadApp labels phases «طور ١» (R2S-14); [game] طور/أطوار used 14× (`type_SLG`, `fpiType3`, `relayDetail`) | owner sign-off pending |
| T02 | **جهد الخط** (الجهد بين طورين) / **جهد الطور** (طور–أرض) | line-to-line voltage / phase (line-to-neutral) voltage | U (line-to-line), U/√3 | «الجهد الخطي» (ambiguous: also "linear"); «جهد الفاز» | [P]; needed for the √3 wrong-answer models in `sc` | owner sign-off pending |
| T03 | **محوّل** (ج. محوّلات)؛ «محوّل توزيع» | transformer; distribution transformer | — ; vector group `Dyn11` in Latin | «مُحَوِّلة»; «ترانس» (spoken) | [game] «محول» 9× (write with shadda in new text; game strings may keep the plain spelling) | owner sign-off pending |
| T04 | **مجموعة التوصيل** | vector group | Dyn11 | «الرمز الاتجاهي»; «مجموعة الأطوار» | [P]; symbol stays Latin per R3 | owner sign-off pending |
| T05 | **قاطع** (قاطع دائرة)؛ «قاطع المغذّي»، «قاطع التفرّع» | circuit breaker | CB | «بريكر» (spoken); «مفتاح قاطع»; «مفتاح آلي» (that is an MCB) | [game] «قاطع» 31× (`gr_F`, `gr_T`, `gsSub`) | owner sign-off pending |
| T06 | **مفتاح فصل الحمل** | load-break switch | LBS | «سكينة»; «مفتاح عزل» (that is a disconnector) | [game] glossary «مفتاحا حلقة لفصل الحمل» | owner sign-off pending |
| T07 | **مصهر** (ج. مصاهر)؛ «مفتاح بمصهر» | fuse; fuse-switch | — ; `gG` for LV fuse-links | «فيوز» (spoken; "also heard"); «صمام» (Levant/Egypt, ambiguous with valve) | [game] «مصاهر» (`grChk_lvWindow`), «مفتاح بمصهر» (Pages glossary) | owner sign-off pending |
| T08 | **مصهر احتياطي للجهد المتوسط** | MV back-up fuse (IEC 60282-1) | — | «فيوز HRC» as the label (HRC is a family, not the back-up class) | [P]; research/27 FU.MV_backup | owner sign-off pending |
| T09 | **إبرة الإطلاق** | striker (fuse) | — | «المطرقة»; «الضاغط» | [P] | owner sign-off pending |
| T10 | **قضيب التوزيع** (يختصر «القضيب» بعد أول ذكر) | busbar | — | «باسبار» (spoken; "also heard"); «قضبان التجميع» (accepted synonym in some textbooks, not used here to keep one word); «الموزّع» | [game] «قضيب» (`grCase_bus`, `rtu_v` «جهد القضيب») | owner sign-off pending |
| T11 | **مغذٍّ** (المغذّي، ج. مغذّيات) | feeder | — | «خط تغذية»; «فيدر» (spoken) | [game] 16× (`gr_F`, `gsSub` «قواطع المغذّيات») | owner sign-off pending |
| T12 | **محطة التحويل** | grid station (132/13.8 kV) | — | «محطة فرعية» (used for the RMU package substation in some texts; ambiguous) | [game] glossary «محطة تحويل (132/13.8 kV)»; MOMAH title «محطات التحويل الكهربائية» (R2S-23) [S-AR] | owner sign-off pending |
| T13 | **وحدة الحلقة الرئيسية** → in text: **RMU** | ring main unit | RMU | «آر إم يو»; «لوحة الحلقة» | [game] glossary; R4 | owner sign-off pending |
| T14 | **محوّل تيار** | current transformer | CT | «محوّل قياس» (covers VT too); «سي تي» | [P]; grading note in game «نسب محولات التيار» | owner sign-off pending |
| T15 | **مؤشر مرور العطل**؛ «مؤشر أرضي فقط» | fault passage indicator; earth-only FPI | FPI (EFI in SEC specs) | «كاشف العطل» | [game] glossary rows 5–6, `lgFlag` | owner sign-off pending |
| T16 | **التعادل**؛ «نقطة التعادل» (أول ذكر: «نقطة التعادل (النيوترال)») | neutral; neutral point | N | «النيوترال» as the written term: **open question for the owner** (FahadApp, a Saudi source, writes «تيار النيوترال», R2S-14 [S-AR]; the game writes «نقطة التعادل»). Draft keeps «التعادل» so no game string changes. | [game] glossary «مقاومة تأريض نقطة التعادل»; [S-AR] FahadApp for the alternative | owner sign-off pending |
| T17 | **مقاومة تأريض التعادل** → in text: **NER** | neutral earthing resistor | NER, Rn | «مقاومة الأرضي»; «ريزستانس التأريض» | [game] glossary «مقاومة تأريض نقطة التعادل (NER)» (shorten: the word «نقطة» adds nothing) | owner sign-off pending |
| T18 | **التأريض**؛ «تأريض مباشر»؛ «تأريض عبر مقاومة» | earthing; solid earthing; resistance earthing | — | «التأريض الصلب» (calque of *solid*); «الأرضي» as a noun for earthing; «جراوند» | [game] `cond_solid` «حيّ بتأريض مباشر»; glossary | owner sign-off pending |
| T19 | **التيار المقنّن** | rated current | In (In,T for a transformer) | «التيار الاسمي» (accepted synonym in some texts; one word kept) | [game] «التيار المقنن» (`grBrief`) | owner sign-off pending |
| T20 | **تيار الاندفاع** | inrush current | — | «تيار التدفق»; «تيار البدء» (that is motor starting) | [game] `grInrush` | owner sign-off pending |

### B2. Short circuit (`sc`)

| # | Arabic choice | English | Acronym / symbol | Rejected alternatives (why) | Justification | Status |
|---|---|---|---|---|---|---|
| T21 | **القِصَر** (الظاهرة)؛ «عطل قصر» | short circuit (the event) | — | «دائرة القصر» (calque of *short circuit* read as "short circuit[ry]"; used in Egyptian texts); «الدارة القصيرة» (literal); «التماس» (Levant) | [game] «مستوى القصر» (`grBrief`); lab title «القصر الكهربائي · Short circuit» (research/28 §4.3). Arabic Wikipedia has no article under any of these (R2S-22) | owner sign-off pending |
| T22 | **تيار العطل** | fault current (generic: whatever flows into the fault) | I_f | — | [game] «تيار العطل» 10× (hints, `lgFlag`) | owner sign-off pending |
| T23 | **تيار القصر** (IEC: «تيار القصر الابتدائي المتماثل») | short-circuit current (IEC 60909 initial symmetrical) | I″k; I″k3 (three-phase), I″k1 (طور–أرض), I″k2 (طور–طور) | «التيار الأقصى» (confuses with the maximum case, T29); «تيار الدائرة القصيرة» | [P]; [S-AR] research/23 decision 7 names «تيار القصر» as the glossary card; FahadApp's calculator speaks of an approximate short-circuit current (R2S-12) | owner sign-off pending |
| T24 | **التيار الذي قاسه القاطع** / «تيار الطور عند القاطع» | current measured at the breaker (≠ fault current in general) | — | calling it «تيار العطل» (the bug fixed in D-039) | [game] D-039 text «قاس قاطع المغذّي تيار طور … A» | owner sign-off pending |
| T25 | **مستوى القصر** | short-circuit power / fault level at a busbar | S″k (MVA); also quoted in kA | «قدرة القصر» (accepted synonym; one word kept) | [game] `grBrief` «مستوى القصر في محطة التحويل» | owner sign-off pending |
| T26 | **عطل ثلاثي الأطوار**؛ **عطل طور–أرض**؛ **عطل طور–طور**؛ **عطل طورين–أرض** | three-phase; single-line-to-earth; line-to-line; double-line-to-earth | 3PH, SLG, LL, DLG (internal codes; UI shows the Arabic) | «عطل أحادي الطور» (does not say "to earth") | [game] `type_3PH`, `type_SLG` «طور واحد إلى الأرض», `type_LL`, `type_DLG` | owner sign-off pending |
| T27 | **عطل أرضي** | earth fault | — (SLG/DLG when the type matters) | «عطل جراوند»; «عطل الأرضي» | [game] `rtu_tripE` «فصل حماية (عطل أرضي)»; IEC and SEC use British "earth" (R2S-25) | owner sign-off pending |
| T28 | **التيار المتبقي** | residual current | 3I₀ | «التيار الصفري» (that is I₀, a third of it); «تيار الأرض» (only when it truly returns through earth) | [game] glossary «التيار المتبقي (3I₀)», `relayDetail` | owner sign-off pending |
| T29 | **الحالة القصوى / الحالة الدنيا** | maximum / minimum case (IEC 60909) | max / min | «أقصى تيار / أدنى تيار» as case names | [game] `grLevel_max` «أقصى», `grLevel_min` «أدنى» (keep as short labels) | owner sign-off pending |
| T30 | **معامل الجهد** | voltage factor | c (cmax, cmin) | «عامل التصحيح» (that is KT, T31); «معامل c» alone | [P]; research/27 SC.c_* | owner sign-off pending |
| T31 | **معامل تصحيح المحوّل** | network transformer correction factor | K_T | «معامل المحوّل» | [P]; research/27 SC.KT; shown as "a calculation correction" (PLAN §3.2 item 13) | owner sign-off pending |
| T32 | **تيار الذروة**؛ **معامل الذروة** | peak short-circuit current; peak factor | ip; κ | «التيار الأعظمي»; «القيمة القصوى» (confuse with max case) | [P]; research/27 SC.kappa | owner sign-off pending |
| T33 | **التيار الحراري المكافئ** | thermal equivalent short-time current | Ith | «تيار التحمل» | [P] («للمتقدمين» only) | owner sign-off pending |
| T34 | **الممانعة**؛ **المقاومة**؛ **المفاعلة** | impedance; resistance; reactance | Z; R; X | «المعاوقة» (Levant); «المقاومة» for impedance (wrong: R ≠ Z) | [P] | owner sign-off pending |
| T35 | **ممانعة الشبكة المغذّية** (اختصارًا «ممانعة المصدر») | network feeder impedance | Z_Q | «ممانعة الشبكة» alone (ambiguous) | [P]; research/27 SC.ZQ | owner sign-off pending |
| T36 | **المركّبات المتماثلة**؛ **التتابع الموجب / السالب / الصفري** | symmetrical components; positive / negative / zero sequence | Z1, Z2, Z0; I1, I2, I0 | «التسلسل الصفري»; «المتتابعة الصفرية» (both seen; one word kept) | [P] | owner sign-off pending |
| T37 | **نظام الوحدة النسبية** (الطريقة)؛ **قيمة بالوحدة النسبية** (العدد) | per-unit system; per-unit value | pu | «القيمة النسبية» alone for the method (too general); «الوحدة المئوية»; «بالمئة» (that is %) | [S-AR] research/23 decision 7 names «نظام الوحدة النسبية» as the glossary card title; no Arabic Wikipedia article exists (R2S-22) | owner sign-off pending |
| T38 | **القدرة الأساس / الجهد الأساس / التيار الأساس / الممانعة الأساس** | base power / voltage / current / impedance | S_base, V_base, I_base, Z_base | «القاعدة» | [P] | owner sign-off pending |
| T39 | **جهد الممانعة** (للمحوّل) | short-circuit (impedance) voltage of a transformer | uk (%), ukr (%) | «نسبة الممانعة» (accepted in speech); «Z%» as the written term | [P]; game nameplate shows "Z 5 %/6 %" (keep the symbol) | owner sign-off pending |
| T40 | **أطراف الجهد المنخفض للمحوّل** | LV terminals (transformer LV busbar) | — | «مخرج المحوّل» | [game] `grCase_lv` | owner sign-off pending |
| T41 | **نقطة توصيل المشترك** | customer connection point | — | «عدّاد المشترك» | [P]; research/27 C-18 label | owner sign-off pending |

### B3. Protection (`idmt`)

| # | Arabic choice | English | Acronym / symbol | Rejected alternatives (why) | Justification | Status |
|---|---|---|---|---|---|---|
| T42 | **مرحّل** (ج. مرحّلات)؛ «مرحّل حماية» | (protection) relay | — ; ANSI 50/51, 50N/51N | «ريليه»/«ريلاي» (spoken; "also heard"); «متمم» (Levant); «مُرحِّل» without shadda is fine in body text | [game] «مرحّل» 12× (`relayRecord`, `measuredVsActual`, `grading*`) | owner sign-off pending |
| T43 | **مرحّل IDMT** (أول ذكر: «مرحّل زيادة تيار بزمن عكسي (IDMT)») | IDMT overcurrent relay | IDMT | «مرحّل زمن عكسي محدد أدنى» (word-by-word calque no Saudi engineer says; `Pages.tsx:132` must change); «مرحّل الزمن العكسي ذو الحد الأدنى المحدد» | teacher review #11; R4 | owner sign-off pending |
| T44 | **زيادة التيار**؛ «عنصر زيادة تيار الطور»، «عنصر العطل الأرضي» | overcurrent; phase / earth-fault element | I>, I>>; IN> | «فرط التيار» (accepted synonym; one word kept) | [game] `elementPhase` «زيادة تيار الطور», `elementEarth` «العطل الأرضي» | owner sign-off pending |
| T45 | **تيار الضبط** | current setting (pickup) | Is | **«تيار الالتقاط»** (calque of *pickup*; the game uses it in `grPickup`, `grLoadOf`, `grChk_load` — change those to «تيار الضبط» in the platform round). Note: «التقاط الحمل البارد» (cold-load *pickup*) is a different idea and keeps its word. | IEC 60255-151 calls Is the "setting value" (research/21 D2.1); [P] | owner sign-off pending |
| T46 | **مضاعف الضبط** | multiple of setting | M = I/Is | «PSM» as the label (electromechanical "plug setting multiplier"; shown once in the glossary because textbooks use it); «نسبة التيار» | research/21 D2.1 writes M = I/Is; [P] | owner sign-off pending |
| T47 | **TMS** (أول ذكر: «مضاعف ضبط الزمن (TMS)») | time multiplier setting | TMS (IEC); TD "time dial" (IEEE) | «معامل الزمن»; «زمن الضبط» (implies seconds: a known error, idmt W-04); «قرص الزمن» for the IEC setting (that is the IEEE TD) | R4; [game] grading UI label "TMS" (`Grading.tsx:71`) | owner sign-off pending |
| T48 | **منحنى الزمن–التيار** | time–current characteristic | TCC | «منحنى الحماية» | [game] `grTcc` «منحنيات الزمن–التيار» | owner sign-off pending |
| T49 | **عكسي قياسي / عكسي جدًا / عكسي للغاية / عكسي طويل الزمن** | standard / very / extremely / long-time inverse | SI, VI, EI, LTI (IEC 60255-151); MI/VI/EI (IEEE C37.112) | «عكسي عادي»; «شديد العكسية» | [game] `curve_IEC_SI/VI/EI` | owner sign-off pending |
| T50 | **زمن التشغيل** (للمرحّل)؛ **زمن فتح القاطع**؛ **زمن إزالة العطل** (= تشغيل + فتح) | relay operating time; breaker opening time; fault clearing time | t; t_CB; t_clear | «زمن الفصل» for the relay alone (the game's «فصل» is the breaker opening; keep «فصل» for the event) | [game] `grScore` «زمن تشغيل المرحّلات»; [P] | owner sign-off pending |
| T51 | **يفصل** (الفعل)؛ **فصل** (الحدث) | trip / a trip | — | «يتريّب» (spoken) | [game] `relayRecord` «فصل {cb}», `rtu_tripE` | owner sign-off pending |
| T52 | **التنسيق** (الحماية)؛ **هامش التنسيق** | grading / coordination; grading margin (coordination time interval) | CTI | «التدرّج»; «الفاصل الزمني» alone | [game] mode name «التنسيق», `grChk_cti` «هامش التنسيق» | owner sign-off pending |
| T53 | **التمييز** | discrimination / selectivity | — | «الانتقائية» (accepted synonym; one word kept) | [game] `grChk_lvWindow` «(التمييز)» | owner sign-off pending |
| T54 | **تيار العطل المارّ** (أقصاه: «أقصى تيار عطل مارّ») | through-fault current (the fault current that passes a device to a fault beyond it) | — | **«عطل عابر»** (in Arabic usage «عابر» = *transient*; it would mislead); «العطل الخارجي» | [P] | owner sign-off pending |
| T55 | **مرحلة الضبط العالي** | high-set (instantaneous) stage | I>> | «المرحلة اللحظية» (accepted synonym in text, not as the label) | [game] `grHighSet` | owner sign-off pending |
| T56 | **الحماية الاحتياطية** | back-up protection | — | «الحماية الثانوية» | [game] `grChk_backup` | owner sign-off pending |
| T57 | **إعادة الضبط** (للمرحّل بعد زوال التيار) | relay reset | — | — (the game also uses «إعادة الضبط» for the *Reset settings* button `grReset`; in labs say «إعادة ضبط المرحّل» to avoid the clash) | [P] | owner sign-off pending |
| T58 | **أدنى تيار انصهار**؛ **أدنى تيار قطع** | minimum melting current; rated minimum breaking current | Imin; I3 | «تيار الذوبان» | [P]; research/27 FU.MV_* | owner sign-off pending |
| T59 | **التيار الاصطلاحي لعدم الانصهار / للانصهار**؛ **البوابات** | conventional non-fusing / fusing current; gates (pre-arcing time gates) | Inf (1.25·In), If (1.6·In) | — | [P]; research/27 FU.gG_* | owner sign-off pending |

### B4. AC power and power factor (`power`)

| # | Arabic choice | English | Acronym / symbol | Rejected alternatives (why) | Justification | Status |
|---|---|---|---|---|---|---|
| T60 | **القيمة الفعّالة** | RMS value | RMS; V, I (no subscript) | «القيمة المتوسطة» (that is the average, zero for a sine); «القيمة الجذرية التربيعية» (literal, unused in practice) | [P]; research/18 M-rms | owner sign-off pending |
| T61 | **الذروة** (قيمة الذروة) | peak value | Vm, Im | «القيمة العظمى» (accepted synonym; one word kept); «القمّة» | [P] | owner sign-off pending |
| T62 | **متأخر / متقدم** (للتيار ولمعامل القدرة) | lagging / leading | — | «حثّي / سعوي» as the PF word (they name the load, not the PF; used only for the load); «مُرتدّ» | [P]; research/20 K7 (never a signed PF) | owner sign-off pending |
| T63 | **القدرة الفعّالة** | active power | P (W, kW) | «القدرة الحقيقية» (accepted synonym); «القدرة الفعلية» | [P]; matches «القدرة الفعّالة الكلية» in the 3ph lab | owner sign-off pending |
| T64 | **القدرة غير الفعّالة** | reactive power | Q (var, kvar) | «القدرة الردّية» (Levant/Egypt; also heard); «القدرة المفقودة» (wrong: Q is not lost, M1) | [P]; avoids the M1 reading of "reactive = wasted" | owner sign-off pending |
| T65 | **القدرة الظاهرية**؛ **القدرة المركّبة** | apparent power; complex power | \|S\| (VA, kVA); S = P + jQ | «القدرة الكلية» (ambiguous with total three-phase P) | [P] | owner sign-off pending |
| T66 | **معامل القدرة** | power factor | PF, cosφ | «عامل القدرة» (accepted synonym); «باور فاكتور» (spoken, also heard) | [P]; SEC/Distribution Code English "power factor" | owner sign-off pending |
| T67 | **مثلث القدرة** | power triangle | P, Q, S | — | [P] | owner sign-off pending |
| T68 | **مجموعة مكثّفات** (لتحسين معامل القدرة) | capacitor bank (power factor correction) | Qc (kvar) | «بنك مكثّفات» (calque; also heard); «مكثّف تقوية» | [P] | owner sign-off pending |
| T69 | **تحسين معامل القدرة**؛ **زيادة التعويض** | power factor correction; over-correction | — | «تصحيح المعامل» (accepted in text; «تحسين» kept as the label) | [P] | owner sign-off pending |
| T70 | **المفاقيد** («مفاقيد I²R») | losses (I²R losses) | P_loss | «الفواقد» (accepted synonym in Gulf usage; one word kept); «الخسائر» (financial sense) | [P]; owner to confirm «المفاقيد» vs «الفواقد» | owner sign-off pending |
| T71 | **الممانعة / المفاعلة الحثّية / المفاعلة السعوية** | impedance / inductive / capacitive reactance | Z; X_L = ωL; X_C = 1/(ωC) | see T34 | [P] | owner sign-off pending |

### B5. Distribution transformer (`tx`)

| # | Arabic choice | English | Acronym / symbol | Rejected alternatives (why) | Justification | Status |
|---|---|---|---|---|---|---|
| T72 | **نسبة الجهدين** (المقنّنين) | (rated) voltage ratio | U1/U2, e.g. 13.8/0.4 | «نسبة التحويل» (accepted synonym; one term kept in the lab); «نسبة اللفّات» (used only when turns are meant: Dyn has √3 between them) | [P]; IEC 60076-1 "rated voltage ratio" | owner sign-off pending |
| T73 | **هبوط الجهد** (في المحوّل) | voltage drop; regulation | ΔU (%) | «تنظيم الجهد» (calque of *regulation*, reads as "control"); «انخفاض الجهد» (also used for a sag) | [P]; IEC 60076-8 "voltage drop" | owner sign-off pending |
| T74 | **مفاقيد اللاحمل / مفاقيد الحمل** | no-load losses / load losses | P0 / Pk | «مفاقيد الحديد / النحاس» (accepted in speech; not the IEC names); «الفواقد» (see T70) | [P]; SEC 51-SDMS-04 Table 3 "no-load / load losses" | owner sign-off pending |
| T75 | **الكفاءة**؛ **الكفاءة القصوى** | efficiency; maximum efficiency | η; k* = √(P0/Pk) | «المردود» (Levant/North Africa) | [P] | owner sign-off pending |
| T76 | **مبدّل الجهد بلا حمل**؛ **وضع المبدّل** | off-load (de-energised) tap changer; tap position | positions 1–5 | «مغيّر الخطوات»; «التاب» (spoken, also heard); «بلا جهد» (IEC 60214-1 says de-energised; the lab names it once next to SEC's "off-load") | [P]; SEC 51-SDMS-04 §5.2.6 | owner sign-off pending |
| T77 | **التشغيل المتوازي** | parallel operation | — | «الربط على التوازي» (accepted in text) | [P]; IEC 60076-8 clause 6 | owner sign-off pending |
| T78 | **التيار الدائر** | circulating current | Ic | «تيار التدوير»; «التيار المتسرّب بين المحوّلين» (wrong idea) | [P]; IEC 60076-8 eq. 56 | owner sign-off pending |
| T79 | **ملف الطور** (الابتدائي / الثانوي) | phase winding (primary / secondary) | D (delta), y (star), n (neutral brought out) | «لفّة» for the whole winding (that is one turn) | [P]; vector-group letters stay Latin (T04, R3) | owner sign-off pending |

### B6. Reliability and FLISR (`rel`)

| # | Arabic choice | English | Acronym / symbol | Rejected alternatives (why) | Justification | Status |
|---|---|---|---|---|---|---|
| T80 | **انقطاع مستمر / انقطاع لحظي** | sustained / momentary interruption | > 5 min / ≤ 5 min (IEEE 1366) | «انقطاع دائم» (confused with a permanent fault); «انقطاع مؤقت» (vague about the threshold) | [P]; IEEE 1366 via LBNL 2018 | owner sign-off pending |
| T81 | **دقائق انقطاع المشتركين** | customer minutes lost / interrupted | CML, CMI; Σ N·t | «دقائق الانقطاع» alone (loses the customer weighting) | [P]; Ofgem RIIO-ED2 | owner sign-off pending |
| T82 | **انقطاعات المشتركين** | customer interruptions | CI | «عدد الأعطال» (wrong: counts customers, not faults) | [P] | owner sign-off pending |
| T83 | **متوسط مدة الانقطاع لكل مشترك / متوسط عدد الانقطاعات لكل مشترك / متوسط مدة الانقطاع لكل مشترك منقطع** | SAIDI / SAIFI / CAIDI | acronyms stay Latin | translated acronyms (not used in Saudi reports) | [P]; SEC reports use the Latin acronyms | owner sign-off pending |
| T84 | **الطاقة غير المغذّاة** | energy not supplied | ENS (kWh) | «الطاقة المفقودة» (reads as losses, T70) | [P]; derived, not an IEEE 1366 index | owner sign-off pending |
| T85 | **تحديد موقع العطل وعزله واستعادة التغذية** | fault location, isolation and service restoration | FLISR | «الشبكة الذاتية الإصلاح» (self-healing; a marketing name, used once in «للمتقدمين» at most) | [P]; US DOE 2014 | owner sign-off pending |
| T86 | **مؤشر مرور العطل**؛ «أشّر / لم يؤشّر» | fault passage indicator; flagged / not flagged | FPI | «كاشف العطل» (suggests it finds the fault itself) | [P]; game term kept (codex) | owner sign-off pending |
| T87 | **قاطع محمي إضافي** (تقسيم المغذّي) | mid-feeder protected breaker (sectionalising) | — | «مقسّم» alone (a sectionaliser is a different device that does not break fault current) | [P] | owner sign-off pending |
| T88 | **التغذية العكسية** (عبر نقطة الفتح) | backfeed (through the normally open point) | NOP | «التغذية من الطرف الآخر» (accepted in text) | [P]; game term kept | owner sign-off pending |

### B7. Transformer loading (`load`)

| # | Arabic choice | English | Acronym / symbol | Rejected alternatives (why) | Justification | Status |
|---|---|---|---|---|---|---|
| T89 | **النقطة الأسخن** (درجة حرارة النقطة الأسخن في الملف) | hot-spot (temperature) | θh | «البقعة الساخنة» (calque); «أعلى حرارة في المحوّل» (vague: the oil is meant too) | [P]; IEC 60076-7 "hot-spot temperature" | owner sign-off pending |
| T90 | **الزيت العلوي**؛ **ارتفاع الزيت العلوي** (فوق الهواء) | top oil; top-oil temperature rise | θo; Δθor | «زيت القمة» (heard in speech) | [P]; IEC 60076-7; SEC 51-SDMS-04 "top oil temperature rise" | owner sign-off pending |
| T91 | **فرق النقطة الأسخن** (عن الزيت العلوي) | hot-spot-to-top-oil gradient | Δθhr | «تدرّج النقطة الأسخن» (gradient as a slope reads wrong in Arabic) | [P] | owner sign-off pending |
| T92 | **معدّل التقادم النسبي** | relative ageing rate | V | «معدّل الشيخوخة» (accepted synonym; one term kept in the lab); «سرعة الاهتراء» | [P]; IEC 60076-7 eq. 2–3 | owner sign-off pending |
| T93 | **فقد العمر** | loss of life | L (h or days) | «استهلاك العمر» (accepted in text); «العمر المفقود» | [P]; IEC 60076-7 eq. 4 | owner sign-off pending |
| T94 | **ورق الكرافت** / **الورق المحسّن حراريًا** | Kraft (non-thermally-upgraded) paper / thermally upgraded paper | — | «الورق العادي» (vague) | [P]; IEC 60076-7 §6.2 | owner sign-off pending |
| T95 | **كشك** (محوّل داخل كشك) | kiosk (enclosure) | — | «غرفة المحوّل» (a room is a different case in Table 6) | [P]; IEC 60076-7 Table 6 | owner sign-off pending |
| T96 | **الشحن المُدار** / **الشحن عند الوصول** | managed (smart) charging / charging on arrival | — | «الشحن الذكي» (marketing name, mentioned once) | [P] | owner sign-off pending |
| T97 | **تبريد طبيعي بالزيت والهواء** | oil natural, air natural | ONAN (stays Latin); ONAF, OF, OD | translated letters (not used on SEC nameplates) | [P]; IEC 60076-2; SEC 51-SDMS-04 | owner sign-off pending |
| T98 | **ثابت زمن الزيت / ثابت زمن الملف** | oil / winding time constant | τo, τw (min) | «زمن الاستجابة» (vague) | [P]; IEC 60076-7 Table 5 | owner sign-off pending |

### B8. MV cable sizing (`cable`)

| # | Arabic choice | English | Acronym / symbol | Rejected alternatives (why) | Justification | Status |
|---|---|---|---|---|---|---|
| T99 | **سعة التيار** (المستمرة)؛ **السعة المصحّحة** | current-carrying capacity (ampacity); corrected rating | I0; Iz | «الأمبيرية» (calque); «قدرة الكابل» (power, not current) | [P]; IEC 60287 "current rating"; SCC catalogue "current carrying capacity" | owner sign-off pending |
| T100 | **معامل التصحيح** | correction (derating) factor | k | «معامل التخفيض» (accepted synonym; some factors are above 1) | [P]; SCC catalogue pp. 79–81 | owner sign-off pending |
| T101 | **المقاومة الحرارية للتربة** | soil thermal resistivity | ρ (K·m/W) | «الموصلية الحرارية» (the inverse quantity) | [P]; IEC 60287-3-1 | owner sign-off pending |
| T102 | **معامل التجميع** | grouping factor | kg | «معامل التقارب» (vague) | [P] | owner sign-off pending |
| T103 | **هبوط الجهد** | voltage drop | ΔU (V), Δu (%) | «انخفاض الجهد» (accepted in text; one term kept) | [P]; SEC DPS §2.4 | owner sign-off pending |
| T104 | **التحمّل الحراري للقصر** | short-circuit thermal withstand | I²t = k²S² | «تحمّل التيار القصير» (ambiguous with dynamic withstand) | [P]; IEC 60949 | owner sign-off pending |
| T105 | **تسخين أديباتي** (دون أن تخرج الحرارة) | adiabatic heating | — | «تسخين معزول» (confuses with insulation) | [P]; IEC 60949 | owner sign-off pending |
| T106 | **الشاشة المعدنية** (للكابل) | metallic screen | — | «الدرع» (armour is a different layer) | [P]; IEC 60502-2 | owner sign-off pending |
| T107 | **المقطع** (مساحة مقطع الموصل) | (conductor) cross-section | S (mm²) | «القطر» (a diameter, not an area) | [P] | owner sign-off pending |
| T108 | **التصنيف الدوري** | cyclic rating | — | «السعة المتغيرة» (vague) | [P]; IEC 60853 | owner sign-off pending |

### B9. Rooftop PV on LV feeders (`pv`)

| # | Arabic choice | English | Acronym / symbol | Rejected alternatives (why) | Justification | Status |
|---|---|---|---|---|---|---|
| T109 | **السعة الاستيعابية** (للمغذّي) | hosting capacity | kW | «القدرة الاستيعابية» (accepted in text); «سعة الاستضافة» (calque) | [P]; SERA 2026's own word | owner sign-off pending |
| T110 | **السريان العكسي للقدرة** | reverse power flow | — | «التغذية العكسية» (kept for T88, backfeed through the NOP) | [P]; pv.md §8 | owner sign-off pending |
| T111 | **العاكس** | inverter | — | «المحوّل» (taken by the transformer); «الإنفرتر» (also heard) | [P]; SEC PV standard v3.2 | owner sign-off pending |
| T112 | **الحماية البينية** | interface protection | — | «حماية الربط» (accepted in text) | [P]; SEC PV standard v3.2 §6.9.4 | owner sign-off pending |
| T113 | **فقد المصدر / الانعزال** | loss of mains / islanding | LoM | «الجزيرة» (calque) | [P]; IEC 62116 | owner sign-off pending |
| T114 | **عمى الحماية** | protection blinding | — | «تعمية الحماية» (accepted synonym) | [P] | owner sign-off pending |
| T115 | **الفصل الخاطئ** (فصل المغذّي السليم) | sympathetic tripping | — | «الفصل التعاطفي» (calque) | [P] | owner sign-off pending |
| T116 | **منحنى البطة**؛ **منحنى الحمل الصافي** عند أول ذكر | duck curve; net-load curve | — | — | [P]; CAISO usage | owner sign-off pending |

### B10. RMU explorer and field procedures («المعرض»، «الميدان»)

Safety vocabulary: every row needs the owner's sign-off before the two pages are released (D-060, review RMU-I1…I5, m-6).

| # | Arabic choice | English | Acronym / symbol | Rejected alternatives (why) | Justification | Status |
|---|---|---|---|---|---|---|
| T117 | **مفتاح عزل** | disconnector | — | «الفاصل» (vague: also any separating device); «سكينة» (spoken) | [P]; T06 already rejects «مفتاح عزل» for the load-break switch | owner sign-off pending |
| T118 | **المفتاح ثلاثي الأوضاع** (مغلق / مفتوح / مؤرَّض) | three-position switch (closed / open / earthed) | I / O / ⏚ | «مفتاح ثلاثي» alone | [P]; SEC 32-SDMS-01 §5.5 positions | owner sign-off pending |
| T119 | **مفتاح التأريض**؛ «أرّض» (الفعل)؛ «مؤرَّض» | earthing switch; to earth; earthed | — | «مفتاح الأرضي»; «جراوند» | [P]; T18 «التأريض» | owner sign-off pending |
| T120 | **تصريح العمل**؛ «أصدر / ألغى التصريح» | permit to work; issue / cancel the permit | PTW | «إذن العمل» (accepted in speech; one term kept) | [P]; research/07 §3.2 | owner sign-off pending |
| T121 | **الشخص المخوَّل**؛ **المسؤول عن العمل** | authorised person; person in charge of the work | — | «الشخص المفوَّض» (accepted synonym; one term kept); «المشرف» (a job title, not a role in the rules) | [P]; research/07 §3.1–3.2 | owner sign-off pending |
| T122 | **برنامج التبديل** | switching schedule (programme) | — | «برنامج التشغيل» (operation in general); «برنامج المناورة» (heard; owner to say whether Saudi practice prefers it) | [P]; research/07 §3.1 | owner sign-off pending |
| T123 | **كاشف الجهد**؛ «اختبر الكاشف» (على مصدر حيّ معروف) | voltage detector; prove the detector | VDS | «فاحص الجهد»; «تستر» (spoken) | [P]; research/07 §3.6 | owner sign-off pending |
| T124 | **التحقّق من غياب الجهد** | verify absence of voltage (prove dead) | — | «إثبات الموت» (calque of *prove dead*) | [P]; EN 50110-1 rule 3 as publicly summarised | owner sign-off pending |
| T125 | **مؤشّرات وجود الجهد** | voltage presence indicating system | VPIS | «لمبات الجهد» (spoken) | [P]; IEC 62271-213 (S) | owner sign-off pending |
| T126 | **إعادة التوصيل**؛ «أمّن ضد إعادة التوصيل» | reconnection; secure against reconnection | — | «إعادة التشغيل» (ambiguous: restart) | [P]; EN 50110-1 rule 2 | owner sign-off pending |
| T127 | **لافتة «خطر – حيّ»**؛ **بطاقة «لا تشغّل»** | "Danger – live" notice; "Do not operate" tag | — | «يافطة» (spoken) | [P]; research/07 §3.1 | owner sign-off pending |
| T128 | **فحص تطابق الأطوار** | phasing (phase comparison) | — | «مطابقة الفاز» (spoken loan) | [P]; research/07 §3.7; T01 | owner sign-off pending |

### B11. Earthing and earth potential rise (`earth` lab)

Proposed in docs/labs/earth.md §12 (the spec's "§B10" was taken by the RMU explorer). **Pending owner sign-off (O-3)**; the lab uses these terms meanwhile. Owner questions: (a) «جهد اللمس / جهد الخطوة» natural in Saudi practice, or «فرق جهد اللمس»? (b) «الأرض» vs «الأرضي» as the noun in speech.

| # | Arabic choice | English | Acronym / symbol | Rejected alternatives (why) | Justification | Status |
|---|---|---|---|---|---|---|
| T129 | **ارتفاع جهد الأرض** | earth potential rise (GPR in IEEE 80) | EPR | «ارتفاع الجهد الأرضي» (accepted in text); «جهد الأرضي» | [P]; EA-E14 | owner sign-off pending |
| T130 | **الأرض البعيدة** | remote earth | — | «الأرض الصفرية» (implies W-01) | [P]; EA-E14 | owner sign-off pending |
| T131 | **جهد اللمس** | touch voltage | U_T | «فولتية اللمس» | [P] | owner sign-off pending |
| T132 | **جهد الخطوة** | step voltage | U_S | «جهد الخطو» | [P] | owner sign-off pending |
| T133 | **الجهد المنقول** | transferred potential | — | «الجهد المحوَّل» (clashes with transformer) | [P]; SDCS-03 §1.2 "transferred potentials" | owner sign-off pending |
| T134 | **قطب التأريض**؛ **قضيب التأريض** | earth electrode; earth rod | — | «الوتد الأرضي» (spoken); «جراوند رود» | [P]; SDCS-03 "ground rod" | owner sign-off pending |
| T135 | **مقاومة التأريض** (مقاومة القطب إلى الأرض) | earthing (electrode) resistance | R_E | «مقاومة الأرضي» | [P]; T18 «التأريض» | owner sign-off pending |
| T136 | **مقاومية التربة** | soil resistivity | ρ (Ω·m) | «المقاومة النوعية» (accepted synonym); «مقاومة التربة» (that is a resistance, Ω) | [P] | owner sign-off pending |
| T137 | **شبكة التأريض** | earthing grid / mesh | — | «حصيرة التأريض» (used only for SEC's "ground mat", T138) | [P] | owner sign-off pending |
| T138 | **منطقة تساوي الجهد**؛ «حصيرة تأريض» | equipotential zone; ground mat | — | «منطقة متعادلة» (clashes with neutral) | [P]; SDCS-03 Part II §4.4 | owner sign-off pending |
| T139 | **التأريض المؤقت** (وصلات التأريض المؤقتة) | temporary (portable) protective earths | — | «الأرضي المتنقل» | [P]; EA-E18 | owner sign-off pending |
| T140 | **مواد خفض المقاومية** | low resistivity materials | LRM | «مواد محسّنة» (vague) | [P]; SDCS-03 Part III | owner sign-off pending |
| T141 | **حصة التيار الداخل إلى الأرض** | earth-current share (split / reduction factor) | s | «معامل الانقسام» (accepted in «للمتقدمين») | [P] | owner sign-off pending |

### B12. Distribution transformer cutaway («المعرض»، #/gallery/tx)

Proposed with the 3D transformer gallery (D-072). **Pending owner sign-off**; the page uses these terms meanwhile. Owner question: «خزان التمدّد» or the spoken «الكونسرفيتر» / «المحافظ» in Saudi substations?

| # | Arabic choice | English | Acronym / symbol | Rejected alternatives (why) | Justification | Status |
|---|---|---|---|---|---|---|
| T142 | **خزان التمدّد** | conservator (expansion tank) | — | «المحافظ» (calque of *conservator*); «الكونسرفيتر» (spoken loan) | [P]; IEC 60076-1 "conservator" | owner sign-off pending |
| T143 | **المحوّل المُحكَم** (Hermetic) | hermetically sealed transformer | — | «المحوّل المغلق» (vague: every tank is closed) | [P] | owner sign-off pending |
| T144 | **مبيّن مستوى الزيت** | oil-level gauge (indicator) | — | «مؤشّر الزيت» (could be temperature) | [P] | owner sign-off pending |
| T145 | **المجفّف** (سيليكا جل) | dehydrating (silica-gel) breather | — | «منفّس الهواء» (loses the drying) | [P] | owner sign-off pending |
| T146 | **القلب ذو الأعمدة الثلاثة**؛ **العمود**؛ **النير** | three-limb core; limb; yoke | — | «الساق» for limb (heard); «الرجل» | [P]; IEC 60076-1 "core, limb, yoke" | owner sign-off pending |
| T147 | **عوازل الجهد المتوسط / المنخفض** (العازل الخارجي) | MV / LV bushings | — | «البوشنج» (spoken loan); «المخرج» (also a feeder) | [P]; as «العوازل» in §B10 | owner sign-off pending |
| T148 | **زعانف التبريد** (الجدران المموّجة) | cooling fins (corrugated tank walls) | — | «الرادياتير» (radiators are separate panels on larger units) | [P] | owner sign-off pending |
| T149 | **لوحة البيانات** | rating plate | — | «اللوحة الاسمية» (calque of *nameplate*) | [P]; IEC 60076-1 "rating plate" | owner sign-off pending |
| T150 | **طرف تأريض الخزان** | tank earthing terminal | — | «مسمار الأرضي» (spoken) | [P]; T18 «التأريض» | owner sign-off pending |

### B13. MV cable cut-back («المعرض»، #/gallery/cable)

Proposed with the 3D cable gallery (D-079). **Pending owner sign-off**; the page uses these terms meanwhile. Owner question: do Saudi jointers say «الشاشة شبه الموصلة» or the spoken «طبقة الكربون» / «السيمي كوندكتر»?

| # | Arabic choice | English | Acronym / symbol | Rejected alternatives (why) | Justification | Status |
|---|---|---|---|---|---|---|
| T151 | **شبه موصل** (مركّب شبه موصل) | semiconductive (compound) | — | «نصف ناقل» (the semiconductor-device sense); «طبقة الكربون» (spoken; names the filler, not the function) | [P]; IEC 60502-2 "semi-conducting" | owner sign-off pending |
| T152 | **الشاشة شبه الموصلة للموصل** | conductor screen | — | «حجاب الموصل» (vague) | [P]; SCC catalogue p. 118 "conductor screen" | owner sign-off pending |
| T153 | **الشاشة شبه الموصلة للعازل** | insulation screen (non-metallic part) | — | «الشاشة الخارجية» (could be the metallic screen) | [P]; SCC p. 118 | owner sign-off pending |
| T154 | **شريط الفصل** | separation tape (binder) | — | «شريط الربط» (also a cable tie) | [P]; SCC p. 118 "non-hygroscopic separation tape" | owner sign-off pending |
| T155 | **الحشو** | fillers | — | «الحشوة» (singular object) | [P]; as in the cable lab drawing | owner sign-off pending |
| T156 | **التسليح**؛ **الفرشة** | armour; bedding | — | «الدرع» for armour (also heard for the metallic screen, T106) | [P]; SCC p. 118 | owner sign-off pending |
| T157 | **الغلاف الخارجي** | outer sheath | — | «الجاكيت» (spoken loan); «العازل الخارجي» (it is not the insulation) | [P]; as in the cable lab | owner sign-off pending |
| T158 | **التحكّم في الإجهاد**؛ **مخروط الإجهاد** | stress control; stress cone | — | «توزيع الجهد» (vague) | [P]; IEC 60502-4 terminations (not read; general knowledge) | owner sign-off pending |
| T159 | **أشرطة التعريف** | (core) identification tapes | — | «أشرطة الألوان» (vague) | [P]; SCC p. 118 | owner sign-off pending |
| T160 | **مضغوط** (موصل مجدول مضغوط) | compacted (stranded conductor) | — | «مكبوس» (spoken) | [P]; IEC 60228 class 2 | owner sign-off pending |
| T161 | **التفريغ الجزئي** | partial discharge | PD | «التفريغ الجزئي الكهربائي» (redundant) | [P]; IEC 60270 | owner sign-off pending |
| T162 | **مقشور طبقةً بعد طبقة** (القطع المتدرّج) | stepped cut-back | — | «معرّى» (sounds careless) | [P] | owner sign-off pending |

### B14. Package substation («المعرض»، #/gallery/substation)

Proposed with the 3D package-substation gallery (D-080). **Pending owner sign-off**; the page uses these terms meanwhile. Owner questions: is «محطة توزيع مدمجة» what Saudi engineers say for SEC's "package unit" (or «كشك» / «الوحدة المدمجة»)? Is there a field word for the main earth bar?

| # | Arabic choice | English | Acronym / symbol | Rejected alternatives (why) | Justification | Status |
|---|---|---|---|---|---|---|
| T163 | **محطة توزيع مدمجة** («المحطة المدمجة» بعد أول ذكر) | package (pad-mounted, compact) substation | — | «محطة فرعية» (ambiguous, T12); «كشك» (spoken) | [game] `packageSub` «محطة توزيع مدمجة»; the earth lab's «المحطة المدمجة» | owner sign-off pending |
| T164 | **المحطة الموحّدة** | unit substation (SEC 56-SDMS-07C: transformer + LV panel on one skid, without the RMU) | — | «محطة الوحدة» (calque) | [P] | owner sign-off pending |
| T165 | **حجرة** (حجرة الجهد المتوسط، حجرة المحوّل، حجرة الجهد المنخفض) | compartment | — | «قسم» (also a network section); «غرفة» (a room substation) | [P]; IEC 62271-202 "compartment" | owner sign-off pending |
| T166 | **القاعدة الخرسانية** | (concrete) plinth / foundation | — | «البلنث» (spoken loan) | [P] | owner sign-off pending |
| T167 | **خندق الكابلات** | cable trench | — | «مجرى الكابلات» (also a cable tray) | [P] | owner sign-off pending |
| T168 | **فتحات التهوية** | ventilation louvres | — | «الشفاطات» (fans) | [P] | owner sign-off pending |
| T169 | **مجمّع التأريض الرئيسي** | main earth bar (main earthing terminal) | MET | «قضيب التأريض» (that is the earth rod, T134); «بار الأرضي» (spoken) | [P] | owner sign-off pending |
| T170 | **القاطع الرئيسي** (الوارد) | main (incoming) circuit breaker, incomer | — | «المدخل» (vague) | [P]; T05 «قاطع» | owner sign-off pending |
| T171 | **قاطع علبي** | moulded-case circuit breaker | MCCB | «قاطع مقولب» (heard); «إم سي سي بي» | [P]; SEC 56-SDMS-07C "MCCB" | owner sign-off pending |
| T172 | **خزانة التوزيع** (ج. خزائن التوزيع) | LV distribution cabinet (feeder pillar) | D/C | «البلر» (spoken loan of *pillar*) | [game] workshop «خزائن التوزيع»; SEC DPS "Distribution Cabinet" | owner sign-off pending |
| T173 | **القفل الميكانيكي** (ج. الأقفال الميكانيكية) | (mechanical) interlock | — | «الإنترلوك» (spoken loan); «القفل» alone (a padlock) | [P]; used on the RMU pages | owner sign-off pending |

### B15. Transformer protection built up (`tprot` lab) and the "but… so…" method

Proposed with the `tprot` lab (D-083). **Pending owner sign-off**; the lab uses these terms meanwhile. Rows T07–T09, T14, T20, T42–T58 are reused unchanged. Owner questions: is «لكن… / فتضيف…» the right pair for the chain (or «لكن… / فالحلّ…»)? Is «مرحّل ذاتي التغذية» what Saudi engineers say for a CT-powered relay (or «مرحّل يتغذّى من محوّل التيار»)?

| # | Arabic choice | English | Acronym / symbol | Rejected alternatives (why) | Justification | Status |
|---|---|---|---|---|---|---|
| T174 | **لكن… / فتضيف…** (عنوانا صندوقَي السلسلة) | But… / So you add… | — | «المشكلة / الحل» (a list, not a chain) | docs/METHOD-but-so.md; the owner's guide | owner sign-off pending |
| T175 | **حدّ تحمّل المحوّل** | transformer (through-fault) withstand | — | «منحنى الضرر» (calque of *damage curve*; kept only in «للمتقدمين») | [P]; SEC 51-SDMS-04 "short-circuit withstand" | owner sign-off pending |
| T176 | **نقطة الاندفاع** | inrush point (12·In for 0.1 s) | — | «نقطة التدفق» (T20 rejects «التدفق») | [P]; T20 | owner sign-off pending |
| T177 | **مجموعة المفتاح والمصهر** | switch-fuse combination | — | «كومبينيشن» (spoken) | [P]; IEC 62271-105 title | owner sign-off pending |
| T178 | **قاطع فراغ** | vacuum circuit breaker | VCB | «قاطع فاكيوم» (spoken) | [P] | owner sign-off pending |
| T179 | **الحِمل** (لمحوّل التيار) | (CT) burden | R_b, VA | «العبء» (literal; heard in textbooks — accepted synonym) | [P] | owner sign-off pending |
| T180 | **فئة الدقة**؛ **ALF الفعلي** | accuracy class; effective accuracy-limit factor | 5P10; ALF_eff | «معامل حدّ الدقة» spelled out every time (ALF stays Latin, R4) | [P]; IEC 61869-2 | owner sign-off pending |
| T181 | **التشبّع** | (CT) saturation | — | «الإشباع» (accepted synonym) | [P] | owner sign-off pending |
| T182 | **مرحّل ذاتي التغذية**؛ **مرحّل مزدوج التغذية** | self-powered relay; dual-powered relay | — | «مرحّل بلا بطارية» | [P]; SEC 32-SDMS-04 "self-powered", 32-SDMS-13 "dual powered" | owner sign-off pending |
| T183 | **محوّل تيار حلقي** | core-balance CT | CBCT | «محوّل تيار التوازن» | [P] | owner sign-off pending |
| T184 | **التوصيل المتبقي** | residual connection | 3I₀ | «الجمع المتبقي» | [P] | owner sign-off pending |

### B16. Interlocking (`ilock` lab)

Proposed with the `ilock` lab (D-094). **Pending owner sign-off**; the lab uses these terms meanwhile. T173 «القفل الميكانيكي» is reused for a mechanical interlock. «مفتاح» means both a switch and a key in Arabic, so a key is always «مفتاح معدني», «المفتاح L/S» or «المفاتيح المحتجزة». Owner questions: is «التعشيق» the word Saudi engineers use for interlocking in general (the game already uses it), or «الإنترلوك» / «القفل البيني»? Is «الفصل البيني» right for intertripping (or «الفصل عن بُعد» / «الفصل المنقول»)? «الحجب العكسي» for reverse blocking?

| # | Arabic choice | English | Acronym / symbol | Rejected alternatives (why) | Justification | Status |
|---|---|---|---|---|---|---|
| T185 | **التعشيق** (عامّ) | interlocking (general) | — | «الإنترلوك» (spoken loan); «الإقفال المتبادل» (long); «القفل البيني» (rare) | [game] `blk_interlock`, `blk_permitBlock`, codex «التعشيق يمنع…» | owner sign-off pending |
| T186 | **التعشيق بالمفاتيح المحتجزة**؛ **المفتاح المعدني** | trapped-key interlock; (metal) key | — | «قفل المفتاح» (ambiguous: switch lock) | [P]; avoids «مفتاح» = switch | owner sign-off pending |
| T187 | **تبادل المفاتيح** (قفل/صندوق تبادل) | key exchange (unit/box) | — | «تحويل المفاتيح» | [P] | owner sign-off pending |
| T188 | **التعشيق الكهربائي**؛ **ملامس مساعد** | electrical interlock; auxiliary contact | 52a/52b | «تعشيق برمجي» (only part of it) | [P] | owner sign-off pending |
| T189 | **تصميم يفشل إلى المنع** | fail-safe design (of an interlock) | — | «آمن عند الفشل» (calque, accepted synonym) | [P]; IEC 62271-200 §5.11 (lack of auxiliary supply) | owner sign-off pending |
| T190 | **الحجب العكسي**؛ **إشارة الحجب** | reverse blocking (reverse interlocking); blocking signal | — | «الإعاقة» | [P] | owner sign-off pending |
| T191 | **مراقبة قناة الحجب** | blocking-channel supervision | — | «فحص الخط» | [P] | owner sign-off pending |
| T192 | **الفصل البيني** | intertripping (transfer trip) | — | «الفصل المنقول» (calque of *transfer trip*) | [P] | owner sign-off pending |
| T193 | **حجب إعادة الإغلاق** | auto-reclose blocking | — | «إلغاء الإعادة» | [P] | owner sign-off pending |
| T194 | **فحص التزامن** | synchronism check | 25 | «التزامن» alone (that is synchronising) | [P]; IEEE C37.2 device 25 | owner sign-off pending |
| T195 | **الإشراف على الإغلاق على قضبان ميتة** | dead-bus close supervision | — | «إغلاق القضبان الميتة» (says the act, not the check) | [P] | owner sign-off pending |
| T196 | **حجرة محكومة بالتعشيق** / **حجرة محكومة بالإجراء** | interlock-controlled / procedure-based accessible compartment | — | — | [P]; IEC 62271-200 3.107 | owner sign-off pending |

### B17. Fault-current path and exploded views (D-102)

Proposed with the sc lab's fault-current path and the exploded views of the transformer and RMU galleries (D-102). **Pending owner sign-off**; the app uses these terms meanwhile and defines each in the glossary («المسرد», src/ui/glossary.ts). Earlier rows are reused: T142 «خزان التمدّد», T146 «القلب ذو الأعمدة الثلاثة», T147 «العوازل», T118 «المفتاح ثلاثي الأوضاع», T119 «مفتاح التأريض», T106 «الشاشة المعدنية» (the cable screen).

| # | Arabic choice | English | Acronym / symbol | Rejected alternatives (why) | Justification | Status |
|---|---|---|---|---|---|---|
| T197 | **مسار تيار العطل** | fault-current path | — | «دائرة العطل» (also the faulted circuit itself) | [P]; IEC 60909-0 | owner sign-off pending |
| T198 | **طريق العودة** | return path | — | «مسار الرجوع» (accepted synonym; one term kept) | [P] | owner sign-off pending |
| T199 | **نقطة النجمة** (نقطة التعادل) | star point (neutral point) | n, N | «النيوترال» (spoken loan) | [P]; IEC 60076-1 | owner sign-off pending |
| T200 | **ملفّ الدلتا** | delta winding | D, d | «المثلث» (the symbol, not the winding) | [P]; IEC 60076-1 | owner sign-off pending |
| T201 | **المنظر المفكوك** | exploded view | — | «المنظر المنفجر» (calque of *exploded*) | [P] | owner sign-off pending |
| T202 | **خزان المحوّل** | transformer tank | — | «جسم المحوّل» (vague) | [P]; IEC 60076-1 | owner sign-off pending |
| T203 | **الملفّ** (ملفّ الجهد المنخفض / المتوسط) | winding (LV / MV) | — | «الكويل» (spoken loan) | [P]; IEC 60076-1 | owner sign-off pending |
| T204 | **مبدّل الجهد بلا حمل** | off-circuit (de-energised) tap changer; also called off-load | DETC | «مغيّر التفريعات» (literal) | [P]; IEC 60214-1 (review D-102 r1 m-4) | owner sign-off pending |
| T205 | **قضيب التوزيع** (الباسبار) | busbar | — | «العمود» (also a core limb) | [P]; as in §B10 | owner sign-off pending |
| T206 | **مصهر الجهد المتوسط**؛ **مفتاح بمصهر** | MV fuse; fuse-switch combination | — | «الفيوز» (spoken loan) | [P]; IEC 62271-105 | owner sign-off pending |
| T207 | **قاطع التفريغ** | vacuum interrupter | VI | «قنينة الفاكيوم» (spoken) | [P] | owner sign-off pending |
| T208 | **حجرة الكابلات** | cable compartment | — | «صندوق الكابل» (also a joint box) | [P]; IEC 62271-200 | owner sign-off pending |
| T209 | **آلية التشغيل** | operating mechanism | — | «الميكانيزم» (spoken loan) | [P] | owner sign-off pending |
| T210 | **الغلاف الخارجي** | enclosure | — | «الكابينة» (also a kiosk) | [P]; IEC 62271-200 | owner sign-off pending |

## C. Game strings that break these rules (for the platform round, D-034)

Found on this branch (`src/i18n/ar.ts`, `src/ui/Pages.tsx`). These are string changes only; no physics.

| Where | Now | Change to | Rule |
|---|---|---|---|
| `brandTag`, `subtitle`, `gsSub`, `grBrief`, `grCase_bus` (7 uses) | «13.8 ك.ف» | «13.8 kV» | R2 |
| `packageSub`, `grBrief` | «ك.ف.أ», «م.ف.أ» | «kVA», «MVA» | R2 |
| `log_ratingExceeded` and 2 more | «ك.أ» | «kA» | R2 |
| grading strings (`grPickup`, `grLoadOf`, `grChk_*`, `grLegend`, `grNote`) | «(أ)», « أ», «ث», «م.ث» | «A», «s», «ms» | R2 |
| `cableInfo`-type strings, `ins_currentsV` (9 uses) | «أمبير» | «A» | R2 |
| `grPickup`, `grLoadOf`, `grChk_load` | «تيار الالتقاط» / «الالتقاط» | «تيار الضبط» / «الضبط» | T45 |
| `Pages.tsx:118` | «محطة تحويل (١٣٢/١٣٫٨ ك.ف)» and «١٣٫٨ ك.ف» in the definition | «(132/13.8 kV)» | R1, R2 |
| `Pages.tsx:132` | «مرحّل زمن عكسي محدد أدنى» | «مرحّل IDMT» + definition «مرحّل زيادة تيار يقل زمن تشغيله كلما زاد التيار (منحنيات IEC 60255-151)» | T43 |
| `Pages.tsx:124` | «مقاومة تأريض نقطة التعادل» | «مقاومة تأريض التعادل (NER)» | T17 |
| `Pages.tsx:129` | «٣ دقائق»، «٥ دقائق» | keep Arabic-Indic only if the digits setting is Arabic *and* they are prose counts; "3 minutes" is a quantity → «3 دقائق» | R1 |
| `i18n.ts:38` | `t()` converts every template digit | convert only `{ordinal}` slots; quantities always Western | R1 |

## D. Open questions for the owner (term table only)

1. **Neutral**: «التعادل» (game today) or «النيوترال» (FahadApp, Saudi, R2S-14)? The draft keeps «التعادل».
2. **Relay**: «مرحّل» in writing with «ريليه» only as "also heard" — is that how you would write a Saudi field report?
3. **Busbar**: «قضيب التوزيع» or «قضبان التوزيع» (plural, common in Arabic textbooks)?
4. **Setting current**: switch the game from «تيار الالتقاط» to «تيار الضبط» (T45)? It is a visible change for existing players.
5. **Through-fault**: «تيار العطل المارّ» — natural to you, or is there a field word?
6. Should the hallway test of research/28 §6 (5 Saudi students or engineers) include rows T16, T42, T45, T54?
7. Power terms (T60–T71): «المفاقيد» or «الفواقد» for losses; «القدرة غير الفعّالة» or «القدرة الردّية» for reactive power?
8. Reverse flow vs backfeed: the pv lab uses «السريان العكسي للقدرة» (T110) for PV export back through the transformer and keeps «التغذية العكسية» (T88) for backfeed through the NOP. Agree, or should T88 be renamed?
