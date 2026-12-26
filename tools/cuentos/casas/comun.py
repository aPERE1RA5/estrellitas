"""Lo común a las casas en 3D de los cuentos: la cámara de la lámina, y sacar de cada trozo pintado una pieza maciza (su contorno, con grueso).
Las piezas usan como pintura la propia lámina: quietas, se ven exactamente igual que el dibujo."""
import cv2, json, base64, pathlib, numpy as np
from PIL import Image
AQ = pathlib.Path(__file__).parent; CU = AQ.parents[2] / 'cuentos/cerditos'; CAJAS = json.load(open(CU / 'cajas.json')); Y, X = np.mgrid[0:1333, 0:2000]
def lamina(n): return np.array(Image.open(CU / f'{n}.webp').convert('RGB').resize((2000, 1333)))
def encima(base, n):
    q = CAJAS[n]; q = q['caja'] if isinstance(q, dict) else q; i = np.array(Image.open(CU / f'{n}.webp').convert('RGBA').resize((q[2] - q[0], q[3] - q[1]))).astype(float); a = i[..., 3:] / 255; f = base.copy().astype(float); z = f[q[1]:q[3], q[0]:q[2]]; z[:] = i[..., :3] * a + z * (1 - a); return f.round().astype(np.uint8)
def pol(P): m = np.zeros((1333, 2000), np.uint8); cv2.fillPoly(m, [np.round(np.array(P)).astype(np.int32)], 1); return m > 0
def hierba(F, zona, ys, color):
    """Rellena `zona` con prado (el de la lámina del camino, H), pasado a los colores de `color`; más claro a lo lejos."""
    H = lamina('H-fondo')[782:925, 640:1130].astype(float); H = cv2.resize(H, None, fx=.8, fy=.8); h, w = H.shape[:2]; c = color.reshape(-1, 3).astype(float); g = H.mean(-1); g = (g - g.mean()) / g.std(); est = H - H.mean((0, 1)); H = c.mean(0) + (est / est.std((0, 1)) * .55 + g[..., None] * .45) * c.std(0) * .62
    fila = np.concatenate([H, H[:, ::-1]], 1); T = np.zeros_like(F); alto = ys[1] - ys[0]; dif = 40
    for k, y in enumerate(range(ys[0] - 10, 1333, h - dif)):
        capa = np.tile(np.roll(fila, k * 263, 1), (1, 3, 1))[:, :2000]; m = min(h, 1333 - y); a = np.clip(np.arange(m) / dif, 0, 1)[:, None, None] if k else np.ones((m, 1, 1)); T[y:y + m] = capa[:m] * a + T[y:y + m] * (1 - a)
    lejos = np.clip((Y - ys[0]) / alto, 0, 1)[..., None]; T = T * (.62 + .38 * lejos) + np.array([214, 214, 150]) * (.38 * (1 - lejos)); z = zona & (Y >= ys[0]); a = cv2.GaussianBlur(cv2.dilate(z.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(np.float32), (0, 0), 5)[..., None]; return T * a + F * (1 - a)
class Camara:
    def __init__(s, k):
        K = json.load(open(AQ / f'camara-{k}.json')); s.K = K; s.C, s.r, s.u, s.w = [np.array(K[q]) for q in 'Cruw']; s.f = K['f']; s.W, s.L, s.H, s.HR, s.o, s.e, s.He, s.t = [K[q] for q in ['W', 'L', 'H', 'HR', 'o', 'e', 'He', 't']]
        b = np.array([s.W / 2 + s.e, s.HR + s.t - s.He, 0]); s.pend = b / np.linalg.norm(b); n = np.array([-s.pend[1], s.pend[0], 0]); s.pl = dict(RL=(n, n @ np.array([-s.e, s.He, 0])), RR=(np.array([0, 0, 1.]), -s.o), WF=(np.array([0, 0, 1.]), 0.), WL=(np.array([1., 0, 0]), 0.), SU=(np.array([0, 1., 0]), 0.))
    def rayo(s, x, y): x, y = np.asarray(x, float), np.asarray(y, float); return ((x - 1000) / s.f)[..., None] * s.r - ((y - 666.5) / s.f)[..., None] * s.u + s.w
    def corta(s, x, y, plano): n, d0 = s.pl[plano]; d = s.rayo(x, y); return s.C + d * ((d0 - s.C @ n) / (d @ n))[..., None]
    def proy(s, P): d = np.asarray(P, float) - s.C; z = d @ s.w; return np.stack([1000 + s.f * (d @ s.r) / z, 666.5 - s.f * (d @ s.u) / z], -1)
    def tejado(s, x, y): P = s.corta(x, y, 'RL'); return P[..., 2] + s.o, (P - np.array([-s.e, s.He, 0])) @ s.pend # a lo largo, y subiendo desde el alero
def cortes(oscuro, a, b, lo, hi):
    """Las rayas oscuras mejor puestas entre a y b, separadas entre lo y hi (programación dinámica)."""
    n = len(oscuro); best = np.full(n, -1e9); prev = np.zeros(n, int); best[a] = 0
    for i in range(a + lo, b + 1):
        j = np.arange(max(a, i - hi), i - lo + 1); v = best[j]; k = v.argmax()
        if v[k] > -1e8: best[i] = v[k] + (oscuro[i] if i < b else 0) - .15; prev[i] = j[k]
    i = b if best[b] > -1e8 else int(np.nonzero(best > -1e8)[0].max()); r = [i]
    while i > a: i = prev[i]; r.append(i)
    return r[::-1]
def rellena(lab, libre, cara):
    """Lo que ha quedado suelto, a la pieza más cercana de su misma cara."""
    for c in np.unique(cara[libre & (lab < 0)]):
        m = (cara == c); hay = m & (lab >= 0)
        if not hay.any(): continue
        _, idx = cv2.distanceTransformWithLabels((~hay).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); tab = np.zeros(idx.max() + 1, int); tab[idx[hay]] = lab[hay]; f = m & libre & (lab < 0); lab[f] = tab[idx[f]]
def orejas(P):
    """Triángulos de un contorno sin agujeros."""
    n = len(P); V = list(range(n)); T = []; cr = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    if sum(P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1] for i in range(n)) < 0: V.reverse()
    while len(V) > 3:
        for k in range(len(V)):
            a, b, c = V[k - 1], V[k], V[(k + 1) % len(V)]
            if cr(P[a], P[b], P[c]) <= 1e-9: continue
            if any(cr(P[a], P[b], P[q]) >= 0 and cr(P[b], P[c], P[q]) >= 0 and cr(P[c], P[a], P[q]) >= 0 for q in V if q not in (a, b, c)): continue
            T.append((a, b, c)); V.pop(k); break
        else: k = min(range(len(V)), key=lambda k: abs(cr(P[V[k - 1]], P[V[k]], P[V[(k + 1) % len(V)]]))); T.append((V[k - 1], V[k], V[(k + 1) % len(V)])); V.pop(k)
    return T + [tuple(V)]
def contorno(m, fino=1.6, crece=1):
    m = m.astype(np.uint8); ys, xs = np.nonzero(m); a, b = max(0, xs.min() - 4), max(0, ys.min() - 4); z = np.pad(m[b:ys.max() + 5, a:xs.max() + 5], 1); z = cv2.dilate(z, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * crece + 1,) * 2)) if crece else z
    cs, _ = cv2.findContours(z, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=cv2.contourArea); p = cv2.approxPolyDP(c, fino, True)[:, 0].astype(float)
    return p + [a - .5, b - .5] if len(p) >= 3 else None
def maciza(cam, P, plano, grueso, mueve=None, sale=0., rayo=False):
    """Una pieza maciza: el contorno P (en puntos de la lámina) puesto en su plano, y su grueso hacia dentro. Devuelve vértices, pintura y triángulos."""
    n = len(P); D = cam.rayo(P[:, 0], P[:, 1]); D /= np.linalg.norm(D, axis=-1, keepdims=True); no = cam.pl[plano][0]; no = no * np.sign(no @ (cam.C - cam.corta(P[:1, 0], P[:1, 1], plano)[0])); fr = cam.corta(P[:, 0], P[:, 1], plano); fr = fr + D * (sale / (D @ -no))[:, None] * -1; at = fr - no * grueso if not rayo else fr + D * (grueso / (D @ -no))[:, None] # con `rayo`, el grueso queda justo detrás de la cara: quieta, no se ve nada que no esté en la lámina
    if mueve: fr, at = mueve(fr), mueve(at)
    T = orejas(P); cen2 = P.mean(0); d = cen2 - P; l = np.linalg.norm(d, axis=1, keepdims=True); den = P + d / np.maximum(l, 1) * np.minimum(5, l * .5)
    v = np.vstack([fr, at]); uv = np.vstack([P, P]); som = [1.] * n + [.8] * n; t = [q for a in T for q in a] + [q + n for a in T for q in (a[0], a[2], a[1])]
    for i in range(n): j = (i + 1) % n; z = len(v); v = np.vstack([v, fr[i], fr[j], at[j], at[i]]); uv = np.vstack([uv, den[i], den[j], den[j], den[i]]); som += [.84] * 4; t += [z, z + 1, z + 2, z, z + 2, z + 3]
    # todas las caras miran hacia fuera, para que la luz caiga bien
    c = v.mean(0); t = np.array(t).reshape(-1, 3); a, b, e = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; nn = np.cross(b - a, e - a); eje = (fr - at).mean(0); fuera = np.zeros(len(t)); nt = len(T)
    fuera[:nt] = nn[:nt] @ eje; fuera[nt:2 * nt] = -(nn[nt:2 * nt] @ eje); fuera[2 * nt:] = ((nn[2 * nt:]) * ((a + b + e)[2 * nt:] / 3 - c)).sum(1); t[fuera < 0] = t[fuera < 0][:, [0, 2, 1]]
    return v, uv, som, t
def guarda(sale, nombre, piezas, extra={}):
    """piezas: [dict(tipo, cara, v, uv, som, t, osc)] → un archivo pequeño: medidas en milímetros y pintura en décimas de punto."""
    b = lambda a, t: base64.b64encode(np.concatenate(a).astype(t).tobytes()).decode(); c = [p['v'].mean(0) for p in piezas]
    J = dict(n=len(piezas), tipo=[p['tipo'] for p in piezas], c=np.round(c, 3).tolist(), nv=[len(p['v']) for p in piezas], nt=[len(p['t']) for p in piezas], osc=[round(p.get('osc', 1), 2) for p in piezas], v=b([np.round((p['v'] - q) * 1000).ravel() for p, q in zip(piezas, c)], '<i2'), uv=b([np.round(p['uv'] * 10).ravel() for p in piezas], '<i2'), som=b([np.round(np.array(p['som']) * 100) for p in piezas], 'u1'), t=b([p['t'].ravel() for p in piezas], 'u1' if max(len(p['v']) for p in piezas) < 256 else '<u2'), t16=max(len(p['v']) for p in piezas) >= 256, **extra)
    f = sale / nombre; json.dump(J, open(f, 'w'), separators=(',', ':')); print(nombre, len(piezas), 'piezas', sum(J['nt']), 'triángulos', f.stat().st_size // 1024, 'KB')
def ver(rgb, lab, f, caja): rng = np.random.default_rng(2); col = rng.integers(30, 255, (lab.max() + 1, 3)); v = rgb.copy(); m = lab >= 0; v[m] = v[m] * .45 + col[lab[m]] * .55; a, b, c, d = caja; Image.fromarray(v[b:d, a:c]).save(f)
