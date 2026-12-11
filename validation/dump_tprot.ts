/**
 * Evaluate the transformer protection engine (src/engine/tprot.ts) and the lab's seeded items (src/lab/tprot/items.ts)
 * on a fixed case list (docs/labs/tprot.md §11) and write validation/out/tprot.json for validation/check_tprot.py.
 * Each case carries its full input, so the Python reference rebuilds it without the TypeScript.
 *   npx esbuild validation/dump_tprot.ts --bundle --platform=node --format=esm --outfile=<tmp>/dt.mjs && node <tmp>/dt.mjs
 * validation/run_all.sh does this.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import * as T from '../src/engine/tprot';
import { q1, q2, q3, Q1_KVA, Q2_CASES, Q3_CASES, SK_MVA } from '../src/lab/tprot/items';
import { splitmix32 } from '../src/engine/rng';
import { S } from '../src/lab/tprot/strings';

const OUT = join(process.argv[2] ?? join(process.cwd(), 'validation', 'out'), 'tprot.json');
const cases: { name: string; kind: string; in: unknown; out: unknown }[] = [];
const rec = (name: string, kind: string, input: unknown, out: unknown) => cases.push({ name, kind, in: input, out });

for (const kva of T.SIZES) {
  const uk = T.UK[kva]!;
  rec(`P-01 currents ${kva} kVA`, 'tx', { kva, uk, sk: SK_MVA },
    { inA: T.ratedA(kva), itf: T.throughFaultA(kva, uk, SK_MVA), itfInf: T.throughFaultA(kva, uk), inrush: T.inrushA(kva) });
  const pts = [2.5, 5, 10, 14].map((m) => m * T.ratedA(kva)).concat([T.damageEnd(kva, uk)]);
  rec(`P-02 withstand ${kva} kVA`, 'damage', { kva, uk, i: pts }, pts.map((i) => T.damageTime(i, kva, uk)));
  rec(`P-03 feeder only ${kva} kVA`, 'feeder', { kva, uk, sk: SK_MVA, is: 400, tms: 0.1, cb: T.BREAKER_S }, T.feederOnly(kva, { curve: 'IEC_SI', pickupA: 400, tms: 0.1 }, SK_MVA));
  for (const inF of T.FUSE_RATINGS) rec(`P-04 fuse ${inF} A on ${kva} kVA`, 'fuse', { kva, uk, sk: SK_MVA, inF, earth: 20, strikerS: T.STRIKER_OPEN_S }, T.fuseCheck(kva, inF, SK_MVA, 20));
  rec(`P-05 smallest fuse ${kva} kVA`, 'smallest', { kva, uk, sk: SK_MVA, ratings: T.FUSE_RATINGS, strikerS: T.STRIKER_OPEN_S }, T.smallestFuse(kva, SK_MVA));
}
const RELAYS: T.TRelay[] = [
  { curve: 'IEC_SI', isA: 65, tms: 0.1 }, { curve: 'IEC_SI', isA: 65, tms: 0.15, i2A: 900 }, { curve: 'IEC_EI', isA: 70, tms: 0.5 },
  { curve: 'IEC_VI', isA: 100, tms: 0.2, i2A: 1350 }, { curve: 'IEC_SI', isA: 35, tms: 0.2, i2A: 600 },
];
for (const kva of [500, 1000, 1500] as const) for (const r of RELAYS) for (const fTms of [0.1, 0.15, 0.3]) {
  const c = T.relayCheck(kva, r, { curve: 'IEC_SI', pickupA: 400, tms: fTms }, 12189.2, SK_MVA, 40, 20);
  rec(`P-06 relay ${kva} kVA ${r.curve} ${r.isA}/${r.tms}${r.i2A ? `/${r.i2A}` : ''} F ${fTms}`, 'relay',
    { kva, uk: T.UK[kva], sk: SK_MVA, relay: r, feeder: { is: 400, tms: fTms }, iMax: 12189.2, ie: 40, earth: 20, cb: T.BREAKER_S },
    { load: c.load, inrush: c.inrush, lv: c.lv, damage: c.damage, upstream: c.upstream, earth: c.earth, tLv: c.tLv, tInrush: c.tInrush, worstMargin: c.sweep.worst.margin });
}
for (const ratio of T.RATIOS) for (const va of [0.1, 3]) {
  const rb = T.burdenOhm(va);
  rec(`P-07 CT ${ratio}/1 relay ${va} VA`, 'ct', { ratio, va, rb, rct: T.rct(ratio) }, { alf: T.alfEff(ratio, rb), acc: T.accurateA(ratio, rb), eAlf: T.eAlf(ratio) });
  for (const iF of [1000, 5000, 12000, 21000]) {
    const s = T.saturation(iF, ratio, rb);
    rec(`P-08 saturation ${iF} A ${ratio}/1 ${va} VA`, 'sat', { iF, ratio, rb, rct: T.rct(ratio), eAlf: T.eAlf(ratio) }, { rmsIdeal: s.rmsIdeal, rmsReal: s.rmsReal, saturated: s.saturated });
  }
}
rec('P-09 wire 3 m 4 mm² 75 °C', 'wire', { l: 3, s: 4, t: 75 }, T.wireOhm());
rec('P-10 inrush wave samples 1000 kVA', 'wave', { kva: 1000, t: [0.002, 0.004, 0.0123, 0.05, 0.1, 0.2] }, [0.002, 0.004, 0.0123, 0.05, 0.1, 0.2].map((t) => T.inrushWave(1000, t)));
// the M ≤ 20 convention (review tprot-r1 I-2): the texts that state it and the numbers they print
rec('P-14 cap texts', 'cap', { c4: S.c4.en, c4s: S.c4s.en, capNote: S.capNote.en, recipe: { kva: 1000, relay: { curve: 'IEC_SI', isA: 65, tms: 0.15, i2A: 900 }, iMax: 12189.2, sk: SK_MVA } },
  { upstream015: T.relayCheck(1000, { curve: 'IEC_SI', isA: 65, tms: 0.15, i2A: 900 }, { curve: 'IEC_SI', pickupA: 400, tms: 0.15 }, 12189.2, SK_MVA, 15, 20).upstream });
rec('P-15 wake on the fault current', 'wake', { earth: 20, ratios: T.RATIOS, wake: T.WAKE_A },
  T.RATIOS.map((r) => T.ctCheck(1000, r, 0.1, { curve: 'IEC_SI', isA: 65, tms: 0.15, i2A: 900 }, 20).wake));
// seeded items: 60 instances each with the stream the lab uses
const draw = (make: (r: () => number) => unknown, seed: number) => { const g = splitmix32(seed); return make(() => g() / 4294967296); };
rec('P-11 Q1 instances', 'q1', { space: Q1_KVA }, Array.from({ length: 60 }, (_, s) => draw(q1, 1000 + s)));
rec('P-12 Q2 instances', 'q2', { space: Q2_CASES, sk: SK_MVA }, Array.from({ length: 60 }, (_, s) => draw(q2, 2000 + s)));
rec('P-13 Q3 instances', 'q3', { space: Q3_CASES }, Array.from({ length: 60 }, (_, s) => draw(q3, 3000 + s)));

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ engine: 'tprot', cases }, null, 1));
console.log(`wrote ${cases.length} cases to ${OUT}`);
