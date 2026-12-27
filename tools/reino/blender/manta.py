"""Luna, la mantarraya, con ella de buzo encima y las cosas del arrecife: todo modelado en Blender, sin dibujos.
Uso: <python con bpy> tools/reino/blender/manta.py <carpeta de salida>   →  (después hay que pasar luna_piel.py, que pone la piel pintada por Gemini) manta.bin, manta.json y las texturas (piel.webp, traje.webp, luz.webp, grano.webp)
Metros. Aquí: x derecha, y hacia delante, z arriba (Blender); al guardar pasa a x derecha, y arriba, z delante. El aleteo lo hace la app (mantarraya.js)."""
import bpy, bmesh, sys, json, math, random
import numpy as np
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree
from PIL import Image, ImageDraw, ImageFilter
SAL = sys.argv[-1]; random.seed(4); np.random.seed(4)
MED = 2.5  # media envergadura
bpy.ops.wm.read_factory_settings(use_empty=True); COL = bpy.context.scene.collection
def suave(xs, ys, x, n=9):
    g = np.linspace(xs[0], xs[-1], 600); v = np.interp(g, xs, ys)
    for _ in range(3): v = np.convolve(np.pad(v, n, mode='reflect', reflect_type='odd'), np.ones(2 * n + 1) / (2 * n + 1), 'valid')
    return np.interp(x, g, v)
# --- Contorno: borde de delante y de detrás según lo lejos que está del centro
DEL = ([0, .30, .46, .62, .9, 1.3, 1.7, 2.1, 2.38, 2.5], [1.00, 1.00, .96, .80, .66, .46, .20, -.16, -.50, -.74])
DET = ([0, .16, .34, .55, .9, 1.3, 1.7, 2.1, 2.38, 2.5], [-1.20, -1.16, -1.02, -.86, -.66, -.52, -.50, -.60, -.74, -.80])
def alto(x, y):
    """Cuánto sube la espalda y cuánto baja la tripa en un punto."""
    a = np.abs(x); d, t = suave(*DEL, a), suave(*DET, a); c = np.clip((d - y) / np.maximum(d - t, 1e-3), 0, 1)
    foil = 1.9 * (np.sqrt(c) * .62 - .24 * c - .38 * c * c) ; foil = np.maximum(foil, 0) * 2.1
    ala = .075 * np.exp(-(a / 1.5) ** 2) + .012; q = np.clip(1 - ((y + .02) / 1.16) ** 2, 0, 1) ** .62
    cu = .235 * np.exp(-(a / .43) ** 2.4) * q + .05 * np.exp(-(a / .10) ** 2) * q
    borde = np.clip(np.minimum(c, 1 - c) * 9, 0, 1) ** .55
    g = .011 + .003 * borde; return (g + ala * foil + cu * borde), (g + ala * foil * .55 + .15 * np.exp(-(a / .46) ** 2.6) * q * borde)
def malla(nom, v, f):
    m = bpy.data.meshes.new(nom); m.from_pydata([tuple(p) for p in v], [], f); m.update(); o = bpy.data.objects.new(nom, m); COL.objects.link(o); return o
def activa(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
def aplica(o, tipo, **k):
    activa(o); m = o.modifiers.new('m', tipo)
    for a, b in k.items(): setattr(m, a, b)
    bpy.ops.object.modifier_apply(modifier=m.name)
def une(l):
    bpy.ops.object.select_all(action='DESELECT')
    for o in l: o.select_set(True)
    bpy.context.view_layer.objects.active = l[0]; bpy.ops.object.join(); return l[0]
def tubo(puntos, radios, lados=14, plano=None):
    """Un tubo por una lista de puntos; `plano` = (ancho, grueso, vector del ancho) de cada anillo, para las aletas."""
    P = [Vector(p) for p in puntos]; v, f = [], []
    for i, p in enumerate(P):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = Vector(plano[2][i]) if plano else Vector((0, 0, 1)) if abs(t.z) < .9 else Vector((1, 0, 0))
        u = (u - t * u.dot(t)).normalized(); w = t.cross(u)
        for k in range(lados):
            a = k / lados * math.tau; A, B = (plano[0][i], plano[1][i]) if plano else (radios[i], radios[i]); v.append(p + u * math.cos(a) * A + w * math.sin(a) * B)
    for i in range(len(P) - 1):
        for k in range(lados): a, b = i * lados + k, i * lados + (k + 1) % lados; f.append((a, b, b + lados, a + lados))
    f += [tuple(range(lados))[::-1], tuple((len(P) - 1) * lados + k for k in range(lados))]; return v, f
def bola(c, r, s=(1, 1, 1), n=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=n, radius=r, location=c); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o

# --- 🌙 Luna
NX, NC = 150, 46; xs = np.sin(np.linspace(-math.pi / 2, math.pi / 2, NX)) * MED * .999; cs = (1 - np.cos(np.linspace(0, math.pi, NC))) / 2
V, Fa = [], []
for lado in (0, 1):
    for x in xs:
        d, t = suave(*DEL, abs(x)), suave(*DET, abs(x)); y = d + (t - d) * cs; h = alto(np.full(NC, x), y)[lado]; h = h * (0 if abs(x) >= xs[-1] - 1e-6 else 1); z = h if lado == 0 else -h; V += list(zip(np.full(NC, x), y, z))
idx = lambda l, i, j: l * NX * NC + i * NC + j
for i in range(NX - 1):
    for j in range(NC - 1): Fa.append((idx(0, i, j), idx(0, i, j + 1), idx(0, i + 1, j + 1), idx(0, i + 1, j))); Fa.append((idx(1, i, j), idx(1, i + 1, j), idx(1, i + 1, j + 1), idx(1, i, j + 1)))
    for j in (0, NC - 1): q = (idx(0, i, j), idx(0, i + 1, j), idx(1, i + 1, j), idx(1, i, j)); Fa.append(q if j == 0 else q[::-1])
cuerpo = malla('luna', V, Fa); bm = bmesh.new(); bm.from_mesh(cuerpo.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(cuerpo.data); bm.free(); partes = [cuerpo]
for s in (-1, 1):  # las aletas de la cabeza, medio enrolladas, y la aletita de la cola
    n = 13; k = np.linspace(0, 1, n); pts = [(s * (.45 + .05 * math.sin(q * 3) - .17 * q * q), .74 + .68 * q, -.015 - .15 * q * q) for q in k]
    an = [.17 * (1 - .15 * q) * math.sqrt(max(1 - q ** 5, .02)) for q in k]; gr = [.075 * (1 - .72 * q) + .004 for q in k]; pl = [(s * (.25 + .55 * q), 0, 1 - .25 * q) for q in k]; partes.append(malla('cuerno', *tubo(pts, None, 16, (an, gr, pl))))
    partes.append(bola((s * .545, .80, .03), .092, (.62, 1.15, .95)))  # el bulto del ojo
k = np.linspace(0, 1, 8); partes.append(malla('dorsal', *tubo([(0, -1.03 - .20 * q, .05 + .19 * q) for q in k], None, 12, ([.13 * math.sqrt(max(1 - q ** 3, .03)) for q in k], [.022 * (1 - .7 * q) for q in k], [(0, 1, 0)] * 8))))
luna = une(partes); aplica(luna, 'REMESH', mode='VOXEL', voxel_size=.0165)
boca = bola((0, 1.05, -.012), .40, (1, .60, .125), 4); aplica(luna, 'BOOLEAN', operation='DIFFERENCE', object=boca, solver='EXACT'); bpy.data.objects.remove(boca)
aplica(luna, 'REMESH', mode='VOXEL', voxel_size=.0165); aplica(luna, 'SMOOTH', factor=.5, iterations=14); aplica(luna, 'DECIMATE', ratio=min(1, 17000 / (len(luna.data.polygons) * 2)))
aplica(luna, 'TRIANGULATE')
n = 26; k = np.linspace(0, 1, n); cola = malla('cola', *tubo([(0, -1.06 - 2.15 * q, .055 * (1 - q)) for q in k], [.052 * (1 - q) ** 1.15 + .004 for q in k], 8)); aplica(cola, 'TRIANGULATE')
ojos = une([bola((s * .592, .815, .034), .046, (.62, 1, 1), 2) for s in (-1, 1)]); aplica(ojos, 'TRIANGULATE')

# --- Ella, con el traje: boca abajo, agarrada al borde de la cabeza. El casco es el de casco.py y va aparte, para que pueda mirar
def espalda(x, y): return float(alto(np.array([x]), np.array([y]))[0][0])
def caps(a, b, ra, rb, n=7): k = np.linspace(0, 1, n); return tubo([Vector(a).lerp(Vector(b), q) for q in k], [ra + (rb - ra) * q for q in k], 16)
CASCO = (0, .475, espalda(0, .36) + .505); cad = Vector((0, .02, espalda(0, 0) + .125)); cue = Vector((0, .345, espalda(0, .36) + .255)); T = []
def pon(*a): T.append(malla('t', *caps(*a)))
def junta(c, r, s=(1, 1, 1)): T.append(bola(c, r, s))
pon(cad, cue, .150, .148); junta(cad + Vector((0, -.05, .015)), .168, (1.05, .95, .86)); junta(cue, .158, (1.15, .9, .85))
junta(Vector((0, .385, cue.z + .045)), .150, (1.15, .9, .9))
for s in (-1, 1):
    h = cue + Vector((s * .155, -.015, -.01)); co = Vector((s * .315, .52, espalda(.315, .52) + .155)); ma = Vector((s * .285, .825, espalda(.285, .82) + .046))
    junta(h, .082); pon(h, co, .080, .072); junta(co, .075); pon(co, ma, .074, .068)
    ro = Vector((s * .245, -.20, espalda(.245, -.2) + .085)); to = Vector((s * .205, -.47, espalda(.2, -.47) + .088)); pon(cad + Vector((s * .085, -.06, 0)), ro, .108, .092); junta(ro, .094); pon(ro, to, .092, .084)
traje = une(T); aplica(traje, 'REMESH', mode='VOXEL', voxel_size=.010); aplica(traje, 'SMOOTH', factor=.5, iterations=9)
traje.data.update(); nor = [v.normal.copy() for v in traje.data.vertices]
for v, q in zip(traje.data.vertices, nor):  # las arrugas de la lona, más en codos, rodillas y cintura
    p = v.co; a = 0
    for c, r in ((.34, .10), (.0, .10)): a += math.exp(-((p.y - c) / r) ** 2) * .4
    a += math.exp(-((p.y + .2) / .09) ** 2) + math.exp(-((p.y - .52) / .09) ** 2) * (abs(p.x) > .2); w = noise.noise(Vector((p.x * 9, p.y * 34, p.z * 15))) ; w2 = noise.noise(Vector((p.x * 14 + 4, p.y * 13, p.z * 12)))
    v.co = p + q * ((abs(w) * -.020 + .006) * min(a, 1.2) + w2 * .007 - (.013 if abs(p.y - .105 - p.z * .1) < .022 else 0))
def cosa(o, col, tris): aplica(o, 'DECIMATE', ratio=min(1, tris / max(1, sum(len(f.vertices) - 2 for f in o.data.polygons)))); aplica(o, 'TRIANGULATE'); o['col'] = col; return o
cosa(traje, 0, 5200); X = []
for s in (-1, 1):
    y0 = -.47; z = espalda(.205, y0); q = [malla('b', *caps((s * .205, y0 + .03, z + .088), (s * .20, y0 - .10, z + .092), .083, .076)), bola((s * .20, y0 - .125, z + .070), .078, (.92, .8, 1.0)), bola((s * .20, y0 - .15, z - .0 + .012), .075, (.85, .62, .75))]
    b = une(q); aplica(b, 'REMESH', mode='VOXEL', voxel_size=.010); aplica(b, 'SMOOTH', factor=.5, iterations=3); X.append(cosa(b, 1, 700))  # botas
    z = espalda(.285, .84); m = [bola((s * .285, .845, z + .040), .046, (.95, 1.1, .75)), malla('d', *caps((s * .288, .74, espalda(.285, .76) + .058), (s * .285, .845, z + .040), .042, .038, 5))] + [malla('d', *caps((s * (.255 + .021 * i), .87, z + .036), (s * (.25 + .024 * i), .945 - .012 * abs(i - 1.5), espalda(.27, .93) + .010), .0155, .0125, 4)) for i in range(4)] + [malla('d', *caps((s * .25, .83, z + .04), (s * .222, .885, z + .022), .017, .014, 4))]
    b = une(m); aplica(b, 'REMESH', mode='VOXEL', voxel_size=.0065); aplica(b, 'SMOOTH', factor=.5, iterations=3); X.append(cosa(b, 2, 700))  # manos
q = [Vector((.168 * math.cos(a) * 1.0, .115 + .012 * math.sin(a), cad.z + .04 + .150 * math.sin(a))) for a in np.linspace(0, math.tau, 33)]; X.append(cosa(malla('c', *tubo(q, None, 8, ([.030] * 33, [.010] * 33, [(0, 1, 0)] * 33))), 3, 500))  # el cinturón

# --- El arrecife: cada cosa con su color en los vértices
def ruido(p, e, o=4): return sum(noise.noise(Vector(p) * e * 2 ** i) / 2 ** i for i in range(o))
def pinta(o, f, tris): aplica(o, 'DECIMATE', ratio=min(1, tris / max(1, sum(len(q.vertices) - 2 for q in o.data.polygons)))); aplica(o, 'TRIANGULATE'); o['pinta'] = 1; C[o.name] = f; return o
C = {}; ROCA = lambda p, n: np.array([.36, .37, .36]) * (1 + .5 * ruido(p, 1.1)) * (.75 + .25 * n.z) + np.array([.10, .02, .09]) * max(0, ruido(p, .8) * 2) + np.array([-.02, .10, .02]) * max(0, n.z) * max(0, ruido(p + Vector((9, 0, 0)), .9) + .3)
def roca(nom, s, sem, tris):
    o = bola((0, 0, 0), 1, s, 5); o.name = nom
    for v in o.data.vertices: q = v.co.normalized() + Vector((sem, 0, 0)); v.co *= 1 + .42 * ruido(q, 1.0, 5) - .20 * abs(noise.noise(q * 3.1)); v.co.z = max(v.co.z, -.35 * s[2])
    return pinta(o, ROCA, tris)
R = [roca('roca1', (1.5, 1.2, 1.0), 3, 900), roca('roca2', (1, 1.3, 1.9), 11, 900)]
o = malla('arco', *tubo([(6.0 * math.cos(a), 0.5 * math.sin(a * 2), 6.6 * math.sin(a)) for a in np.linspace(-.22, math.pi + .22, 70)], [1.75 + .5 * math.cos(a * 2) for a in np.linspace(0, math.pi, 70)], 40))
for v in o.data.vertices: q = v.co.copy(); a = math.atan2(q.z, q.x); e = Vector((6 * math.cos(a), 0, 6.6 * math.sin(a))); v.co = e + (q - e) * (1 + .55 * ruido(q + Vector((30, 0, 0)), .42, 5) - .15 * abs(noise.noise(q * 1.3)))
R.append(pinta(o, ROCA, 3600))
o = bola((0, 0, .25), 1, (1, 1, .8), 6); o.name = 'cerebro'
for v in o.data.vertices: q = v.co.copy(); w = noise.noise(q * 2.2) * 2.6 + noise.noise(q * 4.1 + Vector((5, 0, 0))) * 1.4; v.co *= 1 + .035 * math.sin(w * 9) + .07 * noise.noise(q * 1.1); v.co.z = max(v.co.z, -.15)
R.append(pinta(o, lambda p, n: np.array([.95, .66, .30]) * (.62 + .5 * max(0, (p - Vector((0, 0, .25))).length - .78)) * (.9 + .3 * ruido(p, 2)), 1500))
def mesa(z, r, x): 
    v, f = [], []; A, B = 40, 9
    for l in (1, 0):
        for i in range(B):
            for k in range(A): a = k / A * math.tau; q = i / (B - 1); d = r * q * (1 + .16 * noise.noise(Vector((math.cos(a) * 1.4 + x, math.sin(a) * 1.4, z)))); v.append((x + d * math.cos(a), d * math.sin(a), z + .18 * q * q + (.05 + .05 * (1 - q)) * l + .025 * noise.noise(Vector((d * math.cos(a) * 6, d * math.sin(a) * 6, 1)))))
        for i in range(B - 1):
            for k in range(A): a, b = i * A + k, i * A + (k + 1) % A; o = 0 if l else A * B; f.append((o + a, o + a + A, o + b + A, o + b) if l else (o + a, o + b, o + b + A, o + a + A))
    f += [((B - 1) * A + k, A * B + (B - 1) * A + k, A * B + (B - 1) * A + (k + 1) % A, (B - 1) * A + (k + 1) % A) for k in range(A)]; return v, f
o = une([malla('mesa', *mesa(.95, 1.15, 0)), malla('m', *mesa(.55, .8, .75)), malla('m', *tubo([(0, 0, -.2), (0, 0, .4), (0, 0, .98)], [.34, .16, .42], 12)), malla('m', *tubo([(.5, 0, -.2), (.7, 0, .3), (.75, 0, .58)], [.2, .1, .3], 10))]); o.name = 'mesa'
R.append(pinta(o, lambda p, n: np.array([.72, .40, .80]) * (.75 + .5 * min(1, math.hypot(p.x, p.y) / 1.2) ** 3) * (1.1 if n.z > .3 else .6), 1500))
L = []
def rama(p, d, r, l, n):
    q = p + d * l; L.append(malla('ramas', *tubo([p, p.lerp(q, .5) + Vector((random.uniform(-.03, .03), random.uniform(-.03, .03), 0)), q], [r, r * .86, r * .70], 6)))
    if n == 0: L.append(bola(q, r * .74, n=1)); return
    for i in range(random.choice((2, 3))): rama(q, (d + Vector((random.uniform(-.75, .75), random.uniform(-.75, .75), random.uniform(0, .45)))).normalized(), r * .72, l * .80, n - 1)
for i in range(6): a = i / 6 * math.tau; rama(Vector((.12 * math.cos(a), .12 * math.sin(a), -.1)), Vector((.75 * math.cos(a), .75 * math.sin(a), 1)).normalized(), .075, .42, 3)
o = une(L); R.append(pinta(o, lambda p, n: np.array([1.0, .42, .30]) * (.55 + .28 * p.z) + np.array([.35, .32, .28]) * max(0, min(1, (p.length - 1.0) * 1.8)), 1500))
L = []
for i in range(7):
    a = i * 2.4; d = .10 + .055 * i; h = random.uniform(.6, 1.35); b = Vector((d * math.cos(a), d * math.sin(a), -.1)); t = b + Vector((.16 * math.cos(a), .16 * math.sin(a), h)); k = [(0, .085), (.4, .10), (.85, .125), (1, .135), (.985, .10), (.6, .07)]; L.append(malla('tubos', *tubo([b.lerp(t, q) for q, _ in k], [r for _, r in k], 11)))
o = une(L); R.append(pinta(o, lambda p, n: np.array([1.0, .78, .16]) * (.55 + .42 * p.z), 1000))
L = []
for i in range(46):  # anémona
    a, d = i * 2.4, .05 * math.sqrt(i); b = Vector((d * math.cos(a), d * math.sin(a), .1)); e = Vector((math.cos(a) * d * 1.7, math.sin(a) * d * 1.7, .36)); L.append(malla('anemona', *tubo([b, b + e * .5 + Vector((0, 0, .06)), b + e], [.022, .021, .026], 5)))
L.append(bola((0, 0, 0), .34, (1, 1, .55), 2)); o = une(L); R.append(pinta(o, lambda p, n: np.array([.45, .90, .62]) * (.45 + 1.1 * p.z) + np.array([.35, .1, .30]) * max(0, p.z - .38) * 4, 950))

# --- Guardar. Sombra propia de cada vértice (cuánto cielo ve), con todo lo que tiene cerca
DIRS = [Vector((math.sqrt(1 - z * z) * math.cos(i * 2.39996), math.sqrt(1 - z * z) * math.sin(i * 2.39996), z)) for i, z in ((i, 1 - (i + .5) / 40) for i in range(40))]
def arbol(l):
    v, f = [], []
    for o in l: b = len(v); v += [q.co.copy() for q in o.data.vertices]; f += [tuple(b + i for i in p.vertices) for p in o.data.polygons]
    return BVHTree.FromPolygons(v, f)
def sombra(p, n, arb, lejos):
    t = n.to_track_quat('Z', 'Y'); s = 0
    for d in DIRS: s += arb.ray_cast(p + n * lejos * .012, t @ d, lejos)[0] is None
    return s / len(DIRS)
ANC, LAR = 5.2, 2.6  # lo que ocupa cada cara de Luna en su textura: arriba, la espalda; abajo, la tripa
def uvLuna(p, n): n = Vector((0, 0, 1)) if p.y > .97 and abs(p.x) > .27 else n; u = (p.x + ANC / 2) / ANC; v = (LAR / 2 + .28 - p.y) / LAR; return (min(max(u, 0), 1), min(max(v, .002), .998) / 2 + (0 if n.z > 0 else .5))
bloques, info = [], {}; pos = 0
def guarda(nom, vs, ns, uv, ao, col, tri, esc):
    global pos
    n = len(vs); a = np.zeros(n, dtype=[('p', '<i2', 3), ('a', '<i2'), ('n', 'i1', 4), ('u', '<u2', 2), ('c', 'u1', 4)]); V = np.array(vs, dtype=float)[:, [0, 2, 1]]; N = np.array(ns, dtype=float)[:, [0, 2, 1]]
    a['p'] = np.round(V / esc * 32767); a['a'] = np.round(np.array(ao) * 32767); a['n'][:, :3] = np.round(N * 127); a['u'] = np.round(np.clip(np.array(uv), 0, 1) * 65535); a['c'] = np.round(np.clip(np.array(col), 0, 1) * 255)
    t = np.array(tri, dtype='<u2')[:, ::-1].ravel(); b = a.tobytes() + t.tobytes(); b += b'\0' * (-len(b) % 4); info[nom] = {'en': pos, 'vertices': n, 'indices': len(t), 'escala': esc}; bloques.append(b); pos += len(b); print(nom, n, len(t) // 3)
def saca(l, uvde, arb, lejos, colde):
    """Una malla con sus vértices repetidos donde la textura se corta."""
    vs, ns, us, ao, co, tri, visto = [], [], [], [], [], [], {}
    for k, o in enumerate(l):
        m = o.data; S = [None] * len(m.vertices)
        for f in m.polygons:
            c = []
            for i in f.vertices:
                q = m.vertices[i]; key = (k, i) + ((f.normal.z > 0 or (q.co.y > .97 and abs(q.co.x) > .27),) if uvde is uvLuna and o is luna else ())
                if key not in visto:
                    if S[i] is None: S[i] = sombra(q.co, q.normal, arb, lejos)
                    visto[key] = len(vs); vs.append(q.co[:]); ns.append(q.normal[:]); us.append(uvde(q.co, f.normal if o is luna else o)); ao.append(S[i]); co.append(colde(o, q))
                c.append(visto[key])
            tri.append(c)
    return vs, ns, us, ao, co, tri
todo = arbol([luna, traje] + X + [bola(CASCO, .20, n=2)])
def uvL(p, n):
    if n is cola: return (.985, .30 + .15 * min(1, (-p.y - 1.06) / 2.15))
    if n is ojos: s = 1 if p.x > 0 else -1; return (.05 + (p.y - .815) * .8, .055 - (p.z - .034) * 1.0)
    return uvLuna(p, n)
_l = saca([luna], uvLuna, todo, .5, lambda o, q: (0, 0, 0, 0)); _c = saca([cola, ojos], uvL, todo, .3, lambda o, q: (0, 1 if o is ojos else 0, 0, 0)); b = len(_l[0]); guarda('luna', *[a + c for a, c in zip(_l[:5], _c[:5])], _l[5] + [[i + b for i in t] for t in _c[5]], 3.3)

# El traje: su textura se reparte sola (Blender) y se pinta por el sitio de cada punto en 3D
ella = [traje] + X
for i, o in enumerate(ella):
    at = o.data.attributes.new('que', 'INT', 'FACE')
    for f in at.data: f.value = o['col']
ella = une(ella); activa(ella); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.006); bpy.ops.object.mode_set(mode='OBJECT')
m = ella.data; UV = m.uv_layers.active.data; QUE = [a.value for a in m.attributes['que'].data]; TT = 1024; POS = np.zeros((TT, TT, 3)); HAY = np.zeros((TT, TT), bool); CQ = np.zeros((TT, TT), int)
vs, ns, us, ao, co, tri, visto = [], [], [], [], [], [], {}; S = {}
for f in m.polygons:
    c = []; uvs = [UV[l].uv for l in f.loop_indices]; ps = [m.vertices[i].co for i in f.vertices]
    for i, u in zip(f.vertices, uvs):
        key = (i, round(u.x, 5), round(u.y, 5))
        if key not in visto:
            q = m.vertices[i]
            if i not in S: S[i] = sombra(q.co, q.normal, todo, .35)
            visto[key] = len(vs); vs.append(q.co[:]); ns.append(q.normal[:]); us.append((u.x, 1 - u.y)); ao.append(S[i]); co.append((QUE[f.index] / 3, 0, 0, 0))
        c.append(visto[key])
    tri.append(c); A = np.array([(u.x * TT, (1 - u.y) * TT) for u in uvs]); lo = np.maximum(np.floor(A.min(0)).astype(int) - 2, 0); hi = np.minimum(np.ceil(A.max(0)).astype(int) + 2, TT - 1); gx, gy = np.meshgrid(np.arange(lo[0], hi[0] + 1) + .5, np.arange(lo[1], hi[1] + 1) + .5)
    d = (A[1][0] - A[0][0]) * (A[2][1] - A[0][1]) - (A[2][0] - A[0][0]) * (A[1][1] - A[0][1])
    if abs(d) < 1e-9: continue
    b1 = ((gx - A[0][0]) * (A[2][1] - A[0][1]) - (A[2][0] - A[0][0]) * (gy - A[0][1])) / d; b2 = ((A[1][0] - A[0][0]) * (gy - A[0][1]) - (gx - A[0][0]) * (A[1][1] - A[0][1])) / d; e = 1.6 / max(1, math.sqrt(abs(d))); s = (b1 > -e) & (b2 > -e) & (b1 + b2 < 1 + e); den = (b1 >= 0) & (b2 >= 0) & (b1 + b2 <= 1); Y, Xx = gy[s].astype(int), gx[s].astype(int); ok = den[s] | ~HAY[Y, Xx]
    P = sum(np.array(p)[None] * w[s][:, None] for p, w in zip(ps, (1 - b1 - b2, b1, b2))); POS[Y[ok], Xx[ok]] = P[ok]; CQ[Y[ok], Xx[ok]] = QUE[f.index]; HAY[Y[den[s]], Xx[den[s]]] = True
guarda('ella', vs, ns, us, ao, co, tri, 1.2)
for o in R:
    f = C[o.name]; e = max(max(abs(c) for c in v.co) for v in o.data.vertices) * 1.001; g = {'arco': 2.2}.get(o.name, .7); vs, ns, us, ao, co, tri = saca([o], lambda p, n: (0, 0), arbol([o]), g, lambda o, q: (*f(q.co, q.normal), 1)); guarda(o.name.split('.')[0], vs, ns, us, ao, co, tri, e)
open(SAL + '/manta.bin', 'wb').write(b''.join(bloques)); json.dump({'mallas': info, 'casco': [CASCO[0], CASCO[2], CASCO[1]], 'medio': MED}, open(SAL + '/manta.json', 'w')); print('bytes', pos)

# --- Pinturas (provisionales: la buena de Luna y del traje será de Gemini)
def ondas(h, w, pasos, sem=0):
    r = np.random.RandomState(sem); a = np.zeros((h, w)); k = 1.
    for p in pasos: q = Image.fromarray(r.rand(max(2, h // p + 2), max(2, w // p + 2)).astype('float32')).resize((w + 2 * p, h + 2 * p), Image.BICUBIC); a += np.array(q)[p:p + h, p:p + w] * k; k *= .55
    return (a - a.min()) / np.ptp(a)
W, H = 2048, 1024; X_, Y_ = np.meshgrid((np.arange(W) + .5) / W * ANC - ANC / 2, LAR / 2 + .28 - (np.arange(H) + .5) / H * LAR); a = np.abs(X_); d, t = suave(*DEL, a), suave(*DET, a); c = np.clip((d - Y_) / np.maximum(d - t, 1e-3), 0, 1); mm = lambda e0, e1, v: (lambda q: q * q * (3 - 2 * q))(np.clip((v - e0) / (e1 - e0), 0, 1))
n1, n2, n3 = ondas(H, W, [260, 120, 60, 30], 1), ondas(H, W, [26, 12, 6], 2), ondas(H, W, [90, 40, 20, 10], 3)
mez = lambda A, B, k: A * (1 - k[..., None]) + np.array(B) * k[..., None]
top = np.ones((H, W, 3)) * [.060, .105, .165]; top = mez(top, [.115, .185, .265], mm(.35, .8, n1) * .8); top *= (.80 + .40 * n2)[..., None]
hom = mm(.0, .17, .20 - np.abs((Y_ - (.62 - .52 * (a - .5))) - .02) + (n3 - .5) * .16) * mm(.50, .68, a) * mm(1.75, 1.05, a); top = mez(top, [.74, .81, .86], hom * .92)  # las dos manchas claras de los hombros
top = mez(top, [.33, .43, .52], mm(.10, .0, 1 - c + (n3 - .5) * .10) * mm(.5, .9, a) * .8); top = mez(top, [.30, .40, .50], mm(.05, .0, c) * mm(.55, .8, a) * .55); top = mez(top, [.02, .04, .07], mm(2.1, 2.5, a) * .55); top = mez(top, [.022, .045, .075], np.exp(-(a / .05) ** 2) * mm(.6, -.2, Y_) * .5)
im = Image.fromarray((np.clip(top, 0, 1) * 255).astype('uint8')); g = Image.new('L', (W * 2, H * 2), 0); dr = ImageDraw.Draw(g); pp = lambda x, y: ((x + ANC / 2) / ANC * W * 2, (LAR / 2 + .28 - y) / LAR * H * 2); r = np.random.RandomState(8)
for i in range(420):  # manchitas como estrellas
    x, y = r.uniform(.15, 2.3), r.uniform(-1, .75); D_, T_ = suave(*DEL, x), suave(*DET, x)
    if T_ + .07 < y < D_ - .09 and not (x < .42 and y < -.15): s = r.choice((-1, 1)); q = r.choice([.006, .008, .011, .016, .024], p=[.4, .28, .18, .1, .04]) * W * 2 / ANC; u, v = pp(s * x, y); dr.ellipse((u - q, v - q * r.uniform(.7, 1.1), u + q, v + q), fill=int(r.uniform(130, 235)))
u, v = pp(0, -.55); q = .215 * W * 2 / ANC; dr.ellipse((u - q, v - q, u + q, v + q), fill=250); q2 = q * .86; dr.ellipse((u - q2 + q * .40, v - q2 - q * .16, u + q2 + q * .40, v + q2 - q * .16), fill=0)  # 🌙 la luna que le da el nombre
g = np.array(g.filter(ImageFilter.GaussianBlur(2.2)).resize((W, H), Image.LANCZOS)) / 255.; g = np.clip(g * (1.0 + (n2 - .5) * .7), 0, 1); top = mez(top, [.86, .91, .93], g * .93)
bot = np.ones((H, W, 3)) * [.86, .88, .87]; bot = mez(bot, [.70, .74, .77], mm(.4, .9, n1) * .5); bot *= (.93 + .12 * n2)[..., None]; bot = mez(bot, [.20, .26, .33], mm(.17, .02, 1 - c + (n3 - .5) * .14) * mm(.7, 1.2, a) * .85); bot = mez(bot, [.16, .21, .28], mm(2.0, 2.45, a + (n3 - .5) * .3) * .9); bot = mez(bot, [.25, .30, .36], mm(.05, .0, c) * mm(.7, 1.1, a) * .7)
bot = mez(bot, [.065, .11, .165], mm(.72, .93, Y_ + (n3 - .5) * .10) * mm(.24, .33, a))
g = Image.new('L', (W * 2, H * 2), 0); dr = ImageDraw.Draw(g)
for i in range(70): s, x, y = r.choice((-1, 1)), abs(r.normal(.35, .28)), r.uniform(-.95, -.2); q = r.choice([.012, .02, .032, .045]) * W * 2 / ANC; u, v = pp(s * x, y); dr.ellipse((u - q, v - q * .8, u + q, v + q), fill=int(r.uniform(120, 220)))
g = np.array(g.filter(ImageFilter.GaussianBlur(3)).resize((W, H), Image.LANCZOS)) / 255.; bot = mez(bot, [.17, .20, .25], g * .85); br = Image.new('L', (W * 2, H * 2), 0); dr = ImageDraw.Draw(br)
for s in (-1, 1):
    for i in range(5): y0 = .56 - .135 * i; l = .25 - .022 * i; dr.line([pp(s * (.13 + .02 * i + l * q), y0 + .055 * math.sin(q * 2.6) - .05 * q) for q in np.linspace(0, 1, 14)], fill=255, width=17, joint='curve')  # las branquias
b1 = np.array(br.filter(ImageFilter.GaussianBlur(4)).resize((W, H), Image.LANCZOS)) / 255.; b2 = np.array(br.filter(ImageFilter.GaussianBlur(26)).resize((W, H), Image.LANCZOS)) / 255.; bot = mez(bot, [.52, .56, .60], b2 * .9); bot = mez(bot, [.10, .10, .13], b1 * .95)
al = np.concatenate([mm(-.004, .010, np.minimum(d - Y_, Y_ - t))] * 2) * np.concatenate([a < MED] * 2); PI_ = np.concatenate([top, bot]); q = np.hypot(*np.meshgrid((np.arange(W) + .5) / W - .05, ((np.arange(2 * H) + .5) / (2 * H) - .055)))[...]; e = q < .062
ojo = np.where((q < .021)[..., None], [.01, .012, .02], np.where((q < .037)[..., None], [.13, .10, .07], [.03, .05, .08])); PI_[e] = ojo[e]; PI_[int(.28 * 2 * H):int(.47 * 2 * H), int(.965 * W):] = [.05, .085, .13]
Image.fromarray((np.clip(PI_, 0, 1) * 255).astype('uint8')).save(SAL + '/piel.webp', quality=88); Image.fromarray((al[:H] * 255).astype('uint8')).resize((512, 256), Image.LANCZOS).filter(ImageFilter.GaussianBlur(4)).save(SAL + '/silueta.webp', quality=80)
P = POS; x, y, z = P[..., 0], P[..., 1], P[..., 2]; g1 = ondas(TT, TT, [60, 26, 12], 5); g2 = np.random.RandomState(3).rand(TT, TT); tr = np.ones((TT, TT, 3)) * [.80, .73, .58]; tr *= (.82 + .30 * g1 + .07 * g2)[..., None]; cose = lambda v, a_: (np.abs(v) < .0035) * (np.sin(a_ * 420) > -.2)
def parche(cx, cy, cz, l, col):
    global tr
    q = (np.abs(x - cx - .2 * (y - cy)) < l) & (np.abs(y - cy + .2 * (x - cx)) < l) & (np.abs(z - cz) < .09); bo = q & ((np.abs(x - cx - .2 * (y - cy)) > l * .80) | (np.abs(y - cy + .2 * (x - cx)) > l * .80)); tr[q] = np.array(col) * (.8 + .4 * g1[q])[:, None]; tr[bo & (np.sin((x + y) * 700) > .1)] = [.93, .87, .72]
MO = [.45, .20, .24]; tr[cose(x, y) & (y > .13)] = [.45, .37, .27]; parche(-.075, .24, cad.z + .17, .037, MO); parche(.095, -.075, cad.z + .13, .042, MO); parche(-.235, -.21, espalda(.235, -.2) + .175, .040, MO); parche(.30, .60, espalda(.3, .6) + .20, .033, MO)
pu = (y > .735) & (y < .765) & (np.abs(x) > .2); tr[pu] *= .72; tr[(np.abs(y + .425) < .012)] *= .62
bota = np.ones_like(tr) * [.20, .21, .24] * (.75 + .5 * g1)[..., None]; suela = y < -.655; bota[suela] = [.09, .09, .10]; co_ = (np.abs(y + .505) < .011) | (np.abs(y + .565) < .011); bota[co_] = [.36, .22, .13]; mano = np.ones_like(tr) * [.93, .68, .55] * (.95 + .08 * g1)[..., None]; cin = np.ones_like(tr) * [.33, .19, .11] * (.75 + .5 * g1)[..., None]
out = np.choose(CQ[..., None], [tr, bota, mano, cin]); lle = np.any(POS != 0, axis=-1); out[~lle] = [.62, .56, .45]; Image.fromarray((np.clip(out, 0, 1) * 255).astype('uint8')).save(SAL + '/traje.webp', quality=88)
# La red de luz del sol en el fondo y el grano de la roca: se repiten sin que se note
N_ = 512; r = np.random.RandomState(6); pt = r.rand(46, 2); gx, gy = np.meshgrid((np.arange(N_) + .5) / N_, (np.arange(N_) + .5) / N_); wx = gx + .018 * np.sin(math.tau * (gy * 2 + gx)) + .012 * np.sin(math.tau * (gy * 5)); wy = gy + .018 * np.sin(math.tau * (gx * 2 - gy)) + .012 * np.sin(math.tau * gx * 4); D_ = np.stack([np.hypot((wx - px + .5) % 1 - .5, (wy - py + .5) % 1 - .5) for px, py in pt]); D_.sort(0); k = D_[1] - D_[0]; l = np.exp(-k * 62) * .85 + np.exp(-k * 17) * .30; Image.fromarray((np.clip(l, 0, 1) * 255).astype('uint8')).save(SAL + '/luz.webp', quality=86)
fr = np.fft.fft2(r.randn(N_, N_)); f = np.hypot(np.fft.fftfreq(N_)[:, None], np.fft.fftfreq(N_)[None]) + 1 / N_; g = np.real(np.fft.ifft2(fr / f ** 1.15)); g = (g - g.mean()) / g.std() * .17 + .5; Image.fromarray((np.clip(g, 0, 1) * 255).astype('uint8')).save(SAL + '/grano.webp', quality=86)
