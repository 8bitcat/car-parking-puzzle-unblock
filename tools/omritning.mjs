// Före- och efterbilder till omritningen: node tools/omritning.mjs fore|efter [filter]
// Varje scen tas i en egen flik (sex åt gången) → tools/out/omritning/<scen>-<fore|efter>.png, 390×844 med notch.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const LAGE = process.argv[2] || 'efter', FILTER = process.argv[3] || '', LANG = process.env.L || 'sv';
const W = +(process.env.W || 390), H = +(process.env.H || 844), MAPP = process.env.UT || 'tools/out/omritning';
const spela = (n, t = 'bana', k = 0) => `T.spela('${t}', ${n}, ${k})`;
const ut = (n) => `; for (const id of T.los().slice(0, ${n})) { const z = window.__spel; window.__korut(id); }`;
const SCENER = {
  'karta-ny': ['ny', `T.till('start')`], 'karta': ['van', `T.till('start')`], 'karta-slut': ['slut', `T.till('start')`],
  'bana-1': ['ny', spela(1)], 'bana-2-buss': ['ny', spela(2)], 'bana-8-strand': ['van', spela(8)], 'bana-10-boss': ['van', spela(10)],
  'bana-25-hamn': ['van', spela(25)], 'bana-30-hamn-boss': ['van', spela(30)], 'bana-45-gamla': ['van', spela(45)], 'bana-52-gamla': ['van', spela(52)],
  'bana-64-flyg': ['slut', spela(64)], 'bana-73-flyg': ['slut', spela(73)], 'bana-90-berg': ['slut', spela(90)], 'bana-97-berg': ['slut', spela(97)],
  'dagens': ['van', spela(1, 'dag')], 'veckans': ['van', spela(1, 'vecka', 0)],
  'veteran': ['vet', spela(45)], 'bogsera': ['van', spela(25) + `; window.__spel.P.lage = 'bogsera'`],
  'kor-ut': ['van', spela(25), 'kor'], 'krock': ['van', spela(25), 'krock'],
  'garage-ny': ['ny', `T.till('garage')`], 'garage': ['van', `T.till('garage')`], 'garage-fullt': ['slut', `T.till('garage')`],
  'butik': ['van', `T.till('butik')`], 'butik-ner': ['van', `T.till('butik'); window.__G.rull = 999`],
  'gava': ['van', `T.till('start'); S.gava.datum = ''; T.oppna('gava')`], 'gatan': ['van', `T.till('start'); T.oppna('gata', 2)`],
  'paus': ['van', spela(25) + `; T.oppna('paus')`], 'installningar': ['van', `T.till('start'); T.oppna('installningar')`],
  'sprak': ['van', `T.till('start'); T.oppna('sprak')`], 'kompisar': ['van', `T.till('start'); T.oppna('vanner')`],
  'fler-spel': ['van', `T.till('start'); T.oppna('flerspel')`], 'resultat': ['van', spela(47) + `; T.oppna('klar', { stj: 3, mynt: 67 })`],
  'ny-gata': ['van', spela(40) + `; T.oppna('klar', { stj: 2, mynt: 98, nyGata: true })`],
  'krockarna-slut': ['van', spela(25) + `; T.oppna('fast')`], 'kop-nyckel': ['van', `T.till('start'); T.oppna('kop', { k: 'nyckel' })`],
  'kop-kung': ['van', `T.till('start'); T.oppna('kop', { k: 'kung' })`], 'erbjudande': ['van', `T.till('start'); S.erbjud.visad = Date.now(); T.oppna('erbjudande')`],
  'notiser': ['van', `T.till('start'); T.oppna('notis')`], 'guide-start': ['guide', spela(1)], 'guide-garage': ['guide2', `T.till('garage')`],
};
function spar(typ) {
  const nu = Date.now(), d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const bana = { ny: 2, van: 47, slut: 97, vet: 47, guide: 1, guide2: 2 }[typ], stj = {};
  for (let i = 1; i < bana; i++) stj[i] = i % 7 === 3 ? 2 : 3;
  const upp = { ny: {}, van: { linjer: 3, blommor: 2, lyktor: 2, automat: 1, kiosk: 1 }, slut: { linjer: 3, blommor: 3, lyktor: 3, automat: 2, kiosk: 2, laddare: 2, tak: 2 } }[typ] || {};
  return { v: 1, mynt: typ === 'ny' ? 210 : 12450, bogser: 3, angra: 4, bana, stj, gar: { upp, t: nu - 3 * 36e5, kassa: 0 }, gava: { kort: 4, datum: idag }, svit: { n: 6, datum: idag },
    dag: { datum: '', klar: false, n: 9 }, vecka: { v: 0, klara: 0 }, kop: { own: typ === 'vet' ? { veteran: true } : {}, tx: [] }, guide: typ.startsWith('guide') ? { klar: false, steg: typ === 'guide' ? 0 : 2 } : { klar: true, steg: 6 },
    nick: 'Zippy Parker 42', skapad: nu - 12 * 864e5, speldagar: [idag], sessioner: 2, glada: 40, erbjud: { visad: 0, slut: 0 }, ljud: { musik: false, eff: false }, skin: typ === 'vet' ? 'veteran' : 'vanlig', forstaAngra: true, sedd: {} };
}
fs.mkdirSync(MAPP, { recursive: true });
const srv = await startServer(0), br = await chromium.launch({ args: ['--use-angle=d3d11'] }), fel = [];
const ko = Object.entries(SCENER).filter(([n]) => !FILTER || new RegExp(FILTER).test(n));
async function arbetare() {
  for (let s; (s = ko.shift());) {
    const [namn, [typ, kod, extra]] = s;
    const cx = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: true }), pg = await cx.newPage();
    pg.on('pageerror', (e) => fel.push(namn + ': ' + e.message));
    await pg.route(/stats\.8bitcat|appar\.8bitcat/, (r) => r.fulfill({ status: 503, body: '' }));
    await pg.route('**/parking.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[{"kod":"222333","namn":"Zippy Parker 42","rang":12,"streak":4,"inne":true},{"kod":"222334","namn":"Sunny Racer 17","rang":31,"streak":2,"inne":false}]}' }));
    await pg.addInitScript((o) => { localStorage.setItem('parkering.spar', JSON.stringify(o)); localStorage.setItem('parking.notis', JSON.stringify({ asked: true, on: false })); }, spar(typ));
    try {
      await pg.goto(`http://127.0.0.1:${srv.address().port}/?lang=${LANG}&notch=1&testkop=1`);
      await pg.waitForFunction(() => window.__test && window.__zon, null, { timeout: 20000 });
      await pg.evaluate((k) => new Function('T', 'S', k)(window.__test, window.__S), kod);
      await pg.waitForTimeout(500);
      if (extra) {
        const id = await pg.evaluate((e) => (e === 'krock' ? window.__test.fast() : window.__test.los()[0]), extra);
        const p = await pg.evaluate((id) => { const z = window.__zon('bil-' + id); return [(z.x + z.w / 2) * 2, (z.y + z.h / 2) * 2]; }, id);
        await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(extra === 'krock' ? 170 : 300);
      } else await pg.waitForTimeout(/klar|resultat|ny-gata/.test(namn) ? 1300 : 200);
      await pg.screenshot({ path: `${MAPP}/${namn}-${LAGE}.png` });
    } catch (e) { fel.push(namn + ': ' + e.message.split('\n')[0]); }
    await cx.close();
  }
}
await Promise.all(Array.from({ length: 6 }, arbetare));
await br.close(); srv.close();
console.log(fel.length ? 'FEL\n' + fel.join('\n') : 'Inga fel');
process.exit(fel.length ? 1 : 0);
