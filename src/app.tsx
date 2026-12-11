import { useEffect, useState } from 'preact/hooks';
import type { ComponentType } from 'preact';
import { lang, applyDocLang, store, t } from './i18n/i18n';
import { ControlRoom } from './ui/Pages';
import { Game } from './ui/Game';
import { Review } from './career/Review';
import { Inspect } from './career/Inspect';
import { Settings } from './ui/Settings';
import { WhyLabRoute } from './why/route';
import { parkedFor } from './why/park';
import { RmuRoute } from './rmu/route';
import { isRmuPath } from './rmu/places';
import { ReviewRoute } from './review/route';
import { NavBar, navTab } from './ui/NavBar';
import { GameSession, dailySeed, dailyDifficulty, todayUTC, decodeActions, TRAINING, ENGINE_VERSION, dailyResult } from './ui/session';
import type { Difficulty } from './engine/scenario/district';
import { generateScenario } from './engine/scenario/district';
import { runBot } from './engine/bot';
import { TUTORIAL } from './ui/tutorial';
import type { Action } from './engine/sim';

/** The home (#/) is the district map (redesign prototype; D-056): it loads its own chunk, so the illustration and its styles stay out of the entry. */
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

/** #/lab, the catalogue, loads its own chunk too (D-078: keeps the entry inside its budget). */
function CatalogueRoute() {
  const [C, setC] = useState<ComponentType | null>(null);
  useEffect(() => { let alive = true; void import('./lab/CataloguePage').then((m) => { if (alive) setC(() => m.Catalogue); }); return () => { alive = false; }; }, []);
  return C ? <C /> : <p class="muted">{t('loading')}</p>;
}

function parseHash(): { path: string; q: URLSearchParams } {
  const h = location.hash.replace(/^#/, '') || '/';
  const [p, qs] = h.split('?');
  let path = p || '/';
  // the map is home now: the old #/map address redirects to #/ (history entry replaced, no extra hop)
  if (path === '/map') { path = '/'; history.replaceState(history.state, '', `#/${qs ? `?${qs}` : ''}`); }
  return { path, q: new URLSearchParams(qs ?? '') };
}

export function App() {
  const [route, setRoute] = useState(parseHash());
  const [theme, setThemeS] = useState(store.get('gs.theme') ?? 'dark');
  const [session, setSession] = useState<GameSession | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [lost, setLost] = useState(false);
  void lang.value;

  useEffect(() => {
    const on = () => setRoute(parseHash());
    window.addEventListener('hashchange', on);
    on(); // catch a hash change that happened before the listener was attached
    return () => window.removeEventListener('hashchange', on);
  }, []);
  useEffect(() => { applyDocLang(); }, [lang.value]);
  useEffect(() => { document.documentElement.dataset.theme = theme; store.set('gs.theme', theme); }, [theme]);

  // build a session for play routes
  useEffect(() => {
    const { path, q } = route;
    setNotice(null);
    setLost(false);
    if (path === '/tutorial') {
      setSession(new GameSession({ mode: 'tutorial', seed: TUTORIAL.seed, difficulty: TUTORIAL.difficulty }));
    } else if (path === '/daily') {
      const date = todayUTC();
      setSession(new GameSession({ mode: 'daily', seed: dailySeed(date), difficulty: dailyDifficulty(date), date }));
    } else if (path === '/training') {
      const i = Math.min(2, Math.max(0, Number(q.get('t') ?? 0)));
      const tr = TRAINING[i]!;
      setSession(new GameSession({ mode: 'training', seed: tr.seed, difficulty: tr.difficulty, training: i }));
    } else if (path === '/play') {
      const seed = Number(q.get('s') ?? 1) >>> 0;
      const d = (['easy', 'normal', 'hard'].includes(q.get('d') ?? '') ? q.get('d') : 'normal') as Difficulty;
      const v = Number(q.get('v') ?? ENGINE_VERSION);
      if (v !== ENGINE_VERSION) setNotice(t('replayOldVersion', { v, cur: ENGINE_VERSION }));
      if (seed === dailySeed() && !dailyResult()) { setNotice(t('dailyLocked')); setSession(null); return; }
      const tr = q.get('t');
      let replay;
      try { replay = q.get('a') ? decodeActions(q.get('a')!) : undefined; } catch { replay = undefined; }
      setSession(new GameSession({ mode: tr !== null ? 'training' : 'free', seed, difficulty: d, training: tr !== null ? Number(tr) : undefined, replay }));
    } else if (path === '/shift') {
      // back from a «لماذا؟» lab (D-081): the same session if the page still holds it, else rebuilt by replay (lazy)
      const p = q.get('p') ?? '';
      const live = parkedFor(p);
      if (live) setSession(live);
      else {
        setSession(null);
        void import('./why/resume').then((m) => { if (parseHash().q.get('p') !== p) return; const n = m.resumeShift(p); setSession(n); setLost(!n); });
      }
    } else setSession(null);
  }, [route]);

  // test & bot seam (docs/org/game-design.md: agents need a harness to play); scores are local, so nothing to protect
  (window as unknown as { __gs: unknown }).__gs = {
    session: () => session,
    botHash: (seed: number, d: Difficulty) => runBot(generateScenario(seed, d)).sim.hash(),
    botActions: (seed: number, d: Difficulty) => runBot(generateScenario(seed, d)).actions,
  };
  const go = (h: string) => { location.hash = h; };
  const inGame = ['/daily', '/training', '/play', '/tutorial', '/shift'].includes(route.path);
  const nav = navTab(route.path) !== undefined;
  return (
    <main class={`app ${nav ? 'has-nav' : ''} ${inGame ? 'in-game' : ''}`}>
      {nav && <NavBar path={route.path} />}
      {notice && <div class="toast" role="status" onClick={() => setNotice(null)}>{notice}</div>}
      {inGame && session && <Game key={`s${session.uid}`} s={session} onExit={() => go('#/control')}
        onNext={session.mode === 'tutorial' ? () => go('#/training?t=0') : session.mode === 'training' && session.training < 2 ? () => go(`#/training?t=${session.training + 1}`) : undefined}
        onTakeOver={(acts: Action[]) => {
          const n = new GameSession({ mode: session.mode, seed: session.scenario.seed, difficulty: session.scenario.difficulty, training: session.training >= 0 ? session.training : undefined, date: session.date ?? undefined, replay: acts });
          n.help.demo = true; n.help.tier = 3;
          setSession(n);
        }} />}
      {inGame && !session && !notice && !lost && <p class="muted">{t('loading')}</p>}
      {route.path === '/shift' && lost && <section class="ds-card ds-page ds-narrow" data-test="shift-lost"><p>{t('why_lost')}</p><a class="ds-btn primary" href="#/control">{t('menu')}</a></section>}
      {route.path === '/' && <MapRoute />}
      {route.path === '/control' && <ControlRoom go={go} />}
      {route.path === '/grading' && <Lazy key={route.q.get('s') ?? '1'} load={grading} props={{ seed: Number(route.q.get('s') ?? 1) >>> 0, initial: route.q.get('r'), onExit: () => go('#/control') }} />}
      {(route.path === '/workshop' || route.path === '/codex') && <Lazy key="codex" load={codex} props={{ go }} />}
      {route.path === '/review' && <Review key={route.q.get('c') ?? 'c1'} id={route.q.get('c') ?? 'c1'} go={go} />}
      {route.path === '/inspect' && <Inspect key={route.q.get('s') ?? ''} site={route.q.get('s') ?? 'R1-1'} go={go} />}
      {route.path === '/notes' && <Lazy key="notes" load={notes} props={{ go }} />}
      {route.path === '/glossary' && <Lazy key="glossary" load={glossary} props={{ go }} />}
      {route.path === '/about' && <Lazy key="about" load={about} props={{ go }} />}
      {route.path === '/lab' && <CatalogueRoute />}
      {isRmuPath(route.path) && <RmuRoute path={route.path} go={go} />}
      {route.path === '/recall' && <ReviewRoute key={route.q.get('skip') ?? ''} q={route.q} go={go} />}
      {route.path.startsWith('/lab/') && <WhyLabRoute id={route.path.slice(5).split('/')[0]!} q={route.q} go={go} />}
      {route.path === '/settings' && <Settings theme={theme} setTheme={setThemeS} />}
    </main>
  );
}
