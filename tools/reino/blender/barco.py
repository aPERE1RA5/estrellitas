# El barco pirata en 3D: la forma se levanta sobre las medidas de la lámina de perfil (AJ-51) y lleva sus propios dibujos pegados.
# Uso (con el Python donde está bpy): python barco.py <dibujos/barco>. Lee los .webp solo para saber qué es transparente. Deja barco.bin y barco.json.
# Medidas de trabajo «u»: píxeles de la lámina a 1500 de ancho. Metros: X = (u-800)·E (proa negativa), Y = (AGUA-v)·E, Z = hacia babor.
import sys, json, math, numpy as np
import bpy  # trae mathutils
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from PIL import Image
sal = sys.argv[1]; E, AGUA = .04, 905.; pi = math.pi; rnd = np.random.default_rng(4)
su = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)); lin = lambda x, P: np.interp(x, [p[0] for p in P], [p[1] for p in P])
m3 = lambda x, y, z: np.stack(np.broadcast_arrays((np.asarray(x, float) - 800) * E, (AGUA - np.asarray(y, float)) * E, np.asarray(z, float) * E), -1)
u8 = lambda f: np.array(Image.open(f'{sal}/{f}.webp').convert('RGBA')); T = [] # trozos: textura, pos, uv, normal, mueve, tono, brilla, indices
def pon(tex, P, uv, I, N=None, mueve=0, tono=1., brilla=0, ao=1):
    P = np.asarray(P, float).reshape(-1, 3); I = np.asarray(I, int).reshape(-1, 3)
    if N is None:
        N = np.zeros_like(P); f = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); [np.add.at(N, I[:, k], f) for k in range(3)]; N /= np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
    T.append(dict(tex=tex, P=P, uv=np.asarray(uv, float).reshape(-1, 2), N=np.array(N, float).reshape(-1, 3), I=I, mueve=np.broadcast_to(np.asarray(mueve, float).reshape(-1), len(P)).copy(), tono=np.broadcast_to(np.asarray(tono, float).reshape(-1), len(P)).copy(), brilla=np.broadcast_to(np.asarray(brilla, float).reshape(-1), len(P)).copy(), ao=ao))
def malla(ny, nx, quita=None): # rejilla (ny+1)×(nx+1)
    a = np.arange((ny + 1) * (nx + 1)).reshape(ny + 1, nx + 1); q = np.stack([a[:-1, :-1], a[:-1, 1:], a[1:, :-1], a[1:, 1:]], -1).reshape(-1, 4)
    if quita is not None: q = q[~quita.reshape(-1)]
    return np.concatenate([q[:, [0, 2, 1]], q[:, [1, 2, 3]]])
def vacio(alfa, U, V): # celdas en las que el dibujo es todo transparente
    h, w = alfa.shape; r = np.zeros((U.shape[0] - 1, U.shape[1] - 1), bool)
    for j in range(r.shape[0]):
        for i in range(r.shape[1]):
            a, b = U[j:j + 2, i:i + 2], V[j:j + 2, i:i + 2]; r[j, i] = alfa[max(0, int(b.min() * h) - 1):int(b.max() * h) + 2, max(0, int(a.min() * w) - 1):int(a.max() * w) + 2].max(initial=0) < 40
    return r
UM = lambda P, k=.22: np.stack([P[..., 0] * k + P[..., 2] * .13, P[..., 1] * k], -1) # la veta de la madera, en metros

# --- El casco
MA = 126.
xs = lambda y: lin(y, [(540, 420), (680, 400), (700, 340), (720, 306), (745, 284), (770, 288), (812, 320), (850, 352), (900, 386), (960, 430)])
xe = lambda y: lin(y, [(500, 1335), (600, 1342), (655, 1345), (700, 1338), (800, 1290), (835, 1248), (960, 1232)])
ya = lambda x: lin(x, [(284, 745), (330, 702), (395, 682), (470, 668), (510, 674), (560, 686), (700, 716), (930, 716), (945, 700), (1035, 684), (1062, 660), (1088, 634), (1125, 616), (1170, 604), (1270, 581), (1312, 552), (1345, 536)])
WG = 108.
wp = lambda y: lin(y, [(500, 70), (590, 74), (640, 86), (700, 92), (800, 94), (835, 98), (875, 94), (900, 78), (930, 44), (957, 10)]) # medio ancho en la popa
tum = lambda y: lin(y, [(530, .60), (600, .68), (650, .76), (700, .86), (750, .94), (800, .99), (850, 1), (905, .92), (957, .74)])
def ancho(x, y):
    t = np.clip((x - xs(y)) / 235, 0, 1); w = MA * tum(y) * np.sin(pi / 2 * t) ** .92; k = su(980, 1235, x); w = w * (1 - k) + np.minimum(w, wp(y) * 1.0) * k
    g = su(1150, 1176, x) * su(646, 658, y) * (1 - su(796, 838, y)); return w * (1 - g) + np.maximum(w, WG) * g
NX, NY = 150, 52; s = np.linspace(0, 1, NX + 1) ** .92; s = np.sort(np.r_[s[:-6], 1 - np.linspace(.06, 0, 6)]); xx = 284 + (1345 - 284) * s; al = u8('casco')[..., 3]
X = np.zeros((NY + 1, NX + 1)); Y = X.copy()
for j in range(NY + 1):
    y = ya(xx) + (958 - ya(xx)) * j / NY; X[j] = xs(y) + s * (xe(y) - xs(y)); Y[j] = np.maximum(y, ya(X[j]))
U, V = (X - 280) / 1070, (Y - 530) / 430; W = ancho(X, Y); q = vacio(al, U, V)
for l in (1, -1): pon('casco', m3(X, Y, l * W), np.stack([U, V], -1), malla(NY, NX, q) if l > 0 else malla(NY, NX, q)[:, ::-1])
# la roda: un madero grueso por el filo de la proa
def tubo(tex, C, R, lados=8, uvk=None, tono=1., mueve=0, brilla=0, plano=None, tapa=True, ao=1):
    C = np.asarray(C, float); n = len(C); R = np.broadcast_to(np.asarray(R, float), n); t = np.gradient(C, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; r = np.array([0, 0, 1.]) if abs(t[:, 2]).max() < .8 else np.array([0, 1., 0]); P, N, uv = [], [], []; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]
    for i in range(n):
        a = np.cross(r, t[i]); a /= np.linalg.norm(a); b = np.cross(t[i], a); r = b
        for k in range(lados + 1):
            an = 2 * pi * k / lados + pi / lados; d = a * math.cos(an) * (plano or 1) + b * math.sin(an); P.append(C[i] + d * R[i]); N.append(d / np.linalg.norm(d)); uv.append((L[i] * .22, k / lados * .5 + .1) if uvk is None else uvk(L[i], k / lados))
    I = malla(n - 1, lados)
    if tapa: # las dos puntas
        for e, i0 in ((0, 0), (n - 1, (n - 1) * (lados + 1))): P += [C[e]]; N += [t[e] * (1 if e else -1)]; uv += [uv[i0]]; c = len(P) - 1; I = np.r_[I, [[c, i0 + k, i0 + k + 1] for k in range(lados)]]
    tn = np.repeat(np.broadcast_to(tono, n), lados + 1) if np.ndim(tono) else tono
    if np.ndim(tono) and tapa: tn = np.r_[tn, tono[0], tono[-1]]
    mv = np.repeat(np.broadcast_to(mueve, n), lados + 1) if np.ndim(mueve) else mueve
    if np.ndim(mueve) and tapa: mv = np.r_[mv, mueve[0], mueve[-1]]
    pon(tex, P, uv, I, N, mv, tn, brilla, ao)
yy = np.linspace(768, 960, 14); tubo('madera', m3(xs(yy) + 2, yy, 0), 9 * E, 6, tono=.95, plano=1.3)
# la popa
NZ, NV = 34, 46; y = np.linspace(500, 958, NV + 1); z = np.linspace(115, -115, NZ + 1); Z, Yp = np.meshgrid(z, y); ap = u8('popa')[..., 3]; cur = 7 * (1 - (Z / 115) ** 2)
U, V = (115 - Z) / 230, (Yp - 500) / 460; lim = np.where((Yp > 650) & (Yp < 806), WG + 2, wp(Yp) + 3); Zc = np.clip(Z, -lim, lim); Xp = xe(Yp) + cur * (Yp < 840); pon('popa', m3(Xp, Yp, Zc), np.stack([U, V], -1), malla(NV, NZ, vacio(ap, U, V))[:, ::-1])
# el timón, macizo
R = np.array([(1236, 818), (1262, 818), (1266, 850), (1282, 872), (1282, 960), (1234, 960)], float)
for l in (1, -1): pon('casco', m3(R[:, 0], R[:, 1], l * 5), np.stack([(R[:, 0] - 280) / 1070, (R[:, 1] - 530) / 430], -1), [[0, k, k + 1] for k in range(1, 5)])
P = np.r_[m3(R[:, 0], R[:, 1], 5), m3(R[:, 0], R[:, 1], -5)]; pon('madera', P, UM(P), [t for k in range(1, 5) for t in ((k, k + 1, k + 6), (k + 1, k + 7, k + 6))])
# la cubierta (no se ve desde el agua: solo tapa) y el castillo de popa
x = np.linspace(392, 1330, 40); y = ya(x) + 14; w = ancho(x, y) * .97; P = np.stack([m3(x, y, w), m3(x, y, -w)]); pon('madera', P, UM(P[..., [0, 2, 1]]), malla(1, 39), tono=.7)

# --- El mascarón: el pulpo. Un relieve sobre el dibujo: lo que pinta la lámina, abultado, y cada mitad abraza su lado de la proa
a = u8('pulpo')[..., 3] / 255.; h, w = a.shape
def dist(m): # distancia aproximada al borde, en px
    d = np.where(m, 1e3, 0.); 
    for _ in range(2):
        for k in range(1, h): d[k] = np.minimum(d[k], d[k - 1] + 1)
        for k in range(h - 2, -1, -1): d[k] = np.minimum(d[k], d[k + 1] + 1)
        for k in range(1, w): d[:, k] = np.minimum(d[:, k], d[:, k - 1] + 1)
        for k in range(w - 2, -1, -1): d[:, k] = np.minimum(d[:, k], d[:, k + 1] + 1)
    return d
esc = 200 / w; D = dist(a > .5) * esc; NX2, NY2 = 100, 135; X, Y = np.meshgrid(np.linspace(215, 415, NX2 + 1), np.linspace(580, 850, NY2 + 1)); U, V = (X - 215) / 200, (Y - 580) / 270; Dm = D[np.clip((V * h).astype(int), 0, h - 1), np.clip((U * w).astype(int), 0, w - 1)]
rel = np.sqrt(np.clip(1 - (1 - np.clip(Dm / 7., 0, 1)) ** 2, 0, 1)) * 7; cab = np.sqrt(np.clip(1 - ((X - 291) / 32) ** 2 - ((Y - 690) / 29) ** 2, 0, 1)) * 34; cu = np.sqrt(np.clip(1 - ((X - 284) / 26) ** 2 - ((Y - 728) / 30) ** 2, 0, 1)) * 26
casco = np.where((X > xs(Y)) & (Y > ya(X) - 4), ancho(X, Y), 0); fuera = su(8, 60, Y - 740) * su(300, 240, X) * 16 + su(40, 0, X - 215) * 6
rel, fuera = np.where(Dm > 0, rel, 0), fuera + 7 * (X < xs(Y) + 8); Zr = np.maximum(rel + fuera, np.maximum(cab, cu)) + casco
lejos = (X[:-1, :-1] > 398) | ((X[:-1, :-1] - xs(Y[:-1, :-1]) > 45) & (Y[:-1, :-1] > ya(X[:-1, :-1]) + 34) & (Y[:-1, :-1] > 752)) | ((X[:-1, :-1] > 320) & (Y[:-1, :-1] < 640)); q = vacio(u8('pulpo')[..., 3], U, V) | lejos
dentro = q | (X[:-1, :-1] > xs(Y[:-1, :-1]) + 6) # por dentro, la otra mitad del tubo
for l in (1, -1): pon('pulpo', m3(X, Y, l * np.maximum(fuera - rel + casco, .5)), np.stack([U, V], -1), malla(NY2, NX2, dentro))
for l in (1, -1): pon('pulpo', m3(X, Y, l * (Zr + .6)), np.stack([U, V], -1), malla(NY2, NX2, q) if l > 0 else malla(NY2, NX2, q)[:, ::-1])
for cx, cy, r in ((292, 690, (31, 28, 31)), (285, 728, (24, 28, 24))): # la cabeza, maciza: cierra el hueco entre las dos mitades
    A, B = np.meshgrid(np.linspace(0, 2 * pi, 21), np.linspace(0, pi, 13)); P = m3(cx + r[0] * np.sin(B) * np.cos(A), cy - r[1] * np.cos(B), r[2] * np.sin(B) * np.sin(A)); pon('pulpo', P, np.stack([.41 + .035 * np.sin(A), .335 + .04 * np.cos(B)], -1), malla(12, 20), (P - m3(cx, cy, 0)) / np.linalg.norm(P - m3(cx, cy, 0), axis=-1, keepdims=True))

# --- Palos, vergas y cofas (madera teñida)
MAD = 1.75 # tono de los palos
def palo(p0, p1, r0, r1, n=6, tono=MAD, lados=8): t = np.linspace(0, 1, n)[:, None]; tubo('madera', m3(*p0) * (1 - t) + m3(*p1) * t, (r0 + (r1 - r0) * t[:, 0]) * E, lados, tono=tono)
PALOS = dict(t=(550, 735, 98), m=(862, 740, 40), z=(1109, 645, 200)) # trinquete, mayor, mesana: x, pie, punta
for k, (x, b, p) in PALOS.items():
    r = 1. if k != 'z' else .8; palo((x, b, 0), (x, p + (b - p) * .5, 0), 9.5 * r, 7.5 * r); palo((x, p + (b - p) * .54, 0), (x, p + (b - p) * .24, 0), 6.5 * r, 5 * r); palo((x, p + (b - p) * .27, 0), (x, p, 0), 3.8 * r, 1.6 * r)
    for yb in np.arange(p + (b - p) * .52, b - 15, 34): tubo('madera', m3(x, np.array([yb, yb + 7]), 0), 10.4 * r * E, 8, tono=1.1)
def cofa(x, y, r):
    a = np.linspace(0, 2 * pi, 17); s_, c_ = np.sin(a), np.cos(a)
    for y0, y1, r0, r1, tn in ((y + 9, y, r * .45, r, 1.2), (y, y - 5, r, r, 1.6)): P = np.stack([m3(x + r0 * c_, y0, r0 * s_), m3(x + r1 * c_, y1, r1 * s_)]); pon('madera', P, UM(P, .5), malla(1, 16), tono=tn)
    P = np.r_[m3(x, y, 0)[None], m3(x + r * c_, y, r * s_)]; pon('madera', P, UM(P[:, [0, 2, 1]], .5), [[0, k + 1, k + 2] for k in range(16)], tono=1.2)
for c in ((550, 455, 40), (550, 283, 22), (862, 440, 43), (862, 245, 24), (1109, 442, 30)): cofa(*c)
BR = math.radians(16); cb, sb = math.cos(BR), math.sin(BR) # las vergas, algo giradas al viento
ver = lambda x, z: (x + z * sb, z * cb)
def verga(x, y, l, r): z = np.linspace(-l, l, 9); a, b = ver(x - 11, z); tubo('madera', m3(a, y, b), r * (1 - .55 * np.abs(z / l) ** 2) * E, 7, tono=MAD)
def velam(x, y0, y1, l0, l1, cas, bolsa, esp=False, tono=1.): # vela cuadra colgada de su verga, hinchada hacia la proa
    n, m = 16, 10; A, B = np.meshgrid(np.linspace(-1, 1, n + 1), np.linspace(0, 1, m + 1)); hin = bolsa * np.sin(pi * np.clip(B * .8 + .06, 0, 1)) ** .8 * (1 - .72 * A ** 2) + 9 * B; l = l0 + (l1 - l0) * B; a, b = ver(x - 14, A * l); sube = 10 * (1 - A ** 2) * B ** 2 * 0
    P = m3(a - hin * cb, y0 + (y1 - y0) * B - sube, b + hin * sb); cx, cy = cas; uu = (-A if esp else A) * .5 + .5; mg = (.036, .024); pon('velas', P, np.stack([(cx + mg[0] * .5 + uu * (1 - mg[0])) / 2, (cy + mg[1] + B * (1 - 2 * mg[1])) / 2], -1), malla(m, n), mueve=np.sin(pi * B) ** 1 * (1 - .6 * A ** 2) * .8 + .2 * B, tono=tono)
CO, GA, JU, NE = (0, 0), (1, 0), (0, 1), (1, 1)
for x, y0, y1, l0, l1, c, bo, es in ((550, 482, 655, 150, 165, CO, 62, 0), (550, 300, 448, 112, 145, GA, 52, 0), (550, 194, 288, 72, 104, JU, 34, 0), (862, 272, 440, 125, 158, NE, 56, 0), (862, 156, 256, 80, 116, GA, 38, 1), (1109, 304, 434, 78, 108, CO, 42, 1)): verga(x, y0, l0 + 14, 6 if l0 > 100 else 4.5); velam(x, y0 + 3, y1, l0, l1, c, bo, bool(es))
verga(862, 484, 180, 7); verga(1109, 470, 105, 5)
# la mayor, recogida: rollos de tela colgando de la verga
z = np.linspace(-150, 150, 41); a, b = ver(862 - 16, z); r = 9 + 5 * np.abs(np.sin(z / 150 * pi * 2.5)) ** .7; tubo('velas', m3(a, 492 + r * .7, b), r * E, 8, uvk=lambda L, k: (.55 + (L * .035) % .4, .62 + k * .25), mueve=.15)
# la cangreja (latina) y los foques
palo((978, 612, 26), (1262, 362, -26), 4.5, 3)
def foque(pts, uv, n=9, bolsa=10, tex='foques', tono=1.):
    P, Q, I, M = [], [], [], []; p, t = np.asarray(pts, float), np.asarray(uv, float); f = {}
    for i in range(n + 1):
        for j in range(n + 1 - i): a, b = i / n, j / n; c = 1 - a - b; f[i, j] = len(P); g = 27 * a * b * c; P.append(np.append(p[0] * c + p[1] * a + p[2] * b, g * bolsa)); Q.append(t[0] * c + t[1] * a + t[2] * b); M.append(g * .9)
    for i in range(n):
        for j in range(n - i):
            I.append([f[i, j], f[i + 1, j], f[i, j + 1]])
            if i + j < n - 1: I.append([f[i + 1, j], f[i + 1, j + 1], f[i, j + 1]])
    P = np.array(P); pon(tex, m3(P[:, 0], P[:, 1], P[:, 2] if tex == 'foques' else P[:, 2] + (612 - P[:, 1]) / 250 * -52 + 26), Q, I, mueve=M, tono=tono)
uvf = lambda P: [((x - 150) / 305, (y - 350) / 220) for x, y in P]
for t in ([(150, 536), (394, 356), (326, 536)], [(260, 566), (450, 384), (410, 562)]): foque(t, uvf(t))
foque([(985, 608), (1258, 368), (1150, 545)], [(.56, .95), (.96, .55), (.9, .97)], bolsa=14, tex='velas')
# el bauprés, con su verga
palo((400, 706, 0), (84, 520, 0), 10, 3.6, 10); z = np.linspace(-70, 70, 7); tubo('madera', m3(240, 636, z), 3.6 * E, 6, tono=MAD)
for x in (120, 200, 262, 300, 340): k = (x - 84) / 316; yb = 520 + 186 * k; tubo('madera', m3(np.array([x - 5, x + 5]), np.array([yb - 3, yb + 3]), 0), (4.6 + 7.2 * k) * E, 8, tono=1.1)
# la bandera
n, m = 14, 8; A, B = np.meshgrid(np.linspace(0, 1, n + 1), np.linspace(0, 1, m + 1)); pon('bandera', m3(862 + 3 + A * 112, 42 + B * 84, 0 * A), np.stack([A * .97 + .03, B], -1), malla(m, n), mueve=3 + A * .9) # mueve ≥ 3: ondea

# --- Cañones y portas de verdad, sobre los pintados
for x, y in ((575, 783), (652, 788), (735, 792), (822, 792), (905, 792), (985, 787), (1063, 784), (600, 846), (687, 851), (772, 853), (870, 852), (950, 850), (1033, 846), (1115, 840)):
    for l in (1, -1):
        w = float(ancho(np.array(x), np.array(y))); g = float(ancho(np.array(x + 6.), np.array(y)) - ancho(np.array(x - 6.), np.array(y))) / 12; d = np.array([-g, 0, 1.]); d /= np.linalg.norm(d); c = np.array([x, y, 0.]); Q = lambda s_, h_=0: m3(x + d[0] * (w * 0 + s_), y + h_ - s_ * .03, l * (w + d[2] * s_))
        ss = np.array([-14, 2, 12, 22, 23, 28, 28.5]); rr = np.array([6, 5.6, 5, 4.6, 6.2, 6.2, 5.4]); tubo('madera', np.array([Q(s_) for s_ in ss]), rr * E, 10, tono=.55, uvk=lambda L, k: (.3 + k * .1, .4 + L * .03), tapa=False)
        tubo('madera', np.array([Q(28.4), Q(20)]), np.array([3.6, .1]) * E, 10, tono=.05, tapa=False)
        P = np.array([Q(1, -13) + np.array([-12 * E, 0, 0]), Q(1, -13) + np.array([12 * E, 0, 0]), Q(20, -21) + np.array([-12 * E, 0, 0]), Q(20, -21) + np.array([12 * E, 0, 0])]); P = np.r_[P, P + [0, 2.4 * E, 0]]; t = 1.0
        pon('casco', P, np.array([[(x - 12 - 280) / 1070, (y - 11 - 530) / 430], [(x + 12 - 280) / 1070, (y - 11 - 530) / 430], [(x - 12 - 280) / 1070, (y - 19 - 530) / 430], [(x + 12 - 280) / 1070, (y - 19 - 530) / 430]] * 2), [[0, 1, 2], [1, 3, 2], [4, 6, 5], [5, 6, 7], [2, 3, 6], [3, 7, 6], [0, 2, 4], [2, 6, 4], [1, 5, 3], [3, 5, 7]], tono=1.15)

# --- Los tres faroles de popa
LUZ = []
for x, y, z, r in ((1336, 500, 0, 1.25), (1338, 520, 62, 1.), (1338, 520, -62, 1.)):
    f = 9 * r; pie = {0: 508}.get(z, 552); tubo('madera', m3(x, np.array([pie + 10, y + 13 * r]), z), np.array([2.6, 1.8]) * E, 6, tono=.7)
    for y0, r0, y1, r1, tn, br in ((12, .35, 9, .75, .6, 0), (9, .72, -9, 1.02, 1., 1), (-9, 1.2, -12, 1.12, .6, 0), (-12, 1.12, -19, .4, .55, 0), (-19, .3, -25, .05, .6, 0)):
        a = np.linspace(0, 2 * pi, 7); P = np.stack([m3(x + f * r0 * np.cos(a), y + y0 * r, z + f * r0 * np.sin(a)), m3(x + f * r1 * np.cos(a), y + y1 * r, z + f * r1 * np.sin(a))]); pon('madera', P, UM(P, .6), malla(1, 6), tono=tn, brilla=br, ao=0)
    for a in np.linspace(0, 2 * pi, 7)[:-1]: tubo('madera', np.array([m3(x + f * .74 * math.cos(a), y + 9 * r, z + f * .74 * math.sin(a)), m3(x + f * 1.05 * math.cos(a), y - 9 * r, z + f * 1.05 * math.sin(a))]), .9 * E, 4, tono=.4, tapa=False, ao=0)
    LUZ.append(m3(x, y, z).tolist())

# --- Cuerdas: pares de puntos; el grueso va en la pantalla
C = []; cu = lambda p, q, r=1.: C.append([*m3(*p), *m3(*q), r])
def curvada(p, q, cae, r=1., n=8): p, q = np.array(p, float), np.array(q, float); K = [p + (q - p) * t + np.array([0, 4 * cae * t * (1 - t), 0]) for t in np.linspace(0, 1, n + 1)]; [cu(K[i], K[i + 1], r) for i in range(n)]
for (x, yt, rt), xa, xb, ym in (((550, 455, 36), 590, 696, 716), ((862, 440, 38), 932, 1040, 714), ((1109, 442, 26), 1140, 1196, 618)): # obenques con sus flechastes
    for l in (1, -1):
        A = []
        for k in range(6): xk = xa + (xb - xa) * k / 5; w = float(ancho(np.array(xk), np.array(ym + 6.))) + 5; A.append((np.array([x + 4 + k * 2.4, yt - 2, l * (rt * .55)]), np.array([xk, ym, l * w]))); cu(*A[-1], 1.5)
        for j in range(1, 17): t = j / 17; pts = [a + (b - a) * t for a, b in A]; [cu(pts[i], pts[i + 1], .7) for i in range(5)]
for x, y0, r0, y1, r1 in ((550, 455, 34, 287, 8), (862, 440, 38, 250, 9), (1109, 442, 26, 300, 6)): # los de arriba
    for l in (1, -1):
        A = [(np.array([x + (k - 1.5) * 3, y1, l * r1 * .6]), np.array([x + (k - 1.5) * 13, y0, l * r0 * .9])) for k in range(4)]; [cu(*a, 1.) for a in A]
        for j in range(1, 11): p = [a + (b - a) * j / 11 for a, b in A]; [cu(p[i], p[i + 1], .5) for i in range(3)]
for p, q, c_, r in (((550, 104, 0), (90, 524, 0), 6, 1.), ((550, 165, 0), (128, 545, 0), 6, 1.2), ((550, 285, 0), (152, 560, 0), 5, 1.6), ((550, 450, 0), (262, 628, 0), 5, 2.), ((862, 120, 0), (550, 165, 0), 14, 1.), ((862, 245, 0), (552, 445, 0), 12, 1.4), ((862, 432, 0), (560, 676, 0), 8, 2.), ((1109, 262, 0), (862, 245, 0), 16, 1.), ((1109, 300, 0), (866, 440, 0), 8, 1.4), ((1109, 440, 0), (872, 700, 0), 5, 1.8), ((1262, 362, -26), (1330, 548, 40), 6, .9), ((1262, 362, -26), (1330, 548, -40), 6, .9), ((862, 118, 0), (1109, 262, 0), 18, 1.), ((90, 524, 0), (300, 800, 0), -8, 1.6), ((90, 524, 0), (240, 636, 68), 6, .9), ((90, 524, 0), (240, 636, -68), 6, .9)): curvada(p, q, c_, r)
for x, y0, y1, l0 in ((550, 482, 655, 160), (550, 300, 470, 122), (862, 272, 470, 135), (862, 484, 715, 176), (862, 156, 265, 86), (1109, 304, 460, 88)): # amantillos y brazos
    for l in (1, -1): a, b = ver(x - 11, l * l0 * .97); curvada((a, y0, b), (x, y0 - (70 if y0 > 200 else 40), 0), 4, .8, 4); xb = min(x + 300, 1200); curvada((a, y0, b), (xb, float(ya(np.array(xb))) + 4, l * float(ancho(np.array(xb * 1.), np.array(float(ya(np.array(xb))) + 6)))), 14, .8, 7)
for l in (1, -1): curvada((398, 712, l * 40), (545, 650, l * 160), 10, 1.)

for t in T: # fuera los puntos que ningún triángulo usa
    us, inv = np.unique(t['I'], return_inverse=True); t['I'] = inv.reshape(-1, 3)
    for k in ('P', 'uv', 'N', 'mueve', 'tono', 'brilla'): t[k] = t[k][us]
# --- Sombra de rincón (AO): rayos contra la propia forma
Pt = np.concatenate([t['P'] for t in T]); of = np.cumsum([0] + [len(t['P']) for t in T]); It = np.concatenate([t['I'] + o for t, o in zip(T, of) if t['ao'] and t['tex'] not in ('velas', 'foques', 'bandera')]); bv = BVHTree.FromPolygons(Pt.tolist(), It.tolist())
k = np.arange(28) + .5; ph = np.arccos(1 - 2 * k / 28); th = pi * (1 + 5 ** .5) * k; DIR = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1); dos = ('casco', 'popa', 'pulpo')
for t in T:
    ao = np.ones(len(t['P']))
    if t['ao']:
        for i, (p, n_) in enumerate(zip(t['P'], t['N'])):
            if t['tex'] in dos and (abs(p[2]) > .05) and n_[2] * p[2] < 0 and t['tex'] != 'popa': n_ = -n_; t['N'][i] = n_
            if t['tex'] == 'popa': n_ = n_ if n_[0] > 0 else -n_; t['N'][i] = n_
            s_ = w_ = 0
            for d in DIR:
                c = float(d @ n_)
                if c <= .05: continue
                w_ += c; hit = bv.ray_cast(Vector(p + n_ * .06 + d * .05), Vector(d), 5.)[3]; s_ += c * (1 if hit is None else min(1, hit / 5) ** .7)
            ao[i] = s_ / max(w_, 1e-6)
    t['aov'] = ao
# --- A un archivo
orden = ['casco', 'popa', 'madera', 'pulpo', 'velas', 'foques', 'bandera']; V, I, G, o, ESC = [], [], [], 0, 40.
for tx in orden:
    i0 = sum(len(i) for i in I)
    for t in T:
        if t['tex'] != tx: continue
        d = np.zeros(len(t['P']), dtype=[('p', '<i2', 3), ('q', '<i2'), ('u', '<f4', 2), ('n', 'i1', 4), ('c', 'u1', 4)]); d['p'] = np.round(t['P'] / ESC * 32767); d['u'] = t['uv']; d['n'][:, :3] = np.round(t['N'] * 127); d['c'] = np.clip(np.stack([t['aov'] * 255, t['mueve'] * 64, t['tono'] * 100, t['brilla'] * 255], 1), 0, 255); V.append(d); I.append((t['I'] + o).reshape(-1)); o += len(d)
    G.append([tx, i0, sum(len(i) for i in I) - i0])
I = np.concatenate(I); assert o < 65536, o
xa = np.linspace(284, 1345, 48); agua = [[round(float((x - 800) * E), 2), round(float(ancho(np.array(x), np.array(905.))) * E if xs(905) <= x <= xe(905) else 0, 2)] for x in xa]
open(sal + '/barco.bin', 'wb').write(np.concatenate(V).tobytes() + I.astype('<u2').tobytes() + np.array(C, '<f4').tobytes())
json.dump(dict(vertices=o, indices=len(I), cuerdas=len(C), escala=ESC, partes=G, luces=LUZ, agua=agua), open(sal + '/barco.json', 'w')); print('vértices', o, 'triángulos', len(I) // 3, 'cuerdas', len(C), G)
