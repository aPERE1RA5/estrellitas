"""Muñecos guía para que Gemini dibuje bien las secuencias: la pierna cercana, amarilla; la lejana, azul.
Uso: python3 guias-pasos.py <carpeta de salida>"""
import sys, math, os
from PIL import Image, ImageDraw
AM, AZ, GR, GL = (245, 190, 20), (40, 110, 225), (120, 120, 120), (185, 185, 185)
def sal(p, a, l, d): r = math.radians(a); return (p[0] + d * math.sin(r) * l, p[1] + math.cos(r) * l)
def pal(g, a, b, w, c):
    g.line([a, b], fill='black', width=w + 10); g.line([a, b], fill=c, width=w)
    for p in (a, b):
        r = w / 2; g.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=c)
def pierna(g, cad, m, d, k, c):
    mus, fle, pie = m; ro = sal(cad, mus, 105 * k, d); to = sal(ro, mus - fle, 105 * k, d); pu = sal(to, 90 + pie, 52 * k, d)
    pal(g, cad, ro, 34, c); pal(g, ro, to, 30, c); pal(g, to, pu, 26, c); return max(to[1], pu[1]) + 13
def mono(g, cx, suelo, p, d):
    """p = (inclinación del cuerpo, altura del salto, pierna cercana, pierna lejana, brazo cercano, brazo lejano); pierna = (muslo, rodilla, punta del pie: + arriba)."""
    inc, alto, ce, le, bc, bl = p; nada = ImageDraw.Draw(Image.new('RGB', (4, 4))); k = 1.05
    cy = suelo - alto - max(pierna(nada, (cx, 0), m, d, k, AM) for m in (ce, le)); cad = (cx, cy); cue = sal(cad, 180 - inc, 170, d); hom = sal(cad, 180 - inc, 150, d)
    def brazo(b, c): co = sal(hom, b[0], 75, d); pal(g, hom, co, 24, c); pal(g, co, sal(co, b[0] + b[1], 75, d), 22, c)
    brazo(bl, GL); pierna(g, cad, le, d, k, AZ); pal(g, cad, cue, 74, GR); pierna(g, cad, ce, d, k, AM); brazo(bc, (150, 150, 150))
    ca = sal(cue, 180 - inc, 78, d); g.ellipse([ca[0] - 66, ca[1] - 66, ca[0] + 66, ca[1] + 66], fill=GR, outline='black', width=5)
    na = (ca[0] + d * 66, ca[1] + 8); g.polygon([(na[0] - d * 6, na[1] - 16), (na[0] + d * 26, na[1]), (na[0] - d * 6, na[1] + 14)], fill=GR, outline='black')
def cambia(p): inc, al, a, b, x, y = p; return (inc, al, b, a, y, x)
def hoja(nombre, poses, d=1, dibuja=mono, aire=1, raya=1):
    C, W, H = 800 * aire, round(2400 * aire), round(1600 * aire); im = Image.new('RGB', (W, H), 'white'); g = ImageDraw.Draw(im)
    for i, p in enumerate(poses):
        cx, su = (i % 3) * C + C / 2, (i // 3) * C + C * 0.91
        if raya: g.line([cx - 300, su, cx + 300, su], fill=(205, 205, 205), width=5)
        dibuja(g, cx, su, p, d)
    if aire != 1: im = im.resize((2400, 1600), 3)
    im.save(os.path.join(sys.argv[1], nombre), quality=93)
def seis(a, b, c): return [a, b, c, cambia(a), cambia(b), cambia(c)]
CESTA = (15, 75)  # el brazo de la cesta no se balancea
def con_cesta(l): return [(p[0], p[1], p[2], p[3], CESTA, p[5]) for p in l]
anda = seis((4, 0, (27, 6, 22), (-20, 14, -38), (-28, 12), (26, 14)), (7, 0, (20, 30, 0), (-14, 58, -62), (-18, 12), (18, 14)), (3, 0, (0, 2, 0), (20, 72, -28), (0, 12), (2, 14)))
punt = seis((22, 0, (38, 34, -30), (-14, 26, -52), (-20, 60), (20, 60)), (28, 0, (34, 62, -34), (-6, 80, -60), (-10, 60), (12, 60)), (20, 0, (12, 30, -36), (40, 98, -30), (0, 60), (0, 60)))
acec = seis((30, 0, (36, 10, 16), (-22, 20, -40), (40, 80), (50, 80)), (36, 0, (34, 52, 0), (-12, 60, -58), (40, 80), (50, 80)), (28, 0, (8, 20, 0), (52, 92, -14), (40, 80), (50, 80)))
corre = seis((14, 0, (30, 14, 10), (-30, 62, -50), (-46, 90), (40, 90)), (18, 0, (22, 46, 0), (-8, 100, -50), (-30, 90), (28, 90)), (12, 46, (-32, 34, -46), (56, 78, -8), (34, 90), (-38, 90)))
pesa = seis((-10, 0, (22, 10, 14), (-16, 18, -34), (24, 62), (24, 62)), (2, 0, (30, 58, 0), (-2, 62, -50), (24, 62), (24, 62)), (-6, 0, (4, 16, 0), (10, 40, -16), (24, 62), (24, 62)))
puente = [(8, 0, (26, 6, -26), (-6, 10, 0), CESTA, (72, 10)), (8, 0, (-6, 10, 0), (26, 6, -26), CESTA, (60, 10)), (-16, 0, (24, 20, 10), (-14, 10, -6), CESTA, (96, 0)),
          (22, 34, (54, 74, -6), (-38, 42, -48), CESTA, (-40, 80)), (22, 34, (-38, 42, -48), (54, 74, -6), CESTA, (44, 80)), (10, 130, (72, 16, 6), (-62, 24, -40), CESTA, (70, 10))]
def lobo(g, cx, suelo, p, d):
    """p = (altura, giro del lomo, arco, [delantera cercana, delantera lejana, trasera cercana, trasera lejana]); pata = (ángulo, codo o rodilla)."""
    alto, giro, arco, pt = p; k = math.radians(giro); L = 175 - arco * 0.9; y = suelo - alto - 22
    ho, ca = (cx + d * L * math.cos(k), y - L * math.sin(k)), (cx - d * L * math.cos(k), y + L * math.sin(k)); me = (cx, y - arco)
    def pata(o, q, c, de): co = sal(o, q[0], 88, d); ma = sal(co, q[0] + (q[1] if de else -q[1]), 92, d); pal(g, o, co, 32, c); pal(g, co, ma, 26, c); pal(g, ma, sal(ma, 90 if abs(q[0]) < 45 else q[0], 26, d), 22, c)
    pata(ho, pt[1], AZ, 1); pata(ca, pt[3], AZ, 0)
    pal(g, ca, sal(ca, -78, 170, d), 30, GR); pal(g, ca, me, 92, GR); pal(g, me, ho, 100, GR); cu = (ho[0] + d * 95, ho[1] - 60); pal(g, ho, cu, 62, GR); pal(g, cu, (cu[0] + d * 105, cu[1] + 26), 40, GR)
    g.polygon([(cu[0] - d * 24, cu[1] - 24), (cu[0] - d * 20, cu[1] - 86), (cu[0] + d * 18, cu[1] - 30)], fill=GR, outline='black'); pata(ca, pt[2], AM, 0); pata(ho, pt[0], AM, 1)
galope = [(250, 4, -10, [(68, 8), (54, 10), (-66, -8), (-52, -6)]), (195, -10, 0, [(12, 0), (34, 0), (-48, 40), (-30, 60)]), (190, -8, 45, [(-34, 0), (-14, 0), (18, 40), (34, 40)]),
          (235, 0, 75, [(-58, 20), (-42, 10), (58, 10), (42, 20)]), (195, 8, 40, [(16, 60), (34, 70), (28, 20), (8, 8)]), (190, 14, 0, [(48, 30), (62, 24), (-22, 0), (-38, 6)])]
def vuelto(giro, picado=.3, cesta=1):
    """El mismo muñeco, girado para alejarse por el camino: 0 = de perfil, 90 = de espaldas del todo. `s` es su derecha (la pierna amarilla y la cesta)."""
    co, se = math.cos(math.radians(giro)), math.sin(math.radians(giro))
    def dibuja(g, cx, suelo, p, d):
        inc, alto, ce, le, bc, bl = p; k = 1.05; f = lambda q, a, l: (q[0] + math.sin(math.radians(a)) * l, q[1] + math.cos(math.radians(a)) * l, q[2])
        def pata(q, m): r = f(q, m[0], 105 * k); to = f(r, m[0] - m[1], 105 * k); return [q, r, to, f(to, 90 + m[2], 52 * k)]
        baja = max(max(pata((0, 0, 0), m)[j][1] for j in (2, 3)) for m in (ce, le)); y = suelo - 24 - baja; c = (0, y, 0); cu = f(c, 180 - inc, 170); ho = f(c, 180 - inc, 150); ca = f(cu, 180 - inc, 78)
        hon = lambda q: q[0] * se - q[2] * co; P = lambda q: (cx + q[0] * co + q[2] * se, q[1] - hon(q) * picado); L = []
        def tramo(a, b, w, col): L.append(((hon(a) + hon(b)) / 2, lambda: pal(g, P(a), P(b), w, col)))
        for m, s, col in ((le, -34, AZ), (ce, 34, AM)):
            q = pata((0, y, s), m)
            for j, w in ((0, 34), (1, 30), (2, 26)): tramo(q[j], q[j + 1], w, col)
        L.append((0, lambda: g.polygon([P((c[0], c[1], -34)), P((c[0], c[1], 34)), P((cu[0], cu[1], 52)), P((cu[0], cu[1], -52))], fill=GR, outline='black'))); tramo(c, cu, 74, GR)
        for b, s, col in ((bl, -62, GL), (bc, 62, (150, 150, 150))):
            a0 = (ho[0], ho[1], s); a1 = f(a0, b[0], 75); a2 = f(a1, b[0] + b[1], 75); tramo(a0, a1, 24, col); tramo(a1, a2, 22, col)
            if s > 0 and cesta: # la cesta, colgada del codo
                ce_ = P((a1[0] + 38, a1[1] + 62, s + 12)); L.append((hon((a1[0] + 38, 0, s + 12)) - 20, lambda: (g.arc([ce_[0] - 40, ce_[1] - 78, ce_[0] + 40, ce_[1] + 30], 180, 360, fill=(120, 75, 30), width=8), g.ellipse([ce_[0] - 52, ce_[1] - 30, ce_[0] + 52, ce_[1] + 38], fill=(190, 130, 70), outline='black', width=4))))
        z = P(ca); na = P((ca[0] + 66, ca[1] + 8, 0)); n2 = P((ca[0] + 92, ca[1] + 12, 0)); L.append((hon((ca[0] + 66, 0, 0)), lambda: g.line([na, n2], fill='black', width=20))); L.append((hon(ca) + .1, lambda: g.ellipse([z[0] - 66, z[1] - 66, z[0] + 66, z[1] + 66], fill=GR, outline='black', width=5)))
        for _, h in sorted(L, key=lambda q: -q[0]): h()
    return dibuja
def cisne(g, cx, suelo, p, d):
    """p = ángulo de las alas (90 = arriba del todo, -90 = abajo)."""
    y = suelo - 270; W = lambda r, l: (cx - 20 + math.cos(math.radians(100 - r * .25)) * 60 - l * .35 * abs(math.cos(math.radians(r))), y - math.sin(math.radians(r)) * l)
    def ala(dx, dy, c, l): q = W(p, l); g.polygon([(cx - 95 + dx, y + dy), (cx + 75 + dx, y - 5 + dy), (q[0] + 45 + dx, q[1] + dy), (q[0] - 45 + dx, q[1] + 18 + dy)], fill=c, outline='black')
    ala(35, -22, AZ, 210); g.polygon([(cx - 120, y - 20), (cx - 210, y - 25), (cx - 200, y + 20), (cx - 110, y + 40)], fill=GR, outline='black')
    pal(g, (cx + 90, y), (cx + 250, y - 50), 34, GR); g.ellipse([cx - 150, y - 55, cx + 130, y + 60], fill=GR, outline='black', width=5); g.ellipse([cx + 225, y - 85, cx + 290, y - 25], fill=GR, outline='black', width=5)
    g.polygon([(cx + 285, y - 66), (cx + 335, y - 48), (cx + 283, y - 40)], fill=GR, outline='black'); ala(0, 0, AM, 240)
os.makedirs(sys.argv[1], exist_ok=True)
if sys.argv[2:] == ['libre']:  # sin cesta (Hansel y Gretel) y el vuelo del cisne
    hoja('E-guia-andar.jpg', anda); hoja('F-guia-se-aleja.jpg', anda, 1, vuelto(50, cesta=0), 1, 0); hoja('G-guia-correr.jpg', corre)
    hoja('H-guia-puntillas.jpg', punt); hoja('I-guia-acecho.jpg', acec); hoja('J-guia-cisne.jpg', [78, 38, 4, -34, -66, -12], 1, cisne, 1, 0); sys.exit()
hoja('I-guia-andar.jpg', con_cesta(anda)); hoja('J-guia-galope.jpg', galope, 1, lobo, 1.25); hoja('K-guia-puente.jpg', puente); hoja('L-guia-puntillas.jpg', con_cesta(punt))
hoja('M-guia-acecho.jpg', acec); hoja('N-guia-correr.jpg', corre); hoja('O-guia-pesado.jpg', pesa, -1)
hoja('P-guia-se-aleja.jpg', con_cesta(anda), 1, vuelto(50), 1, 0); hoja('Q-guia-de-espaldas.jpg', con_cesta(anda), 1, vuelto(90, .42), 1, 0)
