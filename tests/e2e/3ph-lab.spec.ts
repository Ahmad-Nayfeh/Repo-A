import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Short-circuit lab: three screens render, axe clean on each step, C5 wrong map (W-01), page text has no template leaks. */
for (const lng of ['ar', 'en'] as const) {
  test(`3ph lab (${lng})`, async ({ page }) => {
    await page.addInitScript((l) => { localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', l); localStorage.setItem('gs.mode', 'student'); }, lng);
    await page.goto('./#/lab/3ph');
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
    await page.locator('input[name=screen][value="1"]').check({ force: true });
    // predict first (review T-I3): no drawing or readout until C4 and C5 have been tried
    await expect(page.locator('.lab-body:not([hidden]) .k-phasor')).toHaveCount(0);
    await expect(page.locator('[data-test=locked]')).toBeVisible();
    await page.locator('.lab-body:not([hidden]) .k-quiz .k-opt[data-opt=a]').click();
    const c5 = page.locator('[data-test=c5]');
    await c5.fill('240'); await c5.press('Enter');
    await expect(page.locator('.lab-body:not([hidden]) .k-phasor')).toBeVisible();
    await expect(page.locator('[data-test=locked]')).toHaveCount(0);
    const ax = await new AxeBuilder({ page } as never).include('.lab').analyze();
    expect(ax.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
    await expect(page.locator('.k-chal', { has: c5 }).locator('[role=status]')).toContainText(lng === 'ar' ? 'حسابيًا' : 'magnitudes');
    await c5.fill('34.6'); await c5.press('Enter');
    await expect(page.locator('.k-chal', { has: c5 }).locator('.k-fb.ok')).toBeVisible();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('gs.skills.3ph.neutral') || '{}').n)).toBe(2) // C4 (quiz) + C5, one first attempt each;
    const dup = await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); });
    expect(dup).toEqual([]);
    for (const s of ['understand', 'check'] as const) {
      await page.locator('.lab-step').nth(s === 'understand' ? 1 : 2).click();
      await leaks();
      const r = await new AxeBuilder({ page } as never).include('.lab').analyze();
      expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
    }
  });
}

test('hidden lab steps are not displayed', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', 'ar'); localStorage.setItem('gs.mode', 'student'); });
  for (const id of ['idmt', 'sc', '3ph', 'power']) {
    await page.goto(`./#/lab/${id}`);
    await expect(page.locator('.lab-body:visible')).toHaveCount(1);
  }
});

test('3ph lab at 360 px: no sideways scroll after answering (review N-I1)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => { localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', 'ar'); localStorage.setItem('gs.mode', 'student'); });
  await page.goto('./#/lab/3ph');
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await expect(page.locator('[data-test=c3]')).toHaveCount(0);
  for (const scr of [0, 1, 2]) {
    await page.locator(`input[name=screen][value="${scr}"]`).check({ force: true });
    await page.locator('.lab-body:not([hidden]) .k-quiz .k-opt[data-opt=a]').click();
    expect(await wide()).toBeLessThanOrEqual(0);
  }
  // C2 and C3 appeared only after C1 was tried (review N-I2), and stay after switching screens (attempts persist)
  await page.locator('input[name=screen][value="0"]').check({ force: true });
  await expect(page.locator('[data-test=c3]')).toHaveCount(1);
});
