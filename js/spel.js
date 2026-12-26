// Spelskärmen: parkeringen, trycken, animationerna (ut, krock, bogsering), hjälpmedlen och slutet på banan.
// Pusslets regler ligger i pussel.js; här finns bara det man ser och hör.
import { V, g, rect, bild, text, textW, zon, nedtryckt, skymning } from './skarm.js';
import { gor, tryck, utur, kvar, klar, tips, rutor, DX, DY } from './pussel.js';
import { lapp, visMynt } from './effekt.js';
import { bana, dagensBana, recept, veckoBana, gataFor, arBoss, GATOR, PER_GATA, SISTA, gataNamn, veckansFordon, klon } from './banor.js';
import { fordonBild } from './gfx/fordon.js';
import { scen, hinderBild, bomBild, tagBild, ralsBild, gus } from './gfx/stad.js';
import { ikon, panel } from './gfx/ui.js';
import { knappa, ikonKnapp, myntPill, matare, rubrik, bricka, MORK } from './meny.js';
import { ljud, musik } from './ljud.js';
import { T, tal, klock } from './sprak.js';
import { S, spara, harNyckel, harVeteran, myntFaktor, idag, veckoNr, speldagar, svitNu, medBonus } from './spar.js';
import { vanner } from './vanner.js';
import { RUS, nyRusning, rullaIn, takt, upptaget } from './rusning.js';
import { klistra } from './album.js';
import { KROCKAR, myntFor, DAGENS_MYNT, VECKA_MYNT, RUS_MYNT } from './data.js';

const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
export const P = { rad: null, prov: false, traffat: [], traffT: 0, skak: 0, angraT: 0, B: null, typ: 'bana', nr: 1, anim: new Map(), eff: [], lage: 'spel', tipsId: -1, tipsT: 0, slutT: 0, start: 0, tid: 0, igang: false, sistT: 0, rus: null, borjan: null, resultat: null, guide: false, k: 0 };
let H = null;   // kopplingen till main.js: { modal(typ, data), till(scen), guideHandelse(namn, data) }
export function koppla(h) { H = h; }

export function startaBana(typ = 'bana', nr = S.bana, k = 0) {
  P.typ = typ; P.nr = nr; P.k = k;
  P.B = typ === 'dag' ? (S.dag.n ? dagensBana(idag(), S.bana) : forstaDagens()) : typ === 'vecka' ? veckoBana(veckoNr(), k, veckansFordon()) : typ === 'rus' ? nyRusning() : typ === 'jam' ? klon(k.bana) : bana(nr);
  P.tid = 0; P.igang = false; P.sistT = 0; P.rus = typ === 'rus' ? { nasta: takt(0), ut: 0, krock: 0, bilar: [] } : null; P.borjan = typ === 'dag' ? klon(P.B) : null;
  P.anim.clear(); P.eff = []; P.traffat = []; P.traffT = P.skak = P.angraT = 0;
  // efter första bossen: en bana med veteranbilar på prov
  if (typ === 'bana' && nr > 10 && nr === S.bana && !harVeteran() && !S.sedd.prov) { S.sedd.prov = nr; st8('veteran_prov'); }
  P.prov = typ === 'bana' && S.sedd.prov === nr && !S.sedd.provKlar && !harVeteran();
  valjRad(); P.lage = 'spel'; P.tipsId = -1; P.slutT = 0; P.resultat = null; P.start = performance.now();
  P.natt = typ === 'bana' && !!GATOR[gataFor(nr)].natt;
  P.tema = typ === 'bana' ? GATOR[gataFor(nr)].id : typ === 'dag' ? 'hamn' : typ === 'jam' ? 'strand' : 'gamla';
  musik(typ === 'bana' ? gataFor(nr) % 5 : typ === 'dag' ? 1 : typ === 'jam' ? 0 : typ === 'rus' ? 3 : 2);
  if (typ === 'rus') st8('rusning');
  if (typ === 'bana' && nr <= 2) st8('bana_' + nr + '_start');
}
// dagens stockning första gången: en liten bana, så att man vågar komma tillbaka
function forstaDagens() { return gor({ ...recept(6), seed: Number(idag().replace(/\D/g, '')) % 2147483647, boss: false }); }

// ---------- Gus råd: en mening första gången något nytt står på banan ----------
const RAD = {
  rus: ['Rush hour! New cars keep rolling in for 75 seconds. Get them out before the car park is full.', 'Rusningstid! Nya bilar rullar in i 75 sekunder. Kör ut dem innan parkeringen är full.'],
  prov: ['Test drive! In this jam every car is a vintage car.', 'Provkörning! På den här banan är alla bilar veteranbilar.'],
  glass: ['New! The ice cream van drives out whichever way is free.', 'Nytt! Glassbilen kör ut åt det håll som är fritt.'],
  bom: ['New! The gate opens when a car in the same colour has left.', 'Nytt! Bommen öppnas när en bil i samma färg har kört ut.'],
  tag: ['New! The train leaves when the number on it reaches zero.', 'Nytt! Tåget kör när siffran på det har räknat ner till noll.'],
  krock: ['Crash! That car was blocked. Clear the way first. Three crashes and the jam is over.', 'Krock! Den bilen var blockerad. Kör ut det som står i vägen först. Tre krockar och banan är slut.'],
  tips: ['Stuck? Tap Hint and I\'ll show you a car that can go.', 'Fastnat? Tryck på Tips så visar jag en bil som kan köra ut.'],
};
function visaRad(k) { if (S.sedd['rad_' + k]) return; S.sedd['rad_' + k] = 1; spara(); P.rad = { k, t0: performance.now() }; }
function valjRad() {
  P.rad = null; if (!S.guide.klar) return;
  if (P.typ === 'rus') { visaRad('rus'); return; }
  if (P.prov && !S.sedd.rad_prov) { visaRad('prov'); return; }
  const B = P.B;   // den som redan har spelat gatan ett tag behöver inget råd
  if (B.fordon.some((f) => f.tva) && S.bana <= 30) visaRad('glass');
  if (!P.rad && B.bommar.length && S.bana <= 50) visaRad('bom');
  if (!P.rad && B.tag && S.bana <= 70) visaRad('tag');
}
export const borjaOm = () => startaBana(P.typ, P.nr, P.k);

// ---------- layout ----------
function layout() {
  const B = P.B, r = 10, topp = V.top + 43, botten = V.H - V.bot - 66;
  const c = Math.max(16, Math.min(V.W > 400 ? 52 : 36, Math.floor(Math.min((V.W - 2 * r - 8) / B.C, (botten - topp - 2 * r - 8) / B.R))));
  const w = B.C * c, h = B.R * c, ledig = Math.max(0, botten - topp - h - 2 * r - 4);
  return { c, r, L: { x: Math.round((V.W - w) / 2), y: topp + r + 2 + Math.round(ledig * (ledig < 70 ? 0.75 : 0.5)), w, h } };
}
const mitt = (f, L, c) => { const ax = f.dir === 1 || f.dir === 3; return [L.x + f.x * c + (ax ? f.len * c : c) / 2, L.y + f.y * c + (ax ? c : f.len * c) / 2]; };
const vet = () => P.prov || (harVeteran() && S.skin === 'veteran');
const AR = { typ: 'ruta' };   // hinder utan fordon (kon, bom, tåg)
// den gula taxin ur Nya garaget: var tredje bil, men aldrig en bil vars färg öppnar en bom
const skinTyp = (f) => (S.kop.own.start && !vet() && f.typ === 'bil' && f.id % 3 === 0 && !P.B.bommar.some((b) => b.farg === f.farg) ? 'taxi' : f.typ);
function ritaFordon(f, cx, cy, c, dir = f.dir, alfa = 1) {
  const im = fordonBild({ ...f, typ: skinTyp(f), dir }, c, vet() && f.len === 2);
  if (alfa < 1) g.globalAlpha = Math.max(0, alfa);
  bild(im, Math.round(cx - im.width / 2), Math.round(cy - (im.height - 1) / 2));
  g.globalAlpha = 1;
}

// ---------- vägen ut: runt ringvägen till skylten uppe till höger och ut ur bilden ----------
function utvag(f, dir, L, c, r) {
  const [cx, cy] = mitt(f, L, c), xl = L.x - r / 2, xr = L.x + L.w + r / 2, yt = L.y - r / 2, yb = L.y + L.h + r / 2, ut = [V.W + (f.len * c) / 2 + 4, yt];
  return [[cx, cy], ...(dir === 0 ? [[cx, yt]] : dir === 1 ? [[xr, cy], [xr, yt]] : dir === 2 ? [[cx, yb], [xr, yb], [xr, yt]] : [[xl, cy], [xl, yt]]), ut];
}
const SV = 13;   // så långt före och efter hörnet svänger bilen
// var bilen är efter s bildpunkter → { x, y, dir, vinkel } (vinkel i åttondels varv under svängen), eller null när den är ute
function paVag(v, s) {
  let a = 0;
  const hall = (i) => { const dx = v[i + 1][0] - v[i][0], dy = v[i + 1][1] - v[i][1]; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0; };
  for (let i = 0; i < v.length - 1; i++) {
    const l = Math.abs(v[i + 1][0] - v[i][0]) + Math.abs(v[i + 1][1] - v[i][1]), d = hall(i), q = s - a, sist = i === v.length - 2;
    if (!sist && q > l - SV && q < l + SV) {   // svängen: en mjuk båge i tre steg
      const n = hall(i + 1), t = (q - l + SV) / (2 * SV), [hx, hy] = v[i + 1], u = 1 - t;
      const x = u * u * (hx - DX[d] * SV) + 2 * u * t * hx + t * t * (hx + DX[n] * SV), y = u * u * (hy - DY[d] * SV) + 2 * u * t * hy + t * t * (hy + DY[n] * SV);
      return { x, y, dir: d, vinkel: Math.max(1, Math.min(3, Math.ceil(t * 3))) * ((n - d + 4) % 4 === 1 ? 1 : -1) };
    }
    if (q <= l) return { x: v[i][0] + DX[d] * q, y: v[i][1] + DY[d] * q, dir: d, vinkel: 0 };
    a += l;
  }
  return null;
}
function ritaSvang(f, p, c) {
  const im = fordonBild({ ...f, typ: skinTyp(f), dir: p.dir }, c, vet() && f.len === 2);
  g.save(); g.translate(Math.round(p.x), Math.round(p.y)); g.rotate((p.vinkel * Math.PI) / 8); g.imageSmoothingEnabled = false;
  g.drawImage(im, Math.round(-im.width / 2), Math.round(-(im.height - 1) / 2)); g.restore();
}
// det som följer av att en bil lämnar parkeringen: tåget visslar och kör, bommarna i samma färg fälls upp
function efterUt(tagStod, stangda, nu) {
  if (tagStod && P.B.tag.borta) { P.anim.set('tag', { t0: nu + 250 }); ljud.vissla(); }
  for (const b of stangda) if (b.oppen) P.anim.set('bom' + b.x + '-' + b.y, { t0: nu });
}

// ---------- tryck på ett fordon ----------
function tryckFordon(f) {
  const B = P.B;
  if (P.lage === 'slut' || f.ute) return;
  if (P.lage === 'bogsera') { bogsera(f); return; }
  const tagStod = B.tag && !B.tag.borta, stangda = B.bommar.filter((b) => !b.oppen), svar = tryck(B, f);
  if (!svar) return;
  const nu = performance.now(); P.rad = null; P.igang = true;
  if (svar.ut) {
    ljud.tut(f.typ, vet()); ljud.motor(0.4);
    P.anim.set(f.id, { typ: 'ut', t0: nu, dir: svar.dir, f }); efterUt(tagStod, stangda, nu);
    if (P.tipsId === f.id) P.tipsId = -1;
    H?.guideHandelse('ut', f);
    if (P.rus) { P.rus.ut++; P.rus.bilar.push({ typ: f.typ, farg: f.farg }); f.syns = true; if (klar(B)) P.rus.nasta = 0; } else if (klar(B)) P.slutT = nu + 950;
  } else {
    ljud.tut(f.typ, vet());
    setTimeout(() => ljud.krock(), 150);
    P.anim.set(f.id, { typ: 'krock', t0: nu, dir: svar.dir, langd: svar.steg, f });
    if (svar.hinder && typeof svar.hinder === 'object') P.anim.set('s' + svar.hinder.id, { typ: 'skak', t0: nu + 150 });
    // det som stod i vägen, så att det kan lysa när krockarna är slut
    const h = svar.hinder;
    P.traffat.push(h && typeof h === 'object' ? h : { ...AR, x: h === 't' ? 0 : f.x + DX[svar.dir] * (svar.steg + 1) + (svar.dir === 1 ? f.len - 1 : 0), y: f.y + DY[svar.dir] * (svar.steg + 1) + (svar.dir === 2 ? f.len - 1 : 0), w: h === 't' ? B.C : 1 });
    H?.guideHandelse('krock', f);
    if (P.rus) { P.rus.krock++; P.traffat.length = 0; nyBil(nu + 300); return; }   // i rusningstid kostar en krock en bil till
    if (S.guide.hoppad && B.krock < KROCKAR) visaRad(S.sedd.rad_krock ? 'tips' : 'krock');
    if (B.krock >= KROCKAR) { P.lage = 'slut'; P.traffT = nu + 480; setTimeout(() => { if (P.B === B && P.lage === 'slut') H?.modal('fast'); }, 1600); }
  }
}
// ---------- rusningstid: klockan går bara medan man spelar ----------
function nyBil(nu) { const f = rullaIn(P.B, P.tid); if (f) P.anim.set(f.id, { typ: 'in', t0: nu, dir: f.inat, f }); return f; }
function rusa(nu) {
  const R = P.rus;
  if (P.lage !== 'spel' || !P.igang) return;
  if (P.tid >= RUS.tid) { slutaRus(nu, 'tid'); return; }
  if (kvar(P.B).length < 4) R.nasta = Math.min(R.nasta, P.tid + 0.3);   // den som är snabb ska aldrig stå och vänta
  while (P.tid >= R.nasta) { R.nasta = Math.max(R.nasta, P.tid - 0.5) + takt(P.tid); if (!nyBil(nu)) { slutaRus(nu, 'full'); return; } }
  if (upptaget(P.B) >= RUS.grans) slutaRus(nu, 'full');
}
function slutaRus(nu, skal) {
  P.lage = 'slut';
  const n = P.rus.ut, forsta = S.rus.datum !== idag(), nytt = n > S.rus.rek && n > 0;
  const mynt = forsta ? medBonus(Math.min(RUS_MYNT, n)) * myntFaktor() : 0;   // bara dagens första runda ger mynt
  S.mynt += mynt; S.rus = { rek: Math.max(S.rus.rek, n), n: S.rus.n + 1, datum: idag() }; spara(true);
  const marken = klistra(P.rus.bilar); spara(true);
  P.resultat = { skal, ut: n, krock: P.rus.krock, mynt, nytt, rek: S.rus.rek, marken };
  if (skal === 'tid') ljud.fanfar(); else ljud.krock();
  const B = P.B; setTimeout(() => { if (P.B === B) H?.modal('rusklar', P.resultat); }, 900);
}
function bogsera(f) {
  if (S.bogser <= 0) { P.lage = 'spel'; return; }
  S.bogser--; spara();
  const tagStod = P.B.tag && !P.B.tag.borta, stangda = P.B.bommar.filter((b) => !b.oppen);
  utur(P.B, f); efterUt(tagStod, stangda, performance.now() + 500);
  ljud.bogsera();
  P.anim.set(f.id, { typ: 'lyft', t0: performance.now(), f });
  P.lage = 'spel';
  if (klar(P.B)) P.slutT = performance.now() + 1100;
}
export function anvandAngra() {
  if (P.B.krock <= 0) return false;
  if (!harNyckel()) { if (S.angra <= 0) return false; S.angra--; }
  P.B.krock--; P.traffat.pop(); P.angraT = performance.now(); ljud.angra();
  if (!S.forstaAngra) { S.forstaAngra = true; S.visaNyckel = true; }
  spara(); return true;
}
export function fortsattForMynt(pris) { if (S.mynt < pris) return false; S.mynt -= pris; try { window.stats8?.spelkop?.('fortsatt', pris, 'mynt', 'slut'); } catch { /* ingen statistik */ } P.B.krock = KROCKAR - 1; P.traffat.length = 0; P.lage = 'spel'; spara(); ljud.mynt(); return true; }
export function startaBogsera() { if (S.bogser > 0) { P.lage = 'bogsera'; return true; } return false; }

// ---------- banan klar ----------
function bokfor() {
  const B = P.B, stj = Math.max(1, 3 - B.krock), boss = P.typ === 'bana' && arBoss(P.nr);
  let mynt = 0, nyGata = false;
  if (P.typ === 'bana') {
    const forut = S.stj[P.nr] || 0;
    mynt = forut ? Math.round(myntFor(P.nr, stj, boss) * 0.4) : myntFor(P.nr, stj, boss);
    S.stj[P.nr] = Math.max(forut, stj);
    if (P.nr === S.bana) { S.bana++; nyGata = (P.nr % PER_GATA) === 0 && P.nr < SISTA; if (P.nr <= 5 || P.nr % 10 === 0) window.balans8?.niva(P.nr); }
    if (P.nr === 1) st8('forsta_vinst');
    if (P.nr <= 20) st8('bana_' + P.nr);
  } else if (P.typ === 'dag') {
    P.dagsForsta = !(S.dag.datum === idag() && S.dag.klar);
    mynt = S.dag.datum === idag() && S.dag.klar ? 40 : Math.round(DAGENS_MYNT * (1 + Math.min(1, svitNu() * 0.1)));
    if (!(S.dag.datum === idag() && S.dag.klar)) {
      const latt = !S.dag.n;   // den första, lätta stockningen jämförs inte med kompisarnas
      S.dag = { datum: idag(), klar: true, n: (S.dag.n || 0) + 1, krock: B.krock, tid: Math.max(1, Math.round(P.tid)), latt }; st8('dagens_klar');
      if (!latt) vanner.dagens(idag(), S.dag.krock, S.dag.tid).catch(() => {});
    }
  } else if (P.typ === 'jam') {
    if (P.k.jam) { st8('jam_klar'); vanner.jamKlar(P.k.jam, B.krock, Math.max(1, Math.round(P.tid))).catch(() => {}); }
  } else {
    mynt = VECKA_MYNT; if (S.vecka.klara === P.k) S.vecka.klara = P.k + 1;
  }
  const gar = (medBonus(mynt) - mynt) * myntFaktor(), prov = P.prov;
  if (prov) { S.sedd.provKlar = 1; P.prov = false; }
  mynt = medBonus(mynt) * myntFaktor();   // garagets påslag, sedan Guldnyckeln
  S.mynt += mynt; if (P.typ === 'jam') { spara(true); return { stj, mynt: 0, gar: 0, prov: false, boss: false, nyGata: false, krock: B.krock }; }
  S.glada++;
  const marken = klistra(B.fordon, { tag: B.tag?.borta, vet: prov || S.sedd.provKlar || harVeteran() });
  // veckans utkörda bilar (kompislistan och kompispushen på servern)
  const v = veckoNr(); if (!S.vbilar || S.vbilar.v !== v) S.vbilar = { v, n: 0 };
  S.vbilar.n += B.fordon.length;
  spara(true);
  const totStj = Object.values(S.stj).reduce((a, b) => a + b, 0);
  vanner.rapportera({ stjarnor: totStj, tips: S.vbilar.n, streak: svitNu(), rang: S.bana }).catch(() => {});
  return { stj, mynt, gar, prov, boss, nyGata, krock: B.krock, marken };
}

// ---------- rita ----------
export function rita(nu) {
  // speltiden: från första trycket, aldrig medan en ruta är öppen eller appen ligger i bakgrunden
  if (P.igang && P.lage !== 'slut' && !P.slutT && !H?.paus?.()) P.tid += Math.min(0.1, Math.max(0, (nu - (P.sistT || nu)) / 1000));
  P.sistT = nu;
  if (P.rus && !H?.paus?.()) rusa(nu);
  const B = P.B, { c, r, L } = layout();
  const skak = P.skak && nu - P.skak < 230 ? (Math.floor((nu - P.skak) / 50) % 2 ? -2 : 2) : 0;
  g.save(); g.translate(skak, 0);
  bild(scen(P.tema, V.W, V.H, L, c, r, P.typ === 'bana' ? P.nr : 7, [V.top + 41, V.H - V.bot - 65]), 0, 0);
  if (P.natt) skymning(0, 0, V.W, V.H);
  // hinder och bommar
  for (const h of B.hinder) bild(hinderBild(h.typ, c), L.x + h.x * c, L.y + h.y * c);
  for (const b of B.bommar) bild(bomBild(b.farg, c, b.oppen ? bomSteg(b, nu) : false), L.x + b.x * c, L.y + b.y * c);
  if (B.tag) {
    bild(ralsBild(L.w, c), L.x, L.y + B.tag.y * c);
    const a = P.anim.get('tag');
    if (!B.tag.borta || (a && nu - a.t0 < 1700)) {
      const kor = B.tag.borta ? Math.max(0, nu - a.t0) / 1000 : 0, dx = -Math.round(kor ** 2 * 150);   // loket drar åt vänster
      g.save(); g.beginPath(); g.rect(L.x - r, 0, L.w + 2 * r, V.H); g.clip();
      bild(tagBild(L.w, c), L.x + dx, L.y + B.tag.y * c + (kor && kor < 1.2 ? Math.floor(nu / 80) % 2 : 0));
      if (a) for (let i = 0; i < 6; i++) {   // rökpuffarna ur skorstenen
        const t = kor - i * 0.16; if (t < 0 || t > 0.7) continue;
        const px = L.x + 7 - (i * 0.16) ** 2 * 150, py = L.y + B.tag.y * c + c / 2 - 6 - t * 26, q = Math.round(2 + t * 6);
        g.globalAlpha = 0.85 - t; rect(px - q, py - q + 1, q * 2, q * 2 - 2, '#f8eedc'); rect(px - q + 1, py - q, q * 2 - 2, q * 2, '#f8eedc'); g.globalAlpha = 1;
      }
      g.restore();
      if (!B.tag.borta) { const kvarTag = Math.max(0, B.tag.efter - B.ute); bricka(L.x + L.w - 12, L.y + B.tag.y * c + 2, String(kvarTag)); }
    }
  }
  // fordonen som står kvar
  const tick = Math.floor(nu / 140) % 2;
  for (const f of B.fordon) {
    if (f.ute) continue;
    let [cx, cy] = mitt(f, L, c);
    const a = P.anim.get(f.id), s = P.anim.get('s' + f.id);
    if (a?.typ === 'krock') {
      const t = (nu - a.t0) / 360;
      if (t >= 1) P.anim.delete(f.id);
      else { const d = (a.langd * c + 3) * (t < 0.5 ? t * 2 : (1 - t) * 2); cx += DX[a.dir] * d; cy += DY[a.dir] * d; if (t > 0.42 && t < 0.5 && !a.bonk) { a.bonk = 1; P.skak = nu; P.eff.push({ typ: 'bonk', x: cx + DX[a.dir] * (f.len * c / 2 + 2), y: cy + DY[a.dir] * (f.len * c / 2 + 2), topp: cy - (a.dir % 2 ? c : f.len * c) / 2, t0: nu }); } }
    }
    if (a?.typ === 'in') {   // backar in från kanten
      const t = (nu - a.t0) / 480, v = f.dir % 2 ? (a.dir === 1 ? B.C - f.x : f.x + f.len) : (a.dir === 2 ? B.R - f.y : f.y + f.len);
      if (t >= 1) P.anim.delete(f.id); else { const d = (v * c + r) * (t < 0 ? 1 : (1 - t) ** 2); cx += DX[a.dir] * d; cy += DY[a.dir] * d; }
    }
    if (s) { const t = nu - s.t0; if (t > 300) P.anim.delete('s' + f.id); else if (t > 0) cx += (Math.floor(t / 50) % 2 ? 1 : -1); }
    if (P.lage === 'bogsera') cy += tick;
    ritaFordon(f, cx, cy, c);
    if (P.tipsId === f.id && nu < P.tipsT) { const p = Math.floor(nu / 250) % 2, [x0, y0] = [L.x + f.x * c, L.y + f.y * c], ax = f.dir % 2 === 1, w = ax ? f.len * c : c, h = ax ? c : f.len * c; g.strokeStyle = p ? '#f6d050' : '#fff8ec'; g.lineWidth = 1; g.strokeRect(x0 + 0.5, y0 + 0.5, w - 1, h - 1); }
    const ax = f.dir === 1 || f.dir === 3;
    zon('bil-' + f.id, L.x + f.x * c, L.y + f.y * c, ax ? f.len * c : c, ax ? c : f.len * c, () => tryckFordon(f));
  }
  // fordonen på väg ut
  for (const [id, a] of P.anim) {
    if (a.typ === 'ut') {
      const f = a.f, t = (nu - a.t0) / 1000, s = 70 * t + 520 * t * t;
      const gupp = Math.floor(nu / 90) % 2, p = paVag(a.vag || (a.vag = utvag(f, a.dir, L, c, r)), s);
      if (!p) { P.anim.delete(id); f.syns = false; } else if (p.vinkel) ritaSvang(f, p, c); else ritaFordon(f, p.x, p.y + gupp, c, p.dir);
    } else if (a.typ === 'lyft') {
      const f = a.f, t = (nu - a.t0) / 1000, [cx, cy] = mitt(f, L, c), lyft = t < 0.35 ? 0 : (t - 0.35) ** 2 * 900;
      const kroky = Math.min(cy - 6, -10 + t * 600);
      rect(cx, 0, 1, Math.max(0, kroky - lyft), '#443e3c'); bild(ikon('bogsera'), cx - 7, Math.max(-14, kroky - lyft - 10));
      if (kroky >= cy - 6) ritaFordon(f, cx, cy - lyft, c, f.dir, 1 - Math.max(0, lyft - 120) / 80);
      if (t > 1.6) P.anim.delete(id);
    }
  }
  // Gus vid utfarten, glad när banan är klar
  const gy = L.y - r - 33, gn = L.y + L.h + r + 4;
  if (gy >= V.top + 39) bild(gus(Math.floor(nu / 400) % 2, klar(B)), V.W - 56, gy); else if (V.H - V.bot - 65 - gn > 29) bild(gus(Math.floor(nu / 400) % 2, klar(B)), V.W - 34, gn);
  // effekterna: bonk-stjärnor och flytande mynt
  P.eff = P.eff.filter((e) => nu - e.t0 < 700);
  for (const e of P.eff) {
    const t = (nu - e.t0) / 700;
    if (e.typ === 'bonk') { for (let i = 0; i < 6; i++) { const v = (i / 6) * Math.PI * 2 + t, d = 3 + t * 9; rect(e.x + Math.cos(v) * d - 1, e.y + Math.sin(v) * d - 1, 2, 2, i % 2 ? '#f6d050' : '#fff8ec'); }
      // pratbubblan ovanför bilen
      const w = textW('BONK!') + 12, x = Math.round(Math.max(4, Math.min(V.W - w - 4, e.x - w / 2))), y = Math.round(Math.max(V.top + 44, e.topp - 18)) - (t < 0.12 ? 2 : 0);
      rect(x + 1, y, w - 2, 17, '#2a1c1e'); rect(x, y + 1, w, 15, '#2a1c1e'); rect(x + 1, y + 1, w - 2, 15, '#f6cc4c'); rect(x + 1, y + 1, w - 2, 2, '#fff4a8'); rect(x + 1, y + 14, w - 2, 2, '#dca034');
      const sx = Math.max(x + 5, Math.min(x + w - 10, Math.round(e.x) - 2)); for (let i = 0; i < 4; i++) { rect(sx + i - 1, y + 16 + i, 7 - i * 2 + (i > 2 ? 1 : 0), 1, '#2a1c1e'); if (i < 3) rect(sx + i, y + 15 + i, 5 - i * 2, 1, '#dca034'); }
      text('BONK!', x + w / 2, y + 5, { color: '#7a2236', align: 'c' }); }
  }
  // krockarna är slut: det som stod i vägen lyser innan rutan kommer
  if (P.traffT && P.lage === 'slut' && nu > P.traffT && B.krock >= KROCKAR) {
    const f = Math.floor(nu / 160) % 2 ? '#f6d050' : '#fff8ec';
    for (const h of P.traffat) { if (h.ute) continue; const ax = h.dir === 1 || h.dir === 3, w = h.w ? h.w * c : ax ? h.len * c : c, hh = h.w ? c : ax ? c : h.len * c, x = L.x + h.x * c, y = L.y + h.y * c; for (const [a, b, q, z] of [[x - 1, y - 1, w + 2, 2], [x - 1, y + hh - 1, w + 2, 2], [x - 1, y - 1, 2, hh + 2], [x + w - 1, y - 1, 2, hh + 2]]) rect(a, b, q, z, f); }
  }
  g.restore();
  hud(nu, L, c);
  if (P.rad) { if (nu - P.rad.t0 > 11000 || klar(B) || P.lage === 'slut') P.rad = null; else lapp(T(RAD[P.rad.k]), nu, (bh) => V.H - V.bot - 69 - bh, 'gusrad', () => { P.rad = null; ljud.klick(); }); }
  if (P.slutT && nu > P.slutT && P.lage !== 'slut') { P.lage = 'slut'; P.resultat = bokfor(); ljud.fanfar(); H?.modal('klar', P.resultat); H?.guideHandelse('klar'); }
}

const bomSteg = (b, nu) => { const a = P.anim.get('bom' + b.x + '-' + b.y), t = a ? nu - a.t0 : 999; return t < 0 ? false : t < 110 ? 1 : t < 220 ? 2 : true; };
function hud(nu, L, c) {
  const B = P.B, y = V.top;
  bild(panel(V.W, y + 41, 'ner'), 0, 0); bild(panel(V.W, V.bot + 65, 'upp'), 0, V.H - V.bot - 65);
  ikonKnapp('paus', 4, y, 'paus', () => H?.modal('paus'), { farg: 'orange' });
  const rub = P.typ === 'dag' ? T(['DAILY JAM', 'DAGENS STOCKNING']) : P.typ === 'vecka' ? T(['WEEKLY {0}/5', 'VECKANS {0}/5'], P.k + 1) : P.rus ? T(['RUSH HOUR', 'RUSNINGSTID']) : P.typ === 'jam' ? T(['FRIEND JAM', 'KOMPISBANA']) : arBoss(P.nr) ? T(['BOSS {0}', 'BOSS {0}'], P.nr) : T(['LEVEL {0}', 'BANA {0}'], P.nr);
  const pw = textW(tal(S.mynt)) + 24, rw = Math.max(60, textW(rub) + 20), rcx = Math.max(31 + rw / 2, Math.min(V.W / 2, V.W - pw - 9 - rw / 2));   // aldrig bakom mynten
  rubrik(rub, rcx, y + 2, arBoss(P.nr) && P.typ === 'bana' ? 'rod' : 'bla');
  myntPill(V.W - 4 - pw, y + 4, visMynt());
  // krockarna och bilarna kvar
  const y2 = y + 24;
  if (P.rus) { hudRus(nu, y2); return; }
  // efter Ångra flyger ikonen från knappen tillbaka till sin plats
  const at = P.angraT ? (nu - P.angraT) / 450 : 1, ny = KROCKAR - B.krock - 1, kv = kvar(B).length;
  for (let i = 0; i < KROCKAR; i++) bild(ikon(i < KROCKAR - B.krock && !(at < 1 && i === ny) ? 'krock' : 'krockTom'), 6 + i * 13, y2);
  const ks = T(['CRASHES {0}', 'KROCKAR {0}'], KROCKAR - B.krock), kvS = T(['CARS LEFT {0}', 'BILAR KVAR {0}'], kv), plats = V.W - 6 - textW(kvS) - 8 - 48;
  if (textW(ks) <= plats) text(ks, 48, y2 + 4, { color: B.krock >= KROCKAR - 1 ? '#ffb49a' : '#fff8ec', outline: '#2a1c1e' }); else if (window.__trangt) window.__trangt.krockar = [ks, textW(ks), plats];
  text(kvS, V.W - 6, y2 + 4, { color: '#fff8ec', align: 'r', outline: '#2a1c1e' });
  // hjälpmedlen, och mätaren till nästa gata ovanför dem
  const by = V.H - V.bot - 44;
  if (P.typ === 'bana' && P.lage !== 'bogsera') {
    const gi = gataFor(P.nr), i = (P.nr - 1) % PER_GATA, nastaG = GATOR[gi + 1];
    if (nastaG) matare(Math.round(V.W / 2) - 62, by - 15, 124, 11, i / PER_GATA, T(['{0}/20 to {1}', '{0}/20 till {1}'], i, T(gataNamn(gi + 1))));
  }
  const bw = Math.min(70, Math.floor((V.W - 24) / 3)), bx = Math.round((V.W - (bw * 3 + 8)) / 2);
  const bogText = P.lage === 'bogsera' ? T(['PICK A CAR', 'VÄLJ BIL']) : T(['TOW', 'BOGSERA']);
  knappa('bogsera', bx, by, bw, 34, bogText, () => {
    if (P.lage === 'bogsera') { P.lage = 'spel'; return; }
    if (!startaBogsera()) H?.modal('kop', { k: 'bogser', fran: 'bogsera' });
  }, { farg: P.lage === 'bogsera' ? 'gul' : 'orange', ikon: P.lage === 'bogsera' ? null : 'bogsera' });
  bricka(bx + bw - 10, by - 4, String(S.bogser));
  knappa('angra', bx + bw + 4, by, bw, 34, T(['UNDO', 'ÅNGRA']), () => {
    if (B.krock <= 0) { ljud.miss(); H?.toast(T(['No crash to undo yet', 'Ingen krock att ångra än'])); return; }
    if (!anvandAngra()) H?.modal('kop', { k: 'nyckel', fran: 'angra' });
  }, { farg: 'bla', ikon: 'angra', inaktiv: B.krock <= 0 });
  if (harNyckel()) bild(ikon('nyckel'), bx + bw * 2 - 8, by - 6); else bricka(bx + bw * 2 - 6, by - 4, String(S.angra));
  knappa('tips', bx + bw * 2 + 8, by, bw, 34, T(['HINT', 'TIPS']), () => {
    const f = tips(B); if (!f) return;
    P.tipsId = f.id; P.tipsT = performance.now() + 3500; ljud.oppna(); H?.guideHandelse('tips');
  }, { farg: 'gul', ikon: 'tips' });
  if (at < 1) { const e = at * at * (3 - 2 * at), x0 = V.W / 2 - 7, y0 = by + 8; bild(ikon('krock'), x0 + (6 + ny * 13 - x0) * e, y0 + (y2 - y0) * e - Math.sin(at * Math.PI) * 24); }
  if (P.lage === 'bogsera') text(T(['Tap the car the tow truck should lift away', 'Tryck på bilen som bärgaren ska lyfta bort']), V.W / 2, by - 13, { color: '#fff8ec', align: 'c', outline: '#2a1c1e' });
}
// rusningstid: klockan, bilarna ut, hur full parkeringen är och rekordet
function hudRus(nu, y2) {
  const kvarT = Math.max(0, Math.ceil(RUS.tid - P.tid)), snart = kvarT <= 10 && Math.floor(nu / 250) % 2, u = upptaget(P.B), del = u / RUS.grans, by = V.H - V.bot - 60, w = Math.min(200, V.W - 16), x = Math.round((V.W - w) / 2);
  bild(ikon('klocka'), 6, y2); text(klock(kvarT), 22, y2 + 4, { color: snart ? '#ffb49a' : '#fff8ec', outline: '#2a1c1e' });
  text(T(['CARS OUT {0}', 'UTKÖRDA {0}'], P.rus.ut), V.W - 6, y2 + 4, { color: '#fff8ec', align: 'r', outline: '#2a1c1e' });
  text(T(['How full the car park is', 'Så full är parkeringen']), V.W / 2, by + 2, { color: '#e8d8bc', align: 'c', outline: '#2a1c1e' });
  const varna = del > 0.75, f = Math.round((w - 2) * Math.min(1, del));
  rect(x, by + 14, w, 14, '#2a1c1e'); rect(x + 1, by + 15, w - 2, 12, '#5e4c42');
  const [a, b2, d] = varna ? (Math.floor(nu / 200) % 2 ? ['#ffb49a', '#f47c62', '#b0343c'] : ['#f47c62', '#dc4c44', '#7a2236']) : del > 0.5 ? ['#fff4a8', '#f2be3c', '#cc8c2a'] : ['#dcf49a', '#72b040', '#488434'];
  rect(x + 1, by + 15, f, 12, b2); rect(x + 1, by + 15, f, 2, a); rect(x + 1, by + 25, f, 2, d);
  for (let i = 1; i < 4; i++) rect(x + Math.round((w * i) / 4), by + 15, 1, 12, '#2a1c1e');
  if (S.rus.rek) text(T(['Your record: {0}', 'Ditt rekord: {0}'], S.rus.rek), V.W / 2, by + 34, { color: '#ffe070', align: 'c', outline: '#2a1c1e' });
}
export { layout };
