/**
 * Evaluate the interlocking engine (src/engine/interlock.ts) and the lab's seeded items (src/lab/ilock/items.ts) and
 * write validation/out/ilock.json for validation/check_ilock.py (docs/labs/ilock.md §11).
 *   npx esbuild validation/dump_ilock.ts --bundle --platform=node --format=esm --outfile=<tmp>/di.mjs && node <tmp>/di.mjs
 * validation/run_all.sh does this. Each line-up row carries the state and the operation in full, so the Python
 * reference rebuilds every answer without the TypeScript.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import * as I from '../src/engine/interlock';
import { q1, q2, q3, Q1_CASES, Q2_CASES, Q3_CASES } from '../src/lab/ilock/items';
import { splitmix32 } from '../src/engine/rng';

const OUT = join(process.argv[2] ?? join(process.cwd(), 'validation', 'out'), 'ilock.json');
const F = (p: Partial<I.Fit>): I.Fit => ({ ...I.FIT_ALL, ...p });
const FITS: Record<string, I.Fit> = {
  all: I.FIT_ALL, mech: I.FIT_MECH, key: F({ mech: false, elec: false }), elec: F({ mech: false, key: false }), none: F({ mech: false, key: false, elec: false }),
  'mech+key': F({ elec: false }), 'mech+key spare': F({ elec: false, spare: true }), 'all spare': F({ spare: true }),
  'mech+elec lost permit': F({ key: false, aux: 'lost' }), 'mech+elec lost block': F({ key: false, aux: 'lost', design: 'block' }), 'mech+elec bypass': F({ key: false, bypass: true }),
};
const lineups = Object.entries(FITS).map(([name, fit]) => {
  const { states, hazards } = I.reach(I.NORMAL, fit);
  const rows = states.flatMap((n) => I.ALL_OPS.map((o) => {
    const r = I.operate(n, o, fit);
    return { n, o, ok: r.ok, refused: r.refused, hazard: r.hazard, next: I.lineupKey(r.net) };
  }));
  return { name, fit, states: states.map(I.lineupKey), hazards: [...hazards].sort(), rows };
});
const timing: unknown[] = [];
for (const start of [10, 30, 40, 60]) for (const out of [2, 5, 20]) for (const path of Object.values(I.PATH_MS)) for (const input of [2, 10, 20]) for (const margin of [10, 20, 50])
  for (const td of [20, 65, 85, 100, 150, 300]) for (const wire of [true, false]) for (const cb of [true, false]) {
    const b = { start, out, path, input };
    timing.push({ in: { ...b, margin, td, wire, cb }, out: { arrival: I.arrival(b), min: I.minDelay(b, margin), outcome: I.feederFault(b, td, margin, wire, cb), bus: I.busClear(td, 60), maxPath: I.maxPath(td, b, margin) } });
  }
const draw = (make: (r: () => number) => unknown, seed: number) => { const g = splitmix32(seed); return make(() => g() / 4294967296); };
const seeded = {
  q1: { space: Q1_CASES, items: Array.from({ length: 80 }, (_, s) => draw(q1, 1000 + s)) },
  q2: { space: Q2_CASES, items: Array.from({ length: 80 }, (_, s) => draw(q2, 2000 + s)) },
  q3: { space: Q3_CASES, items: Array.from({ length: 80 }, (_, s) => draw(q3, 3000 + s)) },
};
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ engine: 'ilock', normal: I.NORMAL, ops: I.ALL_OPS, lineups, timing, seeded, defaults: { block: I.DEFAULT_BLOCK, path: I.PATH_MS } }));
console.log(`wrote ${lineups.reduce((a, l) => a + l.rows.length, 0)} line-up rows, ${timing.length} timing cases to ${OUT}`);
