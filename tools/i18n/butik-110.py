# App Store-texterna till 1.1 på 15 språk: 200 banor, Nattskiftet, hamnen, rusningstid, albumet, kompisarna.
# Körs en gång: python tools/i18n/butik-110.py  (styckena i beskrivningen har samma ordning på alla språk)
import json, re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
# promo, rubrik3, tillägg3, tillägg4, text5, tillägg7, nytt
N = {
'en': ("200 traffic jams to solve, a second car park by the harbour and an album with 24 car stickers. Tap the cars out of jam-packed car parks in the right order.",
 "200 LEVELS, NEW RULES", "After Hill Road the Night Shift opens: 100 more levels under the street lamps, with several rules at once.",
 "There are 13 things to build, and then a second car park down by the harbour with a crane, a lighthouse and a car ferry.",
 "A harder daily jam that is the same for everyone, a daily gift that grows through the week, and Peak Hour, where new cars roll in for 75 seconds. The vehicle of the week has its own street: the Christmas bus in December, then the school bus, the caravan, the bin truck, the ice cream truck and the fire truck take turns. Every vehicle you get out counts towards the car album with 24 stickers.",
 "Compare your result in the daily jam, or build your own jam and send it to a friend.",
 "• 100 new levels: the Night Shift\n• A second car park by the harbour with eight things to build\n• Peak Hour: 75 seconds of new cars rolling in\n• The car album with 24 stickers\n• The same daily jam as your friends, and build your own jam to send to a friend\n• Four new vehicles of the week, starting with the school bus\n• All of Pixelport is redrawn"),
'sv': ("200 stockningar att lösa, en andra parkering nere i hamnen och ett album med 24 bilmärken. Tryck ut bilarna ur proppfulla parkeringar i rätt ordning.",
 "200 BANOR, NYA REGLER", "Efter Bergsvägen öppnar Nattskiftet: 100 banor till i lyktornas sken, med flera regler på en gång.",
 "Det finns 13 saker att bygga, och sedan en andra parkering nere i hamnen med kran, fyr och bilfärja.",
 "En svårare stockning varje dag som är likadan för alla, en daglig gåva som växer under veckan och Rusningstid, där nya bilar rullar in i 75 sekunder. Veckans fordon har en egen gata: julbussen i december, sedan turas skolbussen, husvagnen, sopbilen, glasstrucken och brandbilen om. Varje fordon du kör ut räknas i bilalbumet med 24 märken.",
 "Jämför resultatet i dagens stockning, eller bygg en egen stockning och skicka den till en kompis.",
 "• 100 nya banor: Nattskiftet\n• En andra parkering i hamnen med åtta saker att bygga\n• Rusningstid: nya bilar rullar in i 75 sekunder\n• Bilalbumet med 24 märken\n• Samma dagliga stockning som kompisarna, och bygg en egen att skicka till en kompis\n• Fyra nya fordon som veckans fordon, med skolbussen först\n• Hela Pixelport är omritat"),
'de': ("200 Staus zum Lösen, ein zweiter Parkplatz am Hafen und ein Album mit 24 Auto-Stickern. Tippe die Autos in der richtigen Reihenfolge aus vollen Parkplätzen.",
 "200 LEVELS, NEUE REGELN", "Nach der Bergstraße beginnt die Nachtschicht: 100 weitere Levels im Laternenlicht, mit mehreren Regeln auf einmal.",
 "Es gibt 13 Dinge zu bauen, und danach einen zweiten Parkplatz unten am Hafen mit Kran, Leuchtturm und Autofähre.",
 "Ein kniffligerer Tagesstau, der für alle gleich ist, ein Tagesgeschenk, das im Lauf der Woche wächst, und die Stoßzeit, in der 75 Sekunden lang neue Autos hereinrollen. Das Fahrzeug der Woche hat eine eigene Straße: der Weihnachtsbus im Dezember, danach wechseln sich Schulbus, Wohnwagen, Müllwagen, Eis-Truck und Feuerwehrauto ab. Jedes Fahrzeug, das du rausfährst, zählt fürs Autoalbum mit 24 Stickern.",
 "Vergleiche dein Ergebnis im Tagesstau oder bau einen eigenen Stau und schick ihn an Freunde.",
 "• 100 neue Levels: die Nachtschicht\n• Ein zweiter Parkplatz am Hafen mit acht Bauten\n• Stoßzeit: 75 Sekunden lang rollen neue Autos herein\n• Das Autoalbum mit 24 Stickern\n• Derselbe Tagesstau wie deine Freunde, und eigene Staus zum Verschicken\n• Vier neue Fahrzeuge der Woche, zuerst der Schulbus\n• Ganz Pixelport ist neu gezeichnet"),
'fr': ("200 embouteillages à résoudre, un deuxième parking au port et un album de 24 stickers. Fais sortir les voitures des parkings bondés dans le bon ordre.",
 "200 NIVEAUX, NOUVELLES RÈGLES", "Après la Route de la Colline, l'Équipe de nuit prend le relais : 100 niveaux de plus à la lueur des lampadaires, avec plusieurs règles à la fois.",
 "Il y a 13 choses à construire, puis un deuxième parking au port avec une grue, un phare et un ferry.",
 "Un embouteillage du jour plus corsé, le même pour tout le monde, un cadeau du jour qui grandit au fil de la semaine, et l'Heure de pointe, où de nouvelles voitures arrivent pendant 75 secondes. Le véhicule de la semaine a sa propre rue : le bus de Noël en décembre, puis le bus scolaire, la caravane, le camion-poubelle, le camion de glaces et le camion de pompiers à tour de rôle. Chaque véhicule sorti compte pour l'album auto et ses 24 stickers.",
 "Compare ton résultat à l'embouteillage du jour, ou construis le tien et envoie-le à un ami.",
 "• 100 nouveaux niveaux : l'Équipe de nuit\n• Un deuxième parking au port avec huit constructions\n• Heure de pointe : de nouvelles voitures arrivent pendant 75 secondes\n• L'album auto et ses 24 stickers\n• Le même embouteillage du jour que tes amis, et les tiens à construire et à envoyer\n• Quatre nouveaux véhicules de la semaine, à commencer par le bus scolaire\n• Tout Pixelport est redessiné"),
'es': ("200 atascos por resolver, un segundo aparcamiento en el puerto y un álbum con 24 pegatinas. Saca los coches de aparcamientos abarrotados en el orden correcto.",
 "200 NIVELES, NUEVAS REGLAS", "Después de Calle de la Colina empieza el Turno de noche: 100 niveles más a la luz de las farolas, con varias reglas a la vez.",
 "Hay 13 cosas que construir, y después un segundo aparcamiento en el puerto con una grúa, un faro y un ferri.",
 "Un atasco diario más difícil que es igual para todos, un regalo diario que crece a lo largo de la semana y la Hora punta, en la que entran coches nuevos durante 75 segundos. El vehículo de la semana tiene su propia calle: el autobús de Navidad en diciembre, y luego se turnan el autobús escolar, la caravana, el camión de la basura, el camión de helados y el de bomberos. Cada vehículo que sacas cuenta para el álbum de coches con 24 pegatinas.",
 "Compara tu resultado en el atasco diario, o construye tu propio atasco y envíaselo a un amigo.",
 "• 100 niveles nuevos: el Turno de noche\n• Un segundo aparcamiento en el puerto con ocho cosas que construir\n• Hora punta: entran coches nuevos durante 75 segundos\n• El álbum de coches con 24 pegatinas\n• El mismo atasco diario que tus amigos, y construye el tuyo para enviarlo\n• Cuatro vehículos de la semana nuevos, empezando por el autobús escolar\n• Todo Pixelport está redibujado"),
'it': ("200 ingorghi da risolvere, un secondo parcheggio al porto e un album con 24 adesivi. Fai uscire le auto dai parcheggi pieni nell'ordine giusto.",
 "200 LIVELLI, NUOVE REGOLE", "Dopo Via della Collina comincia il Turno di notte: altri 100 livelli alla luce dei lampioni, con più regole insieme.",
 "Ci sono 13 cose da costruire, e poi un secondo parcheggio giù al porto con una gru, un faro e un traghetto.",
 "Un ingorgo del giorno più difficile e uguale per tutti, un regalo del giorno che cresce durante la settimana e l'Ora di punta, in cui arrivano nuove auto per 75 secondi. Il veicolo della settimana ha la sua strada: il bus di Natale a dicembre, poi a turno lo scuolabus, la roulotte, il camion dei rifiuti, il camion dei gelati e quello dei pompieri. Ogni veicolo che fai uscire conta per l'album delle auto con 24 adesivi.",
 "Confronta il tuo risultato nell'ingorgo del giorno, oppure costruisci il tuo ingorgo e mandalo a un amico.",
 "• 100 nuovi livelli: il Turno di notte\n• Un secondo parcheggio al porto con otto cose da costruire\n• Ora di punta: nuove auto in arrivo per 75 secondi\n• L'album delle auto con 24 adesivi\n• Lo stesso ingorgo del giorno dei tuoi amici, e il tuo da costruire e mandare\n• Quattro nuovi veicoli della settimana, a partire dallo scuolabus\n• Tutta Pixelport è stata ridisegnata"),
'pt': ("200 engarrafamentos para resolver, um segundo estacionamento no porto e um álbum com 24 figurinhas. Tire os carros dos estacionamentos na ordem certa.",
 "200 NÍVEIS, NOVAS REGRAS", "Depois da Estrada da Colina começa o Turno da noite: mais 100 níveis à luz dos postes, com várias regras ao mesmo tempo.",
 "São 13 coisas para construir e, depois, um segundo estacionamento no porto com um guindaste, um farol e uma balsa.",
 "Um engarrafamento diário mais difícil e igual para todos, um presente diário que cresce ao longo da semana e a Hora do rush, em que carros novos chegam durante 75 segundos. O veículo da semana tem sua própria rua: o ônibus de Natal em dezembro e, depois, o ônibus escolar, o trailer, o caminhão de lixo, o caminhão de sorvete e o caminhão de bombeiros se revezam. Cada veículo que sai conta para o álbum de carros com 24 figurinhas.",
 "Compare seu resultado no engarrafamento diário, ou construa o seu e mande para um amigo.",
 "• 100 níveis novos: o Turno da noite\n• Um segundo estacionamento no porto com oito coisas para construir\n• Hora do rush: carros novos chegando durante 75 segundos\n• O álbum de carros com 24 figurinhas\n• O mesmo engarrafamento diário dos seus amigos, e construa o seu para mandar\n• Quatro novos veículos da semana, começando pelo ônibus escolar\n• Pixelport foi toda redesenhada"),
'nl': ("200 files om op te lossen, een tweede parkeerplaats aan de haven en een album met 24 autostickers. Tik de auto's in de juiste volgorde weg.",
 "200 LEVELS, NIEUWE REGELS", "Na de Heuvelweg begint de Nachtdienst: nog 100 levels bij lantaarnlicht, met meerdere regels tegelijk.",
 "Er zijn 13 dingen om te bouwen, en daarna een tweede parkeerplaats aan de haven met een kraan, een vuurtoren en een autoveer.",
 "Elke dag een moeilijkere file die voor iedereen hetzelfde is, een dagcadeau dat door de week groeit, en de Spitsuur, waarin 75 seconden lang nieuwe auto's binnenrollen. Het voertuig van de week heeft een eigen straat: de kerstbus in december, daarna wisselen de schoolbus, de caravan, de vuilniswagen, de ijstruck en de brandweerauto elkaar af. Elk voertuig dat je wegrijdt telt mee voor het autoalbum met 24 stickers.",
 "Vergelijk je resultaat in de dagelijkse file, of bouw je eigen file en stuur hem naar een vriend.",
 "• 100 nieuwe levels: de Nachtdienst\n• Een tweede parkeerplaats aan de haven met acht dingen om te bouwen\n• Spitsuur: 75 seconden lang nieuwe auto's\n• Het autoalbum met 24 stickers\n• Dezelfde dagelijkse file als je vrienden, en bouw er zelf een om te versturen\n• Vier nieuwe voertuigen van de week, met de schoolbus als eerste\n• Heel Pixelport is opnieuw getekend"),
'da': ("200 trafikpropper at løse, en ekstra parkeringsplads ved havnen og et album med 24 bilmærker. Tryk bilerne ud af propfyldte pladser i den rigtige rækkefølge.",
 "200 BANER, NYE REGLER", "Efter Bakkevejen åbner Nattevagten: 100 baner mere i lygteskær, med flere regler på én gang.",
 "Der er 13 ting at bygge, og bagefter en ekstra parkeringsplads nede ved havnen med kran, fyrtårn og bilfærge.",
 "En sværere kø hver dag, som er ens for alle, en daglig gave, der vokser i løbet af ugen, og Myldretid, hvor nye biler ruller ind i 75 sekunder. Ugens køretøj har sin egen gade: julebussen i december, og derefter skiftes skolebussen, campingvognen, skraldebilen, istrucken og brandbilen. Hvert køretøj, du får ud, tæller med i bilalbummet med 24 mærker.",
 "Sammenlign resultatet i dagens kø, eller byg din egen kø, og send den til en ven.",
 "• 100 nye baner: Nattevagten\n• En ekstra parkeringsplads ved havnen med otte ting at bygge\n• Myldretid: nye biler ruller ind i 75 sekunder\n• Bilalbummet med 24 mærker\n• Samme daglige kø som dine venner, og byg din egen at sende til en ven\n• Fire nye køretøjer som ugens køretøj, med skolebussen først\n• Hele Pixelport er tegnet om"),
'nb': ("200 trafikkorker å løse, en ekstra parkeringsplass ved havna og et album med 24 bilmerker. Trykk bilene ut av stappfulle plasser i riktig rekkefølge.",
 "200 NIVÅER, NYE REGLER", "Etter Bakkeveien åpner Nattskiftet: 100 nivåer til i lyktelys, med flere regler på én gang.",
 "Det er 13 ting å bygge, og deretter en ekstra parkeringsplass nede ved havna med kran, fyr og bilferje.",
 "En vanskeligere kø hver dag som er lik for alle, en daglig gave som vokser gjennom uken, og Rushtid, der nye biler ruller inn i 75 sekunder. Ukens kjøretøy har sin egen gate: julebussen i desember, og deretter bytter skolebussen, campingvogna, søppelbilen, istrucken og brannbilen på. Hvert kjøretøy du får ut, teller i bilalbumet med 24 merker.",
 "Sammenlign resultatet i dagens kø, eller bygg din egen kø og send den til en venn.",
 "• 100 nye nivåer: Nattskiftet\n• En ekstra parkeringsplass ved havna med åtte ting å bygge\n• Rushtid: nye biler ruller inn i 75 sekunder\n• Bilalbumet med 24 merker\n• Samme daglige kø som vennene dine, og bygg din egen å sende til en venn\n• Fire nye kjøretøy som ukens kjøretøy, med skolebussen først\n• Hele Pixelport er tegnet på nytt"),
'fi': ("200 ruuhkaa ratkaistavaksi, toinen parkkipaikka satamassa ja albumi, jossa on 24 autotarraa. Napauta autot ulos täysiltä parkkipaikoilta oikeassa järjestyksessä.",
 "200 TASOA, UUDET SÄÄNNÖT", "Mäkitien jälkeen alkaa Yövuoro: vielä 100 tasoa katulamppujen valossa, useita sääntöjä yhtä aikaa.",
 "Rakennettavaa on 13 kohdetta, ja sen jälkeen toinen parkkipaikka satamassa: nosturi, majakka ja autolautta.",
 "Vaikeampi päivän ruuhka, joka on kaikille sama, päivittäinen lahja, joka kasvaa viikon mittaan, ja Ruuhka-aika, jossa uusia autoja ajaa sisään 75 sekunnin ajan. Viikon ajoneuvolla on oma katunsa: joulukuussa joulubussi, ja sen jälkeen vuorottelevat koulubussi, asuntovaunu, roska-auto, jäätelörekka ja paloauto. Jokainen ulos ajettu ajoneuvo lasketaan autoalbumiin, jossa on 24 tarraa.",
 "Vertaa tulostasi päivän ruuhkassa tai rakenna oma ruuhka ja lähetä se kaverille.",
 "• 100 uutta tasoa: Yövuoro\n• Toinen parkkipaikka satamassa ja kahdeksan rakennuskohdetta\n• Ruuhka-aika: uusia autoja 75 sekunnin ajan\n• Autoalbumi, jossa on 24 tarraa\n• Sama päivän ruuhka kuin kavereilla, ja oma ruuhka kaverille lähetettäväksi\n• Neljä uutta viikon ajoneuvoa, ensimmäisenä koulubussi\n• Koko Pixelport on piirretty uudelleen"),
'pl': ("200 korków do rozładowania, drugi parking w porcie i album z 24 naklejkami. Stukaj w auta w dobrej kolejności, by wyjechały z zatłoczonych parkingów.",
 "200 POZIOMÓW, NOWE ZASADY", "Po Drodze Górskiej zaczyna się Nocna zmiana: kolejne 100 poziomów w świetle latarni, z kilkoma zasadami naraz.",
 "Do zbudowania jest 13 rzeczy, a potem drugi parking w porcie z dźwigiem, latarnią morską i promem.",
 "Trudniejszy korek dnia, taki sam dla wszystkich, codzienny prezent, który rośnie przez cały tydzień, i Godziny szczytu, gdy przez 75 sekund wjeżdżają nowe auta. Pojazd tygodnia ma własną ulicę: w grudniu świąteczny autobus, a potem na zmianę gimbus, przyczepa kempingowa, śmieciarka, ciężarówka z lodami i wóz strażacki. Każdy pojazd, który wyjedzie, liczy się do albumu aut z 24 naklejkami.",
 "Porównaj wynik w korku dnia albo zbuduj własny korek i wyślij go znajomemu.",
 "• 100 nowych poziomów: Nocna zmiana\n• Drugi parking w porcie i osiem rzeczy do zbudowania\n• Godziny szczytu: nowe auta wjeżdżają przez 75 sekund\n• Album aut z 24 naklejkami\n• Ten sam korek dnia co u znajomych, a własny korek możesz zbudować i wysłać\n• Cztery nowe pojazdy tygodnia, na początek gimbus\n• Całe Pixelport jest narysowane od nowa"),
'tr': ("Çözülecek 200 trafik, limanda ikinci bir otopark ve 24 çıkartmalı araba albümü. Tıklım tıklım otoparklardaki arabaları doğru sırayla dokunarak çıkar.",
 "200 BÖLÜM, YENİ KURALLAR", "Tepe Yolu'ndan sonra Gece vardiyası başlar: sokak lambalarının ışığında, birkaç kuralın bir arada olduğu 100 bölüm daha.",
 "Kurulacak 13 şey var, sonra da limanda vinci, deniz feneri ve araba vapuruyla ikinci bir otopark.",
 "Herkese aynı gelen, daha zor bir günün trafiği, hafta boyunca büyüyen günlük hediye ve 75 saniye boyunca yeni arabaların girdiği Yoğun saat. Haftanın aracının kendi sokağı var: aralıkta Noel otobüsü, sonra sırayla okul aracı, karavan, çöp kamyonu, dondurma kamyonu ve itfaiye aracı. Çıkardığın her araç, 24 çıkartmalı araba albümüne sayılır.",
 "Günün trafiğinde sonucunu karşılaştır ya da kendi trafiğini kur ve bir arkadaşına gönder.",
 "• 100 yeni bölüm: Gece vardiyası\n• Limanda, kurulacak sekiz şeyle ikinci bir otopark\n• Yoğun saat: 75 saniye boyunca yeni arabalar girer\n• 24 çıkartmalı araba albümü\n• Arkadaşlarınla aynı günün trafiği; kendi trafiğini de kurup gönderebilirsin\n• İlki okul aracı olmak üzere dört yeni haftanın aracı\n• Pixelport baştan sona yeniden çizildi"),
'id': ("200 kemacetan untuk diurai, tempat parkir kedua di pelabuhan, dan album berisi 24 stiker mobil. Ketuk mobil keluar dengan urutan yang tepat.",
 "200 LEVEL, ATURAN BARU", "Setelah Jalan Bukit, Sif malam dibuka: 100 level lagi di bawah lampu jalan, dengan beberapa aturan sekaligus.",
 "Ada 13 hal untuk dibangun, lalu tempat parkir kedua di pelabuhan dengan derek, mercusuar, dan feri mobil.",
 "Kemacetan harian yang lebih sulit dan sama untuk semua orang, hadiah harian yang makin besar sepanjang minggu, dan Jam sibuk, saat mobil baru terus masuk selama 75 detik. Kendaraan minggu ini punya jalannya sendiri: bus Natal di bulan Desember, lalu bergantian bus sekolah, karavan, truk sampah, truk es krim, dan mobil pemadam kebakaran. Setiap kendaraan yang keluar dihitung untuk album mobil dengan 24 stiker.",
 "Bandingkan hasilmu di kemacetan harian, atau buat kemacetanmu sendiri dan kirim ke teman.",
 "• 100 level baru: Sif malam\n• Tempat parkir kedua di pelabuhan dengan delapan hal untuk dibangun\n• Jam sibuk: mobil baru terus masuk selama 75 detik\n• Album mobil dengan 24 stiker\n• Kemacetan harian yang sama dengan temanmu, dan buat sendiri untuk dikirim\n• Empat kendaraan minggu ini yang baru, dimulai dari bus sekolah\n• Seluruh Pixelport digambar ulang"),
'ms': ("200 kesesakan untuk dileraikan, tempat parkir kedua di pelabuhan dan album dengan 24 pelekat kereta. Ketik kereta keluar mengikut urutan yang betul.",
 "200 TAHAP, PERATURAN BAHARU", "Selepas Jalan Bukit, Syif malam dibuka: 100 tahap lagi di bawah cahaya lampu jalan, dengan beberapa peraturan serentak.",
 "Ada 13 benda untuk dibina, kemudian tempat parkir kedua di pelabuhan dengan kren, rumah api dan feri kereta.",
 "Kesesakan harian yang lebih mencabar dan sama untuk semua orang, hadiah harian yang bertambah sepanjang minggu, dan Waktu sibuk, apabila kereta baharu terus masuk selama 75 saat. Kenderaan minggu ini ada jalannya sendiri: bas Krismas pada bulan Disember, kemudian bas sekolah, karavan, lori sampah, trak aiskrim dan kereta bomba bergilir-gilir. Setiap kenderaan yang keluar dikira untuk album kereta dengan 24 pelekat.",
 "Bandingkan keputusan kamu dalam kesesakan harian, atau bina kesesakan sendiri dan hantar kepada kawan.",
 "• 100 tahap baharu: Syif malam\n• Tempat parkir kedua di pelabuhan dengan lapan benda untuk dibina\n• Waktu sibuk: kereta baharu terus masuk selama 75 saat\n• Album kereta dengan 24 pelekat\n• Kesesakan harian yang sama dengan kawan kamu, dan bina sendiri untuk dihantar\n• Empat kenderaan minggu ini yang baharu, bermula dengan bas sekolah\n• Seluruh Pixelport dilukis semula"),
}
N = {k: list(v) for k, v in N.items()}
N['nl'][4] = N['nl'][4].replace('en de Spitsuur, waarin', 'en het Spitsuur, waarin')
def beskr(d, n):
    p = d.split('\n\n')
    assert len(p) == 11, len(p)
    if n[1] in p[3]: raise SystemExit('redan kört')
    p[3] = n[1] + '\n' + p[3].split('\n', 1)[1] + ' ' + n[2]
    p[4] += ' ' + n[3]
    p[5] = p[5].split('\n')[0] + '\n' + n[4]
    p[7] += ' ' + n[5]
    return '\n\n'.join(p)
def koll(l, promo, d, nytt):
    assert len(promo) <= 170, (l, 'promo', len(promo))
    assert len(d) <= 4000, (l, 'beskrivning', len(d))
    assert '—' not in promo + d + nytt
    print(l, 'promo', len(promo), 'beskrivning', len(d), 'nytt', len(nytt))
ut = []
for l, n in N.items():
    if l in ('en', 'sv'):
        f = os.path.join(R, 'app', 'appstore-en.md' if l == 'en' else 'appstore.md')
        t = open(f, encoding='utf8').read()
        def byt(namn, fn):
            global t
            m = re.search(r'(\*\*' + re.escape(namn) + r'\*\*[^\n]*\n```\n)(.*?)(\n```)', t, re.S)
            v = fn(m.group(2)); t = t[:m.start(2)] + v + t[m.end(2):]; return v
        p = byt('Promotional Text', lambda _: n[0]); d = byt('Description', lambda x: beskr(x, n)); w = byt("What's New", lambda _: n[6])
        if l == 'en':
            def noter(x):
                x = x.replace('The map has five streets with 20 levels each.', 'There are 200 levels: five streets with 20 levels each and the Night Shift with 100. Peak Hour (75 seconds, opens after level 15), the daily jam and the vehicle of the week are on the map screen.')
                x = x.replace('no user generated content, no gambling', 'no text or pictures from players, no gambling')
                x = x.replace('Adding a friend\'s code shows how far the friend has come.', 'Adding a friend\'s code shows how far the friend has come and the result in today\'s daily jam. A player can also place vehicles on an empty car park and send that puzzle to a friend they have added, or share a six-character code for it; it holds only vehicles and arrows, no text or pictures, and there is no public list of player puzzles.')
                assert x.count('200 levels') == 1 and 'no public list' in x and 'no text or pictures from players' in x
                return x
            byt('Notes', noter)
        ut.append((f, t))
    else:
        f = os.path.join(R, 'tools', 'i18n', f'butik-{l}.json')
        j = json.load(open(f, encoding='utf8')); s = j['store']
        p = s['promo'] = n[0]; d = s['description'] = beskr(s['description'], n); w = s['whatsNew'] = n[6]
        ut.append((f, json.dumps(j, ensure_ascii=False, indent=2 if '\n  ' in open(f, encoding='utf8').read() else None) + '\n'))
    koll(l, p, d, w)
for f, t in ut: open(f, 'w', encoding='utf8', newline='\n').write(t)
