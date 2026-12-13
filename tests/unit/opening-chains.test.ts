import { describe, it, expect } from 'vitest';
import type { ButSoStep } from '../../src/lab/kit/ButSoChain';
import type { QuizItem } from '../../src/lab/kit/teach';
import * as CA from '../../src/lab/cable/strings';
import * as EA from '../../src/lab/earth/strings';
import * as SC from '../../src/lab/sc/strings';
import * as TX from '../../src/lab/tx/strings';
import * as RE from '../../src/lab/rel/strings';

/**
 * Opening "but… so…" chains of released labs (D-088 onwards; idmt has its own test): METHOD rules and no key of the lab's
 * reviewed items. A lab adds one row to LABS.
 */
interface Row { keyWords?: string[]; lab: string; steps: ButSoStep[]; texts: Record<string, { ar: string; en: string }>; mcq: QuizItem[]; screens: number; core: Record<string, string[]> }
const LABS: Row[] = [
  { lab: 'cable', steps: CA.CHAIN_CABLE, texts: CA.CHC, mcq: [CA.C1, CA.C3, CA.C4, CA.C6, CA.C7, CA.C9, CA.Q4, CA.Q5], screens: 4,
    // «تحقّق» Q4/Q5 open with the screens the chain waits for, so their remedies stay out of the chain
    keyWords: ['shorter feeder', 'مغذّيًا أقصر', 'مغذٍّ أقصر', 'clearing time', 'زمن الإزالة', 'faster protection', 'حماية أسرع', 'clears the fault faster', 'تفصل العطل أسرع'],
    core: { heat: ['سعة', 'rating'], site: ['معامل', 'correction', 'Iz'], group: ['تجميع', 'grouping'], vd: ['هبوط الجهد', 'voltage drop', 'voltage-drop'], sc: ['تحمّل القصر', 'short-circuit'], screen: ['تحمّل الشاشة', 'screen withstand'], pick: ['اختيار المقطع'] } },
  { lab: 'earth', steps: EA.CHAIN_EARTH, texts: EA.CHE, mcq: [EA.C1, EA.C3, EA.C4, EA.C6, EA.C7, EA.C9, EA.C10, EA.C11, EA.C12, EA.C13, EA.Q4, EA.Q5], screens: 4,
    // C3, C7, C9, C10 word keys and no safety verdict (owner decision O-1)
    keyWords: ['about twice', 'نحو الضعف', 'ten times', 'عشرة أضعاف', 'more than half', 'more than a quarter', 'tolerable', 'safe ', 'آمن', 'مسموح', 'earth end first', 'الطرف الأرضي أولًا'],
    core: { earth: ['التأريض', 'earthing'], epr: ['EPR', 'ارتفاع جهد الأرض'], touch: ['جهد اللمس', 'touch voltage', 'اللمس والخطوة'], rods: ['شبكة القضبان', 'set of rods'], transfer: ['الجهد المنقول', 'transferred'], rules: ['قواعد العمل', 'working rules'] } },
  { lab: 'sc', steps: SC.CHAIN_SC, texts: SC.CHS, mcq: [SC.C5, SC.C6, SC.C9, SC.C10, SC.Q2], screens: 3,
    // C9's key word in any form («الأكبر», "larger"), and C4's busbar note (c cancels) stays in «افهم»
    keyWords: ['أكبر', 'larger', 'bigger', 'cancels', 'يُلغى'],
    core: { source: ['ممانعة الشبكة المغذّية', 'source impedance'], complex: ['الجمع المركّب', 'complex'], distance: ['منحنى', 'plot of'], max: ['الحالة القصوى', 'maximum case', 'معامل جهد', 'voltage factor'],
      ner: ['NER', 'تأريض التعادل', 'earthing resistor'], earthEl: ['عنصر العطل الأرضي', 'earth-fault element', 'التيار المتبقّي', 'residual'], pu: ['الوحدة النسبية', 'per-unit'], mvSees: ['مرحّل الجهد المتوسط', 'MV relay'] } },
  { lab: 'tx', steps: TX.CHAIN_TX, texts: TX.CHT, mcq: [TX.C1, TX.C4, TX.C6, TX.C7, TX.C10, TX.C12, TX.C13, TX.C14, TX.C15, TX.C17, TX.Q4, TX.Q5, TX.Q6], screens: 6,
    // C7's and C12's word keys, C6 (a leading load raises the voltage), the tap direction (C10, Q4) and the delta's
    // zero-sequence reason (C14, Q5)
    keyWords: ['ثلث القدرة', 'نحو ثلث', 'third', 'تتساوى', 'equal', 'انعدام الجهد', 'proved dead', 'proving', 'تأريضه', 'سعوي', 'متقدم', 'leading', 'capacitive', 'لفّات أقل', 'fewer turns', 'الوضع', 'position', 'التتابع الصفري', 'zero-sequence', 'zero sequence', 'القدرة المقنّنة نفسها', 'same rated power'],
    core: { turns: ['نسبة التحويل', 'ratio'], rated: ['التيار المقنّن', 'rated current'], uk: ['جهد الممانعة', 'impedance voltage', 'uk'], reg: ['هبوط الجهد', 'voltage drop'],
      loss: ['المفاقيد', 'losses'], tap: ['مبدّل', 'tap changer'], neutral: ['تعادل', 'neutral'], group: ['مجموعة التوصيل', 'vector group', 'مثلث', 'delta'], par: ['التشغيل المتوازي', 'parallel'] } },
  { lab: 'rel', steps: RE.CHAIN_REL, texts: RE.CHR, mcq: [RE.C1, RE.C3, RE.C4, RE.C6, RE.C7, RE.C8, RE.C10, RE.Q2, RE.Q4], screens: 3,
    // C6 (CAIDI rises), the IEEE 1366 / Ofgem thresholds (C3, Q2) and Q4's safe-work steps stay out of the chain
    keyWords: ['CAIDI', 'Ofgem', 'MAIFI', 'خمس دقائق', 'five minutes', 'ثلاث دقائق', 'three minutes', 'انعدام الجهد', 'proving dead', 'proved dead', 'تصريح', 'permit', 'تأريض', 'earthing'],
    core: { nop: ['نقطة الفتح', 'NOP', 'open point'], isolate: ['عزل الكابل', 'isolat'], remote: ['عن بُعد', 'remote'], auto: ['FLISR', 'آلي', 'automatic'],
      indices: ['SAIDI', 'SAIFI'], mb: ['قاطع محمي', 'protected breaker', 'extra breaker'], fpi: ['مؤشر مرور', 'FPI', 'passage indicator'], cap: ['سعة', 'capacity'] } },
];
const words = (s: ButSoStep) => [s.but, s.so, s.name, s.check?.q, ...(s.check?.options ?? []), ...(s.check?.notes ?? []), s.check?.why].filter(Boolean) as { ar: string; en: string }[];

for (const r of LABS) describe(`${r.lab} opening chain`, () => {
  it('no digit in any chain text (no numeric key can appear)', () => {
    for (const t of [...Object.values(r.texts), ...r.steps.flatMap(words)]) { expect(t.ar, t.en).not.toMatch(/\d/); expect(t.en).not.toMatch(/\d/); }
  });
  it('no MCQ key text of the lab appears in the chain', () => {
    // case-insensitive (own review, D-088: «a larger section or a shorter feeder» was cable Q4's key in lower case)
    const txt = r.steps.flatMap(words).flatMap((t) => [t.ar, t.en]).join(' ').toLowerCase();
    for (const q of r.mcq) { const k = q.options.find((o) => o.id === q.answer)!.text; expect(txt, q.id).not.toContain(k.ar.toLowerCase()); expect(txt, q.id).not.toContain(k.en.toLowerCase()); }
    for (const k of r.keyWords ?? []) expect(txt, k).not.toContain(k.toLowerCase());
  });
  it('steps wait for screens in order; checks well formed with a note per wrong option', () => {
    let last = 0;
    for (const s of r.steps) {
      if (s.needs) { expect(s.needs).toBeGreaterThanOrEqual(last); expect(s.needs).toBeLessThanOrEqual(r.screens); last = s.needs; }
      if (s.check) {
        s.check.options.forEach((_, k) => (k === s.check!.answer ? expect(s.check!.notes?.[k] ?? null).toBeNull() : expect(s.check!.notes?.[k]).toBeTruthy()));
        for (const l of ['ar', 'en'] as const) { const n = s.check.options.map((o) => o[l].length); expect(Math.max(...n) / Math.min(...n), s.id).toBeLessThan(1.8); }
      }
    }
  });
  it('a part is named only from its own fix on', () => {
    const flat = (s: ButSoStep) => words(s).filter((t) => t !== s.name).flatMap((t) => [t.ar, t.en]).join(' ');
    r.steps.forEach((s, i) => {
      for (const c of r.core[s.id] ?? []) {
        for (const e of r.steps.slice(0, i)) expect(flat(e), `${s.id} «${c}» in ${e.id}`).not.toContain(c);
        expect(`${s.but.ar} ${s.but.en}`, `${s.id} break names «${c}»`).not.toContain(c);
      }
    });
    for (const c of Object.values(r.core).flat()) expect(`${r.texts.goal!.ar} ${r.texts.goal!.en} ${r.texts.start!.ar} ${r.texts.start!.en}`, c).not.toContain(c);
  });
});
