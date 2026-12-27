# El estante del escondite, vacío (para que ella pueda llevarse los tarros): `esc-balda`, sacada de la propia lámina. Uso, después de bahia_calcos2.py: bahia_estante.py <dibujos/bahia>
# Pared: la de encima, bajada. Balda: su madera, estirada a lo largo con sus vetas.
import sys, cv2, numpy as np
O=sys.argv[1]
im=cv2.imread(O+'/esc.webp')[...,:3]; H,W=im.shape[:2]; P=lambda l: (np.float32(l)/2+[1030,420]).astype(np.int32)
f=im.astype(np.float32); m=np.zeros((H,W),np.uint8)
# los tarros, con su halo
cv2.fillPoly(m,[P([(128,226),(240,226),(430,258),(620,280),(760,305),(912,318),(925,560),(905,600),(760,592),(620,555),(500,520),(400,490),(300,458),(200,428),(138,405)])],255)
trasera=[(128,372),(330,408),(560,452),(780,498),(925,530)]
pared=np.zeros((H,W),np.uint8); cv2.fillPoly(pared,[P([(100,200)]+trasera+[(930,200)])],255); pared&=m
balda=m&~pared
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
# pared: lo de encima, bajado (sin el arañazo ni la clavija, que se verían dos veces)
q=np.zeros((H,W),np.uint8); cv2.fillPoly(q,[P([(800,300),(815,225),(850,160),(880,30),(970,25),(960,215),(900,230),(840,300)]),P([(170,-10),(270,-10),(270,130),(230,130)])],255); lim=cv2.inpaint(im,q,5,cv2.INPAINT_TELEA).astype(np.float32); gr=cv2.GaussianBlur(np.random.default_rng(3).normal(0,1,(H,W)).astype(np.float32),(0,0),sigmaX=14,sigmaY=.8); lim+=(gr/gr.std()*5*(q>0))[...,None]
d=95.; up=cv2.remap(lim,xx,yy-d,cv2.INTER_LINEAR)
r=f.copy(); r[pared>0]=up[pared>0]
# balda: la madera que se ve al final del estante, estirada a lo largo
src=np.float32([[920,545],[1100,604],[1100,626],[850,640]])/2+np.float32([1030,420]); 
dst=np.float32([[128,372],[925,530],[850,648],[80,388]])/2+np.float32([1030,420])
T=cv2.getPerspectiveTransform(src.astype(np.float32),dst.astype(np.float32)); w=cv2.warpPerspective(f,T,(W,H),flags=cv2.INTER_CUBIC)
ve=gr*0; ve=cv2.GaussianBlur(np.random.default_rng(5).normal(0,1,(H,W)).astype(np.float32),(0,0),sigmaX=26,sigmaY=.9); ve=cv2.warpAffine(ve,cv2.getRotationMatrix2D((W*.7,H*.45),-14,1),(W,H)); w=cv2.GaussianBlur(w,(0,0),6)*.35+np.float32([62,122,178])*.65; w+=(ve/ve.std()*9)[...,None]; w-=(np.float32([30,34,34])*np.clip((ve/ve.std()-1.7)*2,0,1)[...,None]*1.6)
r[balda>0]=w[balda>0]
r8=np.clip(r,0,255).astype(np.uint8)
cv2.polylines(r8,[P(trasera)],False,(28,40,58),3,cv2.LINE_AA)
a=cv2.GaussianBlur(cv2.erode(m,np.ones((5,5),np.uint8)),(0,0),3)[...,None]/255.
y=f*(1-a)+r8*a
x0,x1,y0,y1=1080,1510,520,735; q=np.dstack([y[y0:y1,x0:x1],a[y0:y1,x0:x1]*255]).astype(np.uint8); cv2.imwrite(O+'/esc-balda.webp',q,[cv2.IMWRITE_WEBP_QUALITY,86]); print(q.shape,x0/1.8,x1/1.8,y0/1.8,y1/1.8)
