# El castillo del Jardín, en piezas con su sitio en profundidad: torres y cúpulas redondas, muralla que se va hacia atrás, balcón que sale. La pintura es la de siempre, proyectada de frente.
# Uso: python3 tools/reino/castillo.py <dibujos/jardin>   (añade «castillo» a volumen.json; medidas en la lámina de 1375×1400)
import sys, json, pathlib, numpy as np; sys.path.insert(0, str(pathlib.Path(__file__).parent)); from volumen import empaqueta
W, H = 1375, 1400; X, Y, Z, U, N, T = [], [], [], [], [], []
def rejilla(px, pz, pu, py):  # filas × columnas de puntos → malla con sus normales
    f, c = px.shape; b = len(X); P = np.dstack([px, -py, pz]); du = np.gradient(P, axis=1); dv = np.gradient(P, axis=0); n = np.cross(dv, du); n /= np.linalg.norm(n, axis=2, keepdims=True) + 1e-9; n *= np.where(n[..., 2:] < 0, -1, 1)
    for l, v in ((X, px / W), (Y, 1 - py / H), (Z, pz / H), (U, pu / W)): l += list(v.ravel())
    N.extend(n.reshape(-1, 3)); T.extend(x for i in range(f - 1) for j in range(c - 1) for a in [b + i * c + j] for x in (a, a + c, a + 1, a + 1, a + c, a + c + 1))
def torre(xc, zc, perfil, filas=46, lados=17):  # redonda de verdad: `perfil` = altura en la lámina → radio
    ys, rs = map(np.array, zip(*perfil)); y = np.unique(np.concatenate([np.linspace(ys[0], ys[-1], filas), ys])); r = np.interp(y, ys, rs); t = np.linspace(-np.pi / 2, np.pi / 2, lados)
    x = xc + r[:, None] * np.sin(t); z = zc + r[:, None] * np.cos(t); borde = (r + np.where(r > 25, 9, 14))[:, None]; x = np.hstack([xc - borde, x, xc + borde]); z = np.hstack([np.full_like(borde, zc), z, np.full_like(borde, zc)]); rejilla(x, z, x, np.repeat(y[:, None], x.shape[1], 1))
def plano(xs, zs, us, y0, y1, filas=8): x, z, u = (np.repeat(np.array(q, float)[None], filas, 0) for q in (xs, zs, us)); rejilla(x, z, u, np.repeat(np.linspace(y0, y1, filas)[:, None], x.shape[1], 1))
torre(687, -230, [(0, 78), (150, 78), (156, 14), (186, 22), (205, 52), (236, 116), (300, 150), (400, 184), (450, 187), (490, 174), (524, 151), (556, 150), (580, 135), (800, 138), (1010, 142)], 60, 21)
CENTRO = [(374, 5), (450, 22), (492, 72), (550, 104), (640, 128), (690, 121), (716, 101), (748, 100), (772, 87), (1000, 91), (1288, 96), (1300, 104), (1398, 118)]; LADO = [(572, 4), (636, 18), (672, 66), (750, 101), (820, 115), (850, 104), (862, 91), (900, 91), (912, 80), (1240, 84), (1256, 94), (1340, 112)]
for x in (396, 977): torre(x, -30, CENTRO)
for x in (145, 1227): torre(x, -230, LADO)
for a, b, c, d in ((160, 310, -210, -40), (1215, 1065, -210, -40)): xs = np.linspace(a, b, 6); k = np.sign(b - a); plano([a - k * 30, *xs, b + k * 40], [c - 34, *np.linspace(c, d, 6), d + 20], [a + k * 30, *xs, b - k * 40], 934, 1345)  # la muralla de los lados
for a, b in ((501, 562), (814, 873)): xs = np.linspace(a, b, 13); d = np.minimum(xs - 501, 873 - xs); px = np.repeat(xs[None], 8, 0); y = np.interp(d, [0, 6, 20, 40, 62], [850, 815, 782, 752, 738]); rejilla(px, px * 0 - 150 + 30 * np.sin(d / 62 * np.pi / 2), px, y + (1010 - y) * np.linspace(0, 1, 8)[:, None])  # las matas de detrás
xs = np.linspace(487, 887, 21); plano(xs, np.zeros(21), xs, 1000, 1398, 10)  # la fachada, con su puerta
xs = np.linspace(476, 898, 61); d = abs(xs - 687); sube = np.interp(d, [0, 34, 46, 84, 88, 172, 177, 999], [902, 930, 938, 938, 897, 897, 936, 936]); baja = np.interp(d, [0, 14, 40, 80, 130, 165, 999], [1074, 1062, 1054, 1047, 1035, 1014, 1014])
k = np.linspace(0, 1, 14)[:, None]; y = sube + (baja - sube) * k; q = 78 * np.sqrt(np.maximum(0, 1 - (d / 214) ** 2)); px = np.repeat(xs[None], 14, 0); rejilla(px, 1 + q * (1 - np.clip((k - .55) / .45, 0, 1) ** 2), px, y)  # el balcón, con el borde de su barandilla y de la hoja
f = pathlib.Path(sys.argv[1]) / 'volumen.json'; o = json.loads(f.read_text()) if f.exists() else {}; o['castillo'] = empaqueta(np.array(X), np.array(Y), np.array(Z), np.array(U), np.array(Y), np.array(N), T); f.write_text(json.dumps(o, separators=(',', ':'))); print('castillo:', len(T) // 3, 'triángulos')
