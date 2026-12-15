import type { Text } from './teach';

/**
 * The one wording of the lab template (teaching rule 9, docs/TEACHING-RULES.md, D-097). Every lab that uses the template
 * kit (src/lab/kit/template.tsx) shows these exact labels; a lab never writes its own variant of them.
 */
const T = (ar: string, en: string): Text => ({ ar, en });

/** How a value is obtained (rule 1). */
export type How = 'given' | 'measured' | 'calculated' | 'chosen' | 'constant' | 'assumed';
/** The usual source document of a value (rule 5). */
export type Doc = 'sld' | 'nameplate' | 'datasheet' | 'manual' | 'test' | 'settings' | 'study' | 'planning' | 'survey' | 'records' | 'standard' | 'assumption' | 'lab' | 'choice';

export const HOW: Record<How, Text> = {
  given: T('معطى', 'Given'),
  measured: T('يُقاس', 'Measured'),
  calculated: T('يُحسب', 'Calculated'),
  chosen: T('يُختار (ضبط أو تصميم)', 'Chosen (a setting or a design choice)'),
  constant: T('ثابت من معيار', 'Constant from a standard'),
  assumed: T('مفترض', 'Assumed'),
};

export const DOC: Record<Doc, Text> = {
  sld: T('المخطط أحادي الخط (SLD)', 'Single-line diagram (SLD)'),
  nameplate: T('لوحة بيانات الجهاز (nameplate)', 'Equipment nameplate'),
  datasheet: T('ورقة بيانات المصنّع (datasheet)', 'Maker\'s datasheet'),
  manual: T('دليل المصنّع (manual)', 'Maker\'s manual'),
  test: T('تقرير اختبار المصنع (routine test report)', 'Routine test report'),
  settings: T('جدول ضبط المرحّلات (setting sheet)', 'Relay setting sheet'),
  study: T('دراسة القصر من شركة التوزيع (network study)', 'Utility network study (fault levels)'),
  planning: T('معايير التخطيط لدى شركة التوزيع أو الكود (planning standard)', 'Utility planning standard or code'),
  survey: T('قياسات الموقع (site survey)', 'Site survey (measurements)'),
  records: T('سجلات مركز التحكم (SCADA ونظام إدارة الانقطاعات وسجل المشتركين)', 'Control-centre records (SCADA, the outage management system, the customer register)'),
  standard: T('المعيار (IEC أو IEEE)', 'The standard (IEC or IEEE)'),
  assumption: T('افتراض في هذا المختبر', 'An assumption of this lab'),
  lab: T('يُحسب في هذا المختبر', 'Calculated in this lab'),
  choice: T('اختيار من يُجري الحساب', 'The choice of whoever does the calculation'),
};

export const TPL = {
  // symbol table (rule 1, rule 5)
  symCap: T('الرموز: المعنى، الوحدة، وكيف تحصل على القيمة ومن أين', 'Symbols: meaning, unit, how the value is obtained and where it comes from'),
  symCapF: T('رموز هذه المعادلة', 'Symbols in this formula'),
  symCols: [T('الرمز', 'Symbol'), T('المعنى', 'Meaning'), T('الوحدة', 'Unit'), T('كيف تحصل عليه', 'How it is obtained'), T('المصدر المعتاد', 'Usual source')] as const,
  noUnit: T('بلا وحدة', 'no unit'),
  symWait: T('يُشرح بعد أن تجيب عن أسئلة الشاشة {n} في «جرّب».', 'Explained once you have answered the questions of screen {n} in «Try».'),
  symOpen: T('رموز هذا المختبر ومصادرها', 'Symbols of this lab and their sources'),
  // overview → topics → how to use (rule 10)
  overview: T('نظرة عامة', 'Overview'),
  topics: T('في هذه الصفحة', 'On this page'),
  topicN: T('الموضوع {n}', 'Topic {n}'),
  howTo: T('كيف تستخدم هذا', 'How to use this'),
  // case card (rule 8)
  scenario: T('ما يحدث', 'Scenario'),
  involved: T('ما يدخل فيها', 'What is involved'),
  decides: T('ما الذي تقرّره', 'What it decides'),
  // notes (rule 11)
  assume: T('افتراض', 'Assumption'),
  note: T('ملاحظة', 'Note'),
  // step-by-step formula (focus aids)
  stepMode: T('ابنِ المعادلة خطوة بخطوة', 'Build the formula step by step'),
  fullMode: T('اعرض المعادلة كاملة', 'Show the whole formula'),
  next: T('الخطوة التالية', 'Next step'),
  prev: T('الخطوة السابقة', 'Previous step'),
  again: T('من البداية', 'From the start'),
  stepOf: T('الخطوة {n} من {of}', 'Step {n} of {of}'),
  adds: T('نضيف', 'We add'),
  // worked example (rule 4)
  inputs: T('المدخلات', 'Inputs'),
  inputsNote: T('كل قيمة: الرمز = القيمة والوحدة، ثم مصدرها المعتاد.', 'Each value: symbol = value and unit, then its usual source.'),
  steps: T('الحساب خطوة بخطوة', 'The calculation, step by step'),
  limit: T('حدّ مبني', 'Built limit'),
  now: T('الخطوة الحالية', 'Current step'),
  // «للمتقدمين» parts that wait for the screens (review r4 C-3/C-4)
  advLater: T('تظهر ملاحظات أخرى هنا بعد أن تجيب عن أسئلة الشاشات في «جرّب».', 'More notes appear here once you have answered the screens\' questions in «Try».'),
  // variants of one general formula (rule 2)
  variant: T('الحالة', 'Variant'),
};
