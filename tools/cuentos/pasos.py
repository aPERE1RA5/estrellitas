"""Secuencias de seis posturas (orden AL): recorta cada una en el mismo marco, con la cabeza en el mismo eje y los pies abajo,
y devuelve a las piernas su color (la cercana llega amarilla y la lejana azul). Uso: python3 pasos.py <hoja.jpg> <salida> <nombre> [alto]"""
import sys, cv2, numpy as np
U = np.uint8
def recorta(im, i, enc=14):
    h, w = im.shape[:2]; y0, x0 = (i // 3) * h // 2, (i % 3) * w // 3; p = im[y0:y0 + h // 2, x0:x0 + w // 3]
    claro = (p.min(2) > 228).astype(U); _, g = cv2.connectedComponents(claro, connectivity=4); borde = np.unique(np.r_[g[0], g[-1], g[:, 0], g[:, -1]])
    a = (~(np.isin(g, borde[borde > 0]))).astype(U); _, g, st, _ = cv2.connectedComponentsWithStats(a); a = (g == 1 + st[1:, 4].argmax()).astype(U)
    y = np.where(a.any(1))[0]; Y, A = y[0], y[-1] - y[0]; n, g, st, ce = cv2.connectedComponentsWithStats((p.min(2) > 226).astype(U) & a, connectivity=4) # huecos: entre la trenza, el brazo y la cesta, y en los cordones
    for q in range(1, n):
        al, bo = (ce[q][1] - Y) / A, np.where(a[int(ce[q][1])])[0][-1] - ce[q][0]
        if st[q, 4] > 5 and (al > .84 or (.27 < al < .5 and bo < A * .17 and st[q, 4] > 40)) : a[cv2.dilate((g == q).astype(U), np.ones((5, 5), U)) > 0] = 0
    return p, a
def medias(p, a, claro=(222, 232, 238), lejos=.80):
    """Amarillo y azul solo por debajo de la falda → blanco crema, con su misma sombra; la lejana, algo más apagada."""
    y = np.where(a.any(1))[0]; corte = y[0] + int((y[-1] - y[0]) * .72); hsv = cv2.cvtColor(p, cv2.COLOR_BGR2HSV).astype(int); H, Sa, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    zona = (a > 0) & (np.arange(p.shape[0])[:, None] > corte); f = p.astype(np.float32)
    for nu, ha, k in (((H > 19) & (H < 36) & (Sa > 120) & (V > 120), (H > 15) & (H < 40) & (Sa > 110) & (V > 125), 1), ((H > 98) & (H < 126) & (Sa > 75), (H > 95) & (H < 130) & (Sa > 60) & (V > 45), lejos)):
        n, g, st, _ = cv2.connectedComponentsWithStats((ha & zona).astype(U)); m = np.isin(g, [q for q in range(1, n) if (nu & (g == q)).sum() > 30]) # los tonos en sombra, si tocan a los claros
        m = m.astype(U); n, g, st, _ = cv2.connectedComponentsWithStats(m); m = np.isin(g, [q for q in range(1, n) if st[q, 4] > 30]).astype(U)
        if not m.any(): continue
        m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), U)); ref = np.percentile(V[m > 0], 85); s = np.clip(V / ref, 0, 1.06)[..., None].astype(np.float32); q = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .9)[..., None]
        f = f * (1 - q) + (np.float32(claro) * k * (.35 + .65 * s)) * q; r = (cv2.dilate(m, np.ones((7, 7), U)) > 0) & (m == 0) & zona & (Sa > 60) & (((H > 19) & (H < 40)) | ((H > 95) & (H < 130))); f[r] = f[r].mean(1, keepdims=True) * np.float32([.82, .92, 1])
    return np.clip(f, 0, 255).astype(U)
def tira(ruta, alto=560, color=medias):
    im = cv2.imread(ruta); F = []
    for i in range(6):
        p, a = recorta(im, i); p = color(p, a); y, x = np.where(a); Y0, Y1 = y.min(), y.max() + 1; c = np.where(a[Y0:Y0 + int((Y1 - Y0) * .2)].any(0))[0]; F.append((p, a, (c.min() + c.max()) / 2, Y0, Y1, x.min(), x.max() + 1))
    L = int(2 * max(max(q[2] - q[5], q[6] - q[2]) for q in F)) + 10; Hh = max(q[4] - q[3] for q in F) + 8; k = min(1, alto / Hh); R = []
    for p, a, c, Y0, Y1, *_ in F:
        al = cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3), U)).astype(np.float32), (0, 0), .8); b = (al > .5).astype(U); col = cv2.inpaint(p, cv2.dilate(1 - b, np.ones((3, 3), U)) & cv2.dilate(b, np.ones((7, 7), U)), 3, cv2.INPAINT_TELEA)
        z = np.dstack([col.astype(np.float32) * al[..., None] / 255, al]); z = cv2.warpAffine(z, np.float32([[1, 0, L / 2 - c], [0, 1, Hh - 3 - Y1]]), (L, Hh)); R.append(cv2.resize(z, None, fx=k, fy=k, interpolation=cv2.INTER_AREA))
    return R # colores ya multiplicados por la transparencia, de 0 a 1
if __name__ == '__main__':
    for i, z in enumerate(tira(sys.argv[1], int(sys.argv[4]) if len(sys.argv) > 4 else 560)):
        z = z.copy(); z[..., :3] *= 255 / np.maximum(z[..., 3:], 1e-3); z[..., 3] *= 255; cv2.imwrite(f'{sys.argv[2]}/{sys.argv[3]}{i + 1}.webp', np.clip(z, 0, 255).astype(U), [cv2.IMWRITE_WEBP_QUALITY, 84]); print(z.shape)
