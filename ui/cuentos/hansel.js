// Hansel y Gretel (guion en docs/disenos/hansel-y-gretel.md). Aquí, las escenas 1 a 5 (la 4, en laberinto.js); de la 6 a la 10, hansel-casa.js; de la 11 a la 15, hansel-fuga.js.
// Láminas de 2370 × 1333 (el laberinto, 3110). Los niños se pintan siempre con `nino`: `alto` = lo que miden de pie en ese sitio.
import { su, mez, lim } from './motor.js';
import { hojarasca, buho, rana, luciernagas, petalos, tilin, humo, seta, conPajaros, sombra, cosa, medida, anda, crearCamino, pisa, reparte, enSuelo, vuelan, sueltos, n } from './figuras.js';
import { crearLaberinto } from './laberinto.js';
import { crearCasa } from './hansel-casa.js';
import { crearFuga } from './hansel-fuga.js';
const S = Math.sin, azar = Math.random, LARGA = 2370;

// Lo que mide de pie quien está en cada hoja (así un gesto agachado guarda su proporción) y dónde tiene la boca (de 0 a 1 en su dibujo)
const DE_PIE = { g: 511, h: 506, d: 595, p: 674, m: 661, a: 746, b: 650, t: 797, s: 698, k: 420, i: 655, v: 600, r: 320, j: 553 };
const BOCA = { 'g-senala': [0.43, 0.22], 'g-farol': [0.42, 0.21], 'g-nose': [0.54, 0.215], 'h-brazos': [0.53, 0.3], 'h-punos': [0.49, 0.29], 'h-suelta': [0.78, 0.29], 'm-cesta': [0.5, 0.18], 'p-lena': [0.61, 0.155], 'p-abre': [0.47, 0.25], 'm-abre': [0.48, 0.235],
  'a-frente': [0.5, 0.255], 'a-lado': [0.595, 0.267], 'a-tortitas': [0.5, 0.273], 't-4': [0.425, 0.165], 't-5': [0.5, 0.195], 't-6': [0.475, 0.205], 'b-rie': [0.46, 0.18], 'b-agarra': [0.56, 0.225], 'b-manda': [0.53, 0.23], 'b-picor': [0.745, 0.23], 'b-estornuda': [0.715, 0.28], 'b-ciega': [0.57, 0.24], 'b-asoma': [0.77, 0.37], 'b-cae': [0.776, 0.29], 'k-enfada': [0.53, 0.51], 'k-puno': [0.53, 0.44], 'k-patada': [0.48, 0.46] };
const DOS = { 'd-mano': { Gretel: [0.3, 0.29], Hansel: [0.8, 0.28] }, 'd-miedo': { Gretel: [0.39, 0.3], Hansel: [0.8, 0.28] } };
/** Alguien quieto, con los pies en (x, y): respira, mueve la cabeza y abre la boca si habla `quien` (en los dibujos de los dos, cada uno la suya). */
function nino(e, id, x, y, alto, { quien, espejo = false, sin = false, j = [], ...o } = {}) {
  const [, , w0, h0] = medida(e, id), k = alto / DE_PIE[id[0]], w = w0 * k, h = h0 * k, { A } = e, f = x * 0.01, m = espejo ? -1 : 1, X = (u) => x + m * (u - 0.5) * w, Y = (v) => y - h * (1 - v);
  if (!sin) sombra(e, x, y - 2, w * 0.42, 0.62 * (o.al ?? 1));
  const bocas = DOS[id] ? Object.entries(DOS[id]) : BOCA[id] && quien ? [[quien, BOCA[id]]] : [], habla = bocas.some(([q]) => e.habla(q)) ? 1 : 0;
  e.pinta(id, { caja: [x - m * w / 2, y - h, x + m * w / 2, y], px: x, py: y, alto: 1 + 0.006 * S(A * 1.8 + f), ...o,
    j: [[X(0.5), Y(0.18), h * 0.26, (0.02 * S(A * 1.1 + f) + 0.03 * habla * S(A * 4.6)) * m, X(0.5), Y(0.36)], [X(0.2), Y(0.62), h * 0.2, 0.03 * S(A * 1.5 + f), X(0.4), Y(0.42)], ...bocas.map(([q, [u, v]]) => [X(u), Y(v), h * 0.05, 0, 0, 0, 0, h * 0.02 * e.boca(q)]), ...j].slice(0, 8) });
}
/** Andando o corriendo por un camino. De lado o alejándose según hacia dónde va: `dx`, `dy` es la dirección. */
function camina(e, q, u, x, y, alto, dx, dy, { corre = false, ...o } = {}) {
  const lejos = dy < -Math.abs(dx) * 0.42, id = `${q}-${corre && !lejos ? 'corre' : lejos ? 'lejos' : 'anda'}`, esc = alto / 545;
  sombra(e, x, y - 2, alto * 0.2, 0.6 * (o.al ?? 1)); anda(e, id, u, x, y, esc, { ciclo: corre && !lejos ? 620 : 330, espejo: dx < 0, ...o });
}
/** Un pájaro volando o posado: (x, y) = su centro. */
const ave = (e, id, x, y, w, { espejo = false, ...o } = {}) => { const [, , a, b] = medida(e, id), h = w * b / a, m = espejo ? -1 : 1; e.pinta(id, { caja: [x - m * w / 2, y - h / 2, x + m * w / 2, y + h / 2], px: x, py: y, ...o }); };
/** Los dos hermanos por un camino: ella delante y él unos pasos por detrás. */
function pareja(e, C, u, mueve, o = {}) {
  const paso = (v, q) => { const w = Math.max(0, v), [x, y, k] = C.donde(w), [x2, y2] = C.donde(Math.min(C.total, w + 14)), [x1, y1] = C.donde(Math.max(0, w - 14)); return { q, x: x - Math.max(0, -v) * k, y, k, dx: v < 0 ? 1 : x2 - x1, dy: v < 0 ? 0 : y2 - y1 }; };
  const l = [paso(u, 'g'), paso(u - 175, 'h')].sort((a, b) => a.y - b.y);
  for (const p of l) { const v = p.q === 'g' ? u : u - 175; if (mueve) camina(e, p.q, v * p.k, p.x, p.y, 545 * p.k, p.dx, p.dy, o); else quieto(e, p, o); }
  return l;
}
/** Parado en mitad de un camino: el paso con los pies juntos, mirando hacia donde iba. */
function quieto(e, { q, x, y, k, dx, dy }, o = {}) { const lejos = dy < -Math.abs(dx) * 0.42; sombra(e, x, y - 2, 109 * k, 0.6); anda(e, `${q}-${lejos ? 'lejos' : 'anda'}`, 330 * k * (2.5 / 6), x, y, k, { ciclo: 330, pies: 0, onda: 0.02, espejo: dx < 0, al: o.al ?? 1 }); }
/** Una raya de luz entre dos sitios. */
const raya = (e, a, b, ancho, al) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; e.pinta('o-luz', { caja: [x - d / 2, y - ancho / 2, x + d / 2, y + ancho / 2], px: x, py: y, rot: Math.atan2(b[1] - a[1], b[0] - a[0]), al }); };
const niebla = (e, x, y, r, al, color = [0.86, 0.9, 0.95]) => e.nace({ x, y, vx: 26 + azar() * 30, vy: -4, vida: 5, tam: r, crece: 0.5, tipo: 0, suma: 0, color, fuerza: al, onda: 1 + azar() * 6 });

// ---------------------------------------------------------------- 1. La leña
const LENA = enSuelo([{ id: 'o-tronco', x: 1300, y: 1062, w: 150, rot: 0.1 }, { id: 'o-tronco', x: 1425, y: 1132, w: 165, rot: -0.12 }, { id: 'o-tronco', x: 1455, y: 1236, w: 180, rot: -0.05 }, { id: 'o-tronco', x: 1660, y: 1290, w: 185, rot: 0.04 }, { id: 'o-tronco', x: 1330, y: 1190, w: 170, rot: 0.08 }]);
const MONTON = [[12, -303], [66, -280], [120, -257], [39, -352], [93, -329]]; // dónde queda cada tronco: tres abajo, a lo largo de las tablas, y dos encima
const TRINEO = [1740, 1270, 560];
const GUIJAS = [[850, 1078], [938, 1064], [1026, 1074], [1112, 1092], [898, 1132], [984, 1136], [1072, 1146], [1006, 1202], [1092, 1208], [1168, 1168]];
const lena = {
  ancho: LARGA, imgs: ['f-cab', 'f-dia', 'o-trineo', 'o-tronco', 'p-abre', 'o-piedra1', 'o-piedra2', 'o-barro', 'p-lena', 'm-cesta', 'g-anda', 'h-anda', 'g-senala', 'h-punos', 'h-agacha', 'h-suelta', 'd-salta'],
  camara: [1100, 640, 1],
  prepara(e) {
    e.est = { u: 0, to: LENA.map((c) => ({ ...c })), pi: GUIJAS.map(([x, y], i) => ({ x, y, i, s: 0, en: 'suelo' })), pan: 0, bol: 0 }; e.son.cama('arroyo', 0.06);
    e.sor = [humo(e, 1950, 250, 130), conPajaros(e, 260, 170, 210), hojarasca(e, 930, 170, 170), petalos(e, 1900, 1240, 110, [1, 0.8, 0.3]), tilin(e, 1780, 670, 90), petalos(e, 1420, 620, 90, [1, 0.6, 0.7]), rana(e, 380, 1130, 110)];
  },
  async guion(e) {
    const s = e.est; e.camara(1340, 800, 1.18, 6); await e.di(1); await e.di(2);
    // se van todos al bosque
    e.marca('sale'); e.son.brinca(); e.camara(1560, 860, 1.24, 2.4); await e.espera(2); e.marca('bosque'); e.camara(1300, 760, 1.12, 0.01); await e.espera(0.05); e.camara(1500, 900, 1.2, 3.4); e.sor = [seta(e, 2040, 1200, 110), seta(e, 415, 975, 100), hojarasca(e, 300, 130, 200), hojarasca(e, 2150, 160, 190), petalos(e, 700, 880, 100, [1, 0.95, 0.7])]; e.son.pio(1); await e.espera(1.2); await e.di(96);
    // la leña, al trineo
    e.marca('lena'); e.son.coge(); e.camara(1540, 1010, 1.38, 1.8); await e.espera(0.5);
    await reparte(e, s.to, { a: (c) => { const q = MONTON[c.n ?? 2]; return [TRINEO[0] + q[0], TRINEO[1] + q[1]]; }, radio: 125, ayuda: 21 });
    e.son.brillo(); await e.espera(0.5);
    // las piedras del camino
    e.marca('rio'); e.camara(1070, 1060, 1.62, 2.4); await e.espera(1.2); await e.di(3); e.marca('frota'); const dicho = e.di(4);
    let ant = null, t = e.A, cuenta = dicho; const limpia = (p, d) => { if (p.en !== 'suelo') return; const de = p.s; p.s = Math.min(1, p.s + d); if (Math.floor(de * 4) !== Math.floor(p.s * 4)) { e.son.chasca(); e.chispas(p.x, p.y, 5, { tipo: 0, suma: 0, color: [0.4, 0.27, 0.16], v: 170, tam: 13, g: 700 }); } if (p.s >= 1) { p.en = 'limpia'; p.t = e.A; s.pan++; e.son.nota([523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319][s.pan - 1], 0.8); e.chispas(p.x, p.y, 12, { color: [0.9, 0.95, 1], v: 230 }); cuenta = cuenta.then(async () => { p.en = 'vuela'; p.t = e.A; s.bol++; e.son.coge(); await e.di(85 + s.bol); }); } };
    const pasa = (x, y) => { const d = ant ? Math.hypot(x - ant[0], y - ant[1]) : 30; ant = [x, y]; t = e.A; for (const p of s.pi) { const q = Math.hypot(p.x - x, p.y - y); if (q < 62) limpia(p, d / 200); } };
    e.al = { baja: (x, y) => { ant = null; if (s.pi.some((p) => p.en === 'suelo' && Math.hypot(p.x - x, p.y - y) < 80)) { pasa(x, y); return true; } }, mueve: pasa, sube: () => { ant = null; } };
    await e.hasta(() => { const p = s.pi.find((q) => q.en === 'suelo'); e.mano = p && !ant && e.A - t > 4.8 ? [p.x - 34, p.y, p.x + 34, p.y + 6] : null; if (p && !ant && e.A - t > 21.6) { limpia(p, e.dt * 1.4); if (p.s >= 1) t = e.A - 18.24; } return !p; });
    e.al = {}; e.mano = null; await cuenta; e.son.brillo(); e.marca('ya'); e.camara(1240, 1000, 1.5, 1.4); await e.espera(1.6);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, v = S(A * 0.9) + 0.5 * S(A * 2.1), rio = e.k('rio', 0, 1.4);
    const bos = e.de('bosque') >= 0; if (bos) e.pinta('f-dia', { caja: [0, 0, LARGA, 1333], j: [[330, 110, 190, 0.014 * v, 330, 330], [800, 120, 160, 0.014 * S(A * 1.1), 850, 330], [1450, 130, 150, 0.014 * v, 1500, 330], [2150, 120, 190, 0.014 * S(A * 1.2 + 1), 2100, 330], [120, 1180, 140, 0.02 * S(A * 1.3), 60, 1333], [2280, 1050, 140, 0.018 * v, 2280, 1300]] }); else e.pinta('f-cab', { caja: [0, 0, LARGA, 1333], j: [[250, 120, 190, 0.012 * v, 300, 300], [930, 150, 160, 0.012 * S(A * 1.1), 950, 330], [2180, 150, 150, 0.015 * v, 2200, 350], [450, 1010, 130, 0, 0, 0, 5 * S(A * 1.6), 4 * S(A * 2.3)], [800, 1190, 110, 0, 0, 0, 5 * S(A * 2.4), 5 * S(A * 3.1)], [1950, 1220, 130, 0.02 * v, 1950, 1330], [80, 1180, 130, 0.02 * S(A * 1.2), 80, 1333]] });
    if (!bos && azar() < dt * 1.6) e.nace({ x: 1955, y: 255, vx: 14, vy: -36, vida: 5, tam: 36, crece: 2.4, tipo: 0, suma: 0, color: [0.9, 0.9, 0.92], fuerza: 0.25, onda: 1 + azar() * 6 });
    if (!bos && azar() < dt * 5) e.nace({ x: 700 + azar() * 240, y: 1130 + azar() * 90, vx: 20, vy: -30, g: 160, vida: 0.7, tam: 12, tipo: 0, color: [0.85, 0.95, 1], fuerza: 0.7 });
    // papá y mamá, y luego los niños que vienen corriendo de la casa
    nino(e, bos ? 'p-lena' : 'p-abre', bos ? 1560 : 1600, 965, bos ? 360 : 285, { quien: 'Papá' }); nino(e, 'm-cesta', 1385, 985, 350, { quien: 'Mamá' });
    const le = e.k('lena', 0, 0.3);
    // el trineo, con lo que ya lleva
    if (bos) {
    const ca = s.to.filter((c) => c.en === 'dentro'), ult = Math.max(-9, ...ca.map((c) => c.t)), ba = Math.exp(-7 * (A - ult)) * S((A - ult) * 26); sombra(e, TRINEO[0], TRINEO[1] - 10, 220, 0.75); vuelan(e, s.to, () => { e.son.toc(); e.tiembla(0.15); }, 210);
    { const [, , w, h] = medida(e, 'o-trineo'), k = TRINEO[2] / w; e.pinta('o-trineo', { caja: [TRINEO[0] - TRINEO[2] / 2, TRINEO[1] - h * k, TRINEO[0] + TRINEO[2] / 2, TRINEO[1]], px: TRINEO[0], py: TRINEO[1], alto: 1 - 0.03 * ba }); }
    for (const c of [...ca].sort((a, b) => a.n - b.n)) cosa(e, 'o-tronco', c.a[0], c.a[1] + 5 * ba, 172, { rot: 0.06 + 0.012 * S(c.n * 5) });
    }
    // ella y él
    const lle = su(0.5, 4.2, A), gx = mez(1500, 1185, lle), gy = mez(885, 1105, lle), ga = mez(215, 330, lle), anda1 = lle < 1;
    const va = bos ? 0 : e.k('sale', 0, 2.4); if (va > 0) { camina(e, 'g', va * 620, gx + 620 * va, gy + 130 * va, ga * (1 + 0.1 * va), 1, 0.2); camina(e, 'h', va * 620, 1060 + 620 * va, 1120 + 130 * va, 315 * (1 + 0.1 * va), 1, 0.2); pisa(e, 'p', va * 26); } else if (anda1) { camina(e, 'g', lle * 480, gx, gy, ga, -1, 0.2); pisa(e, 'p', lle * 26); } else if (rio < 0.5) nino(e, 'g-senala', gx, gy, ga, { quien: 'Gretel', al: 1 });
    const hl = su(1, 4.8, A); if (va > 0) { /* ya va con su hermana */ } else if (hl < 1) camina(e, 'h', hl * 480, mez(1540, 1060, hl), mez(890, 1120, hl), mez(205, 315, hl), -1, 0.2); else if (rio < 0.5) nino(e, 'h-punos', 1060, 1120, 315, { quien: 'Hansel' });
    if (rio >= 0.5) { // junto al arroyo: él agachado, de cara a las piedras; ella a su lado
      const q = su(0.5, 0.8, rio), ya = e.k('ya', 0, 0.3), sal = Math.abs(S(A * 7)) * 26 * ya;
      nino(e, 'g-senala', 1420, 1165, 400, { quien: 'Gretel', espejo: true, al: q, y: -sal }); if (ya < 0.5) nino(e, 'h-agacha', 1275, 1205, 392, { quien: 'Hansel', espejo: true, al: q, y: -8 * Math.max(0, ...s.pi.map((p) => (p.en === 'dentro' ? Math.exp(-6 * (A - p.t)) : 0))) }); else nino(e, 'h-punos', 1262, 1205, 392, { quien: 'Hansel', y: -sal * 0.8 });
    }
    sueltos(e, s.to, 'lena');
    if (e.de('rio') >= 0) for (const p of s.pi) {
      if (p.en === 'vuela') { const k = lim((A - p.t) / 0.55); p.k = k; if (k >= 1) { p.en = 'dentro'; p.t = A; e.son.plop(); } } if (p.en === 'dentro') continue;
      const k = p.en === 'vuela' ? su(0, 1, p.k) : 0, x = mez(p.x, 1235, k), y = mez(p.y, 1060, k) - 90 * S(k * Math.PI), w = 74 * mez(1, 0.5, k), id = p.i % 2 ? 'o-piedra1' : 'o-piedra2', bri = p.en === 'suelo' ? 0 : 0.08 + 0.08 * S(A * 6 + p.i);
      if (!k) sombra(e, p.x, p.y + 24, 42, 0.7); cosa(e, id, x, y, w, { bri, rot: k * 4 + 0.2 * S(p.i * 3) }); if (p.s < 1) cosa(e, 'o-barro', x, y, w * 1.04, { al: 1 - p.s ** 1.5, rot: 0.2 * S(p.i * 3), bri: rio > 0.9 ? 0.05 * (1 + S(A * 4 + p.i)) : 0 });
    }
    e.velo = { osc: 0.05, fin: bos ? 1 - su(0.15, 1, e.de('bosque')) : su(1.3, 2, e.de('sale')), rayo: bos ? [1500, -120, -0.3, 0.7] : [560, -80, -0.7, 0.5], rayoc: [1, 0.92, 0.6, 0.16], luces: bos ? [] : [[1775, 680, 130, 0.12, [1, 0.7, 0.3]]] };
  },
};

// ---------------------------------------------------------------- 2. Las piedras de luna
const SENDA = crearCamino([[300, 1262, 0.58], [620, 1228, 0.54], [900, 1165, 0.48], [1180, 1085, 0.39], [1370, 1022, 0.315], [1300, 955, 0.24], [1130, 906, 0.185], [1240, 872, 0.145], [1345, 848, 0.12]]);
const HASTA = SENDA.pasos[4], DIEZ = Array.from({ length: 10 }, (_, i) => SENDA.donde(120 + (HASTA - 90) * i / 9)), EN = DIEZ.map((_, i) => 120 + (HASTA - 90) * i / 9), LUNA = [1245, 235];
const NOTAS = [392, 440, 494, 523, 587, 659, 698, 784, 880, 1047];
const luna = {
  ancho: LARGA, imgs: ['f-dia', 'f-luna', 'o-piedra1', 'o-piedra2', 'o-nube1', 'o-nube2', 'o-nube3', 'o-luz', 'o-halo', 'g-anda', 'h-anda', 'g-lejos', 'h-lejos', 'g-corre', 'h-corre', 'd-miedo', 'd-abrazo', 'p-lena', 'm-cesta', 'p-busca', 'm-busca', 'p-abre', 'm-abre'],
  camara: [900, 760, 1.1],
  prepara(e) {
    e.est = { u: -60, meta: 60, caen: [], nu: [{ id: 'o-nube1', x: 1180, y: 215, w: 620 }, { id: 'o-nube2', x: 1330, y: 290, w: 640 }, { id: 'o-nube3', x: 1250, y: 170, w: 430 }].map((c) => ({ ...c, x0: c.x, vx: 0, fuera: 0 })), brilla: 0, unidas: 0 };
    e.sor = [seta(e, 415, 975, 100), seta(e, 2040, 1200, 120), hojarasca(e, 300, 130, 200), hojarasca(e, 2150, 160, 190), petalos(e, 700, 880, 100, [1, 0.95, 0.7]), luciernagas(e, 1800, 960, 110)];
  },
  async guion(e) {
    const s = e.est; e.sigue = () => { const [x, y] = SENDA.donde(Math.max(0, s.u)); return [x + 260, y - 260, 1.35]; };
    const uno = e.di(5); let t = e.A, dedo = false; const va = (x, y) => { const m = Math.min(HASTA, SENDA.apunta(x, y, Math.max(0, s.u))); if (m > s.meta) { s.meta = m; t = e.A; } }; // solo vuelve a esperar si ha avanzado
    e.al = { baja: (x, y) => { if (y < 640) return; dedo = true; va(x, y); return true; }, mueve: va, sube: () => { dedo = false; } };
    await e.hasta(() => { if (e.dedo) va(...e.mundo(e.dedo)); const [x, y] = SENDA.donde(Math.min(HASTA, Math.max(0, s.u) + 330)), [a, b] = SENDA.donde(Math.max(0, s.u)); e.mano = !dedo && e.A - t > 4.8 ? [a + 60, b - 40, x, y] : null; if (!dedo && e.A - t > 16.8) s.meta = Math.min(HASTA, s.u + 420); return s.u >= HASTA - 30; });
    e.al = {}; e.mano = null; await uno;
    // baja la niebla y se hace de noche
    e.sigue = null; e.marca('niebla'); e.son.aire(0.8); e.son.cama('viento', 0.05); e.camara(1050, 760, 1.12, 3.5); await e.di(6); e.marca('noche'); e.son.ulula(); await e.espera(2); e.camara(700, 960, 1.55, 2); await e.di(7);
    // las nubes tapan la luna
    e.marca('nubes'); e.camara(1240, 330, 1.42, 2.2); const ocho = e.di(8); let c = null; t = e.A; const tapan = () => s.nu.filter((q) => !q.fuera);
    e.al = {
      baja: (x, y) => { c = tapan().filter((q) => Math.hypot((q.x - x) / q.w, (q.y - y) / 230) < 0.62).at(-1) || null; if (c) { c.d = [c.x - x, c.y - y]; c.ux = x; e.son.aire(0.3); return true; } },
      mueve: (x, y) => { if (!c) return; c.vx = mez(c.vx, (x - c.ux) / Math.max(0.016, e.dt), 0.4); c.ux = x; c.x = x + c.d[0]; c.y = Math.max(60, Math.min(420, y + c.d[1])); if (e.lejos(x, y)) t = e.A; },
      sube: () => { c = null; },
    };
    await e.hasta(() => { for (const q of tapan()) if (Math.abs(q.x - LUNA[0]) > 285) { q.fuera = Math.sign(q.x - LUNA[0]); q.t = e.A; if (q === c) c = null; e.son.aire(0.6); e.son.nota([440, 554, 659][2 - tapan().length], 0.6); } const q = tapan().at(-1); e.mano = q && !c && e.A - t > 4.8 ? [q.x, q.y, q.x + (q.x0 < LUNA[0] ? -300 : 300), q.y + 20] : null; if (q && !c && e.A - t > 21.6) { q.x += (q.x0 < LUNA[0] ? -1 : 1) * 260 * e.dt; if (Math.abs(q.x - LUNA[0]) > 270) t = e.A - 18; } return !q; });
    e.al = {}; e.mano = null; e.marca('luna'); e.son.brillo(); await ocho; e.camara(950, 900, 1.3, 2.4); await e.espera(0.9);
    for (let i = 0; i < 10; i++) { s.brilla = i + 1; e.son.nota(NOTAS[i], 0.6); e.chispas(DIEZ[i][0], DIEZ[i][1] - 10, 7, { color: [0.75, 0.88, 1], v: 150, tam: 24 }); await e.espera(0.16); }
    const nueve = e.di(9);
    // unir las piedras
    t = e.A; let tira = false; const toca = (x, y) => { while (s.unidas < 10) { const [a, b, k] = DIEZ[s.unidas]; if (Math.hypot(a - x, b - y) > 80 + 60 * k) break; une(); t = e.A; } }, une = () => { s.unidas++; e.son.nota(NOTAS[s.unidas - 1], 0.8); const [a, b] = DIEZ[s.unidas - 1]; e.chispas(a, b, 9, { color: [0.85, 0.94, 1], v: 200 }); if (s.unidas === 7) { e.marca('padres'); e.camara(1230, 880, 1.7, 3); } };
    e.al = { baja: (x, y) => { tira = true; toca(x, y); return true; }, mueve: toca, sube: () => { tira = false; } };
    await e.hasta(() => { const i = s.unidas; e.mano = i < 10 && !tira && e.A - t > 4.6 ? [...(i ? DIEZ[i - 1] : [DIEZ[0][0] - 60, DIEZ[0][1]]).slice(0, 2), ...DIEZ[Math.min(9, i + 1)].slice(0, 2)] : null; if (i < 10 && !tira && e.A - t > 19.2) { une(); t = e.A - 17.28; } return i >= 10; });
    e.al = {}; e.mano = null; await nueve; await e.hasta(() => s.u >= HASTA - 140); e.camara(1330, 900, 2.3, 1.6); e.marca('juntos'); e.son.brillo(); await e.di(10); e.chispas(1290, 900, 20, { color: [1, 0.8, 0.5] }); await e.espera(1);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, no = e.k('noche', 0, 1.6), ni = e.k('niebla', 0, 2.5) * (1 - e.k('noche', 1, 3.6)), v = S(A * 0.9) + 0.5 * S(A * 2.1), lu = e.k('luna', 0, 1.8), ju = e.k('juntos', 0, 0.3), caja = [0, 0, LARGA, 1333];
    const j = [[330, 110, 190, 0.014 * v, 330, 330], [800, 120, 160, 0.014 * S(A * 1.1), 850, 330], [1450, 130, 150, 0.014 * v, 1500, 330], [2150, 120, 190, 0.014 * S(A * 1.2 + 1), 2100, 330], [120, 1180, 140, 0.02 * S(A * 1.3), 60, 1333], [2280, 1050, 140, 0.018 * v, 2280, 1300]];
    if (no < 1) e.pinta('f-dia', { caja, j }); if (no > 0) e.pinta('f-luna', { caja, j, al: no });
    // papá y mamá: de día van delante y la niebla se los lleva; de noche vuelven con los faroles
    if (no < 0.5) { const al = 1 - e.k('niebla', 0.6, 2.2); if (al > 0) { nino(e, 'p-lena', 1290, 866, 122, { al }); nino(e, 'm-cesta', 1210, 872, 118, { al }); } }
    const pa = e.k('padres', 0, 3.2);
    // andar
    const u0 = s.u; if (no < 0.5) { if (s.u < s.meta) s.u = Math.min(s.meta, s.u + dt * 330); } else if (e.de('luna') < 0) s.u = 90; else { const m = s.unidas ? Math.min(HASTA - 120, EN[s.unidas - 1] + 40) : 0; if (s.u < m) s.u = Math.min(m, s.u + dt * 520); } const mv = s.u > u0 + 0.01; if (mv) pisa(e, 'p', s.u / 40);
    if (no < 0.5) DIEZ.forEach((p, i) => { if (!s.caen[i] && s.u > EN[i] + 60) { s.caen[i] = A; e.son.bellota(); e.son.nota(NOTAS[i], 0.35); } });
    // las piedras
    const ult = s.unidas - 1; for (let i = 0; i < ult; i++) raya(e, DIEZ[i], DIEZ[i + 1], 46 * (DIEZ[i][2] + DIEZ[i + 1][2]) + 6, 0.75 + 0.2 * S(A * 5 - i));
    DIEZ.forEach(([x, y, k], i) => { const t = no < 0.5 ? (s.caen[i] === undefined ? -1 : A - s.caen[i]) : 9; if (t < 0) return; const q = lim(t / 0.4), b = i < s.brilla ? 0.12 + 0.1 * S(A * 4 + i) : no > 0.5 ? -0.5 : 0; if (i < s.brilla) e.pinta('o-halo', { caja: [x - 150 * k, y - 80 * k, x + 150 * k, y + 80 * k], al: 0.6 + 0.2 * S(A * 3 + i) }); cosa(e, i % 2 ? 'o-piedra1' : 'o-piedra2', x, y - 90 * k * (1 - q) - 40 * k * S(q * Math.PI), 92 * k + 8, { bri: b }); });
    if (pa > 0 && !ju) { const x = mez(1240, 1420, pa), y = mez(872, 1000, pa), h = mez(120, 262, pa); for (const [q, dx, dy] of [['m', 80, -14], ['p', 0, 0]]) nino(e, `${q}-busca`, x + dx * h / 262, y + dy + 3 * S(A * 7 + dx), h, { espejo: true, al: su(0, 0.2, pa), rot: 0.02 * S(A * 6 + dx) }); }
    if (ju > 0) { nino(e, 'm-abre', 1500, 1008, 255, { quien: 'Mamá', al: ju }); nino(e, 'p-abre', 1405, 1026, 262, { quien: 'Papá', al: ju }); }
    // los niños
    if (e.de('juntos') >= 0 && !mv) nino(e, 'd-abrazo', 1268, 1056, 178, { y: -Math.abs(S(A * 5)) * 8 }); else if (no >= 0.5 && e.de('luna') < 0) nino(e, 'd-miedo', 430, 1250, 330, { rot: 0.008 * S(A * 21) }); else if (no < 0.5) pareja(e, SENDA, s.u, mv); else pareja(e, SENDA, Math.max(100, s.u), mv, { corre: true });
    // las nubes, delante de la luna
    if (no > 0) for (const q of s.nu) { if (q.fuera) { q.vx = mez(q.vx, q.fuera * 420, 1 - Math.exp(-dt * 2)); q.x += q.vx * dt; } const al = no * (q.fuera ? 1 - su(0.3, 1.8, A - q.t) : 1); cosa(e, q.id, q.x + 8 * S(A * 0.5 + q.w), q.y + 4 * S(A * 0.7 + q.w), q.w, { al, bri: q.fuera ? 0.2 : 0.02 }); }
    if (ni > 0 && azar() < dt * 34 * ni) niebla(e, azar() * LARGA, 500 + azar() * 760, 420 + azar() * 260, 0.55 * ni);
    if (no > 0.8 && azar() < dt * 2) e.nace({ x: azar() * LARGA, y: 700 + azar() * 500, vx: 6, vy: -8, vida: 4, tam: 14, tipo: 0, color: [0.8, 0.95, 0.5], fuerza: 0.7, onda: 1 + azar() * 6 });
    if (no < 0.5 && azar() < dt * 1.2) e.nace({ x: azar() * LARGA, y: -20, vx: -14, vy: 46, vida: 14, tam: 24, tipo: 2, suma: 0, color: [0.45, 0.6, 0.18], onda: 1 + azar() * 6 });
    const fa = 0.8 + 0.2 * S(A * 9) * S(A * 6.1), tapa = s.nu.filter((q) => !q.fuera).length / 3; e.velo = { osc: no * (0.12 + 0.5 * tapa * (1 - lu)) + 0.05, niebla: ni, rayo: no < 0.5 ? [1500, -120, -0.3, 0.7] : [1245, 200, -0.7, 0.7], rayoc: no < 0.5 ? [1, 0.95, 0.65, 0.12] : [0.6, 0.78, 1, 0.3 * lu],
      luces: [[...LUNA, 330, 0.5 * lu * no, [0.55, 0.7, 1]], ...(pa > 0 ? [[mez(1210, 1370, pa), mez(810, 880, pa), 90 + 40 * pa, 0.17 * fa, [1, 0.68, 0.28]], [mez(1290, 1450, pa), mez(810, 880, pa), 90 + 40 * pa, 0.15 * fa, [1, 0.68, 0.28]]] : [])] };
  },
};

// ---------------------------------------------------------------- 3. Las migas
const MIGAS = [[905, 1262], [985, 1236], [1065, 1250], [1140, 1206], [1215, 1218], [1290, 1172], [1365, 1178], [1440, 1130], [1510, 1096]], HOGAZA = [613, 1092];
const migas = {
  ancho: LARGA, imgs: ['f-hondo', 'f-negro', 'o-pan', 'o-miga', 'o-piedra1', 'g-anda', 'h-anda', 'd-mano', 'g-susto', 'g-empuja', 'g-nose', 'h-brazos', 'h-punos', 'h-suelta', 'h-triste', 's-come', 's-v1', 's-v2', 'u-pan', 'u-v1', 'u-canta'],
  camara: [1150, 700, 1.05],
  prepara(e) {
    e.est = { roto: 0, mi: MIGAS.map(([x, y]) => ({ x, y, en: null })), av: [], dedo: null, fin: 0 }; e.son.cama('viento', 0.04);
    e.sor = [buho(e, 545, 560, 110), hojarasca(e, 900, 120, 200, [0.6, 0.4, 0.15]), hojarasca(e, 2150, 150, 180, [0.6, 0.4, 0.15]), seta(e, 768, 1140, 80), luciernagas(e, 1330, 760, 150), petalos(e, 1370, 1000, 90, [0.75, 0.4, 0.15])];
  },
  async guion(e) {
    const s = e.est; e.camara(1000, 880, 1.3, 5); await e.di(11); await e.di(12); e.marca('pan'); e.camara(750, 1080, 1.95, 1.4); e.son.coge();
    let t = e.A, ant = null; const frota = (d) => { const de = Math.floor(s.roto * 9); s.roto = Math.min(1, s.roto + d); for (let i = de; i < Math.floor(s.roto * 9 + 1e-6); i++) { const m = s.mi[i]; m.en = 'cae'; m.t = e.A; e.son.plop(); } if (azar() < 0.5) e.chispas(HOGAZA[0] + azar() * 80 - 40, HOGAZA[1] + 20, 3, { tipo: 0, suma: 0, color: [0.95, 0.8, 0.5], v: 110, tam: 9, g: 900 }); };
    e.al = { baja: (x, y) => { if (Math.hypot(x - HOGAZA[0], y - HOGAZA[1]) < 230) { ant = [x, y]; frota(0.03); e.son.cruje(); return true; } }, mueve: (x, y) => { if (!ant) return; const d = Math.hypot(x - ant[0], y - ant[1]); ant = [x, y]; if (e.lejos(x, y)) t = e.A; s.tuerce = x - HOGAZA[0]; frota(d / 1700); if (azar() < 0.06) e.son.chasca(); }, sube: () => { ant = null; } };
    await e.hasta(() => { e.mano = !ant && e.A - t > 4.2 ? [HOGAZA[0] - 70, HOGAZA[1], HOGAZA[0] + 70, HOGAZA[1]] : null; if (!ant && e.A - t > 19.2) frota(e.dt * 0.3); return s.roto >= 1; });
    e.al = {}; e.mano = null; e.marca('sinpan'); await e.espera(0.8);
    // los pájaros: primero uno, luego otro, y al final todos
    e.marca('aves'); e.camara(1190, 1000, 1.42, 1.6); e.son.pio(1); e.son.aleteo(); const T0 = e.A; s.sig = e.A; const queda = () => s.mi.filter((m) => m.en === 'suelo'), trece = e.di(13); let catorce = null, soplo = null;
    const espanta = (x, y, r) => { let hay = false; for (const a of s.av) if (a.en !== 'huye' && !a.val && Math.hypot(a.x - x, a.y - y) < r) { a.en = 'huye'; a.t = e.A; a.dir = a.x < x ? -1 : 1; hay = true; e.chispas(a.x, a.y, 6, { tipo: 2, suma: 0, color: [0.6, 0.45, 0.3], v: 200, tam: 20 }); } if (hay) { e.son.aleteo(); e.son.pio(0.9 + azar() * 0.4); } return hay; };
    e.al = { baja: (x, y) => { soplo = [x, y]; const h = espanta(x, y, 130); return h || y > 900; }, mueve: (x, y) => { if (!soplo) return; const vx = x - soplo[0], vy = y - soplo[1]; if (Math.hypot(vx, vy) > 14) { e.nace({ x, y, vx: vx * 6, vy: vy * 6, vida: 0.6, tam: 60, crece: 1.2, tipo: 0, suma: 0, color: [0.9, 0.93, 1], fuerza: 0.2 }); espanta(x, y, 150); if (e.A - (s.sop || 0) > 0.5) { s.sop = e.A; e.son.aire(0.4); } } soplo = [x, y]; }, sube: () => { soplo = null; } };
    await e.hasta(() => {
      const k = e.A - T0, libres = queda().filter((m) => !s.av.some((a) => a.m === m && a.en !== 'huye')); s.hambre = k < 3 ? 1 : 0.35; // casi nada más posarse se la llevan: espantarlos es divertido, pero la historia avanza
      if (e.A > s.sig && s.av.length < 16) { s.sig = e.A + (k < 3 ? 0.9 : k < 7 ? 0.5 : 0.22); const m = libres[Math.floor(azar() * libres.length)] || null; if (m) { const izq = azar() < 0.5; s.av.push({ m, en: 'llega', t: e.A, q: k > 7 && azar() < 0.3 ? 'u' : 's', de: [m.x + (izq ? -1 : 1) * (700 + azar() * 300), 300 + azar() * 250], x: -999, y: 0, izq, val: k > 8 }); } }
      if (k > 4 && !catorce) catorce = trece.then(() => e.di(14)); const c = s.av.find((a) => a.en === 'come'); e.mano = c && !soplo && k < 9 && k > 2 ? [c.x - 130, c.y - 60, c.x + 130, c.y - 60] : null; return !queda().length && catorce;
    });
    e.al = {}; e.mano = null; s.fin = 1; await catorce; e.marca('nada'); e.marca('noche'); e.camara(980, 960, 1.4, 3); await e.di(15); e.son.ulula(); await e.espera(1);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, v = S(A * 0.9) + 0.5 * S(A * 2.1), no = e.k('noche', 0, 4.5), caja = [0, 0, LARGA, 1333], j = [[600, 170, 200, 0.012 * v, 560, 380], [1080, 130, 170, 0.013 * S(A * 1.1), 1000, 300], [1700, 140, 170, 0.013 * v, 1800, 330], [130, 1180, 140, 0.022 * S(A * 1.2), 100, 1333], [2150, 1130, 140, 0.02 * v, 2150, 1300]];
    e.pinta('f-hondo', { caja, j }); if (no > 0) e.pinta('f-negro', { caja, j, al: no });
    // los dos, que llegan por la izquierda
    const k = su(0, 5, A), Y = 1262, H = 345, na = e.de('nada') >= 0; if (k < 1) { camina(e, 'g', k * 640, mez(-150, 790, k), Y, H, 1, 0); camina(e, 'h', k * 640, mez(-330, 610, k), Y + 12, H * 0.96, 1, 0); pisa(e, 'p', k * 30); }
    else if (na) { nino(e, 'h-triste', 590, Y + 14, H * 0.96, {}); nino(e, 'g-nose', 790, Y, H, { quien: 'Gretel' }); }
    else { const av = e.de('aves') >= 0, so = s.sop && A - s.sop < 0.7; nino(e, av ? (so || e.habla('Gretel') ? 'g-empuja' : 'g-susto') : 'g-nose', 790, Y, H, { quien: 'Gretel' }); nino(e, av ? 'h-brazos' : e.k('sinpan', 0, 0.3) >= 1 ? 'h-suelta' : 'h-punos', 610, Y + 12, H * 0.96, { quien: 'Hansel', y: av ? -Math.abs(S(A * 6)) * 16 : 0 }); if (!av && e.de('pan') < 0 && !e.habla('Hansel')) { const b = 0.1 + 0.1 * S(A * 4); cosa(e, 'o-piedra1', 672, Y - 236 - 6 * S(A * 2), 34, { bri: b }); } }
    // las migas
    for (const m of s.mi) if (m.en === 'cae') { const q = lim((A - m.t) / 0.7), x = mez(HOGAZA[0] + 30, m.x, q), y = mez(HOGAZA[1], m.y, q * q) - 150 * S(q * Math.PI); cosa(e, 'o-miga', x, y, 34, { rot: q * 5 }); if (q >= 1) m.en = 'suelo'; } else if (m.en === 'suelo') { sombra(e, m.x, m.y + 14, 26, 0.6); cosa(e, 'o-miga', m.x, m.y, 36, { rot: m.x, bri: 0.05 + 0.05 * S(A * 3 + m.x) }); }
    // la hogaza, en sus manos
    const pa = e.k('pan', 0, 0.4) * (1 - e.k('sinpan', 0, 0.3)); if (pa > 0) { s.tu = mez(s.tu || 0, s.tuerce || 0, 1 - Math.exp(-dt * 10)); cosa(e, 'o-pan', HOGAZA[0], HOGAZA[1] + 4 * S(s.roto * 90), 128 * (1 - 0.66 * s.roto), { esc: pa, rot: s.tu * 0.0016 + 0.012 * S(A * 2), bri: 0.05, j: [[HOGAZA[0] + s.tu * 0.6, HOGAZA[1], 36, 0, 0, 0, 0, 5 * Math.abs(S(s.roto * 60))]] }); }
    // los pájaros
    s.av = s.av.filter((a) => {
      const t = A - a.t, f = Math.floor(A * 9 + a.de[0]) % 2 ? `${a.q}-v1` : a.q === 'u' ? 'u-v1' : 's-v2', w = a.q === 'u' ? 185 : 150, py = a.m.y - 34; let al = 1;
      if (a.en === 'llega') { const q = su(0, 1, t / 0.85); a.x = mez(a.de[0], a.m.x + (a.izq ? -52 : 52), q); a.y = mez(a.de[1], py - 10, q) - 60 * S(q * Math.PI); ave(e, f, a.x, a.y, w, { espejo: !a.izq, rot: (a.izq ? 1 : -1) * 0.2 * (1 - q) }); if (t > 0.85) { a.en = 'come'; a.t = A; e.son.pio(1.1); } return true; }
      if (a.en === 'come') { const pic = Math.max(0, S(t * 9)); a.y = py; sombra(e, a.x, a.m.y + 14, w * 0.3, 0.6); if (a.q === 'u') ave(e, a.m.en === 'suelo' ? 'u-canta' : 'u-pan', a.x, a.m.y - 48, w, { espejo: !a.izq, rot: (a.izq ? 1 : -1) * 0.22 * pic }); else ave(e, 's-come', a.x, a.y, w * 0.92, { espejo: !a.izq, rot: (a.izq ? 1 : -1) * (0.16 * pic - 0.06) }); if (Math.floor(t * 9 / 6.28) !== a.pi) { a.pi = Math.floor(t * 9 / 6.28); e.son.toc(); } if (t > s.hambre && a.m.en === 'suelo') { a.m.en = 'comida'; a.lleva = 1; e.son.bocado(); e.chispas(a.m.x, a.m.y, 8, { tipo: 0, suma: 0, color: [0.95, 0.82, 0.55], v: 180, tam: 12, g: 700 }); } if (a.m.en !== 'suelo' && t > (a.lleva ? 0 : 0.3)) { a.en = 'huye'; a.t = A; a.dir = a.izq ? 1 : -1; } return true; }
      a.x += a.dir * (420 + 200 * t) * dt; a.y -= (330 + 260 * t) * dt; al = 1 - su(1.1, 1.6, t); ave(e, f, a.x, a.y, w, { espejo: a.dir < 0, al, rot: -a.dir * 0.25 }); if (a.lleva) cosa(e, 'o-miga', a.x + a.dir * w * 0.5, a.y - w * 0.12, 30, { al }); return t < 1.6;
    });
    if (azar() < dt * 1.6) e.nace({ x: azar() * LARGA, y: -20, vx: -14, vy: 46, vida: 14, tam: 24, tipo: 2, suma: 0, color: [0.65, 0.42, 0.14], onda: 1 + azar() * 6 });
    if (azar() < dt * 3 * (1 - no)) e.nace({ x: 900 + azar() * 900, y: 500 + azar() * 500, vx: 5, vy: -5, vida: 5, tam: 12, tipo: 0, color: [1, 0.75, 0.4], fuerza: 0.6, onda: 1 + azar() * 6 });
    e.velo = { osc: 0.1 + 0.42 * no, niebla: 0.3 * no, rayo: [1650, 250, -0.9, 0.3], rayoc: [1, 0.7, 0.35, 0.16 * (1 - no)] };
  },
};

// ---------------------------------------------------------------- 5. El pájaro de azúcar
// dónde pone las patas: sitios con la misma cuesta que sus pies (el último, mirando a la izquierda)
const RAMAS = [[480, 551], [941, 460], [1463, 621], [1926, 462]], CLARO = [1230, 700], NB = [430, 170, 2010, 1080];
const azucar = {
  ancho: LARGA, imgs: ['f-escarcha', 'o-niebla', 'o-casita', 'z-canta', 'z-v1', 'z-v2', 'g-anda', 'h-anda', 'g-senala', 'h-punos', 'h-brazos', 'd-espalda', 'd-mano', 'd-salta'],
  camara: [700, 760, 1.25],
  prepara(e) {
    e.est = { ra: 0, vu: null, x: RAMAS[0][0], y: RAMAS[0][1], nx: 640, sucio: false, puesta: false, vis: new Uint8Array(20 * 12), lim: 0 };
    const luz = [1, 0.97, 1]; e.sor = [petalos(e, 260, 1140, 150, luz), hojarasca(e, 330, 420, 130, [0.4, 0.55, 0.4]), petalos(e, 2150, 1180, 150, luz), petalos(e, 860, 1050, 100, luz), tilin(e, 1500, 1190, 120, [1047, 1319, 1568, 2093]), hojarasca(e, 2080, 480, 130, [0.4, 0.55, 0.4])];
  },
  async guion(e) {
    const s = e.est; e.son.pio(1.3); e.camara(720, 790, 1.35, 5); await e.di(23);
    // de rama en rama
    let t = e.A - 1, dicho = null; const vuela = () => { if (s.vu || s.ra >= 4) return; s.ra++; s.vu = { t: e.A, de: [s.x, s.y], a: s.ra < 4 ? RAMAS[s.ra] : [CLARO[0] + 20, CLARO[1] - 130] }; e.son.aleteo(); e.son.pio(1.2 + 0.1 * s.ra); [1047, 1319, 1568].forEach((f, i) => e.son.nota(f * (1 + s.ra * 0.06), 0.45, i * 0.09)); t = e.A; if (s.ra === 1) dicho = e.di(24); };
    e.sigue = () => [mez(s.x, s.nx, 0.42), mez(s.y, 1130, 0.33), 1.22]; e.al = { baja: (x, y) => { if (!s.vu && Math.hypot(x - s.x, y - s.y + 60) < 210) { vuela(); return true; } } };
    await e.hasta(() => { e.mano = !s.vu && s.ra < 4 && e.A - t > 5.2 ? [s.x, s.y - 40] : null; if (!s.vu && e.A - t > 19.2) vuela(); return s.ra >= 4 && !s.vu; });
    e.al = {}; e.mano = null; await dicho; e.sigue = null; e.camara(1230, 760, 1.32, 2.6); e.marca('claro'); await e.espera(0.6);
    // limpiar la niebla con la mano
    const di25 = e.di(25); let ant = null; t = e.A; const limpia = (x, y) => { borra(s, ant || [x, y], [x, y]); ant = [x, y]; if (azar() < 0.4) e.nace({ x, y, vx: azar() * 200 - 100, vy: -40, vida: 1.2, tam: 70, crece: 1.4, tipo: 0, suma: 0, color: [1, 0.96, 0.98], fuerza: 0.3 }); if (e.A - (s.ss || 0) > 0.45) { s.ss = e.A; e.son.aire(0.25); } };
    e.al = { baja: (x, y) => { ant = null; limpia(x, y); return true; }, mueve: (x, y) => { if (!ant) return; if (e.lejos(x, y)) t = e.A; limpia(x, y); }, sube: () => { ant = null; } };
    await e.hasta(() => { e.mano = !ant && e.A - t > 4.6 ? [1060, 640, 1400, 700] : null; if (!e.dedo && e.A - t > 19.2) { const q = (e.A - t - 19.2) * 1.1, y = 480 + (q % 7) * 80, x = 1230 + 420 * S(q * 5); borra(s, [s.ax || x, s.ay || y], [x, y]); s.ax = x; s.ay = y; } return s.lim > 0.5; });
    e.al = {}; e.mano = null; e.marca('casa'); e.son.brillo(); [523, 659, 784, 1047, 1319].forEach((f, i) => e.son.nota(f, 0.6, i * 0.12)); await di25; e.camara(1230, 780, 1.6, 4); await e.di(26); for (let i = 0; i < 4; i++) e.chispas(1080 + i * 110, 560 + 60 * S(i * 3), 12, { color: [1, 0.8, 0.9], v: 260 }); await e.espera(1.6);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, v = S(A * 0.9) + 0.5 * S(A * 2.1), pe = RAMAS.map(([x, y], i) => (s.vu && s.ra === i + 1 ? Math.exp(-3 * (A - s.vu.t)) * S((A - s.vu.t) * 13) : 0) );
    e.pinta('f-escarcha', { caja: [0, 0, LARGA, 1333], j: [[560, 560, 120, 0.05 * pe[0], 400, 570], [1080, 440, 120, 0.05 * pe[1], 880, 480], [1400, 620, 110, -0.05 * pe[2], 1590, 630], [1750, 460, 120, -0.05 * pe[3], 1960, 480], [130, 1200, 150, 0.018 * v, 100, 1333], [2200, 1180, 150, 0.018 * S(A * 1.1), 2250, 1333], [1100, 140, 150, 0.014 * v, 900, 160]] });
    // la casa, al fondo del claro, y la niebla que la tapa
    const cl = e.k('claro', 0, 1.2), ca = e.k('casa', 0, 1.2); if (cl > 0.9) { const w = 430, x = CLARO[0], y = 905; sombra(e, x, y - 6, w * 0.6, 0.6); const h = w * medida(e, 'o-casita')[3] / medida(e, 'o-casita')[2]; cosa(e, 'o-casita', x, y - h / 2, w, { bri: 0.05 + 0.05 * S(A * 2) }); }
    if (!s.puesta || s.sucio) { if (!s.puesta) { s.c = document.createElement('canvas'); s.c.width = 632; s.c.height = 364; s.g = s.c.getContext('2d'); nublado(s); } sube(e, s.c); s.puesta = true; s.sucio = false; }
    const nb = cl * (1 - ca); if (nb > 0) e.pinta('o-niebla', { caja: NB, al: nb, j: [[800, 600, 260, 0, 0, 0, 14 * S(A * 0.6), 6 * S(A * 0.5)], [1650, 650, 260, 0, 0, 0, 14 * S(A * 0.5 + 2), 6 * S(A * 0.7)]] });
    // el pájaro
    if (s.vu) { const D = s.ra === 4 ? 2 : 1.35, k = lim((A - s.vu.t) / D), q = su(0, 1, k), [a, b] = s.vu.de, [c, d] = s.vu.a; s.x = mez(a, c, q); s.y = mez(b, d, q) - 150 * S(q * Math.PI); const w = 230 * (s.ra === 4 ? mez(1, 0.35, q) : 1); if (k < 1 || s.ra === 4) ave(e, Math.floor(A * 9) % 2 ? 'z-v1' : 'z-v2', s.x, s.y - 60, w, { espejo: c < a, rot: (c < a ? -1 : 1) * -0.12 * S(q * 6.28), al: s.ra === 4 ? 1 - su(0.75, 1, k) : 1, bri: 0.06 }); if (k >= 1) s.vu = null; if (azar() < dt * 60) e.nace({ x: s.x - 40 + azar() * 80, y: s.y - 30, vx: azar() * 40 - 20, vy: 30, g: 130, vida: 1.7, tam: 9 + azar() * 16, tipo: azar() < 0.5 ? 1 : 0, color: [1, 0.96, 1], fuerza: 0.9 }); }
    else if (s.ra < 4) { const m = s.ra === 3 ? -1 : 1, w = 235, x = s.x - 45 * m, y = s.y - 39; e.pinta('sombra', { caja: [s.x - 44, s.y - 9, s.x + 44, s.y + 13], px: s.x, py: s.y, rot: -0.44 * m, al: 0.55 }); ave(e, 'z-canta', x, y, w, { bri: 0.05 + 0.05 * S(A * 3), espejo: m < 0, j: [[x + 38 * m, y - 62, 74, 0.07 * S(A * 5), x + 8 * m, y - 8]] }); if (azar() < dt * 9) e.nace({ x: s.x - 60 + azar() * 120, y: s.y, vx: 0, vy: 40, g: 120, vida: 1.8, tam: 9 + azar() * 10, tipo: 0, color: [1, 0.96, 1], fuerza: 0.8 }); if (Math.floor(A / 1.6) !== s.pi) { s.pi = Math.floor(A / 1.6); e.son.pio(1.2 + 0.2 * S(s.pi * 2)); } }
    // los niños lo siguen por abajo
    const meta = s.ra >= 4 || cl > 0 ? 1000 : Math.min(1560, 470 + s.ra * 330), d = meta - s.nx, q = Math.abs(d) > 4 ? Math.sign(d) * Math.min(Math.abs(d), 330 * dt) : 0, H = 330, Y = 1262; s.nx += q; s.nu = (s.nu || 0) + Math.abs(q);
    if (cl > 0.05 && !q) { if (ca > 0) nino(e, 'd-salta', 1000, 1275 - Math.abs(S(A * 5)) * 46, 330, { sin: true }); else nino(e, 'd-mano', 1000, 1275, 330); } else if (q) { pisa(e, 'p', s.nu / 24); camina(e, 'g', s.nu, s.nx + 85, Y, H, q, 0); camina(e, 'h', s.nu, s.nx - 85 * Math.sign(q || 1), Y + 12, H * 0.96, q, 0); } else { nino(e, 'g-senala', s.nx + 95, Y, H, { quien: 'Gretel', espejo: s.x < s.nx }); nino(e, 'h-punos', s.nx - 85, Y + 12, H * 0.96, { quien: 'Hansel' }); }
    if (azar() < dt * 7) e.nace({ x: azar() * LARGA, y: 100 + azar() * 900, vx: 6, vy: 26, vida: 5, tam: 7 + azar() * 12, tipo: azar() < 0.4 ? 1 : 0, color: [1, 0.93, 0.98], fuerza: 0.8, onda: 1 + azar() * 6 });
    e.velo = { osc: 0.03, niebla: 0.35 * (1 - ca), rayo: [1330, 300, -0.9, 0.9], rayoc: [1, 0.8, 0.75, 0.13 * (1 - 0.6 * cl)], luces: [[1300, 640, 420, 0.07 * (1 - cl) + 0.04 * ca, [1, 0.72, 0.6]]] };
  },
};
/** La niebla es un lienzo: el dedo la borra y ella ve lo que hay detrás. */
function nublado({ c, g }) {
  g.clearRect(0, 0, c.width, c.height); let z = 7; const r = () => ((z = (z * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 260; i++) { const x = 60 + r() * (c.width - 120), y = 50 + r() * (c.height - 100), R = 46 + r() * 60, q = g.createRadialGradient(x, y, 0, x, y, R), b = 226 + r() * 29; q.addColorStop(0, `rgba(${b},${b - 8},${b - 2},.42)`); q.addColorStop(1, `rgba(${b},${b - 8},${b - 2},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }
}
function borra(s, a, b) {
  const { c, g } = s, X = (x) => (x - NB[0]) / (NB[2] - NB[0]), Y = (y) => (y - NB[1]) / (NB[3] - NB[1]), n2 = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 45)); g.globalCompositeOperation = 'destination-out';
  for (let i = 1; i <= n2; i++) { const u = X(mez(a[0], b[0], i / n2)), v = Y(mez(a[1], b[1], i / n2)), x = u * c.width, y = v * c.height, R = 46, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(0,0,0,.95)'); q.addColorStop(0.5, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2);
    for (let k = 0; k < 240; k++) { const p = (k % 20 + 0.5) / 20, w = (Math.floor(k / 20) + 0.5) / 12; if (Math.hypot((p - u) * 1.74, w - v) < 0.1) s.vis[k] = 1; } }
  g.globalCompositeOperation = 'source-over'; s.sucio = true; let t = 0, m = 0; for (let k = 0; k < 240; k++) { const p = (k % 20 + 0.5) / 20, w = (Math.floor(k / 20) + 0.5) / 12; if (p > 0.3 && p < 0.72 && w > 0.2 && w < 0.85) { t++; m += s.vis[k]; } } s.lim = m / t;
}
const sube = (e, c) => { const { gl } = e, t = e.textura('o-niebla'); if (!t) return; gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };

const JUNTOS = { nino, camina, ave, raya, niebla };
export const ESCENAS = [[lena, [...n(1, 4), ...n(86, 96)]], [luna, n(5, 10)], [migas, n(11, 15)], [crearLaberinto(JUNTOS), n(16, 22)], [azucar, n(23, 26)], ...crearCasa(JUNTOS), ...crearFuga(JUNTOS)];
