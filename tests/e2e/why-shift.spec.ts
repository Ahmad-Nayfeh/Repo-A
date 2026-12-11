import { test, expect, type Page } from '@playwright/test';

/* eslint-disable @typescript-eslint/no-explicit-any -- window.__gs test seam */

// «لماذا؟» from a finished shift (D-081): the results screen links an overload to the cable lab (screen 1), an earth
// fault to the short-circuit lab (screen 2) and the outage to the reliability lab (screen 1). Each lab shows the
// «من مناوبتك» card, keeps its predict-first keys, and its header button (or Back) returns to the same result.

/** Play a seeded shift to the end with the reference bot's actions, through the game's own replay address. */
async function playShift(page: Page, seed: number, d: 'easy' | 'normal' | 'hard', lang: 'ar' | 'en' = 'en') {
  await page.addInitScript((l) => { localStorage.setItem('gs.lang', l); localStorage.setItem('gs.view', '2d'); localStorage.setItem('gs.viewV3', '1'); localStorage.setItem('gs.tutorial', '1'); }, lang);
  await page.goto('/#/control');
  await page.waitForFunction(() => !!(window as any).__gs);
  const a = await page.evaluate(async ([s, dd]) => {
    const acts = await (window as any).__gs.botActions(s, dd);
    return btoa(unescape(encodeURIComponent(JSON.stringify(acts)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }, [seed, d] as const);
  await page.goto(`/#/play?v=1&s=${seed}&d=${d}&a=${a}`);
  await expect(page.locator('.results')).toBeVisible();
}

async function resultText(page: Page) { return page.locator('.results .metrics').innerText(); }

test('overload → cable lab screen 1 with the shift card; the rating waits for screen 1; back returns to the same result', async ({ page }) => {
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await playShift(page, 8, 'normal');
  const before = await resultText(page);
  const live = await page.evaluate(() => { const s = (window as any).__gs.session(); return { uid: s.uid, ov: s.sim.metrics().overloadMin }; });
  expect(live.ov).toBeGreaterThan(0);
  await page.locator('[data-test=why-overload]').click();
  await expect(page).toHaveURL(/#\/lab\/cable\?s=1&p=/);
  const card = page.locator('[data-test=from-shift][data-kind=overload]');
  await expect(card).toBeVisible();
  await expect(card).toContainText(new RegExp(`${live.ov}\\s?min`));
  await expect(card).toContainText(/35\s?°C/);
  // the game's 300 A would sit beside C1–C3: withheld until screen 1 opens
  await expect(card.locator('[data-test=from-later]')).toBeVisible();
  await expect(card).not.toContainText(/(^|[^0-9])300\s?A/);
  await expect(page.locator('input[name=screen][value="0"]')).toBeChecked();
  await expect(page.locator('.lab-tag')).toBeVisible();
  // open screen 1 the learner's way (one attempt at each item), then the rating appears
  await page.locator('.k-quiz .k-opt').first().click();
  await page.locator('.k-quiz .k-fb button.primary').click();
  await page.locator('[data-test=c2]').fill('300');
  await page.locator('[data-test=c2]').press('Enter');
  await page.locator('.k-quiz .k-opt').first().click();
  await expect(card).toContainText(/(^|[^0-9])300\s?A/);
  await expect(card.locator('[data-test=from-later]')).toHaveCount(0);
  // the way back is on every step
  await page.locator('.lab-step').nth(1).click();
  await page.locator('[data-test=back-to-shift]').click();
  await expect(page).toHaveURL(/#\/shift\?p=/);
  await expect(page.locator('.results')).toBeVisible();
  expect(await resultText(page)).toBe(before);
  expect(await page.evaluate(() => (window as any).__gs.session().uid)).toBe(live.uid); // the same session, not a new one
  expect(errs).toEqual([]);
});

test('earth fault → sc lab screen 2; the current waits for C5; the browser Back button also returns', async ({ page }) => {
  await playShift(page, 40, 'normal', 'ar');
  const before = await resultText(page);
  const i0 = await page.evaluate(() => Math.round((window as any).__gs.session().sim.relayRecords[0].i3i0A));
  await page.locator('[data-test=why-earth-fault]').click();
  await expect(page).toHaveURL(/#\/lab\/sc\?s=2&p=/);
  const card = page.locator('[data-test=from-shift][data-kind=earth-fault]');
  await expect(card).toBeVisible();
  await expect(card).toContainText('NER');
  await expect(card).toContainText('From your shift'); // English name under the Arabic heading
  await expect(card.locator('[data-test=from-later]')).toBeVisible();
  await expect(page.locator('input[name=screen][value="1"]')).toBeChecked();
  await page.locator('.k-quiz .k-opt').first().click(); // C5, first attempt
  await expect(card.locator('[data-test=from-later]')).toHaveCount(0);
  await expect(card).toContainText(new RegExp(`${i0}\\s?A`));
  await page.goBack();
  await expect(page).toHaveURL(/#\/shift\?p=/);
  await expect(page.locator('.results')).toBeVisible();
  expect(await resultText(page)).toBe(before);
});

test('restoration → rel lab screen 1; after a reload the shift is rebuilt (same result, nothing written again)', async ({ page }) => {
  await playShift(page, 6, 'normal');
  const before = await resultText(page);
  const m = await page.evaluate(() => (window as any).__gs.session().sim.metrics());
  const best = await page.evaluate(() => localStorage.getItem('gs.best.normal'));
  await page.locator('[data-test=why-restoration]').click();
  await expect(page).toHaveURL(/#\/lab\/rel\?s=1&p=/);
  const card = page.locator('[data-test=from-shift][data-kind=restoration]');
  await expect(card).toBeVisible();
  await expect(card).toContainText(String(m.ci));
  await expect(page.locator('input[name=screen][value="0"]')).toBeChecked();
  await page.reload();
  await expect(card).toBeVisible();
  await page.evaluate(() => localStorage.setItem('gs.best.normal', '999999'));
  await page.locator('[data-test=back-to-shift]').click();
  await expect(page.locator('.results')).toBeVisible();
  expect(await resultText(page)).toBe(before);
  expect(await page.evaluate(() => localStorage.getItem('gs.best.normal'))).toBe('999999'); // the rebuilt shift wrote nothing
  void best;
});

test('a broken return address says so instead of loading forever', async ({ page }) => {
  await page.goto('/#/shift?p=garbage');
  await expect(page.locator('[data-test=shift-lost]')).toBeVisible();
});

test('IDMT trip link mid-shift: back returns to the same running shift', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('gs.lang', 'en'); localStorage.setItem('gs.view', '2d'); localStorage.setItem('gs.viewV3', '1'); localStorage.setItem('gs.tutorial', '1'); });
  await page.goto('/#/play?v=1&s=6&d=normal');
  await page.waitForFunction(() => !!(window as any).__gs?.session());
  await page.locator('[data-act="wait:5"]').click();
  const live = await page.evaluate(() => { const s = (window as any).__gs.session(); return { uid: s.uid, n: s.actions.length, t: s.sim.t }; });
  await page.locator('.tabs2 button').nth(2).click();
  await page.locator('[data-test=why-0]').click();
  await expect(page.locator('[data-test=why-card]')).toBeVisible();
  await page.locator('[data-test=back-to-shift]').click();
  await expect(page.locator('.game')).toBeVisible();
  expect(await page.evaluate(() => { const s = (window as any).__gs.session(); return { uid: s.uid, n: s.actions.length, t: s.sim.t }; })).toEqual(live);
});
