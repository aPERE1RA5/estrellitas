"""Las texturas de la prueba del rescate, hechas con números (sin dibujos): escamas (relieve), nubes y bocanada. Uso: python3 tools/reino/pieles_dragona.py <carpeta de salida>"""
import sys, math
import numpy as np
from PIL import Image
SAL = sys.argv[1]; r = np.random.RandomState(2); ss = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def fractal(n, e, sem):
    g = np.fft.fft2(np.random.RandomState(sem).randn(n, n)); f = np.hypot(np.fft.fftfreq(n)[:, None], np.fft.fftfreq(n)[None]) + 1 / n; h = np.real(np.fft.ifft2(g / f ** e)); return (h - h.mean()) / h.std()
def relieve(h, k): dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; l = np.sqrt(dx * dx + dy * dy + 1); return -dx / l * .5 + .5, -dy / l * .5 + .5
# Escamas: 8 × 8 que se tapan unas a otras como tejas (la punta hacia la cola: v crece hacia allí) y se repiten sin que se note
N, K = 512, 8; X, Y = np.meshgrid((np.arange(N) + .5) / N * K, (np.arange(N) + .5) / N * K); alto = np.full((N, N), -9.); tono = np.zeros((N, N)); az = r.rand(K, K); ta = r.uniform(.92, 1.08, (K, K))
for j in range(-2, K + 1):
    for i in range(-1, K + 1):
        cx, cy = i + .5 * (j % 2) + .5, j + .5; dx = X - cx; dy = Y - cy; t = ta[j % K, i % K]
        w = .60 * t * np.where(dy < .1, 1, np.sqrt(np.clip(1 - ((dy - .1) / (.86 * t)) ** 2, 0, 1))); den = (np.abs(dx) < w) & (dy > -.75) & (dy < .1 + .86 * t); b = np.clip(1 - np.abs(dx) / np.maximum(w, 1e-3), 0, 1); q = (dy + .75) / 1.7; h = q * .62 + .30 * np.sqrt(np.clip(1 - (1 - b) ** 2.2, 0, 1)) + .10 * np.exp(-(dx / .07) ** 2) * ss(.2, .5, q); h = np.where(den, h, -9); m = h > alto; alto[m] = h[m]; tono[m] = az[j % K, i % K]
alto += .025 * fractal(N, 1.0, 4); a, b = relieve(alto, 5.5); hue = ss(.15, .75, alto); Image.fromarray((np.dstack([a, b, hue * .75 + tono * .25]) * 255).astype('uint8')).save(SAL + '/escamas.webp', quality=88)
# Nubes: altura (r) y dos relieves (g, b); se repite
n = 512; X, Y = np.meshgrid(np.arange(n) / n, np.arange(n) / n); h = fractal(n, 1.9, 7) * .055; rr = np.random.RandomState(5); wx, wy = fractal(n, 1.8, 41) * .010, fractal(n, 1.8, 42) * .010
for q, cu in ((.17, 34), (.095, 120), (.050, 460), (.026, 1500)):  # bolas de algodón, cada vez más pequeñas, posadas sobre las grandes
    base = h.copy(); m = base.copy()
    for cx, cy in rr.rand(cu, 2): R = q * rr.uniform(.65, 1.15); dx = (X + wx - cx + .5) % 1 - .5; dy = (Y + wy - cy + .5) % 1 - .5; d = 1 - (dx * dx + dy * dy) / (R * R); k = d > 0; m[k] = np.maximum(m[k], (base[int(cy * n) % n, int(cx * n) % n] * .75 + base[k] * .25) + R * .62 * np.sqrt(d[k]))
    h = m
f = np.fft.fft2(h); w = np.exp(-(np.hypot(np.fft.fftfreq(n)[:, None], np.fft.fftfreq(n)[None]) * 7.5) ** 2); h = np.real(np.fft.ifft2(f * w)); h = (h - h.min()) / np.ptp(h); a, b = relieve(h, 34); Image.fromarray((np.dstack([h, a, b]) * 255).astype('uint8')).save(SAL + '/nube.webp', quality=90)
# Bocanadas: cuatro, en una lámina de 2 × 2: densidad en la transparencia, relieve en el color
L = np.zeros((512, 512, 4))
for k in range(4):
    m = 256; x, y = np.meshgrid(np.linspace(-1, 1, m), np.linspace(-1, 1, m)); rr = np.random.RandomState(20 + k); d = np.zeros((m, m)); al = np.zeros((m, m))
    for _ in range(26): c = rr.normal(0, .27, 2) * (1.25, .8); q = rr.uniform(.16, .40) * (1 - .4 * np.hypot(*c)); e = np.clip(1 - ((x - c[0]) ** 2 + (y - c[1]) ** 2) / q ** 2, 0, 1); d += e * .55; al = np.maximum(al, np.sqrt(e) * q * 1.6 + .10 * e)
    f = fractal(m, 1.5, 30 + k); al += .045 * f; de = (1 - np.exp(-1.15 * np.clip(d + .10 * f * ss(0, .5, d) - .06, 0, 9))) * ss(1.0, .45, np.hypot(x, y)); gx = np.gradient(al, axis=1) * m * .14; gy = np.gradient(al, axis=0) * m * .14; li = np.sqrt(gx ** 2 + gy ** 2 + 1); L[(k // 2) * m:(k // 2 + 1) * m, (k % 2) * m:(k % 2 + 1) * m] = np.dstack([-gx / li * .5 + .5, -gy / li * .5 + .5, np.clip(al, 0, 1), de])
Image.fromarray((np.clip(L, 0, 1) * 255).astype('uint8')).save(SAL + '/bocanada.webp', quality=86, exact=True)
