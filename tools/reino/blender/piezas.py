"""Piezas hechas de materiales pintados (sillares, tejas, tablas…), común a ciudad.py y hondo.py. Cada vértice lleva su material (color.r · 10), y con `cierra` se guarda con su sombra y lo que le ha crecido encima.
Metros: x derecha, y hacia dentro (la fachada mira a -y), z arriba. uv = metros / 32 (en la hoja, de 0 a 1). color.g = cuánta vida le ha crecido; color.b = pintado de rojo; color.a = 1 en lo que se mece."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from util import *
SAL = sys.argv[1]; limpia(); G = Guarda(); V = lambda *a: np.array(a, float); K = .0059  # metros por punto de la hoja (2000 de ancho)
MURO, CAL, TEJA, LOSA, CORAL, HOJA = range(6); ANCHO_T = .35  # una teja
def nz(p, e, i=0): return noise.noise(Vector((p[0] * e + i * 17.3, p[1] * e + i * 5.1, p[2] * e - i * 9.7)))
class Pieza:
    def __init__(s): s.p, s.n, s.u, s.c, s.t, s.k = [], [], [], [], [], 0; s.tuerce = .05
    def pon(s, P, U, T, mat, rojo=0, vida=1., mece=0):
        P, T = np.array(P, float), np.array(T, int); N = np.zeros_like(P); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
        for i in range(3): np.add.at(N, T[:, i], f)
        N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; s.p.append(P); s.n.append(N); s.u.append(np.array(U, float)); s.c.append(np.tile([mat, vida, rojo, mece], (len(P), 1)).astype(float)); s.t.append(T + s.k); s.k += len(P)
    def cara(s, a, b, c, d, mat, paso=.6, uv=None, **k):
        """Lámina a-b-c-d (vista de frente: abajo izquierda, abajo derecha, arriba derecha, arriba izquierda)."""
        a, b, c, d = (V(*q) for q in (a, b, c, d)); nu = max(1, round(max(np.linalg.norm(b - a), np.linalg.norm(c - d)) / paso)); nv = max(1, round(max(np.linalg.norm(d - a), np.linalg.norm(c - b)) / paso)); P, U, T = [], [], []
        r = b - a if np.linalg.norm(b - a) > 1e-6 else c - d; r = r / np.linalg.norm(r); n = np.cross(r, (c + d - a - b) / 2); n /= np.linalg.norm(n) + 1e-9; w = np.cross(n, r)
        for j in range(nv + 1):
            for i in range(nu + 1):
                x, y = i / nu, j / nv; q = (a * (1 - x) + b * x) * (1 - y) + (d * (1 - x) + c * x) * y; P.append(q)
                if uv: U.append((uv[0] + (uv[2] - uv[0]) * x, uv[3] + (uv[1] - uv[3]) * y))
                else: U.append((q @ r + 12, 16 - q @ w if abs(w[2]) > .3 else 12 + q @ w))
        for j in range(nv):
            for i in range(nu): e = j * (nu + 1) + i; T += [(e, e + 1, e + nu + 2), (e, e + nu + 2, e + nu + 1)]
        s.pon(P, U, T, mat, **k)
    def bloque(s, a, b, mat, paso=.6, sin='', **k):
        (x, y, z), (X, Y, Z) = a, b
        for q, f in {'f': ((x, y, z), (X, y, z), (X, y, Z), (x, y, Z)), 't': ((X, Y, z), (x, Y, z), (x, Y, Z), (X, Y, Z)), 'd': ((X, y, z), (X, Y, z), (X, Y, Z), (X, y, Z)), 'i': ((x, Y, z), (x, y, z), (x, y, Z), (x, Y, Z)), 'a': ((x, y, Z), (X, y, Z), (X, Y, Z), (x, Y, Z)), 'b': ((x, Y, z), (X, Y, z), (X, y, z), (x, y, z))}.items():
            if q not in sin: s.cara(*f, mat, paso, **k)
    def tejado(s, a, b, alto, cima, techo=None, **k):
        """Una agua de tejas de verdad (acanaladas): a → b es el alero visto de frente; `cima` = hacia dónde sube (vector entero); `techo(x 0-1)` = cuánto sube en cada sitio (1 = hasta la cumbrera)."""
        a, b, cima = V(*a), V(*b), V(*cima); L = np.linalg.norm(b - a); r = (b - a) / L; sub = np.linalg.norm(cima); w = cima / sub; n = np.cross(r, w); N = round(L / ANCHO_T); m = N * 6; techo = techo or (lambda x: 1); g = .10; P, U = [], []; filas = 4
        for i in range(m + 1):
            x = i / m; h = .055 * math.cos(i / 6 * math.tau) * (1 if i % 6 else 1.15)
            for j in range(filas + 1): y = techo(x) * j / filas; P.append(a + r * L * x + cima * y + n * (h + .06 + .02 * nz((x * 9, y * 5, sub), 1))); U.append((x * N * ANCHO_T + 2.8, 14 - sub * y))
        f = filas + 1; T = []
        for i in range(m):
            for j in range(filas): e = i * f + j; T += [(e, e + f, e + f + 1), (e, e + f + 1, e + 1)]
        s.pon(P, U, T, TEJA, **k); P, U, T = [], [], []  # el canto del alero, con la onda de las tejas, y la madera de debajo
        for i in range(m + 1): x = i / m; h = .055 * math.cos(i / 6 * math.tau); q = a + r * L * x; P += [q - n * g, q + n * (h + .06)]; U += [(x * N * ANCHO_T + 2.8, 14.02), (x * N * ANCHO_T + 2.8, 13.9)]
        for i in range(m): e = i * 2; T += [(e, e + 2, e + 3), (e, e + 3, e + 1)]
        s.pon(P, U, T, TEJA, vida=.3); h0, h1 = techo(0), techo(1); q = -n * g; s.cara(b + q, a + q, a + q + cima * max(h0, .02), b + q + cima * max(h1, .02), TEJA, 1.2, vida=0) if techo(.5) >= max(h0, h1) - .01 and h0 > .5 else None
    def torno(s, perfil, c, mat, lados=28, arco=math.tau, eje=None, rojo=None, **k):
        """Un cuerpo redondo: perfil = [(radio, altura)] de abajo arriba, por fuera."""
        P, U, T = [], [], []; m = len(perfil); lar = np.concatenate([[0], np.cumsum([math.dist(a, b) for a, b in zip(perfil, perfil[1:])])]); R = max(p[0] for p in perfil); per = max(1, round(math.tau * R / 3.2)) * 3.2
        for i in range(lados + 1):
            g = i / lados * arco
            for j, (r, h) in enumerate(perfil): P.append(V(c[0] + math.cos(g) * r, c[1] + math.sin(g) * r, c[2] + h)); U.append((i / lados * per, 30 - lar[j]))
        for i in range(lados):
            for j in range(m - 1): e = i * m + j; T += [(e, e + m, e + m + 1), (e, e + m + 1, e + 1)]
        s.pon(P, U, T, mat, **k)
        if rojo:
            z = (np.array([p[2] for p in s.p[-1]]) - c[2]); s.c[-1][:, 2] = [rojo(q) for q in z]
    # --- De la hoja: cada puerta y ventana tiene marco con grueso y, metida hacia dentro, la hoja
    def hueco(s, nom, c, r, n, esc=1., fondo=.15):
        """c = centro de abajo en la pared; r = hacia su derecha vista de frente; n = hacia fuera."""
        B, I, arc = HUECOS[nom]; c, r, n = V(*c), V(*r), V(*n); up = V(0, 0, 1); cx, by = (B[0] + B[2]) / 2, B[3]; k = K * esc; al = lambda x, y, d: c + r * (x - cx) * k + up * (by - y) * k + n * d; uv = lambda x, y: (x / 2000, y / 1333.33)
        def borde(q, ar, m=9):  # contorno: sube por la derecha, arco, baja por la izquierda
            x0, y0, x1, y1 = q
            if ar == 'o': return [((x0 + x1) / 2 + (x1 - x0) / 2 * math.sin(a), (y0 + y1) / 2 + (y1 - y0) / 2 * math.cos(a)) for a in np.linspace(0, math.tau, 25)]
            ys = y0 + (0 if ar is None else ar); ce = [((x0 + x1) / 2 + (x1 - x0) / 2 * math.cos(a), ys - (ys - y0) * math.sin(a)) for a in np.linspace(0, math.pi, m)] if ar else [(x1 + (x0 - x1) * q, y0) for q in np.linspace(0, 1, m)]
            return [((x0 + x1) / 2, y1), (x1, y1), *ce, (x0, y1), ((x0 + x1) / 2, y1)]
        de, fu = borde(I, arc), borde(B, 'o' if arc == 'o' else (arc + I[1] - B[1] if arc else None)); P, U, T = [], [], []; F = fondo
        for (x, y), (X, Y) in zip(de, fu): P += [al(x, y, F), al(X, Y, F)]; U += [uv(x, y), uv(X, Y)]
        for i in range(len(de) - 1): e = i * 2; T += [(e, e + 1, e + 3), (e, e + 3, e + 2)]
        s.pon(P, U, T, HOJA, vida=.25)
        for q, l in ((de, -1), (fu, 1)):  # los cantos: hacia dentro del hueco y hacia la pared
            P, U, T = [], [], []; ox, oy = (I[0] + I[2]) / 2, (I[1] + I[3]) / 2
            for x, y in q:
                X, Y = (x, y) if l < 0 else (ox + (x - ox) * .975, oy + (y - oy) * .975); w = (ox + (x - ox) * (1.09 if l < 0 else .96), oy + (y - oy) * (1.05 if l < 0 else .965)); P += [al(X, Y, F - (.004 if l > 0 else 0)), al(X, Y, .035 if l < 0 else -.12)]; U += [uv(*w), uv(*w)]
            for i in range(len(q) - 1): e = i * 2; t = [(e, e + 2, e + 3), (e, e + 3, e + 1)]; T += t if l > 0 else [z[::-1] for z in t]
            s.pon(P, U, T, HOJA, vida=.2)
        P = [al((I[0] + I[2]) / 2, (I[1] + I[3]) / 2, .04)] + [al(x, y, .04) for x, y in de]; U = [uv((I[0] + I[2]) / 2, (I[1] + I[3]) / 2)] + [uv(x, y) for x, y in de]; s.pon(P, U, [(0, i, i + 1) for i in range(1, len(de))], HOJA, vida=0)
    def estampa(s, nom, c, r, n, esc=1., d=.05, perp=False, mece=0):
        """Un dibujo plano de la hoja: pegado a la pared o, con `perp`, saliendo de ella (se ve por los dos lados)."""
        x0, y0, x1, y1, ag = SUELTOS[nom]; c, r, n = V(*c), V(*r), V(*n); up = V(0, 0, 1); k = K * esc; w, h = (x1 - x0) * k, (y1 - y0) * k; dr = n if perp else r; a = c + n * (0 if perp else d) - (0 if perp else r * w / 2); u0, u1 = (x0, x1) if ag != 'd' else (x1, x0)
        s.cara(a, a + dr * w, a + dr * w + up * h, a + up * h, HOJA, 9, uv=(u0 / 2000, y0 / 1333.33, u1 / 2000, y1 / 1333.33), vida=0, mece=mece)
    def farol(s, c, r, n, esc=1.):
        """El farol de brazo: sale de la pared y su cabeza se ve también de frente (un segundo dibujo cruzado)."""
        s.estampa('farol', c, r, n, esc, perp=True); c, r, n = V(*c), V(*r), V(*n); k = K * esc; a = c + n * (254 - 118) * k - r * 69 * k + V(0, 0, (1270 - 1176) * k); h = V(0, 0, 232 * k); q = r * 138 * k; s.cara(a, a + q, a + q + h, a + h, HOJA, 9, uv=(185 / 2000, 944 / 1333.33, 323 / 2000, 1176 / 1333.33), vida=0)
    def balcon(s, c, r, n, esc=1.):
        c, r, n = V(*c), V(*r), V(*n); up = V(0, 0, 1); k = K * esc; w, h, f = 454 * k, 214 * k, .75; a = c - r * w / 2 + n * f; uv = (773 / 2000, 984 / 1333.33, 1227 / 2000, 1198 / 1333.33); s.cara(a, a + r * w, a + r * w + up * h, a + up * h, HOJA, 9, uv=uv, vida=0)
        q = (773 / 2000, 984 / 1333.33, 930 / 2000, 1198 / 1333.33); b = c - r * w / 2; s.cara(b, b + n * f, b + n * f + up * h, b + up * h, HOJA, 9, uv=q, vida=0); b = c + r * w / 2; s.cara(b + n * f, b, b + up * h, b + n * f + up * h, HOJA, 9, uv=q, vida=0)
        o = c - r * (w / 2 + .06) - up * .14; X = r * (w + .12); Y = n * (f + .06); Z = up * .14
        for z in ((o + Y, X, Z), (o, Y, Z), (o + X + Y, -Y, Z), (o + Z + Y, X, -Y), (o, X, Y)): p, u, v = z; s.cara(p, p + u, p + u + v, p + v, MURO, 1, vida=.5)
        for l in (-1, 1): p = c + r * l * w * .36 - up * .5; s.bloque(np.minimum(p - r * .08, p + r * .08 + n * .5), np.maximum(p - r * .08, p + r * .08 + n * .5) + up * .36, MURO, 1)
    def cierra(s, nom, gira=None, tris=None, lejos=1.6, sombra_suelo=True, vida=1.):
        s.u = [u if c[0, 0] == HOJA or (u.min() >= 0 and u.max() <= 32) else (u - u.min(0)) * min(1, 30 / np.ptp(u, axis=0).max()) + 1 for u, c in zip(s.u, s.c)]  # la lámina se repite: da igual por dónde empiece
        P, N, U, C, T = (np.concatenate(q) for q in (s.p, s.n, s.u, s.c, s.t))
        D = np.array([[nz(p, .55, i) * s.tuerce + nz(p, 2.1, i + 3) * .018 for i in range(3)] for p in P]); ce = C[:, 0] != HOJA; P = P + D  # todo lo que está en el mismo sitio se mueve igual: no se abren grietas
        if gira is not None: P, N = P @ gira[0].T + gira[1], N @ gira[0].T
        arb = BVHTree.FromPolygons([tuple(p) for p in P], [tuple(int(i) for i in t) for t in T] ); sue = BVHTree.FromPolygons([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [(0, 1, 2, 3)]); ao = []
        for p, n in zip(P, N):
            q = Vector(p); m = Vector(n); a = sombra(q, m, arb, lejos); ao.append(a * (.62 + .38 * float(ss(-.1, 1.6, p[2]))) if sombra_suelo else a)
        v = np.array([.30 * max(n[2], 0) + .34 * nz(p, .42, 8) + .22 * nz(p, 1.3, 9) + .20 * float(ss(1.6, 0, p[2])) for p, n in zip(P, N)]); C[:, 1] = np.clip((.40 + v) * C[:, 1] * vida, 0, 1); C[:, 0] /= 10; h = C[:, 0] < .45; U[h] /= 32; assert U.min() >= 0 and U.max() <= 1, (nom, U.min(), U.max())
        G.pon(nom, P, N, U, ao, C, T, np.abs(P).max() * 1.001); s.P, s.T = P, T
HUECOS = {  # caja de fuera, hueco de dentro, y dónde acaba el arco (o 'o' = redondo). Medidas en puntos de la hoja
    'azul': ((120, 82, 442, 536), (184, 147, 376, 505), None), 'verde': ((545, 70, 880, 536), (621, 162, 802, 503), None), 'roja': ((977, 66, 1309, 532), (1043, 140, 1241, 505), 99), 'doble': ((1404, 58, 1888, 533), (1480, 130, 1808, 521), 118),
    'redonda': ((111, 623, 372, 887), (153, 667, 329, 843), 'o'), 'arco': ((444, 582, 710, 916), (497, 632, 659, 884), 80), 'dos': ((782, 602, 1162, 914), (836, 650, 1094, 880), None), 'reja': ((1236, 602, 1482, 914), (1280, 642, 1438, 880), None), 'verdes': ((1550, 595, 1897, 937), (1652, 650, 1814, 872), None)}
SUELTOS = {'farol': (118, 944, 324, 1270, 'i'), 'escudo': (430, 970, 670, 1274, 'i'), 'campana': (1320, 974, 1530, 1284, 'i'), 'cartel': (1585, 958, 1891, 1254, 'd')}
