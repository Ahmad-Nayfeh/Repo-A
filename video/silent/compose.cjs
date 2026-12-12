// Composes the explainer from stage/compose.html frame by frame and pipes JPEG frames into ffmpeg (H.264, yuv420p,
// faststart, no audio track). Usage:
//   node compose.cjs                  full video → build/out/tayyar-explainer-ar.mp4
//   node compose.cjs --stills 3,12.5  stills → build/stills/t003.00.jpg …
//   node compose.cjs --range 20 30    a part → build/out/part.mp4
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { chromium } = require('playwright');
const { serve } = require('./lib/serve.cjs');
const ROOT = path.join(__dirname, '..', '..');
const SH = path.join(__dirname, 'build', 'shots');
const PORT = 4393, FPS = 30;

(async () => {
  const args = process.argv.slice(2);
  const srv = await serve({
    '/': path.join(__dirname, 'stage'),
    '/shots/': SH,
    '/fonts/readex/': path.join(ROOT, 'src', 'assets', 'fonts', 'readex-pro'),
    '/fonts/plex/': path.join(ROOT, 'node_modules', '@fontsource', 'ibm-plex-sans-arabic', 'files'),
  }, PORT);
  const metas = {};
  for (const d of fs.readdirSync(SH)) { const f = path.join(SH, d, 'meta.json'); if (fs.existsSync(f)) metas[d] = JSON.parse(fs.readFileSync(f, 'utf8')); }
  const b = await chromium.launch();
  const page = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.log('EXC', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.log('ERR', m.text()); });
  await page.goto(`http://127.0.0.1:${PORT}/compose.html`);
  await page.evaluate((m) => { window.init(m); window.EDL = window.buildEDL(m); }, metas);
  await page.evaluate(() => document.fonts.ready);
  const dur = await page.evaluate(() => window.EDL.dur);
  const cdp = await page.context().newCDPSession(page);
  const shot = async (q = 94) => Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: q, fromSurface: true })).data, 'base64');
  const frame = async (t) => { await page.evaluate((tt) => window.render(tt), t); return shot(); };

  if (args[0] === '--edl') {
    const e = await page.evaluate(() => ({ dur: window.EDL.dur, clips: window.EDL.clips.map((c) => [c.shot, +c.t0.toFixed(2), +(c.t0 + c.dur).toFixed(2)]), cards: window.EDL.cards.map((c) => [c.title, +c.t0.toFixed(2)]), caps: window.EDL.caps.map((c) => [+c.t0.toFixed(2), +c.t1.toFixed(2), c.text]) }));
    console.log(JSON.stringify(e, null, 0).replace(/\],\[/g, '],\n['));
  } else if (args[0] === '--stills') {
    const dir = path.join(__dirname, 'build', 'stills'); fs.mkdirSync(dir, { recursive: true });
    for (const s of args[1].split(',').map(Number)) {
      // warm up: render the second before so word animations and image slots settle exactly as in the video
      for (let k = 6; k >= 1; k--) await page.evaluate((tt) => window.render(tt), Math.max(0, s - k / FPS));
      fs.writeFileSync(path.join(dir, `t${s.toFixed(2).padStart(6, '0')}.jpg`), await frame(s));
    }
    console.log('stills done');
  } else {
    const a = args[0] === '--range' ? +args[1] : 0, z = args[0] === '--range' ? +args[2] : dur;
    const out = path.join(__dirname, 'build', 'out'); fs.mkdirSync(out, { recursive: true });
    const file = path.join(out, args[0] === '--range' ? 'part.mp4' : 'tayyar-explainer-ar.mp4');
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-maxrate', '4M', '-bufsize', '8M', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', '-an', file], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n0 = Math.round(a * FPS), n1 = Math.round(z * FPS), t0 = Date.now();
    for (let n = n0; n < n1; n++) {
      const buf = await frame(n / FPS);
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if (n % 300 === 0) console.log(`frame ${n}/${n1} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r));
    console.log('wrote', file);
  }
  await b.close(); srv.close();
})();
