import warnings; warnings.filterwarnings('ignore')
import re,json,subprocess,numpy as np
from piper import PiperVoice, SynthesisConfig
D='/tmp/claude-0/s/509685729890/scratchpad/'; R=22050
v=PiperVoice.load(D+'voz/x/vits-piper-es_ES-sharvard-medium/es_ES-sharvard-medium.onnx')
ST={'Narradora':0,'Caperucita':1.5,'Lobo':-2.5}
s=open('/home/user/estrellitas/docs/disenos/cuentos.md').read(); s=s[s.index('### 3.'):s.index('### 4.')]
L=[]; 
for q,ve,vol,p,t in re.findall(r'- (\S+) \(([\d.]+), ([\d.]+), ([\d.]+)\): (.+)',s):
    f=2**(ST[q]/12)
    a=np.concatenate([np.concatenate([c.audio_float_array,np.zeros(int(R*.3))]) for c in v.synthesize(t,SynthesisConfig(speaker_id=1,length_scale=float(ve)))]).astype('<f4')
    if ST[q]: a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(R),'-ac','1','-i','-','-af',f'asetrate={int(R*f)},aresample={R},atempo={1/f:.4f}','-f','f32le','-'],input=a.tobytes(),capture_output=True,check=True).stdout,'<f4')
    L.append((q,t,a*float(vol)*.8,float(p)))
rng=np.random.default_rng(3); INI=3.0; HOLD=2.4; FIN=2.6
def ruido(d,lo,hi):
    n=int(R*d); F=np.fft.rfft(rng.normal(size=n)); f=np.fft.rfftfreq(n,1/R); F[(f<lo)|(f>hi)]=0; y=np.fft.irfft(F,n); return y/np.abs(y).max()
def golpe(d=1.6,f0=62):
    t=np.arange(int(R*d))/R; return np.sin(2*np.pi*(f0*t-8*t*t*.5))*np.exp(-t*3)
def hojas(d=1.3):
    y=ruido(d,1500,7000); t=np.arange(len(y))/R; return y*np.sin(np.pi*t/d)*(.5+.5*np.abs(np.sin(2*np.pi*5.3*t+2*np.sin(9*t))))
fr=[]; t=INI; partes=[]
for i,(q,x,a,p) in enumerate(L):
    fr.append(dict(q=q,t=x,a=round(t,3),d=round(len(a)/R-.3,3))); partes.append((t,a)); t+=len(a)/R+p
    if i==0: ESP=t; t+=1.6  # tras la espera, sale el lobo y luego habla la narradora
tot=t+FIN; y=np.zeros(int(R*tot)+R)
def pon(t0,a,g=1): k=int(R*t0); a=a[:len(y)-k]; y[k:k+len(a)]+=a*g
for t0,a in partes: pon(t0,a)
hab=y.copy()
env=[round(float(min(1,np.sqrt(np.mean(hab[int(R*k/25):int(R*(k+1)/25)]**2))*7)),2) for k in range(int(tot*25))]
pon(INI-1.2,hojas(),.10); pon(ESP,hojas(1.6),.28); pon(ESP+.25,golpe(),.5)
u=fr[-1]; SUS=u['a']+u['d']*.62; pon(SUS,golpe(2,55),.6)
vi=ruido(tot+1,120,500)[:len(y)]; tt=np.arange(len(y))/R; y+=vi*.035*(1+.6*np.sin(tt*.9))
y=np.clip(y,-1,1).astype('<f4'); k=int(R*ESP); q=y[k-R:k]*0+vi[:R]*.03
def mp3(a,n): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-b:a','80k',D+'prueba3/web/'+n],input=a.astype('<f4').tobytes(),check=True)
mp3(y[:k],'1.mp3'); mp3(y[k:],'2.mp3'); mp3(np.concatenate([y[:k],vi[:int(R*HOLD)]*.035,y[k:]]),'video.mp3')
json.dump(dict(fr=fr,esp=ESP,hold=HOLD,sus=SUS,tot=tot,env=env),open(D+'prueba3/web/tiempos.json','w'),ensure_ascii=False); print(fr,ESP,SUS,tot)
