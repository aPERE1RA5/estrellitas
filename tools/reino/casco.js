// Prueba suelta: el casco de buzo hecho en Blender (blender/casco.py), con luz de verdad, sobre la lámina de la cubierta y bajo el mar.
// Se monta con monta-casco.mjs. El mundo, en metros: x derecha, y arriba, z hacia el fondo. El casco mide 1 de radio en su malla.
const { sin, cos, min, max, PI, exp, hypot, random } = Math, $ = (id) => document.getElementById(id), lim = (v, a = 0, b = 1) => max(a, min(b, v)), mez = (a, b, k) => a + (b - a) * k, su = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lienzo = $('lienzo'), gl = lienzo.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' });
const AN = 2352, AL = 1568, F = 1500, OJO = 1.47, HOR = 784, TAM = 0.58; // la lámina, su cámara y el tamaño del casco
const CAB = `#version 300 es
precision highp float; precision highp int; uniform vec4 uV; /* escala y centro de la lámina en la pantalla */
vec4 lam(vec3 p){ vec2 l=vec2(${AN / 2}.+${F}.*p.x/p.z,${HOR}.+${F}.*(${OJO}-p.y)/p.z); vec2 s=(l-uV.zw)*uV.xy; return vec4(s.x*p.z,-s.y*p.z,p.z*p.z*.02*p.z/p.z-.02*p.z,p.z); }
`;
const prog = (v, f, at) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, 'out vec4 o;' + f]]) { const x = gl.createShader(t); gl.shaderSource(x, CAB + s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
  at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; return { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) }; };
const RUI = `float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float rui(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float red(vec2 p,float t){ /* la red de luz del agua */ vec2 q=p; float a=0.; for(int i=0;i<3;i++){ float k=float(i+1); q+=vec2(sin(q.y*1.7+t*(.7+.2*k)),cos(q.x*1.6-t*(.6+.1*k)))*.55; a+=abs(sin(q.x+q.y*.6)); } return pow(max(1.-a/2.1,0.),2.2); }
`;
const P_FONDO = prog('in vec2 q; out vec2 vU; void main(){ vU=q; vec2 s=(q*vec2(2352.,1568.)-uV.zw)*uV.xy; gl_Position=vec4(s.x,-s.y,.999,1.); }', `${RUI} in vec2 vU; uniform sampler2D uTex; uniform float uMar,uT;
void main(){ vec3 c=texture(uTex,vU).rgb; if(uMar>0.){ vec2 p=vU*vec2(1.5,1.); vec3 a=mix(vec3(.16,.60,.66),vec3(.015,.10,.20),smoothstep(-.1,.95,p.y)); float ang=(p.x-.75)/(p.y+.55); float r=rui(vec2(ang*9.,uT*.16))*.6+rui(vec2(ang*23.+4.,uT*.22))*.4; a+=vec3(.35,.60,.55)*smoothstep(.45,.95,r)*(1.-smoothstep(0.,.85,p.y))*.55; a+=(rui(p*7.)-.5)*.02; c=mix(c,a,uMar); } o=vec4(c,1.); }`, ['q']);
const P_CASCO = prog(`in vec3 p; in vec2 uv; in vec3 n; uniform mat3 uR; uniform vec3 uP; uniform float uE,uTinta; out vec2 vU; out vec3 vN,vP,vL; out float vD;
void main(){ vec3 a=uR*(p*uE); vN=uR*n; vec3 w=uP+vec3(a.x,a.y,-a.z); vU=vec2(uv.x,1.-uv.y); vL=p*1.6; vD=dot(n,normalize(p)); if(uTinta>0.) w+=vec3(vN.x,vN.y,-vN.z)*uTinta*w.z; vP=w; gl_Position=lam(w); }`, `${RUI} in vec2 vU; in vec3 vN,vP,vL; in float vD; uniform sampler2D uTex; uniform float uTinta,uMar,uT;
vec3 cielo(vec3 r,float m){ vec3 d=mix(vec3(.34,.20,.12),vec3(.07,.05,.06),smoothstep(-.75,-.16,r.y)); d=mix(d,vec3(1.45,.90,.46),smoothstep(-.45,.10,r.y)); d=mix(d,vec3(.42,.27,.30),smoothstep(.04,.55,r.y)); d+=vec3(2.6,1.7,.9)*pow(max(dot(r,normalize(vec3(-.55,.42,.72))),0.),26.); d+=vec3(1.7,.9,.35)*pow(max(dot(r,normalize(vec3(.5,.06,-.86))),0.),7.);
  vec3 a=mix(vec3(.01,.06,.12),vec3(.10,.42,.50),smoothstep(-.6,.35,r.y)); a+=vec3(.9,1.9,1.8)*smoothstep(.62,1.,r.y); return mix(d,a,m); }
void main(){ if(uTinta>0.){ o=vec4(mix(vec3(.10,.045,.03),vec3(.01,.05,.09),uMar),1.); return; }
  vec4 t=texture(uTex,vU); vec3 c=pow(t.rgb,vec3(1.9)); vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 v=normalize(vec3(-vP.x,${OJO}-vP.y,vP.z)); 
  float dentro=smoothstep(-.25,-.55,vD)*step(-.80,vL.y)*step(length(vL),1.02); n=normalize(n+(vec3(rui(vL.xy*13.+vL.z*7.),rui(vL.yz*13.+3.),rui(vL.zx*13.+9.))-.5)*.16);
  vec3 r=reflect(-v,n); vec3 dif=mix(mix(vec3(.30,.23,.22),vec3(.66,.58,.64),smoothstep(-.8,.7,n.y)),mix(vec3(.03,.13,.20),vec3(.22,.50,.55),smoothstep(-.7,.8,n.y)),uMar); float luz=max(dot(n,normalize(vec3(-.55,.62,.62))),0.); dif+=mix(vec3(.92,.80,.68),vec3(.30,.50,.48),uMar)*smoothstep(0.,.95,luz);
  float me=smoothstep(.0,.12,c.r-c.b)*.9+.1; vec3 esp=cielo(r,uMar); float fr=.15+.55*pow(1.-max(dot(n,v),0.),3.); vec3 tono=mix(vec3(.5),c/max(max(c.r,max(c.g,c.b)),.05),.75);
  float tin=smoothstep(.02,.16,dot(c,vec3(.33))); vec3 q=c*dif+esp*tono*fr*1.12*me*tin; 
  if(uMar>0.){ float k=red(vP.xz*vec2(9.,9.)+n.xz*1.3,uT)*max(n.y+.25,0.); q+=vec3(.55,1.05,.95)*k*uMar*(.25+c*1.6)*1.3; q=mix(q,vec3(.03,.20,.28),uMar*.16); }
  q*=mix(1.,.33,dentro); q=mix(vec3(dot(q,vec3(.3,.55,.15))),q,.97); q=q/(1.+max(max(q.r,q.g),q.b)*.30)*1.18; o=vec4(pow(q,vec3(1./1.9)),1.); }`, ['p', 'uv', 'n']);
// lo que va plano o casi: 0 cara (se curva), 1 cristal, 2 sombra, 3 burbuja, 4 el casco como dibujo
const P_CUAD = prog(`in vec2 q; uniform mat3 uR; uniform vec3 uP; uniform vec4 uC; /* centro x,y,z en el casco y radio */ uniform float uE; uniform int uTipo; uniform vec2 uS; out vec2 vU; out vec3 vN,vP;
void main(){ vU=q*2.-1.; vec3 w,a; if(uTipo==2){ w=uP+vec3(vU.x*uS.x,0.,-vU.y*uS.y); } else if(uTipo==3){ w=uP+vec3(vU*uS,0.); } else { a=uC.xyz+vec3(vU*uC.w*(uTipo==4?uS:vec2(1.)),0.); if(uTipo==0) a.z-=.22*vU.x*vU.x+.10*vU.y*vU.y; if(uTipo==1) a.z+=.10*(1.-dot(vU,vU)); a=uR*(a*uE); w=uP+vec3(a.x,a.y,-a.z); vN=uR*normalize(vec3(vU*.35,1.)); } vP=w; gl_Position=lam(w); }`,
`${RUI} in vec2 vU; in vec3 vN,vP; uniform sampler2D uTex; uniform int uTipo; uniform float uAl,uT; uniform float uMar; void main(){ float r=length(vU);
  if(uTipo==0||uTipo==4){ vec4 t=texture(uTex,uTipo==0?vec2(vU.x,-vU.y)*.5+.5:vU*.5+.5); if(uTipo==0){ t.rgb*=mix(vec3(.96,.88,.82),vec3(.62,.86,.90),uMar)*(1.-.28*smoothstep(.45,1.,r)); } o=t*uAl; }
  else if(uTipo==1){ if(r>1.) discard; vec3 n=normalize(vN); float b=smoothstep(.10,.0,abs(vU.x*.75+vU.y*.65-.62+vU.x*vU.y*.2))*smoothstep(1.,.75,r)*.55+smoothstep(.035,.0,abs(vU.x*.75+vU.y*.65-.42))*smoothstep(.95,.7,r)*.35; float can=smoothstep(.72,1.,r)*.30; vec3 c=mix(vec3(1.,.90,.80),vec3(.6,.95,1.),uMar); o=vec4(c*(b+can*.5),can*.5+b*.2)*uAl; }
  else if(uTipo==2){ float a=pow(max(1.-r,0.),1.2)*uAl; o=vec4(.05*a,.02*a,.02*a,a); }
  else { if(r>1.) discard; float a=smoothstep(.62,.98,r)*.5+smoothstep(.34,.0,length(vU-vec2(-.35,.4)))*.9; o=vec4(vec3(.75,1.,1.)*a,a*.6)*uAl; } }`, ['q']);

// --- Dibujos y malla
const T = {}, textura = (n, im) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); T[n] = t; };
const bin = Uint8Array.from(atob(MODELO.bin), (c) => c.charCodeAt(0)).buffer, NV = MODELO.vertices, NI = MODELO.indices, E = MODELO.escala, VEN = MODELO.ventana;
const malla = gl.createVertexArray(); gl.bindVertexArray(malla); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(bin, 0, NV * 16), gl.STATIC_DRAW);
gl.vertexAttribPointer(0, 3, gl.SHORT, true, 16, 0); gl.vertexAttribPointer(1, 2, gl.UNSIGNED_SHORT, true, 16, 8); gl.vertexAttribPointer(2, 3, gl.BYTE, true, 16, 12); [0, 1, 2].forEach((i) => gl.enableVertexAttribArray(i));
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(bin, NV * 16), gl.STATIC_DRAW);
const cuad = gl.createVertexArray(); gl.bindVertexArray(cuad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
// Puntos de fuera, para que siempre toque el suelo esté como esté
const DUROS = (() => { const v = new Int16Array(bin, 0, NV * 8), dir = {}; for (let i = 0; i < NV; i++) { const p = [v[i * 8], v[i * 8 + 1], v[i * 8 + 2]].map((q) => q / 32767 * E), l = hypot(...p), k = p.map((q) => Math.round(q / l * 7)).join(); if (!(dir[k]?.l > l)) dir[k] = { l, p }; } return Object.values(dir).map((q) => q.p); })();

// --- Giros (matrices de 3×3 por filas)
const por = (a, b) => [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]));
const gx = (a) => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)], gy = (a) => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)], gz = (a) => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
const col = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];

const e = { t: 0, yaw: -0.35, pit: 0.12, vy: 0, vp: 0, mar: 0, marV: 0, cara: 0, caraV: 0, plano: false, rueda: 0, dedo: null, zoom: 1 }, FIN = 2.9;
let vista, escala, nit = min(devicePixelRatio || 1, 1.5); const burb = Array.from({ length: 16 }, () => ({ x: random() * 2.6 - 1.3, y: random() * 2.4, z: 1.7 + random() * 1.6, r: 0.008 + random() * 0.022, v: 0.16 + random() * 0.2 }));
function mide() { const w = innerWidth, h = innerHeight; lienzo.width = w * nit; lienzo.height = h * nit; escala = max(w / AN, h / AL); const vert = w / h < 1; if (vert) escala = h / AL; vista = [2 * escala / w, 2 * escala / h, AN / 2, max(AL / 2, AL - h / 2 / escala)]; }
addEventListener('resize', mide); mide();

/** Cómo está el casco ahora: giro y sitio. Rueda tumbado sobre su borde, tropieza, se levanta tambaleándose y se queda quieto. */
function sitio() {
  const suelo = lienzo.width / lienzo.height < 1 ? 3.6 : 3.5; let R, x = 0, z = suelo;
  if (e.rueda > 0) {
    const t = FIN - e.rueda, k = lim(t / 1.55), av = 1 - (1 - k) ** 1.9, lev = su(1.35, 1.85, t), amor = t > 1.75 ? exp(-(t - 1.75) * 4.2) * cos((t - 1.75) * 15) * 0.30 * su(1.75, 1.8, t) : 0;
    z = mez(suelo + 6, suelo, av); x = 1.3 * (1 - av) ** 1.2; const spin = -(z - suelo) / (TAM * 1.18); // lo que avanza es lo que gira
    R = por(gy(0.12 * (1 - lev) + e.yaw * lev), por(gz(-(PI / 2 + 0.07) * (1 - lev) + amor), por(gx(amor * 0.6), gy(spin)))); R = por(gx(e.pit * lev), R);
  } else R = por(gx(e.pit), gy(e.yaw));
  const Q = DUROS.map((p) => [0, 3, 6].map((i) => (R[i] * p[0] + R[i + 1] * p[1] + R[i + 2] * p[2]) * TAM)), bajo = min(...Q.map((q) => q[1])), so = [9, -9, 9, -9]; let y = -bajo;
  for (const q of Q) { const k = lim(1 - (q[1] - bajo) / 0.9) ** 0.5; if (!k) continue; so[0] = min(so[0], q[0] * k); so[1] = max(so[1], q[0] * k); so[2] = min(so[2], q[2] * k); so[3] = max(so[3], q[2] * k); } // lo que está cerca del suelo da más sombra
  const m = e.mar, yM = OJO + 0.02 + 0.045 * sin(e.t * 0.9);
  if (m > 0) R = por(gz(0.05 * sin(e.t * 0.7) * m), R); return { R, x, y: mez(y, yM, m), z: mez(z, suelo - 0.35, m), so };
}
const pon = (n) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T[n]); };
const usa = (P, v = vista) => { gl.useProgram(P.p); gl.uniform4fv(P.u('uV'), v); gl.uniform1f(P.u('uMar'), e.mar); gl.uniform1f(P.u('uT'), e.t); };
function casco(s, v = vista) { // la tinta de alrededor es el mismo casco, un poco más gordo y del revés
  usa(P_CASCO, v); gl.bindVertexArray(malla); pon('casco'); gl.uniformMatrix3fv(P_CASCO.u('uR'), false, col(s.R)); gl.uniform3f(P_CASCO.u('uP'), s.x, s.y, s.z); gl.uniform1f(P_CASCO.u('uE'), TAM * E); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
  gl.cullFace(gl.BACK); gl.uniform1f(P_CASCO.u('uTinta'), 0); gl.drawElements(gl.TRIANGLES, NI, gl.UNSIGNED_SHORT, 0);
  gl.cullFace(gl.FRONT); gl.uniform1f(P_CASCO.u('uTinta'), 0.0017); gl.drawElements(gl.TRIANGLES, NI, gl.UNSIGNED_SHORT, 0); gl.disable(gl.CULL_FACE);
}
function plano(tipo, s, { tex, c = [0, 0, 0, 1], t = [1, 1], al = 1, v = vista }) { usa(P_CUAD, v); gl.bindVertexArray(cuad); if (tex) pon(tex); const u = P_CUAD.u; gl.uniform1i(u('uTipo'), tipo); gl.uniformMatrix3fv(u('uR'), false, col(s.R || gx(0))); gl.uniform3f(u('uP'), s.x, s.y, s.z); gl.uniform4fv(u('uC'), c); gl.uniform2fv(u('uS'), t); gl.uniform1f(u('uE'), TAM); gl.uniform1f(u('uAl'), al); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
function dentro(s, v) { gl.enable(gl.DEPTH_TEST); const R = s.R, fr = R[8]; // fr: cuánto mira el casco hacia aquí
  if (e.cara > 0.01 && fr > 0.05) { const y = -0.10 + 0.03 * sin(e.t * 1.3) - 0.9 * (1 - e.cara) ** 2, zz = 0.50, g = Math.atan2(R[2], R[8]) * 0.45, q = { R: por(gy(g), gz(0.04 * sin(e.t * 0.9))), x: s.x + (R[1] * y + R[2] * zz) * TAM, y: s.y + (R[4] * y + R[5] * zz) * TAM, z: s.z - (R[7] * y + R[8] * zz) * TAM }; plano(0, q, { tex: 'cara', c: [0, 0, 0, 0.62], v }); if (e.rie > 0.01) plano(0, q, { tex: 'risa', c: [0, 0, 0.004, 0.62], al: e.rie, v }); }
  plano(1, s, { c: [0, VEN.y, VEN.z + 0.02, VEN.r - 0.02], v }); }
/** El mismo casco, como si fuera un dibujo recortado: se pinta una vez de frente y ya no cambia. */
let marcoD; function aDibujo() { const N = 1024; if (!marcoD) { textura('dibujo', new ImageData(N, N)); marcoD = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, marcoD); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.dibujo, 0); const d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, N, N); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, marcoD); gl.viewport(0, 0, N, N); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const z = 6, px = F / z * TAM * 1.5, s = { R: gx(0), x: 0, y: OJO, z }; casco(s, [1 / px, 1 / px, AN / 2, HOR]); gl.enable(gl.BLEND); dentro(s, [1 / px, 1 / px, AN / 2, HOR]); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); pon('dibujo'); gl.generateMipmap(gl.TEXTURE_2D); }

function pinta() {
  const s = sitio(); if (e.plano) aDibujo(); gl.viewport(0, 0, lienzo.width, lienzo.height); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); usa(P_FONDO); gl.bindVertexArray(cuad); pon('cubierta'); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const so = 1 - e.mar; if (so > 0.01) { const [a, b, c, d] = s.so, X = s.x + (a + b) / 2, Z = s.z - (c + d) / 2, w = (b - a) / 2, h = (d - c) / 2; plano(2, { x: X + 0.20, y: 0, z: Z - 0.08 }, { t: [w * 1.6, h * 1.45], al: 0.75 * so }); plano(2, { x: X, y: 0, z: Z }, { t: [w * 1.2, h * 1.15], al: 0.95 * so }); }
  if (e.plano) { gl.disable(gl.CULL_FACE); plano(4, s, { tex: 'dibujo', c: [0, 0, 0, 1.5] }); } else { gl.disable(gl.BLEND); casco(s); gl.enable(gl.BLEND); dentro(s); }
  if (e.mar > 0.01) { gl.enable(gl.DEPTH_TEST); gl.depthMask(false); for (const b of burb) plano(3, { x: b.x + 0.03 * sin(e.t * 2 + b.z * 9), y: b.y + 0.3, z: b.z }, { t: [b.r, b.r], al: e.mar }); gl.depthMask(true); }
  gl.disable(gl.BLEND); return s;
}
let ant = 0, cuenta = { n: 0, t: 0, lentos: 0 };
function paso(dt) {
  e.t += dt; for (const k of ['mar', 'cara']) e[k] += (e[k + 'V'] - e[k]) * (1 - exp(-dt * 3.2)); e.rie = (e.rie || 0) + ((e.cara > 0.9 && e.t > e.reir ? 1 : 0) - (e.rie || 0)) * (1 - exp(-dt * 9)); if (e.rueda > 0) e.rueda = max(0, e.rueda - dt);
  if (!e.dedo) { e.yaw += e.vy * dt; e.vy *= exp(-dt * 1.7); e.pit += (0.12 - e.pit) * (1 - exp(-dt * 1.2)); }
  for (const b of burb) { b.y += b.v * dt; if (b.y > 2.6) b.y = -0.4; }
}
function cuadro(ms) { const dt = min(0.05, (ms - ant) / 1000 || 0); if (ant && !document.hidden) { cuenta.n++; cuenta.t += ms - ant; if (ms - ant > 25) cuenta.lentos++; if (cuenta.t > 4000) { $('dice').textContent = `${Math.round(cuenta.n / cuenta.t * 1000)} imágenes por segundo · ${(cuenta.lentos / cuenta.n * 100).toFixed(1)} % de tirones · nitidez ${nit}`; cuenta = { n: 0, t: 0, lentos: 0 }; } } ant = ms; if (!window.AUTO) { paso(dt); pinta(); } requestAnimationFrame(cuadro); }
lienzo.addEventListener('pointerdown', (ev) => { lienzo.setPointerCapture(ev.pointerId); e.dedo = { x: ev.clientX, y: ev.clientY, t: ev.timeStamp }; e.vy = 0; });
lienzo.addEventListener('pointermove', (ev) => { if (!e.dedo) return; const dx = (ev.clientX - e.dedo.x) * 0.009, d = max(0.004, (ev.timeStamp - e.dedo.t) / 1000); e.yaw += dx; e.pit = lim(e.pit + (ev.clientY - e.dedo.y) * 0.006, -0.35, 0.9); e.vy = mez(e.vy, dx / d, 0.35); e.dedo = { x: ev.clientX, y: ev.clientY, t: ev.timeStamp }; });
for (const n of ['pointerup', 'pointercancel']) lienzo.addEventListener(n, () => { e.dedo = null; e.vy = lim(e.vy, -9, 9); });
const boton = (id, f) => $(id).addEventListener('click', () => { const v = f(); if (v !== undefined) $(id).setAttribute('aria-pressed', v); });
boton('rueda', () => { e.rueda = FIN; e.yaw = -0.35; e.vy = 0; e.pit = 0.12; e.marV = e.mar = 0; $('mar').setAttribute('aria-pressed', false); });
boton('mar', () => { e.marV = 1 - e.marV; return !!e.marV; }); boton('plano', () => (e.plano = !e.plano));
if (D.cara) boton('cara', () => { e.caraV = 1 - e.caraV; e.reir = e.t + 2.6; return !!e.caraV; }); else $('cara').remove();
window.P = { e, paso, pinta };
Promise.all(Object.entries(D).map(async ([n, u]) => { const i = new Image(); i.src = u; await i.decode(); textura(n, i); })).then(() => { e.rueda = FIN; window.LISTO = true; requestAnimationFrame(cuadro); });
