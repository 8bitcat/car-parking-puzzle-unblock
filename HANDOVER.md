# Car Parking Puzzle: Unblock – överlämning (2026-12-23)

Apple ID 6850263712 · bundle `io.eightbitcat.carparkingunblock` · Pages https://8bitcat.github.io/car-parking-puzzle-unblock/
· server https://parking.8bitcat.io (Cloudflare Worker `parking`) · statistik `STATS_APP = 'parking'` · repo 8bitcat/car-parking-puzzle-unblock.

## Balansen (23 dec 2026, grenen `balans`, inte släppt)
- I BALANS enligt `krav.mjs` (24 dec): sex saker i garaget öppnas på en klarad bana, se `oppen()` i js/spar.js.
- Bygger på master eed4165 (1.0.2 ute som självuppdatering, appversion 1.0.1 hos Apple). Innehåller också `tools/slapp.mjs` från grenen `sjalvupp`.
- Prov: `node tools/balansprov.mjs` (alla banor lösbara, fem gamla sparfiler, ett erbjudande per pass) och `node tools/prov.mjs`.
- Mätning: `C:/GamesProjects/balansagenten`, `node adaptrar/carparkingunblock.mjs regular 1 --kopia carparkingunblock-balans`.
- Släpp från master: `git merge --ff-only balans` och sedan `node tools/slapp.mjs 1.0.3 "Nattskiftet: 100 nya banor, och mycket mer att bygga i garaget."`.
  Skriptet stannar om en version ligger hos App Review.

## Läget nu (23 dec 2026)
- **1.0 är godkänd och ute** (bygge 3 + 6 köp, inskick 9cc47838 COMPLETE).
- **Självuppdatering 1.0.2 är ute** (omritningen + långa ord får plats i knapparna). Kollad: 1.0-koden hämtar paketet och sha256 stämmer.
- **Appversion 1.0.1 bygge 5 är inskickad** 23 dec 11:06, inskick `3397f375-d2e8-4de4-9c85-83dce52ef32a`, WAITING_FOR_REVIEW,
  AFTER_APPROVAL. Ny appikon, 180 nya App Store-bilder och Nyheter på 15 språk. Bygget innehåller spelversion 1.0.2.
- TestFlight: bygge 5 VALID och IN_BETA_TESTING, Carl INSTALLED.
- App Store-bilderna byts när 1.0.1 godkänns: siffrorna före och efter går inte att jämföra rakt av.
- Spelet har inget Game Center. Allt ligger på `master`; grenen `omritning` är mergad.
- Medan 1.0.1 granskas går ingen självuppdatering ut, bara TestFlight-byggen.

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

## Väntar
- **På Apple:** granskningen av 1.0.1. Inget att göra förrän Apple svarar.

## Nästa steg när jag väcks
- **Godkänd:** 1.0.1 släpps själv. Kolla att butiken visar nya ikonen och bilderna.
- **Avslag:** läs avslaget (`node app/tools/asc-app.mjs inskick`), slå upp i `D:\GamesProjects\APPLE-FEL.md`, rätta,
  bygg nytt (byggkön, `ios-linux/kor-bygg.sh 1.0.1`), `asc-app.mjs bygge` och `skicka` (skickar om samma inskick).
  Ett 4.3-avslag besvaras inte – visa Carl en plan först.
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
