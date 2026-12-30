"""Los tres cerditos, más largo (orden AN): recorta las 28 hojas y las deja en cuentos/cerditos/ con su sitio en cajas-2.json.
Uso: python3 tools/cuentos/cerditos_largo.py <fotos-privadas/cuentos/cerditos> <cuentos/cerditos> [solo…]
pe- me- ma- = Pequeño, Mediano y Mayor · w- = el lobo · k- = el bosque de noche · t- = tortugas · y- = el Mayor en el manzano · b- = la cuesta y el barril · q- = la puerta de noche · f- = láminas."""
import sys, json, cv2, numpy as np, hojas as H
from hojas import U, tira, sueltos, lamina, guarda, quiere, cajas, suave, trozo, celda
H.abre(*sys.argv[1:3], 'AN', 'cajas-2.json', sys.argv[3:]); D, O = sys.argv[1:3]
G = dict(lim=238, blanco=240, huecos=lambda s, c: s[4] > 40 and c[1] > .5)  # los huecos, nunca en la cara: los ojos son blancos
def recorta(im, i):  # como el de pasos.py, pero sin tocar los huecos de la cara (aquí son los ojos)
    h, w = im.shape[:2]; p = im[i // 3 * h // 2:(i // 3 + 1) * h // 2, i % 3 * w // 3:(i % 3 + 1) * w // 3]; claro = (p.min(2) > 236).astype(U); _, g = cv2.connectedComponents(claro, connectivity=4); b = np.unique(np.r_[g[0], g[-1], g[:, 0], g[:, -1]]); a = (~np.isin(g, b[b > 0])).astype(U); _, g, st, _ = cv2.connectedComponentsWithStats(a); return p, (g == 1 + st[1:, 4].argmax()).astype(U)
H.recorta = recorta
A = dict(antes=H.agujeros(.55, 30, 240))
# --- Andar y correr
for i, q in enumerate(('pe', 'me', 'ma')): tira(4 + i, q + '-anda', 420, None, **A); tira(7 + i, q + '-corre', 420, None, **A)
sueltos(10, ['pe-toma', 'pe-vuela', 'pe-salta', 'pe-cae', 'pe-posa', 'pe-espera'], 3, 2, .8, **G)
def rejilla(n, filas, cols=3, k=1, quita=None):
    """Una hoja de 3 × 3: cada postura, con los pies abajo."""
    im = H.lee(n); h, w = im.shape[:2]
    for i, q in enumerate(filas):
        if not q or not quiere(q): continue
        c = im[i // cols * h // 3:(i // cols + 1) * h // 3, i % cols * w // cols:(i % cols + 1) * w // cols].copy()
        if quita: c = quita(c, i)
        z = trozo(c, k, **G); guarda(q, z, [0, 0, z.shape[1], z.shape[0]])
rejilla(11, [f'{q}-b{i}' for q in ('pe', 'me', 'ma') for i in (1, 2, 3)], k=.75)
def muro(c, i):  # el que asoma por la esquina: fuera el muro (la app lo asoma por la suya)
    if i % 3 == 2: H_, S_, V = cv2.split(cv2.cvtColor(c, cv2.COLOR_BGR2HSV)); c[:, :int(c.shape[1] * CORTE)] = 255
    return c
CORTE = .348
rejilla(12, [f'{q}-{i}' for q in ('pe', 'me', 'ma') for i in ('tiembla', 'otea', 'asoma')], k=.75, quita=muro)
def corta(n, nombre, x0, y0, x1, y1, k, **o):  # una casilla a medida
    if not quiere(nombre): return
    im = H.lee(n); h, w = im.shape[:2]; z = trozo(im[int(y0 * h):int(y1 * h), int(x0 * w):int(x1 * w)].copy(), k, **{**G, 'huecos': lambda s, c: s[4] > 60 and (c[1] > .4 or s[4] > 900), **o})
    if nombre == 'ma-sopla': z[:int(z.shape[0] * .36), int(z.shape[1] * .79):] = 0; x = np.where(z[..., 3].any(0))[0]; z = z[:, :x[-1] + 3]  # la nubecita de pimienta la pone la app
    guarda(nombre, z, [0, 0, z.shape[1], z.shape[0]])
corta(28, 'pe-tira', 0, 0, .33, 1, .62); corta(28, 'me-tira', .33, 0, .62, 1, .62); corta(28, 'ma-sopla', .62, 0, 1, 1, .62)
# --- El lobo
def hierba(c):  # el suelo pintado bajo el lobo que toma carrera
    h = c.shape[0]; H_, S_, V = [z.astype(int) for z in cv2.split(cv2.cvtColor(c, cv2.COLOR_BGR2HSV))]; m = (S_ > 58) & (H_ > 10) & (H_ < 60); m[:int(h * .8)] = False; m = cv2.morphologyEx(m.astype(U), cv2.MORPH_CLOSE, np.ones((5, 5), U)) > 0; c[cv2.dilate(m.astype(U), np.ones((3, 3), U)) > 0] = 255; return c
def lobos(n, nombres, cols, filas, k, cortes=None, antes={}, **o):
    im = H.lee(n)
    for i, q in enumerate(nombres):
        if not q or not quiere(q): continue
        c = celda(im, i, cols, filas, cortes).copy(); c = antes[q](c) if q in antes else c; z = trozo(c, k, **{**G, 'huecos': lambda s, c: s[4] > 60 and (c[1] > .4 or s[4] > 900), **o}); guarda(q, z, [0, 0, z.shape[1], z.shape[0]])
lobos(17, ['w-corre', 'w-salta', 'w-cae', 'w-empapa'], 2, 2, .8, antes={'w-corre': hierba})
lobos(20, ['w-pide', 'w-relame', 'w-nariz', 'w-muerde', 'w-otea', 'w-perro'], 3, 2, .9, [(.33, .66), (.33, .622)])
for q, a, b in (('w-oye', 0, .33), ('w-volador', .33, .655), ('w-mareado', .655, 1)): corta(25, q, a, .468, b, 1, .9)
# --- Animales y cosas
for q, *c in (('t-nada', 0, 0, .36, .56), ('t-susto', .36, 0, .69, .56), ('t-cierra', .69, 0, 1, .56), ('t-concha', .1, .56, .48, 1), ('t-guino', .48, .56, .85, 1)): corta(16, q, *c, .7)
sueltos(19, ['y-manzana', 'y-apunta', 'y-lanza', 'y-rie'], 2, 2, .85, **G)
sueltos(21, ['o-manzana', 'o-mordida', 'o-espanta', None], 4, 1, .8, [(.257, .472, .768)], **G); corta(21, 'o-sombrero', .735, .3, 1, .75, .8)
sueltos(24, ['b-monton', 'b-charco', 'b-gallinas', 'b-valla', 'b-rota'], 3, 2, .8, [(.34, .66), (.49, .97)], todo=True, **G)
sueltos(14, ['k-conejo', 'k-buho', 'k-rabo'], 3, 2, .9, [(.35, .655), (.3, .9)], **G)
sueltos(14, [None, None, 'k-loboA', 'k-loboB'], 2, 2, 1, **{**G, 'huecos': lambda s, c: False})
sueltos(27, ['q-dedos', 'q-ojo', 'q-hocico', 'q-cola', 'q-larga', 'q-mano'], 3, 2, .8, [(.366, .652), (.345, .72)], **{**G, 'huecos': lambda s, c: False})
sueltos(25, ['b-cara1', 'b-cara2', 'b-cara3'], 3, 2, .6, [(.34, .66), (.33, .655)], **{**G, 'huecos': lambda s, c: False})
sueltos(23, ['b-tapa0', 'b-duela', None, 'b-fondo'], 4, 1, .8, [(.285, .51, .73)], **{**G, 'huecos': lambda s, c: False})
# --- Láminas
lamina(13, 'f-noche', 3110); lamina(15, 'f-rio', 3110); lamina(18, 'f-manzano'); lamina(22, 'f-cuesta', 3110); lamina(26, 'f-puerta')
# --- Los huecos cerrados junto a la cara, a mano: [x, y] dentro de cada uno
for q, l in {'pe-b3': [(218, 155)], 'pe-otea': [(259, 114)], 'ma-otea': [(264, 93), (276, 156)], 'pe-toma': [(125, 164)], 'w-otea': [(103, 84), (82, 113)], 'w-oye': [(402, 156)], 'w-mareado': [(213, 109), (209, 122)]}.items():
    if not quiere(q): continue
    z = cv2.imread(f'{O}/{q}.webp', -1); m = ((z[..., :3].min(2) > 232) & (z[..., 3] > 60)).astype(U); _, g, _, ce = cv2.connectedComponentsWithStats(m); s = np.zeros_like(m)
    for x, y in l: k = 1 + np.hypot(ce[1:, 0] - x, ce[1:, 1] - y).argmin(); s |= (g == k).astype(U)
    z[..., 3] = (z[..., 3] * (1 - cv2.GaussianBlur(cv2.dilate(s, np.ones((5, 5), U)).astype(np.float32), (0, 0), .7))).astype(U); cv2.imwrite(f'{O}/{q}.webp', z, [cv2.IMWRITE_WEBP_QUALITY, 84])
# --- El lobo de Caperucita: su galope tal cual, y su manera de andar de puntillas, sin el gorro ni las gafas (con la cabeza de la AN-17)
if quiere('w-anda'):
    import shutil; C = f'{O}/../caperucita'; cc = json.load(open(f'{C}/cajas-2.json')); shutil.copy(f'{C}/l-galopa.webp', f'{O}/w-galopa.webp'); cajas['w-galopa'], cajas['w-galopa.tira'] = cc['l-galopa'], cc['l-galopa.tira']
    z = cv2.imread(f'{C}/l-acecha.webp', -1).astype(np.float32); z[..., 3] /= 255; z[..., :3] *= z[..., 3:] / 255; c = cv2.imread(f'{O}/w-corre.webp', -1).astype(np.float32); c[..., 3] /= 255; c[..., :3] *= c[..., 3:] / 255; W, Al = cc['l-acecha.tira'][2:]
    P = np.int32([(488, 70), (505, 0), (612, 0), (713, 120), (650, 190), (590, 172), (560, 178), (530, 172), (505, 140)]); m = np.zeros(c.shape[:2], U); cv2.fillPoly(m, [P], 1); m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 3)[..., None]; cab = (c * m)[:200, 480:713]
    for i in range(6):
        f = z[i // 3 * Al:(i // 3 + 1) * Al, i % 3 * W:(i % 3 + 1) * W]; dy = 34 if i % 3 == 1 else 0; q = np.zeros((Al, W), U); cv2.fillPoly(q, [np.int32([(300, 0), (W, 0), (W, 178 + dy), (430, 178 + dy), (400, 150 + dy), (352, 128 + dy), (300, 122 + dy)])], 1); f *= 1 - cv2.GaussianBlur(q.astype(np.float32), (0, 0), 2)[..., None]
        x, y = 480 - 160, dy; w = min(cab.shape[1], W - x); s = cab[:, :w]; f[y:y + 200, x:x + w] = s + f[y:y + 200, x:x + w] * (1 - s[..., 3:])
        if i == 5: b = ((f[..., :3].min(2) > .85) & (f[..., 3] > .5)).astype(U); b[:300] = 0; f *= 1 - cv2.dilate(b, np.ones((5, 5), U))[..., None]
    guarda('w-anda', z, cc['l-acecha']); cajas['w-anda.tira'] = cc['l-acecha.tira']
# --- El espantapájaros sin sombrero (sale volando): la cabeza de saco, redonda, y unas pajas
if quiere('o-espanta0'):
    z = cv2.imread(f'{O}/o-espanta.webp', -1); h, w = z.shape[:2]; a = z[..., 3].copy(); a[:93] = 0; a[:172, :208] = 0; a[:172, 346:] = 0; z[..., 3] = a; K = 4; g = cv2.resize(z, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC).astype(np.float32); al = g[..., 3:] / 255; g[..., :3] *= al; r = np.random.default_rng(3); c = lambda *v: tuple(float(q) for q in v)
    f = np.zeros_like(g); cv2.ellipse(f, (277 * K, 150 * K), (70 * K, 70 * K), 0, 180, 360, c(52, 74, 92, 255), -1, cv2.LINE_AA); cv2.ellipse(f, (277 * K, 151 * K), (67 * K, 68 * K), 0, 180, 360, c(150, 208, 236, 255), -1, cv2.LINE_AA); cv2.ellipse(f, (262 * K, 132 * K), (44 * K, 40 * K), 0, 180, 360, c(168, 222, 244, 255), -1, cv2.LINE_AA); g = g + f * (1 - al)
    for i in range(95): # el pelo de paja: de punta arriba, caído a los lados
        u = r.uniform(-1, 1); x, y = 277 + 62 * u, 98 + 34 * u * u; an = -np.pi / 2 + u * 1.75 + r.normal() * .22; L = r.uniform(20, 46); p0 = (int(x * K), int(y * K)); p1 = (int((x + np.cos(an) * L) * K), int((y + np.sin(an) * L + abs(u) ** 3 * 26) * K)); t = r.uniform(.78, 1.1); cv2.line(g, p0, p1, c(46, 78, 104, 255), 4 * K - 3, cv2.LINE_AA); cv2.line(g, p0, p1, c(110 * t, 188 * t, 226 * t, 255), 2 * K, cv2.LINE_AA)
    g = cv2.resize(g, (w, h), interpolation=cv2.INTER_AREA); g[..., 3] /= 255; g[..., :3] /= 255; guarda('o-espanta0', g, [0, 0, w, h])
# --- La cuesta: lo de los lados, sacado de su lámina (medidas sobre 1900 × 810), y dos trozos de suelo que se repiten
if quiere('b-suelo'):
    im = cv2.resize(H.lee(22), (3110, 1333), interpolation=cv2.INTER_AREA); e = 3110 / 1900
    for q, (x0, y0, x1, y1), pol, k in (('b-arbol1', (0, 112, 262, 478), [(5, 120), (150, 112), (196, 150), (203, 188), (246, 206), (262, 240), (258, 258), (228, 262), (236, 292), (256, 318), (240, 370), (215, 385), (140, 374), (128, 400), (130, 440), (146, 472), (60, 472), (92, 420), (90, 375), (5, 350)], 1), ('b-arbol2', (244, 296, 432, 500), [(300, 296), (370, 300), (428, 400), (420, 440), (350, 445), (345, 495), (305, 495), (315, 440), (250, 440), (250, 350)], 1),
                                       ('b-arbol3', (1092, 276, 1246, 452), [(1130, 276), (1215, 276), (1244, 350), (1240, 405), (1186, 412), (1186, 446), (1156, 446), (1158, 412), (1098, 410), (1096, 340)], 1), ('b-casa', (1300, 240, 1775, 606), [(1385, 251), (1457, 251), (1456, 299), (1675, 312), (1762, 418), (1750, 435), (1752, 560), (1666, 572), (1660, 588), (1600, 588), (1596, 580), (1480, 600), (1420, 600), (1342, 560), (1336, 436), (1310, 426), (1385, 322)], .8), ('b-mata', (1284, 520, 1426, 604), [(1297, 594), (1296, 562), (1311, 541), (1333, 531), (1354, 533), (1367, 547), (1388, 547), (1409, 551), (1420, 569), (1421, 596)], 1)):
        x0, y0, x1, y1 = [int(v * e) for v in (x0, y0, x1, y1)]; c = im[y0:y1, x0:x1]; pp = np.int32([(int(a * e) - x0, int(b * e) - y0) for a, b in pol]); d = np.zeros(c.shape[:2], U); cv2.fillPoly(d, [pp], 1)
        if q in ('b-casa', 'b-mata'): m = d
        else:
            Hh, Sa, V = cv2.split(cv2.cvtColor(c, cv2.COLOR_BGR2HSV)); g = np.where(d > 0, cv2.GC_PR_FGD, cv2.GC_BGD).astype(U); g[(cv2.erode(d, np.ones((45, 45), U)) > 0) & (V < 130)] = cv2.GC_FGD; g[(V > 212) & (Sa < 70)] = cv2.GC_BGD; cv2.grabCut(c, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK); m = (((g == 1) | (g == 3)) & (d > 0)).astype(U); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), U)); n, gg, st, _ = cv2.connectedComponentsWithStats(m); m = (gg == 1 + st[1:, 4].argmax()).astype(U)
        z = suave(c, m); z = cv2.resize(z, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); guarda(q, z, [0, 0, z.shape[1], z.shape[0]])
    def losa(c, n=512, f=.22):  # se repite sin que se note: cada borde se funde con el de enfrente
        c = c.astype(np.float32); lum = cv2.GaussianBlur(c, (0, 0), 40); c = np.clip(c - lum + lum.mean((0, 1)), 0, 255); m = int(n * (1 + f)); c = cv2.resize(c, (m, m), interpolation=cv2.INTER_CUBIC); b = m - n; k = np.linspace(0, 1, b)[None, :, None]
        c[:, :b] = c[:, :b] * k + c[:, n:] * (1 - k); c = c[:, :n]; k = k.transpose(1, 0, 2); c[:b] = c[:b] * k + c[n:] * (1 - k); return c[:n]
    r = lambda x0, y0, x1, y1: im[int(y0 * e):int(y1 * e), int(x0 * e):int(x1 * e)]
    for q, c in (('b-hierba', r(60, 490, 330, 575)), ('b-tierra', r(1010, 640, 1175, 770))): guarda(q, losa(c), [0, 0, 512, 512], 82)
# --- Trozos de lámina que van por delante de lo que se mueve: el tronco que tapa el rabo, la ventana sin cristales, la ranura y el ojo de la cerradura
if quiere('trozos'):
    im = cv2.imread(f'{O}/f-noche.webp'); m = np.zeros(im.shape[:2], U); cv2.fillPoly(m, [np.int32([(2712, 380), (2716, 480), (2724, 560), (2732, 700), (2722, 800), (2712, 880), (2690, 960), (2960, 960), (2930, 800), (2905, 600), (2900, 380)])], 1); a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.4)[..., None]
    guarda('k-tronco', np.dstack([im / 255 * a, a])[380:962, 2660:2970].astype(np.float32), [2660, 380, 2970, 962])
    c = im[1120:1300, 630:1020].copy(); g = np.full(c.shape[:2], cv2.GC_BGD, U); P = np.int32([(18, 165), (60, 95), (110, 60), (200, 25), (290, 30), (350, 90), (375, 150), (350, 172), (60, 172)]); cv2.fillPoly(g, [P], cv2.GC_PR_FGD); cv2.ellipse(g, (200, 105), (110, 45), 0, 0, 360, cv2.GC_FGD, -1); cv2.grabCut(c, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK); m = np.isin(g, (1, 3)).astype(U); m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9), U)), cv2.MORPH_CLOSE, np.ones((15, 15), U)); n, gg, st, _ = cv2.connectedComponentsWithStats(m); m = (gg == 1 + st[1:, 4].argmax()).astype(U)
    z = suave(np.clip(c.astype(np.float32) * [1.25, 1.4, 1.5], 0, 255).astype(U), m); guarda('b-piedra', z, [0, 0, z.shape[1], z.shape[0]])
    im = cv2.imread(f'{O}/f-puerta.webp').astype(np.float32); x0, y0, x1, y1 = 1690, 270, 2140, 770; c = im[y0:y1, x0:x1]; B, G_, R = cv2.split(cv2.GaussianBlur(c, (0, 0), 1.2)); m = ((B > R + 6) | (G_ > R + 6)).astype(U); m[:36] = 0; m[-38:] = 0; m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((3, 3), U)), cv2.MORPH_OPEN, np.ones((9, 9), U)); n, gg, st, _ = cv2.connectedComponentsWithStats(m); m = np.isin(gg, [q for q in range(1, n) if st[q, 4] > 900]).astype(U)
    a = 1 - cv2.GaussianBlur(cv2.erode(m, np.ones((3, 3), U)).astype(np.float32), (0, 0), 1)[..., None]; guarda('q-marco', np.dstack([c / 255 * a, a]).astype(np.float32), [x0, y0, x1, y1], 88)
    guarda('q-tapa', im[668:704, 1126:1242], [1126, 668, 1242, 704], 90); guarda('q-chapa', im[620:780, 1310:1376], [1310, 620, 1376, 780], 90)
    o = cv2.imread(f'{O}/q-ojo.webp'); h, w = o.shape[:2]; K = 240; e = np.zeros((K, K), np.float32); cv2.circle(e, (120, 92), 74, 1, -1, cv2.LINE_AA); cv2.fillPoly(e, [np.int32([(92, 120), (148, 120), (176, 232), (64, 232)])], 1, cv2.LINE_AA); cx, cy = int(w * .5), int(h * .46); q = 150; c = cv2.resize(o[max(0, cy - int(q * .77)):, cx - q:cx + q][:2 * q], (K, K)).astype(np.float32); so = cv2.GaussianBlur(e, (0, 0), 14)[..., None]; e = e[..., None]; guarda('q-ojillo', np.dstack([c / 255 * (.25 + .75 * np.clip(so * 1.5 - .45, 0, 1)) * e, e]).astype(np.float32), [0, 0, K, K])
if quiere('q-dedos'):  # sin la rendija pintada: salen de la del buzón
    z = cv2.imread(f'{O}/q-dedos.webp', -1); h, w = z.shape[:2]; z = z[:, int(w * .285):int(w * .735)].astype(np.float32); b = z[..., :3].min(2) > 118; b[:int(h * .67)] = False; z[..., 3] *= 1 - cv2.dilate(b.astype(U), np.ones((3, 3), U)); z[..., 3] /= 255; z[..., :3] *= z[..., 3:] / 255; guarda('q-dedos', z, [0, 0, z.shape[1], z.shape[0]])
if quiere('b-valla'):  # el blanco de entre los travesaños
    z = cv2.imread(f'{O}/b-valla.webp', -1); b = cv2.morphologyEx((z[..., :3].min(2) > 232).astype(U), cv2.MORPH_OPEN, np.ones((9, 9), U)); b = cv2.dilate(b, np.ones((13, 13), U)) & (z[..., :3].min(2) > 200); z = z.astype(np.float32); z[..., 3] *= 1 - cv2.dilate(b.astype(U), np.ones((3, 3), U)); z[..., 3] /= 255; z[..., :3] *= z[..., 3:] / 255; guarda('b-valla', z, [0, 0, z.shape[1], z.shape[0]])
if quiere('1-suelo'):  # el camino de la primera lámina sin los pies pintados, para cuando se van: la franja limpia de entre el Mediano y el Mayor, repetida del derecho y del revés
    im = cv2.imread(f'{O}/1-fondo.webp').astype(np.float32); x0, y0, x1, y1 = 140, 1040, 1080, 1225; f = im[y0:y1, 688:780]; f = np.hstack([f, f[:, ::-1]]); c = np.tile(f, (1, 6, 1))[:, :x1 - x0]
    a = np.zeros((y1 - y0, x1 - x0), np.float32)
    for u, v, w, z in ((165, 1092, 402, 1205), (498, 1090, 692, 1200), (785, 1088, 1040, 1200)): cv2.rectangle(a, (u - x0, v - y0), (v and w - x0, z - y0), 1, -1)
    a = np.clip(cv2.GaussianBlur(a, (0, 0), 7) * 1.6, 0, 1)[..., None]; guarda('1-suelo', np.dstack([c / 255 * a, a]).astype(np.float32), [x0, y0, x1, y1], 88)
H.cierra()
