import { test, expect, type Browser, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * In-app motion setting (D-074): `gs.motion` = reduce stops the map's cable animation and the 3D camera flights even
 * when the OS asks for nothing; = full keeps them running when the OS asks for reduced motion; the setting applies
 * live (no reload); the control works from the keyboard and is axe clean at 360 px in both languages.
 * Assertions are those of map.spec ("reduced motion"), three.spec and rmu.spec.
 */
type R = { frames: number; reduced: boolean; stage: { idle: boolean }; focus?(id: string, close?: boolean): void };
type W = Window & { __city?: R; __rmu?: R };

const ctxFor = async (browser: Browser, os: 'reduce' | 'no-preference', store: Record<string, string>, w = 640, h = 560) => {
  const ctx = await browser.newContext({ reducedMotion: os, viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.addInitScript((e) => { for (const [k, v] of Object.entries(e)) localStorage.setItem(k, v); }, { 'gs.lang': 'en', ...store });
  return { ctx, page };
};
const mapAnims = async (page: Page) => {
  await expect(page.locator('.map-svg .flow').first()).toBeAttached();
  const names = await page.evaluate(() => [...document.querySelectorAll('.map-svg .flow, .map-svg .beacon, .mp-pin')].map((e) => getComputedStyle(e).animationName + '|' + getComputedStyle(e, '::before').animationName));
  const running = await page.evaluate(() => document.getAnimations().filter((a) => (a as CSSAnimation).animationName?.startsWith('mp-')).length);
  return { stopped: names.every((a) => a.split('|').every((x) => x === 'none' || x === '')), flowing: names.some((a) => a.startsWith('mp-flow')), running };
};
const gl = async (page: Page) => test.skip(!(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))), 'no WebGL 2');
const idle = (page: Page, k: '__city' | '__rmu') => page.waitForFunction((k) => { const r = (window as W)[k]!; return r.stage.idle && r.frames > 0; }, k, { timeout: 90_000, polling: 250 });
const frames = (page: Page, k: '__city' | '__rmu') => page.evaluate((k) => (window as W)[k]!.frames, k);

test('map: OS no-preference + setting reduce stops the cable animation; OS reduce + setting full runs it', async ({ browser }) => {
  {
    const { ctx, page } = await ctxFor(browser, 'no-preference', { 'gs.motion': 'reduce' });
    await page.goto('/#/map');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');
    const a = await mapAnims(page);
    expect(a.stopped).toBe(true);
    expect(a.running).toBe(0);
    await ctx.close();
  }
  {
    const { ctx, page } = await ctxFor(browser, 'reduce', { 'gs.motion': 'full' });
    await page.goto('/#/map');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'full');
    const a = await mapAnims(page);
    expect(a.flowing).toBe(true);
    expect(a.running).toBeGreaterThan(0);
    await ctx.close();
  }
});

test('settings: chosen from the keyboard, applies live without reload, stored as gs.motion', async ({ browser }) => {
  const { ctx, page } = await ctxFor(browser, 'no-preference', {}, 900, 800);
  await page.goto('/#/map');
  expect((await mapAnims(page)).running).toBeGreaterThan(0);
  await page.evaluate(() => { (window as Window & { __same?: boolean }).__same = true; });
  await page.goto('/#/settings');
  const group = page.getByRole('radiogroup', { name: /Motion/ });
  await expect(group.getByRole('radio', { name: 'Follow device' })).toHaveAttribute('aria-checked', 'true');
  await group.getByRole('radio', { name: 'Follow device' }).focus();
  await page.keyboard.press('Tab');
  await expect(group.getByRole('radio', { name: 'Reduced' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(group.getByRole('radio', { name: 'Reduced' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduce');
  expect(await page.evaluate(() => localStorage.getItem('gs.motion'))).toBe('reduce');
  await page.goto('/#/map');
  expect(await page.evaluate(() => (window as Window & { __same?: boolean }).__same)).toBe(true); // no reload
  const a = await mapAnims(page);
  expect(a.stopped && a.running === 0).toBe(true);
  // back to «follow device» removes the key
  await page.goto('/#/settings');
  await group.getByRole('radio', { name: 'Follow device' }).press('Space');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'full');
  expect(await page.evaluate(() => localStorage.getItem('gs.motion'))).toBeNull();
  await ctx.close();
});

test('settings at 360 px, both languages: motion control visible, no sideways scroll, axe serious/critical clean', async ({ browser }) => {
  for (const lng of ['ar', 'en'] as const) {
    const { ctx, page } = await ctxFor(browser, 'no-preference', { 'gs.lang': lng }, 360, 740);
    await page.goto('/#/settings');
    const group = page.getByRole('radiogroup', { name: lng === 'ar' ? /الحركة/ : /Motion/ });
    await expect(group.getByRole('radio')).toHaveCount(3);
    if (lng === 'ar') for (const n of ['حسب الجهاز', 'مخفَّفة', 'كاملة']) await expect(group.getByRole('radio', { name: n })).toBeVisible();
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over, lng).toBeLessThanOrEqual(0);
    const r = await new AxeBuilder({ page } as never).include('.settings-page').analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id), lng).toEqual([]);
    await ctx.close();
  }
});

test.describe('3D', () => {
  test.setTimeout(240_000);

  test('city: OS no-preference + setting reduce: camera flight is a cut; OS reduce + setting full: not reduced', async ({ browser }) => {
    {
      const { ctx, page } = await ctxFor(browser, 'no-preference', { 'gs.motion': 'reduce', 'gs.view': '3d', 'gs.viewV3': '1', 'gs.q3d': 'high' });
      await page.goto('/#/play?s=6');
      await gl(page);
      await page.waitForFunction(() => !!(window as W).__city, null, { timeout: 60_000 });
      expect(await page.evaluate(() => (window as W).__city!.reduced)).toBe(true);
      await idle(page, '__city');
      const a = await frames(page, '__city');
      await page.evaluate(() => (window as W).__city!.focus!('R1-2', true));
      await idle(page, '__city');
      expect(await frames(page, '__city') - a).toBeLessThanOrEqual(3);
      await ctx.close();
    }
    {
      const { ctx, page } = await ctxFor(browser, 'reduce', { 'gs.motion': 'full', 'gs.view': '3d', 'gs.viewV3': '1' });
      await page.goto('/#/play?s=6');
      await gl(page);
      await page.waitForFunction(() => !!(window as W).__city, null, { timeout: 60_000 });
      expect(await page.evaluate(() => (window as W).__city!.reduced)).toBe(false);
      await ctx.close();
    }
  });

  test('rmu: OS no-preference + setting reduce: an operation is a cut, then idle', async ({ browser }) => {
    const { ctx, page } = await ctxFor(browser, 'no-preference', { 'gs.motion': 'reduce', 'gs.q3d': 'high', 'gs.lang': 'ar' }, 900, 700);
    await page.goto('/#/gallery/rmu');
    await gl(page);
    await page.waitForFunction(() => !!(window as W).__rmu, null, { timeout: 60_000 });
    expect(await page.evaluate(() => (window as W).__rmu!.reduced)).toBe(true);
    await idle(page, '__rmu');
    const a = await frames(page, '__rmu');
    await page.locator('[data-test="op-open"]').focus();
    await page.keyboard.press('Enter');
    await idle(page, '__rmu');
    expect(await frames(page, '__rmu') - a).toBeLessThanOrEqual(3);
    await ctx.close();
  });
});
