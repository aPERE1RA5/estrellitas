"""El volcán visto por fuera, de la isla al fondo del mar (provisional: lo sustituye la AK-19 de Gemini).  python3 tools/reino/volcan_corte.py → dibujos/mar/corte.webp y corte-d.webp (lo de dentro)"""
import os, numpy as np
from PIL import Image, ImageFilter, ImageDraw
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'dibujos'); W, H, MAR, SUE = 1000, 2400, 640, 2230; rng = np.random.default_rng(4)
y, x = np.mgrid[0:H, 0:W].astype(float); g = np.array(Image.open(f'{D}/manta/grano.webp').convert('L').resize((W, W))).astype(float) / 255; g = np.tile(g, (3, 1))[:H]; g = (g - g.mean()) / g.std()
def mez(a, b, k): return np.array(a)[None, None] * (1 - k[..., None]) + np.array(b)[None, None] * k[..., None]
lim = lambda v: np.clip(v, 0, 1)
im = mez((26, 22, 62), (118, 84, 140), lim(y / MAR) ** 1.6); m = mez((34, 120, 138), (6, 30, 52), lim((y - MAR) / 1500) ** .7); im = np.where((y > MAR)[..., None], m, im)
for _ in range(90):
    a, b, r = rng.integers(0, W), rng.integers(0, 430), rng.uniform(.8, 2.2); im[int(b) - 4:int(b) + 5, max(0, a - 4):a + 5] += (255 * np.exp(-((y[int(b) - 4:int(b) + 5, max(0, a - 4):a + 5] - b) ** 2 + (x[int(b) - 4:int(b) + 5, max(0, a - 4):a + 5] - a) ** 2) / r ** 2))[..., None]
for k in range(5):  # rayos de luna en el agua
    c = 120 + k * 190; d = np.abs(x - c - (y - MAR) * .18); im += (lim(1 - d / (30 + (y - MAR) * .05)) * lim((y - MAR) / 60) * np.exp(-np.maximum(y - MAR, 0) / 520) * 26 * (y > MAR))[..., None]
ha = 78 + np.clip(y - 300, 0, None) ** 1.06 * .215 + g * 7 + 16 * np.sin(y * .031) + 10 * np.sin(y * .083); d = np.abs(x - 500 - 10 * np.sin(y * .012)); tope = 300 + 26 * np.cos((x - 500) / 78 * 1.5) * (d < 90) + g * 3
mon = lim((ha - d) / 3) * (y > tope) * (y < SUE + 60)
r = np.array(Image.open(f'{D}/hondo/roca.webp').convert('RGB').resize((620, 620))).astype(float); r = np.tile(r, (4, 2, 1))[:H, :W]; l = (x - 500) / np.maximum(ha, 1); som = .62 - .42 * l + .05 * g
c = r * mez((1.15, .92, .80), (.42, .66, .78), lim((y - MAR + 30) / 260)) * som[..., None] * 1.35 * (1 - .35 * lim((y - MAR) / 1500))[..., None]
ver = lim((y - 470 + g * 34) / 90) * (y < MAR); c = c * (1 - .75 * ver[..., None]) + np.array((70, 110, 62))[None, None] * (som * 1.5 * ver * .75)[..., None]
im = im * (1 - mon[..., None]) + c * mon[..., None]; im += (np.exp(-np.maximum(tope + 24 - y, 0) ** 2 / 900 - (d / 74) ** 4) * lim((400 - y) / 110) * lim((y - 190) / 60))[..., None] * np.array((230, 96, 30))[None, None] * .8
su = SUE + 16 * np.sin(x * .011) + 7 * g; ar = lim((y - su) / 3); are = mez((92, 150, 150), (30, 70, 86), lim((y - SUE) / 170)) * (1 + .09 * g)[..., None]; im = im * (1 - ar[..., None]) + are * ar[..., None]
esp = np.exp(-((y - MAR - 5 * np.sin(x * .03)) / 3.2) ** 2); im += (esp * 150)[..., None]
L = Image.fromarray(np.clip(im, 0, 255).astype('uint8')).resize((800, 1920), Image.LANCZOS); L.save(f'{D}/mar/corte.webp', quality=80, method=6)
# lo de dentro: la chimenea, encendida, y la cueva de cristal
A = Image.new('RGBA', (W, H)); ch = lim((30 + 7 * np.sin(y * .05) + 8 * g - np.abs(x - 500 - 26 * np.sin(y * .008))) / 14) * (y > 330) * (y < SUE - 30); f = mez((255, 196, 84), (226, 70, 24), lim(np.abs(x - 500 - 26 * np.sin(y * .008)) / 34)) * (1 + .12 * g)[..., None]
bri = np.exp(-(np.abs(x - 500 - 26 * np.sin(y * .008)) / 74) ** 2) * .5 * (y > 330) * (y < SUE - 20); al = np.maximum(ch, bri); A = np.dstack([np.clip(f, 0, 255), al * 255]).astype('uint8'); A = Image.fromarray(A, 'RGBA')
q = Image.open(f'{D}/volcan/fondo-lago.webp').convert('RGB').resize((660, 440)); k = lim((1 - np.hypot((np.mgrid[0:440, 0:660][1] - 330) / 316, (np.mgrid[0:440, 0:660][0] - 220) / 206) + g[:440, :660] * .03) * 9); qa = Image.fromarray((k * 255).astype('uint8')); A.paste(q, (170, 1230), qa); A = A.resize((800, 1920), Image.LANCZOS); A.save(f'{D}/mar/corte-d.webp', quality=80, method=6)
# Luna, pequeña, a los pies del volcán (de la AK-1: la primera postura, sin el papel)
f = os.path.join(D, '../../../fotos-privadas/reino-mar/AK-1.jpg')
if os.path.exists(f):
    q = Image.open(f).convert('RGB'); q = q.crop((0, 0, q.width * 38 // 100, q.height * 42 // 100)); a = np.array(q).astype(float); pa = np.median(a.reshape(-1, 3), 0); k = lim((np.abs(a - pa).max(2) - 22) / 30); L = Image.fromarray((k * 255).astype('uint8')).filter(ImageFilter.MedianFilter(5)); q.putalpha(L); q = q.crop(L.point(lambda v: 255 * (v > 90)).getbbox()); q.thumbnail((300, 300)); q.save(f'{D}/mar/lunita.webp', quality=86, method=6)
