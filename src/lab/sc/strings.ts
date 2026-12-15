import type { Text, QuizItem } from '../kit/teach';
import type { ButSoStep } from '../kit/ButSoChain';

/** Short-circuit lab text (docs/labs/sc.md; terms docs/terms.md). Western digits, Latin units, kA as the main unit. */
const T = (ar: string, en: string): Text => ({ ar, en });

export const S = {
  title: T('القصر الكهربائي', 'Short circuit'),
  scr: [T('ثلاثي الأطوار والمسافة', '3PH and distance'), T('عطل طور-أرض', 'Phase-to-earth'), T('خلف المحوّل', 'Behind the transformer')],
  scrL: T('الشاشة', 'Screen'),
  calc: { game: T('حساب اللعبة (c = 1.0)', 'Game call (c = 1.0)'), max: T('الحالة القصوى IEC 60909 (c = 1.1)', 'IEC 60909 max case (c = 1.1)') },
  dist: T('بعد العطل عن المحطة', 'Fault distance from the station'),
  xKm: T('المسافة (km)', 'Distance (km)'), yKA: T('تيار القصر (kA)', 'Fault current (kA)'),
  plot1: T('تيار القصر الثلاثي مقابل المسافة', 'Three-phase fault current vs distance'),
  plot2: T('عطل طور-أرض مقابل ثلاثي الأطوار', 'Phase-to-earth vs three-phase'),
  s1intro: T('«شبكتك»: مستوى القصر (fault level) في محطة التحويل 450 MVA، وكابل 3×300 Al إلى RMU. حرّك مكان العطل وراقب التيار. لاحظ أن المنحنى ليس خطًا مستقيمًا.', '«Your grid»: fault level at the grid station 450 MVA, and a 3×300 Al cable to the RMU. Move the fault and watch the current. Notice the curve is not a straight line.'),
  sqrt3: T('تذكير: التيار = جهد الطور ÷ الممانعة، وجهد الطور = U/√3.', 'Reminder: current = phase voltage ÷ impedance, and phase voltage = U/√3.'),
  ZQ: T('ممانعة الشبكة المغذّية', 'Source impedance'), ZL: T('ممانعة الكابل', 'Cable impedance'), Zs: T('الممانعة الكلية (جمع مركّب)', 'Total impedance (complex sum)'), Ik3: T('تيار القصر الثلاثي', 'Three-phase fault current'),
  E1: T('مثال 1: عطل ثلاثي الأطوار على بعد 2 km', 'Example 1: three-phase fault 2 km away'),
  E2: T('مثال 2: عطل ثلاثي الأطوار على بعد 3 km', 'Example 2: three-phase fault 3 km away'),
  c1: T('عند 2 km التيار 11.37 kA. توقّع التيار عند 4 km (بالـ kA).', 'At 2 km the current is 11.37 kA. Predict the current at 4 km (in kA).'),
  c1w: T('المسافة تضاعفت، لكن ممانعة المصدر لم تتضاعف؛ لذلك لا ينقص التيار إلى النصف.', 'The distance doubled, but the source impedance did not; so the current does not halve.'),
  c2: T('احسب I″k3 عند 3 km بنفسك (Z_Q = 0.0296 + j0.4222 Ω، والكابل 0.130 + j0.108 Ω/km).', 'Work out I″k3 at 3 km yourself (Z_Q = 0.0296 + j0.4222 Ω, cable 0.130 + j0.108 Ω/km).'),
  w01: T('نسيت ممانعة الشبكة المغذّية؛ الكابل وحده لا يحدّ التيار.', 'You left out the source impedance; the cable alone does not limit the current.'),
  w02: T('قسمت جهد الخط على الممانعة؛ استعمل جهد الطور U/√3.', 'You divided line voltage by the impedance; use the phase voltage U/√3.'),
  w03: T('جمعت مقادير الممانعات كأرقام عادية؛ اجمعها كأعداد مركّبة لأن R/X تختلف.', 'You added impedance magnitudes as plain numbers; add them as complex numbers because R/X differ.'),
  w04: T('هذه قيمة قضيب التوزيع في المحطة؛ التيار يقل بعيدًا عنها.', 'That is the station busbar value; the current is lower further out.'),
  c3: T('حرّك المسافة إلى النقطة التي ينخفض فيها I″k3 إلى 8 kA، أي 20 × I_s لمرحّل المغذّي، ثم تحقّق.', 'Move the distance to where I″k3 falls to 8 kA (= 20 × I_s of the feeder relay), then check.'),
  c3ok: T('بعد 3.88 km يخرج المرحّل من سقفه ويبطؤ (انظر مختبر IDMT). في الحالة القصوى النقطة 4.71 km.', 'Beyond 3.88 km the relay leaves its cap and slows (see the IDMT lab). In the max case the point is 4.71 km.'),
  c3no: T('ليست قريبة بما يكفي من 8 kA.', 'Not close enough to 8 kA.'),
  check: T('تحقّق', 'Check'),
  s2intro: T('العطل نفسه على بعد 2 km، لكن بين طور والأرض. الشبكة مؤرّضة عبر مقاومة تأريض التعادل (NER) مقنّنة 1000 A.', 'The same fault 2 km out, but phase to earth. The network is earthed through a 1000 A neutral earthing resistor (NER).'),
  earthing: { ner: T('NER 1000 A', 'NER 1000 A'), solid: T('تأريض مباشر', 'Solid earthing') },
  slg: T('طور-أرض I″k1', 'Phase-to-earth I″k1'), tph: T('ثلاثي الأطوار I″k3', 'Three-phase I″k3'),
  Z0: T('الممانعة الصفرية Z0 (المصدر + الكابل + 3Rn، مع سعة الشبكة)', 'Zero-sequence Z0 (source + cable + 3Rn, with network capacitance)'),
  Z1x2: T('2Z1', '2Z1'), Zsum: T('|2Z1 + Z0|', '|2Z1 + Z0|'), Ik1: T('تيار عطل طور-أرض', 'Phase-to-earth fault current'),
  E1b: T('مثال 1: طور-أرض على بعد 2 km', 'Example 1: phase-to-earth 2 km away'),
  E2b: T('مثال 2: طور-أرض عند قضيب المحطة', 'Example 2: phase-to-earth at the station busbar'),
  earthEl: T('عنصر العطل الأرضي للمغذّي (SI 150 A، TMS 0.1) يفصل في 0.395 s؛ عنصر الطور كان سيحتاج 0.914 s.', 'The feeder earth element (SI 150 A, TMS 0.1) trips in 0.395 s; the phase element would have needed 0.914 s.'),
  s3intro: T('الآن عطل عند أطراف الجهد المنخفض (0.4 kV) لمحوّل Dyn11 عند RMU. لنجمع ممانعات على جهدين مختلفين نستعمل نظام الوحدة النسبية على قدرة أساس 100 MVA.', 'Now a fault at the low-voltage (0.4 kV) terminals of a Dyn11 transformer at the RMU. To add impedances on two voltages we use the per-unit system on a 100 MVA base.'),
  kva: T('قدرة المحوّل', 'Transformer rating'), rmuKm: T('بعد RMU', 'RMU distance'),
  pu: {
    b: T('الأسس على 13.8 kV', 'Bases at 13.8 kV'), zq: T('ممانعة المصدر z_Q', 'Source z_Q'), zc: T('ممانعة الكابل z_C', 'Cable z_C'), sum1: T('المجموع حتى RMU', 'Sum to the RMU'),
    zt: T('ممانعة المحوّل على قدرته (u_R من Pk)', 'Transformer z on its own rating (u_R from Pk)'), cb: T('تغيير الأساس إلى 100 MVA', 'Change of base to 100 MVA'),
    lv: T('التيار الأساس على 0.4 kV', 'Base current at 0.4 kV'), sum2: T('المجموع حتى أطراف الجهد المنخفض', 'Sum to the LV terminals'), ik: T('تيار القصر عند أطراف الجهد المنخفض', 'Fault current at the LV terminals'),
  },
  E1c: T('مثال 1: محوّل 1500 kVA عند RMU على بعد 2 km', 'Example 1: 1500 kVA at an RMU 2 km away'),
  E2c: T('مثال 2: محوّل 1000 kVA عند RMU على بعد 3 km', 'Example 2: 1000 kVA at an RMU 3 km away'),
  c8: T('محوّل 1000 kVA (u_k 6 %) عند RMU على بعد 3 km، وتيار القصر عندها 9.31 kA. احسب I″k3 عند أطراف الجهد المنخفض (c = 1.0، بالـ kA).', '1000 kVA transformer (u_k 6 %) at an RMU 3 km away, where the fault current is 9.31 kA. Compute I″k3 at the LV terminals (c = 1.0, in kA).'),
  w07: T('جمعت u_k على قدرة المحوّل مع ممانعات على 100 MVA؛ غيّر الأساس أولًا.', 'You added u_k on the transformer rating to impedances on 100 MVA; change the base first.'),
  w08: T('استعملت التيار الأساس لجهة 13.8 kV؛ عند 0.4 kV يتغيّر الأساس. (651 A هو ما يراه مرحّل 13.8 kV.)', 'You used the 13.8 kV base current; at 0.4 kV the base changes. (651 A is what the 13.8 kV relay sees.)'),
  w09: T('التيار الأساس = S/(√3·U)؛ نسيت √3.', 'Base current = S/(√3·U); you left out √3.'),
  w10: T('هذا تقدير «مصدر لا نهائي» I_n/uk: حدّ أعلى سريع، لكنه يهمل ممانعة الشبكة والكابل.', 'That is the "infinite source" estimate I_n/uk: a quick upper bound that ignores the network and cable impedance.'),
  iec: T('قيمة IEC 60909 (الحالة القصوى: cQ 1.1، c 1.05 على الجهد المنخفض، KT، R عند 20 °C)', 'IEC 60909 value (max case: cQ 1.1, c 1.05 on LV, KT, R at 20 °C)'),
  mvSees: T('ما يراه مرحّل 13.8 kV', 'What the 13.8 kV relay sees'),
  atTerm: T('عند أطراف المحوّل، لا عند نقطة توصيل المشترك.', 'At the transformer terminals, not at the customer connection point.'),
  u: [
    T('عند القصر لا يحدّ التيار إلا الممانعة بين المصدر ومكان العطل: ممانعة الشبكة المغذّية (من مستوى القصر في المحطة) ثم ممانعة الكابل. لذلك ابدأ دائمًا بالمصدر، ثم أضف الكابل.', 'In a short circuit only the impedance between the source and the fault limits the current: the source impedance (from the fault level at the station) and then the cable. So always start from the source, then add the cable.'),
    T('الممانعتان تُجمعان كأعداد مركّبة، لا كأرقام عادية، لأن نسبة R/X تختلف بينهما. وكلما ابتعد العطل زادت ممانعة الكابل، فقلّ التيار، لكن ليس بالتناسب: ممانعة المصدر ثابتة لا تتضاعف مع المسافة.', 'The two impedances add as complex numbers, not plain numbers, because their R/X differ. The further the fault, the larger the cable impedance and the lower the current, but not in proportion: the source impedance stays fixed.'),
    T('في عطل طور-أرض يمرّ التيار في مسار التتابع الصفري، وفيه مقاومة تأريض التعادل (NER) مضروبة في 3. على شبكتنا تحدّ الـ NER التيار بشدة قرب المحطة، ويقل مع المسافة لأن مقاومة الكابل الصفرية تضاف إليها. لذلك يفصل هذا العطل عنصر العطل الأرضي، لا عنصر الطور.', 'In a phase-to-earth fault the current flows in the zero-sequence path, which contains the NER times 3. On our network the NER limits the current strongly near the station, and it falls with distance because the cable\'s zero-sequence resistance adds to it. So this fault is tripped by the earth-fault element, not the phase element.'),
    T('لنقل العطل عبر المحوّل نستعمل نظام الوحدة النسبية: نختار قدرة أساس واحدة، ونحوّل ممانعة المحوّل من قدرته المقنّنة إليها، فتجمع الممانعات على جانبي المحوّل مباشرة. الجهد الأساس يتغيّر عند المحوّل، وكذلك التيار الأساس.', 'To carry the fault through the transformer we use per-unit: choose one base power, convert the transformer impedance from its own rating to it, and the impedances on both sides add directly. The base voltage changes at the transformer, and so does the base current.'),
    T('عند أطراف الجهد المنخفض لمحوّل Dyn11 يكون عطل طور-أرض أكبر من العطل الثلاثي بنسبة 3 % (36.95 kA مقابل 35.87 kA لمحوّل 1500 kVA في الحالة القصوى)، لأن مسار التتابع الصفري هناك هو المحوّل وحده (ملف الدلتا يحجب المصدر). أما مرحّل 13.8 kV فيرى هذا العطل تيارًا في طورين فقط بلا تيار متبقٍّ، فلا يراه عنصره الأرضي.', 'At the LV terminals of a Dyn11 transformer a phase-to-earth fault is 3 % larger than a three-phase fault (36.95 kA against 35.87 kA for 1500 kVA in the maximum case), because the zero-sequence path there is the transformer alone (the delta winding blocks the source). The 13.8 kV relay sees this fault as current in two phases only, with no residual current, so its earth element does not see it.'),
  ],
  c4: T('استكشف: غيّر مستوى القصر في المحطة وطريقة الحساب.', 'Explore: change the station fault level and the calculation setting.'),
  sk: T('مستوى القصر S″k', 'Fault level S″k'), bus: T('قضيب المحطة', 'Station busbar'), at2: T('على بعد 2 km', 'At 2 km'),
  c4n1: T('مقنّن المهمات 21 kA يُبلغ عند قضيب المحطة فقط فوق 501.9 MVA.', 'The 21 kA switchgear rating is reached at the busbar only above 501.9 MVA.'),
  c4n2: T('عند قضيب المحطة لا يغيّر c شيئًا: ممانعة المصدر تُشتق من S″k بالـ c نفسه فيُلغى.', 'At the busbar c changes nothing: the source impedance is derived from S″k with the same c, so it cancels.'),
  c11: T('استكشف تصحيحات IEC عند أطراف الجهد المنخفض.', 'Explore the IEC corrections at the LV terminals.'),
  ktOn: T('معامل تصحيح المحوّل KT مفعّل (في الحالة القصوى فقط)', 'Transformer correction factor KT on (max case only)'),
  ktNote: T('معامل تصحيح المحوّل KT ليس جهازًا ولا خاصية للمحوّل؛ هو تصحيح حسابي لممانعة المحوّل في الحالة القصوى (IEC 60909). هنا KT = 0.963، أي أقل من 1، فيُنقص ممانعة المحوّل ويرفع التيار 3.5 % (35.87 kA مقابل 34.66 kA بلا KT، 1500 kVA). ومعامل الجهد c = 1.05 يرفعه أيضًا؛ أثرهما يتراكم ولا يلغي أحدهما الآخر، فالحالة القصوى أعلى من حساب اللعبة.', 'The transformer correction factor KT is not a device or a transformer property; it is a calculation correction of the transformer impedance in the maximum case (IEC 60909). Here KT = 0.963, below 1, so it lowers the transformer impedance and raises the current by 3.5 % (35.87 kA against 34.66 kA without KT, 1500 kVA). The voltage factor c = 1.05 raises it too; the two add up rather than cancel, so the max case is above the game call.'),
  adv: {
    kappa: T('معامل الذروة κ وتيار الذروة ip = κ·√2·I″k: عند القضيب κ 1.814 و ip 48.3 kA؛ عند 2 km κ 1.271 و ip 20.4 kA. القاطع يُقيَّم بتيار القطع I″k وتيار الوصل ip.', 'Peak factor κ and peak current ip = κ·√2·I″k: at the busbar κ 1.814, ip 48.3 kA; at 2 km κ 1.271, ip 20.4 kA. A breaker is rated for breaking I″k and making ip.'),
    ith: T('التيار الحراري المكافئ Ith (عند 60 Hz) يقيس تسخين الموصّل خلال زمن العطل.', 'The thermal equivalent current Ith (at 60 Hz) measures conductor heating over the fault duration.'),
    types: T('أنواع أخرى على بعد 2 km (حساب اللعبة): طور-طور 9.85 kA (0.866 × الثلاثي، بلا 3I₀)؛ طوران-أرض 10.05 kA مع 3I₀ = 433 A.', 'Other types at 2 km (game call): phase-to-phase 9.85 kA (0.866 × 3PH, no 3I₀); two-phase-to-earth 10.05 kA with 3I₀ = 433 A.'),
    c18: T('قيمة 1500 kVA عند أطراف المحوّل (35.9 kA في الحالة القصوى) أعلى من مستوى التصميم 30 kA في كود التوزيع 2026، لكن ذلك المستوى عند نقطة توصيل المشترك بعد كابل الجهد المنخفض. لا نحكم هنا بالمطابقة.', 'The 1500 kVA value at the transformer terminals (35.9 kA max case) is above the Distribution Code 2026 design level of 30 kA, but that level is at the customer connection point, after the LV cable. No compliance claim is made here.'),
    minCase: T('الحالة الدنيا: c 1.0 على 13.8 kV و 0.95 على الجهد المنخفض؛ وفي وضع التنسيق يُستعمل 0.5·S″k وعطل طور-طور.', 'Minimum case: c 1.0 on 13.8 kV and 0.95 on LV; the grading mode uses 0.5·S″k and a phase-to-phase fault.'),
  },
  grid: {
    g2: T('في نتائج المناوبة ترى «تيار العطل» و«التيار الأرضي». البذرة 6 (عادي): ثلاثي الأطوار على 2.08 km، 10.98 kA.', 'Shift results show "fault current" and "earth current". Seed 6 (normal): three-phase at 2.08 km, 10.98 kA.'),
    g5: T('عطل طور-أرض يفصله العنصر الأرضي: البذرة 28 (عادي)، 2.10 km، 3I₀ = 843 A.', 'A phase-to-earth fault tripped by the earth element: seed 28 (normal), 2.10 km, 3I₀ = 843 A.'),
    g4: T('مؤشرات مرور العطل الأرضية فقط لا ترى عطلًا ثلاثي الأطوار أو طور-طور، لأن 3I₀ = 0.', 'Earth-only fault passage indicators cannot see a three-phase or phase-to-phase fault, because 3I₀ = 0.'),
    open: T('افتح في اللعبة', 'Open in the game'),
  },
  q1: (sk: number, d: number) => T(`مستوى القصر في محطة التحويل ${sk} MVA و R/X = 0.07. عطل ثلاثي الأطوار على بعد ${d} km على كابل 3×300 Al (0.130 + j0.108 Ω/km). احسب I″k3 بالـ kA (حساب اللعبة: c = 1.0).`, `Fault level ${sk} MVA at the grid station, R/X 0.07. Three-phase fault ${d} km along a 3×300 Al cable (0.130 + j0.108 Ω/km). I″k3 in kA (c = 1.0)?`),
  q1r20: T('استعملت R عند 20 °C؛ حساب اللعبة يستعمل R عند حرارة التشغيل.', 'You used R at 20 °C; the game call uses operating-temperature R.'),
  q3: (kva: number, uk: number, ik: string) => T(`محوّل ${kva} kVA، 13.8/0.4 kV، Dyn11، u_k = ${uk} %، موصول عند RMU تيار القصر عندها ${ik} kA. احسب I″k3 عند أطراف الجهد المنخفض (c = 1.0، بالـ kA).`, `${kva} kVA Dyn11 transformer, 13.8/0.4 kV, u_k ${uk} %, at an RMU with ${ik} kA. I″k3 at the LV terminals (c = 1.0, in kA)?`),
  newQ: T('سؤال جديد', 'New question'),
} as const;

const mcq = (id: string, stem: Text, enStem: string, opts: [string, Text][], answer: string, wrong: Record<string, Text>, solution: Text): QuizItem =>
  ({ id, stem, enStem, options: opts.map(([i, text]) => ({ id: i, text })), answer, wrong, solution });

export const C5 = mcq('c5', T('العطل نفسه على بعد 2 km صار طور-أرض، مع NER 1000 A. أيّ وصف يطابق تيار العطل؟', 'The same fault 2 km out is now phase-to-earth, with a 1000 A NER. Which describes the fault current?'), 'SLG fault 2 km out with a 1000 A NER: fault current?',
  [['a', T('مثل الثلاثي: 11.37 kA', 'The same as 3PH: 11.37 kA')], ['b', T('أقل من 1 kA', 'Under 1 kA')], ['c', T('1000 A بالضبط عند كل مسافة', 'Exactly 1000 A at every distance')], ['d', T('333 A', '333 A')]], 'b',
  { a: T('الـ NER في مسار التتابع الصفري تحدّ التيار بشدة.', 'The NER in the zero-sequence path limits the current strongly.'), c: T('1000 A هو مقنّن الـ NER عند ممانعة صفرية؛ مقاومة الكابل الصفرية تضاف إليها.', '1000 A is the NER rating at zero impedance; the cable\'s zero-sequence resistance adds to it.'), d: T('هذا I₀؛ تيار العطل هو 3I₀.', 'That is I₀; the fault current is 3I₀.') },
  T('المحرك: 855 A (0.86 kA). 3Rn = 23.9 Ω تهيمن على المسار، ومقاومة الكابل الصفرية 1.9 Ω/km تضاف.', 'Engine: 855 A (0.86 kA). 3Rn = 23.9 Ω dominates the path, and the cable\'s 1.9 Ω/km zero-sequence resistance adds to it.'));

export const C6 = mcq('c6', T('مؤشرات مرور عطل أرضية فقط بين المحطة والعطل، والعطل ثلاثي الأطوار. أيها يُظهر مرور العطل؟', 'Earth-only fault passage indicators between the station and the fault; the fault is three-phase. Which ones flag?'), 'Earth-only FPIs, 3PH fault: which flag?',
  [['a', T('كلها حتى العطل', 'All up to the fault')], ['b', T('لا شيء', 'None')], ['c', T('الأقرب فقط', 'Only the nearest')]], 'b',
  { a: T('المؤشر الأرضي يقيس 3I₀، وهو صفر في عطل ثلاثي متوازن.', 'An earth FPI measures 3I₀, which is zero in a balanced three-phase fault.'), c: T('لا يوجد 3I₀ في أي مكان على المغذّي.', 'There is no 3I₀ anywhere on the feeder.') },
  T('3I₀ = 0 تمامًا للعطل الثلاثي وطور-طور (المحرك: 0.000 A في كل فرع).', '3I₀ = 0 exactly for three-phase and phase-to-phase faults (engine: 0.000 A in every branch).'));

export const C9 = mcq('c9', T('عند أطراف الجهد المنخفض لمحوّل 1500 kVA العطل الثلاثي 35.87 kA (الحالة القصوى). عطل طور-أرض في النقطة نفسها:', 'At the LV terminals of a 1500 kVA transformer the 3PH fault is 35.87 kA (max case). A phase-to-earth fault at the same point is:'), 'LV terminals of a Dyn11: SLG vs 3PH?',
  [['a', T('أكبر', 'Larger')], ['b', T('نحو 58 % منه', 'About 58 % of it')], ['c', T('نحو 1 kA', 'About 1 kA')]], 'a',
  { b: T('58 % (1/√3) هي نسبة تيار الطور على جهة 13.8 kV، لا تيار العطل.', '58 % (1/√3) is the 13.8 kV-side phase current ratio, not the fault current.'), c: T('هذا صحيح على شبكة 13.8 kV مع NER، لا على جهة الجهد المنخفض المؤرّضة مباشرة.', 'That holds on the 13.8 kV network with an NER, not on the solidly earthed LV side.') },
  T('36.95 kA > 35.87 kA: مسار التتابع الصفري هو المحوّل وحده (Z0T = ZT)، والمصدر يضيف إلى Z1 فقط، فيصبح 2Z1 + Z0 أصغر من 3Z1.', '36.95 kA > 35.87 kA: the zero-sequence path is the transformer alone (Z0T = ZT), and the source adds to Z1 only, so 2Z1 + Z0 is smaller than 3Z1.'));

export const C10 = mcq('c10', T('عطل طور-أرض نفسه عند أطراف الجهد المنخفض. ماذا يرى مرحّل المغذّي على 13.8 kV؟', 'The same LV phase-to-earth fault. What does the 13.8 kV feeder relay see?'), 'LV SLG behind a Dyn11: what does the MV relay see?',
  [['a', T('3I₀ يساوي تيار عطل الجهد المنخفض ÷ 34.5', '3I₀ equal to the LV fault current ÷ 34.5')], ['b', T('تيار في طورين، بلا 3I₀', 'Current in two phases, no 3I₀')], ['c', T('لا شيء', 'Nothing at all')]], 'b',
  { a: T('ملف الدلتا لا يمرّر التتابع الصفري إلى جهة 13.8 kV.', 'The delta winding does not pass zero sequence to the 13.8 kV side.'), c: T('تيار الطورين موجود (618 A)، لكن لا تيار أرضي.', 'The two-phase current is there (618 A), but no earth current.') },
  T('618 / 618 / 0 A على جهة 13.8 kV؛ عنصر الطور 1.600 s؛ العنصر الأرضي لا يبدأ.', '618 / 618 / 0 A on the 13.8 kV side; phase element 1.600 s; the earth element does not start.'));

export const Q2 = mcq('q2', T('على شبكة 13.8 kV مؤرّضة عبر NER مقنّنة 1000 A، وقع عطل طور-أرض على بعد 5 km من المحطة. أي قيمة أقرب لتيار العطل؟', '13.8 kV network earthed through a 1000 A NER. Phase-to-earth fault 5 km from the station. Closest fault current?'), '13.8 kV network earthed through a 1000 A NER. SLG fault 5 km from the station. Closest fault current?',
  [['a', T('6.8 kA (مثل الثلاثي)', '6.8 kA (as 3PH)')], ['b', T('0.70 kA', '0.70 kA')], ['c', T('1.00 kA بالضبط', 'Exactly 1.00 kA')], ['d', T('0.23 kA', '0.23 kA')]], 'b',
  { a: T('الـ NER تحدّ تيار طور-أرض بشدة.', 'The NER strongly limits the phase-to-earth current.'), c: T('1000 A عند ممانعة صفرية فقط؛ مقاومة الكابل الصفرية تضاف مع المسافة.', '1000 A only at zero impedance; the cable\'s zero-sequence resistance adds with distance.'), d: T('هذا I₀ (ثلث تيار العطل).', 'That is I₀ (a third of the fault current).') },
  T('المحرك: 696 A عند 5 km. Z0 = المصدر + الكابل (1.9 Ω/km × 5) + مقاومة التعادل 3Rn (23.9 Ω).', 'Engine: 696 A at 5 km. Z0 = source + cable (1.9 Ω/km × 5) + 3Rn (23.9 Ω).'));

export const S2 = {
  c4wait: T('حرّك مستوى القصر، ثم بدّل طريقة الحساب: ماذا يتغيّر عند القضيب وماذا عند 2 km؟', 'Move the fault level, then switch the calculation: what changes at the busbar, and what at 2 km?'),
  maxLv: T('الحالة القصوى IEC 60909 (cQ 1.1، c 1.05، R عند 20 °C)', 'IEC 60909 max case (cQ 1.1, c 1.05, R at 20 °C)'),
  cDef: T('معامل الجهد c (voltage factor) يكبّر جهد المصدر في الحساب: 1.0 في حساب اللعبة، و 1.1 في الحالة القصوى لـ IEC 60909 لأقصى تيار ممكن.', 'The voltage factor c scales the source voltage in the calculation: 1.0 in the game call, 1.1 in the IEC 60909 max case for the largest possible current.'),
  need: T('تحتاج هذا: نظام الوحدة النسبية', 'You need this: the per-unit system'),
  puNeed: [
    T('نختار قدرة أساس S_base (هنا 100 MVA) وجهد أساس لكل منطقة جهد (13.8 kV ثم 0.4 kV).', 'Choose a base power S_base (here 100 MVA) and a base voltage per voltage zone (13.8 kV, then 0.4 kV).'),
    T('Z_base = U²/S_base و I_base = S_base/(√3·U)؛ فيها √3 لأن القدرة ثلاثية الأطوار والجهد جهد خط.', 'Z_base = U²/S_base and I_base = S_base/(√3·U); √3 appears because the power is three-phase and the voltage is line-to-line.'),
    T('ممانعة المحوّل u_k معطاة على قدرته؛ نحوّلها إلى الأساس: z_T = u_k · S_b/S_r. والجهد الأساس يتغيّر عند المحوّل، فيتغيّر التيار الأساس.', 'The transformer u_k is given on its own rating; convert it to the base: z_T = u_k · S_b/S_r. The base voltage changes at the transformer, so the base current changes too.'),
  ],
  reveal: T('أظهر المنحنى كاملًا', 'Show the whole curve'),
  calcL: T('طريقة الحساب', 'Calculation setting'),
  earthL: T('التأريض', 'Earthing'),
  earthT: T('زمن العنصر الأرضي', 'Earth element time'),
  noTrip: T('لا يفصل', 'No trip'),
  rmu: T('RMU', 'RMU'), gs: T('محطة التحويل', 'Grid station'), fault: T('العطل', 'Fault'),
  kvaL: T('قدرة المحوّل', 'Transformer'),
  puRes: T('حساب اللعبة بالوحدة النسبية', 'Game call, per-unit'),
  e2steps: T('الخطوات الأولى معطاة؛ أكمل.', 'The first steps are given; complete the rest.'),
  c2final: T('الخطوة الأخيرة: احسب I″k3 بالـ kA.', 'Last step: compute I″k3 in kA.'),
  c8final: T('الخطوة الأخيرة: I″k3 عند أطراف الجهد المنخفض بالـ kA.', 'Last step: I″k3 at the LV terminals in kA.'),
  cL: T('معامل الجهد c', 'Voltage factor c'),
  slgNote: T('مع التأريض المباشر يقترب عطل طور-أرض من الثلاثي قرب المحطة.', 'With solid earthing the phase-to-earth fault approaches the three-phase value near the station.'),
  rmuIk: T('تيار القصر عند RMU', 'Fault current at the RMU'),
  // predict first (D-102 review r1 I-4): values that answer a question above wait for its first attempt
  waitVal: T('بعد السؤال أعلاه', 'after the question above'),
  waitPlot: T('يظهر الرسم والمثالان بعد أن تجيب عن السؤال أعلاه.', 'The plot and the two examples show once you have answered the question above.'),
};

// ── the opening "but… so…" chain (D-091; docs/METHOD-but-so.md) ──────────────────────────────────────────────────
// No digit anywhere. Every step whose break or fix is a «جرّب» key waits for that screen (`needs`); the lab has no
// screen gates, so a screen counts as answered once its items have had their first attempt (ScLab `screenOpen`).
// C9's key word («أكبر», "larger") never appears. Continues the idmt and cable chains (both need the fault current).
export const CHS = {
  name: T('السلسلة: من قانون أوم إلى تيار القصر في كل نقطة', 'The chain: from Ohm\'s law to the fault current at every point'),
  intro: T('كل خطوة كسر واحد وإصلاح واحد. أغلب الكسور تتوقّعها أنت في شاشات المختبر الثلاث: تنتظر السلسلة حتى تجيب هناك، ثم تكمل.', 'Each step is one break and one fix. You predict most breaks yourself on the lab\'s three screens: the chain waits until you have answered there, then goes on.'),
  goal: T('اعرف تيار القصر في أي نقطة من الشبكة، لتُختار مهمات تتحمّله وتُضبط حماية تراه.', 'Know the fault current at any point of the network, so that switchgear can be chosen to withstand it and protection set to see it.'),
  start: T('قسّم جهد الطور على ممانعة الكابل من المحطة إلى مكان العطل، كأن الكابل وحده يحدّ التيار.', 'Divide the phase voltage by the cable impedance from the station to the fault, as if the cable alone limited the current.'),
  result: T('ممانعة المصدر من مستوى القصر، تُجمع مع ممانعة الكابل جمعًا مركّبًا عند كل نقطة، وحالة قصوى مسمّاة للمهمات؛ ولعطل طور-أرض مسار عودة فيه NER يراه العنصر الأرضي؛ وخلف المحوّل الوحدة النسبية، مع ما يصل منه إلى كل طور على الجهد المتوسط.', 'The source impedance from the fault level, added to the cable impedance as a complex sum at every point, with a named maximum case for the switchgear; for a phase-to-earth fault, a return path with the NER that the earth element sees; and behind the transformer, per-unit, with what reaches each MV phase.'),
  done: T('اكتملت السلسلة: الشاشات الثلاث تحسب كل كسر بالأرقام.', 'The chain is complete: the three screens work out each break in numbers.'),
};
const och = (a: string, e: string) => T(a, e);
export const CHAIN_SC: ButSoStep[] = [
  {
    id: 'source',
    check: { q: T('عطل عند قضيب المحطة نفسه، فطول الكابل إلى العطل صفر. ماذا يعطي هذا الحساب؟', 'A fault right at the station busbar, so the cable length to the fault is zero. What does this calculation give?'),
      options: [och('تيار الحمل المعتاد على المغذّي، لا أكثر', 'The usual load current on the feeder, no more'), och('تيارًا بلا حدّ، لأن الممانعة في الحساب صفر', 'An unlimited current, since the impedance in the sum is zero'), och('تيارًا يساوي مقنّن القاطع في المحطة', 'A current equal to the station breaker\'s rating')],
      answer: 1, why: T('الحساب يقسم على صفر، لكن التيار الحقيقي محدود: شيء قبل الكابل يحدّه.', 'The calculation divides by zero, but the real current is limited: something before the cable limits it.'),
      notes: [T('تيار الحمل تحدّده الأحمال؛ القصر يتجاوز الأحمال، فلا يبقى في الحساب إلا الكابل.', 'Load current is set by the loads; a short circuit bypasses them, so only the cable is left in the sum.'), null, T('مقنّن القاطع ما يتحمّله القاطع، لا ما يمرّ فعلًا؛ والحساب لا يعرفه.', 'The breaker rating is what the breaker withstands, not what actually flows; the calculation does not know it.')] },
    but: T('قرب المحطة تقترب ممانعة الكابل من الصفر، فيكبر التيار في الحساب بلا حدّ، والتيار الحقيقي محدود.', 'Near the station the cable impedance approaches zero, so the calculated current grows without limit, while the real current is limited.'),
    so: T('ممانعة الشبكة التي خلف المحطة، تُشتق من مستوى القصر فيها، وتوضع قبل الكابل في كل حساب.', 'The impedance of the network behind the station, derived from its fault level and placed before the cable in every calculation.'),
    name: T('ممانعة الشبكة المغذّية', 'Source impedance'),
    sim: { n: 1, label: T('الشاشة 1', 'Screen 1') },
  },
  {
    id: 'complex', needs: 1,
    but: T('ممانعة المصدر تكاد تكون مفاعلة خالصة، وممانعة الكابل فيها مقاومة كبيرة؛ جمع مقداريهما كرقمين عاديين يكبّر الممانعة الكلية، فيصغّر التيار المحسوب.', 'The source impedance is almost pure reactance, while the cable\'s has a large resistance; adding their magnitudes as plain numbers overstates the total impedance, and so understates the current.'),
    so: T('جمعًا مركّبًا: المقاومة مع المقاومة، والمفاعلة مع المفاعلة، ثم مقدار المجموع.', 'A complex sum: resistance with resistance, reactance with reactance, then the magnitude of the total.'),
    name: T('الجمع المركّب', 'Complex sum'),
    sim: { n: 1, label: T('الشاشة 1', 'Screen 1') },
  },
  {
    id: 'distance', needs: 1,
    but: T('قيمة واحدة للمغذّي كله لا تكفي: كلما ابتعد العطل زادت ممانعة الكابل وقلّ التيار، لكن ليس بنسبة المسافة، لأن ممانعة المصدر لا تتغيّر؛ والمهمات قرب المحطة تُختار بالقيمة العالية هناك، والحماية تُضبط لترى القيمة المنخفضة في آخر ما تحميه.', 'One value for the whole feeder is not enough: the further the fault, the higher the cable impedance and the lower the current, but not in proportion to distance, because the source impedance does not change; switchgear near the station is chosen for the high value there, while protection is set to see the low value at the far end of what it protects.'),
    so: T('منحنى تيار القصر مقابل المسافة، يُقرأ عند مكان كل جهاز وكل مرحّل.', 'A plot of fault current against distance, read at the place of each device and each relay.'),
    name: T('منحنى التيار مع المسافة', 'Fault current against distance'),
    sim: { n: 1, label: T('الشاشة 1', 'Screen 1') },
  },
  {
    id: 'max', needs: 1,
    but: T('جهد الشبكة لا يبقى عند قيمته الاسمية، والكابل البارد مقاومته أقل؛ فحساب واحد بقيم التشغيل قد يقلّل التيار الذي يجب أن تتحمّله المهمات.', 'The network voltage does not stay at its nominal value, and a cold cable has a lower resistance; so one calculation with operating values can understate the current the switchgear must withstand.'),
    so: T('حالة قصوى مسمّاة على طريقة IEC: معامل جهد أعلى ومقاومة الكابل باردًا، تُذكر بجانب حساب اللعبة ولا تُخلط به.', 'A named maximum case in the IEC way: a higher voltage factor and the cold cable resistance, shown beside the game call and never mixed with it.'),
    name: T('الحالة القصوى', 'Maximum case'),
    sim: { n: 1, label: T('الشاشة 1', 'Screen 1') },
  },
  {
    id: 'ner', needs: 2,
    but: T('عطل بين طور واحد والأرض يعود تياره إلى نقطة تعادل المصدر؛ ومع تأريض مباشر يقترب قرب المحطة من تيار العطل الثلاثي، فيزيد التلف في مكان العطل ويرتفع جهد الأجزاء المعدنية المؤرّضة.', 'A fault between one phase and earth returns its current to the source neutral; with solid earthing it comes close to the three-phase current near the station, so it does more damage at the fault and raises the voltage on earthed metalwork.'),
    so: T('مقاومةً في نقطة التعادل تحدّ تيار العطل الأرضي، وتظهر في مسار العودة مضروبة في ثلاثة.', 'A resistor in the neutral that limits the earth-fault current, and appears three times over in the return path.'),
    name: T('مقاومة تأريض التعادل (NER)', 'Neutral earthing resistor (NER)'),
    sim: { n: 2, label: T('الشاشة 2', 'Screen 2') },
  },
  {
    id: 'earthEl', needs: 2,
    but: T('تيار العطل الأرضي المحدود صغير على عنصر الطور في مرحّل المغذّي، فيفصل ببطء، وقد لا يبدأ أصلًا إذا كان في مسار العطل مقاومة.', 'The limited earth-fault current is small for the phase element of the feeder relay, so it trips slowly, and may not start at all if the fault path has resistance.'),
    so: T('عنصرًا ثانيًا في المرحّل يقيس التيار المتبقّي، أي مجموع تيارات الأطوار الثلاثة، وله ضبطه الخاص.', 'A second element in the relay that measures the residual current, the sum of the three phase currents, with its own setting.'),
    name: T('عنصر العطل الأرضي', 'Earth-fault element'),
    sim: { n: 2, label: T('الشاشة 2', 'Screen 2') },
  },
  {
    id: 'pu', needs: 3,
    but: T('عطل على جهة الجهد المنخفض خلف المحوّل: الممانعات على جهدين مختلفين، وممانعة المحوّل معطاة نسبةً على قدرته، فلا تُجمع الأومات مباشرة.', 'A fault on the LV side behind the transformer: the impedances sit on two voltages, and the transformer\'s is given as a percentage on its own rating, so the ohms cannot be added directly.'),
    so: T('قدرة أساس واحدة، وجهد أساس لكل جانب، وتحويل ممانعة المحوّل من قدرته إلى الأساس، ثم جمع الممانعات كلها.', 'One base power, a base voltage on each side, the transformer impedance converted from its own rating to the base, then all the impedances added.'),
    name: T('الوحدة النسبية', 'Per-unit'),
    sim: { n: 3, label: T('الشاشة 3', 'Screen 3') },
  },
  {
    id: 'mvSees', needs: 3,
    but: T('عطل طور-أرض على جهة الجهد المنخفض لا يصل إلى جهة الجهد المتوسط تيارًا أرضيًا: ملف الدلتا في المحوّل لا يمرّره، فالعنصر الأرضي هناك لا يراه.', 'A phase-to-earth fault on the LV side does not reach the MV side as earth current: the transformer\'s delta winding does not pass it, so the earth element there does not see it.'),
    so: T('حسابًا لما يصل عبر المحوّل إلى كل طور على جهة الجهد المتوسط، يُقرأ به ما يراه عنصر الطور هناك.', 'A calculation of what reaches each MV phase through the transformer, read as what the phase element there sees.'),
    name: T('ما يراه مرحّل الجهد المتوسط', 'What the MV relay sees'),
    sim: { n: 3, label: T('الشاشة 3', 'Screen 3') },
  },
];
