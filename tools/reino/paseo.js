// Paseo de prueba del Reino: un camino en profundidad (como un libro desplegable) por el que anda la princesa, vista de espaldas.
// Prototipo suelto: no está en la app. Se monta con tools/reino/monta.mjs, que mete dentro los dibujos y las voces (DATOS).
const CRUCES = [140, 170, 200], ANCHO = 2.9; // dónde empieza cada cruce; el camino se parte en dos y se junta 24 m después
const CURVA = `uniform vec4 cam;uniform vec4 vis;uniform vec2 cur;
float C(float z){return 6.5*sin(z*.045)+2.6*sin(z*.083+1.);} float H(float z){return .12*sin(z*.09+.6);}
float B(float z){return ${ANCHO}*(${CRUCES.map((q) => `smoothstep(${q}.,${q + 7}.,z)-smoothstep(${q + 17}.,${q + 24}.,z)`).join('+')});}
vec4 mira(vec3 p,vec2 o){float d=p.z-cam.z;vec3 v=vec3(p.x+C(p.z)-C(cam.z)-cur.x*d-cam.x+o.x,p.y+H(p.z)-H(cam.z)-cam.y-.0001*d*d+o.y,d);
float s=sin(cam.w),c=cos(cam.w);float z=v.z*c-v.y*s;return vec4(v.x*vis.x,(v.y*c+v.z*s)*vis.y,z*.01-.1,z);}`;
const NIEBLA = 'vec3(.915,.93,.835)';
const SUELO = prog(`precision highp float;attribute vec2 q;varying vec2 uv;varying float d,lx,b;${CURVA}void main(){d=q.y;lx=q.x;b=B(cam.z+q.y);vec3 p=vec3(q.x,0.,cam.z+q.y);uv=vec2(p.x/12.+.5,-p.z/12.);gl_Position=mira(p,vec2(0.));}`,
  `precision highp float;varying vec2 uv;varying float d,lx,b;uniform sampler2D t;uniform vec3 hora;vec3 pisa(float x){float a=abs(x);vec2 w=vec2(x/12.+.5,uv.y);if(a>5.)w.x=.02+.14*abs(fract(a/7.)*2.-1.);return mix(texture2D(t,w).rgb,mix(vec3(.87,.79,.63),vec3(.60,.72,.36),smoothstep(2.1,2.7,a)),smoothstep(12.,34.,d)*.85);}
void main(){vec3 c=mix(pisa(lx+b),pisa(lx-b),smoothstep(-.45,.45,lx));c*=.93+.07*smoothstep(3.,16.,d);gl_FragColor=vec4(mix(c,vec3(.80,.86,.66),smoothstep(22.,92.,d)*.72)*hora,1.);}`);
const DIBUJO = prog(`precision highp float;attribute vec2 q;varying vec2 uv;uniform vec3 pos;uniform vec4 dim;uniform vec4 giro;uniform float plano;${CURVA}
void main(){uv=vec2(giro.w<0.?1.-q.x:q.x,1.-q.y);vec2 o=(q-dim.zw)*dim.xy;float s=sin(giro.x),c=cos(giro.x);o=vec2(o.x*c-o.y*s,o.x*s+o.y*c)+giro.yz;gl_Position=plano>.5?mira(pos+vec3(o.x,.02,o.y),vec2(0.)):mira(pos,o);}`,
`precision highp float;varying vec2 uv;uniform sampler2D t;uniform vec4 tin;uniform vec3 luz;uniform vec3 hora;uniform float onda;void main(){vec4 c=texture2D(t,vec2(uv.x+onda*uv.y*uv.y,uv.y));c.rgb*=tin.rgb*(1.+luz.x);c.rgb=mix(c.rgb,${NIEBLA}*c.a,luz.y);c.rgb*=mix(hora,vec3(1.),luz.z);gl_FragColor=c*tin.a;}`);
Object.assign(GRUESOS, { 'cerezo': [0.5, 30], 'manzano': [0.5, 30], 'columpio': [0.5, 30], 'cipres': [0.9], 'rosal': [0.6], 'hortensias': [0.6], 'seto-conejo': [0.8], 'fuente': [0.8], 'seta': [0.9, 18], 'tiestos': [0.8, 18], 'tronco': [0.9], 'arco': [0.9, 34], 'erizo': [0.8], 'ardilla': [0.8], 'rana': [0.8], 'topo': [0.7], 'topo-casco': [0.7], 'carretilla': [0.4], 'casita': [0.8], 'farola': [0.9, 34], 'valla-seto': [0.8, 14], 'banco': [0.3], 'tulipanes': [0.4], 'girasoles': [0.4], 'lavanda': [0.4], 'estrella': [0.7, 14] });
const VOLUMEN = progVol(CURVA, `vec3 luzVol(vec3 n,vec3 p){float k=dot(n,vec3(-.42,.72,-.55));return mix(vec3(.66,.70,.86),vec3(1.16,1.11,1.),smoothstep(-.35,.95,k))*mix(.82,1.,smoothstep(0.,.7,p.y));}uniform vec3 hora;`, `c.rgb=mix(c.rgb,${NIEBLA}*c.a,bri.y);c.rgb*=mix(hora,vec3(1.),bri.z);`);
const PLANO = prog('precision highp float;attribute vec2 q;varying vec2 uv;uniform vec4 r;uniform vec4 z;void main(){uv=vec2(mix(z.x,z.z,q.x),mix(z.w,z.y,q.y));gl_Position=vec4(mix(r.x,r.z,q.x),mix(r.y,r.w,q.y),0.,1.);}',
  'precision highp float;varying vec2 uv;uniform sampler2D t;uniform float al;uniform vec3 tin;void main(){vec4 c=texture2D(t,uv);gl_FragColor=vec4(c.rgb*tin,c.a)*al;}');
// El castillo en 3D (castillo.py): cada torre está a su distancia, y al acercarse o ir de lado unas tapan a otras. `r` = su sitio en la pantalla; `v` = el punto de fuga y cuánto pesa la distancia.
const CASTILLO = prog(`precision highp float;attribute vec3 q;attribute vec2 uvq;attribute vec3 nq;varying vec2 uv;varying vec3 n,o;uniform vec4 r;uniform vec3 v;void main(){vec3 p=q/8192.;uv=vec2(uvq.x,8192.-uvq.y)/8192.;n=nq;o=p;vec2 e=mix(r.xy,r.zw,p.xy);float w=1.-p.z*v.z;gl_Position=vec4(v.xy*w+(e-v.xy),-p.z*w,w);}`,
  `precision highp float;varying vec2 uv;varying vec3 n,o;uniform sampler2D t;uniform vec3 tin;void main(){vec4 c=texture2D(t,uv);if(c.a<.4)discard;float k=dot(normalize(n),vec3(-.5,.55,.67));vec3 l=mix(vec3(.60,.62,.84),vec3(1.14,1.09,1.),smoothstep(-.1,.92,k));l*=mix(.86,1.,smoothstep(-.17,0.,o.z));gl_FragColor=vec4(c.rgb*l*tin,c.a);}`);
const XS = [-150, -42, -24, -12, -6, 0, 6, 12, 24, 42, 150], DS = Array.from({ length: 49 }, (_, i) => -1.5 + 98 * (i / 48) ** 1.8), tri = [];
for (let i = DS.length - 2; i >= 0; i--) for (let j = 0; j < XS.length - 1; j++) { const [a, b, c, d] = [XS[j], XS[j + 1], DS[i], DS[i + 1]]; tri.push(a, c, b, c, a, d, b, c, b, d, a, d); }
const MALLA = buf(tri);

PIEZAS.liso = [4, 4, '<rect width="4" height="4" fill="#fff"/>'];
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NOTAS = [523, 659, 784, 1047, 880];
const son = hazSon('hierba');

// --- El mundo
const FLORES = [86, 336], ESCONDITE = 272, JOYA_Z = 358, PUERTA_Z = 392, FIN = 393, TUNEL = [100, 114], DESDE = [0, 117, 250, 273, 330.5, 354]; // el tunel de flores: arcos seguidos
// Del mediodía al anochecer, camino del castillo (0 a 1): la luz que multiplica a todo; lo que brilla solo (`emis`), no
let hora = [1, 1, 1], tarde = 0; const HORAS = [[1, 1, 1], [1, 0.8, 0.66], [0.4, 0.43, 0.76]], ponHora = (k) => { tarde = k; const i = k < 0.5 ? 0 : 1, q = k * 2 - i; hora = HORAS[i].map((a, j) => mez(a, HORAS[i + 1][j], q)); };
const BRILLA = new Set(['punto', 'chispa', 'estrella', 'joya-1']);
const C = (z) => 6.5 * sin(z * 0.045) + 2.6 * sin(z * 0.083 + 1), dC = (z) => 6.5 * 0.045 * cos(z * 0.045) + 2.6 * 0.083 * cos(z * 0.083 + 1), H = (z) => 0.12 * sin(z * 0.09 + 0.6);
const B = (z) => ANCHO * CRUCES.reduce((n, q) => n + su(q, q + 7, z) - su(q + 17, q + 24, z), 0);
let azar = 7; const rnd = () => { azar = (azar * 16807) % 2147483647; return azar / 2147483647; };
const DECO = [];
// Lo que crece y lo que hay a los lados. Las flores, pegadas al camino; luego los setos y las cosas del jardín; detrás, los árboles.
const uno = (l) => l[Math.floor(rnd() * l.length)], ALTO = { rosal: 1.25, tulipanes: 0.85, lavanda: 1.15, girasoles: 1.75, hortensias: 1.2, 'seto-conejo': 1.8, cerezo: 5.2, columpio: 5.8, manzano: 4.8, cipres: 4.8 };
const planta = (id, x, z, k = 0.88 + rnd() * 0.28) => DECO.push({ id, x, z, h: ALTO[id] * k, vaiven: ALTO[id] > 4 ? 0.01 : 0.02, sombra: ALTO[id] > 4, toca: -9 });
const COSAS = [[13, 5, 'casita', 1.9], [24, -4.7, 'banco', 1.25], [33, 5.2, 'seto-conejo', 1.8], [46, -4.6, 'farola', 2.9], [54, 5, 'carretilla', 1.3], [63, -4.6, 'farola', 2.9], [63, 4.6, 'farola', 2.9], [70, 5.3, 'fuente', 2.5], [80, -4.9, 'casita', 1.9], [96, 4.8, 'banco', 1.25], [97, -4.7, 'farola', 2.9], [120, -5.2, 'fuente', 2.5], [130, 5, 'casita', 1.9], [152, 5, 'seto-conejo', 1.8], [166, -4.8, 'banco', 1.25], [182, -5, 'carretilla', 1.3], [196, 5.2, 'fuente', 2.5], [213, -5, 'casita', 1.9], [228, -4.6, 'farola', 2.9], [228, 4.6, 'farola', 2.9], [240, 5.3, 'fuente', 2.5], [252, -5, 'seto-conejo', 1.8], [261, 4.8, 'banco', 1.25], [282, -4.6, 'farola', 2.9], [282, 4.6, 'farola', 2.9], [294, 5.2, 'casita', 1.9], [305, -5.2, 'fuente', 2.5], [317, 5, 'carretilla', 1.3], [326, -4.8, 'banco', 1.25], [345, -4.6, 'farola', 2.9], [345, 4.6, 'farola', 2.9], [363, 5.3, 'seto-conejo', 1.8]];
// Árboles pegados al camino: sus ramas pasan por encima, muy cerca de la cámara, y dan profundidad
for (const [z, x, id] of [[19, -4.7, 'cerezo'], [38, 4.8, 'columpio'], [57, -4.7, 'manzano'], [74, 4.7, 'cerezo'], [122, 4.8, 'columpio'], [134, -4.7, 'cerezo'], [163, 4.7, 'cerezo'], [193, -4.8, 'manzano'], [221, 4.7, 'columpio'], [234, -4.7, 'cerezo'], [256, 4.7, 'manzano'], [290, -4.7, 'cerezo'], [303, 4.8, 'columpio'], [320, -4.7, 'manzano'], [351, 4.7, 'cerezo'], [366, -4.8, 'columpio'], [374, 4.7, 'cerezo']]) DECO.push({ id, x, z, h: 7.4, vaiven: 0.008, sombra: 1, toca: -9 });
for (let z = JOYA_Z + 10; z < PUERTA_Z - 6; z += 7) for (const l of [-1, 1]) DECO.push({ id: 'farola', x: l * 3.1, z, h: 2.9, vaiven: 0, sombra: 1, toca: -9 });
for (const [z, x, id, h] of COSAS) DECO.push({ id, x, z, h, vaiven: 0, sombra: 1, toca: -9 });
let ult = '';
for (let z = -4; z < FIN + 70; z += 2.3) for (const l of [-1, 1]) {
  const cerca = FLORES.some((q) => abs(z - q) < 3), libre = (d) => !COSAS.some(([q, x]) => x * l > 0 && abs(q - z - 0.5) < d);
  if (rnd() < 0.66 && libre(1.2)) { let id; do id = uno(['tulipanes', 'lavanda', 'rosal', 'hortensias', 'tulipanes', 'lavanda']); while (id === ult); ult = id; planta(id, l * (cerca ? 4.8 : 3.6 + rnd() * 0.9), z + rnd()); }
  if (rnd() < 0.5 && libre(2)) planta(uno(['girasoles', 'rosal', 'hortensias']), l * (5.2 + rnd() * 1.4), z + rnd());
  if (rnd() < 0.42 && libre(1.5)) planta(uno(['cerezo', 'columpio', 'manzano', 'cipres', 'cipres']), l * (6.8 + rnd() * 2.4), z + rnd());
  if (rnd() < 0.55) planta(uno(['cerezo', 'columpio', 'manzano', 'cipres']), l * (11.5 + rnd() * 10), z + rnd());
}
for (let z = 1; z < FIN + 60; z += 17) for (const l of [-1, 1]) for (const k of [0, 1]) DECO.push({ id: 'valla', x: l * (8.4 + k * 2.3), z: z + (l > 0 ? 8 : 0), h: 1.35, vaiven: 0, toca: -9 });
// Delante del castillo y tras él no crece nada que lo tape
for (let i = DECO.length - 1; i >= 0; i--) if (DECO[i].z > PUERTA_Z - 5 && abs(DECO[i].x) < 13 || DECO[i].z > PUERTA_Z - 13 && abs(DECO[i].x) > 5 && abs(DECO[i].x) < 11 && ALTO[DECO[i].id] > 4) DECO.splice(i, 1);
// En los cruces, lo de los lados se aparta y en medio crece una isla de flores. El sitio del escondite, despejado.
for (const o of DECO) o.x += Math.sign(o.x) * B(o.z);
for (const q of CRUCES) ['tulipanes', 'hortensias', 'rosal', 'lavanda', 'seto-conejo', 'tulipanes', 'lavanda'].forEach((id, i) => planta(id, (i % 2 ? 0.3 : -0.3), q + 7.2 + i * 1.4));
for (let i = DECO.length - 1; i >= 0; i--) if (DECO[i].z > ESCONDITE - 5 && DECO[i].z < ESCONDITE + 1.5 && abs(DECO[i].x) < 7) DECO.splice(i, 1);
// Cada cosa hace su gracia al tocarla: [color de las chispas, a qué altura salen]. Nada de esto hace falta para seguir.
const GRACIA = { cerezo: [[1, 0.62, 0.75], 0.6], columpio: [[0.55, 0.8, 0.35], 0.65], manzano: [[0.95, 0.35, 0.3], 0.6], cipres: [[1, 0.5, 0.6], 0.5], rosal: [[1, 0.5, 0.6], 0.6], tulipanes: [[1, 0.6, 0.3], 0.7], lavanda: [[0.65, 0.5, 1], 0.7], girasoles: [[1, 0.8, 0.2], 0.75], hortensias: [[0.55, 0.7, 1], 0.6], 'seto-conejo': [[0.45, 0.8, 0.3], 0.6], fuente: [[0.55, 0.85, 1], 0.8], farola: [[1, 0.9, 0.45], 0.82], banco: [[1, 0.75, 0.6], 0.6], carretilla: [[1, 0.6, 0.8], 0.7], casita: [[1, 0.8, 0.45], 0.7], valla: [[1, 0.55, 0.65], 0.6] };
function deco(o) {
  const { A } = s, t = A - o.toca, k = t < 1.4 ? sin(t * 11) * (1 - t / 1.4) : 0, { z, id } = o, ola = o.ola === flash && t < 1.3 ? sin(t / 1.3 * PI) : 0, h = o.h * (1 + (o.h > 4 ? 0.03 : 0.16) * ola), w = h * T[id].a, bota = id === 'seto-conejo' && t < 0.8 ? abs(sin(t * 7.8)) * 0.35 : 0, l = o.x < 0 ? 1 : -1;
  if (o.sombra) sombra(o.x, z, h > 4 ? h * 0.3 : min(w * 0.5, 1), 0.8);
  pinta(id, o.x, -0.04 + bota, z, h, { rot: o.vaiven * sin(A * 1.1 + z) + k * (h > 4 ? 0.025 : 0.07), esp: l, bri: 0.22 * ola + (id === 'farola' && t < 3 ? 0.35 * (1 - t / 3) : 0), emis: id === 'farola' ? 0.8 * tarde : 0.6 * ola });
  if (id === 'farola' && tarde > 0.05) { pinta('punto', o.x, h * 0.83, z - 0.02, 2.6 + 0.08 * sin(A * 3 + z), { py: 0.5, al: 0.42 * tarde, tin: [1, 0.82, 0.42] }); pinta('punto', o.x * 0.8, 0, z - 0.3, 2.4, { w: 3.4, py: 0.5, plano: true, al: 0.24 * tarde, tin: [1, 0.8, 0.45] }); }
  if (id === 'columpio') pinta('asiento', o.x + l * 0.174 * w, h * 0.33, z - 0.02, h * 0.232, { py: 1, esp: l, rot: 0.05 * sin(A * 1.3 + z) + (t < 6 ? 0.55 * sin(t * 2.6) * (1 - t / 6) : 0) }); // el asiento cuelga de la rama
  if (id === 'manzano' && t < 2.2) for (const i of [0, 1, 2]) { const q = t - i * 0.18, y0 = h * (0.45 + i * 0.1); if (q > 0) pinta('manzana', o.x + (i - 1) * w * 0.25, max(0.16, q < 0.6 ? y0 * (1 - (q / 0.6) ** 2) : 0.16 + 0.35 * abs(sin((q - 0.6) * 6)) * max(0, 1 - (q - 0.6) / 0.9)), z - 0.1, 0.34, { py: 0.5, rot: q * 3, al: su(2.2, 1.8, t) }); }
  if (z - s.camara.z < 26 && s.fase === 'paseo') tocables.push([o.x, h * 0.5, z, min(w * 0.42, h * 0.4), () => { const [c, a] = GRACIA[id]; o.toca = A; (h > 4 ? son.brinco : son.brillo)(); chispas(o.x, h * a, z, h > 4 ? 22 : 12, { c }); }]);
}
const VALLAS = [[31, 'tronco'], [66, 'tiestos'], [128, 'valla-seto'], [234, 'tronco'], [258, 'tiestos'], [296, 'valla-seto'], [322, 'tronco']], SETAS = [48, 76, 122, 244, 286, 311, 372], CHARCOS = [[27, -1.2], [55, 1], [80, 0.9], [134, -0.9], [164, 1], [194, -0.9], [227, 0.9], [251, -1], [281, 1], [306, -0.9], [316, 1], [365, 0.9]];
// Estrellas en filas de cuatro que van de un lado a otro, donde no estorban a nada
const FILAS = []; { let n = 0; for (let z = 8; z < PUERTA_Z - 4; z += 2) { const k = n++ % 6, c = Math.floor(n / 6) % 4; if (k > 3 || VALLAS.some(([q]) => abs(q - z) < 4) || SETAS.some((q) => z > q - 2 && z < q + 6) || [...FLORES, ESCONDITE, JOYA_Z].some((q) => z > q - 5 && z < q + 4) || CRUCES.some((q) => z > q && z < q + 24)) continue; FILAS.push([z, z > TUNEL[0] - 1 && z < TUNEL[1] + 1 ? [0, 0.7, 0, -0.7][k] : [[-1.3, -1.3, -1.3, -1.3], [0, 0, 0, 0], [1.3, 1.3, 1.3, 1.3], [-1.2, 0, 1.2, 0]][c][k]]); } }
for (const q of CRUCES) for (const l of [-1, 1]) for (let z = q + 8; z < q + 17; z += 2) FILAS.push([z, l * (B(z) + 0.5 * sin(z))]);
const macizo = (z, ids, h) => ({ z, abre: -9, flores: ids.map((id, i) => ({ id, x: (i - (ids.length - 1) / 2) * h, va: (i - (ids.length - 1) / 2) * h, canta: -9, no: -9, cambia: -9, pista: false })) });
// Dónde se esconden: el arbusto, el seto, la carretilla (que está en medio y luego se aparta), los girasoles y las hortensias
const SITIOS = [[-4.1, 'rosal', 1.5], [-2.35, 'seto-conejo', 1.55], [0, 'carretilla', 1.25], [2.35, 'girasoles', 1.6], [4.1, 'hortensias', 1.45]];
const nuevo = () => ({
  A: 0, z: 0, x: 0, meta: 0, quiso: 0, rama: 0, tope: 0, y: 0, vy: 0, vel: 0, paso: 0, anda: false, quieta: true, giro: -9, chapoteo: -9, celebra: -9, susto: -9, ultimo: 0, vuelta: 1, n: 0, foco: 0, focoZ: 0, focoA: 0, focoD: 5, avisada: false, moja: 0,
  cosas: [ // lo que se encuentra por el camino
    ...FILAS.map(([z, x]) => ({ t: 'estrella', x, z, y: 0.55 })),
    ...VALLAS.flatMap(([z, id]) => [{ t: 'tronco', id, z, x: 0 }, ...[[-1.1, 1], [0, 1.45], [1.1, 1]].map(([d, y]) => ({ t: 'estrella', x: 0, z: z + d, y }))]),
    ...SETAS.flatMap((z) => [{ t: 'seta', x: 0, z, toca: -9 }, ...[[1.2, 1.9], [2.5, 2.35], [3.8, 1.8]].map(([d, y]) => ({ t: 'estrella', x: 0, z: z + d, y }))]),
    ...CHARCOS.map(([z, x]) => ({ t: 'charco', x, z })),
    ...[[21, 2.75, 'ardilla'], [43, -2.8, 'erizo'], [92, 2.8, 'rana'], [131, -2.8, 'ardilla'], [231, 2.8, 'erizo'], [248, -2.8, 'rana'], [300, 2.8, 'ardilla'], [329, 2.8, 'erizo'], [369, -2.8, 'rana']].map(([z, x, id]) => ({ t: 'bicho', id, x, z, toca: -9 })),
    ...[[60, -2.9], [225, -2.9], [290, 2.9]].map(([z, x]) => ({ t: 'topo', x, z, sale: -9, toca: -9, veces: 0 })),
    { t: 'tizon', x: 4.22, y: 1.86, z: 227.9, toca: -9, huye: -9 },
    ...[[37, -3.1], [126, 3.1], [238, -3.1], [310, -3.1]].map(([z, x]) => ({ t: 'secreto', x, z })),
    ...[[14, -2.4], [36, 2.2], [52, 2.4], [78, -2.3], [118, 2.4], [152, -5.8], [180, 5.8], [210, -5.8], [236, 2.4], [262, 2.3], [285, -2.4], [314, 2.4], [348, -2.4], [368, 2.3], [380, -2.4]].map(([z, x], i) => ({ t: 'mariposa', id: i % 2 ? 'mariposa2' : 'mariposa', x, z, f: i * 2, toca: -9 })),
  ],
  mac: [macizo(FLORES[0], ['f0', 'f1', 'f2', 'f4'], 1.25), macizo(FLORES[1], ['f0', 'f1', 'f2', 'f3', 'f4'], 1.1)], cartel: [], pop: null,
  esconde: SITIOS.map(([x, id, h]) => ({ x, id, h, quien: null, p: 0, sube: 0, toca: -9, fuera: 0 })), libre: -9, amigo: -9, ax: 0, puerta: -9, cogida: false, joya: { t: -9 }, cine: null, tw: [], cerca: 0, alto: 1, osc: 0, sombrota: 0, joyas: 0, roba: {}, asoma: 0, pose: 'pen-susto', cruza: -9, asustados: -9, aguarda: null, parts: [], fase: 'inicio', cam: { x: 0, y: 2.55, d: 5.3, p: 0.17 },
});
let s = nuevo();


// --- Pintar
const camaraEn = (P) => { const c = s.camara; gl.uniform4f(P.u('cam'), c.x, c.y, c.z, c.p); gl.uniform4f(P.u('vis'), fx, fy, 0, 0); gl.uniform2f(P.u('cur'), dC(c.z), 0); gl.uniform3f(P.u('hora'), ...hora); };
const pon = (P) => { gl.useProgram(P.p); camaraEn(P); };
function pinta(n, x, y, z, h, { w = h * T[n].a, px = 0.5, py = 0, rot = 0, ox = 0, oy = 0, al = 1, bri = 0, tin = [1, 1, 1], esp = 1, plano = false, lejos = null, onda = 0, vuelta = 0, viento = 0, emis = BRILLA.has(n) ? 1 : /^(ella|con)-/.test(n) ? 0.4 : 0 } = {}) {
  if (al < 0.01) return; const u = DIBUJO.u, d = z - s.camara.z; al *= su(97, 84, d) * su(0.7, 1.7, d); if (al < 0.01) return;
  if (VOL[n] && !plano && d < CERCA_VOL) { volumen(VOLUMEN, DIBUJO, camaraEn, n, [x, y, z], w, h, px, py, { rot, ox, oy, esp, al, bri, tin, lejos: lejos ?? su(24, 92, d) * 0.75, emis, vuelta: vuelta * su(CERCA_VOL, 22, d), viento, sol: su(CERCA_VOL, 22, d) }); return; }
  gl.uniform3f(u('pos'), x, y, z); gl.uniform4f(u('dim'), w, h, px, py); gl.uniform4f(u('giro'), rot, ox, oy, esp); gl.uniform1f(u('plano'), plano ? 1 : 0); gl.uniform1f(u('onda'), onda); gl.uniform4f(u('tin'), ...tin, al); gl.uniform3f(u('luz'), bri, lejos ?? su(24, 92, d) * 0.75, emis);
  gl.bindTexture(gl.TEXTURE_2D, T[n].t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
const sombra = (x, z, r, al = 1) => pinta('sombra', x, 0, z, r * 1.1, { w: r * 2, px: 0.5, py: 0.5, plano: true, al });
const TUNELES = []; for (let z = TUNEL[0]; z <= TUNEL[1]; z += 2) TUNELES.push({ t: 'tunel', z });
const PINTA = {
  tunel: (o) => pinta('arco', 0, -0.1, o.z, 5, { w: 5.7, esp: o.z % 4 ? 1 : -1, bri: -0.05 }),
  estrella: (o) => { if (o.ya) return; const al = o.alto ? atras(o.z) : 1; if (al < 0.01) return; sombra(o.x, o.z, 0.2, 0.6 * al); pinta('estrella', o.x, o.y + 0.07 * sin(s.A * 3 + o.z), o.z, 0.5, { w: 0.5 * T.estrella.a * (0.75 + 0.25 * cos(s.A * 2.4 + o.z)), al, bri: 0.08 + 0.08 * sin(s.A * 5) }); },
  // lo que hay que saltar: siempre de lado a lado del camino
  tronco: ({ id, z }) => { pinta('sombra', 0, 0, z - 0.05, 0.75, { w: 4.8, py: 0.5, plano: true }); if (id === 'tronco') { pinta('c-piedra', -1.55, -0.05, z, 0.5); pinta('c-piedra', 1.5, -0.05, z + 0.05, 0.56, { esp: -1 }); pinta('tronco', 0, -0.06, z - 0.05, 1.08); } else for (const l of [-1, 1]) pinta(id, l * 0.92, -0.05, z, id === 'tiestos' ? 0.98 : 0.86, { esp: l }); },
  // la seta trampolín: se aplasta y la lanza hacia arriba
  seta: (o) => { const t = s.A - o.toca, k = t < 1.2 ? cos(t * 13) * (1 - t / 1.2) * 0.42 : 0.03 * sin(s.A * 2.5 + o.z), h = 0.85 * (1 - k); sombra(o.x, o.z, 0.5); pinta('seta', o.x, -0.03, o.z, h, { w: 0.85 * T.seta.a * (1 + k * 0.7), bri: t < 0.4 ? 0.2 : 0 }); if (o.z - s.camara.z < 26) tocables.push([o.x, 0.5, o.z, 0.5, () => { o.toca = s.A; son.brinco(); }]); },
  charco: (o) => pinta('charco', o.x, 0, o.z, 1.45, { w: 1.8, py: 0.5, plano: true, bri: 0.04 * sin(s.A * 2) }),
  bicho: (o) => { const t = s.A - o.toca, huye = o.huye ? s.A - o.huye : 0, x = o.x + Math.sign(o.x) * huye * 2.4, y = t < 0.9 ? abs(sin(t * 7)) * 0.4 : huye ? abs(sin(huye * 9)) * 0.35 : 0; if (huye > 2.2) return; sombra(x, o.z, 0.34); pinta(o.id, x, y, o.z, 0.74 * (1 + 0.02 * sin(s.A * 3)), { esp: (o.x > 0 ? 1 : -1) * (o.id === 'erizo' ? -1 : 1) * (huye ? -1 : 1) }); if (!huye && s.fase === 'paseo') tocables.push([x, 0.35, o.z, 0.55, () => { o.toca = s.A; son.brinco(); chispas(x, 0.6, o.z, 8, { c: [1, 0.75, 0.45] }); }]); },
  // el topo: sale de la tierra al acercarse ella; si lo toca, se mete y sale con el casco puesto
  topo: (o) => { if (o.sale < 0) return; const t = s.A - o.toca, u = s.A - o.sale, casco = o.veces > 0 && t > 0.35, k = o.veces && t < 0.7 ? abs(cos(t / 0.7 * PI)) : su(0, 0.35, u), h = (casco ? 0.98 : 0.8) * max(0.06, k); pinta(casco ? 'topo-casco' : 'topo', o.x, -0.1, o.z, h, { w: (casco ? 0.98 * T['topo-casco'].a : 0.8 * T.topo.a), esp: o.x > 0 ? -1 : 1, rot: casco ? 0.05 * sin(s.A * 7) * su(2.5, 0.7, t) : 0 });
    if (s.fase === 'paseo') tocables.push([o.x, 0.4, o.z, 0.65, () => { if (s.A - o.toca < 0.8) return; o.toca = s.A; son.brinco(); if (!o.veces++) { chispas(o.x, 0.8, o.z, 20); suma(3); son.brillo(); if (!s.topo) { s.topo = 1; di('topo'); } } }]); },
  // el conejito secreto: asoma por encima de una mata; si lo toca, se va con ella
  secreto: (o) => { if (s.amigo > 0 && s.amigoDe !== o) { pinta('hortensias', o.x, -0.04, o.z, 1.2); return; } if (!(s.amigo > 0)) { const v = 0.5 + 0.5 * sin(s.A * 1.5); pinta('con-asoma', o.x, 0.42 + 0.42 * su(0.2, 0.75, v), o.z, 0.78, { rot: 0.04 * sin(s.A * 5), esp: o.x > 0 ? -1 : 1 }); if (s.fase === 'paseo' && o.z - s.camara.z < 26) tocables.push([o.x, 0.95, o.z, 0.75, () => { s.amigo = s.A; s.amigoDe = o; s.ax = o.x; s.az = o.z; son.fanfarria(); chispas(o.x, 1.1, o.z, 24, { c: [0.55, 0.75, 1] }); suma(5); di('conejito'); }]); } pinta('hortensias', o.x, -0.04, o.z - 0.05, 1.2); },
  // Tizón, el cuervo de Penumbra: espía desde una farola; si lo toca, se cae del susto y suelta una estrella
  tizon: (o) => { const { A } = s, t = A - o.toca, h = A - o.huye, ala = 'tizon-v' + (1 + floor(A * 11) % 6); if (o.huye > 0 && h > 2.6) return; // las alas: seis momentos del mismo aleteo
    if (o.huye > 0) { const k = h / 2.6, y0 = o.toca > 0 ? 0.1 : o.y; pinta(ala, o.x + (o.toca > 0 ? -0.9 : 0) + k * k * 4, y0 + k * 6, o.z + k * 9, 1.25, { py: 0.46, rot: 0.25 }); return; }
    if (t < 9) { const k = su(0, 0.75, t) ** 1.5, x = o.x - 0.9 * k, y = mez(o.y, 0, k) + (t > 0.75 ? abs(sin((t - 0.75) * 8)) * 0.25 * max(0, 1.6 - t) : 0); sombra(x, o.z, 0.35 * k); pinta(t < 0.75 ? 'tizon-s3' : 'tizon', x, y, o.z, 0.8, { py: t < 0.75 ? 0.5 : 0, rot: t < 0.75 ? -t * 9 : 0.16 * sin(A * 6) }); if (t > 0.9) for (let i = 0; i < 3; i++) pinta('chispa', x - 0.2 + 0.32 * cos(A * 4 + i * 2.1), y + 0.85 + 0.07 * sin(A * 4 + i * 2.1), o.z - 0.05, 0.2, { py: 0.5, tin: [1, 0.85, 0.3] }); return; }
    const b = (A * 0.45) % 1; pinta(A % 5 > 3.2 ? 'tizon-ladea' : 'tizon', o.x, o.y + (b < 0.12 ? sin(b / 0.12 * PI) * 0.1 : 0), o.z, 0.8, { rot: 0.07 * sin(A * 1.3) });
    if (s.fase === 'paseo' && o.z - s.camara.z < 26) tocables.push([o.x, o.y + 0.4, o.z, 0.75, () => { o.toca = A; son.craa(); chispas(o.x, o.y + 0.4, o.z, 14, { c: [0.35, 0.3, 0.5] }); parte({ tex: 'estrella', x: o.x - 0.3, y: o.y, z: o.z - 0.1, vx: -0.6, vy: 2.4, g: 5, vida: 1.3, tam: 0.6, c: [1, 1, 1], rot: 0 }); setTimeout(() => { if (s.cosas.includes(o)) { suma(3); son.brillo(); } }, 700 / PRISA); di('tizon'); }]); },
  mariposa: (o) => { const t = s.A - o.toca, x = o.x + 0.35 * sin(s.A * 0.9 + o.f), y = 1.5 + 0.25 * sin(s.A * 1.7 + o.f) + (t < 1.4 ? sin(t / 1.4 * PI) * 0.8 : 0); pinta(o.id, x, y, o.z, 0.34, { w: 0.42 * (0.35 + 0.65 * abs(sin(s.A * 9 + o.f))), py: 0.5, rot: 0.25 * sin(s.A + o.f) }); tocables.push([x, y, o.z, 0.5, () => { o.toca = s.A; son.brillo(); chispas(x, y, o.z, 12, { c: [0.5, 0.75, 1] }); }]); },
  arco: ({ m }) => pinta('arco', 0, -0.1, m.z + 0.35, 5.5, { w: 5.5, bri: m.abre > 0 && s.A > m.abre ? 0.12 * sin(min(1, s.A - m.abre) * PI) : 0 }),
  macizo: ({ m }) => { const ab = m.abre > 0 ? su(0, 1.1, s.A - m.abre) : 0, activo = m === s.activo; m.flores.forEach((f, i) => {
    const l = f.va < 0 ? -1 : 1, t = s.A - f.canta, canta = t < 0.62 || (ab > 0 && s.A - m.abre < 4), k = t < 0.62 ? sin(t / 0.62 * PI) : 0, n = s.A - f.no, q = s.A - f.cambia, salta = q < 0.8 ? sin(q / 0.8 * PI) * 0.45 : 0, x = f.x + l * ab * (3.2 - abs(f.va) * 0.55), z = m.z + (salta ? (i % 2 ? -0.15 : 0.1) : 0), r = 0.03 * sin(s.A * 1.6 + i * 1.7) + (n < 0.6 ? 0.16 * sin(n * 21) * (1 - n / 0.6) : 0), h = 2.3 * (1 + 0.1 * k + (f.pista ? 0.05 * abs(sin(s.A * 4)) : 0));
    sombra(x, z, 0.4, 0.8); if (k > 0 || f.pista) pinta('punto', x, salta + h * 0.76, z, 1.9, { py: 0.5, al: 0.75 * max(k, f.pista ? 0.5 : 0), tin: [1, 0.96, 0.6] }); pinta(canta ? `${f.id}-c` : f.id, x, salta - 0.06, z, h, { rot: r, bri: 0.14 * k }); if (activo && s.fase === 'canta') tocables.push([x, 1.72, z, 0.66, () => s.tocaFlor?.(i)]); }); },
  // el cartel del cruce: dos flechas con dibujos para contar o comparar
  cartel: ({ i, z }) => { const c = s.cartel[i]; sombra(0, z, 0.4); pinta('poste', 0, -0.05, z, 2.9); if (!c) { for (const l of [-1, 1]) pinta(l < 0 ? 'flecha-i' : 'flecha-d', l * -0.02, l < 0 ? 2.02 : 2.12, z - 0.02, 1.36, { px: l < 0 ? 1 : 0, py: 0.5 }); return; }
    for (const l of [-1, 1]) { const f = c[l], n = s.A - f.no, si = f.si > 0 ? sin(min(1, (s.A - f.si) / 0.7) * PI) : 0, y = l < 0 ? 2.02 : 2.12, r = n < 0.6 ? 0.1 * sin(n * 21) * (1 - n / 0.6) : 0, luz = f.pista ? 0.12 + 0.12 * sin(s.A * 5) : 0; pinta(l < 0 ? 'flecha-i' : 'flecha-d', l * -0.02, y, z - 0.02, 1.36 * (1 + 0.1 * si), { px: l < 0 ? 1 : 0, py: 0.5, rot: r, bri: luz + 0.2 * si });
      const pocos = c.fila, g = pocos ? (f.que.length > 3 ? 0.46 : 0.6) : 0.5, col = pocos ? f.que.length : Math.ceil(f.que.length / 2); f.que.forEach((id, j) => { const fila = j < col ? 0 : 1, enFila = fila ? f.que.length - col : col, x = (j - fila * col - (enFila - 1) / 2) * g, u = s.pop && s.pop.l === l && s.pop.i === j ? sin(min(1, (s.A - s.pop.t) / 0.7) * PI) : 0; pinta(id, 0, y, z - 0.05, (pocos ? min(0.6, g) : 0.42) * (1 + 0.7 * u), { ox: l * 0.98 + x, oy: (!pocos ? (fila ? -0.25 : 0.21) : 0) + l * x * 0.05, py: 0.5, rot: r, bri: 0.15 * u }); });
      if (s.fase === 'elige' && s.cual === i) tocables.push([l * 1.05, y, z, 1.05, () => s.tocaFlecha?.(l)]); } },
  // el escondite: el animal sube por detrás de su mata y se vuelve a esconder
  sitio: ({ e, z }) => { const t = s.A - e.toca, r = t < 0.7 ? 0.07 * sin(t * 22) * (1 - t / 0.7) : e.pista ? 0.03 * sin(s.A * 9) : 0, miedo = s.asustados > 0 && e.quien ? 0.025 * sin(s.A * 42 + e.h * 9) : 0, aparta = e.x ? 0 : su(0, 2, s.A - s.libre) * (s.libre > 0) * 5.4, x = e.x - aparta; if (e.quien && e.p > 0.02) pinta(e.quien, x + miedo, mez(0.1, e.h * 0.66, e.p) + (e.visto && !miedo ? abs(sin(s.A * 5)) * 0.12 : 0), z + 0.12, 0.95, { al: su(0.02, 0.25, e.p) }); sombra(x, z, 0.8); pinta(e.id, x + miedo * 0.6, -0.04, z, e.h, { rot: r, bri: e.pista ? 0.08 + 0.08 * sin(s.A * 5) : 0 }); if (s.fase === 'busca') tocables.push([x, e.h * 0.55, z, 0.85, () => s.tocaSitio?.(e)]); },
  // el conejito amigo: va a su lado, de espaldas como ella
  amigo: () => { if (s.aguarda) { const { x, z } = s.aguarda, m = 0.012 * sin(s.A * 40); sombra(x, z, 0.4); pinta('con-asoma', x + m, 0, z, 0.86, { rot: 0.03 * sin(s.A * 2), lejos: 0 }); return; } const t = s.A - s.amigo, k = su(0, 1.1, t), ce = s.A - s.celebra, m = lim(s.vel / 3.2), x = mez(s.amigoDe.x, s.ax, k), z = s.z + 0.2, y = k < 1 ? sin(k * PI) * 1 : ce >= 0 && ce < 2.8 ? abs(sin(ce * 6)) * 0.35 : abs(sin(s.paso * 0.8)) * 0.22 * m + (s.vuelo ? 0 : s.y * 0.8), n = k < 1 || (ce >= 0 && ce < 2.8) ? 'con-salta' : m > 0.3 ? 'con-corre' : 'con-espalda'; sombra(x, z, 0.3, 0.8 - 0.4 * lim(y)); pinta(n, x, y, z, 0.86, { esp: n === 'con-corre' && floor(s.paso * 0.8 / PI) % 2 ? -1 : 1, rot: 0.03 * sin(s.A * 2), lejos: 0 }); },
  joya: () => { if (s.cogida) return; const t = s.A - s.joya.t, k = s.joya.t > 0 ? su(0, 0.9, t) : 0, y = mez(1.1, 2.55, k) + 0.08 * sin(s.A * 2.2), h = mez(0.8, 1.15, k); sombra(0, JOYA_Z, 0.4, 0.7); for (let i = 0; i < 2; i++) pinta('chispa', 0, y, JOYA_Z + 0.02, 2.4 + 0.3 * sin(s.A * 3 + i), { py: 0.5, rot: s.A * (i ? -0.5 : 0.4) + i, al: 0.3 + 0.35 * k, tin: [1, 0.93, 0.6] }); const [gx, gy, e] = pantalla(0, y, JOYA_Z), g = h * 0.5 * e * 2; gema(gx / W * 2 - 1, 1 - gy / HH * 2, g / W, g / HH, s.A * 1.3, COLOR_GEMA['joya-1']); usa(CUAD); },
};
// El castillo: de lejos va pegado al horizonte y crece poco a poco; al llegar a la joya ya está en su sitio, al final del camino. k = altura en metros.
const CAS = { k: 15.8, w: 1627 / 1655, base: 30 / 1655, puerta: [(847 - 155) / 1627, (1782 - 1754) / 1655, (1088 - 155) / 1627, (1782 - 1470) / 1655] };
// Las cinco joyas que lucen en el castillo (dónde y de qué color) y el orden en que se las lleva; la última se le cae
const JOYAS = [[0.283, 0.38, [0.5, 0.75, 1]], [0.176, 0.185, [0.5, 1, 0.6]], [0.499, 0.532, [1, 0.45, 0.7]], [0.824, 0.185, [1, 0.8, 0.3]], [0.716, 0.38, [1, 0.62, 0.25]]], ORDEN = [1, 3, 0, 4, 2];
let brillos = []; // luces que se pintan al final, por encima de lo oscuro: [dibujo, x, y, tamaño, color, opacidad]
/** Un dibujo pegado a la pantalla, de -1 a 1. */
function tapa(n, x0, y0, x1, y1, al = 1, tin = hora) { gl.uniform1f(PLANO.u('al'), al); gl.uniform3f(PLANO.u('tin'), ...tin); gl.bindTexture(gl.TEXTURE_2D, T[n].t); gl.uniform4f(PLANO.u('r'), x0, y0, x1, y1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
function castillo(ny, giro, a) {
  const [px, py, m] = pantalla(0, 0, PUERTA_Z), v = su(JOYA_Z - 46, JOYA_Z - 2, s.z), lh = mez(0.36, 0.72, su(0, JOYA_Z, s.z)) * min(1, a * 1.1), h = mez(mez(lh, CAS.k * m / HH * 2, v), min(s.alto, s.alto * 1.3 * a / CAS.w), s.cerca), w = h * CAS.w / a, x = mez(mez(-giro * fx * 0.9, px / W * 2 - 1, v), 0, min(1, s.cerca)), y = mez(ny - 0.03, 1 - 2 * py / HH - CAS.base * h, v);
  const { A } = s, X = (q) => x - w / 2 + w * q, Y = (q) => y + h * q, plano = (n, x0, y0, x1, y1, al, tin, z = 0) => { const q = 1 - z / 1400 * peso; tapa(n, X(x0) / q, ny + (Y(y0) - ny) / q, X(x1) / q, ny + (Y(y1) - ny) / q, al, tin); }, peso = CAS.k * CAS.w / max(6, min(PUERTA_Z - s.camara.z, 70)); brillos = []; // `z`: cuánto sobresale de la fachada (en puntos de la lámina)
  gl.useProgram(PLANO.p); gl.uniform4f(PLANO.u('z'), 0, 0, 1, 1);
  // la sombra de Penumbra crece por detrás del castillo; solo se le ven los ojos y la lamparita
  const g = h * 1.42 * (0.35 + 0.65 * s.sombrota), gw = g * T['pen-rie'].a / a, gx = 0.02 * sin(A * 1.2), gy = y + abs(sin(A * 6)) * 0.012, lx = gx - gw / 2 + gw * 0.42, ly = gy + g * 0.4;
  if (s.sombrota > 0) { tapa('pen-rie', gx - gw / 2, gy, gx + gw / 2, gy + g, 0.86 * lim(s.sombrota * 3), [0.1, 0.07, 0.2]); }
  empiezaVol(); gl.useProgram(CASTILLO.p); gl.uniform4f(CASTILLO.u('r'), X(0), Y(0), X(1), Y(1)); gl.uniform3f(CASTILLO.u('v'), 0, ny, peso); gl.uniform3f(CASTILLO.u('tin'), ...hora.map((q) => q * mez(0.94, 1, max(v, s.cerca)))); gl.bindTexture(gl.TEXTURE_2D, T.castillo.t);
  gl.bindVertexArray(VOL.castillo.va); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.drawElements(gl.TRIANGLES, VOL.castillo.n, gl.UNSIGNED_SHORT, 0); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(null); usa(CUAD); gl.useProgram(PLANO.p);
  if (s.sombrota > 0) brillos.push(['punto', lx, ly, h * (0.3 + 0.02 * sin(A * 7)), [1, 0.75, 0.3], 0.75 * s.sombrota]);
  if (s.joyas > 0) ORDEN.forEach((i, orden) => { const [jx, jy, c] = JOYAS[i], t = A - (s.roba[i] ?? 1e9), cae = orden === 4, k = su(0, cae ? 0.7 : 0.9, t); let qx = X(jx), qy = Y(jy), al = 1; // cada joya vuela hasta la lamparita
    if (t > 0) { const meta = cae ? 0.45 : 1; qx = mez(qx, lx, k * meta) + 0.05 * sin(k * PI); qy = mez(qy, ly, k * meta) + 0.22 * sin(k * PI * meta); if (cae && t > 0.7) { const q = t - 0.7; qx += q * 0.16; qy -= q * q * 0.75; al = su(-0.72, -0.45, qy); } else if (!cae) al = 1 - su(0.8, 1, k); }
    const z = h * (0.13 + 0.015 * sin(A * 4 + i)); if (al > 0.01) brillos.push(['punto', qx, qy, z * 1.5, c, 0.7 * al * s.joyas], ['chispa', qx, qy, z * 1.9, [1, 1, 0.92], 0.45 * al * s.joyas], ['gema', qx, qy, z * 0.42, COLOR_GEMA[`joya-${[3, 5, 1, 4, 2][i]}`], al * s.joyas, A * 1.4 + i]); });
  // Penumbra se asoma al balcón, detrás de la hoja
  if (s.asoma > 0) { const p = h * 0.165, pw = p * T[s.pose].a / a, bx = 0.5 + 0.002 * sin(A * 9), by = 0.272 - (1 - s.asoma) * 0.165 * 0.75, pq = pw / w / 2, luz = 0.85 + 0.1 * sin(A * 8); const hondo = (z) => { const q = (1 - z / 1400) / 2; gl.depthRange(q, q); }; gl.enable(gl.DEPTH_TEST); hondo(-80); plano('puerta-luz', 0.4585, 0.3, 0.5405, 0.4175, s.asoma, [luz, luz, luz], -90); hondo(15); plano(s.pose, bx - pq, by, bx + pq, by + 0.165, su(0.1, 0.5, s.asoma), hora, 15); gl.depthRange(0, 1); gl.disable(gl.DEPTH_TEST); } // detrás de la hoja del balcón
  if (s.puerta > 0) { const [x0, y0, x1, y1] = CAS.puerta, k = su(0, 1.7, s.A - s.puerta), ancho = cos(k * 1.28); plano('puerta-luz', x0, y0, x1, y1, 1, [0.5, 0.42, 0.78]); plano('puerta', x0, y0, x0 + (x1 - x0) * ancho, y1, 1); }
}
function cuadro() {
  const { A } = s; gl.viewport(0, 0, lienzo.width, lienzo.height); tocables = []; if (s.cine?.cuarto) { encuadra(s.cine); s.cine.cuarto(s.cine); return; } // el cielo
  ponHora(su(JOYA_Z + 1, PUERTA_Z - 9, s.z));
  usa(CUAD);
  // cielo y castillo, pegados al horizonte
  const c = s.camara, [, hy] = pantalla(0, 0, c.z + 88), ny = 1 - 2 * hy / HH, giro = dC(c.z) * 0.55, a = W / HH, alto = max(1.02 - ny, 0.5, 1.64 * a / T.cielo.a) + 0.08, ancho = alto * HH / 2 * T.cielo.a / W;
  gl.useProgram(PLANO.p); gl.uniform1f(PLANO.u('al'), 1); gl.uniform3f(PLANO.u('tin'), ...hora); gl.bindTexture(gl.TEXTURE_2D, T.cielo.t); gl.uniform4f(PLANO.u('r'), -1, ny - 0.08, 1, ny - 0.08 + alto); gl.uniform4f(PLANO.u('z'), 0.5 - 0.5 / ancho + giro * 0.25, 0, 0.5 + 0.5 / ancho + giro * 0.25, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  if (tarde > 0.5) { gl.uniform4f(PLANO.u('z'), 0, 0, 1, 1); for (let i = 0; i < 34; i++) { const [x, y, q] = suelta(i), X = ((x / 500 + giro) % 2 + 2) % 2 - 1, Y = mez(ny + 0.1, 1.02, 1 - y / 500), t = q * 0.0042 * (1 + 0.25 * sin(s.A * 2 + i)); tapa('chispa', X - t / a, Y - t, X + t / a, Y + t, su(0.55, 1, tarde) * 0.9, [1, 0.96, 0.8]); } const X = -0.62, Y = ny + 0.44, k = su(0.6, 1, tarde), t = 0.0085; for (const [m, al, c] of [[7, 0.3, [1, 0.66, 0.24]], [2.4, 0.75, [1, 0.76, 0.34]], [1, 1, [1, 0.95, 0.75]]]) tapa('punto', X - t * m / a, Y - t * m, X + t * m / a, Y + t * m, al * k, c); } // las primeras estrellas
  pon(SUELO); gl.bindTexture(gl.TEXTURE_2D, T.suelo.t); usa(MALLA); gl.drawArrays(gl.TRIANGLES, 0, tri.length / 2);
  usa(CUAD); pon(DIBUJO); for (const o of DECO.filter((q) => q.z > PUERTA_Z - 1 && q.z < c.z + 97).sort((p, q) => q.z - p.z)) deco(o); // lo de detrás del castillo, antes que él
  castillo(ny, giro, a);
  usa(CUAD); pon(DIBUJO); empiezaVol();
  const ve = (o) => o.z > c.z + 0.7 && o.z < c.z + 97, lista = DECO.filter((o) => ve(o) && o.z <= PUERTA_Z - 1);
  for (const o of s.cosas) if (ve(o)) lista.push(o);
  for (const o of [{ t: 'joya', z: JOYA_Z }, ...TUNELES, ...s.mac.map((m) => ({ t: 'macizo', z: m.z, m })), ...s.mac.map((m) => ({ t: 'arco', z: m.z + 0.35, m })), ...CRUCES.map((q, i) => ({ t: 'cartel', z: q + 6, i })), ...s.esconde.map((e) => ({ t: 'sitio', z: ESCONDITE + (e.x ? 0 : su(0, 2, s.A - s.libre) * (s.libre > 0) * 2.5), e }))]) if (ve(o)) lista.push(o);
  lista.push({ t: 'ella', z: s.z }); if (s.vuelo?.r > 0.01) lista.push({ t: 'pompa', z: s.vuelo.z - 0.02 }); for (const b of s.pompitas || []) if (ve(b)) lista.push({ t: 'pompita', z: b.z, b }); if (s.amigo > 0) lista.push({ t: 'amigo', z: s.aguarda?.z ?? s.z + 0.2 }); lista.sort((p, q) => (q.t === 'charco') - (p.t === 'charco') || q.z - p.z);
  for (const o of lista) { if (o.t === 'ella') { if (s.vuelo?.dentro) flota(); else { princesa(); florida(); petaloEnElPelo(); } } else if (o.t) PINTA[o.t](o); else deco(o); }
  if (s.fase === 'vuela') tocables = []; // volando, el dedo solo lleva la pompa
  for (const p of s.parts) { const k = p.t / p.vida; pinta(p.tex, p.x, p.y, p.z, p.tam * (1 - 0.5 * k), { py: 0.5, al: 1 - k * k, tin: p.c, rot: p.rot, lejos: 0, emis: p.tex === 'punto' ? 0 : 1 }); }
  if (!s.cine && s.osc < 0.01) return; // lo que sigue, solo en las escenas de película
  gl.useProgram(PLANO.p); gl.uniform4f(PLANO.u('z'), 0, 0, 1, 1); if (s.osc > 0.01) tapa('liso', -1, -1, 1, 1, s.osc, [0.05, 0.05, 0.17]);
  for (const [n, x, y, t, col, al, gi] of brillos) if (n === 'gema') { gema(x, y, t / a, t, gi, col, al); usa(CUAD); } else tapa(n, x - t / 2 / a, y - t / 2, x + t / 2 / a, y + t / 2, al, col);
  const q = (A - s.cruza) / 1.7; if (q > 0 && q < 1) { const n = 'tizon-v' + (1 + floor(A * 11) % 6), al = 0.95, an = al * T[n].a / a, x = mez(-1.6, 1.6, q), y = 0.05 + 0.25 * sin(q * 3); tapa(n, x - an / 2, y - al / 2, x + an / 2, y + al / 2, 1, [0.55, 0.52, 0.75]); } // Tizón cruza muy cerca de la cámara
}

// --- Cada fotograma
/** Suma estrellas al contador, con su saltito. */
const suma = (n) => { s.n += n; alSumar(n); $('cuenta').textContent = s.n; $('estrellas').animate?.([{ scale: 1.25 }, { scale: 1 }], 220); };
const dentro = () => s.z > TUNEL[0] - 2 && s.z < TUNEL[1] + 0.5;
function avanza(dt) {
  s.A += dt; const { A } = s; if (s.cine?.cuarto) { s.alAvanzar?.(dt); mueveCine(s.cine, dt); return; } mueveEstrellas(dt); recuerda(dt, s.fase === 'paseo' && s.vel < 0.1);
  if (s.tw.length) { for (const p of s.tw) { p.t += dt; const k = lim(p.t / p.dura), e = k * k * (3 - 2 * k); for (const q in p.d) s[q] = mez(p.de[q], p.d[q], e); } s.tw = s.tw.filter((p) => p.t < p.dura); }
  const tope = s.fase === 'paseo' || s.fase === 'entra' ? s.tope : s.z, quiere = s.fase === 'entra' || s.fase === 'paseo' && (modo === 'sola' || dedo || s.guia) && A - s.giro > 0.8;
  s.vel = mez(s.vel, quiere ? 4.3 * lim((tope - s.z) / 1.6, 0.12) : 0, 1 - exp(-dt * (quiere ? 5 : 9)));
  if (A - s.giro < 0.75) s.vel = max(s.vel, 2.2);
  const antes = s.paso; s.z = min(tope, s.z + s.vel * dt); s.paso += dt * s.vel * 2.55; if (s.y <= 0.02 && s.vel > 0.6 && Math.floor(antes / PI) !== Math.floor(s.paso / PI)) { son.paso(); if (random() < 0.7) parte({ tex: 'punto', x: s.x + (random() - 0.5) * 0.3, y: 0.05, z: s.z - 0.2, vy: 0.35, vida: 0.5, tam: 0.28, c: [0.88, 0.8, 0.64] }); }
  burbujea(dt); const vuela = s.vuelo && s.vuelo.que !== 'fin' && (s.vuelo.dentro || s.vuelo.que === 'cae'); if (s.vuelo) mueveVuelo(dt); if (!vuela) haciaLado(dt, s.fase === 'paseo' ? 5 * lim(s.vel / 2) : 4);
  if (!vuela && (s.y > 0 || s.vy > 0)) { s.vy -= 11.5 * dt; s.y = max(0, s.y + s.vy * dt); if (s.y === 0) { s.vy = 0; son.cae(); chispas(s.x, 0.05, s.z, 5, { tex: 'punto', c: [0.88, 0.8, 0.64], g: 1, tam: 0.2 }); } }
  s.moja = max(0, s.moja - dt); if (s.vel > 0.1 || s.fase !== 'paseo' || A - s.ultimo > 14) s.ultimo = A;
  // hasta dónde puede ir a los lados: en un cruce, por la rama que ha elegido
  if (s.fase === 'paseo') { const b = s.rama * B(s.z), a = dentro() ? 0.8 : mez(1.65, 1.1, B(s.z) / ANCHO); s.meta = lim(s.quiso + (s.rama && abs(s.quiso - b) > 2.2 ? b - s.quiso : 0), b - a, b + a); if (s.rama && s.z > CRUCES[s.cual] + 24) { s.rama = 0; s.quiso = s.x; } } else s.quiso = s.meta;
  const ladoA = s.x - s.rama * B(s.z) > 0.3 ? -1 : s.x - s.rama * B(s.z) < -0.3 ? 1 : s.ladoA || 1; s.ladoA = ladoA; if (s.amigo > 0) s.ax += (s.x + ladoA * 0.95 - s.ax) * (1 - exp(-dt * 3));
  for (const m of s.mac) for (const f of m.flores) f.x += (f.va - f.x) * (1 - exp(-dt * 3)); for (const e of s.esconde) e.p += (e.sube - e.p) * (1 - exp(-dt * 6));
  if (dentro()) { if (random() < dt * 9) parte({ tex: 'punto', x: (random() - 0.5) * 3, y: 3.6, z: s.z + random() * 6 - 1, vx: (random() - 0.5) * 0.5, vy: -0.7, vida: 3, tam: 0.1, c: [1, 0.68, 0.8] }); } // pétalos del túnel
  let pista = false;
  for (const o of s.cosas) {
    const d = o.z - s.z;
    if (o.t === 'estrella' && !o.alto && !o.ya && !o.iman && abs(d) < 0.5 && abs(o.x - s.x) < 0.75 && abs(o.y - s.y - 0.55) < 0.75) { o.ya = 1; suma(1); son.estrella(s.n); chispas(o.x, o.y + 0.2, o.z, 9); }
    if (o.t === 'tronco' && !o.ya) { if (d > 0 && d < 6.5) { pista = true; if (!s.avisada && d < 5.5) { s.avisada = true; di('salta'); } } if (d < 0.35 && d > -0.6) { o.ya = 1; if (s.y < 0.3) { s.giro = A; son.tropiezo(); chispas(s.x, 0.7, s.z, 12); } } }
    if (o.t === 'seta' && abs(d) < 0.45 && abs(o.x - s.x) < 0.8 && s.y < 0.7 && s.vy <= 0 && A - o.toca > 0.6) { o.toca = A; s.y = 0.55; s.vy = 6.6; son.salta(); son.brillo(); chispas(o.x, 0.8, o.z, 16, { c: [1, 0.6, 0.75] }); }
    if (o.t === 'charco' && !o.ya && abs(d) < 0.45) { if (abs(o.x - s.x) < 0.85 && s.y < 0.1) { o.ya = 1; s.moja = 1; son.chof(); chispas(s.x, 0.1, s.z, 22, { tex: 'punto', c: [0.62, 0.83, 0.97], tam: 0.17, g: 7, vy: 3 + random() }); s.vy = 1.6; } }
    if (o.t === 'bicho' && !o.huye && d < 1.2 && d > -2) { o.huye = A; son.brinco(); }
    if (o.t === 'tizon' && !(o.huye > 0)) { if (!o.avisa && d < 15) { o.avisa = 1; son.craa(); } if (o.toca > 0 ? A - o.toca > 2.8 : d < 1.6) { o.huye = A; son.aletea(); son.craa(); } }
    if (o.t === 'topo' && o.sale < 0 && d < 11 && d > 0) { o.sale = A; chispas(o.x, 0.2, o.z, 14, { tex: 'punto', c: [0.6, 0.45, 0.3], tam: 0.16, g: 5 }); suena('plof', 0.6); }
  }
  $('salta').classList.toggle('late', pista && s.y === 0); $('salta').hidden = s.fase !== 'paseo';
  for (const p of s.parts) { p.t += dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } s.parts = s.parts.filter((p) => p.t < p.vida);
  // la cámara: detrás de ella, o mirando lo que corta el paso
  s.focoX = C(s.focoZ + 5) - C(s.focoZ) - dC(s.focoZ) * 5; const f = s.foco = mez(s.foco, s.focoA, 1 - exp(-dt * 2.6)), k = s.cam, corre = lim(s.vel / 4.3);
  k.d = mez(k.d, 5.3 + 0.5 * corre, 1 - exp(-dt * 2)); k.x = mez(k.x, s.x * 0.6, 1 - exp(-dt * 3));
  const al = s.vuelo?.cam || 0; // volando, la cámara sube con ella y se aleja un poco
  s.camara = { x: mez(k.x, s.focoX || 0, f), y: mez(k.y + s.y * mez(0.15, 0.62, al), s.focoY ?? 1.9, f), z: mez(s.z - k.d - 1.3 * al, s.focoZ, f), p: mez(k.p + 0.03 * al, s.focoP ?? 0.06, f) };
}

// --- Escenas de película: bandas negras, cámara que se mueve y ⏭ para pasarlas
const FUERA = {}, mueve = (d, t) => { s.tw = s.tw.filter((p) => !Object.keys(d).some((k) => k in p.d)); s.tw.push({ d, de: Object.fromEntries(Object.keys(d).map((k) => [k, s[k]])), t: 0, dura: QUIETO ? 0.01 : t }); };
async function pelicula(v, guion) {
  const f = s.cine = {}, sigo = () => sigue(v) && s.cine === f, ok = () => { if (!sigo()) throw FUERA; }; s.fase = 'cine'; document.body.classList.add('cine'); $('pasa').hidden = false; $('mandos').hidden = true;
  $('pasa').onclick = () => { if (s.cine === f) { s.cine = null; hablando?.(); calla(); } };
  try { await guion(async (t) => { const fin = s.A + t; await hasta(() => s.A >= fin || !sigo(), v); ok(); }, async (n) => { await di(n); ok(); }); } catch (e) { if (e !== FUERA) throw e; }
  if (!sigue(v)) return; s.cine = null; s.tw = []; Object.assign(s, { cerca: 0, osc: 0, sombrota: 0, joyas: 0, asoma: 0, cruza: -9, focoA: 0 }); document.body.classList.remove('cine'); $('pasa').hidden = true; $('mandos').hidden = false;
}
const desdeLoAlto = (z) => { s.focoZ = z; s.focoY = 9; s.focoP = -0.1; s.focoA = 1; }; // por encima de los árboles, con el castillo al fondo
/** 1. Penumbra roba las joyas del castillo y una se le cae en el jardín. */
const elRobo = async (e, habla) => {
  await e(1.1); son.brillo(); await e(1.2); son.trueno(); mueve({ osc: 0.6 }, 1.1); mueve({ sombrota: 1 }, 1.5); await e(1.1); const risa = habla('pen-risa'); risa.catch(() => {});
  for (const [n, i] of ORDEN.entries()) { await e(0.42); s.roba[i] = s.A; son.apaga(n); } await risa; await e(0.6);
  mueve({ sombrota: 0 }, 0.9); await e(0.7); s.pose = 'pen-joyas'; mueve({ alto: 3.6, focoP: -0.42, osc: 0.3 }, 1.3); mueve({ asoma: 1 }, 0.8); await e(3); mueve({ asoma: 0 }, 0.6); mueve({ alto: 1, focoP: -0.1 }, 1); await e(0.6); s.cruza = s.A; son.craa(); son.aletea(); const dice = habla('robo'); dice.catch(() => {}); await e(2); mueve({ cerca: 0 }, 1.8); s.focoA = 0; s.susto = s.A + 0.7; await dice; mueve({ osc: 0 }, 1.8); await e(0.2); await habla('cayo'); await e(0.2);
};
/** 3. Tras el escondite, los animales tiemblan: hay alguien en el castillo. */
const elMiedo = async (e, habla) => {
  s.asustados = s.A; s.celebra = -9; s.susto = s.A + 0.4; for (const q of s.esconde) if (q.quien) q.sube = 0.8; son.trueno(); mueve({ osc: 0.25 }, 1); await habla('miedo'); for (const q of s.esconde) if (q.quien) q.sube = 0.45;
  s.pose = 'pen'; desdeLoAlto(ESCONDITE - 2); s.alto = 1.7; mueve({ cerca: 1 }, 2); await e(1.5); mueve({ osc: 0.42, asoma: 1 }, 0.9); await habla('pen-ji'); await e(0.5); mueve({ asoma: 0 }, 0.5); await e(0.6); mueve({ osc: 0, cerca: 0 }, 1.4); s.focoA = 0; await e(1.3);
};
/** 4. Ha cogido la joya: desde el balcón, Penumbra ve la luz. */
const elBalcon = async (e, habla) => {
  await e(0.3); s.pose = 'pen-susto'; mira(PUERTA_Z - 9, 6, 0, 0); mueve({ osc: 0.32 }, 1.2); await e(1.5); son.craa(); mueve({ asoma: 1 }, 0.35); await e(0.8); const dice = habla('pen-luz'); dice.catch(() => {}); await e(1.1); s.pose = 'pen-senala'; son.trueno(); await dice; await e(0.6);
  s.cruza = s.A; son.aletea(); mueve({ asoma: 0 }, 0.4); await e(0.9); mueve({ osc: 0 }, 1); s.focoA = 0; await e(1.1);
};
// --- La historia
async function llega(z, v) { s.tope = z; s.fase = 'paseo'; await hasta(() => s.z >= z - 0.15, v); s.guia = false; }
const mira = (z, y, x = 0, p = 0.06) => { s.meta = x; s.focoZ = z; s.focoY = y; s.focoP = p; s.focoA = 1; }; // x: dónde se pone ella, para no tapar nada
/** La melodía: repite lo que cantan las flores. Si cambian de sitio, tras cantar se mueven y hay que seguirlas con la vista. */
async function pruebaFlores(v, n, largos, cambian) {
  const m = s.mac[n]; s.activo = m; s.fase = 'flores'; mira(m.z - 6, 2.5, n ? -0.42 : 0, 0.13); await manda(cambian ? 'arco2' : 'arco'); if (!sigue(v)) return;
  let fallos = 0, dicho = false; const F = m.flores, luce = (q, c) => { F[q].canta = s.A; son.nota(q); chispas(F[q].x, 1.75, m.z - 0.1, c); };
  s.melodia = []; while (s.melodia.length < max(...largos)) { const q = floor(random() * F.length); if (q !== s.melodia.at(-1) && s.melodia.filter((x) => x === q).length < 2) s.melodia.push(q); }
  for (const largo of largos) {
    let i = 0, ult = 0, otra = true, seguidos = 0; const mel = s.melodia; s.largo = largo;
    const canta = async () => {
      s.fase = 'escucha'; await espera(0.4); for (const q of mel.slice(0, largo)) { if (!sigue(v)) return; luce(q, 6); await espera(cambian ? 0.95 : 0.74); }
      if (cambian && !seguidos) { if (!dicho) { dicho = true; await di('cambian'); if (!sigue(v)) return; } const [a, b] = baraja(F); [a.va, b.va] = [b.va, a.va]; a.cambia = b.cambia = s.A; son.brinco(); await espera(1.4); if (!sigue(v)) return; } // tras un fallo ya no se mueven
      s.fase = 'canta'; ult = s.A; i = 0; s.van = 0;
    };
    s.tocaFlor = (q) => { ult = s.A; F.forEach((f) => { f.pista = false; }); if (q === mel[i]) { luce(q, 9); i++; s.van = i; if (i < largo && seguidos >= 2) F[mel[i]].pista = true; } else { F[q].no = s.A; son.no(); fallos++; seguidos++; s.susto = s.A; otra = true; s.fase = 'escucha'; } };
    while (i < largo && sigue(v)) { if (otra) { if (seguidos) { await espera(0.5); await di('casi'); } otra = false; await canta(); if (seguidos >= 2) F[mel[0]].pista = true; } if (s.fase === 'canta' && s.A - ult > 8) { F[mel[i]].pista = true; ult = s.A; } await espera(0.05); }
    s.fase = 'escucha'; s.tocaFlor = null; if (!sigue(v)) return; await espera(0.7);
  }
  m.abre = s.A; son.fanfarria(); s.celebra = s.A; suma(5); for (const f of F) chispas(f.x, 1.7, m.z, 14); await di('abre'); await espera(0.4); s.focoA = 0; return fallos;
}
/** Un cruce: el cartel dice qué hay en cada camino, y la voz por cuál hay que ir. */
// Seis preguntas distintas; en cada partida salen tres, las que hace más tiempo que no ve. Cada una devuelve lo que lleva el cartel bueno (`si`) y el otro (`no`), sus frases y cómo se explica.
const DE_CONTAR = ['c-mariquita', 'c-seta', 'c-margarita', 'c-pina'], veces = (n, id) => Array(n).fill(id), alAzar = (a, b) => a + floor(random() * (b - a + 1));
const PREGUNTAS = {
  cuenta: (E, i) => { const n = una('cruce-n', E.de([[2, 3, 4], [3, 4, 5, 6], [4, 5, 6]])), m = n + (n > 5 || random() < 0.5 ? -1 : 1), suya = i === 0 && n === 4 && random() < 0.7, id = suya ? 'c-mariquita' : baraja(DE_CONTAR)[0]; return { si: veces(n, id), no: veces(m, id), voces: suya ? ['cruce1'] : ['q-cuenta', `n${n}`], cuenta: true }; },
  mas: (E, i) => { const n = E.de([alAzar(4, 6), alAzar(4, 6), alAzar(5, 6)]), id = i === 1 ? 'c-seta' : baraja(DE_CONTAR)[0]; return { si: veces(n, id), no: veces(n - E.de([2, 1, 1]), id), voces: [i === 1 ? 'cruce2' : 'q-mas'], cuenta: true }; },
  menos: (E) => { const n = E.de([alAzar(4, 6), alAzar(4, 6), alAzar(5, 6)]), id = baraja(DE_CONTAR)[0]; return { si: veces(n - E.de([2, 1, 1]), id), no: veces(n, id), voces: ['q-menos'], cuenta: true }; },
  no: (E, i) => { const q = i === 2 && random() < 0.6 ? 'pina' : una('cruce-no', ['seta', 'mariquita']), otros = baraja(DE_CONTAR.filter((c) => c !== `c-${q}`)); return { si: otros.slice(0, 3), no: baraja([`c-${q}`, ...otros.slice(1, 3)]), voces: [q === 'pina' ? 'cruce3' : `q-no-${q}`], fila: 1, mal: `c-${q}`, explica: q === 'pina' ? 'pina' : 'q-aqui' }; },
  iguales: () => { const [a, b] = baraja(DE_CONTAR), k = alAzar(0, 2); return { si: veces(3, a), no: [0, 1, 2].map((x) => (x === k ? b : a)), voces: ['q-iguales'], fila: 1, mal: b, explica: 'q-aqui' }; },
  turnos: (E) => { const [a, b] = baraja(DE_CONTAR); return { si: [a, b, a, b], no: E.de([[a, a, a, b], [a, b, b, a], [a, b, b, a]]), voces: ['q-turnos'], fila: 1, explica: 'q-turnos2' }; },
};
async function pruebaCruce(v, i) {
  const l = random() < 0.5 ? -1 : 1, E = escala('cruces'), { si, no, voces, fila, cuenta, mal, explica } = PREGUNTAS[s.preguntas[i]](E, i), dice = () => cadena(voces, () => sigue(v) && s.cual === i && !elegido), lado = (que) => ({ que, no: -9, si: -9, pista: false }); s.cual = i; s.cartel[i] = { [l]: lado(si), [-l]: lado(no), fila }; s.bueno = l; let fallos = 0, ult = 0, elegido = 0, ayuda = false;
  s.fase = 'cartel'; mira(CRUCES[i] - 1, 2.15); mision = dice; quieta = repes = 0; await dice(); if (!sigue(v)) return; s.fase = 'elige'; ult = s.A;
  s.tocaFlecha = (q) => { const f = s.cartel[i][q]; ult = s.A; if (q === l) { f.si = s.A; f.pista = false; elegido = 1; s.fase = 'cartel'; } else { f.no = s.susto = s.A; son.no(); fallos++; ayuda = true; s.fase = 'cartel'; } };
  while (!elegido && sigue(v)) {
    if (ayuda || s.A - ult > 14) { // al primer fallo, la pregunta otra vez; al segundo, se explica contando
      const mucho = fallos >= 2 || !ayuda; ayuda = false; s.fase = 'cartel'; await espera(0.6);
      if (!mucho) { await di('casi2'); if (sigue(v)) await dice(); }
      else if (cuenta) { await di('cuenta'); for (let j = 0; j < si.length && sigue(v); j++) { s.pop = { l, i: j, t: s.A }; son.nota(j % 5); await di(`n${j + 1}`); await espera(0.25); } }
      else if (mal) { s.pop = { l: -l, i: no.indexOf(mal), t: s.A }; await di(explica); }
      else { di(explica); for (let j = 0; j < si.length && sigue(v); j++) { s.pop = { l, i: j, t: s.A }; son.nota((j % 2) * 3); await espera(0.75); } await hasta(() => !hablando, v); }
      if (mucho && sigue(v)) s.cartel[i][l].pista = true;
      s.pop = null; if (!sigue(v)) return; s.fase = 'elige'; ult = s.A;
    } await espera(0.05);
  }
  s.tocaFlecha = null; if (!sigue(v)) return; E.apunta(fallos); suma(3); son.brillo(); s.celebra = s.A; chispas(l, 2.1, CRUCES[i] + 6, 20); await di('bien'); await espera(1); s.focoA = 0; s.rama = l; s.quiso = l * ANCHO;
}
/** El escondite: se asoman, se esconden, y hay que acordarse de dónde está cada uno. Luego se cambian de sitio. */
async function pruebaEscondite(v) {
  s.fase = 'esconde'; mira(ESCONDITE - 9.3, 2.6, -0.66, 0.11); const E4 = baraja(['erizo', 'ardilla', 'rana', 'pajaro']); await manda('esconde'); if (!sigue(v)) return;
  for (const ronda of [0, 1]) {
    if (ronda) { await di('otravez'); if (!sigue(v)) return; }
    for (const e of s.esconde) { e.sube = 0; e.visto = false; } await espera(0.6); const donde = baraja(s.esconde); s.esconde.forEach((e) => { e.quien = null; }); E4.forEach((q, i) => { donde[i].quien = q; });
    for (const e of donde) if (e.quien) { e.sube = 1; son.brinco(); await espera(ronda ? 0.35 : 0.6); if (!sigue(v)) return; } await espera(ronda ? 1.8 : 2.4); for (const e of s.esconde) e.sube = 0; await espera(0.8); if (!sigue(v)) return;
    for (const quien of E4.slice(ronda * 2, ronda * 2 + 2)) {
      let fallos = 0, ya = false, ult = 0; const e0 = s.esconde.find((e) => e.quien === quien); s.busco = quien; s.fase = 'esconde'; await manda(quien); if (!sigue(v)) return; s.fase = 'busca'; ult = s.A;
      s.tocaSitio = (e) => { ult = s.A; e.toca = s.A; if (e === e0) { ya = true; e.pista = false; e.sube = 1; e.visto = true; s.fase = 'esconde'; son.brillo(); chispas(e.x, e.h, ESCONDITE - 0.1, 18); } else if (!e.visto) { son.no(); fallos++; s.susto = s.A; if (fallos >= 2) e0.pista = true; const v2 = v; if (e.quien) { e.sube = 0.75; setTimeout(() => { if (sigue(v2) && !e.visto) e.sube = 0; }, 700 / PRISA); } di('ahino'); } };
      while (!ya && sigue(v)) { if (s.A - ult > 9) { e0.pista = true; ult = s.A; di(quien); } if (e0.pista) e0.sube = 0.3 + 0.2 * sin(s.A * 3); await espera(0.05); }
      s.tocaSitio = null; if (!sigue(v)) return; e0.sube = 1; await di('visto'); await espera(0.5);
    }
  }
  for (const e of s.esconde) if (e.quien) { e.sube = 1; e.visto = true; } suma(5); son.fanfarria(); s.celebra = s.A; s.libre = s.A; for (const e of s.esconde) chispas(e.x, 1.4, ESCONDITE, 10); await di('todos'); await espera(1.2);
}
async function empieza(como, desde = 0) {
  abreAudio(); modo = como; const v = ++vivo; s = nuevo(); llenaBolsa(PRUEBAS[desde]?.bolsa); desde = PRUEBAS[desde]?.desde ?? desde; s.sinVara = !desde && !bolsa.vara; cinto(s.sinVara ? [] : ['varita']); s.z = DESDE[desde]; if (desde) s.mac[0].abre = 1e-3; if (desde > 4) s.mac[1].abre = 1e-3; if (desde < 4) preparaVuelo(); if (desde === 3) s.libre = 1e-3; s.camara = { x: 0, y: 2.55, z: s.z - 5.3, p: 0.17 }; empiezaMedida();
  $('luz').classList.remove('va'); $('velo').classList.remove('va'); $('pasa').hidden = true; document.body.classList.remove('cine'); $('portada').hidden = true; $('mandos').hidden = false; document.body.dataset.modo = como;
  if (!desde) { Object.assign(s, { foco: 1, cerca: 1, joyas: 1 }); desdeLoAlto(3); await pelicula(v, elRobo); if (!sigue(v)) return; }
  s.fase = 'saluda'; joyasQue(0); if (desde !== 3) manda(['mision', 'm1', 'm2', '', 'm3', 'm4'][desde]); await espera(0.6);
  const pasos = [
    async () => { await llega(FLORES[0] - 1.5, v); if (sigue(v)) await pruebaFlores(v, 0, [3, 4], false); if (sigue(v)) await daVarita(v); if (sigue(v)) manda('m1'); },
    async () => { s.preguntas = baraja(distintas('cruces', Object.keys(PREGUNTAS), 3)); for (let i = 0; i < 3 && sigue(v); i++) { await llega(CRUCES[i] + 2.5, v); if (sigue(v)) await pruebaCruce(v, i); } if (sigue(v)) manda('m2'); },
    async () => { await llega(ESCONDITE - 4.4, v); if (sigue(v)) await pruebaEscondite(v); if (sigue(v)) await pelicula(v, elMiedo); for (const e of s.esconde) if (e.quien && sigue(v)) e.sube = 0.45; },
    async () => { await elVuelo(v); if (sigue(v)) manda('m3'); },
    async () => { await llega(FLORES[1] - 1.5, v); if (sigue(v)) await pruebaFlores(v, 1, [3, 4], true); if (sigue(v)) manda('m4'); },
  ];
  for (const f of pasos.slice(desde)) { if (!sigue(v)) return; await f(); }
  if (!sigue(v)) return; await llega(JOYA_Z - 1.7, v); if (!sigue(v)) return;
  s.fase = 'joya'; mira(JOYA_Z - 6, 2.2); s.joya.t = s.celebra = s.A; suma(5); son.fanfarria(); for (let i = 0; i < 4; i++) setTimeout(() => sigue(v) && chispas((random() - 0.5) * 2, 1.8, JOYA_Z, 16), i * 350);
  await di('joya'); await espera(0.8); if (!sigue(v)) return;
  s.cogida = true; joyasQue(1); await pelicula(v, elBalcon); if (!sigue(v)) return; manda('m5'); await llega(PUERTA_Z - 6, v); if (!sigue(v)) return; s.fase = 'puerta'; await aLoAlto(v); if (!sigue(v)) return;
  // la puerta se abre, la cámara baja y entra detrás de ella
  s.fase = 'puerta'; mira(PUERTA_Z - 12.5, 2); await espera(0.9); if (!sigue(v)) return; s.puerta = s.A; son.fanfarria(); s.celebra = s.A; for (let i = 0; i < 3; i++) setTimeout(() => sigue(v) && chispas((random() - 0.5) * 2, 1.6, PUERTA_Z - 0.5, 16), i * 300);
  if (s.amigo > 0) { await espera(1); s.aguarda = { x: s.ax, z: s.z + 0.2 }; await di('fuera'); await espera(0.3); } else await espera(2.8);
  if (!sigue(v)) return; s.fase = 'entra'; s.tope = PUERTA_Z - 0.6; await espera(0.9); s.focoZ = PUERTA_Z - 5; s.focoY = 1.7; await espera(0.9); if (!sigue(v)) return; $('luz').classList.add('va'); await espera(1.5); if (!sigue(v)) return;
  $('fluidez').textContent = fluidez(); $('mandos').hidden = true; $('portada').hidden = false; s.fase = 'fin';
}

for (const b of document.querySelectorAll('[data-desde], [data-como]')) b.addEventListener('click', () => empieza(b.dataset.como || 'dedo', +(b.dataset.desde || 0)));

(async () => {
  await Promise.all([...Object.entries(DATOS.img).map(async ([n, u]) => { const i = new Image(); i.src = u; await i.decode(); textura(n, i, n === 'suelo' || n === 'cielo'); }), cargaVolumenes(DATOS.vol), ...Object.entries(PIEZAS).map(([n, [w, h, d]]) => deSvg(n, w, h, d))]);
  s.camara = { x: 0, y: 2.55, z: -5.3, p: 0.17 }; medidas(); programaVol(); calienta(); document.body.dataset.listo = '1'; requestAnimationFrame(bucle);
})().catch((e) => { $('fluidez').textContent = `No se ha podido abrir: ${e.message}`; });
window.paseo = { FLORES, CRUCES, ESCONDITE, B,  get s() { return s; }, prisa: (n) => { PRISA = n; }, empieza, pantalla, salta, destello, pideDestello, get bolsa() { return bolsa; }, toca: () => tocables, coge: (x) => { dedo = x; } };
