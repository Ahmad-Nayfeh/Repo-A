import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * «المعرض: محوّل التوزيع» (#/gallery/tx, D-072): the transformer cutaway renders at the low tier under SwiftShader;
 * the keyboard reaches every hotspot; reduced motion makes view changes cuts; axe clean and no sideways scroll at
 * desktop and 360 px in both languages; dispose returns renderer.info.memory to zero; without WebGL the page says so
 * and keeps the parts list. SwiftShader draws about one frame a second, so waits use frame counts.
 */
interface Tx {
  frames: number; tier: string; reduced: boolean; disposed: boolean; cut: number; flying: boolean;
  stage: { idle: boolean; renderer: { info: { memory: { geometries: number; textures: number } } } };
  visibleSpots(): string[];
  dispose(): void;
}
type W = Window & { __tx?: Tx; __old?: Tx; __rmu?: { disposed: boolean } };
const IDS = ['tank', 'conservator', 'oil', 'hv', 'lv', 'tap', 'core', 'lvWinding', 'hvWinding', 'plate', 'earth'];

async function open(page: Page, url: string, o: { q3d?: string; lng?: 'ar' | 'en'; w?: number; h?: number; wait?: boolean } = {}) {
  await page.setViewportSize({ width: o.w ?? 900, height: o.h ?? 700 });
  await page.addInitScript((o) => {
    localStorage.setItem('gs.lang', o.lng ?? 'ar'); localStorage.setItem('gs.dev.labs', '1');
    // a chosen 3D quality starts the model at once; without one, SwiftShader gets the start button (D-084)
    localStorage.setItem('gs.q3d', o.q3d ?? 'low');
  }, o);
  await page.goto(url);
  const hasGl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
  test.skip(!hasGl, 'no WebGL 2 in this browser');
  if (o.wait !== false) await page.waitForFunction(() => !!(window as W).__tx, null, { timeout: 60_000 });
}
const idle = (page: Page) => page.waitForFunction(() => { const r = (window as W).__tx!; return r.stage.idle && r.frames > 0; }, null, { timeout: 90_000, polling: 250 });
const frames = (page: Page) => page.evaluate(() => (window as W).__tx!.frames);
const live = (page: Page) => page.locator('.rmu-stage .c3-live');

test.describe('transformer gallery', () => {
  test.setTimeout(240_000);

  test('renders at the low tier, reachable from the catalogue and the RMU gallery; parts table and lab links', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() !== 'log' && m.type() !== 'info' && m.text().startsWith('THREE.')) errors.push(m.text()); }); // no three.js warnings (shader errors, deprecations)
    await open(page, '/#/lab', { wait: false });
    await page.locator('[data-test=place-galleryTx]').click();
    await page.waitForFunction(() => !!(window as W).__tx, null, { timeout: 60_000 });
    await idle(page);
    expect(await page.evaluate(() => (window as W).__tx!.tier)).toBe('low');
    const shot = await page.locator('.rmu-stage canvas').screenshot();
    expect(shot.length, 'a drawn transformer compresses far worse than a blank canvas').toBeGreaterThan(15_000);
    await expect(page.locator('.rmu-stage canvas')).toHaveAttribute('tabindex', '0');
    await expect(page.locator('[data-test=tx-generic]')).toHaveText('نموذج عام، لا يمثّل تصميم أي مصنّع.');
    await expect(page.locator('[data-test=tx-safety]')).toContainText('مؤرَّض');
    await expect(page.locator('[data-test=tx-field]')).toHaveAttribute('href', '#/field/isolate');
    // text alternative: the visible parts table and the scene's copy (hidden from screen readers), 11 rows each
    await expect(page.locator('.rmu-table-wrap tbody tr')).toHaveCount(IDS.length);
    await expect(page.locator('.rmu-stage table.c3-alt tbody tr')).toHaveCount(IDS.length);
    // an inside part opens the cutaway and the card links its labs
    await page.locator('[data-test=part-hvWinding]').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-test=part-card]')).toBeVisible();
    await expect(page.locator('[data-test=part-card] a[href="#/lab/sc"]')).toBeAttached();
    await expect.poll(() => page.evaluate(() => (window as W).__tx!.cut)).toBe(0.75); // set by a React effect after the pick
    await expect(live(page)).toContainText('ملفّ الجهد المتوسط');
    await page.locator('[data-test=part-tap]').click();
    await expect(page.locator('[data-test=part-card] a[href="#/field/isolate"]')).toBeAttached();
    await expect(page.locator('[data-test=part-card] a[href="#/lab/tx"]')).toBeAttached();
    // the RMU gallery lists both exhibits and links here
    await page.locator('[data-test=exhibit-rmu]').click();
    await page.waitForFunction(() => !!(window as W).__rmu, null, { timeout: 60_000 });
    await expect(page.locator('[data-test=exhibit-tx]')).toHaveAttribute('href', '#/gallery/tx');
    expect(errors).toEqual([]);
  });

  test('keyboard: Tab from the canvas reaches every hotspot; Enter opens its card', async ({ page }) => {
    await open(page, '/#/gallery/tx', { lng: 'en' });
    await idle(page);
    await page.locator('[data-test=stage-all]').click(); // every part, not only the main ones (D-096)
    await page.locator('[data-test=tx-cut]').fill('75');
    await page.waitForFunction(() => (window as W).__tx!.visibleSpots().length === 11, null, { timeout: 60_000, polling: 250 });
    await page.locator('.rmu-stage canvas').focus();
    // the canvas takes the arrow keys: orbit by keyboard draws frames
    const f0 = await frames(page);
    await page.keyboard.press('ArrowLeft');
    await page.waitForFunction((f0) => (window as W).__tx!.frames > f0, f0, { timeout: 30_000 });
    await page.keyboard.press('Home');
    await idle(page);
    await page.waitForFunction(() => (window as W).__tx!.visibleSpots().length === 11, null, { timeout: 60_000, polling: 250 });
    const seen: string[] = [];
    for (let i = 0; i < IDS.length; i++) {
      await page.keyboard.press('Tab');
      seen.push(await page.evaluate(() => (document.activeElement as HTMLElement).dataset.id ?? ''));
    }
    expect(seen.sort()).toEqual([...IDS].sort());
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-test=part-card] h3')).toBeFocused();
    // the numbered view keys
    await page.locator('.rmu-stage canvas').focus();
    await page.keyboard.press('3');
    await expect(page.locator('[data-test=view-top]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('reduced motion: a view change is a cut (no camera flight), then idle', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, '/#/gallery/tx', { q3d: 'high' });
    expect(await page.evaluate(() => (window as W).__tx!.reduced)).toBe(true);
    await idle(page);
    const a = await frames(page);
    await page.locator('[data-test=view-side]').focus();
    await page.keyboard.press('Enter');
    expect(await page.evaluate(() => (window as W).__tx!.flying)).toBe(false);
    await idle(page);
    expect(await frames(page) - a).toBeLessThanOrEqual(3);
    await page.waitForTimeout(500);
    await idle(page);
    const b = await frames(page);
    await page.waitForTimeout(1000);
    expect(await frames(page) - b).toBe(0);
  });

  test('desktop and 360 px, both languages: no sideways scroll, axe serious/critical clean', async ({ page }) => {
    for (const lng of ['ar', 'en'] as const) {
      for (const [w, h] of [[1280, 800], [360, 740]] as const) {
        const at = `${lng} ${w}`;
        await page.goto('about:blank');
        await open(page, '/#/gallery/tx', { w, h, lng });
        await idle(page);
        await page.locator('[data-test=part-plate]').click();
        // on a phone the card opens in a bottom sheet (D-096): let its entry animation finish before axe measures contrast
        await page.evaluate(() => Promise.all(document.getAnimations().filter((x) => x.effect?.getTiming().iterations !== Infinity).map((x) => x.finished.catch(() => undefined))));
        await page.evaluate(() => document.querySelectorAll('.rmu-page details').forEach((d) => { (d as HTMLDetailsElement).open = true; }));
        await expect(page.locator('.rmu-table-wrap table'), at).toBeVisible();
        const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(over, at).toBeLessThanOrEqual(0);
        const r = await new AxeBuilder({ page } as never).include('.rmu-page').analyze();
        expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`), at).toEqual([]);
      }
    }
  });

  test('dispose: leaving frees every GPU resource; one canvas after coming back', async ({ page }) => {
    await open(page, '/#/gallery/tx');
    await page.locator('[data-test=tx-cut]').fill('100');
    await idle(page);
    const before = await page.evaluate(() => ({ ...(window as W).__tx!.stage.renderer.info.memory }));
    expect(before.geometries).toBeGreaterThan(10);
    await page.evaluate(() => { (window as W).__old = (window as W).__tx; });
    await page.goto('/#/gallery/rmu');
    await page.waitForFunction(() => !!(window as W).__rmu, null, { timeout: 60_000 });
    const old = await page.evaluate(() => { const o = (window as W).__old!; return { disposed: o.disposed, mem: { ...o.stage.renderer.info.memory } }; });
    expect(old.disposed).toBe(true);
    expect(old.mem).toEqual({ geometries: 0, textures: 0 });
    await page.goto('/#/gallery/tx');
    await page.waitForFunction(() => { const w = window as W; return !!w.__tx && w.__tx !== w.__old; }, null, { timeout: 60_000 });
    await expect(page.locator('.rmu-stage canvas')).toHaveCount(1);
    await idle(page);
    const after = await page.evaluate(() => { const r = (window as W).__tx!; r.dispose(); return { ...r.stage.renderer.info.memory }; });
    expect(after).toEqual({ geometries: 0, textures: 0 });
  });

  test('WebGL off: the page says so and the parts list, card and live region still work', async ({ page }) => {
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, id: string, ...a: unknown[]) {
        return /webgl/.test(id) ? null : (orig as (...x: unknown[]) => unknown).call(this, id, ...a);
      } as typeof orig;
      localStorage.setItem('gs.lang', 'ar');
    });
    await page.goto('/#/gallery/tx');
    await expect(page.locator('[data-test=tx-nogl]')).toBeVisible();
    await expect(page.locator('.rmu-stage canvas')).toHaveCount(0);
    await page.locator('[data-test=part-core]').click();
    await expect(page.locator('[data-test=part-card]')).toContainText('0.75 kW');
    await expect(page.locator('.rmu-live')).toContainText('القلب');
  });
});
