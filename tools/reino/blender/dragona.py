"""Mamá Dragón, modelada en Blender (sin dibujos), con su esqueleto. La mueve la app (rescate.js).
Uso: <python con bpy> tools/reino/blender/dragona.py <carpeta de salida> [carpeta para fotos de prueba]  →  dragona.bin y dragona.json
Planeando: alas abiertas, cuello estirado. Unos 26 m de largo y 33 de punta a punta de las alas."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from util import *
A = sys.argv[1:]; SAL = A[0]; FOTO = A[1] if len(A) > 1 else None; limpia(); random.seed(3); np.random.seed(3)
# --- Espinazo: y, z, medio ancho, medio alto
ESP = np.array([(9.35, 2.12, .50, .54), (8.3, 1.98, .54, .62), (7.1, 1.62, .60, .72), (5.9, 1.15, .72, .86), (4.7, .68, .92, 1.06), (3.5, .30, 1.20, 1.32), (2.1, .08, 1.52, 1.62), (.6, 0, 1.60, 1.70), (-.9, .06, 1.42, 1.44), (-2.4, .12, 1.28, 1.22), (-3.8, .14, .98, .92), (-5.3, .12, .70, .66), (-7.2, .08, .49, .47), (-9.5, .06, .32, .31), (-12, .08, .185, .18), (-14.6, .12, .06, .06)])
E = curva(ESP, 260); EL = np.concatenate([[0], np.cumsum(np.hypot(np.diff(E[:, 0]), np.diff(E[:, 1])))])
# --- Huesos: nombre, padre, cabeza, cola
H = []; HI = {}
def hueso(n, p, a, b): HI[n] = len(H); H.append((n, HI.get(p, -1), Vector(a), Vector(b)))
hueso('pecho', None, (0, -.4, 0), (0, 2.6, .2)); hueso('cadera', 'pecho', (0, -.4, 0), (0, -3.4, .1))
CU = [(3.2, .28), (4.5, .62), (5.8, 1.10), (7.1, 1.62), (8.3, 1.98), (9.35, 2.12)]
for i in range(5): hueso(f'cuello{i}', 'pecho' if i == 0 else f'cuello{i-1}', (0, *CU[i]), (0, *CU[i + 1]))
hueso('cabeza', 'cuello4', (0, 9.35, 2.12), (0, 12.3, 2.0)); hueso('boca', 'cabeza', (0, 9.75, 1.95), (0, 12.1, 1.75))
CO = [(-3.4, .13), (-4.7, .13), (-6.0, .10), (-7.4, .08), (-8.8, .06), (-10.2, .06), (-11.7, .08), (-13.2, .10), (-14.6, .12)]
for i in range(8): hueso(f'cola{i}', 'cadera' if i == 0 else f'cola{i-1}', (0, *CO[i]), (0, *CO[i + 1]))
HOM, COD, MUN = (1.15, 1.9, .95), (4.35, .35, 1.45), (8.1, 2.75, 1.5)
DED = [[MUN, (12.4, 2.75, 1.62), (16.6, .75, 1.35)], [MUN, (11.6, .75, 1.55), (14.7, -3.3, 1.15)], [MUN, (10.0, -.75, 1.5), (11.3, -5.2, 1.0)], [MUN, (8.0, -1.4, 1.45), (7.4, -5.6, .85)]]
for l, s in (('d', 1), ('i', -1)):
    m = lambda p: (p[0] * s, p[1], p[2]); hueso('ala1' + l, 'pecho', m(HOM), m(COD)); hueso('ala2' + l, 'ala1' + l, m(COD), m(MUN))
    for k, d in enumerate(DED): hueso(f'de{k}a{l}', 'ala2' + l, m(d[0]), m(d[1])); hueso(f'de{k}b{l}', f'de{k}a{l}', m(d[1]), m(d[2]))
    hueso('bra1' + l, 'pecho', m((1.25, 2.1, -.7)), m((1.75, .9, -1.75))); hueso('bra2' + l, 'bra1' + l, m((1.75, .9, -1.75)), m((1.62, 2.35, -2.35))); hueso('mano' + l, 'bra2' + l, m((1.62, 2.35, -2.35)), m((1.6, 3.2, -2.75)))
    hueso('pie1' + l, 'cadera', m((1.0, -2.3, -.4)), m((1.75, -1.7, -1.75))); hueso('pie2' + l, 'pie1' + l, m((1.75, -1.7, -1.75)), m((1.55, -4.1, -1.75))); hueso('pie3' + l, 'pie2' + l, m((1.55, -4.1, -1.75)), m((1.5, -5.3, -2.05))); hueso('oreja' + l, 'cabeza', m((.72, 9.45, 2.35)), m((1.6, 8.6, 2.9)))
P0, P1 = np.array([h[2] for h in H]), np.array([h[3] for h in H]); print(len(H), 'huesos')
PARTES = []  # (objeto, colores por vértice, uv por esquina o None, huesos y pesos)
def dseg(p, a, b): ab = b - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); return np.linalg.norm(p - a - t[:, None] * ab, axis=1), t
def verts(o): return np.array([v.co for v in o.data.vertices])
# --- Cuerpo: espinazo, patas y brazos de las alas, fundidos en una sola piel
piezas = [T('c', [(0, e[0], e[1]) for e in E[::3]], [(e[2], e[3]) for e in E[::3]], 40, lad=(1, 0, 0))]
RAD = {'ala1': (.62, .34), 'ala2': (.34, .25), 'bra1': (.50, .36), 'bra2': (.34, .24), 'pie1': (.80, .50), 'pie2': (.46, .26), 'pie3': (.26, .22)}
def garra(c, d, r, n, abre, s, larg):
    """Una pata: palma y dedos con sus uñas."""
    c, d = Vector(c), Vector(d).normalized(); lado = d.cross(Vector((0, 0, 1))).normalized(); piezas.append(bola(c, r * 1.25, (1.1, 1.1, .8))); un = []
    for k in range(n):
        q = (k / (n - 1) - .5) * 2; g = (d + lado * q * abre + Vector((0, 0, -.12))).normalized(); a = c + lado * q * r * .9; b = a + g * larg * .62 + Vector((0, 0, .10)); e = b + g * larg * .42 + Vector((0, 0, -.20)); piezas.append(T('d', curva([a, b, e], 9), np.linspace(r * .62, r * .40, 9), 10)); piezas.append(bola(b, r * .56)); u = curva([e, e + g * larg * .22 + Vector((0, 0, -.06)), e + g * larg * .36 + Vector((0, 0, -.26))], 7); un.append((u, r * .36))
    return un
UN = {}
for l, s in (('d', 1), ('i', -1)):
    for n in ('ala1', 'ala2', 'bra1', 'bra2', 'pie1', 'pie2', 'pie3'):
        h = H[HI[n + l]]; a, b = RAD[n]; k = np.linspace(0, 1, 12); mus = 1 + .22 * np.sin(k * math.pi) * (n in ('pie1', 'bra1', 'ala1', 'pie2', 'ala2')); piezas.append(T(n, [h[2].lerp(h[3], q) for q in k], [(a + (b - a) * q) * m for q, m in zip(k, mus)], 18)); piezas.append(bola(h[3], b * 1.12))
    piezas.append(bola((s * 1.05, 1.7, .55), .95, (.85, 1.35, .80))); piezas.append(T('hom', [(s * .5, 1.0, .9), (s * 1.6, 1.35, 1.05), (s * 2.7, 1.1, 1.18)], [.75, .62, .42], 16, aplasta=.75)); piezas.append(bola((s * .95, -2.3, -.35), 1.0, (.75, 1.25, 1.0)))  # hombro y muslo
    piezas.append(bola((s * .22, 2.45, -.62), 1.02, (.85, 1.45, .92)))  # pecho
    UN['mano' + l] = garra((s * 1.62, 2.5, -2.45), (0, 1, -.35), .25, 4, .42, s, .78); UN['pie3' + l] = garra((s * 1.5, -5.2, -2.05), (0, -1, -.25), .26, 4, .40, s, .85)
cuerpo = une(piezas); aplica(cuerpo, 'REMESH', mode='VOXEL', voxel_size=.052); aplica(cuerpo, 'SMOOTH', factor=.5, iterations=12); cuerpo.data.update()
SP = np.array([(0, e[0], e[1]) for e in E])
def espinazo(p):
    """Para cada punto: índice del espinazo más cercano, ángulo alrededor (0 = lomo) y distancia relativa al grueso."""
    d = np.abs(p[:, 1][:, None] - E[None, :, 0]) * 1.15 + np.abs(p[:, 2][:, None] - E[None, :, 1]) * .15; i = d.argmin(1); x, z = p[:, 0] / E[i, 2], (p[:, 2] - E[i, 1]) / E[i, 3]; return i, np.arctan2(x, z), np.hypot(x, z)
MI = [i for i, h in enumerate(H) if h[0][:-1] in RAD or h[0][:-1] == 'mano']; MR = {n: RAD.get(n, (.3, .3)) for n in list(RAD) + ['mano']}
def cercania(p):
    i, an, rs = espinazo(p); R = [rs]
    for k in MI: d, t = dseg(p, P0[k], P1[k]); a, b = MR[H[k][0][:-1]]; R.append(d / (a + (b - a) * t))
    return i, an, np.array(R).T
ESPH = ['cuello4', 'cuello3', 'cuello2', 'cuello1', 'cuello0', 'pecho', 'cadera'] + [f'cola{i}' for i in range(8)]; CEN = np.array([(P0[HI[n]][1] + P1[HI[n]][1]) / 2 for n in ESPH])
def pesosEsp(y):
    y = np.clip(y, CEN[-1], CEN[0]); j = np.clip(np.searchsorted(-CEN, -y) - 1, 0, len(CEN) - 2); t = ss(0, 1, (CEN[j] - y) / (CEN[j] - CEN[j + 1])); W = np.zeros((len(y), len(H))); W[np.arange(len(y)), [HI[ESPH[q]] for q in j]] = 1 - t; W[np.arange(len(y)), [HI[ESPH[q + 1]] for q in j]] += t; return W
def pesosCuerpo(p):
    i, an, R = cercania(p); w = np.exp(-6 * (R - R.min(1, keepdims=True))); w /= w.sum(1, keepdims=True); W = pesosEsp(p[:, 1]) * w[:, :1]
    for j, k in enumerate(MI): W[:, k] += w[:, j + 1]
    return W
def mejores(W): h = np.argsort(-W, 1)[:, :4]; return h, np.maximum(np.take_along_axis(W, h, 1), 1e-6)
# relieve: tendones y pliegues
p = verts(cuerpo); nn = [v.normal.copy() for v in cuerpo.data.vertices]; i, an, R = cercania(p)
for v, n, a, q, y in zip(cuerpo.data.vertices, nn, an, R[:, 0], p[:, 1]):
    lomo = math.exp(-(a / .20) ** 2) * (q < 1.25); v.co += n * (.05 * lomo + .030 * ruido(v.co, .8, 3))
# colores
def col(*c): return np.array(c, float)
VER, OSC, CLA, CRE, TUR, LIL = col(.20, .47, .27), col(.055, .20, .155), col(.43, .66, .33), col(.90, .80, .55), col(.20, .35, .47), col(.55, .42, .68)
def mz(a, b, k): return a + (b - a) * np.asarray(k)[..., None]
def pielde(p, an, R, nz):
    """Color de la piel y cuánto es barriga (canal a)."""
    cu = R.argmin(1) == 0; ru = np.array([ruido(q, .55, 4) for q in p]); r2 = np.array([ruido(q + np.array([7, 0, 0]), 1.7, 2) for q in p]); a = np.abs(an); c = np.tile(VER, (len(p), 1)); c = mz(c, OSC, np.where(cu, ss(1.25, .15, a + ru * .3), ss(.2, .9, nz + ru * .4)) * .85); c = mz(c, CLA, ss(.15, .55, ru) * .45); c = mz(c, CLA * 1.05, np.where(cu, ss(1.7, 2.25, a), ss(.1, -.7, nz) * .6))
    c = mz(c, OSC * .8, ss(.36, .52, r2) * (a < 1.7) * .75); b = np.where(cu, ss(2.12, 2.36, a + ru * .10), 0); return mz(c, CRE, b), b
i, an, R = cercania(verts(cuerpo)); diezma(cuerpo, 19000); p = verts(cuerpo); i, an, R = cercania(p); nz = np.array([v.normal.z for v in cuerpo.data.vertices]); C, B = pielde(p, an, R, nz)
LAR = {}
CONF = np.concatenate([[0], np.cumsum(np.diff(EL) / ((E[1:, 2] + E[1:, 3]) / 2))])  # largo medido en «gruesos»: así las escamas menguan con el cuerpo
def uvCuerpo(o):
    """uv por esquina: alrededor y a lo largo, en baldosas de 8 escamas; /16 para que quepa. Los triángulos que cruzan la barriga se repiten."""
    p = verts(o); i, an, R = cercania(p); q = R.argmin(1); uv = []
    for f in o.data.polygons:
        k = int(np.bincount(q[list(f.vertices)]).argmax()); r = []
        if k == 0:
            a = an[list(f.vertices)]; a = np.where(a - a[0] > math.pi, a - math.tau, np.where(a - a[0] < -math.pi, a + math.tau, a)); r = [((g + 4) / math.tau * 6, CONF[i[v]] / math.tau * 6) for g, v in zip(a, f.vertices)]
        else:
            h = MI[k - 1]; ab = P1[h] - P0[h]; L = np.linalg.norm(ab); d = Vector(ab / L); u = (Vector((0, 0, 1)) - d * d.z).normalized() if abs(d.z) < .95 else Vector((0, 1, 0)); w = d.cross(u); ra = sum(MR[H[h][0][:-1]]) / 2; a = []
            for v in f.vertices: c = Vector(p[v] - P0[h]); a.append((math.atan2(c.dot(w), c.dot(u)), c.dot(d)))
            r = [(((g - math.tau if g - a[0][0] > math.pi else g + math.tau if g - a[0][0] < -math.pi else g) + 7) / math.tau * 3, 2 + t / (math.tau * ra) * 3) for g, t in a]
        uv.append([(x / 16, y / 16) for x, y in r])
    return uv
def hp(W): return mejores(W)
PARTES.append((cuerpo, np.c_[C, B], uvCuerpo(cuerpo), hp(pesosCuerpo(p)), 0))
def soloHueso(o, n): W = np.zeros((len(o.data.vertices), len(H))); W[:, HI[n]] = 1; return hp(W)
def liso(o, c, h, tipo=.0):
    """Pieza de un color por punto, sin escamas."""
    PARTES.append((o, np.c_[c, np.full(len(c), 0)], None, h, tipo))
CUE1, CUE2 = col(.36, .25, .17), col(.93, .86, .70)
for n, l in UN.items():
    for u, r in l: o = aplica(T('u', u, np.linspace(1, .06, 7) ** .8 * r, 8), 'TRIANGULATE'); t = np.repeat(np.linspace(0, 1, 7), 8); liso(o, mz(np.tile(CUE1, (56, 1)), CUE2, t), soloHueso(o, n), 1)
# --- Alas: dedos y lona
def costilla(k, s, n):
    d = [np.array(q) * (s, 1, 1) for q in DED[k]]; return curva([d[0], d[0] * .5 + d[1] * .5 + (0, 0, .10), d[1] + (0, 0, .06), d[1] * .5 + d[2] * .5 + (0, 0, .02), d[2]], n)
NV, NU = 17, 9
for l, s in (('d', 1), ('i', -1)):
    K = [costilla(k, s, NV) for k in range(4)]; t = np.linspace(0, 1, NV); wb = ss(.36, .64, t); w0 = ss(.12, .0, t)
    def pesoC(k):
        W = np.zeros((NV, len(H))); W[:, HI[f'de{k}a{l}']] = (1 - wb) * (1 - w0); W[:, HI[f'de{k}b{l}']] = wb; W[:, HI['ala2' + l]] = (1 - wb) * w0; return W
    WC = [pesoC(k) for k in range(4)]
    for k in range(4):
        r = .165 * (1 - .82 * t) + .012; r += .05 * np.exp(-((t - .5) / .045) ** 2); o = aplica(T('dedo', K[k], r, 9), 'TRIANGULATE'); c = mz(np.tile(VER * .8, (NV * 9, 1)), OSC, np.repeat(t, 9)); W = np.repeat(WC[k], 9, 0); PARTES.append((o, np.c_[c, np.zeros(len(c))], [[(.1 + .08 * (v % 9) / 9, .2 + .2 * (v // 9) / NV) for v in f.vertices] for f in o.data.polygons], hp(W), 0))
        e = K[k][-1]; d = (K[k][-1] - K[k][-2]); d /= np.linalg.norm(d); o = aplica(T('uñita', [e - d * .1, e + d * .25, e + d * .55 + (0, 0, -.12)], [.05, .04, .006], 6), 'TRIANGULATE'); liso(o, np.tile(CUE2, (18, 1)), soloHueso(o, f'de{k}b{l}'), 1)
    m = np.array(MUN) * (s, 1, 1); o = aplica(T('pulgar', curva([m, m + (s * .15, .75, .15), m + (-s * .1, 1.25, -.25)], 8), .20 * np.linspace(1, .05, 8), 8), 'TRIANGULATE'); liso(o, mz(np.tile(CUE1, (64, 1)), CUE2, np.repeat(np.linspace(0, 1, 8), 8)), soloHueso(o, 'ala2' + l), 1)
    def lona(P, W, sue, u0):
        a, b = P.shape[:2]; o = rejilla('lona', P); aplica(o, 'TRIANGULATE'); uu = np.array([[(u0 + i / (a - 1)) / 5 for j in range(b)] for i in range(a)]).ravel(); vv = np.array([[j / (b - 1) for j in range(b)] for i in range(a)]).ravel(); LON.append((o, W.reshape(-1, len(H)), sue.ravel(), np.c_[uu, vv]))
    LON = globals().setdefault('LON', []); u = np.linspace(0, 1, NU); com = np.sin(u * math.pi)
    for k in range(3):  # entre dedo y dedo: el borde de fuera hace onda
        P = np.zeros((NU, NV, 3)); W = np.zeros((NU, NV, len(H)))
        for i in range(NU):
            q = t * (1 - .20 * com[i] ** .8); a = np.array([np.interp(q, t, K[k][:, j]) for j in range(3)]).T; b = np.array([np.interp(q, t, K[k + 1][:, j]) for j in range(3)]).T; P[i] = a + (b - a) * u[i]; P[i, :, 2] += .30 * com[i] * np.sin(q * math.pi * .8); W[i] = np.array([np.interp(q, t, (WC[k] * (1 - u[i]) + WC[k + 1] * u[i])[:, j]) for j in range(len(H))]).T
        lona(P, W, com[:, None] * ss(0, .45, t)[None], k)
    n = 17; u = np.linspace(0, 1, n); com = np.sin(u * math.pi); bz = curva([MUN, (6.2, 1.45, 1.5), COD, (2.6, .75, 1.25), (1.35, .3, .75)], n) * (s, 1, 1); fin = K[3][-1] + (np.array([s * .80, -3.6, .55]) - K[3][-1]) * u[:, None]; P = np.zeros((n, NV, 3)); W = np.zeros((n, NV, len(H)))  # del cuarto dedo al costado
    for i in range(n):
        q = t * (1 - .17 * com[i] ** .8); r = bz[i] + (fin[i] - bz[i]) * q[:, None]; P[i] = r; g = max(0, 1 - u[i] * 6); P[i] = P[i] * (1 - g) + np.array([np.interp(q, t, K[3][:, j]) for j in range(3)]).T * g; P[i, :, 2] += .35 * com[i] * np.sin(q * math.pi * .8)
        a = np.zeros(len(H)); e = ss(.40, .60, u[i]); f = ss(.80, 1, u[i]); a[HI['ala2' + l]] = 1 - e; a[HI['ala1' + l]] = e * (1 - f); a[HI['pecho']] = e * f; b = np.zeros(len(H)); g2 = ss(.0, .75, u[i]); b[HI['cadera']] = g2; W[i] = a[None] * (1 - q[:, None]) + b[None] * q[:, None] + WC[3] * ((1 - g2) * q)[:, None]; W[i] = W[i] * (1 - g) + WC[3] * g; W[i] /= W[i].sum(1, keepdims=True)
    lona(P, W, com[:, None] * ss(0, .4, t)[None], 3)
    n = 13; u = np.linspace(0, 1, n); m_ = 5; bz = curva([(.9, 2.1, .75), HOM, (2.6, 1.2, 1.25), COD, (6.2, 1.6, 1.5), MUN], n) * (s, 1, 1); de = np.array([s * .75, 2.7, .75]); fi = np.array(MUN) * (s, 1, 1); P = np.zeros((n, m_, 3)); W = np.zeros((n, m_, len(H)))  # la de delante, del cuello a la muñeca
    for i in range(n):
        r = de + (fi - de) * u[i]; r = r - np.array([0, .75 * math.sin(u[i] * math.pi), 0])
        for j in range(m_): q = j / (m_ - 1); P[i, j] = bz[i] + (r - bz[i]) * q; W[i, j, HI['ala2' + l]] = ss(.35, .75, u[i]); W[i, j, HI['ala1' + l]] = (1 - ss(.35, .75, u[i])) * ss(0, .35, u[i]); W[i, j, HI['pecho']] = 1 - W[i, j].sum()
    lona(P, W, np.sin(u * math.pi)[:, None] * np.linspace(0, .4, m_)[None], 4)
# --- Cresta: placas en forma de hoja, del cuello a la punta de la cola, con hueco para la cesta
def placa(b, d, al, an, nom, H_, c=TUR, gr=.10):
    b, d = Vector(b), Vector(d).normalized(); at = Vector((0, -1, 0)) if abs(d.y) < .9 else Vector((0, 0, 1)); at = (at - d * at.dot(d)).normalized(); k = np.linspace(0, 1, 8); pts = [b + d * (al * q) + at * (al * .42 * q * q) for q in k]; an_ = an * (1.15 * (1 - k) ** .85 + .30 * np.sin(k * math.pi) + .01); o = aplica(T('placa', pts, [(a, gr * (1 - q) + .008) for a, q in zip(an_, k)], 10, lad=at), 'TRIANGULATE'); liso(o, mz(mz(np.tile(c * .62, (80, 1)), c, ss(0, .5, np.repeat(k, 10))), c * 1.35, ss(.6, 1, np.repeat(k, 10)) * .7), H_(o), .35); return o
y = 8.9
while y > -14.2:
    j = int(np.abs(E[:, 0] - y).argmin()); r = E[j, 3]; t = (y + 14.6) / 23; al = .42 + .62 * r + .16 * (random.random() - .5)
    if not 0.75 < y < 3.25: b = (0, y, E[j, 1] + r * .97); o = placa(b, (0, -.35, 1), al, .16 + .22 * r, '', lambda o: hp(np.tile(pesosEsp(np.array([y])), (len(o.data.vertices), 1))))
    y -= .30 + .42 * r
for g, la in ((0, 1.5), (.62, 1.1), (-.62, 1.1), (1.15, .75), (-1.15, .75)):  # el abanico de la cola
    placa((0, -14.3, .12), (math.sin(g), -math.cos(g), .10), la, .34, '', lambda o: soloHueso(o, 'cola7'), LIL * .9, .045)
# --- Cabeza, en su propio sitio: el origen es la nuca
N0 = np.array([0, 9.35, 2.12]); SEC = curva([(-.55, .52, .56, -.56), (-.1, .70, .74, -.64), (.35, .84, .86, -.52), (.80, .82, .80, -.24), (1.2, .64, .62, -.17), (1.6, .50, .49, -.16), (2.05, .43, .41, -.17), (2.5, .43, .38, -.20), (2.8, .38, .33, -.20), (3.04, .24, .16, -.12)], 60)
def loft(nom, sec, lados=48, ex=2.4):
    v, f = [], []
    for y, w, a, b in sec:
        c, h = (a + b) / 2, (a - b) / 2
        for k in range(lados): g = k / lados * math.tau; x, z = math.cos(g), math.sin(g); v.append((w * math.copysign(abs(x) ** (2 / ex), x), y, c + h * math.copysign(abs(z) ** (2 / ex), z)))
    n = len(sec); f = [(i * lados + k, i * lados + (k + 1) % lados, (i + 1) * lados + (k + 1) % lados, (i + 1) * lados + k) for i in range(n - 1) for k in range(lados)] + [tuple(range(lados)), tuple((n - 1) * lados + k for k in range(lados))]; o = malla(nom, v, f); normales(o); return o
q = [loft('craneo', SEC)]
for s in (-1, 1):
    q += [T('ceja', curva([(s * .52, .30, .72), (s * .70, .66, .70), (s * .665, 1.06, .655), (s * .50, 1.42, .52), (s * .40, 1.75, .44)], 14), [.08, .11, .13, .145, .15, .15, .145, .135, .12, .10, .08, .06, .05, .04], 12), bola((s * .62, .50, -.10), .40, (.75, 1.25, 1.0)), bola((s * .225, 2.66, .31), .17, (.9, 1.25, .85)), T('labio', curva([(s * .66, .62, -.06), (s * .54, 1.2, -.14), (s * .43, 1.9, -.13), (s * .42, 2.5, -.17), (s * .26, 2.88, -.13)], 16), [.10] * 16, 10), T('pomulo', curva([(s * .74, .10, .20), (s * .78, .60, .10), (s * .60, 1.25, .08), (s * .42, 2.1, .16)], 14), np.linspace(.17, .06, 14), 10)]
q.append(T('puente', curva([(0, .5, .80), (0, 1.3, .60), (0, 2.1, .41), (0, 2.6, .38)], 14), np.linspace(.20, .10, 14), 12)); cab = une(q); aplica(cab, 'REMESH', mode='VOXEL', voxel_size=.022); aplica(cab, 'SMOOTH', factor=.5, iterations=5)
OJO = np.array([.585, 1.08, .36]); RO = .205
for s in (-1, 1):
    for c, r, e in (((s * .70, 1.09, .355), .215, (1, 1.20, .86)), ((s * .33, 2.80, .35), .080, (1.0, 1.5, .8))): b = bola(c, r, e, 4); aplica(cab, 'BOOLEAN', operation='DIFFERENCE', object=b, solver='EXACT'); bpy.data.objects.remove(b)
aplica(cab, 'REMESH', mode='VOXEL', voxel_size=.020); aplica(cab, 'SMOOTH', factor=.5, iterations=5)
MS = curva([(-.02, .56, -.10, -.66), (.4, .74, -.14, -.76), (.9, .66, -.17, -.68), (1.5, .46, -.21, -.52), (2.1, .38, -.24, -.47), (2.55, .37, -.25, -.48), (2.87, .22, -.27, -.40)], 44); man = [loft('mandibula', MS, 40, 2.6)]
for s in (-1, 1): man.append(T('labio', curva([(s * .56, .45, -.18), (s * .53, 1.0, -.22), (s * .39, 1.7, -.25), (s * .35, 2.5, -.28), (s * .16, 2.82, -.30)], 14), [.075] * 14, 10))
man = une(man); aplica(man, 'REMESH', mode='VOXEL', voxel_size=.022); h_ = bola((0, 1.55, -.10), 1, (.30, 1.18, .19), 4); aplica(man, 'BOOLEAN', operation='DIFFERENCE', object=h_, solver='EXACT'); bpy.data.objects.remove(h_); aplica(man, 'REMESH', mode='VOXEL', voxel_size=.022); aplica(man, 'SMOOTH', factor=.5, iterations=5)
ROJ = col(.42, .10, .13)
def uvCab(o, S):
    r = []
    for f in o.data.polygons:
        a = []
        for v in f.vertices: c = o.data.vertices[v].co; a.append((math.atan2(c.x, c.z - .1), c.y))
        g0 = a[0][0]; r.append([(((g - math.tau if g - g0 > math.pi else g + math.tau if g - g0 < -math.pi else g) + 4) / math.tau * 5 / 16, (y + 1) * 1.55 / 16) for g, y in a])
    return r
for o, tr in ((cab, 9500), (man, 4200)):
    diezma(o, tr); p = verts(o); nz = np.array([v.normal.z for v in o.data.vertices]); ru = np.array([ruido(q, 1.3, 4) for q in p]); r2 = np.array([ruido(q + np.array([3, 0, 0]), 3.2, 2) for q in p]); x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; c = mz(np.tile(VER * 1.05, (len(p), 1)), OSC, ss(.25, .95, nz + ru * .4) * ss(2.6, 1.3, y) * .75); c = mz(c, CLA * 1.05, ss(.25, -.4, nz + ru * .3) * .75); c = mz(c, CLA * 1.1, ss(1.7, 2.8, y) * .6); c = mz(c, OSC * .8, ss(.38, .5, r2) * (nz > .1) * ss(2.3, 1.2, y) * .8); bar = np.zeros(len(p))
    if o is cab: c = mz(c, OSC * .55, ss(.33, .20, np.linalg.norm(np.c_[x, y, z] - OJO, axis=1)) * .85); c = mz(c, col(.05, .05, .05), ss(.13, .07, np.linalg.norm((np.c_[x, y, z] - (.33, 2.80, .35)) * (1, .7, 1.2), axis=1))); bar = ss(-.45, -.8, nz) * ss(-.10, -.14, z) * ss(.4, .7, y) * ss(.42, .34, x); c = mz(c, ROJ, bar); c = mz(c, col(.80, .42, .36), np.exp(-(((y - .72) / .22) ** 2 + ((z - .02) / .16) ** 2)) * ss(.45, .6, x) * .35)
    else: b = ss(-.36, -.46, z + ru * .03); c = mz(c, CRE, b); dentro = ss(.36, .28, x) * ss(-.30, -.24, z) * (nz > -.2) * (y > .4) * (y < 2.72); c = mz(c, ROJ, dentro); bar = dentro
    W = np.zeros((len(p), len(H)))
    if o is cab: k = ss(.25, -.45, y); W[:, HI['cabeza']] = 1 - k * .7; W[:, HI['cuello4']] = k * .7
    else: W[:, HI['boca']] = 1
    uv = uvCab(o, None)
    for v in o.data.vertices: v.co += Vector(N0)
    PARTES.append((o, np.c_[c, bar], uv, hp(W), 0))
def enCab(l): return [tuple(np.array(q) + N0) for q in l]
for s in (-1, 1):
    for P, r0, n, hu in (([(s * .36, .18, .60), (s * .62, -.55, 1.12), (s * .85, -1.45, 1.38), (s * .88, -2.25, 1.75), (s * .72, -2.75, 2.35)], .235, 40, 'cabeza'), ([(s * .60, .02, .42), (s * .92, -.45, .60), (s * 1.10, -1.05, .66), (s * 1.12, -1.45, .90)], .13, 20, 'cabeza'), ([(s * .68, .15, -.18), (s * .92, -.18, -.30), (s * 1.05, -.62, -.34), (s * 1.05, -.90, -.24)], .10, 14, 'cabeza'), ([(s * .56, .30, -.42), (s * .72, .0, -.62), (s * .78, -.35, -.68)], .07, 10, 'cabeza')):
        t = np.linspace(0, 1, n); r = r0 * (1 - t) ** .75 * (1 + .075 * np.abs(np.sin(t * n * .62 * 1.3)) ** .5) + .008; o = aplica(T('cuerno', enCab(curva(P, n)), r, 12), 'TRIANGULATE'); k = np.repeat(t, 12); an_ = np.repeat(np.abs(np.sin(t * n * .62 * 1.3)), 12); liso(o, mz(np.tile(CUE1 * 1.1, (n * 12, 1)), CUE2, ss(0, .75, k)) * (.72 + .28 * an_[:, None]), soloHueso(o, hu), 1)
    l = 'd' if s > 0 else 'i'; rib = [[(s * .74, .10, .20), (s * 1.15, -.12, .75), (s * 1.45, -.42, 1.20)], [(s * .76, .05, .14), (s * 1.32, -.40, .42), (s * 1.72, -.92, .62)], [(s * .76, .02, .06), (s * 1.28, -.52, .08), (s * 1.60, -1.08, .08)], [(s * .74, 0, -.04), (s * 1.08, -.45, -.18), (s * 1.25, -.86, -.30)]]; R_ = [np.array(enCab(curva(q, 9))) for q in rib]  # las orejas de aleta, como las del bebé
    for q in R_: o = aplica(T('rib', q, np.linspace(.05, .012, 9), 6), 'TRIANGULATE'); liso(o, np.tile(VER * .9, (54, 1)), soloHueso(o, 'oreja' + l), .2)
    for k in range(3):
        P = np.zeros((6, 9, 3)); t = np.linspace(0, 1, 9)
        for i in range(6): u = i / 5; q = t * (1 - .22 * math.sin(u * math.pi)); a = np.array([np.interp(q, t, R_[k][:, j]) for j in range(3)]).T; b = np.array([np.interp(q, t, R_[k + 1][:, j]) for j in range(3)]).T; P[i] = a + (b - a) * u
        o = rejilla('lona', P); aplica(o, 'TRIANGULATE'); W = np.zeros((54, len(H))); W[:, HI['oreja' + l]] = 1; LON.append((o, W, np.full(54, .15001), np.c_[np.repeat((k + np.linspace(0, 1, 6)) / 5, 9), np.tile(t, 6)]))
for y, al in ((.75, .30), (.38, .46), (0, .62), (-.38, .58)): z = np.interp(y, SEC[:, 0], SEC[:, 2]); placa(np.array([0, y, z - .04]) + N0, (0, -.5, 1), al, .17, '', lambda o: soloHueso(o, 'cabeza'))
def pincho(b, d, l, r, hu, c0=CUE2): b = np.array(b, float); d = np.array(d, float); d /= np.linalg.norm(d); o = aplica(T('pincho', enCab([b - d * .05, b + d * l * .5, b + d * l + np.array([0, -l * .22, l * .10])]), [r, r * .66, .006], 8), 'TRIANGULATE'); liso(o, mz(np.tile(CUE1 * 1.25, (24, 1)), c0, np.repeat([0, .6, 1], 8)), soloHueso(o, hu), .8)
for s in (-1, 1):
    for (y, x, z), l in zip(((.44, .70, .76), (.64, .78, .78), (.84, .81, .775), (1.04, .785, .765), (1.24, .68, .70), (1.42, .58, .62)), (.13, .17, .20, .19, .15, .11)): pincho((s * x, y, z), (s * .55, -.35, .8), l, .045 + l * .12, 'cabeza')
    for (y, x, z), l in zip(((.16, .80, -.06), (.34, .90, -.20), (.56, .94, -.30), (.28, .86, .16)), (.17, .22, .18, .15)): pincho((s * x, y, z), (s * .8, -.7, -.15), l, .05 + l * .1, 'cabeza')
    for (y, x, z), l in zip(((.20, .62, -.62), (.48, .64, -.66), (.78, .60, -.62), (1.08, .52, -.56)), (.34, .32, .25, .18)): pincho((s * x, y, z), (s * .42, -.55, -.75), l, .05 + l * .12, 'boca')
    for y, x, l in ((2.30, .22, .13), (2.52, .24, .19), (2.70, .17, .24)): pincho((s * x, y, -.44), (s * .15, -.10, -1), l, .035 + l * .08, 'boca')
pincho((0, 2.76, -.42), (0, -.10, -1), .34, .062, 'boca')
for s in (-1, 1):  # los parpados: un borde grueso de piel, en almendra, alrededor del ojo
    an_ = np.linspace(0, math.tau, 30); aro = [(s * (.70 - .10 * abs(math.cos(a)) ** 2 + .03 * math.sin(a)) - s * .02, 1.09 + .255 * math.cos(a), .345 + .165 * math.sin(a) * (1 - .25 * max(0, -math.sin(a))) + .035 * math.cos(a) * -1) for a in an_]
    o = aplica(T('parpado', enCab(aro), [.050 + .018 * max(0, math.sin(a)) for a in an_], 8), 'TRIANGULATE'); liso(o, mz(np.tile(VER * .55, (240, 1)), OSC * .7, np.repeat(.5 + .5 * np.sin(an_), 8)), soloHueso(o, 'cabeza'), .3)
DI = []
for s in (-1, 1):  # dientes
    for y, h, a in ((2.72, .20, .27), (2.45, .13, .36), (2.2, .10, .36), (1.95, .12, .355), (1.7, .09, .38), (1.45, .10, .42), (1.2, .08, .48)): DI.append(('cabeza', (s * a, y, -.13), (0, 0, -h - .06), .040 + h * .12))
    for y, h, a in ((2.62, .15, .23), (2.3, .09, .30), (1.95, .08, .31), (1.6, .08, .34), (1.25, .07, .42)): DI.append(('boca', (s * a, y, -.29), (0, 0, h + .07), .035 + h * .12))
for h, a, d, r in DI: a = Vector(a) + Vector(N0); o = aplica(T('diente', [a, a + Vector(d) * .55, a + Vector(d)], [r, r * .72, .006], 7), 'TRIANGULATE'); liso(o, np.tile(col(.96, .93, .84), (21, 1)), soloHueso(o, h), 1)
o = aplica(T('lengua', enCab(curva([(0, .6, -.34), (0, 1.3, -.27), (0, 1.9, -.25), (0, 2.35, -.28)], 12)), [(.20 * math.sqrt(max(1 - (q * .97) ** 4, .02)), .055) for q in np.linspace(0, 1, 12)], 12, lad=(1, 0, 0)), 'TRIANGULATE'); liso(o, np.tile(col(.80, .33, .38), (144, 1)), soloHueso(o, 'boca'), .5)
OJOS = []
for s in (-1, 1): o = bola(tuple(np.array([s * OJO[0], OJO[1], OJO[2]]) + N0 + (-s * .035, 0, 0)), RO, (1, 1.05, 1), 3); aplica(o, 'TRIANGULATE'); OJOS.append(o)
# --- Guardar
def cierra(partes, uvs_por_v, arb, lejos):
    vs, ns, us, ao, co, hu, pe, tri = [], [], [], [], [], [], [], []
    for o, C_, uv, (h, w), tipo in partes:
        m = o.data; visto = {}; S = {}
        for f in m.polygons:
            c = []
            for j, i in enumerate(f.vertices):
                u = uv[f.index][j] if uv is not None else (tipo, .999); key = (i, round(u[0], 4), round(u[1], 4))
                if key not in visto:
                    if i not in S: S[i] = sombra(m.vertices[i].co, m.vertices[i].normal, arb, lejos)
                    visto[key] = len(vs); vs.append(m.vertices[i].co[:]); ns.append(m.vertices[i].normal[:]); us.append(u); ao.append(S[i]); co.append(C_[i]); hu.append(h[i]); pe.append(w[i])
                c.append(visto[key])
            tri.append(c)
    return vs, ns, us, ao, co, tri, hu, pe
arb = arbol([p[0] for p in PARTES]); G = Guarda()
for k in range(3):  # tres trozos: cuerpo, cabeza y lo demás, para no pasar de 65.000 vértices
    l = [p for p in PARTES if (0 if p[0] is cuerpo else 1 if p[0] in (cab, man) else 2) == k]; a = cierra(l, None, arb, 1.6 if k != 1 else .7); G.pon(['cuerpo', 'cabeza', 'cosas'][k], *a[:6], 18, a[6], a[7])
vs, ns, us, co, tri, hu, pe = [], [], [], [], [], [], []
for o, W, sue, uv in LON:
    b = len(vs); h, w = mejores(W)
    for i, v in enumerate(o.data.vertices): vs.append(v.co[:]); ns.append(v.normal[:] if v.normal.z >= 0 else (-v.normal)[:]); us.append((min(uv[i][0], 1), uv[i][1])); co.append((sue[i], abs(sue[i] - .15001) < 1e-7, 0, 0)); hu.append(h[i]); pe.append(w[i])
    tri += [[b + i for i in f.vertices] for f in o.data.polygons]
G.pon('lona', vs, ns, us, [1] * len(vs), co, tri, 18, hu, pe)
vs, ns, us, co, tri = [], [], [], [], []
for o, s in zip(OJOS, (-1, 1)): b = len(vs); vs += [v.co[:] for v in o.data.vertices]; ns += [v.normal[:] for v in o.data.vertices]; us += [(0 if s < 0 else 1, 0)] * len(o.data.vertices); tri += [[b + i for i in f.vertices] for f in o.data.polygons]
n = len(vs); G.pon('ojos', vs, ns, us, [1] * n, [(1, 1, 1, 1)] * n, tri, 18, [(HI['cabeza'], 0, 0, 0)] * n, [(1, 0, 0, 0)] * n)
yz = lambda v: [round(v[0], 4), round(v[2], 4), round(v[1], 4)]
G.escribe(SAL, 'dragona', huesos=[[h[0], h[1], yz(h[2])] for h in H], ojo=yz(OJO + N0 - (.035, 0, 0)), radioOjo=RO)
if FOTO:
    todos = []
    for o, C_, *_ in PARTES:
        a = o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        for i, c in enumerate(C_): a.data[i].color = (*[float(x) ** 2.0 for x in c[:3]], 1)
        todos.append(o); 
        for f in o.data.polygons: f.use_smooth = True
    for o, *_ in LON: a = o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); [setattr(d, 'color', (.33, .17, .45, 1)) for d in a.data]; todos.append(o)
    for o in OJOS: a = o.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); [setattr(d, 'color', (.9, .5, .05, 1)) for d in a.data]; todos.append(o)
    foto(FOTO + '/d1.png', todos, (7.5, 17.5, 4.6), (0, 10.4, 2.0), lente=60); foto(FOTO + '/d2.png', todos, (6.2, 11.6, 2.8), (0, 10.4, 2.1), lente=50); foto(FOTO + '/d3.png', todos, (17, 24, 11), (0, 0, 0), lente=35); foto(FOTO + '/d4.png', todos, (-16, -14, 13), (0, 1, 0), lente=30)
