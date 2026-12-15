/**
 * Merge two sets of saved "gs." keys without losing progress (PLAN §5, D-039; engineer review E15, convergence N5).
 * Used when a transfer code is imported: the result replaces nothing that is better locally, and keys present only
 * locally (for example new lab progress) are kept. Pure; every rule has a unit test.
 *
 * Rules by key family ("better" wins):
 *   gs.best.<difficulty>   CML, lower is better
 *   gs.grading.<seed>      grading score (s), lower is better
 *   gs.training.<i>        lesson stars, higher is better
 *   gs.daily.<date>        first finished result kept (the local one when both exist)
 *   gs.tutorial            "1" if either is "1"
 *   gs.career              union of done / codex; XP = max; open incidents from the imported profile
 *   gs.lab.* / gs.skills.* JSON with `updatedAt` (ms): newest wins
 *   gs.journey.<id>        3D lesson progress (D-106): furthest wins (finished, then the furthest step reached)
 *   everything else        settings and unknown keys: the imported value (the user chose to import it)
 */
export type Keys = Record<string, string>;

const num = (s: string | undefined, dflt: number) => { const n = Number(s); return s !== undefined && Number.isFinite(n) ? n : dflt; };

function mergeCareer(a: string, b: string): string {
  type P = { xp?: number; codex?: string[]; done?: string[]; incidents?: string[] };
  let pa: P = {}, pb: P = {};
  try { pa = JSON.parse(a) as P; } catch { return b; }
  try { pb = JSON.parse(b) as P; } catch { return a; }
  const uni = (x?: string[], y?: string[]) => [...new Set([...(Array.isArray(x) ? x : []), ...(Array.isArray(y) ? y : [])])];
  const done = uni(pa.done, pb.done);
  return JSON.stringify({
    xp: Math.max(Number(pa.xp) || 0, Number(pb.xp) || 0),
    codex: uni(pa.codex, pb.codex),
    done,
    incidents: (Array.isArray(pb.incidents) ? pb.incidents : []).filter((i) => !done.includes(i)),
  });
}

function newest(a: string, b: string): string {
  const t = (s: string) => { try { return Number((JSON.parse(s) as { updatedAt?: unknown }).updatedAt) || 0; } catch { return 0; } };
  return t(b) > t(a) ? b : a;
}

function furthest(a: string, b: string): string {
  const k = (s: string) => { try { const v = JSON.parse(s) as { done?: unknown; max?: unknown }; return (v.done === true ? 1e6 : 0) + (Number(v.max) || 0); } catch { return -1; } };
  return k(b) > k(a) ? b : a;
}

export function mergeValue(key: string, local: string | undefined, imported: string | undefined): string | undefined {
  if (imported === undefined) return local;
  if (local === undefined) return imported;
  if (/^gs\.best\./.test(key) || /^gs\.grading\./.test(key)) return num(imported, Infinity) < num(local, Infinity) ? imported : local;
  if (/^gs\.training\.\d+$/.test(key)) return num(imported, 0) > num(local, 0) ? imported : local;
  if (/^gs\.daily\./.test(key)) return local;
  if (key === 'gs.tutorial') return local === '1' || imported === '1' ? '1' : imported;
  if (key === 'gs.career') return mergeCareer(local, imported);
  if (/^gs\.(lab|skills)\./.test(key)) return newest(local, imported);
  if (/^gs\.journey\./.test(key)) return furthest(local, imported);
  return imported;
}

/** Merge every key of both sets. Idempotent: merge(merge(a, b), b) equals merge(a, b). */
export function mergeKeys(local: Keys, imported: Keys): Keys {
  const out: Keys = {};
  for (const k of [...new Set([...Object.keys(local), ...Object.keys(imported)])].sort()) {
    const v = mergeValue(k, local[k], imported[k]);
    if (v !== undefined) out[k] = v;
  }
  return out;
}
