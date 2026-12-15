import type { Text } from '../kit/teach';
import type { Sym, FormulaDef } from '../kit/template';

/**
 * The teaching template's data for the three-phase lab (docs/TEACHING-RULES.md, D-097, D-100). A predict-first lab:
 * every formula answers a «جرّب» item (√3 between the line and phase voltage is C1, the delta line current C2, the
 * neutral C4/C5, the constant total power C6), so the formulas, notes, prose and worked examples of a topic wait for its
 * screen. What is open before the screens (overview, symbol table, topic titles, transition lines, case cards,
 * how-to-use) holds no key of C1-C8 or Q1-Q3 (tests/unit/teaching-rules.test.ts lists them).
 */
const T = (ar: string, en: string): Text => ({ ar, en });

export const OVERVIEW = T(
  'كيف تُبنى الأنظمة ثلاثية الأطوار وكيف تُحسب: الجهود والتيارات في توصيلَي النجمة والمثلث، ثم تيار موصل التعادل، ثم القدرة الكلية للأطوار الثلاثة. «جرّب» يطلب منك أن تتوقّع في كل شاشة أولًا، و«افهم» يجمع المعادلات والأمثلة المحلولة بعد كل شاشة، و«تحقّق» يختبرك.',
  'How three-phase systems are built and computed: the voltages and currents of the star and delta connections, then the current in the neutral conductor, then the total power of the three phases. «Try» asks you to predict on each screen first, «Understand» gathers the formulas and worked examples after each screen, «Check» tests you.',
);

const sym = (id: string, tex: string, show: string, m: Text, unit: string, how: Sym['how'], src: Sym['src'], from?: Text, wait?: number): Sym => ({ id, tex, show, m, unit, how, src, from, wait });
const RATED = T('الجهد الاسمي على لوحة بيانات المحوّل وفي المخطط أحادي الخط (القيم القياسية في IEC 60038)', 'the rated voltage on the transformer nameplate and the single-line diagram (standard values in IEC 60038)');
const CLAMP = T('ملقط قياس التيار على كل طور في لوحة الجهد المنخفض، أو دراسة الأحمال', 'a clamp meter on each phase at the LV board, or the load study');

export const SYMS: Sym[] = [
  sym('Uph', 'U_{ph}', 'U_ph', T('جهد الطور: بين موصل طور وموصل التعادل', 'Phase voltage: between a phase conductor and the neutral conductor'), 'V', 'given', ['nameplate', 'sld'], RATED),
  sym('ULL', 'U_{LL}', 'U_LL', T('جهد الخط: بين موصلَي طورين', 'Line voltage: between two phase conductors'), 'V', 'given', ['nameplate', 'sld'], RATED),
  sym('Ubr', 'U_{br}', 'U_br', T('الجهد على فرع واحد من الحمل (على ممانعة واحدة)', 'Voltage across one branch of the load (across one impedance)'), 'V', 'calculated', ['lab'], T('الموضوع 1', 'topic 1')),
  sym('R', 'R', 'R', T('مقاومة فرع واحد من الحمل', 'Resistance of one branch of the load'), 'Ω', 'given', ['datasheet'], T('بيانات الحمل من المصنّع', 'the maker\'s load data')),
  sym('X', 'X', 'X', T('مفاعلة فرع واحد من الحمل عند 60 Hz', 'Reactance of one branch of the load at 60 Hz'), 'Ω', 'given', ['datasheet'], T('بيانات الحمل من المصنّع', 'the maker\'s load data')),
  sym('Z', 'Z', 'Z', T('ممانعة فرع واحد من الحمل؛ في المعادلات مقدارها |Z|', 'Impedance of one branch of the load; the formulas use its magnitude |Z|'), 'Ω', 'calculated', ['lab'], T('|Z| = √(R² + X²) من بيانات الحمل', '|Z| = √(R² + X²) from the load data')),
  sym('Ibr', 'I_{br}', 'I_br', T('التيار في فرع واحد من الحمل', 'Current in one branch of the load'), 'A', 'calculated', ['lab'], T('من U_br و |Z| (الموضوع 1)', 'from U_br and |Z| (topic 1)')),
  sym('IL', 'I_L', 'I_L', T('تيار الخط: في موصل طور واحد من موصلات التغذية', 'Line current: in one phase conductor of the supply'), 'A', 'calculated', ['lab'], T('الموضوع 1، أو يُقاس بملقط', 'topic 1, or measured with a clamp meter')),
  sym('Ia', 'I_a', 'I_a', T('مقدار تيار الطور A في حمل نجمي بأربعة أسلاك', 'Magnitude of the current of phase A in a four-wire star load'), 'A', 'measured', ['survey'], CLAMP),
  sym('Ib', 'I_b', 'I_b', T('تيار الطور B في الحمل نفسه', 'Current of phase B in the same load'), 'A', 'measured', ['survey'], CLAMP),
  sym('Ic', 'I_c', 'I_c', T('تيار الطور C في الحمل نفسه', 'Current of phase C in the same load'), 'A', 'measured', ['survey'], CLAMP),
  // the phasors (magnitude and angle) the neutral formula adds; their meaning says «phasor», C4's word key, so it waits (review r4 I-3)
  sym('Iap', '\\underline{I}_a', 'I\u0332_a', T('تيار الطور A متّجهًا: مقداره I_a وزاويته', 'Current of phase A as a phasor: its magnitude I_a and its angle'), 'A', 'calculated', ['lab'], T('من I_a وتسلسل الأطوار وزاوية الحمل (الموضوع 2)', 'from I_a, the phase sequence and the load angle (topic 2)'), 2),
  sym('Ibp', '\\underline{I}_b', 'I\u0332_b', T('تيار الطور B متّجهًا', 'Current of phase B as a phasor'), 'A', 'calculated', ['lab'], T('الموضوع 2', 'topic 2'), 2),
  sym('Icp', '\\underline{I}_c', 'I\u0332_c', T('تيار الطور C متّجهًا', 'Current of phase C as a phasor'), 'A', 'calculated', ['lab'], T('الموضوع 2', 'topic 2'), 2),
  sym('IN', 'I_N', 'I_N', T('مقدار التيار في موصل التعادل', 'Magnitude of the current in the neutral conductor'), 'A', 'calculated', ['lab'], T('الموضوع 2، أو يُقاس بملقط على موصل التعادل', 'topic 2, or measured with a clamp meter on the neutral')),
  sym('phi', '\\varphi', 'φ', T('الزاوية بين جهد الطور وتيار الطور نفسه', 'Angle between a phase voltage and the current of the same phase'), '°', 'given', ['datasheet'], T('cos φ من بيانات الحمل أو من عدّاد القدرة', 'cos φ from the load data or a power meter')),
  sym('P', 'P', 'P', T('القدرة الفعّالة الكلية للأطوار الثلاثة', 'Total active power of the three phases'), 'W', 'calculated', ['lab'], T('من الجهود والتيارات و cos φ (الموضوع 3)، أو يقرؤها عدّاد القدرة', 'from the voltages, the currents and cos φ (topic 3), or read on a power meter')),
];

const st = (s: string, ar: string, en: string) => ({ sym: s, say: T(ar, en) });
export const FORMULAS: Record<string, FormulaDef> = {
  ull: { id: 'ull', name: T('جهد الخط في النجمة', 'Line voltage in star'), syms: ['ULL', 'Uph'], steps: [
    st('ULL', 'ما نحسبه: الجهد بين خطّين في النجمة.', 'What we compute: the voltage between two lines of a star.'),
    st('Uph', '√3 مرة جهد الطور: الفرق بين جهدي طورين بينهما 120°.', '√3 times the phase voltage: the difference of two phase voltages 120° apart.'),
  ] },
  ibr: { id: 'ibr', name: T('تيار الفرع', 'Branch current'), syms: ['Ibr', 'Ubr', 'Z'], steps: [
    st('Ibr', 'ما نحسبه: التيار في ممانعة واحدة.', 'What we compute: the current in one impedance.'),
    st('Ubr', 'الجهد الذي يقع على هذه الممانعة…', 'The voltage across this impedance…'),
    st('Z', '…مقسومًا على مقدار ممانعتها.', '…divided by the magnitude of its impedance.'),
  ] },
  il: { id: 'il', name: T('تيار الخط في المثلث', 'Line current in delta'), syms: ['IL', 'Ibr'], steps: [
    st('IL', 'ما نحسبه: التيار في موصل التغذية.', 'What we compute: the current in a supply conductor.'),
    st('Ibr', '√3 مرة تيار الفرع: الخط يحمل فرق تيارَي فرعين بينهما 120°.', '√3 times the branch current: the line carries the difference of two branch currents 120° apart.'),
  ] },
  in: { id: 'in', name: T('تيار التعادل (جمع متّجهات)', 'Neutral current (a phasor sum)'), syms: ['IN', 'Iap', 'Ibp', 'Icp'], steps: [
    st('IN', 'ما نحسبه: مقدار التيار العائد في موصل التعادل.', 'What we compute: the magnitude of the current returning in the neutral conductor.'),
    st('Iap', 'تيار الطور A بمقداره وزاويته…', 'The current of phase A, with its magnitude and angle…'),
    st('Ibp', '…زائد تيار الطور B، متأخرًا 120°…', '…plus the current of phase B, 120° behind…'),
    st('Icp', '…زائد تيار الطور C، متأخرًا 240°: تُجمع كمتّجهات لا كأعداد.', '…plus the current of phase C, 240° behind: they add as phasors, not as numbers.'),
  ] },
  psum: { id: 'psum', name: T('القدرة الكلية: جمع الأطوار', 'Total power: the sum of the phases'), syms: ['P', 'Uph', 'Ia', 'Ib', 'Ic', 'phi'], steps: [
    st('P', 'ما نحسبه: القدرة الفعّالة للأطوار الثلاثة معًا.', 'What we compute: the active power of the three phases together.'),
    st('Uph', 'جهد الطور…', 'The phase voltage…'),
    st('Ia', '…مضروبًا في تيار الطور A…', '…times the current of phase A…'),
    st('Ib', '…وتيار الطور B…', '…and of phase B…'),
    st('Ic', '…وتيار الطور C، كلٌّ بمقداره…', '…and of phase C, each by its magnitude…'),
    st('phi', '…ثم في cos φ، وهو هنا واحد للأطوار الثلاثة.', '…then times cos φ, the same for the three phases here.'),
  ] },
  p: { id: 'p', name: T('القدرة الكلية لحمل متوازن', 'Total power of a balanced load'), syms: ['P', 'ULL', 'IL', 'phi'], steps: [
    st('P', 'ما نحسبه: القدرة الفعّالة الكلية.', 'What we compute: the total active power.'),
    st('ULL', '√3 مرة جهد الخط…', '√3 times the line voltage…'),
    st('IL', '…مضروبًا في تيار الخط، وهو واحد في الأطوار الثلاثة…', '…times the line current, the same in the three phases…'),
    st('phi', '…وفي cos φ.', '…and cos φ.'),
  ] },
};

/** Rule 2: one branch, two connections; and the general power sum with the balanced case as a variant. */
export const VARIANTS = {
  yd: { caption: T('فرع واحد، وتوصيلان: ما يقع على الفرع وما يحمله الخط', 'One branch, two connections: what the branch sees and what the line carries'), head: ['U_br', 'I_L'],
    rows: [{ name: T('نجمة Y', 'Star Y'), v: ['U_LL/√3', 'I_br'] }, { name: T('مثلث Δ', 'Delta Δ'), v: ['U_LL', '√3·I_br'] }] },
  p: { caption: T('القدرة الكلية: الجمع العام، والحمل المتوازن حالة منه', 'Total power: the general sum, and the balanced load as one case of it'), head: ['P'],
    rows: [{ name: T('أي حمل (cos φ واحد في الأطوار)', 'Any load (one cos φ in all phases)'), v: ['U_ph·(I_a + I_b + I_c)·cos φ'] }, { name: T('متوازن: I_a = I_b = I_c = I_L', 'Balanced: I_a = I_b = I_c = I_L'), v: ['√3·U_LL·I_L·cos φ'] }] },
};

export const TOPICS = {
  yd: {
    title: T('النجمة والمثلث', 'Star and delta'),
    case: {
      title: T('حالة: حمل يوصَّل نجمةً أو مثلثًا', 'Case: a load connected in star or in delta'),
      scenario: T('حمل ثلاثي الأطوار متوازن على جهة الجهد المنخفض لمحوّل توزيع؛ فروعه الثلاثة ممانعات متساوية، توصَّل نجمةً أو مثلثًا.', 'A balanced three-phase load on the LV side of a distribution transformer; its three branches are equal impedances, connected in star or in delta.'),
      involved: T('جهد النظام من المخطط أحادي الخط أو لوحة بيانات المحوّل، وممانعة الفرع من بيانات الحمل، وطريقة التوصيل من صندوق أطراف الحمل.', 'The system voltage from the single-line diagram or the transformer nameplate; the branch impedance from the load data; the connection from the load\'s terminal box.'),
      decides: T('الجهد على كل فرع والتيار في كل خط، ومنه يُختار الكابل والحماية.', 'The voltage across each branch and the current in each line, from which the cable and the protection are chosen.'),
    },
  },
  neutral: {
    title: T('تيار التعادل', 'The neutral current'),
    bridge: T('الموضوع التالي: ما يحمله موصل التعادل في حمل نجمي بأربعة أسلاك.', 'Next: what the neutral conductor of a four-wire star load carries.'),
    case: {
      title: T('حالة: مغذٍّ بأربعة أسلاك وأحمال بيوت مختلفة', 'Case: a four-wire feeder with different house loads'),
      scenario: T('بيوت على مغذٍّ جهد منخفض بأربعة أسلاك تأخذ تيارات مختلفة على الأطوار A و B و C.', 'Houses on a four-wire LV feeder take different currents on phases A, B and C.'),
      involved: T('تيارات الأطوار من قياس بالملقط في لوحة الجهد المنخفض أو من دراسة الأحمال، وتسلسل الأطوار.', 'The phase currents from a clamp-meter measurement at the LV board or from the load study; the phase sequence.'),
      decides: T('التيار في موصل التعادل، وعليه يُختار مقطعه وحمايته.', 'The current in the neutral conductor, which its size and its protection must carry.'),
    },
  },
  power: {
    title: T('القدرة الكلية', 'The total power'),
    bridge: T('الموضوع التالي: القدرة التي تنقلها الأطوار الثلاثة معًا.', 'Next: the power the three phases deliver together.'),
    case: {
      title: T('حالة: قدرة حمل ثلاثي الأطوار', 'Case: the power of a three-phase load'),
      scenario: T('حمل ثلاثي الأطوار على الجهد المنخفض، متوازن أو غير متوازن، يُراد معرفة قدرته الفعّالة.', 'A three-phase LV load, balanced or not, whose active power is wanted.'),
      involved: T('جهد الطور، وتيارات الأطوار، ومعامل القدرة، من القياس في اللوحة أو من بيانات الحمل.', 'The phase voltage, the phase currents and the power factor, from measurements at the board or from the load data.'),
      decides: T('القدرة الفعّالة التي يأخذها الحمل، ومنها فاتورة الطاقة وتحميل المحوّل.', 'The active power the load takes, which sets the energy bill and the transformer loading.'),
    },
  },
};

export const NOTES = {
  grid: T('«شبكتك» في هذا المختبر: جهة الجهد المنخفض لمحوّل 1000 kVA، بالتسلسل ABC، والأحمال ممانعات مثالية (بلا توافقيات).', '«Your grid» in this lab: the LV side of a 1000 kVA transformer, sequence ABC, and the loads are ideal impedances (no harmonics).'),
  phasor: T('التيارات والجهود هنا متّجهات: تُجمع بزواياها. القراءات تكتب المقدار ثم الزاوية.', 'Currents and voltages here are phasors: they add with their angles. The readouts print the magnitude, then the angle.'),
  samePf: T('معادلة الجمع تأخذ معامل قدرة واحدًا للأطوار الثلاثة، كما في الشاشة 3؛ إن اختلف فاجمع U_ph·I·cos φ لكل طور على حدة.', 'The sum formula takes one power factor for the three phases, as on screen 3; if they differ, add U_ph·I·cos φ for each phase on its own.'),
  limits: T('حدود عدم التوازن في كود الشبكة لجهد التتابع السالب، لا لتيار التعادل؛ انظر «للمتقدمين».', 'The Grid Code unbalance limits are for negative-sequence voltage, not for the neutral current; see «Going further».'),
};

export const HOWTO: Text[] = [
  T('اجمع المدخلات: جهد النظام من المخطط أحادي الخط أو لوحة بيانات المحوّل، وممانعة الفرع من بيانات الحمل، وتيارات الأطوار ومعامل القدرة من القياس أو دراسة الأحمال.', 'Collect the inputs: the system voltage from the single-line diagram or the transformer nameplate; the branch impedance from the load data; the phase currents and the power factor from measurements or the load study.'),
  T('حدّد طريقة التوصيل (نجمة أو مثلث)، ثم احسب الجهد على كل فرع وتيار الفرع وتيار الخط (الموضوع 1).', 'Find the connection (star or delta), then compute the voltage across each branch, the branch current and the line current (topic 1).'),
  T('لحمل نجمي بأربعة أسلاك احسب تيار التعادل بالموضوع 2.', 'For a four-wire star load, compute the neutral current with topic 2.'),
  T('احسب القدرة الفعّالة الكلية بمعادلة الموضوع 3 التي تناسب الحمل.', 'Compute the total active power with the formula of topic 3 that fits the load.'),
  T('اكتب كل قيمة مع مصدرها؛ وكل ما هو افتراض هنا استبدله بقيمة من مستند حقيقي قبل أن تعتمد عليه.', 'Write every value with its source; replace every assumption here with a value from a real document before you rely on it.'),
];

/** Intros of the worked examples (rule 4: the inputs block carries every number; the intro only says what is asked). */
export const WORKED = {
  e1: T('الخطوة الأخيرة عليك: اكتب القيمة ثم تحقّق.', 'The last step is yours: type the value, then check.'),
  e2: T('الخطوة الأخيرة عليك.', 'The last step is yours.'),
  e3: T('الخطوة الأخيرة عليك.', 'The last step is yours.'),
};
