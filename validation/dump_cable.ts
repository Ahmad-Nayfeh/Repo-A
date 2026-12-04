/**
 * Evaluate the cable engine (src/engine/cable.ts) on the fixed case list of the `cable` lab and write
 * validation/out/cable.json for validation/check_cable.py. Kept apart from dump_engine.ts (as dump_load.ts) so the
 * cable cases have their own file. Each case carries its full input, so the Python reference rebuilds it.
 *   npx esbuild validation/dump_cable.ts --bundle --platform=node --format=esm --outfile=<tmp>/dc.mjs && node <tmp>/dc.mjs
 * validation/run_all.sh does this.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ampacity, voltageDrop, kAdiabatic, withstandKA, minSection, ratingAt, clearingTime, screenCheck, sizeFeeder, lineCurrent, type Laying, type Design } from '../src/engine/cable';
import { SCC, DPS, ADIABATIC, SECTIONS, type Section } from '../src/data/cables';
import { CABLE_3x300AL, PROTECTION } from '../src/data/params';

const OUT = join(process.argv[2] ?? join(process.cwd(), 'validation', 'out'), 'cable.json');
const cases: { name: string; kind: string; in: unknown; out: unknown }[] = [];
const rec = (name: string, kind: string, input: unknown, out: unknown) => cases.push({ name, kind, in: input, out });
const lay = (groundC: number, soil: number, depthM: number, cables = 1, spacingM = 0.3): Laying => ({ groundC, soil, depthM, cables, spacingM });

const amp = (name: string, s: Section, l: Laying) => rec(name, 'amp', { s, l }, ampacity(s, l));
amp('SCC basis: 300 mm² at 30 °C, 1.2, 0.8 m', 300, lay(30, 1.2, 0.8));
amp('lab C2: 300 mm² Riyadh trench 35 °C, 2.0, 1.0 m', 300, lay(35, 2.0, 1.0));
amp('lab C3: two touching circuits', 300, lay(35, 2.0, 1.0, 2, 0));
amp('game 40 °C by SCC (278 A)', 300, lay(40, 2.0, 1.0));
amp('lab E1: 240 mm² at 45 °C, 1.5, 1.25 m', 240, lay(45, 1.5, 1.25));
amp('small-section soil row: 150 mm² at 2.5 K·m/W, six at 0.15 m', 150, lay(50, 2.5, 3.0, 6, 0.15));
for (const s of SECTIONS) amp(`design laying ${s} mm²`, s, lay(40, 2.5, 1.0, 2, 0.6));

const vd = (name: string, i: number, l: number, r: number, x: number, pf: number, u: number) => rec(name, 'vd', { i, l, r, x, pf, u }, voltageDrop(i, l, r, x, pf, u));
vd('lab C5: game cable 300 A, 4 km, PF 0.85', 300, 4, CABLE_3x300AL.rOp, CABLE_3x300AL.x, 0.85, 13.8);
vd('lab E2: 185 mm² 200 A, 2 km, PF 0.9', 200, 2, SCC.rAc90[185], SCC.x60[185], 0.9, 13.8);
vd('research/20 E6.1: LV 4×300 Al 250 A, 0.2 km', 250, 0.2, 0.13, 0.1, 0.85, 0.4);
vd('research/20 E6.2: 3×185 Cu 5 MVA, 5 km', lineCurrent(5000, 13.8), 5, 0.129, 0.116, 0.85, 13.8);
vd('unity power factor, 70 mm², 120 A, 6 km', 120, 6, SCC.rAc90[70], SCC.x60[70], 1, 13.8);

const kAl = kAdiabatic(ADIABATIC.al.K, ADIABATIC.al.beta, 90, 250), kCu = kAdiabatic(ADIABATIC.cu.K, ADIABATIC.cu.beta, 90, 250);
rec('IEC 60949 k: Al and Cu XLPE 90 → 250 °C', 'k', { al: ADIABATIC.al, cu: ADIABATIC.cu, ti: 90, tf: 250 }, { al: kAl, cu: kCu });
rec('SCC p. 82: Al 1-s withstand per mm²', 'k1s', { printed: SCC.alKA1sPerMm2 }, { perMm2: withstandKA(kAl, 1, 1) });
const t2 = clearingTime(11369, PROTECTION.phasePickupA.value, PROTECTION.phaseTms.value, PROTECTION.breakerOpenS.value);
rec('lab C8: 11.369 kA cleared by the game relay', 'sc', { i: 11.369, pickup: PROTECTION.phasePickupA.value, tms: PROTECTION.phaseTms.value, brk: PROTECTION.breakerOpenS.value },
  { t: t2, minS: minSection(11.369, t2, kAl), w70: withstandKA(kAl, 70, t2), w300: withstandKA(kAl, 300, t2) });
const t20 = clearingTime(20000, PROTECTION.phasePickupA.value, PROTECTION.phaseTms.value, PROTECTION.breakerOpenS.value);
rec('design fault 20 kA (M capped at 20)', 'sc', { i: 20, pickup: PROTECTION.phasePickupA.value, tms: PROTECTION.phaseTms.value, brk: PROTECTION.breakerOpenS.value },
  { t: t20, minS: minSection(20, t20, kAl), w70: withstandKA(kAl, 70, t20), w300: withstandKA(kAl, 300, t20) });
rec('lab E3: 15 kA for 0.5 s', 'minS', { i: 15, t: 0.5, k: kAl }, { minS: minSection(15, 0.5, kAl) });
rec('game screen 7.0 kA 1 s scaled', 'screen', { i1s: CABLE_3x300AL.screenIk1s_kA, ts: [0.25, 0.5, 2] }, [0.25, 0.5, 2].map((t) => ratingAt(CABLE_3x300AL.screenIk1s_kA, t)));
const PH = { pickupA: PROTECTION.phasePickupA.value, tms: PROTECTION.phaseTms.value }, EA = { pickupA: PROTECTION.earthPickupA.value, tms: PROTECTION.earthTms.value };
const IES = [0.5, 1, 5, 15];
rec('lab screen 3: earth fault in the screens, earth element time (review CABLE-I3)', 'screenE',
  { i1s: CABLE_3x300AL.screenIk1s_kA, phase: PH, earth: EA, brk: PROTECTION.breakerOpenS.value, ies: IES },
  IES.map((ie) => screenCheck(ie * 1000, CABLE_3x300AL.screenIk1s_kA, PH, EA, PROTECTION.breakerOpenS.value)));

const design: Design = { sKVA: 4500, uKV: 13.8, pf: 0.85, lenKm: 2.5, laying: lay(40, 2.5, 1.0, 2, 0.6), vdLimitPct: DPS.vdPrimaryPct, faultKA: 20, tS: t20, k: kAl };
rec('lab C10: sizing 4.5 MVA, 2.5 km, 20 kA', 'size', { d: design, r: SCC.rAc90, x: SCC.x60 }, sizeFeeder(design, SCC.rAc90, SCC.x60));

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify({ tables: { scc: SCC, dps: DPS }, cases }, null, 1));
console.log(`cable: ${cases.length} cases → ${OUT}`);
