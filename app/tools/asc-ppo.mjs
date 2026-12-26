try { await import('file:///C:/GamesProjects/_lock/asc-vakt.mjs'); } catch { /* gemensam spärr för Apples timkvot, se APPSTORE-AUTOMATION.md */ }
// p1: Product Page Optimization (PPO) för Car Parking Puzzle via App Store Connect API – kopierad från pizzeria.
// Testet «Vilken bil först»: A = en ny första bild (närbild på en krock, tools/butiksbilder.mjs → app/store/ppo/<språk>/)
// före originalets bilder, B = samma bilder och ikonen AppIcon-Krock (utan Gus, finns i bygget från 1.1).
// Alla 15 språken. En tredjedel av besökarna var (original, A, B).
// Skapas först när 1.1 är ute, så att Apple kopierar 1.1:s bilder in i varianterna. Apple granskar varianterna innan
// testet kan starta, i ett EGET inskick (test och appversion får inte dela reviewSubmission).
// Nyckelfilen läses bara här för att signera anropen – den skrivs aldrig ut.
//   node app/tools/asc-ppo.mjs lista     testerna och deras läge
//   node app/tools/asc-ppo.mjs skapa     skapa testet, varianterna, språken och bilderna (det som saknas)
//   node app/tools/asc-ppo.mjs skicka    skicka testet till granskning
//   node app/tools/asc-ppo.mjs starta    starta ett godkänt test
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6850263712';   // Car Parking Puzzle: Unblock
const KEYFILE = 'C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8';
const PPO = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'store', 'ppo');
const NAMN = 'Vilken bil först';
const VARIANTER = [{ namn: 'A Krocken först' }, { namn: 'B Krocken + krockikonen', ikon: 'AppIcon-Krock' }];
const LOKALER = { 'en-US': 'en', sv: 'sv', 'de-DE': 'de', 'fr-FR': 'fr', 'es-ES': 'es', it: 'it', 'pt-BR': 'pt', 'nl-NL': 'nl', no: 'nb', da: 'da', fi: 'fi', pl: 'pl', tr: 'tr', id: 'id', ms: 'ms' };   // App Store-språk → mapp i app/store/ppo
const TYPER = { APP_IPHONE_67: 'iphone69-1.png', APP_IPAD_PRO_3GEN_129: 'ipad-1.png' };
const key = fs.readFileSync(KEYFILE, 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
function jwt() {
  const now = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now - 60, exp: now + 1140, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, p, body, forsok = 0) {
  const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  if (r.status === 429 && forsok < 6) { console.log(`  (Apple: för många anrop – väntar ${30 * (forsok + 1)} s)`); await new Promise((ok) => setTimeout(ok, 30_000 * (forsok + 1))); return call(method, p, body, forsok + 1); }
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt svar */ }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 700)}`); e.status = r.status; throw e; }
  return j;
}
async function alla(p) { const out = []; let next = p; while (next) { const j = await call('GET', next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const rel = (type, id) => ({ data: { type, id } });

async function laddaUppBild(setId, fil) {
  const buf = fs.readFileSync(fil), fileName = path.basename(fil);
  const r = await call('POST', '/v1/appScreenshots', { data: { type: 'appScreenshots', attributes: { fileName, fileSize: buf.length }, relationships: { appScreenshotSet: rel('appScreenshotSets', setId) } } });
  for (const op of r.data.attributes.uploadOperations) {
    const h = {}; for (const x of op.requestHeaders) h[x.name] = x.value;
    const u = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
    if (!u.ok) throw new Error(`uppladdningen av ${fileName}: ${u.status} ${await u.text()}`);
  }
  await call('PATCH', `/v1/appScreenshots/${r.data.id}`, { data: { type: 'appScreenshots', id: r.data.id, attributes: { uploaded: true, sourceFileChecksum: crypto.createHash('md5').update(buf).digest('hex') } } });
  return r.data.id;
}
const tester = () => alla(`/v1/apps/${APP}/appStoreVersionExperimentsV2?limit=50`);
const PPO_NAMN = (f) => `ppo-${f}`;   // filnamnet i App Store Connect, så att en omkörning hittar den nya bilden

const cmd = process.argv[2] || 'lista';
if (cmd === 'lista') for (const e of await tester()) console.log(`${e.attributes.name}: ${e.attributes.state} · ${e.attributes.trafficProportion} % · start ${e.attributes.startDate || '–'} (${e.id})`);
if (cmd === 'skapa') {
  let e = (await tester()).find((x) => x.attributes.name === NAMN);
  if (!e) { e = (await call('POST', '/v2/appStoreVersionExperiments', { data: { type: 'appStoreVersionExperiments', attributes: { name: NAMN, platform: 'IOS', trafficProportion: 66 }, relationships: { app: rel('apps', APP) } } })).data; console.log(`+ test ${NAMN} (${e.id})`); }
  const beh = await alla(`/v2/appStoreVersionExperiments/${e.id}/appStoreVersionExperimentTreatments`);
  for (const V of VARIANTER) {
    let t = beh.find((x) => x.attributes.name === V.namn);
    if (!t) {
      t = (await call('POST', '/v1/appStoreVersionExperimentTreatments', { data: { type: 'appStoreVersionExperimentTreatments', attributes: { name: V.namn, ...(V.ikon ? { appIconName: V.ikon } : {}) }, relationships: { appStoreVersionExperimentV2: rel('appStoreVersionExperiments', e.id) } } })).data;
      console.log(`+ variant ${V.namn} (${t.id})${V.ikon ? ' med ikonen ' + V.ikon : ''}`);
    } else console.log(`✓ variant ${V.namn} (${t.id})`);
    const lok = await alla(`/v1/appStoreVersionExperimentTreatments/${t.id}/appStoreVersionExperimentTreatmentLocalizations`);
    for (const [locale, mapp] of Object.entries(LOKALER)) {
      let l = lok.find((x) => x.attributes.locale === locale);
      if (!l) { l = (await call('POST', '/v1/appStoreVersionExperimentTreatmentLocalizations', { data: { type: 'appStoreVersionExperimentTreatmentLocalizations', attributes: { locale }, relationships: { appStoreVersionExperimentTreatment: rel('appStoreVersionExperimentTreatments', t.id) } } })).data; console.log(`  + ${locale}`); }
      const sets = await alla(`/v1/appStoreVersionExperimentTreatmentLocalizations/${l.id}/appScreenshotSets`);
      for (const [typ, fil] of Object.entries(TYPER)) {
        const set = sets.find((s) => s.attributes.screenshotDisplayType === typ)
          || (await call('POST', '/v1/appScreenshotSets', { data: { type: 'appScreenshotSets', attributes: { screenshotDisplayType: typ }, relationships: { appStoreVersionExperimentTreatmentLocalization: rel('appStoreVersionExperimentTreatmentLocalizations', l.id) } } })).data;
        let har = await alla(`/v1/appScreenshotSets/${set.id}/appScreenshots`);
        let ny = har.find((s) => s.attributes.fileName === PPO_NAMN(fil));
        if (!ny) {
          // ladda upp under ppo-namnet (en tillfällig kopia bredvid bilden)
          const src = path.join(PPO, mapp, fil), tmp = path.join(PPO, mapp, PPO_NAMN(fil));
          fs.copyFileSync(src, tmp);
          try { await laddaUppBild(set.id, tmp); } finally { fs.unlinkSync(tmp); }
          har = await alla(`/v1/appScreenshotSets/${set.id}/appScreenshots`);
          ny = har.find((s) => s.attributes.fileName === PPO_NAMN(fil));
        }
        // den nya bilden först, sedan originalets bilder (som Apple kopierade in) i sin ordning
        const ord = [ny, ...har.filter((s) => s.id !== ny.id)];
        await call('PATCH', `/v1/appScreenshotSets/${set.id}/relationships/appScreenshots`, { data: ord.map((s) => ({ type: 'appScreenshots', id: s.id })) });
        console.log(`  ${locale} ${typ}: ${ord.length} bilder, ${fil} först`);
      }
    }
  }
  console.log('klart – skicka testet till granskning med: node app/tools/asc-ppo.mjs skicka');
}
if (cmd === 'starta') {
  const e = (await tester()).find((x) => x.attributes.name === NAMN);
  if (!e) throw new Error('inget test ' + NAMN);
  await call('PATCH', `/v2/appStoreVersionExperiments/${e.id}`, { data: { type: 'appStoreVersionExperiments', id: e.id, attributes: { started: true } } });
  console.log(`✓ ${NAMN} startat`);
}
if (cmd === 'skicka') {
  const e = (await tester()).find((x) => x.attributes.name === NAMN);
  if (!e) throw new Error('inget test ' + NAMN);
  if (e.attributes.state !== 'PREPARE_FOR_SUBMISSION') { console.log(`${NAMN}: ${e.attributes.state} – inget att skicka`); process.exit(0); }
  const rs = (await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: rel('apps', APP) } } })).data;
  try {
    await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: rel('reviewSubmissions', rs.id), appStoreVersionExperimentV2: rel('appStoreVersionExperiments', e.id) } } });
    await call('PATCH', `/v1/reviewSubmissions/${rs.id}`, { data: { type: 'reviewSubmissions', id: rs.id, attributes: { submitted: true } } });
    console.log(`✓ ${NAMN} inskickat till granskning (${rs.id})`);
  } catch (err) {
    try { await call('PATCH', `/v1/reviewSubmissions/${rs.id}`, { data: { type: 'reviewSubmissions', id: rs.id, attributes: { canceled: true } } }); } catch { /* tomt utkast får ligga */ }
    throw err;
  }
}
