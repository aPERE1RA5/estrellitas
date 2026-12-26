# Prepara la pintura del barco en 3D a partir de sus láminas (AF-25, AJ-50, AJ-51) y del mar (AJ-30…33, AJ-49).
# Uso: python3 barco_dib.py <carpeta reino-bosque> <carpeta reino-bahia> <salida>. Medidas «u» = píxeles de la lámina de perfil a 1500 de ancho.
import sys, cv2, numpy as np
bos, bah, sal = sys.argv[1:4]; lee = lambda f: cv2.imread(f).astype('f4') / 255
per, det, fre = lee(f'{bah}/AJ-51.jpg'), lee(f'{bah}/AJ-50.jpg'), lee(f'{bos}/AF-25.jpg'); KP, KD, KF = per.shape[1] / 1500, det.shape[1] / 1125, fre.shape[1] / 1125
def alfa(im, corte=.86, dentro=60): # el blanco que toca el borde, y los huecos blancos grandes de dentro
    b = (im.min(2) > corte).astype('u1'); n, L, st, _ = cv2.connectedComponentsWithStats(b, connectivity=4); m = np.ones(b.shape, 'f4'); borde = set(np.r_[L[0], L[-1], L[:, 0], L[:, -1]])
    for i in range(1, n):
        if i in borde or st[i, 4] > dentro: m[L == i] = 0
    m = cv2.erode(m, np.ones((3, 3))); return cv2.GaussianBlur(m, (0, 0), .7)
def sinblanco(im, a, lim=.72, gris=.14): # el papel que queda entre barandas y rotos
    im = im.astype(np.float32); m = ((im.min(2) > lim) & (im.max(2) - im.min(2) < gris)).astype(np.float32); return a * (1 - np.clip(cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5))), (0, 0), 1), 0, 1))
def guarda(n, im, a=None, q=88): # el color se extiende por debajo de lo transparente para que no salga un filo claro
    im = np.clip(im, 0, 1)
    if a is not None:
        c, w = im * a[..., None], a.copy()
        for s in (2, 5, 14, 40): B = cv2.GaussianBlur(c, (0, 0), s); W = cv2.GaussianBlur(w, (0, 0), s)[..., None]; r = B / np.maximum(W, 1e-3); f = (w < .5)[..., None] & (W > .02); c = np.where(f, r, c); w = np.where(f[..., 0], 1, w)
        im = np.dstack([np.where((a > .97)[..., None], im, c / np.maximum(w, 1e-3)[..., None]), a])
    cv2.imwrite(f'{sal}/{n}.webp', (np.clip(im, 0, 1) * 255).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, im.shape)
def endereza(im, q, w, h, k, mx=0, my=0): # q: esquinas arriba-izq, arriba-der, abajo-der, abajo-izq; mx, my: margen alrededor
    M = cv2.getPerspectiveTransform(np.float32(q) * k, np.float32([[mx, my], [w - mx, my], [w - mx, h - my], [mx, h - my]])); return cv2.warpPerspective(im, M, (w, h), flags=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC, borderValue=(1, 1, 1))
# --- el casco, de perfil: x 280…1350, y 530…960. Donde había unas volutas que parecían letras, los caballitos de la lámina de frente
cab = endereza(fre, [(437, 988), (572, 966), (566, 1030), (447, 1046)], int(80 * KP), int(46 * KP), KF); x, y = int(398 * KP), int(706 * KP); h, w = cab.shape[:2]
mm = np.zeros((h, w), 'f4'); cv2.fillPoly(mm, [np.int32(np.float32([(4, 6), (74, 2), (66, 24), (48, 38), (24, 44), (4, 42)]) * KP)], 1); mm = cv2.GaussianBlur(mm, (0, 0), 2)[..., None]; per[y:y + h, x:x + w] = per[y:y + h, x:x + w] * (1 - mm) + cab * mm
A = alfa(per); cor = lambda im, x0, y0, x1, y1, w, h: cv2.warpAffine(im, np.float32([[w / ((x1 - x0) * KP), 0, -x0 * w / (x1 - x0)], [0, h / ((y1 - y0) * KP), -y0 * h / (y1 - y0)]]), (w, h), flags=cv2.INTER_CUBIC, borderValue=(1, 1, 1) if im.ndim == 3 else 0)
# los trozos repintados con más detalle (AJ-58, 59 y 60): son calcos, así que caen en su sitio (vistas-barco.json); se les pone la luz de la lámina de antes para que no se note la unión
TROZOS = [(59, 640, 590, 1120, 910), (58, 200, 580, 680, 900), (60, 900, 530, 1400, 905)]
def fina(x0, y0, x1, y1, w, h):
    o = cor(per, x0, y0, x1, y1, w, h); viejo = o.copy(); s, sy = w / (x1 - x0), h / (y1 - y0); bl = lambda i, m: cv2.GaussianBlur(i * m[..., None], (0, 0), 14 * s) / np.maximum(cv2.GaussianBlur(m, (0, 0), 14 * s), 1e-3)[..., None]
    for n, a, b, c, d in TROZOS:
        im = lee(f'{bah}/AJ-{n}.jpg'); q = np.float32([[(c - a) * s / im.shape[1], 0, (a - x0) * s], [0, (d - b) * sy / im.shape[0], (b - y0) * sy]]); g = im.shape[1] / ((c - a) * s); im = cv2.GaussianBlur(im, (0, 0), .45 * g) if g > 1.15 else im
        p = cv2.warpAffine(im, q, (w, h), flags=cv2.INTER_CUBIC, borderValue=(1, 1, 1)); X, Y = np.meshgrid((np.arange(w) + .5) / s + x0, (np.arange(h) + .5) / sy + y0); m = np.clip(np.minimum((X - a) / (1 if a < 210 else 22), (c - X) / 22), 0, 1) * np.clip(np.minimum((Y - b) / 3, (d - Y) / 12), 0, 1); m = m.astype('f4')
        t = ((viejo.min(2) < .8) & (p.min(2) < .8) & (m > 0)).astype('f4'); p = np.where((p.min(2) < .8)[..., None], np.clip(p * np.clip(bl(viejo, t) / np.maximum(bl(p, t), 1e-3), .75, 1.35), 0, 1), p); o = o * (1 - m[..., None]) + p * m[..., None]
    return o.astype('f4')
c = fina(280, 530, 1350, 960, 4096, 2048); X, Y = np.meshgrid(280 + np.arange(4096) * 1070 / 4096, 530 + np.arange(2048) * 430 / 2048); borda = np.interp(X, [284, 330, 395, 466, 474, 508, 514, 580, 700, 930, 945, 1035, 1062, 1088, 1125, 1170, 1270, 1318, 1345], [745, 702, 688, 681, 671, 675, 683, 694, 716, 716, 700, 684, 660, 634, 616, 609, 590, 577, 565])
arriba = (Y < borda + 9) | (X < 400) & (Y < 742) | (np.abs(X - 745) < 24) & (Y < 742) | (np.abs(X - 879) < 24) & (Y < 742) | (X > 1215) & (Y > 805); a = np.where(arriba, sinblanco(c, alfa(c, .86, 320), .60, .20), alfa(c, .86, 1e9)); balaustres = (Y < borda + 30) & ((X > 395) & (X < 600) | (X > 1160)); a = np.where(balaustres, np.minimum(a, np.where(X > 1160, sinblanco(c, a, .46, .32), sinblanco(c, a, .52, .24))), a); n, l, st, _ = cv2.connectedComponentsWithStats((a > .4).astype('u1')); a[np.isin(l, np.nonzero(st[:, 4] < 5000)[0])] = 0; guarda('casco', c, a, 86) # por debajo de la borda no hay huecos: lo blanco son brillos y ventanas
c = fina(215, 580, 415, 850, 1024, 1384); a = sinblanco(c, alfa(c, .86, 320), .84); X, Y = np.meshgrid(215 + np.arange(1024) * 200 / 1024, 580 + np.arange(1384) * 270 / 1384); a = np.where((((X - 290) / 27) ** 2 + ((Y - 693) / 27) ** 2 < 1) | (((X - 287) / 14) ** 2 + ((Y - 735) / 24) ** 2 < 1), 1, a).astype('f4'); guarda('pulpo', c, a, 88)
# el pulpo de frente (AJ-62), sin el casco pintado detrás: se le dice por dónde va cada brazo y GrabCut afina el borde (medidas con la lámina a 1500 de ancho)
f = lee(f'{bah}/AJ-62.jpg'); f = cv2.resize(f, (1500, 2000), interpolation=cv2.INTER_AREA); BR = [[(600, 870), (530, 860), (470, 800), (450, 720), (470, 620), (450, 560), (410, 545), (385, 590), (410, 618)], [(640, 900), (520, 915), (420, 930), (340, 990), (290, 1010), (250, 980), (245, 900), (262, 850)], [(650, 960), (520, 1030), (400, 1100), (350, 1200), (380, 1300), (440, 1370), (470, 1410), (440, 1460), (395, 1450), (385, 1415)], [(690, 1000), (640, 1100), (570, 1220), (580, 1310), (640, 1400), (670, 1470), (630, 1540), (560, 1540), (545, 1495), (575, 1480)],
  [(900, 870), (970, 860), (1030, 800), (1050, 720), (1020, 620), (1030, 560), (1070, 542), (1092, 580)], [(860, 900), (980, 915), (1080, 930), (1160, 990), (1220, 1010), (1255, 970), (1245, 900), (1215, 860), (1240, 818), (1265, 845)], [(850, 960), (980, 1030), (1070, 1100), (1085, 1200), (1080, 1270), (1130, 1330), (1200, 1320), (1240, 1260), (1215, 1195), (1165, 1195), (1165, 1235)], [(810, 1000), (860, 1100), (930, 1220), (940, 1290), (880, 1390), (860, 1450), (890, 1520), (950, 1530), (985, 1480), (945, 1445)]]
m = np.full((2000, 1500), cv2.GC_BGD, 'u1')
for g, v in ((1.75, cv2.GC_PR_BGD), (1.15, cv2.GC_PR_FGD), (.42, cv2.GC_FGD)):
    for b in BR:
        L = np.r_[0, np.cumsum(np.hypot(*np.diff(np.float32(b), axis=0).T))]; s_ = np.linspace(0, L[-1], 160); xx, yy = np.interp(s_, L, [q[0] for q in b]), np.interp(s_, L, [q[1] for q in b])
        for x, y, u in zip(xx, yy, s_ / L[-1]): cv2.circle(m, (int(x), int(y)), int((46 - 32 * u) * g + (3 if g > 1 else 0)), int(v), -1)
    e = {1.75: 24, 1.15: 6, .42: -22}[g]; cv2.ellipse(m, (750, 665), (162 + e, 155 + e), 0, 0, 360, int(v), -1); cv2.fillPoly(m, [np.int32([(630 - e, 760), (870 + e, 760), (880 + e, 900), (990 + e, 1060 + e), (870, 1130 + e), (750, 1105 + e), (630, 1130 + e), (510 - e, 1060 + e), (620 - e, 900)])], int(v))
cv2.grabCut((f * 255).astype('u1'), m, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK); m = np.isin(m, (1, 3)).astype('u1'); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5))); n, l, st, _ = cv2.connectedComponentsWithStats(m); m = (l == 1 + st[1:, 4].argmax()).astype('u1'); n, l, st, _ = cv2.connectedComponentsWithStats(1 - m, connectivity=4); m[np.isin(l, [i for i in range(1, n) if st[i, 4] < 260])] = 1
m = cv2.GaussianBlur(cv2.dilate(m, np.ones((3, 3))).astype('f4'), (0, 0), 1.2); guarda('pulpo-d', cv2.resize(f[500:1580, 220:1290], (1024, 1034), interpolation=cv2.INTER_AREA), cv2.resize(m[500:1580, 220:1290], (1024, 1034), interpolation=cv2.INTER_AREA), 88)
c = cor(per, 150, 350, 455, 570, 768, 512); guarda('foques', c, sinblanco(c, cor(A, 150, 350, 455, 570, 768, 512)))
# --- la popa, por detrás (AJ-61): z de -160 a 160 u (a la izquierda, babor), y de 490 a 970
c = cv2.resize(lee(f'{bah}/AJ-61.jpg'), (1024, 1536), interpolation=cv2.INTER_AREA); a = alfa(c, .9, 1e9); guarda('popa', c, a, 88)
# --- cosas de la cubierta en una sola hoja: un tramo de barandilla (AJ-44), el barril (AJ-22) y la puerta (AJ-34)
hoja, ha = np.ones((352, 1024, 3), 'f4'), np.zeros((352, 1024), 'f4')
for f, an, (x0, y0, x1, y1), X0, w, h in (('AJ-44', 1000, (63, 101, 221, 206), 0, 500, 332), ('AJ-22', 1000, (728, 56, 889, 270), 510, 240, 320), ('AJ-34', 900, (267, 43, 414, 179), 762, 256, 336)):
    im = lee(f'{bah}/{f}.jpg'); k = im.shape[1] / an; im = im[int(y0 * k):int(y1 * k), int(x0 * k):int(x1 * k)]; a = sinblanco(im, alfa(im, .9, 60), .8) if f == 'AJ-44' else alfa(im, .9, 1e9); hoja[4:4 + h, X0 + 4:X0 + 4 + w] = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA); ha[4:4 + h, X0 + 4:X0 + 4 + w] = cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA)
guarda('cosas', hoja, ha, 88)
# --- velas: cada una, rectangular y con sus rotos transparentes
hoja, ah = np.ones((1024, 2048, 3), 'f4'), np.zeros((1024, 2048), 'f4')
def vela(im, q, k, x, y, w, h, mx, my):
    v = endereza(im, q, w, h, k, mx, my); a = alfa(v, .8, 40); hoja[y:y + h, x:x + w] = v; ah[y:y + h, x:x + w] = a
def recorta(im, pol, k): # solo la vela: lo de fuera del contorno, blanco
    m = np.zeros(im.shape[:2], 'f4'); cv2.fillPoly(m, [np.int32(np.float32(pol) * k)], 1); m = m[..., None]; return im * m + (1 - m)
vela(recorta(fre, [(340, 696), (560, 662), (757, 618), (748, 660), (742, 740), (748, 830), (768, 915), (700, 862), (640, 835), (520, 834), (440, 850), (385, 908), (350, 830), (345, 760)], KF), [(340, 696), (757, 618), (768, 905), (372, 900)], KF, 0, 0, 1024, 512, 40, 14)
vela(recorta(fre, [(412, 408), (560, 372), (705, 330), (692, 380), (698, 460), (742, 566), (640, 530), (520, 535), (440, 570), (408, 625), (388, 535), (398, 470)], KF), [(412, 408), (705, 330), (742, 566), (392, 600)], KF, 1024, 0, 1024, 512, 40, 14)
vela(recorta(fre, [(468, 246), (560, 222), (655, 188), (652, 230), (684, 302), (610, 282), (530, 290), (447, 358), (448, 300)], KF), [(468, 246), (655, 188), (684, 302), (447, 350)], KF, 0, 512, 1024, 512, 40, 14)
v = lee(f'{bah}/AJ-49.jpg'); k = v.shape[1] / 660; vela(recorta(v, [(38, 178), (170, 190), (308, 176), (302, 335), (180, 332), (48, 338)], k), [(38, 178), (308, 176), (302, 335), (48, 335)], k, 1024, 512, 1024, 512, 20, 10); guarda('velas', hoja, sinblanco(hoja, ah))
b = endereza(fre, [(760, 160), (880, 160), (880, 258), (760, 258)], 384, 314, KF); guarda('bandera', b, alfa(b, .8, 1e9))
# --- mar, cielos y madera
def baldosa(im, f): # se repite sin que se note la unión
    for e in (0, 1):
        n = im.shape[e]; r = np.linspace(0, 1, f, dtype='f4').reshape((-1, 1, 1) if e == 0 else (1, -1, 1)); t = lambda a, b: im[a:b] if e == 0 else im[:, a:b]; im = np.concatenate([t(0, f) * r + t(n - f, n) * (1 - r), t(f, n - f)], e)
    return im
guarda('agua', cv2.resize(baldosa(lee(f'{bah}/AJ-32.jpg')[90:-90, 90:-90], 220), (1024, 1024), interpolation=cv2.INTER_AREA), None, 80)
guarda('madera', cv2.resize(lee(f'{bah}/AJ-33.jpg'), (1024, 1024), interpolation=cv2.INTER_AREA), None, 80)
def panorama(f): # el cielo da la vuelta entera: la lámina una vez (con su luna) y el resto, sus nubes de la izquierda, en espejo
    im = lee(f)[30:830, 40:-40]; im = cv2.resize(im, (1366, 512), interpolation=cv2.INTER_AREA); a = im[:, :620]; e = a[:, ::-1]; f_ = 160; r = np.linspace(0, 1, f_, dtype='f4')[None, :, None]; P = im
    for p in (cv2.resize(a, (980, 512)), cv2.resize(e, (980, 512)), cv2.resize(a, (980, 512)), cv2.resize(e, (980, 512))): P = np.concatenate([P[:, :-f_], P[:, -f_:] * (1 - r) + p[:, :f_] * r, p[:, f_:]], 1)
    n = P.shape[1]; P = np.concatenate([P[:, :f_] * r + P[:, -f_:] * (1 - r), P[:, f_:n - f_]], 1); return cv2.resize(P, (4096, 512))
guarda('cielo-n', panorama(f'{bah}/AJ-31.jpg'), None, 84); guarda('cielo-d', panorama(f'{bah}/AJ-30.jpg'), None, 84)
