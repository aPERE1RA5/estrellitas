# Arreglos de los dibujos de la Bahía tras la primera prueba de la familia (26 dic.). Uso, después de bahia.py: bahia_arreglos.py <carpeta con AJ-*.jpg> <dibujos/bahia>
# La palmera de los cocos entera, la barca por delante (para que la carga vaya dentro), Penumbra sin su trozo de palo (se agarra al del barco), las costillas de Marrajo (la joya va detrás) y la puerta secreta.
import sys, cv2, numpy as np
E, O = sys.argv[1:3]; U = np.uint8
lee = lambda n: cv2.imread(f'{E}/{n}.jpg'); mio = lambda n: cv2.imread(f'{O}/{n}.webp', cv2.IMREAD_UNCHANGED)
def guarda(n, i, q=82): cv2.imwrite(f'{O}/{n}.webp', i, [cv2.IMWRITE_WEBP_QUALITY, q])
def poli(t, ps, f=1): m = np.zeros(t[:2], U); cv2.fillPoly(m, [(np.array(ps, np.float32) * f).round().astype(np.int32)], 255, cv2.LINE_AA); return m
def suave(m, r=.8): return cv2.GaussianBlur(m.astype(np.float32), (0, 0), r)

# La palmera: la caja de antes le cortaba las hojas de la derecha
i = lee('AJ-27'); f = i.shape[1] / 1000; c = i[int(10 * f):int(250 * f), int(262 * f):int(492 * f)]; claro = c.min(2).astype(np.float32); a = np.clip((236 - claro) / 46, 0, 1); n, g, st, _ = cv2.connectedComponentsWithStats((a > .4).astype(U)); a *= g == 1 + st[1:, 4].argmax()
a = np.maximum(a, suave(cv2.morphologyEx((a > .5).astype(U), cv2.MORPH_CLOSE, np.ones((3, 3), U)))); b = (a > .6).astype(U); col = cv2.inpaint(c, cv2.dilate(1 - b, np.ones((3, 3), U)) & cv2.dilate(b, np.ones((7, 7), U)), 3, cv2.INPAINT_TELEA); y, x = np.where(a > .4); s = np.s_[y.min():y.max() + 1, x.min():x.max() + 1]; r = np.dstack([col, (a * 255).astype(U)])[s]; k = 520 / r.shape[0]; guarda('cocotero', cv2.resize(r, None, fx=k, fy=k, interpolation=cv2.INTER_AREA))

# La barca: solo el costado de delante, por el borde de arriba
b = mio('bote'); m = poli(b.shape, [(0, 118), (40, 150), (130, 180), (250, 200), (395, 207), (520, 209), (640, 206), (750, 201), (850, 190), (960, 166), (1080, 136), (1180, 100), (1236, 72), (1262, 30), (1300, 0), (1300, 420), (0, 420)], 1 / 1.852); b[..., 3] = (b[..., 3] * (suave(m) / 255)).astype(U); guarda('bote-f', b)

# Penumbra: fuera el palo (madera, entre las manos) y el halo blanco del farol
p = mio('pen-palo')
if p[5, 210, 3] > 100:
    h = cv2.cvtColor(p[..., :3], cv2.COLOR_BGR2HSV); mad = (h[..., 0] > 6) & (h[..., 0] < 24) & (h[..., 1] > 45); X = np.arange(p.shape[1])[None]; mad &= (X > 180) & (X < 240); mad[560:] |= ((X > 180) & (X < 240))[0]
    mad = cv2.morphologyEx(mad.astype(U), cv2.MORPH_CLOSE, np.ones((9, 9), U)); mad = cv2.morphologyEx(mad, cv2.MORPH_OPEN, np.ones((5, 5), U)); mad = cv2.dilate(mad, np.ones((3, 3), U)); mad[:, 242:] = 0
    al = p[..., 3].astype(np.float32) * (1 - suave(mad)); halo = (h[..., 2] > 205) & (h[..., 1] < 95) & (X < 95) & (np.arange(p.shape[0])[:, None] > 360); farol = poli(p.shape, [(36, 384), (72, 387), (80, 403), (74, 418), (64, 452), (56, 474), (34, 474), (16, 460), (20, 448), (19, 420), (34, 398)]); al[(halo | ((X < 95) & (np.arange(p.shape[0])[:, None] > 375) & (np.arange(p.shape[0])[:, None] < 492) & (h[..., 0] > 8) & (h[..., 0] < 35) & (h[..., 1] < 120))) & (farol < 128)] = 0
    blanco = (h[..., 2] > 225) & (h[..., 1] < 26) & (np.arange(p.shape[0])[:, None] < 240) & (X < 150); al[blanco] = 0; al[:14, 170:] = 0; p[..., 3] = np.clip(al, 0, 255).astype(U); guarda('pen-palo', p)

# Las costillas de Marrajo, sueltas: todo menos los huecos oscuros. La joya se pinta entre él y ellas
z = mio('marrajo-h'); H, W = z.shape[:2]; m = poli(z.shape, [(200, 200), (332, 200), (336, 300), (330, 400), (262, 420), (200, 400), (196, 300)]); g = cv2.cvtColor(z[..., :3], cv2.COLOR_BGR2GRAY).astype(np.float32); v = np.clip((g - 52) / 34, 0, 1); z = z.copy(); z[..., 3] = (v * suave(m, 5) / 255 * 255).astype(U); y0, y1, x0, x1 = 180, 430, 180, 350; guarda('marrajo-c', z[y0:y1, x0:x1]) # x 180-350, y 180-430 de 534 × 1000

# La puerta secreta: los mismos tablones de la bodega, de pie, con sus bisagras; y lo que se ve detrás
t = mio('tablas')[..., :3]; d = cv2.rotate(t[60:360, 100:620], cv2.ROTATE_90_CLOCKWISE); d = np.clip(d.astype(np.float32) * 1.5, 0, 255).astype(U); ph, pw = d.shape[:2]; vc = mio('ventana-c')
for yy in (70, ph - 130): q = vc[72:138, 24:182]; w = q[..., 3:] / 255.; hie = (np.ptp(q[..., :3].astype(int), axis=2) < 26)[..., None] * w; hie = suave(cv2.morphologyEx((hie[..., 0] > .5).astype(U), cv2.MORPH_CLOSE, np.ones((7, 7), U)))[..., None]; d[yy:yy + 66, 0:158] = d[yy:yy + 66, 0:158] * (1 - hie) + q[..., :3] * hie
cv2.rectangle(d, (0, 0), (pw - 1, ph - 1), (18, 20, 26), 7); guarda('puertita', d)
e = lee('AJ-41'); f = e.shape[1] / 1000; guarda('hueco-e', cv2.resize(e[int(190 * f):int(640 * f), int(270 * f):int(560 * f)], (330, 512), interpolation=cv2.INTER_AREA), 78)
n = cv2.rotate(t[300:900, 200:560], cv2.ROTATE_90_CLOCKWISE); n = cv2.resize(t[100:700, 100:490], (330, 512)).astype(np.float32) * .42; yy, xx = np.mgrid[0:512, 0:330]; ra = np.clip(1 - abs(((xx + yy * .45) % 150) - 60) / 22, 0, 1)[..., None]; n = n * (1 + ra * 2.6) + ra * np.array([46, 34, 22]); guarda('hueco-b', np.clip(n, 0, 255).astype(U), 78)

# El ojo de buey del cuarto de Pulgas, con el hueco abierto: por ahí se cuela ella (centro en 336.7, 277; hueco de 51 × 57; recorte de 170 × 170 de la lámina de 1000)
i = lee('AJ-36'); f = i.shape[1] / 1000; c = i[int(192 * f):int(362 * f), int(251.7 * f):int(421.7 * f)]; c = cv2.resize(c, (420, 420), interpolation=cv2.INTER_AREA); k = 420 / 170; m = np.full((420, 420), 255, U); cv2.ellipse(m, (210, 210), (int(50 * k), int(56 * k)), 0, 0, 360, 0, -1, cv2.LINE_AA); l = cv2.resize(i[int(192 * f):int(492 * f), int(251.7 * f):int(421.7 * f)], (420, 741), interpolation=cv2.INTER_AREA); m2 = np.full((741, 420), 255, U); m2[:420] = m; guarda('aro-p', np.dstack([l, suave(m2).astype(U)])) # con la pared de debajo, que le tapa el cuerpo
# …y el mismo, redondo, para el costado del barco (por fuera)
yy, xx = np.mgrid[0:420, 0:420]; fuera = np.clip((205 - np.hypot(xx - 208, yy - 210)) / 3, 0, 1); guarda('aro-f', np.dstack([c, (suave(m) * fuera).astype(U)]))

# La cubierta de día sin su cielo: la popa, la borda y el palo, para que el pulpo asome por detrás
p = mio('proa-d'); h, w = p.shape[:2]; k = w / 1000; m = poli(p.shape, [(0, 392), (200, 390), (215, 408), (250, 408), (255, 384), (318, 380), (352, 352), (374, 322), (626, 322), (650, 352), (682, 380), (745, 384), (750, 408), (785, 408), (800, 390), (1000, 392), (1000, 667), (0, 667)], k)
m = np.maximum(m, poli(p.shape, [(489, 0), (511, 0), (514, 460), (486, 460)], k)); m = np.maximum(m, poli(p.shape, [(452, 62), (548, 62), (545, 80), (520, 98), (480, 98), (455, 80)], k)); m = np.maximum(m, poli(p.shape, [(276, 113), (724, 113), (724, 122), (705, 135), (680, 143), (600, 140), (540, 160), (460, 160), (400, 140), (320, 143), (295, 135), (276, 122)], k)); guarda('proa-f', np.dstack([p[..., :3], suave(m).astype(U)]))
