# La Bahía Pirata (órdenes AH, AI y AJ). Uso: bahia.py <carpeta con AH-*, AI-* y AJ-*.jpg> <salida> <salida de la princesa>
# Medidas en láminas de 1000 de ancho. Lo de la princesa va aparte: es de la familia y no entra en el repositorio.
import recortes
from recortes import *
import cv2, numpy as np
U = np.uint8
def lee(n): return cv2.imread(f'{E}/{n}.jpg')
recortes.lee = lee
def una(n, caja, nom, alto, huecos=500, **k): return saca(n, caja, nom, alto, huecos, **{'q': 80, **k})
def poli(i, f, ps):
    m = np.zeros(i.shape[:2], U); [cv2.fillPoly(m, [(np.array(p) * f).round().astype(np.int32)], 255, cv2.LINE_AA) for p in ps]; return m
def recorta(i, a, k, nom, q=82, d=O):
    """Guarda el color `i` con la transparencia `a` (0-1), extendiendo el color por debajo del borde."""
    b = (a > .5).astype(U); col = cv2.inpaint(i, cv2.dilate(1 - b, np.ones((3, 3), U)) & cv2.dilate(b, np.ones((7, 7), U)), 3, cv2.INPAINT_TELEA)
    r = np.dstack([col, (np.clip(a, 0, 1) * 255).astype(U)]); p = r.astype(np.float32); p[..., :3] *= p[..., 3:] / 255
    p = cv2.resize(p, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); p[..., :3] *= 255 / np.maximum(p[..., 3:], 1); guarda(nom, np.clip(p, 0, 255).astype(U), q, d)
def alfa(n, huecos=350, quita=(), umbral=236):
    i = lee(n); f = i.shape[1] / 1000; a = 1 - papel(i, huecos, f, umbral).astype(U)
    for ps in quita: a[poli(i, f, [ps]) > 127] = 0
    m, g, st, _ = cv2.connectedComponentsWithStats(a)
    return i, f, a, g, st
def pareja(viva, hueso, caja, nom, alto, quita=(), huecos=350, q=82):
    """La persona y su esqueleto, con el mismo recorte exacto: así la luna puede cambiar solo el trozo que toca."""
    par = []
    for n in (viva, hueso):
        i, f, a, g, st = alfa(n, huecos, quita); x0, y0, x1, y1 = [int(v * f) for v in caja]; s = g[y0:y1, x0:x1]; c = np.bincount(s[a[y0:y1, x0:x1] > 0].ravel()); k = c.argmax(); par.append((i[y0:y1, x0:x1], cv2.erode((s == k).astype(U), np.ones((3, 3), U))))
    t = par[0][1] | par[1][1]; y, x = np.where(t); Y0, Y1, X0, X1 = y.min(), y.max() + 1, x.min(), x.max() + 1; k = min(1, alto / (Y1 - Y0))
    for (i, a), s in zip(par, ('', '-h')): recorta(i[Y0:Y1, X0:X1], cv2.GaussianBlur(a[Y0:Y1, X0:X1].astype(np.float32), (0, 0), .8), k, nom + s, q)
    CAJA[nom] = [round(float(v), 1) for v in ((x0 + X0) / f, (y0 + Y0) / f, (x0 + X1) / f, (y0 + Y1) / f)]
def lamina(n, nom, borde=0, q=74, tam=(1600, 1067), retoca=None):
    i = lee(n); f = i.shape[1] / 1000; b = int(borde * f)
    if retoca is not None: i = retoca(i, f)
    if b: i = i[b:-b, int(b * 1.5):-int(b * 1.5)]
    guarda(nom, cv2.resize(i, tam, interpolation=cv2.INTER_AREA), q)
def repite(n, nom, lado, funde, ejes, borde=30, q=80):
    i = lee(n); k = i.shape[0] / 2000; b = int(borde * k); i = i[b:i.shape[0] - b, b:i.shape[1] - b].astype(np.float32); d = int(funde * k)
    for e in ejes:
        i = np.moveaxis(i, e, 0); w = np.linspace(0, 1, d).reshape(-1, 1, 1); w = w * w * (3 - 2 * w); o = i[:-d].copy(); o[:d] = i[:d] * w + i[-d:] * (1 - w); i = np.moveaxis(o, 0, e)
    guarda(nom, cv2.resize(i.astype(U), (lado, lado), interpolation=cv2.INTER_AREA), q)

# --- Los piratas: persona y esqueleto
pareja('AH-1', 'AH-2', (160, 70, 840, 1290), 'marrajo', 1000)
pareja('AI-3', 'AI-4', (270, 40, 730, 1320), 'marrajo-l', 860)
pareja('AH-3', 'AH-4', (755, 5, 995, 428), 'marrajo-e', 860, huecos=60)
pareja('AJ-1', 'AJ-2', (125, 10, 440, 665), 'zurda', 760); pareja('AJ-1', 'AJ-2', (590, 10, 830, 665), 'zurda-l', 700)
pareja('AJ-3', 'AJ-4', (90, 5, 480, 665), 'tres', 760); pareja('AJ-3', 'AJ-4', (590, 5, 880, 665), 'tres-l', 700)
HUMO_F, HUMO_L = [(318, 20), (450, 0), (450, 95), (352, 95), (330, 70)], [(714, 20), (860, 0), (860, 90), (752, 92), (722, 66)]
pareja('AJ-5', 'AJ-6bis', (125, 10, 460, 665), 'mecha', 760, [HUMO_F]); pareja('AJ-5', 'AJ-6bis', (590, 10, 870, 665), 'mecha-l', 700, [HUMO_L])
pareja('AJ-7', 'AJ-8', (30, 20, 320, 425), 'marea', 640); pareja('AJ-7', 'AJ-8', (365, 50, 635, 425), 'bigotes', 560); pareja('AJ-7', 'AJ-8', (735, 10, 925, 425), 'largo', 700)
for n, c in {'cz1': (25, 20, 258, 285), 'cz2': (265, 20, 498, 285), 'cz3': (500, 20, 735, 285)}.items(): pareja('AJ-9', 'AJ-10', c, n, 360)
for n, c in {'marrajo-pide': (30, 80, 330, 420), 'marrajo-rie': (390, 10, 625, 420), 'marrajo-miedo': (725, 10, 925, 420)}.items(): una('AJ-14', c, n, 800)
una('AH-6', (100, 60, 495, 570), 'ancla', 420)
una('AH-6', (190, 580, 420, 940), 'eslabon', 150)
for n, c in {'pulgas': (105, 15, 230, 285), 'pulgas-susto': (335, 15, 460, 285), 'pulgas-calla': (545, 15, 695, 285), 'pulgas-saluda': (740, 15, 930, 285), 'pulgas-mira': (45, 285, 262, 560), 'pulgas-susurra': (330, 285, 475, 560), 'pulgas-corre': (522, 285, 705, 560), 'pulgas-gorra': (765, 285, 950, 560)}.items(): una('AJ-13', c, n, 560)
for n, c in {'loro': (300, 30, 420, 275), 'loro-v': (450, 20, 718, 275)}.items(): una('AJ-12', c, n, 340)
for n, c in {'loro-h': (290, 295, 425, 540), 'loro-v-h': (470, 295, 720, 540)}.items(): una('AJ-12', c, n, 340)
una('AJ-54', (40, 20, 312, 535), 'pen-palo', 640); una('AJ-54', (308, 100, 565, 515), 'pen-llora', 560); una('AJ-54', (575, 60, 985, 505), 'pen-bote', 460)

# --- Los huesos de Tres Dientes (AJ-11), uno a uno
i, f, a, g, st = alfa('AJ-11', 250); V = 1000 / 975 # medidos en una copia de 975 de ancho
def hueso(nom, *ps, menos=()):
    m = poli(i, f, [[(x * V, y * V) for x, y in p] for p in ps]) / 255. * a
    for p in menos: m[poli(i, f, [[(x * V, y * V) for x, y in p]]) > 127] = 0
    y, x = np.where(m > .5); Y0, Y1, X0, X1 = y.min(), y.max() + 1, x.min(), x.max() + 1
    recorta(i[Y0:Y1, X0:X1], cv2.GaussianBlur(m[Y0:Y1, X0:X1].astype(np.float32), (0, 0), .8), .62, nom); CAJA[nom] = [round(float(v / f), 1) for v in (X0, Y0, X1, Y1)]
CR = [(340, 30), (605, 30), (605, 250), (560, 330), (525, 347), (450, 347), (415, 330), (340, 200)]
CO = [(290, 358), (450, 350), (468, 378), (508, 378), (525, 350), (690, 358), (690, 392), (640, 398), (640, 470), (665, 520), (670, 670), (600, 672), (520, 600), (514, 552), (462, 552), (455, 600), (370, 672), (305, 670), (310, 520), (335, 470), (335, 398), (290, 392)]
PE = [(330, 675), (430, 675), (452, 732), (520, 732), (545, 675), (650, 675), (650, 780), (606, 786), (606, 818), (580, 826), (600, 840), (560, 872), (410, 872), (372, 840), (396, 826), (368, 818), (368, 786), (330, 780)]
HU = [(185, 388), (300, 388), (334, 396), (334, 442), (305, 458), (264, 592), (185, 592)]; FE = [(300, 780), (368, 780), (408, 790), (408, 826), (380, 850), (402, 1004), (302, 1004)]; TI = [(296, 1005), (400, 1005), (400, 1160), (296, 1160)]
esp = lambda p: [(975 - x, y) for x, y in p]
hueso('h-craneo', CR); hueso('h-costillas', CO, menos=[HU, esp(HU)]); hueso('h-pelvis', PE, menos=[FE, esp(FE)]); hueso('h-humero', HU); hueso('h-femur', FE); hueso('h-tibia', TI)
hueso('h-resto', [(0, 560), (190, 575), (270, 592), (270, 900), (0, 900)], esp([(0, 560), (190, 575), (270, 592), (270, 900), (0, 900)]), esp(HU), esp(FE), esp(TI), [(200, 1158), (400, 1158), (400, 1300), (200, 1300)], esp([(200, 1158), (400, 1158), (400, 1300), (200, 1300)]))
x0, x1, y0, y1 = [int(v * V * f) for v in (440, 536, 636, 736)]; t, ta = i[y0:y1, x0:x1], a[y0:y1, x0:x1]; col, al = np.vstack([t] * 4), np.vstack([ta] * 4); recorta(col, cv2.GaussianBlur(al.astype(np.float32), (0, 0), .8), .62, 'h-columna'); CAJA['h-columna'] = [440 * V, 340 * V, 536 * V, 740 * V]

# --- La playa, la cueva y el bote
lamina('AJ-25', 'cala', 8); lamina('AJ-24', 'cala-r', 8); lamina('AJ-28', 'cueva', 6)
repite('AJ-26', 'arena', 1024, 260, (0,)); repite('AJ-32', 'mar', 1024, 200, (0, 1), 90); repite('AJ-33', 'tablas', 1024, 30, (0,), 6)
for n, c in {'palmera': (30, 10, 222, 250), 'cocotero': (262, 10, 452, 250), 'roca': (500, 50, 755, 245), 'resto': (755, 50, 990, 245), 'caballito': (12, 278, 240, 500), 'cofre-v': (265, 278, 452, 500), 'red-b': (512, 285, 745, 500), 'mata': (760, 290, 985, 500), 'hoja': (20, 520, 248, 745), 'coco': (290, 545, 465, 730), 'coco-r': (520, 545, 735, 730), 'boca': (755, 515, 990, 745)}.items(): una('AJ-27', c, n, 520 if n in ('palmera', 'cocotero', 'resto', 'boca') else 360, () if n.startswith('coco') and n != 'cocotero' else 500)
for n, c in {'bote': (25, 115, 315, 228), 'vela-b': (300, 20, 520, 295), 'saco': (545, 50, 722, 275), 'cofre': (738, 80, 975, 280), 'barril-c': (45, 300, 232, 540), 'balanza': (258, 300, 502, 540), 'remo': (498, 300, 768, 540), 'noray': (772, 300, 965, 540)}.items(): una('AJ-29', c, n, 420, 250)
una('AJ-22', (715, 45, 900, 285), 'barril', 460)
for n, c in {'gaviota': (45, 25, 190, 240), 'gaviota-v': (252, 25, 490, 240), 'cangrejo': (505, 40, 740, 240), 'cangrejo2': (760, 40, 995, 240), 'dedal': (45, 280, 212, 485), 'delfin': (505, 280, 742, 485), 'aleta': (770, 290, 985, 430), 'raton': (35, 510, 228, 742), 'raton2': (252, 540, 498, 742), 'pez': (520, 540, 738, 742), 'calamar': (772, 510, 960, 742)}.items(): una('AJ-20', c, n, 320, () if n in ('gaviota', 'gaviota-v', 'dedal') else 500)

# --- El barco: la red, el camarote, la puerta, el comedor, la bodega, el escondite
def sinmarco(i, f): return i
lamina('AJ-36', 'camarote'); lamina('AJ-35', 'puerta'); lamina('AJ-37', 'comedor'); lamina('AJ-39', 'cocina'); lamina('AJ-41', 'escondite', 26); lamina('AH-7', 'cubierta'); lamina('AJ-52', 'proa'); lamina('AJ-53', 'proa-d'); lamina('AJ-31', 'mar-n', 12); lamina('AJ-30', 'mar-d', 12)
i = lee('AJ-35'); f = i.shape[1] / 1000; m = i.max(2) < 26; x0, y0, x1, y1 = [int(v * f) for v in (330, 215, 660, 330)]; s = i[y0:y1, x0:x1]; b = cv2.morphologyEx(m[y0:y1, x0:x1].astype(U), cv2.MORPH_OPEN, np.ones((5, 5), U)); n, g, st, _ = cv2.connectedComponentsWithStats(b); k = np.isin(g, [q for q in range(1, n) if st[q, 4] > 1500 * (f / 2.5) ** 2]); recorta(s, 1 - cv2.GaussianBlur(k.astype(np.float32), (0, 0), 1), .64, 'mirilla'); CAJA['mirilla'] = [330, 215, 660, 330]
for n, c in {'red': (28, 28, 245, 248), 'ventana-c': (285, 40, 472, 235), 'ventana-a': (505, 40, 738, 235), 'mantel': (745, 32, 980, 248), 'cubo': (48, 262, 240, 495), 'aldaba': (40, 498, 232, 735), 'baul': (262, 498, 492, 735), 'espejo': (548, 498, 695, 735), 'farol': (800, 498, 930, 735)}.items(): una('AJ-34', c, n, 400, 120, umbral=232)
una('AJ-34', (505, 285, 735, 470), 'cerrojo', 220); una('AJ-34', (742, 285, 975, 470), 'cerrojo-a', 220, suelto=True)
i, f, a, g, st = alfa('AJ-34', 10**9); c = i[int(262 * f):int(500 * f), int(272 * f):int(470 * f)].astype(np.float32); al = np.clip((250 - c.min(2)) / 90, 0, 1); recorta(np.clip((c - 255 * (1 - al[..., None])) / np.maximum(al[..., None], .05), 0, 255).astype(U), al, .7, 'chorro')
for n, c in {'somb-n': (28, 75, 272, 255), 'somb-r': (272, 75, 512, 255), 'pan-r': (528, 75, 722, 262), 'pan-l': (755, 75, 950, 262), 'parche': (42, 330, 265, 475), 'bigote': (285, 350, 498, 445), 'aro': (540, 310, 708, 492), 'fajin': (750, 310, 958, 515)}.items(): una('AJ-23', c, n, 300, 250)
def sinhumo(i, f): i[poli(i, f, [[(560, 20), (700, 20), (700, 112), (640, 104), (560, 112)]]) > 127] = 255; return i
for n, c in {'mesa': (22, 48, 262, 282), 'silla': (290, 25, 455, 288), 'candelabro': (62, 290, 222, 545), 'jarra': (292, 310, 485, 535), 'pan': (492, 345, 750, 530)}.items(): una('AJ-38', c, n, 460, 900 if n == 'jarra' else 250)
una('AJ-38', (512, 92, 735, 262), 'sopa', 260, 250, encima=sinhumo)
for n, c in {'hamaca': (20, 50, 262, 245), 'hamaca-p': (262, 50, 500, 245), 'canon-l': (505, 80, 745, 245), 'toneles': (750, 35, 975, 262), 'peces': (52, 310, 225, 538), 'red-c': (268, 275, 472, 538), 'escalera': (768, 285, 965, 538)}.items(): una('AJ-40', c, n, 440, 250)
for q, c in enumerate([(80, 15, 198, 158), (325, 15, 445, 158), (570, 15, 690, 158), (810, 15, 928, 158), (80, 152, 198, 298), (325, 152, 445, 298), (570, 152, 690, 298)]): una('AJ-42', c, f'tarro{q + 1}', 230)
for n, c in {'tarro-r': (785, 150, 950, 298), 'hamaquita': (35, 295, 240, 428), 'pergamino': (308, 295, 452, 428), 'caracola': (545, 292, 700, 428), 'farolillo': (820, 292, 912, 428), 'manta': (62, 428, 215, 552), 'tabla': (278, 428, 485, 552)}.items(): una('AJ-42', c, n, 260, suelto=n == 'tarro-r')
for n, c in {'baranda': (15, 88, 275, 218), 'escala': (305, 18, 458, 282), 'verga': (485, 118, 752, 210), 'vela-t': (728, 25, 975, 285), 'cofa': (42, 280, 242, 550), 'nudo': (330, 285, 430, 548), 'bola': (535, 325, 702, 502), 'red-rota': (728, 285, 970, 552)}.items(): una('AJ-44', c, n, 520 if n in ('verga', 'escala', 'vela-t') else 420, 60, umbral=232)
una('AJ-45', (25, 90, 490, 480), 'casa-r', 560); una('AJ-45', (520, 60, 980, 480), 'casa', 600)
for n, c in {'tenta1': (55, 25, 222, 410), 'tenta2': (268, 25, 472, 410), 'tenta3': (522, 25, 722, 410), 'tenta4': (755, 25, 940, 410)}.items(): una('AJ-17', c, n, 700, 400)
for n, c in {'ba-ojo': (25, 45, 352, 262), 'ba-duerme': (348, 45, 672, 262), 'ba-salta': (675, 45, 965, 275), 'ba-espalda': (55, 290, 320, 520), 'ba-frente': (352, 290, 645, 520)}.items(): una('AJ-19', c, n, 400)
una('AJ-55', (30, 15, 330, 645), 'traje', 520, 250); una('AJ-55', (360, 405, 640, 655), 'baul-b', 400, 250)

# --- Ella, aparte
D = dict(d=P)
for n, c in {'rodillas': (50, 58, 208, 258), 'trepa-d': (245, 22, 402, 292), 'trepa-i': (435, 22, 598, 292), 'cuelga': (638, 15, 770, 285), 'sentada': (815, 28, 950, 292), 'pez': (55, 318, 198, 552), 'empuja': (432, 300, 642, 552), 'senala': (228, 288, 418, 552)}.items(): una('AJ-21', c, 'ella-' + n, 520, 250, **D)
for n, c in {'barril-ojos': (95, 308, 285, 535), 'barril-pies': (715 - 300, 285, 595, 545), 'barril-tumba': (675, 345, 950, 535)}.items(): una('AJ-22', c, 'ella-' + n, 460, **D)
for n, c in {'buzo1': (35, 60, 255, 535), 'buzo2': (262, 40, 485, 535), 'buzo3': (478, 40, 735, 505), 'buzo4': (738, 40, 995, 505)}.items(): una('AJ-56', c, 'ella-' + n, 640, 250, **D)
json.dump(CAJA, open(f'{O}/bahia.json', 'w'))
# --- Los cielos del fondo: el de día (la lámina de la cala, sin las rocas) y el de la noche
d = cv2.imread(f'{O}/cala.webp'); guarda('lejos-dia', cv2.resize(cv2.GaussianBlur(d[0:560, 560:950], (0, 0), .8), (780, 1024), interpolation=cv2.INTER_CUBIC), 82)
d = cv2.imread(f'{O}/mar-n.webp'); guarda('lejos-noche', d[0:555], 80)
