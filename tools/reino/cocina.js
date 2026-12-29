// Prueba suelta: entrar en la cocina del barco. La lámina de Gemini, puesta sobre una habitación con fondo de verdad: la bodega es una sección curva que se aleja y cada cosa está a su distancia.
// Se monta con monta-cocina.mjs, detrás de comun.js. Medidas en metros: X derecha, Y arriba, Z hacia el fondo; la lámina se pintó desde (0, 1.3, 0).
const G = DATOS.geo, C = () => 0, dC = () => 0, H = () => 0, OJO = 1.3, FP = 1300, CX = 1003, CY = 728, MARCO = 0.25;
const CAM = `uniform vec4 cam;uniform vec2 vis;vec4 mira(vec3 p){vec3 v=p-cam.xyz;float s=sin(cam.w),c=cos(cam.w),z=v.z*c-v.y*s;return vec4(v.x*vis.x,(v.y*c+v.z*s)*vis.y,z*1.0100503-.1608040,z);}`; // cerca .16, lejos 32
const LUZ = `uniform float A;uniform vec4 fuego;uniform vec2 farol;uniform float claro;
float luna(vec3 p){float t=clamp((2.95-p.y)/2.95,0.,1.);vec2 q=vec2(p.x/mix(.55,1.22,t),(p.z-mix(4.05,4.75,t))/mix(.52,1.05,t));q*=q;return smoothstep(1.18,.82,pow(dot(q*q,vec2(1.)),.25));}
float cerca(vec3 p,vec3 l,float k){vec3 d=p-l;return 1./(1.+dot(d,d)*k);}
vec3 luz(vec3 p){vec3 s=mix(vec3(.09,.09,.13),vec3(.95,.92,.95),smoothstep(-1.2,2.2,p.z)*mix(1.,.82,smoothstep(5.5,9.5,p.z)));
s+=vec3(1.5,.62,.18)*(cerca(p,vec3(2.0,.5,4.35),1.6)*fuego.x+cerca(p,vec3(-2.15,.35,3.3),1.6)*fuego.y+cerca(p,vec3(-2.15,.5,4.5),2.2)*fuego.z);s+=vec3(1.5,.95,.4)*(cerca(p,vec3(2.55,1.25,6.9),1.1)*farol.x+cerca(p,vec3(-2.75,1.35,7.2),1.1)*farol.y);return s+vec3(.34,.44,.62)*claro*luna(p);}`;
const SALA = prog(`#version 300 es
precision highp float;in vec3 q;out vec3 P;${CAM}void main(){P=q;gl_Position=mira(q);}`, `#version 300 es
precision highp float;in vec3 P;out vec4 O;uniform sampler2D t,tabla;uniform float modo;${LUZ}
void main(){vec3 c;float a=1.;vec2 T=abs(P.y)<.01?P.xz:vec2(P.y+abs(P.x)*.7,P.z);
if(modo>1.5){c=texture(tabla,vec2(P.x*.6,P.y*.3)).rgb*.62;float e=abs(P.x)-2.;c*=mix(.35,1.,smoothstep(0.,.05,e))*mix(1.,.55,smoothstep(.1,.6,e));O=vec4(c*luz(P),1.);return;}if(modo>.5){float y=P.y-1.5,r=y>0.?length(vec2(P.x,y*1.25))-.9:abs(P.x)-.9;if(r<0.)discard;c=texture(tabla,vec2(P.x,P.y)*.42).rgb*.34;if(r<.17){float v=y>0.?atan(y,P.x)*1.2:P.y;c=texture(tabla,vec2(r*1.3,v*.5)).rgb*(.5+.5*smoothstep(.17,.02,r));c*=1.-.6*smoothstep(.145,.17,r);c+=vec3(.13,.1,.08)*smoothstep(.03,.0,r);}O=vec4(c*(vec3(.42)+vec3(.3,.18,.08)*fuego.w),1.);return;}
vec2 u=vec2(${CX}.+P.x/max(P.z,.3)*${FP}.,${CY}.-(P.y-${OJO})/max(P.z,.3)*${FP}.)/vec2(2000.,1333.33);
vec2 b=min(u,1.-u);float d=smoothstep(0.,.05,min(b.x,b.y))*step(.5,P.z);vec4 p=textureGrad(t,u,dFdx(u),dFdy(u));a=mix(1.,p.a,d);c=mix(texture(tabla,T*.45).rgb*vec3(.62,.55,.52),p.a>.01?p.rgb/p.a:vec3(0.),d);O=vec4(c*luz(P)*a,a);if(a<.02)discard;}`);
const COSA = prog(`#version 300 es
precision highp float;in vec3 q;out vec3 P;out vec2 uv;uniform vec4 caja,eje;uniform float sube;${CAM}
void main(){vec2 u=vec2(${CX}.+q.x/q.z*${FP}.,${CY}.-(q.y-${OJO})/q.z*${FP}.);uv=(u-caja.xy)/caja.zw;P=q;float s=sin(eje.w),c=cos(eje.w);vec2 d=q.xy-eje.xy;P.xy=eje.xy+vec2(d.x*c-d.y*s,d.x*s+d.y*c);P.y+=sube;gl_Position=mira(P);}`, `#version 300 es
precision highp float;in vec3 P;in vec2 uv;out vec4 O;uniform sampler2D t;uniform float bri;${LUZ}void main(){vec4 c=texture(t,uv);if(c.a<.1)discard;O=vec4(c.rgb*(luz(P)+bri),c.a);}`);
const DIBUJO = prog(`#version 300 es
precision highp float;in vec2 q;out vec2 uv;out vec3 P;uniform vec3 pos;uniform vec4 dim,giro;uniform float plano;${CAM}
void main(){uv=vec2(giro.w<0.?1.-q.x:q.x,1.-q.y);vec2 o=(q-dim.zw)*dim.xy;float s=sin(giro.x),c=cos(giro.x);o=vec2(o.x*c-o.y*s,o.x*s+o.y*c)+giro.yz;P=plano>.5?pos+vec3(o.x,.015,o.y):pos+vec3(o,0.);gl_Position=mira(P);}`, `#version 300 es
precision highp float;in vec2 uv;in vec3 P;out vec4 O;uniform sampler2D t;uniform vec4 tin;uniform vec2 brillo;uniform float onda;${LUZ}void main(){vec4 c=texture(t,vec2(uv.x+onda*uv.y*uv.y,uv.y));c.rgb*=tin.rgb*(1.+brillo.x)*mix(max(luz(P),vec3(.34,.33,.42)),vec3(1.),brillo.y);O=c*tin.a;}`);
// El cocinero: persona, y hueso allí donde le da la luna. Una malla con un poco de barriga que mueve piernas, brazos y tronco
const COCO = prog(`#version 300 es
precision highp float;in vec2 q;out vec2 uv;out vec3 P;uniform vec3 pos;uniform vec4 an;uniform float gira;${CAM}
void main(){uv=vec2(q.x,1.-q.y);vec2 o=vec2((q.x-.5)*1.06,q.y*1.84);float l=sign(q.x-.5),h=q.y,pie=smoothstep(.3,.12,h),b=smoothstep(.13,.3,abs(q.x-.5))*smoothstep(.3,.42,h)*smoothstep(.78,.66,h);
o.y+=pie*max(0.,sin(an.x)*l)*an.y*.16*smoothstep(.02,.1,abs(q.x-.5));o.y+=smoothstep(.1,.35,h)*(abs(sin(an.x))*.035*an.y+.008*sin(an.z*2.));o.y+=b*sin(an.x)*l*an.y*.05;o.x+=smoothstep(.1,1.,h)*(sin(an.x)*.05*an.y+an.w);o.x*=1.+.018*sin(an.z*2.)*smoothstep(.3,.5,h)*smoothstep(.8,.6,h);
P=pos+vec3(o.x*gira,o.y,-.2*(1.-pow(abs(q.x*2.-1.),2.)));gl_Position=mira(P);}`, `#version 300 es
precision highp float;in vec2 uv;in vec3 P;out vec4 O;uniform sampler2D t,hueso;uniform float todo;${LUZ}void main(){float m=max(luna(P),todo);vec4 a=texture(t,uv),b=texture(hueso,uv);float k=smoothstep(.35,.65,m);vec4 c=mix(a,b,k);float borde=k*(1.-k)*4.;O=vec4(c.rgb*luz(P)+vec3(.5,.75,1.)*borde*.55*c.a,c.a);if(c.a<.02)discard;}`);
const RAYO = prog(`#version 300 es
precision highp float;in vec2 q;out vec3 P;uniform float z;${CAM}void main(){P=vec3((q.x*2.-1.)*1.45,q.y*3.,z);gl_Position=mira(P);}`, `#version 300 es
precision highp float;in vec3 P;out vec4 O;uniform float al;${LUZ}void main(){float t=(2.95-P.y)/2.95,x=P.x/mix(.55,1.22,t),f=.62+.22*sin(x*7.+A*.23+P.z)+.16*sin(x*17.-A*.31+P.z*2.);O=vec4(vec3(.5,.68,1.)*luna(P)*f*al*mix(1.25,.55,t),0.);}`);
const bufer = (tipo, d) => { const b = gl.createBuffer(); gl.bindBuffer(tipo, b); gl.bufferData(tipo, d, gl.STATIC_DRAW); return b; };
const usa3 = (b) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); };
let vG, iG; { const b = (typeof DATOS.bin === 'string' ? Uint8Array.from(atob(DATOS.bin), (c) => c.charCodeAt(0)) : DATOS.bin); vG = bufer(gl.ARRAY_BUFFER, new Float32Array(b.buffer, 0, G.vertices * 3)); iG = bufer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(b.buffer, G.vertices * 12, G.indices)); }
const tri = [], cara = (a, b, c, d) => tri.push(...a, ...b, ...c, ...c, ...b, ...d), Z0 = -7; // la bodega: la sección, de delante a atrás, y la pared del fondo
for (const l of [-1, 1]) for (let i = 0; i < G.perfil.length - 1; i++) { const [a, b] = [G.perfil[i], G.perfil[i + 1]]; for (let z = Z0; z < G.fondo; z += (G.fondo - Z0) / 12) { const y = z + (G.fondo - Z0) / 12; cara([l * a[0], a[1], z], [l * b[0], b[1], z], [l * a[0], a[1], y], [l * b[0], b[1], y]); } }
for (const l of [-1, 1]) for (let i = 1; i < G.perfil.length - 1; i++) { const [a, b] = [G.perfil[i], G.perfil[i + 1]]; tri.push(0, a[1], G.fondo, l * a[0], a[1], G.fondo, l * b[0], b[1], G.fondo, 0, a[1], G.fondo, l * b[0], b[1], G.fondo, 0, b[1], G.fondo); }
const nSala = tri.length / 3; cara([-4, 0, MARCO], [-4, 4, MARCO], [4, 0, MARCO], [4, 4, MARCO]); for (const l of [-1, 1]) cara([l * 2, -0.1, 2.72], [l * 2, 4, 2.72], [l * 4.4, -0.1, 2.72], [l * 4.4, 4, 2.72]); const vSala = bufer(gl.ARRAY_BUFFER, new Float32Array(tri));
const rej = []; for (let j = 0; j < 22; j++) for (let i = 0; i < 12; i++) { const [a, b, c, d] = [i / 12, (i + 1) / 12, j / 22, (j + 1) / 22]; rej.push(a, c, b, c, a, d, a, d, b, c, b, d); } const vCoco = buf(rej);

// --- Sonidos: madera, cacharros (cada uno con su nota) y fuego. Todos sueltos
const metal = (f, v = 0.06) => { suena('cazo', v * 9, lim(f / 420, 0.7, 1.6)); };
const son = { ...hazSon('madera'), cruje: () => suena('crujido', 0.6, 0.85), pisa: () => suena('paso-pirata', 0.6), chispa: () => suena('ascua', 0.8), luz: () => { suena('clac', 0.4, 1.3); notaArpa(659, 0.5, 0.05, 0.8); notaArpa(880, 0.5, 0.13, 1); }, golpe: () => suena('toc', 0.8) };
const LUGAR = [[0, 0, 0, 0]], BRI = {};
const cosas = G.capas.map((c, i) => { const x = (c.caja[0] + c.caja[2] / 2 - CX) / FP * c.z, y = OJO + (CY - c.caja[1] - c.caja[3] / 2) / FP * c.z; return { ...c, x, y, r: max(c.caja[2], c.caja[3]) / FP * c.z * 0.42, a: 0, v: 0, sube: 0, vy: 0, bri: 0, nota: 420 + (i * 173) % 520 }; });
const VIVAS = cosas.filter((c) => !/viga|barra|horno/.test(c.n)), CUELGA = cosas.filter((c) => c.mv), BLANCO = [1, 1, 1];
const empuja = (o, f) => { o.v += f; o.bri = 0.35; if (/ajos|cebollas|peces/.test(o.n)) suena('toque', 0.6, 0.8); else metal(o.nota); };
function tocaCosa(o) { if (o.mv) { empuja(o, o.a > 0 ? -2.4 : 2.4); return; } o.bri = 0.4; if (o.n === 'arcon') { s.farol[0] = !s.farol[0]; son.luz(); return; } if (/fogon/.test(o.n)) { s.aviva = 1; for (let i = 0; i < 14; i++) vapor(o.n === 'fogon1' ? -2.15 : 2.15, 1); metal(300, 0.04); return; } if (o.sube < 0.01) { o.vy = 1.5; son.golpe(); } }
const vapor = (x, k = 0) => parte({ x: x + (random() - 0.5) * 0.2, y: 1.28, z: 4.5, vx: (random() - 0.5) * 0.15, vy: 0.35 + random() * 0.3 + k * 0.5, g: 0, vida: 1.8 + random(), tam: 0.3, tex: 'punto', c: [0.75, 0.78, 0.85], nube: 1 });

const nuevo = () => ({ A: 0, fase: 'inicio', x: 0, z: -1.3, y: 0, vy: 0, vel: 0, paso: 0, meta: 0, quiso: 0, giro: -9, celebra: -9, susto: -9, ultimo: 0, parts: [], camara: { x: 0, y: 1.36, z: -4.3, p: 0.09 }, farol: [false, false], f1: [0, 0], aviva: 0, zc: 2.7, yc: 1.36, tope: 3, sinVara: true, c: { x: 0, z: 9.3, vel: 0, f: 0, gira: 1, tira: 0, esta: 'lejos', t: 0 }, polvo: Array.from({ length: 46 }, () => [random() * 2 - 1, random() * 2.9, random() * 2 - 1, random() * 6]) });
let s = nuevo();
/** Del estornudo, se desmonta entero ahí mismo: cada hueso salta, rebota en el suelo y se queda delante de él. */
const HUES = [['h-craneo', 0.36, 1.62], ['h-costillas', 0.45, 1.15], ['h-columna', 0.42, 1.1], ['h-pelvis', 0.28, 0.85], ['h-humero', 0.32, 1.2], ['h-humero', 0.32, 1.2], ['h-femur', 0.4, 0.65], ['h-femur', 0.4, 0.65], ['h-tibia', 0.36, 0.3], ['h-tibia', 0.36, 0.3]];
let sueltos = []; function desmonta(c) { if (!T['h-craneo']) return; c.roto = 1; c.esta = 'suelto'; suena('raja', 0.7, 1.2); s.tiembla = s.A; sueltos = HUES.map(([n, h, y], i) => ({ n, h, x: c.x + (i % 2 ? 1 : -1) * (i > 3 ? 0.16 : 0.03), y: y - h / 2, z: c.z - 0.05 - i * 0.01, a: (i % 2 ? -1 : 1) * (0.35 + (i * 0.37) % 0.6), vy: 2.2 + (i * 0.83) % 1.7, vz: -0.25 - (i * 0.31) % 0.5, r: 0, vr: (i % 2 ? 1 : -1) * (4 + (i * 1.7) % 5), fin: /craneo|costillas|pelvis/.test(n) ? 0 : 1.42 })); for (let i = 0; i < 18; i++) parte({ x: c.x + (random() - 0.5) * 0.6, y: 0.4 + random() * 1.2, z: c.z - 0.3, vx: (random() - 0.5) * 2, vy: random(), vz: -0.4, g: 1, vida: 0.8, tam: 0.12, tex: 'punto', c: [0.8, 0.85, 0.95], nube: 1 }); }
function mueveHuesos(dt) { for (const o of sueltos) { const suelo = (o.fin ? 0.05 : o.h * 0.42); o.vy -= 9 * dt; o.y += o.vy * dt; o.x += o.a * dt; o.z = max(2.9, o.z + o.vz * dt); o.r += o.vr * dt; if (o.y < suelo && o.vy < 0) { if (o.vy < -0.9) { suena('toc', min(1, -o.vy * 0.25), 0.8 + random() * 0.6); if (o.n === 'h-craneo') suena('dientes', 0.4); } o.y = suelo; o.vy = o.vy < -0.9 ? -o.vy * 0.42 : 0; o.a *= 0.55; o.vz *= 0.5; o.vr *= 0.4; o.en = 1; } if (o.en && !o.vy) { const k = 1 - exp(-dt * 7), v = Math.round((o.r - o.fin) / 6.2832) * 6.2832 + o.fin; o.r += (v - o.r) * k; o.vr = 0; } } }
const pintaHueso = (o) => { const ha = o.n === 'h-craneo' && s.c.habla ? 0.05 * abs(sin(s.A * 13)) : 0; sombra(o.x, o.z, o.h * 0.6, 0.8 * lim(1 - o.y)); pinta(o.n, o.x, o.y + ha, o.z, o.h, { py: 0.5, rot: o.r + (ha ? 0.1 * sin(s.A * 9) : 0), emis: 0.45 }); };
async function cocinero(v) { sueltos = []; const c = s.c; c.esta = 'viene'; son.cruje(); await hasta(() => c.esta === 'luna', v); if (!sigue(v)) return; await espera(0.9); if (!sigue(v)) return; s.susto = s.A; c.esta = 'coge'; await Promise.all([di('t1'), espera(1.5)]); if (!sigue(v)) return; c.esta = 'achis'; c.t = s.A; son.achis(); setTimeout(() => sigue(v) && desmonta(c), 420); s.tiembla = s.A; for (const o of CUELGA) setTimeout(() => sigue(v) && empuja(o, (o.x > 0 ? 1 : -1) * (1.6 + random() * 1.6)), random() * 350); for (let i = 0; i < 26; i++) parte({ x: c.x + (random() - 0.5) * 0.3, y: 1.45, z: c.z - 0.4, vx: (random() - 0.5) * 2.4, vy: random() * 1.2, vz: -1 - random(), g: 2, vida: 0.9, tam: 0.07, tex: 'punto', c: [0.8, 0.85, 0.95] }); await espera(2.5); if (!sigue(v)) return; c.habla = 1; await di('t2'); c.habla = 0; if (!sigue(v)) return; await espera(0.3); c.dicho = 1; if (parent !== window) return; c.roto = 0; c.esta = 'aparta'; await hasta(() => c.esta === 'quieto', v); if (!sigue(v)) return; s.tope = 7.9; }

const clava = (o, m, k, dt) => o + (m - o) * (1 - exp(-k * dt));
function avanza(dt) {
  s.A += dt; const A = s.A, c = s.c; if (s.fase === 'inicio') { s.camara.x = 0.12 * sin(A * 0.4); return mueve(dt); }
  const anda = dedo && s.fase === 'paseo' && s.z < s.tope ? 1 : 0; s.vel = clava(s.vel, anda * 1.7, 6, dt); s.z = min(s.tope, s.z + s.vel * dt); if (s.z >= s.tope - 0.001) s.vel = clava(s.vel, 0, 14, dt); if (s.vel > 0.1) s.ultimo = A;
  s.meta = lim(dedo ? s.quiso : s.x, -1.05, 1.05); if (abs(s.z - MARCO) < 0.7) s.meta = lim(s.meta, -0.45, 0.45); if (c.esta === 'quieto' && abs(s.z - c.z) < 1.1) s.meta = min(s.meta, 0.45); if (/viene|luna|coge|achis|suelto/.test(c.esta) && s.z > 1.6) s.meta = -0.6; s.x += lim(s.meta - s.x, -1, 1) * min(1, dt * 3.2) * lim(s.vel * 1.2 + 0.3);
  const n = floor(s.paso / PI); s.paso += dt * (2 + s.vel * 3.4) * lim(s.vel * 3); if (floor(s.paso / PI) !== n && s.y < 0.02) { son.paso(); if (random() < 0.2) son.cruje(); }
  if (s.y > 0 || s.vy > 0) { s.y += s.vy * dt; s.vy -= 13 * dt; if (s.y <= 0) { s.y = s.vy = 0; son.golpe(); } }
  // la cámara: por detrás de ella, más alta al entrar; se levanta un poco al llegar él
  const k = s.camara, lejos = 3, ve = c.esta === 'lejos' || c.esta === 'quieto' ? 0 : 1; s.yc = clava(s.yc, ve ? 1.4 : 1.36, 1.5, dt); s.lado = clava(s.lado || 0, ve ? 0.4 : 0, 1.2, dt); k.z = clava(k.z, s.z - lejos, 7, dt); k.x = clava(k.x, s.x * 0.5 + s.lado, 4, dt); const ti = A - (s.tiembla ?? -9); k.y = s.yc + 0.012 * sin(s.paso * 2) * s.vel + (ti < 0.5 ? 0.03 * sin(ti * 60) * (0.5 - ti) * 2 : 0); k.p = 0.09;
  // él: anda, y cada paso pesa
  const va = (x, z, v) => { const d = hypot(x - c.x, z - c.z); if (d < 0.03) { c.vel = clava(c.vel, 0, 9, dt); return true; } c.vel = clava(c.vel, 1, 4, dt); const q = min(d, v * dt); c.x += (x - c.x) / d * q; c.z += (z - c.z) / d * q; const n1 = floor(c.f / PI); c.f += dt * 5; if (floor(c.f / PI) !== n1) { son.pisa(); for (const o of CUELGA) o.v += (random() - 0.5) * 0.25; } return false; };
  if (c.esta === 'viene' && va(0.3, 4.85, 1.15)) c.esta = 'luna'; else if (c.esta === 'aparta' && va(1.42, 5.35, 0.8)) c.esta = 'quieto'; else if (!/viene|aparta/.test(c.esta)) c.vel = clava(c.vel, 0, 8, dt);
  const ta = A - c.t; c.tira = clava(c.tira, c.esta === 'coge' ? 0.1 : c.esta === 'achis' && ta < 0.25 ? -0.2 : 0, c.esta === 'achis' ? 16 : 3, dt); if (c.esta === 'lejos' && s.z > 1.2) { cocinero(vivo); }
  if (s.z > 7.85 && s.fase === 'paseo') acaba(); mueve(dt);
}
function mueve(dt) {
  const A = s.A; mueveHuesos(dt); s.c.todo = clava(s.c.todo || 0, /luna|coge|achis/.test(s.c.esta) ? 1 : 0, 2.2, dt); for (const o of CUELGA) { o.v += (-o.a * 14 - o.v * 0.55 + 0.1 * sin(A * 0.9 + o.x)) * dt; o.a += o.v * dt; if (abs(o.a) > 0.42) o.v *= -0.3, o.a = 0.42 * Math.sign(o.a); } for (const o of VIVAS) { o.bri = max(0, o.bri - dt); if (o.vy || o.sube > 0) { o.sube += o.vy * dt; o.vy -= 14 * dt; if (o.sube <= 0) { o.sube = o.vy = 0; son.golpe(); } } }
  s.aviva = max(0, s.aviva - dt * 0.5); for (let i = 0; i < 2; i++) s.f1[i] = clava(s.f1[i], s.farol[i] ? 1 : 0, 5, dt); if (random() < dt * 2.2) vapor(random() < 0.5 ? -2.25 : 2.2); if (random() < dt * 0.5) son.chispa();
  for (const p of s.parts) { p.t += dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } s.parts = s.parts.filter((p) => p.t < p.vida);
}
// --- Pintar
function comunes({ p, u }) { const c = s.camara, A = s.A, t = (k) => 0.62 + 0.13 * sin(A * 9 + k) + 0.1 * sin(A * 15.7 + k * 3) + 0.08 * sin(A * 4.1 + k); gl.useProgram(p); gl.uniform4f(u('cam'), c.x, c.y, c.z, c.p); gl.uniform2f(u('vis'), fx, fy); gl.uniform1f(u('A'), A); gl.uniform1f(u('claro'), p === COCO.p ? 0.12 : p === DIBUJO.p ? 0.6 : 0.3); gl.uniform4f(u('fuego'), t(0) + s.aviva, t(2), (t(4) + s.aviva) * 0.7, t(0)); gl.uniform2f(u('farol'), s.f1[0] * (0.95 + 0.05 * sin(A * 8)), s.f1[1] * (0.95 + 0.05 * sin(A * 7))); return u; }
let puesto = null;
function pinta(n, x, y, z, h, { w = h * T[n].a, px = 0.5, py = 0, rot = 0, ox = 0, oy = 0, esp = 1, al = 1, emis = 0, bri = 0, tin = BLANCO, plano = false, onda = 0 } = {}) {
  if (al < 0.01 || z - s.camara.z < 0.3) return; if (n.startsWith('ella-')) { const k = NENA; w *= k; h *= k; ox *= k; oy *= k; y *= k; } if (puesto !== 'd') { comunes(DIBUJO); usa(CUAD); puesto = 'd'; } const u = DIBUJO.u;
  gl.uniform3f(u('pos'), x, y, z); gl.uniform4f(u('dim'), w, h, px, py); gl.uniform4f(u('giro'), rot, ox, oy, esp); gl.uniform1f(u('plano'), plano ? 1 : 0); gl.uniform1f(u('onda'), onda); gl.uniform4f(u('tin'), ...tin, al); gl.uniform2f(u('brillo'), bri, emis); gl.bindTexture(gl.TEXTURE_2D, T[n].t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
const sombra = (x, z, r, al = 1) => pinta('sombra', x, 0, z, r * 1.1, { w: r * 2, py: 0.5, plano: true, al, tin: [0.15, 0.12, 0.2], emis: 1 });
const halo = (x, y, z, r, c, al) => { gl.blendFunc(gl.ONE, gl.ONE); pinta('punto', x, y, z, r, { py: 0.5, tin: c, al, emis: 1 }); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); };
function pintaCoco() { const c = s.c; if (c.esta === 'lejos' || c.roto) return; sombra(c.x, c.z, 0.62, 1.3); const u = comunes(COCO); puesto = null; gl.bindBuffer(gl.ARRAY_BUFFER, vCoco); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.uniform3f(u('pos'), c.x, 0, c.z); gl.uniform4f(u('an'), c.f, c.vel, s.A, c.tira); gl.uniform1f(u('gira'), c.gira); gl.uniform1f(u('todo'), c.todo || 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T['td-hueso'].t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T['td-vivo'].t); gl.uniform1i(u('hueso'), 1); gl.drawArrays(gl.TRIANGLES, 0, rej.length / 2); }
function rayo(z) { const u = comunes(RAYO); puesto = null; usa(CUAD); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(u('z'), z); gl.uniform1f(u('al'), 0.075 * su(0.3, 1.6, z - s.camara.z)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
function cuadro() {
  const a = W / HH; fx = 1 / (a > 1.05 ? 0.72 : 0.43); fy = fx * a; const c = s.camara, A = s.A; puesto = null; gl.viewport(0, 0, lienzo.width, lienzo.height); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clearColor(0.03, 0.035, 0.06, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  { const [x, y, w, h] = G.puerta, Z = 11.3, e = 1.1; pinta('puerta', (x + w / 2 - CX) / FP * Z, OJO + (CY - y - h / 2) / FP * Z, Z, h / FP * Z * e, { py: 0.5, emis: 1, tin: [0.62, 0.62, 0.7] }); }
  let u = comunes(SALA); puesto = null; usa3(vSala); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.tabla.t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.bodega.t); gl.uniform1i(u('tabla'), 1); gl.uniform1f(u('modo'), 0); gl.drawArrays(gl.TRIANGLES, 0, nSala); if (c.z < 2.5) { gl.uniform1f(u('modo'), 2); gl.drawArrays(gl.TRIANGLES, nSala + 6, 12); }
  u = comunes(COSA); usa3(vG); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, iG);
  for (const o of [...cosas].sort((p, q) => q.z - p.z)) { if (o.z - c.z < -1.5) continue; gl.uniform4f(u('caja'), ...o.caja); gl.uniform4f(u('eje'), o.x, o.y1, o.z, o.a); gl.uniform1f(u('sube'), o.sube); gl.uniform1f(u('bri'), o.bri); gl.bindTexture(gl.TEXTURE_2D, T[`c-${o.n}`].t); gl.drawElements(gl.TRIANGLES, o.k, gl.UNSIGNED_SHORT, o.i * 2); }
  if (c.z < MARCO - 0.16) { u = comunes(SALA); usa3(vSala); gl.uniform1i(u('tabla'), 1); gl.uniform1f(u('modo'), 1); gl.drawArrays(gl.TRIANGLES, nSala, 6); }
  gl.depthMask(false); const t = (k) => 0.8 + 0.12 * sin(A * 9 + k) + 0.08 * sin(A * 15.7 + k * 3);
  const l = []; for (let i = 0; i < 8; i++) { const z = 3.62 + i * 0.29; l.push([z, () => rayo(z)]); } for (const o of c.z < 9 && s.c.roto ? sueltos : []) l.push([o.z, () => pintaHueso(o)]); l.push([s.c.z, pintaCoco], [s.z, () => princesa()]);
  l.push([4.9, () => { for (const [x, z, k] of [[-1.95, 2.95, 0.42], [2, 2.95, 0.42], [-1.6, 3.2, 0.36], [-2.02, 6.1, 0.5], [-2.13, 7.35, 0.5], [2.12, 7.4, 0.5]]) sombra(x, z - 0.12, k, 0.9); }]);
  l.push([4.3, () => halo(2.04, 0.36, 4.2, 0.75, [1, 0.45, 0.12], 0.34 * t(0) + 0.3 * s.aviva)], [3.5, () => { halo(-2.25, 0.3, 3.35, 0.9, [1, 0.42, 0.1], 0.4 * t(2)); halo(2.25, 0.3, 3.35, 0.9, [1, 0.42, 0.1], 0.36 * t(5)); }], [6.8, () => { halo(2.55, 1.24, 6.85, 1.5, [1, 0.7, 0.3], 0.6 * s.f1[0]); halo(-2.75, 1.37, 7.0, 1.3, [1, 0.7, 0.3], 0.6 * s.f1[1]); }]);
  l.push([4.7, () => { for (const [x, y, z, f] of s.polvo) { const Y = (y + A * 0.03) % 2.9, q = 1 - Y / 2.95; pinta('punto', x * mez(0.5, 1.1, q) + 0.06 * sin(A * 0.4 + f), Y, mez(4.05, 4.75, q) + z * 0.6, 0.016, { py: 0.5, tin: [0.8, 0.9, 1], emis: 1, al: 0.5 + 0.4 * sin(A * 0.8 + f) }); } }]);
  for (const p of s.parts) l.push([p.z, () => { const q = p.t / p.vida; pinta(p.tex, p.x, p.y, p.z, p.tam * (p.nube ? 0.6 + q * 1.4 : 1), { py: 0.5, tin: p.c, al: (p.nube ? 0.13 : 0.9) * su(0, 0.2, q) * (1 - q), emis: p.nube ? 0.2 : 1 }); }]);
  l.sort((p, q) => q[0] - p[0]).forEach(([, f]) => f());
  tocables = s.fase === 'paseo' ? VIVAS.filter((o) => o.z - c.z > 1).map((o) => [o.x, o.y, o.z, o.r, () => tocaCosa(o)]).concat([[-2.75, 1.35, 7.2, 0.3, () => { s.farol[1] = !s.farol[1]; son.luz(); }]]) : [];
}
const NENA = 0.74; // la bodega está a la medida de los piratas: ella es pequeña al lado del cocinero
const mb = () => Math.round(Object.values(T).reduce((a, t) => a + t.w * t.h * 4 * 1.33, 0) / 1e6);
function empieza() { vivo++; s = nuevo(); for (const o of cosas) o.a = o.v = o.sube = o.vy = 0; s.fase = 'paseo'; s.quiso = 0; empiezaMedida(); abreAudio(); $('portada').hidden = true; $('mandos').hidden = false; $('velo').className = ''; }
async function acaba() { s.fase = 'fin'; $('velo').className = 'va'; await espera(1); $('fluidez').textContent = fluidez().replace(/undefined/g, ''); $('mandos').hidden = true; $('portada').hidden = false; $('otra').textContent = 'Otra vez'; }
const ajustes = () => ` · ${mb()} MB`;
async function prepara() {
  for (const [n, [w, h, g]] of Object.entries(PIEZAS)) await deSvg(n, w, h, g);
  await Promise.all(Object.entries(DATOS.img).map(async ([n, u]) => { const i = new Image(); i.src = u; await i.decode(); textura(n, i, n === 'tabla'); })); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) { gl.bindTexture(gl.TEXTURE_2D, T.bodega.t); gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
  $('que').style.display = 'none'; medidas(); document.body.dataset.listo = 1; $('empieza').addEventListener('click', empieza); window.cocina = { get s() { return s; }, avanza, cuadro, mb, pon: (d) => { dedo = d; }, prisa: (v) => { PRISA = v; } }; requestAnimationFrame(bucle);
}
prepara();
