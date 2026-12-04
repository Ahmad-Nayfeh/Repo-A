/**
 * Rebuild a «لماذا؟» case by replaying the game (PLAN §4). Lives outside src/lab: labs receive only WhyTripCase data.
 * Always a ghost session: a replay never writes scores, stars or career progress.
 */
import { GameSession } from '../ui/session';
import { ENGINE_VERSION } from '../engine/version';
import { elementTime } from '../engine/protection';
import { shortCircuit } from '../engine/shortcircuit';
import type { Action } from '../engine/sim';
import type { WhyGamePayload, WhyTripCase } from './payload';

export function buildTripCase(p: WhyGamePayload): WhyTripCase | null {
  if (p.v !== ENGINE_VERSION) return null;
  const s = new GameSession({ mode: p.mode, seed: p.seed, difficulty: p.difficulty, training: p.training, date: p.date, ghost: true, replay: [{ kind: 'advance' } as Action] });
  // step through the remaining actions; read the energise time right after the action that produced the trip
  let energisedAt = s.sim.relayRecords.length > p.trip ? s.sim.lastEnergiseMs : -1;
  const acts = p.actions as Action[];
  for (let k = 1; k < acts.length && energisedAt < 0; k++) {
    s.apply(acts[k]!);
    if (s.sim.relayRecords.length > p.trip) energisedAt = s.sim.lastEnergiseMs;
  }
  const rec = s.sim.relayRecords[p.trip];
  if (!rec || energisedAt < 0) return null;
  const net = s.scenario.net;
  const relay = net.relays.find((r) => r.switch === rec.cb);
  if (!relay) return null;
  const f = s.scenario.fault;
  const src = net.sources[0]!;
  const cab = net.cables.find((c) => c.id === f.cable)!;
  const ct = net.cableTypes.find((t) => t.id === cab.type)!;
  // the game's own short-circuit call on the network as it was just before the breaker opened (same options as sim.ts)
  const before = { ...net, switches: net.switches.map((w) => (w.id === rec.cb ? { ...w, closed: true } : w)) };
  const sc = shortCircuit(before, { cable: f.cable, frac: f.frac }, f.type, { cFactor: 1.0, maxCase: false, zfOhm: f.rfOhm });
  const el = rec.element === 'phase' ? relay.phase : relay.earth;
  const iEl = rec.element === 'phase' ? rec.iMaxA : rec.i3i0A;
  const recomputeMs = Math.max(1, Math.round((elementTime(el, iEl) + relay.breakerOpenS) * 1000));
  const observedMs = rec.t - energisedAt;
  const ring = s.scenario.rings.find((r) => r.cables.includes(f.cable));
  let km: number | null = null;
  if (ring) {
    const fromStart = ring.ringSwitches[0] === rec.cb;
    const list = fromStart ? ring.cables : [...ring.cables].reverse();
    km = 0;
    for (const c of list) { const cc = net.cables.find((x) => x.id === c)!; if (c === f.cable) { km += cc.lengthKm * (fromStart ? f.frac : 1 - f.frac); break; } km += cc.lengthKm; }
  }
  return {
    kind: p.kind, v: p.v,
    fault: { type: f.type, cable: f.cable, frac: f.frac, rfOhm: f.rfOhm, kmFromSource: km },
    source: { skMVA: src.skMVA, rx: src.rx, earthing: src.earthing.kind, nerOhm: src.earthing.kind === 'resistance' ? src.earthing.rOhm : null },
    cable: { r20: ct.r20, rOp: ct.rOp, x: ct.x, r0: ct.r0, x0: ct.x0, typeId: ct.id },
    sc: { ikA: sc.ikA, earthCurrentA: sc.earthCurrentA, z1: [sc.z1.re, sc.z1.im], z0: [sc.z0.re, sc.z0.im] },
    cb: rec.cb, element: rec.element,
    relay: { phase: relay.phase, earth: relay.earth, breakerOpenS: relay.breakerOpenS },
    iPhaseA: rec.iMaxA, i3i0A: rec.i3i0A,
    observedMs, recomputeMs, singleInterval: recomputeMs === observedMs,
  };
}
