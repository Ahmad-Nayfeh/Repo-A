import { SOFTWARE_GL, glRenderer } from './gpu';

/**
 * 3D quality tiers chosen by GPU capability, not by screen width (research/X2 §3.2, D-051).
 * Order: the player's override (`gs.q3d`) → renderer string and max texture size → a short frame-time probe at start
 * (one-way downgrade only; never oscillates). Pure functions except `gpuFacts`, so the table is unit-tested.
 *
 * | tier   | DPR cap (phone / desktop) | shadows        | post                  | ambient motion |
 * | low    | 1 / 1                     | none           | bloom                 | none (battery) |
 * | medium | 1.5 / 1.5                 | 1024², on change | bloom               | yes, settles   |
 * | high   | 1.5 / 2                   | 2048², on change | bloom + GTAO        | yes, settles   |
 */
export type Tier = 'low' | 'medium' | 'high';
export interface GpuFacts { renderer: string; maxTexture: number; mobile: boolean }

export const TIERS: readonly Tier[] = ['low', 'medium', 'high'];
/** A probe frame (render + GPU sync) slower than this drops the tier one step. */
export const PROBE_MS = 45;

const WEAK = /adreno[^\d]*[1-5]\d\d\b|mali-[34]\d\d|mali-t\d|powervr|ge8\d\d|videocore|tegra|mali-g(31|51)\b/;
const STRONG = /adreno[^\d]*[7-9]\d\d\b|mali-g(7\d|9\d|[6-9]\d\d)|immortalis|apple|nvidia|geforce|quadro|rtx|radeon|iris|intel.*arc/;

export function parseTier(v: string | null | undefined): Tier | null {
  return v === 'low' || v === 'medium' || v === 'high' ? v : null;
}

/** Tier from what the GPU reports (no override, no probe). */
export function tierFromGpu(f: GpuFacts): Tier {
  const r = f.renderer.toLowerCase();
  if (SOFTWARE_GL.test(r) || WEAK.test(r) || f.maxTexture < 4096) return 'low';
  if (STRONG.test(r)) return f.mobile && f.maxTexture < 8192 ? 'medium' : 'high';
  return f.mobile ? 'medium' : 'high'; // unknown desktop GPUs keep the old desktop default
}

export function pickTier(override: string | null | undefined, f: GpuFacts): Tier {
  return parseTier(override) ?? tierFromGpu(f);
}

/** Device-pixel-ratio cap: ≤ 1.5 on phones whatever the tier; 2 only for the high tier on desktops. */
export function dprCap(tier: Tier, mobile: boolean): number {
  return tier === 'low' ? 1 : tier === 'high' && !mobile ? 2 : 1.5;
}

/** One step down after a slow probe (the probe never raises a tier). */
export function downgrade(tier: Tier): Tier { return tier === 'high' ? 'medium' : 'low'; }

/** The median of a few probe frames decides (robust against one shader-compile hiccup). */
export function probeVerdict(tier: Tier, frameMs: number[]): Tier {
  if (!frameMs.length) return tier;
  const s = [...frameMs].sort((a, b) => a - b), m = s[s.length >> 1]!;
  return m > PROBE_MS ? downgrade(tier) : tier;
}

export function isMobile(): boolean {
  try {
    return /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent) || (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches);
  } catch { return false; }
}

export function gpuFacts(gl: WebGLRenderingContext | WebGL2RenderingContext): GpuFacts {
  let renderer = '', maxTexture = 4096;
  try { renderer = glRenderer(gl); maxTexture = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 4096; } catch { /* lost context: defaults */ }
  return { renderer, maxTexture, mobile: isMobile() };
}

/** prefers-reduced-motion, live (the app has no separate in-app motion setting yet). */
export function reducedMotionQuery(): MediaQueryList | null {
  try { return typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null; } catch { return null; }
}
