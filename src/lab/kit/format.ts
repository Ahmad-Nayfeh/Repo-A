/**
 * Quantity formatting for labs (research/23 §4.2, D-034): Western digits always (explicit -u-nu-latn), Latin SI unit
 * symbols, a narrow no-break space (U+202F) between number and unit, no digit grouping (avoids confusion with the
 * Arabic comma). The digits setting of the app never changes quantities.
 */
const NNBSP = ' ';
const nf = new Map<string, Intl.NumberFormat>();
function f(maxFrac: number, minFrac: number): Intl.NumberFormat {
  const k = `${maxFrac}/${minFrac}`;
  let x = nf.get(k);
  if (!x) { x = new Intl.NumberFormat('en-US-u-nu-latn', { maximumFractionDigits: maxFrac, minimumFractionDigits: minFrac, useGrouping: false }); nf.set(k, x); }
  return x;
}
export function num(n: number, maxFrac = 2, minFrac = 0): string {
  if (!Number.isFinite(n)) return n > 0 ? '∞' : n < 0 ? '−∞' : '—';
  return f(maxFrac, Math.min(minFrac, maxFrac)).format(n).replace('-', '−');
}
export function qty(n: number, unit: string, maxFrac = 2, minFrac = 0): string { return `${num(n, maxFrac, minFrac)}${NNBSP}${unit}`; }
/** Significant-figure formatting for values spanning decades (times, currents on log axes). */
export function sig(n: number, digits = 3): string {
  if (!Number.isFinite(n) || n === 0) return num(n);
  const p = Math.floor(Math.log10(Math.abs(n)));
  return num(n, Math.max(0, digits - 1 - p));
}

/** Parse a number typed by a learner: Arabic-Indic and Persian digits, Arabic decimal/thousands separators, spaces. */
export function parseNum(s: string): number | null {
  const map: Record<string, string> = { '٫': '.', '،': ',', '٬': '', '−': '-' };
  let t = '';
  for (const ch of s.trim()) {
    const c = ch.charCodeAt(0);
    if (c >= 0x660 && c <= 0x669) t += String(c - 0x660);
    else if (c >= 0x6f0 && c <= 0x6f9) t += String(c - 0x6f0);
    else if (ch in map) t += map[ch];
    else if (/\s| /.test(ch)) continue;
    else t += ch;
  }
  // a single comma followed by exactly three digits groups thousands (1,250 = 1250); any other lone comma is decimal (0,3)
  if (/^-?\d+,\d+$/.test(t) && !/^-?\d{1,3},\d{3}$/.test(t)) t = t.replace(',', '.');
  t = t.replace(/,/g, '');
  if (!/^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i.test(t)) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}
