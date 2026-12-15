import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { COMP, DOORS, ENC, FLOW_PATHS, FLOW_STEPS, INSIDE_K, LV, PARTS_X, PLINTH, RMU_AT, RMU_CLOSED, RMU_FX, RMU_S, ROD, SUB_SPOTS, SUB_VIEWS, TX, TX_BOX, doorAngle } from '../../src/three/sub/model';
import { W as RMU_W, D as RMU_D, H as RMU_H } from '../../src/three/rmu/parts';
import { SW_ANGLE } from '../../src/three/rmu/pose';
import { FLOW_TEXT, SUB_LAB_HREFS, SUB_PARTS, SUB_UI } from '../../src/rmu/subStrings';
import { SUB } from '../../src/data/substation';
import { SC, TR, LD, EA } from '../../src/data/constants';
import { EXHIBITS, RMU_CARDS, RMU_PLACES, exhibitsShown, isRmuPath } from '../../src/rmu/places';
import { PLACES } from '../../src/map/places';
import { LABS } from '../../src/lab/registry';

/** «المعرض: محطة التوزيع المدمجة» (D-080): the pure data behind the 3D package substation and its page. */
const part = (id: string) => SUB_PARTS.find((p) => p.id === id)!;
const hrefs = (id: string) => part(id).labs.map((l) => l.href);

describe('package substation gallery data', () => {
  it('eleven parts, one anchor each, in the same order, unique ids; Arabic and English everywhere', () => {
    expect(SUB_PARTS.length).toBe(11);
    expect(SUB_PARTS.map((p) => p.id)).toEqual(SUB_SPOTS.map((s) => s.id));
    expect(new Set(SUB_PARTS.map((p) => p.id)).size).toBe(SUB_PARTS.length);
    for (const p of SUB_PARTS) for (const s of [p.title, p.size, p.body]) { expect(s.ar, p.id).toMatch(/[؀-ۿ]/); expect(s.en.length).toBeGreaterThan(5); }
    for (const s of FLOW_STEPS) { expect(FLOW_TEXT[s].ar).toMatch(/[؀-ۿ]/); expect(FLOW_TEXT[s].en.length).toBeGreaterThan(10); }
    // no mirrored comparison signs inside Arabic runs (≥ shows as ≤ in RTL)
    for (const p of SUB_PARTS) expect(p.size.ar, p.id).not.toMatch(/[؀-ۿ][^A-Za-z]*[≥≤]\s*\d/);
  });

  it('every link exists: labs, exhibits and the field; each part links where the brief says', () => {
    const ok = new Set([...LABS.map((l) => `#/lab/${l.id}`), ...EXHIBITS.map((e) => e.href), RMU_PLACES.field.href]);
    for (const h of SUB_LAB_HREFS) expect(ok.has(h), h).toBe(true);
    for (const p of SUB_PARTS) { expect(p.labs.length, p.id).toBeGreaterThan(0); for (const l of p.labs) expect(ok.has(l.href), `${p.id} → ${l.href}`).toBe(true); }
    expect(hrefs('rmu')).toEqual(expect.arrayContaining(['#/gallery/rmu', '#/field/isolate', '#/lab/rel']));
    expect(hrefs('ringIn')).toEqual(expect.arrayContaining(['#/lab/rel', '#/gallery/cable', '#/lab/cable']));
    expect(hrefs('transformer')).toEqual(expect.arrayContaining(['#/gallery/tx', '#/lab/tx', '#/lab/load']));
    expect(hrefs('earthing')).toContain('#/lab/earth');
    expect(hrefs('lvIncomer')).toContain('#/lab/pv');
    expect(hrefs('trench')).toEqual(expect.arrayContaining(['#/gallery/cable', '#/lab/cable', '#/lab/earth']));
    expect(part('earthing').body.en).toMatch(/earth potential rise/);
    expect(part('earthing').body.en).toMatch(/transferred potential/);
    expect(part('lvIncomer').body.en).toMatch(/reverse flow/);
  });

  it('safety: never open a live MV compartment; switching schedule, isolation, proving dead, earthing; field link; generic model', () => {
    for (const w of ['authorised person', 'switching schedule', 'isolated, proved dead and earthed', 'never opened', 'mobile generator connected to its busbars']) expect(SUB_UI.safety.en).toContain(w);
    expect(SUB_UI.safety.ar).not.toContain('عكسي'); // T88's root is kept for backfeed through the NOP
    for (const w of ['شخص مخوَّل', 'برنامج التبديل', 'تُعزل', 'غياب الجهد', 'تُؤرَّض', 'لا تُفتح حجرة جهد متوسط حيّة']) expect(SUB_UI.safety.ar).toContain(w);
    expect(SUB_UI.generic.ar).toBe('نموذج عام، لا يمثّل تصميم أي مصنّع.');
    expect(hrefs('interlock')).toContain(RMU_PLACES.field.href);
    for (const p of SUB_PARTS) expect(p.body.en, p.id).not.toMatch(/work (on it )?live|while energised/i);
  });

  it('interlock: the cable-box interlock is SEC (verified), the outer-door interlock is general practice (assumption chip)', () => {
    expect(SUB.boxInterlock.status).toBe('V');
    expect(SUB.doorInterlock.status).toBe('A');
    expect(part('interlock').chips).toEqual([SUB.boxInterlock, SUB.doorInterlock]);
    expect(part('interlock').body.en).toMatch(/common practice, not a rule/);
    expect(part('interlock').body.en).toMatch(/not a permission to work/);
    expect(part('interlock').body.en).toContain('between ON and Earth, either way'); // §5.5 a, both directions
    expect(part('interlock').body.ar).toContain('في الاتجاهين');
    // review SUB3D-R1: off-load tap changer only de-energised; pairings by the data schedule's order; «6/8» as printed
    expect(part('transformer').body.en).toContain('turned only with the transformer de-energised, under the switching schedule');
    for (const id of ['lvIncomer', 'lvFeeders']) { expect(part(id).size.en, id).toContain("in the order of SEC's"); expect(part(id).size.ar, id).toContain('بترتيب جدول بيانات SEC'); }
    expect(part('lvFeeders').size.en).toContain('§3.7.1(c): 8 feeders');
    expect(part('lvFeeders').body.ar).toContain('6 أو 8 مخارج (كما طُبع: 6/8)');
    for (const p of SUB_PARTS) expect(p.body.ar + p.title.ar, p.id).not.toMatch(/الوحدات? المدمجة/); // T163: «المحطة المدمجة»
  });

  it('quoted values match the canonical data', () => {
    const en = (id: string) => `${part(id).size.en} ${part(id).body.en}`;
    expect(SUB.dps.value.kva).toEqual([500, 1000, 1500]);
    expect(en('transformer')).toContain(`uk ${TR.uk.value[0]} %`);
    expect(en('transformer')).toContain(TR.vector.value);
    expect(en('rmu')).toContain(`${SC.rmuRating.value} kA for 1 s`);
    expect(en('louvres')).toContain(`${TR.losses.value[0][0]} kW`);
    expect(en('louvres')).toContain(`${TR.losses.value[0][1]} kW`);
    expect(en('louvres')).toContain(`${LD.kiosk.value} K`);
    expect(en('earthing')).toContain(`${EA.rod.value.dMm} mm × ${EA.rod.value.lM} m`);
    expect(en('earthing')).toContain(`R ≤ ${EA.limits.value.substation} Ω`);
    const u = SUB.unit.value;
    expect(en('lvIncomer')).toContain(`${u.mainA[0]} A`);
    expect(Math.round(500e3 / (Math.sqrt(3) * 400))).toBe(722);
    expect(en('lvIncomer')).toContain('is 722 A (500 kVA/(√3 × 400 V))');
    expect(en('lvFeeders')).toContain(`${u.outlets[0]} outgoing ${u.outA} A MCCBs`);
    expect(en('lvFeeders')).toContain(`${u.pitchMm} mm centres`);
    expect(en('enclosure')).toContain(u.maxMm500.join(' × ') + ' mm');
    expect(en('enclosure')).toContain(`RAL ${u.ral}`);
    // drawn or derived things carry the drawn chip
    for (const id of ['enclosure', 'transformer', 'trench']) expect(part(id).chips, id).toContain(SUB.drawn);
    expect(part('enclosure').size.ar).toContain('تقريبي');
  });

  it('geometry: compartments between the partitions; the RMU fits the MV compartment; the transformer and its box fit theirs', () => {
    expect(COMP.mv[1]).toBeLessThan(PARTS_X[0]); expect(COMP.tx[0]).toBeGreaterThan(PARTS_X[0]);
    expect(COMP.tx[1]).toBeLessThan(PARTS_X[1]); expect(COMP.lv[0]).toBeGreaterThan(PARTS_X[1]);
    expect(COMP.mv[0]).toBeGreaterThan(ENC.x0); expect(COMP.lv[1]).toBeLessThan(ENC.x1);
    expect(RMU_AT.x - (RMU_W / 2) * RMU_S).toBeGreaterThan(COMP.mv[0]);
    expect(RMU_AT.x + (RMU_W / 2) * RMU_S).toBeLessThan(COMP.mv[1]);
    expect(RMU_AT.z + (RMU_D / 2) * RMU_S).toBeLessThan(ENC.z1); expect(RMU_AT.z - (RMU_D / 2) * RMU_S).toBeGreaterThan(ENC.z0);
    expect(ENC.y0 + RMU_H * RMU_S).toBeLessThan(ENC.y1);
    expect(RMU_FX.t).toBe(RMU_AT.x);
    expect(RMU_CLOSED).toBe(SW_ANGLE.closed);
    expect(TX_BOX.x0).toBeGreaterThan(COMP.tx[0]); expect(TX.x + TX.w / 2).toBeLessThan(COMP.tx[1]);
    expect(TX.z + TX.d / 2 + TX.fin).toBeLessThan(ENC.z1); expect(TX.z - TX.d / 2 - TX.fin).toBeGreaterThan(ENC.z0);
    for (const x of LV.mccbX) { expect(x - LV.mccb.w / 2).toBeGreaterThan(COMP.lv[0]); expect(x + LV.mccb.w / 2).toBeLessThan(COMP.lv[1]); }
    expect(LV.mccbX[1]! - LV.mccbX[0]!).toBeCloseTo(SUB.unit.value.pitchMm / 1000, 6); // 150 mm centres
    expect(LV.mccbX.length * LV.mccbY.length).toBe(SUB.unit.value.outlets[0]);
    expect(ROD.x).toBeGreaterThan(PLINTH.x1);
    expect(ENC.y0).toBe(PLINTH.h);
  });

  it('doors: four leaves on the front, in their compartments, swing out smoothly; transformer leaves stop at 90°', () => {
    expect(DOORS.map((d) => d.comp)).toEqual(['mv', 'tx', 'tx', 'lv']);
    for (const d of DOORS) {
      expect(d.x0).toBeGreaterThanOrEqual(COMP[d.comp][0] - 0.01); expect(d.x1).toBeLessThanOrEqual(COMP[d.comp][1] + 0.01);
      expect(doorAngle(0, d.open)).toBe(0); expect(doorAngle(1, d.open)).toBeCloseTo(d.open, 9);
      expect(doorAngle(0.5, d.open)).toBeCloseTo(d.open / 2, 9);
    }
    for (const d of DOORS.filter((x) => x.comp === 'tx')) expect(d.open).toBeCloseTo(Math.PI / 2, 9);
    expect(INSIDE_K).toBeGreaterThan(0); expect(INSIDE_K).toBeLessThan(1);
  });

  it('hotspots: inside parts belong to a compartment and sit inside the enclosure; outside ones are on its surface or the ground', () => {
    for (const s of SUB_SPOTS) {
      const [x, y, z] = s.at;
      if (s.inside) {
        expect(s.comp, s.id).toBeDefined();
        expect(x, s.id).toBeGreaterThan(COMP[s.comp!][0] - 0.05); expect(x, s.id).toBeLessThan(COMP[s.comp!][1] + 0.05);
        expect(z, s.id).toBeLessThan(ENC.z1); expect(y).toBeGreaterThan(ENC.y0); expect(y).toBeLessThan(ENC.y1);
      } else expect(z, s.id).toBeGreaterThan(0.4); // faces the front views
    }
    expect(SUB_SPOTS.filter((s) => s.inside).map((s) => s.id)).toEqual(['rmu', 'interlock', 'teeOff', 'transformer', 'lvIncomer', 'lvFeeders']);
    expect(SUB_VIEWS).toEqual(['front', 'mv', 'tx', 'lv']);
  });

  it('flow: five steps ring → RMU → transformer → LV board → feeders, MV warm then LV cool, the paths connect', () => {
    expect(FLOW_STEPS).toEqual(['ring', 'rmu', 'tx', 'lv', 'feeders']);
    expect(FLOW_STEPS.map((s) => FLOW_PATHS[s].mv)).toEqual([true, true, true, false, false]);
    const end = (s: (typeof FLOW_STEPS)[number]) => FLOW_PATHS[s].paths[0]!.at(-1)!;
    const start = (s: (typeof FLOW_STEPS)[number]) => FLOW_PATHS[s].paths[0]![0]!;
    expect(start('rmu')).toEqual(end('ring')); // ring in arrives where the RMU path starts
    expect(start('tx')).toEqual(FLOW_PATHS.rmu.paths[1]!.at(-1)); // the tee-off leaves where the RMU path ends
    expect(start('lv')).toEqual(end('tx')); // the LV side starts in the tank
    for (const s of FLOW_STEPS) for (const p of FLOW_PATHS[s].paths) { expect(p.length).toBeGreaterThan(1); for (const q of p) expect(q.every(Number.isFinite)).toBe(true); }
    expect(FLOW_PATHS.feeders.paths.length).toBe(SUB.unit.value.outlets[0]);
  });

  it('routes, tabs and catalogue: #/gallery/substation is an RMU-chunk route, the fourth exhibit, released after review round 1', () => {
    expect(isRmuPath('/gallery/substation')).toBe(true);
    expect(RMU_PLACES.gallerySub).toEqual({ ready: true, href: '#/gallery/substation' });
    expect(RMU_CARDS.map((c) => c.href)).toContain('#/gallery/substation');
    expect(EXHIBITS.map((e) => e.id)).toEqual(['rmu', 'tx', 'cable', 'substation']);
    expect(exhibitsShown(false).map((e) => e.id)).toEqual(['rmu', 'tx', 'cable', 'substation']);
    expect(exhibitsShown(true).map((e) => e.id)).toEqual(['rmu', 'tx', 'cable', 'substation']);
    expect(PLACES.find((p) => p.id === 'gallery')!.links?.map((l) => l.href)).toContain('#/gallery/substation');
    const route = readFileSync('src/rmu/route.tsx', 'utf8');
    expect(route).toContain("'/gallery/substation'");
    expect(route).toContain("import('./SubPage')");
    // tabs: four exhibits are a 2 × 2 grid below 960 px and one row of four on desktop
    const css = readFileSync('src/rmu/rmu.css', 'utf8');
    expect(css).toMatch(/@media \(max-width: 959px\) \{ \.rmu-procs:has\(> :nth-child\(4\)\) \{[^}]*repeat\(2, minmax\(0, 1fr\)\)/);
    expect(css.lastIndexOf(':nth-child(4)')).toBeGreaterThan(css.lastIndexOf(':nth-child(3)'));
  });
});
