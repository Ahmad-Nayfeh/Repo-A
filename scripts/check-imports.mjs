#!/usr/bin/env node
// Determinism boundary (PLAN §4): every module reachable from the game simulation must live in src/engine or src/data,
// where the ESLint rule bans implementation-approximated Math functions. Fails if the import graph leaves that set.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';

const root = resolve(dirname(new URL(import.meta.url).pathname), '..');
const start = resolve(root, 'src/engine/sim.ts');
const allowed = (f) => /^src\/(engine|data)\//.test(relative(root, f));
const seen = new Set();
const bad = [];
const stack = [start];
while (stack.length) {
  const f = stack.pop();
  if (seen.has(f)) continue;
  seen.add(f);
  if (!allowed(f)) bad.push(relative(root, f));
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/^\s*import\s+(?!type\b)[^'"]*['"](\.[^'"]+)['"]/gm)) {
    const base = resolve(dirname(f), m[1]);
    const cand = [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find((c) => existsSync(c) && !c.endsWith('/'));
    if (cand && /\.(ts|tsx)$/.test(cand)) stack.push(cand);
  }
}
if (bad.length) { console.error('check-imports: modules reachable from sim.ts outside src/engine|src/data:\n  ' + bad.join('\n  ')); process.exit(1); }
console.log(`check-imports: ok (${seen.size} modules reachable from sim.ts, all in src/engine or src/data)`);
