// El puente colgante de Caperucita: cuerdas y tablas con peso de verdad (puntos unidos que solo impiden estirarse), para que ceda donde ella pisa, bote cuando salta y se descuelgue al romperse.
// Se calcula en el plano de delante de la lámina `n-fondo` (2370 × 1333) y se lleva a la cuerda de detrás con la perspectiva medida sobre los postes: el horizonte está en y = 415 y el punto de fuga en x = 1199.
import { lim, mez } from './motor.js';
const S = Math.sin;
const FX = 1199, FY = 415, HONDO = 0.828; // la fila de detrás se ve a 0,828 del tamaño de la de delante
export const TABLAS = 17, IZQ = 452, DER = 1878, SUELO = 866, PASAMANOS = 652;
const COMBA = 118, N = TABLAS + 1, BORDE_D = 1652; // la pared de la derecha, contra la que golpea al soltarse
/** Un punto del plano de delante, llevado al fondo: `t` = 0 delante, 1 detrás. */
export const lejos = (x, y, t) => { const k = 1 / (1 + (1 / HONDO - 1) * t); return [FX + (x - FX) * k, FY + (y - FY) * k, k]; };

export function crearPuente(e) {
  const { gl } = e, comb = (i) => 4 * COMBA * (i / TABLAS) * (1 - i / TABLAS), px = (i) => mez(IZQ, DER, i / TABLAS);
  const cadena = (y0) => Array.from({ length: N }, (_, i) => { const x = px(i), y = y0 + comb(i); return { x, y, ax: x, ay: y }; });
  // cuatro cuerdas: suelo y pasamanos, delante y detrás
  const lados = [0, 1].map(() => ({ s: cadena(SUELO), p: cadena(PASAMANOS) })), largo = (c) => c.slice(1).map((q, i) => Math.hypot(q.x - c[i].x, q.y - c[i].y));
  const LS = largo(lados[0].s), LP = largo(lados[0].p), alto = SUELO - PASAMANOS;
  const P = { rotas: new Set(), suelto: false, peso: null, golpes: [], caen: [], y: 0, golpeo: false }; let resto = 0;
  const nudo = (c, i, fijo) => { const q = c[i]; if (fijo) { q.x = q.ax = px(i); q.y = q.ay = c === lados[0].p || c === lados[1].p ? PASAMANOS : SUELO; } };
  const une = (a, b, l, ka = 0.5, kb = 0.5) => { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d <= l) return; const k = (d - l) / d; a.x += dx * k * ka; a.y += dy * k * ka; b.x -= dx * k * kb; b.y -= dy * k * kb; };
  function paso(dt) {
    for (const [z, l] of lados.entries()) for (const c of [l.s, l.p]) for (const [i, q] of c.entries()) {
      const vx = (q.x - q.ax) * 0.985, vy = (q.y - q.ay) * 0.985; q.ax = q.x; q.ay = q.y; let g = 1500;
      if (c === l.s && P.peso) { const d = Math.abs(i - P.peso.i); if (d < 1.6) g += 2600 * (1 - d / 1.6) * (z ? 0.9 : 1.1); }
      q.x += vx + (P.suelto ? 0 : S(e.A * 0.9 + z) * 3 * dt); q.y += vy + g * dt * dt;
    }
    for (let v = 0; v < 14; v++) for (const l of lados) {
      for (let i = 0; i < TABLAS; i++) { const a = i === 0 && !P.suelto ? 0 : 0.5, b = i === TABLAS - 1 ? 0 : 0.5, s = a + b; une(l.s[i], l.s[i + 1], LS[i], a / s, b / s); une(l.p[i], l.p[i + 1], LP[i], a / s, b / s); }
      for (let i = 1; i < N; i++) une(l.p[i], l.s[i], alto, i === TABLAS ? 0 : 0.6, i === TABLAS ? 0 : 0.4);
      for (const c of [l.s, l.p]) { if (!P.suelto) nudo(c, 0, true); nudo(c, TABLAS, true); }
      if (P.suelto) for (const c of [l.s, l.p]) for (const q of c.slice(0, -1)) { // el borde del barranco y la pared
        if (q.x > BORDE_D && q.y > SUELO + 16 && q.ay <= SUELO + 24) q.y = SUELO + 14; else if (q.y > SUELO + 20 && q.x > BORDE_D) { if (!P.golpeo && q.x - q.ax > 3) P.golpeo = true; q.x = BORDE_D; q.ax = q.x + 1; }
      }
    }
  }
  P.mueve = (dt) => { resto = Math.min(0.1, resto + dt); while (resto >= 1 / 90) { paso(1 / 90); resto -= 1 / 90; } for (const c of P.caen) { c.t += dt; c.vy += 1500 * dt; c.y += c.vy * dt; c.g += c.vg * dt; } P.caen = P.caen.filter((c) => c.t < 1.6); };
  /** Empujón hacia abajo (al pisar o al caer de un salto). */
  P.pisa = (i, f = 5) => { for (const l of lados) for (const k of [Math.floor(i), Math.floor(i) + 1]) if (k > 0 && k < TABLAS) l.s[k].ay -= f; };
  P.rompe = (i) => { if (i < 0 || i >= TABLAS || P.rotas.has(i)) return; P.rotas.add(i); const [x, y] = P.sitio(i + 0.5); P.caen.push({ x, y, vy: -60, g: 0, vg: (i % 2 ? 1 : -1) * 2.4, t: 0, i }); for (const l of lados) l.s[i].ay += 7; };
  /** El sitio de la lámina en el que pisa: `u` = tabla (con decimales), en mitad del ancho del puente. */
  P.sitio = (u, t = 0.5) => { const i = Math.min(TABLAS - 1, Math.max(0, Math.floor(u))), k = u - i, m = (z) => [mez(lados[z].s[i].x, lados[z].s[i + 1].x, k), mez(lados[z].s[i].y, lados[z].s[i + 1].y, k)], a = m(0), b = m(1); return lejos(mez(a[0], b[0], t), mez(a[1], b[1], t), t); };
  for (let i = 0; i < 260; i++) paso(1 / 90); // que empiece ya colgado

  // --- Dibujo: triángulos sueltos con su textura
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec4 q;attribute vec2 l;uniform vec4 cam;varying vec2 uv,k;void main(){uv=q.zw;k=l;vec2 p=(q.xy-cam.xy)/cam.zw*2.;gl_Position=vec4(p.x,-p.y,0.,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D t;varying vec2 uv,k;void main(){vec4 c;if(k.y>.5){float a=abs(uv.y);float h=.5+.5*sin(uv.x*.62+uv.y*1.5);c=vec4(mix(vec3(.2,.15,.1),vec3(.55,.43,.29),h*(1.-a*.55)),1.)*smoothstep(1.,.86,a);c.rgb*=mix(1.,.35,smoothstep(.62,.8,a));}else c=texture2D(t,uv);gl_FragColor=vec4(c.rgb*k.x*vec3(.86,.93,1.04),c.a);}'));
  gl.bindAttribLocation(pr, 0, 'q'); gl.bindAttribLocation(pr, 1, 'l'); gl.linkProgram(pr); const B = gl.createBuffer(), uCam = gl.getUniformLocation(pr, 'cam'); let v = [];
  const pt = (p, a, b, l, c) => v.push(p[0], p[1], a, b, l, c), cuad = (a, b, c, d, ua, ub, uc, ud, l) => { for (const [p, u] of [[a, ua], [b, ub], [c, uc], [a, ua], [c, uc], [d, ud]]) pt(p, u[0], u[1], l, 0); };
  const tira = (ps, w, l, u0 = 0) => { let u = u0; for (let i = 0; i < ps.length - 1; i++) { const a = ps[i], b = ps[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * w, ny = (b[0] - a[0]) / d * w, A = [a[0] + nx, a[1] + ny], C = [a[0] - nx, a[1] - ny], D = [b[0] - nx, b[1] - ny], E = [b[0] + nx, b[1] + ny]; for (const [p, x, y] of [[A, u, 1], [C, u, -1], [D, u + d, -1], [A, u, 1], [D, u + d, -1], [E, u + d, 1]]) pt(p, x, y, l, 1); u += d; } };
  function manda(n) { if (!v.length) return; gl.useProgram(pr); gl.uniform4fv(uCam, e.vista()); if (n) gl.bindTexture(gl.TEXTURE_2D, e.textura(n)); gl.bindBuffer(gl.ARRAY_BUFFER, B); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16); gl.drawArrays(gl.TRIANGLES, 0, v.length / 6); gl.disableVertexAttribArray(1); v = []; }
  /** La barandilla de un lado: pasamanos, cuerdas que bajan y vueltas en los postes. */
  P.baranda = (z) => {
    const { s, p } = lados[z], g = z ? 6 : 7.5, l = z ? 0.78 : 1, m = (q) => lejos(q.x, q.y, z), sig = [];
    tira(s.map(m), g * 0.8, l * 0.8);
    for (let i = 1; i < TABLAS; i += 2) tira([m(p[i]), m(s[i])], g * 0.62, l * 0.9, i * 7);
    for (let i = 0; i < N - 1; i++) { const a = m(p[i]), b = m(p[i + 1]); sig.push(a); if (i === N - 2) sig.push(b); } tira(sig, g, l);
    for (let i = 1; i < TABLAS; i += 2) { const [x, y] = m(p[i]); tira([[x - 3, y - 11], [x + 3, y + 11]], g * 1.5, l, i * 5); }
    for (const x of [P.suelto ? null : IZQ, DER]) if (x) for (const y of [PASAMANOS, SUELO]) for (const d of [-9, 2, 13]) { const c = lejos(x + (x === IZQ ? -27 : 27), y + d, z), w = 35 * c[2]; tira([[c[0] - w, c[1] - 3], [c[0] + w, c[1] + 3]], g * 0.85, l, d * 3); }
    manda();
  };
  let suave = false;
  P.suelo = (mala) => {
    if (!suave) { suave = true; for (const n of ['n-tabla', 'n-tablaR']) { gl.bindTexture(gl.TEXTURE_2D, e.textura(n)); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } }
    for (const roto of [false, true]) {
      for (let i = 0; i < TABLAS; i++) {
        if (P.rotas.has(i) || mala.has(i) !== roto) continue; const q = (z, k, baja = 0) => { const [{ s: f }, { s: d }] = lados, m = (c) => [mez(c[i].x, c[i + 1].x, k), mez(c[i].y, c[i + 1].y, k)], a = m(f), b = m(d); return lejos(mez(a[0], b[0], z), mez(a[1], b[1], z) + baja, z); };
        const g = 21, l = (0.98 + 0.12 * S(i * 7.3)) * (roto ? 0.74 : 1), losa = (z0, z1, b0, b1, frente) => { // una tabla entera, o cada mitad de una partida, vencida hacia el hueco
          const a = q(z0, 0.06, b0), b = q(z0, 0.93, b0), c = q(z1, 0.93, b1), d = q(z1, 0.06, b1), u0 = 0.03 + z0 * 0.94, u1 = 0.03 + z1 * 0.94;
          if (frente) cuad(a, b, [b[0], b[1] + g], [a[0], a[1] + g], [0.03, 0.1], [0.03, 0.88], [0.06, 0.88], [0.06, 0.1], l * 0.42); cuad(a, b, c, d, [u0, 0.04], [u0, 0.9], [u1, 0.9], [u1, 0.04], l); };
        if (roto) { losa(0.58, 1.05, 34, 0, true); losa(-0.05, 0.44, 0, 30, true); } else losa(-0.05, 1.05, 0, 0, true);
      }
      manda(roto ? 'n-tablaR' : 'n-tabla');
    }
  };
  /** Las que se han roto, cayendo al río en dos trozos. */
  P.cae = () => { for (const c of P.caen) e.pinta('n-tablaP', { caja: [c.x - 100, c.y - 40, c.x + 100, c.y + 42], px: c.x, py: c.y, rot: c.g, esc: 1 - 0.35 * c.t, al: lim((1.6 - c.t) * 2) }); };
  P.punta = () => lejos(lados[0].s[0].x, lados[0].s[0].y, 0);
  P.fin = () => { gl.deleteBuffer(B); gl.deleteProgram(pr); };
  return P;
}
