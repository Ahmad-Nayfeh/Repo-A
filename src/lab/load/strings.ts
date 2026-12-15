import type { Text, QuizItem } from '../kit/teach';

/**
 * Load lab text (docs/labs/load.md; terms docs/terms.md §B7). Western digits, Latin units; «بالـ» + no-break space + unit.
 * No string shown before an item's first attempt states that item's key or a later item's key (docs/labs/load.md §3).
 */
const T = (ar: string, en: string): Text => ({ ar, en });
const NB = ' ';
const in_ = (u: string) => `بالـ${NB}${u}`;

export const S = {
  title: T('التحميل في الحرّ والسيارات الكهربائية', 'Loading in summer heat, and EV charging'),
  scrL: T('الشاشة', 'Screen'),
  scr: [T('الحرارة والحمل', 'Heat and load'), T('تقادم العزل', 'Insulation ageing'), T('يوم صيفي', 'A summer day'), T('الشحن المنزلي', 'Home charging')],
  predict: T('توقّع أولًا: أجب عن الأسئلة التالية بما تعرفه، ثم تنفتح أدوات التجربة لتتحقق بنفسك.', 'Predict first: answer the questions below from what you know, then the controls open so you can check yourself.'),
  need123: T('أدوات هذه الشاشة وقراءاتها تظهر بعد أن تجيب أيضًا عن أسئلة الشاشات 1-3، لأنها تكشف أجوبتها.', 'This screen\'s controls and readouts appear once you have also answered the questions of screens 1-3, because they give their answers away.'),
  later: T('يظهر هذا الجزء بعد أن تجيب عن أسئلة الشاشة {n} في «جرّب».', 'This part appears once you have answered the questions of screen {n} in «Try».'),
  locked: T('أدوات التجربة والقراءات تظهر بعد أن تجيب عن كل سؤال أعلاه، صحيحًا كان الجواب أو خاطئًا.', 'The controls and readouts appear once you have answered every question above, right or wrong.'),
  newQ: T('سؤال جديد', 'New question'),
  honest: T('نموذج تعليمي: معادلات IEC 60076-7 بمعاملات محددة، لا قياس لمحوّل حقيقي. الحدّ الذي يُعمل به هو دليل التحميل لدى الجهة المشغّلة وبيانات المحوّل نفسه.', 'A teaching model: the IEC 60076-7 equations at given parameters, not a measurement of any real transformer. The limit that applies is the operating utility\'s own loading guide and the unit\'s own data.'),
  toTx: T('مفاقيد هذا المحوّل وقيمه في مختبر محوّل التوزيع', 'This unit\'s losses and values in the transformer lab'),
  // screen 1
  intro1: T('«شبكتك»: محوّل المحطة 500 kVA في اللعبة، مغمور بالزيت ومبرّد طبيعيًا (ONAN)، بقيم مواصفة SEC. الحمل يسخّن الملفات، والزيت ينقل الحرارة إلى الهواء.', '«Your grid»: the game\'s 500 kVA substation transformer, oil-immersed and naturally cooled (ONAN), with the SEC specification values. Load heats the windings; the oil carries the heat to the air.'),
  c1: T('المحوّل نفسه بالحمل نفسه، لكن الهواء أسخن بـ 10 °C. بعد أن تستقر الحرارة، النقطة الأسخن في الملف…', 'The same transformer at the same load, but the air is 10 °C hotter. Once the temperatures settle, the winding hot-spot…'),
  c1o: [T('ترتفع نحو 10 °C، بقدر ما ارتفع الهواء', 'rises by about 10 °C, as much as the air'), T('ترتفع نحو 20 °C أو أكثر، لأن الحرارة تتراكم', 'rises by about 20 °C or more, because heat builds on heat'), T('لا تتغيّر؛ يحدّدها الحمل وحده', 'does not change; the load alone sets it')],
  c1w: {
    b: T('في نموذج IEC يُضاف الهواء كما هو: الارتفاع فوقه يحدّده الحمل، ولا يتضاعف بارتفاع الهواء.', 'In the IEC model the air temperature is added as it is: the rise above it is set by the load and does not grow with the air.'),
    c: T('الحمل يحدّد الارتفاع فوق الهواء، لكن الهواء نقطة البداية؛ كل درجة فيه تظهر في النقطة الأسخن.', 'The load sets the rise above the air, but the air is the starting point; every degree of it shows in the hot-spot.'),
  },
  c1s: T('الهواء نقطة البداية، والحمل يحدّد الارتفاع فوقه؛ كل درجة في الهواء تظهر في النقطة الأسخن.', 'The air is the starting point, and the load sets the rise above it; every degree of air shows in the hot-spot.'),
  c2: T(`حالة مستقرة بالحمل المقنّن (K = 1). أساس SEC: ارتفاع الزيت العلوي 45 K، والنقطة الأسخن فوق الزيت بـ 18 K. الهواء 43.4 °C. احسب درجة النقطة الأسخن بالدرجات المئوية.`, 'Steady state at rated load (K = 1). SEC basis: top-oil rise 45 K, hot-spot 18 K above the top oil. Air 43.4 °C. Compute the hot-spot temperature in °C.'),
  w2rated: T('98 °C هي النقطة الأسخن عند هواء 35 °C (حرارة تصميم SEC)، لا عند أي هواء.', '98 °C is the hot-spot at 35 °C air (the SEC design temperature), not at any air temperature.'),
  w2grad: T('أضفت ارتفاع الزيت فقط؛ النقطة الأسخن في الملف أعلى من الزيت العلوي بـ 18 K.', 'You added the oil rise only; the winding hot-spot is 18 K above the top oil.'),
  w2add: T('98 °C تشمل هواء 35 °C؛ أضف الارتفاعين إلى الهواء، لا الهواء إلى 98.', '98 °C already contains the 35 °C air; add the two rises to the air, not the air to 98.'),
  w2iec: T('استعملت مرجع IEC (هواء 20 °C)؛ أساس SEC هنا 35 °C، والارتفاعان معطيان.', 'You used the IEC reference (20 °C air); the SEC basis here is 35 °C, and the two rises are given.'),
  c2s: T('θh = 43.4 + 45 + 18 = 106.4 °C.', 'θh = 43.4 + 45 + 18 = 106.4 °C.'),
  kL: T('الحمل K (نسبة إلى المقنّن)', 'Load K (per unit of rating)'), aL: T('حرارة الهواء', 'Air temperature'),
  kioskL: T('داخل كشك (IEC 60076-7 الجدول 6)', 'Inside a kiosk (IEC 60076-7 Table 6)'), yes: T('نعم', 'Yes'), no: T('لا', 'No'),
  toL: T('الزيت العلوي', 'Top oil'), hsL: T('النقطة الأسخن', 'Hot-spot'), vL: T('معدّل التقادم النسبي V', 'Relative ageing rate V'),
  xK: T('الحمل K', 'Load K'), yT: T('(°C) النقطة الأسخن', 'Hot-spot (°C)'), plotHs: T('النقطة الأسخن مقابل الحمل عند ثلاث درجات للهواء', 'Hot-spot against load at three air temperatures'),
  air: T('هواء', 'air'), m98: T('98 °C', '98 °C'), m120: T('120 °C', '120 °C'),
  kioskNote: T('في الكشك يزيد ارتفاع الزيت العلوي بنصف قيمة الجدول 6: 15/2 = 7.5 K لمحوّل 500 kVA (IEC 60076-7 المعادلة 11). لا يلزم إن كان اختبار الارتفاع قد أُجري داخل الكشك.', 'In a kiosk the top-oil rise grows by half the Table 6 value: 15/2 = 7.5 K for 500 kVA (IEC 60076-7 eq. 11). Not needed if the temperature-rise test was made inside the kiosk.'),
  limNote: T('حدود IEC 60076-7 لمحوّلات التوزيع: 120 °C للنقطة الأسخن في التحميل الدوري العادي، وفوق 140 °C قد تتكوّن فقاعات غاز.', 'IEC 60076-7 limits for distribution units: 120 °C hot-spot for normal cyclic loading; above 140 °C gas bubbles may form.'),
  // screen 2
  intro2: T('عزل الملفات ورق سليلوز مشبع بالزيت. يتقادم بسرعة تعتمد على درجة النقطة الأسخن، ونهاية عمره نهاية المحوّل. IEC 60076-7 يقيس السرعة بمعدّل نسبي V، و V = 1 عند 98 °C لورق الكرافت غير المحسّن حراريًا، وهو الورق الذي يفترضه هذا المختبر.', 'The winding insulation is cellulose paper soaked in oil. It ages at a rate set by the hot-spot temperature, and its end of life is the transformer\'s. IEC 60076-7 measures the rate by a relative rate V, with V = 1 at 98 °C for non-thermally-upgraded (Kraft) paper, the paper this lab assumes.'),
  c3: T('النقطة الأسخن 104 °C بدل 98 °C، أي أسخن بـ 6 K. ورق الكرافت يتقادم الآن…', 'The hot-spot is 104 °C instead of 98 °C, 6 K hotter. Kraft paper now ages…'),
  c3o: [T('أسرع بنحو 6 % فقط', 'only about 6 % faster'), T('أسرع بمرتين', 'twice as fast'), T('أسرع بست مرات', 'six times as fast')],
  c3w: {
    a: T('التقادم تفاعل كيميائي يتسارع بسرعة مع الحرارة؛ ليس تناسبًا خطيًا مع الدرجات.', 'Ageing is a chemical reaction that speeds up steeply with temperature; it is not linear in degrees.'),
    c: T('ليس ضعفًا لكل درجة؛ السرعة تكبر أُسّيًا مع الحرارة، لا بعدد الدرجات.', 'Not one step per degree; the rate grows exponentially with temperature, not with the count of degrees.'),
  },
  c3s: T('لورق الكرافت في IEC 60076-7: V = 1 عند 98 °C، و 104 °C تعني V = 2. السرعة تكبر أُسّيًا مع الحرارة.', 'For Kraft paper in IEC 60076-7, V = 1 at 98 °C, and 104 °C means V = 2. The rate grows exponentially with temperature.'),
  c4: T('النقطة الأسخن 107 °C، ورق كرافت. احسب معدّل التقادم النسبي V.', 'Hot-spot 107 °C, Kraft paper. Compute the relative ageing rate V.'),
  w4lin: T('جمعت بدل أن تضاعف: 1.5 مضاعفة تعني 2 مرفوعة للقوة 1.5، لا 1 + 1.5.', 'You added instead of doubling: 1.5 doublings means 2 to the power 1.5, not 1 + 1.5.'),
  w4ratio: T('هذا عدد المضاعفات (9/6)، لا معدّل التقادم.', 'That is the number of doublings (9/6), not the ageing rate.'),
  w4up: T('هذه صيغة الورق المحسّن حراريًا (V = 1 عند 110 °C)؛ السؤال عن ورق الكرافت.', 'That is the thermally upgraded paper formula (V = 1 at 110 °C); the question is about Kraft paper.'),
  w4ten: T('استعملت قاعدة «الضعف كل 10 درجات»؛ IEC لورق الكرافت يضاعف كل 6 K.', 'You used the "double every 10 degrees" rule; IEC for Kraft paper doubles every 6 K.'),
  c4s: T('V يتضاعف كل 6 K فوق 98 °C، وينتصف كل 6 K تحته. عدد المضاعفات n = (107 − 98)/6 = 1.5؛ فـ V = 2.83 (أي 2 مرفوعة للقوة 1.5).', 'V doubles every 6 K above 98 °C and halves every 6 K below it. (107 − 98)/6 = 1.5 doublings; V = 2^1.5 = 2.83.'),
  c5: T(`يوم كانت فيه النقطة الأسخن 110 °C لمدة ساعتين، و 92 °C في الساعات الـ 22 الأخرى. احسب فقد العمر في ذلك اليوم ${in_('h')} (ساعات من العمر الطبيعي عند 98 °C).`, 'A day with the hot-spot at 110 °C for 2 hours and at 92 °C for the other 22 hours. Compute that day\'s loss of life in h (hours of normal life at 98 °C).'),
  w5avg: T('أخذت متوسط الحرارة أولًا؛ التقادم أُسّي، فاجمع V × الزمن لكل فترة.', 'You averaged the temperature first; ageing is exponential, so add V × time for each period.'),
  w5day: T('هذا زمن الساعة؛ فقد العمر يزن كل ساعة بمعدّل تقادمها V.', 'That is clock time; loss of life weights each hour by its ageing rate V.'),
  w5peak: T('نسيت الساعات الـ 22 الأبرد؛ هي أيضًا تستهلك من العمر (V = 0.5).', 'You left out the 22 cooler hours; they also use life (V = 0.5).'),
  c5s: T('L = 2 × 4 + 22 × 0.5 = 8 + 11 = 19 h: أقل من يوم طبيعي (24 h) رغم الساعتين الحارّتين.', 'L = 2 × 4 + 22 × 0.5 = 8 + 11 = 19 h: less than a normal day (24 h) despite the two hot hours.'),
  thL: T('درجة النقطة الأسخن', 'Hot-spot temperature'), vUpL: T('V لورق محسّن حراريًا (للمقارنة)', 'V for thermally upgraded paper (comparison)'),
  dayL: T('يوم كامل عند هذه الدرجة يستهلك', 'A whole day at this temperature uses'), daysU: T('يوم', 'days'),
  xTh: T('النقطة الأسخن (°C)', 'Hot-spot (°C)'), yV: T('V', 'V'), plotV: T('معدّل التقادم النسبي مقابل النقطة الأسخن', 'Relative ageing rate against hot-spot temperature'),
  kraftL: T('كرافت (النموذج)', 'Kraft (the model)'), upL: T('محسّن حراريًا', 'Thermally upgraded'),
  paperNote: T('لم نجد في مواصفة SEC المقروءة نوع الورق المطلوب؛ النقطة الأسخن المقنّنة فيها 98 °C، وهي مرجع ورق الكرافت في IEC.', 'We did not find the paper type in the SEC specification we read; its rated hot-spot is 98 °C, the IEC reference of Kraft paper.'),
  // screen 3
  intro3: T('يوم يوليو في الرياض: الهواء بين 29.4 و 43.4 °C (متوسطات 1991-2020)، وأحرّ ساعة 15:00 (شكل يوم مفترض). الحمل بشكل الحمل الصيفي في اللعبة: أعلاه بين 14:00 و 15:00، ويبقى مرتفعًا في المساء بسبب التكييف. المحوّل في كشك، وأعلى حمله 0.9 من المقنّن.', 'A July day in Riyadh: air between 29.4 and 43.4 °C (1991-2020 normals), hottest at 15:00 (an assumed daily shape). The load follows the game\'s summer shape: highest between 14:00 and 15:00, still high in the evening because of air conditioning. The unit is in a kiosk; its peak load is 0.9 of rating.'),
  c6: T('في هذا اليوم، متى تكون النقطة الأسخن في أعلى درجاتها؟', 'On this day, when is the hot-spot at its highest?'),
  c6o: [T('عند 15:00 تمامًا، مع أحرّ ساعة وأعلى حمل', 'At 15:00 exactly, with the hottest hour and the highest load'), T('بعد ذلك بساعة إلى ساعتين، نحو 16:00-17:00', 'An hour or two later, around 16:00-17:00'), T('قرب منتصف الليل، بعد أن تتراكم حرارة النهار', 'Near midnight, after the day\'s heat has built up')],
  c6w: {
    a: T('الزيت كتلة كبيرة لا تسخن فورًا؛ يظل يسخن ما دام الحمل والهواء فوق ما يوازنه.', 'The oil is a large mass that does not heat at once; it keeps warming while load and air stay above its balance.'),
    c: T('بعد العصر يبرد الهواء وينخفض الحمل، فيبرد الزيت قبل منتصف الليل بكثير.', 'After the afternoon the air cools and the load falls, so the oil cools well before midnight.'),
  },
  c6s: T('الزيت يتبع الحمل والهواء ببطء (ثابت زمنه في IEC لمحوّلات التوزيع ONAN هو 180 min)، فتصل القمة بعد قمّتهما: في هذا النموذج عند 16:43.', 'The oil follows load and air slowly (its IEC time constant for distribution ONAN units is 180 min), so its peak comes after theirs: in this model at 16:43.'),
  c7: T('يوم موجة حرّ: الهواء أسخن بـ 5 °C طوال اليوم، والحمل نفسه. فقد العمر في ذلك اليوم يصبح…', 'A heatwave day: the air is 5 °C hotter all day, with the same load. That day\'s loss of life becomes…'),
  c7o: [T('أكبر بنحو 5 % فقط', 'only about 5 % larger'), T('نحو 1.8 مرة', 'about 1.8 times'), T('نحو 5 مرات', 'about 5 times')],
  c7w: {
    a: T('5 K ليست 5 %: التقادم يكبر أُسّيًا مع الحرارة.', '5 K is not 5 %: ageing grows exponentially with temperature.'),
    c: T('ليست مرة لكل درجة؛ الزيادة نفسها في كل لحظة تضرب V في العامل نفسه، وهو أقل بكثير من 5.', 'Not one step per degree; the same rise at every moment multiplies V by the same factor, far below 5.'),
  },
  c7s: T('كل لحظة في اليوم أسخن بـ 5 K، فكل V تُضرب في العامل نفسه 1.78، وكذلك مجموع اليوم.', 'Every moment of the day is 5 K hotter, so every V is multiplied by the same factor, 1.78, and so is the day\'s total.'),
  peakL: T('أعلى حمل (نسبة إلى المقنّن)', 'Peak load (per unit of rating)'), dAL: T('الهواء فوق متوسط يوليو', 'Air above the July normal'),
  maxHL: T('أعلى نقطة أسخن', 'Highest hot-spot'), atL: T('عند الساعة', 'At'), maxKL: T('أعلى حمل K', 'Highest load K'),
  lolL: T('فقد العمر في اليوم', 'Loss of life in the day'), lolU: T('يوم', 'days'),
  xH: T('الساعة', 'Hour'), yTemp: T('(°C) الحرارة', 'Temperature (°C)'), yK: T('الحمل K', 'Load K'),
  plotDay: T('الهواء والزيت العلوي والنقطة الأسخن خلال اليوم', 'Air, top oil and hot-spot through the day'), plotK: T('الحمل خلال اليوم', 'Load through the day'),
  airL: T('الهواء', 'Air'), oilL: T('الزيت العلوي', 'Top oil'), baseL: T('بلا سيارات', 'Without EVs'), withL: T('مع السيارات', 'With EVs'),
  dayNote: T('فقد العمر 1 يوم = يوم كامل عند 98 °C. الطريقة: معادلات IEC 60076-7 (الحل الأُسّي الدقيق لكل دقيقة)، بعد تكرار اليوم حتى يستقر. الهواء حرارة الظل؛ أثر الشمس على الخزان والكشك غير محسوب.', 'Loss of life 1 day = a whole day at 98 °C. Method: the IEC 60076-7 equations (exact exponential solution each minute), after repeating the day until it settles. The air is the shade temperature; sun on the tank and kiosk is not included.'),
  // screen 4
  intro4: T('أضف شواحن منزلية للسيارات الكهربائية على المحوّل نفسه: 7.4 kW (أحادي الطور) أو 11 kW (ثلاثي الطور). كل سيارة تحتاج 10 kWh في اليوم (افتراض).', 'Add home EV chargers to the same unit: 7.4 kW (single-phase) or 11 kW (three-phase). Each car needs 10 kWh a day (assumption).'),
  c8: T(`مساءً، يحمل المحوّل 400 kVA بمعامل قدرة 0.85 متأخر. تشحن 10 سيارات معًا بشواحن 11 kW (معامل قدرة 1). احسب الحمل الجديد ${in_('kVA')}.`, 'In the evening the unit carries 400 kVA at 0.85 lagging. Ten cars charge together on 11 kW chargers (power factor 1). Compute the new load in kVA.'),
  w8arith: T('جمعت kW مع kVA مباشرة؛ اجمع القدرة الفعّالة وحدها، ثم احسب |S|.', 'You added kW to kVA directly; add the active power alone, then compute |S|.'),
  w8slow: T('هذه شواحن 7.4 kW؛ السؤال عن 11 kW.', 'Those are 7.4 kW chargers; the question is about 11 kW.'),
  c8s: T('P = 400 × 0.85 + 110 = 450 kW؛ Q = 400 × 0.527 = 210.7 kvar؛ |S| = √(450² + 210.7²) = 496.9 kVA.', 'P = 400 × 0.85 + 110 = 450 kW; Q = 400 × 0.527 = 210.7 kvar; |S| = √(450² + 210.7²) = 496.9 kVA.'),
  c9: T('حالة مستقرة والهواء نفسه: يرتفع الحمل من 0.8 إلى 1.0 من المقنّن. معدّل تقادم الورق يصبح…', 'Steady state, same air: the load rises from 0.8 to 1.0 of rating. The paper\'s ageing rate becomes…'),
  c9o: [T('أكبر بنحو 25 %، بقدر الحمل', 'about 25 % larger, as the load'), T('نحو 1.6 مرة، بقدر المفاقيد K²', 'about 1.6 times, as the losses K²'), T('نحو 7 مرات', 'about 7 times')],
  c9w: {
    a: T('الحمل يرفع الحرارة، والحرارة ترفع التقادم أُسّيًا؛ النسبة ليست نسبة الحمل.', 'Load raises the temperature, and temperature raises ageing exponentially; the ratio is not the load ratio.'),
    b: T('المفاقيد ترفع الحرارة؛ لكن V يكبر أُسّيًا مع الحرارة، فالنسبة أكبر بكثير.', 'The losses raise the temperature, but V grows exponentially with it, so the ratio is much larger.'),
  },
  c9s: T('عند هواء 40 °C: النقطة الأسخن 86.0 °C عند 0.8 و 103.0 °C عند 1.0، أي +17 K؛ فـ V أكبر 7.1 مرة.', 'At 40 °C air: hot-spot 86.0 °C at 0.8 and 103.0 °C at 1.0, +17 K; so V grows 7.1 times.'),
  c10: T('40 سيارة بشواحن 7.4 kW على المحوّل في يوم الشاشة 3. بدل الشحن عند الوصول (18:00-21:00)، يبدأ الشحن بعد 23:00 (شحن مُدار). أعلى نقطة أسخن في اليوم…', '40 cars on 7.4 kW chargers on the unit, on the screen 3 day. Instead of charging on arrival (18:00-21:00), charging starts after 23:00 (managed charging). The day\'s highest hot-spot…'),
  c10o: [T('لا تتغيّر؛ الطاقة نفسها', 'does not change; it is the same energy'), T('تعود قريبًا من يوم بلا سيارات', 'comes back close to the day without EVs'), T('ترتفع، لأن الشحن يمتد إلى الصباح', 'rises, because charging runs into the morning')],
  c10w: {
    a: T('الطاقة نفسها، لكن الحرارة تتبع القدرة في كل لحظة؛ والقدرة انتقلت إلى ساعات أبرد وحمل أقل.', 'Same energy, but temperature follows the power at each moment; the power moved to cooler hours with less load.'),
    c: T('بعد منتصف الليل الهواء أبرد وحمل التكييف أقل، فيبقى الزيت أبرد من قمة العصر.', 'After midnight the air is cooler and the AC load lower, so the oil stays cooler than the afternoon peak.'),
  },
  c10s: T('شحن عند الوصول: النقطة الأسخن أعلى بـ 7.5 K من اليوم بلا سيارات، عند 20:11. شحن مُدار: 99.0 °C، أعلى بـ 0.1 K فقط. الطاقة نفسها، في ساعات أبرد وحمل أقل.', 'Charging on arrival: the hot-spot 7.5 K above the day without EVs, at 20:11. Managed: 99.0 °C, only 0.1 K above. The same energy, in cooler hours with less load.'),
  nL: T('عدد السيارات', 'Number of cars'), kwL: T('قدرة الشاحن', 'Charger power'), modeL: T('وقت الشحن', 'Charging time'),
  now: T('عند الوصول (18:00-21:00)', 'On arrival (18:00-21:00)'), managed: T('مُدار: بعد 23:00 (حتى 05:00)', 'Managed: after 23:00 (until 05:00)'),
  evNote: T('الشحن المُدار ينقل الحمل نفسه إلى ساعات أبرد يكون فيها حمل التكييف أقل. أحمال السيارات هنا متوازنة على الأطوار الثلاثة (LIMITS): الشاحن أحادي الطور يُحسب كأنه موزّع.', 'Managed charging moves the same load to cooler hours with less AC load. EV loads here are balanced over the three phases (LIMITS): a single-phase charger is counted as if spread.'),
  diffL: T('الفرق عن يوم بلا سيارات', 'Difference from the day without EVs'),
  // understand
  u: [
    T('المحوّل يسخن من مفاقيده: مفاقيد اللاحمل في القلب، ومفاقيد الحمل في الملفات وتكبر مع مربع الحمل. الزيت يحمل الحرارة إلى الجدران والزعانف، والهواء يبرّدها بلا مراوح ولا مضخات (ONAN).', 'A transformer heats from its losses: no-load loss in the core, and load loss in the windings, growing with the square of the load. The oil carries the heat to the tank and fins, and the air cools them without fans or pumps (ONAN).'),
    T('في الحالة المستقرة: النقطة الأسخن = الهواء + ارتفاع الزيت العلوي + فرق النقطة الأسخن. الارتفاعان يكبران أسرع من الحمل (الأسّان x و y).', 'In steady state: hot-spot = air + top-oil rise + hot-spot gradient. The two rises grow faster than the load (exponents x and y).'),
    T('عمر الورق يُقاس بمعدّل تقادم نسبي V يكبر أُسّيًا مع النقطة الأسخن. فقد العمر هو مجموع V × الزمن، لذلك يُحسب على منحنى الحرارة لحظة بلحظة، لا على متوسطها.', 'Paper life is measured by a relative ageing rate V that grows exponentially with the hot-spot. Loss of life is the sum of V × time, so it is computed along the temperature curve, not on its average.'),
    T('خلال اليوم يتغيّر الحمل والهواء. الزيت بطيء والملف سريع؛ معادلات IEC 60076-7 التفاضلية تتبع الاثنين دقيقة بدقيقة.', 'Through the day load and air change. The oil is slow and the winding fast; the IEC 60076-7 differential equations follow both minute by minute.'),
    T('الشاحن المنزلي يضيف 7.4 أو 11 kW. توقيت الشحن مهم: الحمل نفسه يرفع الحرارة أكثر حين يأتي فوق حمل آخر وفي هواء حار.', 'A home charger adds 7.4 or 11 kW. Timing matters: the same load raises the temperature more when it comes on top of other load and in hot air.'),
    T('هذا نموذج IEC بمعاملات محددة، وليس محوّلًا حقيقيًا. ما يُسمح به لمحوّل معيّن يحدّده دليل التحميل لدى الجهة المشغّلة وبيانات المحوّل نفسه.', 'This is the IEC model at given parameters, not a real transformer. What a given unit may carry is set by the operating utility\'s loading guide and the unit\'s own data.'),
  ],
  E1: T('مثال محلول: الحمل K = 0.8، الهواء 40 °C، أساس SEC، خارج الكشك', 'Worked example: load K = 0.8, air 40 °C, SEC basis, outside a kiosk'),
  E2: T('مثال ثانٍ: الحمل K = 1.2، الهواء 30 °C - أكمل الخطوات', 'Second example: load K = 1.2, air 30 °C - complete the steps'),
  st: [T('نسبة مفاقيد الحمل إلى اللاحمل R', 'Ratio of load to no-load losses R'), T('نسبة المفاقيد الكلية', 'Total-loss ratio'), T('ارتفاع الزيت العلوي', 'Top-oil rise'), T('ارتفاع النقطة الأسخن فوق الزيت', 'Hot-spot rise over the oil'), T('النقطة الأسخن', 'Hot-spot'), T('معدّل التقادم V', 'Ageing rate V')],
  E3: T('مثال محلول: حمل المحوّل مع 8 شواحن', 'Worked example: the transformer load with 8 chargers'),
  stEv: [T('القدرة الفعّالة الجديدة', 'New active power'), T('القدرة غير الفعّالة (لا تتغيّر)', 'Reactive power (unchanged)'), T('الحمل الجديد', 'New load')],
  // check
  q1: (a: number, kiosk: boolean) => T(`حالة مستقرة بالحمل المقنّن (K = 1)، أساس SEC (45 K و 18 K)، الهواء ${a} °C${kiosk ? '، والمحوّل في كشك يضيف 7.5 K إلى ارتفاع الزيت' : ''}. احسب النقطة الأسخن بالدرجات المئوية.`, `Steady state at rated load (K = 1), SEC basis (45 K and 18 K), air ${a} °C${kiosk ? ', the unit in a kiosk adding 7.5 K to the oil rise' : ''}. Compute the hot-spot in °C.`),
  q2: (th: number) => T(`النقطة الأسخن ${th} °C، ورق كرافت. احسب معدّل التقادم النسبي V.`, `Hot-spot ${th} °C, Kraft paper. Compute the relative ageing rate V.`),
  q3: (h: number, t1: number, t2: number) => T(`يوم فيه النقطة الأسخن ${t1} °C لمدة ${h} ساعات، و ${t2} °C في بقية اليوم. احسب فقد العمر ${in_('h')}.`, `A day with the hot-spot at ${t1} °C for ${h} hours and ${t2} °C for the rest. Compute the loss of life in h.`),
  q4: (s: number, n: number, kw: number) => T(`المحوّل يحمل ${s} kVA بمعامل قدرة 0.85 متأخر، وتشحن ${n} سيارات معًا بشواحن ${kw} kW (معامل قدرة 1). احسب الحمل الجديد ${in_('kVA')}.`, `The unit carries ${s} kVA at 0.85 lagging, and ${n} cars charge together on ${kw} kW chargers (power factor 1). Compute the new load in kVA.`),
  adv: {
    later: T('تظهر ملاحظات أخرى هنا بعد أن تجيب عن أسئلة الشاشات في «جرّب».', 'More notes appear here once you have answered the screens\' questions in «Try».'),
    onan: T('ONAN: زيت طبيعي، هواء طبيعي (Oil Natural, Air Natural): لا مضخة ولا مروحة. ONAF يضيف مراوح على المبرّدات، و OF و OD يضخّان الزيت (OD: موجّه داخل الملفات). كل نوع له معاملاته في IEC 60076-7 الجدول 5. محوّلات التوزيع في هذا المختبر ONAN (SEC 51-SDMS-04).', 'ONAN: Oil Natural, Air Natural: no pump and no fan. ONAF adds fans on the radiators; OF and OD pump the oil (OD: directed through the windings). Each mode has its own parameters in IEC 60076-7 Table 5. The distribution units in this lab are ONAN (SEC 51-SDMS-04).'),
    tau: T('معاملات IEC 60076-7:2005 الجدول 5 لمحوّل توزيع ONAN: الأسّ x = 0.8 للزيت، و y = 1.6 للملف، وثابت زمن الزيت τo = 180 min، وثابت زمن الملف τw = 4 min، و k11 = 1 و k21 = 1 و k22 = 2. مع k21 = 1 لا تتجاوز النقطة الأسخن قيمتها النهائية عند زيادة مفاجئة في الحمل.', 'IEC 60076-7:2005 Table 5 for a distribution ONAN unit: oil exponent x = 0.8, winding exponent y = 1.6, oil time constant τo = 180 min, winding time constant τw = 4 min, k11 = 1, k21 = 1, k22 = 2. With k21 = 1 the hot-spot does not overshoot its final value after a sudden load step.'),
    method: T('الطريقة: معادلات الفرق في الملحق C، مع حلّها الأُسّي الدقيق لكل خطوة (مستقر عند أي طول خطوة). النموذج مُتحقَّق منه مقابل مثالَي IEC في الملحقين C و E. نسخة 2018 من المعيار لم تُقرأ.', 'Method: the Annex C difference equations, solved exactly per step (stable at any step length). The model is checked against the IEC Annex C and Annex E examples. The 2018 edition of the standard was not read.'),
    paper: T('الورق: المختبر يستعمل صيغة IEC للورق غير المحسّن حراريًا (كرافت)، V = 1 عند 98 °C. للورق المحسّن حراريًا صيغة أخرى مرجعها 110 °C. نسخة 2018 تضيف أثر الرطوبة والأكسجين، ولم تُقرأ.', 'Paper: the lab uses the IEC formula for non-thermally-upgraded (Kraft) paper, V = 1 at 98 °C. Thermally upgraded paper has another formula with its reference at 110 °C. The 2018 edition adds moisture and oxygen effects; not read.'),
    sec: T('أساس SEC (51-SDMS-04): ارتفاع الزيت 45 K والنقطة الأسخن 98 °C عند حرارة تصميم 35 °C، فالفرق 18 K مشتق. وتطلب المواصفة تحميلًا طارئًا (133 % و 150 % لمدد محددة بعد 75 %) دون تجاوز 140 °C؛ النموذج يحقّقه (tests/golden).', 'SEC basis (51-SDMS-04): top-oil rise 45 K and hot-spot 98 °C at a 35 °C design temperature, so the 18 K gradient is derived. The specification asks for emergency loading (133 % and 150 % for set times after 75 %) without passing 140 °C; the model meets it (tests/golden).'),
  },
  grid: {
    g1: T('محطات التوزيع في اللعبة هي محوّلات SEC هذه، والحمل فيها يتبع شكل الحمل الصيفي نفسه المستعمل في الشاشة 3 (المستويان «عادي» و «صعب» صيفيان).', 'The game\'s distribution substations are these SEC units, and their load follows the same summer shape used on screen 3 (the «normal» and «hard» levels are summer).'),
    note: T('ملاحظة صادقة: اللعبة لا تحسب حرارة المحوّل ولا تقادمه، ولا سيارات كهربائية فيها. هذا في المختبر فقط.', 'Honest note: the game does not compute transformer temperature or ageing, and has no EVs. Those are in this lab only.'),
    open: T('افتح في اللعبة', 'Open in the game'),
  },
} as const;

const L = 'abcd';
const mcq = (id: string, stem: Text, opts: readonly Text[], answer: number, wrong: Record<string, Text>, solution: Text): QuizItem =>
  ({ id, stem, enStem: stem.en, options: opts.map((text, i) => ({ id: L[i]!, text })), answer: L[answer]!, wrong, solution });

export const C1 = mcq('c1', S.c1, S.c1o, 0, S.c1w, S.c1s);
export const C3 = mcq('c3', S.c3, S.c3o, 1, S.c3w, S.c3s);
export const C6 = mcq('c6', S.c6, S.c6o, 1, S.c6w, S.c6s);
export const C7 = mcq('c7', S.c7, S.c7o, 1, S.c7w, S.c7s);
export const C9 = mcq('c9', S.c9, S.c9o, 2, S.c9w, S.c9s);
export const C10 = mcq('c10', S.c10, S.c10o, 1, S.c10w, S.c10s);
export const Q5 = mcq('q5', T('زيت المحوّل مستقر الحرارة. عند 18:00 يرتفع الحمل فجأة ويبقى مرتفعًا. بعد ساعة واحدة:', 'The transformer oil is at a steady temperature. At 18:00 the load steps up and stays up. One hour later:'),
  [T('انتهى ارتفاع الزيت العلوي وفرق النقطة الأسخن كلاهما', 'both the top-oil rise and the hot-spot gradient have finished changing'), T('انتهى فرق النقطة الأسخن تقريبًا، والزيت العلوي ما زال يسخن لساعات', 'the hot-spot gradient has nearly finished; the top oil keeps warming for hours'), T('لم يتغيّر شيء بعد؛ الحرارة لا تبدأ إلا بعد ساعات', 'nothing has changed yet; heating starts only after hours')], 1,
  { a: T('الزيت كتلة كبيرة: ثابت زمنه في IEC لمحوّل توزيع ONAN هو 180 min، فبعد ساعة قطع 28 % فقط من الطريق.', 'The oil is a large mass: its IEC time constant for a distribution ONAN unit is 180 min, so after an hour it has gone only 28 % of the way.'),
    c: T('الملف يسخن خلال دقائق (ثابت زمنه 4 min في IEC)؛ الزيت هو البطيء.', 'The winding heats within minutes (time constant 4 min in IEC); the oil is the slow part.') },
  T('ثابت زمن الملف دقائق، فيصل فرق النقطة الأسخن إلى قيمته الجديدة سريعًا؛ ثابت زمن الزيت 180 min، فبعد ساعة قطع الزيت 28.3 % فقط من ارتفاعه (ساعة واحدة هي ثلث ثابت الزمن).', 'The winding time constant is minutes, so the hot-spot gradient reaches its new value quickly; the oil time constant is 180 min, so after an hour the oil has made only 28.3 % of its rise (1 − e^(−1/3) = 0.283).'));
export const Q6 = mcq('q6', T('لماذا يقلّ تقادم المحوّل مع الشحن المُدار، رغم أن السيارات تأخذ الطاقة نفسها؟', 'Why does managed charging reduce the transformer\'s ageing, although the cars take the same energy?'),
  [T('لأن الشواحن تعمل بقدرة أقل ليلًا', 'Because the chargers run at lower power at night'), T('لأن الشحن ينتقل إلى ساعات أبرد وأقل حملًا', 'Because charging moves to cooler, lightly loaded hours'), T('لأن السيارات تأخذ طاقة أقل حين تُشحن ليلًا', 'Because the cars take less energy when charged at night')],
  1,
  { a: T('في هذا النموذج القدرة نفسها (7.4 أو 11 kW)؛ الذي تغيّر هو التوقيت.', 'In this model the power is the same (7.4 or 11 kW); what changed is the timing.'),
    c: T('الطاقة نفسها (10 kWh لكل سيارة)؛ الذي تغيّر هو التوقيت.', 'The energy is the same (10 kWh per car); what changed is the timing.') },
  T('التقادم يتبع النقطة الأسخن أُسّيًا: V يتضاعف كل 6 K. الحمل نفسه في ساعة باردة وقليلة الحمل يرفع النقطة الأسخن أقل، فيستهلك من العمر أقل بكثير.', 'Ageing follows the hot-spot exponentially: V doubles every 6 K. The same load in a cool, lightly loaded hour raises the hot-spot less, so it uses far less life.'));
