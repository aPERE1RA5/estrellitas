# Dibujos provisionales del paseo de prueba del Reino, sacados de los fondos y objetos que ya tiene. Uso: recorta.py <fotos-privadas/reino> <raíz del proyecto> <salida> <carpeta con fresa, platano, uvas y estrella>
import cv2,sys,numpy as np
R,P,O=sys.argv[1:4]
def lee(n): return cv2.imread(f'{R}/{n}.webp',-1)
def guarda(n,i,q=86,mx=700):
    e=min(1,mx/max(i.shape[:2])); i=cv2.resize(i,None,fx=e,fy=e,interpolation=cv2.INTER_AREA) if e<1 else i; cv2.imwrite(f'{O}/{n}.webp',i,[cv2.IMWRITE_WEBP_QUALITY,q])
def caja(i):
    y,x=np.where(i[...,3]>20); return i[y.min():y.max()+1,x.min():x.max()+1]
def corta(f,x0,y0,x1,y1,poli=None,esc=1.6,espejo=None):
    """GrabCut sobre un trozo del fondo: lo que se separa del prado claro."""
    i=lee(f)[y0:y1,x0:x1,:3]; h,w=i.shape[:2]; m=np.full((h,w),cv2.GC_PR_BGD,np.uint8)
    if poli: p=np.array([[a-x0,b-y0] for a,b in poli]); z=np.zeros((h,w),np.uint8); cv2.fillPoly(z,[p],1); d=cv2.distanceTransform(z,cv2.DIST_L2,3); m[:]=cv2.GC_BGD; m[z>0]=cv2.GC_PR_FGD; m[d>14]=cv2.GC_FGD
    else:
        l=cv2.cvtColor(i,cv2.COLOR_BGR2LAB).astype(int); osc=l[...,0]<195; col=np.abs(l[...,1]-116)+np.abs(l[...,2]-150); m[osc|(col>26)]=cv2.GC_PR_FGD; m[(l[...,0]<165)|(col>40)]=cv2.GC_FGD; m[:4]=cv2.GC_BGD
    a,b=np.zeros((1,65)),np.zeros((1,65)); cv2.grabCut(i,m,None,a,b,4,cv2.GC_INIT_WITH_MASK); k=((m==1)|(m==3)).astype(np.uint8)*255
    k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); n,et,st,_=cv2.connectedComponentsWithStats(k); 
    for q in range(1,n):
        if st[q,4]<60: k[et==q]=0
    r=np.dstack([i,cv2.GaussianBlur(k,(0,0),.8)])
    if espejo is not None: d=r[:,espejo-x0:]; r=np.hstack([d[:,::-1],d])
    r=cv2.resize(r,None,fx=esc,fy=esc,interpolation=cv2.INTER_CUBIC); return caja(r)
def sin_borde(i,ancho=16,blanco=222):
    """Quita el borde blanco de pegatina: lo casi blanco que toca lo transparente."""
    i=cv2.copyMakeBorder(i,6,6,6,6,cv2.BORDER_CONSTANT,value=(0,0,0,0)); a=i[...,3]; bl=((i[...,:3].min(2)>blanco)&(a>0)).astype(np.uint8); fuera=(a<40).astype(np.uint8); f=fuera.copy()
    for _ in range(ancho): f=cv2.dilate(f,np.ones((3,3),np.uint8))&(bl|fuera)
    f=cv2.dilate(f,np.ones((3,3),np.uint8)); i=i.copy(); i[...,3]=np.minimum(a,cv2.GaussianBlur((1-f)*255,(0,0),.7)); return caja(i)
# cielo y colinas: el trozo sin arbol, en espejo para que siga a los lados
c=lee('fondo-reino-picnic')[130:500,590:1050,:3]; guarda('cielo',np.hstack([c[:,::-1],c]),84,1000)
# prado que se repite
g=lee('fondo-reino-mapa')[395:651,330:842,:3]; g=np.hstack([g,g[:,::-1]]); g=np.vstack([g,g[::-1]]); g=cv2.resize(g,(1024,1024)); suave=cv2.GaussianBlur(g.astype(np.float32),(0,0),90,borderType=cv2.BORDER_REFLECT); g=np.clip((g-suave)*1.25+g.reshape(-1,3).mean(0),0,255)
rng=np.random.default_rng(4)
def ruido(s,n=1024):
    r=rng.random((n,n)).astype(np.float32); r=np.tile(r,(3,3)); r=cv2.GaussianBlur(r,(0,0),s)[n:2*n,n:2*n]; return (r-r.mean())/r.std()
# camino: arena con borde irregular (1024 px = 12 m de ancho y de largo; el camino, 4,4 m)
X=np.abs((np.arange(1024)-511.5)/1024*12)[None,:].repeat(1024,0); an=2.2+.13*ruido(26)+.07*ruido(8); d=X-an
arena=np.array([150,200,228],np.float32)+ruido(30)[...,None]*5+ruido(3)[...,None]*2.2+ruido(90)[...,None]*4
borde=np.exp(-(d/.13)**2)[...,None]; dentro=1/(1+np.exp(d*16))[...,None]
t=g*(1-dentro)+arena*dentro; t=t*(1-.24*borde)+np.array([70,120,120])*.24*borde
for _ in range(70): # piedrecitas
    x,y=int(rng.integers(340,684)),int(rng.integers(12,1012)); r=int(rng.integers(3,9)); cv2.ellipse(t,(x,y+2),(r+1,int(r*.8)),0,0,360,(110,155,180),-1,cv2.LINE_AA); cv2.ellipse(t,(x,y),(r,int(r*.7)),0,0,360,tuple(int(v) for v in rng.integers(175,215,1).repeat(3)),-1,cv2.LINE_AA)
for _ in range(900): # hierba en el borde y suelta
    y=int(rng.integers(10,1014)); k=rng.random()<.6; x=int(511.5+(1 if rng.random()<.5 else -1)*((an[y,700]+rng.normal(0.02,.08))*1024/12 if k else rng.uniform(215,505))); l=int(rng.integers(6,15)); co=(int(rng.integers(70,105)),int(rng.integers(145,180)),int(rng.integers(120,150)))
    for q in (-1,0,1): cv2.line(t,(x,y),(int(np.clip(x+q*l*.5,0,1023)),max(0,y-l)),co,1,cv2.LINE_AA)
guarda('suelo',np.clip(t,0,255).astype(np.uint8),88,1024)
# arboles y arbustos
a=corta('fondo-reino-picnic',0,0,475,612,[(60,612),(60,0),(395,0),(420,40),(400,110),(415,150),(445,145),(470,190),(465,240),(425,265),(385,250),(395,290),(345,300),(330,335),(275,335),(245,325),(215,300),(180,350),(176,480),(188,545),(235,575),(205,600)],1.35,145)
h,w=a.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; copa=np.zeros((h,w),np.uint8) # redondea la copa, que llega cortada arriba
for k in range(9): an_=np.pi*(k/8); cv2.circle(copa,(int(w/2-np.cos(an_)*w*.33),int(h*.32-np.sin(an_)*h*.16)),int(w*.13),255,-1)
cv2.ellipse(copa,(w//2,int(h*.32)),(int(w*.36),int(h*.27)),0,0,360,255,-1); copa[int(h*.34):]=255; a[...,3]=np.minimum(a[...,3],cv2.GaussianBlur(copa,(0,0),1.5)); guarda('arbol1',caja(a))
guarda('arbol2',corta('fondo-reino-mapa',1090,548,1280,792,[(1175,790),(1182,735),(1150,732),(1122,715),(1098,680),(1096,640),(1110,625),(1106,600),(1122,585),(1148,580),(1158,560),(1190,553),(1220,565),(1235,580),(1254,588),(1264,605),(1260,622),(1270,642),(1262,662),(1268,682),(1256,700),(1250,715),(1240,738),(1205,735),(1203,790)],2.6))
guarda('arbol3',corta('fondo-reino-mapa',955,632,1125,853,[(1036,852),(1038,798),(1008,800),(985,790),(975,765),(962,745),(980,715),(982,685),(1005,670),(1018,645),(1043,640),(1068,655),(1080,678),(1105,690),(1108,722),(1120,745),(1112,785),(1085,798),(1055,798),(1055,852)],2.6))
guarda('cipres',corta('fondo-reino-jardin',1030,38,1172,215,[(1040,185),(1042,140),(1055,100),(1072,85),(1085,60),(1103,44),(1122,62),(1138,90),(1152,115),(1160,150),(1165,185),(1140,212),(1060,205)],2.6))
guarda('seto',corta('fondo-reino-mapa',75,225,250,315,[(80,295),(82,270),(105,245),(135,232),(165,238),(195,235),(215,255),(238,275),(242,298),(210,308),(120,312)],2.6))
for n,f,x0,y0,x1 in (('flores2','jardin',735,645,1052),('flores3','picnic',0,630,232),('flores4','picnic',965,590,1280)): # matas en espejo: así no se ve el corte del borde del dibujo
    i=lee('fondo-reino-'+f); z=corta('fondo-reino-'+f,x0,y0,x1,853); m=z[:,::-1]; r=np.hstack([m[:,:-6],z[:,6:]] if x0==0 else [z[:,:-6],m[:,6:]]); h,w=r.shape[:2]; x=np.minimum(np.arange(w),np.arange(w)[::-1])/(w*.09); r[...,3]=(r[...,3]*np.clip(x,0,1)[None,:]*np.clip(np.arange(h)[::-1]/(h*.07),0,1)[:,None]).astype(np.uint8); guarda(n,r)
# arco: el anillo de flores del dibujo del jardin
i=lee('reino-parada-jardin'); z=np.zeros(i.shape[:2],np.uint8); l=cv2.cvtColor(i[...,:3],cv2.COLOR_BGR2LAB).astype(int)
cv2.fillPoly(z,[np.array([(92,352),(80,290),(80,245),(82,190),(88,150),(115,95),(170,76),(215,60),(255,55),(305,62),(385,90),(392,150),(412,190),(414,250),(408,300),(402,352)]),np.array([(182,352),(178,300),(166,262),(182,190),(212,142),(255,130),(300,142),(322,180),(340,240),(338,300),(328,352)])],1)
k=((z>0)&((l[...,0]<196)|(np.abs(l[...,1]-123)+np.abs(l[...,2]-132)>26))).astype(np.uint8)*255; k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)); n,et,st,_=cv2.connectedComponentsWithStats(k)
for q in range(1,n):
    if st[q,4]<40: k[et==q]=0
guarda('arco',caja(cv2.resize(np.dstack([i[...,:3],cv2.GaussianBlur(k,(0,0),.6)]),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)),88,800)
for n in ('flor-1','flor-2','flor-3','flor-4','unicornio','unicornio-feliz','castillo','joya-1'): guarda(n,sin_borde(lee('reino-'+n)))
for n,f in (('conejo','gato/3-marron'),('conejo2','gato/3-blanco'),('mariposa','caperucita/o-mariposa')):
    guarda(n,caja(cv2.imread(f'{P}/cuentos/{f}.webp',-1)),86,360)
for n in ('fresa','platano','uvas','estrella'): guarda(n,sin_borde(cv2.imread(f'{sys.argv[4]}/{n}.webp',-1),46,198),86,256)
