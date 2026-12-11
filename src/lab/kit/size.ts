import { useEffect, useRef, useState } from 'preact/hooks';

/**
 * Width of a plot's box in CSS px (review design-r1 I2): the plot's viewBox is its real size, so tick and label text
 * stays at its CSS size (11–12 px) at every width instead of growing with the figure. Falls back to `fallback` before
 * layout and where ResizeObserver is missing.
 */
export function useBoxWidth<T extends HTMLElement>(fallback: number, min = 260, max = 760) {
  const ref = useRef<T>(null);
  const [w, setW] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver !== 'function') return;
    const set = () => { const x = Math.round(el.clientWidth); if (x > 0) setW(Math.min(max, Math.max(min, x))); };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/** Plot height for a measured width: the old aspect ratio on phones, flatter on wide screens (no 540 px tall plot). */
export const plotH = (w: number, ratio: number, maxH = 340) => Math.round(Math.min(maxH, Math.max(200, w * ratio)));

/** Approximate width of a short label in px at 11 px (used for the marker chips; invisible bidi marks excluded). */
export const labelW = (s: string, px = 11) => Math.ceil(s.replace(/[⁦-⁩]/g, '').length * px * 0.6) + 8;
