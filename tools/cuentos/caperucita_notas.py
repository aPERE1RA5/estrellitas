"""Caperucita: los dos avisos del lobo en «Que no te vea» (30 dic.): q-eh = duda (?), q-oh = la ha visto (!). Uso: python3 tools/cuentos/caperucita_notas.py <cuentos/caperucita>"""
import sys, json, cv2, numpy as np
O = sys.argv[1]; K = 4; c = json.load(open(f'{O}/cajas-2.json'))
def signo(n, trazos, punto, color):
    H, W = 200 * K, 150 * K; a = np.zeros((H, W), np.uint8)
    for t in trazos: cv2.polylines(a, [np.int32(np.array(t) * K)], False, 255, 26 * K, cv2.LINE_AA)
    cv2.circle(a, tuple(int(v * K) for v in punto), 17 * K, 255, -1, cv2.LINE_AA); a = cv2.GaussianBlur(a, (0, 0), 3) ; b = cv2.dilate(a, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13 * K, 13 * K)))
    a, b = [cv2.resize(q, (150, 200), interpolation=cv2.INTER_AREA).astype(np.float32) / 255 for q in (a, b)]; y = np.linspace(1.08, .82, 200)[:, None]
    z = np.dstack([(np.array(v) / 255 * a * y + (1 - a) * b * w) for v, w in zip(color, (.1, .1, .16))]); al = b[..., None]; bgr = np.divide(z, al, out=np.zeros_like(z), where=al > 0)
    cv2.imwrite(f'{O}/{n}.webp', (np.dstack([bgr, al]).clip(0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88]); c[n] = [0, 0, 150, 200]
an = np.linspace(-2.9, 1.1, 26); signo('q-eh', [[(75 + 34 * np.cos(t), 60 + 34 * np.sin(t)) for t in an] + [(77, 108), (75, 126)]], (75, 166), (120, 215, 255))
signo('q-oh', [[(75, 30), (75, 118)]], (75, 164), (70, 130, 255))
open(f'{O}/cajas-2.json', 'w').write(json.dumps(c, separators=(',', ':')) + '\n')
