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

def soplo(a): # la misma voz dicha con aire: ruido con la forma de cada instante
    n, h = 1024, 256; v = np.hanning(n); r = np.random.default_rng(5).standard_normal(len(a)+n); a = np.pad(a,(0,n)); y = np.zeros(len(a)); c = np.ones(17)/17
    for i in range(0, len(a)-n, h):
        e = np.sqrt(np.convolve(np.abs(np.fft.rfft(a[i:i+n]*v))**2, c, 'same')); q = np.fft.rfft(r[i:i+n]*v)
        y[i:i+n] += np.fft.irfft(q/(np.abs(q)+1e-9)*e)*v
    y = filtra(y,'highpass=f=300'); return y*np.sqrt((a**2).mean()/((y**2).mean()+1e-12))

CLARO = 'highpass=f=110,equalizer=f=250:t=q:w=1:g=-4,equalizer=f=3000:t=q:w=1:g=6,acompressor=threshold=-24dB:ratio=3:attack=8:release=150'

EFECTOS = {
  'penumbra-1': lambda a: sala(suma((tono(a,4),1,0),(tono(a,4.4),.35,.017)),1.3,.22),                                      # estridente
  'penumbra-2': lambda a: sala(suma((aspera(tono(a,3),2.2),1,0),(tono(a,-7),.5,.01)),1.6,.3),                             # dos voces: aguda y, debajo, su sombra
  'penumbra-3': lambda a: sala(filtra(suma((aspera(tono(a,2,vel=.92),3),1,0),(tono(a,-5,vel=.92),.35,.03)),'vibrato=f=6.5:d=.25'),1.6,.28), # vieja, rasposa y temblona
  'gigante': lambda a: sala(suma((aspera(tono(a,-6,vel=.88),2.5),1,0),(tono(a,-12,vel=.88),.7,.02),(tono(a,3,vel=.88),.3,.03)),2.6,.5),
  'raton': lambda a: tono(a,8.5,vel=1.1),
  'fantasma': lambda a: sala(filtra(suma((temblor(tono(a,2,True,.9),5,.25),1,0),(tono(a,2.5,True,.9),.5,.12)),'highpass=f=250'),3,.75),
  # Opciones para elegir (25 dic.): la familia las compara en una pagina aparte
  'penumbra-4': lambda a: sala(suma((aspera(tono(a,2,vel=.95),1.8),1,0),(tono(a,-5,vel=.95),.18,.02)),1,.14),               # la 3, mas clara: menos ronca y con poco eco
  'penumbra-5': lambda a: sala(suma((aspera(tono(a,-3,vel=.9),2.2),1,0),(tono(a,-8,vel=.9),.35,.02)),1.8,.3),              # grave, lenta y elegante
  'penumbra-6': lambda a: sala(suma((soplo(tono(a,1,vel=.92)),.8,0),(tono(a,1,vel=.92),.55,0)),1.6,.3),                    # susurra al oido
  'raton-2': lambda a: tono(a,6),                                                                                          # menos agudo y sin prisa
  'raton-3': lambda a: tono(a,7.5,vel=.92),                                                                                # agudo y despacio
  'raton-4': lambda a: tono(a,11,vel=1),                                                                                   # diminuto
  'raton-5': lambda a: suma((tono(a,6.5),1,0),(tono(a,9),.5,.05),(tono(a,4.5),.4,.09)),                                    # los tres a la vez
  'fantasma-2': lambda a: sala(suma((tono(a,2,True,.95),1,0),(tono(a,2.4,True,.95),.25,.06)),1.6,.3),                      # suave, con poco eco
  'fantasma-3': lambda a: sala(suma((tono(a,5,vel=.95),1,0),(tono(a,5.3,vel=.95),.3,.05)),1.8,.32),                        # fantasma nino
  'fantasma-4': lambda a: sala(suma((tono(a,-4,vel=.92),1,0),(tono(a,-3.7,vel=.92),.4,.06)),2.2,.4),                       # grandullon y bonachon
  'fantasma-5': lambda a: sala(suma((soplo(tono(a,3,vel=.95)),.75,0),(tono(a,3,vel=.95),.55,0)),1.8,.35),                  # de aire
  'fantasma-6': lambda a: sala(filtra(tono(a,3,True,.9),'vibrato=f=4:d=.5'),2,.4),                                         # la voz ondula
  # Medio dormido, al aire libre: casi sin bajar el tono y con mas claridad (la familia: grave no se le entendia)
  'ogro-1': lambda a: filtra(tono(a,-2), CLARO),
  'ogro-2': lambda a: filtra(tono(a,-1), CLARO),
  'ogro-3': lambda a: filtra(a, CLARO),
  'topo': lambda a: suma((aspera(tono(a,-3.5,vel=1.02),2.2),1,0),(tono(a,-1,vel=1.02),.3,.012)),                          # grunon y pequeno: grave, pero sin eco
  'metal': lambda a: sala(suma(*[(tono(a,-4),g,d) for g,d in ((1,0),(.6,.007),(.45,.0135),(.3,.021))]),.8,.25,6000),       # armadura o reloj: dentro de una lata
}
if __name__ == '__main__':
    efecto, sale, *entran = sys.argv[1:]; partes = []
    for f in entran: a = lee(f); a = a/(abs(a).max()+1e-9)*.7; partes += [EFECTOS[efecto](a) if efecto != 'normal' else a, np.zeros(int(.35*R))]
    y = np.concatenate(partes); y = y/abs(y).max()*.9
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-af','loudnorm=I=-17:TP=-1.5','-ar','44100','-b:a','64k',sale],input=y.astype('<f4').tobytes(),check=True)
