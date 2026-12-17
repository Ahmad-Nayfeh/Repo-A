import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * The 3D lessons (D-106): the first launch goes straight into Unit 0 «رحلة الكهرباء» with no question first; the
 * player's controls, checks and text list; reduced motion cuts; phones at 360 and 412 px (no sideways scroll, no scroll
 * trap, 48 px controls); the path afterwards (the journey done, the next station, «قيد البناء» on units 1-5); a 1.6.0
 * learner keeps every station; the encyclopedia links back to the step that teaches an entry. SwiftShader draws about
 * one frame a second, so the scene runs at the low tier.
 */
interface Jr { frames: number; tier: string; reduced: boolean; peakCalls: number; shadowsOn: boolean; stage: { idle: boolean; canvas: HTMLCanvasElement } }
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
  await expect(page.locator('[data-test=jr-next-station]')).toHaveAttribute('href', '#/journey/u1-1');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('gs.journey.u0')!).done)).toBe(true);
  await page.locator('[data-test=jr-to-path]').click();
  await expect(page.locator('li.pt-st.done [data-test=station-journey\\:u0]')).toHaveCount(1);
  await expect(page.locator('[data-test=path-go]')).toHaveAttribute('href', '#/journey/u1-1');
  // D-107, D-108: units 0, 1 and 2 have their 3D lessons; units 3-5 are still marked «قيد البناء»
  for (const n of [3, 4, 5]) await expect(page.locator(`[data-test=soon3d-${n}]`)).toHaveCount(1);
  for (const n of [0, 1, 2]) await expect(page.locator(`[data-test=soon3d-${n}]`)).toHaveCount(0);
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
  const f0 = await page.evaluate(() => (window as W).__journey!.frames);
  await page.locator('[data-test=jr-next]').click();
  await expect(page.locator('[data-test=jr-count]')).toHaveText('الخطوة 3 من 17');
  // the cut is drawn (and one more frame measures its new labels, review r2 I-1), then the loop stops
  await page.waitForFunction((f) => (window as W).__journey!.frames > f && (window as W).__journey!.stage.idle, f0, { timeout: 20_000 });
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

// ---------------------------------------------------------------- Unit 1 and the daytime look (D-107)
const U1 = ['u1-1', 'u1-2', 'u1-3', 'u1-4'];
// Unit 2 (D-108) and the step count of every lesson the label and caption tests walk through
const U2 = ['u2-1', 'u2-2', 'u2-3', 'u2-4'];
const STEPS: Record<string, number> = { u0: 17, 'u1-1': 13, 'u1-2': 13, 'u1-3': 13, 'u1-4': 13, 'u2-1': 13, 'u2-2': 14, 'u2-3': 14, 'u2-4': 13 };
const all = Object.fromEntries([['gs.journey.u0', '{"step":16,"max":16,"done":true,"updatedAt":1}']]);

test('Unit 1 (D-107): each lesson plays its own steps on the same player; labels stay inside the stage at 360 px; at most 110 draw calls a frame', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await init(page, { extra: all });
  // a step of each kind: the water analogy, the wave board, the three-phase board, the test cables, the windings
  for (const [id, steps] of [['u1-1', [2, 5, 8]], ['u1-2', [2, 9]], ['u1-3', [6, 8]], ['u1-4', [4, 8]]] as const) {
    for (const st of steps) {
      await page.goto(`/#/journey/${id}?s=${st}`);
      await scene(page);
      await page.waitForTimeout(700);
      await expect(page.locator('[data-test=jr-count]')).toHaveText(`الخطوة ${st} من 13`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const box = (await page.locator('[data-test=jr-stage]').boundingBox())!;
      const tags = await page.locator('.jr-tag:visible').all();
      expect(tags.length, `${id} step ${st}: labels shown`).toBeGreaterThan(0);
      for (const el of tags) {
        if (await el.evaluate((e) => getComputedStyle(e).visibility === 'hidden')) continue;
        const b = (await el.boundingBox())!;
        expect(b.x, `${id} step ${st}: label inside the stage`).toBeGreaterThanOrEqual(box.x - 0.5);
        expect(b.x + b.width).toBeLessThanOrEqual(box.x + box.width + 0.5);
        expect(b.y).toBeGreaterThanOrEqual(box.y - 0.5);
        expect(b.y + b.height).toBeLessThanOrEqual(box.y + box.height + 0.5);
      }
      expect(await page.evaluate(() => (window as W).__journey!.peakCalls), `${id} step ${st}`).toBeLessThanOrEqual(110);
    }
  }
  // an analogy is labelled as one (dashed label) where the water tower shows
  await page.goto('/#/journey/u1-1?s=2');
  await scene(page);
  await expect(page.locator('.jr-tag.analogy:visible')).toHaveCount(1);
  expect(errs).toEqual([]);
  await ctx.close();
});

test('Unit 1 checks: a wrong value says why, the right one is marked; finishing a lesson offers the next lesson', async ({ page }) => {
  await init(page, { extra: all });
  await page.goto('/#/journey/u1-2?s=12');
  await scene(page);
  await page.locator('[data-test=choice-f50]').click();
  await expect(page.locator('[data-test=jr-said]')).toContainText('الربط الخليجي');
  await page.locator('[data-test=choice-f60]').click();
  await expect(page.locator('[data-test=jr-said]')).toHaveClass(/ok/);
  await page.locator('[data-test=jr-next]').click();
  await page.locator('[data-test=choice-rms]').click();
  await expect(page.locator('[data-test=jr-said]')).toHaveClass(/ok/);
  await page.locator('[data-test=jr-next]').click();
  await expect(page.locator('[data-test=jr-end]')).toContainText('قيمته الفعّالة');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('gs.journey.u1-2')!).done)).toBe(true);
  // the new keys are additive: u0's stays as it was
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('gs.journey.u0')!).done)).toBe(true);
  await expect(page.locator('[data-test=jr-next-station]')).toHaveAttribute('href', '#/journey/u1-1');
  await page.locator('[data-test=jr-to-path]').click();
  await expect(page.locator('li.pt-st.done [data-test=station-journey\\:u1-2]')).toHaveCount(1);
  for (const k of U1) await expect(page.locator(`[data-test=station-journey\\:${k}]`)).toHaveAttribute('href', `#/journey/${k}`);
});

test('quality tiers: the medium tier draws sun shadows and stays within 110 draw calls; the low tier has none', async ({ page }) => {
  test.setTimeout(120_000);
  await page.addInitScript(() => { localStorage.setItem('gs.lang', 'ar'); localStorage.setItem('gs.q3d', 'medium'); localStorage.setItem('gs.journey.u0', '{"step":0,"max":0,"done":false,"updatedAt":1}'); });
  for (const st of [1, 10, 14]) {
    await page.goto(`/#/journey/u0?s=${st}`);
    await scene(page);
    await page.waitForTimeout(800);
    expect(await page.evaluate(() => (window as W).__journey!.shadowsOn)).toBe(true);
    expect(await page.evaluate(() => (window as W).__journey!.peakCalls), `step ${st}`).toBeLessThanOrEqual(110);
  }
  await page.evaluate(() => localStorage.setItem('gs.q3d', 'low'));
  await page.goto('/#/journey/u0?s=10');
  await scene(page);
  expect(await page.evaluate(() => (window as W).__journey!.shadowsOn)).toBe(false);
});

for (const [unit, ids] of [['Unit 1', U1], ['Unit 2 (D-108)', U2]] as const) test(`review r2 I-1: under reduced motion (cuts), every label of every ${unit} step is wholly inside the stage at 360 px, both languages`, async ({ browser }) => {
  test.setTimeout(900_000);
  for (const lang of ['ar', 'en'] as const) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await init(page, { lang, extra: { ...all, 'gs.motion': 'reduce' } });
    for (const id of ids) for (let st = 1; st <= STEPS[id]!; st++) {
      await page.goto(`/#/journey/${id}?s=${st}`);
      await scene(page);
      await page.waitForFunction(() => (window as W).__journey!.stage.idle, null, { timeout: 20_000 });
      const bad = await page.evaluate(() => {
        const s = document.querySelector('[data-test=jr-stage]')!.getBoundingClientRect();
        return [...document.querySelectorAll<HTMLElement>('.jr-tag, .jr-choice')].filter((e) => getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden').map((e) => ({ t: e.textContent, r: e.getBoundingClientRect() }))
          .filter(({ r }) => r.left < s.left - 0.5 || r.right > s.right + 0.5 || r.top < s.top - 0.5 || r.bottom > s.bottom + 0.5).map((x) => x.t);
      });
      expect(bad, `${lang} ${id} step ${st}`).toEqual([]);
      // review r3 I-1: a label the caption names (`keep`) is never the one hidden to make room
      const lost = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.jr-tag[data-keep]')].filter((e) => getComputedStyle(e).visibility === 'hidden').map((e) => e.textContent));
      expect(lost, `${lang} ${id} step ${st}: kept labels hidden`).toEqual([]);
    }
    await ctx.close();
  }
});

for (const [unit, ids] of [['Unit 0 and Unit 1', ['u0', ...U1]], ['Unit 2 (D-108)', U2]] as const) test(`review r2 I-2: the caption is never under the controls: every ${unit} step, both languages, 360 and 412 px`, async ({ browser }) => {
  test.setTimeout(900_000);
  for (const [w, h] of [[360, 740], [412, 915]] as const) for (const lang of ['ar', 'en'] as const) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await init(page, { lang, extra: all });
    for (const id of ids) {
      const n = STEPS[id]!;
      await page.goto(`/#/journey/${id}?s=1`);
      await scene(page);
      for (let st = 1; st <= n; st++) {
        if (st > 1) await page.locator('[data-test=jr-next]').click();
        await expect(page.locator('[data-test=jr-count]')).toHaveText(lang === 'ar' ? `الخطوة ${st} من ${n}` : `Step ${st} of ${n}`);
        const gap = await page.evaluate(() => {
          const ctl = document.querySelector('.jr-ctl')!.getBoundingClientRect().top;
          const last = document.querySelector('[data-test=jr-said]') ?? document.querySelector('[data-test=jr-caption]');
          return ctl - last!.getBoundingClientRect().bottom;
        });
        expect(gap, `${w} ${lang} ${id} step ${st}: caption above the controls`).toBeGreaterThanOrEqual(-0.5);
      }
    }
    await ctx.close();
  }
});

test('a lesson label reused with other text is rewritten (u1-4: 725 A, then 75.8 A)', async ({ page }) => {
  await init(page, { extra: all });
  await page.goto('/#/journey/u1-4?s=4');
  await scene(page);
  await expect(page.locator('.jr-tag[data-id="t:i"]')).toContainText('725');
  await page.locator('[data-test=jr-next]').click();
  await expect(page.locator('.jr-tag[data-id="t:i"]')).toContainText('75.8');
});

// ---------------------------------------------------------------- Unit 2: the parts up close (D-108)
test('Unit 2 (D-108): each lesson plays its close-ups on the same player; labels inside the stage at 360 px; at most 110 draw calls a frame', async ({ browser }) => {
  test.setTimeout(300_000);
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await init(page, { extra: all });
  // a step of each kind: the kiosk, the open set, the LV board; the RMU cut and pulled apart; the transformer cut and
  // pulled apart, the Dyn11 board; the cable stripped back
  for (const [id, steps] of [['u2-1', [2, 4, 7]], ['u2-2', [2, 7, 11]], ['u2-3', [2, 3, 7]], ['u2-4', [2, 7]]] as const) {
    for (const st of steps) {
      await page.goto(`/#/journey/${id}?s=${st}`);
      await scene(page);
      await page.waitForTimeout(700);
      await expect(page.locator('[data-test=jr-count]')).toHaveText(`الخطوة ${st} من ${STEPS[id]}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const box = (await page.locator('[data-test=jr-stage]').boundingBox())!;
      const tags = await page.locator('.jr-tag:visible').all();
      expect(tags.length, `${id} step ${st}: labels shown`).toBeGreaterThan(0);
      for (const el of tags) {
        if (await el.evaluate((e) => getComputedStyle(e).visibility === 'hidden')) continue;
        const b = (await el.boundingBox())!;
        expect(b.x, `${id} step ${st}: label inside the stage`).toBeGreaterThanOrEqual(box.x - 0.5);
        expect(b.x + b.width).toBeLessThanOrEqual(box.x + box.width + 0.5);
        expect(b.y).toBeGreaterThanOrEqual(box.y - 0.5);
        expect(b.y + b.height).toBeLessThanOrEqual(box.y + box.height + 0.5);
      }
      expect(await page.evaluate(() => (window as W).__journey!.peakCalls), `${id} step ${st}`).toBeLessThanOrEqual(110);
    }
  }
  expect(errs).toEqual([]);
  await ctx.close();
});

test('Unit 2 (D-108) on the medium tier: sun shadows on the close-ups and at most 110 draw calls a frame, shadow pass included', async ({ page }) => {
  test.setTimeout(240_000);
  await page.addInitScript((a) => { localStorage.setItem('gs.lang', 'ar'); localStorage.setItem('gs.q3d', 'medium'); for (const [k, v] of Object.entries(a)) localStorage.setItem(k, v); }, all);
  for (const [id, st] of [['u2-1', 4], ['u2-1', 1], ['u2-2', 2], ['u2-2', 11], ['u2-3', 3], ['u2-3', 11], ['u2-4', 2]] as const) {
    await page.goto(`/#/journey/${id}?s=${st}`);
    await scene(page);
    await page.waitForTimeout(900);
    expect(await page.evaluate(() => (window as W).__journey!.shadowsOn)).toBe(true);
    expect(await page.evaluate(() => (window as W).__journey!.peakCalls), `${id} step ${st}`).toBeLessThanOrEqual(110);
  }
});

test('Unit 2 checks: a wrong part or value says why, the right one is marked; finishing a lesson offers the next; the keys are additive', async ({ page }) => {
  const u1 = Object.fromEntries(U1.map((k) => [`gs.journey.${k}`, '{"step":12,"max":12,"done":true,"updatedAt":1}']));
  await init(page, { extra: { ...all, ...u1 } });
  await page.goto('/#/journey/u2-2?s=13');
  await scene(page);
  await page.locator('[data-test=choice-r1]').click();
  await expect(page.locator('[data-test=jr-said]')).toContainText('تيار الحمل فقط');
  await page.locator('[data-test=choice-t]').click();
  await expect(page.locator('[data-test=jr-said]')).toHaveClass(/ok/);
  await page.locator('[data-test=jr-next]').click();
  await page.locator('[data-test=choice-direct]').click();
  await expect(page.locator('[data-test=jr-said]')).toContainText('مباشرة');
  await page.locator('[data-test=choice-open]').click();
  await expect(page.locator('[data-test=jr-said]')).toHaveClass(/ok/);
  await page.locator('[data-test=jr-next]').click();
  await expect(page.locator('[data-test=jr-end]')).toContainText('المحوّل من الداخل');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('gs.journey.u2-2')!).done)).toBe(true);
  for (const k of U1) expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(`gs.journey.${k}`)!).done, k)).toBe(true);
  // the path offers its first gap (this learner has not done the basics labs), never the lesson just finished
  await expect(page.locator('[data-test=jr-next-station]')).toHaveAttribute('href', '#/lab/power');
  await page.locator('[data-test=jr-to-path]').click();
  await expect(page.locator('li.pt-st.done [data-test=station-journey\\:u2-2]')).toHaveCount(1);
  for (const k of U2) await expect(page.locator(`[data-test=station-journey\\:${k}]`)).toHaveAttribute('href', `#/journey/${k}`);
  // the exhibits stay on the path as practice, after the lessons
  await expect(page.locator('[data-test=station-gallery\\:rmu]')).toHaveCount(1);
});

test('Unit 2 without WebGL: the transformer check runs as buttons, and the cable check says why a wrong value is wrong', async ({ page }) => {
  await init(page, { extra: all });
  await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, t: string, ...a: unknown[]) { return t === 'webgl2' ? null : (g as (...x: unknown[]) => unknown).call(this, t, ...a); } as never; });
  await page.goto('/#/journey/u2-3?s=13');
  await expect(page.locator('[data-test=jr-nogl]')).toBeVisible();
  await page.locator('[data-test=answer-p5]').click();
  await expect(page.locator('[data-test=jr-said]')).toContainText('لفّات أكثر');
  await page.locator('[data-test=answer-m25]').click();
  await expect(page.locator('[data-test=answer-m25]')).toHaveClass(/ok/);
  await page.goto('/#/journey/u2-4?s=13');
  await page.locator('[data-test=answer-v57]').click();
  await expect(page.locator('[data-test=jr-said]')).toContainText('√3');
});

// ---------------------------------------------------------------- the 3D self-check and fallback (D-108)
test('a GPU that fails a shader: the scene steps down by itself, still draws the world, and Settings shows a copyable report', async ({ page }) => {
  test.setTimeout(180_000);
  // pretend every program fails at level 0 only (developer switch): the scene must rebuild at level 1 and pass
  await init(page, { extra: { ...all, 'gs.dev.q3dFail': '0' } });
  await page.goto('/#/journey/u0?s=6');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('gs.q3dFallback')), { timeout: 90_000 }).toBe('1');
  await page.waitForFunction(() => { const j = (window as W).__journey as unknown as { level: number; health: { pixels: string } | null; frames: number } | undefined; return !!j && j.level === 1 && !!j.health && j.frames > 0; }, null, { timeout: 90_000 });
  expect(await page.evaluate(() => (window as W).__journey!.shadowsOn)).toBe(false);
  const d = await page.evaluate(() => JSON.parse(localStorage.getItem('gs.diag3d')!));
  expect(d.fallback).toBe(1);
  expect(d.pixels).toBe('ok');
  expect(d.errors).toEqual([]);
  await page.goto('/#/settings');
  await expect(page.locator('[data-test=diag3d]')).toContainText('1');
  await expect(page.locator('#st-diag')).toHaveValue(/fallback level used: 1/);
  await page.locator('[data-test=diag-reset]').click();
  expect(await page.evaluate(() => localStorage.getItem('gs.q3dFallback'))).toBeNull();
});

test('a GPU that fails at every level: the lesson runs as text with its checks as buttons, never an empty scene', async ({ page }) => {
  test.setTimeout(240_000);
  await init(page, { extra: { ...all, 'gs.dev.q3dFail': '2' } });
  await page.goto('/#/journey/u0?s=17');
  await expect(page.locator('[data-test=jr-nogl]')).toBeVisible({ timeout: 200_000 });
  expect(await page.evaluate(() => localStorage.getItem('gs.q3dFallback'))).toBe('3');
  await page.locator('[data-test=answer-v400]').click();
  await expect(page.locator('[data-test=answer-v400]')).toHaveClass(/ok/);
});

test('high tier on a desktop, playing through flights (the owner\'s 1.8.0 report): the world stays drawn, no fallback, within 110 draw calls', async ({ browser }) => {
  test.setTimeout(240_000);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'dark' });
  const page = await ctx.newPage();
  await page.addInitScript(() => { localStorage.setItem('gs.lang', 'ar'); localStorage.setItem('gs.theme', 'dark'); localStorage.setItem('gs.q3d', 'high'); localStorage.setItem('gs.journey.u0', '{"step":0,"max":0,"done":false,"updatedAt":1}'); });
  await page.goto('/#/journey/u0');
  await scene(page);
  for (let i = 0; i < 3; i++) { await page.locator('[data-test=jr-next]').click(); await page.waitForTimeout(4500); }
  const r = await page.evaluate(() => { const j = (window as W).__journey as unknown as { level: number; health: { pixels: string; errors: string[] } | null; peakCalls: number }; return { level: j.level, health: j.health, peak: j.peakCalls }; });
  expect(r.level).toBe(0);
  expect(r.health?.pixels).toBe('ok');
  expect(r.health?.errors).toEqual([]);
  expect(r.peak).toBeLessThanOrEqual(110);
  expect(await page.evaluate(() => localStorage.getItem('gs.q3dFallback'))).toBeNull();
  await ctx.close();
});
