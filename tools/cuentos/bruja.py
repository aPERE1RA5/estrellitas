"""Disfraza a la bruja de Hansel y Gretel con la misma voz de Penumbra (penumbra-4). Parte de las frases ya limpias de voz-familia.py.
Uso: python3 tools/cuentos/bruja.py <carpeta con hansel-NN.mp3> <salida>. Las grabaciones, nunca al repositorio.
La app baja la voz de la Bruja 1,2 semitonos al sonar (TONOS en core/cuentos.js): aquí se sube lo mismo antes, para que salga tal cual el disfraz."""
import os, subprocess, sys
import numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'reino')); import voces as V
TONO, R = -1.2, V.R
VIEJECITA = lambda a: V.sala(V.suma((V.aspera(V.tono(a, 2.6, vel=.95), 1.15), 1, 0), (V.tono(a, -5, vel=.95), .07, .02)), .6, .07)   # aún finge: dulce, pero ya algo raro debajo
GALLETITA = lambda a: V.suma((V.aspera(V.tono(a, 7, vel=1.02), 1.8), 1, 0), (V.tono(a, 2, vel=1.02), .18, .015))                       # ya es una galleta: la misma bruja, diminuta
FRASES = {31: VIEJECITA, 32: VIEJECITA, 76: GALLETITA, **{n: V.EFECTOS['penumbra-4'] for n in (37, 41, 43, 45, 46, 47, 50, 51, 54, 55, 58, 61, 62, 64, 66, 101, 102, 105, 110, 113, 114)}}
def alto(y): k = R // 25; return np.sqrt((y[:len(y) // k * k].reshape(-1, k) ** 2).mean(1)).max()
def techo(y, t): m = abs(y); return np.where(m > t * .7, np.sign(y) * (t * .7 + t * .3 * np.tanh((m - t * .7) / (t * .3))), y)
def hace(a):
    n, de, sale = a; y = V.lee(f'{de}/hansel-{n:02d}.mp3'); y = FRASES[n](y / abs(y).max() * .7); y = V.filtra(y, f'asetrate={round(R * 2 ** (-TONO / 12))},aresample={R}')
    h = R // 100; e = np.sqrt((y[:len(y) // h * h].reshape(-1, h) ** 2).mean(1)); s = np.nonzero(e > e.max() * .012)[0]; y = y[max(0, (s[0] - 4) * h):(s[-1] + 8) * h].copy(); y[-8 * h:] *= np.linspace(1, 0, 8 * h)
    for _ in range(5): y = techo(y * .33 / alto(y), .88)
    y = np.concatenate([np.zeros(R * 6 // 100), y, np.zeros(R * 12 // 100)]); f = f'{sale}/hansel-{n:02d}.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-ar', '48000', '-b:a', '96k', f], input=y.astype('<f4').tobytes(), check=True)
    return n, round(len(y) / R, 1), round(float(alto(y)), 3), round(float(abs(y).max()), 2)
if __name__ == '__main__':
    de, sale = sys.argv[1:]; os.makedirs(sale, exist_ok=True)
    with ProcessPoolExecutor(4) as t: print(*t.map(hace, [(n, de, sale) for n in sorted(FRASES)]), sep='\n')
