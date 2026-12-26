// Spelets siffror: köpen, garagets uppgraderingar, belöningarna och priserna i mynt.
// Köpen följer betalplanen i KONCEPT.md (priserna i USD-nivåer, Apple räknar om till kronor). Parkeringskungen ligger på
// 19,99 USD i stället för konceptets 119 kr, så att prisstegen når upp till ≥ 19,99 (grundregel G3).
export const KOP = {
  bogser: { usd: '$0.99', forbruk: true, ikon: 'bogsera', namn: ['Tow Pack', 'Bogserpaket'], text: ['5 tow trucks that lift away any car', '5 bogseringar som lyfter bort valfri bil'] },
  start: { usd: '$1.99', ikon: 'garage', namn: ['New Garage', 'Nya garaget'], text: ['3 tows, 3 undos, 1,000 coins and a yellow taxi', '3 bogseringar, 3 ångra, 1 000 mynt och en gul taxi'], erbjudande: true },
  veteran: { usd: '$2.99', ikon: 'veteran', namn: ['Vintage Cars', 'Veteranbilar'], text: ['Every car becomes a vintage car with its own horn', 'Alla bilar blir veteranbilar med eget tut'] },
  kista: { usd: '$4.99', forbruk: true, ikon: 'kista', namn: ['Coin Chest', 'Myntkista'], text: ['6,000 coins for your garage', '6 000 mynt till garaget'] },
  nyckel: { usd: '$5.99', ikon: 'nyckel', namn: ['Golden Key', 'Guldnyckeln'], text: ['Unlimited undo and double coins forever', 'Obegränsat ångra och dubbla mynt för alltid'] },
  kung: { usd: '$19.99', ikon: 'krona', namn: ['Parking King', 'Parkeringskungen'], text: ['Everything: vintage cars, the Golden Key, 20 tows and 10,000 coins', 'Allt: veteranbilar, Guldnyckeln, 20 bogseringar och 10 000 mynt'], allt: true },
};
export const KOP_ORDNING = ['kung', 'nyckel', 'kista', 'veteran', 'start', 'bogser'];

// garaget: din egen parkering i stan. Varje nivå höjer parkeringsavgiften per timme (timme) och mynten från varje
// stockning (bonus, i procent). Spelandet ska alltid ge mer än hälften av det garaget samlar när appen är stängd.
// krav = gatan som måste vara upplåst (0 Strandvägen … 4 Bergsvägen, 5 Nattskiftet)
// bana = i stället för krav: öppnas när banan är klarad. De sex sakerna som är nya i 1.0.3 kommer mellan gatorna, så att det
// finns något nytt varje dag. Sakerna från 1.0.2 har kvar sina gator: det som var öppet får aldrig låsas igen.
// trappa(från, till, antal): priserna stiger jämnt. Priserna från 1.0.2 (FORR i tools/balansprov.mjs) får aldrig höjas.
const trappa = (fran, till, antal) => Array.from({ length: antal }, (_, i) => Math.round((fran * (till / fran) ** (i / (antal - 1))) / 10) * 10);
export const UPP = [
  { id: 'linjer', ikon: 'linjer', namn: ['Fresh Lines', 'Nya linjer'], text: ['Bright painted bays', 'Nymålade rutor'], pris: trappa(120, 880, 16), timme: 1, bonus: 1, krav: 0 },
  { id: 'blommor', ikon: 'blomma', namn: ['Flower Boxes', 'Blomlådor'], text: ['Drivers love a pretty car park', 'Bilisterna älskar en fin parkering'], pris: trappa(200, 880, 16), timme: 1, bonus: 1, krav: 0 },
  { id: 'lyktor', ikon: 'lykta', namn: ['Street Lamps', 'Lyktstolpar'], text: ['Open in the evening too', 'Öppet på kvällen också'], pris: trappa(260, 880, 16), timme: 1, bonus: 1, krav: 1 },
  { id: 'automat', ikon: 'automat', namn: ['Ticket Machine', 'Biljettautomat'], text: ['Faster tickets, more fees', 'Snabbare biljetter, mer avgifter'], pris: trappa(415, 900, 16), timme: 2, bonus: 1, krav: 1 },
  { id: 'kiosk', ikon: 'glass', namn: ['Ice Cream Kiosk', 'Glasskiosk'], text: ['Gus sells ice cream to the drivers', 'Gus säljer glass till bilisterna'], pris: trappa(460, 950, 16), timme: 1, bonus: 1, krav: 2 },
  { id: 'vimplar', ikon: 'vimpel', namn: ['Pennants', 'Vimplar'], pris: trappa(400, 900, 16), timme: 1, bonus: 1, bana: 93 },
  { id: 'palmer', ikon: 'palm', namn: ['Palm Trees', 'Palmer'], pris: trappa(420, 950, 16), timme: 1, bonus: 1, bana: 104 },
  { id: 'laddare', ikon: 'laddare', namn: ['Chargers', 'Laddstolpar'], text: ['Electric cars park here now', 'Elbilarna parkerar här nu'], pris: trappa(497, 1000, 16), timme: 2, bonus: 1, krav: 3 },
  { id: 'fontan', ikon: 'fontan', namn: ['Fountain', 'Fontän'], pris: trappa(440, 1000, 16), timme: 1, bonus: 1, bana: 113 },
  { id: 'bankar', ikon: 'bank', namn: ['Benches', 'Parkbänkar'], pris: trappa(460, 1000, 16), timme: 1, bonus: 1, bana: 127 },
  { id: 'tak', ikon: 'sol', namn: ['Solar Roof', 'Solcellstak'], text: ['Shade for the cars and power for the chargers', 'Skugga åt bilarna och ström åt laddarna'], pris: trappa(540, 1100, 16), timme: 2, bonus: 1, krav: 4 },
  { id: 'cafe', ikon: 'cafe', namn: ['Gus\'s Café', 'Gus kafé'], pris: trappa(480, 1050, 16), timme: 1, bonus: 1, bana: 135 },
  { id: 'stuga', ikon: 'hem', namn: ['Night Cabin', 'Nattstugan'], pris: trappa(500, 1100, 16), timme: 1, bonus: 1, bana: 146 },
];
// Hamnparkeringen: den andra tomten. Den kan köpas när allt som är öppet i garaget är byggt, så att den aldrig tar mynt
// från garaget. Åtta egna byggen med tolv nivåer var.
export const TOMT_PRIS = 5000;
export const HAMN = [
  { id: 'kaj', ikon: 'kaj', namn: ['Wooden Quay', 'Träkajen'], pris: trappa(900, 2400, 12), timme: 1, bonus: 1, tomt: 1 },
  { id: 'pollare', ikon: 'pollare', namn: ['Bollards', 'Pollare'], pris: trappa(1000, 2500, 12), timme: 1, bonus: 1, tomt: 1 },
  { id: 'segel', ikon: 'segel', namn: ['Sailboats', 'Segelbåtar'], pris: trappa(1100, 2700, 12), timme: 1, bonus: 1, tomt: 1 },
  { id: 'fisk', ikon: 'fisk', namn: ['Fish Market', 'Fiskmarknad'], pris: trappa(1200, 2900, 12), timme: 1, bonus: 1, tomt: 1 },
  { id: 'kran', ikon: 'kran', namn: ['Harbour Crane', 'Hamnkran'], pris: trappa(1300, 3100, 12), timme: 1, bonus: 1, tomt: 1 },
  { id: 'fyr', ikon: 'fyr', namn: ['Lighthouse', 'Fyren'], pris: trappa(1400, 3300, 12), timme: 1, bonus: 1, tomt: 1 },
  { id: 'slinga', ikon: 'slinga', namn: ['String Lights', 'Ljusslingor'], pris: trappa(1500, 3400, 12), timme: 1, bonus: 1, tomt: 1 },
  { id: 'farja', ikon: 'farja', namn: ['Car Ferry', 'Bilfärjan'], pris: trappa(1600, 3600, 12), timme: 1, bonus: 1, tomt: 1 },
];
export const BORTA_MAX_H = 8;       // garaget samlar avgifter i högst 8 timmar
export const FORTSATT_PRIS = 150;   // en krock till när alla tre är förbrukade
export const KROCKAR = 3;
export const START = { mynt: 150, bogser: 2, angra: 3 };

// mynt för en klarad bana: grund efter bananummer, gånger stjärnorna, bossbanan dubbelt
export function myntFor(n, stjarnor, boss) {
  const grund = 25 + Math.min(60, Math.floor(n * 0.9)) + Math.max(0, Math.floor((Math.min(n, 300) - 40) * 0.9));
  return Math.round(grund * [0, 0.6, 0.8, 1][stjarnor] * (boss ? 2 : 1));
}
// dagens gåva: sju kort, ett per dag man spelar (dag 5 en överraskning, dag 7 störst)
export const GAVOR = [
  { mynt: 100 }, { mynt: 150 }, { bogser: 1 }, { mynt: 250 },
  { mynt: 200, bogser: 1, angra: 1, overrask: true }, { mynt: 400 }, { mynt: 800, bogser: 3, stor: true },
];
export const DAGENS_MYNT = 200;      // dagens stockning
export const RUS_MYNT = 60;          // rusningstid: ett mynt per bil i dagens första runda, högst så här många
export const VECKA_MYNT = 120;       // varje bana i veckans fordon
