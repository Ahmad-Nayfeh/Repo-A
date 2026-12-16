import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// The district map (D-056): accessible in both languages, every place reachable by keyboard, fits 360 px, motion off
// under reduced motion, links open the right routes, the tabs and the next-step card.
const init = (page: Page, lang: 'ar' | 'en', extra: Record<string, string> = {}) =>
  page.addInitScript(([l, e]) => { localStorage.setItem('gs.lang', l as string); for (const [k, v] of Object.entries(e as Record<string, string>)) localStorage.setItem(k, v); }, [lang, extra] as const);

for (const lang of ['ar', 'en'] as const) {
  test(`map (${lang}): accessible, keyboard reaches every place, no errors`, async ({ page }) => {
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await init(page, lang);
    await page.goto('/#/map');
    await expect(page.locator('.map-svg')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    const nav = page.getByRole('navigation', { name: lang === 'ar' ? 'التنقل الرئيسي' : 'Main navigation' });
    await expect(nav.getByRole('link', { name: lang === 'ar' ? 'استكشف' : 'Explore' })).toHaveAttribute('aria-current', 'page');
    await expect(nav.getByRole('link')).toHaveText(lang === 'ar' ? [/تيّار/, 'المسار', 'استكشف', 'الموسوعة', 'الإعدادات'] : [/Tayyar/, 'Path', 'Explore', 'Codex', 'Settings']);
    // finite entry animations (screen fade, sheet slide) first: axe measures contrast through their opacity
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity), null, { timeout: 5000 }).catch(() => {});
    const r = await new AxeBuilder({ page } as never).analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);

    // the list is the accessible map: one link per place; pins over the illustration are pointer-only
    const places = await page.locator('.mp-list [data-test^="place-"]').evaluateAll((ns) => ns.map((n) => n.getAttribute('data-test')));
    // places appear as their content is released (D-056), so the test checks order and pins, not a fixed list
    const main = places.filter((p) => /^place-[a-z]+$/.test(p ?? ''));
    expect(main.filter((p) => ['place-control', 'place-lab', 'place-yard', 'place-codex'].includes(p!))).toEqual(['place-control', 'place-lab', 'place-yard', 'place-codex']);
    expect(main[0]).toBe('place-control');
    await expect(page.locator('.mp-pin')).toHaveCount(main.length);
    for (const pin of await page.locator('.mp-pin').all()) { await expect(pin).toHaveAttribute('tabindex', '-1'); await expect(pin).toHaveAttribute('aria-hidden', 'true'); }
    const reached = new Set<string>();
    for (let i = 0; i < 40 && reached.size < places.length; i++) {
      await page.keyboard.press('Tab');
      const d = await page.evaluate(() => document.activeElement?.getAttribute('data-test') ?? '');
      if (d.startsWith('place-')) {
        reached.add(d);
        const ring = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
        expect(ring).not.toBe('none');
      }
    }
    expect([...reached].sort()).toEqual([...places].sort());
    // targets: every link on the map page is at least 44 px tall
    for (const a of await page.locator('.map-page a').all()) expect((await a.boundingBox())!.height).toBeGreaterThanOrEqual(43.9);
    expect(errs).toEqual([]);
  });
}

test('map at 360 px: no sideways scroll, pins inside the map, places reachable', async ({ browser }) => {
  for (const lang of ['ar', 'en'] as const) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
    const page = await ctx.newPage();
    await init(page, lang, { 'gs.dev.labs': '1' });
    await page.goto('/#/map');
    await expect(page.locator('.map-svg')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    const stage = (await page.locator('.mp-stage').boundingBox())!;
    expect(stage.width).toBeLessThanOrEqual(360);
    for (const pin of await page.locator('.mp-pin').all()) {
      const b = (await pin.boundingBox())!;
      expect(b.x).toBeGreaterThanOrEqual(stage.x - 1);
      expect(b.x + b.width).toBeLessThanOrEqual(stage.x + stage.width + 1);
      expect(b.height).toBeGreaterThanOrEqual(43.9); // sub-pixel rounding of a 44 px pin
    }
    // the last place in the list can be scrolled to (no pinch, no sideways pan)
    await page.locator('[data-test=place-codex]').scrollIntoViewIfNeeded();
    await expect(page.locator('[data-test=place-codex]')).toBeInViewport();
    await ctx.close();
  }
});

test('map: reduced motion stops the cable animation', async ({ browser }) => {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    const ctx = await browser.newContext({ reducedMotion });
    const page = await ctx.newPage();
    await init(page, 'en');
    await page.goto('/#/map');
    await expect(page.locator('.map-svg .flow').first()).toBeAttached();
    const anims = await page.evaluate(() => [...document.querySelectorAll('.map-svg .flow, .map-svg .beacon, .mp-pin')].map((e) => getComputedStyle(e).animationName + '|' + getComputedStyle(e, '::before').animationName));
    if (reducedMotion === 'reduce') expect(anims.every((a) => a.split('|').every((x) => x === 'none' || x === ''))).toBe(true);
    else expect(anims.some((a) => a.startsWith('mp-flow'))).toBe(true);
    const running = await page.evaluate(() => document.getAnimations().filter((a) => (a as CSSAnimation).animationName?.startsWith('mp-')).length);
    if (reducedMotion === 'reduce') expect(running).toBe(0); else expect(running).toBeGreaterThan(0);
    await ctx.close();
  }
});

test('map: places open the right routes; the lab catalogue is under the explore tab', async ({ page }) => {
  await init(page, 'en');
  await page.goto('/#/map');
  await expect(page).toHaveURL(/#\/explore$/); // the map is «استكشف» (D-095): the old address redirects
  await expect(page.locator('.map-svg')).toBeVisible();
  await expect(page.locator('[data-test=place-yard]')).toHaveAttribute('href', '#/lab/tx'); // tx released (D-059)
  await page.locator('[data-test=place-lab]').click();
  await expect(page).toHaveURL(/#\/lab$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lab');
  await expect(page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Explore' })).toHaveAttribute('aria-current', 'page');
  await page.goto('/#/map');
  await page.locator('[data-test=place-codex]').click();
  await expect(page).toHaveURL(/#\/codex$/);
  await page.goto('/#/map');
  await page.locator('[data-test=place-control]').click();
  await expect(page).toHaveURL(/#\/control$/);
  await expect(page.locator('.hub')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Explore' })).toHaveAttribute('aria-current', 'page');
  await page.goto('/#/map');
  await page.locator('[data-test=place-yard]').click();
  await expect(page).toHaveURL(/#\/lab\/tx$/);
  await expect(page.locator('.lab')).toBeVisible();
  // a pointer on the illustration works too
  await page.goto('/#/map');
  await page.locator('.mp-pin').nth(1).click();
  await expect(page).toHaveURL(/#\/lab$/);
});

test('map: developer flag opens labs not yet released, as the catalogue does', async ({ page }) => {
  await init(page, 'en', { 'gs.dev.labs': '1' });
  await page.goto('/#/map');
  await expect(page.locator('[data-test=place-yard]')).toHaveAttribute('href', '#/lab/tx');
  // the place cards carry one link each (D-078); every lab of a place is in the catalogue
  await page.goto('/#/lab');
  for (const l of ['tx', 'load', 'power']) await expect(page.locator(`[data-test=lab-${l}]`)).toHaveAttribute('href', `#/lab/${l}`);
});

test('map: next-step card is the path\'s next station (D-095), never locks', async ({ page }) => {
  await init(page, 'en');
  await page.goto('/#/explore');
  // a new learner: Unit 0's journey, as on the path home (D-106)
  await expect(page.locator('[data-test=map-next-go]')).toHaveAttribute('href', '#/journey/u0');
  await expect(page.locator('[data-test=map-mode-engineer]')).toHaveCount(0); // no start-mode picker any more
  // the journey finished: the basics come next, in the concept map's order
  await page.evaluate(() => { localStorage.setItem('gs.journey.u0', JSON.stringify({ step: 16, max: 16, done: true, updatedAt: 1 })); });
  await page.reload();
  await expect(page.locator('[data-test=map-next-go]')).toHaveAttribute('href', '#/journey/u1-1');
  // Unit 1's 3D lessons finished (D-107): its labs, as practice
  await page.evaluate(() => { for (const k of ['u1-1', 'u1-2', 'u1-3', 'u1-4']) localStorage.setItem(`gs.journey.${k}`, JSON.stringify({ step: 12, max: 12, done: true, updatedAt: 1 })); });
  await page.reload();
  await expect(page.locator('[data-test=map-next-go]')).toHaveAttribute('href', '#/lab/power');
  // both basics labs tried: the unit's check comes next (a station, not a lock)
  await page.evaluate(() => { for (const k of ['power.ac', 'power.pq', 'power.cable', 'power.pfc', '3ph.yd', '3ph.neutral', '3ph.power']) localStorage.setItem(`gs.skills.${k}`, JSON.stringify({ streak: 1, ok: 1, n: 1, updatedAt: 1 })); });
  await page.reload();
  await expect(page.locator('[data-test=map-next-go]')).toHaveAttribute('href', '#/recall?skip=unit:1');
  // every place stays a link
  const all = await page.locator('.mp-list [data-test^="place-"]').count();
  await expect(page.locator('.mp-list a[data-test^="place-"]')).toHaveCount(all);
});
