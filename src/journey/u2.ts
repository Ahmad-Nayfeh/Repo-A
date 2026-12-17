import { BOARD_SET, CABLE_AT, CABLE_Y, PROP_AT, SET_AT, onCable, onModel, type V3, type View } from './layout';
import type { Lesson, Step, Tag, Text } from './lesson';
import { RMU_EX_OFF } from '../three/rmu/explode';
import { TX_EX_OFF } from '../three/tx/model';
import { CABLE, CORE, X0 as CX0, layerEnd, type LayerId } from '../three/cable/model';

/**
 * Unit 2 «الأجزاء عن قرب» (D-108): four 3D lessons in the world of Units 0 and 1, in the concept map's order, each
 * followed by its exhibit or lab as practice:
 *   u2-1 «محطة التوزيع المدمجة»            the package substation, a walk round it: the 13.8 kV side, the transformer,
 *                                            the LV board (busbars, outgoing ways) and the earthing
 *   u2-2 «وحدة الحلقة الرئيسية من الداخل»   the RMU opened: load-break switch, circuit breaker, fuse, earthing switch, the
 *                                            three-position switch, the mechanical interlock, VPIS, SF6
 *   u2-3 «محوّل التوزيع من الداخل»          core, windings and oil, the tap changer, Dyn11 and its 30°, uk, the losses
 *   u2-4 «كابل الجهد المتوسط»               the layers of the cable, the screen and its earthing
 * The close-up models stand on a pad south of the focus street (src/journey/closeup.ts): the gallery's own RMU, the
 * transformer from the gallery's facts and the cable from the gallery's model, drawn larger than life (said in the notes).
 * Facts with a source id: the package unit and its sizes (KSA-02, SEC DPS 2004 §3.7.1), the unit substation's LV board
 * (R16-32, SEC 56-SDMS-07C 2020: main breaker, 300 A ways, screened louvres), the RMU (KSA-08, SEC 32-SDMS-01 Rev.03:
 * two ring switches and a tee-off breaker, 400 A, interlocks §5.5), VPIS is no proof of dead (OP-08), the transformer
 * (T12-01, SEC 51-SDMS-04: taps, Dyn11, uk, losses), the cable (AS2-13, the Saudi Cable MV catalogue), the earth rods
 * (EA-E08, SEC SDCS-03 Part I §1.5). Every number in an example is a value of the lesson and says so.
 */
const T = (ar: string, en: string): Text => ({ ar, en });
const step = (s: Partial<Step> & Pick<Step, 'id' | 'view' | 'caption' | 'teaches' | 'uses'>): Step => ({ focus: [], labels: [], flows: [], lights: 1, city: 1, ...s });
const tag = (id: string, at: V3, ar: string, en: string, o: Partial<Tag> = {}): Tag => ({ id, at, text: T(ar, en), ...o });
const SAFE = T('هذا شرح عام للتعلّم: لا يحلّ محلّ قواعد السلامة في جهة العمل ولا برامج التبديل المعتمدة ولا الأشخاص المخوَّلين، ولا يُعمل أبدًا على معدّات حيّة.', 'This is a general explanation for learning: it does not replace the employer\'s safety rules, approved switching schedules or authorised persons, and no one ever works on live equipment.');
const BIG = T('النماذج المفتوحة نماذج عامة للتعلّم، لا تصميم أي مصنّع، مرسومة أكبر من الحقيقة لتُرى على الهاتف: وحدة الحلقة والمحوّل ست مرات، والكابل أربعين مرة. الكشك في الشارع مرسوم مرتين حجمه.', 'The open models are generic teaching models, no maker\'s design, drawn larger than life so they show on a phone: the RMU and the transformer six times, the cable forty times. The kiosk in the street is drawn twice its size.');
const SETF = ['set138', 'set400'] as const;

// ---------------------------------------------------------------- places of Unit 2
const [SX, , SZ] = SET_AT;
/** the generic RMU of the gallery (src/three/rmu/parts.ts): units r1, t, r2 across x; front at z = 0.4 (checked by a test) */
export const RMU_FX = { r1: -0.4, t: 0, r2: 0.4 } as const;
const R = (x: number, y: number, z: number) => onModel('rmu', [x, y, z]);
const X = (x: number, y: number, z: number) => onModel('tx', [x, y, z]);
/** a point of the transformer's model with its group pulled apart (src/three/tx/model.ts TX_EX_OFF) */
const XE = (g: keyof typeof TX_EX_OFF, x: number, y: number, z: number) => X(x, y + TX_EX_OFF[g], z);
const [RX, , RZ] = PROP_AT.rmu, [TXX] = PROP_AT.tx, LVX = SX + 11.5;
const KIOSK: View = { at: [60, 3, 46], yaw: 22, pitch: 20, dist: 34 };
const SETV: View = { at: [SX, 4.4, SZ], yaw: 6, pitch: 16, dist: 34 };
const RMUV: View = { at: [RX, 4.6, RZ + 1], yaw: 12, pitch: 12, dist: 21 };
const RMUIN: View = { at: [RX + 1, 5.6, RZ - 0.5], yaw: 18, pitch: 16, dist: 16 };
const TXV: View = { at: [TXX, 5.6, SZ], yaw: -12, pitch: 14, dist: 23 };
const TXIN: View = { at: [TXX, 4.6, SZ], yaw: -8, pitch: 10, dist: 17 };
const LVBV: View = { at: [LVX - 0.5, 5, SZ], yaw: -14, pitch: 10, dist: 17 };
const BOARDV: View = { at: [BOARD_SET[0], 9.6, BOARD_SET[2]], yaw: 0, pitch: 4, dist: 30 };
const BOARD = { mode: 'dyn11' as const, at: BOARD_SET, yaw: 0 };
/** a point on the wave board's screen (u across, v up, both 0 to 1), just in front of it */
const onBoard = (u: number, v: number): V3 => [BOARD_SET[0] - 12 + 24 * u, 2.85 + 13.5 * v, BOARD_SET[2] + 1];
// the cable, its layers pulled apart (k = 1): a label above the top core, half way along a layer's bare step
const top = CABLE.rc;
/** x (mm) half way along the bare step of layer `id`, after the layer `prev` that ends before it (the cut face for none) */
const along = (id: LayerId, prev: LayerId | null) => ((prev ? layerEnd(prev, 1) : CX0) + layerEnd(id, 1)) / 2;
const C = (x: number, y: number, z = 0) => onCable([x, y, z]);
const CABV: View = { at: [4, CABLE_Y + 0.4, CABLE_AT[2]], yaw: 8, pitch: 16, dist: 26 };
const CABEND: View = { at: [13, CABLE_Y + 0.8, CABLE_AT[2]], yaw: 22, pitch: 16, dist: 15 };
const CABMID: View = { at: [5, CABLE_Y + 0.8, CABLE_AT[2]], yaw: 14, pitch: 16, dist: 17 };
const CABSTART: View = { at: [-5, CABLE_Y + 0.4, CABLE_AT[2]], yaw: -10, pitch: 18, dist: 18 };

// ---------------------------------------------------------------- u2-1
export const U2_1: Lesson = {
  id: 'u2-1',
  unit: 2,
  title: T('محطة التوزيع المدمجة', 'The package substation'),
  sub: T('جولة حولها: جانب 13.8 kV، والمحوّل، ولوحة الجهد المنخفض، والتأريض.', 'A walk round it: the 13.8 kV side, the transformer, the low-voltage board and the earthing.'),
  done: T('رأيت المحطة المدمجة كلها: وحدة حلقة، ومحوّل، ولوحة جهد منخفض، وكل معدن فيها مؤرَّض. الدرس التالي: وحدة الحلقة الرئيسية من الداخل.', 'You have seen the whole package substation: a ring main unit, a transformer, a low-voltage board, and every metal part earthed. Next: the ring main unit from the inside.'),
  notes: [
    { kind: 'assume', text: BIG },
    { kind: 'assume', text: T('النموذج المفتوح مرسوم بلا ألواح أمامية ولا سقف ليُرى داخله، ووحدة الحلقة فيه بجانب المحوّل كما في الوحدة المدمجة لمعيار 2004.', 'The open model is drawn without front panels or roof so its inside shows, with the RMU beside the transformer as in the 2004 standard\'s package unit.') },
    { kind: 'note', text: T('مواصفة SEC الحالية للمحطة الموحّدة (56-SDMS-07C، 2020) تجعلها المحوّل ولوحة الجهد المنخفض، وتركّب SEC وحدة الحلقة بجانبها على قاعدة مستقلة؛ ومعيار التخطيط 2004 يصف الأجزاء الثلاثة في وحدة واحدة. الترتيبان يغذّيان الحي بالطريقة نفسها.', 'SEC\'s current unit-substation specification (56-SDMS-07C, 2020) makes it the transformer and the LV board, and SEC installs the RMU beside it on its own foundation; the 2004 planning standard describes the three parts in one unit. Both arrangements feed the district the same way.') },
    { kind: 'note', text: T('القانون I = S ÷ (√3 × V) من مختبر الأطوار، وألوان موصلات التأريض في الرسم للرسم فقط.', 'The law I = S ÷ (√3 × V) is from the three-phase lab; the colours of the earth conductors are those of this drawing only.') },
    { kind: 'note', text: SAFE },
  ],
  steps: [
    step({
      id: 'kiosk', view: KIOSK, focus: ['rmu'], labels: ['rmu', 'v138', 'v400'], flows: ['mv', 'lv'],
      caption: T('في الرحلة مرّت الحلقة بهذا الكشك قرب الشارع. في هذه الوحدة نفتح أجزاءه واحدًا واحدًا، ونبدأ بجولة حوله.', 'On the journey the ring passed this kiosk by the street. In this unit we open its parts one by one, starting with a walk round it.'),
      teaches: [], uses: ['rmu', 'dist-tx', 'ring', 'lv-cable'],
    }),
    step({
      id: 'what', view: { ...KIOSK, yaw: 8, dist: 30 }, focus: ['rmu'], flows: ['mv', 'lv'],
      tags: [tag('kva', [60, 10.4, 46], '500 / 1000 / 1500 kVA', '500 / 1000 / 1500 kVA', { kind: 'value', keep: true }), tag('k-rmu', [64.5, 5.2, 47], 'RMU', 'RMU', { keep: true }), tag('k-tx', [55, 5.6, 47], 'المحوّل ولوحة المنخفض', 'Transformer and LV board', { keep: true })],
      caption: T('محطة التوزيع المدمجة وحدة حلقة رئيسية (RMU) ومحوّل توزيع ولوحة جهد منخفض في وحدة واحدة على الرصيف. يعطي معيار تخطيط التوزيع في SEC قدراتها: 500 و1000 و1500 kVA.', 'A package substation is a ring main unit (RMU), a distribution transformer and a low-voltage board in one unit on the pavement. SEC\'s distribution planning standard gives its sizes: 500, 1000 and 1500 kVA.'),
      teaches: ['package'], uses: ['rmu', 'dist-tx', 'lv'], src: 'KSA-02 (SEC Distribution Planning Standard 2004, §3.7.1(a))',
    }),
    step({
      id: 'kva', view: { ...KIOSK, yaw: -6, dist: 30 }, flows: ['lv'],
      tags: [tag('s', [56, 8.4, 46], 'S = 500 kVA', 'S = 500 kVA', { kind: 'value' }), tag('v', [64, 8.4, 46], 'V = 400 V', 'V = 400 V', { volt: 'v400' }), tag('i', [60, 11.2, 46], 'I = 722 A', 'I = 722 A', { kind: 'value', keep: true })],
      caption: T('القدرة المقنّنة S بالكيلوفولت أمبير (kVA) هي القدرة الظاهرية التي يعطيها المحوّل دون أن يسخن فوق حدّه، وتيار كل طور I = S ÷ (√3 × V)، وV جهد الخط (مختبر الأطوار). مثال: S = 500 kVA وV = 400 V، فـ I = 500 000 ÷ (1.732 × 400) = 722 A.', 'The rated power S, in kilovolt-amperes (kVA), is the apparent power the transformer delivers without heating beyond its limit, and each phase carries I = S ÷ (√3 × V), with V the line voltage (the three-phase lab). Example: S = 500 kVA and V = 400 V, so I = 500 000 ÷ (1.732 × 400) = 722 A.'),
      teaches: [], uses: ['package', 'power-3ph', 'line-phase', 'pq'], src: 'T12-01 (SEC 51-SDMS-04: 500 kVA, 400 V); KSA-01 (400 V)',
    }),
    step({
      id: 'open', view: SETV, props: ['set', 'rmu', 'tx'],
      tags: [tag('model', [SX - 2, 0.6, SZ + 7], 'نموذج مفتوح ومكبّر', 'An open, enlarged model', { kind: 'analogy' }), tag('mv', R(0, 1.55, 0), 'جانب 13.8 kV', '13.8 kV side', { volt: 'v138', keep: true }), tag('tx', X(0, 1.75, 0), 'المحوّل', 'Transformer', { keep: true }), tag('lvb', [LVX, 11.0, SZ], 'لوحة الجهد المنخفض', 'Low-voltage board', { keep: true })],
      caption: T('لكن أجزاءه وراء أبواب مقفلة، لذلك نراها هنا في نموذج مفتوح ومكبّر بجانب الشارع. من اليسار: جانب 13.8 kV (وحدة الحلقة الرئيسية)، ثم المحوّل، ثم لوحة الجهد المنخفض.', 'But its parts are behind locked doors, so here they stand in an open, enlarged model beside the street. From the left: the 13.8 kV side (the ring main unit), then the transformer, then the low-voltage board.'),
      teaches: [], uses: ['package', 'rmu', 'dist-tx'],
    }),
    step({
      id: 'mv', view: { at: [RX + 2, 4, RZ + 1], yaw: 16, pitch: 18, dist: 28 }, props: ['set', 'rmu', 'tx'], flows: ['set138'],
      tags: [tag('in', [RX - 2.4, 2.2, RZ + 3.2], 'كابل الحلقة الداخل', 'Ring cable in'), tag('out', [RX + 2.4, 2.2, RZ + 3.2], 'كابل الحلقة الخارج', 'Ring cable out'), tag('tee', [SX - 4.6, 12.4, SZ - 1], 'التفرّع إلى المحوّل', 'Tee-off to the transformer'), tag('v', [RX, 10.4, RZ], '13.8 kV', '13.8 kV', { volt: 'v138' })],
      look: { hi: ['set.mvcable'] },
      caption: T('يدخل كابل الحلقة إلى وحدة الحلقة الرئيسية ويخرج منها إلى الكشك التالي، ويأخذ مخرج ثالث، التفرّع، تيار المحوّل. الدرس التالي يفتحها ويشرح مفاتيحها.', 'The ring cable comes into the ring main unit and goes out to the next kiosk, and a third way, the tee-off, takes the transformer\'s current. The next lesson opens it and explains its switches.'),
      teaches: [], uses: ['ring', 'rmu', 'cable'],
    }),
    step({
      id: 'tx', view: TXV, props: ['set', 'rmu', 'tx'], flows: [...SETF],
      tags: [tag('hv', X(0, 1.72, 0.15), 'عوازل 13.8 kV', '13.8 kV bushings', { volt: 'v138' }), tag('lv', X(0.3, 1.52, -0.06), 'عوازل 400/230 V', '400/230 V bushings', { volt: 'v400' })],
      look: { hi: ['tx.hv', 'tx.lv'] },
      caption: T('يصل كابل التفرّع إلى العوازل (bushings)، وهي منافذ معزولة يمرّ فيها الموصل عبر الغطاء: ثلاثة لجهد 13.8 kV، وأربعة أقصر يخرج منها 400/230 V، ثلاثة أطوار والتعادل. المحوّل يخفض الجهد بنسبة لفّاته، ويفتحه الدرس الثالث من هذه الوحدة.', 'The tee-off cable reaches the bushings, insulated passages that take a conductor through the cover: three for 13.8 kV, and four shorter ones where 400/230 V leaves, three phases and the neutral. The transformer lowers the voltage by its turns ratio; this unit\'s third lesson opens it.'),
      teaches: [], uses: ['dist-tx', 'ratio', 'lv', 'neutral'], src: 'KSA-01 (400/230 V)',
    }),
    step({
      id: 'lvboard', view: LVBV, props: ['set', 'rmu', 'tx'], flows: ['set400'],
      tags: [tag('main', [LVX - 1.6, 10.2, SZ + 0.4], 'القاطع الرئيسي 800 A', 'Main breaker 800 A', { kind: 'value', keep: true }), tag('bars', [LVX + 1.4, 7.6, SZ - 1.2], 'قضبان L1 L2 L3 N', 'Busbars L1 L2 L3 N', { keep: true })],
      look: { hi: ['set.main', 'set.busbars'] },
      caption: T('تتغذّى لوحة الجهد المنخفض من المحوّل عبر قاطع رئيسي، وهو مفتاح يفتح وحده إذا زاد التيار عن حدّه: 800 A لمحوّل 500 kVA في مواصفة SEC. وخلفه قضبان التوزيع، قضيب لكل طور وقضيب للتعادل، تنقل القدرة إلى المخارج.', 'The low-voltage board is fed from the transformer through a main breaker, a switch that opens by itself when the current is above its limit: 800 A for 500 kVA in SEC\'s specification. Behind it the busbars, one bar per phase and one for the neutral, carry the power to the outgoing ways.'),
      teaches: ['lv-board', 'busbar'], uses: ['lv', 'neutral', 'three-phase'], src: 'R16-32 (SEC 56-SDMS-07C 2020, data schedule)',
    }),
    step({
      id: 'ways', view: { ...LVBV, yaw: -24, pitch: 14, dist: 20 }, props: ['set', 'rmu', 'tx'], flows: ['set400'],
      tags: [tag('ways', [LVX, 5.8, SZ + 0.6], '8 مخارج، لكلٍّ قاطع 300 A', '8 ways, each a 300 A breaker', { kind: 'value', keep: true }), tag('st', [LVX, 1.4, SZ - 6], 'إلى الشارع', 'To the street', { volt: 'v400' })],
      look: { hi: ['set.ways', 'set.lvcable'] },
      caption: T('من القضبان تخرج ثمانية مخارج، لكلٍّ منها قاطع 300 A يحمي كابله، وتحت الشارع يذهب كل كابل إلى البيوت (مواصفة SEC 2020 لمحوّل 500 kVA). هذا كابل الجهد المنخفض الذي رأيته في الرحلة.', 'Eight outgoing ways leave the busbars, each with a 300 A breaker that protects its cable, and under the street each cable runs to the homes (SEC\'s 2020 specification, for a 500 kVA unit). This is the low-voltage cable of the journey.'),
      teaches: [], uses: ['lv-board', 'lv-cable'], src: 'R16-32 (SEC 56-SDMS-07C 2020, data schedule); KSA-02 §3.7.1(c)',
    }),
    step({
      id: 'earth', view: { at: [SX + 8, 2, SZ + 3], yaw: 16, pitch: 20, dist: 28 }, props: ['set', 'rmu', 'tx'],
      tags: [tag('bar', [SX - 6, 1.6, SZ + 4.4], 'مجمّع التأريض', 'Earth bar', { keep: true }), tag('rod', [SX + 19.2, 3.0, SZ + 3.6], 'قضبان في الأرض', 'Rods in the ground', { keep: true }), tag('n', [SX + 19.2, 5.4, SZ + 3.6], '4 × 16 mm × 2.4 m', '4 × 16 mm × 2.4 m', { kind: 'value' })],
      look: { hi: ['set.earth'] },
      caption: T('التأريض يصل كل معدن قد يصير حيًّا بمجمّع واحد، وبه تعادل المحوّل وقضبان في الأرض (SEC: أربعة على الأقل، 16 mm × 2.4 m). فإن لمس موصل حيّ المعدن عاد التيار في موصل التأريض إلى التعادل كبيرًا ففتح قاطع، والقضبان تُبقي المعدن قريبًا من جهد الأرض.', 'Earthing joins every metal part that could become live to one earth bar, joined to the transformer\'s neutral and to rods in the ground (SEC: four or more, 16 mm × 2.4 m). If a live wire touches the metal, current returns along the earth conductor to the neutral and opens a breaker; the rods hold the metal near earth potential.'),
      teaches: ['earthing'], uses: ['resistance', 'current', 'neutral'], src: 'EA-E08 (SEC SDCS-03 Part I §1.5); EA-E02 (SDCS-03 Part I §1.4.1: the LV neutral joined to the MV earthing)',
    }),
    step({
      id: 'heat', view: { at: [SX + 14, 5.6, SZ], yaw: -40, pitch: 10, dist: 26 }, props: ['set', 'rmu', 'tx'],
      tags: [tag('in', [SX + 17.4, 2.2, SZ + 2.6], 'هواء بارد يدخل', 'Cool air in', { keep: true }), tag('out', [SX + 17.4, 9.2, SZ + 2.6], 'هواء ساخن يخرج', 'Warm air out', { keep: true })],
      look: { hi: ['set.louvre'] },
      caption: T('لكن المحوّل يُضيع جزءًا من القدرة حرارةً (درس المحوّل يعطي أرقامها)، لذلك في جدران هذا التصميم فتحات تهوية: منخفضة يدخل منها الهواء البارد، وعالية يخرج منها الساخن. وتطلب SEC تغطيتها بشبكة من الفولاذ المجلفن تمنع القوارض والحشرات.', 'But the transformer loses part of the power as heat (the transformer lesson gives its numbers), so the walls of this design have louvres: low ones let cool air in and high ones let warm air out. SEC asks for them to be screened with galvanised steel mesh against vermin.'),
      teaches: [], uses: ['i2r', 'dist-tx'], src: 'R16-32 (SEC 56-SDMS-07C 2020, §4.2.1.3)',
    }),
    step({
      id: 'whole', view: SETV, props: ['set', 'rmu', 'tx'], flows: [...SETF],
      tags: [tag('v1', R(0, 1.55, 0), '13.8 kV', '13.8 kV', { volt: 'v138' }), tag('v2', [LVX, 11.0, SZ], '400/230 V', '400/230 V', { volt: 'v400' })],
      caption: T('الخلاصة: يدخل 13.8 kV من الحلقة إلى وحدة الحلقة الرئيسية، فيخفضه المحوّل إلى 400/230 V، وتوزّعه لوحة الجهد المنخفض على كابلات الشارع؛ وكل معدن فيها مؤرَّض. الدرس التالي: وحدة الحلقة الرئيسية من الداخل.', 'In short: 13.8 kV comes from the ring into the ring main unit, the transformer lowers it to 400/230 V, and the low-voltage board shares it out to the street\'s cables; every metal part is earthed. Next: the ring main unit from the inside.'),
      teaches: [], uses: ['package', 'lv-board', 'earthing'],
    }),
    step({
      id: 'check1', view: SETV, props: ['set', 'rmu', 'tx'],
      caption: T('سؤال: من أيّ جزء تخرج كابلات الجهد المنخفض إلى البيوت؟ اختر في المشهد.', 'Question: which part do the low-voltage cables to the homes leave from? Choose in the scene.'),
      teaches: [], uses: ['lv-board', 'lv-cable'],
      ask: {
        kind: 'tap', choices: [
          { id: 'rmu', at: R(0, 1.5, 0), ok: false, label: T('وحدة الحلقة', 'Ring main unit'), why: T('ليس هذا: وحدة الحلقة على جانب 13.8 kV، تصل الحلقة وتغذّي المحوّل.', 'Not this one: the ring main unit is on the 13.8 kV side; it joins the ring and feeds the transformer.') },
          { id: 'tx', at: X(0, 1.75, 0.2), dy: -40, ok: false, label: T('المحوّل', 'Transformer'), why: T('ليس هذا: المحوّل يخفض الجهد، ثم يغذّي اللوحة.', 'Not this one: the transformer lowers the voltage, then feeds the board.') },
          { id: 'lvb', at: [LVX, 10.4, SZ], ok: true, label: T('لوحة الجهد المنخفض', 'Low-voltage board'), why: T('صحيح: من قضبان اللوحة تخرج المخارج الثمانية، لكلٍّ كابله إلى الشارع.', 'Right: the eight outgoing ways leave the board\'s busbars, each with its cable to the street.') },
        ],
      },
    }),
    step({
      id: 'check2', view: { ...KIOSK, yaw: -6, dist: 30 },
      caption: T('سؤال: محطة مدمجة قدرتها 1000 kVA على 400 V. كم تيار كل طور عند حملها المقنّن؟', 'Question: a package substation of 1000 kVA at 400 V. What current does each phase carry at its rated load?'),
      teaches: [], uses: ['package', 'power-3ph'],
      ask: {
        kind: 'choose', choices: [
          { id: 'i722', at: [53, 9, 46], ok: false, label: T('722 A', '722 A'), why: T('ليس هذا: 722 A تيار محطة 500 kVA؛ ضعف القدرة على الجهد نفسه يعطي ضعف التيار.', 'Not this one: 722 A is the current of a 500 kVA unit; twice the power at the same voltage gives twice the current.') },
          { id: 'i1443', at: [60, 12, 46], ok: true, label: T('1443 A', '1443 A'), why: T('صحيح: I = S ÷ (√3 × V) = 1 000 000 ÷ (1.732 × 400) = 1443 A.', 'Right: I = S ÷ (√3 × V) = 1 000 000 ÷ (1.732 × 400) = 1443 A.') },
          { id: 'i2500', at: [67, 9, 46], ok: false, label: T('2500 A', '2500 A'), why: T('ليس هذا: هنا نُسي √3؛ في النظام ثلاثي الأطوار I = S ÷ (√3 × V).', 'Not this one: √3 was left out here; in a three-phase system I = S ÷ (√3 × V).') },
        ],
      },
    }),
  ],
};

// ---------------------------------------------------------------- u2-2
const P2 = ['set', 'rmu', 'tx'] as const;
export const U2_2: Lesson = {
  id: 'u2-2',
  unit: 2,
  title: T('وحدة الحلقة الرئيسية من الداخل', 'The ring main unit from the inside'),
  sub: T('المفاتيح والقاطع والمصهر والتأريض والأقفال، داخل خزان من غاز SF6.', 'Switches, breaker, fuse, earthing and interlocks, inside a tank of SF6 gas.'),
  done: T('مفتاح الحلقة يفصل الحمل، والقاطع يقطع التيار الأكبر، والمفتاح ثلاثي الأوضاع يمرّ بالفتح قبل التأريض، والأقفال تمنع الخطأ. الدرس التالي: المحوّل من الداخل.', 'A ring switch breaks load, the breaker breaks the larger current, the three-position switch passes through open before earthing, and the interlocks stop a wrong move. Next: the transformer from the inside.'),
  notes: [
    { kind: 'assume', text: T('وحدة الحلقة هنا نموذج المعرض العام بتفرّع بقاطع كما في مواصفة SEC 2022، مرسومة ست مرات حجمها؛ وقطع واجهتها للشرح فقط، فخزان SF6 مُحكم ولا يُفتح في الموقع.', 'The RMU here is the gallery\'s generic model with a circuit-breaker tee-off, as in SEC\'s 2022 specification, drawn six times its size; its front is cut away only to explain, as the SF6 tank is sealed and never opened on site.') },
    { kind: 'assume', text: T('المصهر مرسوم مكبّرًا ومقطوعًا، وحشوته وشكل عنصره مرسومان.', 'The fuse is drawn enlarged and cut open; its filling and the shape of its element are drawn.') },
    { kind: 'note', text: T('مفتاح الحلقة 2 هو المفتاح الذي يتحرّك في المشهد؛ المفاتيح الأخرى تبقى مغلقة.', 'Ring switch 2 is the switch that moves in the scene; the other switches stay closed.') },
    { kind: 'note', text: SAFE },
  ],
  steps: [
    step({
      id: 'front', view: RMUV, props: [...P2], flows: ['set138'],
      tags: [tag('r1', R(RMU_FX.r1, 1.3, 0.42), 'الحلقة 1', 'Ring 1', { keep: true }), tag('t', R(RMU_FX.t, 1.62, 0.42), 'التفرّع', 'Tee-off', { keep: true }), tag('r2', R(RMU_FX.r2, 1.3, 0.42), 'الحلقة 2', 'Ring 2', { keep: true })],
      caption: T('وحدة الحلقة الرئيسية ثلاث وحدات متجاورة: مفتاح للكابل الداخل، ومفتاح للكابل الخارج، وبينهما التفرّع إلى المحوّل (SEC 32-SDMS-01). على واجهة كلٍّ منها رسم دائرتها ومؤشّر وضعها.', 'The ring main unit is three units side by side: a switch for the incoming cable, a switch for the outgoing cable, and between them the tee-off to the transformer (SEC 32-SDMS-01). Each one\'s front shows its circuit and its position.'),
      teaches: [], uses: ['rmu', 'ring'], src: 'KSA-08 (SEC 32-SDMS-01 Rev.03 §4.1.9)',
    }),
    step({
      id: 'cut', view: RMUIN, props: [...P2], look: { rmuCut: 1, hi: ['rmu.busbar'] },
      tags: [tag('bars', R(-0.25, 1.24, -0.12), 'قضبان التوزيع L1 L2 L3', 'Busbars L1 L2 L3', { keep: true })],
      caption: T('لكن الأجزاء الحيّة داخل خزان فولاذي مغلق، لذلك نقطع واجهته هنا. في أعلاه قضبان التوزيع الثلاثة، قضيب لكل طور، تمرّ عليها الحلقة من مفتاح إلى مفتاح ويأخذ منها التفرّع تياره.', 'But the live parts are inside a sealed steel tank, so here we cut its front away. At the top are the three busbars, one per phase: the ring passes along them from switch to switch and the tee-off takes its current from them.'),
      teaches: [], uses: ['busbar', 'three-phase'],
    }),
    step({
      id: 'lbs', view: { ...RMUIN, at: [RX + 2, 5.8, RZ - 0.5], yaw: 26 }, props: [...P2], look: { rmuCut: 1, hi: ['rmu.switch'] },
      tags: [tag('sw', R(RMU_FX.r2 + 0.06, 1.0, 0.02), 'مفتاح فصل الحمل', 'Load-break switch', { keep: true }), tag('a', R(RMU_FX.r2 + 0.06, 0.72, 0.02), '400 A', '400 A', { kind: 'value', keep: true })],
      caption: T('مفتاح كل وحدة حلقة مفتاحُ فصل تحت الحمل: يفصل تيار الحمل العادي ويصله، حتى 400 A في مواصفة SEC. لكنه لا يُصمَّم لقطع تيار أكبر بكثير من الحمل.', 'Each ring unit\'s switch is a load-break switch: it opens and closes the normal load current, up to 400 A in SEC\'s specification. But it is not made to break a current far larger than the load.'),
      teaches: ['lbs'], uses: ['switch', 'current'], src: 'KSA-08 (SEC 32-SDMS-01 Rev.03: 400 A)',
    }),
    step({
      id: 'cb', view: { ...RMUIN, at: [RX, 6.2, RZ - 0.5], yaw: 10 }, props: [...P2], look: { rmuCut: 1, hi: ['rmu.cb'] },
      tags: [tag('cb', R(0, 1.16, -0.02), 'قاطع الدائرة', 'Circuit breaker', { keep: true })],
      caption: T('لذلك في التفرّع قاطع دائرة: مفتاح يُصمَّم لقطع تيار أكبر بكثير من الحمل، كما حين يتعطّل المحوّل، ويفتح وحده حين يرصد جهاز قياس ذلك التيار (الوحدة الثالثة: حين يتعطّل شيء). وفي هذا النموذج تقطع التيارَ ثلاثُ غرف مفرَّغة من الهواء، غرفة لكل طور.', 'So the tee-off has a circuit breaker: a switch made to break currents far larger than the load, as when the transformer fails, and it opens by itself when a measuring device sees that current (Unit 3, when things go wrong). In this model three vacuum chambers, one per phase, break the current.'),
      teaches: ['cb'], uses: ['lbs', 'switch'], src: 'KSA-08 (SEC 32-SDMS-01 Rev.03 §4.1.9)',
    }),
    step({
      id: 'fuse', view: { at: [RX, 2.6, RZ + 9], yaw: 8, pitch: 14, dist: 15 }, props: [...P2, 'fuse'], look: { hi: ['fuse.element'] },
      tags: [tag('el', [RX - 1, 3.2, RZ + 9.4], 'سلك ينصهر', 'A wire that melts', { keep: true }), tag('st', [RX + 3.7, 3.0, RZ + 9], 'إبرة', 'Striker')],
      caption: T('المصهر يؤدّي العمل نفسه بأبسط طريقة: سلك ينصهر فيفتح الدائرة إذا بقي التيار فوق حدّه زمنًا كافيًا، ثم يُستبدل. كان تفرّع الوحدة المدمجة في معيار 2004 مفتاحًا بمصهرات، وتستعمل مواصفة SEC 2022 قاطعًا.', 'A fuse does the same job in the simplest way: a wire that melts and opens the circuit when the current stays above its limit long enough, and is then replaced. The 2004 standard\'s package unit fed its transformer through a fuse-switch; SEC\'s 2022 specification uses a breaker.'),
      teaches: ['fuse'], uses: ['current', 'cb'], src: 'KSA-02 (SEC DPS 2004 §3.7.1); KSA-08 (SEC 32-SDMS-01 Rev.03)',
    }),
    step({
      id: 'earthsw', view: { at: [RX + 2.4, 5.8, RZ - 0.7], yaw: 24, pitch: 10, dist: 9 }, props: [...P2], look: { rmuCut: 1, sw: 'earthed', hi: ['rmu.earthing', 'rmu.sw2'] },
      tags: [tag('ec', R(RMU_FX.r2 + 0.04, 0.8, -0.2), 'نقاط التأريض', 'Earthing contacts', { keep: true })],
      caption: T('قبل العمل على كابل يُؤرَّض: مفتاح التأريض يصل موصلاته الثلاثة بالأرض وببعضها، فإن وصله جهد بالخطأ ذهب التيار إلى الأرض لا إلى العامل. هنا تدور شفرات مفتاح الحلقة 2 إلى نقاط التأريض.', 'Before work on a cable it is earthed: the earthing switch joins its three conductors to earth and to each other, so voltage reaching it by mistake sends current to earth, not through a worker. Here ring switch 2\'s blades turn down to the earthing contacts.'),
      teaches: ['earthing-switch'], uses: ['earthing', 'cable'],
    }),
    step({
      id: 'threepos', view: { at: [RX + 2.4, 6, RZ - 0.7], yaw: 26, pitch: 10, dist: 9.5 }, props: [...P2], look: { rmuCut: 1, sw: 'cycle', hi: ['rmu.sw2'] },
      tags: [tag('c', R(RMU_FX.r2 + 0.14, 1.14, -0.1), 'مغلق', 'Closed', { keep: true }), tag('o', R(RMU_FX.r2 + 0.24, 0.96, -0.22), 'مفتوح', 'Open', { keep: true }), tag('e', R(RMU_FX.r2 + 0.14, 0.76, -0.24), 'مؤرَّض', 'Earthed', { keep: true })],
      caption: T('في هذه الوحدة محور واحد يجمع المفتاحين بثلاثة أوضاع: مغلق (إلى القضبان)، ومفتوح، ومؤرَّض (إلى نقاط التأريض). ولأن الوضع المفتوح بينهما يمرّ المفتاح به دائمًا، فلا ينتقل مباشرة من مغلق إلى مؤرَّض.', 'In this unit one shaft does both, with three positions: closed (to the busbars), open, and earthed (to the earthing contacts). Because open lies between the other two, the switch always passes through it and never goes straight from closed to earthed.'),
      teaches: ['three-pos'], uses: ['earthing-switch', 'lbs'],
    }),
    step({
      id: 'interlock', view: { ...RMUV, at: [RX + 2.2, 3, RZ + 1], yaw: 22, dist: 17 }, props: [...P2], look: { sw: 'earthed', cover: true, hi: ['rmu.cable'] },
      tags: [tag('cv', R(RMU_FX.r2 + 0.02, 0.62, 0.5), 'غطاء حجرة الكابل', 'Cable box cover', { keep: true }), tag('rule', R(RMU_FX.r2, 0.12, 0.5), 'يُفتح بعد التأريض فقط', 'Opens only once earthed', { kind: 'value', keep: true })],
      caption: T('القفل الميكانيكي يجعل الحركة الخطأ مستحيلة: غطاء حجرة الكابل لا يُفتح إلا والمفتاح مؤرَّض (SEC 32-SDMS-01 §5.5)، فمن يعمل على الكابل يعمل والكابل مؤرَّض. لكنه لا يرى الطرف الآخر من الكابل، لذلك يُفصل ذلك الطرف ويُفحص أيضًا (الوحدة الرابعة: تشغيل الشبكة).', 'A mechanical interlock makes a wrong move impossible: the cable box cover opens only with its switch earthed (SEC 32-SDMS-01 §5.5), so whoever works on the cable works on an earthed cable. But it cannot see the cable\'s far end, so that end is opened and tested too (Unit 4, operating the network).'),
      teaches: ['mech-interlock'], uses: ['three-pos', 'earthing-switch'], src: 'KSA-08 (SEC 32-SDMS-01 Rev.03 §5.5 e); OP-45 (IEC 62271-200 §5.11)',
    }),
    step({
      id: 'vpis', view: { ...RMUV, at: [RX + 1.4, 5, RZ + 2], yaw: 10, pitch: 8, dist: 13 }, props: [...P2], look: { vpis: true },
      tags: [tag('l', R(RMU_FX.r2, 0.66, 0.42), 'VPIS: يوجد جهد', 'VPIS: voltage present', { keep: true })],
      caption: T('ثلاثة مصابيح على الواجهة، مصباح لكل طور، تضيء ما دام الكابل مكهربًا: مؤشّر وجود الجهد (VPIS). لكن المصباح المطفأ لا يثبت أن الكابل ميت لأن المصباح قد يتعطّل، لذلك يُفحص الكابل بكاشف جهد جُرّب قبلها على مصدر حيّ.', 'Three lamps on the front, one per phase, light while the cable is live: the voltage presence indicator (VPIS). But a dark lamp does not prove the cable dead, because a lamp can fail, so the cable is tested with a voltage detector first tried on a known live source.'),
      teaches: ['vpis'], uses: ['voltage', 'rmu'], src: 'OP-08 (SSEN operational safety manual §10.5)',
    }),
    step({
      id: 'sf6', view: { ...RMUIN, yaw: 6, dist: 18 }, props: [...P2], look: { rmuCut: 1, hi: ['rmu.tank'] },
      tags: [tag('gas', R(-0.42, 0.95, -0.3), 'غاز SF6', 'SF6 gas', { keep: true }), tag('g', R(0.1, 1.5, -0.1), 'مقياس الضغط', 'Pressure gauge', { keep: true })],
      caption: T('في الخزان غاز SF6 (سادس فلوريد الكبريت): يعزل الأجزاء الحيّة ويطفئ القوس، وهو التيار الذي يستمرّ عبر الغاز بين نقطتي تلامس تنفصلان، فتصغر الوحدة. ويبيّن المقياس ضغطه: الأخضر سليم، وفي الأحمر لا تُشغَّل الوحدة.', 'The tank holds SF6 gas (sulphur hexafluoride): it insulates the live parts and quenches the arc, the current that keeps flowing through the gas as two contacts part, so the unit can be small. The gauge shows its pressure: green is normal; in the red the unit is not operated.'),
      teaches: ['sf6'], uses: ['rmu', 'switch'], src: 'the gallery\'s RMU (src/rmu/strings.ts, SF6 gauge: green normal, red low)',
    }),
    step({
      id: 'parts', view: { at: [RX, 4.4, RZ - 3.2], yaw: 72, pitch: 14, dist: 22 }, props: ['rmu'], look: { rmuEx: 1 },
      tags: [
        tag('shell', R(-0.62, 1.2, -0.4 + RMU_EX_OFF.shell), 'الغلاف', 'Enclosure', { keep: true }), tag('tank', R(0, 1.42, -0.12 + RMU_EX_OFF.tank), 'خزان الغاز', 'Gas tank', { keep: true }),
        tag('bus', R(0.6, 1.24, -0.12 + RMU_EX_OFF.busbar), 'القضبان', 'Busbars', { keep: true }), tag('ear', R(0.6, 0.72, -0.23 + RMU_EX_OFF.earthing), 'نقاط التأريض', 'Earthing contacts', { keep: true }),
      ],
      caption: T('نباعد أجزاء وحدة الحلقة على عمقها، من الخلف إلى الأمام كما تقع فيها. في الخلف: الغلاف، ثم خزان الغاز، ثم القضبان، ثم نقاط التأريض.', 'We pull the RMU\'s parts apart along its depth, back to front as they sit in it. At the back: the enclosure, then the gas tank, then the busbars, then the earthing contacts.'),
      teaches: [], uses: ['busbar', 'sf6', 'earthing-switch'],
    }),
    step({
      id: 'parts2', view: { at: [RX, 4.4, RZ + 4.6], yaw: 72, pitch: 16, dist: 27 }, props: ['rmu'], look: { rmuEx: 1 },
      tags: [
        tag('sw', R(0.6, 1.04, -0.12 + RMU_EX_OFF.switch), 'المفتاح ثلاثي الأوضاع', 'Three-position switch', { keep: true }), tag('cb', R(0, 1.5, -0.12 + RMU_EX_OFF.fuse), 'القاطع', 'Breaker', { keep: true }),
        tag('cab', R(0, 0.2, 0.25 + RMU_EX_OFF.cable), 'حجرة الكابلات', 'Cable compartment', { keep: true }), tag('fr', R(0, 1.36, 0.4 + RMU_EX_OFF.front), 'لوحة التشغيل', 'Operating panel', { keep: true }),
      ],
      caption: T('وفي الأمام: المفتاح ثلاثي الأوضاع، ثم القاطع، ثم حجرة الكابلات، ثم لوحة التشغيل وآليتها؛ هذه أجزاء وحدة الحلقة كلها. الدرس التالي: المحوّل من الداخل.', 'And at the front: the three-position switch, then the breaker, then the cable compartment, then the operating panel with its mechanism; these are all the RMU\'s parts. Next: the transformer from the inside.'),
      teaches: ['rmu-parts'], uses: ['busbar', 'sf6', 'three-pos', 'cb', 'fuse'],
    }),
    step({
      id: 'check1', view: RMUIN, props: [...P2], look: { rmuCut: 1 },
      caption: T('سؤال: أيّ وحدة تستطيع قطع تيار أكبر بكثير من الحمل؟ اختر في المشهد.', 'Question: which unit can break a current far larger than the load? Choose in the scene.'),
      teaches: [], uses: ['lbs', 'cb'],
      ask: {
        kind: 'tap', choices: [
          { id: 'r1', at: R(RMU_FX.r1, 1.45, 0.1), ok: false, label: T('الحلقة 1', 'Ring 1'), why: T('ليس هذا: مفتاح الحلقة مفتاح فصل تحت الحمل، يفصل تيار الحمل فقط.', 'Not this one: a ring switch is a load-break switch; it breaks only the load current.') },
          { id: 't', at: R(RMU_FX.t, 1.3, 0.1), dy: 40, ok: true, label: T('التفرّع', 'Tee-off'), why: T('صحيح: في التفرّع قاطع دائرة يُصمَّم لقطع تيار أكبر بكثير من الحمل.', 'Right: the tee-off has a circuit breaker, made to break currents far larger than the load.') },
          { id: 'r2', at: R(RMU_FX.r2, 1.45, 0.1), ok: false, label: T('الحلقة 2', 'Ring 2'), why: T('ليس هذا: مفتاح الحلقة مفتاح فصل تحت الحمل، يفصل تيار الحمل فقط.', 'Not this one: a ring switch is a load-break switch; it breaks only the load current.') },
        ],
      },
    }),
    step({
      id: 'check2', view: { at: [RX + 2, 5.8, RZ - 0.5], yaw: 26, pitch: 14, dist: 14 }, props: [...P2], look: { rmuCut: 1 },
      caption: T('سؤال: مفتاح الحلقة 2 مغلق، ونريد تأريض كابله. ماذا يحدث أولًا؟', 'Question: ring switch 2 is closed and its cable is to be earthed. What happens first?'),
      teaches: [], uses: ['three-pos', 'mech-interlock'],
      ask: {
        kind: 'choose', choices: [
          { id: 'cover', at: R(RMU_FX.r2 - 0.3, 1.3, 0.1), ok: false, label: T('يُفتح غطاء الكابل', 'The cable cover opens'), why: T('ليس هذا: القفل لا يسمح بفتح الغطاء إلا بعد التأريض.', 'Not this one: the interlock lets the cover open only after earthing.') },
          { id: 'open', at: R(RMU_FX.r2, 1.0, 0.1), ok: true, label: T('يُفتح المفتاح', 'The switch opens'), why: T('صحيح: المفتاح ثلاثي الأوضاع يمرّ بوضع الفتح قبل التأريض.', 'Right: the three-position switch passes through open before earthing.') },
          { id: 'direct', at: R(RMU_FX.r2 - 0.3, 0.7, 0.1), ok: false, label: T('يُؤرَّض مباشرة', 'It is earthed directly'), why: T('ليس هذا: لا ينتقل المفتاح مباشرة من مغلق إلى مؤرَّض.', 'Not this one: the switch never goes straight from closed to earthed.') },
        ],
      },
    }),
  ],
};

// ---------------------------------------------------------------- u2-3
const P3 = ['set', 'rmu', 'tx'] as const;
export const U2_3: Lesson = {
  id: 'u2-3',
  unit: 2,
  title: T('محوّل التوزيع من الداخل', 'The distribution transformer from the inside'),
  sub: T('القلب والملفّات والزيت، ومبدّل الجهد، وDyn11، وuk، والمفاقيد.', 'Core, windings and oil, the tap changer, Dyn11, uk and the losses.'),
  done: T('القلب والملفّان والزيت يصنعون المحوّل؛ مبدّل الجهد يضبط النسبة، وDyn11 يقدّم المنخفض 30°، وuk ممانعته، ومفاقيده ثابتة في القلب ومتغيّرة بمربع التيار في الملفّات. الدرس التالي: كابل الجهد المتوسط.', 'Core, windings and oil make the transformer; the tap changer sets its ratio, Dyn11 puts the low voltage 30° ahead, uk is its impedance, and its losses are fixed in the core and grow with the square of the current in the windings. Next: the medium-voltage cable.'),
  notes: [
    { kind: 'assume', text: T('المحوّل مرسوم من معروض المعرض (عام، بخزان تمدّد)، ست مرات حجمه. وقد تستعمل المحطات المدمجة أيضًا خزانًا مُحكمًا بلا خزان تمدّد.', 'The transformer is drawn from the gallery\'s exhibit (generic, with a conservator), six times its size. Package units can also use a sealed tank with no conservator.') },
    { kind: 'assume', text: T('قيم الأمثلة (14.1 kV و13.5 kV على الشبكة، ونصف الحمل) من هذا الدرس، والمحوّل فيها بلا حمل في مثال المبدّل، فلا هبوط جهد داخله. أرقام 500 kVA وأوضاع المبدّل وuk وP0 وPk من مواصفة SEC 51-SDMS-04.', 'The example values (14.1 kV and 13.5 kV on the network, half load) are this lesson\'s, and in the tap example the transformer is at no load, so there is no voltage drop inside it. The 500 kVA ratings, tap positions, uk, P0 and Pk are from SEC specification 51-SDMS-04.') },
    { kind: 'note', text: T('لوحة الساعة رسم ثابت لجهود الأطوار في لحظة واحدة؛ ألوان الأطوار للرسم فقط ولا تعني رمز ألوان معيار.', 'The clock board is a still drawing of the phase voltages at one instant; the phase colours belong to the drawing only and imply no standard\'s colour code.') },
    { kind: 'note', text: SAFE },
  ],
  steps: [
    step({
      id: 'outside', view: TXV, props: [...P3], flows: [...SETF],
      tags: [tag('hv', X(0, 1.72, 0.15), 'عوازل 13.8 kV', '13.8 kV bushings', { volt: 'v138' }), tag('lv', X(0.36, 1.5, -0.06), 'عوازل 400 V', '400 V bushings', { volt: 'v400' }), tag('cons', X(-0.3, 1.76, -0.24), 'خزان التمدّد', 'Conservator', { keep: true }), tag('fins', X(-0.72, 0.7, 0.1), 'زعانف', 'Fins', { keep: true }), tag('tap', X(0.56, 1.2, 0.2), 'مبدّل الجهد بلا حمل', 'Off-load tap changer', { keep: true })],
      caption: T('محوّل التوزيع من الخارج: خزان فولاذي بزعانف، فوقه عوازل 13.8 kV الثلاثة وعوازل 400 V الأربعة ومقبض مبدّل الجهد، وخلفها خزان التمدّد. تحدّد مواصفة SEC 51-SDMS-04 أرقامه، ونأخذ منها هنا محوّل 500 kVA.', 'The distribution transformer from outside: a steel tank with fins, on top the three 13.8 kV bushings, the four 400 V bushings and the tap-changer handle, and behind them the conservator. SEC specification 51-SDMS-04 sets its numbers; here we take its 500 kVA unit.'),
      teaches: [], uses: ['dist-tx', 'package'], src: 'T12-01 (SEC 51-SDMS-04 Rev.02)',
    }),
    step({
      id: 'inside', view: TXIN, props: [...P3], look: { txCut: 1, hi: ['tx.core'] },
      tags: [tag('core', X(0.4, 1.06, 0.1), 'القلب', 'Core', { keep: true }), tag('lvw', X(0, 0.8, 0.16), 'ملفّ 400 V (داخلي)', '400 V winding (inner)', { keep: true }), tag('hvw', X(-0.5, 0.12, 0.2), 'ملفّ 13.8 kV (خارجي)', '13.8 kV winding (outer)', { keep: true }), tag('oil', X(-0.42, 1.2, 0.12), 'الزيت', 'Oil')],
      caption: T('داخل الخزان قلب من رقائق الحديد بثلاثة أعمدة، عمود لكل طور عليه ملفّان: ملفّ الجهد المنخفض في الداخل وملفّ 13.8 kV حوله. والزيت يملأ الخزان: يعزل الملفّات ويحمل حرارتها إلى الزعانف.', 'Inside the tank is a core of thin steel sheets with three limbs, one per phase, each carrying two windings: the low-voltage winding inside and the 13.8 kV winding round it. Oil fills the tank: it insulates the windings and carries their heat to the fins.'),
      teaches: ['tx-parts'], uses: ['dist-tx', 'three-phase'],
    }),
    step({
      id: 'currents', view: { at: [TXX, 11, SZ], yaw: -10, pitch: 8, dist: 24 }, props: ['tx'], look: { txEx: 1, hi: ['tx.lvWinding', 'tx.hvWinding'] },
      tags: [tag('hv', XE('hvWinding', -0.55, 0.62, 0.18), 'خط 13.8 kV: 20.9 A', '13.8 kV line: 20.9 A', { volt: 'v138', keep: true }), tag('lv', XE('lvWinding', 0.55, 0.62, 0.14), '400 V: 722 A', '400 V: 722 A', { volt: 'v400', keep: true }), tag('c', XE('core', -0.55, 0.62, 0.1), 'القلب', 'Core')],
      caption: T('ملفّ 13.8 kV لفّات كثيرة من سلك رفيع، وملفّ 400 V لفّات قليلة من موصل غليظ لأن تياره أكبر. مثال (S = 500 kVA، V1 = 13 800 V، V2 = 400 V): تيار الخط I1 = S ÷ (√3 × V1) = 20.9 A، وفي ملفّ الدلتا I1 ÷ √3 = 12.1 A؛ وI2 = S ÷ (√3 × V2) = 722 A.', 'The 13.8 kV winding is many turns of thin wire and the 400 V winding few turns of a heavy conductor, as its current is larger. Example (S = 500 kVA, V1 = 13 800 V, V2 = 400 V): the line current I1 = S ÷ (√3 × V1) = 20.9 A, in the delta winding I1 ÷ √3 = 12.1 A; I2 = S ÷ (√3 × V2) = 722 A.'),
      teaches: [], uses: ['tx-parts', 'ratio', 'power-3ph'], src: 'T12-01 (SEC 51-SDMS-04: 500 kVA, 13.8 kV / 400 V)',
    }),
    step({
      id: 'cooling', view: { ...TXIN, yaw: 20 }, props: [...P3], look: { txCut: 1, hi: ['tx.tank', 'tx.oil'] },
      tags: [tag('up', X(0.1, 1.08, 0.18), 'الزيت الساخن يصعد', 'Hot oil rises', { keep: true }), tag('down', X(-0.66, 0.42, 0.3), 'ويبرد في الزعانف', 'and cools in the fins', { keep: true }), tag('onan', X(-0.5, 1.5, 0), 'ONAN', 'ONAN', { kind: 'value', keep: true })],
      caption: T('يصعد الزيت الساخن من الملفّات، ويبرد على الزعانف، ثم يهبط، ويحمل الهواء الحرارة دون مراوح ولا مضخّات: هذا تبريد ONAN (زيت طبيعي وهواء طبيعي). وخزان التمدّد يأخذ فرق حجم الزيت حين يسخن ويبرد، فيبقى الخزان ممتلئًا.', 'Hot oil rises from the windings, cools along the fins and sinks, and the air carries the heat away with no fans or pumps: this is ONAN cooling (oil natural, air natural). The conservator takes up the oil\'s change in volume as it warms and cools, so the tank stays full.'),
      teaches: [], uses: ['tx-parts'],
    }),
    step({
      id: 'tap', view: { at: [TXX + 2.6, 8, SZ + 1.2], yaw: 14, pitch: 26, dist: 12 }, props: [...P3], look: { hi: ['tx.tap'] },
      tags: [tag('pos', X(0.3, 1.6, 0.2), 't: +5 · +2.5 · 0 · −2.5 · −5 %', 't: +5 · +2.5 · 0 · −2.5 · −5 %', { kind: 'value', keep: true })],
      caption: T('لكن جهد الشبكة V1 لا يبقى عند المقنّن V1r = 13.8 kV، لذلك يغيّر مبدّل الجهد بلا حمل لفّات ملفّ المتوسط بخمسة أوضاع t: ‏+5 و+2.5 و0 و−2.5 و−5 % (SEC 51-SDMS-04). فيصير V2 = V1 × V2r ÷ (V1r × (1 + t))، وV2r = 400 V؛ ولا يُدار إلا والمحوّل مفصول ومؤرَّض.', 'But the network voltage V1 does not stay at the rated V1r = 13.8 kV, so the off-load tap changer sets the MV turns in five positions t: +5, +2.5, 0, −2.5 and −5 % (SEC 51-SDMS-04). Then V2 = V1 × V2r ÷ (V1r × (1 + t)), V2r = 400 V; it is turned only disconnected and earthed.'),
      teaches: ['tap'], uses: ['tx-parts', 'ratio'], src: 'T12-01 (SEC 51-SDMS-04 Table 5)',
    }),
    step({
      id: 'tapex', view: { ...TXV, dist: 20 }, props: [...P3], flows: [...SETF], look: { hi: ['tx.tap'] },
      tags: [tag('v1', X(0, 1.9, 0.15), 'V1 = 14.1 kV', 'V1 = 14.1 kV', { volt: 'v138' }), tag('t0', X(-0.75, 1.2, 0.1), 't = 0: 408.7 V', 't = 0: 408.7 V', { kind: 'value', keep: true }), tag('t1', X(0.75, 1.2, 0.1), 't = +2.5 %: 398.7 V', 't = +2.5 %: 398.7 V', { kind: 'value', keep: true })],
      caption: T('مثال بقيم هذا الدرس: V1 = 14.1 kV، وV1r = 13.8 kV، وV2r = 400 V. في الوضع t = 0: ‏V2 = 14 100 × 400 ÷ 13 800 = 408.7 V؛ وفي الوضع t = +2.5 %: ‏V2 = 14 100 × 400 ÷ (13 800 × 1.025) = 398.7 V.', 'An example with values of this lesson: V1 = 14.1 kV, V1r = 13.8 kV, V2r = 400 V. At t = 0, V2 = 14 100 × 400 ÷ 13 800 = 408.7 V; at t = +2.5 %, V2 = 14 100 × 400 ÷ (13 800 × 1.025) = 398.7 V.'),
      teaches: [], uses: ['tap', 'ratio'], src: 'T12-01 (SEC 51-SDMS-04: 13.8 kV / 400 V, Table 5)',
    }),
    step({
      id: 'dyn11', view: BOARDV, props: [...P3], board: BOARD,
      tags: [tag('mv', onBoard(0.27, 0.96), '13.8 kV: دلتا D', '13.8 kV: delta D', { volt: 'v138' }), tag('lv', onBoard(0.73, 0.96), '400 V: نجمة yn', '400 V: star yn', { volt: 'v400' }), tag('A', onBoard(0.1, 0.8), 'A: الساعة 12', 'A: 12 o\'clock', { kind: 'value', keep: true }), tag('a', onBoard(0.9, 0.8), 'a: الساعة 11', 'a: 11 o\'clock', { kind: 'value', keep: true })],
      caption: T('Dyn11: ملفّ 13.8 kV دلتا (D، بلا تعادل)، وملفّ 400 V نجمة بتعادل (yn)، و11 تعدّ خطوات 30° من التأخّر: 11 × 30° = 330° تأخّرًا، أي 30° تقدّمًا. والأسهم تدور عكس عقارب الساعة، فجهد A للمتوسط عند 12 وجهد a للمنخفض عند 11، أمامه (SEC 51-SDMS-04).', 'Dyn11 is the vector group: MV winding in delta (D, no neutral), LV winding in star with a neutral (yn), and 11 counts 30° steps of lag: 11 × 30° = 330° behind, that is 30° ahead. Arrows turn anticlockwise, so with MV voltage A at 12, LV voltage a is at 11, ahead (SEC 51-SDMS-04).'),
      teaches: ['dyn11'], uses: ['star-delta', 'ratio', 'phase-angle', 'neutral'], src: 'T12-01 (SEC 51-SDMS-04 §5.2.7)',
    }),
    step({
      id: 'why30', view: BOARDV, props: [...P3], board: BOARD,
      tags: [tag('vab', onBoard(0.15, 0.72), '|V_AB| = √3 × |V_A|', '|V_AB| = √3 × |V_A|', { kind: 'value', keep: true }), tag('d30', onBoard(0.76, 0.66), '30°', '30°', { kind: 'value', keep: true })],
      caption: T('لماذا 30°؟ على عمود القلب الواحد ملفّ دلتا موصول بين خطّين، A وB، بجانب ملفّ نجمة واحد للمنخفض، فيتبع جهد a جهد الخط V_AB، وهو متقدّم 30° على جهد الطور V_A ومقداره √3 مرة (درس الأطوار الثلاثة).', 'Why 30°? On one limb of the core a delta winding sits between two lines, A and B, beside one star winding of the low voltage, so a follows the line voltage V_AB, which leads the phase voltage V_A by 30° and is √3 times larger (the three-phase lesson).'),
      teaches: [], uses: ['dyn11', 'line-phase', 'star-delta'],
    }),
    step({
      id: 'uk', view: { at: [TXX, 8.4, SZ], yaw: -18, pitch: 40, dist: 17 }, props: ['tx'], look: { short: true, hi: ['tx.short', 'tx.hv'] },
      tags: [tag('sh', X(0, 1.5, -0.06), 'أطراف 400 V مقصورة', '400 V terminals shorted', { keep: true }), tag('uk', X(0, 2.05, 0.15), 'uk = 5 %', 'uk = 5 %', { kind: 'value', keep: true })],
      caption: T('جهد القصر النسبي uk: تُقصر أطراف 400 V ويُرفع الجهد على ملفّ 13.8 kV حتى يسري التيار المقنّن، فهذا الجهد نسبةً مئوية من الجهد المقنّن هو uk، مقياس لممانعة المحوّل نفسه. تعطيه SEC: \u200f5 % لمحوّل 500 kVA، و6 % لمحوّلي 1000 و1500 kVA.', 'uk, the short-circuit voltage: with the 400 V terminals shorted, the voltage on the 13.8 kV winding is raised until rated current flows; that voltage in per cent of the rated voltage is uk, a measure of the transformer\'s impedance. SEC: 5 % for 500 kVA, 6 % for 1000 and 1500 kVA.'),
      teaches: ['uk'], uses: ['impedance', 'ratio', 'vdrop'], src: 'T12-01 (SEC 51-SDMS-04 §5.2.8)',
    }),
    step({
      id: 'ukex', view: { at: [TXX, 8.4, SZ], yaw: 8, pitch: 40, dist: 17 }, props: ['tx'], look: { short: true },
      tags: [tag('u', X(0, 1.9, 0.15), 'U = 690 V', 'U = 690 V', { kind: 'value', keep: true })],
      caption: T('مثال: uk = 5 % وU_r = 13 800 V، فجهد الاختبار U = uk × U_r = 0.05 × 13 800 = 690 V. وكلما صغر uk كبر التيار الذي يسحبه قصر على جهة المنخفض؛ تحسبه الوحدة الثالثة (حين يتعطّل شيء).', 'Example: uk = 5 % and U_r = 13 800 V, so the test voltage is U = uk × U_r = 0.05 × 13 800 = 690 V. The smaller uk is, the larger the current a short on the low-voltage side draws; Unit 3 (when things go wrong) works it out.'),
      teaches: [], uses: ['uk'], src: 'T12-01 (SEC 51-SDMS-04 §5.2.8: uk 5 %)',
    }),
    step({
      id: 'losses', view: TXIN, props: [...P3], look: { txCut: 1, hi: ['tx.core', 'tx.lvWinding', 'tx.hvWinding'] },
      tags: [tag('p0', X(0.33, 1.02, 0.1), 'P0: القلب', 'P0: core', { kind: 'value', keep: true }), tag('pk', X(-0.33, 0.5, 0.18), 'Pk: الملفّات', 'Pk: windings', { kind: 'value', keep: true })],
      caption: T('للمحوّل مفقودان: مفاقيد اللاحمل P0 في القلب، موجودة ما دام موصولًا بالجهد حتى بلا حمل؛ ومفاقيد الحمل Pk في الملفّات، تتبع مربع التيار (I² × R). حدّ SEC الأقصى لمحوّل 500 kVA: ‏P0 = 0.75 kW، وPk = 4.7 kW عند التيار المقنّن.', 'A transformer has two losses: the no-load loss P0 in the core, there whenever it is energised, even with no load; and the load loss Pk in the windings, which follows the square of the current (I² × R). SEC\'s maxima for a 500 kVA unit: P0 = 0.75 kW, and Pk = 4.7 kW at rated current.'),
      teaches: ['tx-losses'], uses: ['tx-parts', 'i2r'], src: 'T12-01 (SEC 51-SDMS-04 Table 3)',
    }),
    step({
      id: 'lossex', view: { ...TXIN, yaw: 8 }, props: [...P3], look: { txCut: 1, hi: ['tx.lvWinding', 'tx.hvWinding'] },
      tags: [tag('p', X(0, 1.9, 0), 'P = 1.93 kW', 'P = 1.93 kW', { kind: 'value', keep: true })],
      caption: T('مثال بقيم هذا الدرس (P0 = 0.75 kW، Pk = 4.7 kW، نصف التيار المقنّن k = I ÷ I_r = 0.5): ‏P = P0 + k² × Pk = 0.75 + 0.25 × 4.7 = 1.93 kW. ويتساوى المفقودان عند k = √(P0 ÷ Pk) = 0.40: تحتها تغلب مفاقيد القلب، وفوقها مفاقيد الملفّات.', 'An example with values of this lesson (P0 = 0.75 kW, Pk = 4.7 kW, half the rated current, k = I ÷ I_r = 0.5): P = P0 + k² × Pk = 0.75 + 0.25 × 4.7 = 1.93 kW. The two are equal at k = √(P0 ÷ Pk) = 0.40: below it the core loss is larger, above it the winding loss.'),
      teaches: [], uses: ['tx-losses'], src: 'T12-01 (SEC 51-SDMS-04 Table 3: P0, Pk)',
    }),
    step({
      id: 'check1', view: { ...TXV, dist: 20 }, props: [...P3], look: { hi: ['tx.tap'] },
      caption: T('سؤال: الشبكة عند V1 = 13.5 kV، فصار V2 أقل من 400 V. أيّ وضع t لمبدّل الجهد يجعل V2 أقرب إلى 400 V؟', 'Question: the network sits at V1 = 13.5 kV, so V2 is below 400 V. Which tap position t brings V2 closest to 400 V?'),
      teaches: [], uses: ['tap', 'ratio'], src: 'T12-01 (SEC 51-SDMS-04 Table 5)',
      ask: {
        kind: 'choose', choices: [
          { id: 'p5', at: X(-0.45, 1.85, 0.2), ok: false, label: T('+5 %', '+5 %'), why: T('ليس هذا: لفّات أكثر في المتوسط تجعل النسبة أكبر، فتخفض جهد المنخفض أكثر.', 'Not this one: more MV turns make the ratio larger, which lowers the low voltage further.') },
          { id: 'z0', at: X(0, 2.0, 0.2), ok: false, label: T('0', '0'), why: T('ليس هذا: عند t = 0 يبقى V2 = V1 × V2r ÷ V1r = 13 500 × 400 ÷ 13 800 = 391.3 V.', 'Not this one: at t = 0, V2 = V1 × V2r ÷ V1r = 13 500 × 400 ÷ 13 800 = 391.3 V.') },
          { id: 'm25', at: X(0.45, 1.85, 0.2), ok: true, label: T('−2.5 %', '−2.5 %'), why: T('صحيح: لفّات أقل في المتوسط: V2 = V1 × V2r ÷ (V1r × (1 + t)) = 13 500 × 400 ÷ (13 800 × 0.975) = 401.3 V.', 'Right: fewer MV turns: V2 = V1 × V2r ÷ (V1r × (1 + t)) = 13 500 × 400 ÷ (13 800 × 0.975) = 401.3 V.') },
        ],
      },
    }),
    step({
      id: 'check2', view: TXIN, props: [...P3], look: { txCut: 1 },
      caption: T('سؤال: إذا تضاعف تيار الحمل، كم تصبح مفاقيد الحمل في الملفّات؟', 'Question: if the load current doubles, what does the load loss in the windings become?'),
      teaches: [], uses: ['tx-losses'],
      ask: {
        kind: 'choose', choices: [
          { id: 'same', at: X(-0.4, 1.5, 0.2), ok: false, label: T('لا تتغيّر', 'No change'), why: T('ليس هذا: الثابتة هي مفاقيد اللاحمل P0 في القلب؛ مفاقيد الملفّات تتبع التيار.', 'Not this one: the fixed one is the no-load loss P0 in the core; the winding loss follows the current.') },
          { id: 'x2', at: X(0, 1.75, 0.2), ok: false, label: T('ضعفها', 'Double'), why: T('ليس هذا: لو تبعت التيار نفسه لتضاعفت، لكنها تتبع مربعه.', 'Not this one: it would double if it followed the current itself, but it follows its square.') },
          { id: 'x4', at: X(0.4, 1.5, 0.2), ok: true, label: T('أربعة أضعافها', 'Four times'), why: T('صحيح: تتبع مربع التيار، 2² = 4.', 'Right: it follows the square of the current, 2² = 4.') },
        ],
      },
    }),
  ],
};

// ---------------------------------------------------------------- u2-4
const P4 = ['cable'] as const;
const CX = (id: LayerId, prev: LayerId | null) => along(id, prev);
export const U2_4: Lesson = {
  id: 'u2-4',
  unit: 2,
  title: T('كابل الجهد المتوسط', 'The medium-voltage cable'),
  sub: T('طبقاته من الموصل إلى الغلاف، والشاشة المعدنية وتأريضها.', 'Its layers from the conductor to the sheath, and the metallic screen and its earthing.'),
  done: T('الموصل يحمل التيار، وXLPE يحمل الجهد، والشاشة المؤرَّضة تبقي الخارج عند جهد الأرض وتعيد تيار الأرض. بعد هذا: معارض الوحدة ومختبر المحوّل للتمرين، ثم اختبار الوحدة.', 'The conductor carries the current, the XLPE holds the voltage, and the earthed screen keeps the outside at earth potential and returns earth current. Next: the exhibits and the transformer lab to practise, then the unit check.'),
  notes: [
    { kind: 'assume', text: T('الكابل مرسوم أربعين مرة حجمه، وأطوال طبقاته المقشورة مرسومة؛ والأبعاد من كتالوج الكابلات السعودية للجهد المتوسط: 8.7/15 kV، ثلاثي القلب، 300 mm² ألمنيوم، شاشة أسلاك نحاس 25 mm²، غير مسلَّح، غلاف PVC.', 'The cable is drawn forty times its size and the lengths of its stripped layers are drawn; its dimensions are from the Saudi Cable MV catalogue: 8.7/15 kV, three cores, 300 mm² aluminium, a 25 mm² copper wire screen, unarmoured, PVC sheath.') },
    { kind: 'assume', text: T('في الحلقة تحت الرصيف كابل مدفون؛ رُسم على السطح ليُرى.', 'The ring under the pavement is a buried cable; it is drawn on the surface so it shows.') },
    { kind: 'note', text: T('لا يُعامَل الكابل على أنه ميت حتى يُعزل عند كل أطرافه، ويُتحقَّق من غياب الجهد، ويُؤرَّض عند كل أطرافه، وفق قواعد جهة العمل.', 'A cable is never treated as dead until it is isolated at every end, proved dead and earthed at every end, under the employer\'s rules.') },
    { kind: 'note', text: T('تأريض الشاشة عند الطرفين يصل تأريض المحطتين أيضًا؛ مختبر التأريض يشرح ما ينقله ذلك.', 'Earthing the screen at both ends also links the two substations\' earths; the earthing lab explains what that carries.') },
    { kind: 'note', text: T('384 A و300 A لظروف كلٍّ منهما وحدها؛ مختبر الكابل يحسب السعة لظروف أخرى بمعاملات التصحيح.', '384 A and 300 A hold for their own conditions only; the cable lab works out the rating for other conditions with correction factors.') },
  ],
  steps: [
    step({
      id: 'ring', view: { at: [60, 0, 30], yaw: -10, pitch: 42, dist: 120 }, focus: ['ring'], labels: ['ring', 'v138'], flows: ['mv'],
      caption: T('الحلقة 13.8 kV بين الأكشاك كابل تحت الرصيف، رُسم هنا على السطح ليُرى. في هذا الدرس نقطع قطعة منه ونقشرها طبقة بعد طبقة.', 'The 13.8 kV ring between the kiosks is a cable under the pavement, drawn here on the surface so it shows. In this lesson we cut a piece of it and strip it back layer by layer.'),
      teaches: [], uses: ['ring', 'cable', 'mv'],
    }),
    step({
      id: 'layers', view: CABV, props: [...P4], look: { cableEx: 1 },
      tags: [tag('out', C(CX('sheath', null), CABLE.RS + 6), 'الغلاف', 'Sheath', { keep: true }), tag('core', C(CX('xlpe', 'insScreen'), top + CORE.rX + 6), 'قلب لكل طور', 'One core per phase', { keep: true }), tag('cond', C(CX('conductor', 'condScreen'), top + CORE.rC + 6), 'الموصل', 'Conductor', { keep: true })],
      caption: T('من الخارج إلى الداخل: غلاف، ثم ثلاثة قلوب، قلب لكل طور، لكلٍّ منها شاشة معدنية، فطبقة شبه موصلة، فعازل XLPE، فطبقة شبه موصلة، فالموصل. هذا كابل الشبكة في اللعبة: 13.8 kV، ثلاثي القلب، 300 mm² ألمنيوم.', 'From outside in: a sheath, then three cores, one per phase, each with a metallic screen, a semiconducting layer, XLPE insulation, another semiconducting layer and the conductor. This is the game\'s network cable: 13.8 kV, three cores, 300 mm² of aluminium.'),
      teaches: ['cable-layers'], uses: ['cable', 'mv', 'three-phase'], src: 'AS2-13 (Saudi Cable MV catalogue, pp. 118-119)',
    }),
    step({
      id: 'conductor', view: CABEND, props: [...P4], look: { cableEx: 1, hi: ['cable.conductor'] },
      tags: [tag('al', C(CX('conductor', 'condScreen'), top + CORE.rC + 6), '300 mm² ألمنيوم', '300 mm² aluminium', { kind: 'value' , keep: true }), tag('d', C(CX('conductor', 'condScreen'), top - CORE.rC - 8), '20.5 mm', '20.5 mm', { kind: 'value' })],
      caption: T('الموصل أسلاك ألمنيوم مجدولة ثم مضغوطة في مقطع دائري، مساحته 300 mm² وقطره 20.5 mm، ويحمل تيار طوره. والضغط يملأ الفراغات بين الأسلاك فيصغر القطر.', 'The conductor is aluminium wires stranded and then compacted into a round section, 300 mm² in area and 20.5 mm across; it carries its phase\'s current. Compacting fills the gaps between the wires, so the diameter is smaller.'),
      teaches: [], uses: ['cable-layers', 'current'], src: 'AS2-13 (Saudi Cable MV catalogue, p. 119)',
    }),
    step({
      id: 'xlpe', view: CABMID, props: [...P4], look: { cableEx: 1, hi: ['cable.xlpe'] },
      tags: [tag('x', C(CX('xlpe', 'insScreen'), top + CORE.rX + 6), 'XLPE: 4.5 mm', 'XLPE: 4.5 mm', { kind: 'value' , keep: true }), tag('t', C(CX('xlpe', 'insScreen'), top - CORE.rX - 8), '90 °C · 250 °C', '90 °C · 250 °C', { kind: 'value' })],
      caption: T('حول الموصل عازل من البولي إيثيلين المتشابك (XLPE) سماكته 4.5 mm، يحمل الجهد بين الموصل والشاشة المؤرَّضة. ويعمل الموصل تحته عند 90 °C باستمرار، ويُحسب تحمّله للقصر من 90 إلى 250 °C في 1 s (الوحدة الثالثة: حين يتعطّل شيء).', 'Round the conductor is cross-linked polyethylene insulation (XLPE), 4.5 mm thick, which holds off the voltage between the conductor and the earthed screen. The conductor under it runs at 90 °C continuously, and its fault withstand is rated from 90 to 250 °C in 1 s (Unit 3, when things go wrong).'),
      teaches: [], uses: ['cable-layers', 'voltage'], src: 'AS2-13 (Saudi Cable MV catalogue, pp. 73-74, 82, 119)',
    }),
    step({
      id: 'u0', view: CABMID, props: [...P4], look: { cableEx: 1, hi: ['cable.xlpe'] },
      tags: [tag('r', C(CX('xlpe', 'insScreen'), top + CORE.rX + 6), 'U0/U = 8.7/15 kV', 'U0/U = 8.7/15 kV', { kind: 'value' , keep: true }), tag('ph', C(CX('insScreen', 'screen'), -CABLE.RS - 8), 'U_n ÷ √3 = 7.97 kV', 'U_n ÷ √3 = 7.97 kV', { volt: 'v138', keep: true })],
      caption: T('الكابل مقنّن 8.7/15 kV: ‏U0 = 8.7 kV بين الموصل والشاشة، وU = 15 kV بين موصلين. وجهد الشبكة U_n = 13.8 kV جهد خط، فعلى كل عازل جهد الطور U_ph = U_n ÷ √3 = 13.8 ÷ 1.732 = 7.97 kV، أقل من U0 (درس الأطوار الثلاثة).', 'The cable is rated 8.7/15 kV: U0 = 8.7 kV between conductor and screen, and U = 15 kV between two conductors. The network voltage U_n = 13.8 kV is a line voltage, so each insulation carries the phase voltage U_ph = U_n ÷ √3 = 13.8 ÷ 1.732 = 7.97 kV, below U0 (the three-phase lesson).'),
      teaches: [], uses: ['line-phase', 'cable-layers'], src: 'AS2-13 (Saudi Cable MV catalogue, 8.7/15 kV)',
    }),
    step({
      id: 'semi', view: CABMID, props: [...P4], look: { cableEx: 1, hi: ['cable.condScreen', 'cable.insScreen'] },
      tags: [tag('a', C(CX('condScreen', 'xlpe'), top + CORE.rCS + 8), 'شبه موصلة', 'Semiconducting'), tag('b', C(CX('insScreen', 'screen'), top + CORE.rIS + 6), 'شبه موصلة', 'Semiconducting')],
      caption: T('طبقتان رقيقتان شبه موصلتين، من مادة موصليتها بين الموصل والعازل، على الموصل وعلى العازل، تجعلان السطحين أملسين ملتصقين، فيبقى المجال الكهربائي متساويًا حول الموصل. ولا تبقى فجوات هواء يبدأ فيها انهيار العزل.', 'Two thin semiconducting layers, of a material whose conductivity lies between a conductor\'s and an insulator\'s, on the conductor and on the insulation, make both surfaces smooth and bonded, so the electric field stays even round the conductor. No air gaps are left where a breakdown could start.'),
      teaches: [], uses: ['cable-layers'], src: 'AS2-13 (Saudi Cable MV catalogue, p. 118)',
    }),
    step({
      id: 'screen', view: { ...CABMID, at: [0, CABLE_Y + 0.8, CABLE_AT[2]], yaw: 4 }, props: [...P4], look: { cableEx: 1, hi: ['cable.screen'] },
      tags: [tag('s', C(CX('screen', 'fillers'), top + CORE.rCore + 6), 'شاشة نحاس 25 mm²', 'Copper screen 25 mm²', { kind: 'value' , keep: true }), tag('e', C(CX('screen', 'fillers'), -CABLE.RS - 8), 'مؤرَّضة عند الطرفين', 'Earthed at both ends')],
      caption: T('لكن سطح العازل الخارجي وحده لا يُعرف جهده، لذلك فوق كل قلب شاشة معدنية من أسلاك نحاس رقيقة، 25 mm² لكل قلب، تُؤرَّض عند طرفي الكابل في وحدتي الحلقة. فيبقى ذلك السطح عند جهد الأرض، ويبقى الجهد العالي داخل كل قلب.', 'But nothing would fix the voltage of the insulation\'s outer surface, so over each core is a metallic screen of thin copper wires, 25 mm² per core, earthed at both ends of the cable in the two ring main units. That surface is then held at earth potential and the high voltage stays inside each core.'),
      teaches: ['cable-screen'], uses: ['cable-layers', 'earthing'], src: 'AS2-13 (Saudi Cable MV catalogue, p. 155: 300/25); EA-E02 (SEC SDCS-03 Part I §1.4.1)',
    }),
    step({
      id: 'return', view: { ...CABMID, at: [0, CABLE_Y + 0.8, CABLE_AT[2]], yaw: -6 }, props: [...P4], look: { cableEx: 1, hi: ['cable.screen'] },
      tags: [tag('r', C(CX('screen', 'fillers'), top + CORE.rCore + 6), 'طريق عودة التيار', 'The current\'s way back', { keep: true })],
      caption: T('وإن انهار العزل بين موصل وشاشته سرى التيار إلى الشاشة المؤرَّضة وعاد فيها إلى المصدر، تيارًا تراه الحماية فتفصل الكابل (الوحدة الثالثة: حين يتعطّل شيء). لذلك لا تُفكّ وصلة تأريض الشاشة والكابل في الخدمة.', 'If the insulation between a conductor and its screen breaks down, current flows into the earthed screen and back along it to the source, a current the protection sees and trips (Unit 3, when things go wrong). That is why the screen\'s earth connection is never removed while the cable is in service.'),
      teaches: [], uses: ['cable-screen', 'earthing'],
    }),
    step({
      id: 'sheath', view: CABSTART, props: [...P4], look: { cableEx: 1, hi: ['cable.sheath', 'cable.fillers', 'cable.binder'] },
      tags: [tag('pvc', C(CX('sheath', null), CABLE.RS + 6), 'غلاف PVC: 3.6 mm', 'PVC sheath: 3.6 mm', { kind: 'value' , keep: true }), tag('f', C(CX('fillers', 'binder'), CABLE.RL + 8), 'حشو', 'Fillers'), tag('b', C(CX('binder', 'sheath'), -CABLE.RB - 8), 'شريط', 'Tape')],
      caption: T('خيوط حشو تملأ الفراغات بين القلوب فيستدير المقطع، ويربطها شريط، ثم غلاف PVC سماكته 3.6 mm يمنع الرطوبة ويحمي الشاشة من التربة. هذا الكابل غير مسلَّح؛ الكابل المسلَّح يضيف تحت الغلاف أسلاكًا أو شرائط من الفولاذ.', 'Filler strings fill the gaps between the cores so the section is round, a tape binds them, and a PVC sheath 3.6 mm thick keeps moisture out and protects the screen from the soil. This cable has no armour; an armoured cable adds steel wires or tapes under the sheath.'),
      teaches: [], uses: ['cable-layers'], src: 'AS2-13 (Saudi Cable MV catalogue, pp. 118-119)',
    }),
    step({
      id: 'heat', view: CABV, props: [...P4], look: { cableEx: 1, hi: ['cable.conductor'] },
      tags: [tag('i', C(CX('conductor', 'condScreen'), top + CORE.rC + 6), '384 A · 300 A', '384 A · 300 A', { kind: 'value', keep: true })],
      caption: T('التيار يسخّن الموصل (I² × R) وعلى الحرارة أن تعبر هذه الطبقات إلى التربة، لذلك يتوقف تيار الكابل على التربة: 384 A في الكتالوج (30 °C، 1.2 K·m/W، عمق 0.8 m)، و300 A في معيار التخطيط لتربة أسخن وأجفّ (35 °C، 2.0 K·m/W، 1.0 m)، وهو تيار اللعبة.', 'Current heats the conductor (I² × R) and the heat must cross these layers into the soil, so the rating depends on the soil: 384 A in the catalogue (30 °C, 1.2 K·m/W, 0.8 m deep), 300 A in the planning standard for hotter, drier soil (35 °C, 2.0 K·m/W, 1.0 m), the game\'s value.'),
      teaches: [], uses: ['i2r', 'cable-layers'], src: 'AS2-13 (Saudi Cable MV catalogue, p. 155); KSA-02 (SEC DPS 2004 Table 1.5: 300 A)',
    }),
    step({
      id: 'whole', view: CABV, props: [...P4], look: { cableEx: 0 },
      tags: [tag('v', C(0, CABLE.RS + 10), '13.8 kV', '13.8 kV', { volt: 'v138' })],
      caption: T('الخلاصة: الموصل يحمل التيار، وXLPE بين طبقتين شبه موصلتين يحمل الجهد، والشاشة المؤرَّضة تبقي الخارج عند جهد الأرض وتعيد تيار الأرض، والغلاف يحمي الكل. بهذا تمّت أجزاء الشبكة عن قرب.', 'In short: the conductor carries the current, the XLPE between two semiconducting layers holds the voltage, the earthed screen keeps the outside at earth potential and returns earth current, and the sheath protects it all. That completes the parts up close.'),
      teaches: [], uses: ['cable-layers', 'cable-screen'],
    }),
    step({
      id: 'check1', view: CABV, props: [...P4], look: { cableEx: 1 },
      caption: T('سؤال: إذا انهار العزل بين موصل وشاشته، في أيّ طبقة يعود التيار إلى المصدر؟ اختر في المشهد.', 'Question: if the insulation between a conductor and its screen breaks down, which layer does the current return in? Choose in the scene.'),
      teaches: [], uses: ['cable-screen'],
      ask: {
        kind: 'tap', choices: [
          { id: 'sheath', at: C(CX('sheath', null), CABLE.RS + 10), ok: false, label: T('الغلاف', 'Sheath'), why: T('ليس هذا: الغلاف PVC عازل، يحمي الكابل ولا يحمل تيارًا.', 'Not this one: the PVC sheath is an insulator; it protects the cable and carries no current.') },
          { id: 'screen', at: C(CX('screen', 'fillers'), top + CORE.rCore + 12), ok: true, label: T('الشاشة', 'Screen'), why: T('صحيح: الشاشة النحاسية مؤرَّضة عند الطرفين، فيعود فيها التيار إلى المصدر.', 'Right: the copper screen is earthed at both ends, so the current returns along it to the source.') },
          { id: 'xlpe', at: C(CX('xlpe', 'insScreen'), top + CORE.rX + 12), ok: false, label: T('XLPE', 'XLPE'), why: T('ليس هذا: XLPE عازل يحمل الجهد، لا التيار.', 'Not this one: XLPE is the insulation; it holds the voltage, not the current.') },
        ],
      },
    }),
    step({
      id: 'check2', view: CABV, props: [...P4], look: { cableEx: 1 },
      caption: T('سؤال: في شبكة 33 kV (جهد متوسط آخر مستعمل في السعودية)، كم الجهد على عازل كل قلب؟', 'Question: on a 33 kV network (another medium voltage used in Saudi Arabia), what voltage is across each core\'s insulation?'),
      teaches: [], uses: ['line-phase', 'cable-layers'], src: 'KSA-09 (SEC 32-SDMS-09: 33 kV in use)',
      ask: {
        kind: 'choose', choices: [
          { id: 'v19', at: C(-120, CABLE.RS + 40), ok: true, label: T('19.1 kV', '19.1 kV'), why: T('صحيح: جهد الطور U_ph = U_n ÷ √3 = 33 ÷ 1.732 = 19.1 kV.', 'Right: the phase voltage U_ph = U_n ÷ √3 = 33 ÷ 1.732 = 19.1 kV.') },
          { id: 'v33', at: C(60, CABLE.RS + 40), ok: false, label: T('33 kV', '33 kV'), why: T('ليس هذا: 33 kV بين موصلين؛ بين موصل وشاشته جهد الطور.', 'Not this one: 33 kV is between two conductors; between a conductor and its screen is the phase voltage.') },
          { id: 'v57', at: C(240, CABLE.RS + 40), ok: false, label: T('57.2 kV', '57.2 kV'), why: T('ليس هذا: هنا ضُرب في √3 بدل القسمة؛ جهد الطور أصغر من جهد الخط.', 'Not this one: this multiplies by √3 instead of dividing; the phase voltage is smaller than the line voltage.') },
        ],
      },
    }),
  ],
};
