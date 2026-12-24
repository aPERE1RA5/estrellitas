# Portada de El gato con botas, montada con los dibujos del propio cuento (las dos de Gemini no valieron).
# python3 portada-gato.py <carpeta de láminas> <carpeta de recortes> <salida.jpg>
import sys,cv2,numpy as np
L,REC,SALE=sys.argv[1:4]
from scipy import ndimage as nd
W,H=1500,2000; EX=H-1664
G=cv2.imread(L+'/G-1.jpg')[:,996:2496].astype(np.float32)
# cielo: lo claro que llega hasta arriba
g=cv2.GaussianBlur(G,(0,0),1.2); cl=(g.min(2)>150)&(np.arange(1664)[:,None]<590); l,_=nd.label(cl); sky=nd.binary_fill_holes(l==l[30,100]); sky[600:]=0; sky=nd.binary_erosion(sky,iterations=1)
arr=np.zeros((H,W,3),np.float32); arr[EX:]=G
R=np.repeat(cv2.GaussianBlur(G[20:90].mean(0,keepdims=True),(0,0),60),EX+80,0); arr[:EX+80]=R; k=np.clip((np.arange(H)-EX-8)/70,0,1)[:,None,None]; arr[EX:EX+80]=(arr[EX:EX+80]*(1-k[EX:EX+80])+G[:80]*k[EX:EX+80])
rg=np.random.default_rng(3).normal(0,1,(H,W)).astype(np.float32); gr=cv2.GaussianBlur(rg,(0,0),1.3); arr[:EX+40]+=gr[:EX+40,:,None]*5
m=np.zeros((H,W),np.float32); m[EX:]=sky; m[:EX]=1; m=cv2.GaussianBlur(m,(0,0),.8)
# atardecer suave: el cielo hacia dorado y rosa
y=np.linspace(0,1,H)[:,None,None]; oro=np.array([150,205,255],np.float32); f=np.clip((y-.05)/.37,0,1)*.42; arr=arr*(1-m[...,None]*f)+(arr*oro/255*1.02)*(m[...,None]*f)
def pon(n,x,yb,esc,mask=None,espejo=False):
    i=cv2.imread(f'{REC}/{n}.webp',-1); i=cv2.resize(i,None,fx=esc,fy=esc,interpolation=cv2.INTER_CUBIC if esc>1 else cv2.INTER_AREA); i=i[:,::-1] if espejo else i
    h,w=i.shape[:2]; x0,y0=int(x-w/2),int(yb-h); a,b=max(0,x0),max(0,y0); c,d=min(W,x0+w),min(H,y0+h); i=i[b-y0:d-y0,a-x0:c-x0].astype(np.float32); al=i[...,3:]/255
    if mask is not None: al=al*mask[b:d,a:c,None]
    arr[b:d,a:c]=arr[b:d,a:c]*(1-al)+i[...,:3]*al
def sombra(x,yy,w,h,q):
    global arr
    s=np.zeros((H,W),np.float32); cv2.ellipse(s,(int(x),int(yy)),(w,h),0,0,360,1,-1); s=cv2.GaussianBlur(s,(0,0),h*.7)[...,None]*q; arr=arr*(1-s)+np.array([30,48,70],np.float32)*s
import sys

MATA=[(1925,1395),(1935,1370),(1960,1330),(1975,1300),(2005,1310),(1995,1265),(2020,1245),(2055,1240),(2052,1210),(2075,1198),(2100,1212),(2125,1200),(2150,1215),(2195,1228),(2200,1260),(2230,1250),(2250,1235),(2275,1225),(2250,1200),(2275,1180),(2270,1140),(2300,1130),(2310,1100),(2350,1083),(2380,1100),(2395,1120),(2420,1095),(2450,1110),(2460,1140),(2520,1155),(2520,1664),(1925,1664)]
b=np.ones((H,W),np.uint8); cv2.fillPoly(b,[np.array([(x-996,y+EX) for x,y in MATA])],0); b=cv2.GaussianBlur(b.astype(np.float32),(0,0),1.2); b[1735:]=0
pon('8-ogro',1215,1740,.88,b)
E=cv2.imread(L+'/E-2.jpg')[:700,:970]; P=[(0,0),(960,0),(960,50),(945,90),(925,115),(890,110),(860,140),(810,120),(800,150),(815,225),(790,230),(770,240),(720,240),(725,205),(680,225),(640,215),(645,190),(600,185),(590,150),(560,140),(580,230),(545,280),(540,310),(515,310),(495,270),(440,270),(420,305),(395,300),(410,262),(365,235),(370,200),(300,245),(243,300),(237,330),(231,380),(228,420),(212,455),(203,480),(196,540),(196,668),(20,668),(70,600),(100,500),(130,420),(130,320),(110,295),(90,290),(50,335),(15,325),(0,300)]
q=np.zeros(E.shape[:2],np.uint8); cv2.fillPoly(q,[np.array(P)],1); q[(E.min(2)>158)&(np.arange(700)[:,None]<500)]=0; q=cv2.erode(q,np.ones((2,2),np.uint8)); q=nd.binary_opening(q,iterations=1); l,n=nd.label(q); t=nd.sum(q,l,range(1,n+1)); q=np.isin(l,[i+1 for i in range(n) if t[i]>300]).astype(np.float32); q[600:]*=np.clip((666-np.arange(600,700))/26,0,1)[:,None]
z=1.6; M=np.float32([[z,0,-70],[0,1.72,-6]]); qa=cv2.warpAffine(q,M,(W,H),flags=cv2.INTER_CUBIC).clip(0,1)[...,None]; ea=cv2.warpAffine(E,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32); arr=arr*(1-qa)+ea*qa
O=cv2.imread(L+'/G-1.jpg')[1180:1420,1900:2225].astype(np.float32); u=np.zeros(O.shape[:2],np.uint8); cv2.fillPoly(u,[np.array([(x-1900,y-1180) for x,y in MATA[:16]]+[(325,60),(325,240),(25,240)])],1); u=cv2.GaussianBlur(cv2.erode(u,np.ones((2,2),np.uint8)).astype(np.float32),(0,0),.7)
fila=np.arange(240)[:,None]+7*np.sin(np.arange(325)/9)[None]; u*=np.clip((214-fila)/16,0,1); O=O[:,::-1]; u=u[:,::-1]; Q=np.float32([[1.35,0,-12],[0,1.35,905]]); ua=cv2.warpAffine(u,Q,(W,H),flags=cv2.INTER_CUBIC).clip(0,1)[...,None]; oa=cv2.warpAffine(O,Q,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); arr=arr*(1-ua)+oa*ua
sombra(600,1880,330,36,.75); pon('3-gatoC',590,1890,1.3)
# una vineta suave, como en las otras portadas
arr=arr[:1960,:1470]; H,W=1960,1470; yy,xx=np.mgrid[0:H,0:W]; v=np.clip(np.hypot((xx-W/2)/(W/2),(yy-H/2)/(H/2))-.85,0,1)[...,None]; arr=arr*(1-v*.45)
cv2.imwrite(SALE,np.clip(arr,0,255).astype(np.uint8),[1,95])
