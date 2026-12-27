"""Marrajo (Bahía Pirata): las hojas AH-1, 2, 5, 6 y 7 pasan a piezas con relieve. Uso: marrajo.py <hojas> <salida>
Hombre y esqueleto coinciden, así que llevan el mismo despiece: atlas `mar-h` y `mar-e`, y las normales en `mar-n`. Las mallas (con su fondo z), en marrajo.json."""
import sys, os, json, cv2, numpy as np
D, O = sys.argv[1:3]; os.makedirs(O, exist_ok=True)
lee = lambda n: cv2.imread(f'{D}/AH-{n}.jpg')
def poli(p, forma, pluma=0):
    m = np.zeros(forma[:2], np.uint8); cv2.fillPoly(m, [np.array(p, np.int32)], 255, cv2.LINE_AA)
    return (cv2.GaussianBlur(m, (0, 0), pluma) if pluma else m).astype(np.float32) / 255
def sin_papel(im, huecos=()):
    """Quita el papel desde fuera y en los `huecos` (x, y, x, y): color sin blanco y transparencia."""
    claro = (im.min(2) > 226).astype(np.uint8); et = cv2.connectedComponents(claro, connectivity=4)[1]
    fuera = np.zeros(claro.shape, bool); borde = np.unique(np.r_[et[0], et[-1], et[:, 0], et[:, -1]]); fuera |= np.isin(et, borde[borde > 0])
    _, _, st, _ = cv2.connectedComponentsWithStats(claro, connectivity=4); grande = st[:, 4] > 60; grande[0] = False
    for x0, y0, x1, y1 in huecos: fuera[y0:y1, x0:x1] |= grande[et[y0:y1, x0:x1]]
    cerca = cv2.dilate(fuera.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    a = np.ones(claro.shape, np.float32); a[cerca] = np.clip((250 - im.min(2)[cerca].astype(np.float32)) / 150, 0, 1); a[fuera] = 0
    f = im.astype(np.float32); f = np.where(cerca[..., None], (f - 255 * (1 - a[..., None])) / np.maximum(a[..., None], .15), f)
    return np.clip(f, 0, 255), a
H, E = lee(1), lee(2); FO = H.shape; Y, X = np.mgrid[0:FO[0], 0:FO[1]].astype(np.float32)
arg = [(1262, 1355, 1365, 1465), (1280, 1300, 1345, 1360)]
hc, ha = sin_papel(H, arg + [(640, 400, 765, 530), (960, 400, 1090, 530)]); ec, ea = sin_papel(E, arg + [(1215, 1010, 1330, 1090), (370, 1235, 520, 1475)])

# --- La cabeza: sombrero, cara, barba, trenzas y faroles
TRENZAS = [(755,610),(761,650),(758,703),(749,737),(760,763),(757,790),(727,812),(731,890),(767,914),(803,890),(808,812),(781,785),(783,763),(793,737),(786,703),(800,650),(806,612),(818,617),(826,640),(833,665),(838,710),(850,750),(838,800),(850,822),(846,850),(820,882),(826,967),(865,995),(905,967),(909,882),(884,850),(882,820),(898,794),(884,750),(893,710),(899,657),(915,640),(925,614),(932,617),(937,663),(947,703),(942,743),(954,763),(952,785),(924,812),(929,890),(965,914),(1001,890),(1005,812),(978,785),(975,763),(981,737),(972,703),(979,650),(976,612)]
SOMBRERO = [(1000,414),(1070,410),(1150,380),(1150,150),(580,150),(580,380),(660,410),(730,414)]
cab_h = poli(TRENZAS + [(1000,590),(1005,530),(1080,520),(1085,480)] + SOMBRERO + [(640,480),(645,520),(715,524),(728,560),(738,592)], FO)
cab_e = poli(TRENZAS + [(988,585),(992,500),(980,470),(982,418)] + SOMBRERO + [(748,418),(750,470),(735,500),(735,585)], FO)
def pela(cab, c, sobra, hondo):
    """Del borde hacia dentro (hasta `hondo` px), quita lo que no es suyo: camisa, piel, costillas y abrigo."""
    dentro = cab > .5; sobra = sobra & (Y > 440) & dentro; quita = ~dentro; q0 = quita.copy()
    for _ in range(hondo): quita = (cv2.dilate(quita.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (sobra | q0)
    return cab * (1 - cv2.GaussianBlur((quita & dentro).astype(np.float32), (0, 0), .9)) * dentro
azul = lambda c: c[..., 0] - c[..., 2] > 8
cab_h = pela(cab_h, hc, (azul(hc) & (Y < 640)) | (hc.max(2) > 100), 34)
cab_e = pela(cab_e, ec, (azul(ec) & (Y < 660)) | (ec[..., 2] - ec[..., 0] > 16) | ((Y > 480) & (ec.max(2) < 48) & (np.abs(X - 865) > 85)), 30)
k = np.clip((Y - 606) / 16, 0, 1); cab_e = cab_e * (1 - k) + np.minimum(1, cab_h) * k  # las trenzas y los faroles tienen la misma silueta
# el resplandor pintado alrededor de los faroles no se corta: está dentro de la camisa

# --- Las piernas (lo que se ve por la abertura del abrigo y las botas) y el faldón de atrás
ABRE = [(650,1400),(676,1400),(668,1478),(648,1497),(663,1527),(652,1640),(640,1760),(643,1836)]
BAJO_I = [(628,1822),(607,1800),(600,1778),(590,1790),(576,1782),(560,1776),(440,1790)]
ABRE_D = [(1084,1838),(1078,1700),(1067,1562),(1056,1470),(1048,1400)]
BAJO_D = [(1300,1800),(1175,1782),(1166,1772),(1140,1788),(1131,1797),(1123,1782),(1110,1812)]
PIERNAS = ABRE[1:] + BAJO_I + [(440,2200),(1300,2200)] + BAJO_D + ABRE_D
pier = poli(PIERNAS, FO)
FAJA = [(962,1380),(1060,1380),(1062,1545),(1020,1552),(985,1530),(966,1545),(958,1470)]
faja = {}
for n, c in (('h', hc), ('e', ec)):
    rojo = ((c[..., 2] - c[..., 0] > 38) & (c[..., 2] < 215)).astype(np.uint8); rojo = cv2.morphologyEx(rojo, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); rojo = cv2.dilate(rojo, np.ones((5, 5), np.uint8))
    faja[n] = cv2.GaussianBlur(rojo.astype(np.float32), (0, 0), 1) * poli(FAJA, FO)
FALDON = [(865,1412),(845,1440),(822,1500),(803,1560),(806,1625),(800,1650),(790,1680),(776,1700),(776,1745),(956,1745),(954,1715),(936,1680),(932,1655),(921,1640),(918,1560),(905,1500),(884,1440)]
fald = poli(FALDON, FO)

def tapa(c, falta, r=7): return cv2.inpaint(np.clip(c, 0, 255).astype(np.uint8), (falta > .02).astype(np.uint8) * 255, r, cv2.INPAINT_TELEA).astype(np.float32)
def de_lado(c, falta):
    """Rellena cada fila uniendo lo que hay a los dos lados (las costillas y la camisa van de lado a lado)."""
    c = c.copy(); f = falta > .02
    for y in np.where(f.any(1))[0]:
        xs = np.where(f[y])[0]; cortes = np.split(xs, np.where(np.diff(xs) > 1)[0] + 1)
        for t in cortes:
            a, b = t[0] - 1, t[-1] + 1; k = np.linspace(0, 1, len(t) + 2)[1:-1, None]; c[y, t] = c[y, max(0, a - 3):a + 1].mean(0) * (1 - k) + c[y, b:b + 4].mean(0) * k
    return cv2.GaussianBlur(c, (0, 0), 1.2) * f[..., None] + c * ~f[..., None]
crec = lambda m, n: cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)))
CUELLO = [(700,490),(745,466),(800,458),(930,458),(985,466),(1030,490),(1000,640),(735,640)]
def cuerpo(c, a, cab, pr, quien):
    c = c.copy(); cuello = poli(CUELLO, FO); falta = crec(cab, 9)
    if quien == 'h':  # detrás del pelo, el cuello del abrigo del esqueleto (es el mismo)
        sirve = (falta > .02) & (crec(cab_e, 9) < .02) & (Y > 440) & (Y < 610) & (ea > .9); c[sirve] = ec[sirve]; falta = np.where(sirve, 0, falta)
    dentro = (falta > .02) & (Y >= 590); c = de_lado(c, np.where(dentro, 1, 0)); c *= 1 - .62 * cv2.GaussianBlur((crec(cab, 5) > .02).astype(np.float32), (0, 0), 9)[..., None] * (1 - np.clip((Y - 640) / 130, 0, 1))[..., None]
    arriba = (falta > .02) & (Y < 600) & (cuello > .5); som = np.array((46, 33, 26) if quien == 'h' else (34, 26, 22), np.float32); c[arriba] = som
    al = np.where(crec(cab, 5) > .02, np.where(Y > 600, 1, cuello), a); al = np.where((Y < 640) & (cuello > .5), 1, al)
    fuera = pr * (Y > 1400); return c, al * (1 - fuera) + a * fuera * faja[quien]
def piernas(c, a, quien):
    m = pier * (1 - fald * (np.abs(X - 865) < 100)); c = tapa(c, crec(faja[quien], 9) * (pier > 0))
    # lo que el abrigo tapa de las botas y del pantalón, prolongado
    zona = poli([(560,1640),(790,1640),(790,1850),(555,1850)], FO) + poli([(938,1640),(1170,1640),(1175,1850),(938,1850)], FO); zona += poli([(630,1400),(700,1400),(700,1700),(600,1700)], FO) + poli([(1030,1400),(1100,1400),(1130,1700),(1030,1700)], FO); zona = np.clip(zona, 0, 1)
    tap = (crec((1 - pier) * (zona > 0), 7) > .02) & (zona > 0); c2 = de_lado(c, tap.astype(np.float32)); c2[tap] = c2[tap] * .8
    return c2, np.maximum(a * m, tap * zona * (1 - fald))
def faldon(c, a):
    m = crec(fald, 5) * (np.abs(X - 865) < 100); c = c.copy(); azul = (c[..., 0] > c[..., 2] + 4) & (fald > .9)
    for y in range(1412, 1760):
        xs = np.where(azul[y])[0]
        if len(xs) < 6: continue
        a0, b0 = xs[0] + 5, xs[-1] - 5; c[y, 740:a0] = c[y, a0:a0 + 5].mean(0) * .8; c[y, b0:1000] = c[y, b0 - 5:b0].mean(0) * .8
    al = a * m; ext = ((X > 740) & (X < 806) | (X > 916) & (X < 1000)) & (Y > 1430) & (Y < 1722 + 6 * np.sin(X * .35) + 5 * np.sin(X * .9)); return c, np.maximum(al * (np.abs(X - 865) < 92), ext)
# --- Los brazos: cada uno aparte por debajo de la axila; el hombro se difumina sobre el del abrigo
LINEA_D = [(1172,560),(1172,728),(1150,822),(1149,957),(1160,985),(1167,1100),(1172,1180),(1190,1240),(1206,1262),(1216,1400),(1232,1500)]; LINEA_I = [(556,560),(552,728),(574,832),(576,957),(568,985),(560,1060),(556,1130),(532,1200),(527,1260),(524,1400),(512,1430),(503,1500)]
der = poli(LINEA_D + [(1500,1500),(1500,560)], FO); izq = poli(LINEA_I + [(200,1500),(200,560)], FO)
def pluma(m, lado): f = np.clip((Y - 610) / 90, 0, 1); f = np.maximum(f, 0); return m * f * f * (3 - 2 * f)

# --- Relieve (en px de la lámina, hacia quien mira)
bola = lambda cx, cy, rx, ry, al: al * np.sqrt(np.clip(1 - ((X - cx) / rx) ** 2 - ((Y - cy) / ry) ** 2, 0, 1)); gau = lambda cx, cy, sx, sy, al: al * np.exp(-((X - cx) / sx) ** 2 - ((Y - cy) / sy) ** 2)
sua = lambda z, s=9: cv2.GaussianBlur(z.astype(np.float32), (0, 0), s)
z_cab = np.where(Y < 335 + .0011 * (X - 865) ** 2 * .9, 150 - .0021 * (X - 865) ** 2, 0); z_cab = np.maximum(z_cab, bola(865, 430, 150, 230, 125)) + gau(865, 438, 24, 38, 38); z_cab = np.maximum(z_cab, bola(865, 600, 135, 190, 140)); 
for x in (767, 965): z_cab = np.maximum(z_cab, bola(x, 740, 48, 190, 160))
z_cab = np.maximum(z_cab, bola(865, 820, 55, 200, 185)); z_cab = np.clip(z_cab, -20, 220)
z_cue = 175 * np.sqrt(np.clip(1 - ((X - 865) / 370) ** 2, 0, 1)) - 30 * np.exp(-((X - 865) / 95) ** 2) * (Y < 1030); z_cue += gau(865, 1105, 210, 70, 28)
def rollo(m): # como un tubo: del borde al centro de la pieza
    d = cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5); return np.sqrt(np.clip(d, 0, 95) / 95) * 95
CAPAS = {}
def capa(n, caja, esc, h, e, z, nx, ny): CAPAS[n] = dict(caja=caja, esc=esc, h=h, e=e, z=sua(z), nx=nx, ny=ny)
ch, ce = cuerpo(hc, ha, cab_h, pier, 'h'), cuerpo(ec, ea, cab_e, pier, 'e')
def sin_brazos(ca):
    c, a = ca; m = np.maximum(der, izq) * (Y > 560)
    hombro = np.clip((104 - np.minimum(np.hypot(X - 1146, Y - 652), np.hypot(X - 582, Y - 652))) / 14, 0, 1); return c, a * (1 - np.where(Y > 640, m * (1 - hombro), 0))
capa('faldon', (738, 1405, 1002, 1765), .8, faldon(hc, ha), faldon(hc, ha), z_cue * 0 - 60, 6, 8)
ph, pe = piernas(hc, ha, 'h'), piernas(ec, ea, 'e'); capa('piernas', (468, 1375, 1262, 2180), .8, ph, pe, rollo(ph[1]) + 20, 22, 22)
capa('cuerpo', (440, 450, 1290, 1860), .8, sin_brazos(ch), sin_brazos(ce), z_cue, 22, 34)
capa('brazo_i', (322, 560, 620, 1500), .8, (hc, ha * pluma(izq, 0)), (ec, ea * pluma(izq, 0)), rollo(ha * izq) + 40, 9, 26)
capa('brazo_d', (1110, 560, 1412, 1500), .8, (hc, ha * pluma(der, 1)), (ec, ea * pluma(der, 1)), rollo(ha * der) + 40, 9, 26)
capa('cabeza', (592, 160, 1140, 1002), 1, (hc, ha * cab_h), (ec, ea * cab_e), z_cab, 20, 30)

# --- Las otras caras (AH-5), llevadas a su sitio con el sombrero y la cara de siempre
C5 = lee(5).astype(np.float32); CARA = (712, 330, 1018, 640)
def lleva(col, fila, ref):
    x0, y0 = 60 + int(col * 597), 60 + fila * 797; t = C5[y0:y0 + 640, x0:x0 + 600]
    # el sombrero manda: su caja en las dos hojas
    m = (t.min(2) < 200); ys, xs = np.where(m[:280]); a = np.array([xs.min(), ys.min(), xs.max()], np.float32); r = (ref.min(2) < 200); ys, xs = np.where(r[:400]); b = np.array([xs.min(), ys.min(), xs.max()], np.float32)
    k = (b[2] - b[0]) / (a[2] - a[0]); M = np.array([[k, 0, b[0] - a[0] * k], [0, k, b[1] - a[1] * k]], np.float32); g = cv2.warpAffine(t, M, (FO[1], FO[0]), borderValue=(255, 255, 255))
    q = lambda i: cv2.cvtColor(i.astype(np.uint8), 6)[170:470, 600:1130]; W = np.eye(2, 3, dtype=np.float32)
    try: _, W = cv2.findTransformECC(q(ref), q(g), W, cv2.MOTION_AFFINE, (3, 80, 1e-5), None, 5)
    except cv2.error as x: print('ECC', col, fila, x)
    T = np.vstack([W, [0, 0, 1]]); S = np.array([[1, 0, 600], [0, 1, 170], [0, 0, 1]], np.float32); W2 = (S @ T @ np.linalg.inv(S))[:2]
    return cv2.warpAffine(g, W2.astype(np.float32), (FO[1], FO[0]), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderValue=(255, 255, 255))
OV = poli([(765,345),(965,345),(975,430),(972,520),(945,590),(905,615),(825,615),(785,590),(758,520),(755,430)], FO, 7); OVE = poli([(758,350),(972,350),(978,440),(966,500),(950,570),(905,608),(825,608),(780,570),(764,500),(752,440)], FO, 6)
G = [[lleva(c, 0, H) for c in (1, 2, 3)], [lleva(c, 1, E) for c in (1, 1, 3)]]
for i in range(3): capa(f'cara{i + 1}', CARA, 1, (G[0][i], OV), (G[1][i], OVE * sin_papel(G[1][i])[1]), z_cab, 11, 11)

# --- El atlas: una hoja de cada, con las piezas en el mismo sitio
SITIO = {'cuerpo': (0, 0), 'cabeza': (690, 0), 'brazo_i': (1250, 0), 'brazo_d': (1500, 0), 'faldon': (1760, 0), 'piernas': (0, 1140), 'cara1': (690, 860), 'cara2': (1010, 860), 'cara3': (1330, 860)}
T = (2048, 1792); hoja = {k: np.zeros((T[1], T[0], 4), np.float32) for k in 'he'}; nor = np.full((T[1], T[0], 3), (255, 128, 128), np.float32); malla = {}
gris = lambda c: cv2.GaussianBlur(cv2.cvtColor(np.clip(c, 0, 255).astype(np.uint8), 6).astype(np.float32), (0, 0), 1.6)
for n, c in CAPAS.items():
    x0, y0, x1, y1 = c['caja']; w, h = round((x1 - x0) * c['esc']), round((y1 - y0) * c['esc']); u, v = SITIO[n]; tam = lambda i: cv2.resize(i[y0:y1, x0:x1], (w, h), interpolation=cv2.INTER_AREA)
    for k in 'he':
        col, al = c[k]; col, al = tam(col), np.clip(tam(al), 0, 1); lleno = cv2.inpaint(np.clip(col, 0, 255).astype(np.uint8), (al < .3).astype(np.uint8), 3, cv2.INPAINT_TELEA) if (al < .3).any() else col  # sin orla
        hoja[k][v:v + h, u:u + w, :3] = np.where(al[..., None] < .3, lleno, col); hoja[k][v:v + h, u:u + w, 3] = al * 255
    zz = c['z'] + .10 * gris(c['h'][0]); gx, gy = cv2.Sobel(zz, 5, 1, 0, scale=1 / 8), cv2.Sobel(zz, 5, 0, 1, scale=1 / 8); N = np.dstack([np.ones_like(gx), gy, -gx]) # b = z, g = y (arriba), r = x
    N /= np.linalg.norm(N, axis=2, keepdims=True); nor[v:v + h, u:u + w] = tam((N * 127 + 128).astype(np.float32))
    nx, ny = c['nx'], c['ny']; gx_, gy_ = np.linspace(x0, x1 - 1, nx + 1), np.linspace(y0, y1 - 1, ny + 1); al = np.maximum(c['h'][1], c['e'][1]); cel = [1 if al[int(gy_[j]):int(gy_[j + 1]) + 1, int(gx_[i]):int(gx_[i + 1]) + 1].max() > .02 else 0 for j in range(ny) for i in range(nx)]
    malla[n] = dict(caja=c['caja'], uv=[u / T[0], v / T[1], w / T[0], h / T[1]], nx=nx, ny=ny, z=[int(c['z'][int(b), int(a)]) for b in gy_ for a in gx_], cel=''.join(map(str, cel)))
from PIL import Image
guarda = lambda n, i, q: Image.fromarray(np.clip(i, 0, 255).astype(np.uint8)[..., [2, 1, 0, 3] if i.shape[2] == 4 else [2, 1, 0]]).save(f'{O}/{n}.webp', quality=q, method=6)
guarda('mar-h', hoja['h'], 84); guarda('mar-e', hoja['e'], 84); guarda('mar-n', nor, 78); json.dump(malla, open(f'{O}/marrajo.json', 'w'), separators=(',', ':'))
guarda('cubierta', cv2.resize(lee(7).astype(np.float32), (2048, 1365), interpolation=cv2.INTER_AREA), 80); guarda('oxido', cv2.resize(lee(6).astype(np.float32)[1240:1850, 1185:1795], (512, 512), interpolation=cv2.INTER_AREA), 78)
j = Image.open(f'{D}/../reino/reino-joya-3.webp').convert('RGBA'); j.thumbnail((160, 160)); j.save(f'{O}/joya.webp', quality=82)
print({f: os.path.getsize(f'{O}/{f}') // 1024 for f in sorted(os.listdir(O))})
