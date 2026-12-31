"""El ogro revuelto (AO-18 y AO-19): seis animales en tres trozos (cabeza, barriga y patas) que casan entre sí: m-<animal>-<c|b|p>.
Las patas van detrás, la barriga encima (cortada por su propia curva) y la cabeza delante, con la melena o la trompa colgando. Caja: centro en x = 0 y pies en y = 0.
Uso: python3 tools/cuentos/gato_ogro.py <fotos-privadas/cuentos/gato> <cuentos/gato> [prueba.png]"""
import sys, json, cv2, numpy as np
from hojas import suave, U
D, O = sys.argv[1:3]; K = .8; T = (52, 36, 30)  # tinta
N = ['leon', 'pato', 'rana', 'elefante', 'cerdo', 'pulpo']; CX = [357, 1000, 1640, 351, 1000, 1649]
PANZA = [(132, 735, 816), (165, 775, 868), (136, 665, 738), (166, 730, 833), (184, 735, 860), (160, 735, 802)]  # medio ancho, dónde empieza la curva y dónde acaba
BRAZO = [(158, 832), (168, 852), (166, 790), (174, 800), (186, 790), (172, 762)]; CUELLO = [(100, 0), (58, 428), (128, 428), (0, 0), (124, 430), (106, 432)]; PIE = 1056
MELENA = [(100, 0), (640, 0), (640, 300), (590, 345), (565, 350), (562, 392), (575, 424), (545, 424), (520, 440), (502, 470), (508, 504), (486, 492), (468, 522), (453, 554), (445, 530), (430, 550), (420, 578), (410, 556), (386, 584), (368, 596), (354, 622), (342, 590), (322, 560), (306, 578), (290, 556), (270, 534), (256, 546), (248, 520), (238, 500), (220, 504), (214, 480), (196, 458), (190, 432), (152, 432), (163, 400), (150, 350), (100, 356)]
TROMPA = [[(193, 399), (215, 407), (236, 404), (236, 372), (256, 372), (252, 400), (238, 432), (206, 462), (212, 472), (240, 465), (264, 442), (284, 412), (292, 400), (298, 450), (307, 500), (318, 552), (338, 592), (368, 613), (400, 615), (430, 602), (446, 572), (470, 556), (472, 544), (458, 520), (443, 511), (430, 524), (424, 546), (404, 559), (393, 549), (389, 520), (393, 480), (399, 440), (409, 402), (418, 412), (438, 442), (464, 465), (492, 472), (496, 462), (474, 442), (460, 412), (448, 384), (470, 372), (470, 402), (490, 407), (512, 400), (700, 300), (700, 0), (0, 0), (0, 300)]]
F, yy, xx = [], *np.mgrid[:1125, :800]
for h in (18, 19):
    im = cv2.resize(cv2.imread(f'{D}/AO-{h}.jpg'), (2000, 1125), interpolation=cv2.INTER_AREA); s = (im.min(2) > 236).astype(U); _, g = cv2.connectedComponents(s, connectivity=4); b = np.unique(np.r_[g[0], g[-1]]); fuera = np.isin(g, b[b > 0]); n, g2, st, _ = cv2.connectedComponentsWithStats((~fuera).astype(U))
    for i in sorted(sorted(range(1, n), key=lambda q: -st[q, 4])[:3], key=lambda q: st[q, 0]):
        cx = CX[len(F)]; M = np.float32([[1, 0, 400 - cx], [0, 1, 0]]); a = (g2 == i).astype(U); hu, gg, sg, ce = cv2.connectedComponentsWithStats((im.min(2) > 240).astype(U) & a, connectivity=4)
        for q in range(1, hu):
            if sg[q, 4] > 60 and ce[q][1] > 560: a[cv2.dilate((gg == q).astype(U), np.ones((5, 5), U)) > 0] = 0  # los huecos de entre las patas y los brazos
        F.append([cv2.warpAffine(im, M, (800, 1125), borderValue=(255,) * 3), cv2.warpAffine(a, M, (800, 1125), flags=cv2.INTER_NEAREST)])
dx = np.abs(xx - 400); ref = np.median(F[0][0][640:700, 370:430].reshape(-1, 3), 0); lab = lambda c: cv2.cvtColor(np.float32([[c]]) / 255, cv2.COLOR_BGR2LAB)[0, 0]; dentro = lambda p, c: cv2.fillPoly(np.zeros((1125, 800), U), [np.int32([(x + 400 - c, y) for x, y in p])], 1)
def panza(i): w, y0, y1 = PANZA[i]; return y0 + (y1 - y0) * np.sqrt(np.clip(1 - (dx / w) ** 2, 0, 1))
def tinta(im, m, donde, g=11):  # el corte, con su línea
    b = m & (1 - cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (g, g)))) & donde.astype(U); b = cv2.GaussianBlur(b.astype(np.float32), (0, 0), .8)[..., None]; return np.clip(im * (1 - b) + np.float32(T) * b, 0, 255).astype(U)
def tapa(im, m):  # el pecho que tapaban la melena o la trompa: el color de alrededor, muy suave, con un poco de pincel
    p = cv2.resize(im, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA); q = cv2.resize(cv2.dilate(m, np.ones((41, 41), U)), None, fx=.25, fy=.25, interpolation=cv2.INTER_NEAREST); r = cv2.inpaint(p, q, 9, cv2.INPAINT_TELEA); r = cv2.GaussianBlur(r, (0, 0), 7); r = cv2.resize(r, (800, 1125), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    z = np.random.default_rng(4).normal(0, 1, (1125, 800)).astype(np.float32); r += (cv2.GaussianBlur(z, (0, 0), 9, sigmaY=22) * 60)[..., None]; k = cv2.GaussianBlur(cv2.dilate(m, np.ones((27, 27), U)).astype(np.float32), (0, 0), 6)[..., None]; return np.clip(im * (1 - k) + r * k, 0, 255).astype(U)
f = f'{O}/cajas-2.json'; cajas = json.load(open(f)); P = {}
def guarda(q, im, m):
    z = suave(im, m); y, x = np.where(z[..., 3] > .02); y0, y1, x0, x1 = y.min(), y.max() + 1, x.min(), x.max() + 1; z = cv2.resize(z[y0:y1, x0:x1], None, fx=K, fy=K, interpolation=cv2.INTER_AREA); P[q] = (z, round((x0 - 400) * K), round((y0 - PIE) * K)); cajas['m-' + q] = [P[q][1], P[q][2], P[q][1] + z.shape[1], P[q][2] + z.shape[0]]
    z = z.copy(); z[..., :3] *= 255 / np.maximum(z[..., 3:], 1e-3); z[..., 3] *= 255; cv2.imwrite(f'{O}/m-{q}.webp', np.clip(z, 0, 255).astype(U), [cv2.IMWRITE_WEBP_QUALITY, 84])
for i, (n, (im, a)) in enumerate(zip(N, F)):
    L = cv2.cvtColor(im.astype(np.float32) / 255, cv2.COLOR_BGR2LAB); m = np.median(L[620:700, 370:430].reshape(-1, 3), 0); gris = np.exp(-((L[..., 1] - m[1]) ** 2 + (L[..., 2] - m[2]) ** 2) / 260)[..., None]; L[..., 1:] += (lab(ref)[1:] - m[1:]) * gris; im = np.clip(cv2.cvtColor(L, cv2.COLOR_LAB2BGR) * 255, 0, 255).astype(U)
    for x, y in {'cerdo': [(883, 564), (1116, 564)], 'elefante': [(245, 553)]}.get(n, []): q = np.zeros_like(a); cv2.ellipse(q, (x + 400 - CX[i], y), (17, 13), 0, 0, 360, 1, -1); im = cv2.inpaint(im, q, 5, cv2.INPAINT_TELEA)
    Hh, Sa, V = [c.astype(int) for c in cv2.split(cv2.cvtColor(im, cv2.COLOR_BGR2HSV))]; r, y1 = CUELLO[i]
    if n == 'leon': c = dentro(MELENA, CX[i]); mor = cv2.morphologyEx(((im[..., 2].astype(int) - im[..., 1] > 10)).astype(U), cv2.MORPH_CLOSE, np.ones((21, 21), U)); cv2.ellipse(mor, (400, 320), (112, 130), 0, 0, 360, 1, -1); cab = a & c & (mor | (yy < 250).astype(U))
    elif n == 'elefante': cab = a & dentro(TROMPA[0], CX[i])
    else: cab = a & (yy < y1 - 30 * np.clip(dx / r, 0, 1.6) ** 2).astype(U); 
    if n == 'pato': cab = a & ((yy < 400) | (yy < y1 - 22 * (dx / r) ** 2)).astype(U)
    w, y0, _ = PANZA[i]; lb, yb = BRAZO[i]; brazo = (dx > lb) & (yy < yb); cuello = 404 + 26 * np.clip(dx / 120, 0, 3) ** 2; base = im
    cu = a.copy()
    if n in ('leon', 'elefante'): falta = cab & (yy > 380).astype(U); base = tapa(im, falta); hombro = dentro([(200, 470), (225, 432), (270, 412), (357, 404), (444, 412), (490, 432), (514, 470)], 357); cu |= hombro
    cu &= (((yy < panza(i)) & (dx < w + 40)) | brazo | (yy < y0)).astype(U) & (yy > cuello).astype(U)
    if n == 'leon': cu &= 1 - ((dentro([(140, 380), (215, 380), (200, 440), (180, 436), (140, 436)], 357) | dentro([(500, 380), (580, 380), (580, 432), (540, 436), (514, 440)], 357)))
    _, g, st, _ = cv2.connectedComponentsWithStats(cu); cu = (g == 1 + st[1:, 4].argmax()).astype(U)
    guarda(n + '-b', tinta(base, cu, ((yy > y0 - 6) & (dx < w + 12)) | ((yy < 470) & (yy < cuello + 14)) | ((n in ('leon', 'elefante')) & (yy < 440))), cu)
    pa = a & (yy > 690 + 80 * np.clip(dx / 165, 0, 1) ** 2.4).astype(U) & ((yy > yb) | (dx < lb)).astype(U); _, g, st, _ = cv2.connectedComponentsWithStats(pa); pa = np.isin(g, 1 + np.where(st[1:, 4] > 3000)[0]).astype(U); guarda(n + '-p', tinta(im, pa, yy < 800), pa)
    _, g, st, _ = cv2.connectedComponentsWithStats(cab); cab = (g == 1 + st[1:, 4].argmax()).astype(U); guarda(n + '-c', tinta(im, cab, (yy > 385) & (n not in ('leon', 'elefante'))), cab)
json.dump(cajas, open(f, 'w'), separators=(',', ':'))
if len(sys.argv) > 3:
    C = [(0, 1, 1), (1, 0, 5), (3, 2, 1), (2, 4, 0), (4, 5, 2), (5, 3, 1), (1, 4, 3), (0, 5, 4), (2, 0, 1), (4, 3, 5), (1, 2, 0), (5, 1, 2)]; R = np.full((1720, 2640, 3), (170, 215, 190), np.float32)
    for k, t in enumerate(C):
        for i, p in ((t[2], 'p'), (t[1], 'b'), (t[0], 'c')): z, x, y = P[f'{N[i]}-{p}']; X, Y = k % 6 * 440 + 220, k // 6 * 860 + 840; x, y, z = int(X + x * .8), int(Y + y * .8), cv2.resize(z, None, fx=.8, fy=.8, interpolation=cv2.INTER_AREA); r = R[y:y + z.shape[0], max(0, x):x + z.shape[1]]; z = z[:r.shape[0], -r.shape[1]:]; r[:] = r * (1 - z[..., 3:]) + z[..., :3] * 255
    cv2.imwrite(sys.argv[3], R)
