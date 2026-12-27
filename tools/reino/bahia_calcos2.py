# Más calcos de la Bahía (orden AJ-74…79): el ojo de buey por dentro y por fuera, la puerta secreta, el escondite y el acantilado de la cueva.
# Uso, después de bahia_calcos.py: bahia_calcos2.py <carpeta con AJ-*.jpg> <dibujos/bahia> <copia privada/ella>
# Lo de ella (`ella-cuela`, `ella-cuela-m`) va solo a la copia privada: nunca al repositorio.
import sys, cv2, numpy as np
E, O, P = sys.argv[1:4]; U = np.uint8; F = 2.496
lee = lambda n: cv2.imread(f'{E}/AJ-{n}.jpg'); blando = lambda m, r: cv2.GaussianBlur(m.astype(np.float32), (0, 0), r)
def poli(t, ps, r=1.): m = np.zeros(t[:2], np.float32); cv2.fillPoly(m, [np.array(ps, np.int32)], 1.); return blando(m, r)
def guarda(d, n, i, ancho, q=82): cv2.imwrite(f'{d}/{n}.webp', cv2.resize(i, (ancho, round(i.shape[0] * ancho / i.shape[1])), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, q])
mezcla = lambda a, b, m: (a * (1 - m[..., None]) + b * m[..., None]).clip(0, 255).astype(U)
con = lambda i, m: np.dstack([i, (np.clip(m, 0, 1) * 255).astype(U)])

# --- AJ-74: ella se cuela por el ojo de buey y Pulgas da un salto en su hamaca
a = lee(74); x0, y0, k = 600, 450, 1 # el recorte de trabajo: 650 × 500 desde (600, 450)
q = cv2.resize(a[y0:y0 + round(500 * k), x0:x0 + round(650 * k)], (1300, 1000), interpolation=cv2.INTER_CUBIC)
hueco = np.zeros(q.shape[:2], np.float32); cv2.ellipse(hueco, (484, 482), (276, 318), 0, 0, 360, 1., -1)
g = np.full(q.shape[:2], cv2.GC_BGD, U) # la silueta: a mano por fuera, y el resto lo busca el recorte
fuera = [(500, 190), (505, 150), (610, 130), (695, 205), (690, 260), (735, 330), (765, 480), (700, 580), (670, 560), (660, 620), (740, 710), (745, 765), (640, 780), (600, 780), (560, 790), (400, 800), (290, 795), (230, 670), (235, 580), (310, 490), (400, 480), (325, 400), (310, 340), (380, 230)]
dentro = [(515, 210), (610, 170), (675, 220), (715, 400), (690, 520), (610, 540), (640, 640), (690, 730), (610, 740), (560, 770), (420, 775), (330, 750), (280, 700), (270, 590), (350, 520), (460, 500), (420, 420), (390, 340), (420, 250)]
cv2.fillPoly(g, [np.array(fuera, np.int32)], cv2.GC_PR_FGD); cv2.fillPoly(g, [np.array(dentro, np.int32)], cv2.GC_FGD); 
for ps in ([(320, 215), (440, 215), (425, 258), (385, 298), (352, 345), (320, 350)], [(515, 170), (535, 172), (540, 196), (520, 200)], [(728, 372), (748, 440), (730, 432), (722, 395)], [(600, 690), (625, 668), (650, 692), (662, 728), (632, 752), (608, 756)], [(578, 680), (606, 656), (610, 750), (588, 764)], [(322, 622), (360, 600), (366, 626), (330, 640)]): cv2.fillPoly(g, [np.array(ps, np.int32)], cv2.GC_BGD) # cielo que se ve entre medias
cv2.grabCut(q, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
m = ((g == 1) | (g == 3)).astype(U); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), U)); n, l, st, _ = cv2.connectedComponentsWithStats(m); m = (l == 1 + st[1:, 4].argmax()).astype(U); al = blando(cv2.erode(m, np.ones((3, 3), U)), 1.2)
guarda(P, 'ella-cuela', con(q, al), 760, 88)
# el cielo que tapaba: el de la lámina de siempre, detrás; el borde de latón se queda
c = lee(36); r = round(500 * k) # el cristal de la AJ-36: centro (335, 276) y radio 50 de 1000
cie = c[round(222 * F):round(330 * F), round(286 * F):round(386 * F)]; cie = cv2.resize(cie, (620, 700), interpolation=cv2.INTER_CUBIC); fo = q.copy(); fo[482 - 350:482 + 350, 484 - 310:484 + 310] = cie
borde = cv2.dilate(m, np.ones((15, 15), U)); limpio = q.copy(); yy, xx = np.mgrid[0:1000, 0:1300] # donde tapaba el latón, el mismo latón de otro lado del aro
for zona, sx, sy in ((yy < 480, 1, 0), ((yy >= 480) & (xx < 500), 0, 1), ((yy >= 480) & (xx >= 500), 1, 1)): mm = blando(((borde > 0) & zona).astype(U), 2); esp = cv2.remap(q, (968 - xx if sx else xx).astype(np.float32), (964 - yy if sy else yy).astype(np.float32), cv2.INTER_LINEAR); limpio = mezcla(limpio, esp, mm)
sin = mezcla(limpio, fo, blando(hueco, 1.5)); peq = cv2.resize(sin, (round(650 * k), round(500 * k)), interpolation=cv2.INTER_AREA); b = a.copy(); b[y0:y0 + peq.shape[0], x0:x0 + peq.shape[1]] = peq; guarda(O, 'cuela', b, 1800)
ag = np.ones((700, 650), np.float32); ag[:500] = 1 - cv2.resize(blando(hueco, 1.5), (650, 500)); guarda(O, 'cuela-aro', con(b[450:1150, 600:1250], ag), 650) # el aro y la pared: ella sube por detrás

# --- AJ-75: el ojo de buey por fuera, cerrado, entreabierto y abierto
a = lee(75); w = a.shape[1] / 3
for i in range(3):
    p = a[:, round(i * w):round(i * w) + 858]; m = np.zeros(p.shape[:2], np.float32); cv2.circle(m, (429, 430), 242, 1., -1); cv2.fillPoly(m, [np.array([(560, 590), (600, 555), (655, 600), (640, 640), (605, 650), (590, 620)], np.int32)], 1.)
    if i == 0: cv2.circle(m, (655, 430), 28, 1., -1)
    if i == 2: cv2.fillPoly(m, [np.array([(68, 245), (90, 238), (118, 262), (152, 229), (190, 236), (225, 290), (240, 430), (225, 560), (190, 626), (150, 626), (115, 590), (104, 616), (80, 606), (90, 565), (80, 530), (66, 466), (44, 458), (44, 392), (74, 395), (85, 330), (90, 300)], np.int32)], 1.)
    guarda(O, f'ojo-{i + 1}', con(p, blando(m, 1.1))[180:680, 40:690], 650)

# --- AJ-76: la puerta secreta. La pared, con el hueco ya abierto, y la hoja aparte, que gira de verdad sobre sus bisagras
a = lee(76); p1, p3 = a[:, :858], a[:, round(2 * a.shape[1] / 3):][:, :858]; X, Y, X2, Y2 = 318, 379, 543, 725
pa = p1.copy(); pa[Y:Y2, X:X2] = p3[Y:Y2, X:X2]; pa[Y:Y2, X:X + 13] = (20, 30, 44)
m = poli(pa.shape, [(104, 64), (751, 66), (752, 133), (788, 136), (806, 400), (798, 580), (752, 744), (680, 744), (178, 744), (106, 744), (60, 560), (54, 400), (68, 138), (104, 134)], 1.); guarda(O, 'sec-pared', con(pa, m)[60:748, 50:812], 762)
guarda(O, 'sec-hoja', p1[Y:Y2, X:X2], 300)

# --- AJ-77 y 78: el escondite. La lámina cerrada y, aparte, cada trozo de la abierta: se funden al tocarlos
a, b = lee(77), lee(78); v = cv2.resize(lee(41), a.shape[1::-1], interpolation=cv2.INTER_AREA); z = lambda *q: [round(t * F) for t in q]
def quita(i): # siete piratas, siete tarros: el octavo sobraba
    m = poli(i.shape, [z(*p) for p in [(822, 322), (880, 322), (884, 398), (868, 406), (824, 404)]], 5); y0, y1, x0, x1 = z(300, 420, 800, 900); anillo = (m[y0:y1, x0:x1] < .02); g = i[y0:y1, x0:x1][anillo].mean(0) / v[y0:y1, x0:x1][anillo].mean(0); return mezcla(i, (v * g).clip(0, 255), m)
sombra = np.zeros(a.shape[:2], np.float32); sombra[46:-46, 46:-46] = 1; sombra = blando(sombra, 26); borra = lambda i: mezcla(np.full_like(i, (22, 30, 42)), i, np.clip(sombra * 1.08, 0, 1)) # el papel de los bordes, a oscuras
b = borra(quita(b)); siete = borra(quita(a)); a = borra(a)
# la caracola se coge: debajo, paja
c = poli(a.shape, [z(*p) for p in [(526, 470), (534, 452), (552, 414), (575, 412), (612, 412), (618, 424), (606, 448), (596, 472), (570, 482), (540, 478)]], 3)
crudo = siete.copy(); y0, y1, x0, x1 = z(405, 490, 515, 625); g = a[y0:y1, x0:x1][c[y0:y1, x0:x1] < .02].mean(0) / v[y0:y1, x0:x1][c[y0:y1, x0:x1] < .02].mean(0); base = mezcla(siete, (v * g).clip(0, 255), c); b = mezcla(b, (v * g).clip(0, 255), c); guarda(O, 'esc', base, 1800)
def trozo(n, i, caja, ps=None, r=9, ancho=None): # caja en unidades de lámina; sin contorno, se funde por los bordes
    y0, y1, x0, x1 = z(caja[1], caja[3], caja[0], caja[2]); m = poli(i.shape, [z(*p) for p in ps], r) if ps else None
    if m is None: m = np.zeros(i.shape[:2], np.float32); d = round(r * 2.4); m[y0 + d:y1 - d, x0 + d:x1 - d] = 1; m = blando(m, r)
    guarda(O, n, con(i, m)[y0:y1, x0:x1], ancho or round((caja[2] - caja[0]) * 1.9)); print(n, caja)
trozo('esc-farol', b, (262, 160, 420, 330)); trozo('esc-ventana', b, (120, 175, 262, 384), r=6); trozo('esc-suelo', b, (145, 400, 402, 625)); trozo('esc-puerta', b, (478, 210, 606, 446), r=5)
trozo('esc-manta', a, (140, 186, 258, 376), [(147, 197), (160, 196), (176, 210), (205, 220), (232, 215), (243, 208), (249, 212), (247, 260), (252, 355), (235, 352), (205, 371), (190, 368), (182, 362), (178, 371), (146, 370), (149, 300)], 1.2)
trozo('esc-cara', a, (524, 406, 624, 484), [(529, 470), (534, 456), (546, 446), (553, 420), (560, 415), (574, 413), (586, 420), (600, 415), (613, 417), (614, 422), (606, 432), (606, 446), (599, 458), (594, 472), (580, 478), (556, 474)], 1.2, 300)
for i, (x, y, w, h) in enumerate([(625, 345, 26, 47), (649, 351, 27, 50), (671.5, 360, 29, 54), (699, 369.5, 32, 61), (728.5, 379, 33, 66), (763.5, 388, 38, 71), (802, 398, 45, 78)]): trozo(f'esc-t{i + 1}', siete, (x - w / 2 - 5, y - h - 5, x + w / 2 + 5, y + 5), r=2, ancho=130)
trozo('esc-roto', a, (345, 428, 422, 524), r=4, ancho=180); trozo('esc-perg', a, (412, 262, 488, 360), r=3, ancho=180); trozo('esc-hama', a, (292, 300, 414, 376), r=4, ancho=260)

# --- AJ-79: el acantilado que cierra la playa, sin su cielo
a = cv2.resize(lee(79), (2048, 878), interpolation=cv2.INTER_AREA); k = 2048 / 1700; hs = cv2.cvtColor(a, cv2.COLOR_BGR2HSV).astype(np.float32); bl = np.clip((hs[..., 2] - 236) / 12, 0, 1) * np.clip((22 - hs[..., 1]) / 10, 0, 1); yy, xx = np.mgrid[0:878, 0:2048]
bl *= (yy < 523 * k) & (xx < 1130 * k) | (yy < 60 * k) & (xx < 1200 * k); n, l, st, _ = cv2.connectedComponentsWithStats((bl > .5).astype(U)); gr = np.isin(l, [i for i in range(1, n) if st[i, 4] > 14]); bl *= cv2.dilate(gr.astype(U), np.ones((3, 3), U)); al = (1 - bl) * np.clip((598 * k - yy) / 14, 0, 1) * np.clip((xx - 232) / 26, 0, 1) * np.clip((2047 - xx) / 20, 0, 1)
co = a.astype(np.float32); bor = al[..., None]; co = np.where((bor > .02) & (bor < .98), ((co - 252 * (1 - bor)) / np.maximum(bor, .15)).clip(0, 255), co).astype(U); guarda(O, 'acantilado', con(co, al)[:round(600 * k)], 2048, 80)
