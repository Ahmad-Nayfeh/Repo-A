// Virtual clock, injected before the app's own scripts (Playwright addInitScript).
// Mode "auto": virtual time follows real time (the page loads and behaves normally).
// Mode "manual" (__vc.manual()): time stands still and moves only by __vc.advance(ms), which runs due timers,
// the requestAnimationFrame callbacks and every Web Animation (CSS transitions/animations) by exactly that amount.
// This lets the recorder draw a page frame by frame at a fixed 30 fps however slow each frame is to render.
(() => {
  if (window.__vc) return;
  const rPerf = performance.now.bind(performance);
  const rSetTimeout = window.setTimeout.bind(window), rSetInterval = window.setInterval.bind(window), rClearInterval = window.clearInterval.bind(window);
  const RDate = Date;
  const perf0 = rPerf(), date0 = RDate.now();
  let vt = perf0, manual = false, lastReal = perf0;
  const timers = new Map(); let nextId = 1;
  let rafs = new Map(); let rafId = 1;
  const seen = new WeakSet();
  const now = () => vt;
  performance.now = now;
  class VDate extends RDate {
    constructor(...a) { if (a.length) super(...a); else super(date0 + (vt - perf0)); }
    static now() { return Math.round(date0 + (vt - perf0)); }
  }
  window.Date = VDate;
  window.setTimeout = (fn, ms = 0, ...args) => { const id = nextId++; timers.set(id, { due: vt + Math.max(0, +ms || 0), fn, args, every: 0 }); return id; };
  window.setInterval = (fn, ms = 0, ...args) => { const id = nextId++; const e = Math.max(1, +ms || 0); timers.set(id, { due: vt + e, fn, args, every: e }); return id; };
  window.clearTimeout = window.clearInterval = (id) => { timers.delete(id); };
  window.requestAnimationFrame = (cb) => { const id = rafId++; rafs.set(id, cb); return id; };
  window.cancelAnimationFrame = (id) => { rafs.delete(id); };
  window.requestIdleCallback = (cb) => window.setTimeout(() => cb({ didTimeout: false, timeRemaining: () => 10 }), 1);
  window.cancelIdleCallback = (id) => window.clearTimeout(id);
  const call = (fn, args) => { try { typeof fn === 'function' ? fn(...args) : (0, eval)(String(fn)); } catch (e) { console.error(e); } };
  function runTimers(target) {
    for (let guard = 0; guard < 10000; guard++) {
      let best = null, bid = 0;
      for (const [id, t] of timers) if (t.due <= target && (!best || t.due < best.due)) { best = t; bid = id; }
      if (!best) break;
      if (best.due > vt) vt = best.due;
      if (best.every) best.due += best.every; else timers.delete(bid);
      call(best.fn, best.args);
    }
  }
  function runRaf() { const list = rafs; rafs = new Map(); for (const cb of list.values()) call(cb, [vt]); }
  function stepAnimations(dt) {
    let list = [];
    try { list = document.getAnimations(); } catch { return; }
    for (const a of list) {
      if (!seen.has(a)) { seen.add(a); try { a.pause(); a.currentTime = 0; } catch {} continue; }
      try { a.currentTime = (a.currentTime || 0) + dt; } catch {}
    }
  }
  // auto mode: a real-time pump
  rSetInterval(() => {
    if (manual) return;
    const r = rPerf(), d = r - lastReal; lastReal = r;
    const target = vt + d;
    runTimers(target); vt = target; runRaf();
  }, 16);
  window.__vc = {
    now,
    get manual() { return manual; },
    manual() { manual = true; for (const a of document.getAnimations()) { seen.add(a); try { a.pause(); } catch {} } },
    auto() { manual = false; lastReal = rPerf(); for (const a of document.getAnimations()) { try { a.play(); } catch {} } },
    advance(ms) {
      const target = vt + ms;
      runTimers(target); vt = target;
      runRaf();
      runTimers(vt);
      stepAnimations(ms);
      return vt;
    },
    pending() { return { timers: timers.size, rafs: rafs.size }; },
  };
})();
