// Records the real app, shot by shot, frame by frame (lib/shoot.cjs). Usage: node shots.cjs [shotId ...]
// Needs a production build in ../../dist (npx vite build). Frames go to build/shots/<id>/.
const path = require('path');
const { Shot, closeBrowser } = require('./lib/shoot.cjs');
const { serve } = require('./lib/serve.cjs');
const OUT = path.join(__dirname, 'build', 'shots');
const PORT = +(process.env.SHOT_PORT || 4392), BASE = `http://127.0.0.1:${PORT}/`;
const open = (id, o) => Shot.open(id, { out: OUT, base: BASE, ...o });
const sleepReal = (ms) => new Promise((r) => setTimeout(r, ms));

/** base64url of the reference bot's actions for a seeded shift (the game's own replay address) */
async function replayUrl(s, seed, d = 'normal') {
  await s.page.goto(BASE + '#/control');
  await s.page.waitForFunction(() => !!window.__gs);
  const a = await s.page.evaluate(async ([sd, dd]) => {
    const acts = await window.__gs.botActions(sd, dd);
    return btoa(unescape(encodeURIComponent(JSON.stringify(acts)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }, [seed, d]);
  return `#/play?v=1&s=${seed}&d=${d}&a=${a}`;
}

const SHOTS = {
  // the district map home
  async home() {
    const s = await open('home', { route: '#/', settle: 3000 });
    await s.manual();
    await s.secs(9);
    await s.done();
  },

  // Lesson 1 in the 3D night city: locate → isolate → restore
  async lesson() {
    const s = await open('lesson', { route: '#/tutorial', dpr: 1.5, settle: 15000, ls: { 'gs.view': '3d', 'gs.viewV3': '1', 'gs.q3d': 'high' } });
    await s.page.waitForSelector('.guide button.primary');
    await s.manual();
    await s.secs(2.6); s.mark('intro');
    await s.tap('.guide button.primary', { lead: 0.6 });
    await s.secs(1.0); s.mark('read');
    await s.tap('[data-act=readAll]', { lead: 0.7 });
    await s.secs(2.4); s.mark('bracket');
    await s.tap('.guide button.primary', { lead: 0.6 });
    await s.secs(1.6); s.mark('near');
    await s.tap('.card-panel button.spot', { lead: 0.8 });
    await s.secs(1.4); s.mark('far');
    await s.tap('.card-panel button.spot', { lead: 0.9 });
    await s.secs(1.3); s.mark('cb');
    await s.tap('.card-panel button.spot', { lead: 1.0 });
    await s.secs(2.2); s.mark('nop');
    await s.tap('.card-panel button.spot', { lead: 1.0 });
    await s.secs(3.4); s.mark('end');
    await s.done();
  },
  // the shift report of a seeded shift (replayed with the reference bot), then «لماذا؟» → the cable lab
  async result() {
    const s = await open('result', { route: '#/control', settle: 1500, ls: { 'gs.view': '2d', 'gs.viewV3': '1', 'gs.tutorial': '1', 'gs.dev.labs': '1' } });
    const url = await replayUrl(s, 8);
    await s.page.goto(BASE + url); await s.page.waitForSelector('.results'); await sleepReal(1500);
    await s.manual();
    await s.secs(2.4); s.mark('why');
    await s.scrollTo(300, 1.4);
    await s.secs(1.0);
    await s.tap('[data-test=why-overload]', { lead: 0.7, scroll: false });
    await s.page.waitForSelector('[data-test=from-shift]'); s.mark('lab');
    await s.secs(0.6);
    await s.scrollTo(230, 1.0);
    await s.note('card', '[data-test=from-shift]');
    await s.secs(4.0);
    await s.done();
  },

  // the lab catalogue: eleven labs, then the gallery and the field
  async labcat() {
    const s = await open('labcat', { route: '#/lab', settle: 2000, ls: { 'gs.dev.labs': '1' } });
    await s.manual();
    await s.secs(0.8);
    await s.scrollTo(1050, 4.6);
    await s.secs(0.8);
    await s.done();
  },

  // transformer protection: the «لكن… فتضيف…» chain, predict first
  async tprot() {
    const s = await open('tprot', { route: '#/lab/tprot', settle: 1800, ls: { 'gs.dev.labs': '1', 'gs.mode': 'engineer' } });
    const ANS = ['1', '0', '2', '0'];
    const y = await s.page.evaluate(() => document.querySelector('[data-test=chain]').getBoundingClientRect().top + scrollY - 30);
    await s.page.evaluate((v) => scrollTo(0, v), y);
    await s.manual();
    await s.secs(1.4); s.mark('q1');
    for (let k = 0; k < 3; k++) {
      await s.tap(`[data-test=bs-next] .k-opt[data-opt="${ANS[k]}"]`, { lead: 0.8, scroll: false });
      await s.secs(0.5);
      const rb = await s.page.evaluate(() => { const e = document.querySelector('[data-test=bs-reveal]'); const r = e.getBoundingClientRect(); return r.bottom + scrollY; });
      const sy = await s.page.evaluate(() => scrollY);
      if (rb - sy > 640) await s.scrollTo(rb - 640, 0.7); else await s.secs(0.6);
      await s.tap('[data-test=bs-reveal]', { lead: 0.6, scroll: false });
      s.mark(`r${k + 1}`);
      await s.secs(0.9);
      const ny = await s.page.evaluate(() => { const e = document.querySelector('[data-test=bs-next]'); return e.getBoundingClientRect().bottom + scrollY - 690; });
      await s.scrollTo(Math.max(ny, 0), 1.0);
      await s.secs(0.5);
    }
    await s.secs(0.6);
    await s.done();
  },

  // transformer protection screen 2: answer first, then the simulator opens; change the fuse and see the curve
  async tsim() {
    const s = await open('tsim', { route: '#/lab/tprot', vh: 1000, settle: 1800, ls: { 'gs.dev.labs': '1', 'gs.mode': 'engineer', 'gs.labtprot.chain': '15' } });
    await s.page.locator('input[name=screen][value="1"]').check({ force: true });
    await sleepReal(600);
    const y1 = await s.page.evaluate(() => document.querySelector('[data-test=c1]').getBoundingClientRect().top + scrollY - 420);
    await s.page.evaluate((v) => scrollTo(0, v), y1);
    await sleepReal(300);
    await s.manual();
    await s.secs(0.8); s.mark('c1');
    await s.tap('[data-test=c1]', { lead: 0.6, scroll: false });
    await s.type('[data-test=c1]', '14120', 0.1);
    await s.secs(0.3);
    await s.page.keyboard.press('Enter');
    await s.secs(1.6); s.mark('c2');
    await s.page.evaluate(() => { const i = document.querySelector('[data-test=c2]'); i.focus(); });
    await s.type('[data-test=c2]', '418.4', 0.08);
    await s.page.keyboard.press('Enter');
    await s.secs(0.5);
    await s.page.locator('input[name=dev][value=fuse]').check({ force: true });
    await s.secs(0.2);
    const y2 = await s.page.evaluate(() => document.querySelector('input[name=fuse]').closest('fieldset, .k-seg, div').getBoundingClientRect().top + scrollY - 60);
    await s.scrollTo(y2, 1.3); s.mark('sim');
    await s.note('plot', '[data-test=tcc2]');
    await s.secs(1.2);
    await s.tap('label:has(input[name=fuse][value="40"])', { lead: 0.7, scroll: false }); s.mark('f40');
    await s.secs(2.0);
    await s.tap('label:has(input[name=fuse][value="100"])', { lead: 0.7, scroll: false });
    await s.secs(2.0);
    await s.tap('label:has(input[name=fuse][value="63"])', { lead: 0.7, scroll: false });
    await s.secs(1.8);
    await s.done();
  },

  // earth lab: the touch voltage around a rod for three soils
  async earth() {
    const s = await open('earth', { route: '#/lab/earth', settle: 1800, ls: { 'gs.dev.labs': '1', 'gs.mode': 'engineer' } });
    const p = s.page, body = () => p.locator('.lab-body:not([hidden])');
    const screen = (n) => p.locator(`input[name=screen][value="${n}"]`).check({ force: true });
    const answerAll = async () => { for (let k = 0; k < 6; k++) { if (await p.locator('[data-test=locked]').count() === 0) return; const q = body().locator('.k-quiz:has(.k-opt:not([disabled])):not(:has(.k-fb))').first(); if (await q.count()) { await q.locator('.k-opt[data-opt=b]').click(); continue; } const inp = body().locator('.k-chal input').last(); await inp.fill('1'); await inp.press('Enter'); } };
    await screen(1); await answerAll(); await screen(0);
    await body().locator('.k-quiz .k-opt[data-opt=a]').click();
    await p.locator('[data-test=c2]').fill('928.3'); await p.locator('[data-test=c2]').press('Enter'); await answerAll();
    await screen(1); await sleepReal(800);
    const y = await p.evaluate(() => document.querySelector('[data-test=touch-plot]').getBoundingClientRect().top + scrollY - 300);
    await p.evaluate((v) => scrollTo(0, v), y); await sleepReal(300);
    await s.manual();
    await s.note('plot', '[data-test=touch-plot]');
    await s.secs(1.0);
    await s.tap('label:has(input[name=rho][value="1000"])', { lead: 0.6, scroll: false });
    await s.secs(1.6);
    await s.tap('label:has(input[name=person][value=walk])', { lead: 0.6, scroll: false });
    await s.secs(1.8);
    await s.done();
  },

  // the 3D gallery (high quality): RMU cutaway turning, transformer cut, cable layers, substation doors
  async g_rmu() { await gallery('g_rmu', '#/gallery/rmu', '__rmu', async (s, i, n) => {
    const k = Math.min(1, Math.max(0, (i - 60) / 120)), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    await s.page.evaluate(([e]) => { const r = window.__rmu; r.rig.orbit(-0.0045, 0); r.setCut(e * 0.9); }, [e]);
  }, 8.5); },
  async g_tx() { await gallery('g_tx', '#/gallery/tx', '__tx', async (s, i) => {
    const k = Math.min(1, Math.max(0, (i - 45) / 100)), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    await s.page.evaluate(([e]) => { const r = window.__tx; r.rig.orbit(-0.0025, 0); r.setCut(e * 0.85); }, [e]);
  }, 7.5); },
  async g_cable() { await gallery('g_cable', '#/gallery/cable', '__cable', async (s, i) => {
    const k = Math.min(1, Math.max(0, (i - 30) / 120)), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    await s.page.evaluate(([e]) => { const r = window.__cable; r.rig.orbit(0.0012, 0); r.rig.dolly(1.0022); r.rig.pan(0.0012, 0); r.setExplode(e); }, [e]);
  }, 7.5); },
  async g_sub() { await gallery('g_sub', '#/gallery/substation', '__sub', async (s, i) => {
    if (i === 40) await s.page.locator('[data-test=sub-doors]').click();
    await s.page.evaluate(() => { window.__sub.rig.orbit(0.003, 0); });
  }, 8); },

  // field: isolate a section; a wrong step is refused by the interlock, with the reason
  async field() {
    const s = await open('field', { route: '#/field/isolate', vh: 900, settle: 6000, ls: { 'gs.dev.labs': '1', 'gs.q3d': 'high' } });
    await s.page.waitForFunction(() => !!window.__rmu, null, { timeout: 90000 });
    await sleepReal(4000);
    const y = await s.page.evaluate(() => document.querySelector('[data-test=step-goal]').closest('section, .card, div').getBoundingClientRect().top + scrollY - 40);
    await s.page.evaluate((v) => scrollTo(0, v), y); await sleepReal(800);
    await s.manual();
    await s.secs(1.4); s.mark('earth');
    await s.tap('[data-test=op-earth]', { lead: 0.8, scroll: false });
    await s.secs(0.4);
    await s.note('fb', '[data-test=rmu-feedback]');
    await s.secs(3.2); s.mark('open');
    await s.tap('[data-test=op-open]', { lead: 0.7, scroll: false });
    await s.secs(0.9);
    await s.tap('[data-test=op-lockmain]', { lead: 0.7, scroll: false });
    await s.secs(1.0); s.mark('B');
    await s.tap('[data-test=rmu-B]', { lead: 0.6, scroll: false });
    await s.secs(0.5);
    await s.tap('[data-test=fn-r1]', { lead: 0.6, scroll: false });
    await s.secs(0.4);
    await s.tap('[data-test=op-open]', { lead: 0.6, scroll: false });
    await s.secs(0.8);
    await s.tap('[data-test=op-lockmain]', { lead: 0.6, scroll: false });
    await s.secs(2.2);
    await s.done();
  },

  // the phone: the same home on a small screen
  async phone() {
    const s = await open('phone', { route: '#/', vw: 390, vh: 844, dpr: 3, mobile: true, settle: 3000 });
    await s.manual();
    await s.secs(2.5);
    await s.scrollTo(560, 6);
    await s.secs(5.5);
    await s.done();
  },

};

async function gallery(id, route, seam, step, secs) {
  const s = await open(id, { route, settle: 5000, ls: { 'gs.dev.labs': '1', 'gs.q3d': 'high' } });
  await s.page.waitForFunction((k) => !!window[k], seam, { timeout: 90000 });
  await s.page.waitForFunction((k) => window[k].stage.frames > 0, seam, { timeout: 90000 });
  await sleepReal(3000);
  const y = await s.page.evaluate(() => { const e = document.querySelector('.rmu-stage'); const r = e.getBoundingClientRect(); return r.top + scrollY - (720 - r.height) / 2; });
  await s.page.evaluate((v) => scrollTo(0, v), y); await sleepReal(1500);
  await s.manual();
  await s.note('stage', '.rmu-stage');
  await s.frames(Math.round(secs * 30), (i, n) => step(s, i, n));
  await s.done();
}

(async () => {
  const srv = await serve({ '/': path.join(__dirname, '..', '..', 'dist') }, PORT);
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SHOTS);
  for (const id of ids) {
    try { await SHOTS[id](); } catch (e) { console.log(`[${id}] FAILED`, e.message); }
  }
  await closeBrowser(); srv.close();
})();
