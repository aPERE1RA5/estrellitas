"""Mide el volumen de cada grabación, como lo oye una persona (ponderación K, la de la norma EBU R128). Uso: python3 tools/reino/sonoro.py <carpeta> <salida.json> [momento]
Sin más, el de la frase entera (voces); con `momento`, el del trozo más fuerte de 0,4 s (efectos). Solo vuelve a medir lo que ha cambiado, y se queja si un archivo no se puede leer.
Los efectos se miden al rehacerlos: `python3 tools/reino/sonoro.py tools/reino/sones tools/reino/sones-sonoro.json momento`. Las voces las miden solas monta.mjs y monta-bahia.mjs."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from scipy.signal import lfilter
R = 48000

def nivel(f, momento):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ar', str(R), '-ac', '1', '-'], capture_output=True).stdout, np.float32).astype(float)
    if not len(x): return None
    n = int(.4 * R); x = np.concatenate([x, np.zeros(n if momento else max(0, n - len(x)))])
    y = lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x)) ** 2
    c = np.cumsum(np.concatenate([[0], y])); m = (c[n::R // 100] - c[:-n:R // 100][:len(c[n::R // 100])]) / n + 1e-12; db = lambda v: -.691 + 10 * np.log10(v)
    if momento: return round(float(db(m.max())), 1)
    m = m[db(m) > -70]
    if not len(m): return -70.
    return round(float(db(m[db(m) > db(m.mean()) - 10].mean())), 1)

if __name__ == '__main__':
    dir_, sale, momento = sys.argv[1], sys.argv[2], len(sys.argv) > 3
    antes = json.load(open(sale)) if os.path.exists(sale) else {}
    fs = sorted(f for f in os.listdir(dir_) if f.endswith(('.ogg', '.mp3')))
    def uno(f):
        q = os.path.join(dir_, f); b = os.path.getsize(q)
        return (f, antes[f]) if antes.get(f, [0, -1])[1] == b else (f, [nivel(q, momento), b])
    with ThreadPoolExecutor(4) as h: r = dict(h.map(uno, fs))
    malos = [f for f, (v, _) in r.items() if v is None]
    if malos: sys.exit(f'No se pueden leer (¿vacíos?): {", ".join(malos)}')
    json.dump(r, open(sale, 'w'), separators=(',', ':'), sort_keys=True)
