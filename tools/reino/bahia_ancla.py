# El barco visto de cerca por la proa, con su ancla aparte: el ancla se recorta del propio dibujo y detrás se rellenan las tablas (siguiendo su inclinación).
# Uso: python3 tools/reino/bahia_ancla.py <AF-25.jpg>   (la lámina del barco, la misma de la que salen `barco` y `casco`)
import os, sys
import cv2, numpy as np
D = os.path.join(os.path.dirname(__file__), 'dibujos/bahia/'); a = cv2.imread(sys.argv[1]).astype(np.float32); H, W = a.shape[:2]
V = lambda p: [(632 + 150 + x / 2.4, 1574 + 50 + y / 2.4) for x, y in p]  # medidas tomadas sobre una ampliación
ANC = V([(398, -30), (450, -30), (456, 60), (458, 165), (476, 205), (462, 245), (470, 285), (552, 288), (564, 312), (552, 344), (466, 348), (462, 440), (486, 480), (478, 550), (462, 590), (474, 680), (500, 715), (580, 690), (612, 655), (584, 648), (604, 618), (655, 540), (674, 580), (672, 650), (660, 700), (645, 690), (600, 745), (590, 850), (580, 868), (560, 830), (552, 960), (542, 992), (520, 880), (510, 800), (478, 830), (446, 864), (410, 836), (372, 815), (352, 860), (334, 970), (318, 900), (302, 770), (282, 800), (274, 900), (258, 830), (262, 745), (200, 672), (188, 690), (172, 580), (190, 516), (225, 560), (272, 630), (232, 645), (300, 700), (368, 720), (362, 660), (402, 600), (402, 350), (330, 336), (296, 330), (292, 290), (318, 280), (396, 288), (400, 245), (376, 205), (398, 160)])
m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.round(np.array(ANC) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
# el agujero del aro
o = np.zeros((H, W), np.uint8); cv2.fillPoly(o, [np.array(V([(408, 200), (424, 208), (440, 190), (448, 212), (436, 236), (412, 234), (402, 216)])).astype(np.int32)], 255, cv2.LINE_AA); m = cv2.subtract(m, o)
S = cv2.dilate(m, np.ones((9, 9), np.uint8)); cv2.fillPoly(S, [np.array(V([(140, 560), (190, 500), (330, 640), (350, 340), (470, 270), (500, 470), (510, 700), (660, 520), (700, 640), (640, 760), (600, 880), (560, 1000), (500, 880), (440, 900), (350, 990), (250, 930), (210, 760)])).astype(np.int32)], 255)
x0, x1 = 760, 1100; r = a.copy(); q = np.random.default_rng(2)
for y in range(1500, 2080):
    fila = S[y, x0:x1] > 0
    if not fila.any(): continue
    xs = np.where(fila)[0] + x0; i = 0
    for x in xs:  # a cada lado, siguiendo la tabla, hasta salir del hueco
        yy = lambda X: min(H - 1, max(0, y + (X - x) * .19)); L = x
        while S[int(yy(L)), L] and L > x0 - 60: L -= 1
        R = x
        while S[int(yy(R)), R] and R < x1 + 60: R += 1
        k = (x - L) / max(1, R - L); k = k * k * (3 - 2 * k); t = lambda d: 40 - abs(40 - d % 80); dl, dr = t(x - L), t(R - x)  # en espejo a partir del borde: así las vetas siguen
        r[y, x] = a[int(yy(L - 3 - dl)), L - 3 - dl] * (1 - k) + a[int(yy(R + 3 + dr)), R + 3 + dr] * k
r = np.where((S > 0)[..., None], cv2.bilateralFilter(r, 5, 30, 2) + q.normal(0, 3, (H, W, 1)), a)
b = cv2.imread(D + 'barco.webp', -1); al = cv2.warpAffine(b[:, :, 3], np.float32([[1 / .59, 0, 42.9 / .59], [0, 1 / .59, 78.9 / .59]]), (W, H), flags=cv2.INTER_CUBIC)
# lo blanco del papel que queda entre las jarcias
mn = a.min(2); al = np.where((mn > 150) & (np.arange(H)[:, None] < 1560), al * np.clip(1 - (mn - 150) / 55, 0, 1), al)
def guarda(n, im, A, c, w):
    X, Y, X2, Y2 = c; o = np.dstack([np.clip(im, 0, 255), A])[Y:Y2, X:X2].astype(np.uint8); h = round(o.shape[0] * w / o.shape[1]); cv2.imwrite(D + n, cv2.resize(o, (w, h), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 86]); print(n, w, h)
k = 2304 / 1100; guarda('costado.webp', r, al, [round(v * k) for v in (100, 560, 790, 1022)], 1300)
ys, xs = np.where(m > 20); print('ancla en la lámina', xs.min() / k, xs.max() / k, ys.min() / k, ys.max() / k); guarda('ancla-g.webp', a, m, (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1), xs.max() - xs.min() + 1)
