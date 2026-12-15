import type { Canon } from '../data/constants';
import type { RefusalCode } from '../engine/switchgear';
import type { ProcCode, ProcId, Rule } from '../engine/switching';

/**
 * Text of «المعرض» (RMU explorer) and «الميدان» (field procedures). Lazy chunk only (the entry dictionaries stay
 * small). Arabic first; English mirrors it. Latin runs (VPIS, SF6, 13.8 kV) are isolated by `bidi()` at render time.
 * Safety wording follows research/X1 §6: generic, sourced, never presented as the employer's rules, never live work.
 */
export type Text = { ar: string; en: string };
const T = (ar: string, en: string): Text => ({ ar, en });

export const UI = {
  galleryTitle: T('المعرض: وحدة الحلقة الرئيسية (RMU)', 'Gallery: the ring main unit (RMU)'),
  galleryIntro: T('وحدة حلقة رئيسية عامة معزولة بغاز SF6 لشبكة 13.8 kV: مفتاحا حلقة ومخرج محوّل. دوّرها، واقطعها لترى ما بداخلها، وشغّل مفاتيحها لترى أيّ الأخطاء تمنعها الأقفال الميكانيكية، وأيّها لا تستطيع منعه.',
    'A generic SF6-insulated ring main unit for a 13.8 kV network: two ring switches and a transformer tee-off. Turn it, cut it open to see inside, and operate its switches to see which wrong moves the mechanical interlocks stop, and which they cannot.'),
  fieldTitle: T('الميدان: عزل قسم من الحلقة وإعادته', 'Field: isolating and restoring a ring section'),
  fieldIntro: T('قسم كابل يصل الوحدة A (الحلقة 2) بالوحدة B (الحلقة 1). أغلق مركز التحكم نقطة الفتح العادية، فصار القسم متغذّيًا من طرفيه. العمل المطلوب: تبديل نهاية الكابل في الوحدة A.',
    'A cable section joins RMU A (ring 2) to RMU B (ring 1). Control has closed the normally-open point, so the section is fed from both ends. The work: replace the cable termination at RMU A.'),
  role: T('دورك: أنت الشخص المخوَّل الذي ينفّذ برنامج التبديل المعتمد بندًا بندًا، وفق قواعد جهة التشغيل. في الممارسة التي يتبعها هذا التمرين (دليل منشور لشركة توزيع بريطانية) يصدر شخص مخوَّل أقدم تصريح العمل للمسؤول عن العمل بعد العزل والتأريض، ثم يبدأ العمل تحت التصريح. قواعد جهة عملك هي التي تحدّد من يحقّ له التبديل ومن يحقّ له إصدار التصريح.',
    'Your role: you are the authorised person carrying out the approved switching schedule item by item, under the network operator\'s rules. In the practice this exercise follows (a UK distribution operator\'s published manual), a senior authorised person issues the permit to work to the person in charge of the work once isolation and earths are in place; the work then starts under the permit. Your employer\'s rules decide who may switch and who may issue a permit.'),
  generic: T('نموذج تعليمي عام، لا يمثّل تصميم أي مُصنِّع.', 'A generic teaching model; it shows no manufacturer\'s design.'),
  disclaimerAr: 'تدريب عام للتعلّم فقط. لا يحلّ محلّ قواعد السلامة في جهة عملك، ولا برامج التبديل المعتمدة، ولا تصاريح العمل، ولا الأشخاص المخوَّلين. لا تعمل أبدًا على معدّات حيّة.',
  disclaimerEn: 'Generic training only. It does not replace your employer\'s safety rules, approved switching schedules, permits to work or authorised persons. Never work on live equipment.',
  noGl: T('العرض ثلاثي الأبعاد غير متاح على هذا الجهاز. كل شيء يعمل من الأزرار وجدول الحالة أدناه.', '3D is not available on this device. Everything works from the buttons and the state table below.'),
  loading3d: T('يجري تحميل المجسّم…', 'Loading the model…'),
  keys: T('وحدة الحلقة الرئيسية ثلاثية الأبعاد. الأسهم تدوّر المنظر، وShift مع الأسهم تحرّكه، و+ و− للتقريب، وHome للمنظر الأول، والأرقام للمناظر الجاهزة.',
    '3D ring main unit. Arrow keys rotate, Shift+arrows move, + and − zoom, Home resets, number keys pick a preset view.'),
  caption: T('حالة وحدات الحلقة الرئيسية', 'State of the ring main units'),
  head: [T('الوحدة', 'Unit'), T('الوضع', 'Position'), T('VPIS', 'VPIS'), T('غطاء الكابل', 'Cable cover'), T('الأقفال', 'Padlocks')],
  stateTable: T('جدول الحالة', 'State table'),
  views: T('المناظر', 'Views'),
  view: { front: T('أمامي', 'Front'), cut: T('مقطع', 'Cutaway'), panel: T('اللوحة', 'Panel'), cable: T('الكابلات', 'Cables'), both: T('الوحدتان', 'Both units'), A: T('الوحدة A', 'RMU A'), B: T('الوحدة B', 'RMU B') },
  cut: T('القطع: أزِل الغلاف لترى الداخل', 'Cutaway: remove the housing to see inside'),
  // exploded view (D-102)
  exAxis: T('تتباعد الأجزاء الرئيسية على محور العمق، من الخلف إلى الأمام كما تقع في الوحدة: الغلاف إلى الخلف، ثم خزان الغاز ومقياس ضغطه، فقضبان التوزيع، فنقاط التأريض، فالمفتاح ثلاثي الأوضاع، فالمصاهر، فحجرة الكابلات، وفي الأمام لوحة التشغيل وآليتها. المقطع يعود مغلقًا ما دامت الأجزاء متباعدة.', 'The main parts move apart along the depth axis, back to front as they sit in the unit: the enclosure to the back, then the gas tank with its pressure gauge, the busbars, the earthing contacts, the 3-position switch, the fuses, the cable compartment and, in front, the operating panel with its mechanism. The cutaway closes while the parts are apart.'),
  parts: T('الأجزاء', 'Parts'),
  partsHint: T('اختر جزءًا لترى شرحه. الأرقام نفسها على المجسّم.', 'Pick a part to read about it. The same numbers are on the model.'),
  operate: T('شغّل الوحدة', 'Operate a unit'),
  unit: T('الوحدة الوظيفية', 'Functional unit'),
  rmu: T('وحدة الحلقة', 'RMU'),
  tee: T('نوع مخرج المحوّل', 'Tee-off type'),
  teeFuse: T('مفتاح بمصهر', 'Fuse-switch'),
  teeCb: T('قاطع دائرة', 'Circuit-breaker'),
  simulate: T('محاكاة', 'Simulate'),
  gasLow: T('ضغط غاز منخفض', 'Low gas pressure'),
  gasOk: T('ضغط الغاز سليم', 'Gas pressure normal'),
  fault: T('عطل في جهة المحوّل', 'Fault on the transformer side'),
  reset: T('ابدأ من جديد', 'Start again'),
  open3d: T('اذهب إلى الميدان', 'Go to the field'),
  toGallery: T('افتح المعرض', 'Open the gallery'),
  labs: T('في المختبر', 'In the lab'),
  refusedInterlock: T('القفل الميكانيكي يمنع ذلك', 'The interlock prevents it'),
  whyInterlock: T('لماذا؟ أنواع التعشيق في المختبر', 'Why? The kinds of interlock, in the lab'),
  refusedSafety: T('خطر: المدرّب يمنعه هنا، والمعدّات الحقيقية لا تمنعه', 'Danger: the trainer stops it here; real switchgear would not'),
  refusedState: T('لا يتغيّر شيء', 'Nothing changes'),
  refusedProc: T('ليس الآن', 'Not now'),
  done: T('تمّ', 'Done'),
  procIsolate: T('عزل القسم للعمل', 'Isolate for work'),
  procRestore: T('الإعادة بعد العمل', 'Restore after work'),
  rules: T('قواعد السلامة الخمس', 'The five safety rules'),
  rulesSrc: T('كما تصفها مصادر ثانوية منشورة لمعيار EN 50110-1، بالترتيب الذي تذكره.', 'As public secondary sources describe EN 50110-1, in the order they give.'),
  rulesLifted: T('تُرفع بالترتيب العكسي عند الإعادة.', 'Lifted in reverse order on restoration.'),
  stepN: T('الخطوة {n} من {of}', 'Step {n} of {of}'),
  hint: T('تلميح', 'Hint'),
  hintNext: T('التالي:', 'Next:'),
  log: T('سجلّ التشغيل', 'Switching log'),
  logEmpty: T('لا عمليات بعد.', 'No operations yet.'),
  complete: T('اكتمل الإجراء.', 'Procedure complete.'),
  completeIsolate: T('القسم معزول ومؤمَّن ومؤرَّض من طرفيه، والأجزاء الحيّة المجاورة معلَّمة، وصدر تصريح العمل للمسؤول عن العمل، وبدأ العمل تحت التصريح بفتح غطاء حجرة الكابل.', 'The section is isolated, secured and earthed at both ends, the adjacent live parts are marked, the permit to work has been issued to the person in charge of the work, and the work has started under the permit with the cable cover opened.'),
  completeRestore: T('عادت الحلقة مغلقة والقسم في الخدمة. بعدها يعيد مركز التحكم نقطة الفتح العادية حسب برنامجه.', 'The ring is closed again and the section is back in service. Control then restores the normally-open point by its own schedule.'),
  firstTry: T('صحيح من المحاولة الأولى: {n} من {of} خطوات.', 'Right first time: {n} of {of} steps.'),
  next: T('التالي: الإعادة بعد العمل', 'Next: restore after work'),
  global: T('إجراءات عامة', 'General actions'),
  sources: T('المصادر', 'Sources'),
  reading: { live: T('يوجد جهد', 'voltage present'), dead: T('لا جهد', 'no voltage') },
  earthField: T('في الميدان: تحقّق من غياب الجهد بكاشف جهد مُختبَر قبل التأريض، فانطفاء VPIS وحده لا يكفي.', 'In the field: verify the absence of voltage with a tested voltage detector before earthing; dark VPIS lamps alone are not enough.'),
  tripNote: T('فصل المرحّل القاطع. في الواقع: سجّل الفصل وأعلام المرحّل وأبلغ مركز التحكم قبل أي إعادة ضبط، ولا يُعاد إغلاق القاطع قبل معرفة سبب العطل وبتعليمات من مركز التحكم.',
    'The relay tripped the breaker. In practice: record the trip and the relay flags and report them to control before any reset; the breaker is not reclosed until the cause of the fault is known and control instructs it.'),
  reclose: T('فصل المرحّل هذا القاطع بسبب عطل. إعادة إغلاقه قبل معرفة السبب قد تغلقه على العطل نفسه. أبلغ عن الفصل وأعلام المرحّل، ولا تُغلق إلا بعد معرفة السبب وبتعليمات من مركز التحكم. (العطل في هذا النموذج يبقى حتى «ابدأ من جديد».)',
    'Danger: this breaker was tripped by its relay on a fault. Reclosing before the cause is known can close it straight back onto the fault. Report the trip and the relay flags, and close only once the cause is known and control instructs it. (In this model the fault stays until "Start again".)'),
};

/** Switch positions and states (table, announcements). */
export const POS: Record<string, Text> = {
  closed: T('مغلق I', 'closed I'), open: T('مفتوح O', 'open O'), earthed: T('مؤرَّض ⏚', 'earthed ⏚'),
  cbClosed: T('القاطع مغلق', 'CB closed'), cbOpen: T('القاطع مفتوح', 'CB open'),
  coverOpen: T('مفتوح', 'open'), coverClosed: T('مغلق', 'closed'),
  lampsOn: T('مضاءة', 'lit'), lampsOff: T('مطفأة', 'dark'),
  lockMain: T('ذراع المفتاح', 'switch shaft'), lockEarth: T('ذراع التأريض', 'earthing shaft'), none: T('لا شيء', 'none'),
  fuseBlown: T('مصهر منصهر', 'fuse blown'), gasLow: T('ضغط الغاز منخفض', 'gas pressure low'),
};

export const FN_NAME: Record<string, Text> = {
  r1: T('الحلقة 1', 'Ring 1'), t: T('مخرج المحوّل', 'Transformer tee-off'), r2: T('الحلقة 2', 'Ring 2'),
};
export const portName = (port: string, lang: 'ar' | 'en', two: boolean): string => {
  const [r, f] = port.split('.');
  const n = FN_NAME[f ?? '']?.[lang] ?? port;
  return two ? `${lang === 'ar' ? 'الوحدة' : 'RMU'} ${r} · ${n}` : n;
};

/** Operation buttons. */
export const OPS = {
  close: T('أغلق I', 'Close I'), open: T('افتح O', 'Open O'), earth: T('أرّض ⏚', 'Earth ⏚'),
  coverOpen: T('افتح غطاء الكابل', 'Open cable cover'), coverClose: T('أعِد غطاء الكابل', 'Refit cable cover'),
  testOpen: T('افتح منفذ الاختبار', 'Open test access'), testClose: T('أغلق منفذ الاختبار', 'Close test access'),
  lockMain: T('اقفل ذراع المفتاح وعلّق البطاقة', 'Padlock the switch shaft + tag'), unlockMain: T('أزِل قفل ذراع المفتاح', 'Remove the switch-shaft padlock'),
  lockEarth: T('اقفل ذراع التأريض', 'Padlock the earthing shaft'), unlockEarth: T('أزِل قفل ذراع التأريض', 'Remove the earthing-shaft padlock'),
  cbClose: T('أغلق القاطع', 'Close the CB'), cbOpen: T('افتح القاطع', 'Open the CB'),
  replace: T('بدّل المصاهر الثلاثة', 'Replace the three fuses'),
  vpis: T('اقرأ مؤشّرات VPIS', 'Read the VPIS lamps'), detect: T('افحص غياب الجهد بالكاشف', 'Test for absence of voltage'),
  phase: T('افحص تطابق الأطوار', 'Check phasing'),
  prove: T('اختبر الكاشف على مصدر حيّ معروف', 'Prove the detector on a known live source'),
  screen: T('علّق لافتات «خطر - حيّ» على الوحدات الحيّة المجاورة', 'Hang "Danger - live" notices on the adjacent live units'),
  unscreen: T('أزِل لافتات الأجزاء الحيّة', 'Remove the live-part notices'),
  permit: T('أصدر تصريح العمل للمسؤول عن العمل', 'Issue the permit to work to the person in charge of the work'),
  clear: T('انتهى العمل: سُحب الفريق وأُلغي التصريح', 'Work done: party withdrawn, permit cancelled'),
};

/** Log line for an operation key (`A.r2:set:open`, `prove`, …). */
export function opText(key: string, lang: 'ar' | 'en', two: boolean): string {
  const ar = lang === 'ar';
  if (key === 'prove' || key === 'permit' || key === 'clear') return OPS[key][lang];
  const [a = '', b = '', c = ''] = key.split(':');
  if (b === 'screen' || b === 'unscreen') return `${ar ? 'الوحدة' : 'RMU'} ${a}: ${OPS[b][lang]}`;
  const name = portName(a, lang, two);
  const op =
    b === 'set' ? (c === 'closed' ? OPS.close : c === 'open' ? OPS.open : OPS.earth)[lang]
    : b === 'cover' ? (c === 'open' ? OPS.coverOpen : OPS.coverClose)[lang]
    : b === 'test' ? (c === 'open' ? OPS.testOpen : OPS.testClose)[lang]
    : b === 'lock' ? (c === 'main' ? OPS.lockMain : OPS.lockEarth)[lang]
    : b === 'unlock' ? (c === 'main' ? OPS.unlockMain : OPS.unlockEarth)[lang]
    : b === 'cb' ? (c === 'closed' ? OPS.cbClose : OPS.cbOpen)[lang]
    : b === 'vpis' ? OPS.vpis[lang] : b === 'detect' ? OPS.detect[lang] : b === 'phase' ? OPS.phase[lang]
    : b === 'fault' ? UI.fault[lang] : b === 'replaceFuses' ? OPS.replace[lang] : key;
  return `${name}: ${op}`;
}

/** Why the switchgear refused (engine codes). Each names the interlock or the danger. */
export const REFUSAL: Record<RefusalCode, Text> = {
  same: T('هو في هذا الوضع أصلًا.', 'It is already in that position.'),
  'through-open': T('المفتاح ثلاثي الأوضاع لا ينتقل من «مغلق» إلى «مؤرَّض» أو العكس مباشرة: لا بدّ أن يمرّ بـ«مفتوح». هذا القفل الميكانيكي يمنع هذه الوحدة من تأريض قضبان توزيعها الحيّة مباشرة، أو إغلاقها على تأريضها. لكنه لا يرى الطرف البعيد للكابل: تأريض كابل حيّ من طرفه الآخر لا يمنعه إلا فتح الطرف الآخر والتحقّق من غياب الجهد عند الطرفين.',
    'A 3-position switch never goes from closed to earthed (or back) directly: it must pass through open. This interlock stops this unit from earthing its own live busbars directly, or closing them onto its own earth. It cannot see the far end of the cable: only opening the far end and verifying absence of voltage at both ends prevents earthing a cable that is live from the other side.'),
  'gas-low': T('ضغط غاز SF6 تحت الحدّ الأدنى للتشغيل، فلا تُضمن قدرة العزل وإطفاء القوس. لا تشغّل الوحدة؛ أبلغ عن الحالة. (في هذا النموذج تُمنع كل عمليات التبديل اليدوية: المفتاح والتأريض والقاطع. أما الحماية فتبقى تعمل: إبرة المصهر أو فصل المرحّل للقاطع. سلوك الوحدات الحقيقية عند انخفاض الغاز يختلف بحسب التصميم.)',
    'SF6 pressure is below the minimum functional pressure, so insulation and arc quenching are not guaranteed. Do not operate; report it. (In this model every manual switching operation is blocked: switch, earthing and CB. Protection still acts: a fuse striker or a relay trip of the CB. What a real unit does at low gas depends on its design.)'),
  locked: T('على فتحة الذراع قفل وبطاقة «لا تشغّل». القفل يؤمّن العزل ضد إعادة التوصيل؛ لا يُزال إلا ضمن الإجراء ومن الشخص المسؤول.',
    'A padlock and a "do not operate" tag are on this shaft socket. The lock secures the isolation against reconnection; it comes off only within the procedure, by the person responsible.'),
  'cb-closed': T('لا يتحرّك مفتاح العزل ثلاثي الأوضاع والقاطع مغلق: افتح القاطع أولًا. مفتاح العزل لا يقطع تيار الحمل؛ القاطع هو الذي يقطع.',
    'The 3-position disconnector does not move while the circuit-breaker is closed: open the CB first. A disconnector does not break load current; the breaker does.'),
  'cover-open': T('غطاء حجرة الكابل مفتوح: لا يمكن إغلاق المفتاح ولا رفع التأريض حتى يُعاد الغطاء. من يعمل على الكابل يبقى محميًّا بالتأريض.',
    'The cable cover is off: the switch cannot close and the earth cannot be removed until the cover is back. Whoever works on the cable stays protected by the earth.'),
  'test-open': T('منفذ اختبار الكابل مفتوح: أغلقه قبل رفع التأريض أو الإغلاق.', 'The cable test access is open: close it before removing the earth or closing.'),
  'cover-needs-earth': T('غطاء حجرة الكابل لا يُفتح إلا والوحدة مؤرَّضة. وراءه نهايات كابل قد تكون حيّة.', 'The cable cover opens only when the unit is earthed. Behind it are cable terminations that may be live.'),
  'test-needs-earth': T('منفذ اختبار الكابل لا يُفتح إلا والوحدة مؤرَّضة.', 'The cable test access opens only when the unit is earthed.'),
  'fuse-blown': T('مصهر منصهر: إبرته فتحت الأقطاب الثلاثة. لا إغلاق قبل تبديل المصاهر (أرّض، افتح الغطاء، بدّل الثلاثة) ومعرفة سبب العطل.',
    'A fuse has blown: its striker opened all three poles. No closing until the fuses are replaced (earth, open the cover, replace all three) and the cause is known.'),
  'cover-closed': T('المصاهر وراء غطاء حجرة الكابل: أرّض الوحدة ثم افتح الغطاء.', 'The fuses are behind the cable cover: earth the unit, then open the cover.'),
  'not-cb': T('هذه الوحدة ليس فيها قاطع.', 'This unit has no circuit-breaker.'),
  'not-fuse': T('هذه العملية لمخرج المحوّل فقط.', 'This operation is for the transformer tee-off only.'),
  'no-current': T('لا جهد على مخرج المحوّل، فلا تيار عطل.', 'The tee-off is not energised, so there is no fault current.'),
  unknown: T('عملية غير معروفة.', 'Unknown operation.'),
  'earth-live': T('خطر: الكابل ما زال حيًّا من الطرف الآخر (مؤشّرات VPIS مضاءة). تأريضه يصنع قصرًا وقوسًا عند يدك. القفل الميكانيكي يعرف أن هذا المفتاح مفتوح فقط، ولا يرى الطرف البعيد: افتح الطرف الآخر وتحقّق من غياب الجهد أولًا.',
    'Danger: the cable is still live from the far end (VPIS lit). Earthing it makes a short circuit and an arc at your hand. The interlock only knows this switch is open; it cannot see the far end. Open the other end and verify absence of voltage first.'),
  'close-on-earth': T('خطر: الإغلاق سيصل الجهد على تأريض ما زال مركّبًا في الطرف الآخر من الكابل: قصر كامل. أزِل كل التأريضات أولًا.',
    'Danger: closing would energise onto an earth still applied at the far end of the cable: a bolted short circuit. Remove every earth first.'),
};

/** Why the procedure refuses a switchgear-legal action now (the danger it would create). */
export const PROC_REFUSAL: Record<ProcCode, Text> = {
  'wrong-switch': T('مفتاح خطأ: هذه الوحدة لا تحدّ قسم العمل. تشغيلها يقطع مشتركين أو يغيّر الشبكة ولا يعزل شيئًا. المكان الصحيح، المفتاح الصحيح، العملية الصحيحة.',
    'Wrong switch: this unit does not bound the work section. Operating it cuts customers or changes the network and isolates nothing. Right place, right switch, right operation.'),
  'lock-before-open': T('القفل يوضع على مفتاح مفتوح ليبقى مفتوحًا. افتح المفتاح أولًا ثم اقفله.', 'The padlock goes on an open switch to keep it open. Open the switch first, then lock it.'),
  'lock-before-earth': T('قفل ذراع التأريض يوضع بعد التأريض ليبقى التأريض مركّبًا. أرّض أولًا.', 'The earthing-shaft padlock goes on after earthing, to keep the earth on. Earth first.'),
  'not-isolated': T('ليس بعد: افصل القسم من طرفيه وأمّن المفتاحين ضد إعادة التوصيل أولًا (القاعدتان 1 و2).', 'Not yet: disconnect the section at both ends and secure both switches against reconnection first (rules 1 and 2).'),
  unproved: T('اختبر الكاشف على مصدر حيّ معروف قبل استعماله. كاشف معطّل يقرأ «لا جهد» على كابل حيّ.', 'Prove the detector on a known live source before using it. A faulty detector reads "no voltage" on a live cable.'),
  'earth-unverified': T('القاعدة 3 قبل 4: تحقّق من غياب الجهد بكاشف مُختبَر قبل التأريض. مؤشّرات VPIS المطفأة دلالة لا دليل؛ قد يكون المصباح معطّلًا.',
    'Rule 3 before rule 4: verify absence of voltage with a proved detector before earthing. Dark VPIS lamps are an indication, not proof: a lamp can fail.'),
  'prove-after': T('أعِد اختبار الكاشف على المصدر الحيّ بعد الفحص: إن تعطّل أثناء الفحص فقراءة «لا جهد» لا قيمة لها.', 'Prove the detector again on the live source after the tests: if it failed during the tests, its "no voltage" readings mean nothing.'),
  'not-earthed': T('ليس بعد: أرّض طرفي القسم واقفل التأريضين أولًا (القاعدة 4).', 'Not yet: earth both ends of the section and lock both earths first (rule 4).'),
  'permit-first': T('غطاء حجرة الكابل يُفتح تحت تصريح العمل، كأول خطوة في العمل نفسه. أصدر التصريح للمسؤول عن العمل أولًا.', 'The cable cover is opened under the permit to work, as the first act of the work itself. Issue the permit to the person in charge of the work first.'),
  'no-screen': T('قبل الوصول إلى مكان العمل: علّم الأجزاء الحيّة المجاورة وافصلها بحاجز أو لافتة (القاعدة 5). الوحدات المجاورة ما زالت حيّة.', 'Before access to the work: mark and screen the adjacent live parts (rule 5). The neighbouring units are still live.'),
  'permit-open': T('تصريح العمل ما زال قائمًا وقد يكون أحد يعمل على الكابل. لا يُرفع تأريض ولا قفل ولا لافتة قبل سحب الفريق وإلغاء التصريح.',
    'The permit is still open and someone may be working on the cable. No earth, padlock or notice comes off before the party is withdrawn and the permit is cancelled.'),
  'cover-first': T('يُعاد غطاء حجرة الكابل في آخر العمل، قبل إلغاء التصريح وقبل رفع أي تأريض.', 'The cable cover is refitted at the end of the work, before the permit is cleared and before any earth comes off.'),
  undo: T('هذا ينقض إجراء سلامة في منتصف العزل.', 'This undoes a safety measure in the middle of the isolation.'),
  'phase-first': T('افحص تطابق الأطوار عبر المفتاح قبل إغلاق الحلقة. كابل أُعيد وصله بأطوار مقلوبة يصنع قصرًا بين مغذّيين سليمين.', 'Check phasing across the switch before closing the ring. A cable re-jointed with swapped phases short-circuits two healthy feeders.'),
  'close-order': T('في هذا البرنامج يُغذّى القسم من الوحدة A أولًا، ثم يُفحص تطابق الأطوار عند B، ثم تُغلق B.', 'In this schedule the section is energised from RMU A first, phasing is checked at B, then B is closed.'),
  done: T('اكتمل الإجراء.', 'The procedure is complete.'),
  order: T('ليس في هذه الخطوة. اقرأ هدف الخطوة الحالية، أو اطلب تلميحًا.', 'Not in this step. Read the current step\'s goal, or ask for a hint.'),
};

export const RULES: Record<Rule, Text> = {
  1: T('افصل تمامًا', 'Disconnect completely'),
  2: T('أمّن ضد إعادة التوصيل', 'Secure against reconnection'),
  3: T('تحقّق من غياب الجهد', 'Verify absence of voltage'),
  4: T('أرّض واقصر', 'Earth and short-circuit'),
  5: T('احمِ من الأجزاء الحيّة المجاورة', 'Protect against adjacent live parts'),
};

/** Goal of each step (the "what", not the exact switch; the hint gives that). */
export const STEP_GOAL: Record<ProcId, Record<string, Text>> = {
  isolate: {
    isolate: T('القاعدتان 1 و2: افصل القسم من طرفيه، ثم اقفل كل مفتاح مفتوحًا وعلّق بطاقة «لا تشغّل».', 'Rules 1 and 2: disconnect the section at both ends, then padlock each switch open and tag it "do not operate".'),
    vpis: T('القاعدة 3، دلالة أولى: اقرأ مؤشّرات VPIS عند طرفي القسم. هي دلالة، ليست دليلًا.', 'Rule 3, first indication: read the VPIS lamps at both ends. An indication, not proof.'),
    prove1: T('القاعدة 3: اختبر الكاشف على مصدر حيّ معروف قبل الفحص. في الواقع A وB موقعان منفصلان، فتُعاد دورة «اختبر الكاشف، افحص، اختبره ثانية» عند كل طرف؛ هنا تظهر الدورة مرة واحدة للطرفين.', 'Rule 3: prove the voltage detector on a known live source before testing. In reality A and B are separate sites, so the prove-test-prove cycle is done at each end; here the cycle is shown once for both ends.'),
    detect: T('القاعدة 3: افحص غياب الجهد بالكاشف عند طرفي القسم (في الواقع: عند كل طرف بين اختبارين للكاشف).', 'Rule 3: test for absence of voltage with the detector at both ends (in reality: at each end, between two proves of the detector).'),
    prove2: T('القاعدة 3: أعِد اختبار الكاشف على المصدر الحيّ بعد الفحص (في الواقع: عند كل طرف).', 'Rule 3: prove the detector again on the live source after the tests (in reality: at each end).'),
    earth: T('القاعدة 4: أرّض طرفي القسم (المفتاح ثلاثي الأوضاع يؤرّض الأطوار الثلاثة ويقصرها معًا)، ثم اقفل كل تأريض.', 'Rule 4: earth both ends (the 3-position switch earths and short-circuits all three phases), then padlock each earth.'),
    screen: T('القاعدة 5: علّم الوحدات الحيّة المجاورة في الوحدتين بلافتات «خطر - حيّ».', 'Rule 5: mark the adjacent live units on both RMUs with "danger - live" notices.'),
    permit: T('أصدر تصريح العمل للمسؤول عن العمل: يقرؤه عليك ثانيةً، وله أن يتحقّق من نقاط العزل والتأريض قبل قبوله. لا يصدره إلا شخص مخوَّل بإصداره.', 'Issue the permit to work to the person in charge of the work: they read it back, and may check the isolation and earth points before accepting it. Only a person authorised to issue permits does this.'),
    access: T('تحت التصريح، أول خطوة في العمل: يفتح فريق العمل غطاء حجرة الكابل عند مكان العمل. القفل الميكانيكي يسمح بذلك لأن الوحدة مؤرَّضة.', 'Under the permit, the first act of the work: the working party opens the cable cover at the work position. The interlock allows it because the unit is earthed.'),
  },
  restore: {
    cover: T('آخر خطوة في العمل تحت التصريح: يعيد فريق العمل غطاء حجرة الكابل.', 'The last act of the work under the permit: the working party refits the cable cover.'),
    clear: T('يُخلي المسؤول عن العمل التصريح: سُحب الفريق والأدوات وأي تأريض إضافي، فتلغي التصريح. الكابل الذي أُصلح يُختبر قبل إعادته للخدمة، بوثيقة سلامة خاصة بالاختبار وفق قواعد جهة العمل؛ هذا الاختبار خارج هذا التمرين.', 'The person in charge of the work clears the permit: party, tools and any extra earths withdrawn, so you cancel the permit. A repaired cable is tested before it goes back into service, under its own safety document for testing by the employer\'s rules; that test is outside this exercise.'),
    unscreen: T('أزِل لافتات الأجزاء الحيّة من الوحدتين.', 'Remove the live-part notices from both RMUs.'),
    unearth: T('القاعدة 4 عكسيًّا: أزِل قفل التأريض وارفع التأريض عند الطرفين.', 'Rule 4 in reverse: remove the earth padlocks and take both earths off.'),
    unlock: T('القاعدة 2 عكسيًّا: أزِل قفلي المفتاحين والبطاقات.', 'Rule 2 in reverse: remove the switch padlocks and tags.'),
    closeA: T('أعِد تغذية القسم من الوحدة A.', 'Energise the section from RMU A.'),
    phase: T('افحص تطابق الأطوار عبر مفتاح B المفتوح.', 'Check phasing across the open switch at RMU B.'),
    closeB: T('أغلق الحلقة عند الوحدة B.', 'Close the ring at RMU B.'),
  },
};

/** Explorer parts: title, explanation, lab links. */
export interface Part { id: string; title: Text; body: Text; labs?: { href: string; label: Text }[]; inside?: boolean; chips?: Canon<null>[] }
/** Source of the VPIS / VDS note (research/07 §3.6 [OP-14], a secondary summary: status S). */
export const VDS_CHIP: Canon<null> = {
  id: 'rmu.vds', value: null, unit: '', status: 'S', src: 'IEC 62271-213:2021 (replaces IEC 61243-5:1997 and IEC 62271-206) via research/07 §3.6 [OP-14]; SSEN §10.5.6-10.5.9 [OP-08]',
  chip: { ar: 'IEC 62271-213 / IEC 61243-5', en: 'IEC 62271-213 / IEC 61243-5' },
};
const LAB = {
  sc: { href: '#/lab/sc', label: T('مختبر القصر', 'Short-circuit lab') },
  idmt: { href: '#/lab/idmt', label: T('مختبر الحماية IDMT', 'IDMT protection lab') },
  power: { href: '#/lab/power', label: T('مختبر القدرة', 'Power lab') },
  tx: { href: '#/lab/tx', label: T('مختبر المحوّل', 'Transformer lab') },
  ilock: { href: '#/lab/ilock', label: T('مختبر التعشيق: من القفل الميكانيكي إلى منطق الحجب', 'Interlocking lab: from the mechanical interlock to blocking logic') },
};
export function parts(tee: 'fuse' | 'cb'): Part[] {
  return [
    { id: 'tank', inside: true, title: T('خزان غاز SF6', 'SF6 gas tank'), body: T('خزان فولاذي مقاوم للصدأ ملحوم ومُحكم، مملوء بغاز SF6. الغاز يعزل الأجزاء الحيّة ويطفئ القوس داخل المفاتيح، فتصير الوحدة صغيرة. لا يُفتح في الموقع.', 'A welded, sealed stainless-steel tank filled with SF6 gas. The gas insulates the live parts and quenches the arc inside the switches, so the unit can be compact. It is never opened on site.') },
    { id: 'busbar', inside: true, title: T('قضبان التوزيع (الباسبار)', 'Busbars'), body: T('ثلاثة قضبان نحاسية (L1 L2 L3) تصل الوحدات الثلاث. يمرّ فيها تيار الحلقة عبر الوحدة، ومنها يتغذّى المحوّل.', 'Three copper bars (L1 L2 L3) joining the three functional units. The ring current passes through them, and the transformer is fed from them.'), labs: [LAB.power] },
    { id: 'switch', inside: true, title: T('المفتاح ثلاثي الأوضاع', 'The 3-position switch'), body: T('محور واحد لكل وحدة يدير شفرات الأطوار الثلاثة معًا: مغلق (إلى الباسبار)، مفتوح، مؤرَّض (إلى نقاط التأريض). مفتاح فصل الحمل: يقطع تيار الحمل ويمكنه الإغلاق على عطل، لكنه لا يقطع تيار العطل.', 'One shaft per unit turns the blades of all three phases together: closed (to the busbars), open, earthed (to the earthing contacts). A load-break switch: it breaks load current and can close onto a fault, but it cannot break fault current.'), labs: [LAB.sc] },
    { id: 'earthC', inside: true, title: T('نقاط التأريض', 'Earthing contacts'), body: T('في وضع التأريض تلمس الشفرات نقاط التأريض، فتتصل أطوار الكابل الثلاثة بالأرض وببعضها: تأريض وقصر معًا (القاعدة 4). مفتاح التأريض مصمَّم ليتحمّل الإغلاق على كابل حيّ عددًا محدودًا من المرّات (فئة E1 مرّتين، و E2 خمس مرّات، IEC 62271-102)، وهذا حماية من الخطأ، لا طريقة عمل.', 'In the earthed position the blades touch the earthing contacts: the three cable cores are connected to earth and to each other, earthed and short-circuited together (rule 4). The earthing switch is designed to survive closing onto a live cable a limited number of times (class E1 twice, E2 five times, IEC 62271-102): a protection against error, never a method.'), labs: [LAB.sc] },
    { id: 'gauge', title: T('مقياس ضغط الغاز', 'Gas pressure gauge'), body: T('الأخضر سليم والأحمر منخفض. تحت الحدّ الأدنى للتشغيل لا تُضمن قدرة العزل وإطفاء القوس: لا تشغّل وأبلغ. جرّب «ضغط غاز منخفض» في المحاكاة.', 'Green is normal, red is low. Below the minimum functional pressure insulation and arc quenching are not guaranteed: do not operate, report it. Try "low gas pressure" in the simulation.') },
    { id: 'mimic', title: T('المخطط التمثيلي ومؤشّر الوضع', 'Mimic diagram and position indicator'), body: T('الرسم على الواجهة يبيّن الدائرة، والمؤشّر الدوّار والراية يبيّنان الوضع الحقيقي: I على أحمر مغلق، O على أخضر مفتوح، ⏚ على أصفر مؤرَّض. اللون ومعه رمز دائمًا.', 'The drawing on the front shows the circuit; the turning indicator and the flag show the real position: I on red closed, O on green open, ⏚ on yellow earthed. Colour always comes with a symbol.') },
    { id: 'shafts', title: T('فتحتا ذراع التشغيل', 'Operating-shaft sockets'), body: T('الفتحة العليا للمفتاح (I ↔ O) والسفلى للتأريض (O ↔ ⏚). تُدار بذراع تشغيل يدوي. غطاء أصفر يسدّ الفتحة التي يمنعها القفل الميكانيكي، فترى القفل بعينك.', 'The upper socket is for the switch (I ↔ O), the lower one for earthing (O ↔ ⏚), turned with a manual operating handle. A yellow shutter covers the socket that the interlock blocks, so you can see the interlock.'), labs: [LAB.ilock] },
    { id: 'vpis', title: T('مؤشّرات وجود الجهد VPIS', 'Voltage presence indicators (VPIS)'), body: T('ثلاثة مصابيح تتغذّى من مقسّمات سعوية في العوازل. مضاءة = يوجد جهد. المطفأة ليست دليلًا على غياب الجهد، فقد يتعطّل مصباح: تحقّق بكاشف مُختبَر. المقابس بجانبها للكاشف ولمقارن الأطوار. الكاشف الموصول بهذه المقابس يعتمد على الوصلة السعوية نفسها التي تغذّي المصابيح، فإن انقطعت خدعت الاثنين معًا؛ لذلك تُفحص الوصلة نفسها قبل الاعتماد عليها، وقواعد جهة العمل تحدّد الكاشف والطريقة المعتمدين. والذي يجعل الكابل في حالة «ميّت» هو مفتاح التأريض في وضع التأريض، لا المؤشّر.', 'Three lamps fed from capacitive dividers in the bushings. Lit = voltage present. Dark is not proof of dead, because a lamp can fail: verify with a proved detector. The sockets beside them take the detector and the phase comparator. A detector plugged into these sockets relies on the same capacitive coupling that feeds the lamps, so a broken coupling would fool both; the interface itself is checked before it is relied on, and the employer\'s rules name the approved detector and method. What puts the cable in the dead state is the earthing switch in its earthed position, not the indicator.'), chips: [VDS_CHIP] },
    { id: 'padlock', title: T('نقاط القفل', 'Padlock points'), body: T('كل فتحة تقبل قفلًا. القفل مع بطاقة «لا تشغّل» يؤمّن المفتاح ضد إعادة التوصيل (القاعدة 2)، ويُقفل التأريض ليبقى مركّبًا.', 'Each socket takes a padlock. A padlock with a "do not operate" tag secures the switch against reconnection (rule 2); the earth is locked on too.') },
    { id: 'cable', title: T('حجرة الكابلات', 'Cable compartment'), body: T('وراء الغطاء نهايات الكابلات. قفل ميكانيكي: لا يُفتح الغطاء إلا والوحدة مؤرَّضة، وما دام مفتوحًا لا يُرفع التأريض ولا يُغلق المفتاح.', 'Behind the cover are the cable terminations. Interlock: the cover opens only when the unit is earthed, and while it is open the earth cannot be removed and the switch cannot close.'), labs: [LAB.ilock] },
    { id: 'bushing', inside: true, title: T('العوازل ونهايات الكابل', 'Bushings and cable connectors'), body: T('عوازل خارجية على جدار الخزان، عليها موصّلات T مغلّفة ومؤرَّضة الغلاف، تخرج منها كابلات أحادية القلب. يُربط غلاف كل كابل بمجمّع التأريض.', 'Outer-cone bushings on the tank wall carry screened T-connectors with single-core cables. Each cable screen is bonded to the earth bar.'), labs: [LAB.sc] },
    tee === 'fuse'
      ? { id: 'fuse', title: T('المصاهر (مفتاح بمصهر)', 'Fuses (fuse-switch)'), body: T('مصهرات الجهد المتوسط تحمي المحوّل من القصر. إذا انصهر واحد دفعت إبرته آلية المفتاح ففتحت الأطوار الثلاثة، فلا يبقى المحوّل على طورين. جرّب «عطل في جهة المحوّل».', 'Medium-voltage fuses protect the transformer against short circuits. When one blows, its striker trips the switch and opens all three phases, so the transformer is never left on two phases. Try "fault on the transformer side".'), labs: [LAB.tx] }
      : { id: 'fuse', title: T('قاطع الدائرة والمرحّل', 'Circuit-breaker and relay'), body: T('القاطع يقطع تيار العطل؛ يفصله مرحّل تيار زائد وأرضي (50/51، 50N/51N) يتغذّى من محوّلات التيار. مفتاح العزل ثلاثي الأوضاع معه لا يتحرّك إلا والقاطع مفتوح.', 'The circuit-breaker breaks fault current; an overcurrent and earth-fault relay (50/51, 50N/51N) fed from current transformers trips it. The 3-position disconnector with it moves only with the breaker open.'), labs: [LAB.idmt, LAB.tx] },
    { id: 'earthBar', title: T('مجمّع التأريض', 'Earth bar'), body: T('أرضيّة الوحدة الرئيسية في أسفل حجرات الكابلات. إليه تُربط أغلفة الكابلات وجسم الوحدة، ومنه إلى شبكة أرضيّة المحطة.', 'The unit\'s main earth at the bottom of the cable compartments. Cable screens and the enclosure connect to it, and it connects to the substation earth grid.') },
    { id: 'test', title: T('منفذ اختبار الكابل', 'Cable test access'), body: T('يسمح باختبار الكابل دون فكّ نهاياته. لا يُفتح إلا والوحدة مؤرَّضة، والاختبار يتمّ وفق إجراء اختبار معتمد ومن أشخاص مخوَّلين.', 'Lets the cable be tested without removing its terminations. It opens only when the unit is earthed; testing follows an approved test procedure by authorised persons.') },
  ];
}

/** The exploded view's groups, front to back when apart (names as in the glossary; D-102). `fuse` names the CB tee too. */
export function exNames(tee: 'fuse' | 'cb'): Record<'front' | 'cable' | 'fuse' | 'switch' | 'earthing' | 'busbar' | 'tank' | 'shell', Text> {
  return {
    front: T('لوحة التشغيل والآلية (المخطط التمثيلي، فتحتا الذراع، مصابيح VPIS، نابض تخزين الطاقة)', 'Operating panel and mechanism (mimic, lever sockets, VPIS lamps, the stored-energy spring)'),
    cable: T('حجرة الكابلات (الغطاء، العوازل ونهايات الكابل، مجمّع التأريض)', 'Cable compartment (cover, bushings and cable connectors, earth bar)'),
    fuse: tee === 'fuse' ? T('المصاهر في أنابيبها', 'The fuses in their canisters') : T('قاطع الدائرة (قواطع التفريغ)', 'The circuit-breaker (vacuum interrupters)'),
    switch: T('المفتاح ثلاثي الأوضاع (المحور وشفرات الأطوار الثلاثة)', 'The 3-position switch (shaft and the blades of the three phases)'),
    earthing: T('نقاط التأريض وقضيب التأريض الداخلي', 'Earthing contacts and the internal earth bar'),
    busbar: T('قضبان التوزيع (الباسبار)', 'Busbars'),
    tank: T('خزان غاز SF6 ومقياس ضغطه', 'SF6 gas tank and its pressure gauge'),
    shell: T('الغلاف الخارجي', 'Enclosure'),
  };
}

/** Public sources shown on both pages (research/15, research/07, research/X1). */
export const SOURCES: Text[] = [
  T('IEC 62271-200 (المفاتيح المعدنية المغلقة): الأقفال الميكانيكية الإلزامية، كما قُرئت في نسخة IS/IEC 62271-200 العامة.', 'IEC 62271-200 (metal-enclosed switchgear): mandatory interlocks, read in the public IS/IEC 62271-200 adoption.'),
  T('IEC 62271-102 (مفاتيح التأريض) و IEC 62271-105 (المفتاح بمصهر: إبرة المصهر تفتح الأقطاب الثلاثة).', 'IEC 62271-102 (earthing switches) and IEC 62271-105 (switch-fuse: a fuse striker opens all three poles).'),
  T('مواصفة SEC العامة 32-SDMS-01 Rev.03، البند 5.5: أقفال الوحدة الحلقية (لا انتقال مباشر من مغلق إلى أرضي، لا فتح لحجرة الكابل إلا مؤرَّضة).', 'SEC public specification 32-SDMS-01 Rev.03 §5.5: RMU interlocks (no direct ON→Earth, cable box only when earthed).'),
  T('قواعد السلامة الخمس لمعيار EN 50110-1 كما تصفها مصادر ثانوية منشورة (لم يُقرأ نصّ المعيار نفسه).', 'The five safety rules of EN 50110-1 as public secondary sources describe them (the standard\'s own text was not read).'),
  T('دليل سلامة تشغيلي منشور لشركة توزيع بريطانية: ترتيب برنامج التبديل، ومؤشّرات VPIS ليست دليلًا على غياب الجهد، وفحص الأطوار قبل إغلاق الحلقة.', 'A UK distribution operator\'s published operational safety manual: order of a switching schedule, VPIS is not proof of dead, phasing before closing a ring.'),
  T('IEC 62271-213:2021 (أنظمة بيان الجهد ووجوده، وتحلّ محلّ IEC 61243-5:1997 وIEC 62271-206) كما تلخّصها مصادر ثانوية (غير مؤكَّد): غياب البيان لا يثبت غياب الجهد.', 'IEC 62271-213:2021 (voltage detecting and indicating systems; replaces IEC 61243-5:1997 and IEC 62271-206) as secondary sources summarise it (unverified): no indication does not prove no voltage.'),
];

export const fmt = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''));

/**
 * One case card per field procedure (teaching rule 8, D-101): the scenario, what is involved, and what it decides, with
 * the kit's wording (CaseCard). It names no step and no order: the steps are the exercise (evidence field.isolate and
 * field.restore), and the five rules on the page are their frame.
 */
export const FIELD_CASE: Record<'isolate' | 'restore', { title: Text; scenario: Text; involved: Text; decides: Text }> = {
  isolate: {
    title: T('حالة: عمل على نهاية كابل في وحدة RMU', 'Case: work on a cable termination in an RMU'),
    scenario: T('قسم كابل بين الوحدتين A و B متغذٍّ من طرفيه، وطاقم يحتاج أن يبدّل نهايته في الوحدة A.', 'A cable section between RMUs A and B is fed from both ends, and a crew needs to replace its termination in RMU A.'),
    involved: T('برنامج التبديل المعتمد، والوحدتان A و B بأقفالهما وأقفال التأمين، وكاشف جهد مُختبَر، وتصريح العمل، وقواعد جهة التشغيل.', 'The approved switching schedule, RMUs A and B with their interlocks and padlocks, a tested voltage detector, the permit to work, and the network operator\'s rules.'),
    decides: T('متى يصير القسم مكانًا آمنًا للعمل، ومتى يصدر تصريح العمل.', 'When the section becomes a safe place of work, and when the permit to work can be issued.'),
  },
  restore: {
    title: T('حالة: إعادة القسم إلى الخدمة بعد العمل', 'Case: returning the section to service after the work'),
    scenario: T('انتهى العمل على نهاية الكابل في الوحدة A، والقسم ما زال معزولًا ومؤرَّضًا تحت التصريح.', 'The work on the cable termination in RMU A is finished, and the section is still isolated and earthed under the permit.'),
    involved: T('المسؤول عن العمل وتصريحه، وبرنامج التبديل المعتمد، والوحدتان A و B، وقواعد جهة التشغيل.', 'The person in charge of the work and the permit, the approved switching schedule, RMUs A and B, and the network operator\'s rules.'),
    decides: T('متى يُلغى التصريح ويعود القسم إلى الخدمة.', 'When the permit is cancelled and the section goes back into service.'),
  },
};
