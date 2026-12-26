"""Quita el sonido de la habitación de las grabaciones del Reino (primer paso, antes de masteriza.py). Limpia cada grabación entera con un modelo de voz a 48 kHz y vuelve a sacar de ella cada frase, en el mismo sitio.
Modelo: dpdfnet2_48khz_hr.onnx, de las versiones de k2-fsa/sherpa-onnx (speech-enhancement-models).
Uso: python3 limpia.py <modelo.onnx> <voz-maestra> <salida> <grabaciones…>   (grabaciones: carpetas; nada de esto va al repositorio)"""
import re, sys, os, json, glob, subprocess, numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.signal import fftconvolve
SR = 48000
def lee(f, sr=SR): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout, np.float32)
def guarda(f, y): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-sample_fmt','s16',f],input=y.astype('<f4').tobytes(),check=True)
def limpiador(modelo):
    import sherpa_onnx as so
    c = so.OfflineSpeechDenoiserConfig(model=so.OfflineSpeechDenoiserModelConfig(dpdfnet=so.OfflineSpeechDenoiserDpdfNetModelConfig(model=modelo),num_threads=1)); return so.OfflineSpeechDenoiser(c)
def limpia(a): # la grabación, con su principio repetido delante para que el modelo ya conozca el fondo; al mismo volumen siempre
    modelo, f, sale = a; x = lee(f); g = .5/np.abs(x).max(); n = min(len(x), 2*SR); y = np.concatenate([x[:n][::-1], x, np.zeros(SR//2, np.float32)])*g
    d = limpiador(modelo).run(y, SR); assert d.sample_rate == SR, d.sample_rate; z = np.asarray(d.samples, np.float32)
    r = fftconvolve(z[::6], y[::6][::-1]); lag = (int(np.argmax(r))-(len(y[::6])-1))*6; z = z[max(0,n+lag):][:len(x)]/g; np.save(sale, np.pad(z, (0, len(x)-len(z)))); return os.path.basename(f), lag
def donde(corte, larga): # sitio donde encaja el corte en la grabación, y cuánto se parecen
    if len(corte) > len(larga): return 0, 0
    r = np.abs(fftconvolve(larga, corte[::-1], 'valid')); e = np.concatenate([[0], np.cumsum(larga.astype(np.float64)**2)]); q = r/np.sqrt((e[len(corte):]-e[:-len(corte)])[:len(r)]*(corte.astype(np.float64)**2).sum()+1e-9); i = int(np.argmax(q)); return i, float(q[i])
def saca(a):
    k, corte, tomas, todas, sale = a; c8 = lee(corte, 8000); n = len(lee(corte)); busca = lambda g: max(((*donde(c8, lee(f, 8000)), f, npy) for f, npy in g), key=lambda t: t[1]); mejor = busca(tomas)
    if mejor[1] < .8: mejor = max(mejor, busca(todas), key=lambda t: t[1])
    i, q, f, npy = mejor
    if q < .6: return k, q, None
    y = np.load(npy, mmap_mode='r'); c = lee(corte); x = lee(f); a0 = i*6; o = 60; v = x[max(0,a0-o):a0+n+o]; j = int(np.argmax(np.abs(fftconvolve(v, c[::-1], 'valid')))) if len(v) > n else 0; ini = max(0,a0-o)+j # ajuste fino
    h = np.array(y[ini:ini+n]); p = min(len(h), 1440); h[:p] *= np.linspace(0,1,p); h[-p:] *= np.linspace(1,0,p); os.makedirs(os.path.dirname(sale), exist_ok=True); guarda(sale, h); return k, q, os.path.basename(f)
CARPETA = {'j': 'palacio', '4': 'palacio', '5': 'bosque', '6': 'bahia'}  # principio de la toma (en frases.json) → carpeta de grabaciones voz-<…>; una zona nueva, su línea
NUMERO = re.compile(r'(bosque/n(8[1-9]|9[0-6])|jardin/n[1-6]|\w+/num-\w+)$') # números sueltos: tienen que oírse perfectos y el modelo se come algún principio
def bandas(y): h=960; return 10*np.log10((y[:len(y)//h*h].reshape(-1,h)**2).mean(1)+1e-12)
def resta(x): # para voces susurradas, roncas o de bicho, que el modelo confunde con ruido: quita solo lo que se parece al fondo de los huecos
    N, H = 2048, 512; v = np.hanning(N+1)[:-1]; m = np.lib.stride_tricks.sliding_window_view(np.pad(x.astype(np.float64),(N,N)), N)[::H]*v; F = np.fft.rfft(m, axis=1); P = np.abs(F)**2; t = P.sum(1); hay = t > t.max()*1e-9; q = P[hay & (t <= np.percentile(t[hay], 10))].mean(0); q = np.convolve(np.pad(q,(4,4),'edge'), np.ones(9)/9, 'valid')
    s = np.apply_along_axis(lambda c: np.convolve(np.pad(c,(1,1),'edge'), [.25,.5,.25], 'valid'), 0, P); s = np.apply_along_axis(lambda c: np.convolve(np.pad(c,(2,2),'edge'), np.ones(5)/5, 'valid'), 1, s); g = np.maximum(1-2.2*q/(s+1e-15), .003)**.5
    o = np.zeros(len(x)+3*N); w = np.zeros_like(o)
    for i, z in enumerate(np.fft.irfft(F*g, N, axis=1)): o[i*H:i*H+N] += z*v; w[i*H:i*H+N] += v**2
    return (o/np.maximum(w,1e-3))[N:N+len(x)]
def revisa(a): # si el modelo se ha comido parte de la voz (o no la ha encontrado), la otra manera
    k, corte, sale = a; x = lee(corte); mal = 1
    if os.path.exists(sale) and not NUMERO.match(k): y = lee(sale); p, q = bandas(x), bandas(y); n = min(len(p),len(q)); d = (q-p)[:n][p[:n] > p.max()-14]; mal = float((d < np.percentile(d,85)-7).mean())
    if mal <= .1: return k, 'modelo'
    os.makedirs(os.path.dirname(sale), exist_ok=True); guarda(sale, resta(x)); return k, 'resta'
if __name__ == '__main__':
    modelo, M, O, *D = sys.argv[1:]; os.makedirs(O+'/tomas', exist_ok=True); G = {}
    for d in D: G[d] = [(f, f"{O}/tomas/{os.path.basename(os.path.dirname(os.path.abspath(d)))}-{os.path.splitext(os.path.basename(f))[0]}.npy") for f in sorted(glob.glob(d+'/*.wav')+glob.glob(d+'/*.m4a'))]
    J = json.load(open(M+'/frases.json'))
    with ProcessPoolExecutor(4) as t:
        falta = [(modelo, f, n) for v in G.values() for f, n in v if not os.path.exists(n)]; print('limpias', list(t.map(limpia, sorted(falta, key=lambda a: -os.path.getsize(a[1])))))
        W = []
        for k, v in J.items():
            s, n = v['toma'].split('-'); g = next(q for d, q in G.items() if CARPETA[s] in d); uno = [q for q in g if os.path.splitext(os.path.basename(q[0]))[0] == n]; W.append((k, f'{M}/{k}.flac', uno or g, g, f'{O}/{k}.flac'))
        R = list(t.map(saca, W, chunksize=4))
        Q = dict(t.map(revisa, [(k, f'{M}/{k}.flac', f'{O}/{k}.flac') for k in J], chunksize=4))
    for k in J: J[k]['limpia'] = Q[k]
    json.dump(J, open(O+'/frases.json','w'), indent=0, ensure_ascii=False); print('con resta:', sorted(k for k in Q if Q[k] == 'resta')); print(len(R), 'frases · parecido mínimo', min(r[1] for r in R)); print('a mano:', [r[:2] for r in R if r[2] is None])
