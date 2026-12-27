# Dos dibujos sacados de los que ya hay: el montoncito de arena que sujeta las cosas de la playa y el espejo de mano (el mismo de pie, sin su soporte).
# Uso: python3 tools/reino/bahia_notas.py   (una sola vez, después de bahia.py y bahia_arreglos.py: parte de sus dibujos)
import os
import cv2, numpy as np
D = os.path.join(os.path.dirname(__file__), 'dibujos/bahia/')
lee = lambda n: cv2.imread(D + n, cv2.IMREAD_UNCHANGED)
def guarda(n, im, q=88): cv2.imwrite(D + n, im, [cv2.IMWRITE_WEBP_QUALITY, q])

# --- la arena: un trozo de la textura con forma de duna baja, clara arriba y fundida por abajo con el suelo
a = lee('arena.webp')[:, :, :3]; h, w = 150, 520; H, W = a.shape[:2]
t = cv2.resize(a[H // 2 - 200:H // 2 + 200, W // 2 - 260:W // 2 + 260], (w, h), interpolation=cv2.INTER_AREA).astype(np.float32)
x = np.linspace(-1, 1, w)[None, :]; y = np.linspace(1, 0, h)[:, None]; r = np.random.default_rng(4)
borde = np.cos(np.clip(x, -1, 1) * np.pi / 2) ** .8 * (.74 + .1 * np.sin(x * 5 + 1) + .05 * np.sin(x * 13))
alto = np.clip((borde - y) / .1, 0, 1); pie = np.clip(y / .42, 0, 1); lado = np.clip((1 - np.abs(x)) / .22, 0, 1)
luz = 1.0 + .13 * np.clip(1 - (borde - y) / .3, 0, 1) - .1 * np.clip(x, 0, 1) * np.clip((borde - y) / .5, 0, 1)
t = np.clip(t * luz[..., None] if luz.ndim == 2 else t * luz, 0, 255)
grano = r.random((h, w)) < .012; t[grano] *= .72
al = (alto * (pie * pie * (3 - 2 * pie)) * lado * 255)
guarda('duna.webp', np.dstack([t, np.broadcast_to(al, (h, w))]).astype(np.uint8))

# --- el espejo: solo el marco dorado con su luna
e = lee('espejo.webp'); print('espejo', e.shape)
hh, ww = e.shape[:2]; m = np.zeros((hh, ww), np.uint8)
P = (np.array([[133, 0], [180, 26], [236, 52], [239, 95], [236, 130], [241, 190], [247, 260], [255, 330], [264, 380], [264, 408], [185, 436], [85, 436], [72, 402], [70, 330], [65, 250], [61, 200], [56, 155], [40, 98], [34, 62], [82, 34]]) / 1.35).astype(np.int32)
cv2.fillPoly(m, [P], 255, cv2.LINE_AA); e[:, :, 3] = np.minimum(e[:, :, 3], m); ys, xs = np.where(e[:, :, 3] > 20)
guarda('espejo-m.webp', e[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 92)

# --- la arena pintada al pie de cada cosa era más clara que la de la playa y acababa en un borde blanco: por eso parecían pegatinas. Se pasa al color del suelo y se funde
suelo = a.reshape(-1, 3).mean(0) * 1.0
for n in 'anclote barca-v roca resto charca totem hoguera pal-rota pal-baja picacho mata helecho arbol palmera cocotero pal-incl pal-tres'.split():
    im = lee(n + '.webp').astype(np.float32); H, W = im.shape[:2]; b, g, r_, al = im[..., 0], im[..., 1], im[..., 2], im[..., 3]
    mx = im[..., :3].max(2); mn = im[..., :3].min(2); sat = (mx - mn) / np.maximum(mx, 1); fila = np.arange(H)[:, None] / H
    arena = (mx > 165) & (r_ >= g - 3) & (g >= b - 3) & (sat < .5) & (al > 8) & (fila > {'roca': .86, 'resto': .84}.get(n, .35 if W > H * 1.2 else .8))
    fuera = cv2.dilate((al < 20).astype(np.uint8), np.ones((5, 5), np.uint8)); fuera[-3:] = 1; fuera[H // 2:, :3] = 1; fuera[H // 2:, -3:] = 1
    ar = cv2.morphologyEx(arena.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); k, lab = cv2.connectedComponents(ar); toca = np.unique(lab[(fuera > 0) & (ar > 0)]); ar = np.isin(lab, toca[toca > 0]).astype(np.uint8)
    if ar.sum() < 60: continue
    med = np.median(im[..., :3][(ar > 0) & (mx < 246)], 0); d = cv2.distanceTransform(1 - fuera, cv2.DIST_L2, 5); f = np.clip(d / (H * .055), 0, 1); f = f * f * (3 - 2 * f); s = cv2.GaussianBlur(ar.astype(np.float32), (0, 0), 1.2)
    # solo cambia el tono; el grano y las sombras del dibujo se quedan
    im[..., :3] = im[..., :3] * (1 - s[..., None]) + np.clip(np.minimum(im[..., :3], med * 1.06) * suelo / med, 0, 255) * s[..., None]; im[..., 3] = al * (1 - s * (1 - f)); guarda(n + '.webp', im.astype(np.uint8), 88); print(n, end=' ')
