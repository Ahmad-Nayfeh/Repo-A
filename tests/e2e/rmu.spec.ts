import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * «المعرض» and «الميدان» (generic SF6 RMU): the scene renders under SwiftShader; the whole isolation and the
 * restoration can be done from the keyboard through the page's buttons; refusals are announced in the live region
 * with their reason; reduced motion cuts the switch animations; no sideways scroll at 360 px; axe clean; dispose
 * returns renderer.info.memory to zero. SwiftShader draws about one frame a second, so waits use frame counts.
 */
interface Rmu {
  frames: number; tier: string; reduced: boolean; disposed: boolean;
  stage: { idle: boolean; renderer: { info: { memory: { geometries: number; textures: number } } } };
  dispose(): void;
}
type W = Window & { __rmu?: Rmu; __old?: Rmu };

async function open(page: Page, url: string, o: { q3d?: string; lng?: 'ar' | 'en'; w?: number; h?: number } = {}) {
  await page.setViewportSize({ width: o.w ?? 900, height: o.h ?? 700 });
  await page.addInitScript((o) => {
    localStorage.setItem('gs.lang', o.lng ?? 'ar'); localStorage.setItem('gs.dev.labs', '1');
    if (o.q3d) localStorage.setItem('gs.q3d', o.q3d);
  }, o);
  await page.goto(url);
  const hasGl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
  test.skip(!hasGl, 'no WebGL 2 in this browser');
  if (!url.includes('/lab')) await page.waitForFunction(() => !!(window as W).__rmu, null, { timeout: 60_000 });
}
const idle = (page: Page) => page.waitForFunction(() => { const r = (window as W).__rmu!; return r.stage.idle && r.frames > 0; }, null, { timeout: 90_000, polling: 250 });
const frames = (page: Page) => page.evaluate(() => (window as W).__rmu!.frames);
const live = (page: Page) => page.locator('.rmu-stage .c3-live');

/** Press a control with the keyboard only (focus, then Enter). */
async function press(page: Page, test: string) {
  const b = page.locator(`[data-test="${test}"]`);
  await b.focus();
  await page.keyboard.press('Enter');
}
async function on(page: Page, rmu: 'A' | 'B', fn: 'r1' | 't' | 'r2', ...ops: string[]) {
  await press(page, `rmu-${rmu}`);
  await press(page, `fn-${fn}`);
  for (const o of ops) await press(page, o);
}

test.describe('RMU gallery and field', () => {
  test.setTimeout(240_000);

  test('gallery renders (low tier under SwiftShader) with hotspots, text alternative and the catalogue link', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await open(page, '/#/lab');
    // reachable from the lab catalogue (developer flag while ready: false)
    await page.locator('[data-test=place-gallery]').click();
    await page.waitForFunction(() => !!(window as W).__rmu, null, { timeout: 60_000 });
    await idle(page);
    expect(await page.evaluate(() => (window as W).__rmu!.tier)).toBe('low');
    const shot = await page.locator('.rmu-stage canvas').screenshot();
    expect(shot.length, 'a drawn unit compresses far worse than a blank canvas').toBeGreaterThan(15_000);
    await expect(page.locator('.rmu-stage canvas')).toHaveAttribute('tabindex', '0');
    expect(await page.locator('.rmu-stage table tbody tr').count()).toBeGreaterThan(2);
    await expect(page.locator('.rmu-spot').first()).toBeAttached();
    // the cutaway slider, and a part card linking to a lab
    await page.locator('[data-test=rmu-cut]').fill('80');
    await press(page, 'part-busbar');
    await expect(page.locator('[data-test=part-card]')).toBeVisible();
    await expect(page.locator('[data-test=part-card] a[href^="#/lab/"]').first()).toBeAttached();
    expect(errors).toEqual([]);
  });

  test('gallery interlocks: closed→earthed and cover-while-open refused with the reason, announced', async ({ page }) => {
    await open(page, '/#/gallery/rmu', { lng: 'en' });
    await idle(page);
    await press(page, 'fn-r2');
    await press(page, 'op-earth');
    await expect(page.locator('[data-test=rmu-feedback]')).toHaveClass(/rmu-fb-(interlock|safety)/);
    await expect(live(page)).toContainText(/open/i);
    await press(page, 'op-cover');
    await expect(live(page)).toContainText(/earth/i);
    // the legal path: open, earth, then the cover
    await press(page, 'op-open');
    await press(page, 'op-earth');
    await press(page, 'op-cover');
    await expect(page.locator('[data-test=rmu-feedback]')).toHaveClass(/rmu-fb-ok/);
  });

  test('field: the whole isolation from the keyboard; wrong order refused and announced; restore', async ({ page }) => {
    await open(page, '/#/field/isolate');
    await idle(page);
    await expect(page.locator('[data-test=rmu-disclaimer] p[lang=en]')).toContainText('authorised persons');
    // wrong order: earthing a closed switch (engine interlock), then proving dead before isolating (procedure)
    await on(page, 'A', 'r2', 'op-earth');
    await expect(page.locator('[data-test=rmu-feedback]')).toHaveClass(/rmu-fb-(interlock|safety)/);
    await expect(live(page)).not.toBeEmpty();
    const first = await live(page).textContent();
    await press(page, 'op-detect');
    await expect(live(page)).not.toHaveText(first!);
    await expect(page.locator('[data-test=rmu-feedback]')).toHaveClass(/rmu-fb-(procedure|safety)/);

    await on(page, 'A', 'r2', 'op-open', 'op-lockmain');
    await on(page, 'B', 'r1', 'op-open', 'op-lockmain');
    await expect(page.locator('[data-test=rule-1]')).toHaveAttribute('data-done', '1');
    await expect(page.locator('[data-test=rule-2]')).toHaveAttribute('data-done', '1');
    await on(page, 'A', 'r2', 'op-vpis');
    await on(page, 'B', 'r1', 'op-vpis');
    await press(page, 'op-prove');
    await on(page, 'A', 'r2', 'op-detect');
    await on(page, 'B', 'r1', 'op-detect');
    await press(page, 'op-prove');
    await expect(page.locator('[data-test=rule-3]')).toHaveAttribute('data-done', '1');
    // the cover before the earth: refused, naming the danger
    await on(page, 'A', 'r2', 'op-cover');
    await expect(page.locator('[data-test=rmu-feedback]')).not.toHaveClass(/rmu-fb-ok/);
    await on(page, 'A', 'r2', 'op-earth', 'op-lockearth');
    await on(page, 'B', 'r1', 'op-earth', 'op-lockearth');
    await expect(page.locator('[data-test=rule-4]')).toHaveAttribute('data-done', '1');
    await on(page, 'A', 'r2', 'op-screen');
    await on(page, 'B', 'r1', 'op-screen');
    await expect(page.locator('[data-test=rule-5]')).toHaveAttribute('data-done', '1');
    await on(page, 'A', 'r2', 'op-cover');
    await press(page, 'op-permit');
    await expect(page.locator('[data-test=proc-complete]')).toBeVisible();
    // first-attempt evidence recorded
    const ev = await page.evaluate(() => Object.keys(localStorage).join(' '));
    expect(ev).toContain('gs.skills.field.isolate');

    // restore: closing a ring end before phasing is refused; the right order completes
    await page.locator('[data-test=proc-restore]').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => !!(window as W).__rmu && location.hash.includes('restore'));
    await press(page, 'op-clear');
    await on(page, 'A', 'r2', 'op-cover');
    await on(page, 'A', 'r2', 'op-screen');
    await on(page, 'B', 'r1', 'op-screen');
    await on(page, 'A', 'r2', 'op-lockearth', 'op-open');
    await on(page, 'B', 'r1', 'op-lockearth', 'op-open');
    await on(page, 'A', 'r2', 'op-lockmain');
    await on(page, 'B', 'r1', 'op-lockmain');
    await on(page, 'B', 'r1', 'op-close');
    await expect(page.locator('[data-test=rmu-feedback]')).not.toHaveClass(/rmu-fb-ok/);
    await on(page, 'A', 'r2', 'op-close');
    await on(page, 'B', 'r1', 'op-phase', 'op-close');
    await expect(page.locator('[data-test=proc-complete]')).toBeVisible();
  });

  test('reduced motion: an operation is a cut (a frame or two), then idle', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, '/#/gallery/rmu', { q3d: 'high' });
    expect(await page.evaluate(() => (window as W).__rmu!.reduced)).toBe(true);
    await idle(page);
    const a = await frames(page);
    await press(page, 'op-open');
    await idle(page);
    expect(await frames(page) - a).toBeLessThanOrEqual(3);
    // a focus scroll can wake one late frame (intersection observer); after that nothing animates
    await page.waitForTimeout(500);
    await idle(page);
    const b = await frames(page);
    await page.waitForTimeout(1000);
    expect(await frames(page) - b).toBe(0);
  });

  test('360 px: no sideways scroll; axe serious/critical clean on both pages', async ({ page }) => {
    for (const url of ['/#/gallery/rmu', '/#/field/isolate']) {
      await open(page, url, { w: 360, h: 740 });
      await idle(page);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(over, url).toBeLessThanOrEqual(0);
      const r = await new AxeBuilder({ page } as never).include('.rmu-page').analyze();
      expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'), url).toEqual([]);
    }
  });

  test('dispose: leaving the gallery frees every GPU resource; one canvas after the field mounts', async ({ page }) => {
    await open(page, '/#/gallery/rmu');
    await idle(page);
    const before = await page.evaluate(() => ({ ...(window as W).__rmu!.stage.renderer.info.memory }));
    expect(before.geometries).toBeGreaterThan(10);
    await page.evaluate(() => { (window as W).__old = (window as W).__rmu; });
    await page.goto('/#/field/isolate');
    await page.waitForFunction(() => { const w = window as W; return !!w.__rmu && w.__rmu !== w.__old; }, null, { timeout: 60_000 });
    const old = await page.evaluate(() => { const o = (window as W).__old!; return { disposed: o.disposed, mem: { ...o.stage.renderer.info.memory } }; });
    expect(old.disposed).toBe(true);
    expect(old.mem).toEqual({ geometries: 0, textures: 0 });
    await expect(page.locator('.rmu-stage canvas')).toHaveCount(1);
    await idle(page);
    const after = await page.evaluate(() => { const r = (window as W).__rmu!; r.dispose(); return { ...r.stage.renderer.info.memory }; });
    expect(after).toEqual({ geometries: 0, textures: 0 });
  });
});
