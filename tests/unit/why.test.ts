import { describe, it, expect } from 'vitest';
import { GameSession } from '../../src/ui/session';
import { runBot } from '../../src/engine/bot';
import { generateScenario } from '../../src/engine/scenario/district';
import { buildTripCase } from '../../src/why/replay';
import { decodeWhy, encodeWhy, type WhyGamePayload } from '../../src/why/payload';
import { ENGINE_VERSION } from '../../src/engine/version';
import { store } from '../../src/i18n/i18n';

function payloadFor(seed: number, d: 'easy' | 'normal' | 'hard', trip: number): { p: WhyGamePayload; live: GameSession } | null {
  const live = new GameSession({ mode: 'free', seed, difficulty: d, ghost: true });
  const acts = runBot(generateScenario(seed, d)).actions;
  let k = 1;
  while (live.sim.relayRecords.length <= trip && k < acts.length) live.apply(acts[k++]!);
  if (live.sim.relayRecords.length <= trip) return null;
  return { p: { v: ENGINE_VERSION, kind: trip === 0 ? 'trip' : 'tripAgain', mode: 'free', seed, difficulty: d, actions: live.actions.slice(), trip }, live };
}

describe('«لماذا؟» trip case by replay', () => {
  it('the first trip: case numbers equal the game record; constant-current recompute matches exactly', () => {
    let n = 0;
    for (const d of ['easy', 'normal', 'hard'] as const) for (let i = 1; i <= 10; i++) {
      const x = payloadFor(i * 7919, d, 0);
      if (!x) continue;
      const c = buildTripCase(x.p)!;
      expect(c).not.toBeNull();
      const rec = x.live.sim.relayRecords[0]!;
      expect(c.iPhaseA).toBe(rec.iMaxA);
      expect(c.i3i0A).toBe(rec.i3i0A);
      expect(c.cb).toBe(rec.cb);
      // the fault starts at t = 0 with fresh relays: one interval
      expect(c.singleInterval).toBe(true);
      expect(c.observedMs).toBe(c.recomputeMs);
      expect(c.sc.ikA).toBeGreaterThan(0);
      n++;
    }
    expect(n).toBeGreaterThan(20);
  });
  it('a replay never writes progress (ghost)', () => {
    const before = JSON.stringify(Object.keys(store).length);
    const x = payloadFor(31337, 'hard', 0)!;
    const snap = ['gs.best.hard', 'gs.daily', 'gs.training.0'].map((k) => store.get(k));
    buildTripCase(x.p);
    expect(['gs.best.hard', 'gs.daily', 'gs.training.0'].map((k) => store.get(k))).toEqual(snap);
    void before;
  });
  it('payload round-trips; wrong version and garbage are rejected', () => {
    const x = payloadFor(4242, 'normal', 0)!;
    const s = encodeWhy(x.p);
    expect(decodeWhy(s, ENGINE_VERSION)).toEqual(x.p);
    expect(decodeWhy(s, ENGINE_VERSION + 1)).toBeNull();
    expect(decodeWhy('%%%', ENGINE_VERSION)).toBeNull();
  });
});
