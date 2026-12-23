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

// ---------------------------------------------------------------- 3. Unos ojos en la sombra
const HOJAS3 = (A, v) => [[250, 130, 130, 0.022 * v, 300, 0], [1050, 140, 150, 0.025 * S(A * 1.1 + 2), 1200, 60], [1760, 110, 150, 0.02 * S(A * 1.3), 1800, 0], [110, 1150, 150, 0.03 * S(A * 1.2 + 1), 100, 1333], [330, 1290, 110, 0.03 * S(A * 1.5), 330, 1360], [1850, 1080, 190, 0.022 * S(A * 1.15 + 3), 1860, 1333], [1420, 1240, 120, 0.03 * S(A * 1.4 + 4), 1420, 1340]];
export const ojos = {
  imgs: ['3-fondo', '3-tronco', '3-capeA', '3-capeC', '3-loboA', '3-loboC', '3-sCapeA', '3-sCapeC', '3-sLoboA'],
  camara: [1000, 740, 1],
  prepara(e) { e.est = { lh: 0, tapa: -9 }; e.son.cama('viento', 0.1); },
  async guion(e) {
    const s = e.est; e.camara(960, 740, 1.04, 3); await e.espera(2.4); e.marca('ojos'); e.son.hojas(); e.camara(1230, 730, 1.14, 4); await e.di(11);
    let toca = false, desde = e.A; e.al.baja = (x, y) => { if (Math.hypot(x - 1550, y - 640) < 260) toca = true; else { e.son.hojas(); e.chispas(x, y, 5, { tipo: 2, color: [0.3, 0.45, 0.14], v: 150 }); } };
    await e.hasta(() => { e.mano = e.A - desde > 1 ? [1550, 640] : null; if (Math.floor(e.A / 1.1) !== s.late) { s.late = Math.floor(e.A / 1.1); e.son.latido(); } return toca || e.A - desde > 14; });
    e.al = {}; e.mano = null; e.marca('sale'); e.son.hojas(); e.son.golpe(); setTimeout(() => e.son.grunye(), 350); e.tiembla(0.6); e.chispas(1550, 660, 24, { tipo: 2, color: [0.3, 0.42, 0.12], v: 520, tam: 44, vida: 1.3 }); e.camara(1060, 735, 1, 1.2);
    // ya fuera: si lo toca, grunye
    e.al.baja = (x, y) => { if (x > 930 && x < 1660 && y > 180 && y < 1080 && e.A - s.tapa > 1.8 && e.de('sale') > 1.6) { s.tapa = e.A; e.son.grunye(0.8); e.tiembla(0.5); } };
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
    const ca = { x: mez(420, 0, an) - 10 * sj - 18 * rug, y: mez(-395, 0, an) - b * 16 * mez(0.4, 1, an) - 26 * sj, px: 690, py: 1215, esc: mez(0.4, 1, an) }, gi = { rot: 0.028 * S(A * 6.6) * an2 + 0.004 * S(A * 1.1) - 0.02 * rug * S(A * 31) * Math.exp(-2 * t9), alto: 1 + 0.004 * S(A * 2.1) };
    const jc = (q) => [[650, 545, 150, 0.02 * S(A * 0.9 + 1) + 0.03 * hc * S(A * 4), 640, 680], [668, q ? 604 : 598, 26, 0, 0, 0, 0, 7 * hc], [q ? 830 : 800, q ? 800 : 890, 110, 0.035 * S(A * 1.6) + 0.05 * an2 * S(A * 6.6), 790, 740], [460, 850, 90, 0.06 * S(A * 1.3) + 0.12 * hc * S(A * 3.1), 600, 780], [470, 1000, 130, 0.035 * S(A * 1.2 + 2) + 0.03 * an2, 560, 760], [870, 1010, 110, 0.035 * S(A * 1.35), 820, 760], [640, 790, 170, 0, 0, 0, 0, -3 * S(A * 2.1)]];
    e.pinta('3-sCapeA', { ...ca, y: ca.y + b * 16 + 26 * sj, al: 1 - rug }); e.pinta('3-sCapeC', { ...ca, al: rug });
    e.pinta('3-capeA', { ...ca, ...gi, j: jc(0), al: rug < 0.5 ? 1 : (1 - rug) * 2 }); e.pinta('3-capeC', { ...ca, ...gi, j: jc(1), al: lim(rug * 2) });
    if (Math.random() < e.dt * 1.4) e.nace({ x: Math.random() * 2000, y: -20, vx: -18, vy: 52, vida: 14, tam: 26, tipo: 2, suma: 0, color: [0.5, 0.25, 0.08], onda: 1 + Math.random() * 6 });
    const abre = 1 - lim(S(A * 1.9) * 12 - 11);
    e.velo = { osc: 0.75 * su(0.5, 3.4, A) * (1 - e.k('sale', 0.3, 1.6)) + 0.16 * e.k('sale', 0, 1.5) + 0.4 * rug, ojos: [1551, 628, 19, e.k('ojos', 0.6, 1.4) * (1 - e.k('sale', 0.05, 0.3)) * abre] };
  },
};

// ---------------------------------------------------------------- 4. Las flores
const FLORES = [['margarita', 1170, 1215], ['amapola', 1350, 1110], ['campanilla', 1480, 1250], ['tulipan', 1200, 985], ['rosa', 1430, 975]];
export const flores = {
  imgs: ['4-fondo', '4-tronco', '4-capeA', '4-capeC', '4-lobo', ...FLORES.map(([f]) => `o-${f}`)],
  camara: [700, 760, 1.3],
  prepara(e) { e.est = { ramo: 0, fl: FLORES.map(([id, x, y]) => ({ id, x, y })) }; e.son.cama('arroyo', 0.015); },
  async guion(e) {
    const s = e.est; e.camara(720, 790, 1.42, 6); await e.di(18); e.marca('nacen'); e.son.brillo(); e.camara(1060, 900, 1.42, 1.8);
    let quieta = e.A; const quedan = () => s.fl.filter((f) => !f.t), coge = (f) => { f.t = e.A; quieta = e.A; const n = 5 - quedan().length; e.son.tono(440 * 2 ** ([0, 2, 4, 7, 9][n - 1] / 12), 440 * 2 ** ([0, 2, 4, 7, 9][n - 1] / 12) * 1.004, 0.5, 0.2, { tipo: 'triangle' }); e.son.coge(); e.chispas(f.x, f.y - 110, 12, { v: 200 }); };
    const cerca = (x, y) => { const f = quedan().map((q) => [Math.hypot(q.x - x, q.y - 80 - y), q]).filter(([d]) => d < 112).sort((a, b) => a[0] - b[0])[0]; if (f) coge(f[1]); return f; };
    e.al = { baja: (x, y) => { if (!cerca(x, y)) e.chispas(x, y, 5, { v: 120, tam: 20 }); }, mueve: cerca };
    const dicho = e.di(19);
    await e.hasta(() => { const q = quedan()[0]; e.mano = q && e.A - quieta > 3 && !e.habla('Narradora') ? [q.x, q.y - 80] : null; if (q && e.A - quieta > 12) coge(q); return s.fl.every((f) => f.t && e.A - f.t > 1); });
    e.al = {}; e.mano = null; await dicho; e.marca('pie'); e.son.brillo(); e.chispas(790, 640, 24, { v: 380 }); e.camara(690, 680, 1.42, 1.6); await e.espera(0.8); await e.di(20);
    e.marca('corre'); e.son.cama('viento', 0.09); e.son.golpe(); e.camara(1080, 690, 1.24, 2); await e.di(21); await e.hasta(() => e.de('corre') > 5.4);
  },
  dibuja(e) {
    const { A } = e, s = e.est, v = S(A * 0.9) + 0.5 * S(A * 2.1 + 1), de = e.k('pie', 0.05, 0.55), hc = e.boca('Caperucita'), co = e.de('corre'), tarde = e.k('corre', 0, 2);
    e.pinta('4-fondo', { caja: [0, 0, 2000, 1333], j: [[250, 130, 130, 0.022 * v, 300, 0], [1050, 140, 150, 0.025 * S(A * 1.1 + 2), 1200, 60], [130, 1190, 170, 0.025 * S(A * 1.2 + 1), 130, 1333], [330, 1290, 110, 0.03 * S(A * 1.5), 330, 1360], [1850, 1160, 190, 0.02 * S(A * 1.15 + 3), 1860, 1333], [1330, 1240, 130, 0.025 * S(A * 1.4 + 4), 1330, 1340], [1120, 1230, 110, 0.03 * S(A * 1.3), 1120, 1340]] });
    if (co > 0) { // el lobo cruza por detras, cada vez mas cerca, y se pierde tras el arbol
      const k = lim(co / 5.2), g = co * 11, z = mez(0.5, 1.05, k), x = mez(-700, 760, k ** 1.15), y = mez(-95, 0, k), bo = Math.abs(S(g / 2)) * 34 * z;
      e.pinta('sombra', { caja: [1335 + x - 260 * z, 822 + y - 16 * z, 1335 + x + 260 * z, 822 + y + 18 * z], al: 0.7 });
      e.pinta('4-lobo', { x, y: y - bo, px: 1335, py: 830, esc: z, rot: 0.07 * S(g), j: [[1150, 790, 110, 0.34 * S(g), 1210, 660], [1340, 800, 90, 0.34 * S(g + 0.7), 1330, 670], [1480, 780, 90, -0.32 * S(g + 0.3), 1420, 660], [1600, 760, 90, -0.32 * S(g - 0.4), 1500, 660], [1110, 660, 110, 0.16 * S(g + 2), 1230, 640], [1560, 620, 120, -0.06 * S(g), 1450, 640]] });
      if (Math.floor(g / Math.PI) !== s.p) { s.p = Math.floor(g / Math.PI); if (k < 1) { e.son.paso(); e.son.soplo(200, 1, 0.12, 0.25); e.chispas(1335 + x - 200 * z, 820 + y, 4, { tipo: 2, color: [0.35, 0.5, 0.15], v: 160 * z, tam: 26 * z }); } }
    }
    e.pinta('4-tronco');
    s.ramo = mez(s.ramo, 0, 0.08);
    const jc = (q) => (q ? [[640, 500, 160, 0.022 * S(A * 0.9) + 0.03 * hc * S(A * 4), 650, 640], [670, 552, 24, 0, 0, 0, 0, 6 * hc], [790, 640, 110, 0.05 * S(A * 1.6), 750, 760], [840, 860, 100, 0.03 * S(A * 1.4 + 1), 800, 760], [460, 1020, 130, 0.035 * S(A * 1.2 + 2), 540, 760], [640, 760, 170, 0, 0, 0, 0, -3 * aire(A)]]
      : [[660, 600, 170, 0.028 * S(A * 0.9) + 0.03 * S(A * 0.5), 640, 740], [890, 800, 110, 0.05 * S(A * 1.7) - 0.16 * s.ramo, 780, 860], [350, 1090, 130, 0.02 * S(A * 1.1), 480, 1000], [630, 840, 150, 0, 0, 0, 0, -3 * aire(A)]]);
    e.pinta('sombra', { caja: [mez(330, 400, de), 1130, mez(1070, 900, de), 1255], al: 0.6 });
    const sube = S(de * Math.PI) * 26; e.pinta('4-capeA', { j: jc(0), y: -sube, px: 660, py: 1220, alto: 1 + 0.12 * de, al: 1 - su(0.45, 0.9, de) }); e.pinta('4-capeC', { j: jc(1), y: -sube, px: 660, py: 1220, alto: mez(0.84, 1, de), al: su(0.1, 0.55, de) });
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
const PUERTA = [1518, 628, 1697, 1068];
export const puerta = {
  imgs: ['5-fondo', '5-loboA', '5-loboC'],
  camara: [900, 640, 1],
  prepara(e) { e.est = { x: -1080, toc: -9, tocs: 0, dedo: 0, lh: 0 }; e.son.cama('viento', 0.05); },
  async guion(e) {
    const s = e.est; e.camara(1080, 700, 1.16, 6); await e.di(22);
    await e.hasta(() => s.x > -4); e.camara(1470, 850, 1.75, 1.6); let quieta = e.A; const llama = () => { if (e.A - s.toc < 0.42) return; quieta = e.A; s.toc = e.A; s.tocs++; setTimeout(() => { e.son.toc(); e.tiembla(0.35); e.chispas(1640, 765, 8, { v: 170, tam: 26 }); }, 130); };
    e.al.baja = (x, y) => { if (x > 1440 && x < 1760 && y > 560 && y < 1130) llama(); };
    await e.hasta(() => { e.mano = e.A - quieta > 0.9 ? [1612, 850] : null; if (e.A - quieta > 9) llama(); return s.tocs >= 3 && e.A - s.toc > 0.9; });
    e.al = {}; e.mano = null; e.marca('abuela'); e.camara(1290, 770, 1.8, 1.4); await e.espera(0.5); await e.di(23);
    e.marca('chis'); e.camara(1430, 780, 2, 1.2); await e.di(24); e.camara(1290, 770, 1.8, 1.3); await e.di(25);
    e.marca('abre'); e.son.chirria(); e.camara(1500, 850, 1.5, 1.8); const frase = e.di(26); await e.espera(1); e.marca('entra'); await frase; e.marca('cierra'); e.son.toc();
    e.marca('nam'); e.son.bocado(); e.tiembla(1.6); e.camara(1300, 760, 1.35, 0.5); e.chispas(1195, 770, 26, { v: 620, tam: 46 }); e.chispas(1610, 860, 16, { tipo: 0, suma: 0, color: [0.5, 0.42, 0.33], v: 330, tam: 90, g: 30, vida: 1.2 }); e.chispas(1300, 560, 16, { tipo: 2, color: [0.5, 0.4, 0.15], v: 420, tam: 34, vida: 1.6 });
    await e.di(27); e.marca('noche'); e.son.cama('viento', 0.12); e.camara(1195, 760, 2.5, 7); await e.di(28); await e.espera(0.6);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, hl = e.boca('Lobo'), ha = e.boca('Abuela'), noche = e.k('noche', 0, 3.2), chis = e.k('chis', 0, 0.35), ent = e.k('entra', 0, 1.3), ab = e.k('abre', 0, 0.9) * (1 - e.k('cierra', 0, 0.12)); s.lh = mez(s.lh, e.habla('Lobo') ? 1 : 0, 0.06);
    const v = S(A * 0.9) + 0.5 * S(A * 2.1 + 1);
    e.pinta('5-fondo', { caja: [0, 0, 2000, 1333], j: [[150, 130, 170, 0.018 * v, 180, 300], [640, 180, 150, 0.018 * S(A * 1.1), 650, 330], [100, 1180, 170, 0.025 * S(A * 1.2), 100, 1333], [1850, 1220, 130, 0.022 * S(A * 1.3 + 2), 1850, 1333], [1040, 960, 90, 0.02 * S(A * 1.4), 1000, 1050], [1774, 720, 60, 0.05 * S(A * 1.2) + 0.25 * S(A * 14) * Math.exp(-3 * Math.max(0, e.de('nam'))) * (e.de('nam') >= 0 ? 1 : 0), 1774, 640]] });
    if (Math.random() < dt * 3) e.nace({ x: 1222, y: 175, vx: 9, vy: -26, vida: 5, tam: 26, crece: 3, tipo: 0, suma: 0, color: [0.62, 0.55, 0.56], fuerza: 0.35 * (1 - 0.7 * noche), onda: 1 + Math.random() * 2 });
    const apaga = e.k('nam', 0.7, 1); for (const x of [1147, 1206]) e.pinta('negro', { caja: [x, 680, x + 41, 832], al: 0.82 * apaga }); // se apaga la luz
    // la puerta se abre: detras, oscuridad
    if (ab > 0) e.pinta('negro', { caja: [PUERTA[2] - (PUERTA[2] - PUERTA[0]) * ab, PUERTA[1], PUERTA[2], PUERTA[3]], al: 0.97 });
    // el lobo llega andando a dos patas
    if (A > 0.8 && s.x < 0) s.x = Math.min(0, s.x + 230 * dt * (s.x > -120 ? Math.max(0.25, -s.x / 120) : 1)); const an = s.x < -3 ? lim(-s.x / 90) : ent > 0 && ent < 1 ? 1 : 0, g = A * 5.4, z = S(g); if (an > 0.2 && Math.floor(g / Math.PI) !== s.p) { s.p = Math.floor(g / Math.PI); e.son.paso(); }
    const t = A - s.toc, golpe = t < 0.36 ? S(t / 0.36 * Math.PI) : 0, lejos = mez(0.86, 1, su(-1080, -200, s.x)), lo = { x: s.x + 150 * ent, y: -Math.abs(z) * 9 * an - 48 * ent - 70 * S(su(0.3, 0.9, ent) * Math.PI), px: 1240, py: 1165, esc: lejos * (1 - 0.13 * ent), rot: 0.022 * z * an + 0.006 * S(A * 0.9) + 0.05 * ent, alto: 1 + 0.006 * aire(A), bri: -0.95 * su(0.35, 0.85, ent) };
    const jl = (q) => [[1500, 740, 130, 0.025 * S(A * 0.8) + 0.05 * hl * S(A * 3) + 0.03 * s.lh * S(A * 2) + 0.05 * golpe, 1420, 780], [q ? 1490 : 1520, q ? 800 : 805, 42, (q ? 0.1 : 0.2) * hl, 1470, 760], [1620, 770, 100, 0.03 * S(A * 1.6) - 0.24 * golpe + 0.1 * an * z, 1480, 850], [q ? 1480 : 1410, q ? 800 : 960, q ? 60 : 110, (q ? 0.03 : 0.05) * S(A * 1.5) + 0.2 * an * z * (q ? 0 : 1), 1330, 840], [1110, 1060, 130, 0.09 * S(A * 1.3) + 0.08 * z * an, 1230, 960], [1240, 1130, 85, 0.24 * z * an, 1260, 1010, 0, -16 * Math.max(0, z) * an], [1385, 1120, 85, -0.24 * z * an, 1340, 1000, 0, -16 * Math.max(0, -z) * an], [1340, 820, 170, 0, 0, 0, 0, -4 * aire(A)]];
    const al = 1 - su(0.8, 1, ent); if (al > 0) {
      const sx = 1310 + lo.x;
      e.pinta('sombra', { caja: [sx - 190, 1130, sx + 190, 1192], al: 0.8 * (1 - ent) });
      e.pinta('5-loboA', { ...lo, j: jl(0), al: al * (1 - su(0.5, 1, chis)) }); e.pinta('5-loboC', { ...lo, j: jl(1), al: al * su(0, 0.5, chis) });
    }
    if (Math.random() < dt * 0.9) e.nace({ x: Math.random() * 1200, y: -20, vx: 12, vy: 48, vida: 14, tam: 26, tipo: 2, suma: 0, color: [0.55, 0.36, 0.1], onda: 1 + Math.random() * 6 });
    const nm = e.de('nam'), vela = (0.9 + 0.1 * S(A * 9)) * (nm < 0 ? 1 : nm < 0.7 ? (S(nm * 40) > 0 ? 0.9 : 0.1) : 0), abu = e.k('abuela', 0, 0.6) * (nm < 0 ? 1 : 0), parpa = 1 - lim(S(A * 1.7) * 12 - 11);
    e.velo = { osc: 1.3 * noche + 0.25 * e.k('nam', 0, 0.2) * (1 - noche), niebla: 0.5 * noche, luces: [[1195, 770, 105 + 60 * abu, (0.12 + 0.25 * abu + 0.35 * ha) * vela, [1, 0.7, 0.25]], [600, 520, 420, 0.13 * (1 - noche), [1, 0.6, 0.25]]], ojos: [1195, 765, 15, e.k('noche', 3.2, 4.2) * parpa] };
  },
};
export const ESCENAS = [[cesta, [1, 2, 3, 4, 5, 6]], [camino, [7, 8, 9, 10]], [ojos, [11, 12, 13, 14, 15, 16, 17]], [flores, [18, 19, 20, 21]], [puerta, [22, 23, 24, 25, 26, 27, 28]]];
