# El Palacio, segunda parte: del túnel de las armaduras al bosque. Uso, como palacio.py: palacio2.py <carpeta con AB-*.jpg> <salida> <salida de la princesa>
from recortes import *
B='15-bis'
# --- armaduras y ratones
saca(12,(655,120,985,540),'arco',900,900); saca(14,(95,315,260,640),'armadura',560,300); saca(14,(370,325,620,640),'achis',560,300)
saca(14,(65,55,305,300),'raton-gorra',330); saca(14,(425,55,625,300),'raton-gafas',330); saca(14,(760,105,905,290),'raton-mini',280)
# --- la Armadura Gigante: sus posturas, y sin lo que va perdiendo (el penacho)
G={'quieta':(75,25,300,335),'espada':(690,20,935,335),'pisa':(65,345,305,640),'casco':(410,350,600,640),'sentada':(630,375,955,645)}
def lejos(i,f,p):
    i=i.copy(); cv2.fillPoly(i,[(np.array(p)*f).astype(np.int32)],(255,255,255)); return i
def saca2(n,caja,nom,alto,polis,**k):
    """Como saca, pero borrando antes lo que hay en esos polígonos."""
    import recortes; de=recortes.lee; j=de(n); f=j.shape[1]/1000
    for p in polis: j=lejos(j,f,p)
    recortes.lee=lambda m:j; r=saca(n,caja,nom,alto,**k); recortes.lee=de; return r
for n,c in G.items():
    if n!='sentada': saca(13,c,'g-'+n,760,200)
PEN=[(160,25),(250,25),(250,95),(212,92),(204,74),(190,66),(176,70),(160,66)]
saca2(13,G['quieta'],'g-quieta2',760,[PEN],huecos=200)
saca2(13,G['sentada'],'g-sentada',760,[[(790,378),(890,378),(890,448),(846,440),(836,424),(822,419),(808,424),(795,420)],[(625,540),(715,540),(712,570),(694,574),(640,625),(625,625)]],huecos=200)
saca2(13,(168,25,245,92),'penacho',260,[[(160,72),(209,72),(209,100),(160,100)]])
# --- fantasmas: blancos sobre blanco, por su contorno azul
for n,c,al in (('f-susto',(40,30,265,370),520),('f-tapa',(290,50,450,370),520),('f-risa',(480,90,735,350),460),('f-lazo',(740,40,970,365),500),('mini',(280,390,470,630),380),('mini-espalda',(525,390,710,630),380),('mini-senala',(750,400,960,625),380)): saca(B,c,n,al,umbral=246)
saca2(B,(95,405,187,625),'mini-asoma',380,[[(186.6,400),(200,400),(200,635),(186.6,635)]],umbral=246)
# --- la bola (cuadrada y justa: la redondea y la hace rodar la gráfica), el polvo, los zapatitos, el agujero y la mesa
i=lee(16); f=i.shape[1]/1000; x,y,r=176,171,106; guarda('bola',cv2.resize(i[int((y-r)*f):int((y+r)*f),int((x-r)*f):int((x+r)*f)],(512,512),interpolation=cv2.INTER_AREA),84)
j=i[int(72*f):int(290*f),int(330*f):int(665*f)]; a=np.clip((250-j.min(2).astype(np.float32))/26,0,1)
for q in range(2): a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((25,25),np.uint8))
guarda('polvo',cv2.resize(np.dstack([j,(cv2.GaussianBlur(a,(0,0),7)*225).astype(np.uint8)]),None,fx=.55,fy=.55,interpolation=cv2.INTER_AREA),78)
j=i[int(112*f):int(280*f),int(705*f):int(945*f)]; h=cv2.cvtColor(j,cv2.COLOR_BGR2HSV); m=((h[...,1]>95)|(h[...,2]<120)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); n,g,st,_=cv2.connectedComponentsWithStats(m); m=(g==1+st[1:,4].argmax()).astype(np.uint8); c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); m[:]=0; cv2.drawContours(m,c,-1,255,-1); guarda('zapatos',cv2.resize(np.dstack([j,cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8)),(0,0),.8)]),None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA),86)
i=lee(11); x,y,r=181,485,84; j=i[int((y-r)*f):int((y+r)*f),int((x-r)*f):int((x+r)*f)]; m=np.zeros(j.shape[:2],np.uint8); q=j.shape[0]//2; cv2.circle(m,(q,q),q-3,255,-1,cv2.LINE_AA); guarda('agujero',cv2.resize(np.dstack([j,m]),(380,380),interpolation=cv2.INTER_AREA),84)
saca(11,(670,425,965,570),'mesa',330)
# --- el tobogán y el bosque, sin sus bordes claros
for n,nom in ((17,'tobogan'),(18,'bosque')):
    i=lee(n); f=i.shape[1]/1000; i=i[int(10*f):-int(10*f),int(15*f):-int(15*f)]; guarda(nom,cv2.resize(i,(1600,1067),interpolation=cv2.INTER_AREA),80)
json.dump({k:v for k,v in CAJA.items() if k[:2]=='g-'},open(f'{O}/gigante.json','w'))
# --- ella de frente, corriendo (es de la familia: nunca al repositorio)
for n,c in (('ella-corre1',(35,120,260,575)),('ella-corre2',(270,120,490,575)),('ella-vuela',(465,90,780,520)),('ella-mareada',(740,130,985,575))): saca(4,c,n,620,(),90,P,240)
print('\n',json.dumps(CAJA))
