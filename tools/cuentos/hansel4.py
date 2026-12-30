"""Hansel y Gretel, lo del estornudo y el fuelle: los tarros de la cocina, recortados de su lámina (y la pared que queda detrás), el fuelle, dibujado aquí, y la cuerda de regaliz.
Uso: python3 tools/cuentos/hansel4.py cuentos/hansel   (después de hansel3.py; se puede repetir)."""
import sys, json, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter
O = sys.argv[1]; J = f'{O}/cajas.json'; cajas = json.load(open(J)); U = np.uint8; rng = np.random.default_rng(5)
lee = lambda n: np.array(Image.open(f'{O}/{n}.webp').convert('RGBA'))
def guarda(n, im, caja, q=86): Image.fromarray(np.clip(im, 0, 255).astype(U)).save(f'{O}/{n}.webp', quality=q, method=6); cajas[n] = caja
# --- la bruja con picor: el hueco entre la cara y la mano era papel blanco
a = lee('b-picor'); z = ((a[..., :3].min(-1) > 236) & (a[..., 3] > 0)).astype(U); z[:140] = 0; z[262:] = 0; z[:, :228] = 0; n, g, st, _ = cv2.connectedComponentsWithStats(z); m = np.isin(g, [k for k in range(1, n) if st[k, 4] > 60]).astype(np.float32)
if m.any(): m = cv2.GaussianBlur(cv2.dilate(m, np.ones((3, 3), U)), (0, 0), .7); a[..., 3] = (a[..., 3] * (1 - m)).astype(U); Image.fromarray(a).save(f'{O}/b-picor.webp', quality=86, method=6)
# --- los tarros: [x0, y0, x1, y1] en la lámina
T = [[103, 352, 216, 522], [213, 396, 300, 531], [301, 464, 361, 541], [435, 490, 499, 563], [497, 468, 550, 575], [550, 905, 628, 1024], [632, 828, 722, 1000], [726, 874, 798, 999], [735, 552, 793, 653], [800, 603, 833, 652], [836, 586, 880, 653], [735, 694, 788, 798], [795, 700, 827, 799], [835, 735, 882, 799],
     [1503, 557, 1546, 655], [1553, 568, 1603, 655], [1605, 552, 1661, 655], [1501, 751, 1545, 808], [1552, 729, 1599, 808], [1605, 704, 1662, 809], [1582, 910, 1647, 998], [1653, 858, 1740, 1003], [1750, 909, 1825, 1017]]
L = np.array(Image.open(f'{O}/f-cocina.webp').convert('RGB').resize((2370, 1333))); tapa = np.zeros(L.shape[:2], U); C = 176; hoja = np.zeros((4 * C, 6 * C, 4), np.float32); lista = []
FO = 'ppttttpppttpbtbsptppttt' # la forma de cada uno: p = tapa con pomo, t = tapa plana, b = botella, s = saquito
def forma(f, w, h):
    K = 6; m = Image.new('L', (w * K, h * K)); d = ImageDraw.Draw(m); R = lambda a, b, c, e, r: d.rounded_rectangle([a * w * K, b * h * K, c * w * K - 1, e * h * K - 1], r * w * K, fill=255)
    if f == 'p': d.ellipse([.38 * w * K, 0, .62 * w * K, .16 * h * K], fill=255); R(.16, .09, .84, .24, .07); R(.02, .21, .98, .99, .22)
    elif f == 't': R(.07, 0, .93, .17, .07); R(.12, .1, .88, .4, .02); R(.02, .22, .98, .99, .2)
    elif f == 'b': R(.28, 0, .72, .5, .05); R(0, .36, 1, 1, .24)
    else: d.polygon([(x * w * K, y * h * K) for x, y in [(.3, .02), (.72, .02), (.62, .34), (.98, .66), (.98, .9), (.8, 1), (.2, 1), (.02, .9), (.02, .66), (.38, .34)]], fill=255)
    return np.array(m.resize((w, h), Image.LANCZOS)).astype(np.float32) / 255
for k, (x0, y0, x1, y1) in enumerate(T):
    al = forma(FO[k], x1 - x0, y1 - y0)[..., None]; tapa[y0 - 5:y1 + 5, x0 - 5:x1 + 5] |= cv2.dilate(np.pad((al[..., 0] > .1).astype(U), 5), np.ones((9, 9), U)); q = np.dstack([L[y0:y1, x0:x1] * al, al * 255]).astype(np.float32); e = min(1, (C - 4) / max(q.shape[:2])); q = cv2.resize(q, None, fx=e, fy=e, interpolation=cv2.INTER_AREA); fx, fy = k % 6 * C + 2, k // 6 * C + 2
    hoja[fy:fy + q.shape[0], fx:fx + q.shape[1]] = q; lista.append([x0, y0, x1, y1] + [round(v, 4) for v in (fx / (6 * C), fy / (4 * C), (fx + q.shape[1]) / (6 * C), (fy + q.shape[0]) / (4 * C))])
hoja[..., :3] /= np.maximum(hoja[..., 3:] / 255, .01); guarda('o-tarros', hoja, [0, 0, 6 * C, 4 * C]); cajas['o-tarros.lista'] = lista
# la pared sin ellos: el color de alrededor, con el grano de la propia pared
V = L.astype(np.float32).copy(); suv = cv2.GaussianBlur(L.astype(np.float32), (0, 0), sigmaX=2.5, sigmaY=1.5); n, g, st, _ = cv2.connectedComponentsWithStats(tapa)
for q in range(1, n): # cada fila, del color de un lado al del otro (en la balda de la izquierda, siguiendo su cuesta)
    x0, y0, w, h = st[q, :4]; cu = .125 if x0 < 540 and y0 < 600 else 0; xs = np.arange(x0, x0 + w); t = (xs - x0) / w; ys = np.arange(y0, y0 + h)[:, None]; a, b = suv[np.clip(ys - cu * (xs - x0), 0, 1332).round().astype(int), x0 - 4], suv[np.clip(ys + cu * (x0 + w - xs), 0, 1332).round().astype(int), x0 + w + 4]; t = np.ones_like(t) if (x0 < 540 and y0 < 600 and x0 < 300) or 600 < x0 < 640 or x0 > 1740 else t; V[y0:y0 + h, x0:x0 + w] = np.where((g[y0:y0 + h, x0:x0 + w] == q)[..., None], a * (1 - t[:, None]) + b * t[:, None], V[y0:y0 + h, x0:x0 + w])
gr = cv2.GaussianBlur(rng.normal(size=L.shape[:2]).astype(np.float32), (0, 0), 1.6)[..., None] * 16 + cv2.GaussianBlur(rng.normal(size=L.shape[:2]).astype(np.float32), (0, 0), 14)[..., None] * 160; V += gr * .55 * (tapa[..., None] > 0)
al = cv2.GaussianBlur(cv2.dilate(tapa, np.ones((5, 5), U)).astype(np.float32), (0, 0), 2)[..., None]
for n, (x0, y0, x1, y1) in {'q-vacioA': (80, 325, 900, 1045), 'q-vacioB': (1480, 530, 1850, 1040)}.items(): guarda(n, np.dstack([V, al * 255])[y0:y1, x0:x1], [x0, y0, x1, y1], 82)
# --- la cuerda de regaliz: un trozo que se repite, del poste de la casa
r = lee('y-regaliz'); h, w = r.shape[:2]; b = r[int(h * .3):int(h * .62), int(w * .1):int(w * .9), :3].astype(np.float32); b = cv2.rotate(b, cv2.ROTATE_90_CLOCKWISE); b = cv2.resize(b, (120, 44)); y = np.abs(np.arange(44) - 21.5) / 21.5; b *= (1.15 - .75 * y ** 3)[:, None, None]; ca = np.clip((1 - y) * 22 / 1.5, 0, 1)[:, None] * np.ones((1, 120)); guarda('o-cuerda', np.dstack([b, ca * 255]), [0, 0, 120, 44], 88)
# --- el fuelle: dos tablas, el cuero que se pliega y la boquilla de hierro; siete dibujos, de cerrado a abierto
mad = np.array(Image.fromarray(lee('o-viga')[..., :3]).resize((900, 260))); tab = lee('o-trineo'); hie = np.array(Image.open(f'{O}/f-horno.webp').convert('RGB').resize((2370, 1333)))[640:900, 1950:2040]; W, H, K = 640, 520, 2; TINTA = (30, 18, 14)
nuez = cv2.resize(np.array(Image.open(f'{O}/f-cocina.webp').convert('RGB').resize((2370, 1333)))[530:552, 60:190], (W * K, 60 * K), interpolation=cv2.INTER_CUBIC) # la madera de la balda
def tabla(ang, px, py, arriba): # una tabla redondeada vista casi de canto, girada `ang` alrededor de la boquilla
    im = Image.new('RGBA', (W * K, H * K)); d = ImageDraw.Draw(im); g = 26; pts = []
    for t in np.linspace(0, 1, 40): pts.append((px - 40 - 430 * t, py - g / 2 - 6 * np.sin(t * np.pi)))
    pts += [(px - 480, py - g / 2 + 4), (px - 484, py + g / 2 - 4)]
    for t in np.linspace(1, 0, 40): pts.append((px - 40 - 430 * t, py + g / 2 - 2 * np.sin(t * np.pi)))
    pts = [(x + (0 if x > px - 470 else 0), y) for x, y in pts]; mango = [(px - 470, py - 9), (px - 560, py - 12), (px - 582, py), (px - 560, py + 12), (px - 470, py + 9)]
    m = Image.new('L', im.size); dm = ImageDraw.Draw(m); [dm.polygon([(x * K, y * K) for x, y in q], fill=255) for q in (mango, pts)]
    tex = np.zeros((H * K, W * K, 3), U); y0 = int((py - 30) * K); tex[max(0, y0):y0 + nuez.shape[0]] = nuez[:tex[max(0, y0):y0 + nuez.shape[0]].shape[0]]; so = 1.75 * np.clip(1.25 - (np.arange(H * K) / K - py + g / 2) / g * .5, .6, 1.3)[:, None, None]; im = Image.fromarray(np.dstack([np.clip(tex * so, 0, 255).astype(U), np.array(m)])); d = ImageDraw.Draw(im)
    for q in (mango, pts): d.line([(x * K, y * K) for x, y in q + q[:1]], fill=TINTA, width=4 * K, joint='curve')
    for t in (.12, .38, .64, .9): x, y = (px - 40 - 430 * t) * K, (py - 1) * K; d.ellipse([x - 5 * K, y - 5 * K, x + 5 * K, y + 5 * K], fill=(196, 150, 70), outline=TINTA, width=2 * K)
    return im.rotate(-ang, Image.BICUBIC, center=(px * K, py * K))
PX, PY = 600 - 30, 440; caj = [0, 0, W // 1, H]
for k in range(7):
    ab = 3 + 27 * k / 6; im = Image.new('RGBA', (W * K, H * K)); d = ImageDraw.Draw(im); N = 9; P = lambda t, u: (PX - 44 - 425 * t, PY - 4 - np.tan(np.radians(ab * u)) * (425 * t + 44)) # t: de la boquilla al mango; u: 0 abajo, 1 arriba
    arr, aba = [], []
    fondo = [P(t, 1) for t in np.linspace(0, 1, 30)] + [(P(1, u)[0] - 16 * np.sin(u * np.pi) * min(1, ab / 12), P(1, u)[1]) for u in np.linspace(1, 0, 12)] + [P(t, 0) for t in np.linspace(1, 0, 30)]; d.polygon([(x * K, y * K) for x, y in fondo], fill=(158, 74, 52, 255)); a = np.array(im).astype(np.float32)
    # pliegues del cuero: cinco, en abanico
    yy, xx = np.mgrid[:H * K, :W * K] / K; dd = np.maximum(PX - xx, 1); an = np.degrees(np.arctan2(PY - 4 - yy, dd)) / ab; ple = np.abs((an * 5) % 1 - .5) * 2; luz = .62 + .75 * ple ** 1.3; luz *= .92 + .12 * np.sin(xx / 7 + an * 9) * .5; a[..., :3] *= luz[..., None]; a[..., :3] = np.where((ple < .1)[..., None], a[..., :3] * .45, a[..., :3]); im = Image.fromarray(np.clip(a, 0, 255).astype(U)); ImageDraw.Draw(im).line([(x * K, y * K) for x, y in fondo], fill=TINTA, width=4 * K, joint='curve')
    im.alpha_composite(tabla(0, PX, PY + 8, False)); im.alpha_composite(tabla(ab, PX, PY - 8, True))
    d = ImageDraw.Draw(im); bo = [(PX - 58, PY - 30), (PX - 20, PY - 24), (PX + 62, PY - 13), (PX + 66, PY + 13), (PX - 20, PY + 24), (PX - 58, PY + 30)]; m = Image.new('L', im.size); ImageDraw.Draw(m).polygon([(x * K, y * K) for x, y in bo], fill=255); gris = np.clip(1.45 - np.abs(yy - PY + 9) / 22, .45, 1.45)[..., None] * np.array([104, 100, 116.]) + rng.normal(size=yy.shape)[..., None] * 3; im.paste(Image.fromarray(np.clip(gris, 0, 255).astype(U)), (0, 0), m); d.line([(x * K, y * K) for x, y in bo + bo[:1]], fill=TINTA, width=4 * K, joint='curve'); d.line([((PX - 20) * K, (PY - 24) * K), ((PX - 20) * K, (PY + 24) * K)], fill=TINTA, width=3 * K)
    im = im.resize((W, H), Image.LANCZOS); guarda(f'o-fuelle{k + 1}', np.array(im)[60:490], [0, 0, W, 430])
json.dump(cajas, open(J, 'w'), separators=(',', ':'))
S = Image.new('RGB', (2000, 1500), (90, 90, 110)); f = Image.open(f'{O}/f-cocina.webp').convert('RGBA').resize((2370, 1333))
for n in ('q-vacioA', 'q-vacioB'): f.alpha_composite(Image.open(f'{O}/{n}.webp').convert('RGBA'), tuple(cajas[n][:2]))
S.paste(f.crop((60, 300, 1860, 1060)).resize((1200, 507)).convert('RGB'), (0, 0)); t = Image.open(f'{O}/o-tarros.webp').convert('RGBA'); S.paste(t.resize((790, 527)), (1205, 0), t.resize((790, 527)))
for i, k in enumerate((1, 3, 5, 7)): q = Image.open(f'{O}/o-fuelle{k}.webp').convert('RGBA'); S.paste(q, (i % 3 * 660, 540 + i // 3 * 440), q)
q = Image.open(f'{O}/o-cuerda.webp').convert('RGBA'); [S.paste(q, (700 + 116 * i, 1100), q) for i in range(4)]; q = Image.open(f'{O}/b-picor.webp').convert('RGBA'); S.paste(q, (1300, 900), q)
if len(sys.argv) > 2: S.save(sys.argv[2], quality=88)
