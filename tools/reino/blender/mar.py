"""Modelos de la zona 5, el Mar Profundo (entrega A): ella de buzo de pie y con huesos, los vecinos de la arena y la puerta de la ciudad.
Uso: <python con bpy> tools/reino/blender/mar.py <carpeta de salida> [fotos]   →  mar.bin, mar.json y buza.webp. Luego: node tools/reino/aprieta.mjs mar
Metros; aquí x derecha, y hacia delante, z arriba. El color va en los vértices; su cuarto número dice cuánto se mueve esa parte (patas, aletas, hilos)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from util import *
import lona as L_
from PIL import Image
SAL = sys.argv[1]; random.seed(5); np.random.seed(5); limpia(); G = Guarda(); V3 = Vector; FOTOS = []
def caps(a, b, ra, rb, n=7, l=16): k = np.linspace(0, 1, n); o = T('t', [V3(a).lerp(V3(b), q) for q in k], [ra + (rb - ra) * q for q in k], l); return o
def funde(l, voxel, suave=6):
    o = une(l); aplica(o, 'REMESH', mode='VOXEL', voxel_size=voxel); return aplica(o, 'SMOOTH', factor=.5, iterations=suave)
def saca(nom, trozos, col, lejos=.6, mas=None):
    """trozos = mallas; col(p, n, k) → (r, g, b, mueve). Sombra propia contra todo el modelo."""
    arb = arbol(trozos + (mas or [])); vs, ns, ao, co, tri = [], [], [], [], []
    for k, o in enumerate(trozos):
        m = o.data; b = len(vs); m.update()
        for v in m.vertices: vs.append(v.co[:]); ns.append(v.normal[:]); ao.append(sombra(v.co, v.normal, arb, lejos)); co.append(col(v.co, v.normal, k))
        for f in m.polygons:
            q = [b + i for i in f.vertices]
            for i in range(1, len(q) - 1): tri.append((q[0], q[i], q[i + 1]))
    e = np.abs(np.array(vs)).max() * 1.001; G.pon(nom, vs, ns, np.zeros((len(vs), 2)), ao, np.clip(co, 0, 1), tri, e)
    c = trozos[0] if len(trozos) == 1 else None; FOTOS.append((nom, trozos, co)); return e
mz = lambda a, b, k: np.array(a) * (1 - k) + np.array(b) * k

# --- Ella de pie, con las botas de plomo. Huesos: 0 tronco, 1-2 brazo izquierdo, 3-4 derecho, 5-6 pierna izquierda, 7-8 derecha (izquierda = x negativa)
CAD, HOM, CO, MU, IN, RO, TO = V3((0, 0, .50)), V3((.165, 0, .80)), V3((.285, -.01, .655)), V3((.335, .045, .505)), V3((.085, 0, .47)), V3((.10, .015, .28)), V3((.105, 0, .105))
esp = lambda p, s: V3((p.x * s, p.y, p.z)); t = [caps((0, 0, .50), (0, 0, .80), .158, .142), bola((0, -.005, .54), .172, (1.04, .92, .86)), bola((0, 0, .80), .148, (1.2, .88, .72))]
for s in (-1, 1):
    h, c, m, i, r, q = (esp(p, s) for p in (HOM, CO, MU, IN, RO, TO)); t += [bola(h, .080), caps(h, c, .080, .072), bola(c, .075), caps(c, m, .075, .070), caps(i, r, .112, .098), bola(r, .099), caps(r, esp(V3((.105, 0, .215)), s), .098, .100), bola(esp(V3((.105, -.002, .212)), s), .113, (1, 1, .60)), caps(esp(V3((.105, 0, .19)), s), esp(V3((.105, 0, .158)), s), .102, .088)]
traje = funde(t, .0085, 7); traje.data.update(); PV = np.array([v.co[:] for v in traje.data.vertices]); NV = np.array([v.normal[:] for v in traje.data.vertices])
def prieta(P): x, y, z = np.abs(P[..., 0]), P[..., 1], P[..., 2]; b = np.exp(-(((x - .285) / .07) ** 2 + ((z - .65) / .07) ** 2)); return np.clip(np.exp(-((z - .29) / .06) ** 2) + np.exp(-((z - .19) / .045) ** 2) * 1.2 + .8 * np.exp(-((z - .50) / .05) ** 2) + .7 * np.exp(-((z - .655) / .04) ** 2) + b + .7 * np.exp(-(((x - .20) / .05) ** 2 + ((z - .75) / .06) ** 2)), .12, 1.2)
q_ = PV + NV * (L_.pliegue(PV, 2) * .0125 * prieta(PV) + L_.nubes(PV, 5.5, 7) * -.004)[:, None]
for v, q in zip(traje.data.vertices, q_): v.co = q
traje['col'] = 0; diezma(traje, 8200); X = [traje]
def mas(o, col, n=0): o['col'] = col; X.append(diezma(o, n) if n else o); return o
def hebilla(c, u, w, an, al, col):  # un marco de latón y su clavillo; `u` = a lo largo de la correa, `w` = a lo ancho
    c, u, w = V3(c), V3(u).normalized(), V3(w).normalized(); P = [c + u * an * math.copysign(abs(math.cos(a)) ** .45, math.cos(a)) + w * al * math.copysign(abs(math.sin(a)) ** .45, math.sin(a)) for a in np.linspace(math.pi / 8, math.tau + math.pi / 8, 17)]; mas(T('h', P, [.0052] * 17, 6), col); mas(T('h', [c - u * an * .1 + u.cross(w) * .002, c + u * an * 1.05 + u.cross(w) * .004], [.004, .003], 5), col)
def correa(P, an, gr, col, lad=(0, 0, 1)): mas(T('c', P, [(an, gr)] * len(P), 8, lad=lad), col)
g = np.linspace(0, math.tau, 33)
for s in (-1, 1):  # las botas de plomo: caña, empeine, puntera de latón, suela con tacón y dos correas con hebilla
    x = .105 * s; b = funde([caps((x, -.004, .190), (x, -.002, .06), .086, .082), bola((x, .055, .060), .084, (1.02, 1.32, .70)), bola((x, -.04, .055), .078, (1.0, .95, .85))], .008, 3)
    for v in b.data.vertices: v.co.z = max(v.co.z, .024)
    b['col'] = 1; X.append(diezma(b, 900)); mas(T('b', [(x + .088 * math.cos(a), -.004 + .088 * math.sin(a), .178) for a in g], [.0085] * 33, 6), 1); pu = bola((x, .055, .060), .0885, (1.02, 1.32, .72), 4)
    for v in pu.data.vertices:
        k = v.co.y - (.098 + .25 * (v.co.x - x) ** 2 * 10)
        if k < 0: v.co = V3((x + (v.co.x - x) * .9, max(v.co.y, .085), .03 + (v.co.z - .03) * .88))
        v.co.z = max(v.co.z, .026)
    mas(pu, 7, 420); mas(T('b', [(x + .078 * math.cos(a), .100 + .004 * math.sin(a) + .0, .034 + .078 * math.sin(a)) for a in np.linspace(.05, math.pi - .05, 15)], [.0050] * 15, 6), 7)
    su = funde([caps((x, .112, .014), (x, -.065, .014), .100, .086, 5)], .010, 1)
    for v in su.data.vertices: v.co.z = min(max(v.co.z, 0), .034); v.co.z = max(v.co.z, .012) if .0 < v.co.y + .012 < .05 else v.co.z
    mas(su, 4, 300); correa([(x + .0905 * math.cos(a), -.003 + .0905 * math.sin(a), .146) for a in g], .013, .0055, 6); hebilla((x + s * .040, .083, .146), (.90, -.42 * s, 0), (0, 0, 1), .017, .017, 8)
    correa([(x + .094 * math.cos(a), .022 + .100 * math.sin(a), .092 - .020 * math.sin(a)) for a in g], .012, .0055, 6, (0, .3, 1)); hebilla((x + s * .045, .113, .078), (.90, -.42 * s, 0), (0, .3, 1), .016, .016, 8)
    m = esp(MU, s); f = [bola(m + V3((.004 * s, .012, -.045)), .046, (.72, .95, 1.1))] + [caps(m + V3((s * (.012 - .0), -.012 + .022 * i, -.07)), m + V3((-.004 * s, -.010 + .024 * i, -.125 + .010 * abs(i - 1.5))), .0165, .0135, 4, 8) for i in range(4)] + [caps(m + V3((-.02 * s, .045, -.03)), m + V3((-.045 * s, .075, -.075)), .018, .014, 4, 8)]
    f = funde(f, .006, 3); f['col'] = 2; X.append(diezma(f, 800)); p = T('p', [m + V3((0, 0, z)) for z in (.034, .026, .012, -.004, -.018, -.030)], [.078, .083, .079, .074, .078, .072], 18); p['col'] = 2; X.append(p); d_ = (CO - MU).normalized(); correa([m + V3((.0785 * math.cos(a), .0785 * math.sin(a), -.002)) for a in g], .0075, .004, 3)
AY, AX = .162, .180; correa([(AX * math.cos(a), AY * math.sin(a) - .003, .605) for a in g], .0235, .009, 3); hebilla((0, AY + .008, .605), (1, 0, 0), (0, 0, 1), .031, .031, 9)
for a in (.75, 1.35 + math.pi / 2 - .9 + .35, math.pi - .75, -.8, -math.pi / 2, -math.pi + .8): x_, y_ = (AX + .010) * math.cos(a), (AY + .010) * math.sin(a) - .003; mas(T('l', [(x_ * .95, y_ * .95, .570), (x_, y_, .580), (x_, y_, .632), (x_ * .95, y_ * .95, .642)], [(.011, .004)] * 4, 6, lad=(-math.sin(a), math.cos(a), 0)), 10)
mas(T('l', [(.045, AY + .004, .605), (.075, AY - .002, .600), (.105, AY - .022, .588), (.120, AY - .034, .572)], [(.017, .005), (.017, .005), (.015, .005), (.004, .004)], 6, lad=(0, 0, 1)), 3)
k = T('k', [(.182 * math.cos(a) * 1.02, .150 * math.sin(a), .862 - .035 * abs(math.sin(a))) for a in g], [(.034, .020)] * 33, 8, lad=(0, 0, 1)); k['col'] = 5; X.append(diezma(k, 700)); k = T('k', [(.118 * math.cos(a), .118 * math.sin(a), .885) for a in g], [.026] * 33, 8); k['col'] = 5; X.append(diezma(k, 500))
def huesos(p, col):
    """Cuánto manda cada hueso: se reparte cerca de cada articulación."""
    s = 0 if p.x < 0 else 2; a = abs(p.x); r = np.zeros(9)
    if col in (1, 4, 6, 7, 8): r[6 + s] = 1; return r
    if col in (2,): r[2 + s] = 1; return r
    if col in (3, 5, 9, 10): r[2 + s if a > .22 else 0] = 1; return r
    # del brazo es lo que está más cerca de su eje que del cuerpo (medido en gruesos): así la cadera no se va detrás de la mano
    P = V3((a, p.y, p.z)); lejos = lambda A, B: (P - A - (B - A) * min(1, max(0, (P - A).dot(B - A) / (B - A).length_squared))).length
    da = min(lejos(HOM, CO), lejos(CO, MU)) / .078; dt = math.hypot(a, p.y) / (.165 if p.z > .5 else .20); br = float(ss(-.1, .6, dt - da)) if p.z > .42 else 0
    d = (CO - MU).normalized(); co = float(ss(-.035, .035, (CO - V3((a, p.y, p.z))).dot(d))); r[1 + s] = br * (1 - co); r[2 + s] = br * co; q = 1 - br
    pi = float(ss(.52, .41, p.z)) if a < .26 else 0; me = float(ss(.02, .07, a)) if p.z > .40 else 1; pi *= .5 + .5 * me if me < 1 else 1; ro = float(ss(.32, .24, p.z)); r[5 + s] = q * pi * (1 - ro); r[6 + s] = q * pi * ro; r[0] = q * (1 - pi); return r
for o in X: aplica(o, 'TRIANGULATE')
for o in X:
    at = o.data.attributes.new('que', 'INT', 'FACE')
    for f in at.data: f.value = o['col']
arb = arbol(X + [bola((0, .01, 1.055), .19, n=2)]); el = une(X); activa(el); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=.006); bpy.ops.object.mode_set(mode='OBJECT')
m = el.data; UV = m.uv_layers.active.data; QUE = [a.value for a in m.attributes['que'].data]; TT = 1024; POS = np.zeros((TT, TT, 3)); HAY = np.zeros((TT, TT), bool); CQ = np.zeros((TT, TT), int); vs, ns, us, ao, co, hu, pe, tri, visto, SO = [], [], [], [], [], [], [], [], {}, {}
for f in m.polygons:
    c = []; uvs = [UV[l].uv for l in f.loop_indices]; ps = [m.vertices[i].co for i in f.vertices]; kq = QUE[f.index]
    for i, u in zip(f.vertices, uvs):
        key = (i, round(u.x, 5), round(u.y, 5))
        if key not in visto:
            q = m.vertices[i]
            if i not in SO: SO[i] = sombra(q.co, q.normal, arb, .3)
            w = huesos(q.co, kq); o4 = np.argsort(-w)[:4]; visto[key] = len(vs); vs.append(q.co[:]); ns.append(q.normal[:]); us.append((u.x, 1 - u.y)); ao.append(SO[i]); co.append((1, 1, 1, 0)); hu.append(o4); pe.append(np.maximum(w[o4], 0) + 1e-9)
        c.append(visto[key])
    tri.append(c); A = np.array([(u.x * TT, (1 - u.y) * TT) for u in uvs]); lo = np.maximum(np.floor(A.min(0)).astype(int) - 2, 0); hi = np.minimum(np.ceil(A.max(0)).astype(int) + 2, TT - 1); gx, gy = np.meshgrid(np.arange(lo[0], hi[0] + 1) + .5, np.arange(lo[1], hi[1] + 1) + .5); d = (A[1][0] - A[0][0]) * (A[2][1] - A[0][1]) - (A[2][0] - A[0][0]) * (A[1][1] - A[0][1])
    if abs(d) < 1e-9: continue
    b1 = ((gx - A[0][0]) * (A[2][1] - A[0][1]) - (A[2][0] - A[0][0]) * (gy - A[0][1])) / d; b2 = ((A[1][0] - A[0][0]) * (gy - A[0][1]) - (gx - A[0][0]) * (A[1][1] - A[0][1])) / d; e = 1.6 / max(1, math.sqrt(abs(d))); s = (b1 > -e) & (b2 > -e) & (b1 + b2 < 1 + e); den = (b1 >= 0) & (b2 >= 0) & (b1 + b2 <= 1); Y, Xx = gy[s].astype(int), gx[s].astype(int); ok = den[s] | ~HAY[Y, Xx]
    P = sum(np.array(p)[None] * w[s][:, None] for p, w in zip(ps, (1 - b1 - b2, b1, b2))); POS[Y[ok], Xx[ok]] = P[ok]; CQ[Y[ok], Xx[ok]] = kq; HAY[Y[den[s]], Xx[den[s]]] = True
G.pon('buza', vs, ns, us, ao, co, tri, 1.0, hu, pe)
P = POS; x, y, z = P[..., 0], P[..., 1], P[..., 2]; a = np.abs(x); tr = L_.lona(P, 2, prieta(P)); de, at = y > 0, y <= 0; pie = z < .45
L_.cose(tr, x, z, (z > .43) & (a < .02)); L_.cose(tr, a - .195 + (z - .74) * .35, z, (z > .67) & (z < .86), .019); L_.cose(tr, (z - .655) + (a - .285) * .9, y + a, (a > .20) & (z > .60) & (z < .70) & de, .019); L_.cose(tr, z - .243 - 0 * x, x + y, (z < .3), .030, .005)
for cx, cz, l, d in ((.078, .725, .031, de), (-.105, .315, .036, de), (.105, .305, .038, de), (-.10, .40, .024, at), (.075, .55, .030, at), (-.075, .73, .032, at), (.27, .69, .025, de), (-.265, .70, .026, at), (.30, .60, .024, at)): L_.parche(tr, P, x - cx, z - cz, l, d)
tr *= (1 - .45 * np.exp(-((z - .578) / .016) ** 2) * (a < .21) - .35 * np.exp(-((z - .815) / .02) ** 2) * (a < .2))[..., None]  # la sombra bajo el cinturón y bajo el cuello
bo = L_.plomo(P); bo[(np.abs(z - .118) < .0018) | ((np.abs(a - .105) < .0018) & (z > .11) & (y > 0))] = [.13, .14, .17]; gu = L_.guante(P); gu[(np.abs(np.sin(z * 190)) < .10) & (z < .43)] = [.28, .18, .11]
cu = L_.cuero(P); cu[(np.abs(np.abs(z - .605) - .0195) < .0016) & (np.abs(z - .605) < .024) & (np.sin((x + y) * 520) > -.3)] = [.86, .66, .42]; su_ = L_.suela(P); su_[np.abs(z - .026) < .0015] = [.12, .13, .16]; la = L_.laton(P); lz = np.minimum(la * 1.12, 1)
out = np.choose(CQ[..., None], [tr, bo, gu, cu, su_, la, cu, la, lz, lz, tr]); out[~np.any(POS != 0, axis=-1)] = [.72, .64, .48]; Image.fromarray((np.clip(out, 0, 1) * 255).astype('uint8')).save(SAL + '/buza.webp', quality=90)

# --- 🐚 La almeja gigante: dos conchas onduladas y, dentro, el manto de colores
def valva(sg, R=.95, n=72, k=16):
    P = []
    for i in range(k):
        q = i / (k - 1); fila = []
        for j in range(n + 1):
            a = -math.pi * .04 + (math.pi * 1.08) * j / n; on = math.cos(a * 5 - math.pi / 2 * 5); r = R * q * (1.0 + .10 * on * q) * (.80 + .20 * math.sin(a)); fila.append((r * math.cos(a) * 1.12, r * math.sin(a), sg * (.42 * (1 - q ** 2.2) + .10 * on * q ** 1.5 * 1.0)))
        P.append(fila)
    return P
def concha(sg): a = np.array(valva(sg)); b = a.copy(); b[:, :, 2] -= sg * .045 * (1 - np.linspace(0, 1, 16) ** 6)[:, None]; b[:, :, :2] *= .985; o = une([rejilla('a', a), rejilla('b', b[::-1])]); aplica(o, 'WELD', merge_threshold=.004); normales(o); return diezma(o, 2300)
def nacar(p, n, sg):
    f = n.z * sg; r = math.hypot(p.x / 1.12, p.y); q = .5 + .5 * math.sin(r * 38 + 3 * ruido(p, 3, 2)); fuera_ = mz([.80, .72, .60], [.55, .46, .40], q * .7) * (.8 + .5 * abs(ruido(p, 5, 3))); return (*(fuera_ if f > 0 else mz([.96, .90, .92], [.80, .72, .95], q * .3)), 0)
ab = concha(-1); ar = concha(1)
def manto():
    P = []
    for i in range(9):
        q = i / 8; P.append([((.50 + .46 * q) * 1.10 * math.cos(a) * (1 + .05 * math.cos(a * 5 - math.pi * 2.5) * q), (.50 + .46 * q) * (.80 + .20 * math.sin(a)) * math.sin(a) * 1.0, -.10 + .10 * math.sin(q * math.pi) + (.055 * math.sin(a * 23) + .10 * math.cos(a * 5 - math.pi * 2.5)) * q * q) for a in np.linspace(-.02, math.pi + .02, 90)])
    return rejilla('m', P)
ma = manto(); aplica(ma, 'SOLIDIFY', thickness=.035, offset=0); normales(ma); diezma(ma, 2200)
def colma(p, n): k = .5 + .5 * math.sin(p.x * 31 + 5 * ruido(p, 4, 2)) ; r = math.hypot(p.x / 1.1, p.y); c = mz([.10, .30, .72], [.12, .78, .74], k); return (*(mz(c, [.98, .85, .35], .85) if r > .86 else c * (.7 + .5 * ss(.4, .9, r))), 0)
saca('almeja', [ab, ma], lambda p, n, k: nacar(p, n, -1) if k == 0 else colma(p, n), .5); saca('almeja2', [ar], lambda p, n, k: nacar(p, n, 1), .5)

# --- 🦀 El cangrejo: 0,5 m de ancho; las patas llevan movimiento
cu = funde([bola((0, 0, .17), .17, (1.35, .95, .55)), bola((0, .10, .165), .10, (1.7, .8, .5))], .012, 5); L = [diezma(cu, 900)]; Q = [0]
for s in (-1, 1):
    for i in range(3): y = -.09 + .07 * i; L.append(diezma(T('p', [(s * .16, y, .15), (s * (.30 + .02 * i), y * 1.5 - .02, .24), (s * (.42 + .02 * i), y * 2.2 - .03, .10), (s * (.46 + .02 * i), y * 2.5 - .03, .0)], [.030, .027, .020, .006], 7), 60)); Q.append(1)
    b = funde([caps((s * .19, .12, .16), (s * .31, .20, .20), .030, .034, 4, 8), bola((s * .34, .28, .22), .075, (.8, 1.2, .8)), caps((s * .36, .33, .23), (s * .30, .43, .25), .036, .008, 4, 8), caps((s * .31, .32, .19), (s * .28, .42, .20), .022, .006, 4, 8)], .009, 2); L.append(diezma(b, 420)); Q.append(2)
    L.append(diezma(T('o', [(s * .06, .13, .22), (s * .07, .16, .31)], [.014, .012], 7), 24)); Q.append(0); L.append(diezma(bola((s * .07, .165, .325), .027, n=2), 90)); Q.append(3)
saca('cangrejo', L, lambda p, n, k: (.02, .02, .03, 0) if Q[k] == 3 else (*(mz([.93, .30, .17], [.99, .74, .50], float(ss(.13, .05, p.z)) * (Q[k] == 0)) * (.82 + .4 * abs(ruido(p, 14, 2)))), (min(1, max(0, (abs(p.x) - .16) / .3)) if Q[k] == 1 else .25 if Q[k] == 2 else 0)), .25)

# --- 🐢 La tortuga vieja (1,3 m): caparazón con placas, cabeza y aletas que reman
ca = bola((0, 0, .06), .5, (.88, 1.12, .50), 5)
for v in ca.data.vertices: v.co.z = max(v.co.z, -.03) if v.co.z < .02 else v.co.z
diezma(ca, 1700); CEN = [(0, .34), (0, .06), (0, -.22), (.27, .22), (.27, -.07), (-.27, .22), (-.27, -.07), (0, .54), (0, -.50), (.30, -.36), (-.30, -.36), (.26, .46), (-.26, .46)]
def capa(p, n):
    d = sorted(math.hypot(p.x - a, (p.y - b) * 1.05) for a, b in CEN); k = d[1] - d[0]; c = mz([.20, .16, .08], mz([.62, .46, .18], [.36, .30, .12], min(1, d[0] / .2)), float(ss(.01, .05, k))); return (*(c if p.z > .0 else np.array([.88, .82, .60])), 0)
al = []
for s in (-1, 1):
    for (y0, L_, w_, at_) in ((.38, .72, .17, -.45), (-.42, .34, .13, -.55)):
        k = np.linspace(0, 1, 9); al.append(diezma(T('a', [(s * (.36 + L_ * q), y0 + at_ * L_ * q * q + .06 * math.sin(q * 3), .03) for q in k], [(w_ * (1 - q ** 3) ** .5 * (.75 + .5 * math.sin(q * 2.4)) + .004, .030 * (1 - .75 * q) + .004) for q in k], 12, lad=(0, 1, 0)), 180))
cb = funde([caps((0, .50, .07), (0, .68, .12), .085, .085, 5), bola((0, .78, .14), .115, (.88, 1.15, .86)), bola((0, .88, .115), .06, (.85, 1, .8))], .014, 5); diezma(cb, 700); oj = [diezma(bola((s * .092, .81, .165), .024, n=2), 80) for s in (-1, 1)]; pi_ = lambda p: mz([.45, .55, .30], [.78, .80, .52], float(ss(-.1, .5, ruido(p, 13, 2)) > .45) * .8)
saca('tortuga', [ca, cb] + al + oj, lambda p, n, k: capa(p, n) if k == 0 else (.02, .02, .02, 0) if k > 5 else (*pi_(p), 0 if k == 1 else min(1, max(0, (abs(p.x) - .34) / (.7 if p.y > -.2 else 1.1)))), .4)

# --- 🎐 La medusa: campana, volante e hilos (mueve = cuánto se retrasa)
P = [[(r * math.cos(a), r * math.sin(a), h + (.03 * math.sin(a * 12) if i > 9 else 0)) for a in np.linspace(0, math.tau, 49)] for i, (r, h) in enumerate([(.001, .60), (.16, .585), (.32, .54), (.47, .46), (.58, .36), (.655, .24), (.69, .12), (.69, .03), (.655, -.03), (.60, -.045), (.54, -.01), (.47, .05), (.30, .18), (.001, .28)])]; ce = rejilla('c', P); aplica(ce, 'WELD', merge_threshold=.003); normales(ce); diezma(ce, 1500); H = []
for i in range(4): a = i * math.pi / 2 + .4; k = np.linspace(0, 1, 16); H.append(diezma(T('b', [(.10 * math.cos(a) * (1 + q) + .05 * math.sin(q * 9 + i), .10 * math.sin(a) * (1 + q) + .05 * math.cos(q * 8 + i), .22 - 1.25 * q) for q in k], [(.085 * (1 - q) * (1 + .35 * math.sin(q * 40)) + .004, .016) for q in k], 8, lad=(math.cos(a + 1.5), math.sin(a + 1.5), 0)), 210))
for i in range(16): a = i / 16 * math.tau; k = np.linspace(0, 1, 9); l_ = 1.1 + .5 * ((i * 7) % 5) / 4; H.append(diezma(T('h', [(.62 * math.cos(a) * (1 - .12 * q), .62 * math.sin(a) * (1 - .12 * q), -.03 - l_ * q) for q in k], [.009 * (1 - .6 * q) for q in k], 4), 60))
saca('medusa', [ce] + H, lambda p, n, k: (*(mz([1, .62, .80], [.70, .55, 1], float(ss(.6, 0, p.z))) * (1.15 if abs(math.sin(math.atan2(p.y, p.x) * 8)) > .93 and k == 0 else 1)), 0 if k == 0 else min(1, max(0, (.25 - p.z) / 1.8))), .7)

# --- 🐡 El pez globo (se hincha en la app), 🌟 la estrella de mar y 🐴 el caballito
b = bola((0, 0, 0), .20, (1, 1.12, .95), 4); L = [diezma(b, 900)]
for i in range(70): z_ = 1 - (i + .5) / 35; a = i * 2.39996; r = math.sqrt(1 - z_ * z_); d = V3((r * math.cos(a), r * math.sin(a), z_)); 
for i in range(70):
    z_ = 1 - (i + .5) / 35; a = i * 2.39996; r = math.sqrt(1 - z_ * z_); d = V3((r * math.cos(a), r * math.sin(a), z_))
    if d.y < .72 and d.y > -.85: L.append(diezma(T('e', [d * .19, d * .255], [.012, .001], 4), 10))
nE = len(L); L += [diezma(T('a', [(0, -.2, 0), (0, -.29, 0), (0, -.36, 0)], [(.045, .012), (.075, .010), (.085, .004)], 8, lad=(0, 0, 1)), 60)] + [diezma(T('a', [(s * .18, -.02, -.02), (s * .27, -.07, -.01), (s * .32, -.11, 0)], [(.045, .010), (.065, .008), (.05, .003)], 8, lad=(0, .3, 1)), 60) for s in (-1, 1)]; nA = len(L)
L += [diezma(bola((s * .125, .135, .075), .052, n=3), 200) for s in (-1, 1)]; nO = len(L); L += [diezma(bola((s * .147, .165, .080), .031, n=2), 90) for s in (-1, 1)]; L.append(diezma(T('b', [(.045 * math.cos(a), .222 + .004 * math.sin(a), -.025 + .028 * math.sin(a)) for a in np.linspace(0, math.tau, 17)], [.014] * 17, 6), 160)); saca('globo', L, lambda p, n, k: (.02, .02, .03, 0) if nO <= k < nO + 2 else (.98, .97, .92, 0) if nA <= k < nO else (.95, .55, .45, 0) if k >= nO + 2 else (*(mz([.98, .95, .82], mz([.95, .72, .22], [.55, .33, .10], float(ruido(p, 16, 2) > .18)), float(ss(-.03, .04, p.z))) if k < nE else np.array([.96, .80, .35])), min(1, max(0, -p.y * 3 if k == nE else abs(p.x) * 2.2 if nE < k < nA else 0))), .2)
L = []
for i in range(5): a = i / 5 * math.tau + .3; L.append(caps((0, 0, .05), (.27 * math.cos(a), .27 * math.sin(a), .02), .075, .022, 6, 10))
e = funde(L + [bola((0, 0, .04), .09, (1, 1, .7))], .012, 4); diezma(e, 900); saca('estrellam', [e], lambda p, n, k: (*(mz([.96, .42, .22], [1, .80, .45], float(ruido(p, 26, 2) > .22)) * (.6 + .5 * max(0, n.z) + .1)), 0), .2)
k = np.linspace(0, 1, 30); cu = curva([(0, .02, .52), (0, -.05, .43), (0, -.015, .30), (0, .035, .20), (0, 0, .09), (0, -.07, .03), (0, -.10, .09), (0, -.065, .12), (0, -.05, .085)], 30); an = [.045 + .055 * math.exp(-((q - .30) / .16) ** 2) - .035 * q for q in k]; c = T('c', cu, [r * (1 + .10 * math.sin(i * 1.9)) for i, r in enumerate(an)], 12, arriba=(1, 0, 0)); ca = funde([c, bola((0, .035, .555), .062, (.75, 1.1, .9)), caps((0, .08, .545), (0, .19, .50), .028, .019, 5, 10), bola((0, .195, .497), .024)], .0065, 4); diezma(ca, 1500); al = diezma(T('a', [(0, -.055, .37), (0, -.115, .35), (0, -.15, .33)], [(.05, .006), (.075, .005), (.06, .002)], 8, lad=(0, .2, 1)), 60); co_ = [diezma(T('k', [(0, .01 - .02 * i, .60 - .012 * i * i), (0, -.01 - .035 * i, .66 - .02 * i * i)], [.012, .003], 5), 16) for i in range(3)]
saca('caballito', [ca, al] + co_ + [diezma(bola((s * .042, .058, .565), .017, n=2), 60) for s in (-1, 1)], lambda p, n, k: (.02, .02, .03, 0) if k > 4 else (*(mz([1, .74, .20], [1, .50, .22], .5 + .5 * math.sin(p.z * 95)) if k != 1 else np.array([1, .9, .6])), .8 if k == 1 else 0), .2)

# --- 🏛️ La puerta de la ciudad: marco, columnas, y las casas que se ven detrás
def piedra(p, n, base=(.66, .62, .52)):
    g = ruido(p, 1.6, 4); m = float(ss(.05, .5, ruido(V3(p) + V3((7, 3, 1)), .9, 3) + .30 * n.z)); c = np.array(base) * (.78 + .5 * abs(g)); c = mz(c, [.24, .40, .30], m * .65); r = float(ss(.30, .5, ruido(V3(p) + V3((1, 9, 4)), 1.7, 3))); return (*mz(c, [.85, .42, .48], r * .7), 0)
def gasta(o, voxel, f=.05, e=2.2): aplica(o, 'REMESH', mode='VOXEL', voxel_size=voxel); aplica(o, 'SMOOTH', factor=.5, iterations=2); o.data.update(); q = [v.normal.copy() for v in o.data.vertices]; [setattr(v, 'co', v.co + n * ruido(v.co, e, 4) * f) for v, n in zip(o.data.vertices, q)]; return o
def caja(a, b): bpy.ops.mesh.primitive_cube_add(size=1, location=[(p + q) / 2 for p, q in zip(a, b)]); o = bpy.context.object; o.scale = [q - p for p, q in zip(a, b)]; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o
def fuste(x, y, h, r, z0=0): # acanalado
    n = 60; P = []
    for i in range(10): q = i / 9; R = r * (1 - .16 * q); P.append([(x + R * (1 - .07 * abs(math.sin(a * 9))) * math.cos(a), y + R * (1 - .07 * abs(math.sin(a * 9))) * math.sin(a), z0 + h * q) for a in np.linspace(0, math.tau, n + 1)])
    return une([rejilla('f', P), caja((x - r * 1.35, y - r * 1.35, z0 - .4), (x + r * 1.35, y + r * 1.35, z0 + .28)), T('b', [(x, y, z0 + .28), (x, y, z0 + .46)], [r * 1.24, r * 1.10], 24), T('c', [(x, y, z0 + h - .05), (x, y, z0 + h + .25)], [r * .9, r * 1.25], 24), caja((x - r * 1.35, y - r * 1.35, z0 + h + .22), (x + r * 1.35, y + r * 1.35, z0 + h + .55))])
W2, HA = 3.0, 6.0; M_ = [caja((s * (W2 + .05) if s > 0 else -W2 - 1.5, -.7, -1.5), (W2 + 1.5 if s > 0 else -W2 - .05, .9, HA)) for s in (-1, 1)]; ar_ = T('a', [((W2 + .72) * math.cos(a), .1, HA + (W2 + .72) * .52 * math.sin(a)) for a in np.linspace(0, math.pi, 25)], [(.8, .70)] * 25, 4, lad=(0, 1, 0)); marco = une(M_ + [ar_, caja((-W2 - 2.0, -.95, HA - .15), (-W2 + .0, 1.1, HA + .35)), caja((W2, -.95, HA - .15), (W2 + 2.0, 1.1, HA + .35)), caja((-6, -1.6, -2.2), (6, 1.4, -.02)), caja((-6.6, -2.5, -2.4), (6.6, 1.5, -.32))]); gasta(marco, .085, .07); diezma(marco, 6500); saca('marco', [marco], lambda p, n, k: piedra(p, n), 1.6)
tim = [((W2 + .05) * math.cos(a), HA + (W2 + .05) * .52 * math.sin(a)) for a in np.linspace(0, math.pi, 21)]; o = malla('t', [(x, y, z) for y in (.0, .25) for x, z in tim], [tuple(range(21))[::-1], tuple(range(21, 42))] + [(i, (i + 1) % 21, 21 + (i + 1) % 21, 21 + i) for i in range(21)]); normales(o); gasta(o, .07, .03); diezma(o, 900); saca('timpano', [o], lambda p, n, k: piedra(p, n, (.50, .52, .50)), 1)
hoja = caja((0, -.0, 0), (W2 - .02, .22, HA - .02)); gasta(hoja, .06, .012, 3); diezma(hoja, 900); saca('hoja', [hoja], lambda p, n, k: piedra(p, n, (.46, .52, .52)), 1)
f1 = fuste(0, 0, 5.2, .52); gasta(f1, .05, .045); diezma(f1, 3600); saca('columna', [f1], lambda p, n, k: piedra(p, n, (.74, .70, .60)), 1.2)
f2 = fuste(0, 0, 2.6, .52); q = caja((-2, -2, 2.0), (2, 2, 4)); q.rotation_euler = (.4, .25, 0); aplica(q, 'TRIANGULATE'); activa(q); bpy.ops.object.transform_apply(rotation=True); aplica(f2, 'REMESH', mode='VOXEL', voxel_size=.05); aplica(f2, 'BOOLEAN', operation='DIFFERENCE', object=q, solver='EXACT'); bpy.data.objects.remove(q); gasta(f2, .05, .045); diezma(f2, 2600); saca('columna2', [f2], lambda p, n, k: piedra(p, n, (.74, .70, .60)), 1.2)
def casa(nom, w, d, h, techo, tris, torre=0):
    l = [caja((-w, -d, -1), (w, d, h))]; vent = []
    if techo == 'cupula': l += [bola((0, 0, h), w * .92, (1, d / w, .85), 4), caja((-w * 1.08, -d * 1.08, h - .1), (w * 1.08, d * 1.08, h + .18)), T('p', [(0, 0, h + w * .7), (0, 0, h + w * 1.15)], [.16, .03], 8)]
    else: l += [malla('t', [(-w * 1.15, -d * 1.15, h), (w * 1.15, -d * 1.15, h), (w * 1.15, d * 1.15, h), (-w * 1.15, d * 1.15, h), (0, -d * 1.15, h + w * .85), (0, d * 1.15, h + w * .85)], [(0, 1, 4), (2, 3, 5), (1, 2, 5, 4), (3, 0, 4, 5), (3, 2, 1, 0)])]
    normales(l[-1]); o = une(l); aplica(o, 'REMESH', mode='VOXEL', voxel_size=.09)
    for z_ in np.arange(1.3, h - .3, 1.75):
        for x_ in ([-w * .5, w * .5] if w > 1.4 else [0]):
            v = une([caja((x_ - .30, -d - .4, z_ - .35), (x_ + .30, -d + .35, z_ + .35)), T('r', [(x_, -d - .4, z_ + .35), (x_, -d + .35, z_ + .35)], [.30, .30], 18)]); aplica(v, 'REMESH', mode='VOXEL', voxel_size=.05); aplica(o, 'BOOLEAN', operation='DIFFERENCE', object=v, solver='EXACT'); bpy.data.objects.remove(v); vent.append((x_, z_))
    gasta(o, .085, .06, 1.6); diezma(o, tris); hay = lambda p: any(abs(p.x - a) < .33 and -.4 < p.z - b < .72 for a, b in vent) and -d + .17 < p.y < -d + .5
    saca(nom, [o], lambda p, n, k: (1, .82, .42, 1) if hay(p) and n.y < -.5 else piedra(p, n, (.72, .60, .50) if techo == 'cupula' else (.64, .62, .58)), 1.4)
casa('casa1', 1.7, 1.5, 3.4, 'cupula', 3000); casa('casa2', 1.9, 1.6, 3.0, 'pico', 2800); casa('torre', 1.15, 1.15, 7.2, 'cupula', 3200)
G.escribe(SAL, 'mar', huesos=[[p.x * s, p.z, p.y] for s, p in ((0, CAD), (-1, HOM), (-1, CO), (1, HOM), (1, CO), (-1, IN), (-1, RO), (1, IN), (1, RO))], tobillo=TO.z, casco=[0, 1.055, .01], hoja=[W2, HA])
