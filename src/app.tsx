import { useEffect, useState } from 'preact/hooks';
import type { ComponentType } from 'preact';
import { lang, applyDocLang, store, t } from './i18n/i18n';
import { WhyLabRoute } from './why/route';
import { RmuRoute } from './rmu/route';
import { isRmuPath } from './rmu/places';
import { ReviewRoute } from './review/route';
import { NavBar, TabNav, navTab, usePhone } from './ui/NavBar';
import { live } from './ui/live';
import { syncThemeMeta } from './native';

/** «استكشف» (#/explore) is the district map (D-056; home until D-095): it loads its own chunk, so the illustration and its styles stay out of the entry. */
function MapRoute() {
  const [C, setC] = useState<ComponentType | null>(null);
  useEffect(() => { let alive = true; void import('./map/MapPage').then((m) => { if (alive) setC(() => m.MapPage); }); return () => { alive = false; }; }, []);
  return C ? <C /> : <p class="muted">{t('loading')}</p>;
}

/** A page in its own chunk (review design-r1: grading, the codex and the settings text pages left the entry so the entry
 * keeps its 130 KB budget with the display face and the bidi pass). The import is cached by the module loader. */
function Lazy<P extends object>({ load, props }: { load: () => Promise<ComponentType<P>>; props: P }) {
  const [C, setC] = useState<ComponentType<P> | null>(null);
  useEffect(() => { let alive = true; void load().then((c) => { if (alive) setC(() => c); }); return () => { alive = false; }; }, []);
  return C ? <C {...props} /> : <p class="muted">{t('loading')}</p>;
}
const grading = () => import('./ui/Grading').then((m) => m.Grading);
const codex = () => import('./career/Codex').then((m) => m.CodexPage);
const notes = () => import('./ui/TextPages').then((m) => m.ModelNotes);
const glossary = () => import('./ui/TextPages').then((m) => m.Glossary);
const about = () => import('./ui/TextPages').then((m) => m.About);
// D-084: the game, the control room, design review, inspection and settings are route chunks too; the entry keeps the
// shell, the router and the strings (Lighthouse: 58 KB of the entry was unused outside the game)
const gameRoute = () => import('./ui/GameRoute').then((m) => m.GameRoute);
const control = () => import('./ui/Pages').then((m) => m.ControlRoom);
const review = () => import('./career/Review').then((m) => m.Review);
const inspect = () => import('./career/Inspect').then((m) => m.Inspect);
const pathHome = () => import('./path/PathHome').then((m) => m.PathHome);
const settings = () => import('./ui/Settings').then((m) => m.Settings);
// D-106: the 3D lesson player (Unit 0 «رحلة الكهرباء»); its scene is a second lazy chunk, three.js never in the entry
const journeyPage = () => import('./journey/JourneyPage').then((m) => m.JourneyPage);

/** #/lab, the catalogue, loads its own chunk too (D-078: keeps the entry inside its budget). */
function CatalogueRoute() {
  const [C, setC] = useState<ComponentType | null>(null);
  useEffect(() => { let alive = true; void import('./lab/CataloguePage').then((m) => { if (alive) setC(() => m.Catalogue); }); return () => { alive = false; }; }, []);
  return C ? <C /> : <p class="muted">{t('loading')}</p>;
}

/** Which section's identity a route wears (src/sections.css, D-095). */
export function sectionOf(path: string): string {
  if (path === '/' || path === '/explore' || path.startsWith('/journey/')) return 'home';
  if (path === '/recall') return 'recall';
  if (path === '/lab' || path.startsWith('/lab/')) return 'lab';
  if (path === '/gallery' || path.startsWith('/gallery/')) return 'gallery';
  if (path === '/field' || path.startsWith('/field/')) return 'field';
  if (['/codex', '/workshop', '/glossary', '/notes'].includes(path)) return 'codex';
  if (['/settings', '/about'].includes(path)) return 'settings';
  return 'control'; // control room, game, grading, design review, inspection
}

/** Theme (D-095): `auto` (the default) follows the device; `light` or `dark` when chosen in Settings. */
const darkQ = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
export const resolveTheme = (t: string) => (t === 'light' || t === 'dark' ? t : darkQ?.matches ? 'dark' : 'light');

/**
 * One-time theme migration (review redesign-r1 I-1): before D-095 the app saved `gs.theme='dark'` on every visit,
 * chosen or not. A saved 'dark' without the new `gs.themeSet` flag is that old default, so it becomes "follow the
 * device"; any choice made in Settings from now on sets the flag and is kept. (A dark theme chosen before D-095 cannot
 * be told apart and is reset once.)
 */
export function migrateTheme() {
  if (store.get('gs.theme') === 'dark' && store.get('gs.themeSet') !== '1') { try { localStorage.removeItem('gs.theme'); } catch { /* storage unavailable */ } }
}
migrateTheme();

function parseHash(): { path: string; q: URLSearchParams } {
  const h = location.hash.replace(/^#/, '') || '/';
  const [p, qs] = h.split('?');
  let path = p || '/';
  // the map lives at #/explore now (D-095): the old #/map address redirects there (history entry replaced, no extra hop)
  if (path === '/map') { path = '/explore'; history.replaceState(history.state, '', `#/explore${qs ? `?${qs}` : ''}`); }
  return { path, q: new URLSearchParams(qs ?? '') };
}

export function App() {
  const [route, setRoute] = useState(parseHash());
  const [theme, setThemeS] = useState(store.get('gs.theme') ?? 'auto');
  void lang.value;

  useEffect(() => {
    const on = () => setRoute(parseHash());
    window.addEventListener('hashchange', on);
    on(); // catch a hash change that happened before the listener was attached
    return () => window.removeEventListener('hashchange', on);
  }, []);
  useEffect(() => { applyDocLang(); }, [lang.value]);
  useEffect(() => {
    const apply = () => { document.documentElement.dataset.theme = resolveTheme(theme); };
    apply();
    if (theme === 'auto') { try { localStorage.removeItem('gs.theme'); } catch { /* storage unavailable */ } } else store.set('gs.theme', theme);
    if (theme !== 'auto' || !darkQ) return undefined;
    darkQ.addEventListener('change', apply);
    return () => darkQ.removeEventListener('change', apply);
  }, [theme]);
  // the browser bar (and the Android status bar, src/native.ts) takes the section's bar colour after each paint (D-098)
  useEffect(() => { requestAnimationFrame(syncThemeMeta); }, [route.path, theme]);
  // set during render as well, so the first paint already has the right theme and section colours (no flash)
  document.documentElement.dataset.theme = resolveTheme(theme);
  document.documentElement.dataset.section = sectionOf(route.path);

  // test & bot seam (docs/org/game-design.md: agents need a harness to play); scores are local, so nothing to protect.
  // The bot runs load the engine on first use (D-084), so they return promises.
  (window as unknown as { __gs: unknown }).__gs = {
    session: () => live.session,
    botHash: (seed: number, d: string) => import('./ui/seam').then((m) => m.botHash(seed, d as never)),
    botActions: (seed: number, d: string) => import('./ui/seam').then((m) => m.botActions(seed, d as never)),
  };
  const go = (h: string) => { location.hash = h; };
  const inGame = ['/daily', '/training', '/play', '/tutorial', '/shift'].includes(route.path);
  const nav = navTab(route.path) !== undefined;
  const phone = usePhone();
  return (
    <main class={`app ${nav ? 'has-nav' : ''} ${inGame ? 'in-game' : ''}`}>
      {nav && <button type="button" class="skip-link" onClick={() => { const h = document.querySelector<HTMLElement>('main h1'); if (h) { if (!h.hasAttribute('tabindex')) h.tabIndex = -1; h.focus(); } }}>{t('skipToContent')}</button>}
      {nav && <NavBar path={route.path} />}
      {inGame && <Lazy load={gameRoute} props={{ path: route.path, q: route.q, go }} />}
      {route.path === '/' && <Lazy key="path" load={pathHome} props={{}} />}
      {route.path.startsWith('/journey/') && <Lazy key={`journey-${route.path}-${route.q.get('s') ?? ''}`} load={journeyPage} props={{ id: route.path.slice(9), s: route.q.get('s'), go }} />}
      {route.path === '/explore' && <MapRoute />}
      {route.path === '/control' && <Lazy key="control" load={control} props={{ go }} />}
      {route.path === '/grading' && <Lazy key={route.q.get('s') ?? '1'} load={grading} props={{ seed: Number(route.q.get('s') ?? 1) >>> 0, initial: route.q.get('r'), onExit: () => go('#/control') }} />}
      {(route.path === '/workshop' || route.path === '/codex') && <Lazy key="codex" load={codex} props={{ go }} />}
      {route.path === '/review' && <Lazy key={`review-${route.q.get('c') ?? 'c1'}`} load={review} props={{ id: route.q.get('c') ?? 'c1', go }} />}
      {route.path === '/inspect' && <Lazy key={`inspect-${route.q.get('s') ?? ''}`} load={inspect} props={{ site: route.q.get('s') ?? 'R1-1', go }} />}
      {route.path === '/notes' && <Lazy key="notes" load={notes} props={{ go }} />}
      {route.path === '/glossary' && <Lazy key="glossary" load={glossary} props={{ go }} />}
      {route.path === '/about' && <Lazy key="about" load={about} props={{ go }} />}
      {route.path === '/lab' && <CatalogueRoute />}
      {isRmuPath(route.path) && <RmuRoute path={route.path} go={go} />}
      {route.path === '/recall' && <ReviewRoute key={route.q.get('skip') ?? ''} q={route.q} go={go} />}
      {route.path.startsWith('/lab/') && <WhyLabRoute id={route.path.slice(5).split('/')[0]!} q={route.q} go={go} />}
      {route.path === '/settings' && <Lazy key="settings" load={settings} props={{ theme, setTheme: (v: string) => { store.set('gs.themeSet', '1'); setThemeS(v); } }} />}
      {nav && phone && <TabNav path={route.path} />}
    </main>
  );
}
