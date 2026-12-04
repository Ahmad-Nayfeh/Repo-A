import { describe, it, expect } from 'vitest';
import { collect, exportCode, parseCode, applyImport, summarize, toB64url, fromB64url, CODE_PREFIX, type KV } from '../../src/career/transfer';

class Mem implements KV {
  m = new Map<string, string>();
  constructor(init: Record<string, string> = {}) { for (const [k, v] of Object.entries(init)) this.m.set(k, v); }
  get length() { return this.m.size; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  getItem(k: string) { return this.m.get(k) ?? null; }
  setItem(k: string, v: string) { this.m.set(k, v); }
  removeItem(k: string) { this.m.delete(k); }
}

const career = JSON.stringify({ xp: 45, codex: ['loop', 'rmu-role', 'package'], done: ['lesson1', 'sld:c1'], incidents: [] });
const sample = () => new Mem({ 'gs.career': career, 'gs.lang': 'ar', 'gs.training.0': '3', 'gs.training.1': '2', 'gs.theme': 'dark', 'other.app': 'keep-me', 'gs.note': 'تيّار ⚡' });

describe('progress transfer code', () => {
  it('collects only gs.* keys', () => {
    const keys = collect(sample());
    expect(Object.keys(keys)).toEqual(['gs.career', 'gs.lang', 'gs.note', 'gs.theme', 'gs.training.0', 'gs.training.1']);
    expect(keys['other.app']).toBeUndefined();
  });

  it('base64url round-trips arbitrary bytes without padding or +/', () => {
    const bytes = new Uint8Array(300).map((_, i) => (i * 37) & 255);
    const s = toB64url(bytes);
    expect(s).toMatch(/^[A-Za-z0-9_-]+$/);
    expect([...fromB64url(s)]).toEqual([...bytes]);
  });

  for (const compress of [true, false]) {
    it(`round-trips through export → parse → apply (${compress ? 'compressed' : 'plain'})`, async () => {
      const src = sample();
      const code = await exportCode(src, { compress });
      expect(code.startsWith(`${CODE_PREFIX}${compress ? 'z.' : 'p.'}`)).toBe(true);
      expect(code).toMatch(/^TY1\.[zp]\.[A-Za-z0-9_-]+$/);
      const r = await parseCode(code);
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(r.keys).toEqual(collect(src));
      const dst = new Mem({ 'gs.stale': 'x', 'gs.lang': 'en', 'other.app': 'untouched' });
      applyImport(dst, r.keys);
      // D-039: an import merges; keys only on this device are kept, imported keys arrive
      expect(collect(dst)).toEqual({ ...collect(src), 'gs.stale': 'x' });
      expect(dst.getItem('other.app')).toBe('untouched');
    });
  }

  it('compression makes a typical profile shorter', async () => {
    const src = sample();
    const big = { xp: 300, codex: Array.from({ length: 20 }, (_, i) => `card-${i}`), done: Array.from({ length: 30 }, (_, i) => `sld:c${i}`), incidents: [] };
    src.setItem('gs.career', JSON.stringify(big));
    const z = await exportCode(src), p = await exportCode(src, { compress: false });
    expect(z.length).toBeLessThan(p.length);
  });

  it('ignores whitespace and line wraps in a pasted code', async () => {
    const code = await exportCode(sample());
    const wrapped = ` ${code.slice(0, 10)}\n${code.slice(10, 30)} \r\n${code.slice(30)} `;
    const r = await parseCode(wrapped);
    expect(r.ok).toBe(true);
  });

  it('rejects empty, foreign and damaged codes', async () => {
    expect(await parseCode('   ')).toEqual({ ok: false, error: 'empty' });
    expect(await parseCode('hello world')).toEqual({ ok: false, error: 'prefix' });
    expect(await parseCode('TY1.q.abc')).toEqual({ ok: false, error: 'corrupt' });
    expect(await parseCode('TY1.p.!!!')).toEqual({ ok: false, error: 'corrupt' });
    const code = await exportCode(sample());
    expect((await parseCode(code.slice(0, code.length - 12))).ok).toBe(false);
    const enc = (o: unknown) => `TY1.p.${toB64url(new TextEncoder().encode(JSON.stringify(o)))}`;
    expect(await parseCode(enc({ v: 2, keys: {} }))).toEqual({ ok: false, error: 'corrupt' });
    expect(await parseCode(enc({ v: 1, keys: { 'evil.key': 'x' } }))).toEqual({ ok: false, error: 'corrupt' });
    expect(await parseCode(enc({ v: 1, keys: { 'gs.career': 5 } }))).toEqual({ ok: false, error: 'corrupt' });
    expect(await parseCode(enc({ v: 1, keys: [] }))).toEqual({ ok: false, error: 'corrupt' });
  });

  it('summarizes XP, cards, jobs and lesson stars', () => {
    expect(summarize(collect(sample()))).toEqual({ xp: 45, cards: 3, jobs: 2, stars: 5, keys: 6 });
    expect(summarize({})).toEqual({ xp: 0, cards: 0, jobs: 0, stars: 0, keys: 0 });
  });
});
