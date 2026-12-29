"""Lo que rodea a Mamá Dragón en la prueba del rescate: la cesta y el farol, el bebé dragón, ella con la capa (sin cara: la pone la app), las islas y el castillo de faroles. Sin dibujos.
Uso: <python con bpy> tools/reino/blender/rescate.py <carpeta de salida> [carpeta para fotos de prueba]  →  rescate.bin y rescate.json"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from util import *
A = sys.argv[1:]; SAL = A[0]; FOTO = A[1] if len(A) > 1 else None; limpia(); random.seed(5); np.random.seed(5); G = Guarda(); VER = []; FAR = {}
def col(*c): return np.array(c, float)
def mz(a, b, k): return a + (b - a) * float(k)
def sale(nom, objs, lejos, uvde=None):
    """objs = [(objeto, color(p, n) → (r, g, b, a))]. a = lo que brilla solo."""
    arb = arbol([o for o, _ in objs]); vs, ns, us, ao, co, tri = [], [], [], [], [], []
    for o, f in objs:
        if any(len(q.vertices) > 3 for q in o.data.polygons): aplica(o, 'TRIANGULATE')
        b = len(vs); m = o.data; at = m.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        for i, v in enumerate(m.vertices): c = f(v.co, v.normal); c = (*c, 0) if len(c) == 3 else c; vs.append(v.co[:]); ns.append(v.normal[:]); us.append(uvde(v.co) if uvde else (0, 0)); ao.append(sombra(v.co, v.normal, arb, lejos)); co.append(c); at.data[i].color = (*[max(0, float(x)) ** 2 for x in c[:3]], 1)
        tri += [[b + i for i in q.vertices] for q in m.polygons]
        for q in m.polygons: q.use_smooth = True
        VER.append((nom, o))
    e = max(max(abs(c) for c in v) for v in vs) * 1.001; G.pon(nom, vs, ns, us, ao, co, tri, e)
F = lambda *c: (lambda p, n: c)
# --- La cesta: mimbre de verdad (tiras que pasan por delante y por detrás), con su borde y sus cuerdas
R0, R1, AL = .60, .78, .82; mim = lambda p, n: np.append(col(.62, .42, .22) * (.75 + .5 * ruido(p, 7, 2) * .5 + .25), 0); l = []
for i in range(11):
    z = .04 + i * AL / 11; r = R0 + (R1 - R0) * z / AL; P = [((r + .022 * math.cos(k / 2 * math.pi + i * math.pi)) * math.cos(k / 72 * math.tau), (r + .022 * math.cos(k / 2 * math.pi + i * math.pi)) * math.sin(k / 72 * math.tau), z) for k in range(73)]; l.append((T('m', P, [(.020, .040)] * 73, 6), mim))
for k in range(36): a = k / 36 * math.tau; l.append((T('v', [(R0 * math.cos(a), R0 * math.sin(a), 0), (R1 * math.cos(a), R1 * math.sin(a), AL)], [.020, .020], 6), mim))
l.append((T('borde', [((R1 + .01) * math.cos(k / 48 * math.tau), (R1 + .01) * math.sin(k / 48 * math.tau), AL + .02) for k in range(49)], [.055] * 49, 10), lambda p, n: np.append(col(.50, .30, .15) * (.8 + .5 * (math.sin(math.atan2(p.y, p.x) * 60 + p.z * 40) > 0)), 0)))
l.append((T('suelo', [(0, 0, .0), (0, 0, .05)], [R0, R0], 28), mim)); sale('cesta', l, .5)
ALT = 2.75; l = []  # cuerdas y aro de abajo del farol
for k in range(6): a = (k + .5) / 6 * math.tau; l.append((T('c', [(R1 * math.cos(a), R1 * math.sin(a), AL), (.88 * math.cos(a), .88 * math.sin(a), ALT)], [.014, .014], 5), F(.66, .54, .36)))
sale('cuerdas', l, .4)
# --- El farol: papel cosido a trozos, con sus costillas. Origen en su boca; la app lo enciende y lo rasga
def far(z): return float(np.interp(z, *curva([(0, .86), (.5, 1.25), (1.4, 1.95), (2.6, 2.35), (3.8, 2.15), (4.7, 1.45), (5.05, .5), (5.10, .02)], 60).T))
NA, NZ = 60, 30; PAR = [col(.98, .86, .62), col(.96, .62, .42), col(.96, .78, .46), col(.80, .72, .90), col(.98, .92, .78), col(.72, .86, .80)]; v, f, c, uv = [], [], [], []
zs = [5.10 * (1 - math.cos(i / (NZ - 1) * math.pi)) / 2 for i in range(NZ)]
for i, z in enumerate(zs):
    for k in range(NA + 1): a = k / NA * math.tau; r = far(z) * (1 - .055 * abs(math.sin(a * 6)) ** .5 * 0 + .035 * abs(math.sin(a * 6))) ; v.append((r * math.cos(a), r * math.sin(a), z)); uv.append((k / NA, z / 5.1))
f = [(i * (NA + 1) + k, i * (NA + 1) + k + 1, (i + 1) * (NA + 1) + k + 1, (i + 1) * (NA + 1) + k) for i in range(NZ - 1) for k in range(NA)]
o = malla('farol', v, f); aplica(o, 'TRIANGULATE'); arb = arbol([o]); G.pon('farol', v, [q.normal[:] for q in o.data.vertices], uv, [1] * len(v), [(1, 1, 1, 1)] * len(v), [q.vertices[:] for q in o.data.polygons], 5.2)
at = o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); [setattr(d, 'color', (.9, .5, .2, 1)) for d in at.data]; VER.append(('farol', o))
# --- El bebé dragón. Cabeza aparte para que mire. Origen de la cabeza: el cuello
VE, CL, CR, TU, LI, NEG = col(.42, .68, .36), col(.60, .80, .46), col(.96, .87, .62), col(.20, .55, .52), col(.66, .50, .76), col(.03, .03, .04)
c = [bola((0, 0, .10), .22, (1, .92, 1.05), 4), bola((0, .02, .33), .15, (1, .95, 1), 4)]
for s in (-1, 1): c += [T('b', [(s * .15, .06, .30), (s * .19, .19, .27), (s * .15, .30, .28)], [.065, .058, .055], 12), bola((s * .15, .31, .275), .068, (1, 1, .8), 3)] + [bola((s * (.15 + .035 * k), .36, .265), .030, (1, 1.3, .9), 2) for k in (-1, 0, 1)]
o = une(c); aplica(o, 'REMESH', mode='VOXEL', voxel_size=.013); aplica(o, 'SMOOTH', factor=.5, iterations=6); diezma(o, 2200); l = [(o, lambda p, n: mz(mz(VE, CL, ss(.1, .5, ruido(p, 5, 3))), CR, ss(.10, .06, abs(p.x)) * ss(.02, .08, p.y) * (p.y < .22)))]
for s in (-1, 1):
    B = np.array([(s * .10, -.12, .30), (s * .30, -.20, .52), (s * .52, -.24, .50)]); D = np.array([(s * .10, -.14, .18), (s * .27, -.24, .24), (s * .47, -.27, .26)]); P = [curva([B[0] + (D[0] - B[0]) * u, B[1] + (D[1] - B[1]) * u, B[2] + (D[2] - B[2]) * u - np.array([s * .07 * math.sin(u * math.pi * 1), 0, 0])], 8) for u in np.linspace(0, 1, 6)]; w = rejilla('ala', P); aplica(w, 'SOLIDIFY', thickness=.012); l.append((w, F(*LI))); l.append((T('r', curva(B, 8), np.linspace(.028, .010, 8), 8), F(*VE)))
sale('nene', l, .3)
c = [bola((0, .03, .20), .255, (1.08, .98, .95), 5), bola((0, .22, .115), .150, (1.18, 1, .82), 4)] + [bola((s * .17, .13, .09), .10, (1, 1, .9), 3) for s in (-1, 1)]
o = une(c); aplica(o, 'REMESH', mode='VOXEL', voxel_size=.013); aplica(o, 'SMOOTH', factor=.5, iterations=10)
for s in (-1, 1): b = bola((s * .052, .375, .155), .018, (1, 1.2, .8), 3); aplica(o, 'BOOLEAN', operation='DIFFERENCE', object=b, solver='EXACT'); bpy.data.objects.remove(b)
b = bola((0, .385, .055), .060, (1.15, 1.0, .75), 4); aplica(o, 'BOOLEAN', operation='DIFFERENCE', object=b, solver='EXACT'); bpy.data.objects.remove(b); aplica(o, 'REMESH', mode='VOXEL', voxel_size=.010); aplica(o, 'SMOOTH', factor=.5, iterations=3); diezma(o, 6500)
def cara(p, n):
    k = mz(VE, CL, ss(.05, .5, ruido(p, 4, 3))); k = mz(k, VE * .7, ss(.30, .42, ruido(p + Vector((3, 0, 0)), 9, 2)) * (p.z > .28)); k = mz(k, CL * 1.05, ss(.18, .30, p.y) * .8); k = mz(k, col(.96, .56, .48), math.exp(-(((abs(p.x) - .19) / .05) ** 2 + ((p.z - .09) / .04) ** 2)) * (p.y > .1) * .75); k = mz(k, col(.45, .10, .12), ss(.072, .052, (Vector((p.x / 1.1, p.y, p.z * 1.2)) - Vector((0, .375, .066))).length)); return mz(k, NEG, ss(.024, .014, min((p - Vector((s * .052, .360, .155))).length for s in (-1, 1))) * .8)
l = [(o, cara)]
for s in (-1, 1):
    def ojo(p, n, s=s): q = p - Vector((s * .118, .215, .235)); return (*NEG, 0) if q.length > 0 else (*NEG, 0)
    e = bola((s * .122, .200, .235), .074, (.88, .85, 1.12), 4); l.append((e, lambda p, n: mz(col(.04, .035, .03), col(.42, .27, .12), ss(.02, -.05, p.z - .225)))); l.append((bola((s * .122 + .022, .262, .268), .0185, n=2), F(1, 1, 1, .9))); l.append((bola((s * .122 - .024, .262, .205), .009, n=2), F(1, 1, 1, .8)))
    l.append((T('ceja', curva([(s * .055, .215, .378), (s * .12, .205, .372), (s * .185, .165, .335)], 8), [.008, .014, .017, .018, .017, .014, .011, .006], 8), F(*(VE * .72))))
    cu = curva([(s * .14, -.02, .40), (s * .185, -.05, .50), (s * .175, -.09, .585)], 12); l.append((T('cu', cu, np.linspace(1, .12, 12) * .050, 10), lambda p, n: mz(col(.66, .48, .32), col(.95, .88, .70), ss(.42, .55, p.z)) * (.86 + .14 * math.sin(p.z * 160))))
    rib = [curva(q, 7) for q in ([(s * .24, .0, .27), (s * .36, -.05, .40), (s * .46, -.10, .47)], [(s * .25, .0, .22), (s * .40, -.07, .27), (s * .50, -.13, .29)], [(s * .25, .0, .16), (s * .36, -.06, .14), (s * .43, -.10, .11)])]
    for q in rib: l.append((T('r', q, np.linspace(.018, .007, 7), 6), F(*VE)))
    for k in range(2):
        P = []
        for i in range(5): u = i / 4; q = np.linspace(0, 1, 7) * (1 - .2 * math.sin(u * math.pi)); t = np.linspace(0, 1, 7); P.append(np.array([np.interp(q, t, rib[k][:, j]) * (1 - u) + np.interp(q, t, rib[k + 1][:, j]) * u for j in range(3)]).T)
        w = rejilla('o', P); aplica(w, 'SOLIDIFY', thickness=.010); l.append((w, F(.94, .80, .58)))
for y, z, a in ((.13, .425, .07), (.03, .445, .10), (-.08, .435, .10), (-.17, .39, .08)): l.append((T('cr', [(0, y, z - .02), (0, y - .015, z + a * .5), (0, y - .05, z + a)], [(.045, .022), (.040, .018), (.004, .004)], 8, lad=(0, 1, 0)), F(*TU)))
sale('neneCab', l, .3)
# --- Ella: la capa del Mar con su capucha. La cara va dentro, y la pone la app
CAPA = lambda p, n: mz(mz(col(.16, .42, .62), col(.24, .66, .74), ss(-.2, .6, ruido(p, 3, 3) + n.z * .3)), col(.95, .80, .45), 0)
k = np.linspace(0, 1, 16); perf = [(0, -.02, .0), (0, -.02, .25), (0, -.01, .45), (0, 0, .60), (0, .01, .70)]; v, f = tubo(curva(perf, 16), [(.30 - .10 * q ** 1.5 - .10 * max(0, q - .82) / .18, .25 - .08 * q ** 1.5 - .07 * max(0, q - .82) / .18) for q in k], 48, lad=(1, 0, 0)); o = malla('capa', v, f); normales(o)
for q in o.data.vertices: a = math.atan2(q.co.x, q.co.y); s_ = 1 + .075 * math.sin(a * 9 + 1.5 * math.sin(a * 2)) * max(0, 1 - q.co.z / .62); q.co.x *= s_; q.co.y *= s_
l = [(o, CAPA)]
for s in (-1, 1): l += [(T('man', curva([(s * .17, .02, .56), (s * .25, .16, .42), (s * .22, .33, .40)], 9), np.linspace(.080, .066, 9), 14), CAPA), (bola((s * .22, .375, .392), .046, (1, 1.05, .8), 3), F(.97, .78, .66))] + [(bola((s * (.22 + .024 * j), .412, .376), .0165, (1, 1.2, 1.3), 2), F(.97, .78, .66)) for j in (-1, 0, 1)]
l.append((bola((0, .165, .585), .036, (1, .5, 1), 3), F(1, .82, .36, .35))); sale('ella', l, .3)
o = bola((0, -.015, .185), .215, (.98, 1.05, 1.06), 6); b = bola((0, .165, .165), .172, (.98, 1.15, 1.10), 5); aplica(o, 'BOOLEAN', operation='DIFFERENCE', object=b, solver='EXACT'); bpy.data.objects.remove(b)
for q in o.data.vertices: q.co.z += .06 * ss(.02, -.20, q.co.y) * ss(.2, .36, q.co.z); q.co.y -= .07 * ss(.05, -.2, q.co.y) * ss(.16, .34, q.co.z)
aplica(o, 'REMESH', mode='VOXEL', voxel_size=.012); aplica(o, 'SMOOTH', factor=.5, iterations=4); diezma(o, 3200); l = [(o, lambda p, n: mz(CAPA(p, n), col(.07, .16, .26), ss(.03, -.02, (Vector((p.x / .98, (p.y - .165) / 1.15, (p.z - .165) / 1.10))).length - .172) * (p.y < .14)))]
rib = [(.158 * math.cos(a), .128 + .012 * math.sin(a) , .165 + .180 * math.sin(a)) for a in np.linspace(0, math.tau, 41)]; l.append((T('rib', rib, [.017] * 41, 8), F(.96, .80, .42))); sale('ellaCab', l, .25)
n, m = 14, 22; P = [[((i / (n - 1) - .5) * (.34 + .42 * j / (m - 1)), -j / (m - 1), 0) for j in range(m)] for i in range(n)]; o = rejilla('vuelo', P); aplica(o, 'TRIANGULATE'); G.pon('vuelo', [q.co[:] for q in o.data.vertices], [(0, 0, 1)] * (n * m), [(i / (n - 1), j / (m - 1)) for i in range(n) for j in range(m)], [1] * (n * m), [(.2, .55, .68, 0)] * (n * m), [q.vertices[:] for q in o.data.polygons], 1.01)
# --- Las islas: roca arrancada, hierba arriba, raíces y racimos de faroles debajo. FAR = dónde cuelga cada farol
ROC = lambda p, n: np.append(mz(mz(col(.40, .37, .42), col(.27, .25, .33), ss(-.3, .4, ruido(p, .5, 4))), col(.55, .50, .50), ss(.1, .6, ruido(p + Vector((9, 0, 0)), 1.6, 3)) * .5), 0)
def isla(nom, r, h, sem, tris, nf, extra=(), arboles=5):
    o = bola((0, 0, 0), 1, n=6)
    for v in o.data.vertices:
        d = v.co.normalized(); e = Vector((sem, sem * .3, 0)); an = math.atan2(d.y, d.x); g = 1 + .26 * ruido(Vector((math.cos(an), math.sin(an), 0)) * 1.1 + e, 1, 3)
        if d.z > 0: k = math.hypot(d.x, d.y); q = Vector((d.x * r * g / max(k, .35) * k ** .55 * (1 if k > .35 else k ** .45 * 1.6), d.y * r * g / max(k, .35) * k ** .55 * (1 if k > .35 else k ** .45 * 1.6), .10 * r * ss(1, .3, k) + .06 * r * ruido(d * 2 + e, 1.3, 3)))
        else: k = -d.z; pr = (1 - k ** 1.7) ** .75; q = Vector((d.x / max(math.hypot(d.x, d.y), 1e-3) * r * g * pr, d.y / max(math.hypot(d.x, d.y), 1e-3) * r * g * pr, -h * k ** 1.15)); q += d * r * (.16 * ruido(q / r + e, 1.6, 5) - .10 * abs(noise.noise(q / r * 4 + e))); q.z -= h * .22 * max(0, noise.noise(Vector((q.x, q.y, 0)) / r * 3.2 + e)) * k
        v.co = q
    aplica(o, 'REMESH', mode='VOXEL', voxel_size=r * .045); aplica(o, 'SMOOTH', factor=.4, iterations=2); diezma(o, tris); arb = arbol([o])
    HI_ = lambda p, n: mz(col(.17, .34, .24), col(.34, .52, .30), ss(-.3, .5, ruido(p, 1.2, 3))); l = [(o, lambda p, n: np.append(mz(ROC(p, n)[:3], HI_(p, n), ss(.35, .7, n.z) * ss(-.10 * r, .0, p.z)), 0))]
    for i in range(10): a, d = random.random() * math.tau, r * random.uniform(.35, .95); x, y = d * math.cos(a), d * math.sin(a); t = arb.ray_cast(Vector((x, y, -h * 3)), Vector((0, 0, 1)))[0]; 
    for i in range(12):
        a, d = i * 2.4, r * random.uniform(.3, .9); t = arb.ray_cast(Vector((d * math.cos(a), d * math.sin(a), -h * 3)), Vector((0, 0, 1)))[0]
        if t: L = r * random.uniform(.25, .8); P = [t + Vector((0, 0, .1 * r))] + [t + Vector((random.uniform(-.08, .08) * r * q, random.uniform(-.08, .08) * r * q, -L * q / 3)) for q in (1, 2, 3)]; l.append((T('raiz', curva(P, 8), np.linspace(.035, .004, 8) * r, 5), F(.30, .21, .18)))
    pts = []
    for i in range(nf):
        a, d = i * 2.39996, r * .93 * math.sqrt((i + .5) / nf); t = arb.ray_cast(Vector((d * math.cos(a), d * math.sin(a), -h * 3)), Vector((0, 0, 1)))[0]
        if t: L = r * random.uniform(.08, .42); q = t + Vector((0, 0, -L)); pts.append([round(q.x, 3), round(q.z, 3), round(q.y, 3), round(random.uniform(.75, 1.25), 2)]); l.append((T('hilo', [t + Vector((0, 0, .05 * r)), q], [.0035 * r] * 2, 3), F(.25, .20, .20)))
    for i in range(arboles):
        a, d = random.random() * math.tau, r * random.uniform(.2, .72); t = arb.ray_cast(Vector((d * math.cos(a), d * math.sin(a), h)), Vector((0, 0, -1)))[0]
        if t:
            e = r * random.uniform(.10, .19); l.append((T('tr', [t - Vector((0, 0, e * .3)), t + Vector((0, 0, e * 1.2))], [e * .13, e * .08], 6), F(.30, .22, .18)))
            for q in range(3): b = bola(t + Vector((random.uniform(-.4, .4) * e, random.uniform(-.4, .4) * e, e * (1.3 + .45 * q))), e * (.85 - .17 * q), (1, 1, .85), 2); [setattr(v, 'co', v.co + (v.co - t).normalized() * e * .12 * noise.noise(v.co / e * 2)) for v in b.data.vertices]; l.append((b, lambda p, n: mz(col(.13, .30, .26), col(.30, .50, .34), ss(-.2, .8, n.z))))
    FAR[nom] = pts; l += extra(arb) if extra else []; sale(nom, l, r * .5)
isla('isla1', 6, 7, 2, 2200, 26); isla('isla2', 4, 7.5, 8, 1700, 16, arboles=3)
def castillo(arb):
    l = []; PI_ = lambda p, n: mz(col(.50, .46, .62), col(.70, .64, .74), ss(-.3, .5, ruido(p, .7, 3)) * .8 + .1 * (n.z)); TE = lambda p, n: mz(col(.20, .20, .42), col(.32, .34, .60), ss(-.3, .4, ruido(p, 1.5, 2)))
    def torre(x, y, r, al, te, z0=1.0):
        l.append((T('t', [(x, y, z0 - 3), (x, y, z0 + al * .5), (x, y, z0 + al * .90), (x, y, z0 + al * .92), (x, y, z0 + al)], [r * 1.08, r, r * .97, r * 1.22, r * 1.22], 16), PI_)); l.append((T('te', [(x, y, z0 + al), (x, y, z0 + al + te * .12), (x, y, z0 + al + te * .5), (x, y, z0 + al + te)], [r * 1.38, r * 1.12, r * .52, .01], 16), TE))
        for i in range(int(al / 2.0)):
            for k in range(3): a = k * 2.1 + i * .9 + x; z = z0 + 1.6 + i * 1.9; c = Vector((x + r * .985 * math.cos(a), y + r * .985 * math.sin(a), z)); w = Vector((-math.sin(a), math.cos(a), 0)); u = Vector((math.cos(a), math.sin(a), 0)) * .10; g = [(-.16, -.36), (.16, -.36), (.16, .15), (.09, .32), (0, .40), (-.09, .32), (-.16, .15)]; e = min(1.5, r * .75 + .3); o = malla('v', [c + u + w * p_ * e + Vector((0, 0, q * e)) for p_, q in g], [tuple(range(7))]); l.append((o, F(1, .80, .42, 1)))
    torre(0, 0, 2.6, 19, 9); torre(4.6, 1.4, 1.7, 13, 6); torre(-4.8, .6, 1.9, 14.5, 6.5); torre(2.2, -4.4, 1.6, 9.5, 5); torre(-2.8, -4.6, 1.5, 10.5, 5.5); torre(8.0, -2.2, 1.3, 7.5, 4); torre(-8.2, -2.4, 1.4, 8.5, 4.5); torre(6.4, 5.0, 1.2, 9, 4); torre(-6.0, 5.4, 1.3, 7, 4); torre(1.8, 2.4, .9, 24, 5)
    for a, b, h in (((-8.2, -2.4), (-2.8, -4.6), 4.5), ((-2.8, -4.6), (2.2, -4.4), 5.5), ((2.2, -4.4), (8, -2.2), 4.2), ((-8.2, -2.4), (-6, 5.4), 4), ((8, -2.2), (6.4, 5), 4)):
        a, b = Vector((*a, 0)), Vector((*b, 0)); n_ = (b - a).cross(Vector((0, 0, 1))).normalized() * .45; o = malla('m', [q + n_ * s + Vector((0, 0, z)) for z in (-2, h + 1) for q, s in ((a, 1), (b, 1), (b, -1), (a, -1))], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)]); normales(o); l.append((o, PI_))
    return l
isla('castillo', 13, 17, 5, 3600, 170, castillo, 7)
G.escribe(SAL, 'rescate', faroles=FAR, cesta={'radio': R1, 'alto': AL, 'boca': ALT})
if FOTO:
    esc = lambda *n: [o for k, o in VER if k in n]
    for i, (q, de, a, le) in enumerate(((('neneCab',), (.55, 1.25, .45), (0, .1, .22), 70), (('ella', 'ellaCab'), (.9, 1.5, .8), (0, 0, .45), 50), (('cesta', 'cuerdas'), (2.4, 2.4, 2.2), (0, 0, 1.2), 45), (('castillo',), (30, -52, 6), (0, 0, 4), 45), (('isla1',), (13, -18, 2), (0, 0, -2), 45), (('nene',), (.6, 1.3, .6), (0, 0, .25), 60))):
        for _, o in VER: o.hide_render = True
        for o in esc(*q): o.hide_render = False
        if 'ellaCab' in q: [setattr(o, 'location', (0, .01, .68)) for o in esc('ellaCab')]
        foto(f'{FOTO}/r{i}.png', esc(*q), de, a, 600, 420, le, 12)
