import { describe, it, expect } from 'vitest';
import { CORE, CUT, INSIDE_K, SHOW_K, TANK, TX_SPOTS, TX_VIEWS, WIND, cutZ } from '../../src/three/tx/model';
import { TX_LAB_HREFS, TX_PARTS, TX_UI } from '../../src/rmu/txStrings';
import { EXHIBITS, RMU_CARDS, RMU_PLACES, isRmuPath } from '../../src/rmu/places';
import { PLACES } from '../../src/map/places';
import { LABS } from '../../src/lab/registry';

/** «المعرض: محوّل التوزيع» (D-072): the pure data behind the 3D transformer cutaway and its page. */
describe('transformer cutaway data', () => {
  it('about ten parts, one anchor each, in the same order, unique ids', () => {
    expect(TX_PARTS.length).toBeGreaterThanOrEqual(9);
    expect(TX_PARTS.length).toBeLessThanOrEqual(12);
    expect(TX_PARTS.map((p) => p.id)).toEqual(TX_SPOTS.map((s) => s.id));
    expect(new Set(TX_PARTS.map((p) => p.id)).size).toBe(TX_PARTS.length);
  });

  it('every part has Arabic and English title and text, and at least one lab link that exists', () => {
    const labs = new Set(LABS.map((l) => `#/lab/${l.id}`));
    for (const p of TX_PARTS) {
      for (const s of [p.title, p.body]) { expect(s.ar).toMatch(/[؀-ۿ]/); expect(s.en.length).toBeGreaterThan(5); }
      expect(p.labs.length, p.id).toBeGreaterThan(0);
      for (const l of p.labs) expect(l.href === RMU_PLACES.field.href || labs.has(l.href), `${p.id} → ${l.href}`).toBe(true);
    }
    for (const h of TX_LAB_HREFS) expect(h === RMU_PLACES.field.href || labs.has(h)).toBe(true);
  });

  it('links the labs the brief names: tx (losses, taps, vector group), load (heat, oil, hot-spot), sc (impedance)', () => {
    const hrefs = (id: string) => TX_PARTS.find((p) => p.id === id)!.labs.map((l) => l.href);
    expect(hrefs('tap')).toContain('#/lab/tx');
    expect(hrefs('core')).toContain('#/lab/tx');
    expect(hrefs('lv')).toContain('#/lab/tx');
    for (const id of ['tank', 'oil', 'conservator', 'lvWinding']) expect(hrefs(id), id).toContain('#/lab/load');
    expect(hrefs('hvWinding')).toContain('#/lab/sc');
  });

  it('the off-load tap changer is only ever described de-energised, isolated, proved dead and earthed, with the field link', () => {
    const tap = TX_PARTS.find((p) => p.id === 'tap')!;
    for (const w of ['de-energised', 'isolated', 'proved dead', 'earthed', 'never']) expect(tap.body.en).toContain(w);
    for (const w of ['مفصول', 'معزول', 'غياب الجهد', 'مؤرَّض', 'أبدًا']) expect(tap.body.ar).toContain(w);
    expect(tap.labs.map((l) => l.href)).toContain(RMU_PLACES.field.href);
    for (const w of ['de-energised', 'isolated', 'proved dead', 'earthed']) expect(TX_UI.safety.en).toContain(w);
    // no text invites operating it in service
    for (const p of TX_PARTS) expect(p.body.en).not.toMatch(/operate it (live|on load|in service)/i);
    expect(TX_UI.generic.ar).toBe('نموذج عام، لا يمثّل تصميم أي مصنّع.');
  });

  it('values match the game unit: 500 kVA at 13.8 kV / 400 V (≈ 21 A and 722 A), Dyn11, uk 5 %, P0 0.75 kW, ±2 × 2.5 % taps', () => {
    const ihv = 500e3 / (Math.sqrt(3) * 13.8e3), ilv = 500e3 / (Math.sqrt(3) * 400);
    expect(Math.round(ihv)).toBe(21);
    expect(Math.round(ilv)).toBe(722);
    const all = TX_PARTS.map((p) => p.body.en).join(' ');
    for (const s of ['20.9 A at full load', '722 A at full load', 'Dyn11', 'uk (5 %', '0.75 kW', '+5 %, +2.5 %, 0, −2.5 % and −5 %', '230 V']) expect(all).toContain(s);
  });

  it('geometry: windings around the limbs without touching the next limb; the cut opens the tank before inside parts show', () => {
    expect(WIND.lv[0]).toBeGreaterThan(CORE.r);
    expect(WIND.hv[0]).toBeGreaterThan(WIND.lv[1]);
    expect(2 * WIND.hv[1]).toBeLessThan(CORE.limbs[1] - CORE.limbs[0]);
    expect(CORE.limbs[2] + WIND.hv[1]).toBeLessThan(TANK.x1 - TANK.wall);
    expect(WIND.hv[1]).toBeLessThan(TANK.z1 - TANK.wall);
    expect(cutZ(0)).toBe(CUT.front);
    expect(cutZ(0)).toBeGreaterThan(TANK.z1 + TANK.fin);
    expect(cutZ(INSIDE_K)).toBeLessThan(TANK.z1 - TANK.wall); // the front wall is gone when inside hotspots appear
    expect(cutZ(SHOW_K)).toBeLessThan(WIND.hv[1]); // the opened cut goes through the HV winding
    expect(cutZ(SHOW_K)).toBeGreaterThan(CORE.r); // … in front of the core limb
    expect(cutZ(1)).toBeLessThan(0);
    for (const s of TX_SPOTS) {
      const [x, y, z] = s.at;
      expect(x).toBeGreaterThan(TANK.x0 - TANK.fin - 0.05); expect(x).toBeLessThan(TANK.x1 + 0.1);
      expect(y).toBeGreaterThan(0); expect(y).toBeLessThan(1.8);
      expect(z).toBeGreaterThan(TANK.z0 - TANK.fin - 0.05); expect(z).toBeLessThan(TANK.z1 + TANK.fin + 0.05);
    }
    expect(TX_VIEWS).toEqual(['front', 'cut', 'top', 'side']);
  });

  it('routes and links: #/gallery/tx is an RMU-chunk route, on the catalogue, and the map gallery place lists both exhibits', () => {
    expect(isRmuPath('/gallery/tx')).toBe(true);
    expect(RMU_PLACES.galleryTx.href).toBe('#/gallery/tx');
    expect(RMU_CARDS.map((c) => c.href)).toContain('#/gallery/tx');
    expect(EXHIBITS.map((e) => e.href).slice(0, 2)).toEqual(['#/gallery/rmu', '#/gallery/tx']);
    const g = PLACES.find((p) => p.id === 'gallery')!;
    expect(g.links?.map((l) => l.href)).toEqual(EXHIBITS.filter((e) => e.ready).map((e) => e.href));
  });
});
