// Step-by-step formulas (teaching rule "focus aids", docs/TEACHING-RULES.md, D-097). In a *.texmap entry, wrap each
// term in \st{n}{…}; n is the step that adds it. The plugin then emits the full formula under the entry's key and one
// formula per step under "key.1" … "key.N": terms of earlier steps shown, the term of this step highlighted
// (\class{k-hl}{…}), the terms of later steps as an empty box (\class{k-todo}{\square}). Constants (√3, 1) are
// written outside \st and are always shown.

/** Every \st{n}{body} of a TeX string, in order: [start, end, n, body]. Bodies may hold braces but not another \st. */
export function stTerms(tex) {
  const out = [];
  let i = 0;
  while ((i = tex.indexOf('\\st{', i)) !== -1) {
    const a = i;
    const close = tex.indexOf('}', i + 4);
    const n = Number(tex.slice(i + 4, close));
    if (!Number.isInteger(n) || n < 1) throw new Error(`\\st needs a step number ≥ 1 at ${i}: ${tex}`);
    if (tex[close + 1] !== '{') throw new Error(`\\st{${n}} needs a {body} at ${i}: ${tex}`);
    let d = 0, j = close + 1;
    for (; j < tex.length; j++) { if (tex[j] === '{') d++; else if (tex[j] === '}' && --d === 0) break; }
    if (d !== 0) throw new Error(`unbalanced \\st body at ${i}: ${tex}`);
    out.push([a, j + 1, n, tex.slice(close + 2, j)]);
    i = j + 1;
  }
  return out;
}

const fill = (tex, f) => {
  const ts = stTerms(tex);
  let s = '', at = 0;
  for (const [a, b, n, body] of ts) { s += tex.slice(at, a) + f(n, body); at = b; }
  return s + tex.slice(at);
};

/** The number of steps of a TeX string (0 when it has no \st). */
export const stepCount = (tex) => stTerms(tex).reduce((m, t) => Math.max(m, t[2]), 0);
/** The full formula: every \st removed. */
export const fullTex = (tex) => fill(tex, (_n, body) => `{${body}}`);
/** Step k (1-based) of a stepped formula. */
export const stepTex = (tex, k) => fill(tex, (n, body) => (n < k ? `{${body}}` : n === k ? `\\class{k-hl}{${body}}` : '\\class{k-todo}{\\square}'));
