// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv|de…|alla] [iphone69|ipad]
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868) och ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap → app/store/iap/granskning.jpg (butiken med köpen)
// En spelare som kommit långt (bana 131, Nattskiftet): 1 bana 45 med en bil på väg ut, 2 turistbussen (bana 30),
// 3 hamnparkeringen, 4 rusningstid, 5 Nattskiftet, 6 bilalbumet, 7 kartan, 8 garaget. Tre språk ritas samtidigt.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IAP = process.argv[2] === 'iap';
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const SPRAK = IAP ? ['en'] : process.argv[2] === 'alla' ? ALLA : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 }, iap: { vp: [414, 736], dpr: 3 } };
const ENHETER = IAP ? ['iap'] : process.argv[3] ? [process.argv[3]] : ['iphone69', 'ipad'];

function spar() {
  const nu = Date.now(), d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const stj = {}; for (let i = 1; i < 131; i++) stj[i] = i % 7 === 3 ? 2 : 3;
  return {
    v: 1, eko: 2, mynt: 12450, bogser: 3, angra: 4, bana: 131, stj,
    gar: { upp: { ...Object.fromEntries(['linjer', 'blommor', 'lyktor', 'automat', 'kiosk', 'laddare', 'tak', 'vimplar', 'palmer', 'fontan', 'bankar'].map((k) => [k, 16])), kaj: 9, pollare: 8, segel: 8, fisk: 7, kran: 6, fyr: 6, slinga: 5, farja: 4 }, t: nu - 3 * 36e5, kassa: 0, hamn: 1 },
    rus: { rek: 38, n: 12, datum: idag }, album: { n: { 'bil-rod': 80, 'bil-bla': 60, 'bil-gul': 52, 'bil-gron': 71, 'bil-orange': 64, 'bil-lila': 50, 'buss-gul': 9, 'buss-bla': 8, 'buss-rod': 12, 'buss-gron': 6, taxi: 31, glass: 34, traktor: 9, tag: 9, turist: 12, skol: 4, jul: 4, brand: 2 }, serier: [], nya: 0 },
    gava: { kort: 5, datum: idag }, svit: { n: 6, datum: idag }, dag: { datum: idag, klar: true, n: 9 }, vecka: { v: 0, klara: 0 },
    kop: { own: {}, tx: [] }, guide: { klar: true, steg: 9 }, nick: 'Zippy Parker 42', skapad: nu - 12 * 864e5,
    speldagar: [idag], sessioner: 30, glada: 40, erbjud: { visad: nu - 5 * 864e5, slut: 0 }, ljud: { musik: false, eff: false },
    skin: 'vanlig', forstaAngra: true, sedd: {},
  };
}

const fel = [];
const srv = await startServer(0), PORT = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
async function gor(lang, enh) {
  const E = ENHET[enh];
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr, hasTouch: true });
  pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/parking.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
  await pg.addInitScript((s) => {
    if (!sessionStorage.getItem('lagd')) { localStorage.setItem('parkering.spar', JSON.stringify(s)); localStorage.setItem('parking.notis', JSON.stringify({ asked: true, on: false })); sessionStorage.setItem('lagd', '1'); }
  }, spar());
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${enh.startsWith('iphone') || IAP ? '&notch=1' : ''}`);
  await pg.waitForFunction(() => window.__G && window.__zon, null, { timeout: 30000 });
  const ev = (f, a) => pg.evaluate(f, a);
  await pg.waitForTimeout(600);
  await ev(() => { while (window.__G.modal) window.__test.stang(); });
  const mapp = IAP ? path.join(ROOT, 'app', 'store', 'iap') : path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  if (IAP) {
    await ev(() => window.__test.till('butik'));
    await pg.waitForTimeout(700); await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
    await pg.close(); return;
  }
  let n = 0;
  const bild = async (vanta = 500) => { await pg.waitForTimeout(vanta); await pg.screenshot({ path: path.join(mapp, `${enh}-${++n}.png`) }); };
  const tryck = async (id) => {
    const p = await ev((id) => { const z = window.__zon(id); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * r.width / v.W, (z.y + z.h / 2) * r.height / v.H]; }, id);
    if (p) await pg.mouse.click(p[0], p[1]);
    return !!p;
  };
  // kör ut de första bilarna i lösningen, och fånga en bil mitt i farten
  const korUt = async (antal, fanga) => {
    const ordning = await ev(() => window.__test.los());
    for (let i = 0; i < Math.min(antal, ordning.length); i++) { await tryck('bil-' + ordning[i]); await pg.waitForTimeout(i === antal - 1 && fanga ? fanga : 700); }
  };
  const stang = () => ev(() => { while (window.__G.modal) window.__test.stang(); });
  // 1 bana 45 i Gamla stan med en bil på väg ut
  await ev(() => window.__test.spela('bana', 45)); await pg.waitForTimeout(500);
  await korUt(3, 230); await bild(0);
  // 2 turistbussen (bossbana 30)
  await ev(() => window.__test.spela('bana', 30)); await pg.waitForTimeout(500);
  await korUt(2); await bild();
  // 3 hamnparkeringen
  await ev(() => { window.__G.hamn = true; window.__test.till('garage'); }); await bild(700);
  // 4 rusningstid: bilar rullar in, 24 är redan ute
  await ev(() => { window.__S.sedd.rad_rus = 1; window.__test.spela('rus'); }); await pg.waitForTimeout(500);
  await ev(() => { const P = window.__spel.P; P.igang = true; P.rus.ut = 24; P.tid = 31; }); await bild(2600);
  // 5 Nattskiftet (bana 128)
  await ev(() => window.__test.spela('bana', 128)); await pg.waitForTimeout(500);
  await korUt(2); await bild(); await stang();
  // 6 bilalbumet
  await ev(() => window.__test.till('start')); await pg.waitForTimeout(300); await ev(() => window.__test.oppna('album')); await bild(700);
  // 7 kartan över Pixelport
  await stang(); await ev(() => window.__test.till('start')); await bild(700);
  // 8 garaget med byggena (iPad: tåget på bana 64, eftersom ett köppris annars syns längst ner i listan)
  if (enh === 'ipad') { await ev(() => window.__test.spela('bana', 64)); await pg.waitForTimeout(500); await korUt(2); await bild(); }
  else { await ev(() => { window.__G.hamn = false; window.__test.till('garage'); }); await bild(700); }
  await pg.close();
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
}
const jobb = SPRAK.flatMap((l) => ENHETER.map((e) => [l, e]));
await Promise.all([0, 1, 2].map(async () => { while (jobb.length) await gor(...jobb.shift()); }));
await br.close(); srv.close();
if (fel.length) { console.log('FEL:\n' + fel.join('\n')); process.exit(1); }
