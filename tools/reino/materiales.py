# Los materiales de la ciudad (AK-11…15) y la hoja de puertas y ventanas (AK-16), listos para la gráfica.
# Uso: python3 tools/reino/materiales.py <hojas> <dibujos/ciudad>
import sys, numpy as np, cv2
D, S = sys.argv[1:]; T = 1024
def cose(a, n=14):
    """Las láminas ya casi casan solas: lo poco que se diferencian los dos bordes se reparte entre las últimas líneas, sin recortar (si se recorta, las tejas dejan de coincidir con su relieve)."""
    for eje in (0, 1):
        a = a if eje == 0 else a.transpose(1, 0, 2); a = a.copy(); d = (a[0] - a[-1]) / 2; k = (.5 + .5 * np.cos(np.arange(n) / n * np.pi))[:, None, None]; a[:n] -= d * k; a[-n:] += d * k[::-1]; a = a if eje == 0 else a.transpose(1, 0, 2)
    return a
for n, nom in ((11, 'muro'), (12, 'cal'), (13, 'teja'), (14, 'losa'), (15, 'coral')):
    a = cv2.imread(f'{D}/AK-{n}.jpg').astype('f4'); a = cose(a); a = cv2.resize(a, (T, T), interpolation=cv2.INTER_AREA)
    l = a.mean(2); g = np.tile(l, (3, 3)); g = cv2.GaussianBlur(cv2.resize(g, (384, 384)), (0, 0), 26); g = cv2.resize(g, (3 * T, 3 * T))[T:2 * T, T:2 * T]; a *= (1 + (l.mean() / g - 1) * .7)[..., None]  # nada más claro en un lado que en otro
    cv2.imwrite(f'{S}/{nom}.webp', a.clip(0, 255).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 80])
a = cv2.resize(cv2.imread(f'{D}/AK-16.jpg'), (1536, 1024), interpolation=cv2.INTER_AREA).astype('f4'); b = a.min(2); lim = np.full(b.shape, 236.); lim[755:925, 590:950] = 214; fondo = (b > lim).astype('u1'); n, et, st, _ = cv2.connectedComponentsWithStats(fondo, connectivity=4); m = np.zeros(b.shape, 'f4')
borde = {et[0, 0], et[0, -1], et[-1, 0], et[-1, -1]}
for i in range(1, n):  # el blanco de fuera, y los huecos del balcón, el farol, la campana y el cartel; los brillos de los cristales no
    x, y, w, h, A = st[i]
    if i in borde or (A > 14 and y > 735 and not (150 < x < 240 and 780 < y < 880)): m[et == i] = 1
al = 1 - cv2.GaussianBlur(m, (0, 0), .7); al = np.clip((al - .35) / .5, 0, 1)
k = cv2.erode(1 - m, np.ones((3, 3))); s = np.dstack([cv2.GaussianBlur(a[..., i] * k, (0, 0), 3) for i in range(3)]) / np.maximum(cv2.GaussianBlur(k, (0, 0), 3), 1e-3)[..., None]; c = np.where((k > 0)[..., None], a, s)  # sin cerco blanco
cv2.imwrite(f'{S}/hoja.webp', np.dstack([c, al * 255]).clip(0, 255).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 86])
