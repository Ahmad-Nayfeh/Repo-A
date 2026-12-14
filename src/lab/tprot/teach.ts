import type { Text } from '../kit/teach';
import type { Sym, FormulaDef } from '../kit/template';

/**
 * The teaching template's data for the transformer protection lab (docs/TEACHING-RULES.md, D-097): every symbol with
 * its meaning, unit, how it is obtained and its usual source document; every formula as symbols only, built one term at
 * a time; the topics of «افهم» with their transition lines and case cards; the how-to-use summary. No number here is a
 * key of a «جرّب», «افهم» or «تحقّق» item (METHOD M8): numbers live in the worked examples, which wait for their screen.
 */
const T = (ar: string, en: string): Text => ({ ar, en });

export const OVERVIEW = T(
  'كيف يُحمى محوّل التوزيع على تفرّع وحدة الحلقة الرئيسية (RMU): نبدأ من حدود المحوّل نفسه (تياره المقنّن، واندفاعه عند التشغيل، وتيار العطل الذي يمرّ فيه، والزمن الذي يتحمّله)، ثم نختار ما يفصله بين هذه الحدود: مصهرًا أو قاطعًا ومرحّلًا، ثم محوّل التيار الذي يغذّي المرحّل. «جرّب» يبني السلسلة ويريك كل كسر على منحنى، و«افهم» يجمع المعادلات والأمثلة، و«تحقّق» يختبرك.',
  'How a distribution transformer on a ring main unit (RMU) tee-off is protected: we start from the transformer\'s own limits (its rated current, its inrush at switch-on, the fault current through it and the time it withstands), then choose what disconnects it between those limits: a fuse, or a breaker and a relay, and then the current transformer (CT) that feeds the relay. «Try» builds the chain and shows each break on a curve, «Understand» gathers the formulas and worked examples, «Check» tests you.',
);

const sym = (id: string, tex: string, show: string, m: Text, unit: string, how: Sym['how'], src: Sym['src'], from?: Text): Sym => ({ id, tex, show, m, unit, how, src, from });

export const SYMS: Sym[] = [
  sym('Sr', 'S_r', 'S_r', T('القدرة المقنّنة للمحوّل', 'Transformer rated power'), 'kVA', 'given', ['nameplate', 'sld'], T('بالـ kVA في معادلة I_n، وبالـ MVA في معادلة I_tf لأنها تُقسم هناك على S″k', 'in kVA in the I_n formula; in MVA in the I_tf formula, where it is divided by S″k')),
  sym('Ur', 'U_r', 'U_r', T('الجهد المقنّن لجهة 13.8 kV (جهد الخط)', 'Rated voltage of the 13.8 kV side (line to line)'), 'kV', 'given', ['nameplate', 'sld']),
  sym('In', 'I_n', 'I_n', T('التيار المقنّن للمحوّل على جهة 13.8 kV', 'Transformer rated current on the 13.8 kV side'), 'A', 'calculated', ['lab'], T('من معادلة التيار المقنّن', 'from the rated-current formula')),
  sym('uk', 'u_k', 'u_k', T('جهد الممانعة للمحوّل، نسبة مئوية من جهده المقنّن؛ يُكتب في المعادلة كسرًا عشريًا', 'Transformer impedance (short-circuit) voltage, a percentage of its rated voltage; written as a decimal fraction in the formula'), '%', 'given', ['nameplate', 'test']),
  sym('Sk', "S''_k", 'S″k', T('مستوى القصر على قضيب 13.8 kV في محطة التحويل', 'Fault level at the 13.8 kV busbar of the grid station'), 'MVA', 'given', ['study']),
  sym('Itf', 'I_{tf}', 'I_tf', T('تيار عطل على أطراف الجهد المنخفض كما يُرى على جهة 13.8 kV', 'Fault current at the LV terminals as seen on the 13.8 kV side'), 'A', 'calculated', ['lab'], T('من معادلة تيار العطل المارّ', 'from the through-fault formula')),
  sym('kinr', 'k_{inr}', 'k_inr', T('مضاعف تيار الاندفاع عند نقطة الاختيار (مرّات I_n)', 'Inrush multiple at the selection point (times I_n)'), '', 'given', ['manual'], T('دليل اختيار المصاهر لدى المصنّع؛ يُقرأ مع زمنه t_inr', 'the fuse maker\'s selection guide; read with its time t_inr')),
  sym('tinr', 't_{inr}', 't_inr', T('زمن نقطة الاندفاع التي يجب ألا يفصل عندها الجهاز', 'Time of the inrush point the device must not trip at'), 's', 'given', ['manual']),
  sym('Iinr', 'I_{inr}', 'I_inr', T('تيار الاندفاع عند نقطة الاختيار', 'Inrush current at the selection point'), 'A', 'calculated', ['lab']),
  sym('tk', 't_k', 't_k', T('مدة تحمّل القصر المقنّنة للمحوّل', 'Rated short-circuit withstand duration of the transformer'), 's', 'constant', ['standard'], T('IEC 60076-5 (القدرة الحرارية على تحمّل القصر)', 'IEC 60076-5 (thermal ability to withstand a short circuit)')),
  sym('I', 'I', 'I', T('التيار الذي نفحص عنده (تيار يمرّ في المحوّل أو في المرحّل)', 'The current we check at (a current through the transformer or the relay)'), 'A', 'calculated', ['lab'], T('مثل I_tf أو تيار من دراسة القصر', 'such as I_tf, or a current from the fault study')),
  sym('tw', 't_w', 't_w', T('الزمن الذي يتحمّله المحوّل عند التيار I قبل التلف الحراري', 'Time the transformer withstands at current I before thermal damage'), 's', 'calculated', ['lab']),
  sym('t', 't', 't', T('زمن تشغيل المرحّل عند التيار I', 'Relay operating time at current I'), 's', 'calculated', ['lab']),
  sym('TMS', '\\mathrm{TMS}', 'TMS', T('مضاعف ضبط الزمن: يزيح المنحنى كله إلى الأعلى أو الأسفل', 'Time multiplier setting: slides the whole curve up or down'), '', 'chosen', ['settings']),
  sym('k', 'k', 'k', T('ثابت منحنى IEC (يحدّد بطء المنحنى)', 'IEC curve constant (sets how slow the curve is)'), 's', 'constant', ['standard'], T('IEC 60255-151، حسب نوع المنحنى (SI أو VI أو EI)', 'IEC 60255-151, by curve type (SI, VI or EI)')),
  sym('alpha', '\\alpha', 'α', T('أسّ منحنى IEC (يحدّد انحناءه)', 'IEC curve exponent (sets its shape)'), '', 'constant', ['standard'], T('IEC 60255-151، حسب نوع المنحنى', 'IEC 60255-151, by curve type')),
  sym('M', 'M', 'M', T('مضاعف الضبط: كم مرة يزيد التيار I على تيار الضبط', 'Multiple of setting: how many times the current I exceeds the setting'), '', 'calculated', ['lab'], T('M = I/I_s', 'M = I/I_s')),
  sym('Is', 'I_s', 'I_s', T('تيار الضبط للمرحلة المنخفضة (I>)', 'Setting current of the low stage (I>)'), 'A', 'chosen', ['settings']),
  sym('Ihs', 'I_{>>}', 'I>>', T('تيار الضبط العالي اللحظي', 'Instantaneous high-set current'), 'A', 'chosen', ['settings']),
  sym('mhs', 'm_{hs}', 'm_hs', T('هامش الضبط العالي فوق عطل الجهد المنخفض', 'High-set margin above the LV fault'), '', 'given', ['manual'], T('دليل تطبيق المرحّل لدى المصنّع', 'the relay maker\'s application guide')),
  sym('ALF', '\\mathrm{ALF}', 'ALF', T('معامل حدّ الدقة المقنّن لمحوّل التيار (الرقم بعد P في 5P10)', 'Rated accuracy limit factor of the CT (the number after P in 5P10)'), '', 'given', ['nameplate']),
  sym('ALFe', '\\mathrm{ALF}_{eff}', 'ALF_eff', T('معامل حدّ الدقة الفعلي مع الحِمل الموصول فعلًا', 'Effective accuracy limit factor with the burden actually connected'), '', 'calculated', ['lab']),
  sym('Rct', 'R_{CT}', 'R_CT', T('مقاومة ملف ثانوي محوّل التيار', 'CT secondary winding resistance'), 'Ω', 'measured', ['test']),
  sym('Sct', 'S_{ct}', 'S_ct', T('الحِمل المقنّن لمحوّل التيار', 'CT rated burden'), 'VA', 'given', ['nameplate']),
  sym('Isn', 'I_{sn}', 'I_sn', T('التيار الثانوي المقنّن لمحوّل التيار', 'CT rated secondary current'), 'A', 'given', ['nameplate']),
  sym('Rn', 'R_n', 'R_n', T('الحِمل المقنّن مكتوبًا كمقاومة', 'Rated burden written as a resistance'), 'Ω', 'calculated', ['lab']),
  sym('Srel', 'S_{rel}', 'S_rel', T('حِمل دخل المرحّل عند التيار الثانوي المقنّن', 'Relay input burden at the rated secondary current'), 'VA', 'given', ['manual', 'datasheet']),
  sym('Rw', 'R_w', 'R_w', T('مقاومة حلقة أسلاك الثانوي (الطول الكلي ذهابًا وإيابًا)', 'Resistance of the secondary wiring loop (the whole length, there and back)'), 'Ω', 'calculated', ['assumption'], T('من طول الحلقة ومقطع السلك في مخطط التوصيل، عند حرارة التشغيل؛ هنا حلقة نحاس 3 m بمقطع 4 mm² عند 75 °C (افتراض)', 'from the loop length and the wire section in the wiring drawing, at operating temperature; here a 3 m loop of 4 mm² copper at 75 °C (an assumption)')),
  sym('Rb', 'R_b', 'R_b', T('الحِمل الموصول فعلًا (المرحّل والأسلاك)', 'Burden actually connected (relay and wires)'), 'Ω', 'calculated', ['lab']),
  sym('Ipn', 'I_{pn}', 'I_pn', T('التيار الأولي المقنّن لمحوّل التيار (أول رقم في النسبة)', 'CT rated primary current (the first number of the ratio)'), 'A', 'given', ['nameplate', 'sld']),
  sym('Iacc', 'I_{acc}', 'I_acc', T('أعلى تيار أولي ينسخه محوّل التيار بدقة', 'Highest primary current the CT copies accurately'), 'A', 'calculated', ['lab']),
  sym('Ireq', 'I_{req}', 'I_req', T('التيار الذي يجب أن ينسخه محوّل التيار بدقة ليعمل المرحّل صحيحًا', 'Current the CT must copy accurately for the relay to work correctly'), 'A', 'calculated', ['lab']),
  sym('m1', 'm_1', 'm_1', T('مضاعف الضبط العالي في قاعدة مصنّع المرحّل لمحوّل التيار', 'Multiple of the high-set in the relay maker\'s CT rule'), '', 'assumed', ['manual', 'assumption']),
  sym('m2', 'm_2', 'm_2', T('مضاعف الضبط المنخفض في قاعدة مصنّع المرحّل لمحوّل التيار', 'Multiple of the low-stage setting in the relay maker\'s CT rule'), '', 'assumed', ['manual', 'assumption']),
];

const st = (s: string, ar: string, en: string) => ({ sym: s, say: T(ar, en) });
export const FORMULAS: Record<string, FormulaDef> = {
  in: { id: 'in', name: T('التيار المقنّن', 'Rated current'), syms: ['In', 'Sr', 'Ur'], steps: [
    st('In', 'ما نحسبه: التيار الذي يحمله المحوّل عند قدرته المقنّنة.', 'What we compute: the current the transformer carries at its rated power.'),
    st('Sr', 'في البسط القدرة المقنّنة: محوّل أكبر يسحب تيارًا أكبر.', 'In the numerator the rated power: a larger transformer draws more current.'),
    st('Ur', 'في المقام الجهد مع √3 لأن الشبكة ثلاثية الأطوار: جهد أعلى يعني تيارًا أقل للقدرة نفسها.', 'In the denominator the voltage with √3, because the network is three-phase: a higher voltage means less current for the same power.'),
  ] },
  itf: { id: 'itf', name: T('تيار العطل المارّ', 'Through-fault current'), syms: ['Itf', 'In', 'uk', 'Sr', 'Sk'], steps: [
    st('Itf', 'ما نحسبه: تيار عطل على أطراف الجهد المنخفض، مقيسًا على جهة 13.8 kV.', 'What we compute: a fault at the LV terminals, measured on the 13.8 kV side.'),
    st('In', 'نبدأ من التيار المقنّن ونقسمه على الممانعة الكلية بالنسبة.', 'We start from the rated current and divide by the total impedance in per unit.'),
    st('uk', 'أولًا ممانعة المحوّل نفسه، من لوحة بياناته.', 'First the transformer\'s own impedance, from its nameplate.'),
    st('Sr', 'ثم ممانعة الشبكة المغذّية على قدرة المحوّل: نسبة قدرة المحوّل، بالـ MVA…', 'Then the source impedance on the transformer rating: the transformer rating, in MVA…'),
    st('Sk', '…إلى مستوى القصر في المحطة، بالـ MVA أيضًا (الوحدة نفسها في البسط والمقام). شبكة أقوى (S″k أكبر) تعطي عطلًا أكبر.', '…over the fault level at the station, also in MVA (the same unit above and below). A stronger network (larger S″k) gives a larger fault.'),
  ] },
  inr: { id: 'inr', name: T('نقطة الاندفاع', 'Inrush point'), syms: ['Iinr', 'kinr', 'In'], steps: [
    st('Iinr', 'ما نحسبه: التيار الذي يجب ألا يفصل عنده الجهاز خلال الزمن t_inr.', 'What we compute: the current the device must not trip at within the time t_inr.'),
    st('kinr', 'المضاعف من دليل المصنّع، مع زمنه t_inr.', 'The multiple from the maker\'s guide, with its time t_inr.'),
    st('In', 'مضروبًا في التيار المقنّن.', 'Times the rated current.'),
  ] },
  dmg: { id: 'dmg', name: T('حدّ التحمّل', 'Withstand limit'), syms: ['tw', 'tk', 'In', 'uk', 'I'], steps: [
    st('tw', 'ما نحسبه: كم ثانية يتحمّل المحوّل التيار I.', 'What we compute: how many seconds the transformer withstands the current I.'),
    st('tk', 'المعيار يضمن مدة t_k عند أكبر عطل ممكن.', 'The standard guarantees a duration t_k at the largest possible fault.'),
    st('In', 'أكبر عطل ممكن هو التيار المقنّن…', 'The largest possible fault is the rated current…'),
    st('uk', '…مقسومًا على u_k (مصدر لا نهائي، كما يفترض المعيار).', '…divided by u_k (an infinite source, as the standard assumes).'),
    st('I', 'عند تيار أصغر I يزداد الزمن بمربّع النسبة: الحرارة I²t ثابتة.', 'At a smaller current I the time grows with the square of the ratio: the heat I²t is constant.'),
  ] },
  t: { id: 't', name: T('منحنى IEC للزمن العكسي', 'IEC inverse-time curve'), syms: ['t', 'TMS', 'k', 'I', 'Is', 'alpha'], steps: [
    st('t', 'ما نحسبه: زمن تشغيل المرحّل.', 'What we compute: the relay operating time.'),
    st('TMS', 'مضاعف ضبط الزمن يزيح المنحنى كله؛ يُختار في جدول الضبط.', 'The time multiplier slides the whole curve; chosen in the setting sheet.'),
    st('k', 'ثابت المنحنى من المعيار.', 'The curve constant from the standard.'),
    st('I', 'التيار الذي يراه المرحّل…', 'The current the relay sees…'),
    st('Is', '…مقسومًا على تيار الضبط: كم مرة فوق الضبط.', '…divided by the setting current: how many times above the setting.'),
    st('alpha', 'الأسّ من المعيار يحدّد شكل المنحنى؛ وطرح 1 يجعل الزمن لا نهائيًا عند الضبط نفسه.', 'The exponent from the standard sets the shape; subtracting 1 makes the time infinite at the setting itself.'),
  ] },
  hs: { id: 'hs', name: T('أدنى ضبط عالٍ', 'Lowest high-set'), syms: ['Ihs', 'mhs', 'Itf'], steps: [
    st('Ihs', 'ما نختاره: الضبط العالي اللحظي.', 'What we choose: the instantaneous high-set.'),
    st('mhs', 'هامش من دليل المصنّع…', 'A margin from the maker\'s guide…'),
    st('Itf', '…فوق عطل الجهد المنخفض، حتى لا يفصل التفرّع لحظيًا على عطل يخصّ قاطع الجهد المنخفض.', '…above the LV fault, so the tee-off does not trip instantly on a fault that belongs to the LV breaker.'),
  ] },
  rn: { id: 'rn', name: T('الحِمل المقنّن كمقاومة', 'Rated burden as a resistance'), syms: ['Rn', 'Sct', 'Isn'], steps: [
    st('Rn', 'ما نحسبه: الحِمل المقنّن بالأوم.', 'What we compute: the rated burden in ohms.'),
    st('Sct', 'الحِمل المقنّن بالـ VA من لوحة البيانات…', 'The rated burden in VA from the nameplate…'),
    st('Isn', '…مقسومًا على مربّع التيار الثانوي المقنّن.', '…divided by the square of the rated secondary current.'),
  ] },
  rb: { id: 'rb', name: T('الحِمل الموصول', 'Connected burden'), syms: ['Rb', 'Srel', 'Isn', 'Rw'], steps: [
    st('Rb', 'ما نحسبه: ما يحمّله الثانوي فعلًا.', 'What we compute: what the secondary actually drives.'),
    st('Srel', 'حِمل المرحّل من دليله…', 'The relay burden from its manual…'),
    st('Isn', '…مقسومًا على مربّع التيار الثانوي.', '…over the square of the secondary current.'),
    st('Rw', 'ثم مقاومة حلقة الأسلاك.', 'Then the resistance of the wiring loop.'),
  ] },
  alf: { id: 'alf', name: T('معامل حدّ الدقة الفعلي', 'Effective accuracy limit factor'), syms: ['ALFe', 'ALF', 'Rct', 'Rn', 'Rb'], steps: [
    st('ALFe', 'ما نحسبه: إلى كم مرة من التيار المقنّن يبقى محوّل التيار دقيقًا مع حِمله الحقيقي.', 'What we compute: up to how many times rated current the CT stays accurate with its real burden.'),
    st('ALF', 'نبدأ من الرقم المكتوب على اللوحة.', 'We start from the number on the nameplate.'),
    st('Rct', 'مقاومة الملف موجودة دائمًا، في البسط والمقام.', 'The winding resistance is always there, above and below.'),
    st('Rn', 'في البسط الحِمل الذي كُتب عليه ALF…', 'Above, the burden the ALF was written for…'),
    st('Rb', '…وفي المقام الحِمل الموصول فعلًا: حِمل أخفّ يرفع ALF الفعلي.', '…below, the burden actually connected: a lighter burden raises the effective ALF.'),
  ] },
  acc: { id: 'acc', name: T('أعلى تيار دقيق', 'Highest accurate current'), syms: ['Iacc', 'ALFe', 'Ipn'], steps: [
    st('Iacc', 'ما نحسبه: حتى أي تيار أولي تبقى النسخة دقيقة.', 'What we compute: up to which primary current the copy stays accurate.'),
    st('ALFe', 'معامل حدّ الدقة الفعلي…', 'The effective accuracy limit factor…'),
    st('Ipn', '…مضروبًا في التيار الأولي المقنّن.', '…times the rated primary current.'),
  ] },
  req: { id: 'req', name: T('التيار المطلوب نسخه بدقة', 'Current that must be copied accurately'), syms: ['Ireq', 'm1', 'Ihs', 'm2', 'Is'], steps: [
    st('Ireq', 'ما نحسبه: الحدّ الذي يجب أن يصل إليه I_acc.', 'What we compute: the limit I_acc must reach.'),
    st('m1', 'قاعدة مصنّع المرحّل: مضاعف…', 'The relay maker\'s rule: a multiple…'),
    st('Ihs', '…للضبط العالي، حتى يعمل الضبط العالي بثقة،', '…of the high-set, so the high-set operates surely,'),
    st('m2', 'ومضاعف…', 'and a multiple…'),
    st('Is', '…للضبط المنخفض، حتى يبقى المنحنى صحيحًا؛ ونأخذ الأكبر.', '…of the low setting, so the curve stays right; we take the larger.'),
  ] },
};

export const TOPICS = {
  limits: {
    title: T('حدود المحوّل', 'The transformer\'s limits'),
    case: {
      title: T('حالة: محوّل توزيع على تفرّع RMU', 'Case: a distribution transformer on an RMU tee-off'),
      scenario: T('محوّل 13.8/0.4 kV على تفرّع وحدة الحلقة يغذّي حيًّا سكنيًا.', 'A 13.8/0.4 kV transformer on the tee-off of a ring main unit feeds a housing district.'),
      involved: T('القدرة والجهد وجهد القصر من لوحة بيانات المحوّل، ومستوى القصر في المحطة من دراسة الشبكة، ومضاعف الاندفاع من دليل المصنّع، ومدة التحمّل من المعيار.', 'Power, voltage and short-circuit voltage from the transformer nameplate; the station fault level from the network study; the inrush multiple from the maker\'s guide; the withstand duration from the standard.'),
      decides: T('أدنى ضبط ممكن (من I_n)، والنقطة التي يجب ألا يفصل عندها أي جهاز (I_inr)، وأكبر تيار يمرّ في المحوّل (I_tf)، والزمن الذي يتحمّله قبل التلف (t_w).', 'The lowest possible setting (from I_n), the point no device may trip at (I_inr), the largest current through the transformer (I_tf), and the time it withstands before damage (t_w).'),
    },
  },
  relay: {
    title: T('زمن المرحّل وضبطه', 'The relay\'s time and its settings'),
    bridge: T('عرفنا حدود المحوّل: التيار المقنّن، ونقطة الاندفاع، وعطل الجهد المنخفض، وحدّ التحمّل. الآن نضبط المرحّل ليمرّ بينها.', 'We know the transformer\'s limits: rated current, inrush point, LV fault and withstand. Now we set the relay to pass between them.'),
    case: {
      title: T('حالة: ضبط مرحّل التفرّع', 'Case: setting the tee-off relay'),
      scenario: T('قاطع فراغ (VCB) ومرحّل زيادة تيار بزمن عكسي (IDMT) يحميان المحوّل نفسه، ومرحّل المغذّي في المحطة فوقهما، وقاطع الجهد المنخفض بعدهما.', 'A vacuum circuit breaker (VCB) and an inverse-time (IDMT) relay protect the same transformer, with the feeder relay at the station above them and the LV breaker after them.'),
      involved: T('نوع المنحنى وثوابته من المعيار، وتيار الضبط و TMS والضبط العالي من جدول الضبط، وهامش الضبط العالي من دليل المصنّع، وحدود المحوّل من الموضوع 1.', 'The curve type and its constants from the standard; the setting current, TMS and high-set from the setting sheet; the high-set margin from the maker\'s guide; the transformer\'s limits from topic 1.'),
      decides: T('زمن تشغيل المرحّل عند كل تيار، وهل يترك المرحّل الاندفاع، ويبقى أبطأ من قاطع الجهد المنخفض وأسرع من مرحّل المغذّي، وأدنى ضبط عالٍ لا يرى عطل الجهد المنخفض.', 'The trip time at each current, whether the relay rides through inrush, stays slower than the LV breaker and faster than the feeder relay, and the lowest high-set that does not see the LV fault.'),
    },
  },
  ct: {
    title: T('محوّل التيار: هل تصل النسخة صادقة؟', 'The CT: does the copy arrive true?'),
    bridge: T('المرحّل يقرّر بما يصله من محوّل التيار. السؤال التالي: هل تصله نسخة صادقة من التيار حتى أعلى تيار يحتاجه؟', 'The relay decides on what reaches it from the CT. Next question: does it get a true copy of the current up to the highest current it needs?'),
    case: {
      title: T('حالة: اختيار نسبة محوّل التيار', 'Case: choosing the CT ratio'),
      scenario: T('محوّل تيار في التفرّع نفسه يغذّي مرحّلًا رقميًا عبر حلقة أسلاك نحاس طولها 3 m بمقطع 4 mm² (افتراض هذا المختبر).', 'A CT in the same tee-off feeds a numerical relay over a 3 m loop of 4 mm² copper wire (an assumption of this lab).'),
      involved: T('ALF والحِمل المقنّن والنسبة من لوحة البيانات، ومقاومة الملف من تقرير الاختبار، وحِمل المرحّل من دليله، والأسلاك من طولها ومقطعها، وضبطا المرحّل من الموضوع 2.', 'ALF, rated burden and ratio from the nameplate; the winding resistance from the test report; the relay burden from its manual; the wires from their length and section; the two relay settings from topic 2.'),
      decides: T('حتى أي تيار تبقى النسخة دقيقة، وهل يكفي ذلك لأعلى ضبط في المرحّل.', 'Up to which current the copy stays accurate, and whether that is enough for the relay\'s highest setting.'),
    },
  },
  chain: {
    title: T('السلسلة كاملة', 'The whole chain'),
    bridge: T('كل جزء في الموضوعات السابقة جاء جوابًا لكسر في السلسلة. هذا جدولها للمراجعة.', 'Every part in the topics above came as the answer to a break in the chain. Here is its table, to keep.'),
    case: {
      title: T('حالة: حماية تفرّع جديد من البداية', 'Case: protecting a new tee-off from the start'),
      scenario: T('محوّل توزيع جديد يُضاف على تفرّع RMU، ولم تُختر حمايته بعد.', 'A new distribution transformer is added on an RMU tee-off, and its protection is not chosen yet.'),
      involved: T('كل ما بنته الموضوعات 1-3: حدود المحوّل، والمرحّل وضبطه، ومحوّل التيار؛ وجدول السلسلة يرتّبها كسرًا بعد كسر.', 'Everything topics 1-3 built: the transformer\'s limits, the relay and its settings, the CT; the chain\'s table orders them break by break.'),
      decides: T('بأي ترتيب تُفحص الأجزاء، وعند أي كسر ينتهي المصهر ويلزم قاطع ومرحّل.', 'In which order the parts are checked, and at which break the fuse stops being enough and a breaker and relay are needed.'),
    },
  },
};

/** Rule 2: the IEC inverse-time curves are one formula; each curve is a variant with its own k and α (IEC 60255-151). */
export const VARIANTS = {
  caption: T('منحنيات IEC 60255-151: المعادلة نفسها، ويتغيّر k (بالثواني) و α فقط', 'IEC 60255-151 curves: the same formula, only k (in s) and α change'),
  head: ['k', 'α'],
  rows: [
    { name: T('عكسي قياسي (SI)', 'Standard inverse (SI)'), v: ['0.14', '0.02'] },
    { name: T('عكسي جدًا (VI)', 'Very inverse (VI)'), v: ['13.5', '1'] },
    { name: T('عكسي للغاية (EI)', 'Extremely inverse (EI)'), v: ['80', '2'] },
  ],
};

export const NOTES = {
  damage: T('شكل منحنى التحمّل تحت أكبر عطل ممكن مبسّط في هذا المختبر: حرارة I²t ثابتة، مرسومًا من ضعفي I_n.', 'The shape of the withstand curve below the largest fault is simplified in this lab: constant I²t heat, drawn from twice I_n.'),
  source: T('المعيار يهمل ممانعة المصدر في هذه القدرات؛ لذلك يزيد t_w عند I_tf على t_k بمربّع المعامل 1 + S_r/(u_k·S″k).', 'The standard neglects the source impedance at these ratings, so t_w at I_tf exceeds t_k by the square of the factor 1 + S_r/(u_k·S″k).'),
  inrush: T('مضاعف الاندفاع وزمنه قيمتان من أدلة المصنّعين (8 إلى 12 مرة I_n خلال 0.1 s في أدلة المصنّعين)؛ استعمل قيمة المصنّع الفعلي.', 'The inrush multiple and its time are values from makers\' guides (8 to 12 times I_n for 0.1 s in makers\' guides); use the actual maker\'s value.'),
  cap: T('فوق 20 ضعف تيار الضبط يرسم المختبر المنحنى ثابتًا، كما يفعل كثير من المرحّلات؛ هذا اصطلاح مصنّعين وليس جزءًا من معادلة IEC.', 'Above 20 times the setting the lab draws the curve flat, as many relays do; this is a maker convention, not part of the IEC formula.'),
  grading: T('فحص أشدّ اختياري: يُتحقّق من هامش التنسيق مع مرحّل المغذّي على كل تيار بين أصغر عطل وأكبره، لا عند أكبر عطل فقط (الشاشة 3 تفعل ذلك).', 'A stricter, optional check: the grading margin with the feeder relay is checked at every current between the smallest and largest fault, not only at the largest (screen 3 does this).'),
  ctData: T('بيانات محوّل التيار في المثال توضيحية؛ الفحص الحقيقي يستعمل تقرير الاختبار.', 'The CT data in the example are illustrative; a real check uses the routine test report.'),
  rule: T('القاعدة max(m_1·I>>، m_2·I_s) قاعدة شائعة؛ لكل مصنّع مرحّل قاعدته في دليله.', 'The rule max(m_1·I>>, m_2·I_s) is a common one; each relay maker states its own in its manual.'),
  thermal: T('لم يُحسب هنا: التحمّل الحراري لمحوّل التيار نفسه أثناء العطل، والتيار المتبقّي الكاذب أثناء الاندفاع.', 'Not computed here: the CT\'s own thermal duty during the fault, and the false residual current during inrush.'),
};

export const HOWTO: Text[] = [
  T('اجمع المدخلات أولًا: S_r و U_r و u_k من لوحة بيانات المحوّل أو المخطط أحادي الخط، و S″k من دراسة الشبكة، ومضاعف الاندفاع وزمنه من دليل المصنّع.', 'Collect the inputs first: S_r, U_r and u_k from the transformer nameplate or the single-line diagram, S″k from the network study, the inrush multiple and its time from the maker\'s guide.'),
  T('احسب حدود المحوّل: I_n ثم I_tf ثم I_inr ثم t_w عند I_tf (الموضوع 1).', 'Compute the transformer\'s limits: I_n, then I_tf, then I_inr, then t_w at I_tf (topic 1).'),
  T('إن وُجد مصهر يمرّ فوق نقطة الاندفاع وتحت حدّ التحمّل ويناسب الحامل، فتحقّق منه على المنحنى (الشاشة 2)؛ وإلا فقاطع ومرحّل.', 'If a fuse passes above the inrush point, below the withstand and fits the holder, check it on the curve (screen 2); otherwise a breaker and a relay.'),
  T('اضبط المرحّل: I_s فوق الحمل، و TMS يترك الاندفاع ويبقى أبطأ من قاطع الجهد المنخفض وأسرع من مرحّل المغذّي بهامش، و I>> فوق m_hs·I_tf (الموضوع 2 والشاشة 3).', 'Set the relay: I_s above the load, a TMS that rides through inrush and stays slower than the LV breaker and faster than the feeder relay by a margin, and I>> above m_hs·I_tf (topic 2 and screen 3).'),
  T('اختر نسبة محوّل التيار التي تجعل I_acc أكبر من I_req، وتوقظ المرحّل على أصغر عطل أرضي (الموضوع 3 والشاشة 4).', 'Choose the CT ratio that makes I_acc larger than I_req and wakes the relay on the smallest earth fault (topic 3 and screen 4).'),
  T('اكتب كل قيمة مع مصدرها؛ وكل ما هو افتراض هنا استبدله بقيمة من مستند حقيقي قبل أن تعتمد عليه.', 'Write every value with its source; replace every assumption here with a value from a real document before you rely on it.'),
];

/** Intros of the worked examples (rule 4: the inputs block carries every number; the intro only says what is asked). */
export const WORKED = {
  e1: T('الخطوة الأخيرة عليك: اكتب القيمة ثم تحقّق.', 'The last step is yours: type the value, then check.'),
  e2: T('الخطوتان الأخيرتان عليك.', 'The last two steps are yours.'),
  e3: T('الخطوات الثلاث الأخيرة عليك.', 'The last three steps are yours.'),
};
