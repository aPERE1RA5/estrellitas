// Paseo de prueba del Reino: un camino en profundidad (como un libro desplegable) por el que anda la princesa, vista de espaldas.
// Prototipo suelto: no está en la app. Se monta con tools/reino/monta.mjs, que mete dentro los dibujos y las voces (DATOS).
const { floor, sin, cos, abs, min, max, PI, hypot, exp, random } = Math;
const lim = (v, a = 0, b = 1) => max(a, min(b, v)), mez = (a, b, k) => a + (b - a) * k, su = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const $ = (id) => document.getElementById(id), espera = (s) => new Promise((r) => setTimeout(r, s * 1000 / PRISA));
let PRISA = 1; // las pruebas lo suben

// --- WebGL: el suelo (una malla) y los dibujos (rectángulos de pie, siempre de frente)
const lienzo = $('lienzo'), gl = lienzo.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
const CRUCES = [140, 170, 200], ANCHO = 2.9; // dónde empieza cada cruce; el camino se parte en dos y se junta 24 m después
const CURVA = `uniform vec4 cam;uniform vec4 vis;uniform vec2 cur;
float C(float z){return 6.5*sin(z*.045)+2.6*sin(z*.083+1.);} float H(float z){return .12*sin(z*.09+.6);}
float B(float z){return ${ANCHO}*(${CRUCES.map((q) => `smoothstep(${q}.,${q + 7}.,z)-smoothstep(${q + 17}.,${q + 24}.,z)`).join('+')});}
vec4 mira(vec3 p,vec2 o){float d=p.z-cam.z;vec3 v=vec3(p.x+C(p.z)-C(cam.z)-cur.x*d-cam.x+o.x,p.y+H(p.z)-H(cam.z)-cam.y-.0001*d*d+o.y,d);
float s=sin(cam.w),c=cos(cam.w);float z=v.z*c-v.y*s;return vec4(v.x*vis.x,(v.y*c+v.z*s)*vis.y,z*.01-.1,z);}`;
const prog = (v, f) => {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
  gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p);
  const u = {}; return { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) };
};
const NIEBLA = 'vec3(.915,.93,.835)';
const SUELO = prog(`precision highp float;attribute vec2 q;varying vec2 uv;varying float d,lx,b;${CURVA}void main(){d=q.y;lx=q.x;b=B(cam.z+q.y);vec3 p=vec3(q.x,0.,cam.z+q.y);uv=vec2(p.x/12.+.5,-p.z/12.);gl_Position=mira(p,vec2(0.));}`,
  `precision highp float;varying vec2 uv;varying float d,lx,b;uniform sampler2D t;vec3 pisa(float x){float a=abs(x);vec2 w=vec2(x/12.+.5,uv.y);if(a>5.)w.x=.02+.14*abs(fract(a/7.)*2.-1.);return mix(texture2D(t,w).rgb,mix(vec3(.87,.79,.63),vec3(.60,.72,.36),smoothstep(2.1,2.7,a)),smoothstep(12.,34.,d)*.85);}
void main(){vec3 c=b<.01?pisa(lx):mix(pisa(lx+b),pisa(lx-b),smoothstep(-.45,.45,lx));c*=.93+.07*smoothstep(3.,16.,d);gl_FragColor=vec4(mix(c,vec3(.80,.86,.66),smoothstep(22.,92.,d)*.72),1.);}`);
const DIBUJO = prog(`precision highp float;attribute vec2 q;varying vec2 uv;uniform vec3 pos;uniform vec4 dim;uniform vec4 giro;uniform float plano;${CURVA}
void main(){uv=vec2(giro.w<0.?1.-q.x:q.x,1.-q.y);vec2 o=(q-dim.zw)*dim.xy;float s=sin(giro.x),c=cos(giro.x);o=vec2(o.x*c-o.y*s,o.x*s+o.y*c)+giro.yz;gl_Position=plano>.5?mira(pos+vec3(o.x,.02,o.y),vec2(0.)):mira(pos,o);}`,
`precision highp float;varying vec2 uv;uniform sampler2D t;uniform vec4 tin;uniform vec2 luz;uniform float onda;void main(){vec4 c=texture2D(t,vec2(uv.x+onda*uv.y*uv.y,uv.y));c.rgb*=tin.rgb*(1.+luz.x);c.rgb=mix(c.rgb,${NIEBLA}*c.a,luz.y);gl_FragColor=c*tin.a;}`);
const PLANO = prog('precision highp float;attribute vec2 q;varying vec2 uv;uniform vec4 r;uniform vec4 z;void main(){uv=vec2(mix(z.x,z.z,q.x),mix(z.w,z.y,q.y));gl_Position=vec4(mix(r.x,r.z,q.x),mix(r.y,r.w,q.y),0.,1.);}',
  'precision highp float;varying vec2 uv;uniform sampler2D t;uniform float al;void main(){gl_FragColor=texture2D(t,uv)*al;}');
const buf = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return b; };
const usa = (b) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); };
gl.enableVertexAttribArray(0);
const CUAD = buf([0, 0, 1, 0, 0, 1, 1, 1]), XS = [-42, -24, -12, -6, 0, 6, 12, 24, 42], DS = Array.from({ length: 49 }, (_, i) => -1.5 + 98 * (i / 48) ** 1.8), tri = [];
for (let i = DS.length - 2; i >= 0; i--) for (let j = 0; j < XS.length - 1; j++) { const [a, b, c, d] = [XS[j], XS[j + 1], DS[i], DS[i + 1]]; tri.push(a, c, b, c, a, d, b, c, b, d, a, d); }
const MALLA = buf(tri), T = {};
gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
function textura(n, im, rep = false) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, rep ? (e === gl.TEXTURE_WRAP_S ? gl.MIRRORED_REPEAT : gl.REPEAT) : gl.CLAMP_TO_EDGE);
  if (rep) { const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
  T[n] = { t, w: im.width, h: im.height, a: im.width / im.height };
}
const deSvg = async (n, w, h, s) => { const i = new Image(); i.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}">${s}</svg>`)}`; await i.decode(); const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; c.getContext('2d').drawImage(i, 0, 0); textura(n, c); };

// --- Dibujos hechos aquí (provisionales): la princesa de espaldas por piezas, el tronco, el charco…
const LINEA = 'stroke-linecap="round" stroke-linejoin="round"';
const PIEZAS = {
  cuerpo: [200, 270, `<defs><radialGradient id="p" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#9a6a43"/><stop offset=".6" stop-color="#7d5130"/><stop offset="1" stop-color="#5d3a20"/></radialGradient><linearGradient id="v" x1="0" x2="1"><stop offset="0" stop-color="#b897d6"/><stop offset=".35" stop-color="#d9c3ee"/><stop offset="1" stop-color="#ab88cc"/></linearGradient></defs>
  <g ${LINEA} stroke="#6d4b86" stroke-width="3"><rect x="91" y="98" width="18" height="24" fill="#eebf98" stroke="#8a5a3a"/>
  <path fill="url(#v)" d="M74 122Q100 112 126 122L128 166Q152 205 166 250Q155 262 144 254Q133 266 122 256Q111 268 100 257Q89 268 78 256Q67 266 56 254Q45 262 34 250Q48 205 72 166Z"/>
  <path fill="none" stroke="#a383c4" stroke-width="2.5" d="M84 176Q74 212 66 246M100 178V248M116 176Q126 212 134 246"/>
  <ellipse cx="66" cy="130" rx="17" ry="15" fill="#d9c3ee"/><ellipse cx="134" cy="130" rx="17" ry="15" fill="#c3a5df"/>
  <path fill="#f3a7c4" stroke="#b8638a" d="M71 160Q100 170 129 160L129 171Q100 181 71 171Z"/><path fill="#f7b9d0" stroke="#b8638a" d="M96 172L78 214L92 208L99 180L108 208L122 214L104 172Z"/><path fill="#f7b9d0" stroke="#b8638a" d="M100 170Q70 148 66 166Q64 184 100 174Q136 184 134 166Q130 148 100 170Z"/><ellipse cx="100" cy="171" rx="8" ry="7" fill="#ef8fb4" stroke="#b8638a"/></g>
  <g ${LINEA} stroke="#4a2d18" stroke-width="3"><ellipse cx="52" cy="72" rx="7" ry="10" fill="#eebf98" stroke="#8a5a3a"/><ellipse cx="148" cy="72" rx="7" ry="10" fill="#eebf98" stroke="#8a5a3a"/><path fill="url(#p)" d="M100 14Q150 14 151 66Q152 92 134 104Q100 116 66 104Q48 92 49 66Q50 14 100 14Z"/>
  <path fill="none" stroke-width="2" stroke="#5d3a20" d="M100 16Q98 60 100 108M86 22Q66 50 64 96M114 22Q134 50 136 96M93 40Q80 70 82 104M107 40Q120 70 118 104"/><path fill="none" stroke="#c2946a" stroke-width="4" opacity=".55" d="M70 40Q78 28 90 25"/></g>
  <path fill="#f6cf57" stroke="#a87a1c" stroke-width="3" ${LINEA} d="M66 34L62 10L80 20L100 2L120 20L138 10L134 34Q100 22 66 34Z"/><circle cx="100" cy="17" r="4.5" fill="#f078a4" stroke="#a83c67" stroke-width="1.5"/>`],
  coleta: [60, 80, `<g ${LINEA} stroke="#4a2d18" stroke-width="3"><path fill="#7d5130" d="M30 10Q56 20 52 48Q48 72 30 76Q34 62 24 58Q6 46 14 24Q18 12 30 10Z"/><path fill="none" stroke="#5d3a20" stroke-width="2" d="M30 16Q42 36 34 68M24 20Q22 40 28 56"/><ellipse cx="30" cy="11" rx="10" ry="7" fill="#f3a7c4" stroke="#b8638a"/></g>`],
  brazo: [36, 84, `<path ${LINEA} fill="#f1c6a1" stroke="#8a5a3a" stroke-width="3" d="M10 8Q18 2 26 8L25 56Q30 66 24 76Q16 82 11 74Q8 66 11 56Z"/>`],
  pierna: [44, 90, `<g ${LINEA} stroke-width="3"><path fill="#f1c6a1" stroke="#8a5a3a" d="M13 2H31L29 62H15Z"/><path fill="#fff" stroke="#b9a9c9" d="M14 44H30L29 64H15Z"/><path fill="#b58ad6" stroke="#6d4b86" d="M10 62Q22 56 34 62Q38 82 22 86Q6 82 10 62Z"/><path fill="none" stroke="#6d4b86" d="M12 78Q22 84 32 78"/></g>`],
  suela: [44, 60, `<g ${LINEA} stroke-width="3"><path fill="#f1c6a1" stroke="#8a5a3a" d="M13 2H31L30 26H14Z"/><path fill="#fff" stroke="#b9a9c9" d="M13 16H31V28H13Z"/><path fill="#8f66b3" stroke="#5a3b74" d="M22 22Q38 24 35 42Q33 57 22 57Q11 57 9 42Q6 24 22 22Z"/><path fill="none" stroke="#b58ad6" d="M14 46H30"/></g>`],
  sombra: [128, 128, '<defs><radialGradient id="s"><stop offset="0" stop-color="#2e3a1c" stop-opacity=".5"/><stop offset=".6" stop-color="#2e3a1c" stop-opacity=".28"/><stop offset="1" stop-color="#2e3a1c" stop-opacity="0"/></radialGradient></defs><rect width="128" height="128" fill="url(#s)"/>'],
  punto: [64, 64, '<defs><radialGradient id="s"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="64" height="64" fill="url(#s)"/>'],
  chispa: [64, 64, '<path fill="#fff" d="M32 2Q35 29 62 32Q35 35 32 62Q29 35 2 32Q29 29 32 2Z"/>'],
};

// --- Sonido: todo hecho al momento
let ac = null; const abreAudio = () => { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); };
function tono(f0, f1, dur, vol = 0.12, tipo = 'sine', en = 0) { if (!ac) return; const t = ac.currentTime + en, o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02); }
let blanco = null; function soplo(f, q, dur, vol, en = 0) { if (!ac) return; if (!blanco) { blanco = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = blanco.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; } const t = ac.currentTime + en, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = blanco; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b).connect(g).connect(ac.destination); s.start(t, random() * 0.5, dur + 0.02); }
const NOTAS = [523, 659, 784, 1047, 880];
const son = { paso: () => soplo(420 + random() * 160, 1.2, 0.07, 0.1), salta: () => tono(320, 760, 0.22, 0.1), cae: () => soplo(260, 0.9, 0.12, 0.2), estrella: (n) => { tono(880 * 2 ** ((n % 5) / 12 * 2), 1320 * 2 ** ((n % 5) / 12 * 2), 0.16, 0.09, 'triangle'); }, nota: (i) => { tono(NOTAS[i], NOTAS[i] * 1.002, 0.6, 0.2, 'triangle'); tono(NOTAS[i] * 2, NOTAS[i] * 2, 0.3, 0.05); }, no: () => tono(300, 220, 0.25, 0.09), chof: () => { soplo(700, 0.7, 0.35, 0.4); tono(500, 140, 0.2, 0.12); }, tropiezo: () => { [420, 340, 270].forEach((f, i) => tono(f, f * 0.8, 0.12, 0.1, 'triangle', i * 0.09)); }, brillo: () => [1047, 1319, 1568, 2093].forEach((f, i) => tono(f, f, 0.4, 0.07, 'triangle', i * 0.07)), fanfarria: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tono(f, f, i === 5 ? 0.9 : 0.24, 0.14, 'triangle', i * 0.15)), mordisco: () => { soplo(1800, 1, 0.08, 0.3); soplo(1500, 1, 0.08, 0.25, 0.13); }, brinco: () => { tono(500, 900, 0.12, 0.08); tono(600, 1000, 0.12, 0.08, 'sine', 0.15); } };
const altavoz = new Audio(); let hablando = null;
const di = (n) => new Promise((ok) => { hablando?.(); altavoz.src = DATOS.voz[n]; const fin = () => { clearTimeout(tope); if (hablando === fin) hablando = null; ok(); }; hablando = fin; altavoz.onended = altavoz.onerror = fin; const tope = setTimeout(fin, 9000 / PRISA); if (PRISA > 1) { fin(); return; } altavoz.play().catch(fin); });

// --- El mundo
const FLORES = [86, 336], ESCONDITE = 272, JOYA_Z = 358, PUERTA_Z = 392, FIN = 393, TUNEL = [100, 114], DESDE = [0, 117, 250, 314]; // el tunel de flores: arcos seguidos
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
  const { A } = s, t = A - o.toca, k = t < 1.4 ? sin(t * 11) * (1 - t / 1.4) : 0, { h, z, id } = o, w = h * T[id].a, bota = id === 'seto-conejo' && t < 0.8 ? abs(sin(t * 7.8)) * 0.35 : 0, l = o.x < 0 ? 1 : -1;
  if (o.sombra) sombra(o.x, z, h > 4 ? h * 0.3 : min(w * 0.5, 1), 0.8);
  pinta(id, o.x, -0.04 + bota, z, h, { rot: o.vaiven * sin(A * 1.1 + z) + k * (h > 4 ? 0.025 : 0.07), esp: l, bri: id === 'farola' && t < 3 ? 0.35 * (1 - t / 3) : 0 });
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
    ...[[37, -3.1], [126, 3.1], [238, -3.1], [310, -3.1]].map(([z, x]) => ({ t: 'secreto', x, z })),
    ...[[14, -2.4], [36, 2.2], [52, 2.4], [78, -2.3], [118, 2.4], [152, -5.8], [180, 5.8], [210, -5.8], [236, 2.4], [262, 2.3], [285, -2.4], [314, 2.4], [348, -2.4], [368, 2.3], [380, -2.4]].map(([z, x], i) => ({ t: 'mariposa', id: i % 2 ? 'mariposa2' : 'mariposa', x, z, f: i * 2, toca: -9 })),
  ],
  mac: [macizo(FLORES[0], ['f0', 'f1', 'f2', 'f4'], 1.25), macizo(FLORES[1], ['f0', 'f1', 'f2', 'f3', 'f4'], 1.1)], cartel: [], pop: null,
  esconde: SITIOS.map(([x, id, h]) => ({ x, id, h, quien: null, p: 0, sube: 0, toca: -9, fuera: 0 })), libre: -9, amigo: -9, ax: 0, puerta: -9, cogida: false, joya: { t: -9 }, parts: [], fase: 'inicio', cam: { x: 0, y: 2.55, d: 5.3, p: 0.17 },
});
let s = nuevo(), modo = 'dedo', dedo = null, W = 1, HH = 1, fx = 1, fy = 1, res = min(devicePixelRatio || 1, 1.5), vivo = 0, tocables = [];
const parte = (o) => { if (s.parts.length < 160) s.parts.push({ t: 0, vida: 1, vx: 0, vy: 0, vz: 0, g: 0, tam: 0.12, tex: 'chispa', c: [1, 0.86, 0.3], rot: random() * 6, ...o }); };
const chispas = (x, y, z, n, o = {}) => { for (let i = 0; i < n; i++) { const a = random() * 6.28, v = 0.8 + random() * 1.8; parte({ x, y, z, vx: cos(a) * v, vy: sin(a) * v + 1, g: 2.5, vida: 0.6 + random() * 0.6, tam: 0.1 + random() * 0.14, ...o }); } };

function medidas() { W = innerWidth; HH = innerHeight; lienzo.width = W * res; lienzo.height = HH * res; const a = W / HH; fy = min(1 / Math.tan(0.43), a / Math.tan(0.47)); fx = fy / a; }
addEventListener('resize', medidas);
/** Dónde se ve en pantalla (px) un punto del mundo, y cuántos px mide allí un metro. */
function pantalla(x, y, z, ox = 0, oy = 0) { const c = s.camara, d = z - c.z, vx = x + C(z) - C(c.z) - dC(c.z) * d - c.x + ox, vy = y + H(z) - H(c.z) - c.y - 0.0001 * d * d + oy, sp = sin(c.p), cp = cos(c.p), zz = d * cp - vy * sp; return [(vx * fx / zz + 1) * W / 2, (1 - (vy * cp + d * sp) * fy / zz) * HH / 2, fy * HH / 2 / zz, zz]; }

// --- Pintar
const pon = (P) => { gl.useProgram(P.p); const c = s.camara; gl.uniform4f(P.u('cam'), c.x, c.y, c.z, c.p); gl.uniform4f(P.u('vis'), fx, fy, 0, 0); gl.uniform2f(P.u('cur'), dC(c.z), 0); };
function pinta(n, x, y, z, h, { w = h * T[n].a, px = 0.5, py = 0, rot = 0, ox = 0, oy = 0, al = 1, bri = 0, tin = [1, 1, 1], esp = 1, plano = false, lejos = null, onda = 0 } = {}) {
  if (al < 0.01) return; const u = DIBUJO.u, d = z - s.camara.z; al *= su(97, 84, d) * su(0.7, 1.7, d); if (al < 0.01) return;
  gl.uniform3f(u('pos'), x, y, z); gl.uniform4f(u('dim'), w, h, px, py); gl.uniform4f(u('giro'), rot, ox, oy, esp); gl.uniform1f(u('plano'), plano ? 1 : 0); gl.uniform1f(u('onda'), onda); gl.uniform4f(u('tin'), ...tin, al); gl.uniform2f(u('luz'), bri, lejos ?? su(24, 92, d) * 0.75);
  gl.bindTexture(gl.TEXTURE_2D, T[n].t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
const sombra = (x, z, r, al = 1) => pinta('sombra', x, 0, z, r * 1.1, { w: r * 2, px: 0.5, py: 0.5, plano: true, al });
const M = 1.45 / 270; // metros por unidad del dibujo de la princesa
// La princesa de la familia, si vienen sus piezas (tools/reino/princesa.py): medidas en la lámina; pies en y = 1275, centro en x = 1432.
const E = DATOS.ella, ALTA = 1.62, U = ALTA / 1217;
function ellaEntera(n, y, rot, ancho = 1) { const [x0, y0, x1, y1] = E[n], k = ALTA / (n === 'salta' || n === 'arriba' ? 848 : 955); pinta(`ella-${n}`, s.x, y + 0.7, s.z, (y1 - y0) * k, { w: (x1 - x0) * k * max(0.04, abs(ancho)), py: 0.7 / ((y1 - y0) * k), rot, lejos: 0 }); }
function ella() {
  const { A } = s, m = lim(s.vel / 3.2), f = s.paso, tg = A - s.giro, ce = A - s.celebra, su2 = A - s.susto, so = A - s.ultimo;
  if (tg < 0.75) { sombra(s.x, s.z, 0.34, 0.6); ellaEntera('salta', sin(tg / 0.75 * PI) * 0.55, -su(0, 1, tg / 0.75) * 2 * PI); return; }
  if (s.y > 0.12) { sombra(s.x, s.z, 0.42 * (1 - lim(s.y) * 0.4), 0.55); ellaEntera('salta', s.y - 0.1, 0.05 * sin(A * 6)); return; }
  // de frente: se da la vuelta (se estrecha y se ensancha), lo celebra y vuelve a girarse
  const frente = ce >= 0 && ce < 2.8 ? ['alegre', ce, 2.8] : su2 < 1.3 ? ['sorpresa', su2, 1.3] : s.fase === 'paseo' && s.vel < 0.05 && so > 5 && so < 8 ? ['piensa', so - 5, 3] : null;
  if (frente) { const [n, t, d] = frente, v = min(su(0, 0.22, t), su(d, d - 0.22, t)); if (v > 0.5) { const b = n === 'alegre' ? abs(sin(t * 5.5)) * 0.3 : 0.01 * sin(A * 3); sombra(s.x, s.z, 0.42, 0.9 - b); ellaEntera(n, b, n === 'alegre' ? 0.06 * sin(t * 5.5) : 0, v * 2 - 1); return; } s.vuelta = 1 - v * 2; } else s.vuelta = 1;
  const lado = lim((s.meta - s.x) * 0.5, -0.5, 0.5) * m, bote = abs(sin(f)) * 0.075 * m + 0.006 * sin(A * 2.2), rot = -lado * 0.16 + 0.03 * sin(f) * m, eje = 0.72, c = cos(rot), q = sin(rot), an = max(0.04, s.vuelta); sombra(s.x, s.z, 0.44, 0.95);
  // (px, py): por dónde gira la pieza, en la lámina; el lado derecho es el reflejo del izquierdo
  const pon1 = (n, px, py, o = {}) => { const { l = -1, sube = 0, alto = 1, esc = 1, cx = px, cy = py, r = 0, onda = 0 } = o, [x0, y0, x1, y1] = E[n], w = (x1 - x0) * U * esc, h = (y1 - y0) * U * esc * alto, a = (l > 0 ? 1432 - cx : cx - 1432) * U * an, b = (1275 - cy + sube) * U + bote - eje, fx1 = (px - x0) / (x1 - x0); pinta(`ella-${n}`, s.x, eje, s.z, h, { w: w * an, px: l > 0 ? 1 - fx1 : fx1, py: (y1 - py) / (y1 - y0), ox: a * c - b * q, oy: a * q + b * c, rot: rot + r, esp: l > 0 ? -1 : 1, onda, lejos: 0 }); };
  for (const l of [-1, 1]) { const g = sin(f + (l > 0 ? PI : 0)), k = max(0, g) * m; if (k > 0.3) pon1('suela', 1187, 905, { l, cx: 1338, cy: 1112 - 16 * k, esc: 1.437, alto: 0.8 + 0.12 * k, r: -l * 0.03 }); else pon1('pierna', 1343, 1277, { l, sube: 60 * k + min(0, g) * 4 * m - bote / U * (1 - k), r: 0 }); }
  for (const l of [-1, 1]) { const g = sin(f + (l > 0 ? 0 : PI)) * m; pon1('brazo', 1275, 668, { l, alto: 1 - 0.3 * max(0, g), r: -l * (-0.05 * m - 0.13 * g + 0.02 * sin(A * 2.2)) }); }
  pon1('cuerpo', 1432, 735, { onda: 0.022 * sin(f + 0.5) * m + 0.004 * sin(A * 1.7) + lado * 0.05 });
  pon1('pelo', 1432, 330, { sube: 5 * sin(f * 2 - 0.9) * m, r: 0.02 * sin(f - 0.4) * m + 0.01 * sin(A * 1.3), onda: 0.04 * sin(f - 0.9) * m + 0.007 * sin(A * 1.9) + lado * 0.12 });
}
function princesa() {
  if (E) { ella(); return; }
  const { A } = s, m = lim(s.vel / 3.2), f = s.paso, aire = s.y > 0.02 ? 1 : 0, tg = A - s.giro, vuelta = tg < 0.75 ? su(0, 1, tg / 0.75) * 2 * PI : 0, alto = tg < 0.75 ? sin(tg / 0.75 * PI) * 0.55 : 0;
  const ce = A - s.celebra, fiesta = ce >= 0 && ce < 2.6 ? 1 : 0, bote = abs(sin(f)) * 0.07 * m * (1 - aire) + 0.008 * sin(A * 2.4) + fiesta * abs(sin(ce * 6)) * 0.28, y = s.y + bote + alto, lado = lim((s.meta - s.x) * 0.5, -0.5, 0.5) * m, rot = -lado * 0.16 + 0.035 * sin(f) * m - vuelta;
  sombra(s.x, s.z, 0.42 * (1 - lim(y, 0, 1) * 0.4), 0.95 - lim(y) * 0.4);
  // cada pieza gira con el cuerpo alrededor de la barriga
  const eje = 150 * M, pieza = (n, ux, uy, h, o = {}) => { const a = (ux - 100) * M, b = (270 - uy) * M + 0.2 - eje, c = cos(rot), q = sin(rot); pinta(n, s.x, y + eje, s.z, h * M, { ox: a * c - b * q, oy: a * q + b * c, py: 1, lejos: 0, ...o, rot: rot + (o.rot || 0) }); };
  for (const l of [-1, 1]) { const g = sin(f + (l > 0 ? PI : 0)), arriba = (aire ? 0.55 : max(0, g) * m); pieza(arriba > 0.35 ? 'suela' : 'pierna', 100 + l * 19, 232 - arriba * 16, arriba > 0.35 ? 60 * (0.9 + 0.1 * arriba) : 90 * (1 - 0.16 * arriba) * (1 + 0.05 * min(0, g) * m), { rot: l * 0.05 * m }); }
  for (const l of [-1, 1]) { const g = sin(f + (l > 0 ? 0 : PI)) * m; pieza('brazo', 100 + l * 38, 128, 84 * (1 - 0.16 * max(0, g)), { esp: l, py: 0.95, rot: fiesta || aire ? l * (2.2 + 0.25 * sin(A * 14)) : l * (0.22 + 0.2 * m + 0.14 * g) }); }
  pieza('cuerpo', 100, 0, 270, { bri: s.moja > 0 ? 0.06 : 0 });
  for (const l of [-1, 1]) pieza('coleta', 100 + l * 52, 84, 80, { esp: l, py: 0.88, rot: l * (0.28 + 0.12 * abs(sin(f)) * m) + 0.07 * sin(f * 1 + 0.6) * m + 0.03 * sin(A * 2) - lado * 0.4 + (aire ? l * 0.5 : 0) });
}
const TUNELES = []; for (let z = TUNEL[0]; z <= TUNEL[1]; z += 2) TUNELES.push({ t: 'tunel', z });
const PINTA = {
  tunel: (o) => pinta('arco', 0, -0.1, o.z, 5, { w: 5.7, esp: o.z % 4 ? 1 : -1, bri: -0.05 }),
  estrella: (o) => { if (o.ya) return; sombra(o.x, o.z, 0.2, 0.6); pinta('estrella', o.x, o.y + 0.07 * sin(s.A * 3 + o.z), o.z, 0.5, { w: 0.5 * T.estrella.a * (0.75 + 0.25 * cos(s.A * 2.4 + o.z)), bri: 0.08 + 0.08 * sin(s.A * 5) }); },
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
  mariposa: (o) => { const t = s.A - o.toca, x = o.x + 0.35 * sin(s.A * 0.9 + o.f), y = 1.5 + 0.25 * sin(s.A * 1.7 + o.f) + (t < 1.4 ? sin(t / 1.4 * PI) * 0.8 : 0); pinta(o.id, x, y, o.z, 0.34, { w: 0.42 * (0.35 + 0.65 * abs(sin(s.A * 9 + o.f))), py: 0.5, rot: 0.25 * sin(s.A + o.f) }); tocables.push([x, y, o.z, 0.5, () => { o.toca = s.A; son.brillo(); chispas(x, y, o.z, 12, { c: [0.5, 0.75, 1] }); }]); },
  arco: ({ m }) => pinta('arco', 0, -0.1, m.z + 0.35, 5.5, { w: 5.5, bri: m.abre > 0 && s.A > m.abre ? 0.12 * sin(min(1, s.A - m.abre) * PI) : 0 }),
  macizo: ({ m }) => { const ab = m.abre > 0 ? su(0, 1.1, s.A - m.abre) : 0, activo = m === s.activo; m.flores.forEach((f, i) => {
    const l = f.va < 0 ? -1 : 1, t = s.A - f.canta, canta = t < 0.62 || (ab > 0 && s.A - m.abre < 4), k = t < 0.62 ? sin(t / 0.62 * PI) : 0, n = s.A - f.no, q = s.A - f.cambia, salta = q < 0.8 ? sin(q / 0.8 * PI) * 0.45 : 0, x = f.x + l * ab * (3.2 - abs(f.va) * 0.55), z = m.z + (salta ? (i % 2 ? -0.15 : 0.1) : 0), r = 0.03 * sin(s.A * 1.6 + i * 1.7) + (n < 0.6 ? 0.16 * sin(n * 21) * (1 - n / 0.6) : 0), h = 2.3 * (1 + 0.1 * k + (f.pista ? 0.05 * abs(sin(s.A * 4)) : 0));
    sombra(x, z, 0.4, 0.8); if (k > 0 || f.pista) pinta('punto', x, salta + h * 0.76, z, 1.9, { py: 0.5, al: 0.75 * max(k, f.pista ? 0.5 : 0), tin: [1, 0.96, 0.6] }); pinta(canta ? `${f.id}-c` : f.id, x, salta - 0.06, z, h, { rot: r, bri: 0.14 * k }); if (activo && s.fase === 'canta') tocables.push([x, 1.72, z, 0.66, () => s.tocaFlor?.(i)]); }); },
  // el cartel del cruce: dos flechas con dibujos para contar o comparar
  cartel: ({ i, z }) => { const c = s.cartel[i]; sombra(0, z, 0.4); pinta('poste', 0, -0.05, z, 2.9); if (!c) { for (const l of [-1, 1]) pinta(l < 0 ? 'flecha-i' : 'flecha-d', l * -0.02, l < 0 ? 2.02 : 2.12, z - 0.02, 1.36, { px: l < 0 ? 1 : 0, py: 0.5 }); return; }
    for (const l of [-1, 1]) { const f = c[l], n = s.A - f.no, si = f.si > 0 ? sin(min(1, (s.A - f.si) / 0.7) * PI) : 0, y = l < 0 ? 2.02 : 2.12, r = n < 0.6 ? 0.1 * sin(n * 21) * (1 - n / 0.6) : 0, luz = f.pista ? 0.12 + 0.12 * sin(s.A * 5) : 0; pinta(l < 0 ? 'flecha-i' : 'flecha-d', l * -0.02, y, z - 0.02, 1.36 * (1 + 0.1 * si), { px: l < 0 ? 1 : 0, py: 0.5, rot: r, bri: luz + 0.2 * si });
      const pocos = i === 2, col = pocos ? 3 : Math.ceil(f.que.length / 2); f.que.forEach((id, j) => { const fila = j < col ? 0 : 1, enFila = fila ? f.que.length - col : col, x = (j - fila * col - (enFila - 1) / 2) * (pocos ? 0.6 : 0.5), u = s.pop && s.pop.l === l && s.pop.i === j ? sin(min(1, (s.A - s.pop.t) / 0.7) * PI) : 0; pinta(id, 0, y, z - 0.05, (pocos ? 0.6 : 0.42) * (1 + 0.7 * u), { ox: l * 0.98 + x, oy: (!pocos ? (fila ? -0.25 : 0.21) : 0) + l * x * 0.05, py: 0.5, rot: r, bri: 0.15 * u }); });
      if (s.fase === 'elige' && s.cual === i) tocables.push([l * 1.05, y, z, 1.05, () => s.tocaFlecha?.(l)]); } },
  // el escondite: el animal sube por detrás de su mata y se vuelve a esconder
  sitio: ({ e, z }) => { const t = s.A - e.toca, r = t < 0.7 ? 0.07 * sin(t * 22) * (1 - t / 0.7) : e.pista ? 0.03 * sin(s.A * 9) : 0, aparta = e.x ? 0 : su(0, 2, s.A - s.libre) * (s.libre > 0) * 5.4, x = e.x - aparta; if (e.quien && e.p > 0.02) pinta(e.quien, x, mez(0.1, e.h * 0.66, e.p) + (e.visto ? abs(sin(s.A * 5)) * 0.12 : 0), z + 0.12, 0.95, { al: su(0.02, 0.25, e.p) }); sombra(x, z, 0.8); pinta(e.id, x, -0.04, z, e.h, { rot: r, bri: e.pista ? 0.08 + 0.08 * sin(s.A * 5) : 0 }); if (s.fase === 'busca') tocables.push([x, e.h * 0.55, z, 0.85, () => s.tocaSitio?.(e)]); },
  // el conejito amigo: va a su lado, de espaldas como ella
  amigo: () => { const t = s.A - s.amigo, k = su(0, 1.1, t), ce = s.A - s.celebra, m = lim(s.vel / 3.2), x = mez(s.amigoDe.x, s.ax, k), z = s.z + 0.2, y = k < 1 ? sin(k * PI) * 1 : ce >= 0 && ce < 2.8 ? abs(sin(ce * 6)) * 0.35 : abs(sin(s.paso * 0.8)) * 0.22 * m + s.y * 0.8, n = k < 1 || (ce >= 0 && ce < 2.8) ? 'con-salta' : m > 0.3 ? 'con-corre' : 'con-espalda'; sombra(x, z, 0.3, 0.8 - 0.4 * lim(y)); pinta(n, x, y, z, 0.86, { esp: n === 'con-corre' && floor(s.paso * 0.8 / PI) % 2 ? -1 : 1, rot: 0.03 * sin(s.A * 2), lejos: 0 }); },
  joya: () => { if (s.cogida) return; const t = s.A - s.joya.t, k = s.joya.t > 0 ? su(0, 0.9, t) : 0, y = mez(1.1, 2.55, k) + 0.08 * sin(s.A * 2.2), h = mez(0.8, 1.15, k); sombra(0, JOYA_Z, 0.4, 0.7); for (let i = 0; i < 2; i++) pinta('chispa', 0, y, JOYA_Z + 0.02, 2.4 + 0.3 * sin(s.A * 3 + i), { py: 0.5, rot: s.A * (i ? -0.5 : 0.4) + i, al: 0.3 + 0.35 * k, tin: [1, 0.93, 0.6] }); pinta('joya-1', 0, y, JOYA_Z, h, { py: 0.5, w: h * T['joya-1'].a * (0.9 + 0.1 * cos(s.A * 1.6)), bri: 0.08 + 0.08 * sin(s.A * 4) }); },
};
// El castillo: de lejos va pegado al horizonte y crece poco a poco; al llegar a la joya ya está en su sitio, al final del camino. k = altura en metros.
const CAS = { k: 15.8, w: 1627 / 1655, base: 30 / 1655, puerta: [(847 - 155) / 1627, (1782 - 1754) / 1655, (1088 - 155) / 1627, (1782 - 1470) / 1655] };
function castillo(ny, giro, a) {
  const [px, py, m] = pantalla(0, 0, PUERTA_Z), v = su(JOYA_Z - 46, JOYA_Z - 2, s.z), lh = mez(0.36, 0.72, su(0, JOYA_Z, s.z)) * min(1, a * 1.1), h = mez(lh, CAS.k * m / HH * 2, v), w = h * CAS.w / a, x = mez(-giro * fx * 0.9, px / W * 2 - 1, v), y = mez(ny - 0.03, 1 - 2 * py / HH - CAS.base * h, v);
  const plano = (n, x0, y0, x1, y1, al) => { gl.uniform1f(PLANO.u('al'), al); gl.bindTexture(gl.TEXTURE_2D, T[n].t); gl.uniform4f(PLANO.u('r'), x - w / 2 + w * x0, y + h * y0, x - w / 2 + w * x1, y + h * y1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  gl.useProgram(PLANO.p); gl.uniform4f(PLANO.u('z'), 0, 0, 1, 1); plano('castillo', 0, 0, 1, 1, mez(0.92, 1, v));
  if (s.puerta > 0) { const [x0, y0, x1, y1] = CAS.puerta, k = su(0, 1.7, s.A - s.puerta), ancho = cos(k * 1.28); plano('puerta-luz', x0, y0, x1, y1, 1); plano('puerta', x0, y0, x0 + (x1 - x0) * ancho, y1, 1); }
}
function cuadro() {
  const { A } = s; gl.viewport(0, 0, lienzo.width, lienzo.height); tocables = [];
  usa(CUAD);
  // cielo y castillo, pegados al horizonte
  const c = s.camara, [, hy] = pantalla(0, 0, c.z + 88), ny = 1 - 2 * hy / HH, giro = dC(c.z) * 0.55, a = W / HH, alto = max(1.02 - ny, 0.5, 1.64 * a / T.cielo.a) + 0.08, ancho = alto * HH / 2 * T.cielo.a / W;
  gl.useProgram(PLANO.p); gl.uniform1f(PLANO.u('al'), 1); gl.bindTexture(gl.TEXTURE_2D, T.cielo.t); gl.uniform4f(PLANO.u('r'), -1, ny - 0.08, 1, ny - 0.08 + alto); gl.uniform4f(PLANO.u('z'), 0.5 - 0.5 / ancho + giro * 0.25, 0, 0.5 + 0.5 / ancho + giro * 0.25, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  pon(SUELO); gl.bindTexture(gl.TEXTURE_2D, T.suelo.t); usa(MALLA); gl.drawArrays(gl.TRIANGLES, 0, tri.length / 2);
  usa(CUAD); pon(DIBUJO); for (const o of DECO.filter((q) => q.z > PUERTA_Z - 1 && q.z < c.z + 97).sort((p, q) => q.z - p.z)) deco(o); // lo de detrás del castillo, antes que él
  castillo(ny, giro, a);
  usa(CUAD); pon(DIBUJO);
  const ve = (o) => o.z > c.z + 0.7 && o.z < c.z + 97, lista = DECO.filter((o) => ve(o) && o.z <= PUERTA_Z - 1);
  for (const o of s.cosas) if (ve(o)) lista.push(o);
  for (const o of [{ t: 'joya', z: JOYA_Z }, ...TUNELES, ...s.mac.map((m) => ({ t: 'macizo', z: m.z, m })), ...s.mac.map((m) => ({ t: 'arco', z: m.z + 0.35, m })), ...CRUCES.map((q, i) => ({ t: 'cartel', z: q + 6, i })), ...s.esconde.map((e) => ({ t: 'sitio', z: ESCONDITE + (e.x ? 0 : su(0, 2, s.A - s.libre) * (s.libre > 0) * 2.5), e }))]) if (ve(o)) lista.push(o);
  lista.push({ t: 'ella', z: s.z }); if (s.amigo > 0) lista.push({ t: 'amigo', z: s.z + 0.2 }); lista.sort((p, q) => (q.t === 'charco') - (p.t === 'charco') || q.z - p.z);
  for (const o of lista) { if (o.t === 'ella') princesa(); else if (o.t) PINTA[o.t](o); else deco(o); }
  for (const p of s.parts) { const k = p.t / p.vida; pinta(p.tex, p.x, p.y, p.z, p.tam * (1 - 0.5 * k), { py: 0.5, al: 1 - k * k, tin: p.c, rot: p.rot, lejos: 0 }); }
}

// --- Cada fotograma
/** Suma estrellas al contador, con su saltito. */
const suma = (n) => { s.n += n; $('cuenta').textContent = s.n; $('estrellas').animate?.([{ scale: 1.25 }, { scale: 1 }], 220); };
const dentro = () => s.z > TUNEL[0] - 2 && s.z < TUNEL[1] + 0.5;
function avanza(dt) {
  s.A += dt; const { A } = s;
  const tope = s.fase === 'paseo' || s.fase === 'entra' ? s.tope : s.z, quiere = s.fase === 'entra' || s.fase === 'paseo' && (modo === 'sola' || dedo || s.guia) && A - s.giro > 0.8;
  s.vel = mez(s.vel, quiere ? 4.3 * lim((tope - s.z) / 1.6, 0.12) : 0, 1 - exp(-dt * (quiere ? 5 : 9)));
  if (A - s.giro < 0.75) s.vel = max(s.vel, 2.2);
  const antes = s.paso; s.z = min(tope, s.z + s.vel * dt); s.paso += dt * s.vel * 2.55; if (s.y <= 0.02 && s.vel > 0.6 && Math.floor(antes / PI) !== Math.floor(s.paso / PI)) { son.paso(); if (random() < 0.7) parte({ tex: 'punto', x: s.x + (random() - 0.5) * 0.3, y: 0.05, z: s.z - 0.2, vy: 0.35, vida: 0.5, tam: 0.28, c: [0.88, 0.8, 0.64] }); }
  s.x += (s.meta - s.x) * (1 - exp(-dt * (s.fase === 'paseo' ? 5 * lim(s.vel / 2) : 4)));
  if (s.y > 0 || s.vy > 0) { s.vy -= 11.5 * dt; s.y = max(0, s.y + s.vy * dt); if (s.y === 0) { s.vy = 0; son.cae(); chispas(s.x, 0.05, s.z, 5, { tex: 'punto', c: [0.88, 0.8, 0.64], g: 1, tam: 0.2 }); } }
  s.moja = max(0, s.moja - dt); if (s.vel > 0.1 || s.fase !== 'paseo' || A - s.ultimo > 14) s.ultimo = A;
  // hasta dónde puede ir a los lados: en un cruce, por la rama que ha elegido
  if (s.fase === 'paseo') { const b = s.rama * B(s.z), a = dentro() ? 0.8 : mez(1.65, 1.1, B(s.z) / ANCHO); s.meta = lim(s.quiso + (s.rama && abs(s.quiso - b) > 2.2 ? b - s.quiso : 0), b - a, b + a); if (s.rama && s.z > CRUCES[s.cual] + 24) { s.rama = 0; s.quiso = s.x; } } else s.quiso = s.meta;
  const ladoA = s.x - s.rama * B(s.z) > 0.3 ? -1 : s.x - s.rama * B(s.z) < -0.3 ? 1 : s.ladoA || 1; s.ladoA = ladoA; if (s.amigo > 0) s.ax += (s.x + ladoA * 0.95 - s.ax) * (1 - exp(-dt * 3));
  for (const m of s.mac) for (const f of m.flores) f.x += (f.va - f.x) * (1 - exp(-dt * 3)); for (const e of s.esconde) e.p += (e.sube - e.p) * (1 - exp(-dt * 6));
  if (dentro()) { if (random() < dt * 9) parte({ tex: 'punto', x: (random() - 0.5) * 3, y: 3.6, z: s.z + random() * 6 - 1, vx: (random() - 0.5) * 0.5, vy: -0.7, vida: 3, tam: 0.1, c: [1, 0.68, 0.8] }); } // pétalos del túnel
  let pista = false;
  for (const o of s.cosas) {
    const d = o.z - s.z;
    if (o.t === 'estrella' && !o.ya && abs(d) < 0.5 && abs(o.x - s.x) < 0.75 && abs(o.y - s.y - 0.55) < 0.75) { o.ya = 1; suma(1); son.estrella(s.n); chispas(o.x, o.y + 0.2, o.z, 9); }
    if (o.t === 'tronco' && !o.ya) { if (d > 0 && d < 6.5) { pista = true; if (!s.avisada && d < 5.5) { s.avisada = true; di('salta'); } } if (d < 0.35 && d > -0.6) { o.ya = 1; if (s.y < 0.3) { s.giro = A; son.tropiezo(); chispas(s.x, 0.7, s.z, 12); } } }
    if (o.t === 'seta' && abs(d) < 0.45 && abs(o.x - s.x) < 0.8 && s.y < 0.7 && s.vy <= 0 && A - o.toca > 0.6) { o.toca = A; s.y = 0.55; s.vy = 6.6; son.salta(); son.brillo(); chispas(o.x, 0.8, o.z, 16, { c: [1, 0.6, 0.75] }); }
    if (o.t === 'charco' && !o.ya && abs(d) < 0.45) { if (abs(o.x - s.x) < 0.85 && s.y < 0.1) { o.ya = 1; s.moja = 1; son.chof(); chispas(s.x, 0.1, s.z, 22, { tex: 'punto', c: [0.62, 0.83, 0.97], tam: 0.17, g: 7, vy: 3 + random() }); s.vy = 1.6; } }
    if (o.t === 'bicho' && !o.huye && d < 1.2 && d > -2) { o.huye = A; son.brinco(); }
    if (o.t === 'topo' && o.sale < 0 && d < 11 && d > 0) { o.sale = A; chispas(o.x, 0.2, o.z, 14, { tex: 'punto', c: [0.6, 0.45, 0.3], tam: 0.16, g: 5 }); soplo(300, 0.8, 0.25, 0.25); }
  }
  $('salta').classList.toggle('late', pista && s.y === 0); $('salta').hidden = s.fase !== 'paseo';
  for (const p of s.parts) { p.t += dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } s.parts = s.parts.filter((p) => p.t < p.vida);
  // la cámara: detrás de ella, o mirando lo que corta el paso
  s.focoX = C(s.focoZ + 5) - C(s.focoZ) - dC(s.focoZ) * 5; const f = s.foco = mez(s.foco, s.focoA, 1 - exp(-dt * 2.6)), k = s.cam, corre = lim(s.vel / 4.3);
  k.d = mez(k.d, 5.3 + 0.5 * corre, 1 - exp(-dt * 2)); k.x = mez(k.x, s.x * 0.6, 1 - exp(-dt * 3));
  s.camara = { x: mez(k.x, s.focoX || 0, f), y: mez(k.y + s.y * 0.15, s.focoY ?? 1.9, f), z: mez(s.z - k.d, s.focoZ, f), p: mez(k.p, s.focoP ?? 0.06, f) };
}

// --- La historia
const sigue = (v) => v === vivo;
const hasta = (ok, v) => new Promise((r) => { const mira = () => (!sigue(v) || ok() ? r() : setTimeout(mira, 40)); mira(); });
async function llega(z, v) { s.tope = z; s.fase = 'paseo'; await hasta(() => s.z >= z - 0.15, v); s.guia = false; }
const baraja = (l) => { const m = [...l]; for (let i = m.length - 1; i > 0; i--) { const j = floor(random() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; } return m; };
const mira = (z, y, x = 0, p = 0.06) => { s.meta = x; s.focoZ = z; s.focoY = y; s.focoP = p; s.focoA = 1; }; // x: dónde se pone ella, para no tapar nada
/** La melodía: repite lo que cantan las flores. Si cambian de sitio, tras cantar se mueven y hay que seguirlas con la vista. */
async function pruebaFlores(v, n, largos, cambian) {
  const m = s.mac[n]; s.activo = m; s.fase = 'flores'; mira(m.z - 6, 2.5, n ? -0.42 : 0, 0.13); await di(cambian ? 'arco2' : 'arco'); if (!sigue(v)) return;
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
  m.abre = s.A; son.fanfarria(); s.celebra = s.A; for (const f of F) chispas(f.x, 1.7, m.z, 14); await di('abre'); await espera(0.4); s.focoA = 0; return fallos;
}
/** Un cruce: el cartel dice qué hay en cada camino, y la voz por cuál hay que ir. */
const DIBUJOS = [() => [Array(4).fill('c-mariquita'), Array(random() < 0.5 ? 3 : 5).fill('c-mariquita')], () => [Array(6).fill('c-seta'), Array(random() < 0.5 ? 4 : 5).fill('c-seta')], () => [['c-tulipan', 'c-mariquita', 'c-margarita'], baraja(['c-tulipan', 'c-pina', 'c-margarita'])]];
async function pruebaCruce(v, i) {
  const l = random() < 0.5 ? -1 : 1, [si, no] = DIBUJOS[i](), lado = (que) => ({ que, no: -9, si: -9, pista: false }); s.cual = i; s.cartel[i] = { [l]: lado(si), [-l]: lado(no) }; s.bueno = l; let fallos = 0, ult = 0, elegido = 0, ayuda = false;
  s.fase = 'cartel'; mira(CRUCES[i] - 1, 2.15); await di(`cruce${i + 1}`); if (!sigue(v)) return; s.fase = 'elige'; ult = s.A;
  s.tocaFlecha = (q) => { const f = s.cartel[i][q]; ult = s.A; if (q === l) { f.si = s.A; f.pista = false; elegido = 1; s.fase = 'cartel'; } else { f.no = s.susto = s.A; son.no(); fallos++; ayuda = true; s.fase = 'cartel'; } };
  while (!elegido && sigue(v)) {
    if (ayuda || s.A - ult > 14) { // al primer fallo, la pregunta otra vez; al segundo, se explica contando
      const mucho = fallos >= 2 || !ayuda; ayuda = false; s.fase = 'cartel'; await espera(0.6);
      if (mucho && i < 2) { await di('cuenta'); for (let j = 0; j < si.length && sigue(v); j++) { s.pop = { l, i: j, t: s.A }; son.nota(j % 5); await di(`n${j + 1}`); await espera(0.25); } s.cartel[i][l].pista = true; } else if (mucho) { s.pop = { l: -l, i: no.indexOf('c-pina'), t: s.A }; await di('pina'); s.cartel[i][l].pista = true; } else { await di('casi2'); if (sigue(v)) await di(`cruce${i + 1}`); }
      s.pop = null; if (!sigue(v)) return; s.fase = 'elige'; ult = s.A;
    } await espera(0.05);
  }
  s.tocaFlecha = null; if (!sigue(v)) return; son.brillo(); s.celebra = s.A; chispas(l, 2.1, CRUCES[i] + 6, 20); await di('bien'); await espera(1); s.focoA = 0; s.rama = l; s.quiso = l * ANCHO;
}
/** El escondite: se asoman, se esconden, y hay que acordarse de dónde está cada uno. Luego se cambian de sitio. */
async function pruebaEscondite(v) {
  s.fase = 'esconde'; mira(ESCONDITE - 9.3, 2.6, -0.66, 0.11); const E4 = baraja(['erizo', 'ardilla', 'rana', 'pajaro']); await di('esconde'); if (!sigue(v)) return;
  for (const ronda of [0, 1]) {
    if (ronda) { await di('otravez'); if (!sigue(v)) return; }
    for (const e of s.esconde) { e.sube = 0; e.visto = false; } await espera(0.6); const donde = baraja(s.esconde); s.esconde.forEach((e) => { e.quien = null; }); E4.forEach((q, i) => { donde[i].quien = q; });
    for (const e of donde) if (e.quien) { e.sube = 1; son.brinco(); await espera(ronda ? 0.35 : 0.6); if (!sigue(v)) return; } await espera(ronda ? 1.8 : 2.4); for (const e of s.esconde) e.sube = 0; await espera(0.8); if (!sigue(v)) return;
    for (const quien of E4.slice(ronda * 2, ronda * 2 + 2)) {
      let fallos = 0, ya = false, ult = 0; const e0 = s.esconde.find((e) => e.quien === quien); s.busco = quien; s.fase = 'esconde'; await di(quien); if (!sigue(v)) return; s.fase = 'busca'; ult = s.A;
      s.tocaSitio = (e) => { ult = s.A; e.toca = s.A; if (e === e0) { ya = true; e.pista = false; e.sube = 1; e.visto = true; s.fase = 'esconde'; son.brillo(); chispas(e.x, e.h, ESCONDITE - 0.1, 18); } else if (!e.visto) { son.no(); fallos++; s.susto = s.A; if (fallos >= 2) e0.pista = true; const v2 = v; if (e.quien) { e.sube = 0.75; setTimeout(() => { if (sigue(v2) && !e.visto) e.sube = 0; }, 700 / PRISA); } di('ahino'); } };
      while (!ya && sigue(v)) { if (s.A - ult > 9) { e0.pista = true; ult = s.A; di(quien); } if (e0.pista) e0.sube = 0.3 + 0.2 * sin(s.A * 3); await espera(0.05); }
      s.tocaSitio = null; if (!sigue(v)) return; e0.sube = 1; await di('visto'); await espera(0.5);
    }
  }
  for (const e of s.esconde) if (e.quien) { e.sube = 1; e.visto = true; } son.fanfarria(); s.celebra = s.A; s.libre = s.A; for (const e of s.esconde) chispas(e.x, 1.4, ESCONDITE, 10); await di('todos'); await espera(1.6); s.focoA = 0;
}
async function empieza(como, desde = 0) {
  abreAudio(); modo = como; const v = ++vivo; s = nuevo(); s.z = DESDE[desde]; if (desde) s.mac[0].abre = 1e-3; s.camara = { x: 0, y: 2.55, z: s.z - 5.3, p: 0.17 }; muestra = [];
  $('cuenta').textContent = '0'; $('luz').classList.remove('va'); $('portada').hidden = true; $('mandos').hidden = false; document.body.dataset.modo = como;
  s.fase = 'saluda'; di('dedo'); await espera(0.6);
  const pasos = [
    async () => { await llega(FLORES[0] - 1.5, v); if (sigue(v)) await pruebaFlores(v, 0, [3, 4], false); },
    async () => { for (let i = 0; i < 3 && sigue(v); i++) { await llega(CRUCES[i] + 2.5, v); if (sigue(v)) await pruebaCruce(v, i); } },
    async () => { await llega(ESCONDITE - 4.4, v); if (sigue(v)) await pruebaEscondite(v); },
    async () => { await llega(FLORES[1] - 1.5, v); if (sigue(v)) await pruebaFlores(v, 1, [3, 4], true); },
  ];
  for (const f of pasos.slice(desde)) { if (!sigue(v)) return; await f(); }
  if (!sigue(v)) return; await llega(JOYA_Z - 1.7, v); if (!sigue(v)) return;
  s.fase = 'joya'; mira(JOYA_Z - 6, 2.2); s.joya.t = s.celebra = s.A; son.fanfarria(); for (let i = 0; i < 4; i++) setTimeout(() => sigue(v) && chispas((random() - 0.5) * 2, 1.8, JOYA_Z, 16), i * 350);
  await di('joya'); await espera(0.8); if (!sigue(v)) return;
  s.cogida = true; s.focoA = 0; di('castillo'); await llega(PUERTA_Z - 6, v); if (!sigue(v)) return;
  // la puerta se abre, la cámara baja y entra detrás de ella
  s.fase = 'puerta'; mira(PUERTA_Z - 12.5, 2); await espera(0.9); if (!sigue(v)) return; s.puerta = s.A; son.fanfarria(); s.celebra = s.A; for (let i = 0; i < 3; i++) setTimeout(() => sigue(v) && chispas((random() - 0.5) * 2, 1.6, PUERTA_Z - 0.5, 16), i * 300);
  await espera(2.8); if (!sigue(v)) return; s.fase = 'entra'; s.tope = PUERTA_Z - 0.6; await espera(0.9); s.focoZ = PUERTA_Z - 5; s.focoY = 1.7; await espera(0.9); if (!sigue(v)) return; $('luz').classList.add('va'); await espera(1.5); if (!sigue(v)) return;
  const ms = muestra.reduce((a, b) => a + b, 0) / muestra.length, malos = muestra.filter((x) => x > 40).length / muestra.length * 100;
  $('fluidez').textContent = `Fluidez: ${Math.round(1000 / ms)} imágenes por segundo · tirones: ${malos.toFixed(1).replace('.', ',')} % · nitidez ${res.toFixed(2).replace('.', ',')}`; $('mandos').hidden = true; $('portada').hidden = false; s.fase = 'fin';
}
let muestra = [], ultimo = 0, lentos = 0;
function bucle(t) {
  requestAnimationFrame(bucle); const ms = t - ultimo; ultimo = t; if (ms <= 0) return;
  if (ms < 300 && s.fase !== 'inicio' && s.fase !== 'fin') { muestra.push(ms); lentos = lentos * 0.985 + (ms > 24 ? 0.015 : 0); if (lentos > 0.6 && res > 0.8 && muestra.length > 90) { res = max(0.75, res * 0.85); lentos = 0; medidas(); } }
  let q = min(ms / 1000, 0.05) * PRISA; while (q > 0) { avanza(min(q, 0.034)); q -= 0.034; } cuadro();
}

// --- El dedo: mientras lo mantiene, anda hacia él; un gesto hacia arriba (o el botón) salta
const salta = () => { if (s.fase !== 'paseo' || s.y > 0.02 || s.A - s.giro < 0.75) return; s.vy = 4.7; s.y = 0.03; son.salta(); };
const lleva = (e) => { const [, , px] = pantalla(0, 0, s.z), [cx] = pantalla(0, 0, s.z); if (s.fase === 'paseo') s.quiso = lim((e.clientX - cx) / px, -5, 5); };
lienzo.addEventListener('pointerdown', (e) => {
  abreAudio(); let mejor = null; for (const [x, y, z, r, f] of tocables) { const [a, b, m, d] = pantalla(x, y, z); if (d < 0.8) continue; const q = hypot(a - e.clientX, b - e.clientY) / max(r * m, 38); if (q < 1 && (!mejor || q < mejor[0])) mejor = [q, f]; }
  if (mejor) { mejor[1](); if (s.fase !== 'paseo') return; } // mientras pasea, tocar algo no le impide andar
  if (dedo && e.pointerId !== dedo.id) return salta(); // el segundo dedo, salta
  dedo = { id: e.pointerId, y: e.clientY, t: e.timeStamp }; lienzo.setPointerCapture?.(e.pointerId); lleva(e);
});
lienzo.addEventListener('pointermove', (e) => { if (!dedo || e.pointerId !== dedo.id) return; if (dedo.y - e.clientY > 55 && e.timeStamp - dedo.t < 320) { salta(); dedo.y = -1e4; } else if (e.timeStamp - dedo.t > 320) { dedo.y = e.clientY; dedo.t = e.timeStamp; } lleva(e); });
for (const t of ['pointerup', 'pointercancel']) lienzo.addEventListener(t, (e) => { if (dedo?.id === e.pointerId) dedo = null; });
$('salta').addEventListener('pointerdown', (e) => { e.preventDefault(); abreAudio(); salta(); });
addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'ArrowUp') salta(); if (e.key === 'ArrowLeft') s.quiso = max(-4, s.meta - 1.3); if (e.key === 'ArrowRight') s.quiso = min(4, s.meta + 1.3); if (e.key === 'w') s.guia = !s.guia; });
addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { dedo = null; altavoz.pause(); ac?.suspend(); } else ac?.resume(); });
for (const b of document.querySelectorAll('[data-como]')) b.addEventListener('click', () => empieza(b.dataset.como, +(b.dataset.desde || 0)));

(async () => {
  await Promise.all([...Object.entries(DATOS.img).map(async ([n, u]) => { const i = new Image(); i.src = u; await i.decode(); textura(n, i, n === 'suelo' || n === 'cielo'); }), ...Object.entries(PIEZAS).map(([n, [w, h, d]]) => deSvg(n, w, h, d))]);
  s.camara = { x: 0, y: 2.55, z: -5.3, p: 0.17 }; medidas(); document.body.dataset.listo = '1'; requestAnimationFrame(bucle);
})().catch((e) => { $('fluidez').textContent = `No se ha podido abrir: ${e.message}`; });
window.paseo = { FLORES, CRUCES, ESCONDITE, B,  get s() { return s; }, prisa: (n) => { PRISA = n; }, empieza, pantalla, salta, toca: () => tocables, coge: (x) => { dedo = x; } };
