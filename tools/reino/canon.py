"""El cañón, la mecha, el humo y las velas (Bahía Pirata): hojas AJ-43, 47, 48 y 49, y las tablas (AJ-33).
Uso: canon.py <hojas> <salida> <salida de ella>. Lo de ella (AJ-21), nunca al repositorio."""
import sys, os, cv2, numpy as np
D, O, P = sys.argv[1:4]; os.makedirs(O, exist_ok=True); os.makedirs(P, exist_ok=True)
lee = lambda n: cv2.imread(f'{D}/{n}.jpg')
def sin_papel(im, hueco=70):
    """Quita el blanco de fuera y los huecos cerrados grandes (entre ruedas, anillas, cuerdas)."""
    claro = (im.min(2) > 234).astype(np.uint8); n, et, st, _ = cv2.connectedComponentsWithStats(claro, connectivity=4)
    fuera = np.zeros(claro.shape, bool); borde = np.unique(np.r_[et[0], et[-1], et[:, 0], et[:, -1]])
    vale = st[:, 4] > hueco; vale[0] = False; vale[borde[borde > 0]] = True; fuera = vale[et]
    cerca = cv2.dilate(fuera.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    a = np.ones(claro.shape, np.float32); a[cerca] = np.clip((250 - im.min(2)[cerca].astype(np.float32)) / 140, 0, 1); a[fuera] = 0
    f = im.astype(np.float32); f = np.where(cerca[..., None], (f - 255 * (1 - a[..., None])) / np.maximum(a[..., None], .15), f)
    return np.dstack([np.clip(f, 0, 255), a * 255])
def solo(rgba, minimo=60):
    """Deja solo las piezas grandes (fuera motas) y ajusta la caja."""
    n, et, st, _ = cv2.connectedComponentsWithStats((rgba[..., 3] > 40).astype(np.uint8)); ok = st[:, 4] > minimo; ok[0] = False
    rgba = rgba.copy(); rgba[..., 3] *= cv2.dilate(ok[et].astype(np.uint8), np.ones((3, 3), np.uint8)); ys, xs = np.where(rgba[..., 3] > 25)
    return rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
def guarda(n, r, alto=None, ancho=None, q=84, dir=O):
    h, w = r.shape[:2]; k = (alto / h) if alto else (ancho / w) if ancho else 1
    if r.shape[2] == 4: a = r[..., 3:] / 255; r = np.dstack([r[..., :3] * a, r[..., 3]])
    if k < 1: r = cv2.resize(r.astype(np.float32), (round(w * k), round(h * k)), interpolation=cv2.INTER_AREA)
    if r.shape[2] == 4: a = np.maximum(r[..., 3:] / 255, .004); r = np.dstack([np.clip(r[..., :3] / a, 0, 255), r[..., 3]])
    cv2.imwrite(f'{dir}/{n}.webp', np.clip(r, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, r.shape[1], r.shape[0])
def caja(im, b, base=2000): k = im.shape[1] / base; return im[round(b[1] * k):round(b[3] * k), round(b[0] * k):round(b[2] * k)]

c = lee('AJ-43'); guarda('canon', solo(sin_papel(caja(c, (60, 480, 585, 1050)))), alto=560)
h = lee('AJ-47')
r = sin_papel(caja(h, (0, 120, 480, 425))); k = h.shape[1] / 2000; guarda('rail', r[:, round(46 * k):round(456 * k)], ancho=360)
for n, b, al in (('tope', (520, 85, 985, 455), 260), ('rueda', (1055, 55, 1445, 445), 200), ('polea', (1635, 25, 1865, 475), 260), ('farol', (640, 530, 860, 975), 300), ('mecha', (1195, 530, 1305, 980), 300), ('placa', (50, 1120, 450, 1380), 150), ('bola', (545, 1105, 955, 1430), 260), ('mancha', (1590, 1050, 1895, 1465), 360), ('salpica', (1035, 1040, 1455, 1465), 320)):
    guarda(n, solo(sin_papel(caja(h, b), 900 if n == 'farol' else 70), 12 if n in ('bola', 'mancha', 'salpica') else 200), alto=al)
r = sin_papel(caja(h, (1715, 640, 1785, 930))); guarda('quemada', solo(r, 400), alto=200)
guarda('cuerda', solo(sin_papel(caja(h, (105, 705, 405, 800))), 400), alto=48)
# Fuego y humo: vienen sobre negro, así que el color ya está multiplicado por su transparencia
f = lee('AJ-48').astype(np.float32); f = cv2.resize(f, (1024, 768), interpolation=cv2.INTER_AREA); f = np.maximum(f - 5, 0) * 255 / 250
m = f.max(2) / 255; a = np.clip(m * 1.9, 0, 1); a = np.maximum(a, cv2.GaussianBlur(a, (0, 0), 3) * (m > .10)); a[:256] = m[:256]  # la fila de chispas, casi sin cuerpo
c = f / np.maximum(a[..., None], .02); r = np.dstack([np.clip(c, 0, 255), a * 255]); cv2.imwrite(f'{O}/fuego.webp', r.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
# Las velas
v = lee('AJ-49'); guarda('verga-llena', solo(sin_papel(caja(v, (60, 75, 985, 415)))), ancho=900); guarda('verga', solo(sin_papel(caja(v, (1025, 75, 1935, 360)))), ancho=900)
k = v.shape[1] / 2000; s = sin_papel(v, 120)
W, H = 1024, 600; X, Y = np.meshgrid(np.linspace(0, 1, W, dtype=np.float32), np.linspace(0, 1, H, dtype=np.float32))
xs = np.array([128, 222, 320, 420, 520, 625, 720, 820, 922]) ; ys = np.array([538, 566, 577, 583, 586, 584, 575, 566, 538])  # el borde de arriba, medido
arriba = np.interp(128 + 794 * X, xs, ys); izq = 133 + 12 * np.sin(np.pi * Y); der = 919 - 14 * np.sin(np.pi * Y)
mx = (izq + (der - izq) * X) * k; my = (arriba + 3 + (1032 - arriba) * Y) * k
al = cv2.remap(s[..., 3].astype(np.float32), mx.astype(np.float32), my.astype(np.float32), cv2.INTER_AREA); co = cv2.remap(v, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_AREA).astype(np.float32)
claro = al < 200; claro |= (co.min(2) > 150) & (Y > .05); co = cv2.inpaint(np.clip(co, 0, 255).astype(np.uint8), cv2.dilate(claro.astype(np.uint8), np.ones((5, 5), np.uint8)), 5, cv2.INPAINT_TELEA)
al[:14] = 255; al[:, :8] = np.where(Y[:, :8] < .9, 255, al[:, :8]); al[:, -8:] = np.where(Y[:, -8:] < .9, 255, al[:, -8:])
cv2.imwrite(f'{O}/vela.webp', np.dstack([co, al]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])
# Las tablas, puestas a lo largo: once, una por calle
t = lee('AJ-33'); u = t.shape[0] / 12; t = cv2.rotate(t[:round(u * 11)], cv2.ROTATE_90_CLOCKWISE); cv2.imwrite(f'{O}/tablas.webp', cv2.resize(t, (1024, 1024), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 80])
# Marrajo de cuerpo entero (de momento, plano: en la zona irá el que ya se mueve por piezas)
guarda('marrajo', solo(sin_papel(lee('AH-2')), 2000), alto=1000)
e = lee('AJ-21')
guarda('empuja', solo(sin_papel(caja(e, (875, 620, 1270, 1100)), 9e9)), alto=460, dir=P); guarda('tapa', solo(sin_papel(caja(e, (1270, 640, 1570, 1100)), 9e9)), alto=460, dir=P)
