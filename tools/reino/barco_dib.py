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
def sinblanco(im, a, lim=.72): # el papel que queda entre barandas y rotos
    im = im.astype(np.float32); m = ((im.min(2) > lim) & (im.max(2) - im.min(2) < .14)).astype(np.float32); return a * (1 - np.clip(cv2.GaussianBlur(cv2.dilate(m, np.ones((5, 5))), (0, 0), 1), 0, 1))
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
c = cor(per, 280, 530, 1350, 960, 2048, 1024); a = cor(A, 280, 530, 1350, 960, 2048, 1024); a[:500] = sinblanco(c, a, .66)[:500]; guarda('casco', c, a, 90)
c = cor(per, 215, 580, 415, 850, 512, 692); guarda('pulpo', c, sinblanco(c, cor(A, 215, 580, 415, 850, 512, 692), .84), 92)
c = cor(per, 150, 350, 455, 570, 768, 512); guarda('foques', c, sinblanco(c, cor(A, 150, 350, 455, 570, 768, 512)))
# --- la popa, enderezada: z de -115 a 115 u (a la izquierda, babor), y de 500 a 960
o = lambda p: [(a / KD + 590, b / KD + 640) for a, b in p]; W, H = 1024, 1024; X = lambda z: (115 - z) / 230 * W; Y = lambda y: (y - 500) / 460 * H
M = cv2.getPerspectiveTransform(np.float32(o([(258, 432), (690, 474), (656, 793), (204, 796)])) * KD, np.float32([[X(108), Y(652)], [X(-108), Y(652)], [X(-108), Y(802)], [X(108), Y(802)]]))
pop = cv2.warpPerspective(det, M, (W, H), flags=cv2.INTER_CUBIC, borderValue=(1, 1, 1)); m = np.zeros(det.shape[:2], 'f4')
cv2.fillPoly(m, [np.int32(np.float32(o([(262, 430), (283, 380), (300, 320), (338, 262), (338, 205), (400, 206), (455, 178), (512, 146), (558, 186), (604, 212), (634, 238), (626, 300), (640, 385), (655, 425), (692, 474), (688, 560), (672, 735), (656, 793), (576, 900), (572, 960), (520, 1050), (440, 1110), (445, 1192), (340, 1180), (290, 1120), (200, 1030), (164, 960), (166, 916), (204, 796)])) * KD)], 1)
guarda('popa', pop, cv2.warpPerspective(cv2.GaussianBlur(m, (0, 0), 1) * alfa(det), M, (W, H)), 90)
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
