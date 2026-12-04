/**
 * Evaluate the loading engine (src/engine/thermal.ts, src/engine/loading.ts) on the fixed case list of the `load` lab
 * and write validation/out/load.json for validation/check_load.py. Kept apart from dump_engine.ts so the thermal cases
 * have their own file. Each case carries its full input, so the Python reference rebuilds it without the TypeScript.
 *   npx esbuild validation/dump_load.ts --bundle --platform=node --format=esm --outfile=<tmp>/dl.mjs && node <tmp>/dl.mjs
 * validation/run_all.sh does this.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { steadyState, step, stepExact, hotSpot, ageingRate, type ThermalParams } from '../src/engine/thermal';
import { secOnan, steady, lossOfLifeHours, ambientAt, shapeAt, evKW, withEvKVA, simulateDay, type EvFleet } from '../src/engine/loading';
import { TRAFOS, LOAD_SHAPE_SUMMER, SUBSTATION_LOAD } from '../src/data/params';

const OUT = join(process.argv[2] ?? join(process.cwd(), 'validation', 'out'), 'load.json');
const cases: { name: string; kind: string; in: unknown; out: unknown }[] = [];
const rec = (name: string, kind: string, input: unknown, out: unknown) => cases.push({ name, kind, in: input, out });

const T5 = TRAFOS.find((t) => t.id === 'T500')!;
const SHAPE = LOAD_SHAPE_SUMMER.value;
const PF = SUBSTATION_LOAD.powerFactor.value;

// ── IEC 60076-7:2005 printed material ────────────────────────────────────────────────────────────────────────────
const thetas = [80, 86, 92, 98, 104, 110, 116, 122, 128, 134, 140];
rec('Table 2 ageing, Kraft paper (eq. 2)', 'ageing', { thetas, paper: 'kraft' }, thetas.map((t) => ageingRate(t, 'kraft')));
rec('Table 2 ageing, thermally upgraded paper (eq. 3)', 'ageing', { thetas, paper: 'upgraded' }, thetas.map((t) => ageingRate(t, 'upgraded')));
{
  const p: ThermalParams = { dThetaOr: 45, dThetaHr: 35, R: 8, x: 0.8, y: 1.3, k11: 0.5, k21: 2, k22: 2, tauO: 150, tauW: 7, paper: 'upgraded' };
  const thA = [30.3, 29.9, 29.8, 29.5, 29.6, 29.5, 29.5, 28.9, 29.0, 28.6, 28.0, 28.7, 27.8, 28.1, 27.9, 27.1, 26.9, 26.7, 27.2, 26.7, 26.9, 26.5, 26.2, 26.3, 25.4, 25.6, 25.3, 24.8, 24.5, 24.3, 24.1, 24.3, 24.1, 23.4, 23.6, 23.8, 23.1, 23.3, 23.1, 22.3, 22.2];
  const K = [0.81, 0.87, 0.88, 0.86, 0.90, 0.92, 0.95, 0.96, 0.97, 1.00, 1.70, 1.70, 1.73, 1.72, 1.69, 1.68, 1.71, 1.69, 1.67, 1.68, 1.63, 1.59, 1.53, 1.49, 1.41, 1.38, 1.32, 1.28, 1.21, 1.19, 0.87, 0.88, 0.87, 0.86, 0.85, 0.87, 0.83, 0.86, 0.85, 0.82, 0.86];
  let s = steadyState(p, K[0]!, thA[0]!);
  const th = [hotSpot(s)], lol = [0];
  for (let n = 1; n <= 40; n++) { s = step(p, s, K[n]!, thA[n]!, 3); th.push(hotSpot(s)); lol.push(s.lossOfLifeMin); }
  rec('Annex C difference equations, 41 steps of 3 min', 'annexC', { p, thA, K, dt: 3 }, { th, lol });
}
{
  const p: ThermalParams = { dThetaOr: 56, dThetaHr: 22, R: 6, x: 1, y: 1.3, k11: 1, k21: 1.3, k22: 1, tauO: 90, tauW: 7, paper: 'kraft' };
  const s = stepExact(p, steadyState(p, 0.8, 20), 1.4, 20, 30);
  rec('Annex E OF unit, K 0.8 → 1.4 for 30 min at 20 °C', 'annexE', { p, k1: 0.8, k2: 1.4, thetaA: 20, minutes: 30 }, { thetaO: s.thetaO, thetaH: hotSpot(s) });
}

// ── SEC basis and steady state (lab screen 1, check Q1) ──────────────────────────────────────────────────────────
const grid: { K: number; a: number; extra: number; thetaO: number; thetaH: number; v: number }[] = [];
for (const extra of [0, 7.5]) for (const a of [25, 35, 43.4, 45]) for (const K of [0, 0.5, 0.8, 0.9, 1, 1.2, 1.5]) {
  const r = steady(secOnan(T5.p0kW, T5.pkkW, extra), K, a);
  grid.push({ K, a, extra, ...r });
}
rec('SEC 500 kVA steady state grid (K × air × kiosk)', 'steady', { p0: T5.p0kW, pk: T5.pkkW }, grid);
{
  const p = secOnan(T5.p0kW, T5.pkkW);
  const st = (K: number) => steady(p, K, 40).thetaH;
  rec('lab C9: ageing ratio K 0.8 → 1.0 at 40 °C', 'ratio', { p0: T5.p0kW, pk: T5.pkkW, a: 40 }, { h08: st(0.8), h10: st(1), ratio: ageingRate(st(1), 'kraft') / ageingRate(st(0.8), 'kraft') });
}
for (const [R, kva] of [[4.7 / 0.75, 500], [9 / 1.1, 1000], [14 / 1.7, 1500]] as const) for (const [amb, t133, t150] of [[30, 240, 98], [40, 155, 65]] as const) {
  const p: ThermalParams = { ...secOnan(1, R) };
  const a = stepExact(p, steadyState(p, 0.75, amb), 1.33, amb, t133), b = stepExact(p, steadyState(p, 0.75, amb), 1.5, amb, t150);
  rec(`SEC 51-SDMS-04 Table 4 emergency, ${kva} kVA at ${amb} °C`, 'emergency', { R, amb, t133, t150 }, { h133: hotSpot(a), h150: hotSpot(b) });
}

// ── loss of life (lab C5, check Q3) ──────────────────────────────────────────────────────────────────────────────
for (const lv of [[[2, 110], [22, 92]], [[3, 116], [21, 86]], [[1, 104], [23, 80]], [[24, 98]]] as [number, number][][]) {
  rec(`loss of life ${lv.map(([h, t]) => `${h} h at ${t} °C`).join(' + ')}`, 'lol', { levels: lv }, lossOfLifeHours(lv));
}

// ── profiles (lab screens 3 and 4) ───────────────────────────────────────────────────────────────────────────────
const mins = Array.from({ length: 97 }, (_, i) => i * 15);
rec('Riyadh July ambient profile 29.4–43.4 °C', 'ambient', { lo: 29.4, hi: 43.4, tMin: 300, tMax: 900, mins }, mins.map((m) => ambientAt(m, 29.4, 43.4)));
rec('summer load shape, linear between hours', 'shape', { shape: SHAPE, mins }, mins.map((m) => shapeAt(m, SHAPE)));
const fleets: EvFleet[] = [
  { n: 40, kw: 7.4, kwh: 10, start: 1080, span: 180 }, { n: 40, kw: 7.4, kwh: 10, start: 1380, span: 360 },
  { n: 13, kw: 11, kwh: 10, start: 1080, span: 180 }, { n: 7, kw: 11, kwh: 10, start: 1430, span: 0 },
];
for (const f of fleets) rec(`EV fleet ${f.n} × ${f.kw} kW from ${f.start} over ${f.span} min`, 'ev', f, Array.from({ length: 1440 }, (_, m) => evKW(m, f)));
for (const [s, pf, ev] of [[400, PF, 110], [400, PF, 74], [350, PF, 88.8], [300, 1, 50]] as const) rec(`apparent power ${s} kVA at ${pf} + ${ev} kW`, 'kva', { s, pf, ev }, withEvKVA(s, pf, ev));

// ── whole days (lab screens 3 and 4) ─────────────────────────────────────────────────────────────────────────────
const days: [string, { peak: number; n: number; kw: number; start: number; span: number; dA: number; extra: number }][] = [
  ['day: peak 0.9, kiosk, no EVs (screen 3)', { peak: 0.9, n: 0, kw: 7.4, start: 1080, span: 180, dA: 0, extra: 7.5 }],
  ['day: heatwave +5 K (C7)', { peak: 0.9, n: 0, kw: 7.4, start: 1080, span: 180, dA: 5, extra: 7.5 }],
  ['day: 40 × 7.4 kW on arrival (C10)', { peak: 0.9, n: 40, kw: 7.4, start: 1080, span: 180, dA: 0, extra: 7.5 }],
  ['day: 40 × 7.4 kW managed (C10)', { peak: 0.9, n: 40, kw: 7.4, start: 1380, span: 360, dA: 0, extra: 7.5 }],
  ['day: 25 × 11 kW on arrival, peak 1.0, no kiosk', { peak: 1.0, n: 25, kw: 11, start: 1080, span: 180, dA: 0, extra: 0 }],
  ['day: peak 1.2, +6 K, kiosk (overload)', { peak: 1.2, n: 0, kw: 7.4, start: 1080, span: 180, dA: 6, extra: 7.5 }],
];
for (const [name, d] of days) {
  const f: EvFleet = { n: d.n, kw: d.kw, kwh: 10, start: d.start, span: d.span };
  const p = secOnan(T5.p0kW, T5.pkkW, d.extra);
  const r = simulateDay(p, (m) => withEvKVA(shapeAt(m, SHAPE) * d.peak * 500, PF, evKW(Math.floor(m), f)) / 500, (m) => ambientAt(m, 29.4, 43.4) + d.dA);
  rec(name, 'day', { ...d, kwh: 10, shape: SHAPE, pf: PF, p0: T5.p0kW, pk: T5.pkkW, lo: 29.4, hi: 43.4 },
    { maxH: r.maxH, atMin: r.atMin, lolMin: r.lolMin, maxK: r.maxK, thetaH: r.thetaH.filter((_, i) => i % 30 === 29), thetaO: r.thetaO.filter((_, i) => i % 30 === 29) });
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ generated: 'validation/dump_load.ts', load: cases }, null, 1));
console.log(`wrote ${OUT}: ${cases.length} loading cases`);
