# El cielo y el gato de estrellas (orden AD). Uso, como cuarto.py: estrellas.py <carpeta con AD-*.jpg> <salida> <salida de la princesa (no se usa)>
from recortes import *
i=lee('AD-1'); f=i.shape[1]/2000; m=np.zeros(i.shape[:2],np.uint8)
cv2.rectangle(m,(int(496*f),int(910*f)),(int(536*f),int(938*f)),255,-1); i=cv2.inpaint(i,m,5,cv2.INPAINT_TELEA) # unos garabatos sueltos en el cielo
X0,Y0,X1,Y1=[int(v*f) for v in (715,630,812,712)]; b=cv2.GaussianBlur(i[Y0:Y1,X0:X1],(0,0),4*f); k=cv2.GaussianBlur(np.pad(np.ones((Y1-Y0-24,X1-X0-24),np.float32),12),(0,0),6)[...,None]; i[Y0:Y1,X0:X1]=(b*k+i[Y0:Y1,X0:X1]*(1-k)).astype(np.uint8) # y una trama de puntos
guarda('cielo',cv2.resize(i,(1600,1067),interpolation=cv2.INTER_AREA),82)
S=dict(salvo=(0,0,1000,667)) # todo lo blanco de dentro es suyo
saca('AD-2',(106.5,55,291.5,325),'ge-frente',420,**S); saca('AD-2',(429.5,55,614.5,325),'ge-mira',420,**S); saca('AD-2',(735,65,915,320),'ge-espalda',340,**S)
saca('AD-2',(127,385,232,596),'ge-cola',260,**S); saca('AD-2',(398,362,605,640),'ge-caza',340,60); saca('AD-2',(668,415,935,590),'ge-duerme',260,**S)
print('\n',json.dumps(CAJA))
