/**
 * Strings of the review screen (#/recall) and the skip tests, in their own lazy chunk (D-067). Arabic first; Latin
 * letters and digits in Arabic text stay inside the bidi runs (tests/unit/bidi-strings.test.ts).
 */
type L = { ar: string; en: string };

export const R = {
  title: { ar: 'مراجعة مختلطة', en: 'Mixed review' },
  lead: { ar: 'أسئلة قصيرة من مختبرات مختلفة، بأرقام جديدة. أجب أولًا؛ يظهر الحل بعد محاولتك.', en: 'Short questions from different labs, with new numbers. Answer first; the solution appears after your attempt.' },
  how: { ar: 'كيف تُختار؟ تعود المهارة بعد يوم، ثم بعد 3 أيام، ثم 7، ثم 21، ثم 60 يومًا ما دامت إجابتك الأولى صحيحة. الإجابة الخاطئة تعيدها إلى الغد.', en: 'How are they chosen? A skill comes back after a day, then after 3, 7, 21 and 60 days while your first answer is right. A wrong answer brings it back tomorrow.' },
  meta: { ar: 'عدد الأسئلة: {n} · نحو {m} دقائق', en: 'Questions: {n} · about {m} min' },
  prog: { ar: 'السؤال {n} من {of}', en: 'Question {n} of {of}' },
  from: { ar: 'من {lab}', en: 'From {lab}' },
  extra: { ar: 'سؤال إضافي لم يحن موعده بعد، ليختلط بغيره', en: 'An extra question not yet due, for the mix' },
  next: { ar: 'السؤال التالي', en: 'Next question' },
  finish: { ar: 'أنهِ المراجعة', en: 'Finish' },
  none: { ar: 'لا شيء للمراجعة اليوم.', en: 'Nothing to review today.' },
  noneStart: { ar: 'تبدأ المراجعة بعد أن تجيب عن أسئلة «تحقّق» في أي مختبر.', en: 'The review starts once you have answered «Check» questions in any lab.' },
  nextOn: { ar: 'المراجعة التالية: {d}.', en: 'Next review: {d}.' },
  tomorrow: { ar: 'غدًا', en: 'tomorrow' },
  done: { ar: 'انتهت المراجعة', en: 'Review done' },
  score: { ar: 'صحيح من المحاولة الأولى: {n} من {of}.', en: 'Right on the first attempt: {n} of {of}.' },
  itemOk: { ar: 'صحيح من المحاولة الأولى', en: 'Right on the first attempt' },
  itemNo: { ar: 'تحتاج إلى مراجعة', en: 'Needs another look' },
  back: { ar: 'إلى غرفة التحكم', en: 'To the control room' },
  toMap: { ar: 'إلى الخريطة', en: 'To the map' },
  openLab: { ar: 'افتح المختبر', en: 'Open the lab' },
  loadErr: { ar: 'تعذّر تحميل السؤال. تحقّق من الاتصال ثم أعد المحاولة.', en: 'The question could not be loaded. Check the connection and try again.' },
  // skip tests
  skipTitle: { ar: 'اختبار تخطٍّ: {p}', en: 'Skip test: {p}' },
  skipLead: { ar: 'إن أصبت في كل سؤال من المحاولة الأولى عُدّت مهاراته معروفة، فتتخطاها خطوتك التالية. لا شيء مقفل: كل مختبر مفتوح على أي حال.', en: 'Get every question right on the first attempt and its skills count as known, so your next step skips them. Nothing is locked: every lab is open anyway.' },
  skipNone: { ar: 'لا أسئلة لهذا المكان بعد.', en: 'No questions for this place yet.' },
  skipPass: { ar: 'نجحت. هذه المهارات معروفة الآن:', en: 'Passed. These skills now count as known:' },
  skipFail: { ar: 'لم تنجح هذه المرة، ولا بأس: ما أجبت عنه سُجّل كالمعتاد. المختبرات مفتوحة، ويمكنك إعادة الاختبار بأسئلة أخرى.', en: 'Not this time, and that is fine: your answers were recorded as usual. The labs are open, and you can retake the test with other questions.' },
  skipAgain: { ar: 'أعد الاختبار بأسئلة أخرى', en: 'Retake with other questions' },
  skillIn: { ar: '{lab}: {s}', en: '{lab}: {s}' },
} satisfies Record<string, L>;

/** What each reviewable skill is about (from each lab's spec §1), shown in the results. */
export const SKILL: Record<string, L> = {
  'idmt.time': { ar: 'زمن فصل المرحّل من منحناه', en: 'relay operating time from its curve' },
  'idmt.cti': { ar: 'فاصل التنسيق واختيار TMS', en: 'grading margin and choosing the TMS' },
  'sc.ik3': { ar: 'تيار القصر الثلاثي على 13.8 kV', en: 'three-phase fault current at 13.8 kV' },
  'sc.lv': { ar: 'تيار القصر على الجهد المنخفض بالوحدات النسبية', en: 'LV fault current in per unit' },
  '3ph.neutral': { ar: 'تيار التعادل مع أحمال غير متوازنة', en: 'neutral current with unbalanced loads' },
  '3ph.yd': { ar: 'تيار الخط وتيار الفرع في توصيل الدلتا', en: 'line and branch current in delta' },
  'power.pfc': { ar: 'قدرة مكثفات تحسين معامل القدرة', en: 'power-factor correction capacitor rating' },
  'power.ac': { ar: 'الممانعة والتيار في دائرة متناوبة', en: 'impedance and current in an AC circuit' },
  'tx.ratio': { ar: 'تيارات المحوّل: المقنّن والقصر على أطرافه', en: 'transformer currents: rated and terminal fault' },
  'tx.reg': { ar: 'هبوط الجهد في المحوّل', en: 'transformer voltage regulation' },
  'tx.eff': { ar: 'كفاءة المحوّل وخسائره', en: 'transformer efficiency and losses' },
  'rel.idx': { ar: 'مؤشرات الاعتمادية', en: 'reliability indices' },
  'load.hs': { ar: 'حرارة النقطة الساخنة', en: 'hot-spot temperature' },
  'load.age': { ar: 'معدل تقادم العزل', en: 'insulation ageing rate' },
  'load.ev': { ar: 'حمل المحوّل مع شحن السيارات الكهربائية', en: 'transformer load with EV charging' },
  'cable.amp': { ar: 'سعة الكابل بعد معاملات التصحيح', en: 'cable ampacity after correction factors' },
  'cable.vd': { ar: 'هبوط الجهد في الكابل', en: 'cable voltage drop' },
  'cable.sc': { ar: 'تحمّل الكابل لتيار القصر', en: 'cable short-circuit withstand' },
  'pv.rise': { ar: 'ارتفاع الجهد مع الطاقة الشمسية', en: 'voltage rise with rooftop PV' },
  'pv.host': { ar: 'السعة الاستيعابية للمغذّي', en: 'feeder hosting capacity' },
  'pv.q': { ar: 'تيار العاكس مع القدرة غير الفعالة', en: 'inverter current with reactive power' },
  'earth.epr': { ar: 'ارتفاع جهد الأرض عند المحطة', en: 'earth potential rise at a substation' },
  'earth.profile': { ar: 'جهد سطح الأرض حول القطب', en: 'ground-surface voltage around the electrode' },
  'earth.rod': { ar: 'مقاومة قضيب التأريض', en: 'earth rod resistance' },
  'tprot.fuse': { ar: 'نقطة اندفاع المحوّل', en: 'a transformer\'s inrush point' },
  'tprot.relay': { ar: 'زمن مرحّل التفرّع عند عطل الجهد المنخفض', en: 'tee-off relay time at the LV fault' },
  'tprot.ct': { ar: 'حدّ دقة محوّل التيار مع حِمله الحقيقي', en: 'a CT\'s accuracy limit with its real burden' },
  'ilock.block': { ar: 'زمن الحجب العكسي: التأخير والهامش', en: 'reverse-blocking timing: delay and margin' },
};
