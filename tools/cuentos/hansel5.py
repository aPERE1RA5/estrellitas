"""Hansel y Gretel: arreglos tras la segunda prueba de la familia (30 dic.). Va después de hansel4.py; no cambia ningún dibujo anterior, solo añade.
Uso: python3 tools/cuentos/hansel5.py <fotos-privadas/cuentos/hansel> <cuentos/hansel> [solo…]
f-casa = la casa de dulce entera · b-andaS b-mandaS b-rieS = la bruja sin gafas (se le rompen al estornudar) · b-cuelga b-mano1|2 q-labio = agarrada a la boca del horno."""
import sys, cv2, numpy as np, hojas as H
from hojas import U, guarda, quiere, cajas, lamina
H.abre(*sys.argv[1:3], 'AM', 'cajas.json', sys.argv[3:]); O = sys.argv[2]
def lee(n): z = cv2.imread(f'{O}/{n}.webp', -1).astype(np.float32) / 255; z[..., :3] *= z[..., 3:]; return z
def todo(n, z, q=88): guarda(n, z.astype(np.float32), [0, 0, z.shape[1], z.shape[0]], q)
def zona(h, w, P, b=1.): m = np.zeros((h, w), U); cv2.fillPoly(m, [np.int32(P)], 255, cv2.LINE_AA); return cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), b)[..., None]
def encima(f, s): return s + f * (1 - s[..., 3:])
lamina(34, 'f-casa')

def singafas(n, elipses, lineas, g=4):  # la montura es una línea fina: se borra y se rellena con la piel de alrededor
    z = cv2.imread(f'{O}/{n}.webp', -1); m = np.zeros(z.shape[:2], U)
    for x, y, a, b, r in elipses: cv2.ellipse(m, ((x, y), (2 * a, 2 * b), r), 255, g, cv2.LINE_AA)
    for l in lineas: cv2.polylines(m, [np.int32(l)], False, 255, g, cv2.LINE_AA)
    c = z.astype(np.float32); c[..., :3] = cv2.inpaint(z[..., :3], (m > 60).astype(U), 3, cv2.INPAINT_TELEA); c /= 255; c[..., :3] *= c[..., 3:]; todo(n + 'S', c)
if quiere('b-mandaS'): singafas('b-manda', [(304.5, 162, 13, 13.5, 0), (341, 162, 9, 14, 0)], [[(270, 156), (291, 159)], [(318, 157), (332, 158)]])
if quiere('b-rieS'): singafas('b-rie', [(147, 87, 13.5, 13.5, 0), (189, 80, 7.5, 11, -15)], [[(118, 94), (134, 90)], [(160, 83), (182, 77)]], 6)
if quiere('b-andaS'):  # a cada paso, la cabeza de la bruja a tientas (b-ciega): encajan por el sombrero
    z, c = lee('b-anda'), lee('b-ciega'); W, A = 468, 632; h, w = c.shape[:2]; cab = c * zona(h, w, [(118, 0), (385, 0), (385, 130), (345, 195), (300, 210), (275, 196), (240, 200), (222, 196), (205, 192), (178, 186), (152, 172), (126, 150), (118, 60)], 1.5)
    M = np.vstack([cv2.getRotationMatrix2D((135, 64), -6, 1), [0, 0, 1]]); K = .92
    for i, (px, py) in enumerate(((219, 15), (219, 50), (219, 13), (219, 13), (220, 51), (219, 13))):
        f = z[i // 3 * A:(i // 3 + 1) * A, i % 3 * W:(i % 3 + 1) * W]; T = np.float64([[K, 0, px], [0, K, py], [0, 0, 1]]) @ M @ np.float64([[1, 0, -140], [0, 1, 0], [0, 0, 1]]); s = cv2.warpAffine(cab, T[:2].astype(np.float32), (W, A), flags=cv2.INTER_AREA)
        y = py - 13; f *= 1 - zona(A, W, [(200, 0), (W, 0), (W, 196 + y), (352, 196 + y), (325, 186 + y), (300, 150 + y), (250, 128 + y), (200, 128 + y)], 1); f[:] = encima(f, s)
    guarda('b-andaS', z, [0, 0, W, A], 86); cajas['b-andaS.tira'] = cajas['b-anda.tira']

if quiere('b-cuelga'):
    z, c = lee('b-asoma'), lee('b-cae'); h, w = z.shape[:2]
    for n, G in (('b-mano1', [(212, 512), (243, 500), (266, 545), (302, 580), (320, 640), (306, 674), (272, 668), (252, 664), (232, 656), (220, 636), (238, 600), (230, 560)]), ('b-mano2', [(384, 525), (414, 496), (442, 520), (464, 560), (468, 600), (455, 637), (438, 627), (424, 614), (393, 592), (396, 570), (384, 545)])):
        G = np.array(G) / 1.7; m = zona(h, w, G, .8); piel = ((z[..., 2] > .5) & (z[..., 2] > z[..., 0] * 1.08)).astype(U); piel = cv2.dilate(cv2.morphologyEx(piel, cv2.MORPH_OPEN, np.ones((2, 2), U)), np.ones((3, 3), U)).astype(np.float32); piel = cv2.GaussianBlur(piel, (0, 0), .6)[..., None]
        x0, y0 = G.min(0).astype(int) - 2; x1, y1 = G.max(0).astype(int) + 3; todo(n, (z * m * piel)[y0:y1, x0:x1][:, ::-1]); print(n, [int(v) for v in (x0, y0, x1, y1)])
    P = np.zeros((h + 20, w + 60, 4), np.float32); P[20:, :w] = z; h, w = P.shape[:2]
    P *= 1 - zona(h, w, [(215, 0), (w, 0), (w, 190), (425, 196), (390, 246), (352, 238), (312, 214), (284, 190), (262, 150), (222, 150)], 1); P *= 1 - zona(h, w, [(0, 430), (w, 430), (w, h), (0, h)], 4)  # del delantal para abajo, dentro del horno
    cab = c * zona(*c.shape[:2], [(322, 14), (400, 0), (460, 0), (520, 62), (590, 66), (585, 110), (548, 135), (540, 175), (520, 210), (478, 212), (452, 196), (430, 176), (396, 168), (362, 142), (340, 122), (338, 104), (392, 86), (390, 50), (330, 40)], 1.2)
    T = cv2.getRotationMatrix2D((425, 135), -6, .97); T[:, 2] += np.array([320, 178]) - (425, 135); todo('b-cuelga', encima(P, cv2.warpAffine(cab, T, (w, h), flags=cv2.INTER_AREA))[:, ::-1])  # mirando hacia los niños
if quiere('q-labio'):  # los dientes de abajo, el caramelo y el escalón: van por delante de ella
    f = cv2.imread(f'{O}/f-horno.webp').astype(np.float32) / 255; x0, y0, x1, y1 = 1385, 820, 1850, 1075; c = f[y0:y1, x0:x1]; h, w = c.shape[:2]; Y, X = np.mgrid[:h, :w]; Y = Y + y0; X = X + x0
    B, G, R = cv2.split(cv2.GaussianBlur(c, (0, 0), .8)); m = ((R > B * 1.12) & (Y > 830)).astype(U); m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), U)), cv2.MORPH_OPEN, np.ones((5, 5), U)); m[(Y > 952)] = 1; m[(X < 1405) | (X > 1822)] = 1
    n, g, st, _ = cv2.connectedComponentsWithStats(m); m = (g == 1 + st[1:, 4].argmax()).astype(U); a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), .9)[..., None]; guarda('q-labio', np.dstack([c * a, a]), [x0, y0, x1, y1], 90)
H.cierra()
