# Pegatinas de cada cuento (peg-1…3.webp, 512 px con transparencia), sacadas de sus personajes. Uso: pegatinas.py <carpeta de cuentos/> [cuentos…]
import cv2,sys,numpy as np
D=sys.argv[1]
PEG=dict(caperucita=['4-capeA','8-dosD','8-cazB'],cerditos=['P-peqC','M-medC','L-mayC'],gato=['7-gatoF','10-novios','10-raton'],hansel=['d-abrazo','c-vuela','k-puno'])
NOMBRE={('caperucita',2):'peg-2b'} # una pegatina ya publicada que se corrige cambia de nombre (como en `dibujosPeg` de core/cuentos.js): la vieja sigue guardada en la tablet
HUECO={'8-dosD':[[(137,528),(161,526),(164,545),(169,565),(165,571),(167,588),(172,614),(140,617),(139,590),(138,566),(135,562)],[(353,593),(387,591),(385,611),(374,622),(368,634),(361,630),(361,622),(355,618)]],
 '8-cazB':[[(166,428),(176,442),(188,458),(197,470),(198,490),(196,505),(196,525),(194,540),(202,550),(202,565),(206,585),(203,600),(203,630),(86,630),(82,612),(76,590),(80,575),(92,560),(104,548),(110,535),(113,515),(122,500),(134,485),(145,460),(156,442)]]} # se veia el campo entre las piernas
for c,l in PEG.items():
    if len(sys.argv)>2 and c not in sys.argv[2:]: continue
    for k,n in enumerate(l,1):
        i=cv2.imread(f'{D}/{c}/{n}.webp',-1)
        if n=='c-vuela': i=i[:i.shape[0]//2,:i.shape[1]//3]; y,x=np.where(i[...,3]>20); i=i[y.min():y.max()+1,x.min():x.max()+1]
        if n in HUECO: m=np.full(i.shape[:2],255,np.uint8); cv2.fillPoly(m,[np.array(h) for h in HUECO[n]],0); i[...,3]=np.minimum(i[...,3],cv2.GaussianBlur(m,(0,0),.9))
        e=496/max(i.shape[:2]); a=i[...,3:]/255.; p=np.dstack([i[...,:3]*a,a*255]).astype(np.float32); p=cv2.resize(p,None,fx=e,fy=e,interpolation=cv2.INTER_AREA if e<1 else cv2.INTER_CUBIC); q=np.zeros((512,512,4),np.float32); y,x=(512-p.shape[0])//2,(512-p.shape[1])//2; q[y:y+p.shape[0],x:x+p.shape[1]]=p
        q[...,:3]/=np.maximum(q[...,3:]/255,1e-3); cv2.imwrite(f"{D}/{c}/{NOMBRE.get((c,k),f'peg-{k}')}.webp",np.clip(q,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
