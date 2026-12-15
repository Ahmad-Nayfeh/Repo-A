import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * The lab template (docs/TEACHING-RULES.md, D-097) on its two pilot labs, tprot and sc: overview with the symbol table
 * first; in «افهم» the topic list, one section per topic with a case card, step-by-step formulas (keyboard, focus kept,
 * highlight, a caption per step), labelled assumptions and notes, worked examples with their inputs first, and «كيف
 * تستخدم هذا» last. Axe clean, no sideways scroll, phone rules (text ≥ 14 px, targets ≥ 44 px) at 390 px, both languages.
 */
const init = (page: Page, lng: 'ar' | 'en', open: boolean) => page.addInitScript(([l, o]) => {
  localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', l as string); localStorage.setItem('gs.mode', 'engineer');
  if (o) { localStorage.setItem('gs.labtprot.chain', '15'); for (const n of [2, 3, 4]) localStorage.setItem(`gs.labtprot.open.${n}`, '1');
    localStorage.setItem('gs.labidmt.chain', '7');
    for (const n of [1, 2, 3, 4]) localStorage.setItem(`gs.labcable.open.${n}`, '1');
    for (const n of [1, 2, 3, 4, 5, 6]) localStorage.setItem(`gs.labtx.open.${n}`, '1');
    // phase 3 (D-100)
    for (const [k, m] of [['3ph', 3], ['pow', 4], ['load', 4], ['earth', 4], ['pv', 5]] as const) for (let n = 1; n <= m; n++) localStorage.setItem(`gs.lab${k}.open.${n}`, '1');
    // phase 4 (D-101): rel's three screens; ilock's chain (screen 1) and screens 2-5
    for (let n = 1; n <= 3; n++) localStorage.setItem(`gs.labrel.open.${n}`, '1');
    localStorage.setItem('gs.labilock.chain', '15'); for (let n = 2; n <= 5; n++) localStorage.setItem(`gs.labilock.open.${n}`, '1');
    localStorage.setItem('gs.evItems', JSON.stringify([...['c1', 'c2', 'c3', 'c5', 'c6', 'c8', 'c9', 'c10'].map((i) => `sc.${i}`), ...['c1', 'c2', 'c3', 'c7a'].map((i) => `idmt.${i}`)])); }
}, [lng, open] as const);
/**
 * Each lab on the template (D-097 pilots, D-099 phase 2). `formulasOpen`: the formulas show before the screens (tprot,
 * sc, idmt) or wait with the topic's prose (cable, tx: their formulas answer predict items). `workedBefore`/`uBefore`:
 * worked examples and topic prose that are open by design before the screens (idmt's grading exercise and its method).
 */
const LABS = {
  tprot: { url: '#/lab/tprot', topics: 4, worked: 3, formulasOpen: true, workedBefore: 0, uBefore: 0, variants: 'variants-t', rows: 3 },
  sc: { url: '#/lab/sc?s=1', topics: 4, worked: 3, formulasOpen: true, workedBefore: 0, uBefore: 0, variants: 'variants-ik', rows: 3 },
  idmt: { url: '#/lab/idmt?s=2', topics: 4, worked: 2, formulasOpen: true, workedBefore: 1, uBefore: 1, variants: 'variants-t', rows: 4 },
  cable: { url: '#/lab/cable?s=1', topics: 4, worked: 3, formulasOpen: false, workedBefore: 0, uBefore: 0, variants: '', rows: 0 },
  tx: { url: '#/lab/tx?s=1', topics: 6, worked: 2, formulasOpen: false, workedBefore: 0, uBefore: 0, variants: '', rows: 0 },
  // phase 3 (D-100): all predict-first; a topic's formulas, notes, prose and examples wait for its screen
  '3ph': { url: '#/lab/3ph?s=1', topics: 3, worked: 3, formulasOpen: false, workedBefore: 0, uBefore: 0, variants: 'variants-yd', rows: 2 },
  power: { url: '#/lab/power?s=1', topics: 4, worked: 5, formulasOpen: false, workedBefore: 0, uBefore: 0, variants: '', rows: 0 },
  load: { url: '#/lab/load?s=1', topics: 4, worked: 3, formulasOpen: false, workedBefore: 0, uBefore: 0, variants: '', rows: 0 },
  earth: { url: '#/lab/earth?s=1', topics: 4, worked: 3, formulasOpen: false, workedBefore: 0, uBefore: 0, variants: '', rows: 0 },
  pv: { url: '#/lab/pv?s=1', topics: 5, worked: 4, formulasOpen: false, workedBefore: 0, uBefore: 0, variants: 'variants-du', rows: 3 },
  // phase 4 (D-101): both predict-first; ilock's first formula is in topic 4
  rel: { url: '#/lab/rel?s=1', topics: 3, worked: 4, formulasOpen: false, workedBefore: 0, uBefore: 0, variants: 'variants-freq', rows: 2 },
  ilock: { url: '#/lab/ilock?s=2', topics: 5, worked: 1, formulasOpen: false, workedBefore: 0, uBefore: 0, variants: '', rows: 0 },
} as const;
/** fewest inputs in one worked example (rule 4 asks for every input, not a number of them): 3 where an example has three */
const MIN_IN: Partial<Record<keyof typeof LABS, number>> = { '3ph': 3, power: 3, earth: 3, rel: 3 };
/** the step-by-step formula the keyboard walk uses (the third by default) */
const SF_AT: Partial<Record<keyof typeof LABS, number>> = { ilock: 0 };
const body = (page: Page) => page.locator('.lab-body:not([hidden])');
const axeClean = async (page: Page) => {
  const r = await new AxeBuilder({ page } as never).include('.lab').analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
};
const wide = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
/** text under 14 px and targets under 44 px inside the template's parts (the layout guard's phone rules, D-095) */
const phone = (page: Page) => page.evaluate(() => {
  const out: string[] = [];
  const parts = document.querySelectorAll('.k-overview, .k-topics, .k-topic, .k-howto, .k-worked');
  const hidden = (e: Element) => !!e.closest('svg, .sr-only, [hidden], details:not([open]) > :not(summary), math');
  for (const root of parts) {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) {
      const e = tw.currentNode.parentElement; if (!e || !tw.currentNode.textContent!.trim() || hidden(e)) continue;
      const r = e.getBoundingClientRect(); if (!r.width) continue;
      const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 13.95) out.push(`text ${fs}px: ${e.className} «${e.textContent!.trim().slice(0, 20)}»`);
    }
    for (const e of root.querySelectorAll<HTMLElement>('button, summary, input, a[href]')) {
      const b = (e.tagName === 'INPUT' && e.closest('label')) || e; // a radio or checkbox is measured by its label
      if (hidden(b)) continue; const r = b.getBoundingClientRect(); if (!r.width) continue;
      if (r.width < 43.5 || r.height < 43.5) out.push(`target ${Math.round(r.width)}×${Math.round(r.height)}: «${b.textContent!.trim().slice(0, 20)}»`);
    }
  }
  return [...new Set(out)];
});

for (const lng of ['ar', 'en'] as const) for (const lab of ['tprot', 'sc', 'idmt', 'cable', 'tx', '3ph', 'power', 'load', 'earth', 'pv', 'rel', 'ilock'] as const) {
  const L = LABS[lab];
  test(`template on ${lab} (${lng}): overview, topics, step-by-step formula, worked example, how to use`, async ({ page }) => {
    const errs: string[] = []; page.on('pageerror', (e) => errs.push(e.message));
    await init(page, lng, true);
    await page.goto(`./${L.url}`);
    await expect(page.locator('.lab-head h1')).toBeVisible();
    // rule 10 + rule 1: the overview comes before the steps; its symbol table opens on request
    const ov = page.locator('[data-test=overview]');
    await expect(ov).toBeVisible();
    expect(await page.evaluate(() => { const o = document.querySelector('[data-test=overview]')!, s = document.querySelector('.lab-steps')!; return !!(o.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING); })).toBe(true);
    await ov.locator('summary').click();
    const rows = ov.locator('[data-test=lab-syms] tbody tr');
    expect(await rows.count()).toBeGreaterThan(10);
    for (const cell of await rows.first().locator('th, td').all()) expect((await cell.innerText()).trim().length, 'every column filled').toBeGreaterThan(0);
    // symbols print like the formulas: a real subscript, never an underscore (review r2)
    expect(await ov.locator('[data-test=lab-syms] tbody').innerText()).not.toContain('_');
    expect(await ov.locator('[data-test=lab-syms] tbody sub').count()).toBeGreaterThan(5);
    // «افهم»: topic list first, topics with case cards, how-to-use last
    await page.locator('.lab-step').nth(1).click();
    const b = body(page);
    await expect(b.locator('[data-test=topics] button')).toHaveCount(L.topics);
    await expect(b.locator('.k-topic')).toHaveCount(L.topics);
    expect(await b.locator('.k-case').count(), 'one case card per topic (rule 8)').toBe(L.topics);
    expect(await b.evaluate((el) => { const kids = [...el.querySelectorAll('[data-test=topics], .k-topic, [data-test=howto]')]; return kids[0]!.matches('[data-test=topics]') && kids.at(-1)!.matches('[data-test=howto]'); })).toBe(true);
    await expect(b.locator('[data-test=bridge]')).toHaveCount(L.topics - 1);
    // rule 11: assumptions and notes labelled, visually distinct
    expect(await b.locator('.k-assume').count()).toBeGreaterThan(0);
    expect(await b.locator('.k-remark').count()).toBeGreaterThan(0);
    const [ba, bn] = await Promise.all([b.locator('.k-assume').first().evaluate((e) => getComputedStyle(e).borderTopStyle), b.locator('.k-remark').first().evaluate((e) => getComputedStyle(e).borderTopStyle)]);
    expect(ba).not.toBe(bn);
    // step-by-step formula, by keyboard: focus moves to «الخطوة التالية» and stays there; each step highlights one term
    // in the formula and its row in the formula's symbol table, and says what it added
    const f = b.locator('.k-sf').nth(SF_AT[lab] ?? 2);
    await f.locator('[data-test=sf-start]').focus();
    await page.keyboard.press('Enter');
    await expect(f.locator('[data-test=sf-next]')).toBeFocused();
    const steps = await f.locator('[data-test^=sf-syms] tbody tr').count();
    expect(steps).toBeGreaterThan(1);
    for (let k = 1; k <= steps; k++) {
      await expect(f.locator('[data-test=sf-say]')).toContainText(lng === 'ar' ? `الخطوة ${k} من ${steps}` : `Step ${k} of ${steps}`);
      expect(await f.locator('[data-test=sf-say]').innerText()).not.toContain('_');
      expect(await f.locator('.formula .k-hl').count()).toBeGreaterThan(0);
      await expect(f.locator('.k-syms tr.k-hl-row')).toHaveCount(1);
      if (k < steps) expect(await f.locator('.formula .k-todo').count()).toBeGreaterThan(0);
      await page.keyboard.press(' ');
    }
    await expect(f.locator('[data-test=sf-next]')).toBeFocused(); // aria-disabled at the end, focus not lost
    await expect(f.locator('[data-test=sf-next]')).toHaveAttribute('aria-disabled', 'true');
    await f.locator('[data-test=sf-full]').click();
    await expect(f.locator('[data-test=sf-start]')).toBeFocused();
    await expect(f.locator('.formula .k-hl')).toHaveCount(0);
    // rule 4: each worked example lists its inputs, with a source each, before its first step
    const w = b.locator('.k-worked.k-tpl');
    expect(await w.count()).toBe(L.worked);
    for (const x of await w.all()) {
      const li = x.locator('[data-test=inputs] li');
      expect(await li.count()).toBeGreaterThanOrEqual(MIN_IN[lab] ?? 4);
      for (const t of await li.allInnerTexts()) expect(t).toMatch(/=.*·/);
      expect(await x.locator('[data-test=inputs]').innerText(), 'no raw underscore in the inputs').not.toContain('_');
      expect(await x.evaluate((e) => { const i = e.querySelector('[data-test=inputs]')!, o = e.querySelector('ol')!; return !!(i.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_FOLLOWING); })).toBe(true);
      await expect(x.locator('li.k-cur'), 'the current step is highlighted').toHaveCount(1);
    }
    if (lab === 'tprot') expect(await b.locator('.k-limit').count(), 'limits shown as built').toBeGreaterThan(3);
    // rule 2: the IEC curves are variants of one formula, with their k and α
    if (L.variants) await expect(b.locator(`[data-test=${L.variants}] tbody tr`)).toHaveCount(L.rows);
    expect(await b.innerText()).not.toMatch(/[–—]|\$<|NaN|undefined|\{n\}|\{of\}/);
    await axeClean(page);
    expect(errs).toEqual([]);
  });

  test(`template on ${lab} at 390 px (${lng}): phone rules, no sideways scroll, axe; worked examples wait for their screens`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await init(page, lng, false);
    await page.goto(`./${L.url}`);
    await expect(page.locator('.lab-head h1')).toBeVisible();
    await page.locator('[data-test=overview] summary').click();
    await page.locator('.lab-step').nth(1).click();
    // screens not answered: cases show, worked examples wait (one locked card); formulas show where they hold no key
    await expect(body(page).locator('.k-worked.k-tpl')).toHaveCount(L.workedBefore);
    await expect(body(page).locator('[data-test=locked-card]')).toHaveCount(1);
    await expect(body(page).locator('.k-case')).toHaveCount(L.topics);
    // the topics' prose waits too: it states what the screens ask (review r2, C9 and C10 of sc)
    await expect(body(page).locator('[data-test^=u-]')).toHaveCount(L.uBefore);
    if (L.formulasOpen) await body(page).locator('.k-sf [data-test=sf-start]').first().click();
    else await expect(body(page).locator('.k-sf')).toHaveCount(0);
    for (const d of await body(page).locator('.k-sf-syms').all()) await d.locator('summary').click();
    expect(await wide(page)).toBeLessThanOrEqual(0);
    expect(await phone(page)).toEqual([]);
    await axeClean(page);
  });
}

test('step-by-step formula under reduced motion: no transition on the highlight', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await init(page, 'ar', true);
  await page.goto('./#/lab/tprot');
  await page.locator('.lab-step').nth(1).click();
  const f = body(page).locator('.k-sf').first();
  await f.locator('[data-test=sf-start]').click();
  const tr = await f.locator('.formula .k-hl').first().evaluate((e) => getComputedStyle(e).transitionDuration);
  expect(tr.split(',').every((x) => parseFloat(x) === 0)).toBe(true);
});

/**
 * Review r4 (D-100): keys must not show anywhere before their screen. (1) With empty storage, «تحقّق», «للمتقدمين» and
 * «في الشبكة» hold no key of any screen (C-3, C-4: 3ph and power opened them at once). (2) With every screen answered
 * but one, no part of «افهم», «تحقّق» or the sheets states a key of the missing screen (C-2: a topic 3 note answered
 * screen 4). Keys are per screen: numbers and the words of the right options.
 */
const SCREEN_KEYS: Record<string, { store: string; keys: Record<'ar' | 'en', string[][]>; /** screen 1 is the chain: open = this count */ chain?: number }> = {
  '3ph': { store: '3ph', keys: {
    en: [['400 V', '400/230', '34.64', '11.547'], ['cancel'], ['6400', 'constant']],
    ar: [['400 V', '400/230', '34.64', '11.547'], ['يلغي'], ['6400', 'ثابتة']] } },
  power: { store: 'pow', keys: {
    en: [['325', '10.78', 'lags the voltage'], ['1150', '10 kVA', 'back and forth'], ['270.6', '1.43', '2.04', '28.4 A'], ['247.4', '0.952', 'stays the same when']],
    ar: [['325', '10.78', 'يتأخر عن الجهد'], ['1150', '10 kVA', 'يذهب ويعود'], ['270.6', '1.43', '2.04', '28.4 A'], ['247.4', '0.952', 'لا تتغيّر حين']] } },
  load: { store: 'load', keys: {
    en: [['106.4'], ['2.83', '19 h', '6 K'], ['16:43', '1.78'], ['496.9', '7.1 times', 'cooler hours']],
    ar: [['106.4'], ['2.83', '19 h', '6 K'], ['16:43', '1.78'], ['496.9', '7.1 مرة', 'ساعات أبرد']] } },
  earth: { store: 'earth', keys: {
    en: [['2785', '6130'], ['886.5', '666 V', '81 V'], ['40.39', '12.03', '56 %'], []],
    ar: [['2785', '6130'], ['886.5', '666 V', '81 V'], ['40.39', '12.03', '56 %'], []] } },
  pv: { store: 'pv', keys: {
    en: [['15.6', '19.5', 'higher than the busbar'], ['98.7', '98.8', '51.1'], ['61.3'], ['175.7', '1.30'], ['sympathetic']],
    ar: [['15.6', '19.5', 'أعلى من جهد القضبان'], ['98.7', '98.8', '51.1'], ['61.3'], ['175.7', '1.30'], ['الفصل الخاطئ']] } },
  // phase 4 (D-101)
  rel: { store: 'rel', keys: {
    en: [['21240', 'every customer on the feeder', 'momentary'], ['143.9', '52.7', 'can rise', 'SAIFI falls'], ['last one that flagged', 'recloses the breaker', 'as far as the other feeder can carry', '305', '245']],
    ar: [['21240', 'كل مشتركي المغذّي', 'لحظي'], ['143.9', '52.7', 'قد يرتفع CAIDI', 'فينخفض SAIFI'], ['آخر مؤشر أشّر', 'يعيد إغلاق القاطع', 'بقدر ما يتسع له المغذّي الآخر', '305', '245']] } },
  ilock: { store: 'ilock', chain: 15, keys: {
    en: [['cannot see equipment outside the panel', 'Dead-bus close supervision'], ['feeds back', 'earthing frees key S', 'metal key'], ['A closed chain', 'Open the LV breaker first', 'Key L carries the first condition'], ['65 ms', 'the signal arrived', 'leans to dependability', 'channel supervision'], ['the devices of one panel', 'separate equipment on one site']],
    ar: [['لا يرى معدّات خارج اللوحة', 'الإشراف على الإغلاق على قضبان ميتة'], ['عكسيًا', 'والتأريض يحرّر المفتاح S', 'مفتاح معدني'], ['سلسلة مغلقة', 'افتح قاطع الجهد المنخفض أولًا', 'المفتاح L يحمل الشرط الأول'], ['65 ms', 'الإشارة وصلت', 'يميل إلى الاعتمادية', 'مراقبة القناة'], ['أجهزة اللوحة الواحدة', 'معدّات منفصلة في الموقع نفسه']] } },
};
const sheetsText = async (page: Page) => {
  let t = '';
  for (const k of [0, 1]) {
    const b = page.locator('.lab-foot button.ghost').nth(k);
    if (!(await b.count())) continue;
    await b.click(); t += `\n${await page.locator('dialog.sheet').innerText()}`;
    await page.locator('dialog.sheet .sheet-head button').click();
  }
  return t;
};
for (const lng of ['ar', 'en'] as const) for (const [lab, L] of Object.entries(SCREEN_KEYS)) {
  test(`${lab} (${lng}): «تحقّق» and the sheets hold no key before the screens (review r4 C-3, C-4)`, async ({ page }) => {
    await init(page, lng, false);
    await page.goto(`./#/lab/${lab}`);
    // the page header (subtitle), the overview with its symbol table, «جرّب» as it opens, «افهم», «تحقّق» and both sheets
    // (review r5 I-6: the subtitle and the open texts of «جرّب» were not read)
    await page.locator('[data-test=overview] summary').click();
    // «جرّب» without its predict items: an item's own options include its key by design
    const tryText = await body(page).evaluate((e) => { const c = e.cloneNode(true) as HTMLElement; c.querySelectorAll('.k-quiz, .k-chal, .bs-q').forEach((q) => q.remove()); return c.innerText || c.textContent || ''; });
    let t = `${await page.locator('.lab-head').innerText()}\n${await page.locator('[data-test=overview]').innerText()}\n${tryText}`;
    for (const s of [1, 2]) { await page.locator('.lab-step').nth(s).click(); t += `\n${await body(page).innerText()}`; }
    t += `\n${await sheetsText(page)}`;
    for (const k of L.keys[lng].flat()) expect(t, k).not.toContain(k);
  });
  test(`${lab} (${lng}): one screen unanswered, nothing else states its keys (review r4 C-2)`, async ({ page }) => {
    const n = L.keys[lng].length;
    for (let miss = 1; miss <= n; miss++) {
      await page.addInitScript(([s, m, c, l, ch]) => {
        localStorage.clear(); localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', l as string); localStorage.setItem('gs.mode', 'engineer');
        for (let k = 1; k <= (c as number); k++) if (k !== m) localStorage.setItem(k === 1 && ch ? `gs.lab${s}.chain` : `gs.lab${s}.open.${k}`, k === 1 && ch ? String(ch) : '1');
      }, [L.store, miss, n, lng, L.chain ?? 0] as const);
      await page.goto(`./#/lab/${lab}?s=1`);
      await page.reload();
      let t = '';
      for (const s of [1, 2]) { await page.locator('.lab-step').nth(s).click(); t += `\n${await body(page).innerText()}`; }
      t += await sheetsText(page);
      for (const k of L.keys[lng][miss - 1]!) expect(t, `screen ${miss} unanswered: ${k}`).not.toContain(k);
    }
  });
}
/** D-101: the key lists of rel and ilock are real: with every screen answered, each screen's list shows somewhere. */
for (const lng of ['ar', 'en'] as const) for (const lab of ['rel', 'ilock'] as const) {
  test(`${lab} (${lng}): with every screen answered, each screen's keys appear (the leak test is not vacuous)`, async ({ page }) => {
    await init(page, lng, true);
    await page.goto(`./#/lab/${lab}?s=2`);
    let t = '';
    for (const s of [1, 2]) { await page.locator('.lab-step').nth(s).click(); t += `\n${await body(page).innerText()}`; }
    t += await sheetsText(page);
    for (const [i, ks] of SCREEN_KEYS[lab]!.keys[lng].entries()) expect(ks.some((k) => t.includes(k)), `screen ${i + 1}: ${ks.join(' | ')}`).toBe(true);
  });
}
/** The same leak class in the phase 2 labs (D-100): their «تحقّق» and «للمتقدمين» now wait for the screens too. */
const OLD_KEYS: Record<string, string[]> = { tx: ['1443', '24.06', '349.6', '33.47', '308.4', '450.1'], sc: ['7.84', '9.31', '855', '22.47', '36.95'], idmt: ['0.428', '0.400', '0.073', '0.325'] };
for (const lng of ['ar', 'en'] as const) for (const [lab, keys] of Object.entries(OLD_KEYS)) {
  test(`${lab} (${lng}): «تحقّق» and the sheets hold no key before the screens`, async ({ page }) => {
    await init(page, lng, false);
    await page.goto(`./#/lab/${lab}?s=1`);
    await page.locator('.lab-step').nth(2).click();
    await expect(body(page).locator('[data-test=locked-card]')).toHaveCount(1);
    let t = `${await page.locator('.lab-head').innerText()}\n${await body(page).innerText()}\n${await sheetsText(page)}`;
    // the open parts of «افهم» too: topic titles, transition lines, case cards, how-to-use (review r5 I-6)
    await page.locator('.lab-step').nth(1).click(); t += `\n${await body(page).innerText()}`;
    for (const k of keys) expect(t, k).not.toContain(k);
  });
}

/**
 * Phase 4 (D-101): the app texts on the template's pieces. Model notes carry «افتراض» or «ملاحظة» (two border styles);
 * the grading help is a rule table with sources and labelled assumptions; an encyclopedia card puts its range or its
 * gap in a labelled note; each field procedure has a case card. Phone width 360 px: no sideways scroll, axe clean.
 */
for (const lng of ['ar', 'en'] as const) test(`app texts (${lng}): model notes, grading rules, encyclopedia note, field case cards at 360 px`, async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript((l) => {
    localStorage.setItem('gs.lang', l); localStorage.setItem('gs.tutorial', '1');
    localStorage.setItem('gs.career', JSON.stringify({ xp: 30, codex: ['loop', 'inrush', 'cti'], done: ['lesson1', 'lesson2'], incidents: [] }));
  }, lng);
  const pageAxe = async () => {
    const r = await new AxeBuilder({ page } as never).analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
  };
  await page.goto('./#/notes');
  await expect(page.locator('[data-test=mn-assume]').first()).toBeVisible();
  expect(await page.locator('[data-test=mn-note]').count()).toBeGreaterThan(5);
  expect(await page.locator('[data-test=mn-assume]').count()).toBeGreaterThan(5);
  const [ba, bn] = await Promise.all([page.locator('[data-test=mn-assume]').first().evaluate((e) => getComputedStyle(e).borderTopStyle), page.locator('[data-test=mn-note]').first().evaluate((e) => getComputedStyle(e).borderTopStyle)]);
  expect(ba).not.toBe(bn);
  await expect(page.locator('[data-test=mn-assume]').first()).toContainText(lng === 'ar' ? 'افتراض' : 'Assumption');
  expect(await wide(page)).toBeLessThanOrEqual(0);
  await pageAxe();
  await page.goto('./#/grading?s=1');
  const gr = page.locator('[data-test=gr-rules]');
  await gr.locator('summary').click();
  expect(await gr.locator('tbody tr').count()).toBeGreaterThan(6);
  expect(await gr.locator('tbody tr.assume').count()).toBeGreaterThan(0);
  await expect(gr.locator('.k-assume')).toHaveCount(1);
  expect(await gr.innerText()).not.toContain('_');
  expect(await wide(page)).toBeLessThanOrEqual(0);
  await page.goto('./#/codex');
  await page.locator('.cx-card', { hasText: lng === 'ar' ? 'تيار الاندفاع' : 'Inrush' }).click();
  await expect(page.locator('[data-test=cx-note]')).toBeVisible();
  await expect(page.locator('.cx-detail')).toContainText('12');
  expect(await wide(page)).toBeLessThanOrEqual(0);
  for (const proc of ['isolate', 'restore']) {
    await page.goto(`./#/field/${proc}`);
    await expect(page.locator(`[data-test=case-${proc}] dd`)).toHaveCount(3);
    expect(await wide(page)).toBeLessThanOrEqual(0);
  }
  expect(await page.locator('body').innerText()).not.toMatch(/[–—]/);
});
