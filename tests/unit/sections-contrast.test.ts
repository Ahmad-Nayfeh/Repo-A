import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// D-095: every section's token block keeps WCAG AA, including the shared state colours on that section's surfaces
// (review redesign-r1 I-5: the red alarm text fell to 4.19:1 on the blueprint panel).
const css = readFileSync('src/sections.css', 'utf8');
const base = readFileSync('src/styles.css', 'utf8');
const vars = (block: string) => Object.fromEntries([...block.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1]!, m[2]!.toLowerCase()]));
const darkBase = vars(base.slice(base.indexOf(":root, :root[data-theme='dark'] {"), base.indexOf('}', base.indexOf(":root, :root[data-theme='dark'] {"))));
const lightBase = vars(base.slice(base.indexOf(":root[data-theme='light'] {"), base.indexOf('}', base.indexOf(":root[data-theme='light'] {"))));
const lum = (h: string) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!; };
const cr = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };

describe('section tokens (src/sections.css): WCAG AA', () => {
  const blocks = [...css.matchAll(/:root\[data-theme='(light|dark)'\]\[data-section='([a-z]+)'\] \{ (--bg:[^}]+)\}/g)];
  it('has a block per section and theme', () => { expect(blocks.length).toBe(16); });
  for (const [, theme, section, body] of blocks) {
    it(`${section} (${theme})`, () => {
      const v = { ...(theme === 'dark' ? darkBase : lightBase), ...vars(body!) };
      const bad: string[] = [];
      for (const fg of ['text', 'muted', 'faint', 's-kick', 'live']) for (const bg of ['bg', 'panel']) if (cr(v[fg]!, v[bg]!) < 4.5) bad.push(`${fg} on ${bg} ${cr(v[fg]!, v[bg]!).toFixed(2)}`);
      for (const fg of ['off', 'ok', 'warn']) for (const bg of ['bg', 'panel', 'raise']) if (cr(v[fg]!, v[bg]!) < 4.5) bad.push(`${fg} on ${bg} ${cr(v[fg]!, v[bg]!).toFixed(2)}`);
      if (cr(v['accent-ink']!, v.accent!) < 4.5) bad.push('accent-ink on accent');
      if (cr(v.focus!, v.panel!) < 3) bad.push('focus on panel');
      expect(bad).toEqual([]);
    });
  }
});
