"""Limpia y empareja la voz de la familia en los cuentos: quita la habitación, iguala el timbre y el volumen, y deja silencio entre palabras. Mismas herramientas que el Reino (tools/reino/limpia.py y masteriza.py).
Uso: python3 voz-familia.py <modelo.onnx> <frases.json> <fotos-privadas> <trabajo> <salida>   (frases.json: { cuento: [[quién, texto], …] }; en <fotos-privadas>/voz-<cuento>/ están original/ y frases/NN.mp3). Las grabaciones, nunca al repositorio."""
import sys, os, json, glob, subprocess, numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'reino')); import limpia as L, masteriza as M
SALA = (.3, 3500, .05)  # muy poca: lo justo para que no suene pegada encima
def altura(y): k = round(M.R/25); return np.sqrt((y[:len(y)//k*k].reshape(-1,k)**2).mean(1)).max()
def suelo(y, h=441): r = np.sort(M.fuerza(y)-10*np.log10((y[:len(y)//h*h].reshape(-1,h)**2).mean(1)+1e-12))[::-1]; return float(np.median(r[:max(1,len(r)//10)]))
def hace(a): # la app (ui/cuentos/motor.js) sube cada grabación hasta que su trozo más fuerte llega a .33: se deja ya ahí, con los picos por debajo de .9, para que al subirla no se sature
    f, eq, resta, corta, sale = a; y = M.dinamica(M.filtra(M.lee(f), np.array(eq)*(.4 if corta else 1)), resta); y = M.recorta(y, 0); y = y if corta else M.recorta(M.sala(y, *SALA), 1)
    for _ in range(4): y = M.techo(y*.33/altura(y), .9)
    y = M.techo(y*.33/altura(y), .88); y = np.concatenate([np.zeros(int(.06*M.R)), y, np.zeros(int(.12*M.R))]); os.makedirs(os.path.dirname(sale), exist_ok=True)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(M.R),'-ac','1','-i','-','-map_metadata','-1','-c:a','libmp3lame','-ar','48000','-b:a','96k',sale], input=y.astype('<f4').tobytes(), check=True); return M.fuerza(y), abs(y).max(), suelo(y)
if __name__ == '__main__':
    modelo, frases, P, W, O = sys.argv[1:]; J = json.load(open(frases)); os.makedirs(W+'/tomas', exist_ok=True); K = [(c, i+1, q, t) for c, v in J.items() for i, (q, t) in enumerate(v)]
    G = {c: [(f, f'{W}/tomas/{c}-{os.path.splitext(os.path.basename(f))[0]}.npy') for f in sorted(glob.glob(f'{P}/voz-{c}/original/*.m4a'))] for c in J}
    with ProcessPoolExecutor(4) as t:
        falta = [(modelo, f, n) for v in G.values() for f, n in v if not os.path.exists(n)]; list(t.map(L.limpia, sorted(falta, key=lambda a: -os.path.getsize(a[1])))); print('limpias', len(falta))
        corte = lambda c, n: f'{P}/voz-{c}/frases/{n:02d}.mp3'; lim = lambda c, n: f'{W}/{c}/{n:02d}.flac'
        R = list(t.map(L.saca, [(f'{c}/{n}', corte(c,n), G[c], G[c], lim(c,n)) for c, n, *_ in K], chunksize=4)); toma = {k: f for k, q, f in R}; print('no encontradas', [r[:2] for r in R if r[2] is None], '· parecido mínimo', round(min(r[1] for r in R),2))
        for (c, n, q, x) in K:
            if len(x.split()) == 1 and os.path.exists(lim(c,n)): os.remove(lim(c,n)) # palabras sueltas: el modelo se come algún principio
        V = dict(t.map(L.revisa, [(f'{c}/{n}', corte(c,n), lim(c,n)) for c, n, *_ in K], chunksize=4));
        for k in os.environ.get('SUAVE','').split(): # frases que, al oírlas, el modelo había estropeado sin que la medida lo notara
            c, n = k.split('/'); V[k] = 'resta'; L.guarda(lim(c,int(n)), L.resta(L.lee(corte(c,int(n)))))
        print('con resta', [k for k in V if V[k] == 'resta'])
        E = list(t.map(M.mide, [lim(c,n) for c, n, *_ in K], chunksize=8)); T = {}
        for (c, n, *_), (_, e) in zip(K, E): T.setdefault((c, toma[f'{c}/{n}']), []).append(e)
        C = {k: M.enbandas(sum(v)) for k, v in T.items()}; C = {k: v-v[4:16].mean() for k, v in C.items()}; ref = np.median([v for k, v in C.items() if len(T[k]) > 2 and k[1]], axis=0); EQ = {k: np.clip(np.convolve(np.pad(ref-v,1,'edge'),[.25,.5,.25],'valid'),-7,6) for k, v in C.items()}
        print('se separaban las tomas (dB)', np.round(np.std(list(C.values()),axis=0),1)); r = list(t.map(hace, [(lim(c,n), EQ[(c,toma[f'{c}/{n}'])].tolist(), V[f'{c}/{n}'] == 'resta', len(x.split()) == 1, f'{O}/{c}/{c}-{n:02d}.mp3') for c, n, q, x in K], chunksize=4))
    json.dump({f'{c}/{n}': dict(toma=toma[f'{c}/{n}'], limpia=V[f'{c}/{n}'], volumen=round(float(a),1), pico=round(float(b),2), hueco=round(s,1)) for (c,n,*_), (a,b,s) in zip(K, r)}, open(W+'/medidas.json','w'), indent=0)
    for c in J: v = np.array([x for k, x in zip(K, r) if k[0] == c]); print(c, len(v), 'volumen', np.percentile(v[:,0],[0,10,50,90,100]).round(1), 'pico', v[:,1].max().round(2), 'hueco', np.median(v[:,2]).round(0))
