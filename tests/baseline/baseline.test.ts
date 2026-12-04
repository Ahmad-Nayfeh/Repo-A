/**
 * Pinned game baseline (PLAN §4 step 0, D-033).
 *
 * The other determinism tests compare two runs of the same build, so they cannot see drift. This test compares the
 * game's outputs today with values stored in `baseline.json`, written once before any engine change of the platform
 * build. Any difference means game physics or rules moved: that must be a deliberate, logged ENGINE_VERSION bump.
 *
 * Regenerate (only for a deliberate, logged change): UPDATE_BASELINE=1 npx vitest run tests/baseline
 */
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { generateScenario, type Difficulty } from '../../src/engine/scenario/district';
import { runBot } from '../../src/engine/bot';
import { GameSession, TRAINING, dailySeed, dailyDifficulty, dailyCondition } from '../../src/ui/session';
import { generateGrading, referenceGrading } from '../../src/engine/grading';
import { shortCircuit, type FaultType } from '../../src/engine/shortcircuit';

const FILE = fileURLToPath(new URL('./baseline.json', import.meta.url));
const DIFFS: Difficulty[] = ['easy', 'normal', 'hard'];
const DATES = ['2026-01-01', '2026-03-15', '2026-06-05', '2026-09-30', '2026-12-04', '2027-02-26', '2027-07-17'];

/** Round-trip through JSON so stored and fresh values compare identically (doubles survive JSON exactly). */
const j = <T>(x: T): T => JSON.parse(JSON.stringify(x));

function botRun(seed: number, d: Difficulty) {
  const r = runBot(generateScenario(seed, d));
  const m = r.sim.metrics();
  return { seed, d, finished: r.finished, hash: r.sim.hash(), cml: m.cmlOfgem, stars: m.starEvents, actions: r.actions.length,
    relays: r.sim.relayRecords.map((x) => ({ ...x })), logLen: r.sim.log.length };
}

function sessionRun(opts: ConstructorParameters<typeof GameSession>[0]) {
  const s = new GameSession(opts);
  for (const a of runBot(s.scenario).actions.slice(1)) s.apply(a);
  return { complete: s.sim.complete, hash: s.sim.hash(), cml: s.sim.metrics().cmlOfgem, relays: s.sim.relayRecords.map((x) => ({ ...x })) };
}

function scSnapshot(seed: number, d: Difficulty) {
  const sc = generateScenario(seed, d);
  const out: unknown[] = [];
  const cables = sc.net.cables.filter((_, i) => i % 3 === 0).slice(0, 6);
  for (const cab of cables) for (const frac of [0.1, 0.5]) for (const type of ['3PH', 'SLG', 'LL', 'DLG'] as FaultType[]) {
    for (const opts of [{ cFactor: 1.0, maxCase: false, zfOhm: 0 }, {}]) {
      const r = shortCircuit(sc.net, { cable: cab.id, frac }, type, opts);
      out.push({ cab: cab.id, frac, type, opts, ikA: r.ikA, earth: r.earthCurrentA, ip: r.ipA, kappa: r.kappa, z1: r.z1, z0: r.z0,
        cables: [...r.cables].map(([k, v]) => [k, v.iMax, v.i3i0]), sources: [...r.sources] });
    }
  }
  return { seed, d, faults: out };
}

function compute() {
  const bot = DIFFS.flatMap((d) => Array.from({ length: 40 }, (_, i) => botRun((i + 1) * 7919, d)));
  const daily = DATES.map((date) => ({ date, seed: dailySeed(date), cond: dailyCondition(date).id,
    run: sessionRun({ mode: 'daily', seed: dailySeed(date), difficulty: dailyDifficulty(date), date }) }));
  const training = TRAINING.map((t, i) => sessionRun({ mode: 'training', seed: t.seed, difficulty: t.difficulty, training: i }));
  const grading = Array.from({ length: 60 }, (_, i) => {
    const g = generateGrading(1000 + i * 37);
    const ref = referenceGrading(g);
    return { g, ref };
  });
  const sc = [scSnapshot(101, 'easy'), scSnapshot(4242, 'normal'), scSnapshot(31337, 'hard')];
  return j({ bot, daily, training, grading, sc });
}

describe('pinned game baseline', () => {
  it('game outputs equal the stored baseline', () => {
    const now = compute();
    if (process.env.UPDATE_BASELINE === '1') { writeFileSync(FILE, JSON.stringify(now)); return; }
    expect(existsSync(FILE), 'tests/baseline/baseline.json is missing').toBe(true);
    const stored = JSON.parse(readFileSync(FILE, 'utf8'));
    expect(now.bot).toEqual(stored.bot);
    expect(now.daily).toEqual(stored.daily);
    expect(now.training).toEqual(stored.training);
    expect(now.grading).toEqual(stored.grading);
    expect(now.sc).toEqual(stored.sc);
  }, 600_000);
});
