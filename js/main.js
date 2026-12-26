// Car Parking Puzzle: Unblock – startar spelet och håller ihop skärmarna: kartan (start), spelet, garaget, butiken
// och rutorna (dagens gåva, pausen, inställningar, kompisar, Fler spel, köpen, resultatet). Allt ritas på en canvas.
import { V, g, anpassa, rect, bild, text, textW, wrap, stycke, zon, nollaZoner, startaTryck, rullZon, nedtryckt, tona, skymning } from './skarm.js';
import { knappa, ikonKnapp, myntPill, matare, rubrik, ruta, prick, bricka, MORK } from './meny.js';
import { knapp, skylt, biljett, rad, ikon, panel, storStjarna } from './gfx/ui.js';
import { kartaBild, kartNoder, garageBild, hamnBild, lokBild, gus } from './gfx/stad.js';
import { fordonBild } from './gfx/fordon.js';
import * as spel from './spel.js';
import { los, karta, friUt } from './pussel.js';
import * as guide from './guide.js';
import { GATOR, PER_GATA, gataFor, SISTA, arBoss, gataNamn, NATT, veckansFordon, VECKOFORDON } from './banor.js';
import * as byggare from './byggare.js';
import { SERIER, MARKEN, harMarke, antalMarken, fullSerie } from './album.js';
import { dagsBild } from './delabild.js';
import { RUS } from './rusning.js';
import { medBonus, S, spara, befintlig, startaDag, svitNu, speldagar, idag, harNyckel, harVeteran, ge, timme, kassa, hamtaKassa, fryskassa, gataNu, oppen, garBonus, ALLT, byggt, harTomt, tomtRedo, kopTomt, farErbjuda, harErbjudit, nollstall } from './spar.js';
import { myntFor, KOP, KOP_ORDNING, UPP, HAMN, TOMT_PRIS, GAVOR, FORTSATT_PRIS, BORTA_MAX_H, DAGENS_MYNT } from './data.js';
import { T, tal, SPRAK, SPRAKLISTA, sprakNamn, bytSprak, klock } from './sprak.js';
import { ljud, musik, vacka, satLjud } from './ljud.js';
import { canBuy, buy, restore, startShop, priceText } from './shop.js';
import { startNotify, askOnce, canAsk, declineAsk, notisOn, setNotis, tellServer } from './notify.js';
import { gladStund } from './rate.js';
import { vanner } from './vanner.js';
import { bjudIn, delaDagens, delaJam } from './share.js';
import { startaAppuppdatering, appinfo } from './appupdate.js';
import { flygMynt, visMynt, ritaMynt, lapp, damm, pill } from './effekt.js';
import { VERSION, APP_STORE_ID, BUNDLE, STATS_APP, WEB } from './config.js';

const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
const G = { scen: 'start', modal: null, data: null, rull: 0, toast: null, toastT: 0, kopar: false, info: null, flera: null };
window.__G = G; window.__S = S; window.__spel = spel;
// butiken och erbjudandena mäts med platsen de öppnades från (stats8.butik)
const st8butik = (fran) => { try { window.stats8?.butik(fran); } catch { /* ingen statistik */ } };
const oppna = (typ, data = null) => { G.modal = typ; G.data = data; G.rull = 0; ljud.oppna(); if (typ === 'kop') { st8('erbjudande_visat'); st8butik(data?.fran || 'ruta_' + (data?.k || 'bogser')); } else if (typ === 'erbjudande') st8butik('startpaket'); };
const stang = () => { G.modal = null; G.data = null; };
const till = (scen, fran) => { G.scen = scen; G.modal = null; G.rull = 0; G.kartsida = null; if (scen === 'start' || scen === 'garage' || scen === 'butik') musik(5); if (scen === 'butik') st8butik(fran || 'okand'); };
// mynten räcker inte: Myntkistan visas bara om inget annat erbjudande har visat sig i passet, annars bara ett besked
const forLite = (d) => { window.balans8?.valutaSlut(); toast(T(['Not enough coins', 'Inte tillräckligt med mynt'])); if (farErbjuda()) { harErbjudit(); oppna('kop', { k: 'kista', fran: 'slut_pa_mynt', ...d }); } };
const toast = (s) => { G.toast = s; G.toastT = performance.now() + 2200; };

spel.koppla({
  // bogserpaketet i rutan när krockarna är slut räknas som passets enda erbjudande
  modal: (typ, d) => { if (typ === 'fast' && G.scen !== 'spel') return; if (typ === 'klar') nyttResultat(d); if (typ === 'fast') { const kv = spel.P.B.fordon.filter((f) => !f.ute).length; G.fastPaket = kv < 5 && S.bogser === 0 && farErbjuda(); if (G.fastPaket) harErbjudit(); } oppna(typ, d); },
  till,
  toast,
  paus: () => !!G.modal,
  guideHandelse: (namn, f) => {
    if (namn === 'ut') guide.handelse('ut');
    if (namn === 'klar') guide.handelse('klar');
  },
});
// egna stockningar till kompisar (rapporten s7)
byggare.koppla({
  toast: (s) => toast(s),
  stang: () => { till('start'); oppna('jamar'); },
  prova: (B) => spela('jam', 1, { bana: B, egen: true }),
  skicka: (kod) => oppna('skicka', { bana: kod }),
});
const byggNy = () => { byggare.oppna(); till('bygg'); st8('bygg_oppnad'); };
async function spelaJam(kod) {
  toast(T(['Loading the jam…', 'Hämtar banan …']));
  const j = await vanner.jamHamta(kod), B = j?.ok ? byggare.avkoda(j.bana) : null;
  if (!B) { toast(j?.fel === 'nat' ? T(['No connection', 'Inget nät']) : T(['No jam has that code', 'Ingen bana har den koden'])); return; }
  G.toastT = 0; spela('jam', 1, { bana: B, jam: j.jam, namn: j.namn });
}
const spela = (typ = 'bana', nr = S.bana, k = 0) => { spel.startaBana(typ, nr, k); G.scen = 'spel'; G.modal = null; };

// ---------- gemensamt: flikraden längst ner (Spela, Garaget, Butik) ----------
function flikar() {
  const h = 34, y = V.H - V.bot - h, w = Math.floor((V.W - 8) / 3);
  bild(panel(V.W, V.H - y + 7, 'upp'), 0, y - 7);
  const F = [['tab-spela', 'karta', T(['PLAY', 'SPELA']), 'start'], ['tab-garage', 'garage', T(['GARAGE', 'GARAGET']), 'garage'], ['tab-butik', 'butik', T(['SHOP', 'BUTIK']), 'butik']];
  F.forEach(([id, ik, namn, sc], i) => {
    const x = 4 + i * w, val = G.scen === sc;
    knappa(id, x, y, w - 2, h - 4, namn, () => till(sc, 'flik'), { farg: val ? 'gul' : 'bla', ikon: ik, prick: (sc === 'garage' && kassa() >= Math.max(50, timme() * 2) && !val) || (sc === 'butik' && erbjudandeAktivt() && !val) });
  });
  return y;
}
function topp(titel) {
  const y = V.top;
  bild(panel(V.W, y + 24, 'ner'), 0, 0);
  const w = myntPill(6, y + 2, visMynt(), 'mynt', () => till('butik', 'mynt'));
  const sv = svitNu();
  if (sv > 0) { bild(ikon('flamma'), 10 + w, y + 2); const lang = sv === 1 ? T(['1 day', '1 dag']) : T(['{0} days', '{0} dagar'], sv); text(26 + w + textW(lang) < V.W - 58 ? lang : String(sv), 26 + w, y + 6, { color: '#ffe070', outline: '#2a1c1e' }); }
  ikonKnapp('installningar', V.W - 28, y - 1, 'kugg', () => oppna('installningar'), { s: 22 });
  ikonKnapp('vanner', V.W - 54, y - 1, 'vanner', () => oppna('vanner'), { s: 22, farg: 'gron', prick: jamar().in.some((j) => j.tid == null) });
  if (titel) text(titel, V.W / 2 + 6, y + 6, { color: '#fff8ec', align: 'c' });
}

// ---------- startskärmen: stadskartan ----------
const erbjudandeAktivt = () => !S.kop.own.start && S.erbjud.visad && Date.now() < S.erbjud.visad + 72 * 36e5;
function start(nu) {
  bild(panel(V.W, V.H), 0, 0);
  const fy = V.H - V.bot - 34, ky0 = V.top + 25, kortH = 44, spelaH = 38;
  const ky1 = fy - 11 - spelaH - 6 - kortH - 6;
  const kw = V.kw - 8, kx = V.kx + 4, kh = Math.max(120, ky1 - ky0);
  rect(kx - 1, ky0 - 1, kw + 2, kh + 2, '#2a1c1e'); bild(kartaBild(kw, kh), kx, ky0);
  const natt5 = S.bana > SISTA / 2, sida = natt5 ? G.kartsida ?? 1 : 0; if (sida) skymning(kx, ky0, kw, kh);
  // gatorna på kartan
  const N = kartNoder(kw, kh - 14), gNu = gataFor(Math.min(SISTA, S.bana));
  // en ny gata: låset skakar och spricker, sedan går Gus dit längs vägen
  let U = G.lasupp; if (U && (nu - U.t0 > 2600 || U.gata !== gNu)) U = G.lasupp = null;
  const ut = U ? nu - U.t0 : 9999, gar = Math.max(0, Math.min(1, (ut - 900) / 1300));
  if (U && !U.ljud && ut > 650) { U.ljud = 1; ljud.las(); }
  GATOR.slice(sida * 5, sida * 5 + 5).forEach((gt, k) => {
    const i = sida * 5 + k, [nx, ny] = N[k], x = kx + nx, y = ky0 + ny, last = i > gNu || (i === gNu && ut < 650);
    const namn = T(gt.namn), w = textW(namn) + 14;
    bild(skylt(w, 17, last ? 'gra' : i === gNu ? 'gron' : 'bla'), x - (w >> 1) - 1, y - 9);
    text(namn, x, y - 3, { color: last ? '#3a2e2a' : '#fff8ec', align: 'c', shadow: last ? undefined : 'rgba(42,28,30,.5)' });
    if (last) {
      bild(ikon('las'), x - (w >> 1) - 10, y - 8);
      zon('gata-' + i, x - (w >> 1) - 10, y - 11, w + 10, 24, () => { ljud.miss(); const kvar = i * PER_GATA + 1 - S.bana; toast(kvar === 1 ? T(['1 level left to {0}', '1 bana kvar till {0}'], T(gataNamn(i))) : T(['{0} levels left to {1}', '{0} banor kvar till {1}'], kvar, T(gataNamn(i)))); });
    } else {
      let stj = 0; for (let n = i * PER_GATA + 1; n <= (i + 1) * PER_GATA; n++) stj += S.stj[n] || 0;
      text(`${stj}/60`, x, y + 10, { color: '#fff8ec', align: 'c', outline: '#2a1c1e' });
      zon('gata-' + i, x - (w >> 1), y - 9, w, 24, () => { ljud.klick(); oppna('gata', i); });
    }
    if (i === gNu && ut < 650) bild(ikon('las'), x - (w >> 1) - 10 + (Math.floor(nu / 45) % 2 ? 1 : -1), y - 8);
    if (i === gNu && ut >= 650 && ut < 1150) { const t = (ut - 650) / 500; for (let q = 0; q < 10; q++) { const v = (q / 10) * Math.PI * 2, d = 4 + t * 22; rect(x - (w >> 1) - 3 + Math.cos(v) * d, y - 1 + Math.sin(v) * d + t * t * 8, 2, 2, q % 2 ? '#f8d048' : '#e4dccc'); } }
    if (i === gNu && (!U || gar >= 1 || k === 0)) bild(gus(Math.floor(nu / 400) % 2, !!U), x + (w >> 1), y - 22);
  });
  if (U && gar < 1 && gNu % 5 > 0) {   // Gus på vägen mellan gatorna
    const [ax, ay] = N[gNu % 5 - 1], [bx, by] = N[gNu % 5], e = gar * gar * (3 - 2 * gar);
    bild(gus(Math.floor(nu / 140) % 2, true), kx + ax + (bx - ax) * e - 13, ky0 + ay + (by - ay) * gar - 27 - (gar > 0 ? Math.floor(nu / 110) % 2 * 2 : 0));
  }
  // bilalbumet, uppe till vänster på kartan
  if (S.bana >= 5) { ikonKnapp('album', kx + 4, ky0 + 4, 'album', () => visaAlbum(null), { s: 22, farg: 'lila', prick: S.album.nya > 0 }); text(`${antalMarken()}/${MARKEN.length}`, kx + 15, ky0 + 31, { color: '#fff8ec', align: 'c', outline: '#2a1c1e' }); }
  if (natt5) knappa('karta-byt', kx + kw - 50, ky0 + kh - 37, 45, 18, sida ? T(['DAY', 'DAG']) : T(['NIGHT', 'NATT']), () => { G.kartsida = sida ? 0 : 1; }, { farg: sida ? 'gul' : 'bla' });
  // mätaren till nästa gata
  const i = (Math.min(S.bana, SISTA) - 1) % PER_GATA, nastaG = GATOR[gNu + 1];
  const mw = kw - 12, mx = kx + 6, my = ky0 + kh - 15;
  matare(mx, my, mw, 12, nastaG ? i / PER_GATA : 1, nastaG ? T(['{0}/20 to {1}', '{0}/20 till {1}'], i, T(gataNamn(gNu + 1))) : T(['Hill Road: level {0}', 'Bergsvägen: bana {0}'], S.bana));
  // korten: dagens gåva, dagens stockning, veckans fordon
  const cy = ky1 + kh - (ky1 - ky0) + 6, cw = Math.floor((kw - 8) / 3);
  const kortY = ky0 + kh + 6;
  const gava = S.gava.datum !== idag(), dagKlar = S.dag.datum === idag() && S.dag.klar;
  const kort = [
    ['kort-gava', 'gava', T(['GIFT', 'GÅVA']), gava ? T(['Ready!', 'Redo!']) : T(['Tomorrow', 'I morgon']), () => oppna('gava'), gava, 'rod'],
    ['kort-dag', 'kalender', T(['DAILY', 'DAGENS']), dagKlar ? T(['Done', 'Klar']) : `+${DAGENS_MYNT}`, () => (S.bana >= 3 ? spela('dag') : toast(T(['Opens at level {0}', 'Öppnas vid bana {0}'], 3))), !dagKlar && S.bana >= 3, 'orange'],
    ['kort-vecka', 'bil', T(VECKOFORDON[veckansFordon()]), `${S.vecka.klara}/5`, () => (S.bana >= 6 ? (S.vecka.klara < 5 ? spela('vecka', S.bana, S.vecka.klara) : toast(T(['All done this week!', 'Allt klart den här veckan!']))) : toast(T(['Opens at level {0}', 'Öppnas vid bana {0}'], 6))), S.vecka.klara < 5 && S.bana >= 6, 'lila'],
  ];
  kort.forEach(([id, ik, namn, under, fn, pr, farg], k) => {
    const x = kx + k * (cw + 4);
    knappa(id, x, kortY, cw, kortH, namn, fn, { farg, ikon: ik, undertext: under, prick: pr });
  });
  // SPELA
  const sy = kortY + kortH + 6;
  // rusningstid öppnas efter bana 15 och ligger bredvid Spela
  const rusW = S.bana >= RUS.fran ? 58 : 0;
  if (rusW) knappa('kort-rus', kx + kw - rusW, sy, rusW, spelaH, T(['RUSH', 'RUSNING']), () => spela('rus'), { farg: 'orange', undertext: S.rus.rek ? T(['Best {0}', 'Bäst {0}'], S.rus.rek) : T(['New!', 'Nytt!']), prick: !S.rus.n });
  knappa('spela', kx, sy, kw - (rusW ? rusW + 4 : 0), spelaH, arBoss(S.bana) ? T(['PLAY  BOSS {0}', 'SPELA  BOSS {0}'], S.bana) : T(['PLAY  LEVEL {0}', 'SPELA  BANA {0}'], S.bana), () => spela(), { farg: 'gron', ikon: 'pil' });
  topp();
  flikar();
}

// ---------- garaget ----------
const tillText = (k) => T(['Till: {0} (max {1} h)', 'Kassan: {0} (högst {1} h)'], tal(k), BORTA_MAX_H);
const tillRader = (k) => { const s = tillText(k), i = s.indexOf('('); return i > 0 ? [s.slice(0, i).trim(), s.slice(i)] : [s]; };
// «Klara bana <n>» eller «Öppnas i <gatan>», eller bara gatans namn när raden inte får plats före prisknappen
const lasText = (u, w) => { if (u.bana) return T(['Clear level {0}', 'Klara bana {0}'], u.bana); const namn = T(gataNamn(u.krav)), s = T(['Opens in {0}', 'Öppnas i {0}'], namn); return textW(s) <= w ? s : namn; };
function garage(nu) {
  bild(panel(V.W, V.H), 0, 0);
  const y0 = V.top + 25, gw = V.kw - 8, gx = V.kx + 4, gh = V.H >= 400 ? 152 : 128;
  const hamn = harTomt() && !!G.hamn, rita = (upp) => (hamn ? hamnBild(gw, gh, upp) : garageBild(gw, gh, upp, gataNu()));
  const gb = rita(S.gar.upp);
  const by = G.bygg && nu - G.bygg.t0 < 1500 ? G.bygg : (G.bygg = null), bt = by ? nu - by.t0 : 0;
  if (by && !by.sak) byggSak(by, gw, gh, gb);
  rect(gx - 1, y0, gw + 2, gh + 1, '#2a1c1e'); bild(by ? by.gammal : gb, gx, y0);
  const vetNu = harVeteran() && S.skin === 'veteran';
  for (const b of gb.bilar || []) bild(fordonBild(b.f, 16, vetNu), gx + b.x, y0 + b.y);
  // en bil som kör in och ut på infarten
  const t = (nu / 4000) % 1, bx = gx + gw - Math.round(t * (gw + 40));
  g.save(); g.beginPath(); g.rect(gx, y0, gw, gh); g.clip(); bild(fordonBild({ typ: 'bil', farg: 'bla', len: 2, dir: 3 }, 16, vetNu), bx, y0 + gh - 18); g.restore();
  bild(by ? by.gammal.over : gb.over, gx, y0);
  if (by) {   // det köpta studsar in i ett dammoln
    const t = Math.max(0, (bt - 260) / 520), stu = t >= 1 ? 0 : Math.round(Math.abs(Math.cos(t * Math.PI * 1.5)) * (1 - t) * 14);
    g.save(); g.beginPath(); g.rect(gx, y0, gw, gh); g.clip();
    if (bt > 260) bild(by.sak, gx, y0 - stu);
    if (bt < 900) damm(gx + by.x, y0 + by.y, bt / 900, by.b);
    g.restore();
    text(`+${tal(by.timme)} / ${T(['hour', 'timme'])}`, Math.max(gx + 34, Math.min(gx + gw - 34, gx + by.x)), y0 + by.y - 16 - Math.min(14, bt / 60), { color: '#dcf49a', align: 'c', outline: '#2a1c1e' });
  }
  bild(gus(Math.floor(nu / (by ? 120 : 400)) % 2, !!by), gx + gb.gusX, y0 + gh - 60 - (by ? Math.floor(nu / 150) % 2 * 3 : 0));
  if (gh > 128 || !gb.park) rubrik(hamn ? T(['HARBOUR LOT', 'HAMNPARKERINGEN']) : T(['MY GARAGE', 'MITT GARAGE']), V.W / 2, y0 + 2);
  if (harTomt() && !by) { const s = hamn ? T(['GARAGE', 'GARAGET']) : T(['HARBOUR', 'HAMNEN']), w = textW(s) + 27; knappa('byt-tomt', gx + 3, y0 + gh - 20, w, 17, s, () => { G.hamn = !hamn; G.rull = 0; }, { farg: 'gul', ikon: hamn ? 'garage' : 'ankare' }); }
  // kassan
  const ky = y0 + gh + 4, k = kassa();
  const tillH = tillRader(k).length * 10 + 13; bild(rad(gw, 18 + tillH), gx, ky);
  bild(ikon('mynt'), gx + 4, ky + 3);
  text(T(['{0} coins / hour', '{0} mynt / timme'], tal(timme())), gx + 20, ky + 5, { color: MORK });
  tillRader(k).forEach((s, i) => text(s, gx + 20, ky + 16 + i * 10, { color: '#8a6840' }));
  text(T(['Jams: +{0}% coins', 'Stockningar: +{0} % mynt'], garBonus()), gx + 20, ky + 6 + tillH, { color: '#4c8a36' });
  knappa('hamta', gx + gw - 62, ky + 3, 58, 24, T(['COLLECT', 'HÄMTA']), () => { const m = hamtaKassa(); if (m > 0) { ljud.mynt(); flygMynt(m, gx + gw - 40, ky + 8); toast(T(['+{0} coins', '+{0} mynt'], tal(m))); } }, { farg: k > 0 ? 'gron' : 'gra', inaktiv: k <= 0 });
  // uppgraderingarna (rullas)
  const ly = ky + 22 + tillH, fy = V.H - V.bot - 42, lh = fy - ly, radH = 30;
  const rader = hamn ? HAMN.map((u) => ['upp', u]) : [...(!harTomt() && gataNu() >= 3 ? [['tomt']] : []), ...UPP.map((u) => ['upp', u]), ['vet']];
  const max = Math.max(0, rader.length * radH - lh);
  G.rull = Math.max(0, Math.min(max, G.rull));
  g.save(); g.beginPath(); g.rect(0, ly, V.W, lh); g.clip();
  rader.forEach(([typ, u], i) => {
    const y = ly + i * radH - G.rull;
    if (y + radH < ly || y > fy) return;
    bild(rad(gw, radH - 3), gx, y);
    if (typ === 'tomt') {   // den andra parkeringen, vid vattnet
      const redo = tomtRedo(), oppna_ = UPP.filter(oppen), n = oppna_.filter(byggt).length;
      bild(ikon('ankare'), gx + 4, y + 6);
      text(T(['Harbour Lot', 'Hamnparkeringen']), gx + 22, y + 4, { color: MORK });
      text(redo ? T(['Your second car park', 'Din andra parkering']) : T(['Finish builds: {0}/{1}', 'Bygg klart: {0}/{1}'], n, oppna_.length), gx + 22, y + 15, { color: '#9c7a48' });
      knappa('kop-tomt', gx + gw - 62, y + 3, 58, 21, tal(TOMT_PRIS), () => {
        if (!redo) { toast(T(['Build everything that is open first', 'Bygg allt som är öppet först'])); return; }
        if (!kopTomt()) { forLite(); return; }
        G.hamn = true; G.rull = 0; ljud.fanfar(); st8('hamn_kop'); try { window.stats8?.spelkop?.('hamntomt', TOMT_PRIS, 'mynt', 'garaget'); } catch { /* ingen statistik */ }
        toast(T(['The harbour lot is yours!', 'Hamnparkeringen är din!']));
      }, { farg: !redo ? 'gra' : S.mynt >= TOMT_PRIS ? 'gron' : 'orange', ikon: 'mynt', inaktiv: false });
      return;
    }
    if (typ === 'vet') {
      bild(ikon('veteran'), gx + 4, y + 6);
      text(T(KOP.veteran.namn), gx + 22, y + 4, { color: MORK });
      text(T(['Looks and horn', 'Utseende och tut']), gx + 22, y + 15, { color: '#9c7a48' });
      if (harVeteran()) knappa('vet-val', gx + gw - 62, y + 3, 58, 21, S.skin === 'veteran' ? T(['ON', 'PÅ']) : T(['OFF', 'AV']), () => { S.skin = S.skin === 'veteran' ? 'vanlig' : 'veteran'; spara(); }, { farg: S.skin === 'veteran' ? 'gron' : 'gra' });
      else knappa('vet-kop', gx + gw - 62, y + 3, 58, 21, priceText('veteran'), () => oppna('kop', { k: 'veteran', fran: 'garaget' }), { farg: 'lila' });
      return;
    }
    const niva = S.gar.upp[u.id] || 0, maxN = u.pris.length, last = !oppen(u);
    bild(ikon(u.ikon), gx + 4, y + 6);
    text(T(u.namn), gx + 22, y + 4, { color: last ? '#9c7a48' : MORK });
    text(textW(T(u.namn)) + textW(`${niva}/${maxN}`) + 24 <= gw - 66 ? `${niva}/${maxN}` : String(niva), gx + gw - 66, y + 4, { color: niva ? '#4c8a36' : '#9c7a48', align: 'r' });
    text(last ? lasText(u, gw - 88) : `+${tal(u.timme * (harNyckel() ? 2 : 1))} / ${T(['hour', 'timme'])}  +${u.bonus}%`, gx + 22, y + 15, { color: '#9c7a48' });
    if (niva >= maxN) { bild(ikon('bock'), gx + gw - 40, y + 6); return; }
    const pris = u.pris[niva];
    knappa('upp-' + u.id, gx + gw - 62, y + 3, 58, 21, tal(pris), () => {
      if (last) { toast(u.bana ? lasText(u) : T(['Unlock {0} first', 'Lås upp {0} först'], T(gataNamn(u.krav)))); return; }
      if (S.mynt < pris) { if (guide.aktiv()) S.mynt = pris; else { forLite(); return; } }
      const gammal = rita({ ...S.gar.upp });
      fryskassa(); S.mynt -= pris; S.gar.upp[u.id] = niva + 1; spara(true); ljud.bygg(); G.bygg = { t0: performance.now(), id: u.id, gammal, timme: u.timme * (harNyckel() ? 2 : 1) }; st8('garage_kop'); try { window.stats8?.spelkop?.(u.id + '_' + (niva + 1), pris, 'mynt', 'garaget'); } catch { /* ingen statistik */ } if (ALLT.every(byggt)) window.balans8?.ingetAttKopa();
      toast(T(['{0} built!', '{0} byggd!'], T(u.namn)));
    }, { farg: last ? 'gra' : S.mynt >= pris ? 'gron' : 'orange', ikon: 'mynt', inaktiv: last });
  });
  g.restore();
  rullZon(0, ly, V.W, lh, () => G.rull, (v) => { G.rull = v; });
  topp();
  flikar();
}

// bilden av bara det nybyggda: det som skiljer nya garagebilden från den gamla (ändras inget på bilden dammar det på sakens plats)
const PLATS = { linjer: [0.5, 0.62], blommor: [0.45, 0.82], lyktor: [0.1, 0.6], automat: [0.88, 0.7], kiosk: [0.1, 0.12], laddare: [0.25, 0.36], tak: [0.4, 0.42], vimplar: [0.06, 0.2], palmer: [0.8, 0.2], fontan: [0.48, 0.24], bankar: [0.4, 0.26], cafe: [0.64, 0.24], stuga: [0.3, 0.2], kaj: [0.5, 0.25], pollare: [0.5, 0.2], segel: [0.45, 0.12], fisk: [0.42, 0.22], kran: [0.76, 0.2], fyr: [0.93, 0.2], slinga: [0.5, 0.5], farja: [0.16, 0.12] };
function byggSak(by, w, h, ny) {
  const sak = document.createElement('canvas'); sak.width = w; sak.height = h; const sg = sak.getContext('2d');
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (const [a, b] of [[by.gammal, ny], [by.gammal.over, ny.over]]) {
    const A = a.getContext('2d').getImageData(0, 0, w, h).data, B = b.getContext('2d').getImageData(0, 0, w, h), D = B.data, ut = sg.createImageData(w, h);
    for (let i = 0; i < D.length; i += 4) if (D[i + 3] && (A[i] !== D[i] || A[i + 1] !== D[i + 1] || A[i + 2] !== D[i + 2] || A[i + 3] !== D[i + 3])) {
      ut.data.set(D.subarray(i, i + 4), i); const x = (i / 4) % w, y = Math.floor(i / 4 / w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    const t = document.createElement('canvas'); t.width = w; t.height = h; t.getContext('2d').putImageData(ut, 0, 0); sg.drawImage(t, 0, 0);
  }
  const p = PLATS[by.id] || [0.5, 0.5], finns = x1 >= x0;
  by.sak = sak; by.x = finns ? (x0 + x1) >> 1 : Math.round(p[0] * w); by.y = finns ? (y0 + y1) >> 1 : Math.round(p[1] * h); by.b = finns ? Math.max(14, Math.min(46, (x1 - x0) / 2)) : 16;
}

// ---------- butiken ----------
function butik(nu) {
  bild(panel(V.W, V.H), 0, 0);
  const y0 = V.top + 25, w = V.kw - 8, x = V.kx + 4;
  rubrik(T(['SHOP', 'BUTIK']), V.W / 2, y0 + 2, 'rod');
  const lista = KOP_ORDNING.filter((k) => k !== 'start' || erbjudandeAktivt() || S.kop.own.start);
  const ly = y0 + 26, fy = V.H - V.bot - 42;
  // radens höjd efter beskrivningens längd (långa språk får fler rader), minst 50
  const hojd = lista.map((k) => Math.max(50, 14 + wrap(T(KOP[k].text), w - 98, 1).length * 9 + 10));
  const top = hojd.reduce((a, h, i) => (a.push(a[i] + h), a), [0]);
  const totalt = top[lista.length] + 50, max = Math.max(0, totalt - (fy - ly));
  G.rull = Math.max(0, Math.min(max, G.rull));
  g.save(); g.beginPath(); g.rect(0, ly, V.W, fy - ly); g.clip();
  lista.forEach((k, i) => {
    const K = KOP[k], radH = hojd[i], y = ly + top[i] - G.rull, own = !K.forbruk && S.kop.own[k];
    const farg = K.allt ? 'gul' : K.erbjudande ? 'orange' : 'papper';
    bild(rad(w, radH - 4, farg), x, y);
    bild(ikon(K.ikon), x + 5, y + 10);
    text(T(K.namn), x + 24, y + 4, { color: MORK });
    const marke = K.allt ? [T(['BEST VALUE', 'BÄST VÄRDE']), '#4c8a36'] : null;
    if (marke) { const mw = textW(marke[0]) + 6; rect(x + w - 6 - mw, y + radH - 17, mw, 10, '#2a1c1e'); rect(x + w - 5 - mw, y + radH - 16, mw - 2, 8, marke[1]); text(marke[0], x + w - 6 - mw / 2, y + radH - 16, { color: '#fff8ec', align: 'c' }); }
    stycke(T(K.text), x + 24, y + 14, w - 98, { color: '#7c4a2a', lh: 9 });
    if (K.erbjudande && !own) text(klock((S.erbjud.visad + 72 * 36e5 - Date.now()) / 1000), x + w - 36, y + radH - 16, { color: '#c23e3a', align: 'c' });
    if (own) { bild(ikon('bock'), x + w - 44, y + 10); text(T(['OWNED', 'UPPLÅST']), x + w - 30, y + 14, { color: '#4c8a36' }); }
    else knappa('kop-' + k, x + w - 66, y + 6, 60, 22, priceText(k), () => kopa(k), { farg: K.allt ? 'rod' : 'gron' });
  });
  const ry = ly + top[lista.length] - G.rull;
  knappa('aterstall', x + 20, ry + 2, w - 40, 22, T(['RESTORE PURCHASES', 'ÅTERSTÄLL KÖP']), async () => { const n = await restore(false); toast(n === 'web' ? T(['Purchases are made in the app', 'Köpen görs i appen']) : n === 'error' ? T(['Could not reach the App Store', 'Kunde inte nå App Store']) : T(['{0} purchases restored', '{0} köp återställda'], n)); }, { farg: 'bla' });
  stycke(T(['One-time purchases, no subscriptions. Purchases follow your Apple account. Every level can be solved without buying anything.', 'Engångsköp, inga prenumerationer. Köpen följer ditt Apple-konto. Alla banor går att klara utan att köpa något.']), x + 4, ry + 28, w - 8, { color: '#d8c8ac', lh: 9, align: 'c' });
  g.restore();
  rullZon(0, ly, V.W, fy - ly, () => G.rull, (v) => { G.rull = v; });
  topp();
  flikar();
}
async function kopa(k) {
  if (G.kopar) return;
  if (!canBuy()) { toast(T(['Purchases are made in the iPhone app', 'Köpen görs i iPhone-appen'])); return; }
  G.kopar = true;
  const r = await buy(k);
  G.kopar = false;
  if (r === 'ok') { ljud.kop(); toast(T(['Thank you! {0} is yours.', 'Tack! {0} är din.'], T(KOP[k].namn))); if (G.modal === 'kop' || G.modal === 'fast') { if (G.modal === 'kop') stang(); } }
  else if (r === 'pending') toast(T(['Waiting for approval', 'Väntar på godkännande']));
  else if (r === 'error') toast(T(['The purchase did not go through', 'Köpet gick inte igenom']));
}

// ---------- rutorna ----------
function rutaGava(nu) {
  const info = T(['A gift for every day you play: +10% each day, up to double coins. Miss a day and you keep it all.', 'En gåva varje dag du spelar: +10 % per dag, upp till dubbla mynt. Missar du en dag står allt kvar.']);
  const mer = Math.max(0, wrap(info, Math.min(220, V.W - 8) - 12, 1).length - 2) * 10;   // långa språk får en högre ruta
  const R = ruta(T(['DAILY GIFT', 'DAGENS GÅVA']), 220, 200 + mer, 'rod', stang);
  const redo = S.gava.datum !== idag(), dagNr = S.gava.kort % 7, sv = svitNu();
  stycke(info, R.x, R.y, R.w, { color: MORK, lh: 10 });
  const cw = Math.floor((R.w - 9) / 4), ch = 44;
  GAVOR.forEach((gv, i) => {
    const x = R.x + (i % 4) * (cw + 3) + (i >= 4 ? Math.round((cw + 3) / 2) : 0), y = R.y + 24 + mer + Math.floor(i / 4) * (ch + 4);
    const tagen = i < (redo ? dagNr : ((S.gava.kort - 1) % 7) + 1), nuKort = i === dagNr && redo;
    bild(rad(cw, ch, nuKort ? 'gul' : tagen ? 'gra' : 'papper'), x, y);
    text(T(['Day {0}', 'Dag {0}'], i + 1), x + cw / 2, y + 3, { color: MORK, align: 'c' });
    bild(ikon(gv.overrask ? 'gava' : gv.stor ? 'kista' : gv.bogser && !gv.mynt ? 'bogsera' : 'mynt'), x + (cw >> 1) - 7, y + 13);
    text(gv.overrask ? '?' : gv.mynt ? tal(Math.round(gv.mynt * (1 + Math.min(1, sv * 0.1)))) : `x${gv.bogser}`, x + cw / 2, y + 31, { color: MORK, align: 'c' });
    if (tagen) bild(ikon('bock'), x + cw - 13, y + ch - 13);
  });
  const by = R.y + R.h - 26;
  if (sv > 1) text(T(['{0} days played: +{1}%', '{0} speldagar: +{1} %'], sv, Math.min(100, sv * 10)), R.x + R.w / 2, by - 12, { color: '#c8642a', align: 'c' });
  // efter gåvan leder samma knapp till dagens stockning
  const dagen = !redo && S.bana >= 3 && !(S.dag.datum === idag() && S.dag.klar);
  knappa('gava-ta', R.x + 20, by, R.w - 40, 24, redo ? T(['TAKE GIFT', 'TA EMOT']) : dagen ? T(['PLAY DAILY JAM', 'SPELA DAGENS']) : T(['COME BACK TOMORROW', 'KOM TILLBAKA I MORGON']), () => {
    if (dagen) { spela('dag'); return; }
    if (!redo) { stang(); return; }
    const gv = GAVOR[dagNr], f = 1 + Math.min(1, sv * 0.1);
    const gm = Math.round((gv.mynt || 0) * f); ge({ mynt: gm, bogser: gv.bogser || 0, angra: gv.angra || 0 }); flygMynt(gm, R.x + (dagNr % 4) * (cw + 3) + (cw >> 1), R.y + 40 + mer + (dagNr > 3 ? ch : 0));
    S.gava.kort++; S.gava.datum = idag(); spara(true); ljud.fanfar(); st8('gava');
    toast(T(['Gift received!', 'Gåvan är din!'])); if (S.bana < 3 || (S.dag.datum === idag() && S.dag.klar)) stang();
  }, { farg: redo || dagen ? 'gron' : 'bla', ikon: dagen ? 'kalender' : null });
}
function rutaPaus() {
  const R = ruta(T(['PAUSE', 'PAUS']), 180, 150, 'bla', stang);
  knappa('paus-fortsatt', R.x, R.y + 4, R.w, 26, T(['CONTINUE', 'FORTSÄTT']), stang, { farg: 'gron', ikon: 'pil' });
  knappa('paus-om', R.x, R.y + 36, R.w, 26, T(['RESTART', 'BÖRJA OM']), () => { spel.borjaOm(); stang(); }, { farg: 'orange', ikon: 'angra' });
  knappa('paus-installningar', R.x, R.y + 68, R.w, 26, T(['SETTINGS', 'INSTÄLLNINGAR']), () => oppna('installningar', 'paus'), { farg: 'bla', ikon: 'kugg' });
  knappa('paus-hem', R.x, R.y + 100, R.w, 26, T(['TO THE MAP', 'TILL KARTAN']), () => till('start'), { farg: 'gra', ikon: 'hem' });
}
function rutaInstallningar() {
  const R = ruta(T(['SETTINGS', 'INSTÄLLNINGAR']), 210, 286, 'bla', () => (G.data === 'paus' ? oppna('paus') : stang()));
  const rd = (id, y, ik, namn, varde, fn, farg = 'gron') => { bild(ikon(ik), R.x, y + 4); text(namn, R.x + 18, y + 8, { color: MORK }); const bw = Math.max(textW(varde) + 10, Math.min(60, R.w - 24 - textW(namn))); knappa(id, R.x + R.w - bw, y + 2, bw, 20, varde, fn, { farg }); };
  let y = R.y + 2;
  rd('inst-musik', y, 'musik', T(['Music', 'Musik']), S.ljud.musik ? T(['ON', 'PÅ']) : T(['OFF', 'AV']), () => satLjud('musik', !S.ljud.musik), S.ljud.musik ? 'gron' : 'gra'); y += 25;
  rd('inst-ljud', y, 'ljud', T(['Sounds', 'Ljud']), S.ljud.eff ? T(['ON', 'PÅ']) : T(['OFF', 'AV']), () => satLjud('eff', !S.ljud.eff), S.ljud.eff ? 'gron' : 'gra'); y += 25;
  rd('inst-notis', y, 'klocka', T(['Notifications', 'Notiser']), notisOn() ? T(['ON', 'PÅ']) : T(['OFF', 'AV']), () => setNotis(!notisOn()), notisOn() ? 'gron' : 'gra'); y += 25;
  rd('inst-sprak', y, 'karta', T(['Language', 'Språk']), SPRAK.toUpperCase(), () => oppna('sprak'), 'bla'); y += 25;
  rd('inst-guide', y, 'tips', T(['Guide with Gus', 'Guiden med Gus']), T(['AGAIN', 'IGEN']), () => { guide.omstart(); spela('bana', 1); }, 'gul'); y += 25;
  rd('inst-aterstall', y, 'butik', T(['Purchases', 'Köp']), T(['RESTORE', 'ÅTERSTÄLL']), async () => { const n = await restore(false); toast(typeof n === 'number' ? T(['{0} purchases restored', '{0} köp återställda'], n) : T(['Purchases are made in the app', 'Köpen görs i appen'])); }, 'bla'); y += 25;
  rd('inst-betyg', y, 'stjarna', T(['Rate the game', 'Betygsätt spelet']), T(['RATE', 'BETYG']), () => oppnaLank(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`), 'gul'); y += 25;
  rd('inst-fler', y, 'spel', T(['More games', 'Fler spel']), T(['SHOW', 'VISA']), () => oppna('flerspel'), 'lila'); y += 25;
  rd('inst-integritet', y, 'las', T(['Privacy & support', 'Integritet och support']), T(['OPEN', 'ÖPPNA']), () => oppnaLank(WEB + 'privacy.html'), 'bla'); y += 28;
  text(`${T(['Version', 'Version'])} ${VERSION}${G.info?.paket && G.info.paket !== 'builtin' ? ' · ' + G.info.paket : ''}`, R.x + R.w / 2, y, { color: '#9c7a48', align: 'c' });
}
function rutaSprak() {
  const R = ruta(T(['LANGUAGE', 'SPRÅK']), 200, 290, 'bla', () => oppna('installningar'));
  SPRAKLISTA.forEach(([k, namn], i) => {
    const x = R.x + (i % 2) * ((R.w >> 1) + 2), y = R.y + Math.floor(i / 2) * 32;
    knappa('sprak-' + k, x, y, (R.w >> 1) - 2, 28, namn, () => bytSprak(k), { farg: k === SPRAK ? 'gul' : 'bla' });
  });
}
function rutaGata() {
  const gi = G.data, R = ruta((GATOR[gi].natt ? T(['NIGHT', 'NATT']) + ': ' : '') + T(GATOR[gi].namn).toUpperCase(), 216, 250, 'orange', stang);
  stycke(T(GATOR[gi].nytt), R.x, R.y, R.w, { color: MORK, lh: 10, align: 'c' });
  const cw = Math.floor((R.w - 12) / 4);
  for (let k = 0; k < PER_GATA; k++) {
    const n = gi * PER_GATA + k + 1, x = R.x + (k % 4) * (cw + 4), y = R.y + 24 + Math.floor(k / 4) * 38, oppen = n <= S.bana;
    knappa('bana-' + n, x, y, cw, 34, String(n), () => { if (oppen) spela('bana', n); }, { farg: !oppen ? 'gra' : arBoss(n) ? 'rod' : S.stj[n] ? 'gron' : 'gul', inaktiv: !oppen });
    const st = S.stj[n] || 0;
    for (let s = 0; s < 3; s++) { const sx = x + (cw >> 1) - 9 + s * 6, c = s < st ? '#fff0a0' : '#4a4442'; rect(sx + 2, y + 23, 1, 1, c); rect(sx, y + 24, 5, 1, c); rect(sx + 1, y + 25, 3, 1, s < st ? '#f8d048' : c); rect(sx + 1, y + 26, 1, 1, s < st ? '#f8d048' : c); rect(sx + 3, y + 26, 1, 1, s < st ? '#f8d048' : c); }
  }
}
// ett nytt resultat: raderna räknas ut en gång, så att rutan inte ändrar sig medan den visas
let nyckelVisad = false;
function nyttResultat(r) {
  G.klarT = 0; G.stj0 = G.stj1 = G.stj2 = 0; if (!r) return;
  flygMynt(r.mynt + (r.marken?.mynt || 0), V.W / 2 - 30, V.top + (V.H - V.top - V.bot) / 2 - 20, 1250);
  const bana = spel.P.typ === 'bana';
  if (spel.P.typ === 'dag' && spel.P.dagsForsta) dagensResultat(r);
  if (spel.P.typ === 'jam') { r.jam = spel.P.k; return; }
  // en liten rad om Guldnyckeln, högst en gång per pass och aldrig samma gång som veteranbilarna
  if (bana && r.prov && !harVeteran()) r.rad = 'veteran';
  else if (bana && !harNyckel() && !nyckelVisad && spel.P.nr >= 8 && guide.aktiv() === false) { r.rad = 'nyckel'; nyckelVisad = true; st8('nyckelrad'); }
  // nästa bygge: det billigaste som är öppet
  const u = ALLT.filter((q) => oppen(q) && (S.gar.upp[q.id] || 0) < q.pris.length).sort((p, q) => p.pris[S.gar.upp[p.id] || 0] - q.pris[S.gar.upp[q.id] || 0])[0];
  if (u && !guide.aktiv() && !r.marken?.nya.length) r.bygge = { u, pris: u.pris[S.gar.upp[u.id] || 0] };
}
// dagens stockning: kompisarnas krockar och tid, och bilden att dela
function dagensResultat(r) {
  const D = S.dag, datum = new Date().toLocaleDateString(SPRAK, { day: 'numeric', month: 'short' });
  r.dagens = { krock: D.krock, tid: D.tid, latt: D.latt };
  r.bild = { datum, stj: r.stj, krock: D.krock, tid: D.tid, fil: null };
  try { dagsBild(spel.P.borjan, r.bild).toBlob((b) => { if (b) r.bild.fil = new File([b], 'car-parking-puzzle.png', { type: 'image/png' }); }, 'image/png'); } catch { /* då delas bara texten */ }
  if (D.latt) return;
  const ordna = (l) => (l || []).map((v) => ({ namn: v.namn || v.kod, ...(v.dagens || {}), har: !!v.dagens })).sort((a, b) => b.har - a.har || a.krock - b.krock || a.tid - b.tid).slice(0, 3);
  r.kompisar = ordna(vanner.cachad()?.vanner.map((v) => ({ ...v, dagens: null }))); const n = r.kompisar.length;
  vanner.lista().then((l) => { if (l && !l.cachad && n) r.kompisar = ordna(l.vanner).slice(0, n); }).catch(() => {});
}
// en rad med namn, krockar och tid
function resRad(x, y, w, namn, d, jag) {
  bild(rad(w, 17, jag ? 'gul' : 'papper'), x, y); let s = String(namn); while (textW(s) > w - 74 && s.length > 3) s = s.slice(0, -1);
  text(s, x + 6, y + 4, { color: MORK });
  if (d) { text(klock(d.tid), x + w - 6, y + 4, { color: MORK, align: 'r' }); bild(ikon('krock'), x + w - 62, y + 1); text(String(d.krock), x + w - 46, y + 4, { color: d.krock ? '#a8383a' : '#4c8a36' }); }
  else text('–', x + w - 6, y + 4, { color: '#9c7a48', align: 'r' });
}
const evigt = (x, y) => { for (const [a, b, w, h] of [[1, 1, 3, 1], [0, 2, 1, 3], [1, 5, 3, 1], [4, 2, 1, 1], [5, 3, 1, 1], [6, 4, 1, 1], [4, 4, 1, 1], [6, 2, 1, 1], [7, 1, 3, 1], [10, 2, 1, 3], [7, 5, 3, 1]]) rect(x + a, y + b, w, h, '#3c7a2c'); };
const rakna = () => { G.klarT = 0; G.stj0 = G.stj1 = G.stj2 = 0; };
function rutaKlar(nu) {
  const r = G.data || spel.P.resultat || { stj: 3, mynt: 0 }, bana = spel.P.typ === 'bana', n = spel.P.nr, gi = gataFor(n), nyG = bana && r.nyGata && GATOR[gataFor(n + 1)], W = Math.min(210, V.W - 8) - 12;
  if (r.rad && (r.rad === 'veteran' ? harVeteran() : harNyckel())) r.rad = null;
  const krockS = r.krock > 0 ? (r.krock === 1 ? T(['1 crash. No crashes gives three stars.', '1 krock. Utan krockar blir det tre stjärnor.']) : T(['{0} crashes. No crashes gives three stars.', '{0} krockar. Utan krockar blir det tre stjärnor.'], r.krock)) : '';
  const malS = nyG ? T(['{0}: {1}', '{0}: {1}'], T(gataNamn(gataFor(n + 1))), T(nyG.nytt)) : bana && GATOR[gi + 1] ? T(['{0}/20 to {1}', '{0}/20 till {1}'], n % PER_GATA, T(gataNamn(gi + 1))) : '';
  const hoj = (s) => (s ? wrap(s, W, 1).length * 10 + 4 : 0), hk = hoj(krockS), hm = hoj(malS), hb = r.bygge ? 28 : 0, hr = r.rad ? 27 : 0, ha = r.marken?.nya.length ? 28 : 0, dg = r.dagens, kr = dg && !dg.latt ? Math.max(1, r.kompisar.length) : 0, hd = dg ? 20 + kr * 19 + 3 : 0, jam = r.jam;
  const R = ruta(nyG ? T(['NEW STREET OPEN!', 'NY GATA ÖPPEN!']) : T(['JAM CLEARED!', 'STOCKNINGEN LÖST!']), 210, 19 + 54 + hk + hm + hb + hr + ha + hd + 28 + 6 + 26 + 10, 'gron');
  bild(gus(Math.floor(nu / 400) % 2, true), R.x + 6, R.y + 14);
  const t0 = G.klarT || (G.klarT = nu);
  for (let i = 0; i < 3; i++) {
    const visas = nu - t0 > 250 + i * 300;
    if (visas && !G['stj' + i]) { G['stj' + i] = 1; if (i < r.stj) ljud.stjarna(i); }
    bild(storStjarna(visas && i < r.stj), R.x + R.w / 2 - 41 + i * 28, R.y + 4 - (i === 1 ? 4 : 0) - (visas && i < r.stj && nu - t0 < 370 + i * 300 ? 3 : 0));
  }
  // mynten, och hur mycket garaget lade till
  const ms = `+${tal(r.mynt)}${harNyckel() ? ' x2' : ''}`, gs = r.gar > 0 ? T(['garage +{0}', 'garaget +{0}'], tal(r.gar)) : '', mb = 16 + textW(ms) + (gs ? 8 + textW(gs) : 0), mx = Math.round(R.x + R.w / 2 + 6 - mb / 2);
  if (jam) text(jam.egen ? T(['Your own jam', 'Din egen bana']) : T(['Built by {0}', 'Byggd av {0}'], jam.namn), R.x + R.w / 2 + 6, R.y + 38, { color: '#7c4a2a', align: 'c' });
  else bild(ikon('mynt'), mx, R.y + 34); if (!jam) text(ms, mx + 16, R.y + 38, { color: MORK }); if (gs) text(gs, mx + 24 + textW(ms), R.y + 38, { color: '#4c8a36' });
  let y = R.y + 54;
  if (krockS) { stycke(krockS, R.x, y, R.w, { color: '#a8383a', lh: 10, align: 'c' }); y += hk; }
  if (malS) { stycke(malS, R.x, y, R.w, { color: nyG ? '#4c8a36' : '#7c4a2a', lh: 10, align: 'c' }); y += hm; }
  if (dg) {
    resRad(R.x, y, R.w, T(['You', 'Du']), dg, true); y += 20;
    if (kr && !r.kompisar.length) { bild(rad(R.w, 17), R.x, y); text(T(['Compare with a friend', 'Jämför med en kompis']), R.x + 6, y + 4, { color: '#7c4a2a' }); text('>', R.x + R.w - 6, y + 4, { color: '#9c7a48', align: 'r' }); zon('res-bjud', R.x, y - 2, R.w, 21, () => { ljud.klick(); bjudIn(vanner.kod()); }); y += 19; }
    for (const v of r.kompisar || []) { resRad(R.x, y, R.w, v.namn, v.har ? v : null); y += 19; }
    y += 3;
  }
  if (r.bygge) {
    const { u, pris } = r.bygge, m = visMynt(), kan = m >= pris;
    bild(rad(R.w, 25), R.x, y); bild(ikon(u.ikon), R.x + 4, y + 5);
    text(T(u.namn), R.x + 22, y + 3, { color: MORK }); if (kan) text(T(['Can be built!', 'Går att bygga!']), R.x + R.w - 6, y + 3, { color: '#4c8a36', align: 'r' });
    matare(R.x + 22, y + 12, R.w - 28, 9, m / pris, `${tal(Math.min(m, pris))}/${tal(pris)}`); y += hb;
  }
  if (ha) { markesRad(R.x, y, R.w, r.marken, 'klar'); y += ha; }
  if (r.rad) {   // en rad om ett köp, utan egen ruta
    const vetr = r.rad === 'veteran';
    bild(rad(R.w, 24, 'gul'), R.x, y); bild(ikon(vetr ? 'veteran' : 'nyckel'), R.x + 4, y + 4);
    text(vetr ? T(KOP.veteran.namn) : T(['With the Key: +{0}', 'Med nyckeln: +{0}'], tal(r.mynt * 2)), R.x + 22, y + 8, { color: MORK });
    if (vetr) text(priceText('veteran'), R.x + R.w - 8, y + 8, { color: '#4c8a36', align: 'r' }); else text('>', R.x + R.w - 8, y + 8, { color: '#9c7a48', align: 'r' });
    zon('res-kop', R.x, y, R.w, 24, () => { ljud.klick(); oppna('kop', { k: r.rad, tillbaka: 'klar', fran: vetr ? 'provkorning' : 'resultatet' }); }); y += hr;
  }
  const hem = !bana || nyG;   // en ny gata visas på kartan, där låset spricker
  const tillBygge = jam?.egen;
  knappa('res-nasta', R.x, y, R.w, 28, tillBygge ? T(['BACK TO BUILDING', 'TILLBAKA TILL BYGGET']) : hem ? T(['TO THE MAP', 'TILL KARTAN']) : T(['NEXT LEVEL', 'NÄSTA BANA']), () => { rakna(); if (tillBygge) { till('bygg'); return; } efterBana(() => { if (!hem) { spela('bana', S.bana); return; } till('start'); if (nyG) G.lasupp = { gata: gataFor(S.bana), t0: performance.now() + 250 }; }); }, { farg: 'gron', ikon: hem ? 'hem' : 'pil' });
  if (jam && !jam.egen) knappa('res-byggny', R.x, y + 34, (R.w >> 1) - 2, 26, T(['BUILD ONE', 'BYGG EN']), () => { rakna(); byggNy(); }, { farg: 'orange' });
  else if (jam) knappa('res-skicka', R.x, y + 34, (R.w >> 1) - 2, 26, T(['SEND', 'SKICKA']), () => { rakna(); till('bygg'); oppna('skicka', { bana: byggare.koda(byggare.banan()) }); }, { farg: 'bla', ikon: 'dela' });
  else knappa('res-garage', R.x, y + 34, (R.w >> 1) - 2, 26, T(['GARAGE', 'GARAGET']), () => { rakna(); efterBana(() => { if (r.bygge) G.hamn = !!r.bygge.u.tomt; till('garage'); }); }, { farg: 'bla', ikon: 'garage' });
  if (dg) knappa('res-dela', R.x + (R.w >> 1) + 2, y + 34, (R.w >> 1) - 2, 26, T(['SHARE', 'DELA']), async () => { st8('dagens_delad'); if ((await delaDagens(r.bild)) === 'kopierad') toast(T(['Copied!', 'Kopierat!'])); }, { farg: 'lila', ikon: 'dela' });
  else knappa('res-igen', R.x + (R.w >> 1) + 2, y + 34, (R.w >> 1) - 2, 26, T(['AGAIN', 'IGEN']), () => { rakna(); spel.borjaOm(); stang(); }, { farg: 'orange', ikon: 'angra' });
  // den som hoppade över guiden får rådet om garaget här, utan att något spärras
  if (S.guide.hoppad && !S.sedd.rad_garage && n === 1 && bana) { const m = window.__zon('res-garage'); lapp(T(guide.STEG[1].text), nu, m.y + m.h + 22, 'gusrad', () => { S.sedd.rad_garage = 1; ljud.klick(); }, m.x + (m.w >> 1)); }
}
// efter en klarad bana: notisfrågan, betygsfrågan och erbjudandena, en sak i taget
function efterBana(sedan) {
  const r = spel.P.resultat || {};
  if (spel.P.typ === 'jam') { stang(); sedan(); return; }
  if (spel.P.typ === 'bana' && spel.P.nr >= 2 && canAsk() && guide.aktiv() === false) { G.flera = sedan; oppna('notis'); return; }
  if (S.visaNyckel && !harNyckel() && farErbjuda()) { S.visaNyckel = false; harErbjudit(); spara(); G.flera = sedan; oppna('kop', { k: 'nyckel', erbjud: true, fran: 'efter_angra' }); return; }
  if (r.stj === 3 || r.nyGata || spel.P.typ === 'dag') gladStund(r.nyGata ? 'gata' : spel.P.typ === 'dag' ? 'dagens' : 'tre', speldagar());
  stang(); sedan();
}
function rutaRus(nu) {
  const r = G.data, ha = r.marken?.nya.length ? 28 : 0, full = r.skal === 'full', w = 200, R = ruta(full ? T(['CAR PARK FULL!', 'PARKERINGEN ÄR FULL!']) : T(['TIME IS UP!', 'TIDEN ÄR SLUT!']), w, 19 + 78 + (r.mynt ? 18 : 0) + ha + 34 + 30 + 8, full ? 'rod' : 'gron');
  bild(gus(Math.floor(nu / 400) % 2, !full), R.x + 6, R.y + 12);
  text(String(r.ut), R.x + R.w / 2 + 8, R.y + 6, { color: '#4c8a36', align: 'c', scale: 3 }); text(T(['cars out', 'bilar ut']), R.x + R.w / 2 + 8, R.y + 34, { color: MORK, align: 'c' });
  const puls = r.nytt && Math.floor(nu / 300) % 2; text(r.nytt ? T(['NEW RECORD!', 'NYTT REKORD!']) : T(['Your record: {0}', 'Ditt rekord: {0}'], r.rek), R.x + R.w / 2, R.y + 54, { color: r.nytt ? (puls ? '#c8642a' : '#a8383a') : '#7c4a2a', align: 'c' });
  let y = R.y + 70; if (r.mynt) { const ms = `+${tal(r.mynt)}`, x = Math.round(R.x + R.w / 2 - (textW(ms) + 16) / 2); bild(ikon('mynt'), x, y); text(ms, x + 16, y + 4, { color: MORK }); y += 18; }
  if (ha) { markesRad(R.x, y, R.w, r.marken, 'rusklar'); y += ha; }
  knappa('rus-igen', R.x, y + 4, R.w, 28, T(['AGAIN', 'IGEN']), () => spela('rus'), { farg: 'gron', ikon: 'pil' });
  knappa('rus-hem', R.x, y + 37, R.w, 26, T(['TO THE MAP', 'TILL KARTAN']), () => till('start'), { farg: 'bla', ikon: 'hem' });
}
// ---------- bilalbumet: 24 klistermärken i fyra serier ----------
const siluett = new Map();
// märkets bild: fordonet, eller urblekt tills det är insamlat (så att man ser vilken färg som fattas)
function markeBild(m, har) {
  const key = m.k + har; if (siluett.has(key)) return siluett.get(key);
  const im = m.typ === 'tag' ? lokBild() : fordonBild({ typ: m.typ, farg: m.farg, len: m.typ === 'turist' ? 3 : ['bil', 'taxi', 'glass', 'traktor'].includes(m.typ) ? 2 : 3, dir: 1, id: 0 }, m.typ === 'bil' || m.typ === 'taxi' || m.typ === 'glass' || m.typ === 'traktor' ? 20 : 18, !!m.vet);
  let ut = im;
  if (!har) { ut = document.createElement('canvas'); ut.width = im.width; ut.height = im.height; const q = ut.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(232,214,178,.68)'; q.fillRect(0, 0, im.width, im.height); }
  siluett.set(key, ut); return ut;
}
const visaAlbum = (fran) => { st8('album_oppnad'); S.album.nya = 0; spara(); oppna('album', fran); };
function markesRad(x, y, w, M, fran) {
  const s = M.serier[0];
  bild(rad(w, 25, 'gul'), x, y); bild(ikon('album'), x + 4, y + 5);
  text(s ? T(['Series full: {0}', 'Full serie: {0}'], T(s.namn)) : M.nya.length > 1 ? T(['{0} new stickers!', '{0} nya klistermärken!'], M.nya.length) : T(['New sticker!', 'Nytt klistermärke!']), x + 22, y + 3, { color: MORK });
  text(s ? T(['+{0} coins', '+{0} mynt'], tal(M.mynt)) : T(['Car album {0}/{1}', 'Bilalbumet {0}/{1}'], antalMarken(), MARKEN.length), x + 22, y + 13, { color: s ? '#4c8a36' : '#8a6840' });
  if (!s) { const im = markeBild(M.nya[0], true); bild(im, x + w - im.width - 4, y + 12 - (im.height >> 1)); } else text('>', x + w - 6, y + 8, { color: '#9c7a48', align: 'r' });
  zon('res-album', x, y - 1, w, 27, () => { ljud.klick(); visaAlbum(fran); });
}
function rutaAlbum() {
  const fran = G.data, R = ruta(T(['CAR ALBUM', 'BILALBUMET']) + ` ${antalMarken()}/${MARKEN.length}`, 216, 330, 'lila', () => (fran ? oppna(fran, spel.P.resultat) : stang()));
  const info = T(['Drive cars out to collect stickers. A full series gives coins.', 'Kör ut bilar och samla klistermärken. En full serie ger mynt.']), ih = wrap(info, R.w, 1).length * 10 + 3;
  stycke(info, R.x, R.y, R.w, { color: MORK, lh: 10, align: 'c' });
  const y0 = R.y + ih, h = R.h - ih, cw = Math.floor((R.w - 4) / 3), ch = 40, sh = 18 + ch * 2 + 6, max = Math.max(0, SERIER.length * sh - h);
  G.rull = Math.max(0, Math.min(max, G.rull));
  g.save(); g.beginPath(); g.rect(R.x, y0, R.w, h); g.clip();
  SERIER.forEach((s, i) => {
    const y = y0 + i * sh - G.rull, full = fullSerie(s); if (y > y0 + h || y + sh < y0) return;
    text(T(s.namn), R.x + 2, y + 5, { color: MORK });
    if (full) bild(ikon('bock'), R.x + R.w - 14, y + 1); else { const ms = `+${tal(s.mynt)}`; text(ms, R.x + R.w - 2, y + 5, { color: '#4c8a36', align: 'r' }); bild(ikon('mynt'), R.x + R.w - 18 - textW(ms), y + 1); }
    s.bilar.forEach((m, k) => {
      const x = R.x + (k % 3) * (cw + 2), yy = y + 17 + Math.floor(k / 3) * (ch + 1), har = harMarke(m), im = markeBild(m, har);
      bild(rad(cw, ch - 1, har ? 'gul' : 'papper'), x, yy); bild(im, x + ((cw - im.width) >> 1), yy + 14 - (im.height >> 1));
      if (har) bild(ikon('stjarna'), x + cw - 13, yy + ch - 15); else matare(x + 6, yy + 27, cw - 12, 9, (S.album.n[m.k] || 0) / m.n, `${S.album.n[m.k] || 0}/${m.n}`);
      if (har && s.id === 'veckan') { const nm = T(VECKOFORDON[m.k]); if (textW(nm) <= cw - 16) text(nm, x + 5, yy + 28, { color: '#7c4a2a' }); }
    });
  });
  g.restore();
  rullZon(R.x, y0, R.w, h, () => G.rull, (v) => { G.rull = v; });
}
// ---------- kompisbanor: de man har fått, de man har byggt, och en kod ----------
let JAMAR = null, jamT = 0;
const jamar = () => { if (Date.now() - jamT > 15000) { jamT = Date.now(); vanner.jamar().then((j) => { if (j) JAMAR = j; }).catch(() => {}); } return JAMAR || vanner.jamarCachad() || { in: [], ut: [] }; };
function rutaJamar() {
  const R = ruta(T(['FRIEND JAMS', 'KOMPISBANOR']), 216, 290, 'orange', () => oppna('vanner')), J = jamar();
  knappa('jam-bygg', R.x, R.y, (R.w >> 1) - 2, 26, T(['BUILD ONE', 'BYGG EN']), byggNy, { farg: 'gron' });
  knappa('jam-kod', R.x + (R.w >> 1) + 2, R.y, (R.w >> 1) - 2, 26, T(['ENTER CODE', 'SKRIV KOD']), () => { const s = window.prompt(T(['The code of the jam (six characters)', 'Banans kod (sex tecken)'])); const k = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (k.length === 6) spelaJam(k); else if (s) toast(T(['No jam has that code', 'Ingen bana har den koden'])); }, { farg: 'bla' });
  const ly = R.y + 32, lh = R.h - 34, rader = [...J.in.map((j) => ['in', j]), ...J.ut.map((j) => ['ut', j])];
  if (!rader.length) { bild(gus(Math.floor(performance.now() / 400) % 2, true), R.x + R.w / 2 - 13, ly + 14); stycke(T(['Place the cars yourself and send the jam to a friend. Gus checks that it can be solved.', 'Ställ ut bilarna själv och skicka banan till en kompis. Gus kollar att den går att lösa.']), R.x, ly + 48, R.w, { color: '#7c4a2a', lh: 10, align: 'c' }); return; }
  const H1 = 30, max = Math.max(0, rader.length * H1 - lh); G.rull = Math.max(0, Math.min(max, G.rull));
  g.save(); g.beginPath(); g.rect(R.x, ly, R.w, lh); g.clip();
  rader.forEach(([typ, j], i) => {
    const y = ly + i * H1 - G.rull; if (y > ly + lh || y + H1 < ly) return; const har = j.tid != null;
    bild(rad(R.w, H1 - 3, typ === 'in' && !har ? 'gul' : 'papper'), R.x, y);
    text(typ === 'in' ? j.namn : j.till ? T(['To {0}', 'Till {0}'], j.till) : T(['Code {0}', 'Kod {0}'], j.jam), R.x + 6, y + 4, { color: MORK });
    if (har) { text(typ === 'in' ? T(['You:', 'Du:']) : T(['Solved: {0}', 'Löst: {0}'], j.losta), R.x + 6, y + 15, { color: '#9c7a48' }); const x = R.x + (typ === 'in' ? 12 + textW(T(['You:', 'Du:'])) : 12 + textW(T(['Solved: {0}', 'Löst: {0}'], j.losta))); bild(ikon('krock'), x, y + 12); text(`${j.krock}  ${klock(j.tid)}`, x + 16, y + 15, { color: '#7c4a2a' }); }
    else text(typ === 'in' ? T(['New jam for you!', 'Ny bana till dig!']) : T(['Not solved yet', 'Inte löst än']), R.x + 6, y + 15, { color: typ === 'in' ? '#c8642a' : '#9c7a48' });
    if (typ === 'in') knappa('jam-spela-' + j.jam, R.x + R.w - 56, y + 3, 52, 20, har ? T(['AGAIN', 'IGEN']) : T(['PLAY', 'SPELA']), () => spelaJam(j.jam), { farg: har ? 'bla' : 'gron' });
    else knappa('jam-dela-' + j.jam, R.x + R.w - 56, y + 3, 52, 20, T(['SHARE', 'DELA']), () => delaJam(j.jam).then((s) => { if (s === 'kopierad') toast(T(['Copied!', 'Kopierat!'])); }), { farg: 'lila' });
  });
  g.restore(); rullZon(R.x, ly, R.w, lh, () => G.rull, (v) => { G.rull = v; });
}
async function skickaJam(bana, till, namn) {
  if (G.skickar) return; G.skickar = true; const r = await vanner.jamNy(bana, till); G.skickar = false;
  if (!r.ok) { toast(r.fel === 'manga' ? T(['You have sent 20 jams today', 'Du har skickat 20 banor i dag']) : T(['No connection', 'Inget nät'])); return; }
  st8('bygg_skickad'); S.utkast = ''; spara(true); jamT = 0; ljud.fanfar(); G.modal = 'skickad'; G.data = { jam: r.jam, namn };
}
function rutaSkicka() {
  const l = (vanner.cachad()?.vanner || []).slice(0, 6), R = ruta(T(['SEND THE JAM', 'SKICKA BANAN']), 200, 19 + 24 + l.length * 29 + 34 + 10, 'gron', stang), bana = G.data.bana;
  text(l.length ? T(['Who gets to solve it?', 'Vem får lösa den?']) : T(['Share it with a code', 'Dela den med en kod']), R.x + R.w / 2, R.y + 4, { color: MORK, align: 'c' });
  l.forEach((v, i) => knappa('skicka-' + v.kod, R.x, R.y + 20 + i * 29, R.w, 25, v.namn || v.kod, () => skickaJam(bana, v.kod, v.namn), { farg: 'bla' }));
  knappa('skicka-kod', R.x, R.y + 22 + l.length * 29, R.w, 28, T(['GET A CODE TO SHARE', 'FÅ EN KOD ATT DELA']), () => skickaJam(bana, null, null), { farg: 'gron', ikon: 'dela' });
}
function rutaSkickad(nu) {
  const d = G.data, R = ruta(T(['JAM SENT!', 'BANAN ÄR SKICKAD!']), 200, 178, 'gron', () => { till('start'); oppna('jamar'); });
  bild(gus(Math.floor(nu / 400) % 2, true), R.x + R.w / 2 - 13, R.y);
  stycke(d.namn ? T(['{0} will find it under Friends. This code works for everyone else.', '{0} hittar den under Kompisar. Koden fungerar för alla andra.'], d.namn) : T(['Anyone with this code can play your jam.', 'Alla som har koden kan spela din bana.']), R.x, R.y + 34, R.w, { color: MORK, lh: 10, align: 'c' });
  text(d.jam, R.x + R.w / 2, R.y + 76, { color: '#4c8a36', align: 'c', scale: 2 });
  knappa('skickad-dela', R.x, R.y + 98, R.w, 26, T(['SHARE THE CODE', 'DELA KODEN']), () => delaJam(d.jam).then((s) => { if (s === 'kopierad') toast(T(['Copied!', 'Kopierat!'])); }), { farg: 'lila', ikon: 'dela' });
  knappa('skickad-klar', R.x, R.y + 128, R.w, 24, T(['DONE', 'KLAR']), () => { till('start'); oppna('jamar'); }, { farg: 'bla' });
}
function rutaFast() {
  const B = spel.P.B, kv = B.fordon.filter((f) => !f.ute).length;
  const info = kv < 5 ? T(['Only {0} cars left! Carry on for at least one star, or start again and go for three.', 'Bara {0} bilar kvar! Fortsätt så får du minst en stjärna, eller börja om och ta tre.'], kv) : T(['Three crashes. Carry on for at least one star, or start again and go for three.', 'Tre krockar. Fortsätt så får du minst en stjärna, eller börja om och ta tre.']);
  const ih = wrap(info, Math.min(210, V.W - 8) - 12, 1).length * 10, paket = G.fastPaket && S.bogser === 0;
  const R = ruta(T(['OUT OF CRASHES', 'KROCKARNA ÄR SLUT']), 210, 23 + ih + 32 + 31 * 2 + (S.bogser > 0 ? 31 : paket ? 35 : 0) + 30, 'rod');
  stycke(info, R.x, R.y, R.w, { color: MORK, lh: 10, align: 'c' });
  for (let i = 0; i < 3; i++) bild(storStjarna(i === 0), R.x + R.w / 2 - 41 + i * 28, R.y + ih + 1);
  let y = R.y + ih + 31;
  const angraKan = harNyckel() || S.angra > 0;
  knappa('fast-angra', R.x, y, R.w, 26, T(['UNDO THE CRASH ({0})', 'ÅNGRA KROCKEN ({0})'], harNyckel() ? 'oo' : S.angra), () => { if (spel.anvandAngra()) { spel.P.lage = 'spel'; stang(); } else oppna('kop', { k: 'nyckel', tillbaka: 'fast', fran: 'slut_pa_angra' }); }, { farg: angraKan ? 'bla' : 'gra', ikon: 'angra' }); y += 31;
  knappa('fast-mynt', R.x, y, R.w, 26, T(['ONE MORE CRASH  {0}', 'EN KROCK TILL  {0}'], FORTSATT_PRIS), () => { if (spel.fortsattForMynt(FORTSATT_PRIS)) stang(); else forLite({ tillbaka: 'fast' }); }, { farg: S.mynt >= FORTSATT_PRIS ? 'gron' : 'gra', ikon: 'mynt' }); y += 31;
  if (S.bogser > 0) { knappa('fast-bogsera', R.x, y, R.w, 26, T(['TOW A CAR ({0})', 'BOGSERA EN BIL ({0})'], S.bogser), () => { spel.P.B.krock = 2; spel.startaBogsera(); stang(); }, { farg: 'orange', ikon: 'bogsera' }); y += 31; }
  else if (G.fastPaket) {
    bild(rad(R.w, 30, 'gul'), R.x, y);
    bild(ikon('bogsera'), R.x + 4, y + 8); text(T(KOP.bogser.namn), R.x + 22, y + 5, { color: MORK }); text(T(['{0} tows', '{0} bogseringar'], 5), R.x + 22, y + 16, { color: '#7c4a2a' });
    knappa('fast-kop-bogser', R.x + R.w - 56, y + 4, 52, 20, priceText('bogser'), async () => { await kopa('bogser'); if (S.bogser > 0) { spel.P.B.krock = 2; spel.startaBogsera(); stang(); } }, { farg: 'gron' }); y += 35;
  }
  knappa('fast-om', R.x, y, R.w, 26, T(['START AGAIN (FREE)', 'BÖRJA OM (GRATIS)']), () => { spel.borjaOm(); stang(); }, { farg: 'gra', ikon: 'angra' });
}
function rutaKop() {
  const k = G.data?.k || 'bogser', K = KOP[k];
  const tillbaka = () => (G.data?.tillbaka ? oppna(G.data.tillbaka) : G.flera ? (() => { const f = G.flera; G.flera = null; stang(); f(); })() : stang());
  const R = ruta(T(K.namn).toUpperCase(), 200, k === 'nyckel' ? 166 : 160, K.allt ? 'gul' : 'lila', tillbaka);
  bild(ikon(K.ikon), R.x + R.w / 2 - 7, R.y + 2);
  stycke(T(K.text), R.x, R.y + 22, R.w, { color: MORK, lh: 10, align: 'c' });
  // spelarens egna siffror, utan och med nyckeln
  if (k === 'nyckel') { const har = harNyckel(), m = medBonus(myntFor(S.bana, 3, false)), h = timme() / (har ? 2 : 1); [['mynt', T(['Coins per jam', 'Mynt per bana']), tal(m), tal(m * 2)], ['garage', T(['Garage per hour', 'Garaget per timme']), tal(h), tal(h * 2)], ['angra', T(['Undos', 'Ångra']), tal(S.angra), 'oo']].forEach(([ik, namn, a, b], i) => {
    const y = R.y + 44 + i * 19; bild(rad(R.w, 18), R.x, y); bild(ikon(ik), R.x + 3, y + 1); text(namn, R.x + 20, y + 5, { color: MORK });
    if (b === 'oo') evigt(R.x + R.w - 17, y + 5); else text(b, R.x + R.w - 6, y + 5, { color: '#3c7a2c', align: 'r' });
    const bw2 = b === 'oo' ? 11 : textW(b); text('>', R.x + R.w - 12 - bw2, y + 5, { color: '#9c7a48', align: 'r' }); text(a, R.x + R.w - 20 - bw2, y + 5, { color: '#9c7a48', align: 'r' });
  }); }
  // bilarna som ingår visas i rutan
  if (k === 'veteran' || k === 'kung') ['rod', 'bla', 'gron'].forEach((farg, i) => bild(fordonBild({ typ: 'bil', farg, len: 2, dir: 1 }, 24, true), Math.round(R.x + R.w / 2) - 77 + i * 52, R.y + 56));
  const own = !K.forbruk && S.kop.own[k];
  knappa('kop-ruta', R.x + 10, R.y + R.h - 34, R.w - 20, 28, own ? T(['OWNED', 'UPPLÅST']) : priceText(k), async () => { if (own) { tillbaka(); return; } await kopa(k); if (!K.forbruk && S.kop.own[k]) tillbaka(); else if (K.forbruk && G.modal === 'kop') tillbaka(); }, { farg: own ? 'gra' : 'gron' });
}
function rutaErbjudande() {
  const R = ruta(T(['NEW GARAGE OFFER', 'ERBJUDANDE: NYA GARAGET']), 210, 190, 'orange', stang);
  bild(ikon('garage'), R.x + R.w / 2 - 7, R.y + 2);
  stycke(T(KOP.start.text), R.x, R.y + 20, R.w, { color: MORK, lh: 10, align: 'c' });
  stycke(T(['Only once, for 72 hours.', 'Bara en gång, i 72 timmar.']), R.x, R.y + 52, R.w, { color: '#c8642a', lh: 10, align: 'c' });
  text(klock((S.erbjud.visad + 72 * 36e5 - Date.now()) / 1000), R.x + R.w / 2, R.y + 84, { color: '#c23e3a', align: 'c' });
  bild(fordonBild({ typ: 'taxi', farg: 'gul', len: 2, dir: 1 }, 27), Math.round(R.x + R.w / 2) - 27, R.y + 97);
  knappa('erbj-kop', R.x + 10, R.y + R.h - 34, R.w - 20, 28, priceText('start'), async () => { await kopa('start'); if (S.kop.own.start) stang(); }, { farg: 'gron' });
}
function rutaNotis() {
  const sedan = () => { const f = G.flera; G.flera = null; stang(); f?.(); };
  const R = ruta(T(['NOTIFICATIONS', 'NOTISER']), 210, 176, 'gul', () => { declineAsk(); sedan(); });
  bild(gus(Math.floor(performance.now() / 400) % 2, true), R.x + R.w / 2 - 13, R.y - 2);
  stycke(T(['Can Gus tell you when the daily jam is ready and when your garage till is full? No ads, just the game.', 'Får Gus säga till när dagens stockning är redo och när garagets kassa är full? Ingen reklam, bara spelet.']), R.x, R.y + 31, R.w, { color: MORK, lh: 10, align: 'c' });
  knappa('notis-ja', R.x + 4, R.y + R.h - 32, (R.w >> 1) - 6, 26, T(['YES', 'JA']), () => { askOnce(); sedan(); }, { farg: 'gron' });
  knappa('notis-nej', R.x + (R.w >> 1) + 2, R.y + R.h - 32, (R.w >> 1) - 6, 26, T(['NOT NOW', 'INTE NU']), () => { declineAsk(); sedan(); }, { farg: 'gra' });
}
function rutaVanner() {
  const R = ruta(T(['FRIENDS', 'KOMPISAR']), 216, 280, 'gron', stang);
  const kod = vanner.kod(), lista = vanner.cachad()?.vanner || [];
  text(T(['My code', 'Min kod']), R.x, R.y + 2, { color: MORK });
  text(kod || '------', R.x + R.w - 4, R.y + 2, { color: '#4c8a36', align: 'r' });
  knappa('van-bjud', R.x, R.y + 14, (R.w >> 1) - 2, 24, T(['INVITE', 'BJUD IN']), () => bjudIn(kod), { farg: 'gron', ikon: 'dela' });
  knappa('van-lagg', R.x + (R.w >> 1) + 2, R.y + 14, (R.w >> 1) - 2, 24, T(['ADD CODE', 'LÄGG TILL']), async () => {
    const s = window.prompt(T(['Your friend\'s six-digit code', 'Kompisens sexsiffriga kod']));
    const k2 = vanner.kodUrLank(s || ''); if (!k2) return;
    const r = await vanner.laggTill(k2); toast(r?.ok ? T(['Friend added!', 'Kompis tillagd!']) : T(['Could not add that code', 'Kunde inte lägga till koden']));
    vanner.lista().catch(() => {});
  }, { farg: 'bla' });
  const nyaJam = jamar().in.filter((j) => j.tid == null).length;
  knappa('van-jamar', R.x, R.y + 42, R.w, 26, nyaJam ? T(['FRIEND JAMS: {0} NEW', 'KOMPISBANOR: {0} NYA'], nyaJam) : T(['FRIEND JAMS', 'KOMPISBANOR']), () => { jamT = 0; oppna('jamar'); }, { farg: 'orange', ikon: 'bil', prick: nyaJam > 0 });
  let y = R.y + 74;
  if (!lista.length) stycke(T(['No friends yet. Share your code and see who clears the most streets of Pixelport.', 'Inga kompisar än. Dela din kod och se vem som klarar flest gator i Pixelport.']), R.x, y, R.w, { color: '#7c4a2a', lh: 10, align: 'c' });
  lista.slice(0, 6).forEach((v, i) => {
    bild(rad(R.w, 22), R.x, y + i * 25);
    if (v.inne) rect(R.x + 5, y + i * 25 + 8, 4, 4, '#86c04a');
    text(v.namn || v.kod, R.x + 14, y + i * 25 + 7, { color: MORK });
    text(T(['Level {0}', 'Bana {0}'], v.rang || 1), R.x + R.w - 6, y + i * 25 + 7, { color: '#7c4a2a', align: 'r' });
  });
  // Ny kod: raderar allt om installationen på kompisservern (två tryck, integritetspolicyn hänvisar hit)
  const fraga = G.nyKod && Date.now() - G.nyKod < 4000;
  knappa('van-nykod', R.x + (R.w >> 2), R.y + R.h - 22, R.w >> 1, 20, fraga ? T(['TAP AGAIN', 'TRYCK IGEN']) : T(['NEW CODE', 'NY KOD']), async () => {
    if (!fraga) { G.nyKod = Date.now(); toast(T(['Tap again to erase everything on the friend server', 'Tryck igen för att radera allt på kompisservern'])); return; }
    G.nyKod = 0;
    const r = await vanner.nollstall();
    toast(r.ok ? T(['New code: {0}', 'Ny kod: {0}'], r.kod || '------') : T(['No connection', 'Inget nät']));
  }, { farg: fraga ? 'rod' : 'gra' });
}
// «Fler spel»: listan från appar.8bitcat.io (flerspel8), den inbyggda med ikonerna i img/more/ när nätet saknas
const INBYGGDA = [   // pusselspelen först
  [6850595503, 'Seat Sort: Pixel Bus Jam'], [6849536313, 'Rollbrook: Marble Run Puzzle'], [6850623860, 'Bubble Shooter Pixel: Ducks'], [6846173985, 'Santa Surfer: Sled Race'],
  [6846888788, 'Tower Climb: Pixel Platformer'], [6849529494, 'Car Wash Tycoon: Pixel Garage'], [6847475800, 'Jarling: Virtual Pet Care'], [6818844405, 'Pixelcity: Life Sim'],
  [6839119728, 'Smartphone Empire: Tycoon'], [6844266864, 'Crowd Runner: Math Gates War'], [6845627013, 'Pixel Kart: Retro Racing Game'], [6845551031, 'Survive the Sea'],
  [6843474604, 'Moon Dust Inc'], [6843512242, 'Forest Survival: Co-op Horror'], [6840295031, 'Imperium: Laws & Nations'], [6843678986, '2011 Jupiter Incident Lite'],
];
const butiksLank = (id) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=parking-flerspel&mt=8`;
let FLER = null;
function laddaFler() {
  const reserv = INBYGGDA.map(([id, namn]) => ({ id, namn, ikon: `img/more/${id}.jpg` }));
  const satt = (l) => { FLER = l.filter((a) => `${a.id}` !== APP_STORE_ID).map((a) => { const b = new Image(); b.src = a.ikon || `img/more/${a.id}.jpg`; return { ...a, url: butiksLank(a.id), ikonBild: b }; }); };
  satt(reserv);
  try { window.flerspel8?.hamta({ app: STATS_APP, bundle: BUNDLE, reserv }).then((l) => { if (l?.length) satt(l); }).catch(() => {}); } catch { /* reserven duger */ }
}
function rutaFler() {
  const R = ruta(T(['MORE GAMES FROM 8BITCAT', 'FLER SPEL FRÅN 8BITCAT']), 216, 300, 'lila', stang);
  if (!FLER) laddaFler();
  if (!FLER.length) { stycke(T(['Loading the list…', 'Hämtar listan …']), R.x, R.y + 20, R.w, { color: MORK, align: 'c' }); return; }
  const max = Math.max(0, FLER.length * 28 - (R.h - 4));
  G.rull = Math.max(0, Math.min(max, G.rull));
  g.save(); g.beginPath(); g.rect(R.x, R.y, R.w, R.h); g.clip();
  FLER.forEach((a, i) => {
    const y = R.y + i * 28 - G.rull;
    bild(rad(R.w, 25), R.x, y);
    if (a.ikonBild?.complete && a.ikonBild.naturalWidth) { g.imageSmoothingEnabled = true; g.drawImage(a.ikonBild, R.x + 3, y + 2, 20, 20); g.imageSmoothingEnabled = false; }
    text(String(a.namn || '').slice(0, 30), R.x + 28, y + 8, { color: MORK });
    zon('fler-' + i, R.x, Math.max(R.y, y), R.w, 25, () => { ljud.klick(); oppnaLank(a.url); });
  });
  g.restore();
  rullZon(R.x, R.y, R.w, R.h, () => G.rull, (v) => { G.rull = v; });
}
function oppnaLank(url) {
  try { const B = window.Capacitor?.Plugins?.Browser; if (B?.open) { B.open({ url }); return; } } catch { /* ok */ }
  try { window.open(url, '_blank'); } catch { location.href = url; }
}

// ---------- loopen ----------
function ruta_(nu) {
  const m = G.modal;
  if (m === 'gava') rutaGava(nu); else if (m === 'paus') rutaPaus(); else if (m === 'installningar') rutaInstallningar();
  else if (m === 'sprak') rutaSprak(); else if (m === 'gata') rutaGata(); else if (m === 'klar') rutaKlar(nu); else if (m === 'fast') rutaFast(); else if (m === 'rusklar') rutaRus(nu); else if (m === 'album') rutaAlbum(); else if (m === 'jamar') rutaJamar(); else if (m === 'skicka') rutaSkicka(); else if (m === 'skickad') rutaSkickad(nu);
  else if (m === 'kop') rutaKop(); else if (m === 'erbjudande') rutaErbjudande(); else if (m === 'notis') rutaNotis();
  else if (m === 'vanner') rutaVanner(); else if (m === 'flerspel') rutaFler(); else if (m === 'butik') { stang(); till('butik'); }
}
let ritadT = performance.now();
function ritaAllt() {
  const nu = performance.now();
  nollaZoner();
  g.imageSmoothingEnabled = false;
  if (G.scen === 'spel') spel.rita(nu); else if (G.scen === 'bygg') byggare.rita(nu); else if (G.scen === 'garage') garage(nu); else if (G.scen === 'butik') butik(nu); else start(nu);
  if (G.modal) ruta_(nu);
  if (G.toast && nu < G.toastT) {
    const w = Math.min(V.W - 20, textW(G.toast) + 16), x = Math.round((V.W - w) / 2), y = G.scen === 'spel' && !G.modal ? V.H - V.bot - 70 : V.top + 50;   // på bilden, aldrig på raderna
    bild(rad(w, 18), x, y);
    text(G.toast, V.W / 2, y + 5, { color: MORK, align: 'c' });
  }
  // guiden ritas sist: i spelet, på resultatet, i garaget och på kartan
  ritaMynt(nu, G.modal ? () => { const w = textW(tal(visMynt())) + 24; bild(rad(w, 18), pill.x - 1, pill.y - 1); bild(ikon('mynt'), pill.x, pill.y); text(tal(visMynt()), pill.x + 16, pill.y + 4, { color: MORK }); } : null);
  const gs = G.modal === 'klar' ? 'klar' : G.modal || G.bygg ? null : G.scen;
  if (G.bygg && guide.aktiv()) guide.vanta(); else if (gs) guide.rita(gs, nu); else if (guide.aktiv()) guide.rita('–', nu);
  if (nu > ritadT) window.balans8?.tick(Math.min(1, (nu - ritadT) / 1000)); ritadT = nu;
  requestAnimationFrame(ritaAllt);
}

// ---------- start ----------
function kolla() {
  // erbjudandet Nya garaget: en gång, från session 3 och efter de första framgångarna (bana 6), i 72 timmar
  if (!S.kop.own.start && !S.erbjud.visad && S.sessioner >= 3 && S.bana > 6 && farErbjuda() && !guide.aktiv() && G.scen === 'start' && !G.modal) { S.erbjud.visad = Date.now(); harErbjudit(); spara(true); oppna('erbjudande'); }
}
anpassa();
window.addEventListener('resize', anpassa);
startaTryck((id) => {
  vacka();
  const forut = guide.steg()?.mal;
  guide.tryckt(id);
  // guidens steg «Spela» i garaget går direkt till nästa bana (bana 2 med turistbussen)
  if (forut === 'tab-spela' && id === 'tab-spela') setTimeout(() => spela('bana', S.bana), 0);
});
startaDag();
// appen kan ligga kvar i minnet över natten: ny dag, eller mer än en halvtimme i bakgrunden, är ett nytt pass
let dold = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) { dold = Date.now(); return; } if (dold && (Date.now() - dold > 18e5 || S.svit.datum !== idag())) { startaDag(); nyckelVisad = false; dagensStart(); } dold = 0; });
try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig }); } catch { /* ingen statistik */ }
startaAppuppdatering();
appinfo().then((i) => { G.info = i; }).catch(() => {});
startShop(() => {});
startNotify((djup) => { if (djup === 'kassa') till('garage'); else if (djup === 'jamar') { jamT = 0; oppna('jamar'); } else if (djup === 'vanner') oppna('vanner'); else oppna('gava'); });
vanner.lista().catch(() => {});
if (!S.nick) { const a = ['Swift', 'Sunny', 'Lucky', 'Happy', 'Brave', 'Jolly', 'Zippy', 'Cosy'], b = ['Driver', 'Parker', 'Honker', 'Cabbie', 'Cruiser', 'Racer']; S.nick = `${a[Math.floor(Math.random() * a.length)]} ${b[Math.floor(Math.random() * b.length)]} ${10 + Math.floor(Math.random() * 90)}`; spara(true); }
// första starten går rakt in i bana 1 med Gus (Spelet först)
if (guide.aktiv() && S.bana === 1) spela('bana', 1); else till('start');
// från andra speldagen börjar dagen med gåvan
const dagensStart = () => { if (S.guide.klar && svitNu() > 1 && S.gava.datum !== idag() && G.scen === 'start' && !G.modal) oppna('gava'); };
dagensStart();
// länken från App Store-händelsen: parking://vecka öppnar veckans fordon (från bana 6, annars kartan)
let lankT = 0;
function lank(url) {
  if (!/^parking:\/\/vecka/i.test(url || '') || Date.now() - lankT < 3000) return;
  lankT = Date.now(); st8('lank_vecka');
  if (guide.aktiv()) return;   // den nya spelaren börjar med guiden
  while (G.modal) stang();
  if (S.bana >= 6 && S.vecka.klara < 5) spela('vecka', S.bana, S.vecka.klara); else { till('start'); if (S.bana < 6) toast(T(['Opens at level {0}', 'Öppnas vid bana {0}'], 6)); }
}
try {
  const App = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.App : null;
  App?.addListener?.('appUrlOpen', (e) => lank(e?.url));
  App?.getLaunchUrl?.().then((e) => lank(e?.url)).catch(() => {});
} catch { /* ingen länk */ }
setInterval(kolla, 1500);
requestAnimationFrame(ritaAllt);
// testerna: hoppa direkt till en bana eller skärm
window.__test = { lank, byggare, spela, till, oppna, stang, G, S, guide, los: () => los(spel.P.B).ordning.flat(), fast: () => { const B = spel.P.B, K = karta(B); const f = B.fordon.find((f) => !f.ute && friUt(B, f, K) < 0); return f ? f.id : null; } };
window.__guide = () => S.guide.steg + (S.guide.klar ? ' klar' : '');
