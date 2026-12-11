import { signal, computed } from '@preact/signals';
import type { en } from './en';

export type Lang = 'en' | 'ar';
export type Digits = 'latn' | 'arab';

const store = {
  get(k: string): string | null { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* storage unavailable: fine */ } },
};
export { store };

const initialLang = (): Lang => {
  const s = store.get('gs.lang');
  if (s === 'ar' || s === 'en') return s;
  try { return navigator.language?.startsWith('ar') ? 'ar' : 'en'; } catch { return 'en'; }
};

export const lang = signal<Lang>(initialLang());
export const digits = signal<Digits>((store.get('gs.digits') as Digits) || 'latn'); // Western digits by default (SYNTHESIS §6)
export const dir = computed(() => (lang.value === 'ar' ? 'rtl' : 'ltr'));

/** Switch language: the strings of the other language load first (own chunk, precached offline), then the page switches. */
export function setLang(l: Lang): Promise<void> {
  store.set('gs.lang', l);
  return loadLang(l).then(() => { lang.value = l; applyDocLang(); });
}
export function setDigits(d: Digits) { digits.value = d; store.set('gs.digits', d); }
export function applyDocLang() {
  document.documentElement.lang = lang.value;
  document.documentElement.dir = dir.value;
}

type Dict = typeof en;
/**
 * Strings per language, each in its own chunk (D-084): the entry carries neither; main.tsx loads the page language's
 * before the first render (index.html preloads it beside the entry), and setLang() loads the other on a switch. The
 * service worker precaches both, so a switch works offline; the stored key (gs.lang) is unchanged.
 */
const dicts: Partial<Record<Lang, Record<string, string>>> = {};
export function loadLang(l: Lang): Promise<void> {
  if (dicts[l]) return Promise.resolve();
  return (l === 'ar' ? import('./ar').then((m) => m.ar) : import('./en').then((m) => m.en)).then((d) => { dicts[l] = d; });
}

/** Translate a key with {param} substitution. Numbers in params are formatted per the digits setting. */
export function t(key: keyof Dict | string, params: Record<string, string | number> = {}): string {
  let s = dicts[lang.value]?.[key as string] ?? dicts.en?.[key as string] ?? String(key);
  if (lang.value === 'ar' && digits.value === 'arab') s = s.replace(/[0-9]/g, (c) => '٠١٢٣٤٥٦٧٨٩'[Number(c)]!); // template digits only; IDs in params stay Latin
  for (const [k, v] of Object.entries(params)) s = s.split(`{${k}}`).join(typeof v === 'number' ? fmt(v) : v);
  return s;
}

const NOUN = {
  skill: ['مهارة', 'مهارات', 'skill', 'skills'], card: ['بطاقة', 'بطاقات', 'card', 'cards'], cert: ['شهادة', 'شهادات', 'certification', 'certifications'], question: ['سؤال', 'أسئلة', 'question', 'questions'],
} as const;
let arRule: Intl.PluralRules | null = null;
/** The noun after a count (review design-r1 M11): in Arabic 3–10 take the plural and every other count the singular
 *  («43 مهارة», «5 مهارات»); in English one/other. */
export function noun(n: number, k: keyof typeof NOUN): string {
  const f = NOUN[k];
  if (lang.value !== 'ar') return n === 1 ? f[2] : f[3];
  try { arRule ??= new Intl.PluralRules('ar'); } catch { /* old engine: singular */ }
  return arRule?.select(n) === 'few' ? f[1] : f[0];
}

export function fmt(n: number, maxFrac = 0): string {
  const loc = lang.value === 'ar' ? `ar-SA-u-nu-${digits.value}` : 'en-US';
  return new Intl.NumberFormat(loc, { maximumFractionDigits: maxFrac }).format(n);
}

/** Game clock: hours since midnight → "02:35" (with selected digits). */
export function clock(hours: number): string {
  const h = Math.floor(hours) % 24, m = Math.floor((hours - Math.floor(hours)) * 60);
  const pad = (x: number) => (x < 10 ? `0${x}` : `${x}`);
  const s = `${pad(h)}:${pad(m)}`;
  if (lang.value === 'ar' && digits.value === 'arab') return s.replace(/[0-9]/g, (c) => '٠١٢٣٤٥٦٧٨٩'[Number(c)]!);
  return s;
}
