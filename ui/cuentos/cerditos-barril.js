// Los tres cerditos, escena 12: cuesta abajo dentro del barril. La cuesta y el barril son 3D de verdad (WebGL), pintados con los dibujos de Gemini: el suelo se repite con perspectiva,
// el barril es un cuerpo de revolución con las tres caras asomadas a sus agujeros, y lo de los lados son dibujos puestos a su distancia.
import { su, mez, lim } from './motor.js';
import { sombra, cosa, medida, conPajaros, humo, petalos } from './figuras.js';
import { pon } from './cerditos-largo.js';
const S = Math.sin, HOR = 470, FOC = 1000, ALTO = 2.5, ZB = 4.7, RB = 0.86, LB = 0.98, ANCHO = 2.7; // horizonte, distancia focal, altura de la cámara, a cuánto va el barril, su radio, media longitud y medio camino
const FIN = 208, VEL = 6.6;

const V_SUELO = 'attribute vec2 q;uniform vec4 cam;uniform float hor;varying vec2 p;void main(){float y=mix(hor,1500.,q.y);p=vec2(mix(-1000.,4100.,q.x),y);gl_Position=vec4((p-cam.xy)/cam.zw*vec2(2.,-2.),0.,1.);}';
const F_SUELO = `precision highp float;varying vec2 p;uniform sampler2D h,t;uniform float u,cx,cu,hor;
float r(float v){return fract(sin(v*12.99)*4375.5);}float n(float v){float i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(r(i),r(i+1.),f);}
void main(){float z=${(FOC * ALTO).toFixed(1)}/max(p.y-hor,1.),x=(p.x-1555.)/${FOC}.*z+cx-cu*z*z,v=z+u;vec3 a=texture2D(h,vec2(x*.23,-v*.2)).rgb,b=texture2D(t,vec2(x*.34,-v*.24)).rgb;
a*=.93+.14*n(v*.31+x*.13);float o=${ANCHO.toFixed(1)}+.28*n(v*1.3+step(0.,x)*40.)+.12*n(v*5.),k=smoothstep(o+.12,o-.12,abs(x));b*=1.-.17*exp(-pow((abs(x)-.95)*3.2,2.));b=mix(b,a,.55*exp(-x*x*7.)*smoothstep(.3,.7,n(v*.7)));
a*=1.-.35*smoothstep(o+.55,o,abs(x));vec3 c=mix(a,b,k);float f=clamp((z-14.)/62.,0.,1.);c=mix(c,vec3(.70,.78,.60),f*.85);gl_FragColor=vec4(c,1.);}`;
// el barril: `q` = (a lo largo de -1 a 1, ángulo); eje en X, girado `yaw` y rodando `gir`
const V_BAR = `attribute vec2 q;uniform vec4 cam,s;uniform vec3 pos;uniform float gir,hor,gor,modo;uniform vec2 par;varying vec2 uv;varying vec3 nn;varying float am;
void main(){float t,a,r;if(modo<.5){t=q.x;a=q.y;}else if(modo<1.5){t=par.x+q.x*.31;a=par.y+q.y*.40;}else{t=par.x;a=q.y;}
r=mix(${(RB * 0.80).toFixed(3)},${RB},1.-t*t);if(modo>1.5)r*=q.x;float c=cos(a+gir),d=sin(a+gir);vec3 n=normalize(vec3(t*.36,c,d)),v=vec3(t*${LB},r*c,r*d);if(modo>1.5)n=vec3(par.x,0.,0.);
v+=n*gor;float k=cos(s.x),w=sin(s.x);v=vec3(k*v.x+w*v.z,v.y,-w*v.x+k*v.z);n=vec3(k*n.x+w*n.z,n.y,-w*n.x+k*n.z);v+=pos;nn=n;
if(modo<.5){float m=abs(mod(a/3.14159265*2.,2.)-1.)*2.-1.;uv=vec2(.5+.47*m*r/${RB},.5+t*.492);}else if(modo<1.5)uv=vec2(.5+.5*q.x,.5-.5*q.y);else uv=vec2(.5+.485*q.x*sin(a),.5+.485*q.x*cos(a));
vec3 vi=normalize(v-vec3(0.,${ALTO},0.));am=-dot(vi,n);vec2 p=vec2(1555.+${FOC}.*v.x/v.z,hor+${FOC}.*(${ALTO}-v.y)/v.z);gl_Position=vec4((p-cam.xy)/cam.zw*vec2(2.,-2.),0.,1.);}`;
const F_BAR = `precision highp float;varying vec2 uv;varying vec3 nn;varying float am;uniform sampler2D t;uniform float tinta,modo,cara;
void main(){if(tinta>.5){if(am>0.)discard;gl_FragColor=vec4(.17,.10,.07,1.);return;}if(am<0.)discard;vec4 c=texture2D(t,uv);if(modo>.5&&c.a<.1)discard;vec3 n=normalize(nn);float l=.62+.5*max(dot(n,normalize(vec3(-.45,.8,-.45))),0.);if(cara>.5)l=mix(l,1.,.45);
gl_FragColor=vec4(c.rgb*l,c.a);}`;

function crear3D(e) {
  const { gl } = e, sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; return { p, u: (n) => (u[n] ??= gl.getUniformLocation(p, n)) }; };
  const PS = prog(V_SUELO, F_SUELO), PB = prog(V_BAR, F_BAR), bufs = [];
  const malla = (nx, ny, f) => { const v = [], q = []; for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) v.push(...f(x / nx, y / ny)); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const i = y * (nx + 1) + x; q.push(i, i + 1, i + nx + 1, i + 1, i + nx + 2, i + nx + 1); } const a = gl.createBuffer(), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, a); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(q), gl.STATIC_DRAW); bufs.push(a, b); return { a, b, n: q.length }; };
  const M = { suelo: malla(1, 1, (x, y) => [x, y]), cuerpo: malla(14, 48, (x, y) => [x * 2 - 1, y * 2 * Math.PI]), cara: malla(8, 8, (x, y) => [x * 2 - 1, y * 2 - 1]), tapa: malla(1, 32, (x, y) => [x, y * 2 * Math.PI]) };
  const pinta = (m) => { gl.bindBuffer(gl.ARRAY_BUFFER, m.a); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.b); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); };
  for (const n of ['b-hierba', 'b-tierra']) { const t = e.textura(n); if (!t) throw Error(`falta ${n}`); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
  return {
    suelo(u, cx, cu, hor) { gl.useProgram(PS.p); gl.uniform4fv(PS.u('cam'), e.vista()); gl.uniform1f(PS.u('u'), u % 200); gl.uniform1f(PS.u('cx'), cx); gl.uniform1f(PS.u('cu'), cu); gl.uniform1f(PS.u('hor'), hor); gl.uniform1i(PS.u('h'), 0); gl.uniform1i(PS.u('t'), 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, e.textura('b-tierra')); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, e.textura('b-hierba')); pinta(M.suelo); },
    barril(x, y, z, yaw, gir, hor) {
      gl.useProgram(PB.p); const U = PB.u; gl.uniform4fv(U('cam'), e.vista()); gl.uniform4f(U('s'), yaw, 0, 0, 0); gl.uniform3f(U('pos'), x, y, z); gl.uniform1f(U('gir'), gir); gl.uniform1f(U('hor'), hor); gl.uniform1i(U('t'), 0); gl.uniform2f(U('par'), 0, 0);
      const va = (modo, tinta, gor, tex, m, par, cara = 0) => { gl.uniform1f(U('modo'), modo); gl.uniform1f(U('tinta'), tinta); gl.uniform1f(U('gor'), gor); gl.uniform1f(U('cara'), cara); if (par) gl.uniform2f(U('par'), ...par); gl.bindTexture(gl.TEXTURE_2D, e.textura(tex)); pinta(m); };
      va(0, 1, 0.022, 'b-duela', M.cuerpo); for (const l of [-1, 1]) va(2, 0, 0, 'b-fondo', M.tapa, [l, 0]); va(0, 0, 0, 'b-duela', M.cuerpo);
      ['b-cara1', 'b-cara2', 'b-cara3'].forEach((q, i) => { for (const o of [0, Math.PI]) va(1, 0, 0.004, q, M.cara, [(i - 1) * 0.62, o], 1); });
    },
    fin() { bufs.forEach((b) => gl.deleteBuffer(b)); [PS, PB].forEach((p) => gl.deleteProgram(p.p)); },
  };
}

// Lo que hay en la cuesta: [metros, lado (-1…1), qué]. Nada hace perder: rebota, da vueltas o salpica.
const COSAS = [[24, 0.5, 'piedra'], [36, -0.4, 'monton'], [50, 0.45, 'charco'], [64, -0.6, 'piedra'], [66, 0.7, 'piedra'], [78, 0, 'gallinas'], [92, 0.4, 'monton'], [106, -0.45, 'charco'], [118, 0.55, 'piedra'], [126, -0.6, 'piedra'], [136, 0.1, 'monton'], [148, 0, 'valla'], [162, -0.45, 'piedra'], [172, 0.5, 'charco'], [182, 0, 'monton']].map(([u, x, q]) => ({ u, x: x * ANCHO * 0.86, q }));
const MANZANAS = [16, 20, 30, 42, 46, 57, 72, 86, 99, 112, 131, 142, 155, 167, 178].map((u, i) => ({ u, x: 1.7 * S(i * 1.9) }));
const LADOS = Array.from({ length: 74 }, (_, i) => { const r = (k) => { const v = S(i * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); }, l = i % 2 ? 1 : -1; return { u: 6 + i * 3.5 + r(1) * 2, x: l * (ANCHO + 2.2 + r(2) ** 1.6 * 11), q: ['b-arbol1', 'b-mata', 'b-arbol3', 'b-mata', 'b-arbol2'][Math.floor(r(3) * 5)], h: 0.8 + r(4) * 0.5 }; });
const ALTOS = { 'b-arbol1': 7.4, 'b-arbol2': 4.6, 'b-arbol3': 5.4, 'b-mata': 1.15 };
let D3 = null;

export const barril = {
  imgs: ['f-cuesta', 'b-hierba', 'b-tierra', 'b-duela', 'b-fondo', 'b-tapa0', 'b-cara1', 'b-cara2', 'b-cara3', 'b-arbol1', 'b-arbol2', 'b-arbol3', 'b-mata', 'b-casa', 'b-piedra', 'b-monton', 'b-charco', 'b-gallinas', 'b-valla', 'b-rota', 'o-manzana', 'pe-b1', 'me-b1', 'ma-b1', 'pe-tiembla', 'ma-otea', 'me-otea', 'pe-toma', 'w-otea', 'w-oye', 'w-cae', 'w-volador', 'w-mareado', 'pe-b3', 'me-b3', 'ma-b3'], ancho: 3110,
  camara: [1160, 560, 2.6],
  prepara(e) { e.est = { modo: 'aldea', u: 0, v: 0, x: 0, mx: 0, cx: 0, gir: 1.2, yaw: 0, vy: 0, y: 0, giro: 0, hor: HOR, man: 0, cosas: COSAS.map((c) => ({ ...c })), manzanas: MANZANAS.map((c) => ({ ...c })), tablas: [] }; e.son.cama('viento', 0.03); D3?.fin(); D3 = null;
    e.sor = [conPajaros(e, 200, 380, 260), humo(e, 1290, 440, 130), petalos(e, 330, 1130, 200, [0.95, 0.25, 0.2]), conPajaros(e, 2900, 330, 230), humo(e, 2350, 420, 130)];
  },
  fin() { D3?.fin(); D3 = null; },
  async guion(e) {
    const s = e.est; await e.espera(0.4); await e.di(79); e.son.golpe(); e.marca('lobo'); e.camara(1700, 1010, 1.75, 1.5); await e.espera(1.2); await e.di(80); e.camara(1160, 640, 2.6, 1.2); await e.di(81); e.marca('dentro'); for (let i = 0; i < 3; i++) setTimeout(() => { e.son.plop(); e.son.oink(1.45 - i * 0.2); }, i * 320); await e.espera(1.3); e.son.toc(); await e.espera(0.5); e.marca('fuera'); await e.espera(0.5);
    s.modo = 'cuesta'; e.sor = []; e.camara(1555, 666, 1, 0.01); e.marca('dentro3'); e.son.cruje(); const f = e.di(82); let t = e.A; const X = (x) => (x - 1555) / FOC * ZB + s.cx; // la lámina de la cuesta va centrada en 1555
    e.al = { baja: (x) => { s.dedo = true; s.mx = X(x); t = e.A; return true; }, mueve: (x) => { s.mx = X(x); t = e.A; }, sube: () => { s.dedo = false; } };
    let d1 = 0, d2 = 0; await e.hasta(() => { if (s.dedo && e.dedo) s.mx = X(e.mundo(e.dedo)[0]); const p = 1555 + (s.x - s.cx) / ZB * FOC; e.mano = !s.dedo && e.A - t > 5 && s.u < 150 && !e.habla('Narradora') ? [p, 900, p + (S(e.A * 0.4) > 0 ? 260 : -260), 900] : null; if (!s.dedo && e.A - t > 2.5) { const q = s.manzanas.find((m) => m.u > s.u + 1 && !m.ya); s.mx = q ? q.x : 0; } if (s.u > FIN - 46 && !d1) { d1 = 1; s.fin = true; e.di(83); } if (s.u > FIN - 15 && !d2) { d2 = 1; e.son.golpe(); f.then(() => e.di(84)); } return s.u >= FIN; });
    e.al = {}; e.mano = null; e.marca('pumba'); e.son.golpe(); e.son.estalla(); e.son.clonc(); e.tiembla(1.6); e.chispas(1555, 760, 44, { v: 800 }); await e.di(85); await e.espera(0.3); e.marca('corte'); await e.espera(0.5);
    s.modo = 'casa'; e.marca('llega'); e.camara(2000, 1000, 1.45, 0.01); e.son.golpe(); await e.espera(1); e.tiembla(0.5); e.son.toc(); await e.espera(0.4); e.marca('salen'); for (let i = 0; i < 3; i++) setTimeout(() => { e.son.plop(); e.son.oink(1.45 - i * 0.2); }, i * 300); await e.espera(2.6); e.son.rie(1.3); e.son.brillo(); await e.espera(1.2);
  },
  dibuja(e) {
    const s = e.est, fu = e.de('fuera'), co = e.de('corte'), d3 = e.de('dentro3'), ll = e.de('llega'); e.velo = {}; D3 ??= crear3D(e); // se prepara en el primer cuadro, y no cuando ya van rodando
    if (s.modo === 'cuesta') cuesta(e); else fijo(e);
    e.velo.fin = Math.max(fu >= 0 && s.modo === 'aldea' ? su(0, 0.45, fu) : 0, d3 >= 0 && s.modo === 'cuesta' ? 1 - su(0, 0.5, d3) : 0, co >= 0 && s.modo === 'cuesta' ? su(0, 0.45, co) : 0, ll >= 0 ? 1 - su(0, 0.5, ll) : 0); if (Math.random() < e.dt * 0.3) e.son.pio(1);
  },
};
/** Los dos momentos sobre la lámina: arriba, junto al mercado, y abajo, delante de casa. */
function fijo(e) {
  const { A } = e, s = e.est, casa = s.modo === 'casa', de = e.de('dentro'), lo = e.de('lobo'), ll = e.de('llega'), sa = e.de('salen');
  e.pinta('f-cuesta', { caja: [0, 0, 3110, 1333], j: [[200, 350, 220, 0.013 * S(A), 180, 700], [2950, 330, 240, 0.012 * S(A * 1.1), 2960, 700], [560, 620, 120, 0.016 * S(A * 1.2), 545, 800], [330, 1150, 150, 0.03 * S(A * 1.3), 330, 1320]] });
  if (!casa) {
    const [bx, by] = [1290, 660]; { sombra(e, 1560, 1196, 150, 0.7); pon(e, 'w-otea', 1560, 1200, 430, {}); } // el lobo, abajo, vigilando el camino
    const f = de >= 0 ? S(Math.min(1, de / 1.3) * 28) * 0.05 * (de < 1.3 ? 1 : 0) : 0; sombra(e, bx, by, 46, 0.7); const [, , w, h] = medida(e, 'b-tapa0'), H = 106, W = H * w / h; e.pinta('b-tapa0', { caja: [bx - W / 2, by - H, bx + W / 2, by], px: bx, py: by, rot: f });
    [['pe-b1', 'pe-tiembla', 1085, 668, 92], ['me-b1', 'me-otea', 1155, 676, 100], ['ma-b1', 'ma-otea', 1226, 684, 112]].forEach(([a, b, x, y, alto], i) => { const k = de < 0 ? 0 : lim((de - i * 0.32) / 0.42); if (k >= 1) return; const X = mez(x, bx, k), Y = mez(y, by - 60, k) - 70 * S(k * Math.PI); if (k <= 0) sombra(e, x, y, 28, 0.6); pon(e, lo >= 0 ? b : a, X, Y - (lo < 0 ? Math.abs(S(A * 5 + i)) * 5 : 0), alto * (1 - 0.35 * k), { quien: ['Pequeño', 'Mediano', 'Mayor'][i], x: lo >= 0 && i === 0 ? 0.8 * S(A * 34) : 0 }); });
  } else {
    const k = su(0, 1.35, ll), x = mez(1250, 2030, k), y = mez(1240, 1170, k), H = 250, W = 176; sombra(e, x, y, 130, 0.7); // el barril llega rodando, choca con la valla y se queda de pie
    const pie = su(1.2, 1.5, ll); if (pie < 1) { e.pinta('b-fondo', { caja: [x - 90, y - 182, x + 90, y], px: x, py: y - 91, rot: k * 13, al: 1 - pie }); } if (pie > 0) e.pinta('b-tapa0', { caja: [x - W / 2, y - H, x + W / 2, y], px: x, py: y, al: pie, rot: 0.1 * S(ll * 14) * Math.exp(-3 * (ll - 1.2)) });
    if (sa >= 0) [['pe-b3', 1760, 1225, 215], ['me-b3', 1890, 1262, 235], ['ma-b3', 2190, 1240, 262]].forEach(([id, x1, y1, h], i) => { const q = lim((sa - i * 0.3) / 0.5); if (q <= 0) return; if (q >= 1) sombra(e, x1, y1, 66, 0.6); pon(e, id, mez(x, x1, q), mez(y - H + 60, y1, q) - 130 * S(q * Math.PI) - (q >= 1 ? Math.abs(S(A * 7 + i)) * 20 : 0), h, {}); });
    const wx = 1500, wy = 1215, cae = lim((ll - 0.1) / 0.55); sombra(e, wx, wy, 150 * cae, 0.7); if (cae < 1) pon(e, 'w-volador', wx, wy - 1100 * (1 - cae * cae), 350, { vivo: 0 }); else pon(e, 'w-mareado', wx, wy, 345, { rot: 0.03 * S(A * 3) + 0.1 * Math.exp(-5 * (ll - 0.65)) * S(ll * 20) });
    if (cae >= 1 && !s.pum) { s.pum = 1; e.son.golpe(); e.tiembla(0.8); for (let i = 0; i < 14; i++) e.nace({ x: wx + Math.random() * 300 - 150, y: wy - 10, vx: Math.random() * 300 - 150, vy: -50, vida: 1.1, tam: 70, crece: 1.5, tipo: 0, suma: 0, color: [0.82, 0.74, 0.58], fuerza: 0.5 }); }
    if (cae >= 1) for (let i = 0; i < 4; i++) { const a = A * 3 + i * 1.571; cosa(e, 'o-manzana', wx - 30 + 110 * Math.cos(a), wy - 345 + 26 * S(a), 34 + 6 * S(a), { al: S(a) > -0.2 ? 1 : 0.55 }); }
  }
}
/** La cuesta en 3D. */
function cuesta(e) {
  const { A, dt } = e, s = e.est, d3 = e.de('dentro3'), pu = e.de('pumba'), C = 1555, mide = (x, y, z) => [C + (x - s.cx + s.cu * z * z) / z * FOC, s.hor + (ALTO - y) / z * FOC];
  // el movimiento: siempre rueda; el dedo solo lo lleva a un lado
  const quiere = pu >= 0 ? 0.8 : VEL * su(0.4, 3.5, d3) * (1 + 0.16 * su(60, 140, s.u)); s.v = mez(s.v, quiere, 1 - Math.exp(-dt * (pu >= 0 ? 3 : 2))); s.u += s.v * dt; s.gir += s.v * dt / RB * 0.92; const lado = Math.max(-ANCHO + 0.75, Math.min(ANCHO - 0.75, s.mx)), vx = Math.max(-4.6, Math.min(4.6, (lado - s.x) * 3.4)) * lim(s.v / 3), x0 = s.x; s.x += vx * dt; if (Math.sign(lado - x0) !== Math.sign(lado - s.x)) s.x = lado;
  s.giro *= Math.exp(-dt * 1.5); s.yaw = mez(s.yaw, vx * 0.09, 1 - Math.exp(-dt * 6)); s.cx = mez(s.cx, s.x * 0.62, 1 - Math.exp(-dt * 4)); s.vy -= 15 * dt; s.y = Math.max(0, s.y + s.vy * dt); if (s.y === 0 && s.vy < -2) { e.son.golpe(); e.tiembla(0.35); s.vy *= -0.22; } s.cu = 0.0042 * S(s.u * 0.045) + 0.0025 * S(s.u * 0.021 + 1); s.hor = HOR + 26 * S(s.u * 0.05);
  if (s.v > 2 && Math.floor(s.u / 1.6) !== s.ru) { s.ru = Math.floor(s.u / 1.6); e.son.suena('clonc', 0.3, 0.55); }
  // el cielo y los campos del fondo, y el suelo
  const cw = 1500, dx = -((s.u * 2.4 + s.cu * 60000) % cw); for (let i = -2; i < 4; i++) { const a = C - 750 + dx * 0.4 + i * cw; e.pinta('f-cuesta', { caja: i % 2 ? [a + cw + 1, s.hor - 560, a, s.hor + 62] : [a, s.hor - 560, a + cw + 1, s.hor + 62], trozo: [1540 / 3110, 0.03, 2270 / 3110, 0.4] }); }
  D3.suelo(s.u, s.cx, s.cu, s.hor);
  // lo que se ve, de lejos a cerca
  const L = []; LADOS.forEach((o) => { const z = o.u - s.u + ZB; if (z > 1.6 && z < 78) L.push([z, () => { const [x, y] = mide(o.x, 0, z), h = ALTOS[o.q] * o.h * FOC / z; if (x < -1200 || x > 4300) return; const [, , a, b] = medida(e, o.q), w = h * a / b; sombra(e, x, y, w * 0.32, 0.4); e.pinta(o.q, { caja: [x - w / 2, y - h * 0.985, x + w / 2, y + h * 0.015], px: x, py: y, al: 1 - su(60, 78, z), j: [[x, y - h * 0.7, h * 0.4, 0.012 * S(A * 1.4 + o.u), x, y - h * 0.3]] }); }]); });
  const plano = (id, o, z, m, alto = null, mas = {}) => { const [x, y] = mide(o.x, 0, z), k = FOC / z, [, , a, b] = medida(e, id), w = m * k, h = alto ? alto * k : w * b / a; e.pinta(id, { caja: [x - w / 2, y - h * (mas.pie ?? 0.9), x + w / 2, y + h * (1 - (mas.pie ?? 0.9))], px: x, py: y, al: 1 - su(56, 72, z), ...mas }); return [x, y, k]; };
  for (const o of s.cosas) { const z = o.u - s.u + ZB; if (z < 1.7 || z > 72) continue; const q = o.ya ? A - o.ya : -1;
    if (o.q === 'valla') { L.push([z, () => { if (!o.ya) for (const l of [-1, 0, 1]) { const [x, y] = mide(l * 2.55, 0, z), k = FOC / z, w = 2.6 * k, h = 1.46 * k; e.pinta('b-valla', { caja: [x - w / 2, y - h * 0.95, x + w / 2, y + h * 0.05], al: 1 - su(56, 72, z) }); } else for (const l of [-1, 1]) { const [x, y] = mide(l * 2.55, 0, z), k = FOC / z, w = 2.6 * k, h = 1.46 * k; e.pinta('b-valla', { caja: [x - w / 2, y - h * 0.95, x + w / 2, y + h * 0.05], px: x, py: y, rot: 0.1 * l * su(0, 0.2, q) }); } }]); continue; }
    if (o.q === 'gallinas') { L.push([z, () => { const v = q < 0 ? 0 : q, [x, y] = mide(o.x, 0, z), k = FOC / z, w = 2.3 * k * (1 + v * 0.5), h = w * 0.69; if (v < 1.4) { if (!v) sombra(e, x, y, w * 0.4, 0.5); e.pinta('b-gallinas', { caja: [x - w / 2, y - h, x + w / 2, y], px: x, py: y, y: -v * 900, x: v * 380, rot: v * 0.5, alto: 1 + 0.07 * S(A * 22), al: (1 - su(1, 1.4, v)) * (1 - su(56, 72, z)), j: [[x - w * 0.25, y - h * 0.4, h * 0.3, 0.12 * S(A * 17), x - w * 0.25, y], [x + w * 0.25, y - h * 0.4, h * 0.3, 0.12 * S(A * 15 + 1), x + w * 0.25, y]] }); } }]); continue; }
    L.push([z + 0.3, () => { if (o.q === 'charco') plano('b-charco', o, z, 2.5, 0.62, { pie: 0.5 }); else if (o.q === 'monton') { sombra(e, ...mide(o.x, 0, z), 1.2 * FOC / z, 0.4); plano('b-monton', o, z, 2.4, null, { pie: 0.82, alto: q >= 0 ? 1 - 0.3 * S(Math.min(1, q * 5) * Math.PI) : 1 }); } else { sombra(e, ...mide(o.x, 0, z), 0.9 * FOC / z, 0.6); plano('b-piedra', o, z, 1.75, null, { pie: 0.92 }); } }]); }
  for (const m of s.manzanas) { const z = m.u - s.u + ZB; if (m.ya || z < 1.7 || z > 60) continue; L.push([z, () => { const [x, y] = mide(m.x, 0, z), k = FOC / z; sombra(e, x, y, 0.3 * k, 0.5); cosa(e, 'o-manzana', x, y - (0.52 + 0.1 * S(A * 4 + m.u)) * k, 0.6 * k, { bri: 0.08, al: 1 - su(46, 60, z) }); }]); }
  { const z = FIN + 1.7 - s.u + ZB; if (s.fin && pu < 0 && z < 80) L.push([z, () => { const [x, y] = mide(0, 0, z), k = FOC / z; sombra(e, x, y, 0.9 * k, 0.7); const cerca = z < 14; pon(e, cerca ? 'w-cae' : 'w-oye', x, y, (cerca ? 2.3 : 2.75) * k, { rot: cerca ? 0.06 * S(A * 30) : 0 }); }]); }
  { const z = FIN + 60 - s.u + ZB; if (z < 96) L.push([z, () => { const [x, y] = mide(8.5, 0, z), k = FOC / z, w = 10 * k; e.pinta('b-casa', { caja: [x - w / 2, y - w * 0.75, x + w / 2, y + w * 0.02], al: 1 - su(80, 96, z) }); }]); }
  L.push([ZB, () => { const [x, y] = mide(s.x, 0, ZB), al = 1 / (1 + s.y * 0.8); sombra(e, x, y + 8, 250 * al + 40 * s.y, 0.85 * al); D3.barril((x - C) / FOC * ZB, RB + s.y, ZB, s.yaw + s.giro, -s.gir, s.hor); }]);
  L.sort((a, b) => b[0] - a[0]).forEach(([, f]) => f());
  // choques: todos de risa
  for (const o of s.cosas) { if (o.ya || o.u > s.u + 0.7 || o.u < s.u - 1.2) continue; const d = Math.abs(o.x - s.x); if (o.q !== 'valla' && o.q !== 'gallinas' && d > (o.q === 'charco' ? 1.75 : 1.6)) continue; o.ya = A; const [x, y] = mide(s.x, 0, ZB);
    if (o.q === 'piedra') { s.giro = (o.x > s.x ? -1 : 1) * 6.283; s.vy = 3.6; e.son.clonc(); e.son.toc(); e.tiembla(0.7); e.chispas(x, y - 120, 16, { v: 420 }); e.son.oink(1.4); s.mx = s.x + (o.x > s.x ? -1.4 : 1.4); }
    if (o.q === 'monton') { s.vy = 6.4; e.son.brinca(); e.son.barro(); e.chispas(x, y, 20, { v: 460, tipo: 0, suma: 0, color: [0.5, 0.36, 0.2], tam: 30, g: 1100 }); e.son.oink(1.2); }
    if (o.q === 'charco') { e.son.chof(); e.son.barro(); e.tiembla(0.3); e.chispas(x, y - 20, 44, { v: 760, tipo: 0, suma: 0, color: [0.42, 0.3, 0.17], tam: 40, g: 1300, vida: 1.2 }); }
    if (o.q === 'gallinas') { e.son.chilla(); e.son.aleteo(); e.chispas(x, y - 200, 26, { v: 420, tipo: 2, suma: 0, color: [0.95, 0.9, 0.82], tam: 34, g: 120, vida: 1.8 }); }
    if (o.q === 'valla') { e.son.parte(); e.son.raja(); e.son.golpe(); e.tiembla(1.3); s.vy = 2.6; for (let i = 0; i < 11; i++) s.tablas.push({ t: A, x: (Math.random() - 0.5) * 2.6, y: 0.4 + Math.random(), z: ZB + 1, vx: (Math.random() - 0.5) * 7, vy: 3 + Math.random() * 4.5, vz: 2 + Math.random() * 4, r: Math.random() * 6, vr: (Math.random() - 0.5) * 16, l: 0.5 + Math.random() * 0.8 }); }
  }
  for (const m of s.manzanas) if (!m.ya && Math.abs(m.u - s.u) < 0.8 && Math.abs(m.x - s.x) < 1.35) { m.ya = A; const [x, y] = mide(m.x, 0.6, ZB); e.son.nota([523, 587, 659, 698, 784, 880, 988, 1047][s.man++ % 8], 0.8); e.chispas(x, y, 12, { v: 300 }); }
  s.tablas = s.tablas.filter((b) => A - b.t < 1.8); for (const b of s.tablas) { b.vy -= 12 * dt; b.x += b.vx * dt; b.y = Math.max(0.06, b.y + b.vy * dt); b.z += (b.vz - s.v * 0.5) * dt; b.r += b.vr * dt; if (b.z < 1.8) continue; const [x, y] = mide(b.x, b.y, b.z), k = FOC / b.z, w = b.l * k, h = 0.17 * k; e.pinta('b-valla', { caja: [x - w / 2, y - h / 2, x + w / 2, y + h / 2], trozo: [0.28, 0.12, 0.72, 0.235], px: x, py: y, rot: b.r, al: 1 - su(1.4, 1.8, A - b.t) }); }
  if (pu >= 0) { const q = pu, [x, y] = mide(0, 0, 6.4); if (q < 2.6) { const X = x + 220 * q, Y = y - 300 - 1000 * q + 330 * q * q, K = 420 / (1 + q * 0.75); pon(e, 'w-volador', X, Y + K / 2, K, { vivo: 0, rot: q * 7, py: Y }); } }
  if (s.v > 3 && s.y < 0.1 && Math.random() < dt * 16) { const [x, y] = mide(s.x + (Math.random() - 0.5) * 1.8, 0, ZB - 0.5); e.nace({ x, y, vx: (Math.random() - 0.5) * 90, vy: -50, vida: 0.7, tam: 60, crece: 1.8, tipo: 0, suma: 0, color: [0.86, 0.76, 0.56], fuerza: 0.42 }); }
}
