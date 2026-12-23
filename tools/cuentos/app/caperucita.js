// Escenas de Caperucita Roja. Las posiciones son las de la lamina (2000 x 1333). Un doblez es [x, y, radio, giro, ejeX, ejeY, dx, dy].
import { su, mez, lim } from './motor.js';
const S = Math.sin;
/** Respirar y hablar: lo que hace cualquier personaje quieto. */
const aire = (A, f = 0) => S(A * 1.7 + f);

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
      baja: (x, y) => { quieta = e.A; cogida = quedan().map((c) => [Math.hypot(c.px - x, c.py - y), c]).filter(([d]) => d < 135).sort((a, b) => a[0] - b[0])[0]?.[1] || null; if (cogida) { cogida.dx = cogida.px - x; cogida.dy = cogida.py - y; cogida.ini = [x, y]; e.son.coge(); } },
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
    e.pinta('1-capeA', { j: jc(0), al: 1 - su(0.5, 1, c1) }); e.pinta('1-capeC', { j: jc(1), al: su(0, 0.5, c1) });
    const jm = (q) => [[1460, 280, 170, 0.018 * S(A * 0.8 + 2) + (0.03 + 0.02 * S(A * 3.1)) * g, 1495, 420], [1447, 366, 26, 0, 1447, 366, 0, 5 * hm], q ? [1320, 520, 130, 0.10 * g * S(A * 5.2) + 0.02 * S(A), 1385, 650] : [1215, 640, 120, 0.05 * S(A * 1.5) + 0.07 * g * S(A * 2.6), 1370, 640], [1480, 560, 190, 0, 1480, 560, 0, -3 * aire(A, 1)], [1660, 1000, 160, 0.012 * S(A * 1.1), 1560, 700], [1690, 760, 60, 0.05 * S(A * 1.4), 1660, 700]];
    e.pinta('1-mamaA', { j: jm(0), al: 1 - su(0.5, 1, c1) }); e.pinta('1-mamaC', { j: jm(1), al: su(0, 0.5, c1) });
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
  imgs: ['2-fondo', '2-cape', '2-baranda', 'o-mariposa', ...PAJAROS.map((p) => `2-${p.id}`)],
  camara: [700, 640, 1.02],
  prepara(e) { e.est = { u: 0, meta: 0, paso: 0, vel: 0, pajaros: PAJAROS.map((p) => ({ ...p, pia: -9, sig: 1 + Math.random() * 3 })), mar: [1250, 700, 0] }; e.son.cama('arroyo', 0.05); },
  async guion(e) {
    const s = e.est; s.meta = PASOS[1]; e.camara(800, 700, 1.1, 5); await e.di(7);
    await e.hasta(() => s.u >= PASOS[1] - 2);
    const sigue = () => { const [x, y, k] = donde(s.u), z = 1.12 * k ** -0.42; return [x + 170 * k, y - 330 * k, z]; }; e.sigue = sigue;
    let quieta = e.A, dentro = false;
    const lleva = (x, y) => { quieta = e.A; const [a, b, k] = donde(s.u); s.meta = Math.max(s.meta, Math.abs(x - a) < 190 * k && Math.abs(y - b + 340 * k) < 400 * k ? Math.min(TOTAL, s.u + 90) : apunta(x, y, s.u)); };
    e.al = { baja: (x, y) => { const p = s.pajaros.find((q) => { const c = e.cajas[`2-${q.id}`]; return Math.hypot((c[0] + c[2]) / 2 - x, (c[1] + c[3]) / 2 - y) < 95; }); if (p) { p.pia = e.A; e.son.pio(p.alto); e.chispas((e.cajas[`2-${p.id}`][0] + e.cajas[`2-${p.id}`][2]) / 2, e.cajas[`2-${p.id}`][1], 7, { v: 160, tam: 22 }); return; } if (Math.hypot(s.mar[0] - x, s.mar[1] - y) < 90) { s.huye = e.A; e.son.brillo(); return; } dentro = true; lleva(x, y); }, mueve: (x, y) => { if (dentro) { s.dedo = [x, y]; lleva(x, y); } }, sube: () => { dentro = false; s.meta = Math.min(s.meta, s.u + 260); } };
    const frases = (async () => { await e.di(8); await e.hasta(() => s.u > PASOS[3]); await e.di(9); })();
    await e.hasta(() => {
      if (e.dedo && dentro) lleva(...e.mundo(e.dedo)); // el dedo quieto sigue llevandola: la camara se mueve debajo
      const solo = e.A - quieta, [x, y, k] = donde(s.u), [x2, y2] = donde(Math.min(TOTAL, s.u + 420));
      e.mano = solo > 2.2 && s.vel < 20 && !e.habla('Narradora') ? [x + 40 * k, y - 60 * k, x2, y2 - 30 * k] : null; if (solo > 14) s.meta = Math.min(TOTAL, s.u + 330), quieta = e.A - 6;
      return s.u >= TOTAL - 4;
    });
    e.al = {}; e.mano = null; await frases; e.marca('callan'); e.son.aleteo(); e.son.cama('arroyo', 0.012); e.son.cama('viento', 0.10, 3); setTimeout(() => e.son.golpe(), 500);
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
    const z = S(s.paso), bote = Math.abs(Math.cos(s.paso)) * 14 * m, hc = noche, susto = e.k('callan', 0.3, 0.6) * (1 - e.k('callan', 0.6, 1.1));
    if (e.al.baja && s.vel < 60 && Math.random() < dt * 7) { const [a, b, q] = donde(Math.min(TOTAL, s.u + 120 + Math.random() * 620)); e.nace({ x: a, y: b, vy: -20 * q, vida: 1.1, tam: 40 * q + 10, tipo: 1, color: [1, 0.88, 0.4] }); }
    e.pinta('sombra', { caja: [x - 190 * k, y - 34 * k, x + 170 * k, y + 26 * k], al: 0.75 - 0.2 * m });
    e.pinta('2-cape', { x: x - 488, y: y - 1228 - (bote + 22 * susto) * k, px: 488, py: 1228, esc: k, rot: 0.028 * z * m + 0.006 * S(A * 1.1), alto: 1 + 0.005 * aire(A), j: [
      [425, 1190, 75, 0.17 * z * m, 440, 1060, 0, -14 * Math.max(0, z) * m], [600, 1190, 80, -0.15 * z * m, 575, 1060, 0, -14 * Math.max(0, -z) * m],
      [505, 610, 150, 0.03 * S(A * 0.9) - 0.03 * z * m - 0.09 * hc * S(A * 1.6), 500, 740], [680, 880, 80, 0.13 * z * m + 0.03 * S(A * 1.4), 610, 790], [420, 950, 120, 0.05 * z * m, 440, 830], [290, 1020, 110, 0.06 * S(A * 1.4) * viento + 0.05 * z * m, 400, 800], [675, 1000, 90, 0.05 * S(A * 1.5 + 1) * viento, 600, 800]] });
    if (x > 1225) e.pinta('2-baranda');
    e.velo = { osc: 0.85 * noche, niebla: 0.75 * noche, rayo: [960, 40, -0.95, 0.85], rayoc: [1, 0.95, 0.6, 0.2 * (1 - noche)], luces: [[955, 300, 330, 0.16 * (1 - noche), [1, 0.95, 0.6]]] };
  },
};
export const ESCENAS = [[cesta, [1, 2, 3, 4, 5, 6]], [camino, [7, 8, 9, 10]]];
