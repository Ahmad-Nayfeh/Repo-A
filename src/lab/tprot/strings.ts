import type { Text, QuizItem } from '../kit/teach';
import type { ButSoStep, ButSoLabels } from '../kit/ButSoChain';

/**
 * Transformer protection lab text (docs/labs/tprot.md; terms docs/terms.md §B3, §B15). Arabic first, English second;
 * Western digits, Latin units, every mixed run isolated by bidi(). The chain's texts name no key of a «جرّب» item:
 * the chain is qualitative, the screens ask for the numbers (no key before its attempt, D-037).
 */
const T = (ar: string, en: string): Text => ({ ar, en });
const NB = ' ';
const in_ = (u: string) => `بالـ${NB}${u}`;

export const S = {
  title: T('حماية المحوّل: من المصهر إلى المرحّل', 'Transformer protection: from the fuse to the relay'),
  scrL: T('الشاشة', 'Screen'),
  scr: [T('السلسلة', 'The chain'), T('المصهر', 'The fuse'), T('المرحّل', 'The relay'), T('محوّل التيار', 'The CT')],
  predict: T('توقّع أولًا: أجب عن الأسئلة التالية بما تعرفه، ثم تنفتح أدوات التجربة لترى بنفسك.', 'Predict first: answer the questions below from what you know, then the controls open so you can see for yourself.'),
  locked: T('أدوات التجربة والقراءات تظهر بعد أن تجيب عن كل سؤال أعلاه، صحيحًا كان الجواب أو خاطئًا.', 'The controls and readouts appear once you have answered every question above, right or wrong.'),
  newQ: T('سؤال جديد', 'New question'),
  model: T('نموذج تعليمي: المصهر توضيحي وليس منحنى منتج، ومنحنى تحمّل المحوّل مبسّط، ومحوّل التيار بقيم توضيحية. القواعد المرسومة مذكورة مصادرها بجانبها.', 'A teaching model: the fuse is illustrative, not a product curve; the transformer withstand curve is simplified; the CT has illustrative values. Each rule drawn carries its source next to it.'),

  // ── the chain (screen 1) ──────────────────────────────────────────────────────────────────────────────────────
  chainIntro: T('هكذا يفكّر المصمّم: يبدأ من الهدف، ويبني أبسط شيء، ويرى أين ينكسر («لكن…»)، فيضيف إصلاحًا واحدًا لذلك الكسر بالذات («فتضيف…»)، ويكرّر حتى يتحقق الهدف. لا يأخذ الجزء اسمه إلا بعد أن ترى لماذا يجب أن يوجد. قبل كل كسر توقّعه أنت أولًا.', 'This is how a designer thinks: start from the goal, build the simplest thing, see where it breaks ("but…"), add one fix for that exact break ("so you add…"), and repeat until the goal is met. A part gets its name only after you have seen why it must exist. Before each break, you predict it first.'),
  lbl: {
    chain: T('السلسلة: من المحوّل إلى الحماية', 'The chain: from the transformer to its protection'), goal: T('الهدف', 'Goal'), startK: T('أبسط بناء', 'The simplest build'), result: T('النتيجة', 'Result'),
    but: T('لكن…', 'But…'), so: T('فتضيف…', 'So you add…'), predict: T('توقّع:', 'Predict:'),
    next: T('ماذا ينكسر بعد ذلك؟', 'What breaks next?'), see: T('اكشف الكسر', 'Show the break'),
    right: T('صحيح', 'Right'), wrong: T('ليس هذا', 'Not this one'), progress: T('{n} من {of} خطوة', 'Step {n} of {of}'),
  } satisfies ButSoLabels,
  goal: T('غذِّ محوّلًا 13.8/0.4 kV من حلقة الكابلات، وإذا أصابه عطل فافصله هو وحده، بسرعة تكفي ألّا يتلف وألّا يتأذّى أحد.', 'Feed a 13.8/0.4 kV transformer from the cable ring, and when it has a fault, disconnect it and only it, fast enough that nothing is damaged and nobody is hurt.'),
  start: T('صِل المحوّل بكابل 13.8 kV مباشرة، بلا أي جهاز بينهما. ما عندك من الشبكة: المغذّي يخرج من المحطة عبر قاطع يفتحه مرحّل حين يرى عطلًا.', 'Connect the transformer straight to the 13.8 kV cable, with nothing in between. What you already have of the network: the feeder leaves the grid station through a breaker that a relay opens when it sees a fault.'),
  result: T('سلسلة تحسّ وتقرّر وتفصل: محوّل التيار يحسّ، والمرحّل يقرّر، والقاطع يفصل، ومرحّل المغذّي في المحطة أبطأ منه بهامش التنسيق. هذا ما تراه في رسومات RMU التي تفرّعها قاطع (مثل SEC 32-SDMS-04)؛ كثير من RMU، ومنها تفرّعات اللعبة، تبقى على المفتاح والمصهر عند الخطوة 4.', 'A chain that senses, decides and acts: the CT senses, the relay decides, the breaker opens, and the feeder relay at the grid station is slower by the grading margin. This is what you see in drawings of RMUs whose tee-off is a breaker (such as SEC 32-SDMS-04); many RMUs, the game\'s tee-offs among them, stop at the fuse-switch of steps 3-4.'),
  sumCap: T('الملخص: كل كسر وإصلاحه', 'Summary: every break and its fix'),
  sumCols: [T('لكن…', 'But…'), T('فتضيف…', 'So you add…'), T('الاسم', 'Name')] as [Text, Text, Text],
  chainDone: T('اكتملت السلسلة. الشاشات 2 إلى 4 تريك الكسور التي تُرى على منحنى، بأرقام تتوقّعها أولًا.', 'The chain is complete. Screens 2 to 4 show the breaks you can see on a curve, with numbers you predict first.'),

  // ── screen 2: no protection, then the fuse ─────────────────────────────────────────────────────────────────────
  intro2: T('«شبكتك»: المغذّي يخرج من المحطة بمرحّل SI بتيار ضبط 400 A ومضاعف ضبط الزمن (TMS) 0.1، والمصدر 450 MVA. على المنحنى: حدّ تحمّل المحوّل، ونقطة الاندفاع، وتيار عطل الجهد المنخفض كما يُرى عند 13.8 kV.', '«Your grid»: the feeder leaves the grid station with an SI relay, setting 400 A, time multiplier setting (TMS) 0.1, source 450 MVA. On the plot: the transformer\'s withstand, the inrush point, and the LV fault current as seen at 13.8 kV.'),
  c1: T(`محوّل 500 kVA، u_k = 5 %، والمصدر 450 MVA. عطل ثلاثي على أطراف الجهد المنخفض. احسب التيار الذي يمرّ في كابل 13.8 kV ${in_('A')}.`, 'A 500 kVA transformer, u_k = 5 %, source 450 MVA. A three-phase fault on the LV terminals. Compute the current in the 13.8 kV cable, in A.'),
  c1w: {
    inf: T('قريب جدًا: أهملت ممانعة المصدر (I_n/u_k). معها يقلّ التيار 2.2 % هنا.', 'Very close: you left out the source impedance (I_n/u_k). With it the current is 2.2 % smaller here.'),
    lv: T('هذا التيار على جهة 400 V؛ السؤال عن كابل 13.8 kV.', 'That is the current on the 400 V side; the question asks for the 13.8 kV cable.'),
    mul: T('ضربت في u_k؛ تيار القصر هو I_n مقسومًا على u_k.', 'You multiplied by u_k; the fault current is I_n divided by u_k.'),
  },
  c1s: T('التيار المقنّن I_n = 500/(√3 × 13.8) = 20.92 A. الممانعة بالنسبة إلى قدرة المحوّل u_k + S/S″k = 0.05 + 0.5/450 = 0.05111. تيار العطل I = 20.92/0.05111 = 409.3 A، وهو أقل من 1.1 × 400 = 440 A: مرحّل المغذّي لا يُضمن أن يبدأ.', 'I_n = 500/(√3 × 13.8) = 20.92 A; impedance on the transformer base: u_k + S/S″k = 0.05 + 0.5/450 = 0.05111; current = 20.92/0.05111 = 409.3 A. It is below 1.1 × 400 = 440 A: the feeder relay is not guaranteed to start.'),
  c2: T(`محوّل 1000 kVA على 13.8 kV. قاعدة اختيار المصهر: لا ينصهر عند تيار الاندفاع 12 × I_n مدة 0.1 s. احسب تيار نقطة الاندفاع ${in_('A')}.`, 'A 1000 kVA transformer at 13.8 kV. Fuse selection rule: no melting at the inrush current 12 × I_n for 0.1 s. Compute the inrush point current, in A.'),
  c2w: {
    in1: T('هذا I_n نفسه؛ نقطة الاندفاع 12 ضعفًا منه.', 'That is I_n itself; the inrush point is 12 times it.'),
    ten: T('استعملت 10 × I_n؛ القاعدة هنا 12 × I_n.', 'You used 10 × I_n; the rule here is 12 × I_n.'),
    lv: T('هذا على جهة 400 V؛ المصهر على جهة 13.8 kV.', 'That is on the 400 V side; the fuse is on the 13.8 kV side.'),
  },
  c2s: T('التيار المقنّن I_n = 1000/(√3 × 13.8) = 41.837 A. نقطة الاندفاع 12 × 41.837 = 502.0 A مدة 0.1 s.', 'I_n = 1000/(√3 × 13.8) = 41.837 A; inrush point = 12 × 41.837 = 502.0 A for 0.1 s.'),
  devL: T('الحماية على التفرّع', 'Protection on the tee-off'),
  devNone: T('لا شيء (مرحّل المغذّي وحده)', 'Nothing (feeder relay only)'),
  devFuse: T('مصاهر', 'Fuses'),
  kvaL: T('قدرة المحوّل', 'Transformer rating'),
  fuseL: T('تيار المصهر المقنّن', 'Fuse rating'),
  xI: T('(A) التيار عند 13.8 kV', 'Current at 13.8 kV (A)'), yT: T('(s) الزمن', 'Time (s)'),
  plot2: T('منحنيات الزمن-التيار: المحوّل والحماية', 'Time-current curves: the transformer and its protection'),
  sDamage: T('حدّ تحمّل المحوّل', 'Transformer withstand'), sFeeder: T('مرحّل المغذّي', 'Feeder relay'),
  sFuse: T('المصهر (انصهار)', 'Fuse (melting)'), sFuseClr: T('المصهر (إزالة)', 'Fuse (clearing)'),
  dInrush: T('نقطة الاندفاع', 'Inrush point'),
  mLv: T('عطل الجهد المنخفض', 'LV fault'), mEarth: T('عطل أرضي 20 A', 'Earth fault 20 A'),
  bandNo: T('بدء غير مضمون', 'start not guaranteed'), bandStriker: T('الإبرة تفتح المفتاح', 'striker opens the switch'),
  lamp: {
    feederSees: T('مرحّل المغذّي يُضمن أن يبدأ عند عطل الجهد المنخفض', 'The feeder relay is guaranteed to start on the LV fault'),
    feederInTime: T('يُزال العطل قبل حدّ تحمّل المحوّل', 'The fault is cleared before the transformer\'s withstand'),
    alone: T('يُفصل المحوّل وحده، لا المغذّي كله', 'Only the transformer is disconnected, not the whole feeder'),
    inrush: T('لا ينصهر عند الاندفاع: 12 ضعف I_n مدة 0.1 s', 'Rides through inrush: 12 times I_n for 0.1 s'),
    overload: T('لا ينصهر عند حمل زائد 150 %', 'Rides through a 150 % overload'),
    protects: T('يزيل عطل الجهد المنخفض قبل حدّ التحمّل، عند هذا التيار', 'Clears the LV fault before the withstand, at that current'),
    earth: T('يرى عطلًا أرضيًا صغيرًا (20 A عبر مقاومة)', 'Sees a small earth fault (20 A through a resistance)'),
  },
  noFuse: T('لا يوجد في هذه المجموعة مصهر يتحمّل الاندفاع لهذا المحوّل: أكبرها 100 A. هنا يحتاج المصمّم قاطعًا ومرحّلًا.', 'No fuse in this set rides through this transformer\'s inrush: the largest is 100 A. Here the designer needs a breaker and a relay.'),
  smallest: T('أصغر مصهر يتحمّل الاندفاع والحمل الزائد: {r} A', 'Smallest fuse that rides through inrush and overload: {r} A'),
  readLv: T('تيار عطل الجهد المنخفض عند 13.8 kV', 'LV fault current at 13.8 kV'), readIn: T('التيار المقنّن I_n', 'Rated current I_n'),
  readInrush: T('نقطة الاندفاع', 'Inrush point'), readDamage: T('حدّ التحمّل عند هذا التيار', 'Withstand at that current'),
  readClear: T('زمن الإزالة عند هذا التيار', 'Clearing time at that current'),
  wave: T('تيار الاندفاع عند التشغيل (شكل توضيحي)', 'Inrush current at switch-on (illustrative shape)'),
  xMs: T('(s) الزمن بعد الإغلاق', 'Time after closing (s)'), yIn: T('التيار / In', 'Current / In'),
  sWave: T('تيار الاندفاع', 'Inrush current'), sRated: T('ذروة التيار المقنّن', 'Rated current peak'),
  waveNote: T('دفعات في اتجاه واحد تخمد خلال أعشار الثانية. المرحّل الرقمي يتعرّف عليها من التوافقية الثانية (120 Hz)؛ المصهر لا يميّزها: يرى تيارًا فقط.', 'One-sided pulses that die away within tenths of a second. A numerical relay recognises them by their second harmonic (120 Hz); a fuse cannot tell: it only sees current.'),
  strikerNote: T('بين أدنى تيار انصهار و I3 لا يستطيع مصهر احتياطي قطع التيار وحده: تخرج إبرة الإطلاق فتفتح المفتاح الأطوار الثلاثة معًا.', 'Between the minimum melting current and I3 a back-up fuse cannot break the current alone: the striker pops out and the switch opens all three phases together.'),

  // ── screen 3: the relay ─────────────────────────────────────────────────────────────────────────────────────────
  intro3: T('الآن قاطع مع مرحّل على التفرّع. اضبط المرحّل حتى تضيء كل المؤشرات: فوق الحمل، يتحمّل الاندفاع، يترك العطل الذي بعد قاطع الجهد المنخفض مباشرة لذلك القاطع، يحمي المحوّل، ومرحّل المغذّي أبطأ منه بهامش. عطل أطراف الجهد المنخفض نفسها (قبل قاطعها) مهمّة التفرّع وحده: يغطّيه مؤشر حدّ التحمّل.', 'Now a breaker with a relay on the tee-off. Set the relay until every lamp is on: above load, rides through inrush, leaves a fault just past the LV breaker to that breaker, protects the transformer, and the feeder relay is slower by a margin. A fault on the LV terminals themselves (before that breaker) is the tee-off\'s own job: the withstand lamp covers it.'),
  c3: T(`محوّل 1000 kVA، مرحّل التفرّع SI بتيار ضبط 65 A و TMS 0.1، بلا مرحلة ضبط عالٍ. تيار عطل الجهد المنخفض عند 13.8 kV هو 672.4 A. احسب زمن تشغيل المرحّل ${in_('s')}.`, 'A 1000 kVA transformer; tee-off relay SI, setting 65 A, TMS 0.1, no high-set stage. The LV fault current at 13.8 kV is 672.4 A. Compute the relay operating time, in s.'),
  c3w: {
    tms: T('TMS ليس زمنًا؛ هو مضاعف للمنحنى.', 'TMS is not a time; it multiplies the curve.'),
    inA: T('قسمت على I_n (41.84 A) بدل تيار الضبط 65 A.', 'You divided by I_n (41.84 A) instead of the setting 65 A.'),
    brk: T('أضفت زمن فتح القاطع؛ السؤال عن المرحّل وحده.', 'You added the breaker opening time; the question asks for the relay alone.'),
  },
  c3s: T('مضاعف الضبط M = 672.4/65 = 10.34، والزمن t = 0.1 × 0.14/(10.34^0.02 − 1) = 0.014/0.04782 = 0.293 s. عطل بعد قاطع الجهد المنخفض مباشرة يمرّ عبر الممانعة نفسها (بينهما وصلة قصيرة فقط)، فله هذا التيار، وقاطعه يحتاج 0.4 s: ارفع TMS.', 'M = 672.4/65 = 10.34; t = 0.1 × 0.14/(10.34^0.02 − 1) = 0.014/0.04782 = 0.293 s. A fault just past the LV breaker is fed through the same impedance (only a short connection lies between them), so it has this current, and that breaker needs 0.4 s: raise TMS.'),
  c4: T('عطل 10 kA على تفرّع RMU. مرحّل التفرّع يفصل لحظيًا بمرحلة الضبط العالي. مرحّل المغذّي (SI بتيار ضبط 400 A و TMS 0.1) يعمل عند هذا التيار، بالمعادلة، في 0.211 s. هامش التنسيق 0.3 s. هل التنسيق سليم؟', 'A 10 kA fault on an RMU tee-off. The tee-off relay trips instantly on its high-set stage. The feeder relay (SI, setting 400 A, TMS 0.1) operates at this current, by the formula, in 0.211 s. The grading margin is 0.3 s. Is the grading sound?'),
  c4o: [T('نعم: مرحّل التفرّع أسرع منه، فيفصل أولًا', 'Yes: the tee-off relay is faster, so it trips first'), T('لا: الفرق 0.211 s أقل من هامش 0.3 s', 'No: the gap of 0.211 s is under the 0.3 s margin'), T('لا يُحكم دون معرفة تيار الضبط العالي', 'It cannot be judged without the high-set current')],
  c4w: {
    a: T('أسرع لا تكفي: الهامش يغطّي زمن فتح القاطع وخطأ التوقيت وتجاوز المرحّل. دونه قد ينطلق المغذّي قبل أن ينقطع التيار.', 'Faster is not enough: the margin covers the breaker opening time, timing error and overshoot. Without it the feeder may operate before the current is gone.'),
    c: T('فوق الضبط العالي يفصل التفرّع بلا تأخير مقصود، فالفرق هو زمن المغذّي نفسه: 0.211 s.', 'Above the high-set the tee-off trips with no intended delay, so the gap is the feeder\'s own time: 0.211 s.'),
  },
  c4s: T('الفرق 0.211 s أقل من 0.3 s، فقد يفصل المغذّي أيضًا. برفع TMS المغذّي إلى 0.15 يصبح زمنه بالمعادلة 0.316 s، أكبر من الهامش. ملاحظة: كثير من المرحّلات تُبقي المنحنى ثابتًا فوق 20 ضعف الضبط، فتعطي 0.227 s و 0.340 s هنا؛ هذا المختبر يرسمه كذلك. التنسيق الكامل في مختبر IDMT (C5).', 'The gap of 0.211 s is under 0.3 s, so the feeder may trip too. Raising the feeder TMS to 0.15 makes its time, by the formula, 0.316 s, above the margin. Note: many relays hold the curve flat above 20 times the setting, giving 0.227 s and 0.340 s here; this lab draws it that way. Full grading is in the IDMT lab (C5).'),
  curveL: T('منحنى المرحّل', 'Relay curve'),
  isL: T('تيار الضبط I>', 'Setting I>'), tmsL: T('TMS', 'TMS'),
  hsL: T('مرحلة الضبط العالي I>>', 'High-set stage I>>'), hsOn: T('مفعّلة', 'On'), hsOff: T('معطّلة', 'Off'),
  hsA: T('تيار الضبط العالي I>>', 'High-set current I>>'),
  ieL: T('ضبط العطل الأرضي Ie>', 'Earth-fault setting Ie>'),
  fTmsL: T('TMS مرحّل المغذّي (يضبطه مهندس الشبكة)', 'Feeder relay TMS (set by the network engineer)'),
  sRelay: T('مرحّل التفرّع', 'Tee-off relay'), mMax: T('أقصى عطل عند RMU', 'Max fault at the RMU'),
  lamp3: {
    load: T('فوق الحمل: تيار الضبط 1.5 ضعف I_n على الأقل', 'Above load: a setting of at least 1.5 times I_n'),
    inrush: T('لا يفصل على الاندفاع: أبطأ من 0.1 s عند 12 ضعف I_n', 'Does not trip on inrush: slower than 0.1 s at 12 times I_n'),
    lv: T('يترك العطل الذي بعد قاطع الجهد المنخفض مباشرة لذلك القاطع: 0.4 s على الأقل، والضبط العالي فوق 1.3 ضعف التيار', 'Leaves a fault just past the LV breaker to that breaker: at least 0.4 s, and the high-set above 1.3 times the current'),
    damage: T('يحمي المحوّل: المرحّل + القاطع تحت حدّ التحمّل', 'Protects the transformer: relay + breaker below the withstand'),
    upstream: T('مرحّل المغذّي أبطأ بهامش 0.3 s عند كل تيار', 'The feeder relay is slower by 0.3 s at every current'),
    earth: T('يُضمن أن يبدأ على عطل أرضي 20 A: 1.1 ضعف Ie> لا يزيد على 20 A', 'Is guaranteed to start on a 20 A earth fault: 1.1 times Ie> at most 20 A'),
  },
  readTlv: T('زمن المرحّل عند عطل الجهد المنخفض', 'Relay time at the LV fault'),
  readTin: T('زمن المرحّل عند نقطة الاندفاع', 'Relay time at the inrush point'),
  readWorst: T('أصغر هامش مع المغذّي، وتياره', 'Smallest margin to the feeder, and its current'),
  allOn: T('كل المؤشرات تعمل: هذا ضبط صالح لهذا المحوّل في هذا المختبر.', 'Every lamp is on: this is a valid setting for this transformer in this lab.'),
  capNote: T('فوق 20 ضعف تيار الضبط يرسم المختبر منحنى IDMT ثابتًا، كما يفعل كثير من المرحّلات. بالمعادلة وحدها، بلا هذا الحدّ، يحتاج المغذّي TMS 0.175 لا 0.15 فوق هذا التفرّع عند أقصى عطل 12189 A.', 'Above 20 times the setting the lab draws the IDMT curve flat, as many relays do. By the formula alone, without that limit, the feeder needs TMS 0.175, not 0.15, above this tee-off at the 12189 A maximum fault.'),
  toIdmt: T('افتح مختبر IDMT: تنسيق المغذّي فوق التفرّع (C5)', 'Open the IDMT lab: grading the feeder above the tee-off (C5)'),
  inrushRelay: T('المرحّل يقيس المركّبة الأساسية، ويمكن حجب مراحله ما دامت التوافقية الثانية عالية (كبح الاندفاع). لا نحسبها هنا: نفحص النقطة 12 × I_n مدة 0.1 s كما نفحص المصهر.', 'The relay measures the fundamental, and its stages can be blocked while the second harmonic is high (inrush restraint). It is not computed here: we check the point 12 × I_n for 0.1 s, as for the fuse.'),

  // ── screen 4: the CT ────────────────────────────────────────────────────────────────────────────────────────────
  intro4: T('المرحّل لا يرى التيار الأولي؛ يرى نسخة محوّل التيار. هذه النسخة صحيحة حتى حدّ يعتمد على النسبة والفئة والحِمل الموصول. وفي المرحّل ذاتي التغذية هي أيضًا مصدر طاقته.', 'The relay never sees the primary current; it sees the CT\'s copy. The copy is right up to a limit set by the ratio, the class and the connected burden. In a self-powered relay it is also its energy.'),
  c5: T(`محوّل تيار 100/1، فئة 5P10، 2.5 VA، مقاومة ملفه R_CT = 0.5 Ω. الحِمل الموصول (المرحّل والأسلاك) 0.116 Ω. حتى أي تيار أولي ينسخ التيار بدقة فئته؟ ${in_('A')}`, 'A 100/1 CT, class 5P10, 2.5 VA, winding resistance R_CT = 0.5 Ω. Connected burden (relay and wires) 0.116 Ω. Up to what primary current does it copy within its class? I_n A.'),
  c5w: {
    plate: T('هذا 10 × 100 من اللوحة: يفترض الحِمل المقنّن 2.5 Ω. الحِمل الحقيقي أخفّ فيرتفع الحدّ.', 'That is 10 × 100 from the plate: it assumes the rated burden 2.5 Ω. The real burden is lighter, so the limit is higher.'),
    noRct: T('نسيت R_CT في البسط والمقام؛ مقاومة الملف جزء من الحلقة دائمًا.', 'You left out R_CT above and below; the winding resistance is always part of the loop.'),
  },
  c5s: T('الحِمل المقنّن R_n = 2.5 VA/(1 A)² = 2.5 Ω. إذن ALF_eff = 10 × (0.5 + 2.5)/(0.5 + 0.116) = 48.70، والحدّ 48.70 × 100 = 4870 A.', 'ALF_eff = 10 × (0.5 + 2.5)/(0.5 + 0.116) = 48.70; limit = 48.70 × 100 = 4870 A.'),
  c6: T(`مرحّل ذاتي التغذية يأخذ طاقته من تيار الثانوي. محوّل التيار 200/1، وضبط العطل الأرضي Ie> = 20 A أولي. احسب تيار الثانوي عند عطل أرضي 20 A ${in_('A')}.`, 'A self-powered relay takes its energy from the secondary current. The CT is 200/1 and the earth-fault setting Ie> = 20 A primary. Compute the secondary current on a 20 A earth fault, in A.'),
  c6w: {
    inv: T('قسمت النسبة على التيار؛ الثانوي = الأولي ÷ النسبة.', 'You divided the ratio by the current; secondary = primary ÷ ratio.'),
    mul: T('ضربت في النسبة؛ الثانوي أصغر من الأولي.', 'You multiplied by the ratio; the secondary is smaller than the primary.'),
  },
  c6s: T('تيار الثانوي 20/200 = 0.1 A، أي نصف الـ 0.2 A التي يحتاجها هذا المرحّل ليستيقظ: يبقى نائمًا على هذا العطل. الإصلاحات: نسبة أصغر (100/1 تعطي 0.2 A، تكفي بالكاد؛ وبهامش 1.1 نفسه الذي في العنصر الأرضي تكون 50/1 بـ 0.4 A هي الاختيار الآمن)، أو مرحّل مزدوج التغذية يعمل من البطارية ما دامت سليمة، أو محوّل تيار حلقي حول الأطوار الثلاثة.', 'Secondary = 20/200 = 0.1 A, half the 0.2 A this relay needs to wake: it stays asleep on this fault. Fixes: a smaller ratio (100/1 gives 0.2 A, only just enough, so with the same 1.1 margin as the earth element 50/1 at 0.4 A is the safe choice), a dual-powered relay that runs on the battery while it is healthy, or a core-balance CT around all three phases.'),
  ratioL: T('نسبة محوّل التيار', 'CT ratio'), relayL: T('المرحّل', 'Relay'),
  relNum: T('رقمي 0.1 VA', 'numerical 0.1 VA'), relEm: T('كهروميكانيكي 3 VA', 'electromechanical 3 VA'),
  faultL: T('تيار العطل الأولي', 'Primary fault current'),
  plot4: T('تيار الثانوي خلال دورة واحدة: النسخة المثالية والحقيقية', 'Secondary current over one cycle: the ideal and the real copy'),
  xDeg: T('(°) زاوية الدورة', 'Cycle angle (°)'), yIs: T('(A) تيار الثانوي', 'Secondary current (A)'),
  sIdeal: T('مثالي I/N', 'ideal I/N'), sReal: T('ما يصل إلى المرحّل', 'what reaches the relay'),
  lamp4: {
    cont: T('يحمل تيار المحوّل المقنّن باستمرار', 'Carries the transformer\'s rated current continuously'),
    acc: T('دقيق حتى التيار الذي يجب أن يقرأه المرحّل', 'Accurate up to the current the relay must read'),
    wake: T('يوقظ المرحّل ذاتي التغذية على العطل الأرضي 20 A وحده، بهامش 1.1', 'Wakes a self-powered relay on the 20 A earth fault alone, with a 1.1 margin'),
  },
  readRct: T('مقاومة الملف R_CT', 'Winding resistance R_CT'), readAlf: T('ALF الفعلي', 'Effective ALF'), readAcc: T('دقيق حتى', 'Accurate up to'),
  readReq: T('ما يجب أن يقرأه بدقة', 'Must read accurately up to'),
  readSec: T('ثانوي على عطل أرضي 20 A', 'Secondary on a 20 A earth fault'), readSeen: T('ما يراه المرحّل (rms)', 'What the relay sees (rms)'),
  fromRelay: T('الضبط من الشاشة 3: تيار الضبط I> {is} A، والضبط العالي I>> {hs}، والعطل الأرضي Ie> {ie} A. ما يجب أن يقرأه المحوّل بدقة هو الأكبر من ضعفَي I>> و 20 ضعف I>.', 'Settings from screen 3: I> {is} A, high-set I>> {hs}, earth Ie> {ie} A. The CT must read accurately up to the larger of 2 × I>> and 20 × I>.'),
  hsOffWord: T('معطّلة', 'off'),
  satNote: T('عند التشبّع تنهار النسخة إلى نبضات قصيرة فيرى المرحّل أقل من التيار الحقيقي، فيتأخر أو يخطئ مرحلة الضبط العالي. مع مركّبة مستمرة في بداية العطل يتشبّع أبكر (لا نرسمها هنا).', 'In saturation the copy collapses into short pulses, so the relay sees less than the real current and is late or misses its high-set stage. With a DC offset at the start of a fault it saturates sooner (not drawn here).'),
  ratioWhy: T('النسبة الكبيرة تبقى دقيقة حتى تيار أعلى لكنها تعطي ثانويًا أصغر عند التيارات الصغيرة؛ النسبة الصغيرة عكس ذلك. لا نسبة تنجح في كل شيء: لذلك يُختار المحوّل بفحوص متعددة.', 'A large ratio stays accurate to a higher current but gives a smaller secondary at small currents; a small ratio does the opposite. No ratio wins everything: that is why the CT is chosen by several checks.'),

  // ── «افهم» ─────────────────────────────────────────────────────────────────────────────────────────────────────
  u: [
    T('كل قرار يبدأ من المحوّل: تياره المقنّن I_n يحدّد أدنى ضبط، وتيار العطل المارّ I_tf يحدّد أعلى نقطة. بينهما يقع الاندفاع I_inr، وفوقهما حدّ التحمّل: المعيار يضمن المدة t_k عند I_n/u_k، وعند تيار أصغر يطول الزمن لأن الحرارة I²t ثابتة.', 'Every decision starts from the transformer: its rated current I_n sets the lowest setting, and the through-fault current I_tf sets the highest point. Inrush I_inr sits between them, and the withstand above them: the standard guarantees the duration t_k at I_n/u_k, and at a smaller current the time is longer because the heat I²t is constant.'),
    T('المرحّل يجعل الزمن تابعًا للتيار: بطيء على الحمل الزائد، أسرع على العطل، ولحظي فوق الضبط العالي I>>. ويبقى أبطأ من قاطع الجهد المنخفض على عطل بعده مباشرة، وأسرع من مرحّل المغذّي بهامش. مضاعف ضبط الزمن (TMS) يزيح المنحنى كله.', 'The relay makes the time depend on the current: slow on overload, faster on a fault, instant above the high-set I>>. It stays slower than the LV breaker on a fault just past it, and faster than the feeder relay by a margin. The time multiplier setting (TMS) slides the whole curve.'),
    T('محوّل التيار وعد: «الثانوي = الأولي ÷ النسبة»، صادق حتى جهد معيّن. الحِمل الأخفّ يحتاج جهدًا أقل فيبقى الوعد صادقًا حتى تيار أعلى.', 'A CT is a promise: "secondary = primary ÷ ratio", kept up to a certain voltage. A lighter burden needs less voltage, so the promise holds up to a higher current.'),
  ],
  E1: T('مثال: محوّل 1000 kVA', 'Example: a 1000 kVA transformer'),
  e1: [T('التيار المقنّن', 'Rated current'), T('تيار عطل الجهد المنخفض عند 13.8 kV', 'LV fault at 13.8 kV'), T('نقطة الاندفاع', 'Inrush point'), T('حدّ التحمّل عند تيار العطل', 'Withstand at the fault current')],
  E2: T('مثال: ضبط مرحّل التفرّع', 'Example: setting the tee-off relay'),
  e2: [T('مضاعف الضبط', 'Multiple of setting'), T('المقام', 'Denominator'), T('زمن التشغيل', 'Operating time'), T('أدنى ضبط عالٍ', 'Lowest high-set')],
  E3: T('مثال: هل يكفي محوّل التيار 100/1؟', 'Example: is a 100/1 CT enough?'),
  e3: [T('ALF الفعلي', 'Effective ALF'), T('دقيق حتى', 'Accurate up to'), T('المطلوب', 'Required')],
  e3n: [T('الحِمل المقنّن كمقاومة', 'Rated burden as a resistance'), T('الحِمل الموصول', 'Connected burden')],

  // ── «تحقّق» ───────────────────────────────────────────────────────────────────────────────────────────────────
  q1: (kva: number): Text => T(`محوّل ${kva} kVA على 13.8 kV. احسب تيار نقطة الاندفاع (12 × I_n) ${in_('A')}.`, `A ${kva} kVA transformer at 13.8 kV. Compute the inrush point current (12 × I_n), in A.`),
  q1w10: T('هذا 10 × I_n؛ القاعدة 12 × I_n.', 'That is 10 × I_n; the rule is 12 × I_n.'),
  q1wLv: T('هذا على جهة 400 V.', 'That is on the 400 V side.'),
  q2: (kva: number, uk: number, is: number, tms: number, itf: string): Text => T(
    `محوّل ${kva} kVA، u_k = ${uk} %. مرحّل التفرّع SI بتيار ضبط ${is} A و TMS ${tms}، بلا ضبط عالٍ. تيار عطل الجهد المنخفض عند 13.8 kV هو ${itf} A. احسب زمن تشغيل المرحّل ${in_('s')}.`,
    `A ${kva} kVA transformer, u_k = ${uk} %. Tee-off relay SI, setting ${is} A, TMS ${tms}, no high-set. The LV fault current at 13.8 kV is ${itf} A. Compute the relay operating time, in s.`),
  q3: (ratio: number, rct: string, rb: string): Text => T(
    `محوّل تيار ${ratio}/1، فئة 5P10، 2.5 VA، R_CT = ${rct} Ω، والحِمل الموصول ${rb} Ω. احسب أعلى تيار أولي ينسخه بدقة فئته ${in_('A')}.`,
    `A ${ratio}/1 CT, class 5P10, 2.5 VA, R_CT = ${rct} Ω, connected burden ${rb} Ω. Compute the highest primary current it copies within its class, in A.`),
  later: T('يظهر بعد الشاشة {n}.', 'Appears after screen {n}.'),

  // ── sheets ─────────────────────────────────────────────────────────────────────────────────────────────────────
  adv: {
    residual: T('العطل الأرضي يُقاس بطريقتين: جمع محوّلات التيار الثلاثة (التوصيل المتبقي، بلا محوّل إضافي، لكن أخطاءها تتجمّع فلا يُضبط حسّاسًا جدًا)، أو محوّل تيار حلقي واحد حول الأطوار الثلاثة (حسّاس لبضعة أمبيرات، بشرط أن يعود تأريض غلاف الكابل عبره بالشكل الصحيح).', 'Earth fault is measured two ways: summing the three phase CTs (residual connection; no extra CT, but their errors add up, so it cannot be set very sensitive), or one core-balance CT around all three phases (sensitive to a few amperes, provided the cable screen earth is routed back through it correctly).'),
    where: T('مكان محوّل التيار يحدّد ما يحميه: المرحّل لا يرى إلا ما يمرّ في محوّله. لذلك تطلب SEC في الـ RMU الذكية محوّلات تيار على عوازل القاطع لتغطّي أعطال نهاية الكابل.', 'Where the CT sits decides what it protects: the relay sees only what passes through its CT. That is why SEC asks for CTs on the breaker bushings in the smart RMU, to cover cable termination faults.'),
    power: T('تغذية المرحّل: ذاتية من محوّل التيار (بلا بطارية؛ تحتاج حدًّا أدنى من التيار وزمن إقلاع)، أو مساعدة من تيار مستمر (تتصل دائمًا، لكن تموت إن ماتت البطارية)، أو مزدوجة. وفي الـ RMU الذكية يفصل المرحّل عبر طريقين: إبرة إطلاق القاطع وملف الفصل.', 'Relay power: self-powered from the CT (no battery; needs a minimum current and a start-up time), auxiliary DC (always talking, but dead if the battery is dead), or dual. In SEC\'s smart RMU the relay trips by two paths: the breaker\'s striker and its trip coil.'),
    takeover: T('يوجد حلّ وسط: مجموعة مفتاح ومصهر يفتحها مرحّل للتيارات الصغيرة (تحت تيار التسلّم) وتقطع المصاهر التيارات الكبيرة. أما مرحّل على مفتاح حلقة عادي فخطأ: لا شيء في الدائرة يقطع تيار العطل.', 'There is a middle way: a fuse-switch opened by a relay for small currents (below the take-over current), with the fuses clearing large ones. A relay on a plain ring switch is a mistake: nothing in that path can break the fault current.'),
    more: T('وظائف أخرى تلقاها: 49 حمل حراري زائد، 46 عدم توازن، 50BF فشل القاطع، 86 إقفال، 74TC مراقبة دائرة الفصل. إعادة الإغلاق 79 لا تُستعمل على الكابلات: عطل الكابل لا يزول وحده.', 'Other functions you will meet: 49 thermal overload, 46 unbalance, 50BF breaker failure, 86 lockout, 74TC trip-circuit supervision. Auto-reclose 79 is not used on cables: a cable fault does not clear itself.'),
    notModel: T('لم نحسب: كبح الاندفاع بالتوافقية الثانية، والتيار الأرضي الكاذب في التوصيل المتبقي أثناء الاندفاع أو حين تتشبّع محوّلات التيار بشكل غير متساوٍ (تحجبه المرحّلات التي فيها كبح ثابت للتوافقية الثانية)، وتحمّل محوّل التيار الحراري للعطل (12 kA في محوّل 50/1 هي 240 ضعف تياره المقنّن مدة العطل)، والمركّبة المستمرة في تيار العطل، والتمغنط المتبقي، وزمن إقلاع المرحّل ذاتي التغذية، وعطل طورين على الجهد المنخفض (يظهر على 13.8 kV أكبر في طور واحد).', 'Not computed: second-harmonic inrush restraint; the false residual current during inrush or unequal CT saturation (relays with a fixed second-harmonic restraint block it restraint); the CT\'s short-time thermal duty (12 kA through a 50/1 CT is 240 times its rating for the fault time); the DC offset of fault current; remanence; a self-powered relay\'s start-up time; and an LV phase-to-phase fault (it shows larger in one phase at 13.8 kV).'),
    guide: T('هذه الشاشات مبنية بطريقة «لكن… فتضيف…» نفسها التي في دليل صاحب المنصّة عن حماية RMU؛ كل رقم هنا من محرّك المختبر، وكل قاعدة بمصدر منشور أو موسومة افتراضًا.', 'These screens use the same "but… so…" method as the platform owner\'s guide on RMU protection; every number here comes from the lab engine, and every rule has a public source or is marked as an assumption.'),
    transfer: T('في مجموعة المفتاح والمصهر يجب أن تزيل المصاهر وحدها عطل أطراف الجهد المنخفض، لأن المفتاح لا يُختبر على قطعه (شرط تيار التحويل في IEC 62271-105). قيم هذا المختبر لا تخالفه، لكننا لا نحسبه.', 'In a fuse-switch the fuses alone must clear the LV terminal fault, because the switch is not tested to break it (the transfer-current condition of IEC 62271-105). This lab\'s values never violate it, but it is not computed.'),
    fieldL: T('الميدان: العزل والتأريض', 'Field: isolation and earthing'),
    isolate: T('فتح مفتاح فصل الحمل لا يجعل المحوّل آمنًا للعمل: يلزم العزل، ثم التأريض بمفتاح التأريض، والإقفال، كما في الميدان.', 'Opening the load-break switch does not make the transformer safe to work on: it needs isolating, then earthing with the earthing switch, and locking, as in the field procedure.'),
  },
  grid: {
    g1: T('في «شبكتك» لا يوجد مرحّل على التفرّعات: المحوّلات على مفاتيح ومصاهر، ومرحّل المغذّي في المحطة SI بتيار ضبط 400 A و TMS 0.1. يستطيع أن يكون سريعًا لأن مصاهر الجهد المتوسط تزيل الأعطال الكبيرة في عشرات الأجزاء من الثانية، أسرع منه؛ ولا مرحّل تحته يحتاج هامشًا.', 'In «your grid» there is no relay on the tee-offs: transformers sit on switches and fuses, and the feeder relay at the grid station is SI, setting 400 A, TMS 0.1. It can be fast because MV fuses clear large faults in tens of milliseconds, faster than it; and no relay below it needs a margin.'),
    g2: T('لو أضفت مرحّلًا على تفرّع كما في الشاشة 3، لاحتاج مرحّل المغذّي TMS أكبر. هذا ما يحسبه مختبر IDMT.', 'If you added a relay on a tee-off as on screen 3, the feeder relay would need a larger TMS. That is what the IDMT lab computes.'),
    idmt: T('مختبر IDMT: التنسيق', 'IDMT lab: grading'), sc: T('مختبر القصر: تيار عطل الجهد المنخفض', 'Short-circuit lab: the LV fault current'),
    tx: T('مختبر المحوّل: u_k وتيار القصر', 'Transformer lab: u_k and the fault current'), load: T('مختبر التحميل: الحمل الزائد والحرارة', 'Loading lab: overload and heat'),
    rmu: T('المعرض: الـ RMU ومصاهرها', 'Gallery: the RMU and its fuses'), txg: T('المعرض: المحوّل من الداخل', 'Gallery: inside the transformer'), sub: T('المعرض: المحطة المدمجة', 'Gallery: the package substation'),
  },
} as const;

// ── the chain ─────────────────────────────────────────────────────────────────────────────────────────────────────
/**
 * Fifteen steps, one break → one fix each, every break caused or left by the fix before it (review tprot-r1 I-4).
 * Predict checks: options of similar length, real misconceptions as distractors, one note per wrong option (I-5).
 * A part's name appears only from its own fix on (M4; the grid station's breaker and relay are named in the start box).
 */
const o = (a: string, e: string) => T(a, e);
export const CHAIN: ButSoStep[] = [
  {
    id: 'lbs',
    check: { q: T('المحوّل موصول بالكابل مباشرة ويعمل. ما أول ما ينكسر؟', 'The transformer is connected straight to the cable and running. What breaks first?'),
      options: [o('يسخن المحوّل عند حمله الكامل بعد ساعات', 'The transformer overheats at full load after a few hours'), o('لا يمكن فصله لأي سبب إلا بفصل الشارع كله', 'It cannot be switched off for any reason without the whole street'), o('ينخفض الجهد في المبنى مع الحمل', 'The building\'s voltage sags with load')],
      answer: 1, why: T('المحوّل مصمَّم لحمله الكامل، وهبوط الجهد صغير ويُراعى في الاختيار. الكسر الأول تشغيلي: لا شيء عنده يفتح الدائرة.', 'The transformer is built for its full load, and the voltage drop is small and allowed for in the design. The first break is operational: nothing at it can open the circuit.'),
      notes: [T('حمله الكامل هو ما صُمّم له؛ يسخن على الحمل الزائد الطويل، لا على الكامل.', 'Full load is what it is built for; it overheats on long overload, not at full load.'), null, T('هبوط الجهد صغير ويُراعى في الاختيار (ومبدّل الجهد يُضبط مرة للموقع، دون حمل)؛ ليس ما يوقف العمل.', 'The drop is small and allowed for in the design (the off-circuit tap changer is set once for the site); it is not what stops the work.')] },
    but: T('لا تستطيع فصل المحوّل لتغيير الحمل أو لعزله إلا بفصل المغذّي كله من المحطة، فينقطع الشارع كله.', 'You cannot switch the transformer off, to change the load or to isolate it, without opening the whole feeder at the grid station, so the whole street goes dark.'),
    so: T('مفتاحًا عند المحوّل يفتح ويغلق تيار الحمل العادي بأمان.', 'A switch at the transformer that opens and closes normal load current safely.'),
    name: T('مفتاح فصل الحمل (LBS)', 'Load-break switch (LBS)'),
  },
  {
    id: 'fuse',
    check: { q: T('الآن عطل داخل المحوّل. من يفصله؟', 'Now a fault inside the transformer. Who disconnects it?'),
      options: [o('قاطع المغذّي في المحطة، فينقطع الشارع كله', 'The feeder breaker at the station, so the street goes dark'), o('مفتاح فصل الحمل، لأنه أقرب إلى العطل', 'The load-break switch, because it is nearest'), o('لا أحد: تيار العطل صغير فيزول من نفسه بسرعة', 'Nobody: the fault current is small and dies out by itself')],
      answer: 0, why: T('مفتاح الحمل لا يقطع تيار العطل؛ يبقى قاطع المغذّي البعيد، المضبوط لحمل المغذّي كله لا لمحوّل واحد. الشاشة 2 تريك ذلك.', 'The load switch cannot break fault current; that leaves the distant feeder breaker, set for the whole feeder, not for one transformer. Screen 2 shows it.'),
      notes: [null, T('القرب لا يكفي: قوس تيار العطل يدمّر مفتاحًا مبنيًا لتيار الحمل. يستطيع أن يغلق على عطل، لا أن يفتحه.', 'Being near is not enough: a fault arc destroys a switch built for load current. It may close onto a fault, not open one.'), T('تيار العطل يحدّه المصدر والمحوّل: مئات إلى آلاف الأمبيرات، ولا يزول وحده في الكابلات.', 'Fault current is limited by the source and the transformer: hundreds to thousands of amperes, and it does not die out in cables.')] },
    but: T('مفتاح الحمل لا يقطع تيار العطل، فيبقى قاطع المغذّي في المحطة: يفصل الشارع كله، وقد لا يرى مرحّله عطل محوّل صغير قبل أن يتلف.', 'The load switch cannot break fault current, which leaves the feeder breaker at the grid station: it cuts the whole street, and its relay may not see a small transformer\'s fault before the transformer is damaged.'),
    so: T('مصاهر جهد متوسط عند المحوّل: سلك معايَر داخل رمل، يصهره تيار العطل الكبير في أجزاء من الثانية، ويطفئ الرمل القوس.', 'MV fuses at the transformer: a calibrated wire in sand that a large fault current melts within tens of milliseconds, with the sand quenching the arc.'),
    name: T('مصهر احتياطي للجهد المتوسط', 'MV back-up fuse'),
    sim: { n: 2, label: T('شاهد ذلك في الشاشة 2', 'See it on screen 2') },
  },
  {
    id: 'striker',
    check: { q: T('عطل بين طور واحد والأرض يصهر مصهرًا واحدًا فقط. ماذا يبقى؟', 'A fault from one phase to earth melts one fuse only. What remains?'),
      options: [o('ينقطع المحوّل كله، لأن الأطوار الثلاثة مترابطة', 'The whole transformer goes off, as the three phases are linked'), o('يعود المصهر إلى العمل بعد أن يبرد', 'The fuse works again once it has cooled'), o('يبقى على طورين، فتسخن المحرّكات', 'Two phases stay on; motors overheat')],
      answer: 2, why: T('المصهر يقطع طوره فقط. الطوران الباقيان يغذّيان المبنى بجهد غير متوازن.', 'A fuse breaks its own phase only. The two other phases feed the building an unbalanced voltage.'),
      notes: [T('لا شيء يربط المصاهر الثلاثة بعد؛ كل مصهر يقطع طوره وحده.', 'Nothing links the three fuses yet; each breaks its own phase only.'), T('المصهر بعد انصهاره لا يعود: سلكه ذاب، ويُستبدل.', 'A blown fuse does not come back: its wire has melted, and it is replaced.'), null] },
    but: T('المصهر الذي انصهر يفصل طوره فقط؛ يبقى المحوّل على طورين، والمحرّكات تسخن على جهد غير متوازن.', 'The blown fuse opens its own phase only; the transformer stays on two phases, and motors overheat on the unbalanced voltage.'),
    so: T('إبرة تخرج من المصهر بعد انصهاره فتفتح مفتاح الحمل، فتنفتح الأطوار الثلاثة معًا.', 'A pin that comes out of the fuse once it has blown and trips the load switch, so all three phases open together.'),
    name: T('إبرة الإطلاق: مجموعة المفتاح والمصهر', 'Striker: a switch-fuse combination'),
  },
  {
    id: 'inrush',
    check: { q: T('تختار أصغر مصهر فوق التيار المقنّن ليحمي جيدًا. متى ينكسر هذا الاختيار؟', 'You pick the smallest fuse above rated current, to protect well. When does this choice break?'),
      options: [o('لحظة تشغيل المحوّل، من دفعة التيار التي يسحبها القلب', 'At switch-on, from the burst of current the core draws'), o('بعد سنوات، حين يتقادم سلك المصهر', 'Years later, when the fuse wire ages'), o('عند أول حمل زائد قصير بنسبة 120 % في الصيف', 'At the first short 120 % overload on a summer day')],
      answer: 0, why: T('عند الإغلاق يحتاج قلب الحديد دفعة تمغنط: 8 إلى 12 ضعف التيار المقنّن (أدلة المصنّعين و IEEE)، تخمد خلال أعشار الثانية.', 'At closing the iron core needs a magnetising burst: 8 to 12 times rated current (makers\' guides and IEEE), dying away within tenths of a second.'),
      notes: [null, T('التقادم بطيء ويُراعى في الاختيار؛ الكسر هنا يحدث من أول يوم.', 'Ageing is slow and allowed for; this break happens on day one.'), T('أدنى تيار انصهار في نموذج المصهر هنا ضعف تقنينه: حمل 120 % لا يصهره.', 'The minimum melting current of this lab\'s fuse model is twice its rating: 120 % load does not melt it.')] },
    but: T('عند التشغيل يسحب القلب تيار اندفاع أكبر من المقنّن بكثير لجزء من الثانية؛ المصهر الصغير ينصهر عليه، فلا يبقى المحوّل موصولًا.', 'At switch-on the core draws an inrush far above rated current for a fraction of a second; a small fuse melts on it, and the transformer never stays on.'),
    so: T('مصهرًا أكبر، يُختار ليتحمّل نقطة الاندفاع (12 × I_n مدة 0.1 s) والحمل الزائد 150 %، ويبقى يزيل عطل الجهد المنخفض.', 'A larger fuse, chosen to ride through the inrush point (12 × I_n for 0.1 s) and a 150 % overload, while still clearing the LV fault.'),
    name: T('قاعدة اختيار المصهر', 'Fuse selection rule'),
    sim: { n: 2, label: T('جرّب المصهر في الشاشة 2', 'Try the fuse on screen 2') },
  },
  {
    id: 'vcb',
    check: { q: T('محوّل أكبر بكثير، 2000 kVA. ماذا يحدث لقاعدة الاختيار؟', 'A much larger transformer, 2000 kVA. What happens to the selection rule?'),
      options: [o('مصهر أكبر يكفي دائمًا، لا حدّ للحجم', 'A larger fuse always works; there is no limit on size at all'), o('المصهر الذي يتحمّل اندفاعه لا يتّسع له الحامل', 'A fuse that rides its inrush does not fit the holder'), o('يقلّ الاندفاع في المحوّلات الكبيرة فيكفي الصغير', 'Inrush is lower in big units, a small fuse is fine')],
      answer: 1, why: T('الاندفاع بالأمبير يكبر مع القدرة، والمصهر الأكبر يحتاج تقنينًا لا يتّسع له الحامل. المصنّعون يحدّون مجموعة المفتاح والمصهر بين 1600 و 2000 kVA حسب المصنّع.', 'Inrush in amperes grows with the rating, and the larger fuse needs a rating the holder does not take. Makers limit a fuse-switch to 1600-2000 kVA, by maker.'),
      notes: [T('لكل حامل مصاهر أكبر تقنين، ولكل مجموعة مفتاح ومصهر حدّ تختبره.', 'Every fuse holder has a largest rating, and every fuse-switch a tested limit.'), null, T('كمضاعف لـ I_n قد يقلّ (المصنّعون يذكرون 5 إلى 15 ضعفًا)، لكن I_n يكبر أسرع: بالأمبير وبالمضاعف نفسه، اندفاع 2000 kVA ضعف اندفاع 1000 kVA.', 'As a multiple of I_n it may fall (makers quote 5 to 15 times), but I_n grows faster: in amperes and at the same multiple, a 2000 kVA inrush is twice a 1000 kVA one.')] },
    but: T('للمحوّلات الكبيرة لا يوجد مصهر يتحمّل الاندفاع ويتّسع له الحامل.', 'For large transformers no fuse both rides inrush and fits the holder.'),
    so: T('جهازًا يقطع تيار العطل الكامل دون سلك ينصهر، فلا يحدّه حجم المصهر، ويعمل مرة بعد مرة: في قارورة مفرّغة ينطفئ القوس عند أول مرور للتيار بالصفر لأن بخار المعدن يتكثّف بسرعة.', 'A device that interrupts full fault current with no wire to melt, so no fuse size limits it, and again and again: in a vacuum bottle the arc goes out at the first current zero, because the metal vapour condenses quickly.'),
    name: T('قاطع فراغ (VCB)', 'Vacuum circuit breaker (VCB)'),
    sim: { n: 2, label: T('جرّب 2000 kVA في الشاشة 2', 'Try 2000 kVA on screen 2') },
  },
  {
    id: 'relay',
    but: T('القاطع بلا حواس: لا ينفتح إلا إذا دفع شيء مزلاج فصله.', 'A breaker has no senses: it opens only when something pushes its trip latch.'),
    so: T('جهازًا إلكترونيًا يقيس التيار ويقارنه بضبطه ويرسل أمر الفصل.', 'An electronic device that measures current, compares it with its settings and sends the trip order.'),
    name: T('مرحّل الحماية', 'Protection relay'),
  },
  {
    id: 'ct',
    check: { q: T('المرحّل مصمّم لتيار ثانوي 1 A أو 5 A وجهد بضعة فولتات (2.5 V عند 1 A لحِمل 2.5 VA). لماذا لا يوصل بالموصل مباشرة؟', 'The relay is built for a secondary current of 1 A or 5 A at a few volts (2.5 V at 1 A for a 2.5 VA burden). Why not connect it straight to the conductor?'),
      options: [o('الموصل على 13.8 kV: كل ما يوصل به يصير عليه', 'The conductor is at 13.8 kV: anything on it sits there'), o('المرحّل لا يقيس إلا التيار المستمر', 'The relay measures direct current only'), o('يمكن ذلك بمقاومة صغيرة توضع داخل الموصل نفسه', 'It can, with a small resistor placed in the conductor itself')],
      answer: 0, why: T('أي وصلة كهربائية بالموصل، حتى مقاومة صغيرة، تجعل دائرة المرحّل على 13.8 kV بلا عزل. يلزم رابط مغناطيسي معزول.', 'Any electrical link to the conductor, even a small resistor, puts the relay circuit at 13.8 kV with no insulation. An insulated magnetic link is needed.'),
      notes: [null, T('المرحّلات تقيس التيار المتردد؛ المشكلة ليست نوع التيار بل الجهد.', 'Relays measure AC; the trouble is not the kind of current but the voltage.'), T('المقاومة (الشنت) تقيس، لكنها تترك الدائرة كلها على 13.8 kV.', 'A resistor (shunt) measures, but leaves the whole circuit at 13.8 kV.')] },
    but: T('المرحّل مصمّم لتيار ثانوي 1 A أو 5 A وجهد بضعة فولتات، والموصل على 13.8 kV ويحمل في العطل آلاف الأمبيرات.', 'The relay is built for a secondary current of 1 A or 5 A at a few volts, while the conductor sits at 13.8 kV and carries thousands of amperes in a fault.'),
    so: T('حلقة حديد حول الموصل عليها ملف: تصنع نسخة صغيرة معزولة من التيار (مثلًا 1 A لكل 100 A).', 'An iron ring around the conductor with a winding on it: it makes a small, insulated copy of the current (for example 1 A for every 100 A).'),
    name: T('محوّل التيار (CT)', 'Current transformer (CT)'),
  },
  {
    id: 'idmt',
    check: { q: T('أبسط قرار: يفصل المرحّل لحظة يتجاوز التيار حدًّا واحدًا. أين ينكسر؟', 'The simplest decision: trip the instant the current exceeds one threshold. Where does it break?'),
      options: [o('لا ينكسر: الحدّ اللحظي هو الأسرع، فهو الأفضل في كل حالة', 'It does not: an instant threshold is the fastest, so always best'), o('يكون بطيئًا جدًا على الأعطال الكبيرة القريبة', 'It is too slow to clear the large faults in time'), o('لا يوجد حدّ واحد يتجاهل الاندفاع ويرى الحمل الزائد', 'No single threshold ignores inrush yet sees overload')],
      answer: 2, why: T('المنخفض يفصل على الاندفاع وعلى عطل بعد قاطع الجهد المنخفض؛ المرتفع يفوته الحمل الزائد والأعطال الصغيرة. يلزم زمن يتبع التيار.', 'Set low, it trips on inrush and on a fault just past the LV breaker; set high, it misses overload and small faults. The time must follow the current.'),
      notes: [T('اللحظي يفصل أيضًا على كل اندفاع سليم وعلى أعطال يجب أن يزيلها جهاز أقرب.', 'Instant also trips on every healthy inrush and on faults a nearer device should clear.'), T('الحدّ اللحظي هو الأسرع؛ مشكلته أنه لا يميّز السليم من العطل.', 'An instant threshold is the fastest; its trouble is that it cannot tell healthy from faulty.'), null] },
    but: T('الحدّ اللحظي المنخفض يفصل على الاندفاع وعلى عطل بعد قاطع الجهد المنخفض، والمرتفع يفوته الحمل الزائد والعطل الصغير.', 'A low instant threshold trips on inrush and on a fault just past the LV breaker; a high one misses overload and small faults.'),
    so: T('منحنى زمن عكسي: زيادة صغيرة تنتظر طويلًا وزيادة كبيرة تفصل سريعًا، مضبوطًا فوق الحمل، أبطأ من الاندفاع، وأبطأ من قاطع الجهد المنخفض على عطل بعده مباشرة.', 'An inverse-time curve: a small excess waits long, a large one trips fast, set above load, slower than inrush, and slower than the LV breaker on a fault just past it.'),
    name: T('مرحّل زيادة تيار بزمن عكسي (IDMT، 51)', 'Inverse-time overcurrent relay (IDMT, 51)'),
    sim: { n: 3, label: T('اضبطه في الشاشة 3', 'Set it on screen 3') },
  },
  {
    id: 'hs',
    but: T('حتى على المنحنى العكسي ينتظر عطل كبير على الجهد المتوسط مئات الأجزاء من الثانية.', 'Even on the inverse curve a large MV fault still waits hundreds of milliseconds.'),
    so: T('مرحلة لحظية فوق كل تيار سليم وفوق عطل الجهد المنخفض بهامش 1.3، فيُزال عطل الجهد المتوسط القريب في عشرات الأجزاء من الثانية.', 'An instantaneous stage above every healthy current and above the LV fault by a 1.3 margin, so a close MV fault clears in tens of milliseconds.'),
    name: T('مرحلة الضبط العالي I>> (50)', 'High-set stage I>> (50)'),
    sim: { n: 3, label: T('فعّلها في الشاشة 3', 'Turn it on on screen 3') },
  },
  {
    id: 'earth',
    check: { q: T('عطل أرضي عبر مقاومة، تياره أصغر من الحمل الكامل. ماذا ترى مراحل الطور؟', 'An earth fault through a resistance, smaller than full load. What do the phase stages see?'),
      options: [o('تفصل بعد زمن طويل على منحناها العكسي', 'They trip after a long time on the curve'), o('لا شيء: يبدو لها حملًا عاديًا', 'Nothing: it looks like normal load'), o('تفصل لحظيًا لأن العطل أرضي', 'They trip at once because it is an earth fault')],
      answer: 1, why: T('مراحل الطور مضبوطة فوق الحمل، فلا ترى تيارًا أصغر منه. لكن مجموع التيارات الثلاثة في الحالة السليمة صفر، والعطل الأرضي يجعله غير صفر.', 'The phase stages are set above load, so they cannot see a smaller current. But the sum of the three currents is zero when healthy, and an earth fault makes it non-zero.'),
      notes: [T('المنحنى يبدأ فوق تيار الضبط؛ تيار أصغر منه لا يبدأ العدّ أبدًا.', 'The curve starts above the setting; a smaller current never starts the timer.'), null, T('مراحل الطور لا تعرف أن العطل أرضي؛ ترى مقدار تيار كل طور فقط.', 'The phase stages do not know it is an earth fault; they see each phase\'s current only.')] },
    but: T('عطل أرضي عبر مقاومة قد يكون أصغر من الحمل الكامل، فلا تراه مراحل الطور أبدًا.', 'An earth fault through a resistance can be smaller than full load, so the phase stages never see it.'),
    so: T('عنصرًا يراقب مجموع التيارات الثلاثة 3I₀، صفر في الحالة السليمة، ويُضبط بعشرات الأمبيرات أو أقل.', 'An element that watches the sum of the three currents 3I₀, zero when healthy, set at tens of amperes or less.'),
    name: T('عنصر العطل الأرضي (50N/51N)', 'Earth-fault element (50N/51N)'),
  },
  {
    id: 'sat',
    check: { q: T('عطل كبير جدًا على الجهد المتوسط. ماذا قد يرى المرحّل من نسخة محوّل التيار؟', 'A very large MV fault. What may the relay see of the CT\'s copy?'),
      options: [o('تيارًا أكبر من الحقيقي، فيفصل أسرع', 'More than the real current, so it trips faster'), o('المقدار الصحيح نفسه، لكن متأخرًا فقط', 'The right magnitude, only delayed'), o('أقل من الحقيقي: تنهار النسخة إلى نبضات قصيرة متقطعة', 'Less than the real current: the copy collapses into pulses')],
      answer: 2, why: T('ليصنع المحوّل نسخته يحتاج جهدًا، والحديد لا يحمل إلا تدفقًا محدودًا. فوق حدّ معيّن لا يتبع الثانوي الأولي.', 'To make its copy the CT needs voltage, and iron carries only so much flux. Beyond a limit the secondary stops following the primary.'),
      notes: [T('المحوّل لا يضخّم: عند التشبّع يُفقد جزء من النسخة، لا يُضاف إليها.', 'A CT does not amplify: in saturation part of the copy is lost, not added.'), T('التأخير يحدث، لكن المقدار نفسه ينقص أيضًا: النسخة تنقطع في كل نصف دورة.', 'There is delay, but the magnitude drops too: the copy is cut off in every half cycle.'), null] },
    but: T('عند تيار كبير يحتاج المحوّل جهدًا أكبر لدفع النسخة في الحِمل، فيتشبّع الحديد وتنهار النسخة.', 'At a large current the CT needs more voltage to push its copy through the burden, so the iron saturates and the copy collapses.'),
    so: T('فئة حماية تذكر حدّ الدقة (مثلًا 5P10: خطأ لا يزيد على 5 % حتى 10 أضعاف المقنّن بالحِمل المقنّن)، وحِملًا خفيفًا، ونسبة تبقى دقيقة حتى التيار الذي يجب أن يقرأه المرحّل.', 'A protection class that states the accuracy limit (for example 5P10: error at most 5 % up to 10 times rated, at rated burden), a light burden, and a ratio that stays accurate up to the current the relay must read.'),
    name: T('فئة الدقة و ALF', 'Accuracy class and ALF'),
    sim: { n: 4, label: T('شاهد التشبّع في الشاشة 4', 'See saturation on screen 4') },
  },
  {
    id: 'self',
    but: T('المرحّل حاسوب: بلا طاقة لا حماية. والبطارية في RMU بعيدة قد تموت بصمت.', 'The relay is a computer: no power, no protection. A battery in a remote RMU can die silently.'),
    so: T('مرحّلًا يأخذ طاقته من تيار محوّل التيار نفسه، فيعمل ما دام التيار يمرّ.', 'A relay that takes its energy from the CT current itself, so it works whenever current flows.'),
    name: T('مرحّل ذاتي التغذية', 'Self-powered relay'),
  },
  {
    id: 'dual',
    but: T('المرحّل ذاتي التغذية يحتاج حدًّا أدنى من التيار ليستيقظ: مع نسبة كبيرة وعطل أرضي صغير يبقى نائمًا، وبلا حمل لا يقيس ولا يتصل بمركز التحكم.', 'A self-powered relay needs a minimum current to wake: with a large ratio and a small earth fault it stays asleep, and with no load it neither measures nor talks to the control room.'),
    so: T('تغذية مزدوجة: من تيار مستمر ما دام سليمًا، ومن محوّل التيار إن انقطع.', 'Dual power: from DC while it is healthy, from the CT when it is lost.'),
    name: T('مرحّل مزدوج التغذية', 'Dual-powered relay'),
    sim: { n: 4, label: T('جرّب النسبة والاستيقاظ في الشاشة 4', 'Try the ratio and wake-up on screen 4') },
  },
  {
    id: 'trip',
    but: T('ملف فصل القاطع العادي يحتاج طاقة التيار المستمر أيضًا؛ إذا انقطع لم يبقَ للمرحّل إلا نبضة صغيرة مخزّنة من محوّل التيار.', 'The breaker\'s normal trip coil needs DC energy too; when it is lost the relay has only a small pulse stored from the CT.'),
    so: T('مُشغِّل فصل منخفض الطاقة يعمل بنبضة المكثّف، بجانب ملف الفصل: طريقان للفصل، فينفتح القاطع وإن فشل أحدهما.', 'A low-energy trip actuator fired by the capacitor pulse, beside the trip coil: two trip paths, so the breaker opens even if one fails.'),
    name: T('طريقا الفصل', 'Two trip paths'),
  },
  {
    id: 'grade',
    check: { q: T('مرحّل المغذّي في المحطة يرى العطل نفسه. كيف يجب أن يكون؟', 'The feeder relay at the station sees the same fault. How must it be?'),
      options: [o('أسرع من مرحّل التفرّع، ليحمي الكابل أولًا', 'Faster than the tee-off relay, to guard the cable'), o('أبطأ منه بهامش ثابت عند كل تيار', 'Slower than it by a margin at every current'), o('أبطأ منه عند أقصى تيار عطل فقط، لا عند غيره', 'Slower than it at the maximum fault only, not elsewhere')],
      answer: 1, why: T('إن كان المغذّي أسرع، أو أبطأ بفارق أقل من الهامش، انقطع الشارع كله على عطل محوّل واحد.', 'If the feeder is faster, or slower by less than the margin, the whole street goes dark for one transformer\'s fault.'),
      notes: [T('الكابل له حمايته من المغذّي نفسه، لكن على عطل المحوّل يجب أن يفصل الأقرب أولًا.', 'The cable is guarded by the feeder too, but on a transformer fault the nearest device must trip first.'), null, T('إذا اختلف شكل المنحنيين قد يضيق الهامش عند تيار متوسط: يُفحص المدى كله (مختبر IDMT).', 'When the curve shapes differ the margin can shrink at a mid current: check the whole range (IDMT lab).')] },
    but: T('مرحّل المغذّي يرى العطل نفسه؛ إن كان أسرع أو قريبًا جدًا فصل الشارع كله.', 'The feeder relay sees the same fault; if it is faster, or too close, it cuts the whole street.'),
    so: T('تنسيقًا: يبقى مرحّل المغذّي أبطأ بهامش (0.3 s، قيمة نموذجية) عند كل تيار حتى أقصى عطل عند RMU.', 'Grading: the feeder relay stays slower by a margin (0.3 s, a typical value) at every current up to the maximum fault at the RMU.'),
    name: T('هامش التنسيق', 'Grading margin'),
    sim: { n: 3, label: T('اضبط المغذّي في الشاشة 3', 'Set the feeder on screen 3') },
  },
];

/** «تحقّق» MCQ (tprot.chain): the reasons, options of similar length (review I-5). */
export const QA: QuizItem = {
  id: 'qa', stem: T('محوّل 2000 kVA على 13.8 kV. لماذا يُحمى بقاطع ومرحّل لا بمصاهر؟', 'A 2000 kVA transformer at 13.8 kV. Why is it protected by a breaker and relay, not fuses?'),
  enStem: 'A 2000 kVA transformer at 13.8 kV. Why is it protected by a breaker and relay, not fuses?',
  options: [
    { id: 'a', text: T('لأن المصاهر لا تقطع تيارات العطل الكبيرة', 'Because fuses cannot break large fault currents') },
    { id: 'b', text: T('لأن المصهر الذي يتحمّل اندفاعه لا يتّسع له الحامل', 'Because a fuse that rides its inrush does not fit the holder') },
    { id: 'c', text: T('لأن القاطع والمرحّل أرخص من ثلاثة مصاهر', 'Because a breaker and relay cost less than three fuses') },
    { id: 'd', text: T('لأن المرحّل يعمل دون محوّل تيار في هذه القدرة', 'Because at this rating a relay needs no CT') },
  ],
  answer: 'b',
  wrong: {
    a: T('المصاهر المحدِّدة للتيار تقطع أعطالًا كبيرة جدًا، أسرع من القاطع. المشكلة في الاندفاع والحجم.', 'Current-limiting fuses break very large faults, faster than a breaker. The trouble is inrush and size.'),
    c: T('ليس الثمن هو السبب؛ القاطع والمرحّل ومحوّلات التيار أغلى من مجموعة المفتاح والمصهر.', 'Cost is not the reason; a breaker, relay and CTs cost more than a fuse-switch.'),
    d: T('المرحّل لا يعمل دون محوّل تيار في أي قدرة: هو عينه على التيار.', 'A relay never works without a CT: it is its eye on the current.'),
  },
  solution: T('في هذا المختبر لا يتحمّل أي مصهر حتى 100 A اندفاع محوّل 2000 kVA، والمصنّعون يحدّون مجموعة المفتاح والمصهر بين 1600 و 2000 kVA حسب المصنّع ويوصون بقاطع ومرحّل فوق ذلك. والمرحّل يُضبط فوق الاندفاع ويرى العطل الأرضي الصغير.', 'In this lab no fuse up to 100 A rides through a 2000 kVA inrush, and makers limit a fuse-switch to 1600-2000 kVA, by maker, and recommend a breaker with relay above that. The relay is also set above inrush and sees a small earth fault.'),
};
