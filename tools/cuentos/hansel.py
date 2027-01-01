"""Hansel y Gretel (orden AM): recorta las hojas y las deja en cuentos/hansel/ con su sitio en cajas.json.
Uso: python3 tools/cuentos/hansel.py <fotos-privadas/cuentos/hansel> <cuentos/hansel> [solo…]
g- = Gretel, h- = Hansel, d- = los dos, p- = papá, m- = mamá, z- = el pájaro de azúcar, s- = gorrión, u- = urraca, f- = láminas, o- = cosas."""
import sys, cv2, numpy as np, hojas as H
from hojas import U, tira, sueltos, lamina, guarda, quiere, cajas, hueco, medias0
H.abre(*sys.argv[1:3], 'AM', 'cajas.json', sys.argv[3:]); D, O = sys.argv[1:3]
def calcetines(p, a): return medias0(p, a, claro=(148, 156, 160))  # los de Hansel son grises
H.HALO.update(['g-farol', 'g-tapa', 'p-busca', 'm-busca']); H.EXTRA.update({q: dict(huecos=lambda s, c: s[4] > 40 and c[1] > .78) for q in ('u-pan', 'u-v1', 'u-canta', 'z-v1', 'z-v2')})
H.EXTRA.update({'z-canta': dict(huecos=lambda s, c: s[4] > 40 and c[1] > .6, mas=.06), 'n-zorro': dict(mas=.05), 'n-zorroB': dict(mas=.05), 'd-salta': dict(todo=True, huecos=lambda s, c: s[4] > 30 and c[1] > .5)}); H.EXTRA['u-canta'] = H.EXTRA['u-pan'] = dict(huecos=lambda s, c: s[4] > 40 and c[1] > .68)
A = dict(antes=H.agujeros(.12, 30, 238))

# --- Secuencias de seis posturas
tira(6, 'g-anda', 560, **A); tira(7, 'h-anda', 560, calcetines, **A); tira(8, 'g-lejos', 560, **A); tira(9, 'h-lejos', 560, calcetines, **A)
tira(10, 'g-corre', 560, **A); tira(11, 'h-corre', 560, calcetines, **A)
# --- Gestos: un dibujo por archivo, con los pies abajo
F = dict(lim=236, blanco=238, huecos=lambda s, c: s[4] > 30)
sueltos(15, ['g-senala', 'g-chsss', 'g-farol', 'g-tapa', 'g-come', 'g-susto', 'g-nose', 'g-empuja'], 4, 2, .8, **F)
sueltos(16, ['h-agacha', 'h-suelta', 'h-brazos', 'h-come', 'h-triste', 'h-punos', 'h-hueso', 'h-empuja'], 4, 2, .8, **F)
sueltos(17, ['d-mano', 'd-miedo', 'd-espalda', 'd-abrazo', 'd-salta', 'd-vuela'], 3, 2, .85, **F)
sueltos(5, ['p-lena', 'p-busca', 'p-abre', 'm-cesta', 'm-busca', 'm-abre'], 3, 2, 1, **F)
# --- Pájaros y zorro
P = dict(lim=244, blanco=247, huecos=lambda s, c: s[4] > 40)
sueltos(24, ['z-canta', 'z-v1', 'z-v2', 's-come', 's-v1', 's-v2', 'u-pan', 'u-v1', 'u-canta'], 3, 3, .8, [(.32, .67)] * 3, **P)
sueltos(25, ['n-zorro', None, 'n-zorroB'] + [None] * 6, 3, 3, .7, [(.305, .69)] * 3, **P)
# --- Láminas
for n, q in ((26, 'f-cab'), (28, 'f-dia'), (29, 'f-luna'), (30, 'f-hondo'), (31, 'f-negro'), (33, 'f-escarcha')): lamina(n, q)
lamina(32, 'f-lab', 3110)

# --- El laberinto por capas: la telaraña se quita del fondo (se barre con el dedo) y lo que queda por delante de los niños va aparte
def laberinto():
    im = cv2.resize(H.lee(32), (3110, 1333), interpolation=cv2.INTER_AREA); f = im.astype(np.float32); zona = np.zeros(im.shape[:2], U)
    cv2.fillPoly(zona, [np.int32([[1090, 405], [1160, 388], [1225, 385], [1290, 400], [1318, 470], [1345, 505], [1372, 540], [1330, 575], [1305, 600], [1235, 632], [1160, 600], [1085, 640], [1072, 560], [1064, 530], [1090, 500], [1080, 462], [1110, 425]])], 1)
    g = f.min(2); base = cv2.morphologyEx(g, cv2.MORPH_OPEN, np.ones((11, 11), U)); base = cv2.GaussianBlur(base, (0, 0), 4); al = np.clip((g - base - 16) / 70, 0, 1) * zona; hilo = cv2.dilate((al > .12).astype(U), np.ones((3, 3), U))
    sin = cv2.inpaint(im, hilo, 4, cv2.INPAINT_TELEA); guarda('f-lab', sin.astype(np.float32), None, 80)
    x0, y0, x1, y1 = 1050, 375, 1385, 650; a = cv2.GaussianBlur(np.clip(al * 1.5, 0, 1), (0, 0), .6)[y0:y1, x0:x1, None]; guarda('lab-tela', np.dstack([np.float32([.95, .93, .9]) * np.ones((y1 - y0, x1 - x0, 1), np.float32) * a, a]).astype(np.float32), [x0, y0, x1, y1])
    def capa(nombre, puntos, semillas, verde=False):  # un trozo del fondo, recortado con GrabCut dentro de un contorno a mano
        p = np.int32(puntos); x0, y0 = p.min(0) - 12; x1, y1 = p.max(0) + 12; x0, y0 = max(0, x0), max(0, y0); c = sin[y0:y1, x0:x1]; m = np.full(c.shape[:2], cv2.GC_BGD, U)
        cv2.fillPoly(m, [p - (x0, y0)], cv2.GC_PR_FGD); [cv2.line(m, (a[0] - x0, a[1] - y0), (b[0] - x0, b[1] - y0), cv2.GC_FGD, w) for a, b, w in semillas]
        if not verde: cv2.grabCut(c, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
        m = np.isin(m, (1, 3)).astype(U); m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), U)), cv2.MORPH_OPEN, np.ones((3, 3), U)); n, g, st, _ = cv2.connectedComponentsWithStats(m); m = (g == 1 + st[1:, 4].argmax()).astype(U)
        a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1)[..., None]; guarda(nombre, np.dstack([c / 255 * a, a]).astype(np.float32), [int(v) for v in (x0, y0, x1, y1)])
    capa('lab-seta', [[530, 530], [550, 480], [600, 430], [650, 412], [710, 425], [760, 470], [775, 520], [700, 548], [694, 575], [690, 655], [625, 655], [622, 548]], [((560, 505), (750, 505), 14), ((620, 450), (700, 450), 14), ((660, 550), (660, 640), 22)])
    capa('lab-arbolA', [[985, 455], [1000, 420], [1045, 385], [1110, 350], [1180, 340], [1200, 380], [1120, 420], [1085, 460], [1082, 510], [1060, 560], [1075, 610], [1125, 660], [1060, 660], [985, 640], [985, 600], [1020, 540], [1040, 480]], [((1070, 440), (1055, 520), 18), ((1055, 520), (1040, 600), 18)])
    capa('lab-arbolB', [[1210, 370], [1300, 385], [1330, 430], [1370, 440], [1420, 400], [1450, 420], [1415, 470], [1400, 540], [1420, 590], [1470, 625], [1400, 660], [1300, 660], [1290, 640], [1350, 590], [1355, 530], [1330, 470], [1290, 415], [1210, 395]], [((1370, 470), (1378, 590), 18)])
    capa('lab-rayo', [[1715, 600], [1760, 605], [1840, 640], [1850, 690], [1880, 620], [1950, 545], [1990, 560], [1930, 660], [2030, 690], [2020, 760], [1930, 770], [1880, 730], [1860, 790], [1865, 890], [1960, 990], [1920, 1040], [1720, 1045], [1650, 1000], [1740, 930], [1755, 820], [1700, 790], [1665, 690], [1750, 690]], [((1790, 690), (1800, 960), 34), ((1840, 720), (1840, 940), 20)])
if quiere('f-lab'): laberinto()

# --- Cosas de otros cuentos del mismo dibujo
import shutil, json, os
for de, a in (('n-buhoA', 'n-buho'), ('a-rana1', 'n-rana')):
    if quiere(a): shutil.copy(f'{O}/../caperucita/{de}.webp', f'{O}/{a}.webp'); cajas[a] = json.load(open(f'{O}/../caperucita/cajas-2.json'))[de]
H.cierra()
