import { store } from '../../i18n/i18n';

/**
 * Skill evidence (PLAN §3.4, research/25): first-attempt results per SkillId. Proficient = 3 correct in a row.
 * Stored as gs.skills.<id> = { streak, ok, n, updatedAt } (merge rule D-039: newest updatedAt wins).
 */
export interface Evidence { streak: number; ok: number; n: number; updatedAt: number }
export function getEvidence(skill: string): Evidence {
  try { return { streak: 0, ok: 0, n: 0, updatedAt: 0, ...JSON.parse(store.get(`gs.skills.${skill}`) || '{}') }; } catch { return { streak: 0, ok: 0, n: 0, updatedAt: 0 }; }
}
export function recordEvidence(skill: string, ok: boolean): Evidence {
  const e = getEvidence(skill);
  const n: Evidence = { streak: ok ? e.streak + 1 : 0, ok: e.ok + (ok ? 1 : 0), n: e.n + 1, updatedAt: Date.now() };
  store.set(`gs.skills.${skill}`, JSON.stringify(n));
  return n;
}
export const proficient = (skill: string) => getEvidence(skill).streak >= 3;
