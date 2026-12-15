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
    // a chosen 3D quality starts the model at once; without one, SwiftShader gets the start button (D-084)
    localStorage.setItem('gs.q3d', o.q3d ?? 'low');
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
    page.on('console', (m) => { if (m.type() !== 'log' && m.type() !== 'info' && m.text().startsWith('THREE.')) errors.push(m.text()); }); // no three.js warnings (shader errors, deprecations)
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

  test('software renderer, no chosen quality: the page shows at once and the model starts on a tap (D-084)', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 700 });
    await page.addInitScript(() => { localStorage.setItem('gs.lang', 'en'); localStorage.removeItem('gs.q3d'); });
    const three: string[] = [];
    page.on('request', (r) => { if (/\/three-[\w-]+\.js$/.test(r.url())) three.push(r.url()); });
    await page.goto('/#/gallery/rmu');
    const hasGl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
    test.skip(!hasGl, 'no WebGL 2 in this browser');
    const btn = page.locator('[data-test=start-3d]');
    await expect(btn).toBeVisible();
    await expect(page.locator('.rmu-stage canvas')).toHaveCount(0);
    expect(await page.locator('.rmu-stage table tbody tr, .rmu-table-wrap table tbody tr').count()).toBeGreaterThan(2); // the text alternative works without 3D
    expect(three, 'three.js is not fetched before the tap').toEqual([]);
    await btn.focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => !!(window as W).__rmu, null, { timeout: 60_000 });
    await idle(page);
    await expect(btn).toHaveCount(0);
    expect(await page.evaluate(() => (window as W).__rmu!.tier)).toBe('low');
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
    await expect(page.locator('[data-test=rmu-feedback]')).toContainText('tested voltage detector'); // review m-C
    await press(page, 'op-cover');
    await expect(page.locator('[data-test=rmu-feedback]')).toHaveClass(/rmu-fb-ok/);
  });

  test('field: the whole isolation from the keyboard; wrong order refused and announced; restore', async ({ page }) => {
    await open(page, '/#/field/isolate');
    await idle(page);
    await expect(page.locator('[data-test=rmu-disclaimer] p[lang=en]')).toContainText('authorised persons');
    await expect(page.locator('[data-test=rmu-generic]')).toContainText('مُصنِّع');
    await expect(page.locator('[data-test=rmu-role]')).toContainText('الشخص المخوَّل');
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
    // the cable compartment opens only under the permit (review RMU-I5)
    await on(page, 'A', 'r2', 'op-cover');
    await expect(page.locator('[data-test=rmu-feedback]')).toHaveClass(/rmu-fb-procedure/);
    await press(page, 'op-permit');
    await on(page, 'A', 'r2', 'op-cover');
    await expect(page.locator('[data-test=proc-complete]')).toBeVisible();
    // first-attempt evidence recorded
    const ev = await page.evaluate(() => Object.keys(localStorage).join(' '));
    expect(ev).toContain('gs.skills.field.isolate');

    // restore: closing a ring end before phasing is refused; the right order completes.
    // Wait for the restore page's own scene, not the disposed isolation one (review RMU-I4).
    await page.evaluate(() => { (window as W).__old = (window as W).__rmu; });
    await page.locator('[data-test=proc-restore]').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => { const w = window as W; return location.hash.includes('restore') && !!w.__rmu && w.__rmu !== w.__old && !w.__rmu.disposed; }, null, { timeout: 60_000 });
    await expect(page.locator('.rmu-step .eyebrow')).toHaveText('الخطوة 1 من 8');
    await expect(page.locator('[data-test=log]')).toHaveCount(0);
    await idle(page);
    await on(page, 'A', 'r2', 'op-cover');
    await press(page, 'op-clear');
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

  test('360 px, both languages, three routes: state table open, no sideways scroll, axe serious/critical clean; both disclaimers', async ({ page }) => {
    for (const lng of ['ar', 'en'] as const) {
      for (const url of ['/#/gallery/rmu', '/#/field/isolate', '/#/field/restore']) {
        const at = `${lng} ${url}`;
        await page.goto('about:blank'); // a full load each time, so the language init script applies
        await open(page, url, { w: 360, h: 740, lng });
        await idle(page);
        // the disclaimer and the generic-model line on every page (review RMU-I2)
        await expect(page.locator('[data-test=rmu-disclaimer]'), at).toBeVisible();
        await expect(page.locator('[data-test=rmu-generic]'), at).toBeVisible();
        // open every <details>, the state table included (review RMU-I3)
        await page.evaluate(() => document.querySelectorAll('.rmu-page details').forEach((d) => { (d as HTMLDetailsElement).open = true; }));
        await expect(page.locator('.rmu-table-wrap table'), at).toBeVisible();
        // review RMU m-12: on the field pages the unit pins keep 48 px targets (D-104) that neither overlap each other nor leave the stage
        if (url.includes('field')) {
          const boxes = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.rmu-spot-unit')].filter((e) => e.style.visibility !== 'hidden').map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }));
          const st = await page.locator('.rmu-stage').boundingBox();
          expect(boxes.length, at).toBeGreaterThan(0);
          for (const b of boxes) { expect(b.w, at).toBeGreaterThanOrEqual(47.9); /* sub-pixel rounding of a 48 px pin (D-104) */ expect(b.x, at).toBeGreaterThanOrEqual(st!.x - 0.5); expect(b.x + b.w, at).toBeLessThanOrEqual(st!.x + st!.width + 0.5); }
          for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i]!, c = boxes[j]!;
            expect(a.x + a.w <= c.x + 0.5 || c.x + c.w <= a.x + 0.5 || a.y + a.h <= c.y + 0.5 || c.y + c.h <= a.y + 0.5, `${at} pins ${i} ${j} overlap`).toBe(true);
          }
        }
        const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(over, at).toBeLessThanOrEqual(0);
        const r = await new AxeBuilder({ page } as never).include('.rmu-page').analyze();
        expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`), at).toEqual([]);
      }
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
