import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Power lab: four screens render, axe clean on each step, predict-first gate, wrong-answer maps, no template leaks. */
const init = (page: Page, lng: 'ar' | 'en') => page.addInitScript((l) => { localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', l); localStorage.setItem('gs.mode', 'student'); }, lng);
const body = (page: Page) => page.locator('.lab-body:not([hidden])');
const axeClean = async (page: Page) => {
  const r = await new AxeBuilder({ page } as never).include('.lab').analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
};
const screen = (page: Page, n: number) => page.locator(`input[name=screen][value="${n}"]`).check({ force: true });
/** Answer the screen's items in order (first option of each quiz, a number in each challenge) until the gate opens. */
async function answerAll(page: Page) {
  for (let k = 0; k < 4; k++) {
    if (await page.locator('[data-test=locked]').count() === 0) return;
    const quiz = body(page).locator('.k-quiz:has(.k-opt:not([disabled])):not(:has(.k-fb))').first();
    if (await quiz.count()) { await quiz.locator('.k-opt[data-opt=a]').click(); continue; }
    const inp = body(page).locator('.k-chal input').last();
    await inp.fill('1'); await inp.press('Enter');
  }
}

for (const lng of ['ar', 'en'] as const) {
  test(`power lab (${lng})`, async ({ page }) => {
    await init(page, lng);
    await page.goto('./#/lab/power');
    await expect(page.locator('.lab-head h1')).toBeVisible();
    const leaks = async () => expect(await body(page).innerText()).not.toMatch(/\$<|<Rx|\{S\.|NaN|undefined|\d\.\d{9,}/);
    for (const scr of [0, 1, 2, 3]) {
      await screen(page, scr);
      await leaks();
      await axeClean(page);
    }
    // screen 4: predict first; items appear one after another (C11's stem names P = 850 kW, C10's answer)
    await screen(page, 3);
    await expect(body(page).locator('.k-plot')).toHaveCount(0);
    await expect(page.locator('[data-test=locked]')).toBeVisible();
    await expect(page.locator('[data-test=c11]')).toHaveCount(0);
    await expect(body(page)).not.toContainText('850 kW');
    await body(page).locator('.k-quiz .k-opt[data-opt=a]').click(); // C10 wrong (falls)
    const c11 = page.locator('[data-test=c11]');
    await c11.fill('526.8'); await c11.press('Enter');
    await expect(page.locator('.k-chal', { has: c11 }).locator('[role=status]')).toContainText(lng === 'ar' ? 'عوّضت Q كلها' : 'compensated all of Q');
    await expect(page.locator('[data-test=locked]')).toBeVisible(); // C12 not yet tried
    await body(page).locator('.k-quiz').nth(1).locator('.k-opt[data-opt=b]').click(); // C12 right
    await expect(page.locator('[data-test=locked]')).toHaveCount(0);
    await expect(body(page).locator('.k-plot')).toHaveCount(2);
    await c11.fill('247.4'); await c11.press('Enter');
    await expect(page.locator('.k-chal', { has: c11 }).locator('.k-fb.ok')).toBeVisible();
    // the bank slider: kW stays, over-correction reads leading
    await page.locator('[data-test=qc]').fill('800');
    await expect(page.locator('[data-test=pf4]')).toContainText(lng === 'ar' ? 'متقدم' : 'leading');
    await axeClean(page);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('gs.skills.power.pfc') || '{}').n)).toBe(3); // C10, C11, C12 first attempts
    const dup = await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); });
    expect(dup).toEqual([]);
    for (const s of ['understand', 'check'] as const) {
      await page.locator('.lab-step').nth(s === 'understand' ? 1 : 2).click();
      await leaks();
      await axeClean(page);
    }
    for (const sheet of [0, 1]) {
      await page.locator('.lab-foot button.ghost').nth(sheet).click();
      await expect(page.locator('dialog.sheet')).toBeVisible();
      expect(await page.locator('dialog.sheet').innerText()).not.toMatch(/NaN|undefined|\$</);
      await page.locator('dialog.sheet .sheet-head button').click();
    }
  });
}

test('power lab: no answer visible before its attempt (screens 1–3)', async ({ page }) => {
  await init(page, 'en');
  await page.goto('./#/lab/power');
  // screen 1: C1 (peak 325 V) first; nothing of C2/C3 or the readouts
  await expect(body(page)).not.toContainText('325.3'); // the option «325 V» is fine; the worked value and readouts are not
  await expect(body(page)).not.toContainText('Impedance');
  await expect(page.locator('[data-test=c3]')).toHaveCount(0);
  await expect(body(page)).not.toContainText('lagging'); // the sign convention answers C2 (review P1-I1)
  await body(page).locator('.k-quiz .k-opt[data-opt=a]').click();
  await expect(body(page)).not.toContainText('lagging');
  await expect(body(page).locator('.k-quiz')).toHaveCount(2);
  await expect(page.locator('[data-test=c3]')).toHaveCount(0);
  await body(page).locator('.k-quiz').nth(1).locator('.k-opt[data-opt=b]').click();
  const c3 = page.locator('[data-test=c3]');
  await c3.fill('7.97'); await c3.press('Enter');
  await expect(page.locator('.k-chal', { has: c3 }).locator('[role=status]')).toContainText('at right angles');
  await expect(body(page).locator('.k-plot')).toHaveCount(2);
  // screen 3: the loss ratio item comes after the current item
  await screen(page, 2);
  await expect(page.locator('[data-test=c8], [data-test=c9]')).toHaveCount(0);
  await body(page).locator('.k-quiz .k-opt[data-opt=a]').click();
  await expect(page.locator('[data-test=c9]')).toHaveCount(0);
  const c8 = page.locator('[data-test=c8]');
  await c8.fill('468.75'); await c8.press('Enter');
  await expect(page.locator('.k-chal', { has: c8 }).locator('[role=status]')).toContainText('√3');
  const c9 = page.locator('[data-test=c9]');
  await c9.fill('1.43'); await c9.press('Enter');
  await expect(page.locator('.k-chal', { has: c9 }).locator('[role=status]')).toContainText('square');
  await expect(page.locator('[data-test=locked]')).toHaveCount(0);
  // attempts persist across screen switches
  await screen(page, 0); await screen(page, 2);
  await expect(page.locator('[data-test=locked]')).toHaveCount(0);
});

test('power lab at 360 px: no sideways scroll after answering (Arabic)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await init(page, 'ar');
  await page.goto('./#/lab/power');
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  for (const scr of [0, 1, 2, 3]) {
    await screen(page, scr);
    await answerAll(page);
    await expect(page.locator('[data-test=locked]')).toHaveCount(0);
    expect(await wide()).toBeLessThanOrEqual(0);
  }
  for (const s of [1, 2]) {
    await page.locator('.lab-step').nth(s).click();
    const inp = body(page).locator('.k-chal input').first();
    await inp.fill('1'); await inp.press('Enter');
    expect(await wide()).toBeLessThanOrEqual(0);
  }
});
