# Tornsidan med före och efter: python tools/omritning-sida.py
import os
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
UT=r"D:\GamesProjects\kontrolltorn\app\rapporter\car-parking-puzzle-unblock-omritning"; os.makedirs(UT+r"\b",exist_ok=True)
G=[("Gatorna","gatorna",[("bana-1","Bana 1, Strandvägen"),("bana-2-buss","Bana 2, bussen"),("bana-8-strand","Bana 8, Strandvägen"),("bana-10-boss","Bana 10, turistbussen (boss)"),("bana-25-hamn","Bana 25, Hamnen"),("bana-30-hamn-boss","Bana 30, Hamnen (boss)"),("bana-45-gamla","Bana 45, Gamla stan"),("bana-52-gamla","Bana 52, Gamla stan"),("bana-64-flyg","Bana 64, Flygfältet"),("bana-73-flyg","Bana 73, Flygfältet"),("bana-90-berg","Bana 90, Bergsvägen (boss)"),("bana-97-berg","Bana 97, Bergsvägen med tåget")]),
("Bilarna i rörelse","bilar",[("veteran","Veteranbilarna"),("kor-ut","En bil kör ut"),("krock","Krock"),("bogsera","Välj bil att bogsera"),("dagens","Dagens stockning"),("veckans","Veckans fordon, julbussen")]),
("Kartan och garaget","karta",[("karta","Kartan, en bit in"),("karta-ny","Kartan för en ny spelare"),("karta-slut","Kartan med alla gator öppna"),("garage-ny","Garaget från början"),("garage","Garaget med uppgraderingar"),("garage-fullt","Garaget färdigbyggt")]),
("Guiden och menyerna","menyer",[("guide-start","Guiden med Gus"),("guide-garage","Guiden i garaget"),("resultat","Stockningen löst"),("ny-gata","Ny gata öppen"),("krockarna-slut","Krockarna är slut"),("paus","Paus"),("gatan","Välj bana"),("gava","Dagens gåva"),("butik","Butiken"),("butik-ner","Butiken, längre ner"),("kop-nyckel","Guldnyckeln"),("kop-kung","Parkeringskungen"),("erbjudande","Erbjudandet"),("notiser","Notisfrågan"),("installningar","Inställningar"),("sprak","Språk"),("kompisar","Kompisar"),("fler-spel","Fler spel")])]
def j(a):
    n,l=a; Image.open(f"tools/out/omritning/{n}-{l}.png").convert("RGB").save(f"{UT}/b/{n}-{l}.jpg",quality=90,subsampling=0,optimize=True)
alla=[(n,l) for _,_,s in G for n,_ in s for l in("fore","efter")]
with ThreadPoolExecutor(8) as p: list(p.map(j,alla))
Image.open("assets/ui/appicon.png").convert("RGB").resize((512,512),0).save(UT+"/b/ikon-efter.jpg",quality=92)
import subprocess,io
Image.open(io.BytesIO(subprocess.run(["git","show","master:assets/ui/appicon.png"],capture_output=True).stdout)).convert("RGB").resize((512,512),0).save(UT+"/b/ikon-fore.jpg",quality=92)
par=lambda n,t:f'<h3>{t}</h3><div class="par"><figure><img loading="lazy" src="b/{n}-fore.jpg" alt="Före: {t}"><figcaption>Före</figcaption></figure><figure><img loading="lazy" src="b/{n}-efter.jpg" alt="Efter: {t}"><figcaption class="e">Efter</figcaption></figure></div>'
h='''<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Car Parking Puzzle – omritningen, före och efter</title><style>
body{margin:0;background:#2e1b17;color:#fff4dc;font:16px/1.5 system-ui,sans-serif}header{background:#4b2f24;padding:18px 20px;border-bottom:4px solid #b8804c}h1{margin:0 0 4px;font-size:22px}header p{margin:0;color:#e0c898;max-width:75ch}
nav{position:sticky;top:0;background:#2e1b17ee;padding:4px 12px;overflow-x:auto;white-space:nowrap;z-index:2;border-bottom:1px solid #6a4634}nav a{display:inline-block;padding:10px 6px;color:#f8d048;text-decoration:none;margin-right:8px;font-size:15px}
main{max-width:1500px;margin:0 auto;padding:12px;display:block}section{scroll-margin-top:52px}h2{font-size:20px;border-bottom:2px solid #6a4634;padding-bottom:4px}.rutor{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,460px),1fr));gap:14px}.kort{background:#4b2f24;padding:8px 10px 10px;border-radius:8px}h3{margin:0 0 6px;font-size:15px}
.par{display:grid;grid-template-columns:1fr 1fr;gap:8px}figure{margin:0}img{width:100%;height:auto;border-radius:4px;display:block}figcaption{font-size:13px;color:#e0c898}figcaption.e{color:#a4d45c;font-weight:600}</style></head><body>
<header><h1>Car Parking Puzzle – omritningen</h1><p>'''+str(len(alla)//2)+''' skärmar och appikonen, före till vänster och efter till höger. All grafik är omritad i kod i spelets egen stil: bilarna, de fem gatorna, Gus, kartan, garaget, knapparna och ikonerna. Banorna och reglerna är oförändrade. STATUSRAD</p></header>
<nav><a href="#ikon">Appikonen</a>'''+"".join(f'<a href="#{i}">{t}</a>' for t,i,_ in G)+'''</nav><main><section id="ikon"><h2>Appikonen</h2><div class="rutor"><div class="kort">'''+par("ikon","Appikonen")+"</div></div></section>"
for t,i,s in G: h+=f'<section id="{i}"><h2>{t}</h2><div class="rutor">'+"".join(f'<div class="kort">{par(n,x)}</div>' for n,x in s)+"</div></section>"
import sys
open(UT+"/index.html","w",encoding="utf8").write(h.replace("STATUSRAD",sys.argv[1] if len(sys.argv)>1 else "")+"</main></body></html>")
print(len(alla)//2,"skärmar")
