# El mantel de la cena cuando ella tira de él: `mantel-b` (la tela suelta, hecha con números) y `cena-m` (la mesa ya sin mantel ni platos, con la propia madera de la lámina). Uso: python3 bahia_mantel.py
import numpy as np, cv2
from PIL import Image
D = __file__.rsplit('/', 1)[0] + '/dibujos/bahia/'; r = np.random.default_rng(7)
# --- la tela: pliegues que salen de donde se la agarra, manchas de sopa y el borde deshilachado
W, H = 720, 520; y, x = np.mgrid[0:H, 0:W].astype(np.float32); u, v = x / W, y / H
borde = lambda t, s: sum(np.sin(t * k + s * k) / k for k in (7, 13, 23, 41)) * .018
arr, aba, izq, der = .10 + .05 * np.sin(u * 9) + borde(u * 9, 1), .90 + .045 * np.sin(u * 14 + 1) + borde(u * 11, 2), .05 + .03 * np.sin(v * 8) + borde(v * 9, 3), .95 + .03 * np.sin(v * 7 + 2) + borde(v * 9, 4)
m = ((v > arr) & (v < aba) & (u > izq) & (u < der)).astype(np.float32); an = np.arctan2(v + .35, u - .46); plie = .5 + .5 * np.sin(an * 31 + 3 * np.sin(v * 5)); pli2 = .5 + .5 * np.sin(an * 13 + v * 4 + 1); luz = .62 + .24 * plie ** 1.4 + .2 * pli2
c = np.stack([236 * luz, 220 * luz, 186 * luz], -1); man = np.zeros((H, W), np.float32)
for _ in range(26): q = r.uniform(.12, .88, 2); a = r.uniform(.012, .05); man = np.maximum(man, r.uniform(.25, .7) * np.clip(1.25 - np.hypot((u - q[0]) * W / H, v - q[1]) / a, 0, 1))
c = c * (1 - man[..., None] * np.array([.18, .32, .52])); tex = cv2.GaussianBlur(r.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1.1); c += tex[..., None] * 7
a = cv2.GaussianBlur(m, (0, 0), 1.2); den = cv2.erode(m, np.ones((7, 7))); tin = np.clip(a - cv2.GaussianBlur(den, (0, 0), 1.2), 0, 1)[..., None]; c = c * (1 - tin * .8) + np.array([48, 34, 26]) * tin * .8
Image.fromarray(np.dstack([np.clip(c, 0, 255), a * 255]).astype(np.uint8)).save(D + 'mantel-b.webp', quality=88, method=6)
# --- la mesa sin mantel: la tabla de la izquierda, seguida; y debajo, la sombra de la lámina
i = np.array(Image.open(D + 'cena-v.webp').convert('RGB')).astype(np.float32); K = i.shape[1] / 1000; q = lambda t: int(round(t * K))
X0, X1, Y0, Y1 = 248, 752, 456, 640; an = q(X1) - q(X0); o = np.zeros((q(Y1) - q(Y0), an, 3), np.float32); yy = np.arange(q(Y0), q(Y1))
tr = i[q(548):q(640), q(66):q(196)]; fila = np.concatenate([tr, tr[:, ::-1]] * 3, 1)[:, :an]; alto = q(548) - q(Y0); b = i[q(548):q(576), q(66):q(196)]; b = np.concatenate([b, b[:, ::-1]] * 3, 1)[:, :an]; arriba = cv2.resize(np.concatenate([b[::-1], b], 0), (an, alto), interpolation=cv2.INTER_AREA)
o[:alto] = arriba * np.linspace(.8, 1, alto)[:, None, None]; o[alto:] = fila[:len(yy) - alto]; xs = np.arange(an) / K + X0
al = np.clip((xs - X0) / 10, 0, 1) * np.clip((X1 - xs) / 10, 0, 1); sube = np.where((xs > 436) & (xs < 624), Y0, 486); al = al[None] * np.clip((yy[:, None] / K - cv2.GaussianBlur(sube.astype(np.float32)[None], (0, 0), 3)) / 7, 0, 1) * np.clip((Y1 - yy / K) / 9, 0, 1)[:, None]
Image.fromarray(np.dstack([np.clip(o, 0, 255), al * 255]).astype(np.uint8)).save(D + 'cena-m.webp', quality=86, method=6); print(X0, X1, Y0, Y1)
# --- y lo que asomaba por encima de la mesa y ya no está: el vapor de la sopa y la llama de la vela, borrados de la lámina de esqueletos (`cena-m2`, sitio 486…580 × 424…458)
h = np.array(Image.open(D + 'cena-h.webp').convert('RGB')); A0, A1, B0, B1 = 470, 590, 415, 458; t = h[q(B0):q(B1), q(A0):q(A1)].copy(); Y, X = np.mgrid[0:t.shape[0], 0:t.shape[1]]; X = X / K + A0; Y = Y / K + B0
va = (X > 487) & (X < 508) & (Y > 427); li = q(A0); tr = t[:, q(509) - li:q(513) - li]; t[va] = np.repeat(np.median(tr, 1, keepdims=True), t.shape[1], 1).astype(np.uint8)[va]
fu = ((X - 564) / 17) ** 2 + ((Y - 455) / 21) ** 2 < 1; t[fu] = np.repeat(np.median(t[:, q(545) - li:q(550) - li], 1, keepdims=True), t.shape[1], 1).astype(np.uint8)[fu]
al = cv2.GaussianBlur((va | fu).astype(np.float32), (0, 0), 2.2) ** .7; Image.fromarray(np.dstack([t, np.clip(al * 255, 0, 255)]).astype(np.uint8)).save(D + 'cena-m2.webp', quality=90, method=6)
