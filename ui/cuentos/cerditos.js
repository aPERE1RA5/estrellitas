// Escenas de Los tres cerditos. Las posiciones son las de la lámina (2000 x 1333). Un doblez es [x, y, radio, giro, ejeX, ejeY, dx, dy, escala].
import { su, mez, lim } from './motor.js';
const S = Math.sin;
const TODO = [0, 0, 2000, 1333];
const n = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// Cada recorte: p = pies, c = cabeza [x, y, radio, ejeX, ejeY], b = boca, t = pecho, m = lo que se mueve [x, y, radio, ejeX, ejeY, cuánto, velocidad]
const F = {
  '1-peqA': { p: [300, 1190], c: [300, 760, 150, 300, 890], b: [345, 845, 26], t: [290, 960, 140], m: [[470, 935, 60, 415, 930, 0.09, 2.1]] },
  '1-medA': { p: [600, 1190], c: [600, 690, 140, 600, 810], b: [635, 772, 24], t: [590, 900, 140], m: [[630, 920, 60, 560, 900, 0.07, 1.8]] },
  '1-mayA': { p: [920, 1185], c: [900, 600, 140, 900, 700], b: [940, 650, 22], t: [920, 850, 150], m: [[1090, 815, 70, 1015, 780, 0.07, 1.6]] },
  '1-mamaA': { p: [1380, 1190], c: [1290, 480, 160, 1320, 600], b: [1245, 545, 24], t: [1370, 760, 190], m: [[1280, 750, 80, 1350, 700, 0.04, 1.4]] },
  '1-peqC': { p: [300, 1190], c: [290, 760, 150, 300, 890], b: [355, 845, 26], t: [290, 960, 140], m: [[450, 830, 70, 410, 910, 0.16, 5]] },
  '1-medC': { p: [600, 1190], c: [600, 690, 140, 600, 810], b: [640, 770, 24], t: [590, 900, 140], m: [[728, 780, 60, 690, 860, 0.16, 4.6]] },
  '1-mayC': { p: [920, 1185], c: [900, 600, 140, 900, 700], b: [945, 642, 22], t: [920, 850, 150], m: [[1080, 700, 80, 1030, 790, 0.14, 4.3]] },
  '1-mamaC': { p: [1380, 1190], c: [1250, 480, 160, 1290, 600], b: [1240, 545, 24], t: [1370, 760, 190], m: [[1100, 570, 90, 1170, 690, 0.12, 5]] },
  'P-peqA': { p: [530, 1045], c: [530, 740, 110, 530, 830], b: [545, 795, 20], t: [540, 900, 90], m: [[670, 830, 70, 580, 860, 0.05, 1.7]] },
  'P-peqC': { p: [510, 1025], c: [500, 710, 100, 510, 800], b: [525, 765, 20], t: [520, 850, 90], m: [[385, 755, 50, 440, 810, 0.2, 7], [615, 735, 50, 580, 795, -0.2, 7]] },
  'P-peqD': { p: [560, 1028], c: [570, 740, 110, 580, 830], b: [540, 797, 20], t: [580, 880, 90], m: [[440, 740, 50, 470, 800, 0.16, 9], [690, 840, 50, 650, 810, 0.2, 9]] },
  'P-loboA': { p: [1640, 1050], c: [1450, 610, 130, 1550, 640], b: [1440, 690, 30], t: [1620, 700, 120], m: [[1375, 700, 60, 1480, 740, 0.05, 2.3], [1800, 960, 90, 1730, 820, 0.09, 1.5]] },
  'P-loboC': { p: [1630, 1075], c: [1670, 520, 110, 1665, 610], b: [1600, 535, 18], t: [1650, 650, 90], v: [1530, 740, 120], m: [[1830, 830, 90, 1730, 870, 0.1, 2.2]] },
  'P-loboD': { p: [1620, 1010], c: [1350, 480, 130, 1470, 540], b: [1270, 545, 20], t: [1600, 620, 130], m: [[1900, 750, 80, 1760, 790, 0.14, 6], [1330, 740, 60, 1420, 690, 0.08, 5]] },
  'M-medA': { p: [540, 1098], c: [540, 680, 120, 540, 780], b: [550, 728, 20], t: [540, 880, 110], m: [[540, 850, 70, 470, 900, 0.05, 1.9]] },
  'M-medC': { p: [540, 1100], c: [530, 680, 120, 535, 780], b: [555, 728, 20], t: [540, 880, 110], m: [[690, 680, 70, 640, 790, 0.18, 6]] },
  'M-peqD': { p: [320, 1000], c: [320, 720, 90, 325, 800], b: [325, 787, 18], t: [340, 860, 80], m: [] },
  'M-medD': { p: [580, 1022], c: [560, 720, 110, 575, 800], b: [582, 778, 18], t: [600, 860, 80], m: [[465, 845, 45, 520, 830, 0.16, 9], [715, 850, 45, 670, 810, 0.18, 9]] },
  'M-loboC': { p: [1680, 1065], c: [1690, 470, 110, 1690, 560], b: [1610, 487, 18], t: [1690, 620, 90], v: [1560, 730, 120], m: [[1860, 790, 90, 1760, 850, 0.1, 2.2]] },
  'M-loboD': { p: [1710, 1005], c: [1470, 420, 130, 1590, 500], b: [1400, 495, 20], t: [1690, 600, 130], m: [[1900, 860, 90, 1840, 730, 0.12, 6], [1500, 690, 60, 1560, 610, 0.08, 5]] },
  'L-mayA': { p: [470, 1110], c: [460, 740, 90, 460, 815], b: [495, 793, 16], t: [460, 880, 90], m: [[510, 945, 60, 430, 900, 0.09, 3], [580, 890, 60, 520, 860, 0.05, 1.6]] },
  'L-mayC': { p: [475, 1080], c: [475, 660, 90, 475, 740], b: [490, 703, 15], t: [475, 830, 90], m: [] },
  'L-peqA': { p: [1730, 915], c: [1730, 775, 52, 1730, 815], b: [1730, 799, 10], t: [1730, 840, 45], m: [[1777, 793, 26, 1757, 826, 0.2, 5]] },
  'L-medA': { p: [1872, 918], c: [1868, 775, 52, 1868, 815], b: [1865, 797, 10], t: [1868, 840, 45], m: [[1813, 780, 26, 1836, 812, 0.2, 5.3]] },
  'L-loboA': { p: [1610, 985], c: [1660, 510, 90, 1660, 590], b: [1585, 548, 15], t: [1670, 620, 80], v: [1575, 730, 110], m: [[1450, 735, 60, 1540, 660, 0.07, 2], [1800, 830, 80, 1720, 830, 0.1, 2.3]] },
  'L-loboB': { p: [1720, 972], c: [1700, 740, 90, 1760, 800], b: [1690, 790, 26], t: [1760, 850, 90], m: [[1870, 910, 60, 1810, 930, 0.08, 1.6]] },
  'L-loboC': { p: [1130, 500], c: [1000, 210, 90, 1080, 260], b: [985, 275, 20], t: [1130, 280, 100], m: [[1270, 500, 70, 1250, 420, 0.12, 2.1]] },
  'H-peq': { p: [410, 1212], c: [450, 920, 110, 440, 1000], b: [495, 982, 18], t: [430, 1060, 90], m: [[320, 1040, 50, 370, 1010, 0.2, 9]] },
  'H-med': { p: [750, 1168], c: [760, 870, 110, 750, 960], b: [835, 905, 18], t: [745, 1000, 90], m: [[630, 985, 50, 690, 950, 0.2, 9], [875, 965, 40, 820, 965, -0.2, 9]] },
  'H-lobo': { p: [520, 1214], c: [830, 890, 110, 740, 940], b: [870, 965, 40], t: [600, 980, 160], m: [[180, 945, 110, 320, 960, 0.12, 6]] },
  'I-peqA': { p: [360, 1212], c: [360, 800, 110, 360, 895], b: [390, 868, 20], t: [360, 960, 100], m: [] },
  'I-medA': { p: [600, 1180], c: [590, 740, 110, 595, 835], b: [630, 795, 18], t: [600, 900, 100], m: [[620, 890, 60, 560, 900, 0.05, 6]] },
  'I-mayA': { p: [900, 1195], c: [890, 630, 120, 890, 725], b: [930, 683, 20], t: [900, 850, 120], m: [[1095, 600, 70, 1010, 700, 0.09, 2.6]] },
  'I-loboC': { p: [1440, 930], c: [1470, 590, 120, 1480, 700], b: [1455, 680, 30], t: [1470, 760, 100], m: [[1270, 670, 70, 1390, 710, 0.18, 9], [1230, 830, 80, 1340, 780, 0.12, 8]] },
  'I-loboD': { p: [860, 1232], c: [730, 720, 110, 830, 770], b: [700, 775, 26], t: [880, 830, 120], m: [[1160, 860, 80, 1060, 900, 0.1, 9]] },
  'F-peqA': { p: [400, 1066], c: [395, 830, 90, 400, 900], b: [430, 868, 14], t: [400, 940, 70], m: [[330, 925, 40, 370, 900, 0.2, 6], [495, 870, 40, 455, 900, -0.2, 6]] },
  'F-medA': { p: [612, 1060], c: [600, 800, 90, 605, 860], b: [630, 836, 14], t: [625, 910, 70], m: [[715, 820, 40, 670, 850, -0.2, 6]] },
  'F-mayA': { p: [855, 1056], c: [875, 735, 80, 870, 800], b: [900, 768, 13], t: [870, 870, 80], m: [[760, 770, 40, 800, 830, 0.2, 6], [958, 765, 40, 925, 820, -0.2, 6]] },
  'F-mamaA': { p: [1105, 1062], c: [1100, 720, 90, 1105, 785], b: [1095, 760, 13], t: [1105, 850, 80], m: [[1000, 950, 80, 1050, 870, 0.07, 5], [1220, 920, 80, 1160, 860, -0.07, 5]] },
  'F-tresC': { p: [820, 1085], c: [930, 760, 90, 930, 840], b: [915, 815, 10], t: [820, 920, 150], m: [[700, 850, 70, 710, 930, 0.03, 1.4]] },
  'F-mamaC': { p: [1130, 1070], c: [1120, 720, 90, 1125, 785], b: [1110, 768, 14], t: [1120, 850, 80], m: [] },
};
/** Un personaje vivo: respira, mueve la cabeza y las manos, y abre la boca si habla `quien`. `o` es lo de siempre de `pinta`, más dobleces en `j`. */
function fig(e, id, quien, o = {}) {
  const { A } = e, d = F[id], f = d.p[0] * 0.01, h = quien ? e.boca(quien) : 0, ha = quien && e.habla(quien) ? 1 : 0, [cx, cy, cr, ex, ey] = d.c, ai = o.aire || 0;
  const j = [[cx, cy, cr, 0.02 * S(A * 0.9 + f) + 0.03 * ha * S(A * 4) + (o.cabeza || 0), ex, ey], [d.b[0], d.b[1], d.b[2], 0, 0, 0, 0, d.b[2] * 0.26 * h], [...d.t, 0, 0, 0, 0, -3 * S(A * 1.7 + f)], ...(d.v ? [[...d.v, 0, d.v[0] + 30, d.v[1] + 10, 0, 0, 1 + 0.36 * ai + 0.012 * S(A * 2.4)]] : []), ...d.m.map(([x, y, r, a, b, k, v], i) => [x, y, r, k * S(A * v + f + i * 1.7) * (1 + ha * 0.5), a, b]), ...(o.j || [])].slice(0, 8);
  let caja = e.cajas[id], jj = j; const X = d.p[0];
  if (o.espejo) { caja = [2 * X - caja[0], caja[1], 2 * X - caja[2], caja[3]]; jj = j.map(([x, y, r, g = 0, a = x, b = y, dx = 0, ...z]) => [2 * X - x, y, r, -g, a ? 2 * X - a : 0, b, -dx, ...z]); }
  e.pinta(id, { px: d.p[0], py: d.p[1], alto: 1 + 0.004 * S(A * 1.7 + f), ...o, caja, j: jj });
}
const sombra = (e, x, y, w, al = 0.7) => e.pinta('sombra', { caja: [x - w, y - w * 0.16, x + w, y + w * 0.16], al });
/** Un objeto suelto de ancho `w`, centrado en su sitio. */
const cosa = (e, id, x, y, w, o = {}) => { const [, , a, b] = medida(e, id), h = w * b / a; e.pinta(id, { caja: [x - w / 2, y - h / 2, x + w / 2, y + h / 2], px: x, py: y, ...o }); return h; };
const medida = (e, id) => { const c = e.cajas[id]; return [0, 0, c[2] - c[0], c[3] - c[1]]; };
/** Los objetos que se cogen: con un toque van solos a su sitio, o se llevan con el dedo. Si no los toca, el cuento la ayuda. */
async function reparte(e, cosas, { a, cerca = 230, radio = 115, ayuda = 13 }) {
  let cogida = null, t = e.A; const quedan = () => cosas.filter((c) => c.en === 'suelo'), mete = (c) => { c.en = 'vuela'; c.t = e.A; c.ini = [c.px, c.py]; c.n = cosas.filter((q) => q.n !== undefined).length; c.a = a(c); };
  e.al = {
    baja: (x, y) => { t = e.A; cogida = quedan().map((c) => [Math.hypot(c.px - x, c.py - y), c]).filter(([d]) => d < radio).sort((p, q) => p[0] - q[0])[0]?.[1] || null; if (cogida) { cogida.d = [cogida.px - x, cogida.py - y]; cogida.en = 'mano'; e.son.coge(); } },
    mueve: (x, y) => { if (cogida) { t = e.A; cogida.px = x + cogida.d[0]; cogida.py = y + cogida.d[1]; } },
    sube: () => { const c = cogida; cogida = null; if (!c) return; const [x, y] = a(c); if (Math.hypot(c.px - c.x, c.py - c.y) < 16 || Math.hypot(c.px - x, c.py - y) < cerca) mete(c); else { c.en = 'vuelve'; c.t = e.A; c.ini = [c.px, c.py]; } },
  };
  await e.hasta(() => { const c = quedan()[0]; e.mano = c && !cogida && e.A - t > 3 && !e.habla('Narradora') ? [c.px, c.py, ...a(c)] : null; if (c && !cogida && e.A - t > ayuda) { t = e.A; mete(c); } return cosas.every((q) => q.en === 'dentro'); });
  e.al = {}; e.mano = null;
}
const enSuelo = (l) => l.map((c) => ({ ...c, px: c.x, py: c.y, en: 'suelo' }));
/** Mueve los que vuelan; `llega(c)` cuando uno entra en su sitio. */
function vuelan(e, cosas, llega, alto = 170) {
  for (const c of cosas) {
    if (c.en === 'vuela') { const k = lim((e.A - c.t) / 0.6), q = su(0, 1, k); c.k = k; c.px = mez(c.ini[0], c.a[0], q); c.py = mez(c.ini[1], c.a[1], q) - alto * S(k * Math.PI); if (k >= 1) { c.en = 'dentro'; c.t = e.A; llega(c); } }
    if (c.en === 'vuelve') { const k = su(0, 0.45, e.A - c.t); c.px = mez(c.ini[0], c.x, k); c.py = mez(c.ini[1], c.y, k); if (k >= 1) c.en = 'suelo'; }
  }
}
/** Dibuja los que aún no están en su sitio: con su sombra y un brillo que dice «tócame». */
function sueltos(e, cosas, desde, fin = () => 1) {
  cosas.forEach((c, i) => {
    const q = su(0, 0.35, e.de(desde) - i * 0.12); if (q <= 0 || c.en === 'dentro') return; const [, , a, b] = medida(e, c.id), h = c.w * b / a;
    if (c.en === 'suelo') sombra(e, c.px, c.py + h * 0.42, c.w * 0.56, 0.75 * q);
    cosa(e, c.id, c.px, c.py, c.w, { esc: (q + 0.25 * S(q * Math.PI)) * (c.en === 'mano' ? 1.15 : 1) * (c.en === 'vuela' ? mez(1, fin(c), c.k || 0) : 1), rot: (c.rot || 0) + (c.en === 'suelo' ? 0.03 * S(e.A * 2.4 + i) : 0), bri: 0.05 + 0.06 * S(e.A * 4 + i) });
  });
}
/** Tocar la barriga del lobo: con cada toque coge más aire. */
async function infla(e, veces, [x, y], alInflar = () => {}) {
  const s = e.est; let t = e.A - 1; s.aire = 0;
  const mas = () => { if (e.A - s.ta < 0.4 || s.aire >= veces) return; s.aire++; s.ta = t = e.A; e.son.soplo(420 + 160 * s.aire, 1.1, 0.6, 0.4); e.son.tono(130 + 40 * s.aire, 190 + 70 * s.aire, 0.4, 0.16); alInflar(s.aire); };
  s.ta = -9; e.al = { baja: (a, b) => { if (Math.hypot(a - x, b - y) < 270) mas(); } };
  await e.hasta(() => { e.mano = s.aire < veces && e.A - t > 2 ? [x, y] : null; if (e.A - t > 8) mas(); return s.aire >= veces && e.A - s.ta > 0.8; }); e.al = {}; e.mano = null;
}
/** El aire del soplido, de derecha a izquierda, con lo que se lleve por delante. */
function rafaga(e, x, y, { fuerza = 1, lleva = null } = {}) {
  if (Math.random() < e.dt * 60 * fuerza) e.nace({ x, y: y + Math.random() * 30 - 15, vx: -700 - Math.random() * 700, vy: Math.random() * 420 - 210, vida: 0.75, tam: 26 + Math.random() * 40, crece: 2.6, tipo: 0, suma: 0, color: [0.93, 0.96, 1], fuerza: 0.34 });
  if (lleva && Math.random() < e.dt * 42 * fuerza) e.nace({ x: x - 60 - Math.random() * 700, y: y - 200 + Math.random() * 560, vx: -600 - Math.random() * 800, vy: -160 - Math.random() * 300, g: 260, vida: 1.7, tam: 24 + Math.random() * 26, tipo: 2, suma: 0, color: lleva });
}
const soplido = (e, dur = 2.2) => { for (let i = 0; i < 5; i++) e.son.soplo(300 + i * 160, 0.8, dur, 0.34, i * 0.06); };
const hojas = (e, vel = 1.2) => { if (Math.random() < e.dt * vel) e.nace({ x: Math.random() * 2000, y: -20, vx: -14, vy: 46, vida: 14, tam: 24, tipo: 2, suma: 0, color: [0.45, 0.6, 0.18], onda: 1 + Math.random() * 6 }); };
const polvo = (e, color = [0.8, 0.75, 0.35], vel = 2.4) => { if (Math.random() < e.dt * vel) e.nace({ x: 200 + Math.random() * 1600, y: 200 + Math.random() * 800, vx: 6, vy: 9, vida: 5, tam: 11, tipo: 0, color, fuerza: 0.6, onda: 1 + Math.random() * 6 }); };
const pisa = (e, k, g) => { const q = Math.floor(g / Math.PI); if (e.est[k] !== q) { e.est[k] = q; if (e.A > 0.4) e.son.paso(); } };
const VIENTO_ARBOLES = (A, k = 1) => [[150, 130, 170, 0.018 * S(A) * k, 180, 300], [480, 90, 150, 0.018 * S(A * 1.1 + 1) * k, 420, 260], [1850, 130, 170, 0.018 * S(A * 1.05 + 2) * k, 1850, 320]];

// ---------------------------------------------------------------- 1. Adiós, mamá
const BOLSAS = [{ id: 'o-bolsa3', de: 2, x: 670, y: 1190, w: 330 }, { id: 'o-bolsa1', de: 0, x: 965, y: 1235, w: 215 }, { id: 'o-bolsa2', de: 1, x: 1235, y: 1210, w: 270 }], MANOS = [[455, 940], [650, 930], [1080, 830]];
export const adios = {
  imgs: ['1-fondo', '1-peqA', '1-medA', '1-mayA', '1-mamaA', '1-peqC', '1-medC', '1-mayC', '1-mamaC', 'o-bolsa1', 'o-bolsa2', 'o-bolsa3'],
  camara: [1000, 666, 1],
  prepara(e) { e.est = { bo: enSuelo(BOLSAS), pio: 1 }; e.son.cama('viento', 0.03); },
  async guion(e) {
    const s = e.est; e.camara(740, 790, 1.35, 7); await e.di(1); e.camara(1000, 740, 1.15, 3); await e.di(2); e.camara(1240, 680, 1.4, 1.6); await e.di(3);
    e.arriba(true); e.marca('bolsas'); e.camara(860, 800, 1.2, 1.5); const f = e.di(4); await reparte(e, s.bo, { a: (c) => MANOS[c.de], cerca: 170 }); await f; e.arriba(false); e.son.brillo();
    e.marca('listo'); e.camara(860, 760, 1.2, 1.6); await e.di(5); e.camara(1000, 666, 1, 2.4); await e.espera(1.6);
  },
  dibuja(e) {
    const { A } = e, s = e.est, adi = e.k('listo', 0, 0.35), dado = (i) => { const c = s.bo.find((q) => q.de === i); return c.en === 'dentro' ? su(0, 0.35, A - c.t) : 0; };
    e.pinta('1-fondo', { caja: TODO, j: VIENTO_ARBOLES(A) });
    const una = (id, q, k, i = 0) => { const y = -Math.abs(S(A * 5 + i)) * 12 * (k && k < 1 ? 1 : 0); fig(e, `1-${id}A`, q, { y, al: 1 - su(0.5, 1, k) }); fig(e, `1-${id}C`, q, { y, al: su(0, 0.5, k) }); };
    una('mama', 'Mamá', adi); una('may', 'Mayor', dado(2)); una('med', 'Mediano', dado(1), 1); una('peq', 'Pequeño', dado(0), 2);
    vuelan(e, s.bo, (c) => { e.son.plop(); e.chispas(...MANOS[c.de], 16); }); sueltos(e, s.bo, 'bolsas');
    if (A > s.pio) { s.pio = A + 3 + Math.random() * 5; e.son.pio(0.8 + Math.random() * 0.4); } hojas(e); polvo(e);
    e.velo = { rayo: [100, 40, 0.3, 1.05], rayoc: [1, 0.88, 0.58, 0.16] };
  },
};

// ---------------------------------------------------------------- 2. La casa de paja
const PACAS = [640, 830, 1020, 1210, 1400].map((x, i) => ({ id: 'o-paja', x, y: 1205 + (i % 2) * 34, w: 200 })), SITIO_PAJA = [[800, 830], [1060, 850], [1400, 800], [960, 560], [1200, 380]];
/** La casa a trozos: cada uno cae en su sitio (`k` de 0 a 1); entera, se dibuja de una pieza. */
const aTrozos = (e, l, k, fondo) => { const todo = k.every((q) => q >= 1); k.forEach((q, i) => { if (q > 0) e.pinta(`${l}-t${i + 1}`, { al: Math.min(1, q * 1.6), y: -46 * (1 - q) + 5 * S(q * Math.PI * 3) * (1 - q), bri: 0.18 * (1 - q) }); }); if (todo) e.pinta(fondo, { caja: TODO, al: e.k('listo', 0, 0.5) }); };
export const paja = {
  imgs: ['P-media-fondo', 'P-fondo', 'P-t1', 'P-t2', 'P-t3', 'P-t4', 'P-t5', 'P-peqA', 'P-peqC', 'o-paja'],
  camara: [900, 720, 1.1],
  prepara(e) { e.est = { pa: enSuelo(PACAS), pio: 1.4 }; e.son.cama('viento', 0.03); },
  async guion(e) {
    const s = e.est; e.camara(760, 780, 1.45, 6); await e.di(6); e.arriba(true); e.marca('pacas'); e.camara(1000, 760, 1.06, 1.6); const f = e.di(7);
    await reparte(e, s.pa, { a: (c) => SITIO_PAJA[c.n ?? s.pa.filter((q) => q.n !== undefined).length] || SITIO_PAJA[4], cerca: 420 }); await f; e.arriba(false); await e.espera(0.4);
    e.marca('listo'); e.son.brillo(); e.chispas(1120, 520, 34, { v: 560 }); e.camara(700, 800, 1.5, 1.4); await e.di(8); e.camara(1000, 700, 1.05, 2); await e.espera(1.2);
  },
  dibuja(e) {
    const { A } = e, s = e.est, li = e.k('listo', 0, 0.3), k = [0, 1, 2, 3, 4].map((i) => { const c = s.pa.find((q) => q.n === i && q.en === 'dentro'); return c ? su(0, 0.45, A - c.t) : 0; });
    e.pinta('P-media-fondo', { caja: TODO, j: VIENTO_ARBOLES(A) }); aTrozos(e, 'P', k, 'P-fondo');
    const y = -Math.abs(S(A * 5.5)) * 34 * li; sombra(e, 510, 1030, 150 - 20 * li, 0.7); fig(e, 'P-peqA', 'Pequeño', { al: 1 - su(0.5, 1, li) }); fig(e, 'P-peqC', 'Pequeño', { al: su(0, 0.5, li), y });
    vuelan(e, s.pa, (c) => { e.son.hojas(); e.chispas(...c.a, 16, { v: 320, tipo: 2, color: [0.9, 0.72, 0.28], suma: 0 }); }, 120); sueltos(e, s.pa, 'pacas', () => 1.5);
    if (A > s.pio) { s.pio = A + 3 + Math.random() * 5; e.son.pio(1); } hojas(e, 0.6); polvo(e, [0.95, 0.8, 0.35], 4);
    e.velo = { rayo: [1500, 20, -1.0, -0.2], rayoc: [1, 0.88, 0.55, 0.14] };
  },
};

// ---------------------------------------------------------------- 3. La casa de madera
const CLAVOS = [[870, 700], [1240, 700], [1560, 690], [860, 470], [1300, 430]];
export const madera = {
  imgs: ['M-media-fondo', 'M-fondo', 'M-t1', 'M-t2', 'M-t3', 'M-t4', 'M-t5', 'M-medA', 'M-medC', 'o-martillo', 'o-clavo'],
  camara: [900, 720, 1.1],
  prepara(e) { e.est = { i: -1, cl: CLAVOS.map(() => ({ g: 0, t: -9, en: -9 })), pio: 1 }; e.son.cama('viento', 0.03); },
  async guion(e) {
    const s = e.est; e.camara(780, 800, 1.4, 6); await e.di(9); e.arriba(true); e.camara(1080, 640, 1.22, 1.6); const f = e.di(10); let t = e.A;
    s.i = 0; s.cl[0].en = e.A;
    const da = () => { const c = s.cl[s.i]; if (!c || c.g >= 3 || e.A - c.t < 0.32 || e.A - c.en < 0.35) return; c.g++; c.t = t = e.A; e.son.toc(); e.chispas(...CLAVOS[s.i], 7, { v: 220, tam: 24 }); e.tiembla(0.18); };
    e.al = { baja: (x, y) => { const c = CLAVOS[s.i]; if (c && Math.hypot(x - c[0], y - c[1]) < 210) da(); } };
    await e.hasta(() => { const q = s.cl[s.i]; if (q?.g >= 3 && e.A - q.t > 0.42) { s.i++; if (s.cl[s.i]) s.cl[s.i].en = e.A; } const c = CLAVOS[s.i]; e.mano = c && e.A - t > 2.4 && !e.habla('Narradora') ? c : null; if (c && e.A - t > 8) da(); return s.i >= CLAVOS.length; }); e.al = {}; e.mano = null; await f; e.arriba(false);
    e.marca('listo'); e.son.brillo(); e.chispas(1200, 520, 34, { v: 560 }); e.camara(700, 830, 1.5, 1.4); await e.di(11); e.camara(1000, 700, 1.05, 2); await e.espera(1.2);
  },
  dibuja(e) {
    const { A } = e, s = e.est, li = e.k('listo', 0, 0.3), k = s.cl.map((c, i) => (i < s.i ? 1 : 0));
    e.pinta('M-media-fondo', { caja: TODO, j: VIENTO_ARBOLES(A) }); const c = s.cl[s.i];
    s.cl.forEach((q, i) => { if (i < s.i) e.pinta(`M-t${i + 1}`); }); // las que ya están clavadas
    if (c) { const q = su(0, 0.35, A - c.en), g = 1 - Math.min(3, c.g) / 3, b = Math.exp(-7 * (A - c.t)) * S((A - c.t) * 34); e.pinta(`M-t${s.i + 1}`, { al: q, px: CLAVOS[s.i][0], py: CLAVOS[s.i][1], rot: g * (0.03 + 0.012 * S(A * 3)) + 0.012 * b, y: -30 * (1 - q) + 8 * g }); }
    if (k.every((q) => q)) e.pinta('M-fondo', { caja: TODO, al: e.k('listo', 0, 0.5) });
    if (li < 1) s.cl.forEach((q, i) => { if (i > s.i) return; const [x, y] = CLAVOS[i], a = su(0.1, 0.35, A - q.en), al = [1, 0.7, 0.42, 0.18][Math.min(3, q.g)]; cosa(e, 'o-clavo', x, y - 49, 26, { py: y + 4, alto: al, al: a * (1 - li), bri: i === s.i ? 0.12 + 0.12 * S(A * 5) : 0 }); });
    if (c) { const [x, y] = CLAVOS[s.i], z = A - c.t, g = z < 0.09 ? 1 - z / 0.09 : su(0.09, 0.4, z), sube = c.t < 0 ? 1 : g; s.mx = mez(s.mx ?? x, x, 0.18); s.my = mez(s.my ?? y, y, 0.18); const al = [1, 0.7, 0.42, 0.18][Math.min(3, c.g)] * 102; cosa(e, 'o-martillo', s.mx - 74, s.my - al + 62, 220, { px: s.mx - 180, py: s.my + 170, rot: -0.42 * sube - 0.04 * S(A * 3) * sube, al: su(0, 0.3, A - s.cl[0].en) }); }
    const y = -Math.abs(S(A * 5.5)) * 26 * li; fig(e, 'M-medA', 'Mediano', { al: 1 - su(0.5, 1, li) }); fig(e, 'M-medC', 'Mediano', { al: su(0, 0.5, li), y });
    if (A > s.pio) { s.pio = A + 3 + Math.random() * 5; e.son.pio(1.1); } hojas(e, 1.6); polvo(e);
    if (Math.random() < e.dt * 2) e.nace({ x: 984, y: 236, vx: 5, vy: -24, vida: 4, tam: 26, crece: 2.4, tipo: 0, suma: 0, color: [0.86, 0.88, 0.86], fuerza: 0.3, onda: 1 + Math.random() * 2 });
    e.velo = { rayo: [760, 20, -0.5, 0.6], rayoc: [1, 0.9, 0.58, 0.16] };
  },
};

// ---------------------------------------------------------------- 4. La casa de ladrillos
const LADRILLOS = n(0, 7).map((i) => ({ id: 'o-ladrillo', x: 590 + (i % 4) * 158 + (i > 3 ? 50 : 0), y: i > 3 ? 1250 : 1160, w: 132 })), muro = (i) => [1072 + (i % 4) * 66 + (i > 3 ? 22 : 0), 582 - Math.floor(i / 4) * 31];
export const ladrillos = {
  imgs: ['L-media-fondo', 'L-fondo', 'L-mayA', 'L-mayC', 'L-peqA', 'L-medA', 'L-pelota', 'o-ladrillo', 'o-tocho'],
  camara: [900, 720, 1.05],
  prepara(e) { e.est = { la: enSuelo(LADRILLOS), pio: 1 }; e.son.cama('viento', 0.03); },
  async guion(e) {
    const s = e.est; e.camara(620, 850, 1.45, 7); await e.di(12); e.camara(1640, 800, 1.9, 1.6); await e.di(13); e.camara(560, 860, 1.7, 1.6); await e.di(14);
    e.arriba(true); e.marca('coge'); e.camara(1000, 800, 1.14, 1.6); let cuenta = e.di(15), van = 0; s.uno = () => { const q = 51 + van++; cuenta = cuenta.then(() => e.di(q)); };
    await reparte(e, s.la, { a: (c) => muro(c.n ?? s.la.filter((q) => q.n !== undefined).length), cerca: 420, radio: 95 }); await cuenta; await cuenta; e.arriba(false);
    e.marca('listo'); e.son.brillo(); e.chispas(1120, 520, 40, { v: 620 }); e.camara(1000, 666, 1, 1.6); await e.espera(2.4);
    e.marca('ojos'); e.son.callan(); e.son.cama('viento', 0.1); setTimeout(() => e.son.golpe(), 400); e.camara(420, 620, 1.7, 5); await e.di(16); await e.espera(0.4);
  },
  dibuja(e) {
    const { A } = e, s = e.est, li = e.k('listo', 0, 0.6), o = e.k('ojos', 0, 2.2), hay = s.la.filter((c) => c.en === 'dentro');
    e.pinta('L-media-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, 1 + o) }); hay.forEach((c) => { const [x, y] = muro(c.n), k = su(0, 0.2, A - c.t); cosa(e, 'o-tocho', x, y, 74, { alto: 1 - 0.2 * S(k * Math.PI) }); });
    if (li > 0) e.pinta('L-fondo', { caja: TODO, al: li, j: VIENTO_ARBOLES(A, 1 + o) });
    // los hermanos se pasan la pelota, hasta que se apaga el sol
    const b = (A * 0.55) % 2, v = b < 1 ? b : 2 - b, al = 1 - o; sombra(e, 1730, 915, 62, 0.6 * al); sombra(e, 1870, 918, 62, 0.6 * al); fig(e, 'L-peqA', 'Pequeño', { al, y: -10 * Math.abs(S(A * 3)) }); fig(e, 'L-medA', 'Mediano', { al, y: -10 * Math.abs(S(A * 3 + 1)) }); e.pinta('L-pelota', { px: 1799, py: 900, x: mez(-24, 24, v), y: -150 * S(v * Math.PI) - 20, rot: A * 3, al });
    fig(e, 'L-mayA', 'Mayor', { al: 1 - su(0.5, 1, li), y: hay.length && A - hay.at(-1).t < 0.4 ? -8 : 0 }); fig(e, 'L-mayC', 'Mayor', { al: su(0, 0.5, li) });
    vuelan(e, s.la, (c) => { e.son.clonc(); e.chispas(...muro(c.n), 9, { v: 220 }); s.uno(); }, 120); sueltos(e, s.la, 'coge', () => 0.56);
    if (A > s.pio && !o) { s.pio = A + 3 + Math.random() * 5; e.son.pio(0.9); } hojas(e); if (!o) polvo(e);
    const par = (A % 3.4) < 0.14 ? 0 : 1; e.velo = { osc: 0.95 * o, niebla: 0.3 * o, rayo: [100, 40, 0.3, 1.05], rayoc: [1, 0.88, 0.58, 0.14 * (1 - o)], ojos: [306, 600, 21, e.k('ojos', 1.2, 2.2) * par], luces: [[1330, 760, 190, 0.18 * o, [1, 0.72, 0.3]]] };
  },
};

// ---------------------------------------------------------------- 5. Soplaré y soplaré
const VUELA = [[-1500, -160, -1.6], [-1700, -420, 1.9], [-1500, -560, -2.2], [-1800, -520, 2.4], [-1500, -900, -1.8]]; // hacia dónde se va cada trozo
const TRONCOS = [[950, 850], [1070, 850], [1400, 800], [960, 560], [1200, 380]];
/** El lobo que llega andando, desde fuera, hasta su sitio. */
const llega = (e, id, vel, { x = 0, y = 0, al = 1 } = {}) => { const s = e.est; if (s.lx > 0) s.lx = Math.max(0, s.lx - vel * e.dt); const m = lim(s.lx / 60), g = e.A * 6; if (m > 0.2) pisa(e, 'pl', g); sombra(e, F[id].p[0] + x + s.lx, F[id].p[1] + y - 6, 200, 0.8 * al); fig(e, id, 'Lobo', { al, x: x + s.lx, y: y - Math.abs(S(g)) * 12 * m, rot: 0.02 * S(g) * m }); };
export const soplo = {
  imgs: ['P-fondo', 'P-prado-fondo', 'P-t1', 'P-t2', 'P-t3', 'P-t4', 'P-t5', 'P-ventana', 'P-loboA', 'P-loboC', 'P-loboD', 'P-peqD'],
  camara: [1000, 666, 1],
  prepara(e) { e.est = { lx: 760, px: 480, ai: 0, aire: 0 }; e.son.cama('viento', 0.1); },
  async guion(e) {
    const s = e.est; e.son.golpe(); e.camara(1480, 720, 1.45, 3.4); await e.di(17); await e.hasta(() => s.lx <= 0); for (let i = 0; i < 3; i++) { s.toc = e.A; e.son.toc(); await e.espera(0.32); } await e.di(18);
    e.marca('asoma'); e.son.coge(); e.camara(960, 760, 2, 1.2); await e.di(19); e.camara(1440, 640, 1.7, 1.2); await e.di(20);
    e.marca('coge'); e.camara(1520, 740, 1.5, 1.2); const f = e.di(21); await infla(e, 4, [1540, 750]); await f;
    e.marca('sopla'); s.aire = 0; soplido(e, 3); e.tiembla(0.7); e.camara(1050, 640, 1.02, 0.8); setTimeout(() => { e.tiembla(1); e.son.hojas(); }, 900); await e.di(22);
    e.marca('huye'); e.son.golpe(); e.camara(560, 800, 1.35, 1.2); await e.di(23); await e.hasta(() => s.px < -760);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, so = e.de('sopla'), co = e.k('coge', 0, 0.3), ks = e.k('sopla', 0, 0.2), tira = so > 0 ? su(0, 0.3, so) * (1 - su(3, 3.6, so)) : 0, v = 1 + 1.4 * e.k('coge', 0, 1) + 3 * tira;
    if (so < 0) e.pinta('P-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, v) }); else {
      e.pinta('P-prado-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, v) });
      VUELA.forEach(([x, y, g], i) => { const k = lim((so - 1 - (4 - i) * 0.12) / 1.5), t = su(0, 0.4, so) * (k > 0 ? 0 : 1); if (k < 1) e.pinta(`P-t${i + 1}`, { px: TRONCOS[i][0], py: TRONCOS[i][1], x: x * k * k + 7 * S(A * 41 + i) * t, y: y * k + 500 * k * k * k + 5 * S(A * 47 + i * 2) * t, rot: g * k * k, esc: 1 - 0.3 * k }); });
    }
    const as = e.k('asoma', 0, 0.3) * (1 - su(0.8, 1, so)); if (as > 0) e.pinta('P-ventana', { al: as, x: so > 0 ? 7 * S(A * 41) : 0, j: [[908, 800, 16, 0, 0, 0, 0, 5 * e.boca('Pequeño')], [908, 760, 50, 0.03 * S(A * 7), 908, 830]] });
    // el cerdito corre a casa de su hermano
    if (e.de('huye') >= 0) { s.px -= 470 * dt; const g = A * 11; pisa(e, 'pp', g); const x = s.px; sombra(e, 560 + x, 1030, 130, 0.6); fig(e, 'P-peqD', null, { x, y: -Math.abs(S(g)) * 30, rot: 0.05 * S(g), al: su(0, 0.25, e.de('huye')) }); if (Math.random() < dt * 9) e.nace({ x: 640 + x, y: 1020, vx: 90, vy: -30, vida: 0.6, tam: 40, crece: 1.6, tipo: 0, suma: 0, color: [0.85, 0.75, 0.55], fuerza: 0.5 }); }
    s.ai = mez(s.ai, s.aire / 4, 1 - Math.exp(-9 * dt)); const pega = A - (s.toc ?? -9) < 0.16 ? 1 : 0;
    if (co < 1) llega(e, 'P-loboA', 330, { al: 1 - su(0.5, 1, co), x: -8 * pega });
    if (co > 0 && ks < 1) { sombra(e, 1630, 1070, 210, 0.8); fig(e, 'P-loboC', null, { al: su(0, 0.5, co) * (1 - su(0.5, 1, ks)), aire: s.ai, cabeza: -0.12 * s.ai, alto: 1 + 0.03 * s.ai }); }
    if (ks > 0) { sombra(e, 1620, 1010, 230, 0.8); fig(e, 'P-loboD', null, { al: su(0, 0.5, ks), x: -10 * tira + 5 * S(A * 38) * tira, rot: -0.025 * tira }); if (tira > 0.3) rafaga(e, 1235, 555, { lleva: so > 0.8 ? [0.9, 0.72, 0.28] : null }); }
    const am = so < 0 ? 1 : 1 - 0.5 * su(1, 3, so); hojas(e, 1.2 * v); e.velo = { osc: 0.42 * am * su(0, 1.5, A), niebla: 0.2 };
  },
};

// ---------------------------------------------------------------- 6. ¡Cataplum!
const VENTANAS = [[862, 742], [1255, 748]], CAE = [[-60, 210, -0.5], [20, 230, 0.12], [90, 200, 0.55], [-40, 420, -0.3], [40, 430, 0.34]];
export const cataplum = {
  imgs: ['M-fondo', 'M-bosque-fondo', 'M-t1', 'M-t2', 'M-t3', 'M-t4', 'M-t5', 'M-cierraIzq', 'M-cierraDer', 'M-ventIzq', 'M-ventDer', 'M-tronco', 'P-loboA', 'M-loboC', 'M-loboD', 'M-peqD', 'M-medD'],
  camara: [1060, 720, 1.5],
  prepara(e) { e.est = { ve: [0, 0], lx: 700, px: 560, ai: 0, aire: 0 }; e.son.cama('viento', 0.08); },
  async guion(e) {
    const s = e.est; e.camara(1060, 740, 1.75, 2); const f = e.di(24); let t = e.A; const cierra = (i) => { if (s.ve[i]) return; s.ve[i] = t = e.A; e.son.chirria(); setTimeout(() => { e.son.toc(); e.tiembla(0.2); }, 260); };
    e.al = { baja: (x, y) => VENTANAS.forEach(([a, b], i) => { if (Math.hypot(a - x, b - y) < 165) cierra(i); }) };
    await e.hasta(() => { const i = s.ve.findIndex((q) => !q); e.mano = i >= 0 && e.A - t > 2.2 ? VENTANAS[i] : null; if (i >= 0 && e.A - t > 8) cierra(i); return i < 0 && e.A - Math.max(...s.ve) > 0.7; }); e.al = {}; e.mano = null; await f;
    e.marca('viene'); e.son.golpe(); e.camara(1440, 720, 1.4, 1.6); await e.hasta(() => s.lx <= 0); for (let i = 0; i < 3; i++) { s.toc = e.A; e.son.toc(); await e.espera(0.32); } await e.di(25);
    e.camara(1080, 740, 1.9, 1); await e.di(26); e.camara(1500, 640, 1.6, 1.1); await e.di(27); e.marca('coge'); e.camara(1560, 720, 1.45, 1); await infla(e, 4, [1570, 730]);
    e.marca('sopla'); s.aire = 0; soplido(e, 1.8); e.tiembla(0.6); e.camara(1150, 660, 1.05, 0.8); const g = e.di(28); await e.espera(2.3); s.otra = e.A; soplido(e, 2.6); e.tiembla(0.9); await g;
    e.marca('cae'); e.son.golpe(); e.son.bocado(); for (let i = 0; i < 7; i++) setTimeout(() => e.son.clonc(), 120 + i * 130); e.tiembla(1.3); await e.di(29); e.marca('huyen'); e.camara(620, 800, 1.3, 1.2); await e.hasta(() => s.px < -820);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, so = e.de('sopla'), ca = e.de('cae'), co = e.k('coge', 0, 0.3), ks = e.k('sopla', 0, 0.2), r1 = so > 0 ? su(0, 0.3, so) * (1 - su(1.5, 1.9, so)) : 0, r2 = s.otra ? su(0, 0.3, A - s.otra) * (1 - (ca > 0 ? su(0.4, 1, ca) : 0)) : 0, tira = Math.max(r1, r2), v = 1.3 + 3 * tira, tz = tira * (6 + 6 * r2);
    e.pinta(ca >= 0 ? 'M-bosque-fondo' : 'M-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, v) });
    if (ca < 0) {
      if (tz > 0.1) { e.pinta('M-bosque-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, v) }); [1, 2, 3, 4, 5].forEach((i) => e.pinta(`M-t${i}`, { x: tz * S(A * 43 + i), y: tz * 0.6 * S(A * 51 + i * 2) })); } // tiembla
      const dx = tz * S(A * 43), al = 1; e.pinta('M-ventIzq', { x: dx, al, j: [[866, 780, 12, 0, 0, 0, 0, 4 * e.boca('Pequeño')], [866, 740, 40, 0.03 * S(A * 6), 866, 800]] }); e.pinta('M-ventDer', { x: dx, al, j: [[1258, 782, 12, 0, 0, 0, 0, 4 * e.boca('Mediano')], [1255, 740, 45, 0.03 * S(A * 6 + 2), 1255, 810]] });
      const hm = e.boca('Mediano'); ['Izq', 'Der'].forEach((l, i) => { if (s.ve[i]) e.pinta(`M-cierra${l}`, { x: dx + (i ? 5 * hm * S(A * 40) : 0), al: su(0.12, 0.3, A - s.ve[i]) }); else if (A > 0.8) e.veladura({ luces: [[...VENTANAS[i], 90, 0.14 + 0.08 * S(A * 5 + i), [1, 0.8, 0.35]]] }); });
    } else CAE.forEach(([x, y, g], i) => { const k = lim((ca - (i > 2 ? 0 : 0.16)) / 0.75), q = k * k; if (k < 1) e.pinta(`M-t${i + 1}`, { px: TRONCOS[i][0] + 80, py: i > 2 ? 620 : 960, x: x * q, y: y * q * (i > 2 ? 1 : 0.35), rot: g * q, alto: i > 2 ? 1 : 1 - 0.75 * q, al: 1 - su(0.75, 1, k) }); });
    if (ca >= 0 && ca < 1.4 && Math.random() < dt * 90) e.nace({ x: 700 + Math.random() * 1000, y: 700 + Math.random() * 330, vx: Math.random() * 300 - 150, vy: -90 - Math.random() * 90, vida: 1.4, tam: 90 + Math.random() * 70, crece: 1.4, tipo: 0, suma: 0, color: [0.82, 0.74, 0.6], fuerza: 0.55 });
    if (ca >= 0 && ca < 0.5) e.chispas(900 + Math.random() * 600, 700, 1, { v: 600, tipo: 2, color: [0.6, 0.4, 0.2], tam: 46, suma: 0, g: 900, vida: 1.2 });
    if (e.de('huyen') >= 0) { s.px -= 430 * dt; const g = A * 11, a = su(0, 0.25, e.de('huyen')); pisa(e, 'pp', g); sombra(e, 580 + s.px, 1020, 130, 0.5); fig(e, 'M-medD', null, { x: s.px, y: -Math.abs(S(g)) * 28, rot: 0.05 * S(g), al: a }); sombra(e, 320 + s.px, 1000, 120, 0.5); fig(e, 'M-peqD', null, { x: s.px, y: -Math.abs(S(g + 1)) * 28, rot: 0.05 * S(g + 1), al: a }); }
    e.pinta('M-tronco');
    s.ai = mez(s.ai, s.aire / 4, 1 - Math.exp(-9 * dt)); const pega = A - (s.toc ?? -9) < 0.16 ? 1 : 0;
    if (e.de('viene') >= 0 && co < 1) llega(e, 'P-loboA', 330, { al: 1 - su(0.5, 1, co), x: 105 - 8 * pega });
    if (co > 0 && ks < 1) { sombra(e, 1680, 1060, 210, 0.7); fig(e, 'M-loboC', null, { al: su(0, 0.5, co) * (1 - su(0.5, 1, ks)), aire: s.ai, cabeza: -0.12 * s.ai, alto: 1 + 0.03 * s.ai }); }
    if (ks > 0) { sombra(e, 1710, 1005, 230, 0.8); fig(e, 'M-loboD', null, { al: su(0, 0.5, ks), x: -10 * tira + 5 * S(A * 38) * tira, rot: -0.025 * tira }); if (tira > 0.3 && ca < 0.4) rafaga(e, 1350, 500, { lleva: [0.45, 0.5, 0.2] }); }
    hojas(e, 1.4 * v); e.velo = { osc: 0.62, niebla: 0.3, luces: [[1000, 420, 520, 0.16, [1, 0.5, 0.2]], [862, 742, 80, ca < 0 && !s.ve[0] ? 0.12 : 0, [1, 0.8, 0.4]]] };
  },
};

// ---------------------------------------------------------------- 7. ¡Corred, cerditos!
const CAMINO = [[-260, 1262, 1.05], [440, 1215, 1], [860, 1150, 0.84], [1180, 1055, 0.68], [1380, 970, 0.57], [1405, 895, 0.48], [1260, 832, 0.41], [1062, 790, 0.35], [1080, 748, 0.3], [1210, 706, 0.26], [1400, 660, 0.22], [1580, 626, 0.19], [1678, 610, 0.17]];
const PASOS = [0]; for (let i = 1; i < CAMINO.length; i++) PASOS.push(PASOS[i - 1] + Math.hypot(CAMINO[i][0] - CAMINO[i - 1][0], CAMINO[i][1] - CAMINO[i - 1][1]) / ((CAMINO[i][2] + CAMINO[i - 1][2]) / 2));
const TOTAL = PASOS.at(-1), donde = (u) => { let i = 0; while (i < PASOS.length - 2 && u > PASOS[i + 1]) i++; const k = lim((u - PASOS[i]) / (PASOS[i + 1] - PASOS[i])); return CAMINO[i].map((v, j) => mez(v, CAMINO[i + 1][j], k)); };
/** Hasta dónde del camino apunta el dedo: el sitio más cercano, sin volver atrás. */
const apunta = (x, y, u) => { let mejor = u, d = 1e9; for (let q = u; q <= Math.min(TOTAL, u + 1300); q += 12) { const [a, b] = donde(q), z = Math.hypot(a - x, (b - y) * 0.8); if (z < d) { d = z; mejor = q; } } return mejor; };
export const huida = {
  imgs: ['H-fondo', 'H-peq', 'H-med', 'H-lobo', 'H-may', 'H-puerta'],
  camara: [560, 860, 1.4],
  prepara(e) { e.est = { u: 60, meta: 0, vel: 0, paso: 0, lu: -900 }; e.son.cama('viento', 0.08); },
  async guion(e) {
    const s = e.est; s.meta = PASOS[1]; const f = e.di(30); e.sigue = () => { const [x, y, k] = donde(s.u - 60), z = Math.min(3.4, 1.35 * k ** -0.52); return [x + 60 * k, y - 250 * k, z]; };
    let quieta = e.A, dentro = false; const lleva = (x, y) => { quieta = e.A; const [a, b, k] = donde(s.u); s.meta = Math.max(s.meta, Math.abs(x - a) < 210 * k && Math.abs(y - b + 200 * k) < 260 * k ? Math.min(TOTAL, s.u + 110) : apunta(x, y, s.u)); };
    e.al = { baja: (x, y) => { dentro = true; lleva(x, y); }, mueve: (x, y) => { if (dentro) lleva(x, y); }, sube: () => { dentro = false; s.meta = Math.min(s.meta, s.u + 260); } };
    const frases = (async () => { await f; await e.hasta(() => s.u > PASOS[4]); s.asusta = e.A; await e.di(31); })();
    await e.hasta(() => { if (e.dedo && dentro) lleva(...e.mundo(e.dedo)); const solo = e.A - quieta, [x, y, k] = donde(s.u), [x2, y2] = donde(Math.min(TOTAL, s.u + 420)); e.mano = solo > 2 && s.vel < 30 && !e.habla('Narradora') ? [x, y - 60 * k, x2, y2 - 30 * k] : null; if (solo > 11) { s.meta = Math.min(TOTAL, s.u + 420); quieta = e.A - 5; } return s.u >= TOTAL - 4; });
    e.al = {}; e.mano = null; e.camara(1600, 560, 3, 1.4); await frases; await e.di(32); e.marca('cierra'); e.son.toc(); e.son.golpe(); e.tiembla(0.5); await e.di(33); s.fuera = e.A; e.camara(1300, 700, 1.7, 2); await e.espera(1.6);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, ci = e.k('cierra', 0, 0.12);
    e.pinta('H-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, 1.4) });
    s.vel = mez(s.vel, s.u < s.meta - 3 ? 400 : 0, 1 - Math.exp(-dt * 7)); s.u = Math.min(s.u + s.vel * dt, Math.max(s.meta, s.u)); const m = lim(s.vel / 260); s.paso += dt * (2 + 9.5 * m); if (m > 0.3) pisa(e, 'pp', s.paso);
    const pone = (id, q, u, k0, fase, al = 1) => { const [x, y, k] = donde(u), [x1] = donde(u - 14), [x2] = donde(u + 14), g = s.paso + fase, [px, py] = F[id].p, k1 = k * k0; sombra(e, x, y, 130 * k1, 0.65 * al); fig(e, id, q, { al, x: x - px, y: y - py - Math.abs(S(g)) * 34 * k1 * (0.15 + 0.85 * m), esc: k1, rot: 0.05 * S(g) * m, espejo: x2 < x1 }); };
    // el mayor abre la puerta
    const ab = su(PASOS[9], PASOS[9] + 80, s.u); if (ab > 0 && ci < 1) { const k = 0.78; e.pinta('H-may', { px: 1520, py: 638, x: 1674 - 1520, y: 606 - 638, esc: k, al: ab, j: [[1525, 552, 24, 0.04 * S(A * 3), 1525, 575], [1528, 562, 8, 0, 0, 0, 0, 2.5 * e.boca('Mayor')], [1486, 548, 18, 0.3 * S(A * 7), 1500, 566]] }); }
    const entra = (u) => 1 - su(TOTAL - 50, TOTAL - 5, u);
    pone('H-peq', 'Pequeño', Math.max(-1, s.u - 190), 1, 1, s.u >= TOTAL - 5 ? 1 - su(0, 0.6, A - (s.fin ??= A)) : 1); pone('H-med', 'Mediano', s.u, 1, 0, entra(s.u));
    if (ci > 0) e.pinta('H-puerta', { al: ci });
    // el lobo corre detrás; nunca los alcanza, y se queda fuera
    const tope = Math.max(-200, Math.min(TOTAL - 1000, s.u - (m > 0.3 ? 1060 : 900))); s.lu = mez(s.lu, tope, 1 - Math.exp(-dt * 1.6)); if (s.lu > -190) { const [x, y, k] = donde(Math.max(0, s.lu)), [x1] = donde(s.lu - 14), [x2] = donde(s.lu + 14), g = A * 9, [px, py] = F['H-lobo'].p; sombra(e, x, y, 330 * k, 0.7); fig(e, 'H-lobo', null, { x: x - px - (s.lu < 0 ? -s.lu : 0), y: y - py - Math.abs(S(g)) * 36 * k, esc: k * 0.95, rot: 0.05 * S(g), espejo: x2 < x1, j: [[870, 965, 45, 0.08 * S(A * 6), 800, 930]] }); if (Math.floor(A * 0.45) !== s.gr) { s.gr = Math.floor(A * 0.45); if (!e.habla('Pequeño')) e.son.grunye(0.4); } }
    if (Math.random() < dt * 5) e.nace({ x: 200 + Math.random() * 1600, y: 560 + Math.random() * 600, vx: 10, vy: -8, vida: 3, tam: 15, tipo: 0, color: [0.95, 0.85, 0.35], onda: 1 + Math.random() * 6 }); hojas(e, 0.8);
    e.velo = { osc: 0.5, niebla: 0.4, luces: [[1676, 560, 110, 0.4 * (1 - ci), [1, 0.75, 0.3]], [1290, 190, 240, 0.16, [0.7, 0.8, 1]]] };
  },
};

// ---------------------------------------------------------------- 8. La casa que no se cae
export const fuerte = {
  imgs: ['L-fondo', 'L-loboA', 'P-loboD', 'L-loboB', 'L-loboC', 'L-ventA', 'L-ventB'],
  camara: [1300, 700, 1.25],
  prepara(e) { e.est = { ai: 0, aire: 0, rojo: 0 }; e.son.cama('viento', 0.09); },
  async guion(e) {
    const s = e.est; e.son.golpe(); e.camara(1500, 640, 1.55, 3); await e.di(34); e.camara(1500, 700, 1.4, 1.2); const f = e.di(35); await infla(e, 5, [1580, 730], (k) => { s.rojo = k / 5; }); await f;
    e.marca('sopla'); s.aire = 0; e.camara(1250, 660, 1.15, 0.9); s.gol = [e.A, e.A + 1.9, e.A + 3.8]; s.gol.forEach((_, i) => setTimeout(() => { if (e.est === s) { soplido(e, 1.5); e.tiembla(0.35); } }, i * 1900)); await e.di(36); await e.hasta(() => e.de('sopla') > 5.6);
    e.marca('cansado'); e.son.plop(); e.son.brillo(); e.camara(1420, 780, 1.6, 1.2); await e.di(37); e.marca('sube'); for (let i = 0; i < 4; i++) setTimeout(() => e.son.clonc(), i * 170); e.camara(1060, 330, 1.7, 1.6); await e.espera(0.9); await e.di(38); await e.espera(0.3);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, ks = e.k('sopla', 0, 0.2), kc = e.k('cansado', 0, 0.3), ku = e.k('sube', 0, 0.35), r = (s.gol || []).reduce((m, t) => Math.max(m, su(0, 0.25, A - t) * (1 - su(1.2, 1.6, A - t))), 0) * (1 - kc), v = 1.2 + 3 * r;
    e.pinta('L-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, v) }); const rie = 5 * Math.abs(S(A * 8)); e.pinta('L-ventA', { al: 1 - kc, j: [[1163, 760, 50, 0.03 * S(A * 2), 1163, 830]] }); e.pinta('L-ventB', { al: kc, j: [[1163, 750, 60, 0.03 * S(A * 8), 1163, 830, 0, -rie * (1 - ku)]] });
    s.ai = mez(s.ai, s.aire / 5, 1 - Math.exp(-9 * dt));
    if (ks < 1) { sombra(e, 1610, 982, 210, 0.75); fig(e, 'L-loboA', 'Lobo', { al: 1 - su(0.5, 1, ks), aire: s.ai, cabeza: -0.12 * s.ai, alto: 1 + 0.035 * s.ai, x: 4 * S(A * 34) * (s.aire >= 4 ? 1 : 0) }); }
    if (ks > 0 && kc < 1) { sombra(e, 1760, 985, 230, 0.75); fig(e, 'P-loboD', null, { al: su(0, 0.5, ks) * (1 - su(0.5, 1, kc)), x: 130 - 12 * r + 5 * S(A * 38) * r, y: -25, rot: -0.03 * r }); if (r > 0.3) rafaga(e, 1365, 530, { lleva: [0.45, 0.6, 0.2] }); }
    if (kc > 0 && ku < 1) { sombra(e, 1720, 965, 230, 0.8); fig(e, 'L-loboB', 'Lobo', { al: su(0, 0.5, kc) * (1 - ku), y: 3 * S(A * 7), alto: 1 + 0.02 * S(A * 7) }); if (Math.random() < dt * 5) e.nace({ x: 1640, y: 790, vx: -60, vy: -26, vida: 1.1, tam: 34, crece: 1.6, tipo: 0, suma: 0, color: [0.95, 0.97, 1], fuerza: 0.45 }); }
    if (ku > 0) fig(e, 'L-loboC', 'Lobo', { al: ku, y: 70 * (1 - ku) - 6 * Math.abs(S(A * 9)) * (1 - e.k('sube', 0.6, 1)) });
    if (Math.random() < dt * 2) e.nace({ x: 850, y: 170, vx: 8 - 90 * r, vy: -26, vida: 4, tam: 34, crece: 2.4, tipo: 0, suma: 0, color: [0.7, 0.72, 0.78], fuerza: 0.35, onda: 1 + Math.random() * 2 }); hojas(e, 1.2 * v);
    const cara = kc > 0 ? [1700, 760] : ks > 0 ? [1480, 480] : [1650, 520]; e.velo = { osc: 0.72, niebla: 0.25, luces: [[1150, 750, 130, 0.26, [1, 0.72, 0.3]], [...cara, 170, 0.3 * Math.max(s.rojo, kc) * (1 - ku), [1, 0.1, 0.03]], [1540, 620, 420, 0.1 * (1 - ku), [0.5, 0.65, 1]], [1050, 280, 330, 0.16 * ku, [0.5, 0.65, 1]]] };
  },
};

// ---------------------------------------------------------------- 9. La sopa
const VERDURAS = [{ id: 'o-zanahoria', x: 1180, y: 1165, w: 210 }, { id: 'o-patata', x: 1420, y: 1215, w: 130 }, { id: 'o-calabaza', x: 1660, y: 1180, w: 190 }], OLLA = [1452, 815];
export const sopa = {
  imgs: ['I-fondo', 'I-peqA', 'I-medA', 'I-mayA', 'I-mesaB', 'I-mesaC', 'I-patas', 'I-loboC', 'I-loboD', 'I-olla', 'o-zanahoria', 'o-patata', 'o-calabaza'],
  camara: [900, 700, 1.15],
  prepara(e) { e.est = { ve: enSuelo(VERDURAS), rx: 520 }; e.son.cama('fuego', 0.06); },
  async guion(e) {
    const s = e.est; for (let i = 0; i < 3; i++) setTimeout(() => e.son.paso(), 300 + i * 260); e.camara(580, 780, 1.6, 2.4); await e.di(39); e.camara(860, 740, 1.55, 1.4); await e.di(40);
    e.arriba(true); e.marca('coge'); e.camara(1330, 860, 1.45, 1.5); const f = e.di(41); await reparte(e, s.ve, { a: () => OLLA, cerca: 260, radio: 130 }); await f; e.arriba(false); e.son.brillo();
    e.marca('baja'); e.camara(1360, 420, 1.5, 1.8); const g = setInterval(() => { if (e.de('cae') < 0) e.son.chasca(); }, 300); await e.di(42); await e.espera(0.3); clearInterval(g);
    e.marca('cae'); e.camara(1380, 760, 1.5, 0.45); await e.espera(0.3); e.marca('chof'); e.son.plop(); e.son.bocado(); e.tiembla(1); e.chispas(...OLLA, 46, { v: 760, tipo: 0, color: [0.92, 0.7, 0.3], suma: 0, tam: 40, g: 1100 }); await e.di(43); await e.di(44);
    e.marca('sale'); e.son.aleteo(); e.camara(800, 760, 1.12, 1.2); await e.di(45); await e.hasta(() => s.rx < -1500); e.camara(420, 760, 1.6, 1.2); await e.espera(1.6);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, me = e.k('baja', 0.2, 0.7), ch = e.k('chof', 0, 0.15), sa = e.k('sale', 0, 0.15), f = 0.8 + 0.2 * S(A * 11) * S(A * 7.3), hay = s.ve.filter((c) => c.en === 'dentro'), ult = hay.length ? A - Math.max(...hay.map((c) => c.t)) : 9;
    e.pinta('I-fondo', { caja: TODO }); e.veladura({ luces: [[1450, 1045, 240, 0.42 * f, [1, 0.5, 0.14]], [1450, 900, 520, 0.1 * f, [1, 0.6, 0.25]]] });
    if (me > 0) { const b = ch * (1 - sa), y = -Math.abs(S(A * 9)) * 8 * Math.max(b, sa); e.pinta('I-mesaB', { al: me * (1 - ch) }); e.pinta('I-mesaC', { al: ch, j: [[180, 700, 90, 0.03 * S(A * 7), 180, 800, 0, y], [350, 690, 90, 0.03 * S(A * 7 + 1), 350, 800, 0, y], [540, 660, 90, 0.03 * S(A * 7 + 2), 540, 800, 0, y]] }); }
    if (me < 1) { const al = 1 - me, t = 3 * S(A * 27) * (e.de('coge') < 0 ? 1 : 0.3); sombra(e, 360, 1205, 140, 0.6 * al); sombra(e, 600, 1172, 140, 0.6 * al); sombra(e, 900, 1190, 190, 0.6 * al); fig(e, 'I-peqA', 'Pequeño', { al, x: t }); fig(e, 'I-medA', 'Mediano', { al, x: t }); fig(e, 'I-mayA', 'Mayor', { al }); }
    // el lobo baja por la chimenea, y ¡chof!
    if (e.de('baja') >= 0 && ch < 1) { const k = e.k('baja', 0.8, 4.6), c = e.k('cae', 0, 0.28); e.pinta('I-patas', { y: -390 * (1 - k) + 6 * S(A * 5) + 330 * c * c, px: 1450, py: 0, rot: 0.02 * S(A * 3), al: 1 - su(0.35, 0.9, c), j: [[1350, 330, 90, 0.2 * S(A * 4), 1420, 210], [1540, 340, 70, 0.12 * S(A * 5), 1520, 230]] }); }
    if (ch > 0 && sa < 1) { const d = e.de('chof'), b = Math.exp(-4 * d) * S(d * 20); fig(e, 'I-loboC', 'Lobo', { al: ch * (1 - sa), y: -50 * b + 4 * S(A * 8), alto: 1 + 0.06 * b }); }
    if (hay.length && ult < 0.5) e.pinta('I-olla', { px: 1452, py: 1060, alto: 1 - 0.05 * S(ult * 12.5), al: ch > 0 ? 0 : 1 });
    if (sa > 0) { s.rx -= 620 * dt; const g = A * 12; pisa(e, 'pl', g); const x = s.rx; sombra(e, 860 + x, 1228, 210, 0.7); fig(e, 'I-loboD', null, { x, y: -Math.abs(S(g)) * 60, rot: 0.06 * S(g), al: sa }); if (Math.random() < dt * 24) e.nace({ x: 1160 + x, y: 830, vx: 60, vy: -60, vida: 1.3, tam: 38, crece: 2, tipo: 0, suma: 0, color: [0.8, 0.8, 0.82], fuerza: 0.5 }); if (Math.random() < dt * 20) e.nace({ x: 860 + x, y: 1000, vx: 100, vy: -120, g: 900, vida: 0.8, tam: 20, tipo: 0, suma: 0, color: [0.9, 0.68, 0.3] }); }
    vuelan(e, s.ve, () => { e.son.plop(); e.chispas(...OLLA, 20, { v: 420, tipo: 0, color: [0.92, 0.7, 0.3], suma: 0, tam: 26, g: 900 }); }, 260); sueltos(e, s.ve, 'coge', () => 0.62);
    if (Math.random() < dt * 5) e.nace({ x: 1360 + Math.random() * 190, y: 800, vx: 0, vy: -60, vida: 2.4, tam: 50, crece: 1.8, tipo: 0, suma: 0, color: [0.95, 0.93, 0.9], fuerza: 0.22, onda: 1 + Math.random() * 4 }); if (Math.random() < dt * 5) e.nace({ x: 1330 + Math.random() * 240, y: 1070, vx: 4, vy: -90, vida: 1.3, tam: 12, tipo: 0, color: [1, 0.55, 0.15], onda: 1 + Math.random() * 6 });
    if (Math.random() < dt * 1.6) e.son.chasca(); e.velo = { osc: 0.26, luces: [[1450, 980, 420, 0.1 * f, [1, 0.55, 0.2]]] };
  },
};

// ---------------------------------------------------------------- 10. La fiesta
const FAROLES = [['rojo', 442, 366, [1, 0.35, 0.25]], ['amarillo', 715, 425, [1, 0.85, 0.35]], ['verde', 1032, 440, [0.5, 1, 0.45]], ['azul', 1332, 412, [0.4, 0.7, 1]], ['rosa', 1630, 350, [1, 0.5, 0.85]]];
const NOTAS = [523, 587, 659, 784, 1046];
export const fiesta = {
  imgs: ['F-fondo', 'F-peqA', 'F-medA', 'F-mayA', 'F-mamaA', 'F-tresC', 'F-mamaC', ...FAROLES.map((f) => `F-${f[0]}`)],
  camara: [700, 800, 1.5],
  prepara(e) { e.est = { fa: FAROLES.map(() => 0), mx: 900 }; e.son.cama('viento', 0.03); },
  async guion(e) {
    const s = e.est; e.camara(620, 820, 1.75, 2.4); await e.di(46); await e.di(47); e.camara(1030, 540, 1.12, 1.6); const f = e.di(48); let t = e.A;
    const enciende = (i) => { if (s.fa[i]) return; const q = s.fa.filter(Boolean).length; s.fa[i] = t = e.A; e.son.tono(NOTAS[q], NOTAS[q] * 1.003, 0.6, 0.2, { tipo: 'triangle' }); e.son.coge(); e.chispas(FAROLES[i][1], FAROLES[i][2], 18, { v: 340, color: FAROLES[i][3] }); };
    e.al = { baja: (x, y) => { const c = FAROLES.map(([, a, b], i) => [Math.hypot(a - x, b - y), i]).sort((p, q) => p[0] - q[0])[0]; if (c[0] < 135) enciende(c[1]); } };
    await e.hasta(() => { const i = s.fa.findIndex((q) => !q); e.mano = i >= 0 && e.A - t > 2.6 && !e.habla('Narradora') ? FAROLES[i].slice(1, 3) : null; if (i >= 0 && e.A - t > 9) enciende(i); return i < 0 && e.A - Math.max(...s.fa) > 0.6; }); e.al = {}; e.mano = null; await f;
    e.son.brillo(); e.marca('baile'); s.son = 0; e.camara(850, 780, 1.35, 2); e.al.baja = (x, y) => { e.chispas(x, y, 12, { v: 300 }); e.son.brillo(); }; await e.di(49); await e.hasta(() => s.mx <= 0); await e.espera(3); e.marca('abrazo'); e.camara(900, 800, 1.7, 2.4); await e.espera(0.6); await e.di(50); e.camara(1000, 666, 1, 4);
    for (let i = 0; i < 6; i++) { const c = FAROLES[i % 5]; e.chispas(250 + 300 * i, 200 + 60 * (i % 2), 22, { v: 520, vida: 1.7, color: c[3] }); e.son.brillo(); await e.espera(0.45); } await e.espera(1);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, ba = e.de('baile') >= 0 ? 1 : 0, ab = e.k('abrazo', 0, 0.4), al = 1 - ab, viva = s.fa.filter(Boolean).length / 5;
    e.pinta('F-fondo', { caja: TODO, j: VIENTO_ARBOLES(A) }); FAROLES.forEach(([id, x, y], i) => { if (s.fa[i]) e.pinta(`F-${id}`, { al: su(0, 0.3, A - s.fa[i]) * (0.93 + 0.07 * S(A * 3 + i)), px: x, py: y - 70, bri: 0.1 * Math.exp(-3 * (A - s.fa[i])) }); });
    if (ba && !ab) { const q = Math.floor(A * 3.4); if (q !== s.so) { s.so = q; e.son.tono(NOTAS[[0, 2, 3, 2, 4, 3, 2, 1][q % 8]] / 2, NOTAS[[0, 2, 3, 2, 4, 3, 2, 1][q % 8]] / 2, 0.24, 0.07, { tipo: 'triangle' }); } }
    const g = A * (ba ? 5.3 : 2.4), b = (f) => ({ y: -Math.abs(S(g + f)) * (4 + 12 * viva + 14 * ba), rot: 0.045 * S(g + f) * (0.2 + 0.8 * ba), al });
    const una = (id, q, f, w, x = 0) => { sombra(e, F[id].p[0] + x, F[id].p[1], w, 0.65 * al); fig(e, id, q, { ...b(f), x }); };
    if (ab < 1) { if (ba) { if (s.mx > 0) s.mx = Math.max(0, s.mx - 330 * dt); una('F-mamaA', 'Mamá', 2.2, 150, s.mx); } una('F-mayA', 'Mayor', 1.1, 120); una('F-medA', 'Mediano', 0.5, 110); una('F-peqA', 'Pequeño', 0, 100); }
    if (ab > 0) { sombra(e, 820, 1080, 230, 0.65 * ab); fig(e, 'F-tresC', null, { al: ab, rot: 0.012 * S(A * 1.6) }); sombra(e, 1130, 1068, 140, 0.65 * ab); fig(e, 'F-mamaC', null, { al: ab, rot: 0.012 * S(A * 1.5 + 1) }); if (Math.random() < dt * 4) e.nace({ x: 650 + Math.random() * 600, y: 700, vy: -60, vida: 2.4, tam: 34, tipo: 1, color: [1, 0.6, 0.7], onda: 1 + Math.random() * 6 }); }
    if (Math.random() < dt * 4) e.nace({ x: 100 + Math.random() * 1800, y: 560 + Math.random() * 600, vx: 10, vy: -8, vida: 3, tam: 14, tipo: 0, color: [0.95, 0.85, 0.35], onda: 1 + Math.random() * 6 });
    const l = FAROLES.map(([, x, y, c], i) => [x, y, 240, s.fa[i] ? 0.2 * su(0, 0.4, A - s.fa[i]) : 0, c]); l[1][4] = [1, 0.75, 0.35]; e.velo = { osc: 0.42 - 0.26 * viva, luces: [l[0], l[1], l[3], l[4]] };
  },
};
export const ESCENAS = [[adios, n(1, 5)], [paja, n(6, 8)], [madera, n(9, 11)], [ladrillos, [...n(12, 16), ...n(51, 58)]], [soplo, n(17, 23)], [cataplum, n(24, 29)], [huida, n(30, 33)], [fuerte, n(34, 38)], [sopa, n(39, 45)], [fiesta, n(46, 50)]];
