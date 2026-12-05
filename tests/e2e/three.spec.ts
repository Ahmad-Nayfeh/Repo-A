import { test, expect, type Page } from '@playwright/test';
import { flashHz, maxFlashesPerSecond } from '../../src/three/anim';

/**
 * 3D gates (D-051, D-052): the city renders under SwiftShader, the on-demand loop goes idle and wakes on input,
 * the blackout flicker stays at or under 3 flashes per second (none under reduced motion), and dispose() returns
 * renderer.info.memory to zero. Headless Chromium draws WebGL through SwiftShader (slow: about 1 frame per second),
 * so assertions use animation time and frame counts, never wall-clock frame rates.
 */
interface City {
  frames: number; tier: string; reduced: boolean; disposed: boolean;
  stage: { idle: boolean };
  renderer: { info: { memory: { geometries: number; textures: number } } };
  levels(): number[]; dispose(): void; focus(id: string, close?: boolean): void;
}
type W = Window & { __city?: City; __old?: City; __cityTrace?: { t: number; lv: number[] }[] };

async function open3d(page: Page, o: { q3d?: string; trace?: boolean; url?: string } = {}) {
  await page.setViewportSize({ width: 640, height: 560 }); // fewer pixels: faster software frames
  await page.addInitScript((o) => {
    localStorage.setItem('gs.view', '3d'); localStorage.setItem('gs.viewV3', '1'); localStorage.setItem('gs.lang', 'en');
    if (o.q3d) localStorage.setItem('gs.q3d', o.q3d);
    if (o.trace) (window as W).__cityTrace = [];
  }, o);
  await page.goto(o.url ?? '/#/play?s=6');
  const hasGl = await page.evaluate(() => { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); });
  test.skip(!hasGl, 'no WebGL 2 in this browser');
  await page.waitForFunction(() => !!(window as W).__city, null, { timeout: 60_000 });
}
const idle = (page: Page, timeout = 90_000) => page.waitForFunction(() => { const c = (window as W).__city!; return c.stage.idle && c.frames > 0; }, null, { timeout, polling: 250 });
const frames = (page: Page) => page.evaluate(() => (window as W).__city!.frames);

test.describe('3D city', () => {
  test.setTimeout(180_000);

  test('renders under SwiftShader at the tier the GPU gets; text alternative and keyboard label present', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() !== 'log' && m.type() !== 'info' && m.text().startsWith('THREE.')) errors.push(m.text()); }); // no three.js warnings (shader errors, deprecations)
    await open3d(page);
    await idle(page);
    // automatic tier: a software rasteriser is the low tier (width plays no part)
    expect(await page.evaluate(() => (window as W).__city!.tier)).toBe('low');
    const shot = await page.locator('.city3d canvas').screenshot();
    expect(shot.length, 'a drawn city compresses far worse than a blank canvas').toBeGreaterThan(20_000);
    await expect(page.locator('.city3d canvas')).toHaveAttribute('role', 'application');
    await expect(page.locator('.city3d canvas')).toHaveAttribute('tabindex', '0');
    const rows = await page.locator('.city3d table.c3-alt tbody tr').count();
    expect(rows).toBe(await page.locator('.c3-label').count());
    await expect(page.locator('.city3d [aria-live=polite]')).toHaveCount(1);
    expect(errors).toEqual([]);
  });

  test('the loop goes idle when nothing changes, wakes on a key, and settles again', async ({ page }) => {
    await open3d(page);
    await idle(page);
    const a = await frames(page);
    await page.waitForTimeout(1000);
    expect(await frames(page) - a, 'frames drawn in 1 s with nothing changing').toBe(0);
    await page.locator('.city3d canvas').focus();
    await page.keyboard.press('ArrowLeft'); // keyboard orbit: one step, then idle again
    await page.waitForFunction((a) => (window as W).__city!.frames > a, a, { timeout: 30_000 });
    await idle(page);
    const b = await frames(page);
    await page.waitForTimeout(1000);
    expect(await frames(page) - b).toBe(0);
  });

  test('high tier with reduced motion: no ambient motion, camera flight cuts, idle at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open3d(page, { q3d: 'high' });
    expect(await page.evaluate(() => (window as W).__city!.reduced)).toBe(true);
    await idle(page);
    const a = await frames(page);
    await page.evaluate(() => (window as W).__city!.focus('R1-2', true));
    await idle(page);
    // a cut is one or two frames; a 0.9 s flight would need many
    expect(await frames(page) - a).toBeLessThanOrEqual(3);
    const b = await frames(page);
    await page.waitForTimeout(1000);
    expect(await frames(page) - b).toBe(0);
  });

  test('blackout flicker: at most 3 flashes per second of animation time (count and frequency)', async ({ page }) => {
    await open3d(page, { trace: true });
    await idle(page, 150_000); // the fade of the tripped feeders is over
    const trace = await page.evaluate(() => (window as W).__cityTrace!);
    const groups = trace[0]!.lv.length;
    let faded = 0, worst = 0;
    for (let g = 0; g < groups; g++) {
      const s = trace.map((x) => ({ t: x.t, v: x.lv[g]! }));
      if (s[0]!.v > 0.9 && s[s.length - 1]!.v < 0.1) faded++;
      worst = Math.max(worst, maxFlashesPerSecond(s), flashHz(s)); // the frequency is what catches a short fast flicker
    }
    expect(faded, 'the opening trip blacks out at least one feeder').toBeGreaterThan(0);
    expect(worst).toBeLessThanOrEqual(3);
  });

  test('blackout under reduced motion: lights go out at once, no flicker', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open3d(page, { trace: true });
    await idle(page);
    const trace = await page.evaluate(() => (window as W).__cityTrace!);
    for (let g = 0; g < trace[0]!.lv.length; g++) {
      const vals = trace.map((x) => x.lv[g]!);
      expect(vals.every((v) => v === 0 || v === 1), `group ${g}: ${vals.join(' ')}`).toBe(true);
      expect(flashHz(trace.map((x, i) => ({ t: x.t, v: vals[i]! })))).toBe(0);
    }
  });

  test('dispose frees every GPU resource; a rebuild leaves one canvas and the old memory at zero', async ({ page }) => {
    await open3d(page);
    await idle(page);
    const before = await page.evaluate(() => ({ ...(window as W).__city!.renderer.info.memory }));
    expect(before.geometries).toBeGreaterThan(10);
    expect(before.textures).toBeGreaterThan(5);
    // rebuild: another district (the game remounts the view and disposes the old one)
    await page.evaluate(() => { (window as W).__old = (window as W).__city; });
    await page.goto('/#/play?s=7');
    await page.waitForFunction(() => { const w = window as W; return !!w.__city && w.__city !== w.__old; }, null, { timeout: 60_000 });
    const old = await page.evaluate(() => { const o = (window as W).__old!; return { disposed: o.disposed, mem: { ...o.renderer.info.memory } }; });
    expect(old.disposed).toBe(true);
    expect(old.mem).toEqual({ geometries: 0, textures: 0 });
    await expect(page.locator('.city3d canvas')).toHaveCount(1);
    // and the new one, disposed directly
    await idle(page);
    const after = await page.evaluate(() => { const c = (window as W).__city!; c.dispose(); return { ...c.renderer.info.memory }; });
    expect(after).toEqual({ geometries: 0, textures: 0 });
  });
});
