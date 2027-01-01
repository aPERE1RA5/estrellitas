"""Caperucita más larga (orden AL): recorta las 24 hojas y las deja en cuentos/caperucita/ con su sitio en cajas-2.json.
Uso: python3 tools/cuentos/caperucita_larga.py <fotos-privadas/cuentos/caperucita> <cuentos/caperucita> [solo…]
Secuencias (6 posturas en una sola imagen de 3 × 2, clave `tira` en cajas-2.json) · personajes y cosas sueltas · láminas anchas de 2370 × 1333 y los trozos que cambian."""
import sys, json, cv2, numpy as np
from pasos import recorta, medias as medias0, U
D, O = sys.argv[1:3]; SOLO = sys.argv[3:]; cajas = json.load(open(f'{O}/cajas-2.json')); lee = lambda n: cv2.imread(f'{D}/AL-{n}.jpg')
quiere = lambda n: not SOLO or n in SOLO
def guarda(n, z, caja=None, cal=84):  # z: bgr ya multiplicado por su transparencia (0-1) + transparencia
    if z.shape[2] == 4: z = z.copy(); z[..., :3] *= 255 / np.maximum(z[..., 3:], 1e-3); z[..., 3] *= 255
    cv2.imwrite(f'{O}/{n}.webp', np.clip(z, 0, 255).astype(U), [cv2.IMWRITE_WEBP_QUALITY, cal])
    if caja is not None: cajas[n] = caja
def medias(p, a):
    """Medias blancas; y lo amarillo que se haya escapado (bajo la falda, en sombra), también."""
    p = medias0(p, a).astype(np.float32); y = np.where(a.any(1))[0]; H, Sa, V = [c.astype(int) for c in cv2.split(cv2.cvtColor(p.astype(U), cv2.COLOR_BGR2HSV))]; t = np.arange(p.shape[0])[:, None] > y[0] + np.ptp(y) * .755
    m = ((((H > 15) & (H < 36) & (Sa > 118) & (V > 105) & t) | ((H > 19) & (H < 31) & (Sa > 185) & (V > 170) & (np.arange(p.shape[0])[:, None] > y[0] + np.ptp(y) * .7))) & (a > 0)).astype(U); n, g, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), U))); m = np.isin(g, [q for q in range(1, n) if st[q, 4] > 60]).astype(np.float32)
    q = cv2.GaussianBlur(m, (0, 0), 1)[..., None]; return np.clip(p * (1 - q) + np.float32([218, 228, 234]) * np.clip(V / 235, .3, 1.05)[..., None] * q, 0, 255).astype(U)
def celda(im, i, cols, filas, cortes=None):
    h, w = im.shape[:2]; y, x = i // cols, i % cols; c = [0, *(cortes[y] if cortes else [k / cols for k in range(1, cols)]), 1]; return im[y * h // filas:(y + 1) * h // filas, int(c[x] * w):int(c[x + 1] * w)]
def suave(p, a):
    """Borde limpio: come un punto, difumina, y el color de fuera sale del de dentro (sin halo blanco)."""
    al = cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3), U)).astype(np.float32), (0, 0), .8); b = (al > .5).astype(U)
    col = cv2.inpaint(p, cv2.dilate(1 - b, np.ones((3, 3), U)) & cv2.dilate(b, np.ones((7, 7), U)), 3, cv2.INPAINT_TELEA)
    return np.dstack([col.astype(np.float32) * al[..., None] / 255, al])
def trozo(p, k=1, huecos=lambda st, ce: False, todo=False, lim=228, blanco=226):
    """Lo que hay sobre papel blanco. `todo`: también lo suelto (una tabla partida en dos)."""
    claro = (p.min(2) > lim).astype(U); _, g = cv2.connectedComponents(claro, connectivity=4); borde = np.unique(np.r_[g[0], g[-1], g[:, 0], g[:, -1]])
    a = (~np.isin(g, borde[borde > 0])).astype(U); n, g, st, _ = cv2.connectedComponentsWithStats(a); a = (np.isin(g, [q for q in range(1, n) if st[q, 4] > 900]) if todo else g == 1 + st[1:, 4].argmax()).astype(U)
    n, g, st, ce = cv2.connectedComponentsWithStats((p.min(2) > blanco).astype(U) & a, connectivity=4); yx = np.where(a); Y, X, Al, An = yx[0].min(), yx[1].min(), np.ptp(yx[0]), np.ptp(yx[1])
    for q in range(1, n):
        if st[q, 4] > (30 if blanco > 200 else 2) and huecos(st[q], ((ce[q][0] - X) / An, (ce[q][1] - Y) / Al)): a[cv2.dilate((g == q).astype(U), np.ones((5, 5), U)) > 0] = 0
    z = suave(p, a); y, x = np.where(a); z = z[max(0, y.min() - 2):y.max() + 3, max(0, x.min() - 2):x.max() + 3]
    return cv2.resize(z, None, fx=k, fy=k, interpolation=cv2.INTER_AREA) if k != 1 else z
def sueltos(n, nombres, cols, filas, k=1, cortes=None, **o):
    im = lee(n)
    for i, q in enumerate(nombres):
        if not q or not quiere(q): continue
        c = celda(im, i, cols, filas, cortes).copy()
        if q == 'q-luci1': H, Sa, V = cv2.split(cv2.cvtColor(c, cv2.COLOR_BGR2HSV)); t = (V > 244) & (Sa < 105) & (H > 20) & (H < 40); t[:int(c.shape[0] * .55)] = False; c[t] = 255  # el brillo pintado: lo pone la app
        z = trozo(c, k, **{**o, **EXTRA.get(q, {})})
        if q in ('a-helecho', 'a-mata', 'a-rama'): t = z[..., :3].min(2) / np.maximum(z[..., 3], 1e-3) > .62; z[t, :3] = np.float32([.2, .33, .25]) * z[t, 3:]  # el papel que asoma entre las hojas
        guarda(q, z, [0, 0, z.shape[1], z.shape[0]])
def cintas(p, a, desde=.6):
    """Las cintas de colores de las piernas: fuera el lazo, y donde tapaban la pata, el color de la pata."""
    y = np.where(a.any(1))[0]; corte = y[0] + int((y[-1] - y[0]) * desde); H, Sa, V = [c.astype(int) for c in cv2.split(cv2.cvtColor(p, cv2.COLOR_BGR2HSV))]; zona = (a > 0) & (np.arange(p.shape[0])[:, None] > corte)
    m = (((H > 17) & (H < 34) & (Sa > 125) & (V > 165)) | ((H > 95) & (H < 130) & (Sa > 90) & (V > 60))) & zona; n, g, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(m.astype(U), cv2.MORPH_CLOSE, np.ones((7, 7), U)))
    m = np.isin(g, [q for q in range(1, n) if st[q, 4] > 60]).astype(U); m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))) & a; pierna = a & (1 - m)
    n, g, st, _ = cv2.connectedComponentsWithStats(pierna); pierna = np.isin(g, [q for q in range(1, n) if st[q, 4] > 400]).astype(U)
    cie = cv2.morphologyEx(cv2.copyMakeBorder(pierna, 60, 60, 60, 60, cv2.BORDER_CONSTANT), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (57, 57)))[60:-60, 60:-60]; cie = cv2.morphologyEx(cie, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21))); a2 = ((pierna > 0) | ((cie > 0) & (m > 0))).astype(U)
    fuera = cv2.dilate(m, np.ones((41, 41), U)) & (1 - cv2.erode(pierna, np.ones((5, 5), U))); q = cv2.inpaint(p, fuera | m, 5, cv2.INPAINT_TELEA); f = np.where(m[..., None] > 0, q, p); borde = cv2.dilate(1 - a2, np.ones((5, 5), U)) & a2 & cv2.dilate(m, np.ones((3, 3), U)); f = f.astype(np.float32); f[borde > 0] *= .45
    return f.astype(U), a2
def tira(n, nombre, alto, color=medias, orden=range(6), eje=None, antes=None, cortes=None):
    """Seis posturas en un mismo marco: la cabeza (o `eje`) en el mismo sitio y los pies abajo. En cajas-2.json: su marco y `tira` = [columnas, filas]."""
    if not quiere(nombre): return
    im = lee(n); F = []
    for i in orden:
        p, a = recorta(im, i) if not cortes else entera(celda(im, i, 3, 2, cortes)); a = antes(p, a, i) if antes else a; r = color(p, a) if color else p; p, a = r if isinstance(r, tuple) else (r, a); y, x = np.where(a); Y0, Y1 = y.min(), y.max() + 1
        c = np.where(a[Y0:Y0 + int((Y1 - Y0) * .2)].any(0))[0]; F.append((suave(p, a), (c.min() + c.max()) / 2 if eje is None else x.min() + (np.ptp(x)) * eje, Y0, Y1, x.min(), x.max() + 1))
    izq, der, Hh = max(q[1] - q[4] for q in F) + 6, max(q[5] - q[1] for q in F) + 6, max(q[3] - q[2] for q in F) + 8; L = izq + der; k = min(1, alto / Hh); w, h = round(L * k), round(Hh * k); hoja = np.zeros((h * 2, w * 3, 4), np.float32); 
    for i, (z, c, Y0, Y1, *_) in enumerate(F):
        z = cv2.warpAffine(z, np.float32([[1, 0, izq - c], [0, 1, Hh - 4 - Y1]]), (int(L), int(Hh))); hoja[i // 3 * h:(i // 3 + 1) * h, i % 3 * w:(i % 3 + 1) * w] = cv2.resize(z, (w, h), interpolation=cv2.INTER_AREA)
    guarda(nombre, hoja, [0, 0, w, h]); cajas[nombre + '.tira'] = [round(izq * k), h - round(4 * k), w, h]
def entera(p):
    b = np.full((p.shape[0] * 2, p.shape[1] * 3, 3), 255, U); b[:p.shape[0], :p.shape[1]] = p; return recorta(b, 0)
def agujeros(desde, area=150):
    def f(p, a, i):
        y = np.where(a.any(1))[0]; n, g, st, ce = cv2.connectedComponentsWithStats((p.min(2) > 232).astype(U) & a, connectivity=4)
        for q in range(1, n):
            if st[q, 4] > area and ce[q][1] > y[0] + np.ptp(y) * desde: a[cv2.dilate((g == q).astype(U), np.ones((5, 5), U)) > 0] = 0
        return a
    return f
hueco = lambda st, ce: st[4] > 10
EXTRA = {'n-buhoA': {}, 'q-rueda': dict(huecos=hueco), 'q-silla': dict(huecos=hueco), 'q-trompeta': dict(huecos=lambda s, c: s[4] > 60 and .2 < c[0] < .75), 'q-reloj': dict(huecos=lambda s, c: c[1] < .28 and s[4] > 200), 'a-encina': dict(huecos=hueco), 'a-rama': dict(huecos=hueco), 'a-helecho': dict(huecos=lambda s, c: True, blanco=196), 'a-mata': dict(huecos=hueco), 'a-bellotas': dict(todo=True)}

# --- Las secuencias
tira(1, 'c-anda', 620); tira(23, 'c-lejos', 560); tira(24, 'c-espalda', 520, antes=agujeros(.2, 25)); tira(13, 'c-puntas', 560); tira(9, 'c-puente', 560)
tira(2, 'l-galopa', 420, None, eje=.55, antes=agujeros(.5)); tira(14, 'l-acecha', 640, cintas, antes=agujeros(.5)); tira(21, 'z-corre', 640, lambda p, a: cintas(p, a, .7), [0, 1, 5, 3, 4, 2]); tira(22, 'l-piedras', 660, cintas)
# --- Posturas sueltas del lobo, y ella con la pluma
oscuro = lambda p, a: (p * .86).astype(U)
tira(6, 'l-cae', 560, oscuro, eje=.5, antes=agujeros(.28), cortes=[(.3755, .684), (.354, .617)]); tira(15, 'l-busca', 640, None, eje=.5, antes=agujeros(.24, 110), cortes=[(.316, .666), (.333, .66)])
if quiere('c-pluma'):
    im = lee(16); w0, h0 = im.shape[1] // 3, im.shape[0] // 2; w1 = im.copy(); w1[h0:, w0:] = 255; w1[h0:, w0:w0 * 3] = 255; F = []
    for i in range(4):
        p, a = recorta(w1, i); p = medias(p, a); y, x = np.where(a); c = np.where(a[y.max() - 60:].any(0))[0]; F.append((suave(p, a), (c.min() + c.max()) / 2, y.min(), y.max() + 1, x.min(), x.max() + 1))
    izq, der, Hh = max(q[1] - q[4] for q in F) + 6, max(q[5] - q[1] for q in F) + 6, max(q[3] - q[2] for q in F) + 8; hoja = np.zeros((int(Hh), int(izq + der) * 4, 4), np.float32); w = int(izq + der)
    for i, (z, c, Y0, Y1, *_) in enumerate(F): hoja[:, i * w:(i + 1) * w] = cv2.warpAffine(z, np.float32([[1, 0, izq - c], [0, 1, Hh - 4 - Y1]]), (w, int(Hh)))
    guarda('c-pluma', hoja, [0, 0, w, int(Hh)]); cajas['c-pluma.tira'] = [int(izq), int(Hh) - 4, w, int(Hh)]
sueltos(16, [None, None, None, None, 'q-pluma1', 'q-pluma2'], 3, 2, .8, lim=247)
# --- Animales, bosque y cosas
sueltos(5, ['a-ardi1', 'a-ardi2', 'a-ardi3', 'a-erizo1', 'a-erizo2', 'a-erizo3', 'a-rana1', 'a-rana2', 'a-rana3'], 3, 3, .8, [(.339, .709), (.337, .7), (.33, .72)], lim=236)
sueltos(4, ['a-tronco', 'a-tronco2', 'a-mata', 'a-helecho', 'a-rama', 'a-encina', 'a-barro', 'a-bellotas'], 4, 2, 1, [(.262, .479, .75), (.311, .524, .8)])
sueltos(10, [None, 'n-buhoA', 'n-vuela1', 'n-vuela2', 'n-tabla', 'n-tablaR', 'n-tablaP', None], 4, 2, 1, todo=True)
sueltos(20, ['q-bota', 'q-reloj', 'q-paraguas', 'q-trompeta', 'q-pecera', 'q-chistera', 'q-rueda', 'q-calcetin', 'q-silla', 'q-queso', 'q-luci1', 'q-luci2'], 4, 3, .8)

# --- Las láminas anchas: 2370 × 1333, y en ellas los trozos que cambian
AN, AL = 2370, 1333; ancha = lambda n, w=AN: cv2.resize(lee(n), (w, AL), interpolation=cv2.INTER_AREA)
def dif(a, b, u=38): return (cv2.GaussianBlur(np.abs(a.astype(int) - b).max(2).astype(np.float32), (0, 0), 1.5) > u).astype(U)
def parche(n, im, m, borde=9, marg=6):
    """Un trozo de lámina con el borde fundido, en su sitio exacto."""
    al = cv2.GaussianBlur(m.astype(np.float32), (0, 0), borde / 2); y, x = np.where(al > .01); y0, y1, x0, x1 = max(0, y.min() - marg), min(AL, y.max() + marg), max(0, x.min() - marg), min(im.shape[1], x.max() + marg)
    guarda(n, np.dstack([im.astype(np.float32) * al[..., None] / 255, al])[y0:y1, x0:x1], [int(x0), int(y0), int(x1), int(y1)])
if quiere('bosque'):
    im = ancha(3, 3110).astype(np.float32); f = 70; k = np.linspace(0, 1, f)[None, :, None]; im[:, :f] = im[:, -f:] * (1 - k) + im[:, :f] * k; guarda('a-fondo', im[:, :-f], None, 80)
if quiere('puente'): guarda('n-fondo', ancha(8).astype(np.float32), None, 80)
if quiere('salita'):
    a, b = ancha(11), ancha(12); guarda('h-fondo', a.astype(np.float32), None, 80); p = b.copy(); m = dif(a, b); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((25, 25), U))
    for n, (x0, y0, x1, y1), med in (('h-baul', (110, 690, 290, 850), 0), ('h-mesa', (730, 800, 1110, 1110), 1), ('h-reloj', (1540, 550, 1670, 940), 1), ('h-cortina', (1740, 550, 1880, 930), 1)):
        q = np.zeros_like(m); q[y0:y1, x0:x1] = m[y0:y1, x0:x1]; c, _ = cv2.findContours(q, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); q[:] = 0; cv2.drawContours(q, [z for z in c if cv2.contourArea(z) > 150], -1, 1, -1); yx = np.argwhere(q)[:, ::-1].astype(np.int32); cv2.fillConvexPoly(q, cv2.convexHull(yx), 1); q = cv2.dilate(q, np.ones((9, 9), U)); r = p.copy()
        if med:  # las medias amarillas (en lo oscuro, más apagadas)
            H, Sa, V = [z.astype(int) for z in cv2.split(cv2.cvtColor(p, cv2.COLOR_BGR2HSV))]; t = y0 + int((y1 - y0) * .7); y = ((H > 14) & (H < 36) & (Sa > 78) & (V > 45) & (q > 0)); y[:t] = False; y = cv2.morphologyEx(y.astype(U), cv2.MORPH_CLOSE, np.ones((5, 5), U)); s = (V / 255)[..., None]; w = cv2.GaussianBlur(y.astype(np.float32), (0, 0), .8)[..., None]; r = (r * (1 - w) + np.float32([215, 226, 232]) * s * .92 * w).astype(U)
        parche(n, r, q)
if quiere('barriga'):
    v, a, o = ancha(18), ancha(17), ancha(19); guarda('b-fondo', v.astype(np.float32), None, 80)
    for n, im, (x0, y0, x1, y1), exacto in (('b-cape', a, (340, 380, 800, 1215), 1), ('b-cape2', o, (340, 380, 870, 1215), 1), ('b-abuela', a, (1360, 370, 2290, 1240), 0), ('b-abuela2', o, (1360, 370, 2290, 1240), 0)):
        r = im[y0:y1, x0:x1].copy(); b = v[y0:y1, x0:x1]; m = dif(r, b, 30); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), U)); r2 = medias(r, m) if exacto else r; t = np.zeros((AL, AN), U); lam = im.copy()
        if exacto:
            g = np.where(cv2.erode(m, np.ones((9, 9), U)) > 0, cv2.GC_PR_FGD, np.where(cv2.dilate(m, np.ones((15, 15), U)) > 0, cv2.GC_PR_BGD, cv2.GC_BGD)).astype(U); cv2.grabCut(r, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK); m = ((g == 1) | (g == 3)).astype(U)
            m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), U)); nn, gg, st, _ = cv2.connectedComponentsWithStats(m); m = (gg == 1 + st[1:, 4].argmax()).astype(U); c, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); m[:] = 0; cv2.drawContours(m, c, -1, 1, -1)
        else: c, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); m[:] = 0; cv2.drawContours(m, [z for z in c if cv2.contourArea(z) > 400], -1, 1, -1); m = cv2.dilate(m, np.ones((15, 15), U))
        t[y0:y1, x0:x1] = m; lam[y0:y1, x0:x1] = r2; parche(n, lam, t, 2 if exacto else 14)
if quiere('nota'):  # las bolitas del ritmo: apagada y encendida
    for n, c, bo in (('b-nota0', (96, 70, 110), (190, 160, 205)), ('b-nota1', (70, 200, 255), (225, 250, 255))):
        z = np.zeros((480, 480, 4), np.float32); cv2.circle(z, (240, 240), 200, (*[q / 255 for q in bo], 1), -1, cv2.LINE_AA); cv2.circle(z, (240, 240), 168, (*[q / 255 for q in c], 1), -1, cv2.LINE_AA)
        for q in (((210, 290), 46),): cv2.ellipse(z, q[0], (q[1], 34), -20, 0, 360, (*[v / 255 for v in bo], 1), -1, cv2.LINE_AA)
        cv2.line(z, (250, 280), (250, 140), (*[v / 255 for v in bo], 1), 16, cv2.LINE_AA); cv2.line(z, (250, 146), (306, 176), (*[v / 255 for v in bo], 1), 18, cv2.LINE_AA); z = cv2.resize(z, (160, 160), interpolation=cv2.INTER_AREA); guarda(n, z, [0, 0, 160, 160])
if quiere('tostada'):  # la rebanada sin miel: para untarla pasando el dedo
    t = cv2.imread(f'{O}/o-tostada.webp', -1); p, al = t[..., :3].copy(), t[..., 3]; h, w = al.shape; yy, xx = np.mgrid[:h, :w]; dentro = np.zeros((h, w), U); gota = np.zeros((h, w), U)
    cv2.fillPoly(dentro, [np.int32([[55, 170], [62, 140], [160, 60], [205, 28], [300, 36], [354, 70], [354, 100], [322, 140], [318, 160], [280, 172], [215, 205], [150, 186], [90, 184]])], 1); cv2.fillPoly(gota, [np.int32([[270, 160], [324, 150], [322, 205], [346, 228], [340, 256], [272, 256], [270, 235], [288, 215]])], 1)
    q = p.copy(); z = np.roll(p, (-20, 66), (0, 1)); q[gota > 0] = z[gota > 0]; al = al.copy(); al[(xx - 270) * 48 + (yy - 243) * 82 > 0] = 0; al = np.where(cv2.dilate(gota, np.ones((9, 9), U)) > 0, cv2.GaussianBlur(al, (0, 0), .8), al).astype(U); q = q.astype(np.float32); r = np.random.default_rng(4); g = cv2.GaussianBlur(r.normal(size=(h, w)).astype(np.float32), (0, 0), 7); g /= abs(g).max(); miga = np.float32([176, 214, 240]) * (1 + .05 * g[..., None])
    for _ in range(26):
        x, y = r.integers(70, 340), r.integers(50, 190)
        if dentro[y, x]: cv2.ellipse(miga, (int(x), int(y)), (int(r.integers(4, 10)), int(r.integers(2, 5))), -30, 0, 360, (128, 176, 214), -1, cv2.LINE_AA)
    k = cv2.GaussianBlur(cv2.dilate(dentro, np.ones((13, 9), U)).astype(np.float32), (0, 0), 2)[..., None]; q = q * (1 - k) + miga * k; cv2.imwrite(f'{O}/o-tostada0.webp', np.dstack([np.clip(q, 0, 255).astype(U), al]), [cv2.IMWRITE_WEBP_QUALITY, 88]); cajas['o-tostada0'] = [0, 0, w, h]
if quiere('tablas'):  # las del puente, pequeñas y de lados potencia de dos: se ven a unos 90 px y así la tablet puede suavizarlas
    for n in ('n-tabla', 'n-tablaR'): t = cv2.imread(f'{O}/{n}.webp', -1); cv2.imwrite(f'{O}/{n}.webp', cv2.resize(t, (256, 128), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 90]); cajas[n] = [0, 0, 256, 128]
json.dump(cajas, open(f'{O}/cajas-2.json', 'w'), separators=(',', ':')); open(f'{O}/cajas-2.json', 'a').write('\n'); print('hecho')
