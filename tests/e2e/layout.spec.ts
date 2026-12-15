import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Layout guard (D-078): every main route, at 360, 390 and 1280 px, in Arabic and English. No sideways scroll, no
// clipped or spilling text (outside intended scrollers), no two tap targets on top of each other, axe serious/critical
// clean. The owner's main concern with the redesign was text placement; this keeps it from regressing.
const ROUTES = [
  '/', '/explore', '/control', '/lab', '/lab/idmt', '/lab/tprot', '/lab/pv', '/lab/idmt?s=2', '/lab/cable', '/lab/earth', '/lab/sc', '/lab/tx', '/lab/rel', '/lab/ilock', '/codex', '/settings', '/notes', '/glossary', '/about',
  '/review?c=c1', '/inspect?s=R1-1', '/recall', '/gallery/rmu', '/gallery/tx', '/gallery/cable', '/gallery/substation', '/field/isolate',
  // D-104 sweep: the routes the guard had not visited
  '/grading?s=1', '/lab/3ph', '/lab/power', '/lab/load', '/field/restore',
];
const WIDTHS = [360, 390, 412, 1280] as const;

/**
 * Phone rules (D-095, D-098): no text under 14 px and no tap target under 48 × 48 px (the Android standard; D-095 had
 * 44). The 3D exhibits' part pins (.rmu-spot) are 48 px too since D-104 (the declutter spaces them 50 px apart). Exempt: SVG text (plots, diagrams),
 * the 3D city's floating labels (.c3-label: every action they offer is also in the site panel, ≥ 44 px), visually
 * hidden text, links inside running text (WCAG 2.5.8 inline exception); a checkbox or radio inside a label is
 * measured by its label.
 */
async function phoneRules(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const MIN = 47.5;
    const out: string[] = [];
    const name = (e: Element) => `${e.tagName.toLowerCase()}.${[...e.classList].slice(0, 2).join('.')}`;
    const skip = (e: Element) => !!e.closest('svg, canvas, .sr-only, .rmu-sr, [aria-hidden="true"], dialog:not([open]), [hidden], .c3-label, details:not([open]) > :not(summary)');
    const shown = (e: Element) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.opacity !== '0'; };
    const tiny = new Set<string>();
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) {
      const n = tw.currentNode; const e = n.parentElement;
      if (!e || !n.textContent!.trim() || skip(e) || !shown(e)) continue;
      const fs = parseFloat(getComputedStyle(e).fontSize);
      if (fs < 13.95) tiny.add(`${e.parentElement ? `${name(e.parentElement)} > ` : ""}${name(e)} ${fs}px`);
    }
    for (const t of tiny) out.push(`text < 14 px: ${t}`);
    for (const e of document.querySelectorAll<HTMLElement>('a[href], button, [role="button"], input, select, summary, [tabindex="0"]')) {
      if (skip(e) || !shown(e)) continue;
      const s = getComputedStyle(e);
      if (e.tagName === 'A' && s.display === 'inline') continue;
      const box = (e.tagName === 'INPUT' && e.closest('label')) ? e.closest('label')! : e;
      const r = box.getBoundingClientRect();
      const min = MIN;
      if (r.width < min || r.height < min) out.push(`target < ${Math.ceil(min)} px: ${name(box)} ${Math.round(r.width)}×${Math.round(r.height)} «${(box.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 24)}»`);
    }
    return [...new Set(out)];
  });
}

/**
 * D-098 phone chrome and surfaces, < 600 px:
 * · nesting: no element inside more than two bordered or shadowed boxes (3+ sides of border, or an outer shadow);
 *   form controls, chips and segmented controls count as boxes only as containers
 * · gutters: every block of the page starts 16 px from the screen edge at the reading start, or is full bleed (0)
 * · safe areas: with 24 px insets passed in (as the Android app does, --nat-*), the app bar's content starts below the
 *   top inset and the navigation bar's items end above the bottom inset
 * · bottom navigation: scrolled to the end, no content of the page lies under the bar (sticky action bars sit above it)
 */
async function phoneChrome(page: Page): Promise<string[]> {
  return page.evaluate(async () => {
    const out: string[] = [];
    const name = (e: Element) => `${e.tagName.toLowerCase()}.${[...e.classList].slice(0, 2).join('.')}`;
    const skip = (e: Element) => !!e.closest('svg, canvas, .sr-only, .rmu-sr, [aria-hidden="true"], dialog:not([open]), [hidden], .c3-label, details:not([open]) > :not(summary)');
    const shown = (e: Element) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.opacity !== '0'; };
    const clear = (c: string) => /rgba\(\d+, \d+, \d+, 0\)|transparent/.test(c);
    const isBox = (e: Element) => {
      const s = getComputedStyle(e);
      const sides = (['Top', 'Right', 'Bottom', 'Left'] as const).filter((k) => parseFloat(s[`border${k}Width`]) >= 1 && s[`border${k}Style`] !== 'none' && !clear(s[`border${k}Color`])).length;
      const shadow = s.boxShadow !== 'none' && s.boxShadow.split(/,(?![^(]*\))/).some((p) => !/inset/.test(p) && !/0px 0px 0px 0px/.test(p) && !clear(p));
      return sides >= 3 || shadow;
    };
    const leaf = 'input, button, select, textarea, a, summary, label, .k-choice, .ds-seg, .seg, .lab-steps, .chip, .pill, .badge';
    for (const e of document.querySelectorAll('main *')) {
      if (skip(e) || !shown(e) || !isBox(e) || e.matches(leaf) || e.closest('button, a, label, .rmu-stage, .k-plot, table, .map-frame, .net-wrap, .sld-wrap')) continue;
      let d = 1; const chain = [name(e)];
      for (let p = e.parentElement; p && p.tagName !== 'MAIN'; p = p.parentElement) if (isBox(p)) { d++; chain.push(name(p)); }
      if (d > 2) out.push(`nesting ${d}: ${chain.join(' < ')}`);
    }
    const W = document.documentElement.clientWidth, rtl = getComputedStyle(document.documentElement).direction === 'rtl';
    const page = document.querySelector('main .ds-page');
    if (page) for (const k of page.children) {
      const s = getComputedStyle(k), r = k.getBoundingClientRect();
      if (!r.width || /fixed|absolute/.test(s.position) || skip(k)) continue;
      const start = Math.round(rtl ? W - r.right : r.left);
      if (start !== 16 && start !== 0) out.push(`gutter ${name(k)}: ${start} px at the reading start`);
    }
    // safe areas (24 px) and the navigation bar
    document.documentElement.style.setProperty('--nat-t', '24px'); document.documentElement.style.setProperty('--nat-b', '24px');
    await new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)));
    const H = window.innerHeight;
    const bar = document.querySelector('.tabbar'), items = document.querySelector('.tb-items');
    if (bar) for (const c of bar.children) { if (c === items || !shown(c)) continue; const r = c.getBoundingClientRect(); if (r.top < 24 - 0.5) out.push(`app bar ${name(c)} under the status bar (${Math.round(r.top)} px)`); }
    if (items) {
      for (const c of items.children) { const r = c.getBoundingClientRect(); if (r.bottom > H - 24 + 0.5) out.push(`nav item ${name(c)} under the gesture bar`); }
      window.scrollTo(0, document.documentElement.scrollHeight);
      await new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)));
      const top = items.getBoundingClientRect().top;
      const foot = document.querySelector('.lab-foot');
      if (foot && getComputedStyle(foot).position === 'sticky' && foot.getBoundingClientRect().bottom > top + 0.5) out.push('sticky action bar under the navigation bar');
      const last = [...document.querySelectorAll('main a[href], main button, main p, main li, main h2, main h3')].filter((e) => shown(e) && !skip(e) && !e.closest('.tb-items, .lab-foot, .tabbar') && !/fixed|sticky/.test(getComputedStyle(e).position));
      for (const e of last) { const r = e.getBoundingClientRect(); if (r.bottom > top + 0.5 && r.top < H) { out.push(`under the navigation bar at the end: ${name(e)} «${(e.textContent || '').trim().slice(0, 24)}»`); break; } }
      window.scrollTo(0, 0);
      await new Promise((f) => setTimeout(f, 400)); // the app bar's title fades back out before axe looks at it
    }
    document.documentElement.style.removeProperty('--nat-t'); document.documentElement.style.removeProperty('--nat-b');
    return [...new Set(out)];
  });
}

/** Text boxes whose content is wider or taller than the box, outside scrollers, SVG and visually hidden text. */
async function clipped(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    const hidden = (e: Element) => !!e.closest('svg, canvas, .sr-only, .rmu-sr, [aria-hidden="true"], dialog:not([open]), [hidden], .table-wrap, .sld-wrap, .rmu-table-wrap, .k-plot, .ds-clamp:not(.open)');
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
      // the phone tab bar (fixed), the sticky step footer and the sticky app bar float over the content by design; the page pads its end so
      // nothing stays under them once scrolled (D-095)
      // and, on phones, the sticky app bar (D-098)
      if (e.closest('.tb-items, .lab-foot, .tabbar') && /fixed|sticky/.test(getComputedStyle(e.closest('.tb-items, .lab-foot, .tabbar')!).position)) return false;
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


/** Headings whose last line is one word under a line of two or more (an orphan); text-wrap: balance should prevent it. */
async function orphans(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    for (const h of document.querySelectorAll<HTMLElement>('main h1, main h2, main h3, main .ds-section-h')) {
      if (h.closest('svg, [hidden], dialog:not([open]), .sr-only') || !h.getClientRects().length) continue;
      const words: { top: number }[] = [];
      const w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
      let n: Node | null;
      while ((n = w.nextNode())) {
        const s = n.textContent ?? '';
        const re = /[^ \n\t]+/g; let m: RegExpExecArray | null;
        while ((m = re.exec(s))) {
          const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
          const rs = r.getClientRects(), q = rs[rs.length - 1]; if (q && q.width > 0) words.push({ top: Math.round(q.top) }); // a word broken at its hyphen ends on the later line
        }
      }
      if (words.length < 3) continue;
      const lines: number[] = [];
      for (const x of words) { const i = lines.findIndex((t) => Math.abs(t - x.top) < 6); if (i < 0) lines.push(x.top); }
      if (lines.length < 2) continue;
      const sorted = [...lines].sort((a, b) => a - b), last = sorted[sorted.length - 1]!, prev = sorted[sorted.length - 2]!;
      const onLast = words.filter((x) => Math.abs(x.top - last) < 6).length, onPrev = words.filter((x) => Math.abs(x.top - prev) < 6).length;
      if (onLast === 1 && onPrev >= 2) out.push(`${h.tagName.toLowerCase()} «${h.textContent!.trim().slice(0, 40)}»`);
    }
    return out;
  });
}

/** Grids of two or more equal columns whose last row holds one short item that does not span (a ragged grid, review I4). */
async function ragged(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    for (const g of document.querySelectorAll<HTMLElement>('main *')) {
      const s = getComputedStyle(g);
      if (s.display !== 'grid' || g.closest('svg, [hidden], dialog:not([open]), [aria-hidden="true"]')) continue;
      const tracks = s.gridTemplateColumns.split(' ').filter(Boolean).map(parseFloat), cols = tracks.length;
      if (Math.max(...tracks) - Math.min(...tracks) > 2) continue; // a layout grid (icon | text | action), not a grid of items
      const kids = [...g.children].filter((k) => { const r = k.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(k).position !== 'absolute'; });
      if (cols < 2 || kids.length < 2) continue;
      const tops = kids.map((k) => Math.round(k.getBoundingClientRect().top));
      const last = Math.max(...tops);
      const row = kids.filter((_, i) => Math.abs(tops[i]! - last) < 4);
      const rows = new Set(tops.map((t) => Math.round(t / 4))).size;
      if (rows < 2 || row.length !== 1) continue;
      const w = row[0]!.getBoundingClientRect().width, gw = g.getBoundingClientRect().width;
      if (w < gw * 0.6) out.push(`${g.tagName.toLowerCase()}.${[...g.classList].join('.')} last row: «${row[0]!.textContent!.trim().slice(0, 24)}»`);
    }
    return out;
  });
}

/**
 * Reading order of values in Arabic (review design-r1 C1–C3, from the review's per-character script): in a right-to-left
 * text, a sign must sit left of its digit («+10», not «10+») and a unit right of its number («400 A», not «A 400»).
 */
async function bidiOrder(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    document.querySelectorAll('main details').forEach((d) => { (d as HTMLDetailsElement).open = true; });
    const bad: string[] = [];
    const w = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT);
    const rect = (n: Node, i: number) => { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); return r.getClientRects()[0]; };
    let node: Node | null;
    while ((node = w.nextNode())) {
      const s = node.textContent ?? ''; if (!/\d/.test(s)) continue;
      const el = node.parentElement; if (!el || !el.getClientRects().length || el.closest('svg, .sr-only, .rmu-sr, .c3-alt, [aria-hidden="true"], [hidden]')) continue;
      if (getComputedStyle(el).direction !== 'rtl') continue;
      const pats: [RegExp, 'sign' | 'unit'][] = [[/[+−](?=\d)/g, 'sign'], [/\d[\s ]?(?=(?:kVA|MVA|kV|km|kW|MW|A|s|V|Hz|Ω|mm²|ms|h)(?![A-Za-z]))/g, 'unit']];
      for (const [re, kind] of pats) {
        let m: RegExpExecArray | null;
        while ((m = re.exec(s))) {
          const a = m.index, b = m.index + m[0].length;
          const ra = rect(node, a), rb = rect(node, kind === 'sign' ? a + 1 : b);
          if (!ra || !rb || Math.abs(ra.top - rb.top) > 4) continue;
          const ok = kind === 'sign' ? ra.left <= rb.left : rb.left >= ra.left;
          if (!ok) bad.push(`${kind} «${s.trim().slice(Math.max(0, a - 12), a + 16)}» in ${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]}`);
        }
      }
    }
    return [...new Set(bad)];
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
      await expect(page.locator('main h1, main .grading .hud').first()).toBeVisible({ timeout: 20_000 }); // grading opens on its HUD, no h1
      await page.waitForTimeout(400); // the screen's entry animation
      const sw = await page.evaluate(() => document.documentElement.scrollWidth);
      if (sw > width) found.push(`${r}: page scrolls sideways (${sw} px)`);
      for (const c of await clipped(page)) found.push(`${r}: clipped ${c}`);
      for (const o of await overlaps(page)) found.push(`${r}: overlap ${o}`);
      for (const o of await orphans(page)) found.push(`${r}: orphan last word in ${o}`);
      for (const g of await ragged(page)) found.push(`${r}: ragged grid ${g}`);
      if (width < 600) for (const m of await phoneRules(page)) found.push(`${r}: ${m}`);
      if (width < 600) for (const m of await phoneChrome(page)) found.push(`${r}: ${m}`);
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
    const a = await page.evaluate(async () => {
      /* eslint-disable-next-line @typescript-eslint/no-explicit-any -- window.__gs test seam */
      const acts = await (window as any).__gs.botActions(40, 'normal');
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

// Arabic pages outside the labs (review design-r1 C1–C3): every value reads in logical order. The labs have their own
// strings test (tests/unit/bidi-strings.test.ts); these pages build their text from the dictionaries and game data.
const BIDI_ROUTES = ['/', '/control', '/lab', '/codex', '/notes', '/glossary', '/about', '/settings', '/review?c=c1', '/inspect?s=R1-1', '/grading?s=1', '/recall', '/gallery/rmu', '/gallery/tx', '/gallery/cable', '/field/isolate'];
for (const width of [390, 1280] as const) {
  test(`reading order (ar, ${width} px): signs before and units after their numbers on the main pages`, async ({ browser }) => {
    test.setTimeout(240_000);
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    await ctx.addInitScript(() => { localStorage.setItem('gs.lang', 'ar'); localStorage.setItem('gs.mode', 'newDist'); localStorage.setItem('gs.view', '2d'); });
    const page = await ctx.newPage();
    const found: string[] = [];
    for (const r of BIDI_ROUTES) {
      await page.goto(`/#${r}`);
      await expect(page.locator('main h1, main .hud').first()).toBeVisible({ timeout: 20_000 });
      await page.waitForTimeout(400);
      for (const b of await bidiOrder(page)) found.push(`${r}: ${b}`);
    }
    await ctx.close();
    expect(found).toEqual([]);
  });
}

// The transformer protection lab (D-083; not released, so opened with the developer flag): the "but… so…" chain open
// with its summary table, and each simulator screen open after its predict items, at 360, 390 and 1280 px, both languages.
for (const lang of ['ar', 'en'] as const) for (const width of WIDTHS) {
  test(`layout (${lang}, ${width} px): tprot chain and simulator screens`, async ({ browser }) => {
    test.setTimeout(200_000);
    const ctx = await browser.newContext({ viewport: { width, height: width > 1000 ? 900 : 800 } });
    await ctx.addInitScript((l) => {
      localStorage.setItem('gs.lang', l); localStorage.setItem('gs.mode', 'newDist'); localStorage.setItem('gs.dev.labs', '1');
      localStorage.setItem('gs.labtprot.chain', '14'); for (const n of [2, 3, 4]) localStorage.setItem(`gs.labtprot.open.${n}`, '1');
    }, lang);
    const page = await ctx.newPage();
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(e.message));
    const found: string[] = [];
    for (const s of [1, 2, 3, 4]) {
      const r = `/lab/tprot?s=${s}`;
      await page.goto(`/#${r}`);
      await page.reload(); // a fresh load: a hash change alone keeps the lab on its current screen
      await expect(page.locator('main h1').first()).toBeVisible({ timeout: 20_000 });
      await page.waitForTimeout(500);
      if (s === 3) await page.locator('input[name=hs][value=yes]').check({ force: true });
      const sw = await page.evaluate(() => document.documentElement.scrollWidth);
      if (sw > width) found.push(`${r}: page scrolls sideways (${sw} px)`);
      for (const c of await clipped(page)) found.push(`${r}: clipped ${c}`);
      for (const o of await overlaps(page)) found.push(`${r}: overlap ${o}`);
      for (const o of await orphans(page)) found.push(`${r}: orphan last word in ${o}`);
      for (const g of await ragged(page)) found.push(`${r}: ragged grid ${g}`);
      if (width < 600) for (const m of await phoneRules(page)) found.push(`${r}: ${m}`);
      const axe = await new AxeBuilder({ page } as never).analyze();
      for (const v of axe.violations.filter((x) => x.impact === 'serious' || x.impact === 'critical')) found.push(`${r}: axe ${v.id} ${v.nodes[0]?.target}`);
    }
    await ctx.close();
    expect(found).toEqual([]);
    expect(errs).toEqual([]);
  });
}

// The interlocking lab (D-094): the chain open with its summary table, and each simulator screen open (screen 2 with
// every layer and option shown, screen 4, the synthesis), at 360, 390 and 1280 px, both languages.
for (const lang of ['ar', 'en'] as const) for (const width of WIDTHS) {
  test(`layout (${lang}, ${width} px): ilock chain and simulator screens`, async ({ browser }) => {
    test.setTimeout(200_000);
    const ctx = await browser.newContext({ viewport: { width, height: width > 1000 ? 900 : 800 } });
    await ctx.addInitScript((l) => {
      localStorage.setItem('gs.lang', l); localStorage.setItem('gs.mode', 'newDist'); localStorage.setItem('gs.dev.labs', '1');
      localStorage.setItem('gs.labilock.chain', '15'); for (const n of [2, 3, 4, 5]) localStorage.setItem(`gs.labilock.open.${n}`, '1');
    }, lang);
    const page = await ctx.newPage();
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(e.message));
    const found: string[] = [];
    for (const s of [1, 2, 3, 4, 5]) {
      const r = `/lab/ilock?s=${s}`;
      await page.goto(`/#${r}`);
      await page.reload();
      await expect(page.locator('main h1').first()).toBeVisible({ timeout: 20_000 });
      await page.waitForTimeout(500);
      const pick = (n: string, v: string) => page.locator('label.k-choice', { has: page.locator(`input[name=${n}][value=${v}]`) }).click();
      if (s === 2) { await pick('fit-key', 'yes'); await pick('fit-elec', 'yes'); await page.locator('[data-test=line2] [data-op="ds:open"]').click(); }
      if (s === 3) { await pick('spare', 'yes'); await page.locator('[data-test=il-prove] [data-op="prove:cable"]').click(); }
      const sw = await page.evaluate(() => document.documentElement.scrollWidth);
      if (sw > width) found.push(`${r}: page scrolls sideways (${sw} px)`);
      for (const c of await clipped(page)) found.push(`${r}: clipped ${c}`);
      for (const o of await overlaps(page)) found.push(`${r}: overlap ${o}`);
      for (const o of await orphans(page)) found.push(`${r}: orphan last word in ${o}`);
      for (const g of await ragged(page)) found.push(`${r}: ragged grid ${g}`);
      if (lang === 'ar') for (const b of await bidiOrder(page)) found.push(`${r}: ${b}`);
      const axe = await new AxeBuilder({ page } as never).analyze();
      for (const v of axe.violations.filter((x) => x.impact === 'serious' || x.impact === 'critical')) found.push(`${r}: axe ${v.id} ${v.nodes[0]?.target}`);
    }
    await ctx.close();
    expect(found).toEqual([]);
    expect(errs).toEqual([]);
  });
}
