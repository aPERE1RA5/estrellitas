# Los piratas en movimiento (órdenes AJ-90…): varios momentos del mismo paso. Uso: bahia_pasos.py <carpeta con AJ-*.jpg> <salida>
# Todos los momentos salen en un marco igual, a la misma escala, con el sombrero en el mismo eje y los pies en el borde de abajo: así solo se mueve lo que se mueve.
# De cada pareja, persona y esqueleto comparten el recorte exacto (la raya de luna cambia uno por otro punto a punto).
import os, sys, cv2, numpy as np
E, O = sys.argv[1:3]; U = np.uint8
def figura(im, caja, guarda=()):
    x0, y0, x1, y1 = [int(v * im.shape[1] / 1000) for v in caja]; i = im[y0:y1, x0:x1]; claro = (i.min(2) > 234).astype(U); n, g, st, _ = cv2.connectedComponentsWithStats(claro, connectivity=4)
    fondo = None; c2 = claro.copy(); f = im.shape[1] / 1000
    for q in [q for q in guarda if len(q) < 5]: # el contorno de la taza tiene algún corte: se cierra antes de quitar el fondo
        s = (slice(max(0, int(q[1] * f) - y0), max(0, int(q[3] * f) - y0)), slice(max(0, int(q[0] * f) - x0), max(0, int(q[2] * f) - x0)))
        if c2[s].size: c2[s] = cv2.erode(c2[s], np.ones((9, 9), U))
    n, g, st, _ = cv2.connectedComponentsWithStats(c2, connectivity=4)
    borde = set(np.unique(np.r_[g[0], g[-1], g[:, 0], g[:, -1]])); fondo = np.isin(g, [k for k in range(1, n) if k in borde]); fondo = fondo | ((cv2.dilate(fondo.astype(U), np.ones((9, 9), U)) > 0) & (claro > 0) & (c2 == 0)); a = (~fondo).astype(U); n, g, st, _ = cv2.connectedComponentsWithStats(a); a = (g == 1 + st[1:, 4].argmax()).astype(U)
    return i, a, claro
def lejos(z, cx, k0=0.74, lado=1):
    """El pie de delante, en el tono apagado de la pierna de lejos: Gemini repite las mismas piernas en los dos pasos y así se nota que ahora le toca a la otra."""
    h, w = z.shape[:2]; y, x = np.mgrid[:h, :w].astype(np.float32); m = np.clip((y / h - k0) / .07, 0, 1) * np.clip(lado * (cx - x) / 5, 0, 1) * .55; m = m[..., None]; g = z[..., :3].mean(2, keepdims=True); z[..., :3] = z[..., :3] * (1 - m) + (g * .8 + .13 * z[..., 3:]) * np.float32([.97, 1, 1.03]) * m; return z
def tira(viva, hueso, cajas, nom, alto, eje=0.12, orden=None, guarda=(), hueco=60, blanco=246, hierro=(), ejes=None):
    """`eje`: qué parte de arriba (el sombrero) marca el centro. Los blancos encerrados (la argolla, debajo de los brazos) se vacían solos, salvo en `guarda` (la taza blanca de la Zurda; con un quinto número, sin cerrar ahí el contorno: los ojos). `orden`: en qué orden salen, [(momento, corte)]; con corte, el pie que queda a la izquierda del eje más ese corte va apagado; con ('d', corte), el de la derecha. `ejes`: el centro de cada momento, puesto a mano (Largo: la cola del gorro engaña)."""
    F = []; ims = [cv2.imread(f'{E}/{n}.jpg') if n else None for n in (viva, hueso)]; f = next(i for i in ims if i is not None).shape[1] / 1000
    for m, c in enumerate(cajas):
        par = [figura(i, c, guarda) if i is not None else None for i in ims]; hay = [p for p in par if p]; t = np.maximum.reduce([p[1] for p in hay])
        if len(hay) == 2: print(f'{nom}{m + 1}: fuera de la persona, {100 * ((par[1][1] > par[0][1]) & (cv2.dilate(par[0][1], np.ones((7, 7), U)) == 0)).sum() / par[0][1].sum():.2f} %', end=' · ')
        for p in hay:
            n, g, st, _ = cv2.connectedComponentsWithStats((p[0].min(2) > blanco).astype(U) & p[1], connectivity=4)
            for x0, y0, x1, y1, *_ in guarda: g[max(0, int((y0 - c[1]) * f)):max(0, int((y1 - c[1]) * f)), max(0, int((x0 - c[0]) * f)):max(0, int((x1 - c[0]) * f))] = 0
            for q in range(1, n):
                if st[q, 4] > hueco * (f / 2) ** 2: p[1][cv2.dilate((g == q).astype(U), np.ones((5, 5), U)) > 0] = 0
        for mm, x0, y0, x1, y1 in hierro: # lo que asoma de la mano por dentro del puño, del color del hierro
            if mm == m + 1:
                for p in hay: s = (slice(int((y0 - c[1]) * f), int((y1 - c[1]) * f)), slice(int((x0 - c[0]) * f), int((x1 - c[0]) * f))); w = p[0][s].astype(np.float32); pi = ((w[..., 2] - w[..., 0] > 38) & (w[..., 2] > 120))[..., None]; p[0][s] = np.where(pi, w.mean(2, keepdims=True) * np.float32([.56, .54, .52]), w).astype(U)
        y, x = np.where(t); Y0, Y1 = y.min(), y.max() + 1; s = np.where(t[Y0:Y0 + int((Y1 - Y0) * eje)].any(0))[0]; F.append((par, (ejes[m] - c[0]) * f if ejes else (s.min() + s.max()) / 2, Y0, Y1, x.min(), x.max() + 1))
    H = max(q[3] - q[2] for q in F); L = max(max(q[1] - q[4], q[5] - q[1]) for q in F); k = min(1, alto / H); W2, H2 = int(2 * L) + 8, H + 6
    for m, (de, corte) in enumerate(orden or [(i + 1, None) for i in range(len(F))]):
        par, cx, Y0, Y1, X0, X1 = F[de - 1]
        for p, s in zip(par, ('', '-h')):
            if not p: continue
            i, a, _ = p; a = cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3), U)).astype(np.float32), (0, 0), .8); b = (a > .5).astype(U); col = cv2.inpaint(i, cv2.dilate(1 - b, np.ones((3, 3), U)) & cv2.dilate(b, np.ones((7, 7), U)), 3, cv2.INPAINT_TELEA)
            z = np.dstack([col.astype(np.float32) * a[..., None] / 255, a]); M = np.float32([[1, 0, W2 / 2 - cx], [0, 1, H2 - 2 - Y1]]); z = cv2.warpAffine(z, M, (W2, H2)); z = z if corte is None else lejos(z, W2 / 2 + corte[1] * f, lado=-1) if isinstance(corte, tuple) else lejos(z, W2 / 2 + corte * f); z = cv2.resize(z, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
            z[..., :3] *= 255 / np.maximum(z[..., 3:], 1e-3) ; z[..., 3] *= 255; cv2.imwrite(f'{O}/{nom}{m + 1}{s}.webp', np.clip(z, 0, 255).astype(U), [cv2.IMWRITE_WEBP_QUALITY, 82])
    print(nom, (round(W2 * k), round(H2 * k)), 'escala', round(k, 3))
if __name__ == '__main__':
    tira('AJ-90', 'AJ-91', [(130, 10, 370, 325), (640, 10, 870, 325), (140, 345, 370, 662), (640, 345, 860, 662)], 'corre-f', 640)
    tira('AJ-92', 'AJ-93', [(190, 10, 385, 325), (610, 10, 815, 325), (170, 340, 375, 655), (625, 340, 825, 655)], 'corre-e', 640, orden=[(1, None), (4, None), (3, None), (2, None)], hueco=14, blanco=236, hierro=[(1, 228, 148, 243, 164), (4, 668, 472, 681, 488)])
    Q = [(70, 10, 330, 328), (395, 10, 625, 328), (680, 10, 935, 328), (70, 338, 330, 655), (393, 338, 628, 655), (680, 338, 935, 655)] # los de perfil: seis momentos
    tira('AJ-94', 'AJ-95', Q, 'zurda-p', 440, orden=[(1, None), (2, None), (3, None), (1, 0), (2, 0), (6, None)], guarda=[(97, 185, 119, 219), (424, 195, 446, 224), (748, 195, 770, 224), (250, 520, 276, 552), (420, 518, 442, 547), (744, 518, 766, 547)], hueco=14, blanco=236) # en el 4 el garfio cambia de brazo: no se usa
    tira('AJ-96', 'AJ-97', Q, 'tres-p', 440, orden=[(1, None), (2, None), (6, None), (4, 5), (5, 5), (6, 17)], hueco=14, blanco=236)
    tira('AJ-98', 'AJ-99', Q, 'mecha-p', 440, hueco=14, blanco=236)
    PELO = [q for dx, dy in ((0, 0), (326, 5), (651, 0), (0, 328), (326, 332), (659, 328)) for q in ((138 + dx, 21 + dy, 206 + dx, 57 + dy), (143 + dx, 50 + dy, 202 + dx, 100 + dy), (164 + dx, 100 + dy, 190 + dx, 200 + dy))] # doña Marea: el pelo, el ojo y la trenza son blancos de verdad
    tira('AJ-100', 'AJ-101', [(42, 10, 296, 328), (370, 10, 618, 328), (696, 10, 940, 328), (42, 338, 296, 655), (370, 338, 618, 655), (696, 338, 940, 655)], 'marea-p', 420, orden=[(3, None), (2, ('d', 10)), (5, ('d', 10)), (1, 10), (2, 10), (5, 10)], guarda=PELO, hueco=14, blanco=236)
    tira('AJ-102', 'AJ-103', [(50, 10, 325, 328), (370, 10, 630, 328), (680, 10, 945, 328), (50, 338, 325, 655), (370, 338, 632, 655), (685, 338, 945, 655)], 'bigotes-p', 380, orden=[(1, None), (2, None), (3, 0), (4, 0), (5, 10), (6, None)], hueco=14, blanco=236)
    tira('AJ-104', 'AJ-105', [(65, 10, 310, 328), (415, 10, 625, 328), (755, 10, 905, 328), (65, 338, 310, 655), (450, 338, 625, 655), (690, 338, 945, 655)], 'largo-p', 460, orden=[(1, None), (2, None), (3, None), (6, 0), (4, 0), (5, 10)], ejes=[190, 500, 816, 171, 487, 828], guarda=[(151, 50, 176, 74, 0), (447, 86, 472, 110, 0), (786, 50, 811, 72, 0), (119, 397, 141, 420, 0), (448, 397, 469, 420, 0), (796, 378, 814, 400, 0)], hueco=14, blanco=236)
    # Tanda 5: dibujos sueltos (AJ-106…109). `tira` numera; aquí cada uno es uno solo y se le quita el número
    def suelto(viva, hueso, caja, nom, alto, **k):
        tira(viva, hueso, [caja], nom, alto, **{'hueco': 14, 'blanco': 236, **k})
        for s in ('', '-h'):
            if os.path.exists(f'{O}/{nom}1{s}.webp'): os.replace(f'{O}/{nom}1{s}.webp', f'{O}/{nom}{s}.webp')
    for nom, caja, alto, g in [('zurda', (140, 8, 265, 224), 440, [(146, 138, 172, 160), (188, 28, 212, 44, 0)]), ('tres', (435, 8, 568, 224), 440, [(476, 10, 526, 72, 0)]), ('mecha', (740, 8, 858, 224), 440, [(765, 12, 815, 72, 0)]), ('marea', (140, 236, 270, 422), 420, [(178, 238, 226, 300, 0), (196, 270, 210, 350, 0)]), ('bigotes', (440, 246, 566, 422), 380, [(478, 250, 524, 300, 0)]), ('largo', (742, 224, 856, 422), 460, [(776, 226, 799, 272, 0)])]:
        suelto('AJ-106', 'AJ-107', caja, f'{nom}-t', alto, guarda=g, **({'hueco': 8, 'blanco': 222} if nom == 'largo' else {})) # de tres cuartos, para darse la vuelta
    for nom, x0, x1 in [('zurda', 70, 280), ('bigotes', 395, 610), ('largo', 715, 925)]: # el susto y la carcajada, a la misma escala entre sí (solo esqueletos)
        suelto(None, 'AJ-108', (x0, 10, x1, 332), f'{nom}-s', 460, eje=1); suelto(None, 'AJ-108', (x0, 338, x1, 660), f'{nom}-r', 460, eje=1)
    for nom, caja, g in [('mecha-v', (50, 20, 490, 330), [(150, 80, 215, 175, 0)]), ('mecha-m', (555, 28, 940, 355), [(738, 60, 815, 170, 0)]), ('marea-v', (60, 340, 460, 650), [(150, 350, 350, 450, 0)]), ('marea-r', (525, 395, 945, 645), [(525, 445, 660, 582, 0), (525, 582, 562, 625, 0)])]:
        suelto('AJ-109', None, caja, nom, 400, eje=1, guarda=g)
