/**
 * Android app layer (D-031). Runs only inside the Capacitor app; on the website every function is a no-op.
 * - hardware back button: goes back in the hash history, and on the home screen leaves the app
 * - status bar matches the dark theme; splash hides once the first screen is drawn
 * - update notice: compares this build's version with latest.json on the site (the site's APK convention) and links to the new APK
 */
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { lang } from './i18n/i18n';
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

export function initNative(): void {
  if (!isNativeApp()) return;
  document.documentElement.classList.add('native-app');
  void StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
  void StatusBar.setBackgroundColor({ color: '#080c13' }).catch(() => {});
  requestAnimationFrame(() => { void SplashScreen.hide().catch(() => {}); });
  void App.addListener('backButton', () => {
    if (document.querySelector('dialog[open]')) { (document.querySelector('dialog[open]') as HTMLDialogElement).close(); return; }
    if (isHome()) void App.exitApp();
    else history.back();
  });
  void checkUpdate();
  void App.addListener('resume', () => { void checkUpdate(); });
}
