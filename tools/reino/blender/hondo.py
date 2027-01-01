"""Lo hondo del Mar Profundo: barcos hundidos y el galeón por dentro, riscos, el salón de Luna, el faro por dentro y las cosas pequeñas.
Uso: <python con bpy> tools/reino/blender/hondo.py <carpeta de salida>   →  hondo.bin y hondo.json. Luego: node tools/reino/aprieta.mjs hondo
Dos clases: las de materiales (piezas.py; aquí 0 tablas, 1 roca, 2 nácar, 3 losa, 4 coral; `faro…` usa los de la ciudad) y las de color en los vértices (`sale`; el cuarto número = cuánto se mueve)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piezas import *
TABLA, ROCA, NACAR, LOSA_, CORAL_ = range(5); random.seed(8); np.random.seed(8); az = random.uniform
def tabla(s, p, q, w, g, n, mat=TABLA, paso=1.7, **k):
    """Una tabla de p a q, con ancho w, grueso g y la cara mirando a n."""
    p, q, n = V(*p), V(*q), V(*n); d = q - p; d /= np.linalg.norm(d); n = n - d * (n @ d); n /= np.linalg.norm(n); u = np.cross(n, d) * w / 2; n = n * g / 2
    for a, b, c, e in ((p - u + n, q - u + n, q + u + n, p + u + n), (q - u - n, p - u - n, p + u - n, q + u - n), (p + u + n, q + u + n, q + u - n, p + u - n), (p - u - n, q - u - n, q - u + n, p - u + n)): s.cara(a, b, c, e, mat, paso, **k)
    for a, b, c, e in ((q - u + n, q - u - n, q + u - n, q + u + n), (p - u - n, p - u + n, p + u + n, p + u - n)): s.cara(a, b, c, e, mat, 9, **k)
# --- El barco: media sección (x, z) de la quilla a la borda. Por dentro cabe Luna con las alas abiertas
SEC = curva([(0, 0), (2.6, .12), (4.6, .9), (5.9, 2.6), (6.35, 4.7), (6.1, 6.8), (5.75, 8.4)], 25)
def en_sec(t, esc=1.): i = min(int(t * 24), 23); q = t * 24 - i; return (SEC[i] * (1 - q) + SEC[i + 1] * q) * esc
def costilla(s, y, esc=1., hasta=1., g=.34):
    for l in (-1, 1):
        k = np.linspace(.02, hasta, 9)
        for a, b in zip(k, k[1:]): p, q = en_sec(a, esc), en_sec(b, esc); m = V(-(q[1] - p[1]), q[0] - p[0]); m /= np.linalg.norm(m); tabla(s, (l * (p[0] + m[0] * .2), y, p[1] + m[1] * .2), (l * (q[0] + m[0] * .2), y, q[1] + m[1] * .2), g, g, (l * m[0], 0, m[1]), paso=2, vida=.7)
def casco(s, y0, y1, filas=15, faltan=.16, e0=1., e1=1., techo=True, piso=True):
    """Un trozo de barco: tablas de los costados (algunas faltan), suelo y cubierta."""
    k = np.linspace(.03, 1, filas + 1)
    for l in (-1, 1):
        for i, (a, b) in enumerate(zip(k, k[1:])):
            x0, x1 = y0, y1
            if az(0, 1) < faltan and i > 2: x0, x1 = (y0, y0 + (y1 - y0) * az(.15, .6)) if az(0, 1) < .5 else (y0 + (y1 - y0) * az(.4, .85), y1)
            m = (a + b) / 2; q0, q1 = en_sec(m, e0 + (e1 - e0) * (x0 - y0) / (y1 - y0)), en_sec(m, e0 + (e1 - e0) * (x1 - y0) / (y1 - y0)); d = en_sec(b) - en_sec(a); n = V(l * d[1], 0, -d[0]); tabla(s, (l * q0[0], x0, q0[1] + az(-.03, .03)), (l * q1[0], x1, q1[1] + az(-.03, .03)), np.linalg.norm(d) * .97, .16, n, paso=1.3)
    if piso:
        for i in range(12): x = -4.4 + 8.8 * (i + .5) / 12; tabla(s, (x, y0, 1.0 + az(-.03, .03)), (x, y1, 1.0 + az(-.03, .03)), .70, .12, (0, 0, 1), paso=1.6, vida=.8)
    if techo:
        for i in range(13):
            x = -5.7 + 11.4 * (i + .5) / 13; a, b = y0, y1
            if az(0, 1) < .42: a, b = (y0, y0 + (y1 - y0) * az(.1, .5)) if az(0, 1) < .5 else (y0 + (y1 - y0) * az(.5, .9), y1)
            tabla(s, (x, a, 8.45), (x, b, 8.45 + (az(-.5, .1) if b - a < y1 - y0 else 0)), .84, .13, (0, 0, 1), paso=1.6)
s = Pieza(); s.tuerce = .09; casco(s, 0, 5); costilla(s, .5); costilla(s, 3.0)
for y in (.5, 3.0): tabla(s, (-5.7, y, 8.2), (5.7, y, 8.2), .34, .34, (0, 1, 0), paso=1.6, vida=.6)
s.cierra('cuaderna', lejos=2.4, sombra_suelo=False, vida=.62)
s = Pieza(); s.tuerce = .1; costilla(s, 0, 1.04, g=.5)  # el corte: por donde se partió el barco
for i in range(12):
    t = .1 + .075 * i
    for l in (-1, 1): q = en_sec(min(t, 1)); tabla(s, (l * q[0], -az(.3, 2.1), q[1]), (l * q[0], .3, q[1]), .5, .16, (l, 0, .05), paso=1.3)
tabla(s, (-5.9, 0, 8.45), (5.9, 0, 8.45), .5, .5, (0, 1, 0), vida=.7); s.cierra('corte', lejos=2, sombra_suelo=False, vida=.8)
s = Pieza(); s.tuerce = .16  # tablas rotas atravesadas: ocupan 12 de ancho y 3,4 de alto, apoyadas en los costados
for i in range(7): z = -1.5 + i * .5 + az(-.1, .1); a = az(-.3, .3); tabla(s, (-6.2, az(-.4, .4), z - a), (6.2 if i % 3 else az(1, 4), az(-.4, .4), z + a), .44, .15, (az(-.2, .2), -1, az(-.3, .3)), paso=1.4)
for x in (-3.4, .3, 3.6): tabla(s, (x - .3, .25, -1.8), (x + .3, .3, 1.9), .36, .2, (0, -1, 0), paso=1.4)
s.cierra('tablones', lejos=1.2, sombra_suelo=False, vida=.75)
def palo(s, x, y, z, L, r=.42, verga=True):
    s.torno([(r, 0), (r * .92, L * .4), (r * .75, L * .8), (r * .5, L), (0, L + .5)], (x, y, z), TABLA, 10, vida=.8)
    if verga: tabla(s, (x - 4.6, y - .5, z + L * .62), (x + 3.2, y - .5, z + L * .66), .34, .34, (0, -1, 0), paso=2, vida=.7)
def proa(s, y0, largo=8.):
    k = np.linspace(.03, 1, 11)
    for l in (-1, 1):
        for a, b in zip(k, k[1:]):
            m = (a + b) / 2; q = en_sec(m); d = en_sec(b) - en_sec(a); P = [V(l * q[0] * (1 - t ** 2.1), y0 + largo * t, q[1] * (1 - .02 * t) + 1.4 * t * t * (q[1] / 8.4)) for t in np.linspace(0, 1, 5)]
            if az(0, 1) < .14: P = P[:3]
            for u, w in zip(P, P[1:]): t = w - u; tabla(s, u, w, np.linalg.norm(d) * 1.0, .17, np.cross(t, V(0, d[0] * 0, 1)) * l * 1.0 if abs(d[1]) > .1 else (0, 0, -1), paso=2.2)
    tabla(s, (0, y0 + largo * .98, .2), (0, y0 + largo + 1.3, 9.9), .5, .5, (1, 0, 0), paso=1.6); tabla(s, (0, y0 + largo + .6, 9.3), (0, y0 + largo + 7, 11.6), .42, .42, (1, 0, 0), paso=2)
def giro(cab, lado): a, b = math.radians(cab), math.radians(lado); return np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]) @ np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]])
s = Pieza(); s.tuerce = .14; casco(s, -5, 0, 10, .25, techo=True, piso=False); casco(s, 0, 5, 10, .2, piso=False); costilla(s, -5, g=.5); costilla(s, -2.4); proa(s, 5); palo(s, 0, 2, 1, 14); pass  # este modelo está ahora en vivo.py (lo de arriba se queda: gasta el mismo azar y lo demás sale igual)
s = Pieza(); s.tuerce = .14; casco(s, -4, 1, 9, .3, techo=False, piso=True); costilla(s, -4, g=.5); proa(s, 1); pass  # este modelo está ahora en vivo.py (lo de arriba se queda: gasta el mismo azar y lo demás sale igual)
s = Pieza(); s.tuerce = .12; tabla(s, (0, -8, .1), (0, 8, .1), .7, .6, (0, 0, 1), vida=.9)  # solo las costillas, en la arena
for i in range(7): costilla(s, -7 + i * 2.3, .95 - .035 * abs(i - 3) ** 1.6, az(.45, 1), .38)
s.cierra('costillar', gira=(giro(0, 8), V(0, 0, -1.2)), lejos=2, vida=1.05)
# --- Rocas: una malla cualquiera, con el material mirado por su lado más de frente
def deroca(nom, o, tris, mat=ROCA, vida=0., **k):
    diezma(o, tris); m = o.data; m.update(); P, N, U, T, ya = [], [], [], [], {}
    for f in m.polygons:
        n = f.normal; e = max(range(3), key=lambda i: abs(n[i]) * (1 if i < 2 else 1.25)); t = []
        for i in f.vertices:
            c = (i, e)
            if c not in ya: v = m.vertices[i]; ya[c] = len(P); P.append(v.co[:]); N.append(v.normal[:]); x, y, z = v.co; U.append(((y, x, x)[e] + 14, 16 - (z, z, y)[e]))
            t.append(ya[c])
        T.append(t)
    s = Pieza(); s.tuerce = 0; s.pon(P, U, T, mat, vida=vida); s.n[-1] = np.array(N); s.cierra(nom, **k); return s
def bulto(o, fu, es, seda=(1, 1, 1)):
    for v in o.data.vertices: p = Vector((v.co.x * seda[0], v.co.y * seda[1], v.co.z * seda[2])); r = 1 - abs(ruido(p, es, 4)) * 1.6; v.co += v.normal * (r - .4) * fu
    return o
def caja(a, b): (x, y, z), (X, Y, Z) = a, b; return malla('c', [(x, y, z), (X, y, z), (X, Y, z), (x, Y, z), (x, y, Z), (X, y, Z), (X, Y, Z), (x, Y, Z)], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
o = caja((-6, -2.2, -4), (6, 4, 18)); aplica(o, 'REMESH', mode='VOXEL', voxel_size=.34); bulto(o, 2.6, .10, (1, 1, .55)); bulto(o, .7, .45, (1, 1, .5)); aplica(o, 'SMOOTH', factor=.4, iterations=2); deroca('risco', o, 1900, lejos=3, sombra_suelo=False, vida=.35)
o = T('a', [(0, 0, -3), (.3, 0, 4), (-.3, .3, 9), (.2, 0, 15)], [3.0, 2.1, 1.5, .3], 20); aplica(o, 'REMESH', mode='VOXEL', voxel_size=.24); bulto(o, 1.1, .22, (1, 1, .5)); deroca('aguja', o, 1200, lejos=2.4, sombra_suelo=False, vida=.35)
o = bola((0, 0, 0), 1.6, (1.3, 1, .8), 4); bulto(o, .7, .5); deroca('canto', o, 420, lejos=1.5, sombra_suelo=False, vida=.3)
# --- El salón de Luna: una vieira gigante con un espejo en medio (el hueco: detrás se pinta su reflejo)
ES = (0, 3.5, 2.05, 1.75)  # el espejo: x, z, medio ancho, medio alto
s = Pieza(); s.tuerce = .02; NA, NR, R = 104, 22, 6.6; P = np.zeros((NA + 1, NR + 1, 3)); U = np.zeros((NA + 1, NR + 1, 2))
for i in range(NA + 1):
    a = math.radians(-104 + 208 * i / NA); on = abs(math.sin((i / NA) * 13 * math.pi)); Rm = R * (1 - .07 * (1 - on) ** 2) * (1 - .10 * (abs(a) / 1.8) ** 2)
    for j in range(NR + 1): r = Rm * j / NR; P[i, j] = (r * math.sin(a), 1.5 - 2.0 * (r / R) ** 2.2 + .26 * on * (r / R), .15 + r * math.cos(a) * 1.02 + .35); U[i, j] = (12 + r * math.sin(a), 18 - r * math.cos(a))
P[..., 2] = np.maximum(P[..., 2], .02); den = lambda p: ((p[0] - ES[0]) / ES[2]) ** 2 + ((p[2] - ES[1]) / ES[3]) ** 2 < 1.0; f = NR + 1; tt = []
for i in range(NA):
    for j in range(NR):
        c = (P[i, j] + P[i + 1, j + 1]) / 2
        if den(c): continue
        e = i * f + j; tt += [(e, e + 1, e + f + 1), (e, e + f + 1, e + f)]
s.pon(P.reshape(-1, 3), U.reshape(-1, 2), tt, NACAR, vida=.35); Q = P.reshape(-1, 3) + V(0, .32, 0); s.pon(Q, U.reshape(-1, 2), [t[::-1] for t in tt], NACAR, vida=1.15)
b = np.arange(NA + 1) * f + NR; P2 = np.concatenate([P[:, NR], P[:, NR] + V(0, .32, 0)]); n = NA + 1; s.pon(P2, np.concatenate([U[:, NR], U[:, NR] + .3]), sum(([(i, i + n, i + n + 1), (i, i + n + 1, i + 1)] for i in range(NA)), []), NACAR, vida=.6)
y_es = float(np.interp(ES[1] - .5, [0, R], [1.5, -.5]))  # a qué profundidad queda el espejo
def anillo(s, c, rx, rz, g, mat, n=56, lad=10, vida=.5, ond=0):
    P, U, T_ = [], [], []
    for i in range(n + 1):
        a = i / n * math.tau; q = g * (1 + ond * math.sin(a * 13))
        for j in range(lad + 1): b = j / lad * math.tau; k = q * math.cos(b); P.append((c[0] + (rx + k) * math.cos(a), c[1] + q * math.sin(b), c[2] + (rz + k) * math.sin(a))); U.append((12 + a * rx, 14 + b * g * 2))
    for i in range(n):
        for j in range(lad): e = i * (lad + 1) + j; T_ += [(e, e + 1, e + lad + 2), (e, e + lad + 2, e + lad + 1)]
    s.pon(P, U, [t[::-1] for t in T_], mat, vida=vida)
anillo(s, (ES[0], y_es - .02, ES[1]), ES[2] + .12, ES[3] + .12, .30, CORAL_, vida=1.6, ond=.10); anillo(s, (ES[0], y_es - .20, ES[1]), ES[2] - .06, ES[3] - .06, .11, NACAR, vida=0)
s.torno([(8.2, -1.2), (8.1, -.06), (7.9, .0), (0, .0)], (0, -3.2, 0), LOSA_, 48, vida=.4); s.torno([(5.0, 0), (4.95, .20), (4.8, .24), (0, .24)], (0, -3.4, 0), LOSA_, 40, vida=.2)
for l in (-1, 1): s.torno([(.62, 0), (.55, .2), (.34, .35), (.30, 1.9), (.42, 2.05), (.75, 2.35), (.80, 2.5), (.5, 2.42), (0, 2.38)], (l * 6.3, -1.4, 0), NACAR, 20, vida=.35)  # dos copas altas de nácar: lámparas
s.cierra('salon', lejos=2, vida=1.)
# --- El faro por dentro, tumbado (con los materiales de la ciudad): el eje, a lo largo de x; el suelo de ahora es una pared de antes
s = Pieza(); s.tuerce = .03; R, L = 3.7, 6.4; NS, NL = 40, 14; P, U, T_ = [], [], []
for i in range(NS + 1):
    a = i / NS * math.tau
    for j in range(NL + 1): x = -L + 2 * L * j / NL; P.append((x, R * math.cos(a), 1.9 + R * math.sin(a))); U.append((12 + a * R, 20 - x))
for i in range(NS):
    for j in range(NL): e = i * (NL + 1) + j; T_ += [(e, e + 1, e + NL + 2), (e, e + NL + 2, e + NL + 1)]
s.pon(P, U, T_, CAL, vida=.35); s.c[-1][:, 2] = [1 if int((p[0] + L) / 2.56) % 2 else 0 for p in P]
s.cara((-L, -3.2, 0), (L, -3.2, 0), (L, 3.2, 0), (-L, 3.2, 0), MURO, .8, vida=.25)
for x, l in ((-L, 1), (L, -1)): s.cara((x, -R * l, -2), (x, R * l, -2), (x, R * l, 5.7), (x, -R * l, 5.7), MURO, .8, vida=.4) if l > 0 else None
for i in range(11):  # la escalera de caracol, ahora de lado: los escalones salen de la pared
    a = -.35 + i * .30; x = -5.9 + i * .62; c, q = math.cos(a), math.sin(a); p = V(x, R * c, 1.9 + R * q); tabla(s, p, p - V(0, c, q) * 1.25, .46, .16, (1, 0, 0), MURO, 1, vida=.3)
s.hueco('redonda', (.4, R - .30, 1.35), (1, 0, 0), (0, -1, 0), .95, fondo=.12); s.torno([(R + .1, 0), (R - .35, 0), (R - .35, .35), (R + .1, .35)], (0, 0, 0), MURO, 40, vida=.3) if False else None
pass  # este modelo está ahora en vivo.py (lo de arriba se queda: gasta el mismo azar y lo demás sale igual)
# ================= Lo de color =================
FOTOS = []; col = lambda *a: np.array(a, float); mz = lambda a, b, k: np.array(a) * (1 - k) + np.array(b) * k; F = lambda r, g, b, a=0: (lambda p, n: (r, g, b, a))
def sale(nom, l, lejos=.4, voltea=None):
    for o, _ in l: aplica(o, 'TRIANGULATE')
    arb = arbol([o for o, _ in l]); vs, ns, ao, co, tri = [], [], [], [], []
    for o, c in l:
        m = o.data; m.update(); b = len(vs)
        for v in m.vertices: k = c(v.co, v.normal); vs.append(v.co[:]); ns.append(v.normal[:]); ao.append(sombra(v.co, v.normal, arb, lejos)); co.append(k if len(k) == 4 else (*k, 0))
        tri += [tuple(b + i for i in f.vertices) for f in m.polygons]
    G.pon(nom, vs, ns, np.zeros((len(vs), 2)), ao, np.clip(co, 0, 1), tri, np.abs(np.array(vs)).max() * 1.001); FOTOS.append(nom)
def suave(l, vox, n=4): o = une(l); aplica(o, 'REMESH', mode='VOXEL', voxel_size=vox); return aplica(o, 'SMOOTH', factor=.5, iterations=n)
def bloq(a, b, r=.02):
    o = caja(a, b); aplica(o, 'BEVEL', width=r, segments=2); return o
MAD = lambda p, n: mz(col(.46, .29, .16), col(.62, .42, .24), ss(-.4, .6, ruido(Vector((p.x * 1.5, p.y * 9, p.z * 9)), 2, 3))); LAT = F(.93, .70, .28); ORO = F(.98, .80, .36); PA = lambda c, d, e=3: (lambda p, n: mz(col(*c), col(*d), ss(-.5, .6, ruido(p, e, 3))))
g = np.linspace(0, math.tau, 33)
# las palabras: cada cosa, de cara a -y, de 1 m más o menos
v = [(x, .10 * math.cos(x * 4.2) - .06, z) for z in np.linspace(-.42, .42, 9) for x in np.linspace(-.62, .62, 25)]; o = rejilla('m', np.array(v).reshape(9, 25, 3)); aplica(o, 'SOLIDIFY', thickness=.02)
def mapa(p, n):
    b = min(.62 - abs(p.x), .42 - abs(p.z)); k = mz(col(.93, .82, .58), col(.70, .52, .30), ss(.10, .0, b) * .8 + .15 * ruido(p, 6, 2)); d = min(math.hypot(p.x + .30, p.z - .12) - .17, math.hypot(p.x - .26, (p.z + .08) * 1.3) - .20); return mz(k, col(.42, .66, .40), ss(.02, -.02, d))
l = [(o, mapa)] + [(T('r', [(x, -.07, -.47), (x, -.07, .47)], [.075, .075], 12), PA((.90, .78, .54), (.78, .60, .36))) for x in (-.64, .64)] + [(T('c', [(-.28 + .13 * i, -.115 - .012 * abs(math.sin(i)), .10 - .05 * i + .05 * (i % 2)), (-.22 + .13 * i, -.115, .085 - .05 * i + .05 * (i % 2))], [.018, .018], 6), F(.75, .22, .18)) for i in range(4)]
for a in (.7, -.7): l.append((T('x', [(.30 - .09 * math.cos(a), -.16, -.10 - .09 * math.sin(a)), (.30 + .09 * math.cos(a), -.16, -.10 + .09 * math.sin(a))], [.022, .022], 6), F(.85, .16, .14)))
sale('mapa', l)
sale('lupa', [(T('a', [(.42 * math.cos(a) - .12, 0, .42 * math.sin(a) + .14) for a in g], [.062] * 33, 10), LAT), (T('m', [(.20, 0, -.18), (.30, 0, -.28), (.62, 0, -.60), (.66, 0, -.64)], [.05, .075, .085, .05], 12), MAD), (bola((-.12, 0, .14), .40, (1, .16, 1), 4), PA((.72, .92, .96), (.86, .98, 1.), 2)), (T('b', [(-.34, -.075, .26), (-.27, -.082, .36), (-.16, -.080, .42)], [.012, .024, .010], 6), F(1, 1, 1))])
def pala(p, n): return MAD(p, n) if p.z > .02 else mz(col(.88, .26, .22), col(.98, .42, .32), ss(-.7, .0, p.z))
o = suave([bola((0, 0, -.36), .34, (.86, .22, 1.0), 4), caja((-.29, -.05, -.40), (.29, .05, -.04)), T('t', [(0, 0, -.06), (0, 0, .10)], [.085, .07], 12)], .022, 4); diezma(o, 900); sale('pala', [(o, pala), (T('p', [(0, 0, .06), (0, 0, .58)], [.052, .052], 12), MAD), (T('q', [(-.17, 0, .64), (.17, 0, .64)], [.062, .062], 12), F(.95, .76, .28))])
def mesa_(e=1): return [(bloq((-.6 * e, -.40 * e, .30 * e), (.6 * e, .40 * e, .40 * e), .03), MAD)] + [(T('p', [(x * .50 * e, y * .30 * e, .32 * e), (x * .52 * e, y * .31 * e, -.45 * e)], [.05 * e, .038 * e], 10), MAD) for x in (-1, 1) for y in (-1, 1)] + [(bloq((-.5 * e, -.33 * e, .20 * e), (.5 * e, -.29 * e, .32 * e), .01), MAD)]
sale('mesita', mesa_())
CU = PA((.62, .30, .20), (.76, .42, .28)); l = [(bloq((-.58, -.22, -.42), (.58, .22, .34), .07), CU), (T('a', [(-.17, 0, .34), (-.17, 0, .47), (0, 0, .52), (.17, 0, .47), (.17, 0, .34)], [.035] * 5, 8), F(.40, .20, .14))]
for x in (-.34, .34): l += [(bloq((x - .06, -.24, -.44), (x + .06, .24, .36), .015), F(.42, .21, .14)), (bloq((x - .075, -.265, .04), (x + .075, -.23, .18), .015), ORO)]
l += [(bola((x * .55, y * .20, z), .075, n=2), ORO) for x in (-1, 1) for y in (-1, 1) for z in (-.39, .31)]; sale('maleta', l)
def pelota(p, n): a = math.atan2(p.y, p.x) / math.tau * 6 % 6; c = [col(.92, .28, .26), col(.98, .94, .86), col(.26, .56, .86), col(.98, .94, .86), col(.98, .78, .24), col(.98, .94, .86)][int(a)]; return mz(c, col(.98, .94, .86), ss(.42, .45, abs(p.z)))
sale('pelota', [(bola((0, 0, 0), .48, n=5), pelota)])
AM = PA((.98, .76, .16), (1., .86, .32), 2); o = suave([bola((0, .05, -.14), .36, (1, 1.25, .74), 4), bola((0, -.22, .24), .25, n=4), T('c', [(0, .38, -.06), (0, .52, .10), (0, .56, .16)], [.16, .09, .02], 10), T('n', [(0, -.16, .0), (0, -.20, .18)], [.17, .17], 12)], .018, 5); diezma(o, 1500)
sale('patito', [(o, AM), (bola((0, -.47, .20), .10, (1.2, 1.3, .42), 3), F(.96, .46, .14))] + [(bola((x * .11, -.42, .32), .036, n=2), F(.03, .03, .04)) for x in (-1, 1)] + [(bola((x * .11 + .012, -.452, .335), .012, n=2), F(1, 1, 1)) for x in (-1, 1)] + [(bola((x * .33, .06, -.10), .20, (.35, 1.1, .62), 3), F(.96, .70, .12)) for x in (-1, 1)])
def taza(p, n): return col(.95, .95, .90) if p.z < .0 or p.z > .17 else col(.32, .56, .80)
v, f = tubo([(0, 0, z) for z in (-.16, -.15, -.05, .10, .24, .24, .10, -.10)], [.02, .15, .21, .23, .25, .225, .205, .15], 24); o = malla('t', v, f[:-1]); normales(o); sale('taza', [(o, taza), (T('a', [(.22, 0, .16), (.36, 0, .15), (.38, 0, -.02), (.20, 0, -.06)], [.03] * 4, 8), F(.95, .95, .90))])
# Tinta: el pulpito. Ocho brazos cortos que se mueven; la cabeza es lo que sube y baja
TI, TC = col(.86, .40, .42), col(.98, .72, .66); c = [bola((0, 0, .30), .30, (1, .95, 1.08), 4), bola((0, 0, .06), .22, (1.1, 1.1, .7), 4)]
for i in range(8):
    a = (i + .5) / 8 * math.tau; P = curva([(math.cos(a) * r, math.sin(a) * r, z) for r, z in ((.10, .04), (.30, -.06), (.46, -.10), (.55, -.02), (.50, .05))], 9); c.append(T('b', P, np.linspace(.095, .022, 9), 10))
o = suave(c, .020, 4); diezma(o, 2600)
def tinta(p, n): r = math.hypot(p.x, p.y); k = mz(TI, TC, ss(.0, -.6, n.z) * .8 + .25 * ss(.1, .5, ruido(p, 5, 2))); k = mz(k, TI * .72, ss(.35, .5, ruido(p, 8, 2)) * (p.z > .2) * .6); return (*k, float(ss(.22, .55, r)) if p.z < .16 else 0)
l = [(o, tinta)]
for x in (-1, 1): l += [(bola((x * .125, -.235, .30), .088, (1, .7, 1.1), 3), F(.98, .97, .92)), (bola((x * .118, -.288, .30), .052, (1, .5, 1.15), 3), F(.03, .02, .05)), (bola((x * .118 + .018, -.312, .325), .016, n=2), F(1, 1, 1)), (bola((x * .20, -.225, .20), .04, (1, .4, .7), 2), F(.98, .50, .50))]
l.append((T('s', [(-.05, -.275, .185), (0, -.292, .168), (.05, -.275, .185)], [.011, .014, .011], 6), F(.42, .10, .14))); sale('tinta', l)
# las gambas peluqueras, la corona de coral, conchas y perlas
GA, GB = col(.98, .52, .38), col(1., .82, .70); cu = curva([(0, -.52, .16), (0, -.30, .20), (0, -.05, .20), (0, .20, .12), (0, .38, -.06), (0, .42, -.26)], 22); ra = np.interp(np.linspace(0, 1, 22), [0, .1, .3, .6, .9, 1], [.05, .11, .15, .13, .08, .04])
def gamba(p, n): k = (p.y + .55) * 14 % 1; return (*mz(mz(GA, GB, ss(.0, -.7, n.z)), GA * .72, ss(.18, .0, min(k, 1 - k)) * .7), 0)
l = [(T('c', cu, ra, 14), gamba)] + [(T('p', curva([(x * .06, y, .08), (x * .16, y - .03, -.04), (x * .15, y - .06, -.22)], 5), [.022, .018, .014, .012, .006], 5), lambda p, n: (*GA, float(ss(.05, -.2, p.z)))) for x in (-1, 1) for y in (-.28, -.16, -.04, .08)]
l += [(T('a', curva([(x * .04, -.52, .22), (x * .20, -.80, .52), (x * .42, -.70, .80)], 10), np.linspace(.013, .004, 10), 5), lambda p, n: (.95, .40, .30, float(ss(.2, .8, p.z)) * .7)) for x in (-1, 1)] + [(bola((x * .10, -.47, .27), .042, n=2), F(.03, .03, .04)) for x in (-1, 1)] + [(bola((x * .10 + .012, -.505, .285), .013, n=2), F(1, 1, 1)) for x in (-1, 1)]
for x in (-1, 1): o = bola((x * .08, .46, -.34), .11, (.8, .35, 1.2), 2); l.append((o, F(*GB)))
for x in (-1, 1): l += [(T('t', curva([(x * .09, -.44, .12), (x * .24, -.62, .10), (x * .20, -.84, .16)], 6), [.026, .028, .03, .04, .05, .03], 7), F(*GA, .25)), (bola((x * .19, -.92, .19), .062, (.6, 1.4, 1), 2), F(*GB, .25))]
sale('gamba', l, .3)
CO = PA((.98, .42, .40), (1., .66, .54), 3); l = [(T('a', [(.42 * math.cos(a), .42 * math.sin(a), .02 + .02 * math.sin(a * 6)) for a in g], [.050] * 33, 8), CO)]
for i in range(9):
    a = i / 9 * math.tau + .2; h = .34 if i % 2 == 0 else .22; b = V(.42 * math.cos(a), .42 * math.sin(a), .02); u = V(math.cos(a) * .10, math.sin(a) * .10, h); w = V(-math.sin(a), math.cos(a), 0); l.append((T('r', curva([b, b + u * .5 + w * .02, b + u], 7), np.linspace(.040, .018, 7), 7), CO)); l.append((bola(b + u, .036, n=2), F(1, .97, .93)))
    for q in (-1, 1): l.append((T('r', [b + u * .45, b + u * .8 + w * q * .10], [.024, .014], 6), CO))
sale('corona', l, .3)
v = []; NR2 = 7
for j in range(NR2 + 1):
    for i in range(27): a = math.radians(-86 + 172 * i / 26); on = abs(math.sin(i / 26 * 9 * math.pi)); r = .2 * j / NR2 * (1 - .05 * (1 - on)); v.append((r * math.sin(a), -(.075 * (1 - (j / NR2) ** 2) + .012 * on * j / NR2), r * math.cos(a) - .06))
o = rejilla('c', np.array(v).reshape(NR2 + 1, 27, 3)); aplica(o, 'SOLIDIFY', thickness=.014); sale('conchita', [(o, lambda p, n: mz(col(1., .86, .84), col(.98, .58, .62), ss(.0, .16, p.z) * (.5 + .5 * math.sin(math.atan2(p.x, p.z + .06) * 18))))], .15)
sale('perlita', [(bola((0, 0, 0), .1, n=3), F(.97, .94, .93))], .1)
# --- El faro: camita, lente, manivela, álbum, farol, cortinas, caja de cerillas
TE = lambda p, n: mz(mz(col(.24, .34, .62), col(.34, .46, .76), ss(-.4, .5, ruido(p, 4, 2))), col(.98, .84, .44), ss(.055, .035, min(math.hypot((p.x + .15) % .5 - .25, (p.y + .1) % .5 - .25), 9)))
l = [(bloq((-.98, -.52, .30), (.98, .52, .52), .08), F(.93, .90, .82)), (bloq((-.50, -.56, .28), (1.0, .56, .60), .10), TE), (bola((-.72, 0, .60), .30, (.8, 1.25, .42), 3), F(.96, .94, .90))]
for x in (-1.02, 1.02): l += [(bloq((x - .05, -.58, .0), (x + .05, .58, .62 if x > 0 else .92), .03), MAD)] + [(T('p', [(x, y, 0), (x, y, 1.06 if x < 0 else .74)], [.055, .05], 10), MAD) for y in (-.56, .56)] + [(bola((x, y, 1.10 if x < 0 else .78), .075, n=2), LAT) for y in (-.56, .56)]
sale('camita', l)
l = []  # la lente: aros de cristal en un armazón de latón
for z, r, b in ((.20, .74, .10), (.42, .92, .11), (.66, 1.02, .12), (.92, 1.06, .13), (1.20, 1.02, .12), (1.44, .92, .11), (1.66, .74, .10)): l.append((T('v', [(r * math.cos(a), r * math.sin(a), z) for a in g], [(b, b * .9)] * 33, 6, lad=(0, 0, 1)), PA((.70, .90, .92), (.88, .98, .98), 3)))
for i in range(8): a = i / 8 * math.tau; l.append((T('a', [(r * math.cos(a), r * math.sin(a), z) for z, r in ((.04, .70), (.42, 1.03), (.92, 1.17), (1.44, 1.03), (1.84, .70))], [.030] * 5, 6), LAT))
for z, r in ((.04, .78), (1.86, .74), (.92, 1.18)): l.append((T('a', [(r * math.cos(a), r * math.sin(a), z) for a in g], [.045] * 33, 8), LAT))
l += [(T('b', [(0, 0, -.62), (0, 0, -.50), (0, 0, -.44), (0, 0, -.06), (0, 0, .02)], [.70, .70, .42, .42, .80], 24), PA((.56, .42, .20), (.86, .64, .28))), (T('t', [(0, 0, 1.86), (0, 0, 2.0), (0, 0, 2.16)], [.72, .42, .06], 24), LAT), (bola((0, 0, .92), .16, (1, 1, 1.6), 3), F(.42, .40, .36))]; sale('lente', l, .7)
sale('manivela', [(T('e', [(0, .0, 0), (0, -.30, 0)], [.06, .06], 12), LAT), (T('b', [(0, -.28, 0), (.42, -.28, 0)], [.045, .038], 10), LAT), (T('p', [(.42, -.24, 0), (.42, -.56, 0)], [.06, .066], 12), F(.86, .26, .22)), (bola((0, -.30, 0), .085, n=3), ORO)], .3)
def hoja_(p, n): return mz(col(.97, .93, .82), col(.86, .74, .54), ss(.46, .56, max(abs(p.x) * .72, abs(p.z))))
l = [(bloq((-.78, .03, -.56), (.78, .09, .56), .03), F(.40, .20, .36))]
for x in (-1, 1): q = np.array([[(x * (.02 + .70 * i / 9), .0 - .075 * math.sin(i / 9 * math.pi) ** .8, z) for i in range(10)] for z in np.linspace(-.5, .5, 5)]); o = rejilla('h', q); aplica(o, 'SOLIDIFY', thickness=.03); l.append((o, hoja_))
sale('album', l, .3)
def farolillo(nom, n=6):
    l = [(T('b', [(0, 0, -.34), (0, 0, -.30), (0, 0, -.26)], [.20, .22, .16], 16), LAT), (T('t', [(0, 0, .26), (0, 0, .30), (0, 0, .42), (0, 0, .47)], [.17, .23, .08, .06], 16), LAT), (T('v', [(0, 0, -.27), (0, 0, -.1), (0, 0, .1), (0, 0, .27)], [.13, .165, .165, .13], 18), F(1., .86, .52, 1)), (T('a', [(.10 * math.cos(a), 0, .55 + .10 * math.sin(a)) for a in g], [.016] * 33, 6), LAT)] + [(T('r', [(.18 * math.cos(a), .18 * math.sin(a), -.28), (.18 * math.cos(a), .18 * math.sin(a), .28)], [.014, .014], 5), LAT) for a in np.linspace(0, math.tau, 5)[:4]]
    sale(nom, l, .2)
farolillo('farolillo')
q = np.array([[(x, .10 * math.sin(x * 11 + .6 * math.sin(z)) + .03 * math.sin(x * 23), z) for x in np.linspace(-.75, .75, 56)] for z in np.linspace(0, -2.5, 60)]); o = rejilla('t', q); aplica(o, 'SOLIDIFY', thickness=.02)
def cor(p, n): i, j = round(p.x / .34), round(p.z / .42); d = V(p.x - i * .34 - (.10 if j % 2 else 0) + .05, 0, p.z - j * .42); r = np.linalg.norm(d); a = math.atan2(d[2], d[0]); e = .070 * (1 + .45 * math.cos(5 * a + 1.57)); return (*mz(col(.20, .24, .52), col(1., .84, .40), ss(e + .012, e - .012, r)), float(ss(0, -2.5, p.z)))
sale('cortina', [(o, cor)], .3)
sale('cerillas', [(bloq((-.20, -.13, 0), (.20, .13, .10), .012), F(.80, .30, .24)), (bloq((-.05, -.115, .015), (.33, .115, .085), .008), F(.90, .82, .62)), (bloq((.21, -.095, .05), (.32, .095, .090), .003), F(.16, .12, .10))], .2)
# --- Lo del tiburón y del abismo
v, f = tubo(curva([(0, 0, .22), (0, 0, .02), (.01, 0, -.16)], 9), [(.115 * math.sqrt(max(0, 1 - ((i - 2.0) / 6.2) ** 2 if i > 2 else 1)) + .004, .045 * (1 - (i / 8.6) ** 2) + .004) if i < 8 else (.012, .006) for i in range(9)], 14, lad=(1, 0, 0)); o = malla('d', v, f); normales(o); sale('diente', [(o, lambda p, n: mz(col(.99, .97, .92), col(.80, .66, .52), ss(.10, .2, p.z)))], .15)
o = suave([T('c', [(0, .10, .62), (0, .09, .30), (0, .08, .02)], [.17, .155, .16], 16), bola((0, -.12, -.06), .18, (.95, 1.7, .72), 4)], .02, 4); diezma(o, 900); sale('bota', [(o, PA((.40, .24, .15), (.58, .38, .24))), (bloq((-.17, -.44, -.23), (.17, .25, -.15), .03), F(.18, .11, .08)), (T('b', [(.175 * math.cos(a), .10 + .175 * math.sin(a), .62) for a in g], [.03] * 33, 6), F(.30, .18, .12))])
HU = PA((.86, .84, .74), (.66, .66, .60), 1.2); l = []  # costillas de ballena
for x in (-1, 1): P = curva([(x * .5, 0, 9.2), (x * 3.2, .1, 8.6), (x * 5.0, .2, 5.4), (x * 4.6, .2, 2.0), (x * 3.3, .1, -.8)], 20); l.append((T('c', P, [(.34 * (1 - .5 * i / 19), .24 * (1 - .4 * i / 19)) for i in range(20)], 10), HU))
l += [(bola((0, 0, 9.35), .85, (1, .8, .72), 3), HU), (T('v', [(0, 0, 9.8), (0, -.2, 11.0)], [(.3, .25), (.1, .06)], 8), HU)]; sale('costilla', l, 1.6)
l = []; random.seed(3)  # coral de cristal: agujas de seis caras que salen de un pie
for i in range(15):
    a, t = az(0, math.tau), az(0, .85) if i else 0; h = az(.7, 1.5) * (1 - t * .45) * (1.5 if i == 0 else 1); d = V(math.sin(t) * math.cos(a), math.sin(t) * math.sin(a), math.cos(t)); b = V(math.cos(a) * .18 * (t > 0), math.sin(a) * .18 * (t > 0), -.12); r = az(.07, .13) * (1.35 if i == 0 else 1); l.append((T('k', [b, b + d * h * .78, b + d * h], [r * .75, r, .004], 6), (lambda q: (lambda p, n: (*q, 0)))(col(.62, .90, 1.) * az(.85, 1.) if i % 3 else col(.86, .74, 1.))))
sale('cristal', l, .8)
o = suave([T('p', [(0, 0, -.7), (0, 0, .1)], [.34, .24], 12), bola((0, 0, .2), .30, (1, 1, .8), 3)], .05, 2); bulto(o, .1, 2.); diezma(o, 400); sale('gusanos', [(o, PA((.30, .30, .36), (.44, .42, .48)))] + [(T('g', curva([(math.cos(a) * .1, math.sin(a) * .1, .1), (math.cos(a) * .26, math.sin(a) * .26, .6), (math.cos(a) * .30, math.sin(a) * .30, h)], 7), [.05] * 7, 7), F(.90, .88, .82)) for a, h in ((.3, 1.2), (1.7, 1.5), (2.9, 1.05), (4.1, 1.4), (5.3, 1.15))] + [(bola((math.cos(a) * .30, math.sin(a) * .30, h + .12), .10, (1, 1, 1.7), 2), F(.96, .20, .22, 1)) for a, h in ((.3, 1.2), (1.7, 1.5), (2.9, 1.05), (4.1, 1.4), (5.3, 1.15))], .5)
v, f = [], []; N_ = 21  # la barca de Penumbra, para verla desde abajo
for i in range(N_):
    t = i / (N_ - 1) * 2 - 1; w = 1.25 * (1 - abs(t) ** 2.6) ** .7 + .02; d = .75 * (1 - abs(t) ** 4) + .02
    for k in range(13): a = math.pi * k / 12; v.append((w * math.cos(a), t * 3.2, .55 + .25 * t * t - d * (math.sin(a) ** .8 if math.sin(a) > 0 else 0) * 1.3))
o = rejilla('b', np.array(v).reshape(N_, 13, 3)); aplica(o, 'SOLIDIFY', thickness=.07); sale('barca', [(o, lambda p, n: MAD(p, n) * (.8 + .2 * (abs((p.z * 5) % 1 - .5) > .08))), (T('q', [(0, y, -.42 + .30 * abs(y / 3.2) ** 3 + .0) for y in np.linspace(-3.1, 3.1, 9)], [.07] * 9, 6), MAD)] + [(bloq((-1.0, y - .16, .40), (1.0, y + .16, .47), .01), MAD) for y in (-1.6, 0, 1.6)], .6)
G.escribe(SAL, 'hondo', espejo=[ES[0], ES[1], y_es, ES[2], ES[3]])
