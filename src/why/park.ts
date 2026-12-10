/**
 * The shift a «لماذا؟» link left (D-081). The game screen unmounts when a lab opens; the session itself is parked
 * here, in memory, under its payload, and `#/shift?p=<payload>` brings the very same session back (results screen
 * included). After a reload the memory is empty: the app then rebuilds the shift from the payload by replay
 * (`resumed`, nothing written twice), with the help the player used, so the stars stay the same.
 *
 * The link also replaces the game's own history entry with that address, so the browser's Back button returns to the
 * shift as well, instead of starting a new one.
 */
import type { GameSession } from '../ui/session';
import { shiftHref } from './payload';
import { ENGINE_VERSION } from '../engine/version';

let parked: { p: string; s: GameSession } | null = null;

export function park(p: string, s: GameSession): void {
  parked = { p, s };
  try { history.replaceState(history.state, '', shiftHref(p)); } catch { /* no history (tests): the button still works */ }
}

/** The parked session for this payload, if the page still holds it. */
export function parkedFor(p: string): GameSession | null { return parked && parked.p === p ? parked.s : null; }

/** What rebuilds this shift exactly (mode, seed, difficulty, training, date, all actions) and the help it used. */
export function whyReplay(s: GameSession) {
  return {
    v: ENGINE_VERSION, mode: s.mode, seed: s.scenario.seed, difficulty: s.scenario.difficulty,
    training: s.mode === 'training' ? s.training : undefined, date: s.date ?? undefined,
    actions: s.actions.slice(), help: { tier: s.help.tier, demo: s.help.demo },
  };
}
