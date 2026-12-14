import type { Text } from '../kit/teach';
import type { Sym, FormulaDef } from '../kit/template';

/**
 * The teaching template's data for the cable lab (docs/TEACHING-RULES.md, D-097, D-099). This is a predict-first lab:
 * each formula answers a «جرّب» item (doubling the length doubles ΔU; halving t raises I by √2), so the formulas, notes,
 * prose and worked examples of a topic wait for its screen, as «افهم» did before the retrofit. What is open before the
 * screens (overview, symbol table, topic titles, transition lines, case cards, how-to-use) holds no key of C1-C10 or
 * Q1-Q5 (the unit test lists them).
 */
const T = (ar: string, en: string): Text => ({ ar, en });

export const OVERVIEW = T(
  'كيف يُختار مقطع كابل الجهد المتوسط بثلاثة فحوص: التيار الذي يحمله باستمرار في خندقه الحقيقي (السعة المصحّحة)، وهبوط الجهد على طول المغذّي، وتحمّل حرارة القصر حتى تفصله الحماية؛ ثم مهمة تصميم تجمعها. «جرّب» يبني السلسلة ويريك كل فحص بأرقام تتوقّعها أولًا، و«افهم» يجمع المعادلات والأمثلة بعد كل شاشة، و«تحقّق» يختبرك.',
  'How an MV cable section is chosen by three checks: the current it carries continuously in its real trench (the corrected rating), the voltage drop along the feeder, and withstanding the fault heat until the protection clears it; then a design task that joins them. «Try» builds the chain and shows each check with numbers you predict first, «Understand» gathers the formulas and worked examples after each screen, «Check» tests you.',
);

const sym = (id: string, tex: string, show: string, m: Text, unit: string, how: Sym['how'], src: Sym['src'], from?: Text): Sym => ({ id, tex, show, m, unit, how, src, from });

export const SYMS: Sym[] = [
  sym('I0', 'I_0', 'I_0', T('سعة الجدول: التيار المستمر في خندق الجدول المرجعي', 'Table rating: the continuous current in the table\'s reference trench'), 'A', 'given', ['datasheet'], T('جدول الكتالوج للمقطع، مع ظروفه المرجعية المكتوبة فوقه', 'the catalogue table for the section, with its reference conditions printed above it')),
  sym('thg', '\\theta_g', 'θ_g', T('حرارة التربة عند عمق الكابل، في أسوأ موسم', 'Soil temperature at cable depth, in the worst season'), '°C', 'measured', ['survey']),
  sym('rhoT', '\\rho_T', 'ρ_T', T('المقاومة الحرارية للتربة الجافة حول الكابل', 'Thermal resistivity of the dry soil around the cable'), 'K·m/W', 'measured', ['survey']),
  sym('h', 'h', 'h', T('عمق الدفن حتى محور الكابل', 'Laying depth to the cable axis'), 'm', 'given', ['sld'], T('مقطع الخندق في مخططات التنفيذ', 'the trench section in the construction drawings')),
  sym('n', 'n', 'n', T('عدد الدوائر المحمّلة في الخندق وتباعدها', 'Number of loaded circuits in the trench, and their spacing'), '', 'given', ['sld']),
  sym('kt', 'k_\\theta', 'k_θ', T('معامل تصحيح حرارة التربة', 'Soil temperature correction factor'), '', 'given', ['datasheet'], T('جدول المعامل في الكتالوج نفسه عند θ_g', 'the factor table of the same catalogue at θ_g')),
  sym('kr', 'k_\\rho', 'k_ρ', T('معامل تصحيح المقاومة الحرارية للتربة', 'Soil thermal resistivity correction factor'), '', 'given', ['datasheet'], T('جدول الكتالوج نفسه عند ρ_T', 'the same catalogue\'s table at ρ_T')),
  sym('kd', 'k_d', 'k_d', T('معامل تصحيح العمق', 'Depth correction factor'), '', 'given', ['datasheet'], T('جدول الكتالوج نفسه عند h', 'the same catalogue\'s table at h')),
  sym('kg', 'k_g', 'k_g', T('معامل التجميع للدوائر المتجاورة', 'Grouping factor for neighbouring circuits'), '', 'given', ['datasheet'], T('جدول الكتالوج نفسه بعدد الدوائر n وتباعدها؛ 1 لكابل وحده', 'the same catalogue\'s table by n and the spacing; 1 for a cable alone')),
  sym('Iz', 'I_z', 'I_z', T('السعة المصحّحة: التيار المستمر في خندقك', 'Corrected rating: the continuous current in your trench'), 'A', 'calculated', ['lab']),
  sym('SL', 'S_L', 'S_L', T('القدرة الظاهرية للحمل في نهاية المغذّي', 'Apparent power of the load at the feeder end'), 'kVA', 'given', ['planning'], T('توقّع الحمل في دراسة التخطيط', 'the load forecast of the planning study')),
  sym('Un', 'U_n', 'U_n', T('الجهد الاسمي بين الخطوط', 'Nominal line-to-line voltage'), 'kV', 'given', ['sld']),
  sym('IB', 'I_B', 'I_B', T('تيار الحمل الذي يحمله الكابل', 'Load current the cable carries'), 'A', 'calculated', ['lab'], T('من S_L و U_n (الموضوع 4)، أو من القياس', 'from S_L and U_n (topic 4), or measured')),
  sym('l', '\\ell', 'ℓ', T('طول المغذّي حتى الحمل', 'Feeder length to the load'), 'km', 'given', ['sld']),
  sym('R', 'R', 'R', T('مقاومة الموصل لكل كيلومتر عند حرارة التشغيل (90 °C)', 'Conductor resistance per kilometre at operating temperature (90 °C)'), 'Ω/km', 'given', ['datasheet']),
  sym('X', 'X', 'X', T('مفاعلة الكابل لكل كيلومتر عند 60 Hz', 'Cable reactance per kilometre at 60 Hz'), 'Ω/km', 'given', ['datasheet']),
  sym('phi', '\\varphi', 'φ', T('زاوية معامل القدرة للحمل (متأخر)', 'Load power-factor angle (lagging)'), '°', 'given', ['planning'], T('cos φ من أساس التخطيط أو من قياس الحمل', 'cos φ from the planning basis or a load measurement')),
  sym('dU', '\\Delta U', 'ΔU', T('هبوط الجهد بين الخطوط من بداية المغذّي إلى نهايته', 'Line-to-line voltage drop from the feeder start to its end'), 'V', 'calculated', ['lab']),
  sym('du', '\\Delta u', 'Δu', T('هبوط الجهد نسبةً إلى الجهد الاسمي؛ يُحسب كسرًا ويُكتب بالنسبة المئوية', 'Voltage drop relative to the nominal voltage; computed as a fraction, written in %'), '%', 'calculated', ['lab']),
  sym('dumax', '\\Delta u_{max}', 'Δu_max', T('حصّة المغذّي الابتدائي من هبوط الجهد', 'The primary feeder\'s voltage-drop allocation'), '%', 'given', ['planning'], T('إرشاد تخطيط؛ الحدّ الملزم هو نطاق الجهد عند المشترك في الكود', 'a planning guideline; the binding limit is the voltage band at the customer in the code')),
  sym('Ik', 'I_k', 'I_k', T('تيار العطل الذي يمرّ في الكابل', 'Fault current through the cable'), 'kA', 'calculated', ['study'], T('دراسة القصر (مختبر القصر) أو مستوى القصر التصميمي في الكود', 'the fault study (the short-circuit lab) or the design fault level in the code')),
  sym('t', 't', 't', T('مدة العطل: زمن المرحّل ثم القاطع', 'Fault duration: the relay time, then the breaker'), 's', 'calculated', ['settings'], T('من جدول ضبط المرحّل وزمن القاطع (مختبر الحماية)', 'from the relay setting sheet and the breaker time (the protection lab)')),
  sym('K', 'K', 'K', T('ثابت مادة الموصل', 'Conductor material constant'), 'A·√s/mm²', 'constant', ['standard'], T('IEC 60949 حسب مادة الموصل: 148 للألمنيوم', 'IEC 60949 by conductor material: 148 for aluminium')),
  sym('beta', '\\beta', 'β', T('مقلوب معامل الحرارة للمقاومة عند 0 °C', 'Reciprocal of the resistance temperature coefficient at 0 °C'), 'K', 'constant', ['standard'], T('IEC 60949 حسب مادة الموصل: 228 للألمنيوم', 'IEC 60949 by conductor material: 228 for aluminium')),
  sym('thi', '\\theta_i', 'θ_i', T('حرارة الموصل عند بداية العطل (أقصى حرارة تشغيل)', 'Conductor temperature at the start of the fault (maximum operating temperature)'), '°C', 'given', ['datasheet', 'standard'], T('90 °C لعازل XLPE', '90 °C for XLPE insulation')),
  sym('thf', '\\theta_f', 'θ_f', T('أعلى حرارة مسموحة للموصل في نهاية العطل', 'Highest conductor temperature allowed at the end of the fault'), '°C', 'given', ['datasheet', 'standard'], T('250 °C لعازل XLPE', '250 °C for XLPE insulation')),
  sym('k', 'k', 'k', T('الثابت الأديباتي للموصل والعازل', 'Adiabatic constant of the conductor and insulation'), 'A·√s/mm²', 'calculated', ['standard'], T('من K و β و θ_i و θ_f (IEC 60949)', 'from K, β, θ_i and θ_f (IEC 60949)')),
  sym('S', 'S', 'S', T('مقطع الموصل', 'Conductor cross-section'), 'mm²', 'chosen', ['datasheet'], T('من المقاطع القياسية في الكتالوج', 'from the standard sections in the catalogue')),
  sym('Smin', 'S_{min}', 'S_min', T('أصغر مقطع يتحمّل العطل', 'Smallest section that withstands the fault'), 'mm²', 'calculated', ['lab']),
];

const st = (s: string, ar: string, en: string) => ({ sym: s, say: T(ar, en) });
export const FORMULAS: Record<string, FormulaDef> = {
  iz: { id: 'iz', name: T('السعة المصحّحة', 'Corrected rating'), syms: ['Iz', 'I0', 'kt', 'kr', 'kd', 'kg'], steps: [
    st('Iz', 'ما نحسبه: التيار المستمر في خندقك.', 'What we compute: the continuous current in your trench.'),
    st('I0', 'نبدأ من رقم جدول الكتالوج في خندقه المرجعي…', 'We start from the catalogue table figure in its reference trench…'),
    st('kt', '…مضروبًا في معامل حرارة التربة…', '…times the soil temperature factor…'),
    st('kr', '…ومعامل المقاومة الحرارية…', '…the thermal resistivity factor…'),
    st('kd', '…ومعامل العمق…', '…the depth factor…'),
    st('kg', '…ومعامل التجميع؛ كلها من الوثيقة نفسها، وتُضرب ولا تُجمع.', '…and the grouping factor; all from the same document, and they multiply, never add.'),
  ] },
  du: { id: 'du', name: T('هبوط الجهد على مغذٍّ شعاعي', 'Voltage drop on a radial feeder'), syms: ['dU', 'IB', 'l', 'R', 'phi', 'X'], steps: [
    st('dU', 'ما نحسبه: هبوط الجهد بين الخطوط حتى نهاية المغذّي.', 'What we compute: the line-to-line drop to the feeder end.'),
    st('IB', 'تيار الحمل، مع √3 لأن الهبوط بين الخطوط…', 'The load current, with √3 because the drop is line to line…'),
    st('l', '…مضروبًا في الطول، لأن الممانعة لكل كيلومتر…', '…times the length, because the impedance is given per kilometre…'),
    st('R', '…ثم المقاومة لكل كيلومتر…', '…then the resistance per kilometre…'),
    st('phi', '…مضروبة في cos φ، والمفاعلة في sin φ…', '…times cos φ, and the reactance times sin φ…'),
    st('X', '…والمفاعلة لكل كيلومتر: الجزءان اللذان يقعان في اتجاه الجهد.', '…and the reactance per kilometre: the two parts that lie along the voltage.'),
  ] },
  dup: { id: 'dup', name: T('نسبةً إلى الجهد الاسمي', 'Relative to the nominal voltage'), syms: ['du', 'dU', 'Un'], steps: [
    st('du', 'ما نحسبه: الهبوط النسبي الذي يُقارن بالحصّة.', 'What we compute: the relative drop compared with the allocation.'),
    st('dU', 'الهبوط بين الخطوط…', 'The line-to-line drop…'),
    st('Un', '…مقسومًا على الجهد الاسمي بين الخطوط، بالوحدة نفسها.', '…divided by the nominal line-to-line voltage, in the same unit.'),
  ] },
  k: { id: 'k', name: T('الثابت k (IEC 60949)', 'The constant k (IEC 60949)'), syms: ['k', 'K', 'thf', 'beta', 'thi'], steps: [
    st('k', 'ما نحسبه: كم أمبيرًا لكل mm² يتحمّل الموصل ثانية واحدة.', 'What we compute: how many amperes per mm² the conductor withstands for one second.'),
    st('K', 'ثابت المادة من المعيار…', 'The material constant from the standard…'),
    st('thf', '…وحرارة النهاية المسموحة…', '…the allowed final temperature…'),
    st('beta', '…مع ثابت المادة β في البسط والمقام…', '…with the material\'s β above and below…'),
    st('thi', '…وحرارة البداية: فرق أكبر بينهما يعطي k أكبر.', '…and the starting temperature: a wider gap between them gives a larger k.'),
  ] },
  i2t: { id: 'i2t', name: T('شرط التحمّل الحراري للقصر', 'Short-circuit thermal withstand condition'), syms: ['Ik', 't', 'k', 'S'], steps: [
    st('Ik', 'حرارة العطل: مربّع تيار العطل…', 'The fault heat: the square of the fault current…'),
    st('t', '…مضروبًا في مدته (لا وقت لتخرج الحرارة)…', '…times its duration (no time for the heat to leave)…'),
    st('k', '…لا تتجاوز ما يتحمّله الموصل: مربّع k…', '…must not exceed what the conductor takes: k squared…'),
    st('S', '…مضروبًا في مربّع المقطع.', '…times the section squared.'),
  ] },
  smin: { id: 'smin', name: T('أصغر مقطع للعطل', 'Smallest section for the fault'), syms: ['Smin', 'Ik', 't', 'k'], steps: [
    st('Smin', 'ما نحسبه: الشرط نفسه محلولًا للمقطع.', 'What we compute: the same condition solved for the section.'),
    st('Ik', 'تيار العطل…', 'The fault current…'),
    st('t', '…مضروبًا في الجذر التربيعي لمدته…', '…times the square root of its duration…'),
    st('k', '…مقسومًا على k.', '…divided by k.'),
  ] },
  ib: { id: 'ib', name: T('تيار الحمل', 'Load current'), syms: ['IB', 'SL', 'Un'], steps: [
    st('IB', 'ما نحسبه: التيار الذي يحمله الكابل.', 'What we compute: the current the cable carries.'),
    st('SL', 'القدرة الظاهرية للحمل…', 'The load\'s apparent power…'),
    st('Un', '…مقسومة على √3 والجهد الاسمي.', '…divided by √3 and the nominal voltage.'),
  ] },
};

export const TOPICS = {
  rating: {
    title: T('السعة في خندقك', 'The rating in your trench'),
    case: {
      title: T('حالة: كابل في خندق غير خندق الجدول', 'Case: a cable in a trench that is not the table\'s'),
      scenario: T('كابل 13.8 kV ثلاثي القلب من الألمنيوم يُدفن في خندق تختلف تربته وعمقه عن الخندق المرجعي لجدول الكتالوج.', 'A three-core aluminium 13.8 kV cable is buried in a trench whose soil and depth differ from the catalogue table\'s reference trench.'),
      involved: T('رقم الجدول ومعاملات التصحيح من كتالوج المصنّع نفسه، وحرارة التربة ومقاومتها الحرارية من قياسات الموقع، والعمق وعدد الدوائر من مخططات الخندق.', 'The table figure and the correction factors from the same maker\'s catalogue; the soil temperature and thermal resistivity from the site survey; the depth and the number of circuits from the trench drawings.'),
      decides: T('التيار الذي يحمله الكابل باستمرار في هذا الخندق دون أن يتجاوز موصله حدّ عازله.', 'The current the cable carries continuously in this trench without its conductor passing the insulation limit.'),
    },
  },
  vd: {
    title: T('هبوط الجهد على المغذّي', 'Voltage drop along the feeder'),
    bridge: T('عرفنا كم تيارًا يحمل الكابل دون أن يسخن فوق حدّه. السؤال التالي: ما الجهد الذي يصل إلى نهاية المغذّي بهذا التيار؟', 'We know how much current the cable carries without running too hot. Next question: what voltage reaches the feeder end at that current?'),
    case: {
      title: T('حالة: حمل في نهاية مغذٍّ شعاعي', 'Case: a load at the end of a radial feeder'),
      scenario: T('مغذٍّ شعاعي 13.8 kV والحمل كله في نهايته.', 'A radial 13.8 kV feeder with all its load at the end.'),
      involved: T('R و X لكل كيلومتر من ورقة بيانات الكابل، والطول من المخطط أحادي الخط، وتيار الحمل ومعامل قدرته من دراسة التخطيط، وحصّة الهبوط من معايير التخطيط.', 'R and X per kilometre from the cable datasheet; the length from the single-line diagram; the load current and its power factor from the planning study; the drop allocation from the planning standard.'),
      decides: T('هبوط الجهد حتى نهاية المغذّي، مقابل حصّته من التخطيط.', 'The voltage drop to the feeder end, against its planning allocation.'),
    },
  },
  sc: {
    title: T('حرارة القصر', 'The fault heat'),
    bridge: T('السعة والهبوط فحصان للتشغيل اليومي. في العطل يمرّ تيار أكبر بكثير لزمن قصير؛ هل يتحمّله الموصل حتى تفصله الحماية؟', 'The rating and the drop are checks of daily operation. In a fault a far larger current flows for a short time; does the conductor take it until the protection clears it?'),
    case: {
      title: T('حالة: عطل على المغذّي', 'Case: a fault on the feeder'),
      scenario: T('عطل ثلاثي الأطوار على كابل المغذّي، يمرّ تياره حتى يفصل المرحّل والقاطع.', 'A three-phase fault on the feeder cable; its current flows until the relay and the breaker clear it.'),
      involved: T('تيار العطل من دراسة القصر، ومدته من جدول ضبط المرحّل وزمن القاطع، وثوابت المادة والحرارتين من IEC 60949 وورقة بيانات الكابل.', 'The fault current from the fault study; its duration from the relay setting sheet and the breaker time; the material constants and the two temperatures from IEC 60949 and the cable datasheet.'),
      decides: T('أصغر مقطع للموصل يتحمّل العطل، وهل تتحمّل الشاشة المعدنية تيار العطل الأرضي.', 'The smallest conductor section that withstands the fault, and whether the metallic screen withstands the earth-fault current.'),
    },
  },
  design: {
    title: T('اختيار المقطع', 'Choosing the section'),
    bridge: T('لكل فحص من الثلاثة حدّه الأدنى للمقطع. المقطع المختار يجتازها كلها معًا.', 'Each of the three checks gives its own minimum section. The chosen section passes all of them together.'),
    case: {
      title: T('حالة: مغذٍّ جديد', 'Case: a new feeder'),
      scenario: T('مغذٍّ جديد يحمل حملًا معلومًا إلى مسافة معلومة، في خندق يشاركه فيه مغذٍّ آخر.', 'A new feeder carries a known load over a known distance, in a trench it shares with another feeder.'),
      involved: T('الحمل ومعامل قدرته والطول من دراسة التخطيط، وظروف الخندق من قياسات الموقع ومخططاته، ومستوى القصر التصميمي من الكود، وزمن الفصل من جدول الضبط، والمقاطع وقيمها من الكتالوج.', 'The load, its power factor and the length from the planning study; the trench conditions from the site survey and drawings; the design fault level from the code; the clearing time from the setting sheet; the sections and their values from the catalogue.'),
      decides: T('أصغر مقطع قياسي يجتاز السعة وهبوط الجهد وتحمّل القصر معًا.', 'The smallest standard section that passes the rating, the voltage drop and the fault withstand together.'),
    },
  },
};

export const NOTES = {
  oneDoc: T('الأساس I_0 والمعاملات من الوثيقة نفسها دائمًا: لكل كتالوج خندقه المرجعي، وخلط أساس وثيقة بمعاملات أخرى يعطي رقمًا لا يصحّ في أي منهما.', 'The base I_0 and the factors always come from the same document: each catalogue has its own reference trench, and mixing one document\'s base with another\'s factors gives a number valid in neither.'),
  catalogue: T('القيم في هذا المختبر من كتالوج مصنّع سعودي منشور (ص 155 و 79-81)؛ استعمل كتالوج كابلك الفعلي.', 'The values in this lab come from a published Saudi maker\'s catalogue (p. 155 and pp. 79-81); use your actual cable\'s catalogue.'),
  load: T('الحمل في هذا المختبر تيار ثابت مركّز في نهاية المغذّي؛ حمل موزّع على الطول يعطي نصف هذا الهبوط تقريبًا لو توزّع بالتساوي.', 'The load in this lab is a constant current at the feeder end; a load spread evenly along the length gives half this drop.'),
  approx: T('الصيغة √3·I_B·ℓ·(R cos φ + X sin φ) تقريبية؛ الحساب الطوري الكامل يختلف عنها في مغذّيات التوزيع بأقل من 0.1 % من الجهد (الشاشة 2 تعرضهما).', 'The formula √3·I_B·ℓ·(R cos φ + X sin φ) is approximate; the full phasor result differs from it on distribution feeders by under 0.1 % of the voltage (screen 2 shows both).'),
  screen: T('تصنيف الشاشة في اللعبة 7.0 kA لمدة 1 s مستعار من ورقة بيانات كابل آخر (افتراض)؛ استعمل تصنيف شاشة كابلك.', 'The game\'s screen rating, 7.0 kA for 1 s, is borrowed from another cable\'s datasheet (an assumption); use your cable\'s screen rating.'),
  adiabatic: T('الحساب أديباتي: لا تخرج الحرارة أثناء العطل. يضيف IEC 60949 معاملًا غير أديباتي للأزمنة الطويلة والشاشات الرقيقة؛ لا يُستعمل هنا، فالنتيجة في جانب الأمان.', 'The calculation is adiabatic: no heat leaves during the fault. IEC 60949 adds a non-adiabatic factor for long times and thin screens; it is not used here, so the result is on the safe side.'),
  backup: T('فحص أشدّ اختياري: بزمن الحماية الاحتياطية أو بمدة تصنيف المعدات 1 s بدل زمن الحماية الرئيسية (انظر «للمتقدمين»).', 'A stricter, optional check: with the backup protection time, or the equipment rating time of 1 s, instead of the main protection time (see «Going further»).'),
  design: T('حمل التصميم وظروف الخندق في المهمة قيم توضيحية لمغذٍّ نموذجي، لا مشروع بعينه.', 'The design load and the trench conditions in the task are illustrative values for a typical feeder, not a particular project.'),
};

export const HOWTO: Text[] = [
  T('اجمع المدخلات: I_0 والمعاملات و R و X من كتالوج المصنّع نفسه، و θ_g و ρ_T من قياسات الموقع، والعمق وعدد الدوائر من مخططات الخندق، والحمل وطول المغذّي من دراسة التخطيط، وتيار العطل ومدته من دراسة القصر وجدول الضبط.', 'Collect the inputs: I_0, the factors, R and X from the same maker\'s catalogue; θ_g and ρ_T from the site survey; the depth and the number of circuits from the trench drawings; the load and the feeder length from the planning study; the fault current and its duration from the fault study and the setting sheet.'),
  T('احسب I_B من الحمل (الموضوع 4).', 'Compute I_B from the load (topic 4).'),
  T('لكل مقطع من الأصغر: I_z بكل المعاملات مقابل I_B (الموضوع 1)، ثم Δu مقابل Δu_max (الموضوع 2)، ثم S_min مقابل المقطع (الموضوع 3).', 'For each section from the smallest: I_z with every factor against I_B (topic 1), then Δu against Δu_max (topic 2), then S_min against the section (topic 3).'),
  T('أول مقطع يجتاز الثلاثة هو الجواب؛ اكتب أي فحص حسمه.', 'The first section that passes all three is the answer; write down which check decided it.'),
  T('اكتب كل قيمة مع مصدرها؛ وكل ما هو افتراض هنا استبدله بقيمة من مستند حقيقي قبل أن تعتمد عليه.', 'Write every value with its source; replace every assumption here with a value from a real document before you rely on it.'),
];

/** Intros of the worked examples (rule 4: the inputs block carries every number; the intro only says what is asked). */
export const WORKED = {
  e1: T('كل الخطوات محلولة لك؛ افتحها واحدة بعد أخرى بزر «الخطوة التالية».', 'Every step is worked for you; open them one by one with «Next step».'),
  e2: T('الخطوات الثلاث الأخيرة عليك: اكتب القيمة ثم تحقّق.', 'The last three steps are yours: type the value, then check.'),
  e3: T('الخطوة الأخيرة عليك.', 'The last step is yours.'),
};
