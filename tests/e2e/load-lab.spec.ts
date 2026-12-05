import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Load lab: four screens render, axe clean, predict-first gate, wrong-answer maps, no key before its attempt, 360 px. */
const init = (page: Page, lng: 'ar' | 'en') => page.addInitScript((l) => { localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', l); localStorage.setItem('gs.mode', 'student'); }, lng);
const body = (page: Page) => page.locator('.lab-body:not([hidden])');
const axeClean = async (page: Page) => {
  const r = await new AxeBuilder({ page } as never).include('.lab').analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
};
const screen = (page: Page, n: number) => page.locator(`input[name=screen][value="${n}"]`).check({ force: true });
/** Visible lab text without the options of a quiz still waiting for its answer (they may name the item's own key). */
const shown = (page: Page) => body(page).evaluate((el) => {
  const c = el.cloneNode(true) as HTMLElement;
  c.querySelectorAll('.k-quiz:not(:has(.k-fb)) .k-opts').forEach((o) => o.remove());
  const aria = [...el.querySelectorAll('[aria-label],[aria-valuetext]')].map((e) => `${e.getAttribute('aria-label') ?? ''} ${e.getAttribute('aria-valuetext') ?? ''}`).join(' ');
  return `${c.innerText} ${aria}`;
});
/** Answer the screen's items in order (option a of each quiz, a number in each challenge) until the gate opens. */
async function answerAll(page: Page) {
  for (let k = 0; k < 6; k++) {
    if (await page.locator('[data-test=locked]').count() === 0) return;
    const quiz = body(page).locator('.k-quiz:has(.k-opt:not([disabled])):not(:has(.k-fb))').first();
    if (await quiz.count()) { await quiz.locator('.k-opt[data-opt=a]').click(); continue; }
    const inp = body(page).locator('.k-chal input').last();
    await inp.fill('1'); await inp.press('Enter');
  }
}
const leaks = async (page: Page) => expect(await body(page).innerText()).not.toMatch(/\$<|<Rx|\{S\.|NaN|undefined|\d\.\d{9,}/);
const status = (page: Page, test: string) => page.locator('.k-chal', { has: page.locator(`[data-test=${test}]`) }).locator('[role=status]');
const enter = async (page: Page, test: string, v: string) => { const i = page.locator(`[data-test=${test}]`); await i.fill(v); await i.press('Enter'); };

for (const lng of ['ar', 'en'] as const) {
  test(`load lab (${lng})`, async ({ page }) => {
    await init(page, lng);
    await page.goto('./#/lab/load');
    await expect(page.locator('.lab-head h1')).toBeVisible();
    for (const scr of [0, 1, 2, 3]) {
      await screen(page, scr);
      await expect(page.locator('[data-test=locked]')).toBeVisible();
      await expect(body(page).locator('.k-plot')).toHaveCount(0);
      await leaks(page);
      await axeClean(page);
    }
    // screen 1: C1 wrong → its misconception; C2 only after C1; a wrong method is named; the gate opens after C2
    await screen(page, 0);
    await expect(page.locator('[data-test=c2]')).toHaveCount(0);
    await body(page).locator('.k-quiz .k-opt[data-opt=c]').click();
    await expect(body(page).locator('.k-quiz .k-fb')).toContainText(lng === 'ar' ? 'نقطة البداية' : 'starting point');
    await enter(page, 'c2', '98');
    await expect(status(page, 'c2')).toContainText('35 °C');
    await expect(page.locator('[data-test=locked]')).toHaveCount(0);
    await expect(body(page).locator('.k-plot')).toHaveCount(1);
    await enter(page, 'c2', '106.4');
    await expect(page.locator('.k-chal', { has: page.locator('[data-test=c2]') }).locator('.k-fb.ok')).toBeVisible();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('gs.skills.load.hs') || '{}').n)).toBe(2);
    await axeClean(page);
    // screens 2 and 3 before screen 4, whose plots wait for screens 1–3 (review LOAD m-12)
    for (const scr of [1, 2]) { await screen(page, scr); await answerAll(page); await expect(body(page).locator('.k-plot').first()).toBeVisible(); await leaks(page); await axeClean(page); }
    // screen 4: C8 wrong method named (kW added to kVA); the plots open after C10, with the no-EV day for comparison
    await screen(page, 3);
    await enter(page, 'c8', '510');
    await expect(status(page, 'c8')).toContainText('|S|');
    await body(page).locator('.k-quiz').first().locator('.k-opt[data-opt=c]').click(); // C9 right
    await expect(page.locator('[data-test=locked]')).toBeVisible();
    await body(page).locator('.k-quiz').nth(1).locator('.k-opt[data-opt=a]').click(); // C10 wrong
    await expect(body(page).locator('.k-quiz').nth(1).locator('.k-fb')).toContainText(lng === 'ar' ? 'ساعات أبرد' : 'moved to cooler');
    await expect(page.locator('[data-test=locked]')).toHaveCount(0);
    await expect(body(page).locator('.k-plot')).toHaveCount(2);
    await page.locator('input[name=mode][value=managed]').check({ force: true });
    await expect(body(page).locator('.k-readout')).toContainText('99.0 °C');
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
      await axeClean(page);
      await page.locator('dialog.sheet .sheet-head button').click();
    }
  });
}

test('load lab: no key visible before its item has had an attempt (every screen, both sheets)', async ({ page }) => {
  await init(page, 'en');
  await page.goto('./#/lab/load');
  // sheets are reachable from the first load: they must not state any key
  for (const sheet of [0, 1]) {
    await page.locator('.lab-foot button.ghost').nth(sheet).click();
    const t = await page.locator('dialog.sheet').innerText();
    expect(t).not.toMatch(/106\.4|2\.83|19 h|16:4\d|1\.78|496\.9|7\.1|99\.0|doubles|twice|one to one/);
    await page.locator('dialog.sheet .sheet-head button').click();
  }
  // screen 1: C1 (air adds one to one), then C2 (106.4)
  expect(await shown(page)).not.toMatch(/106\.4|as much as the air/);
  await body(page).locator('.k-quiz .k-opt[data-opt=b]').click();
  expect(await shown(page)).not.toMatch(/106\.4/);
  await enter(page, 'c2', '88.4');
  await expect(status(page, 'c2')).toContainText('18 K');
  // screen 2: C3 (doubles), C4 (2.83), C5 (19 h)
  await screen(page, 1);
  expect(await shown(page)).not.toMatch(/doubl|twice|2\.83|19 h/);
  await expect(page.locator('[data-test=c4]')).toHaveCount(0);
  await body(page).locator('.k-quiz .k-opt[data-opt=a]').click();
  expect(await shown(page)).not.toMatch(/2\.83|19 h/);
  await enter(page, 'c4', '2.5');
  await expect(status(page, 'c4')).toContainText('added instead of doubling');
  expect(await shown(page)).not.toMatch(/19 h|= 19/);
  await enter(page, 'c5', '14.27');
  await expect(status(page, 'c5')).toContainText('averaged the temperature');
  await expect(body(page).locator('.k-plot')).toHaveCount(1);
  // screen 3: C6 (16:00–17:00, 16:43), C7 (1.78)
  await screen(page, 2);
  expect(await shown(page)).not.toMatch(/16:4\d|1\.78|1\.8 times/);
  await body(page).locator('.k-quiz .k-opt[data-opt=a]').click();
  expect(await shown(page)).not.toMatch(/1\.78|1\.8 times/);
  await body(page).locator('.k-quiz').nth(1).locator('.k-opt[data-opt=c]').click();
  await expect(body(page).locator('.k-plot')).toHaveCount(2);
  // screen 4: C8 (496.9), C9 (7×), C10 (managed ≈ no EVs)
  await screen(page, 3);
  expect(await shown(page)).not.toMatch(/496\.9|7\.1|about 7 times|99\.0|close to the day/);
  await expect(body(page).locator('.k-quiz')).toHaveCount(0);
  await enter(page, 'c8', '474');
  await expect(status(page, 'c8')).toContainText('7.4 kW');
  expect(await shown(page)).not.toMatch(/7\.1|99\.0|close to the day/);
  await body(page).locator('.k-quiz .k-opt[data-opt=a]').click();
  expect(await shown(page)).not.toMatch(/99\.0|close to the day/);
  await body(page).locator('.k-quiz').nth(1).locator('.k-opt[data-opt=c]').click();
  await expect(page.locator('[data-test=locked]')).toHaveCount(0);
  // attempts persist across screen switches
  await screen(page, 0); await screen(page, 1);
  await expect(page.locator('[data-test=locked]')).toHaveCount(0);
});

for (const lng360 of ['ar', 'en'] as const) test(`load lab at 360 px (${lng360}): no sideways scroll, axe clean after answering (review LOAD-I1)`, async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await init(page, lng360);
  await page.goto('./#/lab/load');
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  for (const scr of [0, 1, 2, 3]) {
    await screen(page, scr);
    await answerAll(page);
    await expect(page.locator('[data-test=locked]')).toHaveCount(0);
    expect(await wide()).toBeLessThanOrEqual(0);
    await axeClean(page);
  }
  for (const s of [1, 2]) {
    await page.locator('.lab-step').nth(s).click();
    const inp = body(page).locator('.k-chal input, .k-worked input').first();
    if (await inp.count()) { await inp.fill('1'); await inp.press('Enter'); }
    expect(await wide()).toBeLessThanOrEqual(0);
    await axeClean(page);
  }
  for (const sheet of [0, 1]) {
    await page.locator('.lab-foot button.ghost').nth(sheet).click();
    expect(await wide()).toBeLessThanOrEqual(0);
    await page.locator('dialog.sheet .sheet-head button').click();
  }
});

// Review LOAD m-12: taken out of order (screen 4, then 3, before 1 and 2), no readout, solution or wrong-answer note states
// an earlier screen's key: C2's 106.4 °C, C6's peak time, the 6 K doubling rule (C3/C4).
for (const lng of ['ar', 'en'] as const) test(`load lab out of order (${lng}): screens 4 and 3 first keep the keys of screens 1–3`, async ({ page }) => {
  await init(page, lng);
  await page.goto('./#/lab/load');
  await screen(page, 3);
  await enter(page, 'c8', '1');
  await body(page).locator('.k-quiz').first().locator('.k-opt[data-opt=b]').click(); // C9 b: the wrong note that used to give the 6 K rule
  await body(page).locator('.k-quiz').nth(1).locator('.k-opt[data-opt=b]').click(); // C10
  await expect(page.locator('[data-test=need-123]')).toBeVisible();
  let t = await shown(page);
  expect(t).not.toMatch(/106\.4|16:4\d|6 K|2\^\(17\/6\)|17\/6/);
  await screen(page, 2);
  await body(page).locator('.k-quiz .k-opt[data-opt=a]').click(); // C6
  await body(page).locator('.k-quiz').nth(1).locator('.k-opt[data-opt=a]').click(); // C7 a: its note used to say "doubles every 6 K"
  t = await shown(page);
  expect(t).not.toMatch(/6 K|5\/6/);
  await page.locator('.lab-step').nth(1).click();
  await expect(body(page).locator('[data-test=later-1]').first()).toBeVisible();
  expect(await body(page).innerText()).not.toMatch(/2\^|doubles every/);
});
