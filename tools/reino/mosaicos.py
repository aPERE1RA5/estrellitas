# Los dos dibujos del mosaico de la puerta (AK-7 y AK-8), a 1:2 y con el color subido: el agua se come el rojo y los claros. Uso: python3 tools/reino/mosaicos.py <hojas> <dibujos/mar>
import sys
from PIL import Image, ImageEnhance as E
for n, m in ((7, 1), (8, 2)):
    i = Image.open(f'{sys.argv[1]}/AK-{n}.jpg').convert('RGB'); w = min(i.width, i.height // 2); i = i.crop((0, 0, w, 2 * w)).resize((768, 1536), Image.LANCZOS)
    E.Contrast(E.Color(i).enhance(1.45)).enhance(1.15).save(f'{sys.argv[2]}/mosaico-{m}.webp', quality=78, method=6)
