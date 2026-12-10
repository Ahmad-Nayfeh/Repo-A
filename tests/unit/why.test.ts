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

// ── D-081: shift kinds (overload, earth fault, restoration) ─────────────────────────────────────────────────────────
import { buildShiftCase } from '../../src/why/replay';
import { shiftHref, type WhyShiftPayload, type WhyShiftKind } from '../../src/why/payload';
import { WHY_TARGET, whyHref } from '../../src/why/target';
import { shiftWhyKinds, whyReplay } from '../../src/ui/whyLinks';
import { park, parkedFor } from '../../src/why/park';
import { CABLE_3x300AL } from '../../src/data/params';

/** A finished shift played by the reference bot (a real, complete action list). */
function finished(seed: number, d: 'easy' | 'normal' | 'hard'): GameSession {
  const live = new GameSession({ mode: 'free', seed, difficulty: d, ghost: true });
  const acts = runBot(generateScenario(seed, d)).actions;
  for (let k = 1; k < acts.length && !live.sim.complete; k++) live.apply(acts[k]!);
  return live;
}
const shiftPayload = (s: GameSession, kind: WhyShiftKind): WhyShiftPayload => ({ ...whyReplay(s), kind });

describe('«لماذا؟» shift kinds (D-081)', () => {
  it('routing: each kind opens its lab at its screen; the return address carries the same payload', () => {
    expect(WHY_TARGET.overload).toEqual({ lab: 'cable', screen: 1 });
    expect(WHY_TARGET['earth-fault']).toEqual({ lab: 'sc', screen: 2 });
    expect(WHY_TARGET.restoration).toEqual({ lab: 'rel', screen: 1 });
    expect(WHY_TARGET.trip.lab).toBe('idmt');
    const s = finished(8, 'normal');
    const p = shiftPayload(s, 'overload');
    const href = whyHref(p);
    expect(href).toBe(`#/lab/cable?s=1&p=${encodeWhy(p)}`);
    expect(whyHref({ ...p, kind: 'earth-fault' })).toMatch(/^#\/lab\/sc\?s=2&p=/);
    expect(whyHref({ ...p, kind: 'restoration' })).toMatch(/^#\/lab\/rel\?s=1&p=/);
    expect(whyHref({ ...whyReplay(s), kind: 'trip', trip: 0 })).toMatch(/^#\/lab\/idmt\?p=/);
    expect(shiftHref('abc')).toBe('#/shift?p=abc');
  });
  it('payloads round-trip with the help used; malformed help, difficulty or kind is rejected', () => {
    const s = finished(8, 'normal');
    s.help.tier = 2;
    for (const k of ['overload', 'earth-fault', 'restoration'] as const) {
      const p = shiftPayload(s, k);
      expect(decodeWhy(encodeWhy(p), ENGINE_VERSION)).toEqual(p);
      expect(decodeWhy(encodeWhy(p), ENGINE_VERSION + 1)).toBeNull();
    }
    const p = shiftPayload(s, 'overload');
    expect(decodeWhy(encodeWhy({ ...p, help: { tier: 'x', demo: false } } as never), ENGINE_VERSION)).toBeNull();
    expect(decodeWhy(encodeWhy({ ...p, difficulty: 'mega' } as never), ENGINE_VERSION)).toBeNull();
    expect(decodeWhy(encodeWhy({ ...p, kind: 'undervoltage' } as never), ENGINE_VERSION)).toBeNull();
    expect(decodeWhy(encodeWhy({ ...p, actions: 'x' } as never), ENGINE_VERSION)).toBeNull();
  });
  it('overload: the replay counts exactly the game\'s minutes; peak above the rating for that ground', () => {
    let n = 0;
    for (const [seed, d] of [[8, 'normal'], [40, 'normal'], [2, 'hard'], [10, 'hard'], [13, 'hard']] as const) {
      const s = finished(seed, d);
      const m = s.sim.metrics();
      expect(m.overloadMin).toBeGreaterThan(0);
      expect(shiftWhyKinds(s)).toContain('overload');
      const c = buildShiftCase(shiftPayload(s, 'overload'))!;
      expect(c).not.toBeNull();
      if (c.kind !== 'overload') throw new Error('kind');
      expect(c.minutes).toBe(m.overloadMin);
      const rating = s.scenario.groundTempC === 40 ? CABLE_3x300AL.ampacity40C : CABLE_3x300AL.ampacityA;
      expect(c.ratingA).toBe(rating);
      expect(c.groundC).toBe(s.scenario.groundTempC);
      expect(c.peakA).toBeGreaterThan(rating);
      expect(s.sim.net.cables.some((x) => x.id === c.cable)).toBe(true);
      n++;
    }
    expect(n).toBe(5);
    // a shift without overload has no overload link and no case
    const quiet = finished(1, 'normal');
    expect(quiet.sim.metrics().overloadMin).toBe(0);
    expect(shiftWhyKinds(quiet)).not.toContain('overload');
    expect(buildShiftCase(shiftPayload(quiet, 'overload'))).toBeNull();
  });
  it('earth fault: same short-circuit call and relay 3I0 as the IDMT case of the first trip', () => {
    let n = 0;
    for (let i = 1; i <= 12; i++) {
      const s = finished(i * 7919, 'normal');
      const ty = s.scenario.fault.type;
      if (ty !== 'SLG' && ty !== 'DLG') { expect(shiftWhyKinds(s)).not.toContain('earth-fault'); expect(buildShiftCase(shiftPayload(s, 'earth-fault'))).toBeNull(); continue; }
      expect(shiftWhyKinds(s)).toContain('earth-fault');
      const c = buildShiftCase(shiftPayload(s, 'earth-fault'))!;
      if (c.kind !== 'earth-fault') throw new Error('kind');
      const tc = buildTripCase({ ...whyReplay(s), kind: 'trip', trip: 0 })!;
      expect(c.type).toBe(ty);
      expect(c.cable).toBe(s.scenario.fault.cable);
      expect(c.earthCurrentA).toBe(tc.sc.earthCurrentA);
      expect(c.i3i0A).toBe(s.sim.relayRecords[0]!.i3i0A);
      expect(c.kmFromSource).toBe(tc.fault.kmFromSource);
      expect(c.earthCurrentA).toBeGreaterThan(0);
      n++;
    }
    expect(n).toBeGreaterThan(3);
  });
  it('restoration: the results screen\'s CI and customer minutes', () => {
    const s = finished(6, 'normal');
    const m = s.sim.metrics();
    const c = buildShiftCase(shiftPayload(s, 'restoration'))!;
    expect(c).toEqual({ kind: 'restoration', v: ENGINE_VERSION, ci: m.ci, cmlOfgem: m.cmlOfgem, cmlIeee: m.cmlIeee, customersTotal: m.customersTotal });
  });
  it('an unfinished shift has no shift links and no case', () => {
    const s = new GameSession({ mode: 'free', seed: 8, difficulty: 'normal', ghost: true });
    expect(shiftWhyKinds(s)).toEqual([]);
    expect(buildShiftCase(shiftPayload(s, 'restoration'))).toBeNull();
  });
  it('back to the shift: the parked session is the same object; a rebuilt one has the same state and stars, writes nothing', () => {
    const s = finished(8, 'normal');
    s.help.tier = 3;
    const p = encodeWhy(shiftPayload(s, 'overload'));
    park(p, s);
    expect(parkedFor(p)).toBe(s);
    expect(parkedFor(`${p}x`)).toBeNull();
    const snap = ['gs.best.normal', 'gs.training.0'].map((k) => store.get(k));
    const pl = decodeWhy(p, ENGINE_VERSION)!;
    if (pl.kind === 'gradingCheck') throw new Error('kind');
    const r = new GameSession({ mode: pl.mode, seed: pl.seed, difficulty: pl.difficulty, replay: pl.actions as never, resumed: true });
    r.help.tier = pl.help!.tier; r.help.demo = pl.help!.demo;
    expect(r.sim.complete).toBe(true);
    expect(r.sim.hash()).toBe(s.sim.hash());
    expect(r.stars()).toBe(s.stars());
    expect(r.sim.metrics()).toEqual(s.sim.metrics());
    expect(['gs.best.normal', 'gs.training.0'].map((k) => store.get(k))).toEqual(snap);
  });
});
