// Ark med veckans fordon i alla storlekar och riktningar: node tools/fordonark.mjs → shots/fordonark.png
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const ROT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), M = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const s = http.createServer((q, r) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': M[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((k) => s.listen(0, '127.0.0.1', k));
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 1000 } }); p.on('pageerror', (e) => console.log('FEL', e.message));
await p.goto(`http://127.0.0.1:${s.address().port}/?lang=en`); await p.waitForTimeout(800);
await p.evaluate(async () => {
  const { fordonBild } = await import('./js/gfx/fordon.js'); const c = document.createElement('canvas'); c.width = 430; c.height = 330; const g = c.getContext('2d'); g.fillStyle = '#7e7470'; g.fillRect(0, 0, 430, 330);
  const T = ['buss', 'brand', 'skol', 'husvagn', 'sop', 'truck']; let x = 4;
  T.forEach((typ, i) => { const f = (dir, farg = 'bla') => ({ typ, farg, len: 3, dir, id: 0 }); g.drawImage(fordonBild(f(0), 36), 4 + i * 40, 4); g.drawImage(fordonBild(f(2, 'rod'), 27), 4 + i * 40, 118); g.drawImage(fordonBild(f(1), 27), 4 + (i % 3) * 86, 206 + Math.floor(i / 3) * 32); g.drawImage(fordonBild(f(3, 'gron'), 23), 250 + (i % 2) * 74, 4 + Math.floor(i / 2) * 28); g.drawImage(fordonBild(f(0), 16), 250 + i * 20, 100); g.drawImage(fordonBild(f(0), 23), 250 + i * 26, 160); });
  c.style.cssText = 'position:fixed;left:0;top:0;width:1290px;image-rendering:pixelated;z-index:99999'; document.body.appendChild(c);
});
await p.screenshot({ path: path.join(ROT, 'shots', 'fordonark.png') }); await b.close(); s.close();
