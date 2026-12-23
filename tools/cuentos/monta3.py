import json,base64
d='prueba3/web/'; b=lambda f,m:f'data:{m};base64,'+base64.b64encode(open(d+f,'rb').read()).decode()
D=json.load(open(d+'tiempos.json')); D['cajas']=json.load(open(d+'cajas.json'))
s=open('escena3.html').read()
s=s.replace('/*DATOS*/',json.dumps(D,ensure_ascii=False)).replace('/*IMAGENES*/',json.dumps({n:b(n+'.webp','image/webp') for n in ['fondo',*D['cajas']]})).replace('/*SONIDOS*/',json.dumps([b('1.mp3','audio/mpeg'),b('2.mp3','audio/mpeg')]))
open('prueba3/caperucita-escena-de-prueba.html','w').write(s); print(len(s)//1024,'KB')
