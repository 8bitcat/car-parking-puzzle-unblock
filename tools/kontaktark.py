# Kontaktark av scenbilder: python tools/kontaktark.py <ut.png> <lage> [kolumner] scen scen …
import sys
from PIL import Image
ut, lage, kol, namn = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4:]
b = [Image.open(f"tools/out/omritning/{n}-{lage}.png").convert("RGB") for n in namn]
b = [i.resize((i.width // 2, i.height // 2), Image.NEAREST) for i in b]
w, h = b[0].size; r = -(-len(b) // kol)
A = Image.new("RGB", (kol * (w + 6), r * (h + 6)), (255, 0, 255))
for i, im in enumerate(b): A.paste(im, ((i % kol) * (w + 6), (i // kol) * (h + 6)))
A.save(ut)
