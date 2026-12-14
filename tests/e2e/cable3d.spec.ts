import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * «المعرض: كابل الجهد المتوسط» (#/gallery/cable, D-079; released after review round 1; the specs keep the developer flag): the cable
 * renders at the low tier under SwiftShader; the keyboard reaches every hotspot; the in-app motion setting and the OS
 * request make view changes cuts; axe clean and no sideways scroll at 1280 and 360 px in both languages; dispose
 * returns renderer.info.memory to zero; without WebGL the page says so and keeps the layer list. SwiftShader draws
 * about one frame a second, so waits use frame counts.
 */
interface Cab {
  frames: number; tier: string; reduced: boolean; disposed: boolean; explode: number; flying: boolean;
  stage: { idle: boolean; renderer: { info: { memory: { geometries: number; textures: number } } } };
  visibleSpots(): string[];
  dispose(): void;
}
type W = Window & { __cable?: Cab; __old?: Cab; __tx?: { disposed: boolean } };
const IDS = ['sheath', 'armour', 'binder', 'fillers', 'screen', 'insScreen', 'stress', 'xlpe', 'condScreen', 'conductor'];

async function open(page: Page, url: string, o: { q3d?: string; lng?: 'ar' | 'en'; w?: number; h?: number; wait?: boolean; motion?: string } = {}) {
  await page.setViewportSize({ width: o.w ?? 900, height: o.h ?? 700 });
  await page.addInitScript((o) => {
    localStorage.setItem('gs.lang', o.lng ?? 'ar'); localStorage.setItem('gs.dev.labs', '1');
    // a chosen 3D quality starts the model at once; without one, SwiftShader gets the start button (D-084)
    localStorage.setItem('gs.q3d', o.q3d ?? 'low');
    if (o.motion) localStorage.setItem('gs.motion', o.motion);
  }, o);
  await page.goto(url);
  const hasGl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
  test.skip(!hasGl, 'no WebGL 2 in this browser');
  if (o.wait !== false) await page.waitForFunction(() => !!(window as W).__cable, null, { timeout: 60_000 });
}
const idle = (page: Page) => page.waitForFunction(() => { const r = (window as W).__cable!; return r.stage.idle && r.frames > 0; }, null, { timeout: 90_000, polling: 250 });
const frames = (page: Page) => page.evaluate(() => (window as W).__cable!.frames);
const live = (page: Page) => page.locator('.rmu-stage .c3-live');

test.describe('MV cable gallery', () => {
  test.setTimeout(240_000);

  test('renders at the low tier, reachable from the catalogue and the transformer exhibit; layers table, explode and lab links', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() !== 'log' && m.type() !== 'info' && m.text().startsWith('THREE.')) errors.push(m.text()); }); // no three.js warnings
    await open(page, '/#/lab', { wait: false });
    await page.locator('[data-test=place-galleryCable]').click();
    await page.waitForFunction(() => !!(window as W).__cable, null, { timeout: 60_000 });
    await idle(page);
    expect(await page.evaluate(() => (window as W).__cable!.tier)).toBe('low');
    const shot = await page.locator('.rmu-stage canvas').screenshot();
    expect(shot.length, 'a drawn cable compresses far worse than a blank canvas').toBeGreaterThan(15_000);
    await expect(page.locator('.rmu-stage canvas')).toHaveAttribute('tabindex', '0');
    await expect(page.locator('[data-test=cable-generic]')).toHaveText('نموذج عام، لا يمثّل تصميم أي مصنّع.');
    await expect(page.locator('[data-test=cable-safety]')).toContainText('يُؤرَّض عند كل أطرافه');
    await expect(page.locator('[data-test=cable-field]')).toHaveAttribute('href', '#/field/isolate');
    await expect(page.locator('[data-test=cable-dims] .k-chip')).toHaveCount(2);
    // text alternative: the visible layers table and the scene's copy (hidden from screen readers), 10 rows each
    await expect(page.locator('.rmu-table-wrap tbody tr')).toHaveCount(IDS.length);
    await expect(page.locator('.rmu-stage table.c3-alt tbody tr')).toHaveCount(IDS.length);
    // a layer card links its labs and announces the pick
    await page.locator('[data-test=part-screen]').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-test=part-card]')).toContainText('3.7 kA');
    for (const h of ['#/lab/cable', '#/lab/earth', '#/lab/sc']) await expect(page.locator(`[data-test=part-card] a[href="${h}"]`)).toBeAttached();
    await expect(live(page)).toContainText('الشاشة المعدنية');
    // the slider separates the layers
    // the stage must be on screen to draw (D-096 added the stage's buttons above the parts list)
    await page.locator('.rmu-stage').scrollIntoViewIfNeeded();
    const f0 = await frames(page);
    await page.locator('[data-test=cable-explode]').fill('100');
    await expect.poll(() => page.evaluate(() => (window as W).__cable!.explode)).toBe(1);
    await page.waitForFunction((f0) => (window as W).__cable!.frames > f0, f0, { timeout: 30_000 });
    // the transformer exhibit's tabs list the cable (developer flag) and link here
    await page.goto('/#/gallery/tx');
    await page.waitForFunction(() => !!(window as W).__tx, null, { timeout: 60_000 });
    await expect(page.locator('[data-test=exhibit-cable]')).toHaveAttribute('href', '#/gallery/cable');
    expect(errors).toEqual([]);
  });

  test('keyboard: Tab from the canvas reaches every hotspot; Enter opens its card', async ({ page }) => {
    await open(page, '/#/gallery/cable', { lng: 'en' });
    await idle(page);
    await page.locator('[data-test=stage-all]').click(); // every part, not only the main ones (D-096)
    await page.locator('.rmu-stage canvas').focus();
    // the canvas takes the arrow keys: orbit by keyboard draws frames
    const f0 = await frames(page);
    await page.keyboard.press('ArrowLeft');
    await page.waitForFunction((f0) => (window as W).__cable!.frames > f0, f0, { timeout: 30_000 });
    await page.keyboard.press('Home');
    await idle(page);
    await page.waitForFunction(() => (window as W).__cable!.visibleSpots().length === 10, null, { timeout: 60_000, polling: 250 });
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
    await page.keyboard.press('2');
    await expect(page.locator('[data-test=view-end]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('reduced motion (OS request, and the in-app setting alone): a view change is a cut, then idle', async ({ page }) => {
    for (const how of ['os', 'app'] as const) {
      await page.goto('about:blank');
      await page.emulateMedia({ reducedMotion: how === 'os' ? 'reduce' : 'no-preference' });
      await open(page, '/#/gallery/cable', { q3d: 'high', motion: how === 'app' ? 'reduce' : undefined });
      expect(await page.evaluate(() => (window as W).__cable!.reduced), how).toBe(true);
      await idle(page);
      const a = await frames(page);
      await page.locator('[data-test=view-steps]').focus();
      await page.keyboard.press('Enter');
      expect(await page.evaluate(() => (window as W).__cable!.flying), how).toBe(false);
      await idle(page);
      expect(await frames(page) - a, how).toBeLessThanOrEqual(3);
      await page.waitForTimeout(500);
      await idle(page);
      const b = await frames(page);
      await page.waitForTimeout(1000);
      expect(await frames(page) - b, how).toBe(0);
    }
  });

  test('desktop and 360 px, both languages: no sideways scroll, axe serious/critical clean', async ({ page }) => {
    for (const lng of ['ar', 'en'] as const) {
      for (const [w, h] of [[1280, 800], [360, 740]] as const) {
        const at = `${lng} ${w}`;
        await page.goto('about:blank');
        await open(page, '/#/gallery/cable', { w, h, lng });
        await idle(page);
        await page.locator('[data-test=part-conductor]').click();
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
    await open(page, '/#/gallery/cable');
    await page.locator('[data-test=cable-explode]').fill('50');
    await idle(page);
    const before = await page.evaluate(() => ({ ...(window as W).__cable!.stage.renderer.info.memory }));
    expect(before.geometries).toBeGreaterThan(8);
    await page.evaluate(() => { (window as W).__old = (window as W).__cable; });
    await page.goto('/#/gallery/tx');
    await page.waitForFunction(() => !!(window as W).__tx, null, { timeout: 60_000 });
    const old = await page.evaluate(() => { const o = (window as W).__old!; return { disposed: o.disposed, mem: { ...o.stage.renderer.info.memory } }; });
    expect(old.disposed).toBe(true);
    expect(old.mem).toEqual({ geometries: 0, textures: 0 });
    await page.goto('/#/gallery/cable');
    await page.waitForFunction(() => { const w = window as W; return !!w.__cable && w.__cable !== w.__old; }, null, { timeout: 60_000 });
    await expect(page.locator('.rmu-stage canvas')).toHaveCount(1);
    await idle(page);
    const after = await page.evaluate(() => { const r = (window as W).__cable!; r.dispose(); return { ...r.stage.renderer.info.memory }; });
    expect(after).toEqual({ geometries: 0, textures: 0 });
  });

  test('WebGL off: the page says so and the layer list, card and live region still work', async ({ page }) => {
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, id: string, ...a: unknown[]) {
        return /webgl/.test(id) ? null : (orig as (...x: unknown[]) => unknown).call(this, id, ...a);
      } as typeof orig;
      localStorage.setItem('gs.lang', 'ar'); localStorage.setItem('gs.dev.labs', '1');
    });
    await page.goto('/#/gallery/cable');
    await expect(page.locator('[data-test=cable-nogl]')).toBeVisible();
    await expect(page.locator('.rmu-stage canvas')).toHaveCount(0);
    await page.locator('[data-test=part-xlpe]').click();
    await expect(page.locator('[data-test=part-card]')).toContainText('4.5 mm');
    await expect(page.locator('.rmu-live')).toContainText('XLPE');
  });
});
