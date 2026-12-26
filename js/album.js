// Bilalbumet: 24 klistermärken i fyra serier. Varje sort har ett antal som ska köras ut, så att märkena kommer ett i
// taget mellan gatorna. En full serie ger mynt. Allt kommer av att spela, inget märke går att köpa.
// Filen är fri från grafik: balansagentens adapter använder samma räkning som spelet.
import { S } from './spar.js';

const bil = (farg, n) => ({ k: 'bil-' + farg, typ: 'bil', farg, n }), buss = (farg, n) => ({ k: 'buss-' + farg, typ: 'buss', farg, n });
export const SERIER = [
  { id: 'smabilar', namn: ['Small Cars', 'Småbilar'], mynt: 500, bilar: [bil('rod', 8), bil('bla', 25), bil('gul', 45), bil('gron', 70), bil('orange', 100), bil('lila', 140)] },
  { id: 'bussar', namn: ['Buses', 'Bussar'], mynt: 800, bilar: [buss('gul', 3), buss('bla', 7), buss('rod', 12), buss('gron', 18), buss('lila', 25), buss('orange', 35)] },
  { id: 'special', namn: ['Specials', 'Specialare'], mynt: 1200, bilar: [
    { k: 'taxi', typ: 'taxi', farg: 'gul', n: 25 }, { k: 'veteran', typ: 'bil', farg: 'bla', vet: true, n: 1 }, { k: 'glass', typ: 'glass', farg: 'rosa', n: 30 },
    { k: 'traktor', typ: 'traktor', farg: 'gron', n: 15 }, { k: 'tag', typ: 'tag', n: 8 }, { k: 'turist', typ: 'turist', farg: 'bla', n: 12 }] },
  { id: 'veckan', namn: ['Weekly Vehicles', 'Veckans fordon'], mynt: 1500, bilar: ['skol', 'husvagn', 'sop', 'truck', 'brand', 'jul'].map((k) => ({ k, typ: k, farg: k === 'brand' || k === 'jul' ? 'rod' : k === 'sop' ? 'gron' : k === 'skol' ? 'gul' : 'bla', n: 4 })) },
];
export const MARKEN = SERIER.flatMap((s) => s.bilar);
const finns = new Set(MARKEN.map((m) => m.k));
export const harMarke = (m) => (S.album.n[m.k] || 0) >= m.n;
export const antalMarken = () => MARKEN.filter(harMarke).length;
export const fullSerie = (s) => s.bilar.every(harMarke);
const sort = (f) => (finns.has(f.typ) ? f.typ : `${f.typ}-${f.farg}`);

// bokför de utkörda fordonen. o: { vet: banan kördes med veteranbilar, tag: tåget har gått }
// → { nya: [märken], serier: [fulla serier], mynt } (mynten är redan utdelade)
export function klistra(bilar, o = {}) {
  const fore = new Set(MARKEN.filter(harMarke).map((m) => m.k)), n = S.album.n, plus = (k) => { if (finns.has(k)) n[k] = (n[k] || 0) + 1; };
  for (const f of bilar) plus(sort(f));
  if (o.tag) plus('tag');
  if (o.vet) plus('veteran');
  const nya = MARKEN.filter((m) => harMarke(m) && !fore.has(m.k)), serier = SERIER.filter((s) => fullSerie(s) && !S.album.serier.includes(s.id));
  let mynt = 0; for (const s of serier) { S.album.serier.push(s.id); mynt += s.mynt; }
  S.mynt += mynt; S.album.nya += nya.length;
  return { nya, serier, mynt };
}
