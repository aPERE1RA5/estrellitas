# Los últimos calcos de la Bahía (orden AJ-80…86): Penumbra abrazada al palo, de noche y al amanecer; Marrajo atado, con la joya y sin ella; las carreras de lado y ocho posturas de ella.
# Uso, después de bahia_calcos2.py: bahia_calcos3.py <carpeta con AJ-*.jpg> <dibujos/bahia> <copia privada/ella>
# Lo de ella (`ella-…`) va solo a la copia privada: nunca al repositorio.
import sys, cv2, numpy as np
E, O, P = sys.argv[1:4]; U = np.uint8; F = 2.496
lee = lambda n: cv2.imread(f'{E}/AJ-{n}.jpg'); blando = lambda m, r: cv2.GaussianBlur(m.astype(np.float32), (0, 0), r)
def poli(t, ps, r=1.): m = np.zeros(t[:2], np.float32); cv2.fillPoly(m, [np.array(ps, np.int32)], 1.); return blando(m, r)
def guarda(d, n, i, ancho, q=84): cv2.imwrite(f'{d}/{n}.webp', cv2.resize(i, (ancho, round(i.shape[0] * ancho / i.shape[1])), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, q])
con = lambda i, m: np.dstack([i, (np.clip(m, 0, 1) * 255).astype(U)])
mayor = lambda m: (lambda l, st: (l == 1 + st[1:, 4].argmax()).astype(U))(*cv2.connectedComponentsWithStats(m.astype(U))[1:3])

# --- AJ-80 y 81: solo ella, sacada de lo que cambia con la lámina de siempre; el palo es el de la lámina
CAJA = {'pen-n': (80, 'cubierta', (415, 40, 555, 275)), 'pen-d': (81, 'proa-d', (415, 68, 555, 295))}
FUERA = { # contorno a mano, holgado (unidades de lámina)
  'pen-n': [(424, 62), (445, 45), (470, 50), (492, 62), (497, 85), (503, 90), (515, 98), (519, 112), (524, 124), (518, 142), (510, 150), (511, 172), (528, 172), (533, 198), (547, 214), (545, 228), (524, 247), (508, 236), (497, 222), (494, 206), (484, 252), (474, 270), (446, 264), (424, 246), (438, 218), (423, 210), (425, 188), (446, 176), (450, 152), (432, 126), (418, 100)],
  'pen-d': [(426, 100), (436, 82), (470, 76), (492, 88), (504, 108), (512, 118), (519, 132), (522, 150), (514, 170), (510, 188), (524, 194), (528, 228), (542, 238), (540, 250), (528, 264), (508, 258), (498, 240), (490, 258), (480, 262), (472, 288), (448, 282), (428, 268), (442, 238), (426, 232), (430, 208), (446, 206), (448, 172), (430, 140), (420, 118)]}
for n, (k, base, c) in CAJA.items():
    a = lee(k); b = cv2.resize(cv2.imread(f'{O}/{base}.webp'), a.shape[1::-1], interpolation=cv2.INTER_CUBIC); x0, y0, x1, y1 = [round(q * F) for q in c]; a, b = a[y0:y1, x0:x1], b[y0:y1, x0:x1]
    if n == 'pen-n': guarda(O, n, con(a, blando(cv2.erode((poli(a.shape, [((x - c[0]) * F, (y - c[1]) * F) for x, y in FUERA[n]], .5) > .5).astype(U), np.ones((7, 7), U)), 4)), a.shape[1], 88); continue # de noche no se mueve ni pasa nada por detrás: basta el trozo con el borde fundido
    d = np.abs(blando(a, 1.5) - blando(b, 1.5)).max(2); fu = poli(a.shape, [((x - c[0]) * F, (y - c[1]) * F) for x, y in FUERA[n]], .5) > .5
    g = np.full(a.shape[:2], cv2.GC_BGD, U); g[fu] = cv2.GC_PR_BGD; g[fu & (d > 26)] = cv2.GC_PR_FGD; g[fu & (cv2.erode((d > 48).astype(U), np.ones((5, 5), U)) > 0)] = cv2.GC_FGD; g[fu & (d < 9)] = cv2.GC_BGD; yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; cielo = (a[..., 2] > 170) & (a[..., 2].astype(int) - a[..., 0] > 45) & (yy < 36 * F); g[cielo] = cv2.GC_BGD
    cv2.grabCut(a, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); m = ((g == 1) | (g == 3)).astype(U); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), U)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), U))
    q, l, st, _ = cv2.connectedComponentsWithStats(m); m = np.isin(l, [i for i in range(1, q) if st[i, 4] > 260]).astype(U); q, l, st, _ = cv2.connectedComponentsWithStats(1 - m); m[np.isin(l, [i for i in range(1, q) if st[i, 4] < 260 or (st[i, 0] < 45 * F and st[i, 1] > 120 * F and st[i, 4] < 4000)])] = 1; m[cielo] = 0 # el cristal del farolillo es suyo; el cielo entre el pelo, no
    guarda(O, n, con(a, blando(m, .9)), a.shape[1], 88); print(n, c, m.mean())

# --- AJ-82 y 83: atado al palo. La lámina va sin joya; el pecho con la joya y su luz, aparte y con el borde fundido
a, b = lee(82), lee(83); guarda(O, 'atado', b, 1600, 82); x0, y0, x1, y1 = [round(q * F) for q in (400, 350, 600, 560)]
guarda(O, 'atado-j', con(a, poli(a.shape, [(q * F, r * F) for q, r in [(425, 390), (470, 368), (530, 368), (575, 390), (578, 520), (530, 538), (470, 538), (425, 520)]], 16))[y0:y1, x0:x1], 420, 86)

def papel(i, sat, val): # el papel (y las sombras pintadas del suelo) que se alcanza desde el borde
    h = cv2.cvtColor(i, cv2.COLOR_BGR2HSV); claro = ((h[..., 1] < sat) & (h[..., 2] > val)).astype(U); claro = cv2.copyMakeBorder(claro, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=1); l = cv2.connectedComponents(claro, connectivity=4)[1]; return (l == l[0, 0])[1:-1, 1:-1], ((claro > 0) & (l != l[0, 0]))[1:-1, 1:-1]
def limpia(i, fondo, agujeros=(), dentro=None): # quita el papel y también el blanco que se ha mezclado con la línea del borde
    m = ~fondo
    if dentro is not None:
        q, l, st, _ = cv2.connectedComponentsWithStats(dentro.astype(U)); 
        for x, y in agujeros:
            v = l[max(0, y - 14):y + 15, max(0, x - 14):x + 15]; v = v[v > 0]
            if len(v): m &= l != np.bincount(v).argmax()
            else: print('  agujero sin encontrar', x, y)
    m = mayor(m); al = np.clip(blando(cv2.erode(m, np.ones((3, 3), U)), 1.1), 0, 1); sol = cv2.erode(m, np.ones((5, 5), U)); co = i.copy()
    for _ in range(4): # el color de dentro, hacia fuera
        v = cv2.dilate(sol, np.ones((3, 3), U)); s = cv2.blur(co.astype(np.float32) * sol[..., None], (3, 3)); w = cv2.blur(sol.astype(np.float32), (3, 3)); nu = (v > 0) & (sol == 0); co[nu] = (s[nu] / np.maximum(w[nu], 1e-3)[:, None]).clip(0, 255).astype(U); sol = v
    return con(co, al)

# --- AJ-84: ella corre. Todas con la misma caja: la cintura en el centro y el suelo abajo
a = lee(84); k = a.shape[1] / 2000; fo, de = papel(a, 26, 168); f3 = papel(a, 60, 128)[0]; f3[:round(900 * k)] = 0; fo |= f3; de = de & (a.min(2) > 226) # abajo, también la raya y las sombras del suelo
BLANCO = {0: [(168, 583)], 1: [(513, 645)], 3: [(1072, 642)], 4: [(1401, 566)], 5: [(1737, 590)]}
for j, x in enumerate([240, 552, 850, 1137, 1465, 1755]):
    r = 186; x0, x1, y0, y1 = [round(q * k) for q in (x - r, x + r, 380, 946)]; f2 = fo.copy(); f2[:, :round((x - r) * k)] = 1
    c = a[y0:y1, max(0, x0):x1]; g = f2[y0:y1, max(0, x0):x1].copy(); s = limpia(c, g, [(round(p * k) - max(0, x0), round(q * k) - y0) for p, q in BLANCO.get(j, [])], de[y0:y1, max(0, x0):x1]); guarda(P, f'ella-lado{j + 1}', s, 300, 88)
# --- AJ-85: Marrajo corre. El centro es el sombrero
a = lee(85); fo, de = papel(a, 14, 226)
for j, (x, y) in enumerate([(280, 636), (942, 636), (1607, 636), (276, 1288), (942, 1288), (1617, 1288)]):
    x0, x1, y0, y1 = [round(q * k) for q in (x - 214, x + 330, y - 588, y + 8)]; ar = [(527, 336), (1177, 341), (1805, 364), (519, 990), (1196, 971), (1866, 984)][j]; X0 = max(0, x0)
    s = limpia(a[y0:y1, X0:x1], fo[y0:y1, X0:x1], [(round(p * k) - X0, round(q * k) - y0) for p, q in [ar] + ([(1762, 272), (1491, 377)] if j == 2 else [])], de[y0:y1, X0:x1]); s = cv2.copyMakeBorder(s, 0, 0, X0 - x0, max(0, x1 - x0 - (s.shape[1] + X0 - x0)), cv2.BORDER_CONSTANT, value=(0, 0, 0, 0)); guarda(O, f'corre-m{j + 1}', s, 520)
    print(f'corre-m{j + 1}', 'argolla', round((ar[0] - x + 214) / 544, 3), round((ar[1] + 16 - y + 588) / 596, 3), s.shape)
# --- AJ-86: ocho posturas
a = lee(86); k = a.shape[1] / 2000; fo, de = papel(a, 16, 232); h = a.shape[0] / k
for n, (x0, y0, x1, y1), ag in [('mira', (118, 16, 424, 484), []), ('duda', (640, 16, 870, 484), []), ('banco', (1100, 30, 1365, 474), [(1276, 283), (1288, 409)]), ('brinca', (1585, 24, 1935, 462), [(1672, 154)]), ('ruega', (104, 536, 402, 982), []), ('ofrece', (610, 550, 900, 972), []), ('rie', (1140, 514, 1376, 982), []), ('abraza', (1574, 526, 1856, 982), [])]:
    x0, y0, x1, y1 = [round(q * k) for q in (x0, y0, x1, y1)]; s = limpia(a[y0:y1, x0:x1], fo[y0:y1, x0:x1], [(round(p * k) - x0, round(q * k) - y0) for p, q in ag], de[y0:y1, x0:x1]); ys, xs = np.where(s[..., 3] > 8); s = s[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; guarda(P, f'ella-{n}', s, round(s.shape[1] * 1.0), 88); print(n, s.shape)
