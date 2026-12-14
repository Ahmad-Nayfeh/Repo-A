import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Reliability/FLISR lab: three screens render, axe clean, predict-first gate, wrong-answer maps, no answer before its attempt. */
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

for (const lng of ['ar', 'en'] as const) {
  test(`rel lab (${lng})`, async ({ page }) => {
    await init(page, lng);
    await page.goto('./#/lab/rel?s=1'); // screen 1 (the opening chain is the default, D-093)
    await expect(page.locator('.lab-head h1')).toBeVisible();
    const leaks = async () => expect(await body(page).innerText()).not.toMatch(/\$<|<Rx|\{S\.|NaN|undefined|\[object|\d\.\d{9,}/);
    for (const scr of [0, 1, 2]) {
      await screen(page, scr);
      await leaks();
      await axeClean(page);
    }
    // screen 3: predict first; items one after another (C8's stem names the isolated cable, C7's answer)
    await screen(page, 2);
    await expect(page.locator('[data-test=locked]')).toBeVisible();
    await expect(body(page).locator('.k-quiz')).toHaveCount(1);
    await expect(page.locator('[data-test=c9]')).toHaveCount(0);
    await body(page).locator('.k-quiz .k-opt[data-opt=a]').click(); // C7 wrong: inside A1
    await expect(body(page).locator('.k-quiz').first().locator('[role=status]')).toContainText(lng === 'ar' ? 'مرّ خلاله' : 'passed through it');
    await body(page).locator('.k-quiz').nth(1).locator('.k-opt[data-opt=a]').click(); // C8 right
    const c9 = page.locator('[data-test=c9]');
    await c9.fill('135'); await c9.press('Enter');
    await expect(page.locator('.k-chal', { has: c9 }).locator('[role=status]')).toContainText(lng === 'ar' ? 'يحمل حمله' : 'still carries its own');
    await expect(page.locator('[data-test=locked]')).toBeVisible(); // C10 not yet tried
    await body(page).locator('.k-quiz').nth(2).locator('.k-opt[data-opt=b]').click(); // C10 right
    await expect(page.locator('[data-test=locked]')).toHaveCount(0);
    await expect(body(page).locator('.k-plot')).toHaveCount(1);
    // step through FLISR at the peak: A2 stays off, feeder B at 245 A
    for (let s = 0; s < 5; s++) await page.locator('[data-test=next]').click();
    await expect(page.locator('[data-test=stage]')).toContainText('5/5');
    await expect(body(page).locator('.k-readout')).toContainText('245 A');
    await expect(body(page).locator('.k-readout')).toContainText('120'); // A2's customers left off
    await axeClean(page);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('gs.skills.rel.flisr') || '{}').n)).toBe(4); // C7–C10 first attempts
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

test('rel lab: no answer visible before its attempt (screens 1–2)', async ({ page }) => {
  await init(page, 'en');
  await page.goto('./#/lab/rel?s=1'); // screen 1 (the opening chain is the default, D-093)
  // screen 1: C1 (who goes off) first; C2's stem lists the RMUs that went off and their times
  await expect(body(page)).not.toContainText('21240');
  await expect(body(page)).not.toContainText('77 min');
  await expect(body(page)).not.toContainText('only device');
  await expect(page.locator('[data-test=c2]')).toHaveCount(0);
  await body(page).locator('.k-quiz .k-opt[data-opt=a]').click(); // C1 wrong: only A3
  await expect(body(page).locator('.k-quiz [role=status]')).toContainText('everything behind it');
  const c2 = page.locator('[data-test=c2]');
  await expect(body(page)).not.toContainText('momentary'); // C3's key
  await c2.fill('24640'); await c2.press('Enter');
  await expect(page.locator('.k-chal', { has: c2 }).locator('[role=status]')).toContainText('wait for the last step');
  await expect(page.locator('[data-test=locked]')).toBeVisible();
  await body(page).locator('.k-quiz').nth(1).locator('.k-opt[data-opt=b]').click(); // C3 right
  await expect(page.locator('[data-test=locked]')).toHaveCount(0);
  await expect(page.locator('[data-test=steps] li')).toHaveCount(10); // manual: trip, 3 FPI reads, located, 2 opens, reclose, check, close NOP
  await page.locator('input[name=mode1][value=auto]').check({ force: true });
  await expect(body(page)).toContainText('counted in MAIFI'); // FLISR: no sustained interruption left
  // screen 2: C4 before C5 (C5's stem gives the year's totals); C6 (CAIDI) after C5
  await screen(page, 1);
  await expect(body(page)).not.toContainText('143.9');
  await expect(body(page)).not.toContainText('CAIDI');
  await expect(page.locator('[data-test=c5]')).toHaveCount(0);
  await body(page).locator('.k-quiz .k-opt[data-opt=c]').click(); // C4 wrong: nothing
  await expect(body(page)).not.toContainText('143.9');
  const c5 = page.locator('[data-test=c5]');
  await c5.fill('52.66'); await c5.press('Enter');
  await expect(page.locator('.k-chal', { has: c5 }).locator('[role=status]')).toContainText('that is CAIDI');
  await expect(body(page)).not.toContainText('300 min'); // C6's key (FLISR CAIDI)
  await body(page).locator('.k-quiz').nth(1).locator('.k-opt[data-opt=b]').click(); // C6 right
  await expect(page.locator('[data-test=locked]')).toHaveCount(0);
  await expect(page.locator('[data-test=year] tbody tr')).toHaveCount(6);
  // attempts persist across screen switches
  await screen(page, 0); await screen(page, 1);
  await expect(page.locator('[data-test=locked]')).toHaveCount(0);
  // screen 3: nothing names the faulted cable (C7's key) before C7's attempt
  await screen(page, 2);
  const outsideQuiz = await body(page).evaluate((b) => { const c = b.cloneNode(true) as HTMLElement; c.querySelectorAll('.k-quiz').forEach((q) => q.remove()); return c.textContent ?? ''; });
  expect(outsideQuiz).not.toMatch(/between A1 and A2|A1[–-]A2/);
});

test('rel lab at 360 px: no sideways scroll after answering, Arabic step lines read in order', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await init(page, 'ar');
  await page.goto('./#/lab/rel?s=1'); // screen 1 (the opening chain is the default, D-093)
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  for (const scr of [0, 1, 2]) {
    await screen(page, scr);
    await answerAll(page);
    await expect(page.locator('[data-test=locked]')).toHaveCount(0);
    for (const d of await body(page).locator('details').all()) await d.evaluate((e) => { (e as HTMLDetailsElement).open = true; });
    expect(await wide()).toBeLessThanOrEqual(0);
    if (scr === 2) for (let s = 0; s < 5; s++) { await page.locator('[data-test=next]').click(); expect(await wide()).toBeLessThanOrEqual(0); }
  }
  // screen 1 manual: in each step line the Latin runs keep their own order (t = … min, A3 (نحو A2)) — measured by character positions
  await screen(page, 0);
  const runs = await page.evaluate(() => {
    const bad: string[] = [];
    for (const li of document.querySelectorAll('[data-test=steps] li')) {
      for (const b of li.querySelectorAll('bdi')) {
        const tn = b.firstChild; if (!tn || tn.nodeType !== 3) continue;
        const txt = tn.textContent ?? '', xs: number[] = [];
        for (let i = 0; i < txt.length; i++) { if (txt[i] === ' ') continue; const r = document.createRange(); r.setStart(tn, i); r.setEnd(tn, i + 1); const q = r.getClientRects()[0]; if (q) xs.push(q.left); }
        for (let i = 1; i < xs.length; i++) if (xs[i]! < xs[i - 1]! - 0.5 && Math.abs(xs[i]! - xs[i - 1]!) < 200) bad.push(`${txt}`);
      }
      // the time run must sit at the start of the line, i.e. at the right edge in RTL
      const first = li.querySelector('bdi'); const lr = li.getBoundingClientRect(), fr = first?.getBoundingClientRect();
      if (!fr || fr.right < lr.right - 40) bad.push(`time not first: ${li.textContent}`);
    }
    return bad;
  });
  expect(runs).toEqual([]);
  for (const s of [1, 2]) {
    await page.locator('.lab-step').nth(s).click();
    const inp = body(page).locator('.k-chal input').first();
    await inp.fill('1'); await inp.press('Enter');
    expect(await wide()).toBeLessThanOrEqual(0);
  }
  for (const sheet of [0, 1]) {
    await page.locator('.lab-foot button.ghost').nth(sheet).click();
    expect(await wide()).toBeLessThanOrEqual(0);
    await page.locator('dialog.sheet .sheet-head button').click();
  }
});

test('rel lab: FLISR year table waits for screen 3 (REL-I1); table axe-clean at 360 px English (REL-I2)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await init(page, 'en');
  await page.goto('./#/lab/rel?s=1'); // screen 1 (the opening chain is the default, D-093)
  await screen(page, 1);
  await answerAll(page);
  await page.locator('input[name=mode2][value=auto]').check({ force: true });
  await expect(page.locator('[data-test=year-later]')).toHaveCount(1);
  await expect(page.locator('[data-test=year]')).toHaveCount(0);
  await expect(body(page)).not.toContainText('feeder B cannot carry it');
  await screen(page, 2);
  await answerAll(page);
  await screen(page, 1);
  await page.locator('input[name=mode2][value=auto]').check({ force: true });
  await expect(page.locator('[data-test=year] tbody tr')).toHaveCount(6);
  await axeClean(page);
  const clipped = await page.locator('.table-wrap').evaluate((w) => w.scrollWidth - w.clientWidth);
  expect(clipped).toBeLessThanOrEqual(0);
});

// Review REL m-10: the FLISR year rows still wait after C7–C9 with C10 untried, in both languages; REL m-2: the step
// list's locate and reclose lines wait for screen 3; REL m-1: «افهم» parts wait for their screens.
for (const lng of ['ar', 'en'] as const) test(`rel lab (${lng}): year rows wait for C10, step list and «افهم» wait for their screens`, async ({ page }) => {
  await init(page, lng);
  await page.goto('./#/lab/rel?s=1'); // screen 1 (the opening chain is the default, D-093)
  await page.locator('.lab-step').nth(1).click();
  await expect(body(page).locator('[data-test=later-1]')).toBeVisible();
  expect(await body(page).innerText()).not.toMatch(lng === 'ar' ? /كل مشتركي المغذّي|SAIFI/ : /every customer on the feeder|SAIFI falls/);
  await page.locator('.lab-step').nth(0).click();
  await screen(page, 0);
  await answerAll(page);
  await expect(page.locator('[data-test=steps] li')).toHaveCount(10);
  expect(await page.locator('[data-test=steps]').innerText()).not.toMatch(lng === 'ar' ? /يعيد إغلاق|: العطل في/ : /recloses|fault located/);
  await screen(page, 1);
  await answerAll(page);
  await screen(page, 2);
  await body(page).locator('.k-quiz .k-opt[data-opt=a]').click(); // C7
  await body(page).locator('.k-quiz').nth(1).locator('.k-opt[data-opt=a]').click(); // C8
  const c9 = page.locator('[data-test=c9]');
  await c9.fill('135'); await c9.press('Enter');
  await screen(page, 1);
  await page.locator('input[name=mode2][value=auto]').check({ force: true });
  await expect(page.locator('[data-test=year-later]')).toHaveCount(1);
  for (const k of lng === 'ar' ? ['ووحدة A2 في الذروة', 'لا يحملها'] : ['A2 at the peak', 'feeder B cannot carry it']) await expect(body(page)).not.toContainText(k);
  // C10 tried: the rows and note show; the fifth «next» leaves focus on «from the start» (REL m-4)
  await screen(page, 2);
  await body(page).locator('.k-quiz').nth(2).locator('.k-opt[data-opt=b]').click();
  for (let s = 0; s < 5; s++) await page.locator('[data-test=next]').click();
  await expect(page.locator('[data-test=reset]')).toBeFocused();
});
