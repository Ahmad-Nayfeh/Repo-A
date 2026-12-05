import { store } from '../../i18n/i18n';

/**
 * Skill evidence (PLAN §3.4, research/25): first-attempt results per SkillId. Proficient = 3 correct in a row.
 * Stored as gs.skills.<id> = { streak, ok, n, updatedAt } (merge rule D-039: newest updatedAt wins).
 */
export interface Evidence { streak: number; ok: number; n: number; updatedAt: number }
export function getEvidence(skill: string): Evidence {
  try { return { streak: 0, ok: 0, n: 0, updatedAt: 0, ...JSON.parse(store.get(`gs.skills.${skill}`) || '{}') }; } catch { return { streak: 0, ok: 0, n: 0, updatedAt: 0 }; }
}
/**
 * Record a first attempt. With `item`, each item counts once per learner (D-037, review I-4): repeating a memorised item
 * after leaving and returning to the lab never adds evidence. Seeded items pass `id:seed`.
 */
export function recordEvidence(skill: string, ok: boolean, item?: string): Evidence {
  const e = getEvidence(skill);
  if (item) {
    const key = 'gs.evItems';
    let seen: string[] = [];
    try { seen = JSON.parse(store.get(key) || '[]'); } catch { seen = []; }
    if (seen.includes(item)) return e;
    seen.push(item); store.set(key, JSON.stringify(seen.slice(-500)));
  }
  const n: Evidence = { streak: ok ? e.streak + 1 : 0, ok: e.ok + (ok ? 1 : 0), n: e.n + 1, updatedAt: Date.now() };
  store.set(`gs.skills.${skill}`, JSON.stringify(n));
  return n;
}
export const proficient = (skill: string) => getEvidence(skill).streak >= 3;

/**
 * A passed skip test (D-067): the skill counts as known, i.e. its streak is raised to proficient (3). The answers
 * themselves were already recorded by recordEvidence; `ok` and `n` stay the real counts, and `known` keeps the time of
 * the skip test so the record says where the streak came from. Older readers ignore the extra field (no migration).
 */
export function markKnown(skill: string, now = Date.now()): Evidence {
  const e = getEvidence(skill);
  const n: Evidence & { known: number } = { ...e, streak: Math.max(e.streak, 3), updatedAt: now, known: now };
  store.set(`gs.skills.${skill}`, JSON.stringify(n));
  return n;
}

/**
 * Per-learner seed for a seeded item (spec §6, review I-4): a random learner base (stored once) plus a per-item
 * attempt counter. `bump` moves to the next instance and persists it, so returning to the lab shows a new instance.
 */
export function itemSeed(item: string, bump = false): number {
  let base = Number(store.get('gs.learnerSeed'));
  if (!Number.isFinite(base) || base <= 0) { base = 1 + Math.floor(Math.random() * 1e9); store.set('gs.learnerSeed', String(base)); }
  const k = `gs.seedN.${item}`;
  let n = Number(store.get(k)) || 0;
  if (bump) { n += 1; store.set(k, String(n)); }
  return (base + n * 7919) >>> 0;
}
