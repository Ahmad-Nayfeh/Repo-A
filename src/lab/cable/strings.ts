import type { Text, QuizItem } from '../kit/teach';
import type { ButSoStep } from '../kit/ButSoChain';

/** Cable lab text (docs/labs/cable.md; terms docs/terms.md §B8). Western digits, Latin units; «بالـ» + no-break space + unit. */
const T = (ar: string, en: string): Text => ({ ar, en });
const NB = ' ';
const in_ = (u: string) => `بالـ${NB}${u}`;

export const S = {
  title: T('الكابل: السعة وهبوط الجهد والقصر', 'The cable: rating, voltage drop and fault withstand'),
  scrL: T('الشاشة', 'Screen'),
  scr: [T('السعة والمعاملات', 'Rating and correction factors'), T('هبوط الجهد', 'Voltage drop'), T('تحمّل القصر', 'Short-circuit withstand'), T('اختر المقطع', 'Choose the section')],
  predict: T('توقّع أولًا: أجب عن الأسئلة التالية بما تعرفه، ثم تنفتح أدوات التجربة لتتحقق بنفسك.', 'Predict first: answer the questions below from what you know, then the controls open so you can check yourself.'),
  locked4: T('مهمة التصميم تظهر بعد أن تجيب عن أسئلة الشاشات 1-3: جدولها يحسب السعة وهبوط الجهد لأي ظروف، فيعطي أجوبة تلك الأسئلة قبل أن تحاول.', 'The design task appears once you have answered the questions of screens 1-3: its table computes the rating and the drop for any conditions, so it would give those answers before you try them.'),
  locked: T('أدوات التجربة والقراءات تظهر بعد أن تجيب عن كل سؤال أعلاه، صحيحًا كان الجواب أو خاطئًا.', 'The controls and readouts appear once you have answered every question above, right or wrong.'),
  newQ: T('سؤال جديد', 'New question'),
  secL: T('مقطع الموصل (ألمنيوم، ثلاثي القلب)', 'Conductor section (aluminium, three-core)'),
  // the drawing
  drawT: T('مقطع عرضي لكابل 13.8 kV ثلاثي القلب معزول بـ XLPE (رسم عام، ليس منتجًا بعينه)', 'Cross-section of a 13.8 kV three-core XLPE cable (generic drawing, not a specific product)'),
  layers: [T('الموصل (ألمنيوم)', 'Conductor (aluminium)'), T('العازل XLPE', 'XLPE insulation'), T('الشاشة المعدنية (نحاس)', 'Metallic screen (copper)'), T('الحشو', 'Filler'), T('الغلاف الخارجي', 'Outer sheath')],
  // screen 1
  intro1: T('«شبكتك»: كابلات اللعبة 3×300 mm² ألمنيوم معزولة بـ XLPE، مدفونة في تربة الرياض. كم تيارًا يحمل الكابل باستمرار؟', '«Your grid»: the game\'s cables are 3×300 mm² aluminium, XLPE insulated, buried in Riyadh soil. How much current can the cable carry continuously?'),
  c1: T('في كتالوج الكابلات السعودية، كابل 3×300 mm² ألمنيوم يحمل 384 A في الأرض عند حرارة تربة 30 °C ومقاومة حرارية للتربة 1.2 K·m/W وعمق 0.8 m. خندقك في الرياض: التربة 35 °C وجافة (2.0 K·m/W) والعمق 1.0 m. التيار الذي يحمله الكابل نفسه باستمرار هناك…', 'In the Saudi Cable catalogue a 3×300 mm² aluminium cable carries 384 A in ground at a soil temperature of 30 °C, soil thermal resistivity 1.2 K·m/W and depth 0.8 m. Your trench in Riyadh: soil at 35 °C, dry (2.0 K·m/W), depth 1.0 m. The current the same cable can carry continuously there is…'),
  c1o: [T('384 A أيضًا: هذا رقم الكابل نفسه', '384 A too: that number belongs to the cable'), T('أقل من 384 A', 'less than 384 A'), T('أكثر من 384 A، لأن العمق الأكبر أبرد', 'more than 384 A, because deeper is cooler')],
  c1w: {
    a: T('الرقم في الجدول صحيح في ظروف الجدول فقط؛ الحرارة التي يجب أن تخرج هي نفسها، أما طريق خروجها فتغيّر.', 'The table figure holds only in the table\'s conditions; the heat to remove is the same, but the path it leaves by has changed.'),
    c: T('التربة الأعمق قد تكون أبرد، لكن طريق الحرارة إلى السطح أطول؛ في جداول الكتالوج يخفض العمق الأكبر السعة (0.98 عند 1.0 m).', 'Deeper soil may be cooler, but the heat\'s path to the surface is longer; in the catalogue tables a greater depth lowers the rating (0.98 at 1.0 m).'),
  },
  c1s: T('السعة هي التيار الذي يُبقي الموصل عند 90 °C في ظروف معيّنة. تربة أسخن وأجفّ وأعمق تصعّب خروج الحرارة، فيجب أن يقلّ التيار حتى لا يتجاوز الموصل 90 °C.', 'The rating is the current that keeps the conductor at 90 °C in stated conditions. Warmer, drier and deeper soil makes it harder for the heat to leave, so the current must be lower for the conductor to stay at 90 °C.'),
  c2: T(`الكابل والخندق نفسهما. معاملات التصحيح من الكتالوج نفسه: حرارة التربة 35 °C ← 0.95؛ المقاومة الحرارية 2.0 K·m/W ← 0.82؛ العمق 1.0 m ← 0.98. احسب السعة المصحّحة I_z ${in_('A')}.`, 'The same cable and trench. Correction factors from the same catalogue: soil temperature 35 °C → 0.95; thermal resistivity 2.0 K·m/W → 0.82; depth 1.0 m → 0.98. Compute the corrected rating I_z in A.'),
  w01: T('هذا رقم الجدول دون تصحيح؛ اضرب في المعاملات الثلاثة.', 'That is the table figure without correction; multiply by the three factors.'),
  w02: T('جمعت النقص (5 % + 18 % + 2 %) ثم طرحته؛ المعاملات تُضرب بعضها في بعض.', 'You added the reductions (5 % + 18 % + 2 %) and subtracted them; the factors multiply.'),
  w03: T('استعملت معاملًا واحدًا؛ كل ظرف يختلف عن الجدول له معامله، وكلها تُضرب.', 'You used one factor only; each condition that differs from the table has its factor, and all of them multiply.'),
  w04: T('300 A رقم جدول آخر (SEC DPS 2004) بأساس مختلف؛ اضرب أساس الكتالوج في معاملات الكتالوج نفسه.', '300 A is another document\'s table (SEC DPS 2004) on a different basis; multiply the catalogue\'s base by the same catalogue\'s factors.'),
  c2s: T('I_z = 384 × 0.95 × 0.82 × 0.98 = 293.2 A. الأساس والمعاملات من الوثيقة نفسها دائمًا.', 'I_z = 384 × 0.95 × 0.82 × 0.98 = 293.2 A. The base and the factors always come from the same document.'),
  c3: T('كابل ثانٍ مماثل، محمّل بالتيار نفسه، يُمدّ في الخندق نفسه ملاصقًا للأول. التيار المسموح لكل منهما…', 'A second, identical cable carrying the same current is laid in the same trench, touching the first. The current each may carry…'),
  c3o: [T('لا يتغيّر: لكل كابل موصله وعازله', 'does not change: each cable has its own conductor and insulation'), T('يزيد، لأن كابلين يتقاسمان الحمل', 'rises, because two cables share the load'), T('ينخفض: كل كابل يسخّن التربة حول جاره', 'falls: each cable warms the soil around its neighbour')],
  c3w: {
    a: T('التربة بينهما مشتركة: حرارة الأول ترفع حرارة ما حول الثاني.', 'The soil between them is shared: the first cable\'s heat warms the soil around the second.'),
    b: T('السؤال عن تيار كل كابل؛ وجود الجار لا يزيد ما يحمله الكابل الواحد.', 'The question is the current per cable; a neighbour never raises what one cable may carry.'),
  },
  c3s: T('كابلان متلاصقان في الأرض: معامل التجميع 0.80 (الكتالوج نفسه)، فيصير كل منهما 234.5 A بدل 293.2 A. التباعد يخفف ذلك: 0.92 عند 0.60 m.', 'Two touching cables in ground: grouping factor 0.80 (same catalogue), so each becomes 234.5 A instead of 293.2 A. Spacing helps: 0.92 at 0.60 m.'),
  gL: T('حرارة التربة', 'Soil temperature'), soilL: T('المقاومة الحرارية للتربة (K·m/W)', 'Soil thermal resistivity (K·m/W)'), depthL: T('العمق (m)', 'Depth (m)'),
  nL: T('عدد الكابلات في الخندق', 'Cables in the trench'), spL: T('التباعد بين المراكز', 'Spacing between centres'), touch: T('متلاصقة', 'touching'),
  baseL: T('أساس الجدول I_0', 'Table base I_0'), fgL: T('معامل حرارة التربة', 'Soil temperature factor'), fsL: T('معامل المقاومة الحرارية', 'Thermal resistivity factor'),
  fdL: T('معامل العمق', 'Depth factor'), fnL: T('معامل التجميع', 'Grouping factor'), fpL: T('حاصل المعاملات', 'Product of factors'), izL: T('السعة المصحّحة I_z', 'Corrected rating I_z'),
  plot1: T('السعة المصحّحة مقابل حرارة التربة', 'Corrected rating against soil temperature'), x1: T('حرارة التربة (°C)', 'Soil temperature (°C)'), y1: T('Iz (A)', 'Iz (A)'), izCurve: T('Iz', 'Iz'),
  gameH: T('كابل اللعبة 3×300 Al', 'The game\'s cable 3×300 Al'),
  game1: T('SEC DPS 2004 الجدول 1.5: 300 A عند 35 °C و 2.0 K·m/W و 1.0 m (يشمل دوائر متباعدة 0.30 m ومعامل فقد حمل يومي 0.8). اللعبة تستعمل 300 A.', 'SEC DPS 2004 Table 1.5: 300 A at 35 °C, 2.0 K·m/W, 1.0 m (with circuits 0.30 m apart and a daily loss-load factor of 0.8). The game uses 300 A.'),
  game2: T('عند 40 °C (التحدي اليومي «حرّ»، وكل شبكة في المستوى الصعب): بمعاملات الكتالوج 384 × 0.90 × 0.82 × 0.98 = 277.7 A، وهي القيمة التي تستعملها اللعبة الآن (278 A). بمعامل SEC DPS الجدول 1.8: 300 × 0.95 = 285 A. الاختيار بينهما قرار معلّق للمالك.', 'At 40 °C (the daily «Heat» condition, and every hard-level network): with the catalogue factors 384 × 0.90 × 0.82 × 0.98 = 277.7 A, the value the game uses now (278 A). With SEC DPS Table 1.8: 300 × 0.95 = 285 A. The choice between them is a pending owner decision.'),
  mark: T('قيمة اللعبة الحالية', 'the game\'s current value'),
  // screen 2
  intro2: T('مغذٍّ شعاعي 13.8 kV والحمل كله في نهايته. التيار يمرّ في مقاومة الكابل ومفاعلته فيهبط الجهد على طوله.', 'A radial 13.8 kV feeder with all the load at its end. The current flows through the cable\'s resistance and reactance, so the voltage drops along it.'),
  c4: T('ضاعفت طول المغذّي وبقي التيار ومعامل القدرة كما هما. هبوط الجهد من البداية إلى النهاية…', 'You double the feeder length; the current and power factor stay the same. The voltage drop from start to end…'),
  c4o: [T('يتضاعف', 'doubles'), T('يصير أربعة أضعاف', 'becomes four times'), T('لا يتغيّر: يتبع التيار وحده', 'does not change: it follows the current alone')],
  c4w: {
    b: T('أربعة أضعاف تأتي من I² (المفاقيد مع التيار)؛ هنا التيار ثابت والممانعة تتضاعف مع الطول.', 'Four times comes from I² (losses against current); here the current is fixed and the impedance doubles with length.'),
    c: T('الهبوط هو التيار في الممانعة، والممانعة تزيد مع الطول.', 'The drop is current times impedance, and impedance grows with length.'),
  },
  c4s: T('مقاومة الكابل ومفاعلته تُعطيان لكل كيلومتر، فممانعة الخط تتناسب مع طوله. بالتيار نفسه يتناسب الهبوط مع الطول.', 'Cable resistance and reactance are given per kilometre, so the line impedance is proportional to length. At the same current the drop is proportional to length.'),
  c5: T(`كابل اللعبة 3×300 Al: R = 0.130 Ω/km و X = 0.108 Ω/km (SEC DPS الجدول 1.9). مغذٍّ طوله 4 km، التيار 300 A في نهايته، معامل القدرة 0.85 متأخر. احسب هبوط الجهد بالصيغة ΔU ≈ √3·I_B·ℓ·(R cos φ + X sin φ) نسبةً إلى 13.8 kV ${in_('%')}.`, 'The game\'s 3×300 Al cable: R = 0.130 Ω/km, X = 0.108 Ω/km (SEC DPS Table 1.9). A 4 km feeder, 300 A at its end, power factor 0.85 lagging. Compute the voltage drop with ΔU ≈ √3·I_B·ℓ·(R cos φ + X sin φ), relative to 13.8 kV, in %.'),
  w05: T('نسيت √3؛ مع جهد الخط 13.8 kV يكون ΔU = √3·I·L·(…).', 'You left out √3; with the line voltage 13.8 kV, ΔU = √3·I·L·(…).'),
  w06: T('أخذت المقاومة وحدها؛ أضف X·sinφ، فالحمل متأخر.', 'You took the resistance only; add X·sinφ, the load is lagging.'),
  w07: T('قسمت على جهد الطور (7.97 kV)؛ ΔU بصيغة √3 هبوط في جهد الخط، فقسّمه على 13.8 kV.', 'You divided by the phase voltage (7.97 kV); ΔU with √3 is a line-voltage drop, so divide it by 13.8 kV.'),
  w08: T('ضربت في |Z| دون الزاوية؛ الصيغة تأخذ R cosφ + X sinφ.', 'You used |Z| without the angle; the formula takes R cosφ + X sinφ.'),
  c5s: T('sinφ = 0.5268؛ R cosφ + X sinφ = 0.1105 + 0.0569 = 0.1674 Ω/km؛ ΔU = √3 × 300 × 4 × 0.1674 = 347.9 V؛ 347.9/13800 = 2.521 %. الحساب الطوري الكامل يعطي 2.522 %.', 'sinφ = 0.5268; R cosφ + X sinφ = 0.1105 + 0.0569 = 0.1674 Ω/km; ΔU = √3 × 300 × 4 × 0.1674 = 347.9 V; 347.9/13800 = 2.521 %. The full phasor calculation gives 2.522 %.'),
  c6: T('المغذّي نفسه، والتيار 300 A وهو سعة الكابل في ظروف SEC. يخصّص إرشاد التخطيط SEC DPS 2004 للمغذّي الابتدائي 1.5 % من هبوط الجهد. ما الحكم؟', 'The same feeder, at 300 A, the cable\'s rating in SEC conditions. The SEC DPS 2004 planning guideline allocates 1.5 % voltage drop to the primary feeder. What is the verdict?'),
  c6o: [T('مقبول: ما دام التيار ضمن السعة فالجهد بخير', 'Acceptable: while the current is within the rating, the voltage is fine'), T('مرفوض للجهد، مع أن الكابل لا يتجاوز حرارته', 'Rejected on voltage, although the cable stays within its temperature'), T('مقبول: هبوط الجهد يهمّ في الجهد المنخفض فقط', 'Acceptable: voltage drop matters only at low voltage')],
  c6w: {
    a: T('السعة حدّ حراري؛ هبوط الجهد حدّ آخر مستقل يزيد مع الطول.', 'The rating is a thermal limit; voltage drop is a separate limit that grows with length.'),
    c: T('للجهد المتوسط نطاق خدمة ±5 % وتخصيص للمغذّي؛ الهبوط هنا يُنقص ما يبقى للمحوّل والجهد المنخفض.', 'MV has a ±5 % service band and a feeder allocation; drop here eats what is left for the transformer and the LV network.'),
  },
  c6s: T('الهبوط 2.52 % أكبر من 1.5 %: المغذّي الطويل يحدّه الجهد قبل الحرارة. بهذا التيار يبلغ 1.5 % عند 2.38 km. التخصيص إرشاد: قد يُنقل إليه ما لم يُستعمل من تخصيص المحوّل، لكن الحدّ الملزم يبقى ±5 % عند المستهلك.', 'The drop of 2.52 % exceeds 1.5 %: a long feeder is limited by voltage before heat. At this current it reaches 1.5 % at 2.38 km. The allocation is a guideline: unused allocation of the transformer may be moved to it, but the binding limit stays ±5 % at the customer.'),
  cabL: T('الكابل', 'Cable'), gameCab: T('3×300 Al (اللعبة)', '3×300 Al (game)'),
  iL: T('التيار في نهاية المغذّي', 'Current at the feeder end'), lenL: T('الطول', 'Length'), pfL: T('معامل القدرة (متأخر)', 'Power factor (lagging)'),
  plot2: T('هبوط الجهد مقابل الطول', 'Voltage drop against length'), x2: T('الطول (km)', 'Length (km)'), y2: T('Δu (%)', 'Δu (%)'),
  vdCurve: T('Δu', 'Δu'), limL: T('تخصيص 1.5 %', '1.5 % allocation'),
  rL: T('R (90 °C)', 'R (90 °C)'), xL: T('X (60 Hz)', 'X (60 Hz)'), duVL: T('ΔU (تقريبي)', 'ΔU (approximate)'), duPL: T('Δu (تقريبي)', 'Δu (approximate)'), duEL: T('Δu (طوري كامل)', 'Δu (full phasor)'),
  vdOk: T('ضمن تخصيص 1.5 %.', 'Within the 1.5 % allocation.'), vdBad: T('فوق تخصيص 1.5 %.', 'Above the 1.5 % allocation.'),
  ref2: T('المرجع: جهد نهاية المغذّي عند 13.8 kV، والحمل تيار ثابت في النهاية. النطاق الملزم ±5 % عند كل نقطة (كود التوزيع)؛ 1.5 % تخصيص تخطيط من 2004.', 'Reference: feeder-end voltage at 13.8 kV, the load a constant current at the end. The binding band is ±5 % at every point (Distribution Code); 1.5 % is a 2004 planning allocation.'),
  // screen 3
  intro3: T('أثناء القصر يمرّ تيار كبير لزمن قصير حتى تفصل الحماية. الحرارة لا تجد وقتًا لتخرج، فيسخن الموصل وحده من 90 °C إلى 250 °C على الأكثر (XLPE). هذا هو «التحمّل الحراري للقصر».', 'During a fault a large current flows for a short time until the protection trips. The heat has no time to leave, so the conductor alone heats from 90 °C to at most 250 °C (XLPE). This is the "short-circuit thermal withstand".'),
  c7: T('صارت الحماية تفصل العطل في نصف الزمن. أكبر تيار عطل يتحمّله موصل المقطع نفسه دون أن يتجاوز 250 °C…', 'The protection now clears the fault in half the time. The largest fault current the same conductor withstands without passing 250 °C…'),
  c7o: [T('يتضاعف', 'doubles'), T('لا يتغيّر: يحدّده المقطع وحده', 'does not change: the section alone sets it'), T('يزيد √2 مرة', 'rises by √2 times')],
  c7w: {
    a: T('الحرارة تتبع I²·t: نصف الزمن يسمح بضعف I² لا بضعف I.', 'The heat follows I²·t: half the time allows twice I², not twice I.'),
    b: T('الحرارة المتولّدة هي I²·R·t؛ الزمن جزء منها.', 'The heat produced is I²·R·t; time is part of it.'),
  },
  c7s: T('الطاقة الحرارية في الموصل تتناسب مع I²·t. إذا بقيت ثابتة ونقص t إلى النصف، يتضاعف I²، أي يزيد I بنسبة √2 ≈ 1.41.', 'The heat in the conductor is proportional to I²·t. If it stays the same and t halves, I² doubles, so I rises by √2 ≈ 1.41.'),
  c8: T(`عطل ثلاثي الأطوار على بعد 2 km من المحطة: 11.37 kA (مختبر القصر، الشاشة 1). مرحّل اللعبة (SI، 400 A، TMS 0.1) والقاطع يفصلانه في 0.287 s (مختبر الحماية). للألمنيوم المعزول بـ XLPE من 90 °C إلى 250 °C: k = 94.5 A·√s/mm². احسب أصغر مقطع للموصل يتحمّل هذا العطل ${in_('mm²')} من I²·t = k²·S².`, 'A three-phase fault 2 km from the grid station: 11.37 kA (short-circuit lab, screen 1). The game relay (SI, 400 A, TMS 0.1) and breaker clear it in 0.287 s (protection lab). For aluminium with XLPE from 90 °C to 250 °C: k = 94.5 A·√s/mm². Compute the smallest conductor section that withstands this fault, in mm², from I²·t = k²·S².'),
  w09: T('استعملت t بدل √t؛ من I²·t = k²·S² يكون S = I·√t/k.', 'You used t instead of √t; from I²·t = k²·S², S = I·√t/k.'),
  w10: T('هذا لزمن 1 s؛ استعمل زمن الفصل الفعلي 0.287 s.', 'That is for 1 s; use the actual clearing time 0.287 s.'),
  w11: T('k = 143 للنحاس؛ الموصل ألمنيوم: k = 94.5.', 'k = 143 is for copper; the conductor is aluminium: k = 94.5.'),
  c8s: T('S = I·√t/k = 11370 × √0.287 / 94.5 = 11370 × 0.5355 / 94.5 = 64.4 mm². الكابل 300 mm² يتحمّل أكثر بكثير: 94.5 × 300/√0.287 = 52.9 kA. بتيار الحالة القصوى 12.19 kA (IEC 60909، مختبر القصر) يصير 69.1 mm²، والنتيجة نفسها.', 'S = I·√t/k = 11370 × √0.287 / 94.5 = 11370 × 0.5355 / 94.5 = 64.4 mm². The 300 mm² cable withstands far more: 94.5 × 300/√0.287 = 52.9 kA. With the maximum-case current 12.19 kA (IEC 60909, short-circuit lab) it becomes 69.1 mm², with the same outcome.'),
  c9: T('تفحص اللعبة الشاشة المعدنية للكابل في الأعطال الأرضية فقط، وتصنيفها 7.0 kA لمدة 1 s. لماذا لا تفحصها في عطل بين الأطوار؟', 'The game checks the cable\'s metallic screen only on earth faults; its rating is 7.0 kA for 1 s. Why not on a fault between phases?'),
  c9o: [T('لأن عطل الأطوار يُفصل أسرع فلا يسخّن شيئًا', 'Because a phase fault is cleared faster, so it heats nothing'), T('لأن تيار العطل الأرضي يعود عبر الشاشات', 'Because earth-fault current returns through the screens'), T('لأن الشاشة أسمك من الموصل فلا يهمّها إلا التيار الصغير', 'Because the screen is thicker than the conductor, so only small currents matter')],
  c9w: {
    a: T('الزمن متقارب؛ الفرق في مسار التيار: تيار الأطوار يذهب ويعود في الموصلات.', 'The times are similar; the difference is the path: a phase fault goes and returns in the conductors.'),
    c: T('الشاشة أرقّ بكثير: 7.0 kA لمدة 1 s مقابل 28.3 kA للموصل 300 mm².', 'The screen is much thinner: 7.0 kA for 1 s against 28.3 kA for the 300 mm² conductor.'),
  },
  c9s: T('في العطل الأرضي يعود التيار إلى تعادل المحطة عبر الشاشات المعدنية (والأرض). مقاومة تأريض التعادل (NER) في اللعبة تحصر تيار العطل الأرضي في 1000 A على الأكثر، فتبقى الشاشة بعيدة عن حدّها؛ مع تأريض مباشر قد يقترب من تيار القصر.', 'In an earth fault the current returns to the station neutral through the metallic screens (and the ground). The game\'s neutral resistor limits it to at most 1000 A, so the screen stays far from its limit; with solid earthing it could approach the fault current.'),
  ikL: T('تيار العطل', 'Fault current'), tL: T('زمن الفصل', 'Clearing time'), ieL: T('تيار العطل الأرضي في الشاشات', 'Earth-fault current in the screens'),
  kL: T('k (Al، XLPE، 90 → 250 °C)', 'k (Al, XLPE, 90 → 250 °C)'), wL: T('أكبر تيار عند هذا الزمن', 'Largest current for this time'), msL: T('أصغر مقطع لهذا العطل', 'Smallest section for this fault'),
  rtL: T('زمن مرحّل اللعبة لعطل الأطوار بهذا التيار', 'The game relay\'s time for a phase fault at this current'), scrAtL: T('تحمّل الشاشة عند زمن العنصر الأرضي', 'Screen withstand for the earth element\'s time'),
  etL: T('زمن العنصر الأرضي لهذا التيار (SI، 150 A، TMS 0.1، مع القاطع)', 'The earth element\'s time at this current (SI, 150 A, TMS 0.1, with the breaker)'),
  scrNote: T('تيار العطل الأرضي وحده يمرّ في الشاشات، ويدوم حتى يفصل العنصر الأرضي؛ تيار عطل الأطوار لا يُقارن بمنحنى الشاشة.', 'Only the earth-fault current flows in the screens, and it lasts until the earth element trips; the phase-fault current is not compared with the screen curve.'),
  dotPh: T('عطل الأطوار (يُقارن بالموصل)', 'Phase fault (against the conductor)'), dotE: T('العطل الأرضي (يُقارن بالشاشة)', 'Earth fault (against the screen)'),
  scOk: T('الموصل يتحمّل هذا العطل.', 'The conductor withstands this fault.'), scBad: T('الموصل لا يتحمّل هذا العطل: يتجاوز 250 °C.', 'The conductor does not withstand this fault: it passes 250 °C.'),
  scrOk: T('الشاشة تتحمّل هذا العطل الأرضي.', 'The screen withstands this earth fault.'), scrBad: T('الشاشة لا تتحمّل هذا العطل الأرضي.', 'The screen does not withstand this earth fault.'),
  plot3: T('تحمّل الموصل والشاشة مقابل زمن الفصل', 'Conductor and screen withstand against clearing time'), x3: T('الزمن (s)', 'Time (s)'), y3: T('(kA) التيار', 'Current (kA)'),
  condCurve: T('الموصل k·S/√t', 'Conductor k·S/√t'), scrCurve: T('الشاشة (اللعبة، افتراض)', 'Screen (game, assumed)'),
  toSc: T('مختبر القصر', 'Short-circuit lab'), toIdmt: T('مختبر الحماية', 'Protection lab'),
  // screen 4
  intro4: T('المهمة: مغذٍّ جديد. اختر أصغر مقطع ألمنيوم (من جدول الكتالوج) يجتاز ثلاثة فحوص: السعة بعد التصحيح، وهبوط الجهد، وتحمّل القصر.', 'The task: a new feeder. Choose the smallest aluminium section (from the catalogue table) that passes three checks: corrected rating, voltage drop and fault withstand.'),
  c10: T(`حمل 4.5 MVA بمعامل قدرة 0.85 متأخر على 13.8 kV في نهاية مغذٍّ طوله 2.5 km. يُمدّ في خندق فيه دائرتان متماثلتان بالحمل نفسه متباعدتان 0.60 m، والتربة صيفًا 40 °C و 2.5 K·m/W، والعمق 1.0 m. القصر التصميمي 20 kA (كود التوزيع) ويُفصل في 0.287 s، وتخصيص الهبوط 1.5 %. المقاطع المتاحة: 70، 95، 120، 150، 185، 240، 300 mm². ما أصغر مقطع يجتاز الفحوص الثلاثة؟ اكتبه ${in_('mm²')}.`, 'A 4.5 MVA load at 0.85 lagging on 13.8 kV at the end of a 2.5 km feeder. It is laid in a trench with two identical circuits carrying the same load, 0.60 m apart; summer soil 40 °C and 2.5 K·m/W; depth 1.0 m. Design fault 20 kA (Distribution Code), cleared in 0.287 s; drop allocation 1.5 %. Sections available: 70, 95, 120, 150, 185, 240, 300 mm². What is the smallest section that passes all three checks? Enter it in mm².'),
  w12: T('185 mm² يجتاز الهبوط والقصر، لكن سعته بعد التصحيح 176.5 A أقل من 188.3 A.', '185 mm² passes the drop and the fault, but its corrected rating 176.5 A is below 188.3 A.'),
  w13: T('سعة الجدول (260 A) تكفي، لكن بعد التصحيح 160.3 A فقط، والهبوط 1.67 %.', 'The table rating (260 A) is enough, but corrected it is only 160.3 A, and the drop is 1.67 %.'),
  w14: T('هذا يكفي للقصر فقط (أصغر مقطع 113.3 mm²)؛ افحص السعة والهبوط أيضًا.', 'That satisfies the fault check only (minimum 113.3 mm²); check the rating and the drop too.'),
  w16: T('سعة الجدول دون تصحيح: 95 mm² جدوله 203 A ≥ 188.3 A، لكن بعد التصحيح 125.2 A فقط.', 'The table rating without correction: 95 mm² is listed at 203 A ≥ 188.3 A, but corrected it is only 125.2 A.'),
  w15: T('300 mm² يجتاز كل شيء، لكن مقطعًا أصغر يجتاز أيضًا.', '300 mm² passes everything, but a smaller section also passes.'),
  c10s: T('I = 4500/(√3 × 13.8) = 188.3 A. المعاملات: 0.90 × 0.74 × 0.98 × 0.92 = 0.600 (للمقاطع 185-300). 240: I_z = 340 × 0.600 = 204.2 A ≥ 188.3 A؛ Δu = 1.10 % ≤ 1.5 %؛ القصر يحتاج 113.3 mm² ≤ 240. أما 185: I_z = 176.5 A فلا يكفي. الجواب 240 mm²، والسعة هي التي حسمت. وبمدة 1 s (المدة المفضّلة في كود التوزيع) يحتاج القصر 212 mm²، و240 ما يزال يكفي.', 'I = 4500/(√3 × 13.8) = 188.3 A. Factors: 0.90 × 0.74 × 0.98 × 0.92 = 0.600 (sections 185-300). 240: I_z = 340 × 0.600 = 204.2 A ≥ 188.3 A; Δu = 1.10 % ≤ 1.5 %; the fault needs 113.3 mm² ≤ 240. 185: I_z = 176.5 A, not enough. The answer is 240 mm², decided by the rating. With a 1 s duration (the Distribution Code\'s preferred rating) the fault needs 212 mm², and 240 still passes.'),
  sL: T('الحمل', 'Load'), fkL: T('القصر التصميمي', 'Design fault'),
  thS: T('المقطع', 'Section'), thI: T('Iz', 'Iz'), thV: T('Δu', 'Δu'), thC: T('القصر', 'Fault'), thOk: T('الحكم', 'Verdict'),
  tabCap: T('الفحوص الثلاثة لكل مقطع', 'The three checks for each section'),
  pass: T('يجتاز', 'passes'), fail: T('لا يجتاز', 'fails'),
  pickL: T('أصغر مقطع يجتاز الثلاثة', 'Smallest section passing all three'), none: T('لا مقطع في الجدول يجتاز الثلاثة', 'No section in the table passes all three'),
  iDesL: T('تيار الحمل', 'Load current'), msDesL: T('أصغر مقطع للقصر', 'Smallest section for the fault'),
  // understand (each idea opens with its screen)
  idea: T('الفكرة', 'The idea'),
  later: T('يظهر هذا الجزء بعد أن تجيب عن أسئلة الشاشة {n} في «جرّب».', 'This part appears once you have answered the questions of screen {n} in «Try».'),
  u: [
    T('السعة (I_z) هي التيار الذي يُبقي الموصل عند 90 °C في ظروف معيّنة. الحرارة I²R تخرج عبر العازل ثم التربة؛ كل ما يصعّب خروجها يخفض السعة: تربة أسخن، تربة أجفّ (مقاومة حرارية أعلى)، عمق أكبر، وكابلات متجاورة. لذلك I_z = I_0 × المعاملات، والأساس والمعاملات من الوثيقة نفسها دائمًا.', 'The rating (I_z) is the current that keeps the conductor at 90 °C in stated conditions. The I²R heat leaves through the insulation and then the soil; whatever makes that harder lowers the rating: warmer soil, drier soil (higher thermal resistivity), greater depth, and neighbouring cables. So I_z = I_0 × factors, with the base and the factors always from the same document.'),
    T('هبوط الجهد على مغذٍّ شعاعي: ΔU ≈ √3·I_B·ℓ·(R cos φ + X sin φ). يتناسب مع التيار ومع الطول، ويكبر مع الحمل المتأخر لأن جزء المفاعلة يقع في اتجاه الجهد. المغذّي الطويل قد يحدّه الجهد قبل الحرارة.', 'Voltage drop on a radial feeder: ΔU ≈ √3·I_B·ℓ·(R cos φ + X sin φ). It is proportional to current and to length, and grows with a lagging load because the reactance part lies along the voltage. A long feeder may be limited by voltage before heat.'),
    T('أثناء القصر لا تخرج الحرارة (تسخين «أديباتي»): I²·t = k²·S². الثابت k من IEC 60949 حسب مادة الموصل وحرارتي البداية والنهاية (ألمنيوم XLPE من 90 °C إلى 250 °C: k ≈ 94.5). زمن الفصل يأتي من الحماية، والتيار من حساب القصر. تيار العطل الأرضي يعود عبر الشاشات، ولها تصنيفها الخاص.', 'During a fault the heat does not leave ("adiabatic" heating): I²·t = k²·S². The constant k comes from IEC 60949 by conductor material and start and end temperatures (aluminium XLPE from 90 °C to 250 °C: k ≈ 94.5). The clearing time comes from the protection, the current from the fault calculation. Earth-fault current returns through the screens, which have their own rating.'),
    T('التصميم: احسب تيار الحمل، ثم لكل مقطع من الأصغر: السعة بعد كل المعاملات، والهبوط على الطول، والقصر بزمن الفصل. أول مقطع يجتاز الثلاثة هو الجواب. لا يحسم فحص واحد دائمًا: في التربة الجافة الحارّة تحسم السعة كثيرًا، وفي المغذّي الطويل يحسم الهبوط.', 'Design: compute the load current, then for each section from the smallest: the rating after all factors, the drop over the length, and the fault at the clearing time. The first section passing all three is the answer. No single check always decides: in hot dry soil the rating often does, on a long feeder the drop does.'),
  ],
  fL: { iz: T('السعة المصحّحة', 'Corrected rating'), du: T('هبوط الجهد على مغذٍّ شعاعي', 'Voltage drop on a radial feeder'), dup: T('نسبةً إلى الجهد الاسمي', 'Relative to the nominal voltage'), i2t: T('التحمّل الحراري للقصر (IEC 60949)', 'Short-circuit thermal withstand (IEC 60949)'), k: T('الثابت k', 'The constant k') },
  E1: T('مثال محلول: 240 mm² ألمنيوم، التربة 45 °C و 1.5 K·m/W، العمق 1.25 m، كابل واحد', 'Worked example: 240 mm² aluminium, soil 45 °C and 1.5 K·m/W, depth 1.25 m, one cable'),
  E2: T('مثال ثانٍ: 185 mm² ألمنيوم (R 0.209، X 0.11 Ω/km)، 200 A، طول 2 km، معامل القدرة 0.90 متأخر - أكمل الخطوات', 'Second example: 185 mm² aluminium (R 0.209, X 0.11 Ω/km), 200 A, 2 km, power factor 0.90 lagging - complete the steps'),
  E3: T('مثال ثالث: عطل 15 kA يُفصل في 0.5 s، ألمنيوم XLPE - أكمل الخطوة الأخيرة', 'Third example: a 15 kA fault cleared in 0.5 s, aluminium XLPE - complete the last step'),
  st1: [T('معامل حرارة التربة 45 °C', 'Soil temperature factor 45 °C'), T('معامل المقاومة الحرارية 1.5 K·m/W', 'Thermal resistivity factor 1.5 K·m/W'), T('معامل العمق 1.25 m', 'Depth factor 1.25 m'), T('حاصل المعاملات', 'Product of factors'), T('I_z', 'I_z')],
  st2: [T('sinφ', 'sinφ'), T('R cosφ + X sinφ', 'R cosφ + X sinφ'), T('ΔU', 'ΔU'), T('Δu نسبةً إلى 13.8 kV', 'Δu relative to 13.8 kV')],
  nextStd: T('أصغر مقطع قياسي', 'the next standard section'),
  st3k: T('الثابت k للألمنيوم و XLPE', 'The constant k for aluminium and XLPE'),
  st3: [T('√t', '√t'), T('S = I·√t/k', 'S = I·√t/k'), T('أصغر مقطع قياسي يكفي', 'Smallest standard section that is enough')],
  // check
  q1: (s: number, g: number, soil: number, d: number) => T(`كابل ${s} mm² ألمنيوم ثلاثي القلب، كابل واحد في الأرض. التربة ${g} °C ومقاومتها الحرارية ${soil.toFixed(1)} K·m/W والعمق ${d.toFixed(2)} m. من جدول الكتالوج ومعاملاته (أعلاه في الشاشة 1) احسب السعة المصحّحة ${in_('A')}.`, `A ${s} mm² three-core aluminium cable, one cable in ground. Soil ${g} °C, thermal resistivity ${soil.toFixed(1)} K·m/W, depth ${d.toFixed(2)} m. From the catalogue table and its factors (screen 1), compute the corrected rating in A.`),
  q2: (s: number, i: number, l: number, pf: number) => T(`مغذٍّ 13.8 kV بكابل ${s} mm² ألمنيوم، طوله ${l.toFixed(1)} km، وفي نهايته ${i} A بمعامل قدرة ${pf.toFixed(2)} متأخر. احسب هبوط الجهد التقريبي ${in_('%')}.`, `A 13.8 kV feeder with a ${s} mm² aluminium cable, ${l.toFixed(1)} km long, with ${i} A at its end at ${pf.toFixed(2)} lagging. Compute the approximate voltage drop in %.`),
  q3: (i: number, t: number) => T(`عطل ${i} kA يُفصل في ${t.toFixed(1)} s. احسب أصغر مقطع ألمنيوم معزول بـ XLPE يتحمّله (k = 94.5) ${in_('mm²')}.`, `A ${i} kA fault cleared in ${t.toFixed(1)} s. Compute the smallest XLPE aluminium section that withstands it (k = 94.5), in mm².`),
  q1Hint: T('المعاملات: حرارة التربة 25/35/40/45/50 °C ← 1.04/0.95/0.90/0.85/0.80؛ المقاومة الحرارية 1.0/1.5/2.0/2.5 ← 1.07/0.93/0.84/0.76 (حتى 150 mm²) أو 1.07/0.92/0.82/0.74 (185-300)؛ العمق 0.8/1.0/1.5/2.0 m ← 1/0.98/0.95/0.92.', 'Factors: soil 25/35/40/45/50 °C → 1.04/0.95/0.90/0.85/0.80; thermal resistivity 1.0/1.5/2.0/2.5 → 1.07/0.93/0.84/0.76 (up to 150 mm²) or 1.07/0.92/0.82/0.74 (185-300); depth 0.8/1.0/1.5/2.0 m → 1/0.98/0.95/0.92.'),
  q2Hint: T('R و X من الكتالوج (Ω/km): 70: 0.568/0.12؛ 95: 0.41/0.12؛ 120: 0.324/0.11؛ 150: 0.264/0.11؛ 185: 0.209/0.11؛ 240: 0.158/0.10؛ 300: 0.126/0.10.', 'R and X from the catalogue (Ω/km): 70: 0.568/0.12; 95: 0.41/0.12; 120: 0.324/0.11; 150: 0.264/0.11; 185: 0.209/0.11; 240: 0.158/0.10; 300: 0.126/0.10.'),
  q1Base: T('أساس الجدول (A): 70: 171؛ 95: 203؛ 120: 232؛ 150: 260؛ 185: 294؛ 240: 340؛ 300: 384.', 'Table base (A): 70: 171; 95: 203; 120: 232; 150: 260; 185: 294; 240: 340; 300: 384.'),
  adv: {
    hot: T('لماذا يسخن الكابل أكثر في صيف السعودية؟ حرارة التربة عند عمق الكابل ترتفع صيفًا، والرمل الصحراوي يجفّ فترتفع مقاوميته الحرارية. في الرياض كثرت أعطال الكابلات في الصيف، واعتمدت SEC فرشة رمل مثبّت بالإسمنت 5 % حول الكابلات (Dafalla 2008). ويفترض SEC DPS أن التربة داخل حدّ 50 °C حول الكابل جافة. في الكتالوج: من 1.2 إلى 2.5 K·m/W معامل 0.74، ومن 30 إلى 45 °C معامل 0.85.', 'Why does the cable run hotter in a Saudi summer? Soil temperature at cable depth rises in summer, and desert sand dries out, so its thermal resistivity rises. In Riyadh cable failures clustered in summer, and SEC adopted a 5 % cement-stabilised sand bedding around cables (Dafalla 2008). SEC DPS assumes the soil within the 50 °C isotherm around the cable is dry. In the catalogue: from 1.2 to 2.5 K·m/W the factor is 0.74, from 30 to 45 °C it is 0.85.'),
    two: T('وثيقتان، رقمان: بأساس الكتالوج ومعاملاته يحمل 3×300 Al في ظروف SEC (35 °C، 2.0 K·m/W، 1.0 m) 293.2 A، والجدول 1.5 في SEC DPS يقول 300 A؛ لأن أساسيهما مختلفان (تباعد 0.30 m ومعامل فقد حمل يومي 0.8 في DPS). لذلك لا يُخلط أساس وثيقة بمعاملات أخرى.', 'Two documents, two numbers: with the catalogue base and factors the 3×300 Al carries 293.2 A in SEC conditions (35 °C, 2.0 K·m/W, 1.0 m), while SEC DPS Table 1.5 says 300 A, because the bases differ (0.30 m spacing and a daily loss-load factor of 0.8 in DPS). That is why one document\'s base is never mixed with another\'s factors.'),
    cyc: T('التصنيف الدوري: جداول SEC DPS محسوبة بمعامل فقد حمل يومي 0.8، أي أن الحمل يتغيّر خلال اليوم فيستريح الكابل ليلًا. أما الكتالوج فتحميل مستمر. حساب التصنيف الدوري (IEC 60853) وحساب IEC 60287 نفسه خارج هذا المختبر: هنا الجداول معطيات بمصادرها.', 'Cyclic rating: the SEC DPS tables use a daily loss-load factor of 0.8, so the load varies over the day and the cable cools at night. The catalogue is continuous loading. Computing cyclic ratings (IEC 60853) or IEC 60287 itself is outside this lab: here the tables are given data with their sources.'),
    vd: T('صيغة SEC DPS (§2.4.2): Δu % = kVA × (R cosφ + X sinφ) × L / (10 × kV²)، وهي الصيغة التقريبية نفسها مكتوبة بالقدرة. الفرق بين التقريبية والطورية الكاملة صغير جدًا على مغذّيات التوزيع.', 'The SEC DPS form (§2.4.2): Δu % = kVA × (R cosφ + X sinφ) × L / (10 × kV²), the same approximate formula written with power. The difference between the approximate and the full phasor result is very small on distribution feeders.'),
    sc: T('في التصميم يُفحص القصر أيضًا بزمن الحماية الاحتياطية أو بمدة تصنيف المعدات 1 s (RMU بتصنيف 21 kA لمدة 1 s)، وهو أشدّ من زمن الحماية الرئيسية. تصنيف الشاشة يتبع مقطعها: في الكتالوج I = 0.148 × مقطع الشاشة kA لمدة 1 s (نحاس من 80 °C إلى 250 °C). كابل الكتالوج 3×300 Al مدرج بشاشة 25 mm² (300/25، ص 155)، فتعطي القاعدة 0.148 × 25 = 3.7 kA لمدة 1 s، أي 53 % من قيمة اللعبة 7.0 kA المستعارة من كابل 240/50 (افتراض). مع NER يبقى العطل الأرضي 1000 A على الأكثر، فينجح الفحص بالقيمتين. يضيف IEC 60949 معاملًا غير أديباتي للأزمنة الطويلة والشاشات الرقيقة؛ لا يُستعمل هنا.', 'In design the fault is also checked with the backup protection time or the equipment rating time of 1 s (RMU rated 21 kA for 1 s), which is harsher than the main protection time. The screen rating follows its cross-section: in the catalogue I = 0.148 × screen area kA for 1 s (copper, 80 °C to 250 °C). The catalogue lists the 3×300 Al with a 25 mm² screen (300/25, p. 155), so the rule gives 0.148 × 25 = 3.7 kA for 1 s, 53 % of the game\'s 7.0 kA, which is borrowed from a 240/50 cable (assumption). With the NER an earth fault stays at most 1000 A, so the check passes with either value. IEC 60949 adds a non-adiabatic factor for long times and thin screens; it is not used here.'),
    later: T('تظهر ملاحظات أخرى هنا بعد أن تجيب عن أسئلة الشاشات في «جرّب».', 'More notes appear here once you have answered the screens\' questions in «Try».'),
  },
  grid: {
    g1: T('كل كابلات اللعبة 3×300 Al بقيم SEC DPS: R = 0.130 و X = 0.108 Ω/km.', 'All the game\'s cables are 3×300 Al with SEC DPS values: R = 0.130 and X = 0.108 Ω/km.'),
    g1b: T('سعتها 300 A عند تربة 35 °C. في التحدي اليومي «حرّ» وفي المستوى الصعب (تربة 40 °C) تستعمل اللعبة 278 A، وهي قيمة اللعبة الحالية؛ البديل 285 A بمعامل SEC، والاختيار معلّق للمالك.', 'Rated 300 A at 35 °C soil. In the daily «Heat» condition and on the hard level (40 °C soil) the game uses 278 A, its current value; the alternative is 285 A by the SEC factor, and the choice is pending with the owner.'),
    g1later: T('سعتها في اللعبة تظهر هنا بعد أن تجيب عن أسئلة الشاشة 1.', 'Its rating in the game appears here once you have answered the questions of screen 1.'),
    g2: T('«دقائق فوق سعة الكابل» في نتائج المناوبة تعدّ الزمن الذي يحمل فيه أي كابل أكثر من هذه السعة، كما يحدث عند التغذية العكسية عبر نقطة الفتح.', '"Minutes above cable rating" in the shift results counts the time any cable carries more than this rating, as in a backfeed through the open point.'),
    g3: T('تفحص اللعبة أيضًا موصل الكابل وشاشته أثناء الأعطال (الشاشة 3).', 'The game also checks the cable\'s conductor and screen during faults (screen 3).'),
    open: T('افتح في اللعبة', 'Open in the game'),
  },
} as const;

const L = 'abcd';
const mcq = (id: string, stem: Text, opts: readonly Text[], answer: number, wrong: Record<string, Text>, solution: Text): QuizItem =>
  ({ id, stem, enStem: stem.en, options: opts.map((text, i) => ({ id: L[i]!, text })), answer: L[answer]!, wrong, solution });

export const C1 = mcq('c1', S.c1, S.c1o, 1, S.c1w, S.c1s);
export const C3 = mcq('c3', S.c3, S.c3o, 2, S.c3w, S.c3s);
export const C4 = mcq('c4', S.c4, S.c4o, 0, S.c4w, S.c4s);
export const C6 = mcq('c6', S.c6, S.c6o, 1, S.c6w, S.c6s);
export const C7 = mcq('c7', S.c7, S.c7o, 2, S.c7w, S.c7s);
export const C9 = mcq('c9', S.c9, S.c9o, 1, S.c9w, S.c9s);
export const Q4 = mcq('q4', T('مقطع يجتاز فحص السعة وفحص القصر، لكنه لا يجتاز هبوط الجهد. أيّ تغيير يصلح ذلك؟', 'A section passes the rating and the fault checks but fails the voltage drop. Which change fixes that?'),
  [T('حماية أسرع', 'Faster protection'), T('مقطع أكبر أو مغذٍّ أقصر', 'A larger section or a shorter feeder'), T('دفن الكابل أعمق', 'Burying the cable deeper')], 1,
  { a: T('زمن الفصل يغيّر فحص القصر فقط؛ الهبوط يتبع تيار الحمل والممانعة.', 'Clearing time changes only the fault check; the drop follows load current and impedance.'), c: T('العمق يغيّر السعة (ويخفضها)؛ الممانعة لكل كيلومتر لا تتغيّر.', 'Depth changes the rating (and lowers it); the impedance per kilometre does not change.') },
  T('ΔU يتناسب مع I_B·ℓ·(R cos φ + X sin φ): مقطع أكبر يخفض R، ومغذٍّ أقصر يخفض L.', 'ΔU is proportional to I_B·ℓ·(R cos φ + X sin φ): a larger section lowers R, a shorter feeder lowers L.'));
export const Q5 = mcq('q5', T('كابل يجتاز السعة وهبوط الجهد لكنه لا يجتاز فحص القصر I²·t. أيّ تغيير يصلحه دون تغيير الكابل؟', 'A cable passes the rating and the drop but fails the I²·t fault check. Which change fixes it without changing the cable?'),
  [T('حماية تفصل العطل أسرع', 'Protection that clears the fault faster'), T('حمل أقل على المغذّي', 'Less load on the feeder'), T('تباعد أكبر بين الكابلات', 'More spacing between the cables')], 0,
  { b: T('تيار الحمل لا يغيّر تيار العطل ولا زمنه.', 'The load current changes neither the fault current nor its duration.'), c: T('التباعد يرفع السعة المستمرة؛ القصر أديباتي لا تخرج فيه الحرارة.', 'Spacing raises the continuous rating; a fault is adiabatic, the heat does not leave.') },
  T('I²·t = k²·S²: بزمن أقصر يتحمّل المقطع نفسه تيارًا أكبر. (أو تقليل تيار العطل، وهذا تحدّده الشبكة لا مصمّم الكابل.)', 'I²·t = k²·S²: with a shorter time the same section withstands a larger current. (Or a lower fault current, set by the network, not by the cable designer.)'));

// ── the opening "but… so…" chain (D-088; docs/METHOD-but-so.md) ──────────────────────────────────────────────────
// No digit anywhere; every step whose break is a «جرّب» key waits for that screen (`needs`), so C1–C10's answers are never
// stated before their attempt. Continues the idmt chain (a fault must be cleared before the cable is damaged).
export const CHC = {
  name: T('السلسلة: من أرخص كابل إلى المقطع الصحيح', 'The chain: from the cheapest cable to the right section'),
  intro: T('لماذا يُختار مقطع الكابل بثلاثة فحوص؟ كل خطوة كسر واحد وإصلاح واحد. أغلب الكسور تتوقّعها أنت في شاشات المختبر: تنتظر السلسلة حتى تجيب هناك، ثم تكمل.', 'Why is a cable section chosen by three checks? Each step is one break and one fix. You predict most breaks yourself on the lab\'s screens: the chain waits until you have answered there, then goes on.'),
  goal: T('أوصل الحمل إلى مشتركين بعيدين عبر كابل جهد متوسط، دون أن يسخن الكابل فوق حدّه، ودون أن يهبط الجهد عندهم، ودون أن يتلف في عطل.', 'Carry the load to distant customers over an MV cable, without the cable running hotter than its limit, without the voltage sagging at their end, and without damage in a fault.'),
  start: T('أي كابل جهد متوسط يصل إلى الحمل؛ وأرخصه أصغر مقطع.', 'Any MV cable that reaches the load; the cheapest is the smallest section.'),
  result: T('مقطع يحمل التيار في خندقه الحقيقي مع جيرانه، ويُبقي هبوط الجهد في حصّته، ويتحمّل حرارة العطل حتى تفصله الحماية، مع شاشة تتحمّل العطل الأرضي: أصغر مقطع ينجح في الفحوص كلها.', 'A section that carries the current in its real trench with its neighbours, keeps the voltage drop within its allocation, and withstands the fault heat until the protection clears it, with a screen that withstands the earth fault: the smallest section that passes every check.'),
  done: T('اكتملت السلسلة: الشاشات الأربع هي فحوصها بالأرقام.', 'The chain is complete: the four screens are its checks in numbers.'),
};
const oc = (a: string, e: string) => T(a, e);
export const CHAIN_CABLE: ButSoStep[] = [
  {
    id: 'heat',
    check: { q: T('أصغر مقطع يحمل تيار الحمل كل يوم. ما أول ما ينكسر؟', 'The smallest section carries the load current every day. What breaks first?'),
      options: [oc('يسخن الموصل فوق حدّ عازله فيتقادم العزل', 'The conductor runs above its insulation limit and ages it'), oc('يرتفع الجهد عند المشتركين فوق المسموح', 'The voltage at the customers rises above the limit'), oc('لا شيء: الألمنيوم يمرّر أي تيار دون مشكلة', 'Nothing: aluminium passes any current without trouble')],
      answer: 0, why: T('مقاومة الموصل تحوّل جزءًا من التيار حرارة؛ إذا لم تخرج الحرارة بالسرعة نفسها ارتفعت حرارة العازل فوق حدّه وقصر عمره.', 'The conductor\'s resistance turns part of the current into heat; if the heat does not leave as fast, the insulation runs above its limit and its life shortens.'),
      notes: [null, T('الحمل يُهبط الجهد في الكابل، لا يرفعه.', 'Load lowers the voltage along the cable, it does not raise it.'), T('كل موصل له مقاومة، فكل تيار يسخّنه؛ المهم أين تذهب الحرارة.', 'Every conductor has resistance, so every current heats it; what matters is where the heat goes.')] },
    but: T('المقطع الصغير يسخن تحت الحمل فوق حرارة عازله، فيتقادم العزل وينهار قبل عمره.', 'The small section runs hotter than its insulation allows under load, so the insulation ages and fails early.'),
    so: T('مقطعًا يُختار بالتيار الذي يحمله دون أن يتجاوز موصله حدّ العازل، كما يعطيه كتالوج المصنّع.', 'A section chosen by the current it carries without its conductor exceeding the insulation limit, as the maker\'s catalogue gives it.'),
    name: T('سعة التيار', 'Current rating'),
  },
  {
    id: 'site', needs: 1,
    but: T('رقم الكتالوج يصحّ في خندقه المرجعي فقط؛ تربة أسخن وأجفّ وأعمق تُخرج الحرارة أبطأ.', 'The catalogue figure holds only in its reference trench; hotter, drier, deeper soil lets the heat out more slowly.'),
    so: T('معاملات تصحيح من الكتالوج نفسه تُضرب في رقمه لظروف خندقك.', 'Correction factors from the same catalogue, multiplied into its figure for your trench.'),
    name: T('السعة المصحّحة I_z', 'Corrected rating I_z'),
    sim: { n: 1, label: T('الشاشة 1', 'Screen 1') },
  },
  {
    id: 'group', needs: 1,
    but: T('كابل مجاور محمّل في الخندق نفسه يسخّن التربة حول الأول.', 'A loaded neighbour in the same trench heats the soil around the first cable.'),
    so: T('معامل تجميع يخفض السعة، ويخففه التباعد بين الدوائر.', 'A grouping factor that lowers the rating, eased by spacing the circuits.'),
    name: T('معامل التجميع', 'Grouping factor'),
    sim: { n: 1, label: T('الشاشة 1', 'Screen 1') },
  },
  {
    id: 'vd', needs: 2,
    but: T('في مغذٍّ طويل يهبط الجهد عند آخر مشترك تحت حصّة التخطيط، ولو بقي الكابل باردًا.', 'On a long feeder the voltage at the last customer falls below the planning allocation, even while the cable stays cool.'),
    so: T('فحصًا لهبوط الجهد على طول المغذّي مقابل حصّته، بجانب فحص الحرارة.', 'A voltage-drop check along the feeder against its allocation, beside the heat check.'),
    name: T('هبوط الجهد المسموح', 'Allowed voltage drop'),
    sim: { n: 2, label: T('الشاشة 2', 'Screen 2') },
  },
  {
    id: 'sc', needs: 3,
    but: T('تيار العطل يسخّن الموصل أسرع مما تخرج الحرارة، حتى تفصله الحماية.', 'Fault current heats the conductor faster than heat can leave, until the protection clears it.'),
    so: T('فحصًا لحرارة العطل مقابل ما يتحمّله المقطع.', 'A check of the fault\'s heat against what the section withstands.'),
    name: T('تحمّل القصر', 'Short-circuit withstand'),
    sim: { n: 3, label: T('الشاشة 3', 'Screen 3') },
  },
  {
    id: 'screen', needs: 3,
    but: T('في العطل الأرضي يعود التيار في الشاشة المعدنية، وهي أرقّ بكثير من الموصل.', 'In an earth fault the current returns in the metal screen, which is much thinner than the conductor.'),
    so: T('فحصًا للشاشة وحدها بتيار العطل الأرضي وزمنه.', 'A check of the screen alone with the earth-fault current and its time.'),
    name: T('تحمّل الشاشة', 'Screen withstand'),
    sim: { n: 3, label: T('الشاشة 3', 'Screen 3') },
  },
  {
    id: 'pick', needs: 4,
    but: T('كل فحص يعطي حدًّا أدنى مختلفًا للمقطع، والمقطع الأكبر أغلى وأثقل.', 'Each check gives its own minimum section, and a larger section costs more and weighs more.'),
    so: T('أصغر مقطع قياسي ينجح في الفحوص كلها معًا.', 'The smallest standard section that passes every check together.'),
    name: T('اختيار المقطع', 'Choosing the section'),
    sim: { n: 4, label: T('الشاشة 4', 'Screen 4') },
  },
];
