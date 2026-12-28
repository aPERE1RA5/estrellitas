# Los regalos de la princesa (orden AJ-118). Uso: regalos.py <carpeta con AJ-118.jpg> <salida = dibujos/poderes>
# La polvera cerrada y la abierta salen a la misma escala. `huecos`: lo blanco encerrado que es papel (entre las vueltas de la cinta), no dibujo.
import sys, cv2, numpy as np
E, O = sys.argv[1:3]; U = np.uint8; im = cv2.imread(f'{E}/AJ-118.jpg'); f = im.shape[1] / 2000
def recorta(nom, c, k, huecos=0):
    x0, y0, x1, y1 = [int(v * f) for v in c]; i = im[y0:y1, x0:x1]; mn, mx = i.min(2).astype(int), i.max(2).astype(int); papel = (mn > 236) & (mx - mn < 14)
    n, m, st, _ = cv2.connectedComponentsWithStats(papel.astype(U), connectivity=4); bo = set(np.unique(np.r_[m[0], m[-1], m[:, 0], m[:, -1]])) - {0}
    if huecos: bo |= {q for q in range(1, n) if st[q, 4] > huecos and mn[m == q].mean() > 246}
    a = (~np.isin(m, list(bo))).astype(U); a = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((3, 3), U)); n, m, st, _ = cv2.connectedComponentsWithStats(a); a = np.isin(m, 1 + np.where(st[1:, 4] > 4000)[0]).astype(U)
    a = cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3), U)).astype(np.float32), (0, 0), .8); b = (a > .5).astype(U); col = cv2.inpaint(i, cv2.dilate(1 - b, np.ones((3, 3), U)) & cv2.dilate(b, np.ones((7, 7), U)), 3, cv2.INPAINT_TELEA)
    y, x = np.where(b); z = np.dstack([col.astype(np.float32) * a[..., None] / 255, a])[y.min():y.max() + 1, x.min():x.max() + 1]; z = cv2.resize(z, None, fx=k / f, fy=k / f, interpolation=cv2.INTER_AREA)
    z[..., :3] *= 255 / np.maximum(z[..., 3:], 1e-3); z[..., 3] *= 255; cv2.imwrite(f'{O}/{nom}.webp', z.clip(0, 255).astype(U), [cv2.IMWRITE_WEBP_QUALITY, 88]); print(nom, z.shape[1], z.shape[0])
recorta('cinta', (50, 130, 480, 600), .65, 300); recorta('cinta-l', (530, 95, 975, 610), .6, 300)
recorta('polvera', (1030, 170, 1470, 545), .62); recorta('polvera-a', (1520, 60, 1955, 620), .62)
recorta('capa', (50, 740, 470, 1240), .6); recorta('capa-a', (500, 750, 1010, 1240), .6)
recorta('cristal', (1130, 800, 1370, 1230), .6); recorta('varita-c', (1520, 715, 1920, 1265), .5, 100)
# El capullo, en el mismo cuadrado que varita.webp y con el palo en el mismo sitio: en el botón se cambia uno por otra, pétalo a pétalo
import math
z = cv2.imread(f'{O}/varita-c.webp', cv2.IMREAD_UNCHANGED).astype(np.float32); z[..., :3] *= z[..., 3:] / 255; M = cv2.getRotationMatrix2D((113, 83), -5.5, 1.0); M[:, 2] += (118 - 113, 106 - 83); z = cv2.warpAffine(z, M, (220, 220), flags=cv2.INTER_CUBIC)
z = z.clip(0, 255); z[..., :3] *= 255 / np.maximum(z[..., 3:], 1); cv2.imwrite(f'{O}/varita-c.webp', z.clip(0, 255).astype(U), [cv2.IMWRITE_WEBP_QUALITY, 90])
