import { apply, energy, getFn, opKey, pairNet, splitPort, type Net, type Op, type Port, type Refusal } from './switchgear';

/**
 * Guided field procedures «الميدان» on two generic RMUs (research/EXPANSION §2 item 3). GENERIC TRAINING ONLY:
 * it never replaces the employer's safety rules, switching schedules, permits and authorised persons.
 *
 * Sources (public): the five safety rules of EN 50110-1 as described in secondary sources (research/07 §3.3; DEHN,
 * SEW, DGUV summaries); a UK DNO's published operational safety manual for the order of a switching schedule:
 * all isolation before any earth, earths before the safety document, the reverse order on restoration, one item per
 * operation, phasing before closing a ring, and VPIS lamps are an indication and not proof of dead (research/07 §3.1,
 * §3.6, §3.7); IEC 62271-200 / SEC 32-SDMS-01 interlocks through the switchgear engine (./switchgear.ts).
 *
 * The scenario: a cable section joins RMU A (ring 2) to RMU B (ring 1). Control has closed the normally-open point,
 * so the section is fed from both ends. Work: replace the cable termination at RMU A, ring 2.
 *
 * Roles (review RMU-I5, D-060): the learner plays the authorised person who carries out the approved switching
 * schedule under the operator's rules. In the practice followed (research/07 §3.1–3.2) the same senior authorised
 * person issues the permit to the person in charge of the work once isolation and earths are confirmed. Opening the
 * cable compartment is the first act of the work UNDER the permit, so `access` comes after `permit`; on restoration
 * the cover is refitted as the last act of the work, before the permit is cleared.
 *
 * Every learner action goes through `act()`: the switchgear engine first (an interlock or safety refusal names the
 * physical reason), then the procedure (an action that is legal for the switchgear but wrong now is refused with the
 * danger it would create). A refused action never changes anything. Pure and deterministic.
 */

export type Rule = 1 | 2 | 3 | 4 | 5;

export type FieldOp =
  | Op
  /** read the VPIS lamps of a unit (indication only) */
  | { op: 'vpis'; port: Port }
  /** prove the voltage detector on a known live source (RMU A ring 1's test interface) */
  | { op: 'prove' }
  /** test for absence of voltage at a unit's test interface with the detector */
  | { op: 'detect'; port: Port }
  /** phase comparison across an open ring switch before closing it */
  | { op: 'phase'; port: Port }
  /** caution notices / barriers on the live functional units next to the work (rule 5) */
  | { op: 'screen'; rmu: string; on: boolean }
  /** issue the permit-to-work to the person in charge of the work (isolation, earths and screens confirmed) */
  | { op: 'permit' }
  /** work done: the person in charge clears the permit (party withdrawn, tools and extra earths removed); it is cancelled */
  | { op: 'clear' };

export function fieldKey(o: FieldOp): string {
  switch (o.op) {
    case 'vpis': return `${o.port}:vpis`;
    case 'prove': return 'prove';
    case 'detect': return `${o.port}:detect`;
    case 'phase': return `${o.port}:phase`;
    case 'screen': return `${o.rmu}:${o.on ? 'screen' : 'unscreen'}`;
    case 'permit': return 'permit';
    case 'clear': return 'clear';
    default: return opKey(o);
  }
}

export interface StepOp { key: string; rule: Rule | null }
export interface Step {
  id: string;
  /** operations of the step, each with the safety rule it carries out (EN 50110-1 numbering; null = handover);
   *  any order within the step, subject to each operation's own precondition (see `pre`) */
  ops: StepOp[];
}

export type ProcId = 'isolate' | 'restore';

export interface Proc { id: ProcId; steps: Step[]; start: () => FieldState }

export interface FieldState {
  net: Net;
  /** index of the current step */
  step: number;
  /** operation keys done in the current step */
  done: string[];
  /** times the detector was proved on a known live source (before and after the tests) */
  proved: number;
  screens: string[];
  permit: 'none' | 'issued' | 'cleared';
  /** ports tested dead with a proved detector */
  tested: string[];
  phased: string[];
  /** result of the last reading (vpis / detect / phase), for the live region */
  reading: { key: string; live: boolean } | null;
}

const S = (id: string, rule: Rule | null, ...keys: string[]): Step => ({ id, ops: keys.map((key) => ({ key, rule })) });
const join = (id: string, ...parts: Step[]): Step => ({ id, ops: parts.flatMap((x) => x.ops) });

export const ISOLATE: Proc = {
  id: 'isolate',
  start: () => ({ net: pairNet(), step: 0, done: [], proved: 0, screens: [], permit: 'none', tested: [], phased: [], reading: null }),
  steps: [
    join('isolate', S('', 1, 'A.r2:set:open', 'B.r1:set:open'), S('', 2, 'A.r2:lock:main', 'B.r1:lock:main')),
    S('vpis', 3, 'A.r2:vpis', 'B.r1:vpis'),
    S('prove1', 3, 'prove'),
    S('detect', 3, 'A.r2:detect', 'B.r1:detect'),
    S('prove2', 3, 'prove'),
    S('earth', 4, 'A.r2:set:earthed', 'B.r1:set:earthed', 'A.r2:lock:earth', 'B.r1:lock:earth'),
    S('screen', 5, 'A:screen', 'B:screen'),
    S('permit', null, 'permit'),
    S('access', null, 'A.r2:cover:open'), // the working party's first act under the permit
  ],
};

/** The state at the end of the isolation: both ends open, locked, earthed and locked earthed, screens on, permit issued, cover off. */
export function isolatedState(): FieldState {
  let s = ISOLATE.start();
  for (const st of ISOLATE.steps) for (const { key } of st.ops) { const r = act(ISOLATE, s, parseKey(key)); if (!r.ok) throw new Error(`isolate step ${key}: ${r.refusal.code}`); s = r.state; }
  return s;
}

export const RESTORE: Proc = {
  id: 'restore',
  start: () => ({ ...isolatedState(), step: 0, done: [], proved: 0, tested: [], phased: [], reading: null }),
  steps: [
    S('cover', null, 'A.r2:cover:closed'), // the working party's last act under the permit
    S('clear', null, 'clear'),
    S('unscreen', 5, 'A:unscreen', 'B:unscreen'),
    S('unearth', 4, 'A.r2:unlock:earth', 'B.r1:unlock:earth', 'A.r2:set:open', 'B.r1:set:open'),
    S('unlock', 2, 'A.r2:unlock:main', 'B.r1:unlock:main'),
    S('closeA', 1, 'A.r2:set:closed'),
    S('phase', 1, 'B.r1:phase'),
    S('closeB', 1, 'B.r1:set:closed'),
  ],
};

export const PROCS: Record<ProcId, Proc> = { isolate: ISOLATE, restore: RESTORE };

/** Parse an operation key back into an operation (procedure tables are written as keys). */
export function parseKey(k: string): FieldOp {
  if (k === 'prove' || k === 'permit' || k === 'clear') return { op: k };
  const [a = '', b = '', c = ''] = k.split(':');
  if (b === 'screen' || b === 'unscreen') return { op: 'screen', rmu: a, on: b === 'screen' };
  if (b === 'vpis' || b === 'detect' || b === 'phase') return { op: b, port: a };
  if (b === 'set') return { op: 'set', port: a, to: c as 'closed' | 'open' | 'earthed' };
  if (b === 'cover' || b === 'test') return { op: b, port: a, to: c as 'closed' | 'open' };
  if (b === 'cb') return { op: 'cb', port: a, to: c as 'closed' | 'open' };
  if (b === 'lock' || b === 'unlock') return { op: 'lock', port: a, shaft: c as 'main' | 'earth', on: b === 'lock' };
  return { op: 'fault', port: a };
}

/** Procedure-level refusal codes (the danger each wrong order would create). */
export type ProcCode =
  | 'wrong-switch'      // a switch that does not bound the work section: cuts customers, isolates nothing
  | 'lock-before-open'  // the padlock goes on an OPEN switch (locked open), never on a closed one
  | 'lock-before-earth' // the earthing shaft is locked once the earth is ON (locked earthed)
  | 'not-isolated'      // a check, an earth or a screen before both ends are open and secured
  | 'unproved'          // detector used before it was proved on a known live source
  | 'earth-unverified'  // earthing before absence of voltage is verified (rule 3 before rule 4)
  | 'prove-after'       // the detector must be proved again after the tests, before earthing
  | 'not-earthed'       // screens, access or permit before both earths are on and locked
  | 'no-screen'         // access or permit before the adjacent live parts are screened (rule 5)
  | 'permit-first'      // the cable compartment is opened only under the permit, as part of the work
  | 'permit-open'       // removing earths, locks or screens while the permit is still open (people may be working)
  | 'cover-first'       // the cable cover goes back on (end of the work) before the permit is cleared and any earth comes off
  | 'undo'              // reverses a safety measure in the middle of the isolation
  | 'phase-first'       // closing the ring before the phasing check
  | 'close-order'       // energise the section from A first, check phasing at B, then close B
  | 'done'              // the procedure is complete
  | 'order';            // any other step out of order

export type ActResult =
  | { ok: true; state: FieldState; complete: boolean; stepDone: boolean; reading?: { key: string; live: boolean } }
  | { ok: false; refusal: Refusal | { code: ProcCode; kind: 'procedure' } };

const procRefuse = (code: ProcCode): ActResult => ({ ok: false, refusal: { code, kind: 'procedure' } });

/** The section's two ends: every switching operation of both procedures is on one of them. */
const ENDS = ['A.r2', 'B.r1'];
const isReversal = (o: FieldOp) => (o.op === 'set' && o.to !== 'earthed') || (o.op === 'lock' && !o.on) || (o.op === 'screen' && !o.on) || ((o.op === 'cover' || o.op === 'test') && o.to === 'closed');

/** Precondition of an operation that is otherwise expected in the current step. */
function pre(s: FieldState, o: FieldOp): ProcCode | null {
  if (o.op === 'lock' && o.on && o.shaft === 'main' && getFn(s.net, o.port)?.sw !== 'open') return 'lock-before-open';
  if (o.op === 'lock' && o.on && o.shaft === 'earth' && getFn(s.net, o.port)?.sw !== 'earthed') return 'lock-before-earth';
  return null;
}

/** Why an action that the switchgear allows is wrong at this point of the procedure. */
function danger(p: Proc, s: FieldState, o: FieldOp): ProcCode {
  const at = (id: string) => p.steps.findIndex((x) => x.id === id);
  const port = 'port' in o ? o.port : null;
  const switching = o.op === 'set' || o.op === 'lock' || o.op === 'cover' || o.op === 'test' || o.op === 'cb' || o.op === 'fault' || o.op === 'replaceFuses';
  if (port && switching && !ENDS.includes(port)) return 'wrong-switch';
  const own = pre(s, o); if (own) return own;
  if (p.id === 'isolate') {
    if (isReversal(o)) return 'undo';
    const isolated = s.step > at('isolate');
    if (o.op === 'set' && o.to === 'earthed') return !isolated ? 'not-isolated' : s.step === at('prove2') ? 'prove-after' : s.step < at('earth') ? 'earth-unverified' : 'order';
    if (o.op === 'vpis' || o.op === 'detect' || o.op === 'prove') {
      if (!isolated) return 'not-isolated';
      if (o.op === 'detect' && s.proved === 0) return 'unproved';
      return 'order';
    }
    if (o.op === 'lock' && o.shaft === 'earth') return 'lock-before-earth';
    if (o.op === 'screen' || o.op === 'permit' || (o.op === 'cover' && o.to === 'open')) {
      if (!isolated) return 'not-isolated';
      if (s.step <= at('earth')) return 'not-earthed';
      if (s.step <= at('screen')) return 'no-screen';
      if (o.op === 'cover' && s.step <= at('permit')) return 'permit-first';
    }
    return 'order';
  }
  // restore
  if (o.op === 'clear' && s.step <= at('cover')) return 'cover-first';
  if (s.permit !== 'cleared' && (switching || o.op === 'screen')) return 'permit-open';
  if (o.op === 'set' && o.to === 'closed') return o.port === 'B.r1' && s.step > at('closeA') ? 'phase-first' : 'close-order';
  if (o.op === 'phase') return 'close-order';
  return 'order';
}

/** Take one learner action. */
export function act(p: Proc, s: FieldState, o: FieldOp): ActResult {
  const step = p.steps[s.step];
  if (!step) return procRefuse('done');
  const k = fieldKey(o);
  const expected = step.ops.some((x) => x.key === k) && !s.done.includes(k) && !pre(s, o);
  const base: FieldState = { ...s, reading: null };

  // switchgear operations: the engine judges the physics and the interlocks first
  let next: FieldState;
  let reading: { key: string; live: boolean } | undefined;
  switch (o.op) {
    case 'vpis': case 'detect': case 'phase': {
      const live = energy(s.net).live.has(o.port);
      if (!expected) return procRefuse(danger(p, s, o));
      if (o.op === 'detect' && s.proved === 0) return procRefuse('unproved');
      reading = { key: k, live };
      if (o.op === 'phase' && !(live && energy(s.net).live.has(`${splitPort(o.port).rmu}.bus`))) return procRefuse('close-order');
      next = { ...base, reading, tested: o.op === 'detect' ? [...s.tested, o.port] : s.tested, phased: o.op === 'phase' ? [...s.phased, o.port] : s.phased };
      break;
    }
    case 'prove': {
      if (!expected) return procRefuse(danger(p, s, o));
      if (!energy(s.net).live.has('A.r1')) return procRefuse('order');
      next = { ...base, proved: s.proved + 1, reading: { key: k, live: true } };
      reading = next.reading!;
      break;
    }
    case 'screen': {
      if (!expected) return procRefuse(danger(p, s, o));
      next = { ...base, screens: o.on ? [...s.screens, o.rmu] : s.screens.filter((x) => x !== o.rmu) };
      break;
    }
    case 'permit': {
      if (!expected) return procRefuse(danger(p, s, o));
      next = { ...base, permit: 'issued' };
      break;
    }
    case 'clear': {
      if (!expected) return procRefuse(s.permit === 'cleared' ? 'order' : danger(p, s, o));
      next = { ...base, permit: 'cleared' };
      break;
    }
    default: {
      const r = apply(s.net, o);
      if (!r.ok) return { ok: false, refusal: r.refusal };
      if (!expected) return procRefuse(danger(p, s, o));
      next = { ...base, net: r.net };
    }
  }
  const done = [...s.done, k];
  const stepDone = step.ops.every((x) => done.includes(x.key));
  next = stepDone ? { ...next, step: s.step + 1, done: [] } : { ...next, done };
  return { ok: true, state: next, complete: next.step >= p.steps.length, stepDone, reading };
}

/** Rules whose operations are all done so far (the five-rules checklist). */
export function rulesDone(p: Proc, s: FieldState): Rule[] {
  const out: Rule[] = [];
  for (const r of [1, 2, 3, 4, 5] as Rule[]) {
    let any = false, all = true;
    p.steps.forEach((st, i) => st.ops.forEach((x) => {
      if (x.rule !== r) return;
      any = true;
      if (!(i < s.step || (i === s.step && s.done.includes(x.key)))) all = false;
    }));
    if (any && all) out.push(r);
  }
  return out;
}

/** The operation keys still to do in the current step (the UI's "next" hint). */
export function pending(p: Proc, s: FieldState): string[] {
  const st = p.steps[s.step]; return st ? st.ops.map((x) => x.key).filter((k) => !s.done.includes(k)) : [];
}
