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

// Budgets (PLAN §9): entry JS ≤ 130 KB gzip; each lab chunk ≤ 60 KB gzip; the RMU pages chunk ≤ 32 KB gzip
// (measured 22.6 KB after RMU review round 1; its 3D scene is budgeted below). The transformer gallery page likewise.
const BUDGET = { entry: 130 * 1024, lab: 60 * 1024, rmu: 32 * 1024 };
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
  const rmuPage = readdirSync(dir).filter((f) => /^RmuPage-[\w-]+\.js$/.test(f));
  if (rmuPage.length !== 1) bad.push(`RmuPage chunk: expected one, found ${rmuPage.length}`);
  for (const f of rmuPage) if (gz(f) > BUDGET.rmu) bad.push(`${f} ${(gz(f) / 1024).toFixed(1)} KB > 32 KB`);
  // the transformer gallery page (#/gallery/tx, D-072) has its own chunk under the same 32 KB, and its 3D scene
  // (src/three/tx/txScene.ts) must exist as its own chunk under the 3D scene budget (40 KB, below)
  const txPage = readdirSync(dir).filter((f) => /^TxPage-[\w-]+\.js$/.test(f));
  if (txPage.length !== 1) bad.push(`TxPage chunk: expected one, found ${txPage.length}`);
  for (const f of txPage) if (gz(f) > BUDGET.rmu) bad.push(`${f} ${(gz(f) / 1024).toFixed(1)} KB > 32 KB`);
  const txScene = readdirSync(dir).filter((f) => /^txScene-[\w-]+\.js$/.test(f));
  if (txScene.length !== 1) bad.push(`txScene chunk: expected one, found ${txScene.length}`);
  for (const f of txScene) if (gz(f) > 40 * 1024) bad.push(`${f} ${(gz(f) / 1024).toFixed(1)} KB > 40 KB`);
  // the MV cable gallery page (#/gallery/cable, D-079) likewise: its page chunk ≤ 32 KB, its scene chunk
  // (src/three/cable/cableScene.ts) ≤ 40 KB
  const cablePage = readdirSync(dir).filter((f) => /^CablePage-[\w-]+\.js$/.test(f));
  if (cablePage.length !== 1) bad.push(`CablePage chunk: expected one, found ${cablePage.length}`);
  for (const f of cablePage) if (gz(f) > BUDGET.rmu) bad.push(`${f} ${(gz(f) / 1024).toFixed(1)} KB > 32 KB`);
  const cableScene = readdirSync(dir).filter((f) => /^cableScene-[\w-]+\.js$/.test(f));
  if (cableScene.length !== 1) bad.push(`cableScene chunk: expected one, found ${cableScene.length}`);
  for (const f of cableScene) if (gz(f) > 40 * 1024) bad.push(`${f} ${(gz(f) / 1024).toFixed(1)} KB > 40 KB`);
  // the package substation gallery page (#/gallery/substation, D-080) likewise: its page chunk ≤ 32 KB, its scene chunk
  // (src/three/sub/subScene.ts) ≤ 40 KB; it shares the RMU exhibit's model (src/three/rmu/parts.ts, a 3D chunk of its own)
  const subPage = readdirSync(dir).filter((f) => /^SubPage-[\w-]+\.js$/.test(f));
  if (subPage.length !== 1) bad.push(`SubPage chunk: expected one, found ${subPage.length}`);
  for (const f of subPage) if (gz(f) > BUDGET.rmu) bad.push(`${f} ${(gz(f) / 1024).toFixed(1)} KB > 32 KB`);
  const subScene = readdirSync(dir).filter((f) => /^subScene-[\w-]+\.js$/.test(f));
  if (subScene.length !== 1) bad.push(`subScene chunk: expected one, found ${subScene.length}`);
  for (const f of subScene) if (gz(f) > 40 * 1024) bad.push(`${f} ${(gz(f) / 1024).toFixed(1)} KB > 40 KB`);
  // the 3D lesson player (#/journey/<id>, D-106) likewise: its page chunk ≤ 32 KB, its scene chunk
  // (src/journey/journeyScene.ts) ≤ 40 KB
  const jPage = readdirSync(dir).filter((f) => /^JourneyPage-[\w-]+\.js$/.test(f));
  if (jPage.length !== 1) bad.push(`JourneyPage chunk: expected one, found ${jPage.length}`);
  for (const f of jPage) if (gz(f) > BUDGET.rmu) bad.push(`${f} ${(gz(f) / 1024).toFixed(1)} KB > 32 KB`);
  const jScene = readdirSync(dir).filter((f) => /^journeyScene-[\w-]+\.js$/.test(f));
  if (jScene.length !== 1) bad.push(`journeyScene chunk: expected one, found ${jScene.length}`);
  for (const f of jScene) if (gz(f) > 40 * 1024) bad.push(`${f} ${(gz(f) / 1024).toFixed(1)} KB > 40 KB`);
  results.push(['bundle budgets', bad.length === 0, bad.join('\n')]);
} catch (e) { results.push(['bundle budgets', false, String(e)]); }

// 3D budgets (D-052, research/EXPANSION §3): one shared three.js chunk ≤ 160 KB gzip (measured 141 KB at r180),
// post-processing ≤ 20 KB (measured 12 KB: composer, bloom, GTAO, output), each scene's own code ≤ 40 KB (city: 25 KB),
// public/assets3d ≤ 2 MB. The entry chunk must never import three, statically or through a static chunk import.
const BUDGET3D = { three: 160 * 1024, post: 20 * 1024, scene: 40 * 1024, assets: 2 * 1024 * 1024 };
try {
  const dir = 'dist/assets';
  const html = readFileSync('dist/index.html', 'utf8');
  const entry = (html.match(/assets\/(index-[\w-]+\.js)/) || [])[1];
  const js = readdirSync(dir).filter((f) => f.endsWith('.js'));
  const src = (f) => readFileSync(join(dir, f), 'utf8');
  const gz = (f) => gzipSync(readFileSync(join(dir, f))).length;
  const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
  const isThree = (f) => /^three-/.test(f);
  const MARK = 'THREE.WebGLRenderer'; // in three's own warning strings: present wherever the core is bundled
  const staticDeps = (f) => [...src(f).matchAll(/(?:^|[;}\s])import\s*(?:[\w${},\s*]+from\s*)?["']\.\/([\w.-]+\.js)["']/g)].map((m) => m[1]);
  const bad = [];
  const core = js.filter((f) => /^three-(?!post-)[\w-]+\.js$/.test(f));
  if (core.length !== 1) bad.push(`expected one shared three chunk, found ${core.length}: ${core.join(', ')}`);
  for (const f of js) {
    if (/^three-post-/.test(f)) { if (gz(f) > BUDGET3D.post) bad.push(`${f} ${kb(gz(f))} > 20 KB`); }
    else if (isThree(f)) { if (gz(f) > BUDGET3D.three) bad.push(`${f} ${kb(gz(f))} > 160 KB`); }
    else if (f !== entry && staticDeps(f).some(isThree)) { if (gz(f) > BUDGET3D.scene) bad.push(`3D scene ${f} ${kb(gz(f))} > 40 KB`); }
    else if (f !== entry && src(f).includes(MARK)) bad.push(`${f} bundles three.js outside the shared chunk`);
  }
  if (entry) {
    const seen = new Set(), stack = [entry];
    while (stack.length) {
      const f = stack.pop(); if (seen.has(f)) continue; seen.add(f);
      if (isThree(f) || src(f).includes(MARK)) bad.push(`entry ${entry} reaches three.js statically (via ${f})`);
      for (const d of staticDeps(f)) if (js.includes(d)) stack.push(d);
    }
    for (const m of html.matchAll(/<link[^>]+modulepreload[^>]+href="[^"]*?([\w.-]+\.js)"/g)) if (isThree(m[1])) bad.push(`index.html preloads ${m[1]}`);
  }
  const size = (d) => readdirSync(d).reduce((n, f) => { const p = join(d, f), st = statSync(p); return n + (st.isDirectory() ? size(p) : st.size); }, 0);
  const a3 = size('public/assets3d');
  if (a3 > BUDGET3D.assets) bad.push(`public/assets3d ${(a3 / 1048576).toFixed(2)} MB > 2 MB`);
  const report = js.filter((f) => isThree(f) || staticDeps(f).some(isThree)).map((f) => `${f} ${kb(gz(f))}`).join(', ');
  results.push([`3D budgets and entry free of three (${report}; assets3d ${(a3 / 1048576).toFixed(2)} MB)`, bad.length === 0, bad.join('\n')]);
} catch (e) { results.push(['3D budgets and entry free of three', false, String(e)]); }

let fail = 0;
for (const [name, ok, detail] of results) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
  if (!ok) { fail++; if (detail) console.log(detail.replace(/^/gm, '      ')); }
}
console.log(fail ? `\n${fail} gate(s) failed` : `\nall ${results.length} gates passed${hotfix ? ' (hotfix: Python cross-check skipped)' : ''}`);
process.exit(fail ? 1 : 0);
