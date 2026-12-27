# La pintura de la cara de pirata: tres capas sueltas (cicatriz, barba de tizón y pecas) pintadas a pincel sobre su cara, con la piel asomando por debajo.
# Uso: python3 tools/reino/bahia_cara.py <carpeta de ella>   (lo de ella, solo en la copia privada). Medidas sobre `ella-viste` ampliada (`K`, `X0`).
import sys, os
import cv2, numpy as np
P = sys.argv[1]; v = cv2.imread(os.path.join(P, 'ella-viste.webp'), -1); H, W = v.shape[:2]; K = W * .76 / 900; X0 = int(W * .12); Q = 3; q = np.random.default_rng(8)
caja = (225, 230, 675, 520); w, h = (caja[2] - caja[0]) * 2, (caja[3] - caja[1]) * 2; at = lambda p: (np.array(p, np.float32) - [caja[0], caja[1]]) * 2
def curva(p, n=60):
    p = at(p); t = np.linspace(0, 1, n)[:, None]; return p[0] * (1 - t) ** 2 + 2 * p[1] * t * (1 - t) + p[2] * t * t
def pincel(m, pts, g, a=1.0):  # un trazo que entra fino, se ensancha y sale fino
    c = np.zeros_like(m)
    for i in range(len(pts) - 1):
        k = np.sin(np.pi * (i + .5) / len(pts)) ** .6; cv2.line(c, tuple(np.round(pts[i] * 8).astype(int).tolist()), tuple(np.round(pts[i + 1] * 8).astype(int).tolist()), 1.0, max(1, int(round(g * k))), cv2.LINE_AA, 3)
    return np.maximum(m, c * a)
grano = cv2.GaussianBlur(q.random((h, w)).astype(np.float32), (0, 0), 2.2); grano = (grano - grano.min()) / (grano.max() - grano.min()); papel = .72 + .5 * grano
def capa(n, m, color, tope):
    a = np.clip(cv2.GaussianBlur(m, (0, 0), 1.1) * papel, 0, 1) * tope * 255; im = np.dstack([np.full((h, w), c, np.float32) for c in color[::-1]] + [a]).astype(np.uint8)
    cv2.imwrite(os.path.join(P, f'ella-c-{n}.webp'), im, [cv2.IMWRITE_WEBP_QUALITY, 92]); return im
z = lambda: np.zeros((h, w), np.float32)
m = pincel(z(), curva([(556, 296), (598, 330), (618, 398)]), 13)
for y, x in ((318, 580), (344, 597), (371, 609)): m = pincel(m, curva([(x - 21, y + 9), (x, y + 3), (x + 19, y - 9)], 24), 8, .9)
cic = capa('cicatriz', m, (150, 38, 44), .8)
m = z()  # la barba, a rayitas de tizón que siguen la mandíbula
jaw = [(258, 372), (300, 440), (360, 486), (450, 503), (540, 486), (600, 440), (642, 372)]; J = np.concatenate([np.linspace(a, b, 30) for a, b in zip(jaw, jaw[1:])]); reg = z(); cv2.fillPoly(reg, [np.round(at([(262, 372), (300, 432), (360, 478), (450, 496), (540, 478), (600, 432), (638, 372), (606, 384), (566, 416), (520, 446), (450, 454), (380, 446), (334, 416), (294, 384)])).astype(np.int32)], 1.0); s = cv2.GaussianBlur(reg, (0, 0), 9)
for _ in range(420):
    x, y = q.uniform(255, 645), q.uniform(368, 500); X, Y = at((x, y)).astype(int)
    if not (0 <= X < w and 0 <= Y < h) or q.random() > s[Y, X]: continue
    a = np.pi / 2 - (x - 450) / 200 * .75 + q.normal(0, .16); l = q.uniform(8, 17); m = np.maximum(m, 0); cv2.line(m, tuple(at((x, y)).astype(int).tolist()), tuple(at((x + np.cos(a) * l, y + np.sin(a) * l)).astype(int).tolist()), float(q.uniform(.55, .95)), 6, cv2.LINE_AA)
dentro = z(); cv2.fillPoly(dentro, [np.round(at([(252, 300), (262, 372), (302, 438), (362, 484), (450, 501), (538, 484), (598, 438), (638, 372), (650, 300)])).astype(np.int32)], 1.0); m = np.maximum(m, s * .4) * dentro
bar = capa('barba', m, (84, 52, 36), .72)
m = z()
for x, y, r in ((286, 320, 5.5), (312, 340, 4.5), (300, 303, 4), (336, 322, 5), (350, 346, 4), (274, 344, 3.8), (560, 322, 5), (588, 340, 4.5), (598, 304, 4), (622, 322, 5.5), (546, 346, 4), (626, 346, 3.8), (438, 292, 3.8), (462, 298, 3.6)): cv2.circle(m, tuple(at((x, y)).astype(int).tolist()), int(r * 2), 1.0, -1, cv2.LINE_AA)
pec = capa('pecas', m, (134, 74, 40), .78)
cx, by, hh = X0 + (caja[0] + caja[2]) / 2 * K, caja[3] * K, (caja[3] - caja[1]) * K; print('sitio:', round((cx - W / 2) / 1000 - .0012, 4), round((H - by) / 1000 - .001, 4), round(hh / 1000, 4))
if len(sys.argv) > 2:  # una muestra para mirarla
    z0 = cv2.resize(v[:int(945 * K), X0:X0 + int(900 * K), :3], (900, 945)).astype(np.float32); o = []
    for c in ([cic], [bar], [pec], [cic, bar, pec]):
        i = z0.copy()
        for l in c: l2 = cv2.resize(l, (450, 290)).astype(np.float32); a = l2[..., 3:] / 255; r = i[caja[1]:caja[3], caja[0]:caja[2]]; r[:] = r * (1 - a) + l2[..., :3] * a
        o.append(i[150:560, 150:750])
    cv2.imwrite(sys.argv[2], np.vstack([np.hstack(o[:2]), np.hstack(o[2:])]))
