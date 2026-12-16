/**
 * The concept map (D-106, docs/CONCEPT-MAP.md): every concept the app teaches or uses, with its prerequisites, the unit
 * it belongs to and the path station that teaches it. Pure data (no three.js, no UI), read by the path, the
 * encyclopedia («الموسوعة» links each entry to the station that teaches it) and tests/unit/concepts.test.ts, which
 * fails when a station, a lab or a lesson uses a concept whose prerequisites were not taught at an earlier station.
 *
 * Units (whole, then parts, then whole):
 *   0 the big picture: the journey of electricity from plant to home (the 3D lesson «رحلة الكهرباء»)
 *   1 basics shown in that world: four 3D lessons (voltage, current and power; AC and 60 Hz; three phases; why the
 *     voltage is raised and lowered), then the power and three-phase labs as practice (D-107)
 *   2 the parts up close: four 3D lessons (the package substation; the RMU from the inside; the transformer from the
 *     inside; the MV cable), then the exhibits and the transformer lab as practice (D-108)
 *   3 when things go wrong: faults, short circuit, protection (fuse, relay, IDMT, transformer protection)
 *   4 operating the network: fault finding, isolation, restoration (the game), safety, interlocking, earthing
 *   5 planning and growth: cable sizing, transformer loading and heat, EV charging, rooftop PV, reliability
 */
import { LESSONS } from './lessons';
import type { Text } from './lesson';

export interface Concept {
  id: string;
  unit: number;
  name: Text;
  /** one line */
  def: Text;
  /** concept ids that must be taught first */
  pre: string[];
  /** source ids of a fact in the definition */
  src?: string;
}

const T = (ar: string, en: string): Text => ({ ar, en });
const c = (id: string, unit: number, ar: string, en: string, dar: string, den: string, pre: string[] = [], src?: string): Concept => ({ id, unit, name: T(ar, en), def: T(dar, den), pre, src });

export const CONCEPTS: Concept[] = [
  // ---- unit 0: the big picture (journey:u0)
  c('grid', 0, 'الشبكة الكهربائية', 'Power system', 'كل ما بين محطة التوليد والبيت: التوليد، ثم النقل، ثم التوزيع.', 'Everything between the power plant and the home: generation, then transmission, then distribution.'),
  c('generation', 0, 'محطة التوليد', 'Power plant', 'مكان يحوّل طاقة الوقود (بمولّدات) أو ضوء الشمس (بألواح) إلى كهرباء.', 'A place that turns the energy of fuel (with generators) or sunlight (with panels) into electricity.', ['grid']),
  c('voltage', 0, 'الجهد', 'Voltage', 'الدفع الكهربائي الذي يحرّك التيار، ويُقاس بالفولت (V)؛ 1 kV = 1000 V.', 'The electrical push that drives current, measured in volts (V); 1 kV = 1000 V.'),
  c('current', 0, 'التيار', 'Current', 'سريان الكهرباء في موصل، ويُقاس بالأمبير (A).', 'The flow of electricity in a conductor, measured in amperes (A).', ['voltage']),
  c('power-basic', 0, 'القدرة', 'Power', 'الطاقة التي تحملها الكهرباء في كل ثانية، بالواط (W)؛ في أبسط حالة = الجهد × التيار.', 'The energy electricity carries each second, in watts (W); in the simplest case, voltage × current.', ['voltage', 'current']),
  c('transformer', 0, 'المحوّل', 'Transformer', 'جهاز يغيّر الجهد إلى أعلى أو إلى أدنى.', 'A machine that changes voltage up or down.', ['voltage']),
  c('step-up', 0, 'محوّل الرفع', 'Step-up transformer', 'محوّل عند محطة التوليد يرفع جهد المولّد إلى جهد النقل.', 'A transformer at the plant that raises the generator voltage to the transmission voltage.', ['transformer', 'generation']),
  c('hv-current', 0, 'جهد أعلى، تيار أقل', 'Higher voltage, lower current', 'للقدرة نفسها، كلما ارتفع الجهد قلّ التيار، لأن القدرة = الجهد × التيار.', 'For the same power, the higher the voltage the lower the current, because power = voltage × current.', ['power-basic', 'step-up']),
  c('losses', 0, 'الخسائر', 'Losses', 'طاقة تضيع حرارةً في الأسلاك؛ مضاعفة التيار تجعلها أربعة أضعاف.', 'Energy lost as heat in the wires; doubling the current makes it four times larger.', ['current']),
  c('hv-why', 0, 'لماذا يُنقل بجهد عالٍ', 'Why transmit at high voltage', 'الجهد العالي يعني تيارًا أقل، والتيار الأقل يعني خسائر أقل.', 'High voltage means less current, and less current means lower losses.', ['hv-current', 'losses']),
  c('transmission', 0, 'شبكة النقل', 'Transmission grid', 'خطوط على أبراج تنقل الكهرباء بجهد عالٍ؛ جهودها القياسية في السعودية 110 و115 و132 و230 و380 kV.', 'Lines on towers that carry electricity at high voltage; the Saudi standard voltages are 110, 115, 132, 230 and 380 kV.', ['hv-why'], 'KSA-03'),
  c('step-down', 0, 'خفض الجهد', 'Stepping down', 'محوّل يخفض الجهد قرب مكان استعمال الكهرباء.', 'A transformer lowers the voltage near where electricity is used.', ['transformer', 'transmission']),
  c('bulk', 0, 'محطة إمداد رئيسية', 'Bulk supply substation', 'تخفض 380 kV إلى 132 kV للخطوط التي تدخل المدينة (مثال الرياض).', 'Steps 380 kV down to 132 kV for the lines entering the city (Riyadh example).', ['step-down'], 'KSA-32'),
  c('substation', 0, 'محطة التحويل', 'Grid substation', 'تخفض 132 kV إلى 13.8 kV وتُخرج المغذّيات إلى الأحياء.', 'Steps 132 kV down to 13.8 kV and sends the feeders out to the districts.', ['step-down'], 'KSA-31'),
  c('mv', 0, 'الجهد المتوسط', 'Medium voltage', 'جهد التوزيع داخل الأحياء: 13.8 kV في هذا التطبيق (وفي السعودية أيضًا 11 و33 و34.5 kV).', 'The distribution voltage inside the districts: 13.8 kV in this app (11, 33 and 34.5 kV are also in use in Saudi Arabia).', ['substation'], 'KSA-02, KSA-09'),
  c('cable', 0, 'الكابل الأرضي', 'Underground cable', 'موصلات معزولة تُمدّ تحت الأرض.', 'Insulated conductors laid under the ground.', ['current']),
  c('feeder', 0, 'المغذّي', 'Feeder', 'دائرة كابل 13.8 kV تخرج من محطة التحويل لتغذي جزءًا من المدينة.', 'A 13.8 kV cable circuit that leaves the grid substation to supply part of the city.', ['mv', 'cable', 'substation']),
  c('ring', 0, 'الحلقة', 'Ring', 'مغذّيات ممدودة في حلقة، فتصل الكهرباء إلى كل نقطة من جهتين.', 'Feeders laid in a loop, so electricity can reach each point from two sides.', ['feeder'], 'KSA-02'),
  c('switch', 0, 'المفتاح', 'Switch', 'جهاز يصل الدائرة الكهربائية أو يفصلها.', 'A device that connects or disconnects an electric circuit.', ['current']),
  c('rmu', 0, 'وحدة الحلقة الرئيسية (RMU)', 'Ring main unit (RMU)', 'مفتاحان للحلقة ومخرج ثالث يغذّي المحوّل، في وحدة واحدة عند كل نقطة.', 'Two ring switches and a third way out that feeds the transformer, in one unit at each point.', ['ring', 'switch'], 'KSA-02'),
  c('dist-tx', 0, 'محوّل التوزيع', 'Distribution transformer', 'يخفض 13.8 kV إلى 400/230 V للبيوت.', 'Steps 13.8 kV down to 400/230 V for the homes.', ['step-down', 'rmu'], 'KSA-02'),
  c('lv', 0, 'الجهد المنخفض', 'Low voltage', 'الجهد الذي تستعمله البيوت: 400/230 V.', 'The voltage homes use: 400/230 V.', ['dist-tx'], 'KSA-01'),
  c('lv-cable', 0, 'كابل الجهد المنخفض', 'Low-voltage cable', 'يحمل الكهرباء من محوّل التوزيع إلى البيوت.', 'Carries electricity from the distribution transformer to the homes.', ['lv', 'cable']),

  // ---- unit 1: basics (3D lessons u1-1 … u1-4, then lab:power and lab:3ph)
  c('ac', 1, 'التيار المتردد', 'Alternating current', 'جهد وتيار يعكسان اتجاههما بمعدل ثابت كل ثانية؛ المحوّل لا يعمل إلا به.', 'Voltage and current that reverse direction at a fixed rate every second; the transformer works only with it.', ['voltage', 'current', 'transformer']),
  c('frequency', 1, 'التردد (60 Hz)', 'Frequency (60 Hz)', 'عدد الدورات الكاملة في الثانية؛ الشبكة السعودية تعمل على 60 Hz.', 'The number of full cycles each second; the Saudi grid runs at 60 Hz.', ['ac'], 'KSA-02, KSA-03'),
  c('rms', 1, 'القيمة الفعّالة', 'RMS value', 'قيمة ثابتة لجهد أو تيار متردد تعطي حرارة التيار المستمر نفسها.', 'The steady value of an AC voltage or current that gives the same heating as direct current.', ['ac']),
  c('phase-angle', 1, 'زاوية الطور', 'Phase angle', 'بكم درجة تسبق موجةٌ موجةً أخرى في الدورة أو تتأخر عنها، مثل التيار عن الجهد.', 'By how many degrees one wave leads or lags another within the cycle, such as the current against the voltage.', ['ac', 'frequency']),
  c('resistance', 1, 'المقاومة', 'Resistance', 'ما يعيق التيار ويحوّل الطاقة إلى حرارة، بالأوم (Ω).', 'What opposes current and turns energy into heat, in ohms (Ω).', ['current', 'voltage']),
  c('impedance', 1, 'الممانعة', 'Impedance', 'مقاومة ومفاعلة معًا، تعيقان التيار المتردد.', 'Resistance and reactance together, opposing alternating current.', ['resistance', 'ac']),
  c('pq', 1, 'القدرة الفعّالة وغير الفعّالة والظاهرية', 'Active, reactive and apparent power', 'الجهد × التيار من الوحدة 0 هو S بالـVA؛ P = S × معامل القدرة بالواط تؤدي العمل، و Q تتبادل الطاقة ذهابًا وإيابًا.', 'The voltage × current of Unit 0 is S, in VA; P = S × power factor, in W, does the work, and Q swaps energy back and forth.', ['power-basic', 'rms', 'phase-angle']),
  c('pf', 1, 'معامل القدرة', 'Power factor', 'P ÷ S: نسبة القدرة التي تؤدي عملًا.', 'P ÷ S: the share of the power that does work.', ['pq']),
  c('pfc', 1, 'تحسين معامل القدرة', 'Power-factor correction', 'مكثّفات تعطي Q محليًا فيقل التيار في الشبكة.', 'Capacitors supply Q locally, so the network current falls.', ['pf']),
  c('i2r', 1, 'خسائر I²R', 'I²R losses', 'الحرارة في موصل = مربع التيار × المقاومة.', 'The heat in a conductor = current squared × resistance.', ['losses', 'resistance']),
  c('energy', 1, 'الطاقة الكهربائية (kWh)', 'Electrical energy (kWh)', 'القدرة × الزمن؛ عدّاد البيت يعدّها بالكيلوواط ساعة (kWh).', 'Power × time; the home\'s meter counts it in kilowatt-hours (kWh).', ['power-basic']),
  c('ratio', 1, 'نسبة التحويل', 'Turns ratio', 'في المحوّل المثالي نسبة الجهدين = نسبة لفّات الملفين، والتياران بالنسبة المعكوسة.', 'In an ideal transformer the ratio of the voltages equals the ratio of the turns of its two windings; the currents go by the inverse ratio.', ['transformer', 'ac']),
  c('vdrop', 1, 'هبوط الجهد', 'Voltage drop', 'نقص الجهد على طول الكابل بسبب ممانعته والتيار المار فيه.', 'The fall in voltage along a cable caused by its impedance and its current.', ['impedance']),
  c('three-phase', 1, 'النظام ثلاثي الأطوار', 'Three-phase system', 'ثلاثة جهود متساوية بينها 120° في الدورة، على ثلاثة موصلات.', 'Three equal voltages 120° apart in the cycle, on three conductors.', ['ac', 'phase-angle']),
  c('line-phase', 1, 'جهد الخط وجهد الطور', 'Line and phase voltage', 'جهد الخط = √3 × جهد الطور: 400 V بين طورين و 230 V بين طور والتعادل.', 'Line voltage = √3 × phase voltage: 400 V between two phases and 230 V from a phase to neutral.', ['three-phase', 'lv'], 'KSA-01'),
  c('neutral', 1, 'التعادل', 'Neutral', 'موصل العودة المشترك من نقطة النجمة.', 'The common return conductor from the star point.', ['three-phase']),
  c('star-delta', 1, 'نجمة ودلتا', 'Star and delta', 'طريقتا توصيل الملفات الثلاثة: بنقطة مشتركة، أو طرفًا بطرف في حلقة.', 'The two ways to connect three windings: to a common point, or end to end in a ring.', ['three-phase', 'neutral']),
  c('power-3ph', 1, 'القدرة ثلاثية الأطوار', 'Three-phase power', 'S = √3 × جهد الخط × التيار.', 'S = √3 × line voltage × current.', ['three-phase', 'line-phase', 'pq']),

  // ---- unit 2: the parts up close
  c('package', 2, 'محطة التوزيع المدمجة', 'Package substation', 'RMU ومحوّل ولوحة جهد منخفض في وحدة واحدة على الرصيف: 500 أو 1000 أو 1500 kVA.', 'An RMU, a transformer and an LV board in one unit on the pavement: 500, 1000 or 1500 kVA.', ['rmu', 'dist-tx', 'lv'], 'KSA-02'),
  c('lv-board', 2, 'لوحة الجهد المنخفض', 'LV board', 'لوحة تتفرّع منها كابلات الجهد المنخفض، ولكل منها قاطع يحميه.', 'The board the LV cables branch from, each through its own breaker.', ['lv', 'lv-cable']),
  c('busbar', 2, 'قضيب التوزيع', 'Busbar', 'قضيب لكل طور يربط وحدات اللوحة.', 'A bar per phase that joins the units of a switchboard.', ['three-phase', 'switch']),
  c('lbs', 2, 'مفتاح الفصل تحت الحمل', 'Load-break switch', 'مفتاح يفصل تيار الحمل العادي.', 'A switch that breaks normal load current.', ['switch']),
  c('cb', 2, 'القاطع', 'Circuit breaker', 'مفتاح يستطيع قطع تيارات كبيرة جدًا، أكبر بكثير من تيار الحمل.', 'A switch able to break very large currents, far above load current.', ['switch', 'lbs']),
  c('fuse', 2, 'المصهر', 'Fuse', 'سلك ينصهر فيفتح الدائرة إذا زاد التيار عن حدّه زمنًا كافيًا.', 'A wire that melts and opens the circuit when the current stays above its limit long enough.', ['current']),
  c('earthing', 2, 'التأريض', 'Earthing', 'وصل جزء معدني أو موصل بالأرض بموصل منخفض المقاومة.', 'Connecting a metal part or a conductor to the earth through a low-resistance conductor.', ['resistance']),
  c('earthing-switch', 2, 'مفتاح التأريض', 'Earthing switch', 'يصل موصلات الكابل الثلاثة بالأرض وببعضها قبل العمل عليه.', 'Connects the three cable conductors to earth and to each other before work on it.', ['earthing', 'switch', 'cable']),
  c('three-pos', 2, 'المفتاح ثلاثي الأوضاع', 'Three-position switch', 'موصول، مفصول، مؤرَّض؛ يمر دائمًا بوضع الفصل.', 'Closed, open, earthed; it always passes through open.', ['earthing-switch', 'lbs']),
  c('mech-interlock', 2, 'التعشيق الميكانيكي', 'Mechanical interlock', 'قفل داخل اللوحة يجعل الحركة الخطأ مستحيلة، مثل فتح حجرة الكابل قبل التأريض.', 'A lock inside the switchgear that makes a wrong move impossible, such as opening the cable box before earthing.', ['three-pos']),
  c('vpis', 2, 'مؤشر وجود الجهد', 'Voltage presence indicator', 'مصابيح تضيء ما دام الكابل مكهربًا؛ انطفاؤها لا يثبت انعدام الجهد.', 'Lamps lit while the cable is live; a dark lamp does not prove it dead.', ['voltage', 'rmu']),
  c('sf6', 2, 'غاز SF6', 'SF6 gas', 'غاز عازل يملأ خزان الـRMU ويطفئ قوس الفصل.', 'An insulating gas that fills the RMU tank and quenches the switching arc.', ['rmu', 'switch']),
  c('rmu-parts', 2, 'أجزاء الـRMU', 'Parts of the RMU', 'الخزان والقضبان والمفاتيح والمصهر أو القاطع وحجرة الكابل وآلية التشغيل.', 'The tank, busbars, switches, fuse or breaker, cable box and operating mechanism.', ['busbar', 'sf6', 'three-pos', 'cb', 'fuse']),
  c('tx-parts', 2, 'أجزاء المحوّل', 'Parts of the transformer', 'القلب والملفّات والزيت والخزان والعوازل ومبدّل الجهد وخزان التمدّد.', 'Core, windings, oil, tank, bushings, tap changer and conservator.', ['dist-tx']),
  c('uk', 2, 'جهد القصر النسبي uk', 'Short-circuit voltage uk', 'ممانعة المحوّل بنسبة مئوية؛ تحدد هبوط الجهد فيه وتيار العطل خلفه.', 'The transformer impedance in per cent; it sets its voltage drop and the fault current behind it.', ['impedance', 'ratio', 'vdrop']),
  c('tx-losses', 2, 'مفاقيد المحوّل وكفاءته', 'Transformer losses and efficiency', 'مفاقيد القلب ثابتة، ومفاقيد الملفات تكبر مع مربع الحمل.', 'Core losses are fixed; winding losses grow with the square of the load.', ['tx-parts', 'i2r']),
  c('tap', 2, 'مبدّل الجهد', 'Tap changer', 'يغيّر عدد اللفّات المستعملة لضبط الجهد الخارج؛ يُشغَّل والمحوّل مفصول.', 'Changes the number of turns used to adjust the output voltage; operated with the transformer off.', ['tx-parts']),
  c('dyn11', 2, 'Dyn11', 'Dyn11', 'دلتا على 13.8 kV ونجمة بتعادل على 400 V، وجهود الجهد المنخفض متقدّمة 30°.', 'Delta on 13.8 kV, star with neutral on 400 V, the LV voltages 30° ahead.', ['star-delta', 'ratio']),
  c('tx-parallel', 2, 'التشغيل المتوازي', 'Parallel operation', 'محوّلان على قضيب واحد يتقاسمان الحمل إذا تساوت نسبتهما و uk وتوصيلهما.', 'Two transformers on one busbar share the load when their ratio, uk and connection match.', ['uk', 'dyn11']),
  c('cable-layers', 2, 'طبقات كابل الجهد المتوسط', 'Layers of an MV cable', 'الموصل، وعازل XLPE بين طبقتي شبه موصل، والشاشة المعدنية، والتسليح، والغلاف.', 'Conductor, XLPE insulation between two semiconducting layers, metallic screen, armour and sheath.', ['cable', 'mv']),
  c('cable-screen', 2, 'الشاشة المعدنية', 'Metallic screen', 'الطبقة المؤرّضة حول عازل كل موصل؛ تحمل تيار العطل الأرضي.', 'The earthed layer around each core’s insulation; it carries earth-fault current.', ['cable-layers', 'earthing']),

  // ---- unit 3: when things go wrong
  c('fault', 3, 'العطل', 'Fault', 'مسار غير مقصود للتيار، مثل عازل كابل تالف.', 'An unintended path for current, such as damaged cable insulation.', ['current', 'cable']),
  c('short-circuit', 3, 'تيار القصر', 'Short-circuit current', 'التيار في العطل، ولا يحدّه إلا ممانعة الطريق من المصدر.', 'The current in a fault, limited only by the impedance of the path from the source.', ['fault', 'impedance']),
  c('fault-level', 3, 'مستوى القصر Ik3', 'Fault level Ik3', 'تيار عطل الأطوار الثلاثة في نقطة، بطريقة IEC 60909.', 'The three-phase fault current at a point, by the IEC 60909 method.', ['short-circuit', 'three-phase', 'uk']),
  c('per-unit', 3, 'الوحدة النسبية', 'Per unit', 'كل قيمة مقسومة على قيمة أساس، فتُجمع ممانعات الجهود المختلفة.', 'Every value divided by a base value, so impedances at different voltages add up.', ['impedance', 'ratio']),
  c('earth-fault', 3, 'العطل الأرضي', 'Earth fault', 'عطل بين طور والأرض، يعود تياره عبر الأرض والشاشة.', 'A fault from a phase to earth, whose current returns through earth and the screen.', ['fault', 'earthing', 'neutral', 'cable-screen']),
  c('ner', 3, 'مقاومة تأريض التعادل', 'Neutral earthing resistor', 'مقاومة بين نقطة النجمة والأرض تحدّ تيار العطل الأرضي.', 'A resistor between the star point and earth that limits earth-fault current.', ['earth-fault', 'star-delta']),
  c('protection', 3, 'الحماية', 'Protection', 'ما يكشف العطل ويفصله قبل أن يتلف الكابل أو المعدة.', 'What detects a fault and disconnects it before the cable or equipment is damaged.', ['fault', 'cb']),
  c('relay', 3, 'المرحّل', 'Relay', 'جهاز يقيس التيار ويأمر القاطع بالفصل.', 'A device that measures current and tells the breaker to trip.', ['protection']),
  c('idmt', 3, 'المنحنى الزمني العكسي (IDMT)', 'Inverse time (IDMT)', 'كلما زاد التيار قلّ زمن الفصل.', 'The larger the current, the shorter the trip time.', ['relay', 'short-circuit']),
  c('grading', 3, 'التنسيق', 'Grading', 'يفصل المرحّل الأقرب إلى العطل أولًا، ويبقى الباقي.', 'The relay nearest the fault trips first; the rest stay in.', ['idmt']),
  c('cti', 3, 'هامش التنسيق', 'Grading margin', 'الفرق بين زمني فصل مرحّلين متتاليين على العطل نفسه.', 'The time difference between two relays in series on the same fault.', ['grading']),
  c('ct', 3, 'محوّل التيار', 'Current transformer', 'يعطي المرحّل نسخة صغيرة من تيار الموصل.', 'Gives the relay a small copy of the conductor current.', ['ratio', 'relay']),
  c('inrush', 3, 'تيار الاندفاع', 'Inrush current', 'تيار كبير قصير عند تغذية المحوّل، ليس عطلًا.', 'A large, short current when a transformer is energised; not a fault.', ['transformer', 'current']),
  c('tx-protection', 3, 'حماية المحوّل', 'Transformer protection', 'مصهر أو قاطع ومرحّل يفصلان عطل المحوّل دون الفصل عند الاندفاع.', 'A fuse, or a breaker and relay, that clear a transformer fault without tripping on inrush.', ['fuse', 'relay', 'ct', 'inrush', 'grading']),

  // ---- unit 4: operating the network
  c('trip', 4, 'فصل المغذّي', 'Feeder trip', 'قاطع المغذّي في المحطة يفصل عند العطل، فتنقطع الكهرباء خلفه.', 'The feeder breaker at the substation trips on a fault, and everything behind it loses supply.', ['protection', 'feeder']),
  c('fpi', 4, 'مؤشر مرور العطل', 'Fault passage indicator', 'يرفع علمًا إذا مرّ به تيار العطل.', 'Raises a flag when fault current has passed it.', ['fault', 'rmu']),
  c('nop', 4, 'نقطة الفتح الطبيعية', 'Normally open point', 'المفتاح المتروك مفتوحًا في الحلقة؛ إغلاقه يغذّي من الجهة الأخرى.', 'The ring switch left open; closing it feeds from the other side.', ['ring', 'switch']),
  c('fault-finding', 4, 'تحديد موقع العطل', 'Fault location', 'الكابل المعطوب بين آخر مؤشر مرفوع وأول مؤشر منخفض.', 'The faulted cable lies between the last raised indicator and the first lowered one.', ['fpi', 'trip']),
  c('isolation', 4, 'عزل العطل', 'Isolation', 'فتح المفتاحين على طرفي الكابل المعطوب.', 'Opening the switches at both ends of the faulted cable.', ['fault-finding', 'switch']),
  c('restoration', 4, 'إعادة التغذية', 'Restoration', 'إعادة إغلاق القاطع، ثم نقطة الفتح، لتعود الكهرباء لكل من لم يعد على الكابل المعطوب.', 'Re-closing the breaker, then the open point, so everyone off the faulted cable is supplied again.', ['isolation', 'nop']),
  c('lbs-limit', 4, 'ما لا يقطعه المفتاح', 'What a switch cannot break', 'مفتاح الفصل تحت الحمل لا يقطع تيار القصر؛ القاطع يقطعه.', 'A load-break switch cannot break short-circuit current; a breaker can.', ['lbs', 'cb', 'short-circuit']),
  c('earth-fpi', 4, 'المؤشر الأرضي فقط', 'Earth-only indicator', 'لا يرى عطلًا بلا تيار أرضي، فعلمه المنخفض لا يثبت شيئًا.', 'It cannot see a fault without earth current, so its lowered flag proves nothing.', ['fpi', 'earth-fault']),
  c('safety-rules', 4, 'قواعد السلامة', 'Safety rules', 'افصل، أمّن ضد الإعادة، تحقّق من انعدام الجهد، أرّض، ثم احجز ما حولك.', 'Disconnect, secure against re-closing, prove dead, earth, then guard what is near.', ['isolation', 'earthing-switch', 'vpis', 'mech-interlock']),
  c('permit', 4, 'تصريح العمل', 'Permit to work', 'وثيقة لا تصدر إلا بعد العزل والتأمين والتأريض.', 'A document issued only once the section is isolated, secured and earthed.', ['safety-rules']),
  c('interlock-kinds', 4, 'أنواع التعشيق', 'Kinds of interlock', 'ميكانيكي، ومفاتيح محتجزة، وكهربائي، ومنطق حماية مثل الحجب العكسي.', 'Mechanical, trapped key, electrical, and protection logic such as reverse blocking.', ['mech-interlock', 'relay', 'grading', 'safety-rules']),
  c('epr', 4, 'ارتفاع جهد الأرض', 'Earth potential rise', 'عند العطل الأرضي يرتفع جهد الأرض حول المحطة = تيار الأرض × مقاومة التأريض.', 'In an earth fault the ground around the substation rises in voltage = earth current × earthing resistance.', ['earth-fault', 'resistance']),
  c('touch-step', 4, 'جهد اللمس والخطوة', 'Touch and step voltage', 'فرق الجهد بين اليد والقدم، أو بين القدمين، قرب قطب التأريض.', 'The voltage between hand and feet, or between the feet, near an earth electrode.', ['epr']),
  c('scada', 4, 'سكادا ووحدة RTU', 'SCADA and the RTU', 'تقرأ حالة الـRMU وتنفّذ أوامر الفتح والإغلاق عن بُعد.', 'Read the RMU state and carry out open and close commands remotely.', ['rmu', 'switch']),

  // ---- unit 5: planning and growth
  c('ampacity', 5, 'سعة تيار الكابل', 'Cable ampacity', 'أكبر تيار يحمله الكابل دون أن يتجاوز عازله حرارته المسموحة، مع معاملات التصحيح.', 'The largest current a cable carries without its insulation exceeding its allowed temperature, with correction factors.', ['cable-layers', 'i2r']),
  c('cable-sc', 5, 'تحمّل القصر I²t', 'Short-circuit withstand I²t', 'الكابل يتحمّل تيار العطل حتى تفصله الحماية.', 'The cable withstands the fault current until protection clears it.', ['ampacity', 'fault-level', 'protection']),
  c('cable-size', 5, 'اختيار مقطع الكابل', 'Cable sizing', 'أصغر مقطع يحقق السعة وهبوط الجهد وتحمّل القصر معًا.', 'The smallest size that meets ampacity, voltage drop and short-circuit withstand together.', ['ampacity', 'vdrop', 'cable-sc']),
  c('hot-spot', 5, 'النقطة الأسخن في المحوّل', 'Transformer hot spot', 'أسخن نقطة في الملف؛ ترتفع مع الحمل وحرارة الجو.', 'The hottest point of the winding; it rises with load and ambient temperature.', ['tx-losses']),
  c('ageing', 5, 'تقادم العزل', 'Insulation ageing', 'كل 6 K فوق الحرارة المرجعية تضاعف سرعة تقادم العزل الورقي (IEC 60076-7).', 'Every 6 K above the reference temperature doubles the ageing rate of paper insulation (IEC 60076-7).', ['hot-spot']),
  c('ev', 5, 'شحن السيارات الكهربائية', 'EV charging', 'حمل جديد كبير في المساء؛ الشحن المُدار ينقله إلى الليل.', 'A large new evening load; managed charging moves it into the night.', ['hot-spot', 'power-3ph']),
  c('pv', 5, 'الألواح الشمسية على السطح', 'Rooftop PV', 'توليد صغير عند المشترك على شبكة الجهد المنخفض.', 'Small generation at the customer on the LV network.', ['generation', 'lv-cable']),
  c('pv-rise', 5, 'ارتفاع الجهد ظهرًا', 'Midday voltage rise', 'تيار الألواح العائد يرفع الجهد في آخر المغذّي.', 'Current flowing back from PV raises the voltage at the far end of the feeder.', ['pv', 'vdrop']),
  c('hosting', 5, 'السعة الاستيعابية', 'Hosting capacity', 'أكبر قدرة ألواح يحملها المغذّي دون تجاوز حدود الجهد أو التيار.', 'The most PV a feeder takes without breaking its voltage or current limits.', ['pv-rise', 'ampacity']),
  c('pv-q', 5, 'امتصاص Q بالعاكس', 'Reactive absorption by the inverter', 'العاكس يمتص قدرة غير فعّالة فيخفض ارتفاع الجهد.', 'The inverter absorbs reactive power, which lowers the voltage rise.', ['pv-rise', 'pq']),
  c('reliability', 5, 'مؤشرات الموثوقية', 'Reliability indices', 'SAIFI عدد الانقطاعات، و SAIDI مدتها، لكل مشترك في السنة.', 'SAIFI counts interruptions and SAIDI their minutes, per customer per year.', ['restoration']),
  c('flisr', 5, 'FLISR', 'FLISR', 'تحديد العطل وعزله وإعادة التغذية تلقائيًا عبر سكادا.', 'Fault location, isolation and service restoration done automatically through SCADA.', ['reliability', 'scada', 'fault-finding']),
  c('sld', 5, 'المخطط أحادي الخط', 'Single-line diagram', 'رسم الشبكة بخط واحد للأطوار الثلاثة، برموز IEC للقاطع والمفتاح والمصهر.', 'The network drawn with one line for the three phases, with IEC symbols for breaker, switch and fuse.', ['rmu-parts', 'tx-protection']),
];

export const CONCEPT = new Map(CONCEPTS.map((x) => [x.id, x]));

/**
 * What each path station teaches and uses (journeys come from their lesson's steps, in order). Within a lab, the
 * concepts it teaches may build on each other in the lab's own order; everything it uses must come from earlier stations.
 */
export const STATION_CONCEPTS: Record<string, { teaches: string[]; uses: string[] }> = {
  // unit 1: the 3D lessons u1-1 … u1-4 teach resistance, energy, AC, frequency, RMS, phase angle, three phases, the
  // neutral, line and phase voltage, I²R and the turns ratio (D-107); the two labs practise them and teach the rest
  'lab:power': { teaches: ['impedance', 'pq', 'pf', 'pfc', 'vdrop'], uses: ['power-basic', 'cable', 'losses', 'resistance', 'ac', 'frequency', 'rms', 'phase-angle', 'i2r'] },
  'lab:3ph': { teaches: ['star-delta', 'power-3ph'], uses: ['ac', 'pq', 'lv', 'three-phase', 'line-phase', 'neutral'] },
  'check:7': { teaches: [], uses: ['pq', 'power-3ph'] },
  // unit 2
  // unit 2: the 3D lessons u2-1 … u2-4 teach the package substation, the LV board and busbars, earthing, the RMU's
  // switches, fuse, interlock, VPIS and SF6, the transformer's parts, tap changer, Dyn11, uk and losses, and the cable's
  // layers and screen (D-108); the exhibits and the transformer lab practise them (the lab still teaches parallel operation)
  'gallery:substation': { teaches: [], uses: ['package', 'lv-board', 'busbar', 'earthing', 'rmu', 'dist-tx', 'lv-cable', 'ring'] },
  'gallery:rmu': { teaches: [], uses: ['rmu-parts', 'busbar', 'lbs', 'cb', 'fuse', 'earthing-switch', 'three-pos', 'mech-interlock', 'vpis', 'sf6', 'ring', 'three-phase'] },
  'gallery:tx': { teaches: [], uses: ['tx-parts', 'tap', 'dyn11', 'uk', 'tx-losses', 'dist-tx'] },
  'lab:tx': { teaches: ['tx-parallel'], uses: ['tx-parts', 'uk', 'tx-losses', 'dyn11', 'tap', 'impedance', 'vdrop', 'star-delta', 'line-phase', 'ratio'] },
  'gallery:cable': { teaches: [], uses: ['cable-layers', 'cable-screen', 'cable', 'mv', 'earthing'] },
  'check:6': { teaches: [], uses: ['ratio', 'uk', 'tx-losses', 'dyn11'] },
  // unit 3
  'lab:sc': { teaches: ['fault', 'short-circuit', 'fault-level', 'per-unit', 'earth-fault', 'ner'], uses: ['impedance', 'uk', 'three-phase', 'cable-screen', 'star-delta'] },
  'lab:idmt': { teaches: ['protection', 'relay', 'idmt', 'grading', 'cti'], uses: ['cb', 'fault-level', 'earth-fault'] },
  'lab:tprot': { teaches: ['ct', 'inrush', 'tx-protection'], uses: ['fuse', 'cb', 'relay', 'idmt', 'grading', 'fault-level', 'dist-tx'] },
  'check:3': { teaches: [], uses: ['fault-level', 'idmt', 'tx-protection'] },
  // unit 4: the game's lessons first (lesson 1 was the old first station)
  lesson1: { teaches: ['trip', 'fpi', 'fault-finding', 'nop', 'isolation', 'restoration'], uses: ['ring', 'rmu', 'switch', 'protection', 'cb', 'fault'] },
  lesson2: { teaches: ['lbs-limit'], uses: ['lbs', 'cb', 'short-circuit', 'isolation'] },
  lesson3: { teaches: ['earth-fpi'], uses: ['fpi', 'earth-fault', 'fault-finding'] },
  'field:isolate': { teaches: ['safety-rules'], uses: ['isolation', 'earthing-switch', 'vpis', 'mech-interlock', 'three-pos'] },
  lesson4: { teaches: ['permit'], uses: ['safety-rules', 'restoration'] },
  'lab:ilock': { teaches: ['interlock-kinds'], uses: ['mech-interlock', 'relay', 'grading', 'cb', 'safety-rules'] },
  'lab:earth': { teaches: ['epr', 'touch-step'], uses: ['earth-fault', 'earthing', 'ner', 'resistance'] },
  inspect: { teaches: ['scada'], uses: ['rmu-parts', 'sf6', 'fpi'] },
  'check:4': { teaches: [], uses: ['interlock-kinds', 'epr'] },
  // unit 5
  'lab:cable': { teaches: ['ampacity', 'cable-sc', 'cable-size'], uses: ['cable-layers', 'vdrop', 'fault-level', 'protection', 'i2r'] },
  'lab:load': { teaches: ['hot-spot', 'ageing', 'ev'], uses: ['tx-losses', 'power-3ph'] },
  'lab:pv': { teaches: ['pv', 'pv-rise', 'hosting', 'pv-q'], uses: ['vdrop', 'pq', 'lv-cable', 'ampacity', 'fuse', 'protection'] },
  'lab:rel': { teaches: ['reliability', 'flisr'], uses: ['restoration', 'scada', 'fault-finding', 'nop'] },
  review: { teaches: ['sld'], uses: ['rmu-parts', 'tx-protection', 'cb', 'lbs'] },
  'check:5': { teaches: [], uses: ['cable-size', 'hot-spot', 'hosting', 'reliability'] },
};

/** Where things that are not path stations belong: the second field procedure and the encyclopedia's cards. */
export const OTHER_CONCEPTS: Record<string, string> = {
  'field:restore': 'restoration',
  // «الموسوعة»: the big-picture stages (src/workshop/bigpicture.ts)
  'stage:gen': 'generation', 'stage:tx380': 'transmission', 'stage:bulk': 'bulk', 'stage:gs': 'substation',
  'stage:feeder': 'ring', 'stage:rmu': 'rmu', 'stage:tx': 'dist-tx', 'stage:lv': 'lv-cable',
  // «الموسوعة»: the cards (src/career/codex.ts)
  'card:loop': 'nop', 'card:rmu-role': 'rmu', 'card:package': 'package', 'card:lbs': 'lbs', 'card:cb': 'cb',
  'card:sec-config': 'rmu-parts', 'card:fuse-to-cb': 'tx-protection', 'card:ratings': 'rmu-parts', 'card:three-pos': 'three-pos',
  'card:flags': 'three-pos', 'card:earth-class': 'earthing-switch', 'card:interlock-kinds': 'interlock-kinds', 'card:vpis': 'vpis',
  'card:relay': 'relay', 'card:inrush': 'inrush', 'card:dy-ef': 'dyn11', 'card:cti': 'cti', 'card:sf6': 'sf6',
  'card:local-remote': 'scada', 'card:di-do': 'scada', 'card:sbo': 'scada', 'card:protocols': 'scada', 'card:efi': 'earth-fpi',
  'card:ats': 'scada', 'card:metered': 'sld', 'card:sld-symbols': 'sld', 'card:fuse-limit': 'tx-protection',
};

/** The glossary's terms (src/ui/glossary.ts, by English name) and the concept each belongs to. */
export const TERM_CONCEPTS: Record<string, string> = {
  'Grid station (132/13.8 kV)': 'substation', 'Open ring (open loop)': 'nop', 'Ring main unit (RMU)': 'rmu', 'Normally open point (NOP)': 'nop',
  'Fault passage indicator (FPI)': 'fpi', 'Earth-only FPI': 'earth-fpi', 'Residual current (3I₀)': 'earth-fault', 'Neutral earthing resistor (NER)': 'ner',
  Backfeed: 'restoration', 'Trial close': 'restoration', 'Isolate, secure, prove dead, earth': 'safety-rules', Interlock: 'interlock-kinds',
  'Reverse blocking': 'interlock-kinds', 'Permit to work': 'permit', 'Customer minutes lost (CML)': 'reliability', 'Cold-load pickup': 'restoration',
  'IDMT relay': 'idmt', 'Exploded view': 'tx-parts', 'Transformer tank': 'tx-parts', 'Core (three-limb)': 'tx-parts', 'Winding (LV, MV)': 'tx-parts',
  Bushing: 'tx-parts', 'Off-circuit tap changer (de-energised, DETC)': 'tap', Conservator: 'tx-parts', Busbar: 'busbar',
  'Three-position switch': 'three-pos', 'Earthing switch (earthing contacts)': 'earthing-switch', 'MV fuse (fuse-switch)': 'fuse',
  'Vacuum interrupter': 'cb', 'Cable compartment': 'rmu-parts', 'SF6 gas tank': 'sf6', 'Operating mechanism': 'rmu-parts', Enclosure: 'rmu-parts',
  'Fault-current path': 'short-circuit', 'Return path': 'earth-fault', 'Star point (neutral point)': 'neutral', 'Delta winding': 'star-delta', Dyn11: 'dyn11',
  'Cable screen (metallic screen)': 'cable-screen', 'Voltage presence indicating system (VPIS)': 'vpis', 'Mimic diagram': 'rmu-parts',
  'Fuse canister': 'fuse', 'Earth bar': 'rmu-parts',
};

/** The station that teaches a concept: a journey's step (1-based) or another station. */
export function taughtAt(id: string): { station: string; step?: number } | null {
  for (const [lid, l] of Object.entries(LESSONS)) {
    const i = l.steps.findIndex((s) => s.teaches.includes(id));
    if (i >= 0) return { station: `journey:${lid}`, step: i + 1 };
  }
  for (const [st, x] of Object.entries(STATION_CONCEPTS)) if (x.teaches.includes(id)) return { station: st };
  return null;
}

/**
 * Where an encyclopedia entry is taught (D-106: «الموسوعة» is for looking things up; each entry links back to the path
 * station that teaches it). `key` is an OTHER_CONCEPTS key (`stage:<id>`, `card:<id>`) or a concept id.
 */
export function teachingStation(key: string): { station: string; step?: number; href: string } | null {
  const id = OTHER_CONCEPTS[key] ?? key;
  const at = taughtAt(id);
  if (!at) return null;
  const href = at.station.startsWith('journey:') ? `#/journey/${at.station.slice(8)}?s=${at.step}`
    : at.station.startsWith('lab:') ? `#/lab/${at.station.slice(4)}`
    : at.station.startsWith('gallery:') ? `#/gallery/${at.station.slice(8)}`
    : at.station.startsWith('field:') ? `#/field/${at.station.slice(6)}`
    : at.station === 'lesson1' ? '#/tutorial'
    : /^lesson\d$/.test(at.station) ? `#/training?t=${Number(at.station.slice(6)) - 2}`
    : at.station === 'inspect' ? '#/inspect?s=R1-1' : at.station === 'review' ? '#/review?c=c1' : '#/';
  return { ...at, href };
}
