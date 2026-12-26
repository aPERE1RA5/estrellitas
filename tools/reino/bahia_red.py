# La escalada por el casco (nota de la familia del 26 dic.: la red no nacía de ningún sitio y las manos de las ventanas flotaban). Uso, después de bahia.py: bahia_red.py <dibujos/bahia>
# Red que se repite sin escalones, listón del casco, agua al pie, marco de ventana con el hueco abierto, los dos piratas que se asoman, y el cubo y el mantel sin manos sueltas.
import sys, cv2, numpy as np
O = sys.argv[1]; U = np.uint8
mio = lambda n: cv2.imread(f'{O}/{n}.webp', cv2.IMREAD_UNCHANGED)
def guarda(n, i, q=84): cv2.imwrite(f'{O}/{n}.webp', np.clip(i, 0, 255).astype(U), [cv2.IMWRITE_WEBP_QUALITY, q])
blando = lambda m, r: cv2.GaussianBlur(m.astype(np.float32), (0, 0), r)
def poli(t, ps, r=1.): m = np.zeros(t[:2], np.float32); cv2.fillPoly(m, [np.array(ps, np.int32)], 1.); return blando(m, r)

# La red: de mitad de cuadro a mitad de cuadro, con las cuerdas derechas
r = mio('red'); x0, x1, t0, t1 = 35, 350, 72, 325; xs = (r[t0 - 3:t0 + 4, :, 3].max(0) > 120, r[t1 - 3:t1 + 4, :, 3].max(0) > 120)
centro = [[(a + b) / 2 for a, b in zip(*[np.flatnonzero(np.diff(np.r_[0, q.astype(int), 0]) == s) for s in (1, -1)]) if b - a > 5] for q in xs]; a, b = centro; print('cuerdas', np.round(a), np.round(b))
de = np.float32([[a[0], t0], [a[-1], t0], [a[0], t1], [a[-1], t1]]); z = 2; W = 386 * z; H = 253 * z; iz, de_ = 34 * z, 352 * z; T = cv2.getPerspectiveTransform(de, np.float32([[iz, 0], [de_, 0], [iz, H], [de_, H]]))
p = r.astype(np.float32); p[..., :3] *= p[..., 3:] / 255; p = cv2.warpPerspective(p, T, (W, H), flags=cv2.INTER_CUBIC); al = np.clip(p[..., 3:], 1, 255); p[..., :3] = p[..., :3] * 255 / al; guarda('red-t', p)

# El listón: una tabla del casco con su canto claro arriba y su sombra debajo
t = mio('tablas')[..., :3]; c = cv2.resize(t[82:176], (1024, 80)).astype(np.float32) * np.float32([1., 1.12, 1.3]) * 1.35; y = np.arange(80)[:, None, None]; c *= 1 + .5 * np.exp(-((y - 6) / 5.) ** 2) - .5 * np.clip((y - 52) / 28, 0, 1); som = np.zeros((26, 1024, 4), np.float32); som[..., 3] = (150 * (1 - np.arange(26) / 26) ** 1.5)[:, None]
guarda('cinta', np.vstack([np.dstack([c, np.full((80, 1024), 255.)]), som]))

# El agua al pie del casco, tumbada: lejos apretada y cerca abierta, con su espuma
m = mio('mar')[..., :3]; m = np.hstack([m, m[:, ::-1]]); H, W = 300, 1400; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); d = 1 / (.42 + yy / H); sx = 1024 + (xx - W / 2) * d * 1.15; sy = 1000 - (d - .7) * 560; a = cv2.remap(m, sx % 2047, sy % 1023, cv2.INTER_AREA).astype(np.float32)
a = a * (.42 + .58 * np.clip(yy / 150, 0, 1))[..., None]; es = np.exp(-((yy - 14 - 5 * np.sin(xx / 47) - 3 * np.sin(xx / 19)) / 5.) ** 2)[..., None] * .75; a = a * (1 - es) + np.float32([235, 240, 238]) * es; guarda('agua-p', np.dstack([a, np.clip((yy - 4 - 4 * np.sin(xx / 47)) / 8, 0, 1) * 255]))

# La ventana abierta: el marco, con el hueco de verdad
v = mio('ventana-a'); neg = (v[..., :3].max(2) < 16) & (v[..., 3] > 200); n, g, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(neg.astype(U), cv2.MORPH_OPEN, np.ones((5, 5), U))); k = 1 + st[1:, 4].argmax(); print('hueco', st[k], v.shape); h = cv2.dilate((g == k).astype(U), np.ones((5, 5), U)); v[..., 3] = v[..., 3] * (1 - np.clip(blando(h, .8), 0, 1)); v[:, :11, 3] = v[:, 489:, 3] = 0; guarda('marco-v', v)
# Los que se asoman, de cintura para arriba y con la penumbra de dentro
for n, de, alto in (('busto-b', 'bigotes', 250), ('busto-t', 'tres', 330)):
    q = mio(de)[:alto].astype(np.float32); an = round(alto * 1.0); m = q.shape[1] // 2; q = q[:, max(0, m - an // 2):m + an // 2]; y = np.arange(len(q))[:, None, None] / len(q); q[..., :3] *= .95 - .5 * y; guarda(n, cv2.resize(q, None, fx=300 / alto, fy=300 / alto, interpolation=cv2.INTER_CUBIC))
# El cubo, con su asa entera y sin mano
c = mio('cubo'); m = poli(c.shape, [(10, 0), (110, 0), (200, 50), (202, 98), (190, 112), (160, 124), (117, 124), (108, 128), (70, 112), (10, 60)], .8); c[..., 3] = c[..., 3] * (1 - m); cur = np.array([((1 - s) ** 2 * 111 + 2 * s * (1 - s) * 140 + s * s * 192, (1 - s) ** 2 * 128 + 2 * s * (1 - s) * 40 + s * s * 100) for s in np.linspace(0, 1, 30)]); Z = 8
cp = lambda col, g: cv2.polylines(c, [(cur * Z).astype(np.int32)], False, col, g, cv2.LINE_AA, 3); cp((24, 34, 52, 255), 11); cp((112, 158, 196, 255), 7)
for i in range(2, 29, 3): p, q = cur[i], cur[i] - cur[i - 1]; w = np.array([-q[1], q[0]]) / np.hypot(*q); cv2.line(c, *[tuple(int(e * Z) for e in p + s * w * 3.4 + s * q * .4) for s in (-1, 1)], (52, 78, 104, 255), 1, cv2.LINE_AA, 3)
guarda('cubo-v', c)
# El mantel, cortado por donde se dobla en el alféizar
m = mio('mantel'); m = m[166:].astype(np.float32); m[..., 3] *= poli(m.shape, [(0, 60), (30, 52), (170, -10), (300, -10), (380, 40), (380, 260), (0, 260)], .8); y, x = np.where(m[..., 3] > 60); m = m[:y.max() + 1, x.min():x.max() + 1]; m[..., :3] *= (.55 + .45 * np.clip(np.arange(len(m)) / 26, 0, 1))[:, None, None]; guarda('mantel-v', m)
