// Zona 2 del Reino: el Palacio de las Sombras. De momento, la escena de la puerta y la galería de los retratos (tramo 1).
// Prototipo suelto, como el Jardín: se monta con monta.mjs (zona «palacio»), detrás de comun.js y de palacio-dibujos.js.
const LARGO = 104, LADO = 3.4, TECHO = 5.2, PUERTA_Z = 110; // el pasillo, en metros: hasta dónde anda, media anchura, altura y la pared del final
const C = (z) => 4.6 * sin(z * 0.052) + 1.4 * sin(z * 0.11 + 1), dC = (z) => 4.6 * 0.052 * cos(z * 0.052) + 1.4 * 0.11 * cos(z * 0.11 + 1), H = () => 0;
const CURVA = `uniform vec4 cam;uniform vec4 vis;uniform vec2 cur;float C(float z){return 4.6*sin(z*.052)+1.4*sin(z*.11+1.);}
vec4 mira(vec3 p,vec2 o){float d=p.z-cam.z;vec3 v=vec3(p.x+C(p.z)-C(cam.z)-cur.x*d-cam.x+o.x,p.y-cam.y-.0001*d*d+o.y,d);float s=sin(cam.w),c=cos(cam.w);float z=v.z*c-v.y*s;return vec4(v.x*vis.x,(v.y*c+v.z*s)*vis.y,z*.01-.1,z);}`;
// La oscuridad se calcula al pintar cada cosa (nada de capas transparentes a pantalla completa): lo que hay de noche más hasta 5 luces redondas.
// Cada luz: dónde se ve (px), su radio (px), su fuerza y a qué profundidad está (−1: alumbra todo lo que pilla, como la Varita).
const LUZ = `uniform vec4 L[5];uniform vec3 K[5];uniform float LZ[5];uniform vec3 amb;
vec3 luz(float d){vec3 s=amb*mix(1.,.3,smoothstep(8.,42.,d));for(int i=0;i<5;i++){vec2 q=(gl_FragCoord.xy-L[i].xy)/L[i].z;float a=max(0.,1.-dot(q,q));a=a*a*(3.-2.*a);if(LZ[i]>0.){float e=(d-LZ[i])/6.;a*=max(0.,1.-e*e);}s+=K[i]*(a*L[i].w);}return min(s,vec3(1.3))*(1.-smoothstep(30.,60.,d));}`;
const MURO = prog(`precision highp float;attribute vec2 q;varying vec2 uv;varying float d,b;uniform float cual,sala;${CURVA}
void main(){d=q.y;b=q.x;float z=cam.z+q.y,h=(q.x+1.)*.5;vec3 p;if(cual<.5){p=vec3(q.x*${LADO}*sala,0.,z);uv=vec2(h,-z/(${(2 * LADO).toFixed(2)}*sala));}else if(cual<2.5){float l=cual<1.5?-1.:1.;p=vec3(l*${LADO}*sala,h*${TECHO}*sala,z);uv=vec2(z/(${TECHO}*sala),.997-.994*h);}else{p=vec3(q.x*${LADO}*sala,${TECHO}*sala,z);uv=vec2(h,z/(${(2 * LADO).toFixed(2)}*sala));}gl_Position=mira(p,vec2(0.));}`,
  `precision highp float;varying vec2 uv;varying float d,b;uniform sampler2D t;${LUZ}void main(){vec3 c=texture2D(t,uv).rgb*(1.-.45*b*b*b*b);gl_FragColor=vec4(c*luz(d),1.);}`);
const DIBUJO = prog(`precision highp float;attribute vec2 q;varying vec2 uv;varying float d;uniform vec3 pos;uniform vec4 dim;uniform vec4 giro;uniform float plano;uniform vec2 dir;${CURVA}
void main(){uv=vec2(giro.w<0.?1.-q.x:q.x,1.-q.y);vec2 o=(q-dim.zw)*dim.xy;float s=sin(giro.x),c=cos(giro.x);o=vec2(o.x*c-o.y*s,o.x*s+o.y*c)+giro.yz;gl_Position=plano>.5?mira(pos+vec3(o.x,.02,o.y),vec2(0.)):dir.x!=0.?mira(pos+vec3(o.x*dir.x,o.y,o.x*dir.y),vec2(0.)):mira(pos,o);d=gl_Position.w;}`,
`precision highp float;varying vec2 uv;varying float d;uniform sampler2D t;uniform vec4 tin;uniform vec2 brillo;uniform float onda;${LUZ}void main(){vec4 c=texture2D(t,vec2(uv.x+onda*uv.y*uv.y,uv.y));c.rgb*=tin.rgb*(1.+brillo.x)*mix(luz(d),vec3(1.),brillo.y);gl_FragColor=c*tin.a;}`);
// Las escenas de película van en la lámina, en unidades de 1000 × 667, con la y hacia abajo
const CINE = prog(`precision highp float;attribute vec2 q;varying vec2 uv;uniform vec4 dim;uniform vec4 giro;uniform vec2 pos;uniform vec4 enc;void main(){uv=vec2(giro.w<0.?1.-q.x:q.x,1.-q.y);vec2 o=(q-dim.zw)*dim.xy;float s=sin(giro.x),c=cos(giro.x);o=vec2(o.x*c-o.y*s,o.x*s+o.y*c);gl_Position=vec4((pos.x+o.x-enc.x)*enc.z,(enc.y-pos.y+o.y)*enc.w,0.,1.);}`,
`precision highp float;varying vec2 uv;uniform sampler2D t;uniform vec4 tin;uniform float emis;${LUZ}void main(){vec4 c=texture2D(t,uv);c.rgb*=tin.rgb*mix(luz(0.),vec3(1.),emis);gl_FragColor=c*tin.a;}`);
const XS = [-1, -0.8, -0.4, 0, 0.4, 0.8, 1], DS = Array.from({ length: 57 }, (_, i) => -1.5 + 74 * (i / 56) ** 1.7), tri = [];
for (let i = DS.length - 2; i >= 0; i--) for (let j = 0; j < XS.length - 1; j++) { const [a, b, c, d] = [XS[j], XS[j + 1], DS[i], DS[i + 1]]; tri.push(a, c, b, c, a, d, b, c, b, d, a, d); }
const MALLA = buf(tri), QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;

// --- Sonidos. Todos sueltos, con silencio entre ellos; salen con un poco de eco, como en una sala grande
const eco = () => { if (!ac || bus) return; bus = ac.createGain(); const d = ac.createDelay(1), g = ac.createGain(), f = ac.createBiquadFilter(); d.delayTime.value = 0.19; g.gain.value = 0.26; f.type = 'lowpass'; f.frequency.value = 1800; bus.connect(ac.destination); bus.connect(d); d.connect(f).connect(g); g.connect(d); g.connect(ac.destination); };
const son = {
  paso: () => { soplo(260 + random() * 60, 1.4, 0.06, 0.13); tono(150, 90, 0.05, 0.03); }, salta: () => tono(320, 760, 0.22, 0.1), cae: () => soplo(200, 0.9, 0.12, 0.2), estrella: (n) => tono(880 * 2 ** ((n % 5) / 6), 1320 * 2 ** ((n % 5) / 6), 0.16, 0.09, 'triangle'),
  tropiezo: () => [420, 340, 270].forEach((f, i) => tono(f, f * 0.8, 0.12, 0.1, 'triangle', i * 0.09)), brillo: () => [1047, 1319, 1568, 2093].forEach((f, i) => tono(f, f, 0.4, 0.07, 'triangle', i * 0.07)), brinco: () => { tono(500, 900, 0.12, 0.08); tono(600, 1000, 0.12, 0.08, 'sine', 0.15); }, fanfarria: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tono(f, f, i === 5 ? 0.9 : 0.24, 0.14, 'triangle', i * 0.15)),
  chirrido: () => { for (let i = 0; i < 9; i++) tono(190 + 40 * sin(i) + i * 14, 210 + i * 16, 0.13, 0.028, 'sawtooth', i * 0.12); }, portazo: () => { tono(95, 34, 0.7, 0.5); tono(180, 50, 0.25, 0.25, 'triangle'); soplo(140, 0.6, 0.5, 0.7); soplo(1400, 0.8, 0.09, 0.2); }, cristal: () => { for (let i = 0; i < 9; i++) tono(2100 + random() * 1500, 2000, 0.25, 0.018, 'sine', 0.1 + random() * 1.3); },
  apaga: (i) => { soplo(1100, 0.8, 0.18, 0.13); tono(520 - i * 30, 300 - i * 18, 0.22, 0.05); }, trueno: () => { soplo(95, 0.5, 2.2, 1.1, 0.25); soplo(60, 0.6, 2.8, 1.1, 0.6); tono(60, 30, 1.6, 0.25, 'sine', 0.25); }, fuu: () => { soplo(500, 0.7, 0.8, 0.3); tono(420, 70, 0.8, 0.08); }, sube: () => [392, 523, 659, 784, 1047].forEach((f, i) => tono(f, f, 0.7, 0.07, 'triangle', i * 0.13)),
  llama: () => { soplo(700, 0.7, 0.22, 0.16); tono(660, 990, 0.25, 0.06, 'triangle', 0.05); }, silba: () => [[784, 880], [880, 784], [659, 698], [784, 1047]].forEach(([a, b], i) => tono(a, b, 0.2, 0.05, 'sine', i * 0.22)), risas: () => { for (let i = 0; i < 12; i++) { const a = i % 2 ? 1150 : 940; tono(a * (1 - i * 0.012), a * 0.72, 0.1, 0.06, 'triangle', i * 0.13 + (i % 2 ? 0.03 : 0)); } },
  miau: () => { tono(620, 980, 0.18, 0.1, 'triangle'); tono(980, 520, 0.38, 0.1, 'triangle', 0.17); }, tictac: (i) => tono(i % 2 ? 900 : 700, 500, 0.04, 0.035, 'square'), dong: () => { tono(196, 194, 1.6, 0.16); tono(392, 390, 1, 0.06); }, arpa: () => [262, 330, 392, 523, 659, 784, 1047, 1319].forEach((f, i) => tono(f, f, 0.7, 0.07, 'triangle', i * 0.07)), achis: () => { tono(300, 520, 0.3, 0.05); soplo(2400, 0.7, 0.22, 0.4, 0.34); }, uuh: () => { tono(330, 440, 0.5, 0.05); tono(440, 300, 0.6, 0.05, 'sine', 0.45); }, ojos: () => { tono(1300, 1700, 0.09, 0.05); tono(1500, 1900, 0.09, 0.05, 'sine', 0.12); }, crujido: () => { soplo(320, 3, 0.08, 0.3); soplo(240, 3, 0.1, 0.3, 0.16); }, no: () => tono(300, 220, 0.25, 0.09), nota: () => {},
};

// --- Lo que hay en el pasillo
// Los ojos de cada retrato (centro y tamaño, medidos sobre su dibujo): el iris va suelto y la sigue a ella
const OJOS = { 'r-bigote': [[0.4282, 0.6036, 0.0318], [0.5601, 0.6036, 0.0318]], 'r-dama': [[0.4457, 0.5089, 0.0252], [0.5498, 0.5089, 0.0252]], 'r-gato': [[0.4204, 0.5496, 0.0402], [0.5671, 0.5496, 0.0402]], 'r-gemelas': [[0.3274, 0.5671, 0.0301], [0.4071, 0.5671, 0.0301], [0.5982, 0.5671, 0.0301], [0.6798, 0.5671, 0.0301]], 'r-abuela': [[0.4217, 0.5842, 0.0296], [0.5416, 0.5842, 0.0296]], 'r-pez': [[0.4935, 0.5413, 0.0405]] };
const RETRATOS = [[13, -1, 'r-bigote'], [21, 1, 'r-dama'], [34, -1, 'r-gato'], [41, 1, 'r-gemelas'], [59, 1, 'r-abuela'], [67, -1, 'r-pez'], [79, 1, 'r-gemelas'], [86, -1, 'r-dama'], [96, 1, 'r-gato']];
const VALLAS = [[29, 'maleta'], [54, 'alfombra'], [74, 'maleta'], [91, 'alfombra']], VELAS = [[8, 2.5], [17, -2.6], [26, 2.6], [38, -2.6], [50, 2.6], [63, 2.6], [71, -2.6], [83, -2.6], [92, 2.6], [103, -2.5], [103, 2.5]];
const MUEBLES = [[5, -2.7, 'reloj', 2.9], [10, 2.7, 'jarron', 1.7], [16, 2.7, 'mesita', 1.6], [24, -2.6, 'arpa', 2.2], [31, 2.7, 'libros', 1.1], [36, 2.8, 'cortina', 3.6], [44, -2.7, 'reloj', 2.9], [48, -2.7, 'jarron', 1.7], [57, -2.7, 'mesita', 1.6], [61, -2.8, 'cortina', 3.6], [65, 2.7, 'arpa', 2.2], [70, 2.7, 'libros', 1.1], [76, -2.7, 'sillon', 1.6], [82, 2.7, 'jarron', 1.7], [89, 2.8, 'reloj', 2.9], [94, -2.7, 'libros', 1.1], [99, -2.7, 'sillon', 1.6]];
const TELAS = [[12, 2.2, 3.3], [19, -2.3, 3.3], [28, 0.9, 3.4], [40, -1.2, 3.4], [52, 2.2, 3.3], [58, -0.7, 3.5], [69, 1.3, 3.4], [78, -2.2, 3.3], [88, 0.6, 3.5], [97, -1.6, 3.4]], MIRAN = [[15, 2.9, 1.5], [23, -3, 0.8], [32, -2.9, 2], [46, 3, 1.1], [56, 2.9, 1.9], [68, 2.9, 0.8], [73, -2.9, 1.8], [84, 3, 1.6], [95, -2.9, 1.1]];
const FILAS = []; { let n = 0; for (let z = 7; z < LARGO - 5; z += 1.8) { const k = n++ % 7, c = floor(n / 7) % 4; if (k > 3 || VALLAS.some(([q]) => abs(q - z) < 3.4) || abs(z - 47) < 3) continue; FILAS.push([z, [[-1.2, -1.2, -1.2, -1.2], [0, 0, 0, 0], [1.2, 1.2, 1.2, 1.2], [-1.1, 0, 1.1, 0]][c][k]]); } }
const GATO_Z = 47, CRUZA_Z = 84, ANG = 0.72; // el ángulo con que los retratos se despegan de la pared para mirarla
const nuevo = () => ({
  A: 0, z: 0, x: 0, meta: 0, quiso: 0, tope: 0, y: 0, vy: 0, vel: 0, paso: 0, giro: -9, celebra: -9, susto: -9, ultimo: 0, vuelta: 1, n: 0, guia: false, avisada: false, foco: 0, focoA: 0, focoZ: 0, focoX: 0, focoY: 2.35, focoP: 0.02, sola: false, som: null, pt: null, marco: null, mv: null, clara: 0, claro: 0, apagon: 0, sala: 1, acto: 'galeria', vacio: false, ancho: 1.6, brinco: 0, tw: [], tinta: [0, 0, 0], alAvanzar: null, alMirar: null, hueso: null, rayo: -9, tiembla: -9, vara: 0, luzT: -1e9, spot: null, tic: 0, prox: 9,
  cosas: [...FILAS.map(([z, x]) => ({ t: 'estrella', x, z, y: 0.55 })), ...VALLAS.flatMap(([z, id]) => [{ t: 'valla', id, z, x: 0 }, ...[[-1.1, 1], [0, 1.45], [1.1, 1]].map(([d, y]) => ({ t: 'estrella', x: 0, z: z + d, y }))]),
    ...RETRATOS.map(([z, l, id]) => ({ t: 'retrato', id, l, z, x: l * 2.6, luz: 0, ve: -9, ox: 0, oy: 0 })), ...VELAS.map(([z, x]) => ({ t: 'vela', x, z, on: 0, luz: 0 })), ...MUEBLES.map(([z, x, id, h]) => ({ t: 'mueble', id, x, z, h, toca: -9 })), ...TELAS.map(([z, x, y]) => ({ t: 'tela', x, y, z })), ...MIRAN.map(([z, x, y], i) => ({ t: 'ojos', x, y, z, i, va: 0 })), { t: 'gato', z: GATO_Z, x: -1.7, sale: 0 }],
  bruja: { t: 'bruja', z: CRUZA_Z, v: 0 }, final: { luz: 0 }, parts: [], fase: 'inicio', cam: { x: 0, y: 2.4, d: 5.2, p: 0.13 }, camara: { x: 0, y: 2.4, z: -5.2, p: 0.13 },
  // la película: el encuadre (centro y aumento), lo que se mueve y las luces
  cine: null,
});
let s = nuevo(), suave = false;

// --- Pintar
let luces = [], noche = [0.1, 0.11, 0.2];
/** Apunta una luz: x, y y r en px de la ventana. */
const alumbra = (x, y, r, fuerza, color, z = -1) => { if (fuerza > 0.01 && luces.length < 5) luces.push([x, y, r, fuerza, color, z]); };
function ponLuces(P) {
  const L = new Float32Array(20).fill(1), K = new Float32Array(15), Z = new Float32Array(5).fill(-1);
  luces.forEach(([x, y, r, f, c, z], i) => { L.set([x * res, (HH - y) * res, r * res, f], i * 4); K.set(c, i * 3); Z[i] = z; }); for (let i = luces.length; i < 5; i++) L[i * 4 + 3] = 0;
  gl.uniform4fv(P.u('L'), L); gl.uniform3fv(P.u('K'), K); gl.uniform1fv(P.u('LZ'), Z); gl.uniform3f(P.u('amb'), ...noche);
}
const pon = (P) => { gl.useProgram(P.p); const c = s.camara; gl.uniform4f(P.u('cam'), c.x, c.y, c.z, c.p); gl.uniform4f(P.u('vis'), fx, fy, 0, 0); gl.uniform2f(P.u('cur'), dC(c.z), 0); ponLuces(P); };
function pinta(n, x, y, z, h, { w = h * T[n].a, px = 0.5, py = 0, rot = 0, ox = 0, oy = 0, al = 1, bri = 0, emis = 0, tin = [1, 1, 1], esp = 1, plano = false, lejos = null, onda = 0, dir = [0, 0] } = {}) {
  if (al < 0.01) return; const u = DIBUJO.u, d = z - s.camara.z; al *= su(68, 55, d) * su(0.6, 1.5, d); if (al < 0.01) return;
  if (lejos !== null) emis = max(emis, 0.3); // la princesa se ve siempre un poco
  gl.uniform3f(u('pos'), x, y, z); gl.uniform4f(u('dim'), w, h, px, py); gl.uniform4f(u('giro'), rot, ox, oy, esp); gl.uniform1f(u('plano'), plano ? 1 : 0); gl.uniform1f(u('onda'), onda); gl.uniform4f(u('tin'), ...tin, al); gl.uniform2f(u('brillo'), bri, emis); gl.uniform2f(u('dir'), ...dir);
  gl.bindTexture(gl.TEXTURE_2D, T[n].t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
const sombra = (x, z, r, al = 1) => pinta('sombra', x, 0, z, r * 1.1, { w: r * 2, px: 0.5, py: 0.5, plano: true, al, tin: [0.3, 0.3, 0.5] });
const flama = (x, y, z, ox, oy, k, f) => { const v = 0.9 + 0.1 * sin(s.A * 11 + f) + 0.06 * sin(s.A * 17 + f * 2); pinta('punto', x, y, z, 0.9 * k, { py: 0.5, ox, oy: oy + 0.08, al: 0.3 * k, emis: 1, tin: [1, 0.75, 0.35] }); pinta('llama', x, y, z, 0.24 * v * k, { ox, oy, emis: 1, rot: 0.06 * sin(s.A * 5 + f) }); };
/** Cuánto le da la luz del dedo a un punto (0 a 1). */
const ledan = (x, y, z) => { if (!s.spot || z - s.z > 15 || z < s.camara.z + 1) return 0; const [a, b] = pantalla(x, y, z); return su(1, 0.55, hypot(a - s.spot.x, b - s.spot.y) / s.spot.r); };
const PINTA = {
  estrella: (o) => { if (o.ya) return; pinta('estrella', o.x, o.y + 0.07 * sin(s.A * 3 + o.z), o.z, 0.46, { w: 0.46 * T.estrella.a * (0.75 + 0.25 * cos(s.A * 2.4 + o.z)), emis: 0.62, bri: 0.08 * sin(s.A * 5) }); },
  valla: ({ id, z }) => { pinta('sombra', 0, 0, z - 0.05, 0.8, { w: 4.6, py: 0.5, plano: true }); if (id === 'maleta') for (const l of [-1, 1]) pinta('maleta', l * 0.98, -0.04, z + (l > 0 ? 0.1 : 0), 1.0, { esp: l }); else pinta('alfombra', 0, -0.05, z, 1.02, { w: 3.1 }); },
  // el retrato: un poco despegado de la pared, girado hacia ella. Los ojos la siguen; al alumbrarlo, mira a otro lado y silba.
  retrato: (o) => {
    const { l, z, id } = o, h = 2.25, w = h * T[id].a, t = s.A - o.ve, rie = id === 'r-gemelas' && t > 0.9 && t < 4.2, ja = s.A - o.rie < 3 && !rie, a = ANG + 0.03 * sin(s.A * 0.8 + z), dir = [cos(a), -l * sin(a)], px = l < 0 ? 0 : 1, y = 1.55 + (rie || ja ? abs(sin(s.A * 13)) * 0.07 : 0), rot = rie || ja ? 0.035 * sin(s.A * 16) : 0.008 * sin(s.A * 0.9 + z), X = l * (LADO - 0.04);
    pinta(rie ? 'r-gemelas-ri' : id, X, y, z, h, { w, px, py: 1, oy: h, rot, dir }); if (rie) return;
    for (const [u, v, q] of OJOS[id]) { const g = q * h * 1.02, dx = (u - px) * w + o.ox * g, dy = v * h + o.oy * g, c = cos(rot), n = sin(rot), Y = dy - h; pinta(`iris-${id.slice(2)}`, X, y, z - 0.004, g, { w: g, py: 0.5, ox: dx * c - Y * n, oy: dx * n + Y * c + h, dir }); }
  },
  vela: (o) => { const h = 2.1, w = h * T.candelabro.a, k = su(0, 0.5, s.A - o.on) * (o.on > 0); sombra(o.x, o.z, 0.4); pinta('candelabro', o.x, -0.03, o.z, h); if (k > 0) for (const [u, v, i] of [[0.115, 0.895, 0], [0.5, 1, 1], [0.885, 0.895, 2]]) flama(o.x, 0, o.z - 0.01, (u - 0.5) * w, v * h - 0.1, k, i * 2 + o.z); },
  mueble: (o) => {
    const { id, x, z, h } = o, t = s.A - o.toca, k = t < 1.2 ? sin(t * 14) * (1 - t / 1.2) : 0, l = x < 0 ? 1 : -1; sombra(x, z, min(1, h * T[id].a * 0.5));
    pinta(id, x, id === 'cortina' ? 0 : -0.04 + (id === 'sillon' && t < 0.8 ? abs(sin(t * 8)) * 0.25 : 0), z, h, { esp: id === 'mesita' || id === 'reloj' ? 1 : l, rot: 0.05 * k * (id !== 'cortina'), onda: id === 'cortina' ? 0.03 * sin(s.A * 1.3 + z) + 0.12 * k : 0 });
    if (id === 'reloj') { const v = t < 2.5 ? -9 : 0.1, f = s.A * v; for (const [g, m, q] of [[0.17, 0.05, f], [0.25, 0.035, f * 12]]) pinta('punto', x, h * 0.697, z - 0.02, g, { w: m, py: 0, rot: -q, tin: [0.12, 0.08, 0.1] }); } // las agujas; al tocarlo, corren hacia atrás
    if (id === 'mesita') flama(x, 0, z - 0.01, (0.47 - 0.5) * h * T.mesita.a, h * 0.74, 0.75, z);
    if (s.fase === 'paseo' && z - s.camara.z < 22) tocables.push([x, h * 0.55, z, 0.75, () => { if (s.A - o.toca < 1) return; o.toca = s.A; ({ reloj: son.dong, arpa: son.arpa, jarron: son.achis, cortina: son.uuh, sillon: son.brinco, libros: son.crujido, mesita: son.llama })[id](); chispas(x, h * 0.7, z, 12, { c: id === 'jarron' ? [0.7, 0.62, 0.55] : [1, 0.86, 0.5] }); if (!o.dio) { o.dio = 1; suma(1); } }]);
  },
  tela: (o) => pinta('telarana', o.x, o.y, o.z, 2.5, { w: 2.7, rot: 0.03 * sin(s.A * 0.7 + o.z), al: 0.85, emis: 0.05 }),
  // ojos en la oscuridad: parpadean y se van en cuanto les da la luz
  ojos: (o) => { if (suave || o.ido) return; const p = (s.A + o.i * 1.7) % 3.6, abre = p > 3.4 ? 0.1 : 1; pinta('ojos', o.x, o.y, o.z, 0.3 * abre, { w: 0.62, py: 0.5, emis: 1, al: su(26, 16, o.z - s.z) * (1 - o.va), tin: o.i % 2 ? [1, 0.95, 0.45] : [0.9, 0.75, 1] }); },
  gato: (o) => { const t = s.A - o.sale; if (!o.sale) { const d = o.z - s.z, k = d < 10 ? sin(s.A * 24) * 0.03 * su(10, 6, d) : 0; sombra(o.x, o.z, 0.8); pinta('sillon', o.x, -0.05, o.z, 1.05 + k, { w: 1.35 - k, rot: k * 0.5 }); return; } if (t > 3.2) return; const z = o.z + max(0, t - 1.5) * 7, y = t < 0.6 ? sin(t / 0.6 * PI) * 0.7 : t > 1.5 ? abs(sin(t * 9)) * 0.25 : 0; sombra(o.x, z, 0.7); pinta('gato', o.x + max(0, t - 1.5) * 0.7, y - 0.04, z, 1.15, { esp: -1, emis: 0.15, al: su(3.2, 2.7, t) }); },
  // Penumbra cruza el pasillo de pared a pared, con su lamparita
  bruja: (o) => { const x = brujaX(); if (x === null) return; pinta('pen-rie', x, 0.05 + 0.1 * sin(s.A * 3), o.z, 2.9, { emis: 0.12, onda: 0.05 * sin(s.A * 4), rot: 0.05 }); },
  flotan: pintaFlotan,
  fin: (o) => {
    if (s.h) return; pinta('pared', 0, 0, PUERTA_Z, TECHO * s.sala, { w: 2 * LADO * s.sala }); if (s.fondo) { s.fondo(); return; } pintaPuerta(); if (s.pt) pintaVelas(); if (s.som) pintaPared();
    const k = su(0, 1.2, s.A - (s.final.t || 1e9)) * (s.final.va ? su(1, 0, s.A - s.final.va) : 1); for (const [n, x, y, h] of [['o-tetera', -2.55, 2.5, 0.75], ['o-violin', 2.6, 2.35, 1.15], ['o-paraguas', 2.55, 3.55, 0.8]]) pinta(n, x + 0.04 * sin(s.A * 1.4 + x), y, PUERTA_Z - 0.06, h, { py: 0.5, tin: [0.02, 0.02, 0.06], al: 0.82 * k, rot: 0.05 * sin(s.A * 1.1 + y) });
  },
};
const brujaX = () => { const t = s.bruja.v ? s.A - s.bruja.v : -1; return t < 0 || t > 5 ? null : -LADO - 1.2 + (2 * LADO + 2.4) * t / 5; };
function cuadro() {
  gl.viewport(0, 0, lienzo.width, lienzo.height); gl.depthMask(true); gl.clearColor(0.02, 0.022, 0.05, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); tocables = []; luces = []; if (s.vacio) return; const cl = s.som ? s.foco : s.claro, ap = 1 - s.apagon;
  if (s.cine) { gl.disable(gl.DEPTH_TEST); pelicula(); return; }
  const c = s.camara, ve = (o) => o.z > c.z + 0.6 && o.z < c.z + 66, rayo = su(0, 0.14, s.A - s.rayo) * su(1.5, 0.14, s.A - s.rayo);
  noche = (suave ? [0.2, 0.21, 0.32] : [0.085, 0.095, 0.18]).map((v, i) => v + rayo * [0.5, 0.55, 0.75][i] + s.tinta[i] + cl * [0.24, 0.22, 0.18][i] + 0.03 * (s.som?.hechas || 0) + brillaTodo() * [0.8, 0.72, 0.55][i]).map((n) => n * mez(0.3, 1, ap));
  if (cl > 0.02) { const [x, y, m, d] = pantalla(0, 2.6, s.marco?.z ?? PUERTA_Z); alumbra(x, y, m * 5.2 * s.sala, 0.62 * cl * ap, [1, 0.88, 0.7], d); }
  // la luz de la Varita: un resplandor alrededor de ella y el círculo que sigue al dedo
  const [vx, vy, m] = pantalla(s.x, 1 + s.y, s.z), v = s.vara, lat = 1 + 0.03 * sin(s.A * 5); alumbra(vx, vy, m * 2.5 * lat, 0.8 * v * mez(0.3, 1, ap), [1, 0.9, 0.78]);
  if (s.spot) alumbra(s.spot.x, s.spot.y, s.spot.r * lat, 0.95 * v * ap, [1, 0.95, 0.82]);
  s.alMirar?.();
  const bx = brujaX(); if (bx !== null && s.bruja.z > c.z + 1) { const [x, y, q, d] = pantalla(bx, 1.4, s.bruja.z); alumbra(x, y, q * 2.6, 0.95, [1, 0.72, 0.36], d); }
  for (const o of s.cosas.filter((q) => ve(q) && (q.on > 0 || q.id === 'mesita') && ap > 0.5).sort((p, q) => abs(p.z - s.z - 3) - abs(q.z - s.z - 3))) { const [x, y, q, d] = pantalla(o.x, o.on ? 2 : 1.3, o.z), k = o.on ? su(0, 0.6, s.A - o.on) : 0.55; alumbra(x, y, q * (o.on ? 3.4 : 2.2) * (1 + 0.03 * sin(s.A * 9 + o.z)), 0.72 * k, [1, 0.72, 0.4], d); }
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 2); usa(MALLA); pon(MURO); gl.uniform1f(MURO.u('sala'), s.sala);
  for (const [i, n] of ['suelo', 'pared', 'pared', 'techo'].entries()) { gl.uniform1f(MURO.u('cual'), i); gl.bindTexture(gl.TEXTURE_2D, T[n].t); gl.drawArrays(gl.TRIANGLES, 0, tri.length / 2); }
  gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(false); usa(CUAD); pon(DIBUJO);
  const lista = s.cosas.filter(ve); if (ve(s.bruja) && bx !== null) lista.push(s.bruja); if (PUERTA_Z < c.z + 66) lista.push({ t: 'fin', z: PUERTA_Z }); if (!s.sinElla) lista.push({ t: 'ella', z: s.z }); if (s.som) lista.push({ t: 'flotan', z: DELANTE }); lista.sort((p, q) => q.z - p.z);
  for (const o of lista) if (o.t === 'ella' && s.frente) s.frente(); else if (o.t === 'ella') { princesa(); if (E && s.y < 0.12 && s.A - s.giro > 0.75) florida(); } else PINTA[o.t](o);
  for (const p of s.parts) { const k = p.t / p.vida; pinta(p.tex, p.x, p.y, p.z, p.tam * (1 - 0.5 * k), { py: 0.5, al: 1 - k * k, tin: p.c, rot: p.rot, emis: 0.8 }); }
}
// el brillo de la flor de la Varita, en la mano levantada
const florida = () => { const e = s.A - s.susto < 1.3 || (s.A - s.celebra >= 0 && s.A - s.celebra < 2.8); if (e || s.vuelta < 0.6) return; pinta('punto', s.x, 0, s.z - 0.01, 0.75 + 0.06 * sin(s.A * 4), { py: 0.5, ox: 0.377, oy: 1.35, al: 0.3 * s.vara, emis: 1, tin: [1, 0.92, 0.6] }); pinta('chispa', s.x, 0, s.z - 0.012, 0.4 + 0.07 * sin(s.A * 5), { py: 0.5, ox: 0.377, oy: 1.35, al: 0.4 * s.vara, emis: 1, rot: s.A * 0.5, tin: [1, 0.96, 0.75] }); };

// --- La película de la puerta
const VELITAS = [[404, 476], [448, 463], [472, 488], [429, 483], [529, 488], [572, 484], [553, 463], [597, 476]].map(([x, y]) => [(x - 384.6) / 230.8, (y - 334.5) / 282.9]), LAMP = { x: 500, y: -14, h: 226 };
const cine = () => ({ x: 500, y: 205, z: 1.55, puerta: 1, velas: VELITAS.map(() => 1), penumbra: 0, pose: 'pen-rie', humo: [], ojos: 0, vara: 0, sx: 500, sy: 470, sr: 0, ex: 500, ey: 646, eh: 112, cara: 'ella-varita', gira: 1, luna: 1, claro: 1, fuera: -9, pasa: [], sombra: 0, anda: 0 });
/** Lleva valores de la película a su sitio en `t` segundos, con suavidad. */
const lleva2 = (d, t, lineal) => new Promise((r) => { const f = s.cine; if (!f) return r(); f.pasa = f.pasa.filter((p) => !Object.keys(d).some((k) => k in p.d)); f.pasa.push({ d, de: Object.fromEntries(Object.keys(d).map((k) => [k, f[k]])), t: 0, dura: QUIETO ? 0.01 : t, lineal, r }); });
let enc = [500, 333, 1, 1, 1];
const aPx = (x, y) => [(x - enc[0]) * enc[4] + W / 2, (y - enc[1]) * enc[4] + HH / 2];
function trozo(n, x, y, h, { w = h * T[n].a, px = 0.5, py = 0, rot = 0, esp = 1, al = 1, emis = 0, tin = [1, 1, 1] } = {}) { if (al < 0.01) return; const u = CINE.u; gl.uniform2f(u('pos'), x, y); gl.uniform4f(u('dim'), w, h, px, py); gl.uniform4f(u('giro'), rot, 0, 0, esp); gl.uniform4f(u('tin'), ...tin, al); gl.uniform1f(u('emis'), emis); gl.bindTexture(gl.TEXTURE_2D, T[n].t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
/** Una lámina entera; si la pantalla es más ancha, sigue a los lados con su reflejo (con `pliegue`, en penumbra y con una sombra en la unión: que no parezca que ahí se toca algo) */
function fondoEntero(n, pliegue, o = {}) {
  const lados = W / 2 / enc[4] > 500, q = pliegue ? 0.4 : 1; if (lados) for (const x of [-499.5, 1499.5]) trozo(n, x, 667, 667, { w: 1000, esp: -1, ...o, tin: [q, q, q] });
  trozo(n, 500, 667, 667, { w: 1000, ...o }); if (lados && pliegue) for (const x of [-8, 1008]) trozo('punto', x, 333, 2600, { w: 150, py: 0.5, tin: [0.01, 0.01, 0.04], al: 0.9 });
}
function pelicula() {
  const f = s.cine, { A } = s, t = A - s.tiembla, k = QUIETO ? 0 : max(0, 1 - t / 0.9) ** 2 * 7, ancha = W / HH >= 1.4, alto = f.cuarto ? HH : HH * (ancha ? 0.9 : 0.78), llena = max(W / 1000, alto / 667); // lo que dejan libre las bandas negras (ver .banda en palacio.html)
  // En una pantalla ancha manda el alto, para no cortar a nadie por las rodillas: la acción se aleja, y el cuarto y el cielo se ven enteros, con su reflejo a los lados
  const e = f.cuarto ? (ancha ? min(llena, alto / 667) : llena) * f.z : max(llena, min(llena, alto / 600) * f.z), mx = min(500, W / 2 / e), my = min(333.5, alto / 2 / e);
  const cx = lim(f.x, mx, 1000 - mx) + k * sin(t * 47) / f.z, cy = lim(f.y, my, 667 - my) + k * sin(t * 39 + 1) / f.z; enc = [cx, cy, 2 * e / W, 2 * e / HH, e];
  if (f.cuarto) { f.vx = cx; f.vy = cy; f.cuarto(f, e); return; }
  if (f.lamina) { noche = [1, 1, 1]; f.vx = cx; f.vy = cy; gl.useProgram(CINE.p); usa(CUAD); ponLuces(CINE); gl.uniform4f(CINE.u('enc'), ...enc.slice(0, 4)); trozo(f.lamina, 500, 667, 667, { w: 1000, emis: 1, al: f.al, tin: [f.al, f.al, f.al] }); f.dibuja(f); return; }
  const rayo = su(0, 0.14, A - s.rayo) * su(1.7, 0.14, A - s.rayo), vivas = f.velas.reduce((a, b) => a + b, 0) / f.velas.length, L = (x, y, r, fu, c) => { const [a, b] = aPx(x, y); alumbra(a, b, r * e, fu, c); };
  noche = [0, 1, 2].map((i) => [0.1, 0.12, 0.23][i] * (suave ? 1.7 : 1) + 0.34 * f.claro * [1, 0.95, 0.95][i] + rayo * [0.62, 0.66, 0.85][i]);
  L(500, 150, 520, 0.55 * vivas * (1 + 0.03 * sin(A * 9)), [1, 0.78, 0.48]); L(510, 260, 230, 0.55 * f.luna, [0.55, 0.72, 1]);
  if (f.puerta > 0.01) L(500, 690, 330, 0.95 * f.puerta, [1, 0.94, 0.74]);
  if (f.penumbra > 0.01) L(488, 412, 62, 0.95 * f.penumbra, [1, 0.8, 0.5]);
  if (f.vara > 0.01) L(f.sx, f.sy, f.sr * (1 + 0.02 * sin(A * 5)), 0.95 * f.vara, [1, 0.94, 0.8]);
  if (f.vara > 0.01) L(f.ex + 8, f.ey - f.eh * 0.65, f.eh * 0.85, 0.5 * f.vara, [1, 0.9, 0.75]);
  gl.useProgram(CINE.p); usa(CUAD); ponLuces(CINE); gl.uniform4f(CINE.u('enc'), ...enc.slice(0, 4));
  trozo('vestibulo', 500, 667, 667, { w: 1000 });
  // Penumbra en lo alto de la escalera, y su sombra, enorme, detrás
  if (f.penumbra > 0.01) { const r = f.pose === 'pen-rie', g = 0.012 * sin(A * (r ? 11 : 2)); trozo(f.pose, 506 + 5 * sin(A * 0.9), 452, 226, { tin: [0.01, 0.01, 0.04], al: 0.6 * f.sombra, rot: 0.03 * sin(A * 1.1) }); trozo(f.pose, 498, 449 - (r ? abs(sin(A * 7)) * 1.2 : 0), 108, { al: f.penumbra, rot: g, emis: 0.22 }); trozo('punto', r ? 486 : 484, 408, 26 + sin(A * 7), { py: 0.5, al: 0.4 * f.penumbra, emis: 1, tin: [1, 0.8, 0.4] }); }
  if (f.ojos > 0.01) trozo('ojos', 500, 372, 9 * (A % 2.6 > 2.45 ? 0.1 : 1), { w: 24, py: 0.5, al: f.ojos, emis: 1 });
  for (const h of f.humo) { const q = h.t / h.vida; trozo('punto', h.x, h.y, h.tam * (0.6 + q), { py: 0.5, al: 0.42 * (1 - q), tin: h.c, emis: 0.3 }); }
  // la lámpara cuelga del techo y se balancea; sus velas
  const o = (QUIETO ? 0 : 0.07 * exp(-max(0, t) * 0.5) * sin(t * 3.1) * (t < 12)) + 0.006 * sin(A * 0.9), w = LAMP.h * T.lampara.a, c = cos(o), q = sin(o); trozo('lampara', LAMP.x, LAMP.y, LAMP.h, { py: 1, rot: o, emis: 0.18 * vivas });
  VELITAS.forEach(([u, v], i) => { const a = (u - 0.5) * w, b = -v * LAMP.h, X = LAMP.x + a * c - b * q, Y = LAMP.y - (a * q + b * c), n = f.velas[i]; if (n < 0.02) return; trozo('punto', X, Y - 5, 34, { py: 0.5, al: 0.42 * n, emis: 1, tin: [1, 0.78, 0.4] }); trozo('llama', X, Y + 1, 12 * n * (1 + 0.09 * sin(A * 12 + i * 2)), { emis: 1, rot: 0.06 * sin(A * 5 + i) - o }); });
  // ella
  const an = f.anda, b = an ? abs(sin(A * 8)) * 2.4 : 0; trozo('punto', f.ex, f.ey - 2, 12, { w: f.eh * 0.62, py: 0.5, tin: [0, 0, 0.02], al: 0.4 });
  trozo(f.cara, f.ex, f.ey - b, f.eh, { w: f.eh * T[f.cara].a * max(0.05, abs(f.gira)), rot: an ? 0.035 * sin(A * 8) : 0.006 * sin(A * 2), emis: 0.12, px: f.cara === 'ella-varita' ? 0.45 : 0.5 });
  const silla = () => trozo('silla', 90, 667, 167, { w: 180 });
  if (f.cara === 'ella-varita' && f.vara > 0.01 && f.gira > 0.9) { const X = f.ex + f.eh * T['ella-varita'].a * 0.46, Y = f.ey - b - f.eh * 0.943; trozo('punto', X, Y, f.eh * 0.5, { py: 0.5, al: 0.34 * f.vara, emis: 1, tin: [1, 0.92, 0.6] }); trozo('chispa', X, Y, f.eh * (0.26 + 0.05 * sin(A * 5)), { py: 0.5, al: 0.45 * f.vara, emis: 1, rot: A * 0.5, tin: [1, 0.96, 0.75] }); }
  if (f.ex < 300) silla(); // pasa por detrás del sillón
}
/** Unos ojos redondos y amarillos que se abren en lo oscuro, con `pon` = trozo (láminas) o pinta. */
const ojitos = (hace, k, sep) => { for (const l of [-1, 1]) hace(l * sep, k); };
const vuelta = async (cara) => { await lleva2({ gira: 0 }, 0.14); if (s.cine) { s.cine.cara = cara; await lleva2({ gira: 1 }, 0.16); } };
async function escenaPuerta(v) {
  const f = s.cine = cine(), sigo = () => sigue(v) && s.cine === f; s.fase = 'cine'; document.body.classList.add('cine'); $('pasa').hidden = false; $('mandos').hidden = true;
  $('pasa').onclick = () => { if (s.cine === f) { s.cine = null; hablando?.(); altavoz.pause(); } };
  await espera(0.5); if (!sigo()) return; $('velo').classList.remove('va'); lleva2({ y: 560, z: 1.2 }, 6.5); await espera(1.6); if (!sigo()) return; await di('vacio'); await espera(1.2); if (!sigo()) return;
  // la puerta de detrás se cierra
  son.chirrido(); lleva2({ puerta: 0.35 }, 1.1); await espera(1.15); if (!sigo()) return; f.puerta = 0; s.tiembla = s.A; son.portazo(); son.cristal(); lleva2({ claro: 0.55 }, 0.3); await vuelta('ella-atras'); lleva2({ y: 300, z: 1.35 }, 2.4); await espera(1.7);
  // las velas, de una en una
  for (const [i, k] of [0, 7, 1, 6, 3, 5, 2, 4].entries()) { if (!sigo()) return; son.apaga(i); f.velas[k] = 0; f.claro = 0.55 * (1 - (i + 1) / 8); await espera(i < 6 ? 0.36 : 0.62); }
  lleva2({ luna: 0.35 }, 0.8); await vuelta('ella-varita'); await espera(0.7); if (!sigo()) return; lleva2({ x: 500, y: 360, z: 2.1 }, 2.6); f.ojos = 0; lleva2({ ojos: 1 }, 0.5); son.ojos(); await espera(2); if (!sigo()) return;
  // el relámpago: es Penumbra
  s.rayo = s.A; son.trueno(); f.ojos = 0; f.penumbra = 1; f.sombra = 1; f.pose = 'pen-rie'; lleva2({ y: 350, z: 2.3 }, 3.5); await di('p1'); await espera(0.35); if (!sigo()) return;
  f.pose = 'pen-senala'; s.rayo = s.A; son.trueno(); lleva2({ z: 2.75, y: 372 }, 4); await di('p2'); await espera(0.3); if (!sigo()) return;
  son.fuu(); for (let i = 0; i < 60; i++) { const g = random(); f.humo.push({ x: 498 + (random() - 0.5) * 44, y: 447 - random() * 105, vx: (random() - 0.5) * 60, vy: -6 - random() * 46, t: 0, vida: 0.7 + random() * 1.2, tam: 8 + random() * random() * 44, c: [0.34 + g * 0.3, 0.26 + g * 0.24, 0.48 + g * 0.3] }); }; lleva2({ penumbra: 0, sombra: 0 }, 0.45); await espera(1.5); if (!sigo()) return; lleva2({ x: 500, y: 540, z: 1.9 }, 2.4); await di('pm0'); if (!sigo()) return;
  // la Varita se enciende sola
  lleva2({ x: 520, y: 585, z: 3 }, 1.7); await espera(1.6); if (!sigo()) return; Object.assign(f, { sx: 535, sy: 545, sr: 10 }); son.sube(); lleva2({ vara: 1 }, 0.5); lleva2({ sr: 95 }, 1.3); await espera(1.4); if (!sigo()) return;
  const an = min(1, W / HH / 1.3); lleva2({ x: 500, y: 470, z: 1.25, sr: mez(90, 125, an) }, 2.2); di('luz'); await lleva2({ sx: 500 + 300 * an, sy: 540 }, 1.7); if (!sigo()) return; await lleva2({ sx: 420, sy: 400 }, 1.5); if (!sigo()) return; lleva2({ x: mez(300, 500, an) }, 1.3); await lleva2({ sx: 95, sy: 505 }, 1.3); await espera(0.4); if (!sigo()) return;
  // y se va hacia la puerta de la izquierda
  f.anda = 1; lleva2({ x: 130, y: 540, z: 1.9 }, 3.6); lleva2({ ex: 92, ey: 590, eh: 84 }, 3.8, true); for (let i = 0; i < 10 && sigo(); i++) { son.paso(); await espera(0.36); } if (!sigo()) return; f.anda = 0; son.chirrido(); await espera(0.7); $('velo').classList.add('va'); await espera(1);
}

// --- Cada fotograma
const suma = (n) => { s.n += n; alSumar(n); $('cuenta').textContent = s.n; $('estrellas').animate?.([{ scale: 1.25 }, { scale: 1 }], 220); };
function avanza(dt) {
  s.A += dt; const { A } = s, f = s.cine; for (const w of s.tw) { w.t += dt; const k = lim(w.t / w.dura), e = w.lineal ? k : k * k * (3 - 2 * k); for (const q in w.d) w.o[q] = mez(w.de[q], w.d[q], e); if (k >= 1) w.r(); } s.tw = s.tw.filter((w) => w.t < w.dura); if (s.vacio) return; if (!f) mueveEstrellas(dt); if (s.alAvanzar?.(dt)) return;
  if (f) { for (const p of f.pasa) { p.t += dt; const k = lim(p.t / p.dura), e = p.lineal ? k : k * k * (3 - 2 * k); for (const q in p.d) f[q] = mez(p.de[q], p.d[q], e); if (k >= 1) p.r(); } f.pasa = f.pasa.filter((p) => p.t < p.dura); for (const h of f.humo) { h.t += dt; h.x += h.vx * dt; h.y += h.vy * dt; } f.humo = f.humo.filter((h) => h.t < h.vida); return; }
  const quiere = s.sola || (s.fase === 'paseo' && (dedo || s.guia) && A - s.giro > 0.8);
  s.vel = mez(s.vel, quiere ? 4 * lim((s.tope - s.z) / 1.6, 0.12) : 0, 1 - exp(-dt * (quiere ? 5 : 9))); if (A - s.giro < 0.75) s.vel = max(s.vel, 2.2);
  const antes = s.paso; s.z = min(max(s.tope, s.z), s.z + s.vel * dt); s.paso += dt * s.vel * 2.55; if (s.y <= 0.02 && s.vel > 0.6 && floor(antes / PI) !== floor(s.paso / PI)) son.paso();
  if (s.fase === 'paseo') s.meta = lim(s.quiso, -s.ancho, s.ancho); s.x += (s.meta - s.x) * (1 - exp(-dt * (s.fase === 'paseo' ? 5 * lim(s.vel / 2) : 4)));
  if (s.y > 0 || s.vy > 0) { s.vy -= 11.5 * dt; s.y = max(0, s.y + s.vy * dt); if (s.y === 0) { s.vy = 0; son.cae(); } }
  if (s.vel > 0.1 || s.fase !== 'paseo' || A - s.ultimo > 14) s.ultimo = A;
  // el círculo de luz: va al dedo con un poco de retraso; si no toca, vuelve despacio delante de ella
  const [cx, cy] = s.som || s.marco ? pantalla(0, s.marco?.y ?? 2.6, s.marco?.z ?? PUERTA_Z) : pantalla(s.x * 0.5, 1.7, s.z + 7), toca = performance.now() - puntero.t < 1500 || dedo, r = (suave ? 0.36 : 0.27) * min(max(W, HH), 1.5 * min(W, HH)), sp = s.spot ||= { x: cx, y: cy, r }; sp.r = r;
  const q = s.apuntaA || (toca ? puntero : { x: cx, y: cy }), v = 1 - exp(-dt * (toca || s.apuntaA ? 12 : 2.5)); sp.x += (q.x - sp.x) * v; sp.y += (q.y - sp.y) * v; s.apunta = lim((sp.x - W / 2) / W, -0.5, 0.5) * -0.35;
  let pista = false; const ahora = (o, k, e) => { o[k] = lim(o[k] + (e > 0.45 ? dt : -dt * 2), 0, 1); return o[k]; };
  for (const o of s.cosas) {
    const d = o.z - s.z; if (d < -4 || d > 28) continue;
    if (o.t === 'estrella' && !o.ya && abs(d) < 0.5 && abs(o.x - s.x) < 0.75 && abs(o.y - s.y - 0.55) < 0.75) { o.ya = 1; suma(1); son.estrella(s.n); chispas(o.x, o.y + 0.2, o.z, 9); }
    if (o.t === 'valla' && !o.ya) { if (d > 0 && d < 6.5) { pista = true; if (!s.avisada && d < 5.5) { s.avisada = true; di('salta'); } } if (d < 0.35 && d > -0.6) { o.ya = 1; if (s.y < 0.3) { s.giro = A; son.tropiezo(); chispas(s.x, 0.7, s.z, 12); } } }
    if (o.t === 'vela' && !o.on && ahora(o, 'luz', ledan(o.x, 1.9, o.z)) > 0.35) { o.on = A; son.llama(); chispas(o.x, 2.1, o.z, 14, { c: [1, 0.75, 0.3] }); suma(1); }
    if (o.t === 'retrato') {
      const n = ledan(o.x, 2.7, o.z), t = A - o.ve; if (ahora(o, 'luz', n) > 0.22 && t > 6 && d > -2) { o.ve = A; if (o.id === 'r-gemelas') setTimeout(() => s.A - o.ve < 3 && son.risas(), 900 / PRISA); else son.silba(); if (!o.dio) { o.dio = 1; suma(1); } }
      const [px, py] = pantalla(o.x, 2.7, o.z), [ex, ey] = pantalla(s.x, 1.2, s.z), dis = t < 2.2 && o.id !== 'r-gemelas', mx = o.id === 'r-pez' ? 0.22 : 0.3, gx = dis ? -Math.sign(ex - px) * mx : lim((ex - px) / 260, -mx, mx), gy = dis ? 0.2 : lim((py - ey) / 500, -0.12, 0.05); o.ox += (gx - o.ox) * (1 - exp(-dt * 9)); o.oy += (gy - o.oy) * (1 - exp(-dt * 9));
    }
    if (o.t === 'ojos' && !o.ido && !suave) { const n = ledan(o.x, o.y, o.z); if (n > 0.3 || o.va > 0 || d < 2.5) { if (!o.va) { son.ojos(); } o.va += dt * 5; if (o.va >= 1) o.ido = 1; } }
    if (o.t === 'gato' && !o.sale && (d < 4.2 || (d < 9 && ledan(o.x, 0.6, o.z) > 0.6))) { o.sale = A; s.susto = A; son.miau(); s.fase = 'susto'; chispas(o.x, 0.9, o.z, 16, { tex: 'punto', c: [0.85, 0.85, 0.95], tam: 0.2 }); const v0 = vivo; (async () => { await espera(0.5); await di('gato'); await espera(0.3); if (sigue(v0) && s.fase === 'susto') s.fase = 'paseo'; })(); }
    if (o.id === 'reloj' && abs(d) < 9 && A > s.prox) { s.prox = A + 1; son.tictac(s.tic++); }
  }
  if (s.fase === 'paseo' && s.acto === 'galeria' && !s.bruja.v && s.z > CRUZA_Z - 21) { s.bruja.v = A; di('p3'); }
  recuerda(dt, (s.fase === 'paseo' && s.vel < 0.1) || (s.fase === 'sombras' && !s.som.tengo) || s.fase === 'toca'); mueveSombras(dt);
  if (s.fase === 'paseo' && s.z > 62 && mision === 'pm1') manda('pm2');
  if (s.fase === 'paseo' && s.acto === 'galeria' && s.z > 36 && !s.alguien) { s.alguien = 1; s.rayo = A; son.trueno(); di('alguien'); }
  $('salta').classList.toggle('late', pista && s.y === 0); $('salta').hidden = s.fase !== 'paseo';
  for (const p of s.parts) { p.t += dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } s.parts = s.parts.filter((p) => p.t < p.vida);
  mueveMarco(dt); s.claro = mez(s.claro, s.clara, 1 - exp(-dt * 3));
  const k = s.cam, g = s.foco = mez(s.foco, s.focoA, 1 - exp(-dt * 2.2)); k.d = mez(k.d, 5.2 + 0.4 * lim(s.vel / 4), 1 - exp(-dt * 2)); k.x = mez(k.x, s.x * 0.55, 1 - exp(-dt * 3));
  s.camara = { x: mez(k.x, s.focoX, g), y: mez(k.y + s.y * 0.15, s.focoY, g), z: mez(s.z - k.d, s.focoZ, g), p: mez(k.p, s.focoP, g) };
}

// --- La historia: actos seguidos. Cada uno prepara sus dibujos (los demás se sueltan, para no llenar la tarjeta gráfica)
const REPITE = new Set(['suelo', 'pared', 'techo']), SIEMPRE = /^(pared|suelo|techo|puerta|hoja-|hueco|velita|candelabro|estrella|telarana|o-|ge-|ella-)/;
/** Deja en la gráfica solo los dibujos de siempre y los que pide `usa` (una expresión). */
async function prepara(usa) {
  const hace = (n) => (SIEMPRE.test(n) && !/^ella-(corre|vuela|mareada)/.test(n)) || usa.test(n);
  for (const n of Object.keys(T)) if (DATOS.img[n] && !hace(n)) { gl.deleteTexture(T[n].t); delete T[n]; }
  await Promise.all(Object.entries(DATOS.img).filter(([n]) => !T[n] && hace(n)).map(async ([n, u]) => { const i = new Image(); i.src = u; await i.decode(); textura(n, i, REPITE.has(n)); }));
}
/** Empieza un acto con la pantalla tapada: lo suyo en `cambia` y sus dibujos en `usa`. */
async function monta(v, usa, cambia = {}) {
  const { n } = s; s = Object.assign(nuevo(), { n, vacio: true }); await prepara(usa); if (!sigue(v)) return false;
  s = Object.assign(nuevo(), { n, acto: '', cosas: [], bruja: { t: 'bruja', z: 0, v: 0 }, fase: 'saluda', vara: 1, camara: { ...s.camara } }, cambia); s.camara = { x: 0, y: 2.4, z: s.z - 5.2, p: 0.13 }; s.tope = s.z; return true;
}
const tapa = async (blanco = false) => { $('velo').className = blanco ? 'va blanco' : 'va'; await espera(0.95); }, destapa = () => { document.body.classList.remove('cine'); $('pasa').hidden = true; $('mandos').hidden = false; $('velo').classList.remove('va'); joyasQue(1); };
async function llega(z, v) { s.tope = z; s.fase = 'paseo'; await hasta(() => s.z >= z - 0.15, v); s.guia = false; }
async function actoPuerta(v) { if (!await monta(v, /^(vestibulo|silla|lampara|pen)/, { cine: {}, vacio: true })) return; s.cine = null; s.vacio = false; await escenaPuerta(v); if (!sigue(v)) return; await tapa(); s.cine = null; }
const GALERIA = /^(r-|iris-|maleta|alfombra|reloj|jarron|mesita|arpa|libros|cortina|sillon|gato|pen-rie)/;
async function actoGaleria(v) {
  if (!await monta(v, GALERIA)) return; const g = nuevo(); Object.assign(s, { cosas: g.cosas, bruja: g.bruja, acto: 'galeria' }); destapa(); manda('pm1'); await espera(0.5); if (!sigue(v)) return;
  await llega(LARGO, v); if (!sigue(v)) return; s.saludo = true;
}
async function actoSombras(v, nivel) {
  if (!s.saludo) { if (!await monta(v, GALERIA, { z: LARGO })) return; const g = nuevo(); Object.assign(s, { cosas: g.cosas, acto: 'galeria' }); s.bruja.v = 0; destapa(); await espera(0.4); if (!sigue(v)) return; }
  s.fase = 'final'; s.meta = -0.9; s.focoZ = PUERTA_Z - 11.5; s.focoA = 1; await espera(0.8); if (!sigue(v)) return; const [x, y] = pantalla(0, 2, PUERTA_Z); s.apuntaA = { x, y }; son.crujido(); await espera(1); if (!sigue(v)) return; s.final.t = s.A; son.uuh(); await di('puerta'); if (!sigue(v)) return; s.apuntaA = null; s.final.va = s.A;
  await pruebaSombras(v, nivel);
}
let nivelAhora = 'normal';
/** Juega desde el acto `desde` hasta el final (o solo `cuantos` actos, en las pruebas). */
async function empieza(desde = 0, miedo = false, nivel = nivelAhora, cuantos = 99) {
  abreAudio(); eco(); suave = miedo; const v = ++vivo; hablando?.(); muestra = []; lentos = 0; s = nuevo(); s.vacio = true; llenaBolsa(PRUEBAS[desde]?.bolsa); desde = PRUEBAS[desde]?.desde ?? desde; $('portada').hidden = true; $('mandos').hidden = true; await tapa(!desde); if (!sigue(v)) return;
  for (const acto of PRUEBAS[desde] ? [PRUEBAS[desde].acto] : desde === 10 ? [actoCuarto] : ACTOS.slice(desde, desde + cuantos)) { window.ACTO = acto.name; await acto(v, nivel); if (!sigue(v)) return; }
  s.fase = 'fin'; $('fluidez').textContent = fluidez(); $('mandos').hidden = true; $('portada').hidden = false; $('velo').className = '';
}
for (const b of document.querySelectorAll('[data-desde]')) b.addEventListener('click', () => empieza(+b.dataset.desde, !!b.dataset.suave));
for (const b of document.querySelectorAll('[data-nivel]')) b.addEventListener('click', () => { nivelAhora = b.dataset.nivel; for (const o of document.querySelectorAll('[data-nivel]')) o.classList.toggle('puesto', o === b); });
(async () => {
  await Promise.all([...Object.entries({ ...PIEZAS, ...DIBUJOS }).map(([n, [w, h, d]]) => deSvg(n, w, h, d)), prepara(/^vestibulo|^silla|^lampara|^pen/)]);
  s.vacio = true; medidas(); document.body.dataset.listo = '1'; requestAnimationFrame(bucle);
})().catch((e) => { $('fluidez').textContent = `No se ha podido abrir: ${e.message}`; });
window.paseo = { get s() { return s; }, prisa: (n) => { PRISA = n; }, empieza, di, pantalla, salta, toca: () => tocables, enc: () => enc, luces: () => luces, get bolsa() { return bolsa; }, destello: () => destello(), memoria: () => Object.values(T).reduce((a, t) => a + t.w * t.h * 4 * 4 / 3, 0) / 1048576 };
