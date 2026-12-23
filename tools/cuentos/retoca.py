import cv2,numpy as np
import sys; o=sys.argv[1]+'/'  # despues de recorta2.py: quita restos del pajaro verde, saca el frente de la cesta y junta las cajas
i=cv2.imread(o+'2-verde.webp',-1); h,w=i.shape[:2]; k=cv2.cvtColor(i[...,:3],cv2.COLOR_BGR2HSV)[...,1]
c=((k<88)&(i[...,3]>0)).astype(np.uint8); c[int(h*.36):]=0; c[int(h*.2):,int(w*.2):]=0
from scipy import ndimage as nd
l,_=nd.label(c|(i[...,3]<40)); q=(l==l[0,-1])|(l==l[0,0]); q=cv2.dilate((q&(c>0)).astype(np.uint8),np.ones((2,2),np.uint8)); i[...,3][q>0]=0
l,k=nd.label(i[...,3]>60); t=nd.sum(i[...,3]>60,l,range(1,k+1)); i[...,3][nd.grey_dilation(l,3)!=1+int(np.argmax(t))]=0
cv2.imwrite(o+'2-verde.webp',i,[cv2.IMWRITE_WEBP_QUALITY,88])
b=cv2.imread(o+'o-cesta.webp',-1); H,W=b.shape[:2]; P=[(0,.47),(.05,.525),(.2,.571),(.5,.6),(.8,.571),(.965,.488),(1,.46),(1,1),(0,1)]
m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.array([(int(x*W),int(y*H)) for x,y in P])],255); b[...,3]=np.minimum(b[...,3],cv2.GaussianBlur(m,(0,0),1)); cv2.imwrite(o+'o-cestaF.webp',b,[cv2.IMWRITE_WEBP_QUALITY,88])
import json,glob; c={}
for q in glob.glob(o+'cajas-*.json'): c|=json.load(open(q))
c['o-cestaF']=c['o-cesta']; json.dump(c,open(o+'cajas.json','w')); print({k:v for k,v in c.items() if k[0]!='o'}); print({k:v[2:] for k,v in c.items() if k[0]=='o'})
