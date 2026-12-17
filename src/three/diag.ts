import { store } from '../i18n/i18n';

/**
 * 3D diagnostics and the automatic fallback of the journey scene (D-108, owner report: on one desktop GPU the world
 * drew as an empty haze). Pure (no three.js): the Settings page reads it from the entry chunk.
 *
 * The scene checks itself after its first landing: every shader program must have linked (three's
 * `renderer.debug.onShaderError`, and `diagnostics.runnable` of each program) and the lower half of the picture must not
 * be one flat colour (a grid of pixels read once). On a failure the player rebuilds the scene one step down:
 *   0  everything (sun shadows and the room light where the tier has them, the city's patched materials)
 *   1  no sun shadows, no room light
 *   2  also plain three.js materials instead of the city's patched ones (no window shader, no street-light map)
 *   3  no 3D: the lesson runs as text (the steps, with the checks as buttons)
 * The level is kept per device (`gs.q3dFallback`); Settings shows the last report (`gs.diag3d`) with a copy button and
 * a button that tries the full 3D again.
 */
export const FALLBACK_KEY = 'gs.q3dFallback';
export const DIAG_KEY = 'gs.diag3d';
export const MAX_FALLBACK = 3;

export interface Diag3d {
  /** ISO time of the report */
  at: string;
  /** what the browser says the GPU is (WEBGL_debug_renderer_info), or the masked vendor string */
  renderer: string;
  tier: string;
  /** the fallback level the scene ran at */
  fallback: number;
  /** shader compile or link logs (shortened) */
  errors: string[];
  /** the picture check: ok, flat (one colour), or not run */
  pixels: 'ok' | 'flat' | 'skipped';
  /** draw calls of the busiest frame so far */
  calls?: number;
  /** what failed and what the player did about it */
  note?: string;
}

export function fallbackLevel(): number {
  const n = Math.floor(Number(store.get(FALLBACK_KEY) ?? 0));
  return Number.isFinite(n) ? Math.min(MAX_FALLBACK, Math.max(0, n)) : 0;
}
export function setFallbackLevel(n: number) {
  if (n <= 0) { try { localStorage.removeItem(FALLBACK_KEY); } catch { /* storage unavailable */ } return; }
  store.set(FALLBACK_KEY, String(Math.min(MAX_FALLBACK, n)));
}
export function readDiag(): Diag3d | null {
  try { const v = JSON.parse(store.get(DIAG_KEY) ?? 'null') as Diag3d | null; return v && typeof v === 'object' && typeof v.renderer === 'string' ? v : null; } catch { return null; }
}
export function writeDiag(d: Diag3d) { store.set(DIAG_KEY, JSON.stringify({ ...d, errors: d.errors.slice(0, 4).map((e) => e.slice(0, 600)) })); }

/** The report as plain text, for the copy button. */
export function diagText(d: Diag3d | null, level: number, ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''): string {
  if (!d) return `Tayyar 3D: no report yet. Fallback level ${level}. ${ua}`;
  return [
    `Tayyar 3D report ${d.at}`,
    `renderer: ${d.renderer}`,
    `tier: ${d.tier}; fallback level used: ${d.fallback}; now: ${level}`,
    `picture check: ${d.pixels}; peak draw calls: ${d.calls ?? '?'}`,
    d.note ? `note: ${d.note}` : '',
    ...d.errors.map((e, i) => `shader error ${i + 1}: ${e}`),
    `browser: ${ua}`,
  ].filter(Boolean).join('\n');
}

/**
 * Is the lower half of a picture one flat colour? `px` holds RGBA samples (0-255) read on a grid over the lower half of
 * the canvas. The broken picture the owner saw was the sky's horizon haze over the whole ground: flat, and bluish
 * (blue at least red). A real view of the journey has sand, roads and equipment there: warm and varied.
 */
export function flatPicture(px: ArrayLike<number>): boolean {
  const n = Math.floor(px.length / 4);
  if (n < 8) return false;
  const m = [0, 0, 0];
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) m[c]! += px[i * 4 + c]! / n;
  let v = 0;
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) v += (px[i * 4 + c]! - m[c]!) ** 2 / (3 * n);
  return Math.sqrt(v) < 6 && m[2]! >= m[0]! - 2;
}
