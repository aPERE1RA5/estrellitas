"""Lo que da vida al Mar Profundo (notas de la familia, 1 ene. 2027): barcos hundidos con casco de una pieza, corales nuevos y los muebles del faro.
Uso: <python con bpy> tools/reino/blender/vivo.py <carpeta de salida>   →  vivo.bin y vivo.json. Luego: node tools/reino/aprieta.mjs vivo
Materiales como en hondo.py (0 tablas, 1 roca…); `faroint` usa los de la ciudad; lo de color, con `sale`."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piezas import *
TABLA, ROCA = 0, 1; random.seed(21); np.random.seed(21); az = random.uniform; uni = lambda v: v / (np.linalg.norm(v) + 1e-9)
def tabla(s, p, q, w, g, n, mat=TABLA, paso=1.7, **k):
    p, q, n = V(*p), V(*q), V(*n); d = uni(q - p); n = uni(n - d * (n @ d)); u = np.cross(n, d) * w / 2; n = n * g / 2
    for a, b, c, e in ((p - u + n, q - u + n, q + u + n, p + u + n), (q - u - n, p - u - n, p + u - n, q + u - n), (p + u + n, q + u + n, q + u - n, p + u - n), (p - u - n, q - u - n, q - u + n, p - u + n)): s.cara(a, b, c, e, mat, paso, **k)
    for a, b, c, e in ((q - u + n, q - u - n, q + u - n, q + u + n), (p - u - n, p - u + n, p + u + n, p + u - n)): s.cara(a, b, c, e, mat, 9, **k)
def rollo(s, P, R, mat, lados=10, **k):
    """Un cuerpo redondo por una lista de puntos."""
    P = [V(*p) for p in P]; Q, U, T_ = [], [], []; lar = 0
    for i, p in enumerate(P):
        t = uni(P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]); a = uni(np.cross(t, V(0, 0, 1) if abs(t[2]) < .9 else V(1, 0, 0))); b = np.cross(t, a); lar += np.linalg.norm(p - P[i - 1]) if i else 0
        for j in range(lados + 1): g = j / lados * math.tau; Q.append(p + (a * math.cos(g) + b * math.sin(g)) * R[i]); U.append((8 + lar, 4 + g * max(R[i], .1)))
    for i in range(len(P) - 1):
        for j in range(lados): e = i * (lados + 1) + j; T_ += [(e, e + 1, e + lados + 2), (e, e + lados + 2, e + lados + 1)]
    s.pon(Q, U, [t[::-1] for t in T_], mat, **k)
FX = curva([(0, 0), (.40, .015), (.74, .10), (.95, .30), (1.0, .56), (.95, .80), (.87, 1.)], 41)
class Casco:
    """El casco de un barco: u = de popa (0) a proa (1), t = de la quilla (0) a la borda (1)."""
    def __init__(c, L=24., B=4.7, D=6.3): c.L, c.B, c.D = L, B, D
    def borda(c, u): return c.D * (1 + .16 * ((u - .42) / .58) ** 2) + 1.15 * float(ss(.30, .25, u)) + .55 * float(ss(.84, .88, u))
    def p(c, l, u, t, dentro=0.):
        i = min(int(t * 40), 39); q = t * 40 - i; fx, fz = FX[i] * (1 - q) + FX[i + 1] * q; w = c.B * (.66 + .34 * float(ss(0, .42, u))) * (1 - float(np.clip((u - .55) / .45, 0, 1)) ** 2.5); qui = .9 * float(ss(.16, 0, u)) + 1.5 * float(ss(.86, 1, u))
        fx = mezcla(fx, min(1, t * 1.25) ** .8, float(ss(.55, 1, u)) * .55); H = c.borda(u); return V(l * max(w * fx - dentro, 0), (u - .5) * c.L + 1.9 * t * t * float(ss(.75, 1, u)) - .9 * t * float(ss(.1, 0, u)), qui + (H - qui) * fz)
    def n(c, l, u, t): e = .01; return uni(np.cross(c.p(l, min(u + e, 1), t) - c.p(l, max(u - e, 0), t), c.p(l, u, min(t + e, 1)) - c.p(l, u, max(t - e, 0))) * l)
mezcla = lambda a, b, k: a * (1 - k) + b * k
def casco(s, c, u0=0., u1=1., hoyos=(), NU=60, NT=22, portas=(), vida=.55, rota=None):
    """La tablazón, entera: los agujeros siguen las tablas, con los cantos a trozos. hoyos = [(lado, u, t, ancho u, alto t)]."""
    for l in (-1, 1):
        jit = [[az(-.02, .02) for _ in hoyos] for _ in range(NT)]; cor = [az(-.05, .05) for _ in range(NT)]
        def falta(i, j):
            u, t = u0 + (u1 - u0) * (i + .5) / NU, (j + .5) / NT
            if rota and (u < rota + cor[j] * 1.3 if u0 < .1 and rota > .1 else False): return True
            for k, (L_, hu, ht, a, b) in enumerate(hoyos):
                if L_ == l and abs(t - ht) < b and abs(u - hu - jit[j][k]) < a * math.sqrt(1 - ((t - ht) / b) ** 2) + jit[j][k] * .8: return True
            return any(abs(u - q) < .0125 and .655 < t < .765 for q in portas)
        for d, sg in ((0., 1), (.17, -1)):  # por fuera y por dentro
            P, U, R = [], [], []
            for i in range(NU + 1):
                u = u0 + (u1 - u0) * i / NU; v = 0; an = None
                for j in range(NT + 1): t = j / NT; q = c.p(l, u, t, d); v += np.linalg.norm(q - an) if an is not None else 0; an = q; P.append(q); U.append((3 + u * c.L, 20 - v)); R.append(.85 if .60 < t < .80 and d == 0 and noise.noise(Vector((u * 9, t * 5, l))) > -.12 else 0)
            f = NT + 1; T_ = []
            for i in range(NU):
                for j in range(NT):
                    if falta(i, j): continue
                    e = i * f + j; a = [(e, e + f, e + f + 1), (e, e + f + 1, e + 1)]; T_ += a if l * sg > 0 else [z[::-1] for z in a]
            s.pon(P, U, T_, TABLA, vida=vida if d == 0 else .3); s.c[-1][:, 2] = R
        P, U, T_ = [], [], []  # los cantos rotos
        for j in range(NT):
            for i in range(NU + 1):
                a, b = (falta(i - 1, j) if i else True), (falta(i, j) if i < NU else True)
                if a != b:
                    u = u0 + (u1 - u0) * i / NU; k = len(P); P += [c.p(l, u, j / NT), c.p(l, u, (j + 1) / NT), c.p(l, u, (j + 1) / NT, .17), c.p(l, u, j / NT, .17)]; U += [(3, 3), (3.3, 3), (3.3, 3.17), (3, 3.17)]; T_ += [(k, k + 1, k + 2), (k, k + 2, k + 3)]
        if T_: s.pon(P, U, T_, TABLA, vida=.2)
def cinton(s, c, t, u0, u1, g=.30, n=26, lados=(-1, 1), fuera=.06, salta=0.):
    for l in lados:
        k = np.linspace(u0, u1, n)
        for a, b in zip(k, k[1:]):
            if az(0, 1) < salta: continue
            m = c.n(l, (a + b) / 2, t); tabla(s, c.p(l, a, t) + m * fuera, c.p(l, b, t) + m * fuera, g, g * .8, m, paso=3, vida=.5)
def cuadernas(s, c, us, h=1.0, g=.26):
    for u in us:
        for l in (-1, 1):
            k = np.linspace(.02, h if np.isscalar(h) else az(*h), 10)
            for a, b in zip(k, k[1:]): tabla(s, c.p(l, u, a, .30), c.p(l, u, b, .30), g, g * 1.2, c.n(l, u, (a + b) / 2), paso=3, vida=.5)
def cubierta(s, c, u0, u1, baja=.95, hoyo=None, falta=.12, NX=11, NU=24):
    P, U, T_ = [], [], []; f = NX + 1; corta = [(az(0, 1), az(.3, .9), az(.05, .25)) for _ in range(NX)]
    for i in range(NU + 1):
        u = u0 + (u1 - u0) * i / NU; z = c.D * (1 + .16 * ((u - .42) / .58) ** 2) - baja; w = abs(c.p(1, u, .86, .2)[0])
        for j in range(f): x = -1 + 2 * j / NX; P.append((x * w, (u - .5) * c.L, z + .14 * (1 - x * x))); U.append((3 + (u - .5) * c.L + 12, 10 + x * c.B))
    for i in range(NU):
        for j in range(NX):
            k = (i + .5) / NU; r, cc, an = corta[j]
            if r < falta * 2 and abs(k - cc) < an or hoyo and abs(k - hoyo[0]) < hoyo[1] and 3 < j < NX - 4: continue
            e = i * f + j; T_ += [(e, e + 1, e + f + 1), (e, e + f + 1, e + f)]
    s.pon(P, U, T_, TABLA, vida=.95); s.pon(np.array(P) - V(0, 0, .16), U, [t[::-1] for t in T_], TABLA, vida=.15)
    for i in range(0, NU, 3): u = u0 + (u1 - u0) * i / NU; w = abs(c.p(1, u, .86, .2)[0]); z = c.D * (1 + .16 * ((u - .42) / .58) ** 2) - baja - .28; tabla(s, (-w, (u - .5) * c.L, z), (w, (u - .5) * c.L, z), .26, .24, (0, 1, 0), paso=3, vida=.3)
def barandilla(s, c, u0, u1, falta=.25, alto=.72, n=18):
    for l in (-1, 1):
        k = np.linspace(u0, u1, n); on = [az(0, 1) > falta for _ in k]
        for i, u in enumerate(k):
            p = c.p(l, u, 1, .1)
            if on[i]: rollo(s, [p, p + V(0, 0, alto * .25), p + V(0, 0, alto * .55), p + V(0, 0, alto)], [.055, .10, .06, .06], TABLA, 6, vida=.3)
            if i and on[i] and on[i - 1]: a = c.p(l, k[i - 1], 1, .1); tabla(s, a + V(0, 0, alto), p + V(0, 0, alto), .22, .12, (0, 0, 1), paso=3, vida=.8)
def canon(s, p, d, e=1.): p, d = V(*p), uni(V(*d)); rollo(s, [p - d * .9 * e, p - d * .8 * e, p - d * .1 * e, p + d * .55 * e, p + d * .62 * e, p + d * .78 * e, p + d * .80 * e, p + d * .55 * e], [q * e for q in (.02, .24, .22, .16, .21, .20, .12, .11)], ROCA, 12, vida=.35)
def porta(s, c, l, u, abre=1.):
    """Una porta: marco, tapa levantada y la boca del cañón."""
    a, b, t0, t1 = u - .0165, u + .0165, .655, .765; n = c.n(l, u, .71) * .07
    for p, q in (((a, t0), (b, t0)), ((b, t0), (b, t1)), ((b, t1), (a, t1)), ((a, t1), (a, t0))): tabla(s, c.p(l, *p) + n, c.p(l, *q) + n, .15, .15, n, paso=3, vida=.2)
    m = uni(n); h = (c.p(l, a, t1) + c.p(l, b, t1)) / 2 + n; w = np.linalg.norm(c.p(l, a, t1) - c.p(l, b, t1)); d = uni(m * .9 + V(0, 0, .35 if abre > .5 else -1.2)); tabla(s, h, h + d * .74, w, .09, np.cross(d, V(0, 1, 0)), paso=3, vida=.5)
    if abre > .5: canon(s, (c.p(l, u, t0) + c.p(l, u, t1)) / 2 + m * .15, m + V(0, 0, az(-.12, .1)))
def soga(s, p, q, g=.055, cae=.0, n=1):
    p, q = V(*p), V(*q); k = np.linspace(0, 1, n + 1); P = [p * (1 - i) + q * i - V(0, 0, cae * 4 * i * (1 - i)) for i in k]
    for a, b in zip(P, P[1:]): tabla(s, a, b, g, g, (.3, 1, .2), paso=99, vida=.35)
def palo(s, c, u, alto, r=.34, rota=False, cofa=True, jarcia=True, verga=.62, tuerce=0.):
    b = V(0, (u - .5) * c.L, .6); t = b + V(tuerce, -.05 * alto, alto); P = [b * (1 - k) + t * k for k in np.linspace(0, 1, 7)]; rollo(s, P, [r * (1 - .45 * k) for k in np.linspace(0, 1, 7)], TABLA, 12, vida=.45)
    if rota:
        for i in range(6): g = i / 6 * 6.28; tabla(s, t - V(0, 0, .2), t + V(math.cos(g) * .22, math.sin(g) * .22, az(.4, 1.1)), .14, .05, (math.cos(g), math.sin(g), 0), paso=3, vida=.1)
    if cofa: k = b * .24 + t * .76; s.torno([(.3, -.5), (1.0, 0), (1.25, .08), (1.25, .2), (.35, .2)], tuple(k), TABLA, 16, vida=.5); [tabla(s, k + V(math.cos(g) * 1.2, math.sin(g) * 1.2, .15), k + V(math.cos(g) * 1.25, math.sin(g) * 1.25, .75), .10, .10, (math.cos(g), math.sin(g), 0), paso=3, vida=.3) for g in np.linspace(0, 6.28, 11)[:-1]]
    if verga: k = b * (1 - verga) + t * verga; rollo(s, [k + V(-4.6, -.45, -.9), k + V(0, -.45, 0), k + V(3.4, -.45, .7)], [.12, .22, .13], TABLA, 9, vida=.6); [soga(s, k + V(x, -.45, x * .2 - .1), k + V(x + az(-.3, .3), -.5, x * .2 - az(1.2, 3.4)), .07) for x in np.linspace(-4.2, 3, 7)]
    if jarcia:
        k = b * .26 + t * .74
        for l in (-1, 1):
            f = [c.p(l, u - .075 + .032 * i, 1, -.12) for i in range(5)]
            for q in f: soga(s, q, k, .06)
            for j in range(1, 11):
                if az(0, 1) < .22: continue
                v = j / 13; A = [q * (1 - v) + k * v for q in f]; a = 0 if az(0, 1) > .25 else 2; soga(s, A[a], A[4], .045)
def popa(s, c):
    """El espejo de popa: tablas, dos filas de ventanas con sus cristales rotos, balcón y farol."""
    N, M = 24, 20; P, U, T_ = [], [], []; gu = lambda x, t: c.p(1 if x > 0 else -1, 0, t) * V(abs(x), 1, 1) + V(0, -.02, 0)
    for j in range(M + 1):
        for i in range(N + 1): P.append(gu(-1 + 2 * i / N, j / M) + V(0, 0, 0)); q = P[-1]; U.append((10 + q[0], 20 - q[2]))
    vent = [(x, t) for t in (.70, .87) for x in (-.56, 0, .56)]; hue = lambda i, j: any(abs(-1 + 2 * (i + .5) / N - x) < .17 and abs((j + .5) / M - t) < .052 for x, t in vent)
    for j in range(M):
        for i in range(N):
            if hue(i, j): continue
            e = j * (N + 1) + i; T_ += [(e, e + 1, e + N + 2), (e, e + N + 2, e + N + 1)]
    s.pon(P, U, T_, TABLA, vida=.5); s.c[-1][:, 2] = [.85 if p[2] > 4.0 else 0 for p in P]; s.pon(np.array(P) + V(0, .15, 0), U, [t[::-1] for t in T_], TABLA, vida=.2)
    for x, t in vent:
        a, b, e, f = gu(x - .17, t - .05), gu(x + .17, t - .05), gu(x + .17, t + .05), gu(x - .17, t + .05); o = V(0, -.07, 0)
        for p, q in ((a, b), (b, e), (e, f), (f, a)): tabla(s, p + o, q + o, .17, .14, (0, -1, 0), paso=3, vida=.15)
        for k in (.33, .67): tabla(s, a * (1 - k) + b * k, f * (1 - k) + e * k, .06, .06, (0, -1, 0), paso=3, vida=.1)
        tabla(s, (a + f) / 2, (b + e) / 2, .06, .06, (0, -1, 0), paso=3, vida=.1)
    for t in (.61, .785, .955): a, b = gu(-1.06, t), gu(1.06, t); tabla(s, a + V(0, -.16, 0), b + V(0, -.16, 0), .24, .30, (0, -1, 0), paso=2, vida=.4)
    a, b = gu(-1, .785) + V(0, -.95, .05), gu(1, .785) + V(0, -.95, .05); tabla(s, a + V(0, .45, 0), b + V(0, .45, 0), 1.0, .12, (0, 0, 1), paso=2, vida=.7); tabla(s, a + V(0, 0, .8), b + V(0, 0, .8), .16, .12, (0, 0, 1), paso=2, vida=.6)
    for k in np.linspace(0, 1, 13):
        if az(0, 1) > .15: p = a * (1 - k) + b * k; rollo(s, [p, p + V(0, 0, .25), p + V(0, 0, .5), p + V(0, 0, .8)], [.05, .10, .05, .05], TABLA, 6, vida=.2)
    k = gu(0, 1) + V(0, -.3, .1); s.torno([(.08, 0), (.10, .5), (.34, .6), (.40, .75), (.40, 1.35), (.46, 1.42), (.10, 1.75), (.0, 1.95)], tuple(k), ROCA, 8, vida=.3)
def ancla(s, p, d, e=1.):
    p, d = V(*p), uni(V(*d)); u = uni(np.cross(d, V(0, 0, 1))); rollo(s, [p, p + d * 3 * e], [.13 * e, .11 * e], ROCA, 8, vida=.8); rollo(s, [p + d * 3.2 * e + (u * math.cos(a) + d * math.sin(a)) * .3 * e for a in np.linspace(0, 6.28, 13)], [.06 * e] * 13, ROCA, 7, vida=.8); rollo(s, [p + d * 2.6 * e - V(0, 0, .9 * e), p + d * 2.6 * e + V(0, 0, .9 * e)], [.12 * e] * 2, TABLA, 7, vida=.8)
    P = [p + u * 1.35 * e * math.sin(a) + d * 1.25 * e * (1 - math.cos(a)) for a in np.linspace(-1.15, 1.15, 13)]; rollo(s, P, [(.06 + .09 * math.cos(a)) * e for a in np.linspace(-1.15, 1.15, 13)], ROCA, 8, vida=.8)
    for i, j in ((0, 1), (-1, -2)): tabla(s, P[i] + uni(P[i] - P[j]) * .25 * e, P[j] - uni(P[i] - P[j]) * .25 * e, .5 * e, .08 * e, V(0, 0, 1), ROCA, paso=3, vida=.8)
def barrilete(s, p, d, e=.5): p, d = V(*p), uni(V(*d)); rollo(s, [p - d * e * .9, p - d * e * .88, p - d * e * .45, p, p + d * e * .45, p + d * e * .88, p + d * e * .9], [.02, e * .62, e * .74, e * .78, e * .74, e * .62, .02], TABLA, 12, vida=.8)
giro = lambda cab, lado: np.array([[1, 0, 0], [0, math.cos(math.radians(cab)), -math.sin(math.radians(cab))], [0, math.sin(math.radians(cab)), math.cos(math.radians(cab))]]) @ np.array([[math.cos(math.radians(lado)), 0, math.sin(math.radians(lado))], [0, 1, 0], [-math.sin(math.radians(lado)), 0, math.cos(math.radians(lado))]])
def por(s, k0, g):  # solo lo puesto desde k0
    for i in range(k0, len(s.p)): s.p[i], s.n[i] = s.p[i] @ g[0].T + g[1], s.n[i] @ g[0].T
# --- El galeón entero, recostado y medio tragado por la arena
c = Casco(); s = Pieza(); s.tuerce = .10; PO = (.34, .43, .52, .61); casco(s, c, hoyos=((1, .47, .36, .10, .17), (-1, .68, .50, .085, .15), (1, .74, .86, .05, .16), (-1, .30, .30, .07, .12), (-1, .45, .93, .05, .10)), portas=PO)
for t, g in ((.60, .26), (.80, .24), (.985, .30)): cinton(s, c, t, 0, .985, g, salta=.06)
cuadernas(s, c, np.linspace(.12, .86, 10)); cubierta(s, c, .26, .93, hoyo=(.42, .10)); cubierta(s, c, .01, .27, baja=-.45); barandilla(s, c, .0, .26, .15); barandilla(s, c, .30, .84, .45, n=26); popa(s, c)
for l in (-1, 1):
    for i, u in enumerate(PO): porta(s, c, l, u, 1 if (i + l) % 3 else 0)
palo(s, c, .62, 9.5, rota=True, cofa=False, jarcia=False, verga=0); palo(s, c, .40, 15, .40); palo(s, c, .14, 11, .26, cofa=False, verga=.7)
b = c.p(1, 1, 1) * V(0, 1, 1); rollo(s, [b + V(0, -2.4, -.5), b + V(0, 1.5, .9), b + V(0, 5.2, 2.3)], [.28, .24, .13], TABLA, 9, vida=.5); rollo(s, [c.p(1, 1, t) * V(0, 1, 1) + V(0, .10, 0) for t in np.linspace(.02, 1, 9)], [.24] * 9, TABLA, 7, vida=.6)
soga(s, b + V(0, 5, 2.2), (0, (.40 - .5) * c.L - .3, 11.5), .07, .7, 7); GI = (giro(-5, 15), V(0, 0, -1.9)); por(s, 0, GI)
ancla(s, (6.3, 7.5, .25), (.5, -1, .06), 1.05); barrilete(s, (6.9, .5, .3), (1, .4, .1)); barrilete(s, (7.7, 2.2, .35), (.2, 1, 0), .55); canon(s, (6.2, -3.6, .25), (1, -.6, .12), 1.3); [tabla(s, (x, y, .1), (x + a, y + b, .22), .36, .10, (0, 0, 1), paso=3, vida=.9) for x, y, a, b in ((5.9, 3.5, 2.2, 1.1), (6.6, -6, .8, 2.4), (-6.8, -2, -1.8, 1.9), (-7.2, 4, -.4, 2.6))]
s.cierra('pecio1', lejos=2.4, vida=1.)
# --- La proa de otro, clavada en la arena y mirando a la superficie
s = Pieza(); s.tuerce = .10; casco(s, c, .46, 1, hoyos=((1, .72, .45, .07, .17), (-1, .80, .62, .05, .14)), NU=34, portas=(.61,), rota=None); cuadernas(s, c, (.46, .52, .60, .68, .77, .86), (.7, 1.)); cubierta(s, c, .50, .93, falta=.25, NU=16)
for t, g in ((.60, .26), (.80, .24), (.985, .30)): cinton(s, c, t, .47, .985, g, 15, salta=.08)
barandilla(s, c, .56, .88, .35, n=15); [porta(s, c, l, .61) for l in (-1, 1)]; palo(s, c, .70, 9.5, .36, verga=.66, tuerce=.5); rollo(s, [b + V(0, -2.4, -.5), b + V(0, 1.5, .9), b + V(0, 5.2, 2.3)], [.28, .24, .13], TABLA, 9, vida=.5); rollo(s, [c.p(1, 1, t) * V(0, 1, 1) + V(0, .10, 0) for t in np.linspace(.02, 1, 9)], [.24] * 9, TABLA, 7, vida=.6)
por(s, 0, (giro(42, 10), V(0, .5, 1.1))); ancla(s, (5.6, -1.5, .3), (-.2, -1, .05), 1.); barrilete(s, (5.2, 3.4, .32), (1, .2, .1)); canon(s, (-5.8, 1, .25), (-1, .7, .1), 1.3); s.cierra('pecio2', lejos=2.4, vida=1.)
# --- El cuarto del faro: limpio, sin losas sueltas
MURO_, CAL_ = 0, 1; s = Pieza(); s.tuerce = .03; R, L = 3.7, 6.4; NS, NL = 40, 14; P, U, T_ = [], [], []
for i in range(NS + 1):
    a = i / NS * math.tau
    for j in range(NL + 1): x = -L + 2 * L * j / NL; P.append((x, R * math.cos(a), 1.9 + R * math.sin(a))); U.append((12 + a * R, 20 - x))
for i in range(NS):
    for j in range(NL): e = i * (NL + 1) + j; T_ += [(e, e + 1, e + NL + 2), (e, e + NL + 2, e + NL + 1)]
s.pon(P, U, T_, CAL_, vida=.16); s.c[-1][:, 2] = [1 if int((p[0] + L) / 2.56) % 2 else 0 for p in P]; s.cara((-L, -3.25, 0), (L, -3.25, 0), (L, 3.25, 0), (-L, 3.25, 0), MURO_, .8, vida=.10); s.cara((-L, -R, -2), (-L, R, -2), (-L, R, 5.7), (-L, -R, 5.7), MURO_, .8, vida=.3)
s.hueco('redonda', (.4, R - .30, 1.35), (1, 0, 0), (0, -1, 0), .95, fondo=.12); s.cierra('faroint', lejos=2.2, sombra_suelo=False, vida=.8)
# ================= Lo de color =================
col = lambda *a: np.array(a, float); mz = lambda a, b, k: np.array(a) * (1 - k) + np.array(b) * k; F = lambda r, g, b, a=0: (lambda p, n: (r, g, b, a)); g = np.linspace(0, math.tau, 33)
def sale(nom, l, lejos=.4):
    for o, _ in l: aplica(o, 'TRIANGULATE')
    arb = arbol([o for o, _ in l]); vs, ns, ao, co, tri = [], [], [], [], []
    for o, c_ in l:
        m = o.data; m.update(); b = len(vs)
        for v in m.vertices: k = c_(v.co, v.normal); vs.append(v.co[:]); ns.append(v.normal[:]); ao.append(sombra(v.co, v.normal, arb, lejos)); co.append(k if len(k) == 4 else (*k, 0))
        tri += [tuple(b + i for i in f.vertices) for f in m.polygons]
    G.pon(nom, vs, ns, np.zeros((len(vs), 2)), ao, np.clip(co, 0, 1), tri, np.abs(np.array(vs)).max() * 1.001)
def bloq(a, b, r=.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=[(p + q) / 2 for p, q in zip(a, b)]); o = bpy.context.object; o.scale = [q - p for p, q in zip(a, b)]; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); aplica(o, 'BEVEL', width=r, segments=2); return o
MAD = lambda p, n: mz(col(.46, .29, .16), col(.66, .44, .25), ss(-.4, .6, ruido(Vector((p.x * 1.5, p.y * 9, p.z * 9)), 2, 3))); LAT = F(.93, .70, .28); PA = lambda c, d, e=3: (lambda p, n: mz(col(*c), col(*d), ss(-.5, .6, ruido(p, e, 3))))
# Corales: abanico, dedos blandos, copas de esponja y plumeros. De pie, de cara a -y
def abanico(nom, c0, c1, sem_, alto=1.5):
    random.seed(sem_); l = []
    def rama(p, a, r, n, L):
        if n == 0 or r < .008: return
        P = [p]; 
        for i in range(3): a += az(-.16, .16); p = p + V(math.sin(a), az(-.05, .05), math.cos(a)) * L / 3; P.append(p)
        l.append((T('r', P, [(r * (1 - .1 * i), r * (1 - .1 * i) * .7) for i in range(4)], 5, lad=(1, 0, 0)), lambda q, m: mz(col(*c0), col(*c1), float(ss(.1, alto, q.z)) * .8 + .2 * az(0, 1))))
        for d in ((-.48, .44) if az(0, 1) > .25 else (-.62, 0, .60)): rama(p, a + d + az(-.12, .12), r * .74, n - 1, L * .80)
    rama(V(0, 0, -.1), 0, .060, 6, alto * .30); sale(nom, [(une([o for o, _ in l]), l[0][1])], .3)
abanico('abanico', (.62, .10, .42), (.98, .42, .68), 3); abanico('abanico2', (.80, .34, .08), (1., .74, .22), 11, 1.25)
random.seed(5); l = []
for i in range(17):
    a = i * 2.4; r = .09 * math.sqrt(i); h = az(.45, 1.0) * (1.15 - r); q = V(math.cos(a), math.sin(a), 0); P = curva([q * r - V(0, 0, .1), q * r * 1.5 + V(0, 0, h * .5), q * r * 2.2 + V(az(-.08, .08), 0, h)], 6); k = az(.055, .085); l.append((T('d', P, [k, k * 1.1, k * 1.15, k * 1.15, k * .95, k * .25], 8), lambda p, n: mz(col(.96, .36, .30), col(1., .76, .52), ss(.1, .95, p.z) * .7 + .3 * (ruido(p, 9, 2) > .1))))
sale('dedos', l, .25)
l = []
for x, y, h, r, c0, c1 in ((0, 0, 1.0, .30, (.30, .22, .72), (.56, .52, .98)), (.46, -.14, .62, .22, (.20, .42, .78), (.46, .80, .98)), (-.42, -.10, .74, .20, (.52, .20, .66), (.90, .52, .92)), (.10, -.42, .40, .17, (.30, .22, .72), (.62, .56, .98))):
    v, f = tubo([(x, y, z * h) for z in (-.1, .05, .35, .7, .95, 1.0, .93, .6, .3)], [r * k for k in (.45, .48, .66, .88, 1.0, .96, .84, .66, .4)], 16); o = malla('e', v, f[:-1]); normales(o); l.append((o, (lambda c0, c1, x, y, h: lambda p, n: mz(col(*c0), col(*c1), ss(0, h, p.z) * .6 + .4 * (.5 + .5 * math.sin(math.atan2(p.y - y, p.x - x) * 9))))(c0, c1, x, y, h)))
sale('copas', l, .3)
l = []; random.seed(9)
for i in range(9):
    a = i * 2.4; r = .13 * math.sqrt(i); x, y = math.cos(a) * r, math.sin(a) * r; h = az(.35, .75); l.append((T('t', [(x, y, -.1), (x, y, h * .6), (x * 1.1, y * 1.1, h)], [.035, .035, .045], 6), F(.84, .76, .58))); cc = ((1., .46, .22), (.98, .88, .50), (.95, .30, .48))[i % 3]
    for j in range(13): b_ = j / 13 * 6.28; R_ = .22; l.append((T('p', [(x * 1.1, y * 1.1, h), (x * 1.1 + math.cos(b_) * R_ * .5, y * 1.1 + math.sin(b_) * R_ * .5, h + .13), (x * 1.1 + math.cos(b_) * R_, y * 1.1 + math.sin(b_) * R_, h + .12)], [(.010, .006), (.034, .006), (.012, .005)], 4, lad=(-math.sin(b_), math.cos(b_), 0)), (lambda cc, h: lambda p, n: mz(col(*cc), col(1, .97, .88), ss(h + .02, h + .14, p.z) * .7))(cc, h)))
sale('plumeros', l, .2)
# Muebles del faro. La pared queda en +y; la cara, hacia -y
def estrella(x, y, r, ri=.45): a = math.atan2(x, y); d = math.hypot(x, y); k = abs(((a * 5 / math.tau) % 1) - .5) * 2; return d < r * (ri + (1 - ri) * k ** 1.4)
v = [[(r * math.cos(a), r * math.sin(a), .035 - .02 * (r > 1.3)) for a in np.linspace(0, math.tau, 73)] for r in np.linspace(0, 1.36, 34)]; o = rejilla('a', v); normales(o)
def alf(p, n):  # un sol sobre verde agua, con cenefa de olas
    r = math.hypot(p.x, p.y); a = math.atan2(p.y, p.x)
    if r < .30: return (1., .86, .46)
    if r < .36: return (.96, .92, .80)
    if r < .46 + .20 * max(0, math.cos(a * 12)) ** .8: return (.98, .70, .30)
    if r < .96: return (.30, .58, .56)
    return (.96, .92, .80) if r < 1.06 + .05 * math.sin(a * 24) else (.52, .40, .62) if r < 1.29 else (.96, .92, .80)
sale('alfombra', [(o, alf)], .2)
random.seed(4); l = [(bloq((-.95, .02, 0), (-.87, .42, 2.2)), MAD), (bloq((.87, .02, 0), (.95, .42, 2.2)), MAD), (bloq((-.9, .38, .05), (.9, .42, 2.15)), F(.36, .22, .13)), (bloq((-1.02, -.02, 2.2), (1.02, .44, 2.28)), MAD)]; LIB = ((.76, .26, .24), (.22, .40, .66), (.90, .68, .26), (.32, .56, .38), (.56, .34, .62), (.92, .86, .72), (.86, .46, .30))
for z in (.08, .62, 1.16, 1.70): l.append((bloq((-.9, .03, z - .03), (.9, .40, z + .03), .01), MAD))
for z, x0, x1 in ((.11, -.84, .1), (.65, -.30, .84), (1.19, -.84, -.05), (1.73, .05, .84)):
    x = x0
    while x < x1:
        w, h = az(.055, .11), az(.28, .42); c_ = LIB[random.randrange(7)]; t_ = 0 if az(0, 1) > .15 else .10; o = bloq((x, .08, z), (x + w, .34, z + h), .012); o.data.transform(__import__('mathutils').Matrix.Translation((x, 0, z)) @ __import__('mathutils').Matrix.Rotation(t_, 4, 'Y') @ __import__('mathutils').Matrix.Translation((-x, 0, -z))); l.append((o, (lambda c_, z, h: lambda p, n: (1., .90, .55) if abs((p.z - z) / h - .78) < .07 else c_)(c_, z, h))); x += w + .008 + t_ * .3
l += [(bola((.48, .20, .33), .17, n=3), lambda p, n: (.36, .62, .40) if ruido(p, 5, 2) > .05 else (.30, .58, .84)), (T('a', [(.48 + .20 * math.cos(a), .20, .33 + .20 * math.sin(a)) for a in g], [.014] * 33, 5), LAT), (T('b', [(.48, .20, .11), (.48, .20, .15)], [.13, .05], 12), LAT)]  # globo terráqueo
l += [(T('j', [(-.62, .2, .65), (-.62, .2, .68), (-.62, .2, .92), (-.62, .2, .97), (-.62, .2, 1.02)], [.13, .15, .15, .09, .10], 14), F(.72, .90, .90)), (bola((-.62, .19, .76), .10, n=2), F(1., .80, .35)), (bola((.42, .18, 1.30), .14, (1.25, .8, .8), 3), lambda p, n: mz(col(1., .80, .70), col(.96, .52, .50), .5 + .5 * math.sin(p.x * 60)))]
l += [(bola((-.45, .2, 1.80), .12, (2.1, .55, .42), 3), F(.58, .34, .20)), (T('m', [(-.45, .2, 1.80), (-.45, .2, 2.12)], [.012, .010], 5), MAD)] + [(rejilla('v', [[(-.45 + x_ * (1 - k), .2 - .05 * math.sin(k * 3.1), 1.86 + .24 * k) for x_ in (-.17, 0, .17)] for k in np.linspace(0, .9, 5)]), F(.97, .94, .86))]
sale('estanteria', l, .25)
l = [(bloq((-.50, -.42, .22), (.50, .36, .50), .08), F(.34, .42, .62)), (bloq((-.50, .22, .30), (.50, .48, 1.18), .11), F(.34, .42, .62))] + [(bloq((min(x * .46, x * .68), -.44, .18), (max(x * .46, x * .68), .40, .72), .09), F(.28, .35, .54)) for x in (-1, 1)]
def remiendos(p, n): i, j = math.floor(p.x / .19 + 9), math.floor((p.y + p.z) / .19 + 9); return LIB[(i * 5 + j * 3) % 7] if min((p.x / .19) % 1, 1 - (p.x / .19) % 1, ((p.y + p.z) / .19) % 1, 1 - ((p.y + p.z) / .19) % 1) > .07 else (.97, .93, .82)
q = [[(x, *yz) for x in np.linspace(-.36, .36, 20)] for yz in curva([(.50, 1.05), (.34, 1.24), (.19, 1.10), (.17, .62), (.02, .535), (-.40, .54), (-.47, .44), (-.47, .24)], 34)]; o = rejilla('m', q); aplica(o, 'SOLIDIFY', thickness=.03); l.append((o, remiendos)); l.append((bola((.14, -.02, .70), .21, (1, .55, 1), 3), F(.98, .80, .40))); l += [(T('p', [(x, y, 0), (x, y, .22)], [.035, .05], 8), MAD) for x in (-.42, .42) for y in (-.32, .34)]; sale('sillon', l, .3)
g2 = np.linspace(0, math.tau, 49); sale('salvavidas', [(T('s', [(.44 * math.cos(a), 0, .44 * math.sin(a)) for a in g2], [(.13, .11)] * 49, 12, lad=(0, 1, 0)), lambda p, n: (.86, .24, .22) if (math.atan2(p.z, p.x) / math.tau * 4 + .25) % 1 < .5 else (.97, .94, .88)), (T('c', [((.58 + .05 * abs(math.sin(a * 2))) * math.cos(a), -.02, (.58 + .05 * abs(math.sin(a * 2))) * math.sin(a)) for a in g2], [.018] * 49, 5), F(.90, .82, .62))], .2)
l = [(T('a', [(.42 * math.cos(a), 0, .42 * math.sin(a)) for a in g], [(.05, .05)] * 33, 8, lad=(0, 1, 0)), MAD), (T('a', [(.42 * math.cos(a), -.045, .42 * math.sin(a)) for a in g], [.014] * 33, 5), LAT), (bola((0, 0, 0), .11, (1, .9, 1), 3), LAT)]
for i in range(8): a = i / 8 * math.tau; l.append((T('r', [(r * math.cos(a), 0, r * math.sin(a)) for r in (.06, .22, .42, .48, .58, .68)], [.026, .036, .030, .022, .040, .026], 8), MAD))
sale('timon', l, .2)
l = [(bloq((-.55, .0, .0), (.55, .06, .14)), MAD)] + [(T('g', [(x, .0, .06), (x, -.13, .04), (x, -.16, .12)], [.022, .020, .026], 7), LAT) for x in (-.38, 0, .38)]  # perchero: su abrigo azul con remiendos y su bufanda
q = [[(-.38 + (w_ * math.cos(a)) * (1 + .10 * math.sin(a * 7) * k), -.12 + (.10 + .05 * k) * math.sin(a), .06 - 1.02 * k) for a in np.linspace(0, math.tau, 41)] for k, w_ in zip(np.linspace(0, 1, 14), (.05, .17, .21, .21, .20, .20, .21, .22, .23, .25, .26, .28, .29, .30))]
abri = lambda p, n: (.60, .40, .62) if abs(p.x + .28) < .055 and abs(p.z + .62) < .06 or abs(p.x + .50) < .05 and abs(p.z + .80) < .055 else (.86, .66, .36) if abs(p.z + .44) < .018 else mz(col(.20, .27, .46), col(.32, .41, .64), ss(-.4, .5, ruido(p, 5, 3)))
l.append((rejilla('b', q), abri)); l += [(T('m', [(-.38 + x * .17, -.12, -.03), (-.38 + x * .27, -.13, -.30), (-.38 + x * .30, -.13, -.60)], [.065, .07, .075], 9), abri) for x in (-1, 1)]; l += [(T('f', curva([(.36, -.15, .08), (.40, -.19, -.15), (.37, -.18, -.45), (.42, -.18, -.82)], 9), [(.075, .022)] * 9, 8, lad=(1, 0, 0)), lambda p, n: (.90, .74, .34) if math.sin(p.z * 34) > 0 else (.62, .42, .70)), (bola((0, -.16, .13), .20, (1, .8, .45), 3), F(.62, .42, .70))]; sale('perchero', l, .2)
l = [(T('t', [(-.62, 0, 1.12), (-.20, 0, 1.30), (-.19, 0, 1.305), (.18, 0, 1.465), (.19, 0, 1.47), (.52, 0, 1.61), (.56, 0, 1.63)], [.045, .050, .065, .068, .085, .090, .105], 14), lambda p, n: (.95, .74, .32) if (abs(p.x + .2) < .03 or abs(p.x - .18) < .03 or p.x > .48 or p.x < -.56) else (.52, .30, .20))] + [(T('p', [(0, 0, 1.32), (.46 * math.cos(a), .46 * math.sin(a), 0)], [.032, .024], 7), MAD) for a in (.5, 2.6, 4.7)] + [(bola((0, 0, 1.33), .075, n=2), LAT)]; sale('telescopio', l, .2)
l = [(T('h', [(x, 0, 0) for x in (-.62, 0, .62)], [.018] * 3, 6), MAD), (T('q', [(0, 0, 0), (0, 0, 1.3)], [.008, .008], 4), F(.9, .85, .7))]
for i, x in enumerate((-.58, -.30, 0, .30, .58)):
    h = (.5, .85, .6, .95, .45)[i]; l.append((T('q', [(x, 0, 0), (x, 0, -h)], [.006, .006], 4), F(.9, .85, .7)))
    if i % 2: o = malla('l', *tubo([(x, 0, -h)] * 1 + [(x, 0, -h - .001)], [.001, .001], 4)); bpy.data.objects.remove(o); k = [a for a in np.linspace(-2.2, 2.2, 13)]; l.append((T('l', [(x + .13 * math.sin(a), 0, -h - .13 + .13 * math.cos(a)) for a in np.linspace(.5, 5.2, 12)], [(.045 * math.sin(j / 11 * math.pi) + .004, .03) for j in range(12)], 7, lad=(1, 0, .01)), F(1., .92, .62)))
    else:
        v = [(x, -.05, -h - .13), (x, .05, -h - .13)] + [(x + r * math.sin(a), 0, -h - .13 + r * math.cos(a)) for a, r in ((j / 10 * math.tau, .15 if j % 2 == 0 else .065) for j in range(10))]; o = malla('s', v, [(0, 2 + j, 2 + (j + 1) % 10) for j in range(10)] + [(1, 2 + (j + 1) % 10, 2 + j) for j in range(10)]); normales(o); l.append((o, F(1., .80, .32)))
sale('movil', l, .2)
def bombilla(x, z): return [(bola((x, 0, z - .09), .055, (1, 1, 1.25), 2), F(1., .86, .5, 1)), (T('c', [(x, 0, z), (x, 0, z - .05)], [.022, .026], 6), F(.25, .25, .28))]
l = []; X = np.linspace(-2, 2, 4); za = lambda x: -.42 * (1 - ((x % 1.3334 - .6667) / .6667) ** 2); l.append((T('c', [(x, 0, za(x + 2)) for x in np.linspace(-2, 2, 40)], [.010] * 40, 4), F(.25, .25, .28)))
for x in np.linspace(-1.85, 1.85, 13): l += bombilla(x, za(x + 2))
sale('luces', l, .15)
sale('marquito', [(bloq((-.50, -.03, -.50), (.50, .02, -.42), .015), MAD), (bloq((-.50, -.03, .42), (.50, .02, .50), .015), MAD), (bloq((-.50, -.03, -.5), (-.42, .02, .5), .015), MAD), (bloq((.42, -.03, -.5), (.50, .02, .5), .015), MAD)], .1)
G.escribe(SAL, 'vivo')
