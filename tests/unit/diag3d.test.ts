import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { flatPicture, diagText, fallbackLevel, setFallbackLevel, readDiag, writeDiag, MAX_FALLBACK } from '../../src/three/diag';

/** 3D self-check and fallback (D-108): the picture test, the stored level and the report. */
const grid = (f: (i: number) => [number, number, number]) => { const a = new Uint8Array(160); for (let i = 0; i < 40; i++) a.set([...f(i), 255], i * 4); return a; };

describe('3D diagnostics (D-108)', () => {
  const mem = new Map<string, string>();
  beforeEach(() => {
    mem.clear();
    (globalThis as unknown as { localStorage: Storage }).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k), clear: () => mem.clear(), key: () => null, length: 0 } as Storage;
  });
  it('a ground of one flat haze colour is flat; sand, roads and equipment are not; flat warm sand is not', () => {
    expect(flatPicture(grid(() => [219, 230, 238]))).toBe(true);
    expect(flatPicture(grid((i) => [219 + (i % 3), 230, 238 - (i % 2)]))).toBe(true);
    expect(flatPicture(grid((i) => (i % 5 === 0 ? [85, 89, 95] : i % 7 === 0 ? [190, 196, 204] : [236, 220, 185 + (i % 4)])))).toBe(false);
    expect(flatPicture(grid(() => [236, 220, 185]))).toBe(false);
  });
  it('the level is kept per device, clamped, and the report round-trips into a copyable text', () => {
    expect(fallbackLevel()).toBe(0);
    setFallbackLevel(1); expect(fallbackLevel()).toBe(1);
    setFallbackLevel(9); expect(fallbackLevel()).toBe(MAX_FALLBACK);
    setFallbackLevel(0); expect(mem.has('gs.q3dFallback')).toBe(false);
    writeDiag({ at: 't', renderer: 'GPU X', tier: 'high', fallback: 0, errors: ['link failed'], pixels: 'flat', calls: 80 });
    const d = readDiag()!;
    expect(d.renderer).toBe('GPU X');
    const txt = diagText(d, 1, 'UA');
    for (const s of ['GPU X', 'tier: high', 'now: 1', 'picture check: flat', 'shader error 1: link failed', 'UA']) expect(txt).toContain(s);
    expect([...mem.keys()].every((k) => k.startsWith('gs.'))).toBe(true);
  });

  it('no scene asks for PCFSoftShadowMap: three r187 removed it, and switching it mid-run emptied the world on real GPUs', () => {
    const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
    const hits = walk('src').filter((f) => /\.tsx?$/.test(f) && /THREE\.PCFSoftShadowMap/.test(readFileSync(f, 'utf8')));
    expect(hits).toEqual([]);
  });
});
