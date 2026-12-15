import type { Text } from '../kit/teach';
import type { Sym, FormulaDef } from '../kit/template';

/**
 * The teaching template's data for the interlocking lab (docs/TEACHING-RULES.md, D-097, D-101). Screen 1 is the "but…
 * so…" chain; screens 2-4 are predict-first; screen 5 is the synthesis. A topic's prose, formula, notes and worked
 * example wait for its screen (topics 3 and 5 for the earlier screens whose keys they state as well). What is open before
 * the screens (overview, the symbols' printed forms and the meanings without `wait`, topic titles, transition lines, case
 * cards, how-to-use) holds no key: not the backfeed (C1) or the key freed by earthing (C2), not the first key step (C3)
 * or the closed chain of locks (C4), not the shortest delay (C5) or the hidden defect (C6), not the chain checks' keys,
 * and not which layer reaches which hazard (screen 5). The interlock kinds are terms, not symbols: the chain names each
 * one only once its break is seen (METHOD), so they are defined in the topics, not in the overview (decision D-101).
 * Item ids and every `gs.labilock.*` key are unchanged; the key scheme is an assumption pending the owner (NEEDS-AHMAD §12).
 */
const T = (ar: string, en: string): Text => ({ ar, en });

export const OVERVIEW = T(
  'كيف تمنع أقفال التشغيل (التعشيق) الحركة الخطأ في الوقت الخطأ: سلسلة تبني الطبقات واحدة بعد أخرى، ثم خط تغذية تجرّب عليه العمليات الخطأ، ثم مهمة بالمفاتيح المعدنية، ثم توقيت مخطّط حجب بين المرحّلات، ثم اختيار الطبقة لكل خطر. «جرّب» يطلب منك أن تتوقّع أولًا، و«افهم» يجمع الأفكار والمعادلة والمثال المحلول بعد كل شاشة، و«تحقّق» يختبرك.',
  'How interlocks stop the wrong move at the wrong time: a chain that builds the layers one after another, then a line-up on which you try the wrong operations, then a task with metal keys, then the timing of a blocking scheme between relays, then a choice of layer for each hazard. «Try» asks you to predict first, «Understand» gathers the ideas, the formulas and the worked example after each screen, «Check» tests you.',
);

const sym = (id: string, tex: string, show: string, m: Text, unit: string, how: Sym['how'], src: Sym['src'], from?: Text, wait?: number | number[]): Sym => ({ id, tex, show, m, unit, how, src, from, wait });
const KEYS = T('مخطّط المفاتيح في هذا المختبر، على شكل مثال منشور لمصنّع', 'this lab\'s key scheme, shaped on a maker\'s published example');
const MAN = T('دليل المرحّل (زمن التشغيل)', 'the relay manual (operating times)');

export const SYMS: Sym[] = [
  sym('L', 'L', 'L', T('المفتاح المعدني لقفل قاطع الجهد المنخفض: لا يخرج منه إلا والقاطع مفتوح', 'The metal key of the LV breaker lock: it leaves that lock only while the breaker is open'), '', 'assumed', ['manual', 'assumption'], KEYS, 3),
  sym('S', 'S', 'S', T('المفتاح المعدني لباب المحوّل: يحرّره قفل التأريض بعد التأريض، ويُحبس في قفل الباب ما دام الباب مفتوحًا', 'The metal key of the transformer door: the earthing lock frees it once earthed, and the door lock holds it while the door is open'), '', 'assumed', ['manual', 'assumption'], KEYS, [2, 3]),
  sym('tst', 't_{start}', 't_start', T('زمن بدء مرحّل المغذّي: من لحظة العطل حتى يلتقط المرحّل', 'Start time of the feeder relay: from fault inception until the relay picks up'), 'ms', 'given', ['manual'], MAN),
  sym('tout', 't_{out}', 't_out', T('زمن ملامس الخرج في مرحّل المغذّي', 'Operating time of the feeder relay\'s output contact'), 'ms', 'given', ['manual'], MAN),
  sym('tpath', 't_{path}', 't_path', T('زمن طريق الإشارة: سلك مباشر، أو مرحّل مساعد، أو رسالة على شبكة المحطة', 'Time of the signal path: a direct wire, an auxiliary relay, or a station-network message'), 'ms', 'given', ['manual', 'datasheet'], T('دليل المرحّل المساعد أو ورقة بيانات شبكة المحطة', 'the auxiliary relay\'s manual or the station network\'s datasheet')),
  sym('tin', 't_{in}', 't_in', T('زمن تعرّف المرحّل الوارد على الدخل', 'Input recognition time of the incomer relay'), 'ms', 'given', ['manual'], MAN),
  sym('tarr', 't_{arr}', 't_arr', T('زمن وصول إشارة الحجب: من لحظة العطل حتى يتعرّف عليها المرحّل الوارد', 'Arrival time of the blocking signal: from fault inception until the incomer relay recognises it'), 'ms', 'calculated', ['lab'], T('الموضوع 4', 'topic 4'), 4),
  sym('m', 'm', 'm', T('الهامش الزمني فوق زمن الوصول، يغطّي تفاوت الأزمنة', 'The time margin above the arrival time, covering the spread of the times'), 'ms', 'chosen', ['settings'], T('جدول الضبط؛ 20 ms في أمثلة المختبر', 'the setting sheet; 20 ms in the lab\'s examples'), 4),
  sym('Tmin', 'T_{min}', 'T_min', T('أقصر تأخير للمرحّل الوارد يبقى انتقائيًا', 'The shortest incomer relay delay that stays selective'), 'ms', 'calculated', ['lab'], T('الموضوع 4', 'topic 4'), 4),
  sym('T', 'T', 'T', T('تأخير المرحّل الوارد القصير: ما ينتظره إشارة حجب قبل أن يفصل', 'The incomer relay\'s short delay: how long it waits for a blocking signal before it trips'), 'ms', 'chosen', ['settings'], undefined, 4),
  sym('tcb', 't_{CB}', 't_CB', T('زمن فتح القاطع', 'Opening time of the breaker'), 'ms', 'given', ['datasheet'], T('ورقة بيانات القاطع؛ 60 ms في المختبر', 'the breaker datasheet; 60 ms in the lab')),
  sym('tbus', 't_{bus}', 't_bus', T('مدة عطل القضبان: من لحظة العطل حتى يفتح القاطع الوارد', 'Duration of a busbar fault: from fault inception until the incomer breaker has opened'), 'ms', 'calculated', ['lab'], T('الموضوع 4', 'topic 4'), 4),
  sym('Tg', 'T_g', 'T_g', T('تأخير المرحّل الوارد دون حجب، حين يُنسَّق زمنيًا مع مرحّلات المغذّيات', 'The incomer relay\'s delay without blocking, when it is graded in time with the feeder relays'), 'ms', 'chosen', ['settings'], T('دراسة التنسيق وجدول الضبط', 'the grading study and the setting sheet'), [1, 4]),
  sym('dt', '\\Delta t', 'Δt', T('كم أبكر يُفصل عطل القضبان مع الحجب', 'How much earlier a busbar fault is cleared with blocking'), 'ms', 'calculated', ['lab'], T('الموضوع 4', 'topic 4'), 4),
];

const st = (s: string, ar: string, en: string) => ({ sym: s, say: T(ar, en) });
export const FORMULAS: Record<string, FormulaDef> = {
  arr: { id: 'arr', name: T('زمن وصول الإشارة', 'Signal arrival time'), syms: ['tarr', 'tst', 'tout', 'tpath', 'tin'], steps: [
    st('tarr', 'ما نحسبه: متى يتعرّف المرحّل الوارد على الإشارة.', 'What we compute: when the incomer relay recognises the signal.'),
    st('tst', 'مرحّل المغذّي يبدأ…', 'The feeder relay starts…'),
    st('tout', '…ثم يغلق ملامس خرجه…', '…then its output contact closes…'),
    st('tpath', '…ثم تقطع الإشارة طريقها…', '…then the signal travels its path…'),
    st('tin', '…ثم يتعرّف المرحّل الوارد على الدخل.', '…then the incomer relay recognises the input.'),
  ] },
  tmin: { id: 'tmin', name: T('أقصر تأخير انتقائي', 'Shortest selective delay'), syms: ['Tmin', 'tarr', 'm'], steps: [
    st('Tmin', 'ما نحسبه: أقصر تأخير يبقى انتقائيًا.', 'What we compute: the shortest delay that stays selective.'),
    st('tarr', 'زمن وصول الإشارة…', 'The signal\'s arrival time…'),
    st('m', '…زائد الهامش.', '…plus the margin.'),
  ] },
  sel: { id: 'sel', name: T('شرط الانتقائية', 'The selectivity condition'), syms: ['T', 'Tmin'], steps: [
    st('T', 'التأخير المضبوط في المرحّل الوارد…', 'The delay set in the incomer relay…'),
    st('Tmin', '…لا يقل عن أقصر تأخير انتقائي.', '…is not shorter than the shortest selective delay.'),
  ] },
  bus: { id: 'bus', name: T('مدة عطل القضبان مع الحجب', 'Busbar fault duration with blocking'), syms: ['tbus', 'T', 'tcb'], steps: [
    st('tbus', 'ما نحسبه: كم يبقى عطل القضبان.', 'What we compute: how long a busbar fault lasts.'),
    st('T', 'تأخير المرحّل الوارد…', 'The incomer relay\'s delay…'),
    st('tcb', '…زائد زمن فتح القاطع.', '…plus the breaker\'s opening time.'),
  ] },
  save: { id: 'save', name: T('ما يوفّره الحجب', 'What blocking saves'), syms: ['dt', 'Tg', 'T'], steps: [
    st('dt', 'ما نحسبه: كم أبكر يُفصل عطل القضبان.', 'What we compute: how much earlier the busbar fault is cleared.'),
    st('Tg', 'التأخير دون حجب…', 'The delay without blocking…'),
    st('T', '…ناقص التأخير مع الحجب؛ زمن القاطع واحد في الحالتين فيُطرح.', '…minus the delay with blocking; the breaker time is the same in both and cancels.'),
  ] },
};

export const TOPICS = {
  chain: {
    title: T('السلسلة: لماذا توجد كل طبقة', 'The chain: why each layer exists'),
    case: {
      title: T('حالة: تجهيز محوّل ليدخله طاقم', 'Case: making a transformer ready for a crew to enter'),
      scenario: T('مشغّل يفصل تفرّعًا في RMU ومحوّله، ليعمل طاقم داخل المحوّل.', 'An operator switches out an RMU tee-off and its transformer, so a crew can work inside the transformer.'),
      involved: T('برنامج التبديل، والمعدّات وأقفالها، ومرحّلات الحماية.', 'The switching schedule, the switchgear and its interlocks, and the protection relays.'),
      decides: T('ما تضيفه كل طبقة من التعشيق، بالترتيب الذي يضيفها به المصمّم.', 'What each layer of interlocking adds, in the order a designer adds it.'),
    },
  },
  lineup: {
    title: T('خط التغذية: أيّ طبقة تمنع ماذا', 'The line-up: which layer refuses what'),
    bridge: T('الموضوع التالي: الطبقات على خط تغذية واحد، عملية بعد عملية.', 'Next: the layers on one feeder line-up, one operation at a time.'),
    case: {
      title: T('حالة: خط تغذية من تفرّع RMU إلى لوحة الجهد المنخفض', 'Case: a line-up from an RMU tee-off to the LV board'),
      scenario: T('خط تغذية واحد، وطبقات تعشيق تختار أيّها مركّب.', 'One feeder line-up, with a choice of which interlock layers are fitted.'),
      involved: T('وصف المصنّع لأقفال المعدّات، والمخطط أحادي الخط لخط التغذية.', 'The maker\'s description of the equipment\'s interlocks, and the line-up\'s single-line diagram.'),
      decides: T('أيّ عملية خطأ ترفضها كل طبقة، وما الذي يمرّ.', 'Which wrong operation each layer refuses, and what gets through.'),
    },
  },
  task: {
    title: T('المهمة: دخول المحوّل ثم إعادته إلى الخدمة', 'The task: into the transformer and back into service'),
    bridge: T('الموضوع التالي: المهمة نفسها خطوة خطوة، بالمفاتيح المعدنية وبالإجراء.', 'Next: the task itself, step by step, with the metal keys and the procedure.'),
    case: {
      title: T('حالة: طاقم يدخل محوّلًا يغذّيه تفرّع RMU', 'Case: a crew enters a transformer fed from an RMU tee-off'),
      scenario: T('طاقم يحتاج أن يدخل المحوّل، ثم يُعاد كل شيء إلى الخدمة.', 'A crew needs to enter the transformer; then everything goes back into service.'),
      involved: T('مخطّط المفاتيح من المصنّع، وكاشف جهد مُختبَر، وبرنامج التبديل.', 'The maker\'s key scheme drawing, a tested voltage detector, and the switching schedule.'),
      decides: T('ترتيب العمليات، وما يبقى على المشغّل أن يتحقّق منه بنفسه.', 'The order of the operations, and what the operator still checks in person.'),
    },
  },
  block: {
    title: T('توقيت مخطّط الحجب', 'The timing of a blocking scheme'),
    bridge: T('الموضوع التالي: من أقفال يدوية إلى إشارة بين المرحّلات، وتوقيتها.', 'Next: from hand-operated locks to a signal between relays, and its timing.'),
    case: {
      title: T('حالة: لوحة جهد متوسط بقاطع وارد وأربعة مغذّيات', 'Case: an MV switchboard with an incomer and four feeders'),
      scenario: T('مرحّل كل مغذٍّ يرسل إشارة حجب إلى مرحّل القاطع الوارد حين يرى عطلًا.', 'Each feeder relay sends a blocking signal to the incomer relay when it sees a fault.'),
      involved: T('أدلة المرحّلات (أزمنة البدء والخرج والدخل)، وورقة بيانات القاطع، وجدول الضبط.', 'The relay manuals (start, output and input times), the breaker datasheet, and the setting sheet.'),
      decides: T('تأخير المرحّل الوارد القصير، وكم يبقى عطل على القضبان.', 'The incomer relay\'s short delay, and how long a busbar fault lasts.'),
    },
  },
  pick: {
    title: T('أيّ طبقة لأيّ خطر', 'Which layer for which hazard'),
    bridge: T('الموضوع التالي: كل الطبقات معًا، وكيف تختار بينها.', 'Next: all the layers together, and how to choose between them.'),
    case: {
      title: T('حالة: سبعة أخطار في RMU والمحطة والشبكة', 'Case: seven hazards in an RMU, a substation and the network'),
      scenario: T('سبعة أخطار، لكل واحد أجهزته ومسافاته.', 'Seven hazards, each with its own devices and distances.'),
      involved: T('أين الأجهزة، وهل يصلها يد أو سلك أو مرحّل.', 'Where the devices are, and whether a hand, a wire or a relay can reach them.'),
      decides: T('الطبقة التي تصل إلى كل خطر، وطريقة فشلها التي يجب الاحتياط لها.', 'The layer that can reach each hazard, and the way it fails that must be guarded.'),
    },
  },
};

export const PROSE = {
  chain: T('كل طبقة أُضيفت لكسر واحد فيما قبلها: الإجراء يعتمد على إنسان، والقفل الميكانيكي يصل إلى لوحة واحدة، والمفاتيح المحتجزة تحمل الشرط باليد بين معدّات منفصلة، والتعشيق الكهربائي يصل إلى الخلايا والأوامر عن بُعد لكنه يحتاج تغذية، ومنطق الحماية يعمل بين المرحّلات. الجدول يلخّص السلسلة.', 'Each layer was added for one break of the ones before it: the procedure relies on a person, the mechanical interlock reaches one panel, trapped keys carry a condition by hand between separate equipment, the electrical interlock reaches panels and remote commands but needs a supply, and protection logic acts between relays. The table sums up the chain.'),
  lineup: T('بأقفال ميكانيكية فقط يأتي كل رفض من داخل اللوحة: مفتاح العزل لا يتحرّك والقاطع مغلق، ومفتاح التأريض يمرّ بوضع «مفتوح». وتأريض كابل يغذّيه المولّد عكسيًا عبر المحوّل يمرّ، لأن لا قفل في اللوحة يرى قاطع الجهد المنخفض ولا المولّد. والتعشيق الكهربائي يحتاج تغذيته المساعدة: التصميم الذي يسمح فقط بشرط مُكهرَب يوقف كل شيء إن انقطعت، والتصميم الذي يمنع فيه مرحّل مُكهرَب يترك الأخطاء تمرّ.', 'With mechanical interlocks only, every refusal comes from inside the panel: the disconnector does not move while the breaker is closed, and the earthing switch passes through open. Earthing a cable the generator feeds back through the transformer gets through, because no lock in the panel sees the LV breaker or the generator. The electrical interlock needs its auxiliary supply: a design that permits only on an energised condition stops everything when the supply is lost; a design in which an energised relay prevents lets mistakes through.'),
  task: T('المفتاح L يحمل الشرط الأول: قاطع الجهد المنخفض مفتوح ومقفل. يدخل قفل التأريض فيسمح بالتأريض ويبقى فيه محبوسًا؛ والتأريض يحرّر المفتاح S، و S يفتح الباب ويبقى محبوسًا ما دام مفتوحًا. والإعادة إلى الخدمة تمرّ بالسلسلة نفسها معكوسة. المفاتيح ترفض الترتيب الخطأ، أما التحقّق من غياب الجهد عند الكابل قبل التأريض وعند المحوّل قبل الباب فيبقى على المشغّل.', 'Key L carries the first condition: the LV breaker open and locked. It goes into the earthing lock, which then allows earthing and keeps L; earthing frees key S, and S opens the door and stays trapped while the door is open. Back to service runs the same chain in reverse. The keys refuse a wrong order; proving dead at the cable before earthing and at the transformer before the door stays with the operator.'),
  block: T('في مخطّط الحجب تسابق الإشارة تأخير المرحّل الوارد T. يبقى المخطّط انتقائيًا إن وصلت الإشارة قبل انتهاء T بهامش m على الأقل، ومع الحجب يُفصل عطل القضبان بعد T بدل التأخير المنسَّق زمنيًا T_g.', 'In a blocking scheme the signal races the incomer relay\'s delay T. The scheme stays selective if the signal arrives at least a margin m before T expires, and with blocking a busbar fault is cleared after T instead of the time-graded delay T_g.'),
  pick: T('لا طبقة أفضل من الأخرى في كل شيء: كل طبقة تُختار لمداها، ولكل واحدة طريقة فشل يجب أن تقع على الجهة الآمنة. والإجراء يبقى فوقها كلها.', 'No layer beats the others at everything: each is chosen for its reach, and each has a way of failing that must fall on the safe side. The procedure stays above them all.'),
};

export const NOTES = {
  keys: T('أقفال المفاتيح وترتيبها افتراض هذا المختبر على شكل مثال منشور لمصنّع؛ المخطّط الحقيقي يتبع رسم المفاتيح من المصنّع.', 'The key locks and their order are this lab\'s assumption, shaped on a maker\'s published example; a real scheme follows the maker\'s key drawing.'),
  spare: T('نسخة احتياطية غير مضبوطة من مفتاح تهزم المخطّط كله: المفاتيح مرمّزة، والنسخ تحت الضبط.', 'An uncontrolled spare copy of a key defeats the whole scheme: keys are coded, and copies are kept under control.'),
  times: T('الأزمنة في المختبر توضيحية على شكل مثال منشور لمصنّع؛ النموذج يعدّ التأخير من لحظة العطل. أزمنة أي مرحّل حقيقي من دليله.', 'The lab\'s times are illustrative, shaped on a maker\'s published example; the model counts the delay from fault inception. A real relay\'s times come from its manual.'),
  superv: T('إن ضاعت الإشارة فصل هذا المخطّط أكثر مما يلزم؛ لذلك تُراقَب قناة الحجب باستمرار.', 'Lose the signal and this scheme trips more than needed; that is why the blocking channel is supervised continuously.'),
  proc: T('الإجراء فوق كل الطبقات: التحقّق من غياب الجهد وتصريح العمل في كل مرة، وما لا تراه أي طبقة، مثل الطرف البعيد للكابل.', 'The procedure sits above every layer: proving dead and the permit to work every time, and what no layer can see, such as the far end of the cable.'),
  model: T('نموذج تعليمي عام بطبقات مبسّطة؛ لا يمثّل تصميم أي مصنّع ولا قواعد أي جهة تشغيل.', 'A generic teaching model with simplified layers; it shows no maker\'s design and no operator\'s rules.'),
};

export const HOWTO: Text[] = [
  T('اجمع المدخلات: وصف المصنّع للأقفال ومخطّط المفاتيح، وبرنامج التبديل، وللحجب أدلة المرحّلات وجدول الضبط.', 'Collect the inputs: the maker\'s description of the interlocks and the key scheme drawing, the switching schedule, and for blocking the relay manuals and the setting sheet.'),
  T('لتسلسل تبديل: اتبع الترتيب الذي تسمح به الأقفال، وتحقّق حيث يطلب الإجراء (الموضوعان 2 و 3).', 'For a switching sequence: follow the order the interlocks allow, and check where the procedure asks you to (topics 2 and 3).'),
  T('لمخطّط حجب: اضبط تأخير المرحّل الوارد بالتوقيت في الموضوع 4.', 'For a blocking scheme: set the incomer relay\'s delay with the timing of topic 4.'),
  T('لخطر جديد: اختر الطبقة كما في الموضوع 5.', 'For a new hazard: choose the layer as in topic 5.'),
  T('لا تتجاوز تعشيقًا أبدًا، واتبع قواعد جهة عملك وتصريح العمل.', 'Never defeat an interlock; follow your employer\'s rules and the permit to work.'),
];

/** Intro of the worked example (rule 4: the inputs block carries every number; the intro only says what is asked). */
export const WORKED = {
  e1: T('الخطوتان الثانية والرابعة عليك.', 'The second and fourth steps are yours.'),
};
