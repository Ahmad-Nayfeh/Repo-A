import { signal } from '@preact/signals';
import { store } from '../i18n/i18n';

/** Career profile (D-027): one engineer, one city. Local only. */
export interface Profile { xp: number; codex: string[]; done: string[]; incidents: string[] }
const KEY = 'gs.career';
function load(): Profile {
  try { const p = JSON.parse(store.get(KEY) ?? '') as Profile; if (p && Array.isArray(p.codex)) return p; } catch { /* new profile */ }
  return { xp: 0, codex: [], done: [], incidents: [] };
}
export const profile = signal<Profile>(load());
function save(p: Profile) { profile.value = p; store.set(KEY, JSON.stringify(p)); }

export function unlock(...ids: string[]) {
  const p = profile.value; const add = ids.filter((i) => !p.codex.includes(i));
  if (add.length) save({ ...p, codex: [...p.codex, ...add] });
  return add;
}
export function complete(job: string, xp: number) {
  const p = profile.value; if (p.done.includes(job)) return;
  save({ ...p, done: [...p.done, job], xp: p.xp + xp });
}
export function addIncident(id: string) { const p = profile.value; if (!p.incidents.includes(id)) save({ ...p, incidents: [...p.incidents, id] }); }
export function closeIncident(id: string) { const p = profile.value; save({ ...p, incidents: p.incidents.filter((x) => x !== id) }); }

/** Certifications, earned by doing (research/16 C: MSFS/ETS2 patterns). */
export const CERTS = [
  { id: 'op1', need: (p: Profile) => p.done.includes('lesson1') },
  { id: 'switching', need: (p: Profile) => ['lesson2', 'lesson3'].some((x) => p.done.includes(x)) },
  { id: 'inspector', need: (p: Profile) => p.done.filter((x) => x.startsWith('inspect:')).length >= 2 },
  { id: 'reviewer', need: (p: Profile) => p.done.filter((x) => x.startsWith('sld:')).length >= 4 },
  { id: 'protection', need: (p: Profile) => p.done.filter((x) => x.startsWith('sld:c9') || x.startsWith('sld:c10') || x === 'grading').length >= 1 },
] as const;
export const certsOf = (p: Profile) => CERTS.filter((c) => c.need(p)).map((c) => c.id);
