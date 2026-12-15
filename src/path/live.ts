import { store } from '../i18n/i18n';
import { profile } from '../career/store';
import { getEvidence } from '../lab/kit/evidence';
import { labOpen, type LabId } from '../lab/registry';
import { LAB_SKILLS } from '../map/places';
import { addSeen, type PathCtx } from './path';
import { journeysDone } from '../journey/progress';

/** `gs.path.seen`: stations opened that leave no other trace (gallery exhibits, field procedures). Additive (D-095). */
export function readSeen(): string[] {
  try { const v = JSON.parse(store.get('gs.path.seen') ?? '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch { return []; }
}
export function markSeen(id: string) { const s = readSeen(); if (!s.includes(id)) store.set('gs.path.seen', JSON.stringify(addSeen(s, id))); }

/** The path's context from this device's storage. */
export function livePathCtx(): PathCtx {
  const dev = store.get('gs.dev.labs') === '1';
  const p = profile.value;
  return {
    open: (l) => labOpen(l as LabId, dev),
    skills: (l) => LAB_SKILLS[l] ?? [],
    streak: (s) => getEvidence(s).streak,
    tries: (s) => getEvidence(s).n,
    done: p.done,
    tutorial: store.get('gs.tutorial') === '1',
    seen: readSeen(),
    journeys: journeysDone(),
  };
}
