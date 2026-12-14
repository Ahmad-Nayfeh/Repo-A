import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** The idmt lab's opening "but… so…" chain (D-087): default screen, predict gate with no transient answer, focus after
 * each reveal, sim links to the curve screen and to «افهم», the summary table, no key of the lab's items before their
 * attempt in screen order and reverse order, axe at 360 and 1280 px, no sideways scroll, and Arabic reading order. */
const init = (page: Page, lng: 'ar' | 'en') => page.addInitScript((l) => { localStorage.setItem('gs.lang', l); localStorage.setItem('gs.mode', 'engineer'); }, lng);
const axeClean = async (page: Page) => {
  const r = await new AxeBuilder({ page } as never).include('.lab').analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
};
const wide = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
// keys of the lab's reviewed items: C1 0.428 s, C3 0.400 s, C5/C6 TMS 0.300, C7 0.073 s / 0.325, C2 and Q3 word keys
const KEYS = { ar: ['0.428', '0.400', '0.300', '0.073', '0.325', 'غير مضمون', 'على مدى التيارات'], en: ['0.428', '0.400', '0.300', '0.073', '0.325', 'not guaranteed', 'across the range'] };
async function walk(page: Page, keys: string[]) {
  for (let k = 0; k < 12; k++) {
    const nx = page.locator('[data-test=bs-next]');
    if (!(await nx.count())) return;
    const t = await page.locator('.lab').innerText();
    for (const key of keys) expect(t, key).not.toContain(key);
    const opt = nx.locator('.k-opt').last();
    if (await opt.count()) { await opt.focus(); await page.keyboard.press('Enter'); }
    await page.locator('[data-test=bs-reveal]').focus(); await page.keyboard.press('Enter');
    await page.waitForTimeout(30);
    expect(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.getAttribute('data-bs'))).toBeTruthy();
  }
}

for (const lng of ['ar', 'en'] as const) {
  test(`idmt chain (${lng}): default screen, gate, focus, table, links, no key`, async ({ page }) => {
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await page.addInitScript(() => {
      const w = window as unknown as { __a: Set<string>; __leaks: string[] };
      w.__a = new Set(); w.__leaks = [];
      document.addEventListener('click', (e) => { const q = (e.target as Element).closest?.('.bs-q'); if (q && (e.target as Element).closest('.k-opt')) w.__a.add(q.getAttribute('aria-labelledby') ?? ''); }, true);
      document.addEventListener('keydown', (e) => { const q = (e.target as Element).closest?.('.bs-q'); if (q && e.key === 'Enter' && (e.target as Element).closest('.k-opt')) w.__a.add(q.getAttribute('aria-labelledby') ?? ''); }, true);
      new MutationObserver(() => document.querySelectorAll('.bs-q').forEach((q) => { const id = q.getAttribute('aria-labelledby') ?? ''; if (!w.__a.has(id) && q.querySelector('.k-fb, .k-opt.right, .k-opt.wrong')) w.__leaks.push(id); }))
        .observe(document, { subtree: true, childList: true, attributes: true });
    });
    await init(page, lng);
    await page.goto('./#/lab/idmt');
    await expect(page.locator('[data-test=chain]')).toBeVisible();
    await expect(page.locator('[data-test=fault]')).toHaveCount(0); // the curve screen is screen 2
    await axeClean(page);
    await walk(page, KEYS[lng]);
    await expect(page.locator('[data-test=bs-result]')).toBeVisible();
    await expect(page.locator('[data-test=bs-table] tbody tr')).toHaveCount(7);
    for (const key of KEYS[lng]) expect(await page.locator('.lab').innerText(), key).not.toContain(key);
    expect(await page.evaluate(() => (window as unknown as { __leaks: string[] }).__leaks)).toEqual([]);
    // the chain writes no skill evidence (the lab's progress records are unchanged)
    expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('gs.skills.idmt')))).toEqual([]);
    await axeClean(page);
    // sim links: curve screen, then «افهم»
    await page.locator('[data-test=bs-inv] .bs-sim').click();
    await expect(page.locator('[data-test=fault]')).toBeVisible();
    await page.locator('input[name=screen][value="0"]').check({ force: true });
    await page.locator('[data-test=bs-cti] .bs-sim').click();
    await expect(page.locator('.lab-step[aria-current=step]')).toHaveText(/2/);
    expect(errs).toEqual([]);
  });

  test(`idmt chain at 360 px (${lng}): reverse order keeps keys hidden; axe, no sideways scroll, reading order`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await init(page, lng);
    // reverse order: «تحقّق» and «افهم» first, then the chain
    await page.goto('./#/lab/idmt?s=2');
    await page.locator('.lab-step').nth(2).click();
    await page.locator('.lab-step').nth(1).click();
    await page.locator('.lab-step').nth(0).click();
    // the overview above the steps (D-099) puts the picker near the sticky step footer at 360 px: centre it first
    await page.locator('input[name=screen][value="0"]').evaluate((e) => e.scrollIntoView({ block: 'center' }));
    await page.locator('input[name=screen][value="0"]').check({ force: true });
    await walk(page, ['0.428', '0.400']); // keys of «جرّب» items not yet attempted
    expect(await wide(page)).toBeLessThanOrEqual(0);
    await axeClean(page);
    if (lng === 'ar') {
      // every Latin/number run inside an Arabic chain text renders left to right on its line
      const bad = await page.evaluate(() => {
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
      expect(bad).toEqual([]);
    }
  });
}
