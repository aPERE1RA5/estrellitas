# Uso: python3 tools/reino/barco_trozos.py <salida>, desde la raíz.
# Trozos de la lámina de perfil para que Gemini los repinte con más detalle. Se guarda dónde cae cada uno (vistas-barco.json).
import re, sys, json, cv2, numpy as np
src = open('tools/reino/barco_dib.py').read(); src = src[:src.index("c = cor(per, 280")] ; sal0 = sys.argv[1]
sys.argv = ['x', 'fotos-privadas/reino-bosque', 'fotos-privadas/reino-bahia', sal0]; exec(src)
V = {'14-barco-proa': (200, 580, 680, 900, 2400, 1600), '15-barco-centro': (640, 590, 1120, 910, 2400, 1600), '16-barco-popa-lado': (900, 530, 1400, 905, 2400, 1800)}
def nitido(i): return np.clip(i + .7 * (i - cv2.GaussianBlur(i, (0, 0), 2.2)), 0, 1)
for n, v in V.items(): cv2.imwrite(f'{sal0}/{n}.jpg', nitido(cor(per, *v)) * 255, [1, 92])
W, H = 1600, 2400; t = cv2.imread('tools/reino/dibujos/barco/popa.webp', -1).astype('f4') / 255; a = t[..., 3:]; t = t[..., :3] * a + 1 - a # 230 x 460 u -> 5 px por unidad, con margen
im = np.ones((H, W, 3), 'f4'); g = cv2.resize(t, (1150, 2300), interpolation=cv2.INTER_CUBIC); im[50:2350, 225:1375] = g; cv2.imwrite(f'{sal0}/17-barco-popa-detras.jpg', nitido(im) * 255, [1, 92]); V['17-barco-popa-detras'] = (-160, 490, 160, 970, W, H)
json.dump(V, open(f'{sal0}/vistas-barco.json', 'w'))
