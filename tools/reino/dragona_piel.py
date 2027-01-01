"""La piel de Mamá Dragón, pintada por Gemini (AS-8 espalda, AS-9 tripa, AS-10 costado, AS-11 cabeza). Uso: python3 tools/reino/dragona_piel.py <hojas> <dibujos/dragona>
Cada vista se guarda en metros del modelo y la gráfica la proyecta sobre la malla en su postura de modelar (rescate.js, `pinturaDe`). La cabeza de la AS-11 no calcaba la plantilla: se ha corregido el modelo para que case con ella."""
import sys, cv2, numpy as np
HO, O = sys.argv[1:3]; U = np.uint8; lee = lambda n: cv2.imread(f'{HO}/AS-{n}.jpg')
def rellena(im, come=5, tinta=0):
    """Quita el papel y la raya de tinta del borde, y estira el color de la piel hacia fuera."""
    c = (im.min(2) > 238).astype(U); _, g, st, _ = cv2.connectedComponentsWithStats(c, connectivity=4); bo = np.unique(np.r_[g[0], g[-1], g[:, 0], g[:, -1]]); f = np.isin(g, bo[bo > 0]) | np.isin(g, [q for q in range(1, len(st)) if st[q, 4] > 300]); d = cv2.erode((~f).astype(U), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * come + 1,) * 2), borderValue=1)
    _, l = cv2.distanceTransformWithLabels(1 - d, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); ys, xs = np.nonzero(d); q = np.zeros(l.max() + 1, int); q[l[ys, xs]] = np.arange(len(ys)); s = im[ys, xs][q[l]]; s2 = cv2.GaussianBlur(s, (0, 0), 6); k = cv2.GaussianBlur(d.astype('float32'), (0, 0), 1.5)[..., None]; return (s * k + s2 * (1 - k)).astype(U)
def guarda(n, z, q=82): cv2.imwrite(f'{O}/{n}.webp', z, [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, z.shape[1], z.shape[0], end=' · ')
def lleva(im, W, H, x0, y0, kx, ky):
    """Una lámina de W × H: su píxel (u, v) sale del punto (x0 + u·kx, y0 + v·ky) de la hoja."""
    u, v = np.meshgrid(np.arange(W, dtype=np.float32) + .5, np.arange(H, dtype=np.float32) + .5); return cv2.remap(cv2.GaussianBlur(im, (0, 0), max(.01, (abs(kx) - 1) * .5)) if abs(kx) > 1.3 else im, x0 + u * kx, y0 + v * ky, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
# espalda y tripa: 38,5 m de ancho; la tripa manda en la aleta de la cola de las dos (en la espalda salía cortada)
e, t = rellena(lee(8)), rellena(lee(9)); guarda('espalda', cv2.resize(e, (1536, 1152), interpolation=cv2.INTER_AREA)); guarda('tripa', cv2.resize(t, (1536, 1152), interpolation=cv2.INTER_AREA)[:, 384:1152])
c = rellena(lee(10)); h = c.shape[0]; guarda('costado', cv2.resize(c[int(h * .30):int(h * .70)], (1536, 461), interpolation=cv2.INTER_AREA))
# la cabeza: de lado (y de -0,6 a 3,2 m; z de -1 a 1) y de frente (x de -1,1 a 1,1), 219 px por metro en la hoja
im = lee(11); m = np.zeros(im.shape[:2], U)
for x, y, a, b in ((833, 548, 66, 48), (1958, 552, 50, 46), (2184, 552, 50, 46)): cv2.ellipse(m, (x, y), (a, b), 0, 0, 360, 255, -1)  # los ojos pintados: los de verdad son del modelo
q = cv2.inpaint(im, m, 9, cv2.INPAINT_TELEA); q[m > 0] = (q[m > 0] * .62).astype(U); q = rellena(q, 7); m = 219.
l = lleva(q, 1024, 540, 1251 - 3.64 * m, 659 - 1.13 * m, 3.8 * m / 1024, 2 * m / 540); fr = lleva(q, 512, 540, 2070 - 1.1 * m * .955, 552 - .9 * m, 2.2 * m * .955 / 512, 2.6 * m / 540)
guarda('cabeza', np.concatenate([l, fr], 1), 86); print()
