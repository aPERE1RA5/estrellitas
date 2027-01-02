# 🪜 Las piedras de la escalera rota, sacadas de la AS-20 y enderezadas: por cada clase (normal, con musgo, agrietada), la cara de arriba, el frente y el lado. Uso: peldanos.py <hojas> <dibujos/nubes>
import sys, cv2, numpy as np
H, O = sys.argv[1:3]; im = cv2.imread(f'{H}/AS-20.jpg'); L = 1024; S = np.full((L, L, 3), (60, 70, 82), np.uint8)
# los hierros y su sombra, fuera de la primera
m = np.zeros(im.shape[:2], np.uint8)
for P in ([(68, 300), (80, 235), (150, 225), (140, 285), (120, 312)], [(436, 412), (440, 350), (500, 325), (512, 380), (498, 412)], [(130, 240), (190, 130), (215, 150), (160, 250)]): cv2.fillPoly(m, [np.int32(P) + (60, 240)], 255)
base = cv2.inpaint(im, m, 9, cv2.INPAINT_TELEA); g = cv2.GaussianBlur(np.random.default_rng(1).normal(0, 9, im.shape[:2]).astype(np.float32), (0, 0), 1.2) * 3; base = np.clip(base + (g * (m > 0))[..., None], 0, 255).astype(np.uint8)
def cara(z, q, d, w, h): M = cv2.getPerspectiveTransform(np.float32(q) + np.float32(d), np.float32([(0, 0), (w, 0), (w, h), (0, h)])); return cv2.warpPerspective(z, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
def sinpapel(t): # el papel que asoma por los huecos, oscuro como la tierra
    b = cv2.dilate(((t.min(2) > 226) & (np.ptp(t.astype(int), 2) < 12)).astype(np.uint8), np.ones((5, 5))); t = t.copy(); b = cv2.GaussianBlur(b.astype(np.float32), (0, 0), 1.5)[..., None]; return (t * (1 - b) + np.float32([38, 44, 52]) * b).astype(np.uint8)
# arriba: izquierda-fondo, derecha-fondo, derecha-delante, izquierda-delante · frente · lado
C = [(base, (60, 240), [(152, 264), (543, 384), (460, 432), (50, 308)], [(48, 312), (459, 440), (458, 514), (48, 382)], [(464, 440), (552, 382), (550, 455), (464, 512)]),
     (im, (880, 240), [(945 - 760, 62), (1456 - 760, 210), (1298 - 760, 306), (796 - 760, 144)], [(794 - 760, 150), (1298 - 760, 316), (1296 - 760, 412), (796 - 760, 222)], [(1304 - 760, 314), (1466 - 760, 214), (1466 - 760, 298), (1304 - 760, 410)]),
     (im, (1700, 240), [(196, 620 - 560), (704, 768 - 560), (553, 876 - 560), (38, 700 - 560)], [(36, 708 - 560), (553, 886 - 560), (553, 972 - 560), (36, 782 - 560)], [(560, 884 - 560), (708, 776 - 560), (708, 872 - 560), (560, 970 - 560)])]
for i, (z, d, a, f, l) in enumerate(C):
    y = i * 341; S[y:y + 236, :760] = sinpapel(cara(z, a, d, 760, 236)); S[y + 240:y + 340, :760] = sinpapel(cara(z, f, d, 760, 100)); S[y:y + 340, 764:] = cv2.resize(sinpapel(cara(z, l, d, 260, 110)), (260, 340), interpolation=cv2.INTER_CUBIC)
def tapa(x0, x1, de, f=14): # los rincones de las argollas, con piedra limpia de la del medio
    w = x1 - x0; t = S[4:236, de:de + w][:, ::-1].astype(np.float32); m = np.minimum(np.clip(np.arange(w) / f if x0 else np.ones(w), 0, 1), np.clip((w - np.arange(w)) / f if x1 < 760 else np.ones(w), 0, 1))[None, :, None]; S[4:236, x0:x1] = S[4:236, x0:x1] * (1 - m) + t * m
tapa(0, 174, 340); tapa(640, 760, 215)
cv2.imwrite(f'{O}/losas.webp', S, [cv2.IMWRITE_WEBP_QUALITY, 86]); print('losas', S.shape)
