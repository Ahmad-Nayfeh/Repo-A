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
export type PlayModeLite = 'daily' | 'training' | 'free' | 'tutorial';

export interface WhyGamePayload {
  v: number;
  kind: WhyGameKind;
  mode: PlayModeLite;
  seed: number;
  difficulty: 'easy' | 'normal' | 'hard';
  training?: number;
  date?: string;
  /** action prefix (JSON-encoded actions of the game) up to and including the one that caused the trip */
  actions: unknown[];
  /** index into the session's relay records of the trip to explain */
  trip: number;
}

export interface WhyGradingPayload { v: number; kind: 'gradingCheck'; seed: number; settings: GradingSettings }

export type WhyPayload = WhyGamePayload | WhyGradingPayload;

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
    if ((p.kind === 'trip' || p.kind === 'tripAgain') && Number.isInteger(p.seed) && Array.isArray(p.actions) && Number.isInteger(p.trip)) return p;
    return null;
  } catch { return null; }
}
