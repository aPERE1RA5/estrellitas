# Portada (tapa), miniaturas de «ordena el cuento» y caras de «¿quién lo dijo?». Uso: laminas.py <laminas> <recortes> <salida>
import cv2,sys,numpy as np
L,R,O=sys.argv[1:4]
def web(n,i,q): cv2.imwrite(f'{O}/{n}.webp',i,[cv2.IMWRITE_WEBP_QUALITY,q])
def lee(n): return cv2.imread(f'{L}/{n}.jpg')
t=lee('P-1'); web('tapa',cv2.resize(t,(960,1280),interpolation=cv2.INTER_AREA),80) # la portada es vertical (3:4): nunca a la medida de las láminas
web('tapa-fondo',cv2.GaussianBlur(cv2.resize(t,(48,64),interpolation=cv2.INTER_AREA),(0,0),2),80) # sus colores, borrosos, detrás
for k,(n,x,y,w) in enumerate([('1-A',330,120,1500),('2-A',0,150,1500),('A',380,130,1400),('4-A',150,300,1300),('5-C',850,430,1100),('6-A',330,250,1500),('8-C',240,320,1300),('9-A',380,350,1500)],1):
    i=cv2.resize(lee(n),(2000,1333)); h=w*2//3; web(f'mini-{k}',cv2.resize(i[y:y+h,x:x+w],(480,320),interpolation=cv2.INTER_AREA),80)
# de cada recorte, el cuadrado de la cabeza (en fracciones de su ancho): x, y, lado
for n,(f,x,y,l) in dict(caperucita=('1-capeA',.16,0,.68),mama=('1-mamaA',.24,0,.58),abuela=('6-abuelaD',.2,0,.6),lobo=('3-loboA',0,0,.55),cazador=('8-cazB',.12,0,.72)).items():
    i=cv2.imread(f'{R}/{f}.webp',-1); w=i.shape[1]; a,b,c=int(x*w),int(y*w),int(l*w); web('cara-'+n,cv2.resize(i[b:b+c,a:a+c],(256,256),interpolation=cv2.INTER_AREA),85)
