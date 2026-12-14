/**
 * Colour helpers for the Android status bar and the browser's theme-color (D-098, review mobile-d098-r1 C-1).
 * Computed colours come back as `rgb()`/`rgba()` or, for `color-mix()` surfaces, as `color(srgb r g b)` with 0–1
 * channels; both are read here. Anything else (oklch, named) is painted on a 1 × 1 canvas when one exists.
 */
export function parseColour(c: string): [number, number, number] | null {
  const s = c.trim();
  let m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(s);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  m = /^color\(\s*srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i.exec(s);
  if (m) return [Number(m[1]) * 255, Number(m[2]) * 255, Number(m[3]) * 255].map((v) => Math.round(Math.min(255, Math.max(0, v)))) as [number, number, number];
  if (typeof document === 'undefined') return null;
  try {
    const cv = document.createElement('canvas'); cv.width = cv.height = 1;
    const ctx = cv.getContext('2d'); if (!ctx) return null;
    ctx.fillStyle = '#000'; ctx.fillStyle = s; ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0]!, d[1]!, d[2]!];
  } catch { return null; }
}

/** WCAG relative luminance of sRGB bytes (0 black … 1 white). */
export function luminance([r, g, b]: [number, number, number]): number {
  const f = (x: number) => { const v = x / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/** Dark icons read better than light ones above this luminance (contrast with black = contrast with white). */
export const ICON_CROSSOVER = 0.179;
export const prefersDarkIcons = (rgb: [number, number, number]) => luminance(rgb) > ICON_CROSSOVER;
export const rgbString = ([r, g, b]: [number, number, number]) => `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
