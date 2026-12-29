"""Vuelve dorados los zapatos lila de la princesa. Uso: python3 zapatitos.py <carpeta de ella> <salida> [nombres…]
El vestido es del mismo color, así que se distingue por formas: la mancha lila más grande es el vestido (y las mangas, que quedan arriba); los zapatos son las manchas sueltas que quedan por debajo de media figura.
Las dos carpetas son privadas: nunca van al repositorio."""
import sys, os, glob
import numpy as np, cv2
from PIL import Image

TODO = {'ella-pierna': 0.0, 'ella-suela': 0.0}  # piezas sueltas: todo lo lila es zapato
# Donde el zapato toca el vestido o hay más lila cerca: en qué cajas está cada zapato (en tantos por uno del dibujo)
_LADOS = [(0, .82, .1, 1), (.1, .865, .21, 1), (.9, .82, 1, 1), (.79, .865, .9, 1)]
CAJAS = {'ella-tobogan': [(.71, .58, .8, .71), (.83, .59, .93, .7)], 'ella-vuela': [(.4, .85, .51, 1), (.57, .84, .68, 1)], 'ella-estrella-mar': _LADOS, 'ella-monta-f': [(0, .84, .2, 1), (.8, .84, 1, 1)], 'ella-pez': _LADOS, 'ella-monta': [(0, .87, .2, 1), (.8, .87, 1, 1)],
  'ella-barril-pies': [(.29, .87, .72, 1)], 'ella-barril-tumba': [(.88, .35, 1, .62), (.84, .73, 1, .97)], 'ella-agacha': [(.38, .905, .68, 1), (.68, .88, .84, .97)], 'ella-ofrece': [(0, .84, .185, .97), (.17, .86, .28, .94)],
  'ella-ruega': [(.08, .87, .2, .97), (.27, .9, .4, 1), (.4, .885, .51, .99)], 'ella-corre1': [(.52, .835, .68, .93), (.3, .86, .52, 1)], 'ella-corre2': [(.31, .835, .47, .93), (.47, .86, .7, 1)], 'ella-trepa-d': [(.79, .725, 1, .82), (.89, .64, 1, .73), (.1, .87, .5, 1)], 'ella-trepa-i': [(0, .725, .21, .82), (0, .64, .11, .73), (.5, .87, .9, 1)], 'ella-lado5': [(0, .78, .14, .95), (.7, .8, .93, .95)], 'ella-nenufar': [(.24, .92, .8, 1)]}
SIN = ('buzo', 'bz-', '-c-', '-p-', 'cena', 'cuela', 'viste-arriba', 'pelo', 'brazo', 'vara', 'cuerpo', 'barril-ojos', 'rodillas')

def zapatos(a, n):
    """La máscara (0 a 1) de lo que es zapato."""
    al = a[..., 3] > 60; h, s, v = cv2.split(cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2HSV)); H, W = al.shape
    lila = al & (h > 118) & (h < 172) & (s > 28) & (v > 60)
    if n in TODO: m = lila
    elif n in CAJAS:
        m = np.zeros_like(lila)
        for x0, y0, x1, y1 in CAJAS[n]: m[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)] = True
        m &= lila | (al & (h > 112) & (h < 178) & (s > 14))
    else:
        q = cv2.morphologyEx(lila.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); k, et, st, ce = cv2.connectedComponentsWithStats(q, connectivity=4)
        if k < 2: return None
        gran = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])); y0 = (.8 if 'lado' in n or 'salta' in n or 'empuja' in n or 'brinca' in n else .9) * H; m = np.zeros_like(lila)
        for i in range(1, k):
            if i == gran or st[i, cv2.CC_STAT_AREA] < 0.00012 * H * W or ce[i][1] < y0 or st[i, cv2.CC_STAT_TOP] < y0 - .1 * H: continue
            m |= et == i
        # el zapato entero: también su brillo y su sombra, sin pasar a la piel ni al calcetín
        m = cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=2).astype(bool) & al & (h > 112) & (h < 178) & (s > 14) & ~(et == gran)
    if not m.any(): return None
    return cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.8)

def dora(a, m):
    """El lila pasa a oro según lo claro que era: sombra parda, cuerpo dorado, brillo casi blanco."""
    v = a[..., :3].astype(np.float32).max(2); lo, hi = np.percentile(v[m > .5], (4, 97)); k = np.clip((v - lo) / max(1, hi - lo), 0, 1)
    P = np.array([[96, 58, 20], [178, 118, 28], [236, 178, 48], [255, 222, 110], [255, 248, 205]], np.float32); x = np.array([0, .34, .66, .88, 1])
    o = np.stack([np.interp(k, x, P[:, c]) for c in range(3)], 2); r = a.copy(); q = m[..., None]; r[..., :3] = np.clip(a[..., :3] * (1 - q) + o * q, 0, 255); return r

if __name__ == '__main__':
    de, a_, *solo = sys.argv[1:]; os.makedirs(a_, exist_ok=True); si, no = [], []
    for f in sorted(glob.glob(f'{de}/*.webp')):
        n = os.path.basename(f)[:-5]
        if (solo and n not in solo) or any(q in n for q in SIN): continue
        a = np.array(Image.open(f).convert('RGBA')); m = zapatos(a, n)
        if m is None: no.append(n); continue
        Image.fromarray(dora(a, m)).save(f'{a_}/{n}.webp', quality=86, method=4); si.append(n)
    print('dorados:', len(si), '· sin zapatos a la vista:', ' '.join(no))
