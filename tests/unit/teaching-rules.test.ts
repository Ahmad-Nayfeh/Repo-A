import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
// @ts-expect-error plain ESM helper without types
import { scan } from '../../scripts/dashes.mjs';
// @ts-expect-error plain ESM helper without types
import { stTerms, fullTex, stepCount } from '../../scripts/vite/texsteps.mjs';
import { TPL, HOW, DOC } from '../../src/lab/kit/templateText';
import type { Sym, FormulaDef } from '../../src/lab/kit/template';
import * as TPT from '../../src/lab/tprot/teach';
import * as SCT from '../../src/lab/sc/teach';
import { PATH as SC_PATH, PATH_UI as SC_PATH_UI } from '../../src/lab/sc/path';
import * as IDT from '../../src/lab/idmt/teach';
import * as CAT from '../../src/lab/cable/teach';
import * as TXT from '../../src/lab/tx/teach';
import * as P3T from '../../src/lab/3ph/teach';
import * as POT from '../../src/lab/power/teach';
import * as LOT from '../../src/lab/load/teach';
import * as EAT from '../../src/lab/earth/teach';
import * as PVT from '../../src/lab/pv/teach';
import * as RET from '../../src/lab/rel/teach';
import * as ILT from '../../src/lab/ilock/teach';
import * as RES from '../../src/lab/rel/strings';
import * as ILS from '../../src/lab/ilock/strings';
import * as CAS from '../../src/lab/cable/strings';
import * as TXS from '../../src/lab/tx/strings';
import * as EAS from '../../src/lab/earth/strings';
import { _symTokens } from '../../src/lab/kit/teach';
import { en as EN } from '../../src/i18n/en';
import { ar as AR } from '../../src/i18n/ar';
import TPF from '../../src/lab/tprot/tprot.texmap';
import SCF from '../../src/lab/sc/sc.texmap';
import IDF from '../../src/lab/idmt/idmt.texmap';
import CAF from '../../src/lab/cable/cable.texmap';
import TXF from '../../src/lab/tx/tx.texmap';
import P3F from '../../src/lab/3ph/3ph.texmap';
import POF from '../../src/lab/power/power.texmap';
import LOF from '../../src/lab/load/load.texmap';
import EAF from '../../src/lab/earth/earth.texmap';
import PVF from '../../src/lab/pv/pv.texmap';
import REF from '../../src/lab/rel/rel.texmap';
import ILF from '../../src/lab/ilock/ilock.texmap';

/**
 * The teaching rules (docs/TEACHING-RULES.md, D-097) that a test can hold: rule 12 (no en or em dash in user-facing
 * text, whole app), rules 1/3 (every formula symbol defined, formulas in symbols only) for the labs on the template,
 * rule 9 (one wording: the template's labels exist in both languages) and M8 (no item key in the template texts).
 */
type Tex = string;
const texmap = (lab: string) => JSON.parse(readFileSync(`src/lab/${lab}/${lab}.texmap`, 'utf8')) as Record<string, Tex | { tex: Tex }>;
const texOf = (v: Tex | { tex: Tex }) => (typeof v === 'string' ? v : v.tex);

/** Labs on the template; every other lab with formulas is listed in LATER (phases 2-4 of research/AUDIT-teaching-rules.md). */
const PILOTS: Record<string, { SYMS: Sym[]; FORMULAS: Record<string, FormulaDef>; mathml: Record<string, string> }> = {
  tprot: { SYMS: TPT.SYMS, FORMULAS: TPT.FORMULAS, mathml: TPF },
  sc: { SYMS: SCT.SYMS, FORMULAS: SCT.FORMULAS, mathml: SCF },
  // phase 2 (D-099)
  idmt: { SYMS: IDT.SYMS, FORMULAS: IDT.FORMULAS, mathml: IDF },
  cable: { SYMS: CAT.SYMS, FORMULAS: CAT.FORMULAS, mathml: CAF },
  tx: { SYMS: TXT.SYMS, FORMULAS: TXT.FORMULAS, mathml: TXF },
  // phase 3 (D-100)
  '3ph': { SYMS: P3T.SYMS, FORMULAS: P3T.FORMULAS, mathml: P3F },
  power: { SYMS: POT.SYMS, FORMULAS: POT.FORMULAS, mathml: POF },
  load: { SYMS: LOT.SYMS, FORMULAS: LOT.FORMULAS, mathml: LOF },
  earth: { SYMS: EAT.SYMS, FORMULAS: EAT.FORMULAS, mathml: EAF },
  pv: { SYMS: PVT.SYMS, FORMULAS: PVT.FORMULAS, mathml: PVF },
  // phase 4 (D-101)
  rel: { SYMS: RET.SYMS, FORMULAS: RET.FORMULAS, mathml: REF },
  ilock: { SYMS: ILT.SYMS, FORMULAS: ILT.FORMULAS, mathml: ILF },
};
/** every lab is on the template since D-101: a new lab joins PILOTS, never this list */
const LATER: string[] = [];

/** TeX left once every \st{n}{…} is cut out: only constants and layout commands may remain (rule 3). */
const ALLOWED_CMDS = new Set(['frac', 'sqrt', 'left', 'right', 'cdot', 'times', 'max', 'min', 'geq', 'leq', 'qquad', 'quad', 'approx', 'cos', 'sin', 'tan', 'ln', 'sum']);
/**
 * constants of a formula: √3, √2 (the peak of a sine), 2π, a square, 1, 2 as the base of a doubling (IEC 60076-7 ageing), the
 * 4 of Dwight's ln(4L/a), the IEC 60909 constants of K_T, and the imaginary unit j
 */
const CONSTANTS = ['\\sqrt{3}', '\\sqrt{2}', '2\\pi', '^2', '-1', '1+', '2\\,', '3\\,', '0.95', '0.6', '\\mathrm{j}'];
/** constants allowed in one formula only (review r4 I-6): Dwight's 4, the base 2 of the ageing doubling, 1 − PF² */
const ONLY: Record<string, string[]> = { 'earth/rod': ['4\\,'], 'load/v': ['2^'], 'power/tan': ['1-'], 'rel/ens': ['{60}'] };
function residue(tex: Tex, extra: string[] = []): string {
  let r = tex;
  for (const [a, b] of [...(stTerms(tex) as [number, number, number, string][])].reverse()) r = r.slice(0, a) + r.slice(b);
  for (const c of [...extra, ...CONSTANTS]) r = r.split(c).join(' ');
  return r.replace(/\\([A-Za-z]+)/g, (m, name: string) => (ALLOWED_CMDS.has(name) ? ' ' : m)).replace(/\\[,;! ]/g, ' ');
}

describe('rule 12: no en dash or em dash in user-facing text', () => {
  it('src string literals, template text, JSX text and index.html', () => {
    const hits = (scan() as { file: string; line: number; text: string }[]).map((h) => `${h.file}:${h.line} ${h.text}`);
    expect(hits).toEqual([]);
  });
});

describe('rules 1 and 3: every formula symbol is defined, with its source; formulas are symbols only', () => {
  for (const [lab, P] of Object.entries(PILOTS)) {
    const src = texmap(lab);
    const byId = new Map(P.SYMS.map((s) => [s.id, s]));
    it(`${lab}: symbol table entries are complete and unique`, () => {
      expect(byId.size).toBe(P.SYMS.length);
      expect(new Set(P.SYMS.map((s) => s.show)).size, 'one printed form per symbol').toBe(P.SYMS.length);
      for (const s of P.SYMS) {
        expect(s.m.ar && s.m.en, s.id).toBeTruthy();
        expect(s.src.length, `${s.id}: a usual source document`).toBeGreaterThan(0);
        for (const d of s.src) expect(DOC[d], `${s.id}: ${d}`).toBeDefined();
        expect(HOW[s.how], s.id).toBeDefined();
        if (s.how === 'assumed') expect(s.src, `${s.id}: an assumed value names the assumption`).toContain('assumption');
      }
    });
    it(`${lab}: every texmap formula has its data, and every formula's terms are its symbols in step order`, () => {
      expect(Object.keys(P.FORMULAS).sort()).toEqual(Object.keys(src).sort());
      for (const [id, f] of Object.entries(P.FORMULAS)) {
        const tex = texOf(src[id]!);
        expect(f.id).toBe(id);
        expect(stepCount(tex), `${id}: one step per symbol`).toBe(f.steps.length);
        expect(new Set(f.steps.map((s) => s.sym)), `${id}: the table lists exactly the stepped symbols`).toEqual(new Set(f.syms));
        for (const [, , n, body] of stTerms(tex) as [number, number, number, string][]) {
          const s = byId.get(f.steps[n - 1]!.sym);
          expect(s, `${id}: step ${n} symbol`).toBeDefined();
          expect(body, `${id}: step ${n} adds ${s!.id}`).toBe(s!.tex);
        }
        for (const st of f.steps) expect(st.say.ar && st.say.en, `${id}: screen-reader text per step`).toBeTruthy();
        // nothing but constants and layout outside the symbols (rule 3)
        const r = residue(tex, ONLY[`${lab}/${id}`]);
        expect(r, `${id}: ${r}`).not.toMatch(/[A-Za-z]|\d/);
        expect(fullTex(tex)).not.toContain('\\st');
      }
    });
    it(`${lab}: the build emits the full formula and one per step`, () => {
      for (const f of Object.values(P.FORMULAS)) {
        expect(P.mathml[f.id]).toMatch(/^<math/);
        for (let k = 1; k <= f.steps.length; k++) {
          expect(P.mathml[`${f.id}.${k}`], `${f.id}.${k}`).toContain('k-hl');
          if (k < f.steps.length) expect(P.mathml[`${f.id}.${k}`]).toContain('k-todo');
        }
      }
    });
  }
  it('labs not yet on the template are listed for later phases (the list shrinks as each lab is retrofitted)', () => {
    const labs = readdirSync('src/lab', { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== 'kit').map((d) => d.name);
    expect([...labs].sort()).toEqual([...Object.keys(PILOTS), ...LATER].sort());
    for (const l of Object.keys(PILOTS)) expect(existsSync(`src/lab/${l}/teach.ts`), l).toBe(true);
  });
});

describe('rule 9: one template wording', () => {
  it('every template label exists in both languages, without dashes', () => {
    const all = [...Object.values(TPL).flatMap((v) => (Array.isArray(v) ? v : [v])), ...Object.values(HOW), ...Object.values(DOC)] as { ar: string; en: string }[];
    for (const t of all) { expect(t.ar).toMatch(/[؀-ۿ]/); expect(t.en.length).toBeGreaterThan(1); expect(`${t.ar}${t.en}`).not.toMatch(/[–—]/); }
  });
});

/** Collect every Arabic and English text of a module (ar/en pairs, nested). */
function texts(o: unknown, out: string[] = [], seen = new Set<unknown>()): string[] {
  if (!o || typeof o !== 'object' || seen.has(o)) return out;
  seen.add(o);
  for (const [k, v] of Object.entries(o as Record<string, unknown>)) {
    if ((k === 'ar' || k === 'en') && typeof v === 'string') out.push(v);
    else if (typeof v === 'object') texts(v, out, seen);
  }
  return out;
}

describe('M8: the template texts (shown before the screens) hold no item key', () => {
  it('tprot', () => {
    const t = `${texts(TPT).join('\n')}\n${sub('tprot')}`;
    for (const k of ['409.3', '502.1', '502.0', '0.293', '4870', '0.1 A']) expect(t, k).not.toContain(k);
  });
  it('idmt (keys of C1-C7 and Q3, and the word keys of C2 and Q3)', () => {
    const t = `${texts(IDT).join('\n')}\n${sub('idmt')}`;
    for (const k of ['0.428', '0.400', '0.300', '0.073', '0.325', 'غير مضمون', 'على مدى التيارات', 'not guaranteed', 'across the range', 'rely on the margin', 'قبل أن تعتمد الهامش', 'every current', 'كل التيارات']) expect(t, k).not.toContain(k);
  });
  // cable and tx are predict-first: their formulas and notes wait for the screens; what is open is checked here
  // what is open before the screens: the overview, the symbol rows without a `wait`, topics (titles, bridges, case cards), how-to-use
  // a waiting row still prints its symbol, unit, how and source (review r4 C-1, I-6): those are open too
  /** the lab's subtitle (catalogue card and page header) and the texts open on every screen of the lab (review r5 I-6) */
  const sub = (lab: string) => [EN[`lab_${lab}_d` as keyof typeof EN], AR[`lab_${lab}_d` as keyof typeof EN]].join('\n');
  const ALWAYS: Record<string, unknown> = { rel: [RES.S.ringData, RES.S.grid.g3, RES.S.grid.note, RES.S.title], ilock: [ILS.S.model, ILS.S.safety, ILS.S.adv.notModel, ILS.S.title] };
  const open = (m: { OVERVIEW: unknown; SYMS: Sym[]; TOPICS: unknown; HOWTO: unknown }, lab: string) => [texts({ o: m.OVERVIEW, s: m.SYMS.filter((x) => x.wait === undefined), t: m.TOPICS, h: m.HOWTO, a: ALWAYS[lab] }), m.SYMS.map((x) => x.show), sub(lab)].flat().join('\n');
  it('cable (keys of C1-C10 and the remedies of Q4/Q5)', () => {
    const t = open(CAT, 'cable');
    for (const k of ['293', '234.5', '2.52', '64.4', '240 mm²', '278', 'less than 384', 'أقل من 384', 'doubles', 'يتضاعف', 'shorter feeder', 'مغذٍّ أقصر', 'faster protection', 'حماية أسرع', 'clears the fault faster', 'تفصل العطل أسرع',
      // review r3 C-4, I-4: C6 (a voltage check of its own), C9 (the screen and the earth fault), C3 (grouping lowers)
      'three checks', 'ثلاثة فحوص', 'checks of daily operation', 'فحصان للتشغيل', 'beside the heat', 'بجانب فحص الحرارة', 'screen withstands', 'الشاشة المعدنية', '1 for a cable alone', 'لكابل وحده']) expect(t, k).not.toContain(k);
  });
  it('tx (keys of C1-C18 and their word keys)', () => {
    const t = open(TXT, 'tx');
    for (const k of ['1443', '24.06', '3.990', '3.35', '349.6', '389.7', '33.47', '308.4', '450.1', 'ثلث القدرة', 'third', 'تتساوى', 'equal', 'انعدام الجهد', 'proved dead', 'proving', 'سعوي', 'متقدم', 'leading', 'capacitive', 'لفّات أقل', 'fewer turns', 'التتابع الصفري', 'zero-sequence', 'zero sequence',
      // review r3 C-1, C-2, C-3, I-4: C14 (two lines), C15 (current at no load), Q6 (the conditions), Q5 (what the MV side sees)
      'two MV lines', 'two lines', 'خطّي', 'third line', 'الثالث', 'circulat', 'الدائر', 'angle and ratio', 'الزاوية والنسبة', 'vector group and the ratio', 'مجموعة التوصيل والنسبة', 'MV side sees', 'تراه الجهة المتوسطة']) expect(t, k).not.toContain(k);
  });
  // phase 3 (D-100): every lab is predict-first; numbers and word keys of each «جرّب» and «تحقّق» item
  it('3ph (keys of C1-C8 and Q2: √3, the delta current, the neutral, constant power)', () => {
    const t = open(P3T, '3ph');
    for (const k of ['400', '√3', '34.6', '11.5', '6400', '55.4', '10 Ω', '0 A', 'phasor', 'متّجه', 'cancel', 'يلغي', 'arithmetic', 'حسابي', 'constant', 'ثابتة', 'three times', 'ثلاث مرات', 'from U_LL and the connection', 'من U_LL وطريقة التوصيل']) expect(t, k).not.toContain(k);
  });
  it('power (keys of C1-C13 and Q2/Q4: √2, lag, net zero, P unchanged, 1/PF)', () => {
    const t = open(POT, 'power');
    for (const k of ['325', '10.78', '1150', '1992', '10 kVA', '270.6', '1.43', '2.04', '247.4', '247.9', '0.952', '62 %', '72 kvar', '√2', 'lag', 'متأخر', 'leading', 'متقدم', 'back and forth', 'يذهب ويعود', 'net zero', 'صافيها صفر', 'does not change', 'stays the same', 'لا تتغيّر', 'square', 'مربّع', '1/PF', 'rises', 'يزيد', 'from P, U_LL and PF', 'topics 3 and 4', 'الموضوعين 3 و 4']) expect(t, k).not.toContain(k);
  });
  it('load (keys of C1-C10, Q5/Q6: the air added as it is, the doubling, the slow oil, the vector sum, cooler hours)', () => {
    const t = open(LOT, 'load');
    for (const k of ['106.4', '2.83', '19 h', '16:4', '1.78', '496.9', '7.1', '99.0', '180 min', '6 K', 'twice', 'مرتين', 'double', 'يضاعف', 'تضاعف', 'exponential', 'أُسّي', 'as it is', 'كما هو', 'hour or two', 'ساعة إلى ساعتين', 'cooler hours', 'ساعات أبرد', 'square', 'مربّع']) expect(t, k).not.toContain(k);
  });
  it('earth (keys of C1-C13 and the spec\'s key list)', () => {
    const t = open(EAT, 'earth');
    for (const k of ['2785', '6130', '886.5', '666', '81 V', '40.39', '22.49', '12.03', '8.85', 'about twice', 'نحو الضعف', 'ten times', 'عشرة أضعاف', 'proportional', 'طرديًا', 'quarter', 'الربع', 'crowd', 'تتزاحم', '56 %', '1/r', 'some kilovolts', 'بضعة', 'falls fast', 'سريعًا', 'neutral is bonded', 'التعادل موصول', 'bonding', 'الربط', 'order of work', 'ترتيب العمل', 'procedure', 'إجراء', 'rods it needs', 'low earthing resistance', 'مقاومة تأريض منخفضة']) expect(t, k).not.toContain(k);
  });
  // phase 4 (D-101)
  it('rel (keys of C1-C11 and Q1-Q4: who goes off, the threshold, the indices, the FPI rule, the reclose, the capacity check)', () => {
    const t = open(RET, 'rel');
    for (const k of ['320', '21240', '143.9', '2.73', '1.73', '0.40', '52.7', '300 min', '305', '245', '0.1', '0.125', 'momentary', 'لحظي', 'MAIFI', 'every customer on the feeder', 'كل مشتركي المغذّي', 'only device', 'الجهاز الوحيد',
      'between A1 and A2', 'بين A1 و A2', 'last one that flagged', 'آخر مؤشر أشّر', 'reclos', 'إعادة إغلاق', 'يعيد إغلاق', 'what it can carry', 'ما يتسع له', 'stays off', 'يبقى منقطع', 'A3 and A4', 'A3 و A4', 'rises', 'يرتفع', 'falls', 'ينخفض',
      'SAIFI falls', 'proving dead', 'انعدام الجهد', 'permit', 'تصريح', 'divided by every', 'على كل المشتركين', 'customer served', 'مشترك مخدوم', '3 min', '5 min', 'Ofgem',
      // review r5 I-2: the capacity check (C10, chain step cap)
      'before the repair', 'قبل الإصلاح', 'other feeder', 'المغذّي الآخر', 'open point closes', 'إغلاق نقطة الفتح']) expect(t, k).not.toContain(k);
  });
  it('ilock (keys of C1-C6, QA, the chain checks and screen 5\'s picks)', () => {
    const t = open(ILT, 'ilock');
    for (const k of ['65', '85 ms', '160', '400 ms', 'feeds back', 'عكسيًا', 'freed by', 'يحرّره', 'trapped', 'محبوس', 'LV breaker first', 'قاطع الجهد المنخفض أولًا', 'closed chain', 'سلسلة مغلقة', 'defect', 'العيب', 'stays hidden', 'outside the panel', 'خارج اللوحة',
      'one panel', 'اللوحة الواحدة', 'separate equipment', 'معدّات منفصلة', 'remote command', 'الأوامر عن بُعد', 'far end', 'الطرف البعيد', 'graded', 'منسَّق', 'fail-safe', 'يفشل إلى المنع', 'trapped key', 'المفاتيح المحتجزة', 'electrical interlock', 'التعشيق الكهربائي', 'reverse blocking', 'الحجب العكسي',
      // review r5 C-1, I-1: C2's key (a metal key), QA's and the picks' reach, the block fix
      'metal key', 'المفاتيح المعدنية', 'مفتاح معدني', 'key scheme', 'مخطّط المفاتيح', 'inside the panel', 'داخل اللوحة', 'between equipment', 'بين المعدّات', 'blocking signal', 'إشارة حجب', 'what gets through', 'ما الذي يمرّ']) expect(t, k).not.toContain(k);
  });
  it('pv (keys of C1-C17, Q3/Q5 and the spec\'s key list)', () => {
    const t = open(PVT, 'pv');
    for (const k of ['15.6', '19.5', '98.7', '98.8', '51.0', '51.1', '61.3', '175.7', '1.30', '145.4', '156.8', '−61', 'higher than the busbar', 'أعلى من جهد القضبان', 'half', 'النصف', '300 s', 'r/x', 'R/X', 'reverse', 'عكسي', 'negative', 'سالب', 'sympathetic', 'الفصل الخاطئ', 'blinding', 'عمى الحماية', 'voltage falls', 'ينخفض', 'rise', 'ارتفاع']) expect(t, k).not.toContain(k);
  });
  // the chain is the oracle (review r3 I-5): a chain step that waits (`needs`, `afterItems`) holds back its fix, so no open
  // text may say most of that fix (60 % of its words of four letters or more, in one sentence)
  for (const [lab, chain, m] of [['cable', CAS.CHAIN_CABLE, CAT], ['tx', TXS.CHAIN_TX, TXT], ['earth', EAS.CHAIN_EARTH, EAT], ['rel', RES.CHAIN_REL, RET], ['ilock', ILS.CHAIN, ILT]] as const) {
    it(`${lab}: no open text restates the fix of a chain step that waits`, () => {
      const words = (x: string) => new Set(x.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 4));
      const sentences = open(m, lab).split(/(?<=[.؛;:!?])\s+|\n/);
      // a step that waits holds back its fix; so does a step with a check, until its check is answered (review r5 I-6)
      for (const st of chain.filter((c) => c.needs !== undefined || c.afterItems !== undefined || c.check !== undefined)) {
        for (const lng of ['ar', 'en'] as const) {
          const w = words(st.so[lng]);
          if (w.size < 3) continue;
          for (const se of sentences) {
            const sw = words(se), hit = [...w].filter((x) => sw.has(x)).length;
            expect(hit / w.size, `${st.id} (${lng}) in «${se}»`).toBeLessThan(0.6);
          }
        }
      }
    });
  }
  it('sc (keys of C1-C10 and Q2, and C9\'s key word)', () => {
    // with the fault-current path's open steps and labels (D-102; its waiting steps are checked in sc-path.test.ts)
    const path = texts({ u: SC_PATH_UI, s: Object.values(SC_PATH).flatMap((p) => p.steps.filter((x) => !x.wait).map((x) => x.text)) });
    const t = `${texts(SCT).join('\n')}\n${sub('sc')}\n${path.join('\n')}`;
    for (const k of ['7.84', '9.31', '3.88', '0.86', '855', '22.47', '36.95', '618', '0.70', 'أكبر', 'larger']) expect(t, k).not.toContain(k);
  });
});

describe('rule 1, one printed form: the prose symbol mapper changes symbols only (review r3 I-2, I-3)', () => {
  const nodes = (x: string) => _symTokens(x).filter((n) => typeof n === 'object' && n !== null).length;
  it('possessives, contractions and words stay text', () => {
    for (const x of ["F's time at I", "T's curve", "11 o'clock", "the feeder A's breaker trips", "the maker's guide", "doesn't", 'In-phase part A', 'Is the grading correct?', 'In the lab'])
      expect(nodes(x), x).toBe(0);
  });
  it('symbols still change', () => {
    for (const x of ["M'", 'S″k', "z'_L", "c'_0L", 'I_n', 'k_θ', 'M^α']) expect(nodes(x), x).toBe(1);
  });
});

/**
 * Phase 4 (D-101): the app texts. The gallery, the encyclopedia, the model notes and the grading rules carry no vague
 * quantifier without its value (rule 6; the word list of the audit, with the false friends of each language excepted:
 * "normally open point" is a term, «عن بعضها» means "from each other", «بضعف» means "at twice"); each model note and
 * encyclopedia note has the kit's label (rule 11); every grading rule has a source or is labelled an assumption, and its
 * value comes from the engine (rules 3 and 5); each field procedure has a case card in both languages (rule 8).
 */
import { SIMPLIFICATIONS } from '../../src/ui/notes';
import { GR_RULES } from '../../src/ui/gradingRules';
import { CODEX } from '../../src/career/codex';
import { FIELD_CASE } from '../../src/rmu/strings';
import * as GR from '../../src/engine/grading';
const { CTI_S, INRUSH_MULT, INRUSH_S, WITHSTAND_S, LV_MIN_S, HS_REACH, T_OVERLOAD, MIN_OP_S, TMS_MIN, TMS_MAX, SK_MIN_FACTOR } = GR;
describe('phase 4: the app texts (D-101)', () => {
  const VAGUE_EN = /\b(about(?! it\b)|roughly|approximately|a little|slightly|some|usually|typically|mostly|often|a few|nearly|almost|largely|likely|(?<!how |as )many(?! turns)|normally(?![- ]open))\b/i;
  const VAGUE_AR = /(تقريبًا|قليلًا|نحو \d|(?<!عن |وب)بعض|عادةً|غالبًا|قرابة|حوالي|بضع(?!ف)|في الغالب)/;
  it('gallery, encyclopedia, model notes and grading rules: no vague quantifier (rule 6)', () => {
    // a chain check's wrong options (och(…), o(…)) state a misconception on purpose and are not checked
    const files = ['src/lab/rel/strings.ts', 'src/lab/ilock/strings.ts', 'src/lab/rel/teach.ts', 'src/lab/ilock/teach.ts', 'src/rmu/strings.ts', 'src/rmu/txStrings.ts', 'src/rmu/cableStrings.ts', 'src/rmu/subStrings.ts', 'src/career/codex.ts', 'src/ui/notes.ts', 'src/ui/gradingRules.ts', 'src/workshop/bigpicture.ts'];
    const hits: string[] = [];
    for (const f of files) readFileSync(f, 'utf8').split('\n').forEach((l, i) => {
      if (/^\s*(\/\/|\*|\/\*)/.test(l) || /\b(och|o)\('/.test(l)) return;
      const m = l.match(VAGUE_EN) ?? l.match(VAGUE_AR);
      if (m) hits.push(`${f}:${i + 1} «${m[0]}»`);
    });
    expect(hits).toEqual([]);
  });
  it('every model note and encyclopedia note is labelled «افتراض» or «ملاحظة» (rule 11)', () => {
    for (const s of SIMPLIFICATIONS) expect(['assume', 'note'], s.id).toContain(s.kind);
    for (const c of CODEX) if (c.note) { expect(['assume', 'note'], c.id).toContain(c.note.kind); expect(c.note.text.ar && c.note.text.en, c.id).toBeTruthy(); }
  });
  it('grading rules: a source or the assumption label, a symbol, and the engine\'s values (rules 1, 3, 5)', () => {
    for (const r of GR_RULES) { expect(r.rule.ar && r.rule.en && r.sym && r.value).toBeTruthy(); if (r.src) expect(r.src.ar && r.src.en).toBeTruthy(); }
    const vals = GR_RULES.map((r) => r.value).join(' | ');
    for (const v of [`${CTI_S} s`, `k_in = ${INRUSH_MULT}`, `t_in = ${INRUSH_S * 1000} ms`, `t_wd = ${WITHSTAND_S} s`, `t_LV = ${LV_MIN_S} s`, `k_hs = ${HS_REACH}`, `k_ol = ${T_OVERLOAD}`, `${MIN_OP_S * 1000} ms`, `${TMS_MIN}-${TMS_MAX}`, `${SK_MIN_FACTOR} × S″k`]) expect(vals, v).toContain(v);
    // every exported number of the grading engine is in the table (MAX_CLEAR_S is the same 2 s as WITHSTAND_S): a new rule
    // constant fails here until the help shows it (review r5 I-4)
    const nums = Object.entries(GR).filter(([, v]) => typeof v === 'number').map(([k]) => k).sort();
    expect(nums).toEqual(['CTI_S', 'HS_REACH', 'INRUSH_MULT', 'INRUSH_S', 'LV_MIN_S', 'MAX_CLEAR_S', 'MIN_OP_S', 'SK_MIN_FACTOR', 'TMS_MAX', 'TMS_MIN', 'T_OVERLOAD', 'WITHSTAND_S']);
    expect(GR.MAX_CLEAR_S).toBe(WITHSTAND_S);
    expect(GR_RULES.filter((r) => r.src === null).length, 'assumptions are labelled, not hidden').toBeGreaterThan(0);
  });
  it('field procedures: one case card each, in both languages (rule 8)', () => {
    for (const k of ['isolate', 'restore'] as const) for (const f of ['title', 'scenario', 'involved', 'decides'] as const) { expect(FIELD_CASE[k][f].ar, `${k}.${f}`).toMatch(/[؀-ۿ]/); expect(FIELD_CASE[k][f].en.length).toBeGreaterThan(5); }
  });
});
