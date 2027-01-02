# ☁️ Cúmulos de verdad para la zona de las Nubes, sacados de la lámina AS-1. En la lámina salen cortados por los lados: la mitad derecha de una nube y la izquierda de otra se juntan en una entera. Uso: cumulos.py <hojas> <dibujos/nubes> (después de nubes.py)
import sys, cv2, numpy as np
H, O = sys.argv[1:3]; im = cv2.imread(f'{H}/AS-1.jpg').astype(np.float32); su = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); az = np.random.default_rng(5)
def trozo(firme, blando, f=70, der=0):
    """`firme`: el borde de arriba, que se riza en copos y lleva su raya de tinta; `blando`: por dónde se deshace; `der`: cuánto se deshace por la derecha."""
    P = np.float32(firme + blando); x0, y0 = np.floor(P.min(0)).astype(int) - 3; x1, y1 = np.ceil(P.max(0)).astype(int) + 4; w, h = x1 - x0, y1 - y0; z = cv2.copyMakeBorder(im[y0:y1, max(x0, 0):x1], 0, 0, max(0, -x0), max(0, x1 - im.shape[1]), cv2.BORDER_REPLICATE).astype(np.float32); m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.int32(P - (x0, y0))], 1)
    def lejos(L): r = np.ones((h, w), np.uint8); cv2.polylines(r, [np.int32(np.float32(L) - (x0, y0))], False, 0, 1); return cv2.distanceTransform(r, cv2.DIST_L2, 5)
    dentro = m * (lejos(firme) > 26).astype(np.uint8); L = np.float32(firme) - (x0, y0); d = np.r_[0, np.cumsum(np.hypot(*np.diff(L, axis=0).T))]; t = 0; copos = dentro.copy()
    while t < d[-1]:  # copos de tamaños distintos, metidos hacia dentro del borde
        r = float(az.uniform(20, 46)); c = np.float32([np.interp(t, d, L[:, 0]), np.interp(t, d, L[:, 1])]); q = np.float32([np.interp(t + 8, d, L[:, 0]), np.interp(t + 8, d, L[:, 1])]) - np.float32([np.interp(t - 8, d, L[:, 0]), np.interp(t - 8, d, L[:, 1])]); n = np.float32([-q[1], q[0]]) / max(1, np.hypot(*q)); c = c + n * r * .86; cv2.circle(copos, tuple(int(v) for v in c), int(r), 1, -1); t += r * az.uniform(.9, 1.35)
    copos = cv2.morphologyEx(cv2.copyMakeBorder(copos, 40, 40, 40, 40, cv2.BORDER_CONSTANT), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))[40:-40, 40:-40]; borde = cv2.distanceTransform(cv2.copyMakeBorder(copos, 1, 1, 1, 1, cv2.BORDER_CONSTANT), cv2.DIST_L2, 5)[1:-1, 1:-1]; a = su(0, 3.5, borde) * su(0, f, lejos([firme[-1]] + blando + [firme[0]]))
    if der: a = a * su(0, der, w - 4 - np.arange(w))[None, :]
    raya = np.exp(-((borde - 3.4) / 1.5) ** 2) * su(.35, .7, cv2.resize(az.random((max(2, h // 60), max(2, w // 60))).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)) * .75; z = z * (1 - raya[..., None]) + np.float32([88, 58, 44]) * raya[..., None]; return z, a, x0, y0
def junta(n, iz, de, cae, sol, ancho=640, baja=0.5):
    """`iz` acaba en el borde derecho de la lámina y `de` empieza en el izquierdo: se solapan `sol` px. `cae`: cuánto baja la segunda."""
    (za, aa, _, _), (zb, ab, _, _) = iz, de; W = za.shape[1] + zb.shape[1] - sol; y = (max(0, -cae), max(0, cae)); Hh = max(za.shape[0] + y[0], zb.shape[0] + y[1]); S = np.zeros((Hh, W, 3), np.float32); A = np.zeros((Hh, W), np.float32)
    for z, a, x, yy in ((za, aa, 0, y[0]), (zb, ab, W - zb.shape[1], y[1])):
        s = S[yy:yy + z.shape[0], x:x + z.shape[1]]; q = A[yy:yy + z.shape[0], x:x + z.shape[1]]; t = a + q * (1 - a); s[:] = np.where(t[..., None] > 1e-3, (z * a[..., None] + s * (q * (1 - a))[..., None]) / np.maximum(t, 1e-3)[..., None], s); q[:] = t
    guarda(n, S, A, ancho, baja)
def guarda(n, S, A, ancho, baja=0.45):
    h, w = A.shape; yy, xx = np.mgrid[:h, :w]; A = A * su(1, 1 - baja, yy / h + .22 * np.abs(xx / w * 2 - 1) ** 2); k = ancho / S.shape[1]; t = lambda z: cv2.resize(z, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); a = t(A); z = t(S * A[..., None]) / np.maximum(a, 1e-3)[..., None]; cv2.imwrite(f'{O}/{n}.webp', np.dstack([z, a * 255]).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 84]); print(n, z.shape[1], z.shape[0], end=' · ')
F = trozo([(2120, 1030), (2150, 1005), (2215, 985), (2240, 940), (2212, 905), (2204, 850), (2225, 812), (2280, 780), (2320, 776), (2365, 786), (2398, 800), (2425, 850), (2440, 880), (2495, 872)], [(2495, 1230), (2290, 1230), (2240, 1060), (2120, 1075)], 60, 60)
A = trozo([(0, 830), (50, 815), (88, 790), (120, 774), (185, 772), (240, 800), (280, 832), (305, 885), (306, 920), (335, 935), (370, 912), (415, 920), (442, 955), (446, 990), (520, 985), (560, 1000)], [(560, 1060), (470, 1080), (400, 1060), (265, 1130), (240, 1180), (0, 1180)])
I = trozo([(2130, 1530), (2165, 1500), (2168, 1450), (2200, 1425), (2245, 1412), (2250, 1365), (2295, 1312), (2340, 1293), (2390, 1300), (2418, 1325), (2440, 1352), (2495, 1342)], [(2495, 1660), (2130, 1660)], 70, 60)
B = trozo([(0, 1078), (50, 1056), (110, 1046), (155, 1068), (182, 1110), (188, 1142), (245, 1128), (262, 1180)], [(280, 1290), (240, 1330), (0, 1330)])
G = trozo([(2205, 1210), (2280, 1190), (2300, 1160), (2302, 1110), (2325, 1075), (2370, 1052), (2410, 1060), (2436, 1085), (2495, 1068)], [(2495, 1290), (2380, 1290), (2260, 1300), (2205, 1260)], 60, 60)
C = trozo([(0, 1302), (60, 1290), (105, 1268), (150, 1260), (200, 1272), (232, 1312), (246, 1348), (285, 1350)], [(285, 1480), (230, 1500), (0, 1500)])
junta('nube-1', F, A, 30, 120); junta('nube-2', I, B, 50, 120); junta('nube-3', G, C, 40, 120, 560)
J = trozo([(1745, 1590), (1768, 1500), (1795, 1462), (1845, 1448), (1885, 1478), (1905, 1510), (1960, 1516), (2010, 1590), (2060, 1546), (2112, 1534), (2165, 1552), (2200, 1600)], [(2240, 1660), (1745, 1660)], 50); guarda('nube-4', J[0], J[1], 520, 0.35); print()
