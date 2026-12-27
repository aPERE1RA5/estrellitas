"""Separa a la niña de buzo, de espaldas (AJ-56, ya recortada como ella-buzo4), en cuerpo, brazo y pierna, para que se siente en el tentáculo y nade.
Uso: python3 buzo_piezas.py <carpeta privada de ella>   (nunca al repositorio)"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = Path(sys.argv[1]); im = Image.open(D / 'ella-buzo4.webp').convert('RGBA'); K = 2  # las medidas, en el dibujo al doble (688 × 1280)
def corta(poli, menos=()):
    m = Image.new('L', (im.width * 4, im.height * 4), 0); d = ImageDraw.Draw(m); d.polygon([(x * 4 / K, y * 4 / K) for x, y in poli], fill=255)
    for q in menos: d.polygon([(x * 4 / K, y * 4 / K) for x, y in q], fill=0)
    m = m.resize(im.size, Image.LANCZOS); a = np.array(im); a[..., 3] = (a[..., 3].astype(float) * np.array(m) / 255).astype('uint8'); return Image.fromarray(a)
CURVA = [(526, 850), (516, 880), (498, 902), (455, 920), (400, 930), (320, 934), (240, 930), (190, 918), (135, 902), (108, 880), (98, 850)]
cuerpo = corta([(60, 0), (520, 0), (520, 392), (478, 404), (490, 430), (494, 480), (486, 560), (482, 610), (492, 700), (492, 740), (530, 800)] + CURVA + [(98, 800), (145, 740), (145, 690), (152, 640), (152, 560), (138, 500), (120, 452), (138, 400), (90, 400)])
brazo = corta([(500, 404), (540, 400), (560, 300), (540, 180), (688, 170), (688, 480), (600, 560), (500, 606), (468, 612), (470, 480), (478, 420)])
pierna = corta([(340, 850), (540, 850), (540, 1060), (505, 1280), (330, 1280), (330, 1120), (350, 1030), (346, 935)])
out = {}
for n, p in (('cuerpo', cuerpo), ('brazo', brazo), ('pierna', pierna)):
    b = p.getbbox(); p.crop(b).save(D / f'ella-bz-{n}.webp', quality=90); out[n] = [v * K for v in b]
print(out)
