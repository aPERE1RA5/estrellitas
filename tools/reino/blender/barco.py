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
DENTRO = False # lo de dentro de la cubierta va aparte: desde el agua no se ve, y así ni se pinta ni se refleja
def pon(tex, P, uv, I, N=None, mueve=0, tono=1., brilla=0, ao=1):
    tex = 'cubierta' if DENTRO and tex == 'madera' else tex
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
ya = lambda x: lin(x, [(284, 745), (330, 702), (395, 688), (466, 681), (474, 671), (508, 675), (514, 683), (580, 694), (700, 716), (930, 716), (945, 700), (1035, 684), (1062, 660), (1088, 634), (1125, 616), (1170, 609), (1270, 590), (1318, 577), (1345, 565)])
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
NZ, NV = 34, 60; y = np.linspace(506, 958, NV + 1); zz, Yp = np.meshgrid(np.linspace(1, -1, NZ + 1), y); ap = u8('popa')[..., 3]; h, w = ap.shape
med = np.array([np.abs(np.nonzero(f > 128)[0] - w / 2 + .5).max(initial=0) for f in ap]) * 320 / w; Yr = 490 + (np.arange(h) + .5) * 480 / h # medio ancho del dibujo en cada altura
def suave(a, b, menos): m = (Yr >= a) & (Yr <= b); q = med[m]; n = 41; q = np.pad(q, n, mode='edge'); return Yr[m], np.convolve(q, np.hanning(2 * n + 1) / np.hanning(2 * n + 1).sum(), 'valid') - menos
ca, cb_ = suave(507, 646, 0), suave(808, 958, 3); dw = lambda y: np.where(y < 648, np.interp(y, *ca), np.where(y < 807, 117., np.interp(y, *cb_)))
lim = np.where((Yp > 650) & (Yp < 806), WG + 2, wp(Yp) + 3); Zc = zz * lim; U, V = .5 - zz * dw(Yp) / 320, (Yp - 490) / 480; Xp = xe(Yp) + 7 * (1 - zz ** 2) * (Yp < 840); pon('popa', m3(Xp, Yp, Zc), np.stack([U, V], -1), malla(NV, NZ, vacio(ap, U, V))[:, ::-1])
# el timón, macizo
R = np.array([(1236, 818), (1262, 818), (1266, 850), (1282, 872), (1282, 960), (1234, 960)], float)
for l in (1, -1): pon('casco', m3(R[:, 0], R[:, 1], l * 5), np.stack([(R[:, 0] - 280) / 1070, (R[:, 1] - 530) / 430], -1), [[0, k, k + 1] for k in range(1, 5)])
P = np.r_[m3(R[:, 0], R[:, 1], 5), m3(R[:, 0], R[:, 1], -5)]; pon('madera', P, UM(P), [t for k in range(1, 5) for t in ((k, k + 1, k + 6), (k + 1, k + 7, k + 6))])
DENTRO = True
# --- La cubierta: tres alturas, como en las láminas de la cubierta (AJ-52 y la de la prueba del cañón). El pretil llega a la borda; donde el dibujo lleva balaustres, se deja hueco
SUELO = [(385, 515, 700, 700), (515, 1070, 742, 742), (1070, 1190, 680, 680), (1190, 1332, 626, 606)] # de x a x, altura al empezar y al acabar
piso = lambda x: next(a + (b - a) * (x - x0) / (x1 - x0) for x0, x1, a, b in SUELO if x <= x1)
def UC(P, eje, k=.22): i, j = {'y': (0, 2), 'z': (0, 1), 'x': (2, 1), 'v': (1, 2)}[eje]; return np.stack([P[..., i] * k, P[..., j] * k], -1)
def caja(x0, x1, y0, y1, z0, z1, tono=1.5, k=.22): # y0 arriba, y1 abajo
    des = rnd.random(2)
    for eje, C in (('y', [(x0, y0, z0), (x1, y0, z0), (x0, y0, z1), (x1, y0, z1)]), ('y', [(x0, y1, z0), (x1, y1, z0), (x0, y1, z1), (x1, y1, z1)]), ('z', [(x0, y0, z0), (x1, y0, z0), (x0, y1, z0), (x1, y1, z0)]), ('z', [(x0, y0, z1), (x1, y0, z1), (x0, y1, z1), (x1, y1, z1)]), ('x', [(x0, y0, z0), (x0, y0, z1), (x0, y1, z0), (x0, y1, z1)]), ('x', [(x1, y0, z0), (x1, y0, z1), (x1, y1, z0), (x1, y1, z1)])):
        P = m3(*np.array(C, float).T); c = m3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); n = np.cross(P[1] - P[0], P[2] - P[0]); n = n / np.linalg.norm(n); n = n if n @ (P.mean(0) - c) > 0 else -n; largo = P.max(0) - P.min(0); uv = UC(P, eje, k); uv = uv[:, ::-1] if (largo[2] > largo[0] if eje == 'y' else largo[1] > max(largo[0], largo[2])) else uv; pon('madera', P, uv + des, [[0, 1, 2], [1, 3, 2]], np.tile(n, (4, 1)), tono=tono)
for x0, x1, ya0, yb0 in SUELO:
    nx = max(6, int((x1 - x0) / 12)); x, k = np.meshgrid(np.linspace(x0, x1, nx + 1), np.linspace(-1, 1, 11)); y = ya0 + (yb0 - ya0) * (x - x0) / (x1 - x0); P = m3(x, y, k * (ancho(x, y) - 1)); pon('madera', P, UC(P, 'y'), malla(10, nx), np.tile([0, 1., 0], (P.size // 3, 1)), tono=1.42)
    x = np.linspace(x0, x1, nx + 1); y = ya0 + (yb0 - ya0) * (x - x0) / (x1 - x0); alto = ya(x) + np.where((x < 590) | (x > 1186), 21, 5)
    for l in (1, -1):
        q = np.linspace(0, 1, 3)[:, None]; Y = np.minimum(alto, y) * (1 - q) + y * q; P = m3(np.tile(x, (3, 1)), Y, l * (ancho(np.tile(x, (3, 1)), Y) - 3.5)); N = np.zeros_like(P); N[..., 2] = -l; pon('madera', P, UC(P, 'z'), malla(2, nx), N, tono=1.25)
        for xk in np.arange(x0 + 14, x1 - 6, 30): # las cuadernas, apoyadas en el pretil
            yk = float(np.interp(xk, x, y)); yt = float(np.interp(xk, x, alto)); w = float(ancho(np.array(xk), np.array(yk))); w2 = float(ancho(np.array(xk), np.array(yt)))
            if yk - yt > 7: tubo('madera', m3(np.full(4, xk), np.linspace(yk, yt, 4), l * (np.linspace(w, w2, 4) - np.array([9, 5.5, 4.5, 4]))), 2.6 * E, 4, tono=1.1)
x = np.linspace(400, 1336, 60)
DENTRO = False
for l in (1, -1): tubo('madera', m3(x, ya(x) - .5, l * (ancho(x, ya(x)) - 1.2)), 2.7 * E, 4, tono=1.6)
DENTRO = True
def cosa(P, u, I=((0, 1, 2), (1, 3, 2)), N=None): pon('cosas', P, u, I, N, mueve=0)
def baranda(x, z0, z1, y): # tramos de balaustres de lado a lado
    n = max(1, round(abs(z1 - z0) / 37)); z = np.linspace(z0, z1, n + 1)
    for a, b in zip(z[:-1], z[1:]): P = m3(np.full(4, x), np.array([y - 25, y - 25, y, y]), np.array([a, b, a, b])); cosa(P, [[4 / 1024, 5 / 352], [503 / 1024, 5 / 352], [4 / 1024, 335 / 352], [503 / 1024, 335 / 352]])
def ventana(x, y, z, w, h, popa=-1): # las ventanas encendidas son las de la popa (AJ-61)
    u0, u1, v0, v1 = VEN; P = m3(np.full(4, x), np.array([y - h, y - h, y, y]), np.array([z - w / 2, z + w / 2, z - w / 2, z + w / 2])); pon('popa', P, [[u0, v0], [u1, v0], [u0, v1], [u1, v1]], [[0, 1, 2], [1, 3, 2]], np.tile([popa, 0, 0.], (4, 1)), ao=0)
VEN = (.461, .533, .4870, .5680)
def mamparo(x, arriba, abajo, lado, puerta): # la pared entre dos alturas. lado: hacia dónde mira
    w = float(ancho(np.array(float(x)), np.array(float(abajo)))) - 1; z, y = np.meshgrid(np.linspace(-1, 1, 15), np.linspace(arriba, abajo, 5)); z = z * (ancho(np.full(y.shape, float(x)), y) - 1); P = m3(x, y, z); N = np.zeros_like(P); N[..., 0] = lado; pon('madera', P, UC(P, 'v'), malla(4, 14), N, tono=1.15)
    wa = float(ancho(np.array(float(x)), np.array(float(arriba)))) - 3; caja(x - 3, x + 3, arriba - 2, arriba + 4, -wa, wa, 1.7); caja(x + lado * 2 - 1.5, x + lado * 2 + 1.5, abajo - 5, abajo, -w, w, 1.2)
    if puerta:
        d = x + lado * 1.2; h = min(47, abajo - arriba - 6); P = m3(np.full(4, d), np.array([abajo - h, abajo - h, abajo, abajo]), np.array([-17, 17, -17, 17])); cosa(P, [[767 / 1024, 6 / 352], [1021 / 1024, 6 / 352], [767 / 1024, 338 / 352], [1021 / 1024, 338 / 352]], N=np.tile([lado, 0, 0.], (4, 1)))
        for z in (-19, 19): caja(d - 2, d + 2, abajo - h - 3, abajo, z - 2.5, z + 2.5, 1.7)
        caja(d - 2.5, d + 2.5, abajo - h - 5, abajo - h, -23, 23, 1.7)
        for z in (-38, 38): ventana(x + lado * 1.5, abajo - 16, z, 19, 27, lado); caja(x + lado * 1 - 2, x + lado * 1 + 2, abajo - 16, abajo - 13, z - 12, z + 12, 1.7)
def escalera(x, arriba, abajo, lado, zc, w=30): # peldaños de verdad, con su zanca
    n = round((abajo - arriba) / 7); h = (abajo - arriba) / n; f = 7.5
    for i in range(n): a, b = x + lado * f * i, x + lado * f * (i + 1.25); y = arriba + h * (i + 1); caja(min(a, b), max(a, b), y - 2, y + .6 if i < n - 1 else abajo, zc - w / 2, zc + w / 2, 1.65)
    for s_ in (-1, 1):
        z = zc + s_ * (w / 2 + 1.2); tubo('madera', m3(np.array([x, x + lado * f * n]), np.array([arriba + 3, abajo - 1]), z), 4 * E, 4, tono=1.2, plano=.4)
        tubo('madera', m3(np.array([x, x + lado * f * n]), np.array([arriba - 22, abajo - 24]), z), 1.9 * E, 4, tono=1.7)
        for i in range(0, n + 1, 2): xx_ = x + lado * f * i; yy_ = arriba + h * i; tubo('madera', m3(xx_, np.array([yy_, yy_ - 23]), z), 1.4 * E, 4, tono=1.5)
mamparo(515, 700, 742, 1, False); mamparo(1070, 680, 742, -1, True); mamparo(1190, 626, 680, -1, True)
for s_ in (1, -1): escalera(516, 700, 742, 1, s_ * 78, 30); escalera(1069, 680, 742, -1, s_ * 78, 30); escalera(1189, 626, 680, -1, s_ * 62, 24)
baranda(515, -60, 60, 698); baranda(1070, -60, 60, 678); baranda(1190, -48, 48, 624)
# la reja de la bodega
caja(690, 742, 739, 742, -30, 30, .3); [caja(a, b, 735, 742, c, d, 1.6) for a, b, c, d in ((688, 692, -32, 32), (740, 744, -32, 32), (688, 744, -34, -30), (688, 744, 30, 34))]
for k in range(1, 7): z = -30 + k * 60 / 7; caja(692, 740, 736, 738.5, z - 1.4, z + 1.4, 1.35)
for k in range(1, 6): x = 692 + k * 8; caja(x - 1.4, x + 1.4, 735.6, 738.5, -30, 30, 1.45)
# el cabrestante y el timón
tubo('madera', m3(615, np.array([742, 738, 734, 722, 718, 712]), 0), np.array([15, 14, 9, 8, 13, 12]) * E, 10, tono=1.3)
for a in np.arange(6) * pi / 3: tubo('madera', m3(615 + np.array([8, 34]) * math.cos(a), 715, np.array([8, 34]) * math.sin(a)), 1.7 * E, 5, tono=1.8)
a = np.linspace(0, 2 * pi, 21); xt, yt = 1150, 656; tubo('madera', m3(xt, yt + 15 * np.cos(a), 15 * np.sin(a)), 1.9 * E, 5, tono=1.8, tapa=False); caja(xt + 2, xt + 9, yt - 4, 680, -5, 5, 1.4)
for b in np.arange(4) * pi / 4: tubo('madera', m3(xt, yt + np.array([-21, 21]) * math.cos(b), np.array([-21, 21]) * math.sin(b)), 1.2 * E, 5, tono=1.7)
# barriles, cajas, rollos de cuerda y cabilleros al pie de los palos
def barril(x, z, y, r=10.5, h=29, giro=0):
    an = np.linspace(-pi / 2, pi * 1.5, 17); k = np.linspace(0, 1, 6); A, K = np.meshgrid(an, k); R = r * (.86 + .14 * np.sin(pi * K) ** .8); u = (510 + 4 + 120 + 107 * np.sin(A) * (.87 + .13 * np.sin(pi * K))) / 1024; v = (4 + 28 + K * 250 + 21 * np.abs(np.cos(A))) / 352; P = m3(x + R * np.cos(A + giro), y - h * (1 - K), z + R * np.sin(A + giro)); N = np.stack([np.cos(A + giro), 0 * A, np.sin(A + giro)], -1); cosa(P, np.stack([u, v], -1), malla(5, 16), N)
    P = m3(x + np.r_[0, r * .86 * np.cos(an)], y - h + .5, z + np.r_[0, r * .86 * np.sin(an)]); cosa(P, np.stack([(634 + np.r_[0, 100 * np.sin(an)]) / 1024, (4 + 30 + np.r_[0, 21 * np.cos(an)]) / 352], -1), [[0, i + 1, i + 2] for i in range(16)], np.tile([0, 1., 0], (18, 1)))
for i, (x, z, y) in enumerate(((655, 92, 742), (678, 97, 742), (668, 74, 742), (795, -98, 742), (818, -92, 742), (962, 74, 742), (968, -101, 742), (1100, 80, 680), (1300, -40, piso(1300)), (1312, -18, piso(1312)), (460, -48, 700), (640, -97, 742))): barril(x, z, y, 10.5 - (i % 3) * .8, 29 - (i % 3) * 3, i * 1.7)
caja(935, 959, 720, 742, 84, 108, 1.9); caja(939, 955, 704, 720, 88, 104, 1.6); caja(1255, 1277, piso(1266) - 18, piso(1266), 34, 58, 1.8)
for x, z, y, r in ((905, 50, 742, 15), (590, -88, 742, 14), (1130, -70, 680, 11), (440, 40, 700, 12)):
    for k, (q, h) in enumerate(((1, 2), (.8, 2), (.6, 2), (.9, 5), (.7, 5))): a = np.linspace(0, 2 * pi, 29); tubo('madera', m3(x + r * q * np.cos(a), y - h, z + r * q * np.sin(a)), 1.7 * E, 6, tono=2.3, tapa=False)
for x, y in ((550, 742), (862, 742), (1109, 680)):
    for z in (-15, 15): caja(x - 17, x - 12, y - 22, y, z - 2.5, z + 2.5, 1.5)
    caja(x - 18, x - 11, y - 25, y - 21, -20, 20, 1.7); tubo('madera', m3(x, np.array([y, y - 5]), 0), np.array([14, 12]) * E, 10, tono=1.2)
    for z in (-10, -4, 4, 10): tubo('madera', m3(x - 14.5, np.array([y - 31, y - 28, y - 16]), z), np.array([1.7, 1.2, .9]) * E, 5, tono=2.)
# cuatro cañones, asomados a los portillos de la borda
for x in (745, 879):
    for l in (1, -1):
        w = float(ancho(np.array(float(x)), np.array(728.))); Z = lambda s_: l * (w + s_); tubo('madera', m3(x, 722 - np.array([0, 0, 0, 0, 0, 0, 0, 0, 0, .8, .8, .9, 2, 2.4, 2.6, 2.6]), Z(np.array([-54, -53, -51, -49.6, -49, -47.5, -45, -43.4, -43, -31, -30, -28, -4, 1, 7, 8]))), np.array([.5, 1.8, 2.2, 1.1, 3.2, 5.4, 6.5, 6.6, 6, 5.8, 6.4, 5.6, 5, 4.6, 6, 5.4]) * E, 18, tono=.55, uvk=lambda L, k: (.3 + k * .1, .4 + L * .03))
        q = T[-1]; f = np.cross(q['P'][q['I'][:, 1]] - q['P'][q['I'][:, 0]], q['P'][q['I'][:, 2]] - q['P'][q['I'][:, 0]]); f *= np.sign((f * q['N'][q['I']].sum(1)).sum(1))[:, None]; N = np.zeros_like(q['N']); [np.add.at(N, q['I'][:, k], f) for k in range(3)]; q['N'] = N / np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None] # la luz sigue su forma: la culata es redonda, no hueca
        for s_ in (-1, 1):
            a, b = sorted((Z(-46), Z(-14))); caja(x + s_ * 7 - 1.6, x + s_ * 7 + 1.6, 723, 736, a, b, 1.6)
            for q in (-41, -19): tubo('madera', m3(np.array([x + s_ * 8.6, x + s_ * 11.4]), 737.4, Z(q)), 4.6 * E, 9, tono=1.)
        a, b = sorted((Z(-44), Z(-17))); caja(x - 6, x + 6, 731, 735, a, b, 1.3)

DENTRO = False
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
esc = 200 / w; D = dist(a > .5) * esc; NX2, NY2 = 74, 100; X, Y = np.meshgrid(np.linspace(215, 415, NX2 + 1), np.linspace(580, 850, NY2 + 1)); U, V = (X - 215) / 200, (Y - 580) / 270; Dm = D[np.clip((V * h).astype(int), 0, h - 1), np.clip((U * w).astype(int), 0, w - 1)]
rel = np.sqrt(np.clip(1 - (1 - np.clip(Dm / 7., 0, 1)) ** 2, 0, 1)) * 7; cab = np.sqrt(np.clip(1 - ((X - 291) / 32) ** 2 - ((Y - 690) / 29) ** 2, 0, 1)) * 34; cu = np.sqrt(np.clip(1 - ((X - 284) / 26) ** 2 - ((Y - 728) / 30) ** 2, 0, 1)) * 26
casco = np.where((X > xs(Y)) & (Y > ya(X) - 4), ancho(X, Y), 0); fuera = su(8, 60, Y - 740) * su(300, 240, X) * 16 + su(40, 0, X - 215) * 6
fuera = fuera + 38 * su(252, 232, X) * su(748, 700, Y) * su(622, 662, Y) # el brazo que sube por delante se abre a cada lado, para que de frente se vea la cara
rel, fuera = np.where(Dm > 0, rel, 0), fuera + 7 * (X < xs(Y) + 8); Zr = np.maximum(rel + fuera, np.maximum(cab, cu)) + casco
lejos = (X[:-1, :-1] > 398) | ((X[:-1, :-1] - xs(Y[:-1, :-1]) > 45) & (Y[:-1, :-1] > ya(X[:-1, :-1]) + 34) & (Y[:-1, :-1] > 752)) | ((X[:-1, :-1] > 320) & (Y[:-1, :-1] < 640)); q = vacio(u8('pulpo')[..., 3], U, V) | lejos
dentro = q | (X[:-1, :-1] > xs(Y[:-1, :-1]) + 6) # por dentro, la otra mitad del tubo
for l in (1, -1): pon('pulpo', m3(X, Y, l * np.maximum(fuera - rel + casco, .5)), np.stack([U, V], -1), malla(NY2, NX2, dentro))
for l in (1, -1): pon('pulpo', m3(X, Y, l * (Zr + .6)), np.stack([U, V], -1), malla(NY2, NX2, q) if l > 0 else malla(NY2, NX2, q)[:, ::-1])
for cx, cy, r in ((292, 690, (31, 28, 31)), (285, 728, (24, 28, 24))): # la cabeza, maciza: cierra el hueco entre las dos mitades
    A, B = np.meshgrid(np.linspace(0, 2 * pi, 21), np.linspace(0, pi, 13)); P = m3(cx + r[0] * np.sin(B) * np.cos(A), cy - r[1] * np.cos(B), r[2] * np.sin(B) * np.sin(A)); pon('pulpo', P, np.stack([.41 + .035 * np.sin(A), .335 + .04 * np.cos(B)], -1), malla(12, 20), (P - m3(cx, cy, 0)) / np.linalg.norm(P - m3(cx, cy, 0), axis=-1, keepdims=True))

# el mismo pulpo visto de frente (AJ-62): otro relieve, que solo se enseña cuando se mira la proa de cara
a = u8('pulpo-d')[..., 3] / 255.; h, w = a.shape; k = 5.3; D = dist(a > .5) * 1070 / w / k; NX3, NY3 = 84, 84; PX, PY = np.meshgrid(np.linspace(220, 1290, NX3 + 1), np.linspace(500, 1580, NY3 + 1)); U, V = (PX - 220) / 1070, (PY - 500) / 1080; Dm = D[np.clip((V * h).astype(int), 0, h - 1), np.clip((U * w).astype(int), 0, w - 1)]
Z = (750 - PX) / k; Y = 690 + (PY - 640) / k; rel = np.sqrt(np.clip(1 - (1 - np.clip(Dm / 7., 0, 1)) ** 2, 0, 1)) * 8; cab = np.sqrt(np.clip(1 - (Z / 31) ** 2 - ((Y - 695) / 30) ** 2, 0, 1)) * 32; cu = np.sqrt(np.clip(1 - (Z / 27) ** 2 - ((Y - 735) / 34) ** 2, 0, 1)) * 26
tt = 2 / pi * np.arcsin(np.clip(np.abs(Z) / (MA * tum(Y)), 0, .999) ** (1 / .92)); base = np.minimum(xs(Y) + np.minimum(tt * 235, 70) - 8, 288 + .8 * np.maximum(0, np.abs(Z) - 26)); base = np.where(Y < 700, np.minimum(base, 300), base); q = vacio(u8('pulpo-d')[..., 3], U, V); X = base - np.maximum(rel, np.maximum(cab, cu)); pon('pulpo-d', m3(X, Y, Z), np.stack([U, V], -1), malla(NY3, NX3, q), ao=1)

# --- Palos, vergas y cofas (madera teñida)
MAD = 1.75 # tono de los palos
def palo(p0, p1, r0, r1, n=6, tono=MAD, lados=8): t = np.linspace(0, 1, n)[:, None]; tubo('madera', m3(*p0) * (1 - t) + m3(*p1) * t, (r0 + (r1 - r0) * t[:, 0]) * E, lados, tono=tono)
PALOS = dict(t=(550, 742, 98), m=(862, 742, 40), z=(1109, 680, 200)) # trinquete, mayor, mesana: x, pie, punta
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
Pt = np.concatenate([t['P'] for t in T]); of = np.cumsum([0] + [len(t['P']) for t in T]); It = np.concatenate([t['I'] + o for t, o in zip(T, of) if t['ao'] and t['tex'] not in ('velas', 'foques', 'bandera', 'pulpo-d')]); bv = BVHTree.FromPolygons(Pt.tolist(), It.tolist())
k = np.arange(28) + .5; ph = np.arccos(1 - 2 * k / 28); th = pi * (1 + 5 ** .5) * k; DIR = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1); dos = ('casco', 'popa', 'pulpo')
for t in T:
    ao = np.ones(len(t['P'])); visto = {}
    if t['tex'] == 'pulpo-d': t['N'] *= -np.sign(t['N'][:, :1].mean()) # que mire hacia delante
    if t['ao']:
        for i, (p, n_) in enumerate(zip(t['P'], t['N'])):
            if t['tex'] == 'popa' and t['ao'] == 0: continue
            if t['tex'] in dos and (abs(p[2]) > .05) and n_[2] * p[2] < 0 and t['tex'] != 'popa': n_ = -n_; t['N'][i] = n_
            if t['tex'] == 'popa': n_ = n_ if n_[0] > 0 else -n_; t['N'][i] = n_
            cl = (*np.round(p, 2), *np.round(n_, 1)); s_ = w_ = 0
            if cl in visto: ao[i] = visto[cl]; continue
            for d in DIR:
                c = float(d @ n_)
                if c <= .05: continue
                w_ += c; hit = bv.ray_cast(Vector(p + n_ * .06 + d * .05), Vector(d), 5.)[3]; s_ += c * (1 if hit is None else min(1, hit / 5) ** .7)
            ao[i] = visto[cl] = s_ / max(w_, 1e-6)
    t['aov'] = ao
# --- A un archivo
orden = ['casco', 'popa', 'madera', 'cubierta', 'pulpo', 'pulpo-d', 'cosas', 'velas', 'foques', 'bandera']; V, I, G, o, ESC = [], [], [], 0, 40.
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
