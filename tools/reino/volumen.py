# Da volumen a los dibujos: infla cada silueta (lo ancho sale redondo y grueso, lo fino queda fino) y hace una malla que lleva su propia pintura.
# Uso: python3 tools/reino/volumen.py <dibujos/zona> <salida.json> nombre[:grueso[:detalle[:puntos]]] …   (grueso 1 = redondo del todo; detalle = cuánto sobresale lo claro; puntos = filas de la malla)
import sys, json, base64, pathlib, numpy as np, cv2
from scipy.sparse import coo_matrix; from scipy.sparse.linalg import spsolve
def infla(m):  # ∇²u = −2 dentro de la silueta y 0 fuera; la altura es √u: un palo sale cilindro y un círculo, casi una esfera
    ys, xs = np.nonzero(m); N = len(ys); num = -np.ones(m.shape, int); num[ys, xs] = np.arange(N); f, c, v = [np.arange(N)], [np.arange(N)], [np.full(N, 4.)]
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)): q = num[ys + dy, xs + dx]; k = q >= 0; f.append(np.arange(N)[k]); c.append(q[k]); v.append(np.full(k.sum(), -1.))
    u = np.zeros(m.shape); u[ys, xs] = spsolve(coo_matrix((np.concatenate(v), (np.concatenate(f), np.concatenate(c)))).tocsr(), np.full(N, 2.)); return np.sqrt(np.maximum(u, 0))
def malla(ruta, grueso=.7, detalle=.0, filas=26):
    im = cv2.imread(str(ruta), cv2.IMREAD_UNCHANGED); H, W = im.shape[:2]; k = 150 / max(H, W); w, h = max(8, round(W * k)), max(8, round(H * k)); P = 3; p = cv2.copyMakeBorder(cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA), P, P, P, P, cv2.BORDER_CONSTANT)
    a = p[..., 3] > 110; m = cv2.morphologyEx(a.astype('u1'), cv2.MORPH_CLOSE, np.ones((5, 5), 'u1')) > 0; m[[0, -1]] = 0; m[:, [0, -1]] = 0; z = infla(m) * grueso
    if detalle: l = cv2.GaussianBlur(p[..., :3].astype('f4').mean(2), (0, 0), 1.6) - cv2.GaussianBlur(p[..., :3].astype('f4').mean(2), (0, 0), 9); z += np.clip(l / 40, -1, 1) * detalle * np.minimum(z, 8)
    z = cv2.GaussianBlur(np.maximum(z, 0).astype('f4'), (0, 0), 1.1); gy, gx = np.gradient(z); n = np.dstack([-gx, gy, np.ones_like(z)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    F = filas; C = max(4, round(F * w / h)); Y = np.linspace(0, h, F + 1); X = np.linspace(0, w, C + 1); b = cv2.dilate((p[..., 3] > 8).astype('u1'), np.ones((3, 3), 'u1')); ind = {}; V = []; T = []
    def punto(i, j):
        if (i, j) not in ind: ind[i, j] = len(V); y, x = Y[i] + P - .5, X[j] + P - .5; q = lambda A: cv2.remap(A.astype('f4'), np.float32([[x]]), np.float32([[y]]), cv2.INTER_LINEAR)[0, 0]; N = q(n); V.append((X[j] / w, 1 - Y[i] / h, q(z) / h, *(N / np.linalg.norm(N))))
        return ind[i, j]
    for i in range(F):
        for j in range(C):
            if b[int(Y[i]) + P:int(np.ceil(Y[i + 1])) + P, int(X[j]) + P:int(np.ceil(X[j + 1])) + P].any(): A, B, D, E = punto(i, j), punto(i, j + 1), punto(i + 1, j), punto(i + 1, j + 1); T += [A, D, B, B, D, E]
    V = np.array(V); return empaqueta(V[:, 0], V[:, 1], V[:, 2], V[:, 0], V[:, 1], V[:, 3:], T)
def empaqueta(x, y, z, u, v, n, T):  # 16 bytes por punto: x, y, z (÷8192), u, v (÷8192) y normal (÷127)
    d = np.zeros(len(x), dtype=[('p', '<i2', 3), ('t', '<i2', 2), ('n', 'i1', 3), ('_', 'i1', 3)]); d['p'] = np.round(np.c_[x, y, z] * 8192).clip(-32768, 32767); d['t'] = np.round(np.c_[u, v] * 8192).clip(-32768, 32767); d['n'] = np.round(np.asarray(n) * 127)
    b = lambda q: base64.b64encode(q.tobytes()).decode(); return {'v': b(d), 'i': b(np.array(T, '<u2')), 'n': len(T)}
if __name__ == '__main__':
    d, sale = map(pathlib.Path, sys.argv[1:3]); o = {}
    for q in sys.argv[3:]: n, *r = q.split(':'); o[n] = malla(d / f'{n}.webp', *(f(x) for f, x in zip((float, float, int), r)))
    sale.write_text(json.dumps(o, separators=(',', ':'))); print(len(o), 'volúmenes,', sum(x['n'] for x in o.values()) // 3, 'triángulos,', sale.stat().st_size // 1024, 'KB')
