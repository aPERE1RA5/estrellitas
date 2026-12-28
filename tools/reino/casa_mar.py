# La casa del pulpo y su cabeza, con bulto de verdad para el Mar Profundo: cada dibujo se queda con lo suyo y lleva una malla con su fondo (a cuántos metros sobresale cada punto).
# Uso: python3 tools/reino/casa_mar.py <tools/reino/dibujos>  →  mar/casa3.webp, mar/pulpo3.webp, mar/pielp.webp, mar/ballena3.webp, mar/ballena3-e.webp y mar/bultos.json
import sys, json, base64, cv2, numpy as np
D = sys.argv[1]; su = lambda a, b, v: (lambda k: k * k * (3 - 2 * k))(np.clip((v - a) / (b - a), 0, 1)); FI = {}
def guarda(n, a, c=88): cv2.imwrite(f'{D}/mar/{n}.webp', np.clip(a, 0, 255).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, c])
def bulto(n, z, w, tope): h = round(w * z.shape[0] / z.shape[1]); q = cv2.resize(z.astype('f4'), (w, h), interpolation=cv2.INTER_AREA); FI[n] = dict(w=w, h=h, tope=tope, z=base64.b64encode(np.round(np.clip(q / tope, 0, 1) * 255).astype('u1').tobytes()).decode())
# --- La casa (11 m de ancho): el casco es una panza, la torre un cilindro, el porche sale hacia delante y el tejado se echa hacia atrás
A = cv2.imread(f'{D}/bahia/casa.webp', -1).astype('f4'); H, W = A.shape[:2]; y, x = np.mgrid[:H, :W].astype('f4'); u, v = x / W, y / H; al = A[..., 3] / 255
cil = lambda c, r: np.sqrt(np.clip(1 - ((u - c) / r) ** 2, 0, 1)); z = np.zeros((H, W), 'f4')
def poli(P): m = np.zeros((H, W), 'f4'); cv2.fillPoly(m, [np.int32(np.array(P) * [W, H])], 1); return cv2.GaussianBlur(m, (0, 0), 4)
casco = poli([(.03, .28), (.12, .34), (.38, .42), (.62, .42), (.75, .40), (.97, .34), (.93, .55), (.88, .70), (.2, .70), (.10, .55)]); z = np.maximum(z, casco * (.4 + 2.0 * np.sqrt(np.clip(1 - ((u - .5) / .52) ** 2, 0, 1))))
torre = poli([(.29, .17), (.49, .17), (.48, .46), (.30, .46)]); z = np.maximum(z, torre * (.5 + 1.3 * cil(.39, .115)))
cuerpo = poli([(.49, .30), (.72, .18), (.79, .36), (.78, .52), (.49, .52)]); z = np.maximum(z, cuerpo * (.7 + 1.1 * su(.5, .72, u))); tejado = poli([(.48, .30), (.55, .19), (.68, .19), (.74, .30), (.78, .36), (.62, .36)]); z = np.where(tejado > .5, .4 + 1.6 * su(.18, .36, v), z)
porche = poli([(.20, .88), (.21, .70), (.32, .60), (.42, .52), (.55, .51), (.66, .60), (.70, .72), (.88, .70), (.88, .88)]); z = np.maximum(z, porche * (2.3 + 1.0 * np.sqrt(np.clip(1 - ((u - .48) / .30) ** 2, 0, 1)))); hueco = poli([(.455, .86), (.455, .69), (.52, .63), (.585, .69), (.585, .86)]); z -= hueco * .45
suelo_ = su(.80, .99, v); z = np.maximum(z, 2.4 * suelo_ + 2.6 * suelo_ * (1 - np.abs(u - .5) ** 2)); bo = cv2.distanceTransform((al > .5).astype('u1'), cv2.DIST_L2, 5) / W; z = z * su(0, .035, bo) + .25; g = A[..., :3].mean(2); fino = np.clip((cv2.GaussianBlur(g, (0, 0), 1.6) - cv2.GaussianBlur(g, (0, 0), 14)) / 60, -1, 1); z = cv2.GaussianBlur(z, (0, 0), 3) + fino * .10
bulto('casa', z, 139, 5.4); guarda('casa3', A)
# --- La cabeza del pulpo: sin los brazos pintados (los de verdad salen de debajo)
A = cv2.imread(f'{D}/pulpo/cabeza.webp', -1).astype('f4'); H, W = A.shape[:2]; k = W / 905; m = np.zeros((H, W), 'u1')
cv2.fillPoly(m, [np.int32(np.array([(250, 0), (655, 0), (655, 300), (590, 318), (610, 395), (655, 470), (690, 559), (215, 559), (255, 470), (300, 395), (322, 318), (240, 300)]) * k)], 1)
A[..., 3] *= cv2.GaussianBlur(m.astype('f4'), (0, 0), 1.2); x0, x1 = round(210 * k), round(695 * k); A = A[:, x0:x1]; hue = cv2.cvtColor(A[..., :3].clip(0, 255).astype('u1'), cv2.COLOR_BGR2LAB); H, W = A.shape[:2]; y, x = np.mgrid[:H, :W].astype('f4'); u, v = x / W, y / H; al = A[..., 3] > 128
c = .505; an = np.interp(v, [0, .02, .10, .25, .45, .55, .62, .8, 1], [.02, .14, .27, .345, .345, .30, .27, .36, .47]); fo = np.interp(v, [0, .02, .10, .25, .45, .55, .62, .8, 1], [.2, 1.1, 2.1, 2.7, 2.7, 2.3, 2.0, 2.6, 3.4]); z = fo * np.sqrt(np.clip(1 - ((u - c) / an) ** 2, 0, 1))
for ex in ((990 - x0 / 1) / 1,): pass
J = json.load(open(f'{D}/pulpo/pulpo.json')); ojos = [[(q[0] * 1536 - x0) / W, q[1] * 949 / H] for q in J['ojos']]
for q in ojos: d = np.hypot((u - q[0]) * W / H, v - q[1]); z += .55 * np.exp(-(d / .075) ** 2) + .35 * np.exp(-(((u - q[0]) * W / H / .11) ** 2 + ((v - q[1] + .085) / .035) ** 2))
g = A[..., :3].mean(2); z += np.clip((cv2.GaussianBlur(g, (0, 0), 2.2) - cv2.GaussianBlur(g, (0, 0), 20)) / 60, -1, 1) * .16; z = cv2.GaussianBlur(z, (0, 0), 4); A = cv2.resize(A, (512, round(512 * H / W)), interpolation=cv2.INTER_AREA); bulto('pulpo', z, 81, 4.2); FI['pulpo']['ojos'] = ojos; FI['pulpo']['prop'] = W / H; FI['casa']['prop'] = 695 / 600; guarda('pulpo3', A)
P = cv2.imread(f'{D}/pulpo/piel.webp'); guarda('pielp', cv2.resize(P, (512, 512), interpolation=cv2.INTER_AREA), 84)
for a, b in (('ballena', 'ballena3'), ('ballena-e', 'ballena3-e')): P = cv2.imread(f'{D}/ballena/{a}.webp'); guarda(b, cv2.resize(P, (1024, 512), interpolation=cv2.INTER_AREA), 84)
json.dump(FI, open(f'{D}/mar/bultos.json', 'w')); print({k: (v['w'], v['h']) for k, v in FI.items()}, ojos)
