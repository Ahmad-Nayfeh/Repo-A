import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Exploded views of the transformer and the RMU (D-102). The toggle takes the main parts apart and puts them back;
 * the cutaway closes while apart (and moving it, a view, a tour or a switching sequence puts the parts back); the parts
 * inside the tank get their pins once out; the text list names every group in order with its numbers and links the
 * glossary, whose entries define each name. Reduced motion: a cut (the explode jumps to its end); with motion it eases
 * over several frames. Phones 360 and 412 px: no sideways scroll, the panel's button ≥ 48 px, axe clean.
 */
interface Ex { explode: number; explodeTarget: number; cut: number; frames: number; stage: { idle: boolean }; visibleSpots(): string[] }
type W = Window & { __tx?: Ex; __rmu?: Ex };
const PAGES = [
  { id: 'tx', url: '/#/gallery/tx', handle: '__tx' as const, groups: 6, inside: ['core', 'lvWinding', 'hvWinding'], tour: true },
  { id: 'rmu', url: '/#/gallery', handle: '__rmu' as const, groups: 8, inside: ['tank', 'busbar', 'switch', 'earthC'], tour: true },
];
async function open(page: Page, url: string, o: { lng?: 'ar' | 'en'; w?: number; reduce?: boolean } = {}) {
  await page.setViewportSize({ width: o.w ?? 900, height: 800 });
  if (o.reduce) await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript((l) => { localStorage.setItem('gs.lang', l); localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.q3d', 'low'); }, o.lng ?? 'ar');
  await page.goto(url);
  const hasGl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
  test.skip(!hasGl, 'no WebGL 2 in this browser');
}
const ex = (page: Page, h: '__tx' | '__rmu') => page.evaluate((h) => { const s = (window as W)[h]!; return { k: s.explode, to: s.explodeTarget, cut: s.cut }; }, h);

for (const P of PAGES) {
  test.describe(`exploded view: ${P.id}`, () => {
    test.setTimeout(240_000);

    test(`${P.id}: apart and back (reduced motion: a cut); cutaway closes; inside pins; text list and glossary`, async ({ page }) => {
      await open(page, P.url, { reduce: true });
      await page.waitForFunction((h) => !!(window as W)[h], P.handle, { timeout: 60_000 });
      const panel = page.locator('[data-test=explode-panel]');
      await expect(panel.locator('[data-test=ex-list] li')).toHaveCount(P.groups);
      // every group carries its numbers on the model, except the RMU's enclosure, which has no listed part of its own (review r1 I-2)
      const lis = panel.locator('[data-test=ex-list] li');
      for (const li of await lis.all()) if ((await li.getAttribute('data-ex')) !== 'shell') await expect(li).toContainText('(');
      if (P.id === 'rmu') { await expect(lis.filter({ hasText: '(' })).toHaveCount(P.groups - 1); await expect(panel.locator('li[data-ex=tank]')).toContainText(/gauge|مقياس/); }
      // the cutaway first, then apart: the cut goes back to 0
      await page.locator(`[data-test=${P.id}-cut]`).fill('60');
      await page.locator(`[data-test=${P.id}-cut]`).dispatchEvent('input');
      await expect.poll(async () => (await ex(page, P.handle)).cut).toBeGreaterThan(0.5);
      await panel.locator('[data-test=explode]').click();
      await expect(panel.locator('[data-test=explode]')).toHaveAttribute('aria-pressed', 'true');
      await expect.poll(async () => ex(page, P.handle)).toEqual({ k: 1, to: 1, cut: 0 });
      await page.waitForFunction(([h, ids]) => { const s = (window as W)[h as '__tx']!; const v = s.visibleSpots(); return s.stage.idle && (ids as string[]).some((i) => v.includes(i)); }, [P.handle, P.inside] as const, { timeout: 90_000, polling: 250 });
      // moving the cutaway puts the parts back
      await page.locator(`[data-test=${P.id}-cut]`).fill('40');
      await page.locator(`[data-test=${P.id}-cut]`).dispatchEvent('input');
      await expect(panel.locator('[data-test=explode]')).toHaveAttribute('aria-pressed', 'false');
      await expect.poll(async () => (await ex(page, P.handle)).k).toBe(0);
      // apart again, then a guided tour stop shows the assembled unit
      await panel.locator('[data-test=explode]').click();
      await expect.poll(async () => (await ex(page, P.handle)).k).toBe(1);
      await page.locator('[data-test=tour-start]').click();
      await expect(panel.locator('[data-test=explode]')).toHaveAttribute('aria-pressed', 'false');
      await expect.poll(async () => (await ex(page, P.handle)).k).toBe(0);
      // the glossary defines the names
      await expect(panel.locator('[data-test=ex-gloss]')).toHaveAttribute('href', '#/glossary');
    });

    test(`${P.id}: with motion the parts ease apart over several frames`, async ({ page }) => {
      await open(page, P.url, { lng: 'en' });
      await page.waitForFunction((h) => !!(window as W)[h], P.handle, { timeout: 60_000 });
      await page.locator('[data-test=explode]').click();
      // part way: neither 0 nor 1 at some frame, then 1
      await page.waitForFunction((h) => { const k = (window as W)[h]!.explode; return k > 0 && k < 1; }, P.handle, { timeout: 90_000, polling: 50 });
      await page.waitForFunction((h) => (window as W)[h]!.explode === 1, P.handle, { timeout: 120_000, polling: 250 });
      await page.locator('[data-test=explode]').click();
      await page.waitForFunction((h) => (window as W)[h]!.explode === 0, P.handle, { timeout: 120_000, polling: 250 });
    });

    for (const w of [360, 412]) test(`${P.id}: phone ${w} px, exploded: no sideways scroll, 48 px button, axe`, async ({ page }) => {
      await open(page, P.url, { w, reduce: true });
      await page.waitForFunction((h) => !!(window as W)[h], P.handle, { timeout: 60_000 });
      await page.locator('[data-test=explode]').click();
      await expect.poll(async () => (await ex(page, P.handle)).k).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      const b = (await page.locator('[data-test=explode]').boundingBox())!;
      expect(b.height).toBeGreaterThanOrEqual(47.5);
      // the glossary link stands alone: a full touch target too (review r1 I-3)
      const gl = (await page.locator('[data-test=ex-gloss]').boundingBox())!;
      expect(gl.height).toBeGreaterThanOrEqual(47.5);
      const r = await new AxeBuilder({ page } as never).include('[data-test=explode-panel]').analyze();
      expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);
    });
  });
}

test('rmu: taking the unit apart ends a running switching sequence; a sequence puts it back together', async ({ page }) => {
  test.setTimeout(240_000);
  await open(page, '/#/gallery', { reduce: true });
  await page.waitForFunction(() => !!(window as W).__rmu, null, { timeout: 60_000 });
  await page.locator('[data-test=seq-start]').click();
  await expect(page.locator('[data-test=seq-caption]')).toBeVisible();
  await page.locator('[data-test=explode]').click();
  await expect(page.locator('[data-test=seq-caption]')).toHaveCount(0);
  await expect.poll(async () => (await ex(page, '__rmu')).k).toBe(1);
  await page.locator('[data-test=seq-start]').click();
  await expect(page.locator('[data-test=explode]')).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(async () => (await ex(page, '__rmu')).k).toBe(0);
});

test('glossary: the exploded views\' part names are defined', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('gs.lang', 'en'));
  await page.goto('/#/glossary');
  for (const t of ['Exploded view', 'Conservator', 'Off-circuit tap changer (de-energised, DETC)', 'Voltage presence indicating system (VPIS)', 'Earth bar', 'Three-position switch', 'Cable compartment', 'Fault-current path', 'Star point (neutral point)']) await expect(page.locator('dl.glossary dt', { hasText: t }).first()).toBeVisible();
  expect(await page.locator('body').innerText()).not.toMatch(/[–—]/);
});
