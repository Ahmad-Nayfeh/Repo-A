import type { Text } from '../kit/teach';
import type { Sym, FormulaDef } from '../kit/template';

/**
 * The teaching template's data for the distribution transformer lab (docs/TEACHING-RULES.md, D-097, D-099). A
 * predict-first concept lab: several formulas answer a «جرّب» item outright (k_max is C7 and C9, the tap formula is C10
 * and C11), so a topic's formulas, notes, prose and worked examples wait for its screen. What is open before the screens
 * (overview, symbol table, topic titles, transition lines, case cards, how-to-use) holds no key of C1-C18 or Q1-Q6 and
 * none of their word keys (the unit test lists them).
 */
const T = (ar: string, en: string): Text => ({ ar, en });

export const OVERVIEW = T(
  'محوّل التوزيع 13.8/0.4 kV من لوحة بياناته: التيار المقنّن وتيار القصر على أطراف الجهد المنخفض، وهبوط الجهد تحت الحمل، والمفاقيد والكفاءة، ومبدّل الجهد، ومجموعة التوصيل Dyn11، والتشغيل المتوازي. «جرّب» يبني السلسلة ويريك كل موضوع بأرقام تتوقّعها أولًا، و«افهم» يجمع المعادلات والأمثلة بعد كل شاشة، و«تحقّق» يختبرك.',
  'The 13.8/0.4 kV distribution transformer from its nameplate: the rated current and the LV terminal fault current, the voltage drop under load, the losses and the efficiency, the tap changer, the Dyn11 vector group, and parallel operation. «Try» builds the chain and shows each topic with numbers you predict first, «Understand» gathers the formulas and worked examples after each screen, «Check» tests you.',
);

const sym = (id: string, tex: string, show: string, m: Text, unit: string, how: Sym['how'], src: Sym['src'], from?: Text): Sym => ({ id, tex, show, m, unit, how, src, from });

export const SYMS: Sym[] = [
  sym('Sr', 'S_r', 'S_r', T('القدرة المقنّنة للمحوّل', 'Transformer rated power'), 'kVA', 'given', ['nameplate', 'sld']),
  sym('Ur', 'U_r', 'U_r', T('الجهد المقنّن بين الخطوط للجهة المعنية', 'Rated line-to-line voltage of the side concerned'), 'kV', 'given', ['nameplate']),
  sym('In', 'I_n', 'I_n', T('التيار المقنّن للجهة المعنية', 'Rated current of the side concerned'), 'A', 'calculated', ['lab']),
  sym('uk', 'u_k', 'u_k', T('جهد الممانعة نسبةً إلى الجهد المقنّن؛ يُكتب في المعادلة كسرًا عشريًا', 'Impedance (short-circuit) voltage relative to rated voltage; written as a decimal fraction in the formula'), '%', 'given', ['nameplate', 'test']),
  sym('Ik', 'I_k', 'I_k', T('تيار القصر الثلاثي على أطراف الجهد المنخفض مع مصدر قوي جدًا', 'Three-phase LV terminal fault current with an infinitely strong source'), 'A', 'calculated', ['lab'], T('حدّ أعلى؛ مختبر القصر يضيف ممانعة الشبكة', 'an upper bound; the short-circuit lab adds the network impedance')),
  sym('Pk', 'P_k', 'P_k', T('مفاقيد الحمل عند التيار المقنّن (75 °C)', 'Load losses at rated current (75 °C)'), 'kW', 'measured', ['test'], T('تقرير اختبار المصنع؛ مواصفة الشراء تحدّد أقصاها', 'the routine test report; the purchase specification sets their maximum')),
  sym('P0', 'P_0', 'P_0', T('مفاقيد اللاحمل في القلب عند الجهد المقنّن', 'No-load (core) losses at rated voltage'), 'kW', 'measured', ['test'], T('تقرير اختبار المصنع؛ مواصفة الشراء تحدّد أقصاها', 'the routine test report; the purchase specification sets their maximum')),
  sym('uR', 'u_R', 'u_R', T('الجزء المقاوم من جهد الممانعة', 'Resistive part of the impedance voltage'), '%', 'calculated', ['lab']),
  sym('uX', 'u_X', 'u_X', T('الجزء المفاعل من جهد الممانعة', 'Reactive part of the impedance voltage'), '%', 'calculated', ['lab']),
  sym('k', 'k', 'k', T('الحمل نسبةً إلى التيار المقنّن', 'Load as a fraction of rated current'), '', 'given', ['planning'], T('من توقّع الحمل، أو من الحمل المقيس مقسومًا على I_n', 'from the load forecast, or the measured load divided by I_n')),
  sym('phi', '\\varphi', 'φ', T('زاوية معامل القدرة للحمل', 'Load power-factor angle'), '°', 'given', ['planning'], T('cos φ من قياس الحمل أو أساس التخطيط', 'cos φ from a load measurement or the planning basis')),
  sym('A', 'A', 'A', T('جزء الهبوط في اتجاه الجهد (التقريب الأول)', 'Part of the drop along the voltage (the first approximation)'), 'pu', 'calculated', ['lab']),
  sym('B', 'B', 'B', T('جزء الهبوط العمودي على الجهد', 'Part of the drop at right angles to the voltage'), 'pu', 'calculated', ['lab']),
  sym('du', '\\Delta u', 'Δu', T('هبوط الجهد بين اللاحمل والحمل، نسبةً إلى الجهد المقنّن', 'Voltage drop from no load to load, relative to rated voltage'), '%', 'calculated', ['lab'], T('IEC 60076-8 (هبوط الجهد في المحوّل)', 'IEC 60076-8 (voltage regulation)')),
  sym('P', 'P', 'P', T('المفاقيد الكلية عند الحمل k', 'Total losses at load k'), 'kW', 'calculated', ['lab']),
  sym('eta', '\\eta', 'η', T('الكفاءة: الخرج مقسومًا على الدخل', 'Efficiency: output over input'), '%', 'calculated', ['lab']),
  sym('kmax', 'k_{max}', 'k_max', T('الحمل الذي تبلغ عنده الكفاءة أعلاها', 'The load at which the efficiency peaks'), '', 'calculated', ['lab']),
  sym('u1', 'u_1', 'u_1', T('جهد الجهة المتوسطة نسبةً إلى جهدها المقنّن', 'MV voltage relative to its rated voltage'), 'pu', 'measured', ['survey'], T('قياس في المحطة (SCADA) أو دراسة سريان الحمل', 'a measurement at the substation (SCADA) or a load-flow study')),
  sym('tau', '\\tau', 'τ', T('ضبط مبدّل الجهد: الفرق في لفّات الجهة المتوسطة عن المقنّن', 'Tap setting: the change of the MV turns from rated'), '%', 'chosen', ['nameplate'], T('الأوضاع الخمسة على لوحة البيانات (±2.5 % و ±5 %)', 'the five positions on the nameplate (±2.5 % and ±5 %)')),
  sym('u20', 'u_{20}', 'u_20', T('جهد الجهة المنخفضة بلا حمل، نسبةً إلى جهدها المقنّن', 'LV voltage at no load, relative to its rated voltage'), 'pu', 'calculated', ['lab']),
  sym('If', 'I_f', 'I_f', T('تيار عطل أرضي على طور واحد عند أطراف الجهد المنخفض', 'Earth-fault current on one phase at the LV terminals'), 'A', 'calculated', ['study'], T('دراسة القصر (مختبر القصر، الشاشة 3)', 'the fault study (the short-circuit lab, screen 3)')),
  sym('UHV', 'U_{HV}', 'U_HV', T('الجهد المقنّن بين الخطوط لجهة الجهد المتوسط', 'Rated line-to-line voltage of the MV side'), 'kV', 'given', ['nameplate']),
  sym('ULV', 'U_{LV}', 'U_LV', T('الجهد المقنّن بين الخطوط لجهة الجهد المنخفض', 'Rated line-to-line voltage of the LV side'), 'kV', 'given', ['nameplate']),
  sym('IHV', 'I_{HV}', 'I_HV', T('التيار في كل من خطّي الجهد المتوسط اللذين يحملان العطل', 'Current in each of the two MV lines that carry the fault'), 'A', 'calculated', ['lab']),
  sym('EA', 'E_A', 'E_A', T('جهد اللاحمل للمحوّل A على الجهة المنخفضة، بمبدّله وزاوية مجموعته', 'No-load LV voltage of unit A, with its tap and its group angle'), 'pu', 'calculated', ['lab']),
  sym('EB', 'E_B', 'E_B', T('جهد اللاحمل للمحوّل B، بمبدّله وزاوية مجموعته', 'No-load LV voltage of unit B, with its tap and its group angle'), 'pu', 'calculated', ['lab']),
  sym('zA', 'z_A', 'z_A', T('ممانعة المحوّل A بالوحدة النسبية على أساس مشترك', 'Impedance of unit A in per unit on a common base'), 'pu', 'calculated', ['lab'], T('(u_R + j u_X) مضروبة في القدرة الأساس على قدرة المحوّل', '(u_R + j u_X) times the base power over the unit\'s rating')),
  sym('zB', 'z_B', 'z_B', T('ممانعة المحوّل B بالوحدة النسبية على الأساس نفسه', 'Impedance of unit B in per unit on the same base'), 'pu', 'calculated', ['lab']),
  sym('Ic', 'I_c', 'I_c', T('التيار الدائر بين محوّلين على التوازي، بلا حمل', 'Circulating current between two units in parallel, at no load'), 'pu', 'calculated', ['lab'], T('بالأمبير: مضروبًا في I_n على الجهة المنخفضة', 'in amperes: times I_n on the LV side')),
  sym('S', 'S', 'S', T('الحمل الكلي على المحوّلين', 'Total load on the two units'), 'kVA', 'given', ['planning']),
  sym('SA', 'S_A', 'S_A', T('نصيب المحوّل A من الحمل', 'Share of the load carried by unit A'), 'kVA', 'calculated', ['lab']),
  sym('SrA', 'S_{rA}', 'S_rA', T('القدرة المقنّنة للمحوّل A', 'Rated power of unit A'), 'kVA', 'given', ['nameplate']),
  sym('SrB', 'S_{rB}', 'S_rB', T('القدرة المقنّنة للمحوّل B', 'Rated power of unit B'), 'kVA', 'given', ['nameplate']),
  sym('ukA', 'u_{kA}', 'u_kA', T('جهد الممانعة للمحوّل A', 'Impedance voltage of unit A'), '%', 'given', ['nameplate']),
  sym('ukB', 'u_{kB}', 'u_kB', T('جهد الممانعة للمحوّل B', 'Impedance voltage of unit B'), '%', 'given', ['nameplate']),
];

const st = (s: string, ar: string, en: string) => ({ sym: s, say: T(ar, en) });
export const FORMULAS: Record<string, FormulaDef> = {
  in: { id: 'in', name: T('التيار المقنّن', 'Rated current'), syms: ['In', 'Sr', 'Ur'], steps: [
    st('In', 'ما نحسبه: التيار المقنّن على جهة واحدة.', 'What we compute: the rated current on one side.'),
    st('Sr', 'القدرة المقنّنة نفسها على الجهتين…', 'The same rated power on both sides…'),
    st('Ur', '…مقسومة على √3 وجهد تلك الجهة.', '…divided by √3 and that side\'s voltage.'),
  ] },
  ik: { id: 'ik', name: T('تيار القصر مع مصدر قوي جدًا', 'Fault current with an infinitely strong source'), syms: ['Ik', 'In', 'uk'], steps: [
    st('Ik', 'ما نحسبه: أكبر تيار قصر على أطراف الجهد المنخفض.', 'What we compute: the largest fault current at the LV terminals.'),
    st('In', 'التيار المقنّن للجهة المنخفضة…', 'The LV rated current…'),
    st('uk', '…مقسومًا على جهد الممانعة كسرًا عشريًا.', '…divided by the impedance voltage as a decimal fraction.'),
  ] },
  ur: { id: 'ur', name: T('الجزء المقاوم', 'The resistive part'), syms: ['uR', 'Pk', 'Sr'], steps: [
    st('uR', 'ما نحسبه: الجزء المقاوم من جهد الممانعة.', 'What we compute: the resistive part of the impedance voltage.'),
    st('Pk', 'مفاقيد الحمل من تقرير الاختبار…', 'The load losses from the test report…'),
    st('Sr', '…مقسومة على القدرة المقنّنة بالوحدة نفسها.', '…divided by the rated power in the same unit.'),
  ] },
  ux: { id: 'ux', name: T('الجزء المفاعل', 'The reactive part'), syms: ['uX', 'uk', 'uR'], steps: [
    st('uX', 'ما نحسبه: الجزء المفاعل.', 'What we compute: the reactive part.'),
    st('uk', 'جهد الممانعة هو الوتر…', 'The impedance voltage is the hypotenuse…'),
    st('uR', '…والجزء المقاوم ضلع؛ الباقي هو المفاعل.', '…and the resistive part one side; the rest is the reactive part.'),
  ] },
  a: { id: 'a', name: T('الجزء في اتجاه الجهد', 'The part along the voltage'), syms: ['A', 'k', 'uR', 'phi', 'uX'], steps: [
    st('A', 'ما نحسبه: الجزء من الهبوط الذي يقع في اتجاه الجهد.', 'What we compute: the part of the drop that lies along the voltage.'),
    st('k', 'يتناسب مع الحمل…', 'It is proportional to the load…'),
    st('uR', '…الجزء المقاوم…', '…the resistive part…'),
    st('phi', '…مضروبًا في cos φ، والمفاعل في sin φ…', '…times cos φ, and the reactive part times sin φ…'),
    st('uX', '…والجزء المفاعل.', '…and the reactive part.'),
  ] },
  b: { id: 'b', name: T('الجزء العمودي', 'The part at right angles'), syms: ['B', 'k', 'uX', 'phi', 'uR'], steps: [
    st('B', 'ما نحسبه: الجزء العمودي على الجهد.', 'What we compute: the part at right angles to the voltage.'),
    st('k', 'يتناسب مع الحمل…', 'It is proportional to the load…'),
    st('uX', '…الجزء المفاعل…', '…the reactive part…'),
    st('phi', '…مضروبًا في cos φ، ناقص المقاوم في sin φ…', '…times cos φ, minus the resistive part times sin φ…'),
    st('uR', '…والجزء المقاوم.', '…and the resistive part.'),
  ] },
  reg: { id: 'reg', name: T('هبوط الجهد الكامل (IEC 60076-8)', 'Complete voltage regulation (IEC 60076-8)'), syms: ['du', 'A', 'B'], steps: [
    st('du', 'ما نحسبه: هبوط الجهد الكامل.', 'What we compute: the complete voltage drop.'),
    st('A', 'الجزء في اتجاه الجهد يُضاف إلى 1…', 'The part along the voltage adds to 1…'),
    st('B', '…والجزء العمودي بالعامل j؛ مقدار الناتج ناقص 1.', '…and the part at right angles with the factor j; the magnitude of the sum, minus 1.'),
  ] },
  loss: { id: 'loss', name: T('المفاقيد الكلية', 'Total losses'), syms: ['P', 'P0', 'k', 'Pk'], steps: [
    st('P', 'ما نحسبه: المفاقيد عند الحمل k.', 'What we compute: the losses at load k.'),
    st('P0', 'مفاقيد القلب ثابتة ما دام الجهد موجودًا…', 'The core losses are constant while the voltage is present…'),
    st('k', '…ومفاقيد الملفات تكبر مع مربّع الحمل…', '…and the winding losses grow with the square of the load…'),
    st('Pk', '…من قيمتها عند التيار المقنّن.', '…from their value at rated current.'),
  ] },
  eta: { id: 'eta', name: T('الكفاءة', 'Efficiency'), syms: ['eta', 'k', 'Sr', 'phi', 'P'], steps: [
    st('eta', 'ما نحسبه: الكفاءة.', 'What we compute: the efficiency.'),
    st('k', 'الخرج: الحمل…', 'The output: the load…'),
    st('Sr', '…مضروبًا في القدرة المقنّنة…', '…times the rated power…'),
    st('phi', '…وفي cos φ؛ وفي المقام الخرج نفسه…', '…and cos φ; below, the same output…'),
    st('P', '…زائد المفاقيد الكلية.', '…plus the total losses.'),
  ] },
  km: { id: 'km', name: T('حمل الكفاءة القصوى', 'Load of maximum efficiency'), syms: ['kmax', 'P0', 'Pk'], steps: [
    st('kmax', 'ما نحسبه: الحمل الذي تبلغ عنده الكفاءة أعلاها.', 'What we compute: the load at which the efficiency peaks.'),
    st('P0', 'الجذر التربيعي لمفاقيد القلب…', 'The square root of the core losses…'),
    st('Pk', '…مقسومة على مفاقيد الحمل.', '…over the load losses.'),
  ] },
  tap: { id: 'tap', name: T('جهد اللاحمل مع مبدّل الجهد', 'No-load voltage with the tap changer'), syms: ['u20', 'u1', 'tau'], steps: [
    st('u20', 'ما نحسبه: جهد الجهة المنخفضة بلا حمل.', 'What we compute: the LV voltage at no load.'),
    st('u1', 'جهد الجهة المتوسطة نسبةً إلى المقنّن…', 'The MV voltage relative to rated…'),
    st('tau', '…مقسومًا على 1 زائد ضبط المبدّل كسرًا عشريًا.', '…divided by 1 plus the tap setting as a decimal fraction.'),
  ] },
  dyn: { id: 'dyn', name: T('ما تراه خطوط الجهد المتوسط من عطل أرضي على الجهد المنخفض', 'What the MV lines carry for an LV earth fault'), syms: ['IHV', 'If', 'ULV', 'UHV'], steps: [
    st('IHV', 'ما نحسبه: التيار في خطّي الجهد المتوسط.', 'What we compute: the current in the two MV lines.'),
    st('If', 'تيار العطل الأرضي على الطور…', 'The earth-fault current on the phase…'),
    st('ULV', '…مضروبًا في جهد الجهة المنخفضة…', '…times the LV voltage…'),
    st('UHV', '…مقسومًا على √3 وجهد الجهة المتوسطة: نسبة لفّات الملفين.', '…divided by √3 and the MV voltage: the turns ratio of the two windings.'),
  ] },
  ic: { id: 'ic', name: T('التيار الدائر بين محوّلين', 'Circulating current between two units'), syms: ['Ic', 'EA', 'EB', 'zA', 'zB'], steps: [
    st('Ic', 'ما نحسبه: التيار الذي يدور بين المحوّلين بلا حمل.', 'What we compute: the current that circulates between the units at no load.'),
    st('EA', 'جهد اللاحمل للأول…', 'The no-load voltage of the first…'),
    st('EB', '…ناقص جهد اللاحمل للثاني، عددين مركّبين…', '…minus that of the second, as complex numbers…'),
    st('zA', '…مقسومًا على ممانعتي المحوّلين في الحلقة…', '…divided by the two units\' impedances in the loop…'),
    st('zB', '…على الأساس نفسه.', '…on the same base.'),
  ] },
  share: { id: 'share', name: T('تقاسم الحمل (IEC 60076-8)', 'Load sharing (IEC 60076-8)'), syms: ['SA', 'S', 'SrA', 'ukA', 'SrB', 'ukB'], steps: [
    st('SA', 'ما نحسبه: نصيب المحوّل A.', 'What we compute: the share of unit A.'),
    st('S', 'الحمل الكلي…', 'The total load…'),
    st('SrA', '…مضروبًا في قدرة A…', '…times A\'s rating…'),
    st('ukA', '…مقسومة على جهد ممانعته…', '…over its impedance voltage…'),
    st('SrB', '…نسبةً إلى المجموع مع قدرة B…', '…relative to the sum with B\'s rating…'),
    st('ukB', '…مقسومة على جهد ممانعته.', '…over its impedance voltage.'),
  ] },
};

export const TOPICS = {
  rated: {
    title: T('التيار المقنّن وتيار القصر', 'Rated current and fault current'),
    case: {
      title: T('حالة: المحوّل من لوحة بياناته', 'Case: the transformer from its nameplate'),
      scenario: T('محوّل توزيع 13.8/0.4 kV يعمل بحمله الكامل، ثم يقع عطل ثلاثي على أطراف جهده المنخفض.', 'A 13.8/0.4 kV distribution transformer runs at full load; then a three-phase fault happens at its LV terminals.'),
      involved: T('القدرة والجهدان وجهد الممانعة من لوحة البيانات، ومصدر الجهد المتوسط مفترض قويًا جدًا.', 'The rating, the two voltages and the impedance voltage from the nameplate; the MV source taken as infinitely strong.'),
      decides: T('التيار المقنّن على كل جهة، وأعلى تيار قصر على أطراف الجهد المنخفض.', 'The rated current on each side, and the highest fault current at the LV terminals.'),
    },
  },
  reg: {
    title: T('هبوط الجهد تحت الحمل', 'Voltage drop under load'),
    bridge: T('u_k يحدّ تيار القصر. الممانعة نفسها تُهبط الجهد في التشغيل اليومي؛ كم يهبط تحت الحمل؟', 'u_k limits the fault current. The same impedance lowers the voltage in daily operation; how much does it drop under load?'),
    case: {
      title: T('حالة: حمل متأخر على المحوّل', 'Case: a lagging load on the transformer'),
      scenario: T('المحوّل يحمل حملًا بمعامل قدرة متأخر، ويهبط الجهد المنخفض عند المشتركين.', 'The transformer carries a load at a lagging power factor, and the LV voltage at the customers falls.'),
      involved: T('u_k من لوحة البيانات و P_k من تقرير الاختبار، والحمل ومعامل قدرته من قياس الحمل أو التخطيط.', 'u_k from the nameplate and P_k from the test report; the load and its power factor from a load measurement or the plan.'),
      decides: T('هبوط الجهد في المحوّل عند هذا الحمل.', 'The voltage drop in the transformer at this load.'),
    },
  },
  eff: {
    title: T('المفاقيد والكفاءة', 'Losses and efficiency'),
    bridge: T('الممانعة تُهبط الجهد؛ ومقاومتها وقلبها يحوّلان جزءًا من القدرة إلى حرارة. كم يضيع؟', 'The impedance lowers the voltage; its resistance and its core also turn part of the power into heat. How much is lost?'),
    case: {
      title: T('حالة: محوّل يعمل بحمل جزئي', 'Case: a transformer at part load'),
      scenario: T('المحوّل يعمل طوال اليوم بأحمال مختلفة أقل من قدرته المقنّنة.', 'The transformer runs all day at loads that vary below its rating.'),
      involved: T('P_0 و P_k من تقرير الاختبار (وحدّاهما من مواصفة الشراء)، والحمل ومعامل قدرته من القياس أو التخطيط.', 'P_0 and P_k from the test report (their limits from the purchase specification); the load and its power factor from a measurement or the plan.'),
      decides: T('المفاقيد والكفاءة عند كل حمل، والحمل الذي تبلغ عنده الكفاءة أعلاها.', 'The losses and the efficiency at each load, and the load at which the efficiency peaks.'),
    },
  },
  tap: {
    title: T('مبدّل الجهد', 'The tap changer'),
    bridge: T('الهبوط في المحوّل يُضاف إلى أي انخفاض في جهد الشبكة المتوسطة. كيف يُعاد الجهد المنخفض إلى نطاقه؟', 'The drop in the transformer adds to any fall of the MV network voltage. How is the LV voltage brought back into its band?'),
    case: {
      title: T('حالة: جهد متوسط منخفض في المحطة', 'Case: a low MV voltage at the substation'),
      scenario: T('جهد الشبكة المتوسطة عند المحطة أقل من المقنّن، ويجب أن يبقى جهد المشتركين ضمن نطاقه.', 'The MV voltage at the substation is below rated, and the customers\' voltage must stay within its band.'),
      involved: T('ضبط مبدّل الجهد من لوحة البيانات، والجهد المتوسط من قياس المحطة، ونطاق الجهد من الكود، وهبوط الجهد من الموضوع 2.', 'The tap settings from the nameplate; the MV voltage from the substation measurement; the voltage band from the code; the drop from topic 2.'),
      decides: T('ضبط المبدّل الذي يُبقي جهد المشتركين ضمن النطاق من اللاحمل إلى الحمل.', 'The tap setting that keeps the customers\' voltage in the band from no load to load.'),
    },
  },
  dyn: {
    title: T('مجموعة التوصيل Dyn11', 'The Dyn11 vector group'),
    bridge: T('إلى هنا عُومل المحوّل كممانعة واحدة. توصيل ملفّيه (مثلث ونجمة) يغيّر الزاوية بين الجهتين وما تراه الجهة المتوسطة من عطل أرضي.', 'So far the transformer was one impedance. The way its windings are connected (delta and star) changes the angle between the sides and what the MV side sees of an earth fault.'),
    case: {
      title: T('حالة: عطل أرضي على الجهد المنخفض', 'Case: an earth fault on the LV side'),
      scenario: T('عطل بين طور واحد والأرض على أطراف الجهد المنخفض لمحوّل Dyn11، ومرحّل الجهد المتوسط فوقه.', 'A fault between one phase and earth at the LV terminals of a Dyn11 transformer, with the MV relay above it.'),
      involved: T('مجموعة التوصيل والجهدان من لوحة البيانات، وتيار العطل الأرضي من دراسة القصر.', 'The vector group and the two voltages from the nameplate; the earth-fault current from the fault study.'),
      decides: T('الزاوية بين الجهتين، وأيّ خطوط الجهد المتوسط تحمل تيار العطل وبأي مقدار.', 'The angle between the sides, and which MV lines carry the fault current, and how much.'),
    },
  },
  par: {
    title: T('التشغيل المتوازي', 'Parallel operation'),
    bridge: T('محوّل واحد قد لا يكفي الحمل. محوّلان على قضيب واحد يجب أن يتّفقا في الزاوية والنسبة، ثم يتقاسما الحمل.', 'One unit may not carry the load. Two units on one busbar must agree in angle and ratio, then share the load.'),
    case: {
      title: T('حالة: محوّلان على قضيب جهد منخفض واحد', 'Case: two units on one LV busbar'),
      scenario: T('محوّلان يغذّيان قضيب جهد منخفض واحدًا على التوازي.', 'Two transformers feed one LV busbar in parallel.'),
      involved: T('النسبة ومبدّل الجهد ومجموعة التوصيل و u_k من لوحتي البيانات، والحمل من التخطيط.', 'The ratio, the tap, the vector group and u_k from both nameplates; the load from the plan.'),
      decides: T('هل يجوز تشغيلهما على التوازي، والتيار الدائر بينهما، وكيف يتقاسمان الحمل.', 'Whether they may run in parallel, the current circulating between them, and how they share the load.'),
    },
  },
};

export const NOTES = {
  infinite: T('المصدر القوي جدًا افتراض يعطي حدًّا أعلى لتيار القصر؛ ممانعة الشبكة والكابل تُنقصه (مختبر القصر، الشاشة 3).', 'The infinitely strong source is an assumption that gives an upper bound of the fault current; the network and cable impedance lower it (the short-circuit lab, screen 3).'),
  sec: T('القدرة و u_k والمفاقيد في هذا المختبر هي القيم القصوى في مواصفة الشراء المنشورة لشركة الكهرباء السعودية؛ المحوّل الفعلي له قيمه في تقرير اختباره.', 'The ratings, u_k and losses in this lab are the maxima of the published Saudi Electricity Company purchase specification; an actual unit has its own values in its test report.'),
  approx: T('A وحده تقريب أول يكفي لأحمال التوزيع المعتادة؛ الشاشة 2 تعرضه بجانب القيمة الكاملة.', 'A alone is a first approximation; screen 2 shows it next to the complete value.'),
  pf: T('للحمل المتقدّم تنقلب إشارة sin φ في A و B، والمعادلتان نفساهما.', 'For a leading load sin φ changes sign in A and B; the formulas are the same.'),
  temp: T('P_k عند 75 °C كما في تقرير الاختبار؛ عند حرارة أخرى تتغيّر مقاومة الملفات، ولا يُصحّح ذلك هنا.', 'P_k is at 75 °C as in the test report; at another temperature the winding resistance changes, which is not corrected here.'),
  band: T('نطاق جهد المشترك ±5 % من الكود؛ هبوط كابلات الجهد المنخفض بعد المحوّل لا يُحسب هنا.', 'The customer voltage band is ±5 % from the code; the drop of the LV cables after the transformer is not computed here.'),
  turns: T('I_HV هنا بالمقدار؛ الخطّان يحملانه باتجاهين متعاكسين، والخط الثالث لا يحمل شيئًا.', 'I_HV here is a magnitude; the two lines carry it in opposite directions, and the third line carries nothing.'),
  share: T('معادلة التقاسم من IEC 60076-8 تأخذ المقادير فقط؛ الحساب المركّب في المختبر يختلف عنها بأقل من 0.1 kVA هنا.', 'The sharing formula of IEC 60076-8 takes magnitudes only; the lab\'s complex calculation differs from it by under 0.1 kVA here.'),
};

export const HOWTO: Text[] = [
  T('اجمع المدخلات من لوحة البيانات وتقرير الاختبار: S_r و U_r و u_k و P_0 و P_k وأوضاع المبدّل ومجموعة التوصيل.', 'Collect the inputs from the nameplate and the test report: S_r, U_r, u_k, P_0, P_k, the tap settings and the vector group.'),
  T('احسب I_n على كل جهة، و I_k كحدّ أعلى لتيار القصر (الموضوع 1).', 'Compute I_n on each side, and I_k as an upper bound of the fault current (topic 1).'),
  T('لهبوط الجهد عند حمل k ومعامل قدرة cos φ: u_R ثم u_X ثم A و B ثم Δu (الموضوع 2).', 'For the drop at load k and power factor cos φ: u_R, then u_X, then A and B, then Δu (topic 2).'),
  T('للمفاقيد والكفاءة عند k: P ثم η (الموضوع 3).', 'For the losses and the efficiency at k: P, then η (topic 3).'),
  T('اختر ضبط المبدّل من جهد المحطة المقيس وهبوط الحمل، وغيّره فقط كما تقول قواعد السلامة في الموضوع 4.', 'Choose the tap setting from the measured substation voltage and the load drop, and change it only as the safety rules in topic 4 say.'),
  T('قبل التوازي: افحص مجموعة التوصيل والنسبة أولًا، ثم التيار الدائر والتقاسم (الموضوع 6).', 'Before paralleling: check the vector group and the ratio first, then the circulating current and the sharing (topic 6).'),
  T('اكتب كل قيمة مع مصدرها؛ وكل ما هو افتراض هنا استبدله بقيمة من مستند حقيقي قبل أن تعتمد عليه.', 'Write every value with its source; replace every assumption here with a value from a real document before you rely on it.'),
];

/** Intros of the worked examples (rule 4: the inputs block carries every number; the intro only says what is asked). */
export const WORKED = {
  e1: T('كل الخطوات محلولة لك؛ افتحها واحدة بعد أخرى بزر «الخطوة التالية».', 'Every step is worked for you; open them one by one with «Next step».'),
  e2: T('الخطوات الثلاث الأخيرة عليك: اكتب القيمة ثم تحقّق.', 'The last three steps are yours: type the value, then check.'),
};
