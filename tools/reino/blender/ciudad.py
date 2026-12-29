"""La ciudad sumergida del Mar Profundo: casas, torre, ruina, arco, fuente y el faro caído, con los materiales de Gemini (materiales.py).
Uso: <python con bpy> tools/reino/blender/ciudad.py <carpeta de salida>   →  ciudad.bin y ciudad.json. Luego: node tools/reino/aprieta.mjs ciudad
Metros: x derecha, y hacia dentro (la fachada mira a -y), z arriba. Cada trozo lleva su material (color.r · 10): 0 sillares, 1 cal, 2 tejas, 3 losas, 4 roca con coral, 5 la hoja de puertas y ventanas.
uv = metros / 32 (en la hoja, de 0 a 1). color.g = cuánta vida le ha crecido encima; color.b = pintado de rojo; color.a = 1 en lo que se mece."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from piezas import *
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
