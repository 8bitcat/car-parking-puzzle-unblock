// Bygg en stockning till en kompis (rapporten s7): ställ ut fordonen på en ruta 6×7, lösaren säger direkt om den går
// att klara, prova den själv och skicka den. Banan skickas som en kort text (se BANA_RE i server/src/index.js).
import { V, g, rect, bild, text, textW, zon, nedtryckt } from './skarm.js';
import { nyBana, rutor, los, gor, TYPER } from './pussel.js';
import { fordonBild } from './gfx/fordon.js';
import { scen, hinderBild } from './gfx/stad.js';
import { ikon, panel } from './gfx/ui.js';
import { knappa, ikonKnapp, rubrik } from './meny.js';
import { ljud } from './ljud.js';
import { T } from './sprak.js';
import { S, spara } from './spar.js';

const C = 6, R = 7, MAX = 18, MIN = 4;
const TYPKOD = { b: 'bil', t: 'taxi', g: 'glass', s: 'buss' }, FARGKOD = { r: 'rod', b: 'bla', y: 'gul', g: 'gron', l: 'lila', o: 'orange' };
const vand = (o) => Object.fromEntries(Object.entries(o).map(([a, b]) => [b, a])), KT = vand(TYPKOD), KF = vand(FARGKOD), FARGER = Object.values(FARGKOD);

export const koda = (B) => `${B.C}${B.R}` + B.fordon.map((f) => `.${KT[f.typ]}${f.x}${f.y}${f.dir}${KF[f.farg]}`).join('') + B.hinder.map((h) => `.${h.typ === 'kon' ? 'k' : 'h'}${h.x}${h.y}`).join('');
// texten → banan. Allt kontrolleras: null om något står utanför, ovanpå något annat, eller (krav = true) om banan inte går att lösa.
export function avkoda(s, krav = true) {
  const m = /^([4-7])([5-9])((?:\.[btgs]\d\d[0-3][rbyglo])*)((?:\.[kh]\d\d)*)$/.exec(String(s || '')); if (!m) return null;
  const B = nyBana(+m[1], +m[2]), tagna = new Set(), ta = (x, y) => { const k = y * 64 + x; if (x < 0 || y < 0 || x >= B.C || y >= B.R || tagna.has(k)) return false; tagna.add(k); return true; };
  for (const d of m[3].split('.').filter(Boolean)) {
    const typ = TYPKOD[d[0]], t = TYPER[typ], f = { id: B.fordon.length, typ, x: +d[1], y: +d[2], len: t.len, dir: +d[3], tva: !!t.tva, farg: FARGKOD[d[4]], ute: false };
    if (!rutor(f).every(([x, y]) => ta(x, y))) return null; B.fordon.push(f);
  }
  for (const d of m[4].split('.').filter(Boolean)) { if (!ta(+d[1], +d[2])) return null; B.hinder.push({ x: +d[1], y: +d[2], typ: d[0] === 'k' ? 'kon' : 'blomlada' }); }
  return !krav || (B.fordon.length >= MIN && los(B).ok) ? B : null;
}

let B = null, verk = 'bil', dir0 = 0, farg = 0, L0 = null, H = null, nyast = null, nyT = 0;
export const koppla = (h) => { H = h; };
export const oppna = () => { B = avkoda(S.utkast, false) || nyBana(C, R); L0 = null; };
export const banan = () => B;
const andrad = () => { L0 = null; B.fordon.forEach((f, i) => { f.id = i; }); S.utkast = koda(B); spara(); };
function plats(f, utan) {
  const r = rutor(f); if (!r.every(([x, y]) => x >= 0 && y >= 0 && x < C && y < R)) return false;
  const T0 = new Set(); for (const q of B.fordon) if (q !== utan) for (const [x, y] of rutor(q)) T0.add(y * 64 + x); for (const h of B.hinder) T0.add(h.y * 64 + h.x);
  return r.every(([x, y]) => !T0.has(y * 64 + x));
}
// ett läge åt hållet dir där rutan (x, y) ingår, eller null
function lage(typ, dir, x, y, utan) {
  const len = TYPER[typ].len, ax = dir % 2 === 1;
  for (let k = 0; k < len; k++) { const f = { typ, len, dir, x: ax ? x - k : x, y: ax ? y : y - k }; if (plats(f, utan)) return f; }
  return null;
}
function tryckRuta(x, y) {
  const f = B.fordon.find((q) => rutor(q).some(([a, b]) => a === x && b === y)), h = B.hinder.find((q) => q.x === x && q.y === y);
  if (verk === 'sudd') { if (!f && !h) { ljud.miss(); return; } B.fordon = B.fordon.filter((q) => q !== f); B.hinder = B.hinder.filter((q) => q !== h); ljud.stang(); andrad(); return; }
  if (f) {   // ett tryck på ett fordon vrider det
    for (let i = 1; i < 4; i++) { const n = lage(f.typ, (f.dir + i) % 4, x, y, f); if (n) { Object.assign(f, { x: n.x, y: n.y, dir: n.dir }); dir0 = f.dir; nyast = f; nyT = performance.now(); ljud.klick(); andrad(); return; } }
    ljud.miss(); return;
  }
  if (h) { if (h.typ === 'kon') h.typ = 'blomlada'; else B.hinder = B.hinder.filter((q) => q !== h); ljud.klick(); andrad(); return; }
  if (verk === 'kon') { if (B.hinder.length >= 4) { ljud.miss(); H.toast(T(['At most four cones', 'Högst fyra koner'])); return; } B.hinder.push({ x, y, typ: 'kon' }); ljud.klick(); andrad(); return; }
  if (B.fordon.length >= MAX) { ljud.miss(); H.toast(T(['The car park is full', 'Parkeringen är full'])); return; }
  for (let i = 0; i < 4; i++) { const n = lage(verk, (dir0 + i) % 4, x, y); if (n) { const nf = { ...n, tva: !!TYPER[verk].tva, farg: verk === 'taxi' ? 'gul' : FARGER[farg++ % 6], ute: false, id: 0 }; B.fordon.push(nf); nyast = nf; nyT = performance.now(); ljud.tut(verk); andrad(); return; } }
  ljud.miss();
}
export function rita(nu) {
  const r = 10, topp = V.top + 43, botten = V.H - V.bot - 82, c = Math.max(16, Math.min(V.W > 400 ? 52 : 36, Math.floor(Math.min((V.W - 2 * r - 8) / C, (botten - topp - 2 * r - 8) / R))));
  const w = C * c, h = R * c, L = { x: Math.round((V.W - w) / 2), y: topp + r + 2 + Math.round(Math.max(0, botten - topp - h - 2 * r - 4) / 2), w, h };
  bild(scen('strand', V.W, V.H, L, c, r, 7, [V.top + 41, V.H - V.bot - 81]), 0, 0);
  const l = L0 || (L0 = los(B)), ute = new Set(l.ordning.flat()), nog = B.fordon.length >= MIN, ok = nog && l.ok;
  g.globalAlpha = 0.35; for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) rect(L.x + x * c + (c >> 1) - 1, L.y + y * c + (c >> 1) - 1, 2, 2, '#fff8ec'); g.globalAlpha = 1;
  for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) zon(`ruta-${x}-${y}`, L.x + x * c, L.y + y * c, c, c, () => tryckRuta(x, y));
  for (const q of B.hinder) bild(hinderBild(q.typ, c), L.x + q.x * c, L.y + q.y * c);
  for (const f of B.fordon) {
    const ax = f.dir % 2 === 1, bw = ax ? f.len * c : c, bh = ax ? c : f.len * c, im = fordonBild(f, c), hopp = f === nyast && nu - nyT < 160 ? 2 : 0;
    bild(im, L.x + f.x * c + Math.round((bw - im.width) / 2), L.y + f.y * c + Math.round((bh - im.height + 1) / 2) - hopp);
    if (nog && !ute.has(f.id) && Math.floor(nu / 350) % 2) { const x = L.x + f.x * c, y = L.y + f.y * c; rect(x, y, bw, 1, '#f47c62'); rect(x, y + bh - 1, bw, 1, '#f47c62'); rect(x, y, 1, bh, '#f47c62'); rect(x + bw - 1, y, 1, bh, '#f47c62'); }
  }
  // rubriken och lösarens besked
  bild(panel(V.W, V.top + 41, 'ner'), 0, 0); bild(panel(V.W, V.bot + 81, 'upp'), 0, V.H - V.bot - 81);
  ikonKnapp('bygg-stang', 4, V.top, 'hem', () => H.stang(), { farg: 'orange' });
  rubrik(T(['BUILD A JAM', 'BYGG EN BANA']), V.W / 2 + 10, V.top + 2);
  const fast = B.fordon.length - ute.size, svar = Math.min(3, Math.max(1, Math.ceil(l.djup / 2)));
  const s = !nog ? (B.fordon.length ? T(['Place at least four vehicles', 'Ställ ut minst fyra fordon']) : T(['Tap a square to place a car', 'Tryck på en ruta för att ställa ut en bil'])) : ok ? T(['It can be solved!', 'Den går att lösa!']) : T(['Stuck vehicles: {0}. Tap to turn.', 'Fordon som sitter fast: {0}. Tryck och vrid.'], fast);
  const sw = textW(s) + (ok ? 34 : 0), sx = Math.round((V.W - sw) / 2); text(s, sx, V.top + 28, { color: !nog ? '#fff8ec' : ok ? '#dcf49a' : '#ffb49a', outline: '#2a1c1e' });
  if (window.__trangt && sw > V.W - 8) window.__trangt.byggbesked = [s, sw, V.W - 8];
  if (ok) for (let i = 0; i < 3; i++) { const x = sx + textW(s) + 7 + i * 9, a = i < svar ? '#f47c62' : '#6a5a50'; rect(x, V.top + 29, 6, 6, '#2a1c1e'); rect(x + 1, V.top + 30, 4, 4, a); }
  // verktygen
  const VK = ['bil', 'buss', 'glass', 'kon', 'sudd'], vw = Math.floor((V.kw - 8 - 4 * 3) / 5), vy = V.H - V.bot - 74;
  VK.forEach((v, i) => {
    const x = V.kx + 4 + i * (vw + 3); knappa('verk-' + v, x, vy, vw, 32, '', () => { verk = v; }, { farg: verk === v ? 'gul' : 'bla' });
    const dy = nedtryckt('verk-' + v) ? 2 : 0, im = v === 'kon' ? hinderBild('kon', 20) : v === 'sudd' ? null : fordonBild({ typ: v, farg: v === 'buss' ? 'gron' : 'rod', len: TYPER[v].len, dir: 1, id: 0 }, v === 'buss' ? 12 : 16);
    if (im) bild(im, x + Math.round((vw - im.width) / 2), vy + 15 - (im.height >> 1) + dy); else { const cx = x + (vw >> 1), cy = vy + 15; for (let k = -5; k <= 5; k++) { rect(cx + k - 1, cy + k - 1, 3, 3, '#7a2236'); rect(cx + k - 1, cy - k - 1, 3, 3, '#7a2236'); } for (let k = -5; k <= 5; k++) { rect(cx + k, cy + k, 1, 1, '#ffb49a'); rect(cx + k, cy - k, 1, 1, '#ffb49a'); } }
  });
  const bw = Math.floor((V.kw - 8 - 6) / 3), by = V.H - V.bot - 36;
  if (B.fordon.length) knappa('bygg-rensa', V.kx + 4, by, bw, 32, T(['CLEAR', 'RENSA']), () => { B = nyBana(C, R); andrad(); }, { farg: 'gra' });
  else knappa('bygg-slumpa', V.kx + 4, by, bw, 32, T(['RANDOM', 'SLUMPA']), () => { B = gor({ C, R, antal: 11 + Math.floor(Math.random() * 4), typer: { bil: 6, taxi: 1, buss: 1.4, glass: 0.8 }, djup: [3, 6], fria: 2, hinder: 1, bommar: 0, tag: 0, boss: false, seed: Math.floor(Math.random() * 2e9) + 1 }); andrad(); }, { farg: 'orange' });
  knappa('bygg-prova', V.kx + 4 + bw + 3, by, bw, 32, T(['TRY IT', 'PROVA']), () => (ok ? H.prova(B) : (ljud.miss(), H.toast(s))), { farg: ok ? 'gul' : 'gra', ikon: 'pil' });
  knappa('bygg-skicka', V.kx + 4 + 2 * (bw + 3), by, bw, 32, T(['SEND', 'SKICKA']), () => (ok ? H.skicka(koda(B)) : (ljud.miss(), H.toast(s))), { farg: ok ? 'gron' : 'gra', ikon: 'dela' });
}
