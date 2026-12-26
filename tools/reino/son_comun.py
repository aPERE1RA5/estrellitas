# Herramientas para preparar sonidos grabados: recortar, cambiar de tono, mezclar capas, poner eco y nivelar. Las usan sonidos.py (la ballena) y sones.py (todo el Reino)
import subprocess, pathlib, numpy as np
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
F = 32000; D = {}  # D['sonidos'] = de dónde se leen, D['sale'] = dónde se dejan, D['cantos'] = los cantos, aparte
def lee(f, a=0, b=None):
    d = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), *(['-t', str(b - a)] if b else []), '-i', str(f), '-ac', '1', '-ar', str(F), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; x = np.frombuffer(d, 'f4').astype(float); return x / max(1e-6, abs(x).max())
s = lambda n, a=0, b=None: lee(next(pathlib.Path(D['sonidos']).rglob(n + '.mp3')), a, b)
def lento(x, k): return resample_poly(x, 100, max(1, round(100 * k)))  # k = .5: el doble de largo y una octava más grave
def filtro(x, f, t='low'): return sosfilt(butter(2, f, t, fs=F, output='sos'), x)
def bordes(x, a=.01, b=.2): x = x.copy(); n, m = int(a * F), int(b * F); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 2; return x
def capas(*c):
    o = np.zeros(max(int(t * F) + len(x) for x, t, v in c))
    for x, t, v in c: o[int(t * F):int(t * F) + len(x)] += x * v
    return o
def sala(x, dur, mezcla, brillo=2500):  # un eco largo y suave, ya metido en el archivo (nada de calcularlo en la tablet)
    g = np.random.default_rng(3); n = int(dur * F); h = filtro(g.normal(size=n) * np.exp(-np.arange(n) / F * 5 / dur), brillo); h /= np.sqrt((h ** 2).sum()); y = fftconvolve(x, h); y[:len(x)] += 0; o = y * mezcla; o[:len(x)] += x; return o
def guarda(n, x, nivel, kb=40):
    v = np.sqrt(np.convolve(x ** 2, np.ones(F // 10) / (F // 10), 'same').max()); x = x * nivel / v; p = abs(x).max()
    if p > .92: x = np.tanh(x / p * 1.6) / np.tanh(1.6) * .92
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(F), '-ac', '1', '-i', '-', '-ar', '48000', '-c:a', 'libopus', '-b:a', f'{kb}k', str(pathlib.Path(D['cantos'] if n.startswith('canto') else D['sale']) / f'{n}.ogg')], input=x.astype('f4').tobytes(), check=True); print(n, f'{len(x) / F:.1f} s, pico {abs(x).max():.2f}')
