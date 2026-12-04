/** Register the offline service worker on the website only (not in the Android app, not in dev). */
export function registerSW() {
  const w = window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } };
  if (import.meta.env.DEV || !('serviceWorker' in navigator) || w.Capacitor?.isNativePlatform?.()) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost') return;
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => { /* offline support is optional */ }); });
}
