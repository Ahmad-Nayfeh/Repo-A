// Frame-by-frame recorder for the real app (see vclock.js). One "shot" = one page session whose frames are written as
// JPEGs at exactly 30 fps of virtual time, plus meta.json (size, frame count, taps with their positions) for the
// compositor, which draws the touch indicator and the camera moves.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const VCLOCK = fs.readFileSync(path.join(__dirname, 'vclock.js'), 'utf8');
const FPS = 30, DT = 1000 / FPS;

let browser = null;
async function getBrowser() {
  if (!browser) browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  return browser;
}
async function closeBrowser() { if (browser) await browser.close(); browser = null; }

class Shot {
  constructor(id, dir, page, cdp, o) { Object.assign(this, { id, dir, page, cdp, o }); this.n = 0; this.taps = []; this.marks = {}; this.notes = {}; this.t0 = Date.now(); }
  static async open(id, o) {
    const b = await getBrowser();
    const dir = path.join(o.out, id); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const ctx = await b.newContext({ viewport: { width: o.vw ?? 1280, height: o.vh ?? 720 }, deviceScaleFactor: o.dpr ?? 2, isMobile: !!o.mobile, hasTouch: !!o.mobile, serviceWorkers: 'block', locale: 'ar-SA', colorScheme: 'dark', reducedMotion: 'no-preference' });
    const ls = { 'gs.lang': 'ar', 'gs.theme': 'dark', 'gs.motion': 'full', 'gs.mute': '1', 'gs.voice': '0', ...(o.ls || {}) };
    await ctx.addInitScript((ls) => { if (!sessionStorage.getItem('__lsdone')) { localStorage.clear(); for (const [k, v] of Object.entries(ls)) localStorage.setItem(k, v); sessionStorage.setItem('__lsdone', '1'); } }, ls);
    await ctx.addInitScript(VCLOCK);
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.log(`[${id}] EXC`, e.message));
    page.on('console', (m) => { if (m.type() === 'error') console.log(`[${id}] ERR`, m.text().slice(0, 300)); });
    const cdp = await ctx.newCDPSession(page);
    const s = new Shot(id, dir, page, cdp, o);
    await page.goto(o.base + (o.route || ''));
    await page.waitForTimeout(o.settle ?? 2500);
    return s;
  }
  async manual() { await this.page.evaluate(() => window.__vc.manual()); }
  async auto() { await this.page.evaluate(() => window.__vc.auto()); }
  async grab(sc) {
    // the clip is in document coordinates: offset it by the scroll position
    const [sx, sy] = sc || await this.page.evaluate(() => [scrollX, scrollY]);
    const r = await this.cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: this.o.q ?? 90, fromSurface: true, clip: { x: sx, y: sy, width: this.o.vw ?? 1280, height: this.o.vh ?? 720, scale: this.o.dpr ?? 2 } });
    fs.writeFileSync(path.join(this.dir, `f${String(this.n).padStart(5, '0')}.jpg`), Buffer.from(r.data, 'base64'));
    this.n++;
  }
  /** advance one frame of virtual time and capture it; fn(i) runs before each advance */
  async frames(count, fn) {
    for (let i = 0; i < count; i++) {
      if (fn) await fn(i, count);
      const sc = await this.page.evaluate((dt) => { window.__vc.advance(dt); return [scrollX, scrollY]; }, DT);
      if (this.o.realWait) await this.page.waitForTimeout(this.o.realWait);
      await this.grab(sc);
    }
  }
  secs(s, fn) { return this.frames(Math.round(s * FPS), fn); }
  mark(name) { this.marks[name] = this.n; }
  /** remember an element's viewport rect (CSS px) for the compositor's camera */
  async note(name, sel) { const b = await this.rect(sel); this.notes[name] = { x: b.x, y: b.y, w: b.width, h: b.height, f: this.n }; return b; }
  /** type into a field one character every `per` seconds (recorded) */
  async type(sel, text, per = 0.09) {
    const l = this.page.locator(sel).first();
    await l.focus();
    for (const ch of text) { await this.page.keyboard.type(ch); await this.secs(per); }
  }
  async rect(sel) {
    const l = typeof sel === 'string' ? this.page.locator(sel).first() : sel;
    await l.waitFor({ state: 'visible', timeout: 20000 });
    const b = await l.boundingBox();
    return b;
  }
  /** Tap: the indicator travels for `lead` seconds (recorded as frames), then the click happens. */
  async tap(sel, o = {}) {
    const l = typeof sel === 'string' ? this.page.locator(sel).first() : sel;
    await l.waitFor({ state: 'visible', timeout: 20000 });
    if (o.scroll !== false) { await l.scrollIntoViewIfNeeded(); }
    const b = await l.boundingBox();
    const x = b.x + b.width * (o.fx ?? 0.5), y = b.y + b.height * (o.fy ?? 0.5);
    this.taps.push({ f: this.n + Math.round((o.lead ?? 0.6) * FPS), x, y, label: o.label || null });
    await this.secs(o.lead ?? 0.6);
    await this.page.mouse.click(x, y);
    await this.secs(o.after ?? 0.1);
    return { x, y };
  }
  /** Smoothly scroll the document to y (CSS px) over `s` seconds (eased), frame by frame. */
  async scrollTo(y, s = 1.2, el = null) {
    const from = await this.page.evaluate((sel) => sel ? document.querySelector(sel).scrollTop : window.scrollY, el);
    const n = Math.round(s * FPS);
    await this.frames(n, async (i) => {
      const k = (i + 1) / n, e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      await this.page.evaluate(([v, sel]) => { if (sel) document.querySelector(sel).scrollTop = v; else window.scrollTo(0, v); }, [from + (y - from) * e, el]);
    });
  }
  async scrollToEl(sel, offset = 120, s = 1.2) {
    const y = await this.page.evaluate(([sel, off]) => { const e = document.querySelector(sel); return e.getBoundingClientRect().top + window.scrollY - off; }, [sel, offset]);
    await this.scrollTo(Math.max(0, y), s);
  }
  async done() {
    const meta = { id: this.id, frames: this.n, vw: this.o.vw ?? 1280, vh: this.o.vh ?? 720, dpr: this.o.dpr ?? 2, taps: this.taps, marks: this.marks, notes: this.notes };
    fs.writeFileSync(path.join(this.dir, 'meta.json'), JSON.stringify(meta, null, 1));
    console.log(`[${this.id}] ${this.n} frames (${(this.n / FPS).toFixed(1)} s) in ${((Date.now() - this.t0) / 1000).toFixed(0)} s`);
    await this.page.context().close();
  }
}
module.exports = { Shot, getBrowser, closeBrowser, FPS };
