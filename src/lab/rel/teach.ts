import type { Text } from '../kit/teach';
import type { Sym, FormulaDef } from '../kit/template';

/**
 * The teaching template's data for the reliability and FLISR lab (docs/TEACHING-RULES.md, D-097, D-101). A predict-first
 * lab with an opening chain: a topic's prose, formulas, notes and worked examples wait for its screen. What is open before
 * the screens (overview, the symbols' printed forms and the meanings without `wait`, topic titles, transition lines, case
 * cards, how-to-use) holds no key: not who goes off (C1), not the 5 min threshold or "momentary" (C3, Q2), not which
 * index the extra breaker lowers (C4) or what CAIDI does (C6), not where the FPIs put the fault (C7), how A1 returns (C8)
 * or what the capacity check decides (C10). No sentence restates the fix of a chain step that waits (the unit test uses
 * CHAIN_REL as the oracle). MAIFI is named only inside topic 2, which waits: its printed name answers C3 (decision D-101).
 */
const T = (ar: string, en: string): Text => ({ ar, en });

export const OVERVIEW = T(
  'كيف تعود التغذية بعد عطل في كابل على حلقة جهد متوسط، وكيف تقيس شركات التوزيع ذلك: عطل واحد (من ينقطع ومدة انقطاعه)، ثم سنة من الأعطال (مؤشرات الموثوقية السنوية)، ثم تحديد موقع العطل وعزله واستعادة التغذية آليًا (FLISR). «جرّب» يطلب منك أن تتوقّع في كل شاشة أولًا، و«افهم» يجمع المعادلات والأمثلة المحلولة بعد كل شاشة، و«تحقّق» يختبرك.',
  'How supply comes back after a fault on a cable of an MV ring, and how distribution utilities measure it: one fault (who loses supply and for how long), then a year of faults (the yearly reliability indices), then automatic fault location, isolation and service restoration (FLISR). «Try» asks you to predict on each screen first, «Understand» gathers the formulas and worked examples after each screen, «Check» tests you.',
);

const sym = (id: string, tex: string, show: string, m: Text, unit: string, how: Sym['how'], src: Sym['src'], from?: Text, wait?: number | number[]): Sym => ({ id, tex, show, m, unit, how, src, from, wait });
const LOG = T('سجل الانقطاعات: زمن العطل وزمن عودة كل مجموعة', 'the outage log: the time of the fault and the time each group came back');

export const SYMS: Sym[] = [
  sym('Ni', 'N_i', 'N_i', T('عدد مشتركي المجموعة i: مشتركون انقطعوا معًا وعادوا معًا', 'Customers of group i: customers who lost supply together and came back together'), '', 'given', ['records'], T('سجل المشتركين لكل وحدة RMU', 'the customer register, per RMU')),
  sym('ri', 'r_i', 'r_i', T('مدة انقطاع المجموعة i: من لحظة العطل حتى عودة تغذيتها', 'Interruption time of group i: from the fault until its supply returns'), 'min', 'measured', ['records'], LOG),
  sym('ts', 't_s', 't_s', T('الحدّ بين الانقطاع المستمر والانقطاع اللحظي في IEEE 1366: 5 min', 'The line between a sustained and a momentary interruption in IEEE 1366: 5 min'), 'min', 'constant', ['standard'], T('IEEE 1366 (عبر LBNL 2018)', 'IEEE 1366 (via LBNL 2018)'), 1),
  sym('CMI', '\\mathrm{CMI}', 'CMI', T('دقائق انقطاع المشتركين: مجموع N_i·r_i للانقطاعات المستمرة (r_i > t_s)', 'Customer minutes interrupted: the sum of N_i·r_i over the sustained interruptions (r_i > t_s)'), 'customer·min', 'calculated', ['lab'], T('الموضوع 1', 'topic 1'), 1),
  sym('Pi', 'P_i', 'P_i', T('متوسط حمل المجموعة i أثناء انقطاعها', 'Average load of group i while it is off'), 'kW', 'calculated', ['records'], T('من تيارها وجهد الشبكة ومعامل القدرة (الموضوع 1)', 'from its current, the network voltage and the power factor (topic 1)')),
  sym('Un', 'U_n', 'U_n', T('الجهد الاسمي بين خطوط شبكة الجهد المتوسط', 'Nominal line-to-line voltage of the MV network'), 'kV', 'given', ['sld']),
  sym('Ii', 'I_i', 'I_i', T('تيار حمل المجموعة i قبل العطل', 'Load current of group i before the fault'), 'A', 'measured', ['records'], T('قراءة SCADA لتيار الوحدة', 'the SCADA reading of the unit\'s current')),
  sym('PF', '\\mathrm{PF}', 'PF', T('معامل القدرة للحمل (متأخر)', 'Power factor of the load (lagging)'), '', 'measured', ['records'], T('عدّاد المغذّي؛ 0.85 في هذا المختبر', 'the feeder\'s meter; 0.85 in this lab')),
  sym('ENS', '\\mathrm{ENS}', 'ENS', T('الطاقة غير المغذّاة: الطاقة التي لم تصل إلى المشتركين أثناء الانقطاع', 'Energy not supplied: the energy that did not reach the customers during the interruption'), 'kWh', 'calculated', ['lab'], T('الموضوع 1', 'topic 1')),
  sym('NT', 'N_T', 'N_T', T('كل المشتركين الذين يخدمهم النظام، انقطعوا أو لم ينقطعوا', 'Every customer the system serves, interrupted or not'), '', 'given', ['records'], T('سجل المشتركين', 'the customer register'), 2),
  sym('SAIDI', '\\mathrm{SAIDI}', 'SAIDI', T('متوسط دقائق الانقطاع المستمر لكل مشترك مخدوم في السنة', 'Average sustained interruption minutes per customer served, in a year'), 'min', 'calculated', ['standard'], T('تعريف IEEE 1366، من سجل الانقطاعات (الموضوع 2)', 'the IEEE 1366 definition, from the outage log (topic 2)'), [1, 2]),
  sym('SAIFI', '\\mathrm{SAIFI}', 'SAIFI', T('متوسط عدد الانقطاعات المستمرة لكل مشترك مخدوم في السنة', 'Average number of sustained interruptions per customer served, in a year'), '', 'calculated', ['standard'], T('تعريف IEEE 1366، من سجل الانقطاعات (الموضوع 2)', 'the IEEE 1366 definition, from the outage log (topic 2)'), [1, 2]),
  sym('CAIDI', '\\mathrm{CAIDI}', 'CAIDI', T('متوسط مدة الانقطاع المستمر لكل مشترك انقطع', 'Average sustained interruption time per customer interrupted'), 'min', 'calculated', ['standard'], T('تعريف IEEE 1366 (الموضوع 2)', 'the IEEE 1366 definition (topic 2)'), [1, 2]),
  sym('IF', 'I_F', 'I_F', T('تيار رأس المغذّي الآخر قبل إغلاق نقطة الفتح', 'Head current of the other feeder before the open point closes'), 'A', 'measured', ['records'], T('قراءة SCADA عند قاطع المغذّي', 'the SCADA reading at the feeder breaker')),
  sym('Ij', 'I_j', 'I_j', T('تيار حمل الوحدة j من الوحدات التي بعد الكابل المعزول', 'Load current of unit j among the units past the isolated cable'), 'A', 'measured', ['records'], T('قراءة SCADA لتيار الوحدة', 'the SCADA reading of the unit\'s current')),
  sym('IT', 'I_T', 'I_T', T('تيار رأس المغذّي الآخر إن نُقلت إليه هذه الوحدات', 'Head current of the other feeder if these units moved onto it'), 'A', 'calculated', ['lab'], T('الموضوع 3', 'topic 3'), 3),
  sym('Iz', 'I_z', 'I_z', T('حدّ تيار كابل المغذّي الآخر', 'Current rating of the other feeder\'s cable'), 'A', 'given', ['datasheet', 'planning'], T('ورقة بيانات الكابل وظروف تمديده (3×300 Al: 300 A)', 'the cable datasheet and its laying conditions (3×300 Al: 300 A)')),
  sym('dI', '\\Delta I', 'ΔI', T('ما يبقى من حدّ الكابل بعد النقل: I_z − I_T', 'What is left of the cable rating after the transfer: I_z − I_T'), 'A', 'calculated', ['lab'], T('الموضوع 3', 'topic 3'), 3),
];

const st = (s: string, ar: string, en: string) => ({ sym: s, say: T(ar, en) });
export const FORMULAS: Record<string, FormulaDef> = {
  cmi: { id: 'cmi', name: T('دقائق انقطاع المشتركين', 'Customer minutes interrupted'), syms: ['CMI', 'Ni', 'ri'], steps: [
    st('CMI', 'ما نحسبه: دقائق انقطاع المشتركين.', 'What we compute: the customer minutes interrupted.'),
    st('Ni', 'لكل مجموعة: عدد مشتركيها…', 'For each group: its customers…'),
    st('ri', '…في مدة انقطاعها، ثم نجمع على كل المجموعات.', '…times its interruption time, summed over every group.'),
  ] },
  p: { id: 'p', name: T('حمل المجموعة من تيارها', 'A group\'s load from its current'), syms: ['Pi', 'Un', 'Ii', 'PF'], steps: [
    st('Pi', 'ما نحسبه: متوسط حمل المجموعة.', 'What we compute: the group\'s average load.'),
    st('Un', '√3 في الجهد بين الخطوط…', '√3 times the line-to-line voltage…'),
    st('Ii', '…في تيار المجموعة…', '…times the group\'s current…'),
    st('PF', '…في معامل القدرة.', '…times the power factor.'),
  ] },
  ens: { id: 'ens', name: T('الطاقة غير المغذّاة', 'Energy not supplied'), syms: ['ENS', 'Pi', 'ri'], steps: [
    st('ENS', 'ما نحسبه: الطاقة التي لم تصل.', 'What we compute: the energy that did not arrive.'),
    st('Pi', 'لكل مجموعة: حملها…', 'For each group: its load…'),
    st('ri', '…في مدة انقطاعها بالدقائق، على 60 لتصير ساعات.', '…times its interruption time in minutes, over 60 to make hours.'),
  ] },
  saidi: { id: 'saidi', name: T('مؤشر مدة الانقطاع SAIDI', 'Duration index SAIDI'), syms: ['SAIDI', 'CMI', 'NT'], steps: [
    st('SAIDI', 'ما نحسبه: دقائق الانقطاع لكل مشترك مخدوم.', 'What we compute: interruption minutes per customer served.'),
    st('CMI', 'دقائق انقطاع المشتركين في السنة…', 'The year\'s customer minutes interrupted…'),
    st('NT', '…على كل المشتركين المخدومين.', '…over every customer served.'),
  ] },
  saifi: { id: 'saifi', name: T('مؤشر تكرار الانقطاع SAIFI', 'Frequency index SAIFI'), syms: ['SAIFI', 'Ni', 'NT'], steps: [
    st('SAIFI', 'ما نحسبه: الانقطاعات المستمرة لكل مشترك مخدوم.', 'What we compute: sustained interruptions per customer served.'),
    st('Ni', 'مجموع المشتركين الذين انقطعوا انقطاعًا مستمرًا…', 'The sum of the customers with a sustained interruption…'),
    st('NT', '…على كل المشتركين المخدومين.', '…over every customer served.'),
  ] },
  caidi: { id: 'caidi', name: T('مؤشر متوسط المدة CAIDI', 'Average duration index CAIDI'), syms: ['CAIDI', 'SAIDI', 'SAIFI'], steps: [
    st('CAIDI', 'ما نحسبه: متوسط مدة الانقطاع لمن انقطع.', 'What we compute: the average interruption time of those interrupted.'),
    st('SAIDI', 'الدقائق لكل مشترك مخدوم…', 'The minutes per customer served…'),
    st('SAIFI', '…على الانقطاعات لكل مشترك مخدوم.', '…over the interruptions per customer served.'),
  ] },
  transfer: { id: 'transfer', name: T('تيار المغذّي الآخر بعد النقل', 'The other feeder\'s current after the transfer'), syms: ['IT', 'IF', 'Ij'], steps: [
    st('IT', 'ما نحسبه: تيار رأس المغذّي الآخر بعد النقل.', 'What we compute: the other feeder\'s head current after the transfer.'),
    st('IF', 'حمله قبل النقل…', 'Its load before the transfer…'),
    st('Ij', '…زائد أحمال الوحدات المنقولة إليه.', '…plus the loads of the units moved onto it.'),
  ] },
  fit: { id: 'fit', name: T('شرط النقل', 'The transfer condition'), syms: ['IT', 'Iz'], steps: [
    st('IT', 'تيار المغذّي الآخر بعد النقل…', 'The other feeder\'s current after the transfer…'),
    st('Iz', '…لا يتجاوز حدّ كابله.', '…stays within its cable rating.'),
  ] },
};

/** Rule 2: SAIFI and MAIFI share one form, Σ N_i / N_T; they differ in which interruptions count (topic 2, waits). */
export const FREQ_VARIANTS = {
  caption: T('مؤشرا التكرار شكل واحد، مجموع N_i على N_T، ويختلفان في الانقطاعات التي تُعدّ', 'The two frequency indices share one form, Σ N_i over N_T, and differ in which interruptions count'),
  head: ['r_i'],
  rows: [
    { name: T('SAIFI: الانقطاعات المستمرة', 'SAIFI: sustained interruptions'), v: ['r_i > t_s'] },
    { name: T('MAIFI: الانقطاعات اللحظية', 'MAIFI: momentary interruptions'), v: ['0 < r_i ≤ t_s'] },
  ],
};

export const TOPICS = {
  fault: {
    title: T('عطل واحد: من ينقطع وكم', 'One fault: who is off, for how long'),
    case: {
      title: T('حالة: عطل دائم في كابل على الحلقة ليلًا', 'Case: a permanent fault on a ring cable at night'),
      scenario: T('عطل دائم في أحد كابلات حلقة مفتوحة ليلًا، ثم تعود التغذية إلى المشتركين على مراحل.', 'A permanent fault hits one cable of an open ring at night; supply then comes back to the customers in stages.'),
      involved: T('المخطط أحادي الخط للحلقة، وعدد مشتركي كل وحدة RMU من سجل المشتركين، وأزمنة العودة من سجل الانقطاعات.', 'The ring\'s single-line diagram, the customers of each RMU from the customer register, and the restoration times from the outage log.'),
      decides: T('دقائق انقطاع المشتركين والطاقة غير المغذّاة لعطل واحد.', 'The customer minutes interrupted and the energy not supplied for one fault.'),
    },
  },
  year: {
    title: T('سنة من الأعطال: مؤشرات الموثوقية', 'A year of faults: the reliability indices'),
    bridge: T('الموضوع التالي: من عطل واحد إلى سنة كاملة من الأعطال على الحلقة نفسها.', 'Next: from one fault to a whole year of faults on the same ring.'),
    case: {
      title: T('حالة: سنة توضيحية على الحلقة نفسها', 'Case: an illustrative year on the same ring'),
      scenario: T('ستة أحداث في سنة واحدة على الحلقة، بثلاث طرق للاستعادة.', 'Six events in one year on the ring, under three restoration methods.'),
      involved: T('عدد المشتركين المخدومين من سجل المشتركين، ومشتركو كل حدث وأزمنته من سجل الانقطاعات.', 'The customers served from the customer register; each event\'s customers and times from the outage log.'),
      decides: T('أيّ تحسين ينفع الحلقة أكثر على مدى سنة.', 'Which improvement helps the ring most over a year.'),
    },
  },
  flisr: {
    title: T('FLISR: تحديد العطل وعزله واستعادة التغذية', 'FLISR: locating, isolating and restoring'),
    bridge: T('الموضوع التالي: كيف يجد المنطق الآلي العطل ويعزله ويعيد التغذية حوله.', 'Next: how automatic logic finds the fault, isolates it and restores supply around it.'),
    case: {
      title: T('حالة: عطل في ذروة الصيف على حلقة مؤتمتة', 'Case: a fault at the summer peak on an automated ring'),
      scenario: T('عطل في أحد كابلات المغذّي A في ذروة الصيف، وكل وحدة RMU على الحلقة مؤتمتة بمؤشرات مرور عطل ثلاثية الأطوار.', 'A fault on one of feeder A\'s cables at the summer peak; every RMU on the ring is automated with three-phase fault passage indicators.'),
      involved: T('إشارات مؤشرات مرور العطل وأوضاع المفاتيح من SCADA، وتيار رأس المغذّي الآخر من SCADA، وحدّ كابله من ورقة بياناته.', 'The fault passage indicators and the switch positions from SCADA, the other feeder\'s head current from SCADA, and its cable rating from the datasheet.'),
      decides: T('مكان العطل، وما يُفتح، وكم من التغذية يعود قبل الإصلاح.', 'Where the fault is, what to open, and how much supply can come back before the repair.'),
    },
  },
};

export const NOTES = {
  times: T('أزمنة الاستعادة في المختبر افتراض: زمن تحرك الفريق والتشغيل اليدوي وقراءة المؤشر قيم اللعبة (افتراضات)، وأزمنة التحكم عن بُعد والمنطق الآلي مختارة داخل المدى المنشور: الآلي أقل من دقيقة، والتحكم بتحقق المشغّل 5 min أو أكثر.', 'The lab\'s restoration times are assumptions: crew dispatch, manual operation and FPI reading are the game\'s values (assumptions), and the remote and automatic times are chosen inside the published ranges: automatic under one minute, operator-checked switching 5 min or more.'),
  ring: T('عدد المشتركين وأحمال الوحدات قيم توضيحية للتمرين، ليست بيانات SEC.', 'The customers and the unit loads are illustrative values for the exercise, not SEC data.'),
  year: T('سنة الأحداث الستة توضيحية: عدد الأعطال وأماكنها اختيار المختبر، لا إحصاءات منشورة.', 'The year of six events is illustrative: the number and places of the faults are the lab\'s choice, not published statistics.'),
  caidi: T('CAIDI وحده لا يحكم على الخدمة: حين تصير الانقطاعات القصيرة لحظية وتخرج من العدّ، يرتفع متوسط ما بقي.', 'CAIDI alone does not judge the service: when short interruptions become momentary and leave the count, the average of what remains rises.'),
  auto: T('أزمنة المنطق الآلي في المختبر (ثوانٍ لكل خطوة) افتراض داخل المدى المنشور «أقل من دقيقة».', 'The lab\'s automatic times (seconds per step) are an assumption inside the published range "under one minute".'),
  safe: T('بعد FLISR يبقى الكابل المعطوب معزولًا فقط. قبل أي عمل عليه: عزل مؤكد وقفل، والتحقق من انعدام الجهد، والتأريض من الطرفين، وتصريح عمل، حسب قواعد المشغّل.', 'After FLISR the faulted cable is only isolated. Before any work on it: confirmed isolation and locking, proving dead, earthing at both ends, and a permit to work, under the operator\'s rules.'),
};

export const HOWTO: Text[] = [
  T('اجمع المدخلات: مشتركي كل وحدة والمشتركين المخدومين من سجل المشتركين، وأزمنة الانقطاع من سجل الانقطاعات، والأحمال والتيارات من SCADA.', 'Collect the inputs: the customers of each unit and the customers served from the customer register; the interruption times from the outage log; the loads and currents from SCADA.'),
  T('لعطل واحد: احسب دقائق انقطاع المشتركين والطاقة غير المغذّاة (الموضوع 1).', 'For one fault: compute the customer minutes interrupted and the energy not supplied (topic 1).'),
  T('لسنة: احسب المؤشرات السنوية من السجلات نفسها (الموضوع 2).', 'For a year: compute the yearly indices from the same records (topic 2).'),
  T('لعطل مع FLISR: اتبع مراحل الموضوع 3.', 'For a fault with FLISR: follow the stages of topic 3.'),
  T('قبل أي عمل على كابل، اقرأ الموضوع 3 واتبع قواعد جهة عملك.', 'Before any work on a cable, read topic 3 and follow your employer\'s rules.'),
];

/** Intros of the worked examples (rule 4: the inputs block carries every number; the intro only says what is asked). */
export const WORKED = {
  e0: T('كل الخطوات محلولة لك؛ افتحها واحدة بعد أخرى بزر «الخطوة التالية».', 'Every step is worked for you; open them one by one with «Next step».'),
  e1: T('كل الخطوات محلولة لك؛ افتحها واحدة بعد أخرى بزر «الخطوة التالية».', 'Every step is worked for you; open them one by one with «Next step».'),
  e2: T('الخطوتان الثانية والرابعة عليك.', 'The second and fourth steps are yours.'),
  e3: T('كل الخطوات محلولة لك؛ افتحها واحدة بعد أخرى بزر «الخطوة التالية».', 'Every step is worked for you; open them one by one with «Next step».'),
};
