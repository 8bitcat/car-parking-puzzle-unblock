// Ritar delar av spelets grafik i ×4 för granskning: node tools/ark.mjs <ut.png> "<js med g, F, S, U>"
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const srv = await startServer(0), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1600, height: 1120 } });
pg.on('pageerror', (e) => console.log('FEL', e.message)); pg.on('console', (m) => m.type() === 'error' && console.log(m.text()));
await pg.goto(`http://127.0.0.1:${srv.address().port}/tools/ark.html`); await pg.waitForFunction(() => window.ark);
await pg.evaluate((k) => window.ark(k), process.argv[3]).catch((e) => console.log(e.message));
await pg.screenshot({ path: process.argv[2] }); process.exit(0);
