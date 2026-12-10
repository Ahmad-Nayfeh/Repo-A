/**
 * Rebuild a shift from its «لماذا؟» payload when the page no longer holds it (D-081): the same actions replayed in a
 * `resumed` session (its completion was recorded when it was played: nothing is written again), with the help the
 * player used, so its results and stars are the same. A lazy chunk: only `#/shift` after a reload needs it.
 */
import { GameSession, ENGINE_VERSION } from '../ui/session';
import type { Action } from '../engine/sim';
import { decodeWhy } from './payload';

export function resumeShift(p: string): GameSession | null {
  const pl = decodeWhy(p, ENGINE_VERSION);
  if (!pl || pl.kind === 'gradingCheck' || pl.actions.length === 0) return null;
  try {
    const n = new GameSession({ mode: pl.mode, seed: pl.seed, difficulty: pl.difficulty, training: pl.training, date: pl.date, replay: pl.actions as Action[], resumed: true });
    if (pl.help) { n.help.tier = pl.help.tier; n.help.demo = pl.help.demo; }
    return n;
  } catch { return null; }
}
