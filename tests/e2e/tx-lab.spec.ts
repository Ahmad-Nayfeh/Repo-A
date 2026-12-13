import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Transformer lab: six screens render, axe clean on each step, predict-first gate, wrong-answer maps, no template leaks. */
const init = (page: Page, lng: 'ar' | 'en') => page.addInitScript((l) => { localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', l); localStorage.setItem('gs.mode', 'student'); }, lng);
const body = (page: Page) => page.locator('.lab-body:not([hidden])');
const axeClean = async (page: Page) => {
  const r = await new AxeBuilder({ page } as never).include('.lab').analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
};
const screen = (page: Page, n: number) => page.locator(`input[name=screen][value="${n}"]`).check({ force: true });
/** Answer the screen's items in order (first option of each quiz, a number in each challenge) until the gate opens. */
async function answerAll(page: Page) {
  for (let k = 0; k < 5; k++) {
    if (await page.locator('[data-test=locked]').count() === 0) return;
    const quiz = body(page).locator('.k-quiz:has(.k-opt:not([disabled])):not(:has(.k-fb))').first();
    if (await quiz.count()) { await quiz.locator('.k-opt[data-opt=a]').click(); continue; }
    const inp = body(page).locator('.k-chal input').last();
    await inp.fill('1'); await inp.press('Enter');
  }
}
const leaks = async (page: Page) => expect(await body(page).innerText()).not.toMatch(/\$<|<Rx|\{S\.|NaN|undefined|\d\.\d{9,}/);

for (const lng of ['ar', 'en'] as const) {
  test(`tx lab (${lng})`, async ({ page }) => {
    await init(page, lng);
    await page.goto('./#/lab/tx?s=1'); // screen 1 (the opening chain is the default, D-092)
    await expect(page.locator('.lab-head h1')).toBeVisible();
    for (const scr of [0, 1, 2, 3, 4, 5]) {
      await screen(page, scr);
      await leaks(page);
      await axeClean(page);
    }
    // screen 4: predict first; C11 (names tap 4) only after C10; its readouts only after C12
    await screen(page, 3);
    await expect(body(page).locator('.k-plot')).toHaveCount(0);
    await expect(page.locator('[data-test=c11]')).toHaveCount(0);
    await expect(body(page)).not.toContainText('389.7');
    await body(page).locator('.k-quiz .k-opt[data-opt=a]').click(); // C10 wrong (+5 %)
    await expect(body(page).locator('.k-quiz .k-fb')).toContainText(lng === 'ar' ? 'لفّات أكثر' : 'more turns');
    const c11 = page.locator('[data-test=c11]');
    await c11.fill('370.7'); await c11.press('Enter');
    await expect(page.locator('.k-chal', { has: c11 }).locator('[role=status]')).toContainText(lng === 'ar' ? 'عكست الاتجاه' : 'reversed the direction');
    await expect(page.locator('[data-test=locked]')).toBeVisible(); // C12 not yet tried
    await body(page).locator('.k-quiz').nth(1).locator('.k-opt[data-opt=b]').click(); // C12 right
    await expect(page.locator('[data-test=locked]')).toHaveCount(0);
    await expect(body(page).locator('.k-plot')).toHaveCount(1);
    await c11.fill('389.74'); await c11.press('Enter');
    await expect(page.locator('.k-chal', { has: c11 }).locator('.k-fb.ok')).toBeVisible();
    await page.locator('input[name=tap][value="5"]').check({ force: true });
    await expect(page.locator('[data-test=band]')).toContainText(lng === 'ar' ? 'داخل' : 'within');
    await axeClean(page);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('gs.skills.tx.tap') || '{}').n)).toBe(3); // C10, C11, C12 first attempts
    // screen 6: the Dyn1 case is shown as forbidden
    await screen(page, 5);
    await answerAll(page);
    await page.locator('input[name=tapB][value="3"]').check({ force: true });
    await page.locator('input[name=grpB][value="Dyn1"]').check({ force: true });
    await expect(page.locator('[data-test=forbid]')).toContainText('12.03 kA');
    await axeClean(page);
    const dup = await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); });
    expect(dup).toEqual([]);
    for (const s of ['understand', 'check'] as const) {
      await page.locator('.lab-step').nth(s === 'understand' ? 1 : 2).click();
      await leaks(page);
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

test('tx lab: no answer visible before its attempt (screens 1, 2, 3, 5, 6)', async ({ page }) => {
  await init(page, 'en');
  await page.goto('./#/lab/tx?s=1'); // screen 1 (the opening chain is the default, D-092)
  // screen 1: C1 first; C2's answer (1443) and C3 not before
  await expect(body(page)).not.toContainText('1443');
  await expect(page.locator('[data-test=c2], [data-test=c3]')).toHaveCount(0);
  await body(page).locator('.k-quiz .k-opt[data-opt=a]').click();
  await expect(body(page)).not.toContainText('1443'); // C1's solution must not give C2's key (review TX-I1)
  await expect(page.locator('[data-test=c3]')).toHaveCount(0);
  const c2 = page.locator('[data-test=c2]');
  await c2.fill('2500'); await c2.press('Enter');
  await expect(page.locator('.k-chal', { has: c2 }).locator('[role=status]')).toContainText('√3');
  await expect(body(page).locator('.k-chal', { has: page.locator('[data-test=c3]') })).not.toContainText('1443');
  const c3 = page.locator('[data-test=c3]');
  await c3.fill('0.0866'); await c3.press('Enter');
  await expect(page.locator('.k-chal', { has: c3 }).locator('[role=status]')).toContainText('multiplied');
  await expect(body(page).locator('.k-plot')).toHaveCount(1);
  // screen 2: C5 after C4; first-order answer is named as the approximation; C6 after C5
  await screen(page, 1);
  await expect(page.locator('[data-test=c5]')).toHaveCount(0);
  await body(page).locator('.k-quiz .k-opt[data-opt=b]').click();
  await expect(body(page)).not.toContainText('3.99'); // C4's solution must not give C5's key (review TX-I2)
  const c5 = page.locator('[data-test=c5]');
  await c5.fill('3.89'); await c5.press('Enter');
  await expect(page.locator('.k-chal', { has: c5 }).locator('[role=status]')).toContainText('approximate');
  await expect(page.locator('[data-test=locked]')).toBeVisible();
  await body(page).locator('.k-quiz').nth(1).locator('.k-opt[data-opt=b]').click();
  await expect(page.locator('[data-test=locked]')).toHaveCount(0);
  await expect(body(page)).toContainText('complete');
  // screen 3: C9 (kVA of max efficiency) after C8
  await screen(page, 2);
  await body(page).locator('.k-quiz .k-opt[data-opt=a]').click();
  await expect(page.locator('[data-test=c9]')).toHaveCount(0);
  const c8 = page.locator('[data-test=c8]');
  await c8.fill('5.6'); await c8.press('Enter');
  await expect(page.locator('.k-chal', { has: c8 }).locator('[role=status]')).toContainText('square');
  const c9 = page.locator('[data-test=c9]');
  await c9.fill('122.2'); await c9.press('Enter');
  await expect(page.locator('.k-chal', { has: c9 }).locator('[role=status]')).toContainText('square root');
  await expect(body(page).locator('.k-plot')).toHaveCount(2);
  // screen 5: C14 after C13; MV 3I0 readout only after
  await screen(page, 4);
  await expect(body(page).locator('.k-quiz')).toHaveCount(1);
  await expect(body(page)).not.toContainText('3I0 on the MV');
  await body(page).locator('.k-quiz .k-opt[data-opt=a]').click();
  await expect(body(page).locator('.k-quiz .k-fb').first()).toContainText('Dyn1');
  await body(page).locator('.k-quiz').nth(1).locator('.k-opt[data-opt=a]').click();
  await expect(body(page)).toContainText('3I0 on the MV');
  // screen 6: C16's stem (a circulating current) only after C15; IEC approximation accepted with a note
  await screen(page, 5);
  await expect(page.locator('[data-test=c16]')).toHaveCount(0);
  await expect(body(page)).not.toContainText('308');
  await body(page).locator('.k-quiz .k-opt[data-opt=a]').click();
  const c16 = page.locator('[data-test=c16]');
  await c16.fill('300.7'); await c16.press('Enter');
  await expect(page.locator('.k-chal', { has: c16 }).locator('.k-fb.ok')).toContainText('IEC approximation');
  // attempts persist across screen switches
  await screen(page, 0); await screen(page, 2);
  await expect(page.locator('[data-test=locked]')).toHaveCount(0);
});

test('tx lab at 360 px: no sideways scroll after answering (Arabic)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await init(page, 'ar');
  await page.goto('./#/lab/tx?s=1'); // screen 1 (the opening chain is the default, D-092)
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  for (const scr of [0, 1, 2, 3, 4, 5]) {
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
