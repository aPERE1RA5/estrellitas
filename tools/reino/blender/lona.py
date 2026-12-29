"""La pintura del traje de buzo, como en la hoja AJ-55: lona crema con pliegues y su línea de tinta, costuras cruzadas, remiendos granates cosidos, cuero, plomo y latón.
La usan mar.py (ella de pie) y manta.py (ella montada en Luna). `P` = el punto en 3D de cada punto de la textura."""
import numpy as np
su = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); mz = lambda A, B, k: np.asarray(A, float) * (1 - k[..., None]) + np.asarray(B, float) * k[..., None]
def nubes(P, e, sem=0):
    """Ruido suave en 3D, de -1 a 1; `e` = cuántas por metro en cada eje."""
    r = np.random.RandomState(sem).rand(24, 24, 24); Q = np.asarray(P, float) * np.asarray(e, float) + 700.; I = np.floor(Q).astype(int); f = Q - I; f = f * f * (3 - 2 * f); s = 0
    for i in (0, 1):
        for j in (0, 1):
            for k in (0, 1): s = s + r[(I[..., 0] + i) % 24, (I[..., 1] + j) % 24, (I[..., 2] + k) % 24] * np.abs(1 - i - f[..., 0]) * np.abs(1 - j - f[..., 1]) * np.abs(1 - k - f[..., 2])
    return s * 2 - 1
def pliegue(P, eje):
    """Cuánto sobresale la tela (-1 a 1) y dónde se hunde. `eje` = 2 si está de pie, 1 si va tumbada: los pliegues cruzan el cuerpo."""
    e = [9., 9., 9.]; e[eje] = 27.; Q = np.asarray(P, float) + .018 * np.stack([nubes(P, 11, k) for k in (1, 2, 3)], -1); return nubes(Q, e, 4)
def lona(P, eje, prieta):
    n = pliegue(P, eje); f = nubes(P, 5.5, 7); m = .35 + .65 * prieta; c = np.ones(n.shape + (3,)) * [.93, .87, .71]; c = mz(c, [.74, .62, .43], su(.10, -.45, n) * m * .85); c = mz(c, [.98, .95, .84], su(.15, .6, n) * .8); c = mz(c, [.80, .71, .53], su(.05, .5, f) * .45); c *= (1 + .05 * nubes(P, 60, 9) + .04 * nubes(P, 190, 10))[..., None]
    tin = np.exp(-((n + .30) / .045) ** 2) * su(.35, .7, m) * su(-.05, .25, nubes(P, 7, 12)); return mz(c, [.30, .21, .13], np.clip(tin, 0, 1) * .75)
def cose(c, d, a, donde=True, paso=.021, largo=.0085):
    """Una costura: la línea y sus puntadas cruzadas. `d` = distancia a ella, `a` = por dónde va."""
    c[(np.abs(d) < .0016) & donde] = [.36, .25, .15]; c[(np.abs(d) < largo) & (np.abs((a / paso) % 1 - .5) < .085) & donde] = [.25, .16, .10]
def parche(c, P, u, v, l, donde, inc=.15):
    u, v = u + inc * v, v - inc * u; q = (np.abs(u) < l) & (np.abs(v) < l * 1.12) & donde; g = nubes(P, 26, 14); c[q] = (np.array([.56, .20, .27]) * (1 + .30 * g + .10 * nubes(P, 120, 15))[..., None])[q]; b = np.maximum(np.abs(u) / l, np.abs(v) / l / 1.12); c[(np.abs(b - 1) < .055) & donde] = [.22, .09, .12]
    for d, a in ((np.abs(u) - l, v), (np.abs(v) - l * 1.12, u)): c[(np.abs(d) < .0075) & (np.abs((a / .017) % 1 - .5) < .10) & (b < 1.35) & donde] = [.17, .10, .08]
def tono(P, col, osc, sem, claro=None):
    g = nubes(P, 13, sem) * .6 + nubes(P, 34, sem + 1) * .4; c = mz(np.ones(g.shape + (3,)) * col, osc, su(.05, .5, g) * .75); c = mz(c, claro if claro is not None else np.minimum(np.array(col) * 1.3, 1), su(.0, -.5, g) * .7); return c * (1 + .06 * nubes(P, 120, sem + 2))[..., None]
guante = lambda P: tono(P, [.60, .45, .30], [.40, .28, .18], 20)
cuero = lambda P: tono(P, [.55, .29, .16], [.33, .16, .09], 24)
plomo = lambda P: tono(P, [.45, .49, .55], [.28, .31, .37], 28, [.66, .69, .72])
suela = lambda P: tono(P, [.34, .37, .43], [.20, .22, .27], 32)
def laton(P): c = tono(P, [.84, .62, .24], [.55, .37, .13], 36, [.98, .84, .48]); return mz(c, [.40, .62, .54], su(.30, .55, nubes(P, 17, 40)) * .8)
