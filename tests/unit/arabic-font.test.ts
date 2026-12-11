import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The Arabic text face is a subset (D-084, scripts/fonts/subset-arabic.py). Every Arabic-script character anywhere in
 * src/ (all string tables, runtime-built strings come from these literals) must be in the subset's cmap
 * (codepoints.json is read back from the written fonts) and in the CSS unicode-range, or it would fall back to the full
 * 45 KB face. Re-run the script after adding text with a new Arabic character.
 */
const ARABIC = [[0x0600, 0x06ff], [0x0750, 0x077f], [0x0870, 0x08ff], [0xfb50, 0xfdff], [0xfe70, 0xfeff]] as const;
const IGNORABLE = new Set([0x200c, 0x200d, 0x200e, 0x200f]);

function walk(dir: string, out: string[] = []): string[] {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (p.includes(join('assets', 'fonts'))) continue;
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx|css|json|md|mjs)$/.test(f)) out.push(p);
  }
  return out;
}

function used(): Set<number> {
  const s = new Set<number>();
  for (const f of walk('src')) for (const ch of readFileSync(f, 'utf8')) {
    const o = ch.codePointAt(0)!;
    if (ARABIC.some(([a, b]) => o >= a && o <= b)) s.add(o);
  }
  return s;
}

function cssRange(): Set<number> {
  const css = readFileSync('src/styles.css', 'utf8');
  const m = /font-family: 'Tayyar Arabic';[^}]*font-weight: 400;[^}]*unicode-range: ([^;]+);/.exec(css);
  const s = new Set<number>();
  for (const part of (m?.[1] ?? '').split(',')) {
    const [a, b] = part.trim().replace('U+', '').split('-').map((x) => parseInt(x.replace('U+', ''), 16));
    for (let c = a!; c <= (b ?? a!); c++) s.add(c);
  }
  return s;
}

describe('Arabic font subset covers every Arabic character of the app', () => {
  const cmap = new Set<number>(JSON.parse(readFileSync('src/assets/fonts/tayyar-arabic/codepoints.json', 'utf8')) as number[]);
  const all = used();
  it('found the Arabic text', () => expect(all.size).toBeGreaterThan(40));
  it('every character has a glyph in the subset', () => {
    expect([...all].filter((c) => !cmap.has(c) && !IGNORABLE.has(c)).map((c) => `U+${c.toString(16).toUpperCase()}`)).toEqual([]);
  });
  it('the CSS unicode-range covers them, Arabic-Indic digits and the joiners', () => {
    const r = cssRange();
    const need = [...all, ...[0x0660, 0x0661, 0x0669, 0x066b, 0x066c], ...IGNORABLE];
    expect(need.filter((c) => !r.has(c)).map((c) => `U+${c.toString(16)}`)).toEqual([]);
    expect([...r].filter((c) => !cmap.has(c) && !IGNORABLE.has(c))).toEqual([]); // never claims a code point the font lacks
  });
  it('four weights and the licence ship', () => {
    for (const w of [400, 500, 600, 700]) expect(existsSync(`src/assets/fonts/tayyar-arabic/tayyar-arabic-${w}.woff2`)).toBe(true);
    const ofl = readFileSync('src/assets/fonts/tayyar-arabic/OFL.txt', 'utf8');
    expect(ofl).toMatch(/SIL Open Font License, Version 1\.1/);
    expect(ofl).toMatch(/IBM Corp/);
  });
});
