/**
 * «لماذا؟» payloads and cases (PLAN §4/§6, D-033/D-035). Plain data only: labs import this file, never the game.
 *
 * Game kinds carry what is needed to rebuild the exact scenario (mode, training, date: daily conditions and training
 * overrides change the network) plus the action prefix. The case is then rebuilt by replay (src/why/replay.ts) in a
 * ghost session, which never writes scores. `gradingCheck` carries the grading seed and the player's settings.
 */
import type { ElementSetting } from '../engine/protection';
import type { FaultType } from '../engine/shortcircuit';
import type { Settings as GradingSettings } from '../engine/grading';

export type WhyGameKind = 'trip' | 'tripAgain';
/** Shift kinds (D-081): events of a finished shift, explained in the lab that owns the idea. */
export type WhyShiftKind = 'overload' | 'earth-fault' | 'restoration';
export type PlayModeLite = 'daily' | 'training' | 'free' | 'tutorial';

/** What rebuilds the exact shift (mode, training and date change the network) and what the results screen showed. */
interface WhyReplay {
  v: number;
  mode: PlayModeLite;
  seed: number;
  difficulty: 'easy' | 'normal' | 'hard';
  training?: number;
  date?: string;
  /** actions of the game (the trip kinds: up to and including the one that caused the trip; the shift kinds: all) */
  actions: unknown[];
  /** help used (hint tier, guided solution): restored when the shift is rebuilt, so its stars stay the same */
  help?: { tier: number; demo: boolean };
}

export interface WhyGamePayload extends WhyReplay {
  kind: WhyGameKind;
  /** index into the session's relay records of the trip to explain */
  trip: number;
}

export interface WhyShiftPayload extends WhyReplay { kind: WhyShiftKind }

export interface WhyGradingPayload { v: number; kind: 'gradingCheck'; seed: number; settings: GradingSettings }

export type WhyPayload = WhyGamePayload | WhyShiftPayload | WhyGradingPayload;
export type WhyReplayPayload = WhyGamePayload | WhyShiftPayload;

export const isTripPayload = (p: WhyReplayPayload): p is WhyGamePayload => p.kind === 'trip' || p.kind === 'tripAgain';

/** Where the lab's «back to your shift» button goes: the same shift, kept in memory or rebuilt from the payload. */
export const shiftHref = (encoded: string) => `#/shift?p=${encoded}`;

/** Context of a shift kind for its lab (numbers from the engine by replay, nothing typed by hand). */
export type WhyShiftCase =
  | {
    kind: 'overload'; v: number;
    /** the cable that carried the highest current while any cable was above rating, and that current (A) */
    cable: string; peakA: number;
    /** the game's steady rating for this ground (A) and the ground temperature (°C) */
    ratingA: number; groundC: number;
    /** minutes above rating, as the results screen shows them */
    minutes: number;
  }
  | {
    kind: 'earth-fault'; v: number;
    type: 'SLG' | 'DLG'; cable: string; kmFromSource: number | null;
    earthing: string; nerOhm: number | null;
    /** the game's short-circuit call (earth current, A) and the 3I0 the relay measured at the first trip (A) */
    earthCurrentA: number; i3i0A: number;
  }
  | {
    kind: 'restoration'; v: number;
    /** customers interrupted, customer minutes (Ofgem rule: interruptions of 3 min or more; IEEE 1366: over 5 min) */
    ci: number; cmlOfgem: number; cmlIeee: number; customersTotal: number;
  };

/** The extracted case a lab receives (numbers from the engine, nothing typed by hand). */
export interface WhyTripCase {
  kind: WhyGameKind;
  v: number;
  fault: { type: FaultType; cable: string; frac: number; rfOhm: number; kmFromSource: number | null };
  source: { skMVA: number; rx: number; earthing: string; nerOhm: number | null };
  cable: { r20: number; rOp: number; x: number; r0: number; x0: number; typeId: string };
  /** game short-circuit call (cFactor 1.0, maxCase false: the realistic minimum case) */
  sc: { ikA: number; earthCurrentA: number; z1: [number, number]; z0: [number, number] };
  cb: string;
  element: 'phase' | 'earth';
  relay: { phase: ElementSetting; earth: ElementSetting; breakerOpenS: number };
  /** currents measured by the relay at the trip (A) */
  iPhaseA: number;
  i3i0A: number;
  /** ms from energising the faulted section to the breaker opening, as the game ran it */
  observedMs: number;
  /** constant-current recompute: element time + breaker time, rounded to ms as the game does */
  recomputeMs: number;
  /** true when the recompute equals the game's time exactly: the single-interval worked example is valid */
  singleInterval: boolean;
}

const b64e = (s: string) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64d = (s: string) => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));

export function encodeWhy(p: WhyPayload): string { return b64e(JSON.stringify(p)); }

/** Decode and validate; returns null for anything malformed or from another engine version. */
export function decodeWhy(s: string, engineVersion: number): WhyPayload | null {
  try {
    const p = JSON.parse(b64d(s)) as WhyPayload;
    if (!p || typeof p !== 'object' || p.v !== engineVersion) return null;
    if (p.kind === 'gradingCheck') return Number.isInteger(p.seed) && p.settings ? p : null;
    if (!Number.isInteger(p.seed) || !Array.isArray(p.actions) || !['easy', 'normal', 'hard'].includes(p.difficulty)) return null;
    if (p.help !== undefined && (typeof p.help !== 'object' || !p.help || !Number.isInteger(p.help.tier) || typeof p.help.demo !== 'boolean')) return null;
    if ((p.kind === 'trip' || p.kind === 'tripAgain') && Number.isInteger(p.trip)) return p;
    if (p.kind === 'overload' || p.kind === 'earth-fault' || p.kind === 'restoration') return p;
    return null;
  } catch { return null; }
}
