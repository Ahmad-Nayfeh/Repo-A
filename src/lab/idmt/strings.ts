import type { Text } from '../kit/teach';
import type { QuizItem } from '../kit/teach';

/** Lab text (Arabic first). Numbers in the text use Western digits (D-034). Lab-local so it ships in the lazy chunk. */
const T = (ar: string, en: string): Text => ({ ar, en });

export const S = {
  title: T('الحماية الزمنية العكسية والتنسيق', 'Inverse-time protection and grading'),
  down: T('المرحّل القريب من العطل (المغذّي)', 'Downstream relay (feeder)'),
  up: T('المرحّل الأعلى (القاطع الرئيسي)', 'Upstream relay (incomer)'),
  curveL: T('شكل المنحنى', 'Curve shape'),
  curve: { IEC_SI: T('عكسي قياسي SI', 'Standard inverse SI'), IEC_VI: T('عكسي شديد VI', 'Very inverse VI'), IEC_EI: T('عكسي جدًّا EI', 'Extremely inverse EI') },
  pickup: T('تيار الالتقاط Is', 'Pickup current Is'),
  fault: T('تيار العطل المارّ', 'Through-fault current'),
  xAxis: T('التيار (A)', 'Current (A)'),
  yAxis: T('الزمن (s)', 'Time (s)'),
  plotT: T('منحنيا الزمن والتيار للمرحّلين', 'Time–current curves of the two relays'),
  worstAt: T('أسوأ نقطة', 'worst point'),
  noTrip: T('لا يفصل', 'no trip'),
  okAll: T('التنسيق سليم عند كل التيارات حتى أقصى عطل.', 'Grading holds at every current up to the maximum fault.'),
  failAt: T('التنسيق لا يتحقق عند كل التيارات.', 'Grading does not hold at every current.'),
  worst: T('أصغر هامش عند', 'Smallest margin at'),
  need: T('المطلوب', 'needed'),
  tryIntro: T('مرحّلان على مغذٍّ واحد. حرّك تيار العطل وراقب زمن كل مرحّل. الهدف: أن يفصل القريب من العطل أولًا، وأن ينتظر الأعلى هامشًا كافيًا عند كل تيار، لا عند تيار واحد فقط.',
    'Two relays on one feeder. Move the fault current and watch each relay\'s time. The goal: the relay nearest the fault trips first, and the upstream relay waits a sufficient margin at every current, not just one.'),
  u1: T('المرحّل الزمني العكسي يفصل أسرع كلما زاد التيار. معادلة IEC 60255-151 تعطي الزمن:', 'An inverse-time relay trips faster as current rises. The IEC 60255-151 equation gives the time:'),
  lawL: T('معادلة الزمن العكسي', 'Inverse-time equation'),
  u2: T('بالقيم الحالية للمرحّل القريب:', 'With the downstream relay\'s current values:'),
  liveL: T('المعادلة بالقيم الحالية', 'Equation with current values'),
  u3: T('فوق 20 ضعف Is يُعامَل المنحنى ثابتًا في معظم الأجهزة؛ هذا اصطلاح مصنّعين وليس جزءًا من معادلة IEC.', 'Above 20 × Is most devices treat the curve as flat; this is a vendor convention, not part of the IEC equation.'),
  u4: T('هامش التنسيق: يجب أن ينتظر المرحّل الأعلى زمن المرحّل القريب، وزمن فتح قاطعه، وهامش أمان:', 'Grading margin: the upstream relay must wait for the downstream relay, its breaker\'s opening time, and a safety margin:'),
  marginL: T('شرط هامش التنسيق', 'Grading margin condition'),
  u5: T('مهم: إذا اختلف شكلا المنحنيين (مثلًا EI تحت SI) فقد ينجح الهامش عند أقصى عطل ويفشل عند تيار متوسط. لذلك يُفحص الهامش على مدى التيارات كله.', 'Important: if the two curve shapes differ (for example EI under SI), the margin can pass at the maximum fault and fail at a medium current. So the margin is checked across the whole current range.'),
  chal: T('مرحّل SI بإعداد TMS = 0.15 و Is = 400 A. ما زمن فصله عند 4000 A؟', 'An SI relay with TMS = 0.15 and Is = 400 A. What is its operating time at 4000 A?'),
  chalHint: T('احسب I/Is أولًا، ثم ارفعها للأس 0.02.', 'Work out I/Is first, then raise it to the power 0.02.'),
  adv1: T('منحنيات IEEE C37.112 تضيف حدًّا ثابتًا B إلى المعادلة، ولها ثوابت مختلفة. المحرك يدعمها لكن هذا المختبر يعرض منحنيات IEC فقط.', 'IEEE C37.112 curves add a constant term B and use different constants. The engine supports them; this lab shows the IEC curves only.'),
  adv2: T('في الواقع تُضاف عناصر لحظية (high-set) وحماية أرضية منفصلة، ويُراعى خطأ المحوّلات وتجاوز الزمن (overshoot). قيمة CTI هنا نموذجية.', 'In practice high-set elements and separate earth-fault protection are added, and CT error and overshoot are allowed for. The CTI here is a typical value.'),
  grid1: T('في غرفة التحكم، كل مغذٍّ عليه مرحّل، وفوقه مرحّل القاطع الرئيسي. حين يفصل القاطع الرئيسي بدل مرحّل المغذّي، تنقطع الكهرباء عن مغذّيات سليمة: هذا ما يمنعه التنسيق.', 'In the control room each feeder has a relay, with the incomer relay above it. When the incomer trips instead of the feeder relay, healthy feeders lose supply: that is what grading prevents.'),
} as const;

export const QUIZ: QuizItem[] = [
  {
    id: 'q1',
    stem: T('زاد تيار العطل من 2 ضعف Is إلى 10 أضعاف. ماذا يحدث لزمن مرحّل زمني عكسي؟', 'The fault current rises from 2 × Is to 10 × Is. What happens to an inverse-time relay\'s operating time?'),
    enStem: 'Inverse-time relay: effect of higher fault current on operating time',
    options: [{ id: 'a', text: T('يقلّ', 'It decreases') }, { id: 'b', text: T('يزيد', 'It increases') }, { id: 'c', text: T('لا يتغير', 'It does not change') }],
    answer: 'a',
    wrong: { b: T('هذا عكس فكرة «الزمن العكسي»: تيار أكبر يعني فصلًا أسرع.', 'That is the reverse of "inverse time": more current means faster tripping.'), c: T('الزمن الثابت هو سلوك مرحّل DT، لا المرحّل العكسي.', 'Constant time is how a DT relay behaves, not an inverse one.') },
    solution: T('في المعادلة يكبر المقام (I/Is)^α − 1 مع التيار، فيصغر الزمن.', 'In the equation the denominator (I/Is)^α − 1 grows with current, so the time falls.'),
  },
  {
    id: 'q2',
    stem: T('الهامش سليم عند أقصى عطل. هل هذا يكفي للحكم بأن التنسيق سليم؟', 'The margin is fine at the maximum fault. Is that enough to say grading is correct?'),
    enStem: 'Is checking the grading margin only at maximum fault current sufficient?',
    options: [{ id: 'a', text: T('نعم دائمًا', 'Yes, always') }, { id: 'b', text: T('فقط إذا كان للمنحنيين الشكل نفسه', 'Only if both curves have the same shape') }, { id: 'c', text: T('لا، يجب الفحص عند أقل تيار فقط', 'No, check only at the minimum current') }],
    answer: 'b',
    wrong: { a: T('منحنيان مختلفا الشكل قد يتقاطعان عند تيار متوسط، فينعكس الترتيب.', 'Curves of different shapes can cross at a medium current, reversing the order.'), c: T('أقل تيار نقطة واحدة أيضًا؛ المشكلة قد تكون في الوسط.', 'The minimum current is also one point; the problem can be in between.') },
    solution: T('مع منحنيين من الشكل نفسه يبقى الهامش في اتجاه واحد على المدى كله. مع شكلين مختلفين افحص المدى كله، كما يفعل هذا المختبر.', 'With curves of the same shape the margin keeps one direction over the range. With different shapes check the whole range, as this lab does.'),
  },
  {
    id: 'q3',
    stem: T('أي تعديل يجعل المرحّل الأعلى أبطأ عند كل التيارات دون تغيير تيار التقاطه؟', 'Which change makes the upstream relay slower at every current without changing its pickup?'),
    options: [{ id: 'a', text: T('زيادة TMS', 'Raise TMS') }, { id: 'b', text: T('زيادة Is', 'Raise Is') }, { id: 'c', text: T('تغيير المنحنى إلى EI', 'Change the curve to EI') }],
    answer: 'a',
    wrong: { b: T('زيادة Is تغيّر تيار الالتقاط نفسه، وهذا ما طُلب تجنّبه.', 'Raising Is changes the pickup itself, which the question rules out.'), c: T('EI يجعل المرحّل أسرع عند التيارات العالية وأبطأ عند المنخفضة؛ ليس أبطأ عند كل التيارات.', 'EI makes the relay faster at high currents and slower at low ones; not slower everywhere.') },
    solution: T('TMS معامل ضرب: يرفع المنحنى كله رأسيًّا بالنسبة نفسها.', 'TMS is a multiplier: it shifts the whole curve up by the same ratio.'),
  },
];
