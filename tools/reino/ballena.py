# La ballena de estrellas en 3D: forma sacada de las tres vistas de la AJ-63 (lado, encima, debajo) y pintada con ellas mismas.
# Uso: python3 tools/reino/ballena.py <AJ-63.jpg> <salida>. Saca ballena.webp (piel), ballena-e.webp (qué brilla), ballena.bin y ballena.json
import sys, json, numpy as np, cv2
from scipy.interpolate import PchipInterpolator as P
from PIL import Image
I = cv2.imread(sys.argv[1]).astype('f4'); SALE = sys.argv[2]; M = 22 / 1590  # metros por punto: 22 m de largo
A0, A1 = 512, 2098; blanco = I.min(2) > 236; n, l, st, _ = cv2.connectedComponentsWithStats(blanco.astype('u1'), connectivity=4); masc = l != l[2, 2]
CE, CD = 836, 1368  # eje de la vista de encima y de la de debajo
def borde(x, a, b): c = np.nonzero(masc[a:b, int(x)])[0]; return a + c[0], a + c[-1]
# perfil: la aleta de arriba, las del pecho y la cola se quitan y se ponen aparte
xs = list(range(690, 2090, 20)); ar = [(x, borde(x, 60, 560)[0]) for x in xs if not 1000 < x < 1215]; ab = [(x, borde(x, 60, 560)[1]) for x in xs if x < 1290 or x > 1690]; an = []
for x in range(620, 2090, 20):
    if 1285 < x < 1640: continue
    a, b = borde(x, 560, 1100); an.append((x, (b - a) / 2))
arr = P(*zip((512, 283), (560, 276), (620, 262), *ar, (2098, 246))); aba = P(*zip((512, 297), (560, 306), (620, 322), *ab, (2098, 262))); anc = P(*zip((512, 7), (560, 17), *an, (2098, 8)))
f = lambda x: (arr(x), aba(x), anc(x))
# piel del cuerpo: medio contorno (de la espalda a la barriga); el otro lado es su espejo. Cada punto toma el color de la vista que mejor lo ve
lado = I.copy(); m = np.zeros(I.shape[:2], 'u1'); cv2.fillPoly(m, [np.int32([[1265, 548], [1350, 420], [1440, 325], [1560, 284], [1628, 296], [1640, 360], [1590, 420], [1500, 548]])], 255); hondo = np.zeros_like(m)
for x in range(1260, 1700): hondo[int(arr(x)) + 6:int(aba(x)) - 5, x] = 255
m &= hondo; dx = 215; src = np.roll(I, dx, 1); ys, xs2 = np.nonzero(m); c = (int((xs2.min() + xs2.max() + 1) // 2), int((ys.min() + ys.max() + 1) // 2)); lado = cv2.seamlessClone(src.astype('u1'), lado.astype('u1'), m, c, cv2.NORMAL_CLONE).astype('f4')
W, HC = 2048, 640; u = (np.arange(W) + .5) / W; th = (np.arange(HC) + .5) / HC * np.pi; X, T = np.meshgrid(A0 + u * (A1 - A0), th); t, b, w = f(X); yc = (t + b) / 2; h = (b - t) / 2
Y = yc - h * np.cos(T); Z = w * np.sin(T); ny, nz = np.cos(T) / h, np.sin(T) / np.maximum(w, 1); q = np.hypot(ny, nz); ny /= q; nz /= q
toma = lambda im, x, y: cv2.remap(im, x.astype('f4'), y.astype('f4'), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); s = lambda a, b, v: (lambda k: k * k * (3 - 2 * k))(np.clip((v - a) / (b - a), 0, 1))
dentro = .955; Xc = np.clip(X, 545, 2082); cl = toma(lado, Xc, yc + (Y - yc) * dentro); Xv = np.clip(X, 648, 2082); kv = anc(Xv) / np.maximum(w, 1); ce = toma(I, Xv, CE + Z * dentro * kv); cd = toma(I, Xv, CD + Z * dentro * kv)  # la punta de la cola queda debajo de la aleta: sigue con el color de antes
pe = s(.42, .72, nz) * s(655, 760, X); arriba = (T < np.pi / 2)[..., None]; cuerpo = cl * pe[..., None] + np.where(arriba, ce, cd) * (1 - pe[..., None])
ATL = np.zeros((1024, W, 3), 'f4'); ATL[:HC] = cuerpo; V0 = HC / 1024
P_, N_, U_, K_, ID = [], [], [], [], []  # sitio (a lo largo, arriba, a babor), normal, dibujo, (aleta, cuánto dobla)
def malla(p, n, uv, k, na, nb, alreves=False):
    o = sum(map(len, P_)); P_.append(p.reshape(-1, 3)); N_.append((n / np.linalg.norm(n, axis=-1, keepdims=True)).reshape(-1, 3)); U_.append(uv.reshape(-1, 2)); K_.append(k.reshape(-1, 2)); i, j = np.meshgrid(np.arange(na - 1), np.arange(nb - 1), indexing='ij'); a = o + i * nb + j; q = np.stack([a, a + 1, a + nb, a + 1, a + nb + 1, a + nb], -1).reshape(-1, 3); ID.append(q[:, ::-1] if alreves else q)
YB = 285.; a = lambda x: (x - A0) * M; NA, NB = 90, 41
xx = A0 + (A1 - A0) * (1 - (1 - np.linspace(0, 1, NA)) ** 1.25); tt = np.linspace(-np.pi, np.pi, NB); X, T = np.meshgrid(xx, tt, indexing='ij'); t, b, w = f(X); h = (b - t) / 2; y = (YB - (t + b) / 2 + h * np.cos(T)) * M; z = w * np.sin(T) * M; p = np.stack([a(X), y, z], -1)
d1, d2 = np.gradient(p, axis=0), np.gradient(p, axis=1); n = np.cross(d1, d2); n[:, 0] = n[:, -1] = (n[:, 0] + n[:, -1]) / 2; fuera = p - np.stack([p[..., 0], (YB - (t + b) / 2) * M, 0 * z], -1); sg = np.sign((n * fuera).sum()); n *= sg
malla(p, n, np.stack([(X - A0) / (A1 - A0), abs(T) / np.pi * V0], -1), np.zeros(X.shape + (2,)), NA, NB, sg < 0)
def lamina(mk, R, E, caja, dib, na, nb, grosor, pon, sube, invierte=False):
    # una aleta: se mide a tiras de la raíz a la punta; dos caras con su dibujo y un poco de bulto
    R, E = np.array(R, 'f8'), np.array(E, 'f8'); L = np.linalg.norm(E - R); d = (E - R) / L; q = np.array([-d[1], d[0]]); tk = np.linspace(0, 1, na); ex = []
    for k in tk:
        c = R + d * L * min(k, .985); r = np.arange(-260, 260); pt = np.int32(c + q * r[:, None]); ok = np.array([mk[y, x] for x, y in pt]); r = r[ok]; ex.append((r.min(), r.max()) if len(r) else ex[-1])
    ex = np.array(ex, 'f8'); ex = cv2.GaussianBlur(ex, (1, 3), 0); med = ex.mean(1); an = (ex[:, 1] - ex[:, 0]) / 2 - 2; an *= np.where(tk > .97, .5, 1); kj = np.linspace(-1, 1, nb); K, J = np.meshgrid(tk, kj, indexing='ij'); PX = R + d * (K * L)[..., None] + q * (med[:, None] + J * an[:, None])[..., None]
    for cara, (im, ej, (u0, v0, uw, vh)) in enumerate(dib):
        ATL[v0:v0 + vh, u0:u0 + uw] = cv2.resize(toma(im, *np.meshgrid(np.linspace(caja[0], caja[2], uw * 2), ej(np.linspace(caja[1], caja[3], vh * 2)))), (uw, vh), interpolation=cv2.INTER_AREA)
        g = grosor * an[:, None] * np.sqrt(np.maximum(0, 1 - J ** 2)) * (1 if cara == 0 else -1); o = pon(PX, K, g); n = np.cross(np.gradient(o, axis=0), np.gradient(o, axis=1)); n *= np.sign((n * sube(o)).sum()) * (1 if cara == 0 else -1)
        for sg in (1, -1) if invierte is not None else (1,):
            o2, n2 = o.copy(), n.copy(); o2[..., 2] *= sg; n2[..., 2] *= sg; ali = np.cross(o[1, 0] - o[0, 0], o[0, 1] - o[0, 0]) @ n[0, nb // 2] * 1; uv = np.stack([(u0 + (PX[..., 0] - caja[0]) / (caja[2] - caja[0]) * uw) / W, (v0 + (PX[..., 1] - caja[1]) / (caja[3] - caja[1]) * vh) / 1024], -1); malla(o2, n2, uv, np.stack([np.full(K.shape, float(sg) if invierte else 0.), K], -1), na, nb, (ali < 0) != (sg < 0))
ig = lambda v: v; deb = lambda v: v + CD - CE; esp = lambda im: im
# del pecho: planas en la vista de encima; aquí salen del costado, hacia fuera (la app las inclina y las bate). Se alargan un poco
soloA = masc.copy(); soloA[:1000, 1300:1640] &= np.arange(1000)[:, None] > (CE + anc(np.arange(1300, 1640)) - 14)[None]; soloA[:CE + 90] = False; soloA[1095:] = False; soloA[:, :1296] = False; soloA[:, 1625:] = False
LAR = 1.5; hz = float(anc(1560)) * .90; hy = YB - (float(arr(1560)) * .36 + float(aba(1560)) * .64)
lamina(soloA, (1588, 966), (1302, 1068), (1290, 950, 1630, 1090), [(I, ig, (0, 648, 676, 280)), (I, deb, (684, 648, 676, 280))], 18, 9, .14, lambda PX, K, g: np.stack([(1575 + (PX[..., 0] - 1575) * .92 - A0) * M, (hy + g) * M, (hz + (PX[..., 1] - 955) * LAR * 1.25) * M], -1), lambda o: np.array([0, 1., 0]), True)
# la cola: media, y su espejo
cola = masc.copy(); cola[:, 640:] = False; cola[:CE - 1] = False; cola[1100:] = False
lamina(cola, (572, CE + 1), (412, 1040), (400, CE, 640, 1050), [(I, ig, (1368, 648, 330, 288)), (I, deb, (1706, 648, 330, 288))], 16, 11, .10, lambda PX, K, g: np.stack([(PX[..., 0] - A0) * M, (YB - 289 + g) * M, (PX[..., 1] - CE) * M], -1), lambda o: np.array([0, 1., 0]), False)
# la aleta de arriba
dor = masc.copy(); dor[:, 1230:] = False; dor[:, :1000] = False; dor[165:] = False
lamina(dor, (1120, 158), (1034, 97), (1000, 90, 1230, 170), [(I, ig, (0, 936, 330, 84)), (I, ig, (0, 936, 330, 84))], 8, 9, .13, lambda PX, K, g: np.stack([(PX[..., 0] - A0) * M, (YB - PX[..., 1]) * M, g * M], -1), lambda o: np.array([0, 0, 1.]), None)
# el papel de alrededor de las aletas, del color de al lado, para que el borde no salga blanco
z = ATL[HC:]; pap = (z.min(2) > 225).astype('u1'); n_, l_, st_, _ = cv2.connectedComponentsWithStats(pap); g = np.isin(l_, [i for i in range(1, n_) if st_[i, 4] > 700]) | (z.sum(2) == 0); g = cv2.dilate(g.astype('u1'), np.ones((5, 5))) > 0; d_, li = cv2.distanceTransformWithLabels(g.astype('u1'), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); yy, xx_ = np.nonzero(~g); tb = np.zeros(li.max() + 1, 'i8'); tb[li[yy, xx_]] = np.arange(len(yy)); k = tb[li]; z[g] = z[yy[k], xx_[k]][g]
ATL = np.clip(ATL, 0, 255)
# lo que brilla: puntos claros y pequeños sobre lo oscuro (la barriga, no)
g = ATL.mean(2); te = g - cv2.morphologyEx(cv2.GaussianBlur(g, (0, 0), .8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (23, 23))); fo = cv2.GaussianBlur(g, (0, 0), 14); oro = ATL[..., 2] - ATL[..., 0]; oro = oro - cv2.GaussianBlur(oro, (0, 0), 14); br = np.maximum(s(34, 90, te) * s(168, 140, fo), s(28, 70, oro) * s(196, 172, fo)); ex, ey = 1719, 273
uo = (ex - A0) / (A1 - A0); t, b = float(arr(ex)), float(aba(ex)); vo = np.arccos(((t + b) / 2 - ey) / ((b - t) / 2) ) / np.pi * HC; cv2.circle(br, (int(uo * W), int(vo)), 46, 0, -1); br[HC - 14:HC + 16] = 0; br[960:] = 0; n_, l_, st_, _ = cv2.connectedComponentsWithStats((br > .12).astype('u1')); quita = [i for i in range(1, n_) if st_[i, 4] > 1500 or (max(st_[i, 2], st_[i, 3]) > 26 and st_[i, 4] < .22 * st_[i, 2] * st_[i, 3]) or st_[i, 2] > 80 or st_[i, 2] > 3.2 * st_[i, 3] and st_[i, 4] > 40]; br[np.isin(l_, quita)] = 0; br[:, int((2050 - A0) / (A1 - A0) * W):] = 0
Image.fromarray(ATL[..., ::-1].astype('u1')).save(f'{SALE}/ballena.webp', quality=88, method=6); Image.fromarray((cv2.resize(cv2.GaussianBlur(br, (0, 0), 1.2), (1024, 512), interpolation=cv2.INTER_AREA) * 255).clip(0, 255).astype('u1')).convert('RGB').save(f'{SALE}/ballena-e.webp', quality=82, method=6)
p, n, u, k, i = map(np.concatenate, (P_, N_, U_, K_, ID)); d = np.concatenate([p, n, u, k], 1).astype('f4'); i = np.where((np.einsum('ij,ij->i', np.cross(p[i[:, 1]] - p[i[:, 0]], p[i[:, 2]] - p[i[:, 0]]), n[i].sum(1)) < 0)[:, None], i[:, ::-1], i); open(f'{SALE}/ballena.bin', 'wb').write(d.tobytes() + i.astype('u2').tobytes())
json.dump({'v': len(p), 'i': int(i.size), 'largo': (A1 - A0) * M, 'ojo': [uo, vo / 1024], 'oye': [a(ex), (YB - ey) * M, float(anc(ex)) * M], 'gozne': [a(1560), hy * M, hz * M], 'soplo': [a(1790), (YB - float(arr(1790))) * M]}, open(f'{SALE}/ballena.json', 'w')); print(len(p), 'vértices', i.size // 3, 'triángulos', p.min(0), p.max(0), open(f'{SALE}/ballena.json').read())
