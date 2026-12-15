import type { Text, QuizItem } from '../kit/teach';

/** Power lab text (docs/labs/power.md; terms docs/terms.md §B4). Western digits, Latin units; «بالـ» + no-break space + unit. */
const T = (ar: string, en: string): Text => ({ ar, en });
const NB = ' ';
const in_ = (u: string) => `بالـ${NB}${u}`;

export const S = {
  title: T('القدرة ومعامل القدرة', 'AC power and power factor'),
  scrL: T('الشاشة', 'Screen'),
  scr: [T('التيار المتردد والمتّجهات', 'AC and phasors'), T('القدرة P و Q و S', 'Power P, Q and S'), T('معامل القدرة والكابل', 'The power factor and the cable'), T('تحسين معامل القدرة', 'Power factor correction')],
  conv: T('اصطلاحات المختبر: قيم فعّالة (RMS)، مرجع جيب التمام، 60 Hz. في الحمل الحثّي Q موجبة ومعامل القدرة «متأخر»، وفي السعوي Q سالبة و«متقدم».', 'Lab conventions: RMS values, cosine reference, 60 Hz. An inductive load has positive Q and a «lagging» power factor; a capacitive load has negative Q, «leading».'),
  predict: T('توقّع أولًا: أجب عن الأسئلة التالية بما تعرفه، ثم تنفتح أدوات التجربة لتتحقق بنفسك.', 'Predict first: answer the questions below from what you know, then the controls open so you can check yourself.'),
  locked: T('أدوات التجربة والقراءات تظهر بعد أن تجيب عن كل سؤال أعلاه، صحيحًا كان الجواب أو خاطئًا.', 'The controls and readouts appear once you have answered every question above, right or wrong.'),
  // screen 1
  intro1: T('مقبس منزلي: جهد فعّال 230 V بتردد 60 Hz، وحمل على التوالي من مقاومة R وملف L ومكثّف C. الرسم يبيّن الجهد والتيار في نقطة واحدة مع مرور الزمن، لا على طول السلك.', 'A wall socket: 230 V RMS at 60 Hz, feeding a series load of a resistance R, a coil L and a capacitor C. The plot shows voltage and current at one point as time passes, not along the wire.'),
  c1: T('جهد المقبس 230 V (قيمة فعّالة). كم ذروة موجة الجهد؟', 'The socket voltage is 230 V (RMS). What is the peak of the voltage wave?'),
  c1o: [T('230 V', '230 V'), T('325 V', '325 V'), T('163 V', '163 V'), T('460 V', '460 V')],
  c1w: {
    a: T('230 V هي القيمة الفعّالة، والذروة أكبر منها.', '230 V is the RMS value; the peak is larger.'),
    c: T('قسمت على √2؛ الذروة = القيمة الفعّالة × √2.', 'You divided by √2; peak = RMS × √2.'),
    d: T('الذروة × √2 لا × 2.', 'The peak is RMS × √2, not × 2.'),
  },
  c1s: T('U_m = √2 × 230 = 325.3 V. والجهد المستمر 230 V يعطي في مقاومة التسخين نفسه.', 'U_m = √2 × 230 = 325.3 V. A 230 V DC voltage gives the same heating in a resistor.'),
  c2: T('ملف على التوالي: R = 10 Ω و L = 50 mH على 230 V بتردد 60 Hz. التيار…', 'A series coil: R = 10 Ω, L = 50 mH on 230 V, 60 Hz. The current…'),
  c2o: [T('يتأخر عن الجهد', 'lags the voltage'), T('يتقدّم على الجهد', 'leads the voltage'), T('في طور الجهد', 'is in phase with the voltage')],
  c2w: {
    b: T('الملف يقاوم تغيّر التيار فيتأخر التيار؛ المكثّف هو الذي يجعله يتقدّم.', 'A coil opposes changes of current, so the current lags; a capacitor makes it lead.'),
    c: T('هذا لمقاومة وحدها؛ L = 50 mH تضيف مفاعلة.', 'That is for a resistance alone; L = 50 mH adds reactance.'),
  },
  c2s: T('الملف يضيف مفاعلة موجبة، فزاوية Z بين 0° و 90°، والتيار = V/Z يتأخر عن الجهد بالزاوية نفسها.', 'The coil adds positive reactance, so the angle of Z lies between 0° and 90°, and the current I = V/Z lags the voltage by that angle.'),
  c3: T(`الحمل نفسه (R = 10 Ω و L = 50 mH، 230 V، 60 Hz). احسب التيار الفعّال ${in_('A')}.`, 'The same load (R = 10 Ω, L = 50 mH, 230 V, 60 Hz). Compute the RMS current in A.'),
  w02: T('جمعت R و X كعددين؛ هما متعامدان: |Z| = √(R² + X²).', 'You added R and X as numbers; they are at right angles: |Z| = √(R² + X²).'),
  w03r: T('أهملت الملف؛ X = ωL = 18.85 Ω.', 'You left out the coil; X = ωL = 18.85 Ω.'),
  w03x: T('أهملت المقاومة؛ |Z| يضم R و X.', 'You left out the resistance; |Z| includes R and X.'),
  w04: T('استعملت الذروة 325 V؛ القيمة الفعّالة 230 V.', 'You used the 325 V peak; the RMS value is 230 V.'),
  w05: T('حسبت على 50 Hz؛ الشبكة السعودية 60 Hz.', 'You used 50 Hz; the Saudi grid is 60 Hz.'),
  rL: T('المقاومة R', 'Resistance R'), lL: T('المحاثة L', 'Inductance L'), cL: T('المكثّف C على التوالي', 'Series capacitor C'),
  cNone: T('بلا مكثّف', 'none'),
  peak: T('الذروة', 'Peak'), rmsL: T('القيمة الفعّالة', 'RMS'), zL: T('الممانعة |Z|', 'Impedance |Z|'), phi: T('زاوية الممانعة φ', 'Impedance angle φ'), iL: T('التيار', 'Current'),
  kind: { lagging: T('متأخر', 'lagging'), leading: T('متقدم', 'leading'), unity: T('في الطور', 'in phase') },
  iKind: { lagging: T('التيار متأخر عن الجهد', 'current lags the voltage'), leading: T('التيار متقدم على الجهد', 'current leads the voltage'), unity: T('التيار في طور الجهد', 'current in phase with the voltage') },
  // plot labels sit in an LTR figure without isolation: pure Arabic, or the Latin unit first so it lands at the reading end
  xMs: T('(ms) الزمن في نقطة واحدة', 'Time at one point (ms)'), yV: T('الجهد والتيار', 'Voltage and current'),
  plotW: T('الجهد والتيار خلال دورة واحدة', 'Voltage and current over one cycle'),
  dc: T('جهد مستمر يعطي التسخين نفسه', 'DC 230 V (same heating)'),
  diag: T('مخطط المتّجهات', 'Phasor diagram'),
  // screen 2
  intro2: T('الجهد 230 V والتيار 10 A ثابتان؛ غيّر فقط الزاوية التي يتأخر بها التيار عن الجهد. الرسم يقسم القدرة اللحظية إلى جزأين.', 'Voltage 230 V and current 10 A are fixed; change only the angle by which the current lags the voltage. The plot splits the instantaneous power into two parts.'),
  c4: T('230 V و 10 A، والتيار متأخر 60°. كم يقرأ مقياس القدرة الفعّالة (wattmeter)؟', '230 V and 10 A, current lagging by 60°. What does a wattmeter read?'),
  c4o: [T('2300 W', '2300 W'), T('1150 W', '1150 W'), T('1992 W', '1992 W')],
  c4w: { a: T('V × I هي القدرة الظاهرية S؛ القدرة الفعّالة P = V·I·cosφ.', 'V × I is the apparent power S; the active power is P = V·I·cosφ.'), c: T('هذا V·I·sinφ، أي Q بالـ var، لا P.', 'That is V·I·sinφ, i.e. Q in var, not P.') },
  c4s: T('P = 230 × 10 × cos60° = 1150 W؛ و Q = 230 × 10 × sin60° = 1992 var.', 'P = 230 × 10 × cos60° = 1150 W; Q = 230 × 10 × sin60° = 1992 var.'),
  c5: T('حمل زاويته φ = 90° (Q فقط، بلا P). ماذا يحدث للطاقة خلال دورة كاملة؟', 'A load with φ = 90° (Q only, no P). What happens to the energy over a whole cycle?'),
  c5o: [T('يحوّلها الحمل حرارة، فهي مفقودة', 'The load turns it into heat; it is lost'), T('تدخل الحمل وتعود إلى المصدر؛ صافيها صفر', 'It flows into the load and back to the source; net zero'), T('تُخزَّن في الحمل وتتراكم', 'It is stored in the load and builds up')],
  c5w: { a: T('Q لا تُستهلك: القدرة اللحظية موجبة ربع دورة وسالبة الربع التالي.', 'Q is not consumed: the instantaneous power is positive for a quarter cycle and negative for the next.'), c: T('المجال يمتلئ ثم يفرغ كل نصف دورة؛ لا يتراكم شيء.', 'The field fills and empties every half cycle; nothing builds up.') },
  c5s: T('p = Q·sin2θ: متوسطها صفر. لكن التيار يسري طوال الوقت، فيسخّن الكابل (الشاشة 3).', 'p = Q·sin2θ averages zero. But the current flows all the time, so it heats the cable (screen 3).'),
  c6: T(`حمل يأخذ P = 8 kW و Q = 6 kvar. احسب القدرة الظاهرية |S| ${in_('kVA')}.`, 'A load takes P = 8 kW and Q = 6 kvar. Compute the apparent power |S| in kVA.'),
  w09a: T('جمعت P و Q كعددين؛ هما ضلعا مثلث قائم.', 'You added P and Q as numbers; they are the sides of a right triangle.'),
  w09b: T('P و Q لا تُطرحان؛ |S| = √(P² + Q²).', 'P and Q are not subtracted; |S| = √(P² + Q²).'),
  c6s: T('|S| = √(8² + 6²) = 10 kVA؛ ومعامل القدرة 8/10 = 0.8 متأخر.', '|S| = √(8² + 6²) = 10 kVA; power factor 8/10 = 0.8 lagging.'),
  phiL: T('زاوية تأخّر التيار φ (سالبة: متقدم)', 'Current lag angle φ (negative: leading)'),
  pL: T('القدرة الفعّالة P', 'Active power P'), qL: T('القدرة غير الفعّالة Q', 'Reactive power Q'), sL: T('القدرة الظاهرية |S|', 'Apparent power |S|'), pfL: T('معامل القدرة', 'Power factor'),
  xDeg: T('(°) الزاوية خلال الدورة', 'Angle in the cycle (°)'), yW: T('(W) القدرة اللحظية', 'Instantaneous power (W)'),
  plotP: T('القدرة اللحظية وجزآها', 'Instantaneous power and its two parts'),
  pTot: T('p = v·i', 'p = v·i'), pPart: T('جزء الطاقة', 'Energy part (average P)'), qPart: T('ذهاب وإياب', 'Back and forth (average zero)'),
  plotNote: T('جزء الطاقة متوسطه P، وجزء الذهاب والإياب متوسطه صفر وسعته Q.', 'The energy part averages P; the back-and-forth part averages zero and has amplitude Q.'),
  tri: T('مثلث القدرة', 'Power triangle'),
  // screen 3
  intro3: T('«شبكتك»: حمل ثلاثي الأطوار 150 kW على 400 V، يغذّيه كابل جهد منخفض 4×300 Al طوله 0.2 km. غيّر معامل القدرة وراقب التيار ومفاقيد الكابل.', '«Your grid»: a 150 kW three-phase load at 400 V, fed by a 0.2 km 4×300 Al LV cable. Change the power factor and watch the current and the cable losses.'),
  c7: T('الحمل يبقى 150 kW، ومعامل القدرة ينزل من 1.0 إلى 0.7 متأخر. تيار الكابل…', 'The load stays at 150 kW while the power factor falls from 1.0 to 0.7 lagging. The cable current…'),
  c7o: [T('لا يتغيّر، لأن القدرة الفعّالة لم تتغيّر', 'does not change, because the active power is the same'), T('يزيد 1.43 مرة', 'rises 1.43 times'), T('ينقص', 'falls')],
  c7w: { a: T('التيار يتبع |S| لا P: I = P/(√3·U·PF).', 'The current follows |S|, not P: I = P/(√3·U·PF).'), c: T('PF في المقام؛ إذا نقص زاد التيار.', 'PF is in the denominator; when it falls the current rises.') },
  c7s: T('I يتناسب مع 1/PF عند القدرة الفعّالة نفسها: 1/0.7 = 1.43، أي يزيد التيار 43 %.', 'At the same active power I is proportional to 1/PF: 1/0.7 = 1.43, so the current rises by 43 %.'),
  c8: T(`150 kW بمعامل قدرة 0.8 متأخر على 400 V ثلاثي الأطوار. احسب تيار الخط ${in_('A')}.`, '150 kW at 0.8 lagging on 400 V three-phase. Compute the line current in A.'),
  w10: T('أهملت معامل القدرة؛ هذا التيار عند PF = 1.', 'You left out the power factor; that is the current at PF = 1.'),
  w11: T('نسيت √3؛ في الثلاثي I = P/(√3·U·PF).', 'You forgot √3; for three-phase I = P/(√3·U·PF).'),
  w12: T('ضربت في معامل القدرة؛ اقسم عليه.', 'You multiplied by the power factor; divide by it.'),
  c8s: T('I = 150000/(√3 × 400 × 0.8) = 270.6 A.', 'I = 150000/(√3 × 400 × 0.8) = 270.6 A.'),
  c9: T('كم مرة تكون مفاقيد I²R في الكابل عند PF = 0.7 مقارنة بها عند PF = 1.0 (القدرة الفعّالة نفسها)؟', 'How many times larger are the cable I²R losses at PF = 0.7 than at PF = 1.0 (same active power)?'),
  w13: T('هذه نسبة التيار؛ المفاقيد تتبع مربع التيار.', 'That is the current ratio; losses follow the square of the current.'),
  c9s: T('2.04 = (1/0.7)²: المفاقيد 2.04 مرة لنقل الـ 150 kW نفسها.', '(1/0.7)² = 2.04: the losses are 2.04 times as large to carry the same 150 kW.'),
  pfS: T('معامل القدرة (متأخر)', 'Power factor (lagging)'),
  lossL: T('مفاقيد الكابل 3·I²·R', 'Cable loss 3·I²·R'), ratioL: T('مقارنة بـ PF = 1', 'Compared with PF = 1'),
  xPf: T('معامل القدرة', 'Power factor'), yPct: T('(%) النسبة إلى القيمة عند معامل قدرة واحد', '% of its value at PF = 1'),
  plotC: T('التيار والمفاقيد عند القدرة الفعّالة نفسها', 'Current and losses at the same active power'),
  curI: T('التيار', 'Current (1/PF)'), curL: T('المفاقيد', 'Losses (1/PF²)'),
  curNote: T('التيار يتبع 1/PF والمفاقيد تتبع 1/PF².', 'The current follows 1/PF and the losses 1/PF².'),
  // screen 4
  intro4: T('«شبكتك»: محوّل 1000 kVA بحمله الكامل، معامل قدرته 0.85 متأخر. أضف مجموعة مكثّفات على قضيب الجهد المنخفض وراقب ما تراه الشبكة.', '«Your grid»: a 1000 kVA transformer at full load, power factor 0.85 lagging. Add a capacitor bank on the LV busbar and watch what the network sees.'),
  c10: T('نضيف مجموعة مكثّفات بجانب الحمل. القدرة الفعّالة (kW) التي يأخذها الحمل…', 'We add a capacitor bank next to the load. The active power (kW) the load takes…'),
  c10o: [T('تنقص', 'falls'), T('لا تتغيّر', 'does not change'), T('تزيد', 'rises')],
  c10w: { a: T('المكثّف يعطي Q فقط؛ الحمل يحتاج الـ kW نفسها لعمله.', 'The capacitor supplies Q only; the load needs the same kW for its work.'), c: T('المكثّف المثالي لا يأخذ قدرة فعّالة.', 'An ideal capacitor takes no active power.') },
  c10s: T('P ثابتة؛ ينقص Q الذي تنقله الشبكة، فينقص |S| والتيار.', 'P stays the same; the Q the network carries falls, so |S| and the current fall.'),
  c11: T(`الحمل 850 kW بمعامل قدرة 0.85 متأخر. احسب سعة المكثّفات Q_c ${in_('kvar')} التي ترفعه إلى 0.95 متأخر.`, 'The load is 850 kW at 0.85 lagging. Compute the bank Q_c in kvar that raises it to 0.95 lagging.'),
  w15: T('هذه Q بعد التصحيح (P·tan φ_2)، لا سعة المكثّفات.', 'That is Q after correction (P·tan φ_2), not the bank size.'),
  w16: T('عوّضت Q كلها، فيصبح المعامل 1؛ هذا أكثر من المطلوب، وأي نقص في الحمل يقلبه متقدمًا.', 'You compensated all of Q, giving PF 1; more than needed, and any drop in load turns it leading.'),
  w17: T('ثبّتّ S بدل P؛ P هي الثابتة: Q_c = P(tan φ_1 − tan φ_2).', 'You held S fixed instead of P; P is what stays: Q_c = P(tan φ_1 − tan φ_2).'),
  w18: T('فرق معاملَي القدرة لا يعطي kvar؛ استعمل tan φ.', 'The difference of the power factors does not give kvar; use tan φ.'),
  c11s: T('Q_1 = 850 × 0.61974 = 526.78 kvar؛ Q_2 = 850 × 0.32868 = 279.38 kvar؛ Q_c = 247.40 kvar.', 'Q_1 = 850 × 0.61974 = 526.78 kvar; Q_2 = 850 × 0.32868 = 279.38 kvar; Q_c = 247.40 kvar.'),
  c12: T('نركّب 800 kvar على الحمل نفسه (850 kW، 0.85 متأخر). ما معامل القدرة؟', 'We fit 800 kvar on the same load (850 kW, 0.85 lagging). What is the power factor?'),
  c12o: [T('أفضل من 0.95 وأقرب إلى 1', 'better than 0.95, closer to 1'), T('قرابة 0.95 لكنه متقدم: غير مسموح', 'about 0.95 but leading: not allowed'), T('1.00 تمامًا', 'exactly 1.00')],
  c12w: { a: T('زيادة kvar ليست أفضل دائمًا: بعد Q_c = Q_1 تصبح Q سالبة ويعود التيار إلى الزيادة.', 'More kvar is not always better: beyond Q_c = Q_1, Q turns negative and the current rises again.'), c: T('المعامل 1 عند Q_c = Q_1 = 526.8 kvar فقط.', 'PF is 1 only at Q_c = Q_1 = 526.8 kvar.') },
  c12s: T('Q = 526.78 − 800 = −273.22 kvar؛ |S| = 892.8 kVA؛ PF = 0.952 متقدم.', 'Q = 526.78 − 800 = −273.22 kvar; |S| = 892.8 kVA; PF = 0.952 leading.'),
  qcL: T('مجموعة المكثّفات Qc', 'Capacitor bank Qc'),
  loadL: T('تحميل المحوّل', 'Transformer loading'), iLine: T('تيار الخط', 'Line current'),
  xKvar: T('(kvar) مجموعة المكثّفات', 'Capacitor bank Qc (kvar)'), yKva: T('kVA, kW', 'kVA, kW'),
  plotS: T('ما تنقله الشبكة مقابل حجم المكثّفات', 'What the network carries against the bank size'),
  sNet: T('القدرة الظاهرية من الشبكة', '|S| from the network'), pFlat: T('القدرة الفعّالة للحمل', 'Load P'),
  m95: T('متأخر 0.95', '0.95 lag'), m1: T('PF 1', 'PF 1'), m95l: T('متقدم 0.95', '0.95 lead'),
  rule: T('القاعدة', 'The rule'),
  ruleTxt: T('0.95 متأخر متطلب شائع لدى شركات الكهرباء. وفي السعودية يطلب كود التوزيع (يونيو 2026، البند PC.5.2.5) من مشتركي الجهد المتوسط، ومن مشتركي الجهد المنخفض حين يطلب مشغّل الشبكة، معامل قدرة لا يقل عن 0.95 متأخر بمتوسطات 15 دقيقة، ولا يُسمح بمعامل متقدم إلا باتفاق أو بتعليمات من مشغّل الشبكة.', '0.95 lagging is a common utility requirement. In Saudi Arabia the Distribution Code (June 2026, clause PC.5.2.5) requires MV customers, and LV customers where the network operator requires it, to keep a power factor of not less than 0.95 lagging as 15-minute averages, and no leading power factor unless agreed or instructed by the operator.'),
  ruleLab: T('هنا نستعمل 0.95 هدفًا للتمرين على جهة الجهد المنخفض؛ ليس حكمًا على مطابقة أي منشأة.', 'Here 0.95 is the exercise target on the LV side; it is not a statement about any installation.'),
  // understand
  u: [
    T('الجهد المتردد يتغيّر مع الزمن في النقطة نفسها. قيمته الفعّالة (RMS) هي الجهد المستمر الذي يعطي التسخين نفسه، وهي الذروة ÷ √2 للموجة الجيبية. «230 V» قيمة فعّالة.', 'An AC voltage changes with time at the same point. Its RMS value is the DC voltage that gives the same heating; for a sine wave it is the peak ÷ √2. «230 V» is an RMS value.'),
    T('الممانعة Z = R + jX. في الملف يتأخر التيار عن الجهد، وفي المكثّف يتقدّم عليه. المقاومة والمفاعلة تُجمعان كمتّجهين متعامدين لا كعددين.', 'Impedance Z = R + jX. In a coil the current lags the voltage; in a capacitor it leads. Resistance and reactance add as perpendicular phasors, not as numbers.'),
    T('القدرة اللحظية جزءان: جزء متوسطه P يصل إلى الحمل ويُستهلك، وجزء متوسطه صفر يذهب ويعود كل نصف دورة، سعته Q. القدرة المركّبة S = P + jQ، ومعامل القدرة P/|S|.', 'Instantaneous power has two parts: one with average P that reaches the load and is used, and one with average zero that flows back and forth every half cycle, with amplitude Q. Complex power S = P + jQ; power factor P/|S|.'),
    T('Q لا تُستهلك، لكنها تحتاج تيارًا. عند القدرة الفعّالة نفسها يزيد التيار بنسبة 1/PF، والمفاقيد I²R بنسبة 1/PF²، وتشغل سعة المحوّل والكابل.', 'Q is not consumed, but it needs current. At the same active power the current grows as 1/PF and the I²R losses as 1/PF², and Q takes up transformer and cable capacity.'),
    T('المكثّف يعطي Q قرب الحمل فيقل ما تنقله الشبكة، ولا تتغيّر P. الحجم Q_c = P(tan φ_1 − tan φ_2). الزيادة تقلب معامل القدرة متقدمًا، وهذا غير مسموح إلا باتفاق.', 'A capacitor supplies Q near the load, so the network carries less, and P does not change. The size is Q_c = P(tan φ_1 − tan φ_2). Too much turns the power factor leading, which is not allowed unless agreed.'),
  ],
  E1: T('مثال محلول: محوّل 1500 kVA بحمله الكامل، 0.80 → 0.95 متأخر', 'Worked example: 1500 kVA transformer at full load, 0.80 → 0.95 lagging'),
  E2: T('مثال ثانٍ: محوّل 500 kVA بحمله الكامل، 0.75 → 0.95 متأخر - أكمل الخطوات', 'Second example: 500 kVA transformer at full load, 0.75 → 0.95 lagging - complete the steps'),
  EA: T('مثال محلول: ملف على مقبس 230 V', 'Worked example: a coil on a 230 V socket'),
  stA: [T('مفاعلة الملف', 'Reactance of the coil'), T('مقدار الممانعة', 'Magnitude of the impedance'), T('التيار الفعّال', 'RMS current'), T('الزاوية بين الجهد والتيار', 'Angle between voltage and current')],
  EB: T('مثال محلول: القدرة من قراءات العدّاد', 'Worked example: the power from meter readings'),
  stB: [T('القدرة الفعّالة', 'Active power'), T('القدرة غير الفعّالة', 'Reactive power'), T('القدرة الظاهرية', 'Apparent power'), T('معامل القدرة', 'Power factor')],
  EC: T('مثال محلول: تيار الخط ومفاقيد الكابل', 'Worked example: line current and cable losses'),
  stC: [T('تيار الخط', 'Line current'), T('مقاومة موصل الطور', 'Resistance of a phase conductor'), T('مفاقيد الكابل', 'Cable losses')],
  st: [T('القدرة الفعّالة', 'Active power'), T('tan φ_1 قبل التصحيح', 'tan φ_1 before correction'), T('Q_1 قبل التصحيح', 'Q_1 before correction'), T('tan φ_2 للهدف 0.95', 'tan φ_2 for the 0.95 target'), T('Q_2 بعد التصحيح', 'Q_2 after correction'), T('سعة المكثّفات', 'Bank size'), T('|S_2| الجديدة (سعة محرّرة)', 'New |S_2| (capacity released)')],
  c13: T(`مجموعة مكثّفات لوحتها «300 kvar عند 440 V» رُكّبت على قضيب 400 V. احسب Q التي تعطيها فعلًا ${in_('kvar')}.`, 'A capacitor bank rated «300 kvar at 440 V» is fitted on a 400 V busbar. Compute the Q it actually delivers in kvar.'),
  w20: T('قيمة اللوحة عند جهدها المقنّن؛ Q تتناسب مع مربع الجهد.', 'The nameplate value holds at its rated voltage; Q goes with the square of the voltage.'),
  w20l: T('Q تتناسب مع مربع الجهد، لا مع الجهد نفسه.', 'Q goes with the square of the voltage, not the voltage itself.'),
  c13s: T('Q = 300 × (400/440)² = 247.9 kvar: نقص 17 %. اختر المجموعة بجهدها المقنّن.', 'Q = 300 × (400/440)² = 247.9 kvar: 17 % short. Size the bank at its rated voltage.'),
  // check
  q1: (p: number, pf: number) => T(`حمل ${p} kW بمعامل قدرة ${pf.toFixed(2)} متأخر. احسب سعة المكثّفات Q_c ${in_('kvar')} التي ترفعه إلى 0.95 متأخر.`, `A ${p} kW load at ${pf.toFixed(2)} lagging. Compute the bank Q_c in kvar that raises it to 0.95 lagging.`),
  q3: (r: number, l: number) => T(`ملف على التوالي R = ${r} Ω و L = ${l} mH على 230 V بتردد 60 Hz. احسب التيار الفعّال ${in_('A')}.`, `A series coil R = ${r} Ω, L = ${l} mH on 230 V, 60 Hz. Compute the RMS current in A.`),
  newQ: T('سؤال جديد', 'New question'),
  adv: {
    thd: T('معامل القدرة الحقيقي مع التوافقيات: PF = DPF/√(1 + THD²). مع DPF = 0.95 و THDi = 40 % يكون 0.882، والمكثّف وحده لا يتجاوز 0.928. المكثّفات تصحّح جزء الإزاحة فقط؛ التشوّه يحتاج مرشّحات.', 'True power factor with harmonics: PF = DPF/√(1 + THD²). With DPF = 0.95 and THDi = 40 % it is 0.882, and a capacitor alone cannot exceed 0.928. Capacitors correct the displacement part only; distortion needs filters.'),
    res: T('الرنين: مجموعة Q_c مع مستوى قصر الشبكة Ssc ترنّ قرب التوافقية h = √(Ssc/Q_c). خلف محوّل 1000 kVA بجهد ممانعة 6 % (Ssc ≈ 16.7 MVA) تعطي 250 kvar قرابة h = 8.2 (490 Hz). المجموعات المضبوطة ضد الرنين: 7 % → 3.78 (227 Hz على 60 Hz)؛ لا تنقل أرقام 50 Hz.', 'Resonance: a bank Q_c with the network short-circuit power Ssc resonates near the harmonic h = √(Ssc/Q_c). Behind a 1000 kVA, 6 % transformer (Ssc ≈ 16.7 MVA), 250 kvar gives h ≈ 8.2 (490 Hz). Detuned banks: 7 % → 3.78 (227 Hz at 60 Hz); do not copy 50 Hz figures.'),
    yd: T('توصيل المجموعة: نجمة C = Q/(ωU²)، ومثلث C = Q/(3ωU²). مثلًا لـ 300 kvar على 400 V و 60 Hz: مثلث 1658 µF لكل مكثّف، ونجمة 4974 µF (3 مرات).', 'Bank connection: star C = Q/(ωU²), delta C = Q/(3ωU²). For example, 300 kvar at 400 V, 60 Hz: delta 1658 µF per capacitor, star 4974 µF (3 times).'),
    safe: T('السلامة: المكثّف المفصول يبقى مشحونًا. يطلب IEC 60831-1 أن ينزل جهده تحت 75 V خلال 3 دقائق؛ انتظر، ثم تحقق من انعدام الجهد وأرّض قبل أي لمس. هذا المختبر للحساب فقط، لا للعمل على المعدّات.', 'Safety: a disconnected capacitor stays charged. IEC 60831-1 requires its voltage to fall below 75 V within 3 minutes; wait, then prove dead and earth before any touch. This lab is for calculation only, not for work on equipment.'),
    later: T('تظهر ملاحظات أخرى هنا بعد أن تجيب عن أسئلة الشاشات في «جرّب».', 'More notes appear here once you have answered the screens\' questions in «Try».'),
    hist: T('تاريخ القاعدة السعودية: معيار تخطيط التوزيع 2004 طلب 0.85 متأخر على الأقل ولا معامل متقدم؛ وكود الشبكة 2021 رفع المطلوب من جهات التوزيع فوق 1 MVA على خطوات 0.85 ثم 0.90 ثم 0.95؛ وكود التوزيع 2026 يطلب 0.95.', 'History of the Saudi rule: the 2004 Distribution Planning Standard asked for 0.85 lagging or higher and no leading; the 2021 Grid Code raised it for distribution entities above 1 MVA in steps 0.85, 0.90, 0.95; the 2026 Distribution Code asks for 0.95.'),
  },
  grid: {
    g1: T('اللعبة تعطي كل محطة توزيع معامل قدرة 0.85 متأخر (أساس تخطيط من معيار 2004، ليس قاعدة المشترك 2026). مثال: محطة 1000 kVA عند 80 % من سعتها تأخذ 800 kVA = 680 kW، أي 33.5 A على 13.8 kV؛ ولو كان المعامل 1 لأخذت الـ 680 kW نفسها 28.4 A فقط.', 'The game gives every distribution substation a power factor of 0.85 lagging (a 2004 planning basis, not the 2026 customer rule). Example: a 1000 kVA substation at 80 % of its rating takes 800 kVA = 680 kW, i.e. 33.5 A at 13.8 kV; at PF 1 the same 680 kW would take only 28.4 A.'),
    g2: T('عند التغذية العكسية عبر نقطة الفتح يحمل المغذّي الآخر الحملين معًا، وهذا التيار الزائد جزء مما يحمّله فوق طاقته.', 'When you backfeed through the open point, the other feeder carries both halves, and this extra current is part of what overloads it.'),
    note: T('ملاحظة صادقة: اللعبة بلا مكثّفات، ولا تعرض P و Q لكل كابل، ومعامل القدرة فيها ثابت؛ التصحيح في هذا المختبر فقط.', 'Honest note: the game has no capacitor banks, shows no P and Q per cable, and keeps the power factor fixed; correction is in this lab only.'),
    later: T('مثال الشبكة بالأرقام يظهر هنا بعد أن تجيب عن أسئلة الشاشة 3 في «جرّب».', 'The network example with numbers appears here once you have answered the questions of screen 3 in «Try».'),
    open: T('افتح في اللعبة', 'Open in the game'),
  },
} as const;

const L = 'abcd';
const mcq = (id: string, stem: Text, opts: readonly Text[], answer: number, wrong: Record<string, Text>, solution: Text): QuizItem =>
  ({ id, stem, enStem: stem.en, options: opts.map((text, i) => ({ id: L[i]!, text })), answer: L[answer]!, wrong, solution });

export const C1 = mcq('c1', S.c1, S.c1o, 1, S.c1w, S.c1s);
export const C2 = mcq('c2', S.c2, S.c2o, 0, S.c2w, S.c2s);
export const C4 = mcq('c4', S.c4, S.c4o, 1, S.c4w, S.c4s);
export const C5 = mcq('c5', S.c5, S.c5o, 1, { a: S.c5w.a, c: S.c5w.c }, S.c5s);
export const C7 = mcq('c7', S.c7, S.c7o, 1, { a: S.c7w.a, c: S.c7w.c }, S.c7s);
export const C10 = mcq('c10', S.c10, S.c10o, 1, { a: S.c10w.a, c: S.c10w.c }, S.c10s);
export const C12 = mcq('c12', S.c12, S.c12o, 1, { a: S.c12w.a, c: S.c12w.c }, S.c12s);
export const Q2 = mcq('q2', T('حمل ثابت القدرة الفعّالة تحسّن معامل قدرته من 0.75 إلى 0.95 متأخر. ماذا يحدث لمفاقيد I²R في الكابل الذي يغذّيه؟', 'A load with constant active power improves its power factor from 0.75 to 0.95 lagging. What happens to the I²R losses in the cable that feeds it?'),
  [T('لا تتغيّر', 'They do not change'), T('تنخفض إلى 62 % تقريبًا', 'They fall to about 62 %'), T('تنخفض إلى 79 % تقريبًا', 'They fall to about 79 %')], 1,
  { a: T('القدرة الفعّالة ثابتة، لكن التيار ينقص مع تحسّن المعامل.', 'The active power is constant, but the current falls as the power factor improves.'), c: T('79 % نسبة التيار؛ المفاقيد تتبع مربعه.', '79 % is the current ratio; losses follow its square.') },
  T('I ∝ 1/PF، فالمفاقيد ∝ 1/PF²: (0.75/0.95)² = 0.623.', 'I ∝ 1/PF, so losses ∝ 1/PF²: (0.75/0.95)² = 0.623.'));
export const Q4 = mcq('q4', T('عدّاد يقرأ 120 kVA و 96 kW لحمل حثّي. كم Q؟', 'A meter reads 120 kVA and 96 kW for an inductive load. What is Q?'),
  [T('24 kvar', '24 kvar'), T('72 kvar', '72 kvar'), T('216 kvar', '216 kvar')], 1,
  { a: T('S − P ليست Q؛ الأضلاع في مثلث قائم.', 'S − P is not Q; they are sides of a right triangle.'), c: T('S + P ليست Q.', 'S + P is not Q.') },
  T('Q = √(120² − 96²) = 72 kvar؛ PF = 96/120 = 0.8 متأخر.', 'Q = √(120² − 96²) = 72 kvar; PF = 96/120 = 0.8 lagging.'));
