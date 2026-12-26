// Prueba suelta del capitán Marrajo: dibujos con relieve que se mueven por piezas, luz de luna y de faroles, y un ancla en 3D de verdad.
// Se monta con monta-marrajo.mjs. Medidas: la lámina de la cubierta mide 2352×1568; el mundo, en metros (x derecha, y arriba, z hacia el fondo).
const { sin, cos, abs, min, max, PI, hypot, exp, random, sqrt, sign } = Math, $ = (id) => document.getElementById(id);
const lim = (v, a = 0, b = 1) => max(a, min(b, v)), mez = (a, b, k) => a + (b - a) * k, su = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
let PRISA = 1;
const lienzo = $('lienzo'), gl = lienzo.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' });
const F = 1500, OJO = 1.47, HOR = 910, MED = 1176; // la cámara que tiene pintada la lámina
const K = 2.1 / 2000, PIES = 2162, CX = 865; // de la lámina de Marrajo a metros

// --- Programas
const CAB = `#version 300 es
precision highp float;`, LUZ = `
uniform sampler2D uRuido; uniform float uBorde,uT,uNube; uniform vec3 uDedo; in vec2 vL;
float rui(vec2 p){ return texture(uRuido,p).r; }
/* Cuánta luna le da a este punto de la lámina: el borde de luz recorre la cubierta y, donde está el dedo, es al revés. */
float luna(){ float d=vL.x-.38*(vL.y-900.)+(rui(vL*.0016+uT*.01)-.5)*150.; float a=smoothstep(-34.,34.,d-uBorde); float c=1.-smoothstep(uDedo.z*.86,uDedo.z,length(vL-uDedo.xy)+(rui(vL*.004+uT*.05)-.5)*36.); return mix(a,1.-a,uDedo.z>1.?c:0.); }
`;
const PROY = `uniform vec4 uV; uniform vec2 uG; /* uV: centro y escala de la vista; uG: giro del barco */
vec4 ve(vec2 l,float w,float d){ vec2 q=l-uV.xy; q=vec2(q.x*uG.x-q.y*uG.y,q.x*uG.y+q.y*uG.x); return vec4(q*uV.zw*vec2(1.,-1.)*w,d*w,w); }
vec2 lam(vec3 p){ return vec2(${MED}.+${F}.*p.x/p.z, ${HOR}.+${F}.*(${OJO}-p.y)/p.z); }
`;
const prog = (v, f, at) => {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, CAB + PROY + v], [gl.FRAGMENT_SHADER, CAB + '\nout vec4 o;' + f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
  at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); const u = {}; return { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) };
};
const P_FONDO = prog(`in vec2 q; out vec2 vL,vU; void main(){ vU=q; vL=q*vec2(2352.,1568.); gl_Position=ve(vL,1.,.99); }`, `${LUZ} uniform sampler2D uTex; in vec2 vU; uniform float uFar;
void main(){ vec3 c=texture(uTex,vU).rgb; float cal=smoothstep(.10,.42,c.r-c.b); /* ventanas y faroles, que no se apagan */
  float l=luna(); vec2 m=vL-vec2(1395.,330.); float dis=1.-smoothstep(120.,430.,length(m)); float cie=smoothstep(960.,760.,vL.y);
  float nu=rui(vL*vec2(.0007,.0013)+vec2(uT*.004,0.))*.65+rui(vL*.0024+vec2(uT*.007,.3))*.35; float cl=uNube*dis*smoothstep(.12,.27,dot(c,vec3(.33)));
  c=mix(c,vec3(.13,.18,.27)*(.55+nu*1.1),cl*.94); float claro=mix(1.-uNube,l,1.-cie); 
  vec3 osc=c*vec3(.40,.47,.62); vec3 luz=c*vec3(1.02,1.06,1.12)+vec3(.05,.07,.10)*(1.-cie); c=mix(mix(osc,luz,claro),c*1.08,cal*.85);
  c+=vec3(.35,.6,.95)*l*(1.-l)*4.*.22*(1.-cie); o=vec4(c,1.); }`, ['q']);
const P_FIG = prog(`in vec3 p; in vec2 uv; in vec2 f; out vec2 vL,vU,vF; uniform float uSombra;
void main(){ vU=uv; vF=f; vec3 a=p; if(uSombra>.5) a=vec3(p.x-p.y*.62,.004,max(p.z-p.y*.62,.9)); vL=lam(a); gl_Position=ve(vL,a.z,uSombra>.5?.9:.5); }`, `${LUZ} in vec2 vU,vF; uniform sampler2D uH,uE,uN; uniform float uSombra,uYaw,uFarol,uFuego,uAl,uLejos,uCab,uGolpe;
void main(){ float m=luna(); vec4 h=texture(uH,vU),e=texture(uE,vU); vec4 t=mix(h,e,m); float a=t.a*uAl;
  if(uSombra>.5){ if(a<.5) discard; o=vec4(0.,.01,.03,.62)*vec4(vec3(1.),1.)*(.35+.65*m)*uLejos; return; }
  if(a<.004) discard; vec3 c=t.rgb/max(t.a,.004); vec3 n=normalize(texture(uN,vU).rgb*2.-1.); float cy=cos(uYaw),sy=sin(uYaw); n=vec3(n.x*cy+n.z*sy,n.y,n.z*cy-n.x*sy);
  vec3 L=mix(vec3(.40,.47,.66),vec3(.52,.58,.72),m); L+=vec3(.62,.70,.82)*m*max(dot(n,normalize(vec3(.62,.55,.56))),0.);
  float canto=smoothstep(.45,.95,dot(n.xy,vec2(.80,.60))); L+=vec3(.55,.80,1.25)*canto*(.5+.9*m);
  vec3 d=vec3((865.-vF.x),(vF.y-880.),230.); float r=length(d); float at=1./(1.+r*r/150000.); { vec3 q=vec3(1.75,.98,.42)*at*(max(dot(n,d/r),0.)*.95+.16)*uFarol*(1.-m); L+=q*mix(1.,.30,smoothstep(.45,.85,dot(c,vec3(.33)))*(1.-uCab)); }
  L+=vec3(.05,.24,.50)*at*(max(dot(n,d/r),0.)*.9+.1)*uFuego*m;
  float luce=uCab*smoothstep(760.,790.,vF.y)*smoothstep(.30,.55,c.r-c.b)*smoothstep(.62,.85,c.r)*(1.-m)*uFarol; L=mix(L,vec3(1.35,1.2,1.05),luce);
  c=c*L; c+=vec3(.45,.8,1.25)*m*(1.-m)*4.*(.35+.5*dot(c,vec3(.4))); c=mix(vec3(.05,.08,.14),c,uLejos); c+=uGolpe*vec3(.3,.4,.5)*c; o=vec4(c*a,a); }`, ['p', 'uv', 'f']);
// lo que brilla: 0 halo, 1 fuego azul, 2 joya, 3 sombra de contacto, 4 bruma, 5 polvo
const P_BRI = prog(`in vec2 q; uniform vec4 uP; uniform vec2 uS; uniform float uTumba; out vec2 vU,vL; void main(){ vU=q*2.-1.; vec3 a=uP.xyz; if(uTumba>.5) a+=vec3(vU.x*uS.x,0.,-vU.y*uS.y); vec2 l=uP.w>.5?vec2(2352.,1568.)*q:lam(a)+(uTumba>.5?vec2(0.):vec2(vU.x*uS.x,-vU.y*uS.y)*${F}./a.z); vL=l; gl_Position=ve(l,1.,.3); }`, `${LUZ} in vec2 vU; uniform int uTipo; uniform vec3 uC; uniform float uAl,uK; uniform sampler2D uTex;
void main(){ float r=length(vU); vec4 j=texture(uTex,vec2(vU.x,-vU.y)*.5+.5);
  if(uTipo==0){ float a=pow(max(1.-r,0.),2.2)*uAl; o=vec4(uC*a,0.); }
  else if(uTipo==1){ vec2 p=vU; float y=p.y*.5+.5; p.x+=(rui(vec2(uK,uT*.55-y*.35))-.5)*1.1*y; float an=.95*sqrt(max(1.-y,0.))*(.45+.55*smoothstep(0.,.3,y)); float d=abs(p.x)/an; float a=smoothstep(1.,.15,d)*smoothstep(1.,.45,y)*smoothstep(0.,.16,y); vec3 c=mix(vec3(.05,.38,1.),vec3(.75,.98,1.),smoothstep(.55,.0,d)*(1.-y)*(1.-y)); o=vec4(c*a*uAl*1.35,a*.25*uAl); }
  else if(uTipo==2){ o=j*uAl; o.rgb*=.95+.15*sin(uT*3.); o*=luna(); }
  else if(uTipo==3){ float a=pow(max(1.-r,0.),1.3)*uAl; o=vec4(0.,.004*a,.012*a,a); }
  else if(uTipo==4){ float n=rui(vL*vec2(.00055,.0013)+vec2(uT*.006,uT*.002))*.6+rui(vL*vec2(.0013,.003)-vec2(uT*.010,0.))*.4; float g=smoothstep(1010.,1500.,vL.y); float a=g*smoothstep(.38,.72,n)*uAl; vec3 c=mix(vec3(.12,.17,.25),vec3(.52,.66,.82),luna()); o=vec4(c*a,a); }
  else { float a=pow(max(1.-r,0.),uAl>.6?.3:1.4)*uAl; o=vec4(uC*a,a); } }`, ['q']);
const P_3D = prog(`in vec3 p; in vec3 n; in vec3 t; uniform mat4 uM; uniform float uHull; out vec3 vN,vT,vP; out vec2 vL; void main(){ vec3 a=(uM*vec4(p+n*uHull,1.)).xyz; vN=mat3(uM)*n; vT=t; vP=a; vL=lam(a); gl_Position=ve(vL,a.z,.40+(a.z-.5)*.02); }`, `${LUZ} in vec3 vN,vT,vP; uniform sampler2D uTex; uniform float uHull,uFarol; uniform vec3 uPecho;
void main(){ float m=luna(); if(uHull>0.){ o=vec4(vec3(.018,.02,.03),1.); return; }
  vec3 n=normalize(vN); n.z=-n.z; vec3 c=texture(uTex,vT.xy).rgb*1.5; if(vT.z>1.5) c=vec3(.20,.25,.12)*(.7+.6*rui(vT.xy)); else if(vT.z>.5) c=vec3(.80,.74,.60);
  vec3 L=mix(vec3(.22,.27,.40),vec3(.40,.49,.68),m)+vec3(.75,.95,1.25)*(.15+.85*m)*smoothstep(-.05,.75,dot(n,normalize(vec3(.62,.62,.35)))); L+=vec3(.7,1.,1.5)*(.2+.8*m)*pow(max(dot(n,normalize(vec3(.45,.72,.52))),0.),18.);
  vec3 d=uPecho-vP; float r=length(d); d.z=-d.z; L+=vec3(1.9,1.,.4)*max(dot(n,d/r),0.)*uFarol*(1.-m)/(1.+r*r*1.6); o=vec4(c*L+vec3(.45,.8,1.2)*m*(1.-m)*1.2*c,1.); }`, ['p', 'n', 't']);

// --- Texturas
const T = {};
const textura = (n, im, o = {}) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !o.crudo); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, o.rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); T[n] = t; };
const pon = (i, n) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T[n]); };
function ruido() { // manchas suaves que se repiten sin costura
  const N = 256, a = new Float32Array(N * N); let amp = 0.5;
  for (const c of [4, 8, 16, 32]) { const g = Array.from({ length: c * c }, random); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x * c / N, v = y * c / N, i = u | 0, j = v | 0, s = su(0, 1, u - i), t = su(0, 1, v - j), q = (p, r) => g[(p % c) + (r % c) * c]; a[y * N + x] += amp * mez(mez(q(i, j), q(i + 1, j), s), mez(q(i, j + 1), q(i + 1, j + 1), s), t); } amp *= 0.5; }
  const d = new Uint8ClampedArray(N * N * 4); for (let i = 0; i < N * N; i++) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = lim((a[i] / 0.9375 - 0.5) * 1.5 + 0.5) * 255; d[i * 4 + 3] = 255; } return new ImageData(d, N, N);
}

// --- Mallas de Marrajo: posición de reposo (px de la lámina) y su relieve; cada fotograma se doblan aquí
const CAPAS = {};
for (const [n, m] of Object.entries(MALLA)) {
  const { nx, ny } = m, [x0, y0, x1, y1] = m.caja, N = (nx + 1) * (ny + 1), fijo = new Float32Array(N * 4), pos = new Float32Array(N * 3), rep = new Float32Array(N * 3), ind = [];
  for (let j = 0, i = 0; j <= ny; j++) for (let k = 0; k <= nx; k++, i++) { const a = k / nx, b = j / ny; rep.set([mez(x0, x1, a), mez(y0, y1, b), m.z[i]], i * 3); fijo.set([m.uv[0] + m.uv[2] * a, m.uv[1] + m.uv[3] * b, mez(x0, x1, a), mez(y0, y1, b)], i * 4); if (k < nx && j < ny && m.cel[j * nx + k] === '1') { const q = i + nx + 1; ind.push(i, i + 1, q, i + 1, q + 1, q); } }
  const vao = gl.createVertexArray(), bp = gl.createBuffer(), bf = gl.createBuffer(), bi = gl.createBuffer(); gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, fijo, gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 0); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 16, 8);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ind), gl.STATIC_DRAW); CAPAS[n] = { vao, bp, pos, rep, N, n: ind.length };
}
gl.bindVertexArray(null);
const CUAD = gl.createVertexArray(); gl.bindVertexArray(CUAD); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);

// --- El estado: cada cosa va hacia su meta con `va`
const e = { A: 0, x: 1.6, z: 15, paso: 0, vel: 0, yaw: 0, pit: 0, rol: 0, cyaw: 0, cpit: 0, gesto: 0, cara: 1, caraAl: 0, bd: 0, bdl: 0, bdc: 0, bi: 0, bil: 0, bic: 0, farol: 1, fuego: 0, borde: 3400, nube: 1, golpe: 0, temb: 0, vx: 1200, vy: 740, vz: 1, dedo: [0, 0, 0], tren: [0, 0, 0], trv: [0, 0, 0], faldas: 0, fav: 0, mira: null, modo: 'espera' };
const VA = {}; let vivo = 0;
const va = (o, seg, como = (t) => t * t * (3 - 2 * t)) => Promise.all(Object.entries(o).map(([k, b]) => new Promise((ok) => { VA[k]?.ok(); VA[k] = { a: e[k], b, t: 0, seg, como, ok }; })));
const espera = (seg) => new Promise((ok) => { ESP.push([e.A + seg, ok]); }), ESP = []; let destino = null;
const anda = (x, z, v = 1.05) => new Promise((ok) => { destino?.ok(); destino = { x, z, v, ok }; });

// --- Cómo se dobla. Todo en px de la lámina; al final, a metros
const gira2 = (x, y, a) => { const c = cos(a), s = sin(a); return [x * c - y * s, x * s + y * c]; };
function tronco(x, y, z) { // cuerpo entero por encima de las piernas: respira, se balancea sobre el pie que apoya y gira un poco
  if (AN.mov) return troncoG(x, y, z);
  const p = e.paso, m = lim(e.vel), arr = su(1700, 1100, y), res = 1 + 0.007 * sin(e.A * 1.5) * su(1150, 750, y);
  let dx = x - CX, dy = y - 1150; const g = (0.034 * sin(p) * m + 0.006 * sin(e.A * 0.8)) * arr, w = e.cyaw * (0.35 + 0.65 * arr) + 0.09 * sin(p) * m * arr;
  z += (res - 1) * 900; if (e.cpit) { z += -dy * sin(e.cpit) * su(1250, 1000, y); }
  [dx, z] = [dx * cos(w) + z * sin(w), z * cos(w) - dx * sin(w)]; [dx, dy] = gira2(dx * res, dy, g); dx += 15 * sin(p) * m * arr;
  if (y > 1120) dx += e.faldas * ((y - 1120) / 700) ** 1.5 * (1 + 0.25 * sin(x * 0.02 + e.A * 3));
  return [CX + dx, 1150 + dy - bote() * su(1900, 1300, y), z];
}
const bote = () => (abs(cos(e.paso)) * 20 - 8) * lim(e.vel);
function cabeza(x, y, z) {
  const f = su(600, 660, y), G = AN.mov ? AN.c.cabeza : null; let dx = x - CX, dy = y - 560;
  if (y > 610) { const i = x < 812 ? 0 : x < 912 ? 1 : 2, k = (y - 610) / 380; dx += e.tren[i] * 130 * k ** 1.25; z += abs(e.tren[i]) * 20 * k; }
  if (e.caraAl > 0 && e.cara !== 2 && y > 540) dy += 26 * e.caraAl * su(530, 600, y) * su(1100, 700, y); // al abrir la boca, la barba baja
  const a = (e.yaw + (G ? G.gira - AN.rumbo * 0.6 : 0)) * (1 - 0.35 * f), b = (e.pit + (G ? G.baja * 0.7 : 0)) * (1 - 0.6 * f); [dx, z] = [dx * cos(a) + z * sin(a), z * cos(a) - dx * sin(a)]; const zz = z; z = z * cos(b) - dy * -sin(b); dy = dy * cos(b) + zz * sin(b) * 0.8; [dx, dy] = gira2(dx, dy, (e.rol + (G ? G.ladea : 0)) * (1 - 0.5 * f));
  return tronco(CX + dx, 560 + dy, z + 25);
}
function brazo(x, y, z, l) { // l: 1 el del ancla, -1 el otro. Se abre (l), sube hacia delante (p) y dobla el codo (c)
  const hx = l > 0 ? 1150 : 580, hy = 672, s = l > 0 ? 'bd' : 'bi', p = lim(e.vel), osc = sin(e.paso) * p, w = su(610, 760, y); let dx = x - hx, dy = y - hy;
  const G = AN.mov ? brazoG(l) : null, ade = e[s] + (G ? G[0] : l > 0 ? -0.30 * p + 0.07 * osc : -0.26 * osc) + 0.015 * sin(e.A * 1.5 + l), lado = e[s + 'l'] + (G ? G[1] : l > 0 ? 0.13 * p : 0.03) + 0.012 * sin(e.A * 1.1), cod = e[s + 'c'] + (G ? G[2] : l > 0 ? 0 : 0.16 * p);
  const k = su(880, 1010, y); if (k > 0) { const c = cod * k, ey = 940 - hy; let v = dy - ey; [v, z] = [v * cos(c) + z * sin(c) * 0, z + v * sin(c)]; dy = ey + v; }
  const zz = z - 40, c = ade * w; z = 40 + zz * cos(c) + dy * sin(c); dy = dy * cos(c) - zz * sin(c); [dx, dy] = gira2(dx, dy, -l * lado * w);
  return tronco(hx + dx, hy + dy, z);
}
function pierna(x, y, z) {
  if (AN.mov) return piernaG(x, y, z);
  const l = x < CX ? -1 : 1, m = lim(e.vel), g = max(0, sin(e.paso + (l > 0 ? PI : 0)) ) * m, k = su(1440, 1800, y), j = su(1440, 1640, y) * su(1900, 1660, y); // el pie que se levanta viene hacia delante; la rodilla sale
  const cx = l < 0 ? 640 : 1090, esc = 1 + 0.05 * g * k; const [tx] = tronco(CX, 1400, 0); let dx = cx + (x - cx) * esc + (tx - CX) * (1 - k), dy = PIES + (y - PIES) * esc - 88 * g * k - bote() * (1 - k);
  z += g * (190 * k + 120 * j) - m * 60 * (1 - g) * k * 0; dx += -l * 10 * g * k; return [dx, dy, z];
}
const DOBLA = { faldon: (x, y, z) => { const q = tronco(x, y, z); q[2] -= 40; return q; }, piernas: pierna, cuerpo: tronco, cabeza, cara1: cabeza, cara2: cabeza, cara3: cabeza, brazo_i: (x, y, z) => brazo(x, y, z, -1), brazo_d: (x, y, z) => brazo(x, y, z, 1) };
const mundo = ([x, y, z]) => [e.x + (x - CX) * K, (PIES - y) * K, e.z - z * K];
const punto = (capa, x, y, z) => mundo(DOBLA[capa](x, y, z));
function dobla(n) { const c = CAPAS[n], f = DOBLA[n], { pos, rep } = c; for (let i = 0; i < c.N; i++) { const o = i * 3, q = f(rep[o], rep[o + 1], rep[o + 2]); pos[o] = e.x + (q[0] - CX) * K; pos[o + 1] = (PIES - q[1]) * K; pos[o + 2] = e.z - q[2] * K; } gl.bindBuffer(gl.ARRAY_BUFFER, c.bp); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos); }

// --- El ancla y la cadena: hierro de verdad, modelado aquí con las medidas de la hoja AH-6
const V = { menos: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mas: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], p: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], u: (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
function solido() { const pos = [], nor = [], tex = [], ind = [];
  /** Una barra que sigue `cam` (puntos), con sección `sec(t)` = [medio ancho, medio grueso]; `lados` = [[cos, sin]…]; `ref`: hacia dónde va el grueso. */
  const barra = (cam, sec, { lados = 8, ref = [0, 0, 1], cerrada = false, mat = 0, dura = false } = {}) => { const N = cam.length, L = Array.from({ length: lados }, (_, i) => { const a = (i + (lados === 4 && !dura ? 0 : 0.5)) / lados * 2 * PI; return dura ? [sign(cos(a)) * 1, sign(sin(a)) * 1] : [cos(a), sin(a)]; }), base = pos.length / 3; let lar = 0; const an = [];
    cam.forEach((c, i) => { const a = cam[cerrada ? (i - 1 + N) % N : max(0, i - 1)], b = cam[cerrada ? (i + 1) % N : min(N - 1, i + 1)], t = V.u(V.menos(b, a)), n = V.u(V.x(ref, t)), [w, g] = sec(N > 1 ? i / (N - 1) : 0); if (i) lar += hypot(...V.menos(c, cam[i - 1])); an.push([n, w, g]);
      for (let j = 0; j <= lados; j++) { const [q, r] = L[j % lados], off = [n[0] * q * w + ref[0] * r * g, n[1] * q * w + ref[1] * r * g, n[2] * q * w + ref[2] * r * g]; pos.push(...V.mas(c, off)); nor.push(...V.u([n[0] * q * g + ref[0] * r * w, n[1] * q * g + ref[1] * r * w, n[2] * q * g + ref[2] * r * w])); tex.push(j / lados * 0.55 + c[0] * 0.3, lar * 1.6 + c[1] * 0.4, mat); } });
    const M = cerrada ? N : N - 1; for (let i = 0; i < M; i++) for (let j = 0; j < lados; j++) { const a = base + i * (lados + 1) + j, b = base + ((i + 1) % N) * (lados + 1) + j; ind.push(a, b, a + 1, a + 1, b, b + 1); }
    if (!cerrada) for (const [i, s] of [[0, -1], [N - 1, 1]]) { const o = pos.length / 3, d = V.u(V.menos(cam[i], cam[i + (i ? -1 : 1)])); pos.push(...cam[i]); nor.push(...d); tex.push(0.3, lar, mat); for (let j = 0; j <= lados; j++) { const q = (base + i * (lados + 1) + j) * 3; pos.push(pos[q], pos[q + 1], pos[q + 2]); nor.push(...d); tex.push(0.3 + 0.1 * cos(j), lar + 0.1 * sin(j), mat); if (j < lados) ind.push(o, o + 1 + j, o + 2 + j); } }
  };
  return { barra, sube: () => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); [pos, nor, tex].forEach((d, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ind), gl.STATIC_DRAW); gl.bindVertexArray(null); return { vao, n: ind.length }; } }; }
const EA = 1.0 / 750, a3 = (x, y, z = 0) => [(x - 524) * EA, (y - 240) * EA, z * EA], aro = (r, n, cx = 0, cy = 0, sy = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI; return [cx + r * cos(a), cy + r * sin(a) + sign(sin(a)) * sy, 0]; });
const curva = (p, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * (p.length - 1), k = min(p.length - 2, t | 0), u = t - k, g = (j) => p[max(0, min(p.length - 1, j))]; return [0, 1, 2].map((c) => 0.5 * (2 * g(k)[c] + (g(k + 1)[c] - g(k - 1)[c]) * u + (2 * g(k - 1)[c] - 5 * g(k)[c] + 4 * g(k + 1)[c] - g(k + 2)[c]) * u * u + (3 * g(k)[c] - g(k - 1)[c] - 3 * g(k + 1)[c] + g(k + 2)[c]) * u ** 3)); });
const hazAncla = () => { const s = solido(), b = (v) => v * EA;
  s.barra(aro(b(68), 26), () => [b(17), b(17)], { lados: 9, cerrada: true });
  s.barra([a3(524, 262), a3(524, 300), a3(524, 372)], (t) => [b(29), b(34 - 6 * t)], { lados: 10 });
  s.barra([a3(478, 395), a3(570, 395)], () => [b(40), b(42)], { lados: 4, dura: true, ref: [0, 0, 1] });
  for (const l of [-1, 1]) { s.barra([a3(524 + l * 44, 395), a3(524 + l * 205, 397)], (t) => [b(30 - 5 * t), b(27 - 5 * t)], { lados: 6 }); s.barra([a3(524 + l * 140, 396), a3(524 + l * 166, 396)], () => [b(37), b(34)], { lados: 8 }); }
  s.barra([a3(524, 432), a3(524, 600), a3(524, 760), a3(524, 860), a3(524, 935), a3(524, 992)], (t) => [b(37 + 14 * t), b(33 + 12 * t)].map((v) => v * (t > 0.95 ? 0.06 : 1)), { lados: 4 });
  for (const l of [-1, 1]) { const c = curva([a3(524, 925), a3(524 + l * 92, 905), a3(524 + l * 178, 838), a3(524 + l * 238, 756), a3(524 + l * 264, 700), a3(524 + l * 279, 640)], 18); s.barra(c, (t) => { const w = t < 0.66 ? mez(52, 33, t / 0.66) : t < 0.7 ? mez(33, 60, (t - 0.66) / 0.04) : mez(60, 1, ((t - 0.7) / 0.3) ** 0.9); return [b(w * 0.92), b(t < 0.66 ? w : w * 1.25)]; }, { lados: 4 }); }
  s.barra(Array.from({ length: 60 }, (_, i) => { const t = i / 59, a = t * 13; return a3(524 + 52 * cos(a), 420 + 440 * t, 48 * sin(a)); }), (t) => [b(8 * (1 - 0.5 * t)), b(4)], { lados: 5, mat: 2 }); // el alga
  for (const [x, y, z, r] of [[496, 640, -34, 13], [552, 520, -30, 11], [562, 775, -30, 14], [450, 893, -46, 13], [468, 912, -44, 9], [505, 668, -36, 8]]) s.barra([a3(x, y, z + 6), a3(x, y, z - r)], (t) => [b(r * (1 - 0.45 * t)), b(r * (1 - 0.45 * t))], { lados: 7, ref: [0, 1, 0], mat: 1 }); // lapas
  return s.sube(); }, hazEslabon = () => { const s = solido(); s.barra(aro(0.024, 18, 0, 0, 0.018), () => [0.0088, 0.0088], { lados: 7, cerrada: true }); return s.sube(); };
const HIERRO = { ancla: hazAncla(), eslabon: hazEslabon() }, TIPOS = [[205, 397, 0], [-205, 397, 0], [279, 640, 0], [-279, 640, 0], [238, 756, 45], [-238, 756, 45], [0, 992, 0], [0, 170, 0], [68, 240, 0], [-68, 240, 0], [120, 900, 40], [-120, 900, 40]].map(([x, y, z]) => a3(524 + x, y, z));
// La cadena y el ancla son puntos con peso, atados entre sí: cuelgan, arrastran y caen solos
const NC = 7, LC = 0.074, LA = 0.98; let nudos = [], ultClonc = 0, rueda = 0.5;
const mano = () => punto('brazo_d', 1314, 1470, 45);
const sueltaAncla = () => { const m = mano(); nudos = Array.from({ length: NC + 1 }, (_, i) => { const p = [m[0] + 0.02 * i, max(0.06, m[1] - i * 0.1), m[2] + 0.06 * i]; return { p, a: [...p] }; }); const u = nudos[NC - 1].p, q = [u[0] + 0.25, 0.1, u[2] + LA * 0.96]; nudos[NC] = { p: q, a: [...q] }; };
function fisica(dt) { // Verlet: 0 va en la argolla de la mano, NC-1 es la argolla del ancla y NC su punta
  const m = mano(), M = [0, 1, 1, 1, 1, 1, 9, 26]; const n = 2, h = dt / n;
  for (let s = 0; s < n; s++) {
    nudos.forEach((q, i) => { if (!i) { q.a = [...q.p]; q.p = m; return; } const suelo = i === NC ? 0.09 : i === NC - 1 ? 0.075 : 0.02, v = V.menos(q.p, q.a), roz = q.p[1] <= suelo + 0.004 ? (i >= NC - 1 ? 0.80 : 0.86) : 0.997; q.a = [...q.p]; q.p = [q.p[0] + v[0] * roz, q.p[1] + v[1] * 0.998 - 9.8 * h * h, q.p[2] + v[2] * roz]; });
    for (let k = 0; k < 14; k++) for (let i = 0; i < NC; i++) { const a = nudos[i], b = nudos[i + 1], L = i === NC - 1 ? LA : LC, d = V.menos(b.p, a.p), l = hypot(...d) || 1e-4; if (i < NC - 1 && l < L) continue; const wa = i ? 1 / M[i] : 0, wb = 1 / M[i + 1], f = (l - L) / l / (wa + wb); a.p = V.mas(a.p, d, f * wa); b.p = V.mas(b.p, d, -f * wb); }
    nudos.forEach((q, i) => { const suelo = i === NC ? 0.09 : i === NC - 1 ? 0.075 : 0.02; if (i && q.p[1] < suelo) { const cae = (q.a[1] - q.p[1]) / h; if (i >= NC - 1 && cae > 1.3 && e.A - ultClonc > 0.25) { ultClonc = e.A; golpe(lim(cae / 5), q.p); } q.p[1] = suelo; } });
  }
}
const mat = (o, x, y, z) => new Float32Array([...x, 0, ...y, 0, ...z, 0, ...o, 1]);
function marcoAncla() { const o = nudos[NC - 1].p, y = V.u(V.menos(nudos[NC].p, o)); let r = V.mas([1, 0, 0], y, -y[0]); r = V.u(r); let z = V.x(r, y); const c = cos(rueda), s = sin(rueda), x = V.mas([r[0] * c, r[1] * c, r[2] * c], z, s); z = V.x(x, y); let bajo = 9; for (const p of TIPOS) bajo = min(bajo, o[1] + x[1] * p[0] + y[1] * p[1] + z[1] * p[2]); return mat([o[0], o[1] + max(0, 0.01 - bajo), o[2]], x, y, z); }

// --- Sonidos, hechos al momento
let ac = null; const abre = () => { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); };
const tono = (a, b, d, v = 0.1, tipo = 'sine', en = 0) => { if (!ac) return; const t = ac.currentTime + en, o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.05); };
let blanco = null; const soplo = (f, q, d, v, en = 0) => { if (!ac) return; if (!blanco) { blanco = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const x = blanco.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = random() * 2 - 1; } const t = ac.currentTime + en, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = blanco; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b).connect(g).connect(ac.destination); s.start(t, random() * 0.5, d); };
const son = { paso: (f) => { tono(95, 42, 0.17, 0.32 * f); soplo(260, 1, 0.09, 0.3 * f); }, clonc: (f) => { for (const [a, v, d] of [[182, 0.3, 0.9], [287, 0.16, 0.7], [463, 0.1, 0.5], [811, 0.05, 0.3]]) tono(a, a * 0.985, d, v * f, 'triangle'); tono(70, 34, 0.3, 0.5 * f); soplo(900, 0.7, 0.1, 0.5 * f); }, cadena: () => [0, 0.05, 0.11].forEach((t) => { tono(1500 + random() * 900, 1300, 0.07, 0.022, 'square', t); }), dientes: () => { soplo(2300, 5, 0.035, 0.9); tono(1150, 700, 0.03, 0.12, 'square'); }, luna: () => [880, 740, 622, 523, 440, 370].forEach((f, i) => { tono(f, f * 0.97, 1.5, 0.045, 'sine', i * 0.16); tono(f * 1.5, f * 1.45, 1.1, 0.02, 'sine', i * 0.16 + 0.05); }), fuego: () => { soplo(420, 0.8, 0.5, 0.5); tono(120, 330, 0.4, 0.1, 'sawtooth'); }, rugido: () => { tono(120, 68, 0.9, 0.16, 'sawtooth'); tono(127, 71, 0.9, 0.12, 'sawtooth'); soplo(480, 1.2, 0.7, 0.35); }, risa: () => [0, 0.24, 0.48, 0.74].forEach((t) => { tono(150, 105, 0.17, 0.12, 'sawtooth', t); soplo(620, 2, 0.13, 0.22, t); }) };

// --- Polvo y astillas
const polvo = []; const echa = (p, n, o = {}) => { for (let i = 0; i < n && polvo.length < 90; i++) { const a = random() * 2 * PI, v = random(); polvo.push({ p: [...p], v: [cos(a) * v * (o.v || 1), (o.s || 0.6) * random(), sin(a) * v * 0.6 * (o.v || 1)], t: 0, d: 0.5 + random() * 0.8, r: (o.r || 0.1) * (0.6 + random()), c: o.c || [0.32, 0.36, 0.42], al: o.al || 0.3, g: o.g || 0 }); } };
function golpe(f, p) { son.clonc(0.25 + 0.75 * f); if (f > 0.35) { e.temb = max(e.temb, f); echa([p[0], 0.05, p[2]], 14 * f, { v: 1.8, r: 0.2, al: 0.10 }); echa([p[0], 0.08, p[2]], 12 * f, { v: 1.8, s: 3.4, r: 0.02, al: 1, g: 9, c: [0.62, 0.5, 0.34] }); } }

// --- Cada fotograma
let W = 1, HH = 1, res = min(devicePixelRatio || 1, 1.5), ultimo = 0, muestra = [], lentos = 0;
const medidas = () => { W = innerWidth; HH = innerHeight; lienzo.width = W * res; lienzo.height = HH * res; }; addEventListener('resize', medidas);
const lam = (p) => [MED + F * p[0] / p[2], HOR + F * (OJO - p[1]) / p[2]];
/** La vista: se ve todo el alto de la lámina con e.vz = 1; nunca se sale de ella. */
function vista() { const alto = min(1568, 2352 * HH / W) * 0.97 / e.vz, ancho = alto * W / HH, t = e.temb ** 2 * 26, mx = ancho / 2 + alto * 0.004 + 2, my = alto / 2 + ancho * 0.004 + 2, vx = lim(e.vx + sin(e.A * 47) * t, mx, 2352 - mx), vy = lim(e.vy + sin(e.A * 61) * t, my, 1568 - my), g = 0.008 * sin(e.A * 0.55); return { vx, vy, sx: 2 / ancho, sy: 2 / alto, g, ancho, alto }; }
const aLam = (x, y) => { const v = vista(), a = (x / W * 2 - 1) / v.sx, b = -(1 - y / HH * 2) / v.sy, [p, q] = gira2(a, b, -v.g); return [v.vx + p, v.vy + q]; };
const lunaEn = (l) => { const a = l[0] - 0.38 * (l[1] - 900) > e.borde ? 1 : 0; return hypot(l[0] - e.dedo[0], l[1] - e.dedo[1]) < e.dedo[2] * 0.9 ? 1 - a : a; };
function avanza(dt) {
  e.A += dt; for (const [k, v] of Object.entries(VA)) { v.t += dt; const q = lim(v.t / v.seg); e[k] = mez(v.a, v.b, v.como(q)); if (q >= 1) { delete VA[k]; v.ok(); } }
  for (let i = ESP.length - 1; i >= 0; i--) if (ESP[i][0] <= e.A) ESP.splice(i, 1)[0][1]();
  // anda: a golpes, con peso; al apoyar cada pie, suena y se nota
  let quiere = 0; if (AN.mov) andaGrabado(dt); else if (destino) { const dx = destino.x - e.x, dz = destino.z - e.z, d = hypot(dx, dz); quiere = d > 0.04 ? 1 : 0; if (quiere) { const v = destino.v * e.vel * (0.72 + 0.4 * abs(sin(e.paso))) * dt, k = min(1, v / d); e.x += dx * k; e.z += dz * k; } else { const o = destino.ok; destino = null; o(); } }
  e.vel += ((quiere ? 1 : 0) - e.vel) * min(1, dt * 4); if (e.vel > 0.03 && !AN.mov) { const an = e.paso; e.paso += dt * 3.7 * (0.35 + 0.65 * e.vel); if (Math.floor(an / PI) !== Math.floor(e.paso / PI) && e.vel > 0.25) { const cer = lim(3.6 / e.z, 0.12, 1); son.paso(cer); son.cadena(); e.temb = max(e.temb, 0.32 * cer); echa([e.x + (Math.floor(e.paso / PI) % 2 ? 0.24 : -0.24), 0.03, e.z - 0.15], 4, { v: 0.7, s: 0.25, r: 0.12, al: 0.16 }); } }
  e.temb = max(0, e.temb - dt * 1.7); e.golpe *= exp(-dt * 4);
  // trenzas con farol y faldones: van con retraso
  postura(dt); const tira = (AN.mov ? lim(-AN.vx * 0.0011, -0.2, 0.2) : 0.10 * sin(e.paso - 0.7) * e.vel) - e.yaw * 0.30 - e.rol; e.tren.forEach((v, i) => { e.trv[i] += ((tira - v) * (26 + i * 5) - e.trv[i] * 2.1) * dt; e.tren[i] = lim(v + e.trv[i] * dt, -0.5, 0.5); }); e.fav += (((AN.mov ? lim(-AN.vx * 0.28, -60, 60) : 26 * sin(e.paso - 0.9) * e.vel) + 5 * sin(e.A * 1.3) - e.faldas) * 30 - e.fav * 4) * dt; e.faldas += e.fav * dt;
  if (e.mira) { const [hx, hy] = lam(punto('cabeza', CX, 430, 60)), d = F / e.z; e.yaw += (lim((e.mira[0] - hx) / d * 0.75, -0.46, 0.46) - e.yaw) * min(1, dt * 5); e.pit += (lim((e.mira[1] - hy) / d * 0.5, -0.2, 0.26) - e.pit) * min(1, dt * 5); }
  const [cx, cy] = lam(punto('cuerpo', CX, 700, 100)), l = lunaEn([cx, cy]); e.fuego += (l - e.fuego) * min(1, dt * 5); if (l !== e.era) { if (l) { son.fuego(); e.golpe = 1; } e.era = l; }
  if (nudos.length) fisica(dt);
  for (const p of polvo) { p.t += dt; p.v[1] -= p.g * dt; p.p = V.mas(p.p, p.v, dt); if (p.g && p.p[1] < 0.02) { p.p[1] = 0.02; p.v = [0, 0, 0]; } else if (!p.g) p.v = p.v.map((v) => v * exp(-dt * 2.4)); } for (let i = polvo.length - 1; i >= 0; i--) if (polvo[i].t > polvo[i].d) polvo.splice(i, 1);
}
const comun = (p, v) => { gl.useProgram(p.p); gl.uniform4f(p.u('uV'), v.vx, v.vy, v.sx, v.sy); gl.uniform2f(p.u('uG'), cos(v.g), sin(v.g)); gl.uniform1f(p.u('uBorde'), e.borde); gl.uniform1f(p.u('uT'), e.A % 1000); gl.uniform1f(p.u('uNube'), e.nube); gl.uniform3f(p.u('uDedo'), ...e.dedo); gl.uniform1i(p.u('uRuido'), 7); };
function cuadro() {
  const v = vista(), titila = 0.88 + 0.12 * sin(e.A * 9) * sin(e.A * 5.3), lejos = 0.52 + 0.48 * su(13, 4.5, e.z); gl.viewport(0, 0, lienzo.width, lienzo.height); gl.depthMask(true); gl.clearColor(0.02, 0.04, 0.08, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); pon(7, 'ruido');
  comun(P_FONDO, v); pon(0, 'cubierta'); gl.uniform1i(P_FONDO.u('uTex'), 0); gl.bindVertexArray(CUAD); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  const brillo = (tipo, p, w, h, al, c = [1, 1, 1], o = {}) => { if (al < 0.01) return; const g = P_BRI; comun(g, v); gl.uniform4f(g.u('uP'), ...p, o.todo ? 1 : 0); gl.uniform2f(g.u('uS'), w, h); gl.uniform1f(g.u('uTumba'), o.tumba ? 1 : 0); gl.uniform1i(g.u('uTipo'), tipo); gl.uniform3f(g.u('uC'), ...c); gl.uniform1f(g.u('uAl'), al); gl.uniform1f(g.u('uK'), o.k || 0); pon(0, 'joya'); gl.uniform1i(g.u('uTex'), 0); gl.bindVertexArray(CUAD); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  for (const n of ['faldon', 'piernas', 'cuerpo', 'cabeza', 'brazo_i', 'brazo_d']) dobla(n); const cara = e.caraAl > 0.01 ? `cara${e.cara}` : null; if (cara) dobla(cara);
  const pinta = (n, sombra = 0, al = 1) => { const g = P_FIG, cab = n.startsWith('ca'); gl.uniform1f(g.u('uSombra'), sombra); gl.uniform1f(g.u('uYaw'), e.cyaw + (cab ? e.yaw : 0)); gl.uniform1f(g.u('uCab'), n === 'cabeza' ? 1 : 0); gl.uniform1f(g.u('uAl'), al); gl.bindVertexArray(CAPAS[n].vao); gl.drawElements(gl.TRIANGLES, CAPAS[n].n, gl.UNSIGNED_SHORT, 0); };
  const figura = () => { comun(P_FIG, v); ['mar-h', 'mar-e', 'mar-n'].forEach((t, i) => pon(i, t)); gl.uniform1i(P_FIG.u('uH'), 0); gl.uniform1i(P_FIG.u('uE'), 1); gl.uniform1i(P_FIG.u('uN'), 2); gl.uniform1f(P_FIG.u('uFarol'), e.farol * titila); gl.uniform1f(P_FIG.u('uFuego'), e.fuego * (0.85 + 0.15 * sin(e.A * 7))); gl.uniform1f(P_FIG.u('uLejos'), lejos); gl.uniform1f(P_FIG.u('uGolpe'), e.golpe); };
  // las sombras: la larga, que cae hacia nosotros (la luna está detrás), y la de cada pie
  figura(); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LESS); for (const n of ['piernas', 'cuerpo', 'brazo_i', 'brazo_d', 'cabeza']) pinta(n, 1); gl.disable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
  for (const x of [600, 1130]) { const q = punto('piernas', x, 2130, 40), k = lim(1 - q[1] * 3.5); brillo(3, [q[0], 0.005, q[2]], 0.27, 0.22, 0.85 * k, undefined, { tumba: 1 }); } brillo(3, [e.x, 0.005, e.z], 0.62, 0.4, 0.5, undefined, { tumba: 1 });
  const hierro = () => { const M = marcoAncla(), pie = (p, r, al) => brillo(3, [p[0], 0.005, p[2]], r, r * 0.8, al * lim(1 - p[1] * 1.3), undefined, { tumba: 1 }); const c = V.mas(nudos[NC - 1].p, V.menos(nudos[NC].p, nudos[NC - 1].p), 0.5); pie(nudos[NC].p, 0.45, 0.75); pie(c, 0.34, 0.6); pie(nudos[NC - 1].p, 0.24, 0.6);
    comun(P_3D, v); pon(0, 'oxido'); gl.uniform1i(P_3D.u('uTex'), 0); gl.uniform1f(P_3D.u('uFarol'), e.farol * titila); gl.uniform3f(P_3D.u('uPecho'), ...punto('cabeza', CX, 860, 190)); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE);
    const da = (m, s, gor) => { gl.uniformMatrix4fv(P_3D.u('uM'), false, m); gl.bindVertexArray(s.vao); gl.uniform1f(P_3D.u('uHull'), gor); gl.cullFace(gl.FRONT); gl.drawElements(gl.TRIANGLES, s.n, gl.UNSIGNED_SHORT, 0); gl.uniform1f(P_3D.u('uHull'), 0); gl.cullFace(gl.BACK); gl.drawElements(gl.TRIANGLES, s.n, gl.UNSIGNED_SHORT, 0); };
    da(M, HIERRO.ancla, 0.0065); for (let i = 0; i < NC - 1; i++) { const a = nudos[i].p, b = nudos[i + 1].p, y = V.u(V.menos(b, a)); let x = V.u(V.x(y, [0.3, 0.1, 1])), z = V.x(x, y); if (i % 2) [x, z] = [z, V.mas([0, 0, 0], x, -1)]; da(mat(V.mas(a, V.menos(b, a), 0.5), x, y, z), HIERRO.eslabon, 0.003); }
    gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.disable(gl.DEPTH_TEST); };
  const detras = nudos.length && nudos[NC].p[2] > e.z - 0.15; if (detras) hierro();
  figura(); for (const n of ['faldon', 'piernas', 'cuerpo']) pinta(n);
  if (e.fuego > 0.02) { const j = punto('cuerpo', 914, 952, 130), s = 0.052; brillo(0, j, 0.26, 0.26, 0.42 * e.fuego * lunaEn(lam(j)), [0.06, 0.34, 0.85]); brillo(2, j, s, s * 0.9, e.fuego); figura(); }
  pinta('brazo_i'); if (e.bdl < 0.5) pinta('brazo_d'); pinta('cabeza'); if (cara) pinta(cara, 0, e.caraAl); if (e.bdl >= 0.5) pinta('brazo_d');
  const ojos = [[813, 408], [919, 408]].map(([x, y]) => punto('cabeza', x, y, 70)); ojos.forEach((q, i) => { const m = lunaEn(lam(q)) * e.fuego; brillo(0, q, 0.085, 0.085, 0.5 * m, [0.05, 0.32, 0.9]); brillo(1, V.mas(q, [0, 0.012, 0]), 0.034, 0.05, 0.9 * m, undefined, { k: i * 0.37 }); });
  for (const [x, y] of [[767, 860], [965, 860], [865, 935]]) { const q = punto('cabeza', x, y, 200); brillo(0, q, 0.2, 0.2, 0.42 * e.farol * titila * (1 - lunaEn(lam(q))), [1, 0.55, 0.18]); }
  if (nudos.length && !detras) hierro();
  for (const p of polvo) brillo(5, p.p, p.r * (1 + p.t * 1.5), p.r * (1 + p.t), p.al * (1 - p.t / p.d), p.c);
  brillo(4, [0, 0, 1], 1, 1, 0.75, undefined, { todo: 1 });
}
function bucle(t) { requestAnimationFrame(bucle); const ms = t - ultimo; ultimo = t; if (ms <= 0) return; if (ms < 300 && e.modo !== 'espera') { muestra.push(ms); lentos = lentos * 0.985 + (ms > 24 ? 0.015 : 0); if (lentos > 0.6 && res > 0.8 && muestra.length > 90) { res = max(0.75, res * 0.85); lentos = 0; medidas(); } }
  let q = min(ms / 1000, 0.05) * PRISA; while (q > 0) { avanza(min(q, 0.02)); q -= 0.02; } cuadro(); }
const mide = () => { if (muestra.length > 30) { const m = muestra.reduce((a, b) => a + b, 0) / muestra.length; $('fluidez').textContent = `${Math.round(1000 / m)} imágenes por segundo · tirones ${(muestra.filter((x) => x > 40).length / muestra.length * 100).toFixed(1).replace('.', ',')} % · nitidez ${res.toFixed(2).replace('.', ',')}`; } }; setInterval(mide, 1000);

// --- Gestos y la escena
const mira = (yaw, pit, seg, rol = 0) => va({ yaw, pit, rol }, seg);
const boca = async (n, seg) => { e.cara = n; await va({ caraAl: 1 }, 0.12); await espera(seg); await va({ caraAl: 0 }, 0.18); };
async function castanetea(n) { e.cara = 1; for (let i = 0; i < n; i++) { await va({ caraAl: 1 }, 0.09); await va({ caraAl: 0 }, 0.07); son.dientes(); } }
async function lanza() { // levanta el ancla por delante y la deja caer
  const cx = e.vx; if (W < HH) va({ vx: cx + 120 }, 1.2); va({ cyaw: -0.16, cpit: -0.05 }, 0.5); await va({ bd: -0.25, bdl: 0.18 }, 0.45); va({ cyaw: 0.10, cpit: 0.04 }, 1.1); await va({ bd: 0.42, bdl: 1.22, bdc: 0.15 }, 1.25); await espera(0.55); e.cara = 1; va({ caraAl: 1 }, 0.12); son.rugido(); await va({ bd: 0.12, bdl: 0.10, bdc: 0, cyaw: 0.05, cpit: 0.10 }, 0.26, (t) => t * t); await espera(0.7); va({ caraAl: 0 }, 0.2); if (W < HH) va({ vx: cx }, 1.5); await va({ bd: 0, bdl: 0, cyaw: 0, cpit: 0 }, 0.8); }
let turno = 0;
async function escena() {
  const yo = ++turno, sigo = () => yo === turno; document.body.classList.add('cine'); e.modo = 'cine'; e.mira = null; e.dedo[2] = 0; for (const k of Object.keys(VA)) delete VA[k]; destino = null;
  Object.assign(e, { x: 2.75, z: 13.4, yaw: 0, pit: 0, rol: 0, cyaw: 0, cpit: 0, caraAl: 0, bd: 0, bdl: 0, bdc: 0, bi: 0, bil: 0, bic: 0, borde: 3400, nube: 1, farol: 1, fuego: 0, era: 0, vx: 1430, vy: 860, vz: 1.75 }); sueltaAncla();
  const pasos = [
    async () => { va({ vx: 1300, vy: 800, vz: 1.25 }, 7); await anda(1.75, 8.4); },
    async () => { va({ vx: 1200, vy: 790, vz: 1.02 }, 5); await anda(0.05, 4.2); await espera(0.5); },
    async () => { va({ vx: 1190, vy: 880, vz: 1.7 }, 2.2); await mira(-0.40, 0.03, 1.1); await espera(0.6); await mira(0.42, 0.02, 1.4); await espera(0.6); await mira(0, 0.05, 0.8); },
    async () => { va({ vz: 1.12, vy: 800 }, 2.6); va({ nube: 0 }, 2.4); son.luna(); mira(0.40, -0.16, 1.2, 0.03); await espera(1.3); va({ borde: 700 }, 3.4, (t) => t); await espera(0.9); mira(0.30, 0.20, 0.5); va({ bi: 0.85, bic: 0.5, bil: 0.05 }, 1); await espera(1.0); await mira(-0.36, 0.22, 0.7); await espera(1.1); va({ borde: -1600 }, 0.6); va({ vz: 1.5, vy: 900 }, 1); },
    async () => { va({ bi: 0, bic: 0, bil: 0 }, 0.8); va({ vz: 2.3, vy: 830, vx: 1190 }, 1.6); await mira(0, 0.08, 0.6); await espera(0.5); await castanetea(5); await mira(0, 0.02, 0.5, 0.16); await espera(0.7); await mira(0, 0.05, 0.4); },
    async () => { va({ vz: 1.0, vy: 860 }, 0.9); await espera(0.4); await lanza(); await espera(0.4); },
    async () => { va({ vz: 1.25, vy: 830 }, 2.4); mira(0, 0.07, 0.8); await anda(0.02, 2.75, 0.9); await espera(0.3); await castanetea(3); await espera(0.6); },
  ];
  for (const p of pasos) { await p(); if (!sigo()) return; }
  document.body.classList.remove('cine'); e.modo = 'libre'; va({ vz: 1.12, vy: 830, vx: 1185 }, 1);
}
const HACE = { repite: escena, luna: () => { const on = e.borde > 0; son.luna(); va({ nube: on ? 0 : 1 }, 0.9); if (on) { e.borde = min(e.borde, 2500); va({ borde: -1600 }, 1.9, (t) => t); } else va({ borde: 3400 }, 1.9, (t) => t); }, anda: async () => { e.mira = null; mira(0, 0.03, 0.4); const lejos = e.z < 5; if (lejos) { va({ vz: 1.04, vy: 860 }, 0.6); e.x = 0.9; e.z = 8.6; sueltaAncla(); } await anda(0.05, 4.2); }, ancla: () => { e.mira = null; mira(0, 0.05, 0.3); lanza(); }, grita: () => { son.rugido(); e.rol = 0; boca(1, 0.9); }, rie: () => { son.risa(); boca(3, 1.2); va({ cpit: -0.07 }, 0.2).then(() => va({ cpit: 0 }, 1)); } };
if (PASOS) { HACE.antes = () => vieneAndando(null); for (const n of Object.keys(PASOS)) HACE[n] = () => vieneAndando(n); }
for (const b of document.querySelectorAll('#mandos button')) b.addEventListener('click', () => { abre(); HACE[b.dataset.h](); });
let sigueDedo = null; const lleva = (ev) => { const [x, y] = aLam(ev.clientX, ev.clientY); e.dedo[0] = x; e.dedo[1] = y; e.mira = [x, y]; };
lienzo.addEventListener('pointerdown', (ev) => { abre(); if (e.modo !== 'libre') return; sigueDedo = ev.pointerId; lienzo.setPointerCapture?.(ev.pointerId); lleva(ev); for (const k of ['yaw', 'pit']) { VA[k]?.ok(); delete VA[k]; } });
lienzo.addEventListener('pointermove', (ev) => { if (ev.pointerId === sigueDedo) lleva(ev); });
for (const t of ['pointerup', 'pointercancel']) lienzo.addEventListener(t, (ev) => { if (ev.pointerId === sigueDedo) sigueDedo = null; });
setInterval(() => { const m = sigueDedo === null ? 0 : 210 / e.vz; e.dedo[2] += (m - e.dedo[2]) * 0.25; if (m === 0 && e.dedo[2] < 2) e.dedo[2] = 0; }, 16);
addEventListener('contextmenu', (ev) => ev.preventDefault()); document.addEventListener('visibilitychange', () => (document.hidden ? ac?.suspend() : ac?.resume()));

medidas(); textura('ruido', ruido(), { rep: 1, crudo: 1 });
await Promise.all(Object.entries(DATOS).map(async ([n, u]) => { const i = new Image(); i.src = u; await i.decode(); textura(n, i, { crudo: n === 'mar-n', rep: n === 'oxido' }); }));
sueltaAncla(); requestAnimationFrame(bucle); document.body.dataset.listo = 1; $('empieza').addEventListener('click', () => { abre(); $('portada').remove(); if (PASOS) { e.modo = 'libre'; e.farol = 1; vieneAndando('pesado'); } else escena(); });
window.marrajo = { AN, e, dobla: (n) => { dobla(n); return CAPAS[n]; }, avanza, cuadro, HACE, escena, prisa: (n) => { PRISA = n; }, sueltaAncla, va, nudos: () => nudos };
