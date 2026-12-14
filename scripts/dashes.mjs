#!/usr/bin/env node
/**
 * Teaching rule 12 (docs/TEACHING-RULES.md, D-097): user-facing text uses "-", never an en dash (U+2013) or an em dash
 * (U+2014). This scans the string parts of the app's source, not its comments: every string literal, template text and
 * JSX text in src/**\/*.ts(x) (parsed with the TypeScript compiler, so comments and regular expressions are skipped),
 * plus the text of index.html.
 *
 *   node scripts/dashes.mjs          list every dash still in user-facing text (exit 1 if any)
 *   node scripts/dashes.mjs --fix    replace them with "-" in place (" — " → " - ", "3–6" → "3-6")
 *
 * tests/unit/teaching-rules.test.ts runs scan() and fails on any hit.
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import ts from 'typescript';

export const DASH = /[–—]/g;

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(f) && !f.endsWith('.d.ts')) out.push(p);
  }
  return out;
}

/** [start, end) ranges of the text of every string-like node of one source file. */
function ranges(file, src) {
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out = [];
  const visit = (n) => {
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n) || ts.isJsxText(n)) {
      out.push([n.getStart(sf), n.getEnd()]);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return out;
}

/** Every dash in user-facing text under `root` (src/ and index.html). */
export function scan(root = process.cwd()) {
  const hits = [];
  const files = walk(join(root, 'src'));
  for (const f of files) {
    const src = readFileSync(f, 'utf8');
    if (!DASH.test(src)) continue;
    DASH.lastIndex = 0;
    for (const [a, b] of ranges(f, src)) {
      const s = src.slice(a, b);
      if (!/[–—]/.test(s)) continue;
      const line = src.slice(0, a).split('\n').length;
      hits.push({ file: relative(root, f), line, text: s.length > 90 ? `${s.slice(0, 87)}…` : s, a, b });
    }
  }
  const html = join(root, 'index.html');
  const h = readFileSync(html, 'utf8').replace(/<!--[\s\S]*?-->/g, (c) => ' '.repeat(c.length));
  h.split('\n').forEach((l, i) => { if (/[–—]/.test(l)) hits.push({ file: 'index.html', line: i + 1, text: l.trim().slice(0, 90) }); });
  return hits;
}

/** " — " and " – " become " - "; a dash between two words or numbers becomes "-". */
export const fixText = (s) => s.replace(/ ?[–—] ?/g, (m) => (m.length > 1 ? ' - ' : '-'));

function fix(root = process.cwd()) {
  let n = 0;
  for (const f of walk(join(root, 'src'))) {
    let src = readFileSync(f, 'utf8');
    if (!/[–—]/.test(src)) continue;
    const rs = ranges(f, src).filter(([a, b]) => /[–—]/.test(src.slice(a, b))).sort((x, y) => y[0] - x[0]);
    for (const [a, b] of rs) {
      const s = src.slice(a, b);
      n += (s.match(DASH) || []).length;
      src = src.slice(0, a) + fixText(s) + src.slice(b);
    }
    if (rs.length) writeFileSync(f, src);
  }
  const html = join(root, 'index.html');
  const h = readFileSync(html, 'utf8');
  const parts = h.split(/(<!--[\s\S]*?-->)/);
  let hn = 0;
  const out = parts.map((p, i) => (i % 2 ? p : p.replace(/[–—]/g, () => { hn++; return '-'; }))).join('');
  if (hn) writeFileSync(html, out);
  return n + hn;
}

if (process.argv[1] && process.argv[1].endsWith('dashes.mjs')) {
  if (process.argv.includes('--fix')) console.log(`replaced ${fix()} dashes`);
  else {
    const hits = scan();
    for (const h of hits) console.log(`${h.file}:${h.line}  ${h.text}`);
    console.log(`${hits.length} string(s) with a dash`);
    process.exit(hits.length ? 1 : 0);
  }
}
