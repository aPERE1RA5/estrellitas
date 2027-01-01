"""Parte la casa de dulce de Hansel y Gretel (cuentos/hansel/o-casa.webp) en piezas macizas: tejas de galleta, nata, regaliz, bastones, onzas de la puerta, ventanas y la pared rota en trozos.
Uso: python3 piezas.py <salida>   →  casa.json (la malla), casa-b.json (para vuela.py) y ver.png. Las medidas de abajo son puntos de o-casa.webp; la lámina empieza en (640, 210)."""
import sys, pathlib, json, cv2, numpy as np
from PIL import Image
AQ = pathlib.Path(__file__).parent; sys.path.insert(0, str(AQ.parent / 'casas')); import comun as K
CU = AQ.parents[2] / 'cuentos/hansel'; sale = pathlib.Path(sys.argv[1]); X0, Y0 = 640, 210
im = np.array(Image.open(CU / 'o-casa.webp').convert('RGBA')); h, w = im.shape[:2]; rgb = im[..., :3]; claro = np.array(Image.open(CU / 'f-claro.webp').convert('RGB').resize((2370, 1333)))[Y0:Y0 + h, X0:X0 + w].astype(int)
Y, X = np.mgrid[:h, :w]; pol = lambda *P: cv2.fillPoly(np.zeros((h, w), np.uint8), [np.array(P, np.int32)], 1) > 0; caja = lambda a, b, c, d: (X >= a) & (X < c) & (Y >= b) & (Y < d)
igual = cv2.GaussianBlur(np.abs(rgb.astype(int) - claro).max(-1).astype(np.float32), (0, 0), 3) < 13 # los setos y las gominolas ya están en el claro
arb = igual & (Y > 700); arb = cv2.morphologyEx(arb.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((13, 13), np.uint8)) > 0; seto = pol((100, 890), (100, 735), (135, 738), (200, 768), (232, 810), (232, 890)) | pol((1115, 890), (1115, 735), (985, 738), (940, 760), (895, 800), (880, 890)); goma = (Y > 780) & ((X > 225) & (X < 362) | (X > 750) & (X < 900)) & igual
casa = (im[..., 3] > 128) & ~arb & ~seto & ~goma & (Y < 832); casa = cv2.morphologyEx(casa.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)) > 0
hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV); V, SA = hsv[..., 2].astype(int), hsv[..., 1].astype(int)
lab = np.full((h, w), -1); info = []
def pieza(m, tipo, cara, corte=None, minimo=60):
    m = m & casa & (lab < 0)
    if m.sum() < minimo: return
    n, q, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=4); m = q == 1 + st[1:, 4].argmax(); lab[m] = len(info); info.append((tipo, cara))
# --- chimenea, en cuatro bloques
CH = pol((318, 26), (405, 24), (454, 48), (450, 78), (446, 84), (446, 178), (414, 240), (328, 238), (328, 72), (318, 68))
pieza(CH & (Y < 76), 'bloque', 'CH'); pieza(CH & (Y >= 76) & (Y < 132), 'bloque', 'CH'); pieza(CH & (Y >= 132) & (Y < 186), 'bloque', 'CH'); pieza(CH & (Y >= 186), 'bloque', 'CH')
# --- nata: lo claro del borde del tejado, cortado en trozos
blanco = (V > 150) & (SA < 105); blanco = cv2.morphologyEx(blanco.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)) > 0
IZ, DE = pol((556, 96), (520, 108), (290, 440), (290, 524), (330, 524), (352, 450), (556, 160)), pol((556, 96), (596, 108), (822, 440), (822, 524), (784, 524), (762, 450), (556, 160))
def nata(m, cara, cortes, eje):
    m = cv2.dilate((m & blanco).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    for a, b in zip(cortes, cortes[1:]): pieza(m & (eje >= a) & (eje < b), 'nata', cara)
nata(IZ | DE & (X < 575), 'GI', [90, 200, 300, 392, 540], Y); nata(DE, 'GI', [90, 200, 300, 392, 540], Y)
nata(pol((178, 126), (326, 126), (326, 172), (178, 190)), 'RT', [170, 260, 340], X); nata(caja(420, 130, 500, 180) & ~IZ, 'RT', [400, 520], X); nata(pol((610, 130), (955, 124), (955, 215), (610, 195)) & ~DE, 'RT', [600, 720, 830, 960], X)
nata(pol((25, 425), (330, 440), (330, 528), (25, 528)) & ~IZ, 'RB', [20, 120, 215, 330], X); nata(pol((790, 440), (1090, 425), (1090, 528), (790, 528)) & ~DE, 'RB', [780, 900, 1000, 1095], X)
# --- el pico: vigas de regaliz y cuatro paneles
negro = cv2.morphologyEx(((V < 95) & (SA < 120)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) > 0
pieza(caja(376, 424, 742, 460), 'regaliz', 'GF'); pieza(caja(540, 140, 574, 428), 'regaliz', 'GF')
PIC = pol((556, 140), (322, 492), (380, 428), (735, 428), (790, 492))
for m in [PIC & (X < 545) & (Y - 428 < -(X - 390) * 1.33 + 28), PIC & (X > 570) & (Y - 428 < (X - 722) * 1.33 + 28)]: pieza(m, 'regaliz', 'GF')
for c in [(515, 300), (598, 300), (465, 395), (650, 395)]:
    d = pol(*[[(497, 300), (540, 200), (540, 378), (470, 320)], [(616, 300), (574, 200), (574, 378), (645, 320)], [(405, 428), (455, 338), (535, 428)], [(708, 428), (655, 338), (575, 428)]][[(515, 300), (598, 300), (465, 395), (650, 395)].index(c)]); pieza(d & ~negro, 'panel', 'GF')
pieza(caja(455, 300, 545, 428) , 'regaliz', 'GF'); pieza(caja(570, 300, 660, 428), 'regaliz', 'GF')
# --- tejas: cada galleta, separada por su borde oscuro
TE = (pol((195, 160), (560, 130), (560, 160), (330, 470), (30, 470)) | pol((556, 130), (935, 160), (1085, 470), (790, 470), (556, 160))) & casa & (lab < 0) & (Y < 470)
lum = cv2.GaussianBlur(V.astype(np.float32), (0, 0), 1.2); borde = cv2.morphologyEx(lum, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))); dt = cv2.distanceTransform((TE & (borde < 11)).astype(np.uint8), cv2.DIST_L2, 5); dt = cv2.GaussianBlur(dt, (0, 0), 3)
pico = (dt == cv2.dilate(dt, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (43, 31)))) & (dt > 4) & TE; _, mk = cv2.connectedComponents(cv2.dilate(pico.astype(np.uint8), np.ones((5, 5), np.uint8))); mk = mk.astype(np.int32); fondo = mk.max() + 1; mk[~TE & (mk == 0)] = fondo; cv2.watershed(np.dstack([np.clip(borde * 7, 0, 255).astype(np.uint8)] * 3), mk)
for k in range(1, fondo): pieza(cv2.dilate((mk == k).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0, 'teja', 'RL', minimo=150)
# --- puerta (ocho onzas), bastones y ventanas
pieza(caja(440, 498, 668, 538), 'baston', 'GF'); pieza(caja(448, 530, 478, 840), 'baston', 'GF'); pieza(caja(634, 530, 664, 840), 'baston', 'GF')
for a, b in [(478, 556), (556, 634)]:
    for c, d in [(530, 618), (618, 688), (688, 758), (758, 840)]: pieza(caja(a, c, b, d), 'onza', 'GF')
for x in (0, 631):
    pieza(caja(172 + x, 522, 316 + x, 722) & (pol((172 + x, 530), (190 + x, 522), (300 + x, 522), (316 + x, 540), (316 + x, 722), (176 + x, 722))) & ~caja(200 + x, 555, 298 + x, 686), 'marco', 'WF')
    for a, b, c, d in [(200, 555, 249, 620), (249, 555, 298, 620), (200, 620, 249, 686), (249, 620, 298, 686)]: pieza(caja(a + x, b, c + x, d), 'cristal', 'WF')
# --- postes
pieza(pol((352, 455), (384, 455), (404, 840), (366, 840)), 'regaliz', 'GF'); pieza(pol((728, 455), (762, 455), (746, 840), (706, 840)), 'regaliz', 'GF'); pieza(pol((80, 488), (120, 488), (142, 760), (104, 760)), 'regaliz', 'WF'); pieza(pol((992, 488), (1030, 488), (1004, 760), (970, 760)), 'regaliz', 'WF')
# --- lo demás es pared de galleta, que se rompe en trozos
rng = np.random.default_rng(11); ru = [cv2.GaussianBlur(rng.normal(size=(h, w)).astype(np.float32), (0, 0), 8) * 200 for _ in 'xy']
for zona, cara, n in [(caja(384, 455, 735, 840), 'GF', 16), (caja(90, 470, 375, 840), 'WF', 12), (caja(740, 470, 1030, 840), 'WF', 12)]:
    z = zona & casa & (lab < 0); yx = np.argwhere(z); pt = yx[rng.choice(len(yx), 1)].astype(float)
    while len(pt) < n: c = yx[rng.choice(len(yx), 50)]; pt = np.r_[pt, c[[np.min(np.hypot(*(c[:, None] - pt[None]).transpose(2, 0, 1)), 1).argmax()]]]
    de = np.stack([np.hypot(Y + ru[0] - a, X + ru[1] - b) for a, b in pt]).argmin(0)
    for k in range(n): pieza(z & (de == k), 'galleta', cara, minimo=200)
# lo que queda suelto, a la pieza más cercana
fal = casa & (lab < 0); _, idx = cv2.distanceTransformWithLabels((lab < 0).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); tab = np.zeros(idx.max() + 1, int); tab[idx[lab >= 0]] = lab[lab >= 0]; lab[fal] = tab[idx[fal]]
# --- la cámara de la lámina, de frente: la pared está a 14 m
F, Z, B = 2100., 14., 1045.; ojo = (B - 666.5) / F * Z; camj = dict(C=[0, ojo, -Z], r=[1, 0, 0], u=[0, 1, 0], w=[0, 0, 1], f=F)
class Cam(K.Camara):
    def __init__(s): s.C, s.r, s.u, s.w = [np.array(camj[q], float) for q in 'Cruw']; s.f = F; s.pl = {}
cam = Cam(); f = lambda z: (np.array([0, 0, 1.]), float(z)); cam.pl = dict(WF=f(0), GF=f(-.55), GI=f(-.75), CH=f(1.1))
ale, cum = np.array([0, 2.36, -.4]), np.array([0, 5.0, 2.1]); d = (cum - ale) / np.linalg.norm(cum - ale); nr = np.array([0, -d[2], d[1]]); cam.pl['RL'] = (nr, nr @ ale); cam.pl['RB'] = f(-.5); cam.pl['RT'] = (nr, nr @ (ale + np.array([0, .06, -.06])))
json.dump(camj, open(sale / 'camara.json', 'w')); GR = dict(bloque=.55, nata=.2, regaliz=.22, panel=.12, teja=.09, baston=.16, onza=.13, marco=.12, cristal=.07, galleta=.17)
P = []
for k, (t, c) in enumerate(info):
    m = lab == k
    if m.sum() < 60: continue
    p = K.contorno(m, 1.5 if t in ('teja', 'nata', 'marco') else 2.2)
    if p is None: continue
    p = p + [X0, Y0]
    def pon(mueve=None, osc=1.): v, uv, som, tr = K.maciza(cam, p, c, GR[t], mueve, .02 * (k % 3) if t == 'teja' else 0, rayo=True); P.append(dict(tipo=t, cara=c, atras=bool(mueve), v=v, uv=uv, som=som, t=tr, osc=osc))
    pon()
    if t == 'teja' and k % 2: pon(lambda q: np.stack([q[..., 0], q[..., 1], 4.2 - q[..., 2]], -1), .85) # la otra agua del tejado, que no se ve hasta que se cae
json.dump([dict(tipo=p['tipo'], cara=p['cara'], atras=p['atras'], v=p['v'].tolist(), t=p['t'].tolist()) for p in P], open(sale / 'casa-b.json', 'w'))
pin = rgb.copy(); fuera = (im[..., 3] < 250); pin = cv2.inpaint(pin, fuera.astype(np.uint8) * (cv2.dilate((~fuera).astype(np.uint8), np.ones((15, 15), np.uint8))), 3, cv2.INPAINT_TELEA); Image.fromarray(pin).save(sale / 'casa.webp', quality=88, method=6)
den = cv2.GaussianBlur(cv2.erode(cv2.morphologyEx(casa.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)), np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 2); den = np.dstack([np.full((h, w, 3), (44, 25, 18), np.uint8), (den * 255).astype(np.uint8)]); Image.fromarray(den).resize((w // 4, h // 4), Image.LANCZOS).save(sale / 'dentro.webp', quality=80) # lo oscuro que asoma por las grietas al hincharse
K.guarda(sale, 'casa.json', P, dict(caja=[X0, Y0, X0 + w, Y0 + h])); K.ver(rgb, lab, sale / 'ver.png', (0, 0, w, h))
import collections; print(collections.Counter(p['tipo'] for p in P)); a = np.vstack([p['v'] for p in P]); print(a.min(0).round(2), a.max(0).round(2))
