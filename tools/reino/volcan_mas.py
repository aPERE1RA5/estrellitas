"""El resto de los dibujos del Volcán (orden AQ). Uso: python3 tools/reino/volcan_mas.py <hojas> <dibujos/volcan> <capturas de Mamá Dragón | -> [parte]
Va detrás de volcan.py, del que usa los recortes. Las capturas (dr-*.png, fondo rosa) salen de su modelo 3D (rescate.js): son provisionales hasta la orden AR."""
import sys, os, re, cv2, numpy as np
D, O, M = sys.argv[1:4]; SOLO = sys.argv[4] if len(sys.argv) > 4 else ''
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'volcan.py')).read(); exec(src[src.index('U = np.uint8'):src.index('repite(15')].replace('os.makedirs(O, exist_ok=True)', 'pass'))
def hojas(n, cols, filas, nombres, h, huecos=0, cal=80, lm=236):
    im = lee(n)
    for i, k in enumerate(nombres):
        if k: z = recorta(celda(im, i, cols, filas), huecos, lm); guarda(k, alto(z, h if isinstance(h, int) else h[i]), cal)
def abre(p, area=120, lm=240):
    """Los huecos blancos cerrados (asas, ruedas, anillas) pasan a ser papel de fuera: se unen al borde por dentro de `recorta` marcándolos aparte."""
    _, g, st, _ = cv2.connectedComponentsWithStats((p.min(2) > lm).astype(U), connectivity=4); bo = np.unique(np.r_[g[0], g[-1], g[:, 0], g[:, -1]]); return np.isin(g, [q for q in range(1, len(st)) if st[q, 4] > area and q not in bo])
_rec = recorta
def recorta(p, huecos=0, lim=236):
    z = _rec(p, huecos if huecos >= 0 else 0, lim)
    if huecos < 0:
        h = abre(p, -huecos); m = (cv2.dilate(h.astype(U), np.ones((5, 5), U)) * 255).astype(np.float32); m = cv2.GaussianBlur(m, (0, 0), .9); q = np.dstack([p.astype(np.float32), 255 - m]); claro = (p.min(2) > lim).astype(U); _, g, st, _ = cv2.connectedComponentsWithStats(claro, connectivity=4); bo = np.unique(np.r_[g[0], g[-1], g[:, 0], g[:, -1]]); a = (~np.isin(g, bo[bo > 0])).astype(U); n, g, st, _ = cv2.connectedComponentsWithStats(a); y, x = np.where(g == 1 + st[1:, 4].argmax()); z[..., 3] = np.minimum(z[..., 3], q[y.min():y.max() + 1, x.min():x.max() + 1, 3])
    return z
if SOLO in ('', 'fondos'):
    for n, nom, w in ((9, 'ciudad', 1280), (11, 'vias', 1280), (12, 'crater', 1280), (22, 'pastel', 1280), (24, 'taller', 1280), (26, 'recuerdo', 1152), (34, 'cielo-f', 1280)):
        a = lee(n); m = 44; a = a[m:-m, m:-m]
        if nom == 'vias': # la cuerda con nudo, fuera
            w_, h_ = a.shape[1] / 1280, a.shape[0] / 853; k = np.zeros(a.shape[:2], U); cv2.line(k, (int(330 * w_), int(62 * h_)), (int(331 * w_), int(305 * h_)), 255, int(24 * w_)); a = cv2.inpaint(a, k, 7, cv2.INPAINT_TELEA)
        guarda(nom, cv2.resize(a, (w, round(w * 2 / 3)), interpolation=cv2.INTER_AREA), 78)
    for i, n in enumerate((27, 28, 29, 30, 31)): a = lee(n); m = 44; guarda(f're-{i + 1}', cv2.resize(a[m:-m, m:-m], (1200, 800), interpolation=cv2.INTER_AREA), 76)
    guarda('puerta', alto(recorta(lee(10)), 900), 78)
if SOLO in ('', 'gente'):
    hojas(5, 3, 2, [f'sal-{i}' for i in range(1, 7)], 420); hojas(6, 3, 2, [f'sal-p{i}' for i in range(1, 7)], 190)
    hojas(3, 4, 2, ['bebe-alegre', 'bebe-miedo', 'bebe-tiembla', 'bebe-humo', 'bebe-achis', 'bebe-diente', 'bebe-risa', 'bebe-duerme'], [440, 440, 440, 440, 440, 440, 400, 300])
    im = lee(4)
    for i, k in ((1, 'bebe-junto'), (3, 'bebe-brinco'), (5, 'bebe-galletas')): guarda(k, alto(recorta(celda(im, i, 3, 2), 60), 460), 80)
if SOLO in ('', 'cosas'):
    hojas(18, 3, 2, [f'losa-{i}' for i in range(1, 7)], 250); hojas(20, 4, 2, ['drag', 'columna', 'rota', 'farolp', 'jarron', 'ollas', 'fuente', 'estandarte'], 380, -150)
    im = lee(21); hojas(21, 4, 2, ['viga', 'palanca', None, 'valla', 'rueda', 'carbon', 'cartel', None], 340, -90)
    for i, k in ((2, 'poste'), (7, 'ascuas')): # el farol lleva un halo pintado, y el cubo el hueco del asa
        c = celda(im, i, 4, 2); q = c.astype(int); z = recorta(np.where(((q.max(2) - q.min(2) < 75) & (q.min(2) > 168))[..., None], 255, c).astype(U) if k == 'poste' else np.where(((q.max(2) - q.min(2) < 95) & (q.min(2) > 150) & (np.arange(c.shape[0])[:, None] < c.shape[0] * .36))[..., None], 255, c).astype(U), -60); guarda(k, alto(z, 400), 80)
    hojas(23, 4, 3, ['masa', 'masa-p', 'rodillo', 'molde', 'gal-c', 'gal-d', 'gal-n', 'pepita', 'cuenco', 'bandeja', 'saco', None], [300, 300, 260, 320, 220, 220, 220, 90, 300, 260, 340, 0], -500, 82)
    hojas(25, 3, 2, ['fuelle', 'molde-e', 'cajam', 'far-e', 'far-p', 'far-g'], 360, -90)
    im = cv2.imread(os.path.join(D, '../reino-bahia/AJ-57.jpg'))
    if im is not None: guarda('casco', alto(recorta(im[:1024, :1024], -300), 320), 82)
    z = lee(36); w = z.shape[1]; guarda('joya-v', alto(recorta(z[:, :w // 2]), 300), 84)
if SOLO in ('', 'flores'):
    a, b = lee(32), lee(33)
    for i in range(6): # cerrada y abierta, en el mismo marco: se funden una en otra
        p, q = celda(a, i, 3, 2), celda(b, i, 3, 2); L = []
        for c in (p, q):
            z = np.zeros((*c.shape[:2], 4), np.float32); m = (c.min(2) > 236).astype(U); _, g, st, _ = cv2.connectedComponentsWithStats(m, connectivity=4); bo = np.unique(np.r_[g[0], g[-1], g[:, 0], g[:, -1]]); f = np.isin(g, bo[bo > 0]) | np.isin(g, [q_ for q_ in range(1, len(st)) if st[q_, 4] > 300]); al = cv2.GaussianBlur(cv2.erode((~f).astype(U), np.ones((3, 3), U)).astype(np.float32), (0, 0), .9)
            n_, g2, st2, _ = cv2.connectedComponentsWithStats((al > .5).astype(U)); al *= (g2 == 1 + st2[1:, 4].argmax()); z[..., :3] = cv2.inpaint(c, (al < .5).astype(U) & cv2.dilate((al > .5).astype(U), np.ones((9, 9), U)), 3, cv2.INPAINT_TELEA); z[..., 3] = al * 255; L.append(z)
        y, x = np.where((L[0][..., 3] > 8) | (L[1][..., 3] > 8)); s_ = np.s_[y.min():y.max() + 1, x.min():x.max() + 1]
        for z, k in zip(L, 'ca'): guarda(f'fl-{k}{i + 1}', alto(z[s_], 340), 80)
    hojas(35, 3, 2, ['fe-vuela', 'fe-pie', None, 'fe-frente', 'fe-sube', 'fe-duerme'], [460, 420, 0, 440, 460, 260], -60, 80, 226); guarda('fe-abajo', alto(recorta(lee('35bis')), 470), 80)
if M != '-' and SOLO in ('', 'mama'):
    for n, k, h, corta in (('abierta', 'mama-viene', 640, None), ('perfil', 'mama-perfil', 560, 'huesos'), ('ojo', 'mama-ojo', 560, None), ('mano', 'mama-mano', 460, 'mano')):
        a = cv2.imread(f'{M}/dr-{n}.png').astype(np.float32); H_, W_ = a.shape[:2]; fuera = np.clip((np.minimum(a[..., 0], a[..., 2]) - a[..., 1] - 60) / 120, 0, 1); al = 1 - fuera; al = cv2.erode(al, np.ones((3, 3))); al = cv2.GaussianBlur(al, (0, 0), .8)
        if corta == 'huesos': ala = np.zeros((H_, W_), U); cv2.fillPoly(ala, [np.array([(183, 497), (232, 484), (283, 490), (400, 506), (400, 900), (0, 900), (0, 598), (60, 560), (110, 529), (150, 509)])], 1); al[ala > 0] = 0 # el ala plegada, fuera
        if corta == 'mano': al[:, :int(W_ * .33)] = 0; al[:, int(W_ * .66):] = 0
        # acabado de acuarela y tinta: grano, menos brillo de plástico y una línea oscura alrededor
        c = cv2.bilateralFilter(a.astype(U), 9, 40, 9).astype(np.float32); c = np.where(c > 170, 170 + (c - 170) * .35, c); g = cv2.cvtColor(c.astype(U), cv2.COLOR_BGR2GRAY); e = np.clip(np.hypot(cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1)) / 320 - .25, 0, .8); c *= (1 - e)[..., None]; bo = al - cv2.erode(al, np.ones((7, 7))); c *= (1 - .85 * np.clip(bo, 0, 1))[..., None]
        c *= 1 + .10 * cv2.GaussianBlur(np.random.default_rng(3).normal(0, 1, (H_, W_)).astype(np.float32), (0, 0), 1.3)[..., None]; z = np.dstack([c, al * 255]); y, x = np.where(al > .05); guarda(k, alto(z[y.min():y.max() + 1, x.min():x.max() + 1], h), 82)
if SOLO in ('', 'estrellas'): # el fénix de estrellas, sin su cielo: lo que brilla
    a = lee(34).astype(np.float32); H_, W_ = a.shape[:2]; c = a[int(H_ * .035):int(H_ * .985), int(W_ * .06):int(W_ * .955)]; lu = c[..., 1] * .5 + c[..., 2] * .5; az_ = c[..., 0]; k = np.clip((lu - .62 * az_ - 34) / 70, 0, 1); k = np.maximum(k, cv2.GaussianBlur(k, (0, 0), 9) * .55); h, w = k.shape; yy, xx = np.mgrid[0:h, 0:w]; k *= np.clip((np.minimum.reduce([xx, yy, w - xx, h - yy])) / 30, 0, 1); k *= np.where(yy > h * .70, np.clip((xx - w * .07) / (w * .10), 0, 1) * np.clip((w * .80 - xx) / (w * .08), 0, 1), 1); guarda('fe-est', alto(np.dstack([c, k * 255]), 620), 80)
