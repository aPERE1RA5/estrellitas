# La última tanda de la Bahía (orden AJ-87…89): el fondo del mar con la casa rota y el pulpo triste, el mismo con el pulpo dentro, y doce cosas más para los lados de la playa.
# Uso, después de bahia_calcos3.py: bahia_calcos4.py <carpeta con AJ-*.jpg> <dibujos/bahia>
import sys, json, cv2, numpy as np
E, O = sys.argv[1:3]; U = np.uint8; F = 2.496
lee = lambda n: cv2.imread(f'{E}/AJ-{n}.jpg'); blando = lambda m, r: cv2.GaussianBlur(m.astype(np.float32), (0, 0), r); el = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
def poli(t, ps, r=1.): m = np.zeros(t[:2], np.float32); cv2.fillPoly(m, [np.array(ps) .astype(np.int32)], 1.); return blando(m, r)
def guarda(n, i, ancho, q=84): cv2.imwrite(f'{O}/{n}.webp', cv2.resize(i, (ancho, round(i.shape[0] * ancho / i.shape[1])), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, q])
con = lambda i, m: np.dstack([i, (np.clip(m, 0, 1) * 255).astype(U)])
def fuera(i, m, n=5): # el color de dentro, hacia fuera, para que el borde no traiga el fondo de antes
    sol = m.astype(U); co = i.copy()
    for _ in range(n):
        v = cv2.dilate(sol, np.ones((3, 3), U)); s = cv2.blur(co.astype(np.float32) * sol[..., None], (3, 3)); w = cv2.blur(sol.astype(np.float32), (3, 3)); nu = (v > 0) & (sol == 0); co[nu] = (s[nu] / np.maximum(w[nu], 1e-3)[:, None]).clip(0, 255).astype(U); sol = v
    return co

# --- AJ-87 y 88: la lámina es la de la casa arreglada; encima, la casa rota (trozo de borde fundido) y el pulpo recortado
a, b = lee(87), lee(88); guarda('hogar', b, 1600, 82); u = lambda c: [round(q * F) for q in c]
d = np.abs(blando(a, 1.2) - blando(b, 1.2)).max(2); h, w = d.shape; yy, xx = np.mgrid[0:h, 0:w]
zona = poli(a.shape, np.array([(396, 256), (520, 230), (610, 240), (640, 100), (930, 100), (930, 255), (990, 250), (985, 560), (870, 640), (420, 640), (420, 520), (475, 490), (470, 330), (396, 300)]) * F, .5) > .5
lab = cv2.cvtColor(cv2.bilateralFilter(a, 7, 40, 5), cv2.COLOR_BGR2LAB).astype(int); alto = yy < 322 * F # la cabeza, lo que cambia con la otra lámina; más abajo, además, lo que tira a rojo (las piedras y su sombra, no)
m = (zona & (d > np.where(alto, 20, 14)) & (alto | (lab[..., 1] > np.where(yy > 440 * F, 137, 129)))).astype(U)
agua = (lab[..., 1] < 121) & (lab[..., 2] < 124); m[agua & alto] = 0
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, el(7)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, el(3)); n, l, st, _ = cv2.connectedComponentsWithStats(m); m = (l == 1 + st[1:, 4].argmax()).astype(U); n, l, st, _ = cv2.connectedComponentsWithStats(1 - m, connectivity=4)
for i in range(1, n):
    if (st[i, 4] < 700 and np.median(lab[..., 1][l == i]) > 122) or (st[i, 1] + st[i, 3] < 440 * F and st[i, 0] > 560 * F and st[i, 4] < 30000 and np.median(d[l == i]) > 30): m[l == i] = 1 # percebes, ojos y brillos son suyos
# su sombra en la arena: lo que la AJ-87 tiene más oscuro que la AJ-88, pegado a él
os = 1 - np.clip(blando(a.min(2), 5) / np.maximum(blando(b.min(2), 5), 1), 0, 1); cerca = blando(cv2.dilate(m, el(61)), 16); so = np.clip(os, 0, .5) * cerca * (yy > 440 * F) * (d > 0); so = blando(so * (1 - m), 3)
c = u((396, 112, 976, 612)); al = np.clip(blando(cv2.erode(m, el(3)), 1.1), 0, 1); co = fuera(a, cv2.erode(m, el(5))).astype(np.float32); A = al + so * (1 - al); rgb = (co * al[..., None] + np.array([70, 60, 45]) * (so * (1 - al))[..., None]) / np.maximum(A, 1e-3)[..., None]
s = np.s_[c[1]:c[3], c[0]:c[2]]; guarda('hogar-p', con(rgb.clip(0, 255).astype(U), A)[s], 1150, 86)
q = blando(cv2.dilate(m, el(13)), 3)[..., None]; r = (a * (1 - q) + b * q).astype(U); r[:, :round(399 * F)] = a[:, :round(399 * F)]
CASA = (50, 180, 480, 566); c = u(CASA); s = np.s_[c[1]:c[3], c[0]:c[2]]; t = (c[3] - c[1], c[2] - c[0])
guarda('hogar-r', con(r[s], poli(t, (np.array([(66, 330), (66, 555), (300, 555), (440, 550), (466, 500), (466, 400), (430, 300), (402, 262), (400, 194), (322, 192), (300, 226), (150, 226), (120, 280)]) - CASA[:2]) * F, 8)), 1000, 84)
# lo de la casa que tapa el ancla: el ancla ha caído en el hueco del tejado
guarda('hogar-f', con(r[s], poli(t, (np.array([(150, 300), (204, 293), (222, 293), (243, 297), (241, 307), (244, 318), (241, 330), (238, 338), (246, 332), (256, 321), (262, 322), (272, 338), (277, 344), (282, 336), (286, 330), (278, 322), (281, 314), (297, 306), (293, 297), (303, 292), (296, 283), (286, 268), (300, 266), (316, 272), (345, 280), (380, 320), (380, 450), (150, 450)]) - CASA[:2]) * F, .8)), 1000, 84)
# el párpado del ojo que se asoma por la ventana
c = u((258, 338, 304, 386)); s = np.s_[c[1]:c[3], c[0]:c[2]]; o = b[s].copy(); cx, cy, rx, ry = 280.4 * F - c[0], 362.2 * F - c[1], 15.6 * F, 15 * F; p = np.zeros(o.shape[:2], np.float32); cv2.ellipse(p, (round(cx), round(cy)), (round(rx), round(ry)), 0, 0, 360, 1., -1); yo, xo = np.mgrid[0:o.shape[0], 0:o.shape[1]]
o[p > 0] = (np.array([128, 122, 196]) * (1.12 - .3 * (yo - cy + ry) / (2 * ry))[p > 0][:, None]).clip(0, 255); cv2.ellipse(o, (round(cx), round(cy - 3)), (round(rx * .96), round(ry * .55)), 0, 10, 170, (45, 30, 70), 4, cv2.LINE_AA); guarda('hogar-o', con(o, blando(p, 1.2)), o.shape[1], 90)

# --- AJ-89: doce cosas para los lados de la playa. Fuera el papel, también entre las hojas, y la arena pintada se deshace en la de verdad
a = lee(89); k = a.shape[1] / 2212
HOJA = {'pal-incl': (35, 40, 545, 535, 600), 'pal-tres': (615, 30, 1075, 540, 640), 'pal-baja': (1180, 165, 1590, 530, 440), 'pal-rota': (1665, 225, 2195, 535, 420), 'arbol': (20, 585, 535, 1090, 560), 'helecho': (590, 620, 1080, 1088, 440), 'picacho': (1115, 590, 1640, 1092, 520), 'charca': (1665, 775, 2195, 1062, 340), 'anclote': (30, 1175, 535, 1615, 440), 'barca-v': (548, 1270, 1110, 1595, 380), 'totem': (1180, 1145, 1600, 1635, 540), 'hoguera': (1665, 1330, 2200, 1605, 340)}
for n, (x0, y0, x1, y1, alto) in HOJA.items():
    i = a[round(y0 * k):round(y1 * k), round(x0 * k):round(x1 * k)]; hv = cv2.cvtColor(i, cv2.COLOR_BGR2HSV).astype(int); claro = (hv[..., 1] < 24) & (hv[..., 2] > 226); q, l, st, _ = cv2.connectedComponentsWithStats(cv2.copyMakeBorder(claro.astype(U), 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=1), connectivity=4); borde = (l == l[0, 0])[1:-1, 1:-1]; l = l[1:-1, 1:-1]
    fo = borde.copy()
    if n not in ('charca', 'totem', 'barca-v', 'hoguera', 'picacho'): # huecos de papel encerrados
        for j in range(1, q):
            if j != 0 and st[j, 4] > 14: fo |= l == j
    m = (~fo).astype(U); q, l, st, _ = cv2.connectedComponentsWithStats(m); m = np.isin(l, [j for j in range(1, q) if st[j, 4] > 900]).astype(U)
    blanco = np.clip((i.min(2).astype(np.float32) - 196) / 50, 0, 1) * np.clip((60 - hv[..., 1]) / 40, 0, 1) * (blando(fo, 1.6) > .04) # el papel mezclado con la línea del borde
    al = np.clip(blando(cv2.erode(m, np.ones((3, 3), U)), .9), 0, 1) * (1 - blanco); sol = ((al > .85) & (cv2.erode(m, np.ones((3, 3), U)) > 0)).astype(U); co = fuera(i, sol, 5)
    lb = cv2.cvtColor(i, cv2.COLOR_BGR2HSV).astype(int); arena = (lb[..., 0] > 8) & (lb[..., 0] < 28) & (lb[..., 1] > 24) & (lb[..., 1] < 120) & (lb[..., 2] > 175); agua = (lb[..., 2] > 165) & (lb[..., 1] < 70) if n == 'charca' else False; H = i.shape[0]; yi = np.mgrid[0:H, 0:i.shape[1]][0]
    lej = cv2.distanceTransform(cv2.copyMakeBorder(m, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0), cv2.DIST_L2, 5)[1:-1, 1:-1]; suelo = blando((arena | agua) & (yi > H * {'hoguera': .3, 'barca-v': .38, 'anclote': .5}.get(n, .6)), 3); al = al * (1 - suelo * (1 - np.clip(lej / 26, 0, 1)))
    guarda(n, con(co, al), round(alto * .85 * i.shape[1] / H), 84); print(n, round(al.mean(), 2))

# --- El papel que les quedaba a las de antes entre las hojas y entre las costillas del bote
for n in ('palmera', 'cocotero', 'resto'):
    i = cv2.imread(f'{O}/{n}.webp', -1); c, al = i[..., :3], i[..., 3].astype(np.float32) / 255; hv = cv2.cvtColor(c, cv2.COLOR_BGR2HSV).astype(int); p = ((hv[..., 1] < 34) & (hv[..., 2] > 214) & (al > .3)).astype(U)
    q, l, st, _ = cv2.connectedComponentsWithStats(p); p = np.isin(l, [j for j in range(1, q) if st[j, 4] > 5]).astype(U); print(n, 'papel quitado', int(p.sum())); al *= 1 - np.clip(blando(p, .7) * 1.6, 0, 1); cv2.imwrite(f'{O}/{n}.webp', np.dstack([fuera(c, ((al > .9) & (p == 0)).astype(U), 3), (al * 255).astype(U)]), [cv2.IMWRITE_WEBP_QUALITY, 88])

# --- El acantilado: donde el bosque tocaba el borde de arriba de la lámina quedaba un corte recto; ahora acaba en copas de árbol
i = cv2.imread(f'{O}/acantilado.webp', -1); al = i[..., 3].astype(np.float32); h, w = al.shape
if (al[1] > 200).mean() > .05: # si ya está hecho, no se repite
    r = np.random.default_rng(5); m = np.zeros((h, w), U); x = 0; alto = .05 * h; m[round(.16 * h):] = 1
    while x < w + 40: rr = r.uniform(.018, .05) * h; y = .1 * h + .035 * h * np.sin(x / w * 23) + r.uniform(-.02, .02) * h; cv2.circle(m, (round(x), round(y)), round(rr), 1, -1); cv2.rectangle(m, (round(x - rr), round(y)), (round(x + rr), round(.17 * h)), 1, -1); [cv2.circle(m, (round(x + rr * np.cos(a)), round(y - rr * abs(np.sin(a)))), round(rr * r.uniform(.16, .34)), 1, -1) for a in r.uniform(.2, 2.9, 7)]; x += rr * r.uniform(.8, 1.4)
    lleno = blando(cv2.dilate((al[:3].min(0) > 60).astype(U)[None].repeat(h, 0), np.ones((1, 25), U)), 1); q = blando(m, .8); linea = np.clip(blando(cv2.dilate(m, np.ones((3, 3), U)) - cv2.erode(m, np.ones((3, 3), U)), .7), 0, 1) * lleno * .6
    i[..., :3] = (i[..., :3] * (1 - linea[..., None]) + np.array([30, 48, 40]) * linea[..., None]).astype(U); i[..., 3] = (al * (1 - lleno * (1 - q))).astype(U); cv2.imwrite(f'{O}/acantilado.webp', i, [cv2.IMWRITE_WEBP_QUALITY, 88])
