/**
 * Progress transfer by a manual code (no accounts, no server): every localStorage key that starts with "gs." is
 * serialised as JSON, deflated when the platform has CompressionStream('deflate-raw'), base64url-encoded and prefixed.
 *
 *   TY1.z.<base64url(deflate-raw(json))>   compressed
 *   TY1.p.<base64url(json)>                plain (no CompressionStream)
 *
 * json = {"v":1,"keys":{"gs.career":"…", …}}
 */

/** The part of Storage the transfer needs (lets the unit tests pass a plain fake). */
import { mergeKeys } from './merge';

export interface KV {
  readonly length: number;
  key(i: number): string | null;
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

export const CODE_PREFIX = 'TY1.';
const NS = 'gs.';
const MAX_CODE = 2_000_000; // guards against pasting something absurd

export type ParseError = 'empty' | 'prefix' | 'corrupt' | 'unsupported';
export type ParseResult = { ok: true; keys: Record<string, string> } | { ok: false; error: ParseError };

/** All "gs." keys and their values, sorted by key. */
export function collect(s: KV): Record<string, string> {
  const names: string[] = [];
  for (let i = 0; i < s.length; i++) { const k = s.key(i); if (k && k.startsWith(NS)) names.push(k); }
  names.sort();
  const out: Record<string, string> = {};
  for (const k of names) { const v = s.getItem(k); if (v !== null) out[k] = v; }
  return out;
}

// ---------- base64url ----------
export function toB64url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function fromB64url(s: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]*$/.test(s)) throw new Error('bad base64url');
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

// ---------- compression (optional) ----------
const canCompress = () => typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';
async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}

/** Build the transfer code. `compress: false` forces the plain form (also the fallback when compression fails). */
export async function exportCode(s: KV, opts: { compress?: boolean } = {}): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify({ v: 1, keys: collect(s) }));
  if (opts.compress !== false && canCompress()) {
    try { return `${CODE_PREFIX}z.${toB64url(await pipe(json, new CompressionStream('deflate-raw')))}`; } catch { /* fall back to plain */ }
  }
  return `${CODE_PREFIX}p.${toB64url(json)}`;
}

/** Validate and decode a pasted code. Whitespace (line wraps from chat apps) is ignored. */
export async function parseCode(raw: string): Promise<ParseResult> {
  const code = raw.replace(/\s+/g, '');
  if (!code) return { ok: false, error: 'empty' };
  if (code.length > MAX_CODE) return { ok: false, error: 'corrupt' };
  if (!code.startsWith(CODE_PREFIX)) return { ok: false, error: 'prefix' };
  const body = code.slice(CODE_PREFIX.length);
  const mode = body.slice(0, 2);
  if (mode !== 'z.' && mode !== 'p.') return { ok: false, error: 'corrupt' };
  let data: unknown;
  try {
    let bytes = fromB64url(body.slice(2));
    if (mode === 'z.') {
      if (!canCompress()) return { ok: false, error: 'unsupported' };
      bytes = await pipe(bytes, new DecompressionStream('deflate-raw'));
    }
    data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch { return { ok: false, error: 'corrupt' }; }
  if (!data || typeof data !== 'object' || (data as { v?: unknown }).v !== 1) return { ok: false, error: 'corrupt' };
  const keys = (data as { keys?: unknown }).keys;
  if (!keys || typeof keys !== 'object' || Array.isArray(keys)) return { ok: false, error: 'corrupt' };
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(keys as Record<string, unknown>)) {
    if (!k.startsWith(NS) || typeof v !== 'string') return { ok: false, error: 'corrupt' };
    out[k] = v;
  }
  return { ok: true, keys: out };
}

/**
 * Merge the imported keys into this device (D-039): nothing is deleted, and progress that is better on this device
 * (best scores, stars, finished jobs, newer lab progress) is kept. Rules: src/career/merge.ts.
 */
export function applyImport(s: KV, keys: Record<string, string>): void {
  const merged = mergeKeys(collect(s), keys);
  for (const [k, v] of Object.entries(merged)) if (s.getItem(k) !== v) s.setItem(k, v);
}

/** What a set of keys means to the player: XP, codex cards, finished jobs, lesson stars. */
export interface Summary { xp: number; cards: number; jobs: number; stars: number; keys: number }
export function summarize(keys: Record<string, string>): Summary {
  let xp = 0, cards = 0, jobs = 0;
  try {
    const p = JSON.parse(keys['gs.career'] ?? '') as { xp?: unknown; codex?: unknown; done?: unknown };
    if (typeof p.xp === 'number') xp = p.xp;
    if (Array.isArray(p.codex)) cards = p.codex.length;
    if (Array.isArray(p.done)) jobs = p.done.length;
  } catch { /* no career yet */ }
  let stars = 0;
  for (const [k, v] of Object.entries(keys)) if (/^gs\.training\.\d+$/.test(k)) stars += Math.max(0, Math.min(3, Number(v) || 0));
  return { xp, cards, jobs, stars, keys: Object.keys(keys).length };
}
