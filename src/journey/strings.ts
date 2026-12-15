import type { LabelId } from './layout';

/** Strings of the 3D lesson player (D-106), Arabic first. The lessons' own text is in their data files. */
const T = (ar: string, en: string) => ({ ar, en });
export const J = {
  step: T('الخطوة {n} من {t}', 'Step {n} of {t}'),
  play: T('تشغيل', 'Play'),
  pause: T('إيقاف مؤقت', 'Pause'),
  prev: T('السابقة', 'Back'),
  next: T('التالية', 'Next'),
  finish: T('إنهاء', 'Finish'),
  controls: T('أدوات الدرس', 'Lesson controls'),
  list: T('الخطوات نصًا', 'The steps as text'),
  listShow: T('اعرض', 'Show'),
  src: T('المصدر', 'Source'),
  assume: T('افتراض', 'Assumption'),
  note: T('ملاحظة', 'Note'),
  tapHint: T('قد يبطئ هذا الجهاز عند فتحه. الخطوات نصًا أدناه تعمل دونه.', 'This device may be slow to open it. The steps as text below work without it.'),
  snippet: T('مصدر مقتطف من بحث، لم يُقرأ كاملًا', 'a search snippet, not read in full'),
  loading: T('يُحضَّر المشهد…', 'Preparing the scene…'),
  nogl: T('لا يعرض هذا الجهاز المشاهد ثلاثية الأبعاد. الدرس يعمل بالنص: كل خطوة أدناه.', 'This device cannot show 3D scenes. The lesson works as text: every step is below.'),
  answer: T('اختر إجابة:', 'Choose an answer:'),
  again: T('حاول مرة أخرى.', 'Try again.'),
  doneH: T('أنهيت «{t}»', 'You finished “{t}”'),
  doneP: T('رأيت الصورة الكبيرة. المحطات التالية تبني عليها، كلٌّ في مكانه من الرحلة.', 'You have seen the big picture. The next stations build on it, each in its place on the journey.'),
  nextSt: T('التالي: {t}', 'Next: {t}'),
  toPath: T('إلى المسار', 'To your path'),
  replay: T('شاهدها من البداية', 'Watch it from the start'),
  missing: T('لا يوجد درس بهذا الاسم.', 'There is no lesson with this name.'),
};

/** In-scene labels: part names (shown first, as a map of the journey) and voltages. */
export const LABELS: Record<LabelId, { ar: string; en: string }> = {
  plant: T('محطة التوليد', 'Power plant'),
  gsu: T('محوّل الرفع', 'Step-up transformer'),
  line380: T('خط النقل', 'Transmission line'),
  bulk: T('محطة إمداد رئيسية', 'Bulk supply substation'),
  line132: T('خط 132 kV', '132 kV line'),
  sub: T('محطة التحويل', 'Grid substation'),
  ring: T('حلقة 13.8 kV', '13.8 kV ring'),
  rmu: T('وحدة الحلقة الرئيسية (RMU)', 'Ring main unit (RMU)'),
  dtx: T('محوّل التوزيع', 'Distribution transformer'),
  lv: T('كابل الجهد المنخفض', 'Low-voltage cable'),
  homes: T('البيوت', 'Homes'),
  vgen: T('جهد المولّد', 'Generator voltage'),
  v380: T('380 kV', '380 kV'),
  v132: T('132 kV', '132 kV'),
  v138: T('13.8 kV', '13.8 kV'),
  v400: T('400/230 V', '400/230 V'),
};
