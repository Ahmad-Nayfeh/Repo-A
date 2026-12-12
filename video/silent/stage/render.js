// Deterministic compositor: render(t) sets every element from the time t alone (no CSS transitions), so the
// recorder can draw frame N at any speed. Content and timing live in edl.js.
'use strict';
const $ = (s) => document.querySelector(s);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (t, a, b) => (b === a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a)));
const inOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const outC = (k) => 1 - Math.pow(1 - k, 3);
const outQ = (k) => 1 - Math.pow(1 - k, 4);
const mix = (a, b, k) => a + (b - a) * k;
const FPS = 30;
const show = (el, o) => { el.style.opacity = o; el.style.visibility = o > 0.001 ? 'visible' : 'hidden'; };

// ---------- text: words animate one by one; ‹…› = an LTR run kept whole (numbers with units), *…* = amber, ^…^ = cyan
function tokens(str) {
  const out = []; let i = 0, cur = '';
  const push = () => { if (cur.trim()) out.push(cur.trim()); cur = ''; };
  while (i < str.length) {
    const c = str[i];
    if (c === '‹') {
      const pre = cur; cur = '';
      const j = str.indexOf('›', i); let k = j + 1, post = '';
      while (k < str.length && str[k] !== ' ') post += str[k++];
      out.push({ pre: pre.trim(), ltr: str.slice(i + 1, j), post }); i = k; continue;
    }
    if (c === ' ') { push(); i++; continue; }
    cur += c; i++;
  }
  push();
  return out;
}
function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function wordHtml(tok) {
  if (typeof tok === 'object') return `<span class="w">${esc(tok.pre)}<bdi class="ltr" dir="ltr">${esc(tok.ltr).replace(/ /g, '&#8239;')}</bdi>${esc(tok.post)}</span>`;
  let cls = '', s = tok;
  const m = s.match(/^([«(]*)\*(.+)\*([»).،:…؟!]*)$/) || s.match(/^([«(]*)\^(.+)\^([»).،:…؟!]*)$/);
  if (m) { cls = s.includes('^') ? 'cy' : 'hl'; s = m[1] + `<span class="${cls}">${esc(m[2])}</span>` + m[3]; return `<span class="w">${s}</span>`; }
  return `<span class="w">${esc(s).replace(/\*/g, '')}</span>`;
}
function setWords(el, str) {
  if (el.__str === str) return el.__ws;
  el.__str = str;
  el.innerHTML = tokens(str).map(wordHtml).join(' ');
  el.__ws = [...el.querySelectorAll('.w')];
  return el.__ws;
}
/** word-by-word entrance starting at t0 (per-word delay `gap`), whole-line exit ending at t1 */
function animWords(ws, t, t0, gap = 0.07, d = 0.6, rise = 24) {
  ws.forEach((w, i) => {
    const k = outQ(lin(t, t0 + i * gap, t0 + i * gap + d));
    w.style.opacity = k; w.style.transform = `translateY(${(1 - k) * rise}px)`;
    w.style.filter = k < 1 ? `blur(${(1 - k) * 6}px)` : 'none';
  });
}

// ---------- logo (the app icon)
const LOGO = '<defs><radialGradient id="lg" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#1b2638"/><stop offset="1" stop-color="#080c13"/></radialGradient><linearGradient id="la" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#f09a1a"/></linearGradient></defs><rect x="18" y="18" width="72" height="72" rx="16" fill="url(#lg)" stroke="rgba(255,255,255,.12)" stroke-width=".6"/><path d="M54 30a24 24 0 1 1-20.8 12" fill="none" stroke="url(#la)" stroke-width="5.5" stroke-linecap="round"/><circle cx="33.2" cy="42" r="3.6" fill="#080c13" stroke="url(#la)" stroke-width="2.4"/><path d="M58.5 36 43 57h9.5l-4 15L64 50.5h-9.8z" fill="url(#la)"/>';
document.querySelectorAll('svg.logo').forEach((s) => { s.innerHTML = LOGO; });

// ---------- hook: a night district fed by one cable under the street
const HOOK = { fx: 1180, faultT: 2.6, offT: 3.0 };
const hook = { wins: [], lamps: [] };
(function buildHook() {
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const svg = $('#hook'); const NS = 'http://www.w3.org/2000/svg';
  let h = `<defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05080f"/><stop offset=".75" stop-color="#0d1526"/><stop offset="1" stop-color="#16203a"/></linearGradient>
    <linearGradient id="soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d121c"/><stop offset="1" stop-color="#070a10"/></linearGradient>
    <filter id="glow" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
    <radialGradient id="spark"><stop offset="0" stop-color="#fff3d6"/><stop offset=".35" stop-color="#ffb347"/><stop offset="1" stop-color="#ff6a3d" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1920" height="830" fill="url(#sky)"/>`;
  for (let i = 0; i < 90; i++) h += `<circle cx="${(rnd() * 1920).toFixed(0)}" cy="${(rnd() * 420).toFixed(0)}" r="${(rnd() * 1.4 + .4).toFixed(1)}" fill="#cfe0ff" opacity="${(rnd() * .35 + .1).toFixed(2)}"/>`;
  // far skyline
  let x = -20; while (x < 1940) { const w = 70 + rnd() * 120, hh = 120 + rnd() * 200; h += `<rect x="${x.toFixed(0)}" y="${(820 - hh).toFixed(0)}" width="${w.toFixed(0)}" height="${hh.toFixed(0)}" fill="#0c1220"/>`; x += w + 4; }
  // near buildings with windows
  h += '<g id="hkB">';
  x = 10; const wins = [];
  while (x < 1900) {
    const w = 120 + rnd() * 150, hh = 220 + rnd() * 300, y = 820 - hh;
    if (x > 1330 && x < 1480 && !hook.min) { // a minaret
      hook.min = true; h += `<rect x="${x + 40}" y="${820 - 560}" width="34" height="560" fill="#141c2d"/><rect x="${x + 34}" y="${820 - 470}" width="46" height="14" fill="#1a2336"/><path d="M${x + 40} ${820 - 560} q17 -46 34 0z" fill="#141c2d"/><rect x="${x + 55}" y="${820 - 620}" width="4" height="26" fill="#141c2d"/>`;
      x += 130; continue;
    }
    h += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${hh.toFixed(0)}" fill="#121a2b"/><rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="5" fill="#1c2640"/>`;
    for (let yy = y + 26; yy < 800 - 22; yy += 34) for (let xx = x + 16; xx < x + w - 26; xx += 30) {
      if (rnd() < .72) wins.push([xx, yy, rnd()]);
    }
    x += w + 10 + rnd() * 20;
  }
  h += '</g><g id="hkW">';
  for (const [wx, wy, r] of wins) h += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="14" height="18" rx="2" fill="${r < .5 ? '#ffd27a' : r < .8 ? '#ffc35c' : '#ffe1a3'}"/>`;
  h += '</g>';
  // street and lamps
  h += '<rect y="820" width="1920" height="44" fill="#121827"/><rect y="820" width="1920" height="2" fill="#222c42"/>';
  h += '<g id="hkL">';
  for (let lx = 90; lx < 1900; lx += 230) h += `<g data-x="${lx}"><rect x="${lx}" y="760" width="4" height="62" fill="#2a3346"/><rect x="${lx - 14}" y="756" width="22" height="5" rx="2" fill="#2a3346"/><ellipse class="lg" cx="${lx - 6}" cy="768" rx="40" ry="26" fill="#ffcf73" opacity=".22" filter="url(#soft)"/><circle class="lb" cx="${lx - 6}" cy="762" r="4" fill="#ffe2a0"/></g>`;
  h += '</g>';
  // underground: soil, the substation, RMUs, the cable
  h += '<rect y="864" width="1920" height="216" fill="url(#soil)"/>';
  for (let i = 0; i < 40; i++) h += `<circle cx="${(rnd() * 1920).toFixed(0)}" cy="${(880 + rnd() * 190).toFixed(0)}" r="${(rnd() * 2 + 1).toFixed(1)}" fill="#1a2232"/>`;
  h += `<g><rect x="50" y="905" width="150" height="120" rx="10" fill="#1a2335" stroke="#f4b740" stroke-opacity=".6" stroke-width="2"/><circle cx="105" cy="962" r="22" fill="none" stroke="#f4b740" stroke-width="3" opacity=".8"/><circle cx="140" cy="962" r="22" fill="none" stroke="#f4b740" stroke-width="3" opacity=".8"/></g>`;
  for (const rx of [560, 1000, 1440]) h += `<rect x="${rx - 22}" y="792" width="44" height="30" rx="4" fill="#26324a" stroke="#3b4a68"/><rect x="${rx - 2}" y="822" width="4" height="146" fill="#24304a"/>`;
  h += `<path id="hkCg" d="M200 968 H1880" stroke="#3cc0ff" stroke-width="16" opacity=".35" filter="url(#glow)" fill="none"/>`;
  h += `<path id="hkC" d="M200 968 H1880" stroke="#3cc0ff" stroke-width="7" stroke-linecap="round" fill="none"/>`;
  h += `<path id="hkF" d="M200 968 H1880" stroke="#ffffff" stroke-width="2.5" stroke-dasharray="4 30" stroke-linecap="round" fill="none" opacity=".9"/>`;
  h += `<circle id="hkS" cx="${HOOK.fx}" cy="968" r="80" fill="url(#spark)" opacity="0"/>`;
  h += `<circle id="hkX" cx="${HOOK.fx}" cy="968" r="9" fill="#ff5a4e" opacity="0"/>`;
  svg.innerHTML = h;
  hook.wins = [...svg.querySelectorAll('#hkW rect')].map((e) => ({ e, x: +e.getAttribute('x') }));
  hook.lamps = [...svg.querySelectorAll('#hkL g')].map((g) => ({ g, x: +g.dataset.x, lg: g.querySelector('.lg'), lb: g.querySelector('.lb') }));
})();
function renderHook(t, vis) {
  show($('#hook'), vis); show($('#hookText'), vis);
  if (vis <= 0) return;
  const { fx, faultT, offT } = HOOK;
  $('#hook').style.transform = `scale(${1 + 0.05 * inOut(lin(t, 0, 10))})`; $('#hook').style.transformOrigin = '61% 70%';
  $('#hkF').setAttribute('stroke-dashoffset', String(-t * 70));
  const dead = lin(t, faultT + 0.1, faultT + 0.6);
  $('#hkC').setAttribute('stroke', dead < 1 ? `rgb(${mix(60, 74, dead)},${mix(192, 88, dead)},${mix(255, 112, dead)})` : '#4a5870');
  $('#hkCg').setAttribute('opacity', String(.35 * (1 - dead)));
  $('#hkF').setAttribute('opacity', String(.9 * (1 - dead)));
  const sp = lin(t, faultT, faultT + 0.9);
  const sk = sp <= 0 || sp >= 1 ? 0 : Math.sin(sp * Math.PI);
  $('#hkS').setAttribute('opacity', String(sk * 0.95)); $('#hkS').setAttribute('r', String(30 + 70 * outC(sp)));
  $('#hkX').setAttribute('opacity', String(lin(t, faultT + 0.5, faultT + 1.0)));
  for (const w of hook.wins) { const k = lin(t, offT + Math.abs(w.x - fx) / 1500 * 1.3, offT + Math.abs(w.x - fx) / 1500 * 1.3 + 0.25); w.e.setAttribute('opacity', String(mix(1, 0.08, k))); }
  for (const l of hook.lamps) { const k = lin(t, offT + Math.abs(l.x - fx) / 1500 * 1.3, offT + Math.abs(l.x - fx) / 1500 * 1.3 + 0.25); l.lg.setAttribute('opacity', String(.22 * (1 - k))); l.lb.setAttribute('fill', k < .5 ? '#ffe2a0' : '#39445a'); }
  const E = window.EDL.hook;
  animWords(setWords($('#hookText .l1'), E.l1), t, E.l1t, 0.09, 0.7, 26);
  animWords(setWords($('#hookText .l2'), E.l2), t, E.l2t, 0.08, 0.6, 18);
}

// ---------- shots and clips
let SHOTS = {};
const imgs = { A: $('#imA'), B: $('#imB') };
const WIN = { x: 231, y: 216, w: 1458, h: 820 };
function camAt(clip, t) {
  const c = clip.cam, rt = t - clip.t0;
  if (!c || !c.length) return { cx: null, cy: null, z: 1 };
  if (rt <= c[0][0]) return { cx: c[0][1], cy: c[0][2], z: c[0][3] };
  for (let i = 1; i < c.length; i++) if (rt <= c[i][0]) {
    const a = c[i - 1], b = c[i], k = inOut(lin(rt, a[0], b[0]));
    return { cx: mix(a[1], b[1], k), cy: mix(a[2], b[2], k), z: mix(a[3], b[3], k) };
  }
  const l = c[c.length - 1]; return { cx: l[1], cy: l[2], z: l[3] };
}
function frameOf(clip, t) {
  const m = SHOTS[clip.shot];
  const start = typeof clip.from === 'string' ? m.marks[clip.from] : (clip.from || 0);
  const f = start + Math.floor((t - clip.t0) * FPS * (clip.rate || 1) + 1e-6);
  return clamp(f, 0, m.frames - 1);
}
function xform(clip, t) {
  const m = SHOTS[clip.shot], cam = camAt(clip, t);
  const base = WIN.w / m.vw, s = base * cam.z;
  let cx = cam.cx ?? m.vw / 2, cy = cam.cy ?? m.vh / 2;
  const hw = WIN.w / 2 / s, hh = WIN.h / 2 / s;
  cx = clamp(cx, hw, m.vw - hw); cy = clamp(cy, hh, Math.max(hh, m.vh - hh));
  return { s, tx: WIN.w / 2 - cx * s, ty: WIN.h / 2 - cy * s, m };
}
const pad = (n) => String(n).padStart(5, '0');
function renderWindow(t, need) {
  const E = window.EDL, clips = E.clips;
  let i = clips.findIndex((c) => t >= c.t0 && t < c.t0 + c.dur);
  const win = $('#win');
  if (i < 0) { show(win, 0); show($('#touch'), 0); return; }
  const c = clips[i], prev = clips[i - 1];
  const xf = c.xf ?? 0.5;
  const layers = [[c, 1]];
  if (prev && !c.winIn && t < c.t0 + xf && Math.abs(prev.t0 + prev.dur - c.t0) < 0.01) layers.unshift([prev, 1]), layers[1][1] = inOut(lin(t, c.t0, c.t0 + xf));
  // window entrance/exit
  const kin = c.winIn ? outC(lin(t, c.t0, c.t0 + 0.7)) : 1, kout = c.winOut ? 1 - inOut(lin(t, c.t0 + c.dur - 0.6, c.t0 + c.dur)) : 1;
  const k = Math.min(kin, kout);
  show(win, k); win.style.transform = `translateY(${(1 - k) * 40}px) scale(${mix(0.965, 1, k)})`;
  // images: slot by clip index parity
  const used = new Set();
  for (const [cl, o] of layers) {
    const idx = clips.indexOf(cl), slot = idx % 2 ? 'B' : 'A'; used.add(slot);
    const im = imgs[slot], f = frameOf(cl, t), x = xform(cl, t);
    const src = `/shots/${cl.shot}/f${pad(f)}.jpg`;
    if (im.__src !== src) { im.__src = src; im.src = src; need.push(im); }
    im.style.width = `${x.m.vw}px`; im.style.height = `${x.m.vh}px`;
    im.style.transform = `translate(${x.tx.toFixed(2)}px, ${x.ty.toFixed(2)}px) scale(${x.s.toFixed(5)})`;
    im.style.zIndex = cl === c ? 2 : 1; show(im, cl === c ? o : 1);
  }
  for (const s of ['A', 'B']) if (!used.has(s)) show(imgs[s], 0);
  // touch indicator (top clip)
  const touch = $('#touch'), m = SHOTS[c.shot], f = frameOf(c, t), x = xform(c, t);
  const tp = (m.taps || []).find((p) => f >= p.f - 18 && f <= p.f + 15 && !(c.noTaps || []).includes(p.f));
  if (!tp || layers.length > 1 && layers[1][1] < 1) { show(touch, 0); return; }
  const ph = (f - tp.f + ((t - c.t0) * FPS * (c.rate || 1) % 1)) / FPS; // seconds from the click
  const appear = outC(lin(ph, -0.6, -0.3)), gone = lin(ph, 0.22, 0.5);
  const press = ph < -0.12 ? 1 : ph < 0.02 ? mix(1, 0.8, lin(ph, -0.12, 0.02)) : mix(0.8, 1, lin(ph, 0.02, 0.2));
  show(touch, appear * (1 - gone));
  touch.style.transform = `translate(${(tp.x * x.s + x.tx).toFixed(1)}px, ${(tp.y * x.s + x.ty).toFixed(1)}px)`;
  touch.querySelector('.dot').style.transform = `scale(${(mix(1.35, 1, appear) * press).toFixed(3)})`;
  const r = lin(ph, 0, 0.5);
  const rip = touch.querySelector('.rip'); rip.style.opacity = ph < 0 ? 0 : (1 - r) * 0.9; rip.style.transform = `scale(${mix(1, 2.5, outC(r))})`;
}

// ---------- captions and kicker
function renderCaps(t) {
  const caps = window.EDL.caps;
  const box = $('#capbox');
  let vis = 0;
  for (const slot of ['capA', 'capB']) show($('#' + slot), 0);
  caps.forEach((c, i) => {
    if (t < c.t0 - 0.01 || t > c.t1) return;
    const el = $(i % 2 ? '#capB' : '#capA');
    const ws = setWords(el, c.text);
    if (el.__fit !== c.text) { el.__fit = c.text; el.style.fontSize = ''; el.style.transform = ''; const w = el.scrollWidth; el.style.fontSize = w > WIN.w ? `${Math.floor(64 * WIN.w / w)}px` : ''; }
    animWords(ws, t, c.t0, 0.065, 0.6, 22);
    const out = inOut(lin(t, c.t1 - 0.35, c.t1));
    show(el, 1 - out); el.style.transform = `translateY(${-out * 14}px)`;
    vis = 1;
  });
  // kicker
  const kk = window.EDL.kicks.find((k) => t >= k.t0 && t <= k.t1);
  const kick = $('#kick');
  if (!kk) { show(kick, 0); } else {
    if (kick.__s !== kk.text) { kick.__s = kk.text; kick.querySelector('span').textContent = kk.text; }
    const a = outC(lin(t, kk.t0, kk.t0 + 0.5)) * (1 - inOut(lin(t, kk.t1 - 0.4, kk.t1)));
    show(kick, a); kick.style.transform = `translateX(${(1 - a) * 30}px)`;
  }
  show(box, 1);
}

// ---------- brand, section cards, close
function renderBrand(t) {
  const B = window.EDL.brand, el = $('#brand');
  const vis = lin(t, B.t0, B.t0 + 0.3) * (1 - inOut(lin(t, B.t1 - 0.7, B.t1)));
  show(el, vis); if (vis <= 0) return;
  const lift = inOut(lin(t, B.t1 - 0.7, B.t1));
  el.style.transform = `translateY(${-lift * 60}px)`;
  const lk = outQ(lin(t, B.t0, B.t0 + 0.9));
  el.querySelector('.logo').style.transform = `scale(${mix(0.7, 1, lk)}) rotate(${(1 - lk) * -20}deg)`; el.querySelector('.logo').style.opacity = lk;
  const hk = outQ(lin(t, B.t0 + 0.35, B.t0 + 1.2));
  const h1 = el.querySelector('h1'); h1.style.opacity = hk; h1.style.transform = `translateY(${(1 - hk) * 30}px)`; h1.style.filter = hk < 1 ? `blur(${(1 - hk) * 10}px)` : 'none';
  const lt = outC(lin(t, B.t0 + 0.9, B.t0 + 1.7)); const la = el.querySelector('.latin'); la.style.opacity = lt; la.style.letterSpacing = `${mix(0.9, 0.5, lt)}em`;
  animWords(setWords(el.querySelector('.promise'), B.promise), t, B.t0 + 1.7, 0.09, 0.7, 20);
}
function renderCard(t) {
  const cd = window.EDL.cards.find((c) => t >= c.t0 && t <= c.t1), el = $('#card');
  if (!cd) { show(el, 0); return; }
  if (el.__c !== cd) { el.__c = cd; el.querySelector('.num').textContent = cd.num; }
  const a = lin(t, cd.t0, cd.t0 + 0.4) * (1 - inOut(lin(t, cd.t1 - 0.45, cd.t1)));
  show(el, a);
  const nk = outC(lin(t, cd.t0, cd.t0 + 0.6)); el.querySelector('.num').style.opacity = nk; el.querySelector('.num').style.letterSpacing = `${mix(0.5, 0.1, nk)}em`;
  animWords(setWords(el.querySelector('.t'), cd.title), t, cd.t0 + 0.1, 0.08, 0.6, 30);
  animWords(setWords(el.querySelector('.s'), cd.sub), t, cd.t0 + 0.45, 0.06, 0.6, 16);
  el.style.transform = `scale(${mix(1, 1.03, lin(t, cd.t0, cd.t1))})`;
}
function renderClose(t, need) {
  const C = window.EDL.close, el = $('#close');
  const vis = lin(t, C.t0, C.t0 + 0.5);
  show(el, vis); if (vis <= 0) return;
  const pk = outQ(lin(t, C.t0, C.t0 + 1.1));
  const ph = el.querySelector('.phone'); ph.style.opacity = pk; ph.style.transform = `translateY(${(1 - pk) * 80 - lin(t, C.t0, C.t0 + 14) * 16}px) rotate(${mix(-4, -2, pk)}deg)`;
  const im = $('#phoneImg'); const f = clamp(Math.floor((t - C.t0) * FPS), 0, (SHOTS.phone?.frames || 1) - 1); const src = `/shots/phone/f${pad(f)}.jpg`;
  if (im.__src !== src) { im.__src = src; im.src = src; need.push(im); }
  const lk = outQ(lin(t, C.t0 + 0.2, C.t0 + 1.0)); const lg = el.querySelector('.logo'); lg.style.opacity = lk; lg.style.transform = `scale(${mix(.8, 1, lk)})`;
  const hk = outQ(lin(t, C.t0 + 0.4, C.t0 + 1.2)); const h2 = el.querySelector('h2'); h2.style.opacity = hk; h2.style.transform = `translateY(${(1 - hk) * 24}px)`;
  const chips = el.querySelector('.chips');
  if (!chips.children.length) chips.innerHTML = C.chips.map((c) => `<span class="chip">${c}</span>`).join('');
  [...chips.children].forEach((c, i) => { const k = outQ(lin(t, C.t0 + 1.1 + i * 0.28, C.t0 + 1.7 + i * 0.28)); c.style.opacity = k; c.style.transform = `translateY(${(1 - k) * 18}px) scale(${mix(.94, 1, k)})`; });
  const uk = outQ(lin(t, C.t0 + 2.6, C.t0 + 3.4)); const u = el.querySelector('.url'); u.style.opacity = uk; u.style.transform = `translateY(${(1 - uk) * 24}px)`;
}

// ---------- one frame
window.init = (metas) => { SHOTS = metas; };
window.render = async (t) => {
  const E = window.EDL, need = [];
  const bg = $('#bg'); bg.style.transform = `translate(${Math.sin(t * 0.07) * 50}px, ${Math.cos(t * 0.05) * 35}px)`;
  const hv = 1 - inOut(lin(t, E.hook.t1 - 0.8, E.hook.t1));
  renderHook(t, t < E.hook.t1 ? hv : 0);
  renderBrand(t); renderCard(t);
  renderWindow(t, need);
  renderCaps(t);
  renderClose(t, need);
  const fade = Math.max(1 - lin(t, 0, 0.9), lin(t, E.dur - 1.0, E.dur));
  show($('#fade'), fade);
  await Promise.all(need.map((im) => im.decode().catch(() => {})));
  return need.length;
};
