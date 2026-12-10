import { describe, it, expect } from 'vitest';
import { CABLE, CABLE_SPOTS, CABLE_VIEWS, CORE, CORES, LAYERS, TAPE_END, X0, drawnScreenMm2, layerEnd, overallD, spotAt, stretch, MM } from '../../src/three/cable/model';
import { CABLE_LAB_HREFS, CABLE_PARTS, CABLE_UI } from '../../src/rmu/cableStrings';
import { CB, CB3D, DPS, SCC, SCC_300, SECTIONS } from '../../src/data/cables';
import { EXHIBITS, RMU_CARDS, RMU_PLACES, exhibitsShown, isRmuPath } from '../../src/rmu/places';
import { PLACES } from '../../src/map/places';
import { LABS } from '../../src/lab/registry';

/** «المعرض: كابل الجهد المتوسط» (D-079): the pure data behind the 3D cable cut-back and its page, checked against src/data/cables.ts. */
const part = (id: string) => CABLE_PARTS.find((p) => p.id === id)!;
const allEn = () => CABLE_PARTS.map((p) => `${p.size.en} ${p.body.en}`).join(' ');

describe('MV cable gallery data', () => {
  it('ten layers, one anchor each, in the same order, unique ids', () => {
    expect(CABLE_PARTS.length).toBe(10);
    expect(CABLE_PARTS.map((p) => p.id)).toEqual(CABLE_SPOTS.map((s) => s.id));
    expect(new Set(CABLE_PARTS.map((p) => p.id)).size).toBe(CABLE_PARTS.length);
  });

  it('every layer has Arabic and English title, size and text, and lab links that exist', () => {
    const labs = new Set(LABS.map((l) => `#/lab/${l.id}`));
    for (const p of CABLE_PARTS) {
      for (const s of [p.title, p.size, p.body]) { expect(s.ar, p.id).toMatch(/[؀-ۿ]/); expect(s.en.length).toBeGreaterThan(5); }
      expect(p.labs.map((l) => l.href), p.id).toContain('#/lab/cable');
      for (const l of p.labs) expect(l.href === RMU_PLACES.field.href || labs.has(l.href), `${p.id} → ${l.href}`).toBe(true);
    }
    for (const h of CABLE_LAB_HREFS) expect(h === RMU_PLACES.field.href || labs.has(h)).toBe(true);
    // the screen links the earthing lab (bonding, transferred potential) and the short-circuit lab; the conductor the sc lab
    expect(part('screen').labs.map((l) => l.href)).toEqual(['#/lab/cable', '#/lab/earth', '#/lab/sc']);
    expect(part('conductor').labs.map((l) => l.href)).toContain('#/lab/sc');
    expect(part('screen').body.en).toMatch(/transferred potential/);
  });

  it('safety: dead only when isolated, proved dead and earthed at both ends; the screen stays earthed; field link; generic model', () => {
    for (const w of ['isolated at every end', 'proved dead', 'earthed at every end', 'authorised person', 'near earth potential', 'positively identified and spiked', 'screen stays earthed']) expect(CABLE_UI.safety.en).toContain(w);
    for (const w of ['يُعزل عند كل أطرافه', 'غياب الجهد', 'يُؤرَّض عند كل أطرافه', 'مخوَّل', 'قريبًا من جهد الأرض', 'يُتعرَّف عليه يقينًا', 'مؤرَّضة دائمًا']) expect(CABLE_UI.safety.ar).toContain(w);
    expect(CABLE_UI.generic.ar).toBe('نموذج عام، لا يمثّل تصميم أي مصنّع.');
    expect(part('stress').labs.map((l) => l.href)).toContain(RMU_PLACES.field.href);
    for (const p of CABLE_PARTS) expect(p.body.en).not.toMatch(/work (on it )?live|while energised/i);
  });

  it('construction and values match src/data/cables.ts (Saudi Cable catalogue, the game cable)', () => {
    expect(SECTIONS).toContain(300);
    expect(SCC_300).toMatchObject({ conductorD: 20.5, xlpe: 4.5, overInsD: 31.4, insScreen: 0.6, screenMm2: 25, sheath: 3.6, overallD: 80 });
    expect(CB3D.dims.value).toBe(SCC_300);
    const en = allEn();
    expect(en).toContain(`${SCC.amps[300]} A`); // 384 A, catalogue p. 155
    expect(en).toContain(`${DPS.amps300Al} A in SEC DPS`);
    expect(en).toContain(`${SCC.rAc90[300]} Ω/km`);
    expect(en).toContain(`${SCC.x60[300].toFixed(2)} Ω/km`);
    expect(en).toContain(`${SCC.alKA1sPerMm2} × 300 ≈ ${(SCC.alKA1sPerMm2 * 300).toFixed(1)} kA for 1 s`);
    expect(en).toContain(`${CB.design.value} kA design level for a fault cleared within 1 s`);
    // the screen: catalogue 25 mm² → 0.148 × 25 = 3.7 kA for 1 s, against the game's borrowed 7.0 kA
    expect(CB.sccScreen.value).toBeCloseTo(0.148 * SCC_300.screenMm2, 1);
    expect(part('screen').body.en).toContain(`0.148 × ${SCC_300.screenMm2} = ${CB.sccScreen.value} kA for 1 s for one core's screen`);
    expect(part('screen').size.en).toContain('25 mm² per core');
    // review CABLE3D-I2: 384 A is the unarmoured column (armoured 380 A)
    expect(part('armour').body.en).toContain('384 A is the unarmoured column of the rating table (armoured: 380 A)');
    expect(part('screen').body.en).toContain(`${CB.screen.value.toFixed(1)} kA`);
    expect(part('screen').chips).toEqual(expect.arrayContaining([CB.sccScreen, CB.screen, CB3D.screenEarth]));
    for (const id of ['sheath', 'insScreen', 'xlpe']) expect(part(id).body.en).toContain(id === 'sheath' ? '3.6 mm' : id === 'xlpe' ? '4.5 mm' : '0.6 mm');
    expect(part('conductor').body.en).toContain('20.5 mm');
    // approximate values say so, with the approximate chip
    for (const id of ['binder', 'condScreen']) { expect(part(id).size.ar).toContain('تقريبي'); expect(part(id).chips).toContain(CB3D.approx); }
    expect(part('screen').size.ar).toContain('تقريبي');
    expect(part('armour').title.en).toMatch(/none/);
  });

  it('field in the XLPE at 13.8 kV: about 2.1 kV/mm at the conductor screen and 1.5 kV/mm at the insulation screen', () => {
    const u0 = 13.8 / Math.sqrt(3), ln = Math.log(CORE.rX / CORE.rCS);
    expect(u0.toFixed(2)).toBe('7.97');
    expect((u0 / (CORE.rCS * ln)).toFixed(1)).toBe('2.1');
    expect((u0 / (CORE.rX * ln)).toFixed(1)).toBe('1.5');
    expect(part('xlpe').body.en).toContain('about 2.1 kV/mm at the inner surface of the insulation (over the conductor screen) and 1.5 kV/mm');
  });

  it('geometry: radii from the catalogue, touching cores, overall ≈ 80 mm, screen ≈ 25 mm²', () => {
    expect(2 * CORE.rC).toBe(20.5);
    expect(CORE.rX - CORE.rCS + (CORE.rCS - CORE.rC)).toBeCloseTo(SCC_300.xlpe + SCC_300.condScreenApprox, 9);
    expect(CORE.rX - CORE.rCS).toBeCloseTo(4.5, 9);
    expect(2 * CORE.rX).toBeCloseTo(31.4, 9);
    expect(CORE.rIS - CORE.rX).toBeCloseTo(0.6, 9);
    expect(SCC_300.condScreenApprox).toBeCloseTo(0.95, 9);
    expect(Math.abs(overallD() - SCC_300.overallD) / SCC_300.overallD).toBeLessThan(0.025);
    expect(Math.abs(drawnScreenMm2() - SCC_300.screenMm2) / SCC_300.screenMm2).toBeLessThan(0.02);
    for (let i = 0; i < 3; i++) {
      const a = CORES[i]!, b = CORES[(i + 1) % 3]!;
      expect(Math.hypot(a.y - b.y, a.z - b.z)).toBeCloseTo(2 * CORE.rCore, 6); // touching, not overlapping
      expect(Math.hypot(a.y, a.z) + CORE.rCore).toBeCloseTo(CABLE.RL, 6); // inside the binder
    }
    expect(CABLE.RS - CABLE.RB).toBeCloseTo(SCC_300.sheath, 9);
  });

  it('cut-back: outer layers end first; the slider only lengthens the steps; anchors stay near the cable', () => {
    const ends = LAYERS.map((l) => l.end);
    expect([...ends].sort((a, b) => a - b)).toEqual(ends);
    for (let i = 1; i < ends.length; i++) expect(ends[i]! - ends[i - 1]!, LAYERS[i]!.id).toBeGreaterThanOrEqual(12);
    expect(TAPE_END).toBeGreaterThan(LAYERS.find((l) => l.id === 'screen')!.end);
    for (const l of LAYERS) {
      expect(stretch(l.id, 0)).toBe(1);
      expect(layerEnd(l.id, 1)).toBeGreaterThanOrEqual(layerEnd(l.id, 0));
    }
    expect(stretch('sheath', 1)).toBe(1); // the sheath never moves: the cut face stays whole
    for (let k = 0; k <= 1; k += 0.25) for (let i = 1; i < LAYERS.length; i++) expect(layerEnd(LAYERS[i]!.id, k)).toBeGreaterThan(layerEnd(LAYERS[i - 1]!.id, k));
    for (let n = 0; n < CABLE_SPOTS.length; n++) for (const k of [0, 1]) {
      const { at: [x, y, z], out } = spotAt(n, k);
      expect(x).toBeGreaterThanOrEqual(X0 * MM); expect(x).toBeLessThan(5.5);
      expect(y).toBeGreaterThan(0); expect(y).toBeLessThan(1);
      expect(Math.abs(z)).toBeLessThan(CABLE.RS * MM + 0.01);
      expect(out[1] + out[2], CABLE_SPOTS[n]!.id).toBeGreaterThan(0); // every anchor faces the front or the top
    }
    expect(CABLE_VIEWS).toEqual(['front', 'end', 'steps', 'top']);
  });

  it('routes and links: #/gallery/cable is an RMU-chunk route, released (review round 1), on the catalogue, the gallery tabs and the map place', () => {
    expect(isRmuPath('/gallery/cable')).toBe(true);
    expect(RMU_PLACES.galleryCable).toEqual({ ready: true, href: '#/gallery/cable' });
    expect(RMU_CARDS.map((c) => c.href)).toContain('#/gallery/cable');
    expect(EXHIBITS.map((e) => e.href).slice(0, 3)).toEqual(['#/gallery/rmu', '#/gallery/tx', '#/gallery/cable']);
    expect(exhibitsShown(false).map((e) => e.id)).toEqual(EXHIBITS.filter((e) => e.ready).map((e) => e.id));
    expect(exhibitsShown(true).map((e) => e.id)).toContain('cable');
    const g = PLACES.find((p) => p.id === 'gallery')!;
    expect(g.links?.map((l) => l.href)).toEqual(EXHIBITS.filter((e) => e.ready).map((e) => e.href));
    expect(g.links?.map((l) => l.href)).toContain('#/gallery/cable');
  });
});
