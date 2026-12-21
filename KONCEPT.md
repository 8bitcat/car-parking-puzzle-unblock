# Car Parking Puzzle: Unblock

*Parkeringspussel (köra ut bilar)* · koncept k-202612191621-3 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-21 15:35:01

**Carls kommentar vid släppet:** Gör detta i drömgården stilen låt fable göra det grafiska

> Tryck ut bilarna ur proppfulla parkeringar i rätt ordning, och ta över stadens parkeringsplatser, en efter en.

Semesterstaden Pixelport har fastnat i en evig trafikstockning, med bilar, glassbilar och turistbussar huller om buller. Du är den nya parkeringsvakten, med katten Gus som assistent. Varje stockning du löser frigör en parkering som du tar över, målar och gör till stadens finaste.

## Namn och sökord
Undertitel: **Unblock cars in traffic jams**. Hette tidigare Parking Jam: Pixel Cars. «Car Parking Puzzle: Unblock» innehåller sökordet «unblock»: de tio första träffarna i App Store har 475 k betyg tillsammans, och 1 av dem har över 100 000. Det ger 55 poäng.

Sökord: parking jam, car puzzle, parking, traffic jam, car escape, unblock, puzzle games

## Grafikstilen (jämförelse, 1–5)
- pixel: genre 4, målgrupp 3, sticker ut 5, bygga 5 = **17** – En parkering ovanifrån med rutnät och små bubbliga bilar passar pixelstilen, ingen av de tio största ser ut så, och kit.js ritar många små fordon, katten Gus och stadsdetaljer snabbt.
- vektor/platt: genre 5, målgrupp 4, sticker ut 2, bygga 5 = **16** – Platta former passar ett rutnätspussel bäst och går fort att bygga, men Flow Free och flera Unblock-kloner ser redan ut så, så spelet smälter in i listan.
- low poly: genre 4, målgrupp 5, sticker ut 2, bygga 2 = **13** – Spelarna känner igen 3D-bilar i low poly från Parking Jam och Tap to Unblock 3D, men därför sticker stilen inte ut, och varje fordonsmodell kostar mycket arbete.

## Så spelas det
- Du ser en parkering full av bilar som pekar åt olika håll.
- Du trycker på bilen närmast utfarten och den kör ut med ett tut.
- Du trycker fel och bilen krockar med en buss: en av tre krockar är förbrukad.
- Du ser att bussen måste ut först, och sedan rinner resten ut.
- Banan är klar med tre stjärnor och mynt.
- Mynten målar nya linjer och planterar blommor på din parkering i stan.
- Var tionde bana kommer en bossbana: en stor turistbuss mitt i allt.

## Kärnloop
- Läs av stockningen
- Tryck ut fordonen i rätt ordning
- Klara banan och få mynt och stjärnor
- Uppgradera din parkering och öppna nästa gata

## Huvudskärmen (skiss)
```
BANA 42   LIV 3   1250 [=]
+----------------------------+
|  ===  UTFART  ===          |
|  [>==]  [ v ]  [<==]       |
|  [ ^ ]  [==>]  [ v ]  [ ^ ]|
|  [==>]  [ ^ ]  [<====]     |
|  [ v ]  [<==]  [ ^ ]       |
|  [BUSS====>]   [ v ]       |
|  ===  UTFART  ===          |
+----------------------------+
| BILAR KVAR 14  KROCK 1/3   |
|[BOGSERA 2][ANGRA 3][BLANDA]|
| SPELA | GARAGET | BUTIK    |
```

## Progression
Stadskartan visar Pixelports gator (Strandvägen → Hamnen → Gamla stan → Flygfältet → Bergsvägen), med 20 banor per gata och nya fordon som ändrar reglerna: bussar som är långa, glassbilar som kör åt två håll, bommar som öppnas och stängs, och tåg som korsar. Mätaren «7/20 till Hamnen» syns hela tiden, och din egen parkering i Garaget växer med varje gata.

## Skäl att komma tillbaka
- Dagens stockning: en svårare bana per dag med en extra belöning och en streak
- Garaget samlar parkeringsavgifter medan du är borta
- Veckans fordon (brandbil, julbuss) med en tillfällig gata att klara

## Notiser
- Lokal: «Dagens stockning i Pixelport väntar. Klarar du den utan krock?»
- Lokal: «Garaget har samlat 300 mynt i parkeringsavgifter.»
- Server: «Din vän Maja har klarat Hamnen. Hinner du ikapp?»

## Pengar och drivkrafter
**Kroken** (de första 30 sekunderna: vad får spelaren att börja och fastna): Första banan har fem bilar. Spelaren trycker på en, den tutar och kör ut och resten rinner ut efter, med mynt och tre stjärnor på 15 sekunder. Banan efter har en buss som måste ut först, och det lilla aha-ögonblicket gör att man vill ha en till.

**Loopen** (kärnloopen och varför man spelar en runda till): Spelaren läser stockningen, trycker ut bilarna och får mynt till garaget. Banorna är korta (30–90 sekunder), gatumätaren visar hur nära nästa gata är och bossbanan var tionde bana lockar.

**Återkomsten** (varför man kommer tillbaka i morgon): Dagens stockning ger en extra belöning och en streak. Garaget samlar parkeringsavgifter medan spelaren är borta, och veckans fordon tar med en tillfällig gata.

**Så tjänar vi pengar** (köpen, priserna och modellen): Köp i appen utan annonser: Bogserpaket 12 kr, Nya garaget 19 kr, Veteranbilar 29 kr, Myntkista 49 kr, Guldnyckeln 59 kr och Parkeringskungen 119 kr.

**Varför man köper** (vad som får spelaren att vilja köpa, och i vilket ögonblick köpet erbjuds): Bogserpaketet visas när sista krocken är förbrukad och bara några bilar är kvar, eftersom en enda bil står mellan spelaren och stjärnorna. Guldnyckeln erbjuds efter första Ångra och Veteranbilarna i Garaget.

**Längre fram med köp** (hur köpen tar spelaren längre fram utan att det blir orättvist): Hjälpmedlen gör svåra banor lättare men löser aldrig hela banan, och varje bana kan spelas om gratis utan väntan. Alla gator och fordon nås utan att betala, och köpen ger bara trygghet och utseende.

## Så får vi folk att betala
Spelet är gratis. Intäkten kommer från hjälpmedel (Bogsera, Ångra), mynt för att fortsätta en bana och en permanent uppgradering. Spelaren köper i ögonblicket då en svår bana nästan är klar och den sista krocken är förbrukad.

- Nya garaget (19 kr): 3 bogseringar, 3 ångra, 1 000 mynt och en gul taxi – erbjuds: En gång efter första gatan, från session 3, och det gäller i 72 timmar
- Bogserpaket (12 kr): 5 bogseringar som lyfter bort valfri bil – erbjuds: När sista krocken är förbrukad och färre än 5 bilar är kvar
- Myntkista (49 kr): 6 000 mynt till fortsättningar och garaget – erbjuds: I butiken
- Guldnyckeln (59 kr): Obegränsat Ångra och dubbla mynt för alltid – erbjuds: I butiken och när spelaren har använt Ångra för första gången
- Veteranbilar (29 kr): Alla bilar ritas om som veteranbilar med eget tut – erbjuds: I Garaget
- Parkeringskungen (119 kr): Allt ovan och 20 bogseringar – erbjuds: I butiken, som jämförelse

Första erbjudandet: Nya garaget visas efter första gatan, tidigast i session 3.. Spelet har inga annonser och ingen energi som tar slut. Varje bana går alltid att lösa och kan alltid spelas om gratis, och köpen bara hjälper.

## Stil
Grafikstil: **pixel** – Pixel fick högst summa (17 mot 16 och 13) eftersom ingen av de tio största för «unblock» är pixelgrafik: de är trärealistiska, platta eller low poly-3D. Stilen passar ändå ett parkeringspussel ovanifrån och är snabbast att bygga med kit.js för alla fordon och stadsmiljön kring Pixelport. (pixelstilen: C:\Users\palss\.claude\rules\pixelstil.md)

Drömgården-stilen: 2×2-pixlar, ljus uppifrån vänster, sel-out-kontur och en varm palett. Parkeringen ses ovanifrån med varm asfalt, målade linjer och små pilar på varje bil. Fordonen är små bubbliga bilar i rött, blått och gult, plus glassbil, turistbuss, traktor och taxi, och var och en guppar och tutar när den kör ut. Katten Gus i reflexväst vinkar vid utfarten. Staden runt om har palmer, strandkiosker och en fyr. Menyerna ser ut som vägskyltar och parkeringsbiljetter.

Palett: #2a1f2d, #5c4a57, #f5e6cc, #e85c3f, #3f9fc4

## Ljud
ACE-Step gör glad sommarpop med ukulele och visslingar per gata. Stable Audio gör tut i olika tonhöjder, motorbrum, krockbonk, klingande mynt och en fanfar när banan är klar.

## Motor
Ny pusselkärna med en egen lösare som gör banor, och menyer, butik, sparfil och notiser från Stone Block Puzzle (Owlstone Blocks)

## Konkurrensen i App Store (App Store-data)
- Parking Jam 3D (Popcore GmbH): 478880 betyg, 4.4★, Free
- Driving Academy: Car Games (Games2win India): 291159 betyg, 4.6★, Free
- Bus Escape: Traffic Jam (ABI GLOBAL LTD.): 143460 betyg, 4.6★, Free
- Car Match - Traffic Puzzle (GRAND GAMES OYUN VE YAZILIM ANONIM SIRKETI): 126356 betyg, 4.7★, Free
- Bus Traffic Fever! (GOODROID,Inc.): 105140 betyg, 4.7★, Free

## Risker
- Genren är full av stora 3D-spel, så sökningen kan bli tuff
- Banorna måste vara lösbara och få en jämn svårighetskurva, vilket kräver en bra lösare
- Carl har valt tycoon framför dekorationslägen, så garaget måste kännas som en egen verksamhet

## Varför
Parkeringspussel är en av de mest sökta casualgenrerna och saknas helt i katalogen. Det går snabbt att bygga, rundorna är korta och tydliga, och hjälpmedlen säljer i exakt det ögonblick spelaren nästan har klarat banan.

Konceptsidan med bilder: tornet → Studio → Öppna sidan
