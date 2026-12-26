// Fordonen ovanifrån i Drömgården-stilen, omritade 2026-12-22 (Opus 5.6). Varje fordon byggs «framsidan uppåt» i egna
// koordinater (u tvärs över, v längs med, v = 0 är fronten) som material + ton + höjd. Höjden ger formen: ljuset
// räknas ut EFTER vridningen ur höjdskillnaden mot grannarna, så att huv, tak och rutor alltid lyses upp uppifrån
// vänster oavsett åt vilket håll bilen pekar. Fem toner per material, sel-out-kontur och markskugga. Cachas.
const A = () => window.ARK;
const CACHE = new Map();

// fem toner, ljus → mörk (ljuset drar mot gult, skuggan mot vinrött och blått)
export const FARG = {
  rod: [0xffb49a, 0xf47c62, 0xdc4c44, 0xb0343c, 0x7a2236],
  bla: [0xc4e0ff, 0x82b4f0, 0x4e86d4, 0x3862ac, 0x26427e],
  gul: [0xfff6b8, 0xfde07a, 0xf2be3c, 0xcc8c2a, 0x8e5a22],
  gron: [0xd6f08a, 0xa4d45c, 0x72b040, 0x4a8638, 0x2e6032],
  lila: [0xecccf8, 0xc698e4, 0x9a68c6, 0x6e469c, 0x4a2e74],
  orange: [0xffd6a0, 0xfcac60, 0xee8434, 0xbe5c2a, 0x863c24],
  vit: [0xfffcf2, 0xf8eedc, 0xe6d8c0, 0xbeac94, 0x887868],
  rosa: [0xffdce4, 0xfcb4c6, 0xec88a4, 0xbe5c80, 0x883e62],
  mork: [0xa09488, 0x7a706a, 0x5a524e, 0x403836, 0x2a2424],
};
const GLAS = [0xe6f8ff, 0xaad8ea, 0x6ea6c2, 0x487898, 0x2e4e6c];
const KROM = [0xfffcf2, 0xe8e0d4, 0xb8b0a8, 0x867e7a, 0x585250];
const DACK = [0x7a6e68, 0x5a504c, 0x423a38, 0x322b2a, 0x262020];
const TRA = [0xf0c88c, 0xd8a260, 0xb47c44, 0x8a5830, 0x5e3a22];
const LYSE = 0xfff4b0, LYSE2 = 0xfffcf2, BAK = 0xf4503c, MORK = 0x2a1c1e;

function kanon(typ, W, L, f, vet) {
  const n = W * L, ramp = new Array(n).fill(null), ton = new Float32Array(n), z = new Float32Array(n);
  const R = FARG[f.farg] || FARG.rod, stor = W >= 17, m1 = (W - 1) >> 1, m2 = W >> 1;
  const s = (u, v, r, t = 2, h = null) => {
    u = Math.round(u); v = Math.round(v); if (u < 0 || v < 0 || u >= W || v >= L) return;
    const i = v * W + u; ramp[i] = typeof r === 'number' ? [r] : r; ton[i] = t; if (h != null) z[i] = h;
  };
  const fyll = (u0, v0, w, h, r, t = 2, zz = null) => { for (let v = v0; v < v0 + h; v++) for (let u = u0; u < u0 + w; u++) s(u, v, r, t, zz); };
  const par = (u, v, r, t, h) => { s(u, v, r, t, h); s(W - 1 - u, v, r, t, h); };           // samma på båda sidor
  // karossen: rundade hörn, kanten lägre än mitten
  const kropp = (u0, v0, w, h, r, hf, hb, topp = 2.6, t = 2) => {
    for (let v = 0; v < h; v++) {
      const rad = v < hf ? hf : v >= h - hb ? hb : 0, q = v < hf ? hf - v - 0.5 : v >= h - hb ? v - (h - hb) + 0.5 : 0;
      const inn = rad ? Math.round(rad - Math.sqrt(Math.max(0, rad * rad - q * q))) : 0;
      for (let u = inn; u < w - inn; u++) { const d = Math.min(u - inn, w - 1 - inn - u, v, h - 1 - v); s(u0 + u, v0 + v, r, t, d < 1 ? topp * 0.55 : d < 2 ? topp * 0.85 : topp); }
    }
  };
  // pilen: gräddvit med mörk kontur i karossens egen färg, så att riktningen syns direkt
  const pil = (mv, hh, dubbel, c = 0xfffcf2, runt = [R[4]]) => {
    const M = new Set(), sb = hh >= 4 ? 1 : 0, lang = dubbel ? 1 : hh, tot = hh + lang;
    const rad = (v, i) => { for (let u = m1 - i; u <= m2 + i; u++) M.add(v * W + u); };
    if (dubbel) { for (let i = 0; i < hh; i++) { rad(mv - hh - 1 + i, i); rad(mv + hh + 1 - i, i); } rad(mv - 1, sb); rad(mv, sb); rad(mv + 1, sb); }
    else { const v0 = mv - (tot >> 1); for (let i = 0; i < hh; i++) rad(v0 + i, i); for (let i = 0; i < lang; i++) rad(v0 + hh + i, sb); }
    for (const i of M) for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1]]) { const u = (i % W) + du, v = ((i / W) | 0) + dv; if (!M.has(v * W + u)) s(u, v, runt); }
    for (const i of M) s(i % W, (i / W) | 0, c);
  };
  const hjul = (v, h = stor ? 6 : 3) => { for (let k = 0; k < h; k++) { par(0, v + k, DACK, k % 2 ? 3 : 1.6, 1); par(1, v + k, DACK, 3, 1); } };
  const vv = (t) => Math.round(t * L), pilH = Math.max(2, Math.min(W > 40 ? 9 : W > 30 ? 7 : 5, Math.floor((W - (stor ? 11 : 6)) / 2)));

  if (typ === 'buss' || typ === 'turist' || typ === 'jul' || typ === 'brand') {
    const K = typ === 'turist' ? FARG.orange : typ === 'jul' || typ === 'brand' ? FARG.rod : R, a = stor ? 4 : 2;
    hjul(stor ? 7 : 4); hjul(L - (stor ? 14 : 8));
    kropp(1, 0, W - 2, L, K, stor ? 4 : 2, stor ? 3 : 2, 3);
    // vindrutan fram, bakrutan och sidofönstren i ett band runt om
    const vh = stor ? 4 : 2;
    for (let v = 0; v < vh; v++) { const i = stor ? 4 - Math.min(2, v) : 2; for (let u = i; u < W - i; u++) s(u, 1 + v, GLAS, 2 - (v === 0 ? 0.6 : 0), 2.4 + v * 0.6); }
    if (stor) { for (let k = 0; k < 3; k++) { s(5 + k, 3 - k, GLAS, 0); s(6 + k, 3 - k, GLAS, 0.6); } fyll(5, L - 3, W - 10, 1, GLAS, 3); }
    for (let v = vh + 3, k = 0; v < L - 5; v++, k++) if (k % 6 < 4) { par(2, v, GLAS, k % 6 === 0 ? 1 : 2.4, 3); if (!stor) par(1, v, GLAS, 2.6, 2); } else if (stor) par(2, v, K, 3, 3);
    // taket: upphöjt, med längsgående falsar
    for (let v = vh + 2; v < L - 4; v++) for (let u = a - 1; u < W - a + 1; u++) s(u, v, K, 1.25, 5);
    if (stor) for (const u of [a + 1, W - 2 - a]) for (let v = vh + 4; v < L - 6; v++) s(u, v, K, 2.1, 5);
    fyll(a - 1, vh + 1, W - 2 * a + 2, 1, K, 3.6, 4);
    const mitten = vv(0.44);
    if (typ === 'brand') {
      const l0 = a + 1, l1 = W - 2 - a;
      for (let v = vh + 9; v < L - 5; v++) { s(l0, v, KROM, 0.6, 6); s(l1, v, KROM, 1.6, 6); if (stor) { s(l0 + 1, v, KROM, 2.6, 6); s(l1 - 1, v, KROM, 2.6, 6); } if (v % 4 === 0) fyll(l0 + 1, v, l1 - l0 - 1, 1, KROM, 1.2, 6); }
      fyll(a, vh + 4, W - 2 * a, 2, MORK); fyll(a, vh + 4, (W >> 1) - a - 1, 2, 0x5ab0ff); fyll(m2 + 1, vh + 4, (W >> 1) - a - 1, 2, 0xff6a50); s(a, vh + 4, 0xe6f8ff); s(W - 1 - a, vh + 4, 0xffd0c0);
      fyll(a, L - 9, W - 2 * a, 3, KROM, 2, 5.6); if (stor) for (let u = a + 1; u < W - a - 1; u += 2) s(u, L - 8, KROM, 4);
    } else if (typ === 'jul') {
      // snö på taket, girlang med lampor och en krans
      for (let v = vh + 3; v < L - 5; v++) { const h = A().hash(v, 3, 5); par(a - 1, v, 0x4c8a36); if (stor) par(a, v, v % 2 ? 0x72b040 : 0x2e6032); if (v % 3 === 0) { s(a - 1, v, v % 2 ? 0xffe070 : 0x82d0ff); s(W - a, v, v % 2 ? 0x82d0ff : 0xffe070); } if (h < 0.3) s(a + 2 + Math.floor(h * 20), v, 0xfffcf2); }
      if (stor) {
        const kv = L - 15; for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.hypot(x, y); if (d < 4.6 && d > 1.8) s(m1 + x, kv + y, (x + y) & 1 ? 0x72b040 : 0x3a7434); } s(m1, kv + 4, 0xf4503c); s(m1 - 1, kv + 3, 0xf4503c); s(m1 + 1, kv + 3, 0xf4503c); s(m1 - 3, kv, 0xffe070); s(m1 + 3, kv - 1, 0xffe070);
        fyll(m1 - 4, vh + 4, 4, 4, FARG.gron, 1.4, 6); fyll(m1 - 4, vh + 5, 4, 1, 0xf4503c); fyll(m1 + 1, vh + 5, 4, 3, FARG.lila, 1.4, 6); fyll(m1 + 2, vh + 5, 1, 3, 0xffe070);
      }
    } else if (typ === 'turist') {
      // resväskor på takräcket
      const v2 = [FARG.bla, TRA, FARG.gron, FARG.rod, FARG.lila], ny = stor ? 8 : 5;
      for (let v = vh + 4, i = 0; v < L - ny - 1; v += ny, i++) {
        if (Math.abs(v + ny / 2 - mitten) < pilH + (stor ? 5 : 3)) continue;
        const c = v2[i % 5], bw = W - 2 * a - 1, d = stor && i % 2 ? 1 + (bw >> 1) : bw;
        fyll(a, v, d, ny - 1, c, 1.8, 6.5); if (stor) { fyll(a + 2, v, 1, ny - 1, c, 3.6); fyll(a + d - 3, v, 1, ny - 1, c, 3.6); s(a + (d >> 1), v + ny - 2, KROM, 1); }
        if (d < bw) { const e = v2[(i + 2) % 5]; fyll(a + d + 1, v + 1, bw - d - 1, ny - 2, e, 1.8, 6.5); fyll(a + d + 2, v + 3, bw - d - 3, 1, e, 3.6); }
      }
      for (let v = vh + 3; v < L - 5; v++) par(a - 1, v, KROM, v % 5 ? 1.6 : 3.4, 6);
    } else if (stor) {
      // takluckor och luftkonditionering
      const lucka = (v, h) => { fyll(m1 - 4, v, W - 2 * (m1 - 4), h, K, 1.6, 6); fyll(m1 - 3, v + 1, W - 2 * (m1 - 3), h - 2, K, 2.6, 5.4); };
      const lv = L - 17; fyll(a + 1, lv, W - 2 * a - 2, 9, KROM, 1.6, 6.5); for (let u = a + 3; u < W - a - 3; u += 2) fyll(u, lv + 2, 1, 5, KROM, 3.6);
      if (mitten - pilH * 2 - 6 > vh + 5) lucka(vh + 5, 5);
      if (lv - mitten > pilH + 12) lucka(lv - 8, 5);
    } else fyll(a, L - 8, W - 2 * a, 3, K, 3, 5);
    if (stor) { fyll(a + 2, 0, W - 2 * a - 4, 1, KROM, 2, 1.6); par(2, 0, LYSE); par(3, 0, LYSE); par(2, 1, LYSE2); par(3, 1, LYSE); par(2, L - 1, BAK); par(3, L - 1, BAK); fyll(m1 - 3, L - 1, 8, 1, LYSE2); par(0, 4, DACK, 2, 3); par(0, 5, DACK, 3, 3); par(0, 3, K, 1, 3); }
    else { par(1, 0, LYSE); par(2, L - 1, BAK); }
    pil(mitten, pilH, false, 0xfffcf2, [K[4]]);
  } else if (typ === 'skol') {
    // skolbussen: gulorange med svarta ränder, vit takmitt, röda blinkljus och stoppskylten på sidan
    const K = [0xfff0a0, 0xfdc84a, 0xf2a02a, 0xc4721f, 0x864a1c], a = stor ? 4 : 2, nos = vv(0.17);
    hjul(stor ? 5 : 3); hjul(L - (stor ? 14 : 8));
    kropp(stor ? 3 : 2, 0, W - (stor ? 6 : 4), nos + 2, K, stor ? 3 : 1, 0, 2.2);
    kropp(1, nos, W - 2, L - nos, K, stor ? 2 : 1, stor ? 3 : 2, 3);
    fyll(a, nos + 1, W - 2 * a, stor ? 3 : 2, GLAS, 1.8, 3); if (stor) { s(a + 1, nos + 3, GLAS, 0); s(a + 2, nos + 2, GLAS, 0); s(a + 3, nos + 1, GLAS, 0.4); }
    for (let v = nos + (stor ? 6 : 4), k = 0; v < L - 4; v++, k++) { if (k % 6 < 4) par(stor ? 2 : 1, v, GLAS, k % 6 === 0 ? 1 : 2.4, 3); if (stor) par(1, v, MORK); }
    for (let v = nos + (stor ? 5 : 3); v < L - 3; v++) for (let u = a - 1; u < W - a + 1; u++) s(u, v, K, 1.25, 5);
    if (stor) for (let v = nos + 7; v < L - 5; v += 5) fyll(a, v, W - 2 * a, 1, K, 2.3, 5);
    // blinkljusen fram och bak, stoppskylten ut åt vänster
    par(a, nos + (stor ? 5 : 3), BAK); par(a, L - 4, BAK); if (stor) { par(a + 1, nos + 5, 0xffb84a); par(a + 1, L - 4, 0xffb84a); fyll(0, nos + 9, 1, 4, 0xdc4c44); s(0, nos + 10, LYSE2); s(0, nos + 11, LYSE2); fyll(a + 3, 0, W - 2 * a - 6, 1, KROM, 2, 1.6); for (let v = 3; v < nos - 1; v += 2) fyll(m1 - 3, v, 8 - (W & 1), 1, K, 2.8); }
    par(stor ? 4 : 2, 0, LYSE2); par(stor ? 3 : 2, L - 1, BAK);
    pil(vv(0.56), pilH, false, 0xfffcf2, [MORK]);
  } else if (typ === 'sop' || typ === 'truck') {
    // lastbil med hytt och skåp: sopbilen (grön, komprimator och varningsränder bak) och glasstrucken (rosa, markis och en strut på taket)
    const sop = typ === 'sop', K = sop ? FARG.gron : FARG.rosa, B = sop ? [0xe0ecd0, 0xb4c8a4, 0x88a07c, 0x607858, 0x3e5240] : FARG.vit, ch = vv(0.23), a = stor ? 3 : 1;
    hjul(stor ? 4 : 2); hjul(L - (stor ? 20 : 11)); hjul(L - (stor ? 12 : 6));
    kropp(1, 0, W - 2, ch, K, stor ? 3 : 1, 0, 3.4);
    fyll(a, stor ? 2 : 1, W - 2 * a, stor ? 4 : 2, GLAS, 1.8, 3); if (stor) { s(a + 1, 5, GLAS, 0); s(a + 2, 4, GLAS, 0); s(a + 3, 3, GLAS, 0); s(a + 5, 4, GLAS, 0.8); par(0, 4, DACK, 2, 3); par(0, 5, DACK, 3, 3); fyll(a, ch - 4, W - 2 * a, 1, K, 0.6, 4); }
    fyll(2, ch, W - 4, 1, MORK, 3, 0.5);
    kropp(1, ch + 1, W - 2, L - ch - 1, B, 1, stor ? 2 : 1, 5, 1.6);
    par(stor ? 3 : 1, 0, LYSE); par(stor ? 4 : 2, 0, LYSE2);
    if (sop) {
      for (let v = ch + 4; v < L - (stor ? 12 : 6); v += stor ? 5 : 3) fyll(2, v, W - 4, 1, B, 2.8);
      const bv = L - (stor ? 11 : 5);                                      // luckan bak: mörk mun med varningsränder
      fyll(2, bv, W - 4, L - bv - 1, K, 2, 5.4); if (stor) { fyll(4, bv + 2, W - 8, 4, DACK, 2.6, 3); fyll(5, bv + 3, W - 10, 1, FARG.lila, 2); s(7, bv + 4, FARG.gul, 1); s(W - 9, bv + 3, FARG.vit, 1); }
      for (let u = 1; u < W - 1; u++) for (let k = 1; k <= (stor ? 3 : 1); k++) s(u, L - k, ((u + k) >> 1) & 1 ? 0xf8d048 : MORK, 2, 2);
      par(a + 1, ch - 2, 0xffa030); if (stor) { par(a + 2, ch - 2, 0xffd070); for (let v = ch + 4; v < bv; v++) par(1, v, v % 4 < 2 ? 0xf8d048 : K, 2, 3); }
      pil((ch + bv) >> 1, pilH, false, 0xfffcf2, [B[4]]);
    } else {
      for (let v = ch + 2; v < L - 1; v++) { const r = (v >> (stor ? 1 : 0)) & 1 ? FARG.rosa : FARG.vit; for (let u = 1; u < (stor ? 4 : 2); u++) par(u, v, r, 1.8 + (u === 1 ? 0.8 : 0), 3 + u * 0.4); }
      if (stor) {   // struten ligger på taket bakom pilen
        const kv = L - 13, w2 = Math.min(5, (W >> 1) - 5);
        for (let k = 0; k < 9; k++) { const q = Math.max(0, Math.round(w2 - 1 - (k * (w2 - 1)) / 8)); for (let u = m1 - q; u <= m2 + q; u++) s(u, kv + k + 2, TRA, (u + k) % 3 === 0 ? 2.8 : 1.2, 6); }
        for (let y = -4; y <= 2; y++) for (let x = -w2; x <= w2; x++) if (Math.hypot(x, y * 1.15) < w2 + 0.4) { s((x < 0 ? m1 : m2) + x, kv + y, x < -1 ? [0xffc0d0] : x < 2 ? [0xfff4d8] : [0xb8764a]); }
        s(m1 - 2, kv - 3, 0xfffcf2); s(m2 + 1, kv - 4, 0xdc4c44); s(m1, kv - 4, 0xdc4c44); s(m1, kv - 5, 0xf47c62);
        pil((ch + kv - 5) >> 1, Math.min(pilH, (kv - ch - 7) >> 1), false, 0xfffcf2, [FARG.rosa[4]]);
      } else pil((ch + L) >> 1, pilH, false, 0xfffcf2, [FARG.rosa[4]]);
    }
  } else if (typ === 'husvagn') {
    // en liten bil med husvagn: dragstång, vit vagn med ränder i bilens färg, taklucka och bakfönster
    const cl = vv(0.4), hv = cl + (stor ? 4 : 2), a = stor ? 4 : 2;
    hjul(stor ? 4 : 2, stor ? 5 : 2); hjul(cl - (stor ? 8 : 4), stor ? 5 : 2);
    kropp(stor ? 2 : 1, 0, W - (stor ? 4 : 2), cl, R, stor ? 4 : 2, stor ? 3 : 1);
    const vr = Math.round(cl * 0.3);
    for (let v = vr; v < cl - 2; v++) for (let u = a; u < W - a; u++) { const tk = v >= vr + (stor ? 4 : 2) && v < cl - (stor ? 5 : 3) && u >= a + (stor ? 2 : 1) && u < W - a - (stor ? 2 : 1); s(u, v, tk ? R : GLAS, tk ? 1.2 : u === a || u === W - 1 - a ? 3 : 2, tk ? 5 : 3.4); }
    if (stor) { s(a + 2, vr + 2, GLAS, 0); s(a + 3, vr + 1, GLAS, 0); fyll(a + 2, 1, W - 2 * a - 4, 1, KROM, 2.2); }
    par(stor ? 4 : 2, 0, LYSE); par(stor ? 5 : 2, 0, LYSE2); par(stor ? 4 : 2, cl - 1, BAK);
    fyll(m1, cl, 1 + m2 - m1, hv - cl, KROM, 3, 1);
    hjul(Math.round((hv + L) / 2) - (stor ? 3 : 1));
    kropp(1, hv, W - 2, L - hv, FARG.vit, stor ? 4 : 2, stor ? 3 : 1, 5, 1.6);
    for (let v = hv + (stor ? 5 : 2); v < L - (stor ? 4 : 2); v++) { par(stor ? 3 : 1, v, R, 1.6, 4); if (stor) { par(4, v, R, 2.6, 4.4); if (v % 7 < 4) par(1, v, GLAS, 2.4, 3); } }
    fyll(a + 1, hv + 1, W - 2 * a - 2, stor ? 2 : 1, GLAS, 2, 3.4); if (stor) { fyll(a + 2, L - 3, W - 2 * a - 4, 1, GLAS, 2.6, 3.4); fyll(m1 - 3, L - 10, 8 - (W & 1), 4, KROM, 1.4, 6); fyll(m1 - 2, L - 9, 6 - (W & 1), 2, GLAS, 1.4, 5.6); }
    par(stor ? 3 : 2, L - 1, BAK);
    pil(Math.round((hv + L) / 2) - (stor ? 3 : 0), Math.max(2, Math.min(pilH, stor ? 5 : 3)), false, 0xfffcf2, [R[4]]);
  } else if (typ === 'traktor') {
    const G = FARG.gron, hb = Math.round(L * 0.44), dh = Math.round(L * 0.42), dw = stor ? 5 : 2;
    // stora bakhjul med mönster, små framhjul
    for (let k = 0; k < dh; k++) for (let u = 0; u < dw; u++) par(u, L - dh - 1 + k, DACK, (k + u) % 3 === 0 ? 1 : 2.8, u === 0 || k === 0 || k === dh - 1 ? 1.5 : 3);
    for (let k = 0; k < (stor ? 9 : 5); k++) for (let u = 1; u < (stor ? 4 : 2); u++) par(u, 3 + k, DACK, (k + u) % 3 === 0 ? 1 : 2.8, 1.5);
    const a = stor ? 5 : 2;
    kropp(a, 0, W - 2 * a, hb + 3, G, 3, 0, 3.4);
    if (stor) { for (let v = 3; v < hb - 2; v += 2) { s(a + 1, v, G, 3.4); s(W - 2 - a, v, G, 3.4); } fyll(a + 3, 0, W - 2 * a - 6, 1, KROM, 2.6); par(a + 1, 0, LYSE); s(m1 + 3, 4, DACK, 1, 5); s(m2 + 3, 4, DACK, 2, 5); s(m1 + 3, 5, DACK, 3, 5); s(m2 + 3, 5, DACK, 3, 5); }
    // hytten: gräddvitt tak med glas runt om
    kropp(a - 1, hb, W - 2 * a + 2, L - hb - 1, GLAS, 1, 1, 4, 2.4);
    kropp(a + (stor ? 1 : 0), hb + 3, W - 2 * a - (stor ? 2 : 0), L - hb - 6, FARG.vit, 1, 1, 6, 1.6);
    fyll(m1 - 1, L - 2, 3 + (m2 - m1), 2, KROM, 3, 2);
    if (stor) { s(a + 2, L - 5, 0xffa030); s(W - 3 - a, L - 5, 0xffa030); }
    pil(Math.round(hb + (L - hb - 1) / 2), Math.max(2, pilH - 1), false, 0x4a8638, [FARG.vit[1]]);
  } else {
    // personbil, taxi, glassbil och veteranbil
    const taxi = typ === 'taxi', glass = typ === 'glass', K = taxi ? FARG.gul : glass ? FARG.vit : R, modell = taxi || glass || vet ? 0 : (f.id || 0) % 3;
    const a = stor ? 3 : 1, b = stor ? 2 : 1;                             // axel (kaross utanför rutorna) och rutans bredd
    const kort = modell === 1 || glass;                                       // halvkombi: rutan sitter längst bak
    const vr = vv(vet ? 0.34 : 0.25), tak = vv(vet ? 0.46 : 0.39), bak = kort ? vv(0.82) : vv(0.74), be = kort ? L - (stor ? 3 : 2) : vv(0.85);
    hjul(stor ? 6 : 3); hjul(L - (stor ? 13 : 7));
    kropp(1, 0, W - 2, L, K, stor ? 5 : 2, stor ? 4 : 2);
    if (vet) {
      // smal huv mellan runda skärmar, fotsteg och kromade navkapslar
      for (const v0 of [2, L - (stor ? 13 : 8)]) for (let v = 0; v < (stor ? 11 : 6); v++) for (let u = 0; u < (stor ? 4 : 2); u++) { const q = Math.abs(v - (stor ? 5 : 2.5)) / (stor ? 5.5 : 3); if (u >= q * q * 3) par(u, v0 + v, K, 2, 2.6 - q); }
      for (let v = 0; v < vr; v++) { par(stor ? 4 : 2, v, K, 3.8, 1.4); if (stor && v > 2) { s(m1, v, KROM, 0.8, 4); if (v % 3 === 0) par(6, v, K, 3.4); } }
      if (stor) { par(1, 7, KROM, 0.6, 3); par(1, L - 8, KROM, 0.6, 3); }
      fyll(stor ? 5 : 3, 0, W - (stor ? 10 : 6), 2, KROM, 1.4, 2.4);
    } else if (stor) {
      // veck i huven, springa mot vindrutan, grill och bakluckans springa
      for (let v = 4; v < vr - 2; v++) { const q = Math.round((W * 0.3) - (v < 7 ? (7 - v) * 0.4 : 0)); par(q, v, K, 3); par(q + 1, v, K, 1.1); }
      fyll(4, 2, W - 8, 1, K, 3.2); fyll(7, 0, W - 14, 1, DACK, 2.4, 1.4); fyll(7, 1, W - 14, 1, KROM, 2.2, 1.8);
      if (!kort) { fyll(4, be + 1, W - 8, 1, K, 3.3); fyll(4, L - 3, W - 8, 1, K, 2.9); }
    }
    fyll(a + 1, vr - 1, W - 2 * a - 2, 1, K, 3.8);
    // kupén: glas runt om, stolpar i karossens färg, taket överst
    const ti = a + b;
    for (let v = vr; v < be; v++) {
      const fram = v < tak, bakre = v >= bak, t = fram ? (v - vr) / (tak - vr) : bakre ? (be - 1 - v) / Math.max(1, be - bak) : 1;
      const smal = stor && bakre && t < 0.5 ? 1 : 0, zz = 2.8 + 2.2 * t;
      for (let u = a + smal; u < W - a - smal; u++) {
        const side = Math.min(u - a, W - 1 - a - u);
        if (fram || bakre) { const stolpe = side < b * t; s(u, v, stolpe ? K : GLAS, stolpe ? 2.2 : bakre ? 3 : 2, zz); }
        else if (side < b) { const p = stor && (v === tak + 1 || v === ((tak + bak) >> 1) || v === bak - 1); s(u, v, p ? K : GLAS, p ? 2.6 : side ? 3.2 : 2.6, 3.6); }
      }
    }
    if (stor) { for (let k = 0; k < tak - vr - 1; k++) { s(a + 2 + k, tak - 2 - k, GLAS, 0); s(a + 3 + k, tak - 2 - k, GLAS, 0.4); s(a + 6 + k, tak - 2 - k, GLAS, 0.9); } s(W - a - 4, bak + 1, GLAS, 1.6); s(W - a - 5, bak + 2, GLAS, 1.6); par(0, vr + 1, K, 1.6, 3); par(0, vr + 2, K, 3, 3); par(1, vr + 1, K, 2.4, 3); }
    else { s(a + 1, vr, GLAS, 0); par(0, vr, K, 2.6, 2); }
    const T = vet ? FARG.vit : glass ? FARG.rosa : K;
    for (let v = tak; v < bak; v++) for (let u = ti; u < W - ti; u++) s(u, v, T, (v === tak || v === bak - 1) ? 1.7 : 1.15, 5);
    if (modell === 2 && stor) for (let v = tak + 2; v < bak - 1; v++) { par(ti, v, KROM, v % 6 === 2 ? 3.6 : 1.4, 6); }   // takräcke
    // lyktor, stötfångare och nummerskylt
    if (stor) {
      par(3, 1, LYSE); par(4, 0, LYSE); par(4, 1, LYSE2); par(5, 0, LYSE2); par(5, 1, LYSE); par(2, 2, LYSE);
      par(3, L - 2, BAK); par(4, L - 2, BAK); par(4, L - 1, BAK); par(5, L - 1, 0xb82c34); par(2, L - 3, 0xb82c34);
      fyll(m1 - 2, L - 1, 6 - (W & 1), 1, LYSE2);
    } else { par(2, 0, LYSE); par(2, L - 1, BAK); }
    const mv = (tak + bak) >> 1;
    if (taxi) {
      for (let v = vr + 3; v < L - 6; v++) { par(1, v, ((v >> 1) & 1) ? MORK : LYSE2, 2, 1.6); if (stor) par(2, v, ((v >> 1) & 1) ? LYSE2 : MORK, 2, 2.4); }
      if (W >= 20) { fyll(m1 - 3, tak + 1, 8 - (W & 1), 3, 0xfffcf2); for (let k = 0; k < 7; k += 2) s(m1 - 3 + k, tak + 2, MORK); }
      pil(mv + (W >= 20 ? 2 : 0), W >= 20 ? pilH - 1 : pilH, false, MORK, [K[0]]);
    } else if (glass) {
      for (let v = 5; v < L - 4; v++) par(1, v, (v >> 1) & 1 ? FARG.rosa : FARG.vit, 2, 1.8);
      if (stor) for (let k = 0; k < 6; k++) s(ti + 1 + ((k * 7) % (W - 2 * ti - 2)), k < 3 ? tak + 1 : bak - 2, [0xfff0a0, 0x82d0ff, 0xfffcf2][k % 3]);   // strössel
      pil(mv, Math.max(2, pilH - 1), true, 0xfffcf2, [FARG.rosa[4]]);
    } else pil(mv, pilH, false, 0xfffcf2, [K[4]]);
  }
  return { ramp, ton, z };
}

// vridning: egna koordinater (u, v) → bildpunkter i riktningen d
function vrid(W, L, d, u, v) {
  if (d === 0) return [u, v];
  if (d === 2) return [W - 1 - u, L - 1 - v];
  if (d === 1) return [L - 1 - v, u];
  return [v, W - 1 - u];
}

// fordonet som en canvas: storlek (len*c − 4) × (c − 4) bildpunkter + 2 runt om för kontur och skugga
export function fordonBild(f, c, vet = false) {
  const key = `${f.typ}|${f.farg}|${f.len}|${f.dir}|${c}|${vet ? 1 : 0}|${(f.id || 0) % 3}`;
  if (CACHE.has(key)) return CACHE.get(key);
  const W = c - 4, L = f.len * c - 4, ax = f.dir === 1 || f.dir === 3;
  const bw = ax ? L : W, bh = ax ? W : L, P = A().Pix(bw + 4, bh + 5);
  const K = kanon(f.typ, W, L, f, vet), idx = new Int32Array(bw * bh).fill(-1);
  for (let v = 0; v < L; v++) for (let u = 0; u < W; u++) { const i = v * W + u; if (!K.ramp[i]) continue; const [x, y] = vrid(W, L, f.dir, u, v); idx[y * bw + x] = i; }
  const h = (x, y) => (x < 0 || y < 0 || x >= bw || y >= bh || idx[y * bw + x] < 0 ? 0 : K.z[idx[y * bw + x]]);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    const i = idx[y * bw + x]; if (i < 0) continue;
    const r = K.ramp[i];
    if (r.length === 1) { P.px(x + 2, y + 2, r[0]); continue; }
    const lut = h(x + 1, y) - h(x - 1, y) + h(x, y + 1) - h(x, y - 1);
    P.px(x + 2, y + 2, r[Math.max(0, Math.min(4, Math.round(K.ton[i] - Math.max(-1.6, Math.min(1.5, lut * 0.42)))))]);
  }
  P.kontur();
  // markskugga efter konturen: siluetten förskjuten nedåt höger, bara där inget annat är ritat
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) if (idx[y * bw + x] >= 0) for (const [dx, dy] of [[3, 4], [2, 4], [3, 3]]) if (P.get(x + dx, y + dy) < 0) P.px(x + dx, y + dy, 0x1e1a14, 0.32);
  const cvs = P.canvas();
  CACHE.set(key, cvs);
  return cvs;
}
