# El conejito de estrellas: los mismos dibujos del conejito del Jardín (jardin.py), pasados a cielo de noche como el gato de la AD-2.
# Uso: conejo.py <carpeta con con-*.webp> <salida>
import cv2,sys,numpy as np
D,O=sys.argv[1:3]; R=np.random.RandomState(5)
def mancha(h,w,q): return cv2.resize(cv2.GaussianBlur(R.rand(q,q).astype(np.float32),(0,0),1),(w,h),interpolation=cv2.INTER_CUBIC)
def estrella(im,x,y,r,k):
    P=[]
    for i in range(k*2): a=-np.pi/2+i*np.pi/k; q=r if i%2==0 else r*(.45 if k==5 else .28); P.append([(x+q*np.cos(a))*16,(y+q*np.sin(a))*16])
    P=np.array(P,np.int32); cv2.fillPoly(im,[P],(150,225,255),cv2.LINE_AA,4)
    if k==5: cv2.polylines(im,[P],True,(90,165,215),1,cv2.LINE_AA,4)
# dónde van las estrellas grandes de cada postura (en tanto por uno), lejos de la cara
SITIO={'con-salta':[(.42,.27,8,5),(.47,.60,9,5),(.62,.52,8,4),(.55,.76,8,4),(.37,.70,7,5),(.28,.52,6,4),(.85,.80,7,4),(.46,.90,6,4),(.14,.53,5,4),(.57,.05,5,4),(.92,.44,5,4)],
'con-corre':[(.62,.30,8,5),(.45,.55,9,5),(.58,.66,8,4),(.40,.72,6,4),(.62,.50,6,4),(.12,.85,6,4),(.52,.90,6,4),(.53,.21,5,4),(.22,.14,6,4),(.80,.47,5,4)],
'con-espalda':[(.50,.28,9,5),(.30,.62,9,5),(.70,.60,8,4),(.28,.80,7,4),(.75,.78,8,5),(.42,.40,5,4),(.62,.70,5,4),(.17,.12,6,4),(.84,.14,6,4)],
'con-asoma':[(.52,.33,8,5),(.24,.75,7,4),(.62,.72,8,5),(.40,.90,6,4),(.72,.86,6,4),(.20,.86,6,5),(.80,.70,5,4)]}
for n,L in SITIO.items():
    i=cv2.imread(f'{D}/{n}.webp',-1); h,w=i.shape[:2]; bgr=i[...,:3]; a=i[...,3]; hsv=cv2.cvtColor(bgr,cv2.COLOR_BGR2HSV); H,S,V=[hsv[...,k].astype(np.float32) for k in range(3)]
    g=cv2.cvtColor(bgr,cv2.COLOR_BGR2GRAY).astype(np.float32)/255; g=np.clip((g-.12)/.8,0,1)**1.15
    x=np.array([0,.3,.62,1]); m,q=mancha(h,w,6),mancha(h,w,5); m=(m-m.min())/(m.max()-m.min()); q=(q-q.min())/(q.max()-q.min())
    azul=np.dstack([np.interp(g,x,v) for v in ([88,178,226,255],[44,108,170,232],[34,92,150,226])]); lila=np.dstack([np.interp(g,x,v) for v in ([88,172,226,255],[36,92,158,226],[44,122,184,238])])
    c=azul*(1-m[...,None])+lila*m[...,None]; c*=(.9+.2*q)[...,None]
    s=lambda v: cv2.GaussianBlur(v.astype(np.float32),(0,0),1.2)[...,None]
    lazo=s((H>92)&(H<125)&(S>70)); y=np.dstack([np.interp(g,x,v) for v in ([60,96,150,215],[70,170,222,246],[92,214,250,255])]); c=c*(1-lazo)+y*lazo # el lazo, dorado
    rosa=s(((H<9)|(H>168))&(S>38)&(V>175)); c=c*(1-.62*rosa)+bgr*.62*rosa # orejas, nariz y almohadillas
    ojo=s(g<.10)*.5; c=c*(1-ojo)+bgr*ojo
    c=np.clip(c,0,255).astype(np.uint8).copy(); den=cv2.erode(a,np.ones((13,13),np.uint8))>200
    for _ in range(70):
        X,Y=R.randint(4,w-4),R.randint(4,h-4)
        if den[Y,X] and lazo[Y,X,0]<.1 and rosa[Y,X,0]<.2: cv2.circle(c,(X,Y),1,(215,238,255),-1,cv2.LINE_AA)
    for X,Y,r,k in L: estrella(c,X*w,Y*h,r,k)
    cv2.imwrite(f'{O}/{n.replace("con-","cn-")}.webp',np.dstack([c,a]),[cv2.IMWRITE_WEBP_QUALITY,86]); print(n,w,h)
