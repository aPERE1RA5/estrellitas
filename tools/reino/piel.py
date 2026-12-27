"""Le pone a un objeto 3D la pintura de Gemini: proyecta sus cuatro vistas (las de blender/plantilla.py) sobre la malla.
Uso: python3 piel.py <objeto.bin> <objeto.json> <vistas.json> <plantilla.png> <pintada.jpg> <color de antes (blender/casco.py)> <salida.webp> [tamaño]
Lo que ninguna vista enseña de frente se queda con el color de antes, pasado a los tonos de la pintura nueva."""
import sys, json, math, numpy as np, cv2
bin_, meta, vis, plan, pint, base, sale = sys.argv[1:8]; N = int(sys.argv[8]) if len(sys.argv) > 8 else 2048
m, v = json.load(open(meta)), json.load(open(vis)); b = open(bin_, 'rb').read(); nv, ni = m['vertices'], m['indices']
d = np.frombuffer(b, np.dtype([('p', '<i2', 4), ('uv', '<u2', 2), ('n', 'i1', 4)]), nv); I = np.frombuffer(b, '<u2', ni, nv * 16).reshape(-1, 3).astype(int)
gira = lambda q: np.stack([q[:, 0], -q[:, 2], q[:, 1]], 1).astype(float); P = gira(d['p'][:, :3] / 32767 * m['escala']); Q = gira(d['n'][:, :3] / 127); uv = d['uv'] / 65535

def rasteriza(xy, val, w, h, z=None): # pinta triángulos; con z, se queda lo que está más cerca
    out = np.zeros((h, w, val.shape[1]), 'f'); zb = np.full((h, w), -1e9)
    for t in I:
        a, b_, c = xy[t]; x0, y0 = np.floor(np.minimum(np.minimum(a, b_), c)).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b_), c)).astype(int); x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, w - 1), min(y1, h - 1)
        ar = (b_[0] - a[0]) * (c[1] - a[1]) - (b_[1] - a[1]) * (c[0] - a[0])
        if x1 < x0 or y1 < y0 or abs(ar) < 1e-9: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5); k1 = ((X - a[0]) * (c[1] - a[1]) - (Y - a[1]) * (c[0] - a[0])) / ar; k2 = ((b_[0] - a[0]) * (Y - a[1]) - (b_[1] - a[1]) * (X - a[0])) / ar; k0 = 1 - k1 - k2
        e = 1e-6; den = (k0 >= -e) & (k1 >= -e) & (k2 >= -e); s = np.s_[y0:y1 + 1, x0:x1 + 1]
        if z is not None: zz = k0 * z[t[0]] + k1 * z[t[1]] + k2 * z[t[2]]; den &= zz > zb[s]; zb[s][den] = zz[den]
        else: zb[s][den] = 1
        out[s][den] = (k0[..., None] * val[t[0]] + k1[..., None] * val[t[1]] + k2[..., None] * val[t[2]])[den]
    return out, zb

at, hay = rasteriza(np.stack([uv[:, 0], 1 - uv[:, 1]], 1) * N, np.c_[P, Q], N, N); hay = hay > 0; pos, nor = at[..., :3], at[..., 3:]; nor /= np.maximum(np.linalg.norm(nor, axis=2), 1e-6)[..., None]
H0, H1 = cv2.imread(plan), cv2.imread(pint); L0, L1 = H0.shape[0] // 2, H1.shape[0] // 2; c = np.array(v['centro'])
def caja(x): g = (cv2.cvtColor(x, cv2.COLOR_BGR2GRAY) < 225).astype('u1'); k, _ = cv2.findContours(g, 0, 1); return cv2.boundingRect(max(k, key=cv2.contourArea))
suma, peso, mejor = np.zeros((N, N, 3)), np.zeros((N, N)), np.zeros((N, N)); R = 1024
for k, a in enumerate(v['vistas']):
    s = lambda L: np.s_[k // 2 * L:k // 2 * L + L, k % 2 * L:k % 2 * L + L]; dib = H1[s(L1)].astype('f'); x0, y0, w0, h0 = np.array(caja(H0[s(L0)])) / L0; x1, y1, w1, h1 = np.array(caja(H1[s(L1)])) / L1
    a = math.radians(a); der, hacia = np.array([math.cos(a), math.sin(a), 0]), np.array([math.sin(a), -math.cos(a), 0]); proy = lambda p: np.stack([(p - c) @ der / v['lado'] + .5, .5 - (p[..., 2] - c[2]) / v['lado']], -1)
    _, zb = rasteriza(proy(P) * R, np.zeros((nv, 1)), R, R, P @ hacia)
    u = proy(pos).astype('f'); prof = cv2.remap(cv2.erode(zb.astype('f'), np.ones((3, 3))), u[..., 0] * R - .5, u[..., 1] * R - .5, cv2.INTER_NEAREST); prof2 = cv2.remap(zb.astype('f'), u[..., 0] * R - .5, u[..., 1] * R - .5, cv2.INTER_NEAREST)
    cara = nor @ hacia; tapa = (pos @ hacia) < prof2 - .03; borde = np.clip(1 - (prof2 - prof - .05) / .1, .25, 1) # junto a un corte, el dibujo puede ser de la pieza de al lado
    q = ((u - [x0, y0]) / [w0, h0] * [w1, h1] + [x1, y1]).astype('f'); col = cv2.remap(dib, q[..., 0] * L1 - .5, q[..., 1] * L1 - .5, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    blanco = np.clip((col.min(2) - 205) / 30, 0, 1); w = np.clip((cara - .10) / .9, 0, 1) * ~tapa * borde * (1 - blanco) * hay; mejor = np.maximum(mejor, w); w = w ** 5 + 1e-9 * (w > 0); suma += col * w[..., None]; peso += w
dentro = (np.linalg.norm(pos, axis=2) < .99) & ((nor * pos).sum(2) < 0) & (pos[..., 2] > -.8) # por dentro de la bola no ha pintado nadie
mejor[dentro] = 0; nue = suma / np.maximum(peso, 1e-30)[..., None]
an = cv2.resize(cv2.imread(base), (N, N), interpolation=cv2.INTER_CUBIC).astype('f'); lab = lambda x: cv2.cvtColor(np.clip(x, 0, 255).astype('f') / 255, cv2.COLOR_BGR2LAB); A, B = lab(an), lab(nue); ok = (mejor > .5) & (A[..., 0] > 30); fue = np.median
A2 = (A - A[ok].mean(0)) * np.minimum(B[ok].std(0) / A[ok].std(0), 1.3) + B[ok].mean(0); A2[dentro] = A[dentro]; an = cv2.cvtColor(A2.astype('f'), cv2.COLOR_LAB2BGR) * 255
f = np.clip((mejor - .04) / .16, 0, 1); f = (f * f * (3 - 2 * f))[..., None]; res = np.clip(nue * f + an * (1 - f), 0, 255).astype('u1')
print('pintado por Gemini: %.0f %% · color de antes: %.0f %%' % (100 * (mejor > .2)[hay].mean(), 100 * (mejor < .04)[hay].mean()))
for _ in range(8): # el color rebosa los bordes de cada trozo, o se verían costuras
    g = cv2.dilate(hay.astype('u1'), np.ones((3, 3))) > 0; n = g & ~hay; su, cu = cv2.blur(res.astype('f') * hay[..., None], (3, 3)), cv2.blur(hay.astype('f'), (3, 3)); res[n] = np.clip(su[n] / cu[n][:, None], 0, 255); hay = g
cv2.imwrite(sale, res, [cv2.IMWRITE_WEBP_QUALITY, 88])
