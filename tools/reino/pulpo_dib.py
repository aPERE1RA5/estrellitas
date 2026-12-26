# Pintura del pulpo gigante en 3D. Uso: python3 tools/reino/pulpo_dib.py <carpeta de hojas AJ> <salida>
# Saca de las láminas: la piel de los tentáculos (se repite a lo largo), la cabeza seria y la colorada con su relieve, y el ojo.
import sys, json, base64, cv2, numpy as np
from scipy import ndimage as nd
B, S = sys.argv[1:3]; lee = lambda n: cv2.imread(f'{B}/{n}.jpg').astype(np.float32); rnd = np.random.default_rng(7); N = 1024
guarda = lambda n, a, c=86: cv2.imwrite(f'{S}/{n}.webp', np.clip(a, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, c])
s, c, b18 = lee('AJ-15'), lee('AJ-16'), lee('AJ-18')
# --- La piel: trozos de la frente, sin su luz, cosidos por donde menos se nota (y que se repitan por los cuatro lados)
f = s[205:560, 1045:1375]; f = f / cv2.GaussianBlur(f, (0, 0), 45) * f.mean((0, 1)); P, O = 210, 80; paso = P - O; n = 8; T = n * paso; o = np.zeros((T, T, 3), np.float32); hay = np.zeros((T, T), bool)
fu = [f, f[:, ::-1], f[::-1], f[::-1, ::-1]]
def corte(e): # el camino de menos diferencia, de arriba abajo
    a = e.copy()
    for i in range(1, len(a)): a[i] += np.minimum(np.minimum(np.r_[1e9, a[i - 1, :-1]], a[i - 1]), np.r_[a[i - 1, 1:], 1e9])
    r = [int(a[-1].argmin())]
    for i in range(len(a) - 2, -1, -1): j = r[-1]; k = max(0, j - 1); r.append(k + int(a[i, k:j + 2].argmin()))
    return np.array(r[::-1])
for j in range(n):
    for i in range(n):
        Y, X = np.ix_((np.arange(P) + j * paso) % T, (np.arange(P) + i * paso) % T); v, h = o[Y, X], hay[Y, X]; mejor = None
        for _ in range(260):
            g = fu[rnd.integers(4)]; y, x = rnd.integers(g.shape[0] - P), rnd.integers(g.shape[1] - P); t = g[y:y + P, x:x + P]; d = (((t - v) ** 2).sum(2) * h).sum()
            if mejor is None or d < mejor[0]: mejor = (d, t)
        t = mejor[1]; e = ((t - v) ** 2).sum(2); m = np.ones((P, P), np.float32); I = np.arange(P)
        if h[P // 2, :O].all(): q = corte(e[:, :O]); m *= I[None] >= q[:, None]
        if h[P // 2, -O:].all(): q = corte(e[:, -O:]); m *= I[None] <= P - O + q[:, None]
        if h[:O, P // 2].all(): q = corte(e[:O].T); m *= I[:, None] >= q[None]
        if h[-O:, P // 2].all(): q = corte(e[-O:].T); m *= I[:, None] <= P - O + q[None]
        m = np.where(h, cv2.GaussianBlur(m, (0, 0), 3.5), 1)[..., None]; o[Y, X] = v * (1 - m) + t * m; hay[Y, X] = True
piel = cv2.resize(o, (N, N), interpolation=cv2.INTER_CUBIC)
for _ in range(70): # las motas redondas y oscuras de la lámina
    x, y, r = rnd.integers(N), rnd.integers(N), 5 + 19 * rnd.random() ** 2; q, an, e = np.mgrid[-34:35, -34:35], rnd.random() * 3, .65 + .3 * rnd.random(); a, b_ = q[1] * np.cos(an) + q[0] * np.sin(an), (q[0] * np.cos(an) - q[1] * np.sin(an)) / e; w = np.arctan2(b_, a); d = np.hypot(a, b_) - r * (1 + .07 * np.sin(3 * w + x) + .05 * np.sin(5 * w + y))
    m = np.clip(.5 - d / 2, 0, 1) * .42 + np.exp(-(d / 1.3) ** 2) * .3; Y, X = np.ix_((y + np.arange(-34, 35)) % N, (x + np.arange(-34, 35)) % N); piel[Y, X] = piel[Y, X] * (1 - m[..., None]) + np.array([52, 30, 92.]) * m[..., None]
# la parte de dentro, más clara, como en la lámina; con su raya ondulada a cada lado. V = 0 es el lomo y V = 0,5 las ventosas
V = np.arange(N)[:, None] / N; U = np.arange(N)[None] / N; on = .012 * np.sin(U * 2 * np.pi * 5) + .007 * np.sin(U * 2 * np.pi * 11 + 1); d = np.abs(V - .5) - .175 - on
su = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); k = su(.035, -.03, d)[..., None]; g = piel.mean(2, keepdims=True); clara = np.array([163, 170, 224.]) * (g / g.mean()) ** .55
piel = piel * (1 - k) + clara * k; r = np.exp(-(d / .0045) ** 2)[..., None] * .62; piel = piel * (1 - r) + np.array([48, 26, 62.]) * r; r = np.exp(-((d + .022) / .007) ** 2)[..., None] * .35; piel = piel * (1 - r) + np.array([205, 208, 244.]) * r
# percebes y corales de la lámina del ojo, pegados en el lomo
def pega(x0, y0, x1, y1, u, v, an):
    q = b18[y0:y1, x0:x1].astype(np.uint8).copy(); m = np.full(q.shape[:2], cv2.GC_PR_BGD, np.uint8); H, W = m.shape; m[int(H * .2):int(H * .8), int(W * .2):int(W * .8)] = cv2.GC_PR_FGD; hsv = cv2.cvtColor(q, cv2.COLOR_BGR2HSV); m[(hsv[..., 0] > 12) & (hsv[..., 0] < 40) & (hsv[..., 2] > 110) & (hsv[..., 1] < 130)] = cv2.GC_FGD; m[[0, -1]] = 0; m[:, [0, -1]] = 0
    cv2.grabCut(q, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); m = nd.binary_fill_holes(np.isin(m, (1, 3))); l, nn = nd.label(m); m = l == 1 + np.argmax(nd.sum(m, l, range(1, nn + 1))); e = an / W; R = cv2.getRotationMatrix2D((0, 0), 0, e); w, h = an, int(H * e); q = cv2.resize(q, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32); m = cv2.GaussianBlur(cv2.resize(m.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA), (0, 0), .7)
    pon = lambda M, C, dx=0, dy=0: piel.__setitem__(np.ix_((np.arange(h) + int(v * N) + dy) % N, (np.arange(w) + int(u * N) + dx) % N), (lambda z: z * (1 - M[..., None]) + C * M[..., None])(piel[np.ix_((np.arange(h) + int(v * N) + dy) % N, (np.arange(w) + int(u * N) + dx) % N)])); pon(cv2.GaussianBlur(m, (0, 0), 4) * .55, np.array([40, 22, 48.]), 3, 5); pon(m, q)
PER = [(400, 165, 550, 300), (535, 155, 685, 285), (385, 300, 510, 435), (500, 290, 590, 375), (390, 445, 460, 530), (455, 415, 525, 495)]
for i, u, v, an in ((1, .10, .97, 104), (0, .185, .02, 92), (3, .12, .07, 62), (4, .25, .955, 46), (2, .62, .90, 88), (5, .70, .87, 50), (4, .55, .13, 44), (3, .86, .05, 58)): pega(*PER[i], u, v, an)
guarda('piel', piel)
# --- La cabeza: recorte, relieve inflado y sus dos caras (la seria y la colorada son calco)
y0, y1, x0, x1 = 150, 1512, 145, 2350
def alfa(a):
    bl = a.min(2) > 236; l, _ = nd.label(bl); fuera = np.unique(np.r_[l[0], l[-1], l[:, 0], l[:, -1]]); m = np.isin(l, fuera[fuera > 0]); tam = nd.sum(bl, l, range(l.max() + 1)); m |= (l > 0) & (tam[l] > 90); m = nd.binary_dilation(m, iterations=2); m = ~m; q, k = nd.label(m); m = q == 1 + np.argmax(nd.sum(m, q, range(1, k + 1))); return m
A = alfa(s) & alfa(c); A[:, :x0] = 0; A = A[y0:y1, x0:x1]; W, H = 1536, round(1536 * (y1 - y0) / (x1 - x0)); al = cv2.GaussianBlur(cv2.resize(A.astype(np.float32), (W, H), interpolation=cv2.INTER_AREA), (0, 0), .6)
for n_, a in (('cabeza', s), ('cabeza2', c)):
    a = a[y0:y1, x0:x1]; i = nd.distance_transform_edt(~nd.binary_erosion(A, iterations=2), return_distances=False, return_indices=True); a = a[i[0], i[1]]; guarda(n_, np.dstack([cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA), al * 255]), 88)
q = cv2.resize(A.astype(np.uint8), (440, 272), interpolation=cv2.INTER_NEAREST); q = np.pad(q, ((2, 60), (2, 2)), mode='edge'); q[0] = 0; d = cv2.distanceTransform(q, cv2.DIST_L2, 5)[2:274, 2:-2]; R = 82.; z = np.sqrt(np.clip(1 - (1 - np.clip(d / R, 0, 1)) ** 2, 0, 1)); z = cv2.GaussianBlur(z.astype(np.float32), (0, 0), 4)
yy, xx = np.mgrid[0:272, 0:440]; bu = lambda cx, cy, r, h: h * np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / r ** 2); e = 440 / (x1 - x0); 
for cx, cy in ((1040, 760), (1470, 760)): z = z + bu((cx - x0) * e, (cy - y0) * e, 24, .16)
z = cv2.resize(z.astype(np.float32), (111, 69), interpolation=cv2.INTER_AREA); z = np.clip(z / 1.3, 0, 1); json.dump(dict(w=111, h=69, z=base64.b64encode((z * 255).astype(np.uint8).tobytes()).decode(), ojos=[[(990 - x0) / (x1 - x0), (795 - y0) / (y1 - y0)], [(1505 - x0) / (x1 - x0), (795 - y0) / (y1 - y0)]], prop=(x1 - x0) / (y1 - y0)), open(f'{S}/pulpo.json', 'w'))
# --- El ojo de cerca
guarda('ojo', cv2.resize(b18, (1500, 1000), interpolation=cv2.INTER_AREA), 84)
