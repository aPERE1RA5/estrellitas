# Junta lo de cada casa en 3D en los archivos que lee la app (cuentos/cerditos/c3-*): la cámara, las piezas y la caída de Blender en un JSON, y su dibujo en un webp.
# Uso: python3 junta.py <salida de casa-paja/piezas.py y vuela.py> <salida de madera.py, vuela.py y ladrillos.py>
# Si ya están publicados y cambian, cambia también su nombre (la caché de los cuentos no mira la versión): `archivo` en ui/cuentos/cerditos3d.js.
import json, os, shutil, sys
A = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(A, '../../../cuentos/cerditos/'); P, C = sys.argv[1:3]
def lee(*f): return json.load(open(os.path.join(*f)))
def pon(n, o): json.dump(o, open(D + n + '.json', 'w'), separators=(',', ':'), ensure_ascii=False)
pon('c3-paja', {'camara': lee(A, '../casa-paja/camara.json'), 'piezas': lee(P, 'piezas.json'), 'vuelo': lee(P, 'vuelo.json')})
pon('c3-madera', {'camara': lee(A, 'camara-M.json'), 'malla': lee(C, 'madera.json'), 'cae': lee(C, 'madera-cae.json')})
pon('c3-ladrillos', {'camara': lee(A, 'camara-L.json'), 'malla': lee(C, 'ladrillos.json')})
shutil.copy(os.path.join(P, 'casa.webp'), D + 'c3-paja.webp'); shutil.copy(os.path.join(C, 'M-casa.webp'), D + 'c3-madera.webp'); shutil.copy(os.path.join(C, 'L-casa.webp'), D + 'c3-ladrillos.webp')
for n in ('M-claro-fondo', 'L-prado-fondo', 'L-delante', 'L-andamio', 'L-monton'): shutil.copy(os.path.join(C, n + '.webp'), D + n + '.webp')
