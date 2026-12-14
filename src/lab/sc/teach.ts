import type { Text } from '../kit/teach';
import type { Sym, FormulaDef } from '../kit/template';

/**
 * The teaching template's data for the short-circuit lab (docs/TEACHING-RULES.md, D-097): symbols with meaning, unit,
 * how obtained and usual source; formulas as symbols only, built one term at a time; topics, case cards, notes and the
 * how-to-use summary. No digit that is a key of C1-C10 or Q2 (METHOD M8); numbers are in the worked examples only.
 */
const T = (ar: string, en: string): Text => ({ ar, en });

export const OVERVIEW = T(
  'كيف تحسب تيار القصر في أي نقطة من شبكة 13.8 kV وخلف محوّل التوزيع: ممانعة الشبكة المغذّية من مستوى القصر، ثم الكابل، ثم مسار عطل طور-أرض مع مقاومة تأريض التعادل (NER)، ثم المحوّل بالوحدة النسبية، ثم الحالة القصوى التي تُختار بها المهمات. «جرّب» يريك كل حالة على منحنى بأرقام تتوقّعها أولًا، و«افهم» يجمع المعادلات والأمثلة، و«تحقّق» يختبرك.',
  'How to compute the fault current at any point of a 13.8 kV network and behind a distribution transformer: the source impedance from the fault level, then the cable, then the phase-to-earth path with the neutral earthing resistor (NER), then the transformer in per unit, then the maximum case that switchgear is chosen by. «Try» shows each case on a curve with numbers you predict first, «Understand» gathers the formulas and worked examples, «Check» tests you.',
);

const sym = (id: string, tex: string, show: string, m: Text, unit: string, how: Sym['how'], src: Sym['src'], from?: Text): Sym => ({ id, tex, show, m, unit, how, src, from });

export const SYMS: Sym[] = [
  sym('U', 'U', 'U', T('الجهد الاسمي بين الخطوط في نقطة العطل', 'Nominal line-to-line voltage at the fault'), 'kV', 'given', ['sld']),
  sym('c', 'c', 'c', T('معامل الجهد: يحدّد جهد المصدر المكافئ في الحساب حسب الحالة', 'Voltage factor: sets the equivalent source voltage in the calculation, by case'), '', 'constant', ['standard'], T('IEC 60909: حسب الحالة (قصوى أو دنيا) ومستوى الجهد؛ حساب اللعبة يأخذه 1', 'IEC 60909, by case (maximum or minimum) and voltage level; the game call takes it as 1')),
  sym('Sk', "S''_k", 'S″k', T('مستوى القصر على قضيب 13.8 kV في محطة التحويل', 'Fault level at the 13.8 kV busbar of the grid station'), 'MVA', 'given', ['study']),
  sym('ZQ', 'Z_Q', 'Z_Q', T('ممانعة الشبكة المغذّية خلف المحطة (عدد مركّب R + jX)', 'Source impedance behind the station (a complex number R + jX)'), 'Ω', 'calculated', ['lab'], T('مقدارها من S″k؛ تُقسم إلى R و X بنسبة R/X من دراسة الشبكة (هنا افتراض)', 'its size from S″k; split into R and X by the R/X ratio of the network study (an assumption here)')),
  sym('RX', 'R/X', 'R/X', T('نسبة المقاومة إلى المفاعلة في ممانعة الشبكة المغذّية', 'Resistance-to-reactance ratio of the source impedance'), '', 'assumed', ['study', 'assumption'], T('تقسم |Z_Q| إلى R و X', 'splits |Z_Q| into R and X')),
  sym('zL', "z'_L", "z'_L", T('ممانعة الكابل لكل كيلومتر (تتابع موجب)', 'Cable impedance per kilometre (positive sequence)'), 'Ω/km', 'given', ['datasheet'], T('R عند حرارة التشغيل في حساب اللعبة، وعند 20 °C في الحالة القصوى', 'R at operating temperature in the game call, at 20 °C in the maximum case')),
  sym('l', '\\ell', 'ℓ', T('طول الكابل من المحطة إلى مكان العطل', 'Cable length from the station to the fault'), 'km', 'given', ['sld']),
  sym('ZL', 'Z_L', 'Z_L', T('ممانعة الكابل حتى مكان العطل', 'Cable impedance up to the fault'), 'Ω', 'calculated', ['lab']),
  sym('Ik3', "I''_{k3}", 'I″k3', T('تيار القصر الابتدائي المتماثل لعطل ثلاثي الأطوار', 'Initial symmetrical three-phase fault current'), 'kA', 'calculated', ['lab']),
  sym('IN', 'I_N', 'I_N', T('التيار المقنّن لمقاومة تأريض التعادل (NER)', 'Rated current of the neutral earthing resistor (NER)'), 'A', 'given', ['nameplate', 'sld']),
  sym('RN', 'R_N', 'R_N', T('مقاومة تأريض التعادل', 'Neutral earthing resistance'), 'Ω', 'calculated', ['lab']),
  sym('Z0Q', 'Z_{0Q}', 'Z_0Q', T('الممانعة الصفرية لمحوّل المحطة', 'Zero-sequence impedance of the station transformer'), 'Ω', 'given', ['study', 'test']),
  sym('k0Q', 'Z_{0Q}/Z_Q', 'Z_0Q/Z_Q', T('نسبة الممانعة الصفرية لمحوّل المحطة إلى ممانعة الشبكة المغذّية', 'Ratio of the station transformer\'s zero-sequence impedance to the source impedance'), '', 'assumed', ['study', 'assumption']),
  sym('z0L', "z'_{0L}", "z'_0L", T('ممانعة الكابل الصفرية لكل كيلومتر', 'Cable zero-sequence impedance per kilometre'), 'Ω/km', 'given', ['datasheet']),
  sym('Z0L', 'Z_{0L}', 'Z_0L', T('الممانعة الصفرية للكابل حتى العطل', 'Zero-sequence impedance of the cable up to the fault'), 'Ω', 'calculated', ['datasheet'], T('من ممانعة الكابل الصفرية لكل كيلومتر في ورقة البيانات، مضروبة في ℓ', 'from the cable\'s zero-sequence impedance per kilometre in its datasheet, times ℓ')),
  sym('C0', 'C_0', 'C_0', T('سعة التتابع الصفري لبقية مغذّيات المحطة، لكل طور', 'Zero-sequence capacitance of the station\'s other feeders, per phase'), 'µF', 'assumed', ['study', 'assumption'], T('على التوازي مع Z_0Q + 3R_N عند قضيب المحطة', 'in parallel with Z_0Q + 3R_N at the station busbar')),
  sym('c0L', "c'_{0L}", "c'_0L", T('سعة الكابل الصفرية لكل كيلومتر، لكل طور', 'Cable zero-sequence capacitance per kilometre, per phase'), 'µF/km', 'given', ['datasheet'], T('من تيار الشحن في جدول المصنّع؛ الحساب يضع نصفها عند كل طرف (نموذج π)', 'from the maker\'s charging-current table; the calculation puts half of it at each end (π model)')),
  sym('Z0', 'Z_0', 'Z_0', T('الممانعة الصفرية الكلية حتى العطل (قيمة المختبر تضمّ سعة الشبكة على التوازي)', 'Total zero-sequence impedance up to the fault (the lab\'s value holds the network capacitance in parallel)'), 'Ω', 'calculated', ['lab']),
  sym('Z1', 'Z_1', 'Z_1', T('الممانعة الموجبة حتى العطل: Z_Q + Z_L (والسالبة مثلها)', 'Positive-sequence impedance up to the fault: Z_Q + Z_L (the negative one equals it)'), 'Ω', 'calculated', ['lab']),
  sym('Ik1', "I''_{k1}", 'I″k1', T('تيار عطل طور-أرض', 'Phase-to-earth fault current'), 'kA', 'calculated', ['lab']),
  sym('Z2', 'Z_2', 'Z_2', T('الممانعة السالبة حتى العطل (تساوي Z_1 بعيدًا عن المولّدات)', 'Negative-sequence impedance up to the fault (equal to Z_1 far from generators)'), 'Ω', 'calculated', ['lab']),
  sym('Ik', "I''_k", 'I″k', T('تيار القصر الابتدائي لأي نوع عطل', 'Initial short-circuit current of any fault type'), 'kA', 'calculated', ['lab']),
  sym('m', 'm', 'm', T('معامل نوع العطل في الصيغة العامة', 'Fault-type factor of the general formula'), '', 'constant', ['standard'], T('IEC 60909-0: 1 للثلاثي، √3 بين طورين، 3 طور-أرض', 'IEC 60909-0: 1 three-phase, √3 phase-to-phase, 3 phase-to-earth')),
  sym('Zk', 'Z_k', 'Z_k', T('ممانعة مسار العطل: مجموع الممانعات التتابعية التي يمرّ فيها تيار هذا النوع من العطل', 'Fault-path impedance: the sum of the sequence impedances this fault type\'s current flows through'), 'Ω', 'calculated', ['lab'], T('Z_1، أو Z_1 + Z_2، أو Z_1 + Z_2 + Z_0 حسب النوع', 'Z_1, or Z_1 + Z_2, or Z_1 + Z_2 + Z_0 by type')),
  sym('Sb', 'S_b', 'S_b', T('القدرة الأساس، واحدة للشبكة كلها', 'Base power, one for the whole network'), 'MVA', 'chosen', ['choice'], T('أي قيمة مريحة؛ هنا اختيار الحساب', 'any convenient value; a choice of the calculation here')),
  sym('Ub', 'U_b', 'U_b', T('الجهد الأساس في كل منطقة جهد (يتغيّر عند المحوّل)', 'Base voltage in each voltage zone (it changes at the transformer)'), 'kV', 'chosen', ['sld'], T('الجهد الاسمي لكل جهة', 'the nominal voltage of each side')),
  sym('Ib', 'I_b', 'I_b', T('التيار الأساس في منطقة الجهد', 'Base current in the voltage zone'), 'A', 'calculated', ['lab']),
  sym('uk', 'u_k', 'u_k', T('جهد الممانعة للمحوّل على قدرته المقنّنة', 'Transformer impedance (short-circuit) voltage on its own rating'), '%', 'given', ['nameplate', 'test']),
  sym('Sr', 'S_r', 'S_r', T('القدرة المقنّنة لمحوّل التوزيع', 'Distribution transformer rated power'), 'kVA', 'given', ['nameplate', 'sld'], T('بالـ kVA كما على لوحة البيانات؛ في z_T = u_k·S_b/S_r تُكتب S_b و S_r بالوحدة نفسها (MVA هنا)', 'in kVA as on the nameplate; in z_T = u_k·S_b/S_r write S_b and S_r in the same unit (MVA here)')),
  sym('Pk', 'P_k', 'P_k', T('مفاقيد الحمل للمحوّل عند تياره المقنّن', 'Transformer load losses at rated current'), 'kW', 'given', ['test', 'datasheet']),
  sym('uR', 'u_R', 'u_R', T('الجزء المقاوم من جهد الممانعة', 'Resistive part of the impedance voltage'), '%', 'calculated', ['lab'], T('u_R = P_k/S_r بالوحدة نفسها، نسبة مئوية', 'u_R = P_k/S_r in the same unit, as a percentage')),
  sym('zT', 'z_T', 'z_T', T('ممانعة المحوّل بالوحدة النسبية على القدرة الأساس', 'Transformer impedance in per unit on the base power'), 'pu', 'calculated', ['lab']),
  sym('zQ', 'z_Q', 'z_Q', T('ممانعة الشبكة المغذّية بالوحدة النسبية', 'Source impedance in per unit'), 'pu', 'calculated', ['lab'], T('Z_Q مقسومة على الممانعة الأساس U_b²/S_b', 'Z_Q divided by the base impedance U_b²/S_b')),
  sym('zC', 'z_C', 'z_C', T('ممانعة الكابل بالوحدة النسبية', 'Cable impedance in per unit'), 'pu', 'calculated', ['lab'], T('Z_L مقسومة على U_b²/S_b', 'Z_L divided by U_b²/S_b')),
  sym('KT', 'K_T', 'K_T', T('معامل تصحيح ممانعة المحوّل في الحالة القصوى', 'Correction factor of the transformer impedance in the maximum case'), '', 'calculated', ['standard'], T('IEC 60909؛ في الحالة القصوى فقط', 'IEC 60909; maximum case only')),
  sym('cmax', 'c_{max}', 'c_max', T('معامل الجهد للحالة القصوى على جهة الجهد المنخفض', 'Voltage factor of the maximum case on the LV side'), '', 'constant', ['standard']),
  sym('xT', 'x_T', 'x_T', T('مفاعلة المحوّل النسبية على قدرته', 'Transformer relative reactance on its rating'), 'pu', 'calculated', ['nameplate', 'test'], T('x_T = √(u_k² − u_R²)، من u_k ومفاقيد الحمل P_k', 'x_T = √(u_k² − u_R²), from u_k and the load losses P_k')),
];

const st = (s: string, ar: string, en: string) => ({ sym: s, say: T(ar, en) });
export const FORMULAS: Record<string, FormulaDef> = {
  zq: { id: 'zq', name: T('ممانعة الشبكة المغذّية', 'Source impedance'), syms: ['ZQ', 'c', 'U', 'Sk'], steps: [
    st('ZQ', 'ما نحسبه: الممانعة التي خلف المحطة وتحدّ التيار حتى عند قضيبها.', 'What we compute: the impedance behind the station that limits the current even at its busbar.'),
    st('c', 'معامل الجهد نفسه الذي سيدخل في حساب التيار.', 'The same voltage factor that will enter the current.'),
    st('U', 'مربّع الجهد الاسمي…', 'The square of the nominal voltage…'),
    st('Sk', '…مقسومًا على مستوى القصر من دراسة الشبكة: شبكة أقوى تعني ممانعة أصغر.', '…divided by the fault level from the network study: a stronger network means a smaller impedance.'),
  ] },
  zl: { id: 'zl', name: T('ممانعة الكابل', 'Cable impedance'), syms: ['ZL', 'zL', 'l'], steps: [
    st('ZL', 'ما نحسبه: ممانعة الكابل حتى العطل.', 'What we compute: the cable impedance up to the fault.'),
    st('zL', 'ممانعة الكيلومتر من ورقة بيانات الكابل…', 'The impedance per kilometre from the cable datasheet…'),
    st('l', '…مضروبة في الطول حتى العطل.', '…times the length up to the fault.'),
  ] },
  ik3: { id: 'ik3', name: T('تيار القصر الثلاثي', 'Three-phase fault current'), syms: ['Ik3', 'c', 'U', 'ZQ', 'ZL'], steps: [
    st('Ik3', 'ما نحسبه: تيار القصر الثلاثي في نقطة العطل.', 'What we compute: the three-phase fault current at the fault.'),
    st('c', 'معامل الجهد: 1 في حساب اللعبة، وفوق 1 في الحالة القصوى.', 'The voltage factor: 1 in the game call, above 1 in the maximum case.'),
    st('U', 'الجهد الاسمي؛ قسمته على √3 تعطي جهد الطور.', 'The nominal voltage; divided by √3 it gives the phase voltage.'),
    st('ZQ', 'في المقام أولًا ممانعة المصدر…', 'In the denominator first the source impedance…'),
    st('ZL', '…ثم الكابل، جمعًا مركّبًا لأن R/X تختلف، ثم المقدار.', '…then the cable, added as complex numbers because R/X differ, then the magnitude.'),
  ] },
  rn: { id: 'rn', name: T('مقاومة تأريض التعادل', 'Neutral earthing resistance'), syms: ['RN', 'U', 'IN'], steps: [
    st('RN', 'ما نحسبه: مقاومة الـ NER بالأوم.', 'What we compute: the NER resistance in ohms.'),
    st('U', 'جهد الطور (U على √3)…', 'The phase voltage (U over √3)…'),
    st('IN', '…مقسومًا على التيار المقنّن للـ NER من لوحة بياناتها.', '…divided by the NER rated current from its nameplate.'),
  ] },
  z0: { id: 'z0', name: T('الممانعة الصفرية', 'Zero-sequence impedance'), syms: ['Z0', 'Z0Q', 'Z0L', 'RN'], steps: [
    st('Z0', 'ما نحسبه: ممانعة مسار العودة عبر الأرض.', 'What we compute: the impedance of the return path through earth.'),
    st('Z0Q', 'الممانعة الصفرية لمحوّل المحطة…', 'The station transformer\'s zero-sequence impedance…'),
    st('Z0L', '…والكابل حتى العطل…', '…and the cable up to the fault…'),
    st('RN', '…ومقاومة التعادل ثلاث مرات، لأن تيارات الأطوار الثلاثة الصفرية تمرّ فيها معًا.', '…and three times the neutral resistance, because the three phases\' zero-sequence currents flow through it together.'),
  ] },
  ik1: { id: 'ik1', name: T('تيار عطل طور-أرض', 'Phase-to-earth fault current'), syms: ['Ik1', 'c', 'U', 'Z1', 'Z0'], steps: [
    st('Ik1', 'ما نحسبه: تيار عطل طور-أرض.', 'What we compute: the phase-to-earth fault current.'),
    st('c', 'معامل الجهد كما في العطل الثلاثي.', 'The voltage factor as for the three-phase fault.'),
    st('U', 'الجهد الاسمي مع √3 في البسط.', 'The nominal voltage, with √3 in the numerator.'),
    st('Z1', 'في المقام الممانعة الموجبة مرتين (الموجبة والسالبة)…', 'Below, the positive-sequence impedance twice (positive and negative)…'),
    st('Z0', '…ومعها الصفرية، وفيها 3R_N التي تحدّ التيار.', '…with the zero-sequence one, which holds the 3R_N that limits the current.'),
  ] },
  ik: { id: 'ik', name: T('صيغة عامة لكل أنواع العطل', 'One formula for every fault type'), syms: ['Ik', 'm', 'c', 'U', 'Zk'], steps: [
    st('Ik', 'ما نحسبه: تيار القصر الابتدائي، أيًّا كان نوع العطل.', 'What we compute: the initial short-circuit current, whatever the fault type.'),
    st('m', 'معامل نوع العطل من المعيار: 1 أو √3 أو 3.', 'The fault-type factor from the standard: 1, √3 or 3.'),
    st('c', 'معامل الجهد كما في كل الحالات.', 'The voltage factor, as in every case.'),
    st('U', 'الجهد الاسمي، مقسومًا على √3.', 'The nominal voltage, divided by √3.'),
    st('Zk', 'ممانعة مسار العطل: الممانعات التتابعية التي يمرّ فيها تيار هذا النوع، مجموعة جمعًا مركّبًا.', 'The fault-path impedance: the sequence impedances this type\'s current flows through, added as complex numbers.'),
  ] },
  ib: { id: 'ib', name: T('التيار الأساس', 'Base current'), syms: ['Ib', 'Sb', 'Ub'], steps: [
    st('Ib', 'ما نحسبه: التيار الذي يساوي 1 pu في منطقة الجهد.', 'What we compute: the current that equals 1 pu in the voltage zone.'),
    st('Sb', 'القدرة الأساس، واحدة للشبكة كلها…', 'The base power, one for the whole network…'),
    st('Ub', '…مقسومة على √3 والجهد الأساس لهذه المنطقة؛ لذلك يتغيّر التيار الأساس عند المحوّل.', '…divided by √3 and this zone\'s base voltage; so the base current changes at the transformer.'),
  ] },
  zt: { id: 'zt', name: T('تغيير أساس ممانعة المحوّل', 'Change of base of the transformer impedance'), syms: ['zT', 'uk', 'Sb', 'Sr'], steps: [
    st('zT', 'ما نحسبه: ممانعة المحوّل على القدرة الأساس.', 'What we compute: the transformer impedance on the base power.'),
    st('uk', 'u_k من لوحة البيانات، وهو على قدرة المحوّل نفسه…', 'u_k from the nameplate, which is on the transformer\'s own rating…'),
    st('Sb', '…نضربه في القدرة الأساس…', '…times the base power…'),
    st('Sr', '…ونقسمه على قدرة المحوّل، بوحدة S_b نفسها.', '…divided by the transformer rating, in the same unit as S_b.'),
  ] },
  ikpu: { id: 'ikpu', name: T('تيار القصر خلف المحوّل بالوحدة النسبية', 'Fault current behind the transformer in per unit'), syms: ['Ik3', 'Ib', 'zQ', 'zC', 'zT'], steps: [
    st('Ik3', 'ما نحسبه: التيار الثلاثي عند أطراف الجهد المنخفض (c = 1 في حساب اللعبة).', 'What we compute: the three-phase current at the LV terminals (c = 1 in the game call).'),
    st('Ib', 'التيار الأساس على جهة الجهد المنخفض…', 'The base current on the LV side…'),
    st('zQ', '…مقسومًا على مجموع الممانعات بالوحدة النسبية: المصدر…', '…divided by the sum of the per-unit impedances: the source…'),
    st('zC', '…والكابل…', '…the cable…'),
    st('zT', '…والمحوّل، كلها على الأساس نفسه فتُجمع مباشرة.', '…and the transformer, all on the same base, so they add directly.'),
  ] },
  kt: { id: 'kt', name: T('معامل تصحيح المحوّل', 'Transformer correction factor'), syms: ['KT', 'cmax', 'xT'], steps: [
    st('KT', 'ما نحسبه: تصحيح حسابي لممانعة المحوّل في الحالة القصوى، لا خاصية للمحوّل.', 'What we compute: a calculation correction of the transformer impedance in the maximum case, not a transformer property.'),
    st('cmax', 'معامل الجهد للحالة القصوى من المعيار…', 'The maximum-case voltage factor from the standard…'),
    st('xT', '…ومفاعلة المحوّل النسبية؛ الثابتان من المعيار نفسه.', '…and the transformer\'s relative reactance; the two constants are the standard\'s own.'),
  ] },
};

export const TOPICS = {
  three: {
    title: T('العطل الثلاثي: المصدر ثم الكابل', 'The three-phase fault: source, then cable'),
    case: {
      title: T('حالة: عطل على مغذّي حلقة', 'Case: a fault on a ring feeder'),
      scenario: T('عطل ثلاثي الأطوار على كابل 13.8 kV بين محطة التحويل ووحدة حلقة (RMU).', 'A three-phase fault on a 13.8 kV cable between the grid station and a ring main unit (RMU).'),
      involved: T('مستوى القصر من دراسة الشبكة، وممانعة الكابل لكل كيلومتر من ورقة بياناته، والطول من المخطط أحادي الخط، ومعامل الجهد من المعيار.', 'The fault level from the network study, the cable impedance per kilometre from its datasheet, the length from the single-line diagram, the voltage factor from the standard.'),
      decides: T('تيار القصر في كل نقطة: ما يجب أن تتحمّله المهمات هناك، وما يراه مرحّل المغذّي فيحدّد زمن تشغيله.', 'The fault current at each point: what the switchgear there must withstand, and what the feeder relay sees, which sets its trip time.'),
    },
  },
  earth: {
    title: T('عطل طور-أرض ومقاومة تأريض التعادل', 'The phase-to-earth fault and the NER'),
    bridge: T('العطل الثلاثي لا يمرّ في الأرض. أكثر الأعطال بين طور واحد والأرض، ومسار عودتها فيه مقاومة تأريض التعادل.', 'The three-phase fault does not flow through earth. Most faults are between one phase and earth, and their return path holds the neutral earthing resistor.'),
    case: {
      title: T('حالة: طور يلمس الأرض', 'Case: one phase touches earth'),
      scenario: T('عطل بين طور واحد والأرض على المغذّي نفسه، والشبكة مؤرّضة عبر NER في المحطة.', 'A fault between one phase and earth on the same feeder, with the network earthed through an NER at the station.'),
      involved: T('التيار المقنّن للـ NER من لوحة بياناتها أو المخطط أحادي الخط، والممانعات الصفرية من دراسة الشبكة وورقة بيانات الكابل، والممانعة الموجبة من الموضوع 1.', 'The NER rated current from its nameplate or the single-line diagram, the zero-sequence impedances from the network study and the cable datasheet, the positive-sequence impedance from topic 1.'),
      decides: T('حجم تيار العطل الأرضي، وأي عنصر في المرحّل يراه (الأرضي لا عنصر الطور)، وما يكفي لتشغيل مؤشرات مرور العطل الأرضية.', 'The size of the earth-fault current, which relay element sees it (the earth element, not the phase element), and what is enough for earth fault passage indicators.'),
    },
  },
  pu: {
    title: T('خلف المحوّل: الوحدة النسبية', 'Behind the transformer: per unit'),
    bridge: T('إلى هنا كانت كل الممانعات على 13.8 kV. عطل على أطراف الجهد المنخفض يمرّ عبر المحوّل، فنحتاج طريقة تجمع ممانعات على جهدين.', 'So far every impedance was on 13.8 kV. A fault at the LV terminals flows through the transformer, so we need a way to add impedances on two voltages.'),
    case: {
      title: T('حالة: عطل على أطراف الجهد المنخفض', 'Case: a fault at the LV terminals'),
      scenario: T('عطل على أطراف 0.4 kV لمحوّل توزيع Dyn11 موصول عند وحدة حلقة.', 'A fault at the 0.4 kV terminals of a Dyn11 distribution transformer connected at an RMU.'),
      involved: T('قدرة المحوّل و u_k من لوحة البيانات، وتيار القصر عند RMU من الموضوع 1، والقدرة الأساس التي تختارها.', 'The transformer rating and u_k from the nameplate, the fault current at the RMU from topic 1, the base power you choose.'),
      decides: T('مقنّن قطع قاطع الجهد المنخفض، وما يراه مرحّل 13.8 kV من عطل خلف المحوّل (وهل يراه عنصره الأرضي).', 'The breaking rating of the LV breaker, and what the 13.8 kV relay sees of a fault behind the transformer (and whether its earth element sees it).'),
    },
  },
  max: {
    title: T('الحالة القصوى وتصحيحات المعيار', 'The maximum case and the standard\'s corrections'),
    bridge: T('حساب اللعبة يعطي تيارًا تشغيليًا. المهمات تُختار بأسوأ حالة ممكنة، والمعيار يسمّيها ويحدّد تصحيحاتها.', 'The game call gives an operating current. Switchgear is chosen by the worst possible case, which the standard names and corrects.'),
    case: {
      title: T('حالة: اختيار مقنّن المهمات', 'Case: choosing the switchgear rating'),
      scenario: T('تُختار مهمات جديدة عند قضيب المحطة وعند أطراف محوّل توزيع.', 'New switchgear is chosen at the station busbar and at the terminals of a distribution transformer.'),
      involved: T('معامل الجهد للحالة القصوى، ومقاومة الكابل عند 20 °C، ومعامل تصحيح المحوّل، كلها من المعيار؛ ومستوى القصر من دراسة الشبكة.', 'The maximum-case voltage factor, the cable resistance at 20 °C and the transformer correction factor, all from the standard; the fault level from the network study.'),
      decides: T('أعلى تيار قصر يجب أن تقطعه المهمات وتتحمّله، مقابل التيار التشغيلي الذي تُضبط عليه الحماية.', 'The highest fault current the switchgear must break and withstand, against the operating current the protection is set on.'),
    },
  },
};

/** Rule 2: the three fault types are one formula, I″k = m·c·U/(√3·|Z_k|) (IEC 60909-0); each type is a variant. */
export const VARIANTS = {
  caption: T('أنواع العطل: الصيغة نفسها، ويتغيّر m و Z_k فقط', 'Fault types: the same formula, only m and Z_k change'),
  head: ['m', 'Z_k'],
  rows: [
    { name: T('ثلاثي الأطوار (I″k3)، الموضوع 1', 'Three-phase (I″k3), topic 1'), v: ['1', 'Z_1'] },
    { name: T('بين طورين (I″k2)', 'Phase-to-phase (I″k2)'), v: ['√3', 'Z_1 + Z_2'] },
    { name: T('طور-أرض (I″k1)، هذا الموضوع', 'Phase-to-earth (I″k1), this topic'), v: ['3', 'Z_1 + Z_2 + Z_0'] },
  ],
};

export const NOTES = {
  rx: T('نسبة R/X للمصدر غير منشورة لهذه الشبكة؛ القيمة في المختبر افتراض.', 'The source R/X is not published for this network; the lab\'s value is an assumption.'),
  temp: T('حساب اللعبة يأخذ مقاومة الكابل عند حرارة التشغيل؛ الحالة القصوى تأخذها عند 20 °C لأنها أصغر فيرتفع التيار.', 'The game call takes the cable resistance at operating temperature; the maximum case takes it at 20 °C, because it is smaller, so the current rises.'),
  ner: T('مقنّن الـ NER في هذا المختبر قيمة نموذجية من مدى منشور؛ استعمل لوحة بيانات الـ NER الفعلية.', 'The NER rating in this lab is a typical value from a published range; use the actual NER nameplate.'),
  cap: T('حساب المختبر يضع سعة التتابع الصفري للشبكة C_0 على التوازي مع هذا المسار؛ مع NER تغيّر I″k1 هنا بأقل من 2 %، وفي شبكة غير مؤرّضة تصبح هي المحدِّد.', 'The lab\'s calculation puts the network zero-sequence capacitance C_0 in parallel with this path; with an NER it changes I″k1 here by under 2 %, and on an unearthed network it becomes the limit.'),
  terminals: T('القيمة عند أطراف المحوّل، لا عند نقطة توصيل المشترك بعد كابل الجهد المنخفض.', 'The value is at the transformer terminals, not at the customer connection point after the LV cable.'),
  general: T('صف «بين طورين» للاكتمال: هذا المختبر يحسب الصفين الآخرين. وبما أن Z_2 = Z_1 هنا، فصيغتا الموضوعين 1 و 2 هما الصفان الأول والثالث.', 'The phase-to-phase row is for completeness: this lab computes the other two. As Z_2 = Z_1 here, the formulas of topics 1 and 2 are the first and the third row.'),
  minCase: T('فحص إضافي: الحالة الدنيا (c أصغر، مصدر أضعف) تُستعمل للتأكد أن الحماية ترى أصغر عطل؛ مذكورة في «للمتقدمين».', 'An additional check: the minimum case (smaller c, weaker source) is used to make sure the protection sees the smallest fault; see «Going further».'),
};

export const HOWTO: Text[] = [
  T('اجمع المدخلات: U من المخطط أحادي الخط، و S″k من دراسة الشبكة، و z\'_L من ورقة بيانات الكابل، و ℓ من المخطط، و I_N من لوحة بيانات الـ NER، و S_r و u_k من لوحة بيانات المحوّل.', 'Collect the inputs: U from the single-line diagram, S″k from the network study, z\'_L from the cable datasheet, ℓ from the diagram, I_N from the NER nameplate, S_r and u_k from the transformer nameplate.'),
  T('قرّر الحالة قبل أن تحسب: حساب تشغيلي للحماية (c = 1)، أو الحالة القصوى لاختيار المهمات؛ لا تخلط بينهما.', 'Decide the case before you compute: an operating calculation for the protection (c = 1), or the maximum case to choose switchgear; never mix them.'),
  T('للعطل الثلاثي: Z_Q من S″k، ثم Z_L، ثم اجمعهما جمعًا مركّبًا، ثم I″k3 (الموضوع 1، الشاشة 1).', 'For a three-phase fault: Z_Q from S″k, then Z_L, add them as complex numbers, then I″k3 (topic 1, screen 1).'),
  T('لعطل طور-أرض: R_N من I_N، ثم Z_0، ثم I″k1 (الموضوع 2، الشاشة 2).', 'For a phase-to-earth fault: R_N from I_N, then Z_0, then I″k1 (topic 2, screen 2).'),
  T('خلف المحوّل: اختر S_b، واحسب I_b لكل جهة، وحوّل u_k إلى z_T، واجمع الممانعات بالوحدة النسبية (الموضوع 3، الشاشة 3).', 'Behind the transformer: choose S_b, compute I_b for each side, convert u_k to z_T, add the per-unit impedances (topic 3, screen 3).'),
  T('اكتب كل نتيجة مع حالتها (تشغيلية أو قصوى) ونقطتها (القضيب، RMU، أطراف المحوّل) ومصدر كل مدخل.', 'Write each result with its case (operating or maximum), its point (busbar, RMU, transformer terminals) and the source of each input.'),
];

export const WORKED = {
  e1: T('كل الخطوات محلولة لك؛ افتحها واحدة بعد أخرى بزر «الخطوة التالية».', 'Every step is worked for you; open them one by one with «Next step».'),
};
