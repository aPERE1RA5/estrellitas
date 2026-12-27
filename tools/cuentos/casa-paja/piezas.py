"""Parte la casa de paja de la lámina en haces con volumen, puestos en 3D con la cámara de la propia lámina (camara.json).
Uso: python3 piezas.py <salida>. Deja casa.webp (todas las piezas pintadas), malla.json (vértices, de qué pieza son) y piezas.json (para vuela.py)."""
import cv2, json, sys, numpy as np, pathlib
from PIL import Image
AQ = pathlib.Path(__file__).parent; CU = AQ.parents[2] / 'cuentos/cerditos'; sale = pathlib.Path(sys.argv[1]); sale.mkdir(exist_ok=True, parents=True)
K = json.load(open(AQ / 'camara.json')); C, r, u, w = [np.array(K[k]) for k in 'Cruw']; f = K['f']; W, L, H, HR, o, e, He, t = [K[k] for k in ['W', 'L', 'H', 'HR', 'o', 'e', 'He', 't']]
rng = np.random.default_rng(5); cajas = json.load(open(CU / 'cajas.json'))
rgb = np.array(Image.open(CU / 'P-fondo.webp').convert('RGB').resize((2000, 1333))); al = np.zeros((1333, 2000), np.uint8)
for i in range(1, 6):
    b = cajas[f'P-t{i}']; q = np.array(Image.open(CU / f'P-t{i}.webp').convert('RGBA').resize((b[2] - b[0], b[3] - b[1])))[..., 3]; al[b[1]:b[3], b[0]:b[2]] = np.maximum(al[b[1]:b[3], b[0]:b[2]], q)
Y, X = np.mgrid[0:1333, 0:2000]
R_, G_, B_ = [cv2.blur(rgb[..., i], (3, 3)).astype(int) for i in range(3)]; ajeno = ((G_ > R_ - 4) | (B_ > R_ - 12)) & (R_ > 70); ajeno = cv2.morphologyEx(ajeno.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0 # cielo y hierba que venían pegados al recorte
def rayo(x, y): x, y = np.asarray(x, float), np.asarray(y, float); return ((x - 1000) / f)[..., None] * r - ((y - 666.5) / f)[..., None] * u + w
def corta(x, y, n, d0): d = rayo(x, y); return C + d * ((d0 - C @ n) / (d @ n))[..., None]
pend = np.array([-(HR + t - He), W / 2 + e, 0]); pend = pend / np.linalg.norm(pend); PL = {'RL': (pend, pend @ np.array([-e, He, 0])), 'RR': (np.array([0, 0, 1.]), -o), 'WF': (np.array([0, 0, 1.]), 0.), 'WL': (np.array([1., 0, 0]), 0.)}
def pol(P): m = np.zeros((1333, 2000), np.uint8); cv2.fillPoly(m, [np.array(P) + [550, 150]], 1); return m > 0
RR = pol([(880, 90), (890, 85), (1110, 480), (1110, 530), (1015, 520), (985, 440), (825, 165), (840, 140)]); RL = pol([(280, 200), (335, 110), (820, 30), (900, 60), (880, 95), (840, 140), (790, 205), (715, 315), (648, 420), (622, 508), (560, 520), (70, 525), (80, 440)]) & ~RR
cara = np.where(RR, 1, np.where(RL, 0, np.where(X >= 1157, 2, 3))); NC = ['RL', 'RR', 'WF', 'WL']
ruido = cv2.GaussianBlur(rng.normal(size=(1333, 2000)), (0, 0), 14); ruido /= ruido.std(); raya = cv2.GaussianBlur(rng.normal(size=(1, 4000)), (0, 0), 1.2).ravel(); raya /= raya.std()
lab = -np.ones((1333, 2000), int); info = []
def pieza(m, plano, tipo): k = len(info); lab[m] = k; info.append(dict(cara=plano, tipo=tipo))
# la madera, de una pieza: ventana (cuatro palos), dentro de la ventana, puerta y su marco
MAD = [('WL', 'madera', [(262, 512), (450, 512), (450, 552), (262, 552)]), ('WL', 'madera', [(262, 672), (450, 672), (450, 724), (262, 724)]), ('WL', 'madera', [(276, 552), (318, 552), (318, 672), (276, 672)]), ('WL', 'madera', [(410, 552), (436, 552), (436, 672), (410, 672)]), ('WL', 'hueco', [(318, 552), (410, 552), (410, 672), (318, 672)]),
       ('WF', 'marco', [(688, 474), (924, 474), (924, 524), (688, 524)]), ('WF', 'marco', [(706, 524), (742, 524), (742, 880), (706, 880)]), ('WF', 'marco', [(874, 524), (908, 524), (908, 870), (874, 870)]), ('WF', 'puerta', [(742, 510), (874, 510), (874, 872), (742, 872)])]
madera = np.zeros_like(RR)
for p, tipo, P in MAD: m = pol(P) & (al > 100) & ~madera; madera |= m; pieza(m, p, tipo)
def reparte(p, m, S_, T_, ancho, filas):
    n = np.floor((S_ + ruido * .05) / ancho).astype(int); q = raya[(np.abs(S_) * 90).astype(int) % 4000] * .07 + ruido * .05; fi = np.zeros_like(n)
    for c in filas: fi += (T_ + q + .12 * ((n * 7) % 3 - 1)) > c
    cod = n * 20 + fi
    for c in np.unique(cod[m]):
        z = m & (cod == c)
        if z.sum() > 250: pieza(z, p, 'paja')
al[ajeno & ~madera] = 0; libre = (al > 100) & ~madera
for i, p in enumerate(NC):
    n, d0 = PL[p]; P = corta(X, Y, n, d0); m = libre & (cara == i)
    if p == 'WL': reparte(p, m, P[..., 2], P[..., 1], .44, [.85, 1.75])
    if p == 'WF': reparte(p, m, P[..., 0], P[..., 1], .42, [.85, 1.75, 2.75, 3.65])
    if p == 'RL': reparte(p, m, P[..., 2], (P[..., 1] - He) / pend[1], .62, [.62, 1.4, 2.2])
    if p == 'RR': reparte(p, m, P[..., 0] * 0 + .3, P[..., 1], 5, [2.6, 3.0, 3.5, 4.0, 4.5])
# lo que ha quedado suelto, a la pieza más cercana de su misma cara
falta = libre & (lab < 0); _, idx = cv2.distanceTransformWithLabels((lab < 0).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); yy, xx = np.nonzero(lab >= 0); tab = np.zeros(idx.max() + 1, int); tab[idx[yy, xx]] = lab[yy, xx]; lab[falta] = tab[idx[falta]]
# Los haces acaban deshilachados: cada pajita se alarga lo suyo por encima de la pieza de al lado (que lleva el mismo dibujo: quieta, no se nota)
DIR = dict(RL=np.array([-.52, .85]), RR=np.array([.5, .87]), WF=np.array([0, 1.]), WL=np.array([0, 1.]))
def deshila(m0, c):
    d = DIR[c]; per = np.abs(X * d[1] - Y * d[0]); q = per.astype(int) % 4000; largo = np.abs(raya2[q]) * 34; sale_ = m0 > 0; misma = (cara == NC.index(c)) & (al > 60) & ~madera
    for s in (1, -1):
        for paso in range(5, 60, 5):
            M_ = np.float32([[1, 0, d[0] * paso * s], [0, 1, d[1] * paso * s]]); sale_ |= (cv2.warpAffine(m0, M_, (2000, 1333), flags=cv2.INTER_NEAREST) > 0) & (largo > paso) & misma
    return sale_
raya2 = cv2.GaussianBlur(rng.normal(size=(1, 4000)), (0, 0), .9).ravel(); raya2 /= raya2.std()
# --- cada pieza, a su hueco de la hoja
TAM = (2048, 2048); hoja = np.zeros((TAM[1], TAM[0], 4), np.uint8); rec = []
for k in range(len(info)):
    m0 = (lab == k).astype(np.uint8); m = cv2.dilate(m0, np.ones((5, 5), np.uint8)) * (al > 60)
    if info[k]['tipo'] == 'paja': m = deshila(m0, info[k]['cara']) | (m > 0)
    m = m.astype(np.uint8); ys, xs = np.nonzero(m); rec.append((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1, m))
x0 = y0 = alto = 2; alto = 0
for k in sorted(range(len(rec)), key=lambda k: -(rec[k][3] - rec[k][1])):
    a, b, c, d, m = rec[k]; an, h = c - a, d - b
    if x0 + an + 4 > TAM[0]: x0 = 2; y0 += alto + 4; alto = 0
    M = m[b:d, a:c]; h0 = hoja[y0:y0 + h, x0:x0 + an]; h0[..., :3] = rgb[b:d, a:c]; h0[..., 3] = cv2.GaussianBlur(M * 255, (3, 3), 0) * (M > 0); info[k].update(caja=(int(a), int(b), int(c), int(d)), uv=(x0, y0)); x0 += an + 4; alto = max(alto, h)
ALTO = y0 + alto + 4; assert ALTO <= 2048, ALTO; hoja = hoja[:ALTO]
relleno = cv2.inpaint(hoja[..., :3], (hoja[..., 3] == 0).astype(np.uint8), 3, cv2.INPAINT_NS) if False else hoja[..., :3]; Image.fromarray(np.dstack([relleno, hoja[..., 3]])).save(sale / 'casa.webp', quality=88, method=6)
# --- mallas: delante, abombada hacia la cámara (así, quieta, se ve igual que la lámina); detrás, abombada hacia dentro
GR = dict(paja=.2, madera=.07, marco=.09, puerta=.045, hueco=.0); piezas = []
def malla(k, mueve=None, oscuro=1.):
    i = info[k]; a, b, c, d = i['caja']; n, d0 = PL[i['cara']]; nx = 1 + max(2, min(5, round((c - a) / 26))); ny = 1 + max(2, min(6, round((d - b) / 45))); gx, gy = np.meshgrid(np.linspace(a, c, nx), np.linspace(b, d, ny)); base = corta(gx, gy, n, d0); s = np.linspace(-1, 1, nx)[None]; q = np.linspace(-1, 1, ny)[:, None]
    g = GR[i['tipo']]; per = np.sqrt(np.clip(1 - np.abs(s) ** 2.5, 0, 1)) * np.clip(1 - np.abs(q) ** 6, .0, 1) if i['tipo'] == 'paja' else np.ones((ny, nx)); D = rayo(gx, gy); D /= np.linalg.norm(D, axis=-1, keepdims=True); fr = base - D * (per * g)[..., None]; at = base + D * (per * g)[..., None]
    if i['cara'] == 'RL': at = base + D * (per * g * .6)[..., None]
    if mueve: fr, at = mueve(fr), mueve(at)
    U = (gx - a + i['uv'][0]) / TAM[0]; Vv = (gy - b + i['uv'][1]) / ALTO; vs, uv, tr = [], [], []
    for lado, P in enumerate((fr, at)):
        z = len(vs); vs += P.reshape(-1, 3).tolist(); uv += np.stack([U, Vv], -1).reshape(-1, 2).tolist()
        for y in range(ny - 1):
            for x in range(nx - 1): p = z + y * nx + x; q4 = [p, p + nx, p + 1, p + 1, p + nx, p + nx + 1]; tr += q4 if (lado == 0) != bool(mueve) else [q4[0], q4[2], q4[1], q4[3], q4[5], q4[4]]
    if i['tipo'] != 'paja' and g: # el canto de la madera
        borde = [x for x in range(nx)] + [y * nx + nx - 1 for y in range(1, ny)] + [(ny - 1) * nx + x for x in range(nx - 2, -1, -1)] + [y * nx for y in range(ny - 2, 0, -1)]; z = nx * ny
        ce = np.array([(a + c) / 2 - a + i['uv'][0], (b + d) / 2 - b + i['uv'][1]]) / [TAM[0], ALTO]; y0_ = len(vs); nb = len(borde)
        for w0 in (0, z): vs += [vs[w0 + j] for j in borde]; uv += [(ce + (np.array(uv[j]) - ce) * .8).tolist() for j in borde] # con el color de dentro, no con la raya negra del borde
        for j in range(nb): a1, b1 = y0_ + j, y0_ + (j + 1) % nb; tr += [a1, a1 + nb, b1, b1, a1 + nb, b1 + nb]
    vs = np.array(vs); cen = vs.mean(0); piezas.append(dict(tipo=i['tipo'], cara=i['cara'], atras=bool(mueve), osc=oscuro, c=cen.tolist(), v=(vs - cen).round(4).tolist(), uv=np.round(uv, 5).tolist(), t=tr))
for k in range(len(info)): malla(k)
# lo que la lámina no enseña: la pared del fondo, la de la derecha y la otra agua del tejado, con la misma paja del revés
for k, i in enumerate(info):
    if i['tipo'] != 'paja': continue
    a, b, c, d = i['caja']; cen = corta((a + c) / 2, (b + d) / 2, *PL[i['cara']])
    if i['cara'] == 'WL': malla(k, lambda P: np.stack([W - .3 - P[..., 0], P[..., 1] * .95, .25 + P[..., 2] * .86], -1), .72)
    if i['cara'] == 'WF' : malla(k, lambda P: np.stack([W / 2 + (P[..., 0] - W / 2) * .86, P[..., 1] * .95, L - .45 - P[..., 2]], -1), .66)
    if i['cara'] == 'RL': malla(k, lambda P: np.stack([W / 2 + .22 + (W / 2 - P[..., 0]) * .8, He + (P[..., 1] - He) * .84 - .05, .1 + P[..., 2] * .95], -1), .8)
json.dump(piezas, open(sale / 'piezas.json', 'w')); print(len(info), 'pintadas,', len(piezas), 'piezas', sum(len(p['t']) // 3 for p in piezas), 'triángulos; hoja', ALTO, (sale / 'casa.webp').stat().st_size // 1024, 'KB')
v = np.array([hash((k * 37) % 101) * 2 % 256 for k in range(len(info))]); vis = rgb.copy(); col = rng.integers(40, 255, (len(info), 3)); vis[lab >= 0] = (vis[lab >= 0] * .5 + col[lab[lab >= 0]] * .5); Image.fromarray(vis[150:1150, 550:1750]).save(sale / 'ver.png')
