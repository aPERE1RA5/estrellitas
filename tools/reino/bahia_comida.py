# Saca de la tabla del comedor (pan.webp) una rebanada y un trozo de queso sueltos, para repartirlos en la cena.
import numpy as np, cv2, os
D = os.path.join(os.path.dirname(__file__), 'dibujos/bahia/'); m = cv2.imread(D + 'pan.webp', cv2.IMREAD_UNCHANGED); h, w = m.shape[:2]; k = w / 595
P = {'rebanada': [(199, 218), (206, 205), (240, 186), (280, 163), (320, 143), (350, 134), (370, 138), (381, 152), (384, 170), (381, 186), (370, 200), (345, 211), (326, 220), (318, 234), (290, 248), (255, 257), (222, 254), (203, 240)],
     'queso': [(345, 60), (352, 52), (384, 44), (388, 28), (420, 2), (450, 6), (490, 22), (508, 36), (513, 60), (511, 100), (503, 134), (470, 143), (430, 149), (384, 154), (356, 131), (349, 100)]}
for n, p in P.items():
    a = np.zeros((h * 4, w * 4), np.uint8); q = (np.array(p, float) * k * 4).astype(np.int32)[:, None]; cv2.fillPoly(a, [q], 255); a = cv2.GaussianBlur(a, (0, 0), 5); a = cv2.threshold(a, 127, 255, 0)[1]; a = cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA)
    o = m.copy(); o[..., 3] = np.minimum(o[..., 3], a); x, y, b, c = cv2.boundingRect((a > 0).astype(np.uint8)); o = o[y:y + c, x:x + b]; cv2.imwrite(D + n + '.webp', o, [cv2.IMWRITE_WEBP_QUALITY, 90]); print(n, o.shape)
