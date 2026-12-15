import { PARTS, VIEW_ALL, type V3 } from './layout';
import type { Lesson, Step, Text } from './lesson';

/**
 * Unit 0 «رحلة الكهرباء» (D-106): one continuous 3D flight that follows the electricity from the power plant to the
 * lights of a street, then pulls back to the whole picture. Each step names one thing and why it is there; two light
 * checks at the end only (retrieval after teaching). Facts are public and generic, with their source ids:
 * 60 Hz and the transmission voltages from the Saudi Grid Code (KSA-03), 380/132 kV bulk supply (KSA-32),
 * 132/13.8 kV substations (KSA-31), 13.8 kV rings and package substations (KSA-02), 400/230 V (KSA-01).
 */
const T = (ar: string, en: string): Text => ({ ar, en });
const up = (p: V3, dy: number): V3 => [p[0], p[1] + dy, p[2]];

const NAMES = ['plant', 'line380', 'bulk', 'sub', 'homes'] as const;
const step = (s: Partial<Step> & Pick<Step, 'id' | 'view' | 'caption' | 'teaches' | 'uses'>): Step => ({ focus: [], labels: [], flows: [], lights: 0, city: 0, ...s });
const ALL_FLOWS = ['gen', 'hv380', 'hv132', 'mv', 'lv'] as const;

export const U0: Lesson = {
  id: 'u0',
  unit: 0,
  title: T('رحلة الكهرباء', 'The journey of electricity'),
  sub: T('من محطة التوليد إلى بيتك، خطوةً خطوة.', 'From the power plant to your home, step by step.'),
  notes: [
    { kind: 'assume', text: T('المسافات والأحجام في المشهد ليست بمقياس واحد: الخطوط الحقيقية مئات الكيلومترات، ووحدات التوزيع مرسومة بضعف حجمها لتُرى على الهاتف.', 'Distances and sizes in the scene are not to one scale: real lines run for hundreds of kilometres, and the distribution units are drawn twice their size so they show on a phone.') },
    { kind: 'assume', text: T('في هذه الرحلة: القدرة = الجهد × التيار، وهي أبسط حالة. الوحدة 1 تضيف معامل القدرة و√3 للأنظمة ثلاثية الأطوار.', 'In this journey, power = voltage × current, the simplest case. Unit 1 adds the power factor and the √3 of three-phase systems.') },
    { kind: 'note', text: T('النقاط المتحركة تمثّل التيار: عددها على كل جزء يكبر مع تياره. هي رسم توضيحي، لا عدد حقيقي.', 'The moving dots stand for current: their number on each part grows with its current. They are a drawing, not a real count.') },
    { kind: 'note', text: T('الرقمان في 400/230 V يُشرحان في الوحدة 1 (الأنظمة ثلاثية الأطوار).', 'The two numbers in 400/230 V are explained in Unit 1 (three-phase systems).') },
  ],
  steps: [
    step({
      id: 'all', view: VIEW_ALL, labels: [...NAMES],
      caption: T('هذه رحلة الكهرباء إلى البيوت في ثلاث مراحل: التوليد، ثم النقل بجهد عالٍ، ثم التوزيع داخل الأحياء. سنتبعها جزءًا جزءًا، ثم نعود إلى الصورة كاملة.', 'This is the journey of electricity to the homes in three stages: generation, then transmission at high voltage, then distribution inside the districts. We will follow it one part at a time, then come back to the whole picture.'),
      teaches: ['grid'], uses: [],
    }),
    step({
      id: 'plant', view: { at: [-775, 14, 0], yaw: -28, pitch: 16, dist: 190 }, focus: ['plant'], labels: ['plant'], flows: ['gen'],
      caption: T('محطة التوليد: هذه محطة حرارية، فيها مولّدات تحوّل الطاقة المخزونة في الوقود إلى كهرباء.', 'The power plant: this is a thermal plant, whose generators turn the energy stored in fuel into electricity.'),
      teaches: ['generation'], uses: ['grid'],
    }),
    step({
      id: 'vi', view: { at: [-757, 7, 0], yaw: 24, pitch: 14, dist: 75 }, focus: ['plant'], labels: ['vgen'], flows: ['gen'],
      caption: T('تخرج الكهرباء بجهد وتيار. الجهد هو الدفع الكهربائي ويُقاس بالفولت (V)، والتيار هو سريان الكهرباء ويُقاس بالأمبير (A)، وتمثّله النقاط المتحركة.', 'Electricity leaves with a voltage and a current. Voltage is the electrical push, measured in volts (V); current is the flow, measured in amperes (A), and the moving dots show it.'),
      teaches: ['voltage', 'current'], uses: ['generation'],
    }),
    step({
      id: 'power', view: { at: [-765, 12, 0], yaw: -6, pitch: 24, dist: 230 }, focus: ['plant'], labels: ['plant'], flows: ['gen'],
      caption: T('القدرة هي الطاقة التي تحملها الكهرباء في كل ثانية، وتُقاس بالواط (W). في أبسط حالة تساوي الجهد × التيار.', 'Power is the energy electricity carries each second, measured in watts (W). In the simplest case it equals voltage × current.'),
      teaches: ['power-basic'], uses: ['voltage', 'current'],
    }),
    step({
      id: 'gsu', view: { at: [-737, 7, 0], yaw: 36, pitch: 14, dist: 58 }, focus: ['gsu'], labels: ['gsu', 'v380'], flows: ['gen', 'hv380'],
      caption: T('المحوّل جهاز يغيّر الجهد إلى أعلى أو إلى أدنى. محوّل الرفع هنا يرفعه إلى جهد النقل 380 kV، والكيلوفولت kV يساوي 1000 V.', 'A transformer is a machine that changes voltage up or down. This step-up transformer raises it to the transmission voltage, 380 kV; one kilovolt (kV) is 1000 V.'),
      teaches: ['transformer', 'step-up'], uses: ['voltage'], src: 'KSA-03',
    }),
    step({
      id: 'fewer', view: { at: [-650, 24, 0], yaw: -72, pitch: 10, dist: 125 }, focus: ['line380'], labels: ['v380'], flows: ['gen', 'hv380'],
      caption: T('القدرة نفسها بجهد أعلى تحتاج تيارًا أقل، لأن القدرة = الجهد × التيار. لذلك النقاط على الخطوط أقل من النقاط عند المولّد.', 'The same power at a higher voltage needs less current, because power = voltage × current. That is why there are fewer dots on the lines than at the generator.'),
      teaches: ['hv-current'], uses: ['power-basic', 'step-up'],
    }),
    step({
      id: 'losses', view: { at: [-595, 30, 0], yaw: 22, pitch: 6, dist: 70 }, focus: ['line380'], labels: ['v380'], flows: ['gen', 'hv380'],
      caption: T('التيار يسخّن الأسلاك، وهذه الحرارة طاقة ضائعة تُسمّى الخسائر. مضاعفة التيار تجعل الحرارة أربعة أضعاف، لذلك تُنقل الكهرباء بجهد عالٍ وتيار قليل.', 'Current heats the wires, and this heat is lost energy, called losses. Doubling the current makes four times the heat, so electricity travels at high voltage and low current.'),
      teaches: ['losses', 'hv-why'], uses: ['current', 'hv-current'],
    }),
    step({
      id: 'line', view: { at: [-595, 18, 0], yaw: -58, pitch: 18, dist: 330 }, focus: ['line380'], labels: ['line380', 'v380'], flows: ['gen', 'hv380'],
      caption: T('خطوط النقل على الأبراج تحمل الكهرباء من محطات التوليد إلى المدن. جهود النقل القياسية في السعودية بين 110 و380 kV.', 'Transmission lines on towers carry electricity from the power plants to the cities. The standard transmission voltages in Saudi Arabia run from 110 to 380 kV.'),
      teaches: ['transmission'], uses: ['hv-why'], src: 'KSA-03',
    }),
    step({
      id: 'bulk', view: { at: [-400, 6, 14], yaw: 28, pitch: 30, dist: 160 }, focus: ['bulk'], labels: ['bulk', 'v380', 'v132'], flows: ['gen', 'hv380', 'hv132'],
      caption: T('قرب المدينة تخفض محطة إمداد رئيسية الجهد من 380 kV إلى 132 kV، وهو جهد الخطوط التي تدخل المدينة.', 'Near the city, a bulk supply substation steps the voltage down from 380 kV to 132 kV, the voltage of the lines that enter the city.'),
      teaches: ['step-down', 'bulk'], uses: ['transformer', 'transmission'], src: 'KSA-32', snippet: true,
    }),
    step({
      id: 'sub', view: { at: [-180, 6, 14], yaw: -26, pitch: 30, dist: 160 }, focus: ['sub'], labels: ['sub', 'v132', 'v138'], flows: ['gen', 'hv380', 'hv132', 'mv'],
      caption: T('محطة التحويل تخفض 132 kV إلى 13.8 kV، وهو الجهد المتوسط الذي يوزّع الكهرباء داخل الأحياء في هذه الرحلة.', 'The grid substation steps 132 kV down to 13.8 kV, the medium voltage that distributes electricity inside the districts on this journey.'),
      teaches: ['substation', 'mv'], uses: ['step-down'], src: 'KSA-31', snippet: true,
    }),
    step({
      id: 'ring', view: { at: [10, 0, -5], yaw: -22, pitch: 50, dist: 400 }, focus: ['ring'], labels: ['ring', 'v138'], flows: ['gen', 'hv380', 'hv132', 'mv'],
      caption: T('من المحطة تخرج المغذّيات: كابلات 13.8 kV تحت الأرض. تمر في حلقة على عدة نقاط توزيع، فيمكن أن تصل الكهرباء إلى كل نقطة من جهتين.', 'Feeders leave the substation: 13.8 kV cables under the ground. They run in a ring past several distribution points, so electricity can reach each point from two sides.'),
      teaches: ['cable', 'feeder', 'ring'], uses: ['mv', 'substation'], src: 'KSA-02',
    }),
    step({
      id: 'rmu', view: { at: [62.9, 3, 46], yaw: 26, pitch: 26, dist: 22 }, focus: ['rmu'], labels: ['rmu'], flows: ['gen', 'hv380', 'hv132', 'mv'],
      caption: T('المفتاح جهاز يصل الدائرة الكهربائية أو يفصلها. وحدة الحلقة الرئيسية (RMU) عند كل نقطة فيها مفتاحان للحلقة ومخرج ثالث يغذّي محوّل التوزيع بجانبها.', 'A switch is a device that connects or disconnects an electric circuit. The ring main unit (RMU) at each point has two switches for the ring and a third way out that feeds the distribution transformer beside it.'),
      teaches: ['switch', 'rmu'], uses: ['ring'], src: 'KSA-02',
    }),
    step({
      id: 'dtx', view: { at: [57.7, 3, 46], yaw: -24, pitch: 26, dist: 24 }, focus: ['dtx'], labels: ['dtx', 'v138', 'v400'], flows: ['gen', 'hv380', 'hv132', 'mv'],
      caption: T('محوّل التوزيع بجانبها يخفض 13.8 kV إلى 400/230 V، وهو الجهد المنخفض الذي تستعمله البيوت.', 'The distribution transformer beside it steps 13.8 kV down to 400/230 V, the low voltage that homes use.'),
      teaches: ['dist-tx', 'lv'], uses: ['step-down', 'rmu'], src: 'KSA-02, KSA-01',
    }),
    step({
      id: 'lv', view: { at: [80, 2, 76], yaw: 162, pitch: 30, dist: 135 }, focus: ['lv'], labels: ['lv', 'v400'], flows: [...ALL_FLOWS], lights: 1,
      caption: T('كابل الجهد المنخفض يحمل الكهرباء من المحوّل إلى البيوت، فتضيء. التيار هنا أكبر منه في كابل 13.8 kV الذي يغذّي المحوّل، لأن الجهد منخفض، فالنقاط أكثر.', 'The low-voltage cable carries electricity from the transformer to the homes, and their lights come on. The current here is larger than in the 13.8 kV cable that feeds the transformer, because the voltage is low, so there are more dots.'),
      teaches: ['lv-cable'], uses: ['lv', 'hv-current'],
    }),
    step({
      id: 'whole', view: VIEW_ALL, labels: [...NAMES, 'v380', 'v132', 'v138'], flows: [...ALL_FLOWS], lights: 1, city: 1,
      caption: T('هذه الرحلة كاملة: يُرفع الجهد لتنتقل الكهرباء بتيار قليل، ثم يُخفض ثلاث مرات حتى يصل إلى البيوت.', 'That is the whole journey: the voltage is raised so electricity travels at low current, then stepped down three times until it reaches the homes.'),
      teaches: [], uses: ['step-up', 'step-down', 'hv-why', 'dist-tx'],
    }),
    step({
      id: 'check1', view: VIEW_ALL, flows: [...ALL_FLOWS], lights: 1, city: 1,
      caption: T('سؤال: أين يُرفع الجهد قبل أن تُنقل الكهرباء؟ اضغط على الجزء الصحيح في المشهد.', 'Question: where is the voltage raised before electricity is carried away? Tap the right part in the scene.'),
      teaches: [], uses: ['step-up', 'substation', 'dist-tx'],
      ask: {
        kind: 'tap', choices: [
          { id: 'gsu', at: up(PARTS.gsu.at, 40), ok: true, label: T('محوّل الرفع', 'Step-up transformer'), why: T('صحيح: محوّل الرفع عند محطة التوليد يرفع الجهد إلى 380 kV ليقلّ التيار على الخطوط.', 'Right: the step-up transformer at the plant raises the voltage to 380 kV so the current on the lines is low.') },
          { id: 'sub', at: up(PARTS.sub.at, 40), ok: false, label: T('محطة التحويل', 'Grid substation'), why: T('ليس هنا: محطة التحويل تخفض الجهد من 132 kV إلى 13.8 kV.', 'Not here: the grid substation steps the voltage down, from 132 kV to 13.8 kV.') },
          { id: 'dtx', at: up(PARTS.dtx.at, 40), dy: -64, ok: false, label: T('محوّل التوزيع', 'Distribution transformer'), why: T('ليس هنا: محوّل التوزيع يخفض الجهد من 13.8 kV إلى 400/230 V.', 'Not here: the distribution transformer steps the voltage down, from 13.8 kV to 400/230 V.') },
        ],
      },
    }),
    step({
      id: 'check2', view: { at: [80, 2, 76], yaw: 162, pitch: 30, dist: 150 }, flows: [...ALL_FLOWS], lights: 1, city: 1,
      caption: T('سؤال: ما الجهد الذي يصل إلى البيوت؟ اختر من القيم في المشهد.', 'Question: which voltage reaches the homes? Choose from the values in the scene.'),
      teaches: [], uses: ['lv', 'mv', 'transmission'],
      ask: {
        kind: 'choose', choices: [
          { id: 'v132', at: [130, 24, 85], ok: false, label: T('132 kV', '132 kV'), why: T('ليس هذا: 132 kV جهد الخطوط التي تدخل المدينة.', 'Not this one: 132 kV is the voltage of the lines that enter the city.') },
          { id: 'v138', at: [80, 24, 85], ok: false, label: T('13.8 kV', '13.8 kV'), why: T('ليس هذا: 13.8 kV جهد كابلات الحلقة، ويخفضه محوّل التوزيع قبل البيوت.', 'Not this one: 13.8 kV is the voltage of the ring cables; the distribution transformer steps it down before the homes.') },
          { id: 'v400', at: [30, 24, 85], ok: true, label: T('400/230 V', '400/230 V'), why: T('صحيح: يصل الجهد المنخفض 400/230 V إلى البيوت بعد محوّل التوزيع.', 'Right: the low voltage, 400/230 V, reaches the homes after the distribution transformer.') },
        ],
      },
    }),
  ],
};
