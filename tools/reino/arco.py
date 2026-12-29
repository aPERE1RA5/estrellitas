"""Separa las lanzas del arco de las armaduras del Palacio, para que las puedan bajar: `arco-sin` (el arco sin ellas), `arco-lanza` (una, derecha) y `arco-mano` (los puños que van por delante, en el mismo marco).
Uso: python3 tools/reino/arco.py <dibujos/palacio>"""
import sys, cv2, numpy as np
from PIL import Image, ImageDraw
D = sys.argv[1]; a = np.array(Image.open(f'{D}/arco.webp').convert('RGBA')); H, W = a.shape[:2]
def masc(ps, b=0.7):
    m = Image.new('L', (W * 4, H * 4)); d = ImageDraw.Draw(m)
    for p in ps: d.polygon([(x * 4, y * 4) for x, y in p], fill=255)
    return cv2.GaussianBlur(np.array(m.resize((W, H), Image.LANCZOS)), (0, 0), b).astype(float) / 255
espejo = lambda p: [(W - x, y) for x, y in p]
Z = lambda p: [(240 + x / 4, y / 4) for x, y in p]
# la lanza de la armadura de la derecha (en el cruce es la que va por delante); la otra es su espejo
PUNTA, PIE = np.array([251., 1.]), np.array([681., 762.]); u = (PUNTA - PIE) / np.linalg.norm(PUNTA - PIE); n = np.array([-u[1], u[0]])
CABEZA = Z([(35, 0), (70, 15), (272, 295), (268, 350), (285, 395), (385, 372), (412, 388), (330, 468), (378, 535), (370, 560), (330, 575), (268, 492), (160, 548), (148, 532), (232, 455), (255, 440), (222, 368), (165, 350)])
PALO = [tuple(PIE + n * 8.5 - u * 6), tuple(np.array([332., 138.]) + n * 7), tuple(np.array([332., 138.]) - n * 7), tuple(PIE - n * 8.5 - u * 6)]
MANO = [(168, 424), (178, 415), (200, 412), (208, 424), (208, 446), (197, 457), (180, 457), (170, 446)]; ATRAS = [(104, 527), (116, 517), (140, 520), (151, 532), (147, 554), (128, 564), (108, 552)]
lanza = masc([CABEZA, PALO]); puños = masc([MANO, espejo(MANO), ATRAS, espejo(ATRAS)])
# el arco sin lanzas
q = cv2.dilate((np.maximum(lanza, lanza[:, ::-1]) > 0.1).astype('uint8'), np.ones((7, 7))) * (puños < 0.5)
sin = np.dstack([cv2.inpaint(a[..., :3], (q * 255).astype('uint8'), 5, cv2.INPAINT_TELEA), a[..., 3]])
FUERA = [(270, 112), (285, 104), (300, 97), (320, 91), (343.5, 88), (367, 91), (387, 97), (402, 104), (417, 112), (417, 199), (270, 199)]
hay = masc([FUERA, [(46, 455), (186, 345), (190, 440), (204, 470), (204, 560), (204, 700), (46, 700)], espejo([(46, 455), (186, 345), (190, 440), (204, 470), (204, 560), (204, 700), (46, 700)]), [(46, 690), (204, 690), (204, 800), (46, 800)], espejo([(46, 690), (204, 690), (204, 800), (46, 800)])])
sin[..., 3] = np.where(q > 0, 255 * hay, sin[..., 3]).astype('uint8')
Image.fromarray(sin).save(f'{D}/arco-sin.webp', 'WEBP', quality=88, method=6)
m = a.copy(); m[..., 3] = (m[..., 3] * masc([MANO, espejo(MANO)])).astype('uint8'); Image.fromarray(m).save(f'{D}/arco-mano.webp', 'WEBP', quality=88, method=6)
# la lanza, derecha y con la madera seguida por dentro de los puños
largo, an = np.linalg.norm(PUNTA - PIE), 80; T = np.float32([[*(n * -1), 0], [*u, 0]]); M = np.zeros((2, 3)); ej = -n if n[0] < 0 else n
M[0, :2] = ej; M[1, :2] = -u; M[:, 2] = -M[:, :2] @ PUNTA + [an / 2, 4]
l = a.astype(np.float32); l[..., 3] *= lanza; l[..., :3] *= l[..., 3:] / 255; l = cv2.warpAffine(l, M, (an, int(largo) + 12), flags=cv2.INTER_CUBIC); l[..., :3] /= np.maximum(l[..., 3:], 1) / 255; l = np.clip(l, 0, 255)
y = lambda p: int((M @ [*p, 1])[1])
for p in ((W - 188, 436), (W - 128, 541)): c = y(p); l[c - 34:c + 34] = l[c - 104:c - 36][::-1]
q2 = np.abs(np.arange(an) - an / 2 + 0.5); l[y((332, 140)):, :, 3] *= np.clip(8.2 - q2, 0, 1)[None]
agarre = y((W - 190, 435)) / l.shape[0]; Image.fromarray(l.astype('uint8')).save(f'{D}/arco-lanza.webp', 'WEBP', quality=90, method=6)
print('lanza', l.shape, 'el puño, desde abajo:', round(1 - agarre, 3), 'inclinación', round(float(np.degrees(np.arctan2(-u[0], -u[1]))), 1))
