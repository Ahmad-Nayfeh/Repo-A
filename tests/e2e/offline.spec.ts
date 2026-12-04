import { test, expect } from '@playwright/test';

// Offline gate (PLAN §9): after one visit the app and the labs open with no network (service worker, web only).
test('works offline after the first visit', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.waitForFunction(async () => (await caches.keys()).some((k) => k.startsWith('tayyar-')));
  await page.waitForTimeout(1000);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#app > *').first()).toBeVisible();
  await page.evaluate(() => { localStorage.setItem('gs.dev.labs', '1'); location.hash = '#/lab/idmt'; });
  await expect(page.locator('.lab')).toBeVisible();
});
