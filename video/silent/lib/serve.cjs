// Tiny static server: mounts { '/prefix/': dir } (longest prefix first).
const http = require('http'), fs = require('fs'), path = require('path');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.glb': 'model/gltf-binary', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.wasm': 'application/wasm', '.ktx2': 'image/ktx2', '.hdr': 'application/octet-stream' };
function serve(mounts, port) {
  const keys = Object.keys(mounts).sort((a, b) => b.length - a.length);
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]);
    const k = keys.find((x) => p.startsWith(x));
    if (!k) { r.writeHead(404); r.end(); return; }
    let f = path.join(mounts[k], p.slice(k.length));
    if (p.endsWith('/')) f = path.join(f, 'index.html');
    fs.readFile(f, (e, d) => {
      if (e) { r.writeHead(404); r.end(); return; }
      r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
      r.end(d);
    });
  });
  return new Promise((res) => srv.listen(port, '127.0.0.1', () => res(srv)));
}
module.exports = { serve };
