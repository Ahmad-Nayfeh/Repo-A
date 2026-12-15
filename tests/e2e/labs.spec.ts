import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Each lab: renders in both languages, every step, no console errors, no serious or critical axe violations.
for (const lang of ['ar', 'en'] as const) {
  test(`IDMT lab (${lang}): three steps, no errors, accessible`, async ({ page }) => {
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await page.addInitScript((l) => { localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', l); localStorage.setItem('gs.mode', 'student'); }, lang);
    await page.goto('/#/lab/idmt?s=2'); // screen 2: the reviewed curve screen (screen 1 is the opening chain, D-087)
    await expect(page.locator('.lab')).toBeVisible();
    const before = await page.locator('[data-test=fault]').getAttribute('aria-valuetext');
    await page.locator('[data-test=fault]').focus();
    for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight');
    expect(await page.locator('[data-test=fault]').getAttribute('aria-valuetext')).not.toBe(before);
    // C3: the wrong-answer map recognises the uncapped answer, then the right answer passes
    await page.locator('[data-test=c3]').fill('0.363');
    await page.locator('[data-test=c3]').press('Enter');
    await expect(page.locator('.k-chal').filter({ has: page.locator('[data-test=c3]') }).locator('.k-fb.no')).toContainText(/20/);
    await page.locator('[data-test=c3]').fill('0.400');
    await page.locator('[data-test=c3]').press('Enter');
    await expect(page.locator('.k-chal').filter({ has: page.locator('[data-test=c3]') }).locator('.k-fb.ok')).toBeVisible();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('gs.skills.idmt.time') || '{}').n)).toBe(1);
    for (const k of [0, 1, 2]) {
      await page.locator('.lab-step').nth(k).click();
      const r = await new AxeBuilder({ page } as never).include('.lab').analyze();
      const bad = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(bad.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    }
    // «تحقّق» waits for screen 2 (D-100: its items print the screen's keys): only C3 was tried, so the locked card shows
    await expect(page.locator('.lab-body:not([hidden]) [data-test=locked-card]')).toBeVisible();
    await expect(page.locator('.lab-body:not([hidden]) .k-quiz')).toHaveCount(0);
    // no template leaks, raw floats or duplicate ids anywhere in the lab (review R-1, R-2, I-5)
    for (const k of [0, 1, 2]) {
      await page.locator('.lab-step').nth(k).click();
      expect(await page.locator('.lab-body:not([hidden])').innerText()).not.toMatch(/\$<|<Rx|\{S\.|NaN|undefined|\d\.\d{9,}/);
    }
    const dup = await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); });
    expect(dup).toEqual([]);
    expect(errs).toEqual([]);
  });
}

// «لماذا؟»: a trip in the game opens the IDMT lab on the player's own case, rebuilt by replay (PLAN §6)
test('why link: game trip → IDMT lab with the case card', async ({ page }) => {
  /* eslint-disable @typescript-eslint/no-explicit-any -- window.__gs test seam */
  await page.addInitScript(() => { localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', 'ar'); localStorage.setItem('gs.view', '2d'); localStorage.setItem('gs.viewV3', '1'); localStorage.setItem('gs.tutorial', '1'); });
  await page.goto('/#/play?v=1&s=6&d=normal');
  await page.waitForFunction(() => !!(window as any).__gs?.session());
  const n = await page.evaluate(() => (window as any).__gs.session().sim.relayRecords.length);
  expect(n).toBeGreaterThan(0);
  await page.locator('.tabs2 button').nth(2).click(); // evidence
  await page.locator('[data-test=why-0]').click();
  await expect(page.locator('[data-test=why-card]')).toBeVisible();
  await expect(page.locator('.lab-tag')).toBeVisible();
  const txt = await page.locator('[data-test=why-card]').innerText();
  expect(txt).toMatch(/287\sms/); // value and unit joined by U+202F (design-r1 I14)
});
