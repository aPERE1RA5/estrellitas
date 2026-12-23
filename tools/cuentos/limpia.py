import cv2,numpy as np
from scipy import ndimage as nd
d='prueba3/'; W,H=2000,1333
B=cv2.resize(cv2.imread(d+'B.jpg'),(W,H),interpolation=cv2.INTER_AREA)
v=[]
for n in ('cape-A','cape-C','lobo-A','lobo-C'):
    i=cv2.imread(d+n+'.png',-1); X=i[...,:3]; f=i[...,3]>127
    S=cv2.bilateralFilter(X,7,30,5).astype(int); b,g,r=S[...,0],S[...,1],S[...,2]
    D=np.abs(S-cv2.bilateralFilter(B,7,30,5).astype(int)).max(2); frio=np.maximum(g,b)-r
    if n[0]=='l':
        fondo=(frio>16)&~((b-r<30)&(np.indices(f.shape)[1]>1480)&(np.indices(f.shape)[0]>560)); dentro=(frio>24)
    else:
        fondo=((frio>3)&(S.max(2)>62))|((D<38)&(S.max(2)>75)&(np.indices(f.shape)[0]<1090)); dentro=np.zeros_like(f)
    fondo&=f
    lab,k=nd.label(fondo|~f); quita=(lab==lab[5,5])&f
    l2,k2=nd.label(dentro&f); 
    if k2:
        t=nd.sum(dentro&f,l2,range(1,k2+1)); quita|=np.isin(l2,1+np.flatnonzero(t>500))
    m=(f&~quita).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
    lab,k=nd.label(m); t=nd.sum(m,lab,range(1,k+1)); m=(lab==1+np.argmax(t)).astype(np.uint8)
    if n[0]=='c':
        h,_=nd.label(1-m); fuera=h==h[5,5]; m=(~fuera).astype(np.uint8)
    a=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1)
    # color del borde: el del interior, para que no quede filo
    dent=cv2.erode(m,np.ones((3,3),np.uint8)); idx=nd.distance_transform_edt(dent==0,return_distances=False,return_indices=True); Xb=X[idx[0],idx[1]]
    cv2.imwrite(d+n+'-limpio.png',np.dstack([Xb,(a*255).astype(np.uint8)]))
    y=(Xb*a[...,None]+np.array((200,80,255))*(1-a[...,None])).astype(np.uint8)
    v.append(y[380:1270,350:970] if n[0]=='c' else y[180:1110,930:1700])
cv2.imwrite(d+'control.jpg',cv2.hconcat([cv2.resize(i,(int(i.shape[1]*900/i.shape[0]),900)) for i in v]))
