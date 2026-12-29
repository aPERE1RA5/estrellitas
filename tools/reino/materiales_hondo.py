# Los materiales de lo hondo: tablas de barco (AJ-33, ya en dibujos/barco), roca del abismo (la de AK-15, sin flores), nácar (hecho con números) y losa y coral de la ciudad.
# Uso: python3 tools/reino/materiales_hondo.py <carpeta dibujos>
import sys, numpy as np, cv2
D = sys.argv[1]; T = 1024; lee = lambda f: cv2.imread(f'{D}/{f}')
def guarda(n, a): cv2.imwrite(f'{D}/hondo/{n}.webp', a.clip(0, 255).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 80])
a = lee('barco/madera.webp').astype('f4'); guarda('tabla', a * 1.35 + 6)
c = lee('ciudad/coral.webp'); h = cv2.cvtColor(c, cv2.COLOR_BGR2HSV); f = (((h[..., 0] < 88) | (h[..., 0] > 120)) & (h[..., 1] > 58)).astype('u1'); f = cv2.dilate(cv2.morphologyEx(f, cv2.MORPH_CLOSE, np.ones((13, 13), 'u1')), np.ones((11, 11), 'u1'))
g = np.tile(c, (3, 3, 1))[T - 128:2 * T + 128, T - 128:2 * T + 128]; m = np.tile(f, (3, 3))[T - 128:2 * T + 128, T - 128:2 * T + 128]; e = cv2.resize(g, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); r = cv2.inpaint(e, cv2.resize(m, None, fx=.5, fy=.5, interpolation=cv2.INTER_NEAREST), 5, cv2.INPAINT_TELEA)
R = np.random.default_rng(4); r = cv2.resize(r, (T + 256, T + 256), interpolation=cv2.INTER_CUBIC).astype('f4'); tos = cv2.cvtColor(cv2.resize(lee('relieve/tosca.webp'), (T, T)), cv2.COLOR_BGR2GRAY).astype('f4') if False else None
gr = np.zeros((T, T), 'f4')
for q, k in ((8, 1), (16, .8), (32, .6), (64, .5), (128, .4)): n = R.normal(size=(q, q)).astype('f4'); n = np.tile(n, (3, 3)); n = cv2.resize(n, (3 * T, 3 * T), interpolation=cv2.INTER_CUBIC)[T:2 * T, T:2 * T]; gr += k * (1 - 2 * abs(n / 2).clip(0, 1))
gr = (gr - gr.mean()) / gr.std(); r = r[128:-128, 128:-128]; mm = cv2.GaussianBlur(f.astype('f4'), (0, 0), 6)[..., None]; r = r * (1 + gr[..., None] * (.05 + .14 * mm)); y = r.mean(2, keepdims=True); r = y + (r - y) * .55; guarda('roca', r * np.array([.86, .80, .74]))
# nácar: capas finas que cambian de rosa a verde agua, siempre claras
y, x = np.mgrid[0:T, 0:T] / T * 2 * np.pi; w = np.sin(x + 1.2 * np.sin(y)) + .7 * np.sin(2 * y + np.sin(3 * x)) + .5 * np.sin(3 * x - 2 * y + 1); b = w * 2.2 + .12 * gr; k = np.dstack([.5 + .5 * np.sin(b * .55 + p) for p in (0, 2.0, 4.1)]); s = .5 + .5 * np.sin(w * 9 + .5 * gr)
guarda('nacar', 255 * (np.array([.86, .84, .86]) - .02 + .10 * k * np.array([1, .9, 1]) - .05 * s[..., None] + .012 * gr[..., None]))
