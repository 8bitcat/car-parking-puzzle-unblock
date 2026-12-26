// Mynten som flyger till räknaren och Gus lappar. Räknaren visar det gamla saldot tills mynten landar, ett klick per mynt.
import { V, g, rect, bild, text, stycke, zon, wrap } from './skarm.js';
import { ikon, biljett, markor } from './gfx/ui.js';
import { gus } from './gfx/stad.js';
import { ljud } from './ljud.js';
import { S } from './spar.js';

let F = null;                         // { fran, till, t0, n, x, y, landat }
export const pill = { x: 0, y: 0 };   // var räknaren ritades senast (meny.myntPill)
const ANTAL = 9, GLES = 55, FARD = 420;
// n mynt har just lagts till S.mynt: låt dem flyga från (x, y) efter `vanta` ms
export function flygMynt(n, x, y, vanta = 0) { if (n > 0) F = { fran: S.mynt - n, till: S.mynt, t0: performance.now() + vanta, n: Math.min(ANTAL, n), x, y, landat: 0 }; }
export function visMynt() {
  if (!F) return S.mynt;
  if (S.mynt !== F.till) { F = null; return S.mynt; }   // något köptes under tiden: visa det riktiga saldot
  return Math.round(F.fran + ((F.till - F.fran) * F.landat) / F.n);
}
export function ritaMynt(nu, ritaPill) {
  if (!F) return;
  if (S.mynt !== F.till) { F = null; return; }
  const t = nu - F.t0; if (t < 0) return;
  ritaPill?.();
  let landat = 0;
  for (let i = 0; i < F.n; i++) {
    const k = (t - i * GLES) / FARD; if (k <= 0) continue; if (k >= 1) { landat++; continue; }
    const e = k * k * (3 - 2 * k), sx = F.x + ((i * 7) % 17) - 8, sy = F.y + ((i * 5) % 11) - 5;
    bild(ikon('mynt'), sx + (pill.x - sx) * e + Math.sin(k * Math.PI) * (i % 2 ? 14 : -10), sy + (pill.y - sy) * e);
  }
  if (landat > F.landat) { F.landat = landat; ljud.myntklick(landat); }
  if (landat >= F.n) F = null;
}

// Gus lapp: en mening som inte spärrar något. Ett tryck på lappen tar bort den.
export function lapp(s, nu, y, id, fn, upp = false) {
  const bw = Math.min(V.W - 12, 210), rader = wrap(s, bw - 40, 1), bh = Math.max(46, rader.length * 11 + 22), x = Math.round((V.W - bw) / 2);
  const yy = typeof y === 'function' ? y(bh) : y;
  bild(biljett(bw, bh, 'gul'), x - 1, yy - 1);
  bild(gus(Math.floor(nu / 400) % 2, true), x + 3, yy + 14);
  stycke(s, x + 32, yy + 18, bw - 38, { color: '#5a3a1c' });
  if (fn) zon(id, x, yy, bw, bh, fn);
  if (upp) bild(markor('handupp'), upp - 4, yy - 16 + Math.floor(nu / 300) % 2 * 2);
  return bh;
}

// ett dammoln: ljusa bollar som växer och tunnas ut (t = 0…1)
export function damm(x, y, t, b = 16) {
  for (let i = 0; i < 12; i++) {
    const v = (i / 12) * Math.PI * 2 + (i % 3) * 0.3, d = b * (0.35 + t * 0.75) * (i % 2 ? 1 : 0.7), r = Math.max(0, Math.round((i % 3 + 4) * (1 - t)));
    if (r <= 0) continue; const cx = Math.round(x + Math.cos(v) * d), cy = Math.round(y + Math.sin(v) * d * 0.6 - t * 5);
    rect(cx - r, cy - r + 1, r * 2, r * 2 - 2, '#e0c898'); rect(cx - r + 1, cy - r, r * 2 - 2, r * 2, '#e0c898'); rect(cx - r + 1, cy - r + 1, r * 2 - 2, r * 2 - 3, '#fff4dc');
  }
}
