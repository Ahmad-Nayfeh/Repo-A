/**
 * Generic SF6-insulated ring main unit (RMU) and its mechanical interlocks (research/EXPANSION §2 item 3).
 *
 * GENERIC TEACHING MODEL. It follows the interlock concepts that public standards and the public SEC RMU
 * specification describe (research/15 §2, research/07 §3.5), not any manufacturer's design:
 * - IEC 62271-200 cl. 5.11 (metal-enclosed switchgear): a disconnector is operated only with its circuit-breaker open;
 *   no closing onto a closed earthing switch; a cable compartment opens only with the cable earthed.
 * - IEC 62271-102 (earthing switches): a fault-making earthing switch earths AND short-circuits the three phases.
 * - IEC 62271-105 (switch-fuse combinations): one fuse striker opens all three poles of the switch.
 * - SEC 32-SDMS-01 Rev.03 §5.5 (public): no direct ON→Earth or Earth→ON; no opening the cable box or the cable test
 *   cover unless the switch is in Earth; no switching ON with the cable-box cover open.
 * - IEC 62271-1 cl. 3.6.5: below the minimum functional pressure the rated characteristics are not maintained; this
 *   model blocks every operation when the gas gauge reads low (a teaching choice, as in SEC 32-SDMS-13's red zone).
 *
 * An RMU has three functional units: two ring switches (`r1`, `r2`: 3-position load-break switches closed / open /
 * earthed) and one transformer tee-off (`t`): either a fuse-switch (3-position switch + three fuses with strikers) or a
 * circuit-breaker (CB, tripped by a relay) in series with a 3-position disconnector. Each unit has a voltage presence
 * indicating system (VPIS, three lamps on capacitive dividers), a cable compartment cover, a cable test access cover,
 * and two padlockable operating-shaft sockets: `main` (closed ↔ open) and `earth` (open ↔ earthed).
 *
 * Pure and deterministic: plain data in, plain data out; no time, no randomness, no Math transcendental calls.
 * A refused operation never changes the state and always carries the reason code (strings live in the UI).
 */

export type SwPos = 'closed' | 'open' | 'earthed';
export type FnId = 'r1' | 't' | 'r2';
export type FnKind = 'ring' | 'fuse' | 'cb';
export type Shaft = 'main' | 'earth';
/** `${rmu}.${fn}`: the cable side of a functional unit */
export type Port = string;

export const FN_IDS: readonly FnId[] = ['r1', 't', 'r2'];

export interface FnState {
  kind: FnKind;
  /** 3-position switch (ring and fuse) or the 3-position disconnector in series with the CB */
  sw: SwPos;
  /** circuit-breaker contacts (cb kind only) */
  cb: 'closed' | 'open' | null;
  /** blown fuse per phase (fuse kind only) */
  fuses: [boolean, boolean, boolean] | null;
  /** opened automatically: a fuse striker (fuse) or the relay (cb) */
  tripped: boolean;
  /** cable compartment cover (also gives access to the fuses of a fuse-switch) */
  cover: 'closed' | 'open';
  /** cable test access cover */
  test: 'closed' | 'open';
  lock: { main: boolean; earth: boolean };
  /** caution notice hung with the padlock */
  tag: boolean;
}

export interface RmuState { id: string; gasOk: boolean; fns: Record<FnId, FnState> }

/** A small network: RMUs, cables joining two ports, and ports fed from outside (a live cable from the grid). */
export interface Net { rmus: RmuState[]; links: [Port, Port][]; sources: Port[] }

export type Op =
  | { op: 'set'; port: Port; to: SwPos }
  | { op: 'cb'; port: Port; to: 'closed' | 'open' }
  | { op: 'cover'; port: Port; to: 'closed' | 'open' }
  | { op: 'test'; port: Port; to: 'closed' | 'open' }
  | { op: 'lock'; port: Port; shaft: Shaft; on: boolean }
  | { op: 'gas'; rmu: string; ok: boolean }
  /** a fault on the transformer side: one fuse blows (fuse kind) or the relay trips the CB (cb kind) */
  | { op: 'fault'; port: Port; phase?: 0 | 1 | 2 }
  | { op: 'replaceFuses'; port: Port };

export type RefusalCode =
  | 'same'              // already in that position (no operation)
  | 'through-open'      // interlock: a 3-position switch goes closed ↔ earthed only through open
  | 'gas-low'           // interlock (model): gas below the minimum functional pressure
  | 'locked'            // a padlock is on the operating-shaft socket that this operation needs
  | 'cb-closed'         // interlock: the disconnector moves only with the circuit-breaker open
  | 'cover-open'        // interlock: no closing, and no removing the earth, while the cable cover is off
  | 'test-open'         // interlock: no closing, and no removing the earth, while the test cover is off
  | 'cover-needs-earth' // interlock: the cable compartment opens only when the cable is earthed
  | 'test-needs-earth'  // interlock: the cable test cover opens only when the cable is earthed
  | 'fuse-blown'        // interlock: no closing a fuse-switch with a blown fuse (striker out)
  | 'cover-closed'      // the fuses are reached only with the cover off
  | 'not-cb' | 'not-fuse' | 'no-current' | 'unknown'
  | 'earth-live'        // SAFETY: the cable is live from elsewhere; earthing it makes a short circuit
  | 'close-on-earth';   // SAFETY: closing would connect a live part to an earthed one

export type RefusalKind = 'interlock' | 'safety' | 'state';
export interface Refusal { code: RefusalCode; kind: RefusalKind; port?: Port }

export const REFUSAL_KIND: Record<RefusalCode, RefusalKind> = {
  same: 'state', 'through-open': 'interlock', 'gas-low': 'interlock', locked: 'interlock', 'cb-closed': 'interlock',
  'cover-open': 'interlock', 'test-open': 'interlock', 'cover-needs-earth': 'interlock', 'test-needs-earth': 'interlock',
  'fuse-blown': 'interlock', 'cover-closed': 'state', 'not-cb': 'state', 'not-fuse': 'state', 'no-current': 'state',
  unknown: 'state', 'earth-live': 'safety', 'close-on-earth': 'safety',
};

export type Result = { ok: true; net: Net; events: string[] } | { ok: false; refusal: Refusal };

// ---------------------------------------------------------------------------------------------------------------
// construction

export function fnState(kind: FnKind, sw: SwPos = 'closed'): FnState {
  return {
    kind, sw, cb: kind === 'cb' ? (sw === 'closed' ? 'closed' : 'open') : null,
    fuses: kind === 'fuse' ? [false, false, false] : null, tripped: false,
    cover: 'closed', test: 'closed', lock: { main: false, earth: false }, tag: false,
  };
}
export function rmu(id: string, tee: 'fuse' | 'cb' = 'fuse'): RmuState {
  return { id, gasOk: true, fns: { r1: fnState('ring'), t: fnState(tee), r2: fnState('ring') } };
}

/** One RMU in service: ring 1 fed from the grid station, ring 2 onward to the next substation (open ring beyond). */
export function singleNet(tee: 'fuse' | 'cb' = 'fuse'): Net {
  return { rmus: [rmu('A', tee)], links: [], sources: ['A.r1'] };
}
/**
 * Two RMUs joined by the cable section A.r2 – B.r1. Control has closed the normally-open point elsewhere, so both
 * ends of the section are fed (A from its ring 1, B from its ring 2): isolating the section needs both ends opened.
 */
export function pairNet(): Net {
  return { rmus: [rmu('A', 'fuse'), rmu('B', 'cb')], links: [['A.r2', 'B.r1']], sources: ['A.r1', 'B.r2'] };
}

export function splitPort(p: Port): { rmu: string; fn: FnId } {
  const [r, f] = p.split('.');
  return { rmu: r ?? '', fn: (f ?? '') as FnId };
}
const isFnId = (f: string): f is FnId => (FN_IDS as readonly string[]).includes(f);
/** The unit of a port; undefined unless the port is exactly `${rmu}.${fn}` with a known fn (own keys only, review m-10). */
export function getFn(net: Net, p: Port): FnState | undefined {
  const parts = String(p).split('.');
  if (parts.length !== 2 || !isFnId(parts[1]!)) return undefined;
  const r = net.rmus.find((x) => x.id === parts[0]);
  return r && Object.prototype.hasOwnProperty.call(r.fns, parts[1]!) ? r.fns[parts[1]!] : undefined;
}
export function getRmu(net: Net, id: string): RmuState | undefined { return net.rmus.find((x) => x.id === id); }

// ---------------------------------------------------------------------------------------------------------------
// energisation

/** Does the functional unit connect its busbar to its cable? */
export function conducts(f: FnState): boolean {
  if (f.sw !== 'closed') return false;
  if (f.kind === 'cb') return f.cb === 'closed';
  if (f.kind === 'fuse') return !f.fuses!.some(Boolean);
  return true;
}

/** Union-find over nodes `${rmu}.bus` and ports; links and conducting units join nodes. */
function groups(net: Net): (n: string) => string {
  const parent = new Map<string, string>();
  const find = (n: string): string => { let p = parent.get(n) ?? n; while (p !== (parent.get(p) ?? p)) p = parent.get(p) ?? p; parent.set(n, p); return p; };
  const join = (a: string, b: string) => { const ra = find(a), rb = find(b); if (ra !== rb) parent.set(ra, rb); };
  for (const [a, b] of net.links) join(a, b);
  for (const r of net.rmus) for (const fn of FN_IDS) if (conducts(r.fns[fn])) join(`${r.id}.bus`, `${r.id}.${fn}`);
  return find;
}

export interface Energy { live: Set<string>; earthed: Set<string>; short: boolean }

/** Which nodes are live (connected to a source) and which are earthed; `short` = a live node is earthed. */
export function energy(net: Net): Energy {
  const find = groups(net);
  const liveRoots = new Set(net.sources.map(find));
  const earthRoots = new Set<string>();
  for (const r of net.rmus) for (const fn of FN_IDS) if (r.fns[fn].sw === 'earthed') earthRoots.add(find(`${r.id}.${fn}`));
  const live = new Set<string>(), earthed = new Set<string>();
  for (const r of net.rmus) for (const n of ['bus', ...FN_IDS]) {
    const k = `${r.id}.${n}`, root = find(k);
    if (liveRoots.has(root) && !earthRoots.has(root)) live.add(k);
    if (earthRoots.has(root)) earthed.add(k);
  }
  for (const s of net.sources) { const root = find(s); if (!earthRoots.has(root)) live.add(s); }
  const short = [...liveRoots].some((r) => earthRoots.has(r));
  return { live, earthed, short };
}

/** VPIS lamps of a unit (cable side, phases L1 L2 L3). An indication only: a dark lamp is not proof of dead. */
export function vpis(net: Net, p: Port): [boolean, boolean, boolean] {
  const on = energy(net).live.has(p);
  return [on, on, on];
}
export const isLive = (net: Net, node: string) => energy(net).live.has(node);

// ---------------------------------------------------------------------------------------------------------------
// operations

const refuse = (code: RefusalCode, port?: Port): Result => ({ ok: false, refusal: { code, kind: REFUSAL_KIND[code], port } });

function clone(net: Net): Net {
  return {
    links: net.links.map(([a, b]) => [a, b] as [Port, Port]), sources: [...net.sources],
    rmus: net.rmus.map((r) => ({ id: r.id, gasOk: r.gasOk, fns: { r1: cloneFn(r.fns.r1), t: cloneFn(r.fns.t), r2: cloneFn(r.fns.r2) } })),
  };
}
function cloneFn(f: FnState): FnState {
  return { ...f, fuses: f.fuses ? [...f.fuses] as [boolean, boolean, boolean] : null, lock: { ...f.lock } };
}

/** The operating shaft a 3-position move needs: to or from closed = main switch; to or from earthed = earthing. */
export function shaftFor(from: SwPos, to: SwPos): Shaft { return from === 'closed' || to === 'closed' ? 'main' : 'earth'; }

/**
 * Apply one operation. Refusal precedence (the most basic reason first): no change → 3-position rule → gas →
 * padlock → CB interlock → covers → fuses → safety (live / earthed parts).
 */
const POS: readonly unknown[] = ['closed', 'open', 'earthed'];
const OC: readonly unknown[] = ['closed', 'open'];
/** Every field of an operation within its allowed set (the API can be called with any value; review RMU m-B). */
export function validOp(o: Op): boolean {
  switch (o.op) {
    case 'set': return POS.includes(o.to);
    case 'cb': case 'cover': case 'test': return OC.includes(o.to);
    case 'lock': return (o.shaft === 'main' || o.shaft === 'earth') && typeof o.on === 'boolean';
    case 'gas': return typeof o.ok === 'boolean';
    case 'fault': return o.phase === undefined || o.phase === 0 || o.phase === 1 || o.phase === 2;
    case 'replaceFuses': return true;
    default: return false;
  }
}

export function apply(net: Net, o: Op): Result {
  // values outside their set are refused before anything else, so no state such as sw: 'x' can bypass the 3-position rule
  if (!validOp(o)) return refuse('unknown', 'port' in o ? o.port : undefined);
  if (o.op === 'gas') {
    const r = getRmu(net, o.rmu); if (!r) return refuse('unknown');
    if (r.gasOk === o.ok) return refuse('same');
    const n = clone(net); getRmu(n, o.rmu)!.gasOk = o.ok;
    return { ok: true, net: n, events: [o.ok ? 'gas-ok' : 'gas-low'] };
  }
  const f = getFn(net, o.port);
  if (!f) return refuse('unknown', o.port);
  const r = getRmu(net, splitPort(o.port).rmu)!;
  const n = clone(net), g = getFn(n, o.port)!;
  const done = (events: string[]): Result => ({ ok: true, net: n, events });

  switch (o.op) {
    case 'set': {
      if (f.sw === o.to) return refuse('same', o.port);
      if ((f.sw === 'closed' && o.to === 'earthed') || (f.sw === 'earthed' && o.to === 'closed')) return refuse('through-open', o.port);
      if (!r.gasOk) return refuse('gas-low', o.port);
      if (f.lock[shaftFor(f.sw, o.to)]) return refuse('locked', o.port);
      if (f.kind === 'cb' && f.cb === 'closed') return refuse('cb-closed', o.port);
      if (o.to === 'closed' || f.sw === 'earthed') {
        if (f.cover === 'open') return refuse('cover-open', o.port);
        if (f.test === 'open') return refuse('test-open', o.port);
      }
      if (o.to === 'closed' && f.kind === 'fuse' && f.fuses!.some(Boolean)) return refuse('fuse-blown', o.port);
      if (o.to === 'earthed' && energy(net).live.has(o.port)) return refuse('earth-live', o.port);
      g.sw = o.to;
      if (o.to === 'closed') g.tripped = false;
      if (energy(n).short) return refuse('close-on-earth', o.port);
      return done([`${o.port}:${o.to}`]);
    }
    case 'cb': {
      if (f.kind !== 'cb') return refuse('not-cb', o.port);
      if (f.cb === o.to) return refuse('same', o.port);
      if (!r.gasOk) return refuse('gas-low', o.port);
      if (f.lock.main && o.to === 'closed') return refuse('locked', o.port);
      g.cb = o.to;
      if (o.to === 'closed') g.tripped = false;
      if (energy(n).short) return refuse('close-on-earth', o.port);
      return done([`${o.port}:cb-${o.to}`]);
    }
    case 'cover':
    case 'test': {
      const cur = o.op === 'cover' ? f.cover : f.test;
      if (cur === o.to) return refuse('same', o.port);
      if (o.to === 'open' && f.sw !== 'earthed') return refuse(o.op === 'cover' ? 'cover-needs-earth' : 'test-needs-earth', o.port);
      if (o.op === 'cover') g.cover = o.to; else g.test = o.to;
      return done([`${o.port}:${o.op}-${o.to}`]);
    }
    case 'lock': {
      if (f.lock[o.shaft] === o.on) return refuse('same', o.port);
      g.lock[o.shaft] = o.on;
      g.tag = g.lock.main || g.lock.earth;
      return done([`${o.port}:${o.on ? 'lock' : 'unlock'}-${o.shaft}`]);
    }
    case 'fault': {
      if (o.phase !== undefined && o.phase !== 0 && o.phase !== 1 && o.phase !== 2) return refuse('unknown', o.port);
      if (f.kind === 'ring') return refuse('not-fuse', o.port);
      if (!energy(net).live.has(o.port)) return refuse('no-current', o.port);
      if (f.kind === 'fuse') {
        g.fuses![o.phase ?? 0] = true;
        g.sw = 'open'; g.tripped = true; // the striker opens all three poles (IEC 62271-105)
        return done([`${o.port}:fuse-blown`, `${o.port}:open`]);
      }
      g.cb = 'open'; g.tripped = true;
      return done([`${o.port}:cb-trip`]);
    }
    case 'replaceFuses': {
      if (f.kind !== 'fuse') return refuse('not-fuse', o.port);
      if (f.cover !== 'open') return refuse('cover-closed', o.port);
      if (!f.fuses!.some(Boolean)) return refuse('same', o.port);
      g.fuses = [false, false, false]; g.tripped = false;
      return done([`${o.port}:fuses-replaced`]);
    }
  }
  return refuse('unknown');
}

/** Every operation the explorer offers on a port, with its verdict (for the accessible controls and tests). */
export function options(net: Net, p: Port): { op: Op; result: Result }[] {
  const f = getFn(net, p); if (!f) return [];
  const ops: Op[] = [
    { op: 'set', port: p, to: 'closed' }, { op: 'set', port: p, to: 'open' }, { op: 'set', port: p, to: 'earthed' },
    { op: 'cover', port: p, to: f.cover === 'open' ? 'closed' : 'open' }, { op: 'test', port: p, to: f.test === 'open' ? 'closed' : 'open' },
    { op: 'lock', port: p, shaft: 'main', on: !f.lock.main }, { op: 'lock', port: p, shaft: 'earth', on: !f.lock.earth },
  ];
  if (f.kind === 'cb') ops.push({ op: 'cb', port: p, to: f.cb === 'closed' ? 'open' : 'closed' });
  if (f.kind !== 'ring') ops.push({ op: 'fault', port: p });
  if (f.kind === 'fuse') ops.push({ op: 'replaceFuses', port: p });
  return ops.map((op) => ({ op, result: apply(net, op) }));
}

/** Stable key of an operation (procedure steps, tests). */
export function opKey(o: Op): string {
  switch (o.op) {
    case 'set': return `${o.port}:set:${o.to}`;
    case 'cb': return `${o.port}:cb:${o.to}`;
    case 'cover': return `${o.port}:cover:${o.to}`;
    case 'test': return `${o.port}:test:${o.to}`;
    case 'lock': return `${o.port}:${o.on ? 'lock' : 'unlock'}:${o.shaft}`;
    case 'gas': return `${o.rmu}:gas:${o.ok ? 'ok' : 'low'}`;
    case 'fault': return `${o.port}:fault`;
    case 'replaceFuses': return `${o.port}:replaceFuses`;
  }
}
