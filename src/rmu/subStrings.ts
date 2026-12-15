import { SC, TR, LD, EA } from '../data/constants';
import type { Canon } from '../data/constants';
import { CB3D } from '../data/cables';
import { SUB } from '../data/substation';
import type { FlowStep, SubPartId, SubViewId } from '../three/sub/model';

/**
 * Text of «المعرض: محطة التوزيع المدمجة» (#/gallery/substation, D-080). Pure data in the page's lazy chunk;
 * tests/unit/sub3d.test.ts checks it. Arabic first; English mirrors it. The facts come from SEC's public documents
 * re-read 2026-12-10 (src/data/substation.ts): DPS 2004 §3.7.1 (package unit = RMU + transformer + LV board),
 * 56-SDMS-07C (2020, unit substation), 32-SDMS-01 Rev.03 (RMU, interlocks); transformer, loading and earthing values
 * reuse the labs' canonical values. What is drawn or general practice says so, with its chip.
 * Safety: no live MV compartment is ever opened; work only under the switching schedule with isolation, proving dead
 * and earthing by an authorised person. Terms: docs/terms.md §B10 and §B14.
 */
export type Text = { ar: string; en: string };
const T = (ar: string, en: string): Text => ({ ar, en });

export const SUB_UI = {
  title: T('المعرض: محطة التوزيع المدمجة', 'Gallery: the package substation'),
  intro: T('محطة توزيع مدمجة على قاعدة خرسانية، من النوع الذي يغذّي حيًّا سكنيًّا من حلقة 13.8 kV: حجرة للجهد المتوسط فيها وحدة الحلقة الرئيسية، وحجرة للمحوّل، وحجرة للوحة الجهد المنخفض التي تخرج منها المغذّيات إلى الشوارع. افتح الأبواب، وشغّل مسار القدرة، واختر جزءًا لتقرأ عنه وتنتقل إلى المختبر أو المعروض الذي يشرحه.',
    'A package substation on a concrete plinth, the kind that feeds a residential district from the 13.8 kV ring: an MV compartment with the ring main unit, a transformer compartment, and an LV compartment whose board sends feeders out under the streets. Open the doors, turn on the power flow, and pick a part to read about it and go to the lab or exhibit that explains it.'),
  generic: T('نموذج عام، لا يمثّل تصميم أي مصنّع.', 'A generic model; it does not represent any manufacturer\'s design.'),
  safetyHead: T('السلامة: لا تُفتح حجرة جهد متوسط حيّة أبدًا', 'Safety: never open a live MV compartment'),
  safety: T('لا يفتح حجرة الجهد المتوسط إلا شخص مخوَّل، وفق برنامج التبديل، وبعد أن تُعزل الدائرة، ويُتحقَّق من غياب الجهد فيها، وتُؤرَّض؛ والأقفال الميكانيكية تفرض جزءًا من ذلك لا كلّه. لا تُفتح حجرة جهد متوسط حيّة، ولا يُمدّ إليها يد، ولا يُعمل فيها. ولوحة الجهد المنخفض حيّة من المحوّل، وقد تُغذّى من مصدر آخر: مولّد متنقّل يُوصل بقضبانها، أو من جهة المغذّيات (ألواح شمسية أو مولّدات المشتركين). الأبواب التي تُفتح في هذا المجسّم منظر تعليمي، لا إجراء عمل.',
    'Only an authorised person opens an MV compartment, under the switching schedule, after the circuit is isolated, proved dead and earthed; the interlocks enforce part of this, not all of it. A live MV compartment is never opened, reached into or worked in. The LV board is live from the transformer and can be fed from another source: a mobile generator connected to its busbars, or from the feeder side (rooftop PV, customers\' generators). The doors that open on this model are a teaching view, not a work procedure.'),
  toField: T('الميدان: قواعد السلامة الخمس خطوةً خطوة', 'Field: the five safety rules, step by step'),
  exhibits: T('المعروضات', 'Exhibits'),
  keys: T('محطة توزيع مدمجة ثلاثية الأبعاد. الأسهم تدوّر المنظر، وShift مع الأسهم تحرّكه، و+ و− للتقريب، وHome للمنظر الأول، والأرقام 1 إلى 4 للمناظر الجاهزة.',
    '3D package substation. Arrow keys rotate the view, Shift+arrows move it, + and − zoom, Home returns to the first view, number keys 1 to 4 pick the preset views.'),
  caption: T('أجزاء محطة التوزيع المدمجة', 'Parts of the package substation'),
  loading3d: T('يجري تحميل المجسّم…', 'Loading the model…'),
  noGl: T('العرض ثلاثي الأبعاد غير متاح على هذا الجهاز. قائمة الأجزاء وجدولها ومسار القدرة أدناه فيها كل الشرح.', '3D is not available on this device. The parts list, the parts table and the power-flow steps below carry all the explanations.'),
  views: T('المناظر', 'Views'),
  view: { front: T('عام', 'Overview'), mv: T('الجهد المتوسط', 'MV'), tx: T('المحوّل', 'Transformer'), lv: T('الجهد المنخفض', 'LV') } satisfies Record<SubViewId, Text>,
  doors: T('الأبواب مفتوحة', 'Doors open'),
  flow: T('مسار القدرة', 'Power flow'),
  doorsSay: T('الأبواب', 'Doors'), open: T('مفتوحة', 'open'), shut: T('مغلقة', 'closed'),
  flowSay: T('مسار القدرة', 'Power flow'), on: T('ظاهر', 'shown'), off: T('مخفي', 'hidden'),
  viewSay: T('المنظر', 'View'),
  parts: T('الأجزاء', 'Parts'),
  partsHint: T('اختر جزءًا لترى شرحه. الأرقام نفسها على المجسّم؛ ما في الداخل يظهر حين تُفتح الأبواب.', 'Pick a part to read about it. The same numbers are on the model; the inside ones show when the doors are open.'),
  dims: T('الحجرات والمقاسات والأشكال مرسومة للتعليم (نموذج عام). الحقائق في البطاقات من مواصفات SEC المنشورة، ومصدر كل منها عليها.',
    'Compartments, sizes and shapes are drawn for teaching (a generic model). The facts in the cards come from SEC\'s public specifications, each cited on its card.'),
  table: T('جدول الأجزاء', 'Parts table'),
  head: [T('الجزء', 'Part'), T('الخلاصة', 'Key facts'), T('الشرح', 'Explanation')],
  labs: T('في المختبر والمعرض', 'In the labs and the gallery'),
  sources: T('المصادر', 'Sources'),
  flowHead: T('كيف تمرّ القدرة فيها', 'How power flows through it'),
  flowHint: T('شغّل «مسار القدرة» ليُرسم المسار عبر المعدّات: دافئ اللون للجهد 13.8 kV، وبارد للجهد 400 V.', 'Turn on "Power flow" to draw the path through the equipment: warm for 13.8 kV, cool for 400 V.'),
};

/** The five steps of the flow overlay, in the order of FLOW_STEPS. */
export const FLOW_TEXT: Record<FlowStep, Text> = {
  ring: T('الحلقة الداخلة: يصل 13.8 kV على كابل الحلقة من المحطة السابقة (أو من الطرف الآخر للحلقة بعد التبديل).', 'Ring in: 13.8 kV arrives on the ring cable from the previous substation (or from the other end of the ring, after switching).'),
  rmu: T('وحدة الحلقة الرئيسية: عبر مفتاح حلقة إلى قضيب التوزيع، ثم إلى المحطة التالية عبر مفتاح الحلقة الآخر، وإلى قاطع التفرّع.', 'RMU: through a ring switch to the busbar, on to the next substation through the other ring switch, and to the tee-off breaker.'),
  tx: T('المحوّل: كابل التفرّع يغذّي ملفّ الجهد المتوسط، فيصير 13.8 kV إلى 400/230 V.', 'Transformer: the tee-off cable feeds the MV winding; 13.8 kV becomes 400/230 V.'),
  lv: T('لوحة الجهد المنخفض: القاطع الرئيسي، ثم قضبان التوزيع.', 'LV board: the main (incoming) breaker, then the busbars.'),
  feeders: T('المغذّيات: القواطع العلبية الخارجة، ثم كابلات الجهد المنخفض تحت الشارع إلى خزائن التوزيع، ومنها إلى البيوت.', 'Feeders: the outgoing MCCBs, then LV cables under the street to the distribution cabinets and on to the homes.'),
};

export type LabLink = { href: string; label: Text };
const LAB = {
  rmuEx: { href: '#/gallery/rmu', label: T('المعرض: وحدة الحلقة الرئيسية وأقفالها', 'Gallery: the ring main unit and its interlocks') },
  ilock: { href: '#/lab/ilock', label: T('مختبر التعشيق: الأقفال والمفاتيح ومنطق الحجب', 'Interlocking lab: locks, keys and blocking logic') },
  txEx: { href: '#/gallery/tx', label: T('المعرض: محوّل التوزيع بمقطع', 'Gallery: the distribution transformer cutaway') },
  cableEx: { href: '#/gallery/cable', label: T('المعرض: كابل الجهد المتوسط', 'Gallery: the medium-voltage cable') },
  field: { href: '#/field/isolate', label: T('الميدان: العزل والتأريض خطوةً خطوة', 'Field: isolation and earthing, step by step') },
  rel: { href: '#/lab/rel', label: T('مختبر الموثوقية: الحلقة المفتوحة وعزل العطل وإعادة التغذية (FLISR)', 'Reliability lab: the open ring, fault isolation and restoration (FLISR)') },
  tx: { href: '#/lab/tx', label: T('مختبر المحوّل: النسبة والمعاوقة وDyn11', 'Transformer lab: ratio, impedance, Dyn11') },
  load: { href: '#/lab/load', label: T('مختبر التحميل: حرارة المحوّل في الصيف', 'Loading lab: transformer heat in summer') },
  cable: { href: '#/lab/cable', label: T('مختبر الكابل: السعة وهبوط الجهد والقصر', 'Cable lab: rating, voltage drop, fault withstand') },
  earth: { href: '#/lab/earth', label: T('مختبر التأريض: قطب المحطة وارتفاع جهد الأرض والجهد المنقول', 'Earthing lab: the substation electrode, earth potential rise, transferred potential') },
  pv: { href: '#/lab/pv', label: T('مختبر الطاقة الشمسية: الجهد على مغذّي الجهد المنخفض والسريان العكسي للقدرة', 'Solar lab: LV feeder voltage and reverse flow') },
  sc: { href: '#/lab/sc', label: T('مختبر القصر: تيار العطل', 'Short-circuit lab: fault current') },
} satisfies Record<string, LabLink>;
export const SUB_LAB_HREFS = Object.values(LAB).map((l) => l.href);

export interface SubPart { id: SubPartId; title: Text; size: Text; body: Text; labs: LabLink[]; chips: Canon<unknown>[] }

/** The parts, in the order of SUB_SPOTS (the numbers on the model). */
export const SUB_PARTS: SubPart[] = [
  { id: 'enclosure', title: T('الغلاف والقاعدة', 'Enclosure and plinth'),
    size: T('فولاذ مجلفن، رمادي فاتح (RAL 7035 في مواصفات SEC)؛ مرسوم 3.2 × 1.5 × 2.0 m (تقريبي: مقاس المجسّم، لا مواصفة)', 'galvanised steel, light grey (RAL 7035 in SEC\'s specs); drawn 3.2 × 1.5 × 2.0 m (approximate: the model\'s size, not a specification)'),
    body: T('غلاف خارجي مقاوم للطقس من صفائح الفولاذ المجلفن (ومن البوليستر المقوّى بالألياف الزجاجية GRP في تصاميم مصنّعين آخرين)، بسقف يصرف الماء، على قاعدة خرسانية. ثلاث حجرات، لكلّ منها أبواب مقفلة، تفصل الجهد المتوسط والمحوّل والجهد المنخفض، فيُوصل إلى كل جزء من بابه. مواصفة SEC للمحطة الموحّدة (2020) تطلب فولاذًا مجلفنًا لا يقلّ عن 3 mm (أو ألمنيوم-زنك 2 mm)، وسقفًا يصرف الماء، واللون RAL 7035؛ وتحدّ المحطة الموحّدة 500 kVA (المحوّل ولوحة الجهد المنخفض، دون وحدة الحلقة) بـ 1800 × 1500 × 2200 mm. هذا المجسّم يضمّ وحدة الحلقة أيضًا كما في المحطة المدمجة التي يصفها معيار التخطيط، فهو مرسوم أطول. اللافتات على الأبواب تحذير عام؛ ولافتات SEC نفسها حمراء عليها جمجمة وعظمتان، بالعربية والإنجليزية.',
      'An outdoor, weatherproof enclosure of galvanised sheet steel (glass-reinforced polyester, GRP, in other makers\' designs) with a watershed roof, on a concrete plinth. Three compartments, each behind its own locked doors, keep MV, transformer and LV apart, so each part is reached through its own door. SEC\'s unit-substation specification (2020) asks for galvanised steel of at least 3 mm (or 2 mm Alu-zinc), a watershed top and RAL 7035, and limits a 500 kVA unit substation (transformer and LV panel, without the RMU) to 1800 × 1500 × 2200 mm. This model also houses the RMU, as the planning standard\'s package unit does, so it is drawn longer. The signs on the doors are a generic warning; SEC\'s own plates are red with a skull and crossbones, in Arabic and English.'),
    labs: [LAB.field], chips: [SUB.unit, SUB.dps, SUB.drawn] },
  { id: 'ringIn', title: T('كابلا الحلقة: الداخل والخارج (13.8 kV)', 'Ring cables in and out (13.8 kV)'),
    size: T('كابلان 3 × 300 mm² ألمنيوم XLPE من الحلقة المفتوحة', 'two 3 × 300 mm² Al XLPE cables of the open ring'),
    body: T('مغذّيات الحي 13.8 kV حلقة مفتوحة بين محطتي تحويل، تُشغَّل شعاعيًّا بنقطة فتح عادية (NOP) في مكان ما من الحلقة. في كل محطة توزيع على الحلقة وحدة حلقة رئيسية: كابل يدخل من المحطة السابقة، وكابل يخرج إلى التالية. ولأن لكل مقطع كابل مفتاحًا عند طرفيه، يمكن عزل المقطع المعطوب وإعادة التغذية إلى الباقي من الطرف الآخر للحلقة. يدخل الكابلان هنا من فتحات في الجدار الخلفي للقاعدة (مرسوم)، ويصعدان إلى حجرات الكابلات في وحدة الحلقة.',
      'The district\'s 13.8 kV feeders run as an open ring between two grid stations, operated radially with a normally open point (NOP) somewhere on the loop. Every distribution substation on the ring has a ring main unit: one cable comes in from the previous substation and one goes on to the next. Because each cable section has a switch at both ends, a faulted section can be isolated and the rest supplied again from the other end of the ring. Here the two cables enter through ducts in the plinth\'s back wall (drawn) and rise into the RMU\'s cable compartments.'),
    labs: [LAB.rel, LAB.cableEx, LAB.cable], chips: [SUB.ring] },
  { id: 'rmu', title: T('وحدة الحلقة الرئيسية (RMU)', 'Ring main unit (RMU)'),
    size: T('مفتاحا حلقة وقاطع تفرّع؛ 17.5 kV، 21 kA لمدة 1 s', 'two ring switches and a circuit-breaker tee-off; 17.5 kV, 21 kA for 1 s'),
    body: T('في حجرة الجهد المتوسط وحدة الحلقة الرئيسية: مفتاحا فصل حمل للحلقة (داخل وخارج) وقاطع للتفرّع إلى المحوّل، في خزان SF6 واحد محكم. لكل مفتاح ثلاثة أوضاع: مغلق، ومفتوح، ومؤرَّض. هذا نموذج معروض وحدة الحلقة بحجم أصغر، في الخدمة: المفاتيح الثلاثة مغلقة ومؤشّرات وجود الجهد مضاءة. مواصفة SEC الحالية للمحطة الموحّدة لا تضمّ وحدة الحلقة إليها (تركّبها SEC بجانبها على قاعدة مستقلة في المخططات السكنية)، ومعيار التخطيط 2004 يصف المحطة المدمجة بوحدة الحلقة والمحوّل ولوحة الجهد المنخفض معًا. والترتيبان يغذّيان الحي بالطريقة نفسها.',
      'The MV compartment holds the ring main unit: two load-break switches for the ring (in and out) and a circuit breaker for the tee-off to the transformer, in one sealed SF6 tank. Each switch has three positions: closed, open and earthed. This is the RMU exhibit\'s model at a smaller scale, in service: all three closed and the voltage-presence lamps lit. SEC\'s current unit-substation specification leaves the RMU out of the unit (SEC installs it beside it, on its own foundation, in residential layouts); the 2004 planning standard describes the package unit with RMU, transformer and LV board together. Both arrangements feed the district the same way.'),
    labs: [LAB.rmuEx, LAB.field, LAB.rel], chips: [SUB.rmu, SC.rmuRating, SUB.unit, SUB.layout, SUB.dps] },
  { id: 'interlock', title: T('أبواب الجهد المتوسط والأقفال الميكانيكية', 'MV doors and interlocks'),
    size: T('غطاء حجرة الكابل لا يُفتح إلا والمفتاح مؤرَّض (SEC)؛ قفل الباب الخارجي في تصاميم مصنّعين (ليس في مواصفة SEC)', 'cable box opens only with its switch earthed (SEC); the outer door is keyed in makers\' designs (not in SEC\'s specification)'),
    body: T('الأقفال الميكانيكية تمنع التشغيل الخاطئ. مواصفة SEC لوحدة الحلقة تجعل فتح صندوق نهايات الكابل مستحيلًا ما لم يكن مفتاح الحلقة أو التفرّع المرتبط به في وضع التأريض، وتمنع الإغلاق والغطاء مفتوح، وتمنع الانتقال مباشرة بين «مغلق» و«تأريض» في الاتجاهين. وفي تصاميم مصنّعين للمحطات المدمجة يُربط باب الجهد المتوسط الخارجي أيضًا بمفتاح التأريض، فلا يُفتح إلا بعد تأريض الدائرة؛ أما وثائق SEC التي قرأناها فتطلب أبوابًا تُقفل وحلقة لقفل خارجي فقط، فيعدّ هذا النموذج قفل الباب ممارسة شائعة لا قاعدة. القفل الميكانيكي حاجز أخير، لا إذن بالعمل: العمل يبقى وفق برنامج التبديل، بالعزل والتحقّق من غياب الجهد والتأريض، من شخص مخوَّل.',
      'Interlocks stop wrong operations. SEC\'s RMU specification makes it impossible to open a cable termination box unless the associated ring switch or tee-off is in the Earth position, blocks switching ON with that cover open, and blocks going directly between ON and Earth, either way. Makers\' package-substation designs can also key the outer MV door to the earthing switch, so the door opens only once the circuit is earthed; the SEC documents read here ask only for lockable doors and a padlock hasp, so this model treats the door interlock as common practice, not a rule. An interlock is a last barrier, not a permission to work: work still follows the switching schedule, with isolation, proving dead and earthing, by an authorised person.'),
    labs: [LAB.field, LAB.rmuEx, LAB.ilock], chips: [SUB.boxInterlock, SUB.doorInterlock] },
  { id: 'teeOff', title: T('كابل التفرّع وصندوق كابل المحوّل', 'Tee-off cable and the transformer\'s MV cable box'),
    size: T('من تفرّع وحدة الحلقة إلى عوازل الجهد المتوسط في صندوق على جانب الخزان', 'from the RMU\'s tee-off to the MV bushings in a box on the side of the tank'),
    body: T('التفرّع يغذّي المحوّل: كابل جهد متوسط قصير ينزل من وحدة القاطع في وحدة الحلقة إلى الخندق، ثم يصعد إلى صندوق كابل على جانب المحوّل حيث يُنهى على عوازل الجهد المتوسط. في المحطة الموحّدة عند SEC تقع هذه العوازل في صندوق نهايات على أحد جانبي المحوّل، بدرجة حماية IP-54، وفي أسفله منفذ لغازات القوس الداخلي. قاطع التفرّع يزيل أعطال المحوّل وكابله دون أن يمسّ الحلقة. كان التفرّع في وحدة الحلقة للمحطة المدمجة في معيار 2004 مفتاحًا بمصهر، وتستعمل مواصفة وحدة الحلقة 2022 قاطعًا.',
      'The tee-off feeds the transformer: a short MV cable runs from the RMU\'s circuit-breaker unit down into the trench and up into a cable box on the side of the transformer, where it is terminated on the MV bushings. In SEC\'s unit substation these bushings sit in a termination box on one side of the transformer, IP-54, with an escape for internal-arc gases at its bottom. The tee-off breaker clears faults in the transformer and its cable without disturbing the ring. The 2004 standard\'s package unit had a fuse-switch tee-off on its RMU; the 2022 RMU specification uses a circuit breaker.'),
    labs: [LAB.rmuEx, LAB.txEx, LAB.sc], chips: [SUB.unit, SUB.rmu] },
  { id: 'transformer', title: T('محوّل التوزيع 13.8 kV / 400 V', 'Distribution transformer, 13.8 kV / 400 V'),
    size: T('500 kVA، Dyn11، uk 5 % (SEC 51-SDMS-04)؛ الخزان مرسوم محكمًا', '500 kVA, Dyn11, uk 5 % (SEC 51-SDMS-04); tank drawn hermetic'),
    body: T('قلب المحطة: محوّل ثلاثي الأطوار مغمور بالزيت، تبريده ONAN (زيت طبيعي وهواء طبيعي)، من 13.8 kV إلى 400/230 V، بمجموعة توصيل Dyn11 (تُخرَج نقطة نجمة ملفّ الجهد المنخفض طرفَ تعادل وتُؤرَّض). المحطات المدمجة عند SEC بقدرات 500 و1000 و1500 kVA؛ وهذا مرسوم 500 kVA بمعاوقة uk 5 %. وقد تستعمل المحطات المدمجة أيضًا خزانًا مموّجًا محكمًا بلا خزان تمدّد؛ ومعروض المحوّل يُظهر وحدة بخزان تمدّد وما بداخلها. ومواصفة SEC للمحطة الموحّدة تطلب أن تُقرأ مبيّنات الزيت ويُدار مقبض مغيّر الجهد من حجرة الجهد المنخفض (دون حمل: لا يُدار إلا والمحوّل مفصول عن الجهد، وفق برنامج التبديل).',
      'The heart of the substation: a three-phase oil-immersed transformer, ONAN (oil natural, air natural), 13.8 kV to 400/230 V, vector group Dyn11 (the LV star point is brought out as the neutral and earthed). SEC\'s package units come in 500, 1000 and 1500 kVA; this one is drawn as 500 kVA with uk 5 %. Compact units can also use a hermetically sealed corrugated tank with no conservator; the transformer exhibit shows a conservator unit and its insides. SEC\'s unit-substation specification asks for the oil indicators to be read, and the off-load tap-changer knob turned, from the LV compartment (off-load: turned only with the transformer de-energised, under the switching schedule).'),
    labs: [LAB.txEx, LAB.tx, LAB.load], chips: [TR.ur, TR.vector, TR.uk, SUB.dps, SUB.unit, SUB.drawn] },
  { id: 'louvres', title: T('فتحات التهوية', 'Ventilation louvres'),
    size: T('فتحات مغطّاة بشبكة؛ الغلاف يزيد ارتفاع حرارة الزيت العلوي 7.5 K (500 kVA، IEC 60076-7)', 'screened openings; the enclosure adds 7.5 K to the top-oil rise (500 kVA, IEC 60076-7)'),
    body: T('مفاقيد المحوّل تخرج حرارةً: حتى 0.75 kW مفاقيد اللاحمل، وحتى 4.7 kW مفاقيد الحمل عند التيار المقنّن، حدود SEC القصوى لمحوّل 500 kVA. في التصميم المرسوم تُدخل فتحات منخفضة في الأبواب الهواء البارد، وفتحات عالية يخرج منها الهواء الساخن، فيجري الهواء في الحجرة وحده. تطلب SEC تغطية الفتحات بشبكة مزدوجة من الفولاذ المجلفن تمنع القوارض والحشرات. ومع ذلك يبقى المحوّل في الغلاف أسخن منه في الهواء الطلق: يعطي IEC 60076-7 للمحوّل 500 kVA وحده في غلاف 15 K، يُضاف نصفها 7.5 K إلى حرارة المحيط للزيت العلوي، كما يفعل مختبر التحميل في يوم من يوليو في الرياض. أبقِ الفتحات خالية من الرمل والغبار.',
      'The transformer\'s losses leave as heat: up to 0.75 kW at no load and up to 4.7 kW of load loss at rated current, SEC\'s maxima for a 500 kVA unit. In the design drawn here, louvres low on the doors let cool air in and louvres high up let warm air out, so air flows through the compartment by itself. SEC asks for the openings to be screened with galvanised double steel mesh against vermin. Even so, a transformer in an enclosure runs hotter than in open air: IEC 60076-7 gives 15 K for one 500 kVA unit in a kiosk, half of which, 7.5 K, is added to the ambient for the top oil, as the loading lab does on a July day in Riyadh. Keep the louvres clear of sand and dust.'),
    labs: [LAB.load, LAB.txEx], chips: [TR.losses, LD.kiosk, SUB.unit, SUB.drawn] },
  { id: 'lvIncomer', title: T('لوحة الجهد المنخفض: القاطع الرئيسي والقضبان', 'LV board: main breaker and busbars'),
    size: T('قاطع رئيسي 800 A لمحوّل 500 kVA (بترتيب جدول بيانات SEC)؛ قضبان L1 L2 L3 N', 'main circuit breaker 800 A for 500 kVA (in the order of SEC\'s data schedule); busbars L1 L2 L3 N'),
    body: T('أطراف الجهد المنخفض في المحوّل تغذّي لوحة التوزيع عبر القاطع الرئيسي الوارد. جدول بيانات SEC (2020) يذكر قواطع رئيسية 800 و1600 و2500 A، بترتيب القدرات 500 و1000 و1500 kVA؛ وتيار 500 kVA عند 400 V هو 722 A (500 kVA/(√3 × 400 V)). خلفه قضبان التوزيع للأطوار الثلاثة والتعادل (من الألمنيوم في مواصفة 2020) تنقل القدرة إلى المخارج. ولوحة الجهد المنخفض هي حيث تلتقي الشبكة بالطاقة الشمسية على الأسطح: في الظهيرة قد تدفع الألواح على البيوت قدرةً عائدة عبر المغذّيات إلى القضبان، وإن زادت على الحمل المحلي فعبر المحوّل إلى جهة 13.8 kV (السريان العكسي للقدرة)، ويرتفع الجهد على شبكة الجهد المنخفض.',
      'The transformer\'s LV terminals feed the distribution board through the main incoming breaker. SEC\'s data schedule (2020) lists main breakers of 800, 1600 and 2500 A, in the order of the 500, 1000 and 1500 kVA ratings; 500 kVA at 400 V is 722 A (500 kVA/(√3 × 400 V)). Behind it, busbars for the three phases and the neutral (aluminium in the 2020 specification) carry the power to the outgoing ways. The LV board is where the network meets rooftop solar: at midday, PV on the houses can push power back along the feeders into the busbars and, beyond the local load, back through the transformer to the 13.8 kV side (reverse flow), and the LV voltage rises.'),
    labs: [LAB.pv, LAB.load], chips: [SUB.unit, TR.ur] },
  { id: 'lvFeeders', title: T('مغذّيات الجهد المنخفض الخارجة', 'Outgoing LV feeders'),
    size: T('8 قواطع علبية 300 A لمحوّل 500 kVA (بترتيب جدول بيانات SEC 2020؛ ومعيار 2004 §3.7.1(c): 8 مغذّيات)', '8 outgoing 300 A MCCBs for 500 kVA (in the order of SEC\'s 2020 data schedule; 2004 standard §3.7.1(c): 8 feeders)'),
    body: T('كل مخرج قاطع علبي (MCCB) 300 A، بين مراكزها 150 mm في مواصفة SEC 2020 (ولوحات أخرى تستعمل مخارج بمصاهر بدلها). يغذّي كل مخرج كابل جهد منخفض واحدًا، 300 mm² ألمنيوم XLPE في معيار التخطيط، تحت الشارع إلى خزانة توزيع (بين قطعتي أرض في معيار التخطيط)، ومنها كابلات 185 أو 70 mm² إلى عدادات المشتركين. تذكر المواصفة 8 و12 و14 وحدة توزيع للقدرات الثلاث، وكان معيار 2004 يذكر للوحدة المدمجة 6 أو 8 مخارج (كما طُبع: 6/8) لقدرة 500 kVA، و8/12 و8/16 للقدرتين الأخريين، ويقرن جدوله 500 kVA بـ 8 مغذّيات. ومع الألواح الشمسية تحمل المغذّيات نفسها قدرةً عائدة نحو اللوحة في الظهيرة.',
      'Each outgoing way is a 300 A moulded-case circuit breaker (MCCB), at 150 mm centres in SEC\'s 2020 specification (other boards use fuse-ways instead). Each feeds one LV cable, 300 mm² aluminium XLPE in the planning standard, under the street to a distribution cabinet (between two plots in the planning standard), and from there 185 or 70 mm² cables go to the customers\' meters. The specification lists 8, 12 and 14 distribution units for the three sizes; the 2004 standard printed 6/8 (6 or 8), 8/12 and 8/16 outlets for its package units, and pairs 500 kVA with 8 feeders in its transformer table. With rooftop PV, the same feeders carry power back toward the board at midday.'),
    labs: [LAB.pv, LAB.load], chips: [SUB.unit, SUB.dps, SUB.lvCable, SUB.drawn] },
  { id: 'earthing', title: T('التأريض: مجمّع التأريض والقطب', 'Earthing: earth bar and electrode'),
    size: T('مجمّع تأريض رئيسي؛ أربعة قضبان على الأقل، كلٌّ 16 mm × 2.4 m، بينها 4 m على الأقل (SEC)؛ الهدف R ≤ 5 Ω', 'main earth bar; electrodes ≥ 4 rods 16 mm × 2.4 m, ≥ 4 m apart (SEC); target R ≤ 5 Ω'),
    body: T('كل جزء معدني قد يصير حيًّا في عطل (الغلاف، والأبواب، وخزان المحوّل، وهيكل وحدة الحلقة، وشاشات الكابلات) يُربط بمجمّع التأريض الرئيسي، ويُوصل المجمّع عبر الخندق بقطب التأريض: قضبان نحاسية الكسوة تُدقّ في الأرض (SEC: أربعة قضبان على الأقل لكل منشأة جهد متوسط، 16 mm × 2.4 m، بينها 4 m على الأقل). وتُؤرَّض نقطة تعادل الجهد المنخفض في محوّل Dyn11 أيضًا، وتصلها SEC بتأريض الجهد المتوسط. في عطل أرضي على الجهد المتوسط يدخل تيار العطل القطب فيرتفع جهد المحطة كلها (ارتفاع جهد الأرض)، وقد تنقل شاشات الكابلات وتعادل الجهد المنخفض جزءًا منه إلى أماكن أخرى (جهد منقول). الهدف الموصى به في التصميم R ≤ 5 Ω لمحطة التوزيع، وهو حدّ مقاومة لا حكم على السلامة. القضيب في حفرة الفحص يمثّل منظومة القطب كلها.',
      'Every metal part that could become live in a fault (the enclosure, the doors, the transformer tank, the RMU frame, the cable screens) is bonded to the main earth bar, and the bar is connected through the trench to the earth electrode: copper-bonded rods driven into the ground (SEC: at least four rods per MV installation, 16 mm × 2.4 m, at least 4 m apart). The LV neutral of the Dyn11 transformer is earthed too, and SEC connects it with the MV earthing. In an MV earth fault the fault current enters the electrode and raises the potential of the whole substation (earth potential rise); the cable screens and the LV neutral can carry part of it to other places (transferred potential). The recommended design target is R ≤ 5 Ω for a distribution substation, a resistance limit, not a safety verdict. The rod in its inspection pit stands for the whole electrode system.'),
    labs: [LAB.earth], chips: [EA.rod, EA.limits, EA.neutral] },
  { id: 'trench', title: T('خندق الكابلات والمداخل', 'Cable trench and entries'),
    size: T('الكابلات تدخل من فتحات في القاعدة؛ الشاشات مؤرَّضة عند النهايات', 'cables enter through ducts in the plinth; screens earthed at the terminations'),
    body: T('تحت الغلاف القاعدة مجوّفة: خندق كابلات تدخل فيه كابلات الحلقة، ويعبر فيه كابل التفرّع إلى المحوّل، وتخرج منه مغذّيات الجهد المنخفض، كلٌّ من فتحته في جدار القاعدة (هذا المجسّم يقطع الجدار الأمامي ليُظهرها). شاشة كل كابل جهد متوسط مؤرَّضة عند نهاياته، فتصل تأريض هذه المحطة بتأريض التالية على الحلقة: تعطي تيار العطل طريق عودة معدنيًّا، وقد تنقل ارتفاع جهد الأرض من طرف إلى آخر.',
      'Under the enclosure the plinth is hollow: a cable trench where the MV ring cables come in, the tee-off cable crosses to the transformer and the LV feeders leave, each through its own duct in the plinth wall (this model cuts the front wall open to show them). Each MV cable\'s metallic screen is earthed at its terminations, which links this substation\'s earth with the next one\'s along the ring: it gives fault current a metal return path, and it can also carry an earth potential rise from one end to the other.'),
    labs: [LAB.cableEx, LAB.cable, LAB.earth], chips: [CB3D.screenEarth, SUB.drawn] },
];

export const SUB_SOURCES: Text[] = [
  T('معيار تخطيط التوزيع SEC DPS (مارس 2004): §3.7.1(a) المحطة المدمجة (وحدة الحلقة والمحوّل ولوحة الجهد المنخفض معًا: 500/1000/1500 kVA، 6/8 و8/12 و8/16 مخرجًا كما طُبعت)، §3.7.1(c) 8 مغذّيات لـ 500 kVA، §2.2 الحلقة المفتوحة، §3.5 كابلات الجهد المنخفض.', 'SEC Distribution Planning Standard (March 2004): §3.7.1(a) the package unit (RMU, transformer and LV board in one: 500/1000/1500 kVA, 6/8, 8/12, 8/16 outlets as printed), §3.7.1(c) 8 feeders for 500 kVA, §2.2 the open ring, §3.5 LV cables.'),
  T('SEC 56-SDMS-07C (2020): المحطة الموحّدة حتى 36 kV (المحوّل ولوحة الجهد المنخفض؛ وحدة الحلقة ليست جزءًا منها): المقاسات، واللون، والتهوية، والقاطع الرئيسي، والقواطع العلبية 300 A.', 'SEC 56-SDMS-07C (2020): unit substations up to 36 kV (transformer and LV panel; the RMU is not part of it): dimensions, colour, ventilation, main breaker, 300 A MCCBs.'),
  T('SEC 32-SDMS-01 الإصدار 03 (2022): وحدة الحلقة غير القابلة للتوسعة: مفتاحا حلقة وقاطع تفرّع (§4.1.9)، والأقفال الميكانيكية (§5.5)، والغلاف (§5.9).', 'SEC 32-SDMS-01 Rev.03 (2022): non-extensible RMU: two ring switches and a tee-off breaker (§4.1.9), interlocks (§5.5), enclosure (§5.9).'),
  T('SEC SDCS-02-12 (2019): مخطط المحطة الموحّدة ووحدة الحلقة في الأحياء السكنية؛ SEC SDCS-03: التأريض والأقطاب وشاشات الكابلات.', 'SEC SDCS-02-12 (2019): unit substation and RMU layout in residential areas; SEC SDCS-03: earthing, electrodes and cable screens.'),
  T('SEC 51-SDMS-04 (المحوّل)، IEC 60076-7 (حرارة المحوّل في غلاف)، كود التوزيع السعودي (حدود مقاومة التأريض)، كما في المختبرات.', 'SEC 51-SDMS-04 (transformer), IEC 60076-7 (transformer heat in an enclosure), Saudi Distribution Code (earth-resistance limits), as in the labs.'),
];
