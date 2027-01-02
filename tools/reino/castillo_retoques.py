# Retoques del castillo, después de castillo.py: la bola de piedra sin papel, Marrajo con su ancla (Gemini le puso un garfio). Uso: python3 castillo_retoques.py
import cv2, numpy as np
D = 'dibujos/castillo/'; lee = lambda f: cv2.imread(f, -1); g = lambda n, im: cv2.imwrite(f'{D}{n}.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 80])
b = lee('dibujos/palacio/bola.webp')[:, :, :3]; h, w = b.shape[:2]; yy, xx = np.mgrid[:h, :w]; r = np.hypot(xx - w / 2, yy - h / 2) / (w / 2); a = np.clip((0.985 - r) * 60, 0, 1) * 255; im = cv2.resize(np.dstack([b, a]).astype(np.uint8), (340, 340), interpolation=cv2.INTER_AREA); g('bola-p', im)
c = lee(D + 'b-capitan.webp'); h, w = c.shape[:2]
if c[int(.15 * h):int(.2 * h), int(.93 * w):, 3].max() > 0:
    c[:int(.236 * h), int(.86 * w):, 3] = 0; an = lee('dibujos/bahia/ancla.webp'); H = int(.30 * h); an = cv2.resize(an, (int(an.shape[1] * H / an.shape[0]), H), interpolation=cv2.INTER_AREA); H, W = an.shape[:2]; L = np.zeros((h, w + W // 2, 4), np.float32); L[:, :w] = c; x, y = int(.90 * w) - W // 2, int(.245 * h); z = L[y:y + H, x:x + W]; k = an[:, :z.shape[1], 3:] / 255.; z[:, :, :3] = an[:, :z.shape[1], :3] * k + z[:, :, :3] * (1 - k); z[:, :, 3:] = np.maximum(z[:, :, 3:], k * 255); cols = np.where(L[:, :, 3].max(0) > 8)[0]; g('b-capitan', L[:, cols[0]:cols[-1] + 1].astype(np.uint8))
# La piedra del puente y del pozo: las losas de t-suelo sin la alfombra, que se repiten
t = lee('dibujos/castillo/t-suelo.webp')[:, :, :3]; h, w = t.shape[:2]; d = t[:, int(.725 * w):int(.99 * w)]; i = t[:, int(.01 * w):int(.335 * w)]; n = 24; a = np.linspace(0, 1, n)[None, :, None]
def une(p, q): return np.hstack([p[:, :-n], (p[:, -n:] * (1 - a) + q[:, :n] * a), q[:, n:]])
p = une(une(d.astype(np.float32), i.astype(np.float32)), d.astype(np.float32)); W = d.shape[1] + i.shape[1] - 2 * n; p = p[:, d.shape[1] // 2:d.shape[1] // 2 + W]
g('t-piedra', cv2.resize(np.clip(p, 0, 255).astype(np.uint8), (512, 512), interpolation=cv2.INTER_AREA))
