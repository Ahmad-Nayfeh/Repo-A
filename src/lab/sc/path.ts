import type { Text } from '../kit/teach';

/**
 * The fault-current path of the short-circuit lab (D-102): one drawing per screen of «جرّب», walked step by step.
 * Pure data (no DOM): the component src/lab/sc/FaultPath.tsx draws it, tests/unit/sc-path.test.ts and
 * tests/e2e/sc-path.spec.ts check it.
 *
 * Gating (METHOD M8, D-099…D-101): a step that states an item's key or its reason waits for that item's first attempt
 * (`wait`, item ids as in gs.evItems). Until then its caption is the waiting line and its new parts are not drawn
 * (`gated` parts, such as the solid earth of the LV star point, are not drawn at all). Screen 1's limit (|Z_Q + Z_L|, C1's
 * reason) waits for C1 (review r1 m-1). Screen 1's return through the
 * other phases is C6's key (an earth-only indicator sees nothing); screen 2's return through the earth and the NER is
 * C5's reason; screen 3's LV earth return is C9's reason and the two-phase current on 13.8 kV is C10's key.
 * No step prints a current value.
 */
const T = (ar: string, en: string): Text => ({ ar, en });

/** Drawn parts. Phases of the 13.8 kV cable are separate (a), (b), (c); on 0.4 kV `lv` is phase a and `lvBC` the other
 * two; `ret` and `lvRet` are the earth returns. */
export type Seg =
  | 'grid' | 'stx' | 'bus' | 'cabA' | 'cabB' | 'cabC' | 'flt3' | 'flt1' | 'ret' | 'ner'
  | 'rmu' | 'dtx' | 'lv' | 'lvBC' | 'lvf3' | 'lvf1' | 'lvRet' | 'lvStar';

export interface PathStep {
  id: string;
  /** parts lit at this step (the earlier steps' parts plus `add`) */
  on: Seg[];
  /** the parts this step adds: they carry the moving dashes when motion is allowed */
  add: Seg[];
  /** parts lit as a return (drawn in the return colour, the dashes run back toward the source) */
  back?: Seg[];
  /** parts that also carry this fault but are shown in the next step: drawn dotted and neutral, so they state no key
   * (screen 3's LV earth fault is still fed from the source through the 13.8 kV side; which phases is C10's key) */
  pend?: Seg[];
  /** items whose first attempt this step waits for */
  wait?: string[];
  text: Text;
}
export interface PathScreen {
  /** the fault point: on the 13.8 kV cable (screens 1, 2) or at the LV terminals (screen 3) */
  at: 'mv' | 'lv';
  /** parts drawn only once a step that lists them is open (they would state a key by being there) */
  gated?: Seg[];
  steps: PathStep[];
}

const SRC = T(
  'المصدر: شبكة النقل 132 kV ومحوّل محطة التحويل 132/13.8 kV. ممانعتهما معًا هي Z_Q، تُحسب من مستوى القصر S″k على قضيب 13.8 kV.',
  'The source: the 132 kV transmission grid and the grid-station transformer, 132/13.8 kV. Together their impedance is Z_Q, worked out from the fault level S″k at the 13.8 kV busbar.',
);
const BUS = T(
  'قضيب 13.8 kV في المحطة وقاطع المغذّي: يمرّ فيهما تيار العطل كله، ومرحّل المغذّي يقيسه عبر محوّلات التيار (CT).',
  'The 13.8 kV busbar of the station and the feeder circuit-breaker: the whole fault current passes through them, and the feeder relay measures it through current transformers (CTs).',
);

export const PATH: Record<1 | 2 | 3, PathScreen> = {
  1: {
    at: 'mv',
    steps: [
      { id: 'src', on: ['grid', 'stx'], add: ['grid', 'stx'], text: SRC },
      { id: 'bus', on: ['grid', 'stx', 'bus'], add: ['bus'], text: BUS },
      { id: 'cable', on: ['grid', 'stx', 'bus', 'cabA', 'cabB', 'cabC'], add: ['cabA', 'cabB', 'cabC'],
        text: T('أطوار الكابل الثلاثة (a وb وc) حتى نقطة العطل، بطول ℓ. ممانعة الكابل Z_L = z′_L·ℓ تأتي بعد Z_Q على التوالي، أي يمرّ التيار نفسه في الاثنتين.', 'The three phases of the cable (a, b and c) up to the fault, over the length ℓ. The cable impedance Z_L = z′_L·ℓ follows Z_Q in series: the same current flows through both.') },
      { id: 'fault', on: ['grid', 'stx', 'bus', 'cabA', 'cabB', 'cabC', 'flt3'], add: ['flt3'],
        text: T('العطل الثلاثي: الأطوار الثلاثة متصلة ببعضها في نقطة العطل.', 'The three-phase fault: the three phases are joined to each other at the fault point.') },
      // why the current does not halve when ℓ doubles is C1's reason (review r1 m-1)
      { id: 'limit', on: ['grid', 'stx', 'bus', 'cabA', 'cabB', 'cabC', 'flt3'], add: [], wait: ['sc.c1'],
        text: T('الذي يحدّ التيار هو ممانعة المسار كله، |Z_Q + Z_L|. وZ_Q لا تتغيّر مع ℓ، فمضاعفة ℓ لا تنصّف التيار.', 'What limits the current is the impedance of the whole path, |Z_Q + Z_L|. Z_Q does not change with ℓ, so doubling ℓ does not halve the current.') },
      { id: 'return', on: ['grid', 'stx', 'bus', 'cabA', 'cabB', 'cabC', 'flt3'], add: [], back: ['cabB', 'cabC'], wait: ['sc.c6'],
        text: T('العودة: تيار كل طور يعود إلى المصدر عبر الطورين الآخرين، فمجموع تيارات الأطوار الثلاثة صفر (3I₀ = 0) ولا يمرّ تيار في الأرض. لذلك لا يرى مؤشّر مرور العطل الأرضي هذا العطل. أيّ طور يصلح مرجعًا؛ نرسم a ذاهبًا والآخرين عائدين.', 'The return: each phase current returns to the source through the other two phases, so the three phase currents add up to zero (3I₀ = 0) and no current flows in the earth. That is why an earth fault passage indicator does not see this fault. Any phase can be the reference; a is drawn going out, the other two coming back.') },
    ],
  },
  2: {
    at: 'mv',
    // the earth rail from the fault to the station earth would show the loop through the NER (C5's reason)
    gated: ['ret'],
    steps: [
      { id: 'src', on: ['grid', 'stx'], add: ['grid', 'stx'], text: T('المصدر نفسه (Z_Q). العطل الآن بين طور واحد، a، والأرض.', 'The same source (Z_Q). The fault is now between one phase, a, and earth.') },
      { id: 'bus', on: ['grid', 'stx', 'bus'], add: ['bus'], text: BUS },
      { id: 'cable', on: ['grid', 'stx', 'bus', 'cabA'], add: ['cabA'], text: T('الطور a في الكابل حتى نقطة العطل، بطول ℓ.', 'Phase a of the cable up to the fault, over the length ℓ.') },
      { id: 'fault', on: ['grid', 'stx', 'bus', 'cabA', 'flt1'], add: ['flt1'],
        text: T('في نقطة العطل يلمس الطور a الأرض، أو الشاشة المعدنية المؤرَّضة للكابل.', 'At the fault point phase a touches earth, or the earthed metallic screen of the cable.') },
      { id: 'earth', on: ['grid', 'stx', 'bus', 'cabA', 'flt1'], add: [], back: ['ret'], wait: ['sc.c5'],
        text: T('العودة، الجزء الأول: من نقطة العطل يعود التيار عبر الشاشة المعدنية للكابل والأرض إلى شبكة تأريض المحطة.', 'The return, first part: from the fault point the current returns through the metallic screen of the cable and the earth to the station earth grid.') },
      { id: 'ner', on: ['grid', 'stx', 'bus', 'cabA', 'flt1'], add: [], back: ['ret', 'ner'], wait: ['sc.c5'],
        text: T('العودة، الجزء الثاني: من شبكة التأريض عبر مقاومة تأريض التعادل (NER) إلى نقطة النجمة لمحوّل المحطة (نقطة التقاء ملفاته الثلاثة)، فتُغلق الدائرة. الـ NER على التوالي في هذا المسار، فتدخل 3R_N في Z_0 وتحدّ التيار. ويعود جزء صغير بدلًا من ذلك عبر سعة الأطوار السليمة إلى الأرض في بقية المغذّيات (C_0).', 'The return, second part: from the earth grid through the neutral earthing resistor (NER) to the star point of the station transformer (where its three windings meet), which closes the loop. The NER is in series in this path, so 3R_N enters Z_0 and limits the current. A small part returns instead through the capacitance to earth of the healthy phases of the other feeders (C_0).') },
    ],
  },
  3: {
    at: 'lv',
    gated: ['lvStar', 'lvRet'],
    steps: [
      { id: 'src', on: ['grid', 'stx', 'bus'], add: ['grid', 'stx', 'bus'], text: T('المصدر وقضيب 13.8 kV وقاطع المغذّي، كما في الشاشتين 1 و2.', 'The source, the 13.8 kV busbar and the feeder circuit-breaker, as on screens 1 and 2.') },
      { id: 'cable', on: ['grid', 'stx', 'bus', 'cabA', 'cabB', 'cabC'], add: ['cabA', 'cabB', 'cabC'], text: T('الكابل حتى وحدة RMU، بطول ℓ.', 'The cable up to the RMU, over the length ℓ.') },
      { id: 'rmu', on: ['grid', 'stx', 'bus', 'cabA', 'cabB', 'cabC', 'rmu'], add: ['rmu'],
        text: T('مخرج المحوّل في RMU (مفتاح بمصهر) يغذّي ملفّ الجهد المتوسط في محوّل التوزيع.', 'The transformer tee-off of the RMU (a fuse-switch) feeds the medium-voltage winding of the distribution transformer.') },
      { id: 'tx', on: ['grid', 'stx', 'bus', 'cabA', 'cabB', 'cabC', 'rmu', 'dtx'], add: ['dtx'],
        text: T('محوّل التوزيع Dyn11: ملفّ دلتا (D، ملفات موصولة في حلقة مغلقة) على 13.8 kV، وملفّ نجمة (y، ملفات تلتقي في نقطة واحدة) على 0.4 kV، ونقطة النجمة مُخرجة إلى طرف (n). ممانعته z_T تأتي على التوالي بعد z_Q وz_C.', 'The distribution transformer, Dyn11: a delta winding (D, windings joined in a closed ring) on 13.8 kV, a star winding (y, windings meeting at one point) on 0.4 kV, and the star point brought out to a terminal (n). Its impedance z_T follows z_Q and z_C in series.') },
      { id: 'lv3', on: ['grid', 'stx', 'bus', 'cabA', 'cabB', 'cabC', 'rmu', 'dtx', 'lv', 'lvBC', 'lvf3'], add: ['lv', 'lvBC', 'lvf3'],
        text: T('العطل الثلاثي عند أطراف 0.4 kV: الأطوار الثلاثة متصلة ببعضها، والمسار كله |z_Q + z_C + z_T|.', 'The three-phase fault at the 0.4 kV terminals: the three phases are joined to each other, and the path is the whole |z_Q + z_C + z_T|.') },
      // the 13.8 kV side still feeds this fault: drawn as "shown in the next step" until C10 says which phases (review r1 I-1)
      { id: 'lv1', on: ['dtx', 'lv', 'lvf1'], add: ['lv', 'lvf1'], back: ['lvRet', 'lvStar'], pend: ['grid', 'stx', 'bus', 'cabA', 'cabB', 'cabC', 'rmu'], wait: ['sc.c9'],
        text: T('عطل طور-أرض عند الأطراف: يعود التيار عبر الأرض والموصل المحايد إلى نقطة النجمة في المحوّل نفسه، وهي مؤرَّضة مباشرة بلا مقاومة. مسار التتابع الصفري هو ملفّ المحوّل وحده؛ المصدر وكابل 13.8 kV خارج هذا المسار. ويأتي التيار نفسه من المصدر عبر جهة 13.8 kV؛ كيف، في الخطوة التالية.', 'A phase-to-earth fault at the terminals: the current returns through the earth and the neutral conductor to the star point of the transformer itself, which is earthed directly, with no resistor. The zero-sequence path is the transformer winding alone; the source and the 13.8 kV cable are outside this path. The current itself still comes from the source through the 13.8 kV side; how, in the next step.') },
      { id: 'mv', on: ['grid', 'stx', 'bus', 'cabA', 'cabB', 'rmu', 'dtx', 'lv', 'lvf1'], add: ['cabA', 'cabB'], back: ['lvRet', 'lvStar'], wait: ['sc.c9', 'sc.c10'],
        text: T('على جهة 13.8 kV: التيار الصفري يدور داخل حلقة الدلتا ولا يخرج منها، فيرى مرحّل المغذّي تيارًا في طورين فقط، ولا يمرّ تيار في الـ NER ولا في أرض شبكة 13.8 kV (3I₀ = 0 هناك).', 'On the 13.8 kV side: the zero-sequence current circulates inside the delta ring and does not leave it, so the feeder relay sees current in two phases only, and no current flows in the NER or in the earth of the 13.8 kV network (3I₀ = 0 there).') },
    ],
  },
};

export const PATH_UI = {
  head: T('مسار تيار العطل', 'The fault-current path'),
  intro: T('من المصدر عبر المحوّل والكابل إلى العطل، ثم طريق العودة. امشِ فيه خطوة خطوة؛ الخطوات نفسها مكتوبة في القائمة تحت الرسم.', 'From the source through the transformer and the cable to the fault, then the way back. Walk it step by step; the same steps are written in the list under the drawing.'),
  next: T('الخطوة التالية', 'Next step'),
  prev: T('الخطوة السابقة', 'Previous step'),
  play: T('شغّل المسار', 'Play the path'),
  pause: T('أوقف', 'Pause'),
  again: T('من البداية', 'From the start'),
  stepOf: T('الخطوة {n} من {of}', 'Step {n} of {of}'),
  steps: T('الخطوات', 'The steps'),
  wait: T('تظهر هذه الخطوة بعد أن تجيب عن أسئلة الشاشة {n}.', 'This step shows once you have answered the questions of screen {n}.'),
  legendFwd: T('خط متصل: تيار العطل من المصدر إلى العطل', 'Solid line: the fault current from the source to the fault'),
  legendBack: T('خط متقطّع: طريق العودة', 'Dashed line: the way back'),
  legendPend: T('خط منقّط: يحمل هذا العطل أيضًا، ويُشرح في الخطوة التالية', 'Dotted line: also carries this fault, explained in the next step'),
  // part labels in the drawing (short; the list says the same in full)
  lbl: {
    grid: T('شبكة 132 kV', '132 kV grid'),
    stx: T('محوّل المحطة', 'Station transformer'),
    ner: T('NER', 'NER'),
    bus: T('قضيب 13.8 kV والقاطع', '13.8 kV bus, breaker'),
    cab: T('الكابل، ℓ', 'Cable, ℓ'),
    flt: T('العطل', 'Fault'),
    earth: T('الأرض', 'Earth'),
    rmu: T('RMU', 'RMU'),
    dtx: T('محوّل Dyn11', 'Dyn11 transformer'),
    lv: T('أطراف 0.4 kV', '0.4 kV terminals'),
  },
  src: T('المصادر: IEC 60909-0:2016 (حساب تيارات القصر في أنظمة التيار المتناوب ثلاثية الأطوار)؛ IEEE Std 142-2007 (تأريض أنظمة القدرة الصناعية والتجارية)؛ IEC 60076-1:2011 (محوّلات القدرة، رموز التوصيل مثل Dyn11).', 'Sources: IEC 60909-0:2016 (short-circuit currents in three-phase AC systems); IEEE Std 142-2007 (grounding of industrial and commercial power systems); IEC 60076-1:2011 (power transformers, connection symbols such as Dyn11).'),
};

/** Screen whose questions a step waits for (for the waiting line): the screen of its last waited item. */
const SCREEN_OF: Record<string, number> = { 'sc.c1': 1, 'sc.c5': 2, 'sc.c6': 2, 'sc.c9': 3, 'sc.c10': 3 };
export const waitScreen = (s: PathStep) => Math.max(0, ...(s.wait ?? []).map((i) => SCREEN_OF[i] ?? 0));
