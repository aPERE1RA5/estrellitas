import cv2,numpy as np,json
d='prueba3/'; o=d+'web/'
cv2.imwrite(o+'fondo.webp',cv2.resize(cv2.imread(d+'B.jpg'),(2000,1333),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,86])
caja={}
for n,f in {'capeA':'cape-A-limpio','capeC':'cape-C-limpio','loboA':'lobo-A-limpio','loboC':'lobo-C-limpio','tronco':'tronco','sCapeA':'cape-A-sombra','sCapeC':'cape-C-sombra','sLoboA':'lobo-A-sombra'}.items():
    i=cv2.imread(d+f+'.png',-1); a=i[...,3]>6; ys,xs=np.where(a); x0,x1,y0,y1=max(0,xs.min()-4),min(2000,xs.max()+5),max(0,ys.min()-4),min(1333,ys.max()+5)
    caja[n]=[int(x0),int(y0),int(x1),int(y1)]; cv2.imwrite(o+n+'.webp',i[y0:y1,x0:x1],[cv2.IMWRITE_WEBP_QUALITY,86])
json.dump(caja,open(o+'cajas.json','w')); print(caja)
