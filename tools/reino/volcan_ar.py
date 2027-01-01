"""Los dibujos de la orden AR del Volcán: Mamá Dragón, la vagoneta, los sitios y las posturas nuevas. Uso: python3 tools/reino/volcan_ar.py <hojas> <dibujos/volcan> <carpeta privada de ella>
Va detrás de volcan_mas.py (sustituye a los mama-* de su modelo 3D). Lo de ella (AR-8 y AR-13) solo se guarda en la carpeta privada."""
import sys, os, json, cv2, numpy as np
D, O, EL = sys.argv[1:4]; os.makedirs(EL, exist_ok=True)
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'volcan.py')).read(); exec(src[src.index('U = np.uint8'):src.index('repite(15')].replace('os.makedirs(O, exist_ok=True)', 'pass').replace('AQ-', 'AR-'))
MED = {} # medidas que usa el juego
def guardaEn(d, n, z, cal=80): global O; o, O = O, d; guarda(n, z, cal); O = o
def solo(p, lim=236, hueco=0, arr=0, aba=1):
    """Recorte que conserva el marco de la celda: devuelve BGRA del tamaño de `p`. Los huecos blancos cerrados de más de `hueco` px, entre las alturas `arr` y `aba` (0-1), también se quitan."""
    c = (p.min(2) > lim).astype(U); _, g, st, ce = cv2.connectedComponentsWithStats(c, connectivity=4); bo = np.unique(np.r_[g[0], g[-1], g[:, 0], g[:, -1]]); f = np.isin(g, bo[bo > 0]); H = p.shape[0]
    if hueco: f |= np.isin(g, [q for q in range(1, len(st)) if st[q, 4] > hueco and arr < ce[q][1] / H < aba])
    a = (~f).astype(U); _, g, st, _ = cv2.connectedComponentsWithStats(a); a = (g == 1 + st[1:, 4].argmax()).astype(U); al = cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3), U)).astype(np.float32), (0, 0), .9); b = (al > .5).astype(U)
    return np.dstack([cv2.inpaint(p, cv2.dilate(1 - b, np.ones((3, 3), U)) & cv2.dilate(b, np.ones((9, 9), U)), 3, cv2.INPAINT_TELEA).astype(np.float32), al * 255])
def caja(L):
    m = np.max([z[..., 3] for z in L], 0) > 8; y, x = np.where(m); return np.s_[y.min():y.max() + 1, x.min():x.max() + 1]
def casa(a, b, zona):
    """Cuánto hay que mover `b` para que su trozo `zona` (y0, y1, x0, x1) caiga sobre el de `a`."""
    y0, y1, x0, x1 = zona; h = a.shape[0]; t = b[y0:y1, x0:x1, :3]; r = cv2.matchTemplate(a[..., :3].astype(U), t.astype(U), cv2.TM_CCOEFF_NORMED); _, v, _, (x, y) = cv2.minMaxLoc(r); return x - x0, y - y0, v
def mueve(z, dx, dy, k=1): return cv2.warpAffine(z, np.float32([[k, 0, dx], [0, k, dy]]), (z.shape[1], z.shape[0]), flags=cv2.INTER_AREA if k < 1 else cv2.INTER_LINEAR)
def deshace(z, lado, n):
    """El borde de acuarela donde acaba el cuello o el brazo se funde en vez de acabar en blanco."""
    a = z[..., 3]; k = np.linspace(0, 1, n); q = np.where(a > 128)
    if lado == 'iz': x = q[1].min(); z[:, x:x + n, 3] *= k[None]
    if lado == 'ab': y = q[0].max(); z[y - n + 1:y + 1, :, 3] *= k[::-1][:, None]
    if lado == 'ar': y = q[0].min(); z[y:y + n, :, 3] *= k[:, None]
    return z
# Mamá Dragón olisquea: los dos primeros, en el mismo marco
im = lee(2); Z = [solo(celda(im, i, 2, 2)) for i in range(4)]; dx, dy, v = casa(Z[0], Z[1], (470, 800, 560, 930)); print('olisquea', dx, dy, round(v, 2)); Z[1] = mueve(Z[1], dx, dy)
q = caja(Z[:2]); [guarda(f'mama-huele{i + 1}', alto(deshace(Z[i][q].copy(), 'iz', 70), 620), 80) for i in (0, 1)]; dx, dy, v = casa(Z[2], Z[3], (300, 620, 560, 800)); print('oye', dx, dy, round(v, 2)); Z[3] = mueve(Z[3], dx, dy); q = caja(Z[2:]); [guarda(n, alto(deshace(Z[i][q].copy(), 'ab', 60), 560), 80) for i, n in ((2, 'mama-oye'), (3, 'mama-canta'))]
# la garra: abierta y apoyada (la sombra pintada, fuera)
im = lee(3)
for i, n in ((0, 'mama-garra1'), (1, 'mama-garra2')):
    c = celda(im, i, 3, 1).copy(); s_ = c.astype(int); gris = (s_.max(2) - s_.min(2) < 26) & (s_.min(2) > 120); gris[:int(c.shape[0] * .6)] = False; c[gris] = 255; guarda(n, alto(deshace(recorta(c), 'ar', 60), 560), 80)
# el ojo: abierto y cerrado calcan; el borde se deshace en la oscuridad del cristal
for n, k in (('4', 'ojo-a'), ('4bis', 'ojo-c')):
    a = cv2.resize(lee(n), (1080, 720), interpolation=cv2.INTER_AREA).astype(np.float32); y, x = np.mgrid[0:720, 0:1080]; r = np.hypot((x - 540) / 540, (y - 360) / 360); al = np.clip((1.0 - r) / .34, 0, 1); guarda(k, np.dstack([a, al * al * (3 - 2 * al) * 255]), 80)
# corre de frente: cuatro momentos con la cabeza en el mismo sitio
im = lee(5); Z = [solo(celda(im, i, 2, 2), 236, 70, .40) for i in range(4)]; cab = (160, 420, 380, 640)
for i in (1, 2, 3): dx, dy, v = casa(Z[0], Z[i], cab); print('corre', i, dx, dy, round(v, 2)); Z[i] = mueve(Z[i], dx, dy)
q = caja(Z); y0, x0, H = q[0].start, q[1].start, q[0].stop - q[0].start; [guarda(f'mama-c{i + 1}', alto(z[q], 720), 80) for i, z in enumerate(Z)]; corre = Z[0]
# las cuatro caras, en el mismo marco; y dónde cae la cara sobre el cuerpo que corre
im = lee(6); F = [solo(celda(im, i, 2, 2)) for i in range(4)]
for i in (1, 2, 3): dx, dy, v = casa(F[0], F[i], (60, 330, 300, 720)); print('cara', i, dx, dy, round(v, 2)); F[i] = mueve(F[i], dx, dy)
mejor = (0,)
for k in np.arange(.36, .72, .01):
    t = cv2.resize(F[0][250:600, 360:660, :3], None, fx=k, fy=k, interpolation=cv2.INTER_AREA).astype(U); r = cv2.matchTemplate(corre[..., :3].astype(U), t, cv2.TM_CCOEFF_NORMED); _, v, _, (x, y) = cv2.minMaxLoc(r)
    if v > mejor[0]: mejor = (v, k, x - 360 * k, y - 250 * k)
v, k, cx, cy = mejor; q = caja(F); W_ = q[1].stop - q[1].start; h_ = q[0].stop - q[0].start; w_ = None; cw = caja([corre]); tot = np.max([z[..., 3] for z in Z], 0) > 8; an = np.ptp(np.where(tot)[1]) + 1
MED['cara'] = [round(float(h_ * k / H), 4), round(float((cx + (q[1].start + W_ / 2) * k - x0 - an / 2) / H), 4), round(float((cy + q[0].stop * k - y0) / H), 4)]; print('cara sobre cuerpo', round(v, 2), round(k, 2), MED['cara']) # alto, corrido desde el centro y pie desde arriba, en altos del cuerpo
for i, n in enumerate(('seria', 'sopla', 'asombro', 'triste')):
    if n in ('seria', 'sopla'): guarda(f'mama-{n}', alto(deshace(F[i][q].copy(), 'ab', 260), 520), 80)
# la vagoneta: entera de lado, su rueda (un gajo limpio repetido seis veces) y la chapa de sus costados, enderezada, para la de 3D
im = lee(7); q_ = celda(im, 2, 2, 2); lado = solo(q_, 240, 60); q = caja([lado]); guarda('vagon-l', alto(lado[q], 420), 84); W_, H_ = q[1].stop - q[1].start, q[0].stop - q[0].start; MED['ruedas'] = [[round((x * 1.024 - q[1].start) / W_, 4), round((q[0].stop - 706 * 1.024) / H_, 4)] for x in (318.5, 690)] + [round(2 * 99 * 1.024 / H_, 4)]
R_ = 101; N_ = 2 * R_; yy, xx = np.mgrid[0:N_, 0:N_].astype(np.float32); dx, dy = xx - R_ + .5, yy - R_ + .5; r_ = np.hypot(dx, dy); an = np.arctan2(dy, dx); g60 = np.pi / 3; base = np.pi + np.abs((an - np.pi + g60 / 2) % g60 - g60 / 2); c = cv2.remap(q_, (318.5 * 1.024 + r_ * np.cos(base)).astype(np.float32), (706 * 1.024 + r_ * np.sin(base)).astype(np.float32), cv2.INTER_LINEAR); al = np.clip(R_ - 1.5 - r_, 0, 1) * (1 - cv2.GaussianBlur(cv2.dilate(((c.min(2) > 215) & (r_ < 80) & (r_ > 36)).astype(np.float32), np.ones((3, 3))), (0, 0), .7)); guarda('vrueda', np.dstack([c, al * 255]), 86)
def recto(c, P, w, h): return cv2.warpPerspective(c, cv2.getPerspectiveTransform(np.float32(P) * 1.024, np.float32([[0, 0], [w, 0], [w, h], [0, h]])), (w, h), flags=cv2.INTER_AREA)
det = celda(im, 0, 2, 2); ch = np.zeros((768, 768, 3), U); ch[:308] = recto(q_, [(111, 279), (894, 279), (894, 588), (111, 588)], 768, 308); ch[616:] = recto(det, [(352, 172), (648, 172), (640, 352), (360, 352)], 768, 152); ch[308:616] = cv2.resize(recto(det, [(190, 440), (810, 440), (810, 712), (190, 712)], 768, 400), (768, 308), interpolation=cv2.INTER_AREA); guarda('chapa', ch, 82)
# la pared del túnel y los muros de espejo, que se repiten
repite(11, 'pared', 1024); repite(12, 'muro', 512)
# debajo de la mesa, y las rocas
a = lee(10); guarda('bajo', cv2.resize(a[30:-30, 45:-45], (1280, 853), interpolation=cv2.INTER_AREA), 80); b = cv2.resize(a[30:-30, 45:-45], (1280, 853), interpolation=cv2.INTER_AREA); m = np.zeros((853 * 2, 1280 * 2), U) # lo que queda por delante de ella: el tablero, las patas y el travesaño
for P in ([(0, 0), (1000, 0), (1000, 68), (957, 95), (957, 612), (905, 616), (881, 592), (881, 118), (247, 187), (247, 553), (240, 556), (185, 557), (183, 182), (0, 135)], [(0, 461), (200, 447), (200, 489), (0, 526)]): cv2.fillPoly(m, [np.int32(np.float32(P) * 2.56)], 255)
guarda('bajo-f', np.dstack([b, cv2.resize(m, (1280, 853), interpolation=cv2.INTER_AREA)]), 74)
im = lee(14)
for i, n in enumerate('abcd'): guarda(f'roca-{n}', alto(recorta(celda(im, i, 2, 2)), (300, 300, 460, 260)[i]), 80)
# el bebé montado: las rayitas de los lados de las manos, fuera
im = lee('9bis')
for i in range(6):
    c = celda(im, i, 3, 2).copy(); cx_ = np.abs(np.arange(c.shape[1]) - c.shape[1] * .5) < c.shape[1] * .19; g = (c.min(2) < 200).astype(U); fino = g & (1 - cv2.morphologyEx(g, cv2.MORPH_OPEN, np.ones((11, 1), U))); ra = cv2.morphologyEx(fino, cv2.MORPH_OPEN, np.ones((1, 25), U)); h = c.shape[0]; ra[:int(h * .5)] = 0; ra[:, cx_] = 0; ra *= i != 4; c[cv2.dilate(ra, np.ones((9, 9), U)) > 0] = 255; z = recorta(c, 150); guarda(f'bebe-v{i + 1}', alto(z, round(380 * z.shape[0] / 860)), 80)
# --- Ella, solo en la copia privada
def ojosMarrones(c):
    q = c.astype(np.float32); H, W = c.shape[:2]; y, x = np.where(c.min(2) < 200); y0, y1, x0, x1 = y.min(), y.max(), x.min(), x.max(); yy, xx = np.mgrid[0:H, 0:W]; z = (yy > y0 + .28 * (y1 - y0)) & (yy < y0 + .50 * (y1 - y0)) & (xx > x0 + .2 * (x1 - x0)) & (xx < x0 + .8 * (x1 - x0)); l = q.mean(2); m = cv2.GaussianBlur((z & (q[..., 0] > q[..., 2] + 4) & (l < 205)).astype(np.float32), (0, 0), 1.2)[..., None]; m = np.clip(m * 1.5, 0, 1); return np.clip(q * (1 - m) + l[..., None] * np.array((.34, .50, .78)) * .8 * m, 0, 255).astype(U), int(m.sum())
def deshacePies(z): return z[caja([z])]
im = lee(8); E = []
for i in range(8):
    c = celda(im, i, 4, 2).copy()
    if i == 6: c, n_ = ojosMarrones(c); print('ojos', n_)
    g = (c.min(2) < 205).astype(U); fino = g & (1 - cv2.morphologyEx(g, cv2.MORPH_OPEN, np.ones((9, 1), U))); ra = cv2.morphologyEx(fino, cv2.MORPH_OPEN, np.ones((1, 21), U)); ra[:int(c.shape[0] * .6)] = 0; c[cv2.dilate(ra, np.ones((7, 7), U)) > 0] = 255; E.append(deshacePies(solo(c, 236, 90)) if i < 4 else recorta(c, 300))
for i, z in enumerate(E): guardaEn(EL, f'ella-v{i + 1}', alto(z, round(z.shape[0] * .62)), 82); MED[f'v{i + 1}'] = round(z.shape[0] * .62)
im = lee(13)
for i, n in enumerate(('amasa', 'sopla', 'galleta', 'encoge', 'asoma', 'vuela', 'equi', 'toca')):
    c = celda(im, i, 4, 2).copy()
    if i == 0: # la masa pintada bajo el rodillo, fuera: la de la mesa es la que se estira
        cv2.fillPoly(c, [np.int32(np.float32([(463, 793), (492, 789), (600, 756), (708, 717), (714, 692), (790, 690), (790, 860), (440, 860), (440, 792)]) * .805)], (255, 255, 255))
    z = solo(c, 236, 90)[caja([solo(c, 236, 90)])] if i in (5, 6) else recorta(c, 300); guardaEn(EL, f'ella-{n}', alto(z, round(z.shape[0] * .78)), 82); MED[n] = round(z.shape[0] * .78)
print(json.dumps(MED, default=float))
