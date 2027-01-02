"""Penumbra de niña (orden AP): las tres ilustraciones de las habitaciones secretas. Uso: nina.py <carpeta de las AP> <tools/reino/dibujos>"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
E, S = sys.argv[1:]
def lee(n): return Image.open(f'{E}/AP-{n}.jpg').convert('RGB')
def marco(im, sale, lado, borde=16):
    """Como una estampa vieja: borde de papel crema y esquinas suaves."""
    im.thumbnail((lado, lado), Image.LANCZOS); w, h = im.size; W, H = w + 2 * borde, h + 2 * borde
    R = Image.new('RGB', (W, H), '#efe2c0'); g = np.random.default_rng(4).normal(0, 3, (H, W, 1)); R = Image.fromarray(np.clip(np.asarray(R) + g, 0, 255).astype('uint8')); R.paste(im, (borde, borde))
    ImageDraw.Draw(R).rectangle((borde - 1, borde - 1, W - borde, H - borde), outline='#8a6a42', width=2)
    a = Image.new('L', (W * 2, H * 2), 0); ImageDraw.Draw(a).rounded_rectangle((2, 2, W * 2 - 3, H * 2 - 3), 22, fill=255); R.putalpha(a.resize((W, H), Image.LANCZOS)); R.save(f'{S}/{sale}.webp', quality=82, method=6); print(sale, R.size)
i = lee(2); marco(i.crop((24, 24, i.width - 24, i.height - 24)), 'palacio/c-bebe', 600)
i = lee(4); k = i.width / 660; marco(i.crop((int(92 * k), int(34 * k), int(588 * k), int(488 * k))), 'bahia/esc-nina', 560)  # fuera quedan las cuerdas con lazo de los lados
# El papel viejo: se quita el blanco de alrededor
i = lee(3); i.thumbnail((620, 620), Image.LANCZOS); m = Image.new('L', (i.width + 2, i.height + 2), 255); m.paste(i.convert('L'), (1, 1)); q = m.point(lambda v: 255 if v > 246 else 0); ImageDraw.floodfill(q, (0, 0), 128); a = q.point(lambda v: 0 if v == 128 else 255).crop((1, 1, i.width + 1, i.height + 1)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7)); i.putalpha(a); i = i.crop(a.getbbox()); i.save(f'{S}/bosque/papel-nina.webp', quality=82, method=6); print('papel', i.size)
