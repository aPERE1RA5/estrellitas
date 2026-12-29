// Lo que comparten los cuentos con personajes recortados (Los tres cerditos, El gato con botas): figuras que respiran y hablan, cosas que se cogen,
// caminos que se siguen con el dedo y sorpresas. Un doblez es [x, y, radio, giro, ejeX, ejeY, dx, dy, escala].
import { su, mez, lim } from './motor.js';
const S = Math.sin;
export const TODO = [0, 0, 2000, 1333];
export const n = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// La tabla F de cada cuento: p = pies, c = cabeza [x, y, radio, ejeX, ejeY], b = boca, t = pecho, m = lo que se mueve [x, y, radio, ejeX, ejeY, cuánto, velocidad]
/** Un personaje vivo: respira, mueve la cabeza y las manos, y abre la boca si habla `quien`. `o` es lo de siempre de `pinta`, más dobleces en `j`. */
export const crearFig = (F) => function fig(e, id, quien, o = {}) {
  const { A } = e, d = F[id], f = d.p[0] * 0.01, h = quien ? e.boca(quien) : 0, ha = quien && e.habla(quien) ? 1 : 0, [cx, cy, cr, ex, ey] = d.c, ai = o.aire || 0;
  const j = [[cx, cy, cr, 0.02 * S(A * 0.9 + f) + 0.03 * ha * S(A * 4) + (o.cabeza || 0), ex, ey], [d.b[0], d.b[1], d.b[2], 0, 0, 0, 0, d.b[2] * 0.26 * h], [...d.t, 0, 0, 0, 0, -3 * S(A * 1.7 + f)], ...(d.v ? [[...d.v, 0, d.v[0] + 30, d.v[1] + 10, 0, 0, 1 + 0.36 * ai + 0.012 * S(A * 2.4)]] : []), ...d.m.map(([x, y, r, a, b, k, v], i) => [x, y, r, k * S(A * v + f + i * 1.7) * (1 + ha * 0.5), a, b]), ...(o.j || [])].slice(0, 8);
  let caja = e.cajas[id], jj = j; const X = d.p[0];
  if (o.espejo) { caja = [2 * X - caja[0], caja[1], 2 * X - caja[2], caja[3]]; jj = j.map(([x, y, r, g = 0, a = x, b = y, dx = 0, ...z]) => [2 * X - x, y, r, -g, a ? 2 * X - a : 0, b, -dx, ...z]); }
  e.pinta(id, { px: d.p[0], py: d.p[1], alto: 1 + 0.004 * S(A * 1.7 + f), ...o, caja, j: jj });
};
export const sombra = (e, x, y, w, al = 0.7) => e.pinta('sombra', { caja: [x - w, y - w * 0.16, x + w, y + w * 0.16], al });
/** Un objeto suelto de ancho `w`, centrado en su sitio. */
export const cosa = (e, id, x, y, w, o = {}) => { const [, , a, b] = medida(e, id), h = w * b / a; e.pinta(id, { caja: [x - w / 2, y - h / 2, x + w / 2, y + h / 2], px: x, py: y, ...o }); return h; };
export const medida = (e, id) => { const c = e.cajas[id]; return [0, 0, c[2] - c[0], c[3] - c[1]]; };
/** Los objetos que se cogen: con un toque van solos a su sitio, o se llevan con el dedo. Si no los toca, el cuento la ayuda (tocar otra cosa no retrasa la ayuda). */
export async function reparte(e, cosas, { a, cerca = 230, radio = 115, ayuda = 13 }) {
  let cogida = null, t = e.A; const quedan = () => cosas.filter((c) => c.en === 'suelo'), mete = (c) => { c.en = 'vuela'; c.t = e.A; c.ini = [c.px, c.py]; c.n = cosas.filter((q) => q.n !== undefined).length; c.a = a(c); };
  e.al = {
    baja: (x, y) => { cogida = quedan().map((c) => [Math.hypot(c.px - x, c.py - y), c]).filter(([d]) => d < radio).sort((p, q) => p[0] - q[0])[0]?.[1] || null; if (cogida) { cogida.d = [cogida.px - x, cogida.py - y]; cogida.en = 'mano'; t = e.A; e.son.coge(); return true; } },
    mueve: (x, y) => { if (cogida) { t = e.A; cogida.px = x + cogida.d[0]; cogida.py = y + cogida.d[1]; } },
    sube: () => { const c = cogida; cogida = null; if (!c) return; const [x, y] = a(c); if (Math.hypot(c.px - c.x, c.py - c.y) < 16 || Math.hypot(c.px - x, c.py - y) < cerca) mete(c); else { c.en = 'vuelve'; c.t = e.A; c.ini = [c.px, c.py]; } },
  };
  await e.hasta(() => { const c = quedan()[0]; e.mano = c && !cogida && e.A - t > 3 && !e.habla('Narradora') ? [c.px, c.py, ...a(c)] : null; if (c && !cogida && e.A - t > ayuda) { t = e.A; mete(c); } return cosas.every((q) => q.en === 'dentro'); });
  e.al = {}; e.mano = null;
}
export const enSuelo = (l) => l.map((c) => ({ ...c, px: c.x, py: c.y, en: 'suelo' }));
/** Mueve los que vuelan; `llega(c)` cuando uno entra en su sitio. */
export function vuelan(e, cosas, llega, alto = 170) {
  for (const c of cosas) {
    if (c.en === 'vuela') { const k = lim((e.A - c.t) / 0.6), q = su(0, 1, k); c.k = k; c.px = mez(c.ini[0], c.a[0], q); c.py = mez(c.ini[1], c.a[1], q) - alto * S(k * Math.PI); if (k >= 1) { c.en = 'dentro'; c.t = e.A; llega(c); } }
    if (c.en === 'vuelve') { const k = su(0, 0.45, e.A - c.t); c.px = mez(c.ini[0], c.x, k); c.py = mez(c.ini[1], c.y, k); if (k >= 1) c.en = 'suelo'; }
  }
}
/** Dibuja los que aún no están en su sitio: con su sombra y un brillo que dice «tócame». */
export function sueltos(e, cosas, desde, fin = () => 1) {
  cosas.forEach((c, i) => {
    const q = su(0, 0.35, e.de(desde) - i * 0.12); if (q <= 0 || c.en === 'dentro') return; const [, , a, b] = medida(e, c.id), h = c.w * b / a;
    if (c.en === 'suelo') sombra(e, c.px, c.py + h * (c.bajo ?? 0.42), c.w * 0.56, 0.75 * q);
    cosa(e, c.id, c.px, c.py, c.w, { esc: (q + 0.25 * S(q * Math.PI)) * (c.en === 'mano' ? 1.15 : 1) * (c.en === 'vuela' ? mez(1, fin(c), c.k || 0) : 1), rot: (c.rot || 0) + (c.en === 'suelo' ? 0.03 * S(e.A * 2.4 + i) : 0), bri: 0.05 + 0.06 * S(e.A * 4 + i) });
  });
}
export const hojas = (e, vel = 1.2) => { if (Math.random() < e.dt * vel) e.nace({ x: Math.random() * 2000, y: -20, vx: -14, vy: 46, vida: 14, tam: 24, tipo: 2, suma: 0, color: [0.45, 0.6, 0.18], onda: 1 + Math.random() * 6 }); };
export const polvo = (e, color = [0.8, 0.75, 0.35], vel = 2.4) => { if (Math.random() < e.dt * vel) e.nace({ x: 200 + Math.random() * 1600, y: 200 + Math.random() * 800, vx: 6, vy: 9, vida: 5, tam: 11, tipo: 0, color, fuerza: 0.6, onda: 1 + Math.random() * 6 }); };
export const pisa = (e, k, g) => { const q = Math.floor(g / Math.PI); if (e.est[k] !== q) { e.est[k] = q; if (e.A > 0.4) e.son.paso(); } };
/** Un camino que se sigue con el dedo: puntos [x, y, tamaño]. `donde(u)` = sitio a la distancia `u`; `apunta` = hasta dónde señala el dedo, sin volver atrás. */
export function crearCamino(C) {
  const pasos = [0]; for (let i = 1; i < C.length; i++) pasos.push(pasos[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]) / ((C[i][2] + C[i - 1][2]) / 2));
  const total = pasos.at(-1), donde = (u) => { let i = 0; while (i < pasos.length - 2 && u > pasos[i + 1]) i++; const k = lim((u - pasos[i]) / (pasos[i + 1] - pasos[i])); return C[i].map((v, j) => mez(v, C[i + 1][j], k)); };
  const apunta = (x, y, u) => { let mejor = u, d = 1e9; for (let q = u; q <= Math.min(total, u + 1300); q += 12) { const [a, b] = donde(q), z = Math.hypot(a - x, (b - y) * 0.8); if (z < d) { d = z; mejor = q; } } return mejor; };
  return { pasos, total, donde, apunta };
}
/** Tocar un sitio `veces` veces. Si no lo toca, el cuento la ayuda. `ya`: enseña la mano aunque aún hable la narradora. */
export async function pulsa(e, veces, [x, y], alTocar, { radio = 200, pausa = 0.45, ayuda = 8, listo = () => true, ya = false } = {}) {
  let van = 0, t = e.A, ult = -9; const uno = () => { if (van >= veces || e.A - ult < pausa || !listo()) return false; ult = t = e.A; alTocar(++van); return true; };
  e.al = { baja: (a, b) => Math.hypot(a - x, b - y) < radio && uno() };
  await e.hasta(() => { e.mano = van < veces && e.A - t > (ya ? 0.8 : 2) && (ya || !e.habla('Narradora')) ? [x, y] : null; if (e.A - t > ayuda) uno(); return van >= veces && e.A - ult > pausa; }); e.al = {}; e.mano = null;
}
/** Sorpresas: no cambian el cuento. Al tocar a alguien hace una gracia; `salto` es el brinco que da. */
export const gracia = (e, x, y, r, quien, suena = () => {}) => [x, y, r, () => { e.marca(`g-${quien}`); suena(); }];
export const salto = (e, quien, alto = 34) => { const t = e.de(`g-${quien}`); return t < 0 || t > 0.7 ? 0 : -Math.abs(S(t * 8.98)) * alto * (1 - t * 0.7); };
/** Estirón de quien está pintado con los pies en el fondo: no puede saltar, pero sí encogerse y estirarse. */
export const estiron = (e, quien) => { const t = e.de(`g-${quien}`); return t < 0 || t > 0.9 ? 0 : 0.055 * S(t * 14) * (1 - t / 0.9); };
/** Una seta que hace «plop», un búho que se queja, una rana que salpica. */
export const seta = (e, x, y, r) => [x, y, r, () => { e.son.plop(); e.chispas(x, y - 20, 12, { tipo: 0, suma: 0, color: [0.95, 0.4, 0.3], v: 200, tam: 16 }); }];
export const buho = (e, x, y, r) => [x, y, r, () => { e.son.ulula(); e.son.hojas(); e.chispas(x, y, 10, { tipo: 2, suma: 0, color: [0.2, 0.32, 0.2], v: 180 }); }];
export const rana = (e, x, y, r) => [x, y, r, () => { e.son.croa(); setTimeout(() => e.son.plop(), 650); e.chispas(x, y, 14, { tipo: 0, suma: 0, color: [0.72, 0.88, 1], v: 260, tam: 15, g: 900 }); }];
/** Una bandada que sale volando de un árbol. */
export const vuelaPajaro = (e, x, y) => { e.son.pio(1.1); e.son.aleteo(); for (let i = 0; i < 3; i++) e.nace({ x: x + i * 26, y: y + Math.random() * 40, vx: 170 + i * 40, vy: -190 - Math.random() * 60, vida: 2.4, tam: 30, tipo: 2, suma: 0, color: [0.36, 0.4, 0.5], onda: 1 + i }); };
/** Sorpresas de paisaje: un árbol con pájaros, flores o paja que sueltan pétalos, humo de una chimenea, luciérnagas, un tilín de cacharros. */
export const conPajaros = (e, x, y, r) => [x, y, r, () => vuelaPajaro(e, x, y)];
export const petalos = (e, x, y, r, color = [1, 0.85, 0.25], cuantos = 14) => [x, y, r, () => { e.son.brillo(); e.chispas(x, y, cuantos, { tipo: 2, suma: 0, color }); }];
export const hojarasca = (e, x, y, r, color = [0.4, 0.55, 0.16]) => [x, y, r, () => { e.son.hojas(); e.chispas(x, y, 16, { tipo: 2, suma: 0, color, v: 260, tam: 30 }); }];
export const humo = (e, x, y, r) => [x, y, r, () => { e.son.aire(0.6); e.son.plop(); for (let i = 0; i < 9; i++) e.nace({ x: x + Math.random() * 24 - 12, y: y - i * 6, vx: 6 + Math.random() * 14, vy: -40 - i * 9, vida: 3.2, tam: 34, crece: 2.6, tipo: 0, suma: 0, color: [0.86, 0.86, 0.88], fuerza: 0.4, onda: 1 + i }); }];
export const luciernagas = (e, x, y, r) => [x, y, r, () => { e.son.brillo(); for (let i = 0; i < 12; i++) e.nace({ x: x + Math.random() * 160 - 80, y: y + Math.random() * 90 - 45, vx: Math.random() * 60 - 30, vy: -50 - Math.random() * 60, vida: 3, tam: 22, tipo: 0, color: [1, 0.9, 0.35], onda: 1 + Math.random() * 6 }); }];
export const tilin = (e, x, y, r, notas = [880, 1175, 1568]) => [x, y, r, () => { notas.forEach((f, i) => e.son.nota(f, 0.7, i * 0.09)); e.chispas(x, y, 9, { v: 190 }); }];
export const fogata = (e, x, y, r) => [x, y, r, () => { e.son.crepita(); e.chispas(x, y - 30, 26, { v: 330, color: [1, 0.6, 0.15], tam: 22, tipo: 0, suma: 1, g: -260 }); }];

// --- Personajes que se mueven con una secuencia de dibujos (tools/cuentos/caperucita_larga.py): seis posturas en una imagen; en cajas.json, `<id>.tira` = [eje, suelo, ancho, alto]
/** Una postura `f` (0-5) con los pies en (x, y). `o.espejo` mira al otro lado; lo demás, como en `pinta`. `cols`/`filas`: cómo están puestas. */
export function postura(e, id, f, x, y, esc = 1, { espejo = false, cols = 3, filas = 2, ...o } = {}) {
  const t = e.cajas[`${id}.tira`]; if (!t) return; const [ax, ay, w, h] = t, u = f % cols, v = Math.floor(f / cols), m = 1.5; // `m`: un punto y medio de margen, para que no asome la postura de al lado
  const izq = espejo ? x + ax : x - ax, der = espejo ? x + ax - w : x - ax + w;
  e.pinta(id, { px: x, py: y, esc, ...o, caja: [izq, y - ay, der, y - ay + h], trozo: [(u * w + m) / (w * cols), (v * h + m) / (h * filas), ((u + 1) * w - m) / (w * cols), ((v + 1) * h - m) / (h * filas)] });
}
/** Andar: `u` = lo que ha avanzado en la lámina; `ciclo` = lo que avanza en dos pasos (a tamaño 1). El pie que pisa no resbala, porque entre dibujo y dibujo las piernas se inclinan lo que avanza el cuerpo. `alReves`: el dibujo ya mira a la izquierda. */
export function anda(e, id, u, x, y, esc, { ciclo = 360, espejo = false, alReves = false, pies = 1, onda = 0.05, j = [], ...o } = {}) {
  const [, , , h] = e.cajas[`${id}.tira`] || [0, 0, 0, 1], k = ((u / (ciclo * esc)) * 6 % 6 + 6) % 6, f = Math.floor(k), d = (f + 0.5 - k) * ciclo / 6 * pies, s = espejo !== alReves ? -1 : 1, { A } = e;
  postura(e, id, f, x, y, esc, { espejo, ...o, j: [[x, y - h * 0.03, h * 0.17, 0, 0, 0, d * s, 0], [x - s * h * 0.26, y - h * 0.4, h * 0.2, onda * S(A * 9) * s, x - s * h * 0.05, y - h * 0.62], [x, y - h * 0.86, h * 0.2, 0.016 * S(A * 6), x, y - h * 0.7], ...j] });
  return f;
}
