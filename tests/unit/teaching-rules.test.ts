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
import * as IDT from '../../src/lab/idmt/teach';
import * as CAT from '../../src/lab/cable/teach';
import * as TXT from '../../src/lab/tx/teach';
import TPF from '../../src/lab/tprot/tprot.texmap';
import SCF from '../../src/lab/sc/sc.texmap';
import IDF from '../../src/lab/idmt/idmt.texmap';
import CAF from '../../src/lab/cable/cable.texmap';
import TXF from '../../src/lab/tx/tx.texmap';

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
};
const LATER = ['3ph', 'earth', 'ilock', 'load', 'power', 'pv', 'rel'];

/** TeX left once every \st{n}{…} is cut out: only constants and layout commands may remain (rule 3). */
const ALLOWED_CMDS = new Set(['frac', 'sqrt', 'left', 'right', 'cdot', 'times', 'max', 'min', 'geq', 'leq', 'qquad', 'quad', 'approx', 'cos', 'sin', 'ln']);
/** constants of a formula: √3, a square, 1, the IEC 60909 constants of K_T, and the imaginary unit j */
const CONSTANTS = ['\\sqrt{3}', '^2', '-1', '1+', '2\\,', '3\\,', '0.95', '0.6', '\\mathrm{j}'];
function residue(tex: Tex): string {
  let r = tex;
  for (const [a, b] of [...(stTerms(tex) as [number, number, number, string][])].reverse()) r = r.slice(0, a) + r.slice(b);
  for (const c of CONSTANTS) r = r.split(c).join(' ');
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
        const r = residue(tex);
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
    const t = texts(TPT).join('\n');
    for (const k of ['409.3', '502.1', '502.0', '0.293', '4870', '0.1 A']) expect(t, k).not.toContain(k);
  });
  it('idmt (keys of C1-C7 and Q3, and the word keys of C2 and Q3)', () => {
    const t = texts(IDT).join('\n');
    for (const k of ['0.428', '0.400', '0.300', '0.073', '0.325', 'غير مضمون', 'على مدى التيارات', 'not guaranteed', 'across the range']) expect(t, k).not.toContain(k);
  });
  // cable and tx are predict-first: their formulas and notes wait for the screens; what is open is checked here
  const open = (m: typeof CAT | typeof TXT) => texts({ o: m.OVERVIEW, s: m.SYMS, t: m.TOPICS, h: m.HOWTO }).join('\n');
  it('cable (keys of C1-C10 and the remedies of Q4/Q5)', () => {
    const t = open(CAT);
    for (const k of ['293', '234.5', '2.52', '64.4', '240 mm²', '278', 'less than 384', 'أقل من 384', 'doubles', 'يتضاعف', 'shorter feeder', 'مغذٍّ أقصر', 'faster protection', 'حماية أسرع', 'clears the fault faster', 'تفصل العطل أسرع']) expect(t, k).not.toContain(k);
  });
  it('tx (keys of C1-C18 and their word keys)', () => {
    const t = open(TXT);
    for (const k of ['1443', '24.06', '3.990', '3.35', '349.6', '389.7', '33.47', '308.4', '450.1', 'ثلث القدرة', 'third', 'تتساوى', 'equal', 'انعدام الجهد', 'proved dead', 'proving', 'سعوي', 'متقدم', 'leading', 'capacitive', 'لفّات أقل', 'fewer turns', 'التتابع الصفري', 'zero-sequence', 'zero sequence']) expect(t, k).not.toContain(k);
  });
  it('sc (keys of C1-C10 and Q2, and C9\'s key word)', () => {
    const t = texts(SCT).join('\n');
    for (const k of ['7.84', '9.31', '3.88', '0.86', '855', '22.47', '36.95', '618', '0.70', 'أكبر', 'larger']) expect(t, k).not.toContain(k);
  });
});
