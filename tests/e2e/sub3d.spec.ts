import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * «المعرض: محطة التوزيع المدمجة» (#/gallery/substation, D-080; released after review round 1), run with the developer flag set: the
 * package substation renders at the low tier under SwiftShader; doors open and the power-flow highlight shows; the
 * keyboard reaches every hotspot; the in-app motion setting and the OS request make doors and view changes cuts; axe
 * clean and no sideways scroll at 1280 and 360 px in both languages, with the four exhibit tabs in one row on desktop
 * and 2 × 2 on a phone; dispose returns renderer.info.memory to zero; without WebGL the page says so and keeps the
 * parts list. SwiftShader draws about one frame a second, so waits use frame counts.
 */
interface Sub {
  frames: number; tier: string; reduced: boolean; disposed: boolean; flying: boolean; doorsNow: number; doorsOpen: boolean; flow: boolean;
  stage: { idle: boolean; renderer: { info: { memory: { geometries: number; textures: number } } } };
  visibleSpots(): string[];
  dispose(): void;
}
type W = Window & { __sub?: Sub; __old?: Sub; __cable?: { disposed: boolean } };
const IDS = ['enclosure', 'ringIn', 'rmu', 'interlock', 'teeOff', 'transformer', 'louvres', 'lvIncomer', 'lvFeeders', 'earthing', 'trench'];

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
  if (o.wait !== false) await page.waitForFunction(() => !!(window as W).__sub, null, { timeout: 60_000 });
}
const idle = (page: Page) => page.waitForFunction(() => { const r = (window as W).__sub!; return r.stage.idle && r.frames > 0; }, null, { timeout: 90_000, polling: 250 });
const frames = (page: Page) => page.evaluate(() => (window as W).__sub!.frames);
const live = (page: Page) => page.locator('.rmu-stage .c3-live');

test.describe('package substation gallery', () => {
  test.setTimeout(240_000);

  test('renders at the low tier, reachable from the catalogue and the cable exhibit; doors, flow, parts table and links', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() !== 'log' && m.type() !== 'info' && m.text().startsWith('THREE.')) errors.push(m.text()); });
    await open(page, '/#/lab', { wait: false });
    await page.locator('[data-test=place-gallerySub]').click();
    await page.waitForFunction(() => !!(window as W).__sub, null, { timeout: 60_000 });
    await idle(page);
    expect(await page.evaluate(() => (window as W).__sub!.tier)).toBe('low');
    const shot = await page.locator('.rmu-stage canvas').screenshot();
    expect(shot.length, 'a drawn substation compresses far worse than a blank canvas').toBeGreaterThan(15_000);
    await expect(page.locator('.rmu-stage canvas')).toHaveAttribute('tabindex', '0');
    await expect(page.locator('[data-test=sub-generic]')).toHaveText('نموذج عام، لا يمثّل تصميم أي مصنّع.');
    await expect(page.locator('[data-test=sub-safety]')).toContainText('لا تُفتح حجرة جهد متوسط حيّة');
    await expect(page.locator('[data-test=sub-field]')).toHaveAttribute('href', '#/field/isolate');
    await expect(page.locator('[data-test=sub-flow-steps] li')).toHaveCount(5);
    // text alternative: the visible parts table and the scene's copy (hidden from screen readers), 11 rows each
    await expect(page.locator('.rmu-table-wrap tbody tr')).toHaveCount(IDS.length);
    await expect(page.locator('.rmu-stage table.c3-alt tbody tr')).toHaveCount(IDS.length);
    // the inside parts are hidden with the doors shut; the doors open and show them
    expect(await page.evaluate(() => (window as W).__sub!.visibleSpots())).not.toContain('rmu');
    await page.locator('[data-test=sub-doors]').click();
    await expect(page.locator('[data-test=sub-doors]')).toHaveAttribute('aria-pressed', 'true');
    await page.waitForFunction(() => (window as W).__sub!.doorsNow === 1, null, { timeout: 60_000 });
    await idle(page);
    await expect(live(page)).toContainText('الأبواب');
    // the flow highlight: toggled on, announced; on the low tier its dashes stand still (the loop goes idle)
    await page.locator('[data-test=sub-flow]').click();
    await expect.poll(() => page.evaluate(() => (window as W).__sub!.flow)).toBe(true);
    await idle(page);
    // a part card links its labs and announces the pick
    await page.locator('[data-test=part-earthing]').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-test=part-card]')).toContainText('5 Ω');
    await expect(page.locator('[data-test=part-card] a[href="#/lab/earth"]')).toBeAttached();
    await expect(live(page)).toContainText('التأريض');
    await page.locator('[data-test=part-rmu]').click();
    for (const h of ['#/gallery/rmu', '#/field/isolate', '#/lab/rel']) await expect(page.locator(`[data-test=part-card] a[href="${h}"]`)).toBeAttached();
    // the cable exhibit's tabs list the substation and link here
    await page.goto('/#/gallery/cable');
    await page.waitForFunction(() => !!(window as W).__cable, null, { timeout: 60_000 });
    await expect(page.locator('[data-test=exhibit-substation]')).toHaveAttribute('href', '#/gallery/substation');
    expect(errors).toEqual([]);
  });

  test('keyboard: Tab from the canvas reaches every hotspot (doors open); Enter opens its card', async ({ page }) => {
    await open(page, '/#/gallery/substation', { lng: 'en' });
    await idle(page);
    await page.locator('[data-test=stage-all]').click(); // every part, not only the main ones (D-096)
    // picking an inside part from the list opens the doors
    await page.locator('[data-test=part-transformer]').click();
    await page.waitForFunction(() => (window as W).__sub!.doorsOpen, null, { timeout: 30_000 });
    await page.locator('.rmu-stage canvas').focus();
    const f0 = await frames(page);
    await page.keyboard.press('ArrowLeft');
    await page.waitForFunction((f0) => (window as W).__sub!.frames > f0, f0, { timeout: 30_000 });
    await page.keyboard.press('Home');
    await idle(page);
    await page.waitForFunction(() => (window as W).__sub!.visibleSpots().length === 11, null, { timeout: 90_000, polling: 250 });
    const seen: string[] = [];
    for (let i = 0; i < IDS.length; i++) {
      await page.keyboard.press('Tab');
      seen.push(await page.evaluate(() => (document.activeElement as HTMLElement).dataset.id ?? ''));
    }
    expect(seen.sort()).toEqual([...IDS].sort());
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-test=part-card] h3')).toBeFocused();
    await page.locator('.rmu-stage canvas').focus();
    await page.keyboard.press('4');
    await expect(page.locator('[data-test=view-lv]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('reduced motion (OS request, and the in-app setting alone): doors and views are cuts, the flow stands still, then idle', async ({ page }) => {
    for (const how of ['os', 'app'] as const) {
      await page.goto('about:blank');
      await page.emulateMedia({ reducedMotion: how === 'os' ? 'reduce' : 'no-preference' });
      await open(page, '/#/gallery/substation', { q3d: 'high', motion: how === 'app' ? 'reduce' : undefined });
      expect(await page.evaluate(() => (window as W).__sub!.reduced), how).toBe(true);
      await idle(page);
      const a = await frames(page);
      await page.locator('[data-test=sub-doors]').click();
      await expect.poll(() => page.evaluate(() => (window as W).__sub!.doorsNow), { timeout: 5_000 }).toBe(1);
      await page.locator('[data-test=sub-flow]').click();
      await page.locator('[data-test=view-tx]').focus();
      await page.keyboard.press('Enter');
      expect(await page.evaluate(() => (window as W).__sub!.flying), how).toBe(false);
      await idle(page);
      expect(await frames(page) - a, how).toBeLessThanOrEqual(4);
      await page.waitForTimeout(500);
      await idle(page);
      const b = await frames(page);
      await page.waitForTimeout(1000);
      expect(await frames(page) - b, how).toBe(0);
    }
  });

  test('desktop and 360 px, both languages: no sideways scroll, axe clean, four tabs in a row on desktop and 2 × 2 on a phone', async ({ page }) => {
    for (const lng of ['ar', 'en'] as const) {
      for (const [w, h] of [[1280, 800], [360, 740]] as const) {
        const at = `${lng} ${w}`;
        await page.goto('about:blank');
        await open(page, '/#/gallery/substation', { w, h, lng });
        await idle(page);
        await page.locator('[data-test=part-lvFeeders]').click();
        // on a phone the card opens in a bottom sheet (D-096): let its entry animation finish before axe measures contrast
        await page.evaluate(() => Promise.all(document.getAnimations().filter((x) => x.effect?.getTiming().iterations !== Infinity).map((x) => x.finished.catch(() => undefined))));
        await page.evaluate(() => document.querySelectorAll('.rmu-page details').forEach((d) => { (d as HTMLDetailsElement).open = true; }));
        await expect(page.locator('.rmu-table-wrap table'), at).toBeVisible();
        const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(over, at).toBeLessThanOrEqual(0);
        const tabs = await page.locator('[data-test=exhibits] a').evaluateAll((as) => as.map((a) => { const r = a.getBoundingClientRect(); return { y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; }));
        expect(tabs.length, at).toBe(4);
        expect(new Set(tabs.map((t) => t.y)).size, at).toBe(w === 1280 ? 1 : 2);
        expect(Math.max(...tabs.map((t) => t.w)) - Math.min(...tabs.map((t) => t.w)), at).toBeLessThanOrEqual(1);
        const r = await new AxeBuilder({ page } as never).include('.rmu-page').analyze();
        expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`), at).toEqual([]);
      }
    }
  });

  test('dispose: leaving frees every GPU resource; one canvas after coming back', async ({ page }) => {
    await open(page, '/#/gallery/substation');
    await page.locator('[data-test=sub-doors]').click();
    await page.locator('[data-test=sub-flow]').click();
    await idle(page);
    const before = await page.evaluate(() => ({ ...(window as W).__sub!.stage.renderer.info.memory }));
    expect(before.geometries).toBeGreaterThan(20);
    await page.evaluate(() => { (window as W).__old = (window as W).__sub; });
    await page.goto('/#/gallery/cable');
    await page.waitForFunction(() => !!(window as W).__cable, null, { timeout: 60_000 });
    const old = await page.evaluate(() => { const o = (window as W).__old!; return { disposed: o.disposed, mem: { ...o.stage.renderer.info.memory } }; });
    expect(old.disposed).toBe(true);
    expect(old.mem).toEqual({ geometries: 0, textures: 0 });
    await page.goto('/#/gallery/substation');
    await page.waitForFunction(() => { const w = window as W; return !!w.__sub && w.__sub !== w.__old; }, null, { timeout: 60_000 });
    await expect(page.locator('.rmu-stage canvas')).toHaveCount(1);
    await idle(page);
    const after = await page.evaluate(() => { const r = (window as W).__sub!; r.dispose(); return { ...r.stage.renderer.info.memory }; });
    expect(after).toEqual({ geometries: 0, textures: 0 });
  });

  test('WebGL off: the page says so and the parts list, card, flow steps and live region still work', async ({ page }) => {
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, id: string, ...a: unknown[]) {
        return /webgl/.test(id) ? null : (orig as (...x: unknown[]) => unknown).call(this, id, ...a);
      } as typeof orig;
      localStorage.setItem('gs.lang', 'ar'); localStorage.setItem('gs.dev.labs', '1');
    });
    await page.goto('/#/gallery/substation');
    await expect(page.locator('[data-test=sub-nogl]')).toBeVisible();
    await expect(page.locator('.rmu-stage canvas')).toHaveCount(0);
    await expect(page.locator('[data-test=sub-flow-steps] li')).toHaveCount(5);
    await page.locator('[data-test=part-interlock]').click();
    await expect(page.locator('[data-test=part-card]')).toContainText('SEC 32-SDMS-01');
    await expect(page.locator('.rmu-live')).toContainText('الأقفال');
  });
});
