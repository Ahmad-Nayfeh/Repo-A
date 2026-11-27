// renders the icon SVGs to PNGs with the preinstalled Chromium (no image deps)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const fg = fs.readFileSync(path.join(__dirname, 'icon-foreground.svg'), 'utf8');
const bg = fs.readFileSync(path.join(__dirname, 'icon-background.svg'), 'utf8');
const res = process.argv[2];
const dens = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const shot = async (html, size, out) => { await p.setViewportSize({ width: size, height: size }); await p.setContent(`<html><body style="margin:0;background:transparent">${html}</body></html>`); await p.screenshot({ path: out, omitBackground: true }); };
  const svg = (s, size) => s.replace('<svg ', `<svg width="${size}" height="${size}" `);
  // full icon (legacy + round), crops the 108 adaptive canvas to its central 72
  const full = (size, round) => `<div style="width:${size}px;height:${size}px;overflow:hidden;position:relative;border-radius:${round ? '50%' : '22%'}"><div style="position:absolute;left:${-size / 4}px;top:${-size / 4}px">${svg(bg, size * 1.5)}</div><div style="position:absolute;left:${-size / 4}px;top:${-size / 4}px">${svg(fg, size * 1.5)}</div></div>`;
  for (const [d, k] of Object.entries(dens)) {
    const dir = path.join(res, `mipmap-${d}`); fs.mkdirSync(dir, { recursive: true });
    await shot(full(48 * k, false), 48 * k, path.join(dir, 'ic_launcher.png'));
    await shot(full(48 * k, true), 48 * k, path.join(dir, 'ic_launcher_round.png'));
    await shot(svg(fg, 108 * k), 108 * k, path.join(dir, 'ic_launcher_foreground.png'));
    await shot(svg(bg, 108 * k), 108 * k, path.join(dir, 'ic_launcher_background.png'));
  }
  await shot(full(512, false), 512, path.join(__dirname, 'icon-512.png'));
  await b.close();
})();
