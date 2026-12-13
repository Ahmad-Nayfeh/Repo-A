import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { runBot } from '../../src/engine/bot';
import { generateScenario } from '../../src/engine/scenario/district';

/* eslint-disable @typescript-eslint/no-explicit-any -- window.__gs is an untyped test seam */

// the 2D diagram is exercised by default (fast, no WebGL); the 3D city has its own smoke test below
test.beforeEach(async ({ page }) => { await page.addInitScript(() => { localStorage.setItem('gs.viewV3', '1'); if (!localStorage.getItem('gs.view')) localStorage.setItem('gs.view', '2d'); }); });

for (const lang of ['en', 'ar'] as const) {
  test(`home renders (${lang}), no console errors, no serious a11y violations`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript((l) => localStorage.setItem('gs.lang', l), lang);
    await page.goto('/#/');
    await expect(page.locator('h1')).toBeVisible();
    await page.waitForTimeout(500); // the screen's entry fade (axe measures contrast through the opacity)
    await expect(page.locator('html')).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    const axe = await new AxeBuilder({ page } as never).analyze();
    const serious = axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('game: relay record shown, no critical a11y issues, checklist appears when re-closing the tripped breaker', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('gs.lang', 'en'));
  await page.goto('/#/training?t=0');
  await page.getByRole('tab', { name: 'Evidence' }).click();
  await expect(page.getByText(/Relay record/)).toBeVisible();
  // a11y on the game screen
  const axe = await new AxeBuilder({ page } as never).analyze();
  expect(axe.violations.filter((v) => v.impact === 'critical').map((v) => v.id)).toEqual([]);
  // select the tripped breaker's grid station and re-close it: the checklist must appear (sections unproven)
  const rec = await page.evaluate(() => (window as any).__gs.session().sim.relayRecords[0].cb as string);
  const gs = rec.endsWith('CBA') ? 'GA' : 'GB';
  await page.locator(`.net .gs[aria-label*="${gs === 'GA' ? 'A' : 'B'}"]`).first().click();
  await page.getByRole('button', { name: /Close · remote/ }).first().click();
  await expect(page.getByRole('dialog')).toContainText('execute'); // select-before-execute first
  await page.getByRole('button', { name: 'Execute' }).click();
  await expect(page.getByText(/Pre-switching checklist/)).toBeVisible();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('cross-engine determinism: browser hash equals Node hash for scripted bot runs', async ({ page }) => {
  await page.goto('/#/');
  for (const [seed, d] of [[11, 'easy'], [22, 'normal'], [33, 'hard']] as const) {
    const node = runBot(generateScenario(seed, d)).sim.hash();
    const browser = await page.evaluate(([s, dd]) => (window as any).__gs.botHash(s, dd), [seed, d] as const);
    expect(browser).toBe(node);
  }
});

test('complete a shift through the UI session and see the shift report with stars and share text', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('gs.lang', 'en'));
  await page.goto('/#/play?v=1&s=777&d=easy');
  await expect(page.locator('.goal b')).toBeVisible();
  await page.evaluate(async () => {
    const g = (window as any).__gs;
    const acts = await g.botActions(777, 'easy'); // the bot loads the engine on first use (D-084)
    const s = g.session();
    for (const a of acts.slice(1)) s.apply(a); // first action (advance to trip) already applied by the session
  });
  await expect(page.getByRole('heading', { name: 'Shift report' })).toBeVisible();
  await expect(page.locator('p.stars .ico.on').first()).toBeVisible(); // stars are icons since design-r1 M7
  await expect(page.locator('.share')).toContainText('Tayyar');
});

test('keyboard: RMUs are reachable by Tab and selectable with Enter; switch list includes feeder breakers (G-02)', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('gs.lang', 'en'));
  await page.goto('/#/training?t=0');
  await expect(page.locator('.goal b')).toBeVisible();
  let reached = false;
  for (let i = 0; i < 40 && !reached; i++) {
    await page.keyboard.press('Tab');
    reached = await page.evaluate(() => (document.activeElement as Element | null)?.classList?.contains('rmu') ?? false);
  }
  expect(reached).toBe(true);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: /^RMU / })).toBeVisible();
  // feeder breakers are their own focusable map elements
  await expect(page.locator('[data-id="sw:R1-CBA"]')).toHaveAttribute('role', 'button');
});

test('log shows translated entries, never raw engine values (G re-verification regression)', async ({ browser }) => {
  for (const lang of ['en', 'ar'] as const) {
    const page = await browser.newPage();
    await page.addInitScript((l) => { localStorage.setItem('gs.lang', l); localStorage.setItem('gs.view', '2d'); localStorage.setItem('gs.viewV3', '1'); }, lang);
    await page.goto('/#/play?v=1&s=777&d=easy');
    await page.waitForFunction(() => !!(window as any).__gs?.session());
    await page.evaluate(async () => { const g = (window as any).__gs; const s = g.session(); for (const a of (await g.botActions(777, 'easy')).slice(1)) s.apply(a); });
    await page.locator('.results .btns button').nth(2).click(); // back to the network (share, watch, network, menu)
    await page.locator('.tabs2 button').nth(3).click();         // Log tab (SCADA, crews, evidence, log)
    const text = await page.locator('.log').innerText();
    expect(text.length).toBeGreaterThan(50);
    for (const raw of [' true', ' false', 'proveDead', 'readFpi', 'attendDamage', ' close\n', ' open\n']) expect(text).not.toContain(raw);
    await page.close();
  }
});

test('Grading: renders the TCC chart; the reference grading loaded via link passes every rule (★★★)', async ({ page }) => {
  const { generateGrading, referenceGrading } = await import('../../src/engine/grading');
  const g = generateGrading(5);
  const par = referenceGrading(g)!.settings;
  const enc = (['T', 'F', 'I'] as const).map((k) => { const r = par[k]; return [r.curve.replace('IEC_', ''), r.pickupA, r.tms, r.hsA ?? '', r.hsDelayS ?? ''].join(','); }).join(';');
  await page.addInitScript(() => localStorage.setItem('gs.lang', 'en'));
  await page.goto(`/#/grading?s=5&r=${encodeURIComponent(enc)}`);
  await expect(page.locator('svg.tcc')).toBeVisible();
  await expect(page.getByText(/All rules pass/)).toBeVisible();
  await expect(page.locator('.starline .stars')).toHaveAttribute('aria-label', '3/3'); // star icons (design-r1 M7)
});

test('lesson 1: following the highlighted step restores every home (AR), no console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem('gs.lang', 'ar'));
  await page.goto('/#/');
  await page.locator('[data-test=path-go]').click(); // the path's first station is lesson 1 for a new player (D-095)
  await expect(page.locator('.guide')).toBeVisible();
  for (let i = 0; i < 10 && !(await page.locator('.guide.win').count()); i++) {
    const spot = page.locator('button.spot').first();
    if (await spot.count()) await spot.click(); else await page.locator('.guide button.primary').click();
    await page.waitForTimeout(400); // let the next step render its spotlight
  }
  await expect(page.locator('.guide.win')).toBeVisible();
  expect(await page.evaluate(() => (window as any).__gs.session().sim.customersOff())).toBe(0);
  expect(errors).toEqual([]);
});

test('lesson 1: an off-step action is explained, not executed', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('gs.lang', 'en'));
  await page.goto('/#/tutorial');
  await page.locator('.guide button.primary').click(); // continue past the intro
  await page.locator('[data-id="R1-4"]').click();
  await page.getByRole('button', { name: /Close · remote/ }).first().click();
  await expect(page.locator('.toast2.info')).toContainText('Not yet');
  expect(await page.evaluate(() => (window as any).__gs.session().actions.length)).toBe(1);
});

test('hints: three tiers then the solution player; taking over continues the game', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('gs.lang', 'en'));
  await page.goto('/#/play?v=1&s=4242&d=normal');
  await page.locator('.hint-btn').click();
  await expect(page.locator('.guide.hint')).toContainText('where to look');
  await page.getByRole('button', { name: 'Explain why' }).click();
  await page.getByRole('button', { name: 'Show the exact step' }).click();
  await expect(page.locator('.guide-exact')).toBeVisible();
  await expect(page.locator('button.spot')).toHaveCount(1);
  await page.getByRole('button', { name: /Watch the solution/ }).click();
  await expect(page.getByRole('dialog', { name: 'Watch the solution' })).toBeVisible();
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Next step' }).click();
  await page.getByRole('button', { name: /Take over from here/ }).click();
  await expect(page.locator('.goal b')).toBeVisible();
  const help = await page.evaluate(() => (window as any).__gs.session().help);
  expect(help.demo).toBe(true);
});

test('lesson 1 → next lesson opens lesson 2 without the lesson 1 guide (regression)', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('gs.lang', 'en'));
  await page.goto('/#/tutorial');
  await expect(page.locator('.guide')).toContainText('Lesson 1');
  await page.evaluate(() => { location.hash = '#/training?t=0'; });
  await expect(page.locator('.hint-btn')).toBeVisible();
  await expect(page.locator('.guide')).toHaveCount(0);
});

test('project documents linked from Model notes and About are published with the game (D-022)', async ({ page, request }) => {
  await page.goto('/#/about');
  await page.locator('a[href^="./docs/"]').first().waitFor(); // the about page is its own chunk, after the strings chunk (D-084)
  const hrefs = await page.locator('a[href^="./docs/"]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  expect(hrefs.length).toBeGreaterThanOrEqual(4);
  for (const h of new Set(hrefs)) expect((await request.get(h)).status(), h).toBe(200);
  await page.goto('/#/notes');
  expect(await page.locator('a[href*="github.com"]').count()).toBe(0);
});

test('3D city: loads lazily, labels every RMU, a label tap opens its device card, lesson 1 completes in 3D', async ({ page }) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => { localStorage.setItem('gs.view', '3d'); localStorage.setItem('gs.viewV3', '1'); localStorage.setItem('gs.q3d', 'low'); localStorage.setItem('gs.lang', 'en'); });
  await page.goto('/#/tutorial');
  const hasGl = await page.evaluate(() => { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); });
  test.skip(!hasGl, 'no WebGL in this browser');
  await expect(page.locator('.city3d canvas')).toHaveCount(1, { timeout: 30_000 });
  await expect(page.locator('.c3-label[data-id="R1-1"]')).toHaveCount(1, { timeout: 30_000 });
  expect(await page.locator('.c3-label.rmu').count()).toBe(5);
  await page.locator('.c3-label[data-id="R1-3"]').dispatchEvent('click');
  await expect(page.getByRole('heading', { name: /RMU R1-3/ })).toBeVisible();
  for (let i = 0; i < 10 && !(await page.locator('.guide.win').count()); i++) {
    await page.waitForFunction(() => !!document.querySelector('button.spot, .guide button.primary'), null, { timeout: 30_000 });
    const spot = page.locator('button.spot').first();
    if (await spot.count()) await spot.dispatchEvent('click'); else await page.locator('.guide button.primary').dispatchEvent('click');
    await page.waitForTimeout(800);
  }
  await expect(page.locator('.guide.win')).toBeVisible();
  await expect(page.locator('.c3-label.off')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('career: control room inbox, a design review with feedback, an inspection, the codex fills in', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('gs.lang', 'en'));
  await page.goto('/#/control');
  await expect(page.locator('.hub .inbox li')).not.toHaveCount(0);
  await page.goto('/#/review?c=c2');
  await page.locator('.sld .unit[data-id="U1"]').click();
  await page.getByRole('button', { name: /Reject/ }).click();
  await expect(page.locator('.guide.win')).toContainText('Correct review');
  await page.goto('/#/review?c=c3');
  await page.getByRole('button', { name: /Approve as drawn/ }).click();
  await expect(page.getByText(/incident will come back/)).toBeVisible();
  await page.goto('/#/control');
  await expect(page.locator('.inbox li.urgent')).toHaveCount(1);
  await page.goto('/#/inspect?s=R1-2');
  await page.getByRole('button', { name: /Circuit 2 \(transformer CB\)/ }).click();
  await expect(page.locator('.points').first()).toBeVisible();
  await page.goto('/#/codex');
  await expect.poll(() => page.locator('.cx-card').count()).toBeGreaterThan(3); // the codex is its own chunk; locked cards are one row per group (design-r1)
});

test('settings: tab bar reaches settings; a progress code exported on one device imports on another (round trip)', async ({ browser }) => {
  const a = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await a.addInitScript(() => {
    localStorage.setItem('gs.lang', 'en');
    if (!localStorage.getItem('gs.career')) localStorage.setItem('gs.career', JSON.stringify({ xp: 30, codex: ['loop', 'rmu-role'], done: ['lesson1', 'lesson2'], incidents: [] }));
    localStorage.setItem('gs.training.0', '3');
  });
  const pa = await a.newPage();
  await pa.goto('/#/');
  await pa.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Settings' }).click();
  await expect(pa.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible();
  await expect(pa.getByRole('link', { name: 'Settings' })).toHaveAttribute('aria-current', 'page');
  const axe = await new AxeBuilder({ page: pa } as never).analyze();
  expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  await pa.getByRole('button', { name: 'Export progress' }).click();
  const code = await pa.locator('#tr-code').inputValue();
  expect(code).toMatch(/^TY1\.[zp]\.[A-Za-z0-9_-]+$/);
  await a.close();

  const b = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await b.addInitScript(() => localStorage.setItem('gs.lang', 'en'));
  const pb = await b.newPage();
  await pb.goto('/#/settings');
  await pb.locator('#tr-paste').fill('not a code');
  await pb.getByRole('button', { name: 'Check code' }).click();
  await expect(pb.getByRole('alert')).toContainText('TY1.');
  await pb.locator('#tr-paste').fill(code);
  await pb.getByRole('button', { name: 'Check code' }).click();
  const dlg = pb.getByRole('dialog', { name: /Replace the progress/ });
  await expect(dlg).toBeVisible();
  await expect(dlg.locator('tr', { hasText: 'Experience points' })).toContainText('30');
  await dlg.getByRole('button', { name: 'Replace and reload' }).click();
  await expect(pb.locator('.hub-top h2')).toContainText('30 XP');
  const stored = await pb.evaluate(() => [localStorage.getItem('gs.training.0'), JSON.parse(localStorage.getItem('gs.career') ?? '{}').codex.length]);
  expect(stored).toEqual(['3', 2]);
  await b.close();
});
