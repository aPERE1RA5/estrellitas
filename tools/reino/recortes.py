# Lo común para recortar las láminas de la orden AB (lo usan palacio.py y palacio2.py)
import cv2,sys,json,numpy as np
E,O,P=sys.argv[1:4]
def lee(n): return cv2.imread(f'{E}/{n}.jpg' if str(n).startswith(('AC','AD','AE','AF','AG','AT')) else f'{E}/AB-{n}.jpg')
def guarda(n,i,q=86,d=O): cv2.imwrite(f'{d}/{n}.webp',i,[cv2.IMWRITE_WEBP_QUALITY,q]); print(n,i.shape,end=' · ')
def papel(i,huecos,f,umbral=236,salvo=(0,0,0,0)):
    """Lo que es papel: lo blanco que toca el borde y los huecos señalados (o todos los de más de `huecos` píxeles, si es un número)."""
    bl=(i.min(2)>umbral).astype(np.uint8); n,et,st,ce=cv2.connectedComponentsWithStats(bl,connectivity=4); fuera=et==et[3,3]; x0,y0,x1,y1=salvo
    if isinstance(huecos,int):
        for q in range(1,n):
            if st[q,4]>huecos and not (x0<ce[q][0]/f<x1 and y0<ce[q][1]/f<y1): fuera|=et==q # `salvo`: los ojos y los dientes
    else:
        for x,y in huecos:
            q=et[int(y*f),int(x*f)]; assert q>0,(x,y); fuera|=et==q
    return fuera
def saca(n,caja,nom,alto,huecos=(),q=84,d=O,umbral=236,giro=0,encima=None,suelto=False,borra=(),salvo=(0,0,0,0)):
    i=lee(n); f=i.shape[1]/1000; a=1-papel(i,huecos,f,umbral,salvo).astype(np.uint8); x0,y0,x1,y1=[int(v*f) for v in caja]
    if encima: i=encima(i,f)
    for b in borra: X0,Y0,X1,Y1=[int(v*f) for v in b]; a[Y0:Y1,X0:X1]=0
    a=a[y0:y1,x0:x1].copy(); j=i[y0:y1,x0:x1]; m,g,st,_=cv2.connectedComponentsWithStats(a); g0=1+st[1:,4].argmax()
    for k in range(1,m):
        if k!=g0 and (not suelto or st[k,4]<60): a[g==k]=0
    a=cv2.erode(a,np.ones((3,3),np.uint8)); col=cv2.inpaint(j,cv2.dilate(1-a,np.ones((3,3),np.uint8))&cv2.dilate(a,np.ones((7,7),np.uint8)),3,cv2.INPAINT_TELEA); al=cv2.GaussianBlur(a*255,(0,0),.8)
    r=np.dstack([col,al])
    if giro:
        h,w=al.shape; M=cv2.getRotationMatrix2D((w/2,h/2),giro,1); r=cv2.warpAffine(cv2.copyMakeBorder(r,200,200,200,200,cv2.BORDER_CONSTANT),cv2.getRotationMatrix2D((w/2+200,h/2+200),giro,1),(w+400,h+400),flags=cv2.INTER_CUBIC); x0-=200; y0-=200
    y,x=np.where(r[...,3]>20); Y0,Y1,X0,X1=y.min(),y.max()+1,x.min(),x.max()+1; r=r[Y0:Y1,X0:X1]; k=min(1,alto/r.shape[0]); guarda(nom,cv2.resize(r,None,fx=k,fy=k,interpolation=cv2.INTER_AREA),q,d)
    c=[round(float(v),1) for v in ((x0+X0)/f,(y0+Y0)/f,(x0+X1)/f,(y0+Y1)/f)]; CAJA[nom]=c; return c
CAJA={}
