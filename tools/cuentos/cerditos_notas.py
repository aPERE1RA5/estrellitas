"""Los tres cerditos: arreglos tras la primera prueba de la familia (30 dic.). Va después de cerditos_largo.py, una sola vez por dibujo (sale de lo que aquel deja).
Uso: python3 tools/cuentos/cerditos_notas.py <fotos-privadas/cuentos/cerditos> <cuentos/cerditos> [solo…]
w-anda = más cuerpo y menos cabeza · w-gorro = el lobo con el sombrero puesto · o-diana = dónde tirar la manzana · q-dedos|ojillo|hocico|cola|larga = lo que asoma por la pared, con la sombra de donde sale."""
import sys, cv2, numpy as np, hojas as H
from hojas import U, guarda, quiere, cajas
H.abre(*sys.argv[1:3], 'AN', 'cajas-2.json', sys.argv[3:]); O = sys.argv[2]
def lee(n):  # con el color ya multiplicado por su transparencia
    z = cv2.imread(f'{O}/{n}.webp', -1).astype(np.float32) / 255; z[..., :3] *= z[..., 3:]; return z
def encima(f, s, m=None):
    if m is not None: s = s * m[..., None]
    return s + f * (1 - s[..., 3:])
def todo(n, z, q=88): guarda(n, z.astype(np.float32), [0, 0, z.shape[1], z.shape[0]], q)
def mancha(h, w, P, b=1.2): m = np.zeros((h * 2, w * 2), U); cv2.fillPoly(m, [np.int32(np.array(P) * 2)], 255, cv2.LINE_AA); return cv2.GaussianBlur(cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, (0, 0), b)

if quiere('w-anda'):
    z = lee('w-anda'); W, A, N, D = 545, 576, 640, 40; o = np.zeros((A * 2, N * 3, 4), np.float32)
    if z.shape[1] == W * 3:
        X, Y = np.meshgrid(np.arange(N, dtype=np.float32) - D, np.arange(A, dtype=np.float32))
        for i in range(6):
            f = z[i // 3 * A:(i // 3 + 1) * A, i % 3 * W:(i % 3 + 1) * W]; dy = 34 if i % 3 == 1 else 0; y = Y - dy
            eje = np.interp(y, [150, 200, 330, 400, 560], [385, 362, 285, 290, 290]).astype(np.float32); s = np.interp(y, [140, 210, 300, 380, 470, 560], [1.25, 1.5, 1.42, 1.3, 1.16, 1.12]).astype(np.float32); T = np.interp(y, [180, 300, 380, 470], [62, 58, 90, 400]).astype(np.float32)
            t = X - eje; bx = eje + np.where(abs(t) < T * s, t / s, np.sign(t) * (abs(t) - T * s + T)); K = .85; hx, hy = 405 + (X - 412) / K, 190 + dy + (Y - 190 - dy) / K
            w = np.clip((y - 150) / 55, 0, 1); w = w * w * (3 - 2 * w); w = np.where((X > 440) & (y < 182), 0, w)  # el hocico va entero con la cabeza
            w = cv2.GaussianBlur(w.astype(np.float32), (0, 0), 3); o[i // 3 * A:(i // 3 + 1) * A, i % 3 * N:(i % 3 + 1) * N] = cv2.remap(f, (hx * (1 - w) + bx * w).astype(np.float32), (hy * (1 - w) + Y * w).astype(np.float32), cv2.INTER_CUBIC, borderValue=(0, 0, 0, 0)).clip(0, 1)
        guarda('w-anda', o, [0, 0, N, A]); cajas['w-anda.tira'] = [cajas['w-anda.tira'][0] + D, cajas['w-anda.tira'][1], N, A]

if quiere('w-gorro'):  # la copa y el ala de delante, por encima de la frente; el ala de detrás, por detrás de la cabeza
    z = lee('w-relame'); h, w = z.shape[:2]; p = np.zeros((h + 110, w + 60, 4), np.float32); p[110:, 30:w + 30] = z; h, w = p.shape[:2]
    g = lee('o-espanta')[:190, 100:460]; gh, gw = g.shape[:2]
    m0 = mancha(gh, gw, [(20, 128), (56, 104), (90, 84), (102, 60), (118, 22), (140, 6), (175, 4), (222, 10), (232, 60), (245, 82), (290, 92), (322, 118), (318, 140), (290, 156), (262, 158), (244, 140), (232, 96), (210, 90), (120, 90), (104, 118), (100, 168), (60, 156), (38, 142)])
    m1 = mancha(gh, gw, [(20, 126), (34, 104), (60, 98), (92, 82), (102, 60), (114, 22), (140, 4), (175, 4), (224, 6), (232, 60), (245, 78), (290, 86), (322, 108), (318, 120), (280, 108), (240, 94), (200, 86), (160, 84), (120, 90), (92, 100), (60, 112), (36, 128)])
    M = cv2.getRotationMatrix2D((172, 88), -15, .98); M[:, 2] += np.array([30 + 142, 110 + 62]) - (172, 88); pon = lambda s: cv2.warpAffine(s, M, (w, h), flags=cv2.INTER_AREA)
    de, tr = pon(g * m1[..., None]), pon(g * m0[..., None]); tr[..., :3] *= .62; f = pon(np.dstack([mancha(gh, gw, [(30, 130), (110, 80), (230, 80), (316, 116), (300, 146), (250, 150), (180, 150), (100, 160), (50, 146)]) * v for v in (.13, .21, .29, 1)])); tr = encima(f, tr); so = cv2.GaussianBlur(cv2.warpAffine(de[..., 3], np.float32([[1, 0, -3], [0, 1, 13]]), (w, h)), (0, 0), 6)[..., None] * .5
    c = p.copy(); c[..., :3] *= 1 - so; c = encima(encima(tr, c), de)
    for P in ([(200, 158), (228, 142), (268, 138), (262, 170), (240, 222), (205, 200)],): c = encima(c, p, mancha(h, w, P, 1))  # la oreja de este lado asoma por encima del ala
    todo('w-gorro', c)

if quiere('o-diana'):  # aros de tiza dorada, con la manzana en medio
    K = 512; a = np.zeros((K, K), np.float32); r = np.random.default_rng(4); an = np.linspace(0, 2 * np.pi, 220)
    def aro(R, g, b=1.): P = [(256 + np.cos(t) * (R + 2.5 * np.sin(5 * t + R)), 256 + np.sin(t) * (R + 2.5 * np.cos(4 * t))) for t in an]; cv2.polylines(a, [np.int32(np.array(P) * 8)], True, b, g, cv2.LINE_AA, 3)
    aro(196, 20); aro(112, 16)
    cv2.circle(a, (256, 256), 34, 1., -1, cv2.LINE_AA)
    bo = cv2.GaussianBlur(cv2.dilate(a, np.ones((13, 13), U)), (0, 0), 2) * .85; z = np.dstack([np.full((K, K), v, np.float32) * bo for v in (.05, .16, .3)] + [bo]); z = encima(z, np.dstack([a * v for v in (.35, .86, 1.)] + [a])); todo('o-diana', cv2.resize(z, (320, 320), interpolation=cv2.INTER_AREA))

if quiere('q-dedos'):  # salen de lo oscuro: arriba, negro; hacia las uñas, su color
    z = lee('q-dedos'); h, w = z.shape[:2]; a = (z[..., 3] > .5).astype(U); ce = cv2.morphologyEx(cv2.copyMakeBorder(a, 0, 0, 9, 9, cv2.BORDER_CONSTANT), cv2.MORPH_CLOSE, np.ones((7, 7), U)); ll = np.zeros_like(ce); cv2.drawContours(ll, cv2.findContours(ce, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], -1, 1, -1); ll = cv2.erode(ll, np.ones((3, 3), U))[:, 9:-9]; ll[:int(h * .6)] = 0; ll = cv2.GaussianBlur(ll.astype(np.float32), (0, 0), 1); z = encima(np.dstack([ll * v for v in (.3, .34, .37)] + [ll]), z)  # las uñas, macizas
    y = np.linspace(0, 1, h)[:, None, None]; k = np.clip((y - .06) / .5, 0, 1); z[..., :3] *= .06 + .8 * k * k * (3 - 2 * k); todo('q-dedos', z)

if quiere('q-ojillo'):  # el hueco de la cerradura: canto de hierro, sombra por dentro y el ojo al fondo
    z = lee('q-ojillo'); K = 240; m = (z[..., 3] > .5).astype(U); d = cv2.distanceTransform(m, cv2.DIST_L2, 5); f = np.clip((d - 3) / 40, 0, 1); f = .04 + .9 * f; so = np.clip((np.arange(K)[:, None] - 25) / 75, .12, 1); z[..., :3] *= (f * so)[..., None]
    fu = cv2.distanceTransform(1 - m, cv2.DIST_L2, 5); bo = (np.clip(11 - fu, 0, 1) * (1 - m)).astype(np.float32); lu = np.clip((np.arange(K)[:, None] + np.arange(K)[None]) / (2 * K), 0, 1); v = .1 + .34 * lu * (fu > 4); todo('q-ojillo', encima(np.dstack([bo * v * 1.05, bo * v, bo * v * .95, bo]), z))

if quiere('q-hocico'):  # una cabeza de verdad detrás del cristal: negra de noche, con los ojos encendidos, y solo el morro, que aprieta, coge la luz de dentro
    z = lee('q-hocico'); h, w = z.shape[:2]; HH, WW = 900, 900; r = np.random.default_rng(7); X, Y = np.meshgrid(np.arange(WW, dtype=np.float32), np.arange(HH, dtype=np.float32))
    cab = [(120, 900), (90, 700), (110, 560), (150, 430), (170, 330), (140, 180), (165, 60), (190, 20), (260, 110), (330, 215), (450, 190), (570, 215), (640, 110), (710, 20), (735, 60), (760, 180), (730, 330), (750, 430), (790, 560), (810, 700), (780, 900)]
    m = np.zeros((HH, WW), U); cv2.fillPoly(m, [np.int32(cab)], 255, cv2.LINE_AA)
    for (x0, y0), (x1, y1) in zip(cab, cab[1:]):  # el pelo del borde
        for t in np.linspace(0, 1, 26): x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t; q = np.array([x - 450, y - 640]); q /= np.linalg.norm(q); L = r.uniform(10, 34); s = np.array([-q[1], q[0]]) * 9; e = np.array([x, y]) + q * L + s * r.uniform(-1, 1) + (0, 12); cv2.fillPoly(m, [np.int32([(x + s[0], y + s[1]), (x - s[0], y - s[1]), e])], 255, cv2.LINE_AA)
    m = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 1.5); tx = cv2.GaussianBlur(r.normal(size=(HH, WW)).astype(np.float32), (0, 0), sigmaX=2, sigmaY=11); tx /= tx.std(); lu = np.exp(-((X - 450) ** 2 + (Y - 620) ** 2) / 2 / 210 ** 2); v = .055 + .16 * lu + .012 * tx
    c = np.dstack([m * v * 1.35, m * v * 1.08, m * v, m]).clip(0, 1)
    for s in (-1, 1):  # los ojos
        x, y = 450 + s * 128, 392; P = lambda a, b: (x + s * a, y + b); A_ = mancha(HH, WW, [P(-62, 26), P(-20, -14), P(30, -34), P(66, -38), P(44, 4), P(0, 28)], 1.5); d = np.hypot(X - x - s * 2, Y - y + 4); g = np.clip(1.15 - d / 70, .25, 1); pu = np.clip((d - 13) / 3, 0, 1); br = np.exp(-((X - x - s * 2 + 8) ** 2 + (Y - y + 14) ** 2) / 2 / 5 ** 2)
        so = cv2.GaussianBlur(A_, (0, 0), 16)[..., None] * [0., .16, .2, 0.]; c[..., :3] += (so[..., :3] * m[..., None]); c = encima(c, np.dstack([A_ * (.08 * g * pu + br), A_ * (.7 * g * pu + br), A_ * (.93 * g * pu + br), A_]).clip(0, 1))
    k = 1.0; s = cv2.resize(z, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); sh, sw = s.shape[:2]; x0, y0 = 450 - sw // 2, 640 - sh // 2; u, q = np.meshgrid(np.linspace(-1, 1, sw), np.linspace(-1, 1, sh)); R = np.hypot(u / .98, (q - .02) / 1.02); f = np.clip((1 - R) / .42, 0, 1); f = (f * f * (3 - 2 * f)).astype(np.float32); s[..., :3] *= (np.array([.92, .82, .76]) * (.35 + .65 * f[..., None])); c[y0:y0 + sh, x0:x0 + sw] = encima(c[y0:y0 + sh, x0:x0 + sw], s, f)
    todo('q-hocico', cv2.resize(c, (640, 640), interpolation=cv2.INTER_AREA), 84)

for q in ('q-cola', 'q-larga'):  # la raíz sale de debajo de la puerta: a oscuras
    if quiere(q):  # y estrecha, que cabe por la rendija
        z = lee(q); h, w = z.shape[:2]; X, Y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)); k = np.clip(X / w / .34, 0, 1); k = k * k * (3 - 2 * k); ce = h * (.3 if q == 'q-cola' else .5)
        z = cv2.remap(z, X, (ce + (Y - (h / 2 * (1 - k) + ce * k)) / (.3 + .7 * k)).astype(np.float32), cv2.INTER_CUBIC, borderValue=(0, 0, 0, 0)).clip(0, 1); z[..., :3] *= (.3 + .7 * np.clip(X / w / .22, 0, 1))[..., None]; todo(q, z)
H.cierra() if hasattr(H, 'cierra') else None
