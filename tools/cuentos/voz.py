# Todas las frases del guion, una por archivo y numeradas como en el guion para grabar. Uso: voz.py <modelo.onnx> <salida>
import warnings; warnings.filterwarnings('ignore')
import re,json,subprocess,sys,numpy as np
from piper import PiperVoice, SynthesisConfig
M,O=sys.argv[1:3]; R=22050; v=PiperVoice.load(M); TONO={'Narradora':0,'Caperucita':1.5,'Mamá':.5,'Abuela':-1,'Cazador':-1.8,'Lobo':-2.5}
s=open('docs/disenos/cuentos.md').read(); s=s[s.index('### 1.'):]; F=[]
for esc in re.split(r'### ',s)[1:]:
    for q,ve,vol,p,t in re.findall(r'- (\S+) \(([\d.]+), ([\d.]+), ([\d.]+)\): (.+)',esc): F.append(dict(e=int(esc[0]),q=q,t=t,ve=float(ve),vol=float(vol),p=float(p)))
def una(x):
    i,o=x; f=2**(TONO[o['q']]/12); a=np.concatenate([np.concatenate([c.audio_float_array,np.zeros(int(R*.3))]) for c in v.synthesize(o['t'],SynthesisConfig(speaker_id=1,length_scale=o['ve']))])[:-int(R*.25)]
    a=(a*o['vol']*.8).astype('<f4'); fl=[] if f==1 else ['-af',f'asetrate={int(R*f)},aresample={R},atempo={1/f:.4f}']
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-',*fl,'-b:a','56k',f'{O}/{i}.mp3'],input=a.tobytes(),check=True)
for x in enumerate(F,1): una(x)
json.dump({i:dict(e=o['e'],q=o['q'],t=o['t'],p=o['p']) for i,o in enumerate(F,1)},open(O+'/frases.json','w'),ensure_ascii=False); print(len(F))
