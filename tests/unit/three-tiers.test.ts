import { describe, expect, it } from 'vitest';
import { dprCap, pickTier, probeVerdict, tierFromGpu } from '../../src/three/tiers';
import { blackoutLevel, beacon, faultPulse, flashHz, FLICKER_HZ, maxFlashesPerSecond } from '../../src/three/anim';

const f = (renderer: string, mobile = false, maxTexture = 16384) => ({ renderer, mobile, maxTexture });

describe('3D quality tiers by GPU (D-051)', () => {
  it('software rasterisers and weak mobile GPUs are low', () => {
    for (const r of ['ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)', 'llvmpipe (LLVM 15.0.7, 256 bits)',
      'Adreno (TM) 506', 'Adreno (TM) 418', 'Mali-T880', 'Mali-450 MP', 'PowerVR Rogue GE8320', 'Mali-G51'])
      expect(tierFromGpu(f(r, true, 8192)), r).toBe('low');
  });
  it('mid-range phones are medium, strong phones and desktops high', () => {
    expect(tierFromGpu(f('Adreno (TM) 610', true, 8192))).toBe('medium');
    expect(tierFromGpu(f('Mali-G57 MC2', true, 8192))).toBe('medium');
    expect(tierFromGpu(f('Adreno (TM) 740', true, 16384))).toBe('high');
    expect(tierFromGpu(f('Mali-G710 MC10', true, 16384))).toBe('high');
    expect(tierFromGpu(f('Apple GPU', true, 16384))).toBe('high');
    expect(tierFromGpu(f('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)'))).toBe('high');
    expect(tierFromGpu(f('ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0, D3D11)'))).toBe('high');
  });
  it('a small max texture size caps the tier', () => {
    expect(tierFromGpu(f('Adreno (TM) 740', true, 2048))).toBe('low');
    expect(tierFromGpu(f('Adreno (TM) 740', true, 4096))).toBe('medium');
  });
  it('width plays no part; the player override wins; junk overrides are ignored', () => {
    expect(pickTier('low', f('Apple GPU'))).toBe('low');
    expect(pickTier('medium', f('SwiftShader'))).toBe('medium');
    expect(pickTier('ultra', f('Apple GPU'))).toBe('high');
    expect(pickTier(null, f('Mali-T720', true))).toBe('low');
  });
  it('DPR ≤ 1.5 on phones, ≤ 2 only for high on desktops', () => {
    expect(dprCap('high', true)).toBe(1.5);
    expect(dprCap('medium', false)).toBe(1.5);
    expect(dprCap('high', false)).toBe(2);
    expect(dprCap('low', false)).toBe(1);
  });
  it('the probe only ever lowers the tier, by the median frame', () => {
    expect(probeVerdict('high', [80, 20, 22])).toBe('high');
    expect(probeVerdict('high', [50, 60, 20])).toBe('medium');
    expect(probeVerdict('medium', [90, 90, 90])).toBe('low');
    expect(probeVerdict('low', [200, 200, 200])).toBe('low');
    expect(probeVerdict('medium', [])).toBe('medium');
  });
});

describe('photosensitivity: blackout flicker ≤ 3 flashes per second (WCAG 2.3.1)', () => {
  const fade = (reduced: boolean, hz?: number) => {
    const out: { t: number; v: number }[] = [];
    let level = 1;
    for (let t = 0; t < 2; t += 1 / 240) { // a 240 Hz display, the fade as in the city loop
      level = Math.max(0, level - (1 / 240) * 1.6);
      const v = hz ? (level > 0.15 ? level * (0.75 + 0.25 * Math.sin(t * 2 * Math.PI * hz)) : level) : blackoutLevel(level, 0, t, reduced);
      out.push({ t, v });
    }
    return out;
  };
  it('the old 6.4 Hz flicker fails the counter (the check can see it)', () => {
    expect(maxFlashesPerSecond(fade(false, 40 / (2 * Math.PI)))).toBeGreaterThan(3);
    expect(flashHz(fade(false, 40 / (2 * Math.PI)))).toBeGreaterThan(6);
  });
  it('sampled at 20 Hz of animation time (as in the e2e trace), 6.4 Hz still reads above 3 and 2.5 Hz below', () => {
    const at20 = (hz?: number) => fade(false, hz).filter((_, i) => i % 12 === 0);
    expect(flashHz(at20(40 / (2 * Math.PI)))).toBeGreaterThan(3);
    expect(flashHz(at20())).toBeLessThanOrEqual(3);
    // the trace recorded from the old build in the browser (SwiftShader, one group of #/play?s=6)
    const old = [[0.026, 1], [0.076, 0.712], [0.126, 0.432], [0.176, 0.702], [0.226, 0.572], [0.276, 0.3], [0.326, 0.451], [0.376, 0.397], [0.426, 0.182], [0.476, 0.224], [0.526, 0.19], [0.576, 0.12], [0.626, 0.04], [0.676, 0]];
    expect(flashHz(old.map(([t, v]) => ({ t: t!, v: v! })))).toBeGreaterThan(6);
    expect(maxFlashesPerSecond(old.map(([t, v]) => ({ t: t!, v: v! })))).toBeLessThanOrEqual(3); // why the count alone is not enough
  });
  it('the new flicker stays at or below 3', () => {
    expect(FLICKER_HZ).toBeLessThanOrEqual(3);
    expect(maxFlashesPerSecond(fade(false))).toBeLessThanOrEqual(3);
    expect(flashHz(fade(false))).toBeLessThanOrEqual(3);
  });
  it('no flicker at all under reduced motion; pulse and beacon steady', () => {
    expect(maxFlashesPerSecond(fade(true))).toBe(0);
    expect(new Set([0, 0.1, 0.33, 0.7].map((t) => faultPulse(t, true))).size).toBe(1);
    expect(new Set([0, 0.1, 0.33, 0.7].map((t) => beacon(t, true))).size).toBe(1);
  });
  it('beacon and fault pulse are under 3 Hz', () => {
    const s = (fn: (t: number) => number) => Array.from({ length: 2400 }, (_, i) => ({ t: i / 240, v: fn(i / 240) }));
    expect(maxFlashesPerSecond(s((t) => beacon(t, false)))).toBeLessThanOrEqual(3);
    expect(maxFlashesPerSecond(s((t) => faultPulse(t, false)))).toBeLessThanOrEqual(3);
  });
});
