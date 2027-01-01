# Portada (tapa), miniaturas de «ordena el cuento» y caras de «¿quién lo dijo?». Uso: laminas.py <laminas> <recortes> <salida> [cuento]
import cv2,sys,numpy as np
L,R,O=sys.argv[1:4]; Q=sys.argv[4] if len(sys.argv)>4 else 'caperucita'
# tapa: lámina y trozo (x, y, ancho) si no es una portada vertical; minis: lámina, x, y, ancho; caras: recorte y cuadrado de la cabeza (en fracciones de su ancho): x, y, lado
CUENTO=dict(
 caperucita=dict(tapa=('P-1',None),minis=[('1-A',330,120,1500),('2-A',0,150,1500),('A',380,130,1400),('4-A',150,300,1300),('5-C',850,430,1100),('6-A',330,250,1500),('8-C',240,320,1300),('9-A',380,350,1500)],
  caras=dict(caperucita=('1-capeA',.16,0,.68),mama=('1-mamaA',.24,0,.58),abuela=('6-abuelaD',.2,0,.6),lobo=('3-loboA',0,0,.55),cazador=('8-cazB',.12,0,.72))),
 cerditos=dict(tapa=('T-1',None),minis=[('1-A',100,250,1500),('P-3',280,180,1450),('M-3',330,190,1450),('L-3',290,60,1500),('P-6',380,320,1500),('M-6',140,240,1700),('L-6',540,0,1150),('F-3',420,220,1300)],
  caras=dict(pequeno=('1-peqA',0,0,.92),mediano=('1-medA',.02,0,.86),mayor=('1-mayA',.04,0,.68),mama=('1-mamaA',0,0,.62),lobo=('P-loboA',.05,0,.62))),
 gato=dict(tapa=('T-1',None),minis=[('A-1',30,250,1300),('B-3',620,250,1350),('C-3',500,300,1200),('D-3',300,250,1500),('E-4',750,450,1250),('G-2',100,780,800),('I-2',300,200,1500),('J-3',150,320,1500)],
  caras=dict(gato=('9-gatoA',.1,0,.9),juan=('1-juanA',.2,0,.6),princesa=('4-prinA',.15,0,.7),campesina=('7-campA',.2,0,.6),ogro=('8-ogro',.17,0,.5),guardia=('u-firme',.0,0,1))),
 hansel=dict(tapa=('AM-57',None),minis=[], # sus miniaturas salen de las escenas montadas: paginas.mjs
  caras=dict(hansel=('h-punos',.08,0,.84),gretel=('g-nose',.24,0,.52),mama=('m-cesta',.2,0,.6),papa=('p-lena',.3,0,.55),bruja=('b-rie',.1,0,.8),ninos=('i-1',.2,0,.6))))[Q]
def web(n,i,q): cv2.imwrite(f'{O}/{n}.webp',i,[cv2.IMWRITE_WEBP_QUALITY,q])
def lee(n): return cv2.imread(f'{L}/{n}.jpg')
t=lee(CUENTO['tapa'][0]); z=CUENTO['tapa'][1]
if z: t=cv2.resize(t,(2000,1333))[z[1]:z[1]+z[2]*4//3,z[0]:z[0]+z[2]]
web('tapa',cv2.resize(t,(960,1280),interpolation=cv2.INTER_AREA),80) # la portada es vertical (3:4): nunca a la medida de las láminas
web('tapa-fondo',cv2.GaussianBlur(cv2.resize(t,(48,64),interpolation=cv2.INTER_AREA),(0,0),2),80) # sus colores, borrosos, detrás
for k,(n,x,y,w) in enumerate(CUENTO['minis'],1):
    i=cv2.resize(lee(n),(2000,1333)); h=w*2//3; web(f'mini-{k}',cv2.resize(i[y:y+h,x:x+w],(480,320),interpolation=cv2.INTER_AREA),80)
for n,(f,x,y,l) in CUENTO['caras'].items():
    i=cv2.imread(f'{R}/{f}.webp',-1); w=i.shape[1]; a,b,c=int(x*w),int(y*w),int(l*w); web('cara-'+n,cv2.resize(i[b:b+c,a:a+c],(256,256),interpolation=cv2.INTER_AREA),85)
