# La cocina del barco (AJ-39), de lámina plana a habitación en la que se entra. Uso: python3 tools/reino/cocina_dib.py fotos-privadas/reino-bahia tools/reino/dibujos/cocina
# Medidas a mano sobre la lámina a 2000 de ancho. Su cámara: punto de fuga (1003,728), F = 1300, a 1,3 m del suelo. Mundo: X derecha, Y arriba, Z hacia el fondo (m).
import sys, json, cv2, numpy as np
bah, sal = sys.argv[1:3]; CX, CY, F, OJO, FON = 1003., 728., 1300., 1.3, 10.4
im = cv2.imread(f'{bah}/AJ-39.jpg').astype('f4') / 255; H, W = im.shape[:2]; K = W / 2000; P = lambda l: np.int32(np.float32(l) * K)
PERFIL = [(0, 0), (3.0, 0), (3.15, .8), (3.2, 1.4), (3.0, 2.0), (2.5, 2.5), (1.7, 2.82), (0, 2.95)] # media sección de la bodega
# nombre: [silueta, volúmenes, profundidad si no toca ninguno, cuánto se balancea]. caja: x0,x1,y0,y1,z0,z1 · cil: x,z,radio · plano: x
C = {
 'viga': [[(0, 0), (2000, 0), (2000, 515), (1962, 487), (1940, 420), (1900, 360), (1830, 280), (1750, 215), (1683, 195), (1688, 165), (1655, 130), (1400, 116), (1000, 108), (600, 116), (345, 130), (318, 160), (322, 190), (250, 215), (180, 270), (110, 345), (60, 420), (42, 480), (0, 512)], [], 3.2, 0],
 'barril1': [[(0, 1060), (60, 1054), (140, 1064), (165, 1085), (190, 1190), (196, 1333), (0, 1333)], [('cil', -1.95, 2.95, .27)], 2.95, 0],
 'saco1': [[(195, 1165), (230, 1154), (300, 1175), (312, 1200), (305, 1215), (345, 1240), (354, 1270), (377, 1298), (370, 1310), (310, 1333), (195, 1333)], [('cil', -1.62, 3.2, .24)], 3.1, 0],
 'barril2': [[(1875, 1070), (1920, 1052), (2000, 1050), (2000, 1333), (1845, 1333), (1836, 1290), (1842, 1190), (1865, 1110)], [('cil', 2.0, 2.95, .27)], 2.95, 0],
 'horno1': [[(0, 780), (25, 755), (45, 765), (60, 780), (110, 742), (127, 748), (80, 795), (77, 848), (220, 855), (220, 885), (204, 890), (206, 1158), (0, 1160)], [('plano', -2.33)], 3.6, 0],
 'horno2': [[(2000, 780), (1988, 785), (1970, 780), (1965, 767), (1935, 769), (1935, 805), (1915, 820), (1925, 862), (1798, 865), (1798, 895), (1816, 900), (1814, 1200), (2000, 1210)], [('plano', 2.33)], 3.6, 0],
 'fogon1': [[(175, 262), (245, 260), (246, 750), (258, 800), (296, 800), (285, 760), (297, 745), (335, 735), (350, 730), (395, 745), (409, 760), (395, 775), (392, 802), (470, 801), (489, 810), (485, 822), (468, 832), (468, 985), (475, 995), (471, 1015), (471, 1045), (481, 1056), (465, 1066), (450, 1050), (440, 1015), (291, 1095), (286, 1155), (262, 1163), (240, 1110), (206, 1090), (206, 880), (80, 838), (100, 815), (165, 808), (175, 750)], [('caja', -3.4, -2.17, 0, .93, 3.9, 5.15)], 4.6, 0],
 'fogon2': [[(1762, 260), (1830, 260), (1832, 750), (1840, 755), (1849, 812), (1918, 828), (1800, 862), (1800, 895), (1816, 900), (1813, 1095), (1778, 1100), (1764, 1160), (1750, 1176), (1732, 1165), (1722, 1092), (1575, 1015), (1565, 1062), (1550, 1071), (1537, 1062), (1545, 1015), (1547, 995), (1552, 835), (1527, 820), (1530, 807), (1545, 804), (1624, 812), (1622, 770), (1609, 755), (1622, 745), (1660, 727), (1685, 727), (1722, 742), (1736, 758), (1722, 772), (1720, 812), (1750, 815), (1755, 755), (1762, 750)], [('caja', 2.15, 3.4, 0, .93, 3.8, 5.1)], 4.6, 0],
 'cazo1': [[(335, 195), (350, 200), (346, 260), (326, 455), (350, 480), (366, 510), (355, 531), (320, 532), (294, 500), (290, 470), (304, 455), (312, 440), (328, 250)], [], 3.2, 1],
 'cobre1': [[(408, 190), (428, 195), (429, 250), (422, 330), (455, 345), (463, 390), (450, 430), (395, 446), (364, 415), (360, 370), (380, 340), (405, 330), (409, 250)], [('cil', -1.62, 3.75, .2)], 3.7, 1],
 'sarten1': [[(470, 240), (481, 290), (480, 420), (500, 425), (510, 405), (511, 280), (526, 285), (526, 410), (555, 430), (567, 480), (550, 530), (500, 546), (475, 546), (455, 515), (452, 480), (437, 465), (439, 450), (467, 445), (465, 300)], [], 4.2, 1],
 'ajos': [[(590, 395), (615, 395), (615, 430), (630, 440), (628, 560), (610, 592), (590, 590), (572, 560), (572, 440), (590, 425)], [('cil', -1.6, 5.3, .14)], 5.2, 1],
 'barra1': [[(334, 134), (350, 134), (636, 378), (633, 393), (620, 390), (334, 156)], [('plano', -1.57)], 4, 0],
 'olla': [[(1575, 240), (1600, 250), (1600, 303), (1640, 350), (1650, 368), (1668, 380), (1674, 440), (1660, 490), (1640, 502), (1560, 504), (1525, 480), (1516, 430), (1521, 385), (1540, 375), (1545, 340), (1585, 298)], [('cil', 1.56, 3.65, .24)], 3.55, 1],
 'sarten2': [[(1452, 305), (1466, 310), (1466, 410), (1495, 430), (1501, 480), (1475, 528), (1440, 533), (1421, 500), (1425, 450), (1445, 415), (1447, 365)], [], 4.4, 1],
 'cebollas': [[(1385, 395), (1410, 395), (1412, 430), (1424, 445), (1421, 560), (1405, 601), (1385, 596), (1370, 560), (1372, 440), (1388, 425)], [('cil', 1.6, 5.4, .14)], 5.3, 1],
 'barra2': [[(1656, 134), (1672, 138), (1670, 156), (1382, 392), (1366, 390), (1368, 378)], [('plano', 1.57)], 4, 0],
 'peces1': [[(650, 463), (690, 458), (685, 500), (718, 485), (719, 590), (702, 608), (686, 600), (678, 636), (650, 630), (655, 600), (640, 560), (645, 500)], [], 6.1, 1],
 'peces2': [[(1298, 480), (1315, 485), (1322, 470), (1350, 467), (1345, 500), (1361, 550), (1353, 610), (1335, 633), (1320, 610), (1318, 590), (1303, 599), (1289, 580), (1289, 530)], [], 6.1, 1],
 'tina': [[(470, 905), (480, 900), (500, 908), (540, 890), (592, 892), (595, 882), (616, 888), (626, 910), (618, 1000), (590, 1020), (545, 1024), (500, 1016), (480, 1000)], [('cil', -2.02, 6.1, .34)], 6.0, 0],
 'caja2': [[(1389, 890), (1490, 882), (1553, 905), (1553, 1025), (1462, 1031), (1389, 985)], [('caja', 1.98, 2.9, 0, .59, 5.6, 6.6)], 6.2, 0],
 'barrilA': [[(566, 792), (590, 785), (620, 783), (655, 785), (675, 792), (685, 840), (685, 900), (676, 955), (620, 967), (570, 955), (556, 900), (556, 840)], [('cil', -2.13, 7.35, .37)], 7.3, 0],
 'barrilR': [[(1333, 790), (1360, 782), (1385, 780), (1415, 783), (1434, 790), (1446, 840), (1446, 900), (1430, 955), (1380, 965), (1330, 955), (1318, 900), (1319, 840)], [('cil', 2.12, 7.4, .37)], 7.35, 0],
 'arcon': [[(1438, 787), (1485, 787), (1486, 725), (1505, 700), (1503, 676), (1518, 672), (1532, 676), (1532, 700), (1548, 725), (1546, 789), (1553, 795), (1553, 905), (1440, 885)], [], 7.1, 0],
 'barrilB': [[(604, 725), (610, 695), (640, 685), (700, 686), (722, 712), (722, 750), (712, 768), (735, 775), (748, 830), (742, 920), (700, 930), (660, 925), (650, 850), (655, 772), (615, 765)], [('cil', -1.95, 8.6, .33)], 8.5, 0],
 'barrilT': [[(1299, 730), (1310, 702), (1345, 695), (1420, 700), (1441, 730), (1441, 765), (1425, 785), (1310, 787), (1299, 760)], [], 8.0, 0],
 'saco2': [[(742, 832), (755, 829), (775, 835), (772, 850), (795, 880), (806, 905), (818, 913), (800, 922), (770, 930), (744, 925), (742, 890), (752, 858)], [('cil', -1.52, 8.6, .22)], 8.5, 0],
 'saco3': [[(1258, 850), (1310, 844), (1325, 880), (1325, 942), (1270, 944), (1235, 936), (1255, 890)], [('cil', 1.7, 8.1, .28)], 8.0, 0],
 'cajas1': [[(775, 768), (803, 762), (805, 730), (815, 722), (825, 722), (838, 735), (833, 760), (868, 763), (870, 830), (873, 895), (860, 902), (800, 902), (778, 860), (775, 835)], [], 9.7, 0],
 'cajas2': [[(1134, 825), (1150, 825), (1153, 770), (1160, 752), (1210, 752), (1218, 775), (1213, 828), (1226, 836), (1213, 903), (1134, 903)], [], 9.7, 0]}
PUERTA = [(925, 552), (940, 540), (1000, 534), (1065, 540), (1083, 552), (1085, 800), (923, 800)]
yy, xx = np.mgrid[0:H, 0:W].astype('f4') / K; dx, dy = (xx - CX) / F, (CY - yy) / F
def fondo(dx, dy): # dónde da cada rayo en la bodega vacía: z, longitud por la sección, y qué es (0 suelo, 1 pared, 2 techo, 3 fondo)
    Z = np.full(dx.shape, FON, 'f4'); L = np.zeros_like(Z); T = np.full(dx.shape, 3, 'u1'); lo = 0
    for i, ((a, b), (c, d)) in enumerate(zip(PERFIL, PERFIL[1:])): # |dx| z = a + t (c-a); OJO + dy z = b + t (d-b)
        ax, u, v = np.abs(dx), c - a, d - b; det = ax * -v + u * dy; det = np.where(abs(det) < 1e-9, 1e-9, det); z = (a * -v + u * (b - OJO)) / det; t = (ax * (b - OJO) - dy * a) / det
        ok = (t >= -.001) & (t <= 1.001) & (z > .1) & (z < Z); Z = np.where(ok, z, Z); l = np.hypot(u, v); L = np.where(ok, lo + t * l, L); T = np.where(ok, 0 if i == 0 else 1 if i < 4 else 2, T); lo += l
    return Z.astype('f4'), L.astype('f4'), T.astype('u1')
Z, L, T = fondo(dx, dy)
# --- 1. Fuera el rayo de luna pintado (la app pone uno de verdad): se iguala su claridad con la de los lados
ry = [380, 690]; b = im.copy(); suave = cv2.GaussianBlur(im, (0, 0), 13 * K); obj = suave.copy()
for y in range(int(372 * K), int(705 * K)):
    t = (y / K - 250) / 440; x0, x1 = int((820 - 110 * t - 38) * K), int((1180 + 112 * t + 38) * K); r = np.linspace(0, 1, x1 - x0)[:, None]; obj[y, x0:x1] = suave[y, x0] * (1 - r) + suave[y, x1] * r
m = np.zeros((H, W), 'f4'); cv2.fillPoly(m, [P([(786, 392), (1214, 392), (1310, 705), (690, 705)])], 1); m = cv2.GaussianBlur(m, (0, 0), 16 * K)[..., None]
b = im * (1 - m) + np.clip((im - suave) * 1.1 + np.minimum(obj, suave) * np.float32([1.0, .98, .97]), 0, 1) * m; b = b.astype('f4')
# --- 2. Cada cosa, recortada (la silueta a mano, afinada con GrabCut), de delante a atrás
u8 = (b * 255).astype('u1'); tapado = np.zeros((H, W), 'u1'); capas = {}; elip = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
for n, (pol, *_) in C.items():
    q = np.zeros((H, W), 'u1'); cv2.fillPoly(q, [P(pol)], 1)
    if n not in ('viga', 'barra1', 'barra2'):
        x, y, w, h = cv2.boundingRect(P(pol)); g = 24; sl = np.s_[max(0, y - g):y + h + g, max(0, x - g):x + w + g]; qq = q[sl]; fino = min(w, h) < 90 * K; tri = np.where(cv2.dilate(qq, elip(11)) == 0, 0, np.where(cv2.erode(qq, elip(7 if fino else 17), borderValue=1) == 1, 1, np.where(qq == 1, 3, 2))).astype('u1')
        cv2.setRNGSeed(3); cv2.grabCut(u8[sl], tri, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); r = cv2.medianBlur(((tri == 1) | (tri == 3)).astype('u1'), 7); r = cv2.morphologyEx(r, cv2.MORPH_CLOSE, elip(5)); q[:] = 0; q[sl] = r
    q = q & (1 - tapado); capas[n] = q; tapado |= q
# --- 3. La bodega vacía: lo tapado se rellena con tablas (AJ-33) puestas en su perspectiva
tab = cv2.imread(f'{bah}/AJ-33.jpg').astype('f4') / 255; tab = cv2.resize(tab, (1024, 1024), interpolation=cv2.INTER_AREA); lib = (tapado == 0)
X = dx * Z; ref = cv2.erode(lib.astype('u1'), elip(9)) == 1; tapado = cv2.dilate(tapado, elip(9)); hueco = cv2.dilate(tapado, elip(13)); rel = cv2.inpaint((cv2.resize(b, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA) * 255).astype('u1'), cv2.resize(hueco, None, fx=.25, fy=.25, interpolation=cv2.INTER_NEAREST), 9, cv2.INPAINT_TELEA).astype('f4') / 255; rel = cv2.GaussianBlur(cv2.resize(rel, (W, H)), (0, 0), 22 * K)
def tablas(u, v, esc=1 / 2.2): t = cv2.remap(tab, ((u * esc) % 1 * 1023).astype('f4'), ((v * esc) % 1 * 1023).astype('f4'), cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE); g = t / tab.mean((0, 1)); return np.clip(1 + (g.mean(2, keepdims=True) - 1) * .7, .45, 1.12)
gir = tab.std(1).mean() < tab.std(0).mean() # ¿las tablas van en horizontal?
su = tablas(Z, X) if gir else tablas(X, Z); pa = tablas(Z, L) if gir else tablas(L, Z); fo = tablas(X, dy * Z) if gir else tablas(dy * Z, X)
tx = np.where((T == 0)[..., None], su, np.where((T == 3)[..., None], fo, pa)); osc = np.where(T == 0, .72, .92)[..., None]; fill = np.clip(rel * tx * osc, 0, 1)
pl = cv2.GaussianBlur(cv2.dilate(tapado, elip(5)).astype('f4'), (0, 0), 1.6)[..., None]; pl = np.where(cv2.dilate(tapado, elip(3))[..., None] > 0, 1, pl); vacia = b * (1 - pl) + fill * pl
pu = np.zeros((H, W), 'f4'); cv2.fillPoly(pu, [P(PUERTA)], 1); a = 1 - cv2.GaussianBlur(pu, (0, 0), 1)
def guarda(n, c, a=None, q=88):
    c = np.clip(c, 0, 1)
    if a is not None: # el color se extiende por debajo de lo transparente
        s, w = c * a[..., None], a.copy()
        for g in (2, 6): B = cv2.GaussianBlur(s, (0, 0), g); Q = cv2.GaussianBlur(w, (0, 0), g)[..., None]; f = (w < .6)[..., None] & (Q > .02); s = np.where(f, B / np.maximum(Q, 1e-3), s); w = np.where(f[..., 0], 1, w)
        c = np.dstack([np.where((a > .97)[..., None], c, s / np.maximum(w, 1e-3)[..., None]), a])
    cv2.imwrite(f'{sal}/{n}.webp', (np.clip(c, 0, 1) * 255).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, q])
guarda('bodega', vacia, a, 90); guarda('tabla', cv2.resize(tab if not gir else np.rot90(tab).copy(), (512, 512), interpolation=cv2.INTER_AREA)); x, y, w, h = cv2.boundingRect(P(PUERTA)); guarda('puerta', b[y:y + h, x:x + w])
# --- 4. Volumen: en cada nudo de una rejilla, a qué distancia está lo pintado
def hondo(dx, dy, vol, z0):
    z = np.full(dx.shape, 99., 'f4')
    for v in vol:
        if v[0] == 'plano': c = v[1] / np.where(abs(dx) < 1e-6, 1e-6, dx); z = np.minimum(z, np.where((c > 1) & (c < 9), c, 99))
        elif v[0] == 'cil': _, cx, cz, r = v; A = dx ** 2 + 1; Bq = dx * cx + cz; Cq = cx ** 2 + cz ** 2 - r * r; D = Bq ** 2 - A * Cq; z = np.minimum(z, np.where(D > 0, (Bq - np.sqrt(np.maximum(D, 0))) / A, cz))
        else:
            _, x0, x1, y0, y1, a0, a1 = v; sg = lambda d: np.where(abs(d) < 1e-6, 1e-6, d); t = [np.sort(np.stack([p / sg(d), q / sg(d)]), 0) for p, q, d in ((x0, x1, dx), (y0 - OJO, y1 - OJO, dy), (a0, a1, np.ones_like(dx)))]; en = np.max([k[0] for k in t], 0); sa = np.min([k[1] for k in t], 0); z = np.minimum(z, np.where((en < sa) & (en > .5), en, 99))
    return np.where(z > 90, z0, z)
J, B, nv, ni = [], [], 0, 0
for n, q in capas.items():
    x, y, w, h = cv2.boundingRect(q); al = cv2.GaussianBlur(cv2.erode(q, elip(3), borderValue=1).astype('f4'), (0, 0), .8); sl = np.s_[y:y + h, x:x + w]; guarda('c-' + n, b[sl], al[sl]); pol, vol, z0, mv = C[n]
    nx, ny = max(2, int(w / K / 9)), max(2, int(h / K / 9)); gx, gy = np.meshgrid(np.linspace(x, x + w, nx + 1) / K, np.linspace(y, y + h, ny + 1) / K); ddx, ddy = (gx - CX) / F, (CY - gy) / F; z = hondo(ddx, ddy, vol, z0); V = np.stack([ddx * z, OJO + ddy * z, z], -1).reshape(-1, 3).astype('<f4')
    idx = np.arange((nx + 1) * (ny + 1)).reshape(ny + 1, nx + 1); I = []
    for j in range(ny):
        for i in range(nx):
            if q[int(y + h * j / ny):int(y + h * (j + 1) / ny) + 2, int(x + w * i / nx):int(x + w * (i + 1) / nx) + 2].any(): a_, b_, c_, d_ = idx[j, i], idx[j, i + 1], idx[j + 1, i], idx[j + 1, i + 1]; I += [a_, c_, b_, b_, c_, d_]
    I = np.array(I) + nv; B.append((V, I.astype('<u2'))); J.append(dict(n=n, caja=[x / K, y / K, w / K, h / K], i=ni, k=len(I), z=float(np.median(z)), y1=float(V[:, 1].max()), mv=mv)); nv += len(V); ni += len(I)
open(f'{sal}/cocina.bin', 'wb').write(b''.join(v.tobytes() for v, _ in B) + b''.join(i.tobytes() for _, i in B))
xp, yp, wp, hp = [v / K for v in cv2.boundingRect(P(PUERTA))]; json.dump(dict(vertices=nv, indices=ni, capas=J, perfil=PERFIL, fondo=FON, puerta=[xp, yp, wp, hp]), open(f'{sal}/cocina.json', 'w')); print(nv, ni // 3, len(J))
# --- 5. Tres Dientes, persona y esqueleto, sobre el mismo marco
for n, f in (('td-vivo', 'AJ-3'), ('td-hueso', 'AJ-4')):
    g = cv2.imread(f'{bah}/{f}.jpg').astype('f4') / 255; k = g.shape[1] / 890; g = g[int(16 * k):int(580 * k), int(100 * k):int(425 * k)]; w = (g.min(2) > .9).astype('u1'); num, lab, st, _ = cv2.connectedComponentsWithStats(w, connectivity=4); al = np.ones(w.shape, 'f4'); bor = set(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])
    for i in range(1, num):
        if i in bor or (f == 'AJ-4' and st[i, 4] > 60 and st[i, 1] > 150 * k): al[lab == i] = 0
    al = cv2.GaussianBlur(cv2.erode(al, elip(3)), (0, 0), .7); h2 = 900; w2 = round(h2 * g.shape[1] / g.shape[0]); guarda(n, cv2.resize(g, (w2, h2), interpolation=cv2.INTER_AREA), cv2.resize(al, (w2, h2), interpolation=cv2.INTER_AREA)); print(n, w2, h2)
if len(sys.argv) > 3: cv2.imwrite(sys.argv[3], np.vstack([cv2.resize(vacia, (1400, 934)) * 255, cv2.resize(np.where(tapado[..., None] > 0, b, np.float32([.9, .3, .9])), (1400, 934)) * 255]))
