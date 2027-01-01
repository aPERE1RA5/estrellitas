"""Penumbra de niña (orden AP) en el álbum del faro: tres páginas en una lámina.  Uso: python3 tools/reino/penumbra_nina.py <carpeta con AP-5…7.jpg>   →  dibujos/mar/album.webp"""
import sys, os
import numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dibujos'); W, H = 704, 480; L = Image.new('RGB', (W * 3, H))
for i, n in enumerate((5, 6, 7)):
    im = Image.open(f'{sys.argv[1]}/AP-{n}.jpg').convert('RGB')
    if n == 6:  # los ojos, violetas como en las demás (salieron castaños)
        a = np.array(im).astype(float)
        for x, y in ((898, 660), (947, 644)):
            r = 24; q = a[y - r:y + r, x - r:x + r]; yy, xx = np.mgrid[-r:r, -r:r]; l = q.mean(2); k = np.clip(1.25 - np.hypot(xx, yy) / r, 0, 1) * np.clip((150 - l) / 60, 0, 1) * np.clip((l - 18) / 20, 0, 1); q += k[..., None] * (np.stack([l * 1.02, l * .72, l * 1.62], 2) - q)
        im = Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
    w, h = im.size; q = round(h * W / H); x = (w - q) // 2; im = im.crop((max(x, 0), 0, min(x + q, w), h)).resize((W, H), Image.LANCZOS); L.paste(im, (W * i, 0))
L.save(f'{D}/mar/album.webp', quality=82, method=6)
# El bebé dragón con su casco, el mismo del Volcán: nueve casillas
C = 384; A = Image.new('RGBA', (C * 3, C * 3))
for i, n in enumerate(['frente', 'salta', 'atras'] + [f'corre{k}' for k in range(1, 7)]):
    im = Image.open(f'{D}/volcan/bebe-{n}.webp').convert('RGBA'); k = min((C - 8) / im.height, (C - 8) / im.width) * (1 if i < 3 else 1); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); A.paste(im, (C * (i % 3) + (C - im.width) // 2, C * (i // 3) + C - im.height - 4))
A.save(f'{D}/mar/bebe.webp', quality=84, method=6)
