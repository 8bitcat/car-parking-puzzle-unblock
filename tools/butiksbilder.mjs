// Bilderna till sidtestet (PPO) och skolbusshändelsen i App Store ur tools/butik.html:
//   node tools/butiksbilder.mjs  → app/store/ppo/<språk>/{iphone69-1,ipad-1}.png och app/store/event/skolbussen/{kort,sida}.jpg
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const RUBRIK = { en: 'Which car goes first?', sv: 'Vilken bil kör först?', de: 'Welches Auto fährt zuerst?', fr: 'Quelle voiture part en premier ?', es: '¿Qué coche sale primero?', it: 'Quale auto esce per prima?', pt: 'Qual carro sai primeiro?', nl: 'Welke auto gaat eerst?', da: 'Hvilken bil kører først?', nb: 'Hvilken bil kjører først?', fi: 'Mikä auto lähtee ensin?', pl: 'Które auto jedzie pierwsze?', tr: 'Önce hangi araba çıkar?', id: 'Mobil mana yang keluar dulu?', ms: 'Kereta mana keluar dahulu?' };
const srv = await startServer(0), br = await chromium.launch(), pg = await br.newPage(), fel = []; pg.on('pageerror', (e) => fel.push(e.message));
await pg.goto(`http://127.0.0.1:${srv.address().port}/tools/butik.html`); await pg.waitForFunction(() => window.__ut);
const spara = (f, d) => { fs.mkdirSync(f.replace(/\/[^/]+$/, ''), { recursive: true }); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); };
for (const [l, s] of Object.entries(RUBRIK)) for (const ipad of [false, true]) spara(`app/store/ppo/${l}/${ipad ? 'ipad' : 'iphone69'}-1.png`, await pg.evaluate(([s, i]) => window.__ut.ppo(s, i), [s, ipad]));
for (const n of ['kort', 'sida']) spara(`app/store/event/skolbussen/${n}.jpg`, await pg.evaluate((n) => window.__ut[n](), n));
await br.close(); srv.close(); console.log(fel.length ? 'FEL ' + fel.join('\n') : '✓ 30 bilder till sidtestet, 2 till händelsen'); process.exit(fel.length ? 1 : 0);
