# Sonidos reales para el Reino: recorta, cambia de tono, mezcla capas y nivela. Uso: python3 -I tools/reino/sonidos.py <public/sounds de game-sound-effects> <cantos de la NOAA> <salida> <carpeta privada para los cantos>
# Origen: paquete npm «game-sound-effects» 0.2.6 (CC0) y grabaciones de ballena jorobada del proyecto SanctSound (NOAA, almacén público noaa-passive-bioacoustic): sus condiciones de uso están sin confirmar, así que los cantos no van al repositorio.
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent)); from son_comun import *
D['sonidos'], N, D['sale'], D['cantos'] = map(pathlib.Path, sys.argv[1:5]); [D[k].mkdir(parents=True, exist_ok=True) for k in ('sale', 'cantos')]
canta = lambda f, a, b: sala(bordes(filtro(lee(N / f, a, b), 90, 'high'), .06, .35), 2.6, .55)
guarda('canto-1', canta('hi01.wav', 5.2, 8.3), .26); guarda('canto-2', canta('hi01.wav', 11.7, 14.7), .26); guarda('canto-3', canta('hi05.wav', 14.7, 19.2), .22); guarda('canto-4', canta('hi01.wav', 35.3, 38.7), .26)
gr, ch, tr = s('splash-3'), s('splash-1'), s('thunder-1')
guarda('sale', bordes(capas((lento(s('splash-5'), .55), 0, .8), (lento(gr, .7), .05, .8), (filtro(lento(s('whoosh-1'), .8), 1800), 0, .5), (s('water_flow-1'), .5, .35)), .01, 1.6), .26)
guarda('cae', bordes(capas((lento(ch, .38), 0, .9), (lento(gr, .5), .03, 1.), (filtro(lento(tr, .7), 260), 0, 1.1), (lento(s('ocean_wave-1'), .7), .5, .6), (s('water_flow-1'), 1.3, .22)), .004, 2.2), .36, 48)
guarda('chorro', bordes(sala(capas((lento(s('spray-1'), .42), 0, 1.), (lento(s('breath-1'), .4), 0, .7), (s('magic-4'), .35, .35)), 1.2, .3), .02, .5), .22)
for i, n in enumerate(['ocean_wave-1', 'ocean_wave-4', 'ocean_wave-3']): x = filtro(lento(s(n), .8), 3200); guarda(f'ola-{i + 1}', bordes(x, .7, 1.3), .12, 32)
for i, k in enumerate([1, 2, 3]): guarda(f'cruje-{i + 1}', bordes(sala(lento(s(f'creak{k}'), .62), .7, .35, 1500), .01, .3), .13, 32)
for i, n in enumerate(['chime-1', 'chime-2', 'magic-2']): guarda(f'estrella-{i + 1}', bordes(sala(s(n), 1.4, .4, 6000), .005, .6), .14)
guarda('pasa', bordes(capas((filtro(lento(s('whoosh-1'), .55), 1500), 0, 1.), (lento(s('wing_flap-1'), .5), .5, .3)), .3, 1.), .18); guarda('gaviota', bordes(s('seagull-1'), .05, .4), .10, 32)
