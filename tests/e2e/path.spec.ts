import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// «المسار» home (D-095): one hero with one button, the path from existing progress, the phone tab bar, deep links.
const init = (page: Page, lang: 'ar' | 'en', extra: Record<string, string> = {}) =>
  page.addInitScript(([l, e]) => { localStorage.setItem('gs.lang', l as string); for (const [k, v] of Object.entries(e as Record<string, string>)) localStorage.setItem(k, v); }, [lang, extra] as const);
const axe = async (page: Page) => (await new AxeBuilder({ page } as never).analyze()).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes[0]?.target}`);

for (const lang of ['ar', 'en'] as const) {
  test(`path home (${lang}): one start for a new learner, axe clean, four tabs`, async ({ page }) => {
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(e.message));
    // D-106: a first launch opens the 3D journey (tests/e2e/journey.spec.ts); once it was opened, the home shows the path
    await init(page, lang, { 'gs.journey.u0': '{"step":0,"max":0,"done":false,"updatedAt":1}' });
    await page.goto('/#/');
    await expect(page.locator('[data-test=path-hero]')).toBeVisible();
    await expect(page.locator('[data-test=path-go]')).toHaveAttribute('href', '#/journey/u0');
    await expect(page.locator('.pt-hero .primary')).toHaveCount(1); // one primary action
    await expect(page.locator('[data-test=station-journey\\:u0]')).toHaveAttribute('aria-current', 'step');
    const nav = page.getByRole('navigation', { name: lang === 'ar' ? 'التنقل الرئيسي' : 'Main navigation' });
    await expect(nav.getByRole('link')).toHaveText(lang === 'ar' ? [/تيّار/, 'المسار', 'استكشف', 'الموسوعة', 'الإعدادات'] : [/Tayyar/, 'Path', 'Explore', 'Codex', 'Settings']);
    await expect(nav.getByRole('link', { name: lang === 'ar' ? 'المسار' : 'Path' })).toHaveAttribute('aria-current', 'page');
    await page.waitForTimeout(500); // the screen's entry fade (axe measures contrast through the opacity)
    expect(await axe(page)).toEqual([]);
    // a folded unit opens on a tap: nothing is locked
    await page.locator('[data-test=unit-3] summary').click();
    await expect(page.locator('[data-test=station-lab\\:idmt]')).toHaveAttribute('href', '#/lab/idmt');
    expect(errs).toEqual([]);
  });
}

test('path home: a returning learner continues where the stored progress says, with a skip link on a lab', async ({ page }) => {
  // D-106 order: after the journey, the basics; since D-107 Unit 1's 3D lessons first, then its labs; lessons 1-2 stay
  // done in unit 4
  const done = '{"step":12,"max":12,"done":true,"updatedAt":1}';
  const base = { 'gs.tutorial': '1', 'gs.career': JSON.stringify({ xp: 20, codex: [], done: ['lesson1', 'lesson2'], incidents: [] }), 'gs.path.seen': '["gallery:rmu"]', 'gs.journey.u0': '{"step":16,"max":16,"done":true,"updatedAt":1}' };
  await init(page, 'en', base);
  await page.goto('/#/');
  await expect(page.locator('[data-test=path-go]')).toHaveAttribute('href', '#/journey/u1-1');
  await expect(page.locator('[data-test=path-skip]')).toHaveCount(0);
  await page.evaluate((d) => { for (const k of ['u1-1', 'u1-2', 'u1-3', 'u1-4']) localStorage.setItem(`gs.journey.${k}`, d); }, done);
  await page.reload();
  await expect(page.locator('[data-test=path-go]')).toHaveAttribute('href', '#/lab/power');
  await expect(page.locator('[data-test=path-skip]')).toHaveAttribute('href', '#/recall?skip=lab:power');
  await expect(page.locator('[data-test=station-lesson1]')).toContainText('Done');
  // the lab skip test opens with the lab's name
  await page.locator('[data-test=path-skip]').click();
  await expect(page.locator('h1')).toContainText('AC power');
  // visiting an exhibit is recorded for the path
  await page.goto('/#/gallery/tx');
  await expect(page.locator('.rmu-page')).toBeVisible();
  expect(JSON.parse(await page.evaluate(() => localStorage.getItem('gs.path.seen') ?? '[]'))).toContain('gallery:tx');
});

test('phone: the tab bar sits at the bottom with ≥ 44 px targets; old deep links still open', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await init(page, 'ar');
  await page.goto('/#/');
  const bar = (await page.locator('.tb-items').boundingBox())!;
  expect(bar.y + bar.height).toBeGreaterThan(735);
  for (const a of await page.locator('.tb-item').all()) { const b = (await a.boundingBox())!; expect(b.height).toBeGreaterThanOrEqual(44); expect(b.width).toBeGreaterThanOrEqual(44); }
  for (const [route, sel] of [['/control', '.hub'], ['/lab/sc', '.lab'], ['/gallery/rmu', '.rmu-page'], ['/field/isolate', '.rmu-page'], ['/gallery/substation', '.rmu-page'], ['/lab/idmt', '.lab'], ['/codex', 'main h1'], ['/recall', 'main h1'], ['/shift?p=garbage', '[data-test=shift-lost]']] as const) {
    await page.goto(`/#${route}`);
    await expect(page.locator(sel).first()).toBeVisible();
  }
  await page.goto('/#/map');
  await expect(page).toHaveURL(/#\/explore$/);
  await expect(page.locator('.map-svg')).toBeVisible();
  await ctx.close();
});

test('theme: the old saved default (dark) follows the device once; a choice made in Settings is kept', async ({ browser }) => {
  const ctx = await browser.newContext({ colorScheme: 'light' });
  const page = await ctx.newPage();
  await page.addInitScript(() => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('gs.theme', 'dark'); sessionStorage.setItem('seeded', '1'); } });
  await page.goto('/#/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  // choose dark in Settings: kept across reloads
  await page.goto('/#/settings');
  await page.getByRole('radiogroup', { name: /المظهر|Theme/ }).getByRole('radio', { name: /داكن|Dark/ }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => localStorage.getItem('gs.themeSet'))).toBe('1');
  await ctx.close();
});
