// Bilder av tillstånden från hamnen och albumet: node tools/nytt7.mjs [språk] [bredd höjd] → shots/nytt7-<språk>.png (ett ark)
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import { execFileSync } from 'node:child_process'; import fs from 'node:fs';
const lang = process.argv[2] || 'sv', W = +(process.argv[3] || 390), H = +(process.argv[4] || 844);
const srv = await startServer(0), br = await chromium.launch({ args: ['--use-angle=d3d11'] }), fel = [], filer = [];
const idag = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
async function sida(o = {}) {
  const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  pg.on('pageerror', (e) => fel.push(e.message + (e.stack || '').split('\n')[1])); await pg.route(/8bitcat\.io/, (r) => r.fulfill({ status: 503, body: '' }));
  const b = o.bana || 47, stj = {}; for (let i = 1; i < b; i++) stj[i] = 3;
  const spar = { v: 1, eko: 2, mynt: 1450, bogser: 0, angra: 3, bana: b, stj, gar: { upp: b > 5 ? { linjer: 6, blommor: 4, lyktor: 3 } : {}, t: Date.now() - 36e5, kassa: 0 }, gava: { kort: 5, datum: idag() }, svit: { n: 5, datum: '2026-01-01' }, dag: { datum: '', klar: false, n: 3 }, vecka: { v: 0, klara: 0 }, kop: { own: {}, tx: [] }, guide: { klar: true, steg: 6 }, nick: 'P', skapad: 1, speldagar: [], sessioner: 1, erbjud: { visad: 1, slut: 0 }, ljud: { musik: false, eff: false }, skin: 'vanlig', forstaAngra: true, sedd: {}, ...o.spar };
  await pg.addInitScript((s) => { localStorage.setItem('parking.notis', '{"asked":true,"on":false}'); localStorage.setItem('parkering.spar', s); }, JSON.stringify(spar));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/?lang=${lang}&notch=1&testkop=1`); await pg.waitForFunction(() => window.__G && window.__zon); await pg.waitForTimeout(500); return pg;
}
const bild = async (pg, namn, v = 0) => { if (v) await pg.waitForTimeout(v); const f = `shots/nytt7-${lang}-${namn}.png`; await pg.screenshot({ path: f }); filer.push([namn, f]); };
const klara = (pg, krock = 0) => pg.evaluate((k) => { const P = window.__spel.P; P.B.krock = k; for (const f of P.B.fordon) f.ute = true; P.slutT = 1; }, krock);
const klick = (pg, id) => pg.evaluate((id) => { const z = window.__zon(id), c = document.getElementById('spel'), r = c.getBoundingClientRect(); const e = { bubbles: true, clientX: r.left + (z.x + z.w / 2) * 2, clientY: r.top + (z.y + z.h / 2) * 2 }; c.dispatchEvent(new PointerEvent('pointerdown', e)); c.dispatchEvent(new PointerEvent('pointerup', e)); }, id);
const FULL = Object.fromEntries(['linjer', 'blommor', 'lyktor', 'automat', 'kiosk', 'laddare', 'tak', 'vimplar', 'palmer', 'fontan', 'bankar', 'cafe', 'stuga'].map((k) => [k, 16]));
const hamn = (n) => Object.fromEntries(['kaj', 'pollare', 'segel', 'fisk', 'kran', 'fyr', 'slinga', 'farja'].map((k) => [k, n]));
const gar = (upp, o = {}) => ({ upp, t: Date.now() - 36e5, kassa: 0, ...o });
const ALB = { n: { 'bil-rod': 80, 'bil-bla': 20, 'bil-gul': 24, 'bil-gron': 36, 'bil-orange': 47, 'bil-lila': 59, 'buss-gul': 3, 'buss-bla': 6, 'buss-rod': 2, taxi: 12, veteran: 1, glass: 20, traktor: 3, tag: 5, turist: 8, skol: 4, husvagn: 4, sop: 4, truck: 4, brand: 1, jul: 4 }, serier: [], nya: 2 };
const D = [
  async () => { const pg = await sida({ bana: 70, spar: { mynt: 9000, gar: gar({ linjer: 16 }) } }); await pg.evaluate(() => window.__test.till('garage')); await bild(pg, 'garage-last', 400); await klick(pg, 'kop-tomt'); await bild(pg, 'garage-last-tryck', 200); await pg.close(); },
  async () => { const pg = await sida({ bana: 201, spar: { mynt: 9000, gar: gar(FULL) } }); await pg.evaluate(() => window.__test.till('garage')); await bild(pg, 'garage-redo', 400); await klick(pg, 'kop-tomt'); await bild(pg, 'hamn-ny', 400); await klick(pg, 'upp-kaj'); await bild(pg, 'hamn-bygg', 700); await pg.waitForTimeout(1600); await klick(pg, 'byt-tomt'); await bild(pg, 'garage-ater', 300); await pg.close(); },
  ...[1, 4, 8].map((n) => async () => { const pg = await sida({ bana: 201, spar: { mynt: 90000, gar: gar({ ...FULL, ...hamn(n) }, { hamn: 1 }) } }); await pg.evaluate(() => window.__test.till('garage')); await pg.waitForTimeout(200); await klick(pg, 'byt-tomt'); await bild(pg, 'hamn-' + n, 400); if (n === 8) { await pg.evaluate(() => { window.__G.rull = 999; }); await bild(pg, 'hamn-rull', 300); } await pg.close(); }),
  async () => { const pg = await sida({ bana: 47, spar: { album: ALB } }); await bild(pg, 'karta', 300); await klick(pg, 'album'); await bild(pg, 'album-1', 400); await pg.evaluate(() => { window.__G.rull = 999; }); await bild(pg, 'album-2', 300); await pg.close(); },
  async () => { const pg = await sida({ bana: 47, spar: { album: { n: { 'bil-rod': 7, 'bil-bla': 15, 'bil-gul': 23, 'bil-gron': 35, 'bil-orange': 47, 'bil-lila': 59 }, serier: [], nya: 0 } } }); await pg.evaluate(() => window.__test.spela('bana', 47)); await pg.waitForTimeout(300); await klara(pg, 1); await bild(pg, 'klar-marke', 2600); await klick(pg, 'res-album'); await bild(pg, 'klar-album', 300); await klick(pg, 'stang'); await bild(pg, 'klar-ater', 300); await pg.close(); },
  async () => { const pg = await sida({ bana: 47, spar: { album: { n: { 'bil-rod': 8, 'bil-bla': 16, 'bil-gul': 24, 'bil-gron': 36, 'bil-orange': 48, 'bil-lila': 58 }, serier: [], nya: 0 } } }); await pg.evaluate(() => { window.__test.spela('bana', 47); for (const f of window.__spel.P.B.fordon) if (f.typ === 'bil') f.farg = 'lila'; }); await pg.waitForTimeout(300); await klara(pg, 0); await bild(pg, 'klar-serie', 2600); await pg.close(); },
  async () => { const pg = await sida({ bana: 47, spar: { album: { n: { 'bil-rod': 7 }, serier: [], nya: 0 } } }); await pg.evaluate(() => { window.__test.spela('rus'); const P = window.__spel.P; P.igang = true; P.rus.ut = 31; P.rus.bilar.push({ typ: 'bil', farg: 'rod' }); P.tid = 74.9; }); await bild(pg, 'rus-marke', 1800); await pg.evaluate(() => window.__test.oppna('flerspel')); await bild(pg, 'flerspel', 500); await pg.close(); },
];
for (let i = 0; i < D.length; i += 4) await Promise.all(D.slice(i, i + 4).map((f) => f().catch((e) => fel.push(e.message))));
await br.close(); srv.close();
execFileSync('python', ['-c', `
import sys
from PIL import Image,ImageDraw
F=[a.split('=') for a in sys.argv[2:]]; n=6; w,h=${W},${H}
A=Image.new('RGB',(n*w,((len(F)+n-1)//n)*(h+16)),'white'); d=ImageDraw.Draw(A)
for i,(k,f) in enumerate(F): x,y=(i%n)*w,(i//n)*(h+16); A.paste(Image.open(f).convert('RGB'),(x,y+16)); d.text((x+4,y+2),k,fill='black')
A.save(sys.argv[1])`, `shots/nytt7-${lang}.png`, ...filer.map(([k, f]) => `${k}=${f}`)]);
console.log(fel.length ? 'FEL ' + fel.join('\n') : 'Inga fel', filer.length, 'bilder'); process.exit(fel.length ? 1 : 0);
