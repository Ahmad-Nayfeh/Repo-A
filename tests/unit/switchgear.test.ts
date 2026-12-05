import { describe, expect, it } from 'vitest';
import {
  apply, energy, getFn, options, pairNet, singleNet, vpis, REFUSAL_KIND,
  type Net, type Op, type RefusalCode, type SwPos,
} from '../../src/engine/switchgear';
import { ISOLATE, RESTORE, act, isolatedState, parseKey, pending, rulesDone, type FieldOp, type FieldState, type Proc } from '../../src/engine/switching';

/** Apply a chain of operations that must all succeed. */
function run(net: Net, ...ops: Op[]): Net {
  for (const o of ops) { const r = apply(net, o); if (!r.ok) throw new Error(`${JSON.stringify(o)} refused: ${r.refusal.code}`); net = r.net; }
  return net;
}
const set = (port: string, to: SwPos): Op => ({ op: 'set', port, to });
const refusal = (net: Net, o: Op): RefusalCode | null => { const r = apply(net, o); return r.ok ? null : r.refusal.code; };

describe('switchgear engine: 3-position switch and interlocks', () => {
  it('starts in service: all closed, ring 1 fed, every cable live, VPIS lit', () => {
    const n = singleNet();
    for (const p of ['A.r1', 'A.t', 'A.r2']) { expect(getFn(n, p)!.sw).toBe('closed'); expect(vpis(n, p)).toEqual([true, true, true]); }
    expect(energy(n).short).toBe(false);
  });

  it('every legal 3-position move: closed ↔ open ↔ earthed', () => {
    let n = singleNet();
    n = run(n, set('A.r2', 'open'));
    expect(vpis(n, 'A.r2')).toEqual([false, false, false]); // nothing feeds the far end in the single-RMU net
    n = run(n, set('A.r2', 'earthed'), set('A.r2', 'open'), set('A.r2', 'closed'));
    expect(getFn(n, 'A.r2')!.sw).toBe('closed');
  });

  it('refuses closed → earthed and earthed → closed directly (through open only)', () => {
    let n = singleNet();
    expect(refusal(n, set('A.r2', 'earthed'))).toBe('through-open');
    n = run(n, set('A.r2', 'open'), set('A.r2', 'earthed'));
    expect(refusal(n, set('A.r2', 'closed'))).toBe('through-open');
  });

  it('a refused operation never changes the state', () => {
    const n = singleNet();
    const before = JSON.stringify(n);
    for (const o of options(n, 'A.r2')) void o;
    apply(n, set('A.r2', 'earthed'));
    expect(JSON.stringify(n)).toBe(before);
  });

  it('cable compartment and test covers open only when the cable is earthed', () => {
    let n = singleNet();
    expect(refusal(n, { op: 'cover', port: 'A.r2', to: 'open' })).toBe('cover-needs-earth');
    expect(refusal(n, { op: 'test', port: 'A.r2', to: 'open' })).toBe('test-needs-earth');
    n = run(n, set('A.r2', 'open'));
    expect(refusal(n, { op: 'cover', port: 'A.r2', to: 'open' })).toBe('cover-needs-earth');
    n = run(n, set('A.r2', 'earthed'), { op: 'cover', port: 'A.r2', to: 'open' }, { op: 'test', port: 'A.r2', to: 'open' });
    expect(getFn(n, 'A.r2')!.cover).toBe('open');
  });

  it('with a cover off the earth cannot be removed and the switch cannot close', () => {
    let n = run(singleNet(), set('A.r2', 'open'), set('A.r2', 'earthed'), { op: 'cover', port: 'A.r2', to: 'open' });
    expect(refusal(n, set('A.r2', 'open'))).toBe('cover-open');
    n = run(n, { op: 'cover', port: 'A.r2', to: 'closed' }, { op: 'test', port: 'A.r2', to: 'open' });
    expect(refusal(n, set('A.r2', 'open'))).toBe('test-open');
    n = run(n, { op: 'test', port: 'A.r2', to: 'closed' }, set('A.r2', 'open'), set('A.r2', 'closed'));
    expect(getFn(n, 'A.r2')!.sw).toBe('closed');
  });

  it('padlocks block the shaft they sit on, and only that one', () => {
    let n = run(singleNet(), set('A.r2', 'open'), { op: 'lock', port: 'A.r2', shaft: 'main', on: true });
    expect(getFn(n, 'A.r2')!.tag).toBe(true);
    expect(refusal(n, set('A.r2', 'closed'))).toBe('locked');
    n = run(n, set('A.r2', 'earthed'), { op: 'lock', port: 'A.r2', shaft: 'earth', on: true });
    expect(refusal(n, set('A.r2', 'open'))).toBe('locked');
    expect(refusal(n, { op: 'lock', port: 'A.r2', shaft: 'earth', on: true })).toBe('same');
    n = run(n, { op: 'lock', port: 'A.r2', shaft: 'earth', on: false }, { op: 'lock', port: 'A.r2', shaft: 'main', on: false });
    expect(getFn(n, 'A.r2')!.tag).toBe(false);
  });

  it('low gas pressure blocks every switching operation (covers and locks still work)', () => {
    let n = run(singleNet('cb'), { op: 'gas', rmu: 'A', ok: false });
    expect(refusal(n, set('A.r1', 'open'))).toBe('gas-low');
    expect(refusal(n, { op: 'cb', port: 'A.t', to: 'open' })).toBe('gas-low');
    n = run(n, { op: 'lock', port: 'A.r1', shaft: 'main', on: true });
    // the 3-position rule is still the more basic reason
    expect(refusal(n, set('A.r1', 'earthed'))).toBe('through-open');
  });

  it('CB tee-off: the disconnector moves only with the circuit-breaker open', () => {
    let n = singleNet('cb');
    expect(refusal(n, set('A.t', 'open'))).toBe('cb-closed');
    n = run(n, { op: 'cb', port: 'A.t', to: 'open' });
    expect(vpis(n, 'A.t')).toEqual([false, false, false]);
    n = run(n, set('A.t', 'open'), set('A.t', 'earthed'));
    expect(refusal(n, { op: 'cb', port: 'A.t', to: 'open' })).toBe('same');
    // closing the CB against an earthed disconnector connects nothing (bus – CB – disconnector – cable)
    n = run(n, { op: 'cb', port: 'A.t', to: 'closed' });
    expect(energy(n).short).toBe(false);
    expect(refusal(n, set('A.t', 'open'))).toBe('cb-closed');
  });

  it('relay trip opens the CB; fault on a dead cable is refused', () => {
    let n = run(singleNet('cb'), { op: 'fault', port: 'A.t' });
    expect(getFn(n, 'A.t')!.cb).toBe('open');
    expect(getFn(n, 'A.t')!.tripped).toBe(true);
    expect(refusal(n, { op: 'fault', port: 'A.t' })).toBe('no-current');
    n = run(n, { op: 'cb', port: 'A.t', to: 'closed' });
    expect(getFn(n, 'A.t')!.tripped).toBe(false);
  });

  it('fuse-switch: one blown fuse opens all three poles; no closing until the fuses are replaced', () => {
    let n = run(singleNet('fuse'), { op: 'fault', port: 'A.t', phase: 1 });
    const t = getFn(n, 'A.t')!;
    expect(t.fuses).toEqual([false, true, false]);
    expect(t.sw).toBe('open');
    expect(t.tripped).toBe(true);
    expect(vpis(n, 'A.t')).toEqual([false, false, false]); // all three phases, not just the blown one
    expect(refusal(n, set('A.t', 'closed'))).toBe('fuse-blown');
    expect(refusal(n, { op: 'replaceFuses', port: 'A.t' })).toBe('cover-closed');
    n = run(n, set('A.t', 'earthed'), { op: 'cover', port: 'A.t', to: 'open' }, { op: 'replaceFuses', port: 'A.t' },
      { op: 'cover', port: 'A.t', to: 'closed' }, set('A.t', 'open'), set('A.t', 'closed'));
    expect(vpis(n, 'A.t')).toEqual([true, true, true]);
  });

  it('kind mismatches are refused with a state reason', () => {
    const n = singleNet('fuse');
    expect(refusal(n, { op: 'cb', port: 'A.t', to: 'open' })).toBe('not-cb');
    expect(refusal(n, { op: 'fault', port: 'A.r1' })).toBe('not-fuse');
    expect(refusal(n, { op: 'replaceFuses', port: 'A.r1' })).toBe('not-fuse');
    expect(refusal(n, set('X.r1', 'open'))).toBe('unknown');
  });

  it('safety: earthing a cable still fed from the far end is refused (the interlock cannot see it)', () => {
    let n = run(pairNet(), set('A.r2', 'open'));
    expect(vpis(n, 'A.r2')).toEqual([true, true, true]); // fed from RMU B
    expect(refusal(n, set('A.r2', 'earthed'))).toBe('earth-live');
    expect(REFUSAL_KIND['earth-live']).toBe('safety');
    n = run(n, set('B.r1', 'open'));
    expect(vpis(n, 'A.r2')).toEqual([false, false, false]);
    n = run(n, set('A.r2', 'earthed'));
    expect(energy(n).earthed.has('B.r1')).toBe(true);
  });

  it('safety: closing onto an earth at the far end is refused', () => {
    const n = run(pairNet(), set('A.r2', 'open'), set('B.r1', 'open'), set('B.r1', 'earthed'));
    expect(refusal(n, set('A.r2', 'closed'))).toBe('close-on-earth');
  });

  it('every refusal code has a kind; illegal options are listed with their reason', () => {
    const n = singleNet('fuse');
    const opts = options(n, 'A.r1');
    const earth = opts.find((o) => o.op.op === 'set' && o.op.to === 'earthed')!;
    expect(earth.result.ok).toBe(false);
    if (!earth.result.ok) { expect(earth.result.refusal.code).toBe('through-open'); expect(earth.result.refusal.kind).toBe('interlock'); }
    expect(options(n, 'A.t').some((o) => o.op.op === 'replaceFuses')).toBe(true);
  });

  it('exhaustive: no reachable state of one unit lets a cover open unless earthed, or the cable be live while earthed', () => {
    const seen = new Set<string>();
    const queue: Net[] = [singleNet('fuse'), singleNet('cb')];
    let checked = 0;
    while (queue.length && checked < 6000) {
      const n = queue.shift()!;
      const key = JSON.stringify(n.rmus);
      if (seen.has(key)) continue;
      seen.add(key); checked++;
      for (const r of n.rmus) for (const f of Object.values(r.fns)) {
        if (f.cover === 'open' || f.test === 'open') expect(f.sw).toBe('earthed');
      }
      expect(energy(n).short).toBe(false);
      for (const p of ['A.r1', 'A.t', 'A.r2']) for (const o of options(n, p)) if (o.result.ok) queue.push(o.result.net);
    }
    expect(seen.size).toBeGreaterThan(100);
  });
});

/** Run a list of keys through a procedure; returns the final state, throwing on the first refusal. */
function steps(p: Proc, s: FieldState, keys: string[]): FieldState {
  for (const k of keys) { const r = act(p, s, parseKey(k)); if (!r.ok) throw new Error(`${k}: ${r.refusal.code}`); s = r.state; }
  return s;
}
const code = (p: Proc, s: FieldState, o: FieldOp | string) => { const r = act(p, s, typeof o === 'string' ? parseKey(o) : o); return r.ok ? null : r.refusal.code; };

describe('switchgear engine: malformed operations (review m-10)', () => {
  it('prototype keys, extra port segments and bad phases are refused as unknown, never thrown', () => {
    const n = singleNet('fuse');
    for (const port of ['A.constructor', 'A.toString', 'A.__proto__', 'A.r1.x', 'A', 'Z.r1']) {
      expect(() => apply(n, { op: 'set', port, to: 'open' })).not.toThrow();
      expect(refusal(n, { op: 'set', port, to: 'open' })).toBe('unknown');
    }
    expect(refusal(n, { op: 'fault', port: 'A.t', phase: 5 as never })).toBe('unknown');
    expect(getFn(n, 'A.t')!.fuses).toHaveLength(3);
  });  it('values outside their set are refused, so the closed → earthed chain through a bogus position is impossible (review m-B)', () => {
    const n = singleNet('cb');
    const bad: Op[] = [
      { op: 'set', port: 'A.r2', to: 'x' as never }, { op: 'cb', port: 'A.t', to: 'x' as never },
      { op: 'cover', port: 'A.r1', to: 'x' as never }, { op: 'test', port: 'A.r1', to: 'x' as never },
      { op: 'lock', port: 'A.r1', shaft: 'x' as never, on: true }, { op: 'lock', port: 'A.r1', shaft: 'main', on: 'yes' as never },
      { op: 'gas', rmu: 'A', ok: 'no' as never },
    ];
    for (const o of bad) expect(refusal(n, o), JSON.stringify(o)).toBe('unknown');
    // the chain from review m-B: closed → 'x' is refused, so closed → earthed still needs open first
    expect(getFn(n, 'A.r2')!.sw).toBe('closed');
    expect(refusal(n, { op: 'set', port: 'A.r2', to: 'earthed' })).toBe('through-open');
  });
});

describe('field procedures: isolate and restore a ring section', () => {
  it('the correct isolation completes and ticks all five rules', () => {
    let s = ISOLATE.start();
    expect(rulesDone(ISOLATE, s)).toEqual([]);
    s = steps(ISOLATE, s, ['A.r2:set:open', 'B.r1:set:open', 'B.r1:lock:main', 'A.r2:lock:main']); // any order within a step
    expect(rulesDone(ISOLATE, s)).toEqual([1, 2]);
    const r = act(ISOLATE, s, parseKey('A.r2:vpis'));
    expect(r.ok && r.reading).toEqual({ key: 'A.r2:vpis', live: false });
    s = isolatedState();
    expect(s.step).toBe(ISOLATE.steps.length);
    expect(rulesDone(ISOLATE, s)).toEqual([1, 2, 3, 4, 5]);
    expect(s.permit).toBe('issued');
    expect(getFn(s.net, 'A.r2')!.cover).toBe('open');
    expect(code(ISOLATE, s, 'prove')).toBe('done');
  });

  it('wrong switch, wrong order and missing checks are refused with the danger', () => {
    const s0 = ISOLATE.start();
    expect(code(ISOLATE, s0, 'A.r1:set:open')).toBe('wrong-switch');
    expect(code(ISOLATE, s0, 'B.t:cb:open')).toBe('wrong-switch');
    expect(code(ISOLATE, s0, 'A.r2:lock:main')).toBe('lock-before-open');
    expect(code(ISOLATE, s0, 'A.r2:vpis')).toBe('not-isolated');
    expect(code(ISOLATE, s0, 'A.r2:set:earthed')).toBe('through-open'); // the interlock answers first
    let s = steps(ISOLATE, s0, ['A.r2:set:open']);
    expect(code(ISOLATE, s, 'A.r2:set:earthed')).toBe('earth-live'); // B still feeds the section
    s = steps(ISOLATE, s, ['B.r1:set:open']);
    expect(code(ISOLATE, s, 'A.r2:set:earthed')).toBe('not-isolated'); // not yet locked
    expect(code(ISOLATE, s, 'A.r2:set:closed')).toBe('undo');
    s = steps(ISOLATE, s, ['A.r2:lock:main', 'B.r1:lock:main']);
    expect(code(ISOLATE, s, 'A.r2:set:earthed')).toBe('earth-unverified');
    expect(code(ISOLATE, s, 'A.r2:detect')).toBe('unproved');
    expect(code(ISOLATE, s, 'A.r2:cover:open')).toBe('cover-needs-earth');
    s = steps(ISOLATE, s, ['A.r2:vpis', 'B.r1:vpis', 'prove', 'A.r2:detect', 'B.r1:detect']);
    expect(code(ISOLATE, s, 'A.r2:set:earthed')).toBe('prove-after');
    s = steps(ISOLATE, s, ['prove', 'A.r2:set:earthed']);
    expect(code(ISOLATE, s, { op: 'screen', rmu: 'A', on: true })).toBe('not-earthed');
    expect(code(ISOLATE, s, 'B.r1:lock:earth')).toBe('lock-before-earth');
    s = steps(ISOLATE, s, ['A.r2:lock:earth', 'B.r1:set:earthed', 'B.r1:lock:earth']);
    expect(code(ISOLATE, s, 'permit')).toBe('no-screen');
    expect(code(ISOLATE, s, 'A.r2:unlock:earth')).toBe('undo');
    // the cable compartment is opened only under the permit, as the first act of the work (review RMU-I5)
    s = steps(ISOLATE, s, ['A:screen', 'B:screen']);
    expect(code(ISOLATE, s, 'A.r2:cover:open')).toBe('permit-first');
    s = steps(ISOLATE, s, ['permit']);
    expect(s.permit).toBe('issued');
    expect(getFn(s.net, 'A.r2')!.cover).toBe('closed');
    s = steps(ISOLATE, s, ['A.r2:cover:open']);
    expect(s.step).toBe(ISOLATE.steps.length);
  });

  it('permit comes before access, and access is the last step of the isolation', () => {
    const ids = ISOLATE.steps.map((x) => x.id);
    expect(ids.indexOf('permit')).toBeLessThan(ids.indexOf('access'));
    expect(ids.at(-1)).toBe('access');
    const rids = RESTORE.steps.map((x) => x.id);
    expect(rids.slice(0, 2)).toEqual(['cover', 'clear']);
  });

  it('a refused action leaves the procedure state unchanged', () => {
    const s = ISOLATE.start();
    const before = JSON.stringify(s);
    act(ISOLATE, s, parseKey('A.r1:set:open'));
    act(ISOLATE, s, parseKey('A.r2:set:earthed'));
    expect(JSON.stringify(s)).toBe(before);
    expect(pending(ISOLATE, s)).toEqual(['A.r2:set:open', 'B.r1:set:open', 'A.r2:lock:main', 'B.r1:lock:main']);
  });

  it('restore: cover on under the permit, then the permit cleared, earths off before closing, phasing before the ring closes', () => {
    let s = RESTORE.start();
    expect(code(RESTORE, s, 'A.r2:unlock:earth')).toBe('permit-open');
    expect(code(RESTORE, s, { op: 'screen', rmu: 'A', on: false })).toBe('permit-open');
    expect(code(RESTORE, s, 'clear')).toBe('cover-first');
    s = steps(RESTORE, s, ['A.r2:cover:closed']);
    expect(code(RESTORE, s, 'A.r2:unlock:earth')).toBe('permit-open');
    s = steps(RESTORE, s, ['clear', 'A:unscreen', 'B:unscreen', 'A.r2:unlock:earth']);
    expect(code(RESTORE, s, 'B.r1:set:open')).toBe('locked'); // the padlock is still on B's earthing shaft
    s = steps(RESTORE, s, ['A.r2:set:open']);
    expect(code(RESTORE, s, 'A.r2:set:closed')).toBe('locked'); // the main-shaft padlock is still on
    s = steps(RESTORE, s, ['B.r1:unlock:earth', 'B.r1:set:open', 'A.r2:unlock:main', 'B.r1:unlock:main']);
    expect(code(RESTORE, s, 'B.r1:phase')).toBe('close-order');
    expect(code(RESTORE, s, 'B.r1:set:closed')).toBe('close-order');
    s = steps(RESTORE, s, ['A.r2:set:closed']);
    expect(code(RESTORE, s, 'B.r1:set:closed')).toBe('phase-first');
    s = steps(RESTORE, s, ['B.r1:phase', 'B.r1:set:closed']);
    expect(s.step).toBe(RESTORE.steps.length);
    for (const p of ['A.r2', 'B.r1']) expect(getFn(s.net, p)!.sw).toBe('closed');
    expect(rulesDone(RESTORE, s)).toEqual([1, 2, 4, 5]);
  });

  it('restore: closing with an earth still on at the far end is refused by the switchgear', () => {
    let s = steps(RESTORE, RESTORE.start(), ['A.r2:cover:closed', 'clear', 'A:unscreen', 'B:unscreen', 'A.r2:unlock:earth', 'A.r2:set:open']);
    // A is open and unearthed; B is still earthed and locked: the section is earthed
    s = { ...s, net: (() => { const r = apply(s.net, { op: 'lock', port: 'A.r2', shaft: 'main', on: false }); return r.ok ? r.net : s.net; })() };
    expect(code(RESTORE, s, 'A.r2:set:closed')).toBe('close-on-earth');
  });
});
