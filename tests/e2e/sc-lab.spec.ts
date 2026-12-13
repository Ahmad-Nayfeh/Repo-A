import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Short-circuit lab: three screens render, axe clean on each step, C1 wrong map (W-05), page text has no template leaks. */
for (const lng of ['ar', 'en'] as const) {
  test(`sc lab (${lng})`, async ({ page }) => {
    await page.addInitScript((l) => { localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', l); localStorage.setItem('gs.mode', 'student'); }, lng);
    await page.goto('./#/lab/sc?s=1'); // screen 1 (the opening chain is the default, D-091)
    await expect(page.locator('.lab-head h1')).toBeVisible();
    const leaks = async () => {
      const txt = await page.locator('.lab-body:not([hidden])').innerText();
      expect(txt).not.toMatch(/\$<|<Rx|NaN|undefined|\d\.\d{9,}/);
    };
    for (const scr of [0, 1, 2]) {
      await page.locator(`input[name=screen][value="${scr}"]`).check({ force: true });
      await leaks();
      const r = await new AxeBuilder({ page } as never).include('.lab').analyze();
      expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
    }
    await page.locator('input[name=screen][value="0"]').check({ force: true });
    const c1 = page.locator('[data-test=c1]');
    await c1.fill('5.68'); await c1.press('Enter');
    await expect(page.locator('.k-chal', { has: c1 }).locator('[role=status]')).toContainText(lng === 'ar' ? 'لم تتضاعف' : 'did not');
    await c1.fill('7.84'); await c1.press('Enter');
    await expect(page.locator('.k-chal', { has: c1 }).locator('[role=status]')).toContainText('7.844');
    for (const s of ['understand', 'check'] as const) {
      await page.locator('.lab-step').nth(s === 'understand' ? 1 : 2).click();
      await leaks();
      const r = await new AxeBuilder({ page } as never).include('.lab').analyze();
      expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
    }
  });
}
