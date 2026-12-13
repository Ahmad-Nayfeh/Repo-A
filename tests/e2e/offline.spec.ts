import { test, expect, type Page } from '@playwright/test';

// Offline gate (PLAN §9): after one visit the app and the labs open with no network (service worker, web only).
// The Lighthouse pass (D-084) widened it: every main route, a lab, the 3D gallery and the game, both by an in-app
// hash change and by a full reload while offline; the precache holds the display face, the lab and the 3D chunks.

async function cached(page: Page): Promise<string[]> {
  return page.evaluate(async () => {
    const k = (await caches.keys()).find((x) => x.startsWith('tayyar-'));
    if (!k) return [];
    return (await (await caches.open(k)).keys()).map((r) => new URL(r.url).pathname.split('/').pop() ?? '');
  });
}

/** What each route shows when it works (not the «loading» placeholder). */
const ROUTES: [string, (p: Page) => Promise<void>][] = [
  ['#/', async (p) => { await expect(p.locator('[data-test=path-hero]')).toBeVisible(); }],
  ['#/explore', async (p) => { await expect(p.locator('.map-svg')).toBeVisible(); }],
  ['#/control', async (p) => { await expect(p.locator('main h1')).toBeVisible(); }],
  ['#/lab', async (p) => { await expect(p.locator('a[href="#/lab/idmt"]').first()).toBeVisible(); }],
  ['#/lab/idmt', async (p) => { await expect(p.locator('.lab')).toBeVisible(); }],
  ['#/lab/pv', async (p) => { await expect(p.locator('.lab')).toBeVisible(); }],
  ['#/gallery/rmu', async (p) => {
    await expect(p.locator('.rmu-page')).toBeVisible();
    const gl = await p.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
    const tap = p.locator('[data-test=start-3d]'); // software renderer: the model starts on a tap (D-084)
    if (gl) await tap.or(p.locator('.rmu-stage canvas')).first().waitFor();
    if (gl && await tap.isVisible()) await tap.click();
    if (gl) await p.waitForFunction(() => { const r = (window as unknown as { __rmu?: { frames: number; disposed: boolean } }).__rmu; return !!r && !r.disposed && r.frames > 0; }, null, { timeout: 60_000 });
  }],
  ['#/play?v=1&s=777&d=easy', async (p) => { await expect(p.locator('.goal b')).toBeVisible(); }],
  ['#/codex', async (p) => { await expect(p.getByRole('progressbar')).toBeVisible(); }], // the codex chunk rendered
  ['#/settings', async (p) => { await expect(p.locator('main h1')).toBeVisible(); }],
];

test('works offline after the first visit: every main route, a lab, the 3D gallery and the game', async ({ page, context }) => {
  test.setTimeout(240_000);
  await page.goto('/');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.waitForFunction(async () => (await caches.keys()).some((k) => k.startsWith('tayyar-')));
  await page.waitForTimeout(1000);
  const pre = await cached(page);
  for (const re of [/^readex-pro-arabic-600-normal-.*\.woff2$/, /^readex-pro-latin-600-normal-.*\.woff2$/, /^ibm-plex-sans-arabic-arabic-400-normal-.*\.woff2$/,
    /^tayyar-arabic-400-.*\.woff2$/, /^ar-.*\.js$/, /^en-.*\.js$/, /^GameRoute-.*\.js$/, /^three-.*\.js$/, /^scene-.*\.js$/, /^RmuPage-.*\.js$/, /^IdmtLab-.*\.js$/, /^PvLab-.*\.js$/, /^index-.*\.css$/, /^index\.html$/]) {
    expect(pre.some((f) => re.test(f)), `precached: ${re}`).toBe(true);
  }

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#app > *').first()).toBeVisible();
  // in-app navigation with the network off
  for (const [hash, ok] of ROUTES) {
    await page.evaluate((h) => { location.hash = h; }, hash);
    await ok(page);
  }
  // both languages' strings are precached: switching language works offline (D-084: they are separate chunks)
  await page.evaluate(() => { location.hash = '#/settings'; });
  const was = await page.evaluate(() => document.documentElement.lang);
  const radios = page.locator('[aria-labelledby=st-lang] [role=radio]');
  await radios.first().waitFor();
  await radios.filter({ hasText: was === 'ar' ? 'English' : 'العربية' }).click();
  await expect.poll(() => page.evaluate(() => document.documentElement.lang)).not.toBe(was);
  // a full reload of each route with the network off (the service worker answers the navigation)
  for (const [hash, ok] of ROUTES) {
    await page.goto(`/${hash}`);
    await ok(page);
  }
});
