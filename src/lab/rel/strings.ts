import type { Text, QuizItem } from '../kit/teach';
import type { ButSoStep } from '../kit/ButSoChain';

/**
 * Reliability and FLISR lab text (docs/labs/rel.md; terms docs/terms.md §B6). Western digits, Latin units and site
 * names (A1, CB-A, NOP); «بالـ» + no-break space + unit. Safety wording is generic: it never replaces the operator's rules.
 */
const T = (ar: string, en: string): Text => ({ ar, en });
const NB = ' ';
const in_ = (u: string) => `بالـ${NB}${u}`;

export const S = {
  title: T('الموثوقية واستعادة التغذية', 'Reliability and\u00a0restoration' /* no-break space: «and restoration» wraps together, no orphan (D-093) */),
  scrL: T('الشاشة', 'Screen'),
  scr: [T('عطل واحد: من ينقطع وكم', 'One fault: who is off, for how long'), T('سنة من الأعطال: SAIDI و SAIFI', 'A year of faults: SAIDI and SAIFI'), T('منطق FLISR على الحلقة', 'FLISR logic on the ring')],
  predict: T('توقّع أولًا: أجب عن الأسئلة التالية بما تعرفه، ثم تنفتح أدوات التجربة لتتحقق بنفسك.', 'Predict first: answer the questions below from what you know, then the controls open so you can check yourself.'),
  locked: T('أدوات التجربة والقراءات تظهر بعد أن تجيب عن كل سؤال أعلاه، صحيحًا كان الجواب أو خاطئًا.', 'The controls and readouts appear once you have answered every question above, right or wrong.'),
  ringIntro: T('حلقة مفتوحة على نمط اللعبة: 7 وحدات RMU بين محطتي التحويل A و B، ونقطة الفتح الطبيعية (NOP) عند A4. المغذّي A يغذّي A1 إلى A4، والمغذّي B يغذّي B1 إلى B3. الأرقام تحت كل وحدة عدد مشتركيها.', 'An open ring laid out as in the game: 7 RMUs between grid stations A and B, with the normally open point (NOP) at A4. Feeder A supplies A1 to A4 and feeder B supplies B1 to B3. The number under each RMU is its customers.'),
  ringData: T('المشتركون والأحمال قيم توضيحية للتمرين، ليست بيانات SEC.', 'Customers and loads are illustrative values for the exercise, not SEC data.'),
  diag: T('مخطط الحلقة', 'Ring diagram'),
  lgOn: T('مغذّى', 'supplied'), lgOff: T('منقطع', 'off'), lgFlag: T('مؤشر مرور العطل أشّر', 'FPI flagged'), lgOpen: T('مفتاح مفتوح', 'open switch'),
  // screen 1
  intro1: T('ليلًا يقع عطل دائم في الكابل بين A2 و A3. اتبع ما يحدث للمشتركين من لحظة العطل حتى تعود التغذية.', 'At night a permanent fault hits the cable between A2 and A3. Follow what happens to the customers from the moment of the fault until supply is back.'),
  c1: T('عند وقوع العطل يفصل قاطع المغذّي A. من ينقطع عنه التيار أولًا؟', 'When the fault happens, feeder A\'s breaker trips. Who loses supply at first?'),
  c1o: [T('مشتركو A3 وحدها، بعد العطل', 'only A3\'s customers, after the fault'), T('مشتركو A2 و A3 على طرفي الكابل', 'the customers of A2 and A3, at the two ends of the cable'), T('كل مشتركي المغذّي A: من A1 إلى A4', 'every customer on feeder A: A1 to A4'), T('الحلقة كلها: المغذّيان A و B', 'the whole ring: feeders A and B')],
  c1w: {
    a: T('الجهاز الذي يفصل هو قاطع المغذّي في المحطة، فينقطع كل ما خلفه، لا ما بعد العطل فقط.', 'The device that opens is the feeder breaker at the grid station, so everything behind it goes off, not only what lies past the fault.'),
    b: T('مفاتيح RMU لا تقطع تيار العطل؛ يفصل القاطع في المحطة فينقطع المغذّي كله.', 'RMU switches cannot break fault current; the breaker at the grid station opens, so the whole feeder goes off.'),
    d: T('نقطة الفتح الطبيعية مفتوحة، فالمغذّي B منفصل ولا يرى العطل.', 'The normally open point is open, so feeder B is separate and does not see the fault.'),
  },
  c1s: T('قاطع المغذّي A في المحطة هو الجهاز الوحيد على المغذّي الذي يقطع تيار العطل؛ مفاتيح RMU مفاتيح حمل. فيفصل فينقطع A1 و A2 و A3 و A4 معًا (320 مشتركًا). المغذّي B لا يتأثر لأن نقطة الفتح مفتوحة.', 'Feeder A\'s breaker at the grid station is the only device on the feeder that breaks fault current; the RMU switches are load-break switches. It trips, and A1, A2, A3 and A4 all go off together (320 customers). Feeder B is not affected because the open point is open.'),
  c2: T(`في الاستعادة اليدوية عاد A1 و A2 (200 مشترك) بعد 60 دقيقة، وعاد A3 و A4 (120 مشتركًا) بعد 77 دقيقة. احسب دقائق انقطاع المشتركين ${in_('customer·min')}.`, 'With manual restoration A1 and A2 (200 customers) came back after 60 min, and A3 and A4 (120 customers) after 77 min. Compute the customer minutes lost in customer·min.'),
  w01: T('جعلت الجميع ينتظر آخر خطوة؛ كل مجموعة تُحسب بزمن عودتها.', 'You made everyone wait for the last step; each group counts with its own restoration time.'),
  w02: T('جعلت الجميع يعود مع الخطوة الأولى؛ A3 و A4 انتظرا 77 دقيقة.', 'You brought everyone back with the first step; A3 and A4 waited 77 min.'),
  w03: T('حسبت مرحلة واحدة فقط؛ الدقائق تُجمع على كل مراحل الاستعادة.', 'You counted one stage only; the minutes add up over every restoration stage.'),
  w04: T('أخذت متوسط الزمنين دون وزن؛ المجموعة الأكبر تزن أكثر: Σ N·t.', 'You took the plain average of the two times; the larger group weighs more: Σ N·t.'),
  c2s: T('200 × 60 + 120 × 77 = 12000 + 9240 = 21240 customer·min.', '200 × 60 + 120 × 77 = 12000 + 9240 = 21240 customer·min.'),
  c3: T('لو أعاد نظام FLISR الآلي التغذية لكل الوحدات السليمة في أقل من دقيقة، كيف يُحسب هذا العطل في SAIFI حسب IEEE 1366؟', 'If automatic FLISR brought every healthy RMU back in under a minute, how does this fault count in SAIFI under IEEE 1366?'),
  c3o: [T('كما في الاستعادة اليدوية: 320 انقطاعًا', 'the same as manual restoration: 320 interruptions'), T('لا يدخل SAIFI: الانقطاع لحظي ويُعدّ في MAIFI', 'it does not enter SAIFI: the interruption is momentary and counts in MAIFI'), T('يدخل SAIFI بنسبة زمن الانقطاع', 'it enters SAIFI in proportion to the outage time')],
  c3w: {
    a: T('IEEE 1366 يعدّ في SAIFI الانقطاعات المستمرة فقط (أطول من 5 دقائق).', 'IEEE 1366 counts only sustained interruptions (longer than 5 min) in SAIFI.'),
    c: T('SAIFI يعدّ المشتركين المنقطعين ولا يزن بالزمن؛ الزمن في SAIDI.', 'SAIFI counts interrupted customers and does not weigh by time; time is in SAIDI.'),
  },
  c3s: T('أقل من 5 دقائق انقطاع لحظي: يدخل MAIFI لا SAIFI ولا SAIDI. ولهذا يخفض FLISR الآلي SAIFI أيضًا.', 'Under 5 min is a momentary interruption: it enters MAIFI, not SAIFI or SAIDI. That is why automatic FLISR also lowers SAIFI.'),
  modeL: T('طريقة الاستعادة', 'Restoration method'),
  mode: { manual: T('يدوي بفريق', 'manual, by crew'), remote: T('تحكم عن بُعد', 'remote switching'), auto: T('FLISR آلي', 'automatic FLISR') },
  modeShort: { manual: T('يدوي', 'manual'), remote: T('عن بُعد', 'remote'), auto: T('آلي', 'FLISR') },
  modeNote: {
    manual: T('فريق يتحرك من المركز، يقرأ مؤشرات مرور العطل وحدةً وحدة، ويشغّل المفاتيح بيده؛ مركز التحكم يعيد إغلاق القاطع عن بُعد.', 'A crew drives out, reads the FPIs one RMU at a time and operates the switches by hand; the control centre recloses the breaker remotely.'),
    remote: T('المشغّل في مركز التحكم يرى المؤشرات عن بُعد ويشغّل كل مفتاح بأمر «اختر ثم نفّذ» ويتحقق منه؛ الخطوات نفسها، بلا طريق.', 'The operator in the control centre reads the FPIs remotely and operates each switch by select-before-execute, checking each step; the same steps, no driving.'),
    auto: T('منطق آلي ينفّذ الخطوات نفسها خلال ثوانٍ، ضمن الحدود التي ضبطها المشغّل، ثم يبلّغه بما فعل.', 'Automatic logic carries out the same steps within seconds, inside the limits the operator set, then reports what it did.'),
  },
  timesNote: T('الأزمنة افتراضية للتمرين: زمن تحرك الفريق والتشغيل اليدوي وقراءة المؤشر هي قيم اللعبة، وزمنا الآلي والتحكم عن بُعد داخل المدى المنشور.', 'Times are assumptions for the exercise: crew dispatch, manual operation and FPI reading are the game\'s values; the automatic and remote times sit inside the published ranges.'),
  tlTitle: T('مدة انقطاع كل وحدة', 'How long each RMU was off'),
  tlX: T('(min) الزمن بعد العطل', 'Time after the fault (min)'),
  tl5: T('5 دقائق', '5 min'),
  faultOn: T('العطل في', 'fault on'),
  stepLater: T('(تظهر هذه الخطوة بعد أن تجيب عن أسئلة الشاشة 3)', '(this step appears once you have answered the questions of screen 3)'),
  later: T('يظهر هذا الجزء بعد أن تجيب عن أسئلة الشاشة {n} في «جرّب».', 'This part appears once you have answered the questions of screen {n} in «Try».'),
  ofgemLater: T('ملاحظة Ofgem تظهر هنا بعد أن تجيب عن سؤال «تحقّق» عن الانقطاع لمدة 4 دقائق.', 'The Ofgem note appears here once you have answered the «Check» question on the 4-minute interruption.'),
  steps: T('الخطوات', 'Steps'),
  ciL: T('انقطاعات مستمرة (> 5 min)', 'Sustained interruptions (> 5 min)'),
  cmiL: T('دقائق الانقطاع المستمر', 'Sustained customer minutes'),
  saidiPart: T('نصيب SAIDI (600 مشترك)', 'SAIDI share (600 customers)'),
  mciL: T('انقطاعات لحظية', 'Momentary interruptions'),
  ensL: T('الطاقة غير المغذّاة ENS', 'Energy not supplied ENS'),
  autoNote: T('مع FLISR الآلي لا يبقى انقطاع مستمر، لكن 320 مشتركًا رأوا انقطاعًا قصيرًا يُعدّ في MAIFI.', 'With automatic FLISR no sustained interruption is left, but 320 customers saw a short one, counted in MAIFI.'),
  // screen 2
  intro2: T('سنة توضيحية على الحلقة نفسها: ستة أحداث، منها أربعة أعطال كابلات على المغذّيين، وعطل على كابل نقطة الفتح، ومحوّل يفصله مصهره. اختر طريقة الاستعادة، وأضف أو أزل قاطعًا محميًا في منتصف كل مغذٍّ.', 'An illustrative year on the same ring: six events, four cable faults on both feeders, one fault on the NOP cable and one transformer cleared by its fuse. Choose the restoration method, and add or remove a protected breaker half-way along each feeder.'),
  c4: T('مع التحكم عن بُعد، نضيف قاطعًا محميًا بعد الوحدة الثانية من كل مغذٍّ: العطل بعده يفصله هو وحده. أيّ مؤشر ينخفض بوضوح؟', 'With remote switching, we add a protected breaker after the second RMU of each feeder: a fault beyond it trips that breaker alone. Which index falls clearly?'),
  c4o: [T('SAIFI: مشتركو ما قبل القاطع لا ينقطعون عند العطل بعده', 'SAIFI: customers before the breaker are not interrupted by a fault beyond it'), T('SAIDI وحده: عدد الانقطاعات لا يتغيّر', 'SAIDI only: the number of interruptions does not change'), T('لا شيء: عدد الأعطال هو نفسه', 'nothing: the number of faults is the same')],
  c4w: {
    b: T('SAIFI يعدّ المشتركين المنقطعين لا الأعطال؛ القاطع يُبقي من قبله في الخدمة.', 'SAIFI counts interrupted customers, not faults; the breaker keeps those before it in service.'),
    c: T('عدد الأعطال لا يتغيّر، لكن عدد المشتركين الذين يراهم كل عطل يقل.', 'The number of faults stays, but each fault reaches fewer customers.'),
  },
  c4s: T('القاطع الإضافي يقسم المغذّي: العطل بعده لا يقطع ما قبله. ينخفض SAIFI من 2.73 إلى 1.73 (−37 %)، أما SAIDI فينخفض 6.3 % فقط، لأن زمن الاستعادة لم يتغيّر.', 'The extra breaker splits the feeder: a fault beyond it does not interrupt what lies before it. SAIFI falls from 2.73 to 1.73 (−37 %), SAIDI only by 6.3 %, because the restoration time did not change.'),
  c5: T(`في سنة التحكم عن بُعد بلا قاطع إضافي بلغت الانقطاعات المستمرة 86360 customer·min، وبلغت انقطاعات المشتركين 1640، والحلقة تخدم 600 مشترك. احسب SAIDI ${in_('min')}.`, 'In the remote-switching year without the extra breaker, sustained interruptions came to 86360 customer·min and 1640 customer interruptions; the ring serves 600 customers. Compute SAIDI in min.'),
  w05: T('قسمت على المشتركين المنقطعين؛ هذا CAIDI. SAIDI يُقسم على كل المشتركين المخدومين.', 'You divided by the customers interrupted; that is CAIDI. SAIDI divides by all customers served.'),
  w06: T('هذا SAIFI (انقطاعات لكل مشترك)، لا دقائق.', 'That is SAIFI (interruptions per customer), not minutes.'),
  w07: T('قسمت على عدد الأحداث أيضًا؛ SAIDI مجموع السنة لكل مشترك.', 'You also divided by the number of events; SAIDI is the year\'s total per customer.'),
  c5s: T('SAIDI = 86360 / 600 = 143.9 min؛ و SAIFI = 1640 / 600 = 2.73؛ و CAIDI = 86360 / 1640 = 52.7 min.', 'SAIDI = 86360 / 600 = 143.9 min; SAIFI = 1640 / 600 = 2.73; CAIDI = 86360 / 1640 = 52.7 min.'),
  c6: T('ننتقل من التحكم عن بُعد إلى FLISR الآلي (بلا قاطع إضافي). ينخفض SAIFI و SAIDI. ماذا يحدث لـ CAIDI؟', 'We move from remote switching to automatic FLISR (no extra breaker). SAIFI and SAIDI fall. What happens to CAIDI?'),
  c6o: [T('ينخفض معهما، فالخدمة تحسّنت', 'it falls with them, since service improved'), T('يرتفع: الانقطاعات القصيرة صارت لحظية وخرجت من المتوسط، وبقيت الطويلة', 'it rises: the short interruptions became momentary and left the average, the long ones stayed'), T('لا يتغيّر، فهو لا يتأثر بطريقة الاستعادة', 'it does not change; it does not depend on the restoration method')],
  c6w: {
    a: T('CAIDI متوسط مدة الانقطاع المستمر لكل مشترك منقطع؛ إذا خرجت الانقطاعات القصيرة من العدّ ارتفع المتوسط.', 'CAIDI is the average sustained outage per interrupted customer; when the short ones leave the count, the average rises.'),
    c: T('CAIDI = SAIDI/SAIFI، وكلاهما يتغيّر بطريقة الاستعادة لكن بنسب مختلفة.', 'CAIDI = SAIDI/SAIFI, and both change with the restoration method, by different amounts.'),
  },
  c6s: T('SAIFI ينخفض من 2.73 إلى 0.40 و SAIDI من 143.9 إلى 120 min، فيرتفع CAIDI من 52.7 إلى 300 min. ارتفاع CAIDI هنا لا يعني خدمة أسوأ.', 'SAIFI falls from 2.73 to 0.40 and SAIDI from 143.9 to 120 min, so CAIDI rises from 52.7 to 300 min. A higher CAIDI here does not mean worse service.'),
  mbL: T('قاطع محمي في منتصف كل مغذٍّ', 'Protected breaker half-way along each feeder'),
  mbOff: T('بلا قاطع إضافي', 'no extra breaker'), mbOn: T('بقاطع بعد الوحدة الثانية', 'breaker after the 2nd RMU'),
  saifiT: T('SAIFI لكل طريقة استعادة', 'SAIFI by restoration method'), saidiT: T('SAIDI لكل طريقة استعادة', 'SAIDI by restoration method'),
  saifiY: T('انقطاع لكل مشترك', 'interruptions per customer'), saidiY: T('(min) دقائق لكل مشترك', 'minutes per customer (min)'),
  barNo: T('بلا قاطع إضافي', 'no extra breaker'), barMb: T('بقاطع إضافي', 'with the extra breaker'),
  saidiL: T('SAIDI (min)', 'SAIDI (min)'), saifiL: T('SAIFI', 'SAIFI'), caidiL: T('CAIDI (min)', 'CAIDI (min)'), maifiL: T('MAIFI', 'MAIFI'), ensYL: T('ENS (MWh)', 'ENS (MWh)'),
  yearTable: T('أحداث السنة', 'The year\'s events'),
  thEvent: T('الحدث', 'Event'), thCi: T('انقطاعات مستمرة', 'Sust.'), thCiFull: T('انقطاعات مستمرة', 'Sustained interruptions'), thMciFull: T('انقطاعات لحظية', 'Momentary interruptions'), thMci: T('لحظية', 'Mom.'),
  ev: [
    T('كابل A2-A3، ليلًا', 'Cable A2-A3, night'), T('كابل A1-A2، ذروة الصيف', 'Cable A1-A2, summer peak'), T('كابل B2-B1، ليلًا', 'Cable B2-B1, night'),
    T('كابل A4-B3 (نقطة الفتح)، ذروة', 'Cable A4-B3 (NOP cable), peak'), T('محوّل B2، فصله المصهر (240 min)', 'B2 transformer, fuse blown (240 min)'), T('كابل A3-A4، ذروة', 'Cable A3-A4, peak'),
  ],
  yearLater: T('جدول أحداث السنة مع FLISR الآلي يظهر بعد أن تجيب عن أسئلة الشاشة 3، لأنه يكشف إحدى إجاباتها.', 'The year\'s events under automatic FLISR appear after you answer screen 3\'s questions, because the table gives one of its answers away.'),
  yearNote: T('مع FLISR الآلي يبقى في SAIFI حدثان: المحوّل (لا يساعده تبديل الحلقة) ووحدة A2 في الذروة، لأن المغذّي B لا يحملها.', 'With automatic FLISR two events stay in SAIFI: the transformer (ring switching cannot help it) and A2 at the peak, because feeder B cannot carry it.'),
  // screen 3
  intro3: T('ذروة الصيف، عطل في أحد كابلات المغذّي A، وفصل قاطع المغذّي A. على هذه الحلقة كل RMU مؤتمتة بمؤشرات مرور عطل ثلاثية الأطوار، و FLISR (تحديد موقع العطل وعزله واستعادة التغذية) يعمل في ثلاث مراحل: تحديد موقع العطل، وعزله، ثم استعادة التغذية.', 'Summer peak, a fault on one of feeder A\'s cables, and feeder A\'s breaker has tripped. On this ring every RMU is automated with three-phase FPIs, and FLISR works in three stages: locate the fault, isolate it, then restore supply.'),
  c7: T('أشّر مؤشر مرور العطل في A1، ولم يؤشّر في A2 و A3 و A4. أين العطل؟', 'The FPI at A1 has flagged; those at A2, A3 and A4 have not. Where is the fault?'),
  c7o: [T('داخل A1، فمؤشرها هو الذي أشّر', 'inside A1, since its FPI is the one that flagged'), T('في الكابل بين A1 و A2', 'on the cable between A1 and A2'), T('في الكابل بين القاطع و A1', 'on the cable between the breaker and A1'), T('في الكابل بين A2 و A3', 'on the cable between A2 and A3')],
  c7w: {
    a: T('المؤشر يقول إن تيار العطل مرّ خلاله إلى ما بعده، لا إن العطل فيه.', 'A flag says fault current passed through it on its way further on, not that the fault is inside it.'),
    c: T('لو كان العطل قبل A1 لما مرّ تيار العطل خلال A1.', 'If the fault were before A1, no fault current would have passed through A1.'),
    d: T('لو كان العطل بعد A2 لمرّ تياره خلال A2 أيضًا فأشّر مؤشرها.', 'If the fault were beyond A2, its current would also have passed through A2 and flagged it.'),
  },
  c7s: T('تيار العطل يمرّ في كل مؤشر بين القاطع والعطل. آخر مؤشر أشّر A1 وأول مؤشر لم يؤشّر A2، فالعطل بينهما.', 'Fault current passes every FPI between the breaker and the fault. The last flagged FPI is A1 and the first unflagged is A2, so the fault lies between them.'),
  c8: T('فُتح مفتاح A1 (نحو A2) ومفتاح A2 (نحو A1)، فصار الكابل المعطوب معزولًا. كيف تعود التغذية لمشتركي A1؟', 'A1\'s switch towards A2 and A2\'s switch towards A1 are open, so the faulted cable is isolated. How does supply return to A1\'s customers?'),
  c8o: [T('بإعادة إغلاق قاطع المغذّي A في المحطة', 'by reclosing feeder A\'s breaker at the grid station'), T('بإغلاق نقطة الفتح الطبيعية عند A4', 'by closing the normally open point at A4'), T('بإغلاق مفتاح A1 نحو A2 من جديد', 'by closing A1\'s switch towards A2 again')],
  c8w: {
    b: T('نقطة الفتح تغذّي من A4 إلى A2 فقط؛ مفتاح A2 المفتوح يفصل A1 عنها.', 'The open point feeds from A4 back to A2 only; A2\'s open switch separates A1 from it.'),
    c: T('هذا يعيد الجهد إلى الكابل المعطوب؛ لا يُغلق على عطل معزول.', 'That puts voltage back on the faulted cable; an isolated fault is never closed onto.'),
  },
  c8s: T('A1 بين القاطع والعطل المعزول، فيعود بإعادة إغلاق القاطع؛ الكابل المعطوب لم يعد متصلًا. هذه «استعادة ما قبل العطل».', 'A1 lies between the breaker and the isolated fault, so it returns when the breaker recloses; the faulted cable is no longer connected. This is "upstream restoration".'),
  c9: T(`المغذّي B يحمل 170 A في الذروة، والوحدات A2 و A3 و A4 تأخذ 60 و 30 و 45 A. لو أُغلقت نقطة الفتح لتغذيتها كلها، كم يصير تيار رأس المغذّي B ${in_('A')}؟`, 'Feeder B carries 170 A at the peak, and A2, A3 and A4 take 60, 30 and 45 A. If the open point closed to supply all three, what current would flow at the head of feeder B in A?'),
  w08: T('هذا ما يُنقل فقط؛ المغذّي B يحمل حمله أيضًا.', 'That is only the transferred load; feeder B still carries its own.'),
  w09: T('أضفت A1 أيضًا؛ A1 عاد من القاطع A.', 'You added A1 too; A1 came back from breaker A.'),
  w10: T('هذا حمل المغذّي B قبل النقل.', 'That is feeder B\'s load before the transfer.'),
  c9s: T('170 + 60 + 30 + 45 = 305 A.', '170 + 60 + 30 + 45 = 305 A.'),
  c10: T('حدّ كابل المغذّي B هو 300 A. ماذا يفعل FLISR؟', 'Feeder B\'s cable is rated 300 A. What does FLISR do?'),
  c10o: [T('يغلق نقطة الفتح على أي حال؛ زيادة 2 % مقبولة', 'closes the open point anyway; 2 % over is acceptable'), T('يعيد A3 و A4 فقط: يفتح مفتاح A3 نحو A2 ويترك A2 منقطعة، ويبلّغ المشغّل', 'restores A3 and A4 only: opens A3\'s switch towards A2, leaves A2 off and reports to the operator'), T('لا يعيد أحدًا من الثلاثة حتى يُصلح الكابل', 'restores none of the three until the cable is repaired'), T('يعيد إغلاق القاطع A ليغذّي A2 عبر الكابل', 'recloses breaker A to feed A2 through the cable')],
  c10w: {
    a: T('المنطق الآلي لا يتجاوز الحد الذي ضُبط له. أي تحميل زائد مؤقت قرار للمشغّل بمعرفة تحمّل الكابل، لا للمنطق الآلي.', 'Automatic logic never exceeds the limit it was set. Any temporary overload is the operator\'s decision, made with the cable\'s capability in hand, not the automatic logic\'s.'),
    c: T('ليس الأمر كل شيء أو لا شيء: ما يتسع له المغذّي B يعود الآن.', 'It is not all or nothing: what feeder B can carry comes back now.'),
    d: T('A2 معزولة عن القاطع بالكابل المعطوب؛ الإغلاق عليه يعيد العطل.', 'A2 is cut off from the breaker by the faulted cable; closing onto it brings the fault back.'),
  },
  c10s: T('A3 و A4 معًا 75 A، فيصير المغذّي B عند 245 A. وتبقى A2 (120 مشتركًا) منقطعة حتى الإصلاح أو حتى ينخفض الحمل ويقرر المشغّل.', 'A3 and A4 together take 75 A, so feeder B ends at 245 A. A2 (120 customers) stays off until the repair, or until the load falls and the operator decides.'),
  faultL: T('موقع العطل', 'Fault location'),
  levelL: T('الحمل', 'Load'), night: T('ليلًا (62 % من الذروة)', 'night (62 % of peak)'), peak: T('ذروة الصيف', 'summer peak'),
  stageL: T('المرحلة', 'Stage'),
  stage: [T('قبل العطل', 'Before the fault'), T('فصل القاطع', 'Breaker trips'), T('تحديد الموقع', 'Locate'), T('العزل', 'Isolate'), T('استعادة ما قبل العطل', 'Restore upstream'), T('استعادة ما بعده', 'Restore downstream')],
  next: T('المرحلة التالية', 'Next stage'), reset: T('من البداية', 'Start again'),
  otherL: T('تيار رأس المغذّي الآخر', 'Head current of the other feeder'),
  ifAllL: T('لو نُقل كل ما بعد العطل', 'If everything past the fault moved'),
  ratingL: T('حدّ الكابل', 'Cable rating'),
  offNowL: T('مشتركون منقطعون الآن', 'Customers off now'),
  st: {
    0: T('الحلقة في وضعها الطبيعي؛ نقطة الفتح عند A4 مفتوحة.', 'The ring is in its normal state; the open point at A4 is open.'),
    1: T('فصل القاطع عند وقوع العطل، فانقطع كل ما خلفه على المغذّي.', 'The breaker tripped on the fault, so everything behind it on the feeder is off.'),
    2: T('المؤشرات من القاطع حتى العطل أشّرت، وما بعده لم يؤشّر: العطل بين آخر مؤشر أشّر وأول مؤشر لم يؤشّر.', 'The FPIs from the breaker up to the fault have flagged, those beyond it have not: the fault lies between the last flagged and the first unflagged.'),
    3: T('فُتح المفتاحان على طرفي الكابل المعطوب، فصار معزولًا.', 'The switches at both ends of the faulted cable are open, so it is isolated.'),
    4: T('أُعيد إغلاق القاطع، فعاد ما بين القاطع والعطل.', 'The breaker reclosed, so everything between it and the fault is back.'),
    5: T('فُحصت سعة المغذّي الآخر، ثم أُغلقت نقطة الفتح لما يتسع له.', 'The other feeder\'s capacity was checked, then the open point closed for what it can carry.'),
  },
  noUp: T('لا يوجد ما يُستعاد من القاطع: العطل مباشرة بعده.', 'Nothing to restore from the breaker: the fault is right after it.'),
  shedNote: T('المغذّي الآخر لا يحمل كل ما بعد العطل، ففُتح مفتاح إضافي وبقي جزء منقطعًا حتى الإصلاح.', 'The other feeder cannot carry everything past the fault, so one more switch was opened and part stays off until the repair.'),
  safe3: T('بعد FLISR يبقى الكابل المعطوب معزولًا فقط. قبل أي عمل عليه: عزل مؤكد وقفل، والتحقق من انعدام الجهد، والتأريض من الطرفين، وتصريح عمل من مهندس التحكم، حسب قواعد المشغّل.', 'After FLISR the faulted cable is only isolated. Before any work on it: confirmed isolation and locking, proving dead, earthing at both ends, and a permit to work from the control engineer, under the operator\'s rules.'),
  // understand
  // «افهم» prose, one entry per paragraph; each topic's paragraphs wait for its screen (D-101)
  u: [
    T('عند عطل في مغذٍّ كابلي يفصل قاطع المغذّي في المحطة، فينقطع كل مشتركي المغذّي معًا. ثم تعود التغذية على مراحل، كل مجموعة من المشتركين N_i بعد زمنها r_i، فتُجمع دقائق الانقطاع على كل المراحل: Σ N_i·r_i.', 'When a cable feeder faults, the feeder breaker at the grid station trips and every customer on the feeder goes off together. Supply then returns in stages, each group of N_i customers after its own time r_i, so the customer minutes add up over every stage: Σ N_i·r_i.'),
    T('يعدّ IEEE 1366 الانقطاع مستمرًا إذا زاد على t_s = 5 min؛ وما دونه انقطاع لحظي لا يدخل SAIDI ولا SAIFI، ويُعدّ في MAIFI. والطاقة غير المغذّاة ENS تجمع ما لم يصل إلى كل مجموعة: حملها P_i في مدة انقطاعها r_i.', 'IEEE 1366 counts an interruption as sustained when it lasts more than t_s = 5 min; a shorter one is momentary, enters neither SAIDI nor SAIFI, and counts in MAIFI. The energy not supplied ENS adds up what each group did not receive: its load P_i over its time r_i.'),
    T('على سنة كاملة تُقسم المجاميع على N_T، كل المشتركين المخدومين لا المنقطعين فقط: SAIDI دقائق لكل مشترك، و SAIFI انقطاعات لكل مشترك، و CAIDI = SAIDI/SAIFI متوسط مدة الانقطاع لمن انقطع.', 'Over a whole year the sums are divided by N_T, every customer served, not only those interrupted: SAIDI is minutes per customer, SAIFI interruptions per customer, and CAIDI = SAIDI/SAIFI the average interruption time of those interrupted.'),
    T('تقسيم المغذّي بقاطع محمي إضافي يقلل عدد من يراه كل عطل، فينخفض SAIFI. واستعادة أسرع تقلل الدقائق، فينخفض SAIDI. و FLISR الآلي تحت t_s يحوّل الانقطاعات إلى لحظية فينخفض SAIFI كذلك، وقد يرتفع CAIDI.', 'Splitting a feeder with an extra protected breaker reduces how many customers each fault reaches, so SAIFI falls. Faster restoration cuts the minutes, so SAIDI falls. Automatic FLISR under t_s turns interruptions momentary, so SAIFI falls too, and CAIDI can rise.'),
    T('بعد فصل القاطع يجد FLISR العطل من مؤشرات مرور العطل: العطل بين آخر مؤشر أشّر وأول مؤشر لم يؤشّر. يفتح المفتاحين على طرفي الكابل المعطوب، ثم يعيد إغلاق القاطع فتعود الوحدات بينه وبين العطل، ثم يغلق نقطة الفتح للوحدات التي بعد العطل بقدر ما يتسع له المغذّي الآخر (I_T ≤ I_z)، والباقي ينتظر الإصلاح.', 'After the breaker trips, FLISR finds the fault from the fault passage indicators: it lies between the last one that flagged and the first one that did not. It opens the two switches at the ends of the faulted cable, recloses the breaker so the units between it and the fault come back, then closes the open point for the units past the fault as far as the other feeder can carry them (I_T ≤ I_z); the rest wait for the repair.'),
    T('السرعة لا تتجاوز القواعد: التحكم عن بُعد والمنطق الآلي ينفّذان خطوات برنامج التشغيل نفسه، ولا يُغلق على عطل غير معزول، ولا يُحمّل مغذٍّ فوق حدّه.', 'Speed never skips the rules: remote and automatic switching carry out the same switching steps, never close onto an unisolated fault, and never load a feeder beyond its limit.'),
  ],
  E0: T('مثال محلول: عطل واحد بمرحلتي استعادة', 'Worked example: one fault, two restoration stages'),
  E1: T('مثال محلول: عطل ليلي وثلاث مراحل استعادة', 'Worked example: a night fault, three restoration stages'),
  E2: T('مثال ثانٍ: أكمل الخطوات', 'Second example: complete the steps'),
  E3: T('مثال محلول: هل يحمل المغذّي الآخر ما بعد العطل؟', 'Worked example: can the other feeder carry what lies past the fault?'),
  stE: [T('دقائق انقطاع المشتركين', 'Customer minutes interrupted'), T('SAIDI لهذا العطل', 'SAIDI for this fault'), T('SAIFI لهذا العطل', 'SAIFI for this fault'), T('CAIDI', 'CAIDI')],
  st0: [T('دقائق انقطاع المشتركين', 'Customer minutes interrupted'), T('الطاقة غير المغذّاة', 'Energy not supplied')],
  st3: [T('أحمال الوحدات المنقولة', 'Loads of the units moved'), T('تيار المغذّي الآخر بعد النقل', 'The other feeder\'s current after the transfer'), T('ما يبقى من حدّ الكابل', 'What is left of the cable rating')],
  e3note: T('ΔI ≥ 0: يتسع المغذّي الآخر للوحدات الثلاث، فتُغلق نقطة الفتح لها كلها.', 'ΔI ≥ 0: the other feeder can carry all three units, so the open point closes for all of them.'),
  c11: T(`عطل واحد، والنظام يخدم 4000 مشترك: 500 مشترك عادوا بعد 1 min (FLISR آلي)، و 300 بعد 12 min، و 100 بعد 200 min. احسب SAIFI لهذا العطل حسب IEEE 1366.`, 'One fault, 4000 customers served: 500 customers back after 1 min (automatic FLISR), 300 after 12 min, and 100 after 200 min. Compute SAIFI for this fault under IEEE 1366.'),
  w11: T('عددت الانقطاع اللحظي (1 min)؛ SAIFI للانقطاعات المستمرة فقط.', 'You counted the momentary interruption (1 min); SAIFI counts sustained ones only.'),
  w12: T('عددت آخر مجموعة فقط؛ كل انقطاع أطول من 5 دقائق يُعدّ.', 'You counted the last group only; every interruption longer than 5 min counts.'),
  w13: T('قسمت على المنقطعين؛ SAIFI يُقسم على كل المخدومين.', 'You divided by those interrupted; SAIFI divides by everyone served.'),
  c11s: T('المستمرة: 300 + 100 = 400؛ SAIFI = 400 / 4000 = 0.1. الـ 500 يُعدّون في MAIFI: 500 / 4000 = 0.125.', 'Sustained: 300 + 100 = 400; SAIFI = 400 / 4000 = 0.1. The 500 count in MAIFI: 500 / 4000 = 0.125.'),
  // check
  q1: (nt: number, a: number, b: number, tb: number, c: number, tc: number) => T(
    `نظام يخدم ${nt} مشترك. في سنة: ${a} مشترك انقطعوا 4 min، و ${b} مشترك ${tb} min، و ${c} مشترك ${tc} min. احسب SAIDI ${in_('min')} حسب IEEE 1366.`,
    `A system serves ${nt} customers. In a year: ${a} customers were off 4 min, ${b} customers ${tb} min, and ${c} customers ${tc} min. Compute SAIDI in min under IEEE 1366.`),
  q3: (ia: number, tmin: number) => T(
    `محطة توزيع حملها ${ia} A على 13.8 kV بمعامل قدرة 0.85 متأخر، انقطعت ${tmin} min. احسب الطاقة غير المغذّاة ${in_('kWh')}.`,
    `A distribution substation's load is ${ia} A at 13.8 kV, power factor 0.85 lagging, and it was off for ${tmin} min. Compute the energy not supplied in kWh.`),
  w14: T('أدخلت الانقطاع اللحظي (4 min) في SAIDI؛ IEEE 1366 يستبعده.', 'You put the momentary interruption (4 min) into SAIDI; IEEE 1366 leaves it out.'),
  w15: T('قسمت على المنقطعين لا على كل المخدومين.', 'You divided by those interrupted, not by everyone served.'),
  w16: T('نسيت √3؛ P = √3·U·I·PF.', 'You forgot √3; P = √3·U·I·PF.'),
  w17: T('نسيت معامل القدرة؛ هذه kVAh لا kWh.', 'You left out the power factor; that is kVAh, not kWh.'),
  w18: T('ضربت في الدقائق؛ حوّلها إلى ساعات (÷ 60).', 'You multiplied by minutes; convert them to hours (÷ 60).'),
  newQ: T('سؤال جديد', 'New question'),
  adv: {
    later: T('تظهر ملاحظات أخرى هنا بعد أن تجيب عن أسئلة الشاشات في «جرّب».', 'More notes appear here once you have answered the screens\' questions in «Try».'),
    med: T('الأيام الاستثنائية (MED): يعزل IEEE 1366 أيام العواصف حتى لا تطغى على المؤشرات. اليوم استثنائي إذا تجاوز SAIDI اليومي T_MED = exp(α + 2.5·β)، حيث α و β متوسط اللوغاريتم الطبيعي لـ SAIDI اليومي وانحرافه المعياري على خمس سنوات؛ ويعطي حدّ 2.5·β في المتوسط 2.3 يوم في السنة.', 'Major event days (MED): IEEE 1366 separates storm days so they do not swamp the indices. A day is a major event day when its daily SAIDI exceeds T_MED = exp(α + 2.5·β), where α and β are the mean and standard deviation of ln(daily SAIDI) over five years; the 2.5·β threshold gives 2.3 days a year on average.'),
    fpi: T('المؤشرات: يكفي أي نوع للإشارة الموجبة (أشّر)، أما الاعتماد على «لم يؤشّر» فيحتاج مؤشرًا ثلاثي الأطوار يرى الأعطال الأرضية وأعطال الأطوار معًا؛ المؤشر الأرضي فقط قد يصمت في عطل بين طورين.', 'FPIs: any type will do for a positive indication (flagged), but relying on "not flagged" needs a three-phase FPI that sees both earth and phase faults; an earth-only FPI can stay silent on a phase-to-phase fault.'),
    comms: T('انقطاع الاتصال: إذا فقدت وحدة RMU اتصالها بنظام التحكم يتوقف FLISR عندها ويعود الأمر إلى المشغّل والفريق. التصميم الجيد يجعل الفشل آمنًا: لا يغلق المنطق شيئًا لا يعرف حالته.', 'Lost communications: if an RMU loses its link to the control system, FLISR stops there and the operator and crew take over. Good design fails safe: the logic never closes anything whose state it does not know.'),
    reenergise: T('إعادة التغذية بعد عطل كابل تتبع قواعد المشغّل: إبعاد العاملين عن الوحدات على المغذّي، ومراعاة عدد عمليات القاطع على العطل، وعدم الإغلاق التجريبي على كابل يُشتبه في عطله إلا بقرار مهندس التحكم وضوابطه. التحكم عن بُعد لا يلغي أيًّا من ذلك.', 'Re-energising after a cable fault follows the operator\'s rules: keep people away from the RMUs on the feeder, respect the breaker\'s fault-operation count, and never test-close onto a suspect cable except as the control engineer\'s decision under its safeguards. Remote control removes none of this.'),
    ofgem: T('Ofgem يعبّر عن الانقطاعات بـ CI لكل 100 مشترك و CML دقائق لكل مشترك، ويحسب من 3 دقائق ويتجاهل عودة أقصر من 3 دقائق. الحدث الواحد قد يُحسب في Ofgem ولا يُحسب في SAIFI (بين 3 و 5 دقائق).', 'Ofgem reports CI per 100 customers and CML in minutes per customer, counts from 3 min and ignores a restoration shorter than 3 min. One event can count for Ofgem and not for SAIFI (between 3 and 5 min).'),
    public: T('مثال منشور: شركة EPB الأمريكية ركّبت 1200 مفتاح ومستشعر آلي على 171 مغذيًا، فانخفض SAIDI من 112 إلى 61.8 min و SAIFI من 1.42 إلى 0.69 بين 2010 و 2015.', 'A published example: the US utility EPB fitted 1200 automated switches and sensors on 171 circuits, and SAIDI fell from 112 to 61.8 min and SAIFI from 1.42 to 0.69 between 2010 and 2015.'),
    sec: T('في السعودية: أعلنت SEC أن أتمتة شبكة التوزيع بلغت 36.4 % نهاية 2024. ويذكر تقرير SEC السنوي لعام 2024 تحسّن SAIDI بنسبة 17 % و SAIFI بنسبة 19 % (لا يذكر التقرير نطاق المؤشرات)، بينما يذكر عرض نتائج SEC للعام نفسه −13 % و −14 %. ولا يعرض المختبر قيمًا مطلقة لـ SEC، لأن نطاقها وتعريفها غير مذكورين معها. وكود التوزيع (PC.5.2.14) يطلب الاستعادة «في أقرب وقت ممكن عمليًا» دون رقم.', 'In Saudi Arabia: SEC reported distribution automation at 36.4 % at the end of 2024. SEC\'s 2024 annual report gives a 17 % improvement in SAIDI and 19 % in SAIFI (the report does not state the indices\' scope), while SEC\'s results presentation for the same year gives −13 % and −14 %. The lab shows no absolute SEC values, because their scope and definitions are not stated with them. The Distribution Code (PC.5.2.14) asks for restoration "as soon as practicable", with no number.'),
  },
  grid: {
    g1: T('في اللعبة أنت منطق FLISR: تقرأ المؤشرات، وتعزل، وتعيد الإغلاق، وتغلق نقطة الفتح بعد التحقق من التحميل. لا يوجد FLISR آلي في اللعبة.', 'In the game you are the FLISR logic: you read the FPIs, isolate, reclose and close the open point after checking the loading. The game has no automatic FLISR.'),
    g2: T('نتيجة المناوبة هي دقائق انقطاع المشتركين بقاعدة Ofgem (من 3 دقائق)، وتقرير المناوبة يعطي رقم IEEE 1366 أيضًا؛ الحساب هو نفسه المستعمل في هذا المختبر.', 'The shift score is customer minutes lost under the Ofgem rule (from 3 min), and the shift report also gives the IEEE 1366 figure; the calculation is the same one this lab uses.'),
    g3: T('الوحدات المؤتمتة في اللعبة تُشغَّل عن بُعد في دقيقة؛ غيرها يحتاج فريقًا يتحرك. نسبة الوحدات المؤتمتة 60 % في السهل و 40 % في العادي و 25 % في الصعب.', 'Automated RMUs in the game operate remotely in one minute; the others need a crew to drive out. The share of automated RMUs is 60 % on easy, 40 % on normal and 25 % on hard.'),
    note: T('ملاحظة صادقة: أزمنة الفرق والتشغيل في اللعبة افتراضات (لا بيانات منشورة عن السعودية)، واللعبة لا تحسب SAIDI على سنة.', 'Honest note: crew and switching times in the game are assumptions (no public Saudi data), and the game does not compute SAIDI over a year.'),
    open: T('افتح في اللعبة', 'Open in the game'),
  },
  // switch and actor names
  towards: T('نحو', 'towards'), gsA: T('محطة A', 'grid station A'), gsB: T('محطة B', 'grid station B'),
  cbName: (f: string) => T(`قاطع المغذّي ${f}`, `feeder ${f} breaker`),
  mbName: (sw: string) => T(`القاطع الإضافي ${sw}`, `extra breaker ${sw}`),
  cable: (a: string, b: string) => T(`الكابل ${a}-${b}`, `cable ${a}-${b}`),
  actor: { protection: T('الحماية', 'Protection'), crew: T('الفريق', 'Crew'), control: T('مركز التحكم', 'Control centre'), auto: T('FLISR', 'FLISR') },
  act: {
    trip: (x: string) => T(`يفصل ${x}`, `${x} trips`),
    read: (x: string, f: boolean) => T(`يقرأ مؤشر مرور العطل في ${x}: ${f ? 'أشّر' : 'لم يؤشّر'}`, `reads the FPI at ${x}: ${f ? 'flagged' : 'not flagged'}`),
    located: (x: string) => T(`العطل في ${x}`, `fault located on ${x}`),
    open: (x: string) => T(`يفتح ${x}`, `opens ${x}`),
    reclose: (x: string, who: string) => T(`يعيد إغلاق ${x}: عادت ${who}`, `recloses ${x}: ${who} back`),
    check: () => T('يفحص سعة المغذّي الآخر', 'checks the other feeder\'s capacity'),
    closeNop: (x: string, who: string) => T(`يغلق نقطة الفتح ${x}: عادت ${who}`, `closes the open point ${x}: ${who} back`),
    repair: (x: string, who: string) => T(`انتهى إصلاح ${x}: عادت ${who}`, `${x} repaired: ${who} back`),
  },
} as const;

const L = 'abcd';
const mcq = (id: string, stem: Text, opts: readonly Text[], answer: number, wrong: Record<string, Text>, solution: Text): QuizItem =>
  ({ id, stem, enStem: stem.en, options: opts.map((text, i) => ({ id: L[i]!, text })), answer: L[answer]!, wrong, solution });

export const C1 = mcq('c1', S.c1, S.c1o, 2, S.c1w, S.c1s);
export const C3 = mcq('c3', S.c3, S.c3o, 1, S.c3w, S.c3s);
export const C4 = mcq('c4', S.c4, S.c4o, 0, S.c4w, S.c4s);
export const C6 = mcq('c6', S.c6, S.c6o, 1, S.c6w, S.c6s);
export const C7 = mcq('c7', S.c7, S.c7o, 1, S.c7w, S.c7s);
export const C8 = mcq('c8', S.c8, S.c8o, 0, S.c8w, S.c8s);
export const C10 = mcq('c10', S.c10, S.c10o, 1, S.c10w, S.c10s);
export const Q2 = mcq('q2', T('عادت التغذية لمجموعة من المشتركين بعد 4 min. كيف يُحسب هذا الانقطاع؟', 'Supply came back to a group of customers after 4 min. How does this interruption count?'),
  [T('مستمر في IEEE 1366 وفي Ofgem', 'sustained under IEEE 1366 and under Ofgem'), T('لحظي في IEEE 1366 (يدخل MAIFI)، لكنه يُحسب في CI و CML عند Ofgem', 'momentary under IEEE 1366 (enters MAIFI), but it counts in Ofgem\'s CI and CML'), T('لا يُحسب في أيٍّ منهما', 'it counts in neither')], 1,
  { a: T('IEEE 1366 يعدّ المستمر من أكثر من 5 دقائق؛ 4 min لحظي.', 'IEEE 1366 counts as sustained only beyond 5 min; 4 min is momentary.'), c: T('Ofgem يعدّ من 3 دقائق، فالـ 4 min تُحسب عنده.', 'Ofgem counts from 3 min, so 4 min counts there.') },
  T('الحدود مختلفة: IEEE 1366 أكثر من 5 min، و Ofgem من 3 min. ما بين 3 و 5 دقائق يُحسب في Ofgem ولا يدخل SAIFI.', 'The thresholds differ: IEEE 1366 beyond 5 min, Ofgem from 3 min. Between 3 and 5 min an interruption counts for Ofgem but not in SAIFI.'));
export const Q4 = mcq('q4', T('بعد أن أعاد FLISR التغذية، سيُصلح فريق الكابل المعطوب. ما الذي يجعل العمل عليه آمنًا؟', 'After FLISR restored supply, a crew will repair the faulted cable. What makes it safe to work on?'),
  [T('FLISR فتح المفتاحين، فالكابل آمن', 'FLISR opened the two switches, so the cable is safe'), T('عزل مؤكد وقفل من الطرفين، والتحقق من انعدام الجهد، والتأريض، وتصريح عمل، حسب قواعد المشغّل', 'confirmed isolation and locking at both ends, proving dead, earthing and a permit to work, under the operator\'s rules'), T('مؤشرات مرور العطل عادت إلى وضعها، فالكابل بلا جهد', 'the FPIs have reset, so the cable is dead')], 1,
  { a: T('مفتاح فُتح عن بُعد عزلٌ فقط؛ قد يُغلق بأمر خاطئ، وقد يحمل الكابل شحنة أو جهدًا مستحثًّا.', 'A switch opened remotely is isolation only; it can be closed by a wrong command, and the cable can hold charge or induced voltage.'), c: T('المؤشر يدل على مرور تيار عطل، لا على انعدام الجهد.', 'An FPI shows that fault current passed, not that a conductor is dead.') },
  T('الأتمتة تسرّع الاستعادة ولا تغيّر قواعد العمل الآمن: عزل وقفل، وتحقق من انعدام الجهد، وتأريض، وتصريح. هذا المختبر لا يحل محل قواعد جهة عملك.', 'Automation speeds up restoration and changes none of the safe-work rules: isolate and lock, prove dead, earth, permit. This lab does not replace your employer\'s rules.'));

// ── the opening "but… so…" chain (D-093; docs/METHOD-but-so.md) ──────────────────────────────────────────────────
// No digit anywhere; every step that states a «جرّب» key waits for that screen (`needs`). No CAIDI (C6), no
// IEEE/Ofgem thresholds (C3, Q2) and none of Q4's safe-work steps. Continues the idmt and sc chains (after the trip).
export const CHR = {
  name: T('السلسلة: من مغذٍّ شعاعي إلى FLISR', 'The chain: from a radial feeder to FLISR'),
  intro: T('كل خطوة كسر واحد وإصلاح واحد. أغلب الكسور تتوقّعها أنت في شاشات المختبر الثلاث: تنتظر السلسلة حتى تجيب هناك، ثم تكمل.', 'Each step is one break and one fix. You predict most breaks yourself on the lab\'s three screens: the chain waits until you have answered there, then goes on.'),
  goal: T('عند عطل دائم في كابل مغذٍّ، أعِد التغذية لأكثر المشتركين بأسرع ما يمكن، دون أن تُغلق على العطل.', 'When a feeder cable has a permanent fault, bring supply back to as many customers as possible, as fast as possible, without closing onto the fault.'),
  start: T('مغذٍّ شعاعي واحد من المحطة، بقاطع في رأسه يفصل عند العطل، ثم يُصلح الكابل ويُعاد الإغلاق.', 'One radial feeder from the grid station, with a breaker at its head that trips on a fault; then the cable is repaired and the breaker reclosed.'),
  result: T('حلقة مفتوحة بنقطة فتح، ومفاتيح تعزل الكابل المعطوب وحده، تُشغَّل عن بُعد أو بمنطق آلي يجد العطل بمؤشرات المرور، ويعيد ما قبل العطل وما بعده بقدر ما يتسع له المغذّي الآخر، وقاطع إضافي يقسم المغذّي، ومؤشرات سنة تقيس الأثر.', 'An open ring with an open point, switches that isolate the faulted cable alone, operated remotely or by automatic logic that finds the fault from the passage indicators and restores what lies before and after it as far as the other feeder can carry, an extra breaker that splits the feeder, and yearly indices that measure the effect.'),
  done: T('اكتملت السلسلة: الشاشات الثلاث تحسب كل كسر بالأرقام.', 'The chain is complete: the three screens work out each break in numbers.'),
};
const och = (a: string, e: string) => T(a, e);
export const CHAIN_REL: ButSoStep[] = [
  {
    id: 'nop',
    check: { q: T('عطل دائم في منتصف مغذٍّ شعاعي، ولا طريق آخر إلى آخره. متى تعود التغذية لما بعد العطل؟', 'A permanent fault half-way along a radial feeder, with no other way to its far end. When does supply return past the fault?'),
      options: [och('فور أن يعرف الفريق مكان العطل', 'As soon as the crew knows where the fault is'), och('بعد دقائق، حين يزول العطل وحده', 'After a few minutes, when the fault clears itself'), och('بعد أن يُصلح الكابل المعطوب', 'Only after the faulted cable is repaired')],
      answer: 2, why: T('ما بعد العطل لا يصله التيار إلا عبر الكابل المعطوب، والإصلاح قد يستغرق ساعات.', 'Past the fault, current can only arrive through the faulted cable, and the repair can take hours.'),
      notes: [T('معرفة المكان لا تصنع طريقًا جديدًا للتيار؛ ما بعد العطل لا يصله إلا الكابل المعطوب.', 'Knowing the place makes no new path for the current; past the fault only the faulted cable reaches.'), T('العطل الدائم لا يزول وحده؛ يبقى حتى يُصلح الكابل.', 'A permanent fault does not clear by itself; it stays until the cable is repaired.'), null] },
    but: T('في مغذٍّ شعاعي لا يصل التيار إلى ما بعد العطل من أي طريق آخر، فينتظر مشتركوه إصلاح الكابل ساعات.', 'On a radial feeder no other path reaches past the fault, so its customers wait hours for the cable repair.'),
    so: T('حلقة مفتوحة: مغذٍّ ثانٍ من محطة أخرى يصل إلى آخر المغذّي عبر مفتاح يبقى مفتوحًا، ويُغلق عند الحاجة.', 'An open ring: a second feeder from another station reaches the far end through a switch that stays open, and is closed when needed.'),
    name: T('نقطة الفتح الطبيعية (NOP)', 'Normally open point (NOP)'),
    sim: { n: 1, label: T('الشاشة 1', 'Screen 1') },
  },
  {
    id: 'isolate', needs: 1,
    but: T('المغذّي بين قاطع المحطة ونقطة الفتح قطعة واحدة، والقاطع هو الجهاز الوحيد عليه الذي يقطع تيار العطل: فينقطع كل مشتركي المغذّي، لا ما بعد العطل وحده، وإغلاق نقطة الفتح يغذّي العطل من الطرف الآخر.', 'The feeder between the station breaker and the open point is one piece, and that breaker is the only device on it that breaks fault current: every customer on the feeder goes off, not only those past the fault, and closing the open point would feed the fault from the other end.'),
    so: T('مفاتيحَ فصل الحمل في كل RMU على طرفي كل كابل، تُفتح بعد فصل القاطع فتعزل الكابل المعطوب وحده، فتعود التغذية على مراحل.', 'Load-break switches in every RMU at both ends of each cable, opened after the breaker trips to isolate the faulted cable alone, so supply returns in stages.'),
    name: T('عزل الكابل المعطوب', 'Isolating the faulted cable'),
    sim: { n: 1, label: T('الشاشة 1', 'Screen 1') },
  },
  {
    id: 'remote', needs: 1,
    but: T('الفريق يتحرك من المركز ويشغّل المفاتيح بيده وحدةً وحدة، فيطول انقطاع أغلب المشتركين.', 'The crew drives out and operates the switches by hand, one RMU at a time, so most customers stay off a long time.'),
    so: T('تشغيلًا للمفاتيح من مركز التحكم بأمر «اختر ثم نفّذ»، مع التحقق من كل خطوة: الخطوات نفسها بلا طريق.', 'Operating the switches from the control centre by select-before-execute, checking each step: the same steps, no driving.'),
    name: T('التحكم عن بُعد', 'Remote switching'),
    sim: { n: 1, label: T('الشاشة 1', 'Screen 1') },
  },
  {
    id: 'indices', needs: 2,
    but: T('عطل واحد لا يقول كيف تخدم الحلقة مشتركيها على مدى سنة، ولا أيّ تحسين أنفع.', 'One fault does not say how the ring serves its customers over a year, nor which improvement helps most.'),
    so: T('مؤشرات سنة كاملة مقسومة على كل المشتركين المخدومين: دقائق الانقطاع لكل مشترك، وعدد الانقطاعات لكل مشترك.', 'Yearly indices divided by every customer served: outage minutes per customer, and interruptions per customer.'),
    name: T('SAIDI و SAIFI', 'SAIDI and SAIFI'),
    sim: { n: 2, label: T('الشاشة 2', 'Screen 2') },
  },
  {
    // review r1: a break left from the isolating step, named as such (M3b)
    id: 'mb', needs: 2,
    but: T('المؤشرات تكشف الكسر الباقي من خطوة العزل: كل عطل، أينما كان، ما زال يقطع التيار عن كل مشتركي المغذّي، لأن المفاتيح لا تعمل إلا بعد أن يفصل قاطع المحطة، وهو وحده يقطع تيار العطل.', 'The indices show the break left from the isolating step: every fault, wherever it is, still interrupts every customer on the feeder, because the switches act only after the station breaker trips, and that breaker alone breaks fault current.'),
    so: T('قاطعًا محميًا في منتصف المغذّي: العطل بعده يفصله هو وحده، فيبقى ما قبله في الخدمة.', 'A protected breaker half-way along the feeder: a fault beyond it trips that breaker alone, so what lies before it stays in service.'),
    name: T('قاطع محمي إضافي', 'Extra protected breaker'),
    sim: { n: 2, label: T('الشاشة 2', 'Screen 2') },
  },
  {
    // review r1: after the year view, and just before the FPIs that tell this logic where the fault is (needs screen 3)
    id: 'auto', needs: 3,
    but: T('حتى مع التحكم عن بُعد والقاطع الإضافي يأخذ كل أمر وتحققه دقائق، فيبقى كل من انقطع عنه التيار منقطعًا مدة تُعدّ انقطاعًا مستمرًا.', 'Even with remote switching and the extra breaker, each command and its check take minutes, so everyone who loses supply stays off long enough to count as a sustained interruption.'),
    so: T('منطقًا ينفّذ الخطوات نفسها خلال ثوانٍ: تحديد موقع العطل وعزله واستعادة التغذية، فيصير انقطاع من تتسع لهم التغذية قصيرًا يُعدّ لحظيًا.', 'Logic that carries out the same steps within seconds: fault location, isolation and service restoration, so the outage of everyone the supply can reach becomes short enough to count as momentary.'),
    name: T('FLISR الآلي', 'Automatic FLISR'),
    sim: { n: 1, label: T('الشاشة 1', 'Screen 1') },
  },
  {
    id: 'fpi', needs: 3,
    but: T('المنطق الآلي لا يرى العطل بعينه: يعرف أن القاطع فصل، ولا يعرف أيّ كابل يعزل.', 'The automatic logic does not see the fault itself: it knows the breaker tripped, not which cable to isolate.'),
    so: T('مؤشر مرور عطل في كل RMU: العطل بين آخر مؤشر أشّر وأول مؤشر لم يؤشّر.', 'A fault passage indicator in every RMU: the fault lies between the last one that flagged and the first one that did not.'),
    name: T('مؤشرات مرور العطل (FPI)', 'Fault passage indicators (FPI)'),
    sim: { n: 3, label: T('الشاشة 3', 'Screen 3') },
  },
  {
    id: 'cap', needs: 3,
    but: T('إغلاق نقطة الفتح ينقل ما بعد العطل إلى المغذّي الآخر، وفي الذروة قد يتجاوز تياره حدّ كابله.', 'Closing the open point moves everything past the fault onto the other feeder, and at the peak its current can exceed its cable\'s rating.'),
    so: T('فحصًا لسعة المغذّي الآخر قبل الإغلاق، فيعود ما يتسع له، ويبقى الباقي منقطعًا حتى الإصلاح.', 'A check of the other feeder\'s capacity before closing, so what it can carry comes back and the rest stays off until the repair.'),
    name: T('فحص سعة المغذّي الآخر', 'Checking the other feeder\'s capacity'),
    sim: { n: 3, label: T('الشاشة 3', 'Screen 3') },
  },
];
