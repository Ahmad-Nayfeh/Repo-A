/**
 * In-app history depth (D-098): each hash navigation stamps its history entry with how many in-app steps lie before it,
 * so the app bar's back arrow and the Android back button know whether a step back stays inside the app (a deep link
 * opened from outside has depth 0: back then goes to the page's parent or home instead of leaving).
 */
type St = { d?: number } | null;
let last = 0;
let replacing = false;
const stamp = (d: number) => { try { history.replaceState({ ...(history.state as object | null ?? {}), d }, '', location.href); } catch { /* no history (tests) */ } };

export function initHistoryDepth(): void {
  const s = history.state as St;
  if (typeof s?.d === 'number') last = s.d; else stamp(0);
  window.addEventListener('hashchange', () => {
    const st = history.state as St;
    if (typeof st?.d === 'number') last = st.d; // back or forward onto a stamped entry
    else { if (!replacing) last += 1; replacing = false; stamp(last); }
  });
}
/** Steps of in-app history before the current entry (0 on a deep link or the first page). */
export function historyDepth(): number { const s = history.state as St; return typeof s?.d === 'number' ? s.d : 0; }

/** Replace the current entry with another page (no new history step). */
export function replaceHash(h: string): void {
  if (h === location.hash || (h === '#/' && location.hash === '')) return; // no hashchange would clear the flag (review M-2)
  replacing = true; location.replace(h);
}

/**
 * One step back (the app bar's arrow and the Android back button): back in the app's own history when there is one,
 * otherwise up to the page's parent (the last breadcrumb step, else the path home) in place of this entry.
 */
export function goBack(): void {
  if (historyDepth() > 0) { history.back(); return; }
  const crumbs = document.querySelectorAll<HTMLAnchorElement>('main .ds-crumbs a');
  replaceHash(crumbs[crumbs.length - 1]?.getAttribute('href') ?? '#/');
}
