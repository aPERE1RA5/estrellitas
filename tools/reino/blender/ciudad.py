"""La ciudad sumergida del Mar Profundo: casas, torre, ruina, arco, fuente y el faro caído, con los materiales de Gemini (materiales.py).
Uso: <python con bpy> tools/reino/blender/ciudad.py <carpeta de salida>   →  ciudad.bin y ciudad.json. Luego: node tools/reino/aprieta.mjs ciudad
Metros: x derecha, y hacia dentro (la fachada mira a -y), z arriba. Cada trozo lleva su material (color.r · 10): 0 sillares, 1 cal, 2 tejas, 3 losas, 4 roca con coral, 5 la hoja de puertas y ventanas.
uv = metros / 32 (en la hoja, de 0 a 1). color.g = cuánta vida le ha crecido encima; color.b = pintado de rojo; color.a = 1 en lo que se mece."""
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
def cuerpo(s, w, d, h, mat, z=0, sin=''): s.bloque((-w, -d, z), (w, d, h), mat, .6, 'b' + sin)
def esquinas(s, w, d, z0, z1):
    z, i = z0, 0
    while z < z1 - .2:
        for x, y in ((-w, -d), (w, -d), (w, d), (-w, d)): a, b = ((.52, .30) if i % 2 else (.30, .52)); X, Y = -np.sign(x), -np.sign(y); p, q = V(x - X * .055, y - Y * .055, z + .015), V(x + X * a, y + Y * b, min(z + .42, z1)); s.bloque(np.minimum(p, q), np.maximum(p, q), MURO, 1, 'ab' if i % 3 else 'b')
        z += .44; i += 1
def dosaguas(s, w, d, h, sube, al=.42, caras=CAL, frente=False):
    """Tejado a dos aguas. `frente`: el pico da a la fachada."""
    if frente:
        k = al * sube / w; s.cara((-w, -d, h), (w, -d, h), (0, -d, h + sube), (0, -d, h + sube), caras, .6); s.cara((w, d, h), (-w, d, h), (0, d, h + sube), (0, d, h + sube), caras, .6); L = d + al; s.tejado((w + al, -L, h - k), (w + al, L, h - k), 0, (-w - al, 0, sube + k)); s.tejado((-w - al, L, h - k), (-w - al, -L, h - k), 0, (w + al, 0, sube + k)); p, q = (0, -L, h + sube + .10), (0, L, h + sube + .10)
    else:
        k = al * sube / d; s.cara((w, -d, h), (w, d, h), (w, 0, h + sube), (w, 0, h + sube), caras, .6); s.cara((-w, d, h), (-w, -d, h), (-w, 0, h + sube), (-w, 0, h + sube), caras, .6); L = w + al; s.tejado((-L, -d - al, h - k), (L, -d - al, h - k), 0, (0, d + al, sube + k)); s.tejado((L, d + al, h - k), (-L, d + al, h - k), 0, (0, -d - al, sube + k)); p, q = (-L, 0, h + sube + .10), (L, 0, h + sube + .10)
    cumbrera(s, p, q)
def cumbrera(s, p, q, r=.15):
    p, q = V(*p), V(*q); n = max(3, round(np.linalg.norm(q - p) / .5)); d = (q - p) / np.linalg.norm(q - p); l = np.cross(d, V(0, 0, 1)); l /= np.linalg.norm(l); u = np.cross(l, d); P, U, T = [], [], []
    for i in range(n * 2):  # teja a teja, montadas
        c = p + (q - p) * ((i // 2 + (i % 2) * 1.06) / n); R = r * (1.12 if i % 2 else .94)
        for j in range(7): a = j / 6 * math.pi; P.append(c + l * math.cos(a) * R + u * math.sin(a) * R * .9 - u * .03); U.append((2.8 + .175 + (j / 6 - .5) * .3, 14 - (i % 2) * .5 + .02))
    for i in range(n * 2 - 1):
        for j in range(6): e = i * 7 + j; T += [(e, e + 1, e + 8), (e, e + 8, e + 7)] if i % 2 == 0 else [(e, e + 1, e + 8), (e, e + 8, e + 7)]
    T = np.array(T); PP = np.array(P); f = np.cross(PP[T[:, 1]] - PP[T[:, 0]], PP[T[:, 2]] - PP[T[:, 0]]); T[f @ u < 0] = T[f @ u < 0][:, ::-1]; s.pon(P, U, T, TEJA, vida=.8)
def piramide(s, w, h, sube, al=.4):
    k = al * sube / w; L = w + al; te = lambda x: 1 - abs(x * 2 - 1)
    for a, b, c in (((-L, -L), (L, -L), (0, L)), ((L, -L), (L, L), (-L, 0)), ((L, L), (-L, L), (0, -L)), ((-L, L), (-L, -L), (L, 0))): s.tejado((*a, h - k), (*b, h - k), 0, (*c, sube + k), te)
    for x, y in ((-L, -L), (L, -L), (L, L), (-L, L)): cumbrera(s, (x, y, h - k + .10), (0, 0, h + sube + .12), .13)
    s.bloque((-L, -L, h - k - .12), (L, L, h - k - .02), TEJA, 1.5, 'a', vida=0)
def chimenea(s, x, y, z, h): s.bloque((x - .30, y - .30, z), (x + .30, y + .30, z + h), MURO, .7, 'b'); s.bloque((x - .40, y - .40, z + h), (x + .40, y + .40, z + h + .14), MURO, 1)
F, D, I = ((1, 0, 0), (0, -1, 0)), ((0, 1, 0), (1, 0, 0)), ((0, -1, 0), (-1, 0, 0))  # fachada, lado derecho, lado izquierdo: (su derecha, hacia fuera)

s = Pieza(); w, d, h = 3.6, 3.0, 5.9; cuerpo(s, w, d, h, CAL); s.bloque((-w - .10, -d - .10, -1), (w + .10, d + .10, .85), MURO, .7, 'b'); esquinas(s, w, d, .85, h); s.bloque((-w - .07, -d - .07, 2.95), (w + .07, d + .07, 3.12), MURO, 1.2, 'b'); dosaguas(s, w, d, h, 1.9); chimenea(s, 2.2, .9, 6.6, 1.5)
s.hueco('azul', (-1.7, -d - .10, .02), *F, fondo=.16); s.hueco('verdes', (1.5, -d, 1.12), *F, .92); s.hueco('dos', (-1.45, -d, 3.42), *F, .92); s.balcon((1.55, -d, 3.30), *F, .86); s.hueco('arco', (1.55, -d, 3.32), *F, 1.12); s.farol((-.25, -d - .06, 1.7), *F, .78); s.hueco('reja', (w, .9, 1.2), *D, .85); s.hueco('verdes', (w, -.6, 3.5), *D, .85); s.hueco('verdes', (-w, .3, 3.5), *I, .9); s.hueco('redonda', (-w, 0, 6.2), *I, .62); s.cierra('casona')
s = Pieza(); w, d, h = 2.35, 2.8, 8.0; cuerpo(s, w, d, h, MURO); s.bloque((-w - .08, -d - .08, 2.98), (w + .08, d + .08, 3.16), MURO, 1.2, 'b'); s.bloque((-w - .06, -d - .06, 5.55), (w + .06, d + .06, 5.70), MURO, 1.2, 'b'); dosaguas(s, w, d, h, 2.0, .36, MURO, True)
s.hueco('verde', (-.95, -d, .02), *F, .98); s.hueco('reja', (1.35, -d, 1.0), *F, .82); s.hueco('arco', (-1.1, -d, 3.4), *F, .98); s.hueco('arco', (1.1, -d, 3.4), *F, .98); s.hueco('verdes', (0, -d, 5.95), *F, .92); s.hueco('redonda', (0, -d, 8.12), *F, .66); s.farol((.42, -d, 1.5), *F, .74); s.hueco('verdes', (w, 0, 3.6), *D, .85); s.hueco('reja', (-w, .4, 5.9), *I, .8); s.cierra('alta')
s = Pieza(); w, d, h = 3.3, 2.7, 3.6; cuerpo(s, w, d, h, CAL); s.bloque((-w - .10, -d - .10, -1), (w + .10, d + .10, .7), MURO, .7, 'b'); esquinas(s, w, d, .7, h); dosaguas(s, w, d, h, 1.7, .5); chimenea(s, -2.1, .8, 4.0, 1.4)
s.hueco('roja', (.1, -d - .10, .02), *F, .95); s.hueco('dos', (-2.05, -d, 1.0), *F, .80); s.hueco('verdes', (2.12, -d, 1.05), *F, .82); s.estampa('cartel', (1.18, -d, 2.0), *F, .80, perp=True, mece=1); s.hueco('verdes', (w, 0, 1.15), *D, .9); s.hueco('redonda', (-w, 0, 3.75), *I, .55); s.hueco('arco', (-w, 0, 1.05), *I, .85); s.cierra('tienda')
s = Pieza(); w, h = 1.95, 11.0; cuerpo(s, w, w, h, MURO); s.bloque((-w - .22, -w - .22, -1), (w + .22, w + .22, 1.1), MURO, .7, 'b'); s.bloque((-w - .10, -w - .10, 7.3), (w + .10, w + .10, 7.5), MURO, 1.2, 'b'); s.bloque((-w - .12, -w - .12, h - .25), (w + .12, w + .12, h), MURO, 1.2, ''); piramide(s, w, h, 2.7)
s.hueco('doble', (0, -w - .22, .02), *F, .80); s.hueco('reja', (0, -w, 4.4), *F, .85)
for q, c in ((F, (0, -w)), (D, (w, 0)), (I, (-w, 0))): s.hueco('arco', (*c, 8.0), *q, 1.15)
s.hueco('redonda', (w, 0, 4.6), *D, .8); s.hueco('redonda', (-w, 0, 5.4), *I, .8); s.estampa('escudo', (0, -w, 6.0), *F, .55); s.estampa('campana', (.95, -w - .1, 2.6), *F, .9, perp=True, mece=1); s.cierra('torreon')
# la ruina: sin tejado, con las paredes rotas y la puerta caída
s = Pieza(); w, d, g = 3.2, 2.8, .42; random.seed(4)
def tapia(p, q, hs):
    p, q = V(*p, 0), V(*q, 0); r = (q - p) / np.linalg.norm(q - p); n = np.cross(r, V(0, 0, 1)); L = np.linalg.norm(q - p); m = len(hs) - 1
    for i in range(m):
        a, b = p + r * L * i / m, p + r * L * (i + 1) / m; A, B = V(0, 0, hs[i]), V(0, 0, hs[i + 1]); lo = V(0, 0, -.6)
        if max(hs[i], hs[i + 1]) < .05: continue
        s.cara(a + lo, b + lo, b + B, a + A, MURO, .6); s.cara(b - n * g + lo, a - n * g + lo, a - n * g + A, b - n * g + B, MURO, .7); s.cara(a + A, b + B, b - n * g + B, a - n * g + A, MURO, .5, vida=1.5)
tapia((-w, -d), (w, -d), [4.6, 4.3, 3.7, 3.6, 2.2, .5, 0, 0, 0, .7, 1.5, 2.4, 2.1]); tapia((w, -d), (w, d), [2.1, 1.5, 1.7, 2.6, 3.4, 3.2, 4.1, 5.0]); tapia((w, d), (-w, d), [5.0, 5.5, 5.2, 5.9, 5.6, 4.6, 4.9, 5.4, 5.3]); tapia((-w, d), (-w, -d), [5.3, 5.0, 4.0, 3.2, 3.5, 4.4, 4.6])
s.hueco('arco', (-2.2, -d, 1.1), *F, .95); s.hueco('verdes', (0, d - g, 3.0), *F, .9); s.hueco('dos', (-1.4, d - g, .9), *F, .8); s.bloque((-w, -d, -.6), (w, d, .06), LOSA, 1, 'b')
for x, y, a in ((.6, -3.6, .5), (1.5, -3.2, .38), (-.3, -3.9, .3), (2.6, -3.6, .44), (.4, .2, .45), (1.5, -.6, .34), (2.3, 1.2, .55)): s.bloque((x, y, -.1), (x + a * 1.5, y + a, a), MURO, 1, 'b', vida=1.3)
s.cierra('ruina', vida=1.15)
# el arco que cruza la calle, con su casita encima
s = Pieza(); R, A, P2, d, hp = 4.4, 4.6, 6.6, 1.5, 4.2; na = 20; an = np.linspace(0, math.pi, na + 1); TOP = 10.2
for l in (-1, 1): a, b = sorted((l * R, l * P2)); s.bloque((a, -d, -1), (b, d, hp), MURO, .7, 'ba'); a, b = sorted((l * (R - .12), l * (P2 + .12))); s.bloque((a, -d - .12, hp - .28), (b, d + .12, hp), MURO, 1, '')
for y, l in ((-d, 1), (d, -1)):
    for i in range(na):
        a, b = an[i], an[i + 1]; p, q = (R * math.cos(a), hp + R * math.sin(a)), (R * math.cos(b), hp + R * math.sin(b)); e = lambda t: (max(-P2, min(P2, 1.02 * TOP * math.cos(t) / max(abs(math.sin(t)), .1))), TOP) if abs(math.cos(t)) * (TOP - hp) < P2 * math.sin(t) else (math.copysign(P2, math.cos(t)), hp + P2 * abs(math.tan(t)) if abs(math.cos(t)) > 1e-6 else TOP)
        e2 = lambda t: ((TOP - hp) / math.tan(t) if math.sin(t) > .01 and abs((TOP - hp) / math.tan(t)) < P2 else math.copysign(P2, math.cos(t)), min(TOP, hp + P2 * abs(math.tan(t)))); E, H = e2(a), e2(b); f = [(p[0], y, p[1]), (E[0], y, E[1]), (H[0], y, H[1]), (q[0], y, q[1])]
        f = f if l > 0 else [f[0], f[3], f[2], f[1]]; P = [V(*z) for z in f]; s.pon(P, [(z[0] + 12, 16 - z[2]) for z in P], [(0, 1, 2), (0, 2, 3)], MURO)
        P = []; U = []
        for r_, g_ in ((R, 0), (R + .62, 0)):
            for t in (a, b): P.append(V(r_ * math.cos(t), y - l * .07, hp + r_ * math.sin(t))); U.append((8 + t * 1.55, 14 - (r_ - R)))
        T = [(0, 2, 3), (0, 3, 1)]; s.pon(P, U, T if l > 0 else [z[::-1] for z in T], CAL, vida=.4)
for i in range(na): a, b = an[i], an[i + 1]; p, q = V(R * math.cos(a), 0, hp + R * math.sin(a)), V(R * math.cos(b), 0, hp + R * math.sin(b)); y = V(0, d + .07, 0); s.pon([p - y, q - y, q + y, p + y], [(4 + a * R, 12), (4 + b * R, 12), (4 + b * R, 15.1), (4 + a * R, 15.1)], [(0, 1, 2), (0, 2, 3)], MURO)
for l in (-1, 1): s.cara(*(((P2, -d, hp), (P2, d, hp), (P2, d, TOP), (P2, -d, TOP)) if l > 0 else ((-P2, d, hp), (-P2, -d, hp), (-P2, -d, TOP), (-P2, d, TOP))), MURO, .8)
s.bloque((-P2 - .1, -d - .1, TOP - .22), (P2 + .1, d + .1, TOP), MURO, 1.2, ''); dosaguas(s, P2, d, TOP, 1.25, .45, MURO)
for x in (-5.4, 5.4): s.hueco('arco', (x, -d, 5.4), *F, .95); s.hueco('verdes', (x, d, 5.6), (-1, 0, 0), (0, 1, 0), .9)
s.estampa('escudo', (0, -d - .07, 8.85), *F, .72); s.estampa('escudo', (0, d + .07, 8.85), (-1, 0, 0), (0, 1, 0), .72); s.farol((4.9, -d, 1.9), *F, .85); s.farol((-4.9, -d, 1.9), *F, .85); s.tuerce = .03; s.cierra('puente')
# la fuente de la plaza
s = Pieza(); s.torno([(3.5, -.6), (3.5, .62), (3.72, .68), (3.72, .92), (3.1, .92), (3.1, .1), (2.6, .02), (0, .02)], (0, 0, 0), MURO, 32); s.torno([(.85, 0), (.80, .30), (.42, .5), (.36, 1.5), (.50, 1.75), (1.5, 2.05), (1.75, 2.35), (1.70, 2.45), (1.45, 2.36), (.5, 2.15), (.3, 2.2)], (0, 0, 0), MURO, 24); s.torno([(.32, 2.1), (.22, 2.4), (.22, 3.0), (.35, 3.2), (.80, 3.42), (.88, 3.6), (.7, 3.55), (.2, 3.4), (.16, 3.9), (.30, 4.1), (.26, 4.35), (.0, 4.5)], (0, 0, 0), CORAL, 18); s.cierra('fuente', vida=.8)
# la muralla: el lienzo con su adarve, el torreón redondo con almenas y la casa de la puerta. La cara de fuera mira a -y
def almenas(s, x0, x1, y0, y1, z, paso=1.5, alto=.95):
    """Dientes a lo largo de x, sobre un antepecho corrido, cada uno con su losa de remate."""
    s.bloque((x0, y0, z), (x1, y1, z + .55), MURO, .8, 'b'); n = max(1, round((x1 - x0) / paso)); q = (x1 - x0) / n
    for i in range(n): a, b = x0 + q * (i + .2), x0 + q * (i + .8); s.bloque((a, y0, z + .55), (b, y1, z + .55 + alto), MURO, .7, 'b'); s.bloque((a - .06, y0 - .06, z + .55 + alto), (b + .06, y1 + .06, z + .68 + alto), MURO, 1)
def redonda(s, r, h, n=12, c=(0, 0), g=.42):
    """Corona de una torre: vuela sobre ménsulas y lleva sus almenas en redondo."""
    R = r + .42; s.torno([(r, h - 1.5), (r + .02, h - 1.05), (R, h - .75), (R, h + .55), (R - g, h + .55), (R - g, h - .1), (0, h - .1)], (*c, 0), MURO, 32); p = lambda a, q, z: (c[0] + math.cos(a) * q, c[1] + math.sin(a) * q, z)
    for i in range(n * 2):  # ménsulas
        a = i / n * math.pi; d = .10 / r * 1.4; q = [p(a - d, r - .1, h - 1.45), p(a + d, r - .1, h - 1.45), p(a + d, R + .04, h - .98), p(a - d, R + .04, h - .98)]; u = [p(a - d, r - .1, h - .75), p(a + d, r - .1, h - .75), p(a + d, R + .04, h - .75), p(a - d, R + .04, h - .75)]
        s.cara(q[3], q[2], u[2], u[3], MURO, 1); s.cara(q[0], q[1], q[2], q[3], MURO, 1); s.cara(q[2], q[1], u[1], u[2], MURO, 1); s.cara(q[0], q[3], u[3], u[0], MURO, 1)
    for i in range(n):
        a, b = (i + .2) / n * math.tau, (i + .8) / n * math.tau
        for A, B, z0, z1, e in ((a, b, h + .55, h + 1.5, 0), (a - .02, b + .02, h + 1.5, h + 1.63, .06)):
            m = (A + B) / 2
            for x, y in ((A, m), (m, B)): s.cara(p(x, R + e, z0), p(y, R + e, z0), p(y, R + e, z1), p(x, R + e, z1), MURO, .7); s.cara(p(y, R - g - e, z0), p(x, R - g - e, z0), p(x, R - g - e, z1), p(y, R - g - e, z1), MURO, .7); s.cara(p(x, R + e, z1), p(y, R + e, z1), p(y, R - g - e, z1), p(x, R - g - e, z1), MURO, .7)
            s.cara(p(A, R - g - e, z0), p(A, R + e, z0), p(A, R + e, z1), p(A, R - g - e, z1), MURO, .7); s.cara(p(B, R + e, z0), p(B, R - g - e, z0), p(B, R - g - e, z1), p(B, R + e, z1), MURO, .7)
s = Pieza(); w, h = 4.6, 7.4; s.cara((-w, -1.75, -2), (w, -1.75, -2), (w, -1.1, 2.2), (-w, -1.1, 2.2), MURO, .6); s.bloque((-w, -1.1, 2.0), (w, 1.1, h), MURO, .6, 'bdi'); s.cara((w, 1.1, -2), (-w, 1.1, -2), (-w, 1.1, 2.2), (w, 1.1, 2.2), MURO, .8); s.bloque((-w, -1.22, 2.1), (w, -1.0, 2.35), MURO, 1.2, 'bdit'); s.bloque((-w, -1.36, h - .45), (w, 1.2, h), MURO, .8, 'di'); almenas(s, -w, w, -1.36, -.92, h)
for x in (-2.6, 2.6): s.bloque((x - .55, -2.0, -2), (x + .55, -1.0, 4.2), MURO, .7, 'b'); s.cara((x - .55, -2.0, 4.2), (x + .55, -2.0, 4.2), (x + .55, -1.05, 5.1), (x - .55, -1.05, 5.1), MURO, 1); s.cara((x + .55, -2.0, 4.2), (x + .55, -1.05, 4.2), (x + .55, -1.05, 5.1), (x + .55, -1.05, 5.1), MURO, 1); s.cara((x - .55, -1.05, 4.2), (x - .55, -2.0, 4.2), (x - .55, -1.05, 5.1), (x - .55, -1.05, 5.1), MURO, 1)
s.hueco('reja', (0, -1.1, 4.1), *F, .72); s.tuerce = 0; s.cierra('muralla', vida=1.05)
s = Pieza(); r, h = 2.5, 10.6; s.torno([(r + .75, -2), (r + .55, .4), (r + .12, 2.3), (r + .16, 2.5), (r, 2.6), (r, 4.2), (r, 6.2), (r + .10, 6.25), (r + .10, 6.5), (r, 6.55), (r, 7.8), (r, h - 1.5)], (0, 0, 0), MURO, 32); redonda(s, r, h)
s.hueco('reja', (0, -r - .02, 3.4), *F, .72); s.hueco('arco', (0, -r - .02, 7.0), *F, .8); s.hueco('reja', (r + .02, 0, 3.6), *D, .7); s.hueco('reja', (-r - .02, 0, 3.6), *I, .7); s.tuerce = 0; s.cierra('baluarte', vida=1.05)
# la casa de la puerta: por debajo se pasa (6 m de ancho y 7 de alto), y por encima corre el adarve
s = Pieza(); w, a, h = 5.2, 3.7, 9.6
for l in (-1, 1): x, y = sorted((l * a, l * w)); s.bloque((x, .1, -2), (y, 3.4, 7.3), MURO, .7, 'ba')
s.bloque((-w, .1, 7.3), (w, 3.4, h), MURO, .6, ''); s.bloque((-w - .1, -.45, h - .5), (w + .1, 3.6, h), MURO, .8, '')
for i in range(9): x = -w + .5 + i * (2 * w - 1) / 8; s.bloque((x - .16, -.38, h - 1.05), (x + .16, .2, h - .5), MURO, 1, 'a')
almenas(s, -w - .1, w + .1, -.45, 0, h); almenas(s, -w - .1, w + .1, 3.2, 3.6, h); s.estampa('escudo', (0, .1, 7.75), *F, .62); s.tuerce = 0; s.cierra('porton', vida=.9)
# el faro, caído de lado
s = Pieza(); LF = 22; pr = [(2.75 - 1.0 * i / 22, i) for i in range(23)]; s.torno(pr, (0, 0, 0), CAL, 28, rojo=lambda z: 1 if int(z / 3.15) % 2 else 0); s.torno([(3.1, -.4), (3.1, .5), (2.75, .8)], (0, 0, 0), MURO, 28); s.torno([(1.75, LF - .3), (2.5, LF), (2.55, LF + .22), (0, LF + .24)], (0, 0, 0), MURO, 28)
s.torno([(0, 0), (2.75, -.35)][::-1], (0, 0, 0), MURO, 28)
s.torno([(1.25, LF + .2), (1.25, LF + .8), (1.18, LF + .8)], (0, 0, 0), MURO, 20); s.torno([(1.15, LF + 2.5), (1.35, LF + 2.5), (1.35, LF + 2.66), (1.0, LF + 2.66)], (0, 0, 0), MURO, 20)
for i in range(10):  # los cristales de la linterna: cada uno, media ventana de arco
    a, b = i / 10 * math.tau, (i + 1) / 10 * math.tau; q = 1.16; s.cara((q * math.cos(a), q * math.sin(a), LF + .8), (q * math.cos(b), q * math.sin(b), LF + .8), (q * math.cos(b), q * math.sin(b), LF + 2.55), (q * math.cos(a), q * math.sin(a), LF + 2.55), HOJA, 9, uv=(501 / 2000, 730 / 1333.33, 576 / 2000, 876 / 1333.33), vida=0)
for i in range(16): a = i / 16 * math.tau; b = (i + 1) / 16 * math.tau; q = 2.42; s.cara((q * math.cos(a), q * math.sin(a), LF + .22), (q * math.cos(b), q * math.sin(b), LF + .22), (q * math.cos(b), q * math.sin(b), LF + 1.15), (q * math.cos(a), q * math.sin(a), LF + 1.15), HOJA, 9, uv=(782 / 2000, 1035 / 1333.33, 890 / 2000, 1198 / 1333.33), vida=0)
s.torno([(1.75, LF + 2.6), (1.2, LF + 3.3), (.45, LF + 3.9), (.12, LF + 4.1), (.12, LF + 4.8), (0, LF + 4.85)], (0, 0, 0), CAL, 20, rojo=lambda z: 1); s.hueco('roja', (0, -2.80, .4), *F, 1.0, fondo=.2)
for z in (6.6, 11.4, 16.2): r = 2.75 - z / 22; s.hueco('redonda', (0, -r - .02, z), *F, .72, fondo=.18)
a = math.radians(74); Rg = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]]); b = math.radians(-24); Rx = np.array([[1, 0, 0], [0, math.cos(b), -math.sin(b)], [0, math.sin(b), math.cos(b)]]); s.tuerce = .03; s.cierra('faro', gira=(Rg @ np.array([[math.cos(-.25), -math.sin(-.25), 0], [math.sin(-.25), math.cos(-.25), 0], [0, 0, 1]]), V(-11, 0, 1.4)), vida=1.05)
G.escribe(SAL, 'ciudad')
