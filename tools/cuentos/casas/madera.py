"""La casa de madera de la lámina M, en tablas, tejas y maderos macizos. Uso: python3 madera.py <salida>. Deja madera.json (para la app y para vuela.py) y M-casa.webp (la pintura: la lámina sin las flores de delante)."""
import sys; from comun import *
sale = pathlib.Path(sys.argv[1]); sale.mkdir(exist_ok=True, parents=True); cam = Camara('M'); rgb = lamina('M-fondo'); abierta = rgb; rgb = encima(encima(rgb, 'M-cierraIzq'), 'M-cierraDer') # cuando sopla, ella ya ha cerrado las contraventanas
al = np.zeros((1333, 2000), np.uint8)
for i in range(1, 6): b = CAJAS[f'M-t{i}']; q = np.array(Image.open(CU / f'M-t{i}.webp').convert('RGBA').resize((b[2] - b[0], b[3] - b[1])))[..., 3]; al[b[1]:b[3], b[0]:b[2]] = np.maximum(al[b[1]:b[3], b[0]:b[2]], q)
R, G, B = [cv2.blur(rgb[..., i], (3, 3)).astype(int) for i in range(3)]
z, q = cam.tejado(X, Y); q = q + .1; z = z + .1 # como en las láminas enderezadas con las que se midió
P = cam.corta(X, Y, 'WL'); wz, wy = P[..., 2] + .2, P[..., 1] + .1; P = cam.corta(X, Y, 'WF'); fx, fy = P[..., 0] + .3, P[..., 1] + .1
chim = pol([(921, 256), (993, 240), (1050, 258), (1049, 284), (1043, 332), (1000, 393), (997, 404), (913, 410), (913, 396), (928, 388), (931, 286), (924, 284)]); silu = chim | pol([(678, 600), (693, 617), (733, 615), (733, 928), (1422, 975), (1671, 929), (1674, 617), (1713, 618), (1725, 603), (1700, 555), (1677, 514), (1655, 468), (1637, 421), (1613, 378), (1591, 304), (1573, 269), (1417, 289), (1163, 319), (1040, 332), (930, 340), (874, 340), (860, 364)])
RL = (z > .2) & pol([(670, 600), (690, 622), (1425, 600), (1580, 260), (1000, 280), (860, 330)]) & (q > -.05); gab = pol([(1422, 975), (1671, 929), (1673, 600), (1567, 310), (1440, 575), (1422, 594)]); RR = ~RL & ~gab & ((X > 1422) | (Y < 600)) & (Y < 625) & (X > 1405)
cara = np.where(chim, 4, np.where(RL, 0, np.where(RR, 1, np.where(X >= 1422, 2, 3)))); NC = ['RL', 'RR', 'WF', 'WL', 'CH']
lab = -np.ones((1333, 2000), int); info = []; libre = silu
def pieza(m, tipo, c):
    m = m & libre & (lab < 0) & (cara == NC.index(c))
    if m.sum() < 90: return
    lab[m] = len(info); info.append(dict(tipo=tipo, cara=c))
# --- paredes: (qué, desde, hasta, abajo, arriba) en la pared enderezada
caja = lambda a, b, c, d, A, B: (A > a) & (A < b) & (B > c) & (B < d)
def ventana(a, b, m1, m2, A, B, c):
    ce = (m1 + m2) / 2; dos = [('hoja', a, m1, 1.05, 2.12), ('hoja', m2, b, 1.05, 2.12), ('ventana', m1, m2, 1.05, 2.12)] if c == 'WF' else [('hoja', m1, ce, 1.05, 2.1), ('hoja', ce, m2, 1.05, 2.1)]
    for t, x0, x1, y0, y1 in [('palo', m1 - .13, m2 + .13, 2.08, 2.22), ('palo', m1 - .13, m2 + .13, .94, 1.08), *dos]: pieza(caja(x0, x1, y0, y1, A, B), t, c)
pieza(caja(2.44, 4.06, 2.13, 2.34, wz, wy), 'viga', 'WL'); pieza(caja(3.73, 4.0, -1, 2.16, wz, wy), 'poste', 'WL'); pieza(caja(2.46, 2.7, -1, 2.16, wz, wy), 'poste', 'WL'); pieza(caja(2.7, 3.73, -1, 2.16, wz, wy), 'puerta', 'WL')
pieza((wz < .52) , 'poste', 'WL'); pieza(wz > 6.03, 'poste', 'WL'); ventana(.74, 2.34, 1.15, 1.9, wz, wy, 'WL'); ventana(4.18, 5.88, 4.63, 5.36, wz, wy, 'WL')
pieza(caja(-1, 9, 2.57, 2.76, fx, fy), 'viga', 'WF'); pieza((fx < .3) & (fy < 2.6), 'poste', 'WF'); pieza((fx > 3.92) & (fy < 2.6), 'poste', 'WF'); ventana(1.05, 3.38, 1.71, 2.79, fx, fy, 'WF')
def tablas(A, B, c, al_, cortes_):
    for a, b in zip([-1] + al_, al_ + [9]):
        m = libre & (lab < 0) & (cara == NC.index(c)) & (B > a) & (B < b)
        for x0, x1 in cortes_: pieza(m & (A > x0) & (A < x1), 'tabla', c)
for a, b in zip([0, .98, 1.4, 1.78, 2.15, 2.52, 2.9, 3.27, 3.6], [.98, 1.4, 1.78, 2.15, 2.52, 2.9, 3.27, 3.6, 5]): pieza((fx > a) & (fx <= b) & (fy > 2.7), 'tabla', 'WF')
tablas(wz, wy, 'WL', [.39, .71, .99, 1.37, 1.69, 1.98, 2.22], [(4.0, 4.62), (4.62, 9), (0, 1.5), (1.5, 2.5)]); tablas(fx, np.minimum(fy, 2.6), 'WF', [.51, .78, 1.06, 1.38, 1.71, 2.0, 2.29], [(0, 2.2), (2.2, 4)])
# --- tejado: tejas por filas (las juntas se buscan solas en el dibujo), cumbrera, alero y remates
gris = rgb.astype(float).mean(-1); FIL = [.2, .74, 1.27, 1.85, 2.45, 3.0]
E = 100; sz = np.arange(.2, 6.75, 1 / E)
for a, b in zip(FIL, FIL[1:]):
    qq = np.linspace(a + .1, b - .12, 24); ss, tt = np.meshgrid(sz, qq); Q = np.array([-cam.e, cam.He, 0]) + (ss - .1 - cam.o)[..., None] * np.array([0, 0, 1.]) + (tt - .1)[..., None] * cam.pend; uv = cam.proy(Q); im = cv2.remap(gris.astype(np.float32), uv[..., 0].astype(np.float32), uv[..., 1].astype(np.float32), cv2.INTER_LINEAR); per = np.median(im, 0); osc = cv2.GaussianBlur(per[None], (0, 0), 12)[0] - cv2.GaussianBlur(per[None], (0, 0), .8)[0]; osc = np.maximum(osc, 0) / 20
    cs = cortes(osc, 0, len(sz) - 1, 26, 52)
    for i, j in zip(cs, cs[1:]): pieza((z >= sz[i]) & (z < (sz[j] if j < len(sz) - 1 else 9)) & (q > a) & (q <= b), 'teja', 'RL')
for a, b in zip([-1, 2.3, 4.6], [2.3, 4.6, 9]): pieza((q <= .2) & (z > a) & (z <= b), 'alero', 'RL')
for a, b in zip([-1, 1.42, 3.6], [1.42, 3.6, 9]): pieza((q > 3.0) & (z > a) & (z <= b), 'cumbre', 'RL')
for c in [(1567, 9999)]: pieza((X < 1568) & RR, 'remate', 'RR')
for a, b in zip([0, 385, 470, 545], [385, 470, 545, 999]): pieza(RR & (Y - (X - 1640) * .1 > a) & (Y - (X - 1640) * .1 <= b), 'remate', 'RR')
for (a, b) in zip([0, 284, 308, 332, 358], [284, 308, 332, 358, 999]): pieza(chim & (X <= 962) & (Y > a) & (Y <= b), 'piedra', 'CH'); pieza(chim & (X > 962) & (X <= 997) & (Y > a - 4) & (Y <= b - 4), 'piedra', 'CH'); pieza(chim & (X > 997) & (Y > a) & (Y <= b), 'piedra', 'CH')
rellena(lab, libre, cara)
# --- la pintura, sin las flores ni las setas que hay delante de la pared; esas se quedan en su sitio
med = np.dstack([cv2.medianBlur(rgb[..., i], 61) for i in range(3)]).astype(int); d = rgb.astype(int) - med; verde = d[..., 1] - (d[..., 0] + d[..., 2]) / 2
zona = np.zeros_like(silu)
for P in [[(765, 932), (770, 905), (790, 893), (812, 905), (815, 935)], [(1140, 960), (1155, 930), (1180, 922), (1200, 930), (1200, 965)], [(1268, 965), (1275, 930), (1310, 905), (1345, 910), (1370, 935), (1365, 975), (1290, 970)], [(1440, 970), (1442, 890), (1465, 880), (1500, 890), (1520, 920), (1520, 965)]]: zona |= pol(P)
flor = zona & ((verde > 9) | (d.sum(-1) > 75) | (d[..., 2] < -42) & (d[..., 0] > 5)); flor = cv2.morphologyEx(flor.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); n_, l_, st, _ = cv2.connectedComponentsWithStats(flor, connectivity=8); flor = np.isin(l_, np.nonzero(st[:, 4] > 18)[0]) & (l_ > 0); setas = pol([(1645, 882), (1651, 866), (1662, 857), (1682, 848), (1682, 884), (1656, 885)]) | pol([(1612, 927), (1616, 906), (1631, 893), (1648, 892), (1659, 904), (1662, 921), (1650, 929), (1641, 931), (1647, 975), (1630, 975), (1628, 931)]); flor0 = flor | setas; flor = cv2.dilate((flor | setas).astype(np.uint8), np.ones((5, 5), np.uint8))
pin = cv2.inpaint(rgb, cv2.dilate(flor, np.ones((3, 3), np.uint8)), 5, cv2.INPAINT_TELEA); CAJ = [660, 230, 1740, 990]; Image.fromarray(pin[CAJ[1]:CAJ[3], CAJ[0]:CAJ[2]]).save(sale / 'M-casa.webp', quality=88, method=6)
np.save(sale / 'flor.npy', flor > 0)
# --- mallas
GR = dict(teja=.07, tabla=.09, viga=.2, poste=.2, puerta=.1, palo=.12, hoja=.06, ventana=.08, alero=.12, cumbre=.12, remate=.14, piedra=.34); SA = dict(teja=.03, viga=.1, poste=.05, palo=.1, hoja=.07, ventana=.03, puerta=.02, cumbre=.06)
cc = cam.corta(960, 400, 'RL'); cam.pl['CH'] = (np.array([1., 0, 0]), cc[0]); cam.pl['CZ'] = (np.array([0, 0, 1.]), cam.corta(997, 400, 'CH')[2]); W, L, He = cam.W, cam.L, cam.He; piezas = []
for k, i in enumerate(info):
    m = lab == k; p = contorno(m, 1.8 if i['tipo'] in ('teja', 'piedra') else 2.4); t, c = i['tipo'], i['cara']
    if p is None: continue
    c3 = ('CZ' if t == 'piedra' and np.median(X[m]) > 997 else c)
    def pon(mueve=None, osc=1.): v, uv, som, tr = maciza(cam, p, c3, GR[t], mueve, SA.get(t, 0) + (.02 * (k % 3) if t == 'teja' else 0), rayo=True); piezas.append(dict(tipo=t, cara=c, atras=bool(mueve), v=v, uv=uv, som=som, t=tr, osc=osc))
    pon()
    if t in ('piedra', 'puerta', 'hoja', 'alero', 'remate', 'cumbre', 'palo') or (t == 'viga' and c == 'WL'): continue # lo que no se ve: las otras paredes y la otra agua, con las mismas tablas
    if c == 'WL': pon(lambda P: np.stack([W - P[..., 0], P[..., 1], P[..., 2]], -1), .7)
    if c == 'WF': pon(lambda P: np.stack([P[..., 0], P[..., 1], L - P[..., 2]], -1), .66)
    if c == 'RL': pon(lambda P: np.stack([W - P[..., 0], P[..., 1], P[..., 2]], -1), .82)
json.dump([dict(tipo=p['tipo'], cara=p['cara'], atras=p['atras'], v=p['v'].tolist(), t=p['t'].tolist()) for p in piezas], open(sale / 'madera-b.json', 'w'))
guarda(sale, 'madera.json', piezas, dict(caja=CAJ)); ver(rgb, lab, sale / 'ver-m.png', (640, 220, 1760, 1000)); v = rgb.copy(); v[flor > 0] = (255, 0, 255); Image.fromarray(np.vstack([v[760:1000, 660:1740], pin[760:1000, 660:1740]])).save(sale / 'flor.png')
import collections; print(collections.Counter(p['tipo'] for p in piezas), 'chimenea', cc)

# --- el claro: lo que queda debajo de la casa. El bosque de detrás sale de la lámina de la casa caída; el montón pintado se quita (las tablas de verdad caen ahí) y en su sitio va el suelo de la casa
F = encima(lamina('M-fondo'), 'M-bosque-fondo').astype(float); orig = lamina('M-fondo').astype(float)
base = np.array([[0, 0, 0], [W, 0, 0], [W, 0, L], [0, 0, L]]); pie = pol(cam.proy(base)); monton = pol([(745, 905), (760, 870), (830, 785), (935, 720), (1010, 740), (1180, 722), (1210, 700), (1420, 720), (1560, 780), (1510, 745), (1500, 722), (1600, 720), (1660, 735), (1730, 730), (1725, 800), (1700, 830), (1715, 890), (1690, 960), (1600, 1010), (1500, 1010), (1300, 1010), (1060, 1020), (930, 1010), (745, 930)])
F = hierba(F, monton | pie, (705, 900), orig[1035:1120, 760:1330])
# el suelo de tablas, en su perspectiva, con la madera de la pared
P = cam.corta(X, Y, 'SU'); sx, sz_ = P[..., 0], P[..., 2]; AN = .84; tab = np.floor(sx / AN); u = sz_ + (tab * 1.7) % 2; alto = .45 + ((sx / AN) % 1) * .22; fila = cam.proy(np.stack([np.zeros_like(alto), alto, .45 + (np.abs((u * .5) % 2 - 1)) * 1.8], -1).reshape(-1, 3)).reshape(1333, 2000, 2).astype(np.float32); su = cv2.remap(pin, fila[..., 0], fila[..., 1], cv2.INTER_LINEAR).astype(float) * .62; junta = np.minimum((sx / AN) % 1, 1 - (sx / AN) % 1) < .05; su[junta] *= .45
bo = cv2.GaussianBlur(pie.astype(np.float32), (0, 0), 1.2)[..., None]; som = np.clip(1.05 - .25 * np.clip(sz_ / L, 0, 1), 0, 1.1)[..., None]; F = su * som * bo + F * (1 - bo)
# lo de delante es lo de siempre: piedras, escalones, flores y setas
lej = pol([(560, 860), (733, 860), (733, 930), (1422, 976), (1671, 931), (1690, 850), (1800, 850), (1800, 1290), (560, 1290)]); rng = np.random.default_rng(3); on = cv2.GaussianBlur(rng.normal(size=(1333, 1)), (0, 0), 4).ravel(); on = np.cumsum(on - on.mean()); on = (on - cv2.blur(on[:, None], (1, 90)).ravel()); on = on / np.abs(on).max() * 9 + 5
orig0 = orig.copy(); mata = (X > 700) & (X < 733 + on[:, None]) & (Y > 800) & (Y < 928); esp = orig[:, ::-1]; orig = np.where((mata & (X >= 731))[..., None], np.roll(orig[:, ::-1], 1462 - 1999, 1), orig) # el arbusto de la izquierda acaba en hojas, no en un corte
for (bx, by), L_ in [((1312, 984), [(1322, 924), (1294, 949), (1349, 952)]), ((1483, 984), [(1459, 905), (1489, 908), (1454, 944), (1502, 939), (1511, 968)]), ((1178, 984), [(1190, 940), (1164, 950)]), ((784, 962), [(794, 922)])]:
    for fx_, fy_ in L_: c = np.array([[fx_ + (bx - fx_) * k ** 1.6, fy_ + (by - fy_) * k] for k in np.linspace(0, 1, 9)], np.float32); tmp = np.zeros((1333, 2000), np.uint8); cv2.polylines(tmp, [np.round(c * 8).astype(np.int32)], False, 255, 2, cv2.LINE_AA, 3); q_ = tmp[..., None] / 255.; F = F * (1 - q_) + np.array([72, 92, 44]) * q_
a = np.maximum(cv2.GaussianBlur((lej | mata).astype(np.float32), (0, 0), 1.4)[..., None], cv2.GaussianBlur(flor0.astype(np.float32), (0, 0), .7)[..., None])
F = orig * a + F * (1 - a); F = np.clip(F, 0, 255).astype(np.uint8); dif = np.abs(F.astype(int) - orig.astype(int)).max(-1) > 6; ys, xs = np.nonzero(cv2.morphologyEx(dif.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))); q = [int(max(0, xs.min() - 8)), int(max(0, ys.min() - 8)), int(min(2000, xs.max() + 9)), int(min(1333, ys.max() + 9))]; print('claro', q)
sua = cv2.GaussianBlur(cv2.dilate(dif.astype(np.uint8), np.ones((13, 13), np.uint8)).astype(np.float32), (0, 0), 3); im = np.dstack([F, (np.clip(sua * 1.3, 0, 1) * 255).astype(np.uint8)])[q[1]:q[3], q[0]:q[2]]; Image.fromarray(im).save(sale / 'M-claro-fondo.webp', quality=84, method=6); json.dump(q, open(sale / 'claro.json', 'w')); Image.fromarray(F).save(sale / 'claro.png'); print((sale / 'M-claro-fondo.webp').stat().st_size // 1024, 'KB', (sale / 'M-casa.webp').stat().st_size // 1024, 'KB')
