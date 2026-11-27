// Renders the documents the game links to (Model notes / About screens) into public/docs/*.html, so they are
// published with the game on the owner's site and do not depend on this repository being public (D-022).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { marked } from 'marked';

const DOCS = {
  'docs/design/FIDELITY.md': 'FIDELITY.html',
  'docs/VALIDATION.md': 'VALIDATION.html',
  'docs/DECISIONS.md': 'DECISIONS.html',
  'research/SOURCES.md': 'SOURCES.html',
  'research/SYNTHESIS.md': 'SYNTHESIS.html',
};
const byName = Object.fromEntries(Object.entries(DOCS).map(([src, out]) => [src.split('/').pop(), out]));
let rev = 'unknown';
try { rev = execSync('git rev-parse --short HEAD').toString().trim(); } catch { /* not a git checkout */ }
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// links: other published docs → their .html; anything else inside the repository → plain text (private repo)
const renderer = new marked.Renderer();
renderer.link = function ({ href, tokens }) {
  const text = this.parser.parseInline(tokens);
  if (/^(https?:|mailto:)/.test(href)) return `<a href="${esc(href)}" rel="noopener">${text}</a>`;
  if (href.startsWith('#')) return `<a href="${esc(href)}">${text}</a>`;
  const [path, hash] = href.split('#');
  const target = byName[path.split('/').pop()];
  if (target) return `<a href="${target}${hash ? `#${esc(hash)}` : ''}">${text}</a>`;
  return `<span class="repo-ref" title="${esc(href)}">${text}</span>`;
};
marked.use({ renderer, gfm: true });

mkdirSync('public/docs', { recursive: true });
const nav = Object.values(DOCS).map((f) => `<a href="${f}">${f.replace('.html', '')}</a>`).join(' · ');
for (const [src, out] of Object.entries(DOCS)) {
  const md = readFileSync(src, 'utf8');
  const title = (md.match(/^#\s+(.+)$/m)?.[1] ?? out).replace(/[`*]/g, '');
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · Grid Shift</title>
<meta name="robots" content="index,follow">
<style>
  :root { color-scheme: dark light; --bg: #0d1420; --ink: #e6edf7; --muted: #93a3bd; --line: #2a3a55; --accent: #f5b83d; --link: #47c2ff; }
  @media (prefers-color-scheme: light) { :root { --bg: #f7f8fb; --ink: #142033; --muted: #55657e; --line: #c9d3e3; --accent: #9a4f06; --link: #0b6fb3; } }
  body { margin: 0; background: var(--bg); color: var(--ink); font: 16px/1.65 system-ui, -apple-system, 'Segoe UI', 'Noto Sans Arabic', sans-serif; }
  main { max-width: 980px; margin: 0 auto; padding: 16px; }
  header { border-bottom: 1px solid var(--line); padding-bottom: 10px; margin-bottom: 16px; font-size: .9rem; color: var(--muted); }
  header a, main a { color: var(--link); }
  h1, h2, h3 { line-height: 1.3; } h1 { font-size: 1.8rem; }
  table { border-collapse: collapse; display: block; overflow-x: auto; max-width: 100%; font-size: .9rem; }
  th, td { border: 1px solid var(--line); padding: 6px 8px; text-align: start; vertical-align: top; }
  code { font-family: ui-monospace, Menlo, monospace; font-size: .88em; background: color-mix(in srgb, var(--line) 35%, transparent); padding: 1px 4px; border-radius: 4px; }
  pre { overflow-x: auto; background: color-mix(in srgb, var(--line) 30%, transparent); padding: 12px; border-radius: 8px; }
  pre code { background: none; padding: 0; }
  blockquote { border-inline-start: 3px solid var(--accent); margin: 0; padding: 2px 14px; color: var(--muted); }
  .repo-ref { border-bottom: 1px dotted var(--muted); }
</style>
</head>
<body>
<main>
<header><a href="../">← Grid Shift</a> · ${nav}<br>Project documentation, published with the game (source revision ${rev}). References to other project files are shown as plain text.</header>
${marked.parse(md)}
</main>
</body>
</html>
`;
  writeFileSync(`public/docs/${out}`, html);
}
console.log(`docs: ${Object.keys(DOCS).length} pages → public/docs/ (rev ${rev})`);
