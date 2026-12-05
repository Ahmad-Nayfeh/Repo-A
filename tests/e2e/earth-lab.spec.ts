import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Earthing lab: four screens render with the owner banner, axe clean (desktop and 360 px, both languages), predict-first
 * gate, wrong-answer maps, no key before its attempt (both languages), no sideways scroll at 360 px, and no safety
 * verdict or limit line on the touch/step plot (owner decision O-1). */
const init = (page: Page, lng: 'ar' | 'en') => page.addInitScript((l) => { localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', l); localStorage.setItem('gs.mode', 'engineer'); }, lng);
const body = (page: Page) => page.locator('.lab-body:not([hidden])');
const axeClean = async (page: Page) => {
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
const leaks = async (page: Page) => expect(await body(page).innerText()).not.toMatch(/\$<|<Rx|\{S\.|\{n\}|\{s\}|NaN|undefined|Infinity|\d\.\d{9,}/);
const fb = (page: Page, id: string) => page.locator('.k-chal', { has: page.locator(`[data-test=${id}]`) }).locator('[role=status]');
const step = (page: Page, n: number) => page.locator('.lab-step').nth(n).click();
const wide = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const VERDICT = /\bsafe\b|unsafe|danger|tolerable|limit|permissible|آمن|خطر|مسموح|حدّ/i;

const NUM_KEYS = ['2785', '6130', '886.5', '666 V', '81 V', '40.39', '22.49', '12.03', '8.85'];
const WORD_KEYS = { en: ['higher, about twice', 'rises about ten times'], ar: ['أعلى، نحو الضعف', 'ترتفع نحو عشرة أضعاف'] };

for (const lng of ['ar', 'en'] as const) {
  test(`earth lab (${lng})`, async ({ page }) => {
    await init(page, lng);
    await page.goto('./#/lab/earth');
    await expect(page.locator('.lab-head h1')).toBeVisible();
    for (const scr of [0, 1, 2, 3]) {
      await screen(page, scr);
      await expect(body(page).locator('[data-test=banner]')).toContainText(lng === 'ar' ? 'لم يُحدِّد مالك المشروع معيار أمان بعد' : 'has not chosen a safety criterion');
      await leaks(page);
      await axeClean(page);
    }
    // screen 2 answered before screen 1: its readouts wait for screen 1 (they would state screen 1's EPR)
    await screen(page, 1);
    await answerAll(page);
    await expect(page.locator('[data-test=need-s1]')).toBeVisible();
    await expect(page.locator('[data-test=touch-plot]')).toHaveCount(0);
    // screen 1: C2 after C1; I₀ → W-02; controls after C3
    await screen(page, 0);
    await expect(page.locator('[data-test=c2]')).toHaveCount(0);
    await body(page).locator('.k-quiz .k-opt[data-opt=a]').click();
    const c2 = page.locator('[data-test=c2]');
    await c2.fill('928.3'); await c2.press('Enter');
    await expect(fb(page, 'c2')).toContainText('I₀');
    await expect(page.locator('[data-test=locked]')).toBeVisible();
    await answerAll(page);
    await expect(page.locator('[data-test=locked]')).toHaveCount(0);
    await expect(page.locator('[data-test=epr]')).toContainText('2784');
    await expect(page.locator('[data-test=loop]')).toBeVisible();
    await expect(page.locator('[data-test=path]')).toBeVisible();
    await page.locator('input[name=earthing][value=solid]').check({ force: true });
    await expect(page.locator('[data-test=epr]')).toContainText('6129');
    await page.locator('input[name=earthing][value=ner]').check({ force: true });
    await leaks(page);
    await axeClean(page);
    // screen 2: the plot now; no verdict and no limit line on the touch/step plot, for every soil and both persons
    await screen(page, 1);
    await expect(page.locator('[data-test=need-s1]')).toHaveCount(0);
    for (const person of ['touch', 'walk']) {
      await page.locator(`input[name=person][value=${person}]`).check({ force: true });
      for (const rho of ['10', '100', '1000']) {
        await page.locator(`input[name=rho][value="${rho}"]`).check({ force: true });
        const plot = page.locator('[data-test=touch-plot]');
        if (await plot.count()) {
          expect(await plot.innerText()).not.toMatch(lng === 'ar' ? /آمن|خطر|مسموح/ : /\bsafe\b|unsafe|danger|tolerable|permissible/i);
          expect(await plot.locator('svg').getAttribute('aria-label')).not.toMatch(VERDICT);
          await expect(plot.locator('.marker')).toHaveCount(0);
          await expect(plot.locator('path.trace')).toHaveCount(1);
          await expect(plot.locator('.k-legend .lg')).toHaveCount(2);
        }
        expect(await page.locator('[data-test=touch-readout]').innerText()).not.toMatch(VERDICT);
        await leaks(page);
      }
    }
    await page.locator('[data-test=std-card] summary').click();
    await expect(page.locator('[data-test=standards]')).toBeVisible();
    await axeClean(page);
    // screen 3: diameter for radius → W-12; SEC's design targets are the only limit lines
    await screen(page, 2);
    await body(page).locator('.k-quiz .k-opt[data-opt=a]').click();
    const c8 = page.locator('[data-test=c8]');
    await c8.fill('35.79'); await c8.press('Enter');
    await expect(fb(page, 'c8')).toContainText('16 mm');
    await answerAll(page);
    await expect(page.locator('[data-test=sec]')).toContainText('12.03');
    await expect(body(page).locator('.k-legend')).toContainText('5 Ω');
    await page.locator('input[name=soil][value="1000"]').check({ force: true });
    await expect(page.locator('[data-test=sec-only]')).toBeVisible();
    await leaks(page);
    await axeClean(page);
    // screen 4: the safety card from the start, with the link to the field procedure
    await screen(page, 3);
    const safe = page.locator('[data-test=safety]');
    await expect(safe).toContainText(lng === 'ar' ? 'لا تفصل موصل تأريض عن جهاز حيّ' : 'Never disconnect an earth conductor');
    await expect(safe).toContainText(lng === 'ar' ? 'اربط الطرف الأرضي أولًا' : 'connect the earth end first');
    await expect(safe.locator('a[href="#/field/isolate"]')).toBeVisible();
    await expect(page.locator('[data-test=p1]')).toHaveCount(0);
    await answerAll(page);
    await expect(page.locator('[data-test=p1]')).toContainText('2784');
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
    const dup = await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); });
    expect(dup).toEqual([]);
  });

  test(`earth lab: no key before its attempt (${lng})`, async ({ page }) => {
    await init(page, lng);
    await page.goto('./#/lab/earth');
    const keys = [...NUM_KEYS, ...WORD_KEYS[lng]];
    const none = async (except: string[] = []) => {
      const t = await page.locator('.lab').innerText();
      for (const k of keys) if (!except.includes(k)) expect(t, k).not.toContain(k);
    };
    for (const scr of [0, 1, 2, 3]) { await screen(page, scr); await none(); }
    for (const s of [1, 2]) { await step(page, s); await none(); }
    await expect(body(page).locator('[data-test^=later-]').first()).toBeVisible();
    await step(page, 0);
    for (const sheet of [0, 1]) {
      await page.locator('.lab-foot button.ghost').nth(sheet).click();
      const t = await page.locator('dialog.sheet').innerText();
      for (const k of keys) expect(t, k).not.toContain(k);
      await page.locator('dialog.sheet .sheet-head button').click();
    }
    // screen 1: C1 answered, C2's key still hidden; C2 attempted, C3's solution still hidden
    await screen(page, 0);
    await body(page).locator('.k-quiz .k-opt[data-opt=b]').click();
    await none();
    const c2 = page.locator('[data-test=c2]');
    await c2.fill('1'); await c2.press('Enter');
    await expect(fb(page, 'c2')).toBeVisible();
    const seen = ['2785', WORD_KEYS[lng][0]!];
    await none(seen);
    // screen 2: C5's key hidden after C4; screen 3: C8's key hidden after C7; screen 4 after C11
    for (const scr of [1, 2, 3]) {
      await screen(page, scr);
      await body(page).locator('.k-quiz .k-opt[data-opt=b]').click();
      await none(seen);
    }
    await step(page, 1);
    await expect(body(page).locator('[data-test^=later-]').first()).toBeVisible();
    await none(seen);
    await step(page, 2);
    await expect(body(page).locator('.k-chal')).toHaveCount(0);
    await none(seen);
  });

  test(`earth lab at 360 px (${lng}): axe clean, no sideways scroll after answering`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await init(page, lng);
    await page.goto('./#/lab/earth');
    for (const scr of [0, 1, 2, 3]) {
      await screen(page, scr);
      await answerAll(page);
      await expect(page.locator('[data-test=locked]')).toHaveCount(0);
      expect(await wide(page)).toBeLessThanOrEqual(0);
      await axeClean(page);
    }
    await screen(page, 1);
    await page.locator('[data-test=std-card] summary').click();
    await page.locator('input[name=person][value=walk]').check({ force: true });
    expect(await wide(page)).toBeLessThanOrEqual(0);
    await axeClean(page);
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
