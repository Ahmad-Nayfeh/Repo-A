import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * The fault-current path of the sc lab (D-102). Leak test (METHOD M8, D-099…D-101): with empty storage, nothing in the
 * path of any screen (captions, the step list including its closed part, the drawing) states the key or the reason of
 * C5, C6, C9 or C10, after walking every step; once the items have been tried the waiting steps appear and the drawing
 * shows their returns (the test is not vacuous). Answering C5 on the page opens its steps without a reload. Reduced
 * motion: no play button and nothing moves; with motion the path plays by itself. Keyboard: the buttons keep focus and
 * the caption is announced. Phone 360 and 412 px: no sideways scroll; axe clean.
 */
const WORDS: Record<'ar' | 'en', string[]> = {
  en: ['|Z_Q + Z_L|', 'does not halve', '3I₀ = 0', 'other two phases', 'does not see', 'and limits the current', 'earth grid', 'closes the loop', 'directly', 'zero-sequence path', 'outside this path', 'two phases', 'delta ring', '7.84', '9.31', '855', '0.86', '36.95', '618'],
  ar: ['لا تنصّف', '3I₀ = 0', 'الطورين الآخرين', 'لا يرى', 'وتحدّ التيار', 'شبكة التأريض', 'تُغلق الدائرة', 'مباشرة', 'مسار التتابع الصفري', 'خارج هذا المسار', 'طورين', 'حلقة الدلتا', '7.84', '9.31', '855', '0.86', '36.95', '618'],
};
async function init(page: Page, lng: 'ar' | 'en', items: string[] = [], motion?: 'reduce' | 'full') {
  await page.addInitScript(([l, it, m]) => {
    localStorage.clear(); localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', l as string); localStorage.setItem('gs.mode', 'student');
    if ((it as string[]).length) localStorage.setItem('gs.evItems', JSON.stringify((it as string[]).map((i) => `sc.${i}`)));
    if (m) localStorage.setItem('gs.motion', m as string);
  }, [lng, items, motion ?? ''] as const);
}
/** Walk every step of a screen's path; return all its text (closed list included) and the lit return parts. */
async function walk(page: Page, scr: 1 | 2 | 3) {
  await page.goto(`./#/lab/sc?s=${scr}`); await page.reload(); // the lab reads its screen on mount
  const fp = page.locator(`[data-test=fault-path-${scr}]`);
  await expect(fp).toBeVisible();
  let t = '';
  const backs = new Set<string>();
  for (let k = 0; k < 10; k++) {
    t += `\n${await fp.locator('[data-test=fp-caption]').innerText()}`;
    for (const s of await fp.locator('svg .fp-back').evaluateAll((es) => es.map((e) => e.parentElement!.getAttribute('data-seg')!))) backs.add(s);
    const nb = fp.locator('[data-test=fp-next]');
    if (await nb.getAttribute('aria-disabled')) break;
    await nb.click();
  }
  t += `\n${await fp.evaluate((e) => e.textContent ?? '')}`;
  // the whole screen, not only the path (review r1 I-4): readouts, plots, examples, notes, closed parts included; the
  // quiz items themselves are left out (their options hold the keys by design)
  t += `\n${await page.locator('.lab-body:not([hidden])').evaluate((e) => { const c = e.cloneNode(true) as HTMLElement; c.querySelectorAll('.k-quiz').forEach((q) => q.remove()); return c.textContent ?? ''; })}`;
  return { t, backs, fp };
}

for (const lng of ['ar', 'en'] as const) {
  test(`sc path (${lng}): no key or reason before the items, on every screen and every step`, async ({ page }) => {
    await init(page, lng);
    for (const scr of [1, 2, 3] as const) {
      const { t, backs, fp } = await walk(page, scr);
      // 9.31 kA is C2's key (screen 1); screen 3 gives it as an input of C8's stem and its example, after screen 1
      for (const k of WORDS[lng].filter((w) => !(scr === 3 && w === '9.31'))) expect(t, `screen ${scr}: ${k}`).not.toContain(k);
      expect([...backs], `screen ${scr}: no return drawn`).toEqual([]);
      // parts whose presence states a reason are not drawn at all: the LV star point's direct earth (C9), the earth rail to the NER (C5)
      await expect(fp.locator('[data-seg=lvStar], [data-seg=lvRet], [data-seg=ret]')).toHaveCount(0);
      expect(await fp.locator('[data-test=fp-list] li[data-open="0"]').count()).toBeGreaterThan(0);
    }
  });

  test(`sc path (${lng}): once the items are tried the waiting steps and their returns appear`, async ({ page }) => {
    await init(page, lng, ['c1', 'c2', 'c3', 'c5', 'c6', 'c8', 'c9', 'c10']);
    const want = { 1: ['cabB', 'cabC'], 2: ['ner', 'ret'], 3: ['lvRet', 'lvStar'] } as const;
    for (const scr of [1, 2, 3] as const) {
      const { t, backs, fp } = await walk(page, scr);
      expect([...backs].sort()).toEqual([...want[scr]].sort());
      await expect(fp.locator('[data-test=fp-list] li[data-open="0"]')).toHaveCount(0);
      expect(WORDS[lng].some((k) => t.includes(k)), `screen ${scr} states its keys now`).toBe(true);
    }
    // screen 3's last step: two phases of the 13.8 kV cable lit, the third not
    const fp = page.locator('[data-test=fault-path-3]');
    expect(await fp.locator('svg [data-seg^=cab].fp-lit').evaluateAll((es) => es.map((e) => e.getAttribute('data-seg')).sort())).toEqual(['cabA', 'cabB']);
  });
}

test('sc path: answering C5 on the page opens its steps without a reload; keyboard and live caption', async ({ page }) => {
  await init(page, 'en');
  await page.goto('./#/lab/sc?s=2');
  const fp = page.locator('[data-test=fault-path-2]');
  await expect(fp.locator('[data-test=fp-li-ner]')).toHaveAttribute('data-open', '0');
  await page.locator('.k-quiz').first().locator('.k-opt').first().click();
  await expect(fp.locator('[data-test=fp-li-ner]')).toHaveAttribute('data-open', '1');
  // keyboard: Next keeps focus, the live region follows the caption
  await fp.locator('[data-test=fp-next]').focus();
  for (let k = 0; k < 5; k++) await page.keyboard.press('Enter');
  await expect(fp.locator('[data-test=fp-next]')).toBeFocused();
  await expect(fp.locator('[data-test=fp-next]')).toHaveAttribute('aria-disabled', 'true');
  await expect(fp.locator('[data-test=fp-caption][aria-live=polite]')).toContainText('Step 6 of 6');
  await expect(fp.locator('.sr-only[aria-live]')).toHaveCount(0); // one live region, the visible caption (review r1 m-9)
  await expect(fp.locator('[data-test=fp-li-ner]')).toHaveAttribute('aria-current', 'step');
  expect(await fp.locator('svg .fp-back').count()).toBeGreaterThan(0);
});

test('sc path: reduced motion shows static steps; with motion the path plays and its new parts move', async ({ page }) => {
  await init(page, 'en', [], 'reduce');
  await page.goto('./#/lab/sc?s=1');
  let fp = page.locator('[data-test=fault-path-1]');
  await expect(fp.locator('[data-test=fp-play]')).toHaveCount(0);
  await fp.locator('[data-test=fp-next]').click();
  await expect(fp.locator('.fp-flow')).toHaveCount(0);
  await expect(fp.locator('[data-test=fp-caption]')).toContainText('Step 2 of 6');
  await page.addInitScript(() => localStorage.setItem('gs.motion', 'full'));
  await page.goto('./#/lab/sc?s=1'); await page.reload();
  fp = page.locator('[data-test=fault-path-1]');
  await expect(fp.locator('.fp-flow').first()).toBeAttached();
  await fp.locator('[data-test=fp-play]').click();
  await expect(fp.locator('[data-test=fp-caption]')).toContainText('Step 4 of 6', { timeout: 10_000 });
  // it stops before the step that waits for C1 (review r1 m-1)
  await page.waitForTimeout(2500);
  await expect(fp.locator('[data-test=fp-caption]')).toContainText('Step 4 of 6');
  await expect(fp.locator('[data-test=fp-play]')).toHaveAttribute('aria-pressed', 'false');
});

for (const w of [360, 412]) for (const lng of ['ar', 'en'] as const) {
  test(`sc path (${lng}, ${w} px): no sideways scroll, targets, axe`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 800 });
    await init(page, lng, ['c5', 'c6', 'c9', 'c10']);
    for (const scr of [1, 2, 3] as const) {
      await page.goto(`./#/lab/sc?s=${scr}`); await page.reload();
      const fp = page.locator(`[data-test=fault-path-${scr}]`);
      await fp.locator('summary').click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      for (const b of await fp.locator('button').all()) { const r = (await b.boundingBox())!; expect(Math.min(r.width, r.height), await b.innerText()).toBeGreaterThanOrEqual(47.5); }
      const r = await new AxeBuilder({ page } as never).include(`[data-test=fault-path-${scr}]`).analyze();
      expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);
    }
  });
}

test('sc screens 2 and 3 (review r1 I-4): the values that answer C5, C9 and C10 wait for them; answering opens them in place', async ({ page }) => {
  await init(page, 'en');
  await page.goto('./#/lab/sc?s=2'); await page.reload();
  const body = page.locator('.lab-body:not([hidden])');
  await expect(body.locator('[data-test=sc2-wait]')).toBeVisible();
  await expect(body).not.toContainText('0.86 kA');
  await body.locator('.k-quiz').first().locator('.k-opt').first().click();
  await expect(body.locator('[data-test=sc2-wait]')).toHaveCount(0);
  await expect(body).toContainText('0.86 kA');
  // no stored key changes: the item still records under its own id
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('gs.evItems') || '[]') as string[])).toContain('sc.c5');
  await page.goto('./#/lab/sc?s=3'); await page.reload();
  await expect(body).not.toContainText('36.95');
  await expect(body).not.toContainText('618');
  await body.locator('.k-quiz').first().locator('.k-opt').first().click(); // C9
  await expect(body).toContainText('36.95');
  await expect(body).not.toContainText('618');
  await body.locator('.k-quiz button.primary').first().click(); // on to C10
  await body.locator('.k-quiz .k-opt').first().click();
  await expect(body).toContainText('618');
  const ev = await page.evaluate(() => JSON.parse(localStorage.getItem('gs.evItems') || '[]') as string[]);
  expect(ev).toEqual(expect.arrayContaining(['sc.c9', 'sc.c10']));
});
