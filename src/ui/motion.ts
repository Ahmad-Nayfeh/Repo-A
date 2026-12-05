/**
 * Motion setting (D-074): «حسب الجهاز» (device: follow prefers-reduced-motion), «مخفَّفة» (reduce) or «كاملة» (full).
 * Stored in localStorage `gs.motion` (absent = device). The one source of truth for reduced motion:
 * - JS asks `reducedMotion()` and subscribes with `onMotionChange()` (the 3D stage does);
 * - CSS keys on `html[data-motion='reduce']`, which `initMotion()` keeps equal to the resolved value
 *   (no CSS rule uses the prefers-reduced-motion media query directly).
 * Changes apply live: a new setting or an OS change re-resolves and notifies.
 */
export type MotionPref = 'device' | 'reduce' | 'full';

const KEY = 'gs.motion';
const listeners = new Set<() => void>();
let mq: MediaQueryList | null = null;
let pref: MotionPref = readPref();

/** Pure resolution: does the app reduce motion for this setting and OS preference? */
export function resolveMotion(p: MotionPref, osReduce: boolean): boolean {
  return p === 'reduce' || (p === 'device' && osReduce);
}

function readPref(): MotionPref {
  try { const v = localStorage.getItem(KEY); return v === 'reduce' || v === 'full' ? v : 'device'; } catch { return 'device'; }
}
function query(): MediaQueryList | null {
  if (!mq) { try { mq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null; } catch { mq = null; } }
  return mq;
}

export function motionPref(): MotionPref { return pref; }
/** The resolved answer, live. */
export function reducedMotion(): boolean { return resolveMotion(pref, !!query()?.matches); }

function apply() {
  if (typeof document !== 'undefined') document.documentElement.dataset.motion = reducedMotion() ? 'reduce' : 'full';
  for (const f of listeners) f();
}

export function setMotionPref(p: MotionPref) {
  pref = p;
  try { if (p === 'device') localStorage.removeItem(KEY); else localStorage.setItem(KEY, p); } catch { /* storage unavailable: session only */ }
  apply();
}

/** Subscribe to changes of the resolved value (setting or OS); returns the unsubscribe. */
export function onMotionChange(f: () => void): () => void { listeners.add(f); return () => { listeners.delete(f); }; }

let started = false;
/** Once at boot, before the first render: sets the root attribute and follows OS changes. */
export function initMotion() {
  if (started) return;
  started = true;
  query()?.addEventListener?.('change', apply);
  apply();
}
