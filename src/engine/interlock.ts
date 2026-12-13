/**
 * Interlocking on a transformer line-up, and the timing of a reverse-blocking busbar scheme (the `ilock` lab,
 * docs/labs/ilock.md; D-094).
 *
 * GENERIC TEACHING MODEL, not any maker's design. The line-up is one RMU tee-off (circuit-breaker CB in series with a
 * 3-position disconnector DS: closed / open / earthed, and a cable-compartment cover), the transformer it feeds (its
 * enclosure door), the LV main breaker, and an LV-side source that can feed back through the transformer (a generator
 * running in parallel with the grid, or an LV interconnection). Three interlock layers can be fitted, each with its own reach:
 * - mechanical (inside the RMU panel only): IEC 62271-200 cl. 5.11 (disconnector only with the CB open; cable
 *   compartment only when earthed), SEC 32-SDMS-01 §5.5 (no direct closed ↔ earthed; no closing with the cover open);
 * - trapped key (between separate equipment): key L is free only while the LV breaker is open; the earthing lock takes
 *   L and frees key S only when earthed; the door opens only with S, which stays trapped while it is open (a key
 *   transfer sequence as in a public maker application note; the exact locks are a lab assumption);
 * - electrical (auxiliary contacts and bay logic): the same conditions wired into the operating circuits. On loss of the
 *   auxiliary supply a fail-safe design permits nothing ("permit when energised"); the other design ("block when
 *   energised") loses its blocks. IEC 62271-200 cl. 5.11: no improper situation on lack of auxiliary supply.
 * Every allowed operation is also judged for the hazard it creates, so the learner sees what a missing layer lets
 * through. Pure and deterministic; integers and booleans only (no Math transcendental calls).
 */

export type DsPos = 'closed' | 'open' | 'earthed';
export type KeyId = 'L' | 'S';
/** where a key is: in the LV breaker lock, the earthing lock, the transformer door lock, or in the operator's hand */
export type KeyAt = 'lv' | 'earth' | 'door' | 'hand';
export type Layer = 'mech' | 'key' | 'elec';

export interface Lineup {
  cb: 'closed' | 'open';
  ds: DsPos;
  cover: 'closed' | 'open';
  door: 'closed' | 'open';
  lv: 'closed' | 'open';
  /** the LV-side source runs (it backfeeds the transformer when the LV breaker is closed) */
  gen: boolean;
  keys: Record<KeyId, KeyAt>;
}

export interface Fit {
  mech: boolean; key: boolean; elec: boolean;
  /** auxiliary DC supply of the electrical interlock */
  aux: 'ok' | 'lost';
  /** electrical interlock design: 'permit' = an operation is enabled only by an energised, true condition (fail-safe);
   *  'block' = an energised relay blocks it (on lost supply the block disappears) */
  design: 'permit' | 'block';
  /** the electrical interlock is bypassed (emergency override left in) */
  bypass: boolean;
  /** an uncontrolled spare of key L exists (it opens the LV breaker lock wherever L really is) */
  spare: boolean;
}

export type Op =
  | { op: 'cb'; to: 'closed' | 'open' }
  | { op: 'ds'; to: DsPos }
  | { op: 'cover'; to: 'closed' | 'open' }
  | { op: 'door'; to: 'closed' | 'open' }
  | { op: 'lv'; to: 'closed' | 'open' }
  | { op: 'gen'; on: boolean }
  | { op: 'key'; key: KeyId; to: KeyAt };

/** why a layer refuses (strings live in the lab) */
export type Why =
  | 'same' | 'no-place'
  | 'cb-closed' | 'through-open' | 'cover-needs-earth' | 'cover-open'
  | 'lv-key-out' | 'lv-closed-key' | 'earth-needs-L' | 'L-trapped' | 'S-not-earthed' | 'unearth-needs-S' | 'door-needs-S' | 'S-trapped' | 'key-not-here'
  | 'e-cb-closed' | 'e-lv-closed' | 'e-earthed' | 'e-door' | 'e-access' | 'e-sync' | 'e-no-aux';

/** what an allowed operation does to a person or the plant */
export type Hazard =
  | 'ds-load'          // a disconnector moved while its breaker is closed: an arc at the disconnector
  | 'earth-live'       // earthed a live cable (from the busbar or fed back from the LV side): a fault at the switch
  | 'cover-live'       // opened the cable compartment while the cable is live
  | 'cover-unearthed'  // opened it dead but not earthed
  | 'door-live'        // opened the transformer door while it is energised from either side
  | 'door-unearthed'   // opened it dead, but MV not earthed or the LV breaker not open
  | 'close-unsync'     // joined the grid side and the generator-fed side without a synchronism check (review ilock-r1 I-1)
  | 'close-on-earth'   // energised the transformer (from either side) onto the applied earth: a bolted fault
  | 'energise-access'  // energised the transformer or cable while its door or cover is open
  | 'unearth-access';  // removed the earth while the door or cover is open

export interface Result { ok: boolean; net: Lineup; refused: { layer: Layer | 'state'; why: Why }[]; hazard: Hazard | null }

export const NORMAL: Lineup = { cb: 'closed', ds: 'closed', cover: 'closed', door: 'closed', lv: 'closed', gen: false, keys: { L: 'lv', S: 'earth' } };
export const FIT_ALL: Fit = { mech: true, key: true, elec: true, aux: 'ok', design: 'permit', bypass: false, spare: false };
export const FIT_MECH: Fit = { ...FIT_ALL, key: false, elec: false };
/** where each key may sit */
export const KEY_PLACES: Record<KeyId, readonly KeyAt[]> = { L: ['lv', 'earth', 'hand'], S: ['earth', 'door', 'hand'] };

/** the transformer is energised: from the busbar through CB and DS, or fed back from the LV source */
export const txLive = (n: Lineup) => (n.cb === 'closed' && n.ds === 'closed') || (n.lv === 'closed' && n.gen);
/** the tee-off cable (DS cable side to the transformer) is live: it is joined to the transformer's HV winding */
export const cableLive = (n: Lineup) => n.ds !== 'earthed' && txLive(n);
/** safe for access: MV earthed, LV breaker open, nothing energised */
export const isolated = (n: Lineup) => n.ds === 'earthed' && n.lv === 'open' && !txLive(n);

function apply(n: Lineup, o: Op): Lineup {
  switch (o.op) {
    case 'cb': return { ...n, cb: o.to };
    case 'ds': return { ...n, ds: o.to };
    case 'cover': return { ...n, cover: o.to };
    case 'door': return { ...n, door: o.to };
    case 'lv': return { ...n, lv: o.to };
    case 'gen': return { ...n, gen: o.on };
    case 'key': return { ...n, keys: { ...n.keys, [o.key]: o.to } };
  }
}

function same(n: Lineup, o: Op): boolean {
  switch (o.op) {
    case 'cb': return n.cb === o.to;
    case 'ds': return n.ds === o.to;
    case 'cover': return n.cover === o.to;
    case 'door': return n.door === o.to;
    case 'lv': return n.lv === o.to;
    case 'gen': return n.gen === o.on;
    case 'key': return n.keys[o.key] === o.to;
  }
}

/** mechanical interlocks inside the RMU panel */
function mech(n: Lineup, o: Op): Why | null {
  if (o.op === 'ds') {
    if (n.cb === 'closed') return 'cb-closed';
    if ((n.ds === 'closed' && o.to === 'earthed') || (n.ds === 'earthed' && o.to === 'closed')) return 'through-open';
    if (n.ds === 'earthed' && n.cover === 'open') return 'cover-open';
  }
  if (o.op === 'cover' && o.to === 'open' && n.ds !== 'earthed') return 'cover-needs-earth';
  return null;
}

/** trapped-key interlocks between the LV breaker, the RMU earthing and the transformer door */
function key(n: Lineup, o: Op, spare: boolean): Why | null {
  if (o.op === 'lv' && o.to === 'closed' && n.keys.L !== 'lv' && !spare) return 'lv-key-out';
  if (o.op === 'ds' && o.to === 'earthed' && n.keys.L !== 'earth') return 'earth-needs-L';
  if (o.op === 'ds' && n.ds === 'earthed' && o.to !== 'earthed' && n.keys.S !== 'earth') return 'unearth-needs-S';
  if (o.op === 'door' && o.to === 'open' && n.keys.S !== 'door') return 'door-needs-S';
  if (o.op === 'key') {
    const from = n.keys[o.key];
    // taking a key out of a lock: each lock keeps its key while its device is in the unsafe state
    if (o.key === 'L' && from === 'lv' && n.lv === 'closed') return 'lv-closed-key';
    if (o.key === 'L' && from === 'earth' && n.ds === 'earthed') return 'L-trapped';
    if (o.key === 'S' && from === 'earth' && n.ds !== 'earthed') return 'S-not-earthed';
    if (o.key === 'S' && from === 'door' && n.door === 'open') return 'S-trapped';
    // a key goes into a lock only from the hand
    if (from !== 'hand' && o.to !== 'hand') return 'key-not-here';
  }
  return null;
}

/** electrical interlocks: auxiliary contacts and bay logic in the operating circuits */
function elec(n: Lineup, o: Op, f: Fit): Why | null {
  if (f.bypass) return null;
  // what the electrical interlock governs: every operation towards an energised or accessible state
  const governed = (o.op === 'cb' && o.to === 'closed') || o.op === 'ds' || (o.op === 'lv' && o.to === 'closed') || (o.op === 'door' && o.to === 'open') || (o.op === 'cover' && o.to === 'open');
  if (!governed) return null;
  if (f.aux === 'lost') return f.design === 'permit' ? 'e-no-aux' : null;
  if (o.op === 'ds' && n.cb === 'closed') return 'e-cb-closed';
  if (o.op === 'ds' && o.to === 'earthed' && n.lv === 'closed') return 'e-lv-closed';
  if (o.op === 'ds' && n.ds === 'earthed' && (n.door === 'open' || n.cover === 'open')) return 'e-access';
  if ((o.op === 'door' || o.op === 'cover') && !(n.ds === 'earthed' && (o.op === 'cover' || n.lv === 'open'))) return 'e-door';
  if ((o.op === 'lv' || o.op === 'cb') && (n.door === 'open' || n.cover === 'open')) return 'e-access';
  if (o.op === 'lv' && n.ds === 'earthed') return 'e-earthed';
  if (joinsLive(n, o)) return 'e-sync';
  return null;
}

/**
 * The operation would join the grid (busbar through CB and DS) to the generator side (LV breaker closed, generator
 * running) without a synchronism check: closing the CB onto a transformer the generator backfeeds, or closing the LV
 * breaker while both run. The generator runs in parallel with the grid (it synchronises itself when it starts) and keeps
 * feeding the LV board, and through a closed LV breaker the transformer, when the grid side opens (review ilock-r2 N-1);
 * re-joining the two islands needs a synchronism check (reviews ilock-r1 I-1, r2 N-1).
 */
export function joinsLive(n: Lineup, o: Op): boolean {
  if (o.op === 'cb' && o.to === 'closed') return n.ds === 'closed' && n.lv === 'closed' && n.gen;
  if (o.op === 'lv' && o.to === 'closed') return n.gen && n.cb === 'closed' && n.ds === 'closed';
  return false;
}
/** the hazard an allowed operation creates (judged on the state before and after) */
export function hazardOf(n: Lineup, o: Op, m: Lineup): Hazard | null {
  if (o.op === 'ds') {
    if (n.cb === 'closed' && (n.ds === 'closed' || o.to === 'closed')) return o.to === 'earthed' ? 'earth-live' : 'ds-load';
    if (o.to === 'earthed' && txLive({ ...n, ds: n.ds === 'closed' ? 'closed' : 'open' })) return 'earth-live';
    if (n.ds === 'earthed' && (m.door === 'open' || m.cover === 'open')) return 'unearth-access';
  }
  if (o.op === 'cover' && o.to === 'open') return cableLive(n) ? 'cover-live' : n.ds !== 'earthed' ? 'cover-unearthed' : null;
  if (o.op === 'door' && o.to === 'open') return txLive(n) ? 'door-live' : !isolated(n) ? 'door-unearthed' : null;
  if (joinsLive(n, o)) return 'close-unsync';
  if (m.ds === 'earthed' && txLive(m) && !txLive(n)) return 'close-on-earth';
  if (!txLive(n) && txLive(m) && (m.door === 'open' || m.cover === 'open')) return 'energise-access';
  return null;
}

/** Try an operation with the layers fitted. A refused operation never changes the state. */
export function operate(n: Lineup, o: Op, f: Fit): Result {
  if (same(n, o)) return { ok: false, net: n, refused: [{ layer: 'state', why: 'same' }], hazard: null };
  if (o.op === 'key' && !KEY_PLACES[o.key].includes(o.to)) return { ok: false, net: n, refused: [{ layer: 'state', why: 'no-place' }], hazard: null };
  const refused: { layer: Layer; why: Why }[] = [];
  if (f.mech) { const w = mech(n, o); if (w) refused.push({ layer: 'mech', why: w }); }
  if (f.key) { const w = key(n, o, f.spare); if (w) refused.push({ layer: 'key', why: w }); }
  if (f.elec) { const w = elec(n, o, f); if (w) refused.push({ layer: 'elec', why: w }); }
  if (refused.length) return { ok: false, net: n, refused, hazard: null };
  const m = apply(n, o);
  return { ok: true, net: m, refused: [], hazard: hazardOf(n, o, m) };
}

/** every operation the lab offers (the cross-check and the property test walk all of them) */
export const ALL_OPS: Op[] = [
  { op: 'cb', to: 'closed' }, { op: 'cb', to: 'open' },
  { op: 'ds', to: 'closed' }, { op: 'ds', to: 'open' }, { op: 'ds', to: 'earthed' },
  { op: 'cover', to: 'open' }, { op: 'cover', to: 'closed' }, { op: 'door', to: 'open' }, { op: 'door', to: 'closed' },
  { op: 'lv', to: 'closed' }, { op: 'lv', to: 'open' }, { op: 'gen', on: true }, { op: 'gen', on: false },
  ...(['L', 'S'] as KeyId[]).flatMap((k) => KEY_PLACES[k].map((to): Op => ({ op: 'key', key: k, to }))),
];
export const lineupKey = (n: Lineup) => `${n.cb}|${n.ds}|${n.cover}|${n.door}|${n.lv}|${n.gen ? 1 : 0}|${n.keys.L}|${n.keys.S}`;

/** All states reachable from `start` with the layers fitted (allowed operations only), and the hazards met on the way. */
export function reach(start: Lineup, f: Fit, ops: Op[] = ALL_OPS): { states: Lineup[]; hazards: Set<Hazard> } {
  const seen = new Map<string, Lineup>([[lineupKey(start), start]]);
  const queue = [start];
  const hazards = new Set<Hazard>();
  while (queue.length) {
    const n = queue.shift()!;
    for (const o of ops) {
      const r = operate(n, o, f);
      if (!r.ok) continue;
      if (r.hazard) hazards.add(r.hazard);
      const k = lineupKey(r.net);
      if (!seen.has(k)) { seen.set(k, r.net); queue.push(r.net); }
    }
  }
  return { states: [...seen.values()], hazards };
}

// ── reverse-blocking busbar protection: timing (all in ms) ───────────────────────────────────────────────────────

/** the parts of the time a blocking signal needs to reach the incomer relay */
export interface BlockPath {
  /** feeder relay: pick-up (start) time of the element that sends the block */ start: number;
  /** its output contact */ out: number;
  /** the path: a direct wire, an auxiliary relay, or a message on the station network */ path: number;
  /** the incomer relay's binary-input recognition time */ input: number;
}
/** when the block arrives at the incomer, from fault inception */
export const arrival = (b: BlockPath) => b.start + b.out + b.path + b.input;
/** the shortest incomer delay that is still selective: the block must arrive a margin before it expires */
export const minDelay = (b: BlockPath, margin: number) => arrival(b) + margin;
/** the longest signal path a given incomer delay allows */
export const maxPath = (td: number, b: Omit<BlockPath, 'path'>, margin: number) => td - margin - b.start - b.out - b.input;

export type FeederOutcome = 'selective' | 'no-margin' | 'overtrip' | 'backup';
/**
 * A fault on one outgoing feeder. 'selective': the block arrives with the margin to spare, the incomer waits and the
 * feeder clears its own fault. 'no-margin': it arrives before the delay expires but inside the margin (a spread in
 * timing could make it late). 'overtrip': no block in time (late, or the wire is broken): the incomer trips after its
 * short delay and the whole board goes dark. 'backup': the block arrived but the feeder breaker failed to open; the block
 * stays, so only the incomer's slow, time-graded stage clears the fault.
 */
export function feederFault(b: BlockPath, td: number, margin: number, wireOk: boolean, feederCbOk: boolean): FeederOutcome {
  const a = arrival(b);
  if (!wireOk || a > td) return 'overtrip';
  if (!feederCbOk) return 'backup';
  return a + margin <= td ? 'selective' : 'no-margin';
}
/** how long a busbar fault lasts: no feeder sees it, so nothing blocks; the incomer trips after its short delay */
export const busClear = (td: number, cbMs: number) => td + cbMs;

/** the lab's illustrative defaults (A: lab assumption, shaped on a public maker example; docs/labs/ilock.md §0) */
export const PATH_MS = { wire: 0, aux: 10, lan: 4 } as const;
export type PathKind = keyof typeof PATH_MS;
export const DEFAULT_BLOCK = { start: 40, out: 5, input: 10, margin: 20, td: 100, cb: 60, graded: 500 } as const;
