"""El gato con botas, más largo (orden AO): recorta las hojas y las deja en cuentos/gato/ con su sitio en cajas-2.json.
Uso: python3 tools/cuentos/gato_largo.py <fotos-privadas/cuentos/gato> <cuentos/gato> [solo…]     (el ogro revuelto, aparte: gato_ogro.py)
g- = el gato · r- = las botas locas · u- = el guardia · t- = tejados · c- = conejos y palomas · v- = la carroza y el camino · l- = el león · e- = el elefante · d- = el dragón · p- = pan y molino · f- = láminas."""
import sys, os, json, cv2, numpy as np, hojas as H
from hojas import U, tira, sueltos, lamina, guarda, quiere, cajas, suave, trozo, celda
D, O = sys.argv[1:3]; nuevo = not os.path.exists(f'{O}/cajas-2.json'); H.abre(D, O, 'AO', 'cajas-2.json', sys.argv[3:])
if nuevo: cajas.update(json.load(open(f'{O}/cajas.json')))
E = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
def recorta(im, i):  # como el de pasos.py, sin tocar los huecos (los ojos son claros)
    h, w = im.shape[:2]; p = im[i // 3 * h // 2:(i // 3 + 1) * h // 2, i % 3 * w // 3:(i % 3 + 1) * w // 3]; claro = (p.min(2) > 236).astype(U); _, g = cv2.connectedComponents(claro, connectivity=4); b = np.unique(np.r_[g[0], g[-1], g[:, 0], g[:, -1]]); a = (~np.isin(g, b[b > 0])).astype(U); _, g, st, _ = cv2.connectedComponentsWithStats(a); return p, (g == 1 + st[1:, 4].argmax()).astype(U)
H.recorta = recorta
def botas(p, a):
    """Las botas de colores (la cercana, amarilla; la lejana, azul), al rojo de siempre: la lejana, algo más apagada."""
    f = p.astype(np.float32); y = np.where(a.any(1))[0]; zona = (a > 0) & (np.arange(p.shape[0])[:, None] > y[0] + np.ptp(y) * .70); Hh, Sa, V = [c.astype(int) for c in cv2.split(cv2.cvtColor(p, cv2.COLOR_BGR2HSV))]
    for m, k, r in (((Hh > 12) & (Hh < 36) & (Sa > 105), 1, 236), ((Hh > 98) & (Hh < 128) & (Sa > 85), .8, 215)):
        m = cv2.morphologyEx((m & zona).astype(U), cv2.MORPH_CLOSE, np.ones((5, 5), U)); n, g, st, _ = cv2.connectedComponentsWithStats(m); m = np.isin(g, [q for q in range(1, n) if st[q, 4] > 300]).astype(U); m = cv2.dilate(m, np.ones((3, 3), U)) & a
        l = np.clip(V / r, 0, 1.08)[..., None]; rojo = np.float32([52, 50, 205]) * l * k; rojo += np.clip(l - .92, 0, 1) * 420 * np.float32([.5, .5, .3]); q = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .8)[..., None]; f = f * (1 - q) + rojo * q
    return np.clip(f, 0, 255).astype(U)
A = dict(antes=H.agujeros(.5, 40, 240)); G = dict(lim=238, blanco=242, huecos=lambda s, c: s[4] > 90 and c[1] > .3)
tira(3, 'g-anda', 460, botas, **A); tira(4, 'g-corre', 460, botas, **A)
tira(16, 'l-corre', 520, None, eje=.55, antes=H.agujeros(.4, 60, 240))
def corta(n, q, x0, y0, x1, y1, k=1, antes=None, luego=None, **o):
    """Una casilla a medida, en fracciones de la hoja."""
    if not quiere(q): return
    im = H.lee(n); h, w = im.shape[:2]; c = im[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)].copy(); c = antes(c) if antes else c; z = trozo(c, k, **{**G, **o}); z = luego(z) if luego else z; guarda(q, z, [0, 0, z.shape[1], z.shape[0]])
def fila(n, nombres, cortesx, y0, y1, k=1, **o):
    for q, a, b in zip(nombres, cortesx, cortesx[1:]):
        if q: corta(n, q, a, y0, b, y1, k, **{**o, **OTRO.get(q, {})})
SIN = dict(huecos=lambda s, c: False); OTRO = {q: SIN for q in ('g-colA', 'g-colB', 'g-cuelga', 'g-tela', 'g-resbala', 'g-rie', 'g-sopla')}
fila(5, ['g-agacha', 'g-despega', 'g-alto'], [0, .335, .665, 1], 0, .5, .85); fila(5, ['g-cae', 'g-posa', 'g-cuelga'], [0, .34, .66, 1], .5, 1, .85)
fila(6, ['g-colA', 'g-colB', 'g-resbala'], [0, .35, .66, 1], 0, .5, .85); fila(6, ['g-tela', 'g-sopla', 'g-rie'], [0, .34, .66, 1], .49, 1, .85)
def harina(c):  # la nubecita de la boca y la harina del suelo, fuera: su silueta, a mano (la hoja a 825 de ancho)
    k = c.shape[1] / 825; p = [(350, 118), (375, 122), (432, 150), (470, 138), (515, 150), (590, 140), (588, 172), (566, 205), (572, 250), (560, 292), (540, 312), (565, 340), (566, 385), (545, 425), (530, 438), (505, 428), (486, 452), (545, 462), (562, 480), (600, 500), (606, 515), (640, 482), (672, 472), (694, 484), (692, 525), (668, 572), (655, 604), (630, 602), (600, 592), (580, 570), (560, 580), (520, 570), (516, 558), (489, 562), (490, 590), (484, 640), (470, 655), (448, 648), (408, 618), (392, 612), (380, 618), (345, 598), (300, 590), (262, 560), (240, 556), (180, 578), (178, 592), (270, 606), (284, 634), (268, 654), (200, 650), (140, 632), (112, 600), (112, 570), (140, 540), (200, 532), (244, 512), (240, 440), (262, 360), (300, 300), (345, 268), (345, 230), (362, 196)]
    m = np.zeros(c.shape[:2], U); cv2.fillPoly(m, [np.int32(np.float32(p) * k)], 1); c = c.copy(); c[m == 0] = 255; return c
OTRO.update({q: SIN for q in ('r-pA', 'r-pB', 'r-susto', 'r-volte', 'r-harina')}); OTRO['r-harina'] = {**SIN, 'antes': harina, 'lim': 246, 'blanco': 250}; OTRO['r-listo'] = dict(huecos=lambda s, c: s[4] > 90 and c[1] > .25)
fila(7, ['r-pA', 'r-pB', 'r-susto'], [0, .345, .665, 1], 0, .5, .85); fila(7, ['r-volte', 'r-harina', 'r-listo'], [0, .345, .665, 1], .5, 1, .85)
fila(9, ['u-firme', 'u-alto', 'u-asombra', 'u-duerme'], [0, .235, .53, .75, 1], 0, 1, .75)
T = dict(huecos=lambda s, c: s[4] > 60)
corta(11, 't-tejas', 0, 0, .27, .5, .8, **SIN); corta(11, 't-chi1', .55, 0, .74, .5, .9, **SIN); corta(11, 't-chi2', .77, 0, 1, .5, .9, **SIN)
corta(11, 't-buhar', .45, .5, .75, 1, .9, **SIN); corta(11, 't-balcon', .75, .5, 1, 1, .95, **T); corta(11, 't-cuerda', 0, .5, .45, 1, .95, todo=True, **T)
corta(12, 'c-saco', 0, 0, .33, .5, .8, **SIN); corta(12, 'c-ladron', .34, 0, .66, .5, .7, lim=246, **SIN); corta(12, 'c-vuela', .80, 0, 1, .37, .7, lim=247, **SIN)
corta(12, 'c-lampara', 0, .5, .34, 1, 1, huecos=lambda s, c: s[4] > 40); corta(12, 'o-llave', .34, .5, .67, 1, .8, huecos=lambda s, c: s[4] > 25); corta(12, 'd-raton', .74, .5, 1, 1, .8, **SIN)
R = dict(huecos=lambda s, c: s[4] > 40 and c[1] > .55)
corta(14, 'v-recta', 0, 0, .3, 1, .7, lim=246, **R); corta(14, 'v-izq', .31, 0, .655, 1, .7, lim=246, **R); corta(14, 'v-der', .655, 0, 1, 1, .7, lim=246, **R)
B = dict(lim=247, huecos=lambda s, c: s[4] > 200 and c[1] > .8)
fila(15, ['v-ov1', 'v-ov2', 'v-ov3', 'v-ov4'], [0, .24, .495, .745, 1], 0, .52, .7, **B)
fila(15, ['v-charco', 'v-bala', 'v-valla', 'v-corona'], [0, .262, .5, .755, 1], .52, 1, .7, **T)
corta(17, 'l-alza', 0, 0, .33, .5, .9, **SIN); corta(17, 'l-frena', .33, 0, .67, .5, .9, **SIN); corta(17, 'l-mareo', .68, 0, 1, .5, .9, **SIN)
fila(17, ['e-barrita', 'e-sacude', 'e-apuro'], [0, .327, .685, 1], .487, 1, .95, **SIN)
fila(23, ['d-cara1', 'd-cara2'], [0, .5, 1], 0, .497, 1, **SIN); fila(23, ['d-cara3', 'd-cara4'], [0, .5, 1], .497, 1, 1, **SIN)
for i, q in enumerate(('p-rueda', 'p-base', 'p-masa')): a, b = [(.15, .36), (.38, .62), (.62, .87)][i]; corta(27, q, a, 0, b, .36, .9, lim=236, **SIN)
for j, t in enumerate(('c', 'h')): fila(27, [f'p-{q}-{t}' for q in ('gato', 'corazon', 'estrella', 'conejo')], [0, .27, .5, .73, 1], (.34, .655)[j], (.665, 1)[j], .85, lim=236, **SIN)
# --- Lo que sobra o tapa, a mano: huecos cerrados junto a la cara y a las ruedas ([x, y] dentro de cada uno), y polígonos que se borran
HUECOS = {'g-tela': [(285, 127), (276, 145)], 'g-resbala': [(363, 132), (352, 150)], 'g-sopla': [(340, 197), (333, 205)], 'u-asombra': [(106, 175), (108, 240), (286, 240)], 'r-susto': [(162, 146), (344, 153), (363, 143)], 'r-volte': [(390, 312), (410, 310), (278, 405)], 't-chi1': [(137, 82)], 'v-izq': [(188, 191), (145, 250), (157, 289), (250, 394)], 'v-der': [(355, 192), (396, 248), (382, 284), (413, 298)]}
BORRA = {'g-sopla': [[(0, 425), (110, 425), (140, 455), (146, 480), (110, 552), (0, 552)]], 'd-raton': [[(0, 0), (22, 0), (34, 130), (34, 180), (0, 190)]], 'd-cara4': [[(0, 300), (108, 300), (150, 420), (186, 442), (206, 462), (190, 474), (120, 520), (0, 520)]]}
for q in {*HUECOS, *BORRA}:
    if not quiere(q): continue
    z = cv2.imread(f'{O}/{q}.webp', -1); m = ((z[..., :3].min(2) > 232) & (z[..., 3] > 60)).astype(U); _, g, _, ce = cv2.connectedComponentsWithStats(m); s = np.zeros_like(m)
    for x, y in HUECOS.get(q, []): k = 1 + np.hypot(ce[1:, 0] - x, ce[1:, 1] - y).argmin(); s |= (g == k).astype(U)
    s = cv2.dilate(s, np.ones((5, 5), U)); [cv2.fillPoly(s, [np.int32(p)], 1) for p in BORRA.get(q, [])]; z[..., 3] = (z[..., 3] * (1 - cv2.GaussianBlur(s.astype(np.float32), (0, 0), .7))).astype(U); cv2.imwrite(f'{O}/{q}.webp', z, [cv2.IMWRITE_WEBP_QUALITY, 84])
if quiere('c-lampara'):  # el resplandor pintado de las velas: lo pone la app
    z = cv2.imread(f'{O}/c-lampara.webp', -1); Hh, Sa, V = cv2.split(cv2.cvtColor(z[..., :3], cv2.COLOR_BGR2HSV)); m = (V > 243) & (Sa < 78) & (Hh > 8) & (Hh < 45) | (V > 250) & (Sa < 40); m = cv2.morphologyEx(m.astype(U), cv2.MORPH_OPEN, np.ones((3, 3), U)); m[int(z.shape[0] * .78):] = 0; n, g, _, _ = cv2.connectedComponentsWithStats(m); f = cv2.dilate((z[..., 3] < 40).astype(U), np.ones((9, 9), U)); m = np.isin(g, [q for q in np.unique(g[f > 0]) if q]).astype(U); z[..., 3] = (z[..., 3] * (1 - cv2.GaussianBlur(cv2.dilate(m, np.ones((3, 3), U)).astype(np.float32), (0, 0), .8))).astype(U); cv2.imwrite(f'{O}/c-lampara.webp', z, [cv2.IMWRITE_WEBP_QUALITY, 86])
# --- El dragón: los seis momentos en el mismo marco, puestos por su cabeza (que es igual en todos)
if quiere('d-vuela'):
    im = H.lee(22); h, w = im.shape[:2]; F = []
    for i in range(6):
        p, a = recorta(im, i); n, g, st, _ = cv2.connectedComponentsWithStats((p.min(2) > 238).astype(U) & a)  # el papel que se ve entre las alas y las patas
        for q in range(1, n):
            if st[q, 4] > 40: a[cv2.dilate((g == q).astype(U), np.ones((5, 5), U)) > 0] = 0
        F.append((p, a))
    p0, a0 = F[0]; y0, x0 = 350, 640; t = p0[y0:y0 + 190, x0:x0 + 200]; P = []
    for p, a in F: r = cv2.matchTemplate(p, t, cv2.TM_CCOEFF_NORMED); _, v, _, (x, y) = cv2.minMaxLoc(r); P.append((x - x0, y - y0)); print('dragón', v, x - x0, y - y0)
    c = []; k = .75
    for (p, a), (dx, dy) in zip(F, P): c.append(cv2.warpAffine(suave(p, a), np.float32([[1, 0, 20 - dx], [0, 1, 20 - dy]]), (900, 900)))
    al = np.max([q[..., 3] for q in c], 0); y, x = np.where(al > .02); c = [cv2.resize(q[y.min():y.max() + 1, x.min():x.max() + 1], None, fx=k, fy=k, interpolation=cv2.INTER_AREA) for q in c]; hh, ww = c[0].shape[:2]
    guarda('d-vuela', np.vstack([np.hstack(c[:3]), np.hstack(c[3:])]), [0, 0, ww, hh]); cajas['d-vuela.tira'] = [ww // 2, hh // 2, ww, hh]
# --- Láminas: sin el borde claro
def fondo(n, q, ancho=2370, b=30, cal=80, casa=0):
    if not quiere(q): return
    im = H.lee(n); h, w = im.shape[:2]; im = im[b:h - b, b:w - b]
    if casa: im = im.astype(np.float32); k = np.linspace(0, 1, casa)[None, :, None]; im[:, :casa] = im[:, :casa] * k + im[:, -casa:] * (1 - k); im = np.clip(im[:, :-casa], 0, 255).astype(U)  # se une por los lados
    guarda(q, cv2.resize(im, (ancho, 1333), interpolation=cv2.INTER_AREA).astype(np.float32), None, cal); cajas[q] = [0, 0, ancho, 1333]
fondo(8, 'f-palacio'); fondo(10, 'f-tejados', 3110); fondo('13bis', 'f-rio'); fondo(21, 'f-cielo', 2900, casa=140); fondo(24, 'f-terraza'); fondo(25, 'f-granero'); fondo(26, 'f-cocina')
# --- La cuerda, enderezada; los sillares de la torre (hasta que llegue la AO-20, de la pared del granero) y las losas de los escalones, repetibles; el camino y los árboles, los de la cuesta de los cerditos
if quiere('t-soga'):
    z = cv2.imread(f'{O}/5-soga1.webp', -1); h, w = z.shape[:2]; ys = [np.where(z[:, x, 3] > 128)[0].mean() for x in (30, 130)]; a = np.arctan2(ys[1] - ys[0], 100); M = np.float32([[np.cos(a), np.sin(a), 0], [-np.sin(a), np.cos(a), 0]]); M[:, 2] = np.float32([5, 10]) - M[:, :2] @ np.float32([20, ys[0] - .1 * (ys[1] - ys[0])]); cv2.imwrite(f'{O}/t-soga.webp', cv2.warpAffine(z, M, (130, 20), flags=cv2.INTER_CUBIC), [cv2.IMWRITE_WEBP_QUALITY, 90]); cajas['t-soga'] = [0, 0, 130, 20]
def repite(c, b):  # que se una por los cuatro lados
    c = c.astype(np.float32); k = np.linspace(0, 1, b)
    c[:, :b] = c[:, :b] * k[None, :, None] + c[:, -b:] * (1 - k)[None, :, None]; c = c[:, :-b]; c[:b] = c[:b] * k[:, None, None] + c[-b:] * (1 - k)[:, None, None]; return np.clip(c[:-b], 0, 255).astype(U)
for q, n, (x0, y0, x1, y1), b in (('t-losa', 24, (.36, .76, .62, .97), 40),):
    if quiere(q): im = H.lee(n); h, w = im.shape[:2]; cv2.imwrite(f'{O}/{q}.webp', cv2.resize(repite(im[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)], b), (512, 512), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 82]); cajas[q] = [0, 0, 512, 512]
for q in ('hierba', 'tierra', 'arbol1', 'arbol2', 'mata'):
    if quiere('v-' + q): z = cv2.imread(f'{O}/../cerditos/b-{q}.webp', -1); cv2.imwrite(f'{O}/v-{q}.webp', z, [cv2.IMWRITE_WEBP_QUALITY, 84]) if not os.path.exists(f'{O}/v-{q}.webp') else 0; cajas['v-' + q] = [0, 0, z.shape[1], z.shape[0]]
if quiere('p-piedra'):  # la piedra de moler sin su mango, y el mango aparte, para que dé vueltas
    z = cv2.imread(f'{O}/p-rueda.webp', cv2.IMREAD_UNCHANGED); h, w = z.shape[:2]; Y, X = np.mgrid[:h, :w] / np.float32([h, w])[:, None, None]
    m = ((X > .765) & (X < .885) & (Y < .345)).astype(U) & (z[..., 3] > 20).astype(U); mg = z.copy(); mg[m == 0] = 0; x0, x1, y1 = int(.75 * w), int(.90 * w), int(.36 * h); cv2.imwrite(f'{O}/p-mango.webp', mg[:y1, x0:x1], [cv2.IMWRITE_WEBP_QUALITY, 86]); cajas['p-mango'] = [0, 0, x1 - x0, y1]
    q = cv2.inpaint(z[..., :3], cv2.dilate(((X > .745) & (X < .905) & (Y < .375)).astype(U), np.ones((3, 3), U)), 5, cv2.INPAINT_TELEA); el = ((X - .5) / .485) ** 2 + ((Y - .40) / .285) ** 2; a = z[..., 3].copy(); a[(Y < .40) & (el > .93)] = 0; a[(Y < .40) & (X > .74) & (el > .84)] = 0; cv2.imwrite(f'{O}/p-piedra.webp', np.dstack([q, a]), [cv2.IMWRITE_WEBP_QUALITY, 86]); cajas['p-piedra'] = [0, 0, w, h]
if quiere('t-trigo'):  # un montón de trigo que llena la puerta del granero: trocitos del montón pintado, puestos al azar
    z = cv2.imread(f'{O}/f-granero.webp'); R = np.random.default_rng(7); W_, H_ = 760, 900; g = np.zeros((H_, W_, 3), np.float32); g[:] = z[1150:1215, 850:1050].reshape(-1, 3).mean(0); r = 34; my, mx = np.mgrid[-r:r, -r:r]; m = np.clip(1.5 * (1 - np.hypot(mx, my) / r), 0, 1)[..., None]
    for _ in range(2600):
        sx, sy, x, y = R.integers(850, 1040), R.integers(1135, 1200), R.integers(r, W_ - r), R.integers(r, H_ - r); q = z[sy - r:sy + r, sx - r:sx + r].astype(np.float32); q = cv2.flip(q, 1) if R.random() < .5 else q; g[y - r:y + r, x - r:x + r] = g[y - r:y + r, x - r:x + r] * (1 - m) + q * m
    X = np.arange(W_) / W_; top = 150 - 150 * np.sin(np.pi * X) ** 1.3 + 9 * np.sin(X * 41) + 6 * np.sin(X * 97); a = np.clip(np.mgrid[:H_, :W_][0] - top[None], 0, 2) / 2; sombra = np.clip((np.mgrid[:H_, :W_][0] - top[None]) / 700, 0, 1)[..., None]; g *= 1.12 - .35 * sombra; cv2.imwrite(f'{O}/t-trigo.webp', np.dstack([np.clip(g, 0, 255), a * 255]).astype(U), [cv2.IMWRITE_WEBP_QUALITY, 80]); cajas['t-trigo'] = [0, 0, W_, H_]
if quiere('t-muro'):  # la pared de la torre (AO-20), que se repite por los cuatro lados: a potencia de dos, para la gráfica
    cv2.imwrite(f'{O}/t-muro.webp', cv2.resize(cv2.imread(f'{D}/AO-20.jpg'), (2048, 1024), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 80]); cajas['t-muro'] = [0, 0, 2048, 1024]
if quiere('f-almenas'):  # las almenas de la terraza, sueltas, para que el dragón asome por detrás
    z = cv2.imread(f'{O}/f-terraza.webp'); P = [(560, 900), (560, 660), (597, 640), (600, 620), (622, 590), (750, 600), (768, 632), (763, 640), (763, 728), (806, 728), (806, 640), (800, 625), (818, 603), (940, 605), (962, 636), (955, 645), (955, 727), (1014, 727), (1014, 648), (1010, 632), (1022, 608), (1145, 612), (1156, 640), (1150, 650), (1150, 726), (1220, 726), (1220, 650), (1214, 635), (1226, 610), (1355, 608), (1362, 640), (1358, 650), (1358, 724), (1414, 724), (1414, 640), (1408, 628), (1424, 602), (1560, 600), (1575, 632), (1568, 642), (1568, 727), (1616, 727), (1616, 635), (1610, 622), (1626, 592), (1780, 580), (1806, 620), (1800, 632), (1800, 731), (1836, 733), (1836, 620), (1826, 608), (1850, 570), (2000, 550), (2036, 600), (2030, 612), (2030, 738), (2050, 740), (2050, 605), (2042, 590), (2070, 545), (2200, 512), (2200, 900)]
    m = np.zeros(z.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(P)], 255); z = np.dstack([z, cv2.GaussianBlur(m, (0, 0), .8)])[500:900, 560:2200]; cv2.imwrite(f'{O}/f-almenas.webp', z, [cv2.IMWRITE_WEBP_QUALITY, 82]); cajas['f-almenas'] = [560, 500, 2200, 900]
H.cierra()
