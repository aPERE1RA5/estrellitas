# Los piratas en movimiento (órdenes AJ-90…): varios momentos del mismo paso. Uso: bahia_pasos.py <carpeta con AJ-*.jpg> <salida>
# Todos los momentos salen en un marco igual, a la misma escala, con el sombrero en el mismo eje y los pies en el borde de abajo: así solo se mueve lo que se mueve.
# De cada pareja, persona y esqueleto comparten el recorte exacto (la raya de luna cambia uno por otro punto a punto).
import sys, cv2, numpy as np
E, O = sys.argv[1:3]; U = np.uint8
def figura(im, caja):
    x0, y0, x1, y1 = [int(v * im.shape[1] / 1000) for v in caja]; i = im[y0:y1, x0:x1]; claro = (i.min(2) > 234).astype(U); n, g, st, _ = cv2.connectedComponentsWithStats(claro, connectivity=4)
    borde = set(np.unique(np.r_[g[0], g[-1], g[:, 0], g[:, -1]])); fondo = np.isin(g, [k for k in range(1, n) if k in borde]); a = (~fondo).astype(U); n, g, st, _ = cv2.connectedComponentsWithStats(a); a = (g == 1 + st[1:, 4].argmax()).astype(U)
    return i, a, claro
def tira(viva, hueso, cajas, nom, alto, eje=0.12):
    """`eje`: qué parte de arriba (el sombrero) marca el centro. Los blancos encerrados (la argolla, debajo de los brazos) se vacían solos."""
    F = []; ims = [cv2.imread(f'{E}/{n}.jpg') if n else None for n in (viva, hueso)]; f = next(i for i in ims if i is not None).shape[1] / 1000
    for m, c in enumerate(cajas):
        par = [figura(i, c) if i is not None else None for i in ims]; hay = [p for p in par if p]; t = np.maximum.reduce([p[1] for p in hay])
        if len(hay) == 2: print(f'{nom}{m + 1}: fuera de la persona, {100 * ((par[1][1] > par[0][1]) & (cv2.dilate(par[0][1], np.ones((7, 7), U)) == 0)).sum() / par[0][1].sum():.2f} %', end=' · ')
        for p in hay:
            n, g, st, _ = cv2.connectedComponentsWithStats((p[0].min(2) > 246).astype(U) & p[1], connectivity=4)
            for q in range(1, n):
                if st[q, 4] > 60 * (f / 2) ** 2: p[1][cv2.dilate((g == q).astype(U), np.ones((5, 5), U)) > 0] = 0
        y, x = np.where(t); Y0, Y1 = y.min(), y.max() + 1; s = np.where(t[Y0:Y0 + int((Y1 - Y0) * eje)].any(0))[0]; F.append((par, (s.min() + s.max()) / 2, Y0, Y1, x.min(), x.max() + 1))
    H = max(q[3] - q[2] for q in F); L = max(max(q[1] - q[4], q[5] - q[1]) for q in F); k = min(1, alto / H); W2, H2 = int(2 * L) + 8, H + 6
    for m, (par, cx, Y0, Y1, X0, X1) in enumerate(F):
        for p, s in zip(par, ('', '-h')):
            if not p: continue
            i, a, _ = p; a = cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3), U)).astype(np.float32), (0, 0), .8); b = (a > .5).astype(U); col = cv2.inpaint(i, cv2.dilate(1 - b, np.ones((3, 3), U)) & cv2.dilate(b, np.ones((7, 7), U)), 3, cv2.INPAINT_TELEA)
            z = np.dstack([col.astype(np.float32) * a[..., None] / 255, a]); M = np.float32([[1, 0, W2 / 2 - cx], [0, 1, H2 - 2 - Y1]]); z = cv2.warpAffine(z, M, (W2, H2)); z = cv2.resize(z, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
            z[..., :3] *= 255 / np.maximum(z[..., 3:], 1e-3) ; z[..., 3] *= 255; cv2.imwrite(f'{O}/{nom}{m + 1}{s}.webp', np.clip(z, 0, 255).astype(U), [cv2.IMWRITE_WEBP_QUALITY, 82])
    print(nom, (round(W2 * k), round(H2 * k)), 'escala', round(k, 3))
if __name__ == '__main__':
    tira('AJ-90', 'AJ-91', [(130, 10, 370, 325), (640, 10, 870, 325), (140, 345, 370, 662), (640, 345, 860, 662)], 'corre-f', 640)
