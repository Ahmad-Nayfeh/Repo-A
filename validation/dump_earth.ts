/**
 * Evaluate the earthing engine (src/engine/earth.ts) and the lab model (src/lab/earth/model.ts) on the fixed case list
 * of docs/labs/earth.md §11 and write validation/out/earth.json for validation/check_earth.py. Each case carries its
 * full input, so the Python reference rebuilds it without the TypeScript.
 *   npx esbuild validation/dump_earth.ts --bundle --platform=node --format=esm --outfile=<tmp>/de.mjs && node <tmp>/de.mjs
 * validation/run_all.sh does this.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { epr, hemiRadius, surfaceV, touchV, stepV, rodR, wrong } from '../src/engine/earth';
import * as M from '../src/lab/earth/model';
import { q1, q2, q3 } from '../src/lab/earth/items';
import { splitmix32 } from '../src/engine/rng';
import { EA } from '../src/data/constants';
import { radial } from '../src/lab/kit/grid';

const OUT = join(process.argv[2] ?? join(process.cwd(), 'validation', 'out'), 'earth.json');
const cases: { name: string; kind: string; in: unknown; out: unknown }[] = [];
const rec = (name: string, kind: string, input: unknown, out: unknown) => cases.push({ name, kind, in: input, out });

rec('V-01 fault currents (sc engine) and earth element (idmt)', 'sc', { pickup: M.EARTH_EL.pickupA, tms: M.EARTH_EL.tms, cb: M.T_CB },
  { ner: M.I_NER, solid: M.I_SOLID, bus: M.I_BUS, ik3: M.I_3PH, tRelay: M.relayT(M.I_NER), tClear: M.relayT(M.I_NER) + M.T_CB });
// V-01b: the electrode in the loop (review EARTH-I1). Each case carries the network, so check_earth.py rebuilds the
// sequence network with check_sc.py's numpy harness (zfOhm = s·R_E), independent of the TypeScript engine.
for (const km of [0, 2, 5]) for (const earthing of ['ner', 'solid'] as const) for (const rE of [1, 5, 25]) for (const share of [1, 0.5]) {
  const a = M.s1(km, earthing, rE, share);
  rec(`V-01b loop ${km} km ${earthing} R_E ${rE} s ${share}`, 'loop',
    { net: radial(km, { earthing }), loc: { bus: km <= 1e-9 ? 'GS' : 'RMU' }, type: 'SLG', opts: { cFactor: 1.0, maxCase: false, zfOhm: share * rE }, km, earthing, rE, share, pickup: M.EARTH_EL.pickupA, tms: M.EARTH_EL.tms, cb: M.T_CB },
    a);
}
rec('V-02 C2 and wrong models', 'c2', { i: M.I_E, r: 5 }, M.C2);
rec('V-03 C3 solid', 'c3', { i: 1226, r: 5 }, { ...M.C3, iNer: M.I_LOOP, iSolid: M.I_LOOP_SOLID });
rec('V-04 r0', 'r0', { rho: 100, rE: 5 }, hemiRadius(100, 5));
const r0 = hemiRadius(100, 5);
const rs = [r0, r0 + 1, 5, 6, 10, 20, 50, 100];
rec('V-05 V(r), 557 A, ρ 100', 'profile', { rho: 100, i: M.I_E, rE: 5, r: rs }, rs.map((r) => surfaceV(100, M.I_E, r, r0)));
rec('V-06 C5 wrong models at 10 m', 'c5', { rho: 100, i: M.I_E, rE: 5, r: 10 }, M.C5);
rec('V-07 touch and steps', 'c6', { rho: 100, i: M.I_E, rE: 5 }, M.C6);
rec('V-08 W-06 linear profile at r0 + 1', 'w06', { epr: M.I_E * 5, r: r0 + 1, r0, r1: 20 }, M.W06);
rec('V-09 touch fraction ρ 30 / 300', 'share', { rhos: [30, 300], i: M.I_E, rE: 5 }, [M.touchShare(30), M.touchShare(300)]);
rec('V-10 Dwight 2.4 / 4.8 m and wrong models', 'rod', { rho: 100, a: 0.008 }, { ...M.C8, ...M.C7 });
rec('V-11 Dwight ρ 30 / 300 / 1000', 'rods', { rhos: [30, 300, 1000], l: 2.4, a: 0.008 }, [30, 300, 1000].map((r) => rodR(r, 2.4, 0.008)));
rec('V-12 SEC Table 1 as the lab holds it', 'sec', {}, { one: M.RHOS.map((r) => M.secR(r, 2.4, 1)), at100: [2, 3, 4, 8, 12].map((n) => M.secR(100, 2.4, n)), table: EA.table1.value });
rec('V-13 crowding ratios', 'crowd', { n: [2, 3, 4, 8, 12] }, [2, 3, 4, 8, 12].map(M.crowd));
rec('V-14 E1', 'e1', {}, M.E1);
rec('V-15 E2', 'e2', { rho: 50, rE: 4, i: 500 }, M.E2);
rec('V-16 E3', 'e3', { rho: 200, l: 3, a: 0.008 }, M.E3);
// grid of engine calls (formula check over a wider range)
const grid: { rho: number; i: number; rE: number; r: number; l: number; out: number[] }[] = [];
for (const rho of [10, 30, 100, 300, 1000]) for (const i of [200, 855, 5000]) for (const rE of [1, 5, 25]) for (const r of [2, 7.5, 40]) {
  const l = [1.2, 2.4, 3.6, 4.8][grid.length % 4]!;
  const z = hemiRadius(rho, rE);
  grid.push({ rho, i, rE, r, l, out: [epr(i, rE), z, surfaceV(rho, i, r, z), touchV(rho, i, rE), stepV(rho, i, rE, r), rodR(rho, l, 0.008), wrong.edge(rho, i, r + z, z), wrong.fullSpace(rho, i, r), wrong.linear(epr(i, rE), r, Math.min(z, 19))] });
}
rec('grid', 'grid', {}, grid);

// V-17: seeded items over 400 seeds each
const seeded = (make: typeof q1, n = 400) => Array.from({ length: n }, (_, s) => { const g = splitmix32(s * 7919 + 1); const q = make(() => g() / 4294967296); return { answer: q.answer, tol: q.tol, wrong: q.wrong.map((w) => w.value), prompt: q.prompt.en }; });
rec('V-17 seeded Q1', 'seeded', { item: 'q1' }, seeded(q1));
rec('V-17 seeded Q2', 'seeded', { item: 'q2' }, seeded(q2));
rec('V-17 seeded Q3', 'seeded', { item: 'q3' }, seeded(q3));

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ cases }, null, 1));
console.log(`earth dump: ${cases.length} cases → ${OUT}`);
