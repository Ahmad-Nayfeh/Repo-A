import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Interlocking lab (D-094): the chain gates each break behind its prediction and waits for the screens whose items
 * predict a break; the line-up shows which layer refuses what; the key task; the blocking timing; the synthesis; no key
 * before its attempt; axe clean at 360 and 1280 px in both languages; no sideways scroll; links from the RMU pages. */
const init = (page: Page, lng: 'ar' | 'en') => page.addInitScript((l) => { localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', l); localStorage.setItem('gs.mode', 'engineer'); }, lng);
const body = (page: Page) => page.locator('.lab-body:not([hidden])');
const axeClean = async (page: Page) => {
  const r = await new AxeBuilder({ page } as never).include('.lab').analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
};
// click the radio's label: a forced check on the visually hidden radio was flaky (review r1 I-10)
const radio = (page: Page, name: string, v: string) => page.locator('label.k-choice', { has: page.locator(`input[name=${name}][value="${v}"]`) }).click();
const screen = (page: Page, n: number) => radio(page, 'screen', String(n));
const step = (page: Page, n: number) => page.locator('.lab-step').nth(n).click();
const wide = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const leaks = async (page: Page) => expect(await body(page).innerText()).not.toMatch(/\$<|<Rx|\{S\.|\{n\}|\{of\}|\{a\}|\{t\}|NaN|undefined|Infinity/);
const enter = async (page: Page, id: string, v: string) => { const i = page.locator(`[data-test=${id}]`); await i.fill(v); await i.press('Enter'); };
const lamp = (page: Page, set: string, k: number) => page.locator(`[data-test=${set}] li`).nth(k);
/** answer the quiz items on the open screen with their first option */
async function quiz(page: Page, n: number) {
  for (let k = 0; k < n; k++) {
    await body(page).locator('.k-quiz .k-opt').first().click();
    await body(page).locator('.k-quiz .k-fb .primary').click();
  }
}
/** open the predict gates of screens 2–4 (answers right or wrong; each item needs one attempt) */
async function openScreens(page: Page) {
  await screen(page, 1); await quiz(page, 2);
  await screen(page, 2); await quiz(page, 2);
  await screen(page, 3); await enter(page, 'c5', '65'); await quiz(page, 1);
  await screen(page, 0);
}
/** walk the chain: first option of each check, reveal; returns steps opened, or -1 when a step waits */
async function chain(page: Page) {
  for (let k = 0; k < 20; k++) {
    const nx = page.locator('[data-test=bs-next]');
    if (!(await nx.count())) return k;
    if (await page.locator('[data-test=bs-wait]').count()) return -1;
    const opt = nx.locator('.k-opt').first();
    if (await opt.count()) await opt.click();
    await page.locator('[data-test=bs-reveal]').click();
  }
  return -2;
}
const op = (page: Page, line: string, o: string) => page.locator(`[data-test=${line}] [data-op="${o}"]`).click();
const fbKind = (page: Page) => page.locator('[data-test=il-fb]').getAttribute('data-kind');

// keys of the «جرّب» items (screens 2–4) and their texts; none may show before its attempt
const KEYS = ['65 ms', 'trapped in the earthing lock', 'محبوس في قفل التأريض', 'trapped while the LV breaker is closed', 'محبوس ما دام قاطع الجهد المنخفض مغلقًا',
  'the signal arrived', 'الإشارة وصلت', 'leans to dependability', 'يميل إلى الاعتمادية', 'cannot see equipment outside the panel', 'لا يرى معدّات خارج اللوحة'];

for (const lng of ['ar', 'en'] as const) {
  test(`ilock lab (${lng}): chain gate and waits, line-up layers, keys, blocking, synthesis, axe`, async ({ page }) => {
    test.setTimeout(120_000);
    const errs: string[] = [];
    page.on('pageerror', (e) => errs.push(e.message));
    await init(page, lng);
    await page.goto('./#/lab/ilock');
    await expect(page.locator('[data-test=chain]')).toBeVisible();
    await axeClean(page);
    // step 1 has a check: its break is not in the DOM before the answer; a wrong pick still opens it, with its note
    await expect(page.locator('[data-test=bs-mech]')).toHaveCount(0);
    await page.locator('[data-test=bs-next] .k-opt[data-opt="0"]').click();
    await expect(page.locator('[data-test=bs-note]')).toBeVisible();
    await page.locator('[data-test=bs-reveal]').click();
    await expect(page.locator('[data-test=bs-mech] .bs-name')).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('gs.labilock.chain'))).toBe('1');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('gs.skills.ilock.chain') || '{}').n)).toBe(1);
    // the chain waits at the trapped-key step until screen 2 is open
    expect(await chain(page)).toBe(-1);
    expect(await page.evaluate(() => localStorage.getItem('gs.labilock.chain'))).toBe('3');
    await page.locator('[data-test=bs-wait] button').click();
    await expect(page.locator('input[name=screen][value="1"]')).toBeChecked();
    // screen 2: locked until C1 and C2
    await expect(page.locator('[data-test=locked]')).toBeVisible();
    await quiz(page, 2);
    await expect(page.locator('[data-test=s2-open]')).toBeVisible();
    // mechanical only: the disconnector under load is refused by the mechanical interlock
    await op(page, 'line2', 'ds:open');
    expect(await fbKind(page)).toBe('mech');
    await expect(lamp(page, 'see2', 0)).toHaveAttribute('data-ok', '1');
    // C1 in the simulator: backfeed earthing gets through with mechanical interlocks only
    for (const o of ['gen:true', 'cb:open', 'ds:open', 'ds:earthed']) await op(page, 'line2', o);
    expect(await fbKind(page)).toBe('hazard');
    await expect(lamp(page, 'see2', 1)).toHaveAttribute('data-ok', '1');
    // the keys layer is not offered before screen 3's predictions (review r1 I-2)
    await expect(page.locator('input[name=fit-key]')).toHaveCount(0);
    // electrical only, supply lost: a "permit" design refuses; a "block" design lets a mistake through
    await page.locator('[data-test=il-reset]').click();
    for (const [n, v] of [['fit-mech', 'no'], ['fit-elec', 'yes']]) await radio(page, n!, v!);
    await radio(page, 'aux', 'lost');
    await op(page, 'line2', 'ds:open');
    expect(await fbKind(page)).toBe('elec');
    await expect(lamp(page, 'see2', 3)).toHaveAttribute('data-ok', '1');
    await radio(page, 'design', 'block');
    await op(page, 'line2', 'ds:open');
    expect(await fbKind(page)).toBe('hazard');
    await expect(page.locator('[data-test=seen-all]')).toBeVisible();
    await leaks(page);
    await axeClean(page);
    // back to the chain: it continues to the exchange step and waits for screen 3
    await screen(page, 0);
    expect(await chain(page)).toBe(-1);
    await page.locator('[data-test=bs-wait] button').click();
    // screen 3: the key task, with proving dead on top of the keys (review r1 C-1)
    await quiz(page, 2);
    await expect(page.locator('[data-test=s3-open]')).toBeVisible();
    const prove = (at: string) => page.locator(`[data-test=il-prove] [data-op="prove:${at}"]`).click();
    await op(page, 'line3', 'door:open');
    expect(await fbKind(page)).toBe('key');
    for (const o of ['lv:open', 'key:L:hand', 'cb:open', 'ds:open', 'key:L:earth', 'ds:earthed']) await op(page, 'line3', o);
    expect(await fbKind(page)).toBe('proc'); // the keys allow it; proving dead comes first
    await prove('cable');
    await expect(page.locator('[data-test=prove-read]')).toContainText(lng === 'ar' ? 'لا جهد' : 'no voltage');
    for (const o of ['ds:earthed', 'key:S:hand', 'key:S:door', 'door:open']) await op(page, 'line3', o);
    expect(await fbKind(page)).toBe('proc');
    await prove('tx');
    await op(page, 'line3', 'door:open');
    await expect(lamp(page, 'goals3', 1)).toHaveAttribute('data-ok', '1');
    await op(page, 'line3', 'lv:closed');
    expect(await fbKind(page)).toBe('key'); // L is trapped in the earthing lock
    for (const o of ['door:closed', 'key:S:hand', 'key:S:earth', 'ds:open', 'key:L:hand', 'key:L:lv', 'ds:closed', 'cb:closed']) await op(page, 'line3', o);
    // the generator behind its changeover is still on the LV board: closing the LV breaker now joins it to the grid (r1 I-1)
    await op(page, 'line3', 'lv:closed');
    expect(await fbKind(page)).toBe('hazard');
    await expect(page.locator('[data-test=puzzle-done]')).toHaveCount(0);
    await page.locator('[data-test=il-reset3]').click();
    await expect(lamp(page, 'goals3', 1)).toHaveAttribute('data-ok', '0');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('gs.skills.ilock.key') || '{}').n)).toBe(3);
    await leaks(page);
    await axeClean(page);
    // screen 2 now offers the keys: the backfeed earthing is refused by them
    await screen(page, 1);
    await radio(page, 'fit-key', 'yes');
    for (const o of ['gen:true', 'cb:open', 'ds:open', 'ds:earthed']) await op(page, 'line2', o);
    expect(await fbKind(page)).toBe('key');
    await expect(lamp(page, 'see2', 2)).toHaveAttribute('data-ok', '1');
    // screen 4: C5 then C6; the timing lamps and outcomes
    await screen(page, 3);
    await expect(page.locator('[data-test=locked]')).toBeVisible();
    await enter(page, 'c5', '45');
    await expect(page.locator('.k-chal [role=status]').first()).toContainText(lng === 'ar' ? 'الهامش' : 'margin');
    await quiz(page, 1);
    await expect(page.locator('[data-test=s4-open]')).toBeVisible();
    await expect(page.locator('[data-test=read4]')).toContainText('85 ms');
    await expect(page.locator('[data-test=outcome]')).toHaveAttribute('data-outcome', 'selective');
    await radio(page, 'fail', 'wire');
    await expect(page.locator('[data-test=outcome]')).toHaveAttribute('data-outcome', 'overtrip');
    await radio(page, 'fail', 'cb');
    await expect(page.locator('[data-test=outcome]')).toHaveAttribute('data-outcome', 'backup');
    const td = page.locator('[data-test=b-td]'); await td.focus(); for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowLeft');
    await expect(lamp(page, 'lamps4', 1)).toHaveAttribute('data-ok', '0'); // 80 ms < 85 ms: no full margin
    await expect(lamp(page, 'lamps4', 0)).toHaveAttribute('data-ok', '1');
    await leaks(page);
    await axeClean(page);
    // back to the chain: it now runs to the end
    await screen(page, 0);
    expect(await chain(page)).toBeGreaterThan(0);
    await expect(page.locator('[data-test=bs-result]')).toBeVisible();
    await expect(page.locator('[data-test=bs-table] tbody tr')).toHaveCount(15);
    await leaks(page);
    await axeClean(page);
    // screen 5: the synthesis
    await screen(page, 4);
    await expect(page.locator('[data-test=pick-check]')).toBeDisabled();
    const picks: Record<string, string> = { h1: 'mech', h2: 'key', h3: 'elec', h4: 'prot', h5: 'proc', h6: 'prot', h7: 'mech' };
    for (const [h, v] of Object.entries(picks)) await page.locator(`[data-test=pick-${h}] select`).selectOption(v);
    await page.locator('[data-test=pick-check]').click();
    await expect(page.locator('[data-test=pick-score]')).toContainText('6');
    await expect(page.locator('[data-test=pick-h7]')).toHaveClass(/no/);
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

  test(`ilock lab: no key before its attempt (${lng})`, async ({ page }) => {
    await init(page, lng);
    await page.goto('./#/lab/ilock');
    const none = async () => { const t = await page.locator('.lab').innerText(); for (const k of KEYS) expect(t, k).not.toContain(k); };
    await none();
    expect(await chain(page)).toBe(-1);
    await none(); // the chain stops before the step that states C1/C2
    for (const scr of [1, 2, 3, 4]) { await screen(page, scr); await none(); }
    for (const s of [1, 2]) { await step(page, s); await expect(body(page).locator('[data-test^=later-]').first()).toBeVisible(); await none(); }
    await step(page, 0);
    for (const sheet of [0, 1]) {
      await page.locator('.lab-foot button.ghost').nth(sheet).click();
      const t = await page.locator('dialog.sheet').innerText();
      for (const k of KEYS) expect(t, k).not.toContain(k);
      await page.locator('dialog.sheet .sheet-head button').click();
    }
  });

  test(`ilock lab at 360 px (${lng}): axe clean, no sideways scroll, tap targets`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 360, height: 800 });
    await init(page, lng);
    await page.goto('./#/lab/ilock');
    await openScreens(page);
    expect(await chain(page)).toBeGreaterThan(0);
    expect(await wide(page)).toBeLessThanOrEqual(0);
    await axeClean(page);
    for (const scr of [1, 2, 3, 4]) {
      await screen(page, scr);
      if (scr === 1) await radio(page, 'fit-elec', 'yes');
      expect(await wide(page)).toBeLessThanOrEqual(0);
      await axeClean(page);
      // every operation button is at least 44 px tall
      const small = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.il-op, .il-pick select, .bs-sim')].filter((e) => e.getBoundingClientRect().height < 43.5).length);
      expect(small).toBe(0);
    }
  });
}

// review tprot-r1 C-1 and I-7 (kept for every chain): no frame ever shows an unanswered question's answer, focus follows
for (const lng of ['ar', 'en'] as const) {
  test(`ilock chain (${lng}): no transient answer leak, focus on the revealed step`, async ({ page }) => {
    test.setTimeout(90_000);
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
    await page.goto('./#/lab/ilock');
    await openScreens(page);
    await expect(page.locator('[data-test=chain]')).toBeVisible();
    for (let k = 0; k < 20; k++) {
      const nx = page.locator('[data-test=bs-next]');
      if (!(await nx.count())) break;
      const opt = nx.locator('.k-opt').first();
      if (await opt.count()) { await opt.focus(); await page.keyboard.press('Enter'); }
      const btn = page.locator('[data-test=bs-reveal]');
      await btn.focus(); await page.keyboard.press('Enter');
      await page.waitForTimeout(50);
      const n = Number(await page.evaluate(() => localStorage.getItem('gs.labilock.chain')));
      const id = await page.locator('.bs-step').nth(n - 1).getAttribute('data-bs');
      expect(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.getAttribute('data-bs')), `focus after reveal ${n}`).toBe(id);
    }
    await expect(page.locator('[data-test=bs-result]')).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { __leaks: string[] }).__leaks)).toEqual([]);
  });
}

// screen 3 done right: prove dead twice, stop the generator before closing the LV breaker, and the task completes
for (const lng of ['en'] as const) {
  test(`ilock key task (${lng}): a safe entry and restore completes the task`, async ({ page }) => {
    await init(page, lng);
    await page.addInitScript(() => { for (const n of [2, 3]) localStorage.setItem(`gs.labilock.open.${n}`, '1'); });
    await page.goto('./#/lab/ilock?s=3');
    await expect(page.locator('[data-test=s3-open]')).toBeVisible();
    const prove = (at: string) => page.locator(`[data-test=il-prove] [data-op="prove:${at}"]`).click();
    for (const o of ['lv:open', 'key:L:hand', 'cb:open', 'ds:open', 'key:L:earth']) await op(page, 'line3', o);
    await prove('cable');
    for (const o of ['ds:earthed', 'key:S:hand', 'key:S:door']) await op(page, 'line3', o);
    await prove('tx');
    for (const o of ['door:open', 'door:closed', 'key:S:hand', 'key:S:earth', 'ds:open', 'key:L:hand', 'key:L:lv', 'ds:closed', 'cb:closed', 'gen:false', 'lv:closed']) await op(page, 'line3', o);
    await expect(page.locator('[data-test=puzzle-done]')).toBeVisible();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('gs.skills.ilock.key') || '{}').ok)).toBe(1);
  });
}

// links into the lab from the RMU gallery's interlock refusal and the codex card (D-094)
test('RMU gallery: an interlock refusal links to the interlocking lab', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('gs.dev.labs', '1'); localStorage.setItem('gs.lang', 'ar'); });
  await page.goto('./#/gallery/rmu');
  await expect(page.locator('[data-test=rmu-gallery]')).toBeVisible();
  await page.locator('[data-test=op-earth]').first().click(); // closed → earthed: refused, must pass through open
  await expect(page.locator('[data-test=rmu-ilock]')).toBeVisible();
  await page.locator('[data-test=rmu-ilock]').click();
  await expect(page).toHaveURL(/#\/lab\/ilock\?s=2/);
  await expect(page.locator('input[name=screen][value="1"]')).toBeChecked();
});
