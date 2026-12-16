import { BOARD_GEN, PROP_AT, VIEW_ALL, type V3, type View } from './layout';
import type { Lesson, Step, Tag, Text } from './lesson';

/**
 * Unit 1 «الأساسيات» (D-107): four 3D lessons in the world of Unit 0, in the concept map's order, each 13 steps (11
 * teaching steps, then two checks). They come before the power and three-phase labs, which become their practice.
 *   u1-1 «الجهد والتيار والقدرة»   resistance (Ohm's law), energy (kWh); a water analogy, labelled as one
 *   u1-2 «التيار المتردد و60 هرتز»  AC, frequency, RMS, phase angle; a generator cut open and a wave board
 *   u1-3 «الأطوار الثلاثة»         three phases, the neutral, line and phase voltage (√3), why three phases
 *   u1-4 «لماذا نرفع الجهد ونخفّضه» I²R losses with numbers, the turns ratio
 * Unit 0 named voltage, current, power and losses in words; it did not give I²R, the turns ratio or any number for
 * them, so u1-4 is a lesson of its own (D-107). Facts with a source id: 230 V and 400/230 V (KSA-01), 60 Hz (KSA-02,
 * KSA-03 §2.4.2, 59.9 to 60.1 Hz), the LV cable's four wires (KSA-05), the 50 Hz GCC grid joined through a
 * frequency converter (KSA-19). The laws (Ohm's law, P = V × I, I²R, RMS = peak ÷ √2, line = √3 × phase, the turns
 * ratio) are standard circuit physics and say so in the notes; every number in an example is a value of the lesson.
 */
const T = (ar: string, en: string): Text => ({ ar, en });
const step = (s: Partial<Step> & Pick<Step, 'id' | 'view' | 'caption' | 'teaches' | 'uses'>): Step => ({ focus: [], labels: [], flows: [], lights: 1, city: 1, ...s });
const tag = (id: string, at: V3, ar: string, en: string, o: Partial<Tag> = {}): Tag => ({ id, at, text: T(ar, en), ...o });
const ALL = ['gen', 'hv380', 'hv132', 'mv', 'lv'] as const;
const LAW = T('القوانين المستعملة هنا من فيزياء الدوائر الكهربائية المعروفة؛ وكل رقم في مثال هو قيمة من هذا الدرس، لا قياس من شبكة حقيقية.', 'The laws used here are standard circuit physics; every number in an example is a value of this lesson, not a measurement of a real network.');
const DRAWN = T('النماذج التوضيحية (برج الماء، المولّد المفتوح، ملفات المحوّل، كابلا الاختبار، لوحة الموجات) ليست جزءًا من الشبكة، وهي أكبر وأبسط من الحقيقة لتُرى على الهاتف. اللوحة والمولّد مُبطّآن: دورة كل ثانيتين بدل 60 دورة في الثانية.', 'The demonstration models (the water tower, the open generator, the transformer windings, the test cables, the wave board) are not part of the network; they are larger and simpler than real ones so they show on a phone. The board and the generator are slowed down: one cycle every two seconds instead of 60 a second.');

// ---------------------------------------------------------------- places of Unit 1
const [WX, , WZ] = PROP_AT.water, [GX, , GZ] = PROP_AT.gen1, [BX, , BZ] = BOARD_GEN, [CX, , CZ] = PROP_AT.coils, [EX, , EZ] = PROP_AT.bench;
const STREET: View = { at: [78, 4, 92], yaw: 12, pitch: 30, dist: 150 };
const WATER: View = { at: [WX + 30, 10, WZ], yaw: 16, pitch: 15, dist: 74 };
const GEN: View = { at: [(GX + BX) / 2, 9, GZ], yaw: 0, pitch: 9, dist: 62 };
const BOARD: View = { at: [BX, 9.6, BZ], yaw: 0, pitch: 4, dist: 30 };
/** a point on the wave board's screen (u across, v up, both 0 to 1), just in front of it */
const onBoard = (u: number, v: number): V3 => [BX - 12 + 24 * u, 2.85 + 13.5 * v, BZ + 1];
const B = (mode: 'sine' | 'rms' | 'vi' | 'three' | 'sum' | 'phasor') => ({ mode, at: BOARD_GEN, yaw: 0 });
const COILS: View = { at: [CX, 8, CZ], yaw: 8, pitch: 12, dist: 40 };
const BENCH: View = { at: [EX, 3, EZ], yaw: 10, pitch: 24, dist: 62 };

// ---------------------------------------------------------------- u1-1
export const U1_1: Lesson = {
  id: 'u1-1',
  unit: 1,
  title: T('الجهد والتيار والقدرة', 'Voltage, current and power'),
  sub: T('ما يعنيه كل منها في شارع واحد، مع تشبيه بالماء.', 'What each one means, in one street, with a water analogy.'),
  done: T('الجهد يدفع، والتيار يسري، والقدرة هي الطاقة في كل ثانية. الدرس التالي: لماذا يعكس التيار اتجاهه 120 مرة في الثانية (60 دورة، وفي كل دورة انعكاسان).', 'Voltage pushes, current flows, and power is the energy each second. Next: why the current reverses 120 times a second (60 cycles, two reversals in each).'),
  notes: [
    { kind: 'assume', text: T('تشبيه الماء للتوضيح فقط: الماء ليس كهرباء، وللتشبيه حدود تقولها الخطوة 6.', 'The water analogy only illustrates: water is not electricity, and the analogy has limits, given in step 6.') },
    { kind: 'assume', text: T('قدرات الأجهزة (غلاية 2000 W، مصباح 10 W، مكواة 2300 W) قيم أمثلة من هذا الدرس. وهنا القدرة = الجهد × التيار، وهي أبسط حالة؛ مختبر «القدرة» يضيف معامل القدرة.', 'The appliance powers (a 2000 W kettle, a 10 W lamp, a 2300 W iron) are example values of this lesson. Here power = voltage × current, the simplest case; the power lab adds the power factor.') },
    { kind: 'note', text: LAW },
    { kind: 'note', text: DRAWN },
  ],
  steps: [
    step({
      id: 'street', view: STREET, focus: ['homes'], labels: ['homes', 'v400'], flows: [...ALL],
      caption: T('في الرحلة رأيت الجهد والتيار والقدرة بالاسم. في هذا الدرس نرى معنى كل منها في هذا الشارع، ومعها تشبيه بالماء.', 'On the journey you met voltage, current and power by name. In this lesson we see what each one means, in this street, with a water analogy.'),
      teaches: [], uses: ['voltage', 'current', 'power-basic'],
    }),
    step({
      id: 'tower', view: WATER, props: ['water'], flows: ['water'],
      tags: [tag('analogy', [WX, 34, WZ], 'تشبيه: ماء، لا كهرباء', 'Analogy: water, not electricity', { kind: 'analogy' })],
      caption: T('تشبيه، لا كهرباء: خزان ماء مرتفع يدفع الماء في أنبوب حتى العجلة. كلما ارتفع الماء في الخزان زاد الضغط في الأسفل.', 'An analogy, not electricity: a raised water tank pushes water along a pipe to a wheel. The higher the water in the tank, the higher the pressure at the bottom.'),
      teaches: [], uses: [],
    }),
    step({
      id: 'pressure', view: { at: [WX + 6, 14, WZ], yaw: 26, pitch: 10, dist: 58 }, props: ['water'], flows: ['water'],
      tags: [tag('p', [WX, 31, WZ], 'فرق الضغط ↔ الجهد V', 'Pressure difference ↔ voltage V', { kind: 'analogy' })],
      caption: T('الجهد يشبه فرق الضغط بين طرفي الأنبوب: هو الدفع الذي يحرّك الكهرباء، ويُقاس بالفولت (V) دائمًا بين نقطتين. بلا فرق في الجهد لا يسري تيار، كما لا يجري الماء بين طرفين ضغطهما واحد.', 'Voltage is like the pressure difference between the two ends of the pipe: it is the push that moves electricity, measured in volts (V) and always between two points. With no difference in voltage no current flows, as water does not run between two ends at the same pressure.'),
      teaches: [], uses: ['voltage'],
    }),
    step({
      id: 'flow', view: { at: [WX + 26, 3, WZ], yaw: 8, pitch: 14, dist: 52 }, props: ['water'], flows: ['water'],
      tags: [tag('i', [WX + 20, 6, WZ + 2], 'جريان الماء ↔ التيار I', 'Water flow ↔ current I', { kind: 'analogy' })],
      caption: T('التيار يشبه كمية الماء المارّة في كل ثانية. فالتيار I هو مقدار الشحنة الكهربائية (ما تحمله الإلكترونات، بالكولوم C) المارّ في كل ثانية: 1 A = 1 C في الثانية.', 'Current is like the amount of water passing each second. So current I is the electric charge (what electrons carry, in coulombs, C) passing each second: 1 A = 1 C per second.'),
      teaches: [], uses: ['current'],
    }),
    step({
      id: 'narrow', view: { at: [WX + 36, 2, WZ + 1], yaw: 4, pitch: 18, dist: 30 }, props: ['water'], flows: ['water'],
      tags: [tag('r', [WX + 36, 4.5, WZ + 2], 'أنبوب ضيّق ↔ المقاومة R', 'Narrow pipe ↔ resistance R', { kind: 'analogy' }), tag('ohm', [WX + 36, 8.5, WZ + 2], 'V = I × R', 'V = I × R', { kind: 'value' })],
      caption: T('الأنبوب الضيّق يعيق الماء كما تعيق المقاومة R التيار، وتُقاس بالأوم (Ω). قانون أوم: V = I × R، فبالجهد نفسه تعطي المقاومة الأكبر تيارًا أقل.', 'The narrow pipe holds the water back as resistance R holds back current; it is measured in ohms (Ω). Ohm\'s law: V = I × R, so at the same voltage a larger resistance gives a smaller current.'),
      teaches: ['resistance'], uses: ['voltage', 'current'],
    }),
    step({
      id: 'limits', view: { at: [WX + 34, 6, WZ - 8], yaw: 20, pitch: 24, dist: 120 }, props: ['water'], flows: ['water', 'lv'],
      tags: [tag('lim', [WX + 35, 16, WZ], 'حدود التشبيه', 'Where the analogy stops', { kind: 'analogy' })],
      caption: T('للتشبيه حدود: الماء يخرج من أنبوب مفتوح، أما التيار فلا يسري إلا في دائرة مغلقة تعود إلى مصدرها. والبيت لا يستهلك الكهرباء نفسها كما يستهلك الماء، بل الطاقة التي تحملها.', 'The analogy has limits: water leaves an open pipe, but current flows only in a closed circuit back to its source. And a home does not use up the electricity itself, as it uses up water, but the energy it carries.'),
      teaches: [], uses: ['current'],
    }),
    step({
      id: 'socket', view: { at: [30, 5, 100], yaw: 24, pitch: 20, dist: 60 }, flows: ['lv'],
      tags: [tag('v230', [30, 12, 100], '230 V', '230 V', { volt: 'v400' })],
      caption: T('في البيت يصل إلى المقبس جهد 230 V، وهو الرقم الثاني في 400/230 V. والجهد واحد لكل الأجهزة الموصولة، أما التيار فيتغيّر مع كل جهاز.', 'At home the socket has 230 V, the second number in 400/230 V. The voltage is the same for every appliance plugged in; the current changes with each appliance.'),
      teaches: [], uses: ['lv', 'voltage'], src: 'KSA-01',
    }),
    step({
      id: 'kettle', view: { at: [30, 5, 100], yaw: -10, pitch: 18, dist: 54 }, flows: ['lv'],
      tags: [tag('v230', [30, 12, 100], '230 V', '230 V', { volt: 'v400' }), tag('kettle', [18, 7, 104], 'غلاية 2000 W', 'Kettle 2000 W', { kind: 'value' }), tag('ik', [42, 7, 104], 'I = 8.7 A', 'I = 8.7 A', { kind: 'value' })],
      caption: T('القدرة P بالواط (W)، وفي أبسط حالة P = V × I، فالتيار I = P ÷ V. غلاية قدرتها 2000 W على 230 V تسحب 2000 ÷ 230 = 8.7 A.', 'Power P is in watts (W); in the simplest case P = V × I, so the current I = P ÷ V. A 2000 W kettle on 230 V draws 2000 ÷ 230 = 8.7 A.'),
      teaches: [], uses: ['power-basic', 'current'],
    }),
    step({
      id: 'sum', view: { at: [80, 3, 85], yaw: -8, pitch: 34, dist: 120 }, focus: ['lv'], labels: ['lv'], flows: ['lv', 'mv'],
      tags: [tag('lamp', [30, 10, 100], 'مصباح 10 W: 0.043 A', 'Lamp 10 W: 0.043 A', { kind: 'value' })],
      caption: T('مصباح 10 W يسحب 10 ÷ 230 = 0.043 A فقط. كل بيت يسحب مجموع تيارات أجهزته، وكابل الشارع يحمل مجموع تيارات البيوت، لذلك نقاطه كثيرة.', 'A 10 W lamp draws only 10 ÷ 230 = 0.043 A. Each home draws the sum of its appliances\' currents, and the street cable carries the sum of the homes\' currents, so it has many dots.'),
      teaches: [], uses: ['current', 'lv-cable'],
    }),
    step({
      id: 'energy', view: { at: [30, 5, 100], yaw: 30, pitch: 22, dist: 64 }, flows: ['lv'],
      tags: [tag('kwh', [30, 12, 100], '2 kW × 0.1 h = 0.2 kWh', '2 kW × 0.1 h = 0.2 kWh', { kind: 'value' })],
      caption: T('الطاقة = القدرة × الزمن. الغلاية 2 kW (2000 W) تعمل 0.1 ساعة (6 دقائق) فتستهلك 2 × 0.1 = 0.2 kWh، والكيلوواط ساعة (kWh) هي ما يعدّه عدّاد البيت.', 'Energy = power × time. The 2 kW (2000 W) kettle running for 0.1 hour (6 minutes) uses 2 × 0.1 = 0.2 kWh, and the kilowatt-hour (kWh) is what the home\'s meter counts.'),
      teaches: ['energy'], uses: ['power-basic'],
    }),
    step({
      id: 'whole', view: STREET, labels: ['homes', 'v400'], flows: [...ALL],
      caption: T('الخلاصة: الجهد V يدفع، والتيار I يسري، والمقاومة R تعيقه، والقدرة P = V × I هي الطاقة في كل ثانية. الدرس التالي: لماذا يتردد التيار.', 'In short: voltage V pushes, current I flows, resistance R holds it back, and power P = V × I is the energy each second. Next: why the current alternates.'),
      teaches: [], uses: ['voltage', 'current', 'resistance', 'power-basic'],
    }),
    step({
      id: 'check1', view: WATER, props: ['water'], flows: ['water'],
      caption: T('سؤال: في تشبيه الماء، ما الذي يقابل الجهد؟ اختر من الخيارات في المشهد.', 'Question: in the water analogy, what matches voltage? Choose from the options in the scene.'),
      teaches: [], uses: ['voltage', 'current', 'resistance'],
      ask: {
        kind: 'choose', choices: [
          { id: 'flow', at: [WX + 20, 12, WZ], ok: false, label: T('كمية الماء المارّة', 'The amount of water flowing'), why: T('ليس هذا: كمية الماء المارّة في كل ثانية تقابل التيار.', 'Not this one: the amount of water passing each second matches the current.') },
          { id: 'pressure', at: [WX, 38, WZ], ok: true, label: T('فرق ضغط الماء', 'The water pressure difference'), why: T('صحيح: فرق الضغط بين طرفين هو الدفع، كما الجهد بين نقطتين هو الدفع الذي يحرّك الكهرباء.', 'Right: the pressure difference between two ends is the push, as the voltage between two points is the push that moves electricity.') },
          { id: 'narrow', at: [WX + 40, 8, WZ], dy: 40, ok: false, label: T('ضيق الأنبوب', 'The narrow pipe'), why: T('ليس هذا: ضيق الأنبوب يقابل المقاومة.', 'Not this one: the narrow pipe matches resistance.') },
        ],
      },
    }),
    step({
      id: 'check2', view: { at: [30, 5, 100], yaw: -10, pitch: 18, dist: 70 }, focus: [], flows: ['lv'],
      caption: T('سؤال: مكواة قدرتها 2300 W على 230 V. ما التيار الذي تسحبه؟', 'Question: an iron of 2300 W runs on 230 V. What current does it draw?'),
      teaches: [], uses: ['power-basic'],
      ask: {
        kind: 'choose', choices: [
          { id: 'a1', at: [0, 16, 100], ok: false, label: T('1 A', '1 A'), why: T('ليس هذا: I = P ÷ V = 2300 ÷ 230.', 'Not this one: I = P ÷ V = 2300 ÷ 230.') },
          { id: 'a10', at: [30, 16, 100], ok: true, label: T('10 A', '10 A'), why: T('صحيح: I = P ÷ V = 2300 ÷ 230 = 10 A.', 'Right: I = P ÷ V = 2300 ÷ 230 = 10 A.') },
          { id: 'a100', at: [60, 16, 100], ok: false, label: T('100 A', '100 A'), why: T('ليس هذا: 100 A تعني قدرة 23 000 W على 230 V.', 'Not this one: 100 A would mean 23 000 W on 230 V.') },
        ],
      },
    }),
  ],
};

// ---------------------------------------------------------------- u1-2
export const U1_2: Lesson = {
  id: 'u1-2',
  unit: 1,
  title: T('التيار المتردد و60 هرتز', 'Alternating current and 60 Hz'),
  sub: T('من أين يأتي التردد، وما تردد الشبكة السعودية.', 'Where the frequency comes from, and the Saudi grid\'s frequency.'),
  done: T('التيار في الشبكة يعكس اتجاهه 120 مرة في الثانية (60 دورة)، و230 V قيمته الفعّالة. الدرس التالي: لماذا ثلاثة أطوار.', 'The current in the grid reverses 120 times a second (60 cycles), and 230 V is its RMS value. Next: why three phases.'),
  notes: [
    { kind: 'assume', text: T('في الرحلة تحركت النقاط في اتجاه واحد لتسهيل الرسم. في هذا الدرس تتأرجح النقاط ذهابًا وإيابًا، مُبطّأة ومكبّرة لتُرى؛ الإلكترونات الحقيقية تتأرجح مسافة أقصر بكثير. وفي وضع الحركة المخففة تبقى النقاط واللوحة والمولّد ثابتة، واللوحة تعرض الموجة كاملة.', 'On the journey the dots moved one way to keep the drawing simple. In this lesson they swing back and forth, slowed down and enlarged to show; real electrons swing a far shorter distance. With reduced motion the dots, the board and the generator stand still, and the board shows the whole wave.') },
    { kind: 'assume', text: T('تأخر التيار 30° على اللوحة قيمة مثال من هذا الدرس.', 'The 30° lag of the current on the board is an example value of this lesson.') },
    { kind: 'note', text: LAW },
    { kind: 'note', text: DRAWN },
  ],
  steps: [
    step({
      id: 'swing', view: { at: [80, 2, 84], yaw: 162, pitch: 26, dist: 110 }, focus: ['lv'], labels: ['lv'], flows: ['lv', 'mv'], ac: true,
      caption: T('في الرحلة تحركت النقاط في اتجاه واحد لتسهيل الرسم. في الحقيقة يعكس الجهد والتيار في الشبكة اتجاههما بمعدل ثابت في كل ثانية: هذا هو التيار المتردد (AC)، والنقاط هنا تتأرجح مُبطّأة.', 'On the journey the dots moved one way to keep the drawing simple. In fact the grid\'s voltage and current reverse direction at a fixed rate every second: this is alternating current (AC), and the dots here swing back and forth, slowed down.'),
      teaches: ['ac'], uses: ['voltage', 'current', 'transformer'],
    }),
    step({
      id: 'gen', view: GEN, props: ['gen1'], board: B('sine'),
      tags: [tag('gen', [GX, 22.5, GZ], 'مولّد مفتوح للشرح', 'A generator, opened to show', { kind: 'analogy' }), tag('mag', [GX + 2, 4.5, GZ + 3], 'مغناطيس يدور', 'Turning magnet'), tag('coil', [GX + 7.5, 15.5, GZ + 2], 'ملف', 'Coil')],
      caption: T('المولّد يدير مغناطيسًا داخل ملفات من السلك، فيتولّد في الملفات جهد. هذا نموذج مفتوح للشرح بجانب محطة التوليد.', 'A generator turns a magnet inside coils of wire, and that makes a voltage in the coils. This is an open model, for showing, beside the power plant.'),
      teaches: [], uses: ['generation', 'voltage'],
    }),
    step({
      id: 'cycle', view: { at: [(GX + BX) / 2 + 6, 9.6, GZ], yaw: 0, pitch: 4, dist: 46 }, props: ['gen1'], board: B('sine'),
      tags: [tag('v', onBoard(0.06, 0.92), 'الجهد v', 'Voltage v', { kind: 'value' }), tag('t', onBoard(0.86, 0.1), 'الزمن →', 'time →', { kind: 'value' })],
      caption: T('في كل دورة للمغناطيس يرتفع الجهد ثم ينخفض ثم ينعكس ثم يعود: هذه دورة كاملة. شكلها على اللوحة يُسمّى موجة جيبية.', 'In each turn of the magnet the voltage rises, falls, reverses and comes back: one full cycle. Its shape on the board is called a sine wave.'),
      teaches: [], uses: ['ac'],
    }),
    step({
      id: 'hz', view: BOARD, props: ['gen1'], board: B('sine'),
      tags: [tag('cyc', onBoard(0.5, 0.97), 'دورتان على اللوحة', 'Two cycles on the board', { kind: 'value' })],
      caption: T('التردد f هو عدد الدورات الكاملة في الثانية، ويُقاس بالهرتز (Hz): 1 Hz دورة واحدة في الثانية. اللوحة هنا مُبطّأة إلى دورة كل ثانيتين (0.5 Hz).', 'Frequency f is the number of full cycles each second, measured in hertz (Hz): 1 Hz is one cycle a second. The board here is slowed down to one cycle every two seconds (0.5 Hz).'),
      teaches: ['frequency'], uses: ['ac'],
    }),
    step({
      id: 'ksa', view: GEN, props: ['gen1'], board: B('sine'),
      tags: [tag('f60', onBoard(0.5, 1.08), '60 Hz', '60 Hz', { kind: 'value' })],
      caption: T('تعمل الشبكة السعودية على 60 Hz: 60 دورة كاملة في كل ثانية. ويُبقيها كود الشبكة في التشغيل العادي بين 59.9 و60.1 Hz.', 'The Saudi grid runs at 60 Hz: 60 full cycles every second. The grid code keeps it between 59.9 and 60.1 Hz in normal operation.'),
      teaches: [], uses: ['frequency'], src: 'KSA-02, KSA-03',
    }),
    step({
      id: 'rpm', view: { at: [GX, 10, GZ], yaw: -14, pitch: 8, dist: 34 }, props: ['gen1'], board: B('sine'),
      tags: [tag('rpm', [GX, 19, GZ], '60 × 60 = 3600 دورة في الدقيقة', '60 × 60 = 3600 turns a minute', { kind: 'value' })],
      caption: T('مغناطيس هذا المولّد له قطبان (شمالي وجنوبي)، فكل دورة له تعطي دورة جهد: ليعطي 60 Hz يدور 60 مرة في الثانية، أي 3600 مرة في الدقيقة. والمولّد الذي له أقطاب أكثر يدور أبطأ للتردد نفسه.', 'This generator\'s magnet has two poles (north and south), so each turn gives one cycle: to give 60 Hz it turns 60 times a second, 3600 times a minute. A generator with more poles turns slower for the same frequency.'),
      teaches: [], uses: ['frequency', 'generation'],
    }),
    step({
      id: 'one', view: VIEW_ALL, labels: ['plant', 'line380', 'bulk', 'sub', 'homes'], flows: [...ALL], ac: true,
      caption: T('كل المولّدات الموصولة بشبكة واحدة تدور متزامنة على تردد واحد. لذلك تتصل الشبكة السعودية (60 Hz) بشبكة الربط الخليجي (50 Hz) عبر محطة تحوّل الكهرباء إلى تيار مستمر، يسري في اتجاه واحد، ثم تعيدها مترددة بالتردد الآخر.', 'Every generator connected to one grid turns in step at one frequency. That is why the Saudi grid (60 Hz) joins the GCC interconnection (50 Hz) through a station that turns the electricity into direct current, which flows one way, and back into alternating current at the other frequency.'),
      teaches: [], uses: ['frequency', 'grid'], src: 'KSA-03, KSA-19',
    }),
    step({
      id: 'why', view: COILS, props: ['coils'], labels: ['sub'],
      tags: [tag('tx', [CX, 18.5, CZ], 'ملفا محوّل على قلب حديدي', 'A transformer\'s two windings on an iron core', { kind: 'analogy' })],
      caption: T('لماذا التيار المتردد أصلًا؟ لأن المحوّل لا يعمل إلا بتيار يتغيّر: التيار المتغيّر في ملف يجعل قلب الحديد مغناطيسًا متغيّرًا، وهذا يولّد جهدًا في الملف الآخر.', 'Why alternating current at all? Because a transformer works only with a current that changes: a changing current in one winding makes the iron core a changing magnet, and that makes a voltage in the other winding.'),
      teaches: [], uses: ['ac', 'transformer'],
    }),
    step({
      id: 'rms', view: BOARD, props: ['gen1'], board: B('rms'),
      tags: [tag('pk', onBoard(0.75, 0.99), 'الذروة 325 V', 'Peak 325 V', { kind: 'value' }), tag('rms', onBoard(0.3, 0.68), 'القيمة الفعّالة 230 V', 'RMS 230 V', { volt: 'v400' })],
      caption: T('جهد المقبس يبلغ ذروة 325 V في كل نصف دورة، لكنه يسخّن كما يسخّن جهد ثابت قدره 230 V. هذه هي القيمة الفعّالة (RMS) = الذروة ÷ √2، أي 325 ÷ 1.414 = 230 V، والأرقام المكتوبة على الأجهزة قيم فعّالة.', 'The socket voltage peaks at 325 V in each half cycle, yet it heats like a steady 230 V. That is the RMS (root mean square) value = peak ÷ √2, so 325 ÷ 1.414 = 230 V, and the numbers written on appliances are RMS values.'),
      teaches: ['rms'], uses: ['ac'], src: 'KSA-01',
    }),
    step({
      id: 'phase', view: BOARD, props: ['gen1'], board: B('vi'),
      tags: [tag('v', onBoard(0.08, 0.92), 'الجهد v', 'Voltage v', { kind: 'value' }), tag('i', onBoard(0.3, 0.13), 'التيار i', 'Current i', { kind: 'value' }), tag('lag', onBoard(0.72, 0.97), 'يتأخر 30°', 'Lags by 30°', { kind: 'value' })],
      caption: T('الدورة الكاملة 360 درجة (°)، ومدتها عند 60 Hz هي 1 ÷ 60 ثانية = 16.7 ms (جزء من ألف من الثانية). زاوية الطور تقول بكم درجة تسبق موجةٌ موجةً أخرى في الدورة أو تتأخر عنها، مثل التيار والجهد: هنا يتأخر التيار 30°.', 'A full cycle is 360 degrees (°), and at 60 Hz it lasts 1 ÷ 60 second = 16.7 ms (thousandths of a second). The phase angle says by how many degrees one wave leads or lags another in the cycle, such as the current and the voltage: here the current lags by 30°.'),
      teaches: ['phase-angle'], uses: ['ac', 'frequency'],
    }),
    step({
      id: 'whole', view: VIEW_ALL, labels: ['plant', 'line380', 'bulk', 'sub', 'homes'], flows: [...ALL], ac: true,
      caption: T('الشبكة كلها، من المولّد إلى البيوت، تعمل بالتيار المتردد على 60 Hz، وترفع المحوّلات جهدها وتخفضه لأنه متردد.', 'The whole grid, from the generator to the homes, runs on alternating current at 60 Hz, and its transformers can raise and lower the voltage because it alternates.'),
      teaches: [], uses: ['ac', 'frequency', 'transformer'],
    }),
    step({
      id: 'check1', view: GEN, props: ['gen1'], board: B('sine'),
      caption: T('سؤال: كم دورة كاملة في الثانية يعطي تيار الشبكة السعودية؟', 'Question: how many full cycles a second does the Saudi grid\'s current make?'),
      teaches: [], uses: ['frequency'],
      ask: {
        kind: 'choose', choices: [
          { id: 'f50', at: [GX, 22, GZ], ok: false, label: T('50 Hz', '50 Hz'), why: T('ليس هذا: 50 Hz تردد شبكة الربط الخليجي، لا الشبكة السعودية.', 'Not this one: 50 Hz is the frequency of the GCC interconnection, not of the Saudi grid.') },
          { id: 'f60', at: [(GX + BX) / 2, 22, GZ], ok: true, label: T('60 Hz', '60 Hz'), why: T('صحيح: الشبكة السعودية تعمل على 60 Hz.', 'Right: the Saudi grid runs at 60 Hz.') },
          { id: 'f3600', at: [BX, 22, GZ], ok: false, label: T('3600', '3600'), why: T('ليس هذا: 3600 عدد دورات مولّد بقطبين في الدقيقة، لا دورات التيار في الثانية.', 'Not this one: 3600 is the turns a minute of a two-pole generator, not the cycles a second of the current.') },
        ],
      },
    }),
    step({
      id: 'check2', view: BOARD, props: ['gen1'], board: B('rms'),
      caption: T('سؤال: جهد المقبس 230 V. ما الذي يعنيه هذا الرقم؟', 'Question: the socket voltage is 230 V. What does this number mean?'),
      teaches: [], uses: ['rms'],
      ask: {
        kind: 'choose', choices: [
          { id: 'rms', at: onBoard(0.5, 0.82), ok: true, label: T('القيمة الفعّالة', 'The RMS value'), why: T('صحيح: 230 V قيمة فعّالة؛ الذروة 325 V.', 'Right: 230 V is the RMS value; the peak is 325 V.') },
          { id: 'peak', at: onBoard(0.5, 0.5), ok: false, label: T('أعلى قيمة في الدورة', 'The highest value in the cycle'), why: T('ليس هذا: أعلى قيمة هي الذروة، 325 V.', 'Not this one: the highest value is the peak, 325 V.') },
          { id: 'mean', at: onBoard(0.5, 0.18), ok: false, label: T('متوسط الدورة', 'The average over a cycle'), why: T('ليس هذا: متوسط الموجة على دورة كاملة صفر، لأن نصفها موجب ونصفها سالب.', 'Not this one: the average of the wave over a full cycle is zero, as half of it is positive and half negative.') },
        ],
      },
    }),
  ],
};

// ---------------------------------------------------------------- u1-3
const LINE: View = { at: [-630, 30, 0], yaw: 34, pitch: 6, dist: 64 };
const LV4: View = { at: [100, 1, 85], yaw: 150, pitch: 30, dist: 46 };
export const U1_3: Lesson = {
  id: 'u1-3',
  unit: 1,
  title: T('الأطوار الثلاثة', 'The three phases'),
  sub: T('ثلاثة جهود في ثلاثة موصلات، وسرّ الرقمين في 400/230 V.', 'Three voltages on three conductors, and the two numbers of 400/230 V.'),
  done: T('ثلاثة أطوار بينها 120°، وجهد الخط = √3 × جهد الطور. الدرس التالي: لماذا يُرفع الجهد ويُخفض، بالأرقام.', 'Three phases 120° apart, and line voltage = √3 × phase voltage. Next: why the voltage is raised and lowered, with numbers.'),
  notes: [
    { kind: 'note', text: T('ألوان الأطوار على اللوحة والمولّد ألوان هذا الرسم فقط، لا رمز ألوان مواصفة.', 'The phase colours on the board and the generator belong to this drawing only, not to a standard\'s colour code.') },
    { kind: 'note', text: LAW },
    { kind: 'note', text: DRAWN },
  ],
  steps: [
    step({
      id: 'wires', view: LINE, labels: ['line380'], flows: ['gen', 'hv380'], ac: true,
      tags: [tag('three', [-630, 44, 0], 'ثلاثة موصلات', 'Three conductors', { kind: 'value' })],
      caption: T('انظر إلى خط النقل: على كل برج ثلاثة موصلات للأطوار، لا موصل واحد. وكذلك كل دائرة في الشبكة حتى الشارع، وكابل الشارع يضيف رابعًا هو التعادل.', 'Look at the transmission line: each tower carries three phase conductors, not one. So does every circuit of the grid down to the street, where the cable adds a fourth, the neutral.'),
      teaches: [], uses: ['transmission', 'ac'],
    }),
    step({
      id: 'gen3', view: GEN, props: ['gen3'], board: B('three'),
      tags: [tag('l1', [GX, 16.4, GZ + 2], 'L1', 'L1', { kind: 'value' }), tag('gen', [GX, 19.5, GZ], 'مولّد ثلاثي الأطوار مفتوح للشرح', 'A three-phase generator, opened to show', { kind: 'analogy' })],
      caption: T('للمولّد الحقيقي ثلاثة ملفات حول المغناطيس، بين كل ملف والذي يليه ثلث دورة، أي 120°. فيعطي ثلاثة جهود مترددة متساوية تُسمّى الأطوار: L1 وL2 وL3، والاسم نفسه لموصل كل منها.', 'A real generator has three coils around the magnet, each a third of a turn, 120°, from the next. It gives three equal alternating voltages, called the phases: L1, L2 and L3, a name also given to each one\'s conductor.'),
      teaches: ['three-phase'], uses: ['ac', 'phase-angle', 'generation'],
    }),
    step({
      id: 'waves', view: BOARD, props: ['gen3'], board: B('three'),
      tags: [tag('l1', onBoard(0.06, 0.92), 'L1', 'L1', { kind: 'value' }), tag('d120', onBoard(0.5, 0.97), 'بين كل طورين 120°', '120° between phases', { kind: 'value' })],
      caption: T('على اللوحة كل طور يبلغ ذروته بعد الذي قبله بثلث دورة (120°). معًا تُسمّى النظام ثلاثي الأطوار.', 'On the board each phase peaks a third of a cycle (120°) after the one before. Together they are called a three-phase system.'),
      teaches: [], uses: ['three-phase'],
    }),
    step({
      id: 'sum', view: BOARD, props: ['gen3'], board: B('sum'),
      tags: [tag('zero', onBoard(0.5, 0.56), 'المجموع = 0', 'Sum = 0', { kind: 'value' })],
      caption: T('إذا تساوت الأحمال على الأطوار الثلاثة كان مجموع تياراتها صفرًا في كل لحظة (الخط الأزرق الأفقي). لذلك تشترك الأطوار في موصل عودة واحد، التعادل (N)، الذي لا يحمل إلا الفرق حين تختلف الأحمال.', 'When the loads on the three phases are equal, their currents add up to zero at every instant (the flat blue line). So the phases share one return conductor, the neutral (N), which carries only the difference when the loads differ.'),
      teaches: ['neutral'], uses: ['three-phase', 'current'],
    }),
    step({
      id: 'lv4', view: LV4, labels: ['lv'], flows: ['lv'], ac: true,
      tags: [tag('four', [98, 6, 85], 'L1 · L2 · L3 · N', 'L1 · L2 · L3 · N', { kind: 'value' })],
      caption: T('كابل الجهد المنخفض في الشارع فيه أربعة موصلات: الأطوار الثلاثة والتعادل.', 'The low-voltage cable in the street has four conductors: the three phases and the neutral.'),
      teaches: [], uses: ['lv-cable', 'neutral', 'three-phase'], src: 'KSA-05',
    }),
    step({
      id: 'vphase', view: LV4, flows: ['lv'], ac: true,
      tags: [tag('p230', [92, 9, 85], '230 V بين طور والتعادل', '230 V phase to neutral', { volt: 'v400' }), tag('p400', [104, 13, 85], '400 V بين طورين', '400 V phase to phase', { volt: 'v400' })],
      caption: T('جهد الطور: بين طور والتعادل، 230 V. جهد الخط: بين طورين، 400 V، وهذان رقما 400/230 V.', 'Phase voltage: between a phase and the neutral, 230 V. Line voltage: between two phases, 400 V; these are the two numbers of 400/230 V.'),
      teaches: ['line-phase'], uses: ['lv', 'neutral'], src: 'KSA-01',
    }),
    step({
      id: 'arrows', view: BOARD, props: ['gen3'], board: B('phasor'),
      tags: [tag('arr', onBoard(0.25, 0.97), 'كل سهم طور', 'Each arrow is a phase', { kind: 'value' })],
      caption: T('على يسار اللوحة يمثّل كل سهم طورًا: طوله قيمة جهده، ويدور دورة كاملة مع كل دورة للموجة. وبين كل سهمين 120°.', 'On the left of the board each arrow stands for a phase: its length is its voltage, and it turns once with each cycle of the wave. Between any two arrows there are 120°.'),
      teaches: [], uses: ['three-phase', 'phase-angle'],
    }),
    step({
      id: 'root3', view: BOARD, props: ['gen3'], board: B('phasor'),
      tags: [tag('r3', onBoard(0.25, 0.03), 'جهد الخط = √3 × جهد الطور', 'Line = √3 × phase', { kind: 'value' }), tag('calc', onBoard(0.72, 0.97), '230 × 1.732 = 398 V', '230 × 1.732 = 398 V', { volt: 'v400' })],
      caption: T('جهد الخط هو الفرق بين طورين (الخط الأبيض)، وطوله √3 = 1.732 مرة طول السهم، لا ضعفه، لأن الطورين لا يبلغان ذروتهما معًا. لذلك جهد الخط = √3 × جهد الطور: 230 × 1.732 = 398 V، ويُكتب بقيمته الاسمية (المعتمدة في المواصفات) 400 V.', 'Line voltage is the difference between two phases (the white line), and it is √3 = 1.732 times the arrow\'s length, not twice, because the two phases do not peak together. So line voltage = √3 × phase voltage: 230 × 1.732 = 398 V, written as its nominal value (the one standards use), 400 V.'),
      teaches: [], uses: ['line-phase'], src: 'KSA-01',
    }),
    step({
      id: 'mv', view: { at: [-40, 3, 40], yaw: 20, pitch: 24, dist: 70 }, labels: ['ring'], flows: ['mv'], ac: true,
      tags: [tag('pe', [-40, 12, 40], '13.8 ÷ 1.732 = 7.97 kV', '13.8 ÷ 1.732 = 7.97 kV', { volt: 'v138' })],
      caption: T('وفي شبكة 13.8 kV الرقم 13.8 kV جهد خط بين طورين. ولا تعادل في كابلاتها، فجهد كل طور يُقاس إلى الأرض: 13.8 ÷ 1.732 = 7.97 kV.', 'In the 13.8 kV network too, 13.8 kV is the line voltage between two phases. Its cables carry no neutral, so each phase voltage is taken to earth: 13.8 ÷ 1.732 = 7.97 kV.'),
      teaches: [], uses: ['line-phase', 'mv'],
    }),
    step({
      id: 'why1', view: BOARD, props: ['gen3'], board: B('three'),
      tags: [tag('steady', onBoard(0.5, 0.97), 'مجموع القدرة ثابت', 'The total power is steady', { kind: 'value' })],
      caption: T('لماذا ثلاثة أطوار؟ أولًا: مجموع قدرة الأطوار الثلاثة ثابت في كل لحظة فتدور المحرّكات بانتظام، بينما قدرة الطور الواحد تنبض 120 مرة في الثانية.', 'Why three phases? First: the total power of the three phases is steady at every instant, so motors run smoothly, while the power of one phase pulses 120 times a second.'),
      teaches: [], uses: ['three-phase', 'power-basic'],
    }),
    step({
      id: 'why2', view: LINE, labels: ['line380'], flows: ['gen', 'hv380'], ac: true,
      caption: T('ثانيًا: ثلاثة موصلات تنقل قدرة ثلاث دوائر بطور واحد كانت ستحتاج ستة موصلات، لأن تيارات العودة يلغي بعضها بعضًا. ثالثًا: الأطوار الثلاثة في ملفات المحرّك تجعله يبدأ الدوران وحده.', 'Second: three conductors carry the power of three single-phase circuits that would need six conductors, because the return currents cancel. Third: three phases in a motor\'s windings make it start turning by itself.'),
      teaches: [], uses: ['three-phase', 'neutral'],
    }),
    step({
      id: 'check1', view: LV4, focus: [], flows: ['lv'], ac: true,
      caption: T('سؤال: ما الجهد بين طورين في كابل الجهد المنخفض؟', 'Question: what is the voltage between two phases of the low-voltage cable?'),
      teaches: [], uses: ['line-phase'],
      ask: {
        kind: 'choose', choices: [
          { id: 'v230', at: [86, 10, 85], ok: false, label: T('230 V', '230 V'), why: T('ليس هذا: 230 V بين طور والتعادل.', 'Not this one: 230 V is between a phase and the neutral.') },
          { id: 'v400', at: [100, 10, 85], ok: true, label: T('400 V', '400 V'), why: T('صحيح: بين طورين 400 V = √3 × 230 V بقيمته الاسمية.', 'Right: between two phases, 400 V = √3 × 230 V, as its nominal value.') },
          { id: 'v138', at: [114, 10, 85], ok: false, label: T('13.8 kV', '13.8 kV'), why: T('ليس هذا: 13.8 kV جهد شبكة الحلقة قبل محوّل التوزيع.', 'Not this one: 13.8 kV is the ring\'s voltage, before the distribution transformer.') },
        ],
      },
    }),
    step({
      id: 'check2', view: BOARD, props: ['gen3'], board: B('three'),
      caption: T('سؤال: كم يفصل بين طور والذي يليه في الدورة؟', 'Question: how far apart in the cycle is one phase from the next?'),
      teaches: [], uses: ['three-phase'],
      ask: {
        kind: 'choose', choices: [
          { id: 'd90', at: onBoard(0.2, 0.85), ok: false, label: T('90°', '90°'), why: T('ليس هذا: 90° ربع دورة، والأطوار ثلاثة فبينها ثلث دورة.', 'Not this one: 90° is a quarter cycle; there are three phases, so a third of a cycle apart.') },
          { id: 'd120', at: onBoard(0.5, 0.85), ok: true, label: T('120°', '120°'), why: T('صحيح: ثلث الدورة، 360 ÷ 3 = 120°.', 'Right: a third of the cycle, 360 ÷ 3 = 120°.') },
          { id: 'd180', at: onBoard(0.8, 0.85), ok: false, label: T('180°', '180°'), why: T('ليس هذا: 180° نصف دورة.', 'Not this one: 180° is half a cycle.') },
        ],
      },
    }),
  ],
};

// ---------------------------------------------------------------- u1-4
export const U1_4: Lesson = {
  id: 'u1-4',
  unit: 1,
  title: T('لماذا نرفع الجهد ونخفّضه', 'Why the voltage is raised and lowered'),
  sub: T('خسائر I²R بالأرقام، ونسبة لفّات المحوّل.', 'I²R losses in numbers, and the turns ratio of a transformer.'),
  done: T('رفع الجهد يقسم التيار، ويقسم الخسائر على مربع النسبة؛ والمحوّل يغيّر الجهد بنسبة لفّاته. بعد هذا: مختبرا القدرة والأطوار للتمرين.', 'Raising the voltage divides the current, and the losses by the square of the ratio; a transformer changes the voltage by its turns ratio. Next: the power and three-phase labs, to practise.'),
  notes: [
    { kind: 'assume', text: T('المثال: قدرة 10 MW في موصل مقاومته 2 Ω، قيم من هذا الدرس. وهو يستعمل أبسط حالة، P = V × I لدائرة واحدة؛ في الخط ثلاثي الأطوار يقسم √3 التيار أيضًا (مختبر الأطوار).', 'The example, 10 MW in a conductor of 2 Ω, uses values of this lesson. It takes the simplest case, P = V × I for one circuit; on a three-phase line √3 also divides the current (the three-phase lab).') },
    { kind: 'assume', text: T('المحوّل المثالي: بلا خسائر. المحوّل الحقيقي يفقد جزءًا من القدرة، ومختبر المحوّل يحسبه.', 'An ideal transformer has no losses. A real one loses part of the power, which the transformer lab calculates.') },
    { kind: 'note', text: T('ملفا المحوّل في المشهد فيهما لفّات أقل بكثير من المحوّل الحقيقي.', 'The windings in the scene have far fewer turns than a real transformer.') },
    { kind: 'note', text: LAW },
    { kind: 'note', text: DRAWN },
  ],
  steps: [
    step({
      id: 'recall', view: VIEW_ALL, labels: ['v380', 'v132', 'v138', 'v400'], flows: [...ALL],
      caption: T('في الرحلة رُفع الجهد إلى 380 kV ثم خُفض ثلاث مرات. في هذا الدرس نحسب السبب بقانونين: خسائر التيار في الموصل، ونسبة لفّات المحوّل.', 'On the journey the voltage was raised to 380 kV, then stepped down three times. In this lesson we work out why with two laws: the losses of current in a conductor, and the turns ratio of a transformer.'),
      teaches: [], uses: ['hv-why', 'step-up', 'step-down'],
    }),
    step({
      id: 'i2r', view: BENCH, props: ['bench'], flows: ['bench138', 'bench132'],
      tags: [tag('law', [EX, 9, EZ], 'P_loss = I² × R', 'P_loss = I² × R', { kind: 'value' }), tag('bench', [EX, 13, EZ], 'كابلا اختبار للشرح', 'Two test cables, to show', { kind: 'analogy' })],
      caption: T('القدرة الضائعة حرارةً في موصل: P_loss = I² × R، أي مربع التيار I مضروبًا في مقاومة الموصل R، بالواط. مضاعفة التيار تجعلها أربعة أضعاف (2² = 4).', 'The power lost as heat in a conductor: P_loss = I² × R, the square of the current I times the conductor\'s resistance R, in watts. Doubling the current makes it four times larger (2² = 4).'),
      teaches: ['i2r'], uses: ['losses', 'resistance', 'current'],
    }),
    step({
      id: 'inputs', view: BENCH, props: ['bench'],
      tags: [tag('p', [EX - 14, 7, EZ], 'P = 10 MW', 'P = 10 MW', { kind: 'value' }), tag('r', [EX + 14, 7, EZ], 'R = 2 Ω', 'R = 2 Ω', { kind: 'value' })],
      caption: T('مثال بقيم من هذا الدرس: نقل قدرة P = 10 MW (الميغاواط MW = 1 000 000 W) في موصل مقاومته R = 2 Ω. نستعمل أبسط حالة، P = V × I، أي I = P ÷ V.', 'An example with values of this lesson: carry P = 10 MW (a megawatt, MW, is 1 000 000 W) in a conductor of resistance R = 2 Ω. We use the simplest case, P = V × I, so I = P ÷ V.'),
      teaches: [], uses: ['power-basic', 'resistance'],
    }),
    step({
      id: 'at138', view: { at: [EX, 3, EZ - 6], yaw: 8, pitch: 20, dist: 44 }, props: ['bench'], flows: ['bench138'],
      tags: [tag('v', [EX - 16, 6.5, EZ - 6], '13.8 kV', '13.8 kV', { volt: 'v138' }), tag('i', [EX, 6.5, EZ - 6], 'I = 725 A', 'I = 725 A', { kind: 'value' }), tag('loss', [EX + 15, 6.5, EZ - 6], '1.05 MW حرارة', '1.05 MW of heat', { kind: 'value' })],
      caption: T('بجهد 13.8 kV: I = 10 000 000 ÷ 13 800 = 725 A، والخسائر = 725² × 2 = 1 051 250 W، أي 1.05 MW. فتضيع 10.5% من القدرة حرارةً.', 'At 13.8 kV: I = 10 000 000 ÷ 13 800 = 725 A, and the losses = 725² × 2 = 1 051 250 W, that is 1.05 MW. So 10.5% of the power is lost as heat.'),
      teaches: [], uses: ['i2r'],
    }),
    step({
      id: 'at132', view: { at: [EX, 3, EZ + 6], yaw: 8, pitch: 20, dist: 44 }, props: ['bench'], flows: ['bench132'],
      tags: [tag('v', [EX - 16, 6.5, EZ + 6], '132 kV', '132 kV', { volt: 'v132' }), tag('i', [EX, 6.5, EZ + 6], 'I = 75.8 A', 'I = 75.8 A', { kind: 'value' }), tag('loss', [EX + 15, 6.5, EZ + 6], '11.5 kW حرارة', '11.5 kW of heat', { kind: 'value' })],
      caption: T('بجهد 132 kV: I = 10 000 000 ÷ 132 000 = 75.8 A، والخسائر = 75.8² × 2 = 11 491 W، أي 11.5 kW. فيضيع 0.115% فقط من القدرة.', 'At 132 kV: I = 10 000 000 ÷ 132 000 = 75.8 A, and the losses = 75.8² × 2 = 11 491 W, that is 11.5 kW. So only 0.115% of the power is lost.'),
      teaches: [], uses: ['i2r'],
    }),
    step({
      id: 'ratio', view: BENCH, props: ['bench'], flows: ['bench138', 'bench132'],
      tags: [tag('x', [EX, 10, EZ], '(132 ÷ 13.8)² = 91.5', '(132 ÷ 13.8)² = 91.5', { kind: 'value' })],
      caption: T('رفع الجهد 132 ÷ 13.8 = 9.57 مرة قسم التيار على 9.57، وقسم الخسائر على (132 ÷ 13.8)² = 91.5. هذا سبب نقل الكهرباء بجهد عالٍ.', 'Raising the voltage 132 ÷ 13.8 = 9.57 times divided the current by 9.57 and the losses by (132 ÷ 13.8)² = 91.5. That is why electricity travels at high voltage.'),
      teaches: [], uses: ['i2r', 'hv-why'],
    }),
    step({
      id: 'coils', view: COILS, props: ['coils'],
      tags: [tag('n1', [CX - 9.5, 9, CZ + 2], 'N1', 'N1', { kind: 'value' }), tag('n2', [CX + 9.5, 9, CZ + 2], 'N2', 'N2', { kind: 'value' }), tag('core', [CX, 18, CZ], 'قلب من الحديد', 'Iron core')],
      caption: T('المحوّل ملفان على قلب من الحديد: الابتدائي فيه N1 لفّة والثانوي N2 لفّة. في المحوّل المثالي (بلا خسائر) نسبة الجهدين = نسبة اللفّات: V1 ÷ V2 = N1 ÷ N2.', 'A transformer is two windings on an iron core: the primary has N1 turns and the secondary N2 turns. In an ideal transformer (no losses) the ratio of the voltages = the ratio of the turns: V1 ÷ V2 = N1 ÷ N2.'),
      teaches: ['ratio'], uses: ['transformer', 'ac'],
    }),
    step({
      id: 'example', view: COILS, props: ['coils'],
      tags: [tag('v1', [CX - 9.5, 14, CZ + 2], '132 kV', '132 kV', { volt: 'v132' }), tag('v2', [CX + 9.5, 14, CZ + 2], '13.8 kV', '13.8 kV', { volt: 'v138' }), tag('r', [CX, 2.5, CZ + 4], '132 ÷ 13.8 = 9.57', '132 ÷ 13.8 = 9.57', { kind: 'value' })],
      caption: T('في محوّل 132/13.8 kV نسبة الجهدين 132 ÷ 13.8 = 9.57. وإذا وُصل ملفاه بالطريقة نفسها على الجانبين (طرق التوصيل في مختبر الأطوار) فهذه أيضًا نسبة اللفّات N1 ÷ N2.', 'In a 132/13.8 kV transformer the voltage ratio is 132 ÷ 13.8 = 9.57. If its windings are connected the same way on both sides (the ways of connecting them are in the three-phase lab), this is also the turns ratio N1 ÷ N2.'),
      teaches: [], uses: ['ratio', 'substation'],
    }),
    step({
      id: 'current', view: COILS, props: ['coils'],
      tags: [tag('i', [CX, 2.5, CZ + 4], 'I2 ÷ I1 = N1 ÷ N2', 'I2 ÷ I1 = N1 ÷ N2', { kind: 'value' })],
      caption: T('والتيار يتغيّر عكس الجهد: I2 ÷ I1 = N1 ÷ N2، لأن القدرة الداخلة تساوي الخارجة في المحوّل المثالي. لذلك يخفض المحوّل الجهد فيرفع التيار، والعكس.', 'The current changes the other way: I2 ÷ I1 = N1 ÷ N2, because the power in equals the power out in an ideal transformer. So a transformer that lowers the voltage raises the current, and the other way round.'),
      teaches: [], uses: ['ratio', 'power-basic'],
    }),
    step({
      id: 'down', view: { at: [60, 3, 60], yaw: 20, pitch: 26, dist: 90 }, focus: ['dtx'], labels: ['dtx', 'v138', 'v400'], flows: ['mv', 'lv'],
      caption: T('ونخفضه لأن الجهد العالي يحتاج عزلًا أسمك ومسافات أكبر بين الموصلات وعن الناس، فلا يصلح داخل الأحياء والبيوت. لذلك يُخفض على مراحل: 132 kV ثم 13.8 kV في الأحياء ثم 400/230 V في البيوت.', 'We lower it because high voltage needs thicker insulation and larger distances between conductors and from people, so it does not suit districts and homes. So it is stepped down in stages: 132 kV, then 13.8 kV in the districts, then 400/230 V in the homes.'),
      teaches: [], uses: ['step-down', 'mv', 'lv'],
    }),
    step({
      id: 'whole', view: VIEW_ALL, labels: ['v380', 'v132', 'v138', 'v400'], flows: [...ALL],
      caption: T('الخلاصة: نرفع الجهد لنقسم التيار، فتنقسم الخسائر على مربع النسبة؛ ونخفضه قرب الناس ليناسب الأجهزة ويكفيه عزل أقل.', 'In short: we raise the voltage to divide the current, so the losses divide by the square of the ratio; and we lower it near people to suit appliances with less insulation.'),
      teaches: [], uses: ['i2r', 'ratio', 'hv-why'],
    }),
    step({
      id: 'check1', view: BENCH, props: ['bench'], flows: ['bench138', 'bench132'],
      caption: T('سؤال: إذا ضاعفنا الجهد لنقل القدرة نفسها، كم تصبح الخسائر؟', 'Question: if we double the voltage to carry the same power, what do the losses become?'),
      teaches: [], uses: ['i2r'],
      ask: {
        kind: 'choose', choices: [
          { id: 'half', at: [EX - 18, 12, EZ], ok: false, label: T('نصفها', 'Half'), why: T('ليس هذا: التيار ينقسم على 2، والخسائر على مربعه 2² = 4.', 'Not this one: the current halves, and the losses divide by its square, 2² = 4.') },
          { id: 'quarter', at: [EX, 12, EZ], ok: true, label: T('ربعها', 'A quarter'), why: T('صحيح: التيار ينقسم على 2، فالخسائر I² × R تنقسم على 4.', 'Right: the current halves, so the losses I² × R divide by 4.') },
          { id: 'double', at: [EX + 18, 12, EZ], ok: false, label: T('ضعفها', 'Double'), why: T('ليس هذا: الجهد الأعلى يقلّل التيار، فتقلّ الخسائر.', 'Not this one: a higher voltage lowers the current, so the losses fall.') },
        ],
      },
    }),
    step({
      id: 'check2', view: COILS, props: ['coils'],
      caption: T('سؤال: محوّل مثالي ملفه الابتدائي 1000 لفّة والثانوي 100 لفّة، وجهد الابتدائي 13.8 kV. كم جهد الثانوي؟', 'Question: an ideal transformer has 1000 turns on the primary and 100 on the secondary, with 13.8 kV on the primary. What is the secondary voltage?'),
      teaches: [], uses: ['ratio'],
      ask: {
        kind: 'choose', choices: [
          { id: 'v1', at: [CX - 9, 16, CZ + 2], ok: true, label: T('1.38 kV', '1.38 kV'), why: T('صحيح: V2 = V1 × N2 ÷ N1 = 13.8 × 100 ÷ 1000 = 1.38 kV.', 'Right: V2 = V1 × N2 ÷ N1 = 13.8 × 100 ÷ 1000 = 1.38 kV.') },
          { id: 'v2', at: [CX, 2, CZ + 4], ok: false, label: T('13.8 kV', '13.8 kV'), why: T('ليس هذا: الجهد يتغيّر بنسبة اللفّات، 1000 ÷ 100 = 10.', 'Not this one: the voltage changes by the turns ratio, 1000 ÷ 100 = 10.') },
          { id: 'v3', at: [CX + 9, 16, CZ + 2], ok: false, label: T('138 kV', '138 kV'), why: T('ليس هذا: الثانوي فيه لفّات أقل، فجهده أقل.', 'Not this one: the secondary has fewer turns, so its voltage is lower.') },
        ],
      },
    }),
  ],
};
