"""Los dibujos del castillo de las Nubes (7B; orden AS, tandas 1 y 5 a 9). Uso: python3 tools/reino/castillo.py <hojas> <dibujos/castillo> <carpeta privada de ella>
Lo de ella (AS-39, 40, 47, 48 y 49) solo se guarda en la carpeta privada. Comparte las herramientas de nubes.py."""
import os, sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'nubes.py')).read().split('# --- El farol gigante')[0])
def calados(z, im, minimo=30, lim=251):
    """Los huequitos de papel puro que quedan entre los mechones (el blanco de los ojos nunca es tan blanco)."""
    c = (im.min(2) > lim).astype(U); _, g, st, _ = cv2.connectedComponentsWithStats(c, connectivity=4); f = np.isin(g, [i for i in range(1, len(st)) if st[i, 4] > minimo]); z[..., 3] *= cv2.GaussianBlur(1 - cv2.dilate(f.astype(U), np.ones((5, 5), U)).astype(np.float32), (0, 0), .8); return z
def trozos(n, nombres, c, r, h, lim=238, hueco=150, salva=(), d=None, q=80, arregla=None, fino=0):
    im = lee(n); b = int(im.shape[0] * .012); im[:b] = im[-b:] = 255; im[:, :b] = im[:, -b:] = 255
    z = recorta(im, lim, hueco, salva); z = calados(z, im, fino) if fino else z
    for i, m in enumerate(nombres):
        if not m: continue
        t = celda(z, i, c, r); t = arregla(m, t) if arregla else t
        if t is not None: guarda(m, alto(t, h[i] if isinstance(h, (list, tuple)) else h), q, d)
    return z
def sinsombra(t, parte=.16, sat=46, val=150):
    """Quita la sombra pintada bajo los pies: lo claro y sin color de la parte de abajo que toca el borde del dibujo."""
    h, w = t.shape[:2]; c = np.clip(t[..., :3], 0, 255).astype(U); H = cv2.cvtColor(c, cv2.COLOR_BGR2HSV); m = (H[..., 1] < sat) & (H[..., 2] > val) & (t[..., 3] > 20); m[:int(h * (1 - parte))] = 0
    m |= t[..., 3] <= 20; _, g, st, _ = cv2.connectedComponentsWithStats(m.astype(U), connectivity=4); bo = np.unique(np.r_[g[0], g[-1], g[:, 0], g[:, -1]]); f = np.isin(g, bo[bo > 0]); f[:int(h * (1 - parte))] = 0
    a = cv2.GaussianBlur(cv2.erode((~f).astype(U), np.ones((3, 3), U)).astype(np.float32), (0, 0), .8); k = np.ones(h); k[int(h * (1 - parte)):] = 0; t[..., 3] *= np.where(k[:, None] > 0, 1, a)
    v = t[..., 3] > 90; n_, g, st, _ = cv2.connectedComponentsWithStats(v.astype(U)); b = 1 + st[1:, 4].argmax(); t[..., 3] *= cv2.dilate(np.isin(g, [q for q in range(1, n_) if st[q, 4] > st[b, 4] * .004]).astype(U), np.ones((3, 3), U)); yy, xx = np.where(t[..., 3] > 30); return t[yy.min():yy.max() + 1, xx.min():xx.max() + 1]
def violeta(t, hasta=.24, desde=(95, 128), dy=0):
    """Los ojos de Penumbra, violetas: en la cabeza, lo azul pasa a violeta."""
    h = t.shape[0]; z = np.clip(t[int(dy * h):int(hasta * h), :, :3], 0, 255).astype(U); H = cv2.cvtColor(z, cv2.COLOR_BGR2HSV); m = (H[..., 0] > desde[0]) & (H[..., 0] < desde[1]) & (H[..., 1] > 45); H[..., 0][m] = 138; t[int(dy * h):int(hasta * h), :, :3] = cv2.cvtColor(H, cv2.COLOR_HSV2BGR); return t
def compon(t, u, x0, y0, peinado, po):
    """Parte el cuerpo `t` (sin cabeza) y la cabeza `u` (ya colocada). (x0, y0): el centro de la cara."""
    h, w = t.shape[:2]; yy, xx = np.mgrid[:h, :w]; gir = 0 if po == 'v' else -.16; Y = (yy - y0) + gir * (xx - x0); X = xx - x0; cue = 128  # hasta aquí llega la barbilla
    hsv = lambda z: cv2.cvtColor(np.clip(z[..., :3], 0, 255).astype(U), cv2.COLOR_BGR2HSV); cas = lambda H: (H[..., 0] > 5) & (H[..., 0] < 25) & (H[..., 1] > 66) & (H[..., 2] < 236); b_ = po == 'b'; hom = b_ & (X > 62) & (Y > 30)  # bailando, el hombro levantado entra en la zona de la cabeza
    H = hsv(t); pelo = cas(H) & (Y > cue - 40) & (((Y < 168) & (abs(X) > 78) & (abs(X) < 230)) | (b_ & (X < -70) & (X > -250) & (Y < 250) & (H[..., 2] < 205))); _, g, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(pelo.astype(U), cv2.MORPH_CLOSE, np.ones((5, 5), U))); pelo = np.isin(g, [q for q in range(1, len(st)) if st[q, 4] > 120])
    cab = (Y < cue) & (abs(X) < 250) & ((X < 150) | (Y < 60) | (not b_)); cab &= ~hom | (cas(H) & (X < 190)); t = t.copy(); t[..., 3] *= 1 - cv2.dilate(pelo.astype(U), np.ones((7, 7), U)); t[..., 3] *= 1 - cab
    Hu = hsv(u); k = (Y < cue + 3) & (abs(X) < 250) & ((X < 150) | (Y < 60) | (not b_)); k &= ~hom | (cas(Hu) & (X < 200)); k |= hom & (X > 92) & (X < 260) & (Y < cue + 30) & (((Hu[..., 0] < 20) & (Hu[..., 1] > 28) & (Hu[..., 1] < 120) & (Hu[..., 2] > 205)) | cas(Hu))
    if peinado == 1:
        piel = (Hu[..., 1] < 100) & (Hu[..., 2] > 222); L = np.where(X < 0, 158, 136 if b_ else 158); b = (abs(X) > L) & (abs(X) < 268) & (Y >= cue - 10) & (Y < (275 if b_ else 238)) & ~piel; b |= (abs(X) > 84) & (abs(X) < 225) & (Y >= cue - 10) & (Y < 200) & cas(Hu); b = cv2.morphologyEx((b & (u[..., 3] > 90)).astype(U), cv2.MORPH_CLOSE, np.ones((9, 9), U)); b = cv2.morphologyEx(b, cv2.MORPH_OPEN, np.ones((5, 5), U)); _, g, st, _ = cv2.connectedComponentsWithStats(b); k |= np.isin(g, [q for q in range(1, len(st)) if st[q, 4] > 1200])
    u = u.copy(); u[..., 3] *= cv2.GaussianBlur(k.astype(np.float32), (0, 0), 1); return t, u
if __name__ == '__main__':
    # --- Láminas
    for n, m, b in ((22, 'salon', 20), (23, 'letras', 20), (24, 'patio', 20), (25, 'formas', 20), (28, 'dormi', 20), ('29bis', 'foto', 0), (30, 'recuerdo', 0), (31, 'pasillo', 20), (32, 'lamparas', 20), ('32bis', 'rota', 20), (2, 'torre', 30), ('2bis', 'torre-n', 30), (42, 'dragoncielo', 20), (44, 'fuente', 20), (46, 'camerino', 20), (50, 'baile', 20), (54, 'mapa', 0), ('54bis', 'mapa-b', 0)): lamina(m, lee(n), b, 1280, 74)
    for n, m in ((40, 'ella-balcon'), ('40bis', 'ella-balcon-e')): z = lee(n); h, w = z.shape[:2]; b = int(w * .008); guarda(m, cv2.resize(z[b:h - b, b:w - b], (1280, 853), interpolation=cv2.INTER_AREA), 78, EL)
    # El espejo de cerca (para maquillarse): el trozo del centro, de la hoja grande
    z = lee(46); guarda('espejo', cv2.resize(z[70:1070, 490:1990], (1200, 800), interpolation=cv2.INTER_AREA), 78)
    # --- Remiendos: seis caras (sin los números)
    z = lee(7); h, w = z.shape[:2]; z = recorta(z, 238, 400, ((0, 0, 1, 1),)); mot = z[..., 3] > 60; _, g, st, _ = cv2.connectedComponentsWithStats(mot.astype(U)); z[..., 3] *= np.isin(g, [i for i in range(1, len(st)) if st[i, 4] > 20000])
    for i in range(6): guarda(f'rem-{i + 1}', alto(celda(z, i, 3, 2), 400), 80)
    # --- Objetos de las aulas
    trozos(26, ('libro-a', 'libro-v', 'libro-d', None, None, None, 'plato', 'piedra', 'bola-t', 'escoba', 'puerta-c', 'puerta-a'), 4, 3, [220, 220, 220, 0, 0, 0, 360, 200, 320, 420, 520, 520], 240, 300, ((0, 0, 1, .3),))
    z = lee(26); H_, W_ = z.shape[:2]; t = recorta(z, 246, 9e9); b, s_ = celda(t, 4, 4, 3, 1); y0, y1, x0, x1 = s_[0].start, s_[0].stop, s_[1].start, s_[1].stop; top = b[s_][..., 3] > 100; MED['baldosa'] = [x0, x1, y0, y1]
    # La baldosa viene en rombo: su cara de arriba se endereza
    w_ = x1 - x0; lz = (y1 - y0); yl = y0 + np.where(top[:, 3])[0].min() if top[:, 3].any() else y0 + lz // 2; xt = x0 + np.where(top[3])[0].mean(); P_ = np.float32([(x0, yl), (xt, y0), (x1, yl), (xt, y0 + 2 * (yl - y0))]); M = cv2.getPerspectiveTransform(P_, np.float32([(0, 256), (0, 0), (256, 0), (256, 256)])); guarda('baldosa', cv2.warpPerspective(z, M, (256, 256)), 82)
    trozos(27, [f'mu-{i}' for i in range(1, 7)], 3, 2, 420, 238, 250)
    # --- Penumbra, la Sombra, Tizón
    trozos(33, [f'pen-a{i}' for i in range(1, 9)], 4, 2, 440, 238, 200, fino=24)
    trozos(34, [f'pen-s{i}' for i in range(1, 7)], 3, 2, 420, 240, 200, arregla=lambda m, t: sinsombra(t, .12) if m in ('pen-s1', 'pen-s5') else t, fino=24)
    trozos(41, ['pen-c1', 'pen-c2', 'pen-c3'], 3, 1, 420, 240, 400, ((.12, .35, .22, .68), (.45, .35, .55, .68), (.78, .35, .88, .68)), fino=60)
    trozos(45, [f'pen-b{i}' for i in range(1, 9)], 4, 2, 440, 240, 200, ((0, 0, 1, .28), (0, .5, 1, .72)), arregla=lambda m, t: violeta(t, .22), fino=24)
    trozos(51, [f'pen-f{i}' for i in range(1, 7)], 3, 2, 440, 228, 150, ((0, 0, 1, .2), (0, .5, 1, .7)), arregla=lambda m, t: violeta(sinsombra(t, .14), .2))
    trozos(35, [f'tiz-{i}' for i in range(1, 9)], 4, 2, 300, 238, 150)
    z = lee(3).astype(np.float32); a = np.clip((246 - z.min(2)) / 90, 0, 1); guarda('sombra-g', alto(np.dstack([np.clip((z - 255 * (1 - a[..., None])) / np.maximum(a[..., None], .05), 0, 255), a * 255])[30:-30, 30:-30], 760), 80)
    z = lee(4).astype(np.float32); a = np.clip((246 - z.min(2)) / 90, 0, 1); cerr = cv2.morphologyEx((a > .6).astype(U), cv2.MORPH_CLOSE, np.ones((31, 31), U)); a = np.maximum(a, cv2.GaussianBlur((cv2.erode(cerr, np.ones((25, 25), U)) * (z.min(2) < 190)).astype(np.float32), (0, 0), 1)); t = np.dstack([np.clip((z - 255 * (1 - a[..., None])) / np.maximum(a[..., None], .05), 0, 255), a * 255]); guarda('sombra-b', alto(funde(t, 'ab', 120), 700), 80)
    for n, nn, c, r, h, qu in ((5, ('garra-1', 'garra-2', 'garra-3', 'garra-4'), 2, 2, 480, 1), (6, ('sm-1', 'sm-2', 'sm-3'), 3, 1, 520, 0)):
        z = lee(n).astype(np.float32); hh, ww = z.shape[:2]
        for i, m in enumerate(nn):
            x, y = i % c, i // c; t = z[int(y * hh / r):int((y + 1) * hh / r), int(x * ww / c):int((x + 1) * ww / c)]; a = np.clip((246 - t.min(2)) / 90, 0, 1); _, g, st, ce = cv2.connectedComponentsWithStats((a > .12).astype(U)); q = [k for k in range(1, len(st)) if st[k, 4] > 40 and not (qu and st[k, 3] < 90 and ce[k][1] < t.shape[0] * .25 and ce[k][0] < t.shape[1] * .32)]; a = a * np.isin(g, q)
            if m == 'garra-2': y8 = int(t.shape[0] * .78); dur = cv2.morphologyEx((a > .55).astype(U), cv2.MORPH_OPEN, np.ones((9, 9), U)); a[y8:] *= cv2.GaussianBlur(cv2.dilate(dur, np.ones((7, 7), U)).astype(np.float32), (0, 0), 2)[y8:]  # el polvo del suelo, fuera
            t = np.dstack([np.clip((t - 255 * (1 - a[..., None])) / np.maximum(a[..., None], .05), 0, 255), a * 255]); yy, xx = np.where(a > .2); guarda(m, alto(t[yy.min():yy.max() + 1, xx.min():xx.max() + 1], h), 80)
    # --- Lámparas: encendidas y apagadas en el mismo marco
    z = recorta(lee(36), 238, 400, ((.48, .16, .66, .5), (.48, .66, .66, 1))); h, w = z.shape[:2]
    for i in range(6):
        (a, s1), (b, s2) = celda(z, i, 6, 2, 1), celda(z, i + 6, 6, 2, 1); H_ = max(s1[0].stop - s1[0].start, s2[0].stop - s2[0].start); W_ = max(s1[1].stop - s1[1].start, s2[1].stop - s2[1].start)
        for m, t, q in ((f'lam-{i + 1}', a, s1), (f'lam-{i + 1}a', b, s2)): r = np.zeros((H_, W_, 4), np.float32); p = t[q]; x = (W_ - p.shape[1]) // 2; r[H_ - p.shape[0]:, x:x + p.shape[1]] = p; guarda(m, alto(r, 260), 80)
    # --- Paredes, alfombra y tejado, que se repiten
    z = lee(37); h, w = z.shape[:2]; m = z.min(2) > 244; fil, col = m.mean(1) > .9, m.mean(0) > .9
    def tira(v):
        r, i = [], 0
        while i < len(v):
            if not v[i]:
                j = i
                while j < len(v) and not v[j]: j += 1
                if j - i > 300: r.append((i + 8, j - 8))
                i = j
            i += 1
        return r
    F, C = tira(fil), tira(col); print('\n', F, C)
    for i, n in enumerate(('t-muro', 't-suelo', 't-teja', 't-fuera')):
        (y0, y1), (x0, x1) = F[i // 2], C[i % 2]; t = z[y0:y1, x0:x1].astype(np.float32); f = 50; k = np.linspace(0, 1, f)
        t[:f] = t[:f] * k[:, None, None] + t[-f:] * (1 - k[:, None, None]); t = t[:-f]; t[:, :f] = t[:, :f] * k[None, :, None] + t[:, -f:] * (1 - k[None, :, None]); t = t[:, :-f]; guarda(n, cv2.resize(t, (512, 512), interpolation=cv2.INTER_AREA), 78)
    trozos(38, [f'esc-{i}' for i in range(1, 9)], 4, 2, 320, 240, 300)
    trozos(43, ['dr-v1', 'dr-v2', 'dr-pie', 'dr-alegre', 'dr-corre', 'dr-duerme'], 3, 2, 360, 240, 200, ((0, 0, 1, 1),), fino=900)
    # --- El baile
    trozos(52, ['comp-1', 'comp-2', 'comp-3', 'nino-1', 'nino-2', 'nino-3'], 3, 2, [440, 440, 440, 380, 380, 380], 226, 200, ((0, 0, 1, .36), (0, .5, 1, .8)), arregla=lambda m, t: sinsombra(t, .15, 64, 140))
    trozos(53, ['b-conejo', 'b-raton', 'b-fantasma', 'b-unicornio', 'b-ogro', 'b-capitan', 'b-sala', 'b-pulpo'], 4, 2, 380, 226, 200, ((.5, 0, 1, .45), (0, .1, .25, .45)), arregla=lambda m, t: sinsombra(t, {'b-pulpo': .1, 'b-unicornio': .045}.get(m, .17), 70, 135))
    z = lee(55); h, w = z.shape[:2]; z[int(h * .64):] = 255; zs = [recorta(z, 226, 9e9), recorta(z, 150, 9e9), recorta(z, 226, 9e9)]
    for i, n in enumerate(('sobre', 'sobre-a', 'sello')):
        t = celda(zs[i], i, 3, 1); guarda(n, alto(t, 360), 80)
    # La baldosa en rombo, tal cual, 
    z = recorta(lee(26), 246, 9e9, ((0, 0, 1, 1),)); guarda('losa-r', alto(celda(z, 4, 4, 3), 300), 80)
    # Las lámparas de la torre, apagadas: un trozo de la lámina a oscuras por cada una, con el borde deshecho
    LT = [(419, 231, 46), (590, 232, 40), (632, 262, 36), (590, 362, 42), (420, 345, 36), (377, 410, 46), (446, 405, 42), (565, 410, 42), (640, 415, 46), (320, 334, 34), (114, 394, 62), (165, 566, 86), (746, 225, 54), (259, 372, 52), (752, 372, 52), (141, 195, 62), (865, 190, 60), (887, 398, 58), (923, 515, 74), (868, 570, 82), (262, 228, 52), (730, 440, 46), (222, 440, 52), (72, 508, 74), (956, 240, 56), (48, 250, 54)]
    im = lee('2bis'); h, w = im.shape[:2]; b = int(30 * w / 2496); im = cv2.resize(im[b:h - b, b:w - b], (2000, 1334), interpolation=cv2.INTER_AREA)
    for i, (x, y, r) in enumerate(LT):
        q = int(r * 2 * 1.5); X, Y = int(x * 2), int(y * 2); m = cv2.copyMakeBorder(im, q, q, q, q, cv2.BORDER_REPLICATE)[Y:Y + 2 * q, X:X + 2 * q]; yy, xx = np.mgrid[-1:1:2 * q * 1j, -1:1:2 * q * 1j]; d = np.hypot(xx, yy); guarda(f'tn-{i}', cv2.resize(np.dstack([m, 255 * np.clip((1 - d) / .42, 0, 1) ** 1.3]), None, fx=.6, fy=.6, interpolation=cv2.INTER_AREA), 72)
    MED['luces'] = LT
    # La constelación: el dragoncito recortado de su cielo
    im = cv2.resize(lee(42), (1280, 853), interpolation=cv2.INTER_AREA); PO = [(112, 158), (180, 140), (300, 185), (308, 165), (328, 200), (360, 280), (405, 300), (418, 270), (385, 255), (368, 200), (372, 160), (408, 172), (402, 130), (420, 112), (438, 155), (470, 130), (505, 155), (525, 118), (540, 140), (538, 175), (570, 165), (568, 220), (545, 265), (520, 292), (560, 288), (605, 262), (638, 185), (648, 148), (660, 178), (745, 122), (870, 105), (892, 114), (850, 150), (815, 225), (828, 270), (780, 258), (725, 295), (706, 355), (680, 332), (600, 340), (590, 355), (640, 395), (700, 405), (760, 395), (795, 410), (815, 442), (780, 430), (720, 462), (640, 475), (665, 535), (650, 553), (615, 552), (608, 500), (560, 490), (545, 520), (555, 548), (510, 555), (505, 512), (465, 510), (445, 455), (425, 395), (385, 430), (345, 425), (345, 390), (400, 360), (418, 342), (360, 345), (308, 345), (297, 372), (280, 330), (235, 285), (190, 282), (185, 298), (182, 285), (195, 240), (160, 185)]
    P1 = np.int32([(x * 1.28, y * 1.28) for x, y in PO]); m = np.full(im.shape[:2], cv2.GC_BGD, U); den = np.zeros(im.shape[:2], U); cv2.fillPoly(den, [P1], 1); m[cv2.dilate(den, np.ones((17, 17), U)) > 0] = cv2.GC_PR_BGD; m[den > 0] = cv2.GC_PR_FGD; m[cv2.erode(den, np.ones((19, 19), U)) > 0] = cv2.GC_FGD; cv2.grabCut(im, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    a = cv2.morphologyEx(((m == 1) | (m == 3)).astype(U), cv2.MORPH_OPEN, np.ones((5, 5), U)); _, g, st, _ = cv2.connectedComponentsWithStats(a); a = (g == 1 + st[1:, 4].argmax()).astype(np.float32); a = cv2.GaussianBlur(a, (0, 0), 1.6); x0, y0, x1, y1 = 128, 120, 1152, 724; guarda('dr-est', np.dstack([im, a * 255])[y0:y1, x0:x1], 82); MED['dragon'] = [round(v / 1.28, 1) for v in (x0, y0, x1, y1)]
    # --- Ella (privado)
    z = recorta(lee(39), 238, 300); guarda('ella-pen1', alto(sinsombra(celda(z, 0, 2, 1), .1), 420), 82, EL); guarda('ella-pen2', alto(celda(z, 1, 2, 1), 560), 82, EL)
    for n, m in ((47, 'suelto'), ('47b', 'cierra'), ('47c', 'trenzas'), ('47d', 'mono')):
        im = lee(n); z = calados(recorta(im, 246, 9e9), im, 200, 247); z = funde(z, 'ab', 60); guarda(f'ella-cara-{m}', cv2.resize(z, (576, 720), interpolation=cv2.INTER_AREA), 84, EL)
    # Los tres vestidos con los tres peinados: la cabeza de cada peinado, puesta en cada vestido (v = de pie, b = bailando)
    SV = ((0, 0, 1, .29), (0, .42, 1, 1))
    for n, b, po in ((48, '48bis', 'v'), (49, '49bis', 'b')):
        A_, B_ = recorta(lee(n), 226, 260, SV), recorta(lee(b), 226, 260, SV)
        cu = []
        for i in range(3):
            t, q = celda(A_, i, 3, 1, 1); u, e = celda(B_, i, 3, 1, 1); cu.append((t, q, u, e))
        HX = 1449 if False else A_.shape[0]
        def cara(z, q):  # dónde está la cara: el centro de la piel de la cabeza
            y0, x0 = q[0].start, q[1].start; h = q[0].stop - y0; zo = z[y0:y0 + int(h * .30), q[1]]; H = cv2.cvtColor(np.clip(zo[..., :3], 0, 255).astype(U), cv2.COLOR_BGR2HSV); m = ((zo[..., 3] > 200) & (H[..., 2] > 232) & (H[..., 1] > 20) & (H[..., 1] < 95) & (H[..., 0] < 18)).astype(U); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9), U)); _, g, st, ce = cv2.connectedComponentsWithStats(m); k = 1 + st[1:, 4].argmax(); return x0 + ce[k][0], y0 + ce[k][1], st[k]
        for i in range(3):
            for p_ in range(3):
                if p_ == i or p_ == 0: t, q = (cu[i][2], cu[i][3]) if (p_ == i and i) else (cu[i][0], cu[i][1]); f = t[q].copy()
                else:
                    t, q = cu[i][0].copy(), cu[i][1]; u, e = cu[p_][2], cu[p_][3]; ref = np.clip(t[..., :3], 0, 255).astype(U); x0, y0, _s = cara(t, q); x1, y1, _r = cara(u, e); L = 130; pat = np.clip(u[int(y1) - L:int(y1) + 60, int(x1) - L:int(x1) + L, :3], 0, 255).astype(U); R = cv2.matchTemplate(ref[int(y0) - L - 50:int(y0) + 110, int(x0) - L - 50:int(x0) + L + 50], pat, cv2.TM_CCOEFF_NORMED); mm = cv2.minMaxLoc(R); dx, dy = int(x0) - L - 50 + mm[3][0] - (int(x1) - L), int(y0) - L - 50 + mm[3][1] - (int(y1) - L); u2 = cv2.warpAffine(u, np.float32([[1, 0, dx], [0, 1, dy]]), (u.shape[1], u.shape[0])); print('casa', i, p_, round(mm[1], 2), dx, dy, end=' ')
                    t, u2 = compon(t, u2, x0, y0, p_, po); a = u2[..., 3:] / 255.; t[..., :3] = t[..., :3] * (1 - a) + u2[..., :3] * a; t[..., 3] = np.maximum(t[..., 3], u2[..., 3]); yy, xx = np.where(t[..., 3] > 60); f = t[yy.min():yy.max() + 1, xx.min():xx.max() + 1]
                f = sinsombra(f, .125 if i < 2 else .05 if po == 'v' else .108, 60)
                if i == 2 and po == 'v': h_, w_ = f.shape[:2]; f[int(h_ * .945):, :w_ // 2 - 130, 3] = 0; f[int(h_ * .945):, w_ // 2 + 130:, 3] = 0
                guarda(f'ella-{po}{i}{p_}', cv2.resize(f, None, fx=480 / 1290, fy=480 / 1290, interpolation=cv2.INTER_AREA), 80, EL)
    json.dump(MED, open(O + '/castillo.json', 'w')); print()
