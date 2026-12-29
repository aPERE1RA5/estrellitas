"""Lo común para recortar las hojas de Gemini de un cuento (lo usa hansel.py; sale de caperucita_larga.py, que se queda como estaba).
`abre(hojas, salida, prefijo, cajas, solo)` y después `tira`, `sueltos`, `lamina`… ; al acabar, `cierra()`."""
import json, os, cv2, numpy as np
from pasos import recorta, medias as medias0, U
D = O = PRE = ARCH = None; SOLO = []; cajas = {}; EXTRA = {}; HALO = set()  # HALO: los que llevan un farol con su resplandor pintado (lo pone la app)
def abre(d, o, pre, arch, solo=()):
    global D, O, PRE, ARCH, SOLO
    D, O, PRE, ARCH, SOLO = d, o, pre, arch, list(solo); f = f'{o}/{arch}'
    if os.path.exists(f): cajas.update(json.load(open(f)))
def cierra(): open(f'{O}/{ARCH}', 'w').write(json.dumps(cajas, separators=(',', ':')) + '\n'); print('hecho')
lee = lambda n: cv2.imread(f'{D}/{PRE}-{n}.jpg')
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
def celda(im, i, cols, filas, cortes=None, mas=0):
    h, w = im.shape[:2]; y, x = i // cols, i % cols; c = [0, *(cortes[y] if cortes else [k / cols for k in range(1, cols)]), 1]; return im[y * h // filas:(y + 1) * h // filas + int(mas * h), int(c[x] * w):int(c[x + 1] * w)]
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
        ex = {**o, **EXTRA.get(q, {})}; c = celda(im, i, cols, filas, cortes, ex.pop('mas', 0)).copy()  # `mas`: baja un poco de su casilla (una cola)
        if q == 'q-luci1': H, Sa, V = cv2.split(cv2.cvtColor(c, cv2.COLOR_BGR2HSV)); t = (V > 244) & (Sa < 105) & (H > 20) & (H < 40); t[:int(c.shape[0] * .55)] = False; c[t] = 255  # el brillo pintado: lo pone la app
        if q in HALO:
            H, Sa, V = cv2.split(cv2.cvtColor(c, cv2.COLOR_BGR2HSV)); m = ((V > 232) & (Sa < 95)).astype(U); _, g = cv2.connectedComponents(m, connectivity=4); b = np.unique(np.r_[g[0], g[-1], g[:, 0], g[:, -1]]); c[cv2.dilate(np.isin(g, b[b > 0]).astype(U), np.ones((3, 3), U)) > 0] = 255
        z = trozo(c, k, **ex)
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
def agujeros(desde, area=150, blanco=232):
    def f(p, a, i):
        y = np.where(a.any(1))[0]; n, g, st, ce = cv2.connectedComponentsWithStats((p.min(2) > blanco).astype(U) & a, connectivity=4)
        for q in range(1, n):
            if st[q, 4] > area and ce[q][1] > y[0] + np.ptp(y) * desde: a[cv2.dilate((g == q).astype(U), np.ones((5, 5), U)) > 0] = 0
        return a
    return f
hueco = lambda st, ce: st[4] > 10
def lamina(n, nombre, ancho=2370, cal=80):
    """Una lámina entera, a 1333 de alto."""
    if quiere(nombre): im = cv2.resize(lee(n), (ancho, 1333), interpolation=cv2.INTER_AREA); guarda(nombre, im.astype(np.float32), None, cal); cajas[nombre] = [0, 0, ancho, 1333]
