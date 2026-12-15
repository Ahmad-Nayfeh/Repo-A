import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * The 3D lessons (D-106): the first launch goes straight into Unit 0 «رحلة الكهرباء» with no question first; the
 * player's controls, checks and text list; reduced motion cuts; phones at 360 and 412 px (no sideways scroll, no scroll
 * trap, 48 px controls); the path afterwards (the journey done, the next station, «قيد البناء» on units 1-5); a 1.6.0
 * learner keeps every station; the encyclopedia links back to the step that teaches an entry. SwiftShader draws about
 * one frame a second, so the scene runs at the low tier.
 */
interface Jr { frames: number; tier: string; reduced: boolean; stage: { idle: boolean; canvas: HTMLCanvasElement } }
type W = Window & { __journey?: Jr };
const init = (page: Page, o: { lang?: 'ar' | 'en'; extra?: Record<string, string> } = {}) =>
  page.addInitScript((o) => {
    localStorage.setItem('gs.lang', o.lang ?? 'ar'); localStorage.setItem('gs.q3d', 'low');
    for (const [k, v] of Object.entries(o.extra ?? {})) localStorage.setItem(k, v);
  }, o);
const axe = async (page: Page) => (await new AxeBuilder({ page } as never).exclude('.jr-host').analyze()).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes[0]?.target}`);
const scene = (page: Page) => page.waitForFunction(() => ((window as W).__journey?.frames ?? 0) > 0, null, { timeout: 60_000 });
const opened = { 'gs.journey.u0': JSON.stringify({ step: 0, max: 0, done: false, updatedAt: 1 }) };

for (const lang of ['ar', 'en'] as const) {
  test(`first launch (${lang}): straight into Unit 0, no question first, playing; axe clean`, async ({ page }) => {
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await init(page, { lang });
    await page.goto('/#/');
    await expect(page).toHaveURL(/#\/journey\/u0$/);
    await expect(page.locator('[data-test=jr-count]')).toHaveText(lang === 'ar' ? 'الخطوة 1 من 17' : 'Step 1 of 17');
    await expect(page.locator('[data-test=jr-caption]')).toContainText(lang === 'ar' ? 'رحلة الكهرباء' : 'journey of electricity');
    await expect(page.locator('[data-test=jr-answers], .jr-choice')).toHaveCount(0);
    await expect(page.locator('[data-test=jr-play]')).toHaveAttribute('data-playing', '1');
    await scene(page);
    // pre-training: the main parts are named inside the scene
    await expect(page.locator('.jr-tag:visible')).toHaveCount(5);
    // Back from the journey: the home does not bounce back (the journey was opened once)
    await page.goto('/#/');
    await expect(page.locator('[data-test=path-hero]')).toBeVisible();
    await expect(page.locator('[data-test=path-go]')).toHaveAttribute('href', '#/journey/u0');
    await page.goto('/#/journey/u0');
    await page.waitForTimeout(600);
    expect(await axe(page)).toEqual([]);
    expect(errs).toEqual([]);
  });
}

test('player: next, back, pause, the counter, the text list, and a deep link opens paused', async ({ page }) => {
  await init(page, { extra: opened });
  await page.goto('/#/journey/u0?s=5');
  await expect(page.locator('[data-test=jr-count]')).toHaveText('الخطوة 5 من 17');
  await expect(page.locator('[data-test=jr-play]')).toHaveAttribute('data-playing', '0');
  await expect(page.locator('[data-test=jr-caption]')).toContainText('محوّل الرفع');
  await page.locator('[data-test=jr-next]').click();
  await expect(page.locator('[data-test=jr-count]')).toHaveText('الخطوة 6 من 17');
  await page.locator('[data-test=jr-prev]').click();
  await page.locator('[data-test=jr-prev]').click();
  await expect(page.locator('[data-test=jr-count]')).toHaveText('الخطوة 4 من 17');
  await page.locator('[data-test=jr-play]').click();
  await expect(page.locator('[data-test=jr-play]')).toHaveAttribute('data-playing', '1');
  await page.locator('[data-test=jr-play]').click();
  await expect(page.locator('[data-test=jr-play]')).toHaveAttribute('data-playing', '0');
  // the whole lesson as text, with its notes (assumption, note)
  await page.locator('[data-test=jr-list] summary').click();
  await expect(page.locator('[data-test=jr-list] li')).toHaveCount(17);
  await expect(page.locator('[data-test=jr-note-assume]')).toHaveCount(2);
  await page.locator('[data-test=jr-goto-10]').click();
  await expect(page.locator('[data-test=jr-count]')).toHaveText('الخطوة 10 من 17');
  // progress is stored where the learner left (a deep link alone stores nothing: review r1 m-12)
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('gs.journey.u0')!).step)).toBe(9);
});

test('checks in the scene: a wrong part says why, the right one is marked; finishing opens the next station', async ({ page }) => {
  await init(page, { extra: opened });
  await page.goto('/#/journey/u0?s=16');
  await scene(page);
  await expect(page.locator('[data-test=jr-play]')).toHaveAttribute('aria-disabled', 'true');
  const wrong = page.locator('[data-test=choice-sub]'), right = page.locator('[data-test=choice-gsu]');
  await expect(right).toBeVisible();
  const box = await right.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(48);
  await wrong.click();
  await expect(page.locator('[data-test=jr-said]')).toContainText('تخفض');
  await expect(wrong).toHaveClass(/no/);
  await right.focus();
  await page.keyboard.press('Enter');
  await expect(right).toHaveClass(/ok/);
  await expect(page.locator('[data-test=jr-said]')).toContainText('صحيح');
  await page.locator('[data-test=jr-next]').click();
  await page.locator('[data-test=choice-v400]').click();
  await expect(page.locator('[data-test=jr-said]')).toHaveClass(/ok/);
  await page.locator('[data-test=jr-next]').click();
  await expect(page.locator('[data-test=jr-end]')).toBeVisible();
  await expect(page.locator('[data-test=jr-next-station]')).toHaveAttribute('href', '#/lab/power');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('gs.journey.u0')!).done)).toBe(true);
  await page.locator('[data-test=jr-to-path]').click();
  await expect(page.locator('li.pt-st.done [data-test=station-journey\\:u0]')).toHaveCount(1);
  await expect(page.locator('[data-test=path-go]')).toHaveAttribute('href', '#/lab/power');
  for (const n of [1, 2, 3, 4, 5]) await expect(page.locator(`[data-test=soon3d-${n}]`)).toHaveCount(1);
  await expect(page.locator('[data-test=soon3d-0]')).toHaveCount(0);
});

test('without the 3D scene the checks are buttons under the caption (keyboard and screen readers)', async ({ page }) => {
  await init(page, { extra: opened });
  await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, t: string, ...a: unknown[]) { return t === 'webgl2' ? null : (g as (...x: unknown[]) => unknown).call(this, t, ...a); } as never; });
  await page.goto('/#/journey/u0?s=17');
  await expect(page.locator('[data-test=jr-nogl]')).toBeVisible();
  await page.locator('[data-test=answer-v138]').click();
  await expect(page.locator('[data-test=jr-said]')).toContainText('13.8 kV');
  await page.locator('[data-test=answer-v400]').click();
  await expect(page.locator('[data-test=answer-v400]')).toHaveClass(/ok/);
});

test('reduced motion: steps cut (no flight) and the dots stand still, so the scene goes idle', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await init(page, { extra: opened });
  await page.goto('/#/journey/u0?s=2');
  await scene(page);
  expect(await page.evaluate(() => (window as W).__journey!.reduced)).toBe(true);
  await page.locator('[data-test=jr-next]').click();
  await page.waitForFunction(() => (window as W).__journey!.stage.idle, null, { timeout: 20_000 });
  // no loop runs on its own: over three seconds at most one stray frame (a resize or a label), not an animation
  const f = await page.evaluate(() => (window as W).__journey!.frames);
  await page.waitForTimeout(3000);
  expect(await page.evaluate(() => (window as W).__journey!.frames)).toBeLessThanOrEqual(f + 1);
});

for (const w of [360, 412]) for (const lang of ['ar', 'en'] as const) {
  test(`phone ${w} px (${lang}): no sideways scroll, no scroll trap, 48 px controls on the first screen above the bar, labels inside the stage`, async ({ browser }) => {
    const H = w === 360 ? 740 : 915;
    const ctx = await browser.newContext({ viewport: { width: w, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    await init(page, { lang, extra: opened });
    // step 12 has the longest English caption; 1 and 15 are the whole views; 16 and 17 the checks (review r1 I-1, I-3)
    for (const s of [1, 12, 15, 16, 17]) {
      await page.goto(`/#/journey/u0?s=${s}`);
      await scene(page);
      await page.waitForTimeout(700);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(await page.evaluate(() => getComputedStyle((window as W).__journey!.stage.canvas).touchAction)).toContain('pan-y');
      const bar = (await page.locator('.tb-items').boundingBox())!;
      expect(bar.y, 'the navigation bar is at the bottom').toBeGreaterThan(H / 2);
      for (const t of ['jr-prev', 'jr-play', 'jr-next']) {
        const b = (await page.locator(`[data-test=${t}]`).boundingBox())!;
        expect(b.height, t).toBeGreaterThanOrEqual(48);
        expect(b.width, t).toBeGreaterThanOrEqual(48);
        expect(b.y + b.height, `${t} above the bar (step ${s})`).toBeLessThanOrEqual(bar.y);
        // tappable: the button itself is at its centre, not the bar or the page
        expect(await page.evaluate(([x, y, t]) => !!document.elementFromPoint(x as number, y as number)?.closest(`[data-test=${t}]`), [b.x + b.width / 2, b.y + b.height / 2, t] as const), `${t} tappable (step ${s})`).toBe(true);
      }
      const st = (await page.locator('[data-test=jr-stage]').boundingBox())!;
      for (const el of await page.locator('.jr-tag:visible, .jr-choice:visible').all()) {
        if (await el.evaluate((e) => getComputedStyle(e).visibility === 'hidden')) continue;
        const b = (await el.boundingBox())!;
        expect(b.x, `label inside the stage (step ${s})`).toBeGreaterThanOrEqual(st.x - 0.5);
        expect(b.x + b.width).toBeLessThanOrEqual(st.x + st.width + 0.5);
        expect(b.y).toBeGreaterThanOrEqual(st.y - 0.5);
        expect(b.y + b.height).toBeLessThanOrEqual(st.y + st.height + 0.5);
      }
    }
    await ctx.close();
  });
}

test('a weak GPU (start button): autoplay waits for the scene, then plays from the first step', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('gs.lang', 'ar'); });
  await page.goto('/#/');
  await expect(page).toHaveURL(/#\/journey\/u0$/);
  await expect(page.locator('[data-test=start-3d]')).toBeVisible();
  await expect(page.locator('.rmu-tap3d')).toContainText('الخطوات نصًا');
  await page.waitForTimeout(9000); // longer than step 1's reading time
  await expect(page.locator('[data-test=jr-count]')).toHaveText('الخطوة 1 من 17');
  await page.locator('[data-test=start-3d]').click();
  await scene(page);
  await expect(page.locator('[data-test=jr-count]')).toHaveText('الخطوة 1 من 17');
  await expect(page.locator('[data-test=jr-play]')).toHaveAttribute('data-playing', '1');
});

test('a 1.6.0 learner keeps every station done; the new journey is offered next; no redirect', async ({ page }) => {
  await init(page, { extra: { 'gs.tutorial': '1', 'gs.career': JSON.stringify({ xp: 30, codex: ['loop'], done: ['lesson1', 'lesson2'], incidents: [] }), 'gs.path.seen': JSON.stringify(['gallery:rmu']) } });
  await page.goto('/#/');
  await expect(page.locator('[data-test=path-hero]')).toBeVisible();
  await expect(page.locator('[data-test=path-go]')).toHaveAttribute('href', '#/journey/u0');
  await page.locator('[data-test=unit-4] summary').click();
  await expect(page.locator('li.pt-st.done [data-test=station-lesson1]')).toHaveCount(1);
  await expect(page.locator('li.pt-st.done [data-test=station-lesson2]')).toHaveCount(1);
  await page.locator('[data-test=unit-2] summary').click();
  await expect(page.locator('li.pt-st.done [data-test=station-gallery\\:rmu]')).toHaveCount(1);
});

test('the encyclopedia is for looking things up: an entry links back to the step that teaches it', async ({ page }) => {
  await init(page, { extra: opened });
  await page.goto('/#/codex');
  await page.locator('.journey details summary').nth(3).click();
  const link = page.locator('[data-test=taught-stage\\:gs]');
  await expect(link).toHaveAttribute('href', /#\/journey\/u0\?s=\d+/);
  await link.click();
  await expect(page.locator('[data-test=jr-caption]')).toContainText('132 kV');
});
