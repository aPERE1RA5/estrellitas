"""La piel de Luna, pintada por Gemini sobre las plantillas de gemini-luna.mjs (AK-2 espalda, AK-3 tripa, AK-4 cara), y las cuatro caras de ella para el casco (AK-6, privadas).
Uso, después de blender/manta.py:  python3 tools/reino/luna_piel.py <carpeta con AK-2…4.jpg> tools/reino/dibujos/manta [carpeta privada para caras.webp]
La espalda y la tripa van en piel.webp, como antes. La cara va aparte (rostro.webp) y se proyecta de frente: cuánto manda en cada vértice (hacia dónde mira y si no la tapa una aleta) se apunta en el color rojo de manta.bin."""
import json, sys
import cv2, numpy as np
HO, DIB = sys.argv[1], sys.argv[2]
def lee(n): return cv2.imread(f'{HO}/AK-{n}.jpg')
def rellena(im, come, aletas=0):
    """Quita el fondo turquesa y la raya de tinta del borde, y estira el color de la piel hacia fuera."""
    f = np.median(np.concatenate([im[:60].reshape(-1, 3), im[-20:].reshape(-1, 3)]), 0); fuera = (np.abs(im.astype(float) - f).sum(-1) < 60).astype('uint8')
    n, l, st, _ = cv2.connectedComponentsWithStats(fuera, connectivity=4); fondo = np.zeros_like(fuera); h, w = fuera.shape
    for i in range(1, n):
        x, y, a, b = st[i, :4]
        if x == 0 or y == 0 or x + a == w or y + b == h: fondo[l == i] = 1
    den = cv2.erode(1 - cv2.morphologyEx(fondo, cv2.MORPH_CLOSE, np.ones((3, 3), 'uint8')), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * come + 1,) * 2), borderValue=1)
    if aletas:  # en las aletas de la cabeza se quita más borde (el brillo de la tinta y los ojos pintados): ahí se juntan la espalda y la tripa
        mas = cv2.erode(den, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * aletas + 1,) * 2)); m = w / 5.6; x = np.abs(np.arange(w) - w / 2) / m; cab = np.outer(np.arange(h) < h / 2 - .20 * m, (x > .36) & (x < .72)); den[cab] = mas[cab]
    _, l = cv2.distanceTransformWithLabels(1 - den, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); ys, xs = np.nonzero(den); q = np.zeros(l.max() + 1, int); q[l[ys, xs]] = np.arange(len(ys)); s = im[ys, xs][q[l]]
    s2 = cv2.GaussianBlur(s, (0, 0), 5); k = cv2.GaussianBlur(den.astype('float32'), (0, 0), 1.5)[..., None]; return (s * k + s2 * (1 - k)).astype('uint8')
def trozo(im, ancho, cx, cy, dw, dh, W, H):
    """El trozo de dw × dh metros con centro en (cx, cy) metros, de una lámina que abarca `ancho` metros."""
    h, w = im.shape[:2]; m = w / ancho; M = np.float32([[W / dw / m, 0, W / 2 - (w / 2 + cx * m) * W / dw / m], [0, H / dh / m, H / 2 - (h / 2 + cy * m) * H / dh / m]]); return cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE)
CZ, LZ = .12, 2.8  # lo que abarca la textura de delante a atrás (centro y largo), con la punta de la cola dentro
arr, aba = trozo(rellena(lee(2), 6, 17), 5.6, 0, .28 - CZ, 5.2, LZ, 2048, 1024), trozo(rellena(lee(3), 6, 17)[:, ::-1], 5.6, 0, .28 - CZ, 5.2, LZ, 2048, 1024)  # la tripa se ve desde abajo: del revés
arr[int(.56 * 1024):int(.94 * 1024), int(.981 * 2048):] = (72, 48, 32); cv2.imwrite(DIB + '/piel.webp', np.concatenate([arr, aba]), [cv2.IMWRITE_WEBP_QUALITY, 86])
ALTO, MEDIO = 2.3 / 3, .085; cv2.imwrite(DIB + '/rostro.webp', trozo(rellena(lee(4), 6), 2.3, 0, -(MEDIO - .02), 2.3, ALTO, 1536, 512), [cv2.IMWRITE_WEBP_QUALITY, 88])
# Cuánto manda la cara en cada vértice
J = json.load(open(DIB + '/manta.json'))['mallas']['luna']; B = bytearray(open(DIB + '/manta.bin', 'rb').read()); T = np.dtype([('p', '<i2', 3), ('a', '<i2'), ('n', 'i1', 4), ('u', '<u2', 2), ('c', 'u1', 4)])
V = np.frombuffer(B, T, J['vertices'], J['en']); I = np.frombuffer(B, '<u2', J['indices'], J['en'] + J['vertices'] * 20).reshape(-1, 3); P = V['p'] / 32767 * J['escala']; N = V['n'][:, :3] / 127.; G = 400
D = np.full((G, 3 * G), -9., 'float32'); pix = np.stack([(P[:, 0] + 1.15) / 2.3 * 3 * G, (MEDIO + ALTO / 2 - P[:, 1]) / ALTO * G], 1)
for t in I[np.argsort(P[I, 2].mean(1))]:  # de atrás a delante: queda la profundidad de lo primero que se ve de frente
    if P[t, 2].max() > .2 and np.abs(P[t, 0]).min() < 1.15: cv2.fillConvexPoly(D, np.round(pix[t]).astype('int32'), float(P[t, 2].mean()))
D = cv2.erode(cv2.dilate(D, np.ones((3, 3))), np.ones((3, 3))); x, y = (np.clip(pix[:, i].round().astype(int), 0, n - 1) for i, n in ((0, 3 * G), (1, G))); su = lambda a, b, v: (lambda q: q * q * (3 - 2 * q))(np.clip((v - a) / (b - a), 0, 1))
k = su(.18, .50, N[:, 2]) * su(1.13, .85, np.abs(P[:, 0])) * su(.10, .05, D[y, x] - P[:, 2]) * su(.25, .5, P[:, 2]); V = V.copy(); V['c'][:, 0] = np.round(k * 255)
cu = (V['c'][:, 1] == 0) & (V['u'][:, 0] != round(.985 * 65535)); v = (CZ + LZ / 2 - P[:, 2]) / LZ; V['u'][cu, 0] = np.round((P[cu, 0] + 2.6) / 5.2 * 65535); V['u'][cu, 1] = np.round((np.clip(v[cu], .002, .998) / 2 + (V['u'][cu, 1] > 32767) * .5) * 65535)
B[J['en']:J['en'] + J['vertices'] * 20] = V.tobytes(); open(DIB + '/manta.bin', 'wb').write(B); print('vértices de la cara', int((k > .5).sum()))
if len(sys.argv) > 3:  # sonríe, parpadea, se asombra y se ríe: sin el fondo claro, para que detrás se vea el casco por dentro
    im = lee(6); g = im.max(-1); gr = cv2.GaussianBlur(g, (0, 0), 3) > 95; n, l, st, c = cv2.connectedComponentsWithStats(gr.astype('uint8')); o = sorted(range(1, n), key=lambda i: -st[i, 4])[:4]; o = sorted(o, key=lambda i: (st[i, 1] // 500, st[i, 0])); A = np.zeros((1024, 1024, 4), 'uint8')
    for i, q in enumerate(o):
        x, y, w, h = st[q, :4]; print('cara', x, y, w, h); t = cv2.resize(im[y:y + h, x:x + w], (512, 512), interpolation=cv2.INTER_AREA); f = t.astype(int); cl = ((f.max(-1) - f.min(-1) < 34) & (f.max(-1) > 90)).astype('uint8'); yy, xx = np.mgrid[:512, :512]; r = np.hypot(xx - 255.5, yy - 255.5); cl[r > 250] = 1
        m, L = cv2.connectedComponents(cl, connectivity=4); fon = np.isin(L, np.unique(L[(r > 250)])) & (cl > 0); fon |= np.isin(L, [q for q in range(1, m) if (L == q).sum() > 12 and np.median(r[L == q]) > 175]); fon = cv2.dilate(fon.astype('uint8'), np.ones((3, 3))) > 0; al = cv2.GaussianBlur((~fon).astype('float32'), (0, 0), .9); al = np.clip((al - .35) / .5, 0, 1); _, lb = cv2.distanceTransformWithLabels((al < .95).astype('uint8'), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); ys, xs = np.nonzero(al >= .95); z = np.zeros(lb.max() + 1, int); z[lb[ys, xs]] = np.arange(len(ys)); t = t[ys, xs][z[lb]]
        A[i // 2 * 512:i // 2 * 512 + 512, i % 2 * 512:i % 2 * 512 + 512] = np.dstack([t, (al * 255).astype('uint8')])
    cv2.imwrite(sys.argv[3] + '/caras.webp', A, [cv2.IMWRITE_WEBP_QUALITY, 88])
