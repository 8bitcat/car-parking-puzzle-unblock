// Bildremsor med pausad klocka: node tools/film.mjs → shots/film-<scen>.png (var tredje bild, 30 bilder/s)
import { chromium } from 'playwright'; import { startServer } from './serve.mjs'; import { execFileSync } from 'node:child_process'; import fs from 'node:fs';
const srv = await startServer(0), br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const S = {
  tag: { bana: 165, fore: () => { window.__spel.P.B.tag.efter = 1; }, bil: () => window.__test.los()[0], n: 14, steg: 4 },
  svang: { bana: 4, bil: () => window.__spel.P.B.fordon.find((f) => f.dir === 2 && window.__test.los().includes(f.id)).id, n: 14, steg: 3 },
  bom: { bana: 47, bil: () => { const P = window.__spel.P.B, f = P.fordon.find((q) => P.bommar.some((b) => b.farg === q.farg)); P.fordon.forEach((q) => { if (q !== f) q.ute = true; }); P.bommar.push({ x: 0, y: 0, farg: f.farg, oppen: false }); return f.id; }, n: 10, steg: 2 },
};
await Promise.all(Object.entries(S).map(async ([namn, o]) => {
  const pg = await br.newPage({ viewport: { width: 390, height: 844 } }); await pg.clock.install(); await pg.route(/8bitcat\.io/, (r) => r.fulfill({ status: 503, body: '' }));
  await pg.addInitScript((b) => localStorage.setItem('parkering.spar', JSON.stringify({ v: 1, eko: 2, mynt: 100, bana: b, bogser: 1, angra: 1, stj: {}, guide: { klar: true, steg: 6 }, sedd: { prov: 1, rad_bom: 1, rad_tag: 1, rad_glass: 1 }, speldagar: [], gava: { kort: 1, datum: '' } })), o.bana);
  await pg.goto(`http://127.0.0.1:${srv.address().port}/?lang=sv&notch=1`); await pg.waitForFunction(() => window.__zon && window.__test); await pg.clock.runFor(300); await pg.clock.pauseAt(new Date(Date.now() + 6e5));
  await pg.evaluate((b) => window.__test.spela('bana', b), o.bana); if (o.fore) await pg.evaluate(o.fore); const id = await pg.evaluate(o.bil); await pg.clock.runFor(60);
  const z = await pg.evaluate((id) => window.__zon('bil-' + id), id); await pg.mouse.click((z.x + z.w / 2) * 2, (z.y + z.h / 2) * 2);
  fs.mkdirSync('shots/film', { recursive: true }); const f = []; for (let i = 0; i < o.n; i++) { await pg.clock.runFor(33 * o.steg); const p = `shots/film/${namn}-${i}.png`; await pg.screenshot({ path: p, clip: { x: 0, y: 130, width: 390, height: 540 } }); f.push(p); }
  execFileSync('python', ['-c', "import sys\nfrom PIL import Image\nF=sys.argv[2:]\nA=Image.new('RGB',(7*200,((len(F)+6)//7)*280))\nfor i,p in enumerate(F): A.paste(Image.open(p).convert('RGB').resize((195,270)),((i%7)*200,(i//7)*280))\nA.save(sys.argv[1])", `shots/film-${namn}.png`, ...f]);
}));
await br.close(); srv.close(); console.log('klart'); process.exit(0);
