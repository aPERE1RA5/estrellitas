# Recorta a los personajes de una lamina comparandola con su fondo vacio (B). Uso: recorta2.py <laminas> <salida> <control> <1|2|4|5|6|7|8|9|o>
import cv2,numpy as np,json,sys,os
from scipy import ndimage as nd
L,O=sys.argv[1:3]; W,H=2000,1333; os.makedirs(O,exist_ok=True); cajas={}; ver=[]
lee=lambda n:cv2.resize(cv2.imread(f'{L}/{n}.jpg'),(W,H),interpolation=cv2.INTER_AREA)
E=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
def guarda(n,X,a,pad=4):
    ys,xs=np.where(a>.02); x0,x1,y0,y1=max(0,xs.min()-pad),min(W,xs.max()+pad+1),max(0,ys.min()-pad),min(H,ys.max()+pad+1)
    cajas[n]=[int(x0),int(y0),int(x1),int(y1)]
    cv2.imwrite(f'{O}/{n}.webp',np.dstack([X,(a*255).astype(np.uint8)])[y0:y1,x0:x1],[cv2.IMWRITE_WEBP_QUALITY,86])
def borde(X,m):  # el color del filo sale de dentro, para que no quede halo
    d=cv2.erode(m,E(5)); i=nd.distance_transform_edt(d==0,return_distances=False,return_indices=True); return X[i[0],i[1]]
def mascara(X,B,zona,umbral=15,pie=None,tapa=None,huecos=(),banda=13,restos=None,gris=None,cara=(),mas=()):
    z=np.zeros((H,W),np.uint8); cv2.fillPoly(z,[np.array(zona)],1)
    D=np.abs(cv2.GaussianBlur(X,(0,0),1).astype(int)-cv2.GaussianBlur(B,(0,0),1)).max(2)
    m=((D>umbral)&(z>0)).astype(np.uint8)
    if pie:  # la sombra del suelo es el fondo, mas oscuro y con el mismo tono
        r=cv2.GaussianBlur((X.astype(np.float32)+4)/(B.astype(np.float32)+4),(0,0),2)
        g=cv2.absdiff(cv2.Laplacian(cv2.GaussianBlur(X,(0,0),1),cv2.CV_32F),0).max(2)
        s=(r.max(2)<1.03)&(r.min(2)>.42)&(r.max(2)-r.min(2)<.13); s[:pie]=False; m[s]=0
        m=cv2.morphologyEx(m,cv2.MORPH_OPEN,E(5))
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,E(9)); lab,k=nd.label(m); t=nd.sum(m,lab,range(1,k+1)); m=(lab==1+np.argmax(t)).astype(np.uint8)
    h,k=nd.label(1-m); dej={h[0,0],*(h[y,x] for x,y in huecos)}-{0}; m[~np.isin(h,list(dej))]=1
    # el filo se decide por color: seguro dentro, seguro fuera y una banda en duda
    ys,xs=np.where(m); q=(slice(max(0,ys.min()-30),ys.max()+31),slice(max(0,xs.min()-30),xs.max()+31))
    g=np.where(m>0,cv2.GC_PR_FGD,cv2.GC_BGD).astype(np.uint8); g[cv2.erode(m,E(2*banda+1))>0]=cv2.GC_FGD
    gs=g[q].copy(); cv2.grabCut(X[q],gs,None,np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_MASK); n=np.zeros_like(m); n[q]=(gs==1)|(gs==3)
    m=n; h,k=nd.label(1-m); t=nd.sum(1-m,h,range(1,k+1)); m[np.isin(h,1+np.flatnonzero(t<150))]=1
    if restos:  # trozos de fondo pegados al filo: se parecen al fondo y se llega a ellos desde fuera
        S=cv2.bilateralFilter(X,7,30,5).astype(int); b,g,q=S[...,0],S[...,1],S[...,2]; f=(D<restos)
        if restos>50: f=((g>q-10)&(S.max(2)>92))|((q>150)&(g>125)&(b<140)&(q-g<62)&(D<restos))
        f=f&(m>0); lab,_=nd.label(f|(m==0)); quita=(lab==lab[0,0])&f; l2,k2=nd.label(f&(D<30)); t=nd.sum(f&(D<30),l2,range(1,k2+1)); quita|=np.isin(l2,1+np.flatnonzero(t>60)) if restos<=50 else False; m[quita]=0
    if gris:  # el lobo es gris: lo que tiene color, fuera de la cara, es fondo que se ha colado (entre las patas, bajo los brazos)
        S=cv2.bilateralFilter(X,9,40,7).astype(int); f=((S.max(2)-S.min(2)>gris)|(S[...,1]-S[...,2]>5)|(S.max(2)>175)|(D<9)).astype(np.uint8); f=cv2.morphologyEx(f,cv2.MORPH_OPEN,E(5)); c=np.zeros_like(m)
        for p in cara: cv2.fillPoly(c,[np.array(p)],1)
        f[c>0]=0; l2,k2=nd.label(f&m); t=nd.sum(f&m,l2,range(1,k2+1)); m[cv2.dilate(np.isin(l2,1+np.flatnonzero(t>160)).astype(np.uint8),E(5))>0]=0
        for p in mas: cv2.fillPoly(m,[np.array(p)],1)
        h,k=nd.label(1-m); t=nd.sum(1-m,h,range(1,k+1)); m[np.isin(h,1+np.flatnonzero(t<260))]=1
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,E(5)); lab,k=nd.label(m); t=nd.sum(m,lab,range(1,k+1)); return (lab==1+np.argmax(t)).astype(np.uint8)
def corta(n,X,B,zona,mete=None,**k):
    m=mascara(X,B,zona,**k); m2=cv2.erode(m,E(3)); Xb=borde(X,m)
    if mete is not None:  # se alarga por debajo de lo que lo tapa
        m2=np.maximum(m2,cv2.dilate(m2,E(19))&mete)
    a=cv2.GaussianBlur(m2.astype(np.float32),(0,0),1); guarda(n,Xb,a)
    c=cajas[n]; r=(Xb*a[...,None]+np.array((200,80,255))*(1-a[...,None])).astype(np.uint8)[c[1]:c[3],c[0]:c[2]]; ver.append(cv2.resize(r,(int(r.shape[1]*800/r.shape[0]),800)))
    return m
def sombra(X,B,m,zona,fuerza=1):  # cuanto oscurece el suelo, sin el personaje
    z=np.zeros((H,W),np.uint8); cv2.fillPoly(z,[np.array(zona)],1); g=cv2.dilate(m,E(9))
    s=np.clip(1-(cv2.GaussianBlur(X,(0,0),2).astype(np.float32).mean(2)+4)/(cv2.GaussianBlur(B,(0,0),2).astype(np.float32).mean(2)+4),0,.7); s[z==0]=0; s[s<.05]=0
    s=cv2.inpaint((s*255).astype(np.uint8),g&z,7,cv2.INPAINT_TELEA).astype(np.float32)/255; s[z==0]=0
    return cv2.GaussianBlur(s,(0,0),4)*fuerza
def trozo(n,B,polis,verde=False):  # algo del fondo que va delante: poligonos a mano, afinados
    z=np.zeros((H,W),np.uint8)
    for p in polis: cv2.fillPoly(z,[np.array(p)],1)
    g=np.where(cv2.dilate(z,E(9))>0,cv2.GC_PR_BGD,cv2.GC_BGD).astype(np.uint8); g[z>0]=cv2.GC_PR_FGD; g[cv2.erode(z,E(7))>0]=cv2.GC_FGD
    cv2.grabCut(B,g,None,np.zeros((1,65)),np.zeros((1,65)),3,cv2.GC_INIT_WITH_MASK); m=((g==1)|(g==3)).astype(np.uint8)
    if verde: m[(B[...,1].astype(int)>B[...,2]+2)&(B.max(2)>90)]=0; m=cv2.morphologyEx(m,cv2.MORPH_OPEN,E(3))
    a=cv2.GaussianBlur(m.astype(np.float32),(0,0),.9); guarda(n,B,a); c=cajas[n]
    r=(B*a[...,None]+np.array((200,80,255))*(1-a[...,None])).astype(np.uint8)[c[1]:c[3],c[0]:c[2]]; ver.append(cv2.resize(r,(int(r.shape[1]*800/r.shape[0]),800))); return m
caja=lambda x0,y0,x1,y1:[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
def fondo(n,B): cv2.imwrite(f'{O}/{n}.webp',np.clip(B,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
def escena1():
    A,B,C=[lee('1-'+k) for k in 'ABC']
    mesa=trozo('1-mesa',B,[[(636,862),(1006,752),(1428,775),(1424,800),(1172,945),(640,884)],[(655,884),(745,892),(745,1000),(715,1030),(735,1120),(728,1285),(698,1285),(690,1120),(712,1030),(675,1000)],[(735,890),(1172,945),(1420,800),(1420,850),(1172,995),(745,965)],[(1105,945),(1180,945),(1180,1040),(1160,1080),(1170,1333),(1115,1333),(1110,1080),(1105,1040)]])
    zc=[(330,430),(700,430),(700,640),(830,740),(830,800),(640,860),(655,880),(830,900),(830,1090),(720,1290),(330,1290)]
    ma=corta('1-capeA',A,B,zc,mesa,pie=1120); mc=corta('1-capeC',C,B,zc,mesa,pie=1120)
    zm=[(1160,600),(1330,560),(1330,170),(1760,170),(1770,1290),(1290,1290),(1300,800),(1340,700),(1160,690)]
    aa=corta('1-mamaA',A,B,zm,pie=1190); ac=corta('1-mamaC',C,B,[(1270,420),(1340,170),(1760,170),(1770,1290),(1290,1290),(1300,800),(1270,700)],pie=1190)
    # los pies y su sombra no se mueven: se quedan en el fondo, tal cual
    z=np.zeros((H,W),np.uint8)
    for p in ([(300,1125),(705,1125),(700,1333),(300,1333)],[(735,1125),(1100,1125),(1100,1333),(735,1333)],[(1190,1180),(2000,1180),(2000,1333),(1190,1333)]): cv2.fillPoly(z,[np.array(p)],1)
    a=cv2.GaussianBlur(z.astype(np.float32),(0,0),5)[...,None]; fondo('1-fondo',B*(1-a)+A*a)
def escena2():
    A,B=lee('2-A'),lee('2-B')
    corta('2-cape',A,B,caja(255,485,715,1245),pie=1130,restos=70)
    for n,c in dict(naranja=(315,160,435,290),azul=(735,320,885,442),verde=(1125,175,1250,290),rosa=(1118,455,1255,578)).items(): corta('2-'+n,A,B,caja(*c) if n!='verde' else [(int(1121+(x-1155)/3.24),int(171+(y-445)/3.35)) for x,y in [(1157,478),(1190,480),(1215,458),(1260,452),(1312,473),(1328,510),(1328,545),(1348,578),(1400,588),(1495,740),(1565,825),(1520,838),(1430,785),(1400,785),(1400,838),(1255,838),(1255,780),(1198,720),(1193,560),(1157,558)]],umbral=22,banda=6)
    k=1.6; p=lambda l:[(int(x*k),int(y*k)) for x,y in l]
    trozo('2-baranda',B,[p([(805,533),(835,507),(918,484),(1000,479),(1022,483),(1022,494),(935,500),(846,526),(808,551)]),p([(826,508),(846,508),(846,638),(828,638)]),p([(918,471),(935,471),(935,597),(918,597)]),p([(996,469),(1010,469),(1009,581),(994,581)])],verde=True)
    fondo('2-fondo',B)
def escena4():
    A,B,C=[lee('4-'+k) for k in 'ABC']
    corta('4-capeA',A,B,[(560,455),(790,455),(800,680),(920,700),(925,860),(1060,900),(1060,1160),(800,1240),(530,1240),(480,1170),(265,1160),(265,1060),(440,960),(470,740),(530,560)],pie=1120)
    corta('4-capeC',C,B,caja(405,360,925,1245),pie=1120)
    corta('4-lobo',A,B,caja(1040,515,1635,850),pie=780,gris=30,cara=[[(1480,530),(1625,530),(1625,700),(1530,700),(1480,640)]],mas=[[(1262,612),(1310,596),(1318,640),(1262,640)]]); trozo('4-tronco',B,[[(1612,400),(1625,430),(1655,530),(1668,650),(1668,790),(1645,870),(1600,930),(1600,1000),(1999,1000),(1999,400)]]); fondo('4-fondo',B)
def escena5():
    A,B,C=[lee('5-'+k) for k in 'ABC']
    corta('5-loboA',A,B,caja(1040,645,1650,1185),pie=1100,gris=36,cara=[[(1470,725),(1530,730),(1530,757),(1470,757)],[(1465,752),(1515,765),(1548,790),(1545,817),(1510,814)]]); corta('5-loboC',C,B,caja(1040,645,1650,1185),pie=1100,gris=36,cara=[[(1450,722),(1520,722),(1520,752),(1450,752)],[(1436,745),(1475,760),(1510,778),(1510,814),(1480,814),(1440,775)]]); fondo('5-fondo',B)
def escena6():
    A,B,C,D,F=[lee('6-'+k) for k in 'ABCDE']
    corta('6-capeA',A,B,caja(335,390,765,1255),pie=1130); corta('6-capeC',C,B,caja(315,390,835,1265),pie=1130)
    corta('6-loboA',A,B,caja(1235,305,1765,725)); corta('6-loboC',C,B,caja(1125,215,1775,690))
    corta('6-abuelaD',D,B,caja(1310,280,1740,720)); m=corta('6-abuelaE',F,B,caja(1310,280,1740,720))
    r=cv2.GaussianBlur((F.astype(np.float32)+3)/(B.astype(np.float32)+3),(0,0),2.5).mean(2); a=np.clip(1-r,0,.8); z=np.zeros((H,W),np.uint8); cv2.fillPoly(z,[np.array([(660,30),(1560,30),(1560,330),(1420,330),(1300,420),(1240,500),(1240,760),(660,760)])],1)
    a[(z==0)|(cv2.dilate(m,E(9))>0)|(a<.05)]=0; guarda('6-sombra',np.zeros_like(B)+np.uint8([14,10,8]),cv2.GaussianBlur(a,(0,0),2)); fondo('6-fondo',B)
def escena7(): fondo('7-fondo',lee('7-A'))
def escena8():
    B=lee('5-B'); A,Q,C,D=[lee('8-'+k) for k in 'ABCD']; F=lee('8-E-sin-nino')
    zl=[(475,1102),(556,1096),(560,1000),(610,880),(850,870),(880,950),(960,915),(1130,930),(1200,1000),(1400,990),(1420,1140),(1420,1260),(1100,1260),(900,1200),(480,1180)]
    corta('8-loboA',A,B,zl,pie=1150); corta('8-loboD',D,B,[(475,1102),(556,1096),(560,1000),(610,880),(850,870),(880,950),(960,915),(1130,930),(1200,1000),(1320,990),(1320,1040),(1420,1140),(1420,1260),(1100,1260),(900,1200),(480,1180)],pie=1150)
    corta('8-loboC',C,B,[(475,1102),(556,1096),(560,1000),(610,880),(850,870),(870,960),(890,1000),(1000,1035),(1110,1025),(1100,985),(1130,975),(1190,1030),(1240,1020),(1290,1060),(1400,990),(1420,1140),(1420,1260),(1100,1260),(900,1200),(480,1180)],pie=1150)
    corta('8-capeC',C,B,[(815,770),(960,750),(1130,760),(1130,830),(1060,900),(1110,960),(1110,1035),(1000,1045),(890,1010),(870,950),(880,900),(815,840)])
    corta('8-abuelaC',C,B,[(1005,610),(1390,610),(1390,700),(1330,800),(1330,1060),(1240,1060),(1110,960),(1120,800),(1005,680)])
    corta('8-cazB',Q,B,caja(155,440,530,1105),pie=1040); corta('8-cazC',C,B,[(255,440),(500,440),(500,360),(660,360),(660,560),(560,660),(560,900),(590,1130),(255,1130)],pie=1060); corta('8-cazD',D,B,[(215,370),(600,370),(600,900),(552,1040),(552,1130),(215,1130)],pie=1060)
    corta('8-dosD',D,B,[(1325,500),(1850,500),(1850,1175),(1400,1175),(1420,1070),(1402,1000),(1325,1000)],pie=1130)
    corta('8-loboE',F,B,caja(845,405,1500,1250),pie=1180,gris=30,cara=[[(860,405),(1095,405),(1095,700),(870,700)],[(920,690),(1140,690),(1140,1000),(930,1000)]])
    n=0
    for q in ([(200,530),(385,530),(385,980),(200,980)],[(590,650),(690,650),(690,960),(590,960)]): n+=1; corta(f'8-ocultos{n}',F,B,q,pie=930)
def escena9():
    A,B,C=[lee('9-'+k) for k in 'ABC']
    for l,X in (('A',A),('C',C)):
        corta('9-mama'+l,X,B,caja(385,420,815,1000)); corta('9-dos'+l,X,B,caja(765,430,1405,880) if l=='A' else caja(770,430,1360,880)); corta('9-caz'+l,X,B,caja(1325,370,1890,1010))
    z=np.zeros((H,W),np.float32); z[975:]=1; a=cv2.GaussianBlur(z,(0,0),6)[...,None]; fondo('9-fondo',B*(1-a)+A*a)
def objetos():
    def hoja(f,nombres,cols,filas,tam):
        X=cv2.imread(f'{L}/{f}.jpg'); h,w=X.shape[:2]; G=cv2.morphologyEx((X.min(2)<238).astype(np.uint8),cv2.MORPH_CLOSE,E(5)); lab,q=nd.label(G); cc=nd.center_of_mass(G,lab,range(1,q+1)); tt=nd.sum(G,lab,range(1,q+1))
        for i,n in enumerate(nombres):
            suyos=[j+1 for j in range(q) if tt[j]>90 and int(cc[j][0]*filas/h)*cols+int(cc[j][1]*cols/w)==i]; g=np.isin(lab,suyos).astype(np.uint8); ys,xs=np.where(g); z=(slice(ys.min()-6,ys.max()+7),slice(xs.min()-6,xs.max()+7)); g=g[z]; s=X[z]
            blanco,nb=nd.label(1-g); m=(blanco!=blanco[0,0]).astype(np.uint8)
            if n in('cesta','campana','tijeras','aguja','taza','miel','rosa'):
                for j in range(1,nb+1):
                    c=blanco==j
                    if c.sum()>500 and np.median(s[c].min(1))>=250: m[c]=0
            Xb=borde(s,m); a=cv2.GaussianBlur(cv2.erode(m,E(3)).astype(np.float32),(0,0),1.1); ys,xs=np.where(a>.02); r=np.dstack([Xb,(a*255).astype(np.uint8)])[ys.min():ys.max()+1,xs.min():xs.max()+1]
            e=tam/max(r.shape[:2]); r=cv2.resize(r,None,fx=e,fy=e,interpolation=cv2.INTER_AREA); cv2.imwrite(f'{O}/o-{n}.webp',r,[cv2.IMWRITE_WEBP_QUALITY,88]); cajas['o-'+n]=[0,0,r.shape[1],r.shape[0]]
            v=np.full((420,420,3),(200,80,255),np.uint8); al=r[...,3:]/255; v[:r.shape[0],:r.shape[1]]=(r[...,:3]*al+v[:r.shape[0],:r.shape[1]]*(1-al)); objs.append(v)
    hoja('O-1','pan miel manzana cesta campana tijeras tostada aguja taza'.split(),3,3,400); hoja('O-2','margarita amapola campanilla tulipan rosa piedra1 piedra2 piedra3 piedra4 piedra5 piedra6 mariposa'.split(),4,3,320)
objs=[]
def una(quien,escenas):
    global ver
    escenas[quien]()
    json.dump(cajas,open(f'{O}/cajas-{quien}.json','w')); w=sys.argv[3]+quien+'.jpg'
    if len(ver)>6:
        f=[cv2.hconcat(ver[i:i+5]) for i in range(0,len(ver),5)]; m=max(i.shape[1] for i in f); ver=[cv2.vconcat([cv2.copyMakeBorder(i,0,0,0,m-i.shape[1],cv2.BORDER_CONSTANT) for i in f])]
    if ver: cv2.imwrite(w,cv2.hconcat(ver))
    elif objs: cv2.imwrite(w,cv2.vconcat([cv2.hconcat(objs[i:i+7]) for i in(0,7,14)]))
if __name__=='__main__': una(sys.argv[4],{'1':escena1,'2':escena2,'4':escena4,'5':escena5,'6':escena6,'7':escena7,'8':escena8,'9':escena9,'o':objetos})
