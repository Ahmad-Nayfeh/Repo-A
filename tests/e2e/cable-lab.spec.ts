import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Cable lab: four screens render, axe clean on each step, predict-first gate, wrong-answer maps, no answer before its attempt. */
const init = (page: Page, lng: 'ar' | 'en') => page.addInitScript((l) => { localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', l); localStorage.setItem('gs.mode', 'engineer'); }, lng);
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
const leaks = async (page: Page) => expect(await body(page).innerText()).not.toMatch(/\$<|<Rx|\{S\.|\{n\}|NaN|undefined|\d\.\d{9,}/);
const fb = (page: Page, id: string) => page.locator('.k-chal', { has: page.locator(`[data-test=${id}]`) }).locator('[role=status]');
const step = (page: Page, n: number) => page.locator('.lab-step').nth(n).click();

for (const lng of ['ar', 'en'] as const) {
  test(`cable lab (${lng})`, async ({ page }) => {
    await init(page, lng);
    await page.goto('./#/lab/cable?s=1'); // screen 1 (the opening chain is the default, D-088)
    await expect(page.locator('.lab-head h1')).toBeVisible();
    await expect(body(page).locator('svg[role=img]')).toHaveCount(1); // cross-section drawing
    for (const scr of [0, 1, 2, 3]) {
      await screen(page, scr);
      await leaks(page);
      await axeClean(page);
    }
    // screen 1: C2 after C1; reductions added → W-02; the controls after C3; the game's 278 A marked
    await screen(page, 0);
    await body(page).locator('.k-quiz .k-opt[data-opt=a]').click(); // C1 wrong: "a number of the cable"
    const c2 = page.locator('[data-test=c2]');
    await c2.fill('288'); await c2.press('Enter');
    await expect(fb(page, 'c2')).toContainText(lng === 'ar' ? 'جمعت' : 'added');
    await expect(page.locator('[data-test=locked]')).toBeVisible();
    await body(page).locator('.k-quiz').nth(1).locator('.k-opt[data-opt=c]').click(); // C3 right
    await expect(page.locator('[data-test=locked]')).toHaveCount(0);
    await expect(body(page).locator('.k-plot')).toHaveCount(2); // drawing + Iz plot
    await expect(page.locator('[data-test=game40]')).toContainText('278 A');
    await expect(page.locator('[data-test=game40]')).toContainText('285');
    await c2.fill('293.2'); await c2.press('Enter');
    await expect(page.locator('.k-chal', { has: c2 }).locator('.k-fb.ok')).toBeVisible();
    await axeClean(page);
    // screen 3: links to the sc and idmt labs; 1 s instead of the clearing time → W-10
    await screen(page, 2);
    await body(page).locator('.k-quiz .k-opt[data-opt=a]').click();
    await expect(body(page).locator('a[href="#/lab/sc"]').first()).toBeVisible();
    await expect(body(page).locator('a[href="#/lab/idmt"]').first()).toBeVisible();
    const c8 = page.locator('[data-test=c8]');
    await c8.fill('120.3'); await c8.press('Enter');
    await expect(fb(page, 'c8')).toContainText('0.287');
    await answerAll(page);
    await expect(page.locator('[data-test=sc]')).toBeVisible();
    await axeClean(page);
    // screen 3's plot: the earth fault has its own dot at the earth element's time (0.422 s at 1 kA), against the screen
    // curve; a large phase fault does not change the screen verdict (review CABLE-I3)
    await expect(page.locator('[data-test=dot-e]')).toBeVisible();
    await expect(page.locator('[data-test=scr-note]')).toBeVisible();
    await expect(body(page)).toContainText('0.422 s');
    await page.locator('[data-test=ik3]').fill('18');
    await expect(page.locator('[data-test=screen]')).toContainText(lng === 'ar' ? 'الشاشة تتحمّل' : 'withstands this earth fault');
    await expect(body(page)).toContainText('0.422 s');
    await page.locator('[data-test=ie3]').fill('13.5');
    await expect(page.locator('[data-test=screen]')).toContainText(lng === 'ar' ? 'لا تتحمّل' : 'does not withstand');
    // screen 4 waits for screens 1–3 (review CABLE-I1): screen 2 is still to answer
    await screen(page, 3);
    await expect(page.locator('[data-test=locked4]')).toBeVisible();
    await expect(page.locator('[data-test=c10]')).toHaveCount(0);
    await screen(page, 1);
    await answerAll(page);
    // screen 4: 185 fails the rating → W-12; then the table, smallest passing 240 mm²
    await screen(page, 3);
    const c10 = page.locator('[data-test=c10]');
    await c10.fill('185'); await c10.press('Enter');
    await expect(fb(page, 'c10')).toContainText('176.5');
    await expect(page.locator('[data-test=pick]')).toContainText('240 mm²');
    await expect(page.locator('[data-test=size] tbody tr')).toHaveCount(7);
    await axeClean(page);
    for (const s of [1, 2] as const) {
      await step(page, s);
      await leaks(page);
      await axeClean(page);
    }
    for (const sheet of [0, 1]) {
      await page.locator('.lab-foot button.ghost').nth(sheet).click();
      await expect(page.locator('dialog.sheet')).toBeVisible();
      expect(await page.locator('dialog.sheet').innerText()).not.toMatch(/NaN|undefined|\$<|\{n\}/);
      await page.locator('dialog.sheet .sheet-head button').click();
    }
    const dup = await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); });
    expect(dup).toEqual([]);
  });
}

test('cable lab: no answer visible before its attempt (every step and sheet)', async ({ page }) => {
  await init(page, 'en');
  await page.goto('./#/lab/cable?s=1'); // screen 1 (the opening chain is the default, D-088)
  const keys = ['293', '234.5', '2.52', '64.4', '240 mm²', '278'];
  const none = async () => { const t = await page.locator('.lab').innerText(); for (const k of keys) expect(t).not.toContain(k); };
  // nothing on the opening screen, in «افهم», «تحقّق» or the sheets gives a key before its attempt
  await none();
  for (const s of [1, 2]) { await step(page, s); await none(); }
  await expect(body(page).locator('[data-test^=later-]')).toHaveCount(3); // one locked card lists screens 1, 2 and 3 (Q1…Q5 wait for them; design-r1 I8)
  await step(page, 0);
  for (const sheet of [0, 1]) {
    await page.locator('.lab-foot button.ghost').nth(sheet).click();
    const t = await page.locator('dialog.sheet').innerText();
    for (const k of keys) expect(t).not.toContain(k);
    await page.locator('dialog.sheet .sheet-head button').click();
  }
  // screen 1: C1 first; C2 and C3 not before; C1's solution does not give C2's key
  await expect(page.locator('[data-test=c2]')).toHaveCount(0);
  await body(page).locator('.k-quiz .k-opt[data-opt=b]').click();
  await expect(body(page)).not.toContainText('293');
  await expect(body(page).locator('.k-quiz')).toHaveCount(1);
  const c2 = page.locator('[data-test=c2]');
  await c2.fill('384'); await c2.press('Enter');
  await expect(fb(page, 'c2')).toContainText('three factors');
  await expect(body(page)).not.toContainText('234.5'); // C3's key waits for C3
  await body(page).locator('.k-quiz').nth(1).locator('.k-opt[data-opt=a]').click();
  await expect(body(page)).toContainText('234.5');
  // screen 2: C5 after C4; C6's key (2.52 % > 1.5 %) not before C6
  await screen(page, 1);
  await expect(page.locator('[data-test=c5]')).toHaveCount(0);
  await body(page).locator('.k-quiz .k-opt[data-opt=b]').click();
  const c5 = page.locator('[data-test=c5]');
  await c5.fill('1.456'); await c5.press('Enter');
  await expect(fb(page, 'c5')).toContainText('√3');
  await expect(page.locator('[data-test=locked]')).toBeVisible();
  await body(page).locator('.k-quiz').nth(1).locator('.k-opt[data-opt=a]').click();
  await expect(page.locator('[data-test=locked]')).toHaveCount(0);
  await expect(page.locator('[data-test=vd]')).toBeVisible();
  // screen 3: C8 after C7
  await screen(page, 2);
  await expect(page.locator('[data-test=c8]')).toHaveCount(0);
  await expect(body(page)).not.toContainText('1.41');
  await body(page).locator('.k-quiz .k-opt[data-opt=a]').click();
  await expect(body(page)).not.toContainText('64.4');
  // «افهم» shows ideas only for the opened screens; «تحقّق» Q3/Q4/Q5 still wait for screen 3
  await step(page, 1);
  await expect(body(page).locator('[data-test=later-3]')).toHaveCount(1);
  await expect(body(page).locator('[data-test=later-4]')).toHaveCount(1);
  await step(page, 2);
  await expect(body(page).locator('.k-chal')).toHaveCount(2); // Q1, Q2
  await expect(body(page).locator('.k-quiz')).toHaveCount(0);
  // attempts persist across screen switches
  await step(page, 0);
  await screen(page, 0); await screen(page, 1);
  await expect(page.locator('[data-test=locked]')).toHaveCount(0);
});

test('cable lab: screen 4 is no calculator for screens 1–3 (review CABLE-I1)', async ({ page }) => {
  await init(page, 'en');
  await page.goto('./#/lab/cable?s=1'); // screen 1 (the opening chain is the default, D-088)
  const keys = ['293.2', '234.5', '293', '234'];
  const none = async () => { const t = await page.locator('.lab').innerText(); for (const k of keys) expect(t).not.toContain(k); };
  // the review's steps: screen 4 first, C10 attempted, then 35 °C / 2.0 / one cable and two touching. Nothing to set:
  // the whole screen waits, with a note saying why
  await screen(page, 3);
  await expect(page.locator('[data-test=locked4]')).toBeVisible();
  await expect(page.locator('[data-test=c10]')).toHaveCount(0);
  await expect(page.locator('[data-test=size]')).toHaveCount(0);
  await expect(page.locator('[data-test=g4]')).toHaveCount(0);
  await none();
  await axeClean(page);
  // after screens 1 and 2 (still before screen 3) it still waits; screen 1's own controls are open by then
  for (const scr of [0, 1]) { await screen(page, scr); await answerAll(page); }
  await screen(page, 3);
  await expect(page.locator('[data-test=locked4]')).toBeVisible();
  await expect(page.locator('[data-test=c10]')).toHaveCount(0);
  await screen(page, 2); await answerAll(page);
  await screen(page, 3);
  await expect(page.locator('[data-test=locked4]')).toHaveCount(0);
  const c10 = page.locator('[data-test=c10]');
  await c10.fill('1'); await c10.press('Enter');
  await page.locator('[data-test=g4]').fill('35');
  await page.locator('input[name=soil4][value="2"]').check({ force: true });
  await page.locator('[data-test=n4]').fill('1');
  await expect(page.locator('[data-test=size] tbody tr').last()).toContainText('293.2'); // allowed now: C2 was attempted
});

test('cable lab at 360 px: no sideways scroll after answering (Arabic)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await init(page, 'ar');
  await page.goto('./#/lab/cable?s=1'); // screen 1 (the opening chain is the default, D-088)
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  for (const scr of [0, 1, 2, 3]) {
    await screen(page, scr);
    await answerAll(page);
    await expect(page.locator('[data-test=locked]')).toHaveCount(0);
    expect(await wide()).toBeLessThanOrEqual(0);
  }
  for (const s of [1, 2]) {
    await step(page, s);
    const inp = body(page).locator('input.k-input').first(); // E2's first blank in «افهم», Q1 in «تحقّق»
    await inp.fill('1'); await inp.press('Enter');
    expect(await wide()).toBeLessThanOrEqual(0);
  }
});
