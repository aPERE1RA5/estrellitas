# Arreglos de las notas del 27 de diciembre. Uso: python3 bahia_notas.py <originales> <copia privada/ella>. Se pasa UNA vez, siempre desde los dibujos de antes (`originales`), no desde los ya arreglados.
# - `cubi-f`: la cubierta de noche sin el cielo, de la borda para abajo: por detrás suben los tentáculos (como `proa-f` al amanecer).
# - casa, anclote y barca-v: la arena pintada debajo se funde poco a poco (antes acababa en un borde claro, como una pegatina).
# - Ella vestida (privado): sin el borde claro del recorte; y los pañuelos, sin el trocito de cuello que traían pegado.
import sys, numpy as np, cv2
from PIL import Image
O, E = sys.argv[1] + '/', sys.argv[2] + '/'; D = __file__.rsplit('/', 1)[0] + '/dibujos/bahia/'
abre = lambda f: np.array(Image.open(f).convert('RGBA')).astype(np.float32); guarda = lambda f, m, q=88: Image.fromarray(np.clip(m, 0, 255).astype(np.uint8)).save(f, quality=q, method=6)
m = abre(D + 'cubierta.webp'); K = m.shape[1] / 1000; borda = [(0, 344.5), (45, 349.5), (52, 347.5), (62, 349.5), (68, 353), (120, 360.5), (170, 367.5), (243, 376), (246, 380), (245, 384), (243.5, 397), (247, 408), (263, 407), (268, 379.5), (300, 378)]
pol = borda + [(700, 378), (738, 377.5), (739.5, 384), (743, 407), (757, 407), (764, 384), (761, 377), (768, 375.5), (830, 368), (900, 359), (936, 354), (939, 349), (946, 346.5), (960, 348), (1000, 342), (1000, 667), (0, 667)]
a = np.zeros(m.shape[:2], np.uint8); cv2.fillPoly(a, [np.array([(x * K, y * K) for x, y in pol], np.int32)], 255); m[..., 3] = cv2.GaussianBlur(a, (0, 0), 1.1); guarda(D + 'cubi-f.webp', m, 86)
for n, y0, px in [('casa', .80, 34), ('anclote', .62, 40), ('barca-v', .52, 40)]:
    m = abre(O + n + '.webp'); h, w = m.shape[:2]; c = m[..., :3]; ar = (c[..., 0] > c[..., 2] + 22) & (c.min(2) > 105) & (c[..., 0] > 168); firme = np.pad((m[..., 3] > 128).astype(np.uint8), 1); d = cv2.distanceTransform(firme, cv2.DIST_L2, 5)[1:-1, 1:-1]
    ar = cv2.GaussianBlur(cv2.morphologyEx(ar.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 3); y = np.arange(h)[:, None] / h; k = np.clip((y - y0) / .08, 0, 1) * np.clip(ar * 1.6, 0, 1); fu = np.clip((d - 3) / px, 0, 1) ** 1.3; m[..., 3] *= 1 - k * (1 - fu); guarda(D + n + '.webp', m)
for n in ['viste', 'viste-arriba']:
    m = abre(O + f'ella-{n}.webp'); a = m[..., 3]; h, w = a.shape; b = np.pad(a, ((0, 0), (3, 3)), mode='constant'); b = np.pad(b, ((3, 3), (0, 0)), mode='edge') # por arriba y por abajo se junta con el otro trozo: ahí no se come nada
    den = cv2.GaussianBlur(cv2.erode(b, np.ones((5, 5), np.uint8)), (0, 0), .9)[3:-3, 3:-3]; m[..., 3] = np.minimum(a, den); guarda(E + f'ella-{n}.webp', m, 92)
for n in ['p-pan-r', 'p-pan-l']:
    m = abre(O + f'ella-{n}.webp'); c = m[..., :3]; piel = (c[..., 0] > c[..., 2] + 30).astype(np.uint8); piel = cv2.dilate(cv2.morphologyEx(piel, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)), np.ones((3, 3), np.uint8)); m[..., 3] *= 1 - cv2.GaussianBlur(piel.astype(np.float32), (0, 0), .6); guarda(E + f'ella-{n}.webp', m, 92)
