import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Transformer protection lab (D-083): the "but… so…" chain gates each break behind its prediction, the summary table
 * appears at the end, the simulator screens open after their predict items, lamps react, no key before its attempt,
 * axe clean at 360 and 1280 px in both languages, no sideways scroll. */
const init = (page: Page, lng: 'ar' | 'en') => page.addInitScript((l) => { localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', l); localStorage.setItem('gs.mode', 'engineer'); }, lng);
const body = (page: Page) => page.locator('.lab-body:not([hidden])');
const axeClean = async (page: Page) => {
  const r = await new AxeBuilder({ page } as never).include('.lab').analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
};
const screen = (page: Page, n: number) => page.locator(`input[name=screen][value="${n}"]`).check({ force: true });
const step = (page: Page, n: number) => page.locator('.lab-step').nth(n).click();
const wide = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const leaks = async (page: Page) => expect(await body(page).innerText()).not.toMatch(/\$<|<Rx|\{S\.|\{n\}|\{of\}|\{r\}|\{is\}|NaN|undefined|Infinity|\d\.\d{9,}/);
const enter = async (page: Page, id: string, v: string) => { const i = page.locator(`[data-test=${id}]`); await i.fill(v); await i.press('Enter'); };
const fb = (page: Page, id: string) => page.locator('.k-chal', { has: page.locator(`[data-test=${id}]`) }).locator('[role=status]');
const lamp = (page: Page, set: string, k: number) => page.locator(`[data-test=${set}] li`).nth(k);

/** answer the chain: the first option of each check, then reveal; returns the number of steps opened */
async function chain(page: Page) {
  for (let k = 0; k < 20; k++) {
    const nx = page.locator('[data-test=bs-next]');
    if (!(await nx.count())) return k;
    const opt = nx.locator('.k-opt').first();
    if (await opt.count()) await opt.click();
    await page.locator('[data-test=bs-reveal]').click();
  }
  return -1;
}
// keys of the «جرّب» items (screens 2–4); none may show before its attempt
const KEYS = ['409.3', '502.1', '502.0', '0.293', '4870', '0.1 A'];

for (const lng of ['ar', 'en'] as const) {
  test(`tprot lab (${lng}): chain gate, simulators, lamps, axe`, async ({ page }) => {
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await init(page, lng);
    await page.goto('./#/lab/tprot');
    await expect(page.locator('[data-test=chain]')).toBeVisible();
    await axeClean(page);
    // step 1 has a check: its break is not in the DOM before the answer
    await expect(page.locator('[data-test=bs-lbs]')).toHaveCount(0);
    await expect(page.locator('[data-test=bs-reveal]')).toHaveCount(0);
    await page.locator('[data-test=bs-next] .k-opt[data-opt="1"]').click();
    await expect(page.locator('[data-test=bs-next] .k-fb.ok')).toBeVisible();
    await page.locator('[data-test=bs-reveal]').click();
    await expect(page.locator('[data-test=bs-lbs] .bs-but')).toBeVisible();
    await expect(page.locator('[data-test=bs-lbs] .bs-name')).toContainText('LBS');
    expect(await page.evaluate(() => localStorage.getItem('gs.labtprot.chain'))).toBe('1');
    // a wrong prediction still opens the break (no dead end), and is recorded as evidence
    await page.locator('[data-test=bs-next] .k-opt[data-opt="2"]').click();
    await expect(page.locator('[data-test=bs-next] .k-fb.no')).toBeVisible();
    await expect(page.locator('[data-test=bs-note]')).toBeVisible(); // the wrong option's own note
    await page.locator('[data-test=bs-reveal]').click();
    await expect(page.locator('[data-test=bs-fuse]')).toBeVisible();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('gs.skills.tprot.chain') || '{}').n)).toBe(2);
    expect(await chain(page)).toBe(13);
    await expect(page.locator('[data-test=bs-result]')).toBeVisible();
    await expect(page.locator('[data-test=bs-table] tbody tr')).toHaveCount(15);
    await leaks(page);
    await axeClean(page);
    // a sim link from the chain opens its screen
    await page.locator('[data-test=bs-fuse] .bs-sim').click();
    await expect(page.locator('input[name=screen][value="1"]')).toBeChecked();
    // screen 2: locked until C1 and C2; then the fuse lamps
    await expect(page.locator('[data-test=locked]')).toBeVisible();
    await expect(page.locator('[data-test=c2]')).toHaveCount(0);
    await enter(page, 'c1', '14120');
    await expect(fb(page, 'c1')).toContainText(lng === 'ar' ? '400 V' : '400 V');
    await enter(page, 'c2', '418.4');
    await expect(fb(page, 'c2')).toContainText('10');
    await expect(page.locator('[data-test=locked]')).toHaveCount(0);
    await expect(page.locator('[data-test=tcc2] svg')).toBeVisible();
    await expect(lamp(page, 'lamps2', 2)).toHaveAttribute('data-ok', '0'); // feeder only: the whole feeder goes
    await page.locator('input[name=dev][value=fuse]').check({ force: true });
    await page.locator('input[name=fuse][value="50"]').check({ force: true });
    await expect(lamp(page, 'lamps2', 0)).toHaveAttribute('data-ok', '0'); // 50 A melts on inrush
    await page.locator('input[name=fuse][value="63"]').check({ force: true });
    await expect(lamp(page, 'lamps2', 0)).toHaveAttribute('data-ok', '1');
    await expect(lamp(page, 'lamps2', 3)).toHaveAttribute('data-ok', '0'); // blind to the 20 A earth fault
    await page.locator('input[name=kva][value="2000"]').check({ force: true });
    await expect(page.locator('[data-test=nofuse]')).toBeVisible();
    await leaks(page);
    await axeClean(page);
    // screen 3: C3 numeric, C4 MCQ; then the relay lamps reach "all on"
    await page.locator('input[name=kva][value="1000"]').check({ force: true });
    await screen(page, 2);
    await enter(page, 'c3', '0.1');
    await expect(fb(page, 'c3')).toContainText('TMS');
    await body(page).locator('.k-quiz .k-opt[data-opt=b]').click();
    await expect(page.locator('[data-test=s3-open]')).toBeVisible();
    await expect(page.locator('[data-test=read3]')).toContainText('0.293');
    await expect(lamp(page, 'lamps3', 2)).toHaveAttribute('data-ok', '0');
    const tms = page.locator('[data-test=tms]');
    await tms.focus(); for (let i = 0; i < 2; i++) await page.keyboard.press('ArrowRight');
    await expect(lamp(page, 'lamps3', 2)).toHaveAttribute('data-ok', '1');
    await page.locator('input[name=hs][value=yes]').check({ force: true });
    const ie = page.locator('[data-test=ie]'); await ie.focus(); for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowLeft');
    await expect(lamp(page, 'lamps3', 5)).toHaveAttribute('data-ok', '0'); // Ie> 20 A does not start on a 20 A fault (1.1 rule)
    await page.keyboard.press('ArrowLeft');
    const ft = page.locator('[data-test=ftms]'); await ft.focus(); for (let i = 0; i < 2; i++) await page.keyboard.press('ArrowRight');
    await expect(page.locator('[data-test=all-on]')).toBeVisible();
    await leaks(page);
    await axeClean(page);
    // screen 4: C5, C6; the CT reads the screen-3 settings; ratio 200/1 cannot wake on Ie> 20 A
    await screen(page, 3);
    await enter(page, 'c5', '1000');
    await expect(fb(page, 'c5')).toContainText(lng === 'ar' ? '2.5' : '2.5');
    await enter(page, 'c6', '0.1');
    await expect(page.locator('[data-test=s4-open]')).toBeVisible();
    await expect(lamp(page, 'lamps4', 2)).toHaveAttribute('data-ok', '0'); // 100/1 gives 0.2 A: no 1.1 margin (review r2 n-6)
    await page.locator('input[name=ratio][value="50"]').check({ force: true });
    await expect(lamp(page, 'lamps4', 2)).toHaveAttribute('data-ok', '1');
    await page.locator('input[name=ratio][value="200"]').check({ force: true });
    await expect(lamp(page, 'lamps4', 2)).toHaveAttribute('data-ok', '0');
    await expect(page.locator('[data-test=sat] path.trace')).toHaveCount(2);
    await leaks(page);
    await axeClean(page);
    // «افهم» and «تحقّق» open now; the sheets render
    for (const s of [1, 2]) { await step(page, s); await expect(body(page).locator('[data-test^=later-]')).toHaveCount(0); await leaks(page); await axeClean(page); }
    await expect(body(page).locator('.k-chal')).toHaveCount(3);
    for (const sheet of [0, 1]) {
      await page.locator('.lab-foot button.ghost').nth(sheet).click();
      await expect(page.locator('dialog.sheet')).toBeVisible();
      expect(await page.locator('dialog.sheet').innerText()).not.toMatch(/NaN|undefined|\$<|\{n\}/);
      await page.locator('dialog.sheet .sheet-head button').click();
    }
    const dup = await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); });
    expect(dup).toEqual([]);
    expect(errs).toEqual([]);
  });

  test(`tprot lab: no key before its attempt (${lng})`, async ({ page }) => {
    await init(page, lng);
    await page.goto('./#/lab/tprot');
    const none = async (except: string[] = []) => { const t = await page.locator('.lab').innerText(); for (const k of KEYS) if (!except.includes(k)) expect(t, k).not.toContain(k); };
    await none();
    await chain(page);
    await none(); // the chain is qualitative
    for (const scr of [1, 2, 3]) { await screen(page, scr); await none(); }
    for (const s of [1, 2]) { await step(page, s); await expect(body(page).locator('[data-test^=later-]').first()).toBeVisible(); await none(); }
    await step(page, 0);
    for (const sheet of [0, 1]) {
      await page.locator('.lab-foot button.ghost').nth(sheet).click();
      const t = await page.locator('dialog.sheet').innerText();
      for (const k of KEYS) expect(t, k).not.toContain(k);
      await page.locator('dialog.sheet .sheet-head button').click();
    }
    // C1 attempted: C1's solution may show its key; C2's still hidden
    await screen(page, 1);
    await enter(page, 'c1', '1');
    await expect(fb(page, 'c1')).toBeVisible();
    await none(['409.3']);
  });

  test(`tprot lab at 360 px (${lng}): axe clean, no sideways scroll`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await init(page, lng);
    await page.goto('./#/lab/tprot');
    await chain(page);
    expect(await wide(page)).toBeLessThanOrEqual(0);
    await axeClean(page);
    const answers: Record<number, [string, string]> = { 1: ['409.3', '502.1'], 3: ['4870', '0.1'] };
    for (const scr of [1, 2, 3]) {
      await screen(page, scr);
      if (scr === 2) { await enter(page, 'c3', '0.293'); await body(page).locator('.k-quiz .k-opt[data-opt=b]').click(); }
      else { await enter(page, `c${scr === 1 ? 1 : 5}`, answers[scr]![0]); await enter(page, `c${scr === 1 ? 2 : 6}`, answers[scr]![1]); }
      await expect(page.locator('[data-test=locked]')).toHaveCount(0);
      expect(await wide(page)).toBeLessThanOrEqual(0);
      await axeClean(page);
    }
  });
}

// review tprot-r1 C-1 and I-7: no frame ever shows an unanswered question's answer, and focus follows each reveal
for (const lng of ['ar', 'en'] as const) {
  test(`tprot chain (${lng}): no transient answer leak, focus on the revealed step`, async ({ page }) => {
    await init(page, lng);
    await page.addInitScript(() => {
      const w = window as unknown as { __answered: Set<string>; __leaks: string[] };
      w.__answered = new Set(); w.__leaks = [];
      document.addEventListener('click', (e) => {
        const q = (e.target as Element).closest?.('.bs-q');
        if (q && (e.target as Element).closest('.k-opt')) w.__answered.add(q.getAttribute('aria-labelledby') ?? '');
      }, true);
      const scan = () => document.querySelectorAll('.bs-q').forEach((q) => {
        const id = q.getAttribute('aria-labelledby') ?? '';
        if (!w.__answered.has(id) && q.querySelector('.k-fb, .k-opt.right, .k-opt.wrong')) w.__leaks.push(id);
      });
      new MutationObserver(scan).observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
    });
    await page.goto('./#/lab/tprot');
    await expect(page.locator('[data-test=chain]')).toBeVisible();
    for (let k = 0; k < 20; k++) {
      const nx = page.locator('[data-test=bs-next]');
      if (!(await nx.count())) break;
      const opt = nx.locator('.k-opt').first();
      if (await opt.count()) { await opt.focus(); await page.keyboard.press('Enter'); }
      const btn = page.locator('[data-test=bs-reveal]');
      await btn.focus(); await page.keyboard.press('Enter');
      await page.waitForTimeout(50);
      const n = Number(await page.evaluate(() => localStorage.getItem('gs.labtprot.chain')));
      const id = await page.locator('.bs-step').nth(n - 1).getAttribute('data-bs');
      expect(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.getAttribute('data-bs')), `focus after reveal ${n}`).toBe(id);
    }
    await expect(page.locator('[data-test=bs-result]')).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { __leaks: string[] }).__leaks)).toEqual([]);
  });
}
