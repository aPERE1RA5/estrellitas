# Saca de un movimiento grabado (BVH) un paso completo que se repite sin salto, en curvas pequeñas, para los personajes del Reino.
# Grabaciones: base de movimientos de Carnegie Mellon (mocap.cs.cmu.edu, uso libre también en proyectos comerciales), pasada a BVH por B. Hahne.
# Uso: python3 -I movimiento.py <carpeta de .bvh> <salida.json>. Medidas en largos de pierna; ángulos en radianes; todo desde el personaje:
# x = su izquierda (la derecha de la lámina, porque viene de cara), y = arriba, z = hacia delante.
import sys, json, numpy as np
N = 48
PASOS = { # nombre: archivo, primer y último fotograma del ciclo, ¿espejo?, segundos que dura aquí (él pesa más que quien se grabó)
    'pesado': ('17_08', 1091, 1291, 0, 1.75), 'cojo': ('91_25', 2698, 2859, None, 1.70), 'chulo': ('91_33', 1863, 2069, 0, 1.95)}

def lee(f):
    L = open(f).read().split('\n'); J = []; pila = []; i = 0
    while not L[i].startswith('MOTION'):
        w = L[i].split()
        if w and w[0] in ('ROOT', 'JOINT', 'End'): J.append(dict(n=w[1] if w[0] != 'End' else J[pila[-1]]['n'] + '_fin', p=pila[-1] if pila else -1, c=[]))
        elif w and w[0] == '{': pila.append(len(J) - 1)
        elif w and w[0] == '}': pila.pop()
        elif w and w[0] == 'OFFSET': J[-1]['o'] = np.array(list(map(float, w[1:])))
        elif w and w[0] == 'CHANNELS': J[-1]['c'] = w[2:]
        i += 1
    n = int(L[i + 1].split()[1]); M = np.array([list(map(float, l.split())) for l in L[i + 3:i + 3 + n]]); G, P, k = [], [], 0
    for j in J:
        R = np.tile(np.eye(3), (n, 1, 1)); t = np.tile(j['o'], (n, 1))
        for c in j['c']:
            v = M[:, k]; k += 1; a = 'XYZ'.index(c[0])
            if 'position' in c: t[:, a] = v if j['p'] < 0 else j['o'][a]
            else:
                r = np.radians(v); A = np.tile(np.eye(3), (n, 1, 1)); b, d = (a + 1) % 3, (a + 2) % 3
                A[:, b, b] = A[:, d, d] = np.cos(r); A[:, b, d] = -np.sin(r); A[:, d, b] = np.sin(r); R = R @ A
        if j['p'] < 0: G.append(R); P.append(t)
        else: G.append(G[j['p']] @ R); P.append(P[j['p']] + np.einsum('nij,nj->ni', G[j['p']], t))
    I = {j['n']: i for i, j in enumerate(J)}; return (lambda q: P[I[q]]), (lambda q: G[I[q]]), (lambda q: J[I[q]]['o'])

u = lambda v: v / np.linalg.norm(v, axis=-1, keepdims=True)
def base(f): f = u(np.array([f[0], 0, f[2]])); return np.stack([np.cross([0, 1, 0], f), [0, 1, 0], f], 1)  # izquierda, arriba, delante
def cierra(c): # quita la pequeña diferencia entre el final y el principio, y lo reparte en N muestras
    c = np.asarray(c, float); n = len(c) - 1; c = c - (c[-1] - c[0]) * (np.arange(n + 1) / n - .5)
    F = np.fft.rfft(c[:-1]); F[9:] = 0; c = np.fft.irfft(F, n); return np.interp(np.arange(N) / N * n, np.arange(n + 1), np.r_[c, c[0]])

def paso(carpeta, arch, i, j, espejo, seg):
    P, G, O = lee(f'{carpeta}/{arch}.bvh'); q = slice(i, j + 1); H = P('Hips'); piso = min(P(l + 'ToeBase')[q, 1].min() for l in ('Left', 'Right'))
    C = base(H[j] - H[i]); lat = P('LeftUpLeg')[0] - P('RightUpLeg')[0]; C0 = base(np.cross(lat, [0, 1, 0]))
    pierna = np.linalg.norm(O('LeftLeg')) + np.linalg.norm(O('LeftFoot')); D = lambda n: np.einsum('ji,njk,lk,lm->nim', C, G(n)[q], G(n)[0], C0)
    tt = np.linspace(0, 1, j - i + 1); largo = np.linalg.norm((H[j] - H[i])[[0, 2]]); r = {}
    centro = H[i] + np.outer(tt, H[j] - H[i]); centro[:, 1] = piso; loc = lambda p: (p[q] - centro) @ C / pierna
    ang = lambda M: dict(gira=np.arctan2(M[:, 0, 2], M[:, 2, 2]), ladea=np.arctan2(M[:, 0, 1], M[:, 1, 1]), baja=np.arctan2(M[:, 2, 1], M[:, 1, 1]))
    h = loc((P('LeftUpLeg') + P('RightUpLeg')) / 2); r['cadera'] = dict(x=h[:, 0] - h[:, 0].mean(), y=h[:, 1], z=h[:, 2] - h[:, 2].mean(), **ang(D('Hips')))
    T = D('Spine1'); r['pecho'] = ang(T); r['cabeza'] = ang(np.einsum('nji,njk->nik', T, D('Head')))
    for l, s in (('Left', 1), ('Right', -1)):
        d = lambda n, h_: np.einsum('nji,nj->ni', T, u((P(h_)[q] - P(n)[q]) @ C)); a, b = d(l + 'Arm', l + 'ForeArm'), d(l + 'ForeArm', l + 'Hand')
        r['brazo' + l[0]] = dict(ade=np.arctan2(a[:, 2], -a[:, 1]), lado=np.arctan2(s * a[:, 0], -a[:, 1]), codo=np.arccos(np.clip((a * b).sum(1), -1, 1)))
        t, F = loc(P(l + 'Foot')), D(l + 'Foot'); r['pie' + l[0]] = dict(x=t[:, 0] - h[:, 0].mean(), y=t[:, 1], z=t[:, 2] - h[:, 2].mean(), baja=np.arcsin(np.clip(-F[:, 1, 2], -1, 1)))
    r = {k: {c: cierra(v) for c, v in d.items()} for k, d in r.items()}
    for k in ('cadera', 'pecho', 'cabeza'):
        for c in ('gira', 'ladea', 'baja'): r[k][c] -= r[k][c].mean() * (.5 if (k, c) == ('pecho', 'baja') else 1)
    for k in 'LR': b = r['brazo' + k]; b['ade'] -= b['ade'].mean(); b['codo'] -= b['codo'].min(); f = r['pie' + k]; f['y'] -= np.percentile(f['y'], 12)
    alto = {k: np.ptp(r['pie' + k]['y']) for k in 'LR'}
    if espejo is None: espejo = alto['R'] < alto['L'] # el que cojea arrastra la pierna del lado del ancla (su izquierda)
    if espejo:
        for a in ('brazo', 'pie'): r[a + 'L'], r[a + 'R'] = r[a + 'R'], r[a + 'L']
        for k in ('cadera', 'pecho', 'cabeza', 'pieL', 'pieR'):
            for c in ('x', 'gira', 'ladea'):
                if c in r[k]: r[k][c] = -r[k][c]
    v = largo / pierna
    for k in 'LR': # apoyado: quieto en el suelo (la velocidad en el mundo, casi cero)
        f = r['pie' + k]; vz = (np.roll(f['z'], -1) - np.roll(f['z'], 1)) * N / 2 + v; vy = (np.roll(f['y'], -1) - np.roll(f['y'], 1)) * N / 2
        m = (np.abs(vz) < v * .55) & (np.abs(vy) < v * .5); m = max(((s, n) for s in range(N) for n in range(N) if all(m[(s + g) % N] for g in range(n + 1))), key=lambda x: x[1]); f['apoya'] = [m[0], m[1]]
    print(arch, 'avanza %.2f piernas, dura %.2f s (grabado %.2f)' % (v, seg, (j - i) / 120), 'alto pies', {k: round(a, 2) for k, a in alto.items()}, 'espejo', espejo, 'apoyos', r['pieL']['apoya'], r['pieR']['apoya'], 'cadera %.2f-%.2f' % (r['cadera']['y'].min(), r['cadera']['y'].max()), 'x pies %.2f %.2f' % (r['pieL']['x'].mean(), r['pieR']['x'].mean()))
    return dict(avanza=round(v, 4), seg=seg, **{k: {c: [round(float(x), 4) for x in v_] if c != 'apoya' else v_ for c, v_ in d.items()} for k, d in r.items()})

if __name__ == '__main__':
    R = {k: paso(sys.argv[1], *a) for k, a in PASOS.items()}; json.dump(R, open(sys.argv[2], 'w'), separators=(',', ':')); print({k: {p: {c: (round(min(v), 2), round(max(v), 2)) for c, v in d.items() if c != 'apoya'} for p, d in m.items() if isinstance(d, dict)} for k, m in R.items()})
