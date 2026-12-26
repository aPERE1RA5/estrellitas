"""La casa de ladrillos, partida en piezas de verdad (cada ladrillo, cada teja…) con la propia lámina. Uso: python ladrillos.py <salida>
Deja ladrillos.json (piezas), L-casa.webp (pintura), L-prado-fondo.webp (el prado sin casa), L-delante.webp (las matas de delante), L-andamio.webp y sus cajas."""
import sys; from comun import *
sal = pathlib.Path(sys.argv[1]); F = lamina('L-fondo'); ME = lamina('L-media-fondo') if not isinstance(CAJAS['L-media-fondo'], dict) else encima(F, 'L-media-fondo'); cam = Camara('L'); W, L, H = cam.W, cam.L, cam.H; IX = .34
cam.pl |= dict(CF=(np.array([0, 0, 1.]), -.42), IN=(np.array([1., 0, 0]), IX), BK=(np.array([0, 0, 1.]), L - .05), RI=(np.array([0, 0, 1.]), -cam.o))
g = lambda P, x0=580, y0=140, k=1: pol([(x0 + x / k, y0 + y / k) for x, y in P]); z1 = lambda P: g(P, 600, 560, 3); z2 = lambda P: g(P, 1000, 560, 3)
hsv = cv2.cvtColor(F, cv2.COLOR_RGB2HSV).astype(int); LA = cv2.cvtColor(F, cv2.COLOR_RGB2LAB).astype(int); ra = LA[..., 1] - 128; gris = cv2.cvtColor(F, cv2.COLOR_RGB2GRAY); ne = cv2.morphologyEx(gris, cv2.MORPH_BLACKHAT, np.ones((7, 7), np.uint8))
# --- cada zona de la casa
R = {}; R['chim'] = g([(169, 44), (255, 17), (343, 44), (343, 91), (331, 95), (331, 146), (327, 176), (283, 180), (270, 186), (272, 206), (297, 262), (299, 400), (336, 520), (336, 852), (141, 852), (141, 518), (181, 440), (181, 92), (169, 90)])
tejado = g([(272, 196), (283, 179), (327, 176), (331, 142), (850, 234), (1074, 484), (1066, 493), (440, 452), (428, 440)]); alero = g([(428, 446), (440, 440), (1072, 484), (1063, 499), (441, 460), (432, 458)])
rake = g([(270, 186), (290, 200), (452, 440), (441, 462), (429, 448), (296, 262)]) & ~R['chim']; izq = g([(5, 465), (181, 198), (181, 292), (64, 484), (24, 488)])
R['WL'] = g([(429, 440), (1064, 480), (1033, 790), (430, 838)]); R['WF'] = g([(61, 478), (181, 285), (297, 255), (430, 440), (430, 838), (61, 806)]) & ~R['chim'] & ~izq
cos = dict(puerta=z2([(790, 338), (1163, 345), (1160, 1152), (792, 1180)]), dintel=z2([(744, 250), (1230, 278), (1230, 358), (746, 338)]), dintel2=z2([(1370, 305), (1640, 322), (1640, 384), (1370, 374)]), hojai=z2([(1274, 370), (1414, 380), (1416, 768), (1276, 773)]), hojad=z2([(1624, 384), (1732, 389), (1732, 756), (1624, 762)]), cristal=z2([(1410, 380), (1626, 384), (1626, 752), (1414, 768)]), poyo=z2([(1370, 764), (1642, 750), (1642, 812), (1374, 824)]))
an = np.linspace(0, 2 * np.pi, 40); cos['ojo'] = z2([(457 + 128 * np.cos(q), 572 + 177 * np.sin(q)) for q in an])
sil = np.any([*R.values(), tejado, alero, rake, izq], 0)
lab = np.full(F.shape[:2], -1); tipo, plano = [], []
def nueva(t, p, m): lab[m] = len(tipo); tipo.append(t); plano.append(p)
libre = np.any(list(R.values()), 0); fuera = np.any(list(cos.values()), 0) | tejado | alero | rake
# ladrillos: lo rojo, separado por mortero y rayas; piedras: lo gris de las esquinas
loc = cv2.boxFilter(hsv[..., 1].astype(np.float32), -1, (45, 45)); rojo = (hsv[..., 1] > loc - 6) & (ra > 11) & (ne < 34); esq = z1([(122, 125), (232, 125), (232, 840), (122, 840)]) | z1([(1108, 30), (1330, 95), (1366, 200), (1366, 1260), (1108, 1260)]) | z2([(1732, 225), (1845, 230), (1845, 1110), (1732, 1110)])
piedra = esq & (ra < 9) & (ne < 26); med = z1([(1228, 0), (1300, 0), (1300, 1300), (1228, 1300)]) # la esquina de delante, partida en sus dos caras
for m, t, mi in ((rojo, 'ladrillo', 60), (piedra, 'piedra', 260)):
    for c, P in R.items():
        if t == 'piedra' and c == 'chim': continue
        q = cv2.morphologyEx((m & P & ~fuera).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3) if t[0] == 'l' else (5, 5), np.uint8)); n, l, st, ce = cv2.connectedComponentsWithStats(q, connectivity=4)
        for k in range(1, n):
            if st[k, 4] > mi: nueva(t, 'CF' if c == 'chim' else c, l == k)
cara = np.zeros(F.shape[:2], int)
for i, c in enumerate(['WF', 'WL', 'chim']): cara[R[c] & ~fuera] = i + 1
rellena(lab, cara > 0, cara)
# --- tejas: se endereza el tejado, se busca cada columna y cada teja crece hasta sus rayas
la, al = L + 2 * cam.o, np.hypot(W / 2 + cam.e, cam.HR + cam.t - cam.He); q, m = 130, 20; a, b = np.meshgrid(np.arange(-m, la * q + m) / q, np.arange(al * q + m, -m - 15, -1) / q); u = cam.proy(np.array([-cam.e, cam.He, -cam.o]) + a[..., None] * np.array([0, 0, 1.]) + b[..., None] * cam.pend).astype(np.float32)
RT = cv2.remap(F, u[..., 0], u[..., 1], cv2.INTER_CUBIC); gt = cv2.cvtColor(RT, cv2.COLOR_RGB2GRAY); nt = cv2.morphologyEx(gt, cv2.MORPH_BLACKHAT, np.ones((9, 9), np.uint8)).astype(float); se = np.zeros(gt.shape, np.int32); tj = []
for f, y in enumerate([610, 527, 443, 360, 278, 197, 113]):
    y = int(y / 1.5); p = nt[y - 16:y + 12].mean(0); x0 = int(np.interp(f, [0, 6], [28, 38 if f < 6 else 138])); x1 = int(np.interp(f, [0, 6], [1013, 990])); c = cortes(p / 12, x0, x1, 38, 66)
    for i, (A, B) in enumerate(zip(c, c[1:])): tj.append((f, i, A, B)); cv2.rectangle(se, (A + 9, y - 13), (B - 9, y + 9), len(tj), -1)
techo = cv2.remap(tejado.astype(np.uint8), u[..., 0], u[..., 1], cv2.INTER_NEAREST) > 0; cu = np.zeros_like(se); cu[~techo] = 999; cu[:int(66 / 1.5)] = 999
im = cv2.cvtColor(cv2.GaussianBlur(RT, (0, 0), .8), cv2.COLOR_RGB2BGR); ws = cv2.watershed(im, np.where(se > 0, se, np.where(cv2.erode(cu.astype(np.uint8) * 0 + (cu > 0), np.ones((3, 3), np.uint8)) > 0, 999, 0)).astype(np.int32))
P3 = cam.corta(X, Y, 'RL'); sx, sy = cam.tejado(X, Y); mx = (sx * q + m).astype(np.float32); my = ((al * q + m) - sy * q).astype(np.float32); wl = cv2.remap(np.where((ws > 0) & (ws < 999), ws, 0).astype(np.float32), mx, my, cv2.INTER_NEAREST).astype(int); wl[~tejado] = 0
T0 = len(tipo)
for k in range(1, len(tj) + 1): nueva('teja', 'RL', wl == k)
cum = tejado & g([(331, 142), (850, 234), (862, 250), (600, 208), (331, 166)]) # la cumbrera, a trozos
for k in range(12): xs = [330 + 524 * k / 12, 330 + 524 * (k + 1) / 12]; nueva('cumbre', 'RL', cum & (X - 580 >= xs[0]) & (X - 580 < xs[1] + (20 if k == 11 else 0)) & (lab < T0))
plomo = g([(268, 186), (283, 179), (327, 176), (345, 201), (296, 196)]) & (hsv[..., 1] < 90) & ~R['chim']; nueva('plomo', 'RL', plomo)
c2 = np.zeros_like(cara); c2[tejado & ~plomo] = 1; lab[(c2 == 1) & (lab < T0)] = -1; rellena(lab, c2 == 1, c2)
for k in range(5): nueva('viga', 'WL', alero & (lab < 0) | (alero & (lab < T0) & (X - 580 >= 428 + k * 129) & (X - 580 < 428 + (k + 1) * 129) & ~tejado))
nueva('viga', 'RI', rake & ~tejado & ~alero); 
corte = lambda P, a, b, n, i: P & ((X - 580 - a) / (b - a) * n >= i) & ((X - 580 - a) / (b - a) * n < i + 1)
bi = g([(24, 488), (5, 468), (30, 440), (181, 214), (181, 292), (64, 484)]) & (ra < 9) | g([(24, 486), (38, 452), (181, 232), (181, 292), (64, 482)]); nueva('viga', 'RI', izq & bi)
for k in range(6): nueva('teja', 'RI', corte(izq & ~bi, 5, 182, 6, k))
for n, P in cos.items(): nueva({'hojai': 'hoja', 'hojad': 'hoja', 'ojo': 'cristal'}.get(n, 'viga' if n.startswith('dintel') else n), 'WL', P & ~alero & ~tejado)
# --- lo de dentro y el piñón de atrás, de la lámina a medio hacer (en la pintura, justo debajo)
BAJA = 1020; ME0 = ME.copy()
for a_, b_ in ((1408, 1434), (1460, 1486)): ME0[520:592, a_:b_] = ME0[520:592, a_ - 27:b_ - 27] # fuera los palos del andamio de la derecha
ME0[586:640, 1386:1592] = ME0[532:586, 1386:1592]
atras = pol([(1160, 586), (1192, 556), (1204, 545), (1218, 520), (1240, 505), (1254, 480), (1270, 455), (1284, 436), (1300, 412), (1318, 398), (1330, 378), (1352, 368), (1374, 374), (1392, 388), (1420, 420), (1448, 446), (1476, 474), (1502, 500), (1534, 530), (1560, 560), (1590, 575), (1590, 640), (1160, 640)]) & ~pol([(1303, 446), (1366, 442), (1368, 548), (1303, 554)])
# el color dice dónde acaba de verdad (ni cielo ni árboles)
lm = cv2.cvtColor(ME, cv2.COLOR_RGB2LAB).astype(int); hm = cv2.cvtColor(ME, cv2.COLOR_RGB2HSV).astype(int); atras &= cv2.morphologyEx(((lm[..., 1] - 128 > 1) | (hm[..., 2] < 120)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)) > 0
# --- a piezas macizas
GR = dict(ladrillo=.2, piedra=.24, teja=.03, cumbre=.05, plomo=.02, viga=.12, puerta=.08, poyo=.16, hoja=.05, cristal=.05); SA = dict(viga=.08, hoja=.07, poyo=.06, cumbre=.1, plomo=.01); pz = []
for i, t in enumerate(tipo):
    m = lab == i
    if m.sum() < 45: continue
    n, l, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8)); m = l == 1 + st[1:, 4].argmax(); P = contorno(m, .9 if t == 'teja' and plano[i] == 'RL' else 2.6, 1)
    if P is None: continue
    s = SA.get(t, 0.)
    if t == 'teja' and plano[i] == 'RL': a_, b_ = cam.tejado(P[:, 0], P[:, 1]); k = np.clip((a_ - a_.min()) / max(.1, np.ptp(a_)), 0, 1); s = .09 * np.sin(np.pi * k) ** .7 + .03
    v, uv, som, tr = maciza(cam, P, plano[i], GR[t], sale=s, rayo=True); pz.append(dict(tipo=t, cara=plano[i], v=v, uv=uv, som=som, t=tr))
for k in range(12): # el piñón de atrás, por hiladas
    y0 = 2.3 + k * .2; P3b = cam.corta(X, Y, 'BK'); m = atras & (P3b[..., 1] >= y0) & (P3b[..., 1] < y0 + .2); n, l, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
    for j in range(1, n):
        if st[j, 4] < 60: continue
        P = contorno(l == j, 1.5, 1); v, uv, som, tr = maciza(cam, P, 'BK', .1, rayo=True); pz.append(dict(tipo='atras', cara='BK', v=v, uv=uv + [0, BAJA - 360], som=som, t=tr))
for k in range(12): # la pared que se ve por los huecos
    y0, y1 = k * .2, k * .2 + .2; e3 = [(IX, y, z) for y, z in ((y0, .3), (y0, L - .12), (y1, L - .12), (y1, .3))]; P = cam.proy(e3); v, uv, som, tr = maciza(cam, P, 'IN', .05); uv = np.stack([np.interp(uv[:, 0], [P[:, 0].min(), P[:, 0].max()], [596, 644]), np.interp(uv[:, 1], [560, 960], [1032, 1118])], -1); pz.append(dict(tipo='dentro', cara='IN', v=v, uv=uv, som=[.66 * q for q in som], t=tr))
pz.sort(key=lambda p: ('BKINWFWLCFRLRI'.index(p['cara']), round(p['v'][:, 1].mean(), 1), p['v'][:, 2].mean()))
# hueco para los ocho ladrillos de ella: bajo la ventana redonda, dos hiladas de cuatro
C = [cam.proy(p['v'][:len(p['v'])].mean(0)) for p in pz]; ar = [np.ptp(p['uv'], 0) for p in pz]; cand = [i for i, p in enumerate(pz) if p['cara'] == 'WL' and p['tipo'] == 'ladrillo' and ar[i][0] > 34 and 1050 < C[i][0] < 1262 and 836 < C[i][1] < 912]; fil = {}
for i in sorted(cand, key=lambda i: C[i][1]):
    k = next((k for k in fil if abs(np.mean([C[j][1] for j in fil[k]]) - C[i][1]) < 9), len(fil)); fil.setdefault(k, []).append(i)
print({k: [tuple(np.round(C[i]).astype(int)) for i in sorted(v, key=lambda i: C[i][0])] for k, v in fil.items()})
buenas = [sorted(v, key=lambda i: C[i][0]) for v in fil.values() if len(v) >= 4]; par = buenas[1:3] if len(buenas) > 2 else buenas[:2]; ella = [i for v in par[::-1] for i in v[:4]]; print('hueco', len(ella))
caja = [590, 150, 1662, 1304]; hoja = F[caja[1]:caja[3], caja[0]:caja[2]].copy(); yy = BAJA - caja[1]; z = ME0[360:360 + hoja.shape[0] - yy, caja[0]:caja[2]]; hoja[yy:yy + len(z)] = z; hoja[yy:yy + 110, :60] = cv2.GaussianBlur(ME[690:800, 1290:1350], (0, 0), 3)
guarda(sal, 'ladrillos.json', pz, dict(caja=caja, cara=[p['cara'] for p in pz], ella=ella)); Image.fromarray(hoja).save(sal / 'L-casa.webp', quality=88, method=6)
# --- el prado sin casa
obraM = pol([(556, 505), (606, 505), (640, 560), (660, 530), (740, 380), (750, 240), (925, 240), (930, 380), (1070, 530), (1130, 575), (1160, 572), (1340, 355), (1385, 355), (1560, 510), (1625, 535), (1660, 590), (1690, 800), (1690, 1000), (556, 1000)]); obraM = cv2.dilate(obraM.astype(np.uint8), np.ones((37, 37), np.uint8)) > 0 # lo que tapa la casa a medio hacer
va = cv2.dilate(sil.astype(np.uint8), np.ones((17, 17), np.uint8)); tr = cv2.resize(F[250:760, 1664:1996], None, fx=.86, fy=.86, interpolation=cv2.INTER_AREA).astype(float); h_, w_ = tr.shape[:2]; fila = np.concatenate([tr[:, ::-1], tr], 1); k_ = np.clip((np.arange(h_) - 60) / 60, 0, 1)[:, None, None]; src = ME[Y, np.clip(X + 230, 0, 1999)].astype(float); y0 = 748 - h_
for x0, bl, fx in ((560, .32, 0), (560 + 2 * w_, .12, 1)): # árboles lejanos, con algo de bruma
    fi = cv2.resize(fila, None, fx=1, fy=1.3) if fx else fila; h_ = len(fi); y0 = 748 - h_; k_ = np.clip((np.arange(h_) - 50) / 50, 0, 1)[:, None, None]; q_ = fi[:, :min(2 * w_, 1996 - x0)]; q_ = q_ * (1 - bl) + np.array([205, 218, 214]) * bl; z = src[y0:y0 + h_, x0:x0 + q_.shape[1]]; z[:] = q_ * k_ + z * (1 - k_)
sua = lambda M, e, s: np.maximum(cv2.GaussianBlur(cv2.erode(M.astype(np.uint8), np.ones((e, e))).astype(np.float32), (0, 0), s), cv2.erode(M.astype(np.uint8), np.ones((3 * e, 3 * e))))[..., None]
am = sua(obraM, 9, 7); dentro = ME * (1 - am) + src * am; av = cv2.GaussianBlur(va.astype(np.float32), (0, 0), 3)[..., None]; pra = pol([(640, 742), (1000, 712), (1300, 706), (1625, 716), (1625, 965), (1500, 985), (1300, 1000), (1050, 1012), (840, 1035), (640, 1000)]); dentro = hierba(dentro, pra | pol([(640, 742), (1625, 716), (1625, 1100), (640, 1100)]), (706, 1040), F[1000:1070, 640:710]); 
for y0_, y1_ in [(y, y + 1) for y in range(720, 990)]: # los bordes del prado nuevo toman el color de lo que tienen al lado
    for x_, v_, s_ in ((640, slice(596, 628), 1), (1636, slice(1650, 1682), -1)):
        ve = F[max(720, y0_ - 14):y0_ + 15, v_].astype(float); ve = np.median(ve[ve[..., 1] > ve[..., 0] - 12], 0) if (ve[..., 1] > ve[..., 0] - 12).any() else 0; xx = np.arange(90); d_ = (np.exp(-xx / 34) * .85)[:, None]; c_ = x_ + s_ * xx; mio = dentro[y0_, c_].mean(0); dentro[y0_, c_] += np.clip(ve - mio, -22, 22) * d_ if np.ndim(ve) else 0
av[(Y > 590) & (X < 630)] *= (va[(Y > 590) & (X < 630)] > 0)[:, None]; B = dentro * av + F * (1 - av)
suelo = (Y > np.interp(X, [560, 640, 1010, 1610, 1680], [968, 958, 990, 936, 936])) & (Y < 1060) & (X > 560) & (X < 1690) | z2([(782, 1150), (1300, 1150), (1305, 1240), (900, 1265), (782, 1200)]); a = cv2.GaussianBlur(suelo.astype(np.float32), (0, 0), 3)[..., None]; B = F * a + B * (1 - a); B = B.clip(0, 255).round().astype(np.uint8)
def capaw(n, rgb, al, q=86):
    ys, xs = np.nonzero(al > .02); c = [int(max(0, xs.min() - 2)), int(max(0, ys.min() - 2)), int(min(2000, xs.max() + 3)), int(min(1333, ys.max() + 3))]; Image.fromarray(np.dstack([rgb, (al * 255).round().astype(np.uint8)])[c[1]:c[3], c[0]:c[2]]).save(sal / f'{n}.webp', quality=q, method=6); return c
dif = cv2.GaussianBlur(cv2.dilate((np.abs(B.astype(int) - F).max(-1) > 6).astype(np.uint8), np.ones((9, 9))).astype(np.float32), (0, 0), 2); cj = {'L-prado-fondo': capaw('L-prado-fondo', B, dif)}
# --- matas y hierba de delante de la pared
mat = g([(-10, 860), (-10, 690), (60, 680), (130, 720), (200, 715), (250, 780), (260, 860)]) | z1([(820, 980), (1090, 980), (1110, 1130), (1240, 1260), (740, 1260), (600, 1200), (840, 1140)]) | z2([(0, 1130), (240, 1120), (560, 1160), (620, 1080), (720, 1080), (740, 1170), (790, 1200), (0, 1300)]) | z2([(1190, 1130), (1280, 1080), (1310, 990), (1420, 990), (1420, 1080), (1600, 1080), (1640, 980), (1710, 980), (1740, 1090), (1850, 1000), (1850, 1200), (1190, 1200)])
bb = LA[..., 2] - 128; verde = (ra < 3) & (bb > 14) & (hsv[..., 1] > 95) | (hsv[..., 0] > 18) & (hsv[..., 0] < 32) & (hsv[..., 1] > 130) & (ra < 14) | (g([(0, 860), (0, 690), (60, 680), (130, 725), (190, 720), (232, 780), (240, 860)])); verde = cv2.morphologyEx((verde & mat).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) > 0
n, l, st, _ = cv2.connectedComponentsWithStats(verde.astype(np.uint8)); verde &= st[l, 4] > 40; cj['L-delante'] = capaw('L-delante', F, cv2.GaussianBlur(verde.astype(np.float32), (0, 0), .7))
# --- el andamio, la escalera, el montón de ladrillos y la artesa: de la lámina a medio hacer
def bar(x0, y0, x1, y1, w): d = np.array([y0 - y1, x1 - x0], float); d *= w / 2 / np.hypot(*d); return pol([(x0 + d[0], y0 + d[1]), (x1 + d[0], y1 + d[1]), (x1 - d[0], y1 - d[1]), (x0 - d[0], y0 - d[1])])
AND = [pol([(587, 517), (602, 516), (603, 940), (589, 940)]), pol([(671, 529), (684, 529), (684, 902), (671, 902)]), pol([(847, 488), (862, 488), (864, 990), (849, 990)]), pol([(924, 501), (939, 501), (940, 935), (926, 985)]), pol([(562, 592), (790, 573), (845, 565), (914, 573), (914, 584), (948, 586), (948, 600), (860, 599), (700, 605), (562, 606)]), pol([(600, 601), (686, 610), (686, 619), (600, 613)]), pol([(569, 755), (705, 752), (848, 762), (959, 764), (959, 775), (950, 788), (850, 788), (848, 775), (685, 770), (684, 780), (600, 780), (569, 768)]),
    bar(594, 622, 832, 886, 13), bar(856, 604, 612, 872, 13), bar(887, 640, 803, 1009, 15), bar(946, 640, 866, 1022, 15), *[bar(*q, 11) for q in ((877, 684, 938, 686), (864, 738, 918, 740), (851, 793, 908, 796), (838, 848, 896, 852), (825, 904, 882, 912), (812, 960, 868, 970))], pol([(953, 831), (987, 838), (950, 1004), (914, 993)]), pol([(720, 757), (752, 744), (780, 737), (800, 745), (842, 763)]), pol([(740, 540), (782, 532), (812, 539), (809, 558), (845, 566), (790, 578), (740, 575)]),
    pol([(577, 590), (590, 586), (605, 592), (609, 625), (596, 632), (582, 620)]), pol([(839, 566), (868, 566), (875, 590), (862, 616), (845, 610)]), pol([(580, 755), (604, 757), (605, 778), (584, 778)]), pol([(840, 908), (860, 905), (874, 938), (862, 948), (846, 932)])]
SUELTO = [pol([(581, 952), (597, 940), (612, 922), (651, 918), (652, 904), (682, 902), (714, 907), (714, 920), (747, 926), (747, 938), (771, 943), (771, 960), (784, 968), (784, 990), (701, 1002), (652, 986), (581, 970)]), pol([(700, 1006), (728, 1002), (772, 1012), (771, 1031), (755, 1038), (700, 1026)]), pol([(952, 998), (992, 993), (1046, 1010), (1045, 1027), (1018, 1036), (952, 1016)]), pol([(1037, 958), (1106, 951), (1150, 951), (1172, 932), (1184, 904), (1196, 906), (1190, 944), (1238, 954), (1230, 992), (1105, 1022), (1052, 1001)])]
for n_, M in (('L-andamio', AND), ('L-monton', SUELTO)): cj[n_] = capaw(n_, ME, cv2.GaussianBlur(np.any(M, 0).astype(np.float32), (0, 0), .7), 84)
json.dump(cj, open(sal / 'capas-l.json', 'w')); ver(F, lab, sal / 'ver-l.png', (560, 130, 1680, 990)); Image.fromarray(B).save(sal / 'prado.png'); q = B.copy(); al_ = np.any([*AND, *SUELTO], 0); q[verde] = F[verde]; q[al_] = ME[al_]; Image.fromarray(q[300:1080, 540:1720]).save(sal / 'mata.png'); print(cj, [f'{n} {(sal / n).stat().st_size // 1024} KB' for n in ('L-casa.webp', 'L-prado-fondo.webp', 'L-delante.webp', 'L-andamio.webp', 'L-monton.webp')])
import collections; print(collections.Counter(p['tipo'] for p in pz))
