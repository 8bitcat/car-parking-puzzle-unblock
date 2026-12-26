// Bjud in en vän: kompiskoden i texten och appens riktiga App Store-länk (flerspel8.dela, aldrig en egen webbsida).
import { T, klock } from './sprak.js';
import { APP_STORE_ID, NAMN } from './config.js';
export async function bjudIn(kod) {
  const text = T(['Help me clear the traffic jams in Pixelport! Add my friend code {0} in Car Parking Puzzle and let\'s see who unblocks the most streets.', 'Hjälp mig lösa trafikstockningarna i Pixelport! Lägg till min kompiskod {0} i Car Parking Puzzle, så ser vi vem som klarar flest gator.'], kod || '');
  try { return (await window.flerspel8.dela({ id: APP_STORE_ID, text, titel: NAMN })) !== 'avbruten'; } catch { return false; }
}
// dela en text: App Store-länken följer med. → 'delad' | 'kopierad' | 'avbruten'
const delaText = async (text) => { try { return await window.flerspel8.dela({ id: APP_STORE_ID, text, titel: NAMN }); } catch { return 'avbruten'; } };
export const delaJam = (kod) => delaText(T(['I built a traffic jam for you in Car Parking Puzzle! Tap Friends, then Friend jams, and enter the code {0}.', 'Jag har byggt en stockning åt dig i Car Parking Puzzle! Tryck på Kompisar, sedan Kompisbanor, och skriv koden {0}.'], kod));
// dagens stockning: bilden om telefonen kan dela bilder, annars texten
export async function delaDagens({ fil, krock, tid, datum }) {
  const text = T(['Daily jam {0} in Car Parking Puzzle: {1}, crashes: {2}. Everyone gets the same one. Can you beat me?', 'Dagens stockning {0} i Car Parking Puzzle: {1}, krockar: {2}. Alla får samma bana. Slår du mig?'], datum, klock(tid), krock);
  if (fil && navigator.canShare?.({ files: [fil] })) { try { await navigator.share({ files: [fil], text: `${text} https://apps.apple.com/app/id${APP_STORE_ID}` }); return 'delad'; } catch (e) { if (/abort|cancel/i.test(`${e?.name} ${e?.message}`)) return 'avbruten'; } }
  return delaText(text);
}
