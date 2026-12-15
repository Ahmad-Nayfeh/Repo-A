import type { Text } from '../kit/teach';
import type { Sym, FormulaDef } from '../kit/template';

/**
 * The teaching template's data for the rooftop PV lab (docs/TEACHING-RULES.md, D-097, D-100). A predict-first lab: the
 * formulas answer «جرّب» items outright (the export rise is C1/C2, the hosting estimate C5 and the headroom C6, the net
 * transformer power C7/C8, the absorbing rise C11, the line current C12, Q/P = r/x C14), so a topic's formulas, notes,
 * prose and worked examples wait for its screen (topic 4 also for screen 1, as before: it states C1's key). What is open
 * before the screens (overview, symbol table, topic titles, transition lines, case cards, how-to-use) holds no key; the
 * meanings of ΔU_g (the export rise), ΔU_max and P_net wait for their screens (`wait`). Inverter reactive power is «يمتص / يُنتج».
 */
const T = (ar: string, en: string): Text => ({ ar, en });

export const OVERVIEW = T(
  'ما الذي تفعله الألواح الشمسية على أسطح البيوت بمغذّي الجهد المنخفض: جهد آخر المغذّي، ثم السعة الاستيعابية، ثم يوم المحوّل، ثم القدرة غير الفعّالة للعاكس، ثم الحماية والعمل الآمن. مغذٍّ تعليمي ثابت، لا دراسة ربط. «جرّب» يطلب منك أن تتوقّع في كل شاشة أولًا، و«افهم» يجمع المعادلات والأمثلة المحلولة بعد كل شاشة، و«تحقّق» يختبرك.',
  'What rooftop PV does to an LV feeder: the feeder-end voltage, then the hosting capacity, then the transformer\'s day, then the inverter\'s reactive power, then protection and safe work. A fixed teaching feeder, not a connection study. «Try» asks you to predict on each screen first, «Understand» gathers the formulas and worked examples after each screen, «Check» tests you.',
);

const sym = (id: string, tex: string, show: string, m: Text, unit: string, how: Sym['how'], src: Sym['src'], from?: Text, wait?: number): Sym => ({ id, tex, show, m, unit, how, src, from, wait });
const DPS = T('ورقة بيانات الكابل أو معايير التخطيط (SEC DPS، كابل 4×300 Al)', 'the cable datasheet or the planning standard (SEC DPS, 4×300 Al cable)');
const APPS = T('طلبات ربط الأنظمة الشمسية لدى الموزّع', 'the PV connection applications at the distributor');

export const SYMS: Sym[] = [
  sym('U', 'U', 'U', T('جهد الخط الاسمي؛ الصيغ التقريبية تستعمل القيمة الاسمية', 'Nominal line voltage; the approximate formulas use the nominal value'), 'V', 'given', ['sld']),
  sym('Ubus', 'U_{bus}', 'U_bus', T('جهد قضبان المحطة دون حمل، يحدّده مبدّل الجهد', 'No-load busbar voltage at the substation, set by the tap changer'), 'V', 'given', ['nameplate'], T('وضع مبدّل الجهد في جدول لوحة البيانات (مختبر المحوّل، الشاشة 4)', 'the tap position in the nameplate tap table (the transformer lab, screen 4)')),
  sym('Ulim', 'U_{lim}', 'U_lim', T('الحدّ الأعلى لجهد التغذية عند أي مشترك', 'Upper limit of the supply voltage at any customer'), 'V', 'given', ['planning'], T('معايير ربط الأنظمة الشمسية لدى SEC وكود التوزيع (400 V + 5 %)', 'SEC\'s PV connection standard and the Distribution Code (400 V + 5 %)')),
  sym('dUmax', '\\Delta U_{max}', 'ΔU_max', T('هامش الجهد: من جهد القضبان دون حمل حتى الحدّ', 'Voltage headroom: from the no-load busbar voltage up to the limit'), 'V', 'calculated', ['lab'], T('من U_lim و U_bus (الموضوع 2)', 'from U_lim and U_bus (topic 2)'), 2),
  sym('P', 'P', 'P', T('القدرة الفعّالة لحمل البيوت في آخر المغذّي، للأطوار الثلاثة', 'Active power of the house load at the feeder end, three phases'), 'kW', 'given', ['planning'], T('دراسة الأحمال', 'the load study')),
  sym('Q', 'Q', 'Q', T('القدرة غير الفعّالة لذلك الحمل', 'Reactive power of that load'), 'kvar', 'calculated', ['lab'], T('P·tan φ من معامل قدرة الحمل', 'P·tan φ from the load\'s power factor')),
  sym('Pg', 'P_g', 'P_g', T('القدرة الفعّالة التي تُصدِّرها الألواح في آخر المغذّي، للأطوار الثلاثة', 'Active power the PV exports at the feeder end, three phases'), 'kW', 'given', ['planning'], APPS),
  sym('Qabs', 'Q_{abs}', 'Q_abs', T('القدرة غير الفعّالة التي يمتصها العاكس', 'Reactive power the inverter absorbs'), 'kvar', 'calculated', ['lab'], T('P_g·tan φ لمعامل قدرة ثابت، أو منحنى Q(V) (الموضوع 4)', 'P_g·tan φ for a fixed power factor, or the Q(V) curve (topic 4)')),
  sym('R', 'R', 'R', T('المقاومة من القضبان دون حمل حتى آخر المغذّي، لكل طور', 'Resistance from the no-load busbar to the feeder end, per phase'), 'Ω', 'calculated', ['lab'], T('R_T + r·ℓ (الموضوع 1)', 'R_T + r·ℓ (topic 1)')),
  sym('X', 'X', 'X', T('المفاعلة من القضبان دون حمل حتى آخر المغذّي، لكل طور', 'Reactance from the no-load busbar to the feeder end, per phase'), 'Ω', 'calculated', ['lab'], T('X_T + x·ℓ (الموضوع 4)', 'X_T + x·ℓ (topic 4)')),
  sym('RT', 'R_T', 'R_T', T('مقاومة المحوّل منسوبة إلى جهة الجهد المنخفض', 'Transformer resistance referred to the LV side'), 'Ω', 'calculated', ['test'], T('من مفاقيد الحمل P_k في تقرير اختبار المصنع', 'from the load losses P_k on the routine test report')),
  sym('XT', 'X_T', 'X_T', T('مفاعلة المحوّل منسوبة إلى جهة الجهد المنخفض', 'Transformer reactance referred to the LV side'), 'Ω', 'calculated', ['nameplate'], T('من جهد الممانعة u_k على لوحة البيانات', 'from the impedance voltage u_k on the nameplate')),
  sym('r', 'r', 'r', T('مقاومة الكابل لكل كيلومتر، لكل طور (90 °C)', 'Cable resistance per kilometre, per phase (90 °C)'), 'Ω/km', 'given', ['datasheet', 'planning'], DPS),
  sym('x', 'x', 'x', T('مفاعلة الكابل لكل كيلومتر، لكل طور', 'Cable reactance per kilometre, per phase'), 'Ω/km', 'given', ['datasheet', 'planning'], DPS),
  sym('l', '\\ell', 'ℓ', T('طول المغذّي حتى البيوت', 'Feeder length to the houses'), 'km', 'given', ['sld']),
  sym('dU', '\\Delta U', 'ΔU', T('هبوط الجهد من القضبان حتى آخر المغذّي حين يأخذ الحمل قدرة', 'Voltage drop from the busbar to the feeder end when the load takes power'), 'V', 'calculated', ['lab'], T('الموضوع 1', 'topic 1')),
  // a neutral name: «ΔU_rise» in the open table gave C1's direction away (review r4 C-1)
  sym('dUr', '\\Delta U_{g}', 'ΔU_g', T('ارتفاع الجهد من القضبان حتى آخر المغذّي حين تُصدِّر البيوت', 'Voltage rise from the busbar to the feeder end when the houses export'), 'V', 'calculated', ['lab'], T('الموضوعان 1 و 4', 'topics 1 and 4'), 1),
  sym('Phost', 'P_{host}', 'P_host', T('السعة الاستيعابية: أقصى قدرة شمسية يأخذها المغذّي دون تجاوز حدوده', 'Hosting capacity: the most PV the feeder takes without passing its limits'), 'kW', 'calculated', ['lab'], T('الموضوع 2؛ والموزّع ينشر السعة المتاحة', 'topic 2; the distributor publishes the available capacity')),
  sym('I', 'I', 'I', T('تيار الخط من العاكس', 'Line current from the inverter'), 'A', 'calculated', ['lab'], T('الموضوع 4', 'topic 4')),
  sym('phi', '\\varphi', 'φ', T('زاوية معامل القدرة: cos φ = PF (للحمل أو للعاكس)', 'Power-factor angle: cos φ = PF (of the load or of the inverter)'), '°', 'calculated', ['lab'], T('من معامل القدرة', 'from the power factor')),
  sym('PF', '\\mathrm{PF}', 'PF', T('معامل قدرة العاكس', 'Power factor of the inverter'), '', 'chosen', ['planning'], T('إعداد القدرة غير الفعّالة في العاكس، تختاره SEC (معايير الربط)', 'the inverter\'s reactive-power setting, chosen by SEC (connection standard)')),
  sym('G', 'G', 'G', T('الإشعاع الشمسي على سطح الألواح', 'Solar irradiance on the panel surface'), 'W/m²', 'measured', ['survey'], T('محطة رصد، أو بيانات PVGIS بالساعة للموقع', 'a weather station, or PVGIS hourly data for the site')),
  sym('Gref', 'G_{ref}', 'G_ref', T('الإشعاع المرجعي لقدرة الألواح المقنّنة (ظروف الاختبار القياسية)', 'Reference irradiance of the panel rating (standard test conditions)'), 'W/m²', 'constant', ['standard'], T('1000 W/m² (IEC 61215)', '1000 W/m² (IEC 61215)')),
  sym('Pp', 'P_p', 'P_p', T('قدرة الألواح المركّبة (ذروة)', 'Installed PV peak power'), 'kWp', 'given', ['planning'], APPS),
  sym('k', 'k', 'k', T('عامل الإنتاج: القدرة المتناوبة الناتجة لكل kWp عند الإشعاع المرجعي، بعد فواقد الحرارة والزاوية والطيف والنظام', 'Output factor: AC output per kWp at the reference irradiance, after the heat, angle, spectrum and system losses'), '', 'assumed', ['assumption'], T('مشتق من PVGIS للرياض، عامل سنوي واحد', 'derived from PVGIS for Riyadh, one yearly factor')),
  sym('Ppv', 'P_{PV}', 'P_PV', T('إنتاج الألواح في ساعة', 'PV output at an hour'), 'kW', 'calculated', ['lab'], T('الموضوع 3', 'topic 3')),
  sym('Pload', 'P_{load}', 'P_load', T('حمل الحيّ في تلك الساعة', 'District load at that hour'), 'kW', 'given', ['planning'], T('ملف الحمل اليومي من دراسة الأحمال', 'the daily load profile from the load study')),
  sym('Pnet', 'P_{net}', 'P_net', T('صافي قدرة المحوّل من الجهد المتوسط إلى المنخفض؛ السالب سريان عكسي', 'Net transformer power from MV to LV; negative means reverse flow'), 'kW', 'calculated', ['lab'], T('الموضوع 3', 'topic 3'), 3),
];

const st = (s: string, ar: string, en: string) => ({ sym: s, say: T(ar, en) });
export const FORMULAS: Record<string, FormulaDef> = {
  rr: { id: 'rr', name: T('المقاومة حتى آخر المغذّي', 'Resistance to the feeder end'), syms: ['R', 'RT', 'r', 'l'], steps: [
    st('R', 'ما نحسبه: مقاومة المسار من القضبان دون حمل حتى البيوت.', 'What we compute: the resistance of the path from the no-load busbar to the houses.'),
    st('RT', 'مقاومة المحوّل منسوبة إلى الجهد المنخفض…', 'The transformer resistance referred to LV…'),
    st('r', '…زائد مقاومة الكابل لكل كيلومتر…', '…plus the cable resistance per kilometre…'),
    st('l', '…مضروبة في الطول.', '…times the length.'),
  ] },
  drop: { id: 'drop', name: T('هبوط الجهد التقريبي لحمل', 'Approximate voltage drop of a load'), syms: ['dU', 'P', 'R', 'Q', 'X', 'U'], steps: [
    st('dU', 'ما نحسبه: هبوط الجهد حتى آخر المغذّي.', 'What we compute: the voltage drop to the feeder end.'),
    st('P', 'القدرة الفعّالة…', 'The active power…'),
    st('R', '…في المقاومة…', '…times the resistance…'),
    st('Q', '…زائد القدرة غير الفعّالة…', '…plus the reactive power…'),
    st('X', '…في المفاعلة…', '…times the reactance…'),
    st('U', '…مقسومًا على جهد الخط.', '…divided by the line voltage.'),
  ] },
  rise0: { id: 'rise0', name: T('الارتفاع التقريبي عند التصدير بمعامل قدرة 1', 'Approximate rise for an export at power factor 1'), syms: ['dUr', 'Pg', 'R', 'U'], steps: [
    st('dUr', 'ما نحسبه: ارتفاع الجهد حتى آخر المغذّي.', 'What we compute: the voltage rise to the feeder end.'),
    st('Pg', 'القدرة المصدَّرة…', 'The exported power…'),
    st('R', '…في المقاومة…', '…times the resistance…'),
    st('U', '…مقسومًا على جهد الخط.', '…divided by the line voltage.'),
  ] },
  dumax: { id: 'dumax', name: T('هامش الجهد', 'Voltage headroom'), syms: ['dUmax', 'Ulim', 'Ubus'], steps: [
    st('dUmax', 'ما نحسبه: كم يمكن أن يرتفع الجهد.', 'What we compute: how far the voltage may rise.'),
    st('Ulim', 'حدّ التغذية…', 'The supply limit…'),
    st('Ubus', '…ناقص جهد القضبان دون حمل.', '…minus the no-load busbar voltage.'),
  ] },
  host: { id: 'host', name: T('السعة الاستيعابية التقريبية', 'Approximate hosting capacity'), syms: ['Phost', 'dUmax', 'U', 'RT', 'r', 'l'], steps: [
    st('Phost', 'ما نحسبه: القدرة التي يبلغ عندها الارتفاع الهامش كله.', 'What we compute: the power at which the rise uses the whole headroom.'),
    st('dUmax', 'هامش الجهد…', 'The headroom…'),
    st('U', '…في جهد الخط…', '…times the line voltage…'),
    st('RT', '…مقسومًا على مقاومة المحوّل…', '…divided by the transformer resistance…'),
    st('r', '…زائد مقاومة الكابل لكل كيلومتر…', '…plus the cable resistance per kilometre…'),
    st('l', '…في الطول.', '…times the length.'),
  ] },
  ppv: { id: 'ppv', name: T('إنتاج الألواح', 'PV output'), syms: ['Ppv', 'Pp', 'G', 'Gref', 'k'], steps: [
    st('Ppv', 'ما نحسبه: إنتاج الألواح في ساعة.', 'What we compute: the PV output at an hour.'),
    st('Pp', 'القدرة المركّبة…', 'The installed power…'),
    st('G', '…في الإشعاع…', '…times the irradiance…'),
    st('Gref', '…نسبةً إلى الإشعاع المرجعي…', '…over the reference irradiance…'),
    st('k', '…في عامل الإنتاج.', '…times the output factor.'),
  ] },
  net: { id: 'net', name: T('صافي قدرة المحوّل', 'Net transformer power'), syms: ['Pnet', 'Pload', 'Ppv'], steps: [
    st('Pnet', 'ما نحسبه: ما يمرّ في المحوّل من الجهد المتوسط إلى المنخفض.', 'What we compute: what passes through the transformer from MV to LV.'),
    st('Pload', 'حمل الحيّ…', 'The district load…'),
    st('Ppv', '…ناقص إنتاج الألواح.', '…minus the PV output.'),
  ] },
  rise: { id: 'rise', name: T('الارتفاع التقريبي مع امتصاص العاكس للقدرة غير الفعّالة', 'Approximate rise with the inverter absorbing reactive power'), syms: ['dUr', 'Pg', 'R', 'Qabs', 'X', 'U'], steps: [
    st('dUr', 'ما نحسبه: ارتفاع الجهد حتى آخر المغذّي.', 'What we compute: the voltage rise to the feeder end.'),
    st('Pg', 'القدرة المصدَّرة…', 'The exported power…'),
    st('R', '…في المقاومة…', '…times the resistance…'),
    st('Qabs', '…ناقص القدرة غير الفعّالة الممتصة…', '…minus the reactive power absorbed…'),
    st('X', '…في المفاعلة…', '…times the reactance…'),
    st('U', '…مقسومًا على جهد الخط.', '…divided by the line voltage.'),
  ] },
  i: { id: 'i', name: T('تيار الخط من العاكس', 'Line current from the inverter'), syms: ['I', 'Pg', 'U', 'PF'], steps: [
    st('I', 'ما نحسبه: التيار في كل موصل طور.', 'What we compute: the current in each phase conductor.'),
    st('Pg', 'القدرة الفعّالة…', 'The active power…'),
    st('U', '…مقسومة على √3 وجهد الخط…', '…divided by √3 and the line voltage…'),
    st('PF', '…وعلى معامل القدرة.', '…and by the power factor.'),
  ] },
  qp: { id: 'qp', name: T('القدرة غير الفعّالة لكل kW التي تلغي الارتفاع على الكابل', 'Reactive power per kW that cancels the rise on the cable'), syms: ['Qabs', 'Pg', 'r', 'x'], steps: [
    st('Qabs', 'القدرة الممتصة…', 'The absorbed power…'),
    st('Pg', '…لكل kW مصدَّر…', '…per kW exported…'),
    st('r', '…تساوي مقاومة الكابل…', '…equals the cable resistance…'),
    st('x', '…مقسومة على مفاعلته.', '…over its reactance.'),
  ] },
};

/** Rule 2: the drop formula with signed P and Q covers the load and both kinds of export. */
export const VARIANTS = {
  caption: T('معادلة واحدة ΔU ≈ (P·R + Q·X)/U بإشارات P و Q من القضبان نحو آخر المغذّي؛ ΔU السالب ارتفاع', 'One formula ΔU ≈ (P·R + Q·X)/U, with P and Q signed from the busbar towards the feeder end; a negative ΔU is a rise'),
  head: ['P', 'Q'],
  rows: [
    { name: T('حمل', 'A load'), v: ['P', 'Q'] },
    { name: T('تصدير بمعامل قدرة 1', 'Export at power factor 1'), v: ['−P_g', '0'] },
    { name: T('تصدير والعاكس يمتص', 'Export, the inverter absorbing'), v: ['−P_g', '−Q_abs'] },
  ],
};

export const TOPICS = {
  rise: {
    title: T('جهد آخر المغذّي', 'The feeder-end voltage'),
    case: {
      title: T('حالة: بيوت بألواح في آخر مغذٍّ', 'Case: houses with PV at the end of a feeder'),
      scenario: T('مجموعة بيوت بألواح شمسية في آخر مغذٍّ جهد منخفض 4×300 Al، وقت الظهر.', 'A cluster of houses with rooftop PV at the end of a 4×300 Al LV feeder, at noon.'),
      involved: T('R و X للكابل من ورقة بياناته، ومقاومة المحوّل من تقرير الاختبار، والطول من المخطط أحادي الخط، والحمل والألواح من دراسة الأحمال وطلبات الربط.', 'R and X of the cable from its datasheet; the transformer resistance from the test report; the length from the single-line diagram; the load and the PV from the load study and the connection applications.'),
      decides: T('جهد آخر المغذّي مقارنة بحدود التغذية.', 'The feeder-end voltage against the supply limits.'),
    },
  },
  host: {
    title: T('السعة الاستيعابية', 'Hosting capacity'),
    bridge: T('الموضوع التالي: كم من الألواح يأخذ المغذّي.', 'Next: how much PV the feeder takes.'),
    case: {
      title: T('حالة: طلبات ربط جديدة على المغذّي نفسه', 'Case: new connection requests on the same feeder'),
      scenario: T('بيوت أخرى تطلب ربط ألواح على المغذّي نفسه، في أسوأ حالة: حمل أدنى وشمس قصوى.', 'More houses ask to connect PV on the same feeder, in the worst case: minimum load and maximum sun.'),
      involved: T('حدّ الجهد من معايير الربط، والمحوّل من لوحة بياناته وتقرير اختباره، والكابل من ورقة بياناته، وطول المغذّي من المخطط.', 'The voltage limit from the connection standard; the transformer from its nameplate and test report; the cable from its datasheet; the feeder length from the diagram.'),
      decides: T('أقصى قدرة شمسية يأخذها المغذّي، وأيّ حدّ يحكمها.', 'The most PV the feeder takes, and which limit governs it.'),
    },
  },
  duck: {
    title: T('يوم المحوّل', 'The transformer\'s day'),
    bridge: T('الموضوع التالي: المحوّل الذي يغذّي الحيّ كله، ساعة بعد ساعة.', 'Next: the transformer that supplies the whole district, hour by hour.'),
    case: {
      title: T('حالة: حيّ بألواح كثيرة تحت محوّل واحد', 'Case: a district with many panels under one transformer'),
      scenario: T('محوّل 500 kVA يغذّي حيًّا على أسطحه ألواح، في يوم من مارس في الرياض.', 'A 500 kVA transformer supplies a district with panels on its roofs, on a March day in Riyadh.'),
      involved: T('ملف حمل الحيّ من دراسة الأحمال، والإشعاع بالساعة من PVGIS، والألواح المركّبة من طلبات الربط.', 'The district load profile from the load study; the hourly irradiance from PVGIS; the installed PV from the connection applications.'),
      decides: T('صافي قدرة المحوّل في كل ساعة، والفرق بين أدناه وذروة المساء.', 'The net transformer power at each hour, and the climb from its lowest to the evening peak.'),
    },
  },
  q: {
    title: T('القدرة غير الفعّالة للعاكس', 'Inverter reactive power'),
    bridge: T('الموضوع التالي: ما يستطيع العاكس نفسه أن يفعله.', 'Next: what the inverter itself can do.'),
    case: {
      title: T('حالة: عاكس يُطلب منه أن يمتص قدرة غير فعّالة', 'Case: an inverter asked to absorb reactive power'),
      scenario: T('الألواح 120 kW في آخر مغذٍّ 0.6 km، والموزّع يختار إعداد القدرة غير الفعّالة للعاكس.', 'The PV is 120 kW at the end of a 0.6 km feeder, and the distributor chooses the inverter\'s reactive-power setting.'),
      involved: T('الطرق المسموحة وقيمها الافتراضية من معايير الربط لدى SEC، و R و X من الموضوعين 1 و 4.', 'The allowed methods and their defaults from SEC\'s connection standard; R and X from topics 1 and 4.'),
      decides: T('جهد آخر المغذّي وتيار الكابل لكل طريقة تحكّم.', 'The feeder-end voltage and the cable current for each control method.'),
    },
  },
  prot: {
    title: T('الحماية والعمل الآمن', 'Protection and safe work'),
    bridge: T('الموضوع التالي: الأعطال والعمل على مغذٍّ فيه ألواح.', 'Next: faults, and work on a feeder that has PV.'),
    case: {
      title: T('حالة: لوحة جهد منخفض بمغذّيين', 'Case: an LV board with two feeders'),
      scenario: T('لوحة جهد منخفض تحت محوّل واحد، ومغذّيان، والألواح على أحدهما؛ ثم عطل، ثم عمل مخطّط.', 'An LV board under one transformer with two feeders, PV on one of them; then a fault, then planned work.'),
      involved: T('حماية المغذّيات من جدول الضبط، وسلوك العاكس من معايير الربط لدى SEC، وإجراء العمل لدى جهة التشغيل.', 'The feeder protection from the setting sheet; the inverter behaviour from SEC\'s connection standard; the operator\'s work procedure.'),
      decides: T('كيف تتعامل حماية المغذّي وعمل الطاقم مع الألواح على المغذّي.', 'How the feeder protection and the crew\'s work deal with PV on the feeder.'),
    },
  },
};

export const NOTES = {
  model: T('النموذج: مصدر 13.8 kV لا يهبط جهده (بلا ممانعة على الجهد المتوسط)، والبيوت كلها في آخر المغذّي، ومقاومة الكابل عند 90 °C.', 'The model: a 13.8 kV source that holds its voltage (no MV impedance), all the houses at the feeder end, and the cable resistance at 90 °C.'),
  approx: T('الصيغ التقريبية تستعمل U = 400 V وتهمل الحدّ المتعامد، فتعطي ارتفاعًا أكبر من النموذج، أي في الجانب الآمن (الفرق بالأرقام في «للمتقدمين»).', 'The approximate formulas use U = 400 V and drop the quadrature term, so they give a larger rise than the model, on the safe side (the difference in numbers is in «Going further»).'),
  limits: T('380-420 V حدّ جودة التغذية عند كل مشترك؛ أما 90-110 % فمدى يتحمّله العاكس ويستمر فيه بالعمل، وليس حدًّا للتغذية.', '380-420 V is the supply-quality limit at every customer; 90-110 % is the range in which the inverter keeps running, not a supply limit.'),
  month: T('عامل الإنتاج k عامل سنوي واحد من PVGIS، وملف الحمل ملف مارس في الأشهر كلها.', 'The output factor k is one yearly factor from PVGIS, and the load profile is the March one in every month.'),
  sign: T('هذا المختبر يقول «يمتص» و«يُنتج» للقدرة غير الفعّالة للعاكس، لا «متقدم» و«متأخر» (السبب في «للمتقدمين»).', 'This lab says «absorbs» and «produces» for the inverter\'s reactive power, never «leading» or «lagging» (the reason is in «Going further»).'),
  qv: T('القيم الافتراضية لمنحنى Q(V) لدى SEC للأنظمة فوق 11 kW، والموزّع يختار الإعداد.', 'SEC\'s default Q(V) values apply to systems above 11 kW, and the distributor chooses the setting.'),
  safe: T('إجراء عام تعليمي - اتبع تعليمات جهة عملك.', 'A general teaching procedure - follow your employer\'s instructions.'),
};

export const HOWTO: Text[] = [
  T('اجمع المدخلات: R و X للكابل من ورقة بياناته، ومقاومة المحوّل ومفاعلته من تقرير الاختبار ولوحة البيانات، وطول المغذّي من المخطط، والحمل والألواح من دراسة الأحمال وطلبات الربط، وحدّ الجهد من معايير الربط.', 'Collect the inputs: R and X of the cable from its datasheet; the transformer resistance and reactance from the test report and the nameplate; the feeder length from the diagram; the load and the PV from the load study and the connection applications; the voltage limit from the connection standard.'),
  T('احسب المقاومة حتى آخر المغذّي وفرق الجهد في أسوأ حالة (الموضوع 1).', 'Compute the resistance to the feeder end and the voltage difference in the worst case (topic 1).'),
  T('قدّر السعة الاستيعابية، وقارنها بحدّ تيار الكابل وقدرة المحوّل (الموضوع 2).', 'Estimate the hosting capacity and compare it with the cable current limit and the transformer rating (topic 2).'),
  T('راجع يوم المحوّل بالساعة (الموضوع 3).', 'Check the transformer\'s day hour by hour (topic 3).'),
  T('إن احتجت، راجع أثر إعداد القدرة غير الفعّالة في الجهد والتيار (الموضوع 4).', 'If needed, check what the reactive-power setting does to the voltage and the current (topic 4).'),
  T('قبل أي عمل على المغذّي اتبع الموضوع 5 وإجراء جهة عملك.', 'Before any work on the feeder, follow topic 5 and your employer\'s procedure.'),
];

/** Intros of the worked examples (rule 4: the inputs block carries every number; the intro only says what is asked). */
export const WORKED = {
  e1: T('كل الخطوات محلولة لك؛ افتحها واحدة بعد أخرى بزر «الخطوة التالية».', 'Every step is worked for you; open them one by one with «Next step».'),
  e3: T('كل الخطوات عليك.', 'Every step is yours.'),
  e4: T('الخطوة الأخيرة عليك.', 'The last step is yours.'),
  e2: T('الخطوتان الأخيرتان عليك.', 'The last two steps are yours.'),
};
