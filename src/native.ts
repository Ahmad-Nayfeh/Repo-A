/**
 * Android app layer (D-031). Runs only inside the Capacitor app; on the website every function is a no-op.
 * - hardware back button (D-098): closes an open sheet or dialog first, then goes back in the app's hash history (or up
 *   to the page's parent on a deep link), goes home from another tab root, and leaves the app only from home
 * - edge to edge (D-098): the web view draws under the status and gesture bars (MainActivity passes their insets in as
 *   --nat-* CSS variables); the status bar icons are light or dark to suit the app bar's colour, which follows the
 *   section theme and the scroll state; the splash hides once the first screen is drawn
 * - update notice: compares this build's version with latest.json on the site (the site's APK convention) and links to the new APK
 */
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { lang } from './i18n/i18n';
import { goBack } from './ui/history';
import './native.css';

declare const __APP_VERSION__: string;
export const APP_VERSION: string = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '0.0.0';
export const isNativeApp = (): boolean => Capacitor.isNativePlatform();

/** The game's information page on the site (the app opens it in the browser for the explainer video). */
export const SITE_PAGE = 'https://ahmadnayfeh.com/apps/grid-shift/';
const LATEST = `${SITE_PAGE}latest.json`;

/** -1, 0 or 1 like a comparator, for "1.2.10" style versions. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map((x) => parseInt(x, 10) || 0);
  const pb = b.split('.').map((x) => parseInt(x, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}

function isHome(): boolean {
  const h = location.hash.replace(/^#/, '');
  return h === '' || h === '/';
}

function updateBanner(version: string, apkUrl: string): void {
  if (document.getElementById('app-update')) return;
  const ar = lang.value === 'ar';
  const el = document.createElement('div');
  el.id = 'app-update';
  el.className = 'app-update';
  el.setAttribute('role', 'status');
  const msg = document.createElement('span');
  msg.textContent = ar ? `نسخة جديدة متاحة (${version})` : `A new version is available (${version})`;
  const get = document.createElement('a');
  get.href = apkUrl;
  get.textContent = ar ? 'تحميل' : 'Download';
  get.className = 'primary';
  // Capacitor hands links to other hosts to the system browser, which downloads the APK
  get.rel = 'noopener';
  const close = document.createElement('button');
  close.textContent = '×';
  close.setAttribute('aria-label', ar ? 'إغلاق' : 'Close');
  close.addEventListener('click', () => el.remove());
  el.append(msg, get, close);
  document.body.append(el);
}

async function checkUpdate(): Promise<void> {
  try {
    const r = await fetch(LATEST, { cache: 'no-store' });
    if (!r.ok) return;
    const j = (await r.json()) as { versionName?: string; url?: string };
    if (j.versionName && j.url && compareVersions(j.versionName, APP_VERSION) > 0) updateBanner(j.versionName, j.url);
  } catch { /* offline: the app works without the network */ }
}

/** The colour under the status bar: the phone app bar's, else the page's. */
function barColour(): string {
  const bar = document.querySelector('.tabbar');
  const c = bar ? getComputedStyle(bar).backgroundColor : '';
  return c && !/rgba\(\d+, \d+, \d+, 0\)|transparent/.test(c) ? c : getComputedStyle(document.body).backgroundColor;
}
/** Relative luminance of an rgb()/rgba() colour (0 black … 1 white). */
export function luminance(c: string): number {
  const m = c.match(/[\d.]+/g); if (!m || m.length < 3) return 0;
  const [r, g, b] = m.slice(0, 3).map((x) => { const v = Number(x) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
/** The browser's theme-color (web and app): the bar colour of the current section and theme. */
export function syncThemeMeta(): void {
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute('content', barColour());
}
let lastStyle = '';
function syncStatusBar(): void {
  syncThemeMeta();
  const dark = luminance(barColour()) < 0.4;
  const style = dark ? Style.Dark : Style.Light; // Dark = light icons for a dark bar
  if (style === lastStyle) return;
  lastStyle = style;
  void StatusBar.setStyle({ style }).catch(() => {});
}

/** The Android back button: an open sheet or dialog closes first (its own cancel handling runs), then one step back. */
function onBack(): void {
  const dlg = document.querySelector<HTMLDialogElement>('dialog[open]');
  if (dlg) {
    if (dlg.dispatchEvent(new Event('cancel', { cancelable: true })) && dlg.open) dlg.close();
    return;
  }
  if (isHome()) { void App.exitApp(); return; }
  goBack();
}

export function initNative(): void {
  if (!isNativeApp()) return;
  document.documentElement.classList.add('native-app');
  void StatusBar.setOverlaysWebView({ overlay: true }).catch(() => {});
  requestAnimationFrame(() => { syncStatusBar(); void SplashScreen.hide().catch(() => {}); });
  // the bar's colour changes with the route (section), the theme and the scroll state (raised app bar)
  new MutationObserver(() => requestAnimationFrame(syncStatusBar)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-section', 'data-theme'], subtree: false });
  window.addEventListener('scroll', () => requestAnimationFrame(syncStatusBar), { passive: true });
  void App.addListener('backButton', onBack);
  void checkUpdate();
  void App.addListener('resume', () => { void checkUpdate(); });
}
