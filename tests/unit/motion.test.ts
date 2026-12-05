import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveMotion } from '../../src/ui/motion';

describe('motion setting (D-074)', () => {
  it('resolves device / reduce / full against the OS preference', () => {
    expect(resolveMotion('device', false)).toBe(false);
    expect(resolveMotion('device', true)).toBe(true);
    expect(resolveMotion('reduce', false)).toBe(true);
    expect(resolveMotion('reduce', true)).toBe(true);
    expect(resolveMotion('full', false)).toBe(false);
    expect(resolveMotion('full', true)).toBe(false);
  });

  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  it('reads gs.motion (absent = device), sets the root attribute, stores and notifies live', async () => {
    const kv = new Map<string, string>();
    let os = true;
    const mqListeners: (() => void)[] = [];
    vi.stubGlobal('localStorage', { getItem: (k: string) => kv.get(k) ?? null, setItem: (k: string, v: string) => kv.set(k, v), removeItem: (k: string) => kv.delete(k) });
    vi.stubGlobal('matchMedia', () => ({ get matches() { return os; }, addEventListener: (_: string, f: () => void) => mqListeners.push(f) }));
    const root = { dataset: {} as Record<string, string> };
    vi.stubGlobal('document', { documentElement: root });
    const m = await import('../../src/ui/motion');
    expect(m.motionPref()).toBe('device');
    m.initMotion();
    expect(m.reducedMotion()).toBe(true);
    expect(root.dataset.motion).toBe('reduce');
    let calls = 0;
    const off = m.onMotionChange(() => calls++);
    m.setMotionPref('full');
    expect(kv.get('gs.motion')).toBe('full');
    expect(m.reducedMotion()).toBe(false);
    expect(root.dataset.motion).toBe('full');
    m.setMotionPref('device');
    expect(kv.has('gs.motion')).toBe(false);
    os = false; mqListeners.forEach((f) => f()); // the OS changes while following the device
    expect(root.dataset.motion).toBe('full');
    expect(calls).toBe(3);
    off();
    m.setMotionPref('reduce');
    expect(calls).toBe(3);
    expect(root.dataset.motion).toBe('reduce');
  });

  it('a stored gs.motion is read at start; junk counts as device', async () => {
    vi.stubGlobal('localStorage', { getItem: () => 'reduce' });
    expect((await import('../../src/ui/motion')).motionPref()).toBe('reduce');
    vi.resetModules();
    vi.stubGlobal('localStorage', { getItem: () => 'fast' });
    expect((await import('../../src/ui/motion')).motionPref()).toBe('device');
  });
});
