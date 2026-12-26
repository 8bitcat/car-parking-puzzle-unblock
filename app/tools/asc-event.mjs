try { await import('file:///C:/GamesProjects/_lock/asc-vakt.mjs'); } catch { /* gemensam spärr för Apples timkvot, se APPSTORE-AUTOMATION.md */ }
// Händelser i App Store (In-App Events) för Car Parking Puzzle via API, kopierad från mobilfabriken. Händelsen syns på
// produktsidan och i sökningen på alla språk som har en text här. Bilderna görs av tools/butiksbilder.mjs (utan text, samma på
// alla språk). Länken parking://vecka läses av js/main.js, lank() (spelet 1.0.8 och senare).
// Apple: inga emojier, inget om pris (2.3.7), och händelsen ska visa nytt innehåll (2.3.13).
//   node app/tools/asc-event.mjs lage | skapa [id] | bilder <id> | skicka <id>
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53';
const appAv = () => '6850263712';
const APPMAPP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function jwt() {
  const n = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: n, exp: n + 1200, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, p, body) {
  const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt */ }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 900)}`); e.status = r.status; throw e; }
  return j;
}
const get = (p) => call('GET', p);
async function alla(p) { const out = []; let next = p; while (next) { const j = await get(next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const steg = async (namn, fn) => { try { const r = await fn(); console.log(`✓ ${namn}${r ? ' – ' + r : ''}`); } catch (e) { console.log(`✗ ${namn}\n  ${e.message}`); process.exitCode = 1; } };

// text per språk: [namn ≤30, kort ≤50, lång ≤120]. Skolbussen är veckans fordon för första gången 4–10 januari 2027.
export const EVENTS = {
  skolbussen: {
    ref: 'School Bus January 2027', lank: 'parking://vecka', badge: 'NEW_SEASON', purpose: 'APPROPRIATE_FOR_ALL_USERS', priority: 'HIGH',
    publish: '2026-12-31T08:00:00Z', start: '2027-01-04T10:00:00Z', slut: '2027-01-10T22:00:00Z',
    text: {
      'en-US': ["The School Bus Arrives", "A new vehicle with its own street to clear", "The yellow school bus joins Pixelport. Clear its five new jams, get it out four times and add its sticker to your album."],
      'sv': ["Skolbussen är här", "Ett nytt fordon med en egen gata att lösa", "Den gula skolbussen kommer till Pixelport. Lös fem nya stockningar, kör ut den fyra gånger och få märket i albumet."],
      'de-DE': ["Der Schulbus ist da", "Ein neues Fahrzeug mit eigener Straße", "Der gelbe Schulbus kommt nach Pixelport. Löse fünf neue Staus, fahr ihn viermal raus und hol dir den Sticker im Album."],
      'fr-FR': ["Le bus scolaire arrive", "Un nouveau véhicule avec sa propre rue", "Le bus scolaire jaune arrive à Pixelport. Résous cinq nouveaux bouchons, sors-le quatre fois et gagne son sticker."],
      'es-ES': ["Llega el autobús escolar", "Un vehículo nuevo con su propia calle", "El autobús escolar amarillo llega a Pixelport. Resuelve cinco atascos nuevos, sácalo cuatro veces y gana su pegatina."],
      'it': ["Arriva lo scuolabus", "Un nuovo veicolo con la sua strada", "Lo scuolabus giallo arriva a Pixelport. Risolvi cinque nuovi ingorghi, fallo uscire quattro volte e vinci l'adesivo."],
      'pt-BR': ["O ônibus escolar chegou", "Um veículo novo com sua própria rua", "O ônibus escolar amarelo chegou a Pixelport. Resolva cinco novos engarrafamentos e tire-o quatro vezes para a figurinha."],
      'nl-NL': ["De schoolbus is er", "Een nieuw voertuig met een eigen straat", "De gele schoolbus komt naar Pixelport. Los vijf nieuwe files op, rijd hem vier keer weg en verdien zijn sticker."],
      'no': ["Skolebussen er her", "Et nytt kjøretøy med sin egen gate", "Den gule skolebussen kommer til Pixelport. Løs fem nye køer, få den ut fire ganger og få merket i albumet."],
      'da': ["Skolebussen er her", "Et nyt køretøj med sin egen gade", "Den gule skolebus kommer til Pixelport. Løs fem nye køer, få den ud fire gange, og få mærket i albummet."],
      'fi': ["Koulubussi saapuu", "Uusi ajoneuvo ja sen oma katu", "Keltainen koulubussi saapuu Pixelportiin. Ratkaise viisi uutta ruuhkaa, aja se ulos neljästi ja saat tarran albumiin."],
      'pl': ["Przyjeżdża gimbus", "Nowy pojazd z własną ulicą", "Żółty gimbus przyjeżdża do Pixelport. Rozładuj pięć nowych korków, wyprowadź go cztery razy i zdobądź naklejkę."],
      'tr': ["Okul aracı geldi", "Kendi sokağı olan yeni bir araç", "Sarı okul aracı Pixelport'a geliyor. Beş yeni trafiği çöz, onu dört kez çıkar ve çıkartmasını albümüne ekle."],
      'id': ["Bus Sekolah Tiba", "Kendaraan baru dengan jalannya sendiri", "Bus sekolah kuning tiba di Pixelport. Urai lima kemacetan baru, keluarkan busnya empat kali, dan dapatkan stikernya."],
      'ms': ["Bas Sekolah Tiba", "Kenderaan baharu dengan jalannya sendiri", "Bas sekolah kuning tiba di Pixelport. Leraikan lima kesesakan baharu, keluarkan bas itu empat kali dan raih pelekatnya."],
    },
  },
};
for (const [id, E] of Object.entries(EVENTS)) for (const [l, [n, k, lang]] of Object.entries(E.text)) {
  if ([...n].length > 30 || [...k].length > 50 || [...lang].length > 120) throw new Error(`${id} ${l}: ${[...n].length}/30 ${[...k].length}/50 ${[...lang].length}/120`);
  if (/\p{Extended_Pictographic}/u.test(n + k + lang)) throw new Error(`${id} ${l}: emoji i texten`);
}
const dagar = (E) => (Date.parse(E.slut) - Date.parse(E.start)) / 864e5;
for (const [id, E] of Object.entries(EVENTS)) if (dagar(E) > 31) throw new Error(`${id}: ${dagar(E).toFixed(1)} dagar (högst 31)`);

const finns = async (app) => alla(`/v1/apps/${app}/appEvents?limit=50`);
const [, , cmd, a1] = process.argv;
if (!cmd) console.log('node app/tools/asc-event.mjs lage | skapa [id] | bilder <id> | skicka <id>');
if (cmd === 'lage') {
  for (const e of await finns(appAv())) {
    const lok = await alla(`/v1/appEvents/${e.id}/localizations?limit=50`);
    let bilder = 0;
    for (const l of lok) bilder += (await alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots?limit=10`)).length;
    console.log(e.id, e.attributes.referenceName, e.attributes.eventState, e.attributes.badge, e.attributes.deepLink, JSON.stringify(e.attributes.territorySchedules?.[0] ? { publish: e.attributes.territorySchedules[0].publishStart, start: e.attributes.territorySchedules[0].eventStart, slut: e.attributes.territorySchedules[0].eventEnd, länder: e.attributes.territorySchedules[0].territories?.length } : {}), `${lok.length} språk, ${bilder} bilder`);
  }
}
if (cmd === 'skapa') {
  const terr = (await alla('/v1/territories?limit=200')).map((t) => t.id).filter((t) => t !== 'CHN');   // appen finns inte i Kina
  if (a1 && !EVENTS[a1]) throw new Error(`okänd händelse: ${a1}`);
  for (const [id, E] of Object.entries(EVENTS).filter(([id]) => !a1 || id === a1)) {
    const APP = appAv(E);
    let ev = (await finns(APP)).find((x) => x.attributes.referenceName === E.ref);
    const attrs = { referenceName: E.ref, deepLink: E.lank, badge: E.badge, primaryLocale: 'en-US', priority: E.priority, purpose: E.purpose, purchaseRequirement: 'NO_COST_ASSOCIATED',
      territorySchedules: [{ territories: terr, publishStart: E.publish, eventStart: E.start, eventEnd: E.slut }] };
    await steg(`händelse ${id}`, async () => {
      if (ev) { await call('PATCH', `/v1/appEvents/${ev.id}`, { data: { type: 'appEvents', id: ev.id, attributes: attrs } }); return `uppdaterad ${ev.id}`; }
      ev = (await call('POST', '/v1/appEvents', { data: { type: 'appEvents', attributes: attrs, relationships: { app: { data: { type: 'apps', id: APP } } } } })).data;
      return `skapad ${ev.id}`;
    });
    if (!ev) continue;
    const lok = await alla(`/v1/appEvents/${ev.id}/localizations?limit=50`);
    for (const [locale, [name, shortDescription, longDescription]] of Object.entries(E.text)) {
      const f = lok.find((x) => x.attributes.locale === locale);
      await steg(`  ${id} ${locale}`, async () => {
        if (f) { await call('PATCH', `/v1/appEventLocalizations/${f.id}`, { data: { type: 'appEventLocalizations', id: f.id, attributes: { name, shortDescription, longDescription } } }); return 'uppdaterad'; }
        await call('POST', '/v1/appEventLocalizations', { data: { type: 'appEventLocalizations', attributes: { locale, name, shortDescription, longDescription }, relationships: { appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
        return 'ny';
      });
    }
  }
}
if (cmd === 'bilder') {
  const E = EVENTS[a1], mapp = path.join(APPMAPP, 'store', 'event', a1 || '');
  const ev = (await finns(appAv(E))).find((x) => x.attributes.referenceName === E?.ref);
  if (!ev) throw new Error('händelsen finns inte – kör skapa först');
  const lok = await alla(`/v1/appEvents/${ev.id}/localizations?limit=50`);
  for (const l of lok) {
    for (const [typ, fil] of [['EVENT_CARD', 'kort.jpg'], ['EVENT_DETAILS_PAGE', 'sida.jpg']]) {
      const loc = l.attributes.locale, f = path.join(mapp, fil);
      await steg(`  ${a1} ${loc} ${typ}`, async () => {
        if (!fs.existsSync(f)) throw new Error(`saknas: ${f} – kör node tools/butiksbilder.mjs`);
        const gamla = await alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots?limit=10`);
        for (const g of gamla.filter((x) => x.attributes.appEventAssetType === typ)) await call('DELETE', `/v1/appEventScreenshots/${g.id}`);
        const buf = fs.readFileSync(f);
        const res = (await call('POST', '/v1/appEventScreenshots', { data: { type: 'appEventScreenshots', attributes: { fileName: path.basename(f), fileSize: buf.length, appEventAssetType: typ }, relationships: { appEventLocalization: { data: { type: 'appEventLocalizations', id: l.id } } } } })).data;
        for (const op of res.attributes.uploadOperations) {
          const h = Object.fromEntries(op.requestHeaders.map((x) => [x.name, x.value]));
          const r = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
          if (!r.ok) throw new Error(`uppladdning ${r.status}`);
        }
        await call('PATCH', `/v1/appEventScreenshots/${res.id}`, { data: { type: 'appEventScreenshots', id: res.id, attributes: { uploaded: true } } });
        return path.relative(mapp, f);
      });
    }
  }
}
if (cmd === 'skicka') {
  const E = EVENTS[a1], APP = appAv(E);
  const ev = (await finns(APP)).find((x) => x.attributes.referenceName === E?.ref);
  if (!ev) throw new Error('händelsen finns inte');
  await steg(`${a1} → App Review`, async () => {
    // Apple tillåter ett öppet utkast per plattform: ett som inte skickats än (READY_FOR_REVIEW) används i stället för ett nytt
    const utkast = (await get(`/v1/reviewSubmissions?filter[app]=${APP}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW&limit=5`)).data?.[0];
    const sub = utkast ? { data: utkast } : await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: APP } } } } });
    await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: sub.data.id } }, appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
    await call('PATCH', `/v1/reviewSubmissions/${sub.data.id}`, { data: { type: 'reviewSubmissions', id: sub.data.id, attributes: { submitted: true } } });
    return `inskickad (${sub.data.id})`;
  });
}
