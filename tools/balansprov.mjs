// Balansens prov: node tools/balansprov.mjs [antal banor]
//  1. alla banor (1–400), dagens stockning och veckans fordon går att lösa med spelets egen lösare
//  2. sparfiler från 1.0.2 förlorar inget: mynt, kassa, stjärnor, gator, svit, köp, och nästa nivå kostar aldrig mer än förr
//  3. skärmarna ritas utan fel med de sparfilerna, högst ett erbjudande per pass, köpta saker levereras
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
import { bana, dagensBana, veckoBana, VECKOFORDON, SISTA, gataFor } from '../js/banor.js';
import { los } from '../js/pussel.js';
import { UPP, myntFor } from '../js/data.js';
const fel = [], koll = (ok, vad) => { if (!ok) fel.push(vad); };
// ---- 1 ----
const TILL = +(process.argv[2] || 400);
let djup = 0;
for (let n = 1; n <= TILL; n++) { const B = bana(n); koll(B && los(B).ok, `bana ${n} går inte att lösa`); if (n > 100 && n <= SISTA) djup += los(B).djup; }
for (let d = 0; d < 60; d++) { const t = new Date(2026, 11, 20 + d), s = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; koll(los(dagensBana(s, 5 + d * 4)).ok, 'dagens ' + s); }
for (let v = 202652; v < 202662; v++) for (let k = 0; k < 5; k++) for (const typ of Object.keys(VECKOFORDON)) koll(los(veckoBana(v, k, typ)).ok, `veckans ${v}/${k}/${typ}`);
console.log(`banor: 1–${TILL}, 60 dagens och 100 veckans lösta, djup i Nattskiftet ${(djup / 100).toFixed(1)}`);
// ---- 2 ----  priserna och avgifterna i 1.0.2
const FORR = { linjer: [[120, 350, 800], 12], blommor: [[250, 600, 1300], 16], lyktor: [[450, 1000, 2200], 22], automat: [[900, 2600], 45], kiosk: [[1800, 4500], 70], laddare: [[3200, 7000], 95], tak: [[6000, 14000], 140] };
for (const [id, [pris]] of Object.entries(FORR)) { const u = UPP.find((q) => q.id === id); pris.forEach((p, i) => koll(u.pris[i] <= p, `${id} nivå ${i + 1}: ${u.pris[i]} mot ${p} förr`)); }
// upplåsningen: sakerna från 1.0.2 öppnas på samma gata som då, de nya på en egen bana och högst en sak per bana
const KRAV = { linjer: 0, blommor: 0, lyktor: 1, automat: 1, kiosk: 2, laddare: 3, tak: 4 };
for (const [id, k] of Object.entries(KRAV)) { const u = UPP.find((q) => q.id === id); koll(!u.bana && u.krav <= k, `${id} öppnas senare än i 1.0.2`); }
{ const b = UPP.filter((u) => !(u.id in KRAV)).map((u) => u.bana); koll(b.length === 6 && b.every((x) => x > 0 && x < SISTA) && new Set(b).size === 6, `de nya sakernas banor ${b}`); }
for (let n = 1; n <= 400; n++) koll(myntFor(n, 3, false) >= 25 + Math.min(60, Math.floor(n * 0.9)), `bana ${n} ger mindre än förr`);
const H = 36e5, nu = Date.now(), dag = (n) => { const d = new Date(nu - n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const full = Object.fromEntries(Object.entries(FORR).map(([k, [p]]) => [k, p.length]));
const spar = (o) => { const b = { v: 1, mynt: 150, bogser: 2, angra: 3, bana: 1, stj: {}, gar: { upp: {}, t: nu, kassa: 0 }, gava: { kort: 0, datum: '' }, svit: { n: 0, datum: '' }, dag: { datum: '', klar: false, n: 0 }, vecka: { v: 0, klara: 0 }, kop: { own: {}, tx: [] }, guide: { klar: true, steg: 6 }, nick: 'Prov 1', skapad: nu, speldagar: [], sessioner: 5, glada: 0, erbjud: { visad: 0, slut: 0 }, ljud: { musik: true, eff: true }, skin: 'vanlig', forstaAngra: false, sedd: {}, ...o }; for (let n = 1; n < b.bana; n++) b.stj[n] = 1 + (n % 3); return b; };
const FILER = {
  mitt_i_guiden: spar({ bana: 2, mynt: 40, guide: { klar: false, steg: 3 }, gar: { upp: { linjer: 1 }, t: nu, kassa: 0 }, sessioner: 1 }),
  borjan: spar({ bana: 7, mynt: 310, svit: { n: 4, datum: dag(5) }, gar: { upp: { linjer: 2, blommor: 1 }, t: nu - 3 * H, kassa: 77 } }),
  fullt_garage: spar({ bana: 85, mynt: 120345, svit: { n: 12, datum: dag(1) }, gar: { upp: { ...full }, t: nu - 20 * H, kassa: 0 }, forstaAngra: true }),
  langt_fram: spar({ bana: 232, mynt: 694025, gar: { upp: { ...full }, t: nu - 8 * H, kassa: 1234 }, kop: { own: { nyckel: true }, tx: ['1'] }, erbjud: { visad: nu - 90 * H, slut: 0 } }),
  allt_kopt: spar({ bana: 45, mynt: 9000, kop: { own: { kung: true, start: true }, tx: ['1', '2'] }, skin: 'vanlig', gar: { upp: { linjer: 3 }, t: nu - H, kassa: 0 } }),
};
const srv = await startServer(0), PORT = srv.address().port, br = await chromium.launch({ args: ['--use-angle=d3d11'] });
async function oppna(fil, extra = '') {
  const cx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true }), pg = await cx.newPage();
  pg.on('pageerror', (e) => { console.log('SIDFEL', e.message); fel.push('SIDFEL ' + e.message); }); pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) fel.push(m.text()); });
  for (const h of ['stats', 'appar', 'parking']) await pg.route(`**/${h}.8bitcat.io/**`, (r) => r.fulfill({ status: 503, body: '' }));
  await pg.addInitScript((s) => { if (s && !localStorage.getItem('parkering.spar')) localStorage.setItem('parkering.spar', s); }, fil ? JSON.stringify(fil) : null);
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch=1&testkop=1${extra}`); await pg.waitForFunction(() => window.__G && window.__zon); return pg;
}
const tryck = async (pg, id) => { for (let i = 0; i < 50; i++) { const p = await pg.evaluate((id) => { const z = window.__zon(id); return z && [(z.x + z.w / 2) * 2, (z.y + z.h / 2) * 2]; }, id); if (p) { await pg.mouse.click(...p); await pg.waitForTimeout(200); return; } await pg.waitForTimeout(80); } throw new Error('hittar inte ' + id); };
fs.mkdirSync('shots', { recursive: true });
for (const [namn, f] of Object.entries(FILER)) {
  const pg = await oppna(f), g = Math.min(4, gataFor(Math.max(1, f.bana - 1))), x2 = f.kop.own.nyckel || f.kop.own.kung ? 2 : 1;
  const t = Object.entries(FORR).reduce((a, [k, [, v]]) => a + (f.gar.upp[k] || 0) * v, 8), forr = Math.floor(f.gar.kassa + Math.min(8, (nu - f.gar.t) / H) * Math.round(t * (1 + 0.25 * g) * x2));
  const S = await pg.evaluate(() => JSON.parse(JSON.stringify(window.__S)));
  koll(S.mynt === f.mynt, `${namn}: mynt ${S.mynt}`); koll(S.gar.kassa >= forr, `${namn}: kassan ${S.gar.kassa} mot ${forr}`); koll(S.bana === f.bana && JSON.stringify(S.stj) === JSON.stringify(f.stj), `${namn}: bana/stjärnor`);
  koll(S.svit.n >= f.svit.n, `${namn}: svit ${S.svit.n}`); koll(JSON.stringify(S.gar.upp) === JSON.stringify(f.gar.upp) && JSON.stringify(S.kop) === JSON.stringify(f.kop) && S.bogser === f.bogser && S.angra === f.angra, `${namn}: garage/köp`);
  await pg.waitForTimeout(500); await pg.screenshot({ path: `shots/spar-${namn}-start.png` });
  if (namn === 'langt_fram') await pg.evaluate(() => { for (const k of ['vimplar', 'palmer', 'fontan', 'bankar', 'cafe', 'stuga']) window.__S.gar.upp[k] = 7; });
  await pg.evaluate(() => { window.__S.guide.klar = true; window.__test.till('garage'); }); await pg.waitForTimeout(400); await pg.screenshot({ path: `shots/spar-${namn}-garage.png` });
  await tryck(pg, 'hamta'); const m = await pg.evaluate(() => window.__S.mynt); koll(m >= f.mynt + forr, `${namn}: efter Hämta ${m}`);
  await pg.reload(); await pg.waitForFunction(() => window.__S); const m2 = await pg.evaluate(() => [window.__S.mynt, window.__S.gar.kassa]); koll(m2[0] === m && m2[1] < 50, `${namn}: betalas två gånger ${m2}`);
  for (const n of [1, 45, 101, 130, 145, 164, 190, 232]) { if (n > f.bana) continue; await pg.evaluate((n) => window.__test.spela('bana', n), n); await pg.waitForTimeout(250); if (namn === 'langt_fram') await pg.screenshot({ path: `shots/natt-${n}.png` }); }
  console.log(`${namn}: mynt ${f.mynt} → ${m} (kassan ${forr} enligt 1.0.2)`); await pg.context().close();
}
// ---- 3 ---- ett erbjudande per pass
{
  const pg = await oppna(spar({ bana: 12, mynt: 5, bogser: 0, sessioner: 2, gava: { kort: 1, datum: dag(0) }, gar: { upp: { linjer: 1 }, t: nu, kassa: 0 } }));
  await pg.waitForFunction(() => window.__G.modal === 'erbjudande', null, { timeout: 5000 }); await pg.waitForTimeout(300); await pg.screenshot({ path: 'shots/ett-erbjudande.png' }); await tryck(pg, 'stang');
  await tryck(pg, 'tab-garage'); await tryck(pg, 'upp-linjer'); koll(await pg.evaluate(() => window.__G.modal === null), 'Myntkistan visade sig efter startpaketet'); await pg.waitForTimeout(200); await pg.screenshot({ path: 'shots/for-lite.png' });
  await pg.evaluate(() => { window.__S.angra = 1; window.__S.forstaAngra = false; window.__test.spela('bana', 12); window.__spel.P.B.krock = 1; window.__spel.anvandAngra(); }); koll(await pg.evaluate(() => window.__S.visaNyckel === true), 'nyckeln väntar inte');
  const klara = async () => { await pg.evaluate(() => { for (const f of window.__spel.P.B.fordon) f.ute = true; window.__spel.P.slutT = 1; }); await pg.waitForFunction(() => window.__G.modal === 'klar'); await tryck(pg, 'res-nasta'); };
  await klara(); koll(await pg.evaluate(() => window.__G.modal !== 'kop'), 'nyckeln visade sig i samma pass');
  await pg.reload(); await pg.waitForFunction(() => window.__S && window.__test); await pg.waitForTimeout(1800); await pg.evaluate(() => window.__test.spela('bana', window.__S.bana)); await klara(); koll(await pg.evaluate(() => window.__G.modal === 'kop' && window.__G.data.k === 'nyckel'), 'nyckeln kom inte i nästa pass');
  await pg.context().close();
}
await br.close(); srv.close();
console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'BALANSPROV GODKÄNT'); process.exit(fel.length ? 1 : 0);
