# Los efectos y los instrumentos de la app, grabados de verdad (nada de tonos hechos por ordenador).
# Uso: python3 -I tools/sones-app.py <public/sounds de game-sound-effects> <files/gm de @nice2dev/assets-audio-gm> <carpeta temporal> [sonidos/]
# Con SOLO='come|agua' (variable de entorno) se rehacen solo esos efectos y los demás se quedan como están.
# Salen dos archivos (nombre → mp3 en base64): efectos.json (se instala con la app) y musica.json (llega después, en segundo plano).
import os, sys, json, base64, re, pathlib; RAIZ = pathlib.Path(__file__).parents[1]; sys.path.insert(0, str(RAIZ / 'tools' / 'reino')); from son_comun import *; from concurrent.futures import ThreadPoolExecutor
D['sonidos'], GM, TMP = map(pathlib.Path, sys.argv[1:4]); SALE = pathlib.Path(sys.argv[4]) if len(sys.argv) > 4 else RAIZ / 'sonidos'; TMP.mkdir(parents=True, exist_ok=True); SALE.mkdir(parents=True, exist_ok=True); D['sale'] = TMP
INS = {'cajita': '010-music-box', 'campanita': '009-glockenspiel', 'marimba': '012-marimba', 'pizzicato': '045-pizzicato-strings', 'flauta': '073-flute', 'suave': '046-orchestral-harp', 'celesta': '008-celesta'}
agudo = lambda x, f: filtro(x, f, 'high')
def salva(x, k=3): i = int(np.argmax(abs(x) > .05)); return x[max(0, i - int(.003 * F)):][:int(k * F)]
def desliza(x, a, b): p = np.cumsum(np.linspace(a, b, len(x))); return np.interp(p[p < len(x) - 1], np.arange(len(x)), x)  # el tono cambia poco a poco
def n(ins, m, dura=1.2):  # una nota: la grabación más cercana, llevada a su tono (dos semitonos como mucho)
    hay = [int(f.stem) for f in (GM / INS[ins]).glob('*.mp3')]; c = min(hay, key=lambda x: abs(x - m)); return salva(lento(lee(GM / INS[ins] / f'{c}.mp3'), 2 ** ((m - c) / 12)), dura)
E = {}  # efectos: nombre → (receta, volumen). «nombre-1», «nombre-2»… son tomas que se turnan
# el toque suena a cada momento: madera pequeña, corta y muy suave, y nunca dos veces igual
for i in (0, 1, 2): E[f'toque-{i + 1}'] = (lambda i=i: bordes(capas((filtro(salva(s(f'impactWood_light_00{i}'), .12), 5000), 0, .8), (n('marimba', 79 + 2 * i, .16), 0, .55)), .002, .09), .035)
E['acierto'] = (lambda: bordes(sala(capas(*[(n('marimba', m, .7), .08 * i, .9) for i, m in enumerate((72, 76, 79, 84))], (n('campanita', 96, 1), .24, .35)), .5, .12, 5000), .002, .5), .13)
E['casi'] = (lambda: bordes(sala(capas((n('suave', 69, .8), 0, .8), (n('suave', 67, 1), .19, .8)), .4, .1), .003, .5), .075)
E['estrella'] = (lambda: bordes(sala(capas(*[(n('campanita', m, 1), .06 * i, .7 + .1 * i) for i, m in enumerate((88, 91, 96))], (agudo(s('chime-1', 0, .6), 1500), .04, .25)), .6, .15, 7000), .002, .6), .06)
E['fin'] = (lambda: bordes(sala(capas(*[(n('marimba', m, .8), t, .8) for t, m in ((0, 72), (.13, 76), (.26, 79), (.39, 76), (.52, 79), (.68, 84))], *[(n('pizzicato', m, .6), t, .6) for t, m in ((0, 48), (.26, 52), (.52, 55), (.68, 48))], *[(n('campanita', m, 1.4), .68 + .05 * i, .4) for i, m in enumerate((84, 88, 91, 96))], *[(n('suave', m, 1.6), .68 + .03 * i, .5) for i, m in enumerate((60, 64, 67, 72))]), .7, .14, 5000), .002, .9), .13)
E['compra'] = (lambda: bordes(sala(capas((agudo(s('handleCoins2'), 500), 0, .6), *[(n('suave', m, 1), .06 + .045 * i, .7) for i, m in enumerate((67, 71, 74, 79, 83, 86, 91))], (n('campanita', 91, 1), .38, .4)), .5, .12, 6000), .002, .5), .10)
for i in (1, 2, 3): E[f'pop-{i}'] = (lambda i=i: bordes(salva(s(f'pop-{i}'), .2), .002, .08), .08)
E['bup'] = (lambda: bordes(filtro(capas((n('marimba', 48, .35), 0, 1), (salva(s('impactWood_medium_002'), .15), 0, .3)), 1200), .002, .15), .10)
E['campana'] = (lambda: bordes(sala(capas((n('campanita', 91, 1.6), 0, .9), (n('celesta', 79, 1.2), 0, .4)), .7, .14, 7000), .002, .9), .07)
E['muelle'] = (lambda: bordes(filtro(s('spring-1', 0, .75), 4500), .002, .2), .09)
E['puaj'] = (lambda: bordes(capas((filtro(lento(s('squish-1'), .8), 3000), 0, .9), (filtro(lento(s('squish-3'), .7), 2500), .2, .8)), .005, .15), .10)
# cuidar a la mascota y hacer fotos
for i in (1, 2, 4): E[f'come-{i}'] = (lambda i=i: bordes(filtro(salva(s(f'eat-{i}'), .6), 6000), .004, .12), .09)
for i in (1, 2, 5): E[f'agua-{i}'] = (lambda i=i: bordes(filtro(salva(s(f'splash-{i}'), .6), 6500), .004, .2), .08)
for i in (2, 3, 5): E[f'espuma-{i}'] = (lambda i=i: bordes(filtro(salva(s(f'bubbles-{i}'), .35), 7000), .004, .12), .06)
for i in (1, 3, 4): E[f'cepillo-{i}'] = (lambda i=i: bordes(agudo(filtro(salva(s(f'page_turn-{i}'), .4), 5500), 500), .02, .16), .055)
E['camara'] = (lambda: bordes(filtro(salva(s('camera-2'), .42), 8000), .002, .08), .09)
E['gato'] = (lambda: bordes(salva(s('cat-1'), .94), .01, .15), .08)
for i in (1, 2): E[f'perro-{i}'] = (lambda i=i: bordes(filtro(salva(s(f'dog-{i}'), .36), 6000), .004, .08), .075)
E['pajaro'] = (lambda: bordes(salva(s('bird-4'), 1.3), .01, .25), .06)
for m in (72, 79, 84): E[f'nota.{m}'] = (lambda m=m: bordes(capas((n('celesta', m, 1.4), 0, .9), (n('cajita', m, 1.2), 0, .4)), .002, .7), .10)
# instrumentos de la música: solo las notas que hacen falta para sus melodías, cada 6 semitonos o menos
txt = (RAIZ / 'core' / 'musica.js').read_text(); SEMI = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11); USA = {}
midi = lambda t: 12 * (int(t[-1]) + 1) + SEMI[t[0]] + (t[1:-1] == '#') - (t[1:-1] == 'b')
for tv, tb, voz, bajo in re.findall(r"timbre: '(\w+)', timbreBajo: '(\w+)',\s*voz: (.*?),\s*bajo: (.*?),\n", txt, re.S):
    for t, p in ((tv, voz), (tb, bajo)): USA.setdefault(t, set()).update(midi(x) for x in re.findall(r'([A-G][#b]?\d)/', p))
M = {}; DURA = dict(cajita=1.4, campanita=1.8, marimba=.75, pizzicato=.7, flauta=1.7, suave=2.2)
for t, usa in USA.items():
    a, b = min(usa), max(usa); k = max(1, round((b - a) / 6))
    for m in sorted({round(a + (b - a) * (i + .5) / k) for i in range(k)}): M[f'{t}.{m}'] = (lambda t=t, m=m: bordes(sala(n(t, m, DURA[t]), .5, .07, 4000), .012 if t == 'flauta' else .002, .12 if t == 'flauta' else DURA[t] * .5), .10)
def hace(k, f, nivel, kb): guarda(k, f(), nivel, 96); m = TMP / f'{k}.mp3'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(TMP / f'{k}.ogg'), '-ar', '32000', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', str(m)], check=True); return k, base64.b64encode(m.read_bytes()).decode()
with ThreadPoolExecutor(4) as e:
    for nombre, R in (('efectos', E), ('musica', M)):
        antes = {}
        if os.environ.get('SOLO'):
            antes = json.loads((SALE / f'{nombre}.json').read_text()); R = {k: v for k, v in R.items() if re.match(os.environ['SOLO'], k)}
        L = antes | dict(e.map(lambda x: hace(x[0], *x[1], 56), R.items())); f = SALE / f'{nombre}.json'; f.write_text(json.dumps(dict(sorted(L.items())), separators=(',', ':')) + '\n'); print(nombre, len(L), 'sonidos', f.stat().st_size // 1024, 'KB')
