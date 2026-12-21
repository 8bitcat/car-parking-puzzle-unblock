# Car Parking Puzzle: Unblock – överlämning (2026-12-21 kväll)

Apple ID 6850263712 · bundle `io.eightbitcat.carparkingunblock` · Pages https://8bitcat.github.io/car-parking-puzzle-unblock/
· server https://parking.8bitcat.io (Cloudflare Worker `parking`) · statistik `STATS_APP = 'parking'` · repo 8bitcat/car-parking-puzzle-unblock.

## Läget nu
- **1.0 bygge 3 är inskickad till App Review** 2026-12-21 17:15 (svensk tid). Inskicks-id `9cc47838-4d05-4cfe-b506-30aceee07afc`,
  WAITING_FOR_REVIEW, släpps automatiskt efter godkännande (AFTER_APPROVAL). Alla 6 köp ligger i samma inskick
  (inAppPurchaseVersion): bogser $0.99, start $1.99, veteran $2.99, kista $4.99, nyckel $5.99, kung $19.99.
- TestFlight: bygge 1–3 VALID och IN_BETA_TESTING. Carl står som INSTALLED (bygge 3).
- Konceptets fas = «inskickad» (`python fas.py`).
- Inget jobb i byggkön eller i GPU-kön, inga bakgrundsskal, inga vakter.

## Klart
- Spelet: 100 banor på 5 gator, guide med Gus (6 steg på riktiga tryck), garage, dagens och veckans stockning,
  kompisar, notiser, butik, 15 språk, Drömgården-grafik i kod, syntljud.
- App Store Connect: texter, nyckelord och bilder (iPhone 6,9" + iPad 13") på 15 språk, 4+, Pussel/Avslappnat,
  gratis i 174 länder utan Kina, App Privacy (6 rader, inget kopplat), DSA, serveraviseringar till /asn, push på App ID:t.
- Server driftsatt och testad (`node server/test.mjs` → SERVERTEST GODKÄNT). Pages med privacy/support/version.json.

## Väntar
- **På Apple:** granskningen av 1.0 + köpen. Inget att göra förrän Apple svarar.

## Nästa steg när jag väcks
- **Godkänd:** inget att släppa (AFTER_APPROVAL). Skriv release-memory, rapportera till App Store-läget, kör klart.mjs (`--typ slappt`).
- **Avslag:** läs avslaget (`node app/tools/asc-app.mjs inskick`), slå upp i `D:\GamesProjects\APPLE-FEL.md`, rätta,
  bygg nytt (byggkön, `ios-linux/kor-bygg.sh 1.0`), `asc-app.mjs bygge` och `skicka` (skickar om samma inskick).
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
