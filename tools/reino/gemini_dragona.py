"""Plantillas planas de Mamá Dragón para que Gemini le pinte la piel (orden AS): espalda, tripa, costado sin alas y cabeza (de lado y de frente). Sin Blender: pinta los triángulos de dragona.bin en su postura de modelar.
Uso: python3 tools/reino/gemini_dragona.py <carpeta de salida>   (deja también vistas.json: qué punto del modelo cae en cada píxel)"""
import json, os, sys
import numpy as np
from PIL import Image
aqui = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(aqui, 'dibujos/dragona'); J = json.load(open(D + '/dragona.json')); B = open(D + '/dragona.bin', 'rb').read(); SAL = sys.argv[1]; os.makedirs(SAL, exist_ok=True)
T = np.dtype([('p', '<i2', 4), ('n', 'i1', 4), ('uv', '<u2', 2), ('c', 'u1', 4), ('h', 'u1', 4), ('w', 'u1', 4)]); NOM = [h[0] for h in J['huesos']]; M = {}
for n, i in J['mallas'].items():
    a = np.frombuffer(B, T, i['vertices'], i['en']); t = np.frombuffer(B, '<u2', i['indices'], i['en'] + i['vertices'] * 28).reshape(-1, 3)
    c = a['c'][:, :3] / 255.0
    if n == 'lona': c = np.tile([0.66, 0.50, 0.80], (len(a), 1))
    if n == 'ojos': c = np.tile([0.95, 0.62, 0.10], (len(a), 1))
    M[n] = (a['p'][:, :3] / 32767 * i['escala'], a['n'][:, :3] / 127.0, c, t, a['h'][np.arange(len(a)), a['w'].argmax(1)])
ALA = np.array([x[:4] == 'ala2' or x[:2] == 'de' for x in NOM])
def vista(w, h, centro, ancho, R, U, sin_alas=False, solo=None):
    R, U = np.array(R, float), np.array(U, float); F = np.cross(R, U); k = w / ancho; im = np.ones((h, w, 3)); z = np.full((h, w), -1e9)  # F mira hacia quien ve
    for n, (p, nn, c, t, hu) in M.items():
        q = p - np.array(centro); x, y, d = q @ R * k + w / 2, h / 2 - q @ U * k, q @ F
        for tri in t:
            if sin_alas and (ALA[hu[tri]].any() or (n == 'lona' and p[tri, 2].max() < 7 and p[tri, 2].min() > -12)): continue
            if solo is not None and p[tri, 2].min() < solo: continue
            X, Y = x[tri], y[tri]; x0, x1, y0, y1 = max(int(X.min()), 0), min(int(X.max()) + 2, w), max(int(Y.min()), 0), min(int(Y.max()) + 2, h)
            if x0 >= x1 or y0 >= y1: continue
            s = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0])
            if abs(s) < 1e-9: continue
            gx, gy = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5); b = ((gx - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (gy - Y[0])) / s; g = ((X[1] - X[0]) * (gy - Y[0]) - (gx - X[0]) * (Y[1] - Y[0])) / s; a = 1 - b - g
            dz = a * d[tri[0]] + b * d[tri[1]] + g * d[tri[2]]; m = (a >= -.001) & (b >= -.001) & (g >= -.001) & (dz > z[y0:y1, x0:x1])
            if not m.any(): continue
            N = a[..., None] * nn[tri[0]] + b[..., None] * nn[tri[1]] + g[..., None] * nn[tri[2]]; C = a[..., None] * c[tri[0]] + b[..., None] * c[tri[1]] + g[..., None] * c[tri[2]]
            l = np.abs(N @ F) if n == 'lona' else np.clip(N @ F, 0, 1); col = C * (.42 + .68 * l[..., None]); im[y0:y1, x0:x1][m] = np.clip(col, 0, 1)[m]; z[y0:y1, x0:x1][m] = dz[m]
    ta = z < -1e8; v = np.where(ta, -99, z); e = (np.abs(np.diff(v, axis=0, prepend=v[:1])) > .35) | (np.abs(np.diff(v, axis=1, prepend=v[:, :1])) > .35); im[e] *= .25
    return Image.fromarray((im * 255).astype('uint8'))
V = {'espalda': (2752, 2064, [0, 0, -0.9], 38.5, [-1, 0, 0], [0, 0, 1]), 'tripa': (2752, 2064, [0, 0, -0.9], 38.5, [1, 0, 0], [0, 0, 1]), 'costado': (2752, 1152, [0, 0, -1.0], 30, [0, 0, 1], [0, 1, 0], True), 'cab-lado': (1376, 1376, [0, 2.0, 10.0], 6.8, [0, 0, 1], [0, 1, 0], True, 6.4), 'cab-frente': (1376, 1376, [0, 2.0, 10.0], 6.4, [1, 0, 0], [0, 1, 0], True, 6.4)}
if __name__ == '__main__':
    from multiprocessing import Pool
    with Pool(4) as P: r = P.starmap(vista, V.values())
    for n, im in zip(V, r): im.save(f'{SAL}/plantilla-{n}.png')
    o = Image.new('RGB', (2752, 1376), 'white'); o.paste(r[3], (0, 0)); o.paste(r[4], (1376, 0)); o.save(f'{SAL}/plantilla-cabeza.png'); json.dump(V, open(f'{SAL}/vistas.json', 'w'))
