# El abejorro y los pétalos del vuelo en pompa (orden AJ-117). Uso: abejorro.py <carpeta con AJ-117.jpg> <salida>
# Los tres abejorros salen en el mismo marco y con la cara en el mismo sitio: al cambiar uno por otro solo se mueven las alas (o el gesto).
import sys, cv2, numpy as np
E, O = sys.argv[1:3]; U = np.uint8; im = cv2.imread(f'{E}/AJ-117.jpg'); f = im.shape[1] / 2496
def recorta(c, varias=False):
    """Quita el papel (y la sombra lila del suelo) entrando desde el borde: el contorno de tinta lo frena. Lo blanco de dentro (alas, ojos) se queda."""
    x0, y0, x1, y1 = [int(v * f) for v in c]; i = im[y0:y1, x0:x1]; mn, mx = i.min(2).astype(int), i.max(2).astype(int); papel = (mn > 236) | ((mn > 150) & (i[..., 0].astype(int) >= i[..., 2].astype(int) - 14) if varias else False)
    _, m = cv2.connectedComponents(papel.astype(U), connectivity=4); bo = set(np.unique(np.r_[m[0], m[-1], m[:, 0], m[:, -1]])) - {0}; a = (~(np.isin(m, list(bo)) & papel)).astype(U); a = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((3, 3), U))
    n, m, st, _ = cv2.connectedComponentsWithStats(a); g = st[1:, 4]; a = np.isin(m, 1 + np.where(g > (1500 if varias else g.max() - 1))[0]).astype(U); return i, a
def guarda(i, a, k, nom, marco=None):
    a = cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3), U)).astype(np.float32), (0, 0), .8); b = (a > .5).astype(U); col = cv2.inpaint(i, cv2.dilate(1 - b, np.ones((3, 3), U)) & cv2.dilate(b, np.ones((7, 7), U)), 3, cv2.INPAINT_TELEA)
    z = np.dstack([col.astype(np.float32) * a[..., None] / 255, a]); 
    if marco: z = cv2.warpAffine(z, np.float32([[1, 0, marco[0]], [0, 1, marco[1]]]), marco[2])
    else: y, x = np.where(b); z = z[y.min():y.max() + 1, x.min():x.max() + 1]
    z = cv2.resize(z, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); z[..., :3] *= 255 / np.maximum(z[..., 3:], 1e-3); z[..., 3] *= 255; cv2.imwrite(f'{O}/{nom}.webp', z.clip(0, 255).astype(U), [cv2.IMWRITE_WEBP_QUALITY, 88]); print(nom, z.shape[1], z.shape[0])
C = [(130, 130, 815, 840), (905, 230, 1640, 840), (1705, 145, 2400, 895)]; F = [recorta(c) for c in C]; cara = im[int(390 * f):int(600 * f), int(190 * f):int(440 * f)]; D = []
for c in C: x0, y0, x1, y1 = [int(v * f) for v in c]; r = cv2.minMaxLoc(cv2.matchTemplate(im[y0:y1, x0:x1], cara, cv2.TM_CCOEFF_NORMED)); D.append(r[3]); print('cara', r[3], round(r[1], 2))
L = [[], [], [], []]
for (i, a), (x, y) in zip(F, D): v, u = np.where(a); [l.append(q) for l, q in zip(L, (u.min() - x, u.max() - x, v.min() - y, v.max() - y))]
x0, x1, y0, y1 = min(L[0]) - 4, max(L[1]) + 4, min(L[2]) - 4, max(L[3]) + 4; tam = (int(x1 - x0), int(y1 - y0)); k = 300 / tam[1]
for n, (i, a), (x, y) in zip((1, 2, 3), F, D): guarda(i, a, k, f'abejorro-{n}', (float(-x - x0), float(-y - y0), tam))
guarda(*recorta((130, 985, 1450, 1560), True), 560 / (1290 * f), 'monton')
for n, c in enumerate([(1600, 1040, 1808, 1266), (1848, 1000, 2062, 1200), (1842, 1240, 2070, 1445)], 1): guarda(*recorta(c), 72 / (200 * f), f'petalo-{n}')
