import type { Text, WrongEntry } from '../lab/kit/teach';
import { splitmix32 } from '../engine/rng';

/**
 * Loads a lab's seeded «تحقّق» generator and turns its output into one review item with the same tolerance and the
 * same wrong-answer filter the lab's own SeededQ uses (so an answer is judged exactly as in the lab). The lab modules
 * are imported on demand: they are the labs' own lazy chunks, so nothing is bundled twice.
 */
export interface RItem {
  prompt: Text; answer: number; unit: string; tol: number; absTol?: number;
  wrong: WrongEntry[]; solution: string; skill: string;
  /** given data shown above the stem (cable Q1–Q3) */ notes?: Text[];
}

type Raw = { prompt: Text | string; enStem?: string; answer: number; unit?: string; tol?: number; wrong: WrongEntry[]; solution: string; skill: string; hint?: Text[] };
type Make = (r: () => number) => Raw;
type Mod = Record<string, unknown>;

/** `far(q, w)`: true when a wrong-answer entry is far enough from the key to be shown (each lab's own rule). */
interface Adapter { load: () => Promise<Mod>; unit?: string; tol: (q: Raw) => number; far: (q: Raw, w: WrongEntry) => boolean }
const rel = (k: number, floor: number) => (q: Raw, w: WrongEntry) => Math.abs(w.value - q.answer) > k * Math.max(Math.abs(q.answer), floor);
const byTol = (q: Raw, w: WrongEntry) => Math.abs(w.value - q.answer) > Math.max((q.tol ?? 0.02) * 1.5, 0.005) * Math.abs(q.answer);

const ADAPT: Record<string, Adapter> = {
  idmt: { load: () => import('../lab/idmt/IdmtLab'), tol: (q) => q.tol ?? 0.03, far: () => true },
  sc: { load: () => import('../lab/sc/ScLab'), unit: 'kA', tol: () => 0.03, far: (q, w) => Math.abs(w.value - q.answer) > 0.04 * q.answer },
  '3ph': { load: () => import('../lab/3ph/ThreePhLab'), unit: 'A', tol: () => 0.02, far: rel(0.03, 1) },
  power: { load: () => import('../lab/power/PowerLab'), tol: () => 0.02, far: rel(0.03, 1) },
  tx: { load: () => import('../lab/tx/TxLab'), tol: (q) => q.tol!, far: byTol },
  rel: { load: () => import('../lab/rel/RelLab'), tol: () => 0.02, far: rel(0.03, 1e-9) },
  load: { load: () => import('../lab/load/LoadLab'), tol: (q) => q.tol!, far: byTol },
  cable: { load: () => import('../lab/cable/CableLab'), tol: (q) => q.tol!, far: byTol },
  pv: { load: () => import('../lab/pv/items'), tol: (q) => q.tol!, far: rel(0.03, 0) },
  earth: { load: () => import('../lab/earth/items'), tol: (q) => q.tol!, far: rel(0.03, 0) },
  tprot: { load: () => import('../lab/tprot/items'), tol: (q) => q.tol!, far: rel(0.03, 0) },
  ilock: { load: () => import('../lab/ilock/items'), tol: (q) => q.tol!, far: rel(0.03, 0) },
};

/** A generator, ready to make items: `make(seed)` gives the same item for the same seed (labs' splitmix32 stream). */
export type Maker = (seed: number) => RItem;

export function adapt(lab: string, fn: Make): Maker {
  const a = ADAPT[lab]!;
  return (seed) => {
    const g = splitmix32(seed);
    const q = fn(() => g() / 4294967296);
    const prompt: Text = typeof q.prompt === 'string' ? { ar: q.prompt, en: q.enStem ?? q.prompt } : q.prompt;
    return { prompt, answer: q.answer, unit: a.unit ?? q.unit ?? '', tol: a.tol(q), wrong: q.wrong.filter((w) => a.far(q, w)), solution: q.solution, skill: q.skill, notes: q.hint };
  };
}

/** Load the generator `gen` (e.g. "tx.q2"). */
export async function loadMaker(gen: string): Promise<Maker> {
  const [lab, name] = gen.split('.') as [string, string];
  const a = ADAPT[lab];
  if (!a) throw new Error(`no review adapter for ${lab}`);
  const m = await a.load();
  const fn = m[name];
  if (typeof fn !== 'function') throw new Error(`${gen} is not exported`);
  return adapt(lab, fn as Make);
}
