import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Layout guard (D-078): every main route, at 360, 390 and 1280 px, in Arabic and English. No sideways scroll, no
// clipped or spilling text (outside intended scrollers), no two tap targets on top of each other, axe serious/critical
// clean. The owner's main concern with the redesign was text placement; this keeps it from regressing.
const ROUTES = [
  '/', '/control', '/lab', '/lab/pv', '/lab/idmt', '/codex', '/settings', '/notes', '/glossary', '/about',
  '/review?c=c1', '/inspect?s=R1-1', '/recall', '/gallery/rmu', '/gallery/tx', '/gallery/cable', '/gallery/substation', '/field/isolate',
];
const WIDTHS = [360, 390, 1280] as const;

/** Text boxes whose content is wider or taller than the box, outside scrollers, SVG and visually hidden text. */
async function clipped(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    const hidden = (e: Element) => !!e.closest('svg, canvas, .sr-only, .rmu-sr, [aria-hidden="true"], dialog:not([open]), [hidden], .table-wrap, .sld-wrap, .rmu-table-wrap, .k-plot');
    const scroller = (e: Element) => { const s = getComputedStyle(e); return /(auto|scroll)/.test(s.overflowX + s.overflowY); };
    for (const e of document.querySelectorAll<HTMLElement>('main *')) {
      if (hidden(e) || scroller(e) || (e.tagName !== 'SUMMARY' && e.closest('details:not([open])'))) continue;
      const s = getComputedStyle(e);
      if (s.display === 'inline' || s.display === 'contents' || s.visibility === 'hidden' || s.position === 'fixed') continue;
      const hasText = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim().length > 0);
      if (!hasText || e.clientWidth === 0) continue;
      const clipX = e.scrollWidth > e.clientWidth + 2;
      const clipY = s.overflowY !== 'visible' && e.scrollHeight > e.clientHeight + 2;
      if (clipX || clipY) out.push(`${e.tagName.toLowerCase()}.${[...e.classList].join('.')} «${e.textContent!.trim().slice(0, 40)}» ${e.scrollWidth}>${e.clientWidth}`);
    }
    return out;
  });
}

/** Pairs of visible interactive targets that overlap (neither inside the other). */
async function overlaps(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const sel = 'a[href], button, input, select, textarea, summary, [role=button], [role=slider], [tabindex="0"]';
    const els = [...document.querySelectorAll<HTMLElement>(`main ${sel.split(', ').join(', main ')}`)].filter((e) => {
      if (e.closest('[aria-hidden="true"], svg, .rmu-stage, .city3d, .tx-stage, .mp-stage, [hidden], dialog:not([open])')) return false;
      if (e.tagName !== 'SUMMARY' && e.closest('details:not([open])')) return false; // a closed disclosure's body is not drawn
      const r = e.getBoundingClientRect(); const s = getComputedStyle(e);
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.opacity !== '0';
    });
    const out: string[] = [];
    const rs = els.map((e) => e.getBoundingClientRect());
    for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
      if (els[i]!.contains(els[j]!) || els[j]!.contains(els[i]!)) continue;
      const a = rs[i]!, b = rs[j]!;
      const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > 2 && h > 2) out.push(`${els[i]!.tagName}«${els[i]!.textContent!.trim().slice(0, 24)}» × ${els[j]!.tagName}«${els[j]!.textContent!.trim().slice(0, 24)}»`);
    }
    return out;
  });
}

for (const lang of ['ar', 'en'] as const) for (const width of WIDTHS) {
  test(`layout (${lang}, ${width} px): no overflow, no clipped text, no overlapping targets, axe clean`, async ({ browser }) => {
    test.setTimeout(400_000);
    const ctx = await browser.newContext({ viewport: { width, height: width > 1000 ? 900 : 800 } });
    await ctx.addInitScript((l) => { localStorage.setItem('gs.lang', l); localStorage.setItem('gs.mode', 'newDist'); localStorage.setItem('gs.view', '2d'); }, lang);
    const page = await ctx.newPage();
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(e.message));
    const found: string[] = [];
    for (const r of ROUTES) {
      await page.goto(`/#${r}`);
      await expect(page.locator('main h1').first()).toBeVisible({ timeout: 20_000 });
      await page.waitForTimeout(400); // the screen's entry animation
      const sw = await page.evaluate(() => document.documentElement.scrollWidth);
      if (sw > width) found.push(`${r}: page scrolls sideways (${sw} px)`);
      for (const c of await clipped(page)) found.push(`${r}: clipped ${c}`);
      for (const o of await overlaps(page)) found.push(`${r}: overlap ${o}`);
      const axe = await new AxeBuilder({ page } as never).analyze();
      for (const v of axe.violations.filter((x) => x.impact === 'serious' || x.impact === 'critical')) found.push(`${r}: axe ${v.id} ${v.nodes[0]?.target}`);
    }
    await ctx.close();
    expect(found).toEqual([]);
    expect(errs).toEqual([]);
  });
}

// «لماذا؟» from a finished shift (D-081): the results screen with its links, then each lab it opens with the
// «من مناوبتك» card and the header's way back, at 360 px in both languages.
for (const lang of ['ar', 'en'] as const) {
  test(`layout (${lang}, 360 px): «لماذا؟» from a shift — results, cable, sc and rel labs with the shift card`, async ({ browser }) => {
    test.setTimeout(200_000);
    const ctx = await browser.newContext({ viewport: { width: 360, height: 800 } });
    await ctx.addInitScript((l) => { localStorage.setItem('gs.lang', l); localStorage.setItem('gs.mode', 'newDist'); localStorage.setItem('gs.view', '2d'); localStorage.setItem('gs.viewV3', '1'); localStorage.setItem('gs.tutorial', '1'); }, lang);
    const page = await ctx.newPage();
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(e.message));
    const found: string[] = [];
    const check = async (r: string) => {
      await page.waitForTimeout(400);
      const sw = await page.evaluate(() => document.documentElement.scrollWidth);
      if (sw > 360) found.push(`${r}: page scrolls sideways (${sw} px)`);
      for (const c of await clipped(page)) found.push(`${r}: clipped ${c}`);
      for (const o of await overlaps(page)) found.push(`${r}: overlap ${o}`);
      const axe = await new AxeBuilder({ page } as never).analyze();
      for (const v of axe.violations.filter((x) => x.impact === 'serious' || x.impact === 'critical')) found.push(`${r}: axe ${v.id} ${v.nodes[0]?.target}`);
    };
    await page.goto('/#/control');
    /* eslint-disable-next-line @typescript-eslint/no-explicit-any -- window.__gs test seam */
    await page.waitForFunction(() => !!(window as any).__gs);
    const a = await page.evaluate(() => {
      /* eslint-disable-next-line @typescript-eslint/no-explicit-any -- window.__gs test seam */
      const acts = (window as any).__gs.botActions(40, 'normal');
      return btoa(unescape(encodeURIComponent(JSON.stringify(acts)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    });
    await page.goto(`/#/play?v=1&s=40&d=normal&a=${a}`);
    await expect(page.locator('.why-shift')).toBeVisible({ timeout: 20_000 });
    await check('results');
    for (const k of ['overload', 'earth-fault', 'restoration']) {
      await page.locator(`[data-test=why-${k}]`).click();
      await expect(page.locator(`[data-test=from-shift][data-kind=${k}]`)).toBeVisible({ timeout: 20_000 });
      await check(`lab from ${k}`);
      await page.locator('[data-test=back-to-shift]').click();
      await expect(page.locator('.why-shift')).toBeVisible();
    }
    await ctx.close();
    expect(found).toEqual([]);
    expect(errs).toEqual([]);
  });
}
