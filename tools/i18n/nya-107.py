import json
L=['de','fr','es','it','pt','nl','da','nb','fi','pl','tr','id','ms']
R='''Small Cars|Kleinwagen|Petites voitures|Coches pequeños|Auto piccole|Carros pequenos|Kleine auto's|Småbiler|Småbiler|Pikkuautot|Małe auta|Küçük arabalar|Mobil kecil|Kereta kecil
Buses|Busse|Bus|Autobuses|Autobus|Ônibus|Bussen|Busser|Busser|Bussit|Autobusy|Otobüsler|Bus|Bas
Specials|Besondere|Spéciaux|Especiales|Speciali|Especiais|Speciaal|Særlige|Spesielle|Erikoiset|Wyjątkowe|Özel araçlar|Spesial|Istimewa
Weekly Vehicles|Wochenfahrzeuge|Véhicules de la semaine|De la semana|Della settimana|Da semana|Van de week|Ugens biler|Ukens biler|Viikon ajoneuvot|Pojazdy tygodnia|Haftanın araçları|Kendaraan mingguan|Kenderaan mingguan
Wooden Quay|Holzkai|Quai en bois|Muelle|Molo di legno|Cais de madeira|Houten kade|Trækaj|Trekai|Puulaituri|Drewniana keja|Ahşap rıhtım|Dermaga kayu|Jeti kayu
Bollards|Poller|Bittes|Bolardos|Bitte|Cabeços|Bolders|Pullerter|Pullerter|Pollarit|Pachoły|Babalar|Bolder|Bolard
Sailboats|Segelboote|Voiliers|Veleros|Barche a vela|Veleiros|Zeilboten|Sejlbåde|Seilbåter|Purjeveneet|Żaglówki|Yelkenliler|Perahu layar|Perahu layar
Fish Market|Fischmarkt|Marché poisson|Pescadería|Pescheria|Peixaria|Vismarkt|Fiskemarked|Fisketorg|Kalatori|Targ rybny|Balık pazarı|Pasar ikan|Pasar ikan
Harbour Crane|Hafenkran|Grue du port|Grúa|Gru del porto|Guindaste|Havenkraan|Havnekran|Havnekran|Satamanosturi|Dźwig portowy|Liman vinci|Derek|Kren
Lighthouse|Leuchtturm|Phare|Faro|Faro|Farol|Vuurtoren|Fyrtårn|Fyrtårn|Majakka|Latarnia|Deniz feneri|Mercusuar|Rumah api
String Lights|Lichterketten|Guirlandes|Guirnaldas|Lucine|Luzinhas|Lichtslingers|Lyskæder|Lyslenker|Valoköynnös|Lampki|Işık dizisi|Lampu hias|Lampu hiasan
Car Ferry|Autofähre|Ferry|Ferri|Traghetto|Balsa|Autoveer|Bilfærge|Bilferge|Autolautta|Prom|Feribot|Feri mobil|Feri kereta
HARBOUR LOT|HAFENPARKPLATZ|PARKING DU PORT|PARKING DEL PUERTO|PARCHEGGIO AL PORTO|VAGAS DO PORTO|HAVENPARKING|HAVNEPLADSEN|HAVNEPLASSEN|SATAMAPARKKI|PARKING W PORCIE|LİMAN OTOPARKI|PARKIR PELABUHAN|PARKIR PELABUHAN
HARBOUR|HAFEN|PORT|PUERTO|PORTO|PORTO|HAVEN|HAVNEN|HAVNEN|SATAMA|PORT|LİMAN|PELABUHAN|PELABUHAN
Harbour Lot|Hafenparkplatz|Parking du port|Parking puerto|Posti al porto|Vagas do porto|Havenparking|Havnepladsen|Havneplassen|Satamaparkki|Parking w porcie|Liman otoparkı|Parkir pelabuhan|Parkir pelabuhan
Your second car park|Dein zweiter Platz|Ton 2e parking|Tu segundo parking|Il tuo 2o parcheggio|Seu 2o pátio|Je 2e parkeerplaats|Din anden plads|Din andre plass|Toinen parkkisi|Twój drugi parking|İkinci otoparkın|Parkiran keduamu|Parkir kedua anda
Finish builds: {0}/{1}|Fertig bauen: {0}/{1}|À finir : {0}/{1}|Obras: {0}/{1}|Da finire: {0}/{1}|Obras: {0}/{1}|Afbouwen: {0}/{1}|Byg færdigt: {0}/{1}|Bygg ferdig: {0}/{1}|Valmiina: {0}/{1}|Ukończ: {0}/{1}|Bitir: {0}/{1}|Selesai: {0}/{1}|Siapkan: {0}/{1}
Build everything that is open first|Bau erst alles, was offen ist|Construis d'abord tout le reste|Construye antes todo lo abierto|Prima costruisci tutto il resto|Construa antes tudo o que abriu|Bouw eerst alles wat open is|Byg først alt, der er åbent|Bygg først alt som er åpent|Rakenna ensin kaikki avoimet|Najpierw zbuduj resztę|Önce açık olanları bitir|Bangun dulu yang sudah terbuka|Bina dahulu semua yang dibuka
The harbour lot is yours!|Der Hafenparkplatz gehört dir!|Le parking du port est à toi !|¡El parking del puerto es tuyo!|Il parcheggio al porto è tuo!|O pátio do porto é seu!|De havenparking is van jou!|Havnepladsen er din!|Havneplassen er din!|Satamaparkki on sinun!|Parking w porcie jest twój!|Liman otoparkı senin!|Parkir pelabuhan milikmu!|Parkir pelabuhan milik anda!
Series full: {0}|Voll: {0}|Série : {0}|Serie: {0}|Serie: {0}|Série: {0}|Serie vol: {0}|Fuld serie: {0}|Full serie: {0}|Sarja: {0}|Seria: {0}|Seri tamam: {0}|Seri penuh: {0}|Siri penuh: {0}
{0} new stickers!|{0} neue Sticker!|{0} nouveaux stickers !|¡{0} pegatinas nuevas!|{0} nuove figurine!|{0} figurinhas novas!|{0} nieuwe stickers!|{0} nye mærker!|{0} nye merker!|{0} uutta tarraa!|Nowe naklejki: {0}!|{0} yeni çıkartma!|{0} stiker baru!|{0} pelekat baharu!
New sticker!|Neuer Sticker!|Nouveau sticker !|¡Pegatina nueva!|Nuova figurina!|Figurinha nova!|Nieuwe sticker!|Nyt mærke!|Nytt merke!|Uusi tarra!|Nowa naklejka!|Yeni çıkartma!|Stiker baru!|Pelekat baharu!
Car album {0}/{1}|Autoalbum {0}/{1}|Album {0}/{1}|Álbum {0}/{1}|Album {0}/{1}|Álbum {0}/{1}|Autoalbum {0}/{1}|Bilalbum {0}/{1}|Bilalbum {0}/{1}|Autoalbumi {0}/{1}|Album aut {0}/{1}|Araba albümü {0}/{1}|Album mobil {0}/{1}|Album kereta {0}/{1}
CAR ALBUM|AUTOALBUM|ALBUM AUTO|ÁLBUM DE COCHES|ALBUM DELLE AUTO|ÁLBUM DE CARROS|AUTOALBUM|BILALBUM|BILALBUM|AUTOALBUMI|ALBUM AUT|ARABA ALBÜMÜ|ALBUM MOBIL|ALBUM KERETA
Drive cars out to collect stickers. A full series gives coins.|Fahr Autos raus und sammle Sticker. Eine volle Serie gibt Münzen.|Sors des voitures et gagne des stickers. Une série complète donne des pièces.|Saca coches y consigue pegatinas. Una serie completa da monedas.|Fai uscire le auto e raccogli figurine. Una serie completa dà monete.|Tire carros e junte figurinhas. Uma série completa dá moedas.|Rijd auto's weg en verzamel stickers. Een volle serie geeft munten.|Kør biler ud og saml mærker. En fuld serie giver mønter.|Kjør ut biler og samle merker. En full serie gir mynter.|Aja autoja ulos ja kerää tarroja. Täysi sarja antaa kolikoita.|Wyprowadzaj auta i zbieraj naklejki. Pełna seria daje monety.|Arabaları çıkar, çıkartma topla. Tam seri altın verir.|Keluarkan mobil dan kumpulkan stiker. Seri penuh memberi koin.|Keluarkan kereta dan kumpul pelekat. Siri penuh memberi syiling.'''
o={}
for r in R.split('\n'):
    d=r.split('|'); assert len(d)==14,(len(d),d[0]); o[d[0]]=dict(zip(L,d[1:]))
json.dump(o,open('tools/i18n/nya.json','w',encoding='utf8'),ensure_ascii=False)
