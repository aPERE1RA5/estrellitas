// El vuelo en pompa del Jardín: una pompa gigante sale de la fuente, ella la lleva con el dedo por encima de las flores y al final hace ¡plop! sobre un montón de pétalos. No es una prueba: no se puede perder ni quita estrellas.
// Va detrás de paseo.js, que llama a `elVuelo`, `mueveVuelo` y `preparaVuelo`. Todo lo suyo está en `s.vuelo`; mientras dura, `s.y` es la altura de la pompa.
const VU = { fuente: [2.9, 280], sube: 277.2, viento: [303, 312], fin: 326.5, cama: 330.2 }, RP = 1.16; // dónde pasa cada cosa (m) y el radio de la pompa
Object.assign(GRUESOS, { abejorro: [0.9, 16] });
for (let i = DECO.length - 1; i >= 0; i--) { const o = DECO[i]; if (hypot(o.x - VU.fuente[0], o.z - VU.fuente[1]) < 1.9 || (abs(o.z - 331) < 3 && o.x < -3 && o.x > -7)) DECO.splice(i, 1); }
for (const o of DECO) if (o.h > 7 && o.z > 281 && o.z < 329) o.x = Math.sign(o.x) * 7.4; // por donde ella vuela, las ramas grandes se apartan: si no, la tapan
DECO.push({ id: 'fuente', x: VU.fuente[0], z: VU.fuente[1], h: 2.5, vaiven: 0, sombra: 1, toca: -9 }, { id: 'cerezo', x: -4.5, z: 331.5, h: 7.4, vaiven: 0.008, sombra: 1, toca: -9 }); // de este cerezo son los pétalos del montón

// --- La pompa: casi transparente, con el borde de colores y dos brillos. `w` = cuánto tiembla
const POMPA = prog(`precision highp float;attribute vec2 q;varying vec2 uv;uniform vec3 pos;uniform float r;${CURVA}void main(){uv=q*2.4-1.2;gl_Position=mira(pos,uv*r);}`,
  `precision highp float;varying vec2 uv;uniform vec3 e;uniform vec3 hora;void main(){float t=e.x,a=atan(uv.y,uv.x),R=1.+e.y*(.075*sin(2.*a+t*9.)+.035*sin(3.*a-t*11.)),d=length(uv)/R,k=1.-smoothstep(.985,1.012,d);if(k<=0.)discard;
float h=d*d*1.5+.22*sin(a*2.+t*.7)+.2*sin(uv.y*4.+t*.9)+t*.05,b=smoothstep(.5,1.,d);b*=b;vec3 c=.74+.26*cos(6.283*(h+vec3(0.,.33,.67)));
float l=exp(-pow((d-.8)/.055,2.))*(1.-smoothstep(.12,.5,abs(a-2.3)))*.85+exp(-pow((d-.84)/.04,2.))*(1.-smoothstep(.05,.24,abs(a+.75)))*.6;float o=.07+.6*b;gl_FragColor=vec4((c*o+l*(1.-o))*mix(hora,vec3(1.),.4),o+l*(1.-o))*k*e.z;}`);
/** Lo que ya ha pasado de largo se desvanece antes de llegar a la cámara: que no le tape la pompa. */
const atras = (z) => (s.vuelo?.dentro ? su(-2.4, -0.9, z - s.z) : 1);
function pompa(x, y, z, r, al = 1, w = 0.15, fase = 0) { const d = z - s.camara.z; al *= su(97, 84, d) * su(0.7, 1.7, d); if (r < 0.01 || al < 0.01) return; gl.useProgram(POMPA.p); camaraEn(POMPA); usa(CUAD); gl.uniform3f(POMPA.u('pos'), x, y, z); gl.uniform1f(POMPA.u('r'), r); gl.uniform3f(POMPA.u('e'), s.A + fase, QUIETO ? 0 : w, al); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); pon(DIBUJO); }

// --- Lo que se encuentra volando
const AROS = [[284.5, 0, 2.1], [300, -1, 2.8], [315, 1.1, 1.9]], HILERAS = [[288, 6, -1.5, 1.7, 1.5, 3], [305, 6, 1.4, 3, -1.3, 1.6], [318.5, 6, 0.9, 1.6, -0.9, 3]]; // aros de estrellas (entra por el medio y las coge todas) e hileras: z, cuántas, de aquí a allí
const ABEJORROS = [[290.5, -1.5, 2.8, 0, 0.6], [294.5, 0.2, 1.7, 1.5, 0], [297.5, 1.4, 2.6, 0, 0.9], [302.5, 0.8, 2.3, 1, 0], [307.5, -1.4, 2.9, 0, 0.7], [312.5, -0.4, 2.4, 1.7, 0], [317, -1.2, 2.2, 0, 1], [321.5, 1.2, 2.8, 0.6, 0.5]]; // z, x, y y cuánto se mueve a los lados y arriba
const VOLADORES = [[287, 1.7, 2.9, 'rana'], [299, 1.6, 1.7, 'ardilla'], [310, 1.4, 2.4, 'erizo'], [323.5, 1.4, 1.8, 'rana']]; // animalitos que también van en pompa
/** Cambia lo que hay en ese trozo del camino: las estrellas, arriba; y nada de avisar que salte. */
function preparaVuelo() {
  s.cosas = s.cosas.filter((o) => !(o.t === 'estrella' && o.z > VU.sube - 3 && o.z < 334)); const mas = (x, z, y) => s.cosas.push({ t: 'estrella', x, z, y, alto: 1 });
  for (const [z, x, y] of AROS) for (let i = 0; i < 6; i++) mas(x + 0.95 * cos(i * PI / 3), z, y + 0.55 + 0.95 * sin(i * PI / 3));
  for (const [z, n, x0, y0, x1, y1] of HILERAS) for (let i = 0; i < n; i++) mas(mez(x0, x1, i / (n - 1)), z + i * 1.15, mez(y0, y1, i / (n - 1)) + 0.5);
  ABEJORROS.forEach(([z, x, y, mx, my], i) => s.cosas.push({ t: 'abejorro', z, x0: x, y0: y + 0.7, mx, my, x, y: y + 0.7, f: i * 1.9, toca: -9 }));
  VOLADORES.forEach(([z, x, y, id], i) => s.cosas.push({ t: 'volador', z, x0: x, y0: y + 0.6, x, y: y + 0.6, id, f: i * 2.3, toca: -9 }));
  s.cosas.push({ t: 'monton', z: VU.cama + 0.22, atras: 1 }, { t: 'monton', z: VU.cama - 0.2 }); s.burbujea = true; s.hueso = 0;
}
PINTA.abejorro = (o) => { const { A } = s, al = atras(o.z), t = A - o.toca, g = t < 1.1 ? su(0, 1.1, t) * 2 * PI : 0, h = 0.72, l = o.mira || 1, ala = 0.5 + 0.5 * abs(sin(A * 34 + o.f)), rot = 0.08 * sin(A * 2.2 + o.f) + g * l; sombra(o.x, o.z, 0.3, 0.5 * al);
  for (const k of [0.16, -0.1]) pinta('ala-abejorro', o.x, o.y, o.z + 0.03 * (k > 0 ? 1 : -1), 0.56 * ala, { w: 0.44, py: 0, ox: k * l * h, oy: h * 0.27, rot: rot + (k > 0 ? -0.35 : 0.2) * l, al }); pinta('abejorro', o.x, o.y, o.z, h * (t < 0.4 ? 1 - 0.25 * sin(t / 0.4 * PI) : 1), { py: 0.5, rot, esp: l, al }); };
PINTA.volador = (o) => { const { A } = s, t = A - o.toca, r = 0.62, al = atras(o.z), b = t < 1.2 ? abs(sin(t * 8)) * 0.14 : 0; sombra(o.x, o.z, 0.3, 0.45 * al); pinta(o.id, o.x, o.y - 0.4 + b, o.z, 0.78, { rot: 0.12 * sin(A * 1.4 + o.f) + (t < 1.2 ? 0.25 * sin(t * 10) : 0), esp: o.x > 0 ? -1 : 1, al }); pompa(o.x, o.y, o.z - 0.01, r, al, t < 1.4 ? 1.6 * (1 - t / 1.4) : 0.2, o.f); };
PINTA.monton = (o) => { if (o.atras) pinta('sombra', 0, 0, o.z, 2, { w: 4.4, py: 0.5, plano: true }); const k = s.A - s.hueso, q = s.hueso && k < 0.7 ? sin(k / 0.7 * PI) : 0; pinta('monton', o.atras ? 0.1 : -0.06, -0.06, o.z, (o.atras ? 1.25 : 0.92) * (1 - 0.28 * q), { w: (o.atras ? 2.9 : 3) * (1 + 0.12 * q), esp: o.atras ? -1 : 1 }); };
PINTA.pompa = () => { const p = s.vuelo; pompa(p.x, p.y, p.z - (p.dentro ? 0.05 : 0), p.r, 1, 0.12 + p.w); if (p.que === 'espera') { const k = 0.5 + 0.5 * sin(s.A * 4); pinta('punto', p.x, p.y, p.z + 0.1, p.r * 3.1, { py: 0.5, al: 0.25 + 0.2 * k, tin: [1, 0.96, 0.75] }); tocables.push([p.x, p.y, p.z, p.r * 1.15, () => { p.toque = 1; }]); } };
/** Ella dentro de la pompa: flotando de espaldas; si se lleva un golpe, se sorprende. */
function flota() { const p = s.vuelo, { A } = s, rot = lim(-p.vx * 0.09, -0.3, 0.3) + 0.06 * sin(A * 1.7), y = s.y + 0.05 * sin(A * 2.3); sombra(s.x, s.z, 0.6, 0.6); if (!E) { princesa(); return; } const g = A - p.golpe; if (g < 0.9) { const v = min(su(0, 0.16, g), su(0.9, 0.74, g)); if (v > 0.5) { ellaEntera('sorpresa', y - 0.05, rot, v * 2 - 1); return; } ellaEntera('salta', y - 0.1, rot, 1 - v * 2); return; } ellaEntera('salta', y - 0.1, rot); }
/** El pétalo que se le queda en el pelo. */
const petaloEnElPelo = () => { if (s.petalo) pinta('petalo', s.x, s.y + ALTA * 0.83 + (s.A - s.celebra < 2.8 ? abs(sin((s.A - s.celebra) * 5.5)) * 0.3 : 0), s.z - 0.03, 0.17, { py: 0.5, ox: 0.2, rot: 0.6, lejos: 0 }); };
const petalos = (x, y, z, n, o = {}) => { for (let i = 0; i < n; i++) { const a = random() * 6.28, v = 0.6 + random() * 2.4; parte({ tex: 'petalo', x: x + cos(a) * 0.4, y, z: z - random() * 0.4, vx: cos(a) * v, vy: 1.5 + random() * 3.2, vz: -random() * 0.8, g: 4.2, vida: 1.2 + random(), tam: 0.15 + random() * 0.12, c: [1, 1, 1], ...o }); } };

// --- Cada fotograma
function mueveVuelo(dt) {
  const p = s.vuelo, { A } = s, va = (k) => 1 - exp(-dt * k); p.w = max(0, p.w - dt * 1.1); p.cam = mez(p.cam, p.que === 'sube' || p.que === 'vuela' || p.que === 'tiembla' ? 1 : 0, va(1.6)); p.viento = mez(p.viento, p.que === 'vuela' && s.z > VU.viento[0] && s.z < VU.viento[1] ? 1 : 0, va(2.2));
  if (p.que === 'crece') { const k = su(0, 2.4, A - p.desde); p.r = RP * k * (1 + 0.05 * sin(A * 7) * (1 - k)); const f = su(2, 4, A - p.desde); p.x = mez(VU.fuente[0], 1.25, f); p.y = mez(2.45 + p.r * 0.9, 1.7, f) + 0.08 * sin(A * 2); p.z = mez(VU.fuente[1], s.z + 1.7, f); if (f >= 1) { p.que = 'espera'; p.desde = A; } }
  else if (p.que === 'espera') { p.y = 1.7 + 0.1 * sin(A * 2); if (p.toque || (A - p.desde > 5 && !hablando)) { p.que = 'viene'; p.desde = A; p.w = 0.8; suena('salta', 0.8, 0.8); } }
  else if (p.que === 'viene') { p.x = mez(p.x, s.x, va(6)); p.y = mez(p.y, 0.86, va(6)); p.z = mez(p.z, s.z, va(6)); if (A - p.desde > 0.75) { p.que = 'sube'; p.dentro = true; p.desde = A; p.w = 1.3; p.tx = s.x; p.ty = 1.9; son.plof(); son.arpa(); chispas(s.x, 1, s.z, 24, { c: [0.75, 0.92, 1] }); } }
  if (p.que === 'cae') { s.vy -= 9 * dt; s.y = max(0, s.y + s.vy * dt); if (s.y <= 0.25 && !s.hueso) { s.hueso = A; suena('hojas', 1); son.cae(); petalos(s.x, 0.7, s.z, 70); } if (s.y === 0) { s.vy = 0; p.que = 'fin'; } return; }
  if (!p.dentro) return;
  if (p.que === 'vuela') {
    if (dedo) { const [px, py, e] = pantalla(s.x, s.y + 0.78, s.z); p.tx = s.x + (puntero.x - px) / e; p.ty = s.y + (py - puntero.y) / e; } // la pompa va a donde está el dedo
    else if (s.guia) { const o = s.cosas.find((q) => q.alto && !q.ya && q.z > s.z + 0.3); if (o) { p.tx = o.x; p.ty = o.y - 0.7; } }
    else p.ty = 1.9 + 0.35 * sin(A * 0.8); // si lo suelta, sigue despacio ella sola
    p.tx = lim(p.tx, -2, 2); p.ty = lim(p.ty, 0.8, 3.5);
  } else if (p.que === 'tiembla') { p.tx = 0; p.ty = 2.3; }
  p.vx += ((p.tx - s.x) * 9 - p.vx * 4.4) * dt; p.vy += ((p.ty - s.y) * 9 - p.vy * 4.4) * dt; s.x += p.vx * dt; s.y = max(0, s.y + p.vy * dt); s.meta = s.quiso = s.x;
  const quiere = p.que === 'vuela' ? mez(2.35, 4.6, p.viento) * (A - p.golpe < 0.7 ? 0.35 : 1) : p.que === 'tiembla' ? min(2.4, (VU.cama - s.z) * 1.6) : 0; p.vel = mez(p.vel, quiere, va(2.4)); s.z = min(VU.cama, s.z + p.vel * dt); s.vel = p.vel; s.paso += dt * p.vel * 2.55;
  p.x = s.x; p.y = s.y + 0.78 + 0.05 * sin(A * 2.3); p.z = s.z; p.r = p.que === 'tiembla' ? RP * (1 - 0.1 * su(0, 1.6, A - p.desde) + 0.03 * sin(A * 21)) : mez(p.r, RP, va(4)); if (p.que === 'tiembla') p.w = mez(p.w, 1.5, va(1.5));
  if (p.viento > 0.3 && random() < dt * 34 * p.viento) parte({ tex: 'petalo', x: s.x + (random() - 0.5) * 6, y: 0.6 + random() * 4.4, z: s.z + 5 + random() * 5, vz: -7, vx: (random() - 0.5) * 1.2, vida: 1.6, tam: 0.14 + random() * 0.1, c: [1, 1, 1] }); if (p.viento > 0.4 && !p.soplo) { p.soplo = 1; suena('aire', 1); p.w = 0.7; }
  for (const o of DECO) if (o.h > 7 && abs(o.z - s.z) < 0.25 && o.roza !== s && s.y > 1.6 && o.x * s.x > 0) { o.roza = s; o.toca = A; suena('hojas', 0.6); petalos(mez(s.x, o.x, 0.3), s.y + 2, s.z, 14, o.id === 'cerezo' ? {} : { c: GRACIA[o.id][0] }); } // roza las ramas
  for (const o of s.cosas) {
    const d = o.z - s.z; if (o.t === 'estrella' && o.alto && !o.ya && abs(d) < 0.5 && hypot(o.x - p.x, o.y + 0.25 - p.y) < RP + 0.3) { o.ya = 1; suma(1); son.estrella(s.n); chispas(o.x, o.y + 0.2, o.z, 7); }
    if (o.t !== 'abejorro' && o.t !== 'volador' || d > 24 || d < -4) continue;
    if (o.t === 'abejorro') { const x = o.x0 + o.mx * sin(A * 1.15 + o.f), y = o.y0 + o.my * sin(A * 1.3 + o.f) + 0.06 * sin(A * 7 + o.f), t = A - o.toca, q = t < 2 ? sin(lim(t / 2) * PI) : 0; if (o.mx) o.mira = cos(A * 1.15 + o.f) > 0 ? -1 : 1; else o.mira = o.x > s.x ? 1 : -1; o.x = x + (o.nx || 0) * q * 1.1; o.y = y + (o.ny || 0) * q * 0.8; } else { o.x = o.x0 + 0.25 * sin(A * 0.9 + o.f); o.y = o.y0 + 0.2 * sin(A * 1.2 + o.f) + su(0.2, 3, A - o.toca) * (o.toca > 0) * 1.5; }
    const dx = o.x - p.x, dy = o.y - p.y, m = hypot(dx, dy) || 1; if (p.que !== 'vuela' || o.toca > 0 && A - o.toca < 2.5 || abs(d) > 0.75 || m > RP + (o.t === 'volador' ? 0.6 : 0.3)) continue;
    o.toca = A; o.nx = dx / m; o.ny = dy / m; const f = o.t === 'volador' ? 2 : 5; p.vx -= o.nx * f; p.vy -= o.ny * f * 0.8; p.w = o.t === 'volador' ? 0.9 : 1.7; son.brinco(); chispas(mez(p.x, o.x, 0.6), mez(p.y, o.y, 0.6), s.z - 0.1, 10, { c: [0.8, 0.95, 1] });
    if (o.t === 'volador') { suma(2); son.brillo(); } else { p.golpe = A; if (!p.dicho && !hablando) { p.dicho = 1; di('vu3'); } } // ¡boing!: la empuja y ya está
  }
}
/** La fuente echa pompitas: se ven desde lejos y llaman la atención. */
function burbujea(dt) { if (s.burbujea && abs(s.z - VU.fuente[1]) < 26 && random() < dt * 3.2) { s.pompitas ||= []; if (s.pompitas.length < 14) s.pompitas.push({ x: VU.fuente[0] + (random() - 0.5) * 0.5, z: VU.fuente[1] - 0.1, y: 2.4, r: 0.08 + random() * 0.17, vx: (random() - 0.6) * 0.5, vy: 0.45 + random() * 0.4, t: 0, f: random() * 9 }); } if (s.pompitas?.length) { for (const b of s.pompitas) { b.t += dt; b.x += (b.vx + 0.2 * sin(s.A * 2 + b.f)) * dt; b.y += b.vy * dt; } s.pompitas = s.pompitas.filter((b) => b.t < 5); } }
PINTA.pompita = (o) => pompa(o.b.x, o.b.y, o.b.z, o.b.r, su(5, 4.6, o.b.t), 0.4, o.b.f);

// --- La escena
async function elVuelo(v) {
  mision = null; if (s.z < VU.sube - 4) di('vu0'); await llega(VU.sube, v); if (!sigue(v)) return; s.fase = 'pompa'; s.meta = -0.5; const una = s; await hasta(() => !hablando || s.z > 280, v); if (!sigue(v)) return;
  const p = s.vuelo = { que: 'crece', desde: s.A, r: 0, x: VU.fuente[0], y: 2.5, z: VU.fuente[1], w: 0.6, cam: 0, viento: 0, vel: 0, vx: 0, vy: 0, tx: 0, ty: 2, golpe: -9 }; suena('agua', 0.8); son.sube(); s.avisada = true; await espera(1.6); if (!sigue(v)) return;
  await manda('vu1'); await hasta(() => p.que === 'sube', v); if (!sigue(v)) return; s.fase = 'vuela'; await espera(0.9); if (!sigue(v)) return; p.que = 'vuela'; if (dedo) lleva({ clientX: puntero.x, clientY: puntero.y }); manda('vu2');
  await hasta(() => s.z >= VU.fin, v); if (!sigue(v)) return; p.que = 'tiembla'; p.desde = s.A; mision = null; const dice = di('vu4'); await hasta(() => s.z > VU.cama - 0.12 && s.A - p.desde > 2.6, v); await dice; if (!sigue(v)) return;
  s.z = VU.cama; for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI; parte({ tex: 'punto', x: p.x + cos(a) * RP, y: p.y + sin(a) * RP, z: s.z - 0.1, vx: cos(a) * 2.2, vy: sin(a) * 2.2, g: 1.5, vida: 0.7, tam: 0.12, c: [0.85, 0.97, 1] }); } p.r = 0; p.dentro = false; p.que = 'cae'; s.vy = 0.8; s.vel = 0; son.plof(); suena('chof', 0.6, 1.4);
  await hasta(() => p.que === 'fin', v); await espera(0.7); if (!sigue(v)) return; s.vuelo = null; s.cam.y += 0; s.petalo = true; s.celebra = s.A; suma(5); son.fanfarria(); petalos(s.x, 0.6, s.z, 34); await di('vu5'); await espera(0.7); if (s === una) s.burbujea = false;
}
