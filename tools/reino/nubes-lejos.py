# ☁️ Junta los dos retratos de la escalera (sobre negro y sobre blanco) en `escal-l`, con transparencia y cada vez más azul hacia lo lejos. Uso: nubes-lejos.py <retrato sin extensión> <dibujos/nubes>
import sys, cv2, numpy as np
R, O = sys.argv[1:3]; n, b = (cv2.imread(f'{R}-{k}.png').astype(np.float32) / 255 for k in 'nb'); a = np.clip(1 - (b - n).mean(2), 0, 1); c = n / np.maximum(a, 0.02)[..., None]
ys, xs = np.where(a > 0.05); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; c, a = c[y0:y1, x0:x1], a[y0:y1, x0:x1]; h, w = a.shape
t = np.clip((np.arange(w) / w - 0.35) / 0.65, 0, 1)[None, :, None] * 0.55; lum = c.max(2, keepdims=True); luz = np.clip((lum - 0.7) * 3, 0, 1) * (c[..., 2:3] > c[..., 0:1] * 1.35); c = np.clip(c * 1.28, 0, 1); c = c * (1 - t * (1 - 0.6 * luz)) + np.float32([0.60, 0.44, 0.38]) * t * (1 - 0.6 * luz)
a = a * np.clip((w - np.arange(w)) / 60, 0, 1)[None]; im = np.dstack([c, a]); k = 1040 / w; im = cv2.resize(im, (1040, round(h * k)), interpolation=cv2.INTER_AREA); cv2.imwrite(f'{O}/escal-l.webp', (np.clip(im, 0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82]); print('escal-l', im.shape, 'recorte', x0, y0, x1, y1)
