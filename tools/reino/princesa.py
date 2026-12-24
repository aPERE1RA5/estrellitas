# Separa en piezas a la princesa de espaldas (AA-1) y recorta sus posturas (AA-2 y AA-3). Sus láminas son de la familia: nada de esto va al repositorio.
# Uso: princesa.py <carpeta con AA-1..3.jpg> <salida>. Medidas en una lámina de 2000 de ancho. Deja cada pieza en ella-*.webp y sus cajas en ella.json.
import cv2,sys,json,numpy as np
E,O=sys.argv[1:3]; caja={}
def lee(n): return cv2.imread(f'{E}/{n}.jpg')
def fondo(i,f,huecos):
    """Transparente: el papel que toca el borde y los huecos señalados."""
    h,w=i.shape[:2]; bl=(i.min(2)>236).astype(np.uint8); n,et=cv2.connectedComponents(bl,connectivity=4); fuera=et==et[2,2]
    for x,y in huecos:
        q=et[int(y*f),int(x*f)]; assert q>0,(x,y); fuera|=et==q
    m=cv2.dilate(fuera.astype(np.uint8),np.ones((3,3),np.uint8)); return cv2.GaussianBlur((1-m)*255,(0,0),.9)
def poli(i,f,p):
    z=np.zeros(i.shape[:2],np.uint8); cv2.fillPoly(z,[(np.array(p)*f).astype(np.int32)],255,cv2.LINE_AA); return z
def guarda(n,i,a,f,margen=0,esc=1,mx=760):
    n_,et,st,_=cv2.connectedComponentsWithStats((a>90).astype(np.uint8)); a=np.where(cv2.dilate((et==1+st[1:,4].argmax()).astype(np.uint8),np.ones((5,5),np.uint8))>0,a,0).astype(np.uint8) # solo el trozo grande
    y,x=np.where(a>20); x0,x1,y0,y1=x.min()-margen,x.max()+1+margen,y.min(),y.max()+1; r=np.dstack([i,a]); r=cv2.copyMakeBorder(r,0,0,60,60,cv2.BORDER_CONSTANT)[y0:y1,x0+60:x1+60]
    e=min(1,mx/max(r.shape[:2])); caja[n]=[round(v/f,1) for v in (x0,y0,x1,y1)]
    # color de los bordes: el de dentro, para que no quede un hilo blanco
    b=cv2.dilate((r[...,3]<200).astype(np.uint8),np.ones((3,3),np.uint8)); c=cv2.inpaint(r[...,:3],cv2.dilate(b,np.ones((3,3),np.uint8))&(cv2.dilate((r[...,3]>=200).astype(np.uint8),np.ones((9,9),np.uint8))),3,cv2.INPAINT_TELEA); r=np.dstack([np.where((r[...,3]<200)[...,None],c,r[...,:3]),r[...,3]])
    cv2.imwrite(f'{O}/ella-{n}.webp',cv2.resize(r,None,fx=e,fy=e,interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,90])
i=lee('AA-1'); f=i.shape[1]/2000; Z=lambda p:[(1130+x/2,560+y/2) for x,y in p]
a=fondo(i,f,[(1295,712),(1570,712)]); a[:,:int(1100*f)]=0
# brazo y pierna izquierdos (los derechos son su reflejo), estirados por arriba para que la manga y la falda los tapen al moverse
def pieza(n,p,corte,sube):
    m=np.minimum(a,poli(i,f,Z(p))); j=i.copy(); y=int((560+corte/2)*f); s=int(sube/2*f); fila=np.where(m[y]>128)[0]
    for k in range(1,s): j[y-k]=j[y]; m[y-k]=m[y]
    m[:y-s+1]=0; guarda(n,j,m,f)
brazo=[(205,196),(362,238),(352,256),(335,330),(300,395),(250,450),(198,515),(196,572),(160,634),(140,700),(40,700),(30,480),(150,320)]
pierna=[(376,1113),(430,1113),(480,1121),(545,1141),(560,1300),(555,1450),(300,1450),(300,1260),(376,1200)]
pieza('brazo',brazo,236,60); pieza('pierna',pierna,1150,120)
# pelo y corona
l=cv2.cvtColor(i,cv2.COLOR_BGR2LAB).astype(int); pelo=((l[...,2]>137)&(a>40)).astype(np.uint8); yy,xx=np.mgrid[0:i.shape[0],0:i.shape[1]]/f; pelo[(yy>637)|((yy>602)&((xx<1325)|(xx>1545)))]=0
pelo=cv2.morphologyEx(pelo,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))); n,et,st,_=cv2.connectedComponentsWithStats(pelo); pelo=(et==1+st[1:,4].argmax()).astype(np.uint8)
no=1-pelo; n,et,st,_=cv2.connectedComponentsWithStats(no,connectivity=4)
for q in range(1,n):
    if st[q,4]<500: pelo[et==q]=1
osc=((l[...,0]<120)&(cv2.dilate(pelo,np.ones((5,5),np.uint8))>0)).astype(np.uint8); pelo|=osc; pm=np.minimum(a,cv2.GaussianBlur(pelo*255,(0,0),.9)); guarda('pelo',i,pm,f,40)
# cuerpo: lo demas, con el vestido pintado debajo del pelo
q=lambda p:255-poli(i,f,Z(p)); b=np.minimum(a,np.minimum(q(brazo),q(pierna))); b=np.minimum(b,q([(1210-x,y) for x,y in brazo])); b=np.minimum(b,q([(1210-x,y) for x,y in pierna]))
gr=cv2.dilate(pelo,np.ones((7,7),np.uint8)); torso=poli(i,f,[(1262,560),(1300,535),(1360,520),(1505,520),(1565,535),(1604,560),(1604,640),(1262,640)]); b[gr>0]=torso[gr>0]
y0,y1,x0,x1=[int(v*f) for v in (500,660,1200,1665)]; k=i.copy(); k[y0:y1,x0:x1]=cv2.inpaint(i[y0:y1,x0:x1],((gr>0)|(a<200)).astype(np.uint8)[y0:y1,x0:x1],4,cv2.INPAINT_TELEA); guarda('cuerpo',k,b,f,40)
# posturas enteras
i=lee('AA-2'); f=i.shape[1]/2000; a=fondo(i,f,[]); t=np.minimum(a,poli(i,f,[(1150,905),(1185,918),(1210,908),(1232,925),(1232,1060),(1145,1060)])); guarda('suela',i,t,f)
def figura(n,x0,x1): t=a.copy(); t[:,:int(x0*f)]=0; t[:,int(x1*f):]=0; guarda(n,i,t,f)
figura('salta',930,1500); figura('arriba',1500,1960)
i=lee('AA-3'); f=i.shape[1]/2000; a=fondo(i,f,[]); figura('alegre',30,568); figura('sorpresa',568,1000); figura('piensa',1000,1470); figura('escucha',1470,1980)
json.dump(caja,open(f'{O}/ella.json','w')); print(caja)
