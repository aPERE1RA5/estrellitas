// Dibujos con volumen: la misma pintura sobre una malla inflada que recibe la luz y enseña sus costados al pasar a su lado.
// Va delante del código de cada zona. La zona pone `mira(vec3,vec2)` y la luz (`luzVol`), y su `pinta` llama a `volumen` cuando hay malla y está cerca.
const VOL = {}, CERCA_VOL = 32, GRUESOS = {}; // GRUESOS (lo llena cada zona): dibujo → [grueso, filas de la malla]; grueso 'marco' = un cuadro, con el marco por delante del lienzo
const de64 = (b) => Uint8Array.from(atob(b), (x) => x.charCodeAt(0)).buffer;
const cargaVolumenes = (datos) => { for (const [n, o] of Object.entries(datos || {})) subeVol(n, de64(o.v), de64(o.i), o.n); };
function subeVol(n, puntos, caras, total) {
  const va = gl.createVertexArray(); gl.bindVertexArray(va); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, puntos, gl.STATIC_DRAW);
  for (const [i, k, t, z, p] of [[0, 3, gl.SHORT, false, 0], [1, 2, gl.SHORT, false, 6], [2, 3, gl.BYTE, true, 10]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, t, z, 16, p); }
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, caras, gl.STATIC_DRAW); gl.bindVertexArray(null); VOL[n] = { va, n: total };
}
/** Infla un dibujo al cargarlo: ∇²u = −2 dentro de la silueta y 0 fuera, y la altura es √u (un palo sale cilindro y un círculo, casi una esfera). Unos milisegundos por dibujo y nada que descargar. `grueso` 1 = redondo del todo. */
function infla(n, im, grueso = 0.7, filas = 24) {
  if (VOL[n]) return; const marco = grueso === 'marco', W = im.width, H = im.height, k = 60 / max(W, H), w = max(6, Math.round(W * k)), h = max(6, Math.round(H * k)), A = w + 4, B = h + 4, lz = document.createElement('canvas'); lz.width = w; lz.height = h; const g = lz.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h);
  const px = g.getImageData(0, 0, w, h).data, m = new Uint8Array(A * B), u = new Float32Array(A * B), z = new Float32Array(A * B), O = 2 / (1 + sin(PI / max(A, B) * 1.4)); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m[(y + 2) * A + x + 2] = px[(y * w + x) * 4 + 3] > 110 ? 1 : 0;
  for (let q = 0; q < 70; q++) for (let y = 1; y < B - 1; y++) for (let x = 1, i = y * A + 1; x < A - 1; x++, i++) if (m[i]) u[i] += O * ((u[i - 1] + u[i + 1] + u[i - A] + u[i + A] + 2) / 4 - u[i]);
  for (let i = A + 1; i < A * B - A - 1; i++) z[i] = (marco ? 1 : grueso) * (4 * Math.sqrt(max(0, u[i])) + 2 * (Math.sqrt(max(0, u[i - 1])) + Math.sqrt(max(0, u[i + 1])) + Math.sqrt(max(0, u[i - A])) + Math.sqrt(max(0, u[i + A]))) + Math.sqrt(max(0, u[i - A - 1])) + Math.sqrt(max(0, u[i - A + 1])) + Math.sqrt(max(0, u[i + A - 1])) + Math.sqrt(max(0, u[i + A + 1]))) / 16;
  if (marco) { const top = max(...z); for (let i = 0; i < z.length; i++) { const r = z[i] / top; z[i] = h * 0.05 * (r < 0.05 ? r * 20 : r < 0.62 ? 1 : max(0, 1 - (r - 0.62) * 9)); } }
  const de = (x, y) => { const a = floor(x), b = floor(y), p = x - a, q = y - b, i = b * A + a; return (z[i] * (1 - p) + z[i + 1] * p) * (1 - q) + (z[i + A] * (1 - p) + z[i + A + 1] * p) * q; }, F = filas, Q = max(4, Math.round(F * w / h)), num = new Int32Array((F + 1) * (Q + 1)).fill(-1), v = [], t = [];
  const punto = (i, j) => { const c = i * (Q + 1) + j; if (num[c] < 0) { num[c] = v.length; const x = j / Q * w + 1.5, y = i / F * h + 1.5, nx = (de(max(0, x - 0.7), y) - de(x + 0.7, y)) / 1.4, ny = (de(x, y + 0.7) - de(x, max(0, y - 0.7))) / 1.4, l = hypot(nx, ny, 1); v.push([j / Q, 1 - i / F, de(x, y) / h, nx / l, ny / l, 1 / l]); } return num[c]; };
  const llena = (i, j) => { for (let y = floor(i / F * h); y <= min(h - 1, Math.ceil((i + 1) / F * h)); y++) for (let x = floor(j / Q * w); x <= min(w - 1, Math.ceil((j + 1) / Q * w)); x++) if (px[(y * w + x) * 4 + 3] > 8) return true; return false; };
  for (let i = 0; i < F; i++) for (let j = 0; j < Q; j++) if (llena(i, j)) { const a = punto(i, j), b = punto(i, j + 1), c = punto(i + 1, j), d = punto(i + 1, j + 1); t.push(a, c, b, b, c, d); }
  const d = new DataView(new ArrayBuffer(v.length * 16)); v.forEach((p, i) => { [p[0], p[1], p[2], p[0], p[1]].forEach((q, j) => d.setInt16(i * 16 + j * 2, Math.round(q * 8192), true)); [p[3], p[4], p[5]].forEach((q, j) => d.setInt8(i * 16 + 10 + j, Math.round(q * 127))); }); subeVol(n, d.buffer, new Uint16Array(t).buffer, t.length);
}
// `plana`: cómo poner la profundidad cuando la zona ya la usa (como si el dibujo fuera plano)
const PLANA = 'vec4 pl=mira(pos+llano,vec2(0.));gl_Position.z=pl.z/pl.w*gl_Position.w;';
/** El programa de la zona: `mira` coloca cada punto del mundo y `luz` (GLSL: vec3 luzVol(vec3 n, vec3 p)) dice cuánta luz recibe. */
const progVol = (mira, luz, final, plana = '', lee = 'texture2D(t,uv)') => prog(`precision highp float;attribute vec3 q;attribute vec2 uvq;attribute vec3 nq;varying vec2 uv;varying vec3 n,m;uniform vec3 pos;uniform vec4 dim;uniform vec4 giro;uniform vec4 gira;uniform float tela;${mira}
void main(){uv=vec2(uvq.x,8192.-uvq.y)/8192.;vec3 v=q/8192.;v=vec3((v.x-dim.z)*dim.x*giro.w,(v.y-dim.w)*dim.y,-v.z*dim.y);n=vec3(nq.x*giro.w,nq.y,-nq.z);v.x-=tela*(1.-q.y/8192.)*(1.-q.y/8192.)*dim.x*giro.w;
v.x+=gira.z*v.y*sin(gira.w+pos.z+v.y*2.+v.x);float s=sin(giro.x),c=cos(giro.x);v.xy=vec2(v.x*c-v.y*s,v.x*s+v.y*c)+giro.yz;n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);
s=sin(gira.x);c=cos(gira.x);vec3 llano=vec3(v.x*c,v.y,-v.x*s+v.z*.01);v.xz=vec2(v.x*c+v.z*s,v.z*c-v.x*s);n.xz=vec2(n.x*c+n.z*s,n.z*c-n.x*s);m=pos+v;gl_Position=mira(m,vec2(0.));${plana || 'gl_Position.z=gl_Position.w-1.2;'}}`,
`precision highp float;varying vec2 uv;varying vec3 n,m;uniform sampler2D t;uniform vec4 tin;uniform vec3 bri;uniform vec4 gira;${luz}
void main(){vec4 c=${lee};if(c.a<.35)discard;c.rgb*=mix(vec3(1.),luzVol(normalize(n),m),gira.y);c.rgb*=tin.rgb*(1.+bri.x);${final}gl_FragColor=c*tin.a;}`);
// los nombres de los atributos se fijan aquí: 0 = punto, 1 = pintura, 2 = normal
{ const b = gl.linkProgram.bind(gl); gl.linkProgram = (p) => { gl.bindAttribLocation(p, 1, 'uvq'); gl.bindAttribLocation(p, 2, 'nq'); gl.bindAttribLocation(p, 3, 'hq'); b(p); }; }
let volHecho = null; // el programa que tiene ya puesta la cámara de esta imagen
/** Al empezar cada imagen: se borra la profundidad (solo la usan los volúmenes entre ellos; los dibujos planos se pintan de lejos a cerca, como siempre). */
const empiezaVol = () => { gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.depthMask(false); volHecho = null; };
function volumen(P, vuelve, camara, n, [x, y, z], w, h, px, py, { rot, ox, oy, esp, al, bri, tin, lejos, emis, vuelta = 0, viento = 0, sol = 1, onda = 0 }, conFondo = false) {
  const u = P.u; gl.useProgram(P.p); if (volHecho !== P) { camara(P); volHecho = P; }
  gl.uniform3f(u('pos'), x, y, z); gl.uniform4f(u('dim'), w, h, px, py); gl.uniform4f(u('giro'), rot, ox, oy, esp); gl.uniform4f(u('gira'), vuelta, sol, viento, s.A * 1.7); gl.uniform1f(u('tela'), onda); gl.uniform4f(u('tin'), ...tin, al); gl.uniform3f(u('bri'), bri, lejos, emis);
  gl.bindTexture(gl.TEXTURE_2D, T[n].t); gl.bindVertexArray(VOL[n].va); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.drawElements(gl.TRIANGLES, VOL[n].n, gl.UNSIGNED_SHORT, 0);
  gl.depthMask(false); if (!conFondo) gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(null); gl.useProgram(vuelve.p); // conFondo: la zona ya usa la profundidad (paredes); el dibujo cuenta como plano, para no tapar lo que lleva delante
}

// --- En las láminas de película: los personajes y las cosas (los que están en GRUESOS) también tienen bulto, reciben la luz de la escena y se mueven un poco al pasar la cámara.
// Cada uno se pinta por encima del anterior: `capa` reparte la profundidad. Debajo va su dibujo plano, que deja los bordes suaves.
const MIRA_CINE = 'uniform vec4 enc;uniform float capa;vec4 mira(vec3 p,vec2 o){return vec4((p.x-enc.x)*enc.z,(enc.y+p.y)*enc.w,0.,1.+p.z*.0008);}'; let volCine = null, capa = 0;
const empiezaCapas = () => { capa = 0; volHecho = null; gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.depthMask(false); };
const camaraCine = (P) => { gl.uniform4f(P.u('enc'), ...enc.slice(0, 4)); ponLuces(P); };
const programaVol = () => volCine ||= progVol(MIRA_CINE, typeof LUZ_N === 'string' ? `${LUZ}${LUZ_N}vec3 luzVol(vec3 n,vec3 p){return mix(luzN(0.,n),vec3(1.)*(.8+.3*n.y-.12*n.x),bri.z);}` : 'vec3 luzVol(vec3 n,vec3 p){return mix(vec3(.72,.75,.88),vec3(1.12,1.08,1.),smoothstep(-.3,.95,dot(n,vec3(-.42,.62,-.66))));}', '', 'gl_Position.z=(capa+v.z/dim.y*.003)*gl_Position.w;'); // se hace al preparar cada parte, no la primera vez que sale
function trozoVol(n, x, y, h, { w = h * T[n].a, px = 0.5, py = 0, rot = 0, esp = 1, al = 1, emis = 0, tin = [1, 1, 1], vuelta = 0.07 * sin(s.A * 0.8 + x * 0.01) } = {}) {
  programaVol(); if (volHecho !== volCine) { gl.useProgram(volCine.p); camaraCine(volCine); volHecho = volCine; } gl.useProgram(volCine.p); gl.uniform1f(volCine.u('capa'), 0.99 - 0.004 * min(capa++, 480));
  volumen(volCine, CINE, camaraCine, n, [x, -y, 0], w, h, px, py, { rot, ox: 0, oy: 0, esp, al, bri: 0, tin, lejos: 0, emis, vuelta });
}
