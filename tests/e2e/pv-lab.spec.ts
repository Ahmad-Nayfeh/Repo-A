import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** PV lab: five screens render, axe clean (desktop and 360 px, both languages), predict-first gate, wrong-answer maps,
 * no key before its attempt (both languages), no sideways scroll at 360 px. */
const init = (page: Page, lng: 'ar' | 'en') => page.addInitScript((l) => { localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', l); localStorage.setItem('gs.mode', 'engineer'); }, lng);
const body = (page: Page) => page.locator('.lab-body:not([hidden])');
const axeClean = async (page: Page) => {
  // finite entry animations (screen fade, sheet slide) first: axe measures contrast through their opacity
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity), null, { timeout: 5000 }).catch(() => {});
  const r = await new AxeBuilder({ page } as never).include('.lab').analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
};
const screen = (page: Page, n: number) => page.locator(`input[name=screen][value="${n}"]`).check({ force: true });
async function answerAll(page: Page) {
  for (let k = 0; k < 6; k++) {
    if (await page.locator('[data-test=locked]').count() === 0) return;
    const quiz = body(page).locator('.k-quiz:has(.k-opt:not([disabled])):not(:has(.k-fb))').first();
    if (await quiz.count()) { await quiz.locator('.k-opt[data-opt=b]').click(); continue; }
    const inp = body(page).locator('.k-chal input').last();
    await inp.fill('1'); await inp.press('Enter');
  }
}
const leaks = async (page: Page) => expect(await body(page).innerText()).not.toMatch(/\$<|<Rx|\{S\.|\{n\}|NaN|undefined|\d\.\d{9,}/);
const fb = (page: Page, id: string) => page.locator('.k-chal', { has: page.locator(`[data-test=${id}]`) }).locator('[role=status]');
const step = (page: Page, n: number) => page.locator('.lab-step').nth(n).click();
const wide = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Keys of the Try items (numbers in both languages; words per language), none visible before its item's attempt. */
const NUM_KEYS = ['15.6', '19.5', '98.7', '98.8', '51.0', '51.1', '61.3', '175.7', '1.30', '145.4', '156.8', '−61'];
const WORD_KEYS = {
  // the safety procedure is not a key: the safety card shows it from the start (D-064, review round 1 m-3)
  en: ['falls to about half', '300 s'],
  ar: ['تنخفض إلى النصف', '300 s'],
};

for (const lng of ['ar', 'en'] as const) {
  test(`pv lab (${lng})`, async ({ page }) => {
    await init(page, lng);
    await page.goto('./#/lab/pv');
    await expect(page.locator('.lab-head h1')).toBeVisible();
    for (const scr of [0, 1, 2, 3, 4]) {
      await screen(page, scr);
      await leaks(page);
      await axeClean(page);
    }
    // screen 1: C2 after C1; 230 V → W-02; controls after C3
    await screen(page, 0);
    await expect(page.locator('[data-test=c2]')).toHaveCount(0);
    await body(page).locator('.k-quiz .k-opt[data-opt=a]').click();
    const c2 = page.locator('[data-test=c2]');
    await c2.fill('27.13'); await c2.press('Enter');
    await expect(fb(page, 'c2')).toContainText('230 V');
    await expect(page.locator('[data-test=locked]')).toBeVisible();
    await answerAll(page);
    await expect(page.locator('[data-test=locked]')).toHaveCount(0);
    await expect(body(page).locator('.k-plot')).toHaveCount(1);
    await expect(page.locator('[data-test=dir]')).toBeVisible();
    await axeClean(page);
    // screen 2: the PF 0.95 option waits for screen 4
    await screen(page, 1);
    await answerAll(page);
    await expect(page.locator('[data-test=pf-later]')).toBeVisible();
    await expect(page.locator('[data-test=history]')).toBeVisible();
    await axeClean(page);
    // screen 3: kWp as output → W-13; the sign alone wrong → its own message
    await screen(page, 2);
    await body(page).locator('.k-quiz .k-opt[data-opt=a]').click();
    const c8 = page.locator('[data-test=c8]');
    await c8.fill('-140'); await c8.press('Enter');
    await expect(fb(page, 'c8')).toContainText('kWp');
    await c8.fill('61.34'); await c8.press('Enter');
    await expect(fb(page, 'c8')).toContainText(lng === 'ar' ? 'الإشارة' : 'sign');
    await answerAll(page);
    await expect(page.locator('[data-test=rev]')).toContainText('10:00');
    await axeClean(page);
    // screen 4: P alone → W-17; then the four modes
    await screen(page, 3);
    await body(page).locator('.k-quiz .k-opt[data-opt=a]').click();
    const c12 = page.locator('[data-test=c12]');
    await c12.fill('166.9'); await c12.press('Enter');
    await expect(fb(page, 'c12')).toContainText(lng === 'ar' ? 'معامل القدرة' : 'power factor');
    await answerAll(page);
    await expect(page.locator('[data-test=locked]')).toHaveCount(0);
    for (const m of ['pf95', 'qvSec', 'qvIeee']) {
      await page.locator(`input[name=qmode][value=${m}]`).check({ force: true });
      await leaks(page);
    }
    await axeClean(page);
    // screen 2 now offers PF 0.95
    await screen(page, 1);
    await expect(page.locator('[data-test=pf-later]')).toHaveCount(0);
    // screen 5: the full safety card is there from the start (safety first, D-064 review round 1 m-3)
    await screen(page, 4);
    await expect(page.locator('[data-test=safety]')).toBeVisible();
    await expect(page.locator('[data-test=safety]')).toContainText(lng === 'ar' ? 'التحقّق من غياب الجهد' : 'verify the absence of voltage');
    await expect(page.locator('[data-test=safety]')).toContainText(lng === 'ar' ? 'من جهة البيوت' : 'house side');
    await answerAll(page);
    await expect(page.locator('[data-test=safety]')).toContainText(lng === 'ar' ? 'من جهة البيوت' : 'house side');
    for (const c of ['b', 'c', 'a']) {
      await page.locator(`input[name=case][value=${c}]`).check({ force: true });
      await expect(page.locator('[data-test=case]')).not.toBeEmpty();
    }
    await axeClean(page);
    for (const s of [1, 2] as const) {
      await step(page, s);
      await leaks(page);
      await expect(body(page).locator('[data-test^=later-]')).toHaveCount(0);
      await axeClean(page);
    }
    for (const sheet of [0, 1]) {
      await page.locator('.lab-foot button.ghost').nth(sheet).click();
      await expect(page.locator('dialog.sheet')).toBeVisible();
      expect(await page.locator('dialog.sheet').innerText()).not.toMatch(/NaN|undefined|\$<|\{n\}/);
      await page.locator('dialog.sheet .sheet-head button').click();
    }
    // inverter reactive power is never “leading/lagging” outside the «للمتقدمين» note that explains why
    await step(page, 0);
    for (const scr of [0, 1, 2, 3, 4]) {
      await screen(page, scr);
      expect(await body(page).innerText()).not.toMatch(/leading|lagging|(?<!لل)متقدّ?م(?!ين)|متأخّ?ر/); // «للمتقدمين» is the sheet's name
    }
    const dup = await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); });
    expect(dup).toEqual([]);
  });

  test(`pv lab: no key before its attempt (${lng})`, async ({ page }) => {
    await init(page, lng);
    await page.goto('./#/lab/pv');
    const keys = [...NUM_KEYS, ...WORD_KEYS[lng]];
    const none = async (except: string[] = []) => {
      const t = await page.locator('.lab').innerText();
      for (const k of keys) if (!except.includes(k)) expect(t, k).not.toContain(k);
    };
    // every screen, «افهم», «تحقّق» and both sheets before any attempt
    for (const scr of [0, 1, 2, 3, 4]) { await screen(page, scr); await none(); }
    for (const s of [1, 2]) { await step(page, s); await none(); }
    await expect(body(page).locator('[data-test^=later-]').first()).toBeVisible();
    await step(page, 0);
    for (const sheet of [0, 1]) {
      await page.locator('.lab-foot button.ghost').nth(sheet).click();
      const t = await page.locator('dialog.sheet').innerText();
      for (const k of keys) expect(t, k).not.toContain(k);
      await page.locator('dialog.sheet .sheet-head button').click();
    }
    // screen 1: C1 answered, C2's key still hidden; C2 attempted, C3's 19.5 still hidden
    await screen(page, 0);
    await body(page).locator('.k-quiz .k-opt[data-opt=b]').click();
    await none();
    const c2 = page.locator('[data-test=c2]');
    await c2.fill('1'); await c2.press('Enter');
    await expect(fb(page, 'c2')).toBeVisible();
    await none(['15.6']);
    // screen 2: C5's key hidden after C4; C6 ("half") hidden until C5 is attempted
    await screen(page, 1);
    await body(page).locator('.k-quiz .k-opt[data-opt=b]').click();
    await none(['15.6']);
    // screen 3: C8's key hidden after C7
    await screen(page, 2);
    await body(page).locator('.k-quiz .k-opt[data-opt=b]').click();
    await none(['15.6']);
    // screen 4: C12's key hidden after C11
    await screen(page, 3);
    await body(page).locator('.k-quiz .k-opt[data-opt=b]').click();
    await none(['15.6']);
    // screen 5: after C15, C16 shows; C17's 300 s is still hidden
    await screen(page, 4);
    await body(page).locator('.k-quiz .k-opt[data-opt=b]').click();
    await expect(body(page).locator('.k-quiz')).toHaveCount(2);
    await none(['15.6']);
    // «افهم»: screens 1–5 not open yet, so every part still waits
    await step(page, 1);
    await expect(body(page).locator('[data-test^=later-]').first()).toBeVisible();
    await none(['15.6']);
    await step(page, 2);
    await expect(body(page).locator('.k-chal')).toHaveCount(0);
    await none(['15.6']);
  });

  test(`pv lab at 360 px (${lng}): axe clean, no sideways scroll after answering`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await init(page, lng);
    await page.goto('./#/lab/pv');
    for (const scr of [0, 1, 2, 3, 4]) {
      await screen(page, scr);
      await answerAll(page);
      await expect(page.locator('[data-test=locked]')).toHaveCount(0);
      expect(await wide(page)).toBeLessThanOrEqual(0);
      await axeClean(page);
    }
    await screen(page, 3);
    for (const m of ['pf1', 'pf95', 'qvSec', 'qvIeee']) {
      await page.locator(`input[name=qmode][value=${m}]`).check({ force: true });
      expect(await wide(page)).toBeLessThanOrEqual(0);
    }
    for (const s of [1, 2]) {
      await step(page, s);
      const inp = body(page).locator('input.k-input').first();
      await inp.fill('1'); await inp.press('Enter');
      expect(await wide(page)).toBeLessThanOrEqual(0);
      await axeClean(page);
    }
    for (const sheet of [0, 1]) {
      await page.locator('.lab-foot button.ghost').nth(sheet).click();
      expect(await wide(page)).toBeLessThanOrEqual(0);
      await axeClean(page);
      await page.locator('dialog.sheet .sheet-head button').click();
    }
  });
}

// Review PV m-2: taken out of order (screens 4 and 3 before screen 1), no readout, note or «افهم» part states C1's key.
for (const lng of ['ar', 'en'] as const) {
  test(`pv lab out of order (${lng}): screens 4 and 3 before screen 1 keep C1's key`, async ({ page }) => {
    await init(page, lng);
    await page.goto('./#/lab/pv');
    await screen(page, 3);
    await answerAll(page);
    await expect(page.locator('[data-test=need-1]')).toBeVisible();
    let t = await body(page).innerText();
    for (const k of ['422.4', '24.3', '24.2']) expect(t, k).not.toContain(k);
    await screen(page, 2);
    await answerAll(page);
    await expect(page.locator('[data-test=locked]')).toHaveCount(0);
    t = await body(page).innerText();
    expect(t).not.toMatch(/LV voltage rises|جهد الجهد المنخفض يرتفع/);
    await step(page, 1);
    await expect(body(page).locator('[data-test=later-1]').first()).toBeVisible();
    t = await body(page).innerText();
    expect(t).not.toMatch(/the rise becomes|فيصير الارتفاع/);
  });
}
