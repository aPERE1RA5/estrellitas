// El gato con botas, escena 12: la torre y el dragón. La torre es 3D de verdad (WebGL): un cilindro de sillares con una escalera de caracol por fuera, que se gira con el dedo.
// El gato sube por el escalón que queda delante; los de atrás se parten y caen; el dragón da vueltas (por detrás lo tapa la torre) y asoma la cara, enorme.
import { su, mez, lim } from './motor.js';
import { sombra, postura, anda, pisa } from './figuras.js';
import { pon } from './gato-largo.js';
import { gatito } from './gato-figuras.js';
const S = Math.sin, FOC = 1500, C = 1000, HOR = 690, D = 10, R = 2.6, AN = 0.95, PA = 0.2, SUBE = 0.2, OJO = 1.25; // focal, centro, horizonte, distancia al eje, radio, ancho de la escalera, ángulo y altura de cada escalón, altura del ojo sobre los pies
const N = 84, FINAL = 70, ZG = D - R - AN / 2; // escalones, dónde acaba y a cuánto está el gato
const CAMARA = `uniform vec4 cam;uniform float hor;uniform float gi,alt;vec4 pone(vec3 v){float z=${D.toFixed(1)}-v.z;vec2 p=vec2(${C}.+${FOC}.*v.x/z,hor+${FOC}.*(${OJO}-(v.y-alt))/z);return vec4((p-cam.xy)/cam.zw*vec2(2.,-2.)*z,(z-9.)*.02*z,z);}`;
const V = `attribute vec3 p,n;attribute vec4 q;${CAMARA}uniform float cae;varying vec3 nn,pp;varying vec2 uv;varying float mate;
void main(){vec3 v=p,m=n;if(cae>0.){float a=q.w,t=max(0.,cae-fract(a*7.3)*.18);float w=(fract(a*3.7)-.5)*7.*t,k=cos(w),s=sin(w);vec3 c=vec3(sin(q.z)*${(R + AN / 2).toFixed(2)},0.,cos(q.z)*${(R + AN / 2).toFixed(2)});float y0=floor(a)*${SUBE};vec3 d=v-c;d.y-=y0;d=vec3(k*d.x-s*d.y,s*d.x+k*d.y,d.z);v=c+d;v.y+=y0-9.*t*t+.6*t;v+=vec3(sin(q.z),0.,cos(q.z))*t*.9;}
float s=sin(gi),k=cos(gi);v=vec3(k*v.x+s*v.z,v.y,-s*v.x+k*v.z);m=vec3(k*m.x+s*m.z,m.y,-s*m.x+k*m.z);nn=m;pp=v;uv=q.xy;mate=q.w;gl_Position=pone(v);}`;
const F = `precision highp float;varying vec3 nn,pp;varying vec2 uv;varying float mate;uniform sampler2D muro,losa;uniform float alt,fuego,rayo,T;uniform vec3 fu;
void main(){vec3 n=normalize(nn),c;float brilla=0.;vec3 vi=normalize(vec3(0.,alt+${OJO},${D.toFixed(1)})-pp);
if(mate<-.5){c=texture2D(muro,uv*vec2(1.,1.)).rgb;
vec2 f=fract(uv),a=abs(f-vec2(.1295,.274)),b=abs(f-vec2(.6285,.403)),d=abs(f-vec2(.3785,.723));vec2 w=vec2(.020,.105);float en=max(step(a.x,w.x)*step(a.y,w.y),max(step(b.x,w.x)*step(b.y,w.y),step(d.x,w.x)*step(d.y,w.y)));brilla=en*smoothstep(.12,.36,c.r-c.b)*(.85+.1*sin(T*5.+floor(uv.x*2.)*2.));c*=1.+.35*brilla;
c=mix(c,vec3(.08,.07,.12),.72*smoothstep(.42,.05,dot(n,vi)));}
else{c=texture2D(losa,uv).rgb*(n.y>.5?1.12:.80);}
float l=.36+.62*max(dot(n,normalize(vec3(-.55,.55,.62))),0.);vec3 lu=mix(vec3(.50,.58,.92),vec3(1.,.96,1.),l)*l*1.25;vec3 d=fu-pp;float at=1./(1.+dot(d,d)*.10);lu+=vec3(1.,.42,.12)*fuego*at*(.35+.9*max(dot(n,normalize(d)),0.))*2.;
vec3 g=vec3(0.,alt+1.1,${(R + AN + .5).toFixed(2)})-pp;lu+=vec3(1.,.78,.48)*.42/(1.+dot(g,g)*.55);lu+=vec3(.75,.85,1.)*rayo;c=mix(c*lu,c,brilla);c=mix(c,vec3(.13,.13,.27),smoothstep(3.,13.,abs(pp.y-alt))*.75);gl_FragColor=vec4(c,1.);}`;

function crear3D(e) {
  const { gl } = e, sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, V)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, F)); ['p', 'n', 'q'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  const u = {}, U = (n) => (u[n] ??= gl.getUniformLocation(p, n)), v = [], ix = [], ALTO_T = FINAL * SUBE + 1.15; // cada punto: sitio, normal, textura, ángulo del trozo y (escalón + trozo)
  const cara = (pts, n, uvs, ang, id) => { const b = v.length / 10; pts.forEach((q, i) => v.push(...q, ...(typeof n[0] === 'number' ? n : n[i]), ...uvs[i], ang, id)); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  const pol = (a, r, y) => [S(a) * r, y, Math.cos(a) * r], rad = (a) => [S(a), 0, Math.cos(a)], M = 40, VUELTA = 2;
  for (let j = 0; j < 8; j++) for (let i = 0; i < M; i++) { const a = i / M * 2 * Math.PI, b = (i + 1) / M * 2 * Math.PI, y0 = mez(-9, ALTO_T, j / 8), y1 = mez(-9, ALTO_T, (j + 1) / 8), h = 1 / 3.5; cara([pol(a, R, y0), pol(b, R, y0), pol(b, R, y1), pol(a, R, y1)], [rad(a), rad(b), rad(b), rad(a)], [[i / M * VUELTA, -y0 * h], [(i + 1) / M * VUELTA, -y0 * h], [(i + 1) / M * VUELTA, -y1 * h], [i / M * VUELTA, -y1 * h]], 0, -1); }
  const caja = (a, b, r0, r1, y0, y1, ang, id, t = 0.55) => { const A = [pol(a, r0, y0), pol(a, r1, y0), pol(a, r1, y1), pol(a, r0, y1)], B = [pol(b, r0, y0), pol(b, r1, y0), pol(b, r1, y1), pol(b, r0, y1)], w = (r1 - r0) * t, h = (y1 - y0) * t * 1.6, l = (b - a) * r1 * t, o = (id * 0.37) % 1, lado = (x) => [Math.cos(x), 0, -S(x)], neg = (q) => q.map((z) => -z), uv = (x, y) => [[o, o], [o + x, o], [o + x, o + y], [o, o + y]];
    cara([A[3], A[2], B[2], B[3]], [0, 1, 0], [[o, o], [o + w, o], [o + w, o + l], [o, o + l]], ang, id); cara([A[1], B[1], B[2], A[2]], [rad(a), rad(b), rad(b), rad(a)], uv(l, h), ang, id); cara([A[0], A[1], A[2], A[3]], neg(lado(a)), uv(w, h), ang, id); cara([B[1], B[0], B[3], B[2]], lado(b), uv(w, h), ang, id); cara([A[0], B[0], B[1], A[1]], [0, -1, 0], uv(l, w), ang, id); };
  const torre = ix.length;
  // el remate: una cornisa y sus almenas
  for (let i = 0; i < 24; i++) caja(i / 24 * 6.2832, (i + 1) / 24 * 6.2832, R - 0.4, R + 0.5, ALTO_T - 0.35, ALTO_T, 0, 0.5); for (let i = 0; i < 12; i++) caja(i / 12 * 6.2832, (i + 0.58) / 12 * 6.2832, R + 0.12, R + 0.5, ALTO_T, ALTO_T + 0.75, 0, 0.5); const fijo = ix.length, POR = 90;
  for (let i = -8; i < N - 8; i++) for (let k = 0; k < 3; k++) { const a = (i + k / 3) * PA - PA / 2, b = a + PA / 3, y = i * SUBE; caja(a, b, R - 0.05, R + AN * (k === 1 ? 1 : 0.985), y - 0.3, y, (a + b) / 2, i + 8 + k * 0.31 + 0.02); }
  const VB = gl.createBuffer(), IB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, VB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, IB); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  for (const n of ['t-muro', 't-losa']) { gl.bindTexture(gl.TEXTURE_2D, e.textura(n)); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x); }
  return {
    /** `caen(i)` = segundos que lleva cayendo el escalón i (0 = entero; menos de 0 = ya no está). */
    pinta({ gi, alt, hor, caen, fuego, fu, rayo }) {
      gl.useProgram(p); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.uniform4fv(U('cam'), e.vista()); for (const [n, x] of Object.entries({ hor, gi, alt, fuego, rayo, T: e.A, cae: 0 })) gl.uniform1f(U(n), x); gl.uniform3f(U('fu'), ...fu); gl.uniform1i(U('muro'), 0); gl.uniform1i(U('losa'), 1);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, e.textura('t-losa')); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, e.textura('t-muro')); gl.bindBuffer(gl.ARRAY_BUFFER, VB); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, IB);
      gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 40, 24);
      gl.drawElements(gl.TRIANGLES, fijo, gl.UNSIGNED_SHORT, 0); let desde = -1; const suelta = (a, b) => gl.drawElements(gl.TRIANGLES, (b - a) * POR, gl.UNSIGNED_SHORT, (fijo + a * POR) * 2), rotos = [];
      const a0 = Math.max(0, Math.floor(alt / SUBE) - 26 + 8), a1 = Math.min(N, Math.floor(alt / SUBE) + 34 + 8, FINAL + 9); for (let i = a0; i < a1; i++) { const c = caen(i - 8); if (c === 0) { if (desde < 0) desde = i; } else { if (desde >= 0) suelta(desde, i); desde = -1; if (c > 0) rotos.push([i, c]); } } if (desde >= 0) suelta(desde, a1);
      for (const [i, c] of rotos) { gl.uniform1f(U('cae'), c); suelta(i, i + 1); }
      gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.disable(gl.DEPTH_TEST);
    },
    fin() { gl.deleteBuffer(VB); gl.deleteBuffer(IB); gl.deleteProgram(p); },
  };
}

let D3 = null;
const RIGE = [[15, 'mira'], [36, 'fuego']], TIRON = 640; // a qué escalones asoma la cara, y cuánto dedo hace falta para un trozo de vuelta
export const torre = {
  imgs: ['f-cielo', 't-muro', 't-losa', 'd-vuela', 'd-cara1', 'd-cara2', 'd-cara3', 'd-cara4', 'g-corre', 'g-agacha', 'g-sopla', 'g-posa', 'f-terraza', 'f-almenas', '9-gatoL'],
  camara: [1000, 640, 1.25],
  prepara(e) {
    e.est = { i: 0, v: 0, meta: 0, modo: 'torre', caen: {}, ult: -4, cara: null, fuego: 0, fila: 0, ya: {} }; e.son.cama('viento', 0.1);
    e.sor = [gatito(e, C, 800, 150, 1.2), [420, 330, 300, () => { e.marca('rayo'); e.son.golpe(); }], [1700, 330, 300, () => { e.marca('rayo'); e.son.golpe(); }], [1000, 330, 200, () => { e.son.ulula(); }]]; D3?.fin(); D3 = null;
  },
  fin() { D3?.fin(); D3 = null; },
  async guion(e) {
    const s = e.est; e.son.ruge(); e.marca('ronda'); await e.di(88); e.camara(1000, 720, 1.35, 1.5); e.son.aleteo(); await e.di(89); e.camara(1000, 666, 1.04, 1.6); let t = e.A, ini = null, h = Promise.resolve();
    const lleva = (x) => { if (ini === null) return; const d = ini - x; ini = x; if (Math.abs(d) > 0.5) { s.meta = Math.max(s.ult + 4.2, Math.min(FINAL, s.meta + d / TIRON * 7)); if (d > 0 && s.meta > s.max + 0.6) { s.max = s.meta; t = e.A; } } }; s.max = 0; // hacia la izquierda sube; hacia la derecha baja, hasta donde quedan escalones
    e.al = { baja: (x) => { ini = x; }, mueve: (x) => { if (e.dedo) lleva(x); }, sube: () => { ini = null; } }; const f = e.di(90); h = f;
    await e.hasta(() => {
      const q = e.A - t; e.mano = ini === null && q > 4.5 && !e.habla('Narradora') ? [1450, 1090, 640, 1090] : null; if (q > 11) { s.meta = Math.min(FINAL, s.meta + 9); s.max = Math.max(s.max, s.meta); t = e.A - 6; }
      for (const [i, que] of RIGE) if (s.i > i && !s.ya[que] && !s.cara) { s.ya[que] = 1; s.cara = { que, t: e.A }; e.son.aleteo(); if (que === 'mira') { setTimeout(() => e.est === s && e.son.ruge(), 900); h = h.then(() => e.di(91)); } else { e.son.traga(5); s.cara.sopla = e.A + 1.5; } }
      if (s.cara?.sopla && e.A > s.cara.sopla && !s.quema) { s.quema = e.A; e.son.soplido(); e.son.crepita(); e.tiembla(1); setTimeout(() => e.est === s && e.son.maulla(1.5), 500); h = h.then(() => e.di(92)); }
      if (s.cara && e.A - s.cara.t > (s.cara.que === 'mira' ? 4.2 : 5)) s.cara = null; return s.i >= FINAL - 0.4; });
    e.al = {}; e.mano = null; await h; e.marca('corte'); await e.espera(0.5); s.modo = 'terraza'; e.marca('arriba'); e.camara(1240, 640, 1.15, 0.01); e.sor = [gatito(e, 900, 960, 170, 1.3), [1590, 240, 150, () => e.son.ulula()], [340, 340, 130, () => e.son.crepita()], [700, 300, 250, () => { e.marca('rayo'); e.son.golpe(); }]];
    e.son.ruge(); const g = e.di(93); await e.espera(1.6); e.camara(1330, 520, 1.5, 2.4); e.son.traga(4); await g; e.marca('ay'); e.son.traga(6); await e.espera(0.9); e.son.latido(); await e.espera(0.7); e.camara(1130, 690, 1.12, 0.8); s.hip = e.A; e.son.hipo(); e.tiembla(0.6); llama(e, 1140, 640); const k = e.di(94); await e.espera(1.3); s.hip = e.A; e.son.hipo(); e.tiembla(0.6); llama(e, 1140, 640); await k; await e.espera(0.8);
  },
  dibuja(e) { const s = e.est, c = e.de('corte'), a = e.de('arriba'); e.velo = {}; D3 ??= crear3D(e); if (s.modo === 'torre') sube(e); else terraza(e); e.velo.fin = Math.max(c >= 0 && a < 0 ? su(0, 0.45, c) : 0, a >= 0 ? 1 - su(0, 0.5, a) : 0); },
};
const llama = (e, x, y) => { for (let i = 0; i < 16; i++) e.nace({ x, y, vx: -260 - Math.random() * 300, vy: 70 - Math.random() * 140, vida: 0.7, tam: 70, crece: 0.8, tipo: 0, suma: 1, color: [1, 0.45, 0.1] }); };
/** La cara del dragón, de `alto` y con el cuello abajo, en (x, y). */
const cara = (e, id, x, y, alto, o = {}) => { const [, , a, b] = [0, 0, e.cajas[id][2], e.cajas[id][3]], k = alto / 668, w = a * k, eje = { 'd-cara4': 0.575, 'd-cara2': 0.5, 'd-cara3': 0.5 }[id] || 0.49; e.pinta(id, { caja: [x - w * eje, y - b * k, x + w * (1 - eje), y], px: x, py: y, ...o, j: [[x, y - alto * 0.35, alto * 0.35, 0, 0, 0, 0, 14 * e.boca('Ogro')], ...(o.j || [])] }); };
function sube(e) {
  const { A, dt } = e, s = e.est, ro = e.de('ronda'), ry = e.de('rayo'), rayo = ry >= 0 && ry < 1 ? 0.9 * Math.exp(-4 * ry) : 0;
  const falta = s.meta - s.i, paso = Math.sign(falta) * Math.min(Math.abs(falta), dt * mez(3, 13, lim(Math.abs(falta) / 7))); s.i += paso; s.v = mez(s.v, paso / Math.max(dt, 0.001), 1 - Math.exp(-dt * 12)); const an = Math.abs(s.v) > 0.6, gi = -s.i * PA, alt = s.i * SUBE;
  // los de atrás se parten de uno en uno
  while (s.ult < s.i - 4) { s.ult++; s.caen[s.ult] = A; if (s.ult > -3) { e.son.raja(); if (s.ult % 3 === 0) e.son.parte(); e.tiembla(0.12); const a = (s.ult - s.i) * PA, x = C + S(a) * (R + AN / 2) / ZG * FOC; e.chispas(x, HOR + OJO * FOC / ZG + 70, 7, { v: 200, tipo: 0, suma: 0, color: [0.6, 0.57, 0.6], tam: 34 }); } }
  // el cielo da la vuelta con la torre
  const W_ = 3650, H_ = 1678, x0 = 1000 - W_ / 2 + ((gi * W_ / 6.283) % W_), y0 = -340 + 340 * lim(s.i / FINAL); for (let i = -1; i <= 1; i++) e.pinta('f-cielo', { caja: [x0 + i * W_, y0, x0 + (i + 1) * W_ + 1, y0 + H_], bri: rayo * 0.8 }); // las colinas se van hundiendo según sube
  // la ronda del dragón: por detrás lo tapa la torre
  const w = A * 0.95 + 1.2, dz = Math.cos(w), rr = 8.5, zd = D - dz * rr * 0.55, xd = C + S(w) * rr / zd * FOC * 0.72, yd = HOR - 200 + 90 * S(A * 1.3) - 40 * dz, fuera = s.cara ? su(0, 0.7, A - s.cara.t) * (1 - su(3.6, 4.6, A - s.cara.t)) : 0, esc = FOC / zd * 0.0046 * (1 + 0.3 * su(0, 1, ro)), va = Math.cos(w) > 0; // `va`: hacia la derecha
  const vuela = () => { const f = Math.floor(A * 8.5) % 6; postura(e, 'd-vuela', f, xd, yd - 700 * fuera, esc, { espejo: !va, rot: (va ? 1 : -1) * -0.1 * Math.cos(A * 1.3), bri: -0.28 + 0.2 * dz + rayo, al: 1 - fuera }); }, delante = dz > 0.35; if (s.fl !== Math.floor(A * 8.5 / 6)) { s.fl = Math.floor(A * 8.5 / 6); if (!s.cara) e.son.suena('aleteo', 0.35, 0.6); }
  if (!delante) vuela();
  const c = s.cara, tc = c ? A - c.t : 0, soplo = s.quema ? A - s.quema : 9, fuego = soplo < 1.5 ? su(0, 0.15, soplo) * (1 - su(1, 1.5, soplo)) : 0;
  D3.pinta({ gi, alt, hor: HOR, caen: (i) => { const t = s.caen[i]; return t === undefined ? 0 : A - t < 1.6 ? Math.max(0.001, A - t) : -1; }, fuego: fuego * 2.4, fu: [2.6, alt + 0.9, 4.2], rayo });
  if (delante) vuela();
  // el gato
  const gy = HOR + OJO * FOC / ZG + 5, H = 300, qu = soplo > 0.35 && soplo < 4.6, salta = qu && soplo < 1.4 ? -Math.abs(S((soplo - 0.35) * 9)) * 90 : 0; sombra(e, C, gy + 2, 105, 0.7);
  if (qu && soplo > 1.4 && !an) pon(e, 'g-sopla', C, gy, H * 1.02, { quien: 'Gato' }); else if (qu && soplo < 1.4) pon(e, 'g-posa', C, gy + salta, H * 0.9, { rot: 0.1 * S(A * 30) }); else if (an) { anda(e, 'g-corre', s.i * 135, C, gy, H / 460, { ciclo: 640, espejo: s.v < 0 }); pisa(e, 'p', s.i * 1.9); } else pon(e, 'g-agacha', C, gy + salto2(e), H * 0.9, { quien: 'Gato', x: 1.6 * S(A * 34) });
  if (qu && soplo < 4) for (let i = 0; i < 1; i++) if (Math.random() < dt * 14) e.nace({ x: C - 120, y: gy - 60 + salta, vx: -20, vy: -90, vida: 1.1, tam: 34, crece: 1.8, tipo: 0, suma: 0, color: [0.35, 0.33, 0.36], fuerza: 0.6 }); // humo en la punta de la cola
  // la cara, que asoma por la derecha
  if (c) { const k = su(0.1, 1, tc) * (1 - su(c.que === 'mira' ? 3.3 : 4, c.que === 'mira' ? 4.2 : 5, tc)), abre = c.que === 'fuego' && soplo < 1.4, ruge = c.que === 'mira' && tc > 0.9 && tc < 2.2, id = abre || ruge ? 'd-cara2' : c.que === 'fuego' && !s.quema ? 'd-cara3' : 'd-cara1', X = 1560 + 14 * S(A * 1.4), Y = 1400 + 900 * (1 - k); cara(e, id, X, Y, 1000, { rot: -0.1 + 0.03 * S(A * 1.1) + (ruge || abre ? 0.02 * S(A * 40) : 0) });
    if (abre) for (let i = 0; i < 3; i++) e.nace({ x: X - 130, y: Y - 430 + Math.random() * 30, vx: -950 - Math.random() * 350, vy: 40 + Math.random() * 130, vida: 0.55, tam: 90, crece: 1.2, tipo: 0, suma: 1, color: i ? [1, 0.42, 0.08] : [1, 0.8, 0.3] }); }
  if (Math.random() < dt * 1.6) e.nace({ x: 200 + Math.random() * 1700, y: 1300, vx: -30, vy: -60, vida: 6, tam: 9, tipo: 0, color: [1, 0.55, 0.2], onda: 1 + Math.random() * 6 });
  e.velo = { osc: 0.2, luces: [[1300, 780, 700, 0.55 * fuego, [1, 0.45, 0.12]], [1000, 300, 1400, 0.5 * rayo, [0.7, 0.8, 1]]] };
}
const salto2 = (e) => { const t = e.de('g-gato'); return t < 0 || t > 0.7 ? 0 : -Math.abs(S(t * 8.98)) * 34 * (1 - t * 0.7); };
/** Arriba, sin salida: el dragón abre la boca… y le entra hipo. */
function terraza(e) {
  const { A } = e, s = e.est, a = e.de('arriba'), ay = e.de('ay'), h = s.hip ? A - s.hip : 9, ry = e.de('rayo'), luz = ry >= 0 && ry < 1 ? Math.exp(-3 * ry) : 0, id = h < 0.7 ? 'd-cara4' : ay >= 0 ? 'd-cara3' : 'd-cara2', cerca = su(0.3, 3.4, a), k = mez(0.8, 1.16, cerca) * (s.hip ? 0.86 : 1), ho = h < 0.6 ? S(h / 0.6 * Math.PI) : 0;
  e.pinta('f-terraza', { caja: [0, 0, 2370, 1333], bri: 0.25 * luz }); cara(e, id, 1330, mez(1300, 880, su(0, 0.9, a)) + 14 * S(A * 1.1) - 40 * ho, 900 * k, { rot: 0.02 * S(A * 0.9) + (ay < 0 ? 0.008 * S(A * 34) : 0) }); e.pinta('f-almenas', { bri: 0.25 * luz });
  sombra(e, 900, 1150, 170, 0.7); pon(e, h < 0.9 || s.hip ? 'g-agacha' : '9-gatoL', 900, 1150 + salto2(e), h < 0.9 || s.hip ? 330 : 300, { quien: 'Gato', x: s.hip ? 0 : 3 * S(A * 38) });
  e.velo = { osc: 0.2, luces: [[355, 300, 240, 0.22 + 0.04 * S(A * 11), [1, 0.6, 0.25]], [1330, 700, 520, ay < 0 ? 0.2 * cerca + 0.05 * S(A * 20) : 0.5 * Math.max(0, 1 - h), [1, 0.45, 0.12]]] };
}
