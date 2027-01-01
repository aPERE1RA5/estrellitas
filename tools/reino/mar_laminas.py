"""Láminas AK-17…25 (faro, Tinta, Penumbra en la barca, el volcán y el nido).
Uso: python3 mar_laminas.py <hojas AK> <dibujos/mar> <dibujos/volcan> [solo qué]"""
import sys, cv2, numpy as np
from PIL import Image, ImageFilter
H, MAR, VOL = sys.argv[1:4]; SOLO = sys.argv[4] if len(sys.argv) > 4 else ''
hoja = lambda n: np.asarray(Image.open(f'{H}/AK-{n}.jpg').convert('RGB'))
def guarda(rgb, al, f, tam, q=84):
    im = Image.fromarray(rgb) if al is None else Image.fromarray(np.dstack([rgb, al]).astype('uint8'), 'RGBA')
    if al is None: im = im.resize(tam, Image.LANCZOS)
    else:  # reducir con el color multiplicado, para que no salga borde claro
        a = np.asarray(im, 'float32'); a[..., :3] *= a[..., 3:] / 255; a = cv2.resize(a, tam, interpolation=cv2.INTER_AREA); a[..., :3] /= np.maximum(a[..., 3:] / 255, 1e-3); im = Image.fromarray(np.clip(a, 0, 255).astype('uint8'), 'RGBA')
    im.save(f, quality=q, method=6); print(f, im.size)
def papel(rgb, t=14):
    """Quita el papel blanco desde fuera y los huecos blancos grandes de dentro (asas)."""
    d = (255 - rgb.min(2)).astype('uint8'); claro = (d < t).astype('uint8'); n, m, st, _ = cv2.connectedComponentsWithStats(claro, connectivity=4); al = np.full(d.shape, 255, 'uint8'); h, w = d.shape
    for i in range(1, n):
        x, y, a, b, s = st[i]
        if x == 0 or y == 0 or x + a == w or y + b == h: al[m == i] = 0
    return al, m, st
def suave(al, r=1): return cv2.GaussianBlur(cv2.erode(al, np.ones((3, 3), 'uint8'), iterations=r), (3, 3), 0)

if SOLO in ('', 'faro'):
    for n, f, t in ((17, 'faro-d', (1536, 1024)), (18, 'faro-l', (1280, 853))): guarda(hoja(n), None, f'{MAR}/{f}.webp', t, 84)
    # el hueco de la punta del faro: por ahí se ve pasar a los peces (0 = pared o mueble, 255 = mar)
    im = hoja(17).astype('int32'); h, w = im.shape[:2]; k = w / 2000; r, g, b = im[..., 0], im[..., 1], im[..., 2]
    el = np.zeros((h, w), 'uint8'); cv2.ellipse(el, (int(1222 * k), int(500 * k)), (int(372 * k), int(352 * k)), 0, 0, 360, 255, -1); el[int(715 * k):] = 0
    tapa = np.zeros((h, w), 'uint8'); cv2.fillPoly(tapa, [(np.array([[1030, 470], [1130, 424], [1240, 470], [1285, 560], [1300, 600], [1285, 650], [1240, 715], [1240, 730], [1020, 730], [1020, 715], [975, 640], [966, 597], [985, 540]]) * k).astype('int32')], 255)
    cv2.fillPoly(tapa, [(np.array([[1368, 575], [1395, 565], [1440, 655], [1425, 668], [1460, 730], [1350, 730], [1395, 630]]) * k).astype('int32')], 255)
    guarda(np.zeros_like(hoja(17)), cv2.GaussianBlur(cv2.bitwise_and(el, 255 - tapa), (5, 5), 0), f'{MAR}/faro-h.webp', (512, 341), 80)
if SOLO in ('', 'tinta'):
    # 16 dibujos en una lámina de 4 × 4, todos con el mismo suelo, el mismo eje y el mismo tamaño
    N = 256; A = np.zeros((N * 4, N * 4, 4), 'float32'); ej = {}
    for hj, n0 in ((19, 0), (20, 8)):
        rgb = hoja(hj); h, w = rgb.shape[:2]; al, m, st = papel(rgb)
        for i in range(1, len(st)):  # asas: blanco cerrado, grande y liso
            x, y, a, b, s = st[i]; u, v = (x + a / 2) / w * 2000, (y + b / 2) / h * 1000
            if s / w / h * 2e6 > 90 and al[m == i].max() > 0:
                zona = rgb[m == i]
                if zona[:, 2].mean() > 248.8 and zona.mean() > 249: al[m == i] = 0
        nc, mc, sc, _ = cv2.connectedComponentsWithStats((al > 0).astype('uint8'))
        for i in range(8):
            fx, fy = i % 4, i // 4; C = [j for j in range(1, nc) if sc[j][4] > 3000 * (w / 2000) ** 2 and int((sc[j][0] + sc[j][2] / 2) / w * 4) == fx and int((sc[j][1] + sc[j][3] / 2) / h * 2) == fy]; M = np.isin(mc, C)
            ys, xs = np.nonzero(M); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; e = (N - 8) / (425 * w / 2000); tr = np.dstack([rgb[y0:y1, x0:x1], suave(np.where(M[y0:y1, x0:x1], 255, 0).astype('uint8'))]).astype('float32'); tr[..., :3] *= tr[..., 3:] / 255
            tr = cv2.resize(tr, (round((x1 - x0) * e), round((y1 - y0) * e)), interpolation=cv2.INTER_AREA); c = n0 + i; ox = c % 4 * N + (N - tr.shape[1]) // 2; oy = (c // 4 + 1) * N - 4 - tr.shape[0]; A[oy:oy + tr.shape[0], ox:ox + tr.shape[1]] = tr
    A[..., :3] /= np.maximum(A[..., 3:] / 255, 1e-3); Image.fromarray(np.clip(A, 0, 255).astype('uint8'), 'RGBA').save(f'{MAR}/tinta.webp', quality=86, method=6)
if SOLO in ('', 'barca'):
    a, b = hoja(21), hoja(22); k = a.shape[1] / 2000
    # el farolillo que cuelga sale de la diferencia entre las dos láminas, y debajo queda la lámina sin él
    x0, x1, y0, y1 = [int(q * k) for q in (1185, 1315, 965, 1205)]; A, B = a[y0:y1, x0:x1].astype('int32'), b[y0:y1, x0:x1].astype('int32')
    m = np.full(A.shape[:2], cv2.GC_PR_BGD, 'uint8'); d = np.abs(A - B).max(2); m[d > 34] = cv2.GC_PR_FGD; hh, ww = m.shape; yy, xx = np.mgrid[0:hh, 0:ww]; u, v = xx / k + 1185, yy / k + 965; fuera = (np.abs(u - 1250) > 54) | (v > 1192) | ((v < 1040) & (np.abs(u - 1254) > 46)); m[fuera] = cv2.GC_BGD; m[(np.abs(u - 1250) < 30) & (v > 1020) & (v < 1180)] = cv2.GC_FGD
    cv2.grabCut(a[y0:y1, x0:x1][..., ::-1].copy(), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); al = np.where((m == 1) | (m == 3), 255, 0).astype('uint8'); al = cv2.morphologyEx(al, cv2.MORPH_CLOSE, np.ones((5, 5), 'uint8')); al[(v < 1016) & ~((np.abs(u - 1250) < 34) & (v > 1006))] = 0; al[(np.abs(u - 1250) > 30) & (v < 1046)] = 0; A = a[y0:y1, x0:x1].copy()
    for gr, col in ((7, (70, 42, 18)), (4, (176, 120, 52))): cv2.ellipse(A, (int((1250 - 1185) * k), int((1046 - 965) * k)), (int(42 * k), int(72 * k)), 0, 180, 360, col, int(gr * k), cv2.LINE_AA)
    cv2.ellipse(al, (int((1250 - 1185) * k), int((1046 - 965) * k)), (int(42 * k), int(72 * k)), 0, 180, 360, 255, int(7 * k)); q = A.astype(int); al[(q[..., 0] > 190) & (q[..., 2] > 110) & (v < 1078) & (np.abs(u - 1250) > 15)] = 0 # el papel del casco que quedaba junto a la chimenea
    guarda(A, suave(al), f'{MAR}/candil.webp', (208, 384), 86)
    c = a.copy(); z = np.zeros(a.shape[:2], 'float32'); p = (np.array([[1035, 925], [1330, 900], [1330, 1230], [1500, 1333], [1040, 1333], [1100, 1220], [1180, 1160], [1150, 1010], [1040, 975]]) * k).astype('int32'); cv2.fillPoly(z, [p], 1); z = cv2.GaussianBlur(z, (0, 0), 9)[..., None]; c = (c * (1 - z) + b * z).astype('uint8')
    guarda(c, None, f'{MAR}/barca-a.webp', (1408, 939), 84); guarda(b, None, f'{MAR}/barca-b.webp', (1408, 939), 84)
    # la barca con ellos, recortada, para cuando se eleva
    im = cv2.resize(b, (1408, 939), interpolation=cv2.INTER_AREA); k = 1408 / 2000; m = np.full(im.shape[:2], cv2.GC_BGD, 'uint8'); P = lambda L: [(np.array(L) * k).astype('int32')]
    barca = [[88, 870], [175, 795], [260, 830], [1330, 815], [1600, 815], [1668, 785], [1605, 925], [1540, 1090], [1400, 1118], [1150, 1140], [800, 1140], [420, 1115], [210, 1085], [150, 990], [110, 900]]
    cv2.fillPoly(m, P([[60, 860], [160, 770], [225, 725], [340, 715], [500, 740], [560, 790], [640, 700], [690, 560], [690, 470], [620, 370], [625, 220], [780, 210], [960, 300], [970, 440], [930, 490], [1060, 490], [1070, 720], [1150, 715], [1290, 745], [1340, 760], [1210, 690], [1250, 590], [1340, 580], [1560, 640], [1660, 770], [1690, 780], [1610, 960], [1550, 1110], [1150, 1160], [420, 1130], [200, 1100], [130, 980]]), cv2.GC_PR_BGD)
    cv2.fillPoly(m, P(barca), cv2.GC_FGD); 
    for q in ([[740, 520], [870, 480], [1020, 520], [1040, 560], [1040, 730], [970, 735], [940, 820], [620, 830], [700, 720]], [[690, 290], [880, 290], [900, 440], [860, 480], [800, 440], [720, 390]], [[1270, 620], [1370, 610], [1530, 690], [1470, 745], [1370, 760], [1330, 700]], [[240, 755], [320, 745], [560, 870], [420, 860]]): cv2.fillPoly(m, P(q), cv2.GC_PR_FGD)
    cv2.grabCut(im[..., ::-1].copy(), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK); al = np.where((m == 1) | (m == 3), 255, 0).astype('uint8'); n, mm, st, _ = cv2.connectedComponentsWithStats(al); al = np.where(mm == 1 + st[1:, 4].argmax(), 255, 0).astype('uint8'); x0, x1, y0, y1 = [int(q * k) for q in (60, 1700, 200, 1170)]; guarda(im[y0:y1, x0:x1], suave(al)[y0:y1, x0:x1], f'{MAR}/barca-c.webp', (1024, round(1024 * (y1 - y0) / (x1 - x0))), 86)
if SOLO in ('', 'volcan'):
    a, b = hoja(23), hoja(24); guarda(a, None, f'{MAR}/corte.webp', (960, 1706), 82); h, w = a.shape[:2]; x0, x1 = w // 4, w * 3 // 4; yy, xx = np.mgrid[0:h, x0:x1]; al = np.clip(np.minimum(xx - x0, x1 - xx) / 60, 0, 1) * np.clip((yy / h - 0.13) / 0.02, 0, 1) * np.clip((0.935 - yy / h) / 0.01, 0, 1); guarda(b[:, x0:x1], (al * 255).astype('uint8'), f'{MAR}/corte-d.webp', (480, 1706), 82)
if SOLO in ('', 'nido'):
    a = hoja(25); k = a.shape[1] / 2000; x0, x1, y0, y1 = [int(q * k) for q in (1030, 1680, 640, 1060)]; z = a[y0:y1, x0:x1]; m = np.full(z.shape[:2], cv2.GC_BGD, 'uint8'); P = lambda L: [((np.array(L) - [1030, 640]) * k).astype('int32')]
    cv2.fillPoly(m, P([[1035, 760], [1100, 690], [1180, 660], [1480, 640], [1560, 660], [1660, 720], [1675, 830], [1620, 960], [1480, 1020], [1240, 1055], [1100, 980], [1040, 880]]), cv2.GC_PR_BGD); cv2.ellipse(m, tuple(int(q) for q in (np.array([1355 - 1030, 845 - 640]) * k)), (int(262 * k), int(165 * k)), 0, 0, 360, cv2.GC_FGD, -1)
    cv2.grabCut(z[..., ::-1].copy(), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK); al = np.where((m == 1) | (m == 3), 255, 0).astype('uint8'); n, mm, st, _ = cv2.connectedComponentsWithStats(al); al = np.where(mm == 1 + st[1:, 4].argmax(), 255, 0).astype('uint8'); guarda(z, suave(al), f'{VOL}/nido.webp', (900, round(900 * z.shape[0] / z.shape[1])), 86)
    fr = np.full(al.shape, 255, 'uint8'); cv2.ellipse(fr, tuple(int(q) for q in (np.array([1360 - 1030, 795 - 640]) * k)), (int(168 * k), int(78 * k)), 0, 0, 180, 0, -1); fr[:int((795 - 640) * k)] = 0; guarda(z, suave(cv2.bitwise_and(al, fr)), f'{VOL}/nido-f.webp', (900, round(900 * z.shape[0] / z.shape[1])), 86)
    for n, (q, c, t) in {'bota': ((870, 1045, 855, 1030), [[880, 1000], [935, 870], [1030, 860], [1040, 1000], [990, 1022], [900, 1022]], 300), 'tambor': ((1540, 1755, 965, 1120), [[1550, 1000], [1570, 975], [1690, 970], [1705, 1040], [1750, 1060], [1645, 1115], [1570, 1080]], 340), 'pelota': ((1685, 1800, 890, 1000), None, 200), 'cuchara': ((1020, 1230, 1005, 1100), [[1028, 1030], [1060, 1012], [1120, 1040], [1222, 1078], [1210, 1095], [1040, 1060]], 300)}.items():
        x0, x1, y0, y1 = [int(v * k) for v in q]; z = a[y0:y1, x0:x1]; m = np.full(z.shape[:2], cv2.GC_BGD, 'uint8')
        if c is None: cv2.circle(m, (int((1741 - q[0]) * k), int((945 - q[2]) * k)), int(48 * k), cv2.GC_FGD, -1)
        else: cv2.fillPoly(m, [((np.array(c) - [q[0], q[2]]) * k).astype('int32')], cv2.GC_PR_FGD); cv2.grabCut(z[..., ::-1].copy(), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
        al = np.where((m == 1) | (m == 3), 255, 0).astype('uint8'); guarda(z, suave(al), f'{VOL}/nido-{n}.webp', (t, round(t * z.shape[0] / z.shape[1])), 86)
