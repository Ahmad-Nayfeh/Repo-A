import { describe, it, expect } from 'vitest';
import { PATH, PATH_UI, waitScreen, type Seg } from '../../src/lab/sc/path';

/**
 * The fault-current path of the sc lab (D-102): what each step says, what it waits for, and that what is open before
 * the items holds no key or reason of them (METHOD M8, the leak class of D-099…D-101).
 */
const all = (o: unknown, out: string[] = []): string[] => {
  if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if ((k === 'ar' || k === 'en') && typeof v === 'string') out.push(v); else all(v, out); }
  return out;
};
/** sc's numeric keys (C1-C10, Q2) and C9's key word. */
const NUM_KEYS = ['7.84', '9.31', '3.88', '0.86', '855', '22.47', '36.95', '618', '0.70', 'larger', 'أكبر'];
/** Per item: the words of its key or of its reason as the waiting steps state them. */
const WORDS: Record<string, string[]> = {
  'sc.c1': ['|Z_Q + Z_L|', 'does not halve', 'لا تنصّف'],
  'sc.c6': ['3I₀ = 0', 'other two phases', 'الطورين الآخرين', 'does not see', 'لا يرى', 'no current flows in the earth', 'لا يمرّ تيار في الأرض'],
  'sc.c5': ['enters Z_0 and limits', 'وتحدّ التيار', '3R_N', 'earth grid', 'شبكة التأريض', 'closes the loop', 'تُغلق الدائرة'],
  'sc.c9': ['directly', 'مباشرة', 'zero-sequence path', 'مسار التتابع الصفري', 'outside this path', 'خارج هذا المسار'],
  'sc.c10': ['two phases', 'طورين', 'delta ring', 'حلقة الدلتا'],
};

describe('sc fault-current path (D-102)', () => {
  it('three screens, every step in both languages, no current value printed', () => {
    expect(Object.keys(PATH)).toEqual(['1', '2', '3']);
    for (const t of all(PATH)) { expect(t.length).toBeGreaterThan(1); expect(t).not.toMatch(/[–—]/); }
    for (const s of Object.values(PATH).flatMap((p) => p.steps)) { expect(s.text.ar, s.id).toMatch(/[؀-ۿ]/); expect(s.text.en.length).toBeGreaterThan(10); }
    for (const t of all(PATH).concat(all(PATH_UI))) for (const k of NUM_KEYS) expect(t, k).not.toContain(k);
  });

  it('waiting steps: screen 1 return waits for C6; screen 2 earth return for C5; screen 3 LV earth for C9, the 13.8 kV side for C9 and C10', () => {
    const w = (n: 1 | 2 | 3) => PATH[n].steps.filter((s) => s.wait).map((s) => `${s.id}:${s.wait!.join('+')}`);
    expect(w(1)).toEqual(['limit:sc.c1', 'return:sc.c6']);
    expect(w(2)).toEqual(['earth:sc.c5', 'ner:sc.c5']);
    expect(w(3)).toEqual(['lv1:sc.c9', 'mv:sc.c9+sc.c10']);
    expect(PATH[1].steps.map((s) => waitScreen(s))).toEqual([0, 0, 0, 0, 1, 2]);
    expect(PATH[3].steps.map((s) => waitScreen(s)).slice(-2)).toEqual([3, 3]);
  });

  it('what is open before the items states none of their keys or reasons; each waiting step does state one (not vacuous)', () => {
    const open = Object.values(PATH).flatMap((p) => p.steps.filter((s) => !s.wait)).flatMap((s) => [s.text.ar, s.text.en]).concat(all(PATH_UI)).join('\n');
    for (const ws of Object.values(WORDS)) for (const k of ws) expect(open, k).not.toContain(k);
    for (const s of Object.values(PATH).flatMap((p) => p.steps.filter((x) => x.wait))) {
      const t = `${s.text.ar}\n${s.text.en}`;
      // a step may wait for more than it states (screen 3's last step also draws the LV earth, C9's reason)
      expect(s.wait!.some((i) => WORDS[i]!.some((k) => t.includes(k))), `${s.id} states one of ${s.wait!.join(', ')}`).toBe(true);
    }
  });

  it('steps build up: lit parts include the parts a step adds; returns only in waiting steps; gated parts only in waiting steps', () => {
    for (const [n, p] of Object.entries(PATH)) {
      for (const s of p.steps) {
        for (const a of s.add) expect(s.on, `${n}.${s.id} adds ${a}`).toContain(a);
        if (s.back?.length) expect(s.wait?.length, `${n}.${s.id}: a return waits`).toBeGreaterThan(0);
        for (const g of (p.gated ?? []) as Seg[]) if ([...s.on, ...(s.back ?? [])].includes(g)) expect(s.wait?.length, `${n}.${s.id} draws ${g}`).toBeGreaterThan(0);
      }
      // a phase-to-earth path lights one phase of the 13.8 kV cable; the three-phase ones light all three
      if (n === '2') for (const s of p.steps) expect(s.on.filter((x) => x.startsWith('cab')).length).toBeLessThanOrEqual(1);
    }
    // the LV earth fault's 13.8 kV side lights two phases (C10's key, after C10)
    const mv = PATH[3].steps.find((s) => s.id === 'mv')!;
    // review r1 I-1: after the LV three-phase step the source side stays drawn (lit, or dotted as "next step"), and the
    // dotted parts name all three cable phases or none, so they state no key of C10
    const i3 = PATH[3].steps.findIndex((s) => s.id === 'lv3');
    for (const s of PATH[3].steps.slice(i3)) for (const g of ['grid', 'stx', 'bus', 'rmu'] as Seg[]) expect([...s.on, ...(s.pend ?? [])], `${s.id} keeps ${g}`).toContain(g);
    for (const s of Object.values(PATH).flatMap((p) => p.steps)) if (s.pend) expect([0, 3]).toContain(s.pend.filter((x) => x.startsWith('cab')).length);
    expect(mv.on.filter((x) => x.startsWith('cab')).sort()).toEqual(['cabA', 'cabB']);
  });
});
