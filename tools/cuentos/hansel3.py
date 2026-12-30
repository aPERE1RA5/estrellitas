"""Hansel y Gretel, arreglos tras la primera prueba de la familia. Uso: python3 hansel3.py <cuentos/hansel>. Va después de hansel2.py; se puede repetir.
y-* = dulces recortados de la propia pared (f-pared), con el hueco que dejan (y-*H): quietos no se nota nada, porque son la misma pintura.
Quita además la ramita que el pájaro de azúcar traía dibujada en las patas: se posa en las ramas de la lámina."""
import sys, json, cv2, numpy as np
O = sys.argv[1]; W = cv2.imread(f'{O}/f-pared.webp').astype(np.float32); J = f'{O}/cajas.json'; cajas = json.load(open(J)); h, w = W.shape[:2]; azar = np.random.default_rng(4)
def forma(p, meng=0):
    m = np.zeros((h * 2, w * 2), np.uint8); cv2.fillPoly(m, [np.round(np.float32(p) * 2).astype(np.int32)], 255); m = cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA); m = (cv2.GaussianBlur(m, (0, 0), 2) > 127).astype(np.uint8)
    if meng: m = cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (meng * 2 + 1,) * 2))
    return cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8)
def guarda(n, c, a, b):
    x0, y0, x1, y1 = b; z = np.dstack([c, a * 255])[y0:y1, x0:x1].clip(0, 255).astype(np.uint8); cv2.imwrite(f'{O}/{n}.webp', z, [cv2.IMWRITE_WEBP_QUALITY, 92]); cajas[n] = [int(v) for v in b]
def hueco(m, color, veta=0):
    """El fondo del hueco: oscuro, con la sombra del borde arriba y a la izquierda y miguitas."""
    r = cv2.GaussianBlur(azar.normal(0, 1, (h, w)).astype(np.float32), (0, 0), 2.2 if not veta else 1.5); r = cv2.blur(r, (41, 1)) * 5 if veta else r * 4; c = np.float32(color)[None, None] * (1 + .09 * r[..., None])
    s = cv2.GaussianBlur(np.roll(1 - m, (9, 7), (0, 1)), (0, 0), 6)[..., None]; c = c * (1 - .62 * s); d = cv2.GaussianBlur(m, (0, 0), 1.6); b = ((d > .25) & (d < .8))[..., None]; return np.where(b, c * .45, c)
def dulce(n, p, color, veta=0, poner=None):
    m = forma(p); b = cv2.boundingRect((m > .02).astype(np.uint8)); b = [b[0], b[1], b[0] + b[2], b[1] + b[3]]; guarda(f'y-{n}', W, m, b); g = forma(p, 3); c = hueco(g, color, veta); guarda(f'y-{n}H', poner(c, g) if poner else c, g, b)
L = lambda l, k, x, y: [(a / k + x, b / k + y) for a, b in l]
dulce('galleta', L([(75, 112), (63, 180), (62, 236), (76, 268), (115, 300), (170, 328), (235, 347), (280, 354), (330, 347), (385, 325), (437, 292), (464, 256), (473, 230), (468, 170), (462, 104), (430, 104), (390, 98), (350, 78), (312, 54), (287, 30), (262, 28), (240, 40), (200, 74), (150, 98), (110, 105)], 2, 1160, 40), (34, 48, 74), 1)
dulce('gelatina', L([(320, 170), (365, 172), (405, 187), (440, 222), (453, 285), (430, 440), (412, 478), (365, 492), (280, 480), (180, 432), (146, 388), (147, 355), (200, 285), (240, 208), (275, 178)], 3.2, 1460, 640), (38, 78, 124))
dulce('choco', L([(121, 131), (477, 131), (480, 490), (119, 490)], 640 / 280, 2040, 480), (16, 14, 20))
dulce('cristal', L([(221, 148), (353, 318), (221, 487), (77, 318)], 640 / 360, 420, 560), (20, 26, 44))
def viga(c, g):  # detrás de la nata: arriba la viga, abajo la galleta de la pared
    f = hueco(g, (62, 112, 170)); y = np.arange(h)[:, None, None]; return np.where(y > 40 + 262, f, c)
dulce('nata', L([(352, 448), (338, 380), (360, 345), (400, 312), (470, 296), (540, 316), (578, 372), (572, 440), (566, 468), (547, 482), (541, 530), (521, 592), (482, 621), (438, 614), (398, 572), (384, 486), (370, 456)], 2, 1160, 40), (38, 52, 80), 1, viga)
f = []  # el regaliz: el poste de la izquierda, por su borde
for y in range(430, 800, 8): q = np.where((W[y, 45:110, 2] - W[y, 45:110, 0] > 75))[0]; f.append((min(84, 45 + q[0]) if len(q) else 78, y))
dulce('regaliz', [(-4, 446)] + [(x + 1, y) for x, y in f] + [(-4, 812)], (52, 96, 148))
P = f'{O}/z-canta.webp'; i = cv2.imread(P, -1)
if i[270, 235, 3] > 100:
    a = i[..., 3]; y, x = np.mgrid[:i.shape[0], :i.shape[1]]; pie = ((x >= 254) & (x <= 289) & (y >= 238) & (y <= 273)) | ((x >= 300) & (x <= 334) & (y >= 220) & (y <= 250)); banda = (np.abs((x - 294) * .43 + (y - 248) * .9) < 26) & (y > 219) & (x > 205) | (x > 330) & (y > 160) & ((x - 330) + (y - 200) * .55 > 12); pardo = i[..., 2].astype(int) - i[..., 0] > 6
    a[banda & ~pie] = 0; a[pie & cv2.dilate(pardo.astype(np.uint8), np.ones((2, 2), np.uint8)).astype(bool)] = 0; n, l, s, _ = cv2.connectedComponentsWithStats((a > 40).astype(np.uint8)); a[~np.isin(l, [k for k in range(1, n) if s[k, 4] > 60])] = 0; i[..., 3] = np.minimum(a, np.clip(cv2.GaussianBlur(a, (0, 0), .7) * 1.15, 0, 255)).astype(np.uint8); cv2.imwrite(P, i, [cv2.IMWRITE_WEBP_QUALITY, 92])
json.dump(cajas, open(J, 'w'), separators=(',', ':'))
# los dulces pegados encima de antes ya no salen
import os
for n in ('galleta', 'choco', 'regaliz', 'nata', 'cristal', 'gelatina'):
    if os.path.exists(f'{O}/x-{n}.webp'): os.remove(f'{O}/x-{n}.webp')
    cajas.pop(f'x-{n}', None)
json.dump(cajas, open(J, 'w'), separators=(',', ':'))
