# Penumbra y Tizón en movimiento (órdenes AJ-110…116). Uso: penumbra.py <carpeta con AJ-*.jpg> <salida>
# Como bahia_pasos.py: los momentos de una misma tira salen en un marco igual y a la misma escala, con el eje en el cuerpo y los pies abajo (los de volar, con el ojo siempre en el mismo sitio).
# Aquí hay además halos de luz pintados alrededor de la lamparita: se van con el fondo, que la luz la pone la app.
import sys, cv2, numpy as np
E, O = sys.argv[1:3]; U = np.uint8
def figura(im, c, halo=False, guarda=(), hueco=60):
    """Recorte con transparencia. El fondo entra desde el borde (y, con `halo`, también por el resplandor crema); los blancos encerrados grandes se vacían, salvo en `guarda` (ojos, vela)."""
    x0, y0, x1, y1 = c; i = im[y0:y1, x0:x1]; b, g, r = [i[..., k].astype(int) for k in range(3)]; claro = i.min(2) > 233; pasa = claro | ((r > 238) & (g > 205) & (b > 120)) if halo else claro
    for q in guarda: pasa[max(0, q[1] - y0):max(0, q[3] - y0), max(0, q[0] - x0):max(0, q[2] - x0)] = False
    n, m, st, _ = cv2.connectedComponentsWithStats(pasa.astype(U), connectivity=4); bo = set(np.unique(np.r_[m[0], m[-1], m[:, 0], m[:, -1]])) - {0}; fondo = np.isin(m, list(bo)); v = claro & ~fondo & pasa; n2, m2, s2, _ = cv2.connectedComponentsWithStats(v.astype(U), connectivity=4)
    for k in range(1, n2):
        if s2[k, 4] > hueco: fondo |= cv2.dilate((m2 == k).astype(U), np.ones((3, 3), U)) > 0
    a = (~fondo).astype(U); n, m, st, _ = cv2.connectedComponentsWithStats(a); a = (m == 1 + st[1:, 4].argmax()).astype(U)
    return i, a
def guarda_(i, a, M, tam, k, nom):
    a = cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3), U)).astype(np.float32), (0, 0), .8); b = (a > .5).astype(U); col = cv2.inpaint(i, cv2.dilate(1 - b, np.ones((3, 3), U)) & cv2.dilate(b, np.ones((7, 7), U)), 3, cv2.INPAINT_TELEA)
    z = cv2.resize(cv2.warpAffine(np.dstack([col.astype(np.float32) * a[..., None] / 255, a]), np.float32(M), tam), None, fx=k, fy=k, interpolation=cv2.INTER_AREA); z[..., :3] *= 255 / np.maximum(z[..., 3:], 1e-3); z[..., 3] *= 255; z = np.clip(z, 0, 255).astype(U); cv2.imwrite(f'{O}/{nom}.webp', z, [cv2.IMWRITE_WEBP_QUALITY, 82]); return z
def tira(hoja, cajas, nombres, alto, ejes, piso=None, **o):
    """`ejes`: el x (de la hoja) que queda en el centro del marco. `piso`: el y que queda en el borde de abajo; sin él, los pies. Si es [y…] de los ojos (vuelo), el marco se ajusta a lo que haga falta."""
    im = cv2.imread(f'{E}/{hoja}.jpg'); F = []; f = im.shape[1] / 2000; esc = lambda q: tuple(int(v * f) for v in q) # las cajas están medidas sobre la hoja a 2000 de ancho
    cajas = [esc(c) for c in cajas]; ejes = esc(ejes); piso = piso and esc(piso); o['guarda'] = [esc(g) for g in o.get('guarda', ())]; o['hueco'] = o.get('hueco', 25) * f * f
    for c, e, j in zip(cajas, ejes, range(99)): i, a = figura(im, c, **o); y, x = np.where(a); F.append((i, a, e - c[0], x.min(), x.max() + 1, y.min(), y.max() + 1, (piso[j] - c[1]) if piso else y.max() + 1))
    L = max(max(f[2] - f[3], f[4] - f[2]) for f in F) + 4; up = max(f[7] - f[5] for f in F) + 4; ba = max(f[6] - f[7] for f in F) + 2; k = min(1, alto / (up + ba))
    for q, n in zip(F, nombres): z = guarda_(q[0], q[1], [[1, 0, L - q[2]], [0, 1, up - q[7]]], (int(2 * L), int(up + ba)), k, n)
    print(hoja, nombres[0], z.shape[1], z.shape[0], 'eje/pie', round(ba / (up + ba), 3))
tres = lambda y0, y1, xs: [(a, y0, b, y1) for a, b in xs]
if __name__ == '__main__':
    X = [(60, 690), (730, 1270), (1330, 1940)]
    tira('AJ-110', tres(30, 668, [(60, 690), (700, 1290), (1340, 1940)]) + tres(680, 1300, [(60, 690), (700, 1290), (1340, 1940)]), [f'pen-c{i}' for i in range(1, 7)], 460, [410, 1035, 1650, 410, 1040, 1660], guarda=[(500, 185, 530, 208), (1140, 215, 1175, 240), (1748, 172, 1780, 198), (518, 840, 548, 864), (1146, 846, 1180, 870), (1738, 794, 1770, 818)])
    tira('AJ-111', [(480, 20, 900, 665), (1120, 20, 1500, 665), (480, 680, 900, 1320), (1110, 680, 1500, 1320)], [f'pen-e{i}' for i in range(1, 5)], 440, [706, 1322, 704, 1322])
    im = cv2.imread(f'{E}/AJ-112.jpg')
    f = im.shape[1] / 2000; h = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); m = (h[..., 0] > 92) & (h[..., 0] < 112) & (h[..., 1] > 25) & (h[..., 2] > 185); zona = np.zeros(m.shape, bool); zona[int(288 * f):int(345 * f), int(352 * f):int(394 * f)] = 1; zona[int(290 * f):int(345 * f), int(1004 * f):int(1046 * f)] = 1; m &= zona; # cinco joyas, y una venía azul clarito: la nuestra es la amarilla
    h[..., 0][m] = 24; h[..., 1][m] = np.clip(h[..., 1][m].astype(int) + 95, 0, 235); im = cv2.cvtColor(h, cv2.COLOR_HSV2BGR)
    im0 = cv2.imread; cv2.imread = lambda f, *a: im if f.endswith('AJ-112.jpg') else im0(f, *a)
    OJOS = [(1034, 200, 1100, 228), (1618, 206, 1668, 236), (374, 975, 446, 1002), (1026, 922, 1078, 948), (1566, 824, 1622, 852)]
    for n, c, e, alto, g in [('joyas', (255, 20, 545, 725), 398, 560, []), ('puntillas', (790, 20, 1190, 725), 1010, 560, []), ('tapa', (1430, 20, 1730, 725), 1590, 560, []), ('sentada', (150, 760, 660, 1310), 420, 440, []), ('vela', (760, 750, 1290, 1310), 1000, 440, [(1206, 922, 1227, 962), (1202, 960, 1231, 1014)]), ('timida', (1480, 735, 1750, 1310), 1614, 520, [])]: tira('AJ-112', [c], [f'pen-{n}'], alto, [e], halo=True, guarda=g + OJOS)
    tira('AJ-113', [(230, 20, 520, 690), (850, 20, 1215, 690), (1420, 20, 1810, 690), (200, 700, 570, 1320), (820, 690, 1190, 1320), (1450, 690, 1770, 1320)], [f'pen-t{i}' for i in range(1, 7)], 520, [380, 985, 1610, 395, 975, 1575], guarda=[(376, 182, 428, 206), (1014, 206, 1062, 228), (1590, 190, 1632, 222), (362, 838, 410, 864), (976, 814, 1032, 834), (1648, 836, 1700, 858)])
    tira('AJ-114', tres(40, 660, [(80, 660), (690, 1335), (1335, 1950)]) + tres(690, 1290, [(60, 660), (715, 1300), (1365, 1935)]), [f'tizon-v{i}' for i in range(1, 7)], 330, [400, 1030, 1680, 400, 1050, 1680], piso=[430, 372, 346, 962, 1030, 1052], hueco=60, guarda=[(508, 356, 546, 388), (1142, 296, 1180, 328), (1786, 272, 1822, 302), (516, 888, 552, 920), (1160, 956, 1196, 988), (1790, 982, 1826, 1012)])
    tira('AJ-115', [(90, 80, 950, 690), (985, 170, 1960, 650), (100, 820, 940, 1260), (1070, 820, 1880, 1240)], [f'tizon-f{i}' for i in range(1, 5)], 340, [521, 1471, 521, 1471], piso=[460, 432, 985, 1022], hueco=1e6)
    tira('AJ-116', [(70, 230, 660, 650), (690, 180, 1320, 610), (1340, 70, 1930, 650), (90, 740, 540, 1260), (640, 700, 1370, 1240), (1395, 800, 1880, 1270)], ['tizon-s1', 'tizon-s2', 'tizon-s3', 'tizon-ladea', 'tizon-frena', 'tizon-pena'], 340, [380, 960, 1690, 380, 1070, 1660], hueco=1e6)
