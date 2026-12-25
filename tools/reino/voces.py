# Disfraza la voz grabada de cada personaje del Reino: python3 tools/reino/voces.py <efecto> <salida.mp3> <entrada…>
# Las grabaciones de la familia y lo que sale de aqui, nunca al repositorio.
import subprocess, sys
import numpy as np
R = 44100

def lee(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af','highpass=f=70','-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True,check=True).stdout,'<f4').copy()
def filtra(a, af): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(R),'-ac','1','-i','-','-af',af,'-f','f32le','-ac','1','-ar',str(R),'-'],input=a.astype('<f4').tobytes(),capture_output=True,check=True).stdout,'<f4').copy()
def tono(a, st, timbre=False, vel=1): # timbre=True: cambia la nota pero no el tamano de la garganta
    return filtra(a, f"rubberband=pitch={2**(st/12):.5f}:tempo={vel}:formant={'preserved' if timbre else 'shifted'}")
def suma(*capas):
    n = max(len(c)+int(d*R) for c,_,d in capas); y = np.zeros(n)
    for c, g, d in capas: i = int(d*R); y[i:i+len(c)] += c*g
    return y
def sala(a, seg, mezcla, grave=3500): # eco de sala grande: ruido que se apaga, sin agudos
    n = int(seg*R); g = np.random.default_rng(3); h = g.standard_normal(n)*np.exp(-6.5*np.arange(n)/n); h[:int(.018*R)] = 0
    m = 1 << int(np.ceil(np.log2(len(a)+n))); H = np.fft.rfft(h,m); H *= 1/(1+(np.fft.rfftfreq(m,1/R)/grave)**2)
    w = np.fft.irfft(np.fft.rfft(a,m)*H,m)[:len(a)+n]; w *= np.sqrt((a**2).mean())/(np.sqrt((w[:len(a)]**2).mean())+1e-9)
    return suma((a,1,0),(w,mezcla,0))
def aspera(a, k): return np.tanh(a/(abs(a).max()+1e-9)*k)*abs(a).max()
def temblor(a, hz, k): return a*(1-k+k*np.sin(2*np.pi*hz*np.arange(len(a))/R))

EFECTOS = {
  'penumbra-1': lambda a: sala(suma((tono(a,4),1,0),(tono(a,4.4),.35,.017)),1.3,.22),                                      # estridente
  'penumbra-2': lambda a: sala(suma((aspera(tono(a,3),2.2),1,0),(tono(a,-7),.5,.01)),1.6,.3),                             # dos voces: aguda y, debajo, su sombra
  'penumbra-3': lambda a: sala(filtra(suma((aspera(tono(a,2,vel=.92),3),1,0),(tono(a,-5,vel=.92),.35,.03)),'vibrato=f=6.5:d=.25'),1.6,.28), # vieja, rasposa y temblona
  'gigante': lambda a: sala(suma((aspera(tono(a,-6,vel=.88),2.5),1,0),(tono(a,-12,vel=.88),.7,.02),(tono(a,3,vel=.88),.3,.03)),2.6,.5),
  'raton': lambda a: tono(a,8.5,vel=1.1),
  'fantasma': lambda a: sala(filtra(suma((temblor(tono(a,2,True,.9),5,.25),1,0),(tono(a,2.5,True,.9),.5,.12)),'highpass=f=250'),3,.75),
  'topo': lambda a: suma((aspera(tono(a,-3.5,vel=1.02),2.2),1,0),(tono(a,-1,vel=1.02),.3,.012)),                          # grunon y pequeno: grave, pero sin eco
  'metal': lambda a: sala(suma(*[(tono(a,-4),g,d) for g,d in ((1,0),(.6,.007),(.45,.0135),(.3,.021))]),.8,.25,6000),       # armadura o reloj: dentro de una lata
}
if __name__ == '__main__':
    efecto, sale, *entran = sys.argv[1:]; partes = []
    for f in entran: a = lee(f); a = a/(abs(a).max()+1e-9)*.7; partes += [EFECTOS[efecto](a) if efecto != 'normal' else a, np.zeros(int(.35*R))]
    y = np.concatenate(partes); y = y/abs(y).max()*.9
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-af','loudnorm=I=-17:TP=-1.5','-ar','44100','-b:a','64k',sale],input=y.astype('<f4').tobytes(),check=True)
