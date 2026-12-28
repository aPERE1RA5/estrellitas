# El tiburón (AK-9) y el pez farol (AK-10) en 3D, con la forma y la pintura de sus vistas planas. Sin Blender: el cuerpo es un perfil por tiras, la mandíbula va aparte y se abre, y los dientes son conos.
# Uso: python3 tools/reino/fieras.py <hojas> <dibujos/fieras>. Medidas en puntos de la hoja reducida a 1872 × 1248. Metros: x a la derecha, y arriba, z hacia el hocico.
import sys, json, numpy as np, cv2
from scipy.interpolate import PchipInterpolator as P
HO, SA = sys.argv[1:]; K = 2496 / 1872
su = lambda a, b, v: (lambda k: k * k * (3 - 2 * k))(np.clip((v - a) / (b - a), 0, 1))
F = dict(
 tiburon=dict(hoja=9, largo=9.0, caja=(312, 32, 1576, 474), nariz=322, fin=1412, eje=268,
  arr=[(322, 247), (328, 236), (345, 229), (400, 214), (480, 193), (560, 175), (640, 163), (720, 156), (800, 151), (900, 158), (985, 168), (1080, 187), (1200, 212), (1280, 231), (1350, 241), (1412, 250)],
  aba=[(322, 249), (330, 263), (350, 279), (392, 303), (440, 333), (500, 355), (560, 367), (640, 379), (720, 385), (860, 385), (960, 378), (1060, 352), (1165, 318), (1235, 307), (1290, 298), (1352, 286), (1412, 272)],
  anc=[(322, 2), (335, 26), (360, 46), (400, 68), (450, 86), (520, 101), (600, 112), (700, 117), (800, 114), (900, 102), (1000, 84), (1100, 62), (1200, 40), (1300, 23), (1350, 15), (1412, 5)],
  esquina=(506, 312), lipu=[(322, 249), (330, 263), (350, 279), (392, 302), (430, 299), (480, 299), (506, 312)], lipl=[(412, 329), (440, 326), (480, 312), (506, 311)], arru=402, bajj=[(412, 331), (430, 340), (470, 352), (506, 357)], mand=412, hondo=16, ancj=[(412, 3), (415, 24), (422, 42), (436, 60), (460, 78), (506, 101)],
  aletas=[('l', (795, 36, 992, 178), .055, 0), ('l', (1198, 194, 1272, 238), .03, 0), ('l', (1340, 70, 1572, 406), .05, 3), ('l', (1236, 288, 1290, 326), .03, 0)]),
 farol=dict(hoja=10, largo=4.2, caja=(450, 48, 1420, 424), nariz=622, fin=1262, eje=270,
  arr=[(622, 184), (630, 176), (650, 166), (670, 152), (700, 126), (740, 108), (790, 99), (850, 95), (920, 100), (990, 128), (1060, 153), (1120, 176), (1180, 204), (1220, 209), (1262, 206)],
  aba=[(622, 190), (650, 240), (690, 332), (712, 398), (740, 405), (800, 411), (870, 414), (940, 404), (1000, 380), (1050, 340), (1100, 314), (1160, 296), (1210, 285), (1262, 288)],
  anc=[(622, 4), (630, 48), (645, 84), (670, 112), (700, 126), (760, 136), (820, 138), (880, 128), (940, 110), (1000, 82), (1060, 60), (1120, 42), (1180, 27), (1262, 13)],
  esquina=(712, 330), lipu=[(622, 190), (640, 207), (665, 246), (690, 296), (712, 330)], lipl=[(564, 308), (600, 311), (650, 317), (712, 330)], arru=622, bajj=[(564, 313), (580, 338), (620, 358), (660, 380), (712, 398)], mand=564, hondo=30, ancj=[(564, 3), (570, 36), (582, 66), (600, 92), (640, 118), (712, 130)],
  aletas=[('l', (1060, 110, 1212, 204), .03, 0), ('l', (1240, 154, 1412, 340), .035, 3), ('l', (1086, 296, 1208, 370), .03, 0)]))
TODO, FI = b'', {}
for nom, f in F.items():
    I = cv2.imread(f'{HO}/AK-{f["hoja"]}.jpg').astype('f4'); f['eje'] = float(f['eje']); x0, y0, x1, y1 = f['caja']
    bl = (I.min(2) > 236).astype('u1'); n, l, st, _ = cv2.connectedComponentsWithStats(bl, connectivity=4); masc = (l != l[2, 2])
    if nom == 'farol':  # los rotos de las aletas también son huecos
        ys, xs = np.nonzero(bl); ok = (xs / K > 1090); masc[ys[ok], xs[ok]] = False
    else:  # nada de rojo: los arañazos se quedan, la sangre no
        b, g, r = I[..., 0], I[..., 1], I[..., 2]; rojo = cv2.dilate(((r - np.maximum(g, b) > 9) & (r < 225)).astype('u1'), np.ones((3, 3))) > 0; yy, xx = np.mgrid[:I.shape[0], :I.shape[1]] / K; rojo &= ~((xx > 395) & (xx < 500) & (yy > 292) & (yy < 334)); gr = I.mean(2, keepdims=True); I = np.where(rojo[..., None], gr * np.array([.99, .99, 1.02]) + 6, I)
        na = np.zeros(masc.shape, 'u1'); na[int(258 * K):int(288 * K), int(372 * K):int(388 * K)] = 1; I = cv2.inpaint(I.clip(0, 255).astype('u1'), na, 7, cv2.INPAINT_TELEA).astype('f4')
    # el papel, del color de lo de al lado
    fu = cv2.erode(masc.astype('u1'), np.ones((3, 3))) == 0; d, li = cv2.distanceTransformWithLabels(fu.astype('u1'), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); yy, xx = np.nonzero(~fu); tb = np.zeros(li.max() + 1, 'i8'); tb[li[yy, xx]] = np.arange(len(yy)); k = tb[li]; J = I.copy(); J[fu] = I[yy[k], xx[k]][fu]
    W, H = 2048, 1024; e = W / (x1 - x0); hv = int((y1 - y0) * e); ATL = np.zeros((H, W, 4), 'f4')
    rec = lambda im, c, t: cv2.warpAffine(im.astype('f4'), np.float32([[t[0] / (c[2] - c[0]) / K, 0, -c[0] * t[0] / (c[2] - c[0])], [0, t[1] / (c[3] - c[1]) / K, -c[1] * t[1] / (c[3] - c[1])]]), t, flags=cv2.INTER_AREA if t[0] < (c[2] - c[0]) * K else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    ATL[:hv, :, :3] = rec(J, f['caja'], (W, hv)); ATL[:hv, :, 3] = rec(masc * 255., f['caja'], (W, hv)); U = lambda x, y: np.stack([(np.asarray(x, 'f4') - x0) * e / W, (np.asarray(y, 'f4') - y0) * e / H], -1); L0 = hv + 8
    # parches: boca (de la garganta al labio), diente (raíz a punta) y la aleta del pecho
    hb = min(1024 - L0, 200); bo = np.linspace(0, 1, 512)[None, :, None]; osc, cla = np.array([18, 10, 22.]), np.array([96, 74, 138.]); ATL[L0:L0 + hb, :512, :3] = (osc + (cla - osc) * bo ** 1.5) * (.9 + .2 * cv2.GaussianBlur(np.random.default_rng(3).random((hb, 512, 1)).astype('f4'), (0, 0), 5)[..., None].reshape(hb, 512, 1)); ATL[L0:L0 + hb, 512:640, :3] = np.array([150, 176, 190]) + (np.array([226, 242, 248]) - np.array([150, 176, 190])) * np.linspace(0, 1, 128)[None, :, None] ** .6; ATL[L0:L0 + hb, 512:640, :3] *= (1 - .75 * np.exp(-((np.linspace(0, 1, 128)) / .10) ** 2))[None, :, None]; ATL[L0:L0 + hb, :640, 3] = 255
    PEC = (625, 790, 765, 950) if nom == 'tiburon' else (875, 200, 1030, 338); mp = masc.astype('u1') * 255
    pol = [(628, 796), (752, 806), (765, 950), (625, 950)] if nom == 'tiburon' else [(876, 262), (905, 246), (935, 215), (990, 200), (1030, 225), (1030, 310), (975, 338), (930, 312), (905, 312), (880, 300)]; so = np.zeros(masc.shape, 'u1'); cv2.fillPoly(so, [np.int32(np.array(pol) * K)], 1); tw, th = 300, hb
    if nom == 'farol':  # agujeros y picos de la aleta, a mano: detrás está el cuerpo, no el papel
        c = np.array([886, 281.]); so[:] = 0; pt = [(884, 298), (876, 281), (884, 264), (910, 254), (938, 232), (952, 214), (975, 206), (984, 212), (1003, 214), (1003, 226), (1016, 234), (1010, 246), (1024, 256), (1014, 268), (1022, 284), (1009, 292), (1012, 306), (997, 310), (992, 322), (978, 322), (968, 333), (955, 318), (930, 306), (905, 302)]; cv2.fillPoly(so, [np.int32(np.array(pt) * K)], 1)
    ATL[L0:L0 + hb, 660:960, :3] = rec(J, PEC, (tw, th)); ATL[L0:L0 + hb, 660:960, 3] = rec(so * mp.astype('f4') if nom == 'tiburon' else so * 255., PEC, (tw, th))
    M = f['largo'] / (f['fin'] - f['nariz']); XC = (f['nariz'] + f['fin']) / 2; a3 = lambda x, y, z: (lambda q: np.stack([q[2] * M, (f['eje'] - q[1]) * M, (XC - q[0]) * M], -1))(np.broadcast_arrays(x, y, z))
    V, N, UV, C, ID = [], [], [], [], []
    def mete(p, uv, tipo, peso, na, nb, volt=None, nor=None):
        o = sum(map(len, V)); n_ = np.cross(np.gradient(p, axis=0), np.gradient(p, axis=1)); n_ /= np.linalg.norm(n_, axis=-1, keepdims=True) + 1e-9
        if volt is not None: n_ *= np.sign((n_ * volt).sum()) or 1
        V.append(p.reshape(-1, 3)); N.append((nor if nor is not None else n_).reshape(-1, 3)); UV.append(uv.reshape(-1, 2)); C.append(np.stack([np.full(na * nb, float(tipo)), np.broadcast_to(peso, (na, nb)).ravel()], -1)); i, j = np.meshgrid(np.arange(na - 1), np.arange(nb - 1), indexing='ij'); q = o + i * nb + j; ID.append(np.stack([q, q + 1, q + nb, q + 1, q + nb + 1, q + nb], -1).reshape(-1, 3))
    arr, aba, anc = P(*zip(*f['arr'])), P(*zip(*f['aba'])), P(*zip(*f['anc'])); ex, ey = f['esquina']; lu, lj = P(*zip(*f['lipu'])), P(*zip(*f['lipl'])); bj = P(*zip(*f['bajj'])); aj = P(*zip(*f['ancj'])) if 'ancj' in f else anc
    boca = lambda x, z, w: np.stack([np.clip((ex - x) / (ex - f['mand']), .02, .98) * 511 / W, np.full_like(x, (L0 + hb * .5)) / H], -1)
    # --- cuerpo y mandíbula: anillos. `lin` = el labio; lo que pasa de él se dobla hacia dentro (paladar o lengua)
    def anillos(xs, t, b, w, lin, arriba, tipo, peso, NB=48):
        T = np.linspace(-np.pi, np.pi, NB + 1); X, Tt = np.meshgrid(xs, T, indexing='ij'); t, b, w, li = (v[:, None] for v in (t, b, w, lin)); yc, h = (t + b) / 2, (b - t) / 2; y = yc - h * np.cos(Tt); z = w * np.sin(Tt); den = np.zeros_like(y, bool)
        if arriba: den = (y > li) & (X < ex)
        else: den = y < li
        zl = np.maximum(w * np.sqrt(np.clip(1 - ((li - yc) / h) ** 2, 0, 1)), 1); hu = np.clip(1 - (z / zl) ** 2, 0, 1) * np.minimum(f['hondo'], np.abs((li - (t if arriba else b))) * .55) * su(0, .25, (ex - X) / (ex - f['mand']) + (0 if arriba else .25)) * (su(402, 428, X) if arriba and nom == 'tiburon' else 1)
        z = np.where(den, np.sign(z) * np.minimum(abs(z), zl), z); y = np.where(den, li - hu if arriba else li + hu, y)
        tt = np.abs(Tt) / np.pi; pl = (1 - np.cos(np.abs(Tt))) / 2; q = pl * .55 + tt * .45; ins = np.minimum(5.5 / (2 * np.maximum(h, 3)), .3); q = ins + (1 - 2 * ins) * q; ty = t + (b - t) * q  # la pintura se envuelve: ni estirada por el lomo ni con el borde de tinta
        ty = np.where(X < ex, np.minimum(ty, li - 3) if arriba else ty, ty); ty = ty if arriba else np.maximum(ty, li + 4); uv = U(np.clip(X, xs[0] + 5, None), ty); uv = np.where((den & (X > 401))[..., None] if nom == 'tiburon' else den[..., None], boca(X, z, w), uv); p = a3(X, y, z); mete(p, uv, tipo, peso[:, None] if np.ndim(peso) else peso, len(xs), NB + 1, p - a3(X, yc * np.ones_like(X), 0 * X))
    s = np.linspace(0, 1, 70); xs = np.unique(np.concatenate([f['nariz'] + (f['fin'] - f['nariz']) * s ** 1.35, np.linspace(f['nariz'], ex, 34), [ex - .01, ex + .5]])); t = arr(xs); b = aba(xs); lin = np.where(xs < ex, lu(np.minimum(xs, ex)), 9999); den = xs < ex
    li_ = lu(np.minimum(xs, ex)); vb = np.where(den, li_ + (li_ - t) * (su(330, 470, xs) if nom == 'tiburon' else 1), b); m = su(.45, 1, (xs - f['arru']) / (ex - f['arru'])); b = np.where(den, vb * (1 - m) + np.maximum(aba(xs), li_) * m, b); w = anc(xs); T_, B_, W_, X_ = t, b, w, xs; anillos(xs, t, b, w, lin, True, 0, 0.)
    def costado(x, y): t_, b_, w_ = (np.interp(x, X_, v) for v in (T_, B_, W_)); return float(w_ * np.sqrt(max(1 - ((y - (t_ + b_) / 2) / ((b_ - t_) / 2)) ** 2, 0)))
    atr = (ex - f['mand']) * .75; xs = np.unique(np.concatenate([f['mand'] + (ex - f['mand']) * np.linspace(0, 1, 26) ** 1.6, np.linspace(ex, ex + atr, 12)])); de = xs < ex; lin = np.where(de, lj(np.minimum(xs, ex)), ey + (xs - ex) * .25); m = su(0, 1, (xs - ex) / atr); b = np.where(de, bj(np.minimum(xs, ex)), aba(xs) * m + (bj(ex) + (xs - ex) * .35) * (1 - m)); b = np.where(de, b, np.minimum(np.maximum(b, bj(ex)), aba(xs) + 1.5)); w = np.where(de, aj(np.minimum(xs, ex)), anc(xs)) * np.where(de, 1, 1.004); anillos(xs, 2 * lin - b, b, w, lin, False, 1, 1 - su(0, 1, (xs - ex) / atr))
    # --- dientes
    rng = np.random.default_rng(5)
    def diente(x, y, z, lar, an, dx, dz, tipo, arr_, plano=1.):
        na, nb = 5, 7; g = np.linspace(0, 1, na)[:, None]; a = np.linspace(0, 2 * np.pi, nb)[None]; r = an * (1 - g) ** .8; s = -1 if not arr_ else 1; c = lar * g; X = x + r * np.cos(a) * 1. + dx * lar * g ** 2; Y = y + s * c - s * 3; Z = z + r * np.sin(a) * plano + dz * lar * g ** 2; p = a3(X, Y, Z); uv = np.stack([(514 + 122 * np.broadcast_to(g, X.shape)) / W, np.full(X.shape, (L0 + hb * .5) / H)], -1); mete(p, uv, tipo, 1. if tipo == 1 else 0., na, nb, p - a3(x + dx * lar * g ** 2, Y, z + dz * lar * g ** 2))
    if nom == 'tiburon': sup = [(x, 15 - 4 * abs(i - 4) / 6) for i, x in enumerate(np.linspace(404, 492, 11))]; inf = [(x, 13.5 - .5 * i) for i, x in enumerate(np.linspace(416, 490, 11))]
    else: sup = [(x, v) for x, v in zip((625, 631, 640, 650, 661, 672, 683, 693, 702), (26, 44, 50, 30, 42, 24, 28, 17, 12))]; inf = [(x, v) for x, v in zip((567, 575, 586, 599, 613, 628, 645, 660, 676, 692), (52, 60, 40, 56, 34, 38, 22, 25, 15, 13))]
    for lado in (-1, 1):
        for x, la in sup:
            y = float(lu(x)); t_, wv = float(arr(x)), float(anc(x)); z = wv * (.86 if nom == 'tiburon' else .90); diente(x + rng.uniform(-1, 1), y, lado * z, la * rng.uniform(.9, 1.1), 5.2 if nom == 'tiburon' else 4.6, .1 if nom == 'tiburon' else -.28, -.12 * lado, 0, True, .45 if nom == 'tiburon' else 1)
        for x, la in inf:
            y = float(lj(x)); z = float(aj(x)) * (.93 if nom == 'farol' else .90); diente(x + rng.uniform(-1, 1), y, lado * z, la * rng.uniform(.9, 1.1), 4.8 if nom == 'tiburon' else 4.6, .25 if nom == 'farol' else .1, -.10 * lado, 1, False, .5 if nom == 'tiburon' else 1)
    # las de delante, en arco: donde el morro es más estrecho que un diente
    x_s, x_i = (400, 412.6) if nom == 'tiburon' else (623, 565)
    for z, la in ((0, 1), (.33, 1.05), (-.33, 1.05), (.66, .95), (-.66, .95)):
        if nom == 'tiburon': wq = float(anc(404)) * .80; diente(400 + 6 * abs(z), float(lu(402)), z * wq, 15 * la, 5.2, .05, 0, 0, True, 1.); wq = 30; diente(414.5 + 5 * z * z, 328, z * wq, 13 * la, 4.8, .1, 0, 1, False, 1.)
        else: diente(624 + 3 * abs(z), 188, z * 44, 38 * la, 4.4, -.2, 0, 0, True); diente(566 + 3 * abs(z), 309, z * 34, 50 * la, 4.4, .2, 0, 1, False)
    # --- aletas: hojas con su silueta de verdad y un poco de bulto; tipo 3 = la cola
    gor = cv2.distanceTransform(masc.astype('u1'), cv2.DIST_L2, 5) / K
    def hoja(c, uvc, pon, tipo, gr, na=14, nb=14, peso=0., al=None):
        X, Y = np.meshgrid(np.linspace(c[0], c[2], na), np.linspace(c[1], c[3], nb), indexing='ij'); g = np.sqrt(np.clip(cv2.remap((al if al is not None else gor).astype('f4'), (X * K).astype('f4'), (Y * K).astype('f4'), cv2.INTER_LINEAR), 0, 22) / 22) * gr / M
        for cara in (1, -1): p = pon(X, Y, g * cara); pc = pon(X, Y, g * 0 - cara); mete(p, uvc(X, Y), tipo, peso, na, nb, p - pc)
    for _, c, gr, tipo in f['aletas']: hoja(c, U, lambda X, Y, g: a3(X, Y, g), tipo if tipo else 2, gr, 18, 18)
    g2 = cv2.distanceTransform((so if nom == 'farol' else so * masc).astype('u1'), cv2.DIST_L2, 5) / K; UP = lambda X, Y: np.stack([(661 + 298 * (X - PEC[0]) / (PEC[2] - PEC[0])) / W, (L0 + 1 + (hb - 2) * (Y - PEC[1]) / (PEC[3] - PEC[1])) / H], -1)
    for lado in (-1, 1):
        if nom == 'tiburon': hoja(PEC, UP, lambda X, Y, g: a3(X + 62 + (Y - 796) * .12, 336 + (Y - 796) * .30 + g, lado * (92 + (Y - 796) * 1.35)), 4 if lado > 0 else 5, .06, 14, 14, 0., g2)
        else: hoja(PEC, UP, lambda X, Y, g: a3(886 + (X - 886) * .72, Y, lado * (118 + (X - 886) * .72 + g)), 4 if lado > 0 else 5, .03, 14, 14, 0., g2)
    sale = {}
    if nom == 'farol':  # la caña y su bombilla (tipo 6: se balancea; peso = cuánto) y los ojos ciegos
        CA = [(690, 152), (672, 128), (650, 100), (622, 76), (590, 62), (560, 59), (530, 66), (505, 84), (490, 105), (483, 120)]; c = P(np.linspace(0, 1, 10), np.array(CA, float)); ti = np.linspace(0, 1, 26); Q = c(ti); D = np.gradient(Q, axis=0); D /= np.linalg.norm(D, axis=1, keepdims=True); a = np.linspace(0, 2 * np.pi, 10); r = 10 * (1 - ti) ** 3 + 5 + 3 * su(.93, 1, ti); X = Q[:, :1] - D[:, 1:] * r[:, None] * np.cos(a); Y = Q[:, 1:] + D[:, :1] * r[:, None] * np.cos(a); Z = r[:, None] * np.sin(a); p = a3(X, Y, Z); mete(p, U(np.broadcast_to(Q[:, :1], X.shape), np.broadcast_to(Q[:, 1:], X.shape) + 2 * np.cos(a)), 6, ti[:, None], 26, 10, p - a3(np.broadcast_to(Q[:, :1], X.shape), np.broadcast_to(Q[:, 1:], X.shape), 0 * Z))
        sale['luz'] = a3(478, 137, 0).tolist()
    def esfera(cx, cy, cz, r, tipo, peso, uv0=None):
        a, b_ = np.meshgrid(np.linspace(0, np.pi, 13), np.linspace(0, 2 * np.pi, 21), indexing='ij'); X = cx + r * np.sin(a) * np.cos(b_); Y = cy - r * np.cos(a); Z = cz + r * np.sin(a) * np.sin(b_); p = a3(X, Y, Z); mete(p, np.broadcast_to(np.float32(uv0), X.shape + (2,)), tipo, peso, 13, 21, p - a3(cx, cy, cz))
    if nom == 'farol': esfera(478, 137, 0, 19, 7, 1., U(480, 140)); [esfera(711, 186, s_ * (costado(711, 186) - 12), 20, 8, 0., U(711, 185)) for s_ in (-1, 1)]
    else: [esfera(426, 249, s_ * (costado(426, 249) - 6.5), 10, 8, 0., U(425, 251)) for s_ in (-1, 1)]
    p, n, u, c = (np.concatenate(v).astype('f4') for v in (V, N, UV, C)); i = np.concatenate(ID); g = np.einsum('ij,ij->i', np.cross(p[i[:, 1]] - p[i[:, 0]], p[i[:, 2]] - p[i[:, 0]]), n[i].sum(1)); i = np.where((g < 0)[:, None], i[:, ::-1], i)
    esc = float(np.abs(p).max()); q = np.zeros(len(p), np.dtype([('p', '<i2', 4), ('n', 'i1', 4), ('uv', '<u2', 2), ('c', 'u1', 4)])); q['p'][:, :3] = np.round(p / esc * 32767); q['p'][:, 3] = 32767; q['n'][:, :3] = np.round(n * 127); q['uv'] = np.round(np.clip(u, 0, 1) * 65535); q['c'][:, 0] = c[:, 0] * 25; q['c'][:, 1] = np.round(c[:, 1] * 255)
    sale.update(parche=L0 / H, en=len(TODO), vertices=len(p), indices=int(i.size), escala=esc, gozne=a3(ex, ey, 0).tolist(), largo=f['largo']); FI[nom] = sale; TODO += q.tobytes() + i.astype('<u2').tobytes(); TODO += b'\0' * (-len(TODO) % 4)
    cv2.imwrite(f'{SA}/{nom}.webp', ATL.clip(0, 255).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 84]); print(nom, len(p), 'puntos', i.size // 3, 'triángulos', q.itemsize, p.min(0).round(2), p.max(0).round(2))

open(f'{SA}/fieras.bin', 'wb').write(TODO); json.dump({'mallas': FI}, open(f'{SA}/fieras.json', 'w'))
