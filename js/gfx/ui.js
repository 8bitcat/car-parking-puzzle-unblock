// Menyernas grafik i Pixelports formspråk, omritad 2026-12-22 (Opus 5.6): rubriker är vägskyltar med skruvar, rutor är
// parkeringsbiljetter, knappar är välvda skyltplattor med en läpp som försvinner när man trycker, panelerna är
// brädor av mörkt trä, och ikonerna är 12×12 bildpunkter ritade punkt för punkt med sel-out.
const A = () => window.ARK;
const CACHE = new Map();
const minns = (k, f) => { if (!CACHE.has(k)) CACHE.set(k, f()); return CACHE.get(k); };
// [glans, ljus, bas, skugga, läpp]
const RAMP = {
  bla: [0xc4e0ff, 0x74aeec, 0x4a84cc, 0x3868ac, 0x26467c],
  gron: [0xdcf49a, 0x92cc50, 0x62a63c, 0x488434, 0x2e5e2a],
  rod: [0xffc4ac, 0xf88468, 0xe05448, 0xb83a3e, 0x7c2432],
  gul: [0xfffcd0, 0xfde888, 0xf6cc4c, 0xdca034, 0xa06a22],
  orange: [0xffdcac, 0xfcae62, 0xee8436, 0xc4622a, 0x883e22],
  gra: [0xeee6d8, 0xd0c6b6, 0xb0a696, 0x8e8478, 0x5e5650],
  papper: [0xfffcf0, 0xfff4dc, 0xf6e6c4, 0xe0c898, 0xb48e5c],
  lila: [0xf0d4fc, 0xc496e4, 0x9c66c8, 0x764aa4, 0x4c2e74],
};
export const TEXTFARG = { bla: '#fff8ec', gron: '#fff8ec', rod: '#fff8ec', gul: '#5a3a1c', orange: '#fff8ec', gra: '#3a2e2a', papper: '#5a3a1c', lila: '#fff8ec' };

// platta med rundade hörn
const HORN = { 1: [1], 2: [2, 1], 3: [3, 1, 1], 4: [4, 2, 1, 1] };
function platta(P, x, y, w, h, c, r = 2) {
  for (let j = 0; j < h; j++) { const k = Math.min(j, h - 1 - j), inn = (HORN[r] || [])[k] || 0; for (let i = inn; i < w - inn; i++) P.px(x + i, y + j, typeof c === 'function' ? c(i, j) : c); }
}
// knapp: välvd platta med glans och läpp (3 rader) som försvinner när den trycks ner
export function knapp(w, h, farg = 'gron', nere = false) {
  return minns(`k${w}x${h}${farg}${nere}`, () => {
    const R = RAMP[farg] || RAMP.gron, P = A().Pix(w + 2, h + 2), d = nere ? 2 : 0, lapp = nere ? 1 : 3, hh = h - d, r = h < 16 ? 2 : 3, yh = hh - lapp;
    platta(P, 1, 1 + d, w, hh, R[4], r);
    platta(P, 1, 1 + d, w, yh, (i, j) => (j === 0 || (i === 0 && j < yh - 2) ? R[1] : j === yh - 1 ? R[3] : i === w - 1 ? R[3] : j < 3 ? R[1] : j < Math.round(yh * 0.5) ? A().mix(R[1], R[2], 0.55) : R[2]), r);
    for (let i = 5; i < w - 5; i++) P.px(1 + i, 2 + d, i < w * 0.62 ? R[0] : R[1]);                         // glansen
    P.px(4, 3 + d, R[0]); P.px(3, 4 + d, R[0]); P.px(3, 5 + d, R[0]);
    P.kontur(); return P.canvas();
  });
}
// vägskylten: gräddvit kant, skruvar i hörnen
export function skylt(w, h, farg = 'bla') {
  return minns(`s${w}x${h}${farg}`, () => {
    const R = RAMP[farg] || RAMP.bla, P = A().Pix(w + 2, h + 3);
    platta(P, 1, 1, w, h, R[3], 3); platta(P, 2, 2, w - 2, h - 2, (i, j) => (j > h - 5 ? 0xe6d8c0 : 0xfffcf2), 3);
    platta(P, 3, 3, w - 4, h - 4, (i, j) => (j === 0 ? R[1] : j === h - 5 ? R[3] : j < (h - 4) * 0.45 ? A().mix(R[1], R[2], 0.6) : R[2]), 2);
    for (const x of [5, w - 4]) { P.px(x, h >> 1, 0xe4dccc); P.px(x, (h >> 1) + 1, R[4]); }
    P.kontur();
    for (let i = 3; i < w - 1; i++) if (P.get(i, h + 2) < 0) P.px(i, h + 2, 0x1e1a14, 0.35);
    return P.canvas();
  });
}
// parkeringsbiljetten: papper med rivna tänder upptill och nertill, färgat huvud och en tunn inre ram
export function biljett(w, h, farg = 'orange') {
  return minns(`b${w}x${h}${farg}`, () => {
    const R = RAMP[farg] || RAMP.orange, Pp = RAMP.papper, P = A().Pix(w + 4, h + 4), { hash } = A();
    for (let y = 2; y < h; y++) for (let x = 0; x < w; x++) P.px(1 + x, 1 + y - 1, hash(x, y, 3) < 0.012 ? Pp[2] : Pp[1]);
    for (let x = 0; x < w; x++) { if ((x % 4) < 2) P.px(1 + x, h, Pp[2]); if ((x % 4) < 2) P.px(1 + x, 0 + 1, R[1]); }
    platta(P, 1, 2, w, 13, (i, j) => (j < 1 ? R[1] : j < 6 ? A().mix(R[1], R[2], 0.6) : j < 11 ? R[2] : j === 11 ? R[3] : R[4]), 0);
    P.rect(1, 15, w, 1, Pp[3]);
    P.rect(1, 16, 1, h - 17, Pp[0]); P.rect(w, 16, 1, h - 17, Pp[3]); P.rect(1, h - 1, w, 1, Pp[3]);
    // inre ram med små hörnmärken
    for (let x = 5; x < w - 3; x++) if ((x & 3) < 2) P.px(x, h - 3, Pp[3]);
    for (const x of [3, w - 2]) P.rect(x, h - 5, 1, 3, Pp[4]); P.rect(3, h - 3, 3, 1, Pp[4]); P.rect(w - 4, h - 3, 3, 1, Pp[4]);
    P.kontur(0, 0, w + 2, h + 2);
    for (let y = 4; y < h + 4; y++) for (let x = 3; x < w + 4; x++) if (P.get(x, y) < 0) P.px(x, y, 0x1e1a14, 0.34);
    return P.canvas();
  });
}
// kort för listrader
export function rad(w, h, farg = 'papper') {
  return minns(`r${w}x${h}${farg}`, () => {
    const R = RAMP[farg] || RAMP.papper, P = A().Pix(w, h), ljus = farg === 'papper' ? R[1] : A().mix(R[1], 0xfffcf0, 0.35);
    platta(P, 0, 0, w, h, R[4], 2);
    platta(P, 1, 1, w - 2, h - 2, (i, j) => (j === 0 || i === 0 ? 0xfffcf0 : j >= h - 4 ? R[3] : i === w - 3 ? R[2] : ljus), 1);
    return P.canvas();
  });
}
// panel av mörka brädor. kant: 'ner' (list nertill), 'upp' (list upptill) eller '' (hel yta)
export function panel(w, h, kant = '') {
  return minns(`p${w}x${h}${kant}`, () => {
    const { Pix, hash } = A(), P = Pix(w, h), B = [0x6a4634, 0x573829, 0x4b2f24, 0x3e261e, 0x2e1b17];
    for (let y = 0; y < h; y++) { const q = y % 16, rad = Math.floor(y / 16), o = Math.floor(hash(rad, 2, 8) * 90); for (let x = 0; x < w; x++) { const s = (x + o) % 90, t = hash(rad, Math.floor((x + o) / 90), 6) < 0.5 ? 0 : 1; let c = q === 15 || s === 0 ? B[4] : q === 0 ? B[1 + t] : B[2 + (q === 14 ? 1 : 0)]; if (c === B[2] && t) c = 0x472c22; if (q > 1 && q < 13 && hash((x + rad * 7) >> 4, y, 9) < 0.13) c = B[3]; if ((s === 3 || s === 87) && (q === 3 || q === 11)) c = 0x8a7060; P.px(x, y, c); } }
    const list = (y, upp) => { const L = [0xe8b878, 0xb8804c, 0x8a5830, 0x2a1c1e]; for (let i = 0; i < 4; i++) P.rect(0, y + i, w, 1, upp ? [0x2a1c1e, L[0], L[1], L[2]][i] : L[i]); for (let x = 8; x < w; x += 34) { P.px(x, y + (upp ? 2 : 1), 0xffe0a0); P.px(x + 1, y + (upp ? 2 : 1), 0x5a3826); } };
    if (kant === 'ner') list(h - 4, false); if (kant === 'upp') list(0, true);
    return P.canvas();
  });
}

// ---------- ikoner 12×12, ritade punkt för punkt ----------
const F = { w: 0xfffcf2, W: 0xd8c8ac, y: 0xfff4a8, Y: 0xf8d048, o: 0xdc9c30, O: 0xa06820, r: 0xffa488, R: 0xec5c4c, q: 0xc03a3e, Q: 0x862436, b: 0xa8d0fc, B: 0x5490dc, n: 0x3868b0, N: 0x244680, g: 0xc0e878, G: 0x74b444, h: 0x4a8a38, H: 0x2e602c, s: 0xe4dccc, S: 0xb8aea0, t: 0x8a8078, T: 0x5e5652, k: 0x3a302e, p: 0xf0c488, P: 0xd09858, u: 0xa46c3c, U: 0x744628, a: 0xffe0c0, A: 0xf4b890, l: 0xecc8fc, L: 0xac78d8, m: 0x7a4cac, c: 0xd0f4fc, C: 0x74c8e8, f: 0xfff6e0, F: 0xe4c894, e: 0xffd09c, E: 0xf48c3c, x: 0xc4602c };
const IK = {
  mynt: ['...YYYYYY...', '.YYyyyyyYYo.', '.YyYYYYYYoo.', 'YyYYooooYYoO', 'YyYYoyYoYYoO', 'YyYYoyYoYYoO', 'YyYYooooYYoO', 'YyYYoyYYYYoO', 'YYYYoyYYYYoO', '.YYYYYYYYoO.', '.ooYYYYoooO.', '...OOOOOO...'],
  stjarna: ['.....yy.....', '.....yY.....', '....yYYo....', '....yYYo....', 'yyyyyYYYYYYY', '.yYYYYYYYYo.', '..yYYYYYYo..', '...YYYYYo...', '..yYYYYYYo..', '..yYYooYYo..', '.yYoo..ooYo.', '.oo......oo.'],
  stjarnaTom: ['.....SS.....', '.....St.....', '....Stt.....', '....Sttt....', 'SSSSSttttttt', '.StttttttTT.', '..SttttttT..', '...tttttT...', '..SttttttT..', '..SttTTttT..', '.StTT..TTtT.', '.TT......TT.'],
  krock: ['.........y..', '.......y.Y.y', '..rrrr..yYY.', '.rRccRR.YYyY', '.RcCCCR..YY.', 'rRRRRRRRY.Y.', 'RRRRRRRR..y.', 'RyRRRRRq....', 'qqqqqqqq....', '.kTk.kTk....', '..k...k.....', '............'],
  krockTom: ['............', '............', '..SSSS......', '.SttttS.....', '.tTTTTt.....', 'Sttttttt....', 'tttttttt....', 'ttttttTT....', 'TTTTTTTT....', '.kTk.kTk....', '..k...k.....', '............'],
  bogsera: ['.....TT.....', '.....sT.....', '.....sT.....', '...yYYYYo...', '...YYooYo...', '...oYYYoO...', '.....sT.....', '.....sST....', '.......ST...', '..sT...sT...', '..sST.sST...', '...sSSST....'],
  angra: ['............', '...b........', '..bB........', '.bBBBBBB....', 'bBBBBBBBBn..', '.nBBnnnBBBn.', '..nB....BBn.', '...n....BBn.', '........BBn.', '...bBBBBBBn.', '...BBBBBBn..', '...nnnnnn...'],
  tips: ['...yyyyY....', '..ywwyYYY...', '.ywwyYYYYo..', '.ywyYYYYYo..', '.yyYYoYYYo..', '.yYYoYoYYo..', '..YYYoYYo...', '...YYoYo....', '...ssSStT...', '...SttttT...', '...ssSStT...', '....tTTT....'],
  kugg: ['....sSSt....', '.ss.sSSt.tT.', '.sSSSSSSStT.', '..SSSSSSSt..', 'sSSSkkkkSStT', 'SSSSkNNkSSST', 'SSSSkNNkSSST', 'tSSSkkkkSStT', '..SSSSSSSt..', '.tSSSSSSStT.', '.tt.SSSt.TT.', '....tttT....'],
  butik: ['....uuuu....', '...u....U...', '...u....U...', '.rrrrrrrrrR.', '.rRRRRRRRRq.', '.rRRyYYoRRq.', '.rRRYRRRRRq.', '.rRRYYYoRRq.', '.rRRRRRoRRq.', '.rRRYYYoRRq.', '.RRRRRRRRqq.', '..QQQQQQQQ..'],
  garage: ['.bbbbbbbbbB.', 'bBBBBBBBBBBn', 'bBBwwwwwBBBn', 'bBBwwBBwwBBn', 'bBBwwBBwwBBn', 'bBBwwBBwwBBn', 'bBBwwwwwBBBn', 'bBBwwBBBBBBn', 'bBBwwBBBBBBn', 'bBBwwBBBBBBn', 'BBBBBBBBBBnn', '.nnnnnnnnnN.'],
  karta: ['ff..FF......', 'fgfFFFffRRf.', 'fgGfFgfRrqRF', 'fGGfFGfRRqRF', 'fgGfFGgfRRfF', 'ffrfFfffqFfF', 'fCfrFrfrffGF', 'fCCfFfrfFgGF', 'fcCCFfffFGGF', 'fCCCFgffFfGF', '.FFFF.FFFFFF', '............'],
  gava: ['..yYo.yYo...', '..Y.oYY.o...', '...oYYoo....', 'rrrrYYorrrR.', 'rRRRYYoRRRq.', 'qqqqYooqqqQ.', '.rRRYYoRRq..', '.rRRYYoRRq..', '.rRRYYoRRq..', '.rRRYYoRRq..', '.RRRYYoRqq..', '..QQoOOQQ...'],
  vanner: ['..UUU.......', '.UaaUU.kkk..', '.aaaA.kkkkk.', '.akaA.kAAAk.', '.aaaA..AkA..', '..AA...AAA..', '.bBBn..PAP..', 'bBBBBngGGGh.', 'bBBBBnGGGGGh', 'BBBBBnGGGGGh', 'BBBBnnGGGGhh', '.nnnn.hhhhh.'],
  flamma: ['.....R......', '.....RR.....', '....RRR..R..', '..R.RrRR.RR.', '.RR.RrERRRR.', '.RRRRErERRR.', 'RRrRErYERRRq', 'RRrEEYYYERRq', 'RREEYyyYEERq', '.REEYywYEEq.', '.qREYyyYEq..', '...qqEEqq...'],
  las: ['...sSSSt....', '..sSTTTSt...', '..sT...St...', '..sT...St...', '.yyyyyyyyyo.', '.yYYYYYYYYo.', '.yYYYkkYYYo.', '.yYYYkkYYYo.', '.yYYYYkYYYo.', '.YYYYYYYYYo.', '.oYYYYYYYoO.', '..OOOOOOOO..'],
  ljud: ['.....sT.....', '....sST..n..', '...sSST...n.', 'sssSSST.n..n', 'sSSSSST..n.n', 'sSSSSST..n.n', 'SSSSSST..n.n', 'StttSST.n..n', '...tSST...n.', '....tST..n..', '.....TT.....', '............'],
  musik: ['....lLLLLLm.', '....lLLLLLm.', '....LmmmmLm.', '....Lm...Lm.', '....Lm...Lm.', '....Lm...Lm.', '....Lm.lLLm.', '.lLLLmlLLLm.', 'lLLLLmLLLLm.', 'LLLLLm.mmm..', '.mmmm.......', '............'],
  ur: ['...oOOOO...', '..OffffFO..', '.OffffffFO.', 'OffffkfffFO', 'OffffkfffFO', 'OffffkfffFO', 'OffffkkkkFO', 'OfffffffFFO', '.OffffffFO.', '..OFFFFFO..', '...OOOOO...'],
  klocka: ['.....yo.....', '....yYYo....', '...yyYYYo...', '..yyYYYYYo..', '..yYYYYYYo..', '..yYYYYYYo..', '..yYYYYYYo..', '.yyYYYYYYoo.', 'yYYYYYYYYYoO', 'oooooooooOOO', '....YYoO....', '.....oO.....'],
  spel: ['............', '.....T......', '.....TT.....', '.lLLLLLLLLm.', 'lLLLLLLLLLLm', 'lLLwLLLLYLLm', 'lLwwwLLLLLRm', 'LLLwLLLLYLLm', 'LLLLLmmLLLLm', 'LLLLm..mLLLm', '.mmm....mmm.', '............'],
  kalender: ['..T.....T...', '.rTrrrrrTrR.', 'rRTRRRRRTRRq', 'RRRRRRRRRRqq', 'fffffffffffF', 'ffWfWfWfWffF', 'fffffffffffF', 'ffWfWfRRRffF', 'fffffRRRqffF', 'ffWfWfRqqffF', 'fffffffffffF', '.FFFFFFFFFF.'],
  pil: ['..ww........', '..wwww......', '..wwwwww....', '..wwwwwwww..', '..wwwwwwwwww', '..wwwwwwwwww', '..wwwwwwwwWW', '..wwwwwwWW..', '..wwwwWW....', '..wwWW......', '..WW........', '............'],
  bock: ['..........gG', '.........gGG', '........gGGh', '.......gGGh.', 'gG....gGGh..', 'GGG..gGGh...', 'hGGGgGGh....', '.hGGGGh.....', '..hGGh......', '...hh.......', '............', '............'],
  dela: ['........bB..', '.......bBBn.', '.......BBBn.', '.....SSnBn..', '..bBSS......', '.bBBn.......', '.BBBn.......', '..nnSS......', '.....SSbB...', '.......BBBn.', '.......BBBn.', '........nn..'],
  paus: ['............', '.www...www..', '.wwW...wwW..', '.wwW...wwW..', '.wwW...wwW..', '.wwW...wwW..', '.wwW...wwW..', '.wwW...wwW..', '.wwW...wwW..', '.wwW...wwW..', '.WWW...WWW..', '............'],
  hem: ['.....rR.....', '....rRRq....', '...rRRRRq.T.', '..rRRRRRRqT.', '.rRRRRRRRRq.', 'rRRRRRRRRRRq', '.ffffffffFF.', '.fCCffUUfFF.', '.fCCffUUfFF.', '.fffffUuffF.', '.FFFFFUUFFF.', '............'],
  krona: ['.....yo.....', '.....RQ.....', 'y...yYYo...o', 'Yo.yYYYYo.yo', 'YYoYYYYYYoYo', 'yYYYYYYYYYYo', 'yYYYYYYYYYYo', 'yYRYYBBYYRYo', 'yYqYYnnYYqYo', 'oooooooooooO', 'yYYYYYYYYYYo', 'OOOOOOOOOOOO'],
  nyckel: ['............', '..yYYo......', '.yYYYYo.....', 'yYo..YYo....', 'yY....YYYYYY', 'YY....YooooY', 'YYo..YYo.YoY', '.YYYYYo..Yo.', '..oooo...oo.', '............', '............', '............'],
  kista: ['..yY.yYo.Y..', '.yYYoYYoYYo.', '.uuuuuuuuuU.', 'pPPPPPPPPPPu', 'PPPPPyYPPPPu', 'ooooyYYoooo.', 'uuuuYkkouuuU', 'pPPPYkYoPPPu', 'pPPPPooPPPPu', 'PuuuuuuuuuuU', 'PPPPPPPPPPuU', 'UUUUUUUUUUUU'],
  bil: ['............', '...rrrrr....', '..rcCRcCR...', '.rcCCRCCCR..', '.rCCCRCCCRR.', 'rrrrRRRRRRRR', 'yRRRRRRRRRRq', 'wRRRRRRRRRRq', 'qqqqqqqqqqqQ', '.kSkk..kSkk.', '..kk....kk..', '............'],
  veteran: ['............', '....wwwwwW..', '...wcCwCCW..', '...wCCwCCW..', '..bwwwwwwWn.', 'bbBBBBBBBBBn', 'yBBBBBBBBBBn', 'wBNNBBBBNNBn', 'SNkkNSSNkkNS', '.kSSk..kSSk.', '.kSSk..kSSk.', '..kk....kk..'],
  linjer: ['tttttttttttt', 'twttttwttttw', 'twttttwttttw', 'twttttwttttw', 'twttttwttttw', 'twttttwttttw', 'twttttwttttw', 'tttttttttttt', 'uuPPtttttttt', 'yYYwwttttttt', 'ooYwwttttttt', 'tttttttttttt'],
  blomma: ['..rR...yY...', '.rRYR.yYEY..', '..RR.w.YY...', '..h.wYw.h...', '.GhG.w.GhG..', '..hGGhGGh...', '.gGGGGGGGh..', 'pPPPPPPPPPPu', 'PPPPPPPPPPPu', '.PuuuuuuuuU.', '.pPPPPPPPPu.', '..UUUUUUUU..'],
  lykta: ['....TTTT....', '...TTTTTT...', '...TywYYT...', '...TywYoT...', '...TyYYoT...', '...TYYooT...', '....TTTT....', '.....tT.....', '.....tT.....', '.....tT.....', '.....tT.....', '....tTTT....'],
  automat: ['..bBBBBBBn..', '.bBwwwBBBBn.', '.bBwBwBBBBn.', '.bBwwwBBBBn.', '.bkkkkkkkBn.', '.bkgGgGgkBn.', '.bkkkkkkkBn.', '.bBYYBBrBBn.', '.bBYYBBgBBn.', '.bBwwwwwBBn.', '.BBwWWWwBnn.', '..NNNNNNNN..'],
  glass: ['....rrrR....', '...rwrRRR...', '..rwrRRRRq..', '..rrRRRRRq..', '.wffwfffwfW.', '.wwffffffFW.', '..pPuPuPuU..', '..PpPuPuPU..', '...PuPuPU...', '...uPuPuU...', '....PuPU....', '.....uU.....'],
  laddare: ['.sssssst....', '.sGGGGSt.k..', '.sGGyGSt..k.', '.sGyyGSt.kk.', '.sGyyyyt.kk.', '.sGGyGSt..k.', '.sGyGGSt..k.', '.sSSSSStkk..', '.sSSSSSt....', '.sSSSSSt....', '.SSSSStt....', 'TTTTTTTTT...'],
  vimpel: ['tT..........', 'tTrrRR......', 'tTrRRRRR....', 'tTRRRRRRRq..', 'tTqqRRqq....', 'tTqq........', 'tT..........', 'tTbbBB......', 'tTbBBBBBn...', 'tTnnBnn.....', 'tT..........', 'TTT.........'],
  palm: ['..gGG..gGG..', '.gGhhGgGhhG.', 'gGh.gGGGh.hG', 'Gh.gGuUGGh.h', '..gGhuUhGG..', '..Gh.uU.hG..', '..h..uU..h..', '.....pu.....', '....puU.....', '....puU.....', '...ppuUU....', '..FFFFFFFF..'],
  fontan: ['.....b......', '...b.wb.b...', '..b.bwbb.b..', '..b..wb..b..', '.....wb.....', '...sSSSSt...', '.....St.....', '.bBbbStbBbn.', 'sbBBbbbBBbnt', 'sSSSSSSSSSSt', '.sSStSStSSt.', '..tttttttt..'],
  bank: ['............', '............', '.pPPPPPPPPu.', '.uuuuuuuuuU.', '.pPPPPPPPPu.', '.uuuuuuuuuU.', '..tT....tT..', 'pPPPPPPPPPPu', 'uuuuuuuuuuuU', '.tT......tT.', '.tT......tT.', '.TT......TT.'],
  cafe: ['....s..s....', '...s..s.....', '....s..s....', '............', '.wwwwwwwww..', '.wuuuuuuuWW.', '.wwwwwwwwW.W', '.wwwwwwwwW.W', '.wwwwwwwwWW.', '..wwwwwwW...', '...wwwwW....', 'sSSSSSSSSSt.'],
  sol: ['..Y..Y......', '...yYYo..Y..', '.YyYYYYo....', '..YYYooo.Y..', '..nbBnBBnBBN', '..BBNBBNBBN.', '.nNNNNNNNNN.', '.bBnBBnBBN..', 'nBBNBBNBBN..', 'NNNNNNNNN...', '...T...T....', '...T...T....'],
  album: ['.qqqqqqqqqq.', 'qRRRRRRRRRRQ', 'qRffffffffRQ', 'qRfBBBffffRQ', 'qRBcBcBfffRQ', 'qRBBBBBfYfRQ', 'qRkfffkYyYRQ', 'qRffffffYfRQ', 'qRFFFFFFFFRQ', 'qRRRRRRRRRRQ', 'qffffffffffQ', '.QQQQQQQQQQ.'],
  ankare: ['....sSSt....', '....S..t....', '....sSSt....', '.....St.....', '..sSSSSSSt..', '.....St.....', 's....St....t', 'Ss...St...tt', '.SS..St..tt.', '.SSSSStttt..', '..tSSSttt...', '....tTT.....'],
  kaj: ['pPPPPPPPPPPu', 'uuuuuuuuuuuU', 'pPPPPuPPPPPu', 'uuuuuUuuuuuU', 'pPPuPPPPuPPu', 'uuuUuuuuUuuU', '.uU..uU..uU.', '.uU..uU..uU.', 'cuUccuUccuUc', 'CuUCCuUCCuUC', 'BBBBBBBBBBBB', 'nnnnnnnnnnnn'],
  pollare: ['...sSSSSt...', '..sSSSSSSt..', '..tttttttT..', '...sSStT....', '...sSStT....', '..pPpPpPu...', '..uPuPuPU...', '...sSStT.pP.', '...sSStT.uPu', '..sSSSttT.PU', '.sSSSSSttTu.', '.TTTTTTTTT..'],
  segel: ['.....u......', '.....urR....', '....wurRR...', '....wurRRR..', '...wWuwwww..', '...wWuwwwww.', '..wwWurRRRRR', '.....u......', 'wwwwwuwwwwww', '.BBBBBBBBBn.', '..BnnnnnnN..', 'cCcCcCcCcCcC'],
  fisk: ['............', '.....BB.....', '..bbbBBB..B.', '.bBBBBBBBBBn', 'bBkBBBBBBBn.', 'bBBBcBBBBBBn', '.bBcccBBn.Bn', '..nccccn....', '.....nn.....', 'wcwccwcwccwc', 'pPPPPPPPPPPu', '.uuuuuuuuuU.'],
  kran: ['.........yYo', 'yY.....yYo.k', '.YYo.yYo...k', '..YyYYo....k', '..yYYo.....k', '.bBYYo....kk', '.BCYYo...gGG', '.yYYYo...GGh', '..Y..o......', '..Yo.o......', '..Y.oo......', '.YYo.YYo....'],
  fyr: ['....qRQ.....', '...qRRRQ....', '...TyyYT....', '...TyYYT....', '..TTTTTTT...', '...wwwWW....', '...RRRqq....', '...wwwWW....', '..RRRRqqq...', '..wwwwWWW...', '..RRRRqqqQ..', '.sSSSSSttTT.'],
  slinga: ['uU........uU', 'uUk......kuU', 'uU.kk..kk.uU', 'uUR..kk..BuU', 'uUq.Y..G.nuU', 'uU..o..h..uU', 'uU........uU', 'uUk......kuU', 'uU.kk..kk.uU', 'uUG..kk..RuU', 'uUh.B..Y.quU', 'uU..n..o..uU'],
  farja: ['......qR....', '......qR....', '....wwwwwW..', '....wBwBwW..', '..wwwwwwwwW.', '..wBwBwBwBW.', 'wwwwwwwwwwww', 'RRkRRkRRkRRq', '.RRRRRRRRRq.', '.qqqqqqqqqQ.', 'cCcCcCcCcCcC', 'BBBBBBBBBBBB'],
};
export function ikon(namn) {
  return minns(`i${namn}`, () => {
    const Q = A().Pix(14, 14), R = IK[namn] || IK.mynt;
    R.forEach((r, y) => { for (let x = 0; x < 12; x++) { const c = F[r[x]]; if (c != null) Q.px(x + 1, y + 1, c); } });
    Q.kontur(); return Q.canvas();
  });
}
export const IKONER = Object.keys(IK);
// den stora stjärnan på resultatet (26×26) med slipade fasetter
export function storStjarna(fylld) {
  return minns(`stj${fylld}`, () => {
    const Q = A().Pix(26, 26), R = fylld ? [0xfffcd0, 0xfee67c, 0xf8c840, 0xdc9830, 0xb06c24] : [0xc0b6a6, 0xa89e90, 0x90867a, 0x766c64, 0x5e5650], n = 5;
    for (let y = 0; y < 26; y++) for (let x = 0; x < 26; x++) {
      const dx = x - 12.5, dy = y - 13, r = Math.hypot(dx, dy), v = (Math.atan2(dx, -dy) + Math.PI * 2) % (Math.PI * 2), sek = (Math.PI * 2) / n, q = ((v + sek / 2) % sek) - sek / 2, a = Math.abs(q) / (sek / 2);
      const p1 = [0, 12.4], p2 = [Math.sin(sek / 2) * 5.8, Math.cos(sek / 2) * 5.8], px = Math.sin(Math.abs(q)) * r, py = Math.cos(q) * r;
      if ((p2[0] - p1[0]) * (py - p1[1]) - (p2[1] - p1[1]) * (px - p1[0]) > 0) continue;
      const spets = Math.round((v - q) / sek) % n, sida = q < 0 ? 0 : 1, ljus = [[1, 2], [2, 3], [3, 3], [2, 3], [0, 2]][spets][sida];
      Q.px(x, y, R[Math.min(4, ljus + (a < 0.06 && r > 3 ? -1 : 0) < 0 ? 0 : ljus + (a < 0.06 && r > 3 ? -1 : 0))]);
    }
    if (fylld) { Q.px(10, 8, 0xffffff); Q.px(9, 9, 0xffffff); Q.px(10, 9, 0xfffcd0); }
    Q.kontur(); return Q.canvas();
  });
}

// små märken: notispricken, sifferbrickan, stängknappen och guidens pekande hand
export function markor(typ, n = 0) {
  return minns(`m${typ}${n}`, () => {
    const { Pix } = A(), R = RAMP.rod, Pp = RAMP.papper;
    if (typ === 'prick') { const Q = Pix(11, 11); platta(Q, 1, 1, 9, 9, (i, j) => (i + j < 5 ? R[1] : i + j > 11 ? R[3] : R[2]), 3); Q.rect(5, 3, 1, 3, 0xfffcf2); Q.px(5, 7, 0xfffcf2); Q.kontur(); return Q.canvas(); }
    if (typ === 'bricka') { const Q = Pix(n + 2, 13); platta(Q, 1, 1, n, 11, (i, j) => (j === 0 ? 0xffffff : j > 8 ? Pp[3] : Pp[1]), 2); Q.kontur(); return Q.canvas(); }
    if (typ === 'stang') { const Q = Pix(15, 14); platta(Q, 1, 1, 13, 12, (i, j) => (n ? R[3] : j > 9 ? R[4] : j < 2 ? R[1] : R[2]), 2); for (let i = 0; i < 6; i++) { Q.rect(4 + i, 3 + i, 2, 1, 0xfffcf2); Q.rect(9 - i, 3 + i, 2, 1, 0xfffcf2); } Q.kontur(); return Q.canvas(); }
    const H = ['...ww......', '..wwWW.....', '..wwW......', '..wwW......', '..wwW.ww...', '..wwWwwWww.', 'w.wwWwwWwwW', 'wwwwwwwwwwW', 'wwwwwwwwwwW', '.wwwwwwwwwW', '..wwwwwwwW.', '..WwwwwwWW.', '..bbbbbbbn.', '..BBBBBBBn.'];
    const Q = Pix(13, 16), upp = typ === 'handupp';
    H.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') Q.px(x + 1, 1 + (upp ? y : 13 - y), F[r[x]]); });
    Q.kontur(); return Q.canvas();
  });
}
