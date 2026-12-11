import { test, expect } from '@playwright/test';

/**
 * Arabic font subset (D-084): on the main Arabic pages every Arabic character is drawn from the subset face
 * "Tayyar Arabic"; the full IBM Plex Sans Arabic files (the fallback for characters outside the subset) are never
 * fetched. tests/unit/arabic-font.test.ts checks the cmap against every Arabic character in src/.
 */
const ROUTES = ['/', '/control', '/lab', '/lab/idmt', '/lab/pv', '/lab/cable', '/gallery/rmu', '/field/isolate', '/play?v=1&s=777&d=easy',
  '/codex', '/settings', '/review?c=c1', '/inspect?s=R1-2', '/glossary', '/notes', '/about', '/recall'];

test('Arabic pages use the subset face only', async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => { localStorage.setItem('gs.lang', 'ar'); localStorage.setItem('gs.tutorial', '1'); });
  const full: string[] = [], sub: string[] = [];
  page.on('request', (r) => {
    const u = r.url();
    if (/ibm-plex-sans-arabic-arabic-\d+-normal/.test(u)) full.push(u.split('/').pop()!);
    if (/tayyar-arabic-\d+/.test(u)) sub.push(u.split('/').pop()!);
  });
  for (const r of ROUTES) {
    await page.goto(`/#${r}`);
    await expect(page.locator('main h1, main .goal b').first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(full, `full Arabic face fetched on ${r}`).toEqual([]);
  }
  expect(sub.length).toBeGreaterThan(0);
  expect(await page.evaluate(() => [...document.fonts].some((f) => f.family.replace(/"/g, '') === 'Tayyar Arabic' && f.status === 'loaded'))).toBe(true);
});
