# Relieves de piedra de verdad (Poly Haven, CC0: polyhaven.com), reducidos a lo que usa el Reino: rojo y verde = hacia dónde mira cada punto; azul = juntas y manchas. El color lo ponemos nosotros.
# Uso: python3 tools/reino/relieves.py <carpeta con <nombre>-nor.jpg y -dif.jpg> <dibujos/relieve>. sillar = medieval_blocks_03 · tosca = worn_rock_natural_01 · veta = tree_bark_03 (madera vieja: la veta del barco pirata y la corteza de los troncos del río; de pie, a lo largo de la v). `veta` va a dibujos/barco y dibujos/bosque
import sys, numpy as np, cv2
D, S = sys.argv[1:]; T = 512
for de, a, junta in (('piedra', 'sillar', 1.5), ('tosca', 'tosca', .5), ('veta', 'veta', .9)):
    lee = lambda k: cv2.resize(cv2.imread(f'{D}/{de}-{k}.jpg'), (T, T), interpolation=cv2.INTER_AREA).astype('f4')
    n = lee('nor'); g = lee('dif').mean(2); nx, ny = n[..., 2], n[..., 1]
    borr = lambda m, s: cv2.GaussianBlur(np.tile(m, (3, 3)), (0, 0), s)[T:2 * T, T:2 * T]  # que se siga repitiendo
    hondo = borr(np.hypot(nx - 128, ny - 128), 1.6); z = 150 + (g - borr(g, 40)) * 1.1 - junta * np.clip(hondo - 18, 0, 90)
    cv2.imwrite(f'{S}/{a}.webp', np.dstack([z, ny, nx]).clip(0, 255).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 82 if a != 'veta' else 74])
