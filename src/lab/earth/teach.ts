import type { Text } from '../kit/teach';
import type { Sym, FormulaDef } from '../kit/template';

/**
 * The teaching template's data for the earthing lab (docs/TEACHING-RULES.md, D-097, D-100). A predict-first lab with an
 * opening chain: the formulas answer «جرّب» items outright (EPR = I_E·R_E is C2, the 1/r profile C4/C5, touch against step
 * C6, Dwight's rod C7/C8/C10), so a topic's formulas, notes, prose and worked examples wait for its screen. What is open
 * before the screens (overview, symbol table, topic titles, transition lines, case cards, how-to-use) holds no key, and
 * no sentence restates the fix of a chain step that waits (the unit test uses CHAIN_EARTH as the oracle). Potentials only:
 * no text here judges a voltage as safe or dangerous (owner decision O-1); the banner stays on every step.
 */
const T = (ar: string, en: string): Text => ({ ar, en });

export const OVERVIEW = T(
  'كيف يعمل التأريض وما الذي يحدث أثناء عطل أرضي: لماذا تُؤرَّض نقطة التعادل وجهد قطب المحطة أثناء العطل، ثم الجهد على سطح الأرض حول القطب، ثم مقاومة القضبان في التربة، ثم الجهد المنقول وقواعد العمل. المختبر يحسب الجهود ولا يحكم على سلامتها. «جرّب» يطلب منك أن تتوقّع في كل شاشة أولًا، و«افهم» يجمع المعادلات والأمثلة المحلولة بعد كل شاشة، و«تحقّق» يختبرك.',
  'How earthing works and what happens during an earth fault: why the neutral is earthed and the voltage of the substation electrode during the fault, then the voltage on the ground surface around the electrode, then the resistance of rods in the soil, then transferred potential and the working rules. The lab computes voltages and does not judge their safety. «Try» asks you to predict on each screen first, «Understand» gathers the formulas and worked examples after each screen, «Check» tests you.',
);

const sym = (id: string, tex: string, show: string, m: Text, unit: string, how: Sym['how'], src: Sym['src'], from?: Text, wait?: number): Sym => ({ id, tex, show, m, unit, how, src, from, wait });
const SPEC = T('مواصفة التأريض لدى شركة التوزيع (قضيب SEC: 2.4 m وقطره 16 mm)', 'the utility\'s earthing specification (the SEC rod: 2.4 m, 16 mm in diameter)');

export const SYMS: Sym[] = [
  sym('i3', '3I_0', '3I_0', T('تيار العطل الأرضي: ثلاثة أضعاف تيار التتابع الصفري', 'Earth-fault current: three times the zero-sequence current'), 'A', 'calculated', ['study'], T('دراسة القصر (مختبر القصر)، وقطب المحطة جزء من حلقة العطل', 'the fault study (the short-circuit lab), with the substation electrode part of the fault loop')),
  sym('s', 's', 's', T('حصة 3I_0 التي تدخل التربة عبر قطب المحطة', 'Share of 3I_0 that enters the soil through the substation electrode'), '', 'assumed', ['assumption'], T('100 % في هذا المختبر حدًّا أعلى؛ الحصة الحقيقية غير منشورة', '100 % in this lab, as an upper bound; the real share is not published')),
  sym('IE', 'I_E', 'I_E', T('التيار الذي يدخل التربة عبر قطب المحطة', 'Current that enters the soil through the substation electrode'), 'A', 'calculated', ['lab'], T('من s و 3I_0 (الموضوع 1)', 'from s and 3I_0 (topic 1)')),
  sym('RE', 'R_E', 'R_E', T('مقاومة قطب المحطة بالنسبة للأرض البعيدة', 'Resistance of the substation electrode to remote earth'), 'Ω', 'measured', ['survey'], T('قياس مقاومة التأريض في الموقع (طريقة هبوط الجهد)', 'an earth-resistance test at the site (fall-of-potential method)')),
  sym('EPR', '\\mathrm{EPR}', 'EPR', T('ارتفاع جهد الأرض: جهد القطب وكل ما يتصل به بالنسبة للأرض البعيدة أثناء العطل', 'Earth potential rise: the voltage of the electrode, and of everything bonded to it, against remote earth during the fault'), 'V', 'calculated', ['lab'], T('من I_E و R_E (الموضوع 1)', 'from I_E and R_E (topic 1)'), 1),
  sym('Un', 'U_n', 'U_n', T('الجهد الاسمي بين خطوط شبكة الجهد المتوسط', 'Nominal line-to-line voltage of the MV network'), 'kV', 'given', ['sld']),
  sym('Uph', 'U_{ph}', 'U_ph', T('جهد الطور لشبكة الجهد المتوسط', 'Phase voltage of the MV network'), 'V', 'calculated', ['lab'], T('U_n/√3', 'U_n/√3')),
  sym('rho', '\\rho', 'ρ', T('مقاومية التربة (تربة متجانسة في النموذج)', 'Soil resistivity (uniform soil in the model)'), 'Ω·m', 'measured', ['survey'], T('مسح مقاومية التربة في الموقع (طريقة Wenner)', 'a soil-resistivity survey at the site (Wenner method)')),
  sym('r0', 'r_0', 'r_0', T('نصف قطر قطب نصف الكرة المكافئ', 'Radius of the equivalent hemisphere electrode'), 'm', 'calculated', ['lab'], T('من ρ و R_E (الموضوع 2)', 'from ρ and R_E (topic 2)')),
  sym('r', 'r', 'r', T('البعد عن مركز القطب', 'Distance from the centre of the electrode'), 'm', 'chosen', ['choice']),
  sym('V', 'V', 'V', T('جهد سطح الأرض على البعد r بالنسبة للأرض البعيدة', 'Ground-surface voltage at the distance r, against remote earth'), 'V', 'calculated', ['lab'], T('من ρ و I_E و r (الموضوع 2)', 'from ρ, I_E and r (topic 2)')),
  sym('d', 'd', 'd', T('مدى الشخص: من اليد إلى القدمين، أو بين القدمين', 'Reach of a person: hand to feet, or foot to foot'), 'm', 'constant', ['standard'], T('1 m، اصطلاح IEEE 80 و EN 50522', '1 m, the convention of IEEE 80 and EN 50522')),
  sym('UT', 'U_T', 'U_T', T('جهد اللمس: بين جسم معدني في اليد والأرض تحت القدمين', 'Touch voltage: between a metal part in the hand and the ground under the feet'), 'V', 'calculated', ['lab'], T('من EPR و V (الموضوع 2)', 'from EPR and V (topic 2)')),
  sym('US', 'U_S', 'U_S', T('جهد الخطوة: بين القدمين على بعد d', 'Step voltage: between the two feet, d apart'), 'V', 'calculated', ['lab'], T('من V (الموضوع 2)', 'from V (topic 2)')),
  sym('Rrod', 'R_{rod}', 'R_rod', T('مقاومة قضيب رأسي واحد بالنسبة للأرض البعيدة', 'Resistance of one vertical rod to remote earth'), 'Ω', 'calculated', ['lab'], T('بصيغة Dwight (الموضوع 3)، أو يُقاس في الموقع', 'by Dwight\'s formula (topic 3), or measured at the site')),
  sym('L', 'L', 'L', T('طول القضيب في الأرض', 'Length of the rod in the ground'), 'm', 'given', ['planning'], SPEC),
  sym('a', 'a', 'a', T('نصف قطر القضيب (القطر مقسومًا على 2)', 'Radius of the rod (half its diameter)'), 'm', 'given', ['planning'], SPEC),
];

const st = (s: string, ar: string, en: string) => ({ sym: s, say: T(ar, en) });
export const FORMULAS: Record<string, FormulaDef> = {
  ie: { id: 'ie', name: T('التيار الداخل إلى القطب', 'Current into the electrode'), syms: ['IE', 's', 'i3'], steps: [
    st('IE', 'ما نحسبه: التيار الذي يدخل التربة عند المحطة.', 'What we compute: the current that enters the soil at the substation.'),
    st('s', 'حصته من تيار العطل…', 'Its share of the fault current…'),
    st('i3', '…مضروبة في تيار العطل الأرضي كله.', '…times the whole earth-fault current.'),
  ] },
  epr: { id: 'epr', name: T('ارتفاع جهد الأرض', 'Earth potential rise'), syms: ['EPR', 'IE', 'RE'], steps: [
    st('EPR', 'ما نحسبه: جهد القطب بالنسبة للأرض البعيدة.', 'What we compute: the electrode\'s voltage against remote earth.'),
    st('IE', 'التيار الداخل إلى التربة…', 'The current into the soil…'),
    st('RE', '…مضروبًا في مقاومة القطب.', '…times the electrode resistance.'),
  ] },
  r0: { id: 'r0', name: T('نصف قطر القطب المكافئ', 'Radius of the equivalent electrode'), syms: ['r0', 'rho', 'RE'], steps: [
    st('r0', 'ما نحسبه: نصف كرة لها مقاومة القطب نفسها.', 'What we compute: a hemisphere with the same resistance as the electrode.'),
    st('rho', 'مقاومية التربة…', 'The soil resistivity…'),
    st('RE', '…مقسومة على 2π ومقاومة القطب.', '…divided by 2π and the electrode resistance.'),
  ] },
  v: { id: 'v', name: T('جهد سطح الأرض', 'Ground-surface voltage'), syms: ['V', 'r', 'rho', 'IE'], steps: [
    st('V', 'ما نحسبه: جهد سطح الأرض…', 'What we compute: the ground-surface voltage…'),
    st('r', '…على البعد r من مركز القطب.', '…at the distance r from the electrode\'s centre.'),
    st('rho', 'مقاومية التربة…', 'The soil resistivity…'),
    st('IE', '…في التيار، على 2π r: التيار ينتشر في نصف كرة تكبر مع البعد.', '…times the current, over 2π r: the current spreads through a hemisphere that grows with distance.'),
  ] },
  ut: { id: 'ut', name: T('جهد اللمس', 'Touch voltage'), syms: ['UT', 'EPR', 'V', 'r0', 'd'], steps: [
    st('UT', 'ما نحسبه: الجهد بين اليد والقدمين.', 'What we compute: the voltage between the hand and the feet.'),
    st('EPR', 'اليد على جسم بجهد القطب…', 'The hand is on metal at the electrode\'s voltage…'),
    st('V', '…ناقص جهد سطح الأرض…', '…minus the ground-surface voltage…'),
    st('r0', '…عند حافة القطب…', '…at the electrode\'s edge…'),
    st('d', '…زائد مدى الشخص.', '…plus the person\'s reach.'),
  ] },
  us: { id: 'us', name: T('جهد الخطوة', 'Step voltage'), syms: ['US', 'V', 'r', 'd'], steps: [
    st('US', 'ما نحسبه: الجهد بين القدمين.', 'What we compute: the voltage between the feet.'),
    st('V', 'جهد سطح الأرض…', 'The ground-surface voltage…'),
    st('r', '…عند القدم الأقرب…', '…at the nearer foot…'),
    st('d', '…ناقص جهده عند القدم الأبعد، بعد خطوة.', '…minus its value at the farther foot, one step out.'),
  ] },
  rod: { id: 'rod', name: T('مقاومة قضيب واحد (Dwight)', 'Resistance of one rod (Dwight)'), syms: ['Rrod', 'rho', 'L', 'a'], steps: [
    st('Rrod', 'ما نحسبه: مقاومة قضيب واحد.', 'What we compute: the resistance of one rod.'),
    st('rho', 'مقاومية التربة…', 'The soil resistivity…'),
    st('L', '…على 2π والطول، ثم الطول مرة ثانية داخل اللوغاريتم…', '…over 2π and the length, then the length again inside the logarithm…'),
    st('a', '…مقسومًا على نصف قطر القضيب.', '…divided by the rod\'s radius.'),
  ] },
};

export const TOPICS = {
  epr: {
    title: T('لماذا نؤرّض، وارتفاع جهد الأرض', 'Why we earth, and the earth potential rise'),
    case: {
      title: T('حالة: عطل أرضي عند محطة مدمجة', 'Case: an earth fault at a package substation'),
      scenario: T('طور يلمس الغلاف المؤرَّض لمحطة مدمجة على بعد 2 km من محطة التحويل.', 'A phase touches the earthed enclosure of a package substation 2 km from the grid station.'),
      involved: T('تيار العطل من دراسة القصر (مختبر القصر)، ومقاومة القطب من قياس التأريض في الموقع، وحصة التيار التي تدخل التربة.', 'The fault current from the fault study (the short-circuit lab); the electrode resistance from the earth-resistance test at the site; the share of the current that enters the soil.'),
      decides: T('جهد القطب وكل ما يتصل به بالنسبة للأرض البعيدة طوال العطل.', 'The voltage of the electrode, and of everything bonded to it, against remote earth for the length of the fault.'),
    },
  },
  profile: {
    title: T('الأرض حول القطب: اللمس والخطوة', 'The ground around the electrode: touch and step'),
    bridge: T('الموضوع التالي: الجهد على سطح الأرض حول القطب.', 'Next: the voltage on the ground surface around the electrode.'),
    case: {
      title: T('حالة: شخص قرب القطب أثناء العطل', 'Case: a person near the electrode during the fault'),
      scenario: T('شخص يلمس غلاف المحطة، أو يمشي بجانبها، بينما يدخل تيار العطل التربة.', 'Someone touches the substation enclosure, or walks past it, while the fault current enters the soil.'),
      involved: T('مقاومية التربة من مسح الموقع، والتيار ومقاومة القطب من الموضوع 1.', 'The soil resistivity from the site survey; the current and the electrode resistance from topic 1.'),
      decides: T('الجهد على سطح الأرض حول القطب، وجهدا اللمس والخطوة.', 'The ground-surface voltage around the electrode, and the touch and step voltages.'),
    },
  },
  rod: {
    title: T('الأقطاب والتربة', 'Electrodes and soil'),
    bridge: T('الموضوع التالي: من أين تأتي مقاومة القطب.', 'Next: where the electrode resistance comes from.'),
    case: {
      title: T('حالة: قطب في تربة رملية', 'Case: an electrode in sandy soil'),
      scenario: T('محطة مدمجة تحتاج مقاومة تأريض منخفضة، والتربة حولها رمل.', 'A package substation needs a low earthing resistance, and the soil around it is sand.'),
      involved: T('مقاومية التربة من مسح الموقع، ومقاس القضيب وحدود المقاومة من مواصفة التأريض لدى شركة التوزيع.', 'The soil resistivity from the site survey; the rod size and the resistance limits from the utility\'s earthing specification.'),
      decides: T('مقاومة القطب، وما يلزمه من قضبان ليبلغ الحدّ.', 'The resistance of the electrode, and the rods it needs to meet the limit.'),
    },
  },
  transfer: {
    title: T('الجهد المنقول والسلامة', 'Transferred potential and safety'),
    bridge: T('الموضوع التالي: ما يحدث خارج المحطة، وكيف يعمل الطاقم.', 'Next: what happens beyond the substation, and how a crew works.'),
    case: {
      title: T('حالة: عطل أرضي وطاقم يعمل قرب المحطة', 'Case: an earth fault, and a crew working near the substation'),
      scenario: T('عطل أرضي في الجهد المتوسط عند محطة مدمجة، وطاقم يعمل قرب موصلات تأريضها.', 'An MV earth fault at a package substation, and a crew working near its earth leads.'),
      involved: T('ترتيب التأريض والربط من مواصفة التأريض وكود التوزيع، وإجراء العمل لدى جهة التشغيل.', 'The earthing and bonding arrangement from the earthing specification and the Distribution Code; the operator\'s work procedure.'),
      decides: T('ما يعنيه العطل خارج المحطة، وترتيب العمل على موصلات التأريض.', 'What the fault means beyond the substation, and the order of work on earth leads.'),
    },
  },
};

export const NOTES = {
  ner: T('قيمة NER في اللعبة 1000 A افتراض: مواصفة SEC المنشورة تترك قيمتها فارغة، وفي جدول آخر ورد «Solidly» لمحطة متنقلة.', 'The game\'s NER of 1000 A is an assumption: SEC\'s public specification leaves its value blank, and another schedule reads "Solidly" for a mobile substation.'),
  share: T('حصة التيار s = 100 % حدّ أعلى؛ الباقي يعود عبر شاشات الكابل (بلا ممانعة في النموذج).', 'The share s = 100 % is an upper bound; the rest returns through the cable screens (without impedance in the model).'),
  loop: T('قطب المحطة جزء من حلقة العطل في النموذج: 3I_0 = 3E/|Z1 + Z2 + Z0 + 3s·R_E|.', 'The substation electrode is part of the fault loop in the model: 3I_0 = 3E/|Z1 + Z2 + Z0 + 3s·R_E|.'),
  hemi: T('النموذج نصف كرة في تربة متجانسة؛ القطب الحقيقي قضبان وموصلات، وشبكة تأريض المحطة تسطّح الجهد حولها.', 'The model is a hemisphere in uniform soil; a real electrode is rods and conductors, and a substation earthing grid flattens the voltage around it.'),
  reach: T('مدى 1 m اصطلاح المعايير لحساب اللمس والخطوة؛ المختبر يحسب الجهود ولا يحكم عليها.', 'The 1 m reach is the standards\' convention for touch and step; the lab computes the voltages and does not judge them.'),
  table: T('قيم SEC للقضبان من جدول منشور، والطريقة وراءه غير مذكورة؛ صيغة Dwight تقدير من المعادلة.', 'SEC\'s rod values come from a published table whose method is not stated; Dwight\'s formula is an estimate from the equation.'),
  general: T('إجراء عام تعليمي - اتبع تعليمات جهة عملك وتصريح العمل.', 'A general teaching procedure - follow your employer\'s instructions and the permit to work.'),
};

export const HOWTO: Text[] = [
  T('اجمع المدخلات: تيار العطل الأرضي من دراسة القصر، ومقاومة القطب من قياس التأريض، ومقاومية التربة من مسح الموقع، ومقاس القضيب وحدود المقاومة من مواصفة التأريض.', 'Collect the inputs: the earth-fault current from the fault study; the electrode resistance from the earth-resistance test; the soil resistivity from the site survey; the rod size and the resistance limits from the earthing specification.'),
  T('احسب التيار الداخل إلى القطب ثم ارتفاع جهد الأرض (الموضوع 1).', 'Compute the current into the electrode, then the earth potential rise (topic 1).'),
  T('احسب جهد سطح الأرض حول القطب وجهدي اللمس والخطوة (الموضوع 2).', 'Compute the ground-surface voltage around the electrode and the touch and step voltages (topic 2).'),
  T('قدّر مقاومة القضبان مقابل حدّ المقاومة (الموضوع 3).', 'Estimate the rod resistance against the resistance limit (topic 3).'),
  T('قبل أي عمل على موصلات التأريض اتبع الموضوع 4 وإجراء جهة عملك.', 'Before any work on earth leads, follow topic 4 and your employer\'s procedure.'),
  T('قارن الجهود بالمعيار الذي تعتمده جهة عملك؛ هذا المختبر لا يحكم عليها.', 'Compare the voltages with the criterion your employer uses; this lab does not judge them.'),
];

/** Intros of the worked examples (rule 4: the inputs block carries every number; the intro only says what is asked). */
export const WORKED = {
  e1: T('كل الخطوات محلولة لك؛ افتحها واحدة بعد أخرى بزر «الخطوة التالية».', 'Every step is worked for you; open them one by one with «Next step».'),
  e2: T('الخطوة الأخيرة عليك.', 'The last step is yours.'),
  e3: T('كل الخطوات عليك.', 'Every step is yours.'),
};
