import cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
d='prueba3/'; W,H=2000,1333
A,B,C=[cv2.resize(cv2.imread(d+x+'.jpg'),(W,H),interpolation=cv2.INTER_AREA) for x in 'ABC']
zonas={'cape':(380,400,950,1260),'lobo':(930,180,1700,1100)}
def corta(a):
    X,n,q=a; x0,y0,x1,y1=zonas[q]
    D=np.abs(cv2.GaussianBlur(X,(0,0),1).astype(int)-cv2.GaussianBlur(B,(0,0),1)).max(2).astype(np.float32)
    z=np.zeros((H,W),np.uint8); z[y0:y1,x0:x1]=1
    m=((D>16)&(z>0)).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((13,13),np.uint8))
    c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=[k for k in c if cv2.contourArea(k)>2500]
    todo=np.zeros_like(m); cv2.drawContours(todo,c,-1,1,-1)
    # sombra = lo mismo que el fondo pero mas oscuro, con el mismo tono
    r=(X.astype(np.float32)+3)/(B.astype(np.float32)+3); r=cv2.GaussianBlur(r,(0,0),1.5)
    som=((r.max(2)<1.02)&((r.max(2)-r.min(2))<.17)).astype(np.uint8)
    ypie={'cape':1080,'lobo':985}[q]; som[:ypie]=0
    g=np.full((H,W),cv2.GC_BGD,np.uint8); g[todo>0]=cv2.GC_PR_FGD
    ero=cv2.erode(todo,np.ones((9,9),np.uint8)); e2=ero.copy(); e2[ypie:]=0; g[e2>0]=cv2.GC_FGD
    g[(todo>0)&(som>0)]=cv2.GC_PR_BGD
    y2=y1+30; sub=(slice(y0-20,y2),slice(x0-20,x1+20)); gs=g[sub].copy()
    cv2.grabCut(X[sub],gs,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
    f=np.zeros_like(m); f[sub]=((gs==1)|(gs==3)); f[:ypie-40]=todo[:ypie-40]   # arriba manda la diferencia
    f=cv2.morphologyEx(f,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    c,_=cv2.findContours(f,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); f[:]=0; cv2.drawContours(f,[max(c,key=cv2.contourArea)],-1,1,-1)
    al=cv2.GaussianBlur(cv2.erode(f,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.1)
    cv2.imwrite(f'{d}{q}-{n}.png',np.dstack([X,(al*255).astype(np.uint8)]))
    # sombra suave
    s=np.clip(1-(X.astype(np.float32).mean(2)+4)/(B.astype(np.float32).mean(2)+4),0,.75); s[(cv2.dilate(todo,np.ones((25,25),np.uint8))==0)|(f>0)]=0; s[:ypie]=0
    s=cv2.inpaint((s*255).astype(np.uint8),(cv2.dilate(f,np.ones((7,7),np.uint8))),5,cv2.INPAINT_TELEA); s[:ypie]=0
    s=cv2.GaussianBlur(s,(0,0),3); cv2.imwrite(f'{d}{q}-{n}-sombra.png',np.dstack([np.zeros((H,W,3),np.uint8),s]))
    return f
with ThreadPoolExecutor(4) as e: fs=list(e.map(corta,[(A,'A','cape'),(A,'A','lobo'),(C,'C','cape'),(C,'C','lobo')]))
# tronco: grabCut sobre B
g=np.full((H,W),cv2.GC_PR_BGD,np.uint8)
p=lambda l,v:cv2.fillPoly(g,[np.array(l)],v)
g[:,1250:]=cv2.GC_PR_BGD
p([(1480,0),(1590,250),(1660,560),(1700,800),(1600,960),(1300,1130),(1560,1190),(2000,1333),(2000,0)],cv2.GC_PR_FGD)
p([(1640,280),(1700,560),(1720,800),(1650,960),(1560,1050),(1700,1080),(1900,900),(1880,500),(1800,250)],cv2.GC_FGD)
p([(1000,230),(1480,330),(1590,480),(1600,760),(1500,900),(1300,1050),(1000,1050)],cv2.GC_BGD)
s=(slice(0,H),slice(1000,W)); gs=g[s].copy(); cv2.grabCut(B[s],gs,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
t=np.zeros((H,W),np.uint8); t[s]=((gs==1)|(gs==3))
L=(fs[1]|fs[3]); t[L>0]=0   # donde se ve el lobo, el arbol no tapa
for y in range(H):
    xs=np.flatnonzero(t[y,1560:]) ; 
    if len(xs): t[y,max(1700,1560+xs[0]):]=1
t=cv2.morphologyEx(t,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); 
n,lab,st,_=cv2.connectedComponentsWithStats(t); t=(lab==1+np.argmax(st[1:,4])).astype(np.uint8)
cv2.imwrite(d+'tronco.png',np.dstack([B,(cv2.GaussianBlur(t.astype(np.float32),(0,0),1)*255).astype(np.uint8)]))
# hoja de control sobre rosa
def ver(f,base=(200,80,255)):
    i=cv2.imread(d+f,-1).astype(np.float32); a=i[...,3:]/255; return (i[...,:3]*a+np.array(base,np.float32)*(1-a)).astype(np.uint8)
v=[ver('cape-A.png')[380:1270,350:970],ver('cape-C.png')[380:1270,350:970],ver('lobo-A.png')[180:1110,930:1700],ver('lobo-C.png')[180:1110,930:1700]]
cv2.imwrite(d+'control.jpg',cv2.hconcat([cv2.resize(i,(int(i.shape[1]*900/i.shape[0]),900)) for i in v]))
cv2.imwrite(d+'control2.jpg',cv2.hconcat([cv2.resize(ver('tronco.png'),(1000,666)),cv2.resize(ver('cape-A-sombra.png',(255,255,255)),(1000,666))]))
