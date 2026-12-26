# Car Parking Puzzle: Unblock – överlämning (2026-12-26)

Apple ID 6850263712 · bundle `io.eightbitcat.carparkingunblock` · Pages https://8bitcat.github.io/car-parking-puzzle-unblock/
· server https://parking.8bitcat.io (Cloudflare Worker `parking`) · statistik `STATS_APP = 'parking'` · repo 8bitcat/car-parking-puzzle-unblock.

## Läget nu (26 dec 2026, 05:30)
- **Appversion 1.1 (bygge 7) väntar på App Review**, inskick cfd40e82, släpps själv efter godkännande. 1.0.1 är ute. Bygge 7 ligger i TestFlight.
- **Händelsen «Skolbussen är här» väntar på App Review**, inskick 6782cacf, event 6852307851. Syns från 31 dec, pågår 4–10 jan 2027.
- **Självuppdatering 1.0.9 är ute**, samma kod som i 1.1. Ingen självuppdatering går ut medan 1.1 granskas (`slapp.mjs` stoppar).
- **I BALANS** på 1.0.9: 15 mål klaras, 4 gäller inte, 0 missar. Köpprov 6 av 6 med låtsad butik. Ett riktigt köp i TestFlight är inte gjort.
- **Apprapporten:** 29 av 32 förslag är ute, p2 och p7 väntar på Apple, p1 är kvar.
- Spelet har inget Game Center. Allt ligger på `master`.

## Nästa steg när 1.1 är godkänd
1. `node app/tools/asc-ppo.mjs skapa`, titta i utskriften att 9 bilder ligger i varje set med den nya först, sedan `skicka`. När testet är
   godkänt: `starta`. Kör det i minst 14 dagar och släpp ingen ny appversion under tiden (självuppdateringar går bra).
2. `framsteg.mjs --rapport car-parking-puzzle-unblock --klar p2`, och `--klar p7` när händelsen är godkänd, `--klar p1` när testet har startat.
3. Nästa händelse i februari: bara om fordonet eller innehållet är nytt (Apple 2.3.13). Husvagnen, sopbilen och glasstrucken har sina första veckor i januari.

## Släppa och kolla
- Självuppdatering: `node tools/slapp.mjs X.Y.Z "titel"` (från master, allt committat).
  Prova paketet: packa upp det och kör `SPELROT=<mapp> node tools/prov.mjs sv|en|de|fi`.
- `node tools/textbredd.mjs`: får texterna plats i knapparna på alla språk?
- `node app/tools/asc-kvot.mjs [minst]`: Apples delade timkvot. `node app/tools/asc-app.mjs forkoll`: sista kontrollen före `skicka`.
- Omritningens verktyg: `tools/omritning.mjs`, `tools/ark.mjs`, `tools/omritning-sida.py`. Före och efter:
  https://kingensdator.taildec823.ts.net/rapport/car-parking-puzzle-unblock-omritning/

## Klart
- Spelet: 200 banor (5 gator + Nattskiftet), hamnparkeringen, bilalbumet, rusningstid, kompisbanor, guide med Gus (6 steg på riktiga tryck), garage, dagens och veckans stockning,
  kompisar, notiser, butik, 15 språk, Drömgården-grafik i kod, syntljud.
- App Store Connect: texter, nyckelord och bilder (iPhone 6,9" + iPad 13") på 15 språk, 4+, Pussel/Avslappnat,
  gratis i 174 länder utan Kina, App Privacy (6 rader, inget kopplat), DSA, serveraviseringar till /asn, push på App ID:t.
- Server driftsatt och testad (`node server/test.mjs` → SERVERTEST GODKÄNT). Pages med privacy/support/version.json.

## Senare
- AI-ljud (ACE-Step + Stable Audio) som självuppdatering när GPU-kön öppnar.

## Öppna frågor
- Inga. Alla val står i `BESLUT.md` (bl.a. Tips i stället för Blanda, Parkeringskungen $19.99, namnet behålls).

## Bevis
- Byggloggar: `bygg-1.0-b1.log`, `bygg-1.0-b2.log`, `bygg-1.0.log` (bygge 3: «COMPLETE fel=[]», «VALID i TestFlight»).
- Genomspelningar: `node tools/prov.mjs sv|en|de|fi` → «Inga fel», skärmbilder i `shots/`.
- Likhet: `likhetskoll.py` 14 % mot Roller Coaster Builder och Car Wash, 1 % mot Owlstone.
- Butiksbilder: `app/store/skarmbilder/<språk>/`, köpbilden `app/store/iap/granskning.jpg`.

## Arbeta vidare
- Lokalt: `node tools/serve.mjs`, öppna `/?lang=sv&notch=1`. Översättningar: `node tools/i18n.mjs koll`, nya texter med `tools/i18n-lagg.mjs`.
- Bygge: `jobb.mjs ny --ko bygg …` och `kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/car-parking-puzzle-unblock/ios-linux/kor-bygg.sh <version>` (Git Bash: `MSYS_NO_PATHCONV=1`).
- ASC: `node app/tools/asc-app.mjs koll|info|version|bilder|granskning|pris|bygge|skicka|inskick`, köp `asc-iap.mjs lista|allt`, TestFlight `asc-testflight.mjs --bundle io.eightbitcat.carparkingunblock`.
- Server: `bash tools/server-deploy.sh`. Ikonerna: `node tools/ikon.mjs`. Bilder till sidtest och händelse: `node tools/butiksbilder.mjs`. Butiksbilder: `node tools/storebilder.mjs alla iphone69|ipad`.
