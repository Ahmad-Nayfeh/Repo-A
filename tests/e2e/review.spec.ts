import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Spaced, mixed review in the inbox and skip tests per place (D-067). The clock is set with page.clock, so the spacing
// rule is checked across simulated days; the time zone is fixed to UTC so the day boundaries are known.
test.use({ timezoneId: 'UTC' });

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 11, 1, 8, 0); // 1 Dec 2026, 08:00 UTC
const ev = (streak: number, at = T0) => JSON.stringify({ streak, ok: streak, n: Math.max(1, streak), updatedAt: at });
const init = (page: Page, lang: 'ar' | 'en', extra: Record<string, string> = {}) =>
  page.addInitScript(([l, e]) => {
    if (sessionStorage.getItem('rv-init')) return; // seed storage once per page, not on every reload
    sessionStorage.setItem('rv-init', '1');
    localStorage.setItem('gs.lang', l as string);
    for (const [k, v] of Object.entries(e as Record<string, string>)) localStorage.setItem(k, v);
  }, [lang, extra] as const);
const axe = async (page: Page) => {
  const r = await new AxeBuilder({ page } as never).analyze();
  return r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes[0]?.target}`);
};
const errors = (page: Page) => {
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  return errs;
};
/** The key of the item on screen (developer-flag test seam), once the seam has caught up with the rendered item. */
const current = async (page: Page) => {
  const seed = await page.locator('[data-test=rv-item]').getAttribute('data-seed');
  await page.waitForFunction((sd) => String((window as unknown as { __recall?: { seed: number } }).__recall?.seed) === sd, seed);
  return page.evaluate(() => (window as unknown as { __recall: { answer: number; skill: string } }).__recall);
};
const STARTED = { 'gs.skills.tx.ratio': ev(1), 'gs.skills.power.pfc': ev(2), 'gs.skills.sc.ik3': ev(3) };

test('inbox: the review card follows the spacing rule across simulated days', async ({ page }) => {
  const errs = errors(page);
  await page.clock.setFixedTime(T0 + 6 * 3600e3);
  await init(page, 'en', STARTED);
  await page.goto('/#/control'); // the inbox is in the control room (redesign: home is the map)
  await expect(page.locator('.inbox')).toBeVisible();
  await expect(page.locator('[data-test=recall-count]')).toHaveCount(0); // same day: nothing due, no card
  // day 1: tx.ratio (streak 1) is due; padded with the two other started skills
  await page.clock.setFixedTime(T0 + DAY);
  await page.reload();
  await expect(page.locator('[data-test=recall-count]')).toHaveText('3');
  // day 3: power.pfc (streak 2) is due too
  await page.clock.setFixedTime(T0 + 3 * DAY);
  await page.reload();
  await expect(page.locator('[data-test=recall-count]')).toHaveText('3');
  await page.locator('.inbox button', { hasText: 'Mixed review' }).click();
  await expect(page).toHaveURL(/#\/recall$/);
  // answer every item wrong: each skill comes back tomorrow, so today the card is gone
  for (let i = 0; i < 3; i++) {
    await page.locator('[data-test=rv-answer]').fill('0.0001');
    await page.locator('[data-test=rv-answer]').press('Enter');
    await page.locator('[data-test=rv-next]').click();
  }
  await expect(page.locator('[data-test=rv-done]')).toBeVisible();
  await expect(page.locator('[data-test=rv-result]')).toHaveCount(3);
  await expect(page.locator('[data-test=rv-done]')).toContainText('Next review: tomorrow');
  const streaks = await page.evaluate(() => ['tx.ratio', 'power.pfc', 'sc.ik3'].map((k) => JSON.parse(localStorage.getItem(`gs.skills.${k}`)!).streak));
  expect(streaks).toEqual([0, 0, 0]);
  await page.goto('/#/control'); // the inbox is in the control room (redesign: home is the map)
  await expect(page.locator('.inbox')).toBeVisible();
  await expect(page.locator('[data-test=recall-count]')).toHaveCount(0);
  await page.clock.setFixedTime(T0 + 4 * DAY);
  await page.reload();
  await expect(page.locator('[data-test=recall-count]')).toHaveText('3');
  // nothing due: the review screen says when the next one is
  await page.clock.setFixedTime(T0 + 3 * DAY + 3600e3);
  await page.goto('/#/recall');
  await expect(page.locator('[data-test=rv-none]')).toContainText('Next review: tomorrow');
  expect(errs).toEqual([]);
});

test('no evidence: no card, and the review screen explains how it starts', async ({ page }) => {
  await init(page, 'ar');
  await page.goto('/#/control'); // the inbox is in the control room (redesign: home is the map)
  await expect(page.locator('.inbox')).toBeVisible();
  await expect(page.locator('[data-test=recall-count]')).toHaveCount(0);
  await page.goto('/#/recall');
  await expect(page.locator('[data-test=rv-none]')).toContainText('تحقّق');
});

for (const lang of ['ar', 'en'] as const) {
  test(`review screen (${lang}): answer hidden before the attempt, interleaved, keyboard, accessible`, async ({ page }) => {
    const errs = errors(page);
    await page.clock.setFixedTime(T0 + 2 * DAY);
    // five due skills, three of them in one lab: the order must still alternate labs
    await init(page, lang, { 'gs.dev.labs': '1', 'gs.skills.tx.ratio': ev(1), 'gs.skills.tx.reg': ev(1), 'gs.skills.tx.eff': ev(1), 'gs.skills.load.hs': ev(1), 'gs.skills.load.age': ev(1) });
    await page.goto('/#/recall');
    await expect(page.locator('html')).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    await expect(page.locator('[data-test=rv-item]')).toBeVisible();
    await expect(page.locator('[data-test=rv-answer]')).toBeVisible();
    expect(await axe(page)).toEqual([]);
    const labs: string[] = [];
    for (let i = 0; i < 5; i++) {
      const item = page.locator('[data-test=rv-item]');
      await expect(page.locator('[data-test=rv-answer]')).toBeVisible();
      labs.push((await item.getAttribute('data-lab'))!);
      // before the attempt: no solution, no feedback, no next button, and the key is nowhere on the page
      await expect(page.locator('[data-test=rv-answer]')).toBeVisible();
      const key = (await current(page)).answer;
      await expect(item.locator('.k-sol')).toHaveCount(0);
      await expect(item.locator('.k-fb')).toHaveText('');
      await expect(page.locator('[data-test=rv-next]')).toHaveCount(0);
      const shown = await page.locator('.rv').innerText();
      for (const d of [2, 3]) expect(shown).not.toContain(key.toFixed(d));
      // keyboard only: the question heading has focus; Tab reaches the answer field
      await expect(item.locator('h2')).toBeFocused();
      let reached = false;
      for (let k = 0; k < 4 && !reached; k++) { await page.keyboard.press('Tab'); reached = await page.locator('[data-test=rv-answer]').evaluate((e) => e === document.activeElement); }
      expect(reached).toBe(true);
      await page.keyboard.type(i === 0 ? '0.0001' : String(key));
      await page.keyboard.press('Enter');
      await expect(item.locator('.k-fb')).not.toHaveText('');
      await expect(item.locator('.k-sol')).toHaveCount(1);
      if (i === 0) expect(await axe(page)).toEqual([]);
      let onNext = false;
      for (let k = 0; k < 6 && !onNext; k++) { await page.keyboard.press('Tab'); onNext = await page.locator('[data-test=rv-next]').evaluate((e) => e === document.activeElement); }
      expect(onNext).toBe(true);
      await page.keyboard.press('Enter');
    }
    for (let i = 1; i < labs.length; i++) expect(labs[i]).not.toBe(labs[i - 1]);
    await expect(page.locator('[data-test=rv-done]')).toBeVisible();
    await expect(page.locator('[data-test=rv-done] [role=status]')).toContainText(lang === 'ar' ? '4' : '4 of 5');
    expect(await axe(page)).toEqual([]);
    // evidence went through recordEvidence: one first attempt each
    const n = await page.evaluate(() => ['tx.ratio', 'tx.reg', 'tx.eff', 'load.hs', 'load.age'].map((k) => JSON.parse(localStorage.getItem(`gs.skills.${k}`)!).n));
    expect(n).toEqual([2, 2, 2, 2, 2]);
    expect(errs).toEqual([]);
  });
}

test('review and skip test at 360 px in both languages: no sideways scroll, accessible', async ({ browser }) => {
  for (const lang of ['ar', 'en'] as const) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, timezoneId: 'UTC' });
    const page = await ctx.newPage();
    await page.clock.setFixedTime(T0 + 8 * DAY);
    await init(page, lang, { 'gs.dev.labs': '1', ...STARTED, 'gs.skills.cable.vd': ev(1), 'gs.skills.pv.q': ev(1) });
    for (const url of ['/#/recall', '/#/recall?skip=yard', '/#/recall?skip=design']) {
      await page.goto(url);
      await expect(page.locator('[data-test=rv-answer]')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
      expect(await axe(page)).toEqual([]);
      await page.locator('[data-test=rv-answer]').fill('0.0001');
      await page.locator('[data-test=rv-answer]').press('Enter');
      await page.locator('.k-sol summary').click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
      expect(await axe(page)).toEqual([]);
      // the breadcrumb is not shown on a phone (D-098: the app bar's back arrow replaces it)
      for (const b of await page.locator('.rv button, .rv a').all()) if (await b.isVisible()) expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(43.9);
    }
    // the map with its skip links still fits
    await page.goto('/#/map');
    await expect(page.locator('[data-test=skip-yard]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    await ctx.close();
  }
});

test('skip test from the map: pass marks the tested skills known; fail changes nothing else; nothing is locked', async ({ page }) => {
  const errs = errors(page);
  await init(page, 'ar', { 'gs.dev.labs': '1' });
  await page.goto('/#/map');
  // a learner with no evidence at all sees the skip test on the places with seeded items
  await expect(page.locator('[data-test=skip-yard]')).toBeVisible();
  await expect(page.locator('[data-test=skip-control]')).toHaveCount(0);
  await expect(page.locator('[data-test=skip-codex]')).toHaveCount(0);
  expect(await axe(page)).toEqual([]);
  // fail first: one wrong answer
  await page.locator('[data-test=skip-yard]').click();
  await expect(page).toHaveURL(/#\/recall\?skip=yard$/);
  await expect(page.locator('h1')).toContainText('ساحة المحوّلات');
  const skills: string[] = [];
  for (let i = 0; i < 3; i++) {
    await expect(page.locator('[data-test=rv-answer]')).toBeVisible();
    const r = await current(page);
    skills.push(r.skill);
    await page.locator('[data-test=rv-answer]').fill(i === 1 ? '0.0001' : String(r.answer));
    await page.locator('[data-test=rv-answer]').press('Enter');
    await page.locator('[data-test=rv-next]').click();
  }
  await expect(page.locator('[data-test=skip-fail]')).toBeVisible();
  expect(new Set(skills).size).toBe(3);
  const after1 = await page.evaluate((ks) => ks.map((k) => JSON.parse(localStorage.getItem(`gs.skills.${k}`)!).streak), skills);
  expect(after1).toEqual([1, 0, 1]);
  // retake with other questions, all right: the tested skills become proficient
  await page.locator('[data-test=skip-again]').click();
  const skills2: string[] = [];
  for (let i = 0; i < 3; i++) {
    await expect(page.locator('[data-test=rv-answer]')).toBeVisible();
    await expect(page.locator('[data-test=rv-answer]')).toBeVisible();
    const r = await current(page);
    skills2.push(r.skill);
    await page.locator('[data-test=rv-answer]').fill(String(r.answer));
    await page.locator('[data-test=rv-answer]').press('Enter');
    await page.locator('[data-test=rv-next]').click();
  }
  await expect(page.locator('[data-test=skip-pass]')).toBeVisible();
  await expect(page.locator('.rv-list li')).toHaveCount(3);
  expect(await axe(page)).toEqual([]);
  const st = await page.evaluate((ks) => ks.map((k) => JSON.parse(localStorage.getItem(`gs.skills.${k}`)!).streak), skills2);
  for (const s of st) expect(s).toBeGreaterThanOrEqual(3);
  await page.locator('.rv-acts a').click();
  await expect(page).toHaveURL(/#\/explore$/);
  await expect(page.locator('[data-test=place-yard]')).toContainText('3');
  // the place still opens
  await expect(page.locator('[data-test=place-yard]')).toHaveAttribute('href', '#/lab/tx');
  expect(errs).toEqual([]);
});

test('a reload of a skip test gives other questions (solutions seen cannot be replayed)', async ({ page }) => {
  await init(page, 'en', { 'gs.dev.labs': '1' });
  await page.goto('/#/recall?skip=lab');
  await expect(page.locator('[data-test=rv-answer]')).toBeVisible();
  const a = (await current(page)).answer;
  await page.reload();
  await expect(page.locator('[data-test=rv-answer]')).toBeVisible();
  const b = (await current(page)).answer;
  expect(b).not.toBe(a);
});
