"""Segundo paso, después de limpia.py. Deja parejas las voces del Reino, para que suenen dentro del juego y no pegadas encima: mismo timbre en todas las tomas, mismo volumen, sin aplastar, sin que el fondo de la habitación entre y salga de golpe, y en opus (a igual peso, conserva los agudos).
Uso: python3 masteriza.py <voz-maestra> <salida> [zona…]   (cortes .flac y frases.json: { "zona/frase": { disfraz, toma } }). Las grabaciones, nunca al repositorio."""
import re, sys, os, json, subprocess, numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from voces import EFECTOS
R, N, H = 44100, 2048, 512; VENT = np.hanning(N); FR = np.fft.rfftfreq(N, 1/R); BANDAS = np.geomspace(90, 12000, 22)
FLOJAS = {'bosque/n57': -4, 'bosque/n58': -4, 'bosque/n98': -4, 'bosque/ogro-2': -5, 'palacio/pen-ay': -5, 'palacio/ti-bajo': -4}  # susurros, ronquidos y quejas: más bajito que lo demás
NIVEL = -18
# La sala va grabada en la voz (en directo la tablet no llega a tiempo y suena a interferencia), muy poca: si se nota, parece otra vez la habitación donde se grabó. Segundos, agudos y cuánta.
SALAS = {'jardin': (.3,3000,.05), 'palacio': (.9,3200,.11), 'bosque': (.5,2200,.07), 'cuarto': (.3,4000,.08), 'cueva': (1.3,2400,.15)}
OTRA = {**{f'palacio/se{i}': 'cuarto' for i in range(1,8)}, **{f'bosque/n{i}': 'cuarto' for i in (52,53,54,55)}, **{f'bosque/n{i}': 'cueva' for i in range(56,68)}}
def sala(y, seg, grave, moja):
    n = int(seg*R); h = np.random.default_rng(3).standard_normal(n)*np.exp(-6.9*np.arange(n)/n); h[:int(.012*R)] = 0; m = 1 << int(np.ceil(np.log2(len(y)+n))); w = np.fft.irfft(np.fft.rfft(y,m)*np.fft.rfft(h,m)/(1+(np.fft.rfftfreq(m,1/R)/grave)**2)/(1+(250/np.maximum(np.fft.rfftfreq(m,1/R),1))**2),m)[:len(y)+n]
    w *= moja*np.sqrt((y**2).mean()/((w[:len(y)]**2).mean()+1e-15)); w[:len(y)] += y; return w
def lee(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af','highpass=f=80:p=2','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout, np.float32).astype(np.float64)
def marcos(y): y = np.pad(y,(N,N)); return np.lib.stride_tricks.sliding_window_view(y,N)[::H]*VENT
def fuerza(y, h=441): r = (y[:len(y)//h*h].reshape(-1,h)**2).mean(1); return 10*np.log10(r[r>r.max()/300].mean()+1e-12)
def espectro(y): e = np.abs(np.fft.rfft(marcos(y),axis=1))**2; t = e.sum(1); return e[t>t.max()/300].sum(0)/t.max()
def enbandas(e): return np.array([10*np.log10(np.interp(np.geomspace(f/1.13,f*1.13,9),FR,e).mean()+1e-14) for f in BANDAS])
def filtra(y, db): # ecualiza con la curva `db` (una por banda), sin mover la fase
    g = 10**(np.interp(np.log(np.maximum(FR,20)),np.log(BANDAS),db)/20); m = marcos(y); F = np.fft.irfft(np.fft.rfft(m,axis=1)*g,N,axis=1)*VENT; s = np.zeros(len(y)+3*N); w = np.zeros_like(s)
    for i,q in enumerate(F): s[i*H:i*H+N] += q; w[i*H:i*H+N] += VENT**2
    return (s/np.maximum(w,1e-3))[N:N+len(y)]
def envuelve(x, sube, baja): # sigue el volumen, rápido al subir y despacio al bajar (por tramos de 5 ms)
    a, b = np.exp(-.005/sube), np.exp(-.005/baja); o = np.empty_like(x); v = x[0]
    for i,q in enumerate(x): v = q+(v-q)*(a if q>v else b); o[i] = v
    return o
def dinamica(y, resta):
    h = 220; n = len(y)//h+1; q = np.pad(y,(0,n*h-len(y))).reshape(n,h); db = 10*np.log10((q**2).mean(1)+1e-12); f = fuerza(y); e = envuelve(db,.006,.11)
    g = -np.maximum(0,e-(f+1))*.4                                   # recoge un poco lo más fuerte (no lo aplasta)
    g -= np.minimum(np.maximum(0,(f-(28 if resta else 36))-e)*1.6,60)     # y entre palabras, silencio de verdad, sin corte (la grabación ya viene limpia de limpia.py)
    g = np.convolve(np.pad(g,(3,3),'edge'),np.hanning(9)[1:-1]/np.hanning(9)[1:-1].sum(),'same')[3:-3]; return y*10**(np.interp(np.arange(len(y)),np.arange(n)*h+h/2,g)/20)
def techo(y, m=.84): # limitador suave: baja antes de llegar al pico, en vez de recortarlo
    h = 88; n = len(y)//h+1; p = np.abs(np.pad(y,(0,n*h-len(y)))).reshape(n,h).max(1); g = np.minimum(1,m/np.maximum(p,1e-9)); k = 9
    g = np.lib.stride_tricks.sliding_window_view(np.pad(g,(k,k),'edge'),2*k+1).min(1); v = np.hanning(2*k+3)[1:-1]; g = np.convolve(np.pad(g,(k,k),'edge'),v/v.sum(),'valid'); return np.clip(y*np.interp(np.arange(len(y)),np.arange(n)*h+h/2,g),-.92,.92)
def recorta(y, eco):
    h = 441; r = np.sqrt((y[:len(y)//h*h].reshape(-1,h)**2).mean(1)); on = np.flatnonzero(r>r.max()*.008); a = max(0,on[0]-6)*h; b = min(len(y),(on[-1]+(30 if eco else 16))*h); y = y[a:b].copy(); i = min(len(y),int(.04*R)); f = min(len(y),int(.14*R)); y[:i] *= np.sin(np.linspace(0,np.pi/2,i))**2; y[-f:] *= np.cos(np.linspace(0,np.pi/2,f))**2; return y
def mide(a): return a, espectro(lee(a))
def hace(a):
    f, k, d, eq, resta, sale = a; corta = re.match(r'(bosque/n(8[1-9]|9[0-6])|jardin/n[1-6])$', k); y = filtra(lee(f), np.array(eq)*(.4 if corta else 1)); y = dinamica(y, resta)
    if d: y = EFECTOS[d](y/abs(y).max()*.7)
    y = recorta(y,d); y = y if d or corta else sala(y,*SALAS[OTRA.get(k,k.split('/')[0])]); y = recorta(y,1); y = techo(y*10**((NIVEL+FLOJAS.get(k,0)-fuerza(y))/20)); os.makedirs(os.path.dirname(sale),exist_ok=True)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-map_metadata','-1','-c:a','libopus','-ar','48000','-b:a','40k','-application','audio',sale],input=y.astype('<f4').tobytes(),check=True); return k, fuerza(y), abs(y).max()
if __name__ == '__main__':
    M, O, *Z = sys.argv[1:]; L = json.load(open(f'{M}/frases.json')); F = {k: f'{M}/{k}.flac' for k in L}
    with ProcessPoolExecutor(4) as t:
        E = dict(t.map(mide, F.values(), chunksize=8)); T = {}
        for k,v in L.items(): T.setdefault(v['toma'],[]).append(E[F[k]])
        C = {q: enbandas(sum(v)) for q,v in T.items()}; C = {q: c-c[4:16].mean() for q,c in C.items()}; narra = [c for q,c in C.items() if any(v['toma']==q and not v['disfraz'] for v in L.values()) and len(T[q])>2]; ref = np.median(narra,axis=0)
        EQ = {q: np.clip(np.convolve(np.pad(ref-c,1,'edge'),[.25,.5,.25],'valid'),-7,6) for q,c in C.items()}
        print('cuánto se separaban las tomas (dB, por banda):',np.round(np.std(narra,axis=0),1)); quedan = [C[q]+EQ[q] for q in C]; print('y ahora:',np.round(np.std([x for x in quedan],axis=0),1))
        W = [(F[k],k,v['disfraz'],EQ[v['toma']].tolist(),v.get('limpia')=='resta',f"{O}/{k.replace('/','-voz/')}.ogg") for k,v in L.items() if not Z or k.split('/')[0] in Z]; r = list(t.map(hace,W,chunksize=4))
    v = np.array([q[1] for q in r]); print(len(r),'frases · volumen',v.min().round(1),np.median(v).round(1),v.max().round(1),'· pico',max(q[2] for q in r).round(2))
