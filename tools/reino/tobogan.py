"""Las piezas del tobogán del Palacio, sacadas de la hoja AB-17: la pared de sillares y la piedra pulida del canal (se repiten), el farol y la raíz.
Uso: python3 -I tobogan.py <hojas> <salida>"""
import sys, cv2, numpy as np
H, O = sys.argv[1:3]; rng = np.random.default_rng(4)
A = cv2.imread(f'{H}/AB-17.jpg'); DY = 300; _h = cv2.cvtColor(A, cv2.COLOR_BGR2HSV); _g = cv2.morphologyEx(A.min(2), cv2.MORPH_TOPHAT, np.ones((41,41),np.uint8)); B = cv2.inpaint(A, cv2.dilate((_g>100).astype(np.uint8), np.ones((9,9),np.uint8)), 7, cv2.INPAINT_TELEA)  # B: sin las gotas de agua
# las medidas están tomadas con la hoja cortada por y = 300
def guarda(n, im, q=82): cv2.imwrite(f'{O}/{n}.webp', im, [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, im.shape)
# --- sillares: cada piedra pintada, puesta de frente (arriba izquierda, arriba derecha, abajo derecha, abajo izquierda)
P = [[(405,620),(568,582),(568,682),(408,735)], [(592,578),(728,553),(728,643),(596,670)], [(530,722),(668,684),(666,772),(532,826)], [(686,684),(780,652),(780,718),(686,757)], [(425,922),(594,848),(594,922),(428,1020)],
     [(615,822),(735,773),(735,834),(618,896)], [(170,650),(275,634),(275,775),(175,790)], [(797,642),(910,610),(907,684),(797,722)], [(753,745),(847,717),(847,766),(754,806)], [(746,556),(830,537),(830,604),(746,625)], [(300,812),(400,780),(400,890),(304,925)]]
def piedra(i, w, h):
    q = np.float32(np.array(P[i]) + (0, DY)); m = cv2.getPerspectiveTransform(q, np.float32([(0,0),(w,0),(w,h),(0,h)])); r = cv2.warpPerspective(B, m, (w,h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT).astype(np.float32)
    if rng.random() < .5: r = r[:, ::-1]
    y = r.mean(2); base = cv2.GaussianBlur(y, (0,0), 60); r *= (112/np.maximum(base, 30))[..., None] ** .8  # sin las luces pintadas: las pone el juego
    g = r.mean(2, keepdims=True); return g+(r-g)*.72  # y con los colores más juntos
N = 1024; F = 6; tela = np.zeros((N,N,3), np.float32); tela[:] = (34,30,26); alto = N//F; orden = []
for f in range(F):
    c = [0]; anchos = rng.uniform(.8,1.25,4); anchos = (anchos/anchos.sum()*N).astype(int); x = int(anchos[0]*.5*(f%2))
    for k in range(4):
        w = int(anchos[k]) if k < 3 else N-int(anchos[:3].sum()); w0, h0 = w-2, alto-2
        while True:
            i = int(rng.integers(len(P)))
            if i not in orden[-5:]: break
        orden.append(i); r = piedra(i, w0, h0)
        # contorno a mano: esquinas redondas y borde que tiembla un poco; luz arriba, sombra abajo y una línea de tinta
        yy, xx = np.mgrid[0:h0, 0:w0].astype(np.float32); t = cv2.GaussianBlur(rng.normal(size=(h0,w0)).astype(np.float32), (0,0), 14); t *= 3.2/max(t.std(), 1e-6)
        ra = 24; dx = np.maximum(np.abs(xx-w0/2)-(w0/2-ra), 0); dy = np.maximum(np.abs(yy-h0/2)-(h0/2-ra), 0); bi = ra-np.hypot(dx,dy); inn = np.minimum(np.minimum(np.minimum(xx, w0-1-xx), np.minimum(yy, h0-1-yy)), bi) - 1.5 + np.clip(t*.6, -2.5, 2)
        al = np.clip(inn/1.6, 0, 1); tin = np.clip((inn-3)/3, 0, 1); r *= (.32+.68*tin)[..., None]; r *= (1+.28*np.exp(-np.maximum(inn-5,0)/7)*np.where(yy<h0*.5,1,-1.1)*(np.minimum(yy,h0-yy)<26))[..., None]
        X = (np.arange(w0)+x+1) % N; Y = np.arange(h0)+f*alto+1; tela[np.ix_(Y,X)] = tela[np.ix_(Y,X)]*(1-al[..., None])+r*al[..., None]; x += w
tela = np.clip(tela, 0, 255)
# musgo en algunas juntas, con manchas de acuarela
m = cv2.resize(cv2.GaussianBlur(np.tile(rng.normal(size=(64,64)).astype(np.float32),(3,3)), (0,0), 2.4)[64:128,64:128], (N,N), interpolation=cv2.INTER_CUBIC); m /= m.std(); g = cv2.GaussianBlur(np.tile(rng.normal(size=(N//4,N//4)).astype(np.float32),(3,3)), (0,0), 2)[N//4:N//2,N//4:N//2]; g = cv2.resize(g/g.std(), (N,N)); k = np.clip((m+g*.55-1.35)*1.8, 0, .72)[..., None]
tela = tela*(1-k)+(tela*.35+np.float32([28,92,84]))*k; guarda('t-piedra', tela.astype(np.uint8), 80)
# --- la piedra pulida del canal: un trozo del suelo del tobogán, sin su luz, que casa por los cuatro lados
c = A[1395:1650, 1020:1480].astype(np.float32); c = cv2.resize(c, (512,512), interpolation=cv2.INTER_CUBIC); b = cv2.GaussianBlur(c, (0,0), 70, borderType=cv2.BORDER_REFLECT); c = c/np.maximum(b,20)*np.float32([112,140,158]); f = 96
for eje in (0,1):
    c = np.swapaxes(c,0,1) if eje else c; w = np.linspace(0,1,f)[:,None,None]; c = np.concatenate([c[-f:]*(1-w)+c[:f]*w, c[f:-f]]); c = np.swapaxes(c,0,1) if eje else c
guarda('t-canal', cv2.resize(np.clip(c,0,255).astype(np.uint8), (512,512)), 80)
# --- el farol con su brazo y una raíz
def suelto(n, poli, alto, marg=6, itera=5, dentro=()):
    p = np.array(poli)+(0,DY); x0,y0 = p.min(0)-marg; x1,y1 = p.max(0)+marg; x0,y0 = max(x0,0),max(y0,0); j = A[y0:y1,x0:x1]; m = np.zeros(j.shape[:2], np.uint8); cv2.fillPoly(m, [p-(x0,y0)], cv2.GC_PR_FGD)
    for d in dentro: cv2.fillPoly(m, [np.array(d)+(0,DY)-(x0,y0)], cv2.GC_FGD)
    if itera: cv2.grabCut(j, m, None, np.zeros((1,65)), np.zeros((1,65)), itera, cv2.GC_INIT_WITH_MASK)
    a = (((m==1)|(m==3))*255).astype(np.uint8); a = cv2.GaussianBlur(a, (0,0), 1.1); r = np.dstack([j,a]); k = alto/r.shape[0]; guarda(n, cv2.resize(r, None, fx=k, fy=k, interpolation=cv2.INTER_AREA), 84)
suelto('t-farol', [(496,160),(512,153),(530,158),(538,178),(612,178),(616,158),(630,154),(638,170),(636,190),(626,200),(628,232),(644,262),(684,292),(684,304),(672,310),(670,438),(684,446),(680,456),(646,478),(620,490),(614,514),(602,514),(594,488),(566,478),(536,456),(534,446),(546,438),(546,306),(532,300),(534,290),(572,262),(590,232),(590,200),(596,194),(560,196),(536,220),(534,316),(518,328),(500,318),(490,300)], 420, itera=0)
suelto('t-raiz', [(355,-60),(425,-60),(415,10),(360,55),(385,130),(405,195),(395,215),(365,180),(372,290),(360,330),(340,270),(345,190),(330,100),(300,110),(290,220),(285,330),(330,400),(340,470),(372,530),(365,565),(330,525),(330,590),(372,655),(365,680),(345,660),(350,770),(335,760),(320,640),(300,600),(290,700),(272,690),(280,600),(295,540),(290,440),(270,420),(235,520),(220,620),(205,620),(205,580),(180,570),(215,500),(180,500),(165,555),(145,560),(130,520),(190,420),(150,440),(125,440),(190,350),(130,340),(110,310),(215,290),(245,260),(245,150),(130,240),(95,285),(170,160),(250,125),(300,40)], 560, itera=6, dentro=[[(385,-55),(415,-55),(285,90),(275,240),(262,240),(255,130)],[(258,320),(272,320),(280,375),(262,375)]])
