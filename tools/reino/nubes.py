"""Los dibujos de la subida a las Nubes (orden AS, tandas 1 a 4). Uso: python3 tools/reino/nubes.py <hojas> <dibujos/nubes> <carpeta privada de ella>
Lo de ella (AS-14) solo se guarda en la carpeta privada. Deja también nubes.json: dónde están los cinco huecos del farol y cuánto mide de ancho a cada altura."""
import sys, os, json, cv2, numpy as np
D, O, EL = sys.argv[1:4]; os.makedirs(O, exist_ok=True); os.makedirs(EL, exist_ok=True); AQ = os.path.dirname(os.path.abspath(__file__)); U = np.uint8; MED = {}
lee = lambda n: cv2.imread(f'{D}/AS-{n}.jpg')
def guarda(n, z, q=80, d=None): z = np.clip(z, 0, 255).astype(U); cv2.imwrite(f'{d or O}/{n}.webp', z, [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, z.shape[1], z.shape[0], end=' · ')
def alto(z, h): k = min(1, h / z.shape[0]); return cv2.resize(z, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
def recorta(im, lim=238, hueco=150, salva=()):
    """Toda la hoja sin papel: lo blanco que toca el borde y los huecos blancos cerrados de más de `hueco` px. `salva`: zonas (x0, y0, x1, y1, de 0 a 1) donde lo blanco es del dibujo."""
    c = (im.min(2) > lim).astype(U); _, g, st, ce = cv2.connectedComponentsWithStats(c, connectivity=4); bo = np.unique(np.r_[g[0], g[-1], g[:, 0], g[:, -1]]); f = np.isin(g, bo[bo > 0]); h, w = c.shape
    f |= np.isin(g, [q for q in range(1, len(st)) if st[q, 4] > hueco and not any(a < ce[q][0] / w < d and b < ce[q][1] / h < e for a, b, d, e in salva)])
    a = cv2.erode((~f).astype(U), np.ones((3, 3), U)); al = cv2.GaussianBlur(a.astype(np.float32), (0, 0), .9); b = (al > .5).astype(U)
    col = cv2.inpaint(im, cv2.dilate(1 - b, np.ones((3, 3), U)) & cv2.dilate(b, np.ones((9, 9), U)), 3, cv2.INPAINT_TELEA); return np.dstack([col.astype(np.float32), al * 255])
def celda(z, i, c, r, ca=None):
    """El dibujo de la casilla `i` de una hoja de c × r: las piezas cuyo centro cae dentro (sin motas)."""
    h, w = z.shape[:2]; m, g, st, ce = cv2.connectedComponentsWithStats((z[..., 3] > 60).astype(U)); x, y = i % c, i // c; k = [q for q in range(1, m) if st[q, 4] > 260 and x <= ce[q][0] / w * c < x + 1 and y <= ce[q][1] / h * r < y + 1]; big = max(st[q, 4] for q in k); k = [q for q in k if st[q, 4] > big * .02]
    a = cv2.dilate(np.isin(g, k).astype(U), np.ones((5, 5), U)); t = z.copy(); t[..., 3] *= a; yy, xx = np.where(a); s = np.s_[max(0, yy.min()):yy.max() + 1, max(0, xx.min()):xx.max() + 1]; return (t, s) if ca else t[s]
def funde(z, lado, n):
    k = np.linspace(0, 1, n); yy, xx = np.where(z[..., 3] > 60)
    if lado == 'ab': y = yy.max(); z[y - n + 1:y + 1, :, 3] *= k[::-1][:, None]; z[y + 1:, :, 3] = 0
    if lado == 'ar': y = yy.min(); z[y:y + n, :, 3] *= k[:, None]; z[:y, :, 3] = 0
    return z
def lamina(n, im, borde=30, w=1280, q=80): h, W = im.shape[:2]; b = int(borde * W / 2496); im = im[b:h - b, b:W - b]; guarda(n, cv2.resize(im, (w, round(w * 2 / 3)), interpolation=cv2.INTER_AREA), q)

# --- El farol gigante: apagado, encendido y quemado, en el mismo marco. El papel, aparte del aro con sus cuerdas y de la cesta
z = recorta(lee(12), 238, 400); T = [celda(z, i, 3, 1, 1) for i in range(3)]; y0 = min(s[0].start for _, s in T); y1 = max(s[0].stop for _, s in T); an = max(s[1].stop - s[1].start for _, s in T); F = []
for t, s in T: cx = (s[1].start + s[1].stop) // 2; F.append(t[y0:y1, max(0, cx - an // 2 - 4):cx + an // 2 + 4])
h = y1 - y0; AR, CU = int(h * .687), int(h * .842); print('farol', F[0].shape, AR, CU)  # dónde empieza el aro de madera y dónde la boca de la cesta
K = 900 / h; FH = [alto(f[:int(h * .765)], 689) for f in F]
for n, f in zip(('farol-a', 'farol-l', 'farol-q'), FH): guarda(n, f, 82)
guarda('farol-c', alto(F[1][AR:int(h * .90)], 300), 82); b = F[1][CU:].copy(); guarda('cesta', alto(b, 220), 84)
al = F[1][:int(h * .765), :, 3] > 128; w = al.shape[1]; n = 64; L = []
for i in range(n + 1): r = np.where(al[min(al.shape[0] - 1, int(i / n * (al.shape[0] - 1)))])[0]; L.append([round((r.min()) / w, 4), round((r.max()) / w, 4)] if len(r) else [.5, .5])
MED['farol'] = {'lados': L, 'aro': round(AR / h, 4), 'cesta': round(CU / h, 4), 'papel': .765, 'ancho': round(w / h, 4)}
g = F[0][..., :3].mean(2); osc = cv2.morphologyEx(((g < 105) & (F[0][..., 3] > 200)).astype(U), cv2.MORPH_OPEN, np.ones((9, 9), U)); osc[:int(h * .1)] = 0; osc[int(h * .62):] = 0; m, gg, st, ce = cv2.connectedComponentsWithStats(osc); q = sorted([i for i in range(1, m)], key=lambda i: -st[i, 4])[:5]
MED['huecos'] = [[round(float(v), 4) for v in ((st[i, 0] + st[i, 2] / 2) / w, (st[i, 1] + st[i, 3] / 2) / h, st[i, 2] / w, st[i, 3] / h)] for i in q]; print('\nhuecos', MED['huecos'])
# --- Lo de coser
z = recorta(lee(13), 236, 500)
def gris(t):  # los parches, en gris claro: el juego les pone el color que toca
    g = t[..., :3].mean(2); m = g[t[..., 3] > 200]; g = np.clip((g - np.percentile(m, 50)) * .9 + 212, 60, 255); t[..., :3] = g[..., None]; return t
for i, (n, a) in enumerate((('p-tri', 300), ('p-rom', 300), ('p-cir', 300), ('p-est', 300), ('p-lun', 300), ('p-cua', 300), ('p-ova', 300), ('aguja', 300), ('ovillo', 240), ('tijera', 260), ('farolp-e', 280), ('farolp-a', 280))): c = celda(z, i, 4, 3); guarda(n, alto(gris(c) if n[0] == 'p' else c, a), 80)
z = recorta(lee(35), 238, 200); guarda('tiz-farol', alto(celda(z, 3, 4, 2), 420), 80); guarda('tiz-triste', alto(celda(z, 4, 4, 2), 260), 80)
# --- Ella, en la cesta (privada)
im = lee(14); z = recorta(im, 240, 500)
for i in range(6):
    t = celda(z, i, 3, 2)
    if i == 3:  # los ojos, marrones como en las demás
        H = cv2.cvtColor(np.clip(t[..., :3], 0, 255).astype(U), cv2.COLOR_BGR2HSV).astype(int); hh, ww = t.shape[:2]; yy, xx = np.mgrid[:hh, :ww]; zona = (yy > hh * .25) & (yy < hh * .55) & (xx > ww * .3) & (xx < ww * .65); m = zona & (H[..., 0] > 24) & (H[..., 0] < 95) & (H[..., 1] > 40) & (H[..., 2] < 190); m = cv2.GaussianBlur(cv2.dilate(m.astype(U), np.ones((3, 3), U)).astype(np.float32), (0, 0), 1)[..., None]; v = H[..., 2:3] / 255.; t[..., :3] = t[..., :3] * (1 - m) + np.dstack([v * 60, v * 105, v * 165]) * m
    guarda(f'ella-c{i + 1}', alto(funde(t, 'ab', 46) if i > 1 else t, 480), 82, EL)
# --- El bebé, sin casco
z = recorta(lee(15), 234, 260, ((0, 0, 1, .22), (0, .5, 1, .72))) ; z2 = recorta(lee(15), 214, 260)
for i, n in enumerate(('achis2', 'coge', 'sopla2', 'tapa', 'oh', 'lado', 'farol', 'adios')):
    t = celda(z, i, 4, 2)
    if n == 'farol':  # el halo pintado alrededor del farolillo, fuera
        hh, ww = t.shape[:2]; c = t[..., :3]; hal = (c.min(2) > 176) & (c.max(2) > 236); hal[:, :int(ww * .70)] = 0; _, g, st, ce = cv2.connectedComponentsWithStats(hal.astype(U), connectivity=4); fue = cv2.dilate((t[..., 3] < 30).astype(U), np.ones((5, 5), U)); tocan = [k for k in np.unique(g[(fue > 0) & (g > 0)])]; a = cv2.GaussianBlur((~np.isin(g, tocan)).astype(np.float32), (0, 0), .8); t[..., 3] *= a
    guarda(f'bebe-{n}', alto(t, 430), 80)
# --- Las islas y lo que cuelga
z = recorta(lee(16), 236, 70)
for i in range(6): guarda(f'isla-{i + 1}', alto(celda(z, i, 3, 2), 600), 78)
z = recorta(lee(17), 237, 260); h, w = z.shape[:2]
for i in range(3):
    (a, s), (b, r) = celda(z, i, 3, 3, 1), celda(z, i + 3, 3, 3, 1); H, W_ = max(s[0].stop - s[0].start, r[0].stop - r[0].start), max(s[1].stop - s[1].start, r[1].stop - r[1].start); dy, dx = r[0].start - s[0].start, r[1].start - s[1].start
    for n, t, o in (('', a, (s[0].start, s[1].start)), ('a', b, (s[0].start + round(h / 3), s[1].start))):
        if n: A_ = cv2.resize(a[s][..., 3], None, fx=1, fy=1); B_ = b[r][..., 3]; o = (r[0].start, r[1].start)
        guarda(f'rac-{i + 1}{n}', alto(t[o[0]:o[0] + H, o[1]:o[1] + W_], 430), 80)
guarda('cadena', alto(funde(celda(z, 6, 3, 3), 'ar', 20), 520), 78); guarda('raiz', alto(funde(celda(z, 7, 3, 3), 'ar', 30), 520), 78); guarda('pajaro', alto(celda(z, 8, 3, 3), 230), 80)
# --- Láminas
lamina('reino-a', lee(18), 40); lamina('reino-b', lee('18bis'), 40); lamina('abrazo', lee(19), 20); lamina('puertac', lee(21), 20); lamina('castillo-l', lee(1), 20)
# --- La escalera: los trozos y la piedra enderezada, que se repite en los escalones de verdad
im = lee(20); z = recorta(im, 238, 200)
for i, n in enumerate(('esc-3', 'esc-m', 'esc-g', 'esc-p', 'baranda', 'rellano')): guarda(n, alto(celda(z, i, 3, 2), 480), 78)
P = np.float32([(1770, 1168), (2064, 1034), (2385, 1146), (2112, 1338)]); N = 512; t = cv2.warpPerspective(im, cv2.getPerspectiveTransform(P, np.float32([[0, 0], [N, 0], [N, N], [0, N]])), (N, N), flags=cv2.INTER_AREA).astype(np.float32); ba = cv2.GaussianBlur(t, (0, 0), 90, borderType=cv2.BORDER_REFLECT); t = t / ba * ba.mean((0, 1)); guarda('losas', t, 80)
# --- El castillo recortado, para verlo de lejos desde cualquier sitio
im = lee(1); c = cv2.resize(im, (1248, 832), interpolation=cv2.INTER_AREA); POL = np.int32([(286, 432), (318, 330), (340, 250), (366, 170), (397, 120), (430, 190), (500, 130), (528, 40), (552, 20), (580, 60), (600, 130), (650, 90), (672, 90), (700, 140), (765, 90), (798, 30), (830, 100), (860, 170), (892, 150), (912, 180), (915, 320), (965, 335), (975, 440), (950, 530), (900, 540), (880, 830), (790, 830), (770, 700), (660, 790), (600, 780), (540, 720), (420, 700), (380, 560), (300, 500)])
m = np.full(c.shape[:2], cv2.GC_BGD, U); cv2.fillPoly(m, [POL], cv2.GC_PR_FGD); den = np.zeros(c.shape[:2], U); cv2.fillPoly(den, [POL], 1); m[cv2.dilate(den, np.ones((31, 31), U)) * (1 - den) > 0] = cv2.GC_PR_BGD; m[cv2.erode(den, np.ones((150, 150), U)) > 0] = cv2.GC_FGD
cv2.fillPoly(m, [np.int32([(790, 462), (868, 462), (884, 520), (874, 560), (872, 735), (800, 735)])], cv2.GC_FGD)
bg, fg = np.zeros((1, 65)), np.zeros((1, 65)); cv2.grabCut(c, m, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK); a = ((m == 1) | (m == 3)).astype(U); _, g, st, _ = cv2.connectedComponentsWithStats(a); a = (g == 1 + st[1:, 4].argmax()).astype(U); a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, np.ones((5, 5), U)); co = np.zeros_like(a); cv2.fillPoly(co, [np.int32([(300, 330), (340, 330), (346, 292), (354, 320), (358, 268), (357, 262), (364, 238), (362, 222), (366, 214), (370, 225), (373, 240), (391, 190), (390, 165), (393, 165), (394, 190), (412, 238), (425, 262), (422, 285), (436, 285), (440, 262), (466, 203), (482, 207), (481, 195), (486, 183), (491, 195), (490, 210), (513, 216), (508, 168), (501, 167), (512, 140), (505, 130), (505, 112), (503, 110), (513, 76), (522, 108), (521, 120), (532, 95), (547, 50), (548, 28), (550, 50), (566, 95), (570, 98), (575, 120), (597, 167), (590, 172), (588, 218), (610, 220), (609, 195), (615, 182), (621, 195), (622, 222), (635, 224), (637, 207), (634, 205), (653, 140), (655, 125), (657, 140), (677, 210), (672, 212), (672, 245), (690, 236), (708, 232), (710, 222), (708, 203), (703, 202), (737, 118), (738, 84), (740, 118), (756, 172), (759, 155), (764, 140), (769, 155), (767, 172), (760, 182), (775, 203), (770, 204), (768, 236), (764, 240), (765, 262), (778, 256), (782, 245), (784, 230), (788, 245), (789, 255), (806, 252), (805, 222), (821, 222), (820, 250), (840, 247), (857, 290), (870, 300), (872, 295), (890, 243), (889, 222), (892, 222), (893, 243), (910, 290), (905, 300), (905, 330)])], 1); a[:318] = co[:318]  # las torres, a mano: sus tejados son del azul del cielo
al = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 1); yy, xx = np.where(al > .1); al[790:] *= np.linspace(1, 0, 42)[:, None]; guarda('castillo', np.dstack([c, al * 255])[yy.min():yy.max() + 1, xx.min():xx.max() + 1], 82)
# --- El cielo de alrededor: las estrellas de la Bahía arriba y el mar de nubes del cráter en el horizonte, hundiéndose en azul
ci = cv2.imread(AQ + '/dibujos/bahia/cielo.webp').astype(np.float32); cr = cv2.imread(AQ + '/dibujos/volcan/crater.webp').astype(np.float32); W_, H_ = 1280, 853; y = np.linspace(0, 1, H_)[:, None, None]; su = lambda a, b, v: (lambda q: q * q * (3 - 2 * q))(np.clip((v - a) / (b - a), 0, 1))
arr = cv2.resize(ci[:820], (W_, int(H_ * .62))); t = np.zeros((H_, W_, 3), np.float32); t[:arr.shape[0]] = arr; t[arr.shape[0]:] = arr[-1:].mean(1, keepdims=True); a19 = lee(19).astype(np.float32); nu = a19[852:1128, 24:930]; nu = np.concatenate([nu, nu[:, ::-1]], 1); nu = cv2.resize(nu, (W_, int(H_ * .25)), interpolation=cv2.INTER_AREA); e = np.zeros_like(t); yn = int(H_ * .475); e[yn:yn + nu.shape[0]] = nu; e[yn + nu.shape[0]:] = nu[-6:].mean((0, 1)); k = su(.475, .515, y); t = t * (1 - k) + e * k
ab = np.array([92, 58, 44], np.float32); t = t * (1 - su(.66, .95, y) * .85) + ab * su(.66, .95, y) * .85; t *= np.array([1.04, .96, .88])
# El mar de nubes sigue hacia abajo: otra franja de sí mismo, más grande, corrida y más oscura cuanto más abajo; y un banco de nubes encima del centro, donde se notaba el espejo
H_, W_ = t.shape[:2]; y0, y1 = int(.495 * H_), int(.715 * H_); mar = t[y0:y1]
def pega(im, x, y, borde_):  # bordes difuminados
    h, w = im.shape[:2]; m = np.minimum(su(0, borde_, np.minimum(np.arange(w), w - 1 - np.arange(w)))[None, :], su(0, borde_, np.minimum(np.arange(h), h - 1 - np.arange(h)))[:, None])[..., None]; z = t[y:y + h, x:x + w]; m = m[:z.shape[0], :z.shape[1]]; z[:] = z * (1 - m) + im[:z.shape[0], :z.shape[1]] * m
for e, yy, osc, des in [(1.5, .665, .86, .31), (2.3, .80, .62, .62)]:
    g = cv2.resize(np.roll(mar, int(des * W_), 1)[:, :int(W_ / e) + 1], None, fx=e, fy=e, interpolation=cv2.INTER_CUBIC)[:, :W_] * osc * np.array([1.10, .98, .86]); y_ = int(yy * H_); h = min(H_ - y_, len(g)); m = su(0, 46, np.arange(h))[:, None, None]; t[y_:y_ + h] = t[y_:y_ + h] * (1 - m) + g[:h] * m; t[y_ + h:] = t[y_ + h - 1].mean(0)
b = t[int(.53 * H_):int(.70 * H_), 0:int(.27 * W_)].copy(); pega(cv2.resize(b, None, fx=1.35, fy=1.35), int(.37 * W_), int(.545 * H_), 60)
guarda('cielo-n', np.clip(t, 0, 255), 84)
# --- Nubes pintadas, sacadas de las láminas: el borde se deshace (más por abajo). `bola-1…3` = copos sueltos, para modelar las nubes de plastilina
def nube(im, n, P, ancho, f=(26, 90)):
    m = np.zeros(im.shape[:2], U); cv2.fillPoly(m, [np.int32(cv2.approxPolyDP(np.int32(P), 1, True))], 1); m = (cv2.GaussianBlur(m.astype(np.float32), (0, 0), 16) > .5).astype(U); m[:, :3] = m[:, -3:] = 0; d = cv2.distanceTransform(m, cv2.DIST_L2, 5); yy, xx = np.where(m); y0, y1, x0, x1 = yy.min(), yy.max() + 1, xx.min(), xx.max() + 1; q = np.linspace(0, 1, y1 - y0)[:, None]; a = su(0, 1, d[y0:y1, x0:x1] / (f[0] + (f[1] - f[0]) * q)); z = im[y0:y1, x0:x1]; k = ancho / (x1 - x0); guarda(n, cv2.resize(np.dstack([z, a * 255]), None, fx=k, fy=k, interpolation=cv2.INTER_AREA), 80)
a1 = lee(1).astype(np.float32); s19 = lambda l: [(x * 2.438, y * 2.438 + 640) for x, y in l]
nube(a19, 'nube-1', s19([(0, 75), (20, 62), (50, 57), (75, 50), (105, 62), (120, 85), (150, 92), (165, 88), (190, 88), (215, 100), (245, 108), (238, 120), (190, 125), (165, 130), (175, 145), (140, 160), (100, 200), (60, 185), (0, 200)]), 520)
nube(a1, 'nube-2', [(x * 2.381 + 1750, y * 2.381 + 300) for x, y in [(145, 260), (160, 240), (185, 225), (210, 215), (235, 200), (265, 192), (300, 185), (312, 190), (312, 330), (240, 330), (205, 312), (190, 305), (160, 310), (130, 300), (128, 275)]], 460, (95, 130))
nube(a1, 'nube-3', [(x * 1.823, y * 1.819 + 900) for x, y in [(5, 110), (40, 95), (65, 80), (95, 84), (118, 105), (135, 150), (150, 190), (120, 215), (60, 225), (10, 215)]], 420, (40, 90))
for i, (x, y, r) in enumerate(((68, 82, 30), (28, 90, 27), (190, 104, 15))):
    X, Y, R = x * 2.438, y * 2.438 + 640, r * 2.438; X = max(X, R); q = cv2.resize(a19[int(Y - R):int(Y + R), int(X - R):int(X + R)], (160, 160), interpolation=cv2.INTER_CUBIC); yy, xx = np.mgrid[:160, :160] / 79.5 - 1; an = np.arctan2(yy, xx); rr = np.hypot(xx, yy) + .05 * np.sin(an * 5 + i) + .03 * np.sin(an * 9 + 2 * i); q = q * (1.25 - .42 * su(-.6, 1, yy)[..., None]) ; guarda(f'bola-{i + 1}', np.dstack([q, su(.95, .62, rr) * 255]), 84)
json.dump(MED, open(O + '/nubes.json', 'w')); print()
