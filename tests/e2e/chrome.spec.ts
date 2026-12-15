import { test, expect } from '@playwright/test';

// D-098 app chrome on phones: the top app bar (back arrow on sub-pages, the title once the page title scrolls under it),
// the 80 px navigation bar with its indicator pill, the back arrow's history rule, the page transition and the motion
// setting. Tablets and desktop keep the D-078 bar (no back arrow, breadcrumbs shown).
for (const lang of ['ar', 'en'] as const) {
  test(`app chrome (${lang}, 412 px): app bar, navigation bar, back arrow`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, hasTouch: true });
    await ctx.addInitScript((l) => { localStorage.setItem('gs.lang', l); localStorage.setItem('gs.view', '2d'); localStorage.setItem('gs.journey.u0', '{"step":0}'); }, lang); // the journey was opened (D-106), so the home shows the path
    const page = await ctx.newPage();

    // a tab root: the brand, no back arrow
    await page.goto('/#/');
    await expect(page.locator('main h1').first()).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('[data-test=app-back]')).toHaveCount(0);
    await expect(page.locator('.tb-brand')).toBeVisible();

    // the navigation bar: 80 px tall, every label shown, the current tab with its indicator pill
    const bar = (await page.locator('.tb-items').boundingBox())!;
    expect(Math.round(bar.height)).toBe(80);
    expect(Math.round(bar.y + bar.height)).toBe(915);
    for (const l of await page.locator('.tb-label').all()) await expect(l).toBeVisible();
    const pill = await page.locator('.tb-item.on .tb-ico').evaluate((e) => { const r = e.getBoundingClientRect(); return { w: r.width, h: r.height, bg: getComputedStyle(e).backgroundColor }; });
    expect(pill.w).toBe(64); expect(pill.h).toBe(32); expect(pill.bg).not.toBe('rgba(0, 0, 0, 0)');

    // in-app navigation: the back arrow goes back in history
    await page.locator('[data-test=path-explore]').click();
    await expect(page).toHaveURL(/#\/explore$/);
    await page.goto('/#/control');
    await expect(page.locator('main h1').first()).toBeVisible({ timeout: 20_000 });
    const back = page.locator('[data-test=app-back]');
    await expect(back).toBeVisible();
    const bb = (await back.boundingBox())!;
    expect(bb.width).toBeGreaterThanOrEqual(48); expect(bb.height).toBeGreaterThanOrEqual(48);
    // focus order follows the screen (review I-4): from the back arrow into the page, the navigation bar last
    await back.focus();
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('.tb-items'))).toBe(false);
    expect(await page.evaluate(() => { const a = [...document.querySelectorAll('main a[href], main button')].filter((e) => (e as HTMLElement).offsetParent); return !!a[a.length - 1]?.closest('.tb-items'); })).toBe(true);
    await expect(page.locator('header.tabbar')).toHaveCount(1);
    await expect(page.locator('nav.tb-nav')).toHaveAttribute('aria-label', /.+/);
    await back.click();
    await expect(page).toHaveURL(/#\/explore$/);

    // the title appears in the bar once the page title has scrolled under it
    await page.goto('/#/codex');
    await expect(page.locator('main h1').first()).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('.tb-title')).toBeHidden();
    await page.mouse.wheel(0, 600);
    await expect(page.locator('.tabbar.tb-collapsed .tb-title')).toBeVisible();
    await expect(page.locator('.tb-title')).toHaveText((await page.locator('main h1').first().textContent())!.trim());
    await expect(page.locator('.tabbar')).toHaveClass(/tb-raised/);
    await ctx.close();
  });
}

test('app chrome: a deep link goes up to its parent, not out of the app', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
  await ctx.addInitScript(() => { localStorage.setItem('gs.lang', 'ar'); });
  const page = await ctx.newPage();
  await page.goto('/#/glossary');
  await expect(page.locator('main h1').first()).toBeVisible({ timeout: 20_000 });
  await page.locator('[data-test=app-back]').click();
  await expect(page).toHaveURL(/#\/settings$/);
  // the parent replaced the deep link: no in-app step is left behind it
  expect(await page.evaluate(() => (history.state as { d?: number } | null)?.d)).toBe(0);
  await ctx.close();
});

test('app chrome: page transition only with motion; desktop keeps breadcrumbs and no back arrow', async ({ browser }) => {
  for (const motion of ['full', 'reduce'] as const) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await ctx.addInitScript((m) => { localStorage.setItem('gs.lang', 'ar'); localStorage.setItem('gs.motion', m); }, motion);
    const page = await ctx.newPage();
    await page.goto('/#/settings');
    await expect(page.locator('main h1').first()).toBeVisible({ timeout: 20_000 });
    const anim = await page.locator('main .ds-page').first().evaluate((e) => getComputedStyle(e).animationName);
    expect(anim).toBe(motion === 'full' ? 'd098-in' : 'none');
    await ctx.close();
  }
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('/#/glossary');
  await expect(page.locator('main h1').first()).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('[data-test=app-back]')).toBeHidden();
  await expect(page.locator('.ds-crumbs')).toBeVisible();
  // the wide bar is the D-078/D-095 bar: one nav with the brand and the tabs, 20 px icons (review I-3)
  await expect(page.locator('nav.tabbar .tb-items')).toHaveCount(1);
  expect(await page.locator('.tb-ico svg').first().evaluate((e) => e.getBoundingClientRect().width)).toBe(20);
  await ctx.close();
});

// D-104 (review mobile-d098-r1 M-8 and the upgrade list): a lab sheet closes when its header is dragged down more than
// 80 px by touch and stays open after a short drag; the selected segment of a segmented button carries a check mark.
test('app chrome: drag a sheet down to close it; a check mark on the selected segment', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await ctx.addInitScript(() => { localStorage.setItem('gs.lang', 'en'); localStorage.setItem('gs.view', '2d'); });
  const page = await ctx.newPage();
  await page.goto('/#/lab/idmt');
  await page.locator('.lab-foot button.ghost').first().click();
  const head = page.locator('dialog.sheet .sheet-head');
  await expect(head).toBeVisible();
  const drag = (dy: number) => head.evaluate((h, d) => {
    const o = { pointerId: 7, pointerType: 'touch', bubbles: true, clientX: 100 };
    h.dispatchEvent(new PointerEvent('pointerdown', { ...o, clientY: 200 }));
    h.dispatchEvent(new PointerEvent('pointermove', { ...o, clientY: 200 + d / 2 }));
    h.dispatchEvent(new PointerEvent('pointerup', { ...o, clientY: 200 + d }));
  }, dy);
  await drag(40);
  await expect(page.locator('dialog.sheet')).toBeVisible();
  await drag(120);
  await expect(page.locator('dialog.sheet')).toHaveCount(0);
  // the focus goes back to the button that opened the sheet (review d104-r1 m-4)
  expect(await page.evaluate(() => !!document.activeElement?.closest('.lab-foot'))).toBe(true);

  await page.goto('/#/settings');
  const on = page.locator('.ds-seg button[aria-pressed="true"], .seg button[aria-pressed="true"], .ds-seg button.on, .seg button.on').first();
  await expect(on).toBeVisible({ timeout: 20_000 });
  expect(await on.evaluate((e) => getComputedStyle(e, '::before').content)).toMatch(/^"✓"/);
  // the mark never makes a segment wrap (review d104-r1 I-1): at 360 px every segment of every group stays one 48 px row
  for (const l of ['ar', 'en']) {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.evaluate((x) => localStorage.setItem('gs.lang', x), l); await page.reload();
    await expect(on).toBeVisible({ timeout: 20_000 });
    const tall = await page.locator('.ds-seg button, .seg button').evaluateAll((bs) => bs.filter((b) => b.getBoundingClientRect().height > 48.5).map((b) => b.textContent));
    expect(tall, l).toEqual([]);
  }
  await ctx.close();
});
