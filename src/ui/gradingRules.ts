import type { Text } from '../lab/kit/teach';
import { CTI_S, INRUSH_MULT, INRUSH_S, MIN_OP_S, TMS_MIN, LV_MIN_S, WITHSTAND_S, HS_REACH, SK_MIN_FACTOR } from '../engine/grading';

/**
 * The grading mode's rules as a table (teaching rules 1, 3, 5 and 11; D-101; replaces the one-sentence `grNote`): each
 * row is one check of src/engine/grading.ts with its symbol, its value (read from the engine's constants, so the help
 * cannot drift from the checks) and its source, or «افتراض» when no public source gives it. The notes below the table
 * say what the mode leaves out. No row gives a setting: the learner still finds the settings.
 */
const T = (ar: string, en: string): Text => ({ ar, en });
const ms = (s: number) => `${Math.round(s * 1000)} ms`;

export interface GradingRule { rule: Text; sym: string; value: string; src: Text | null }
export const GR_RULES: GradingRule[] = [
  { rule: T('تيار ضبط كل مرحّل أعلى من أقصى تيار حمل يمرّ به', 'Each relay\'s pickup current is above the largest load current through it'),
    sym: 'I_s > I_load', value: '-', src: T('دليل ABB لأتمتة التوزيع، القسم 8.2', 'ABB Distribution Automation Handbook, section 8.2') },
  { rule: T('مرحّلا التفرّع والمغذّي لا يعملان على تيار اندفاع المحوّل: k_in مرة التيار المقنن I_n مدة t_in', 'The tee-off and feeder relays do not operate on the transformer inrush: k_in times the rated current I_n for t_in'),
    sym: 't(k_in·I_n) > t_in', value: `k_in = ${INRUSH_MULT} · t_in = ${ms(INRUSH_S)}`, src: T('دليل مصاهر ABB للجهد المتوسط (افتراض الاندفاع فيه)', 'ABB MV fuse catalogue (its inrush assumption)') },
  { rule: T('هامش التنسيق بين مرحّل وما قبله، عند أكبر تيار عطل يراه الاثنان', 'The grading margin between a relay and the one upstream, at the largest fault current both see'),
    sym: 'CTI', value: `${CTI_S} s`, src: T('IEEE 242: من 0.25 إلى 0.4 s (عبر GE GET-8398)', 'IEEE 242: 0.25 to 0.4 s (via GE GET-8398)') },
  { rule: T('المرحّل الأول يفصل كل عطل في الجهد المتوسط خلال زمن تحمّل المعدّات، والمرحّل الاحتياطي كذلك', 'The first relay clears every MV fault within the equipment withstand time, and so does the backup relay'),
    sym: 't ≤ t_wd', value: `t_wd = ${WITHSTAND_S} s`, src: T('مواصفة SEC 51-SDMS-04 (تحمّل المحوّل)', 'SEC specification 51-SDMS-04 (transformer withstand)') },
  { rule: T('مرحّل التفرّع يترك لأجهزة الجهد المنخفض زمنًا على عطل أطراف الجهد المنخفض', 'The tee-off relay leaves time for the LV devices on a fault at the LV terminals'),
    sym: 't_T ≥ t_LV', value: `t_LV = ${LV_MIN_S} s`, src: null },
  { rule: T('الضبط العالي لمرحّل التفرّع لا يصل إلى أعطال الجهد المنخفض: k_hs مرة أكبر عطل على أطراف الجهد المنخفض', 'The tee-off relay\'s high-set does not reach LV faults: k_hs times the largest LV-terminal fault'),
    sym: 'I>> ≥ k_hs·I_LV', value: `k_hs = ${HS_REACH}`, src: null },
  { rule: T('أدنى مستوى قصر للمصدر: أحد محوّلي محطة التحويل خارج الخدمة', 'The smallest source fault level: one of the grid station\'s two transformers out of service'),
    sym: 'S″k,min', value: `${SK_MIN_FACTOR} × S″k`, src: null },
  { rule: T('أقصر زمن تشغيل للمرحّل، ومدى معامل الزمن', 'The shortest relay operating time, and the time multiplier range'),
    sym: 't_min · TMS', value: `${ms(MIN_OP_S)} · ${TMS_MIN}-1.0`, src: null },
];

export const GR_TEXT = {
  title: T('قواعد التنسيق وافتراضاته', 'Grading rules and assumptions'),
  cols: [T('القاعدة', 'Rule'), T('الرمز', 'Symbol'), T('القيمة', 'Value'), T('المصدر', 'Source')] as const,
  syms: T('I_s تيار الضبط، I_load أقصى تيار حمل، I_n التيار المقنن للمحوّل، t زمن تشغيل المرحّل، CTI هامش التنسيق، t_wd زمن التحمّل، I>> تيار الضبط العالي، I_LV أكبر عطل على أطراف الجهد المنخفض كما يُرى على 13.8 kV، S″k مستوى قصر المصدر، TMS معامل الزمن.', 'I_s pickup current, I_load largest load current, I_n the transformer\'s rated current, t relay operating time, CTI grading margin, t_wd withstand time, I>> high-set current, I_LV the largest LV-terminal fault as seen on the 13.8 kV side, S″k the source fault level, TMS time multiplier.'),
  assume: T('افتراض في هذا الوضع (لا مصدر منشور عام)', 'An assumption of this mode (no general public source)'),
  notes: [
    T('عناصر الطور فقط؛ تُهمل نسب محوّلات التيار وتشبّعها.', 'Phase elements only; current-transformer ratios and saturation are ignored.'),
    T('لا يُطلب من مرحّل المغذّي أن يحمي احتياطيًا أعطال الجهد المنخفض في المحوّلات الصغيرة.', 'The feeder relay is not required to back up LV faults on small transformers.'),
  ],
  par: T('التنسيق المرجعي بحث جشع وليس الأمثل - يمكنك التفوق عليه.', 'The reference grading is a greedy search, not an optimum - you can beat it.'),
};
