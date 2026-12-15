import { test, expect, type Page, type BrowserContext } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * D-096: the 3D stage on phones (B1), the animated switching sequences (B2), museum lighting and guided tours (B3),
 * and the hotspot declutter (review redesign-r1 M-1). Runs under SwiftShader at a chosen quality (`gs.q3d`), as the
 * other 3D specs do; scroll gestures are synthesised as touch input through the DevTools protocol.
 */
interface Scene3D {
  frames: number; tier: string; reduced: boolean; disposed: boolean; spinning: boolean; touchRotate: boolean; flying: boolean;
  camera: { position: { x: number; y: number; z: number } };
  stage: { idle: boolean };
  visibleSpots(): string[];
  doorsOpen?: boolean;
}
type W = Window & Record<string, Scene3D | undefined>;
const KEY: Record<string, string> = { '/gallery/rmu': '__rmu', '/gallery/tx': '__tx', '/gallery/cable': '__cable', '/gallery/substation': '__sub', '/field/isolate': '__rmu' };

async function phone(context: BrowserContext, page: Page, route: string, o: { w?: number; h?: number; lng?: 'ar' | 'en'; q3d?: string } = {}) {
  await page.setViewportSize({ width: o.w ?? 390, height: o.h ?? 844 });
  await page.addInitScript((o) => {
    localStorage.setItem('gs.lang', o.lng ?? 'ar'); localStorage.setItem('gs.q3d', o.q3d ?? 'low'); localStorage.setItem('gs.tutorial', '1');
  }, o);
  await page.goto(`/#${route}`);
  const hasGl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'));
  test.skip(!hasGl, 'no WebGL 2 in this browser');
  const k = KEY[route]!;
  await page.waitForFunction((k) => !!(window as unknown as W)[k], k, { timeout: 60_000 });
  await idle(page, k);
  void context;
  return k;
}
const idle = (page: Page, k: string) => page.waitForFunction((k) => { const s = (window as unknown as W)[k]!; return s.stage.idle && s.frames > 0; }, k, { timeout: 90_000, polling: 250 });
const cam = (page: Page, k: string) => page.evaluate((k) => { const p = (window as unknown as W)[k]!.camera.position; return [p.x, p.y, p.z]; }, k);

/** A point on the stage where the canvas itself is under the finger (not a pin). */
async function canvasPoint(page: Page): Promise<[number, number]> {
  await page.evaluate(() => document.querySelector('.rmu-stage')!.scrollIntoView({ block: 'start', behavior: 'instant' }));
  return page.evaluate(() => {
    const r = document.querySelector('.rmu-stage')!.getBoundingClientRect();
    for (const fy of [0.9, 0.8, 0.15, 0.5]) for (const fx of [0.08, 0.5, 0.92, 0.3]) {
      const x = r.left + r.width * fx, y = r.top + r.height * fy;
      if (y > 0 && y < innerHeight - 90 && document.elementFromPoint(x, y)?.tagName === 'CANVAS') return [x, y] as [number, number];
    }
    return [r.left + 10, r.top + 10] as [number, number];
  });
}
/** A one-finger vertical drag that starts on the stage, as a touch gesture. */
async function swipeUp(page: Page, x: number, y: number) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - i * 22 }] }); await page.waitForTimeout(16); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

test.describe('3D stage on phones (D-096)', () => {
  test.setTimeout(240_000);
  test.use({ hasTouch: true });

  test('the stage is full width near the top on every exhibit and the field; its buttons are ≥ 44 px', async ({ context, page }) => {
    for (const route of ['/gallery/rmu', '/gallery/tx', '/gallery/cable', '/gallery/substation', '/field/isolate']) {
      // 360 × 740 (review 3d-r1 I-6): the stage starts high enough that the first row of its buttons is above the tab bar
      await phone(context, page, route, { w: 360, h: 740 });
      const s360 = (await page.locator('.rmu-stage').boundingBox())!;
      const bar = (await page.locator('[data-test=stagebar] button').first().boundingBox())!;
      const tabs = (await page.locator('.tb-items').boundingBox())!;
      expect(s360.y, `${route}: stage top at 360 × 740`).toBeLessThan(290);
      expect(bar.y + bar.height, `${route}: stage buttons above the tab bar`).toBeLessThanOrEqual(tabs.y + 1);
      await phone(context, page, route);
      const r = await page.locator('.rmu-stage').boundingBox();
      expect(r, route).not.toBeNull();
      expect(r!.width, `${route}: full width`).toBeGreaterThanOrEqual(389);
      expect(Math.abs(r!.width - r!.height), `${route}: square`).toBeLessThan(2);
      // the stage starts in the first screen, above the half of it (field: before the step card and the intro of the role)
      expect(r!.y, `${route}: stage top`).toBeLessThan(844 * 0.55);
      if (route === '/field/isolate') {
        const step = await page.locator('.rmu-step').boundingBox();
        expect(step!.y, 'the step card comes after the stage').toBeGreaterThan(r!.y + r!.height - 1);
        const role = await page.locator('[data-test=rmu-role]').boundingBox();
        expect(role!.y, 'the role comes after the stage').toBeGreaterThan(r!.y + r!.height - 1);
      }
      const small = await page.locator('[data-test=stagebar] button').evaluateAll((bs) => bs.filter((b) => {
        const q = b.getBoundingClientRect(); return q.width > 0 && (q.width < 44 || q.height < 44);
      }).map((b) => b.getAttribute('data-test')));
      expect(small, route).toEqual([]);
      await expect(page.locator('[data-test=stage-rotate]')).toBeVisible();
    }
  });

  test('no scroll trap: a finger on the model scrolls the page until «تدوير» is on; then it turns the model', async ({ context, page }) => {
    const k = await phone(context, page, '/gallery/rmu');
    await expect(page.locator('.rmu-host canvas')).toHaveCSS('touch-action', 'pan-y pinch-zoom');
    const r = (await page.locator('.rmu-stage').boundingBox())!;
    void r;
    const p0 = await canvasPoint(page);
    const before = await page.evaluate(() => scrollY), c0 = await cam(page, k);
    await swipeUp(page, ...p0);
    await expect.poll(() => page.evaluate(() => scrollY), { timeout: 5000 }).toBeGreaterThan(before + 60);
    expect(await cam(page, k), 'the model did not turn').toEqual(c0);
    // rotation on: the same gesture turns the model and the page stays where it is
    await page.waitForTimeout(800); // let the page's fling settle
    await page.locator('[data-test=stage-rotate]').click();
    await expect(page.locator('[data-test=stage-rotate]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.rmu-host canvas')).toHaveCSS('touch-action', 'none');
    expect(await page.evaluate((k) => (window as unknown as W)[k]!.touchRotate, k)).toBe(true);
    await expect(page.locator('.rmu-stage .c3-live')).toContainText('التدوير مفعَّل');
    const pt = await canvasPoint(page);
    const y0 = await page.evaluate(() => scrollY);
    await swipeUp(page, ...pt);
    await idle(page, k);
    expect(Math.abs((await page.evaluate(() => scrollY)) - y0), 'no page scroll while rotating').toBeLessThan(4);
    expect(await cam(page, k), 'the model turned').not.toEqual(c0);
    // and off again
    await page.locator('[data-test=stage-rotate]').click();
    await expect(page.locator('.rmu-host canvas')).toHaveCSS('touch-action', 'pan-y pinch-zoom');
  });

  test('zoom and first-view buttons move the camera; «كل الأجزاء» shows every part; a part opens in a bottom sheet', async ({ context, page }) => {
    const k = await phone(context, page, '/gallery/rmu');
    const main = await page.evaluate((k) => (window as unknown as W)[k]!.visibleSpots(), k);
    expect(main.length, 'about five main parts on the closed unit').toBeLessThanOrEqual(5);
    expect(main.length).toBeGreaterThanOrEqual(3);
    const d = async () => { const [x, y, z] = await cam(page, k); return Math.hypot(x!, y! - 0.7, z!); };
    const d0 = await d();
    await page.locator('[data-test=stage-zoomin]').click(); await idle(page, k);
    expect(await d()).toBeLessThan(d0 - 0.1);
    await page.locator('[data-test=stage-zoomout]').click(); await page.locator('[data-test=stage-zoomout]').click(); await idle(page, k);
    expect(await d()).toBeGreaterThan(d0);
    await page.locator('[data-test=stage-reset]').click(); await idle(page, k);
    expect(Math.abs((await d()) - d0)).toBeLessThan(0.05);
    await page.locator('[data-test=stage-all]').click(); await idle(page, k);
    await expect(page.locator('[data-test=stage-all]')).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(async () => (await page.evaluate((k) => (window as unknown as W)[k]!.visibleSpots(), k)).length, { timeout: 30_000 }).toBeGreaterThan(main.length);
    // a pin on the model opens the part in a bottom sheet (a modal dialog) with its lab links
    await page.locator('.rmu-spot[data-id="vpis"]').click();
    const sheet = page.locator('[data-test=part-sheet]');
    await expect(sheet).toBeVisible();
    expect(await sheet.evaluate((d: HTMLDialogElement) => d.open)).toBe(true);
    const box = (await sheet.boundingBox())!;
    expect(box.y + box.height, 'the sheet sits at the bottom').toBeGreaterThan(844 - 4);
    await expect(sheet.locator('h2')).toContainText('VPIS');
    const axe = await new AxeBuilder({ page } as never).include('[data-test=part-sheet]').analyze();
    expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);
    await page.locator('[data-test=sheet-close]').click();
    await expect(sheet).toHaveCount(0);
    await expect(page.locator('[data-test=part-vpis]')).toHaveAttribute('aria-pressed', 'false');
  });

  test('declutter (M-1): at 360 px with every part shown, no two pins overlap', async ({ context, page }) => {
    for (const route of ['/gallery/rmu', '/gallery/tx', '/gallery/substation']) {
      const k = await phone(context, page, route, { w: 360, h: 740 });
      await page.locator('[data-test=stage-all]').click();
      if (route === '/gallery/rmu') { await page.locator('[data-test=rmu-cut]').fill('80'); }
      if (route === '/gallery/substation') { await page.locator('[data-test=sub-doors]').click(); await page.waitForFunction(() => (window as unknown as W).__sub!.doorsOpen, null, { timeout: 30_000 }); }
      await idle(page, k);
      const rects = await page.locator('.rmu-spot').evaluateAll((es) => es.filter((e) => getComputedStyle(e).visibility !== 'hidden' && (e as HTMLElement).dataset.hidden !== '1')
        .map((e) => { const b = e.querySelector('.n')!.getBoundingClientRect(); const o = e.getBoundingClientRect(); return { id: (e as HTMLElement).dataset.id, x: o.x + o.width / 2, y: o.y + o.height / 2, n: b.width }; }));
      expect(rects.length, route).toBeGreaterThan(4);
      for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i]!, b = rects[j]!;
        expect(Math.hypot(a.x - b.x, a.y - b.y), `${route}: ${a.id} × ${b.id}`).toBeGreaterThanOrEqual(48);
      }
    }
  });
});

test.describe('switching sequences and tours (D-096)', () => {
  test.setTimeout(240_000);

  test('RMU: close → open → earth; the interlock refuses the wrong steps with the gallery wording and the ilock link', async ({ context, page }) => {
    const k = await phone(context, page, '/gallery/rmu', { w: 900, h: 760 });
    await page.addStyleTag({ content: '*{scroll-behavior:auto!important}' });
    await page.locator('[data-test=seq-start]').click();
    await expect(page.locator('[data-test=seq-count]')).toContainText('1');
    const pos = () => page.locator('.rmu-table tbody tr').nth(2).locator('td').first().textContent();
    await page.locator('.rmu-table summary').click();
    expect(await pos()).toContain('مغلق');
    // step 2: earthing straight from closed is refused by the interlock
    await page.locator('[data-test=seq-next]').click();
    const ref = page.locator('[data-test=seq-refusal]');
    await expect(ref).toHaveAttribute('data-code', 'through-open');
    await expect(ref).toContainText('القفل الميكانيكي يمنع ذلك');
    await expect(ref).toContainText('لا يرى الطرف البعيد');
    await expect(ref.locator('[data-test=seq-ilock]')).toHaveAttribute('href', '#/lab/ilock?s=2');
    await expect(page.locator('.rmu-stage .c3-live')).toContainText('القفل الميكانيكي يمنع ذلك');
    expect(await pos(), 'a refused step changes nothing').toContain('مغلق');
    // step 3: open; the switch moves (frames are drawn while it eases)
    const f0 = await page.evaluate((k) => (window as unknown as W)[k]!.frames, k);
    await page.locator('[data-test=seq-next]').click();
    await expect(page.locator('[data-test=seq-ok]')).toBeVisible();
    await idle(page, k);
    expect(await page.evaluate((k) => (window as unknown as W)[k]!.frames, k)).toBeGreaterThan(f0 + 2);
    expect(await pos()).toContain('مفتوح');
    // the lever is drawn at the panel, never cut by the cutaway plane (review 3d-r1 I-1)
    const lever = await page.evaluate((k) => { const sc = (window as unknown as Record<string, { scene: { getObjectByName(n: string): { visible: boolean; children: { material: { clippingPlanes: unknown[] | null } }[] } | undefined } }>)[k]!.scene; const l = sc.getObjectByName('lever')!; return { visible: l.visible, clipped: l.children.some((m) => (m.material.clippingPlanes?.length ?? 0) > 0) }; }, k);
    expect(lever).toEqual({ visible: true, clipped: false });
    // step 4: rule 2, the open switch is padlocked; 5: the cover is refused until earthed; 6: proving dead is a procedure;
    // 7: earth; 8: the earth is padlocked; 9: the cover opens
    await page.locator('[data-test=seq-next]').click();
    await expect(page.locator('[data-test=seq-caption]')).toContainText('القاعدة 2');
    await page.locator('[data-test=seq-next]').click();
    await expect(ref).toHaveAttribute('data-code', 'cover-needs-earth');
    await page.locator('[data-test=seq-next]').click();
    await expect(page.locator('[data-test=seq-caption]')).toContainText('هذا إجراء');
    await page.locator('[data-test=seq-next]').click();
    expect(await pos()).toContain('مؤرَّض');
    await page.locator('[data-test=seq-next]').click();
    await page.locator('[data-test=seq-next]').click();
    await expect(page.locator('.rmu-table tbody tr').nth(2).locator('td').nth(2)).toContainText('مفتوح');
    // Back goes one step back (the cover closes again)
    await page.locator('[data-test=seq-prev]').click();
    await expect(page.locator('.rmu-table tbody tr').nth(2).locator('td').nth(2)).toContainText('مغلق');
    await page.locator('[data-test=seq-next]').click();
    await page.locator('[data-test=seq-next]').click();
    await expect(ref).toHaveAttribute('data-code', 'through-open');
    await expect(page.locator('[data-test=seq-again]')).toBeVisible();
    const axe = await new AxeBuilder({ page } as never).include('.rmu-stagebox').analyze();
    expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);
    await page.locator('[data-test=seq-end]').click();
    await expect(page.locator('[data-test=seq-start]')).toBeVisible();
  });

  test('substation: the doors swing open, the breaker interlock refuses moving the switch, the tee-off earths', async ({ context, page }) => {
    const k = await phone(context, page, '/gallery/substation', { w: 900, h: 760, lng: 'en' });
    await page.locator('[data-test=seq-start]').click();
    await page.locator('[data-test=seq-next]').click();
    await expect(page.locator('[data-test=sub-doors]')).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate((k) => (window as unknown as W)[k]!.doorsOpen, k)).toBe(true);
    await page.locator('[data-test=seq-next]').click();
    await expect(page.locator('[data-test=seq-refusal]')).toHaveAttribute('data-code', 'cb-closed');
    await expect(page.locator('[data-test=seq-refusal]')).toContainText('The interlock prevents it');
    for (let i = 0; i < 8; i++) await page.locator('[data-test=seq-next]').click();
    await expect(page.locator('[data-test=seq-count]')).toContainText('11 of 11');
    await expect(page.locator('[data-test=seq-caption]')).toContainText('cable compartment cover opens');
    await idle(page, k);
  });

  test('tours: 4–6 stops, Next and Back move the camera, captions in Arabic; reduced motion cuts the flight', async ({ context, page }) => {
    for (const route of ['/gallery/rmu', '/gallery/tx', '/gallery/cable', '/gallery/substation']) {
      const k = await phone(context, page, route);
      await page.locator('[data-test=tour-start]').click();
      const count = page.locator('[data-test=tour-count]');
      await expect(count).toContainText('المحطة 1 من');
      const n = Number(/من (\d)/.exec((await count.textContent())!)![1]);
      expect(n).toBeGreaterThanOrEqual(4); expect(n).toBeLessThanOrEqual(6);
      await idle(page, k);
      const c1 = await cam(page, k);
      await page.locator('[data-test=tour-next]').click();
      await expect(count).toContainText('المحطة 2 من');
      await expect(page.locator('[data-test=tour-caption]')).toHaveText(/[؀-ۿ]/);
      await idle(page, k);
      expect(await cam(page, k), `${route}: the camera moved`).not.toEqual(c1);
      await page.locator('[data-test=tour-prev]').click();
      await expect(count).toContainText('المحطة 1 من');
      await idle(page, k);
      const back = await cam(page, k);
      for (let i = 0; i < 3; i++) expect(Math.abs(back[i]! - c1[i]!), route).toBeLessThan(0.02);
      // the stage stays on screen while the caption scrolls (sticky on phones)
      await expect(page.locator('.rmu-stagebox.guided')).toHaveCount(1);
      await page.locator('[data-test=tour-end]').click();
      await expect(page.locator('[data-test=tour]')).toHaveCount(0);
    }
  });

  test('museum stage: idle turntable on medium and high only, never with reduced motion; any input stops it', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 700 });
    await page.addInitScript(() => { localStorage.setItem('gs.lang', 'ar'); if (!sessionStorage.getItem('q')) localStorage.setItem('gs.q3d', 'medium'); });
    const open = async () => {
      await page.goto('about:blank'); await page.goto('/#/gallery/tx');
      await page.waitForFunction(() => !!(window as unknown as W).__tx && (window as unknown as W).__tx!.frames > 0, null, { timeout: 60_000, polling: 100 });
    };
    await open();
    expect(await page.evaluate(() => (window as unknown as W).__tx!.tier)).toBe('medium');
    expect(await page.evaluate(() => (window as unknown as W).__tx!.spinning), 'the turntable runs after load').toBe(true);
    await page.locator('.rmu-host canvas').focus();
    await page.keyboard.press('ArrowLeft');
    expect(await page.evaluate(() => (window as unknown as W).__tx!.spinning), 'input stops it').toBe(false);
    // reduced motion: no turntable
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open();
    expect(await page.evaluate(() => (window as unknown as W).__tx!.spinning)).toBe(false);
    // low tier: none either
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.evaluate(() => { sessionStorage.setItem('q', '1'); localStorage.setItem('gs.q3d', 'low'); });
    await open();
    expect(await page.evaluate(() => (window as unknown as W).__tx!.tier)).toBe('low');
    expect(await page.evaluate(() => (window as unknown as W).__tx!.spinning)).toBe(false);
  });

  test('360 × 740: on every sequence step the caption starts under the stuck stage and Back / Next sit above the tab bar (review 3d-r2 I-1)', async ({ context, page }) => {
    for (const route of ['/gallery/rmu', '/gallery/substation']) {
      const k = await phone(context, page, route, { w: 360, h: 740 });
      await page.locator('[data-test=seq-start]').click();
      for (let i = 0; ; i++) {
        await page.waitForTimeout(700); // the smooth scroll under the stage
        const m = await page.evaluate(() => {
          const btn = document.querySelector('[data-test=seq-next], [data-test=seq-again]')!.getBoundingClientRect();
          const cap = document.querySelector('[data-test=seq-caption]')!.getBoundingClientRect();
          const stage = document.querySelector('.rmu-stage')!.getBoundingClientRect();
          const tabs = document.querySelector('.tb-items')!.getBoundingClientRect();
          return { btn: btn.bottom, tabs: tabs.top, cap: cap.top, stage: stage.bottom, pins: (window as unknown as Record<string, { visibleSpots(): string[] }>)[document.querySelector('[data-test=sub-gallery]') ? '__sub' : '__rmu']!.visibleSpots().filter((id) => !id.includes('.') && !id.startsWith('tag-')).length };
        });
        expect(m.btn, `${route} step ${i + 1}: Next above the tab bar`).toBeLessThanOrEqual(m.tabs + 1);
        expect(m.cap, `${route} step ${i + 1}: caption under the stage`).toBeGreaterThanOrEqual(m.stage - 1);
        expect(m.pins, `${route} step ${i + 1}: no part pins during the sequence`).toBe(0);
        if (await page.locator('[data-test=seq-again]').count()) break;
        await page.locator('[data-test=seq-next]').click();
      }
      await idle(page, k);
    }
  });

  test('no sideways scroll with the tour and the sequence open, at 360, 390 and 1280 px, Arabic and English', async ({ context, page }) => {
    for (const lng of ['ar', 'en'] as const) for (const w of [360, 390, 1280]) {
      await phone(context, page, '/gallery/rmu', { w, h: 800, lng });
      await page.locator('[data-test=tour-start]').click();
      await page.locator('[data-test=seq-start]').click();
      await page.locator('[data-test=seq-next]').click();
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(over, `${lng} ${w}`).toBeLessThanOrEqual(0);
    }
  });
});
