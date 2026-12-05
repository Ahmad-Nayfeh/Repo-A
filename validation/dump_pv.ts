/**
 * Evaluate the PV engine (src/engine/pv.ts) and the lab model (src/lab/pv/model.ts) on the fixed case list of
 * docs/labs/pv.md §11 and write validation/out/pv.json for validation/check_pv.py. Each case carries its full input,
 * so the Python reference rebuilds it without the TypeScript.
 *   npx esbuild validation/dump_pv.ts --bundle --platform=node --format=esm --outfile=<tmp>/dp.mjs && node <tmp>/dp.mjs
 * validation/run_all.sh does this.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { solveFeeder, solveExport, hostByVoltage, hostByCurrent, qAbsAt, qvOperatingPoint, approxRise, approxDrop, approxHost, lineCurrent, tanOf } from '../src/engine/pv';
import * as M from '../src/lab/pv/model';
import { q1, q2, q4 } from '../src/lab/pv/items';
import { splitmix32 } from '../src/engine/rng';
import { PV } from '../src/data/constants';

const OUT = join(process.argv[2] ?? join(process.cwd(), 'validation', 'out'), 'pv.json');
const cases: { name: string; kind: string; in: unknown; out: unknown }[] = [];
const rec = (name: string, kind: string, input: unknown, out: unknown) => cases.push({ name, kind, in: input, out });
const net = { e: 400, rt: M.RT, xt: M.XT, r: M.R_KM, x: M.X_KM, iMax: M.I_MAX, limit: M.LIMIT };

rec('V-01 transformer 500 kVA from TRAFOS', 'tx', { s: 500, uk: 5, pk: 4.7, u: 400 }, { ur: M.TX.ur, ux: M.TX.ux, rt: M.RT, xt: M.XT });

// exact sweeps: (len, p drawn, q drawn, E, transformer?)
const flow = (name: string, len: number, p: number, q: number, e = 400, tx = true) => {
  const r = solveFeeder(M.feeder(len, e, tx), p, q);
  rec(name, 'flow', { ...net, len, p, q, e, tx }, { vEnd: r.vEnd, vBus: r.vBus, i: r.i, loss: r.lossKW, iter: r.iter });
};
flow('V-03 C2 exact, cable only, 0.4 km, 120 kW export', 0.4, -120, 0, 400, false);
flow('V-04 C2 exact with transformer', 0.4, -120, 0);
flow('V-05 C3 exact cable-only drop, 120 kW at 0.95 inductive', 0.4, 120, 120 * tanOf(0.95), 400, false);
flow('V-19 C11 PF 1, 0.6 km 120 kW', 0.6, -120, 0);
flow('V-19 C11 PF 0.95 absorbing', 0.6, -120, 120 * tanOf(0.95));
flow('V-12 E1 exact, 0.3 km 80 kW', 0.3, -80, 0);
flow('V-13 E2 exact, 0.5 km 100 kW at 0.95 absorbing', 0.5, -100, 100 * tanOf(0.95));
flow('V-13 E2 at PF 1', 0.5, -100, 0);
for (const [len, p, q] of [[0.1, 150, 49.3], [1.0, -60, 0], [0.75, -200, 65.7], [0.25, 200, 0], [0.5, 0, 0]] as const) flow(`grid: ${len} km, P ${p}, Q ${q}`, len, p, q);
for (const len of [0.2, 0.6, 1.0]) {
  const lo = solveExport(M.feeder(len), 150, 1, 30, 9.86);
  rec(`screen 1 load 30 kW + PV 150 kW at ${len} km`, 'flow', { ...net, len, p: 30 - 150, q: 9.86, e: 400, tx: true }, { vEnd: lo.vEnd, vBus: lo.vBus, i: lo.i, loss: lo.lossKW, iter: lo.iter });
}

rec('V-02 C2 approx and wrong models', 'approxC2', { p: 120, r: M.C2.r, x: M.C2.x, u: 400 }, { key: M.C2.key, ...M.C2W });
rec('V-05 C3 approx', 'approxC3', { p: 120, pf: 0.95, r: M.C2.r, x: M.C2.x, u: 400 }, { drop: M.C3.drop, rise: M.C3.rise, q: 120 * tanOf(0.95) });

const hostLens = [0.2, 0.3, 0.4, 0.6, 0.8, 1.0];
rec('V-06 hosting by voltage, PF 1, 400 V', 'hostV', { ...net, lens: hostLens, pf: 1, e: 400 }, hostLens.map((L) => M.hostV(L)));
rec('V-07 hosting by current 310 A, PF 1', 'hostI', { ...net, lens: hostLens, pf: 1, e: 400 }, hostLens.map((L) => M.hostI(L)));
rec('V-08 crossing length', 'cross', { ...net, pf: 1, e: 400 }, M.crossing());
rec('V-09 C5 approx and wrong models', 'approxC5', { len: 0.6, rt: M.RT, r: M.R_KM }, { key: M.C5, ...M.C5W });
const lens95 = [0.3, 0.4, 0.6, 0.8, 1.0];
rec('V-10 hosting PF 0.95 absorbing (scan upward)', 'hostV', { ...net, lens: lens95, pf: 0.95, e: 400 }, lens95.map((L) => M.hostV(L, 3, 0.95)));
rec('V-10 thermal at 0.6 km, PF 0.95', 'hostI', { ...net, lens: [0.6], pf: 0.95, e: 400 }, [M.hostI(0.6, 3, 0.95)]);
rec('V-11 C6 busbar 410.256 V, 0.6 km', 'hostV', { ...net, lens: [0.6], pf: 1, e: M.busV(4) }, [M.hostV(0.6, 4)]);
rec('screen 2 plot: lengths 0.1–1.0 at 410 V', 'hostV', { ...net, lens: M.LENS, pf: 1, e: M.busV(4) }, M.LENS.map((L) => hostByVoltage(M.feeder(L, M.busV(4)), M.LIMIT, 1)));
rec('screen 2 plot: current, 410 V, PF 0.95', 'hostI', { ...net, lens: M.LENS, pf: 0.95, e: M.busV(4) }, M.LENS.map((L) => hostByCurrent(M.feeder(L, M.busV(4)), M.I_MAX, 0.95)));

rec('V-12 E1', 'rise', { len: 0.3, p: 80, pf: 1, ...net }, M.E1);
rec('V-13 E2', 'rise', { len: 0.5, p: 100, pf: 0.95, ...net }, { ...M.E2, pf1exact: M.E2PF1.exact });
rec('V-14 E3', 'e3', { len: 0.4, ...net }, M.E3);

rec('V-15 March profile G(i) 25°/7°', 'profile', { month: 'mar' }, PV.pvgis.value.mar);
rec('V-15b June, December profiles', 'profiles', {}, { jun: PV.pvgis.value.jun, dec: PV.pvgis.value.dec });
rec('V-16 load profile', 'load', {}, PV.load.value);
for (const kwp of [300, 0, 150, 400]) for (const m of ['mar', 'jun', 'dec'] as const) {
  rec(`V-17 duck ${kwp} kWp ${m}`, 'duck', { kwp, month: m, loss: M.LOSS }, M.day(kwp, m)); // the lab's own factor (review PV-I2)
}
rec('V-17 wrong models', 'duckW', { load: 160, g: 1003.42, kwp: 300 }, M.C8W);

rec('V-18 C12 and wrong models', 'c12', { p: 120, u: 415, pf: 0.95 }, { key: M.C12, ...M.C12W });
rec('V-19 approximate rise PF 1 and 0.95', 'approx4', { len: 0.6, p: 120, ...net }, { pf1: M.approx4(1), pf95: M.approx4(0.95) });
rec('V-20 ratios', 'ratios', {}, { i: lineCurrent(1, 400, 0.95) / lineCurrent(1, 400), loss: (lineCurrent(1, 400, 0.95) / lineCurrent(1, 400)) ** 2 });
rec('V-21 C14', 'c14', { r: M.R_KM, x: M.X_KM, rt: M.RT, xt: M.XT }, { key: M.C14.key, w21: M.C14.w21, txRX: M.RT / M.XT, cancel33: -approxRise(1, 0.33, 0, M.X_KM) / approxRise(1, 0, M.R_KM, 0) });
const cvSec = { ...PV.qv.value };
rec('V-22 SEC Q(V) points (per unit of Pn)', 'qv', { cv: cvSec, v: [0.85, 0.9, 0.925, 0.95, 1.0, 1.04, 1.05, 1.06, 1.075, 1.1, 1.15] }, [0.85, 0.9, 0.925, 0.95, 1.0, 1.04, 1.05, 1.06, 1.075, 1.1, 1.15].map((v) => qAbsAt(cvSec, v)));
rec('V-22 SEC Q(V) equilibrium 0.6 km 120 kW', 'qvEq', { ...net, len: 0.6, p: 120, cv: M.SEC_QV }, qvOperatingPoint(M.feeder(0.6), 120, M.SEC_QV));
rec('V-23 IEEE 1547 Cat B equilibrium (S 120 kVA)', 'qvEq', { ...net, len: 0.6, p: 120, cv: M.IEEE_QV }, qvOperatingPoint(M.feeder(0.6), 120, M.IEEE_QV));
rec('Q(V) SEC equilibrium 1.0 km 100 kW', 'qvEq', { ...net, len: 1.0, p: 100, cv: { ...M.SEC_QV, qMax: 33 } }, qvOperatingPoint(M.feeder(1.0), 100, { ...M.SEC_QV, qMax: 33 }));
rec('V-24 PVGIS totals (frozen)', 'pvgis', {}, { yield: PV.yield.value, derate: PV.derate.value, noon: [PV.pvgis.value.mar[12], PV.pvgis.value.jun[12], PV.pvgis.value.dec[12]] });

// V-25: seeded items over 400 seeds each
const seeded = (make: typeof q1, n = 400) => Array.from({ length: n }, (_, s) => { const g = splitmix32(s * 7919 + 1); const q = make(() => g() / 4294967296); return { answer: q.answer, tol: q.tol, wrong: q.wrong.map((w) => w.value), prompt: q.prompt.en }; });
rec('V-25 seeded Q1', 'seeded', { item: 'q1' }, seeded(q1));
rec('V-25 seeded Q2', 'seeded', { item: 'q2' }, seeded(q2));
rec('V-25 seeded Q4', 'seeded', { item: 'q4' }, seeded(q4));
rec('approx formulas sample', 'approx', {}, { drop: approxDrop(100, 30, 0.05, 0.04), rise: approxRise(100, 30, 0.05, 0.04), host: approxHost(20, 400, 0.05), solveExport: solveExport(M.feeder(0.5), 50, 0.95, 20, 5).vEnd });

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ cases }, null, 1));
console.log(`pv dump: ${cases.length} cases → ${OUT}`);
