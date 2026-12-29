// Escenas de Caperucita Roja. Las posiciones son las de la lamina (2000 x 1333). Un doblez es [x, y, radio, giro, ejeX, ejeY, dx, dy].
import { su, mez, lim } from './motor.js';
import { atajo, puente, escondite, barriga } from './caperucita-larga.js';
import { anda, n, gracia, salto, estiron, conPajaros, petalos, hojarasca, humo, tilin, fogata, seta, buho, rana } from './figuras.js';
const S = Math.sin;
/** Respirar y hablar: lo que hace cualquier personaje quieto. */
const aire = (A, f = 0) => S(A * 1.7 + f);
// Las sorpresas: lo que hace gracia al tocarlo, sin cambiar el cuento
const ROJO = [0.9, 0.2, 0.18], ROSA = [1, 0.55, 0.7], AMARILLO = [1, 0.82, 0.25], NOCHE = [1047, 1319, 1568, 2093];
const nina = (e, x, y, r) => gracia(e, x, y, r, 'cape', () => e.son.rie(1.35));
const ovillos = (e, x, y, r) => [x, y, r, () => { e.son.brinca(); for (const color of [ROJO, AMARILLO, [0.35, 0.6, 0.85], [0.5, 0.7, 0.4]]) e.chispas(x, y, 4, { tipo: 0, suma: 0, color, v: 240, tam: 20, g: 500 }); }];

// ---------------------------------------------------------------- 1. La cesta
const CESTA = { x: 1035, y: 846, w: 285 }, cajaCesta = (k = 1) => [CESTA.x - CESTA.w / 2 * k, CESTA.y - CESTA.w * 1.1 * k, CESTA.x + CESTA.w / 2 * k, CESTA.y];
const COSAS = [
  { id: 'pan', x: 795, y: 822, w: 205, dentro: [982, 694, 150] },
  { id: 'miel', x: 1190, y: 862, w: 185, dentro: [1092, 680, 150] },
  { id: 'manzana', x: 968, y: 868, w: 96, dentro: [1034, 712, 84], otra: [78, 10] },
];
export const cesta = {
  imgs: ['1-fondo', '1-mesa', '1-capeA', '1-capeC', '1-mamaA', '1-mamaC', 'o-pan', 'o-miel', 'o-manzana', 'o-cesta', 'o-cestaF'],
  camara: [560, 720, 1.5],
  prepara(e) {
    e.est.cosas = COSAS.map((c) => ({ ...c, px: c.x, py: c.y, en: 'mesa' })); e.son.cama('fuego', 0.05);
    e.sor = [nina(e, 600, 690, 190), gracia(e, 1450, 440, 210, 'mama', () => e.son.rie(0.95)), conPajaros(e, 260, 330, 180), petalos(e, 180, 590, 90, [0.45, 0.65, 0.35], 9), tilin(e, 700, 330, 130), tilin(e, 1140, 400, 130, [659, 988, 1319]), tilin(e, 1830, 280, 180, [1047, 1175, 1397]), fogata(e, 897, 745, 80)];
  },
  async guion(e) {
    const { cosas } = e.est;
    e.camara(620, 700, 1.32, 7); await e.di(1);
    e.camara(1330, 560, 1.28, 2.4); await e.di(2);
    e.camara(1290, 590, 1.42, 4); await e.di(3);
    e.marca('salen'); cosas.forEach((_, i) => setTimeout(() => e.son.coge(), 250 + i * 220)); e.camara(1000, 760, 1.55, 1.6);
    let cogida = null, quieta = e.A; const quedan = () => cosas.filter((c) => c.en === 'mesa');
    const mete = (c) => { c.en = 'vuela'; c.t = e.A; c.de = [c.px, c.py]; };
    e.al = {
      baja: (x, y) => { cogida = quedan().map((c) => [Math.hypot(c.px - x, c.py - y), c]).filter(([d]) => d < 135).sort((a, b) => a[0] - b[0])[0]?.[1] || null; if (cogida) { cogida.dx = cogida.px - x; cogida.dy = cogida.py - y; cogida.ini = [x, y]; quieta = e.A; e.son.coge(); return true; } },
      mueve: (x, y) => { if (!cogida) return; quieta = e.A; cogida.en = 'mano'; cogida.px = x + cogida.dx; cogida.py = y + cogida.dy; },
      sube: () => { const c = cogida; cogida = null; if (!c) return; const toque = Math.hypot(c.px - c.x, c.py - c.y) < 14; if (toque || Math.hypot(c.px - CESTA.x, c.py - 690) < 235) mete(c); else { c.en = 'vuelve'; c.t = e.A; c.de = [c.px, c.py]; } },
    };
    const dicho = e.di(4);
    await e.hasta(() => {
      const q = quedan()[0]; e.mano = q && !cogida && !e.habla('Narradora') && e.A - quieta > 2.5 ? [q.px, q.py, CESTA.x, 690] : null;
      if (q && !cogida && e.A - quieta > 16) { quieta = e.A; mete(q); } // si no la toca, se la ayuda
      return cosas.every((c) => c.en === 'dentro');
    });
    e.al = {}; e.mano = null; await dicho; e.son.brillo(); e.chispas(CESTA.x, 660, 26, { v: 420 }); await e.espera(0.9);
    e.marca('listo'); e.camara(1330, 560, 1.36, 2); await e.espera(0.5); await e.di(5);
    e.camara(640, 700, 1.5, 1.4); await e.di(6);
  },
  dibuja(e) {
    const { A } = e, c1 = e.k('listo', 0.1, 0.7), hc = e.boca('Caperucita'), hm = e.boca('Mamá'), hm2 = e.habla('Mamá') ? 1 : 0;
    e.est.g = mez(e.est.g || 0, hm2, 0.05); const g = e.est.g, si = e.k('salen', 0.2, 0.7);
    e.pinta('1-fondo', { caja: [0, 0, 2000, 1333], j: [[150, 560, 60, 0.03 * S(A * 1.1), 180, 640], [400, 560, 70, 0.03 * S(A * 1.3 + 1), 395, 640], [1880, 830, 120, 0.012 * S(A), 1880, 700]] });
    const f = 0.8 + 0.2 * S(A * 11) * S(A * 7.3); e.veladura({ luces: [[897, 742, 95, 0.5 * f, [1, 0.5, 0.12]], [897, 760, 330, 0.12 * f, [1, 0.55, 0.2]]] }); // el fuego, detras de la mesa
    const salto = e.est.salto ? Math.max(0, S((A - e.est.salto) * 9)) * Math.exp(-(A - e.est.salto) * 3) * 16 : 0;
    const jc = (q) => [[590, 560, 170, 0.022 * S(A * 0.9) + 0.03 * hc * S(A * 4) + 0.02 * g, 585, 690, 0, -salto], [617, 607, 24, 0, 617, 607, 0, 6 * hc], [370, 1000, 120, 0.03 * S(A * 1.2), 450, 800],
      ...(q ? [[500, 960, 130, 0.02 * S(A * 1.4), 520, 800], [650, 780, 70, 0, 0, 0, 0, -2 * aire(A)]] : [[770, 785, 80, 0.07 * S(A * 1.6), 690, 780, 0, -salto * 0.6], [440, 890, 70, 0.04 * S(A * 1.2 + 2), 440, 780]]), [580, 850, 170, 0, 580, 850, 0, -3 * aire(A) - salto * 0.5]];
    const ec = { px: 590, py: 1230, alto: 1 + estiron(e, 'cape') }, em = { px: 1500, py: 1230, alto: 1 + estiron(e, 'mama') }; // los zapatos están pintados en el fondo: se estiran, no saltan
    e.pinta('1-capeA', { ...ec, j: jc(0), al: 1 - su(0.5, 1, c1) }); e.pinta('1-capeC', { ...ec, j: jc(1), al: su(0, 0.5, c1) });
    const jm = (q) => [[1460, 280, 170, 0.018 * S(A * 0.8 + 2) + (0.03 + 0.02 * S(A * 3.1)) * g, 1495, 420], [1447, 366, 26, 0, 1447, 366, 0, 5 * hm], q ? [1320, 520, 130, 0.10 * g * S(A * 5.2) + 0.02 * S(A), 1385, 650] : [1215, 640, 120, 0.05 * S(A * 1.5) + 0.07 * g * S(A * 2.6), 1370, 640], [1480, 560, 190, 0, 1480, 560, 0, -3 * aire(A, 1)], [1660, 1000, 160, 0.012 * S(A * 1.1), 1560, 700], [1690, 760, 60, 0.05 * S(A * 1.4), 1660, 700]];
    e.pinta('1-mamaA', { ...em, j: jm(0), al: 1 - su(0.5, 1, c1) }); e.pinta('1-mamaC', { ...em, j: jm(1), al: su(0, 0.5, c1) });
    e.pinta('1-mesa');
    // la cesta y lo que lleva dentro: al final se va con Caperucita
    const v = e.k('listo', 0, 0.65), llena = e.est.golpe ? Math.exp(-(A - e.est.golpe) * 6) * S((A - e.est.golpe) * 22) : 0;
    const t = { x: mez(0, -545, v), y: mez(0, 265, v) - 190 * S(v * Math.PI), esc: mez(1, 0.72, v), px: CESTA.x, py: CESTA.y, al: 1 - su(0.72, 1, v), alto: 1 - 0.06 * llena };
    e.pinta('sombra', { caja: [CESTA.x - 175, CESTA.y - 52, CESTA.x + 175, CESTA.y + 30], al: 0.75 * (1 - v) });
    e.pinta('o-cesta', { caja: cajaCesta(), ...t });
    const cosa = (c, o) => { const [, , w, h] = e.cajas[`o-${c.id}`], una = (x, y, k) => { const a = c.ancho * k, b = a * h / w; e.pinta(`o-${c.id}`, { caja: [x - a / 2, y - b / 2, x + a / 2, y + b / 2], ...o }); }; if (c.otra) una(c.px + c.otra[0] * c.ancho / c.w, c.py + c.otra[1], 0.94); una(c.px, c.py, 1); };
    for (const c of e.est.cosas) {
      if (c.en === 'vuela') { const k = su(0, 0.5, A - c.t); c.px = mez(c.de[0], c.dentro[0], k); c.py = mez(c.de[1], c.dentro[1], k) - 170 * S(k * Math.PI); c.ancho = mez(c.w * 1.1, c.dentro[2], k); if (k > 0.6) c.tapa = true; if (k >= 1) { c.en = 'dentro'; e.son.plop(); e.chispas(CESTA.x, 700, 12); e.est.golpe = e.est.salto = A; } }
      if (c.en === 'vuelve') { const k = su(0, 0.45, A - c.t); c.px = mez(c.de[0], c.x, k); c.py = mez(c.de[1], c.y, k); if (k >= 1) c.en = 'mesa'; }
      if (c.tapa) cosa(c, t);
    }
    e.pinta('o-cestaF', { caja: cajaCesta(), ...t });
    e.est.cosas.forEach((c, i) => {
      if (c.tapa) return; const n = su(0, 0.35, e.de('salen') - 0.25 - i * 0.22); if (n <= 0) return;
      const [, , w, h] = e.cajas[`o-${c.id}`], m = c.en === 'mano' ? 1.18 : 1 + 0.03 * S(A * 3 + i * 2); if (c.en !== 'vuela') c.ancho = c.w * mez(c.ancho / c.w || 1, m, 0.25) * 1;
      if (c.en !== 'mano' && c.en !== 'vuela') e.pinta('sombra', { caja: [c.px - c.w * 0.6, c.py + c.w * h / w * 0.32, c.px + c.w * (c.otra ? 1.4 : 0.6), c.py + c.w * h / w * 0.62], al: 0.7 * n });
      cosa(c, { px: c.px, py: c.py + c.w * h / w / 2, esc: n + 0.25 * S(n * Math.PI), bri: 0.06 + 0.06 * S(A * 4 + i) });
    });
    if (Math.random() < e.dt * 2.2) e.nace({ x: 250 + Math.random() * 700, y: 350 + Math.random() * 550, vx: 6, vy: 9, vida: 6, tam: 9, tipo: 0, color: [0.8, 0.7, 0.4], fuerza: 0.7, onda: 1 + Math.random() * 6 });
    if (Math.random() < e.dt * 1.6) e.son.chasca();
    e.velo = { rayo: [120, 60, 0.3, 1.05], rayoc: [1, 0.86, 0.55, 0.16], osc: 0.08 };
  },
};

// ---------------------------------------------------------------- 2. El camino del bosque
const CAMINO = [[-120, 1215, 1.02], [480, 1190, 1], [800, 1125, 0.78], [1080, 1040, 0.56], [1211, 990, 0.42], [1360, 922, 0.36], [1500, 878, 0.31], [1640, 832, 0.26], [1735, 750, 0.18]];
const PASOS = [0]; for (let i = 1; i < CAMINO.length; i++) PASOS.push(PASOS[i - 1] + Math.hypot(CAMINO[i][0] - CAMINO[i - 1][0], CAMINO[i][1] - CAMINO[i - 1][1]) / ((CAMINO[i][2] + CAMINO[i - 1][2]) / 2));
const TOTAL = PASOS.at(-1), donde = (u) => { let i = 0; while (i < PASOS.length - 2 && u > PASOS[i + 1]) i++; const k = lim((u - PASOS[i]) / (PASOS[i + 1] - PASOS[i])); return CAMINO[i].map((v, j) => mez(v, CAMINO[i + 1][j], k)); };
/** Hasta donde del camino apunta el dedo: el sitio mas cercano, sin volver atras. */
const apunta = (x, y, u) => { let mejor = u, d = 1e9; for (let q = u; q <= Math.min(TOTAL, u + 1500); q += 12) { const [a, b] = donde(q), z = Math.hypot(a - x, (b - y) * 0.8); if (z < d) { d = z; mejor = q; } } return mejor; };
const PAJAROS = [{ id: 'naranja', alto: 1, va: [-500, -420] }, { id: 'azul', alto: 1.15, va: [500, -520] }, { id: 'verde', alto: 0.92, va: [-420, -480] }, { id: 'rosa', alto: 0.85, va: [420, -620] }];
const RIO = [[930, 850], [985, 830], [1010, 790], [1040, 760], [900, 860], [1500, 1020], [1650, 1060], [1800, 1090], [1580, 1000], [1720, 1040]];
export const camino = {
  imgs: ['2-fondo', 'c-anda', 'c-lejos', 'c-espalda', '2-baranda', 'o-mariposa', ...PAJAROS.map((p) => `2-${p.id}`)],
  camara: [700, 640, 1.02],
  prepara(e) { e.est = { u: 0, meta: 0, paso: 0, vel: 0, pajaros: PAJAROS.map((p) => ({ ...p, pia: -9, sig: 1 + Math.random() * 3 })), mar: [1250, 700, 0] }; e.son.cama('arroyo', 0.05);
    e.sor = [petalos(e, 170, 960, 150, AMARILLO), petalos(e, 1720, 1230, 190, ROSA), petalos(e, 600, 950, 130, AMARILLO), petalos(e, 280, 720, 90, ROSA), rana(e, 960, 850, 90), rana(e, 1780, 1040, 120), humo(e, 1741, 400, 100), hojarasca(e, 1290, 640, 110)];
  },
  async guion(e) {
    const s = e.est; s.meta = PASOS[1]; e.camara(800, 700, 1.1, 5); await e.di(7);
    await e.hasta(() => s.u >= PASOS[1] - 2);
    const sigue = () => { const [x, y, k] = donde(s.u), z = 1.12 * k ** -0.42; return [x + 170 * k, y - 330 * k, z]; }; e.sigue = sigue;
    let quieta = e.A, dentro = false;
    const lleva = (x, y) => { const [a, b, k] = donde(s.u), antes = s.meta; s.meta = Math.max(s.meta, Math.abs(x - a) < 190 * k && Math.abs(y - b + 340 * k) < 400 * k ? Math.min(TOTAL, s.u + 90) : apunta(x, y, s.u)); if (s.meta > antes) quieta = e.A; }; // señalar a otro sitio no retrasa la ayuda
    e.al = { baja: (x, y) => { const p = s.pajaros.find((q) => { const c = e.cajas[`2-${q.id}`]; return Math.hypot((c[0] + c[2]) / 2 - x, (c[1] + c[3]) / 2 - y) < 95; }); if (p) { p.pia = e.A; e.son.pio(p.alto); e.chispas((e.cajas[`2-${p.id}`][0] + e.cajas[`2-${p.id}`][2]) / 2, e.cajas[`2-${p.id}`][1], 7, { v: 160, tam: 22 }); return true; } if (Math.hypot(s.mar[0] - x, s.mar[1] - y) < 90) { s.huye = e.A; e.son.brillo(); return true; } dentro = true; lleva(x, y); }, mueve: (x, y) => { if (dentro) { s.dedo = [x, y]; lleva(x, y); } }, sube: () => { dentro = false; s.meta = Math.min(s.meta, s.u + 260); } };
    const frases = (async () => { await e.di(8); await e.hasta(() => s.u > PASOS[3]); await e.di(9); })();
    await e.hasta(() => {
      if (e.dedo && dentro) lleva(...e.mundo(e.dedo)); // el dedo quieto sigue llevandola: la camara se mueve debajo
      const solo = e.A - quieta, [x, y, k] = donde(s.u), [x2, y2] = donde(Math.min(TOTAL, s.u + 420));
      e.mano = solo > 2.2 && s.vel < 20 && !e.habla('Narradora') ? [x + 40 * k, y - 60 * k, x2, y2 - 30 * k] : null; if (solo > 14) s.meta = Math.min(TOTAL, s.u + 330), quieta = e.A - 6;
      return s.u >= TOTAL - 4;
    });
    e.al = {}; e.mano = null; await frases; e.marca('callan'); e.sor = [buho(e, 200, 300, 220)]; e.son.aleteo(); e.son.cama('arroyo', 0.012); e.son.cama('viento', 0.10, 3); setTimeout(() => e.son.golpe(), 500);
    e.camara(1640, 640, 1.95, 6); await e.espera(0.7); await e.di(10);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, noche = e.k('callan', 0, 2.6), v = S(A * 0.9) + 0.5 * S(A * 2.1 + 1), viento = 1 + 1.4 * noche;
    e.pinta('2-fondo', { caja: [0, 0, 2000, 1333], j: [[120, 110, 170, 0.018 * v * viento, 180, 260], [560, 250, 120, 0.02 * S(A * 1.1) * viento, 440, 310], [880, 420, 110, 0.02 * S(A * 1.2 + 1) * viento, 760, 480], [1080, 270, 110, 0.02 * S(A + 2) * viento, 1230, 320], [1080, 570, 100, 0.018 * S(A * 1.3 + 3) * viento, 1230, 620], [1720, 100, 190, 0.015 * v * viento, 1800, 240], [1500, 1200, 170, 0.02 * S(A * 1.4) * viento, 1500, 1333], [980, 850, 60, 0, 0, 0, 0, 3 * S(A * 6)]] });
    // la casita echa humo
    if (Math.random() < dt * 2.4) e.nace({ x: 1741, y: 402, vx: 5, vy: -17, vida: 5, tam: 14, crece: 2.6, tipo: 0, suma: 0, color: [0.8, 0.82, 0.8], fuerza: 0.3, onda: 1 + Math.random() * 2 });
    if (Math.random() < dt * 9) { const [x, y] = RIO[Math.floor(Math.random() * RIO.length)]; e.nace({ x: x + Math.random() * 50 - 25, y: y + Math.random() * 26 - 13, vx: 8, vy: 4, vida: 0.7, tam: 17, tipo: 1, color: [0.75, 0.9, 1], fuerza: 0.8 - 0.6 * noche }); }
    if (Math.random() < dt * 1.3) e.nace({ x: Math.random() * 2000, y: -20, vx: -14 * viento, vy: 46, vida: 14, tam: 24, tipo: 2, suma: 0, color: noche > 0.3 ? [0.5, 0.27, 0.1] : [0.45, 0.6, 0.18], onda: 1 + Math.random() * 6 });
    if (Math.random() < dt * 3 * (1 - noche)) e.nace({ x: 500 + Math.random() * 1000, y: 200 + Math.random() * 700, vx: 5, vy: 10, vida: 5, tam: 11, tipo: 0, color: [0.8, 0.75, 0.35], fuerza: 0.6, onda: 1 + Math.random() * 6 });
    for (const [i, p] of s.pajaros.entries()) {
      const c = e.cajas[`2-${p.id}`], x = (c[0] + c[2]) / 2, y = c[3], vu = lim((e.de('callan') - 0.05 - i * 0.16) / 1.5);
      if (e.de('callan') < 0 && A > p.sig) { p.sig = A + 2 + Math.random() * 4; p.pia = A; if (!e.habla('Narradora') || Math.random() < 0.3) e.son.pio(p.alto); }
      const t = A - p.pia, canta = t < 0.7 ? S(t * 27) * (1 - t / 0.7) : 0, k = vu * vu;
      if (vu < 1) e.pinta(`2-${p.id}`, { px: x, py: y, x: p.va[0] * k, y: p.va[1] * vu - 60 * S(vu * 3.1), rot: 0.05 * canta + 0.03 * S(A * 1.3 + i) + 0.3 * vu * Math.sign(p.va[0]), alto: 1 + 0.06 * canta + (vu > 0 ? 0.28 * S(A * 34) : 0), esc: 1 - 0.35 * vu, al: 1 - su(0.8, 1, vu), y0: 0 });
    }
    // una mariposa que se posa cerca; al tocarla se escapa
    const h = s.huye ? lim((A - s.huye) / 1.6) : 0; s.mar = [mez(1130 + 190 * S(A * 0.37), 1500, h), 640 + 90 * S(A * 0.83) - 700 * h * h];
    if (noche < 1 && h < 1) { const a = 0.35 + 0.65 * Math.abs(S(A * 9)); for (const l of [-1, 1]) e.pinta('o-mariposa', { caja: [s.mar[0] - 42 * a, s.mar[1] - 30, s.mar[0] + 42 * a, s.mar[1] + 30], px: s.mar[0], py: s.mar[1], rot: 0.35 * S(A * 0.9), al: l > 0 ? 1 - noche : 0 }); }
    // Caperucita anda hacia donde la lleva el dedo; el camino la va haciendo pequena
    const quiere = s.u < s.meta - 3 ? 270 : 0; s.vel = mez(s.vel, quiere, 1 - Math.exp(-dt * 7)); s.u = Math.min(s.u + s.vel * dt, Math.max(s.meta, s.u)); const [x, y, k] = donde(s.u), m = lim(s.vel / 190);
    const antes = Math.floor(s.paso / Math.PI); s.paso += dt * 7.4 * m; if (Math.floor(s.paso / Math.PI) !== antes && A > 0.5) e.son.paso();
    const hc = noche, susto = e.k('callan', 0.3, 0.6) * (1 - e.k('callan', 0.6, 1.1));
    if (e.al.baja && s.vel < 60 && Math.random() < dt * 7) { const [a, b, q] = donde(Math.min(TOTAL, s.u + 120 + Math.random() * 620)); e.nace({ x: a, y: b, vy: -20 * q, vida: 1.1, tam: 40 * q + 10, tipo: 1, color: [1, 0.88, 0.4] }); }
    e.pinta('sombra', { caja: [x - 190 * k, y - 34 * k, x + 170 * k, y + 26 * k], al: 0.75 - 0.2 * m });
    const vista = x < 900 ? ['c-anda', 1.2, 330] : x < 1625 ? ['c-lejos', 1.3, 300] : ['c-espalda', 1.42, 280]; // de lado, alejándose o de espaldas: por donde va el camino
    s.av = (s.av || 0) + s.vel * dt * k; anda(e, vista[0], s.av, x, y - 22 * susto * k, k * vista[1], { ciclo: vista[2], onda: 0.05 * viento, alto: 1 + 0.005 * aire(A), rot: 0.02 * hc * S(A * 11) * susto });
    if (x > 1225) e.pinta('2-baranda');
    e.velo = { osc: 0.85 * noche, niebla: 0.75 * noche, rayo: [960, 40, -0.95, 0.85], rayoc: [1, 0.95, 0.6, 0.2 * (1 - noche)], luces: [[955, 300, 330, 0.16 * (1 - noche), [1, 0.95, 0.6]]] };
  },
};

// ---------------------------------------------------------------- 3. Unos ojos en la sombra
const HOJAS3 = (A, v) => [[250, 130, 130, 0.022 * v, 300, 0], [1050, 140, 150, 0.025 * S(A * 1.1 + 2), 1200, 60], [1760, 110, 150, 0.02 * S(A * 1.3), 1800, 0], [110, 1150, 150, 0.03 * S(A * 1.2 + 1), 100, 1333], [330, 1290, 110, 0.03 * S(A * 1.5), 330, 1360], [1850, 1080, 190, 0.022 * S(A * 1.15 + 3), 1860, 1333], [1420, 1240, 120, 0.03 * S(A * 1.4 + 4), 1420, 1340]];
export const ojos = {
  imgs: ['3-fondo', '3-tronco', '3-capeA', '3-capeC', '3-loboA', '3-loboC', '3-sCapeA', '3-sCapeC', '3-sLoboA'],
  camara: [1000, 740, 1],
  prepara(e) { e.est = { lh: 0, tapa: -9 }; e.son.cama('viento', 0.1);
    e.sor = [seta(e, 350, 920, 110), seta(e, 1710, 1190, 140), hojarasca(e, 250, 160, 210), hojarasca(e, 90, 1080, 170), buho(e, 1720, 220, 190), gracia(e, 660, 800, 200, 'cape', () => e.son.brinca())];
  },
  async guion(e) {
    const s = e.est; e.camara(960, 740, 1.04, 3); await e.espera(2.4); e.marca('ojos'); e.son.hojas(); e.camara(1230, 730, 1.14, 4); await e.di(11);
    let toca = false, desde = e.A; e.al.baja = (x, y) => { if (Math.hypot(x - 1550, y - 640) < 260) return toca = true; else if (!e.sor.some(([a, b, r]) => Math.hypot(a - x, b - y) < r)) { e.son.hojas(); e.chispas(x, y, 5, { tipo: 2, color: [0.3, 0.45, 0.14], v: 150 }); } };
    await e.hasta(() => { e.mano = e.A - desde > 1 ? [1550, 640] : null; if (Math.floor(e.A / 1.1) !== s.late) { s.late = Math.floor(e.A / 1.1); e.son.latido(); } return toca || e.A - desde > 14; });
    e.al = {}; e.mano = null; e.marca('sale'); e.son.hojas(); e.son.golpe(); setTimeout(() => e.son.grunye(), 350); e.tiembla(0.6); e.chispas(1550, 660, 24, { tipo: 2, color: [0.3, 0.42, 0.12], v: 520, tam: 44, vida: 1.3 }); e.camara(1060, 735, 1, 1.2);
    // ya fuera: si lo toca, grunye
    e.al.baja = (x, y) => { if (x > 930 && x < 1660 && y > 180 && y < 1080 && e.A - s.tapa > 1.8 && e.de('sale') > 1.6) { s.tapa = e.A; e.son.grunye(0.8); e.tiembla(0.5); return true; } };
    await e.espera(1.2); await e.di(12);
    e.camara(1180, 610, 1.4, 1.2); await e.di(13); e.camara(790, 740, 1.3, 1.6); await e.di(14); e.camara(760, 720, 1.45, 3); await e.di(15);
    e.camara(1150, 605, 1.42, 1.3); await e.di(16); e.al = {}; e.camara(1040, 690, 1.14, 3); const fin = e.di(17); await e.espera(2.6);
    e.marca('dientes'); e.son.grunye(1.1); e.son.golpe(); e.tiembla(1); e.camara(1060, 640, 1.42, 1.1); await fin; await e.espera(0.5);
  },
  dibuja(e) {
    const { A } = e, s = e.est, v = S(A * 0.9) + 0.5 * S(A * 2.1 + 1), hoja = HOJAS3(A, v), us = A - s.tapa, su9 = e.de('dientes');
    const rug = Math.max(e.k('dientes', 0, 0.09), su(0, 0.09, us) * (1 - su(1.35, 1.65, us))), sale = e.k('sale', 0.15, 1.25), hl = e.boca('Lobo'), hc = e.boca('Caperucita'); s.lh = mez(s.lh, e.habla('Lobo') ? 1 : 0, 0.05);
    e.pinta('3-fondo', { caja: [0, 0, 2000, 1333], j: hoja }); e.veladura({ niebla: 1, rayo: [1330, -260, -0.62, 0.12], rayoc: [1, 0.93, 0.62, 0.12 * (0.4 + 0.6 * e.k('sale', 0.5, 2))] });
    const lo = { x: 26 + 790 * (1 - sale) - 46 * rug, y: 26 * (1 - sale), px: 1640, py: 1060, esc: 0.965 + 0.03 * rug, rot: 0.006 * S(A * 0.9) - 0.02 * rug, alto: 1 + 0.006 * aire(A) };
    const cab = 0.022 * S(A * 0.8) + 0.045 * hl * S(A * 3) + 0.03 * s.lh * S(A * 2.1) - 0.05 * rug, t9 = Math.min(su9 < 0 ? 9 : su9, us > 0 ? us : 9);
    const jl = (q) => [[1110, 390, 170, cab, 1290, 420], [q ? 1122 : 1104, q ? 535 : 520, 62, 0.24 * hl * (1 - rug) - (q ? 0.1 * S(A * 17) * Math.exp(-3 * t9) : 0), 1190, 425], [q ? 985 : 1016, q ? 565 : 664, 130, 0.07 * S(A * 1.5) + 0.13 * s.lh * S(A * 2.7), 1250, 640], [1420, 440, 190, 0, 0, 0, 0, -7 * aire(A)], [1090, 250, 60, 0.07 * lim(S(A * 0.7 + 1) * 4 - 3) ** 2, 1100, 310]];
    if (sale > 0) { e.pinta('3-sLoboA', { ...lo, al: 0.9 * sale, alto: 1, rot: 0 }); e.pinta('3-loboA', { ...lo, j: jl(0), al: rug < 0.5 ? 1 : (1 - rug) * 2 }); e.pinta('3-loboC', { ...lo, j: jl(1), al: lim(rug * 2) }); }
    e.pinta('3-tronco', { j: hoja });
    const an = su(-0.3, 2.9, A), an2 = 1 - su(2.6, 3, A), b = Math.abs(S(A * 6.6)) * an2, sj = e.k('sale', 0.5, 0.65) * (1 - e.k('sale', 0.65, 1)), p = Math.floor(A * 6.6 / Math.PI); if (A < 2.8 && p !== s.p) { s.p = p; e.son.paso(); }
    const ca = { x: mez(420, 0, an) - 10 * sj - 18 * rug, y: mez(-395, 0, an) - b * 16 * mez(0.4, 1, an) - 26 * sj + salto(e, 'cape', 24), px: 690, py: 1215, esc: mez(0.4, 1, an) }, gi = { rot: 0.028 * S(A * 6.6) * an2 + 0.004 * S(A * 1.1) - 0.02 * rug * S(A * 31) * Math.exp(-2 * t9), alto: 1 + 0.004 * S(A * 2.1) };
    const jc = (q) => [[650, 545, 150, 0.02 * S(A * 0.9 + 1) + 0.03 * hc * S(A * 4), 640, 680], [668, q ? 604 : 598, 26, 0, 0, 0, 0, 7 * hc], [q ? 830 : 800, q ? 800 : 890, 110, 0.035 * S(A * 1.6) + 0.05 * an2 * S(A * 6.6), 790, 740], [460, 850, 90, 0.06 * S(A * 1.3) + 0.12 * hc * S(A * 3.1), 600, 780], [470, 1000, 130, 0.035 * S(A * 1.2 + 2) + 0.03 * an2, 560, 760], [870, 1010, 110, 0.035 * S(A * 1.35), 820, 760], [640, 790, 170, 0, 0, 0, 0, -3 * S(A * 2.1)]];
    e.pinta('3-sCapeA', { ...ca, y: ca.y + b * 16 + 26 * sj - salto(e, 'cape', 24), al: 1 - rug }); e.pinta('3-sCapeC', { ...ca, al: rug });
    e.pinta('3-capeA', { ...ca, ...gi, j: jc(0), al: rug < 0.5 ? 1 : (1 - rug) * 2 }); e.pinta('3-capeC', { ...ca, ...gi, j: jc(1), al: lim(rug * 2) });
    if (Math.random() < e.dt * 1.4) e.nace({ x: Math.random() * 2000, y: -20, vx: -18, vy: 52, vida: 14, tam: 26, tipo: 2, suma: 0, color: [0.5, 0.25, 0.08], onda: 1 + Math.random() * 6 });
    const abre = 1 - lim(S(A * 1.9) * 12 - 11);
    e.velo = { osc: 0.75 * su(0.5, 3.4, A) * (1 - e.k('sale', 0.3, 1.6)) + 0.16 * e.k('sale', 0, 1.5) + 0.4 * rug, ojos: [1551, 628, 19, e.k('ojos', 0.6, 1.4) * (1 - e.k('sale', 0.05, 0.3)) * abre] };
  },
};

// ---------------------------------------------------------------- 4. Las flores
const FLORES = [['margarita', 1170, 1215], ['amapola', 1350, 1110], ['campanilla', 1480, 1250], ['tulipan', 1200, 985], ['rosa', 1430, 975]];
export const flores = {
  imgs: ['4-fondo', '4-tronco', '4-capeA', '4-capeC', 'l-galopa', ...FLORES.map(([f]) => `o-${f}`)],
  camara: [700, 760, 1.3],
  prepara(e) { e.est = { ramo: 0, fl: FLORES.map(([id, x, y]) => ({ id, x, y })) }; e.son.cama('arroyo', 0.015);
    e.sor = [nina(e, 660, 700, 210), ...[[570, 420], [940, 630], [1440, 440], [1090, 575]].map(([x, y]) => [x, y, 95, () => { e.son.brillo(); e.chispas(x, y, 12, { tipo: 2, suma: 0, color: [1, 0.7, 0.3], v: 200, g: -160 }); }]), petalos(e, 200, 1110, 170, ROJO), petalos(e, 1780, 1200, 170, AMARILLO), buho(e, 1740, 380, 170), conPajaros(e, 250, 200, 220)];
  },
  async guion(e) {
    const s = e.est; e.camara(720, 790, 1.42, 6); await e.di(18); e.marca('nacen'); e.son.brillo(); e.camara(1060, 900, 1.42, 1.8);
    let quieta = e.A; const quedan = () => s.fl.filter((f) => !f.t), coge = (f) => { f.t = e.A; quieta = e.A; const n = 5 - quedan().length; e.son.nota(440 * 2 ** ([0, 2, 4, 7, 9][n - 1] / 12) * 2); e.son.coge(); e.chispas(f.x, f.y - 110, 12, { v: 200 }); };
    const cerca = (x, y) => { const f = quedan().map((q) => [Math.hypot(q.x - x, q.y - 80 - y), q]).filter(([d]) => d < 112).sort((a, b) => a[0] - b[0])[0]; if (f) coge(f[1]); return f; };
    e.al = { baja: (x, y) => { if (cerca(x, y)) return true; e.chispas(x, y, 5, { v: 120, tam: 20 }); }, mueve: cerca };
    const dicho = e.di(19);
    await e.hasta(() => { const q = quedan()[0]; e.mano = q && e.A - quieta > 3 && !e.habla('Narradora') ? [q.x, q.y - 80] : null; if (q && e.A - quieta > 12) coge(q); return s.fl.every((f) => f.t && e.A - f.t > 1); });
    e.al = {}; e.mano = null; await dicho; e.marca('pie'); e.son.brillo(); e.chispas(790, 640, 24, { v: 380 }); e.camara(690, 680, 1.42, 1.6); await e.espera(0.8); await e.di(20);
    e.marca('corre'); e.sor = []; e.son.cama('viento', 0.09); e.son.golpe(); e.camara(1080, 690, 1.24, 2); await e.di(21); await e.hasta(() => e.de('corre') > 5.4);
  },
  dibuja(e) {
    const { A } = e, s = e.est, v = S(A * 0.9) + 0.5 * S(A * 2.1 + 1), de = e.k('pie', 0.05, 0.55), hc = e.boca('Caperucita'), co = e.de('corre'), tarde = e.k('corre', 0, 2);
    e.pinta('4-fondo', { caja: [0, 0, 2000, 1333], j: [[250, 130, 130, 0.022 * v, 300, 0], [1050, 140, 150, 0.025 * S(A * 1.1 + 2), 1200, 60], [130, 1190, 170, 0.025 * S(A * 1.2 + 1), 130, 1333], [330, 1290, 110, 0.03 * S(A * 1.5), 330, 1360], [1850, 1160, 190, 0.02 * S(A * 1.15 + 3), 1860, 1333], [1330, 1240, 130, 0.025 * S(A * 1.4 + 4), 1330, 1340], [1120, 1230, 110, 0.03 * S(A * 1.3), 1120, 1340]] });
    if (co > 0) { // el lobo cruza por detras, cada vez mas cerca, y se pierde tras el arbol
      const k = lim(co / 5.2), g = co * 11, z = mez(0.5, 1.05, k), x = mez(-700, 760, k ** 1.15), y = mez(-95, 0, k);
      e.pinta('sombra', { caja: [1335 + x - 260 * z, 822 + y - 16 * z, 1335 + x + 260 * z, 822 + y + 18 * z], al: 0.7 });
      s.gu = (s.gu || 0) + Math.abs(x - (s.gx ?? x)); s.gx = x; anda(e, 'l-galopa', s.gu + co * 260, 1335 + x, 836 + y, 0.92 * z, { ciclo: 760, pies: 0.12, onda: 0.1 });
      if (Math.floor(g / Math.PI) !== s.p) { s.p = Math.floor(g / Math.PI); if (k < 1) { e.son.paso(); e.chispas(1335 + x - 200 * z, 820 + y, 4, { tipo: 2, color: [0.35, 0.5, 0.15], v: 160 * z, tam: 26 * z }); } }
    }
    e.pinta('4-tronco');
    s.ramo = mez(s.ramo, 0, 0.08);
    const jc = (q) => (q ? [[640, 500, 160, 0.022 * S(A * 0.9) + 0.03 * hc * S(A * 4), 650, 640], [670, 552, 24, 0, 0, 0, 0, 6 * hc], [790, 640, 110, 0.05 * S(A * 1.6), 750, 760], [840, 860, 100, 0.03 * S(A * 1.4 + 1), 800, 760], [460, 1020, 130, 0.035 * S(A * 1.2 + 2), 540, 760], [640, 760, 170, 0, 0, 0, 0, -3 * aire(A)]]
      : [[660, 600, 170, 0.028 * S(A * 0.9) + 0.03 * S(A * 0.5), 640, 740], [890, 800, 110, 0.05 * S(A * 1.7) - 0.16 * s.ramo, 780, 860], [350, 1090, 130, 0.02 * S(A * 1.1), 480, 1000], [630, 840, 150, 0, 0, 0, 0, -3 * aire(A)]]);
    e.pinta('sombra', { caja: [mez(330, 400, de), 1130, mez(1070, 900, de), 1255], al: 0.6 });
    const sube = S(de * Math.PI) * 26; const su4 = sube - salto(e, 'cape', 26); e.pinta('4-capeA', { j: jc(0), y: -su4, px: 660, py: 1220, alto: 1 + 0.12 * de, al: 1 - su(0.45, 0.9, de) }); e.pinta('4-capeC', { j: jc(1), y: -su4, px: 660, py: 1220, alto: mez(0.84, 1, de), al: su(0.1, 0.55, de) });
    s.fl.forEach((f, i) => {
      const n = su(0, 0.6, e.de('nacen') - i * 0.16); if (n <= 0) return; const [, , w, h] = e.cajas[`o-${f.id}`], alto = 190 * (0.8 + 0.2 * (f.y - 900) / 350), an = alto * w / h, k = f.t ? su(0, 0.7, A - f.t) : 0; if (k >= 1) { if (!f.ya) { f.ya = true; s.ramo = 1; e.son.plop(); e.chispas(868, 730, 9, { v: 190 }); } return; }
      const x = mez(f.x, 868, k), y = mez(f.y, 830, k) - 190 * S(k * Math.PI);
      if (!f.t) e.nace && Math.random() < e.dt * 1.1 && e.nace({ x: f.x + Math.random() * 80 - 40, y: f.y - Math.random() * 150, vy: -14, vida: 1, tam: 30, tipo: 1, color: [1, 0.9, 0.5] });
      e.pinta('sombra', { caja: [f.x - 46, f.y - 14, f.x + 46, f.y + 14], al: 0.55 * n * (1 - k) });
      e.pinta(`o-${f.id}`, { caja: [x - an / 2, y - alto, x + an / 2, y], px: x, py: y, esc: (n + 0.22 * S(n * Math.PI)) * mez(1, 0.42, k), rot: 0.07 * S(A * 1.8 + i) + 1.1 * S(k * Math.PI), bri: 0.08 + 0.06 * S(A * 4 + i) });
    });
    if (Math.random() < e.dt * 3) e.nace({ x: Math.random() * 1600, y: 200 + Math.random() * 800, vx: 5, vy: -8, vida: 5, tam: 11, tipo: 0, color: [0.8, 0.78, 0.4], fuerza: 0.6 * (1 - 0.7 * tarde), onda: 1 + Math.random() * 6 });
    if (Math.random() < e.dt * 0.8) e.nace({ x: Math.random() * 2000, y: -20, vx: -10, vy: 44, vida: 14, tam: 24, tipo: 2, suma: 0, color: [0.4, 0.5, 0.15], onda: 1 + Math.random() * 6 });
    e.velo = { osc: 0.42 * tarde, niebla: 0.5 * tarde, rayo: [1330, -260, -0.72, 0.1], rayoc: [1, 0.95, 0.65, 0.17 * (1 - 0.7 * tarde)] };
  },
};

// ---------------------------------------------------------------- 5. Toc, toc, toc
/** Lo que rodea la casa de la abuelita: el pozo, las rosas, la chimenea y el árbol. */
const casita = (e) => [[500, 700, 170, () => { e.son.chirria(); setTimeout(() => e.son.chof(), 700); e.chispas(520, 790, 14, { tipo: 0, suma: 0, color: [0.72, 0.88, 1], v: 240, tam: 15, g: 900 }); }], petalos(e, 1010, 850, 150, ROJO), petalos(e, 1870, 1130, 170, ROJO), humo(e, 1235, 180, 120), conPajaros(e, 150, 240, 240), petalos(e, 110, 950, 100, AMARILLO)];
const PUERTA = [1518, 628, 1697, 1068];
export const puerta = {
  imgs: ['5-fondo', '5-loboA', '5-loboC'],
  camara: [900, 640, 1],
  prepara(e) { e.est = { x: -1080, toc: -9, tocs: 0, dedo: 0, lh: 0 }; e.son.cama('viento', 0.05); e.sor = casita(e); },
  async guion(e) {
    const s = e.est; e.camara(1080, 700, 1.16, 6); await e.di(22);
    await e.hasta(() => s.x > -4); e.sor.push([1774, 720, 90, () => { e.son.campana(); e.chispas(1774, 740, 8, { v: 200 }); }], gracia(e, 1330, 880, 190, 'lobo', () => e.son.grunye(0.4))); e.camara(1470, 850, 1.75, 1.6); let quieta = e.A; const llama = () => { if (e.A - s.toc < 0.42) return; quieta = e.A; s.toc = e.A; s.tocs++; setTimeout(() => { e.son.toc(); e.tiembla(0.35); e.chispas(1640, 765, 8, { v: 170, tam: 26 }); }, 130); };
    e.al.baja = (x, y) => { if (x > 1440 && x < 1760 && y > 560 && y < 1130) { llama(); return true; } };
    await e.hasta(() => { e.mano = e.A - quieta > 0.9 ? [1612, 850] : null; if (e.A - quieta > 9) llama(); return s.tocs >= 3 && e.A - s.toc > 0.9; });
    e.al = {}; e.mano = null; e.marca('abuela'); e.camara(1290, 770, 1.8, 1.4); await e.espera(0.5); await e.di(23);
    e.marca('chis'); e.camara(1430, 780, 2, 1.2); await e.di(24); e.camara(1290, 770, 1.8, 1.3); await e.di(25);
    e.marca('abre'); e.sor = casita(e); e.son.chirria(); e.camara(1500, 850, 1.5, 1.8); await e.espera(1.1); e.marca('entra'); await e.espera(1.5); e.marca('cierra'); e.son.toc(); e.tiembla(0.3); await e.espera(0.7);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, hl = e.boca('Lobo'), ha = e.boca('Abuela'), chis = e.k('chis', 0, 0.35), ent = e.k('entra', 0, 1.3), ab = e.k('abre', 0, 0.9) * (1 - e.k('cierra', 0, 0.12)); s.lh = mez(s.lh, e.habla('Lobo') ? 1 : 0, 0.06);
    const v = S(A * 0.9) + 0.5 * S(A * 2.1 + 1);
    e.pinta('5-fondo', { caja: [0, 0, 2000, 1333], j: [[150, 130, 170, 0.018 * v, 180, 300], [640, 180, 150, 0.018 * S(A * 1.1), 650, 330], [100, 1180, 170, 0.025 * S(A * 1.2), 100, 1333], [1850, 1220, 130, 0.022 * S(A * 1.3 + 2), 1850, 1333], [1040, 960, 90, 0.02 * S(A * 1.4), 1000, 1050], [1774, 720, 60, 0.05 * S(A * 1.2), 1774, 640]] });
    if (Math.random() < dt * 3) e.nace({ x: 1222, y: 175, vx: 9, vy: -26, vida: 5, tam: 26, crece: 3, tipo: 0, suma: 0, color: [0.62, 0.55, 0.56], fuerza: 0.35, onda: 1 + Math.random() * 2 });
    // la puerta se abre: detras, oscuridad
    if (ab > 0) e.pinta('negro', { caja: [PUERTA[2] - (PUERTA[2] - PUERTA[0]) * ab, PUERTA[1], PUERTA[2], PUERTA[3]], al: 0.97 });
    // el lobo llega andando a dos patas
    if (A > 0.8 && s.x < 0) s.x = Math.min(0, s.x + 230 * dt * (s.x > -120 ? Math.max(0.25, -s.x / 120) : 1)); const an = s.x < -3 ? lim(-s.x / 90) : ent > 0 && ent < 1 ? 1 : 0, g = A * 5.4, z = S(g); if (s.cx < -4 && Math.floor(g / Math.PI) !== s.p) { s.p = Math.floor(g / Math.PI); e.son.paso(); }
    const t = A - s.toc, golpe = t < 0.36 ? S(t / 0.36 * Math.PI) : 0, lejos = mez(0.86, 1, su(-1080, -200, s.x)), lo = { x: s.x + 150 * ent, y: -Math.abs(z) * 9 * an - 48 * ent - 70 * S(su(0.3, 0.9, ent) * Math.PI) + salto(e, 'lobo', 24), px: 1240, py: 1165, esc: lejos * (1 - 0.13 * ent), rot: 0.022 * z * an + 0.006 * S(A * 0.9) + 0.05 * ent, alto: 1 + 0.006 * aire(A), bri: -0.95 * su(0.35, 0.85, ent) };
    const jl = (q) => [[1500, 740, 130, 0.025 * S(A * 0.8) + 0.05 * hl * S(A * 3) + 0.03 * s.lh * S(A * 2) + 0.05 * golpe, 1420, 780], [q ? 1490 : 1520, q ? 800 : 805, 42, (q ? 0.1 : 0.2) * hl, 1470, 760], [1620, 770, 100, 0.03 * S(A * 1.6) - 0.24 * golpe + 0.1 * an * z, 1480, 850], [q ? 1480 : 1410, q ? 800 : 960, q ? 60 : 110, (q ? 0.03 : 0.05) * S(A * 1.5) + 0.2 * an * z * (q ? 0 : 1), 1330, 840], [1110, 1060, 130, 0.09 * S(A * 1.3) + 0.08 * z * an, 1230, 960], [1240, 1130, 85, 0.24 * z * an, 1260, 1010, 0, -16 * Math.max(0, z) * an], [1385, 1120, 85, -0.24 * z * an, 1340, 1000, 0, -16 * Math.max(0, -z) * an], [1340, 820, 170, 0, 0, 0, 0, -4 * aire(A)]];
    const al = 1 - su(0.8, 1, ent); if (al > 0) {
      const sx = 1310 + lo.x;
      e.pinta('sombra', { caja: [sx - 190, 1130, sx + 190, 1192], al: 0.8 * (1 - ent) });
      e.pinta('5-loboA', { ...lo, j: jl(0), al: al * (1 - su(0.5, 1, chis)) }); e.pinta('5-loboC', { ...lo, j: jl(1), al: al * su(0, 0.5, chis) });
    }
    if (Math.random() < dt * 0.9) e.nace({ x: Math.random() * 1200, y: -20, vx: 12, vy: 48, vida: 14, tam: 26, tipo: 2, suma: 0, color: [0.55, 0.36, 0.1], onda: 1 + Math.random() * 6 });
    const abu = e.k('abuela', 0, 0.6);
    e.velo = { luces: [[1195, 770, 105 + 60 * abu, (0.12 + 0.25 * abu + 0.35 * ha) * (0.9 + 0.1 * S(A * 9)), [1, 0.7, 0.25]], [600, 520, 420, 0.13, [1, 0.6, 0.25]]] };
  },
};

// ---------------------------------------------------------------- 5 bis. La sombra en la pared
const VELA = [1079, 446];
/** Lo que hay en el dormitorio para tocar: la luna, los ovillos, la vela y los retratos. */
const cuarto = (e) => [tilin(e, 400, 200, 190, NOCHE), ovillos(e, 230, 710, 140), ovillos(e, 120, 1040, 150), fogata(e, 1079, 460, 80), tilin(e, 1070, 250, 90, [659, 784]), tilin(e, 1810, 220, 90, [784, 659])];
const alcoba = (e, luz = 1) => { // el dormitorio: la vela, las cortinas y la luna
  const { A } = e, f = 0.85 + 0.15 * S(A * 9) * S(A * 5.3);
  e.pinta('6-fondo', { caja: [0, 0, 2000, 1333], j: [[1079, 440, 26, 0.06 * S(A * 7), 1079, 470], [260, 350, 120, 0.012 * S(A), 280, 30], [650, 350, 110, 0.012 * S(A * 1.1 + 1), 640, 30]] });
  if (Math.random() < e.dt * 1.5) e.nace({ x: 330 + Math.random() * 330, y: 300 + Math.random() * 700, vx: 4, vy: 6, vida: 6, tam: 9, tipo: 0, color: [0.4, 0.5, 0.75], fuerza: 0.6, onda: 1 + Math.random() * 6 });
  return [[...VELA, 60, 0.45 * f * luz, [1, 0.7, 0.25]], [...VELA, 420, 0.13 * f * luz, [1, 0.6, 0.25]], [470, 260, 420, 0.1, [0.35, 0.5, 1]]];
};
const lobaCama = (e, q, m = 0) => { const { A } = e; return q ? [[1420, 410, 190, 0.02 * S(A * 19) * Math.exp(-2 * Math.max(0, e.de('ruge'))) + 0.02 * S(A), 1450, 640], [1410, 560, 60, 0.12 * S(A * 15) * Math.exp(-2.4 * Math.max(0, e.de('ruge'))), 1450, 500], [1200, 450, 110, 0.07 * S(A * 3), 1290, 620], [1690, 440, 110, 0.07 * S(A * 3 + 1), 1690, 620]]
  : [[1500, 420, 190, 0.018 * S(A * 0.9) + 0.02 * m * S(A * 3.3), 1520, 640], [1445, 600, 55, 0.05 * m, 1500, 560, 0, 5 * m], [1290, 612, 50, 0.05 * S(A * 1.3), 1330, 640], [1570, 645, 50, 0.04 * S(A * 1.1 + 2), 1600, 660]]; };
export const abuela = {
  imgs: ['6-fondo', '6-abuelaD', '6-abuelaE', '6-sombra', '6-loboA'],
  camara: [1500, 560, 1.6],
  prepara(e) { e.est = {}; e.son.cama('fuego', 0.02); e.sor = cuarto(e); },
  async guion(e) {
    e.camara(1330, 560, 1.3, 3); await e.espera(1.2); const f = e.di(26); await e.espera(0.7); e.marca('sombra'); e.son.golpe(); e.camara(1200, 520, 1.12, 2.4); await e.espera(1.3); e.marca('susto'); e.son.grunye(1.1); e.tiembla(0.5); await f;
    e.marca('nam'); e.son.bocado(); e.tiembla(1.6); await e.espera(0.25); await e.di(27);
    e.camara(1440, 540, 1.5, 0.01); e.marca('ojos'); e.son.latido(); const g = e.di(28); await e.espera(2.2); e.marca('vela'); e.camara(1440, 520, 1.95, 6); await g; await e.espera(0.4);
  },
  dibuja(e) {
    const { A } = e, nam = e.k('nam', 0, 0.14), vela = 1 - nam + e.k('vela', 0, 1.6), l = alcoba(e, vela), so = e.k('sombra', 0, 2.2), su5 = e.k('susto', 0, 0.3), no = e.de('nam') > 0.2;
    if (!no) {
      e.pinta('6-sombra', { px: 1000, py: 760, esc: 0.62 + 0.42 * so, x: -70 * (1 - so), al: 0.95 * so, rot: 0.02 * S(A * 2), j: [[1330, 260, 130, 0.07 * S(A * 3.1), 1180, 330], [1220, 150, 150, 0.03 * S(A * 2.3), 1100, 330]] });
      const j = [[1530, 420, 170, 0.02 * S(A * 1.1) + 0.02 * su5 * S(A * 26), 1520, 580], [1500, 620, 170, 0, 0, 0, 0, -3 * aire(A)]]; e.pinta('6-abuelaD', { j, al: 1 - su(0.5, 1, su5) }); e.pinta('6-abuelaE', { j, y: -10 * S(su5 * Math.PI), al: su(0, 0.5, su5) });
    } else e.pinta('6-loboA', { j: lobaCama(e, 0), al: e.k('ojos', 0.2, 1.6), y: 14 * (1 - e.k('vela', 0, 1)) });
    const ab = 1 - lim(S(A * 1.9) * 12 - 11);
    e.velo = { luces: l, fin: no ? 1 - e.k('ojos', 0, 0.8) : nam, osc: no ? 1.55 - 0.95 * e.k('vela', 0, 1.6) : 0.2 + 0.25 * so, ojos: [1475, 498, 26, no ? e.k('ojos', 0.3, 1.2) * (1 - e.k('vela', 0.3, 1.4)) * ab : 0] };
  },
};

// ---------------------------------------------------------------- 6. Que orejas tan grandes
export const orejas = {
  imgs: ['6-fondo', '6-capeA', '6-capeC', '6-loboA', '6-loboC'],
  camara: [760, 640, 1.15],
  prepara(e) { e.est = { x: -430, or: 0, oj: 0, bo: 0 }; e.son.cama('viento', 0.05); e.son.chirria(); e.sor = cuarto(e); },
  async guion(e) {
    const s = e.est; e.camara(720, 690, 1.25, 4); await e.di(29); e.sor.push(nina(e, 590, 700, 180)); e.camara(1180, 600, 1.2, 4); await e.di(30);
    const toca = async (n, sitios, cam) => { // brilla lo que toca mirar; al tocarlo, crece
      e.camara(...cam, 1.3); let ya = false; const t = e.A; e.al.baja = (x, y) => { if (sitios.some(([a, b, r]) => Math.hypot(a - x, b - y) < r)) return ya = true; };
      await e.hasta(() => { const q = sitios[Math.floor((e.A - t) / 1.8) % sitios.length]; e.mano = e.A - t > 1 ? [q[0], q[1]] : null; if (Math.floor(e.A / 1.2) !== s.l) { s.l = Math.floor(e.A / 1.2); e.son.latido(); } return ya || e.A - t > 11; });
      e.al = {}; e.mano = null; e.marca(n); e.son.brinca(); sitios.forEach(([a, b]) => e.chispas(a, b, 8, { v: 220 })); await e.espera(0.6);
    };
    const cape = [760, 610, 1.42], lobo = [1450, 520, 1.75];
    await toca('or', [[1392, 345, 95], [1650, 365, 95]], [1480, 480, 1.7]); e.camara(...cape, 1.1); await e.di(31); e.camara(...lobo, 1); await e.di(32);
    await toca('oj', [[1429, 497, 75], [1522, 497, 75]], [1480, 500, 1.85]); e.camara(...cape, 1.1); await e.di(33); e.camara(...lobo, 1); await e.di(34);
    await toca('bo', [[1440, 600, 110]], [1460, 540, 1.95]); e.camara(1080, 600, 1.2, 1.6); await e.di(35);
    e.marca('ruge'); e.son.grunye(1.3); e.son.golpe(); e.tiembla(1.2); e.camara(1330, 520, 1.5, 0.5); await e.espera(0.9);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, l = alcoba(e), hc = e.boca('Caperucita'), hl = e.boca('Lobo'), ru = e.k('ruge', 0, 0.1), bota = (n) => { const t = e.de(n); return t < 0 ? 0 : 1 - Math.exp(-t * 5) * Math.cos(t * 13); }, or = bota('or'), oj = bota('oj'), bo = bota('bo');
    const j = lobaCama(e, 0, hl); j[1][3] += 0.1 * bo; j[1][8] = 1 + 0.45 * bo;
    j.push([1396, 340, 62, 0.05 * S(A * 2.3) * or, 1408, 392, 0, 0, 1 + 0.75 * or], [1648, 352, 62, -0.05 * S(A * 2.1) * or, 1632, 408, 0, 0, 1 + 0.75 * or], [1429, 497, 40, 0, 1429, 497, 0, 0, 1 + 0.6 * oj], [1522, 497, 40, 0, 1522, 497, 0, 0, 1 + 0.6 * oj]);
    e.pinta('6-loboA', { j, al: 1 - ru }); e.pinta('6-loboC', { j: lobaCama(e, 1), al: ru, px: 1450, py: 690, esc: 1 + 0.06 * e.k('ruge', 0, 0.5) });
    if (s.x < 0) s.x = Math.min(0, s.x + 125 * dt); const an = lim(-s.x / 40), g = A * 5.2, z = S(g); if (s.cx < -4 && Math.floor(g / Math.PI) !== s.p) { s.p = Math.floor(g / Math.PI); e.son.paso(); }
    const ca = { x: s.x - 20 * ru, y: -Math.abs(Math.cos(g)) * 9 * an - 14 * S(e.k('ruge', 0, 0.35) * Math.PI) + salto(e, 'cape', 26), px: 580, py: 1235, rot: 0.02 * z * an + 0.004 * S(A) + 0.004 * S(A * 23) * (0.4 + ru), alto: 1 + 0.004 * aire(A) };
    const jc = (q) => [[580, 510, 150, 0.022 * S(A * 0.9) + 0.03 * hc * S(A * 4), 580, 620], [607, q ? 571 : 565, 22, 0, 0, 0, 0, 6 * hc], q ? [780, 620, 100, 0.09 * S(A * 7), 690, 700] : [700, 860, 100, 0.04 * S(A * 1.5) + 0.09 * z * an, 670, 740], [400, 1000, 110, 0.04 * S(A * 1.3) + 0.04 * z * an, 470, 800], [545, 1200, 70, 0.14 * z * an, 550, 1090, 0, -12 * Math.max(0, z) * an], [630, 1190, 70, -0.14 * z * an, 620, 1090, 0, -12 * Math.max(0, -z) * an], [560, 760, 150, 0, 0, 0, 0, -3 * aire(A)]];
    e.pinta('sombra', { caja: [400 + s.x, 1190, 780 + s.x, 1268], al: 0.9 }); e.pinta('6-capeA', { ...ca, j: jc(0), al: 1 - ru }); e.pinta('6-capeC', { ...ca, j: jc(1), al: ru });
    e.velo = { luces: [...l, [1476, 500, 150, 0.16 * e.k('oj', 0, 0.4) * (0.8 + 0.2 * S(A * 5)) * (1 - ru), [0.9, 0.55, 0.2]]], osc: 0.55 - 0.15 * ru };
  },
};

// ---------------------------------------------------------------- 7. El salto
const lobaDuerme = (e, k = 0) => { const { A } = e, r = S(A * 1.9); return [[720, 950, 130, 0.018 * r, 800, 1060], [815, 955, 45, 0.05 * r, 780, 990], [1030, 1010, 150, 0, 1030, 1130, 0, 0, 1.03 + 0.035 * r], [980, 960, 62, 0, 0, 0, 10 * S(A * 5) * k, -30 * k * Math.abs(S(A * 4.1))], [1100, 975, 62, 0, 0, 0, 12 * S(A * 4.4 + 1) * k, -28 * k * Math.abs(S(A * 5.3 + 1))], [1300, 1160, 110, 0.05 * S(A * 1.3), 1180, 1150]]; };
/** La barriga del lobo dormido: si la tocan, ronca más fuerte y se mueve. */
const panza = (e) => [1010, 1000, 190, () => { e.est.pz = e.A; e.son.ronca(); e.son.brinca(); }], meneo = (e) => (e.est.pz ? 0.9 * Math.exp(-1.6 * (e.A - e.est.pz)) : 0);
const zetas = (e, al = 1) => { for (let i = 0; i < 3; i++) { const k = (e.A * 0.3 + i / 3) % 1; e.pinta('zeta', { caja: [830, 850, 890, 910], x: 130 * k + 16 * S(k * 9), y: -210 * k, px: 860, py: 880, esc: 0.5 + 0.9 * k, rot: 0.2 * S(k * 8), al: al * S(k * Math.PI) }); } };
const ronca = (e) => { const n = Math.floor((e.A * 1.9 + 1.2) / 6.283); if (n !== e.est.ron) { e.est.ron = n; e.son.ronca(); } };
export const zarpazo = {
  imgs: ['7-fondo'], camara: [1003, 600, 1], oscura: true, // dura un suspiro: sin sorpresas
  prepara(e) { e.est = {}; e.son.golpe(); e.son.grunye(1.3); e.tiembla(1.4); },
  async guion(e) {
    e.camara(1003, 640, 1.35, 2.2); for (let i = 0; i < 26; i++) e.nace({ x: 300 + Math.random() * 1400, y: 300 + Math.random() * 700, vx: Math.random() * 160 - 80, vy: -90 + Math.random() * 120, g: 40, vida: 3, tam: 15, tipo: 0, suma: 0, color: [0.8, 0.8, 0.78], onda: 1 + Math.random() * 6 });
    await e.di(36); e.camara(1003, 655, 2.6, 0.5); e.son.aire(1); e.tiembla(1.3); await e.espera(0.35); e.marca('negro'); await e.espera(0.2);
  },
  dibuja: (e) => fauces(e),
};
/** El lobo, saltando hacia ella con la boca abierta. */
function fauces(e) {
  const { A } = e, hl = e.boca('Lobo'), t = Math.exp(-A * 1.5);
  e.pinta('7-fondo', { caja: [0, 0, 2000, 1333], j: [[1003, 380, 210, 0.03 * S(A * 21) * (0.4 + t) + 0.02 * S(A * 3), 1010, 700, 0, 0, 1.05], [1003, 655, 95, 0, 1003, 590, 0, 0, 1.06 + 0.14 * hl], [470, 540, 140, 0.09 * S(A * 6), 700, 620], [1560, 440, 140, -0.09 * S(A * 6 + 1), 1300, 600], [1270, 270, 60, 0.1 * S(A * 8), 1210, 260]] });
  e.velo = { osc: 0.4, fin: e.k('negro', 0, 0.12) };
}
export const nam = {
  imgs: ['7-fondo', '5-fondo', '8-loboA'], camara: [1003, 650, 2.3],
  prepara(e) { e.est = {}; e.son.grunye(1.3); e.tiembla(1.2); e.sor = [...casita(e), panza(e)]; },
  async guion(e) {
    e.camara(1003, 655, 4.4, 1.3); await e.espera(1.1); e.marca('negro'); e.son.bocado(); await e.espera(0.4); await e.di(37);
    e.marca('fuera'); e.camara(1000, 700, 1.05, 0.01); await e.espera(0.1); e.camara(930, 950, 1.5, 7); e.son.cama('viento', 0.05); await e.di(38); await e.espera(1);
  },
  dibuja(e) {
    const { A } = e; if (e.de('fuera') < 0) return fauces(e);
    ronca(e); e.pinta('5-fondo', { caja: [0, 0, 2000, 1333], j: [[150, 130, 170, 0.018 * S(A), 180, 300], [100, 1180, 170, 0.025 * S(A * 1.2), 100, 1333], [1850, 1220, 130, 0.022 * S(A * 1.3 + 2), 1850, 1333]] });
    e.pinta('sombra', { caja: [560, 1130, 1400, 1250], al: 0.8 }); e.pinta('8-loboA', { j: lobaDuerme(e, 0.35 + meneo(e)) }); zetas(e);
    e.velo = { osc: 0.95, niebla: 0.35, fin: 1 - e.k('fuera', 0, 1.6), luces: [[1000, 900, 520, 0.09, [0.35, 0.5, 0.9]]] };
  },
};

// ---------------------------------------------------------------- 8. El cazador
const DENTRO = [[985, 985], [1042, 1000], [1098, 1008], [1012, 962], [1068, 970], [1040, 940]]; // donde se queda cada una
const PIEDRAS = [[230, 1120], [345, 1185], [462, 1238], [625, 1228], [775, 1240], [925, 1250]];
export const cazador = {
  imgs: ['5-fondo', '8-loboA', '8-loboC', '8-loboD', '8-loboE', '8-capeC', '8-abuelaC', 'z-corre', 'l-piedras', '8-cazB', '8-cazC', '8-cazD', '8-dosD', '8-ocultos1', '8-ocultos2', 'o-tijeras', 'o-aguja', 'o-piedra1', 'o-piedra2', 'o-piedra3', 'o-piedra4', 'o-piedra5', 'o-piedra6'],
  camara: [1100, 760, 1.1],
  prepara(e) { e.est = { cx: -620, cosido: 0, corte: 0, ct: -9, bulto: 0, bt: -9, lx: 0, camp: -9, pi: PIEDRAS.map(([x, y], i) => ({ id: `piedra${i + 1}`, x, y, px: x, py: y, en: 'suelo' })) }; e.son.cama('viento', 0.04); e.sor = [...casita(e), panza(e)]; },
  async guion(e) {
    const s = e.est; e.camara(1560, 720, 1.6, 2.6); const f = e.di(39); let suena = 0, t = e.A; const toca = () => { if (e.A - s.camp < 0.35) return; s.camp = t = e.A; suena++; e.son.campana(); e.chispas(1774, 730, 9, { v: 260 }); };
    e.al.baja = (x, y) => { if (x > 1660 && x < 1890 && y > 560 && y < 900) { toca(); return true; } };
    await e.hasta(() => { e.mano = e.A - t > 1.6 ? [1774, 790] : null; if (e.A - t > 9) toca(); return suena >= 3; }); e.al = {}; e.mano = null; await f; await e.espera(0.5);
    e.marca('viene'); e.camara(560, 760, 1.35, 1.8); await e.hasta(() => s.cx > -160); e.sor.push(gracia(e, 370, 640, 160, 'caz', () => e.son.rie(0.6))); await e.di(40); e.marca('mueve'); e.camara(960, 960, 1.75, 1.6); await e.di(41);
    // las tijeras: un toque, un corte
    e.sor = e.sor.filter((q) => q[0] !== 1010 || q[1] !== 1000); e.marca('tijeras'); const g = e.di(42); t = e.A; const corta = () => { if (e.A - s.ct < 0.5 || s.corte >= 4) return; s.corte++; s.ct = t = e.A; e.son.tijera(); };
    e.al = { baja: (x, y) => { if (Math.hypot(x - 1030, y - 1000) < 260) { corta(); return true; } }, mueve: (x, y) => { if (Math.abs(y - 1000) < 230 && x > 960 + s.corte * 55) corta(); } }; // a toques, o pasando el dedo por la línea
    await e.hasta(() => { e.mano = e.A - t > 1.5 && s.corte < 4 ? [930 + s.corte * 55, 990, 1130, 990] : null; if (e.A - t > 7) corta(); return s.corte >= 4 && e.A - s.ct > 0.7; }); e.al = {}; e.mano = null; await g;
    e.marca('salen'); e.son.plop(); e.son.brillo(); e.chispas(1020, 960, 40, { v: 620 }); e.camara(960, 800, 1.3, 1); await e.di(43); await e.espera(0.4);
    e.camara(400, 690, 2.05, 1.1); await e.espera(0.8); e.marca('chis'); await e.di(44); e.marca('piedras'); e.sor.push(nina(e, 1420, 760, 130), gracia(e, 1660, 720, 140, 'abuela', () => e.son.rie(0.85))); e.arriba(true); e.camara(800, 1000, 1.36, 1.6);
    // seis piedras, contadas
    let cuenta = e.di(45), cogida = null; t = e.A; const quedan = () => s.pi.filter((p) => p.en === 'suelo'), mete = (p) => { p.en = 'vuela'; p.t = e.A; p.de = [p.px, p.py]; const n = 55 + s.pi.filter((q) => q.en !== 'suelo').length - 1; cuenta = cuenta.then(() => e.di(n)); };
    e.al = {
      baja: (x, y) => { cogida = quedan().map((p) => [Math.hypot(p.px - x, p.py - y), p]).filter(([d]) => d < 105).sort((a, b) => a[0] - b[0])[0]?.[1] || null; if (cogida) { t = e.A; cogida.d = [cogida.px - x, cogida.py - y]; e.son.coge(); return true; } },
      mueve: (x, y) => { if (cogida) { t = e.A; cogida.px = x + cogida.d[0]; cogida.py = y + cogida.d[1]; } },
      sube: () => { const p = cogida; cogida = null; if (!p) return; if (Math.hypot(p.px - p.x, p.py - p.y) < 14 || Math.hypot(p.px - 1040, p.py - 1000) < 250) mete(p); else { p.px = p.x; p.py = p.y; e.son.coge(); } },
    };
    await e.hasta(() => { const p = quedan()[0]; e.mano = p && !cogida && e.A - t > 3 && !e.habla('Narradora') ? [p.px, p.py, 1040, 1000] : null; if (p && !cogida && e.A - t > 13) { t = e.A; mete(p); } return s.pi.every((q) => q.en === 'dentro'); });
    e.al = {}; e.mano = null; await cuenta; e.arriba(false); e.son.brillo();
    e.marca('cose'); e.camara(1020, 985, 2.4, 1.2); const cosen = e.di(46); await e.espera(0.8); t = e.A; let agarra = false; // cose ella: el hilo sigue al dedo
    const hila = (x) => { const k = lim((x - 900) / 230); if (k > s.cosido) { s.cosido = Math.min(k, s.cosido + 0.09); t = e.A; } };
    e.al = { baja: (x, y) => { agarra = true; if (Math.abs(y - 1000) < 260) { s.cosido = Math.min(1, s.cosido + 0.09); t = e.A; hila(x); return true; } }, mueve: (x) => { if (agarra) hila(x); }, sube: () => { agarra = false; } };
    await e.hasta(() => { const x = 910 + 240 * s.cosido; e.mano = !agarra && e.A - t > 1.6 && s.cosido < 1 ? [x, 1000, 1160, 1000] : null; if (e.A - t > 6) s.cosido = Math.min(1, s.cosido + e.dt * 0.35); return s.cosido >= 1; }); e.al = {}; e.mano = null; e.son.brillo(); await cosen; await e.espera(0.3); e.marca('esconden'); e.sor = casita(e); await e.espera(0.5);
    e.marca('despierta'); e.camara(900, 760, 1.12, 1); e.son.clonc(); e.son.golpe(); e.tiembla(0.6); await e.espera(0.9); e.camara(1020, 660, 1.5, 1.4); await e.di(47);
    e.marca('anda'); e.camara(800, 720, 1.12, 3); e.al.baja = (x, y) => { if (Math.abs(x - 1100 - s.lx) < 270 && y > 420) { s.bt = e.A; e.son.clonc(); e.tiembla(0.25); return true; } }; await e.di(48); await e.di(49); await e.hasta(() => s.lx < -1420); e.marca('rien'); e.son.brillo(); e.chispas(420, 640, 26, { v: 420 }); e.camara(450, 760, 1.7, 1.2); await e.espera(1.8);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, noche = 1 - e.k('salen', 0, 2.2), sal = e.de('salen'), chi = e.k('chis', 0, 0.3), cose = su(0.1, 0.95, s.cosido), esc = e.k('esconden', 0, 0.4), des = e.k('despierta', 0, 0.25), z7 = 0.25 * S(A * 11) * Math.exp(-1.6 * Math.max(0, A - s.camp)) * (s.camp > 0 ? 1 : 0);
    e.pinta('5-fondo', { caja: [0, 0, 2000, 1333], j: [[1774, 740, 75, z7 + 0.02 * S(A), 1774, 640], [150, 130, 170, 0.018 * S(A), 180, 300], [640, 180, 150, 0.018 * S(A * 1.1), 650, 330], [100, 1180, 170, 0.025 * S(A * 1.2), 100, 1333], [1850, 1220, 130, 0.022 * S(A * 1.3 + 2), 1850, 1333]] });
    const hz = e.boca('Cazador'), ha = e.habla('Narradora') ? 0.4 : 0;
    if (esc > 0) { const b = e.k('rien', 0, 0.2), h = (f) => -Math.abs(S(A * 6 + f)) * 16 * b; for (const [n, f, cx] of [['8-ocultos1', 0, 300], ['8-ocultos2', 1.5, 640]]) e.pinta(n, { al: esc, y: h(f), px: cx, py: 970, rot: 0.012 * S(A * 1.4 + f), j: [[cx, 610, 90, 0.05 * S(A * 1.9 + f), cx, 720]] }); }
    // el lobo tumbado: entero, con las dos dentro, abierto y otra vez cosido
    const sale = sal >= 0 && chi < 1, abu = su(0.15, 0.75, sal), cap = su(0, 0.55, sal), pasa = 1 + 0.12 * S(cap * Math.PI);
    if (sale) { const b = A * 7; e.pinta('8-abuelaC', { y: 270 * (1 - abu) - 14 * Math.abs(S(b)) * abu, al: su(0.1, 0.3, sal) * (1 - chi), j: [[1190, 660, 90, 0.05 * S(A * 3), 1190, 740], [1050, 670, 80, 0.16 * S(b), 1110, 760], [1345, 680, 80, -0.16 * S(b), 1280, 760]] }); }
    if (des < 1) {
      e.pinta('sombra', { caja: [520, 1130, 1400, 1255], al: 0.75 * (1 - des) }); const al = 1 - des, cerrado = sal < 0 ? 1 : cose, mov = e.k('mueve', 0, 0.5) * (sal < 0 ? 1 : 0), tb = A - s.bt, bot = Math.exp(-5 * tb) * S(tb * 20), lleno = 1 + 0.03 * s.bulto;
      const jd = [...lobaDuerme(e, mov)]; jd[2] = [1030, 1010, 150, 0, 1030, 1130, 0, 0, (sal < 0 ? 1.03 : lleno) + 0.035 * S(A * 1.9) + 0.05 * bot];
      if (sale) { e.pinta('8-capeC', { y: 250 * (1 - cap) - 12 * Math.abs(S(A * 7 + 1)) * cap, al: su(0, 0.12, sal) * (1 - chi), j: [[975, 830, 100, 0.06 * S(A * 3.4), 980, 930], [850, 800, 70, 0.16 * S(A * 7), 900, 900], [1100, 800, 70, -0.16 * S(A * 7), 1050, 900]] }); e.pinta('8-loboC', { j: [jd[0], jd[1]], al: al * (1 - chi) }); }
      if (sal < 0 || cerrado > 0 || chi > 0) { if (sal >= 0) e.pinta('8-loboD', { j: jd, al: al * chi * (1 - su(0.6, 1, cerrado)) }); e.pinta('8-loboA', { j: jd, al: al * (sal < 0 ? 1 - su(0, 0.12, sal) : su(0, 0.6, cerrado)) }); }
      zetas(e, al * (sale ? 0 : 1)); if (!sale && al > 0.9 && !e.habla('Cazador')) ronca(e);
    }
    // el cazador
    if (e.de('viene') >= 0 && esc < 1) {
      if (s.cx < 0) s.cx = Math.min(0, s.cx + 430 * dt); const an = 0 * lim(-s.cx / 60), g = A * 8, z = S(g); if (s.cx < -4 && Math.floor(g / Math.PI) !== s.p) { s.p = Math.floor(g / Math.PI); e.son.paso(); }
      const fe = sal >= 0 ? 1 : 0, al = 1 - esc, base = { x: s.cx, y: -Math.abs(z) * 12 * an - (fe && !chi ? Math.abs(S(A * 7)) * 10 : 0) + salto(e, 'caz', 26), px: 350, py: 1090, rot: 0.02 * z * an, alto: 1 + 0.004 * aire(A) };
      e.pinta('sombra', { caja: [180 + s.cx, 1050, 560 + s.cx, 1125], al: 0.8 * al });
      const jz = (x, y, m) => [[x, y, 120, 0.02 * S(A * 1.1) + 0.04 * hz * S(A * 4), x, y + 130], [m[0], m[1], 26, 0, 0, 0, 0, 6 * hz], [300, 1060, 90, 0.16 * z * an, 320, 900], [430, 1060, 90, -0.16 * z * an, 410, 900], [350, 760, 170, 0, 0, 0, 0, -4 * aire(A)]];
      const corre = s.cx < -4; if (corre) anda(e, 'z-corre', s.cx + 700, 350 + s.cx, 1090, 1.07, { ciclo: 420, al }); else if (sal < 0.15) e.pinta('8-cazB', { ...base, j: jz(380, 540, [385, 590]), al }); if (sal >= 0 && chi < 1) e.pinta('8-cazC', { ...base, j: [...jz(430, 550, [440, 585]), [590, 430, 100, 0.12 * S(A * 7), 540, 600]], al: (1 - chi) * al }); if (chi > 0) e.pinta('8-cazD', { ...base, j: jz(480, 470, [485, 540]), al: chi * al });
    }
    if (chi > 0 && esc < 1) e.pinta('8-dosD', { al: chi * (1 - esc), px: 1590, py: 1160, y: salto(e, 'cape', 22) + salto(e, 'abuela', 22), alto: 1 + 0.004 * aire(A), j: [[1410, 640, 90, 0.03 * S(A * 1.3), 1410, 740], [1640, 590, 100, 0.025 * S(A * 1.1 + 1), 1640, 700]] });
    // tijeras, piedras y aguja
    const tj = e.k('tijeras', 0, 0.4) * (sal < 0 ? 1 : 1 - su(0, 0.2, sal)); if (tj > 0) { const c = A - s.ct, m = c < 0.4 ? S(c / 0.4 * 6.28) : 0; s.tx = mez(s.tx ?? 900, 915 + s.corte * 52, 0.12); e.pinta('o-tijeras', { caja: [s.tx - 80, 885, s.tx + 80, 1065], px: s.tx, py: 975, rot: 1.35 + 0.22 * m + 0.03 * S(A * 3), esc: tj * (1 + 0.1 * Math.abs(m)) }); if (c < 0.05) e.chispas(s.tx + 40, 985, 5, { v: 200, tam: 26 }); }
    s.pi.forEach((p, i) => {
      const n = su(0, 0.35, e.de('piedras') - i * 0.12); if (p.en === 'dentro') { const [x, y] = DENTRO[p.n], q = chi * (1 - su(0, 0.6, cose)); if (q > 0.02 && esc < 1) e.pinta(`o-${p.id}`, { caja: [x - 46, y - 33, x + 46, y + 33], px: x, py: y, y: 3 * S(A * 1.9), rot: p.n * 0.7, al: q, bri: -0.06 }); return; } if (n <= 0) return; let k = 0;
      if (p.en === 'vuela') { k = lim((A - p.t) / 0.65); p.px = mez(p.de[0], 1045, k); p.py = mez(p.de[1], 1015, k) - 260 * S(k * Math.PI); if (k >= 1) { p.en = 'dentro'; p.n = s.bulto; s.bulto++; s.bt = A; e.son.clonc(); e.tiembla(0.2); e.chispas(1040, 990, 9, { v: 240 }); return; } }
      const [, , w, h] = e.cajas[`o-${p.id}`], a = 128, b = a * h / w; if (p.en === 'suelo') e.pinta('sombra', { caja: [p.px - 74, p.py + 18, p.px + 74, p.py + 58], al: 0.8 * n });
      e.pinta(`o-${p.id}`, { caja: [p.px - a / 2, p.py - b / 2, p.px + a / 2, p.py + b / 2], px: p.px, py: p.py, esc: n * (1 - 0.35 * su(0.6, 1, k)), rot: 3 * k, bri: 0.08 + 0.06 * S(A * 4 + i) });
    });
    const co = e.de('cose'); if (co > 0.5 && esc < 1) { const k = s.cosido, x = (s.ax = mez(s.ax ?? 910, mez(910, 1150, k), 0.2)), y = 1000 + 34 * S((x - 910) / 240 * 25), n = Math.floor(k * 8); if (n !== s.pt && k < 1) { s.pt = n; e.son.puntada(); e.chispas(x - 30, 1010, 3, { v: 110, tam: 24 }); } e.pinta('o-aguja', { caja: [x - 85, y - 85, x + 85, y + 85], px: x, py: y, rot: 0.35 * S((x - 910) / 240 * 25), al: su(0.5, 0.8, co) }); }
    // y se va, con la barriga llena de piedras
    if (des > 0) {
      const va = e.de('anda') >= 0 && s.lx > -1500 ? 1 : 0, g = A * 3.1, z = S(g), hl = e.boca('Lobo'), tb = A - s.bt, bot = Math.exp(-5 * tb) * S(tb * 20); if (va) s.lx -= dt * 150; if (va && Math.floor(g / Math.PI) !== s.q) { s.q = Math.floor(g / Math.PI); e.son.clonc(); e.son.golpe(); s.bt = A; e.tiembla(0.16); }
      e.pinta('sombra', { caja: [880 + s.lx, 1185, 1390 + s.lx, 1270], al: 0.85 * des });
      const pasa = e.k('anda', 0, 0.25); if (pasa > 0) anda(e, 'l-piedras', -s.lx, 1130 + s.lx, 1236, 1.28, { ciclo: 330, alReves: true, onda: 0.03, al: pasa, j: [[1130 + s.lx - 130, 1236 - 330, 130, 0, 0, 0, 0, 10 * bot, 1 + 0.05 * bot]] });
      e.pinta('8-loboE', { x: s.lx, y: 60 * (1 - des) - Math.abs(z) * 8 * va, px: 1130, py: 1230, al: des * (1 - pasa), rot: 0.03 * z * (0.35 + 0.65 * va), alto: 1 + 0.008 * aire(A), j: [[970, 540, 140, 0.03 * S(A * 1.3) + 0.04 * hl * S(A * 3), 1060, 660], [900, 640, 40, -0.12 * hl, 950, 610], [1010, 850, 150, 0, 1080, 850, 0, 10 * bot, 1 + 0.05 * bot + 0.012 * S(A * 2)], [1400, 940, 120, 0.09 * S(A * 1.7), 1250, 900], [980, 1200, 90, 0.14 * z * va, 1010, 1060, 0, -14 * Math.max(0, z) * va], [1300, 1190, 90, -0.14 * z * va, 1230, 1050, 0, -14 * Math.max(0, -z) * va]] });
    }
    if (Math.random() < dt * 0.9) e.nace({ x: Math.random() * 1400, y: -20, vx: 10, vy: 46, vida: 14, tam: 26, tipo: 2, suma: 0, color: [0.55, 0.36, 0.1], onda: 1 + Math.random() * 6 });
    e.velo = { osc: 0.7 * noche, niebla: 0.25 * noche, luces: [[1000, 900, 520, 0.07 * noche, [0.35, 0.5, 0.9]], [600, 520, 460, 0.16 * (1 - noche), [1, 0.6, 0.25]], [1774, 730, 130, 0.35 * noche * (e.de('viene') < 0 ? 0.7 + 0.3 * S(A * 4) : 0), [1, 0.75, 0.3]]] };
  },
};

// ---------------------------------------------------------------- 9. La merienda
const PLATOS = [[740, 900], [944, 872], [1196, 872], [1440, 902]];
export const merienda = {
  imgs: ['9-fondo', '9-mamaA', '9-mamaC', '9-dosA', '9-dosC', '9-cazA', '9-cazC', 'o-tostada', 'o-tostada0', 'o-miel'],
  camara: [1060, 560, 1.7],
  prepara(e) { e.est = { to: PLATOS.map((p, i) => ({ i, px: 0, py: 0, en: 'monton' })), sal: -9 }; e.son.cama('fuego', 0.06);
    e.sor = [gracia(e, 590, 560, 140, 'mama', () => e.son.rie(0.95)), nina(e, 1010, 650, 110), gracia(e, 1170, 610, 120, 'abuela', () => e.son.rie(0.85)), gracia(e, 1610, 560, 150, 'caz', () => e.son.rie(0.6)), fogata(e, 140, 830, 130), tilin(e, 1022, 220, 90), tilin(e, 430, 310, 80), tilin(e, 1585, 310, 80), tilin(e, 1260, 460, 130, [1319, 1568, 1760]), tilin(e, 1850, 400, 150, [988, 1175]), tilin(e, 730, 420, 120, NOCHE), [310, 390, 65, () => { e.son.cuco(); e.chispas(310, 370, 8, { v: 160 }); }]];
  },
  async guion(e) {
    const s = e.est; e.camara(1070, 610, 1.85, 5); await e.di(50); await e.di(51); e.camara(1080, 860, 1.5, 1.8); e.marca('unta'); e.son.plop(); let u = e.A, pon = null; s.miel = 0; // la miel la unta ella, pasando el dedo por el pan
    e.al = { baja: (x, y) => { if (Math.hypot(x - 1080, (y - 960) * 1.3) > 330) return; pon = [x, y]; u = e.A; s.miel = Math.min(1, s.miel + 0.12); return true; }, mueve: (x, y) => { if (!pon) return; const d = Math.hypot(x - pon[0], y - pon[1]); if (Math.hypot(x - 1080, (y - 960) * 1.3) < 330) { s.miel = Math.min(1, s.miel + d / 1500); if (d > 6) e.chispas(x, y, 2, { tipo: 0, suma: 0, color: [1, 0.72, 0.15], v: 90, tam: 16 }); } pon = [x, y]; s.pincel = [x, y, e.A]; u = e.A; }, sube: () => { pon = null; } };
    await e.hasta(() => { const q = 200 * S(e.A * 2); e.mano = !pon && e.A - u > 1.5 ? [960, 960, 1210, 960] : null; if (!pon && e.A - u > 8) { s.miel = Math.min(1, s.miel + e.dt * 0.4); s.pincel = [1080 + q, 960, e.A]; } return s.miel >= 1; });
    e.al = {}; e.mano = null; e.son.brillo(); e.chispas(1080, 940, 22, { v: 420 }); await e.espera(0.7); e.camara(1080, 800, 1.4, 1.2); e.marca('mesa'); e.marca('rie'); e.sor[1] = nina(e, 925, 610, 110); e.sor[2][0] = 1205; e.sor[2][1] = 570; let dicho = e.di(52), t = e.A, cogida = null;
    const faltan = () => s.to.filter((q) => q.en === 'monton'), va = (q, k) => { q.en = 'vuela'; q.t = e.A; q.de = [q.px, q.py]; q.pl = k; }, libre = (k) => !s.to.some((q) => q.pl === k), primero = () => [0, 1, 2, 3].find(libre);
    const plato = (x, y) => [0, 1, 2, 3].filter(libre).map((k) => [Math.hypot(PLATOS[k][0] - x, PLATOS[k][1] - y), k]).filter(([d]) => d < 125).sort((a, b) => a[0] - b[0])[0]?.[1];
    e.al = {
      baja: (x, y) => { const k = plato(x, y), q = faltan()[0]; if (!q) return; if (Math.hypot(x - 1070, y - 1010) < 130) { t = e.A; cogida = q; q.en = 'mano'; q.ini = [x, y]; q.px = x; q.py = y; e.son.coge(); return true; } if (k !== undefined) { t = e.A; va(q, k); return true; } },
      mueve: (x, y) => { if (cogida) { t = e.A; cogida.px = x; cogida.py = y; } },
      sube: () => { const q = cogida; cogida = null; if (!q) return; const toque = Math.hypot(q.px - q.ini[0], q.py - q.ini[1]) < 18, k = toque ? primero() : plato(q.px, q.py); if (k !== undefined) va(q, k); else q.en = 'monton'; },
    };
    await e.hasta(() => { const q = faltan()[0], k = primero(); e.mano = q && !cogida && e.A - t > 3 && !e.habla('Narradora') ? [1070, 1010, ...PLATOS[k]] : null; if (q && !cogida && e.A - t > 12) { t = e.A; va(q, k); } return s.to.every((z) => z.en === 'plato'); });
    e.al = {}; e.mano = null; await dicho; e.son.brillo(); PLATOS.forEach(([x, y]) => e.chispas(x, y - 40, 9, { v: 260 })); s.sal = e.A;
    e.camara(1050, 640, 1.18, 4); e.al.baja = (x, y) => { e.chispas(x, y, 10, { v: 260 }); e.son.pio(0.6); }; await e.di(53); e.marca('noche'); e.camara(1000, 666, 1, 5); await e.di(54); e.son.brillo(); for (let i = 0; i < 5; i++) { e.chispas(300 + 350 * i, 420, 14, { v: 460, vida: 1.6 }); await e.espera(0.3); } await e.espera(1);
  },
  dibuja(e) {
    const { A } = e, s = e.est, r = e.k('rie', 0, 0.35), nn = e.k('noche', 0, 3), f = 0.8 + 0.2 * S(A * 11) * S(A * 7.3), ale = 0.35 + Math.exp(-0.5 * Math.max(0, A - s.sal)) * (s.sal > 0 ? 1 : 0), ha = e.boca('Abuela'), hc = e.boca('Caperucita');
    e.pinta('9-fondo', { caja: [0, 0, 2000, 1333], j: [[140, 780, 70, 0.05 * S(A * 6), 140, 860, 0, 0, 1 + 0.04 * S(A * 9)], [1022, 200, 90, 0.02 * S(A * 0.9), 1022, 20], [430, 310, 70, 0.02 * S(A * 0.8 + 1), 430, 130], [1585, 310, 70, 0.02 * S(A * 0.85 + 2), 1585, 130]] });
    const QUIEN = { 0: 'cape', 1.4: 'abuela', 2: 'mama', 3: 'caz' }, ca = (x, y, ph, k = 1) => [x, y, 120, (0.02 * S(A * 1.1 + ph) + 0.035 * ale * r * S(A * 5 + ph)) * k, x, y + 130, 0, -5 * ale * r * Math.abs(S(A * 5 + ph)) + salto(e, QUIEN[ph], 20)], pe = (x, y, ph) => [x, y, 150, 0, 0, 0, 0, -3 * aire(A, ph)];
    for (const [q, al] of [['C', 1 - su(0.5, 1, r)], ['A', su(0, 0.5, r)]]) {
      e.pinta(`9-dos${q}`, { al, j: q === 'A' ? [ca(925, 590, 0), ca(1205, 540, 1.4), pe(930, 760, 0), pe(1200, 740, 1), [935, 655, 24, 0, 0, 0, 0, 5 * hc], [1185, 625, 26, 0, 0, 0, 0, 5 * ha]] : [[1075, 600, 200, 0.022 * S(A * 1.3), 1080, 830, 0, salto(e, 'cape', 16) + salto(e, 'abuela', 16)], [1145, 622, 26, 0, 0, 0, 0, 6 * ha], [1030, 640, 22, 0, 0, 0, 0, 4 * hc], pe(1070, 740, 0)] });
      e.pinta(`9-mama${q}`, { al, j: [ca(600, 510, 2), pe(580, 740, 2)] }); e.pinta(`9-caz${q}`, { al, j: [ca(1600, 500, 3, q === 'C' ? 0.4 : 1), pe(1640, 740, 3)] });
    }
    const me = e.k('mesa', 0.3, 0.8), tos = (x, y, k, rot = 0) => { const a = 132 * k, b = a * 279 / 400; e.pinta('o-tostada', { caja: [x - a / 2, y - b / 2, x + a / 2, y + b / 2], px: x, py: y, rot, al: me, bri: 0.05 }); };
    if (me > 0) { e.pinta('sombra', { caja: [1185, 985, 1325, 1035], al: 0.7 * me }); e.pinta('o-miel', { caja: [1195, 885, 1325, 1020], px: 1260, py: 1020, esc: 0.6 + 0.4 * me, al: me }); if (s.to.some((q) => q.en === 'monton')) e.pinta('sombra', { caja: [985, 1010, 1155, 1070], al: 0.7 * me }); }
    const un = e.k('unta', 0.2, 0.7) * (1 - e.k('mesa', 0, 0.35)); if (un > 0) { // la rebanada grande
      const ca = [860, 806, 1300, 1113]; e.pinta('sombra', { caja: [850, 1010, 1310, 1140], al: 0.8 * un }); const o = { caja: ca, px: 1080, py: 960, esc: un, rot: 0.01 * S(A * 2) }; e.pinta('o-tostada0', o); e.pinta('o-tostada', { ...o, al: su(0, 1, s.miel || 0) });
      const pi = s.pincel, w = pi && A - pi[2] < 0.6 ? pi : null; if (w) e.pinta('o-miel', { caja: [w[0] - 70, w[1] - 210, w[0] + 70, w[1] - 65], px: w[0], py: w[1] - 130, rot: 2.2 }); else e.pinta('o-miel', { caja: [1345, 860, 1485, 1005], al: un });
    }
    let m = 0; s.to.forEach((q) => {
      if (q.en === 'monton') { q.px = 1070; q.py = 1022 - 20 * m; tos(q.px + 5 * S(m * 5), q.py, 1.1, 0.08 * S(m * 7)); m++; return; }
      if (q.en === 'vuela') { const k = su(0, 0.5, A - q.t), p = PLATOS[q.pl]; q.px = mez(q.de[0], p[0], k); q.py = mez(q.de[1], p[1] - 14, k) - 120 * S(k * Math.PI); if (k >= 1) { q.en = 'plato'; e.son.plop(); e.chispas(p[0], p[1] - 20, 9, { v: 200 }); } }
      tos(q.px, q.py, q.en === 'mano' ? 1.25 : 0.95);
    });
    if (Math.random() < e.dt * 1.6) e.son.chasca(); if (Math.random() < e.dt * 4) e.nace({ x: 100 + Math.random() * 90, y: 760, vx: 6, vy: -70, vida: 1.6, tam: 12, tipo: 0, color: [1, 0.55, 0.15], onda: 1 + Math.random() * 6 });
    e.velo = { osc: 0.12 + 0.45 * nn, luces: [[140, 800, 300, 0.2 * f, [1, 0.5, 0.15]], [1022, 210, 300, 0.12 + 0.1 * nn, [1, 0.75, 0.35]], [430, 320, 190, 0.1 + 0.1 * nn, [1, 0.75, 0.35]], [1585, 320, 190, 0.1 + 0.1 * nn, [1, 0.75, 0.35]]] };
  },
};
export const ESCENAS = [[cesta, n(1, 6)], [camino, n(7, 10)], [ojos, n(11, 17)], [flores, n(18, 21)], [atajo, n(61, 65)], [puerta, n(22, 25)], [abuela, n(26, 28)], [puente, n(66, 73)], [orejas, n(29, 35)], [zarpazo, [36]],
  [escondite, n(74, 81)], [nam, [37, 38]], [barriga, n(82, 91)], [cazador, [...n(39, 49), ...n(55, 60)]], [merienda, n(50, 54)]];
