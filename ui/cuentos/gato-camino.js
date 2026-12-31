// El gato con botas, la primera mitad de la escena 8: la carroza por el camino del valle, vista desde atrás. El suelo es de verdad (WebGL, con perspectiva);
// lo demás son dibujos puestos a su distancia. Se lleva con el dedo. Nada hace perder: las ovejas se apartan de un salto, el charco salpica y el rey da botes.
import { su, mez, lim } from './motor.js';
import { sombra, medida, pisa } from './figuras.js';
const S = Math.sin, C = 1000, HOR = 470, FOC = 1000, ALTO = 2.9, ZC = 6.2, ANCHO = 3, VEL = 7.4;
export const META = 236; // centro, horizonte, focal, altura del ojo, a cuánto va la carroza, medio camino, metros por segundo y largo
const V = 'attribute vec2 q;uniform vec4 cam;uniform float hor;varying vec2 p;void main(){float y=mix(hor,1500.,q.y);p=vec2(mix(-1600.,3600.,q.x),y);gl_Position=vec4((p-cam.xy)/cam.zw*vec2(2.,-2.),0.,1.);}';
const F = `precision highp float;varying vec2 p;uniform sampler2D h,t;uniform float u,cx,cu,hor;
float r(float v){return fract(sin(v*12.99)*4375.5);}float n(float v){float i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(r(i),r(i+1.),f);}
void main(){float z=${(FOC * ALTO).toFixed(1)}/max(p.y-hor,1.),x=(p.x-${C}.)/${FOC}.*z+cx-cu*z*z,v=z+u;vec3 a=texture2D(h,vec2(x*.23,-v*.2)).rgb,b=texture2D(t,vec2(x*.34,-v*.24)).rgb;
float tr=smoothstep(4.6,6.2,abs(x)+.5*n(v*.8));vec3 oro=vec3(.93,.76,.36)*(.72+.42*n(x*5.+floor(v*2.)*3.7))*(.86+.2*n(v*1.4+x*.6));a=mix(a*(.93+.14*n(v*.31+x*.13)),oro,tr*.92);
float o=${ANCHO.toFixed(1)}+.28*n(v*1.3+step(0.,x)*40.)+.12*n(v*5.),k=smoothstep(o+.12,o-.12,abs(x));b*=1.-.2*exp(-pow((abs(x)-.95)*3.2,2.));b=mix(b,texture2D(h,vec2(x*.23,-v*.2)).rgb,.55*exp(-x*x*7.)*smoothstep(.3,.7,n(v*.7)));
a*=1.-.3*smoothstep(o+.55,o,abs(x));vec3 c=mix(a,b,k);c=mix(c,vec3(.80,.82,.62),clamp((z-14.)/66.,0.,1.)*.85);gl_FragColor=vec4(c,1.);}`;
function crearSuelo(e) {
  const { gl } = e, sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, V)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, F)); gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); const u = {}, U = (n) => (u[n] ??= gl.getUniformLocation(p, n)), B = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, B); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  for (const n of ['v-hierba', 'v-tierra']) { gl.bindTexture(gl.TEXTURE_2D, e.textura(n)); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x); }
  return { pinta(s) { gl.useProgram(p); gl.uniform4fv(U('cam'), e.vista()); for (const n of ['u', 'cx', 'cu', 'hor']) gl.uniform1f(U(n), n === 'u' ? s.u % 200 : s[n]); gl.uniform1i(U('h'), 0); gl.uniform1i(U('t'), 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, e.textura('v-tierra')); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, e.textura('v-hierba')); gl.bindBuffer(gl.ARRAY_BUFFER, B); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }, fin() { gl.deleteBuffer(B); gl.deleteProgram(p); } };
}
let suelo = null;
export const sueltaSuelo = () => { suelo?.fin(); suelo = null; };
// Lo del camino: [metros, lado (-1…1), qué]
const COSAS = [[46, -0.45, 'ov1'], [58, 0.5, 'ov2'], [61, 0.1, 'ov4'], [76, -0.3, 'charco'], [90, 0.45, 'ov1'], [93, -0.55, 'ov2'], [96, 0, 'ov1'], [112, 0.35, 'charco'], [126, -0.5, 'ov4'], [129, 0.15, 'ov2'], [132, 0.65, 'ov1'], [147, 0, 'charco'], [160, 0.4, 'ov2'], [164, -0.4, 'ov1'], [178, -0.1, 'ov4'], [190, 0.4, 'charco'], [203, -0.5, 'ov2'], [206, 0.45, 'ov1']];
const LADOS = Array.from({ length: 80 }, (_, i) => { const r = (k) => { const v = S(i * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); }, l = i % 2 ? 1 : -1; return { u: 4 + i * 3.7 + r(1) * 2, x: l * (ANCHO + 2.4 + r(2) ** 1.5 * 13), q: ['v-bala', 'v-mata', 'v-arbol1', 'v-bala', 'v-valla', 'v-arbol2', 'v-mata'][Math.floor(r(3) * 7)], h: 0.85 + r(4) * 0.4 }; });
const ALTOS = { 'v-arbol1': 7.4, 'v-arbol2': 4.8, 'v-mata': 1.1, 'v-bala': 1.7, 'v-valla': 1.5 };
export const IMGS = ['v-hierba', 'v-tierra', 'v-arbol1', 'v-arbol2', 'v-mata', 'v-bala', 'v-valla', 'v-recta', 'v-izq', 'v-der', 'v-ov1', 'v-ov2', 'v-ov3', 'v-ov4', 'v-charco', 'v-corona'];
export const estado = () => ({ u: 0, v: 0, x: 0, mx: 0, cx: 0, cu: 0, hor: HOR, bote: 0, vb: 0, cor: 0, vc: 0, rc: 0, gira: 0, kg: 0, cosas: COSAS.map(([u, x, q]) => ({ u, x: x * ANCHO * 0.86, q })), sop: 0 });
/** Lleva la carroza hasta el final. `listo(u)` se llama según avanza (para las frases). */
export async function conduce(e, s, avisa) {
  let t = e.A; const X = (x) => (x - C) / FOC * ZC + s.cx; e.al = { baja: (x) => { s.dedo = true; s.mx = X(x); t = e.A; return true; }, mueve: (x) => { if (s.dedo) s.mx = X(x); t = e.A; }, sube: () => { s.dedo = false; } };
  await e.hasta(() => { if (s.dedo && e.dedo) s.mx = X(e.mundo(e.dedo)[0]); avisa(s.u); const p = C + (s.x - s.cx) / ZC * FOC; e.mano = !s.dedo && e.A - t > 5 && s.u > 20 && s.u < 170 && !e.habla('Narradora') ? [p, 930, p + (S(e.A * 0.4) > 0 ? 300 : -300), 930] : null;
    if (!s.dedo && e.A - t > 2.5) { const cerca = s.cosas.filter((o) => o.u > s.u + 1 && o.u < s.u + 12 && !o.ya), libre = [-1.7, 0, 1.7].sort((a, b) => Math.max(...cerca.map((o) => 3 - Math.abs(o.x - a)), 0) - Math.max(...cerca.map((o) => 3 - Math.abs(o.x - b)), 0))[0]; s.mx = libre; } // si no la lleva, se aparta sola
    return s.u >= META; }); e.al = {}; e.mano = null;
}
export function camino(e, s) {
  const { A, dt } = e; suelo ??= crearSuelo(e); const mide = (x, y, z) => [C + (x - s.cx + s.cu * z * z) / z * FOC, s.hor + (ALTO - y) / z * FOC];
  s.v = mez(s.v, VEL * su(0, 3, e.de('arre')), 1 - Math.exp(-dt * 2)); s.u += s.v * dt; const lado = Math.max(-ANCHO + 0.9, Math.min(ANCHO - 0.9, s.mx)), vx = Math.max(-3.6, Math.min(3.6, (lado - s.x) * 3)) * lim(s.v / 3), x0 = s.x; s.x += vx * dt; if (Math.sign(lado - x0) !== Math.sign(lado - s.x)) s.x = lado;
  s.cx = mez(s.cx, s.x * 0.62, 1 - Math.exp(-dt * 4)); s.cu = 0.0040 * S(s.u * 0.04) + 0.0022 * S(s.u * 0.021 + 1); s.hor = HOR + 20 * S(s.u * 0.05); const giro = vx + s.cu * 210; if (Math.abs(giro) > 1.5) s.gira = Math.sign(giro); else if (Math.abs(giro) < 0.6) s.gira = 0; s.kg = mez(s.kg, s.gira, 1 - Math.exp(-dt * 14));
  // el bote de la carroza y la corona del rey, que salta por encima del techo
  s.vb -= 22 * dt; s.bote = Math.max(0, s.bote + s.vb * dt); if (s.bote === 0) s.vb = s.v > 3 && Math.random() < dt * 5 ? 1.1 : 0; if (s.cor > 0 || s.vc > 0) { s.vc -= 11 * dt; s.cor += s.vc * dt; s.rc += dt * 5; if (s.cor <= 0) { s.cor = 0; s.vc = 0; e.son.clonc(); } }
  if (s.v > 2) { const q = Math.floor(s.u / 1.15); if (q !== s.q) { s.q = q; e.son.toc(); } }
  const cw = 1500, dx = -((s.u * 2.4 + s.cu * 60000) % cw); for (let i = -2; i < 4; i++) { const a = C - 750 + dx * 0.4 + i * cw; e.pinta('7-valle', { caja: i % 2 ? [a + cw + 1, s.hor - 560, a, s.hor + 60] : [a, s.hor - 560, a + cw + 1, s.hor + 60], trozo: [0.02, 0.01, 0.74, 0.44] }); }
  suelo.pinta(s); const L = [];
  LADOS.forEach((o) => { const z = o.u - s.u + ZC; if (z > 1.8 && z < 78) L.push([z, () => { const [x, y] = mide(o.x, 0, z), h = ALTOS[o.q] * o.h * FOC / z; if (x < -1600 || x > 3600) return; const [, , a, b] = medida(e, o.q), w = h * a / b; sombra(e, x, y, w * 0.4, 0.45); e.pinta(o.q, { caja: [x - w / 2, y - h * 0.985, x + w / 2, y + h * 0.015], px: x, py: y, al: 1 - su(62, 78, z), j: o.q.startsWith('v-a') ? [[x, y - h * 0.7, h * 0.4, 0.012 * S(A * 1.4 + o.u), x, y - h * 0.3]] : [] }); }]); });
  for (const o of s.cosas) { const z = o.u - s.u + ZC; if (z < 1.8 || z > 72) continue; const k = FOC / z, al = 1 - su(56, 72, z), q = o.ya ? A - o.ya : -1;
    if (o.q === 'charco') { L.push([z + 0.6, () => { const [x, y] = mide(o.x, 0, z), w = 3.1 * k, h = 0.85 * k; e.pinta('v-charco', { caja: [x - w / 2, y - h / 2, x + w / 2, y + h / 2], al }); }]); continue; }
    // las ovejas: pastan tan tranquilas y, cuando llega la carroza, se apartan de un salto
    L.push([z, () => { const v = q < 0 ? 0 : q, X = o.x + (o.d || 0) * Math.min(3.4, v * 5.2), alto = v > 0 && v < 1.3 ? 1.1 * Math.abs(S(v * 4.8)) : 0, [x, y] = mide(X, alto, z), [, ys] = mide(X, 0, z), id = q >= 0 ? 'v-ov3' : `v-${o.q}`, [, , a, b] = medida(e, id), h = 1.55 * k, w = h * a / b, esp = q >= 0 ? o.d > 0 : o.q === 'ov2' && o.x > 0; sombra(e, x, ys, w * 0.42 / (1 + alto), 0.6); e.pinta(id, { caja: esp ? [x + w / 2, y - h, x - w / 2, y] : [x - w / 2, y - h, x + w / 2, y], px: x, py: y, al, rot: q >= 0 ? 0.1 * S(v * 12) * o.d : 0, j: [[x, y - h * 0.75, h * 0.28, q < 0 ? 0.05 * S(A * 2 + o.u) : 0, x, y - h * 0.5]] }); }]);
    if (!o.ya && z < ZC + 5.5) { o.ya = A; o.d = o.x > s.x + 0.1 || (Math.abs(o.x - s.x) <= 0.1 && o.x > 0) ? 1 : -1; e.son.brinca(); const [x, y] = mide(o.x, 0.6, z); e.chispas(x, y, 7, { v: 190, tipo: 0, suma: 0, color: [1, 0.98, 0.92], tam: 26, g: 200 }); }
  }
  for (const o of s.cosas) if (o.q === 'charco' && !o.pum && o.u < s.u + 0.6) { o.pum = 1; if (Math.abs(o.x - s.x) < 2) { const [x, y] = mide(s.x, 0, ZC); e.son.chof(); e.son.barro(); e.tiembla(0.7); e.chispas(x, y - 20, 46, { v: 820, tipo: 0, suma: 0, color: [0.55, 0.45, 0.3], tam: 40, g: 1300, vida: 1.2 }); s.vb = 6.5; s.vc = 6; s.cor = 0.01; s.rc = 0; setTimeout(() => e.est === s && e.son.jojo(), 500); } }
  // la carroza, y el cambio de postura al girar
  L.push([ZC, () => { const k = FOC / ZC, [x, y] = mide(s.x, 0, ZC), up = s.bote * k * 0.55, g = A * 13; sombra(e, x, y + 6, 1.35 * k, 0.8);
    if (s.cor > 0) { const cy = y - 3.25 * k - up - s.cor * k, w = 0.72 * k; e.pinta('v-corona', { caja: [x - w / 2, cy - w * 0.94, x + w / 2, cy], px: x, py: cy - w * 0.4, rot: s.rc }); }
    const va = (id, w, al, eje) => { const [, , a, b] = medida(e, id), W = w * k, h = W * b / a; e.pinta(id, { caja: [x - W * eje, y - h - up, x + W * (1 - eje), y - up], px: x, py: y - up, al, rot: 0.012 * S(g * 0.5) * lim(s.v / 3) + 0.02 * s.bote, y: -Math.abs(S(g * 0.5)) * 5 * lim(s.v / 3), j: id === 'v-recta' ? [[x - W * 0.17, y - h - up, h * 0.16, 0, 0, 0, 0, 7 * S(g)], [x + W * 0.17, y - h - up, h * 0.16, 0, 0, 0, 0, 7 * S(g + 2)]] : [[x + W * (id === 'v-izq' ? -0.4 : 0.4), y - h * 0.85 - up, h * 0.3, 0.02 * S(g), x, y - h * 0.5 - up]] }); };
    const r = s.kg; if (r > -0.98 && r < 0.98) va('v-recta', 2.15, 1 - su(0.35, 0.75, Math.abs(r)), 0.5); if (r < -0.2) va('v-izq', 3.6, su(0.25, 0.6, -r), 0.6); if (r > 0.2) va('v-der', 3.45, su(0.25, 0.6, r), 0.4); }]);
  L.sort((a, b) => b[0] - a[0]).forEach(([, f]) => f());
  if (s.v > 3 && Math.random() < dt * 14) { const [x, y] = mide(s.x + (Math.random() - 0.5) * 2.2, 0, ZC - 0.6); e.nace({ x, y, vx: (Math.random() - 0.5) * 90, vy: -40, vida: 0.7, tam: 56, crece: 1.8, tipo: 0, suma: 0, color: [0.88, 0.79, 0.58], fuerza: 0.4 }); }
}
