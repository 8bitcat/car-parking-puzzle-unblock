// Rusningstid: nya bilar backar in hela tiden, och parkeringen får inte bli full. En runda är 75 sekunder.
// En ny bil backar alltid in från kanten, så den kan också köra ut igen. Därför kan parkeringen aldrig låsa sig:
// den som kom sist kan alltid köra. Reglerna för ett tryck är samma som på banorna (pussel.js).
import { nyBana, rutor, karta, vag, hall, friUt, TYPER } from './pussel.js';

export const RUS = { C: 6, R: 7, tid: 75, start: 7, grans: 32, fran: 16 };   // grans = upptagna rutor då det är fullt, fran = banan då läget öppnas
const FARGER = ['rod', 'bla', 'gul', 'gron', 'lila', 'orange'], TYP = ['bil', 'bil', 'bil', 'bil', 'bil', 'taxi', 'glass', 'buss', 'buss'];
export const upptaget = (B) => B.fordon.reduce((a, f) => a + (f.ute ? 0 : f.len), 0);
// sekunder till nästa bil: från 1,7 i början till 0,7 på slutet
export const takt = (t) => 1.7 - 1.0 * Math.min(1, t / RUS.tid);

// en ny bil: bland platser med fri väg väljs hellre en djup plats som stänger in någon annan
export function rullaIn(B, t = 0, rnd = Math.random) {
  B.fordon = B.fordon.filter((f) => !f.ute || f.syns);
  const K = karta(B), fria = B.fordon.filter((f) => !f.ute && friUt(B, f, K) >= 0);
  let basta = null, varde = -1;
  for (let i = 0; i < 70; i++) {
    const typ = TYP[Math.floor(rnd() * TYP.length)], T = TYPER[typ], dir = Math.floor(rnd() * 4), ax = dir % 2 === 1;
    const f = { id: B.nasta, typ, len: T.len, dir, tva: !!T.tva, farg: FARGER[Math.floor(rnd() * 6)], ute: false, x: Math.floor(rnd() * (B.C - (ax ? T.len - 1 : 0))), y: Math.floor(rnd() * (B.R - (ax ? 0 : T.len - 1))) };
    if (!rutor(f).every(([x, y]) => !K.m.has(K.k(x, y)))) continue;
    const d = hall(f).find((h) => vag(B, f, h, K).fri); if (d == null) continue;
    B.fordon.push(f); const K2 = karta(B); let v = vag(B, f, d, K).steg * 0.35 + rnd() * 1.6;
    for (const q of fria) if (friUt(B, q, K2) < 0) v += 1 + t / RUS.tid;
    B.fordon.pop();
    if (v > varde) { varde = v; basta = f; basta.inat = d; }
  }
  if (!basta) return null;
  B.nasta++; B.fordon.push(basta);
  return basta;
}
export function nyRusning(rnd = Math.random) {
  const B = nyBana(RUS.C, RUS.R); B.nasta = 0;
  for (let i = 0; i < RUS.start; i++) rullaIn(B, 0, rnd);
  return B;
}
