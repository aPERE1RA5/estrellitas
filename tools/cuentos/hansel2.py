"""Hansel y Gretel, escenas 6 a 15 (hojas AM-12…14, 18…23, 25, 27 y 34…57). Se usa igual que hansel.py, que va antes.
Uso: python3 hansel2.py <fotos-privadas/cuentos/hansel> <cuentos/hansel> [solo…]
b- = la bruja, a- = la viejecita, t- = su cambio, so- = su sombra, k- = la bruja de galleta, j- = galletas de la valla, i- = los niños que eran, v- = sentados, r- = ratones, x- = dulces, q- = trozos de lámina que calcan, f- = láminas, o- = cosas."""
import os, sys, cv2, numpy as np, hojas as H
from hojas import U, tira, sueltos, lamina, guarda, quiere, cajas, medias0, suave, lee
H.abre(*sys.argv[1:3], 'AM', 'cajas.json', sys.argv[3:])
A = dict(antes=H.agujeros(.12, 30, 238)); F = dict(lim=236, blanco=238, huecos=lambda s, c: s[4] > 30); L = 2370; K = L / 2576
def panty(p, a):
    """Los calcetines de la bruja son negros; las rodillas que asoman altas, también."""
    p = medias0(p, a, claro=(58, 52, 54)); return resto(p, a, .55, (54, 48, 50))
def resto(p, a, desde, color):
    y = np.where(a.any(1))[0]; H_, S_, V_ = cv2.split(cv2.cvtColor(p, cv2.COLOR_BGR2HSV)); z = (np.arange(p.shape[0])[:, None] > y[0] + np.ptp(y) * desde) & (a > 0)
    m = ((((H_ > 95) & (H_ < 128) & (S_ > 95)) | ((H_ > 17) & (H_ < 32) & (S_ > 150) & (V_ > 125))) & z).astype(U); m = cv2.morphologyEx(cv2.dilate(m, np.ones((3, 3), U)), cv2.MORPH_CLOSE, np.ones((5, 5), U)); n, g, st, _ = cv2.connectedComponentsWithStats(m); m = np.isin(g, [q for q in range(1, n) if st[q, 4] > 60]).astype(np.float32)
    m = cv2.GaussianBlur(m, (0, 0), .9)[..., None]; return np.clip(p * (1 - m) + np.float32(color) * (.45 + .6 * V_[..., None] / 255.) * m, 0, 255).astype(U)
def claras(p, a):  # las de Gretel: lo azul de la rodilla lejana (lo amarillo es la falda)
    p = H.medias(p, a); y = np.where(a.any(1))[0]; q = p.copy(); r = resto(p, a, .7, (205, 214, 220)); hs = cv2.cvtColor(p, cv2.COLOR_BGR2HSV); m = ((hs[..., 0] > 92) & (hs[..., 0] < 130)); m = cv2.dilate(m.astype(U), np.ones((5, 5), U)); return np.where(m[..., None] > 0, r, q)
C = dict(lim=236, blanco=238, huecos=lambda s, c: s[4] > 30 and c[1] > .32)  # la cara y el pelo son claros: ahí no hay huecos

# --- Secuencias
tira(12, 'g-puntas', 560, claras, **A); tira(13, 'b-anda', 760, panty, **A)
if quiere('c-vuela'):  # el cisne: alineado por la punta del pico, no por los pies
    im = lee(14); P = []
    for i in range(6):
        c = H.celda(im, i, 3, 2); cl = (c.min(2) > 247).astype(U); _, g = cv2.connectedComponents(cl, connectivity=4); b = np.unique(np.r_[g[0], g[-1], g[:, 0], g[:, -1]]); a = (~np.isin(g, b[b > 0])).astype(U)
        n, g, st, _ = cv2.connectedComponentsWithStats(a); a = (g == 1 + st[1:, 4].argmax()).astype(U); y, x = np.where(a); q = x >= x.max() - 6; P.append((suave(c, a), x.max(), int(y[q].mean()), y.min(), y.max(), x.min()))
    iz = max(p[1] - p[5] for p in P) + 6; ar = max(p[2] - p[3] for p in P) + 6; ab = max(p[4] - p[2] for p in P) + 6; w, h = iz + 8, ar + ab; hoja = np.zeros((h * 2, w * 3, 4), np.float32)
    for i, (z, X, Y, *_) in enumerate(P): hoja[i // 3 * h:(i // 3 + 1) * h, i % 3 * w:(i % 3 + 1) * w] = cv2.warpAffine(z, np.float32([[1, 0, iz - X], [0, 1, ar - Y]]), (int(w), int(h)))
    guarda('c-vuela', hoja, [0, 0, int(w), int(h)]); cajas['c-vuela.tira'] = [int(iz), int(ar), int(w), int(h)]

# --- Gestos
sueltos(18, [f't-{i}' for i in range(1, 7)], 3, 2, 1, **C)
sueltos(3, ['a-frente', 'a-lado', 'a-tortitas', None], 4, 1, .62, [(.255, .5, .745)], **C)
H.EXTRA['b-estornuda'] = dict(todo=False)
sueltos(19, ['b-rie', 'b-agarra', 'b-manda', 'b-picor', 'b-estornuda', 'b-ciega', 'b-asoma', 'b-cae'], 4, 2, 1, [(.245, .515, .78), (.262, .5, .713)], **C)
sueltos(20, [None] * 3 + ['so-1', 'so-2', 'so-3'], 3, 2, .9, **F)
sueltos(21, ['k-enfada', 'k-puno', 'k-patada', 'k-corre1', 'k-corre2', 'k-corre3'], 3, 2, .6, lim=236, blanco=256)
sueltos(22, [f'j-{i}' for i in range(1, 6)] + [f'i-{i}' for i in range(1, 6)], 5, 2, 1, lim=236, blanco=250, huecos=lambda s, c: False)
sueltos(23, [f'v-{i}' for i in range(1, 6)] + ['v-todos'], 3, 2, .8, [(.34, .67), (.32, .62)], **F)
sueltos(25, [None] * 3 + ['r-quieto', 'r-pimienta', 'r-queso', 'r-saluda', 'r-rie', None], 3, 3, .7, [(.305, .69)] * 3, lim=240, blanco=246, huecos=lambda s, c: False)

# --- Láminas
for n, q in ((27, 'f-fiesta'), (34, 'f-casa'), (35, 'f-claro'), (36, 'f-ruinas'), (37, 'f-pared'), ('43bis', 'f-cocina'), (46, 'f-llave'), ('47bis', 'f-horno')): lamina(n, q)
lamina('55-arreglada', 'f-aire', 3110)
if quiere('f-pasillo'):  # se repite: la unión se funde
    im = cv2.resize(lee(49), (3110, 1333), interpolation=cv2.INTER_AREA).astype(np.float32); f = 90; t = np.linspace(0, 1, f)[None, :, None]; im[:, -f:] = im[:, -f:] * (1 - t) + im[:, :f] * t; im = im[:, f:]; im = cv2.resize(im, (3000, 1333)); guarda('f-pasillo', im, None, 80); cajas['f-pasillo'] = [0, 0, 3000, 1333]
def calco(n): return cv2.resize(lee(n), (L, 1333), interpolation=cv2.INTER_AREA).astype(np.float32)
sala = None
def dia(im):
    """La ventana de la salita tenía noche y la puerta día: el mismo día en las dos (cielo claro y verde)."""
    m = np.zeros(im.shape[:2], np.float32); cv2.fillPoly(m, [np.int32([[352, 455], [430, 438], [446, 610], [440, 800], [352, 848], [345, 640]])], 1.)
    hs = cv2.cvtColor(np.clip(im, 0, 255).astype(U), cv2.COLOR_BGR2HSV); az = ((hs[..., 0] > 95) & (hs[..., 0] < 150)).astype(np.float32); m *= cv2.GaussianBlur(az, (0, 0), 1.2); m = m[..., None]
    y = np.linspace(0, 1, 1333)[:, None, None]; cl = np.float32([190, 225, 235]) * (1 - y) + np.float32([110, 190, 150]) * y; v = im.mean(2, keepdims=True); return im * (1 - m) + np.clip(cl * (.55 + v / 150), 0, 255) * m
if any(quiere(q) for q in ('f-sala', 'q-merienda')):
    s = dia(calco(39)); guarda('f-sala', s, None, 80); cajas['f-sala'] = [0, 0, L, 1333]
def parche(nombre, base, otra, caja, forma=None, fundido=14, cal=86, umbral=16):
    """El trozo de una lámina que calca con otra: solo lo que cambia (o la `forma` dada), con el borde fundido."""
    if not quiere(nombre): return
    x0, y0, x1, y1 = caja; a, b = base[y0:y1, x0:x1], otra[y0:y1, x0:x1]
    if forma is None:
        m = (cv2.GaussianBlur(np.abs(a - b).max(2), (0, 0), 2) > umbral).astype(U); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((25, 25), U)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((7, 7), U)); m = cv2.dilate(m, np.ones((9, 9), U)); n, g, st, _ = cv2.connectedComponentsWithStats(m); m = np.isin(g, [q for q in range(1, n) if st[q, 4] > 900]).astype(np.float32)
    else: m = np.zeros(a.shape[:2], np.float32); cv2.fillPoly(m, [np.int32(forma) - (x0, y0)], 1.)
    m = cv2.GaussianBlur(m, (0, 0), fundido / 3); q = np.minimum.reduce([np.arange(x1 - x0)[None] + np.zeros((y1 - y0, 1)), (x1 - x0 - 1 - np.arange(x1 - x0))[None] + np.zeros((y1 - y0, 1)), np.arange(y1 - y0)[:, None] + np.zeros((1, x1 - x0)), (y1 - y0 - 1 - np.arange(y1 - y0))[:, None] + np.zeros((1, x1 - x0))]); m = (m * np.clip(q / fundido, 0, 1)).astype(np.float32)[..., None]
    guarda(nombre, np.dstack([b / 255 * m, m]).astype(np.float32), [x0, y0, x1, y1], cal)
if any(quiere(q) for q in ('q-merienda', 'f-oscura', 'q-puerta', 'q-ventana', 'q-chimenea')):
    s, o, c = calco(39), calco(41), calco(42); guarda('f-oscura', o, None, 80); cajas['f-oscura'] = [0, 0, L, 1333]
    parche('q-merienda', s, calco(40), (262, 480, 1070, 1200))
    parche('q-puerta', o, c, (1870, 380, 2320, 1200)); parche('q-ventana', o, c, (225, 310, 545, 930)); parche('q-chimenea', o, c, (1500, 720, 1840, 1030))
if any(quiere(q) for q in ('q-duerme', 'q-ojo')):
    n = calco(46); parche('q-duerme', n, calco(44), (1780, 690, 1960, 860)); parche('q-ojo', n, calco(45), (1700, 380, 2110, 650))
if quiere('q-cierra'):
    a, b = calco('47bis'), calco(48)  # la puerta cerrada de la 48, y donde estaba la abierta, el muro y la columna (que en la 48 no tiene rayas verdes)
    y, x = np.mgrid[:1333, :L]; f = ((y - 405 + .75 * (x - 2070)) / 166) % 1; m = ((f > .06) & (f < .46) & (x > 2074) & (x < 2154) & (y < 985)).astype(np.float32); m = cv2.GaussianBlur(m, (0, 0), 2)[..., None]; g = b.max(2, keepdims=True); b = b * (1 - m) + np.clip(g * np.float32([.75, 1.9, .55]) + (6, 16, 6), 0, 200) * m
    parche('q-cierra', a, b, (1250, 420, 2260, 1080), [[1270, 500], [1800, 440], [2075, 470], [2160, 480], [2165, 660], [2235, 680], [2235, 890], [2165, 900], [2160, 985], [2130, 1050], [1960, 1062], [1300, 1062]], fundido=20)

# --- La casa sola: lo que cambia entre la lámina con casa y la del claro vacío
if quiere('o-casa') or quiere('trozos'):
    a, b = calco(34), calco(35); P = np.int32([[662, 700], [665, 655], [715, 610], [810, 440], [830, 400], [795, 385], [838, 340], [905, 345], [955, 350], [955, 235], [1100, 232], [1100, 360], [1125, 340], [1165, 312], [1230, 312], [1268, 350], [1530, 335], [1585, 350], [1600, 400], [1690, 600], [1732, 650], [1732, 710], [1690, 745], [1655, 745], [1655, 1010], [1560, 1055], [1330, 1062], [1325, 1090], [1075, 1090], [1070, 1062], [820, 1055], [745, 1010], [745, 745], [690, 740]])
    m = np.zeros(a.shape[:2], U); cv2.fillPoly(m, [P], cv2.GC_PR_FGD); x0, y0, x1, y1 = 640, 210, 1755, 1100; d = cv2.GaussianBlur(np.abs(a - b).max(2), (0, 0), 1.5)
    m[(m > 0) & (d < 7)] = cv2.GC_PR_BGD; nu = cv2.erode((m > 0).astype(U), np.ones((41, 41), U)); m[nu > 0] = cv2.GC_FGD; c = a[y0:y1, x0:x1].astype(U); g = m[y0:y1, x0:x1].copy(); cv2.grabCut(c, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    g = np.isin(g, (1, 3)).astype(U); g = cv2.morphologyEx(cv2.morphologyEx(g, cv2.MORPH_CLOSE, np.ones((9, 9), U)), cv2.MORPH_OPEN, np.ones((5, 5), U)); n, q, st, _ = cv2.connectedComponentsWithStats(g); g = (q == 1 + st[1:, 4].argmax()).astype(U); q = cv2.floodFill(cv2.copyMakeBorder(1 - g, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=1), None, (0, 0), 2)[1][1:-1, 1:-1]; g[q == 1] = 1
    z = suave(c, g); guarda('o-casa', z, [x0, y0, x1, y1]); q = cv2.resize(z, None, fx=.45, fy=.45, interpolation=cv2.INTER_AREA); guarda('o-casita', q, [0, 0, q.shape[1], q.shape[0]])
    # los trozos del derrumbe: la casa partida al azar en pedazos, en una sola imagen
    r = np.random.RandomState(7); N = 48; yx = np.argwhere(g > 0); pt = yx[r.choice(len(yx), 1)].astype(float)
    while len(pt) < N: c2 = yx[r.choice(len(yx), 60)]; dd = np.min(np.hypot(*(c2[:, None] - pt[None]).transpose(2, 0, 1)), 1); pt = np.r_[pt, c2[[dd.argmax()]]]
    Y, X = np.mgrid[:g.shape[0], :g.shape[1]]; ru = cv2.GaussianBlur(r.randn(*g.shape).astype(np.float32), (0, 0), 9) * 260; ru2 = cv2.GaussianBlur(r.randn(*g.shape).astype(np.float32), (0, 0), 9) * 260; de = np.stack([np.hypot(Y + ru - p[0], X + ru2 - p[1]) for p in pt]).argmin(0); T = 240; hoja = np.zeros((6 * T, 8 * T, 4), np.float32); lista = []
    for i in range(N):
        w = ((de == i) & (g > 0)).astype(U); n, q, st, _ = cv2.connectedComponentsWithStats(w); w = (q == 1 + st[1:, 4].argmax()).astype(np.float32); y, x = np.where(w); ya, xa = max(0, y.min() - 2), max(0, x.min() - 2); w = cv2.GaussianBlur(w, (0, 0), .8)[..., None]; p = (np.dstack([z[..., :3], z[..., 3:]]) * w)[ya:y.max() + 3, xa:x.max() + 3]; e = min(1, (T - 4) / max(p.shape[:2])); q = cv2.resize(p, None, fx=e, fy=e, interpolation=cv2.INTER_AREA); fy, fx = i // 8 * T, i % 8 * T; hoja[fy + 2:fy + 2 + q.shape[0], fx + 2:fx + 2 + q.shape[1]] = q
        lista.append([int(xa + x0), int(ya + y0), int(xa + x0 + p.shape[1]), int(ya + y0 + p.shape[0])] + [round(v, 4) for v in ((fx + 2) / (8 * T), (fy + 2) / (6 * T), (fx + 2 + q.shape[1]) / (8 * T), (fy + 2 + q.shape[0]) / (6 * T))])
    guarda('o-trozos', hoja, [0, 0, 8 * T, 6 * T], 82); cajas['o-trozos.lista'] = lista

# --- Dulces y cosas
for q in ('x-chocoB', 'x-cristalB', 'x-galletaB'): H.EXTRA[q] = dict(huecos=lambda s, c: s[4] > 12, blanco=248)
sueltos(38, ['x-galleta', 'x-galletaB', 'x-choco', 'x-chocoB', 'x-regaliz', 'x-baston', 'x-gomi', 'x-nata', 'x-cristal', 'x-cristalB', 'x-gelatina', 'x-barquillo'], 4, 3, .75, lim=246, blanco=252, huecos=lambda s, c: False, todo=True)
B = dict(lim=240, blanco=243, todo=True, huecos=lambda s, c: s[4] > 30)
def sincharco(q):
    if not quiere(q): return
    im = lee(50); h, w = im.shape[:2]; c = im[:h // 3, int(w * .75):].copy(); y, x = np.mgrid[:c.shape[0], :c.shape[1]]; cx, cy, rx, ry = 281, 306, 176, 137; c[((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1] = 255; z = H.trozo(c, .5, lim=240); guarda(q, z, [0, 0, z.shape[1], z.shape[0]])
sincharco('o-barro')
sueltos(50, ['o-trineo', 'o-tronco', 'o-haz', None], 4, 3, .75, None, **B); sueltos(50, [None] * 4 + ['o-piedra1', 'o-piedra2', 'o-pan', 'o-panB'], 4, 3, .6, None, lim=240, blanco=256)
if quiere('o-miga'):
    im = lee(50); h, w = im.shape[:2]; c = im[int(h * .79):int(h * .85), int(w * .12):int(w * .175)]; z = H.trozo(c, 1, lim=240); guarda('o-miga', z, [0, 0, z.shape[1], z.shape[0]])
sueltos(51, ['o-nube1', 'o-nube2', 'o-nube3', 'o-dia1', 'o-dia2', 'o-humo'], 3, 2, .9, [(.36, .715), (.365, .68)], lim=245, blanco=256)
sueltos(52, ['o-seta', 'o-calcetin', 'o-ojo', 'o-moco', 'o-pimienta', 'o-cucharon', 'o-gafas', 'o-gafasB', 'o-hueso', 'o-llave', 'o-vela', 'o-tortitas'], 4, 3, .7, None, lim=240, blanco=246, huecos=lambda s, c: s[4] > 700 and c[1] < .9)
if quiere('o-llave'):
    im = lee(52); c = H.celda(im, 9, 4, 3).copy(); z = H.trozo(c, .7, lim=240, huecos=lambda s, c: s[4] > 40, blanco=244); guarda('o-llave', z, [0, 0, z.shape[1], z.shape[0]])
sueltos(53, [None] * 3 + ['o-cofre', 'o-cofreB', None], 3, 2, .55, [(.34, .69), (.34, .67)], lim=240, blanco=243, huecos=lambda s, c: s[4] > 20)  # se ven pequeños
sueltos(53, ['o-caldero', 'o-jaula', 'o-jaulaB'] + [None] * 3, 3, 2, 1, [(.34, .69), (.34, .67)], lim=240, blanco=234, huecos=lambda s, c: s[4] > 6)
sueltos(54, ['o-viga', 'o-columna', 'o-baldosa', 'o-baldosaB', 'o-bizcocho', None, 'o-helado', 'o-ola', 'o-galletas'], 3, 3, 1, None, lim=246, blanco=256, todo=True, huecos=lambda s, c: False)
sueltos(56, ['e-abrazo', 'e-brindis'], 2, 1, 1, None, lim=240, blanco=243, todo=True, huecos=lambda s, c: s[4] > 40 and (c[1] < .78 or c[0] < .72))
def abierto(n): z = cv2.imread(f'{sys.argv[2]}/{n}.webp', -1).astype(np.float32); return z, z[..., 3:] / 255
for n in ('o-jaula', 'o-jaulaB'):  # los barrotes de delante, aparte: llevan línea oscura; los de detrás y el suelo, no
    if not quiere(n): continue
    z, a = abierto(n); g = z[..., :3].max(2); hs = cv2.cvtColor(z[..., :3].astype(U), cv2.COLOR_BGR2HSV); dulce = (((hs[..., 0] < 9) | (hs[..., 0] > 172)) & (hs[..., 1] > 95)) | (z[..., :3].min(2) > 196); os_ = cv2.morphologyEx((((g < 74) | dulce) & (a[..., 0] > .5)).astype(U), cv2.MORPH_OPEN, np.ones((2, 2), U)); m = cv2.morphologyEx(cv2.dilate(os_, np.ones((7, 7), U)), cv2.MORPH_CLOSE, np.ones((13, 13), U)); q, l, st, _ = cv2.connectedComponentsWithStats(m); m = np.isin(l, [i for i in range(1, q) if st[i, 4] > 1500]).astype(np.float32)
    m = cv2.GaussianBlur(m, (0, 0), 1)[..., None] * a; guarda(n + 'F', np.dstack([z[..., :3] / 255 * m, m]).astype(np.float32), [0, 0, z.shape[1], z.shape[0]])
if quiere('o-caldero'):  # el líquido, en cuatro colores
    z, a = abierto('o-caldero'); hs = cv2.cvtColor(z[..., :3].astype(U), cv2.COLOR_BGR2HSV); m = ((hs[..., 0] > 28) & (hs[..., 0] < 70) & (hs[..., 1] > 60) & (hs[..., 2] > 60)).astype(U); m[int(z.shape[0] * .3):] = 0; m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), U)), cv2.MORPH_CLOSE, np.ones((21, 21), U)); _, l, st, _ = cv2.connectedComponentsWithStats(m); m = (l == 1 + st[1:, 4].argmax()).astype(U); y, x = np.where(m); c = [int(v) for v in (x.min() - 3, y.min() - 3, x.max() + 4, y.max() + 4)]; mm = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.5)[c[1]:c[3], c[0]:c[2], None]
    for k, h in enumerate((None, 145, 10, 105)):
        q = hs[c[1]:c[3], c[0]:c[2]].copy()
        if h is not None: q[..., 0] = h; q[..., 1] = np.clip(q[..., 1].astype(int) + 40, 0, 255)
        guarda(f'o-liq{k + 1}', np.dstack([cv2.cvtColor(q, cv2.COLOR_HSV2BGR) / 255. * mm, mm]).astype(np.float32), c)
if quiere('o-cadena'):  # dos eslabones, para repetirlos hacia arriba
    S4 = 4; w, h = 26 * S4, 76 * S4; m = np.zeros((h, w, 4), U)
    for cy, rx in ((19, 9), (57, 9)): cv2.ellipse(m, (w // 2, cy * S4), (rx * S4, 17 * S4), 0, 0, 360, (28, 24, 26, 255), 7 * S4); cv2.ellipse(m, (w // 2, cy * S4), (rx * S4, 17 * S4), 0, 0, 360, (92, 84, 88, 255), 4 * S4); cv2.ellipse(m, (w // 2 - S4, cy * S4 - S4), (rx * S4, 17 * S4), 0, 150, 280, (150, 142, 146, 255), S4)
    for cy in (0, 38, 76): cv2.line(m, (w // 2, (cy - 8) * S4), (w // 2, (cy + 8) * S4), (28, 24, 26, 255), 8 * S4); cv2.line(m, (w // 2, (cy - 8) * S4), (w // 2, (cy + 8) * S4), (112, 104, 108, 255), 4 * S4)
    z = cv2.resize(m.astype(np.float32) / 255, (26, 76), interpolation=cv2.INTER_AREA); guarda('o-cadena', z, [0, 0, 26, 76])
# El blanco de unos ojos y unos dientes se fue con el papel: se vuelve a pintar (y el cristal del farol de mamá)
for n, l in {'d-abrazo': [(247, 141)], 'd-mano': [(371, 97), (159, 109)], 'd-miedo': [(272, 110)], 'g-come': [(105, 86)], 'h-punos': [(99, 103)], 'v-3': [(134, 121)], 'v-4': [(111, 129)], 'm-busca': [(385, 219, 'luz')]}.items():
    f = f'{H.O}/{n}.webp'; i = cv2.imread(f, -1); _, L2 = cv2.connectedComponents((i[..., 3] < 215).astype(U), connectivity=4)[:2]; t = False
    for x, y, *q in l:
        v = L2[y - 6:y + 7, x - 6:x + 7]; v = v[v > 0]
        if len(v) and L2[0, 0] != v[0]: m = cv2.GaussianBlur(cv2.dilate((L2 == v[0]).astype(np.float32), np.ones((5, 5))), (0, 0), .8)[..., None]; a = i[..., 3:] / 255 + 0.; c = i[..., :3] * a + np.float32([150, 225, 252] if q else [238, 244, 247]) * (1 - a); i = np.dstack([i[..., :3] * (1 - m) + c * m, (a * (1 - m) + m) * 255]).clip(0, 255).astype(U); t = True
    if t: cv2.imwrite(f, i, [cv2.IMWRITE_WEBP_QUALITY, 88])
# lo que se recortó y al final no sale en el cuento
for n in ('f-casa', 'h-hueso', 'o-baldosa', 'o-haz', 'o-panB', 'o-pimienta', 'r-queso', 'v-todos', 'x-barquillo', 'x-baston', 'x-gomi'):
    if os.path.exists(f'{H.O}/{n}.webp'): os.remove(f'{H.O}/{n}.webp')
    H.cajas.pop(n, None)
H.cierra()
