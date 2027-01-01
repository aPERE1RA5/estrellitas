# Junta la casa de dulce en 3D en los archivos que lee la app: cuentos/hansel/c3-casa.json (cámara, piezas y vuelo) y c3-casa.webp. Uso: python3 junta.py <carpeta de piezas.py y vuela.py>
# Si ya está publicada y cambia, cambia también su nombre (la caché de los cuentos no mira la versión).
import json, os, shutil, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../cuentos/hansel/c3-casa'); C = sys.argv[1]; lee = lambda n: json.load(open(os.path.join(C, n)))
json.dump({'camara': lee('camara.json'), 'malla': lee('casa.json'), 'cae': lee('casa-cae.json')}, open(D + '.json', 'w'), separators=(',', ':')); shutil.copy(os.path.join(C, 'casa.webp'), D + '.webp'); shutil.copy(os.path.join(C, 'dentro.webp'), D.replace('c3-casa', 'c3-dentro') + '.webp'); print(os.path.getsize(D + '.json') // 1024, os.path.getsize(D + '.webp') // 1024, 'KB')
