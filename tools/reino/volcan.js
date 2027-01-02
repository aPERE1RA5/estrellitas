// Zona 6 del Reino: el Volcán que no podía dormir. Todo es 3D de verdad: cristales, cueva, agua que refleja y cáscara. Ella y el bebé son sus dibujos, siempre de cara a la cámara.
// Guion en docs/disenos/reino-volcan.md. Aquí, el motor: la cámara, los caminos, los cristales, el agua y los dibujos. Los sitios, en volcan-lago y volcan-cascaron; el estado y el bucle, en volcan-final. Se monta con monta-volcan.mjs.
// Metros: x derecha, y arriba, z delante. Un camino (`hazRuta`) se recorre en metros: `en(u, x)` = el punto a u metros del principio y x metros a la derecha.
const { atan2, sqrt, sign } = Math, QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches, foco = () => (HH > W ? 1.4 : 1.8);
const nor = (a) => { const l = hypot(...a) || 1; return a.map((k) => k / l); }, cru = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mas = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
let semilla = 7; const az = (a = 0, b = 1) => { semilla = (semilla * 16807) % 2147483647; return a + (b - a) * semilla / 2147483647; }; // azar que siempre sale igual: los sitios no cambian de una vez a otra
const cam = { p: [0, 2, -6], m: [0, 1, 0], R: [1, 0, 0], U: [0, 1, 0], F: [0, 0, 1], Rh: [1, 0, 0] };
function ejes(giro = 0) { const f = nor(mas(cam.m, cam.p, -1)), r = nor([f[2], 0, -f[0]]), u = cru(f, r), c = cos(giro), q = sin(giro); cam.F = f; cam.Rh = r; cam.R = mas(r.map((k) => k * c), u, q); cam.U = mas(u.map((k) => k * c), r, -q); }
/** Un camino que gira (`giro(u)`: radianes por metro) y baja (`cae(u)`: metros por metro). */
function hazRuta({ largo, giro, cae, h = 0, p = [0, 0, 0] }) {
  const PASO_R = 0.5, N = floor(largo / PASO_R) + 1, P = [], H_ = [], K = []; for (let i = 0; i < N; i++) { const u = i * PASO_R; P.push([...p]); H_.push(h); K.push(cae(u)); h += giro(u) * PASO_R; p = [p[0] + sin(h) * PASO_R, p[1] - cae(u) * PASO_R, p[2] + cos(h) * PASO_R]; }
  const marco = (u) => { const t = lim(u / PASO_R, 0, N - 1.001), i = floor(t), k = t - i, a = P[i], b = P[i + 1] || a, g = mez(H_[i], H_[i + 1] ?? H_[i], k), c = mez(K[i], K[i + 1] ?? K[i], k), sobra = u < 0 ? u : max(0, u - largo), F = [sin(g), 0, cos(g)]; return { p: [mez(a[0], b[0], k) + F[0] * sobra, mez(a[1], b[1], k), mez(a[2], b[2], k) + F[2] * sobra], F, R: [cos(g), 0, -sin(g)], N: nor([F[0] * c, 1, F[2] * c]), g, c }; };
  return { largo, marco, en: (u, x = 0, y = 0) => { const m = marco(u); return [m.p[0] + m.R[0] * x + m.N[0] * y, m.p[1] + m.N[1] * y, m.p[2] + m.R[2] * x + m.N[2] * y]; } };
}
let RUT = null, alSuelo = () => 0; // el camino de ahora y a qué altura se pisa

// --- Programas. `mira` proyecta; `cielo` es el fondo pintado, que da la vuelta entera: también es la niebla, lo que reflejan los cristales y lo que se ve a través
const COMUN_V = `#version 300 es
precision highp float; uniform vec3 E,R,U,F; uniform vec2 FO; uniform float A; vec4 mira(vec3 p){ vec3 v=p-E; float z=dot(v,F); return vec4(dot(v,R)*FO.x,dot(v,U)*FO.y,z*1.002-.2002,z); }
`, COMUN_F = `#version 300 es
precision highp float; uniform vec3 E,R,U,F; uniform vec2 FO; uniform float A,uEsp; uniform sampler2D uFon; uniform vec4 uFo; uniform vec3 uAmb,uAba; uniform vec4 uLu[5]; uniform vec3 uLc[5]; out vec4 o;
vec3 cielo(vec3 d,float l){ float a=atan(d.x,d.z)*.31831,v=uFo.x-asin(clamp(d.y,-1.,1.))*.95,b=smoothstep(.72,1.08,v); v=abs(v-.03)+.03; return textureLod(uFon,vec2(abs(mod(a*2.+1.5,2.)-1.),clamp(v,.03,.95)),mix(l,6.5,b)).rgb*uFo.w*(1.-.35*b); } // mirando hacia abajo, el fondo se deshace en bruma
vec3 suave(vec3 c){ return mix(c,.72+.28*(1.-exp(-(c-.72)/.28)),step(.72,c)); }
vec3 bruma(vec3 c,vec3 p){ c=suave(c); vec3 v=p-E; float d=length(v); return mix(c,cielo(v/d,uFo.z)*1.05,1.-exp(-pow(d*uFo.y,1.7))); }
vec3 luzde(vec3 n,vec3 p){ vec3 s=mix(uAba,uAmb,n.y*.5+.5); for(int i=0;i<5;i++){ vec3 w=uLu[i].xyz-p; float r=length(w); s+=uLc[i]*(max(dot(n,w/max(r,.01)),0.)*.75+.25)/(1.+r*r*uLu[i].w); } return s; }
#define FUERA if(uEsp<0.&&vP.y<.0) discard;
`;
const PROGS = [], prog3 = (v, f, at) => { const p = gl.createProgram(); for (const [t, q] of [[gl.VERTEX_SHADER, COMUN_V + v], [gl.FRAGMENT_SHADER, COMUN_F + f]]) { const x = gl.createShader(t); gl.shaderSource(x, q); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); const u = {}, P = { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))), v: -1 }; gl.useProgram(p); gl.uniform1i(P.u('uFon'), 1); PROGS.push(P); return P; };
// Los cristales: prismas de seis caras con punta, cientos en un solo dibujado. iP: sitio y alto; iD: hacia dónde crecen y su radio; iC: color, cuánto brilla, cuánto se aplasta, semilla
const P_CRI = prog3(`in vec3 p; in vec3 n; in vec2 q; in vec4 iP; in vec4 iD; in vec4 iC; out vec3 vP,vN; out vec2 vQ; flat out vec4 vC; flat out vec2 vT;
void main(){ vec3 w=normalize(iD.xyz),a=normalize(cross(w,abs(w.y)>.94?vec3(1.,0.,.1):vec3(0.,1.,0.))),b=cross(w,a); float g=iC.w*6.28,c=cos(g),s=sin(g); vec3 a2=a*c+b*s,b2=b*c-a*s; float h=iP.w*(1.-.28*iC.z),r=iD.w*(1.+.30*iC.z); vP=iP.xyz+a2*p.x*r+b2*p.z*r+w*(p.y>.5?h-(1.-p.y)*min(h,r*7.):0.); vN=normalize(a2*n.x/r+b2*n.z/r+w*n.y/h); vQ=q; vC=iC; vT=vec2(r,h); gl_Position=mira(vP); }`,
`in vec3 vP,vN; in vec2 vQ; flat in vec4 vC; flat in vec2 vT; uniform sampler2D uTex;
vec3 tinte(float k){ return k<.5?vec3(.24,.86,.84):k<1.5?vec3(.62,.42,.96):k<2.5?vec3(1.,.50,.80):k<3.5?vec3(.62,.88,1.):k<4.5?vec3(1.,.74,.30):vec3(.20,.14,.34); }
void main(){ FUERA vec3 V=normalize(E-vP),n=normalize(vN); if(dot(n,V)<0.) n=-n; vec3 t=tinte(vC.x); vec3 x=texture(uTex,vec2(vQ.x*vT.x*.26+vC.w*7.,vQ.y*vT.y*.11+vC.w*3.)).rgb; float l=dot(x,vec3(.33)); float fr=pow(1.-max(dot(n,V),0.),3.);
 vec3 tm=mix(t,vec3(dot(t,vec3(.33))),.16); vec3 c=tm*(.50+.52*l)*mix(1.,1.25*l+.35,.35); vec3 lu=luzde(n,vP); float ca=.62+.38*dot(n,normalize(vec3(-.45,.75,-.5))); c*=lu*ca*(.62+.55*vQ.y);
 c=mix(c,cielo(refract(-V,n,.72),2.)*(t*1.1+.12)*1.35,.42*(1.-fr)*(.35+.65*vQ.y)); c+=cielo(reflect(-V,n),1.5)*(.10+.75*fr);
 float an=min(vQ.x,1.-vQ.x)*vT.x,fw=max(fwidth(an),1e-4); c+=(t*.35+.35)*smoothstep(1.6,.2,an/fw/1.2)*.42*smoothstep(26.,8.,length(vP-E)); c+=.30*pow(max(0.,1.-abs(fract(vQ.x*1.3+vQ.y*.5+vC.w)-.5)*6.),2.)*(.35+l*.5)*t;
 c=mix(c,c*vec3(.42,.36,.62),smoothstep(.55,1.,fr)*.65); c+=t*vC.y*(.42+.55*vQ.y)+vec3(.5)*vC.y*vC.y*.12; o=vec4(bruma(c,vP),1.); }`, ['p', 'n', 'q', 'iP', 'iD', 'iC']);
// Lo macizo: suelo, paredes, cáscara. uK: tamaño del dibujo, brillo de espejo, luz propia, relieve
const P_SOL = prog3(`in vec3 p; in vec3 n; in vec3 q; uniform mat3 uM; uniform vec3 uP; out vec3 vP,vN,vQ; void main(){ vP=uP+uM*p; vN=uM*n; vQ=q; gl_Position=mira(vP); }`,
`in vec3 vP,vN,vQ; uniform sampler2D uTex; uniform vec4 uK; uniform vec3 uTin,uDen; uniform vec4 uCal; uniform vec4 uRi[5];
void main(){ FUERA vec3 V=normalize(E-vP),n=normalize(vN); bool den=dot(n,V)<0.; if(den) n=-n; vec3 t=texture(uTex,vQ.xy*uK.x).rgb; vec3 c=mix(t*t*(.35+.65*t),uCal.rgb*(.72+.9*(dot(t,vec3(.33))-.35)),uCal.a)*uTin; if(uDen.x>0.&&den) c=uDen*(.6+.4*t); float h=dot(t,vec3(.33)); vec3 px=dFdx(vP),py=dFdy(vP); vec3 gr=(cross(py,n)*dFdx(h)+cross(n,px)*dFdy(h))/max(abs(dot(cross(px,py),n)),1e-7); n=normalize(n-gr*sign(dot(cross(px,py),n))*uK.w*smoothstep(16.,3.,length(vP-E)));
 vec3 l=luzde(n,vP); vec3 k=c*l*1.5; k*=1.-.75*smoothstep(.55,1.,vQ.z); float fr=pow(1.-max(dot(n,V),0.),3.); k+=cielo(reflect(-V,n),2.)*uK.y*(.22+fr)*(.4+h); k+=c*uK.z;
 for(int i=0;i<5;i++){ float e=A-uRi[i].z; if(uRi[i].w>0.&&e<1.6){ float r=length(vP-vec3(uRi[i].x,vP.y,uRi[i].y)); k+=vec3(.25,.95,.92)*uRi[i].w*exp(-pow((r-e*2.2)*3.2,2.))*(1.-e/1.6)*.7+vec3(.3,.9,1.)*exp(-r*r*3.)*max(0.,1.-e*1.4)*.5*uRi[i].w; } } o=vec4(bruma(k,vP),1.); }`, ['p', 'n', 'q']);
const P_FON = prog3('in vec2 q; out vec2 vU; void main(){ vU=q*2.-1.; gl_Position=vec4(vU,.99999,1.); }', 'in vec2 vU; void main(){ vec3 d=normalize(F+R*vU.x/FO.x+U*vU.y/FO.y); o=vec4(cielo(d,.6),1.); }', ['q']);
// El agua: un espejo de verdad (lo de arriba, pintado antes del revés) que se riza con cada paso
const P_AGUA = prog3('in vec2 q; out vec3 vP; void main(){ vP=vec3(E.x+(q.x*2.-1.)*90.,0.,E.z+(q.y*2.-1.)*90.); gl_Position=mira(vP); }',
`in vec3 vP; uniform sampler2D uRef; uniform vec4 uRi[5]; uniform vec2 uPa; void main(){ vec2 w=vP.xz; float d=length(vP-E); vec2 k=vec2(sin(w.x*2.1+A*1.1+sin(w.y*1.3))+sin(w.y*3.7-A*.9),cos(w.y*2.4+A*.8+sin(w.x*1.7))+sin(w.x*3.1+A*1.3))*.0015; float br=0.;
 for(int i=0;i<5;i++){ float e=A-uRi[i].z; if(uRi[i].w>0.&&e<2.4){ vec2 v=w-uRi[i].xy; float r=length(v); float on=sin(r*9.-e*17.)*exp(-pow((r-e*1.9)*1.3,2.))*(1.-e/2.4)*uRi[i].w; k+=v/max(r,.1)*on*.022; br+=max(on,0.)*.35; } }
 vec2 s=gl_FragCoord.xy/uPa+k*(1.+6./(1.+d*.3)); vec3 re=texture(uRef,s).rgb; float fr=.42+.55*pow(1.-max(dot(normalize(E-vP),vec3(0.,1.,0.)),0.),2.); vec3 fo=mix(vec3(.015,.14,.19),vec3(.05,.36,.42),.5+.5*sin(w.x*.31+sin(w.y*.23)*2.)); for(int i=0;i<5;i++){ vec3 q=uLu[i].xyz-vP; fo+=uLc[i]*.16/(1.+dot(q,q)*.10); }
 vec3 c=mix(fo,re,fr)+vec3(.5,1.,1.)*br; c+=vec3(.6,.95,1.)*pow(max(0.,sin(w.x*5.+k.x*900.)*sin(w.y*6.+A*.7+k.y*900.)),24.)*.35*smoothstep(30.,4.,d); o=vec4(bruma(c,vP),1.); }`, ['q']);
// Un dibujo de pie (o tumbado en el suelo). uD: ancho, alto, por dónde se agarra; uG: giro, corrido x, corrido y, espejo
const P_DIB = prog3(`in vec2 q; uniform vec3 uP,uX,uY; uniform vec4 uD,uG; out vec2 vU; out vec3 vP; void main(){ vU=vec2(uG.w<0.?1.-q.x:q.x,1.-q.y); vec2 a=(q-uD.zw)*uD.xy; float s=sin(uG.x),c=cos(uG.x); a=vec2(a.x*c-a.y*s,a.x*s+a.y*c)+uG.yz; vP=uP+uX*a.x+uY*a.y; gl_Position=mira(vP); }`,
`in vec2 vU; in vec3 vP; uniform sampler2D uTex; uniform vec4 uTin; uniform vec3 uOn; void main(){ FUERA vec4 t=texture(uTex,vec2(vU.x+uOn.x*vU.y*vU.y,vU.y)); if(t.a<.01) discard; vec3 l=mix(min(luzde(normalize(vec3(0.,.4,0.)-F),vP)*1.05,vec3(1.25)),vec3(1.),uOn.y); vec3 c=t.rgb/t.a*uTin.rgb*l; float a=t.a*uTin.a; o=vec4(mix(bruma(c,vP),c,uOn.z)*a,a); }`, ['q']);
// Luces: puntos que suman (brillos, chispas, resplandor de un cristal)
const P_LUZ = prog3('in vec2 q; in vec4 iP; in vec4 iC; out vec2 vU; out vec4 vC; out vec3 vP; void main(){ vU=q*2.-1.; vC=iC; vP=iP.xyz+(R*vU.x+U*vU.y)*iP.w; gl_Position=mira(vP); }', 'in vec2 vU; in vec4 vC; in vec3 vP; void main(){ FUERA float r=length(vU); float f=vC.a>1.5?max(0.,1.-abs(vU.x*vU.y)*42.)*pow(max(0.,1.-r),1.4):pow(max(0.,1.-r),2.); o=vec4(vC.rgb*f*exp(-length(vP-E)*.014),0.); }', ['q', 'iP', 'iC']);

// --- Mallas
let MEMO = 0; const datos = (d, t = gl.ARRAY_BUFFER, uso = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, uso); return b; }, atr = (i, n, paso, en, div = 0) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, paso * 4, en * 4); if (div) gl.vertexAttribDivisor(i, div); };
const vao = (f) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); f(); gl.bindVertexArray(null); return v; };
const CUADRADO = new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), V_CUAD = vao(() => { datos(CUADRADO); atr(0, 2, 2, 0); });
const CRIS = { max: 620, d: new Float32Array(620 * 12) }; CRIS.v = vao(() => {
  const v = [], an = [0, 1, 2, 3, 4, 5].map((i) => i / 6 * 2 * PI + 0.12 * sin(i * 2.3)), ra = [1, 0.9, 1.04, 0.95, 1.02, 0.92], a = an.map((g, i) => [cos(g) * ra[i], 0, sin(g) * ra[i]]), hom = [0.80, 0.74, 0.79, 0.84, 0.77, 0.82], b = a.map(([x, , z], i) => [x * 0.93, hom[i], z * 0.93]), T_ = [0.10, 1, -0.06];
  const cara = (P, Q) => { const n = nor(cru(mas(P[1], P[0], -1), mas(P[2], P[0], -1))), c = (abs(n[1]) > 0.99 ? -n[1] : P[0][0] * n[0] + P[0][2] * n[2]) < 0 ? n.map((k) => -k) : n; P.forEach((p, i) => v.push(...p, ...c, ...Q[i])); };
  for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; cara([a[i], a[j], b[j]], [[0, 0], [1, 0], [1, hom[j]]]); cara([a[i], b[j], b[i]], [[0, 0], [1, hom[j]], [0, hom[i]]]); cara([b[i], b[j], T_], [[0, hom[i]], [1, hom[j]], [0.5, 1]]); }
  for (let i = 1; i < 5; i++) cara([a[0], a[i], a[i + 1]], [[0.5, 0.1], [0.3, 0.2], [0.7, 0.2]]); // la base, para los que caen de punta
  datos(new Float32Array(v)); atr(0, 3, 8, 0); atr(1, 3, 8, 3); atr(2, 2, 8, 6); CRIS.n = v.length / 8; CRIS.b = datos(CRIS.d, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW); atr(3, 4, 12, 0, 1); atr(4, 4, 12, 4, 1); atr(5, 4, 12, 8, 1);
});
const LUCE = { max: 420, d: new Float32Array(420 * 8), n: 0 }; LUCE.v = vao(() => { datos(CUADRADO); atr(0, 2, 2, 0); LUCE.b = datos(LUCE.d, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW); atr(1, 4, 8, 0, 1); atr(2, 4, 8, 4, 1); });
/** Una luz que suma. `estrella`: con sus cuatro puntas. */
const luce = (p, r, c, al = 1, estrella = false) => { if (LUCE.n >= LUCE.max || al < 0.01) return; LUCE.d.set([...p, r, c[0] * al, c[1] * al, c[2] * al, estrella ? 2 : 1], LUCE.n++ * 8); };
/** Una malla a partir de una rejilla: `f(i, j)` = [x, y, z, u, v, oscuro]; las normales salen solas. `hueco(i)`: filas que no se pintan. */
function rejilla(I, J, f, hueco = () => false) {
  const P = []; for (let i = 0; i <= I; i++) for (let j = 0; j <= J; j++) P.push(f(i, j)); const at = (i, j) => P[lim(i, 0, I) * (J + 1) + lim(j, 0, J)], v = new Float32Array(P.length * 9), t = [];
  for (let i = 0, k = 0; i <= I; i++) for (let j = 0; j <= J; j++, k++) { const a = at(i - 1, j), b = at(i + 1, j), c = at(i, j - 1), d = at(i, j + 1), p = P[k], n = nor(cru([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - c[0], d[1] - c[1], d[2] - c[2]])); v.set([p[0], p[1], p[2], ...n, p[3], p[4], p[5] || 0], k * 9); if (i < I && j < J && !hueco(i)) t.push(k, k + J + 1, k + 1, k + 1, k + J + 1, k + J + 2); }
  const m = { n: t.length, bs: [] }; m.v = vao(() => { m.bs.push(datos(v)); atr(0, 3, 9, 0); atr(1, 3, 9, 3); atr(2, 3, 9, 6); m.bs.push(datos(new Uint32Array(t), gl.ELEMENT_ARRAY_BUFFER)); }); MEMO += v.byteLength + t.length * 4; m.by = v.byteLength + t.length * 4; return m;
}
/** Una malla suelta: `v` de 9 en 9 (sitio, normal, dibujo, oscuro) y sus triángulos. */
const mallaDe = (v, t) => { const a = new Float32Array(v), m = { n: t.length, bs: [] }; m.v = vao(() => { m.bs.push(datos(a)); atr(0, 3, 9, 0); atr(1, 3, 9, 3); atr(2, 3, 9, 6); m.bs.push(datos(new Uint32Array(t), gl.ELEMENT_ARRAY_BUFFER)); }); m.by = a.byteLength + t.length * 4; MEMO += m.by; return m; };
/** Una caja dentro de `v`, `t`: centro, medias medidas y ejes [R, U, F]. El dibujo va a `uv` vueltas por metro, con la veta a lo largo. */
function caja(v, t, c, h, [R, U, F] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], uv = 1, osc = 0) {
  const ej = [R, U, F], largo = h.indexOf(max(...h)); for (let e = 0; e < 3; e++) for (const l of [-1, 1]) { const a = (e + 1) % 3, b = (e + 2) % 3, n = ej[e].map((k) => k * l), i = v.length / 9; for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = mas(mas(mas(c, ej[e], l * h[e]), ej[a], x * h[a]), ej[b], y * h[b]), q = [x * h[a] * uv + c[0] * 0.37, y * h[b] * uv + c[2] * 0.37]; v.push(...p, ...n, ...(a === largo ? [q[1], q[0]] : q), osc); } t.push(i, i + 1, i + 2, i + 2, i + 1, i + 3); }
}
const sueltaMalla = (m) => { if (!m) return; gl.deleteVertexArray(m.v); m.bs.forEach((b) => gl.deleteBuffer(b)); MEMO -= m.by; };

// --- Lo que pinta cada sitio: `MUNDO` = { fondo, hor (dónde está el horizonte en su lámina), niebla, amb, aba, agua, pinta() }
let MUNDO = null, usa3 = null, cuenta = 0, tris = 0, espejo = 1, vista = null; const LUZ = Array.from({ length: 5 }, () => ({ p: [0, -99, 0], k: 1, c: [0, 0, 0] })), RIZO = Array.from({ length: 5 }, () => [0, 0, -9, 0]); let turnoRizo = 0;
const rizo = (p, k = 1) => { RIZO[turnoRizo = (turnoRizo + 1) % 5] = [p[0], p[2], s.A, k]; };
function con(P) {
  if (usa3 !== P) { gl.useProgram(P.p); usa3 = P; } if (P.v === cuenta) return P; P.v = cuenta; const c = vista, u = P.u; gl.uniform3fv(u('E'), c.p); gl.uniform3fv(u('R'), c.R); gl.uniform3fv(u('U'), c.U); gl.uniform3fv(u('F'), c.F); gl.uniform2f(u('FO'), foco() * HH / W, foco()); gl.uniform1f(u('A'), s.A); gl.uniform1f(u('uEsp'), espejo);
  gl.uniform4f(u('uFo'), MUNDO.hor, MUNDO.niebla, 4.5, MUNDO.claro ?? 1); gl.uniform3fv(u('uAmb'), MUNDO.amb); gl.uniform3fv(u('uAba'), MUNDO.aba); gl.uniform4fv(u('uLu'), LUZ.flatMap((l) => [...l.p, l.k])); gl.uniform3fv(u('uLc'), LUZ.flatMap((l) => l.c)); if (P === P_SOL || P === P_AGUA) gl.uniform4fv(u('uRi'), RIZO.flat()); return P;
}
const tex = (n) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T[n].t); }, IDEN = [1, 0, 0, 0, 1, 0, 0, 0, 1];
/** Pinta la malla `m` con su dibujo. k: [tamaño, espejo, luz, relieve]; cal: un color que calma el dibujo, y cuánto. */
function solido(m, n, { k = [0.25, 0, 0, 0.02], tin = [1, 1, 1], den = [0, 0, 0], cal = [0, 0, 0, 0], M: mt = IDEN, P = [0, 0, 0] } = {}) { con(P_SOL); tex(n); gl.uniform4fv(usa3.u('uK'), k); gl.uniform3fv(usa3.u('uTin'), tin); gl.uniform3fv(usa3.u('uDen'), den); gl.uniform4fv(usa3.u('uCal'), cal); gl.uniformMatrix3fv(usa3.u('uM'), false, mt); gl.uniform3fv(usa3.u('uP'), P); gl.bindVertexArray(m.v); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); tris += m.n / 3; }
const seVe = (p, r, lejos = 85) => { const v = mas(p, vista.p, -1), z = pto(v, vista.F); if (z < -r || z > lejos) return false; const k = max(z, 0) + r * 0.5; return abs(pto(v, vista.R)) < k * W / HH / foco() + r * 1.2 && abs(pto(v, vista.U)) < k / foco() + r * 1.2; };
/** Cristales: { p, h (alto), d (hacia dónde crece), r, c (color 0-5), on (cuándo sonó), sq, f (semilla) }. */
function cristales(l) { const { d } = CRIS; let n = 0; const { A } = s; for (const c of l) { if (n >= CRIS.max) break; if (!seVe(mas(c.p, c.d, c.h / 2), c.h * 0.6 + c.r)) continue; const t = A < c.on ? 9 : A - (c.on ?? -9), b = t < 1.6 ? (1 - t / 1.6) ** 2 * 0.9 : 0, q = t < 0.7 ? exp(-t * 6) * cos(t * 24) : 0; d.set([...c.p, c.h, ...c.d, c.r, c.c, b + (c.luz || 0), q, c.f], n++ * 12); }
  if (!n) return; con(P_CRI); tex('cristal'); gl.bindVertexArray(CRIS.v); gl.bindBuffer(gl.ARRAY_BUFFER, CRIS.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, n * 12); gl.drawArraysInstanced(gl.TRIANGLES, 0, CRIS.n, n); tris += n * CRIS.n / 3; }
const TINTES = [[0.24, 0.9, 0.86], [0.66, 0.45, 1], [1, 0.5, 0.8], [0.6, 0.88, 1], [1, 0.74, 0.3], [0.2, 0.14, 0.34]];
let PIE = [0, 1, 0]; // hacia dónde crecen los dibujos de pie: con la cámara en alto se inclinan un poco hacia ella, o se verían aplastados
/** Un dibujo en un punto del mundo. Los mismos nombres que en las demás zonas, para que ella ande igual. */
/** Un dibujo que no se ha cargado en esta parte (DE_SITIO): no se pinta, y queda apuntado para las pruebas. */
const FALTAN = new Set(), falta = (n) => { FALTAN.add(`${s.acto}:${n}`); };
function pintaM(n, p, h, { w = h * (T[n]?.a ?? 1), px = 0.5, py = 0, rot = 0, ox = 0, oy = 0, al = 1, bri = 0, emis = 0, sinBruma = 0, tin = [1, 1, 1], esp = 1, plano = null, onda = 0 } = {}) { if (al < 0.01) return; if (!T[n]) return falta(n); con(P_DIB); tex(n); const u = usa3.u, b = 1 + bri; gl.uniform3fv(u('uP'), p); gl.uniform3fv(u('uX'), plano ? plano.R : cam.Rh); gl.uniform3fv(u('uY'), plano ? plano.F : PIE); gl.uniform4f(u('uD'), w, h, px, py); gl.uniform4f(u('uG'), rot, ox, oy, esp); gl.uniform4f(u('uTin'), tin[0] * b, tin[1] * b, tin[2] * b, al); gl.uniform3f(u('uOn'), onda, emis, sinBruma); gl.bindVertexArray(V_CUAD); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
const enRuta = (x, y, z) => { const p = RUT.en(z, x); p[1] += y + alSuelo(z, x); return p; };
function pinta(n, x, y, z, h, o = {}) { pintaM(n, enRuta(x, y, z), h, { emis: /^(ella|cuerpo|coleta|brazo|pierna|suela)/.test(n) ? 0.45 : 0, ...o }); }
function sombra(x, z, r, al = 1) { pintaM('sombra', enRuta(x, 0.025, z), r * 2, { w: r * 2, py: 0.5, al, tin: [0.12, 0.10, 0.2], plano: RUT.marco(z) }); }
function pintaTodo(ref) { // ref: lo que se ve en el agua
  cuenta++; usa3 = null; LUCE.n = 0; gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE); gl.clear(gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T[MUNDO.fondo].t);
  gl.disable(gl.BLEND); MUNDO.duros(ref); if (!ref && MUNDO.agua) { con(P_AGUA); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, REF.t); gl.uniform1i(usa3.u('uRef'), 2); gl.uniform2f(usa3.u('uPa'), lienzo.width, lienzo.height); gl.bindVertexArray(V_CUAD); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  if (MUNDO.mar) MUNDO.mar(); else { con(P_FON); gl.bindVertexArray(V_CUAD); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } // el fondo, lo último: solo donde no hay nada delante
  gl.enable(gl.BLEND); gl.depthMask(false); const l = MUNDO.dibujos(ref); for (const o of l) o.d ??= pto(mas(o.p, cam.p, -1), cam.F); l.sort((a, b) => b.d - a.d); for (const o of l) if (o.d > 0.5 && o.d < 90) o.f();
  for (const p of s.parts) { const q = p.t / p.vida; luce([p.x, p.y, p.z], p.tam * (1.4 - q), p.c, 1 - q * q, true); }
  if (LUCE.n) { con(P_LUZ); gl.bindVertexArray(LUCE.v); gl.bindBuffer(gl.ARRAY_BUFFER, LUCE.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, LUCE.d, 0, LUCE.n * 8); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, LUCE.n); } gl.bindVertexArray(null); gl.depthMask(true);
}
// El espejo del agua: un cuadro aparte, a un tercio
const REF = { w: 0, h: 0, turno: 0 }; function hazRef() { const w = max(64, floor(lienzo.width * 0.36)), h = max(64, floor(lienzo.height * 0.36)); if (REF.w === w && REF.h === h) return; REF.w = w; REF.h = h; if (REF.t) { gl.deleteTexture(REF.t); gl.deleteRenderbuffer(REF.z); gl.deleteFramebuffer(REF.f); } gl.activeTexture(gl.TEXTURE2); REF.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, REF.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); REF.z = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, REF.z); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); REF.f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, REF.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, REF.t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, REF.z); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
function pintaVolcan() {
  if (!MUNDO) { gl.clearColor(0.02, 0.02, 0.05, 1); gl.clear(gl.COLOR_BUFFER_BIT); return; } tris = 0; vista = cam; const y1 = (v) => [v[0], -v[1], v[2]];
  if (MUNDO.agua && (++REF.turno % 2 || REF.w !== max(64, floor(lienzo.width * 0.36)))) { hazRef(); /* el reflejo, una imagen sí y otra no: con las ondas no se nota */ vista = { p: y1(cam.p), R: y1(cam.R), U: y1(cam.U), F: y1(cam.F) }; espejo = -1; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, REF.f); gl.viewport(0, 0, REF.w, REF.h); pintaTodo(true); gl.bindFramebuffer(gl.FRAMEBUFFER, null); vista = cam; espejo = 1; }
  gl.viewport(0, 0, lienzo.width, lienzo.height); pintaTodo(false);
}
/** Dónde se ve un punto del mundo: [x, y, píxeles por metro, metros hasta allí]. */
const aPantalla = (p) => { const v = mas(p, cam.p, -1), d = pto(v, cam.F), k = foco() * HH / 2 / max(d, 0.05); return [W / 2 + pto(v, cam.R) * k, HH / 2 - pto(v, cam.U) * k, k, d]; };
/** El bebé dragón con el casco. b: { p (sitio), modo, paso, alto, esp, rot }. De espaldas, cada paso es el mismo dibujo del revés: se bambolea. */
function pintaBebe(b, al = 1) {
  const h = b.alto ?? 1.05, a = s.A, m = b.modo; if (m === 'lado') { const f = b.paso / PI * 3, n = `bebe-corre${1 + (floor(f) % 6 + 6) % 6}`; pintaM(n, mas(b.p, [0, 1, 0], 0.05 * abs(sin(b.paso))), h, { esp: b.esp ?? 1, emis: 0.45, al }); return; }
  const an = b.m ?? 0, q = sin(b.paso), rot = (b.rot || 0) + 0.07 * q * an + 0.015 * sin(a * 2) * (1 - an), sube = abs(sin(b.paso)) * 0.10 * an + (m === 'frente' ? abs(sin(a * 6)) * 0.10 * (b.rie || 0) : 0); pintaM(m === 'atras' ? 'bebe-atras' : m === 'salta' ? 'bebe-salta' : 'bebe-frente', mas(b.p, [0, 1, 0], sube), h, { esp: m === 'atras' ? (cos(b.paso) > 0 ? 1 : -1) : b.esp ?? 1, rot, emis: 0.45, al });
}
