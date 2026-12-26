// Pixelport runt parkeringen, omritat 2026-12-22 (Opus 5.6): marken på de fem gatorna, ringvägen, parkeringen,
// föremålen, hindren, bommarna, tåget, katten Gus, stadskartan och garaget. Allt ritas med ARK.Pix i bildpunkter:
// ljus uppifrån vänster, 4–5 toner per material, sel-out runt föremål, ingen kontur på mark, mjuk markskugga.
const A = () => window.ARK;
const CACHE = new Map();
const minns = (k, f) => { if (!CACHE.has(k)) CACHE.set(k, f()); return CACHE.get(k); };
const { floor, round, max, min, sin, cos, abs, sqrt, PI } = Math;
const val = (R, t) => R[max(0, min(R.length - 1, round(t)))];

export const ASFALT = [0xa1958b, 0x8f847b, 0x82776f, 0x6c625b];
const VAG = [0x7d726b, 0x6f655f, 0x635a55, 0x514946];
const KANT = [0xf6eedc, 0xdcd0b8, 0xb8aa92, 0x8e806c];
const GRAS = [0xb4de66, 0x92ca52, 0x84be49, 0x68a63e, 0x4c8a36];
const LOV = [0xc4e872, 0x94cc50, 0x64a83e, 0x3e8038, 0x285a34];
const BARR = [0x9cd070, 0x64a850, 0x3f8446, 0x2a643e, 0x1e4636];
const SAND = [0xfbeebc, 0xf0d898, 0xe8cb86, 0xd2ac68, 0xa8804a];
const PLANK = [0xe6b478, 0xd09a5e, 0xc08a50, 0x9c6a3a, 0x6a4428];
const TRA = [0xf0c488, 0xd49c5c, 0xaa7242, 0x7c4e2e, 0x563420];
const STAM = [0xd0a070, 0xa87848, 0x805434, 0x5a3826, 0x40261c];
const GATSTEN = [0xe0d4bc, 0xccbea4, 0xbcac92, 0xa2927a, 0x867662];
const VATTEN = [0xd8f8fc, 0x8edcec, 0x54b4dc, 0x3c98cc, 0x2c78b0];
const STEN = [0xe4dccc, 0xc0b6a6, 0x968c82, 0x6c645e, 0x4a4442];
const PLAT = [0xd0e4ec, 0x9cbcca, 0x7098ac, 0x4c7088, 0x344e66];
const TEGEL = [0xf69478, 0xde6450, 0xbc463e, 0x8c3236, 0x642630];
const SKIFFER = [0xa8ccdc, 0x7aa2ba, 0x56809c, 0x3c5e7c, 0x2a4460];
const ROD = [0xffb49a, 0xf47c62, 0xdc4c44, 0xb0343c, 0x7a2236];
const BLA = [0xc4e0ff, 0x82b4f0, 0x4e86d4, 0x3862ac, 0x26427e];
const GUL = [0xfff6b8, 0xfde07a, 0xf2be3c, 0xcc8c2a, 0x8e5a22];
const VIT = [0xfffcf2, 0xf8eedc, 0xe6d8c0, 0xc0ae96, 0x8a7a6a];
const LILA = [0xecccf8, 0xc698e4, 0x9a68c6, 0x6e469c, 0x4a2e74];
const PALS = [0xffd49c, 0xf4ac64, 0xdc863e, 0xb0602c, 0x7c3e24];      // Gus päls
const MORK = 0x2a1c1e, LJUS = [0xfffcd8, 0xffe88c, 0xffc850, 0xe89838];
const FARG = { rod: 0xe8604c, bla: 0x5a90dc, gul: 0xf6d050, gron: 0x86c04a, lila: 0xa874d0, orange: 0xf08a3c };
const RAMP = { rod: ROD, bla: BLA, gul: GUL, gron: [0xd6f08a, 0xa4d45c, 0x72b040, 0x4a8638, 0x2e6032], lila: LILA, orange: [0xffd6a0, 0xfcac60, 0xee8434, 0xbe5c2a, 0x863c24] };

// mjukt lågfrekvent brus (för fläckar i marken)
function brus(x, y, sk, s) {
  const { hash } = A(), gx = floor(x / sk), gy = floor(y / sk), fx = x / sk - gx, fy = y / sk - gy, m = (t) => t * t * (3 - 2 * t);
  const a = hash(gx, gy, s), b = hash(gx + 1, gy, s), c = hash(gx, gy + 1, s), d = hash(gx + 1, gy + 1, s);
  return (a + (b - a) * m(fx)) * (1 - m(fy)) + (c + (d - c) * m(fx)) * m(fy);
}

// ---------- markytor (sömlösa, utan kontur). inom(x, y) begränsar ytan (kartans böljande gränser) ----------
function mark(P, x0, y0, w, h, tema, seed, inom) {
  const { hash } = A(), px = (x, y, c) => { if (x >= x0 && y >= y0 && x < x0 + w && y < y0 + h && (!inom || inom(x, y))) P.px(x, y, c); };
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    let c;
    if (tema === 'strand') c = brus(x, y, 13, seed) > 0.66 ? SAND[1] : hash(x, y, seed) < 0.03 ? SAND[3] : SAND[2];
    else if (tema === 'gamla') {
      const rad = floor(y / 6), ox = x + (rad & 1) * 4, sx = floor(ox / 8), bx = ((ox % 8) + 8) % 8, by = ((y % 6) + 6) % 6, r = hash(sx, rad, seed);
      const horn = (bx === 1 || bx === 7) && (by === 1 || by === 5);
      if (bx === 0 || by === 0 || horn) c = r < 0.06 ? GRAS[3] : GATSTEN[4];
      else { const t = 1.2 + (r < 0.25 ? -0.6 : r > 0.8 ? 0.9 : 0) + (by === 1 || bx === 1 ? -0.8 : by === 5 || bx === 7 ? 1 : 0); c = val(GATSTEN, t); }
    } else if (tema === 'hamn') {
      const rad = floor(y / 7), by = ((y % 7) + 7) % 7, skarv = (x + floor(hash(rad, 1, seed) * 41)) % 41, r = hash(rad, floor((x + floor(hash(rad, 1, seed) * 41)) / 41), seed + 1);
      if (by === 6 || skarv === 0) c = PLANK[4];
      else { let t = 1.6 + (r - 0.5) * 1.3 + (by === 0 ? -0.9 : by === 5 ? 0.8 : 0); if (hash(x >> 3, y, seed + 9) < 0.12) t += 0.8; if ((skarv === 2 || skarv === 39) && (by === 2)) t = 4; c = val(PLANK, t); }
    } else c = brus(x, y, 15, seed) > 0.6 ? GRAS[1] : GRAS[2];
    px(x, y, c);
  }
  const n = floor((w * h) / 130);
  for (let i = 0; i < n; i++) {
    const x = x0 + floor(hash(i, 1, seed + 5) * w), y = y0 + floor(hash(i, 2, seed + 5) * h), r = hash(i, 3, seed + 5);
    if (tema === 'strand') {
      if (r < 0.62) { const l = 5 + floor(hash(i, 4, seed) * 6); for (let k = 0; k < l; k++) { const yy = y + (k > 1 && k < l - 2 ? 0 : 1); px(x + k, yy, SAND[3]); px(x + k, yy + 1, SAND[0]); } }
      else if (r < 0.7) { px(x, y, VIT[0]); px(x + 1, y, VIT[2]); px(x, y + 1, ROD[0]); px(x + 1, y + 1, SAND[4]); }                      // snäcka
      else if (r < 0.73) { for (const [a, b] of [[0, -2], [0, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [1, 1], [-1, 2], [1, 2]]) px(x + a, y + b, RAMP.orange[a + b < 0 ? 1 : 2]); px(x, y, RAMP.orange[0]); }   // sjöstjärna
    } else if (tema === 'gras') {
      if (r < 0.5) { px(x, y, GRAS[3]); px(x + 1, y + 1, GRAS[3]); px(x + 2, y, GRAS[3]); px(x + 1, y, GRAS[0]); }
      else if (r < 0.8) { px(x, y, GRAS[4]); px(x, y - 1, GRAS[3]); px(x + 1, y, GRAS[4]); px(x + 2, y - 1, GRAS[3]); px(x + 2, y, GRAS[4]); px(x + 1, y - 2, GRAS[3]); px(x + 3, y - 2, GRAS[3]); px(x - 1, y - 1, GRAS[0]); }
      else if (r < 0.9) { px(x, y, GRAS[0]); px(x + 1, y, GRAS[0]); }
      else { const f = [VIT[0], GUL[1], ROD[0], LILA[0]][floor(r * 400) % 4]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a, y + b, f); px(x, y, f === GUL[1] ? RAMP.orange[2] : GUL[2]); px(x, y + 2, GRAS[4]); }
    }
  }
}
// vatten med strandkant: kant(x) = var vattnet börjar, riktning 1 = vattnet nedanför, −1 = ovanför
function vatten(P, x0, y0, w, h, seed, strand = 0) {
  const { hash } = A();
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const d = strand < 0 ? y0 + h - 1 - y + round(sin(x / 9 + seed) * 1.6 + sin(x / 4) * 0.7) : strand > 0 ? y - y0 : 99;
    if (strand < 0 && d < 1) { P.px(x, y, SAND[3]); continue; }
    if (strand < 0 && d < 3) { P.px(x, y, 0xfffcf2); continue; }
    P.px(x, y, strand < 0 && d < 6 ? VATTEN[1] : strand < 0 && d < 14 ? VATTEN[2] : strand > 0 && d < 4 ? VATTEN[4] : brus(x, y * 2, 17, seed) > 0.62 ? VATTEN[2] : VATTEN[3]);
  }
  for (let i = 0; i < (w * h) / 70; i++) {
    const x = x0 + floor(hash(i, 7, seed) * (w - 7)), y = y0 + 3 + floor(hash(i, 8, seed) * max(1, h - 9)), r = hash(i, 9, seed), l = 3 + floor(r * 4);
    if (y >= y0 + h - 6 && strand < 0) continue;
    for (let k = 0; k < l; k++) { P.px(x + k, y + (k === 0 || k === l - 1 ? 1 : 0), r < 0.2 ? VATTEN[0] : VATTEN[1]); if (r > 0.5) P.px(x + k, y + 2, VATTEN[4]); }
  }
}
function rrect(P, x, y, w, h, r, f) {
  for (let j = 0; j < h; j++) { const q = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0, inn = q ? round(r - sqrt(max(0, r * r - q * q))) : 0; for (let i = inn; i < w - inn; i++) { const c = typeof f === 'function' ? f(x + i, y + j) : f; if (c != null) P.px(x + i, y + j, c); } }
}
// kantsten: ljusa block med fogar, skuggad nederkant
function kantsten(P, x, y, w, h, r) {
  rrect(P, x + 1, y + 2, w, h, r, KANT[3]);
  rrect(P, x, y, w, h, r, (a, b) => (a - x < 1 || b - y < 1 ? KANT[0] : (b - y >= h - 2 || a - x >= w - 1) ? KANT[2] : (floor(a / 8) + floor(b / 8)) & 1 ? KANT[1] : KANT[0]));
  for (let a = x + 6; a < x + w - 6; a += 8) { P.px(a, y, KANT[2]); P.px(a, y + 1, KANT[2]); P.px(a, y + h - 1, KANT[3]); P.px(a, y + h - 2, KANT[3]); }
  for (let b = y + 6; b < y + h - 6; b += 8) { P.px(x, b, KANT[2]); P.px(x + 1, b, KANT[2]); P.px(x + w - 1, b, KANT[3]); P.px(x + w - 2, b, KANT[3]); }
}
const asfalt = (R, seed) => (x, y) => { const h = A().hash(x, y, seed); return h < 0.025 ? R[0] : h > 0.965 ? R[3] : brus(x, y, 11, seed) > 0.64 ? R[1] : R[2]; };

// ---------- föremål: egen Pix med kontur, läggs på scenen med halvgenomskinlig markskugga ----------
function med(w, h, rita, skugga = true) {
  const { Pix } = A(), Q = Pix(w, h);
  rita(Q); Q.kontur();
  const c = skugga ? (() => { const S = Pix(w, h), b = skugga === true ? w / 2 - 2 : skugga; S.skugga(floor(w / 2) + 1, h - 3, max(2, floor(b)), 2, 0.3); const k = S.canvas(); k.getContext('2d').drawImage(Q.canvas(), 0, 0); return k; })() : Q.canvas();
  c.w = w; c.h = h; return c;
}
// rund form med ljus uppifrån vänster. korn > 0 ger lövklumpar
function klot(Q, cx, cy, rx, ry, R, o = {}) {
  const { hash } = A();
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    const a = x / (rx + 0.3), b = y / (ry + 0.3), d = a * a + b * b; if (d > 1) continue;
    let t = 1.7 + a * 1.1 + b * 1.6 + (o.t || 0); if (o.korn) t += (hash((cx + x) >> 1, (cy + y + ((cx + x) >> 2)) >> 1, o.korn) - 0.5) * 2.2; if (d > 0.86 && a + b > 0) t += 0.6;
    Q.px(cx + x, cy + y, val(R, t));
  }
}
// stående cylinder (stolpe, tunna, torn)
function ror(Q, x, y, w, h, R, t = 0) { for (let i = 0; i < w; i++) Q.rect(x + i, y, 1, h, val(R, (w < 3 ? i * 1.5 + 1 : abs(i / (w - 1) - 0.3) * 4.2) + t)); }
function lada(Q, x, y, w, h, R) { Q.rect(x, y, w, h, R[1]); Q.rect(x, y, w, 1, R[0]); Q.rect(x, y, 1, h, R[0]); Q.rect(x + w - 1, y + 1, 1, h - 1, R[2]); Q.rect(x, y + h - 1, w, 1, R[3]); }
function tegel(Q, x, y, w, h, R) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const rad = floor(j / 4), b = j % 4, s = (i + (rad & 1) * 3) % 6 === 0; let t = b === 0 ? 0.6 : b === 3 ? 2.7 : 1.4; if (s) t += 0.9; if (i > w * 0.75) t += 0.4; if (A().hash(floor((i + (rad & 1) * 3) / 6), rad, x + 3) < 0.2) t -= 0.7; Q.px(x + i, y + j, val(R, t)); }
}
function fonster(Q, x, y, w, h, tant, lucka) {
  Q.rect(x - 1, y - 1, w + 2, h + 2, TRA[3]);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) Q.px(x + i, y + j, tant ? val(LJUS, (i + j) / 3.2) : val(PLAT, (i + j) / 3 - 0.4));
  Q.rect(x + (w >> 1), y, 1, h, TRA[1]); if (h > 4) Q.rect(x, y + (h >> 1), w, 1, TRA[1]); Q.px(x, y, 0xfffcf2);
  if (lucka) { Q.rect(x - 3, y - 1, 2, h + 2, lucka[1]); Q.rect(x + w + 1, y - 1, 2, h + 2, lucka[2]); for (let j = 0; j < h + 2; j += 2) { Q.px(x - 2, y - 1 + j, lucka[3]); Q.px(x + w + 1, y - 1 + j, lucka[3]); } }
}
function blomlist(Q, x, y, w) { Q.rect(x, y + 1, w, 2, TRA[2]); Q.rect(x, y + 2, w, 1, TRA[3]); for (let i = 0; i < w; i++) Q.px(x + i, y, i % 3 === 0 ? [ROD[1], GUL[1], VIT[0]][floor(i / 3) % 3] : GRAS[3]); }
function markis(Q, x, y, w, h, R) {
  for (let i = 0; i < w; i++) { const vit = floor(i / 4) & 1, C = vit ? VIT : R, l = h + ((i % 4) === 0 || (i % 4) === 3 ? -1 : 0); for (let j = 0; j < l; j++) Q.px(x + i, y + j, val(C, j === 0 ? 0 : j < h * 0.5 ? 1 : j < h - 2 ? 1.6 : 2.6)); }
}

export const PROP = {
  palm: (k = 0) => minns('palm' + k, () => med(30, 36, (Q) => {
    for (let y = 12; y < 34; y++) { const x = 14 + round(sin((y - 12) / 9) * (k ? -2.4 : 2.4)); for (let i = 0; i < 3; i++) Q.px(x + i, y, val(STAM, i * 1.1 + (y % 3 === 0 ? 1.2 : 0))); }
    const blad = [[-13, 5], [13, 5], [-12, -2], [12, -2], [-6, -8], [6, -8], [-7, 9], [7, 9]];
    for (const [dx, dy] of blad) for (let i = 0; i <= 13; i++) {
      const t = i / 13, x = 15 + round(dx * t), y = 11 + round(dy * t + t * t * 5 - sin(t * PI) * 3), b = round((1 - abs(t - 0.4)) * 2.4);
      for (let j = 0; j <= b; j++) Q.px(x, y + j, val(LOV, (dy > 4 ? 1.4 : 0.2) + j * 1.1 + (dx > 0 ? 0.5 : 0) + ((i & 1) && j === b ? 1 : 0)));
    }
    klot(Q, 14, 13, 2, 2, STAM); klot(Q, 18, 14, 1, 1, STAM);
  }, 7)),
  kiosk: () => minns('kiosk', () => med(36, 34, (Q) => {
    lada(Q, 4, 13, 28, 18, TRA); for (let x = 8; x < 32; x += 4) { Q.rect(x, 14, 1, 16, TRA[2]); Q.rect(x + 1, 14, 1, 16, TRA[0]); }
    Q.rect(8, 16, 20, 8, MORK); Q.rect(9, 17, 18, 7, 0x6a4030); for (let i = 0; i < 5; i++) { klot(Q, 11 + i * 4, 21, 1, 1, [ROD, GUL, VIT, LILA, BLA][i]); Q.px(11 + i * 4, 23, TRA[0]); }
    Q.rect(6, 24, 24, 2, VIT[1]); Q.rect(6, 26, 24, 1, TRA[3]);
    markis(Q, 2, 7, 32, 8, ROD);
    Q.rect(4, 5, 28, 2, TRA[1]); Q.rect(4, 5, 28, 1, TRA[0]);
    for (let j = 0; j < 5; j++) Q.rect(16 + floor(j / 2), 3 + j - 1, 5 - 2 * floor(j / 2), 1, TRA[j & 1]); klot(Q, 18, 2, 3, 2, RAMP.rod); Q.px(17, 1, 0xfffcf2);
  })),
  parasoll: (k = 0) => minns('parasoll' + k, () => med(26, 26, (Q) => {
    const R = k ? ROD : BLA, D = k ? BLA : ROD;
    ror(Q, 12, 9, 2, 13, TRA);
    // solstolen
    for (let i = 0; i < 9; i++) { const y = 21 - (i > 5 ? (i - 5) * 1.6 : 0); Q.rect(3 + i, floor(y), 1, 2, i & 2 ? VIT[1] : D[2]); } Q.px(4, 23, TRA[2]); Q.px(10, 23, TRA[2]);
    klot(Q, 20, 21, 2, 2, GUL); Q.px(20, 20, ROD[2]); Q.px(21, 22, BLA[2]);
    for (let y = 0; y < 9; y++) { const b = round(sqrt(1 - ((8 - y) / 9) ** 2) * 11); for (let x = -b; x <= b; x++) { const s = floor(((x / max(1, b)) + 1) * 3.49), C = s & 1 ? VIT : R; Q.px(13 + x, 2 + y, val(C, 0.4 + (x / 11 + y / 9) * 1.3 + (y === 8 ? 0.8 : 0))); } }
    Q.rect(12, 1, 2, 1, TRA[1]);
  }, 9)),
  badtorn: () => minns('badtorn', () => med(26, 34, (Q) => {
    for (const x of [6, 18]) { Q.linje(x, 18, x - (x < 12 ? 2 : -2), 31, TRA[2]); Q.linje(x + 1, 18, x + 1 - (x < 12 ? 2 : -2), 31, TRA[3]); } Q.linje(6, 28, 19, 20, TRA[2]); Q.linje(6, 20, 19, 28, TRA[1]);
    lada(Q, 5, 9, 16, 9, VIT); fonster(Q, 8, 11, 5, 4, false); Q.rect(16, 11, 3, 6, ROD[2]); Q.rect(3, 17, 20, 2, TRA[1]); Q.rect(3, 18, 20, 1, TRA[3]);
    for (let j = 0; j < 5; j++) Q.rect(8 - j, 4 + j, 10 + j * 2, 1, val(ROD, j * 0.6 + 0.6)); Q.rect(13, 0, 1, 4, STEN[2]); Q.rect(14, 0, 5, 2, ROD[2]); Q.px(14, 0, ROD[0]);
  }, 10)),
  segel: () => minns('segel', () => med(22, 26, (Q) => {
    Q.rect(10, 1, 1, 19, TRA[2]); for (let y = 2; y < 18; y++) { const b = floor((y - 1) * 0.5); for (let x = 0; x < b; x++) Q.px(11 + x, y, floor(y / 4) & 1 ? val(ROD, 1 + x / 5) : val(VIT, x / 4)); if (y > 5) for (let x = 0; x < (y - 5) * 0.45; x++) Q.px(9 - x, y, val(VIT, 1.4)); }
    for (let y = 0; y < 4; y++) Q.rect(2 + y, 19 + y, 18 - 2 * y, 1, val(BLA, y + 0.4)); Q.rect(2, 19, 18, 1, VIT[0]);
  }, false)),
  fyr: () => minns('fyr', () => med(26, 52, (Q) => {
    for (let y = 14; y < 45; y++) { const t = (y - 14) / 31, b = round(5 + t * 3), rod = floor((y - 14) / 7) % 2 === 0; for (let x = -b; x < b; x++) Q.px(13 + x, y, val(rod ? ROD : VIT, 1 + (x / b) * 1.6 + (((y - 14) % 7) === 6 ? 0.5 : 0))); }
    Q.rect(11, 38, 4, 7, TRA[3]); Q.rect(12, 38, 3, 7, TRA[2]); Q.rect(11, 24, 3, 4, MORK); Q.px(11, 24, LJUS[1]); Q.px(12, 25, LJUS[2]);
    for (let i = 0; i < 4; i++) Q.rect(3 + (i ? 0 : 1), 45 + i, 21 - (i ? 0 : 2), 1, val(STEN, i + 0.4));
    lada(Q, 5, 12, 16, 3, STEN); for (let x = 5; x < 21; x += 3) Q.rect(x, 9, 1, 3, STEN[1]); Q.rect(5, 9, 16, 1, STEN[0]);
    Q.rect(9, 5, 8, 7, LJUS[1]); Q.rect(9, 5, 3, 7, LJUS[0]); Q.rect(15, 5, 2, 7, LJUS[2]); Q.rect(12, 5, 1, 7, TRA[3]);
    for (let j = 0; j < 4; j++) Q.rect(11 - j, 1 + j, 4 + j * 2, 1, val(TEGEL, 0.5 + j * 0.7)); Q.px(13, 0, GUL[1]);
  }, 11)),
  bat: () => minns('bat', () => med(40, 28, (Q) => {
    for (let y = 0; y < 9; y++) for (let x = 0; x < 36 - y; x++) { if (x < y * 0.6) continue; const t = y < 2 ? 0 : 1; Q.px(2 + x, 16 + y - (x > 28 ? round((x - 28) * 0.35 * (1 - y / 9)) : 0), y === 2 ? VIT[0] : y < 2 ? TRA[y] : val(y > 6 ? ROD : BLA, 1 + t * y * 0.3)); }
    lada(Q, 9, 8, 12, 9, VIT); fonster(Q, 11, 10, 3, 3, false); fonster(Q, 16, 10, 3, 3, false); Q.rect(8, 6, 14, 2, ROD[2]); Q.rect(8, 6, 14, 1, ROD[1]);
    ror(Q, 14, 1, 2, 5, STEN); Q.rect(26, 2, 1, 15, TRA[2]); Q.linje(26, 3, 34, 14, STEN[2]); klot(Q, 6, 16, 1, 2, RAMP.orange);
  }, false)),
  pollare: () => minns('pollare', () => med(14, 14, (Q) => { ror(Q, 4, 4, 5, 8, STEN, 1.4); klot(Q, 6, 3, 3, 2, STEN, { t: 0.8 }); for (let i = 0; i < 5; i++) Q.px(4 + i, 8 + (i & 1), TRA[0]); Q.ellips(10, 11, 2, 1, TRA[1]); Q.px(10, 11, TRA[3]); })),
  lador: () => minns('lador', () => med(30, 26, (Q) => {
    const l = (x, y, w, h, R) => { lada(Q, x, y, w, h, R); Q.ram(x + 1, y + 1, w - 2, h - 2, R[2]); Q.linje(x + 2, y + h - 3, x + w - 3, y + 2, R[2]); Q.linje(x + 2, y + h - 4, x + w - 4, y + 2, R[0]); };
    l(2, 12, 12, 11, TRA); l(6, 2, 11, 10, TRA); ror(Q, 17, 10, 10, 13, PLANK); for (const y of [12, 19]) Q.rect(17, y, 10, 1, STEN[3]); Q.rect(18, 9, 8, 1, TRA[3]); klot(Q, 21, 8, 2, 1, PLAT); klot(Q, 24, 8, 1, 1, PLAT);
  })),
  kran: () => minns('kran', () => med(40, 44, (Q) => {
    for (const x of [6, 16]) { ror(Q, x, 24, 3, 17, GUL, 0.4); } Q.rect(5, 30, 15, 2, GUL[3]); Q.linje(7, 40, 17, 31, GUL[3]); lada(Q, 4, 15, 17, 10, GUL); fonster(Q, 13, 17, 5, 4, false); Q.rect(4, 23, 17, 2, GUL[3]);
    for (let i = 0; i < 30; i++) { const y = 14 - round(i * 0.38); Q.px(8 + i, y, GUL[1]); Q.px(8 + i, y + 3, GUL[3]); if (i % 3 === 0) { Q.px(8 + i, y + 1, GUL[2]); Q.px(8 + i, y + 2, GUL[2]); } }
    Q.rect(36, 6, 1, 15, STEN[3]); lada(Q, 32, 21, 7, 5, RAMP.gron); Q.linje(33, 21, 36, 18, STEN[3]); Q.linje(38, 21, 36, 18, STEN[3]);
  }, 12)),
  hus: (k) => minns('hus' + k, () => med(38, 44, (Q) => {
    const V = [[0xfff6dc, 0xf6e4b8, 0xdcc490, 0xb89868], [0xffdcc0, 0xf4b896, 0xdc9474, 0xb07058], [0xe8f0fc, 0xc4d6ec, 0x9cb4d4, 0x7488ac]][k % 3], T = [TEGEL, SKIFFER, TEGEL][k % 3], L = [RAMP.gron, ROD, BLA][k % 3], D = [ROD, BLA, RAMP.gron][k % 3];
    ror(Q, 27, 2, 5, 12, STEN); Q.rect(26, 1, 7, 2, STEN[1]);
    lada(Q, 4, 19, 30, 22, V); Q.rect(4, 19, 30, 2, V[3]); for (let i = 0; i < 9; i++) Q.px(6 + floor(A().hash(i, k, 4) * 26), 22 + floor(A().hash(i, k, 5) * 16), V[2]);
    Q.rect(4, 38, 30, 3, STEN[2]); Q.rect(4, 38, 30, 1, STEN[1]); for (let x = 8; x < 34; x += 6) Q.rect(x, 39, 1, 2, STEN[3]);
    for (let j = 0; j < 14; j++) { const i = max(0, 5 - floor(j * 0.45)); for (let x = i; x < 38 - i; x++) Q.px(x, 5 + j, -1); }
    const R = A().Pix(38, 14); tegel(R, 0, 0, 38, 14, T); for (let j = 0; j < 14; j++) { const i = max(1, 6 - floor(j * 0.4)); for (let x = i; x < 38 - i; x++) Q.px(x, 6 + j, x === i || j === 0 ? T[0] : R.get(x, j)); } Q.rect(1, 19, 36, 1, T[3]);
    if (k !== 1) { lada(Q, 14, 8, 9, 9, V); fonster(Q, 16, 11, 5, 4, true); for (let j = 0; j < 4; j++) Q.rect(17 - j, 5 + j, 3 + 2 * j, 1, val(T, 0.6 + j * 0.6)); }
    fonster(Q, 8, 25, 5, 7, k === 0, L); blomlist(Q, 6, 33, 9); fonster(Q, 26, 25, 5, 7, k !== 0, L); blomlist(Q, 24, 33, 9);
    Q.rect(16, 26, 7, 14, TRA[3]); lada(Q, 17, 27, 5, 13, D); Q.rect(18, 28, 3, 3, LJUS[1]); Q.px(20, 34, GUL[0]); Q.rect(15, 40, 9, 1, STEN[0]);
  })),
  kyrka: () => minns('kyrka', () => med(30, 56, (Q) => {
    lada(Q, 5, 24, 20, 29, VIT); for (let y = 28; y < 52; y += 5) for (let x = 6 + (y & 1) * 3; x < 24; x += 6) Q.rect(x, y, 3, 1, VIT[2]);
    for (let j = 0; j < 20; j++) { const b = 1 + floor(j * 0.5); for (let x = -b; x <= b; x++) Q.px(15 + x, 4 + j, val(SKIFFER, 1.2 + (x / b) * 1.5 + (j % 4 === 3 ? 0.8 : 0))); } Q.rect(15, 0, 1, 4, GUL[1]); Q.rect(14, 1, 3, 1, GUL[1]);
    klot(Q, 15, 31, 4, 4, VIT, { t: -1 }); Q.rect(15, 28, 1, 4, MORK); Q.rect(15, 31, 3, 1, MORK); Q.rect(12, 42, 7, 11, TRA[3]); lada(Q, 13, 43, 5, 10, TRA); for (const x of [8, 20]) fonster(Q, x, 38, 2, 6, true);
  })),
  fontan: () => minns('fontan', () => med(30, 26, (Q) => {
    for (let y = 0; y < 8; y++) Q.rect(3 + floor(y / 4), 15 + y, 24 - 2 * floor(y / 4), 1, val(GATSTEN, y * 0.55)); for (let x = 6; x < 26; x += 5) Q.rect(x, 18, 1, 5, GATSTEN[3]);
    for (let y = -3; y <= 3; y++) for (let x = -11; x <= 11; x++) if ((x * x) / 124 + (y * y) / 11 < 1) Q.px(15 + x, 15 + y, val(VATTEN, 1.6 + (y > 0 ? 0 : 1.3) + (A().hash(x >> 1, y, 3) < 0.2 ? -1.4 : 0)));
    ror(Q, 14, 7, 3, 9, GATSTEN); Q.ellips(15, 7, 5, 1, GATSTEN[1]); Q.rect(11, 6, 9, 1, VATTEN[1]);
    for (let i = 0; i < 6; i++) { Q.px(15 - i, 2 + floor(i * i * 0.35), VATTEN[0]); Q.px(15 + i, 2 + floor(i * i * 0.35), VATTEN[1]); } Q.rect(15, 1, 1, 5, 0xfffcf2);
  })),
  gatulykta: () => minns('gatulykta', () => med(12, 32, (Q) => { ror(Q, 5, 11, 2, 17, STEN, 1.6); Q.rect(3, 27, 6, 2, STEN[3]); Q.rect(3, 27, 6, 1, STEN[2]); for (let j = 0; j < 7; j++) Q.rect(3, 4 + j, 6, 1, val(LJUS, j * 0.4)); Q.rect(3, 4, 1, 7, STEN[3]); Q.rect(8, 4, 1, 7, STEN[3]); Q.rect(2, 3, 8, 1, STEN[3]); Q.rect(4, 1, 4, 2, STEN[3]); Q.rect(4, 11, 4, 1, STEN[3]); klot(Q, 2, 17, 2, 2, LOV); Q.px(1, 16, ROD[1]); Q.px(3, 18, ROD[1]); })),
  cafe: () => minns('cafe', () => med(30, 28, (Q) => {
    ror(Q, 14, 9, 2, 16, TRA); for (const x of [4, 22]) { Q.rect(x, 16, 4, 6, TRA[2]); Q.rect(x, 16, 4, 1, TRA[0]); Q.rect(x, 21, 1, 4, TRA[3]); Q.rect(x + 3, 21, 1, 4, TRA[3]); } Q.ellips(15, 18, 6, 2, VIT[0]); Q.rect(9, 19, 13, 1, VIT[2]); Q.rect(12, 16, 2, 2, ROD[2]); Q.rect(17, 16, 2, 2, BLA[1]);
    for (let y = 0; y < 8; y++) { const b = 2 + round(y * 1.5); for (let x = -b; x <= b; x++) Q.px(15 + x, 2 + y - (y === 7 && (abs(x) % 4 === 0) ? 1 : 0), val(floor((x / b + 1) * 2.99) & 1 ? VIT : RAMP.gron, 1 + x / b + y * 0.12)); }
  })),
  tall: (k = 0) => minns('tall' + k, () => med(k ? 20 : 26, k ? 28 : 38, (Q) => {
    const n = k ? 3 : 4, cx = k ? 10 : 13, st = k ? 6 : 7, by = k ? 25 : 35; ror(Q, cx - 1, by - 5, 3, 5, STAM);
    for (let i = n - 1; i >= 0; i--) for (let y = 0; y < st + 3; y++) { const b = 1 + round((y * (0.55 + i * 0.13))) + (y > st ? 0 : 0); for (let x = -b; x <= b; x++) { if (y === st + 2 && (x + i) % 3 === 0) continue; Q.px(cx + x, 2 + i * st + y, val(BARR, 1.2 + (x / b) * 1.4 + (y > st ? 0.9 : 0) - (y < 2 ? 0.4 : 0) + ((x * 3 + y * 2) % 5 === 0 ? 0.8 : 0))); } }
  }, 7)),
  bjork: () => minns('bjork', () => med(28, 36, (Q) => { ror(Q, 12, 18, 4, 15, VIT); for (const [x, y] of [[12, 21], [14, 24], [12, 28], [14, 30]]) Q.rect(x, y, 2, 1, STEN[4]); klot(Q, 9, 16, 7, 6, LOV, { korn: 3, t: 0.5 }); klot(Q, 19, 15, 7, 6, LOV, { korn: 5, t: 0.7 }); klot(Q, 13, 9, 9, 8, LOV, { korn: 7 }); }, 8)),
  buske: (k = 0) => minns('buske' + k, () => med(20, 15, (Q) => { klot(Q, 6, 8, 5, 4, LOV, { korn: 2, t: 0.3 }); klot(Q, 13, 8, 5, 4, LOV, { korn: 4, t: 0.7 }); klot(Q, 10, 6, 5, 4, LOV, { korn: 6 }); const c = [ROD[0], GUL[1], LILA[0]][k % 3]; for (const [x, y] of [[5, 7], [9, 4], [13, 6], [11, 9], [15, 9]]) { Q.px(x, y, c); Q.px(x + 1, y, VIT[0]); } })),
  sten: () => minns('stenblock', () => med(22, 16, (Q) => { klot(Q, 14, 9, 6, 4, STEN, { t: 0.8 }); klot(Q, 8, 8, 6, 5, STEN); Q.linje(8, 6, 11, 11, STEN[3]); Q.rect(4, 5, 3, 1, STEN[0]); for (const x of [2, 3, 18, 19]) Q.px(x, 12, GRAS[3]); Q.rect(10, 4, 3, 1, LOV[2]); })),
  stuga: () => minns('stuga', () => med(40, 36, (Q) => {
    ror(Q, 28, 2, 5, 11, STEN); Q.rect(27, 1, 7, 2, STEN[1]);
    for (let y = 17; y < 33; y++) { const b = (y - 17) % 4; Q.rect(5, y, 30, 1, val(TRA, 1 + b * 0.8)); } for (const x of [4, 34]) for (let y = 18; y < 33; y += 4) klot(Q, x + (x < 9 ? 0 : 1), y, 1, 1, TRA);
    const R = A().Pix(40, 13); tegel(R, 0, 0, 40, 13, BARR); for (let j = 0; j < 13; j++) { const i = max(1, 7 - floor(j * 0.5)); for (let x = i; x < 40 - i; x++) Q.px(x, 5 + j, j === 0 ? VIT[0] : x === i ? BARR[0] : R.get(x, j)); } Q.rect(1, 18, 38, 1, BARR[4]); for (let x = 7; x < 33; x++) if (A().hash(x, 1, 2) < 0.7) Q.px(x, 6, VIT[0]);
    fonster(Q, 9, 22, 6, 5, true, ROD); Q.rect(19, 22, 7, 11, TRA[4]); lada(Q, 20, 23, 5, 10, ROD); Q.px(23, 28, GUL[0]); for (let i = 0; i < 6; i++) klot(Q, 29 + (i % 3) * 3, 31 - (i > 2 ? 3 : 0), 1, 1, STAM, { t: -1 });
  })),
  hangar: () => minns('hangar', () => med(54, 36, (Q) => {
    for (let y = 2; y < 33; y++) { const t = y < 18 ? round(sqrt(1 - ((18 - y) / 17) ** 2) * 25) : 25; for (let x = -t; x < t; x++) Q.px(27 + x, y, val(PLAT, 0.8 + (x / 25) * 1.2 + (((x + 100) % 5) === 0 ? 1.2 : 0) + (y < 4 ? -0.5 : 0))); }
    for (let y = 13; y < 33; y++) { const t = y < 20 ? 14 + round((y - 13) * 0.6) : 18; Q.rect(27 - t, y, t * 2, 1, y < 15 ? PLAT[4] : 0x2c2a38); } for (const s of [-1, 1]) for (let x = 0; x < 6; x++) Q.rect(27 + s * (13 + x) - (s > 0 ? 1 : 0), 20, 1, 13, x % 2 ? VIT[2] : VIT[1]);
    // flygplanets nos i dörren
    klot(Q, 27, 25, 5, 5, ROD); klot(Q, 27, 26, 2, 2, VIT); Q.rect(15, 25, 8, 2, ROD[2]); Q.rect(31, 25, 8, 2, ROD[3]); Q.rect(26, 19, 2, 13, STEN[0]); Q.rect(24, 21, 6, 2, PLAT[0]);
    lada(Q, 19, 5, 16, 6, BLA); Q.rect(22, 7, 10, 2, VIT[0]);
  })),
  torn: () => minns('torn', () => med(24, 46, (Q) => { ror(Q, 7, 19, 10, 24, VIT, 0.3); for (let y = 23; y < 40; y += 7) fonster(Q, 10, y, 3, 3, true); for (let j = 0; j < 9; j++) { const b = 10 - floor(j / 3); for (let x = -b; x < b; x++) Q.px(12 + x, 9 + j, (x + 20) % 5 === 0 ? STEN[3] : val(PLAT, 0.4 + (x + b) / 8 + j * 0.15)); } Q.rect(1, 7, 22, 2, ROD[2]); Q.rect(1, 7, 22, 1, ROD[1]); Q.rect(4, 18, 16, 1, STEN[2]); Q.rect(11, 1, 1, 6, STEN[2]); Q.rect(9, 3, 5, 1, STEN[2]); Q.px(11, 0, ROD[1]); Q.rect(6, 5, 12, 2, STEN[1]); }, 8)),
  vimpel: () => minns('vimpel', () => med(24, 28, (Q) => { ror(Q, 4, 3, 2, 22, STEN, 0.5); for (let i = 0; i < 15; i++) { const h = 7 - floor(i / 3), y = 4 + floor(i / 4) + (i > 9 ? 1 : 0), C = floor(i / 3) & 1 ? VIT : RAMP.orange; for (let j = 0; j < h; j++) Q.px(6 + i, y + j, val(C, j * 0.55)); } }, 5)),
  plan: () => minns('plan', () => med(44, 34, (Q) => {
    // propellerplan ovanifrån, nosen åt vänster
    for (let y = 2; y < 32; y++) { const s = abs(y - 16.5) > 13 ? 1 : 0; for (let x = 12 + s; x < 21 - s; x++) Q.px(x, y, val(GUL, 0.8 + (x - 12) / 5 + (y > 16 ? 0.6 : 0))); } for (const y of [5, 27]) { Q.rect(12, y, 9, 2, ROD[2]); }
    for (let x = 4; x < 41; x++) { const b = x < 7 ? 3 : x < 24 ? 4 : max(1, 4 - floor((x - 24) / 6)); for (let y = -b; y < b; y++) Q.px(x, 17 + y, val(ROD, 1.6 + (y / b) * 1.6)); } for (let y = 9; y < 25; y++) Q.rect(35, y, 5, 1, val(GUL, y < 17 ? 1 : 2)); Q.rect(34, 16, 7, 2, ROD[3]);
    klot(Q, 21, 16, 4, 2, PLAT); Q.px(19, 15, 0xfffcf2); Q.rect(3, 8, 1, 18, STEN[1]); klot(Q, 4, 16, 1, 2, STEN);
  }, false)),
  tunnor: () => minns('tunnor', () => med(22, 18, (Q) => { for (const [x, y, R] of [[7, 1, BLA], [2, 5, ROD], [12, 5, RAMP.orange]]) { ror(Q, x, y, 8, 10, R); Q.rect(x, y + 3, 8, 1, R[3]); Q.rect(x, y + 7, 8, 1, R[3]); Q.rect(x + 1, y, 6, 1, R[0]); } })),
  bank: () => minns('bank', () => med(24, 16, (Q) => { for (const x of [4, 18]) Q.rect(x, 8, 2, 6, STEN[3]); for (let j = 0; j < 3; j++) { Q.rect(2, 2 + j * 2, 20, 1, TRA[0]); Q.rect(2, 3 + j * 2, 20, 1, TRA[2]); } Q.rect(1, 9, 22, 2, TRA[1]); Q.rect(1, 9, 22, 1, TRA[0]); Q.rect(1, 11, 22, 1, TRA[3]); })),
  skylt: () => minns('skylt-utfart', () => med(28, 28, (Q) => {
    ror(Q, 13, 15, 2, 11, STEN, 0.6); const G = RAMP.gron; rrect(Q, 1, 1, 26, 15, 3, G[3]); rrect(Q, 2, 2, 24, 13, 2, VIT[0]); rrect(Q, 3, 3, 22, 11, 2, G[2]); Q.rect(5, 3, 18, 1, G[1]);
    Q.rect(7, 7, 9, 3, VIT[0]); for (let i = 0; i < 5; i++) Q.rect(16 + i, 4 + i, 1, 9 - 2 * i, VIT[0]);
  }, 5)),
};

// ---------- hindren på parkeringen ----------
export function hinderBild(typ, c) {
  return minns(`hinder${typ}${c}`, () => med(c, c, (Q) => {
    const m = c >> 1;
    if (typ === 'kon') {
      const O = RAMP.orange, n = c - 9, y0 = 3;
      rrect(Q, 2, c - 7, c - 5, 4, 1, O[3]); Q.rect(3, c - 7, c - 7, 1, O[1]);
      for (let y = 0; y < n; y++) { const b = 1 + (y / n) * (c * 0.27), vit = (y > n * 0.3 && y < n * 0.5) || (y > n * 0.68 && y < n * 0.84); for (let x = -round(b); x <= round(b); x++) Q.px(m - 1 + x, y0 + y, val(vit ? VIT : O, 1.5 + (x / b) * 1.7 + (y < 2 ? 1 : 0))); }
    } else {
      const w = c - 5, y0 = round(c * 0.5);
      lada(Q, 2, y0, w, c - y0 - 3, TRA); Q.rect(2, y0 + ((c - y0 - 3) >> 1), w, 1, TRA[2]); Q.rect(3, y0 + ((c - y0 - 3) >> 1) + 1, w - 2, 1, TRA[0]);
      for (let x = 3; x < c - 4; x += 3) klot(Q, x, y0 - 2, 2, 2, LOV, { korn: x, t: 0.6 });
      const F = [ROD, GUL, VIT, LILA]; for (let i = 0, x = 4; x < c - 4; x += c > 20 ? 5 : 4, i++) { const y = y0 - 4 - (i & 1) * 2, C = F[i % 4]; for (const [a, b] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) Q.px(x + a, y + b, val(C, 1 + (a + b) * 0.6)); Q.px(x, y, i % 4 === 1 ? RAMP.orange[2] : GUL[1]); Q.px(x, y + 2, LOV[3]); }
    }
  }));
}
// bommen: randig arm tvärs över rutan i nyckelbilens färg, och samma färg som en nyckelbricka på marken
export function bomBild(farg, c, oppen) {
  return minns(`bom${farg}${c}${oppen}`, () => {
    const { Pix } = A(), R = RAMP[farg] || ROD, G = Pix(c, c), Q = Pix(c, c);
    if (!oppen) for (let y = 2; y < c - 2; y++) for (let x = 2; x < c - 2; x++) if (((x + y) % 8) < 3) G.px(x, y, R[2], 0.35);
    if (typeof oppen === 'number') { const v = oppen * 0.52, l = c - 8; for (let i = 0; i < l; i++) for (let k = 0; k < 3; k++) Q.px(round(5 + cos(v) * i - sin(v) * (k - 1)), round(5 + sin(v) * i + cos(v) * (k - 1)), val((i >> 2) & 1 ? VIT : R, k + 0.4)); }
    else if (oppen) for (let y = 7; y < c - 3; y++) for (let x = 0; x < 3; x++) Q.px(3 + x, y, val((y >> 2) & 1 ? VIT : R, x * 1.1 + 0.4));
    else { for (let x = 6; x < c - 2; x++) for (let y = 0; y < 4; y++) Q.px(x, 3 + y, val((((x + y) >> 2) & 1) ? VIT : R, y * 0.95 + 0.2)); lada(Q, c - 6, 2, 4, 7, STEN); }
    lada(Q, 2, 1, 6, 8, STEN); Q.rect(3, 2, 4, 2, oppen ? 0x86e060 : 0xff6a50); Q.px(3, 2, VIT[0]);
    if (!oppen) { const y = (c >> 1) + 4, x = (c >> 1) - 5; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const d = a * a + b * b; if (d < 13 && d > 1) Q.px(x + a + 1, y + b, val(R, 1.4 + (a + b) * 0.35)); } Q.rect(x + 5, y - 1, 7, 1, R[1]); Q.rect(x + 5, y, 7, 1, R[2]); Q.rect(x + 8, y + 1, 1, 2, R[3]); Q.rect(x + 11, y + 1, 1, 3, R[3]); Q.px(x, y - 2, VIT[0]); }
    Q.kontur(); const k = G.canvas(); k.getContext('2d').drawImage(Q.canvas(), 0, 0); return k;
  });
}
// rälsen ligger kvar i raden när tåget har gått
export function ralsBild(w, c) {
  return minns(`rals${w}${c}`, () => {
    const P = A().Pix(w, c), a = round(c * 0.24), b = c - a - 2;
    for (let x = 0; x < w; x++) for (let y = 2; y < c - 2; y++) P.px(x, y, val(GATSTEN, 2.6 + A().hash(x, y, 4) * 1.6));
    for (let x = 2; x < w; x += 6) { P.rect(x, 3, 3, c - 6, STAM[2]); P.rect(x, 3, 1, c - 6, STAM[1]); P.rect(x, c - 4, 3, 1, STAM[4]); }
    for (const y of [a, b]) { P.rect(0, y, w, 1, STEN[0]); P.rect(0, y + 1, w, 1, STEN[3]); } return P.canvas();
  });
}
// tåget ovanifrån över en hel rad: ånglok i grönt och vagnar
export function tagBild(w, c) {
  return minns(`tag${w}${c}`, () => med(w, c, (Q) => {
    const h = c - 6, vl = round(c * 2.05), my = 3 + (h >> 1);
    for (let x = 1, i = 0; x < w - 6; x += vl, i++) {
      const bw = min(vl - 3, w - x - 2), R = [RAMP.gron, BLA, GUL, ROD][i % 4];
      if (x + bw < w - 3) Q.rect(x + bw, my - 1, 3, 2, STEN[3]);
      if (bw < 8) break;
      for (let y = 0; y < h; y++) for (let k = 0; k < bw; k++) { const d = min(y, h - 1 - y, k, bw - 1 - k); if (d === 0 && (k === 0 || k === bw - 1) && (y === 0 || y === h - 1)) continue; Q.px(x + k, 3 + y, val(R, 1.2 + (y / h) * 1.5 + (d === 0 ? (y === 0 || k === 0 ? -0.9 : 0.9) : d === 2 ? 0.7 : 0))); }
      if (i === 0) {
        for (let k = 3; k < bw * 0.56; k++) for (let y = 3; y < h - 3; y++) Q.px(x + k, 3 + y, val([0x8a8480, 0x605a58, 0x484240, 0x363130, 0x2a2424], abs(y / h - 0.35) * 5)); for (let k = 8; k < bw * 0.5; k += 6) Q.rect(x + k, 6, 1, h - 6, GUL[2]);
        klot(Q, x + 7, my, 3, 3, STEN, { t: 1 }); klot(Q, x + 7, my, 1, 1, [MORK]); klot(Q, x + 15, my, 2, 2, GUL); const kx = x + round(bw * 0.6); lada(Q, kx, 4, bw - round(bw * 0.6) - 1, h - 2, ROD); Q.rect(kx + 2, 6, 2, h - 6, PLAT[1]); Q.rect(x, my - 3, 1, 2, LJUS[0]); Q.rect(x, my + 2, 1, 2, LJUS[0]);
      } else { Q.rect(x + 3, my - 3, bw - 6, 6, R[1]); Q.rect(x + 3, my - 3, bw - 6, 1, R[0]); Q.rect(x + 3, my + 2, bw - 6, 1, R[3]); for (let k = 6; k < bw - 6; k += 9) { Q.rect(x + k, my - 1, 4, 3, STEN[1]); Q.rect(x + k, my - 1, 4, 1, STEN[0]); } for (let k = 4; k < bw - 5; k += 6) { Q.rect(x + k, 4, 4, 1, PLAT[1]); Q.rect(x + k, 2 + h, 4, 1, PLAT[2]); } }
    }
  }, false));
}

// ---------- katten Gus: orange, keps och reflexväst (26 × 31), två bilder: vinkar ----------
export function gus(bildnr = 0, glad = false) {
  return minns(`gus${bildnr}${glad}`, () => med(26, 31, (Q) => {
    const R = PALS;
    // svansen
    for (const [x, y] of [[18, 25], [19, 25], [20, 24], [21, 23], [21, 22], [22, 21], [22, 20]]) { Q.rect(x, y, 2, 2, y < 22 ? R[3] : R[2]); Q.px(x, y, R[1]); }
    // fötter och kropp med väst
    for (const x of [8, 13]) { klot(Q, x + 1, 27, 2, 1, VIT, { t: 0.4 }); }
    klot(Q, 12, 22, 6, 6, R);
    for (let y = 17; y < 26; y++) { const b = y < 19 ? 5 : 6; for (let x = -b; x <= b; x++) Q.px(12 + x, y, val(GUL, 1 + (x / b) * 1.2 + (y > 23 ? 0.7 : 0))); }
    Q.rect(6, 20, 13, 2, VIT[0]); Q.rect(15, 20, 4, 2, VIT[2]); Q.rect(8, 17, 1, 9, RAMP.orange[2]); Q.rect(16, 17, 1, 9, RAMP.orange[3]); Q.rect(12, 18, 1, 8, GUL[3]); Q.px(12, 18, GUL[4]);
    // armarna
    for (let i = 0; i < 6; i++) { Q.rect(4 - (i > 3 ? 0 : 0), 18 + i, 3, 1, val(R, 1 + i * 0.2)); } Q.rect(4, 24, 3, 2, VIT[1]);
    if (bildnr === 0) { for (let i = 0; i < 6; i++) Q.rect(19 + (i > 3 ? 1 : 0), 19 - i, 3, 1, R[i > 3 ? 1 : 2]); Q.rect(20, 11, 4, 3, VIT[0]); Q.rect(23, 12, 1, 2, VIT[2]); }
    else { for (let i = 0; i < 5; i++) Q.rect(19 + floor(i * 0.7), 20 - i, 3, 1, R[2]); Q.rect(22, 14, 3, 3, VIT[0]); Q.rect(24, 15, 1, 2, VIT[2]); }
    // huvudet
    for (const [x, s] of [[5, 1], [17, -1]]) for (let i = 0; i < 6; i++) { Q.rect(s > 0 ? x - floor(i / 3) : x - i + 2 + floor(i / 3), 3 + i, i + 1, 1, R[s > 0 ? 1 : 2]); if (i > 2) Q.px(s > 0 ? x + 1 : x - 1, 3 + i, ROD[0]); }
    klot(Q, 12, 11, 8, 6, R, { t: -0.2 });
    for (const [x, y] of [[4, 11], [5, 11], [4, 13], [5, 13], [19, 11], [20, 11], [19, 13], [20, 13]]) Q.px(x, y, R[3]);
    klot(Q, 12, 14, 4, 2, VIT, { t: -0.6 });
    for (const x of [8, 15]) { if (glad) { Q.px(x - 1, 11, MORK); Q.px(x, 10, MORK); Q.px(x + 1, 10, MORK); Q.px(x + 2, 11, MORK); } else { Q.rect(x, 10, 2, 3, MORK); Q.px(x, 10, VIT[0]); } }
    Q.rect(12, 12, 2, 1, ROD[2]); Q.px(12, 13, MORK); Q.px(11, 14, MORK); Q.px(13, 14, MORK); Q.px(14, 14, MORK); if (glad) { Q.rect(12, 14, 2, 2, ROD[2]); }
    Q.px(6, 13, ROD[0]); Q.px(7, 13, ROD[0]); Q.px(18, 13, ROD[0]); Q.px(17, 13, ROD[0]);
    // kepsen
    for (let y = 0; y < 5; y++) { const b = 4 + min(2, y); for (let x = -b; x <= b; x++) Q.px(12 + x, 3 + y, val(BLA, 1.4 + (x / b) * 1.2 + y * 0.2)); } Q.rect(5, 8, 15, 1, BLA[4]); Q.rect(6, 7, 13, 1, GUL[2]); Q.rect(11, 4, 3, 2, GUL[1]); Q.px(11, 4, GUL[0]);
  }, 8));
}

// ---------- hela scenen bakom en bana ----------
// L = { x, y, w, h } är parkeringen i bildpunkter, c rutstorleken, r ringvägens bredd, yta = [övre, undre] gräns för det som syns
export function scen(tema, W, H, L, c, r, seed = 1, yta = [0, H]) {
  return minns(`scen${tema}${W}${H}${L.x},${L.y},${L.w},${L.h}${c}${seed}`, () => {
    const { Pix, rng, hash, mix } = A(), P = Pix(W, H), rnd = rng(seed * 77 + 5), grund = tema === 'flyg' || tema === 'berg' ? 'gras' : tema;
    const rx = L.x - r, ry = L.y - r, rw = L.w + 2 * r, rh = L.h + 2 * r, uppe = ry - 3 - yta[0], nere0 = ry + rh + 5, nere = yta[1] - nere0;
    mark(P, 0, 0, W, H, grund, seed);
    if (tema === 'strand' && uppe > 16) vatten(P, 0, 0, W, yta[0] + max(12, floor(uppe * 0.45)), seed, -1);
    if (tema === 'hamn' && nere > 14) { const y = nere0 + 7; P.rect(0, y - 4, W, 4, PLANK[1]); P.rect(0, y - 4, W, 1, PLANK[0]); P.rect(0, y - 1, W, 1, PLANK[4]); vatten(P, 0, y, W, H - y, seed, 1); for (let x = 9; x < W; x += 26) { P.rect(x, y - 5, 4, 9, PLANK[3]); P.rect(x, y - 5, 4, 1, PLANK[0]); P.rect(x, y - 5, 1, 9, PLANK[1]); } }
    if (tema === 'flyg' && nere > 22) { const y0 = nere0 + 5; P.rect(0, y0, W, 16, VAG[2]); for (let x = 0; x < W; x++) for (let y = 0; y < 16; y++) P.px(x, y0 + y, asfalt(VAG, 9)(x, y0 + y)); P.rect(0, y0, W, 1, KANT[1]); P.rect(0, y0 + 15, W, 1, KANT[1]); for (let x = 4; x < W; x += 16) P.rect(x, y0 + 7, 9, 2, VIT[1]); }
    // ringvägen med kantsten, gul mittlinje och vita körpilar (medsols, så som bilarna kör)
    kantsten(P, rx - 3, ry - 3, rw + 6, rh + 6, 7); rrect(P, rx, ry, rw, rh, 5, asfalt(VAG, 31));
    P.rect(rx + 4, ry, rw - 8, 1, VAG[3]); P.rect(rx, ry + 4, 1, rh - 8, VAG[3]);
    const m = r >> 1, gul = (x, y, w, h) => { P.rect(x, y, w, h, GUL[2]); };
    for (let x = rx + 9; x < rx + rw - 10; x += 8) { gul(x, ry + m - 1, 4, 1); gul(x, ry + rh - m, 4, 1); }
    for (let y = ry + 9; y < ry + rh - 10; y += 8) { gul(rx + m - 1, y, 1, 4); gul(rx + rw - m, y, 1, 4); }
    // parkeringen: rutmönster i två närliggande toner, målade hörnkryss, slitna linjer
    const yt = asfalt(ASFALT, 77);
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const v = yt(L.x + x, L.y + y); P.px(L.x + x, L.y + y, (floor(x / c) + floor(y / c)) & 1 ? v : mix(v, 0xb4a698, 0.16)); }
    const nk = L.w / c, nr = L.h / c, linje = (x, y, a) => { if (hash(x, y, 3) > 0.1) P.px(x, y, VIT[2], a); };
    for (let i = 1; i < nk; i++) for (let y = 0; y < L.h; y++) { const q = min(y % c, c - (y % c)); if (q < 4) linje(L.x + i * c, L.y + y, 0.95); }
    for (let j = 1; j < nr; j++) for (let x = 0; x < L.w; x++) { const q = min(x % c, c - (x % c)); if (q < 4) linje(L.x + x, L.y + j * c, 0.95); }
    for (let i = 0; i < 3; i++) {   // oljefläck, spricka, brunnslock
      const x = L.x + floor((floor(rnd() * nk) + 0.5) * c), y = L.y + floor((floor(rnd() * nr) + 0.5) * c);
      if (i === 0) { P.ellips(x, y, 5, 3, ASFALT[3], 0.6); P.ellips(x + 4, y + 3, 2, 1, ASFALT[3], 0.6); }
      else if (i === 1) { let a = x - 6, b = y - 4; for (let k = 0; k < 13; k++) { P.px(a, b, ASFALT[3]); a++; b += floor(rnd() * 3) - 1 + (k & 1); } }
      else { P.ellips(x, y, 5, 5, STEN[3]); P.ellips(x, y, 4, 4, STEN[2]); for (let k = -3; k <= 3; k += 2) for (let q = -3; q <= 3; q += 2) if (k * k + q * q < 14) P.px(x + k, y + q, STEN[3]); }
    }
    P.rect(L.x - 1, L.y - 1, L.w + 2, 1, VIT[0]); P.rect(L.x - 1, L.y - 1, 1, L.h + 2, VIT[0]); P.rect(L.x - 1, L.y + L.h, L.w + 2, 1, VIT[2]); P.rect(L.x + L.w, L.y - 1, 1, L.h + 2, VIT[2]);
    // föremålen: bara de som får plats mellan panelerna och vägen
    const ovan = { strand: ['badtorn', 'palm', 'parasoll', 'kiosk', 'palm', 'parasoll'], hamn: ['fyr', 'lador', 'kran', 'pollare', 'lador', 'kiosk'], gamla: ['hus0', 'kyrka', 'fontan', 'hus1', 'gatulykta', 'cafe', 'hus2', 'bank'], flyg: ['hangar', 'torn', 'vimpel', 'tunnor', 'buske', 'plan'], berg: ['tall', 'stuga', 'tall1', 'sten', 'bjork', 'tall', 'buske'] }[tema] || ['palm'];
    const under = { strand: ['parasoll', 'palm', 'buske', 'parasoll1', 'kiosk'], hamn: ['bat', 'segel'], gamla: ['cafe', 'fontan', 'hus1', 'gatulykta', 'bank', 'buske', 'hus2'], flyg: ['plan', 'buske', 'plan'], berg: ['sten', 'tall1', 'buske', 'bjork', 'tall', 'buske1'] }[tema] || ['palm'];
    const hamta = (n) => { const m2 = /^([a-z]+)(\d?)$/.exec(n); return PROP[m2[1]](m2[2] ? +m2[2] : 0); }, pa = [];
    const satt = (lista, y0, hojd, slutX, bas) => {
      const passar = lista.map(hamta).filter((Q) => Q.h <= hojd + 1); if (!passar.length) return;
      let x = 1 + floor(rnd() * 6), i = floor(rnd() * passar.length);
      while (x < slutX - 12) { let Q = passar[i % passar.length]; if (x + Q.w > slutX) Q = passar.find((q) => x + q.w <= slutX); if (!Q) break; const luft = max(0, hojd - Q.h); pa.push([Q, x, y0 + (bas ? luft - floor(rnd() * min(5, luft + 1)) : floor(rnd() * min(7, luft + 1)))]); x += Q.w + 2 + floor(rnd() * 9); i++; }
    };
    // ont om plats: de höga husen står bakom panelens kant, så att man ser gatans fasader och dörrar
    const bakom = { strand: ['kiosk', 'badtorn'], hamn: ['lador', 'kiosk', 'pollare'], gamla: ['hus0', 'hus1', 'hus2'], flyg: ['hangar', 'tunnor', 'torn'], berg: ['stuga', 'tall', 'sten'] }[tema];
    if (uppe < 30 && uppe >= 13) { let x = 3 + floor(rnd() * 8), i = floor(rnd() * 3); for (;;) { const Q = hamta(bakom[i++ % bakom.length]); if (x + Q.w > W) break; pa.push([Q, x, ry - 3 - Q.h]); x += Q.w + 4 + floor(rnd() * 12); } }
    else satt(ovan, yta[0] + 1, uppe - 1, W - 62, true);
    if (nere > 12) satt(under, nere0 + (tema === 'hamn' ? 9 : 0), nere - (tema === 'hamn' ? 9 : 0), W, false);
    const s = PROP.skylt(); if (uppe >= s.h - 2) pa.push([s, W - s.w - 1, ry - s.h - 2]);
    const ut = P.canvas(), ug = ut.getContext('2d');
    for (const [Q, x, y] of pa.sort((a, b) => a[2] + a[0].h - b[2] - b[0].h)) ug.drawImage(Q, x, y);
    return ut;
  });
}

// ---------- stadskartan på startskärmen: fem stadsdelar nerifrån och upp, en väg som slingrar mellan dem ----------
export function kartNoder(W, H) {
  const xs = [0.3, 0.7, 0.32, 0.68, 0.5];
  return xs.map((x, i) => [round(x * W), round(H - (i + 0.5) * (H / 5))]);
}
export function kartaBild(W, H) {
  return minns(`karta${W}x${H}`, () => {
    const { Pix } = A(), P = Pix(W, H), HN = H - 14, band = HN / 5, pa = [], teman = ['strand', 'hamn', 'gamla', 'flyg', 'berg'];
    for (let i = 4; i >= 0; i--) {
      const t = teman[i], y0 = i === 4 ? 0 : round(HN - (i + 1) * band), grans = (x) => (i === 4 ? -9 : y0 + round(sin(x / 13 + i * 2) * 2 + sin(x / 5 + i) * 1));
      mark(P, 0, max(0, y0 - 4), W, H, t === 'flyg' || t === 'berg' ? 'gras' : t, 11 + i, (x, y) => y >= grans(x));
      if (i < 4) for (let x = 0; x < W; x++) { const y = grans(x), k = [SAND[0], PLANK[0], KANT[0], GRAS[0]][i], d = [SAND[3], PLANK[4], KANT[3], GRAS[4]][i]; P.px(x, y, k); P.px(x, y + 1, i === 1 || i === 2 ? KANT[2] : k); P.px(x, y - 1, d); }
      const y1 = i === 0 ? H : round(HN - i * band);
      if (t === 'strand') for (let y = y0 + 6; y < H; y++) { const b = round(W * 0.13 + (y - y0) * 0.35 + sin(y / 4) * 2); for (let x = 0; x < b; x++) P.px(x, y, x > b - 3 ? 0xfffcf2 : x > b - 7 ? VATTEN[1] : A().hash(x >> 2, y, 4) < 0.08 ? VATTEN[1] : VATTEN[3]); }
      if (t === 'hamn') { const b = round(W * 0.8); for (let y = y0 + 3; y < y1 + 3; y++) for (let x = b; x < W; x++) P.px(x, y, x < b + 2 ? PLANK[4] : A().hash(x >> 2, y, 5) < 0.09 ? VATTEN[1] : VATTEN[3]); for (let y = y0 + 6; y < y1; y += 11) { P.rect(b - 2, y, 4, 4, PLANK[3]); P.rect(b - 2, y, 4, 1, PLANK[0]); } }
      if (t === 'flyg') { const y = y0 + 6; for (let b = 0; b < 11; b++) for (let x = 0; x < W; x++) P.px(x, y + b, b === 0 || b === 10 ? KANT[1] : asfalt(VAG, 4)(x, y + b)); for (let x = 5; x < W; x += 13) P.rect(x, y + 5, 7, 1, VIT[1]); }
      if (t === 'berg') for (const [cx, hj, bb] of [[W * 0.86, 25, 1.25], [W * 0.62, 19, 1.3], [W * 0.13, 27, 1.2], [W * 0.36, 22, 1.25]]) {
        for (let y = 0; y < hj; y++) { const b = floor(y * bb); for (let x = -b; x <= b; x++) { const rygg = x < sin(y / 2.5) * 2 - 1, sno = y < hj * 0.36 + (abs(x + y) % 5) * 0.6; P.px(round(cx) + x, 1 + y, sno ? (rygg ? VIT[0] : PLAT[0]) : val([0xc4b8b0, 0xa0948e, 0x807670, 0x625a5a], (rygg ? 0.7 : 2) + ((x * 2 + y * 3) % 7 === 0 ? 0.8 : 0))); } }
        for (let x = -floor(hj * bb); x <= hj * bb; x++) if (abs(x) % 3) P.px(round(cx) + x, 1 + hj, GRAS[4]);
      }
    }
    // vägen mellan noderna: kantsten, asfalt och streckad mittlinje
    const N = kartNoder(W, HN), punkter = [];
    for (let i = 0; i < N.length - 1; i++) { const [x0, y0] = N[i], [x1, y1] = N[i + 1], n = 90; for (let k = 0; k <= n; k++) { const t = k / n, e = t * t * (3 - 2 * t); punkter.push([x0 + (x1 - x0) * e, y0 + (y1 - y0) * t]); } }
    for (const [x, y] of punkter) P.ellips(round(x) + 1, round(y) + 2, 6, 6, KANT[3]); for (const [x, y] of punkter) P.ellips(round(x), round(y), 6, 6, KANT[0]); for (const [x, y] of punkter) P.ellips(round(x), round(y), 5, 5, VAG[2]);
    let lang = 0; for (let i = 1; i < punkter.length; i++) { lang += Math.hypot(punkter[i][0] - punkter[i - 1][0], punkter[i][1] - punkter[i - 1][1]); if (lang % 8 < 4) P.px(round(punkter[i][0]), round(punkter[i][1]), GUL[1]); }
    // föremålen per stadsdel, bredvid skyltarna
    const F = [[PROP.palm(), 0.86, 0], [PROP.parasoll(), 0.7, 3], [PROP.badtorn(), 0.55, -6], [PROP.fyr(), 0.08, -2], [PROP.lador(), 0.24, 4], [PROP.segel(), 0.94, 6], [PROP.hus(0), 0.7, 0], [PROP.hus(2), 0.91, 2], [PROP.fontan(), 0.53, 1], [PROP.hangar(), 0.15, 2], [PROP.torn(), 0.38, 0], [PROP.tall(), 0.06, 4], [PROP.stuga(), 0.2, 6], [PROP.tall(1), 0.8, 2], [PROP.bjork(), 0.92, 5]], ag = [0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4, 4];
    F.forEach(([Q, fx, dy], i) => { const bas = round(HN - ag[i] * band - 3 + dy); pa.push([Q, round(fx * W - Q.w / 2), max(1, bas - Q.h)]); });
    const ut = P.canvas(), ug = ut.getContext('2d');
    for (const [Q, x, y] of pa.sort((a, b) => a[2] + a[0].h - b[2] - b[0].h)) ug.drawImage(Q, max(0, min(W - Q.w, x)), y);
    return ut;
  });
}

// ---------- garaget: spelarens egen parkering, som växer med uppgraderingarna ----------
// ut.bilar = de parkerade bilarna, ut.over = det som ska ligga ovanpå bilarna (solcellstaket, lyktorna)
export function garageBild(W, H, upp, gata) {
  return minns(`gar${W}x${H}${Object.entries(upp).map(([k, v]) => k + min(6, v)).join()}${gata}`, () => {
    const { Pix, rng } = A(), P = Pix(W, H), rnd = rng(5), pa = [], over = [], NY = ['vimplar', 'palmer', 'fontan', 'bankar', 'cafe', 'stuga'], MAX = { linjer: 3, blommor: 3, lyktor: 3, automat: 2, kiosk: 2, laddare: 2, tak: 2 };
    // varje sak har bilder för 1–3 nivåer, resten av nivåerna syns på avgifterna
    const n = (k) => min(MAX[k] || 1, upp[k] || 0);
    const dy = H - 128, park = NY.some((k) => upp[k]);
    mark(P, 0, 0, W, H, 'gras', 21);
    // gatan längst ner
    const gy = H - 21; P.rect(0, gy - 3, W, 3, KANT[1]); P.rect(0, gy - 3, W, 1, KANT[0]); P.rect(0, gy - 1, W, 1, KANT[3]); for (let x = 7; x < W; x += 9) P.rect(x, gy - 3, 1, 2, KANT[2]);
    for (let y = gy; y < H; y++) for (let x = 0; x < W; x++) P.px(x, y, asfalt(VAG, 6)(x, y)); for (let x = 3; x < W; x += 13) P.rect(x, gy + 10, 7, 1, GUL[2]);
    // parkeringen
    const platser = 6 + gata * 2, kol = 8, bw = min(20, floor((W - 26) / kol)), lx = round((W - kol * bw) / 2), ly = 29 + dy, lh = gy - ly - 7, l2 = ly + lh - 31;
    kantsten(P, lx - 7, ly - 4, kol * bw + 14, lh + 8, 5); rrect(P, lx - 4, ly - 1, kol * bw + 8, lh + 2, 3, asfalt(ASFALT, 8));
    const ux = lx + kol * bw - 22; for (let y = ly + lh; y < gy; y++) P.rect(ux, y, 20, 1, ASFALT[2]); P.rect(ux - 1, ly + lh + 1, 1, gy - ly - lh - 1, KANT[0]); P.rect(ux + 20, ly + lh + 1, 1, gy - ly - lh - 1, KANT[0]);
    const nl = n('linjer'), farg = nl >= 3 ? 0xfffcf2 : nl === 2 ? GUL[1] : nl === 1 ? VIT[1] : ASFALT[0];
    const rader = platser > 8 ? 2 : 1, plats = [];
    for (let i = 0; i < platser; i++) { const r = i < 8 ? 0 : 1, k = r ? i - 8 : i; if (r && k >= kol - 1) break; plats.push([lx + k * bw, r ? l2 : ly, r]); }
    for (const [x, y, r] of plats) { for (const xx of [x, x + bw]) { for (let j = 0; j < 27; j++) if (nl || A().hash(xx, j, 2) < 0.6) P.px(xx, y + j + (r ? 3 : 0), farg); } if (nl >= 2) { const yy = r ? y - 5 : y + 30; for (let k = 0; k < 3; k++) P.rect(x + (bw >> 1) - k, yy + (r ? k : 2 - k), 1 + 2 * k, 1, farg); } }
    for (let x = lx + 6; x < lx + kol * bw - 12; x += 34) { const y = ly + floor(lh / 2) - 1; P.rect(x, y, 8, 1, VIT[1]); for (let k = 0; k < 3; k++) P.rect(x + 8 + k, y - 2 + k, 1, 5 - 2 * k, VIT[1]); }
    // bilarna: fler ju högre avgifterna
    let kvar = min(platser, 2 + Object.values(upp).reduce((s, v) => s + v, 0)); const farger = ['rod', 'bla', 'gul', 'gron', 'lila', 'orange', 'rosa', 'vit'], bilar = [];
    plats.forEach(([x, y, r], i) => { if (kvar <= 0 || rnd() < 0.18) return; kvar--; bilar.push({ f: { typ: i % 5 === 3 ? 'taxi' : 'bil', farg: farger[floor(rnd() * 8)], len: 2, dir: r ? 0 : 2, id: i }, x: x + ((bw - 14) >> 1), y: y - 1 }); });
    // häck och träd längst upp
    for (let x = 0; x < W - 12; x += 15) if (x < 34 || x > W - 40) pa.push([PROP.buske(x % 3), x - 2, 7 + dy]);
    if (n('kiosk')) pa.push([PROP.kiosk(), 1, -3 + dy]); else pa.push([PROP.tall(1), 2, -2 + dy]);
    pa.push([PROP.bjork(), W - 29, -9 + dy]);
    // parkremsan ovanför infarten: det som kommer efter Gamla stan
    const fot = ly - 5, stall = (Q, x) => pa.push([Q, x, fot - Q.h + 2]);
    if (n('palmer')) { stall(PROP.palm(0), W - 52); if (upp.palmer > 5) stall(PROP.palm(1), 28); }
    if (n('stuga')) stall(PROP.stuga(), 38);
    if (n('cafe')) stall(PROP.cafe(), 106);
    if (n('fontan')) stall(PROP.fontan(), 78);
    if (n('bankar')) { stall(PROP.bank(), 62); if (upp.bankar > 5) stall(PROP.bank(), 130); }
    if (n('vimplar')) { stall(PROP.vimpel(), 0); if (upp.vimplar > 5) stall(PROP.vimpel(), W - 22); }
    if (n('automat')) { pa.push([automat(), lx + kol * bw - 14, l2 + 5]); if (n('automat') > 1) pa.push([automat(), lx + kol * bw - 27 + (rader > 1 ? 13 : 0), rader > 1 ? ly + 32 : l2 + 5]); }
    for (let i = 0; i < n('blommor') * 3; i++) { const x = lx + 26 + i * 15; if (x < ux - 14) over.push([hinderBild('blomlada', 16), x, ly + lh - 9]); }
    for (let i = 0; i < n('lyktor') * 2; i++) { const m = max(1, n('lyktor') * 2 - 1); over.push([lykta(), round(lx - 7 + (i * (kol * bw + 3)) / m), ly + lh - 23]); }
    for (let i = 0; i < n('laddare') * 3; i++) pa.push([laddare(), lx + 3 + i * bw + 3, ly - 6]);
    const ut = P.canvas(), ug = ut.getContext('2d'); for (const [Q, x, y] of pa) ug.drawImage(Q, x, y);
    const O = Pix(W, H);
    if (n('tak')) { const kx = n('tak') > 1 ? kol : 4, tw = kx * bw; O.rect(lx + 3, ly + 17, tw - 2, 3, 0x1e1a14, 0.3); for (let k = 0; k < kx; k++) { const x = lx + k * bw + 1; O.rect(x, ly - 3, bw, 19, STEN[0]); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const pw = (bw - 4) >> 1; for (let b = 0; b < 7; b++) for (let a = 0; a < pw; a++) O.px(x + 1 + i * (pw + 1) + a, ly - 2 + j * 8 + b, a + b === 5 || a + b === 6 ? 0x8cc4f0 : b === 3 ? BLA[4] : BLA[3]); } O.rect(x, ly + 15, bw, 1, STEN[3]); } }
    const oc = O.canvas(), og = oc.getContext('2d'); for (const [Q, x, y] of over.sort((a, b) => a[2] + a[0].h - b[2] - b[0].h)) og.drawImage(Q, x, y);
    ut.park = park; ut.over = oc; ut.gusX = lx + 6 * bw - 2; ut.bilar = bilar; return ut;
  });
}
// ---------- hamnparkeringen: den andra tomten, vid vattnet ----------
// samma mått på gatan och parkeringen som garaget, men med kaj, båtar och bilfärja ovanför
export function hamnBild(W, H, upp) {
  return minns(`hamn${W}x${H}${Object.entries(upp).filter(([k]) => HAMNSAK.includes(k)).map(([k, v]) => k + v).join()}`, () => {
    const { Pix, rng, hash } = A(), P = Pix(W, H), rnd = rng(9), pa = [], over = [], n = (k) => upp[k] || 0, steg = (k) => (n(k) >= 8 ? 3 : n(k) >= 4 ? 2 : n(k) ? 1 : 0);
    const dy = H - 128, gy = H - 21, kol = 8, bw = min(20, floor((W - 26) / kol)), lx = round((W - kol * bw) / 2), ly = 37 + dy, lh = gy - ly - 7, l2 = ly + lh - 31, kaj = ly - 17;
    // marken: sand tills kajen är byggd, sedan plank vid vattnet och till sist över hela tomten
    mark(P, 0, kaj, W, H - kaj, steg('kaj') === 3 ? 'hamn' : 'strand', 31); if (steg('kaj') && steg('kaj') < 3) mark(P, 0, kaj, W, steg('kaj') === 2 ? 22 : 14, 'hamn', 31);
    vatten(P, 0, 0, W, kaj, 12);
    if (steg('kaj')) { P.rect(0, kaj, W, 1, PLANK[0]); P.rect(0, kaj + 1, W, 1, PLANK[1]); P.rect(0, kaj - 3, W, 3, PLANK[4]); for (let x = 5; x < W; x += 17) { P.rect(x, kaj - 5, 4, 7, PLANK[3]); P.rect(x, kaj - 5, 4, 1, PLANK[0]); P.rect(x, kaj - 4, 1, 6, PLANK[1]); } }
    else for (let x = 0; x < W; x++) { const y = kaj - 1 + round(sin(x / 9) * 1.4 + sin(x / 4) * 0.6); for (let j = y - 3; j < kaj + 3; j++) P.px(x, j, j < y - 1 ? VATTEN[1] : j < y + 1 ? 0xfffcf2 : SAND[1]); }
    // gatan
    P.rect(0, gy - 3, W, 3, KANT[1]); P.rect(0, gy - 3, W, 1, KANT[0]); P.rect(0, gy - 1, W, 1, KANT[3]); for (let x = 7; x < W; x += 9) P.rect(x, gy - 3, 1, 2, KANT[2]);
    for (let y = gy; y < H; y++) for (let x = 0; x < W; x++) P.px(x, y, asfalt(VAG, 6)(x, y)); for (let x = 3; x < W; x += 13) P.rect(x, gy + 10, 7, 1, GUL[2]);
    // parkeringen, med blå rutor
    kantsten(P, lx - 7, ly - 4, kol * bw + 14, lh + 8, 5); rrect(P, lx - 4, ly - 1, kol * bw + 8, lh + 2, 3, asfalt(ASFALT, 14));
    const ux = lx + kol * bw - 22; for (let y = ly + lh; y < gy; y++) P.rect(ux, y, 20, 1, ASFALT[2]); P.rect(ux - 1, ly + lh + 1, 1, gy - ly - lh - 1, KANT[0]); P.rect(ux + 20, ly + lh + 1, 1, gy - ly - lh - 1, KANT[0]);
    const tot = HAMNSAK.reduce((a, k) => a + n(k), 0), platser = min(15, 5 + floor(tot / 8)), plats = [];
    for (let i = 0; i < 15; i++) plats.push([lx + (i < 8 ? i : i - 8) * bw, i < 8 ? ly : l2, i < 8 ? 0 : 1]);
    for (const [x, y, r] of plats) for (const xx of [x, x + bw]) for (let j = 0; j < 27; j++) P.px(xx, y + j + (r ? 3 : 0), BLA[1]);
    const farger = ['bla', 'vit', 'rod', 'gul', 'orange', 'gron', 'lila', 'rosa'], bilar = [];
    let kvar = platser; plats.forEach(([x, y, r], i) => { if (kvar <= 0 || rnd() < 0.2) return; kvar--; bilar.push({ f: { typ: i % 6 === 4 ? 'taxi' : 'bil', farg: farger[floor(rnd() * 8)], len: 2, dir: r ? 0 : 2, id: i }, x: x + ((bw - 14) >> 1), y: y - 1 }); });
    // på vattnet
    if (n('farja')) pa.push([farja(steg('farja')), -4, kaj - 31]);
    for (let i = 0; i < steg('segel'); i++) pa.push([segelbat(i), [66, 88, 47 + 62][i] + (W > 200 ? 8 : 0), kaj - 25 - [0, 5, 2][i]]);
    // på kajen
    if (n('fyr')) pa.push([litenFyr(steg('fyr')), W - 21, ly - 37]);
    if (n('kran')) pa.push([hamnkran(steg('kran')), W - 56, ly - 36]);
    if (n('fisk')) pa.push([fiskbod(steg('fisk')), round(W / 2) - 34, ly - 27]);
    if (n('pollare')) { const m = 2 + steg('pollare') * 2, avst = (W - 26) / m; for (let i = 0; i <= m; i++) { const x = round(6 + i * avst); pa.push([liten(), x, kaj - 5]); if (i < m && steg('pollare') > 1) over.push([rep(round(avst) - 6), x + 7, kaj]); } }
    const ut = P.canvas(), ug = ut.getContext('2d'); for (const [Q, x, y] of pa.sort((a, b) => a[2] + a[0].h - b[2] - b[0].h)) ug.drawImage(Q, x, y);
    const O = Pix(W, H);
    // ljusslingorna hänger över bilarna, mellan stolpar vid kanten
    for (let r = 0; r < steg('slinga'); r++) {
      const y0 = [ly + 24, ly + lh - 14, ly - 6][r], delar = 4, L = (kol * bw + 8) / delar;
      for (let d = 0; d < delar; d++) for (let i = 0; i <= L; i++) { const t = i / L, x = round(lx - 4 + d * L + i), y = y0 + round(sin(t * PI) * 6); O.px(x, y, TRA[4]); if (i % 7 === 3) { const R = [ROD, GUL, RAMP.gron, BLA][(floor(i / 7) + d) % 4]; O.rect(x - 1, y + 1, 3, 3, R[1]); O.px(x - 1, y + 1, R[0]); O.px(x + 1, y + 3, R[3]); O.px(x, y + 4, R[2]); } }
      for (let d = 0; d <= delar; d++) { const x = round(lx - 4 + d * L); O.rect(x - 1, y0 - 3, 3, 14, TRA[2]); O.rect(x - 1, y0 - 3, 1, 14, TRA[0]); O.rect(x + 1, y0 - 2, 1, 13, TRA[4]); O.px(x, y0 - 4, GUL[1]); }
    }
    const oc = O.canvas(), og = oc.getContext('2d'); for (const [Q, x, y] of over) og.drawImage(Q, x, y);
    void hash; ut.park = true; ut.over = oc; ut.gusX = lx + 6 * bw - 2; ut.bilar = bilar; return ut;
  });
}
const HAMNSAK = ['kaj', 'pollare', 'segel', 'fisk', 'kran', 'fyr', 'slinga', 'farja'];
// bilfärjan från sidan: skrov, bildäck och hytter. Fler våningar och bilar på däck med nivåerna
const farja = (s) => minns('farja' + s, () => med(68, 34, (Q) => {
  for (let y = 0; y < 9; y++) for (let x = 2 + (y > 5 ? y - 5 : 0); x < 64 - floor(y * 0.8); x++) Q.px(x, 21 + y, y === 0 ? VIT[0] : y < 4 ? val(ROD, 1 + y * 0.5) : y === 4 ? VIT[1] : val(BLA, 1.2 + y * 0.28));
  for (let x = 8; x < 56; x += 7) { Q.rect(x, 23, 2, 2, PLAT[0]); Q.px(x + 1, 24, PLAT[2]); }
  // bildäcket
  Q.rect(3, 20, 60, 1, STEN[2]); for (let x = 4; x < 62; x += 4) Q.rect(x, 18, 1, 2, VIT[1]); Q.rect(3, 17, 60, 1, VIT[0]);
  lada(Q, 24, 9, 32, 9, VIT); for (let x = 27; x < 54; x += 5) fonster(Q, x, 12, 3, 3, true);
  if (s > 1) { lada(Q, 30, 3, 20, 7, VIT); for (let x = 33; x < 48; x += 5) fonster(Q, x, 5, 3, 2, false); }
  const sy = s > 1 ? 0 : 3; ror(Q, 43, sy, 5, s > 1 ? 4 : 7, ROD); Q.rect(43, sy, 5, 1, MORK);
  if (s > 2) for (const [x, R] of [[5, ROD], [14, GUL]]) { Q.rect(x, 16, 8, 3, R[2]); Q.rect(x + 1, 14, 5, 2, R[1]); Q.rect(x + 2, 14, 2, 2, PLAT[0]); Q.rect(x, 16, 8, 1, R[0]); Q.px(x + 1, 19, MORK); Q.px(x + 6, 19, MORK); }
  Q.rect(58, 13, 1, 5, STEN[2]); Q.rect(59, 13, 4, 2, GUL[1]); Q.rect(59, 15, 4, 1, BLA[2]);
}, false));
const segelbat = (i) => minns('segelbat' + i, () => med(22, 26, (Q) => {
  const R = [ROD, RAMP.gron, LILA][i];
  Q.rect(10, 1, 1, 19, TRA[2]); for (let y = 2; y < 18; y++) { const b = floor((y - 1) * 0.5); for (let x = 0; x < b; x++) Q.px(11 + x, y, floor(y / 4) & 1 ? val(R, 1 + x / 5) : val(VIT, x / 4)); if (y > 5) for (let x = 0; x < (y - 5) * 0.45; x++) Q.px(9 - x, y, val(VIT, 1.4)); }
  for (let y = 0; y < 4; y++) Q.rect(2 + y, 19 + y, 18 - 2 * y, 1, val(i ? TRA : BLA, y + 0.4)); Q.rect(2, 19, 18, 1, VIT[0]);
}, false));
const litenFyr = (s) => minns('litenfyr' + s, () => med(20, 36, (Q) => {
  for (let y = 10; y < 31; y++) { const t = (y - 10) / 21, b = round(4 + t * 2.4), rod = floor((y - 10) / 5) % 2 === 0; for (let x = -b; x < b; x++) Q.px(10 + x, y, val(rod ? ROD : VIT, 1 + (x / b) * 1.6 + ((y % 5) === 4 ? 0.4 : 0))); }
  Q.rect(8, 25, 4, 6, TRA[3]); Q.rect(9, 25, 3, 6, TRA[2]); if (s > 1) { Q.rect(9, 17, 2, 3, MORK); Q.px(9, 17, LJUS[1]); }
  for (let i = 0; i < 3; i++) Q.rect(2 + (i ? 0 : 1), 31 + i, 16 - (i ? 0 : 2), 1, val(STEN, i + 0.4));
  lada(Q, 4, 9, 12, 2, STEN); Q.rect(7, 4, 6, 5, LJUS[1]); Q.rect(7, 4, 2, 5, LJUS[0]); Q.rect(11, 4, 2, 5, LJUS[2]); Q.rect(9, 4, 1, 5, TRA[3]);
  for (let j = 0; j < 3; j++) Q.rect(8 - j, 1 + j, 4 + j * 2, 1, val(TEGEL, 0.5 + j * 0.8)); if (s > 2) { Q.rect(0, 5, 5, 2, LJUS[0]); Q.rect(15, 5, 5, 2, LJUS[0]); Q.px(0, 4, LJUS[1]); Q.px(19, 7, LJUS[1]); }
}, 8));
const hamnkran = (s) => minns('hamnkran' + s, () => med(38, 34, (Q) => {
  for (const x of [17, 27]) ror(Q, x, 18, 3, 13, GUL, 0.4); Q.rect(17, 23, 13, 2, GUL[3]); Q.linje(19, 30, 28, 24, GUL[3]);
  lada(Q, 16, 10, 15, 9, GUL); fonster(Q, 18, 12, 4, 3, false); Q.rect(25, 13, 4, 3, MORK); Q.rect(16, 17, 15, 1, GUL[3]);
  for (let i = 0; i < 24; i++) { const y = 10 - round(i * 0.34); Q.px(27 - i, y, GUL[1]); Q.px(27 - i, y + 3, GUL[3]); if (i % 3 === 0) { Q.px(27 - i, y + 1, GUL[2]); Q.px(27 - i, y + 2, GUL[2]); } }
  Q.rect(5, 5, 1, 13, STEN[3]); Q.linje(3, 20, 5, 17, STEN[3]); Q.linje(8, 20, 5, 17, STEN[3]); const R = [RAMP.gron, ROD, BLA][s - 1]; lada(Q, 1, 20, 10, 6, R); for (let x = 3; x < 10; x += 2) Q.rect(x, 21, 1, 4, R[2]);
  if (s > 1) { lada(Q, 2, 27, 11, 5, BLA); for (let x = 4; x < 12; x += 2) Q.rect(x, 28, 1, 3, BLA[3]); }
}, 12));
const fiskbod = (s) => minns('fiskbod' + s, () => med(38, 30, (Q) => {
  for (const x of [4, 32]) ror(Q, x, 9, 2, 18, TRA); Q.rect(6, 10, 26, 9, 0x6a4030); if (s > 1) for (let i = 0; i < 3; i++) { const x = 10 + i * 8; Q.rect(x, 11, 1, 2, STEN[1]); klot(Q, x, 15, 1, 2, [BLA, RAMP.orange, PLAT][i]); Q.px(x, 18, [BLA, RAMP.orange, PLAT][i][3]); }
  lada(Q, 3, 19, 32, 8, TRA); for (let x = 7; x < 34; x += 5) Q.rect(x, 21, 1, 5, TRA[2]); Q.rect(3, 18, 32, 2, VIT[0]); for (let i = 0; i < 6; i++) { const R = [PLAT, RAMP.orange, BLA][i % 3]; Q.rect(5 + i * 5, 17, 3, 1, R[1]); Q.px(8 + i * 5, 17, R[2]); Q.px(5 + i * 5, 17, MORK); }
  markis(Q, 1, 3, 36, 8, BLA); Q.rect(3, 2, 32, 1, TRA[0]); if (s > 2) { lada(Q, 13, 0, 12, 4, VIT); Q.rect(16, 1, 5, 2, RAMP.orange[2]); Q.px(21, 1, RAMP.orange[2]); Q.px(22, 2, RAMP.orange[3]); }
}));
const liten = () => minns('litenpollare', () => med(9, 11, (Q) => { ror(Q, 3, 3, 3, 6, STEN, 1); Q.rect(2, 2, 5, 2, STEN[1]); Q.rect(2, 2, 5, 1, STEN[0]); Q.rect(2, 9, 5, 1, STEN[3]); Q.rect(3, 6, 3, 1, TRA[0]); }, false));
const rep = (w) => minns('rep' + w, () => { const Q = A().Pix(max(4, w), 7); for (let i = 0; i < w; i++) { const y = round(sin((i / w) * PI) * 4); Q.px(i, y, i % 3 ? TRA[1] : TRA[3]); Q.px(i, y + 1, TRA[3]); } const c = Q.canvas(); c.w = w; c.h = 7; return c; });
// loket till bilalbumet
export const lokBild = () => minns('lok', () => { const T = tagBild(60, 20), w = 40, c = document.createElement('canvas'); c.width = w; c.height = T.height; c.getContext('2d').drawImage(T, 0, 0, w, T.height, 0, 0, w, T.height); return c; });
const lykta = () => PROP.gatulykta();
const automat = () => minns('automat', () => med(16, 26, (Q) => { lada(Q, 3, 6, 10, 17, BLA); Q.rect(4, 9, 8, 5, MORK); Q.rect(5, 10, 6, 3, 0x9cf0a0); Q.rect(5, 16, 3, 3, GUL[1]); Q.rect(9, 16, 2, 1, ROD[1]); Q.rect(9, 18, 2, 1, RAMP.gron[1]); Q.rect(5, 20, 6, 1, VIT[0]); klot(Q, 8, 4, 4, 3, BLA); Q.rect(7, 2, 1, 5, VIT[0]); Q.rect(8, 2, 2, 1, VIT[0]); Q.rect(8, 4, 2, 1, VIT[0]); Q.px(9, 3, VIT[0]); }));
const laddare = () => minns('laddare', () => med(12, 16, (Q) => { lada(Q, 2, 2, 7, 11, VIT); Q.rect(3, 3, 5, 4, RAMP.gron[2]); Q.px(6, 3, GUL[0]); Q.px(5, 4, GUL[0]); Q.px(4, 5, GUL[0]); Q.px(6, 5, GUL[0]); Q.px(5, 6, GUL[0]); Q.rect(9, 5, 1, 6, MORK); Q.px(8, 11, MORK); }));
