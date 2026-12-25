// Zona 3 del Reino: el Bosque del Unicornio, de noche. Prototipo suelto, como el Palacio: se monta con monta.mjs (zona «bosque»), detrás de comun.js, cielo.js y bosque-dibujos.js.
// Guion en docs/disenos/reino-bosque.md. Aquí, el motor: el camino al aire libre, la noche, los árboles y los actos. Lo demás, en bosque-tramos, -cuarto, -estrellas y -final.
const C = (z) => 3.2 * sin(z * 0.05) + 1.1 * sin(z * 0.1 + 1), dC = (z) => 0.16 * cos(z * 0.05) + 0.11 * cos(z * 0.1 + 1), H = () => 0, TILE = 11.4; // TILE: lo que mide a lo ancho la lámina del suelo, en metros
const CURVA = `uniform vec4 cam;uniform vec4 vis;uniform vec2 cur;float C(float z){return 3.2*sin(z*.05)+1.1*sin(z*.1+1.);}
vec4 mira(vec3 p,vec2 o){float d=p.z-cam.z;vec3 v=vec3(p.x+C(p.z)-C(cam.z)-cur.x*d-cam.x+o.x,p.y-cam.y-.0001*d*d+o.y,d);float s=sin(cam.w),c=cos(cam.w);float z=v.z*c-v.y*s;return vec4(v.x*vis.x,(v.y*c+v.z*s)*vis.y,z*.01-.1,z);}`;
// La noche: una luz general más hasta 5 luces redondas (dónde se ven, su radio, su fuerza y a qué profundidad; −1: alumbra todo lo que pilla). A lo lejos, niebla
const LUZ = `uniform vec4 L[5];uniform vec3 K[5];uniform float LZ[5];uniform vec3 amb;uniform vec4 nie;
vec3 luz(float d){vec3 s=amb;for(int i=0;i<5;i++){vec2 q=(gl_FragCoord.xy-L[i].xy)/L[i].z;float a=max(0.,1.-dot(q,q));a=a*a*(3.-2.*a);if(LZ[i]>0.){float e=(d-LZ[i])/6.;a*=max(0.,1.-e*e);}s+=K[i]*(a*L[i].w);}return min(s,vec3(1.3));}
float bruma(float d){return smoothstep(nie.a,nie.a+44.,d);}`;
const SUELO = prog(`precision highp float;attribute vec2 q;varying vec3 w;varying float d;uniform vec4 agua;${CURVA}
void main(){d=q.y;float z=cam.z+q.y,x=q.x*(5.+1.05*max(q.y,0.));w=vec3(x,z,0.);gl_Position=mira(vec3(x,0.,z),vec2(0.));}`,
`precision highp float;varying vec3 w;varying float d;uniform sampler2D t;uniform sampler2D t2;uniform vec4 agua;uniform float A;${LUZ}
void main(){float e=abs(w.x)/${TILE},m=mod(e-.47,.52);e=e<.47?e:.47-(m<.26?m:.52-m);vec3 c=texture2D(t,vec2(.5+sign(w.x)*e,-w.y/${TILE})).rgb;
float o=.35*sin(w.x*1.7)+.2*sin(w.x*4.1+1.),a=smoothstep(-.1,.25,w.y-agua.x+o)*smoothstep(-.1,.25,agua.y-w.y+o);vec2 u=vec2(w.x,w.y)/7.;vec3 g=texture2D(t2,u+vec2(.012*sin(A*.6+w.y),A*.006)).rgb;
c=mix(c,g*1.15,a)*(1.-.55*(a*(1.-a)*4.));gl_FragColor=vec4(mix(c*luz(d),nie.rgb,bruma(d)),1.);}`);
const LEJOS = prog(`precision highp float;attribute vec2 q;varying vec2 v;uniform vec2 dim;void main(){v=q;gl_Position=vec4(q.x*2.-1.,mix(dim.x,1.,q.y),0.,1.);}`,
`precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 dim;uniform vec4 est;uniform vec3 tono;uniform vec4 nie;void main(){float y=v.y*est.y;vec3 c=texture2D(t,vec2(v.x*est.x+est.z,.95-y)).rgb*tono;gl_FragColor=vec4(mix(nie.rgb,c,smoothstep(.0,.16,y)),1.);}`);
const DIBUJO = prog(`precision highp float;attribute vec2 q;varying vec2 uv;varying float d;uniform vec3 pos;uniform vec4 dim;uniform vec4 giro;uniform float plano;uniform vec2 dir;${CURVA}
void main(){uv=vec2(giro.w<0.?1.-q.x:q.x,1.-q.y);vec2 o=(q-dim.zw)*dim.xy;float s=sin(giro.x),c=cos(giro.x);o=vec2(o.x*c-o.y*s,o.x*s+o.y*c)+giro.yz;gl_Position=plano>.5?mira(pos+vec3(o.x,.02,o.y),vec2(0.)):dir.x!=0.?mira(pos+vec3(o.x*dir.x,o.y,o.x*dir.y),vec2(0.)):mira(pos,o);d=gl_Position.w;}`,
`precision highp float;varying vec2 uv;varying float d;uniform sampler2D t;uniform vec4 tin;uniform vec2 brillo;uniform float onda;uniform float corte;${LUZ}void main(){vec4 c=texture2D(t,vec2(uv.x+onda*uv.y*uv.y,uv.y));if(c.a<corte)discard;vec3 k=c.rgb*tin.rgb*(1.+brillo.x)*mix(luz(d),vec3(1.),brillo.y);gl_FragColor=vec4(mix(k,nie.rgb*c.a,bruma(d)*(1.-.8*brillo.y)),c.a)*tin.a;}`);
const CINE = hazCine(LUZ, 'luz(0.)');
const XS = [-1, -0.45, -0.15, 0, 0.15, 0.45, 1], DS = Array.from({ length: 49 }, (_, i) => -1.5 + 74 * (i / 48) ** 1.7), tri = [];
for (let i = DS.length - 2; i >= 0; i--) for (let j = 0; j < XS.length - 1; j++) { const [a, b, c, d] = [XS[j], XS[j + 1], DS[i], DS[i + 1]]; tri.push(a, c, b, c, a, d, b, c, b, d, a, d); }
const MALLA = buf(tri), QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;

// --- Sonidos: sueltos, con silencio entre ellos y un poco de eco
const eco = () => { if (!ac || bus) return; bus = ac.createGain(); const d = ac.createDelay(1), g = ac.createGain(), f = ac.createBiquadFilter(); d.delayTime.value = 0.27; g.gain.value = 0.2; f.type = 'lowpass'; f.frequency.value = 1500; bus.connect(ac.destination); bus.connect(d); d.connect(f).connect(g); g.connect(d); g.connect(ac.destination); };
const son = {
  paso: () => { soplo(520 + random() * 160, 1.1, 0.07, 0.11); tono(140, 85, 0.05, 0.025); }, salta: () => tono(320, 760, 0.22, 0.1), cae: () => soplo(260, 0.9, 0.12, 0.2), estrella: (n) => tono(880 * 2 ** ((n % 5) / 6), 1320 * 2 ** ((n % 5) / 6), 0.16, 0.09, 'triangle'),
  tropiezo: () => [420, 340, 270].forEach((f, i) => tono(f, f * 0.8, 0.12, 0.1, 'triangle', i * 0.09)), brillo: () => [1047, 1319, 1568, 2093].forEach((f, i) => tono(f, f, 0.4, 0.07, 'triangle', i * 0.07)), brinco: () => { tono(500, 900, 0.12, 0.08); tono(600, 1000, 0.12, 0.08, 'sine', 0.15); }, fanfarria: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tono(f, f, i === 5 ? 0.9 : 0.24, 0.14, 'triangle', i * 0.15)),
  trueno: () => { soplo(95, 0.5, 2.2, 1.1, 0.25); soplo(60, 0.6, 2.8, 1.1, 0.6); tono(60, 30, 1.6, 0.25, 'sine', 0.25); }, fuu: () => { soplo(500, 0.7, 0.8, 0.3); tono(420, 70, 0.8, 0.08); }, sube: () => [392, 523, 659, 784, 1047].forEach((f, i) => tono(f, f, 0.7, 0.07, 'triangle', i * 0.13)), llama: () => { soplo(700, 0.7, 0.22, 0.16); tono(660, 990, 0.25, 0.06, 'triangle', 0.05); }, apaga: (i) => { soplo(1100, 0.8, 0.18, 0.1); tono(520 - i * 30, 300 - i * 18, 0.22, 0.04); },
  miau: () => { tono(620, 980, 0.18, 0.1, 'triangle'); tono(980, 520, 0.38, 0.1, 'triangle', 0.17); }, arpa: () => [262, 330, 392, 523, 659, 784, 1047, 1319].forEach((f, i) => tono(f, f, 0.7, 0.07, 'triangle', i * 0.07)), achis: () => { tono(400, 720, 0.25, 0.06); soplo(2400, 0.7, 0.2, 0.35, 0.28); }, no: () => tono(300, 220, 0.25, 0.09), ojos: () => { tono(1300, 1700, 0.09, 0.05); tono(1500, 1900, 0.09, 0.05, 'sine', 0.12); }, crujido: () => { soplo(320, 3, 0.08, 0.3); soplo(240, 3, 0.1, 0.3, 0.16); }, aleteo: () => { for (let i = 0; i < 6; i++) soplo(500, 0.8, 0.09, 0.2, i * 0.12); }, plof: () => { tono(260, 70, 0.3, 0.2); soplo(300, 0.8, 0.25, 0.4); },
  buho: () => { tono(370, 350, 0.28, 0.09); tono(370, 330, 0.5, 0.09, 'sine', 0.42); }, rama: () => { soplo(1500, 2, 0.05, 0.4); soplo(700, 2, 0.08, 0.35, 0.04); }, campana: () => { tono(1319, 1310, 1.4, 0.12); tono(2637, 2620, 0.9, 0.05); tono(3950, 3930, 0.5, 0.025); }, fruta: (n) => tono(330 * 2 ** (n / 12), 440 * 2 ** (n / 12), 0.12, 0.09, 'triangle'), agua: () => { soplo(900, 0.6, 0.5, 0.4); tono(300, 90, 0.35, 0.14); for (let i = 0; i < 5; i++) tono(700 + random() * 700, 1300, 0.07, 0.03, 'sine', 0.2 + i * 0.09); },
  // el unicornio: el casco, el resoplido y el relincho
  casco: (en = 0, k = 1) => { tono(190, 80, 0.09, 0.16 * k, 'triangle', en); soplo(480, 1.6, 0.05, 0.2 * k, en); }, resopla: () => { soplo(620, 0.7, 0.35, 0.22); soplo(480, 0.7, 0.4, 0.16, 0.25); }, relincha: () => { for (let i = 0; i < 12; i++) { const f = 1150 - i * 52; tono(f, f * 0.86, 0.085, 0.055, 'triangle', i * 0.075); tono(f * 2, f * 1.7, 0.07, 0.016, 'sawtooth', i * 0.075); } },
  aullido: (k = 1, en = 0) => { tono(290, 560, 0.55, 0.085 * k, 'triangle', en); tono(560, 545, 1.1, 0.085 * k, 'triangle', en + 0.5); tono(545, 300, 0.9, 0.07 * k, 'triangle', en + 1.55); tono(870, 850, 1.5, 0.018 * k, 'sine', en + 0.5); }, grunido: () => { for (let i = 0; i < 9; i++) tono(88 + random() * 16, 70, 0.09, 0.16, 'sawtooth', i * 0.075); soplo(180, 1, 0.7, 0.35); },
  // la araña: patas que andan, el hilo que vibra
  patas: (n = 6) => { for (let i = 0; i < n; i++) { soplo(1700 + random() * 700, 5, 0.03, 0.34, i * 0.11 + random() * 0.03); tono(120, 70, 0.05, 0.06, 'triangle', i * 0.11); } }, hilo: () => { tono(98, 97, 1.6, 0.16, 'triangle'); tono(196, 193, 1.1, 0.06); tono(294, 291, 0.7, 0.03); }, golpe: () => { tono(75, 32, 0.7, 0.45); soplo(130, 0.7, 0.45, 0.5); }, teje: (n) => { tono(520 * 2 ** (n / 12), 780 * 2 ** (n / 12), 0.22, 0.07, 'triangle'); },
  tambor: (k) => { tono(92, 44, 0.22, 0.3 * k); soplo(150, 0.8, 0.1, 0.22 * k); }, latido: () => { tono(58, 40, 0.14, 0.3); tono(52, 36, 0.16, 0.24, 'sine', 0.2); }, ola: () => { soplo(420, 0.5, 1.8, 0.16); soplo(900, 0.6, 1.3, 0.07, 0.5); }, tobogan: () => { tono(300, 1100, 1.1, 0.05); tono(1100, 260, 1.4, 0.05, 'sine', 1.1); },
};

// --- Lo que hay a los lados del camino: siempre igual, para que el sitio se reconozca
const ARBOLES = ['a-frondoso', 'a-grunon', 'a-manos', 'a-duerme'], MATAS = ['helecho', 'setas-no', 'azules', 'roca', 'moras', 'helecho', 'setas-no', 'azules'], ALTO = { helecho: 1.2, 'setas-no': 1.05, azules: 0.9, roca: 1.5, moras: 1.1, juncos: 1.9, seco: 3.2 };
function ladera(z0, z1, { claro = () => false, matas = MATAS, cada = 4.6, lejos = 0 } = {}) {
  const r = []; let i = 0; for (let z = z0; z < z1; z += cada, i++) { const h = (k) => ((sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1; for (const l of [-1, 1]) {
    const q = l > 0 ? 0 : 7; if (!claro(z, l)) r.push({ t: 'deco', arbol: 1, id: ARBOLES[floor(h(1 + q) * 4)], x: l * (4.7 + lejos + h(2 + q) * 1.5), z: z + h(3 + q) * 2, h: 6.6 + h(4 + q) * 2.2, esp: h(5 + q) > 0.5 ? 1 : -1, toca: -9 }, { t: 'deco', arbol: 1, id: ARBOLES[floor(h(6 + q) * 4)], x: l * (9 + lejos + h(8 + q) * 4), z: z + 2 + h(9 + q) * 2, h: 8 + h(10 + q) * 3, esp: 1, toca: -9 });
    const id = matas[floor(h(11 + q) * matas.length)]; r.push({ t: 'deco', id, x: l * (2.75 + h(12 + q) * 0.9), z: z + 1.2 + h(13 + q) * 2, h: ALTO[id] * (0.85 + 0.3 * h(14 + q)), esp: h(15 + q) > 0.5 ? 1 : -1, toca: -9, on: 0, luz: 0 }); } }
  return r;
}
const hileras = (z0, z1, xs, salta = () => false) => { const r = []; let n = 0; for (let z = z0; z < z1; z += 1.8) { const k = n++ % 7, c = floor(n / 7) % xs.length; if (k < 4 && !salta(z)) r.push({ t: 'estrella', x: xs[c], z, y: 0.55 }); } return r; };
const nuevo = () => ({
  A: 0, z: 0, x: 0, meta: 0, quiso: 0, tope: 0, y: 0, vy: 0, vel: 0, paso: 0, giro: -9, celebra: -9, susto: -9, ultimo: 0, vuelta: 1, n: 0, guia: false, foco: 0, focoA: 0, focoZ: 0, focoX: 0, focoY: 2.35, focoP: 0.02, sola: false, marco: null, mv: null, acto: '', vacio: false, ancho: 1.6, brinco: 0, tw: [], tinta: [0, 0, 0], alAvanzar: null, alMirar: null, rayo: -9, tiembla: -9, vara: 1, spot: null,
  agua: [1e6, 1e6], niebla: 13, bichos: 0, guian: 0, guianZ: 0, lunas: 1, cosas: [], parts: [], fase: 'inicio', cam: { x: 0, y: 2.25, d: 5.2, p: 0.11 }, camara: { x: 0, y: 2.25, z: -5.2, p: 0.11 }, cine: null,
});
let s = nuevo(), suave = false;

// --- Pintar
let luces = [], noche = [0.3, 0.36, 0.55], nieblaC = [0.13, 0.2, 0.31];
const alumbra = (x, y, r, fuerza, color, z = -1) => { if (fuerza > 0.01 && luces.length < 5) luces.push([x, y, r, fuerza, color, z]); };
function ponLuces(P) {
  const L = new Float32Array(20).fill(1), K = new Float32Array(15), Z = new Float32Array(5).fill(-1);
  luces.forEach(([x, y, r, f, c, z], i) => { L.set([x * res, (HH - y) * res, r * res, f], i * 4); K.set(c, i * 3); Z[i] = z; }); for (let i = luces.length; i < 5; i++) L[i * 4 + 3] = 0;
  gl.uniform4fv(P.u('L'), L); gl.uniform3fv(P.u('K'), K); gl.uniform1fv(P.u('LZ'), Z); gl.uniform3f(P.u('amb'), ...noche); gl.uniform4f(P.u('nie'), ...nieblaC, s.niebla);
}
const pon = (P) => { gl.useProgram(P.p); gl.uniform1f(P.u('corte'), corte); const c = s.camara; gl.uniform4f(P.u('cam'), c.x, c.y, c.z, c.p); gl.uniform4f(P.u('vis'), fx, fy, 0, 0); gl.uniform2f(P.u('cur'), dC(c.z), 0); ponLuces(P); };
let corte = 0.004; // en la primera pasada, solo lo opaco
function pinta(n, x, y, z, h, { w = h * T[n].a, px = 0.5, py = 0, rot = 0, ox = 0, oy = 0, al = 1, bri = 0, emis = 0, tin = [1, 1, 1], esp = 1, plano = false, lejos = null, onda = 0, dir = [0, 0] } = {}) {
  if (al < 0.01) return; const u = DIBUJO.u, d = z - s.camara.z; al *= su(56, 46, d) * su(0.7, 1.6, d); if (al < (corte > 0.5 ? 0.999 : 0.01)) return;
  if (lejos !== null) emis = max(emis, 0.35); // la princesa se ve siempre un poco
  gl.uniform3f(u('pos'), x, y, z); gl.uniform4f(u('dim'), w, h, px, py); gl.uniform4f(u('giro'), rot, ox, oy, esp); gl.uniform1f(u('plano'), plano ? 1 : 0); gl.uniform1f(u('onda'), onda); gl.uniform4f(u('tin'), ...tin, al); gl.uniform2f(u('brillo'), bri, emis); gl.uniform2f(u('dir'), ...dir);
  gl.bindTexture(gl.TEXTURE_2D, T[n].t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
const sombra = (x, z, r, al = 1) => pinta('sombra', x, 0, z, r * 1.1, { w: r * 2, px: 0.5, py: 0.5, plano: true, al, tin: [0.3, 0.35, 0.5] });
const flama = (x, y, z, ox, oy, k, f) => { const v = 0.9 + 0.1 * sin(s.A * 11 + f) + 0.06 * sin(s.A * 17 + f * 2); pinta('punto', x, y, z, 0.9 * k, { py: 0.5, ox, oy: oy + 0.08, al: 0.3 * k, emis: 1, tin: [1, 0.75, 0.35] }); pinta('llama', x, y, z, 0.24 * v * k, { ox, oy, emis: 1, rot: 0.06 * sin(s.A * 5 + f) }); };
/** Una luciérnaga: un puntito que late. */
const lucera = (x, y, z, t, f, al = 1) => { const k = 0.55 + 0.45 * sin(s.A * 2.3 + f); pinta('punto', x, y, z, t * 4.5, { py: 0.5, emis: 1, al: 0.3 * k * al, tin: [0.75, 1, 0.45] }); pinta('punto', x, y, z - 0.01, t, { py: 0.5, emis: 1, al: (0.4 + 0.6 * k) * al, tin: [0.95, 1, 0.65] }); };
/** Un trozo de cuerda o de palo entre dos puntos del mundo, [x, y, z]. */
const tramo = (n, a, b, g, o = {}) => { const [x0, y0, , d0] = pantalla(...a), [x1, y1, , d1] = pantalla(...b); if (d0 < 0.7 || d1 < 0.7) return; const c = a.map((v, i) => (v + b[i]) / 2), [mx, my, m] = pantalla(...c); pinta(n, ...c, g, { w: hypot(x1 - x0, y1 - y0) / m * 1.04, py: 0.5, rot: Math.atan2(y0 - y1, x1 - x0), ox: ((x0 + x1) / 2 - mx) / m, oy: (my - (y0 + y1) / 2) / m, ...o }); };
/** Cuánto le da la luz del dedo a un punto (0 a 1). */
const ledan = (x, y, z) => { if (!s.spot || z - s.z > 16 || z < s.camara.z + 1) return 0; const [a, b] = pantalla(x, y, z); return su(1, 0.55, hypot(a - s.spot.x, b - s.spot.y) / s.spot.r); };
const GRACIAS = { helecho: () => soplo(900, 0.8, 0.2, 0.12), 'setas-no': () => son.brillo(), azules: () => son.arpa(), roca: () => son.crujido(), moras: () => son.fruta(5), juncos: () => soplo(700, 0.8, 0.3, 0.14), seco: () => son.crujido(), 'a-grunon': () => { tono(120, 80, 0.5, 0.12, 'sawtooth'); }, 'a-duerme': () => { tono(170, 120, 0.9, 0.07); }, 'a-manos': () => son.crujido(), 'a-frondoso': () => soplo(1200, 0.6, 0.5, 0.16) };
/** Un árbol de los lados. Se pintan dos veces: primero el tronco y la copa opacos, del más cercano al más lejano (lo tapado ya no cuesta), y luego solo los bordes. */
const arbolito = (o) => { const t = s.A - o.toca; pinta(o.id, o.x, -0.05, o.z, o.h, { esp: o.esp, rot: t < 1.2 ? 0.02 * sin(t * 14) * (1 - t / 1.2) : 0 }); };
const PINTA = {
  estrella: (o) => { if (o.ya) return; pinta('estrella', o.x, o.y + 0.07 * sin(s.A * 3 + o.z), o.z, 0.46, { w: 0.46 * T.estrella.a * (0.75 + 0.25 * cos(s.A * 2.4 + o.z)), emis: 0.75, bri: 0.08 * sin(s.A * 5) }); },
  deco: (o) => {
    const t = s.A - o.toca, k = t < 1.2 ? sin(t * 14) * (1 - t / 1.2) : 0, id = o.id === 'setas-no' && o.on ? 'setas' : o.id, on = o.on ? su(0, 0.6, s.A - o.on) : 0; if (o.arbol) { if (abs(o.x) < 7) sombra(o.x, o.z, 1.6, 0.8); } else sombra(o.x, o.z, o.h * 0.55, 0.7);
    if (id === 'setas') pinta('punto', o.x, o.h * 0.6, o.z + 0.02, o.h * 2.6 * (1 + 0.05 * sin(s.A * 2 + o.z)), { py: 0.5, emis: 1, al: 0.4 * on, tin: [0.3, 0.95, 0.9] }); if (id === 'azules') pinta('punto', o.x, o.h * 0.6, o.z + 0.02, o.h * 2, { py: 0.5, emis: 1, al: 0.24, tin: [0.4, 0.6, 1] });
    if (o.arbol) { gl.depthFunc(gl.LESS); arbolito(o); gl.depthFunc(gl.LEQUAL); } else pinta(id, o.x, -0.05, o.z, o.h, { esp: o.esp, rot: 0.05 * k, onda: id === 'roca' ? 0 : 0.012 * sin(s.A * 1.4 + o.z), emis: id === 'setas' ? 0.75 * on : id === 'azules' ? 0.45 : 0 });
    if (s.fase === 'paseo' && o.z - s.camara.z < 20 && abs(o.x) < 7.5) tocables.push([o.x, o.arbol ? 2.6 : o.h * 0.5, o.z, o.arbol ? 0.9 : 0.7, () => { if (s.A - o.toca < 1) return; o.toca = s.A; if (o.id === 'setas-no' && !o.on) o.on = s.A; (GRACIAS[o.id] || son.brinco)(); chispas(o.x, o.arbol ? 3 : o.h * 0.7, o.z, 10, { c: o.id === 'setas-no' ? [0.4, 1, 0.9] : [0.75, 0.95, 0.6] }); if (!o.dio) { o.dio = 1; suma(1); } }]);
  },
  arco: (o) => { pinta('sombra', 0, 0, o.z, 1, { w: 7, py: 0.5, plano: true }); pinta('raiz', 0, -0.05, o.z, o.h, { esp: o.esp ?? 1, emis: 0.06 }); },
  /** Una rama que cruza por encima del camino: sale del tronco de su propio árbol, nunca va suelta. */
  rama: (o) => { const l = o.x < 0 ? -1 : 1, X = l * 4.55; sombra(X, o.z, 1.6, 0.8); pinta('rama', X, o.y, o.z + 0.01, o.h * 1.5, { px: l < 0 ? 0.04 : 0.96, py: 0.36, esp: -l, rot: -l * (0.04 + 0.02 * sin(s.A * 1.1 + o.z)), tin: [0.62, 0.74, 0.92] }); pinta('a-frondoso', X + l * 0.25, -0.05, o.z, 9, { esp: l }); },
  /** Un dibujo suelto que se puede mover: { t: 'adorno', id, x, y, z, h, … }. */
  adorno: (o) => { if (o.sombra) sombra(o.x, o.z, o.sombra); const h = o.h * (o.alto ?? 1); pinta(o.id, o.x, o.y + (o.bota ? abs(sin(s.A * o.bota + o.x)) * 0.12 : 0), o.z, h, { w: o.h * T[o.id].a * (o.anchoK ?? 1), esp: o.esp ?? 1, rot: (o.rot ?? 0) + (o.mece ? o.mece * sin(s.A * 1.7 + o.x) : 0), al: o.al ?? 1, emis: o.emis ?? 0, py: o.py ?? 0, onda: o.onda ?? 0, tin: o.tin }); },
  // ojos en lo oscuro: parpadean y se van en cuanto les da la luz
  ojos: (o) => { if (o.ido) return; const p = (s.A + o.i * 1.7) % 3.6, abre = p > 3.4 ? 0.1 : 1, k = (1 - o.va) * su(24, 17, o.z - s.z) * (o.al ?? 1); for (const l of [-1, 1]) { pinta('punto', o.x + l * 0.17, o.y, o.z, 0.55, { py: 0.5, emis: 1, al: 0.35 * k, tin: [0.75, 0.85, 1] }); pinta('punto', o.x + l * 0.17, o.y, o.z - 0.01, 0.17 * abre, { w: 0.2, py: 0.5, emis: 1, al: k, rot: l * 0.4 }); } },
};
function pintaLejos() {
  const c = s.camara, hy = (Math.tan(c.p) - (c.y + 0.6) / 72) * fy - 0.01, Hb = max(0.66, 0.3 + 0.35 * HH / W) * 2, giro = Math.atan(dC(c.z)) * 1.1 - c.x * 0.004; gl.useProgram(LEJOS.p); usa(CUAD); gl.uniform2f(LEJOS.u('dim'), hy, 0); gl.uniform4f(LEJOS.u('est'), W / (HH * Hb / 2 * T.lejos.a), (1 - hy) / Hb * 0.95, giro * 1.4, 0); gl.uniform3f(LEJOS.u('tono'), ...noche.map((v) => min(1.1, v * 1.5 + 0.12))); gl.uniform4f(LEJOS.u('nie'), ...nieblaC, 0); gl.bindTexture(gl.TEXTURE_2D, T.lejos.t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  // la luna, con su halo
  if (s.lunas > 0) { enc = [0, 0, 2 / W, 2 / HH, 1]; gl.useProgram(CINE.p); ponLuces(CINE); gl.uniform4f(CINE.u('enc'), 0, 0, 2 / W, 2 / HH); const R = min(W, HH) * 0.26, X = -giro * W * 0.62 + W * 0.13, Y = -HH / 2 * mez(hy, 1, 0.56); trozo('punto', X, Y, R * 2.7, { py: 0.5, emis: 1, al: 0.4 * s.lunas, tin: [0.55, 0.72, 1] }); trozo('luna', X, Y, R, { py: 0.5, emis: 1, al: s.lunas }); }
}
function cuadro() {
  gl.viewport(0, 0, lienzo.width, lienzo.height); gl.depthMask(true); gl.clearColor(...nieblaC.map((v) => v * 0.4), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); tocables = []; luces = []; if (s.vacio || (!s.cine && !(T.suelo && T.lejos))) return; // entre un acto y otro, tras el velo, aún no hay camino que pintar
  if (s.cine) { gl.disable(gl.DEPTH_TEST); const f = s.cine, [e, cx, cy] = encuadra(f); f.vx = cx; f.vy = cy; f.cuarto(f, e); return; }
  const c = s.camara, ve = (o) => o.z > c.z + 0.6 && o.z < c.z + (o.arbol ? s.niebla + 38 : o.t === 'boca' ? 57 : 46) && !(o.arbol && abs(o.x) > 8 && o.z < c.z + 9), // a niebla + 44 m todo es ya niebla, y la segunda fila de árboles, de cerca, queda fuera de la pantalla
     rayo = su(0, 0.14, s.A - s.rayo) * su(1.5, 0.14, s.A - s.rayo);
  noche = (suave ? [0.5, 0.56, 0.74] : [0.3, 0.36, 0.55]).map((v, i) => v + rayo * [0.4, 0.45, 0.6][i] + s.tinta[i] + brillaTodo() * [0.55, 0.6, 0.55][i]); nieblaC = [0.13, 0.2, 0.31].map((v, i) => v * (suave ? 1.5 : 1) + s.tinta[i] * 0.5 + brillaTodo() * [0.1, 0.16, 0.16][i]);
  const lat = 1 + 0.03 * sin(s.A * 5), [vx, vy, m] = pantalla(s.x, 1 + s.y, s.z); alumbra(vx, vy, m * 2.6 * lat, 0.65 * s.vara, [1, 0.9, 0.78]); if (s.spot && !s.sinLuz) alumbra(s.spot.x, s.spot.y, s.spot.r * lat, 0.8 * s.vara, [1, 0.95, 0.82]); s.alMirar?.(); if (s.toques) tocables.push(...s.toques());
  for (const o of s.cosas.filter((q) => ve(q) && q.on > 0 && q.id === 'setas-no').sort((p, q) => abs(p.z - s.z - 3) - abs(q.z - s.z - 3))) { const [x, y, q, d] = pantalla(o.x, 0.7, o.z); alumbra(x, y, q * 2.6, 0.55 * su(0, 0.6, s.A - o.on), [0.35, 0.95, 0.9], d); }
  gl.disable(gl.DEPTH_TEST); gl.depthMask(false); pintaLejos(); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
  const lista = s.cosas.filter(ve); if (!s.sinElla) lista.push({ t: 'ella', z: s.z }); lista.sort((p, q) => q.z - p.z);
  gl.depthFunc(gl.LEQUAL); usa(CUAD); corte = 0.97; pon(DIBUJO); for (let i = lista.length - 1; i >= 0; i--) if (lista[i].arbol) arbolito(lista[i]); corte = 0.004;
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 2); usa(MALLA); pon(SUELO); gl.uniform4f(SUELO.u('agua'), ...s.agua, 0, 0); gl.uniform1f(SUELO.u('A'), s.A); gl.uniform1i(SUELO.u('t2'), 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, (T.agua || T.suelo).t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.suelo.t); gl.drawArrays(gl.TRIANGLES, 0, tri.length / 2);
  gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(false); usa(CUAD); pon(DIBUJO);
  for (const o of lista) if (o.t === 'ella' && s.pintaElla) s.pintaElla(); else if (o.t === 'ella') { princesa(); if (E && s.y < 0.12 && s.A - s.giro > 0.75) florida(); } else PINTA[o.t](o);
  if (s.bichos > 0) for (let i = 0, k = floor(c.z / 2.2); i < 16; i++) { const n = k + i, z = n * 2.2 + 1.5, r = (q) => ((sin(n * 12.9 + q * 78.2) * 43758.5) % 1 + 1) % 1; if (r(1) < s.bichos) lucera((r(2) - 0.5) * 7 + 0.5 * sin(s.A * 0.5 + n), 0.5 + r(3) * 2 + 0.25 * sin(s.A * 0.8 + n * 2), z, 0.055 + 0.03 * r(4), n * 1.7); }
  if (s.guian > 0) for (let i = 0; i < 7; i++) lucera(0.6 * sin(s.A * 1.1 + i * 2.1) + s.x * 0.4, 1 + 0.45 * sin(s.A * 1.4 + i * 1.3), s.guianZ + 0.6 * cos(s.A + i * 1.9), 0.09, i * 1.9, s.guian);
  for (const p of s.parts) { const k = p.t / p.vida; pinta(p.tex, p.x, p.y, p.z, p.tam * (1 - 0.5 * k), { py: 0.5, al: 1 - k * k, tin: p.c, rot: p.rot, emis: p.emis ?? 0.8 }); }
}
const florida = () => { const e = s.A - s.susto < 1.3 || (s.A - s.celebra >= 0 && s.A - s.celebra < 2.8); if (e || s.vuelta < 0.6) return; pinta('punto', s.x, 0, s.z - 0.01, 0.75 + 0.06 * sin(s.A * 4), { py: 0.5, ox: 0.377, oy: 1.35, al: 0.3, emis: 1, tin: [1, 0.92, 0.6] }); pinta('chispa', s.x, 0, s.z - 0.012, 0.4 + 0.07 * sin(s.A * 5), { py: 0.5, ox: 0.377, oy: 1.35, al: 0.4, emis: 1, rot: s.A * 0.5, tin: [1, 0.96, 0.75] }); };

// --- Cada fotograma
const suma = (n) => { s.n += n; alSumar(n); $('cuenta').textContent = s.n; $('estrellas').animate?.([{ scale: 1.25 }, { scale: 1 }], 220); };
const vuelaChispas = (dt) => { for (const p of s.parts) { p.t += dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } s.parts = s.parts.filter((p) => p.t < p.vida); };
/** El círculo de luz de la varita: va al dedo con un poco de retraso; si no toca, vuelve despacio delante de ella. */
function mueveLuz(dt) {
  const [cx, cy] = pantalla(s.x * 0.5, 1.5, s.z + 7), toca = performance.now() - puntero.t < 1500 || dedo, r = (suave ? 0.36 : 0.29) * min(max(W, HH), 1.5 * min(W, HH)), sp = s.spot ||= { x: cx, y: cy, r }; sp.r = r;
  const q = toca ? puntero : { x: cx, y: cy }, v = 1 - exp(-dt * (toca ? 12 : 2.5)); sp.x += (q.x - sp.x) * v; sp.y += (q.y - sp.y) * v; s.apunta = lim((sp.x - W / 2) / W, -0.5, 0.5) * -0.35;
}
function mueveCamara(dt) {
  mueveMarco(dt); const k = s.cam, g = s.foco = mez(s.foco, s.focoA, 1 - exp(-dt * 2.2)), t = s.A - s.tiembla, b = QUIETO ? 0 : max(0, 1 - t / 0.9) ** 2 * 0.12; k.d = mez(k.d, 5.2 + 0.4 * lim(s.vel / 4), 1 - exp(-dt * 2)); k.x = mez(k.x, s.x * 0.55, 1 - exp(-dt * 3));
  s.camara = { x: mez(k.x, s.focoX, g) + b * sin(t * 47), y: mez(k.y + s.y * 0.15, s.focoY, g) + b * sin(t * 39), z: mez(s.z - k.d, s.focoZ, g), p: mez(k.p, s.focoP, g) };
}
/** La cámara de las escenas: encuadra `ancho` × `alto` metros (a cada lado del centro) en el plano `z`, o se pone a `d` metros. */
function mueveMarco(dt) {
  const m = s.marco; if (!m) return; const q = { d: m.d ?? max((m.ancho ?? 3.5) * fx, (m.alto ?? 2.78) * fy), y: m.y ?? 2.6, x: m.x ?? 0, p: m.p ?? 0, z: m.z ?? s.z }, k = 1 - exp(-dt * (m.v ?? 2.2));
  if (!s.mv || s.foco < 0.03) s.mv = { ...q }; for (const c in q) s.mv[c] = mez(s.mv[c], q[c], k); const { d, y, x, p, z } = s.mv; s.focoA = 1; s.focoZ = z - d; s.focoY = y; s.focoP = p; s.focoX = C(z) - C(z - d) - dC(z - d) * d + x;
}
function avanza(dt) {
  s.A += dt; const { A } = s, f = s.cine; for (const w of s.tw) { w.t += dt; const k = lim(w.t / w.dura), e = w.lineal ? k : k * k * (3 - 2 * k); for (const q in w.d) w.o[q] = mez(w.de[q], w.d[q], e); if (k >= 1) w.r(); } s.tw = s.tw.filter((w) => w.t < w.dura); if (s.vacio) return; if (!f) mueveEstrellas(dt); if (s.alAvanzar?.(dt)) return;
  if (f) { mueveCine(f, dt); recuerda(dt, s.fase === 'juego'); return; }
  const quiere = s.sola || (s.fase === 'paseo' && (dedo || s.guia) && A - s.giro > 0.8);
  s.vel = mez(s.vel, quiere ? (s.rapidez ?? 4) * lim((s.tope - s.z) / 1.6, 0.12) : 0, 1 - exp(-dt * (quiere ? 5 : 9))); if (A - s.giro < 0.75) s.vel = max(s.vel, 2.2);
  const antes = s.paso; s.z = min(max(s.tope, s.z), s.z + s.vel * dt); s.paso += dt * s.vel * (s.rapidez < 2 ? 4 : 2.55); if (s.y <= 0.02 && s.vel > 0.6 && floor(antes / PI) !== floor(s.paso / PI)) { if (s.rapidez < 2) tono(500, 450, 0.03, 0.025); else son.paso(); }
  if (s.fase === 'paseo') s.meta = lim(s.quiso, -s.ancho, s.ancho); s.x += (s.meta - s.x) * (1 - exp(-dt * (s.fase === 'paseo' ? 5 * lim(s.vel / 2) : 4)));
  if (s.y > 0 || s.vy > 0) { s.vy -= 11.5 * dt; s.y = max(0, s.y + s.vy * dt); if (s.y === 0) { s.vy = 0; son.cae(); } }
  if (s.vel > 0.1 || s.fase !== 'paseo' || A - s.ultimo > 14) s.ultimo = A; mueveLuz(dt); let pista = false;
  for (const o of s.cosas) {
    const d = o.z - s.z; if (d < -4 || d > 28) continue;
    if (o.t === 'estrella' && !o.ya && abs(d) < 0.5 && abs(o.x - s.x) < 0.75 && abs(o.y - s.y - 0.55) < 0.75) { o.ya = 1; suma(1); son.estrella(s.n); chispas(o.x, o.y + 0.2, o.z, 9); }
    if (o.t === 'valla' && !o.ya) { if (d > 0 && d < 6.5) { pista = true; if (!s.avisada && d < 5.5) { s.avisada = true; di('salta'); } } if (d < 0.35 && d > -0.6) { o.ya = 1; if (s.y < 0.3) { s.giro = A; son.tropiezo(); chispas(s.x, 0.7, s.z, 12); } } }
    if (o.id === 'setas-no' && !o.on) { o.luz = lim(o.luz + (ledan(o.x, 0.6, o.z) > 0.45 ? dt : -dt * 2)); if (o.luz > 0.3) { o.on = A; son.brillo(); chispas(o.x, 0.9, o.z, 10, { c: [0.4, 1, 0.9] }); if (!o.dio) { o.dio = 1; suma(1); } } }
    if (o.t === 'ojos' && !o.ido) { if (ledan(o.x, o.y, o.z) > 0.3 || o.va > 0 || d < 2) { if (!o.va) son.ojos(); o.va += dt * 4; if (o.va >= 1) o.ido = 1; } }
  }
  recuerda(dt, (s.fase === 'paseo' && s.vel < 0.1) || s.fase === 'toca'); $('salta').classList.toggle('late', pista && s.y === 0); $('salta').hidden = s.fase !== 'paseo' || !!s.sinSalto; if (s.guian > 0) s.guianZ = mez(s.guianZ || s.z + 5, min(s.tope + 2, s.z + 5 + 0.6 * sin(A * 0.7)), 1 - exp(-dt * 2.5));
  vuelaChispas(dt); mueveCamara(dt);
}
PINTA.valla = (o) => { pinta('sombra', 0, 0, o.z - 0.05, 0.8, { w: 5, py: 0.5, plano: true }); pinta(o.id, 0, -0.06, o.z, o.h ?? 1, { w: o.w ?? 4.6 }); };

// --- Láminas: lo común a las pruebas y a las escenas en un dibujo entero (1000 × 667; `f.pinta(f, e)` dibuja lo de encima)
const enLamina = (e) => [(e.clientX - W / 2) / enc[4] + enc[0], (e.clientY - HH / 2) / enc[4] + enc[1]];
/** Media anchura de lámina que se ve: en vertical solo cabe el centro, y ahí tiene que ir todo lo que importa. */
const medio = () => min(500, W / 2 / enc[4]);
const lamina = (fondo, pinta, o = {}) => ({ x: 500, y: 333, z: 1, pasa: [], humo: [], al: 1, luz: 1, base: [1, 1, 1], focos: [], fondo, pinta, cuarto: pintaLamina, ...o });
function pintaLamina(f, e) {
  noche = f.base.map((v) => v * f.luz); for (const [x, y, r, fu, c] of typeof f.focos === 'function' ? f.focos(f) : f.focos) { const [a, b] = aPx(x, y); alumbra(a, b, r * e, fu, c); }
  gl.useProgram(CINE.p); usa(CUAD); ponLuces(CINE); gl.uniform4f(CINE.u('enc'), ...enc.slice(0, 4)); fondoEntero(f.fondo, false); if (f.fondo2 && f.otro > 0.01) fondoEntero(f.fondo2, false, { al: f.otro }); f.pinta(f, e);
  for (const h of f.humo) { const q = h.t / h.vida; if (h.t < 0) continue; trozo(h.tex || 'chispa', h.x, h.y, h.tam * (h.crece ? 0.6 + h.crece * q : 1 - 0.4 * q), { py: 0.5, al: (h.al ?? 1) * (1 - q * q), tin: h.c, emis: h.emis ?? 1, rot: h.x + q * (h.gira ?? 3) }); }
}
const brillos = (f, x, y, m, c = [1, 0.86, 0.4], k = 1) => { for (let i = 0; i < m && f.humo.length < 160; i++) { const a = random() * 6.28, q = (20 + random() * 60) * k; f.humo.push({ x, y, vx: cos(a) * q, vy: sin(a) * q - 15, t: 0, vida: 0.6 + random() * 0.7, tam: (9 + random() * 13) * k, c }); } };
const resplandor = (x, y, h, c = [1, 0.85, 0.45], al = 0.4) => trozo('punto', x, y, h, { py: 0.5, emis: 1, al, tin: c });
const somb = (x, y, w, al = 0.45) => trozo('punto', x, y - 1, w * 0.18, { w, py: 0.5, tin: [0, 0.01, 0.03], al });
/** Una luciérnaga en una lámina. */
const bicho = (x, y, t, f, al = 1) => { const k = 0.6 + 0.4 * sin(s.A * 2.6 + f); resplandor(x, y, t * 4.4, [0.8, 1, 0.45], 0.34 * k * al); trozo('punto', x, y, t, { py: 0.5, emis: 1, al: al * (0.5 + 0.5 * k), tin: [0.97, 1, 0.7] }); };
const lucesDe = (n, al = 1) => { for (let i = 0; i < n; i++) { const r = (q) => ((sin(i * 12.9 + q * 78.2) * 43758.5) % 1 + 1) % 1; bicho(40 + r(1) * 920 + 20 * sin(s.A * 0.4 + i), 190 + r(2) * 400 + 14 * sin(s.A * 0.6 + i * 2), 4 + 3 * r(3), i * 1.9, al * 0.8); } };
for (const [t, n] of [['pointerdown', 'baja'], ['pointermove', 'mueve'], ['pointerup', 'sube'], ['pointercancel', 'sube']]) lienzo.addEventListener(t, (e) => { if (s.fase === 'juego' && s.cine?.[n]) { if (n === 'baja') quieta = 0; s.cine[n](...enLamina(e), e); } });

// --- La historia: actos seguidos. Cada uno prepara sus dibujos (los demás se sueltan, para no llenar la tarjeta gráfica)
const REPITE = new Set(['suelo', 'agua', 'lejos']), ELLA = /^ella-(brazo|pierna|pelo|cuerpo|suela|salta|alegre|sorpresa|piensa|vara|varita|atras)$/, FUERA_DE_CASA = 'suelo|lejos|luna$|a-(grunon|duerme|manos|frondoso)$|helecho|setas|azules|roca|moras|rama$|raiz|caido';
async function prepara(usa) {
  const hace = (n) => n === 'estrella' || ELLA.test(n) || (quien() ? ANIMALES[quien()].dibujos.test(n) : false) || usa.test(n);
  for (const n of Object.keys(T)) if (DATOS.img[n] && !hace(n)) { gl.deleteTexture(T[n].t); delete T[n]; }
  await Promise.all(Object.entries(DATOS.img).filter(([n]) => !T[n] && hace(n)).map(async ([n, u]) => { const i = new Image(); i.src = u; await i.decode(); textura(n, i, REPITE.has(n)); }));
}
/** Empieza un acto con la pantalla tapada: lo suyo en `cambia` y sus dibujos en `usa`. */
/** Las partes con más cosas moviéndose deprisa (lo dijo la tablet: 11 % y 7 % de tirones) se pintan con menos nitidez: no se nota y cuesta un tercio menos. Al salir vuelve la de antes. */
const LIGERA = { caza: 1.2, pantano: 1.25 }; let plena = 0;
function ajustaNitidez(acto) { const q = LIGERA[acto]; if (plena) { res = max(res, plena); plena = 0; } if (q && res > q) { plena = res; res = q; } medidas(); }
async function monta(v, usa, cambia = {}) {
  const { n } = s; s = Object.assign(nuevo(), { n, vacio: true }); $('salta').hidden = $('destello').hidden = true; await prepara(usa); if (!sigue(v)) return false;
  s = Object.assign(nuevo(), { n, fase: 'saluda' }, cambia); ajustaNitidez(s.acto); s.camara = { x: 0, y: 2.25, z: s.z - 5.2, p: 0.11 }; s.tope = s.z; return true;
}
let tiene = 1; const tapa = async (como = '') => { $('velo').className = `va ${como}`; await espera(0.95); }, destapa = () => { document.body.classList.remove('cine'); $('pasa').hidden = true; $('mandos').hidden = false; $('velo').classList.remove('va'); joyasQue(tiene); };
async function llega(z, v) { s.tope = z; s.fase = 'paseo'; await hasta(() => s.z >= z - 0.15, v); s.guia = false; }
const FUERA = Symbol('fuera');
/** Lleva los valores `d` de `o` a su sitio en `t` segundos (hasta que cambie la escena). */
const lleva3 = (o, d, t, lineal) => new Promise((r) => { s.tw = s.tw.filter((w) => w.o !== o || !Object.keys(d).some((k) => k in w.d)); s.tw.push({ o, d, de: Object.fromEntries(Object.keys(d).map((k) => [k, o[k]])), t: 0, dura: QUIETO ? 0.01 : t, lineal, r }); });
/** Una escena de película: bandas negras y ⏭. Si la pasa, se deja a medias y sigue lo de después. */
async function escena(v, guion) {
  const de = s, f = {}; let fuera = false; const ok = () => { if (fuera || !sigue(v) || s !== de) throw FUERA; }; s.fase = 'cine'; document.body.classList.add('cine'); $('pasa').hidden = false; $('mandos').hidden = true;
  $('pasa').onclick = () => { fuera = true; hablando?.(); altavoz.pause(); };
  Object.assign(f, { espera: async (t) => { const fin = s.A + t; await hasta(() => fuera || s !== de || s.A >= fin, v); ok(); }, di: async (n) => { await di(n); ok(); }, va: async (...a) => { await Promise.race([lleva3(...a), hasta(() => fuera || s !== de, v)]); ok(); }, cam: (d, t, l) => { lleva3(s.cine, d, t, l); } });
  try { await guion(f); } catch (e) { if (e !== FUERA) throw e; }
  if (!sigue(v) || s !== de) return; s.tw = []; document.body.classList.remove('cine'); $('pasa').hidden = true; $('mandos').hidden = false;
}
/** Empieza una escena o una prueba en una lámina, con la pantalla tapada; deja `s.cine` puesto. */
async function montaLamina(v, usa, f, cambia = {}) { if (!await monta(v, usa, { cine: f, ...cambia })) return false; encuadra(f); $('mandos').hidden = s.fase === 'cine'; $('velo').classList.remove('va'); joyasQue(tiene); return true; }
let nivelAhora = 'normal';
/** Juega desde el acto `desde` hasta el final (o solo `cuantos` actos, en las pruebas). */
async function empieza(desde = 0, miedo = false, nivel = nivelAhora, cuantos = 99) {
  abreAudio(); eco(); suave = miedo; const v = ++vivo; hablando?.(); muestra = []; lentos = 0; s = nuevo(); s.vacio = true; llenaBolsa(PRUEBAS[desde]?.bolsa); const p = PRUEBAS[desde]; desde = p?.desde ?? desde; tiene = desde > 7 ? 2 : 1; $('portada').hidden = true; $('mandos').hidden = true; await tapa(); if (!sigue(v)) return;
  for (const acto of p?.acto ? [p.acto] : ACTOS.slice(desde, desde + cuantos)) { window.ACTO = acto.name; await acto(v, nivel); if (!sigue(v)) return; }
  mision = null; s.fase = 'fin'; $('fluidez').textContent = fluidez(); $('mandos').hidden = true; $('portada').hidden = false; $('velo').className = '';
}
for (const b of document.querySelectorAll('[data-desde]')) b.addEventListener('click', () => empieza(+b.dataset.desde, !!b.dataset.suave));
for (const b of document.querySelectorAll('[data-nivel]')) b.addEventListener('click', () => { nivelAhora = b.dataset.nivel; for (const o of document.querySelectorAll('[data-nivel]')) o.classList.toggle('puesto', o === b); });
(async () => {
  await null; // primero se lee todo lo que va detrás
  await Promise.all([...Object.entries({ ...PIEZAS, ...DIBUJOS }).map(([n, [w, h, d]]) => deSvg(n, w, h, d)), prepara(/^(bosque|buho)/)]);
  s.vacio = true; medidas(); document.body.dataset.listo = '1'; requestAnimationFrame(bucle);
})().catch((e) => { $('fluidez').textContent = `No se ha podido abrir: ${e.message}`; });
window.paseo = { get s() { return s; }, prisa: (n) => { PRISA = n; }, empieza, di, pantalla, salta, cuadro, avanza, gl, toca: () => tocables, enc: () => enc, aPx: (x, y) => aPx(x, y), get mision() { return mision; }, get bolsa() { return bolsa; }, destello: () => destello(), memoria: () => Object.values(T).reduce((a, t) => a + t.w * t.h * 4 * 4 / 3, 0) / 1048576 };
