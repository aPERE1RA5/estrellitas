# Aligera un cuento SIN PUBLICAR (los ya publicados no: la caché de la tablet no mira la versión). Se pasa una sola vez, al final de todo:
#   python3 tools/cuentos/aligera.py cuentos/<id> [dibujo…]     (con dibujos: solo esos; para alargar un cuento ya publicado, los nuevos)
# Vuelve a guardar cada dibujo un poco más apretado y se queda con él solo si ahorra de verdad y no se nota (parecido SSIM de 0,962 o más, medido sobre un fondo verde).
import io, os, sys; from concurrent.futures import ProcessPoolExecutor
import cv2, numpy as np; from PIL import Image
D = sys.argv[1]; cv2.setNumThreads(1)
def plano(i): return cv2.cvtColor(np.array(Image.alpha_composite(Image.new('RGBA', i.size, (120, 140, 110, 255)), i.convert('RGBA')).convert('RGB')), cv2.COLOR_RGB2GRAY).astype(np.float32)
def ssim(a, b):
    G = lambda x: cv2.GaussianBlur(x, (11, 11), 1.5); m, n = G(a), G(b); va, vb, c = G(a * a) - m * m, G(b * b) - n * n, G(a * b) - m * n
    return float((((2 * m * n + 6.5) * (2 * c + 58.5)) / ((m * m + n * n + 6.5) * (va + vb + 58.5))).mean())
def uno(f):
    p = f'{D}/{f}'; antes = os.path.getsize(p)
    if antes < 9000: return antes, antes
    i = Image.open(p); i = i.convert('RGBA' if 'A' in i.mode else 'RGB'); a = plano(i)
    for q in (62, 68, 74):
        o = io.BytesIO(); i.save(o, 'WEBP', quality=q, alpha_quality=85, method=4)
        if ssim(a, plano(Image.open(o))) >= 0.962: break
    else: return antes, antes
    if o.tell() > antes * .92: return antes, antes
    open(p, 'wb').write(o.getvalue()); return antes, o.tell()
if __name__ == '__main__':
    L = sorted(f for f in os.listdir(D) if f.endswith('.webp') and not f.startswith('tapa') and (len(sys.argv) < 3 or f[:-5] in sys.argv[2:]))
    with ProcessPoolExecutor(4) as x: R = list(x.map(uno, L))
    print(round(sum(a for a, _ in R) / 1e6, 1), '->', round(sum(b for _, b in R) / 1e6, 1), 'MB;', sum(a != b for a, b in R), 'dibujos')
