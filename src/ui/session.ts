import { signal } from '@preact/signals';
import { generateScenario, type Difficulty, type DifficultySpec, type Scenario } from '../engine/scenario/district';
import { Simulation, type Action, type ActionResult } from '../engine/sim';
import { runBot } from '../engine/bot';
import { fnv1a32 } from '../engine/rng';
import { store } from '../i18n/i18n';
import { TUTORIAL } from './tutorial';
import { complete, unlock } from '../career/store';

import { ENGINE_VERSION } from '../engine/version';
export { ENGINE_VERSION };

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

let uidCounter = 0;

export class GameSession {
  readonly scenario: Scenario;
  readonly sim: Simulation;
  readonly actions: Action[] = [];
  readonly tick = signal(0);
  readonly mode: PlayMode;
  readonly training: number;
  readonly date: string | null;
  private parCache: number | null = null;
  /** help used (not part of the replay; D-019): highest hint tier seen, and whether the guided solution was used */
  readonly help = { tier: 0, demo: false };

  readonly ghost: boolean;
  /** unique per session: the game screen remounts when the session changes */
  readonly uid = ++uidCounter;

  /**
   * resumed: a finished or running shift rebuilt from its «لماذا؟» payload (D-081) after the page lost it: the same
   * actions replayed, but its completion was already recorded when it was first played, so nothing is written again.
   */
  constructor(opts: { mode: PlayMode; seed: number; difficulty: Difficulty; training?: number; date?: string; replay?: Action[]; ghost?: boolean; calm?: boolean; resumed?: boolean }) {
    this.ghost = opts.ghost ?? false;
    if (opts.resumed) this.done = true;
    this.mode = opts.mode;
    this.training = opts.training ?? -1;
    this.date = opts.date ?? null;
    const ov = this.mode === 'tutorial' ? TUTORIAL.overrides : this.training >= 0 ? TRAINING[this.training]!.overrides : this.mode === 'daily' && this.date ? dailyCondition(this.date).overrides : {};
    this.scenario = generateScenario(opts.seed, opts.difficulty, ov);
    this.sim = new Simulation(this.scenario);
    // a replay already starts with the initial 'advance' (review G-01): never apply it twice
    if (opts.replay && opts.replay.length > 0) for (const a of opts.replay) this.apply(a);
    else if (!opts.calm) this.apply({ kind: 'advance' }); // fault → protection trip (calm = inspection before the fault)
  }

  apply(a: Action): ActionResult {
    this.actions.push(a);
    const r = this.sim.apply(a);
    this.tick.value++;
    if (this.sim.complete) this.onComplete();
    return r;
  }

  /** CML of the reference strategy on the same scenario (computed in the browser, D3-22). */
  par(): number {
    if (this.parCache === null) {
      const r = runBot(this.scenario);
      this.parCache = r.finished ? r.sim.metrics().cmlOfgem : Infinity;
    }
    return this.parCache;
  }

  private parOverloadCache: number | null = null;
  parOverload(): number {
    if (this.parOverloadCache === null) { const r = runBot(this.scenario); this.parOverloadCache = r.sim.metrics().overloadMin; }
    return this.parOverloadCache;
  }

  stars(): number {
    if (!this.sim.complete) return 0;
    const m = this.sim.metrics();
    if (m.starEvents > 0) return 0;
    const cap = this.help.demo ? 1 : this.help.tier >= 3 ? 2 : 3; // guided runs are "completed with guide"
    return Math.min(cap, this.baseStars());
  }

  private baseStars(): number {
    const m = this.sim.metrics();
    const par = this.par();
    // ★★★ also requires not running cables above rating longer than the reference strategy (review G-12, D-015)
    if (m.cmlOfgem <= par && m.overloadMin <= this.parOverload()) return 3;
    if (m.cmlOfgem <= 1.25 * par) return 2;
    return 1;
  }

  private done = false;
  private onComplete() {
    if (this.done || this.ghost) return; // demo sessions never write scores
    this.done = true;
    const m = this.sim.metrics();
    const key = `gs.best.${this.scenario.difficulty}`;
    const best = Number(store.get(key) ?? Infinity);
    if (m.cmlOfgem < best) store.set(key, String(m.cmlOfgem));
    if (this.mode === 'daily' && this.date) store.set(`gs.daily.${this.date}`, JSON.stringify({ cml: m.cmlOfgem, stars: this.stars() }));
    if (this.mode === 'training') { const k = `gs.training.${this.training}`; const st = this.stars(); if (st > Number(store.get(k) ?? 0)) store.set(k, String(st)); complete(`lesson${this.training + 2}`, 10); unlock('three-pos', 'vpis', 'earth-class'); }
    if (this.mode === 'daily') complete(`daily:${this.date}`, 10);
    if (this.mode === 'tutorial') store.set('gs.tutorial', '1');
  }

  replayUrl(): string {
    const a = btoa(unescape(encodeURIComponent(JSON.stringify(this.actions)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const base = location.href.split('#')[0];
    return `${base}#/play?v=${ENGINE_VERSION}&s=${this.scenario.seed}&d=${this.scenario.difficulty}${this.training >= 0 ? `&t=${this.training}` : ''}&a=${a}`;
  }
}

export function decodeActions(a: string): Action[] {
  const b64 = a.replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(decodeURIComponent(escape(atob(b64)))) as Action[];
}

export function dailyResult(date = todayUTC()): { cml: number; stars: number } | null {
  const s = store.get(`gs.daily.${date}`);
  if (!s) return null;
  try { return JSON.parse(s) as { cml: number; stars: number }; } catch { return null; }
}
