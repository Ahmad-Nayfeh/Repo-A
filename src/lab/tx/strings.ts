import type { Text, QuizItem } from '../kit/teach';
import type { ButSoStep } from '../kit/ButSoChain';

/** Transformer lab text (docs/labs/tx.md; terms docs/terms.md §B5). Western digits, Latin units; «بالـ» + no-break space + unit. */
const T = (ar: string, en: string): Text => ({ ar, en });
const NB = ' ';
const in_ = (u: string) => `بالـ${NB}${u}`;

export const S = {
  title: T('محوّل التوزيع', 'Distribution transformer'),
  scrL: T('الشاشة', 'Screen'),
  scr: [T('النسبة و uk', 'Ratio and uk'), T('هبوط الجهد', 'Voltage drop'), T('المفاقيد والكفاءة', 'Losses and efficiency'), T('مبدّل الجهد', 'Tap changer'), T('مجموعة التوصيل Dyn11', 'Vector group Dyn11'), T('التشغيل المتوازي', 'Parallel operation')],
  predict: T('توقّع أولًا: أجب عن الأسئلة التالية بما تعرفه، ثم تنفتح أدوات التجربة لتتحقق بنفسك.', 'Predict first: answer the questions below from what you know, then the controls open so you can check yourself.'),
  locked: T('أدوات التجربة والقراءات تظهر بعد أن تجيب عن كل سؤال أعلاه، صحيحًا كان الجواب أو خاطئًا.', 'The controls and readouts appear once you have answered every question above, right or wrong.'),
  kvaL: T('قدرة المحوّل', 'Transformer rating'),
  newQ: T('سؤال جديد', 'New question'),
  // screen 1
  intro1: T('«شبكتك»: محوّل المحطة في اللعبة، 13.8/0.4 kV بمجموعة التوصيل Dyn11، بقيم مواصفة SEC. القدرة نفسها تمرّ في الجهتين، لكن الجهد مختلف.', '«Your grid»: the game\'s substation transformer, 13.8/0.4 kV, vector group Dyn11, with the SEC specification values. The same power passes on both sides, at different voltages.'),
  c1: T('محوّل 1000 kVA بنسبة 13.8/0.4 kV يعمل بحمله الكامل. أيّ جهة تحمل تيارًا أكبر؟', 'A 1000 kVA, 13.8/0.4 kV transformer at full load. Which side carries the larger current?'),
  c1o: [T('جهة الجهد المتوسط، لأن جهدها أعلى', 'The MV side, because its voltage is higher'), T('جهة الجهد المنخفض، بنسبة 34.5 مرة', 'The LV side, 34.5 times larger'), T('التيار نفسه في الجهتين', 'The same current on both sides')],
  c1w: {
    a: T('القدرة نفسها S = √3·U·I في الجهتين؛ الجهد الأعلى يحتاج تيارًا أقل.', 'The power S = √3·U·I is the same on both sides; the higher voltage needs less current.'),
    c: T('التيار يتغيّر بعكس نسبة الجهدين: 13.8/0.4 = 34.5.', 'The current changes inversely with the voltages: 13.8/0.4 = 34.5.'),
  },
  c1s: T('القدرة نفسها تمرّ في الجهتين، فالتيار يتناسب عكسيًا مع الجهد: تيار جهة 0.4 kV أكبر من تيار جهة 13.8 kV بنسبة الجهدين 13.8/0.4 = 34.5.', 'The same power passes both sides, so current is inversely proportional to voltage: the 0.4 kV side carries 13.8/0.4 = 34.5 times the 13.8 kV current.'),
  c2: T(`محوّل 1000 kVA، الجهد المنخفض 400 V. احسب التيار المقنّن على جهة الجهد المنخفض ${in_('A')}.`, 'A 1000 kVA transformer, LV 400 V. Compute the LV rated current in A.'),
  w02: T('نسيت √3؛ في الثلاثي I = S/(√3·U).', 'You forgot √3; for three-phase I = S/(√3·U).'),
  w03: T('قسمت على 3؛ المقام √3·U لجهد الخط.', 'You divided by 3; with the line voltage the divisor is √3·U.'),
  w04: T('هذا تيار جهة 13.8 kV؛ المطلوب جهة 400 V.', 'That is the 13.8 kV side current; the question asks for the 400 V side.'),
  c2s: T('I_n = 1000000/(√3 × 400) = 1443.4 A.', 'I_n = 1000000/(√3 × 400) = 1443.4 A.'),
  c3: T(`المحوّل نفسه (1000 kVA، 400 V، u_k = 6 %) ومصدر الجهد المتوسط قوي جدًا (ممانعته صفر). احسب تيار القصر الثلاثي على أطراف الجهد المنخفض ${in_('kA')}.`, 'The same transformer (1000 kVA, 400 V, u_k = 6 %) with an infinitely strong MV source (zero impedance). Compute the three-phase LV terminal fault current in kA.'),
  w05: T('ضربت في u_k؛ تيار القصر هو التيار المقنّن مقسومًا على u_k.', 'You multiplied by u_k; the fault current is the rated current divided by u_k.'),
  w06: T('u_k = 6 % تعني 0.06 لا 6.', 'u_k = 6 % means 0.06, not 6.'),
  w07: T('استعملت المقاومة u_R وحدها؛ القصر يحدّه u_k كاملًا، ومعظمه مفاعلة.', 'You used the resistance u_R alone; the fault is limited by the whole u_k, mostly reactance.'),
  c3s: T('I_k = I_n/u_k = 1443.4/0.06 = 24056 A = 24.06 kA. مع ممانعة المصدر الحقيقية ومعاملَي c و KT في مختبر القصر يصبح 25.03 kA.', 'I_k = I_n/u_k = 1443.4/0.06 = 24056 A = 24.06 kA. With the real source impedance, c and KT (the sc lab) it is 25.03 kA.'),
  ratioL: T('نسبة الجهدين', 'Voltage ratio'), inHvL: T('التيار المقنّن، جهد متوسط', 'Rated current, MV'), inLvL: T('التيار المقنّن، جهد منخفض', 'Rated current, LV'),
  urL: T('الجزء المقاوم u_R', 'Resistive part u_R'), uxL: T('الجزء المفاعل u_X', 'Reactive part u_X'), zkL: T('ممانعة القصر على جهة 400 V', 'Short-circuit impedance, 400 V side'),
  ikL: T('تيار القصر مع مصدر قوي جدًا', 'Fault current, infinite source'),
  xUk: T('uk (%)', 'uk (%)'), yIk: T('(kA) تيار القصر', 'Fault current (kA)'),
  plotIk: T('تيار القصر على الجهد المنخفض مقابل uk', 'LV fault current against uk'),
  ikCurve: T('In/uk', 'In/uk'), mSec: T('SEC', 'SEC'),
  ikNote: T('u_k أكبر: تيار قصر أصغر، لكن هبوط جهد أكبر تحت الحمل (الشاشة 2). القيمة الحقيقية مع المصدر و c و KT في مختبر القصر.', 'Larger uk: smaller fault current, but a larger voltage drop under load (screen 2). The value with the real source, c and KT is in the short-circuit lab.'),
  toSc: T('افتح مختبر القصر، الشاشة 3', 'Open the short-circuit lab, screen 3'),
  // screen 2
  intro2: T('الحمل يمرّ في ممانعة المحوّل r + jx فيهبط الجهد. غيّر الحمل ومعامل القدرة وقارن الصيغة التقريبية بالكاملة.', 'The load current flows through the transformer impedance r + jx, so the voltage drops. Change the load and the power factor and compare the approximate formula with the complete one.'),
  c4: T('محوّل 1000 kVA بتياره المقنّن. متى يكون هبوط الجهد فيه أكبر؟', 'A 1000 kVA transformer at rated current. When is its voltage drop larger?'),
  c4o: [T('عند معامل قدرة 1.0، لأن القدرة الفعّالة أكبر', 'At power factor 1.0, because the active power is larger'), T('عند 0.85 متأخر', 'At 0.85 lagging'), T('متساوٍ، لأن التيار نفسه', 'Equal, because the current is the same')],
  c4w: {
    a: T('الهبوط يتبع التيار وزاويته لا الـ kW؛ ممانعة المحوّل معظمها مفاعلة.', 'The drop follows the current and its angle, not the kW; the transformer impedance is mostly reactance.'),
    c: T('التيار نفسه، لكن الزاوية تحدّد كم من I·x يقع في اتجاه الجهد.', 'Same current, but the angle decides how much of I·x lies along the voltage.'),
  },
  c4s: T('مع حمل متأخر يقع هبوط المفاعلة I·x·sinφ في اتجاه الجهد فيُضاف إلى هبوط المقاومة؛ ومع معامل قدرة 1 يكون sinφ = 0 فيبقى في الجزء A هبوط المقاومة وحده، ولا يضيف B إلا B²/2.', 'With a lagging load the reactance drop I·x·sinφ lies along the voltage and adds to the resistive drop; at unity power factor sinφ = 0, so the part A is the resistive drop alone, and B adds only B²/2.'),
  c5: T(`المحوّل نفسه: u_k = 6 % و P_k = 9 kW، حمل كامل (k = 1) بمعامل قدرة 0.85 متأخر، والجهد المنخفض تحت الحمل عند قيمته المقنّنة. احسب هبوط الجهد بالصيغة الكاملة |1 + A + jB| − 1 ${in_('%')}.`, 'The same unit: u_k = 6 %, P_k = 9 kW, full load (k = 1) at 0.85 lagging, LV on-load voltage at its rated value. Compute the voltage regulation with the complete formula |1 + A + jB| − 1, in %.'),
  w08: T('ضربت |I|·|Z| فقط (k·u_k)؛ الزاوية بين التيار والممانعة مهمة.', 'You took |I|·|Z| only (k·u_k); the angle between current and impedance matters.'),
  w09r: T('أخذت جزء المقاومة فقط؛ أضف u_X·sinφ.', 'You took the resistance part only; add u_X·sinφ.'),
  w09x: T('أخذت جزء المفاعلة فقط؛ أضف u_R·cosφ.', 'You took the reactance part only; add u_R·cosφ.'),
  w10: T('هذه الصيغة التقريبية A (الرتبة الأولى)؛ الكاملة تضيف أثر B.', 'That is the approximate formula A (first order); the complete one adds the effect of B.'),
  w11: T('هذا مرجع آخر: الجهد المتوسط ثابت عند المقنّن (حساب سريان القدرة). السؤال يثبّت U2.', 'That is another reference: U1 held at rated (a power-flow quantity). The question holds U2.'),
  c5s: T('u_R = 0.90 %، u_X = 5.9321 %، sinφ = 0.5268. A = 0.90×0.85 + 5.9321×0.5268 = 3.8899 %؛ B = 5.9321×0.85 − 0.90×0.5268 = 4.5682 %؛ |1.038899 + j0.045682| − 1 = 3.990 %.', 'u_R = 0.90 %, u_X = 5.9321 %, sinφ = 0.5268. A = 0.90×0.85 + 5.9321×0.5268 = 3.8899 %; B = 5.9321×0.85 − 0.90×0.5268 = 4.5682 %; |1.038899 + j0.045682| − 1 = 3.990 %.'),
  c6: T('المحوّل نفسه بتياره المقنّن، لكن الحمل سعوي (معامل قدرة متقدم). جهد الجهد المنخفض…', 'The same unit at rated current, but the load is capacitive (leading power factor). The LV voltage…'),
  c6o: [T('يهبط أكثر من الحمل الحثّي', 'drops more than with an inductive load'), T('يرتفع فوق جهد اللاحمل', 'rises above the no-load voltage'), T('لا يتغيّر', 'does not change')],
  c6w: {
    a: T('مع التيار المتقدم ينقلب اتجاه هبوط المفاعلة فيرفع الجهد.', 'With a leading current the reactance drop changes direction and raises the voltage.'),
    c: T('التيار يمرّ في الممانعة فيغيّر الجهد؛ هنا يرفعه.', 'The current flows through the impedance and changes the voltage; here it raises it.'),
  },
  c6s: T('عند 0.85 متقدم: A = −2.36 % والهبوط الكامل −2.20 %، أي ارتفاع. لذلك قد يرتفع الجهد ليلًا مع حمل خفيف وكابلات طويلة.', 'At 0.85 leading: A = −2.36 % and the complete drop −2.20 %, a rise. This is why the voltage can rise at night with light load and long cables.'),
  kL: T('الحمل k (من التيار المقنّن)', 'Load k (of rated current)'), pfL: T('معامل القدرة', 'Power factor'),
  lag: T('متأخر', 'lagging'), lead: T('متقدم', 'leading'),
  diag2: T('مثلث الهبوط (%)', 'Drop triangle (%)'),
  xK: T('الحمل k', 'Load k'), yDu: T('(%) هبوط الجهد', 'Voltage drop (%)'),
  plotDu: T('هبوط الجهد مقابل الحمل', 'Voltage drop against load'),
  exactL: T('كامل', 'complete |1 + A + jB| − 1'), approxL: T('تقريبي A', 'approximate A'),
  aL: T('الجزء في اتجاه الجهد A', 'I_n-phase part A'), bL: T('الجزء العمودي B', 'Quadrature part B'),
  apL: T('هبوط الجهد، تقريبي (A)', 'Drop, approximate (A)'), exL: T('هبوط الجهد، كامل', 'Drop, complete'),
  u2L: T('U2 إذا ثبت U1 عند المقنّن', 'U2 if U1 is held at rated'),
  ref2: T('المرجع: U2 عند جهده المقنّن والتيار k·I_n (IEC 60076-8). السطر الأخير مرجع آخر: U1 ثابت (حساب سريان القدرة).', 'Reference: U2 at its rated value, current k·I_n (IEC 60076-8). The last line uses another reference: U1 held (power flow).'),
  // screen 3
  intro3: T('للمحوّل مفاقيد في القلب ما دام موصولًا بالجهد، ومفاقيد في الملفات تتبع مربع التيار. القيم حدود SEC القصوى لا قيم وحدة بعينها.', 'A transformer loses power in its core whenever it is energised, and in its windings with the square of the current. The values are SEC maxima, not a particular unit.'),
  c7: T('عند أيّ حمل تكون كفاءة المحوّل أعلى ما يمكن؟', 'At what load is the transformer efficiency highest?'),
  c7o: [T('عند الحمل الكامل', 'At full load'), T('حيث تتساوى مفاقيد الحمل ومفاقيد اللاحمل (بين 0.3 و 0.4 من القدرة لمحوّل 1000 kVA)', 'Where the load loss equals the no-load loss (between 0.3 and 0.4 of rating for the 1000 kVA unit)'), T('عند حمل خفيف جدًا', 'At a very light load')],
  c7w: {
    a: T('عند الحمل الكامل مفاقيد الملفات P_k أكبر بكثير من P_0؛ الكفاءة قمّتها قبل ذلك.', 'At full load the winding loss P_k is much larger than P_0; the efficiency peaks before that.'),
    c: T('عند حمل خفيف تبقى P_0 كاملة والخرج صغير، فتنخفض الكفاءة.', 'At light load all of P_0 remains while the output is small, so the efficiency falls.'),
  },
  c7s: T('الكفاءة القصوى عند k²·P_k = P_0، أي k_max = √(P_0/P_k). محوّلات التوزيع تقضي معظم وقتها تحت حملها الكامل، فتُصمَّم بقمّة مبكرة.', 'Maximum efficiency is at k²·P_k = P_0, so k_max = √(P_0/P_k). Distribution transformers spend most of their time below full load, so they are designed to peak early.'),
  c8: T(`محوّل 1000 kVA: مفاقيد اللاحمل P_0 = 1.1 kW ومفاقيد الحمل الكامل P_k = 9 kW. احسب المفاقيد الكلية عند نصف الحمل ${in_('kW')}.`, 'A 1000 kVA unit: no-load loss P_0 = 1.1 kW, full-load loss P_k = 9 kW. Compute the total losses at half load in kW.'),
  w15: T('مفاقيد الحمل تتبع مربع التيار: 0.5² × 9 = 2.25 kW لا 0.5 × 9.', 'Load loss follows the square of the current: 0.5² × 9 = 2.25 kW, not 0.5 × 9.'),
  w16: T('P_0 لا تتغيّر مع الحمل؛ القلب يُمغنَط ما دام الجهد موجودًا.', 'P_0 does not change with load; the core is magnetised whenever voltage is present.'),
  w17: T('هذه مفاقيد الحمل الكامل؛ عند نصف الحمل تصبح مفاقيد الملفات الربع.', 'Those are the full-load losses; at half load the winding loss is a quarter.'),
  c8s: T('P = P_0 + k²·P_k = 1.1 + 0.25 × 9 = 3.35 kW.', 'P = P_0 + k²·P_k = 1.1 + 0.25 × 9 = 3.35 kW.'),
  c9: T(`المحوّل نفسه (P_0 = 1.1 kW و P_k = 9 kW). احسب الحمل الذي تكون عنده الكفاءة أعلى ما يمكن ${in_('kVA')}.`, 'The same unit (P_0 = 1.1 kW, P_k = 9 kW). Compute the load of maximum efficiency in kVA.'),
  w18: T('نسيت الجذر: k_max = √(P_0/P_k).', 'You forgot the square root: k_max = √(P_0/P_k).'),
  w18f: T('الكفاءة القصوى ليست عند الحمل الكامل؛ اجعل k²·P_k = P_0.', 'Maximum efficiency is not at full load; set k²·P_k = P_0.'),
  w18h: T('ليس نصف الحمل؛ اجعل k²·P_k = P_0.', 'Not half load; set k²·P_k = P_0.'),
  c9s: T('k_max = √(1.1/9) = 0.3496، أي 349.6 kVA. هناك المفاقيد 2.2 kW والكفاءة 99.27 % عند 0.85.', 'k_max = √(1.1/9) = 0.3496, i.e. 349.6 kVA. There the losses are 2.2 kW and the efficiency 99.27 % at 0.85.'),
  p0L: T('مفاقيد اللاحمل P0', 'No-load loss P0'), plL: T('مفاقيد الحمل k²·Pk', 'Load loss k²·Pk'), ptL: T('المفاقيد الكلية', 'Total losses'),
  outL: T('الخرج', 'Output'), etaL: T('الكفاءة', 'Efficiency'), kStarL: T('حمل الكفاءة القصوى', 'Load of maximum efficiency'),
  yKw: T('(kW) المفاقيد', 'Losses (kW)'), yEta: T('(%) الكفاءة', 'Efficiency (%)'),
  plotL: T('مفاقيد اللاحمل ومفاقيد الحمل', 'No-load and load losses'), plotE: T('الكفاءة مقابل الحمل', 'Efficiency against load'),
  mK: T('kmax', 'kmax'),
  // screen 4
  intro4: T('«شبكتك»: محطة 1000 kVA في آخر مغذٍّ طويل، فجهد الجهد المتوسط عندها أقل من 13.8 kV. لمبدّل الجهد في المحوّل خمسة أوضاع على جهة الجهد المتوسط.', '«Your grid»: a 1000 kVA substation at the end of a long feeder, so its MV voltage is below 13.8 kV. The transformer\'s tap changer has five positions on the MV side.'),
  c10: T('جهد الجهد المتوسط عند المحطة 13.11 kV (أقل 5 %)، والمحوّل على الوضع 3 (0 %) فيعطي 380 V بلا حمل. أيّ وضع يعيد الجهد المنخفض إلى 400 V؟', 'The MV voltage at the substation is 13.11 kV (5 % low) and the unit is on position 3 (0 %), giving 380 V at no load. Which position brings the LV back to 400 V?'),
  c10o: [T('الوضع 1 (+5 %)', 'Position 1 (+5 %)'), T('الوضع 5 (−5 %)', 'Position 5 (−5 %)'), T('لا وضع يساعد؛ المشكلة في المغذّي', 'None helps; the problem is in the feeder')],
  c10w: {
    a: T('النسبة المئوية على جهة الجهد المتوسط: +5 % لفّات أكثر هناك، فينخفض الجهد المنخفض.', 'The percentage is on the MV side: +5 % means more turns there, so the LV goes down.'),
    c: T('المبدّل يغيّر النسبة، فيعوّض انخفاضًا ثابتًا في جهد المغذّي.', 'The tap changer changes the ratio, so it compensates a steady low feeder voltage.'),
  },
  c10s: T('الوضع 5: الملف على الجهد المتوسط مقنّن لـ 13.8 × 0.95 = 13.11 kV، فيعطي 400 V بالضبط بلا حمل.', 'Position 5: the MV winding is then rated 13.8 × 0.95 = 13.11 kV, giving exactly 400 V at no load.'),
  c11: T(`الجهد المتوسط 13.11 kV والمحوّل على الوضع 4 (−2.5 %). احسب الجهد المنخفض بلا حمل ${in_('V')}.`, 'MV 13.11 kV, the unit on position 4 (−2.5 %). Compute the LV no-load voltage in V.'),
  w20: T('عكست الاتجاه: −2.5 % تعني لفّات أقل على الجهد المتوسط، فترتفع النسبة U2/U1.', 'You reversed the direction: −2.5 % means fewer MV turns, so U2/U1 rises.'),
  w21: T('هذا على الوضع 3؛ المبدّل يغيّر الجهد بلا حمل أيضًا.', 'That is on position 3; the tap changes the no-load voltage too.'),
  c11s: T('U2 = 400 × 13.11/(13.8 × 0.975) = 389.74 V.', 'U2 = 400 × 13.11/(13.8 × 0.975) = 389.74 V.'),
  c12: T('كيف يُغيَّر وضع مبدّل الجهد في هذا المحوّل (مبدّل بلا حمل)؟', 'How is the position of this transformer\'s tap changer (an off-load type) changed?'),
  c12o: [T('في أي وقت بالمقبض والمحوّل في الخدمة؛ هو مجرد مفتاح اختيار', 'At any time with the handle, the unit in service; it is only a selector'), T('بعد فصل المحوّل من الجهتين وعزله والتحقق من انعدام الجهد وتأريضه، ثم تحريك المقبض المقفل', 'After switching the unit off on both sides, isolating it, proving it dead and earthing it; then moving the locked handle'), T('بعد فتح قاطع الجهد المنخفض فقط، فلا يمرّ تيار حمل', 'After opening only the LV breaker, so no load current flows')],
  c12w: {
    a: T('«بلا حمل» يعني أن المبدّل لا يقطع تيارًا؛ تحريكه والمحوّل موصول قد يحدث قوسًا وعطلًا.', '"Off-load" means the changer cannot break current; moving it while energised can strike an arc and cause a fault.'),
    c: T('بلا حمل ليس بلا جهد: الجهد المتوسط ما زال موصولًا، والمبدّل لا يعمل وهو مُكهرَب.', 'No load is not no voltage: the MV is still live, and the changer must not be operated energised.'),
  },
  c12s: T('مبدّل SEC يدوي مقفل بخمسة أوضاع ويعمل بلا جهد (IEC 60214-1 يسمّيه de-energized). يُفصل المحوّل من الجهتين ويُعزل ويُتحقق من انعدام الجهد ويُؤرَّض حسب إجراءات السلامة المعتمدة، ثم يُغيَّر الوضع. هذا المختبر للحساب فقط.', 'The SEC changer is manual, lockable, five positions, de-energised type (IEC 60214-1). The unit is switched off on both sides, isolated, proved dead and earthed under the approved safety rules, then the position is changed. This lab is for calculation only.'),
  u1L: T('الجهد المتوسط عند المحطة', 'MV voltage at the substation'), tapL: T('وضع المبدّل', 'Tap position'),
  nlL: T('الجهد المنخفض بلا حمل', 'LV voltage, no load'), olL: T('الجهد المنخفض تحت الحمل', 'LV voltage, on load'), devL: T('الانحراف عن 400 V', 'Deviation from 400 V'),
  inBand: T('داخل حدود كود التوزيع (380 إلى 420 V)', 'within the Distribution Code band (380 to 420 V)'), outBand: T('خارج حدود كود التوزيع (380 إلى 420 V)', 'outside the Distribution Code band (380 to 420 V)'),
  yV4: T('(V) الجهد المنخفض', 'LV voltage (V)'), plotT: T('الجهد المنخفض مقابل الحمل للأوضاع الخمسة', 'LV voltage against load for the five taps'),
  pos: T('الوضع', 'pos.'), lo: T('380 V', '380 V'), hi: T('420 V', '420 V'),
  ref4: T('هنا الجهد المتوسط ثابت والحمل تيار ثابت بمعامل قدرة 0.85 متأخر (حساب كامل).', 'Here the MV voltage is held and the load is a constant current at 0.85 lagging (complete calculation).'),
  safeH: T('السلامة', 'Safety'),
  // screen 5
  intro5: T('مجموعة التوصيل تقول كيف وُصلت الملفات: D مثلث على الجهد المتوسط، y نجمة على المنخفض، n تعادل مُخرَج، والرقم ساعة تبيّن فرق الطور.', 'The vector group tells how the windings are connected: D delta on the MV side, y star on the LV side, n a brought-out neutral, and the number is a clock showing the phase difference.'),
  c13: T('في محوّل Dyn11، جهد الطور a على الجهد المنخفض مقارنةً بجهد الطور A على الجهد المتوسط…', 'In a Dyn11 unit, the LV phase-a voltage compared with the MV phase-A voltage…'),
  c13o: [T('يتأخر عنه 30°', 'lags it by 30°'), T('يتقدّم عليه 30° (أي يتأخر 330°، الساعة 11)', 'leads it by 30° (i.e. lags 330°, 11 o\'clock)'), T('في طوره نفسه؛ 11 رقم تسلسلي', 'is in phase; 11 is a serial number')],
  c13w: {
    a: T('الأرقام تعدّ التأخّر بخطوات 30° مع عقارب الساعة: 11 تعني تأخّر 330°، أي تقدّم 30°. التأخّر 30° هو Dyn1.', 'The numbers count lag in 30° steps clockwise: 11 means a 330° lag = a 30° lead. A 30° lag is Dyn1.'),
    c: T('الرقم ساعة: كل ساعة 30°. ضع A على 12، فيشير a إلى 11.', 'The number is a clock: each hour is 30°. Put A at 12 and a points to 11.'),
  },
  c13s: T('Dyn11: الجهد المنخفض يتقدّم 30° (تتابع ABC). المرجع IEC 60076-1: «الجهد المنخفض يتأخر 330°».', 'Dyn11: the LV leads by 30° (ABC sequence). IEC 60076-1 words it as "LV lags HV by 330°".'),
  c14: T('عطل أرضي 2000 A على الطور a في جهة الجهد المنخفض لمحوّل Dyn11 (13.8/0.4 kV). ماذا يحمل كل خط من خطوط الجهد المتوسط؟', 'A 2000 A earth fault on LV phase a of a Dyn11 unit (13.8/0.4 kV). What does each MV line carry?'),
  c14o: [T('58 A في كل خط من الثلاثة (تيار تتابع صفري)', '58 A in each of the three lines (zero-sequence current)'), T('33.5 A في خطّين و 0 في الثالث؛ لا تتابع صفري على الجهد المتوسط', '33.5 A in two lines and 0 in the third; no zero sequence on the MV side'), T('لا شيء؛ المثلث يمنع العطل كله', 'Nothing; the delta blocks the whole fault')],
  c14w: {
    a: T('تيار التتابع الصفري يدور داخل المثلث ولا يخرج إلى الخطوط.', 'The zero-sequence current circulates inside the delta and does not leave on the lines.'),
    c: T('المثلث يمنع التتابع الصفري فقط؛ العطل يظهر كتيار في خطّين.', 'The delta blocks only the zero sequence; the fault appears as current in two lines.'),
  },
  c14s: T('ملف الطور a على الضلع A-B: تياره 2000/59.76 = 33.47 A، فيدخل من A ويخرج من B. مجموع تيارات الخطوط صفر.', 'The phase-a winding sits on limb A-B: its current 2000/59.76 = 33.47 A enters at A and leaves at B. The line currents sum to zero.'),
  gL: T('مجموعة التوصيل', 'Vector group'), ifL: T('عطل أرضي على الطور a', 'Earth fault on phase a'),
  diag5: T('جهود الطور (pu): الجهد المتوسط والمنخفض', 'Phase voltages (pu): MV and LV'),
  shiftL: T('فرق الطور a عن A', 'Angle of a relative to A'), clockL: T('الساعة', 'Clock hour'),
  iAL: T('IA جهد متوسط', 'IA (MV)'), iBL: T('IB جهد متوسط', 'IB (MV)'), iCL: T('IC جهد متوسط', 'IC (MV)'), i0hL: T('3I0 على الجهد المتوسط', '3I0 on the MV side'), i0lL: T('3I0 على الجهد المنخفض', '3I0 on the LV side'),
  toSc5: T('العطل الأرضي خلف المحوّل في مختبر القصر، الشاشة 3', 'The earth fault behind the transformer in the short-circuit lab, screen 3'),
  // screen 6
  intro6: T('محوّلان 1000 kVA على قضيب جهد منخفض واحد، يغذّيهما الجهد المتوسط 13.8 kV نفسه. المحوّل A ثابت (الوضع 3، u_k = 6 %، Dyn11)؛ غيّر المحوّل B.', 'Two 1000 kVA units on one LV busbar, both fed from the same 13.8 kV. Unit A is fixed (position 3, u_k = 6 %, Dyn11); change unit B.'),
  c15: T('محوّلان متماثلان على التوازي بلا حمل: A على الوضع 3 و B على الوضع 4. هل يمرّ تيار في المحوّلين؟', 'Two identical units in parallel at no load: A on position 3, B on position 4. Does current flow in the transformers?'),
  c15o: [T('لا؛ لا حمل فلا تيار', 'No; no load, no current'), T('نعم، تيار دائر يمرّ من أحدهما إلى الآخر', 'Yes, a circulating current flows from one into the other'), T('تيار المغنطة فقط', 'Only the magnetising current')],
  c15w: {
    a: T('جهدا اللاحمل مختلفان (1.000 و 1.026 pu)، والفرق يدفع تيارًا في حلقة المحوّلين.', 'The no-load voltages differ (1.000 and 1.026 pu); the difference drives a current around the loop of the two units.'),
    c: T('تيار المغنطة موجود دائمًا، لكن فرق الجهدين يضيف تيارًا دائرًا أكبر منه بكثير.', 'Magnetising current is always there, but the voltage difference adds a circulating current much larger than it.'),
  },
  c15s: T('فرق الجهد ΔE = 1/0.975 − 1 = 2.56 % يدفع تيارًا عبر ممانعتي المحوّلين على التوالي.', 'The difference ΔE = 1/0.975 − 1 = 2.56 % drives a current through the two impedances in series.'),
  c16: T(`المحوّلان نفسهما (1000 kVA، u_k = 6 % و u_R = 0.9 % لكل منهما)، A على الوضع 3 و B على الوضع 4، والجهد المتوسط 13.8 kV، بلا حمل. احسب التيار الدائر على جهة الجهد المنخفض ${in_('A')}.`, 'The same units (1000 kVA, u_k = 6 % and u_R = 0.9 % each), A on position 3, B on position 4, MV 13.8 kV, no load. Compute the circulating current on the LV side in A.'),
  w28: T('مررت التيار في ممانعة محوّل واحد؛ الحلقة تضم الممانعتين.', 'You used one transformer\'s impedance; the loop includes both.'),
  w29: T('قسمت فرق جهد الخط على ممانعة الطور؛ اقسم على √3 أولًا.', 'You divided a line-voltage difference by a per-phase impedance; divide by √3 first.'),
  w30: T('صيغة IEC التقريبية (p = 2.5 %) مقبولة؛ الدقيق 1/0.975 − 1 = 2.564 %.', 'The IEC approximation (p = 2.5 %) is acceptable; exactly 1/0.975 − 1 = 2.564 %.'),
  c16s: T('Ic = ΔE/|zA + zB| = 0.025641/0.12 = 0.2137 pu؛ والتيار 0.2137 × 1443.4 A = 308.4 A (21 % من المقنّن، بلا أي حمل).', 'Ic = ΔE/|zA + zB| = 0.025641/0.12 = 0.2137 pu; × 1443.4 A = 308.4 A (21 % of rated, with no load at all).'),
  c17: T('المحوّل B من مجموعة Dyn1 بدل Dyn11، والباقي متماثل. ماذا يحدث عند توصيلهما على التوازي؟', 'Unit B is Dyn1 instead of Dyn11, everything else identical. What happens when they are connected in parallel?'),
  c17o: [T('تيار صغير، لأن الفرق 30° فقط', 'A small current, because the difference is only 30°'), T('الفرق 60° فيصبح فرق الجهد 1 pu، وتيار 8.3 أضعاف المقنّن كأنه قصر: ممنوع', 'The difference is 60°, so the voltage difference is 1 pu and the current 8.3 times rated, like a short circuit: forbidden'), T('لا شيء، الجهدان متساويان في المقدار', 'Nothing; the voltages are equal in magnitude')],
  c17w: {
    a: T('أحدهما +30° والآخر −30°: الفرق 60°، وطول الفرق بين متّجهين طولهما 1 بينهما 60° يساوي 1.', 'One is +30°, the other −30°: 60° apart, and two unit phasors 60° apart differ by exactly 1.'),
    c: T('التساوي في المقدار لا يكفي؛ الطور مختلف، والفرق متّجه.', 'Equal magnitude is not enough; the phase differs, and the difference is a phasor.'),
  },
  c17s: T('ΔE = |1∠30° − 1∠−30°| = 1 pu؛ Ic = 1/0.12 = 8.3 pu = 12.0 kA: تفصل الحماية فورًا. لا يُوصل أبدًا.', 'ΔE = |1∠30° − 1∠−30°| = 1 pu; Ic = 1/0.12 = 8.3 pu = 12.0 kA: the protection trips at once. Never connected.'),
  tapBL: T('وضع المبدّل في B', 'Tap position of B'), ukBL: T('uk للمحوّل B', 'uk of unit B'), gBL: T('مجموعة التوصيل للمحوّل B', 'Vector group of unit B'), loadL: T('الحمل الكلي (0.85 متأخر)', 'Total load (0.85 lagging)'),
  icL: T('التيار الدائر (ناتج النموذج)', 'Circulating current (model output)'), iaL: T('تيار المحوّل A', 'Current in unit A'), ibL: T('تيار المحوّل B', 'Current in unit B'),
  ldAL: T('تحميل A', 'Loading of A'), ldBL: T('تحميل B', 'Loading of B'),
  forbid: T('ممنوع: كأنه قصر. اختلاف مجموعة التوصيل لا يُوصل على التوازي أبدًا.', 'Forbidden: it is like a short circuit. A vector-group mismatch is never connected in parallel.'),
  condH: T('شروط التشغيل المتوازي', 'Conditions for parallel operation'),
  cond: [T('مجموعة التوصيل نفسها (رقم الساعة نفسه).', 'The same vector group (same clock number).'), T('النسبة نفسها، ضمن تفاوت نسبة التحويل في IEC 60076-1، ومدى أوضاع مشابه.', 'The same ratio, within the ratio tolerance of IEC 60076-1, and a similar tapping range.'), T('u_k متقارب، فيتقاسمان الحمل بنسبة قدرتيهما.', 'Similar u_k, so they share the load in proportion to their ratings.'), T('ويُنصح ألا تزيد نسبة القدرتين على 1 إلى 2.', 'A ratio of ratings not over 1 to 2 is advised.')],
  // understand
  idea: T('الفكرة', 'The idea'),
  u: [
    T('المحوّل ينقل القدرة نفسها من جهد إلى جهد، ناقص مفاقيده (1.1 % أو أقل عند الحمل المقنّن لمحوّلات SEC، الموضوع 3): S = √3·U·I على الجهتين، فالتيار على الجهد المنخفض أكبر بنسبة الجهدين (13.8/0.4 = 34.5).', 'A transformer passes the same power from one voltage to another, less its losses (1.1 % or less at rated load for the SEC units, topic 3): S = √3·U·I on both sides, so the LV current is larger by the voltage ratio (13.8/0.4 = 34.5).'),
    T('جهد الممانعة u_k هو الجهد الذي يدفع التيار المقنّن والجهة الأخرى مقصورة، نسبةً إلى الجهد المقنّن. لذلك لا يزيد تيار القصر على أطراف الجهد المنخفض عن I_n/u_k مع مصدر قوي جدًا. u_k أكبر: قصر أصغر وهبوط أكبر.', 'The impedance voltage u_k is the voltage that drives rated current with the other side shorted, relative to rated voltage. So the LV terminal fault current is at most I_n/u_k with an infinitely strong source. Larger uk: smaller fault, larger drop.'),
    T('هبوط الجهد: الممانعة r + jx ومعظمها مفاعلة. مع حمل متأخر يميل هبوط I·x نحو اتجاه الجهد (جزؤه في اتجاه الجهد I·x·sin φ) فيكبر الهبوط، ومع حمل متقدم تنقلب إشارة sin φ فيرتفع الجهد. التقريبية A = k(u_R cos φ + u_X sin φ)، والكاملة |1 + A + jB| − 1.', 'Voltage drop: the impedance is r + jx, mostly reactance. With a lagging load the I·x drop turns towards the voltage (its part along the voltage is I·x·sin φ), so the drop grows; with a leading load sin φ changes sign and the voltage rises. Approximate: A = k(u_R cos φ + u_X sin φ); complete: |1 + A + jB| − 1.'),
    T('المفاقيد: P_0 في القلب ثابتة ما دام الجهد موجودًا، و k²·P_k في الملفات. الكفاءة القصوى عند تساويهما: k_max = √(P_0/P_k).', 'Losses: P_0 in the core, constant while voltage is present, and k²·P_k in the windings. Maximum efficiency where they are equal: k_max = √(P_0/P_k).'),
    T('مبدّل الجهد على جهة الجهد المتوسط: الوضع −5 % يعني لفّات أقل هناك، فيرتفع الجهد المنخفض. يُغيَّر والمحوّل مفصول من الجهتين ومعزول ومؤرّض فقط.', 'The tap changer is on the MV side: −5 % means fewer turns there, so the LV voltage rises. It is changed only with the unit switched off on both sides, isolated and earthed.'),
    T('Dyn11: الجهد المنخفض يتقدّم 30° على المتوسط. المثلث يحمل تيار التتابع الصفري داخله فلا يصل إلى خطوط الجهد المتوسط.', 'Dyn11: the LV leads the MV by 30°. The delta keeps zero-sequence current inside, so it does not reach the MV lines.'),
    T('التشغيل المتوازي يحتاج النسبة نفسها والمجموعة نفسها و u_k متقاربًا؛ اختلاف النسبة يُنتج تيارًا دائرًا.', 'Parallel operation needs the same ratio, the same group and a similar u_k; a ratio difference drives a circulating current.'),
  ],
  fL: { ir: T('التيار المقنّن', 'Rated current'), ik: T('تيار القصر مع مصدر قوي جدًا', 'Fault current, infinite source'), reg: T('هبوط الجهد الكامل (IEC 60076-8)', 'Complete voltage regulation (IEC 60076-8)'), a: T('الجزء في اتجاه الجهد (التقريبي)', 'I_n-phase part (the approximation)'), b: T('الجزء العمودي', 'Quadrature part'), eta: T('الكفاءة', 'Efficiency'), km: T('حمل الكفاءة القصوى', 'Load of maximum efficiency'), ic: T('التيار الدائر بين محوّلين', 'Circulating current between two units') },
  E1: T('مثال محلول: 500 kVA، u_k = 5 %، P_k = 4.7 kW، حمل كامل، 0.90 متأخر', 'Worked example: 500 kVA, u_k = 5 %, P_k = 4.7 kW, full load, 0.90 lagging'),
  E2: T('مثال ثانٍ: 1500 kVA، u_k = 6 %، P_k = 14 kW، الحمل k = 0.75، معامل القدرة 0.80 متأخر - أكمل الخطوات', 'Second example: 1500 kVA, u_k = 6 %, P_k = 14 kW, k = 0.75, 0.80 lagging - complete the steps'),
  st: [T('الجزء المقاوم u_R', 'Resistive part u_R'), T('الجزء المفاعل u_X', 'Reactive part u_X'), T('الجزء A', 'Part A'), T('الجزء B', 'Part B'), T('الهبوط الكامل', 'Complete drop')],
  c18: T(`محوّل 500 kVA (u_k = 5 %) على التوازي مع محوّل 1000 kVA (u_k = 6 %)، والحمل الكلي 1200 kVA. احسب الحمل على محوّل الـ 500 kVA ${in_('kVA')}.`, 'A 500 kVA unit (u_k = 5 %) in parallel with a 1000 kVA unit (u_k = 6 %) carry 1200 kVA. Compute the load on the 500 kVA unit in kVA.'),
  w32: T('قسمت بنسبة القدرتين؛ المحوّل ذو u_k الأصغر يأخذ نصيبًا أكبر من قدرته.', 'You shared by rating; the unit with the smaller u_k takes a larger share of its rating.'),
  w33: T('المحوّلان لا يتقاسمان بالتساوي؛ كل منهما بقدر 1/z على أساس مشترك.', 'They do not share equally; each takes in proportion to 1/z on a common base.'),
  c18s: T('على أساس 1000 kVA: z500 = 10 %، z1000 = 6 %. نصيب الـ 500 = 1200 × 6/(10 + 6) = 450 kVA (90 % من قدرته)، والـ 1000 يأخذ 750 kVA (75 %). الحساب الدقيق بالأعداد المركّبة: 450.08 kVA.', 'On a 1000 kVA base: z500 = 10 %, z1000 = 6 %. Share of the 500 = 1200 × 6/(10 + 6) = 450 kVA (90 % of its rating); the 1000 takes 750 kVA (75 %). Exact with complex numbers: 450.08 kVA.'),
  // check
  q1: (kva: number, uk: number) => T(`محوّل ${kva} kVA على 400 V بجهد ممانعة u_k = ${uk} %، ومصدر قوي جدًا. احسب تيار القصر الثلاثي على أطراف الجهد المنخفض ${in_('kA')}.`, `A ${kva} kVA, 400 V transformer with u_k = ${uk} % and an infinitely strong source. Compute the three-phase LV terminal fault current in kA.`),
  q2: (kva: number, k: number, pf: number) => T(`محوّل SEC ${kva} kVA بحمل k = ${k.toFixed(1)} ومعامل قدرة ${pf.toFixed(2)} متأخر، و U2 عند المقنّن. احسب هبوط الجهد بالصيغة الكاملة ${in_('%')}.`, `A SEC ${kva} kVA unit at load k = ${k.toFixed(1)}, ${pf.toFixed(2)} lagging, U2 at rated. Compute the complete voltage regulation in %.`),
  q3: (kva: number, k: number) => T(`محوّل SEC ${kva} kVA (حدود المفاقيد القصوى) عند الحمل k = ${k.toFixed(2)}. احسب المفاقيد الكلية ${in_('kW')}.`, `A SEC ${kva} kVA unit (maximum losses) at load k = ${k.toFixed(2)}. Compute the total losses in kW.`),
  adv: {
    a2: T('الرتبة الثانية: A + B²/2. عند معامل قدرة 1 يكون خطأ A وحدها كبيرًا (0.900 % مقابل 1.074 % لمحوّل 1000 kVA)، لأن B كبير هناك.', 'Second order: A + B²/2. At unity power factor A alone is far off (0.900 % vs 1.074 % for 1000 kVA), because B is large there.'),
    ref: T('مرجعان لـ «هبوط الجهد»: U2 ثابت عند المقنّن (IEC 60076-8) أو U1 ثابت عند المقنّن (سريان القدرة، 4.161 %). كلاهما دقيق، لكن نقطتي التشغيل مختلفتان؛ اذكر دائمًا أيّهما.', 'Two references for "regulation": U2 held at rated (IEC 60076-8) or U1 held at rated (power flow, 4.161 %). Both exact, different operating points; always say which.'),
    tol: T('تفاوتات IEC 60076-1: +15 % لكل نوع من المفاقيد و +10 % للمجموع، و u_k بتفاوت 10 % من القيمة المعلنة. أما جدول SEC فحدود قصوى تُرفض الوحدة إذا تجاوزتها.', 'IEC 60076-1 tolerances: +15 % on each loss and +10 % on the total; u_k within 10 % of the declared value. The SEC table is a hard maximum: a unit above it is rejected.'),
    cap: T('تقييم المفاقيد عند الشراء (SEC 2010): T = P + 11000·C + 4000·W ريال، حيث C مفاقيد اللاحمل و W مفاقيد الحمل بالـ kW.', 'Loss capitalisation at purchase (SEC 2010): T = P + 11000·C + 4000·W SAR, with C the no-load and W the load loss in kW.'),
    acb: T('مع تتابع ACB يظهر Dyn11 كأن الجهد المنخفض يتأخر 30°. التتابع الموجب ينزاح +30° والسالب −30°.', 'With an ACB supply Dyn11 shows the LV lagging by 30°. Positive sequence shifts +30°, negative sequence −30°.'),
    par: T('لا يُنصح بالتوازي بين Dyn و Yzn (خصائص التتابع الصفري مختلفة). يذكر IEC 60076-8 تركيبات خاصة بين الساعات 1 و 11 بعكس التتابع على الجهتين؛ هذا شرح لا تعليمات ميدانية.', 'Dyn in parallel with Yzn is not recommended (different zero-sequence behaviour). IEC 60076-8 mentions special combinations of clocks 1 and 11 by reversing the sequence on both sides; this is explanation, not a field instruction.'),
    therm: T('التحميل الحراري والتقادم (IEC 60076-7، درجة النقطة الأسخن، جدول الطوارئ في مواصفة SEC) موضوع مختبر مستقل قادم، وليس هنا.', 'Thermal loading and ageing (IEC 60076-7, hot-spot temperature, the SEC emergency table) are a separate future lab, not this one.'),
  },
  grid: {
    g1: T('كل محطة توزيع في اللعبة واحد من هذه المحوّلات الثلاثة بقيم SEC في الشاشة 1. مثال: محطة 1000 kVA عند 80 % من حملها بمعامل 0.85: هبوط كامل 3.18 %، مفاقيد 6.86 kW، كفاءة 99.00 %.', 'Every distribution substation in the game is one of these three units with the SEC values of screen 1. Example: a 1000 kVA substation at 80 % load, PF 0.85: complete drop 3.18 %, losses 6.86 kW, efficiency 99.00 %.'),
    note: T('ملاحظة صادقة: اللعبة تمثّل المحوّل بنسبة ثابتة و u_k ومفاقيد؛ لا مبدّل جهد فيها ولا محوّلين على التوازي. هذه في المختبر فقط.', 'Honest note: the game models the transformer as a fixed ratio with u_k and losses; it has no tap changer and no parallel pair. Those are in this lab only.'),
    open: T('افتح في اللعبة', 'Open in the game'),
  },
} as const;

const L = 'abcd';
const mcq = (id: string, stem: Text, opts: readonly Text[], answer: number, wrong: Record<string, Text>, solution: Text): QuizItem =>
  ({ id, stem, enStem: stem.en, options: opts.map((text, i) => ({ id: L[i]!, text })), answer: L[answer]!, wrong, solution });

export const C1 = mcq('c1', S.c1, S.c1o, 1, S.c1w, S.c1s);
export const C4 = mcq('c4', S.c4, S.c4o, 1, S.c4w, S.c4s);
export const C6 = mcq('c6', S.c6, S.c6o, 1, S.c6w, S.c6s);
export const C7 = mcq('c7', S.c7, S.c7o, 1, S.c7w, S.c7s);
export const C10 = mcq('c10', S.c10, S.c10o, 1, S.c10w, S.c10s);
export const C12 = mcq('c12', S.c12, S.c12o, 1, S.c12w, S.c12s);
export const C13 = mcq('c13', S.c13, S.c13o, 1, S.c13w, S.c13s);
export const C14 = mcq('c14', S.c14, S.c14o, 1, S.c14w, S.c14s);
export const C15 = mcq('c15', S.c15, S.c15o, 1, S.c15w, S.c15s);
export const C17 = mcq('c17', S.c17, S.c17o, 1, S.c17w, S.c17s);
export const Q4 = mcq('q4', T('الجهد المتوسط عند المحطة أعلى من 13.8 kV بـ 2.5 %، والحمل خفيف. أيّ وضع يعيد الجهد المنخفض قرب 400 V؟', 'The MV voltage at the substation is 2.5 % above 13.8 kV and the load is light. Which position brings the LV back near 400 V?'),
  [T('الوضع 4 (−2.5 %)', 'Position 4 (−2.5 %)'), T('الوضع 2 (+2.5 %)', 'Position 2 (+2.5 %)'), T('الوضع 3؛ الجهد المنخفض سيكون صحيحًا', 'Position 3; the LV will be right anyway')], 1,
  { a: T('−2.5 % يرفع الجهد المنخفض أكثر؛ الجهد مرتفع أصلًا.', '−2.5 % raises the LV further; it is already high.'), c: T('على الوضع 3 يكون الجهد المنخفض 410 V بلا حمل، أعلى بـ 2.5 %.', 'On position 3 the LV is 410 V at no load, 2.5 % high.') },
  T('على الوضع 2 الملف مقنّن لـ 13.8 × 1.025 = 14.145 kV، فيعطي 400 V بلا حمل.', 'On position 2 the MV winding is rated 13.8 × 1.025 = 14.145 kV, giving 400 V at no load.'));
export const Q5 = mcq('q5', T('لماذا لا يرى مرحّل العطل الأرضي على الجهد المتوسط عطلًا أرضيًا على الجهد المنخفض خلف محوّل Dyn11؟', 'Why does an MV earth-fault relay not see an LV earth fault behind a Dyn11 unit?'),
  [T('لأن مصهر الجهد المنخفض يفصله أولًا دائمًا', 'Because the LV fuse always clears it first'), T('لأن المثلث يحمل تيار التتابع الصفري داخله، فلا 3I0 في خطوط الجهد المتوسط', 'Because the delta keeps the zero-sequence current inside, so there is no 3I0 in the MV lines'), T('لأن تعادل الجهد المنخفض غير مؤرّض', 'Because the LV neutral is not earthed')], 1,
  { a: T('التوقيت لا يفسّر ذلك: حتى أثناء العطل لا 3I0 على الجهد المتوسط.', 'Timing does not explain it: even during the fault there is no MV 3I0.'), c: T('تعادل Dyn11 مؤرّض (n)؛ لذلك يمرّ تيار العطل الأرضي على الجهد المنخفض.', 'The Dyn11 neutral is earthed (n); that is why LV earth-fault current flows.') },
  T('مجموع تيارات خطوط الجهد المتوسط صفر دائمًا في المثلث؛ يرى مرحّل الطور تيارًا في خطّين فقط.', 'The MV line currents of a delta always sum to zero; a phase relay sees current in two lines only.'));
export const Q6 = mcq('q6', T('أيّ مما يلي ليس شرطًا لازمًا لتشغيل محوّلين على التوازي؟', 'Which of these is not a necessary condition for running two transformers in parallel?'),
  [T('مجموعة التوصيل نفسها', 'The same vector group'), T('النسبة نفسها', 'The same ratio'), T('القدرة المقنّنة نفسها تمامًا', 'Exactly the same rated power')], 2,
  { a: T('اختلاف المجموعة يعطي فرق طور وتيارًا كأنه قصر.', 'A different group gives a phase difference and a current like a short circuit.'), b: T('اختلاف النسبة يعطي تيارًا دائرًا حتى بلا حمل.', 'A different ratio gives a circulating current even at no load.') },
  T('القدرتان قد تختلفان (يُنصح ألا تزيد نسبتهما على 1 إلى 2)؛ المهم u_k متقارب ليتقاسما الحمل بنسبة قدرتيهما (IEC 60076-8 البند 6).', 'The ratings may differ (a ratio of ratings not over 1 to 2 is advised); what matters is a similar u_k so they share in proportion to rating (IEC 60076-8 clause 6).'));

// ── the opening "but… so…" chain (D-092; docs/METHOD-but-so.md) ──────────────────────────────────────────────────
// No digit anywhere. Every step that states a «جرّب» key waits for that screen (`needs`); the parallel step also waits
// for «تحقّق» Q6, which its list of conditions answers, and the delta step for Q5 (`afterItems`; review r1). No tap direction, no C7 or C12 key words.
export const CHT = {
  name: T('السلسلة: لماذا يبدو محوّل التوزيع كما هو', 'The chain: why a distribution transformer looks the way it does'),
  intro: T('كل خطوة كسر واحد وإصلاح واحد. أغلب الكسور تتوقّعها أنت في شاشات المختبر الست أو في «تحقّق»: تنتظر السلسلة حتى تجيب هناك، ثم تكمل.', 'Each step is one break and one fix. You predict most breaks yourself on the lab\'s six screens or in «تحقّق»: the chain waits until you have answered there, then goes on.'),
  goal: T('أوصل القدرة من شبكة الجهد المتوسط إلى مشتركي الجهد المنخفض، بجهد في حدوده عند كل حمل، وبأقل فقد، دون أن يصير العطل على الجهد المنخفض خطرًا على الشبكة.', 'Bring power from the MV network to LV customers, with the voltage within its band at every load, with the least loss, and without an LV fault becoming a danger to the network.'),
  start: T('وصّل المشتركين بكابل الجهد المتوسط مباشرة.', 'Connect the customers straight to the MV cable.'),
  result: T('ملفّان على قلب واحد بنسبة لفّات تعطي الجهد المنخفض، وتيار مقنّن محسوب لكل جهة، وجهد ممانعة يحدّ القصر ويُحسب به الهبوط، ومفاقيد لها حدود، ومبدّل جهد يُضبط للموقع، ومجموعة توصيل: نجمة بتعادل مؤرّض على الجهد المنخفض ومثلث على الجهد المتوسط، وشروط إذا وُصل محوّلان معًا.', 'Two windings on one core with a turns ratio that gives the LV voltage, a rated current worked out for each side, an impedance voltage that limits the fault and sets the drop, losses with limits, a tap changer set for the site, a vector group with an earthed star on the LV side and a delta on the MV side, and conditions when two units are connected together.'),
  done: T('اكتملت السلسلة: الشاشات الست تحسب كل كسر بالأرقام.', 'The chain is complete: the six screens work out each break in numbers.'),
};
const och = (a: string, e: string) => T(a, e);
export const CHAIN_TX: ButSoStep[] = [
  {
    id: 'turns',
    check: { q: T('مشترك موصول مباشرة بكابل الجهد المتوسط. ما أول ما ينكسر؟', 'A customer connected straight to the MV cable. What breaks first?'),
      options: [och('لا شيء: القدرة هي نفسها، والفاتورة فقط تختلف', 'Nothing: the power is the same, only the bill differs'), och('يهبط جهد المغذّي كله إلى جهد بيت المشترك', 'The whole feeder\'s voltage falls to the house voltage'), och('أجهزته وأسلاك بيته لا تتحمّل جهد الكابل', 'His appliances and house wiring cannot withstand the cable\'s voltage')],
      answer: 2, why: T('أجهزة المشتركين وأسلاكهم مصمّمة لجهد منخفض؛ عزلها لا يتحمّل جهد الكابل.', 'Customers\' appliances and wiring are built for low voltage; their insulation cannot withstand the cable\'s voltage.'),
      notes: [T('القدرة ليست كل شيء: العزل يتحمّل جهدًا محدودًا، وجهد الكابل أعلى بكثير.', 'Power is not everything: insulation withstands a limited voltage, and the cable\'s is far higher.'), T('المشترك حمل صغير على المغذّي؛ لا يفرض جهده على الشبكة.', 'One customer is a small load on the feeder; he does not impose his voltage on the network.'), null] },
    but: T('أجهزة المشتركين وأسلاكهم مصمّمة لجهد منخفض، وجهد الكابل أعلى بكثير مما يتحمّله عزلها.', 'Customers\' appliances and wiring are built for low voltage, and the cable\'s voltage is far above what their insulation withstands.'),
    so: T('ملفّين على قلب حديدي واحد، عدد لفّاتهما بنسبة الجهدين، فيخرج الجهد المنخفض من الملف الثاني.', 'Two windings on one iron core, their turns in the ratio of the two voltages, so the low voltage comes out of the second winding.'),
    name: T('نسبة التحويل', 'Turns ratio'),
    sim: { n: 1, label: T('الشاشة 1', 'Screen 1') },
  },
  {
    id: 'rated', needs: 1,
    but: T('القدرة نفسها تمرّ في الجهتين، فعلى جهة الجهد المنخفض يمرّ تيار أعلى بكثير منه على جهة الجهد المتوسط: كابل أو مصهر يُختار بتيار جهة لا يصلح للجهة الأخرى.', 'The same power passes on both sides, so a far higher current flows on the LV side than on the MV side: a cable or fuse chosen for one side\'s current is wrong for the other.'),
    so: T('حسابًا للتيار على كل جهة من القدرة والجهد، بدل افتراض تيار واحد للمحوّل.', 'A calculation of the current on each side from the power and the voltage, instead of assuming one current for the transformer.'),
    name: T('التيار المقنّن', 'Rated current'),
    sim: { n: 1, label: T('الشاشة 1', 'Screen 1') },
  },
  {
    id: 'u_k', needs: 1,
    but: T('قصر على أطراف الجهد المنخفض والمصدر قوي جدًا: لا يحدّ التيار إلا المحوّل نفسه، فلو صغرت ممانعته جدًا لبلغ التيار حدًا لا تتحمّله المهمات ولا ملفات المحوّل.', 'A short circuit at the LV terminals with a very strong source: only the transformer itself limits the current, and if its impedance were very small the current would reach a level neither the switchgear nor the windings could withstand.'),
    so: T('ممانعةً في المحوّل تحدّدها المواصفة لكل قدرة، تُعطى نسبةً من الجهد المقنّن، فيبقى تيار القصر محدودًا.', 'An impedance in the transformer that the specification sets for each rating, given as a share of rated voltage, so the fault current stays limited.'),
    name: T('جهد الممانعة u_k', 'Impedance voltage u_k'),
    sim: { n: 1, label: T('الشاشة 1', 'Screen 1') },
  },
  {
    id: 'reg', needs: 2,
    but: T('تيار الحمل يمرّ في ممانعة المحوّل نفسها، فيتغيّر الجهد عند المشتركين مع الحمل ومع معامل قدرته.', 'The load current flows through the same transformer impedance, so the voltage at the customers changes with the load and with its power factor.'),
    so: T('حسابًا لهبوط الجهد من مقاومة المحوّل ومفاعلته وزاوية الحمل معًا.', 'A calculation of the voltage drop from the transformer\'s resistance, its reactance and the load angle together.'),
    name: T('هبوط الجهد', 'Voltage drop'),
    sim: { n: 2, label: T('الشاشة 2', 'Screen 2') },
  },
  {
    id: 'loss', needs: 3,
    but: T('المحوّل موصول ليلًا ونهارًا: قلبه يفقد قدرة ما دام الجهد موجودًا، وملفاته تفقد أكثر كلما زاد الحمل، طوال عمره.', 'The transformer is energised day and night: its core loses power whenever voltage is present, and its windings lose more as the load grows, for its whole life.'),
    so: T('حدًّا أقصى في المواصفة لكلٍّ من مفاقيد اللاحمل ومفاقيد الحمل، فيُصمَّم القلب والملفات لإبقاء كلٍّ منهما منخفضًا.', 'A maximum in the specification for each of the no-load and the load losses, so the core and the windings are designed to keep each low.'),
    name: T('مفاقيد اللاحمل والحمل', 'No-load and load losses'),
    sim: { n: 3, label: T('الشاشة 3', 'Screen 3') },
  },
  {
    id: 'tap', needs: 4,
    but: T('في آخر مغذٍّ طويل يصل الجهد المتوسط أقل من قيمته الاسمية، فيبدأ الجهد المنخفض بلا حمل عند أسفل حدوده، ويخرج منها حين يضيف الحمل هبوط المحوّل.', 'At the end of a long feeder the MV voltage arrives below its nominal value, so the LV voltage starts at the bottom of its band at no load, and leaves it once the load adds the transformer\'s drop.'),
    so: T('مبدّلًا على جهة الجهد المتوسط يغيّر عدد اللفّات بخطوات محدّدة على لوحة البيانات، يُضبط مرة للموقع والمحوّل مفصول.', 'A changer on the MV side that alters the number of turns in fixed steps listed on the nameplate, set once for the site with the unit switched off.'),
    name: T('مبدّل الجهد بلا حمل', 'Off-load tap changer'),
    sim: { n: 4, label: T('الشاشة 4', 'Screen 4') },
  },
  {
    id: 'neutral', needs: 5,
    but: T('عطل أرضي على جهة الجهد المنخفض يحتاج طريقًا يعود به التيار إلى المحوّل، وإلا لا تراه الحماية ولا تفصله.', 'An earth fault on the LV side needs a path for its current back to the transformer, or the protection neither sees nor clears it.'),
    so: T('ملفَّ نجمة على الجهد المنخفض بتعادل مُخرَج ومؤرّض يعود إليه التيار.', 'A star winding on the LV side with a brought-out, earthed neutral for the current to return to.'),
    name: T('نجمة بتعادل مؤرّض (yn)', 'Star with an earthed neutral (yn)'),
    sim: { n: 5, label: T('الشاشة 5', 'Screen 5') },
  },
  {
    // review r1 (I-2): the delta now arrives with its own break; that break is Q5's key, so the step also waits for Q5
    id: 'group', needs: 5, afterItems: ['tx.q5'],
    but: T('تيار العطل الأرضي في نجمة الجهد المنخفض يحتاج تيارًا يوازنه في ملف الجهد المتوسط؛ فإن كان ذلك الملف نجمة أيضًا، فإما لا يجد التيار الموازن طريقًا فيصغر تيار العطل، وإما يجده فيظهر العطل تيارًا أرضيًا على مغذّي الجهد المتوسط فقد تفصل حمايته المغذّي كله.', 'The earth-fault current in the LV star needs a balancing current in the MV winding; if that winding is a star too, either the balancing current finds no path and the fault current shrinks, or it finds one and the fault shows as earth current on the MV feeder, whose protection may trip the whole feeder.'),
    so: T('ملفَّ مثلث على الجهد المتوسط: يدور فيه التيار الموازن داخل حلقته، فيبقى تيار العطل على الجهد المنخفض كبيرًا تراه الحماية، ولا يخرج إلى خطوط الجهد المتوسط تيارًا أرضيًا.', 'A delta winding on the MV side: the balancing current circulates inside its loop, so the LV fault current stays high enough for the protection to see, and no earth current leaves on the MV lines.'),
    name: T('مجموعة التوصيل (Dyn)', 'Vector group (Dyn)'),
    sim: { n: 5, label: T('الشاشة 5', 'Screen 5') },
  },
  {
    id: 'par', needs: 6, afterItems: ['tx.q6'],
    but: T('محوّلان على قضيب جهد منخفض واحد: أي فرق بين جهديهما بلا حمل يدفع تيارًا من أحدهما إلى الآخر، وتحت الحمل يقسم فرقُ جهدي الممانعة الحملَ بينهما على غير نسبة قدرتيهما.', 'Two units on one LV busbar: any difference between their no-load voltages drives a current from one into the other, and under load a difference in their impedance voltages splits the load out of proportion to their ratings.'),
    so: T('شروطًا قبل توصيلهما معًا: النسبة نفسها، ومجموعة التوصيل نفسها، وجهد ممانعة متقارب.', 'Conditions before connecting them together: the same ratio, the same vector group, and a similar impedance voltage.'),
    name: T('التشغيل المتوازي', 'Parallel operation'),
    sim: { n: 6, label: T('الشاشة 6', 'Screen 6') },
  },
];
