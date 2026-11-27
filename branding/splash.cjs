// splash screens: dark background, icon mark and the Arabic + English name, centred (rendered with Chromium)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const res = process.argv[2]; const fg = fs.readFileSync(path.join(__dirname, 'icon-foreground.svg'), 'utf8');
const font = require.resolve('@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-700-normal.woff2', { paths: [path.join(__dirname, '..')] });
const fontL = require.resolve('@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-latin-500-normal.woff2', { paths: [path.join(__dirname, '..')] });
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const files = fs.readdirSync(res).filter((d) => d.startsWith('drawable')).map((d) => path.join(res, d, 'splash.png')).filter((f) => fs.existsSync(f));
  for (const f of files) {
    const buf = fs.readFileSync(f); const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20); const m = Math.min(w, h);
    await p.setViewportSize({ width: w, height: h });
    await p.setContent(`<html><head><style>@font-face{font-family:A;src:url(file://${font})}@font-face{font-family:L;src:url(file://${fontL})}</style></head>
<body style="margin:0;width:${w}px;height:${h}px;background:radial-gradient(circle at 50% 40%,#1b2638,#080c13 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${m * 0.02}px">
${fg.replace('<svg ', `<svg width="${m * 0.42}" height="${m * 0.42}" `)}
<div style="font:700 ${m * 0.085}px A;color:#f4f6fa;margin-top:-${m * 0.06}px">تيّار</div>
<div style="font:500 ${m * 0.032}px L,sans-serif;color:#8b97aa;letter-spacing:.3em">TAYYAR</div></body></html>`, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: f });
  }
  await b.close(); console.log(files.length, 'splash files');
})();
