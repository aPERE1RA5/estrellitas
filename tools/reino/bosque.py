# El Bosque del Unicornio (orden AF). Uso, como palacio.py: bosque.py <carpeta con AF-*.jpg> <salida> <salida de la princesa>
# Medidas en láminas de 1000 de ancho. Lo de la princesa va aparte: es de la familia y no entra en el repositorio.
import re,os
import recortes
from recortes import *
U=np.uint8
_saca=saca
def saca(*a,q=78,**k): return _saca(*a,q=q,**k) # un poco más ligeros que en las otras zonas: aquí hay más dibujos
def con(n,pinta,*a,**k):
    """Como saca, pero retocando antes la lámina con `pinta(i, f)`."""
    de=recortes.lee; j=de(n); j=pinta(j.copy(),j.shape[1]/1000); recortes.lee=lambda m:j
    try: return saca(n,*a,**k)
    finally: recortes.lee=de
def poli(i,f,ps): m=np.zeros(i.shape[:2],U); [cv2.fillPoly(m,[(np.array(p)*f).round().astype(np.int32)],255,cv2.LINE_AA) for p in ps]; return m
def blanco(*ps):
    def h(i,f): i[poli(i,f,ps)>127]=255; return i
    return h
def solo(*ps):
    """Deja solo lo que hay dentro de esos contornos."""
    def h(i,f): i[poli(i,f,ps)<127]=255; return i
    return h
def humo(n,caja,nom,alto,lleno=.62,q=80,ps=None,suelto=False,tope=1.,limpia=0):
    """Humo, agua y lo que se deshace: cuanto más claro, más transparente (y se le quita el blanco del papel). Los huecos pequeños de dentro (ojos, dientes) se quedan."""
    i=lee(n); f=i.shape[1]/1000; x0,y0,x1,y1=[int(v*f) for v in caja]; j=i[y0:y1,x0:x1].astype(np.float32); a=np.clip((250-j.min(2))/255/lleno,0,1); den=(a>.93).astype(U)
    no=1-den; m,g,st,_=cv2.connectedComponentsWithStats(no,connectivity=4)
    for k in range(1,m):
        if st[k,4]<900*(f/2.5)**2 and st[k,0]>0 and st[k,1]>0: a[g==k]=1 # ojos y dientes
    if ps is not None: a*=poli(i,f,ps)[y0:y1,x0:x1]/255.
    if not suelto:
        m,g,st,_=cv2.connectedComponentsWithStats((a>.05).astype(U)); a[g!=1+st[1:,4].argmax()]=0
    if limpia: a[a<limpia]=0
    c=np.clip((j-255*(1-a[...,None]))/np.maximum(a[...,None],.05),0,255); r=np.dstack([c,a*255*tope]).astype(U); y,x=np.where(r[...,3]>14); Y0,Y1,X0,X1=y.min(),y.max()+1,x.min(),x.max()+1; r=r[Y0:Y1,X0:X1]; k=min(1,alto/r.shape[0])
    pr=r.astype(np.float32); pr[...,:3]*=pr[...,3:]/255; pr=cv2.resize(pr,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); pr[...,:3]*=255/np.maximum(pr[...,3:],1); guarda(nom,np.clip(pr,0,255).astype(U),q); CAJA[nom]=[round(v,1) for v in ((x0+X0)/f,(y0+Y0)/f,(x0+X1)/f,(y0+Y1)/f)]
def lamina(n,nom,borde=0,q=74,tam=(1600,1067)):
    i=lee(n); f=i.shape[1]/1000; b=int(borde*f)
    if b: i=i[b:-b,int(b*1.5):-int(b*1.5)]
    guarda(nom,cv2.resize(i,tam,interpolation=cv2.INTER_AREA),q)
def repite(n,nom,lado,funde,ejes,recorta=30,q=82):
    """Una lámina que se repite: se le quita el borde y se funde el final con el principio."""
    i=lee(n); k=i.shape[0]/2000; b=int(recorta*k); i=i[b:-b,b:-b].astype(np.float32); d=int(funde*k)
    for e in ejes:
        i=np.moveaxis(i,e,0); w=np.linspace(0,1,d).reshape(-1,1,1); w=w*w*(3-2*w); o=i[:-d].copy(); o[:d]=i[:d]*w+i[-d:]*(1-w); i=np.moveaxis(o,0,e)
    guarda(nom,cv2.resize(i.astype(U),(lado,lado),interpolation=cv2.INTER_AREA),q)

# --- láminas
lamina('AF-14','claro'); lamina('AF-19','arbol',10); lamina('AF-21','cueva',10); lamina('AF-22','noche',12,74); lamina('AF-23','dia',12,74); lamina('AF-24','cala',12,74); lamina('AF-9','espesura',0,70)
repite('AF-10','suelo',1024,260,(0,)); repite('AF-13','agua',1024,300,(0,1),40)
# lo que se ve a lo lejos: la franja de árboles y niebla, sin la luna (va suelta) y sin los troncos de cerca. Se repite en espejo a los lados
i=lee('AF-9'); f=i.shape[1]/1000; m=np.zeros(i.shape[:2],U); cv2.circle(m,(int(565*f),int(141*f)),int(98*f),255,-1); m[:int(62*f),int(560*f):]=255; X0,X1,Y0,Y1=[int(v*f) for v in (400,735,30,452)]
p=cv2.resize(i,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA); r=cv2.inpaint(p,(cv2.resize(m,(p.shape[1],p.shape[0]))>20).astype(U),7,cv2.INPAINT_TELEA); r=cv2.GaussianBlur(r,(0,0),5); r=cv2.resize(r,(i.shape[1],i.shape[0]),interpolation=cv2.INTER_CUBIC); k=cv2.GaussianBlur(m,(0,0),9)[...,None]/255.; j=(i*(1-k)+r*k).astype(U)
rng=np.random.default_rng(3)
for _ in range(26): x,y,t=rng.integers(int(470*f),int(660*f)),rng.integers(int(40*f),int(215*f)),rng.integers(1,4); cv2.circle(j,(int(x),int(y)),int(t),(225,215,205),-1,cv2.LINE_AA)
guarda('lejos',cv2.resize(j[Y0:Y1,X0:X1],(820,1024),interpolation=cv2.INTER_AREA),80)
q=int(76*f); l=i[int(141*f)-q:int(141*f)+q,int(565.5*f)-q:int(565.5*f)+q]; m=np.zeros(l.shape[:2],U); cv2.circle(m,(q,q),int(71.5*f),255,-1,cv2.LINE_AA); guarda('luna',cv2.resize(np.dstack([l,cv2.GaussianBlur(m,(0,0),1.2)]),(384,384),interpolation=cv2.INTER_AREA),88)

# --- el unicornio (blanco: solo se quita lo blanco de fuera y los huecos entre las patas)
W=dict(umbral=247,suelto=False)
saca('AF-1',(15,145,335,545),'u-lado',640,900,**W); saca('AF-1',(335,130,495,545),'u-frente',640,500,**W); saca('AF-1',(493,225,745,545),'u-baja',560,900,**W); saca('AF-1',(722,145,990,545),'u-alza',660,900,**W)
saca('AF-5',(95,328,302,645),'u-viene',640,500,**W); saca('AF-5',(318,410,690,635),'u-agacha',460,900,**W); saca('AF-5',(735,335,920,645),'u-mira',600,500,**W); saca('AF-5',(35,45,312,325),'u-galopa',460,900,**W)
saca('AF-5bis',(65,80,300,620),'u-g1',760,700,**W); saca('AF-5bis',(400,80,625,600),'u-g2',740,700,**W)
de=recortes.lee; recortes.lee=lambda n:de(n)[:,::-1]; saca('AF-5bis',(105,40,330,540),'u-g3',700,700,**W); recortes.lee=de # al saltar, la crin caía al otro lado: se voltea

# --- la araña: más oscura por detrás y con ocho ojos (sobraban dos de los pequeños)
AR=[(247.5,840-667,6.6),(267.5,840-667,6.6),(236,834-667,3.9),(279.5,834-667,3.9),(236,826-667,2.9),(279.5,826-667,2.9),(246,852-667,2.8),(270,852-667,2.8)]
def negra(i,f):
    h=cv2.cvtColor(i,cv2.COLOR_BGR2HSV); fuera=papel(i,300,f,236); v=h[...,2].astype(np.float32); s=h[...,1]; ambar=((h[...,0]<28)&(s>110)&(v>120)); k=np.where((v>100)&~fuera&~ambar,(100+(v-100)*.12)/np.maximum(v,1),1.)
    k=cv2.GaussianBlur(k.astype(np.float32),(0,0),.7); k[fuera]=1; return np.clip(i*k[...,None],0,255).astype(U)
def lisa(cx):
    def h(i,f):
        i=negra(i,f); m=np.zeros(i.shape[:2],U)
        for x in (253.5,262): cv2.circle(m,(int((x+cx)*f),int(184.5*f)),int(4*f),255,-1) # dos ojitos de más, en el centro
        return cv2.inpaint(i,m,4,cv2.INPAINT_TELEA)
    return h
con('AF-2',lisa(0),(25,45,490,340),'ar-ojos',660,60); con('AF-2',lisa(485.3),(512,45,975,340),'ar',660,60); con('AF-2',negra,(40,375,500,645),'ar-saluda',600,60); con('AF-2',negra,(670,345,775,645),'ar-pata',900,60)

# --- los lobos de sombra
for c,n,al in (((25,85,360,270),'l-corre1',330),((375,85,695,280),'l-corre2',330),((750,45,945,285),'l-viene',420),((55,340,300,630),'l-aulla',420),((380,345,650,620),'l-mira',420),((700,280,948,640),'l-jefe',620)): humo('AF-3',c,n,al)
humo('AF-17',(355,355,665,610),'humo',360)

# --- el zorro
def cierra(*claros): # el contorno tiene cortes finos por los que se escapaba el blanco de las colas
    def h(i,f):
        bl=(i.min(2)>236).astype(U); q=np.ones((9,9),U); n,e=cv2.connectedComponents(cv2.erode(bl,q),connectivity=4); fu=(cv2.dilate((e==e[9,9]).astype(U),q)&bl)>0; n,e=cv2.connectedComponents(bl&~fu.astype(U),connectivity=4)
        for x,y in claros: k=e[int(y*f),int(x*f)]; fu|=(e==k)&(k>0)
        i[(bl>0)&~fu]=(230,226,226); return i
    return h
Z=dict(umbral=236)
con('AF-4',cierra((144,181),(230,176)),(35,55,325,325),'z-mira',440,**Z); con('AF-4',cierra((462,181),(548,176)),(355,55,645,325),'z-frente',440,**Z); con('AF-4',cierra(),(670,65,940,328),'z-espalda',380,**Z); con('AF-4',cierra((258,425)),(40,355,290,640),'z-caza',380,**Z); con('AF-4',cierra(),(300,385,652,605),'z-corre',300,**Z); con('AF-4',cierra(),(672,390,965,612),'z-duerme',260,**Z)

# --- animales y ogro
saca('AF-8',(60,100,205,310),'buho',360,80); saca('AF-8',(262,95,436,312),'buho-achis',360,80); saca('AF-8',(485,110,750,275),'buho-vuela',330,80); saca('AF-8',(765,75,945,320),'ciervo',420,200)
saca('AF-8',(70,370,235,600),'lobito',360,400,salvo=(0,0,1000,667)); saca('AF-8',(265,460,485,590),'lobito-timido',240,salvo=(0,0,1000,667)); saca('AF-8',(520,370,742,598),'lobito-juega',340,400,salvo=(535,480,640,600)); saca('AF-8',(815,440,925,590),'lobito-mini',240,salvo=(0,0,1000,667))
def roca(i,f): # el asiento gris, de piedra oscura
    m=poli(i,f,[[(160,430),(205,425),(205,560),(175,560),(180,500)],[(318,425),(365,430),(345,500),(350,560),(318,560)],[(645,430),(690,425),(690,560),(660,560),(665,500)],[(803,425),(850,430),(830,500),(836,560),(803,560)]])>0; h=cv2.cvtColor(i,cv2.COLOR_BGR2HSV); g=m&(h[...,1]<62)&(i.min(2)<243); i[g]=(i[g]*np.array([.62,.6,.55])).astype(U); return i
con('AF-7',roca,(40,65,470,610),'ogro',900,2000,umbral=243); con('AF-7',roca,(525,65,955,610),'ogro-ojo',900,2000,umbral=243)

# --- los árboles y lo que crece
def verdea(n,caja,nom,alto,h=120): saca(n,caja,nom,alto,h,umbral=232)
verdea('AF-11',(5,20,252,410),'a-grunon',760); verdea('AF-11',(255,20,492,410),'a-duerme',760); verdea('AF-11',(495,35,742,410),'a-manos',760); verdea('AF-11',(730,20,995,410),'a-frondoso',760)
def sinhalo(lim=.0): # el resplandor pintado alrededor, fuera
    def h(i,f):
        q=cv2.cvtColor(i,cv2.COLOR_BGR2HSV); p=((q[...,2]>205)&(q[...,1]<112)).astype(U); n,e,st,_=cv2.connectedComponentsWithStats(p,connectivity=4); i[e==e[3,3]]=255; return i
    return h
con('AF-12',sinhalo(),(52,110,205,300),'setas',300,30,umbral=232,salvo=(60,110,205,222)); saca('AF-12',(297,110,448,300),'setas-no',300,30,umbral=236); verdea('AF-12',(508,95,745,305),'helecho',330,60); con('AF-12',sinhalo(),(792,110,945,300),'azules',300,30,umbral=232)
verdea('AF-12',(20,390,232,570),'roca',340,60); verdea('AF-12',(270,375,480,575),'moras',320,60); verdea('AF-12',(508,375,742,570),'rama',330,60); verdea('AF-12',(765,400,978,558),'hueco',340,60)

# --- la orden AG: las ramas con sus búhos posados, Penumbra en su rama y la pared de la cueva
lamina('AG-2','ramas',0,64); lamina('AG-4','pared',22,64)
a,b=lee('AG-1'),lee('AG-2'); f=a.shape[1]/1000; m=(cv2.GaussianBlur(cv2.absdiff(a,b).max(2),(0,0),1.5*f/2.5)>16).astype(U)
# cada búho es lo que cambia entre las dos láminas: encima de la rama vacía, casa al píxel (garras y cola incluidas)
for k,(x0,y0,x1,y1) in enumerate(((148,230,240,352),(268,183,340,290),(366,120,446,250),(314,260,436,460),(518,200,590,314),(620,216,722,384),(766,216,852,354),(524,368,608,504)),1):
    q=np.zeros_like(m); B=[int(v*f) for v in (x0,y0,x1,y1)]; q[B[1]:B[3],B[0]:B[2]]=m[B[1]:B[3],B[0]:B[2]]; q=cv2.morphologyEx(q,cv2.MORPH_OPEN,np.ones((5,5),U)); n,g,st,_=cv2.connectedComponentsWithStats(q); p=np.isin(g,[z for z in range(1,n) if st[z,4]>260*f*f/6]).astype(U)
    p=cv2.morphologyEx(p,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(9*f),int(9*f)))); h,_=cv2.findContours(p,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); p[:]=0; cv2.drawContours(p,h,-1,1,-1); p=cv2.dilate(p,np.ones((3,3),U)); y,x=np.where(p); X0,X1,Y0,Y1=x.min()-3,x.max()+4,y.min()-3,y.max()+4
    r=np.dstack([a,cv2.GaussianBlur(p*255,(0,0),1.2)])[Y0:Y1,X0:X1]; e=1600/a.shape[1]; guarda(f'posa{k}',cv2.resize(r,None,fx=e,fy=e,interpolation=cv2.INTER_AREA),76); print('CAJA',k,[round(float(v)/f,1) for v in (X0,Y0,X1,Y1)])
# las dos Penumbras, en el mismo marco para que la rama no se mueva; el final de la rama se deshace en el tronco del árbol
i=lee('AG-3'); f=i.shape[1]/1000; fu=papel(i,150,f,umbral=236)
for dx in (0,500): # el cerco claro del farol (el resplandor lo pone la app)
    B=[int(v*f) for v in (296+dx,236,368+dx,306)]; c=i[B[1]:B[3],B[0]:B[2]]; q=fu[B[1]:B[3],B[0]:B[2]]; cl=((c[:,:,2]>225)&(c[:,:,1]>195)&(c[:,:,0]>140)).astype(U); n,g=cv2.connectedComponents(cl,connectivity=4); toca=set(np.unique(g[cv2.dilate((q>0).astype(U),np.ones((3,3),U))>0]))|{k for k in range(1,n) if c[g==k].min(axis=1).mean()>232}
    q[np.isin(g,list(toca-{0}))]=1
for nom,dx in (('pen-rama',0),('pen-rama2',500)):
    X0,Y0,X1,Y1=[int(v*f) for v in (20+dx,12,480+dx,480)]; j=i[Y0:Y1,X0:X1]; p=1-fu[Y0:Y1,X0:X1].astype(U); n,g,st,_=cv2.connectedComponentsWithStats(p); p=(g==1+st[1:,4].argmax()).astype(U); p=cv2.erode(p,np.ones((3,3),U)); c=cv2.inpaint(j,cv2.dilate(1-p,np.ones((3,3),U))&cv2.dilate(p,np.ones((7,7),U)),3,cv2.INPAINT_TELEA)
    w=np.clip((np.array([472-22])*f-np.arange(p.shape[1]))/(30*f),0,1); al=cv2.GaussianBlur(p*255,(0,0),.9)*w; r=np.dstack([c,al.astype(U)]); k=660/r.shape[0]; guarda(nom,cv2.resize(r,None,fx=k,fy=k,interpolation=cv2.INTER_AREA),78)

# --- la merienda y la flor
saca('AF-15',(35,75,250,305),'cesto',360,300); saca('AF-15',(298,85,462,292),'manzana',260); saca('AF-15',(550,75,692,300),'pera',280); saca('AF-15',(785,90,942,290),'mora',250)
saca('AF-15',(50,390,228,585),'campana',300,120,salvo=(90,480,190,585)); saca('AF-15',(312,375,450,600),'tarro',330,salvo=(0,0,1000,667)); saca('AF-15',(520,365,720,608),'flor-luna',330,60,umbral=247,salvo=(560,370,720,505)); saca('AF-15',(790,372,932,585),'farolillo',300)

# --- el pantano: los troncos se enderezan y pierden el agua pintada
con('AF-16',solo([(38,218),(38,210),(41,201),(45,193),(50,188),(92,173),(101,171),(124,169),(188,151),(196,152),(200,155),(209,161),(215,169),(220,183),(219,200),(200,207),(151,220),(91,239),(90,247),(70,242),(40,230)]),(25,140,240,262),'tronco',240,giro=-16)
con('AF-16',solo([(284,215),(290,203),(320,190),(385,166),(400,163),(402,148),(412,148),(412,162),(440,152),(465,154),(469,190),(462,200),(420,214),(380,226),(340,236),(316,238),(300,231),(286,218)]),(270,140,485,262),'tronco2',240,giro=-13)
con('AF-16',solo([(525,206),(526,198),(542,187),(564,175),(587,170),(618,167),(635,170),(633,150),(639,151),(646,158),(650,139),(657,142),(663,149),(675,137),(685,149),(699,143),(699,155),(716,155),(713,169),(706,179),(728,181),(724,190),(712,198),(697,200),(710,218),(701,220),(699,233),(686,245),(665,253),(630,260),(603,258),(582,254),(560,246),(597,225),(598,220),(571,232),(543,236),(528,226),(524,217)]),(515,130,740,268),'nenufar',240)
humo('AF-16',(775,80,970,312),'juncos',420,.5); humo('AF-16',(760,360,965,590),'seco',420,.5); humo('AF-16',(500,395,735,570),'salpica',240,.42,suelto=True)
saca('AF-16',(345,345,402,590),'cuerda',420)
con('AF-16',solo([(29,457),(40,453.5),(49.5,457),(49.5,472),(53,476),(53,487),(51.5,490),(55.5,541),(41,541),(39.5,515),(42,498),(41,488),(29,486),(29,472),(31,470)]),(25,440,60,548),'poste',420,giro=-7) # un poste del puente con su nudo
con('AF-16',solo([(360,358),(390,358),(390,478),(360,478)]),(355,350,395,485),'soga',400); i=cv2.imread(f'{O}/soga.webp',-1); guarda('soga',cv2.rotate(i,cv2.ROTATE_90_CLOCKWISE))
# las tablas del puente, una a una y con su canto, de las cinco de delante
i=lee('AF-16'); f=i.shape[1]/1000; filas=[]
for a,b,x0,x1,X0,X1 in ((823,893,186,842,152,880),(757,815,236,790,214,814),(694,742,256,770,234,792),(643,683,284,742,266,760),(599,633,309,718,297,727)):
    q=np.float32([[x0,a],[x1,a],[X1,b],[X0,b]])/3.994+np.float32([0,335]); p=cv2.warpPerspective(i,cv2.getPerspectiveTransform(q*np.float32(f),np.float32([[0,0],[512,0],[512,54],[0,54]])),(512,54),flags=cv2.INTER_AREA).astype(np.float32); p*=np.float32([195,205,215])/p.mean((0,1))*.93; c=p[-1:]*.42; filas.append(np.clip(np.vstack([p,np.repeat(c,7,0),np.full((3,512,3),18.)]),0,255).astype(U))
guarda('pasarela',np.vstack([filas[k][:,::d] for k,d in ((0,1),(2,-1),(1,1),(3,1),(0,-1),(4,1),(2,1),(1,-1))]),82)

# --- la carrera y la cueva
verdea('AF-17',(15,92,345,280),'caido',340,60); verdea('AF-17',(352,95,662,285),'zarzas',340,60); verdea('AF-17',(670,80,990,285),'raiz',560,250)

# --- el árbol hueco y lo que guarda
def verdea2(n,caja,nom,alto): saca(n,caja,nom,alto,60,umbral=232)
i=lee('AF-18'); verdea2('AF-18',(20,75,985,1290),'viejo',1000)
saca('AF-20',(35,150,250,265),'v-no',190,150,umbral=240,suelto=True); saca('AF-20',(273,135,490,265),'v-si',220,150,umbral=240,suelto=True,salvo=(273,135,490,205)); saca('AF-20',(500,145,750,302),'mantita',260); saca('AF-20',(765,130,960,282),'nido',250,100); saca('AF-20',(50,392,235,580),'pluma',300)
i=lee('AF-20'); [saca('AF-20',c,f's{k}',170) for k,c in enumerate(((272,495,303,540),(300,475,340,540),(333,445,395,540),(382,475,428,540),(400,412,492,540)),1)]
saca('AF-20',(515,405,735,550),'rayitas',260); saca('AF-20',(772,350,952,608),'grabado',430)

# --- la playa y el barco
saca('AF-26',(90,80,272,320),'barril',330); saca('AF-26',(715,95,920,312),'bote',320,120)
saca('AF-26',(138,420,478,578),'nube',240,umbral=250); humo('AF-26',(555,370,840,625),'arena',240,.42,suelto=True)
saca('AF-25',(30,70,945,1245),'barco',1180,60,umbral=238,q=86)
b=cv2.imread(f'{O}/barco.webp',-1).astype(np.float32); h,w=b.shape[:2]; X0,Y0,X1,Y1=CAJA['barco']; mn=b[...,:3].min(2); sat=b[...,:3].max(2)-mn; m=np.ones((h,w),bool) # entre las cuerdas quedaba papel: cuanto más blanco, más transparente
for x0,y0,x1,y1 in ((670,130,800,200),(795,776,945,870),(690,880,940,1020)): m[int((y0-Y0)/(Y1-Y0)*h):int((y1-Y0)/(Y1-Y0)*h),int((x0-X0)/(X1-X0)*w):int((x1-X0)/(X1-X0)*w)]=False
m[int(.76*h):]=False; m|=(mn>228)&(sat<22)&(np.arange(h)[:,None]<.72*h)&(np.arange(h)[:,None]>.55*h); k=np.where(m&(sat<34),np.clip((235-mn)/75,0,1),1); b[...,:3]=np.where((k<1)[...,None],np.clip((b[...,:3]-250*(1-k[...,None]))/np.maximum(k[...,None],.12),0,150),b[...,:3]); b[...,3]*=k; guarda('barco',b.astype(U),86)

# el ojo de buey, empotrado en el casco (donde había una portilla de cañón), y el catalejo que sale por él
i=lee('AF-26'); f=i.shape[1]/1000; tubo=poli(i,f,[[(441,184),(451,181),(476,178),(480,171),(490,170),(517,163),(522,155),(535,154),(572,143),(580,138),(601,133),(612,135),(626,150),(629,172),(626,192),(617,205),(608,209),(591,211),(584,207),(546,209),(540,212),(525,211),(518,209),(498,210),(490,213),(480,211),(476,208),(459,211),(453,215),(445,212),(440,199)]])>127; tubo=(cv2.morphologyEx((tubo&(i.min(2)<225)).astype(U),cv2.MORPH_CLOSE,np.ones((41,41),U))&cv2.erode(tubo.astype(U),np.ones((3,3),U)))
x0,y0,x1,y1=[int(v*f) for v in (436,129,633,219)]; g=np.dstack([i,cv2.GaussianBlur(tubo*255,(0,0),1)])[y0:y1,x0:x1][:,::-1]; guarda('catalejo',cv2.resize(g,None,fx=.8,fy=.8,interpolation=cv2.INTER_AREA),84)
eje=489; o=i.copy(); q=np.zeros(tubo.shape,U); q[int(138*f):int(222*f),int(516*f):]=1; q=cv2.dilate(tubo,np.ones((9,9),U))|q; xs=np.clip((2*eje*f-np.arange(i.shape[1])).astype(int),0,i.shape[1]-1); al=cv2.GaussianBlur(q.astype(np.float32),(0,0),5)[...,None]; al=np.maximum(al,cv2.dilate(tubo,np.ones((9,9),U))[...,None]); o=(i*(1-al)+i[:,xs]*al).astype(U); q=q>0
Y,X=np.mgrid[0:i.shape[0],0:i.shape[1]]/f; e=lambda cx,cy,a,b: ((X-cx)/a)**2+((Y-cy)/b)**2; hueco=e(481.5,192.5,48.5,64)<1; pared=(e(489,192.5,56.5,66)<1)&~hueco&q; o[pared]=(62,66,88)
an=e(480.5,193,88.5,100)<1; luz=np.clip(1-np.hypot((X-478)/50,(Y-215)/62),0,1)[...,None]; o[hueco]=(np.array([22,16,20])+luz*np.array([20,62,110]))[hueco]
x0,y0,x1,y1=[int(v*f) for v in (389,90,572,296)]; aro=np.dstack([o,cv2.GaussianBlur(an.astype(U)*255,(0,0),1)])[y0:y1,x0:x1]
PX,PY,PA=636,1030,104 # centro y alto del ojo de buey, en píxeles de «barco»
def empotra(b,k,ox=0,oy=0): # b: el barco (o un trozo) a k veces el tamaño de «barco»
    H=int(PA*k); W=int(H*aro.shape[1]/aro.shape[0]*.86); r=cv2.resize(aro,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32); cx,cy=int((PX-ox)*k),int((PY-oy)*k); m=np.zeros(b.shape[:2],np.float32); cv2.ellipse(m,(cx+int(3*k),cy+int(4*k)),(int(W*.53),int(H*.53)),0,0,360,1,-1); m=cv2.GaussianBlur(m,(0,0),4*k)*.6
    b[...,:3]=b[...,:3]*(1-m[...,None]); z=b[cy-H//2:cy-H//2+H,cx-W//2:cx-W//2+W]; al=r[...,3:]/255; z[...,:3]=z[...,:3]*(1-al)+r[...,:3]*np.array([.86,.88,.92])*al; z[...,3:]=np.maximum(z[...,3:],r[...,3:]); return b
b=cv2.imread(f'{O}/barco.webp',-1).astype(np.float32); h,w=b.shape[:2]; j=lee('AF-25'); f=j.shape[1]/1000; K=(X1-X0)*f/w; ox,oy=330,850
c=j[int(Y0*f+oy*K):int(Y1*f),int(X0*f+ox*K):int(X1*f)]; al=cv2.resize(b[oy:,ox:,3],(c.shape[1],c.shape[0]),interpolation=cv2.INTER_LINEAR); hh,ww=c.shape[:2]; borde=np.clip(np.minimum(np.arange(ww)[None,:],np.arange(hh)[:,None])/50,0,1); c=np.dstack([c.astype(np.float32),al*borde])
guarda('casco',empotra(c,K,ox,oy).clip(0,255).astype(U),76); guarda('barco',empotra(b,1).clip(0,255).astype(U),80); print('CASCO',[ox,oy,round(ox+ww/K,1),round(oy+hh/K,1)],(w,h),K)

# la joya naranja: la de la hoja del Reino que ya tenía la familia (orden P)
j=cv2.imread(f'{E}/../reino/reino-joya-2.webp',-1)
def pegatina(i,ancho=16,blanco=222): # quita el borde blanco: lo casi blanco que toca lo transparente
    i=cv2.copyMakeBorder(i,6,6,6,6,cv2.BORDER_CONSTANT,value=(0,0,0,0)); a=i[...,3]; bl=((i[...,:3].min(2)>blanco)&(a>0)).astype(U); fu=(a<40).astype(U); q=fu.copy()
    for _ in range(ancho): q=cv2.dilate(q,np.ones((3,3),U))&(bl|fu)
    q=cv2.dilate(q,np.ones((3,3),U)); i[...,3]=np.minimum(a,cv2.GaussianBlur((1-q)*255,(0,0),.7)); y,x=np.where(i[...,3]>20); return i[y.min():y.max()+1,x.min():x.max()+1]
j=pegatina(j); guarda('joya',cv2.resize(j,None,fx=min(1,260/j.shape[0]),fy=min(1,260/j.shape[0]),interpolation=cv2.INTER_AREA),86)

# --- ella (de la familia: nunca al repositorio)
D=dict(d=P,q=82)
def pinta6(c,n,a,h=(),**k): saca('AF-6',c,'ella-'+n,a,h,**{**D,**k})
pinta6((32,28,240,318),'monta',560,200,salvo=(30,270,240,320))
def riendas(i,f): # el unicornio no lleva riendas
    m=cv2.dilate(poli(i,f,[[(352,204),(362,204),(361,223),(359,256),(359,280),(349,279),(350,246)],[(407,204),(417,204),(418,233),(419,256),(417,282),(406,280),(408,250),(409,223)],[(374,184),(396,184),(396,192),(374,192)]]),np.ones((3,3),U)); return cv2.inpaint(i,m,5,cv2.INPAINT_TELEA)
con('AF-6',riendas,(282,28,488,325),'ella-monta-f',560,200,salvo=(282,270,488,325),**D)
pinta6((545,25,722,345),'acaricia',620,120,salvo=(545,285,722,345)); pinta6((765,35,940,345),'frente',620,120,salvo=(765,285,940,345))
con('AF-6',solo([(60,395),(70,380),(95,355),(120,335),(150,335),(205,368),(203,378),(186,390),(186,455),(200,500),(205,560),(206,592),(195,606),(182,612),(182,645),(98,645),(96,610),(76,600),(66,585),(76,540),(82,515),(80,470),(90,450),(92,405),(66,402)]),(55,328,212,648),'ella-nenufar',620,60,salvo=(55,600,212,648),**D)
con('AF-6',solo([(302,405),(287,413),(287,427),(302,437),(312,464),(325,480),(325,497),(339,505),(342,521),(340,544),(327,557),(325,571),(330,589),(347,599),(377,601),(399,599),(407,584),(437,557),(449,544),(461,527),(459,515),(452,512),(446,517),(444,531),(436,531),(437,517),(431,510),(422,514),(421,526),(404,524),(407,505),(419,504),(425,486),(442,466),(457,437),(475,430),(476,420),(462,405),(444,413),(447,433),(441,443),(431,458),(423,469),(419,467),(424,452),(412,427),(404,407),(402,393),(378,380),(352,393),(352,402),(337,420),(334,444),(327,457),(315,437),(318,413)]),(278,376,484,604),'ella-tobogan',560,60,**D)
pinta6((530,378,725,640),'estrella-mar',540,120,salvo=(530,580,725,640)); pinta6((765,392,928,640),'agacha',520,60,salvo=(765,585,930,640))
# el borde de delante del cesto, aparte: la fruta va por detrás
b=cv2.imread(f'{O}/cesto.webp',-1); h,w=b.shape[:2]; x=np.arange(w); y=190+40*np.sqrt(np.clip(1-((x-170)/152)**2,0,1)); b[...,3]=(b[...,3]*np.clip(np.arange(h)[:,None]-y+1,0,1)).astype(U); b[:,(x<14)|(x>w-16)]=0; guarda('cesto-d',b)
# las motas de papel que quedan entre los pelos y las hierbas del borde (las setas, no)
def motas():
    a=cv2.imread(f'{O}/ogro.webp',-1); b=a[...,:3].astype(int); q=(b.min(2)>150)&(b.max(2)-b.min(2)<48)&(cv2.erode((a[...,3]>200).astype(U),np.ones((3,3),U),iterations=5,borderValue=0)==0); q[88:130,160:200]=q[60:130,495:545]=False
    a[...,3]=np.where(cv2.dilate(q.astype(U),np.ones((2,2),U))>0,0,a[...,3]); g,e,st,_=cv2.connectedComponentsWithStats((a[...,3]>60).astype(U)); a[(e>0)&(e!=1+st[1:,4].argmax())]=0; guarda('ogro',a,80)
motas()
# del ogro despierto solo hace falta la cara (y los ojos del oso), en el mismo marco que el dormido: los dos dibujos calcan (0,04 % de diferencia), y así se pinta sobre su mismo relieve
def despierto():
    i=lee('AF-7'); f=i.shape[1]/1000; a=cv2.imread(f'{O}/ogro.webp',-1); H,W=a.shape[:2]; X0,Y0,X1,Y1=[v*f for v in CAJA['ogro']]; M=np.float32([[1.000371,-.00077,2.31],[.00077,1.000371,-.711]]) # de la figura despierta a la dormida (medido con cv2.estimateAffinePartial2D)
    w,h=X1-X0,Y1-Y0; q=cv2.warpAffine(i[int(65*f):int(610*f),int(525*f):int(955*f)],M,(int(430*f),int(545*f)),borderMode=cv2.BORDER_REPLICATE); x,y=int(round(X0-int(40*f))),int(round(Y0-int(65*f))); q=cv2.resize(q[y:y+int(round(h)),x:x+int(round(w))],(W,H),interpolation=cv2.INTER_AREA)
    m=np.zeros((H,W),U); cv2.ellipse(m,(345,145),(74,88),0,0,360,255,-1); cv2.ellipse(m,(268,232),(46,36),0,0,360,255,-1); m=cv2.GaussianBlur(m,(0,0),4)/255.; guarda('ogro-cara',np.dstack([q,(a[...,3]*m).astype(U)]))
despierto()
import os
for n in ('ogro-ojo','ar-ojos','u-galopa','farolillo'): os.remove(f'{O}/{n}.webp') if os.path.exists(f'{O}/{n}.webp') else None
# siempre seis colas: a dos posturas del zorro les faltan; se les pone por detrás la cola alta de `z-espalda`, girada
z=cv2.imread(f'{O}/z-espalda.webp',-1); m=np.zeros(z.shape[:2],U); cv2.fillPoly(m,[np.array([(52,50),(118,46),(150,98),(156,152),(178,195),(168,226),(122,200),(86,150),(68,104)])],255,cv2.LINE_AA); z[...,3]=np.minimum(z[...,3],m)
def cola(b,x,y,gx,gy,k):
    # base en (x,y), la punta hacia (gx,gy) y `k` veces su tamaño
    h,w=b.shape[:2]; a=np.arctan2(gy,gx)-np.arctan2(-160,-85); c,s_=np.cos(a)*k,np.sin(a)*k; M=np.float32([[c,-s_,x-c*165+s_*212],[s_,c,y-s_*165-c*212]]); q=cv2.warpAffine(z.astype(np.float32)*np.dstack([z[...,3:]/255.]*3+[np.ones(z.shape[:2])]),M,(w,h),flags=cv2.INTER_AREA)
    A=b[...,3:]/255.; Q=q[...,3:]/255.; al=A+Q*(1-A); col=(b[...,:3]*A+q[...,:3]*(1-A))/np.maximum(al,1e-3); return np.dstack([np.clip(col,0,255),al*255]).astype(U)
b=cv2.imread(f'{O}/z-corre.webp',-1); b=cola(b,172,190,-95,95,.62); guarda('z-corre',b)
b=cv2.imread(f'{O}/z-caza.webp',-1); b=cola(b,176,226,-62,-150,.8); b=cola(b,190,240,40,120,.62); guarda('z-caza',b)
# las motas blancas del papel que quedan entre raíces, juncos, ramas y cascos: fuera
for n in ('raiz','juncos','nido','viejo','barco','a-grunon','a-duerme','a-manos','a-frondoso','caido','zarzas','rama','seco','moras','helecho','roca'):
    b=cv2.imread(f'{O}/{n}.webp',-1); c=b[...,:3].astype(int); m=((c.min(2)>205)&(c.max(2)-c.min(2)<22)&(b[...,3]>60)).astype(U); k,et,st,_=cv2.connectedComponentsWithStats(m)
    q=np.isin(et,[j for j in range(1,k) if st[j,4]>5]); b[...,3]=(b[...,3]*(1-cv2.GaussianBlur(cv2.dilate(q.astype(U),np.ones((3,3),U))*255,(0,0),.7)/255.)).astype(U); guarda(n,b)
for f_ in sorted(os.listdir(O)):
    if re.match(r'u-|z-|l-(?!jefe)|lobito|ciervo|buho',f_):
        b=cv2.imread(f'{O}/{f_}',-1); k,et,st,_=cv2.connectedComponentsWithStats((b[...,3]>40).astype(U)); q=np.isin(et,[j for j in range(1,k) if st[j,4]<90])
        if q.any() and not f_.startswith('l-'): b[...,3]=np.where(cv2.dilate(q.astype(U),np.ones((3,3),U))>0,0,b[...,3]); guarda(f_[:-5],b)
json.dump({'araña':AR,'caja':CAJA},open(f'{O}/bosque.json','w'))
