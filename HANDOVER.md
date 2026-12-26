# Car Parking Puzzle: Unblock – överlämning (2026-12-26)

Apple ID 6850263712 · bundle `io.eightbitcat.carparkingunblock` · Pages https://8bitcat.github.io/car-parking-puzzle-unblock/
· server https://parking.8bitcat.io (Cloudflare Worker `parking`) · statistik `STATS_APP = 'parking'` · repo 8bitcat/car-parking-puzzle-unblock.

## Läget nu (26 dec 2026)
- **Appversion 1.0.1 är godkänd och ute.** Inget väntar hos Apple.
- **Självuppdatering 1.0.4 är ute:** Nattskiftet (bana 101–200) från 1.0.3 och köpskyddet.
- **I BALANS** på 1.0.4 (`krav.mjs carparkingunblock`, mätt 26 dec): 15 mål klaras, 4 gäller inte, 0 missar. Sex saker i garaget
  öppnas på en klarad bana, se `oppen()` i js/spar.js. Prov: `node tools/balansprov.mjs` och `node tools/prov.mjs`.
- **Apprapporten är klar:** https://kingensdator.taildec823.ts.net/rapport/car-parking-puzzle-unblock/ med 32 förslag.
  Underlag och byggskript: `C:/GamesProjects/kontrolltorn/app/rapporter/_verktyg/carparking/` (`bygg.py`, `ux.mjs`, `film.mjs`, `mock.mjs`).
- Spelet har inget Game Center. Allt ligger på `master`.

## Släppa och kolla
- Självuppdatering: höj VERSION i js/config.js, `node app/paket.mjs`, skriv version, zip och sha256 i version.json, committa, `bash tools/push.sh origin master`.
  Prova paketet: packa upp det och kör `SPELROT=<mapp> node tools/prov.mjs sv|en|de|fi`.
- `node tools/textbredd.mjs`: får texterna plats i knapparna på alla språk?
- `node app/tools/asc-kvot.mjs [minst]`: Apples delade timkvot. `node app/tools/asc-app.mjs forkoll`: sista kontrollen före `skicka`.
- Omritningens verktyg: `tools/omritning.mjs`, `tools/ark.mjs`, `tools/omritning-sida.py`. Före och efter:
  https://kingensdator.taildec823.ts.net/rapport/car-parking-puzzle-unblock-omritning/

## Klart
- Spelet: 100 banor på 5 gator, guide med Gus (6 steg på riktiga tryck), garage, dagens och veckans stockning,
  kompisar, notiser, butik, 15 språk, Drömgården-grafik i kod, syntljud.
- App Store Connect: texter, nyckelord och bilder (iPhone 6,9" + iPad 13") på 15 språk, 4+, Pussel/Avslappnat,
  gratis i 174 länder utan Kina, App Privacy (6 rader, inget kopplat), DSA, serveraviseringar till /asn, push på App ID:t.
- Server driftsatt och testad (`node server/test.mjs` → SERVERTEST GODKÄNT). Pages med privacy/support/version.json.

## Nästa steg när jag väcks
- Bygg förslagen i rapporten när tornet skickar listan. Allt som ändrar myntflödet mäts av «balans fixaren» först.
- Senare: AI-ljud (ACE-Step + Stable Audio) som självuppdatering när GPU-kön öppnar (`node app/paket.mjs` + version.json).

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
- Server: `bash tools/server-deploy.sh`. Ikonen: `node tools/ikon.mjs`. Butiksbilder: `node tools/storebilder.mjs alla iphone69|ipad`.
