import { TR } from '../data/constants';
import type { Canon } from '../data/constants';
import type { TxPartId, TxViewId } from '../three/tx/model';

/**
 * Text of «المعرض: محوّل التوزيع» (#/gallery/tx). Pure data in the page's lazy chunk; tests/unit/tx3d.test.ts checks
 * it. Arabic first; English mirrors it. Ratings are the game's 500 kVA unit with SEC 51-SDMS-04 values (`TR` chips).
 * Safety: the off-load tap changer is only ever described as operated de-energised, isolated, proved dead and
 * earthed, under the employer's rules (research/07, docs/labs/tx.md §0); never as live operation.
 */
export type Text = { ar: string; en: string };
const T = (ar: string, en: string): Text => ({ ar, en });

export const TX_UI = {
  title: T('المعرض: محوّل التوزيع', 'Gallery: the distribution transformer'),
  intro: T('محوّل توزيع عام مغمور بالزيت بتبريد طبيعي ONAN، ‏13.8 kV / 400 V بقدرة 500 kVA كما في بيانات اللعبة، بخزان تمدّد. دوّره، واقطع الخزان لترى القلب والملفّات والزيت، واختر جزءًا لتقرأ عنه وتنتقل إلى المختبر الذي يشرحه.',
    'A generic oil-immersed ONAN distribution transformer, 13.8 kV / 400 V and 500 kVA as in the game data, with a conservator. Turn it, cut the tank open to see the core, the windings and the oil, and pick a part to read about it and go to the lab that explains it.'),
  generic: T('نموذج عام، لا يمثّل تصميم أي مصنّع.', 'A generic model; it does not represent any manufacturer\'s design.'),
  safetyHead: T('السلامة: مبدّل الجهد بلا حمل', 'Safety: the off-load tap changer'),
  safety: T('لا يُدار مبدّل الجهد إلا والمحوّل مفصول عن الجهد من الجهتين، معزول، ومُتحقَّق من غياب الجهد فيه، ومؤرَّض، وفق قواعد جهة العمل ومن شخص مخوَّل. لا يعرض هذا المعرض تشغيله والمحوّل في الخدمة.',
    'The tap changer is operated only with the transformer de-energised on both sides, isolated, proved dead and earthed, by an authorised person under the employer\'s rules. This gallery never shows it operated in service.'),
  toField: T('الميدان: قواعد السلامة الخمس خطوةً خطوة', 'Field: the five safety rules, step by step'),
  exhibits: T('المعروضات', 'Exhibits'),
  exRmu: T('وحدة الحلقة الرئيسية (RMU)', 'Ring main unit (RMU)'),
  exTx: T('محوّل التوزيع', 'Distribution transformer'),
  keys: T('محوّل التوزيع ثلاثي الأبعاد. الأسهم تدوّر المنظر، وShift مع الأسهم تحرّكه، و+ و− للتقريب، وHome للمنظر الأول، والأرقام 1 إلى 4 للمناظر الجاهزة.',
    '3D distribution transformer. Arrow keys rotate the view, Shift+arrows move it, + and − zoom, Home returns to the first view, number keys 1 to 4 pick the preset views.'),
  caption: T('أجزاء محوّل التوزيع', 'Parts of the distribution transformer'),
  loading3d: T('يجري تحميل المجسّم…', 'Loading the model…'),
  noGl: T('العرض ثلاثي الأبعاد غير متاح على هذا الجهاز. قائمة الأجزاء وجدولها أدناه فيهما كل الشرح.', '3D is not available on this device. The parts list and the parts table below carry all the explanations.'),
  views: T('المناظر', 'Views'),
  view: { front: T('أمامي', 'Front'), cut: T('مقطع', 'Cutaway'), top: T('الغطاء', 'Cover'), side: T('الجانب', 'Side') } satisfies Record<TxViewId, Text>,
  cut: T('القطع: أزِل جدار الخزان لترى الداخل', 'Cutaway: remove the tank wall to see inside'),
  cutSay: T('القطع', 'Cutaway'),
  viewSay: T('المنظر', 'View'),
  parts: T('الأجزاء', 'Parts'),
  partsHint: T('اختر جزءًا لترى شرحه. الأرقام نفسها على المجسّم.', 'Pick a part to read about it. The same numbers are on the model.'),
  table: T('جدول الأجزاء', 'Parts table'),
  head: [T('الجزء', 'Part'), T('الشرح', 'Explanation')],
  labs: T('في المختبر', 'In the lab'),
  sources: T('المصادر', 'Sources'),
  back: T('رجوع', 'Back'),
  // exploded view (D-102)
  exAxis: T('ترتفع الأجزاء الرئيسية على المحور الرأسي كما يُرفع الجزء الفعّال من الخزان: القلب، ثم الملفّان ينزلقان عن أعمدة القلب (في الواقع بعد فكّ النير العلوي)، ثم الغطاء بعوازله ومبدّل الجهد، ثم خزان التمدّد. المقطع يعود مغلقًا ما دامت الأجزاء متباعدة.', 'The main parts rise along the vertical axis, as the active part is lifted out of the tank: the core, then the two windings slide up off the core limbs (in practice after the top yoke is unstacked), then the cover with its bushings and the tap changer, then the conservator. The cutaway closes while the parts are apart.'),
};

/** The exploded view's groups, top to bottom when apart (names as in the glossary; D-102). */
export const TX_EX_NAMES: Record<'conservator' | 'cover' | 'hvWinding' | 'lvWinding' | 'core' | 'tank', Text> = {
  conservator: T('خزان التمدّد', 'Conservator'),
  cover: T('الغطاء مع العوازل (bushings) ومبدّل الجهد بلا حمل', 'Cover with the bushings and the off-circuit (de-energised) tap changer'),
  hvWinding: T('ملفّ الجهد المتوسط (الملفّ الخارجي)', 'Medium-voltage winding (the outer winding)'),
  lvWinding: T('ملفّ الجهد المنخفض (الملفّ الداخلي)', 'Low-voltage winding (the inner winding)'),
  core: T('القلب ذو الأعمدة الثلاثة', 'Three-limb core'),
  tank: T('الخزان بزعانفه، والزيت فيه، ولوحة البيانات وطرف التأريض', 'Tank with its fins, the oil in it, the rating plate and the earthing terminal'),
};

export type LabLink = { href: string; label: Text };
const LAB = {
  tx: { href: '#/lab/tx', label: T('مختبر المحوّل', 'Transformer lab') },
  load: { href: '#/lab/load', label: T('مختبر التحميل والحرارة', 'Loading and heat lab') },
  sc: { href: '#/lab/sc', label: T('مختبر القصر', 'Short-circuit lab') },
  earth: { href: '#/lab/earth', label: T('مختبر التأريض', 'Earthing lab') },
  field: { href: '#/field/isolate', label: T('الميدان: العزل والتأريض', 'Field: isolation and earthing') },
} satisfies Record<string, LabLink>;
export const TX_LAB_HREFS = Object.values(LAB).map((l) => l.href);

export interface TxPart { id: TxPartId; title: Text; body: Text; labs: LabLink[]; chips?: Canon<unknown>[] }

/** The parts, in the order of TX_SPOTS (the numbers on the model). */
export const TX_PARTS: TxPart[] = [
  { id: 'tank', title: T('الخزان وزعانف التبريد', 'Tank and cooling fins'),
    body: T('خزان فولاذي مملوء بالزيت. جدرانه مموّجة (زعانف) تزيد مساحة سطحه: يصعد الزيت الساخن، ويبرد على الجدران، ثم يهبط، ويحمل الهواء الحرارة بالحمل الطبيعي. هذا هو التبريد ONAN (زيت طبيعي، هواء طبيعي): لا مراوح ولا مضخّات.',
      'A steel tank full of oil. Its corrugated walls (fins) add surface: hot oil rises, cools along the walls and sinks, and the air carries the heat away by natural convection. That is ONAN cooling (oil natural, air natural): no fans, no pumps.'),
    labs: [LAB.load] },
  { id: 'conservator', title: T('خزان التمدّد ومبيّن مستوى الزيت', 'Conservator and oil-level gauge'),
    body: T('يتمدّد الزيت حين يسخن وينكمش حين يبرد؛ يأخذ خزان التمدّد هذا الفرق، فيبقى الخزان الرئيسي ممتلئًا دائمًا. مبيّن المستوى على جانبه، والهواء الداخل إليه يمرّ عبر مجفّف (سيليكا جل) ليبقى الزيت جافًا. في المحوّل المُحكَم (Hermetic) لا خزان تمدّد: تتمدّد جدران الخزان المموّجة نفسها، أو تأخذ وسادة غاز التمدّد، حسب التصميم. هذا النموذج بخزان تمدّد.',
      'Oil expands when it warms and shrinks when it cools; the conservator takes the difference, so the main tank always stays full. The level gauge is on its side, and the air it breathes passes through a dehydrating breather (silica gel) to keep the oil dry. A hermetically sealed unit has no conservator: its corrugated walls flex instead, or a gas cushion takes up the expansion, depending on the design. This model has a conservator.'),
    labs: [LAB.load] },
  { id: 'oil', title: T('زيت المحوّل', 'Transformer oil'),
    body: T('زيت معدني يعزل الملفّات عن بعضها وعن الخزان، ويحمل حرارتها إلى الجدران. أسخن الزيت في الأعلى (الزيت العلوي)، وأسخن نقطة في الملفّ (النقطة الأسخن) أعلى منه بفرق؛ وعمر العزل الورقي يتبع حرارة النقطة الأسخن.',
      'Mineral oil insulates the windings from each other and from the tank, and carries their heat to the walls. The hottest oil is at the top (top oil); the hottest spot in the winding (the hot-spot) is hotter still by a gradient, and the life of the paper insulation follows the hot-spot temperature.'),
    labs: [LAB.load] },
  { id: 'hv', title: T('عوازل الجهد المتوسط (13.8 kV)', 'Medium-voltage bushings (13.8 kV)'),
    body: T('ثلاثة عوازل خزفية تُدخل الأطوار الثلاثة من الكابل أو الخط إلى الملفّ الابتدائي. حوافها المتتالية تطيل مسافة الزحف على السطح. ملفّ الجهد المتوسط موصول دلتا (D)، فلا محايد في هذه الجهة.',
      'Three porcelain bushings bring the three phases from the cable or line to the primary winding. Their sheds lengthen the creepage path over the surface. The medium-voltage winding is connected in delta (D), so there is no neutral on this side.'),
    labs: [LAB.tx] },
  { id: 'lv', title: T('عوازل الجهد المنخفض (400 V) والتعادل', 'Low-voltage bushings (400 V) and neutral'),
    body: T('أربعة عوازل أقصر: الأطوار الثلاثة a وb وc والتعادل n. الملفّ الثانوي موصول نجمة ونقطتها مُخرَجة (yn)، فيعطي 400 V بين الأطوار و230 V بين الطور والتعادل. مجموعة التوصيل Dyn11: جهد المنخفض يتقدّم على جهد المتوسط بزاوية 30°.',
      'Four shorter bushings: the three phases a, b, c and the neutral n. The secondary is connected in star with its star point brought out (yn), giving 400 V between phases and 230 V phase to neutral. Vector group Dyn11: the low voltage leads the medium voltage by 30°.'),
    labs: [LAB.tx], chips: [TR.vector] },
  { id: 'tap', title: T('مبدّل الجهد بلا حمل', 'Off-load tap changer'),
    body: T('مقبض بخمسة أوضاع يغيّر عدد لفّات الملفّ الابتدائي: ‎+5 % و‎+2.5 % و0 و‎−2.5 % و‎−5 % من الجهد المقنّن، ليقترب جهد المنخفض من 400 V حين يبقى جهد الشبكة مرتفعًا أو منخفضًا. لا يُدار إلا والمحوّل مفصول عن الجهد من الجهتين، ومعزول، ومُتحقَّق من غياب الجهد فيه، ومؤرَّض، وفق قواعد جهة العمل ومن شخص مخوَّل؛ ولا يُدار أبدًا والمحوّل في الخدمة. «بلا حمل» هنا تعني بلا جهد (de-energised في IEC 60214-1)، لا مجرد غياب الحمل.',
      'A five-position handle that changes the number of turns of the primary winding: +5 %, +2.5 %, 0, −2.5 % and −5 % of rated voltage, to bring the low voltage near 400 V when the network voltage stays high or low. It is operated only with the transformer de-energised on both sides, isolated, proved dead and earthed, by an authorised person under the employer\'s rules; never with the transformer in service. "Off-load" here means de-energised (the IEC 60214-1 term), not merely without load.'),
    labs: [LAB.tx, LAB.field], chips: [TR.taps] },
  { id: 'core', title: T('القلب ذو الأعمدة الثلاثة', 'Three-limb core'),
    body: T('رقائق رقيقة من فولاذ السيليكون معزولة عن بعضها، مكدّسة في ثلاثة أعمدة يحمل كلٌّ منها ملفَّي طور واحد، ويصلها نيران علوي وسفلي. يمرّ فيه الفيض المغناطيسي ما دام المحوّل موصولًا بالجهد، حتى بلا حمل؛ لذلك مفاقيد اللاحمل P0 موجودة طوال تلك المدة (0.75 kW حدًّا أقصى لوحدة 500 kVA).',
      'Thin, insulated sheets of silicon steel stacked into three limbs, each carrying the two windings of one phase, joined by a top and a bottom yoke. Flux flows in it whenever the transformer is energised, even with no load, so the no-load loss P0 is there all that time (0.75 kW at most for a 500 kVA unit).'),
    labs: [LAB.tx], chips: [TR.losses] },
  { id: 'lvWinding', title: T('ملفّ الجهد المنخفض', 'Low-voltage winding'),
    body: T('الملفّ الداخلي، الأقرب إلى القلب، لأن عزله عن القلب المؤرَّض أسهل: لفّات قليلة من موصّل غليظ (شرائح أو قضبان من النحاس أو الألمنيوم)، لأن تياره كبير: 722 A عند الحمل الكامل لوحدة 500 kVA (500 kVA/(√3 × 400 V)). مفاقيد الحمل Pk تتبع مربّع التيار وتسخّن الملفّات، وأسخن نقطة فيها تحدّد كم يمكن تحميل المحوّل.',
      'The inner winding, next to the core, because it is the easier one to insulate from the earthed core: few turns of a heavy conductor (copper or aluminium foil or strip), because its current is large: 722 A at full load for a 500 kVA unit (500 kVA/(√3 × 400 V)). The load loss Pk follows the square of the current and heats the windings, and their hottest spot sets how far the transformer can be loaded.'),
    labs: [LAB.tx, LAB.load] },
  { id: 'hvWinding', title: T('ملفّ الجهد المتوسط', 'Medium-voltage winding'),
    body: T('الملفّ الخارجي: لفّات كثيرة من سلك رفيع معزول، تيارها 20.9 A عند الحمل الكامل (500 kVA/(√3 × 13.8 kV))، وعليه مآخذ المبدّل. الفجوة بينه وبين ملفّ المنخفض يمرّ فيها أكثر الفيض المتسرّب، وعرضها يحدّد التسرّب المغناطيسي، أي ممانعة القصر uk (5 % لوحدة 500 kVA): هي التي تحدّ تيار القصر في جهة المنخفض، وتسبّب هبوط الجهد تحت الحمل.',
      'The outer winding: many turns of thin insulated wire, 20.9 A at full load (500 kVA/(√3 × 13.8 kV)), carrying the tap-changer\'s tappings. The gap between it and the low-voltage winding is where most of the leakage flux runs; its width sets that flux, that is the short-circuit impedance uk (5 % for a 500 kVA unit): it limits the short-circuit current on the low-voltage side and causes the voltage drop under load.'),
    labs: [LAB.sc, LAB.tx], chips: [TR.uk] },
  { id: 'plate', title: T('لوحة البيانات', 'Rating plate'),
    body: T('تجمع مقنّنات المحوّل: القدرة 500 kVA، والجهدين 13.8 kV / 400 V، ومجموعة التوصيل Dyn11، وممانعة القصر uk، والتبريد ONAN، وأوضاع المبدّل، والتردّد 60 Hz. لوحة هذا النموذج عامة، ومكتوب عليها ذلك.',
      'It carries the ratings: 500 kVA, 13.8 kV / 400 V, vector group Dyn11, short-circuit impedance uk, ONAN cooling, the tap positions and 60 Hz. This model\'s plate is generic and says so.'),
    labs: [LAB.tx, LAB.sc], chips: [TR.ur] },
  { id: 'earth', title: T('طرف تأريض الخزان', 'Tank earthing terminal'),
    body: T('مسمار تأريض على الخزان يُربط بشبكة تأريض المحطة، فيبقى جسم المحوّل قريبًا من جهد الأرض إذا لمس جزء حيّ الخزان (يرتفع بمقدار تيار العطل في مقاومة شبكة التأريض، وفقط ما دام تيار العطل يسري)، ويجد تيار العطل طريقه فتعمل الحماية. محايد المنخفض يُؤرَّض أيضًا وفق نظام التأريض المعتمد.',
      'An earthing stud on the tank, bonded to the substation earth grid, so the tank is held near earth potential if a live part touches it (it rises by the fault current times the earth-grid resistance, and only while the fault current flows) and the fault current has a path that makes the protection operate. The low-voltage neutral is earthed too, by the approved earthing system.'),
    labs: [LAB.earth] },
];

export const TX_SOURCES: Text[] = [
  T('مواصفة SEC العامة 51-SDMS-04: المقنّنات، وأوضاع المبدّل الخمسة (الجدول 5)، ومجموعة التوصيل Dyn11، وممانعة القصر، وحدود المفاقيد (الجدول 3).', 'SEC public specification 51-SDMS-04: ratings, the five tap positions (Table 5), vector group Dyn11, short-circuit impedance and loss limits (Table 3).'),
  T('IEC 60076-1 (محوّلات القدرة: عام، ولوحة البيانات) و IEC 60076-2 (ارتفاع الحرارة ورموز التبريد مثل ONAN).', 'IEC 60076-1 (power transformers: general, rating plate) and IEC 60076-2 (temperature rise, cooling codes such as ONAN).'),
  T('IEC 60076-7 (دليل التحميل: الزيت العلوي والنقطة الأسخن والتقادم)، كما في مختبر التحميل.', 'IEC 60076-7 (loading guide: top oil, hot-spot, ageing), as in the loading lab.'),
  T('IEC 60214-1 (مبدّلات الجهد: المبدّل بلا جهد يُدار والمحوّل مفصول).', 'IEC 60214-1 (tap changers: a de-energised tap changer is operated with the transformer de-energised).'),
];
