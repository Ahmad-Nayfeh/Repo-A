import type { Text, QuizItem } from '../kit/teach';
import type { ButSoStep } from '../kit/ButSoChain';

/**
 * Earthing lab text (docs/labs/earth.md; proposed terms docs/terms.md §B11, owner sign-off pending). Western digits,
 * Latin units; «بالـ» + no-break space + unit. Potentials only: no text here calls a voltage safe, tolerable or
 * dangerous for a person, and no body current or probability appears (spec §0, O-1). «التعادل» and «الأرض» are never
 * synonyms (W-16). Safety wording is generic: it never replaces the employer's rules.
 */
const T = (ar: string, en: string): Text => ({ ar, en });
const NB = ' ';
const in_ = (u: string) => `بالـ${NB}${u}`;

export const S = {
  title: T('التأريض وارتفاع جهد الأرض', 'Earthing and earth potential rise'),
  scrL: T('الشاشة', 'Screen'),
  scr: [T('لماذا نؤرّض؟ وارتفاع جهد الأرض', 'Why earth, and EPR'), T('الأرض حول القطب: اللمس والخطوة', 'The ground around the electrode: touch and step'),
    T('الأقطاب والتربة', 'Electrodes and soil'), T('الجهد المنقول والسلامة', 'Transferred potential and safety')],
  predict: T('توقّع أولًا: أجب عن الأسئلة التالية بما تعرفه، ثم تنفتح أدوات التجربة لتتحقق بنفسك.', 'Predict first: answer the questions below from what you know, then the controls open so you can check yourself.'),
  locked: T('أدوات التجربة والقراءات تظهر بعد أن تجيب عن كل سؤال أعلاه، صحيحًا كان الجواب أو خاطئًا.', 'The controls and readouts appear once you have answered every question above, right or wrong.'),
  needS1: T('هذه الشاشة تستعمل تيار العطل ومقاومة القطب من الشاشة 1؛ تظهر قراءاتها بعد أن تجيب عن أسئلة الشاشة 1.', 'This screen uses the fault current and electrode resistance of screen 1; its readouts appear once you have answered the questions of screen 1.'),
  banner: T('لم يُحدِّد مالك المشروع معيار أمان بعد؛ لذلك لا يحكم هذا المختبر على أي جهد بأنه آمن أو خطر. المختبر يحسب الجهود فقط.',
    'The project owner has not chosen a safety criterion yet, so this lab does not judge any voltage as safe or dangerous. The lab computes voltages only.'),
  later: T('يظهر هذا الجزء بعد أن تجيب عن أسئلة الشاشة {n} في «جرّب».', 'This part appears once you have answered the questions of screen {n} in «Try».'),
  newQ: T('سؤال جديد', 'New question'),
  remote: T('الأرض البعيدة: تربة بعيدة عن القطب إلى حدّ لا يصلها ارتفاع جهده؛ نقيس الجهود بالنسبة إليها.', 'Remote earth: soil far enough from the electrode that its rise does not reach it; potentials are measured against it.'),

  // ── screen 1 ──────────────────────────────────────────────────────────────────────────────────────────────────
  net: T('شبكتك: محطة التحويل 13.8 kV ونقطة تعادل محوّلها مؤرَّضة عبر مقاومة تأريض التعادل (NER)، وكابل 3×300 Al، ومحطة توزيع مدمجة على بعد 2 km لها قطب تأريض في التربة.',
    'Your network: the 13.8 kV grid station with its transformer neutral earthed through a neutral earthing resistor (NER), a 3×300 Al cable, and a package substation 2 km out with an earth electrode in the soil.'),
  intro1: T('عطل أرضي أحادي الطور (SLG) عند المحطة المدمجة: طور يلمس الغلاف المؤرَّض. أجب أولًا، ثم جرّب نوع التأريض ومكان العطل ومقاومة القطب.', 'A single-line-to-earth (SLG) fault at the package substation: a phase touches the earthed enclosure. Answer first, then try the earthing, the fault place and the electrode resistance.'),
  c1: T('عطل أرضي أحادي الطور عند المحطة المدمجة على بعد 2 km. قضيب التأريض في المحطة، مقيسًا بالنسبة للأرض البعيدة، أثناء العطل:', 'An SLG fault at the package substation 2 km out. The substation\'s earth bar, measured against remote earth, during the fault:'),
  c1o: [T('يرتفع جهده بضعة kV', 'rises by some kilovolts'), T('يبقى عند 0 V، فالأرض جهدها صفر دائمًا', 'stays at 0 V; earth is always at zero'), T('يرتفع إلى 13.8 kV كاملة', 'rises to the full 13.8 kV')],
  c1w: {
    b: T('الأرض موصل له مقاومة. حين يدخل تيار العطل إلى القطب يقع عليه فرق جهد، فيرتفع القطب وكل ما يتصل به بالنسبة للأرض البعيدة.', 'Earth is a conductor with resistance. When the fault current enters the electrode there is a voltage across it, so the electrode and all bonded to it rise against remote earth.'),
    c: T('13.8 kV جهد بين خطين. جهد الطور 7967 V يتوزّع على حلقة العطل كلها: NER والكابل وقطب المحطة نفسه؛ فلا يبلغ القطب إلا جزءًا منه.', '13.8 kV is line-to-line. The 7967 V phase voltage is shared by the whole fault loop: the NER, the cable and the substation electrode itself, so the electrode gets only part of it.'),
  },
  c1s: T('تيار العطل يعود عبر التربة إلى محطة التحويل، فيقع على مقاومة القطب R_E فرق جهد: EPR = I_E × R_E. القطب وكل ما يتصل به يرتفع بضعة kV بالنسبة للأرض البعيدة طوال العطل.', 'The fault current returns through the soil to the grid station, so there is a voltage across the electrode resistance R_E: EPR = I_E × R_E. The electrode and everything bonded to it rises by some kilovolts against remote earth for the length of the fault.'),
  c2: T(`تيار العطل الأرضي 3I₀ = 557 A (العطل على بعد 2 km، وقطب المحطة جزء من حلقة العطل) يدخل كله إلى قطب المحطة، ومقاومة القطب R_E = 5 Ω. احسب ارتفاع جهد الأرض EPR ${in_('V')}.`, 'An earth-fault current 3I₀ = 557 A (fault 2 km out, the substation electrode part of the fault loop) all enters the substation electrode, whose resistance is R_E = 5 Ω. Compute the earth potential rise EPR, in V.'),
  w02: T('استعملت I₀ (ثلث التيار). تيار العطل الذي يدخل الأرض هو 3I₀ كاملًا.', 'You used I₀ (a third of the current). The fault current entering the earth is the whole 3I₀.'),
  w03: T('1000 A هي قيمة NER لعطل مباشر عند قضبان المحطة؛ الكابل وقطب المحطة في الحلقة يخفضان التيار هنا إلى 557 A.', '1000 A is the NER rating for a bolted fault at the busbar; the cable and the substation electrode in the loop bring the current here down to 557 A.'),
  w04: T('استعملت تيار العطل الثلاثي الأطوار؛ العطل الأرضي يحدّه NER إلى أقل من 1000 A.', 'You used the three-phase fault current; the NER limits the earth fault to under 1000 A.'),
  c2s: T('EPR = I_E × R_E = 557 × 5 = 2785 V، أي 35 % من جهد الطور 7967 V. (القراءة في التجربة تستعمل 556.9 A فتعرض 2784 V.)', 'EPR = I_E × R_E = 557 × 5 = 2785 V, 35 % of the 7967 V phase voltage. (The readout uses 556.9 A and shows 2784 V.)'),
  c3: T('العطل نفسه، لكن نقطة التعادل في محطة التحويل مؤرَّضة تأريضًا مباشرًا بدل NER. ارتفاع جهد الأرض في المحطة المدمجة…', 'The same fault, but the grid station neutral is solidly earthed instead of through the NER. The EPR at this substation…'),
  c3o: [T('أعلى، نحو الضعف', 'higher, about twice'), T('لا يتغيّر، فالقطب نفسه', 'unchanged; it is the same electrode'), T('أقل، فالتأريض المباشر أفضل', 'lower; solid earthing is better')],
  c3w: {
    b: T('القطب نفسه، لكن تيار العطل يتغيّر: بلا NER لا شيء يحدّه إلا الكابل والمصدر.', 'The electrode is the same, but the fault current changes: without the NER only the cable and the source limit it.'),
    c: T('التأريض المباشر يرفع تيار العطل الأرضي، و EPR يتناسب معه طرديًا.', 'Solid earthing raises the earth-fault current, and EPR is proportional to it.'),
  },
  c3s: T('بلا NER يبقى في الحلقة الكابل وقطب المحطة فقط، فيصير التيار 1226 A بدل 557 A، و EPR = 1226 × 5 = 6130 V، أي نحو 2.2 ضعف و 77 % من جهد الطور (ناتج النموذج). لا يبلغ جهد الطور أبدًا، لأن R_E نفسها جزء من الحلقة.', 'Without the NER only the cable and the substation electrode stay in the loop, so the current is 1226 A instead of 557 A, and EPR = 1226 × 5 = 6130 V, about 2.2 times as much and 77 % of the phase voltage (model result). It never reaches the phase voltage, because R_E itself is part of the loop.'),
  earthL: T('تأريض نقطة التعادل في محطة التحويل', 'Grid-station neutral earthing'),
  ner: T('عبر NER (1000 A)', 'through the NER (1000 A)'), solid: T('مباشر', 'solid'),
  kmL: T('مكان العطل من محطة التحويل', 'Fault distance from the grid station'),
  reL: T('مقاومة قطب المحطة R_E', 'Substation electrode resistance R_E'),
  reNote: T('حدّ مقاومة موصى به (تصميم): R_E ≤ 5 Ω لمحطة التوزيع، و R_E ≤ 10 Ω للوحة الجهد المنخفض. حدّ مقاومة، لا حكم على السلامة.', 'Recommended resistance limit (design): R_E ≤ 5 Ω for a distribution substation, R_E ≤ 10 Ω for an LV panel. A resistance limit, not a safety verdict.'),
  shareL: T('حصة التيار الداخل إلى قطب المحطة', 'Share of the current into the substation electrode'),
  shareNote: T('الباقي يعود عبر شاشات الكابل (يُعدّ في النموذج بلا ممانعة). 100 % حدّ أعلى؛ الحصة الحقيقية غير منشورة.', 'The rest returns through the cable screens (taken as impedance-free in the model). 100 % is an upper bound; the real share is not published.'),
  loopNote: T('نموذج: قطب المحطة جزء من حلقة العطل، فيُضاف s·R_E إلى ممانعة العطل (3·s·R_E في الحلقة الصفرية): 3I₀ = 3E/|Z1 + Z2 + Z0 + 3sR_E|. لذلك يبقى EPR دون جهد الطور دائمًا.', 'Model: the substation electrode is part of the fault loop, so s·R_E is added as a fault impedance (3·s·R_E in the zero-sequence loop): 3I₀ = 3E/|Z1 + Z2 + Z0 + 3sR_E|. So EPR always stays below the phase voltage.'),
  i3L: T('تيار العطل الأرضي 3I₀', 'Earth-fault current 3I₀'),
  ieL: T('التيار الداخل إلى القطب I_E', 'Current into the electrode I_E'),
  eprL: T('ارتفاع جهد الأرض EPR (ناتج النموذج)', 'Earth potential rise EPR (model result)'),
  pctL: T('بالنسبة لجهد الطور 7967 V', 'as a share of the 7967 V phase voltage'),
  tL: T('زمن فصل عنصر العطل الأرضي + القاطع', 'Earth-element time + breaker'),
  eprShare: T('بحصة {s} % من 3I₀', 'with {s} % of 3I₀'),
  pathT: T('مسار تيار العطل', 'Fault-current path'),
  pathDesc: T('الطور ← العطل ← قطب المحطة ← التربة ← قطب محطة التحويل ← NER ← نقطة التعادل.', 'phase → fault → substation electrode → soil → grid-station electrode → NER → star point.'),
  pathSplit: T('جزء يعود عبر شاشات الكابل ولا يدخل التربة عند المحطة.', 'part returns through the cable screens and never enters the soil at the substation.'),
  tagGS: T('محطة التحويل', 'grid station'), tagSS: T('المحطة المدمجة', 'package substation'), tagRemote: T('الأرض البعيدة', 'remote earth'), tagSoil: T('التربة', 'soil'), tagScreen: T('الشاشة', 'screen'),
  whatT: T('ما الذي يحدّد التأريض؟', 'What decides the earthing?'),
  what1: T('SEC: نقطة تعادل الجهد المتوسط في محطات التحويل مؤرَّضة «تأريضًا مباشرًا أو عبر مقاومة منخفضة»، ونقطة تعادل الجهد المنخفض في المحوّل DYn11 مؤرَّضة وموصولة بتأريض الجهد المتوسط.', 'SEC: the MV neutral at HV/MV substations is grounded "solidly or thru low resistance", and the LV neutral of the DYn11 transformer is solidly grounded and "connected with MV grounding".'),
  what2: T('كود التوزيع: يجوز التأريض المباشر أو عبر ممانعة، ويُعطى كل مستخدم قيم تيار العطل الأرضي وطريقة التأريض.', 'Distribution Code: the system may be directly earthed or earthed through an impedance, and each user is given the earth-fault currents and the earthing method.'),
  what3: T('قيمة NER في مواصفة SEC المنشورة متروكة فارغة؛ قيمة اللعبة 1000 A افتراض، وفي جدول آخر ورد «Solidly» لمحطة متنقلة.', 'The NER value in SEC\'s public specification is left blank; the game\'s 1000 A is an assumption, and another schedule reads "Solidly" for a mobile substation.'),

  // ── screen 2 ──────────────────────────────────────────────────────────────────────────────────────────────────
  intro2: T('نموذج تعليمي: نصف كرة في تربة متجانسة؛ القطب الحقيقي قضبان وموصلات. مقاومة القطب والتيار من الشاشة 1.', 'Teaching model: a hemisphere in uniform soil; a real electrode is rods and conductors. The electrode resistance and the current come from screen 1.'),
  c4: T('تمشي مبتعدًا عن قطب التأريض أثناء العطل. جهد سطح الأرض…', 'You walk away from the earth electrode during the fault. The ground-surface voltage…'),
  c4o: [T('يهبط سريعًا قرب القطب ثم ببطء', 'falls fast near it, then slowly'), T('يهبط بانتظام مع المسافة', 'falls evenly with distance'), T('يبقى عند EPR حتى «حدّ» ثم يصير صفرًا', 'stays at EPR up to a "boundary", then drops to zero')],
  c4w: {
    b: T('التيار ينتشر في تربة تتسع مساحتها مع البعد، فكثافته تقلّ سريعًا؛ الهبوط ليس خطًّا مستقيمًا.', 'The current spreads into ever more soil as it goes out, so its density falls quickly; the fall is not a straight line.'),
    c: T('لا يوجد حدّ حادّ: الجهد يتغيّر باستمرار مع المسافة.', 'There is no sharp boundary: the voltage changes continuously with distance.'),
  },
  c4s: T('في نموذج نصف الكرة يتناسب الجهد مع 1/r: معظم الهبوط في الأمتار الأولى، ثم يقترب ببطء من الصفر عند الأرض البعيدة.', 'In the hemisphere model the voltage goes as 1/r: most of the fall is in the first metres, then it creeps towards zero at remote earth.'),
  c5: T(`تربة ρ = 100 Ω·m، والتيار الداخل I_E = 557 A، وقطب نصف كرة نصف قطره r₀ = 3.18 m. احسب جهد سطح الأرض على بعد r = 10 m من مركز القطب ${in_('V')}.`, 'Soil ρ = 100 Ω·m, current in I_E = 557 A, a hemisphere electrode of radius r₀ = 3.18 m. Compute the ground-surface voltage at r = 10 m from the electrode\'s centre, in V.'),
  w07: T('قست المسافة من حافة القطب؛ المسافة في V(r) من مركزه.', 'You measured from the electrode\'s edge; the distance in V(r) is from its centre.'),
  w08: T('استعملت صيغة الفضاء الكامل ρI/(4πr)؛ القطب على السطح فيسري التيار في نصف الفضاء: ρI/(2πr).', 'You used the full-space formula ρI/(4πr); the electrode is at the surface, so the current flows in half the space: ρI/(2πr).'),
  c5s: T('V(r) = ρ·I_E/(2πr) = 100 × 557 / (2π × 10) = 886.5 V تقريبًا (ناتج النموذج).', 'V(r) = ρ·I_E/(2πr) = 100 × 557 / (2π × 10) = 886.5 V approximately (model result).'),
  c6: T('الشخص أ يلمس غلاف المحطة وقدماه على بعد 1 m من حافة القطب. الشخص ب يمشي على بعد 10 m (خطوة 1 m). على أيّهما فرق جهد أكبر بين نقطتي التماس؟', 'Person A touches the substation enclosure with the feet 1 m beyond the electrode\'s edge. Person B walks 10 m away (a 1 m step). Who has the larger voltage between the two contact points?'),
  c6o: [T('الشخص أ (جهد اللمس)', 'person A (touch voltage)'), T('الشخص ب (جهد الخطوة)', 'person B (step voltage)'), T('متساويان', 'equal')],
  c6w: {
    b: T('بعيدًا عن القطب يكون الجهد منخفضًا ويتغيّر ببطء، فالفرق بين القدمين صغير.', 'Far from the electrode the voltage is low and changes slowly, so the difference between the feet is small.'),
    c: T('اللمس يأخذ الفرق بين EPR كاملًا وجهد القدمين قرب القطب؛ الخطوة البعيدة فرق صغير.', 'Touch takes the difference between the full EPR and the feet near the electrode; a far step is a small difference.'),
  },
  c6s: T('للشخص أ: U_T = EPR − V(r₀ + 1) = 666 V تقريبًا. للشخص ب: U_S = V(10) − V(11) = 81 V تقريبًا (ناتج النموذج، نصف كرة، I_E = 557 A). المختبر يحسب الجهود فقط.', 'Person A: U_T = EPR − V(r₀ + 1) = 666 V approximately. Person B: U_S = V(10) − V(11) = 81 V approximately (model result, hemisphere, I_E = 557 A). The lab computes voltages only.'),
  rhoL: T('مقاومية التربة ρ', 'Soil resistivity ρ'),
  personL: T('الشخص', 'The person'),
  touchP: T('يلمس الغلاف', 'touches the enclosure'), walkP: T('يمشي', 'walks'),
  rL: T('بُعد القدم الأقرب من مركز القطب', 'Distance of the nearer foot from the centre'),
  plot2: T('جهد سطح الأرض حول القطب', 'Ground-surface voltage around the electrode'),
  xM: T('(m) البعد عن مركز القطب', 'Distance from the electrode centre (m)'),
  yKV: T('(kV) الجهد بالنسبة للأرض البعيدة', 'Voltage against remote earth (kV)'),
  sV: T('جهد السطح V(r)', 'surface voltage V(r)'),
  sFeet: T('القدمان', 'the feet'),
  r0L: T('نصف قطر القطب المكافئ r₀', 'Equivalent electrode radius r₀'),
  feetL: T('الجهد عند القدمين', 'Voltage at the feet'),
  touchL: T('جهد اللمس U_T (ناتج النموذج)', 'Touch voltage U_T (model result)'),
  stepL: T('جهد الخطوة U_S (ناتج النموذج)', 'Step voltage U_S (model result)'),
  big: T('القطب المكافئ أكبر من مدى الرسم (50 m) بهذه القيم.', 'The equivalent electrode is larger than the plot range (50 m) for these values.'),
  stdT: T('كيف تحكم المعايير؟', 'How do the standards judge?'),
  noLine: T('لا خطّ حدّ على هذا الرسم: المختبر لا يحكم على الجهود.', 'No limit line on this plot: the lab does not judge voltages.'),

  // ── screen 3 ──────────────────────────────────────────────────────────────────────────────────────────────────
  intro3: T('قضيب SEC: فولاذ مكسوّ بالنحاس قطره 16 mm وطوله 2.4 m، ولا يقلّ التباعد بين القضبان عن 4 m.', 'The SEC rod: copper-weld steel, 16 mm in diameter and 2.4 m long; rods at least 4 m apart.'),
  c7: T('يُستبدل قضيب طوله 2.4 m بقضيب طوله 4.8 m في التربة نفسها. المقاومة…', 'A 2.4 m rod is replaced by a 4.8 m rod in the same soil. The resistance…'),
  c7o: [T('تقلّ، لكن إلى أكثر من النصف', 'falls, but to more than half'), T('تنخفض إلى النصف تمامًا', 'halves exactly'), T('لا تتغيّر', 'does not change')],
  c7w: {
    b: T('الطول يظهر مرتين في الصيغة: في المقام وداخل اللوغاريتم، فلا تتناسب المقاومة عكسيًا مع الطول تمامًا.', 'The length appears twice in the formula: in the denominator and inside the logarithm, so the resistance is not exactly inverse to the length.'),
    c: T('القضيب الأطول يلامس تربة أكثر، فتقلّ مقاومته.', 'A longer rod touches more soil, so its resistance falls.'),
  },
  c7s: T('تقلّ المقاومة لكن لا إلى النصف: الطول يظهر في المقام وداخل اللوغاريتم ln(4L/a)، فمضاعفته تخفض المقاومة إلى نحو 56 % منها لا إلى 50 %.', 'The resistance falls, but not to half: the length appears in the denominator and inside the logarithm ln(4L/a), so doubling it brings the resistance to about 56 %, not 50 %.'),
  c8: T(`صيغة Dwight لقضيب واحد: R = ρ/(2πL)·(ln(4L/a) − 1). التربة ρ = 100 Ω·m، والطول L = 2.4 m، ونصف القطر a = 8 mm. احسب R ${in_('Ω')}.`, 'Dwight\'s formula for one rod: R = ρ/(2πL)·(ln(4L/a) − 1). Soil ρ = 100 Ω·m, length L = 2.4 m, radius a = 8 mm. Compute R, in Ω.'),
  w12: T('استعملت القطر 16 mm بدل نصف القطر 8 mm في ln(4L/a).', 'You used the 16 mm diameter instead of the 8 mm radius in ln(4L/a).'),
  c8s: T('R = 100/(2π × 2.4) × (ln(4 × 2.4/0.008) − 1) = 6.631 × (7.090 − 1) = 40.39 Ω تقريبًا. جدول SEC يعطي 35.38 Ω لهذا القضيب؛ الطريقة وراء الجدول غير مذكورة.', 'R = 100/(2π × 2.4) × (ln(4 × 2.4/0.008) − 1) = 6.631 × (7.090 − 1) = 40.39 Ω approximately. SEC\'s table gives 35.38 Ω for this rod; the method behind the table is not stated.'),
  c9: T('أربعة قضبان من هذا النوع، بينها 4 m، موصولة معًا. مقاومتها الكلية مقارنةً بربع مقاومة قضيب واحد:', 'Four such rods, 4 m apart, joined together. Their total resistance compared with a quarter of one rod:'),
  c9o: [T('أكبر من الربع', 'more than a quarter'), T('الربع تمامًا', 'exactly a quarter'), T('أقل من الربع', 'less than a quarter')],
  c9w: {
    b: T('القضبان المتقاربة تتزاحم في التربة نفسها: تيار كل قضيب يرفع جهد ما حول الآخر، فلا تتوازى كمقاومات مستقلة.', 'Nearby rods crowd the same soil: each rod\'s current raises the potential around the others, so they do not act as independent parallel resistors.'),
    c: T('التوازي المثالي يعطي الربع؛ التزاحم يجعل النتيجة أسوأ منه لا أفضل.', 'Ideal parallel gives a quarter; crowding makes it worse, not better.'),
  },
  c9s: T('جدول SEC عند 100 Ω·m: 4 قضبان 12.03 Ω، وربع القضيب الواحد 35.38/4 = 8.85 Ω؛ النسبة 1.36.', 'SEC\'s table at 100 Ω·m: 4 rods 12.03 Ω, and a quarter of one rod 35.38/4 = 8.85 Ω; the ratio is 1.36.'),
  c10: T('جفّت الرمال حول القضيب فارتفعت مقاوميتها من 100 إلى 1000 Ω·m. مقاومة القضيب…', 'The sand around the rod dries out from 100 to 1000 Ω·m. The rod\'s resistance…'),
  c10o: [T('ترتفع نحو عشرة أضعاف', 'rises about ten times'), T('تتغيّر قليلًا، فالقضيب هو الذي يعمل', 'changes little; the rod does the work'), T('تقلّ', 'falls')],
  c10w: {
    b: T('القضيب معدن مقاومته مهملة؛ المقاومة كلها في التربة حوله.', 'The rod is metal with negligible resistance; the whole resistance is in the soil around it.'),
    c: T('التربة الجافة أسوأ توصيلًا، فالمقاومة ترتفع لا تقلّ.', 'Dry soil conducts worse, so the resistance rises, it does not fall.'),
  },
  c10s: T('المقاومة تتناسب طرديًا مع ρ: في جدول SEC 35.38 Ω عند 100 Ω·m و 354 Ω عند 1000 Ω·m.', 'The resistance is proportional to ρ: SEC\'s table has 35.38 Ω at 100 Ω·m and 354 Ω at 1000 Ω·m.'),
  soilL: T('التربة', 'Soil'),
  soilDry: T('رمل جاف 1000 Ω·m', 'dry sand 1000 Ω·m'), soilDamp: T('رمل رطب 100 Ω·m', 'damp sand 100 Ω·m'), soilWet: T('أرض رطبة مالحة 10 Ω·m', 'wet saline ground 10 Ω·m'),
  soilTab: T('قيم جدول SEC', 'SEC table values'),
  lenL: T('طول القضيب L', 'Rod length L'),
  nL: T('عدد القضبان (بينها 4 m)', 'Number of rods (4 m apart)'),
  dwL: T('تقدير Dwight لقضيب واحد (ناتج النموذج)', 'Dwight estimate, one rod (model result)'),
  secL: T('قيمة جدول SEC', 'SEC table value'),
  secNone: T('غير موجودة في الجدول المنقول هنا', 'not in the table typed here'),
  rnL: T('R/n لو لم تتزاحم القضبان', 'R/n if the rods did not crowd'),
  ratioL: T('النسبة SEC / (R/n)', 'Ratio SEC / (R/n)'),
  plot3: T('مقاومة القضبان مقابل عددها', 'Rod resistance against number of rods'),
  xN: T('عدد القضبان', 'Number of rods'),
  yOhm: T('(Ω) المقاومة', 'Resistance (Ω)'),
  sSec: T('جدول SEC', 'SEC table'), sRn: T('R/n (لو لم تتزاحم)', 'R/n (no crowding)'),
  sLim5: T('حدّ مقاومة موصى به (تصميم) 5 Ω', 'recommended resistance limit (design) 5 Ω'),
  sLim10: T('حدّ مقاومة موصى به (تصميم) 10 Ω', 'recommended resistance limit (design) 10 Ω'),
  secOnly: T('قيم SEC لعدّة قضبان منقولة هنا عند 100 Ω·m وطول 2.4 m فقط.', 'SEC values for several rods are typed here only for 100 Ω·m and 2.4 m.'),
  rodCardT: T('ما تقوله SEC عن القضبان', 'What SEC says about rods'),
  rodCard1: T('حتى 100 Ω·m: قضبان إضافية. فوق 100 Ω·m: مواد خفض المقاومية (LRM). في الأراضي الصخرية والرملية الجافة: قضبان أطول في حفر مملوءة بها.', 'Up to 100 Ω·m: more rods. Above 100 Ω·m: low resistivity materials (LRM). In rocky and arid sandy ground: longer rods in augered holes filled with them.'),
  rodCard2: T('قضيبان بينهما 1 m مقاومتهما معًا أكبر بنحو 40 % منها حين يكون بينهما 4 m. والرطوبة تخفض المقاومة كثيرًا حتى نحو 20 %، ثم يقلّ أثرها.', 'Two rods 1 m apart have about 40 % more combined resistance than at 4 m apart. Moisture lowers the resistance a lot up to about 20 %, then matters less.'),
  funnelT: T('لماذا لا تُقسم المقاومة على العدد؟', 'Why the resistance does not divide by the number'),
  funnel: T('حول كل قضيب «قمع» من الجهد. إذا تقاربت القضبان تداخلت أقماعها: تيار كل قضيب يرفع جهد التربة حول الآخر، فيعمل كأن مقاومته أكبر.', 'Each rod sits in a "funnel" of potential. When rods are close their funnels overlap: each rod\'s current raises the soil around the other, so each acts as if its resistance were higher.'),
  funnelDesc: T('قضيبان وقمعا الجهد حولهما يتداخلان بينهما.', 'Two rods with their potential funnels overlapping between them.'),

  // ── screen 4 ──────────────────────────────────────────────────────────────────────────────────────────────────
  intro4: T('الجهد ينتقل مع المعدن، والسلامة تبدأ قبل لمس أي شيء.', 'Potential travels with metal, and safety starts before anything is touched.'),
  safeT: T('بطاقة السلامة', 'Safety card'),
  safe: T('إجراء عام تعليمي — اتبع تعليمات جهة عملك وتصريح العمل. لا تفصل موصل تأريض عن جهاز حيّ أبدًا. التأريض المؤقت: تحقّق من غياب الجهد، اربط الطرف الأرضي أولًا، وفُكّه آخرًا.',
    'A general teaching procedure — follow your employer\'s instructions and the permit to work. Never disconnect an earth conductor from live equipment. Temporary earths: test for the absence of voltage, connect the earth end first, and remove it last.'),
  fieldL: T('إجراء العزل والتأريض في «الميدان»', 'The isolation and earthing procedure in «the field»'),
  c11: T('عطل أرضي في الجهد المتوسط عند المحطة المدمجة. بيت على مغذّي الجهد المنخفض منها (وصلة N–E في صندوق العداد). هل يمكن أن يرتفع جهد غلاف الغسالة؟', 'An MV earth fault at the package substation. A house on its LV feeder (N–E link in the meter box). Can the case of a washing machine rise in voltage?'),
  c11o: [T('نعم: تعادل الجهد المنخفض موصول بأرض المحطة فيحمل جزءًا من ارتفاعها', 'yes: the LV neutral is bonded to the substation earth and carries part of the rise'), T('لا، التعادل والأرض موصل واحد جهده صفر', 'no, neutral and earth are one conductor at zero volts'), T('لا، العطل في الجهد المتوسط فقط', 'no, the fault is only on the MV side')],
  c11w: {
    b: T('التعادل والأرض موصلان مختلفان. تعادل الجهد المنخفض موصول بأرض المحطة، فإذا ارتفعت ارتفع معها.', 'Neutral and earth are different conductors. The LV neutral is bonded to the substation earth, so when that rises the neutral rises with it.'),
    c: T('المحطة واحدة: قطبها يربط الجانبين، فارتفاعه يصل إلى تعادل الجهد المنخفض.', 'It is one substation: its electrode joins both sides, so its rise reaches the LV neutral.'),
  },
  c11s: T('SEC تصل تعادل الجهد المنخفض بتأريض الجهد المتوسط. أثناء العطل يرتفع هذا التأريض، فيحمل التعادل جزءًا من الارتفاع إلى البيوت حتى وصلة N–E عند العداد: «جهد منقول». تعدّد نقاط تأريض التعادل يخفّضه.', 'SEC bonds the LV neutral to the MV grounding. During the fault that grounding rises, so the neutral carries part of the rise to the houses up to the N–E link at the meter: a "transferred potential". Multiple earthing of the neutral reduces it.'),
  c12: T('وجد طاقمٌ موصلَ تأريض المحطة مفصولًا، والمعدّات في الخدمة. ما الذي يفعله أولًا؟', 'A crew finds the substation\'s earth lead disconnected; the equipment is live. What first?'),
  c12o: [T('لا يلمسه، ويعدّه قد يحمل جهدًا خطرًا، ويبتعد ويبلّغ ويتبع إجراء جهة التشغيل', 'do not touch it; treat it as possibly at a dangerous voltage, keep away, report and follow the operator\'s procedure'), T('يعيد ربطه باليد فورًا', 'refit it by hand at once'), T('يفصله تمامًا ويأخذه', 'remove it completely')],
  c12w: {
    b: T('طرفا الموصل المفصول قد يكون بينهما فرق جهد كبير إذا حدث عطل؛ إعادة الربط باليد تضع الجسم بينهما.', 'The two ends of the open lead can be at very different potentials if a fault occurs; refitting by hand puts the body between them.'),
    c: T('فصله تمامًا يترك المعدّات الحيّة بلا تأريض، وهو بالضبط ما يجب ألّا يحدث.', 'Removing it leaves live equipment without an earth, exactly what must not happen.'),
  },
  c12s: T('لا يُفصل موصل تأريض عن جهاز حيّ، ولا يُلمس موصل وُجد مفصولًا. الابتعاد والتبليغ واتباع إجراء جهة التشغيل.', 'An earth conductor is never disconnected from live equipment, and one found disconnected is not touched. Keep away, report, and follow the operator\'s procedure.'),
  c13: T('وصلات تأريض مؤقتة على كابل ثبت غياب الجهد عنه: ترتيب الربط والفك؟', 'Portable earths on a cable proved dead: the order of connection and removal?'),
  c13o: [T('الطرف الأرضي أولًا ثم طرف الخط بأداة معزولة؛ وعند الفك طرف الخط أولًا والطرف الأرضي آخرًا', 'earth end first, then the line end with an insulated tool; on removal the line end first, the earth end last'), T('طرف الخط أولًا ثم الطرف الأرضي', 'line end first, then the earth end'), T('أي ترتيب، فالكابل ميت', 'any order, the cable is dead')],
  c13w: {
    b: T('إذا رُبط طرف الخط أولًا وكان الكابل حيًّا بالخطأ، صارت الوصلة كلها بجهد الخط والطرف الأرضي في اليد.', 'If the line end goes on first and the cable is live by mistake, the whole lead sits at line voltage with the earth end in the hand.'),
    c: T('«ميت» قد يتغيّر: تغذية عكسية، أو جهد مستحث، أو خطأ في العزل. الترتيب يحمي من ذلك.', '"Dead" can change: backfeed, induced voltage, an isolation error. The order protects against that.'),
  },
  c13s: T('الطرف الأرضي يُربط أولًا ويُفكّ آخرًا، وطرف الخط بأداة معزولة؛ هكذا لا تحمل الوصلة جهدًا وطرفها الأرضي حرّ. (OSHA 1910.269(n) مثال منشور؛ اتبع تعليمات جهة عملك.)', 'The earth end goes on first and comes off last, the line end with an insulated tool; that way the lead never carries voltage with its earth end free. (OSHA 1910.269(n) as a published example; follow your employer\'s instructions.)'),
  p1T: T('الصورة 1: الجهد المنقول', 'Picture 1: transferred potential'),
  p1: T('قطب المحطة المرتفع يصل إلى شاشة الكابل (الموصولة في الطرفين) فتحمل جزءًا منه إلى المحطة التالية، وإلى تعادل الجهد المنخفض فيحمل جزءًا منه إلى وصلة N–E في صندوق عداد البيت، ثم إلى غلاف الجهاز.', 'The raised substation electrode reaches the cable screen (bonded at both ends), which carries part of it to the next station, and the LV neutral, which carries part of it to the N–E link in the house meter box and on to the appliance case.'),
  p1Num: T('ارتفاع جهد المحطة من الشاشة 1: حدّ أعلى؛ تعدّد نقاط تأريض التعادل يخفّضه، ولا يحسبه المختبر.', 'Substation EPR from screen 1: an upper bound; multiple earthing of the neutral lowers it, and the lab does not compute that.'),
  p1Desc: T('المحطة المرتفعة، وشاشة الكابل إلى محطة بعيدة، والتعادل إلى بيت وجهاز.', 'The raised substation, the cable screen to a remote station, and the neutral to a house and an appliance.'),
  tagHouse: T('بيت', 'house'), tagN: T('التعادل', 'neutral'), tagNext: T('محطة أخرى', 'next station'),
  p2T: T('الصورة 2: موصل تأريض مفصول والمعدّات حيّة', 'Picture 2: an earth lead found disconnected, equipment live'),
  p2: T('لا تلمسه، وابتعد، وبلّغ، واتبع إجراء جهة التشغيل.', 'Do not touch it, keep away, report, and follow the operator\'s procedure.'),
  p3T: T('الصورة 3: تأريض مؤقت على كابل ثبت غياب الجهد عنه', 'Picture 3: portable earths on a cable proved dead'),
  p3: T('عزل، ثم تحقّق من غياب الجهد، ثم الطرف الأرضي أولًا، ثم طرف الخط بأداة معزولة، ثم تصريح العمل. وعند الإنهاء بالعكس.', 'Isolate, verify the absence of voltage, the earth end first, then the line end with an insulated tool, then the permit to work. In reverse at the end.'),

  // ── «افهم» ────────────────────────────────────────────────────────────────────────────────────────────────────
  idea: T('الفكرة', 'The idea'),
  u: [
    T('تُؤرَّض نقطة التعادل في محطة التحويل لسببين: أن يجد تيار العطل الأرضي طريقًا يعود فيه إلى المصدر فتراه الحماية وتفصل، وأن يبقى ارتفاع الجهد أثناء العطل محدودًا. يسمح كود التوزيع بالتأريض المباشر أو عبر ممانعة؛ ومقاومة تأريض التعادل (NER) تحدّ تيار العطل الأرضي (في اللعبة 1000 A، قيمة افتراضية).',
      'The grid-station neutral is earthed for two reasons: so the earth-fault current has a path back to the source, the protection sees it and trips, and so the voltage rise during the fault stays limited. The Distribution Code allows solid or impedance earthing; a neutral earthing resistor (NER) limits the earth-fault current (1000 A in the game, an assumed value).'),
    T('حين يدخل تيار I_E إلى الأرض عبر قطب مقاومته R_E يرتفع جهد القطب وكل ما يتصل به بالنسبة للأرض البعيدة: EPR = I_E × R_E. ليس كل تيار العطل يدخل الأرض عند المحطة؛ جزء يعود عبر شاشات الكابلات. والقطب جزء من حلقة العطل: R_E الأكبر تخفض التيار وترفع EPR، ويبقى EPR دون جهد الطور.',
      'When a current I_E enters the earth through an electrode of resistance R_E, the electrode and everything bonded to it rises against remote earth: EPR = I_E × R_E. Not all of the fault current enters the earth at the substation; part returns through the cable screens. The electrode is part of the fault loop: a larger R_E lowers the current and raises the EPR, and the EPR stays below the phase voltage.'),
    T('يهبط الجهد في التربة حول القطب سريعًا قربه ثم ببطء: في نموذج نصف الكرة V(r) = ρ·I/(2πr). جهد اللمس: الفرق بين جسم معدني تلمسه اليد والأرض تحت القدمين. جهد الخطوة: الفرق بين القدمين على بعد 1 m. المختبر يحسب هذه الجهود ولا يحكم على سلامتها.',
      'The voltage in the soil falls fast near the electrode, then slowly: in the hemisphere model V(r) = ρ·I/(2πr). Touch voltage: the difference between metal in the hand and the ground under the feet. Step voltage: the difference between the feet 1 m apart. The lab computes these voltages and does not judge them.'),
    T('مقاومة القضيب تتناسب طرديًا مع مقاومية التربة، وتقل بزيادة الطول ولكن ليس بالنسبة نفسها. القضبان المتقاربة تتزاحم في التربة نفسها، فمقاومتها معًا أكبر من R/n؛ لذلك تطلب SEC تباعدًا لا يقل عن 4 m.',
      'A rod\'s resistance is proportional to the soil resistivity and falls with length, but not in proportion. Nearby rods crowd the same soil, so together their resistance is more than R/n; that is why SEC asks for at least 4 m between them.'),
    T('الجهد ينتقل مع المعدن: شاشة الكابل والتعادل الموصولان بأرض المحطة يحملان جزءًا من ارتفاعها إلى أماكن بعيدة. ولا يُفصل موصل تأريض عن جهاز حيّ أبدًا، والتأريض المؤقت يُركَّب بعد التحقق من غياب الجهد: الطرف الأرضي أولًا، ويُفكّ آخرًا.',
      'Potential travels with metal: the cable screen and the neutral, bonded to the substation earth, carry part of its rise far away. An earth conductor is never disconnected from live equipment, and temporary earths go on after testing for the absence of voltage: the earth end first, and off last.'),
  ],
  fL: {
    epr: T('ارتفاع جهد الأرض', 'earth potential rise'), ie: T('التيار الداخل إلى القطب', 'current into the electrode'),
    r0: T('مقاومة قطب نصف كرة', 'resistance of a hemisphere electrode'), v: T('جهد سطح الأرض', 'ground-surface voltage'),
    ut: T('جهد اللمس', 'touch voltage'), us: T('جهد الخطوة', 'step voltage'), rod: T('مقاومة قضيب واحد (Dwight)', 'one rod (Dwight)'),
  },
  E1: T('مثال 1 (محلول كاملًا): ارتفاع جهد الأرض', 'Example 1 (fully worked): earth potential rise'),
  E1d: T('I_E = 600 A، و R_E = 2 Ω، وجهد الطور 7967 V.', 'I_E = 600 A, R_E = 2 Ω, phase voltage 7967 V.'),
  E2: T('مثال 2 (أكمل الخطوة الأخيرة): الجهد حول القطب', 'Example 2 (complete the last step): the voltage around the electrode'),
  E2d: T('ρ = 50 Ω·m، و R_E = 4 Ω، و I_E = 500 A.', 'ρ = 50 Ω·m, R_E = 4 Ω, I_E = 500 A.'),
  E3: T('مثال 3 (أكمل كل الخطوات): قضيب واحد', 'Example 3 (complete every step): one rod'),
  E3d: T('ρ = 200 Ω·m، و L = 3.0 m، و a = 8 mm.', 'ρ = 200 Ω·m, L = 3.0 m, a = 8 mm.'),
  st: {
    epr: T('ارتفاع جهد الأرض', 'Earth potential rise'), pct: T('بالنسبة لجهد الطور', 'As a share of the phase voltage'),
    r0: T('نصف قطر القطب المكافئ', 'Equivalent electrode radius'), v3: T('الجهد على بعد 3 m', 'Voltage at 3 m'),
    touch: T('جهد اللمس، والقدمان على بعد 1 m من الحافة', 'Touch voltage, feet 1 m beyond the edge'),
    k: T('المعامل ρ/(2πL)', 'The factor ρ/(2πL)'), ln: T('اللوغاريتم ln(4L/a)', 'The logarithm ln(4L/a)'), r: T('المقاومة', 'Resistance'),
  },
  noteE1: T('حدّ SEC للمقاومة حدّ تصميم للمقاومة، لا حدّ للجهد. و EPR جزء من جهد الطور فقط، لأن القطب جزء من حلقة العطل.', 'SEC\'s limit is a resistance design target, not a voltage limit. And EPR is only part of the phase voltage, because the electrode is part of the fault loop.'),

  // ── «تحقّق» ───────────────────────────────────────────────────────────────────────────────────────────────────
  q1: (i: number, r: number) => T(`يدخل تيار I_E = ${i} A إلى قطب محطة مقاومته R_E = ${r} Ω. احسب ارتفاع جهد الأرض ${in_('V')}.`, `A current I_E = ${i} A enters a substation electrode of resistance R_E = ${r} Ω. Compute the earth potential rise, in V.`),
  q1w02: T('قسمت على 3؛ التيار المعطى هو الداخل إلى القطب كاملًا.', 'You divided by 3; the given current is the whole current into the electrode.'),
  q1w03: T('استعملت قيمة NER (1000 A) بدل التيار المعطى.', 'You used the NER rating (1000 A) instead of the given current.'),
  q2: (rho: number, i: number, r0: string, r: number) => T(`تربة ρ = ${rho} Ω·m، وتيار I_E = ${i} A، وقطب نصف كرة نصف قطره r₀ = ${r0} m. احسب جهد سطح الأرض على بعد r = ${r} m من مركز القطب ${in_('V')}.`,
    `Soil ρ = ${rho} Ω·m, current I_E = ${i} A, a hemisphere electrode of radius r₀ = ${r0} m. Compute the ground-surface voltage at r = ${r} m from the electrode's centre, in V.`),
  q3: (rho: number, l: string) => T(`قضيب واحد قطره 16 mm (a = 8 mm) وطوله L = ${l} m في تربة ρ = ${rho} Ω·m. احسب مقاومته بصيغة Dwight R = ρ/(2πL)·(ln(4L/a) − 1) ${in_('Ω')}.`,
    `One rod 16 mm in diameter (a = 8 mm), L = ${l} m long, in soil ρ = ${rho} Ω·m. Compute its resistance by Dwight's formula R = ρ/(2πL)·(ln(4L/a) − 1), in Ω.`),
  w13q: T('قسّمت مقاومة القضيب 2.4 m على نسبة الطولين؛ الطول يظهر أيضًا داخل اللوغاريتم.', 'You scaled the 2.4 m rod by the ratio of lengths; the length also appears inside the logarithm.'),

  // ── «للمتقدمين» ───────────────────────────────────────────────────────────────────────────────────────────────
  adv: {
    ner: T('NER أم تأريض مباشر بالأرقام: مع قطب 5 Ω في الحلقة على بعد 2 km يكون التيار 557 A مقابل 1226 A، و EPR يساوي 2784 V مقابل 6129 V (نحو 2.2 ضعف). لعطل مباشر بلا القطب يكون 855 A مقابل 5.00 kA، كما في مختبر القصر؛ مقاومة القطب في الحلقة تحدّ التأريض المباشر أكثر بكثير من NER. قيمة NER ليست تيار العطل بعيدًا عن القضبان. مواصفة SEC المنشورة لـ NER تترك الأوم فارغًا، فقيمة اللعبة 1000 A افتراض، وفي جدول آخر ورد «Solidly».',
      'NER vs solid in numbers: with a 5 Ω electrode in the loop 2 km out the current is 557 A against 1226 A, and EPR 2784 V against 6129 V (about 2.2 times). For a bolted fault without the electrode it is 855 A against 5.00 kA, as in the short-circuit lab; the electrode resistance in the loop limits solid earthing far more than the NER. The NER rating is not the fault current away from the busbar. SEC\'s public NER specification leaves the ohms blank, so the game\'s 1000 A is an assumption, and another schedule reads "Solidly".'),
    scLink: T('مختبر القصر: الشاشة 2 بتأريض مباشر', 'Short-circuit lab: screen 2, solid earthing'),
    split: T('انقسام التيار: جزء من 3I₀ يعود عبر شاشات الكابل الموصولة في الطرفين ولا يدخل قطب المحطة؛ الحصة تتوقف على ممانعات الشاشة والتربة. نموذج اللعبة يفترض العودة عبر الشاشة، ودراسة منشورة (مقتطف) وجدت معظم التيار في الأرض. لذلك يبقى المنزلق، ويبدأ عند 100 % حدًّا أعلى.',
      'Current split: part of 3I₀ returns through the cable screens bonded at both ends and never enters the substation electrode; the share depends on the screen and soil impedances. The game\'s model assumes screen return, and a published study (snippet) found most of the current in the earth. So the lab keeps a slider and opens at 100 % as an upper bound.'),
    stdT: T('كيف تحكم المعايير على هذه الجهود (جنبًا إلى جنب، بلا حكم)', 'How the standards judge these voltages (side by side, no verdict)'),
    stdCap: T('ثلاث طرق منشورة، وصفًا فقط', 'Three published methods, described only'),
    rows: [
      [T('ما الذي تعطيه', 'What it gives'), T('جهود لمس وخطوة مسموحة لتصميم محطة', 'tolerable touch and step voltages for a substation design'), T('آثار التيار المار في الجسم (مناطق ومنحنيات)', 'effects of current through the body (zones, curves)'), T('جهد لمس مسموح U_Tp مقابل مدة العطل لمنشآت الجهد العالي', 'permissible touch voltage U_Tp against fault duration for HV installations')],
      [T('تيار الجسم', 'Body current'), T('Dalziel: k/√t، و k = 0.116 (50 kg) أو 0.157 (70 kg)', 'Dalziel: k/√t, k = 0.116 (50 kg) or 0.157 (70 kg)'), T('المنحنيات c1 و c2 و c3 في المنطقة AC-4', 'curves c1/c2/c3 in zone AC-4'), T('المنحنى c2 من IEC 60479-1', 'curve c2 of IEC 60479-1')],
      [T('الجسم', 'Body'), T('ثابت 1000 Ω؛ القدم 3ρ_s؛ طبقة سطحية C_s', 'constant 1000 Ω; foot 3ρ_s; surface layer C_s'), T('الممانعة تتوقف على الجهد والمسار والجلد؛ جداول 5 و 50 و 95 %؛ معامل تيار القلب', 'impedance depends on voltage, path, skin; 5/50/95 % tables; heart-current factor'), T('ممانعة 50 %، ومعاملا الجسم والقلب لكل حالة تماس، بالتكرار', '50 % body impedance, body and heart factors per contact case, iterative')],
      [T('الزمن', 'Time'), T('مدة الصدمة t_s (زمن فصل العطل)', 'the shock duration t_s (fault clearing)'), T('مدة مرور التيار', 'the current duration'), T('مدة العطل (زمن فصل الحماية)', 'the fault duration (protection clearing time)')],
    ] as const,
    srcRow: T('حالة المصدر', 'Source status'),
    stdNeeds: T('لا يحسب المختبر أي رقم بهذه الطرق. كل طريقة تحتاج من المختبر مدخلات: زمن الفصل (0.587 s في حالة المختبر: عنصر العطل الأرضي عند 557 A مع القاطع)، ومقاومية الطبقة السطحية، وحالة التماس؛ ولهذا يهمّ اختيار المعيار.', 'The lab computes no number with these methods. Each would need inputs from the lab: the clearing time (0.587 s in the lab\'s case: the earth element at 557 A plus the breaker), the surface-layer resistivity, the contact case; that is why the choice matters.'),
    soil: T('اللمس يتوقف على التربة لا على R_E وحدها: مع R_E = 5 Ω و 557 A، عند ρ = 30 Ω·m (r₀ = 0.95 m) يكون جهد اللمس والقدمان على بعد 1 m نحو 51 % من EPR (1425 V)، وعند 300 Ω·m (r₀ = 9.5 m) نحو 9.5 %. القطب الصغير في تربة جيدة يعطي قمعًا حادًّا. المحطات الحقيقية تستعمل شبكة تأريض وموصلًا محيطيًّا لتسطيحه، و SEC تضع حصيرة تأريض تحت مقابض التشغيل «لإنشاء منطقة تساوي الجهد».',
      'Touch depends on the soil, not only on R_E: with R_E = 5 Ω and 557 A, at ρ = 30 Ω·m (r₀ = 0.95 m) the touch voltage with the feet 1 m out is about 51 % of EPR (1425 V); at 300 Ω·m (r₀ = 9.5 m) about 9.5 %. A small electrode in good soil gives a steep funnel. Real substations use an earthing grid and a perimeter conductor to flatten it; SEC puts a ground mat under operating handles "to establish an equipotential zone".'),
    lv50: T('الحدّ الاصطلاحي 50 V في الجهد المنخفض يخصّ منشآت الجهد المنخفض مع أزمنة الفصل فيها؛ ليس معيارًا لمحطات الجهد المتوسط.', 'The 50 V conventional LV limit belongs to LV installations with their disconnection times; it is not an MV substation criterion.'),
    dwight: T('جدول SEC مقابل Dwight: جدول SEC (35.38 Ω عند 100 Ω·m) أقل بنحو 12 % من Dwight بنصف القطر (40.39 Ω)؛ الطريقة وراء الجدول غير مذكورة. وجدول القضيب 1.2 m فيه خطأ طباعي (14.16 بدل نحو 64)، فلا يستعمله المختبر.', 'SEC\'s table vs Dwight: SEC\'s table (35.38 Ω at 100 Ω·m) is about 12 % below Dwight with the radius (40.39 Ω); the method behind the table is not stated. The 1.2 m rod table has a misprint (14.16 for about 64), so the lab does not use it.'),
    ksa: T('الأرض عالية المقاومية في المملكة: SEC تطلب LRM فوق 100 Ω·m، وقضبانًا أطول في حفر مملوءة بها في الأراضي الصخرية والرملية الجافة، وتقول إن القضبان وحدها نادرًا ما تبلغ 25 Ω في التربة متوسطة وعالية المقاومية، وإن السلك الأفقي على عمق 0.5 m «مناسب لتطبيقات المملكة»، وإن المحطات الكبيرة تحتاج نحو 1 Ω وشبكة. لا تُعرض هنا قيمة مقاسة لمقاومية رمال سعودية؛ قيم المنزلق افتراضية.', 'High-resistivity ground in KSA: SEC asks for LRM above 100 Ω·m and longer rods in LRM-filled augered holes in rocky and arid sandy ground; it says rods alone rarely reach 25 Ω in medium-to-high resistivity, that horizontal wire at 0.5 m is "found to be adequate for applications in the Kingdom", and that large substations need about 1 Ω and a grid. No measured Saudi sand resistivity is shown here; the slider values are assumptions.'),
    paths: T('مسارات الجهد المنقول: الشاشات الموصولة في الطرفين تصدّر جزءًا من EPR إلى الطرف البعيد، وتعادل الجهد المنخفض (المؤرَّض في نقاط عدّة والموصول بأرض المشترك عند صندوق العداد) يصدّر جزءًا منه إلى شبكة الجهد المنخفض. التأريض المتعدّد يوزّعه ويخفّضه، ولا يحسبه المختبر. نصوص SEC تختلف في فصل أرضي الجهدين؛ نسخة 2023 من الجزء 2 تقول إنهما «يبقيان موصولين دائمًا».', 'Transferred-potential paths: screens bonded at both ends export a fraction of the EPR to the far end; the LV neutral (multiple-earthed and linked to the customer\'s earth at the meter box) exports part of it into the LV network. Multiple earthing shares and lowers it; the lab does not compute this. SEC texts differ on separating the two earths; the 2023 Part II keeps only "always be kept bonded".'),
    temp: T('التأريض المؤقت ومنطقة تساوي الجهد: OSHA 1910.269(n) مثال منشور؛ وكود التوزيع يحدّد نقاط التأريض ولا يرفع العزل قبل إزالة كل تأريض؛ وإجراءات «الميدان». إجراء عام تعليمي — اتبع تعليمات جهة عملك.', 'Temporary earths and the equipotential zone: OSHA 1910.269(n) as one published example; the Distribution Code agrees earthing points and keeps isolation until all earthing is removed; the «field» procedures. A general teaching procedure — follow your employer\'s instructions.'),
    later: T('تظهر ملاحظات أخرى هنا بعد أن تجيب عن أسئلة الشاشات في «جرّب».', 'More notes appear here once you have answered the screens\' questions in «Try».'),
  },
  grid: {
    g1: T('محطة التحويل في اللعبة مؤرَّضة عبر NER بقيمة 1000 A (افتراض)، وحالة اليوم «تأريض مباشر» تجعلها مباشرة.', 'The game\'s grid station is earthed through an NER of 1000 A (an assumption); the daily condition «solid earthing» makes it solid.'),
    g2: T('اللعبة لا تحسب جهد الأرض؛ هذا المختبر يشرحه بقيم من مختبر القصر.', 'The game does not compute earth potentials; this lab explains them with values from the short-circuit lab.'),
    g3: T('أطقم اللعبة تؤرّض الكابلات قبل العمل؛ الترتيب في «الميدان»: إثبات غياب الجهد، ثم التأريض، ثم التصريح. تيار العطل الأرضي في الشاشات: مختبر الكابلات، الشاشة 3. زمن عنصر العطل الأرضي: مختبر IDMT.', 'The game\'s crews earth cables before work; the order is in «the field»: prove dead, earth, permit. Earth-fault current in the screens: the cable lab, screen 3. The earth-element time: the IDMT lab.'),
    sc: T('مختبر القصر: الشاشة 2', 'Short-circuit lab: screen 2'),
    cable: T('مختبر الكابلات: الشاشة 3', 'Cable lab: screen 3'),
    idmt: T('مختبر IDMT', 'IDMT lab'),
    open: T('افتح في اللعبة', 'Open in the game'),
  },
} as const;

const L = 'abcd';
const mcq = (id: string, stem: Text, opts: readonly Text[], answer: number, wrong: Record<string, Text>, solution: Text): QuizItem =>
  ({ id, stem, enStem: stem.en, options: opts.map((text, i) => ({ id: L[i]!, text })), answer: L[answer]!, wrong, solution });

export const C1 = mcq('c1', S.c1, S.c1o, 0, S.c1w, S.c1s);
export const C3 = mcq('c3', S.c3, S.c3o, 0, S.c3w, S.c3s);
export const C4 = mcq('c4', S.c4, S.c4o, 0, S.c4w, S.c4s);
export const C6 = mcq('c6', S.c6, S.c6o, 0, S.c6w, S.c6s);
export const C7 = mcq('c7', S.c7, S.c7o, 0, S.c7w, S.c7s);
export const C9 = mcq('c9', S.c9, S.c9o, 0, S.c9w, S.c9s);
export const C10 = mcq('c10', S.c10, S.c10o, 0, S.c10w, S.c10s);
export const C11 = mcq('c11', S.c11, S.c11o, 0, S.c11w, S.c11s);
export const C12 = mcq('c12', S.c12, S.c12o, 0, S.c12w, S.c12s);
export const C13 = mcq('c13', S.c13, S.c13o, 0, S.c13w, S.c13s);
export const Q4 = mcq('q4', T('وُجد موصل تأريض المحطة مفصولًا والمعدّات في الخدمة. ما التصرّف الصحيح؟', 'The substation earth lead is found disconnected with the equipment in service. What is right?'),
  [T('لا تلمسه وابتعد، وبلّغ واتبع إجراء جهة التشغيل', 'do not touch it, keep away, report and follow the operator\'s procedure'), T('أعِد ربطه فورًا باليد', 'refit it by hand at once'), T('افصله تمامًا حتى انتهاء العطل', 'disconnect it fully until the fault is over')], 0,
  { b: S.c12w.b, c: S.c12w.c },
  T('لا يُفصل موصل تأريض عن جهاز حيّ، ولا يُلمس موصل وُجد مفصولًا. إجراء عام تعليمي — اتبع تعليمات جهة عملك.', 'An earth conductor is never disconnected from live equipment, and one found disconnected is not touched. A general teaching procedure — follow your employer\'s instructions.'));
export const Q5 = mcq('q5', T('لماذا تُؤرَّض نقطة تعادل محوّل محطة التحويل 13.8 kV؟', 'Why is the neutral of the 13.8 kV grid-station transformer earthed?'),
  [T('ليعود تيار العطل الأرضي إلى المصدر فتعمل الحماية، ولتحديد ارتفاع الجهد', 'so the earth-fault current returns to the source and the protection operates, and to limit the voltage rise'), T('لتصبح الأرض بجهد صفر دائمًا', 'so that earth is always at zero volts'), T('لأن التعادل والأرض موصل واحد', 'because neutral and earth are one conductor')], 0,
  { b: S.c1w.b, c: S.c11w.b },
  T('التأريض يعطي تيار العطل الأرضي طريقًا معروفًا إلى المصدر فتراه الحماية وتفصل، ويحدّ ارتفاع الجهد أثناء العطل. الأرض نفسها ترتفع أثناء العطل، والتعادل موصل غير الأرض.', 'Earthing gives the earth-fault current a known path to the source so the protection sees it and trips, and it limits the voltage rise during the fault. Earth itself rises during the fault, and neutral is a different conductor from earth.'));

// ── the opening "but… so…" chain (D-089; docs/METHOD-but-so.md) ──────────────────────────────────────────────────
// No digit, no safety verdict or tolerable value (owner decision O-1). Every step that states a key waits for its screen
// (`needs`) or for its «تحقّق» item (`afterItems`). Continues the idmt chain (the earth element needs earth-fault current).
export const CHE = {
  name: T('السلسلة: لماذا نؤرّض وماذا يحدث حول القطب', 'The chain: why we earth and what happens around the electrode'),
  intro: T('كل خطوة كسر واحد وإصلاح واحد. أغلب الكسور تتوقّعها أنت في شاشات المختبر أو في «تحقّق»: تنتظر السلسلة حتى تجيب هناك، ثم تكمل.', 'Each step is one break and one fix. You predict most breaks yourself on the lab\'s screens or in «تحقّق»: the chain waits until you have answered there, then goes on.'),
  goal: T('إذا لمس طور هيكلًا معدنيًا أو الأرض، يجب أن يُعرف العطل ويُفصل، وأن يبقى ما يلمسه الناس قريبًا من جهد ما يقفون عليه.', 'When a phase touches a metal frame or the ground, the fault must be detected and cleared, and what people touch must stay close to the voltage of what they stand on.'),
  start: T('لا شيء موصول بالأرض: نقطة تعادل المصدر وأغلفة المعدّات معزولة عنها.', 'Nothing is connected to earth: the source neutral and the equipment frames are insulated from it.'),
  result: T('نقطة تعادل مؤرّضة عبر مقاومة تحدّ التيار، وأقطاب بمقاومة منخفضة، وأغلفة مربوطة بها، ومعرفة بما ينقل الجهد خارج المحطة، وقواعد عمل لا تُكسر. لا يحدّد المختبر حدًّا عدديًا للأمان: ذلك لقرار صاحب المنصّة ولقواعد جهة العمل.', 'A neutral earthed through a current-limiting resistor, low-resistance electrodes with the frames bonded to them, knowing what carries the voltage beyond the substation, and working rules that are never broken. The lab sets no numeric safety limit: that is for the platform owner\'s decision and the employer\'s rules.'),
  done: T('اكتملت السلسلة: الشاشات الأربع تقيس كل كسر بالأرقام.', 'The chain is complete: the four screens measure each break in numbers.'),
};
export const CHAIN_EARTH: ButSoStep[] = [
  {
    id: 'earth', needs: 1, afterItems: ['earth.q5'],
    but: T('طور يلمس غلافًا معدنيًا معزولًا: يبقى الغلاف على جهد الطور، ولا يمرّ تيار يكفي ليراه المرحّل.', 'A phase touches an insulated metal frame: the frame stays at phase voltage, and too little current flows for a relay to see.'),
    so: T('ربط الأغلفة بقطب في الأرض، وتأريض نقطة تعادل المصدر، فيجد تيار العطل طريقًا معروفًا إلى المصدر.', 'Bonding the frames to an electrode in the ground and earthing the source neutral, so the fault current finds a known path back to the source.'),
    name: T('التأريض', 'Earthing'),
    sim: { n: 1, label: T('الشاشة 1', 'Screen 1') },
  },
  {
    id: 'epr', needs: 1,
    but: T('التيار الداخل إلى القطب يرفع جهده وجهد كل ما رُبط به فوق الأرض البعيدة.', 'The current entering the electrode lifts it, and everything bonded to it, above remote earth.'),
    so: T('حدًّا لتيار العطل الأرضي عند المصدر بمقاومة في نقطة التعادل، ومقاومة تأريض منخفضة يطلبها الكود.', 'A limit on earth-fault current at the source, with a resistor in the neutral, and a low earthing resistance that the code asks for.'),
    name: T('ارتفاع جهد الأرض (EPR)', 'Earth potential rise (EPR)'),
    sim: { n: 1, label: T('الشاشة 1', 'Screen 1') },
  },
  {
    id: 'touch', needs: 2,
    but: T('الأرض حول القطب ليست على جهد واحد: من يلمس الغلاف وهو واقف على بعد خطوة، أو يمشي، يقع بين جهدين.', 'The ground around the electrode is not at one voltage: someone touching the frame while standing a step away, or walking, is caught between two voltages.'),
    so: T('حسابًا لجهد سطح الأرض حول القطب، وفرقَي اللمس والخطوة، وفرشة تأريض تحت مقبض التشغيل تجعل ما تحت القدمين قريبًا من جهد الغلاف.', 'A calculation of the ground-surface voltage around the electrode and of the touch and step differences, and a ground mat under the operating handle that keeps the feet near the frame\'s voltage.'),
    name: T('جهد اللمس والخطوة', 'Touch and step voltage'),
    sim: { n: 2, label: T('الشاشة 2', 'Screen 2') },
  },
  {
    id: 'rods', needs: 3,
    but: T('قضيب واحد في رمل جافّ له مقاومة كبيرة، فيبقى ارتفاع الجهد كبيرًا.', 'One rod in dry sand has a high resistance, so the rise stays large.'),
    so: T('قضبانًا عدّة متباعدة موصولة معًا، أو مواد تخفض مقاومية التربة حيث يلزم.', 'Several rods spaced apart and joined together, or materials that lower the soil resistivity where needed.'),
    name: T('شبكة القضبان', 'A set of rods'),
    sim: { n: 3, label: T('الشاشة 3', 'Screen 3') },
  },
  {
    id: 'transfer', needs: 4,
    but: T('معادن تخرج من المحطة، كتعادل الجهد المنخفض وشاشات الكابلات، قد تحمل جزءًا من الارتفاع إلى أماكن بعيدة.', 'Metal that leaves the substation, such as the LV neutral and cable screens, can carry part of the rise to distant places.'),
    so: T('معرفة ما يُربط بأرض المحطة وما يُفصل عنها، كما يطلبه كود التوزيع ومواصفة التأريض.', 'Knowing what is bonded to the substation earth and what is kept apart from it, as the distribution code and the earthing specification ask.'),
    name: T('الجهد المنقول', 'Transferred potential'),
    sim: { n: 4, label: T('الشاشة 4', 'Screen 4') },
  },
  {
    id: 'rules', needs: 4, afterItems: ['earth.q4'],
    but: T('موصل تأريض مفصول أو وصلة مؤقتة تُركّب بترتيب خاطئ يعيد الخطر إلى من يعمل.', 'A disconnected earth lead, or a portable earth fitted in the wrong order, brings the danger back to the person working.'),
    so: T('قواعد عمل ثابتة لموصلات التأريض والوصلات المؤقتة، تتبع إجراء جهة التشغيل.', 'Fixed working rules for earth leads and portable earths, following the operator\'s procedure.'),
    name: T('قواعد العمل', 'Working rules'),
    sim: { n: 4, label: T('الشاشة 4', 'Screen 4') },
  },
];
