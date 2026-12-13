import type { ComponentType } from 'preact';

/**
 * The lab catalogue (PLAN §3.1, D-036). A lab appears in the catalogue only when `ready` (ship rule: every gate
 * passed and its links work). Each lab is its own lazy chunk, loaded on #/lab/<id>.
 */
export type LabId = 'idmt' | 'sc' | '3ph' | 'power' | 'tx' | 'rel' | 'load' | 'cable' | 'pv' | 'earth' | 'tprot' | 'ilock';
export type StartMode = 'student' | 'newDist' | 'engineer';

import type { WhyTripCase, WhyShiftCase } from '../why/payload';

/**
 * whyCase: the player's own trip, rebuilt outside src/lab by src/why/replay.ts (PLAN §6, D-035). shiftCase: a finished
 * shift's event (overload, earth fault, restoration; D-081), rebuilt the same way. back: the address that returns to
 * that shift (`#/shift?p=…`), set only by a «لماذا؟» link.
 */
export interface LabProps { go: (hash: string) => void; screen?: string; payload?: string; ret?: string; whyCase?: WhyTripCase | null; shiftCase?: WhyShiftCase | null; back?: string }

export interface LabMeta {
  id: LabId;
  type: 'concept' | 'procedure';
  ready: boolean;
  load: () => Promise<{ default: ComponentType<LabProps> }>;
}

export const LABS: LabMeta[] = [
  { id: 'idmt', type: 'procedure', ready: true, load: () => import('./idmt/IdmtLab') },
  { id: 'sc', type: 'procedure', ready: true, load: () => import('./sc/ScLab') },
  { id: '3ph', type: 'concept', ready: true, load: () => import('./3ph/ThreePhLab') },
  { id: 'power', type: 'concept', ready: true, load: () => import('./power/PowerLab') },
  { id: 'tx', type: 'concept', ready: true, load: () => import('./tx/TxLab') },
  { id: 'rel', type: 'procedure', ready: true, load: () => import('./rel/RelLab') },
  { id: 'load', type: 'concept', ready: true, load: () => import('./load/LoadLab') },
  { id: 'cable', type: 'procedure', ready: true, load: () => import('./cable/CableLab') },
  { id: 'pv', type: 'concept', ready: true, load: () => import('./pv/PvLab') },
  { id: 'earth', type: 'concept', ready: true, load: () => import('./earth/EarthLab') },
  // pilot of the "but… so…" method (D-083); released after review rounds 1–2 (D-085, D-086)
  { id: 'tprot', type: 'concept', ready: true, load: () => import('./tprot/TprotLab') },
  // interlocking, all four kinds, as a "but… so…" chain (D-094); released after review rounds 1–3
  { id: 'ilock', type: 'concept', ready: true, load: () => import('./ilock/IlockLab') },
];

/** Recommended learner order per start mode (PLAN §2); build order is separate. */
export const ORDER: Record<StartMode, LabId[]> = {
  student: ['power', '3ph', 'tx', 'load', 'sc', 'idmt', 'tprot', 'ilock', 'cable', 'pv', 'earth', 'rel'],
  newDist: ['sc', 'idmt', 'tprot', 'ilock', 'earth', 'cable', 'rel', 'tx', 'load', 'pv', '3ph', 'power'],
  engineer: ['idmt', 'tprot', 'ilock', 'sc', 'earth', 'cable', 'rel', 'tx', 'load', 'pv', '3ph', 'power'],
};

/** Labs shown: ready ones, plus all when the developer flag `gs.dev.labs` is set (never in a release check). */
export function visibleLabs(devAll: boolean): LabMeta[] { return LABS.filter((l) => l.ready || devAll); }
/** True when the lab can be opened from the game (ready, or the developer flag is set). */
export function labOpen(id: LabId, devAll: boolean): boolean { return LABS.some((l) => l.id === id && (l.ready || devAll)); }
