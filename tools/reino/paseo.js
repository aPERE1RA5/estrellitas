// Paseo de prueba del Reino: un camino en profundidad (como un libro desplegable) por el que anda la princesa, vista de espaldas.
// Prototipo suelto: no está en la app. Se monta con tools/reino/monta.mjs, que mete dentro los dibujos y las voces (DATOS).
const { sin, cos, abs, min, max, PI, hypot, exp, random } = Math;
const lim = (v, a = 0, b = 1) => max(a, min(b, v)), mez = (a, b, k) => a + (b - a) * k, su = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const $ = (id) => document.getElementById(id), espera = (s) => new Promise((r) => setTimeout(r, s * 1000 / PRISA));
let PRISA = 1; // las pruebas lo suben

// --- WebGL: el suelo (una malla) y los dibujos (rectángulos de pie, siempre de frente)
const lienzo = $('lienzo'), gl = lienzo.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
const CURVA = `uniform vec4 cam;uniform vec4 vis;uniform vec2 cur;
float C(float z){return 6.5*sin(z*.045)+2.6*sin(z*.083+1.);} float H(float z){return .12*sin(z*.09+.6);}
vec4 mira(vec3 p,vec2 o){float d=p.z-cam.z;vec3 v=vec3(p.x+C(p.z)-C(cam.z)-cur.x*d-cam.x+o.x,p.y+H(p.z)-H(cam.z)-cam.y-.0001*d*d+o.y,d);
float s=sin(cam.w),c=cos(cam.w);float z=v.z*c-v.y*s;return vec4(v.x*vis.x,(v.y*c+v.z*s)*vis.y,z*.01-.1,z);}`;
const prog = (v, f) => {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
  gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p);
  const u = {}; return { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) };
};
const NIEBLA = 'vec3(.915,.93,.835)';
const SUELO = prog(`precision highp float;attribute vec2 q;varying vec2 uv;varying float d,lx;${CURVA}void main(){d=q.y;lx=q.x;vec3 p=vec3(q.x,0.,cam.z+q.y);uv=vec2(p.x/12.+.5,-p.z/12.);gl_Position=mira(p,vec2(0.));}`,
  `precision highp float;varying vec2 uv;varying float d,lx;uniform sampler2D t;void main(){float a=abs(lx);vec2 w=uv;if(a>5.)w.x=.02+.14*abs(fract(a/7.)*2.-1.);vec3 c=texture2D(t,w).rgb;c=mix(c,mix(vec3(.87,.79,.63),vec3(.60,.72,.36),smoothstep(2.1,2.7,a)),smoothstep(12.,34.,d)*.85);c*=.93+.07*smoothstep(3.,16.,d);gl_FragColor=vec4(mix(c,vec3(.80,.86,.66),smoothstep(22.,92.,d)*.72),1.);}`);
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
  tallo: [60, 200, `<path ${LINEA} fill="none" stroke="#5f8f3e" stroke-width="9" d="M30 200Q22 100 30 0"/><path ${LINEA} fill="#8fbf5e" stroke="#4f7a32" stroke-width="3" d="M27 140Q-2 130 4 96Q28 104 27 140ZM27 112Q58 104 54 70Q28 78 27 112Z"/>`],
  bocadillo: [320, 220, '<g fill="#fffdf6" stroke="#c8b79a" stroke-width="5"><circle cx="66" cy="196" r="11"/><circle cx="92" cy="172" r="16"/><path d="M60 126Q14 118 24 76Q30 46 66 46Q84 10 130 20Q170 -2 206 22Q256 12 272 50Q314 62 300 104Q290 142 244 136Q210 162 170 144Q120 166 60 126Z"/></g>'],
  sombra: [128, 128, '<defs><radialGradient id="s"><stop offset="0" stop-color="#2e3a1c" stop-opacity=".5"/><stop offset=".6" stop-color="#2e3a1c" stop-opacity=".28"/><stop offset="1" stop-color="#2e3a1c" stop-opacity="0"/></radialGradient></defs><rect width="128" height="128" fill="url(#s)"/>'],
  punto: [64, 64, '<defs><radialGradient id="s"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="64" height="64" fill="url(#s)"/>'],
  chispa: [64, 64, '<path fill="#fff" d="M32 2Q35 29 62 32Q35 35 32 62Q29 35 2 32Q29 29 32 2Z"/>'],
};

// --- Sonido: todo hecho al momento
let ac = null; const abreAudio = () => { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); };
function tono(f0, f1, dur, vol = 0.12, tipo = 'sine', en = 0) { if (!ac) return; const t = ac.currentTime + en, o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02); }
let blanco = null; function soplo(f, q, dur, vol, en = 0) { if (!ac) return; if (!blanco) { blanco = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = blanco.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; } const t = ac.currentTime + en, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = blanco; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b).connect(g).connect(ac.destination); s.start(t, random() * 0.5, dur + 0.02); }
const NOTAS = [523, 659, 784, 1047];
const son = { paso: () => soplo(420 + random() * 160, 1.2, 0.07, 0.1), salta: () => tono(320, 760, 0.22, 0.1), cae: () => soplo(260, 0.9, 0.12, 0.2), estrella: (n) => { tono(880 * 2 ** ((n % 5) / 12 * 2), 1320 * 2 ** ((n % 5) / 12 * 2), 0.16, 0.09, 'triangle'); }, nota: (i) => { tono(NOTAS[i], NOTAS[i] * 1.002, 0.6, 0.2, 'triangle'); tono(NOTAS[i] * 2, NOTAS[i] * 2, 0.3, 0.05); }, no: () => tono(300, 220, 0.25, 0.09), chof: () => { soplo(700, 0.7, 0.35, 0.4); tono(500, 140, 0.2, 0.12); }, tropiezo: () => { [420, 340, 270].forEach((f, i) => tono(f, f * 0.8, 0.12, 0.1, 'triangle', i * 0.09)); }, brillo: () => [1047, 1319, 1568, 2093].forEach((f, i) => tono(f, f, 0.4, 0.07, 'triangle', i * 0.07)), fanfarria: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tono(f, f, i === 5 ? 0.9 : 0.24, 0.14, 'triangle', i * 0.15)), mordisco: () => { soplo(1800, 1, 0.08, 0.3); soplo(1500, 1, 0.08, 0.25, 0.13); }, brinco: () => { tono(500, 900, 0.12, 0.08); tono(600, 1000, 0.12, 0.08, 'sine', 0.15); } };
const altavoz = new Audio(); let hablando = null;
const di = (n) => new Promise((ok) => { hablando?.(); altavoz.src = DATOS.voz[n]; const fin = () => { clearTimeout(tope); if (hablando === fin) hablando = null; ok(); }; hablando = fin; altavoz.onended = altavoz.onerror = fin; const tope = setTimeout(fin, 9000 / PRISA); if (PRISA > 1) { fin(); return; } altavoz.play().catch(fin); });

// --- El mundo
const FLORES_Z = 56, UNI_Z = 116, JOYA_Z = 158, PUERTA_Z = 199, FIN = 200, TUNEL = [120, 134]; // el tunel de flores: arcos seguidos
const C = (z) => 6.5 * sin(z * 0.045) + 2.6 * sin(z * 0.083 + 1), dC = (z) => 6.5 * 0.045 * cos(z * 0.045) + 2.6 * 0.083 * cos(z * 0.083 + 1), H = (z) => 0.12 * sin(z * 0.09 + 0.6);
let azar = 7; const rnd = () => { azar = (azar * 16807) % 2147483647; return azar / 2147483647; };
const DECO = [];
// Lo que crece y lo que hay a los lados. Las flores, pegadas al camino; luego los setos y las cosas del jardín; detrás, los árboles.
const uno = (l) => l[Math.floor(rnd() * l.length)], ALTO = { rosal: 1.25, tulipanes: 0.85, lavanda: 1.15, girasoles: 1.75, hortensias: 1.2, 'seto-conejo': 1.8, cerezo: 5.2, columpio: 5.8, manzano: 4.8, cipres: 4.8 };
const planta = (id, x, z, k = 0.88 + rnd() * 0.28) => DECO.push({ id, x, z, h: ALTO[id] * k, vaiven: ALTO[id] > 4 ? 0.01 : 0.02, sombra: ALTO[id] > 4, toca: -9 });
const COSAS = [[13, 5, 'casita', 1.9], [24, -4.7, 'banco', 1.25], [33, 5.2, 'seto-conejo', 1.8], [46, -4.6, 'farola', 2.9], [52, 5, 'carretilla', 1.3], [63, -4.6, 'farola', 2.9], [63, 4.6, 'farola', 2.9], [70, 5.3, 'fuente', 2.5], [82, -4.9, 'casita', 1.9], [91, 4.8, 'banco', 1.25], [99, -5.2, 'seto-conejo', 1.8], [112, -4.9, 'carretilla', 1.3], [122, 4.6, 'farola', 2.9], [131, -5.4, 'fuente', 2.5], [142, 5, 'casita', 1.9], [150, -4.6, 'farola', 2.9], [150, 4.6, 'farola', 2.9], [163, 5.3, 'seto-conejo', 1.8]];
// Árboles pegados al camino: sus ramas pasan por encima, muy cerca de la cámara, y dan profundidad
for (const [z, x, id] of [[19, -4.7, 'cerezo'], [38, 4.8, 'columpio'], [69, -4.7, 'cerezo'], [86, 4.7, 'cerezo'], [104, -4.8, 'manzano'], [147, 4.7, 'cerezo'], [168, -4.8, 'columpio'], [180, 4.7, 'cerezo']]) DECO.push({ id, x, z, h: 7.4, vaiven: 0.008, sombra: 1, toca: -9 });
for (let z = 172; z < 194; z += 7) for (const l of [-1, 1]) DECO.push({ id: 'farola', x: l * 3.1, z, h: 2.9, vaiven: 0, sombra: 1, toca: -9 });
for (const [z, x, id, h] of COSAS) DECO.push({ id, x, z, h, vaiven: 0, sombra: 1, toca: -9 });
let ult = '';
for (let z = -4; z < FIN + 70; z += 2.3) for (const l of [-1, 1]) {
  const cerca = abs(z - FLORES_Z) < 3 || abs(z - UNI_Z) < 4, libre = (d) => !COSAS.some(([q, x]) => x * l > 0 && abs(q - z - 0.5) < d);
  if (rnd() < 0.66 && libre(1.2)) { let id; do id = uno(['tulipanes', 'lavanda', 'rosal', 'hortensias', 'tulipanes', 'lavanda']); while (id === ult); ult = id; planta(id, l * (cerca ? 4.8 : 3.6 + rnd() * 0.9), z + rnd()); }
  if (rnd() < 0.5 && libre(2)) planta(uno(['girasoles', 'rosal', 'hortensias']), l * (5.2 + rnd() * 1.4), z + rnd());
  if (rnd() < 0.42 && libre(1.5)) planta(uno(['cerezo', 'columpio', 'manzano', 'cipres', 'cipres']), l * (6.8 + rnd() * 2.4), z + rnd());
  if (rnd() < 0.55) planta(uno(['cerezo', 'columpio', 'manzano', 'cipres']), l * (11.5 + rnd() * 10), z + rnd());
}
for (let z = 1; z < FIN + 60; z += 17) for (const l of [-1, 1]) for (const k of [0, 1]) DECO.push({ id: 'valla', x: l * (8.4 + k * 2.3), z: z + (l > 0 ? 8 : 0), h: 1.35, vaiven: 0, toca: -9 });
// Delante del castillo y tras él no crece nada que lo tape
for (let i = DECO.length - 1; i >= 0; i--) if (DECO[i].z > PUERTA_Z - 5 && abs(DECO[i].x) < 13 || DECO[i].z > PUERTA_Z - 13 && abs(DECO[i].x) > 5 && abs(DECO[i].x) < 11 && ALTO[DECO[i].id] > 4) DECO.splice(i, 1);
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
const nuevo = () => ({
  A: 0, z: 0, x: 0, meta: 0, y: 0, vy: 0, vel: 0, paso: 0, anda: false, quieta: true, giro: -9, chapoteo: -9, celebra: -9, susto: -9, ultimo: 0, vuelta: 1, n: 0, foco: 0, focoZ: 0, focoA: 0, focoD: 5, avisada: false, moja: 0,
  cosas: [ // lo que se encuentra por el camino
    ...[[8, 0], [10, 0], [12, 0], [15, -1.3], [17, -1.3], [19, -1.3], [23, 1.3], [25, 1.3], [38, 0], [40, -1.2], [42, 0], [44, 1.2], [46, 0], [64, -1.3], [66, -1.3], [68, 0], [70, 1.3], [72, 1.3], [84, 0], [86, 1.2], [88, 0], [90, -1.2], [104, 0], [106, 0], [122, 0], [125, -0.75], [128, 0], [131, 0.75], [165, 0], [167, 1], [169, 0], [176, -1], [178, 0], [180, 1], [187, 0], [189, 0], [145, 1.2], [147, 0], [149, -1.2]].map(([z, x]) => ({ t: 'estrella', x, z, y: 0.55 })),
    ...[[31, 'tronco'], [77, 'tiestos'], [138, 'valla-seto']].flatMap(([z, id]) => [{ t: 'tronco', id, z, x: 0 }, ...[[-1.1, 1], [0, 1.45], [1.1, 1]].map(([d, y]) => ({ t: 'estrella', x: 0, z: z + d, y }))]),
    ...[[60.5, 0], [91.5, 0], [142.8, 0]].flatMap(([z, x]) => [{ t: 'seta', x, z, toca: -9 }, ...[[1.2, 1.9], [2.5, 2.35], [3.8, 1.8]].map(([d, y]) => ({ t: 'estrella', x, z: z + d, y }))]),
    ...[[27, -1.2], [48, 1], [81, 0.9], [96, -0.9], [100, 1], [174, 0.9]].map(([z, x]) => ({ t: 'charco', x, z })),
    ...[[21, 2.75, 'conejo'], [43, -2.8, 'conejo2'], [74, -2.8, 'conejo'], [93, 2.8, 'conejo2'], [141, 2.8, 'conejo']].map(([z, x, id]) => ({ t: 'conejo', id, x, z, toca: -9 })),
    ...[[14, -2.4], [36, 2.2], [62, 2.4], [87, -2.3], [110, 2.4], [152, 2.2], [171, -2.3], [185, 2.3]].map(([z, x], i) => ({ t: 'mariposa', x, z, f: i * 2, toca: -9 })),
  ],
  flores: [0, 1, 2, 3].map((i) => ({ x: (i - 1.5) * 1.17, y: i === 1 || i === 2 ? 1.95 : 1.62, canta: -9, no: -9, pista: false })), abre: -9, puerta: -9, cogida: false,
  uni: { feliz: -9, no: -9, come: -9 }, frutas: [], pide: 0, globo: 0, joya: { t: -9 }, parts: [], fase: 'inicio', cam: { x: 0, y: 2.55, d: 5.3, p: 0.17 },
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
  conejo: (o) => { const t = s.A - o.toca, huye = o.huye ? s.A - o.huye : 0, x = o.x + Math.sign(o.x) * huye * 2.4, y = t < 0.9 ? abs(sin(t * 7)) * 0.4 : huye ? abs(sin(huye * 9)) * 0.35 : 0; if (huye > 2.2) return; sombra(x, o.z, 0.34); pinta(o.id, x, y, o.z, 0.72 * (1 + 0.02 * sin(s.A * 3)), { esp: huye ? Math.sign(o.x) : -Math.sign(o.x) }); if (!huye) tocables.push([x, 0.35, o.z, 0.55, () => { o.toca = s.A; son.brinco(); chispas(x, 0.6, o.z, 8, { c: [1, 0.6, 0.75] }); }]); },
  mariposa: (o) => { const t = s.A - o.toca, x = o.x + 0.35 * sin(s.A * 0.9 + o.f), y = 1.5 + 0.25 * sin(s.A * 1.7 + o.f) + (t < 1.4 ? sin(t / 1.4 * PI) * 0.8 : 0); pinta('mariposa', x, y, o.z, 0.34, { w: 0.42 * (0.35 + 0.65 * abs(sin(s.A * 9 + o.f))), py: 0.5, rot: 0.25 * sin(s.A + o.f) }); tocables.push([x, y, o.z, 0.5, () => { o.toca = s.A; son.brillo(); chispas(x, y, o.z, 12, { c: [0.5, 0.75, 1] }); }]); },
  arco: () => pinta('arco', 0, -0.1, FLORES_Z + 0.35, 5.5, { w: 5.5, bri: s.abre > 0 ? 0.12 * sin(min(1, s.A - s.abre) * PI) : 0 }),
  flores: () => { const ab = s.abre > 0 ? su(0, 1.1, s.A - s.abre) : 0; s.flores.forEach((f, i) => { const l = i < 2 ? -1 : 1, t = s.A - f.canta, k = t < 0.55 ? sin(t / 0.55 * PI) : 0, n = s.A - f.no, x = f.x + l * ab * (i === 1 || i === 2 ? 2.1 : 1.15), y = f.y * (1 - 0.22 * ab), r = 0.05 * sin(s.A * 1.6 + i * 1.7) + (n < 0.6 ? 0.28 * sin(n * 21) * (1 - n / 0.6) : 0) - l * ab * 0.2, h = 1.06 * (1 + 0.26 * k + (f.pista ? 0.1 * abs(sin(s.A * 4)) : 0)); sombra(x, FLORES_Z, 0.4, 0.8); pinta('tallo', x, 0, FLORES_Z, y, { w: 0.42 }); if (k > 0 || f.pista) pinta('punto', x, y, FLORES_Z, 1.9, { py: 0.5, al: 0.75 * max(k, f.pista ? 0.5 : 0), tin: [1, 0.96, 0.6] }); pinta(`flor-${i + 1}`, x, y, FLORES_Z - 0.02, h, { py: 0.5, rot: r, bri: 0.18 * k }); if (s.fase === 'canta') tocables.push([x, y, FLORES_Z, 0.62, () => s.tocaFlor?.(i)]); }); },
  unicornio: () => { const u = s.uni, t = s.A - u.feliz, va = u.feliz > 0 ? su(0.5, 1.7, t) : 0, no = s.A - u.no, co = s.A - u.come, x = 0.55 + 2.75 * va, y = va > 0 && va < 1 ? abs(sin(va * PI * 3)) * 0.4 : co < 0.5 ? sin(co / 0.5 * PI) * 0.16 : 0, n = u.feliz > 0 ? 'unicornio-feliz' : 'unicornio'; sombra(x, UNI_Z, 0.95); pinta(n, x, y, UNI_Z, 2.15 * (1 + 0.012 * sin(s.A * 2.2)), { esp: u.feliz > 0 ? 1 : -1, rot: no < 0.7 ? 0.05 * sin(no * 20) * (1 - no / 0.7) : 0 });
    if (s.globo > 0.01) { const g = s.globo; pinta('bocadillo', -1.15, 2.05, UNI_Z - 0.05, 1.35 * g, { al: g, esp: -1 }); for (let i = 0; i < 3; i++) pinta('fresa', -1.62 + i * 0.47, 2.86, UNI_Z - 0.08, 0.44 * g, { al: g * (i < 3 - s.pide ? 0.25 : 1), py: 0.5 }); }
  },
  frutas: () => { s.frutas.forEach((f) => { const v = f.va ? su(0, 0.5, s.A - f.va) : 0; if (v >= 1) return; const k = s.A - f.no, x1 = mez(f.x, -0.1, v), y1 = mez(0.36, 1.5, v) + sin(v * PI) * 0.6; if (!v) sombra(f.x, f.z, 0.3); pinta(f.id, x1, y1, mez(f.z, UNI_Z - 0.1, v), 0.56 * s.globo * (1 - 0.5 * v) * (f.pista ? 1 + 0.12 * abs(sin(s.A * 4)) : 1), { py: 0.5, rot: k < 0.6 ? 0.35 * sin(k * 22) * (1 - k / 0.6) : 0.04 * sin(s.A * 2 + f.x) }); if (!v && s.fase === 'come') tocables.push([f.x, 0.36, f.z, 0.36, () => s.tocaFruta?.(f)]); }); },
  joya: () => { if (s.cogida) return; const t = s.A - s.joya.t, k = s.joya.t > 0 ? su(0, 0.9, t) : 0, y = mez(1.1, 2.55, k) + 0.08 * sin(s.A * 2.2), h = mez(0.8, 1.15, k); sombra(0, JOYA_Z, 0.4, 0.7); for (let i = 0; i < 2; i++) pinta('chispa', 0, y, JOYA_Z + 0.02, 2.4 + 0.3 * sin(s.A * 3 + i), { py: 0.5, rot: s.A * (i ? -0.5 : 0.4) + i, al: 0.3 + 0.35 * k, tin: [1, 0.93, 0.6] }); pinta('joya-1', 0, y, JOYA_Z, h, { py: 0.5, w: h * T['joya-1'].a * (0.9 + 0.1 * cos(s.A * 1.6)), bri: 0.08 + 0.08 * sin(s.A * 4) }); },
};
// El castillo: de lejos va pegado al horizonte y crece poco a poco; al llegar a la joya ya está en su sitio, al final del camino. k = altura en metros.
const CAS = { k: 15.8, w: 1627 / 1655, base: 30 / 1655, puerta: [(847 - 155) / 1627, (1782 - 1754) / 1655, (1088 - 155) / 1627, (1782 - 1470) / 1655] };
function castillo(ny, giro, a) {
  const [px, py, m] = pantalla(0, 0, PUERTA_Z), v = su(112, JOYA_Z - 2, s.z), lh = mez(0.36, 0.72, su(0, JOYA_Z, s.z)) * min(1, a * 1.1), h = mez(lh, CAS.k * m / HH * 2, v), w = h * CAS.w / a, x = mez(-giro * fx * 0.9, px / W * 2 - 1, v), y = mez(ny - 0.03, 1 - 2 * py / HH - CAS.base * h, v);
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
  for (const o of [{ t: 'arco', z: FLORES_Z + 0.35 }, { t: 'flores', z: FLORES_Z }, { t: 'unicornio', z: UNI_Z }, { t: 'frutas', z: UNI_Z - 3.7 }, { t: 'joya', z: JOYA_Z }, ...TUNELES]) if (ve(o)) lista.push(o);
  lista.push({ t: 'ella', z: s.z }); lista.sort((p, q) => (q.t === 'charco') - (p.t === 'charco') || q.z - p.z);
  for (const o of lista) { if (o.t === 'ella') princesa(); else if (o.t) PINTA[o.t](o); else deco(o); }
  for (const p of s.parts) { const k = p.t / p.vida; pinta(p.tex, p.x, p.y, p.z, p.tam * (1 - 0.5 * k), { py: 0.5, al: 1 - k * k, tin: p.c, rot: p.rot, lejos: 0 }); }
}

// --- Cada fotograma
const LARGO = { 1: FLORES_Z - 1.5, 2: UNI_Z - 3.1, 3: JOYA_Z - 1.7, 4: PUERTA_Z - 6, 5: PUERTA_Z - 0.6 };
const dentro = () => s.z > TUNEL[0] - 2 && s.z < TUNEL[1] + 0.5;
function avanza(dt) {
  s.A += dt; const { A } = s;
  const tope = s.fase === 'paseo' || s.fase === 'entra' ? LARGO[s.tramo] : s.z, quiere = s.fase === 'entra' || s.fase === 'paseo' && (modo === 'sola' || dedo || s.guia) && A - s.giro > 0.8;
  s.vel = mez(s.vel, quiere ? 4.3 * lim((tope - s.z) / 1.6, 0.12) : 0, 1 - exp(-dt * (quiere ? 5 : 9)));
  if (A - s.giro < 0.75) s.vel = max(s.vel, 2.2);
  const antes = s.paso; s.z = min(tope, s.z + s.vel * dt); s.paso += dt * s.vel * 2.55; if (s.y <= 0.02 && s.vel > 0.6 && Math.floor(antes / PI) !== Math.floor(s.paso / PI)) { son.paso(); if (random() < 0.7) parte({ tex: 'punto', x: s.x + (random() - 0.5) * 0.3, y: 0.05, z: s.z - 0.2, vy: 0.35, vida: 0.5, tam: 0.28, c: [0.88, 0.8, 0.64] }); }
  s.x += (s.meta - s.x) * (1 - exp(-dt * (s.fase === 'paseo' ? 5 * lim(s.vel / 2) : 4)));
  if (s.y > 0 || s.vy > 0) { s.vy -= 11.5 * dt; s.y = max(0, s.y + s.vy * dt); if (s.y === 0) { s.vy = 0; son.cae(); chispas(s.x, 0.05, s.z, 5, { tex: 'punto', c: [0.88, 0.8, 0.64], g: 1, tam: 0.2 }); } }
  s.moja = max(0, s.moja - dt); if (s.vel > 0.1 || s.fase !== 'paseo' || A - s.ultimo > 14) s.ultimo = A;
  if (dentro()) { s.meta = lim(s.meta, -0.8, 0.8); if (random() < dt * 9) parte({ tex: 'punto', x: (random() - 0.5) * 3, y: 3.6, z: s.z + random() * 6 - 1, vx: (random() - 0.5) * 0.5, vy: -0.7, vida: 3, tam: 0.1, c: [1, 0.68, 0.8] }); } // pétalos del túnel
  let pista = false;
  for (const o of s.cosas) {
    const d = o.z - s.z;
    if (o.t === 'estrella' && !o.ya && abs(d) < 0.5 && abs(o.x - s.x) < 0.75 && abs(o.y - s.y - 0.55) < 0.75) { o.ya = 1; s.n++; son.estrella(s.n); chispas(o.x, o.y + 0.2, o.z, 9); $('cuenta').textContent = s.n; $('estrellas').animate?.([{ scale: 1.25 }, { scale: 1 }], 220); }
    if (o.t === 'tronco' && !o.ya) { if (d > 0 && d < 6.5) { pista = true; if (!s.avisada && d < 5.5) { s.avisada = true; di('salta'); } } if (d < 0.35 && d > -0.6) { o.ya = 1; if (s.y < 0.3) { s.giro = A; son.tropiezo(); chispas(s.x, 0.7, s.z, 12); } } }
    if (o.t === 'seta' && abs(d) < 0.45 && abs(o.x - s.x) < 0.8 && s.y < 0.7 && s.vy <= 0 && A - o.toca > 0.6) { o.toca = A; s.y = 0.55; s.vy = 6.6; son.salta(); son.brillo(); chispas(o.x, 0.8, o.z, 16, { c: [1, 0.6, 0.75] }); }
    if (o.t === 'charco' && !o.ya && abs(d) < 0.45) { if (abs(o.x - s.x) < 0.85 && s.y < 0.1) { o.ya = 1; s.moja = 1; son.chof(); chispas(s.x, 0.1, s.z, 22, { tex: 'punto', c: [0.62, 0.83, 0.97], tam: 0.17, g: 7, vy: 3 + random() }); s.vy = 1.6; } }
    if (o.t === 'conejo' && !o.huye && d < 1.2 && d > -2) { o.huye = A; son.brinco(); }
  }
  $('salta').classList.toggle('late', pista && s.y === 0); $('salta').hidden = s.fase !== 'paseo';
  for (const p of s.parts) { p.t += dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } s.parts = s.parts.filter((p) => p.t < p.vida);
  // la cámara: detrás de ella, o mirando lo que corta el paso
  s.focoX = C(s.focoZ + 5) - C(s.focoZ) - dC(s.focoZ) * 5; const f = s.foco = mez(s.foco, s.focoA, 1 - exp(-dt * 2.6)), k = s.cam, corre = lim(s.vel / 4.3);
  k.d = mez(k.d, 5.3 + 0.5 * corre, 1 - exp(-dt * 2)); k.x = mez(k.x, s.x * 0.6, 1 - exp(-dt * 3));
  s.camara = { x: mez(k.x, s.focoX || 0, f), y: mez(k.y + s.y * 0.15, s.focoY ?? 1.9, f), z: mez(s.z - k.d, s.focoZ, f), p: mez(k.p, 0.06, f) };
  s.globo = mez(s.globo, s.fase === 'come' ? 1 : 0, 1 - exp(-dt * 6));
}

// --- La historia
const sigue = (v) => v === vivo;
const hasta = (ok, v) => new Promise((r) => { const mira = () => (!sigue(v) || ok() ? r() : setTimeout(mira, 40)); mira(); });
async function llega(tramo, v) { s.tramo = tramo; s.fase = 'paseo'; await hasta(() => s.z >= LARGO[tramo] - 0.15, v); s.guia = false; }
async function pruebaFlores(v) {
  s.fase = 'flores'; s.meta = 0; s.focoZ = FLORES_Z - 5.6; s.focoY = 1.95; s.focoA = 1; await di('arco'); if (!sigue(v)) return;
  const m = [0, 2, 1, 3]; let fallos = 0;
  for (const largo of [3, 4]) {
    let i = 0, ult = 0, otra = true;
    const canta = async () => { s.fase = 'escucha'; await espera(0.4); for (const q of m.slice(0, largo)) { if (!sigue(v)) return; s.flores[q].canta = s.A; son.nota(q); chispas(s.flores[q].x, s.flores[q].y, FLORES_Z - 0.1, 6); await espera(0.72); } s.fase = 'canta'; ult = s.A; i = 0; };
    s.tocaFlor = (q) => { ult = s.A; s.flores.forEach((f) => { f.pista = false; }); if (q === m[i]) { s.flores[q].canta = s.A; son.nota(q); chispas(s.flores[q].x, s.flores[q].y, FLORES_Z - 0.1, 9); i++; if (i < largo && fallos >= 2) s.flores[m[i]].pista = true; } else { s.flores[q].no = s.A; son.no(); fallos++; s.susto = s.A; otra = true; s.fase = 'escucha'; } };
    while (i < largo && sigue(v)) { if (otra) { if (fallos) { await espera(0.5); await di('casi'); } otra = false; await canta(); if (fallos >= 2) s.flores[m[0]].pista = true; } if (s.fase === 'canta' && s.A - ult > 8) { s.flores[m[i]].pista = true; ult = s.A; } await espera(0.05); }
    s.fase = 'escucha'; s.tocaFlor = null; if (!sigue(v)) return; await espera(0.7);
  }
  s.abre = s.A; son.fanfarria(); s.celebra = s.A; for (const f of s.flores) chispas(f.x, f.y, FLORES_Z, 14); await di('abre'); await espera(0.4); s.focoA = 0;
}
async function pruebaUnicornio(v) {
  s.fase = 'uni'; s.meta = -1.15; s.focoZ = UNI_Z - 7.9; s.focoY = 1.95; s.focoA = 1; s.pide = 3; s.frutas = ['platano', 'fresa', 'uvas', 'fresa', 'platano', 'fresa'].map((id, i) => ({ id, x: -1.75 + i * 0.7, z: UNI_Z - 3.7, no: -9 }));
  const habla = di('unicornio'); await espera(0.6); s.fase = 'come'; let ult = s.A; const pista = () => { const f = s.frutas.find((q) => q.id === 'fresa' && !q.va); if (f) f.pista = true; };
  s.tocaFruta = (f) => { ult = s.A; if (f.id === 'fresa' && s.pide) { f.va = s.A; s.pide--; son.brinco(); setTimeout(() => { s.uni.come = s.A; son.mordisco(); chispas(0, 1.5, UNI_Z - 0.2, 8, { c: [1, 0.5, 0.5] }); }, 480 / PRISA); } else { f.no = s.uni.no = s.susto = s.A; son.no(); } };
  await hasta(() => { if (s.A - ult > 8) { pista(); ult = s.A; } return s.pide === 0; }, v); await habla; await espera(0.8); if (!sigue(v)) return;
  s.fase = 'uni'; s.tocaFruta = null; s.uni.feliz = s.A; s.celebra = s.A; son.fanfarria(); chispas(0.5, 1.6, UNI_Z, 26, { c: [1, 0.7, 0.9] }); await di('rico'); await espera(0.7); s.focoA = 0; s.frutas = [];
}
async function empieza(como) {
  abreAudio(); modo = como; const v = ++vivo; s = nuevo(); s.camara = { x: 0, y: 2.55, z: -5.3, p: 0.17 }; muestra = [];
  $('cuenta').textContent = '0'; $('luz').classList.remove('va'); $('portada').hidden = true; $('mandos').hidden = false; document.body.dataset.modo = como;
  s.fase = 'saluda'; di(como === 'dedo' ? 'dedo' : 'sola'); await espera(0.6); if (!sigue(v)) return;
  await llega(1, v); if (!sigue(v)) return; await pruebaFlores(v); if (!sigue(v)) return;
  await llega(2, v); if (!sigue(v)) return; await pruebaUnicornio(v); if (!sigue(v)) return;
  await llega(3, v); if (!sigue(v)) return;
  s.fase = 'joya'; s.meta = 0; s.focoZ = JOYA_Z - 6; s.focoY = 2.2; s.focoA = 1; s.joya.t = s.celebra = s.A;  son.fanfarria(); for (let i = 0; i < 4; i++) setTimeout(() => sigue(v) && chispas((random() - 0.5) * 2, 1.8, JOYA_Z, 16), i * 350);
  await di('joya'); await espera(0.8); if (!sigue(v)) return;
  s.cogida = true; s.focoA = 0; di('castillo'); await llega(4, v); if (!sigue(v)) return;
  // la puerta se abre, la cámara baja y entra detrás de ella
  s.fase = 'puerta'; s.meta = 0; s.focoZ = PUERTA_Z - 12.5; s.focoY = 2; s.focoA = 1; await espera(0.9); if (!sigue(v)) return; s.puerta = s.A; son.fanfarria(); s.celebra = s.A; for (let i = 0; i < 3; i++) setTimeout(() => sigue(v) && chispas((random() - 0.5) * 2, 1.6, PUERTA_Z - 0.5, 16), i * 300);
  await espera(2.8); if (!sigue(v)) return; s.fase = 'entra'; s.tramo = 5; await espera(0.9); s.focoZ = PUERTA_Z - 5; s.focoY = 1.7; await espera(0.9); if (!sigue(v)) return; $('luz').classList.add('va'); await espera(1.5); if (!sigue(v)) return;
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
const lleva = (e) => { const [, , px] = pantalla(0, 0, s.z), [cx] = pantalla(0, 0, s.z); if (s.fase === 'paseo') s.meta = lim((e.clientX - cx) / px, -1.65, 1.65); };
lienzo.addEventListener('pointerdown', (e) => {
  abreAudio(); let mejor = null; for (const [x, y, z, r, f] of tocables) { const [a, b, m, d] = pantalla(x, y, z); if (d < 0.8) continue; const q = hypot(a - e.clientX, b - e.clientY) / max(r * m, 38); if (q < 1 && (!mejor || q < mejor[0])) mejor = [q, f]; }
  if (mejor) { mejor[1](); if (s.fase !== 'paseo') return; } // mientras pasea, tocar algo no le impide andar
  if (dedo && e.pointerId !== dedo.id) return salta(); // el segundo dedo, salta
  dedo = { id: e.pointerId, y: e.clientY, t: e.timeStamp }; lienzo.setPointerCapture?.(e.pointerId); lleva(e);
});
lienzo.addEventListener('pointermove', (e) => { if (!dedo || e.pointerId !== dedo.id) return; if (dedo.y - e.clientY > 55 && e.timeStamp - dedo.t < 320) { salta(); dedo.y = -1e4; } else if (e.timeStamp - dedo.t > 320) { dedo.y = e.clientY; dedo.t = e.timeStamp; } lleva(e); });
for (const t of ['pointerup', 'pointercancel']) lienzo.addEventListener(t, (e) => { if (dedo?.id === e.pointerId) dedo = null; });
$('salta').addEventListener('pointerdown', (e) => { e.preventDefault(); abreAudio(); salta(); });
addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'ArrowUp') salta(); if (e.key === 'ArrowLeft') s.meta = max(-1.65, s.meta - 1.3); if (e.key === 'ArrowRight') s.meta = min(1.65, s.meta + 1.3); if (e.key === 'w') s.guia = !s.guia; });
addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { dedo = null; altavoz.pause(); ac?.suspend(); } else ac?.resume(); });
for (const b of document.querySelectorAll('[data-como]')) b.addEventListener('click', () => empieza(b.dataset.como));

(async () => {
  await Promise.all([...Object.entries(DATOS.img).map(async ([n, u]) => { const i = new Image(); i.src = u; await i.decode(); textura(n, i, n === 'suelo' || n === 'cielo'); }), ...Object.entries(PIEZAS).map(([n, [w, h, d]]) => deSvg(n, w, h, d))]);
  s.camara = { x: 0, y: 2.55, z: -5.3, p: 0.17 }; medidas(); document.body.dataset.listo = '1'; requestAnimationFrame(bucle);
})().catch((e) => { $('fluidez').textContent = `No se ha podido abrir: ${e.message}`; });
window.paseo = { get s() { return s; }, prisa: (n) => { PRISA = n; }, empieza, pantalla, salta, toca: () => tocables, coge: (x) => { dedo = x; } };
