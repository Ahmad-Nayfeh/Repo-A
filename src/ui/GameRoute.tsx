import { useEffect, useState } from 'preact/hooks';
import { t } from '../i18n/i18n';
import { Game } from './Game';
import { GameSession, dailySeed, dailyDifficulty, todayUTC, decodeActions, TRAINING, ENGINE_VERSION, dailyResult } from './session';
import type { Difficulty } from '../engine/scenario/district';
import type { Action } from '../engine/sim';
import { TUTORIAL } from './tutorial';
import { parkedFor } from '../why/park';
import { live } from './live';

/**
 * The game routes (#/tutorial, #/daily, #/training, #/play, #/shift) in their own chunk (D-084): the game screen, the
 * simulation and the engine load only when a shift is opened, so every other page starts without them. Same session
 * rules as before, moved here unchanged from app.tsx.
 */
export function GameRoute({ path, q, go }: { path: string; q: URLSearchParams; go: (h: string) => void }) {
  const [session, setSession] = useState<GameSession | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [lost, setLost] = useState(false);
  const key = `${path}?${q.toString()}`;

  // build a session for play routes
  useEffect(() => {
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
      const parked = parkedFor(p);
      if (parked) setSession(parked);
      else {
        setSession(null);
        void import('../why/resume').then((m) => {
          if (new URLSearchParams(location.hash.split('?')[1] ?? '').get('p') !== p) return;
          const n = m.resumeShift(p); setSession(n); setLost(!n);
        });
      }
    } else setSession(null);
  }, [key]);

  // the test & bot seam reads the live session (app.tsx `__gs`)
  live.session = session;
  useEffect(() => () => { live.session = null; }, []);

  return (
    <>
      {notice && <div class="toast" role="status" onClick={() => setNotice(null)}>{notice}</div>}
      {session && <Game key={`s${session.uid}`} s={session} onExit={() => go('#/control')}
        onNext={session.mode === 'tutorial' ? () => go('#/training?t=0') : session.mode === 'training' && session.training < 2 ? () => go(`#/training?t=${session.training + 1}`) : undefined}
        onTakeOver={(acts: Action[]) => {
          const n = new GameSession({ mode: session.mode, seed: session.scenario.seed, difficulty: session.scenario.difficulty, training: session.training >= 0 ? session.training : undefined, date: session.date ?? undefined, replay: acts });
          n.help.demo = true; n.help.tier = 3;
          setSession(n);
        }} />}
      {!session && !notice && !lost && <p class="muted">{t('loading')}</p>}
      {path === '/shift' && lost && <section class="ds-card ds-page ds-narrow" data-test="shift-lost"><p>{t('why_lost')}</p><a class="ds-btn primary" href="#/control">{t('menu')}</a></section>}
    </>
  );
}
