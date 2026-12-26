# Sonidos reales para el Reino: recorta, cambia de tono, mezcla capas y nivela. Uso: python3 -I tools/reino/sonidos.py <public/sounds de game-sound-effects> <cantos de la NOAA> <salida> <carpeta privada para los cantos>
# Origen: paquete npm «game-sound-effects» 0.2.6 (CC0) y grabaciones de ballena jorobada del proyecto SanctSound (NOAA, almacén público noaa-passive-bioacoustic): sus condiciones de uso están sin confirmar, así que los cantos no van al repositorio.
import sys, subprocess, pathlib, numpy as np
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
B, N, SALE, CANTOS = map(pathlib.Path, sys.argv[1:5]); SALE.mkdir(parents=True, exist_ok=True); CANTOS.mkdir(parents=True, exist_ok=True); F = 32000
def lee(f, a=0, b=None):
    d = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), *(['-t', str(b - a)] if b else []), '-i', str(f), '-ac', '1', '-ar', str(F), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; x = np.frombuffer(d, 'f4').astype(float); return x / max(1e-6, abs(x).max())
s = lambda n, a=0, b=None: lee(next(B.rglob(n + '.mp3')), a, b)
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
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(F), '-ac', '1', '-i', '-', '-ar', '48000', '-c:a', 'libopus', '-b:a', f'{kb}k', str((CANTOS if n.startswith('canto') else SALE) / f'{n}.ogg')], input=x.astype('f4').tobytes(), check=True); print(n, f'{len(x) / F:.1f} s, pico {abs(x).max():.2f}')
canta = lambda f, a, b: sala(bordes(filtro(lee(N / f, a, b), 90, 'high'), .06, .35), 2.6, .55)
guarda('canto-1', canta('hi01.wav', 5.2, 8.3), .26); guarda('canto-2', canta('hi01.wav', 11.7, 14.7), .26); guarda('canto-3', canta('hi05.wav', 14.7, 19.2), .22); guarda('canto-4', canta('hi01.wav', 35.3, 38.7), .26)
gr, ch, tr = s('splash-3'), s('splash-1'), s('thunder-1')
guarda('sale', bordes(capas((lento(s('splash-5'), .55), 0, .8), (lento(gr, .7), .05, .8), (filtro(lento(s('whoosh-1'), .8), 1800), 0, .5), (s('water_flow-1'), .5, .35)), .01, 1.6), .26)
guarda('cae', bordes(capas((lento(ch, .38), 0, .9), (lento(gr, .5), .03, 1.), (filtro(lento(tr, .7), 260), 0, 1.1), (lento(s('ocean_wave-1'), .7), .5, .6), (s('water_flow-1'), 1.3, .22)), .004, 2.2), .36, 48)
guarda('chorro', bordes(sala(capas((lento(s('spray-1'), .42), 0, 1.), (lento(s('breath-1'), .4), 0, .7), (s('magic-4'), .35, .35)), 1.2, .3), .02, .5), .22)
for i, n in enumerate(['ocean_wave-1', 'ocean_wave-4', 'ocean_wave-3']): x = filtro(lento(s(n), .8), 3200); guarda(f'ola-{i + 1}', bordes(x, .7, 1.3), .12, 32)
for i, k in enumerate([1, 2, 3]): guarda(f'cruje-{i + 1}', bordes(sala(lento(s(f'creak{k}'), .62), .7, .35, 1500), .01, .3), .13, 32)
for i, n in enumerate(['chime-1', 'chime-2', 'magic-2']): guarda(f'estrella-{i + 1}', bordes(sala(s(n), 1.4, .4, 6000), .005, .6), .14)
guarda('pasa', bordes(capas((filtro(lento(s('whoosh-1'), .55), 1500), 0, 1.), (lento(s('wing_flap-1'), .5), .5, .3)), .3, 1.), .18); guarda('gaviota', bordes(s('seagull-1'), .05, .4), .10, 32)
