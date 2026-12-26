// Bilden av dagens stockning som man delar: parkeringen som den såg ut från början och ens resultat. Ordningen bilarna
// körde ut i syns aldrig, så bilden avslöjar inte lösningen. 216×270 bildpunkter, delas förstorad fem gånger.
import { textW } from './skarm.js';
import { text as ftext } from './font.js';
import { scen, hinderBild, bomBild, tagBild, ralsBild, gus } from './gfx/stad.js';
import { fordonBild } from './gfx/fordon.js';
import { panel, storStjarna, skylt } from './gfx/ui.js';
import { T, klock } from './sprak.js';

const W = 216, H = 270;
export function dagsBild(B, { krock, tid, stj, datum }) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const r = 8, y0 = 34, y1 = 206, c = Math.max(14, Math.min(27, Math.floor(Math.min((W - 2 * r - 12) / B.C, (y1 - y0 - 2 * r - 4) / B.R)))), w = B.C * c, h = B.R * c;
  const L = { x: (W - w) >> 1, y: y0 + ((y1 - y0 - h) >> 1), w, h }, b = (im, x, y) => g.drawImage(im, Math.round(x), Math.round(y)), t = (s, x, y, o) => ftext(g, s, x, y, o);
  b(scen('hamn', W, H, L, c, r, 7, [y0, y1]), 0, 0);
  for (const q of B.hinder) b(hinderBild(q.typ, c), L.x + q.x * c, L.y + q.y * c);
  for (const q of B.bommar) b(bomBild(q.farg, c, false), L.x + q.x * c, L.y + q.y * c);
  if (B.tag) { b(ralsBild(w, c), L.x, L.y + B.tag.y * c); b(tagBild(w, c), L.x, L.y + B.tag.y * c); }
  for (const f of B.fordon) { const im = fordonBild(f, c), ax = f.dir % 2 === 1; b(im, L.x + f.x * c + ((ax ? f.len * c : c) - im.width) / 2, L.y + f.y * c + ((ax ? c : f.len * c) - im.height + 1) / 2); }
  b(panel(W, y0, 'ner'), 0, 0); b(panel(W, H - y1, 'upp'), 0, y1);
  const rub = `${T(['DAILY JAM', 'DAGENS STOCKNING'])} ${datum}`, rw = textW(rub) + 24; b(skylt(rw, 19, 'bla'), (W - rw) / 2 - 1, 7); t(rub, W / 2, 14, { color: '#fff8ec', align: 'c', shadow: '#2a3a5a' });
  b(gus(0, true), 10, y1 + 16); for (let i = 0; i < 3; i++) b(storStjarna(i < stj), 44 + i * 25, y1 + 9);
  t(klock(tid), 128, y1 + 12, { color: '#ffe070', scale: 2, outline: '#2a1c1e' }); t(krock === 1 ? T(['1 crash', '1 krock']) : T(['{0} crashes', '{0} krockar'], krock), 128, y1 + 29, { color: '#fff8ec', outline: '#2a1c1e' });
  t('Car Parking Puzzle: Unblock', W / 2, y1 + 46, { color: '#e8d8bc', align: 'c' });
  const ut = document.createElement('canvas'); ut.width = W * 5; ut.height = H * 5; const u = ut.getContext('2d'); u.imageSmoothingEnabled = false; u.drawImage(cv, 0, 0, ut.width, ut.height);
  return ut;
}
