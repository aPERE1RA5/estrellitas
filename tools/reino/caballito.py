# El caballito de estrellas del Mar Profundo (orden AT-1). Uso: caballito.py <carpeta con AT-1.jpg> <salida (dibujos/mar)> <no se usa>
from recortes import *
H=1500 # se quitan los huecos grandes (el rizo de la cola); los trocitos muy claros de las aletas son suyos
for n,c,a,salvo in (('cb-abre',(80,25,255,320),420,(190,85,212,115)),('cb-cierra',(430,25,580,320),420,(510,85,535,115)),('cb-vuela',(700,55,950,305),420,(880,115,910,145)),
    ('cb-alegre',(95,350,258,648),420,(0,0,0,0)),('cb-juega',(360,380,640,620),360,(545,465,575,492)),('cb-duerme',(720,390,925,612),330,(0,0,0,0))): saca('AT-1',c,n,a,H,salvo=salvo)
print('\n',json.dumps(CAJA))
