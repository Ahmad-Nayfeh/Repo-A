import type { Text } from '../kit/teach';
import type { Sym, FormulaDef } from '../kit/template';

/**
 * The teaching template's data for the loading lab (docs/TEACHING-RULES.md, D-097, D-100). A predict-first lab: the
 * formulas answer «جرّب» items outright (the air added as it is in θ_h is C1/C2, the doubling every Δθ_d is C3/C4, the
 * sum of V·Δt is C5, the slow oil is C6, the vector sum of the charger load is C8), so a topic's formulas, notes, prose
 * and worked examples wait for its screen. What is open before the screens (overview, symbol table, topic titles,
 * transition lines, case cards, how-to-use) holds no key; the meanings of Δθ_d and τ_o, which would answer C3 and C6,
 * wait for their screens (`wait`). The IEC 60076-7 constants 98 °C and 6 K are symbols (θ_ref, Δθ_d; audit rule 3).
 */
const T = (ar: string, en: string): Text => ({ ar, en });

export const OVERVIEW = T(
  'كيف تحدّ الحرارة حمل محوّل التوزيع: درجة النقطة الأسخن في الملف من الحمل والهواء، ثم سرعة تقادم ورق العزل، ثم يوم صيفي كامل، ثم شحن السيارات الكهربائية في البيوت فوق ذلك. النموذج تعليمي: معادلات IEC 60076-7 بمعاملات محددة، لا قياس لمحوّل حقيقي. «جرّب» يطلب منك أن تتوقّع في كل شاشة أولًا، و«افهم» يجمع المعادلات والأمثلة المحلولة بعد كل شاشة، و«تحقّق» يختبرك.',
  'How heat limits a distribution transformer: the winding hot-spot temperature from load and air, then how fast the insulation paper ages, then a whole summer day, then home EV charging on top. A teaching model: the IEC 60076-7 equations at given parameters, not a measurement of a real transformer. «Try» asks you to predict on each screen first, «Understand» gathers the formulas and worked examples after each screen, «Check» tests you.',
);

const sym = (id: string, tex: string, show: string, m: Text, unit: string, how: Sym['how'], src: Sym['src'], from?: Text, wait?: number): Sym => ({ id, tex, show, m, unit, how, src, from, wait });
const T5 = T('IEC 60076-7 الجدول 5، محوّل توزيع ONAN', 'IEC 60076-7 Table 5, distribution ONAN unit');
const RISE = T('تقرير اختبار ارتفاع الحرارة، أو مواصفة SEC 51-SDMS-04', 'the temperature-rise test report, or the SEC specification 51-SDMS-04');

export const SYMS: Sym[] = [
  sym('thh', '\\theta_h', 'θ_h', T('درجة النقطة الأسخن في الملف: أسخن نقطة في العزل', 'Winding hot-spot temperature: the hottest point of the insulation'), '°C', 'calculated', ['lab'], T('من θ_a و K والارتفاعين (الموضوع 1)', 'from θ_a, K and the two rises (topic 1)')),
  sym('tha', '\\theta_a', 'θ_a', T('درجة حرارة الهواء حول المحوّل (في الظل)', 'Air temperature around the transformer (in the shade)'), '°C', 'measured', ['survey'], T('بيانات الطقس أو مقياس في الموقع؛ متوسطات المناخ للتخطيط', 'weather data or a thermometer at the site; climate normals for planning')),
  sym('tho', '\\theta_o', 'θ_o', T('درجة حرارة الزيت العلوي', 'Top-oil temperature'), '°C', 'calculated', ['lab'], T('من معادلة الموضوع 3، أو مقياس حرارة الزيت', 'from the topic 3 equation, or the oil thermometer')),
  sym('dthor', '\\Delta\\theta_{or}', 'Δθ_or', T('ارتفاع الزيت العلوي فوق الهواء عند الحمل المقنّن', 'Top-oil rise over the air at rated load'), 'K', 'given', ['test', 'planning'], RISE),
  sym('dthhr', '\\Delta\\theta_{hr}', 'Δθ_hr', T('فرق النقطة الأسخن: ارتفاعها فوق الزيت العلوي عند الحمل المقنّن', 'Hot-spot gradient: the hot-spot rise over the top oil at rated load'), 'K', 'given', ['test', 'planning'], RISE),
  sym('K', 'K', 'K', T('معامل الحمل: الحمل مقسومًا على القدرة المقنّنة', 'Load factor: the load divided by the rated power'), '', 'measured', ['survey'], T('قياس الحمل في المحطة', 'the load metering at the substation')),
  sym('R', 'R', 'R', T('نسبة مفاقيد الحمل عند التيار المقنّن إلى مفاقيد اللاحمل', 'Ratio of the load losses at rated current to the no-load losses'), '', 'calculated', ['lab'], T('من P_k و P_0 (الموضوع 1)', 'from P_k and P_0 (topic 1)')),
  sym('P0', 'P_0', 'P_0', T('مفاقيد اللاحمل (في القلب)', 'No-load losses (in the core)'), 'kW', 'given', ['test']),
  sym('Pk', 'P_k', 'P_k', T('مفاقيد الحمل عند التيار المقنّن (في الملفات)', 'Load losses at rated current (in the windings)'), 'kW', 'given', ['test']),
  sym('x', 'x', 'x', T('أسّ الزيت', 'Oil exponent'), '', 'constant', ['standard'], T5),
  sym('y', 'y', 'y', T('أسّ الملف', 'Winding exponent'), '', 'constant', ['standard'], T5),
  sym('V', 'V', 'V', T('معدّل التقادم النسبي للورق: سرعة تقادمه مقسومة على سرعته عند الدرجة المرجعية', 'Relative ageing rate of the paper: its ageing speed divided by its speed at the reference temperature'), '', 'calculated', ['lab'], T('من θ_h (الموضوع 2)', 'from θ_h (topic 2)')),
  sym('thref', '\\theta_{ref}', 'θ_ref', T('الدرجة المرجعية للنقطة الأسخن، حيث V = 1', 'Reference hot-spot temperature, where V = 1'), '°C', 'constant', ['standard'], T('IEC 60076-7 لورق الكرافت غير المحسّن حراريًا', 'IEC 60076-7 for non-thermally-upgraded (Kraft) paper')),
  sym('dthd', '\\Delta\\theta_d', 'Δθ_d', T('خطوة الحرارة التي تضاعف V', 'The temperature step that doubles V'), 'K', 'constant', ['standard'], T('IEC 60076-7 لورق الكرافت', 'IEC 60076-7 for Kraft paper'), 2),
  sym('L', 'L', 'L', T('فقد العمر: ساعات العمر الطبيعي المستهلكة', 'Loss of life: hours of normal life used'), 'h', 'calculated', ['lab'], T('من V على فترات الزمن (الموضوع 2)', 'from V over the time intervals (topic 2)')),
  sym('Vn', 'V_n', 'V_n', T('معدّل التقادم النسبي في الفترة n', 'Relative ageing rate in interval n'), '', 'calculated', ['lab']),
  sym('dtn', '\\Delta t_n', 'Δt_n', T('طول الفترة n', 'Length of interval n'), 'h', 'chosen', ['choice']),
  sym('dtho', '\\Delta\\theta_o', 'Δθ_o', T('تغيّر درجة الزيت العلوي في خطوة زمنية واحدة', 'Change of the top-oil temperature in one time step'), 'K', 'calculated', ['lab']),
  sym('dt', '\\Delta t', 'Δt', T('الخطوة الزمنية للحساب', 'Time step of the calculation'), 'min', 'chosen', ['choice']),
  sym('k11', 'k_{11}', 'k_11', T('ثابت النموذج الحراري للزيت', 'Oil constant of the thermal model'), '', 'constant', ['standard'], T5),
  sym('tauo', '\\tau_o', 'τ_o', T('ثابت زمن الزيت: كم يتأخر الزيت في اتباع تغيّر الحمل والهواء', 'Oil time constant: how long the oil takes to follow a change of load and air'), 'min', 'constant', ['standard'], T5, 3),
  sym('S0', 'S_0', 'S_0', T('حمل المحوّل قبل الشواحن', 'Transformer load before the chargers'), 'kVA', 'measured', ['survey'], T('قياس الحمل في المحطة', 'the load metering at the substation')),
  sym('phi0', '\\varphi_0', 'φ_0', T('زاوية معامل القدرة لذلك الحمل', 'Power-factor angle of that load'), '°', 'measured', ['survey'], T('cos φ_0 من قياس الحمل', 'cos φ_0 from the load metering')),
  sym('n', 'n', 'n', T('عدد الشواحن التي تعمل معًا', 'Number of chargers running together'), '', 'given', ['planning'], T('طلبات ربط الشواحن، أو افتراض في دراسة التخطيط', 'the charger connection requests, or an assumption of the planning study')),
  sym('Pch', 'P_{ch}', 'P_ch', T('قدرة شاحن منزلي واحد (معامل قدرة 1)', 'Power of one home charger (power factor 1)'), 'kW', 'given', ['datasheet'], T('ورقة بيانات الشاحن: 7.4 kW أحادي الطور أو 11 kW ثلاثي الطور', 'the charger datasheet: 7.4 kW single-phase or 11 kW three-phase')),
  sym('P', 'P', 'P', T('القدرة الفعّالة لحمل المحوّل مع الشواحن', 'Active power of the transformer load with the chargers'), 'kW', 'calculated', ['lab'], T('الموضوع 4', 'topic 4')),
  sym('Q', 'Q', 'Q', T('القدرة غير الفعّالة لحمل المحوّل', 'Reactive power of the transformer load'), 'kvar', 'calculated', ['lab'], T('الموضوع 4', 'topic 4')),
  sym('Snew', 'S_{new}', 'S_new', T('حمل المحوّل مع الشواحن', 'Transformer load with the chargers'), 'kVA', 'calculated', ['lab']),
];

const st = (s: string, ar: string, en: string) => ({ sym: s, say: T(ar, en) });
export const FORMULAS: Record<string, FormulaDef> = {
  r: { id: 'r', name: T('نسبة المفاقيد', 'Loss ratio'), syms: ['R', 'Pk', 'P0'], steps: [
    st('R', 'ما نحسبه: كم مرة مفاقيد الحمل عند التيار المقنّن مقارنة بمفاقيد اللاحمل.', 'What we compute: how many times the no-load losses the load losses are at rated current.'),
    st('Pk', 'مفاقيد الحمل من تقرير الاختبار…', 'The load losses from the test report…'),
    st('P0', '…مقسومة على مفاقيد اللاحمل.', '…divided by the no-load losses.'),
  ] },
  hs: { id: 'hs', name: T('النقطة الأسخن في الحالة المستقرة', 'Steady-state hot-spot'), syms: ['thh', 'tha', 'dthor', 'K', 'R', 'x', 'dthhr', 'y'], steps: [
    st('thh', 'ما نحسبه: درجة النقطة الأسخن بعد أن تستقر الحرارة.', 'What we compute: the hot-spot temperature once the temperatures settle.'),
    st('tha', 'نبدأ من الهواء كما هو…', 'We start from the air, as it is…'),
    st('dthor', '…ونضيف ارتفاع الزيت العلوي المقنّن…', '…add the rated top-oil rise…'),
    st('K', '…مصحّحًا بالحمل: المفاقيد الكلية عند K…', '…corrected for the load: the total losses at K…'),
    st('R', '…نسبةً إلى المفاقيد الكلية عند الحمل المقنّن…', '…over the total losses at rated load…'),
    st('x', '…مرفوعة لأسّ الزيت…', '…to the power of the oil exponent…'),
    st('dthhr', '…ثم نضيف فرق النقطة الأسخن فوق الزيت…', '…then add the hot-spot gradient over the oil…'),
    st('y', '…مضروبًا في K مرفوعًا لأسّ الملف.', '…times K to the power of the winding exponent.'),
  ] },
  v: { id: 'v', name: T('معدّل التقادم النسبي، ورق كرافت', 'Relative ageing rate, Kraft paper'), syms: ['V', 'thh', 'thref', 'dthd'], steps: [
    st('V', 'ما نحسبه: كم مرة أسرع يتقادم الورق من سرعته المرجعية.', 'What we compute: how many times faster the paper ages than at its reference.'),
    st('thh', 'درجة النقطة الأسخن…', 'The hot-spot temperature…'),
    st('thref', '…ناقص الدرجة المرجعية…', '…minus the reference temperature…'),
    st('dthd', '…مقسومًا على خطوة المضاعفة: عدد المضاعفات، أسًّا للعدد 2.', '…divided by the doubling step: the number of doublings, as a power of 2.'),
  ] },
  l: { id: 'l', name: T('فقد العمر', 'Loss of life'), syms: ['L', 'Vn', 'dtn'], steps: [
    st('L', 'ما نحسبه: ساعات العمر الطبيعي المستهلكة.', 'What we compute: the hours of normal life used.'),
    st('Vn', 'معدّل التقادم في كل فترة…', 'The ageing rate in each interval…'),
    st('dtn', '…مضروبًا في طولها، ثم نجمع الفترات كلها.', '…times its length, then the sum over all intervals.'),
  ] },
  o: { id: 'o', name: T('خطوة الزيت العلوي (IEC 60076-7 الملحق C)', 'Top-oil step (IEC 60076-7 Annex C)'), syms: ['dtho', 'dt', 'k11', 'tauo', 'K', 'R', 'x', 'dthor', 'tho', 'tha'], steps: [
    st('dtho', 'ما نحسبه: تغيّر درجة الزيت العلوي في خطوة واحدة.', 'What we compute: the change of the top-oil temperature in one step.'),
    st('dt', 'الخطوة الزمنية…', 'The time step…'),
    st('k11', '…مقسومة على ثابت النموذج…', '…divided by the model constant…'),
    st('tauo', '…وعلى ثابت زمن الزيت…', '…and by the oil time constant…'),
    st('K', '…مضروبة في الفرق بين الارتفاع النهائي عند هذا الحمل…', '…times the difference between the final rise at this load…'),
    st('R', '…(نسبة المفاقيد نفسها كما في الموضوع 1)…', '…(the same loss ratio as in topic 1)…'),
    st('x', '…مرفوعة لأسّ الزيت…', '…to the power of the oil exponent…'),
    st('dthor', '…مضروبة في الارتفاع المقنّن…', '…times the rated rise…'),
    st('tho', '…وبين ارتفاع الزيت الحالي: درجته…', '…and the present oil rise: its temperature…'),
    st('tha', '…ناقص الهواء.', '…minus the air.'),
  ] },
  sev: { id: 'sev', name: T('حمل المحوّل مع الشواحن', 'Transformer load with the chargers'), syms: ['Snew', 'S0', 'phi0', 'n', 'Pch'], steps: [
    st('Snew', 'ما نحسبه: القدرة الظاهرية الجديدة على المحوّل.', 'What we compute: the new apparent power on the transformer.'),
    st('S0', 'الحمل السابق، مقسومًا إلى جزأيه الفعّال وغير الفعّال…', 'The earlier load, split into its active and reactive parts…'),
    st('phi0', '…بجيب تمام زاويته وجيبها…', '…by the cosine and the sine of its angle…'),
    st('n', '…ثم نضيف إلى الجزء الفعّال عدد الشواحن…', '…then add to the active part the number of chargers…'),
    st('Pch', '…في قدرة الشاحن؛ والمقدار جذر مجموع المربّعين.', '…times the charger power; the magnitude is the root of the sum of squares.'),
  ] },
};

export const TOPICS = {
  hs: {
    title: T('الحرارة والحمل', 'Heat and load'),
    case: {
      title: T('حالة: محوّل محطة في ظهيرة حارّة', 'Case: a substation transformer on a hot afternoon'),
      scenario: T('محوّل توزيع مغمور بالزيت ومبرّد طبيعيًا (ONAN) يحمل حملًا ثابتًا والهواء حوله حارّ.', 'An oil-immersed, naturally cooled (ONAN) distribution transformer carries a steady load while the air around it is hot.'),
      involved: T('الحمل من قياس المحطة، وحرارة الهواء من بيانات الطقس، والارتفاعان المقنّنان من المواصفة أو تقرير اختبار الارتفاع، والمفاقيد من تقرير اختبار المصنع.', 'The load from the substation metering; the air temperature from weather data; the two rated rises from the specification or the temperature-rise test report; the losses from the routine test report.'),
      decides: T('درجة النقطة الأسخن في الملف، أسخن نقطة في العزل.', 'The winding hot-spot temperature, the hottest point of the insulation.'),
    },
  },
  age: {
    title: T('تقادم العزل', 'Insulation ageing'),
    bridge: T('الموضوع التالي: ما تفعله درجة النقطة الأسخن بورق العزل.', 'Next: what the hot-spot temperature does to the insulation paper.'),
    case: {
      title: T('حالة: كم من عمر الورق تستهلكه ساعات حارّة', 'Case: how much paper life hot hours use'),
      scenario: T('النقطة الأسخن تبقى فوق درجتها المرجعية جزءًا من اليوم وتحتها في بقيته.', 'The hot-spot stays above its reference temperature for part of the day and below it for the rest.'),
      involved: T('درجات النقطة الأسخن مع الزمن (الموضوع 1 أو 3)، ونوع الورق من المواصفة، وثوابت التقادم من IEC 60076-7.', 'The hot-spot temperatures over time (topic 1 or 3); the paper type from the specification; the ageing constants of IEC 60076-7.'),
      decides: T('معدّل التقادم النسبي، وفقد العمر بساعات العمر الطبيعي.', 'The relative ageing rate, and the loss of life in hours of normal life.'),
    },
  },
  day: {
    title: T('يوم صيفي', 'A summer day'),
    bridge: T('الموضوع التالي: يوم كامل يتغيّر فيه الحمل والهواء ساعة بعد ساعة.', 'Next: a whole day, with load and air changing hour by hour.'),
    case: {
      title: T('حالة: يوم يوليو لمحوّل في كشك', 'Case: a July day for a transformer in a kiosk'),
      scenario: T('الحمل والهواء يتغيّران خلال يوم صيفي، والمحوّل داخل كشك.', 'Load and air change through a summer day, and the transformer is inside a kiosk.'),
      involved: T('شكل الحمل اليومي من دراسة الأحمال، وحرارة الهواء من متوسطات المناخ، والثوابت الحرارية من IEC 60076-7 الجدول 5.', 'The daily load shape from the load study; the air temperature from climate normals; the thermal constants from IEC 60076-7 Table 5.'),
      decides: T('متى تبلغ النقطة الأسخن أعلى درجاتها وكم تبلغ، وفقد العمر في اليوم.', 'When the hot-spot reaches its highest and how high, and the loss of life in the day.'),
    },
  },
  ev: {
    title: T('الشحن المنزلي', 'Home charging'),
    bridge: T('الموضوع التالي: حمل جديد على المحوّل نفسه.', 'Next: a new load on the same transformer.'),
    case: {
      title: T('حالة: شواحن منزلية على محوّل توزيع', 'Case: home chargers on a distribution transformer'),
      scenario: T('بيوت على المحوّل تضيف شواحن 7.4 kW أو 11 kW إلى حمل المساء.', 'Houses on the transformer add 7.4 kW or 11 kW chargers to the evening load.'),
      involved: T('حمل المحوّل ومعامل قدرته من قياس المحطة، وعدد الشواحن وقدرتها من طلبات الربط.', 'The transformer\'s load and power factor from the substation metering; the number and power of the chargers from the connection requests.'),
      decides: T('حمل المحوّل الجديد بالـ kVA، ومعه (بالموضوع 3) النقطة الأسخن وفقد العمر.', 'The new transformer load in kVA and, with topic 3, the hot-spot and the loss of life.'),
    },
  },
};

export const NOTES = {
  kraft: T('هذا المختبر يفترض ورق كرافت غير محسّن حراريًا (θ_ref = 98 °C)؛ للورق المحسّن حراريًا معادلة أخرى مرجعها 110 °C («للمتقدمين»).', 'This lab assumes non-thermally-upgraded (Kraft) paper (θ_ref = 98 °C); thermally upgraded paper has another formula with its reference at 110 °C («Going further»).'),
  step: T('المختبر يحلّ معادلة الزيت حلًّا أُسّيًا دقيقًا لكل دقيقة بدل خطوة الفرق هذه؛ النتيجتان تتقاربان كلما صغرت Δt.', 'The lab solves the oil equation exactly (an exponential solution) for each minute instead of this difference step; the two agree more closely the smaller Δt is.'),
  evPf: T('الشاحن يأخذ قدرة فعّالة بمعامل قدرة 1، فيُضاف إلى الجزء الفعّال وحده.', 'A charger takes active power at power factor 1, so it adds to the active part alone.'),
};

export const HOWTO: Text[] = [
  T('اجمع المدخلات: المفاقيد P_0 و P_k من تقرير اختبار المصنع، والارتفاعين من المواصفة أو اختبار الارتفاع، والحمل من قياس المحطة، وحرارة الهواء من بيانات الطقس، ونوع الورق من المواصفة.', 'Collect the inputs: the losses P_0 and P_k from the routine test report; the two rises from the specification or the temperature-rise test; the load from the substation metering; the air temperature from weather data; the paper type from the specification.'),
  T('احسب النقطة الأسخن في الحالة المستقرة عند الحمل والهواء المتوقّعين (الموضوع 1).', 'Compute the steady hot-spot at the load and air you expect (topic 1).'),
  T('حوّل النقطة الأسخن إلى معدّل تقادم وساعات عمر مستهلكة (الموضوع 2).', 'Turn the hot-spot into an ageing rate and hours of life used (topic 2).'),
  T('ليوم يتغيّر فيه الحمل والهواء اتبع خطوة الزيت في الموضوع 3 (أو الشاشة 3).', 'For a day with changing load and air, follow the oil step of topic 3 (or screen 3).'),
  T('لحمل جديد كالشواحن احسب الحمل الجديد بالموضوع 4، ثم أعد الخطوات 2-4.', 'For a new load such as chargers, find the new load with topic 4, then repeat steps 2-4.'),
  T('قارن بدليل التحميل لدى الجهة المشغّلة وبيانات المحوّل نفسه؛ هذا النموذج لا يحلّ محلّهما.', 'Compare with the operating utility\'s loading guide and the unit\'s own data; this model does not replace them.'),
];

/** Intros of the worked examples (rule 4: the inputs block carries every number; the intro only says what is asked). */
export const WORKED = {
  e1: T('كل الخطوات محلولة لك؛ افتحها واحدة بعد أخرى بزر «الخطوة التالية».', 'Every step is worked for you; open them one by one with «Next step».'),
  e2: T('الخطوات من الثالثة إلى السادسة عليك.', 'Steps three to six are yours.'),
  e3: T('الخطوة الأخيرة عليك.', 'The last step is yours.'),
};
