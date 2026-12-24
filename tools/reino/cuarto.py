# La habitación secreta (orden AC). Uso, como palacio.py: cuarto.py <carpeta con AC-*.jpg> <salida> <salida de la princesa (no se usa)>
from recortes import *
i=lee('AC-1'); guarda('c-cuarto',cv2.resize(i,(1600,1067),interpolation=cv2.INTER_AREA),80)
saca('AC-2',(65,55,235,345),'c-mesilla',430,200,salvo=(135,128,162,165))
saca('AC-2',(515,135,715,335),'c-comoda',300,200); saca('AC-2',(748,135,958,335),'c-comoda2',300,200,salvo=(780,175,925,212))
saca('AC-2',(52,445,248,612),'c-baul',245); saca('AC-2',(280,400,485,612),'c-baul2',320,60)
saca('AC-2',(515,400,735,610),'c-caballo',330,60); saca('AC-2',(764,388,938,597),'c-puerta',380,borra=((760,593,774,600),(930,593,940,600)))
saca('AC-3',(52,60,282,318),'c-caja',260,borra=((241,140,290,190),)); saca('AC-3',(241,140,282,190),'c-manivela',70)
saca('AC-3',(338,95,446,295),'c-estrella',230); saca('AC-3',(513,48,718,312),'c-casita',470)
saca('AC-3',(775,83,930,298),'c-trompo',190); saca('AC-3',(62,398,246,582),'c-pelota',170); saca('AC-3',(288,415,502,567),'c-sombrero',130)
saca('AC-3',(554,350,680,625),'c-conejo',400); saca('AC-3',(748,352,938,612),'c-dibujo',420,salvo=(0,0,1000,667))
saca('AC-4',(28,240,243,436),'c-tizon',250); saca('AC-4',(258,238,473,432),'c-tizon-tapa',250); saca('AC-4',(478,295,748,428),'c-tizon-duerme',190)
print('\n',json.dumps(CAJA))
