# El Jardín del Reino: prepara las láminas de la orden AA. Uso: jardin.py <carpeta con AA-*.jpg> <salida>
import cv2,sys,numpy as np
E,O=sys.argv[1:3]
def lee(n): return cv2.imread(f'{E}/{n}.jpg')
def guarda(n,i,q=86): cv2.imwrite(f'{O}/{n}.webp',i,[cv2.IMWRITE_WEBP_QUALITY,q]); print(n,i.shape)
# cielo: sin el borde de papel ni las matas de delante (el camino empieza donde acaban las colinas)
i=lee('AA-4'); h,w=i.shape[:2]; guarda('cielo',cv2.resize(i[int(h*.02):int(h*.86),int(w*.025):int(w*.975)],(1536,1024*3//4*1),interpolation=cv2.INTER_AREA))
# suelo: se repite hacia delante, asi que el final se funde con el principio
i=lee('AA-5'); h,w=i.shape[:2]; i=i[int(h*.03):int(h*.97),int(w*.03):int(w*.97)].astype(np.float32); h=i.shape[0]; s=int(h*.12)
k=np.clip((np.arange(s)/s-.5)*1.6+.5,0,1)[:,None,None]; r=i[:h-s].copy(); r[:s]=i[:s]*k+i[h-s:]*(1-k)
base=cv2.GaussianBlur(r,(0,0),160,borderType=cv2.BORDER_REFLECT).mean((1,),keepdims=True); r=r*(1+(base.mean(0,keepdims=True)/base-1)*.8) # misma luz de arriba abajo, para que no se vean franjas
guarda('suelo',cv2.resize(np.clip(r,0,255).astype(np.uint8),(1024,1024),interpolation=cv2.INTER_AREA),88)
