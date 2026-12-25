# El conejito de estrellas y la varita (orden AE). Uso, como estrellas.py: conejo.py <carpeta con AE-*.jpg> <salida> <salida de la princesa (no se usa)>
from recortes import *
S=dict(salvo=(0,0,1000,1000)) # todo lo blanco de dentro es suyo (barriga, colita)
saca('AE-1',(60,20,290,345),'cn-salta',440,**S); saca('AE-1',(380,20,605,345),'cn-mira',440,**S); saca('AE-1',(740,30,900,335),'cn-espalda',340,**S)
saca('AE-1',(70,345,300,640),'cn-corre',340,**S); saca('AE-1',(390,335,612,642),'cn-caza',360,[(557,429)]); saca('AE-1',(700,380,950,580),'cn-duerme',240,**S)
saca('AE-2',(340,80,660,920),'varita',400,**S)
for n in ('cn-salta','cn-mira','cn-espalda','cn-corre','cn-caza','cn-duerme'): # las puntas de los bigotes quedan sueltas, como motas: fuera
    i=cv2.imread(f'{O}/{n}.webp',-1); _,e,t,_=cv2.connectedComponentsWithStats((i[...,3]>8).astype(np.uint8)); i[...,3][e!=1+t[1:,4].argmax()]=0; cv2.imwrite(f'{O}/{n}.webp',i,[cv2.IMWRITE_WEBP_QUALITY,88])
print('\n',json.dumps(CAJA))
