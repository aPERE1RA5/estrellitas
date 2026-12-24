# El Palacio de las Sombras: prepara las láminas de la orden AB. Uso: palacio.py <carpeta con AB-*.jpg> <salida> <salida de la princesa>
# Medidas en láminas de 1000 de ancho. Lo de la princesa va aparte: es de la familia y no entra en el repositorio.
import cv2,sys,json,numpy as np
E,O,P=sys.argv[1:4]
def lee(n): return cv2.imread(f'{E}/AB-{n}.jpg')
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
# --- paredes, suelo y techo: se repiten a lo largo
i=lee(5); k=i.shape[0]/2000; i=i[int(52*k):int((2000-38)*k)]; guarda('pared',cv2.resize(i,(1024,1024),interpolation=cv2.INTER_AREA),84)
i=lee(6); guarda('suelo',cv2.resize(i,(1024,1024),interpolation=cv2.INTER_AREA),84)
i=cv2.resize(lee(7),(2000,2000),interpolation=cv2.INTER_AREA); H=cv2.getPerspectiveTransform(np.float32([[499,407],[1506,407],[1364,1687],[644,1687]]),np.float32([[256,0],[768,0],[768,1024],[256,1024]])); guarda('techo',cv2.warpPerspective(i,H,(1024,1024),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REFLECT),80)
# --- el vestíbulo, sin su lámpara (la de la AB-16 cuelga delante y tapa el arreglo)
i=lee(8); f=i.shape[1]/1000; e=2048/i.shape[1]; i=cv2.resize(i,None,fx=e,fy=e,interpolation=cv2.INTER_AREA); f=2.048
m=np.zeros(i.shape[:2],np.uint8)
for p in ([(496,0),(504,0),(504,30),(522,34),(520,64),(516,72),(546,72),(560,88),(578,106),(584,126),(580,174),(566,178),(545,184),(522,192),(506,208),(494,208),(478,192),(455,184),(434,178),(420,174),(416,126),(422,106),(440,88),(454,72),(484,72),(480,64),(478,34),(496,30)],): cv2.fillPoly(m,[(np.array(p)*f).astype(np.int32)],255)
r=cv2.inpaint(cv2.resize(i,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(cv2.resize(m,None,fx=.25,fy=.25)>20).astype(np.uint8),6,cv2.INPAINT_TELEA); r=cv2.resize(r,(i.shape[1],i.shape[0]),interpolation=cv2.INTER_CUBIC)
# la ventana de detrás se rehace por columnas: cristal azul y el arco de piedra por encima
k=cv2.GaussianBlur(m,(0,0),2)[...,None]/255.; i=(i*(1-k)+r*k).astype(np.uint8); guarda('vestibulo',i,84)
# el sillón de la izquierda, suelto: ella pasa por detrás
m=np.zeros(i.shape[:2],np.uint8); cv2.fillPoly(m,[(np.array([(0,533),(8,526),(20,523),(38,522),(50,526),(60,527),(67,532),(73,543),(77,560),(81,570),(91,577),(105,579),(116,581),(125,586),(129,605),(136,636),(144,646),(166,655),(150,667),(0,667)])*f).astype(np.int32)],255,cv2.LINE_AA); guarda('silla',np.dstack([i,cv2.GaussianBlur(m,(0,0),.8)])[int(500*f):,:int(180*f)],88)
# --- personajes
for c,n,cara in (((330,20,680,650),'pen-rie',(440,130,535,220)),((655,20,975,650),'pen-senala',(775,165,855,255)),((85,20,302,650),'pen',(160,160,238,238))): saca(1,c,n,760,150,umbral=222,salvo=cara) # sin el resplandor de la lamparita: la luz la pone el juego
saca(2,(585,30,785,470),'pen-susto',760,150,umbral=222,salvo=(650,110,705,170)); saca(2,(790,175,965,355),'tizon',300); saca(2,(250,428,465,640),'tizon-sube',340); saca(2,(525,485,765,650),'tizon-baja',300)
saca(14,(660,350,980,640),'gato',330)
# --- cosas
saca(9,(40,60,275,320),'sillon',420); saca(9,(315,40,452,320),'candelabro',520,200); saca(9,(560,25,680,322),'reloj',620); saca(9,(750,40,955,322),'jarron',480,150); saca(9,(55,345,240,640),'cortina',620)
saca(9,(285,360,485,630),'espejo',520); saca(9,(535,345,700,640),'arpa',560,40,umbral=226); saca(9,(770,395,930,640),'mesita',470,250)
saca(16,(380,325,620,625),'lampara',760,60)
saca(11,(50,130,310,280),'maleta',340); saca(11,(355,115,650,280),'libros',360,60); saca(11,(690,130,960,280),'alfombra',380,60,giro=-15.5)
i=lee(12); saca(12,(20,130,335,540),'puerta',900,q=88)
# las dos hojas de madera, sueltas, y su hueco: para abrirla al acabar la prueba
j=cv2.imread(f'{O}/puerta.webp',-1); m=np.zeros(j.shape[:2],np.uint8); I=[(181,867),(181,790),(174,768),(174,395),(181,385),(181,352),(173,340),(179,306),(190,275),(205,247),(225,223),(250,203),(280,189),(312,182),(342.5,183)]
cv2.fillPoly(m,[np.array(I+[(685-x,y) for x,y in I[::-1]]).round().astype(np.int32)],255,cv2.LINE_AA); h=np.dstack([j[...,:3],m])[182:867]; guarda('hoja-i',h[:,170:343],86); guarda('hoja-d',h[:,343:516],86); guarda('hueco',cv2.resize(np.dstack([np.full((*m.shape,3),255,np.uint8),m])[182:867,170:516],(173,342),interpolation=cv2.INTER_AREA),80)
# la puerta se queda en marco, con el hueco abierto: va por delante de las hojas
j[...,3]=np.minimum(j[...,3],255-cv2.erode(m,np.ones((3,3),np.uint8))); guarda('puerta',j,88)
guarda('velita',cv2.imread(f'{O}/candelabro.webp',-1)[18:142,88:145],90)
# las ocho cosas de la prueba de las sombras: sin el blanco de asas y huecos, para que su silueta se reconozca
saca(19,(35,80,290,310),'o-tetera',300,2500); saca(19,(470,50,755,335),'o-paraguas',300,300); saca(19,(730,45,935,345),'o-violin',360,300)
saca(19,(315,50,440,335),'o-llave',360,300); saca(19,(85,375,235,615),'o-copa',340); saca(19,(310,360,445,625),'o-farol',360,[(376,385)]); saca(19,(475,385,735,610),'o-regadera',300,[(633,430),(705,480),(570,505)]); saca(19,(750,405,955,595),'o-sombrero',280)
# telaraña: solo los hilos, claros
i=lee(11); f=i.shape[1]/1000; j=i[int(355*f):int(620*f),int(362*f):int(635*f)].astype(np.float32); al=np.clip((250-j.min(2))/95,0,1); al[al<.06]=0; j=np.dstack([np.full(al.shape,250.),np.full(al.shape,240.),np.full(al.shape,235.),al*235]).astype(np.uint8); guarda('telarana',cv2.resize(j,(640,int(640*j.shape[0]/j.shape[1])),interpolation=cv2.INTER_AREA),80)
# --- retratos: el iris se separa (se mueve aparte) y en su sitio queda el blanco del ojo
RET={'r-bigote':((70,30,325,330),[(178.4,152.6,3.7),(210.9,152.6,3.7)]),'r-dama':((375,20,625,345),[(486.9,180.3,3.1),(512.4,180.3,3.1)]),'r-gato':((665,25,950,335),[(785.1,168.1,5.2),(826,168.1,5.2)]),'r-gemelas':((60,362,332,635),[(150.4,480.8,3.1),(171.5,480.8,3.1),(222.1,480.8,3.1),(243.7,480.8,3.1)]),'r-abuela':((375,358,625,638),[(481,476,3.2),(510.1,476,3.2)]),'r-pez':((670,350,945,642),[(805.6,485.6,4.9)])}
OJOS={}
for n,(caja,ojos) in RET.items():
    def sin(i,f,ojos=ojos,n=n):
        i=i.copy()
        for x,y,r in ojos:
            m=np.zeros(i.shape[:2],np.uint8); c=(int(x*f),int(y*f)); cv2.circle(m,c,int((r+.5)*f),255,-1)
            col=np.array({'r-gato':(70,150,160),'r-pez':(175,225,240)}.get(n,(205,222,232)),np.float32); k=cv2.GaussianBlur(m,(0,0),1.2)[...,None]/255.; i=(i*(1-k)+col*k).astype(np.uint8)
        return i
    c=saca(10,caja,n,560,encima=sin); w,h=c[2]-c[0],c[3]-c[1]; j=lee(10); f=j.shape[1]/1000; r=ojos[0][2]
    x,y=ojos[0][0],ojos[0][1]; q=int(r*f)+2; p=j[int(y*f)-q:int(y*f)+q,int(x*f)-q:int(x*f)+q]; a=np.zeros(p.shape[:2],np.uint8); cv2.circle(a,(q,q),int(r*f)-1,255,-1); guarda('iris-'+n[2:],cv2.resize(np.dstack([p,cv2.GaussianBlur(a,(0,0),.8)]),(64,64),interpolation=cv2.INTER_CUBIC),92)
    OJOS[n]=[[round((x-c[0])/w,4),round(1-(y-c[1])/h,4),round(2*(r*f+2)/f/h,4)] for x,y,r in ojos]
# las gemelas muertas de risa: ojos apretados, mejillas y una boca enorme
def risa(i,f):
    i=i.copy()
    for cx in (161,232.9):
        for d in (-10.6,10.8) if cx<200 else (-10.8,10.8):
            x=cx+d; m=np.zeros(i.shape[:2],np.uint8); cv2.ellipse(m,(int(x*f),int(481*f)),(int(7.4*f),int(4.6*f)),0,0,360,255,-1); y0,y1,x0,x1=[int(v*f) for v in (465,495,x-14,x+14)]; i[y0:y1,x0:x1]=cv2.inpaint(i[y0:y1,x0:x1],m[y0:y1,x0:x1],5,cv2.INPAINT_TELEA)
            cv2.ellipse(i,(int(x*f),int(484.5*f)),(int(5.8*f),int(5*f)),0,200,340,(38,52,78),int(1.25*f),cv2.LINE_AA)
        m=np.zeros(i.shape[:2],np.uint8); cv2.ellipse(m,(int(cx*f),int(501*f)),(int(8.5*f),int(4.5*f)),0,0,360,255,-1); y0,y1,x0,x1=[int(v*f) for v in (492,512,cx-14,cx+14)]; i[y0:y1,x0:x1]=cv2.inpaint(i[y0:y1,x0:x1],m[y0:y1,x0:x1],5,cv2.INPAINT_TELEA)
        t=np.linspace(0,np.pi,40); b=np.array([(cx-7.6*np.cos(u),497.5+9.6*np.sin(u)**.8) for u in t]+[(cx,498.8)]); b=(b*f).astype(np.int32); cv2.fillPoly(i,[b],(40,30,92),cv2.LINE_AA)
        z=np.zeros(i.shape[:2],np.uint8); cv2.fillPoly(z,[b],255); l=np.zeros_like(z); cv2.ellipse(l,(int(cx*f),int(507.5*f)),(int(5*f),int(3.6*f)),0,0,360,255,-1); i[(z>0)&(l>0)]=(120,120,214); l[:]=0; cv2.rectangle(l,(int((cx-6)*f),int(496*f)),(int((cx+6)*f),int(500.3*f)),255,-1); i[(z>0)&(l>0)]=(232,240,246)
        cv2.polylines(i,[b],True,(38,52,78),int(.8*f),cv2.LINE_AA)
        for d in (-15,15): g=np.zeros(i.shape[:2],np.float32); cv2.circle(g,(int((cx+d)*f),int(495*f)),int(4*f),1,-1); g=cv2.GaussianBlur(g,(0,0),2*f)[...,None]*.45; i=(i*(1-g)+np.array((120,120,235))*g).astype(np.uint8)
    return i
saca(10,RET['r-gemelas'][0],'r-gemelas-ri',560,encima=risa)
json.dump({'ojos':OJOS,'caja':{k:CAJA[k] for k in ('lampara','candelabro','reloj','puerta')}},open(f'{O}/palacio.json','w'))
# --- la princesa, con la varita
i=lee(3); f=i.shape[1]/1000; a=1-papel(i,[],f,246).astype(np.uint8)
saca(3,(270,105,475,580),'ella-atras',760,(),90,P)
# el brazo que lleva la varita, para el pasillo: se une al cuerpo por la manga
i=lee(3); k=np.zeros(i.shape[:2],np.uint8); cv2.fillPoly(k,[(np.array([(212,264),(222,262),(236,236),(243,205),(255,196),(240,158),(244,145),(242,124),(264,106),(294,124),(290,160),(275,175),(275,232),(266,262),(250,275),(236,285),(221,294),(217,280)])*f).astype(np.int32)],1)
b=((i.min(2)<236).astype(np.uint8)&k); n,g,st,_=cv2.connectedComponentsWithStats(b,connectivity=4); no=(k&(1-b)); n2,g2,s2,_=cv2.connectedComponentsWithStats(no,connectivity=4); b=(g==1+st[1:,4].argmax()).astype(np.uint8)
fl=np.zeros_like(b); # la flor, entera
cv2.fillPoly(b,[(np.array([(254,104),(284,104),(300,120),(296,150),(284,164),(280,153),(262,150),(256,153),(240,160),(236,110)])*f).astype(np.int32)],0) # el resplandor pintado, fuera
cv2.fillPoly(fl,[(np.array([(270,110),(275,117),(277,125),(286,125),(293,129),(288,137),(281,140),(284,147),(283,157),(275,155),(267,150),(258,153),(248,153),(250,144),(256,137),(249,131),(245,121),(254,121),(261,125),(264,116)])*f).astype(np.int32)],1); b|=fl
# entera y quieta, para las escenas: el cuerpo de siempre y este brazo
cu=1-papel(i,[],f,240).astype(np.uint8); cu[:,int(268*f):]=0; cu[:int(196*f),int(224*f):]=0; cu[:int(262*f),int(236*f):]=0; ent=cu|b; ent[:int(100*f)]=0
n,g,st,_=cv2.connectedComponentsWithStats(ent); ent=(g==1+st[1:,4].argmax()).astype(np.uint8)
def brazo(b,nom,alto):
    y,x=np.where(b>0); Y0,Y1,X0,X1=y.min(),y.max()+1,x.min(),x.max()+1; b=cv2.erode(b,np.ones((3,3),np.uint8)); R=(slice(Y0,Y1),slice(X0,X1)); uno=np.ones((3,3),np.uint8)
    r=np.dstack([cv2.inpaint(i[R],cv2.dilate(1-b,uno)[R]&cv2.dilate(b,np.ones((7,7),np.uint8))[R],3,cv2.INPAINT_TELEA),cv2.GaussianBlur(b*255,(0,0),.8)[R]]); k=alto/r.shape[0]; guarda(nom,cv2.resize(r,None,fx=k,fy=k,interpolation=cv2.INTER_AREA),90,P); CAJA[nom]=[round(v/f,1) for v in (X0,Y0,X1,Y1)]
brazo(b,'ella-vara',520); brazo(ent,'ella-varita',900)
print('\n',json.dumps({k:CAJA[k] for k in ('ella-vara','ella-varita','lampara','candelabro','reloj','puerta','pen-rie','pen-senala','pen')}),'\n',json.dumps(OJOS))
