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
# castillo: sin el papel que lo rodea
i=lee('AA-6'); bl=(i.min(2)>238).astype(np.uint8); n,et=cv2.connectedComponents(bl,connectivity=4); a=(et==et[2,2]).astype(np.uint8); n,et,st,_=cv2.connectedComponentsWithStats(1-a); a=(et==1+st[1:,4].argmax()).astype(np.uint8)
a=cv2.GaussianBlur(cv2.erode(a,np.ones((3,3),np.uint8))*255,(0,0),.9); y,x=np.where(a>20); r=np.dstack([i,a])[y.min():y.max()+1,x.min():x.max()+1]; e=1400/max(r.shape[:2]); guarda('castillo',cv2.resize(r,None,fx=e,fy=e,interpolation=cv2.INTER_AREA),84)
# su puerta, aparte (medidas en una lámina de 1932 de ancho): se abre y detrás hay luz. La luz lleva la misma forma.
f=i.shape[1]/1932; m=np.zeros(i.shape[:2],np.uint8); cv2.rectangle(m,(int(849*f),int(1589*f)),(int(1086*f),int(1752*f)),255,-1); cv2.ellipse(m,(int(967.5*f),int(1590*f)),(int(118.5*f),int(118*f)),0,180,360,255,-1); m=cv2.GaussianBlur(m,(0,0),1)
Y,X=slice(int(1470*f),int(1754*f)),slice(int(847*f),int(1088*f)); guarda('puerta',np.dstack([i,m])[Y,X],90); h,w=m[Y,X].shape; yy,xx=np.mgrid[0:h,0:w]; d=np.clip(np.hypot((xx-w/2)/w*1.5,(yy-h*.62)/h*1.1),0,1)[...,None]
guarda('puerta-luz',np.dstack([(np.array([205,246,255])*(1-d)+np.array([90,178,246])*d).astype(np.uint8),m[Y,X]]),90)
# hojas con varios dibujos: fuera el papel de alrededor y el que se ve entre ramas, listones o radios (huecos grandes y del todo blancos)
def hoja(n,filas,lado):
    """filas: [(y0,y1,[x0,x1,...],[nombres])] en una lamina de 2000 de ancho. Un hueco es claro, grande y sin color."""
    i=lee(n); f=i.shape[1]/2000; v=i.min(2); bl=(v>232).astype(np.uint8); m,et,st,ce=cv2.connectedComponentsWithStats(bl,connectivity=4); ar=np.maximum(1,st[:,4])
    luz=np.bincount(et.ravel(),v.ravel().astype(float))/ar; tono=np.bincount(et.ravel(),(i.max(2).astype(int)-v).ravel())/ar; blf=(v>238).astype(np.uint8); _,e2=cv2.connectedComponents(blf,connectivity=4); fuera=(e2==e2[3,3])
    for q in range(1,m):
        x,y=ce[q]/f
        if any(n==k and a<x<c and b<y<d for k,a,b,c,d in LLENO): continue
        if st[q,4]>90 and luz[q]>=243 and tono[q]<8.6 and q!=et[3,3]: fuera|=et==q
    for y0,y1,xs,nombres in filas:
        for k,nom in enumerate(nombres):
            X,Y=slice(int(xs[k]*f),int(xs[k+1]*f)),slice(int(y0*f),int(y1*f)); a=1-fuera[Y,X].astype(np.uint8)
            for x0,b0,x1,b1 in [[int(t*f) for t in q] for q in QUITA.get(nom,[])]: a[b0-Y.start:b1-Y.start,x0-X.start:x1-X.start]=0
            m2,g,s2,_=cv2.connectedComponentsWithStats(a)
            for q in range(1,m2):
                if s2[q,4]<60: a[g==q]=0 # motas del papel
            a=cv2.erode(a,np.ones((3,3),np.uint8)); j=i[Y,X]; col=cv2.inpaint(j,(cv2.dilate(1-a,np.ones((3,3),np.uint8))&cv2.dilate(a,np.ones((5,5),np.uint8))),3,cv2.INPAINT_TELEA); al=cv2.GaussianBlur(a*255,(0,0),.8)
            if n in FIJAS: al[0,:]=al[-1,:]=0; y,x=np.array([0,al.shape[0]-1]),np.array([0,al.shape[1]-1]) # calladas y cantando: la misma caja, para que encajen
            else: y,x=np.where(al>20)
            r=np.dstack([col,al])[y.min():y.max()+1,x.min():x.max()+1]; z=min(1,lado/max(r.shape[:2])); guarda(nom,cv2.resize(r,None,fx=z,fy=z,interpolation=cv2.INTER_AREA),84)
FIJAS=('AA-13','AA-14')
# lo blanco que no es papel: petalos, cristales, agua
LLENO=[('AA-13',0,300,2000,680),('AA-14',0,300,2000,680),('AA-15',0,0,1640,1300),('AA-15',1640,0,2000,505),('AA-15',1640,600,2000,1300),('AA-16',0,0,2000,820),('AA-16',420,820,2000,1300),('AA-9',130,780,620,985),('AA-9',940,130,1060,225),('AA-9',300,180,460,250),('AA-9',900,740,1130,960),('AA-9',1360,820,1420,905),('AA-9',1760,820,1815,905),('AA-7',160,50,850,400),('AA-10',60,200,2000,1200),('AA-12',0,0,2000,1300),('AA-11',500,140,680,230),('AA-11',240,330,300,400),('AA-11',850,500,910,560),('AA-11',880,800,930,855),('AA-11',255,885,315,945)]
# el columpio se corta aparte, para que se mueva
QUITA={'columpio':[(1572,452,1662,585)],'asiento':[(1597,446,1635,490),(1645,446,1662,490),(1572,446,1584,470)],'manzana':[(345,1264,353,1280),(380,1271,388,1280),(345,1277,388,1280)]}
hoja('AA-7',[(30,665,[100,1000,1950],['cerezo','columpio']),(675,1320,[100,1000,1800],['manzano','cipres'])],640)
hoja('AA-7',[(446,585,[1572,1662],['asiento']),(1242,1280,[345,388],['manzana'])],300)
hoja('AA-8',[(60,660,[40,670,1345,1960],['rosal','tulipanes','lavanda']),(680,1290,[60,700,1300,1960],['girasoles','seto-conejo','hortensias'])],460)
hoja('AA-9',[(40,690,[120,700,1250,1950],['fuente','farola','banco']),(710,1300,[90,745,1200,1950],['carretilla','casita','valla'])],520)
hoja('AA-10',[(200,560,[60,700,1310,1960],['tronco','tiestos','valla-seto'])],620)
hoja('AA-10',[(690,1200,[60,700,1310],['charco','seta'])],520)
hoja('AA-11',[(80,1260,[80,1060,1920],['arco','cartel'])],900)
hoja('AA-12',[(180,650,[150,560,980,1450,1900],['c-seta','c-margarita','c-mariquita','c-piedra']),(690,1220,[150,560,980,1450,1900],['c-tulipan','c-pina','fresa','estrella'])],256)
for n,z in (('AA-13',''),('AA-14','-c')): hoja(n,[(310,1052,[62,442,813,1190,1563,1932],['f0'+z,'f1'+z,'f2'+z,'f3'+z,'f4'+z])],560)
hoja('AA-15',[(140,625,[90,530,1020,1480,1950],['erizo','ardilla','rana','pajaro'])],360)
hoja('AA-15',[(720,1180,[50,520,1000,1475,1950],['topo','topo-casco','mariposa','mariposa2'])],340)
hoja('AA-16',[(280,1045,[70,508,1035,1425,1930],['con-asoma','con-salta','con-espalda','con-corre'])],440)
hoja('AA-11',[(260,1230,[1447,1510,1536],['poste'])],500)
hoja('AA-11',[(340,540,[1125,1473],['flecha-i']),(285,495,[1510,1865],['flecha-d'])],520)
