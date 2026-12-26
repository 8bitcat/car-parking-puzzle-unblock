# BESLUT – Car Parking Puzzle: Unblock

Rekommenderade val som togs utan att fråga (uppdraget 2026-12-21: «fråga inte Carl, ta de rekommenderade valen»). En rad per beslut.

- 2026-12-21 Namnet «Car Parking Puzzle: Unblock» var ledigt och är reserverat i App Store Connect (Apple ID 6850263712, bundle io.eightbitcat.carparkingunblock, App ID 29HJTQU8G4). App Privacy och DSA satta.
- 2026-12-21 Grund: byggkedjan (app/, ios-linux/, ASC-verktygen) och de gemensamma hjälpfilerna (stats8, flerspel8, appupdate, rate, shop, vanner, notify) kopieras från Roller Coaster Builder: Idle, som gick hela vägen till inskick 20 dec. Pusselkärnan, lösaren, banorna, grafiken, menyerna och texterna skrivs nya, så att likhetskollen (4.3) håller sig långt under 30 %.
- 2026-12-21 Grafikstil: pixel enligt konceptet och Carls kommentar, alltså Drömgården-stilen (kit.js, 2×2-pixlar överallt). Fable ritar allt i kod.
- 2026-12-21 Ljud i 1.0: spelets egen syntes (tut i olika tonhöjder, motor, krockbonk, mynt, fanfar och en ukulele-slinga per gata). Hela GPU-kön står pausad (17 jobb, 21 dec), samma läge och val som Roller Coaster Builder 20 dec. AI-ljudet (ACE-Step + Stable Audio) läggs i kön när den öppnar och kommer som självuppdatering.
- 2026-12-21 Verktyget «Blanda» i konceptet blev «Tips» (gratis, visar en bil som kan köra ut nu). Blanda kan ge omöjliga lägen och förklaras dåligt; Tips gör att varje bana går att klara utan köp (grundregel om rättvis betalning).
- 2026-12-21 Köpen följer konceptets betalplan men med prisstegen G3 (minst ett köp ≥ $19.99): Bogserpaket $0.99, Nya garaget $1.99 (startpaket), Veteranbilar $2.99, Myntkista $4.99, Guldnyckeln $5.99 (populär), Parkeringskungen $19.99 (konceptet sa 119 kr).
- 2026-12-21 Startpaketet visas en gång, från session 3 och efter bana 6, i 72 timmar.
- 2026-12-21 Notisfrågan ställs efter bana 2 (när guiden är klar), aldrig vid första start.
- 2026-12-21 Guiden (9 steg med parkeringsvakten Gus) går vidare först när spelaren trycker på den utpekade bilen eller knappen; bara förklaringssteg har «Nästa». Den kan hoppas över och startas igen i Inställningar.
- 2026-12-21 Kompisar: egen server parking.8bitcat.io (Cloudflare Worker, kopia av Roller Coaster Builders), spelet rapporterar veckans utkörda bilar. «Ny kod» i Kompisar raderar allt på servern (integritetspolicyn hänvisar dit).
- 2026-12-21 App Privacy ändrad från «samlar inte in data» till 6 rader, inget kopplat till användaren: User ID + Gameplay Content (kompisarna), Purchase History (ASN), statistiken (Product Interaction, Device ID, Other Diagnostic Data).
- 2026-12-21 Kategori Spel → Pussel + Avslappnat, 4+, gratis i 174 länder utan Kina, släpps automatiskt efter godkännande. Texter och köp på alla 15 språk.
- 2026-12-21 Appikonen: parkering ovanifrån med en röd bil som kör ut genom luckan och Gus som vinkar (tools/ikon.html, 64×64 ×16).
- 2026-12-21 Guiden kortad från 9 till 6 steg (regeln 3–6, påpekat av App Store-läget): «Spela» i garaget går direkt till bana 2 och slutsteget med Nästa är borttaget.
- 2026-12-21 Namnet behålls: appen står inte i NAMNVAL.md, «Unblock» är ett vanligt verb och inget annat spels hela namn. Nyckelorden «parking jam» och «car out» (andra spels namn) togs bort.
- 2026-12-21 iPad: större rutor (upp till 52) och bredare menyer när skärmen är bred, så att iPad-bilderna visar riktigt spel i full storlek. Bygge 3 är det som skickas in.
- 2026-12-21 Inskickad: 1.0 bygge 3 med 6 köp (inskick 9cc47838), släpps automatiskt efter godkännande.
- 2026-12-22 Omritning med Opus 5.6 (OMRITNING.md): all grafik omritad i Drömgården-stilen, banor och regler oförändrade. Ligger på grenen `omritning` som spelversion 1.0.1, eftersom 1.0 väntar på granskning; inskicket rörs inte.
- 2026-12-22 Menyernas svarta bakgrund blev mörka brädor, och spelets knappar fick en egen panel så att text och knappar inte ligger ovanpå hus och träd.
- 2026-12-22 Gus fick keps, bilarna finns i tre modeller (sedan, halvkombi, takräcke) och tåget går på räls som ligger kvar när det har kört.
- 2026-12-22 Rättat på köpet: «DAGENS STOCKNING» låg bakom mynten, kassans text gick in under Hämta, och alla knappar är minst 44 punkter höga att träffa.
- 2026-12-22 Ny appikon med större bilar och Gus. Den och nya App Store-bilder går ut i appversion 1.0.1 direkt efter att 1.0 är godkänd.
- 2026-12-22 TestFlight 1.0 (4) med omritningen är ute till Carl. Självuppdateringen 1.0.1 väntar på att 1.0 godkänns.
- 2026-12-23 Långa ord (turkiska, spanska, malajiska, polska) gick utanför knapparna: ikonen släpps när texten behöver platsen, och turkiska julbussen heter «NOEL ARACI». Ute som 1.0.2. Kollas med `node tools/textbredd.mjs`.
- 2026-12-23 1.0 godkänd. Självuppdatering 1.0.2 ute och appversion 1.0.1 (5) inskickad (3397f375) med ny ikon och nya bilder. App Store-texterna i övrigt oförändrade, bara Nyheter är ny.
- 2026-12-23 Balansen (grenen `balans`): garaget har 13 saker med 16 nivåer i stället för 7 med 2–3. Ingen nivå kostar mer än i 1.0.2. Varje nivå ger både avgift per timme och +1 % mynt från varje stockning, så att spelandet ger mer än bortavaron.
- 2026-12-23 Timavgifterna är kraftigt sänkta (fullt garage förr 1 716 per timme, nu 264 fast det är mycket större). Det som låg i kassan vid uppdateringen betalas ut enligt de gamla avgifterna.
- 2026-12-23 Nattskiftet: bana 101–200 är samma fem gator efter solnedgången, med fler specialfordon och djupare stockningar. Bana 1–100 är oförändrade. Alla banor löses av spelets egen lösare.
- 2026-12-23 Gåvans påslag räknar speldagar och sjunker aldrig. Högst ett erbjudande per pass visar sig självt. «Populärast» och «värt mer än tre gånger priset» är borttagna, eftersom inget styrkte dem.
- 2026-12-23 Den gula taxin i Nya garaget (köp) visades aldrig i spelet. Nu är var tredje vanlig bil en taxi för den som har köpt paketet.
- 2026-12-24 Något nytt varje dag i 14 dagar: de sex nya sakerna i garaget öppnas nu när en viss bana är klarad (93, 104, 113, 127, 135, 146) i stället för på en hel gata, och raden säger «Klara bana 113». Automaten, kiosken, laddarna och taket fick nya första priser (415, 460, 497, 540), alla under priserna i 1.0.2 och öppna på samma gata som då. Mätt: 14 av 14 dagar i åtta frön, allt upplåst dag 22. `krav.mjs`: I BALANS.
- 2026-12-26 Apprapporten är klar (sex flikar, 32 förslag): https://kingensdator.taildec823.ts.net/rapport/car-parking-puzzle-unblock/. Den gäller 1.0.4. Störst: «Hoppa över» under bilen, rutan när krockarna är slut och tåget som försvinner (js/spel.js, avfärden startar aldrig). Balansen klarar alla mål.
