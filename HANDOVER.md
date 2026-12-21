# Car Parking Puzzle: Unblock – överlämning

Apple ID 6850263712 · bundle `io.eightbitcat.carparkingunblock` · Pages https://8bitcat.github.io/car-parking-puzzle-unblock/
· server https://parking.8bitcat.io (Cloudflare Worker `parking`) · statistik `STATS_APP = 'parking'`.

## Spelet
- Vanilla JS + canvas, ES-moduler, ingen byggsteg. Starta lokalt: `node tools/serve.mjs` och öppna `/?lang=sv&notch=1`.
- `js/pussel.js` reglerna och lösaren (monoton: en girig lösare avgör lösbarhet och djup). `js/banor.js` 100 banor på
  5 gator, bana 1–2 handgjorda, resten genereras per seed och kontrolleras lösbara. Boss (turistbuss) var 10:e bana.
- Grafik i Drömgården-stilen, allt ritat i kod: `js/kit.js` (ARK), `js/gfx/fordon.js`, `js/gfx/stad.js`, `js/gfx/ui.js`.
  Ikonen och startbilden: `node tools/ikon.mjs` (motivet i `tools/ikon.html`).
- Ljud: egen syntes i `js/ljud.js` (GPU-kön var pausad 21 dec). AI-ljud kan komma som självuppdatering.
- Guiden: `js/guide.js`, 6 steg på riktiga tryck. Texterna på 15 språk i `js/i18n/<kod>.js`
  (`node tools/i18n.mjs koll`, nya texter med `node tools/i18n-lagg.mjs nya.json`).

## Prov
- `node tools/prov.mjs <språk>` spelar guiden och alla skärmar, skärmbilder i `shots/`, felkod vid konsolfel.
- `node tools/storebilder.mjs alla iphone69|ipad` och `… iap` gör butiksbilderna.
- `node server/test.mjs` testar servern (testnyckeln i `.secrets/parking-test.txt`).

## Släpp
- Bygge: kön `jobb.mjs ny --ko bygg …` och `kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/car-parking-puzzle-unblock/ios-linux/kor-bygg.sh <version>`
  (från Git Bash med `MSYS_NO_PATHCONV=1`).
- App Store Connect: `node app/tools/asc-app.mjs koll|info|version|bilder|granskning|pris|bygge|skicka`,
  köpen `node app/tools/asc-iap.mjs lista|allt` (namn ur spelets översättningar, beskrivningar i `tools/i18n/iap.json`).
- TestFlight: `node app/tools/asc-testflight.mjs --bundle io.eightbitcat.carparkingunblock`.
- Självuppdatering: `node app/paket.mjs` + version.json på Pages.
- Server: `bash tools/server-deploy.sh`.

Besluten står i `BESLUT.md`.
