"""Aligera los dibujos de una zona ya acabada: los que se repiten o se ven de lejos, más pequeños; todos, con algo más de compresión. Una sola vez y al final (cada pasada quita algo).
Uso: python3 tools/reino/aligera.py tools/reino/dibujos/<zona> [nombre=ancho …]"""
import io, os, sys
from PIL import Image
d, top = sys.argv[1], dict(a.split('=') for a in sys.argv[2:]); antes = ahora = 0
for f in sorted(os.listdir(d)):
    if not f.endswith('.webp'): continue
    p = os.path.join(d, f); n = os.path.getsize(p); im = Image.open(p); im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') or 'A' in im.getbands() else 'RGB'); w = int(top.get(f[:-5], 0)); antes += n
    if w and w < im.width: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=64, alpha_quality=70, method=6)
    if b.tell() < n * 0.9: open(p, 'wb').write(b.getvalue()); n = b.tell()
    ahora += n
print(f'{antes / 1024:.0f} -> {ahora / 1024:.0f} KB')
