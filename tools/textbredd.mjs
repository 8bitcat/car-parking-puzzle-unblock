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
  await pg.evaluate(async () => { const [{ textW }, { T }] = await Promise.all([import('/js/skarm.js'), import('/js/sprak.js')]); const { VECKOFORDON } = await import('/js/banor.js'); for (const k of Object.values(VECKOFORDON)) { const s = T(k); if (textW(s) > 53) window.__trangt[k[0]] = [s, textW(s), 53]; } });
  // 1.0.6: rusningstid, kompisbanorna, byggaren och dagens resultat

  await pg.evaluate(() => window.__test.spela('rus')); await pg.waitForTimeout(120);
  await pg.evaluate(() => window.__test.oppna('rusklar', { skal: 'full', ut: 48, krock: 2, mynt: 48, nytt: true, rek: 48 })); await pg.waitForTimeout(80);
  await pg.evaluate(() => window.__test.oppna('rusklar', { skal: 'tid', ut: 48, krock: 2, mynt: 0, nytt: false, rek: 88 })); await pg.waitForTimeout(80);
  await pg.evaluate(() => { localStorage.setItem('parking.jamar', JSON.stringify({ ok: true, in: [{ jam: 'K7MQ2X', namn: 'Sunny Parker 21', tid: null }, { jam: 'ABC234', namn: 'Zippy', krock: 1, tid: 52 }], ut: [{ jam: 'QRS567', till: 'Lucky Honker 90', losta: 0, tid: null }, { jam: 'TUV789', till: null, losta: 3, krock: 0, tid: 33 }] })); });
  for (const m of ['vanner', 'jamar']) { await pg.evaluate((m) => window.__test.oppna(m), m); await pg.waitForTimeout(80); }
  await pg.evaluate(() => { window.__test.byggare.oppna(); window.__test.till('bygg'); }); await pg.waitForTimeout(80);
  await pg.evaluate(() => { const B = window.__test.byggare.banan(), f = (id, x, y, dir) => ({ id, typ: 'bil', len: 2, x, y, dir, farg: 'rod', tva: false, ute: false }); B.fordon.push(f(0, 0, 0, 2)); }); await pg.waitForTimeout(80);
  await pg.evaluate(() => { const T = window.__test; T.till('bygg'); T.oppna('skicka', { bana: '67' }); }); await pg.waitForTimeout(80);
  await pg.evaluate(() => window.__test.oppna('skickad', { jam: 'HJK345', namn: 'Sunny Parker 21' })); await pg.waitForTimeout(80);
  await pg.evaluate(() => { window.__test.spela('jam', 1, { bana: window.__spel.P.B, jam: 'X', namn: 'Sunny Parker 21' }); window.__test.oppna('klar', { stj: 3, mynt: 0, krock: 0, jam: { egen: true } }); }); await pg.waitForTimeout(80);
  await pg.evaluate(() => window.__test.oppna('klar', { stj: 3, mynt: 0, krock: 0, jam: { namn: 'Sunny Parker 21', jam: 'X' } })); await pg.waitForTimeout(80);
  await pg.evaluate(() => { window.__test.spela('dag'); window.__test.oppna('klar', { stj: 2, mynt: 200, krock: 1, dagens: { krock: 1, tid: 44 }, kompisar: [], bild: {} }); }); await pg.waitForTimeout(80);
  // hamnparkeringen och bilalbumet: raderna i listan (bildens bredd − ikon − knapp), beskeden och märkesraden
  await pg.evaluate(async () => { const [{ textW, V }, { T }, D, AL] = await Promise.all(['skarm', 'sprak', 'data', 'album'].map((f) => import(`/js/${f}.js`))); const gw = V.kw - 8, m = (s, plats) => { if (textW(s) > plats) window.__trangt[s] = [s, textW(s), plats]; };
    for (const u of D.HAMN) m(T(u.namn), gw - 88); m(T(['Harbour Lot']), gw - 86); m(T(['Your second car park']), gw - 86); m(T(['Finish builds: {0}/{1}'], 11, 13), gw - 86);
    m(T(['HARBOUR LOT']), V.W - 50); m(T(['HARBOUR']), 80); for (const s of [T(['Build everything that is open first']), T(['The harbour lot is yours!'])]) m(s, V.W - 36);
    const rw = Math.min(200, V.W - 8) - 12; m(T(['Car album {0}/{1}'], 24, 24), rw - 66); m(T(['New sticker!']), rw - 66); m(T(['{0} new stickers!'], 3), rw - 66); for (const s of AL.SERIER) { m(T(['Series full: {0}'], T(s.namn)), rw - 34); m(T(s.namn), rw - 50); } });
  await pg.evaluate(() => window.__test.oppna('album')); await pg.waitForTimeout(80);
  // byggarens tre besked, mätta direkt
  await pg.evaluate(async () => { const [{ textW, V }, { T }] = await Promise.all([import('/js/skarm.js'), import('/js/sprak.js')]); for (const [s, plus] of [[T(['Place at least four vehicles']), 0], [T(['Tap a square to place a car']), 0], [T(['It can be solved!']), 34], [T(['Stuck vehicles: {0}. Tap to turn.'], 12), 0], [T(['The car park is full']), 0], [T(['No jam has that code']), 16], [T(['You have sent 20 jams today']), 16], [T(['How full the car park is']), 0], [T(['Compare with a friend']), 16]]) if (textW(s) + plus > V.W - 6 - (plus === 16 ? 12 : 0)) window.__trangt[s] = [s, textW(s) + plus, V.W - 6]; });
  const t = await pg.evaluate(() => window.__trangt); await pg.close();
  for (const [k, v] of Object.entries(t)) { n++; console.log(`${lang} ${w}: ${k} «${v[0]}» ${v[1]} > ${v[2]}`); }
}
const jobb = L.flatMap((l) => [[l, 375, 667], [l, 440, 956]]);
await Promise.all([0, 1, 2, 3, 4].map(async () => { while (jobb.length) await en(...jobb.shift()); }));
await br.close(); srv.close(); console.log(n ? `${n} texter får inte plats` : 'Alla texter får plats'); process.exit(n ? 1 : 0);
