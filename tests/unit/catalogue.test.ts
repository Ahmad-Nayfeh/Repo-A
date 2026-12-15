import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { LABS } from '../../src/lab/registry';

/**
 * The catalogue (D-103): INDEX.md and AGENTS.md must match the tree, in both directions.
 * 1. Every path or pattern in INDEX.md's path column exists (`<id>` rows: for every lab id).
 * 2. Every file in scope is matched by an INDEX.md file row. Scope (AGENTS.md "What INDEX.md must cover"): every
 *    file under src/, scripts/, tests/ and docs/ and every file at the root, except src/assets/, docs/media/,
 *    tests/unit/__snapshots__/ and dot folders. Folder rows (ending in "/") cover no file.
 * 3. Every path named in backticks in AGENTS.md exists, and every lab id in the registry is listed in INDEX.md.
 */
const ROOT = process.cwd();
const IDS = LABS.map((l) => l.id as string);
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');
const index = read('INDEX.md');
const agents = read('AGENTS.md');

const esc = (s: string) => s.replace(/[.+^${}()|[\]\\]/g, '\\$&');
/** One pattern → regular expressions: `<id>` → each lab id; other `<name>` and `*` → any text inside one segment. */
function expand(pattern: string): string[] {
  return pattern.includes('<id>') ? IDS.map((id) => pattern.split('<id>').join(id)) : [pattern];
}
function toRegex(p: string): RegExp {
  const dir = p.endsWith('/');
  const body = p.replace(/\/$/, '').split(/(<[A-Za-z]+>|\*)/).map((part) => (part === '*' || /^<[A-Za-z]+>$/.test(part) ? '[^/]*' : esc(part))).join('');
  return new RegExp(`^${body}${dir ? '/' : ''}$`);
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    if (e.name.startsWith('.') && dir !== '.') continue;
    const rel = dir === '.' ? e.name : `${dir}/${e.name}`;
    if (e.isDirectory()) out.push(`${rel}/`, ...walk(rel));
    else out.push(rel);
  }
  return out;
}
/** All paths (folders end in "/") under the given top-level folders, dot folders included at the root only. */
const TREE_CACHE = new Map<string, string[]>();
function treeUnder(top: string): string[] {
  if (!TREE_CACHE.has(top)) TREE_CACHE.set(top, existsSync(join(ROOT, top)) && statSync(join(ROOT, top)).isDirectory() ? [`${top}/`, ...walk(top)] : []);
  return TREE_CACHE.get(top)!;
}
/** Does at least one path match this (already id-expanded) pattern? */
function exists(p: string): boolean {
  if (!/[*<]/.test(p)) return existsSync(join(ROOT, p.replace(/\/$/, ''))) && (p.endsWith('/') ? statSync(join(ROOT, p)).isDirectory() : statSync(join(ROOT, p)).isFile());
  const top = p.split('/')[0]!;
  const re = toRegex(p);
  return treeUnder(top).some((f) => re.test(f));
}

/** The path column of INDEX.md: [pattern, line]. */
const rows: [string, number][] = [];
index.split('\n').forEach((line, i) => {
  const cells = line.split('|').map((c) => c.trim());
  if (cells.length < 5 || cells[1] === 'area' || /^-+$/.test(cells[1] ?? '')) return;
  for (const m of (cells[2] ?? '').matchAll(/`([^`]+)`/g)) rows.push([m[1]!, i + 1]);
});

describe('catalogue (INDEX.md, AGENTS.md; D-103)', () => {
  it('INDEX.md has rows', () => { expect(rows.length).toBeGreaterThan(150); });

  it('every path or pattern in INDEX.md exists (a <id> pattern for every lab)', () => {
    const missing: string[] = [];
    for (const [p, line] of rows) for (const e of expand(p)) if (!exists(e)) missing.push(`INDEX.md:${line} ${e}`);
    expect(missing).toEqual([]);
  });

  it('every file in scope is covered by an INDEX.md file row', () => {
    const fileRes = rows.filter(([p]) => !p.endsWith('/')).flatMap(([p]) => expand(p)).map(toRegex);
    const excluded = (f: string) => /^(src\/assets|docs\/media|tests\/unit\/__snapshots__)\//.test(f);
    const inScope = [
      ...['src', 'scripts', 'tests', 'docs'].flatMap((d) => treeUnder(d)).filter((f) => !f.endsWith('/')),
      ...readdirSync(ROOT, { withFileTypes: true }).filter((e) => e.isFile() && !e.name.startsWith('.')).map((e) => e.name),
    ].filter((f) => !excluded(f));
    expect(inScope.length).toBeGreaterThan(300);
    const uncovered = inScope.filter((f) => !fileRes.some((re) => re.test(f)));
    expect(uncovered).toEqual([]);
  });

  it('every path named in AGENTS.md exists', () => {
    const named = [...agents.matchAll(/`([A-Za-z0-9_.<>*-]+(?:\/[A-Za-z0-9_.<>*-]*)+)`/g)].map((m) => m[1]!);
    expect(named.length).toBeGreaterThan(30);
    const missing = named.flatMap(expand).filter((p) => !exists(p));
    expect(missing).toEqual([]);
  });

  it('INDEX.md lists exactly the registry lab ids', () => {
    const line = index.split('\n').find((l) => l.startsWith('Lab ids'));
    const listed = (line ?? '').split(':').slice(1).join(':').split(',').map((s) => s.trim()).filter(Boolean);
    expect(listed.sort()).toEqual([...IDS].sort());
  });
});
