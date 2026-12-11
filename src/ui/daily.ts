import type { Difficulty, DifficultySpec } from '../engine/scenario/district';
import { fnv1a32 } from '../engine/rng';
import { store } from '../i18n/i18n';
import { ENGINE_VERSION } from '../engine/version';

/**
 * The light part of the game session (D-084): modes, training set-ups, the daily seed and condition, the stored daily
 * result. The control room and the hub read these without loading the simulation; src/ui/session.ts re-exports them.
 */
export type PlayMode = 'daily' | 'training' | 'free' | 'tutorial';

export const TRAINING: { difficulty: Difficulty; seed: number; overrides: Partial<DifficultySpec>; hint: string }[] = [
  { difficulty: 'easy', seed: 101, overrides: { automated: 1, fpiType: 'three-phase', crews: 2 }, hint: 'tr1' },
  { difficulty: 'easy', seed: 202, overrides: { automated: 0.3, fpiType: 'three-phase' }, hint: 'tr2' },
  { difficulty: 'normal', seed: 303, overrides: { rings: 1, damageReports: false }, hint: 'tr3' },
];

export function todayUTC(): string { return new Date().toISOString().slice(0, 10); }
export function dailySeed(date = todayUTC()): number { return fnv1a32(`${date}|nightshift|v${ENGINE_VERSION}`); }

/** Condition-of-the-day rotation (D3-04): one twist per UTC day, cycling through seven conditions. */
export const CONDITIONS: { id: string; overrides: Partial<DifficultySpec> }[] = [
  { id: 'standard', overrides: {} },
  { id: 'solid', overrides: { earthing: 'solid' } },
  { id: 'heat', overrides: { groundTemp: 40, summer: true, hour: 15 } },
  { id: 'oneCrew', overrides: { crews: 1 } },
  { id: 'comms', overrides: { commsLossProb: 0.5 } },
  { id: 'stale', overrides: { staleFpiProb: 0.2 } },
  { id: 'digger', overrides: { forceDamage: true, damageReports: true } },
];
export function dailyCondition(date = todayUTC()) {
  const day = Math.floor(Date.parse(`${date}T00:00:00Z`) / 86400000);
  return CONDITIONS[((day % CONDITIONS.length) + CONDITIONS.length) % CONDITIONS.length]!;
}
/** Daily condition-of-the-day: Friday hard, otherwise normal (D3-04 rotation, minimal v1). */
export function dailyDifficulty(date = todayUTC()): Difficulty { return new Date(`${date}T00:00:00Z`).getUTCDay() === 5 ? 'hard' : 'normal'; }

export function dailyResult(date = todayUTC()): { cml: number; stars: number } | null {
  const s = store.get(`gs.daily.${date}`);
  if (!s) return null;
  try { return JSON.parse(s) as { cml: number; stars: number }; } catch { return null; }
}
