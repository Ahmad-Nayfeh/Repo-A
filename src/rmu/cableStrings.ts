import { CB, CB3D } from '../data/cables';
import { EA } from '../data/constants';
import type { Canon } from '../data/constants';
import type { CablePartId, CableViewId } from '../three/cable/model';

/**
 * Text of «المعرض: كابل الجهد المتوسط» (#/gallery/cable, D-079). Pure data in the page's lazy chunk;
 * tests/unit/cable3d.test.ts checks it against src/data/cables.ts. Arabic first; English mirrors it. The cable is the
 * game's 13.8 kV feeder cable (3 × 300 mm² Al XLPE, copper wire screen 25 mm², unarmoured, PVC): construction and
 * dimensions from the Saudi Cable MV catalogue pp. 118–119 (`CB3D.dims`); derived or drawn values say «تقريبي».
 * Safety: a cable is only ever described as dead once isolated, proved dead and earthed at every end; the screen
 * stays earthed. Terms: docs/terms.md §B8 and §B13.
 */
export type Text = { ar: string; en: string };
const T = (ar: string, en: string): Text => ({ ar, en });

export const CABLE_UI = {
  title: T('المعرض: كابل الجهد المتوسط', 'Gallery: the medium-voltage cable'),
  intro: T('كابل الشبكة في اللعبة: 13.8 kV، ثلاثي القلب، 300 mm² ألمنيوم معزول بـ XLPE، بشاشة من أسلاك النحاس، غير مسلَّح، بغلاف من PVC. طرفه الأيسر مقطوع مستويًا فيظهر المقطع كله، والأيمن مقشور طبقةً بعد طبقة. دوّره، وباعِد الطبقات، واختر طبقة لتقرأ عنها وتنتقل إلى المختبر الذي يشرحها.',
    'The game\'s network cable: 13.8 kV, three-core, 300 mm² aluminium with XLPE insulation, a copper wire screen, unarmoured, with a PVC sheath. Its left end is cut flat to show the whole section; the right end is stripped back layer by layer. Turn it, separate the layers, and pick a layer to read about it and go to the lab that explains it.'),
  generic: T('نموذج عام، لا يمثّل تصميم أي مصنّع.', 'A generic model; it does not represent any manufacturer\'s design.'),
  safetyHead: T('السلامة: الكابل ليس ميتًا حتى يُثبَت ذلك', 'Safety: a cable is not dead until proved so'),
  safety: T('لا يُعامَل الكابل على أنه ميت حتى يُعزل عند كل أطرافه، ويُتحقَّق من غياب الجهد فيه، ويُؤرَّض عند كل أطرافه، وفق قواعد جهة العمل ومن شخص مخوَّل. الكابل المفصول قد يحتفظ بشحنة (سعة عازله)، وقد يُستحثّ عليه جهد من دوائر موازية؛ التأريض عند الأطراف يفرّغه ويبقيه قريبًا من جهد الأرض. وقبل قطع كابل في مساره يُتعرَّف عليه يقينًا ويُثقَب بأداة معتمدة وفق قواعد جهة العمل. والشاشة المعدنية تبقى مؤرَّضة دائمًا: لا تُفكّ وصلة تأريضها والكابل في الخدمة.',
    'A cable is never treated as dead until it is isolated at every end, proved dead and earthed at every end, by an authorised person under the employer\'s rules. A disconnected cable can hold a charge (the capacitance of its insulation) and can pick up an induced voltage from parallel circuits; earthing its ends discharges it and holds it near earth potential. Before a cable is cut along its route it is positively identified and spiked with an approved tool, under the employer\'s rules. The metallic screen stays earthed at all times: its earth connection is never removed with the cable in service.'),
  toField: T('الميدان: قواعد السلامة الخمس خطوةً خطوة', 'Field: the five safety rules, step by step'),
  exhibits: T('المعروضات', 'Exhibits'),
  keys: T('كابل الجهد المتوسط ثلاثي الأبعاد. الأسهم تدوّر المنظر، وShift مع الأسهم تحرّكه، و+ و− للتقريب، وHome للمنظر الأول، والأرقام 1 إلى 4 للمناظر الجاهزة.',
    '3D medium-voltage cable. Arrow keys rotate the view, Shift+arrows move it, + and − zoom, Home returns to the first view, number keys 1 to 4 pick the preset views.'),
  caption: T('طبقات كابل الجهد المتوسط', 'Layers of the medium-voltage cable'),
  loading3d: T('يجري تحميل المجسّم…', 'Loading the model…'),
  noGl: T('العرض ثلاثي الأبعاد غير متاح على هذا الجهاز. قائمة الطبقات وجدولها أدناه فيهما كل الشرح.', '3D is not available on this device. The layer list and the layers table below carry all the explanations.'),
  views: T('المناظر', 'Views'),
  view: { front: T('عام', 'Overview'), end: T('المقطع', 'Section'), steps: T('الطبقات', 'Layers'), top: T('من أعلى', 'From above') } satisfies Record<CableViewId, Text>,
  explode: T('المباعدة: باعِد الطبقات على طول الكابل', 'Separate the layers along the cable'),
  explodeSay: T('المباعدة', 'Separation'),
  viewSay: T('المنظر', 'View'),
  parts: T('الطبقات', 'Layers'),
  partsHint: T('اختر طبقة لترى شرحها. الأرقام نفسها على المجسّم.', 'Pick a layer to read about it. The same numbers are on the model.'),
  dims: T('الأبعاد من كتالوج الكابلات السعودية (8.7/15 kV، ثلاثي القلب، ألمنيوم، شاشة أسلاك نحاس، غير مسلَّح). ما عليه «تقريبي» مشتق من أقطار الكتالوج أو مرسوم.',
    'Dimensions from the Saudi Cable MV catalogue (8.7/15 kV, three-core, aluminium, copper wire screen, unarmoured). Values marked "approximate" are derived from the catalogue diameters or drawn.'),
  table: T('جدول الطبقات', 'Layers table'),
  head: [T('الطبقة', 'Layer'), T('المادة والمقاس', 'Material and size'), T('الشرح', 'Explanation')],
  labs: T('في المختبر', 'In the lab'),
  sources: T('المصادر', 'Sources'),
};

export type LabLink = { href: string; label: Text };
const LAB = {
  cable: { href: '#/lab/cable', label: T('مختبر الكابل: السعة وهبوط الجهد والقصر', 'Cable lab: rating, voltage drop, fault withstand') },
  earth: { href: '#/lab/earth', label: T('مختبر التأريض: تأريض الشاشة والجهد المنقول', 'Earthing lab: screen earthing, transferred potential') },
  sc: { href: '#/lab/sc', label: T('مختبر القصر: تيار العطل', 'Short-circuit lab: fault current') },
  field: { href: '#/field/isolate', label: T('الميدان: العزل والتأريض', 'Field: isolation and earthing') },
} satisfies Record<string, LabLink>;
export const CABLE_LAB_HREFS = Object.values(LAB).map((l) => l.href);

export interface CablePart { id: CablePartId; title: Text; size: Text; body: Text; labs: LabLink[]; chips?: Canon<unknown>[] }

/** The layers, in the order of CABLE_SPOTS (the numbers on the model), outermost first. */
export const CABLE_PARTS: CablePart[] = [
  { id: 'sheath', title: T('الغلاف الخارجي (PVC)', 'Outer sheath (PVC)'),
    size: T('PVC من النوع ST2، سماكته 3.6 mm؛ القطر الكلي 80 mm (قيمة الكتالوج التقريبية)', 'PVC type ST2, 3.6 mm; overall diameter 80 mm (the catalogue\'s approximate value)'),
    body: T('غلاف من PVC (النوع ST2 في IEC 60502) سماكته الاسمية 3.6 mm، وهو أحمر في هذا الكتالوج. يحمي الكابل من الرطوبة والتآكل والخدش أثناء السحب والدفن، ويعزل الشاشة المعدنية عن التربة. تمرّ عبره حرارة الكابل كلها إلى التربة، فحرارة التربة ومقاومتها الحرارية من مدخلات سعة التيار: 384 A في جدول الكتالوج (تربة 30 °C، ومقاومة حرارية 1.2 K·m/W، وعمق 0.8 m). القطر الكلي 80 mm (قيمة الكتالوج التقريبية).',
      'A PVC sheath (type ST2 of IEC 60502), 3.6 mm nominal, red in this catalogue. It protects the cable from moisture, corrosion and scuffs while it is pulled in and buried, and insulates the metallic screen from the soil. All the cable\'s heat passes through it into the soil, so the soil\'s temperature and thermal resistivity are inputs of the current rating: 384 A in the catalogue table (ground 30 °C, thermal resistivity 1.2 K·m/W, 0.8 m deep). The overall diameter is 80 mm (the catalogue\'s approximate value).'),
    labs: [LAB.cable], chips: [CB3D.dims, CB.scc] },
  { id: 'armour', title: T('التسليح: لا يوجد في هذا الكابل', 'Armour: none in this cable'),
    size: T('لا يوجد (كابل غير مسلَّح)', 'none (unarmoured cable)'),
    body: T('هذا الكابل غير مسلَّح، وهو الكابل الذي يعطي جدولُ أبعاده في الكتالوج قياساتِه، والقيمة 384 A من عمود غير المسلَّح في جدول السعة (المسلَّح 380 A). الكابل المسلَّح يضيف تحت الغلاف فرشةً من PVC، ثم شرائط أو أسلاكًا من الفولاذ المجلفن، لتحميه حيث يُخشى عليه من الضرر الميكانيكي؛ ويُؤرَّض تسليحه عند النهايات كالشاشة. التسليح لا يغني عن الشاشة المعدنية. الرقم على المجسّم يشير إلى حيث يكون التسليح لو وُجد.',
      'This cable is unarmoured: it is the cable of the catalogue\'s dimensions table, and 384 A is the unarmoured column of the rating table (armoured: 380 A). An armoured cable adds, under the sheath, a PVC bedding and then galvanised steel tapes or wires, to protect it where mechanical damage is a risk; its armour is earthed at the terminations like the screen. Armour is no substitute for the metallic screen. The number on the model marks where the armour would be.'),
    labs: [LAB.cable], chips: [CB3D.dims, CB3D.screenEarth] },
  { id: 'binder', title: T('شريط الفصل', 'Separation tape (binder)'),
    size: T('شريط لا يمتصّ الرطوبة، 0.3 mm (تقريبي: مرسوم، فالكتالوج لا يذكر سماكته ولا موضعه)', 'non-hygroscopic tape, 0.3 mm (approximate: drawn, as the catalogue gives neither its thickness nor its position)'),
    body: T('شريط لا يمتصّ الرطوبة يُلفّ حلزونيًّا بتراكب فوق القلوب الثلاثة والحشو، فيربطها في حزمة مستديرة قبل بثق الغلاف، ويفصل الغلاف عمّا تحته. سماكته وموضعه هنا تقريبيان: يذكره الكتالوج بعد الشاشة المعدنية ولا يحدّد أين يقع.',
      'A non-hygroscopic tape wound helically with an overlap over the three cores and the fillers: it holds them in a round bundle before the sheath is extruded, and separates the sheath from what lies under it. Its thickness and position here are approximate: the catalogue lists it after the metallic screen without saying where it sits.'),
    labs: [LAB.cable], chips: [CB3D.dims, CB3D.approx] },
  { id: 'fillers', title: T('الحشو', 'Fillers'),
    size: T('خيوط بولي بروبيلين لا تمتصّ الرطوبة', 'non-hygroscopic polypropylene strings'),
    body: T('خيوط من البولي بروبيلين لا تمتصّ الرطوبة تملأ الفراغات بين القلوب الثلاثة، فيصير المقطع مستديرًا ويستقرّ الغلاف عليه. لا تحمل تيارًا ولا تعزل جهدًا: كل قلب معزول ومحجوب بشاشته وحده. وهي في طريق الحرارة من القلوب إلى الغلاف.',
      'Non-hygroscopic polypropylene strings fill the spaces between the three cores, so the section is round and the sheath sits evenly on it. They carry no current and hold off no voltage: each core is insulated and screened on its own. They are in the heat\'s path from the cores to the sheath.'),
    labs: [LAB.cable], chips: [CB3D.dims] },
  { id: 'screen', title: T('الشاشة المعدنية (أسلاك نحاس)', 'Metallic screen (copper wires)'),
    size: T('نحاس 25 mm² لكل قلب؛ مرسومة 50 سلكًا بقطر 0.8 mm (تقريبي)', 'copper, 25 mm² per core; drawn as 50 wires of 0.8 mm (approximate)'),
    body: T('أسلاك نحاس رقيقة حول كل قلب فوق الشاشة شبه الموصلة للعازل، مقطعها 25 mm² لكل قلب في الكتالوج (الكابل 300/25). تُؤرَّض عند الطرفين، فتبقي سطح العازل عند جهد الأرض، وتحمل تيار الشحن، وتحمل تيار العطل الأرضي عائدًا إلى المصدر. ولأنها مؤرَّضة عند الطرفين تصل تأريض المحطتين: يعود جزء من تيار العطل عبرها بدل التربة، وقد تنقل ارتفاع جهد الأرض من طرف إلى الآخر (جهد منقول). تحمّلها الحراري للقصر يتبع مقطعها: 0.148 × 25 = 3.7 kA لمدة 1 s لشاشة قلب واحد؛ والشاشات الثلاث متلامسة ومربوطة عند الطرفين فتتقاسم تيار العودة، فالقيمة متحفّظة. وهي 53 % من قيمة اللعبة 7.0 kA المستعارة من كابل 240/50؛ ومع NER المقنّنة 1000 A يبقى العطل الأرضي قريبًا من 1 kA، فتنجح القيمتان. تحت الأسلاك أشرطة تعريف ضيّقة: أحمر وأصفر وأزرق.',
      'Thin copper wires round each core, over the insulation screen; 25 mm² per core in the catalogue (the 300/25 cable). Earthed at both ends, it holds the insulation surface at earth potential, carries the charging current, and carries earth-fault current back to the source. Because it is earthed at both ends it also links the earths of the two substations: part of the fault current returns along it instead of through the soil, and a rise of earth potential at one end can be carried to the other (transferred potential). Its short-circuit withstand follows its section: 0.148 × 25 = 3.7 kA for 1 s for one core\'s screen; the three screens touch and are bonded at both ends, so they share the return current and the figure is conservative. That is 53 % of the game\'s 7.0 kA, which is borrowed from a 240/50 cable; with the NER rated 1000 A an earth fault stays close to 1 kA, so both values pass. Under the wires are narrow identification tapes: red, yellow and blue.'),
    labs: [LAB.cable, LAB.earth, LAB.sc], chips: [CB.sccScreen, CB.screen, CB3D.screenEarth, EA.nerGame] },
  { id: 'insScreen', title: T('الشاشة شبه الموصلة للعازل', 'Insulation screen (semiconductive)'),
    size: T('شبه موصل مبثوق، 0.6 mm (قيمة الكتالوج التقريبية)', 'extruded semiconductive, 0.6 mm (the catalogue\'s approximate value)'),
    body: T('طبقة مبثوقة من مركّب شبه موصل (أسود) ملتصقة بالعازل، سماكتها 0.6 mm (قيمة الكتالوج التقريبية). تعطي العازل سطحًا خارجيًّا أملس متّصلًا بالشاشة المعدنية المؤرَّضة، فيبقى المجال الكهربائي داخل العازل شعاعيًّا ومتساويًا حول القلب، ولا تبقى بين العازل والمعدن جيوب هواء يبدأ فيها التفريغ الجزئي. تُنزع بعناية عند الوصلات والنهايات: خدش في العازل أو بقايا من شبه الموصل عليه نقطة ضعف.',
      'An extruded layer of semiconductive compound (black), bonded to the insulation, 0.6 mm (the catalogue\'s approximate value). It gives the insulation a smooth outer surface connected to the earthed metallic screen, so the electric field inside the insulation stays radial and even round the core, and no air pockets are left between insulation and metal where partial discharge could start. It is removed with care at joints and terminations: a nick in the insulation or semiconductive traces left on it are a weak spot.'),
    labs: [LAB.cable], chips: [CB3D.dims] },
  { id: 'stress', title: T('التحكّم في الإجهاد عند النهاية (ملاحظة)', 'Stress control at a termination (note)'),
    size: T('ملاحظة: غير مرسوم', 'note: not drawn'),
    body: T('حيث تنتهي الشاشة شبه الموصلة للعازل يتجمّع المجال الكهربائي عند حافتها، فيصير الإجهاد هناك أعلى بكثير منه داخل الكابل. لذلك تضيف نهايات الكابل ووصلاته وسيلة للتحكّم في الإجهاد (مخروط إجهاد، أو أنبوبًا عالي السماحية) تفرد المجال على طول أكبر. هذا المعرض لا يرسمها؛ يركّبها أشخاص مدرَّبون وفق تعليمات صانع الطقم.',
      'Where the insulation screen ends, the electric field crowds at its edge, so the stress there is much higher than inside the cable. Terminations and joints therefore add stress control (a stress cone, or a high-permittivity tube) that spreads the field over a longer distance. This gallery does not draw it; it is fitted by trained people following the kit maker\'s instructions.'),
    labs: [LAB.cable, LAB.field] },
  { id: 'xlpe', title: T('العازل XLPE', 'XLPE insulation'),
    size: T('XLPE سماكته 4.5 mm؛ القطر فوق العازل 31.4 mm', 'XLPE, 4.5 mm; 31.4 mm over the insulation'),
    body: T('بولي إيثيلين متشابك سماكته الاسمية 4.5 mm، وقطر القلب فوق العازل 31.4 mm. يتحمّل 90 °C باستمرار، و250 °C لمدة قصيرة أثناء القصر؛ هاتان الحرارتان أساس سعة التيار وأساس التحمّل الحراري للقصر في مختبر الكابل. الكابل مقنّن 8.7/15 kV، أي 8.7 kV بين الموصل والشاشة، والشبكة 13.8 kV تضع عليه 7.97 kV (13.8 kV/√3). المجال في عازل أسطواني E = U_0/(r·ln(R/r))، مع r = 11.2 mm فوق شاشة الموصل و R = 15.7 mm فوق العازل: 2.1 kV/mm عند السطح الداخلي و 1.5 kV/mm عند السطح الخارجي.',
      'Cross-linked polyethylene, 4.5 mm nominal; the core is 31.4 mm over the insulation. It withstands 90 °C continuously and 250 °C briefly during a short circuit; those two temperatures are the basis of the current rating and of the short-circuit withstand in the cable lab. The cable is rated 8.7/15 kV, that is 8.7 kV between conductor and screen; the 13.8 kV network puts 7.97 kV on it (13.8 kV/√3). The field in a cylindrical insulation is E = U_0/(r·ln(R/r)); with r = 11.2 mm over the conductor screen and R = 15.7 mm over the insulation, it is 2.1 kV/mm at the inner surface and 1.5 kV/mm at the outer surface.'),
    labs: [LAB.cable], chips: [CB3D.dims, CB.k949] },
  { id: 'condScreen', title: T('الشاشة شبه الموصلة للموصل', 'Conductor screen (semiconductive)'),
    size: T('شبه موصل مبثوق، 0.95 mm (تقريبي: مشتق من أقطار الكتالوج)', 'extruded semiconductive, 0.95 mm (approximate: derived from the catalogue diameters)'),
    body: T('طبقة مبثوقة من مركّب شبه موصل فوق الموصل مباشرة، سماكتها هنا 0.95 mm، مشتقة من أقطار الكتالوج: 31.4 − 2 × 4.5 − 20.5 = 1.9 mm على القطر، أي 0.95 mm في كل جانب. سطح الموصل المجدول متموّج؛ هذه الطبقة تجعله أسطوانة ملساء، فلا يتركّز المجال عند حواف الأسلاك، ولا تبقى فجوات هواء حيث يكون العازل أشدّ إجهادًا.',
      'An extruded semiconductive layer right on the conductor, 0.95 mm here, derived from the catalogue diameters: 31.4 − 2 × 4.5 − 20.5 = 1.9 mm across the diameter, that is 0.95 mm on each side. The stranded conductor\'s surface is ridged; this layer makes it a smooth cylinder, so the field does not concentrate at the strand edges and no air gaps are left where the insulation is most stressed.'),
    labs: [LAB.cable], chips: [CB3D.approx] },
  { id: 'conductor', title: T('الموصل: ألمنيوم 300 mm²', 'Conductor: aluminium, 300 mm²'),
    size: T('ألمنيوم مجدول مضغوط، الصنف 2؛ قطره 20.5 mm', 'compacted stranded aluminium, class 2; 20.5 mm across'),
    body: T('أسلاك ألمنيوم مجدولة ثم مضغوطة في مقطع دائري (IEC 60228، الصنف 2)، مقطعها 300 mm² وقطرها 20.5 mm؛ الضغط يملأ الفراغات بين الأسلاك فيصغر القطر. مقاومته المتناوبة عند 90 °C لا تزيد على 0.126 Ω/km (الكتالوج)، وهي مع المفاعلة 0.10 Ω/km تحدّد هبوط الجهد على المغذّي. تحمّله الحراري للقصر 0.0937 × 300 ≈ 28.1 kA لمدة 1 s (من 90 °C إلى 250 °C)، فيتحمّل مستوى التصميم 20 kA إذا فُصل العطل خلال 1 s. سعته 384 A في جدول الكتالوج، و300 A في جدول SEC DPS بأساس آخر.',
      'Aluminium wires stranded and then compacted into a circular section (IEC 60228 class 2), 300 mm² and 20.5 mm across; compacting fills the gaps between the wires, so the diameter is smaller. Its AC resistance at 90 °C is at most 0.126 Ω/km (the catalogue); with the reactance of 0.10 Ω/km it sets the voltage drop along the feeder. Its short-circuit withstand is 0.0937 × 300 ≈ 28.1 kA for 1 s (90 °C to 250 °C), so it withstands the 20 kA design level for a fault cleared within 1 s. Its rating is 384 A in the catalogue table, and 300 A in SEC DPS\'s table on another basis.'),
    labs: [LAB.cable, LAB.sc], chips: [CB.scc, CB.dps, CB.sccZ, CB.k949, CB.design] },
];

export const CABLE_SOURCES: Text[] = [
  T('كتالوج الكابلات السعودية (Saudi Cable) للجهد المتوسط: البناء ص 118، والأبعاد ص 119، والسعة ص 155، والمقاومة والمفاعلة ص 151 و157، وقواعد القصر ص 82.', 'Saudi Cable MV catalogue: construction p. 118, dimensions p. 119, rating p. 155, resistance and reactance pp. 151 and 157, short-circuit rules p. 82.'),
  T('IEC 60502-2 (كابلات الجهد المتوسط المبثوقة العزل) و IEC 60228 (الموصلات).', 'IEC 60502-2 (extruded-insulation MV cables) and IEC 60228 (conductors).'),
  T('IEC 60949 (التحمّل الحراري للقصر)، كما في مختبر الكابل.', 'IEC 60949 (short-circuit thermal withstand), as in the cable lab.'),
  T('SEC SDCS-03 §1.4.1: تأريض شاشة الكابل وتسليحه عند كل النهايات؛ وSEC DPS 2004 الجدول 1.5.', 'SEC SDCS-03 §1.4.1: cable screen and armour earthed at all terminations; SEC DPS 2004 Table 1.5.'),
];
