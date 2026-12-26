// Bilder av tillstånden från 1.0.5: node tools/nytt.mjs [språk] [bredd höjd] → shots/nytt-<språk>.png (ett ark)
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import { execFileSync } from 'node:child_process';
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
const bild = async (pg, namn, v = 0) => { if (v) await pg.waitForTimeout(v); const f = `shots/nytt-${lang}-${namn}.png`; await pg.screenshot({ path: f }); filer.push([namn, f]); };
const klara = (pg, krock = 0) => pg.evaluate((k) => { const P = window.__spel.P; P.B.krock = k; for (const f of P.B.fordon) f.ute = true; P.slutT = 1; }, krock);
const klick = (pg, id) => pg.evaluate((id) => { const z = window.__zon(id), c = document.getElementById('spel'), r = c.getBoundingClientRect(); const e = { bubbles: true, clientX: r.left + (z.x + z.w / 2) * 2, clientY: r.top + (z.y + z.h / 2) * 2 }; c.dispatchEvent(new PointerEvent('pointerdown', e)); c.dispatchEvent(new PointerEvent('pointerup', e)); }, id);
const D = [
  async () => { const pg = await sida({ spar: { gava: { kort: 5, datum: '' } } }); await bild(pg, 'gava-start'); await klick(pg, 'gava-ta'); await bild(pg, 'gava-flyg', 420); await pg.evaluate(() => window.__test.stang()); await klick(pg, 'gata-4'); await bild(pg, 'karta-last', 700); await pg.evaluate(() => window.__test.oppna('kop', { k: 'nyckel' })); await bild(pg, 'nyckeln', 200); await pg.close(); },
  async () => { const pg = await sida({ spar: { mynt: 60000 } }); await pg.evaluate(() => window.__test.till('garage')); await pg.waitForTimeout(200); await klick(pg, 'upp-lyktor'); await bild(pg, 'bygg-1', 150); await bild(pg, 'bygg-2', 200); await bild(pg, 'bygg-3', 250); await pg.evaluate(() => { window.__G.rull = 999; }); await bild(pg, 'garage-ner', 1800); await pg.close(); },
  async () => { const pg = await sida({}); await pg.evaluate(() => window.__test.spela('bana', 47)); await bild(pg, 'bana47-bom', 300); await klick(pg, 'gusrad'); const id = await pg.evaluate(() => window.__test.fast()); await klick(pg, 'bil-' + id); await bild(pg, 'bonk', 230); await pg.waitForTimeout(700); await klick(pg, 'angra'); await bild(pg, 'angra', 200); await pg.evaluate(() => { window.__spel.P.B.krock = 2; }); await pg.waitForTimeout(400); await klick(pg, 'bil-' + id); await bild(pg, 'lyser', 900); await bild(pg, 'fast', 1100); await pg.close(); },
  async () => { const pg = await sida({ bana: 40 }); await pg.evaluate(() => window.__test.spela('bana', 40)); await klara(pg, 0); await bild(pg, 'nygata', 1700); await klick(pg, 'res-nasta'); await bild(pg, 'las-1', 600); await bild(pg, 'las-2', 550); await bild(pg, 'las-3', 500); await pg.close(); },
  async () => { const pg = await sida({ bana: 12 }); await pg.evaluate(() => window.__test.spela('bana', 12)); await bild(pg, 'prov', 300); await klara(pg, 1); await bild(pg, 'prov-klar', 1500); await pg.evaluate(() => { window.__test.spela('bana', 13); }); await klara(pg, 2); await bild(pg, 'klar-nyckelrad', 2200); await pg.close(); },
  async () => { const pg = await sida({ bana: 1, spar: { guide: { klar: true, steg: 0, hoppad: true }, bogser: 2 } }); await pg.evaluate(() => window.__test.spela('bana', 1)); await klara(pg, 0); await bild(pg, 'hoppad-klar', 1500); await pg.evaluate(() => window.__test.spela('bana', 3)); const id = await pg.evaluate(() => window.__test.fast()); await klick(pg, 'bil-' + id); await bild(pg, 'hoppad-krock', 1000); await pg.close(); },
  async () => { const pg = await sida({ bana: 165 }); await pg.evaluate(() => window.__test.spela('bana', 165)); await pg.waitForTimeout(200); await pg.evaluate(() => { window.__spel.P.B.tag.efter = 1; }); const id = await pg.evaluate(() => window.__test.los()[0]); await klick(pg, 'bil-' + id); await bild(pg, 'tag-1', 180); await bild(pg, 'tag-2', 650); await bild(pg, 'tag-3', 250); await pg.close(); },
];
for (let i = 0; i < D.length; i += 3) await Promise.all(D.slice(i, i + 3).map((f) => f().catch((e) => fel.push(e.message))));
await br.close(); srv.close();
execFileSync('python', ['-c', `
import sys
from PIL import Image,ImageDraw
F=[a.split('=') for a in sys.argv[2:]]; n=7; w,h=${W},${H}
A=Image.new('RGB',(n*w,((len(F)+n-1)//n)*(h+16)),'white'); d=ImageDraw.Draw(A)
for i,(k,f) in enumerate(F): x,y=(i%n)*w,(i//n)*(h+16); A.paste(Image.open(f).convert('RGB'),(x,y+16)); d.text((x+4,y+2),k,fill='black')
A.save(sys.argv[1])`, `shots/nytt-${lang}.png`, ...filer.map(([k, f]) => `${k}=${f}`)]);
console.log(fel.length ? 'FEL ' + fel.join('\n') : 'Inga fel', filer.length, 'bilder'); process.exit(fel.length ? 1 : 0);
