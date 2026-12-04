import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Each lab: renders in both languages, every step, no console errors, no serious or critical axe violations.
for (const lang of ['ar', 'en'] as const) {
  test(`IDMT lab (${lang}): three steps, no errors, accessible`, async ({ page }) => {
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await page.addInitScript((l) => { localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', l); localStorage.setItem('gs.mode', 'student'); }, lang);
    await page.goto('/#/lab/idmt');
    await expect(page.locator('.lab')).toBeVisible();
    const before = await page.locator('[data-test=fault]').getAttribute('aria-valuetext');
    await page.locator('[data-test=fault]').focus();
    for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight');
    expect(await page.locator('[data-test=fault]').getAttribute('aria-valuetext')).not.toBe(before);
    // C3: the wrong-answer map recognises the uncapped answer, then the right answer passes
    await page.locator('[data-test=c3]').fill('0.262');
    await page.locator('[data-test=c3]').press('Enter');
    await expect(page.locator('.k-chal').filter({ has: page.locator('[data-test=c3]') }).locator('.k-fb.no')).toContainText(/20/);
    await page.locator('[data-test=c3]').fill('0.287');
    await page.locator('[data-test=c3]').press('Enter');
    await expect(page.locator('.k-chal').filter({ has: page.locator('[data-test=c3]') }).locator('.k-fb.ok')).toBeVisible();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('gs.skills.idmt.time') || '{}').n)).toBe(1);
    for (const k of [0, 1, 2]) {
      await page.locator('.lab-step').nth(k).click();
      const r = await new AxeBuilder({ page } as never).include('.lab').analyze();
      const bad = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(bad.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    }
    await page.locator('.k-opt').first().click();
    await expect(page.locator('.k-quiz .k-fb')).toBeVisible();
    expect(errs).toEqual([]);
  });
}
