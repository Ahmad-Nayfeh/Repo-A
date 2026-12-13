import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Opening "but… so…" chains of released labs (D-088 onwards): default screen; a step that needs a screen waits and links
 * to it; no frame shows an unanswered question's answer; focus follows each reveal; the summary table; the chain writes no
 * skill evidence; axe at 360 and 1280 px; no sideways scroll; Arabic runs left to right. A lab adds one row.
 */
const LABS = [
  { lab: 'cable', steps: 7, screens: 4, keys: ['293', '234.5', '2.52', '64.4', '240 mm²', '278'], items: [] as string[] },
  { lab: 'earth', steps: 6, screens: 4, keys: ['2785', '6130', '886.5', '666 V', '81 V', '40.39', '22.49', '12.03', '8.85', 'about twice', 'ten times'], items: ['earth.q5', 'earth.q4'] },
  // sc has no screen gates: a screen counts as answered once its items have had an attempt (gs.evItems)
  { lab: 'sc', steps: 8, screens: 3, keys: ['7.84', '9.31', '3.88', '0.86', '855', '22.47', '36.95', '618'], items: ['sc.c1', 'sc.c2', 'sc.c3', 'sc.c5', 'sc.c6', 'sc.c9', 'sc.c10', 'sc.c8'] },
  { lab: 'tx', steps: 9, screens: 6, keys: ['1443', '24.06', '3.990', '3.35', '349.6', '389.7', '33.47', '308.4', '450.1'], items: ['tx.q5', 'tx.q6'] },
  { lab: 'rel', steps: 8, screens: 3, keys: ['21240', '143.9', '2.73', '1.73', '305', '245', '52.7', '320'], items: [] as string[] },
];
const axeClean = async (page: Page) => {
  const r = await new AxeBuilder({ page } as never).include('.lab').analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
};
const leakWatch = () => {
  const w = window as unknown as { __a: Set<string>; __leaks: string[] };
  w.__a = new Set(); w.__leaks = [];
  const mark = (e: Event) => { const q = (e.target as Element).closest?.('.bs-q'); if (q && (e.target as Element).closest('.k-opt')) w.__a.add(q.getAttribute('aria-labelledby') ?? ''); };
  document.addEventListener('click', mark, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter') mark(e); }, true);
  new MutationObserver(() => document.querySelectorAll('.bs-q').forEach((q) => { const id = q.getAttribute('aria-labelledby') ?? ''; if (!w.__a.has(id) && q.querySelector('.k-fb, .k-opt.right, .k-opt.wrong')) w.__leaks.push(id); }))
    .observe(document, { subtree: true, childList: true, attributes: true });
};
async function walk(page: Page, keys: string[]) {
  for (let k = 0; k < 20; k++) {
    const nx = page.locator('[data-test=bs-next]');
    if (!(await nx.count()) || (await page.locator('[data-test=bs-wait]').count())) return;
    const t = await page.locator('[data-test=chain]').innerText();
    for (const key of keys) expect(t, key).not.toContain(key);
    const opt = nx.locator('.k-opt').last();
    if (await opt.count()) { await opt.focus(); await page.keyboard.press('Enter'); }
    await page.locator('[data-test=bs-reveal]').focus(); await page.keyboard.press('Enter');
    // focus moves in an effect after the render; poll rather than wait a fixed 30 ms (flaked on earth, en, 1280 px)
    await expect.poll(() => page.evaluate(() => (document.activeElement as HTMLElement | null)?.getAttribute('data-bs') ?? null)).toBeTruthy();
  }
}
const runOrder = (page: Page) => page.evaluate(() => {
  const out: string[] = [];
  for (const b of document.querySelectorAll<HTMLElement>('.bs bdi')) {
    const t = b.firstChild; if (!t || t.nodeType !== 3) continue;
    const s = t.textContent ?? ''; let prev = -Infinity, top = NaN;
    for (let i = 0; i < s.length; i++) {
      if (s[i] === ' ' || s[i] === ' ') continue;
      const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 1); const q = r.getClientRects()[0]; if (!q) continue;
      if (Math.abs(q.top - top) > 4) { prev = -Infinity; top = q.top; }
      if (q.left < prev - 1) { out.push(s); break; }
      prev = q.left;
    }
  }
  return out;
});

for (const L of LABS) for (const lng of ['ar', 'en'] as const) for (const width of [360, 1280]) {
  test(`${L.lab} opening chain (${lng}, ${width} px)`, async ({ page }) => {
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await page.setViewportSize({ width, height: 850 });
    await page.addInitScript(leakWatch);
    await page.addInitScript((l) => { localStorage.setItem('gs.lang', l); localStorage.setItem('gs.mode', 'engineer'); }, lng);
    await page.goto(`./#/lab/${L.lab}`);
    await expect(page.locator('[data-test=chain]')).toBeVisible();
    await axeClean(page);
    // no screen open yet: the chain stops at the first step that needs a screen, and its button opens that screen
    await walk(page, L.keys);
    await expect(page.locator('[data-test=bs-wait]')).toBeVisible();
    for (const key of L.keys) expect(await page.locator('.lab').innerText(), key).not.toContain(key);
    await page.locator('[data-test=bs-wait] button').click();
    await expect(page.locator('[data-test=chain]')).toHaveCount(0);
    // every screen answered (the lab's own gate flags): the chain completes
    await page.evaluate(({ lab, n, items }) => {
      for (let i = 1; i <= n; i++) localStorage.setItem(`gs.lab${lab}.open.${i}`, '1');
      localStorage.setItem('gs.evItems', JSON.stringify(items)); // «تحقّق» items the chain waits for, as attempted
    }, { lab: L.lab, n: L.screens, items: L.items });
    await page.reload();
    await page.locator('input[name=screen][value="-1"]').check({ force: true });
    await walk(page, []);
    await expect(page.locator('[data-test=bs-result]')).toBeVisible();
    await expect(page.locator('[data-test=bs-table] tbody tr')).toHaveCount(L.steps);
    expect(await page.evaluate(() => (window as unknown as { __leaks: string[] }).__leaks)).toEqual([]);
    expect(await page.evaluate((lab) => Object.keys(localStorage).filter((k) => k.startsWith(`gs.skills.${lab}`)), L.lab)).toEqual([]); // the chain records nothing
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    await axeClean(page);
    if (lng === 'ar') expect(await runOrder(page)).toEqual([]);
    expect(errs).toEqual([]);
  });
}
