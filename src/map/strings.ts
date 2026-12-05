import type { PlaceId } from './places';

/** Map strings live in the map's own lazy chunk (like src/three/strings.ts), not in the entry dictionaries. */
type L = { ar: string; en: string };

export const PLACE_TEXT: Record<PlaceId, { name: L; purpose: L }> = {
  control: { name: { ar: 'غرفة التحكم', en: 'Control room' }, purpose: { ar: 'شغّل المناوبة: الدروس، وأوامر العمل، ومناوبة اليوم.', en: 'Run the shift: lessons, work orders and today’s shift.' } },
  lab: { name: { ar: 'المختبر', en: 'The Lab' }, purpose: { ar: 'تجارب قصيرة تشرح ما يحدث في الشبكة، بأرقامها نفسها.', en: 'Short labs that explain what the grid does, with its own numbers.' } },
  yard: { name: { ar: 'ساحة المحوّلات', en: 'Transformer yard' }, purpose: { ar: 'القدرة والمحوّل: ما يحمله، وما يفقده، وكيف يُضبط.', en: 'Power and the transformer: what it carries, loses and how it is set.' } },
  auto: { name: { ar: 'مركز التحكم الآلي', en: 'Automation centre' }, purpose: { ar: 'الاعتمادية، وعزل العطل وإعادة التغذية آليًا.', en: 'Reliability, and isolating a fault and restoring supply automatically.' } },
  codex: { name: { ar: 'الموسوعة', en: 'The Codex' }, purpose: { ar: 'بطاقات المعدات والمصطلحات التي جمعتها في مناوباتك.', en: 'The equipment and term cards you collect on shift.' } },
  field: { name: { ar: 'الميدان', en: 'The Field' }, purpose: { ar: 'إجراءات المناورة والسلامة على المعدات.', en: 'Switching and safety procedures on the equipment.' } },
  gallery: { name: { ar: 'المعرض', en: 'The Gallery' }, purpose: { ar: 'المعدات من الداخل.', en: 'The equipment, seen from inside.' } },
  design: { name: { ar: 'مكتب التصميم', en: 'Design office' }, purpose: { ar: 'مقاطع الكابلات والطاقة الشمسية على الأسطح.', en: 'Cable sizing and rooftop solar.' } },
};

export const M = {
  lead: { ar: 'حيّك كله على خريطة واحدة. كل مكان مفتوح؛ اختر من أين تبدأ.', en: 'Your whole district on one map. Every place is open: start wherever you like.' },
  places: { ar: 'أماكن الحي', en: 'Places in the district' },
  skills: { ar: 'متمكّن في {d} من {t} مهارات', en: 'Proficient in {d} of {t} skills' },
  skills0: { ar: 'لا مهارات بعد', en: 'No skills yet' },
  certs: { ar: '{d} من {t} شهادات', en: '{d} of {t} certifications' },
  cards: { ar: '{d} من {t} بطاقة', en: '{d} of {t} cards' },
  notStarted: { ar: 'لم تبدأ بعد', en: 'Not started' },
  next: { ar: 'خطوتك التالية', en: 'Your next step' },
  nextNote: { ar: 'اقتراح فقط: كل الأماكن مفتوحة.', en: 'Only a suggestion: every place is open.' },
  why_continue: { ar: 'بدأته، وبقي {n} من مهاراته دون التمكّن.', en: 'You started it; {n} of its skills are not yet proficient.' },
  why_start: { ar: 'التالي في ترتيب نقطة بدايتك.', en: 'Next in the order for your starting point.' },
  why_practice: { ar: 'تدرّب حتى تتمكّن من {n} مهارات باقية.', en: 'Practise until {n} remaining skills are proficient.' },
  tutorial: { ar: 'الدرس الأول في غرفة التحكم', en: 'Lesson 1 in the control room' },
  why_tutorial: { ar: 'ابدأ بالمناوبة: شغّل حلقة حقيقية في عشر دقائق.', en: 'Start with the shift: run a real ring in ten minutes.' },
  daily: { ar: 'مناوبة اليوم', en: 'Today’s shift' },
  why_daily: { ar: 'تمكّنت من كل مهارات المختبرات المفتوحة. المناوبة تنتظرك.', en: 'Every skill in the open labs is proficient. The shift is waiting.' },
  go: { ar: 'اذهب', en: 'Go' },
  in: { ar: 'في {p}', en: 'in {p}' },
  modeQ: { ar: 'من أين تبدأ؟', en: 'Where do you start?' },
  modeNow: { ar: 'نقطة البداية', en: 'Starting point' },
  alsoLabs: { ar: 'مختبرات هذا المكان', en: 'Labs in this place' },
  skip: { ar: 'اختبار تخطٍّ قصير', en: 'Short skip test' },
  skipH: { ar: 'تعرف المادة؟', en: 'Know it already?' },
  skipLead: { ar: 'اختبار تخطٍّ قصير لكل مكان: إن نجحت فيه سُجّلت مهاراته متمكَّنًا منها.', en: 'A short skip test for each place: pass it and its skills count as proficient.' },
  legend: { ar: 'مفتاح الخريطة', en: 'Map key' },
  lgCable: { ar: 'كابل مكهرب', en: 'Energised cable' },
  lgRing: { ar: 'تقدّمك في المكان', en: 'Your progress in the place' },
  lgNext: { ar: 'خطوتك التالية', en: 'Your next step' },
  mapAlt: { ar: 'رسم توضيحي للحي: الأماكن متصلة بكابلات مكهربة. الروابط في القائمة.', en: 'Illustration of the district: places joined by energised cables. The links are in the list.' },
} satisfies Record<string, L>;
