import type { Text } from '../kit/teach';
import type { Sym, FormulaDef } from '../kit/template';

/**
 * The teaching template's data for the power lab (docs/TEACHING-RULES.md, D-097, D-100). A predict-first lab: the
 * formulas answer «جرّب» items outright (U_m = √2·U is C1, the angle of a coil C2, |S| C6, I ∝ 1/PF C7-C9, Q_c C11), so
 * a topic's formulas, notes, prose and worked examples wait for its screen. What is open before the screens (overview,
 * symbol table, topic titles, transition lines, case cards, how-to-use) holds no key of C1-C13 or Q1-Q4; the meaning of
 * Q, which would answer C5, waits for screen 2 (`wait`).
 */
const T = (ar: string, en: string): Text => ({ ar, en });

export const OVERVIEW = T(
  'ما القدرة في التيار المتردد ولماذا يهمّ معامل القدرة: الجهد والتيار كمتّجهات، ثم القدرة الفعّالة وغير الفعّالة والظاهرية، ثم كابل يغذّي حملًا بمعاملات قدرة مختلفة، ثم مجموعة مكثّفات على قضيب الجهد المنخفض. «جرّب» يطلب منك أن تتوقّع في كل شاشة أولًا، و«افهم» يجمع المعادلات والأمثلة المحلولة بعد كل شاشة، و«تحقّق» يختبرك.',
  'What AC power is and why the power factor matters: voltage and current as phasors, then the active, reactive and apparent power, then a cable that feeds a load at different power factors, then a capacitor bank on the LV busbar. «Try» asks you to predict on each screen first, «Understand» gathers the formulas and worked examples after each screen, «Check» tests you.',
);

const sym = (id: string, tex: string, show: string, m: Text, unit: string, how: Sym['how'], src: Sym['src'], from?: Text, wait?: number): Sym => ({ id, tex, show, m, unit, how, src, from, wait });
const METER = T('عدّاد قدرة أو جهاز جودة القدرة في اللوحة', 'a power meter or power-quality meter at the board');

export const SYMS: Sym[] = [
  sym('U', 'U', 'U', T('الجهد الفعّال (RMS) لتغذية أحادية الطور', 'RMS voltage of a single-phase supply'), 'V', 'given', ['standard'], T('الجهد الاسمي للتغذية (القيم القياسية في IEC 60038)', 'the nominal supply voltage (standard values in IEC 60038)')),
  sym('Um', 'U_m', 'U_m', T('ذروة موجة الجهد', 'Peak of the voltage wave'), 'V', 'calculated', ['lab'], T('من U (الموضوع 1)', 'from U (topic 1)')),
  sym('f', 'f', 'f', T('تردد التغذية', 'Supply frequency'), 'Hz', 'given', ['planning'], T('60 Hz في شبكة المملكة (كود الشبكة)', '60 Hz on the Saudi grid (the Grid Code)')),
  sym('R', 'R', 'R', T('مقاومة الحمل', 'Resistance of the load'), 'Ω', 'given', ['datasheet'], T('بيانات الحمل من المصنّع', 'the maker\'s load data')),
  sym('L', 'L', 'L', T('محاثة الملف', 'Inductance of the coil'), 'H', 'given', ['datasheet'], T('بيانات الملف من المصنّع؛ قيمة بالـ mH تُقسم على 1000 (50 mH = 0.050 H)', 'the maker\'s coil data; a value in mH is divided by 1000 (50 mH = 0.050 H)')),
  sym('X', 'X', 'X', T('مفاعلة الملف عند تردد التغذية', 'Reactance of the coil at the supply frequency'), 'Ω', 'calculated', ['lab'], T('من f و L (الموضوع 1)', 'from f and L (topic 1)')),
  sym('Z', 'Z', 'Z', T('ممانعة الحمل؛ في المعادلات مقدارها |Z|', 'Impedance of the load; the formulas use its magnitude |Z|'), 'Ω', 'calculated', ['lab'], T('من R و X (الموضوع 1)', 'from R and X (topic 1)')),
  sym('I', 'I', 'I', T('التيار الفعّال لحمل أحادي الطور', 'RMS current of a single-phase load'), 'A', 'calculated', ['lab'], T('من U و |Z| (الموضوع 1)، أو يُقاس بملقط', 'from U and |Z| (topic 1), or measured with a clamp meter')),
  sym('phi', '\\varphi', 'φ', T('الزاوية بين الجهد والتيار', 'Angle between the voltage and the current'), '°', 'calculated', ['lab'], T('من R و X (الموضوع 1)، أو من عدّاد القدرة', 'from R and X (topic 1), or from a power meter')),
  sym('P', 'P', 'P', T('القدرة الفعّالة: متوسط القدرة اللحظية', 'Active power: the average of the instantaneous power'), 'W, kW', 'calculated', ['lab'], T('من U و I و φ (الموضوع 2)، أو يقرؤها عدّاد القدرة', 'from U, I and φ (topic 2), or read on a power meter')),
  sym('Q', 'Q', 'Q', T('القدرة غير الفعّالة: سعة جزء القدرة اللحظية الذي يذهب ويعود؛ متوسطه صفر', 'Reactive power: the amplitude of the part of the instantaneous power that flows back and forth; its average is zero'), 'var, kvar', 'calculated', ['lab'], T('من U و I و φ (الموضوع 2)، أو يقرؤها عدّاد القدرة', 'from U, I and φ (topic 2), or read on a power meter'), 2),
  sym('S', 'S', 'S', T('القدرة الظاهرية؛ في المعادلات مقدارها |S|', 'Apparent power; the formulas use its magnitude |S|'), 'VA, kVA', 'calculated', ['lab'], T('الموضوع 2، أو يقرؤها عدّاد القدرة', 'topic 2, or read on a power meter')),
  sym('PF', '\\mathrm{PF}', 'PF', T('معامل القدرة: P مقسومة على |S|', 'Power factor: P divided by |S|'), '', 'calculated', ['lab'], METER),
  sym('ULL', 'U_{LL}', 'U_LL', T('جهد الخط لتغذية ثلاثية الأطوار', 'Line voltage of a three-phase supply'), 'V', 'given', ['sld'], T('الجهد الاسمي في المخطط أحادي الخط', 'the nominal voltage on the single-line diagram')),
  sym('IL', 'I_L', 'I_L', T('تيار الخط لحمل ثلاثي الأطوار متوازن', 'Line current of a balanced three-phase load'), 'A', 'calculated', ['lab'], T('الموضوع 3', 'topic 3')),
  sym('r', 'r', 'r', T('مقاومة موصل طور واحد من الكابل لكل كيلومتر', 'Resistance of one phase conductor of the cable per kilometre'), 'Ω/km', 'given', ['datasheet', 'planning'], T('ورقة بيانات الكابل أو معايير التخطيط (SEC DPS)', 'the cable datasheet or the planning standard (SEC DPS)')),
  sym('l', '\\ell', 'ℓ', T('طول الكابل', 'Cable length'), 'km', 'given', ['sld']),
  sym('Rc', 'R_c', 'R_c', T('مقاومة موصل طور واحد على طول الكابل', 'Resistance of one phase conductor over the cable length'), 'Ω', 'calculated', ['lab'], T('من r و ℓ (الموضوع 3)', 'from r and ℓ (topic 3)')),
  sym('Ploss', 'P_{loss}', 'P_loss', T('مفاقيد الكابل في الأطوار الثلاثة (حرارة I²R)', 'Cable losses in the three phases (I²R heat)'), 'W, kW', 'calculated', ['lab']),
  sym('PF1', '\\mathrm{PF}_1', 'PF_1', T('معامل قدرة الحمل قبل التصحيح', 'Power factor of the load before correction'), '', 'measured', ['survey'], METER),
  sym('PF2', '\\mathrm{PF}_2', 'PF_2', T('معامل القدرة المطلوب بعد التصحيح', 'Power factor wanted after correction'), '', 'given', ['planning'], T('كود التوزيع (يونيو 2026، البند PC.5.2.5)', 'the Distribution Code (June 2026, clause PC.5.2.5)')),
  sym('phi1', '\\varphi_1', 'φ_1', T('الزاوية التي معامل قدرتها PF_1', 'The angle whose power factor is PF_1'), '°', 'calculated', ['lab'], T('cos φ_1 = PF_1', 'cos φ_1 = PF_1')),
  sym('phi2', '\\varphi_2', 'φ_2', T('الزاوية التي معامل قدرتها PF_2', 'The angle whose power factor is PF_2'), '°', 'calculated', ['lab'], T('cos φ_2 = PF_2', 'cos φ_2 = PF_2')),
  sym('Q1', 'Q_1', 'Q_1', T('القدرة غير الفعّالة للحمل قبل التصحيح', 'Reactive power of the load before correction'), 'kvar', 'calculated', ['lab']),
  sym('Q2', 'Q_2', 'Q_2', T('القدرة غير الفعّالة التي تبقى على الشبكة بعد التصحيح', 'Reactive power left on the network after correction'), 'kvar', 'calculated', ['lab']),
  sym('Qc', 'Q_c', 'Q_c', T('سعة مجموعة المكثّفات', 'Capacitor bank size'), 'kvar', 'calculated', ['lab'], T('بالحساب (الموضوع 4)، ثم أقرب سعة قياسية من ورقة بيانات المصنّع', 'by calculation (topic 4), then the nearest standard rating from the maker\'s datasheet')),
  sym('Sr', 'S_r', 'S_r', T('القدرة المقنّنة للمحوّل', 'Rated power of the transformer'), 'kVA', 'given', ['nameplate']),
  sym('S2', 'S_2', 'S_2', T('القدرة الظاهرية بعد التصحيح', 'Apparent power after correction'), 'kVA', 'calculated', ['lab']),
];

const st = (s: string, ar: string, en: string) => ({ sym: s, say: T(ar, en) });
export const FORMULAS: Record<string, FormulaDef> = {
  um: { id: 'um', name: T('ذروة الموجة الجيبية', 'Peak of a sine wave'), syms: ['Um', 'U'], steps: [
    st('Um', 'ما نحسبه: ذروة موجة الجهد.', 'What we compute: the peak of the voltage wave.'),
    st('U', '√2 مرة القيمة الفعّالة، لموجة جيبية.', '√2 times the RMS value, for a sine wave.'),
  ] },
  x: { id: 'x', name: T('مفاعلة الملف', 'Reactance of a coil'), syms: ['X', 'f', 'L'], steps: [
    st('X', 'ما نحسبه: ما يعاكس به الملف تغيّر التيار.', 'What we compute: how much the coil opposes the change of current.'),
    st('f', '2π مرة التردد…', '2π times the frequency…'),
    st('L', '…مضروبًا في المحاثة (بالهنري).', '…times the inductance (in henries).'),
  ] },
  z: { id: 'z', name: T('مقدار الممانعة', 'Magnitude of the impedance'), syms: ['Z', 'R', 'X'], steps: [
    st('Z', 'ما نحسبه: مقدار الممانعة.', 'What we compute: the magnitude of the impedance.'),
    st('R', 'المقاومة…', 'The resistance…'),
    st('X', '…والمفاعلة متعامدتان، فتُجمعان كضلعَي مثلث قائم.', '…and the reactance are at right angles, so they add as the sides of a right triangle.'),
  ] },
  i: { id: 'i', name: T('التيار الفعّال', 'RMS current'), syms: ['I', 'U', 'Z'], steps: [
    st('I', 'ما نحسبه: التيار الفعّال في الحمل.', 'What we compute: the RMS current in the load.'),
    st('U', 'الجهد الفعّال…', 'The RMS voltage…'),
    st('Z', '…مقسومًا على مقدار الممانعة.', '…divided by the magnitude of the impedance.'),
  ] },
  p: { id: 'p', name: T('القدرة الفعّالة', 'Active power'), syms: ['P', 'U', 'I', 'phi'], steps: [
    st('P', 'ما نحسبه: متوسط القدرة اللحظية.', 'What we compute: the average of the instantaneous power.'),
    st('U', 'الجهد الفعّال…', 'The RMS voltage…'),
    st('I', '…في التيار الفعّال…', '…times the RMS current…'),
    st('phi', '…في جيب تمام الزاوية بينهما.', '…times the cosine of the angle between them.'),
  ] },
  q: { id: 'q', name: T('القدرة غير الفعّالة', 'Reactive power'), syms: ['Q', 'U', 'I', 'phi'], steps: [
    st('Q', 'ما نحسبه: سعة الجزء الذي يذهب ويعود.', 'What we compute: the amplitude of the part that flows back and forth.'),
    st('U', 'الجهد الفعّال…', 'The RMS voltage…'),
    st('I', '…في التيار الفعّال…', '…times the RMS current…'),
    st('phi', '…في جيب الزاوية بينهما.', '…times the sine of the angle between them.'),
  ] },
  s: { id: 's', name: T('القدرة الظاهرية', 'Apparent power'), syms: ['S', 'P', 'Q'], steps: [
    st('S', 'ما نحسبه: مقدار القدرة الظاهرية.', 'What we compute: the magnitude of the apparent power.'),
    st('P', 'القدرة الفعّالة…', 'The active power…'),
    st('Q', '…وغير الفعّالة ضلعا مثلث قائم.', '…and the reactive power are the sides of a right triangle.'),
  ] },
  pf: { id: 'pf', name: T('معامل القدرة', 'Power factor'), syms: ['PF', 'P', 'S', 'phi'], steps: [
    st('PF', 'ما نحسبه: معامل القدرة.', 'What we compute: the power factor.'),
    st('P', 'القدرة الفعّالة…', 'The active power…'),
    st('S', '…مقسومة على القدرة الظاهرية…', '…divided by the apparent power…'),
    st('phi', '…وهو جيب تمام الزاوية للموجات الجيبية.', '…which is the cosine of the angle for sine waves.'),
  ] },
  il: { id: 'il', name: T('تيار الخط لحمل ثلاثي متوازن', 'Line current of a balanced three-phase load'), syms: ['IL', 'P', 'ULL', 'PF'], steps: [
    st('IL', 'ما نحسبه: التيار في كل موصل طور.', 'What we compute: the current in each phase conductor.'),
    st('P', 'القدرة الفعّالة الكلية…', 'The total active power…'),
    st('ULL', '…مقسومة على √3 وجهد الخط…', '…divided by √3 and the line voltage…'),
    st('PF', '…وعلى معامل القدرة.', '…and by the power factor.'),
  ] },
  rc: { id: 'rc', name: T('مقاومة موصل الطور', 'Resistance of a phase conductor'), syms: ['Rc', 'r', 'l'], steps: [
    st('Rc', 'ما نحسبه: مقاومة موصل طور واحد.', 'What we compute: the resistance of one phase conductor.'),
    st('r', 'المقاومة لكل كيلومتر…', 'The resistance per kilometre…'),
    st('l', '…مضروبة في الطول.', '…times the length.'),
  ] },
  loss: { id: 'loss', name: T('مفاقيد الكابل', 'Cable losses'), syms: ['Ploss', 'IL', 'Rc'], steps: [
    st('Ploss', 'ما نحسبه: حرارة الكابل في الأطوار الثلاثة.', 'What we compute: the cable heat in the three phases.'),
    st('IL', 'ثلاثة أضعاف مربّع تيار الخط…', 'Three times the square of the line current…'),
    st('Rc', '…مضروبًا في مقاومة موصل الطور.', '…times the resistance of a phase conductor.'),
  ] },
  tan: { id: 'tan', name: T('ظل الزاوية من معامل القدرة', 'The tangent from the power factor'), syms: ['phi', 'PF'], steps: [
    st('phi', 'ما نحسبه: ظل الزاوية، أي Q لكل وحدة من P.', 'What we compute: the tangent of the angle, that is Q per unit of P.'),
    st('PF', 'من معامل القدرة وحده: الجيب فوق جيب التمام.', 'From the power factor alone: the sine over the cosine.'),
  ] },
  qc: { id: 'qc', name: T('سعة مجموعة المكثّفات', 'Capacitor bank size'), syms: ['Qc', 'P', 'phi1', 'phi2'], steps: [
    st('Qc', 'ما نحسبه: القدرة غير الفعّالة التي تعطيها المكثّفات.', 'What we compute: the reactive power the bank supplies.'),
    st('P', 'القدرة الفعّالة للحمل، وهي لا تتغيّر…', 'The load\'s active power, which stays the same…'),
    st('phi1', '…في ظل الزاوية قبل التصحيح…', '…times the tangent of the angle before correction…'),
    st('phi2', '…ناقص ظل الزاوية المطلوبة بعده.', '…minus the tangent of the angle wanted after it.'),
  ] },
  s2: { id: 's2', name: T('القدرة الظاهرية بعد التصحيح', 'Apparent power after correction'), syms: ['S2', 'P', 'PF2'], steps: [
    st('S2', 'ما نحسبه: ما تنقله الشبكة بعد التصحيح.', 'What we compute: what the network carries after correction.'),
    st('P', 'القدرة الفعّالة…', 'The active power…'),
    st('PF2', '…مقسومة على معامل القدرة الجديد.', '…divided by the new power factor.'),
  ] },
};

export const TOPICS = {
  ac: {
    title: T('التيار المتردد والمتّجهات', 'AC and phasors'),
    case: {
      title: T('حالة: ملف على مقبس منزلي', 'Case: a coil on a wall socket'),
      scenario: T('حمل على التوالي من مقاومة وملف، موصول بمقبس 230 V بتردد 60 Hz.', 'A series load of a resistance and a coil, plugged into a 230 V, 60 Hz socket.'),
      involved: T('جهد المقبس وتردده من معيار التغذية، و R و L من بيانات الحمل.', 'The socket voltage and frequency from the supply standard; R and L from the load data.'),
      decides: T('التيار الذي يأخذه الحمل، والزاوية بينه وبين الجهد.', 'The current the load draws, and the angle between it and the voltage.'),
    },
  },
  pq: {
    title: T('القدرة P و Q و S', 'Power P, Q and S'),
    bridge: T('الموضوع التالي: القدرة التي يأخذها هذا الحمل.', 'Next: the power this load takes.'),
    case: {
      title: T('حالة: ماذا يقرأ عدّاد القدرة', 'Case: what a power meter reads'),
      scenario: T('حمل بجهد وتيار معلومين، والتيار مزاح عن الجهد بزاوية.', 'A load at a known voltage and current, the current displaced from the voltage by an angle.'),
      involved: T('الجهد والتيار والزاوية بينهما، من عدّاد القدرة أو بيانات الحمل.', 'The voltage, the current and the angle between them, from a power meter or the load data.'),
      decides: T('القدرة الفعّالة وغير الفعّالة والظاهرية، ومعامل القدرة.', 'The active, reactive and apparent power, and the power factor.'),
    },
  },
  cable: {
    title: T('معامل القدرة والكابل', 'The power factor and the cable'),
    bridge: T('الموضوع التالي: حمل ثلاثي الأطوار وكابله.', 'Next: a three-phase load and its cable.'),
    case: {
      title: T('حالة: الحمل نفسه بمعامل قدرة آخر', 'Case: the same load at another power factor'),
      scenario: T('حمل ثلاثي الأطوار على الجهد المنخفض قدرته الفعّالة ثابتة، يغذّيه كابل، ويتغيّر معامل قدرته.', 'A three-phase LV load of fixed active power, fed by a cable, whose power factor changes.'),
      involved: T('القدرة ومعامل القدرة من العدّاد، وجهد الخط من المخطط أحادي الخط، ومقاومة الكابل من ورقة بياناته وطوله من المخطط.', 'The power and the power factor from the meter; the line voltage from the single-line diagram; the cable resistance from its datasheet and its length from the diagram.'),
      decides: T('تيار الخط ومفاقيد الكابل عند كل معامل قدرة.', 'The line current and the cable losses at each power factor.'),
    },
  },
  pfc: {
    title: T('تحسين معامل القدرة', 'Power factor correction'),
    bridge: T('الموضوع التالي: مجموعة مكثّفات بجانب الحمل.', 'Next: a capacitor bank next to the load.'),
    case: {
      title: T('حالة: مجموعة مكثّفات على قضيب الجهد المنخفض', 'Case: a capacitor bank on the LV busbar'),
      scenario: T('محوّل توزيع يغذّي حملًا معامل قدرته دون المطلوب، وتُضاف مجموعة مكثّفات على قضيب الجهد المنخفض.', 'A distribution transformer feeds a load whose power factor is below the requirement, and a capacitor bank is added on the LV busbar.'),
      involved: T('قدرة الحمل ومعامل قدرته من العدّاد، والمعامل المطلوب من كود التوزيع، وسعة المجموعة وجهدها من لوحة بياناتها.', 'The load\'s power and power factor from the meter; the required power factor from the Distribution Code; the bank\'s rating and voltage from its nameplate.'),
      decides: T('سعة المجموعة بالـ kvar، والقدرة الظاهرية التي تبقى على المحوّل.', 'The bank size in kvar, and the apparent power left on the transformer.'),
    },
  },
};

export const NOTES = {
  ideal: T('المكوّنات مثالية: الملف محاثة L مع المقاومة R على التوالي، والمكثّف بلا مفاقيد، والجهد والتيار موجتان جيبيتان (التوافقيات في «للمتقدمين»).', 'The components are ideal: the coil is the inductance L in series with the resistance R, the capacitor has no losses, and voltage and current are sine waves (harmonics: «Going further»).'),
  sine: T('PF = cos φ للموجات الجيبية فقط؛ مع التوافقيات يكون معامل القدرة الحقيقي أقل («للمتقدمين»).', 'PF = cos φ holds for sine waves only; with harmonics the true power factor is lower («Going further»).'),
  cable: T('كابل الشاشة 3: 0.2 km من 4×300 Al، و r = 0.130 Ω/km لكل طور، وحمل متوازن 150 kW على 400 V.', 'The cable of screen 3: 0.2 km of 4×300 Al, r = 0.130 Ω/km per phase, and a balanced 150 kW load at 400 V.'),
  // one note per topic: a topic 3 note about topic 4 answered C10 before screen 4 (review r4 C-2)
  same: T('في هذا الموضوع تبقى القدرة الفعّالة للحمل ثابتة؛ ما يتغيّر هو معامل القدرة.', 'In this topic the load\'s active power stays fixed; what changes is the power factor.'),
  bank: T('المكثّف المثالي لا يأخذ قدرة فعّالة، فالقدرة الفعّالة للحمل P لا تتغيّر حين تُضاف المجموعة؛ ما ينقص هو Q الذي تنقله الشبكة.', 'An ideal capacitor takes no active power, so the load\'s active power P stays the same when the bank is added; what falls is the Q the network carries.'),
};

export const HOWTO: Text[] = [
  T('اجمع المدخلات: الجهد والتردد من معيار التغذية، و R و L من بيانات الحمل، والقدرة ومعامل القدرة من العدّاد، ومقاومة الكابل وطوله من ورقة بياناته والمخطط، والمعامل المطلوب من كود التوزيع.', 'Collect the inputs: the voltage and frequency from the supply standard; R and L from the load data; the power and the power factor from the meter; the cable resistance and length from its datasheet and the diagram; the required power factor from the Distribution Code.'),
  T('احسب المفاعلة والممانعة والتيار والزاوية (الموضوع 1).', 'Compute the reactance, the impedance, the current and the angle (topic 1).'),
  T('احسب P و Q و |S| ومعامل القدرة (الموضوع 2).', 'Compute P, Q, |S| and the power factor (topic 2).'),
  T('لحمل ثلاثي الأطوار احسب تيار الخط ومفاقيد الكابل (الموضوع 3).', 'For a three-phase load, compute the line current and the cable losses (topic 3).'),
  T('احسب سعة مجموعة المكثّفات بالموضوع 4، ثم اختر سعة قياسية.', 'Size the capacitor bank with topic 4, then choose a standard rating.'),
  T('اكتب كل قيمة مع مصدرها؛ وكل ما هو افتراض هنا استبدله بقيمة من مستند حقيقي قبل أن تعتمد عليه.', 'Write every value with its source; replace every assumption here with a value from a real document before you rely on it.'),
];

/** Intros of the worked examples (rule 4: the inputs block carries every number; the intro only says what is asked). */
export const WORKED = {
  ea: T('الخطوة الثالثة عليك: اكتب القيمة ثم تحقّق.', 'The third step is yours: type the value, then check.'),
  eb: T('الخطوة الثالثة عليك.', 'The third step is yours.'),
  ec: T('الخطوة الأخيرة عليك.', 'The last step is yours.'),
  e1: T('كل الخطوات محلولة لك؛ افتحها واحدة بعد أخرى بزر «الخطوة التالية».', 'Every step is worked for you; open them one by one with «Next step».'),
  e2: T('الخطوتان الخامسة والسادسة عليك.', 'The fifth and sixth steps are yours.'),
};
