// Får texterna plats i knapparna på alla språk? node tools/textbredd.mjs   (minsta skärmen 375 punkter = 188 bildpunkter)
// Kör spelet på varje språk i 375 och 440 punkters bredd och läser window.__trangt, som knappa() fyller när en text inte får plats.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const L = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const srv = await startServer(0), br = await chromium.launch({ args: ['--use-angle=d3d11'] }); let n = 0;
async function en(lang, w, h) {
  const pg = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await pg.route(/8bitcat\.io/, (r) => r.fulfill({ status: 503, body: '' }));
  await pg.addInitScript(() => { window.__trangt = {}; const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; const stj = {}; for (let i = 1; i < 47; i++) stj[i] = 3;
    localStorage.setItem('parking.notis', JSON.stringify({ asked: true, on: false }));
    localStorage.setItem('parkering.spar', JSON.stringify({ v: 1, mynt: 12450, bogser: 3, angra: 4, bana: 47, stj, gar: { upp: { linjer: 1 }, t: Date.now() - 36e5, kassa: 0 }, gava: { kort: 5, datum: idag }, svit: { n: 6, datum: idag }, dag: { datum: idag, klar: true, n: 9 }, vecka: { v: 0, klara: 0 }, kop: { own: {}, tx: [] }, guide: { klar: true, steg: 9 }, nick: 'Zippy Parker 42', skapad: Date.now() - 1e9, skin: 'vanlig', sedd: {} })); });
  await pg.goto(`http://127.0.0.1:${srv.address().port}/?lang=${lang}&notch=1`);
  await pg.waitForFunction(() => window.__G && window.__zon, null, { timeout: 30000 });
  await pg.evaluate(() => { while (window.__G.modal) window.__test.stang(); });
  for (const s of ['start', 'garage', 'butik']) { await pg.evaluate((s) => window.__test.till(s), s); await pg.waitForTimeout(150); if (s === 'garage') { await pg.evaluate(() => { window.__G.rull = 999; }); await pg.waitForTimeout(150); } }
  await pg.evaluate(() => window.__test.spela('bana', 47)); await pg.waitForTimeout(200);
  // kortet för veckans fordon byter namn efter årstiden: mät båda (57 bildpunkter brett på minsta skärmen, 53 för texten)
  await pg.evaluate(async () => { const [{ textW }, { T }] = await Promise.all([import('/js/skarm.js'), import('/js/sprak.js')]); for (const k of [['XMAS BUS', 'JULBUSS'], ['FIRE TRUCK', 'BRANDBIL']]) { const s = T(k); if (textW(s) > 53) window.__trangt[k[0]] = [s, textW(s), 53]; } });
  const t = await pg.evaluate(() => window.__trangt); await pg.close();
  for (const [k, v] of Object.entries(t)) { n++; console.log(`${lang} ${w}: ${k} «${v[0]}» ${v[1]} > ${v[2]}`); }
}
const jobb = L.flatMap((l) => [[l, 375, 667], [l, 440, 956]]);
await Promise.all([0, 1, 2, 3, 4].map(async () => { while (jobb.length) await en(...jobb.shift()); }));
await br.close(); srv.close(); console.log(n ? `${n} texter får inte plats` : 'Alla texter får plats'); process.exit(n ? 1 : 0);
