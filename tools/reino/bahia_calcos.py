# Los calcos de la Bahía (orden AJ-66…73): Gemini dibuja a los personajes dentro de nuestra lámina, en versiones que calcan, y aquí se preparan para fundir una en otra.
# Uso, después de bahia_arreglos.py: bahia_calcos.py <carpeta con AJ-*.jpg> <dibujos/bahia> <copia privada/ella> <hoja de ella con corona>
# Lo de ella (`ella-cena*`, `ella-viste*`, `ella-p-*`) va solo a la copia privada: nunca al repositorio.
import sys, json, cv2, numpy as np
E, O, P, K = sys.argv[1:5]; U = np.uint8; F = 2.496 # píxeles de lámina por unidad
lee = lambda n: cv2.imread(f'{E}/AJ-{n}.jpg'); blando = lambda m, r: cv2.GaussianBlur(m.astype(np.float32), (0, 0), r)
def poli(t, ps, r=2.): m = np.zeros(t[:2], np.float32); cv2.fillPoly(m, [np.array(ps, np.int32)], 1.); return blando(m, r)[..., None]
def guarda(d, n, i, ancho, q=80): cv2.imwrite(f'{d}/{n}.webp', cv2.resize(i, (ancho, round(i.shape[0] * ancho / i.shape[1])), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, q])
mezcla = lambda a, b, m: (a * (1 - m) + b * m).clip(0, 255).astype(U)

# --- La cena, con vida y a la luz de la luna
v, h, con = lee(66), lee(67), lee(68); f = lambda x, y: (int(1722 + x), int(324 + y)) # medido en un recorte que empieza ahí
# la argolla no estaba en el mismo sitio: la de siempre, con la luz de luna
m = poli(h.shape, [f(*p) for p in [(280, 1000), (330, 945), (392, 925), (405, 900), (440, 880), (520, 862), (610, 900), (600, 985), (520, 1010), (440, 1000), (425, 1060), (340, 1075), (285, 1050)]], 4); z = np.s_[1180:1420, 2000:2330]; g = h[z].reshape(-1, 3).mean(0) / v[z].reshape(-1, 3).mean(0); h = mezcla(h, (v * g).clip(0, 255), m)
# nada de luces en los ojos: cuencas oscuras
for x, y in ((347, 519), (408, 517)):
    cx, cy = f(x, y); r = 24; q = h[cy - r:cy + r, cx - r:cx + r]; hs = cv2.cvtColor(q, cv2.COLOR_BGR2HSV); az = ((hs[..., 0] > 85) & (hs[..., 0] < 125) & (hs[..., 1] > 60)) | ((np.hypot(*np.mgrid[-r:r, -r:r]) < 11)); az = blando(cv2.dilate(az.astype(U), np.ones((5, 5), U)), 1.5)[..., None]; h[cy - r:cy + r, cx - r:cx + r] = mezcla(q, np.full_like(q, (26, 22, 22)), az)
# la joya azul, de verdad y detrás de las costillas: solo se ve donde había luz, no donde hay hueso
j = cv2.imread(f'{E}/../reino/reino-joya-3.webp', cv2.IMREAD_UNCHANGED)
if j is not None:
    t = 118; j = cv2.resize(j, (round(j.shape[1] * t / j.shape[0]), t), interpolation=cv2.INTER_AREA); cx, cy = f(366, 790); y0, x0 = cy - t // 2, cx - j.shape[1] // 2; q = h[y0:y0 + t, x0:x0 + j.shape[1]]; hs = cv2.cvtColor(q, cv2.COLOR_BGR2HSV).astype(np.float32)
    luz = np.clip((hs[..., 1] - 95) / 50, 0, 1) * (hs[..., 0] > 85) * (hs[..., 0] < 125); luz = blando(luz, .8) * j[..., 3] / 255; h[y0:y0 + t, x0:x0 + j.shape[1]] = mezcla(q, (j[..., :3] * 1.12).clip(0, 255), luz[..., None] * .95)
guarda(O, 'cena-v', v, 1800); guarda(O, 'cena-h', h, 1800)
# ella, sola: lo que cambia entre las dos
X0, Y0, X1, Y1 = [round(q * F) for q in (440, 335, 562, 480)]; a, b = v[Y0:Y1, X0:X1], con[Y0:Y1, X0:X1]; d = np.abs(cv2.GaussianBlur(a, (0, 0), 1.2).astype(int) - cv2.GaussianBlur(b, (0, 0), 1.2)).max(2); m = (d > 16).astype(U)
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))); n, g, st, _ = cv2.connectedComponentsWithStats(m); m = np.isin(g, [i for i in range(1, n) if st[i, 4] > 700]).astype(U); c, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); m[:] = 0; cv2.drawContours(m, c, -1, 1, -1)
H = Y1 - Y0; yy = np.arange(H)[:, None] / F + 335; xx = np.arange(X1 - X0)[None] / F + 440; 
al = np.clip(blando(cv2.dilate(m, np.ones((3, 3), U)), 1.1), 0, 1); q = np.dstack([b, (al * 255).astype(U)]); guarda(P, 'ella-cena', q, 400, 88)
big = (cv2.cvtColor(b, cv2.COLOR_BGR2GRAY) < 105) & (yy > 422) & (yy < 435.5) & (np.abs(xx - 500.5) < 16.5); big = cv2.dilate(big.astype(U), np.ones((5, 5), U)); liso = cv2.inpaint(b, big, 5, cv2.INPAINT_TELEA)
# debajo del bigote, su boca: la de la hoja del disfraz, a su tamaño
S = lee(71)[636:764, 740:996]; e = .274; S = cv2.resize(S, None, fx=e, fy=e, interpolation=cv2.INTER_AREA); hh, ww = S.shape[:2]; bx, by = 1250 - X0 - ww // 2, 1043 - Y0; q = liso[by:by + hh, bx:bx + ww]; yq, xq = np.mgrid[0:hh, 0:ww]; mm = np.clip(1.6 - 1.6 * (((xq - ww / 2) / (ww * .46)) ** 2 + ((yq - hh * .5) / (hh * .5)) ** 2), 0, 1)[..., None]
S = S * (np.median(q.reshape(-1, 3), 0) / np.median(S.reshape(-1, 3), 0)); liso[by:by + hh, bx:bx + ww] = mezcla(q, S.clip(0, 255), mm); guarda(P, 'ella-cena2', np.dstack([liso, (al * 255).astype(U)]), 400, 88)

# --- El cuarto de Pulgas: el mapa, sin el garabato (el de la lámina vacía)
base = cv2.resize(lee(36), lee(72).shape[1::-1], interpolation=cv2.INTER_AREA); m = poli(base.shape, [(int(x * F), int(y * F)) for x, y in ((592, 262), (664, 268), (662, 322), (594, 318))], 5)
for n, k in (('cuarto-1', 72), ('cuarto-2', 73)): guarda(O, n, mezcla(lee(k), base, m), 1600)

# --- El disfraz: la misma niña, y cada prenda en su sitio
A, B = lee(70), lee(71); k = cv2.imread(K)[:, :1000]; gr = lambda i: cv2.cvtColor(i, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
W = np.float32([[1 / 1.515, 0, 567 - 866 / 1.515], [0, 1 / 1.515, 353 - 580 / 1.515]]); ma = np.zeros(k.shape[:2], U); ma[310:505, 450:690] = 1; ma[665:795, 450:690] = 1
cc, W = cv2.findTransformECC(gr(B), gr(k), W, cv2.MOTION_AFFINE, (3, 300, 1e-7), ma, 5); print('ella calca:', round(cc, 4), W.round(4).tolist())
C = cv2.warpAffine(k, W, B.shape[1::-1], flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderValue=(255, 255, 255))
sit = lambda *ps: [(x + 250, y + 100) for x, y in ps]
corte = poli(B.shape, sit((-250, -100), (1478, -100), (1478, 640), (985, 755), (800, 790), (790, 900), (780, 975), (450, 975), (440, 900), (430, 790), (245, 755), (-250, 640)), 3); cuerpo = mezcla(B, C, corte)
def fuera_blanco(i): # el papel, por relleno desde el borde
    s = cv2.copyMakeBorder(i, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=(255, 255, 255)); m = np.zeros((s.shape[0] + 2, s.shape[1] + 2), U); cv2.floodFill(s, m, (0, 0), 0, (9, 9, 9), (9, 9, 9), 4 | cv2.FLOODFILL_MASK_ONLY | cv2.FLOODFILL_FIXED_RANGE | (1 << 8)); f = m[2:-2, 2:-2]; f = cv2.morphologyEx(f, cv2.MORPH_OPEN, np.ones((3, 3), U)); return np.clip(blando(1 - cv2.dilate(f, np.ones((3, 3), U)), .9), 0, 1)
def agarra(i, ps, *mas): # una prenda: dentro del trazo, lo que corta GrabCut
    m = np.zeros(i.shape[:2], U); cv2.fillPoly(m, [np.array(sit(*q), np.int32) for q in (ps, *mas)], 1); den = cv2.erode(m, np.ones((15, 15), U)); fu = cv2.dilate(m, np.ones((9, 9), U)); g = np.where(den > 0, cv2.GC_FGD, np.where(m > 0, cv2.GC_PR_FGD, np.where(fu > 0, cv2.GC_PR_BGD, cv2.GC_BGD))).astype(U)
    y, x = np.where(fu); s = np.s_[max(0, y.min() - 30):y.max() + 30, max(0, x.min() - 30):x.max() + 30]; gg = g[s].copy(); cv2.grabCut(i[s].copy(), gg, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); r = np.zeros(i.shape[:2], U); r[s] = (gg % 2 == 1); return np.clip(blando(cv2.dilate(r, np.ones((3, 3), U)), 1.), 0, 1)
def pelo(i, a): # entre mechón y mechón quedaba papel: se ve a través, y el borde coge el color de dentro
    s = i.min(2).astype(np.float32); y, x = np.mgrid[0:i.shape[0], 0:i.shape[1]]; zona = (y < 905) & (np.abs(x - 866) > np.where(y < 480, 0, 262)); dentro = cv2.erode((a > .5).astype(U), np.ones((61, 61), U)) > 0; zona &= ~dentro
    a = np.where(zona, np.minimum(a, np.clip((246 - s) / 26, 0, 1)), a); firme = cv2.erode((a > .97).astype(U), np.ones((5, 5), U)); borde = ((a > .01) & (firme == 0)).astype(U)
    return cv2.inpaint(i, borde, 4, cv2.INPAINT_TELEA), a.astype(np.float32)
bA, bB, bC = fuera_blanco(A), fuera_blanco(B), fuera_blanco(cuerpo); cuerpo, bC = pelo(cuerpo, bC)
oscuro = lambda ps, tope, luz: np.clip((luz - cv2.cvtColor(A, cv2.COLOR_BGR2GRAY).astype(np.float32)) / (luz - tope), 0, 1) * poli(A.shape, sit(*ps), 1.5)[..., 0]
parche = np.maximum(oscuro([(398, 445), (440, 420), (560, 408), (578, 431), (720, 330), (742, 332), (592, 450), (588, 520), (540, 552), (480, 545), (440, 500), (400, 475)], 90, 165), agarra(A, [(440, 440), (520, 420), (578, 432), (588, 480), (560, 530), (510, 542), (465, 515), (442, 480)]))
ropa = {
  'somb-n': (A, bA * agarra(A, [(170, 350), (200, 397), (250, 432), (318, 457), (342, 450), (350, 415), (385, 372), (450, 340), (540, 322), (620, 318), (700, 320), (780, 340), (840, 368), (890, 405), (915, 444), (960, 446), (1012, 427), (1047, 386), (1058, 344), (1000, 300), (945, 270), (900, 200), (960, 130), (1020, 20), (1000, 5), (900, 30), (810, 110), (720, 65), (500, 65), (430, 100), (370, 205), (290, 260), (180, 325)])),
  'somb-r': (B, bB * agarra(B, [(186, 365), (210, 402), (270, 442), (328, 465), (342, 450), (356, 415), (400, 376), (470, 351), (550, 341), (610, 339), (700, 343), (790, 363), (842, 396), (875, 430), (890, 464), (950, 456), (1006, 426), (1040, 366), (980, 315), (905, 270), (885, 235), (960, 140), (1005, 20), (985, 5), (890, 30), (800, 115), (720, 90), (480, 90), (430, 115), (380, 235), (310, 280), (196, 342)])),
  'pan-r': (A, agarra(A, [(460, 750), (498, 696), (545, 692), (545, 730), (612, 790), (680, 730), (684, 692), (730, 700), (768, 752), (730, 800), (660, 835), (712, 942), (665, 925), (612, 855), (560, 930), (516, 946), (560, 835), (500, 805)])),
  'pan-l': (B, agarra(B, [(452, 750), (490, 696), (545, 692), (545, 730), (612, 790), (680, 730), (684, 692), (732, 696), (776, 752), (730, 800), (665, 830), (720, 946), (668, 930), (612, 855), (555, 935), (512, 950), (558, 830), (500, 805)])),
  'parche': (A, parche), 'bigote': (A, oscuro([(478, 560), (740, 560), (752, 600), (735, 642), (665, 637), (612, 611), (560, 637), (490, 630)], 80, 175)),
  'aro': (A, np.clip((np.abs(cv2.GaussianBlur(A, (0, 0), 1).astype(int) - cv2.GaussianBlur(B, (0, 0), 1)).max(2) - 14) / 26., 0, 1).astype(np.float32) * poli(A.shape, sit((790, 565), (850, 565), (852, 662), (790, 662)), 1.5)[..., 0]),
  'fajin': (A, agarra(A, [(412, 1020), (440, 1010), (520, 1040), (610, 1047), (720, 1035), (800, 1002), (814, 1095), (740, 1130), (620, 1145), (500, 1135), (482, 1230), (470, 1340), (465, 1388), (386, 1380), (392, 1318), (335, 1290), (355, 1220), (395, 1120)])),
}
y, x = np.where(bC > .5); xc, pie, alto = 866, y.max(), y.max() - y.min(); arriba = 345; sitio = {}
def suelta(n, i, a): # recortada, con su sitio en fracciones de su altura: [x del centro, y de abajo, alto]
    y, x = np.where(a > .08); y0, y1, x0, x1 = y.min(), y.max() + 1, x.min(), x.max() + 1; sitio[n] = [round(float(q), 4) for q in (((x0 + x1) / 2 - xc) / alto, (pie - y1) / alto, (y1 - y0) / alto)]; esc = 1000 / alto; i = np.dstack([i, (a * 255).clip(0, 255).astype(U)])[y0:y1, x0:x1]; guarda(P, f'ella-{n}', i, max(8, round((x1 - x0) * esc)), 86)
yy = np.arange(B.shape[0])[:, None]; suelta('viste', cuerpo, bC * (yy >= arriba)); suelta('viste-arriba', cuerpo, bC * (yy < arriba + 2))
for n, (i, a) in ropa.items(): suelta(f'p-{n}', i, a)
print(json.dumps(sitio))
