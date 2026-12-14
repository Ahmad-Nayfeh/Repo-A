import { describe, it, expect } from 'vitest';
import { declutter, PIN_GAP, type Pin } from '../../src/three/declutter';

/** D-096 / review redesign-r1 M-1: the hotspot declutter rule (src/three/declutter.ts). */
const d2 = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
function minGap(ps: { x: number; y: number }[]) {
  let m = Infinity;
  for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) m = Math.min(m, d2(ps[i]!, ps[j]!));
  return m;
}
// a seeded generator, so the random layouts are the same on every run
function rng(seed: number) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; }; }

describe('hotspot declutter', () => {
  it('a 44 px target plus a margin: the gap is 46 px', () => { expect(PIN_GAP).toBeGreaterThanOrEqual(46); });

  it('pins that do not crowd stay on their anchors', () => {
    const pins: Pin[] = [{ id: 'a', x: 60, y: 60, pri: 1 }, { id: 'b', x: 200, y: 60, pri: 1 }, { id: 'c', x: 120, y: 250, pri: 2 }];
    const { placed, hidden } = declutter(pins, { w: 328, h: 328 });
    expect(hidden).toEqual([]);
    for (const p of placed) { expect(p.moved).toBe(false); expect([p.x, p.y]).toEqual([p.ax, p.ay]); }
  });

  it('RMU spots 10 and 13 at 360 px (review M-1): a few pixels apart → the later one moves ≥ 46 px away, with its anchor kept for the leader line', () => {
    const pins: Pin[] = [{ id: 'cable', x: 120, y: 236, pri: 1 }, { id: 'earthBar', x: 128, y: 246, pri: 2 }];
    const { placed, hidden } = declutter(pins, { w: 328, h: 328 });
    expect(hidden).toEqual([]);
    const [a, b] = [placed.find((p) => p.id === 'cable')!, placed.find((p) => p.id === 'earthBar')!];
    expect(a.moved).toBe(false);
    expect(b.moved).toBe(true);
    expect(d2(a, b)).toBeGreaterThanOrEqual(PIN_GAP - 1e-9);
    expect([b.ax, b.ay]).toEqual([128, 246]);
  });

  it('priority: the selected or main pin keeps its anchor, a lower one moves, whatever the list order', () => {
    const pins: Pin[] = [{ id: 'other', x: 100, y: 100, pri: 2 }, { id: 'main', x: 104, y: 102, pri: 1 }, { id: 'sel', x: 98, y: 96, pri: 0 }];
    const { placed } = declutter(pins, { w: 300, h: 300 });
    expect(placed.find((p) => p.id === 'sel')!.moved).toBe(false);
    expect(placed.find((p) => p.id === 'main')!.moved).toBe(true);
    expect(placed[0]!.id).toBe('sel');
  });

  it('never closer than the gap, never outside the stage edge or in a reserved box; deterministic (500 random layouts)', () => {
    const r = rng(96);
    for (let k = 0; k < 500; k++) {
      const w = 280 + Math.floor(r() * 1000), h = 280 + Math.floor(r() * 400), n = 1 + Math.floor(r() * 16);
      const pins: Pin[] = Array.from({ length: n }, (_, i) => ({ id: `p${i}`, x: 22 + r() * (w - 44), y: 22 + r() * (h - 44), pri: Math.floor(r() * 3) }));
      const reserved = r() < 0.3 ? [{ x0: w - 60, y0: h - 60, x1: w, y1: h }] : [];
      const out = declutter(pins, { w, h, reserved });
      expect(out.placed.length + out.hidden.length).toBe(n);
      expect(minGap(out.placed)).toBeGreaterThanOrEqual(PIN_GAP - 1e-6);
      for (const p of out.placed) {
        expect(p.x).toBeGreaterThanOrEqual(22); expect(p.x).toBeLessThanOrEqual(w - 22);
        expect(p.y).toBeGreaterThanOrEqual(22); expect(p.y).toBeLessThanOrEqual(h - 22);
        for (const b of reserved) expect(p.x > b.x0 - PIN_GAP / 2 && p.x < b.x1 + PIN_GAP / 2 && p.y > b.y0 - PIN_GAP / 2 && p.y < b.y1 + PIN_GAP / 2).toBe(false);
        // a moved pin stays near its anchor (three rings at most)
        expect(d2(p, { x: p.ax, y: p.ay })).toBeLessThanOrEqual(3 * PIN_GAP + 1e-6);
      }
      expect(declutter(pins, { w, h, reserved })).toEqual(out);
    }
  });

  it('fourteen pins on a 328 px phone stage, all on one spot: every one finds a place or hides; none overlap', () => {
    const pins: Pin[] = Array.from({ length: 14 }, (_, i) => ({ id: `p${i}`, x: 160, y: 160, pri: i < 5 ? 1 : 2 }));
    const out = declutter(pins, { w: 328, h: 328 });
    expect(out.placed.length).toBeGreaterThanOrEqual(10);
    expect(minGap(out.placed)).toBeGreaterThanOrEqual(PIN_GAP - 1e-6);
    // the five main pins are placed first, so none of them hides
    for (let i = 0; i < 5; i++) expect(out.hidden).not.toContain(`p${i}`);
  });
});
