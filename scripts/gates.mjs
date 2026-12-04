#!/usr/bin/env node
/**
 * Automated release gates (PLAN §9 [A] items). deploy-site.sh refuses to publish when any gate fails.
 * Usage: node scripts/gates.mjs [--hotfix]   (--hotfix skips only the Python cross-check, for urgent fixes)
 * Manual gates ([M]) are in docs/RELEASE-CHECKLIST.md.
 */
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const hotfix = process.argv.includes('--hotfix');
const results = [];
const run = (name, cmd) => {
  try { execSync(cmd, { stdio: 'pipe', maxBuffer: 64 << 20 }); results.push([name, true]); }
  catch (e) { results.push([name, false, String(e.stdout || '') .split('\n').slice(-15).join('\n') + String(e.stderr || '').slice(-1500)]); }
};

run('types (tsc)', 'npx tsc --noEmit');
run('lint (eslint, engine Math ban, lab import rules)', 'npx eslint src tests --quiet');
run('engine import boundary', 'node scripts/check-imports.mjs');
run('sources of canonical values', 'node scripts/check_sources.mjs');
run('unit, golden and pinned game baseline (vitest)', 'npx vitest run');
if (!hotfix) run('Python cross-check vs pandapower/numpy', 'bash validation/run_all.sh');
run('build', 'node scripts/build_docs.mjs && npx vite build');

// Budgets (PLAN §9): entry JS ≤ 130 KB gzip; each lab chunk ≤ 60 KB gzip.
const BUDGET = { entry: 130 * 1024, lab: 60 * 1024 };
try {
  const dir = 'dist/assets';
  const html = readFileSync('dist/index.html', 'utf8');
  const entry = (html.match(/assets\/(index-[\w-]+\.js)/) || [])[1];
  const gz = (f) => gzipSync(readFileSync(join(dir, f))).length;
  const bad = [];
  if (!entry) bad.push('entry chunk not found');
  else if (gz(entry) > BUDGET.entry) bad.push(`entry ${entry} ${(gz(entry) / 1024).toFixed(1)} KB > 130 KB`);
  for (const f of readdirSync(dir).filter((f) => /Lab-[\w-]+\.js$/.test(f) && statSync(join(dir, f)).isFile())) {
    if (gz(f) > BUDGET.lab) bad.push(`${f} ${(gz(f) / 1024).toFixed(1)} KB > 60 KB`);
  }
  results.push(['bundle budgets', bad.length === 0, bad.join('\n')]);
} catch (e) { results.push(['bundle budgets', false, String(e)]); }

let fail = 0;
for (const [name, ok, detail] of results) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
  if (!ok) { fail++; if (detail) console.log(detail.replace(/^/gm, '      ')); }
}
console.log(fail ? `\n${fail} gate(s) failed` : `\nall ${results.length} gates passed${hotfix ? ' (hotfix: Python cross-check skipped)' : ''}`);
process.exit(fail ? 1 : 0);
