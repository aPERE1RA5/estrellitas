"""Los dibujos del Volcán (zona 6), sacados de la orden AQ. Uso: python3 tools/reino/volcan.py <hojas> <salida>
Texturas que se repiten, fondos lejanos, lo que hay a los lados del lago y el bebé dragón con el casco."""
import os, sys, cv2, numpy as np
D, O = sys.argv[1:3]; U = np.uint8; os.makedirs(O, exist_ok=True)
lee = lambda n: cv2.imread(f'{D}/AQ-{n}.jpg')
def guarda(n, z, cal=84): cv2.imwrite(f'{O}/{n}.webp', np.clip(z, 0, 255).astype(U), [cv2.IMWRITE_WEBP_QUALITY, cal]); print(n, z.shape, os.path.getsize(f'{O}/{n}.webp') // 1024, 'KB')
def repite(n, nombre, lado, franja=.10):
    """La unión se funde: el borde de un lado aparece poco a poco sobre el otro."""
    a = lee(n).astype(np.float32); m = 24; a = a[m:-m, m:-m]
    for eje in (0, 1):
        a = np.moveaxis(a, eje, 0); L = a.shape[0]; f = int(L * franja); k = np.linspace(0, 1, f)[:, None, None]; k = k * k * (3 - 2 * k); b = a[:L - f].copy(); b[:f] = a[:f] * k + a[L - f:] * (1 - k); a = np.moveaxis(b, 0, eje)
    guarda(nombre, cv2.resize(a, (lado, lado), interpolation=cv2.INTER_AREA), 80)
def recorta(p, huecos=0, lim=236):
    """Lo que hay sobre papel blanco, con el borde limpio. `huecos`: área mínima de un hueco blanco cerrado que también se quita, arriba (el asa del casco) o abajo (bajo los brazos), nunca los ojos (0 = ninguno)."""
    claro = (p.min(2) > lim).astype(U); _, g, st, ce = cv2.connectedComponentsWithStats(claro, connectivity=4); borde = np.unique(np.r_[g[0], g[-1], g[:, 0], g[:, -1]]); fuera = np.isin(g, borde[borde > 0])
    yy = np.where(~fuera & (p.min(2) < 200))[0]; y0, alt = yy.min(), np.ptp(yy)
    if huecos: fuera |= np.isin(g, [q for q in range(1, len(st)) if st[q, 4] > huecos and not .22 < (ce[q][1] - y0) / alt < .50])
    a = (~fuera).astype(U); n, g, st, _ = cv2.connectedComponentsWithStats(a); a = (g == 1 + st[1:, 4].argmax()).astype(U)
    al = cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3), U)).astype(np.float32), (0, 0), .9); b = (al > .5).astype(U)
    col = cv2.inpaint(p, cv2.dilate(1 - b, np.ones((3, 3), U)) & cv2.dilate(b, np.ones((9, 9), U)), 3, cv2.INPAINT_TELEA); y, x = np.where(a)
    return np.dstack([col.astype(np.float32), al * 255])[y.min():y.max() + 1, x.min():x.max() + 1]
def celda(im, i, cols, filas): h, w = im.shape[:2]; y, x = i // cols, i % cols; return im[y * h // filas:(y + 1) * h // filas, x * w // cols:(x + 1) * w // cols]
def alto(z, h): return cv2.resize(z, (round(z.shape[1] * h / z.shape[0]), h), interpolation=cv2.INTER_AREA)
repite(15, 'cristal', 1024); repite(14, 'roca', 1024); repite(16, 'cascara', 512); repite(13, 'lava', 1024)
for n, nom in ((7, 'fondo-lago'), (8, 'fondo-espejos')): a = lee(n); m = 40; guarda(nom, cv2.resize(a[m:-m, m:-m], (1200, 800), interpolation=cv2.INTER_AREA), 76)
im = lee(19)
for i, n in enumerate(('grupo-1', 'grupo-2', 'grupo-3', 'grupo-4', 'estalagmita', 'setas', 'musgo', 'charco')): guarda(n, alto(recorta(celda(im, i, 4, 2), 0, 200 if n == 'setas' else 236), 380 if i < 6 else 260), 80)
im = lee(4)
for i, n in ((0, 'bebe-frente'), (2, 'bebe-atras'), (3, 'bebe-salta')): guarda(n, alto(recorta(celda(im, i, 3, 2), 60), 512), 82)
# corre de perfil: seis momentos con el casco en el mismo sitio y los pies abajo
im = lee(2); F = [recorta(celda(im, i, 3, 2), 60) for i in range(6)]; pies = max(f.shape[0] for f in F)
def eje(f): h = f[:int(f.shape[0] * .45), :, 3]; x = np.where((h > 128).any(0))[0]; c = np.where((f[:int(f.shape[0] * .12), :, 3] > 128).any(0))[0]; return (c.min() + c.max()) / 2
iz = max(eje(f) for f in F); de = max(f.shape[1] - eje(f) for f in F); An = int(iz + de) + 2
for i, f in enumerate(F):
    q = np.zeros((pies, An, 4), np.float32); x = int(iz - eje(f)); q[pies - f.shape[0]:, x:x + f.shape[1]] = f
    if i > 2: # el segundo paso: Gemini repite las piernas; el pie de delante, apagado (es el de lejos)
        y0 = int(pies * .78); q[y0:, int(iz * 1.02):, :3] *= .78
    guarda(f'bebe-corre{i + 1}', alto(q, 420), 80)
