import type { Text } from '../kit/teach';
import type { Sym, FormulaDef } from '../kit/template';

/**
 * The teaching template's data for the IDMT and grading lab (docs/TEACHING-RULES.md, D-097, D-099): every symbol with its
 * meaning, unit, how it is obtained and its usual source; every formula in symbols only, built one term at a time; the
 * topics of «افهم» with their transition lines and case cards; the how-to-use summary. No key of C1-C7 or Q1-Q3 here
 * (METHOD M8; the unit test lists them): the prose that states a key stays in strings.ts and waits for its item.
 */
const T = (ar: string, en: string): Text => ({ ar, en });

export const OVERVIEW = T(
  'كيف يقرّر مرحّل زيادة التيار بزمن عكسي (IDMT) متى يفصل، وكيف يُنسَّق مرحّلان على مغذٍّ واحد: معادلة منحنى IEC ونسخها، ثم ضبط مرحّل التفرّع تحت مرحّل المغذّي (الحمل، والاندفاع، وزمن حماية الجهد المنخفض)، ثم هامش التنسيق عند أقصى تيار عطل مارّ، ثم منحنيان مختلفا الشكل. «جرّب» يبني السلسلة ويريك الزمن على المنحنى بأرقام تتوقّعها أولًا، و«افهم» يجمع المعادلات والأمثلة وتمارين التنسيق، و«تحقّق» يختبرك.',
  'How an inverse-time (IDMT) overcurrent relay decides when to trip, and how two relays on one feeder are graded: the IEC curve formula and its variants, then the settings of a tee-off relay under the feeder relay (load, inrush, the LV protection\'s time), then the grading margin at the maximum through-fault, then two curves of different shapes. «Try» builds the chain and shows the time on the curve with numbers you predict first, «Understand» gathers the formulas, the worked examples and the grading exercises, «Check» tests you.',
);

const sym = (id: string, tex: string, show: string, m: Text, unit: string, how: Sym['how'], src: Sym['src'], from?: Text): Sym => ({ id, tex, show, m, unit, how, src, from });

export const SYMS: Sym[] = [
  sym('I', 'I', 'I', T('التيار الذي يراه المرحّل (تيار العطل في الطور)', 'The current the relay sees (the fault current in the phase)'), 'A', 'calculated', ['study'], T('من دراسة القصر (مختبر القصر) أو من اللعبة', 'from the fault study (the short-circuit lab) or from the game')),
  sym('Is', 'I_s', 'I_s', T('تيار الضبط: يبدأ المنحنى فوقه', 'Setting current: the curve starts above it'), 'A', 'chosen', ['settings']),
  sym('M', 'M', 'M', T('مضاعف الضبط: كم مرة يزيد I على I_s', 'Multiple of setting: how many times I exceeds I_s'), '', 'calculated', ['lab']),
  sym('Mmax', 'M_{max}', 'M_max', T('سقف مضاعف الضبط: فوقه يبقى الزمن ثابتًا', 'Cap of the multiple: above it the time stays constant'), '', 'given', ['manual'], T('اصطلاح مصنّعين في دليل المرحّل، وليس جزءًا من معادلة IEC؛ 20 في هذا المختبر', 'a maker convention in the relay manual, not part of the IEC formula; 20 in this lab')),
  sym('Mc', "M'", 'M′', T('مضاعف الضبط بعد السقف', 'The multiple after the cap'), '', 'calculated', ['lab']),
  sym('TMS', '\\mathrm{TMS}', 'TMS', T('مضاعف ضبط الزمن: يزيح المنحنى كله في الزمن؛ بلا وحدة', 'Time multiplier setting: slides the whole curve in time; no unit'), '', 'chosen', ['settings']),
  sym('k', 'k', 'k', T('ثابت منحنى IEC (يحدّد بطء المنحنى)', 'IEC curve constant (sets how slow the curve is)'), 's', 'constant', ['standard'], T('IEC 60255-151، حسب نوع المنحنى', 'IEC 60255-151, by curve type')),
  sym('alpha', '\\alpha', 'α', T('أسّ منحنى IEC (يحدّد انحناءه)', 'IEC curve exponent (sets its shape)'), '', 'constant', ['standard'], T('IEC 60255-151، حسب نوع المنحنى', 'IEC 60255-151, by curve type')),
  sym('t', 't', 't', T('زمن تشغيل المرحّل عند التيار المكتوب بين القوسين', 'Relay operating time at the current written in brackets'), 's', 'calculated', ['lab']),
  sym('tcb', 't_{CB}', 't_CB', T('زمن فتح القاطع بعد أمر الفصل', 'Breaker opening time after the trip command'), 's', 'given', ['datasheet']),
  sym('tc', 't_c', 't_c', T('زمن إزالة العطل: المرحّل ثم القاطع', 'Fault clearing time: the relay, then the breaker'), 's', 'calculated', ['lab']),
  sym('In', 'I_n', 'I_n', T('التيار المقنّن للمحوّل على جهة 13.8 kV', 'Transformer rated current on the 13.8 kV side'), 'A', 'calculated', ['nameplate'], T('I_n = S_r/(√3·U_r) من لوحة بيانات المحوّل (مختبر حماية المحوّل)', 'I_n = S_r/(√3·U_r) from the transformer nameplate (the transformer protection lab)')),
  sym('mL', 'm_L', 'm_L', T('هامش تيار الضبط فوق التيار المقنّن (يترك الحمل الزائد المسموح)', 'Margin of the setting above rated current (leaves room for the allowed overload)'), '', 'assumed', ['settings', 'assumption'], T('قاعدة ضبط شائعة؛ هنا 1.5، استبدلها بقاعدة شركة التوزيع', 'a common setting rule; 1.5 here, replace it with the utility\'s rule')),
  sym('kinr', 'k_{inr}', 'k_inr', T('مضاعف تيار الاندفاع عند نقطة الاختيار (مرّات I_n)', 'Inrush multiple at the selection point (times I_n)'), '', 'given', ['manual'], T('دليل المصنّع؛ يُقرأ مع زمنه t_inr', 'the maker\'s guide; read with its time t_inr')),
  sym('tinr', 't_{inr}', 't_inr', T('زمن نقطة الاندفاع التي يجب ألا يفصل عندها المرحّل', 'Time of the inrush point the relay must not trip at'), 's', 'given', ['manual']),
  sym('ILV', 'I_{LV}', 'I_LV', T('أقصى تيار عطل على أطراف الجهد المنخفض كما يُرى على جهة 13.8 kV', 'Maximum fault current at the LV terminals as seen on the 13.8 kV side'), 'A', 'calculated', ['study'], T('الحالة القصوى IEC 60909 (مختبر القصر، الشاشة 3)', 'the IEC 60909 maximum case (the short-circuit lab, screen 3)')),
  sym('tLV', 't_{LV}', 't_LV', T('الزمن الذي يُترك لحماية الجهد المنخفض قبل أن يفصل مرحّل التفرّع', 'Time left for the LV protection before the tee-off relay trips'), 's', 'assumed', ['settings', 'assumption'], T('زمن قاطع الجهد المنخفض مع هامش؛ قيمة هذا المختبر افتراض', 'the LV breaker\'s time plus a margin; this lab\'s value is an assumption')),
  sym('Imax', 'I_{max}', 'I_max', T('أقصى تيار عطل يمكن أن يمرّ بالمرحّل الأدنى', 'Largest fault current that can pass the lower relay'), 'A', 'calculated', ['study'], T('الحالة القصوى IEC 60909: c = 1.1 ومقاومة الكابل عند 20 °C (مختبر القصر)', 'the IEC 60909 maximum case: c = 1.1 and the cable resistance at 20 °C (the short-circuit lab)')),
  sym('tT', 't_T', 't_T', T('زمن تشغيل مرحّل التفرّع T', 'Operating time of the tee-off relay T'), 's', 'calculated', ['lab']),
  sym('tF', 't_F', 't_F', T('زمن تشغيل مرحّل المغذّي F', 'Operating time of the feeder relay F'), 's', 'calculated', ['lab']),
  sym('CTI', '\\mathrm{CTI}', 'CTI', T('هامش التنسيق: يغطّي فتح القاطع وتجاوز المرحّل والأخطاء', 'Grading margin: covers breaker opening, relay overtravel and errors'), 's', 'chosen', ['settings'], T('ممارسة الضبط؛ المدى المنشور 0.2 إلى 0.4 s', 'setting practice; the published range is 0.2 to 0.4 s')),
  sym('tF1', 't_{F1}', 't_F1', T('زمن F عند I_max لكل وحدة TMS', 'F\'s time at I_max per unit TMS'), 's', 'calculated', ['lab'], T('t_F1 = k/(M′^α − 1) بمضاعف F عند I_max', 't_F1 = k/(M′^α − 1) with F\'s multiple at I_max')),
  sym('TMSF', '\\mathrm{TMS}_F', 'TMS_F', T('مضاعف ضبط الزمن لمرحّل المغذّي F', 'Time multiplier setting of the feeder relay F'), '', 'chosen', ['settings'], T('يُقرّب إلى الأعلى إلى خطوة المرحّل (0.025 هنا)', 'rounded up to the relay\'s step (0.025 here)')),
];

const st = (s: string, ar: string, en: string) => ({ sym: s, say: T(ar, en) });
export const FORMULAS: Record<string, FormulaDef> = {
  m: { id: 'm', name: T('مضاعف الضبط', 'Multiple of setting'), syms: ['M', 'I', 'Is'], steps: [
    st('M', 'ما نحسبه: كم مرة فوق الضبط.', 'What we compute: how many times above the setting.'),
    st('I', 'التيار الذي يراه المرحّل…', 'The current the relay sees…'),
    st('Is', '…مقسومًا على تيار الضبط من جدول الضبط.', '…divided by the setting current from the setting sheet.'),
  ] },
  mc: { id: 'mc', name: T('سقف المضاعف', 'The cap on the multiple'), syms: ['Mc', 'M', 'Mmax'], steps: [
    st('Mc', 'ما نستعمله في المعادلة: المضاعف بعد السقف.', 'What the formula uses: the multiple after the cap.'),
    st('M', 'المضاعف المحسوب…', 'The computed multiple…'),
    st('Mmax', '…أو السقف من دليل المرحّل، أيهما أصغر.', '…or the cap from the relay manual, whichever is smaller.'),
  ] },
  t: { id: 't', name: T('منحنى IEC للزمن العكسي', 'IEC inverse-time curve'), syms: ['t', 'TMS', 'k', 'Mc', 'alpha'], steps: [
    st('t', 'ما نحسبه: زمن تشغيل المرحّل.', 'What we compute: the relay operating time.'),
    st('TMS', 'مضاعف ضبط الزمن يزيح المنحنى كله؛ يُختار في جدول الضبط.', 'The time multiplier slides the whole curve; chosen in the setting sheet.'),
    st('k', 'ثابت المنحنى من المعيار.', 'The curve constant from the standard.'),
    st('Mc', 'المضاعف بعد السقف…', 'The multiple after the cap…'),
    st('alpha', '…مرفوعًا إلى أسّ المنحنى؛ وطرح 1 يجعل الزمن لا نهائيًا عند الضبط نفسه.', '…raised to the curve exponent; subtracting 1 makes the time infinite at the setting itself.'),
  ] },
  tc: { id: 'tc', name: T('زمن إزالة العطل', 'Fault clearing time'), syms: ['tc', 't', 'tcb'], steps: [
    st('tc', 'ما نحسبه: متى ينقطع التيار فعلًا.', 'What we compute: when the current actually stops.'),
    st('t', 'زمن المرحّل حتى أمر الفصل…', 'The relay time up to the trip command…'),
    st('tcb', '…ثم زمن فتح القاطع من ورقة بياناته.', '…then the breaker opening time from its datasheet.'),
  ] },
  is: { id: 'is', name: T('تيار الضبط فوق الحمل', 'Setting current above load'), syms: ['Is', 'mL', 'In'], steps: [
    st('Is', 'ما نختاره: تيار ضبط مرحّل التفرّع.', 'What we choose: the tee-off relay\'s setting current.'),
    st('mL', 'هامش يترك الحمل الزائد المسموح…', 'A margin that leaves room for the allowed overload…'),
    st('In', '…فوق التيار المقنّن للمحوّل.', '…above the transformer\'s rated current.'),
  ] },
  inr: { id: 'inr', name: T('ترك الاندفاع يمرّ', 'Riding through inrush'), syms: ['t', 'kinr', 'In', 'tinr'], steps: [
    st('t', 'زمن المرحّل…', 'The relay time…'),
    st('kinr', '…عند تيار الاندفاع: مضاعف من دليل المصنّع…', '…at the inrush current: a multiple from the maker\'s guide…'),
    st('In', '…مضروبًا في التيار المقنّن…', '…times the rated current…'),
    st('tinr', '…يجب أن يكون أطول من زمن نقطة الاندفاع.', '…must be longer than the time of the inrush point.'),
  ] },
  lv: { id: 'lv', name: T('ترك زمن لحماية الجهد المنخفض', 'Leaving time for the LV protection'), syms: ['t', 'ILV', 'tLV'], steps: [
    st('t', 'زمن المرحّل…', 'The relay time…'),
    st('ILV', '…عند أقصى عطل على أطراف الجهد المنخفض كما يُرى على 13.8 kV…', '…at the maximum LV-terminal fault as seen on 13.8 kV…'),
    st('tLV', '…لا يقلّ عن الزمن الذي تحتاجه حماية الجهد المنخفض.', '…is not shorter than the time the LV protection needs.'),
  ] },
  margin: { id: 'margin', name: T('شرط هامش التنسيق', 'Grading margin condition'), syms: ['tF', 'Imax', 'tT', 'CTI'], steps: [
    st('tF', 'زمن مرحّل المغذّي F، الأعلى…', 'The time of the feeder relay F, the upper one…'),
    st('Imax', '…عند أقصى تيار عطل يمرّ بالمرحّل الأدنى…', '…at the largest fault current through the lower relay…'),
    st('tT', '…ناقص زمن مرحّل التفرّع T عند التيار نفسه…', '…minus the time of the tee-off relay T at the same current…'),
    st('CTI', '…لا يقلّ عن هامش التنسيق.', '…is not less than the grading margin.'),
  ] },
  tms: { id: 'tms', name: T('أصغر TMS لمرحّل المغذّي', 'Smallest TMS of the feeder relay'), syms: ['TMSF', 'tT', 'CTI', 'tF1'], steps: [
    st('TMSF', 'ما نختاره: TMS لمرحّل F.', 'What we choose: the TMS of relay F.'),
    st('tT', 'زمن T عند I_max…', 'T\'s time at I_max…'),
    st('CTI', '…زائد الهامش: الزمن الذي يجب ألا يفصل F قبله…', '…plus the margin: the time F must not trip before…'),
    st('tF1', '…مقسومًا على زمن F لكل وحدة TMS عند التيار نفسه؛ ثم نقرّب إلى الأعلى.', '…divided by F\'s time per unit TMS at the same current; then we round up.'),
  ] },
};

/** Rule 2: the IEC inverse-time curves are one formula; each curve is a variant with its own k and α (IEC 60255-151). */
export const VARIANTS = {
  caption: T('منحنيات IEC 60255-151: المعادلة نفسها، ويتغيّر k (بالثواني) و α فقط', 'IEC 60255-151 curves: the same formula, only k (in s) and α change'),
  head: ['k', 'α'],
  rows: [
    { name: T('عكسي قياسي (SI)', 'Standard inverse (SI)'), v: ['0.14', '0.02'] },
    { name: T('عكسي جدًا (VI)', 'Very inverse (VI)'), v: ['13.5', '1'] },
    { name: T('عكسي للغاية (EI)', 'Extremely inverse (EI)'), v: ['80', '2'] },
    { name: T('عكسي طويل الزمن (LTI)', 'Long-time inverse (LTI)'), v: ['120', '1'] },
  ],
};

export const TOPICS = {
  curve: {
    title: T('منحنى الزمن العكسي', 'The inverse-time curve'),
    case: {
      title: T('حالة: مرحّل المغذّي في المحطة', 'Case: the feeder relay at the grid station'),
      scenario: T('عطل ثلاثي الأطوار على مغذٍّ 13.8 kV، ومرحّل المغذّي في محطة التحويل يعدّ الزمن حتى يفصل.', 'A three-phase fault on a 13.8 kV feeder; the feeder relay at the grid station times it until it trips.'),
      involved: T('تيار الضبط و TMS ونوع المنحنى من جدول الضبط، وثوابت المنحنى من المعيار، وسقف المضاعف من دليل المرحّل، وتيار العطل من دراسة القصر، وزمن فتح القاطع من ورقة بياناته.', 'The setting current, TMS and curve type from the setting sheet; the curve constants from the standard; the cap from the relay manual; the fault current from the fault study; the breaker opening time from its datasheet.'),
      decides: T('زمن تشغيل المرحّل وزمن إزالة العطل عند كل تيار عطل.', 'The relay operating time and the fault clearing time at each fault current.'),
    },
  },
  tee: {
    title: T('ضبط مرحّل التفرّع', 'Setting the tee-off relay'),
    bridge: T('عرفنا كيف يعطي المنحنى زمنًا لكل تيار. الآن نختار تيار الضبط و TMS لمرحّل أقرب إلى الحمل: مرحّل تفرّع يحمي محوّلًا.', 'We know how the curve gives a time for each current. Now we choose the setting current and TMS of a relay nearer the load: a tee-off relay that protects a transformer.'),
    case: {
      title: T('حالة: مرحّل على تفرّع محوّل', 'Case: a relay on a transformer tee-off'),
      scenario: T('محوّل 1500 kVA على تفرّع RMU على بعد 2 km من المحطة، له قاطع ومرحّل T بمنحنى SI.', 'A 1500 kVA transformer on an RMU tee-off 2 km from the station, with a breaker and a relay T on an SI curve.'),
      involved: T('التيار المقنّن من لوحة بيانات المحوّل، ومضاعف الاندفاع وزمنه من دليل المصنّع، وعطل الجهد المنخفض من دراسة القصر، والزمن الذي تحتاجه حماية الجهد المنخفض من جدول الضبط.', 'The rated current from the transformer nameplate; the inrush multiple and its time from the maker\'s guide; the LV fault from the fault study; the time the LV protection needs from the setting sheet.'),
      decides: T('تيار الضبط و TMS لمرحّل T: لا يفصل على الحمل ولا على الاندفاع، ويترك لحماية الجهد المنخفض زمنها.', 'The setting current and TMS of T: no trip on load or on inrush, and time left for the LV protection.'),
    },
  },
  grade: {
    title: T('التنسيق: هامش بين مرحّلين', 'Grading: a margin between two relays'),
    bridge: T('ضُبط T. مرحّل المغذّي F في المحطة يرى العطل نفسه، فيجب أن ينتظر T بهامش؛ نختار له TMS.', 'T is set. The feeder relay F at the station sees the same fault, so it must wait for T by a margin; we choose its TMS.'),
    case: {
      title: T('حالة: عطل على التفرّع', 'Case: a fault on the tee-off'),
      scenario: T('عطل على تفرّع المحوّل: يجب أن يفصل T، وأن ينتظر F في المحطة حتى لا ينقطع المغذّي كله.', 'A fault on the transformer tee-off: T must trip, and F at the station must wait so the whole feeder does not go dark.'),
      involved: T('أقصى تيار عطل مارّ من الحالة القصوى في دراسة القصر، وضبط T من الموضوع 2، ومنحنى F وتيار ضبطه من جدول الضبط، وهامش التنسيق من ممارسة الضبط.', 'The maximum through-fault from the maximum case of the fault study; T\'s settings from topic 2; F\'s curve and setting current from the setting sheet; the grading margin from setting practice.'),
      decides: T('أصغر TMS لمرحّل F يحقّق هامش التنسيق.', 'The smallest TMS of F that keeps the grading margin.'),
    },
  },
  mixed: {
    title: T('منحنيان مختلفا الشكل', 'Two curves of different shapes'),
    bridge: T('في الموضوع 3 كان للمرحّلين منحنى SI نفسه. ماذا لو اختلف شكل منحنى T؟', 'In topic 3 both relays had the same SI curve. What if T\'s curve has another shape?'),
    case: {
      title: T('حالة: مرحّل تفرّع بمنحنى EI', 'Case: a tee-off relay on an EI curve'),
      scenario: T('يُضبط T على منحنى عكسي للغاية (EI)، ويبقى F على SI.', 'T is set to an extremely inverse (EI) curve, while F stays on SI.'),
      involved: T('المنحنيان وضبطاهما، وأقصى تيار عطل مارّ، وهامش التنسيق.', 'Both curves and their settings, the maximum through-fault, and the grading margin.'),
      decides: T('هل يبقى TMS لمرحّل F من الموضوع 3 صالحًا حين يختلف شكل منحنى T.', 'Whether the TMS of F from topic 3 still holds when T\'s curve has another shape.'),
    },
  },
};

export const NOTES = {
  cap: T('سقف المضاعف M_max اصطلاح مصنّعين وليس جزءًا من معادلة IEC؛ هذا المختبر يأخذه 20، كما في أدلة المرحّلات المذكورة في مصدره (PR-05). اقرأ قيمة مرحّلك في دليله.', 'The cap M_max is a maker convention, not part of the IEC formula; this lab takes it as 20, as the relay manuals behind its source do (PR-05). Read your relay\'s value in its manual.'),
  tcb: T('زمن فتح القاطع في هذا المختبر 0.06 s (قيمة اللعبة)؛ استعمل ورقة بيانات القاطع الفعلي.', 'The breaker opening time in this lab is 0.06 s (the game\'s value); use the actual breaker\'s datasheet.'),
  ieee: T('منحنيات IEEE (C37.112) تستعمل معادلة أخرى ومضاعفًا اسمه TD؛ لا تخلط ثوابتها بثوابت IEC (انظر «للمتقدمين»).', 'IEEE curves (C37.112) use another formula and a multiplier called TD; never mix their constants with IEC ones (see «Going further»).'),
  teeRules: T('قيم هذا المختبر لمرحّل التفرّع: m_L = 1.5، و k_inr = 12 خلال t_inr = 0.1 s، و t_LV = 0.4 s. هي قواعد شائعة لا قيم شركة توزيع بعينها؛ استبدلها بقواعدك.', 'This lab\'s tee-off rules: m_L = 1.5, k_inr = 12 for t_inr = 0.1 s, and t_LV = 0.4 s. They are common rules, not a particular utility\'s; replace them with yours.'),
  ilv: T('I_LV هنا للحالة القصوى مع معامل تصحيح المحوّل K_T (IEC 60909)، فهو أكبر تيار يمكن أن يراه T من عطل خلف المحوّل.', 'I_LV here is the maximum case with the transformer correction factor K_T (IEC 60909), the largest current T can see from a fault behind the transformer.'),
  hypo: T('اللعبة ليس فيها مرحّل على التفرّعات (مفاتيح ومصاهر)؛ مرحّل T في هذا المختبر افتراضي لتمرين التنسيق.', 'The game has no relay on its tee-offs (switches and fuses); relay T in this lab is hypothetical, for the grading exercise.'),
  cti: T('هامش التنسيق في هذا المختبر 0.3 s، داخل المدى المنشور 0.2 إلى 0.4 s؛ مرحّلات رقمية وقواطع أسرع تسمح بهامش أصغر.', 'The grading margin in this lab is 0.3 s, inside the published range of 0.2 to 0.4 s; numerical relays and faster breakers allow a smaller one.'),
  round: T('قرّب TMS إلى الأعلى دائمًا إلى خطوة المرحّل: التقريب إلى الأسفل يُنقص الهامش تحت CTI.', 'Always round TMS up to the relay\'s step: rounding down takes the margin below CTI.'),
};

export const HOWTO: Text[] = [
  T('اجمع المدخلات: نوع المنحنى و I_s و TMS من جدول الضبط، و k و α من IEC 60255-151، و M_max من دليل المرحّل، وتيارات العطل من دراسة القصر، و t_CB من ورقة بيانات القاطع.', 'Collect the inputs: the curve type, I_s and TMS from the setting sheet, k and α from IEC 60255-151, M_max from the relay manual, the fault currents from the fault study, t_CB from the breaker datasheet.'),
  T('لزمن عند تيار واحد: M ثم M′ ثم t ثم t_c = t + t_CB (الموضوع 1، الشاشة 2).', 'For the time at one current: M, then M′, then t, then t_c = t + t_CB (topic 1, screen 2).'),
  T('اضبط المرحّل الأدنى أولًا: I_s ≥ m_L·I_n، ثم TMS يترك الاندفاع ويترك t_LV لحماية الجهد المنخفض (الموضوع 2).', 'Set the lower relay first: I_s ≥ m_L·I_n, then a TMS that rides through inrush and leaves t_LV for the LV protection (topic 2).'),
  T('نسّق المرحّل الأعلى عند I_max من الحالة القصوى: TMS_F ≥ (t_T + CTI)/t_F1، مقرّبًا إلى الأعلى (الموضوع 3).', 'Grade the upper relay at I_max from the maximum case: TMS_F ≥ (t_T + CTI)/t_F1, rounded up (topic 3).'),
  T('لمنحنيين مختلفي الشكل، اتبع الموضوع 4.', 'For two curves of different shapes, follow topic 4.'),
  T('اكتب كل قيمة مع مصدرها؛ وكل ما هو افتراض هنا استبدله بقيمة من مستند حقيقي قبل أن تعتمد عليه.', 'Write every value with its source; replace every assumption here with a value from a real document before you rely on it.'),
];

/** Intros of the worked examples (rule 4: the inputs block carries every number; the intro only says what is asked). */
export const WORKED = {
  all: T('كل الخطوات محلولة لك؛ افتحها واحدة بعد أخرى بزر «الخطوة التالية».', 'Every step is worked for you; open them one by one with «Next step».'),
  grade: T('الخطوات الثلاث الأخيرة عليك: اكتب القيمة ثم تحقّق.', 'The last three steps are yours: type the value, then check.'),
};
