// Escenas de Los tres cerditos. Las posiciones son las de la lámina (2000 x 1333). Un doblez es [x, y, radio, giro, ejeX, ejeY, dx, dy, escala].
import { su, mez, lim } from './motor.js';
import { catalejo, rio, manzano, entra, pon } from './cerditos-largo.js';
import { barril } from './cerditos-barril.js';
import { medida, anda, TODO, n, crearFig, sombra, cosa, reparte, enSuelo, vuelan, sueltos, hojas, polvo, pisa, crearCamino, gracia, salto, estiron, conPajaros, petalos, hojarasca, humo, luciernagas, tilin, fogata, seta, buho } from './figuras.js';
const S = Math.sin;

// Cada recorte: p = pies, c = cabeza [x, y, radio, ejeX, ejeY], b = boca, t = pecho, m = lo que se mueve [x, y, radio, ejeX, ejeY, cuánto, velocidad]
export const F = {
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
const dibujaFig = crearFig(F);
/** Los personajes brincan si los tocan; en la primera escena, con los pies pintados en el fondo, se estiran sin levantarlos. */
export const fig = (e, id, quien, o = {}) => dibujaFig(e, id, quien, !quien ? o : id.startsWith('1-') ? { ...o, alto: 1 + estiron(e, quien) } : { ...o, y: (o.y || 0) + salto(e, quien) });
const TONO_CERDITO = { Pequeño: 1.45, Mediano: 1.2, Mayor: 1, Mamá: 0.85 }, ROJO = [0.9, 0.25, 0.15], PAJA = [0.92, 0.74, 0.28], BLANCO = [1, 0.98, 0.9], NARANJA = [1, 0.55, 0.15];
export const cerdito = (e, quien, x, y, r) => gracia(e, x, y, r, quien, () => e.son.oink(TONO_CERDITO[quien]));
export const lobo = (e, x, y, r) => gracia(e, x, y, r, 'Lobo', () => { e.son.grunye(0.35); e.tiembla(0.2); });
/** Tocar la barriga del lobo: con cada toque coge más aire. */
export async function infla(e, veces, [x, y], alInflar = () => {}) {
  const s = e.est; let t = e.A - 1; s.aire = 0;
  const mas = () => { if (e.A - s.ta < 0.4 || s.aire >= veces) return; s.aire++; s.ta = t = e.A; e.son.traga(s.aire); alInflar(s.aire); };
  s.ta = -9; e.al = { baja: (a, b) => { if (Math.hypot(a - x, b - y) < 270) { mas(); return true; } } };
  await e.hasta(() => { e.mano = s.aire < veces && e.A - t > 2 ? [x, y] : null; if (e.A - t > 8) mas(); return s.aire >= veces && e.A - s.ta > 0.8; }); e.al = {}; e.mano = null;
}
/** Que sople ella: de verdad, por el micrófono, si la familia lo ha encendido (no se graba nada), o con el dedo puesto en el lobo. Si no, el lobo sopla solo. */
export async function soplaTu(e, [x, y]) {
  const s = e.est, tope = s.aire; await e.di(92); const m = await e.micro(); let t = e.A, dedo = false, q = 0, ruido = 0;
  e.al = { baja: () => { dedo = true; q = Math.max(q, 0.12) + 0.06; e.son.aire(0.35); return true; }, sube: () => { dedo = false; } };
  await e.hasta(() => { const f = m ? m.fuerza() : 0, h = Math.max(f, dedo ? 0.75 : 0); q = lim(q + (h > 0.12 ? h * 1.15 : -0.25) * e.dt); s.aire = tope * (1 + 0.28 * q); s.tuyo = h; if (h > 0.2) { if (e.A - ruido > 0.7) { ruido = e.A; e.son.aire(0.25 + 0.4 * h); } const c = e.vista(); for (let i = 0; i < 2; i++) if (Math.random() < 0.8) e.nace({ x: c[0] + c[2] * (0.7 + 0.3 * Math.random()), y: c[1] + c[3] * (0.25 + 0.6 * Math.random()), vx: -700 - 800 * h, vy: Math.random() * 160 - 80, vida: 0.6, tam: 40 + 40 * h, crece: 1.8, tipo: 0, suma: 0, color: [0.93, 0.96, 1], fuerza: 0.35 }); }
    e.mano = !dedo && q < 0.3 && e.A - t > (m ? 6 : 3) ? [x, y] : null; return q >= 1 || e.A - t > 13; });
  e.al = {}; e.mano = null; s.tuyo = 0; m?.cierra();
}
/** El aire del soplido, de derecha a izquierda, con lo que se lleve por delante. */
export function rafaga(e, x, y, { fuerza = 1, lleva = null } = {}) {
  if (Math.random() < e.dt * 60 * fuerza) e.nace({ x, y: y + Math.random() * 30 - 15, vx: -700 - Math.random() * 700, vy: Math.random() * 420 - 210, vida: 0.75, tam: 26 + Math.random() * 40, crece: 2.6, tipo: 0, suma: 0, color: [0.93, 0.96, 1], fuerza: 0.34 });
  if (lleva && Math.random() < e.dt * 42 * fuerza) e.nace({ x: x - 60 - Math.random() * 700, y: y - 200 + Math.random() * 560, vx: -600 - Math.random() * 800, vy: -160 - Math.random() * 300, g: 260, vida: 1.7, tam: 24 + Math.random() * 26, tipo: 2, suma: 0, color: lleva });
}
export const soplido = (e) => e.son.soplido();
export const VIENTO_ARBOLES = (A, k = 1) => [[150, 130, 170, 0.018 * S(A) * k, 180, 300], [480, 90, 150, 0.018 * S(A * 1.1 + 1) * k, 420, 260], [1850, 130, 170, 0.018 * S(A * 1.05 + 2) * k, 1850, 320]];

// ---------------------------------------------------------------- 1. Adiós, mamá
const BOLSAS = [{ id: 'o-bolsa3', de: 2, x: 670, y: 1190, w: 330 }, { id: 'o-bolsa1', de: 0, x: 965, y: 1235, w: 215 }, { id: 'o-bolsa2', de: 1, x: 1235, y: 1210, w: 270 }], MANOS = [[455, 940], [650, 930], [1080, 830]];
export const adios = {
  imgs: ['1-fondo', '1-peqA', '1-medA', '1-mayA', '1-mamaA', '1-peqC', '1-medC', '1-mayC', '1-mamaC', '1-suelo', 'pe-anda', 'me-anda', 'ma-anda', 'o-bolsa1', 'o-bolsa2', 'o-bolsa3'],
  camara: [1000, 666, 1],
  prepara(e) { e.est = { bo: enSuelo(BOLSAS), pio: 1 }; e.son.cama('viento', 0.03);
    e.sor = [cerdito(e, 'Pequeño', 300, 930, 170), cerdito(e, 'Mediano', 600, 870, 170), cerdito(e, 'Mayor', 910, 780, 180), cerdito(e, 'Mamá', 1330, 700, 230), conPajaros(e, 160, 260, 260), humo(e, 1880, 110, 150), petalos(e, 1860, 690, 120), petalos(e, 1810, 1130, 170, BLANCO)];
  },
  async guion(e) {
    const s = e.est; e.camara(740, 790, 1.35, 7); await e.di(1); e.camara(1000, 740, 1.15, 3); await e.di(2); e.camara(1240, 680, 1.4, 1.6); await e.di(3);
    e.arriba(true); e.marca('bolsas'); e.camara(860, 800, 1.2, 1.5); const f = e.di(4); await reparte(e, s.bo, { a: (c) => MANOS[c.de], cerca: 170 }); await f; e.arriba(false); e.son.brillo();
    e.marca('listo'); e.camara(860, 760, 1.2, 1.6); await e.di(5); e.camara(900, 700, 1.1, 2.4); await e.espera(0.3); e.marca('sevan'); e.sor.splice(0, 3); await e.espera(4.2);
  },
  dibuja(e) {
    const { A } = e, s = e.est, adi = e.k('listo', 0, 0.35), dado = (i) => { const c = s.bo.find((q) => q.de === i); return c.en === 'dentro' ? su(0, 0.35, A - c.t) : 0; };
    e.pinta('1-fondo', { caja: TODO, j: VIENTO_ARBOLES(A) });
    const una = (id, q, k, i = 0) => { const y = -Math.abs(S(A * 5 + i)) * 12 * (k && k < 1 ? 1 : 0); fig(e, `1-${id}A`, q, { y, al: 1 - su(0.5, 1, k) }); fig(e, `1-${id}C`, q, { y, al: su(0, 0.5, k) }); };
    const va = e.de('sevan'); if (va >= 0) e.pinta('1-suelo'); una('mama', 'Mamá', adi);
    if (va < 0) { una('may', 'Mayor', dado(2)); una('med', 'Mediano', dado(1), 1); una('peq', 'Pequeño', dado(0), 2); } else [['ma-anda', 900, 1187, 1.74, 'o-bolsa3', 1.1, 1], ['me-anda', 600, 1190, 1.36, 'o-bolsa2', 0.95, 0.5], ['pe-anda', 300, 1192, 1.36, 'o-bolsa1', 0.9, 0]].forEach(([id, x, y, k, bo, kb, espera], i) => { // cada uno con su hatillo al hombro, detrás del anterior
      const u = Math.max(0, va - espera) * 270, X = x - u, h = 420 * k; if (X < -300) return; sombra(e, X, y, 130 * k, 0.7); const [, , bw, bh] = medida(e, bo), w = 250 * kb, B = w * bh / bw, bx = X + 0.2 * h, by = y - h * 0.5; void i; e.pinta(bo, { caja: [bx - w * 0.35, by - B / 2, bx + w * 0.65, by + B / 2], px: bx - w * 0.3, py: by, rot: 0.05 * S(u * 0.045) }); anda(e, id, u, X, y, k, { ciclo: 330, espejo: true }); });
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
  prepara(e) { e.est = { pa: enSuelo(PACAS), pio: 1.4 }; e.son.cama('viento', 0.03);
    e.sor = [cerdito(e, 'Pequeño', 520, 860, 180), hojarasca(e, 270, 650, 200, PAJA), petalos(e, 260, 1090, 150, ROJO), petalos(e, 1740, 1130, 150, ROJO), conPajaros(e, 1870, 380, 230)];
  },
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
  prepara(e) { e.est = { i: -1, cl: CLAVOS.map(() => ({ g: 0, t: -9, en: -9 })), pio: 1 }; e.son.cama('viento', 0.03);
    e.sor = [cerdito(e, 'Mediano', 540, 830, 190), conPajaros(e, 210, 260, 260), seta(e, 1680, 900, 100), seta(e, 1580, 1170, 140), seta(e, 290, 1200, 130), humo(e, 984, 240, 120)];
  },
  async guion(e) {
    const s = e.est; e.camara(780, 800, 1.4, 6); await e.di(9); e.arriba(true); e.camara(1080, 640, 1.22, 1.6); const f = e.di(10); let t = e.A;
    s.i = 0; s.cl[0].en = e.A;
    const da = () => { const c = s.cl[s.i]; if (!c || c.g >= 3 || e.A - c.t < 0.32 || e.A - c.en < 0.35) return; c.g++; c.t = t = e.A; e.son.toc(); e.chispas(...CLAVOS[s.i], 7, { v: 220, tam: 24 }); e.tiembla(0.18); };
    e.al = { baja: (x, y) => { const c = CLAVOS[s.i]; if (c && Math.hypot(x - c[0], y - c[1]) < 210) { da(); return true; } } };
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
export const LADRILLOS = n(0, 7).map((i) => ({ id: 'o-ladrillo', x: 590 + (i % 4) * 158 + (i > 3 ? 50 : 0), y: i > 3 ? 1250 : 1160, w: 132 })), muro = (i) => [1072 + (i % 4) * 66 + (i > 3 ? 22 : 0), 582 - Math.floor(i / 4) * 31];
export const ladrillos = {
  en3d: async () => (await import('./cerditos3d.js')).ladrillos3,
  imgs: ['L-media-fondo', 'L-fondo', 'L-mayA', 'L-mayC', 'L-peqA', 'L-medA', 'L-pelota', 'o-ladrillo', 'o-tocho'],
  camara: [900, 720, 1.05],
  prepara(e) { e.est = { la: enSuelo(LADRILLOS), pio: 1 }; e.son.cama('viento', 0.03);
    e.sor = [cerdito(e, 'Mayor', 470, 860, 190), cerdito(e, 'Pequeño', 1730, 830, 78), cerdito(e, 'Mediano', 1870, 830, 78), conPajaros(e, 180, 240, 250), petalos(e, 130, 1050, 140, BLANCO), petalos(e, 1450, 1180, 170, NARANJA)];
  },
  async guion(e) {
    const s = e.est; e.camara(620, 850, 1.45, 7); await e.di(12); e.camara(1640, 800, 1.9, 1.6); await e.di(13); e.camara(560, 860, 1.7, 1.6); await e.di(14);
    e.arriba(true); e.marca('coge'); e.camara(1000, 800, 1.14, 1.6); let cuenta = e.di(15), van = 0; s.uno = () => { const q = 51 + van++; cuenta = cuenta.then(() => e.di(q)); };
    await reparte(e, s.la, { a: (c) => muro(c.n ?? s.la.filter((q) => q.n !== undefined).length), cerca: 420, radio: 95 }); await cuenta; await cuenta; e.arriba(false);
    e.marca('listo'); e.son.brillo(); e.chispas(1120, 520, 40, { v: 620 }); e.sor.push(humo(e, 850, 170, 140)); e.camara(1000, 666, 1, 1.6); await e.espera(2.4);
    e.marca('ojos'); e.sor = [cerdito(e, 'Mayor', 470, 860, 190)]; e.son.callan(); e.son.cama('viento', 0.1); setTimeout(() => e.son.golpe(), 400); e.camara(420, 620, 1.7, 5); await e.di(16); await e.espera(0.4);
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
export const llega = (e, id, vel, { x = 0, y = 0, al = 1 } = {}) => { const s = e.est; if (s.lx > 0 && e.cajas['w-anda.tira']) { s.lx = Math.max(0, s.lx - vel * e.dt); pisa(e, 'pl', s.lx / 85); const X = F[id].p[0] + x + s.lx + 25, Y = F[id].p[1] + y; sombra(e, X, Y, 210, 0.8 * al); anda(e, 'w-anda', -s.lx, X, Y, 1, { ciclo: 430, espejo: true, al }); return; } if (s.lx > 0) s.lx = Math.max(0, s.lx - vel * e.dt); const m = lim(s.lx / 60), g = e.A * 6; if (m > 0.2) pisa(e, 'pl', g); sombra(e, F[id].p[0] + x + s.lx, F[id].p[1] + y - 6, 200, 0.8 * al); fig(e, id, 'Lobo', { al, x: x + s.lx, y: y - Math.abs(S(g)) * 12 * m, rot: 0.02 * S(g) * m }); };
export const soplo = {
  en3d: async () => (await import('./cerditos3d.js')).paja3,
  imgs: ['P-fondo', 'P-prado-fondo', 'P-t1', 'P-t2', 'P-t3', 'P-t4', 'P-t5', 'P-ventana', 'w-anda', 'P-loboA', 'P-loboC', 'P-loboD', 'P-peqD', 'pe-corre'],
  camara: [1000, 666, 1],
  prepara(e) { e.est = { lx: 760, px: 480, ai: 0, aire: 0 }; e.son.cama('viento', 0.1);
    e.sor = [hojarasca(e, 270, 650, 200, PAJA), petalos(e, 260, 1090, 150, ROJO), petalos(e, 1740, 1190, 110, ROJO), buho(e, 1880, 330, 200)];
  },
  async guion(e) {
    const s = e.est; e.son.golpe(); e.camara(1480, 720, 1.45, 3.4); await e.di(17); await e.hasta(() => s.lx <= 0); e.sor.push(lobo(e, 1540, 700, 230)); for (let i = 0; i < 3; i++) { s.toc = e.A; e.son.toc(); await e.espera(0.32); } await e.di(18);
    e.marca('asoma'); e.sor.push(cerdito(e, 'Pequeño', 915, 750, 120)); e.son.coge(); e.camara(960, 760, 2, 1.2); await e.di(19); e.camara(1440, 640, 1.7, 1.2); await e.di(20);
    e.marca('coge'); e.camara(1520, 740, 1.5, 1.2); const f = e.di(21); await infla(e, 4, [1540, 750]); await f; await soplaTu(e, [1540, 750]);
    e.marca('sopla'); e.sor.length = 4; s.aire = 0; soplido(e, 3); e.tiembla(0.7); e.camara(1050, 640, 1.02, 0.8); setTimeout(() => { e.tiembla(1); e.son.hojas(); }, 900); await e.di(22);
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
    if (e.de('huye') >= 0) { s.px -= 470 * dt; const g = A * 11; pisa(e, 'pp', g); const x = s.px; sombra(e, 560 + x, 1030, 130, 0.6); anda(e, 'pe-corre', -x, 560 + x, 1032, 0.9, { ciclo: 440, espejo: true, al: su(0, 0.25, e.de('huye')) }); if (Math.random() < dt * 9) e.nace({ x: 640 + x, y: 1020, vx: 90, vy: -30, vida: 0.6, tam: 40, crece: 1.6, tipo: 0, suma: 0, color: [0.85, 0.75, 0.55], fuerza: 0.5 }); }
    s.ai = mez(s.ai, s.aire / 4, 1 - Math.exp(-9 * dt)); const pega = A - (s.toc ?? -9) < 0.16 ? 1 : 0;
    if (co < 1) llega(e, 'P-loboA', 330, { al: 1 - su(0.5, 1, co), x: -8 * pega });
    if (co > 0 && ks < 1) { sombra(e, 1630, 1070, 210, 0.8); fig(e, 'P-loboC', null, { al: su(0, 0.5, co) * (1 - su(0.5, 1, ks)), aire: s.ai, cabeza: -0.12 * s.ai, alto: 1 + 0.03 * s.ai }); }
    if (ks > 0) { sombra(e, 1620, 1010, 230, 0.8); fig(e, 'P-loboD', null, { al: su(0, 0.5, ks), x: -10 * tira + 5 * S(A * 38) * tira, rot: -0.025 * tira }); if (tira > 0.3) rafaga(e, 1235, 555, { lleva: so > 0.8 ? [0.9, 0.72, 0.28] : null }); }
    const am = so < 0 ? 1 : 1 - 0.5 * su(1, 3, so); hojas(e, 1.2 * v); e.velo = { osc: 0.42 * am * su(0, 1.5, A), niebla: 0.2 };
  },
};

// ---------------------------------------------------------------- 6. ¡Cataplum!
export const VENTANAS = [[862, 742], [1255, 748]], CAE = [[-60, 210, -0.5], [20, 230, 0.12], [90, 200, 0.55], [-40, 420, -0.3], [40, 430, 0.34]];
export const cataplum = {
  en3d: async () => (await import('./cerditos3d.js')).madera3,
  imgs: ['M-fondo', 'M-bosque-fondo', 'M-t1', 'M-t2', 'M-t3', 'M-t4', 'M-t5', 'M-cierraIzq', 'M-cierraDer', 'M-ventIzq', 'M-ventDer', 'M-tronco', 'w-anda', 'P-loboA', 'M-loboC', 'M-loboD', 'M-peqD', 'M-medD', 'pe-corre', 'me-corre'],
  camara: [1060, 720, 1.5],
  prepara(e) { e.est = { ve: [0, 0], lx: 700, px: 560, ai: 0, aire: 0 }; e.son.cama('viento', 0.08);
    e.sor = [buho(e, 210, 280, 230), seta(e, 1580, 1170, 140), seta(e, 290, 1200, 130), petalos(e, 1310, 960, 90, BLANCO, 9)];
  },
  async guion(e) {
    const s = e.est; e.camara(1060, 740, 1.75, 2); const f = e.di(24); let t = e.A; const cierra = (i) => { if (s.ve[i]) return; s.ve[i] = t = e.A; e.son.chirria(); setTimeout(() => { e.son.toc(); e.tiembla(0.2); }, 260); };
    e.al = { baja: (x, y) => VENTANAS.forEach(([a, b], i) => { if (Math.hypot(a - x, b - y) < 165) cierra(i); }) };
    await e.hasta(() => { const i = s.ve.findIndex((q) => !q); e.mano = i >= 0 && e.A - t > 2.2 ? VENTANAS[i] : null; if (i >= 0 && e.A - t > 8) cierra(i); return i < 0 && e.A - Math.max(...s.ve) > 0.7; }); e.al = {}; e.mano = null; await f;
    e.marca('viene'); e.son.golpe(); e.camara(1440, 720, 1.4, 1.6); await e.hasta(() => s.lx <= 0); e.sor.push(lobo(e, 1640, 700, 230)); for (let i = 0; i < 3; i++) { s.toc = e.A; e.son.toc(); await e.espera(0.32); } await e.di(25);
    e.camara(1080, 740, 1.9, 1); await e.di(26); e.camara(1500, 640, 1.6, 1.1); await e.di(27); e.marca('coge'); e.camara(1560, 720, 1.45, 1); await infla(e, 4, [1570, 730]); await soplaTu(e, [1570, 730]);
    e.marca('sopla'); e.sor.length = 4; s.aire = 0; soplido(e, 1.8); e.tiembla(0.6); e.camara(1150, 660, 1.05, 0.8); const g = e.di(28); await e.espera(2.3); s.otra = e.A; soplido(e, 2.6); e.tiembla(0.9); await g;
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
    if (e.de('huyen') >= 0) { s.px -= 430 * dt; const g = A * 11, a = su(0, 0.25, e.de('huyen')); pisa(e, 'pp', g); sombra(e, 580 + s.px, 1020, 130, 0.5); anda(e, 'me-corre', -s.px, 580 + s.px, 1022, 0.86, { ciclo: 440, espejo: true, al: a }); sombra(e, 320 + s.px, 1000, 120, 0.5); anda(e, 'pe-corre', 90 - s.px, 320 + s.px, 1002, 0.8, { ciclo: 440, espejo: true, al: a }); }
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
const { pasos: PASOS, total: TOTAL, donde, apunta } = crearCamino(CAMINO);
export const huida = {
  imgs: ['H-fondo', 'H-peq', 'H-med', 'H-lobo', 'H-may', 'H-puerta', 'pe-corre', 'me-corre', 'w-galopa'],
  camara: [560, 860, 1.4],
  prepara(e) { e.est = { u: 60, meta: 0, vel: 0, paso: 0, ci: 0, cl: 0, lu: -900 }; e.son.cama('viento', 0.08);
    e.sor = [luciernagas(e, 260, 880, 170), luciernagas(e, 620, 880, 150), luciernagas(e, 1120, 890, 130), luciernagas(e, 1560, 1080, 180), luciernagas(e, 1500, 770, 110), buho(e, 230, 300, 260), buho(e, 1880, 480, 170), tilin(e, 1275, 215, 130)];
  },
  async guion(e) {
    const s = e.est; s.meta = PASOS[1]; const f = e.di(30); e.sigue = () => { const [x, y, k] = donde(s.u - 60), z = Math.min(3.4, 1.35 * k ** -0.52); return [x + 60 * k, y - 250 * k, z]; };
    let quieta = e.A, dentro = false; const lleva = (x, y) => { const [a, b, k] = donde(s.u), antes = s.meta; s.meta = Math.max(s.meta, Math.abs(x - a) < 210 * k && Math.abs(y - b + 200 * k) < 260 * k ? Math.min(TOTAL, s.u + 110) : apunta(x, y, s.u)); if (s.meta > antes) quieta = e.A; }; // señalar a otro sitio no retrasa la ayuda
    e.al = { baja: (x, y) => { dentro = true; lleva(x, y); }, mueve: (x, y) => { if (dentro) lleva(x, y); }, sube: () => { dentro = false; s.meta = Math.min(s.meta, s.u + 260); } };
    const frases = (async () => { await f; await e.hasta(() => s.u > PASOS[4]); s.asusta = e.A; await e.di(31); })();
    await e.hasta(() => { if (e.dedo && dentro) lleva(...e.mundo(e.dedo)); const solo = e.A - quieta, [x, y, k] = donde(s.u), [x2, y2] = donde(Math.min(TOTAL, s.u + 420)); e.mano = solo > 2 && s.vel < 30 && !e.habla('Narradora') ? [x, y - 60 * k, x2, y2 - 30 * k] : null; if (solo > 11) { s.meta = Math.min(TOTAL, s.u + 420); quieta = e.A - 5; } return s.u >= TOTAL - 4; });
    e.al = {}; e.mano = null; e.camara(1600, 560, 3, 1.4); await frases; await e.di(32); e.marca('cierra'); e.son.toc(); e.son.golpe(); e.tiembla(0.5); await e.di(33); s.fuera = e.A; e.camara(1300, 700, 1.7, 2); await e.espera(1.6);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, ci = e.k('cierra', 0, 0.12);
    e.pinta('H-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, 1.4) });
    s.vel = mez(s.vel, s.u < s.meta - 3 ? 400 : 0, 1 - Math.exp(-dt * 7)); s.u = Math.min(s.u + s.vel * dt, Math.max(s.meta, s.u)); const m = lim(s.vel / 260); s.paso += dt * (2 + 9.5 * m); if (m > 0.3) pisa(e, 'pp', s.paso);
    const pone = (id, q, u, k0, fase, al = 1) => { const [x, y, k] = donde(u), [x1] = donde(u - 14), [x2] = donde(u + 14), g = s.paso + fase, [px, py] = F[id].p, k1 = k * k0; sombra(e, x, y, 130 * k1, 0.65 * al); if (m > 0.25) { const alto = id === 'H-peq' ? 377 : 401, c = alto * k1 / 412, d = (s.ci += dt * Math.min(1.9, s.vel / 440 / k) * 0.5) + fase * 0.17; anda(e, id === 'H-peq' ? 'pe-corre' : 'me-corre', d * 460 * c, x, y, c, { ciclo: 460, al, espejo: x2 < x1 }); } else fig(e, id, q, { al, x: x - px, y: y - py - Math.abs(S(g)) * 34 * k1 * (0.15 + 0.85 * m), esc: k1, rot: 0.05 * S(g) * m, espejo: x2 < x1 }); };
    // el mayor abre la puerta
    const ab = su(PASOS[9], PASOS[9] + 80, s.u); if (ab > 0 && ci < 1) { const k = 0.78; e.pinta('H-may', { px: 1520, py: 638, x: 1674 - 1520, y: 606 - 638, esc: k, al: ab, j: [[1525, 552, 24, 0.04 * S(A * 3), 1525, 575], [1528, 562, 8, 0, 0, 0, 0, 2.5 * e.boca('Mayor')], [1486, 548, 18, 0.3 * S(A * 7), 1500, 566]] }); }
    const entra = (u) => 1 - su(TOTAL - 50, TOTAL - 5, u);
    pone('H-peq', 'Pequeño', Math.max(-1, s.u - 190), 1, 1, s.u >= TOTAL - 5 ? 1 - su(0, 0.6, A - (s.fin ??= A)) : 1); pone('H-med', 'Mediano', s.u, 1, 0, entra(s.u));
    if (ci > 0) e.pinta('H-puerta', { al: ci });
    // el lobo corre detrás; nunca los alcanza, y se queda fuera
    const tope = Math.max(-200, Math.min(TOTAL - 1150, s.u - (m > 0.3 ? 1230 : 1090))); let va = tope; { const [px, py, pk] = donde(s.u - 190); for (let i = 0; i < 24 && va > 0; i++) { const [x, y, k] = donde(va); if (Math.abs(x - px) > 480 * k + 90 * pk || Math.abs(y - py) > 420 * k) break; va -= 40; } } // en las curvas, que no los tape
    s.lu = mez(s.lu, va, 1 - Math.exp(-dt * 1.6)); if (s.lu > -190) { const [x, y, k] = donde(Math.max(0, s.lu)), [x1] = donde(s.lu - 14), [x2] = donde(s.lu + 14), g = A * 9, [px, py] = F['H-lobo'].p; sombra(e, x, y, 540 * k, 0.75); s.cl += dt * Math.min(1.6, 0.5 + s.vel / 800 / k); anda(e, 'w-galopa', s.cl * 900 * k, x - (s.lu < 0 ? -s.lu : 0), y, k * 1.6, { ciclo: 900 / 1.6, pies: 0.4, espejo: x2 < x1 }); if (Math.floor(A * 0.45) !== s.gr) { s.gr = Math.floor(A * 0.45); if (!e.habla('Pequeño')) e.son.grunye(0.4); } }
    if (Math.random() < dt * 5) e.nace({ x: 200 + Math.random() * 1600, y: 560 + Math.random() * 600, vx: 10, vy: -8, vida: 3, tam: 15, tipo: 0, color: [0.95, 0.85, 0.35], onda: 1 + Math.random() * 6 }); hojas(e, 0.8);
    e.velo = { osc: 0.5, niebla: 0.4, luces: [[1676, 560, 110, 0.4 * (1 - ci), [1, 0.75, 0.3]], [1290, 190, 240, 0.16, [0.7, 0.8, 1]]] };
  },
};

// ---------------------------------------------------------------- 8. La casa que no se cae
export const fuerte = {
  imgs: ['L-fondo', 'L-loboA', 'P-loboD', 'L-loboB', 'w-anda', 'L-ventA', 'L-ventB'],
  camara: [1300, 700, 1.25],
  prepara(e) { e.est = { ai: 0, aire: 0, rojo: 0, lx: 620, toc: -9 }; e.son.cama('viento', 0.09);
    e.sor = [e.est.lo = lobo(e, 1650, 560, 200), petalos(e, 1440, 1170, 190, NARANJA), petalos(e, 130, 1050, 150, BLANCO), buho(e, 180, 240, 250), humo(e, 850, 170, 110), [1163, 750, 100, () => { e.son.oink(1.4); e.son.oink(1.1); }]];
  },
  async guion(e) {
    const s = e.est; e.son.golpe(); e.camara(1440, 720, 1.3, 1.6); await e.hasta(() => s.lx <= 0); for (let i = 0; i < 3; i++) { s.toc = e.A; e.son.toc(); await e.espera(0.32); }
    e.camara(1540, 640, 1.5, 1.2); await e.di(93); e.camara(1230, 740, 1.9, 0.9); e.son.oink(1.1); await e.di(94); e.camara(1500, 640, 1.55, 1); await e.di(34); e.camara(1500, 700, 1.4, 1.2); const f = e.di(35); await infla(e, 5, [1580, 730], (k) => { s.rojo = k / 5; }); await f;
    e.marca('sopla'); s.aire = 0; e.camara(1250, 660, 1.15, 0.9); s.gol = [e.A, e.A + 1.9, e.A + 3.8]; s.gol.forEach((_, i) => setTimeout(() => { if (e.est === s) { soplido(e, 1.5); e.tiembla(0.35); } }, i * 1900)); await e.di(36); await e.hasta(() => e.de('sopla') > 5.6);
    e.marca('cansado'); s.lo[0] = 1740; s.lo[1] = 800; e.son.plop(); e.son.brillo(); e.camara(1420, 780, 1.6, 1.2); await e.di(37); await e.di(72); s.lo[0] = 9999; e.marca('vase'); e.son.grunye(0.6); e.camara(1500, 740, 1.3, 1.4); await e.espera(2.4); e.son.oink(1.4); e.son.oink(1.15); await e.espera(0.4);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, ks = e.k('sopla', 0, 0.2), kc = e.k('cansado', 0, 0.3), ku = e.k('vase', 0, 0.3), r = (s.gol || []).reduce((m, t) => Math.max(m, su(0, 0.25, A - t) * (1 - su(1.2, 1.6, A - t))), 0) * (1 - kc), v = 1.2 + 3 * r;
    e.pinta('L-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, v) }); const rie = 5 * Math.abs(S(A * 8)); e.pinta('L-ventA', { al: 1 - kc, j: [[1163, 760, 50, 0.03 * S(A * 2), 1163, 830]] }); e.pinta('L-ventB', { al: kc, j: [[1163, 750, 60, 0.03 * S(A * 8), 1163, 830, 0, -rie * (1 - ku)]] });
    s.ai = mez(s.ai, s.aire / 5, 1 - Math.exp(-9 * dt));
    if (s.lx > 0) llega(e, 'L-loboA', 330);
    else if (ks < 1) { sombra(e, 1610, 982, 210, 0.75); const to = A - s.toc; fig(e, 'L-loboA', 'Lobo', { rot: to < 0.3 ? -0.03 * S(to / 0.3 * Math.PI) : 0, al: 1 - su(0.5, 1, ks), aire: s.ai, cabeza: -0.12 * s.ai, alto: 1 + 0.035 * s.ai, x: 4 * S(A * 34) * (s.aire >= 4 ? 1 : 0) }); }
    if (ks > 0 && kc < 1) { sombra(e, 1760, 985, 230, 0.75); fig(e, 'P-loboD', null, { al: su(0, 0.5, ks) * (1 - su(0.5, 1, kc)), x: 130 - 12 * r + 5 * S(A * 38) * r, y: -25, rot: -0.03 * r }); if (r > 0.3) rafaga(e, 1365, 530, { lleva: [0.45, 0.6, 0.2] }); }
    if (kc > 0 && ku < 1) { sombra(e, 1720, 965, 230, 0.8); fig(e, 'L-loboB', 'Lobo', { al: su(0, 0.5, kc) * (1 - ku), y: 3 * S(A * 7), alto: 1 + 0.02 * S(A * 7) }); if (Math.random() < dt * 5) e.nace({ x: 1640, y: 790, vx: -60, vy: -26, vida: 1.1, tam: 34, crece: 1.6, tipo: 0, suma: 0, color: [0.95, 0.97, 1], fuerza: 0.45 }); }
    if (ku > 0) { const u = e.de('vase') * 300, X = 1740 + u; if (X < 2300) { pisa(e, 'pl', u / 85); sombra(e, X, 968, 200, 0.8 * ku); anda(e, 'w-anda', u, X, 975, 0.93, { ciclo: 430, al: ku, j: [[X + 60, 480, 120, 0.1 + 0.05 * S(A * 7), X, 600]] }); } }
    if (Math.random() < dt * 2) e.nace({ x: 850, y: 170, vx: 8 - 90 * r, vy: -26, vida: 4, tam: 34, crece: 2.4, tipo: 0, suma: 0, color: [0.7, 0.72, 0.78], fuerza: 0.35, onda: 1 + Math.random() * 2 }); hojas(e, 1.2 * v);
    const cara = kc > 0 ? [1700, 760] : ks > 0 ? [1480, 480] : [1650, 520]; e.velo = { osc: 0.72, niebla: 0.25, luces: [[1150, 750, 130, 0.26, [1, 0.72, 0.3]], [...cara, 170, 0.3 * Math.max(s.rojo, kc) * (1 - ku), [1, 0.1, 0.03]], [1540, 620, 420, 0.1 * (1 - ku), [0.5, 0.65, 1]]] };
  },
};

// ---------------------------------------------------------------- 9. La sopa
/** Estrellas de coscorrón. */
const estrellitas = (e, x, y) => e.chispas(x, y, 22, { v: 420, color: [1, 0.85, 0.3], tam: 30 });
/** La punta de la cola, ardiendo. */
const cola = (e, x, y, k, vx = 0) => { if (Math.random() < e.dt * 46 * k) e.nace({ x: x + Math.random() * 24 - 12, y, vx: vx + 40 * k, vy: -150, vida: 0.55, tam: 44 * (0.6 + 0.4 * k), crece: 0.4, tipo: 0, color: Math.random() < 0.5 ? [1, 0.5, 0.12] : [1, 0.78, 0.25] }); if (Math.random() < e.dt * 14) e.nace({ x, y: y - 30, vx: 40 * k, vy: -90, vida: 1.3, tam: 38, crece: 2, tipo: 0, suma: 0, color: [0.35, 0.33, 0.33], fuerza: 0.5 }); };
const VERDURAS = [{ id: 'o-zanahoria', x: 1180, y: 1165, w: 210 }, { id: 'o-patata', x: 1420, y: 1215, w: 130 }, { id: 'o-calabaza', x: 1660, y: 1180, w: 190 }], OLLA = [1452, 815];
export const sopa = {
  imgs: ['I-fondo', 'I-peqA', 'I-medA', 'I-mayA', 'I-mesaB', 'I-mesaC', 'I-patas', 'I-loboC', 'I-loboD', 'I-olla', 'w-cae', 'w-volador', 'w-mareado', 'o-zanahoria', 'o-patata', 'o-calabaza'],
  camara: [900, 700, 1.15],
  prepara(e) { e.est = { ve: enSuelo(VERDURAS), rx: 520 }; 
    e.sor = [cerdito(e, 'Pequeño', 360, 930, 150), cerdito(e, 'Mediano', 600, 880, 150), cerdito(e, 'Mayor', 900, 790, 170), fogata(e, 1450, 1070, 130), tilin(e, 200, 400, 200), tilin(e, 230, 700, 110, [523, 440, 659]), tilin(e, 800, 530, 170, [1047, 1319, 1568, 2093]), [1452, 860, 130, () => { for (let i = 0; i < 4; i++) setTimeout(() => e.son.plop(), i * 170); e.chispas(1452, 805, 14, { v: 260, tipo: 0, color: [0.92, 0.7, 0.3], suma: 0, tam: 22, g: 900 }); }]];
  },
  async guion(e) {
    const s = e.est; for (let i = 0; i < 3; i++) setTimeout(() => e.son.paso(), 300 + i * 260); e.camara(580, 780, 1.6, 2.4); await e.di(39); e.camara(860, 740, 1.55, 1.4); await e.di(40);
    e.arriba(true); e.marca('coge'); e.camara(1330, 860, 1.45, 1.5); const f = e.di(41); await reparte(e, s.ve, { a: () => OLLA, cerca: 260, radio: 130 }); await f; e.arriba(false); e.son.brillo();
    e.marca('baja'); e.sor.splice(0, 3, cerdito(e, 'Pequeño', 180, 720, 100), cerdito(e, 'Mediano', 350, 710, 100), cerdito(e, 'Mayor', 540, 680, 110)); e.camara(1360, 420, 1.5, 1.8); const g = setInterval(() => { if (e.de('cae') < 0) e.son.chasca(); }, 300); await e.di(42); await e.espera(0.3); clearInterval(g);
    e.marca('cae'); e.camara(1380, 760, 1.5, 0.45); await e.espera(0.3); e.marca('chof'); e.son.plop(); e.son.bocado(); e.tiembla(1); e.chispas(...OLLA, 46, { v: 760, tipo: 0, color: [0.92, 0.7, 0.3], suma: 0, tam: 40, g: 1100 }); await e.di(43);
    // se cuece, sale disparado por la chimenea, se da un coscorrón y vuelve a caer, de cabeza
    const sopa_ = (k) => { e.son.plop(); e.son.chof(k); e.tiembla(k); e.chispas(...OLLA, 46, { v: 760, tipo: 0, color: [0.92, 0.7, 0.3], suma: 0, tam: 40, g: 1100 }); };
    e.marca('hierve'); const h = setInterval(() => { if (e.de('sube') < 0) e.son.plop(); }, 260); e.camara(1420, 720, 1.75, 1); await e.di(95); clearInterval(h);
    e.marca('sube'); e.son.cohete(); e.camara(1420, 330, 1.45, 0.3); await e.espera(0.4); e.marca('tope'); e.son.golpe(); e.son.clonc(); e.tiembla(1.6); estrellitas(e, 1450, 130); for (let i = 0; i < 26; i++) e.nace({ x: 1360 + Math.random() * 190, y: 40 + Math.random() * 200, vx: Math.random() * 120 - 60, vy: 40, g: 700, vida: 1.2, tam: 18 + Math.random() * 26, tipo: 0, suma: 0, color: [0.12, 0.1, 0.1], fuerza: 0.8 });
    const c = e.di(96); await e.espera(2.1); e.marca('recae'); e.son.cae(); e.camara(1380, 760, 1.5, 0.4); await e.espera(0.3); e.marca('cabeza'); sopa_(1.3); await c; await e.espera(0.4);
    // sale con la cola ardiendo, se estampa contra la puerta y rebota
    e.marca('sale'); e.son.aleteo(); e.son.crepita(); e.camara(800, 760, 1.12, 0.9); const d = e.di(44); await e.hasta(() => s.rx < -1500); e.marca('choca'); e.son.golpe(); e.son.raja(); e.tiembla(1.8); await d; await e.espera(0.1);
    e.marca('rebota'); e.son.brinca(); await e.espera(0.55); e.marca('suelo'); e.son.golpe(); e.tiembla(0.9); estrellitas(e, 860, 760); e.camara(820, 860, 1.5, 0.8); await e.espera(0.7); await e.di(97); await e.espera(0.3);
    s.rx = 0; s.vez = 1; e.marca('huye'); e.son.aleteo(); e.camara(800, 760, 1.12, 0.8); await e.di(45); await e.hasta(() => s.rx < -1500); e.camara(420, 760, 1.6, 1.2); await e.espera(1.6);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, me = e.k('baja', 0.2, 0.7), ch = e.k('chof', 0, 0.15), sa = e.k('sale', 0, 0.15), su1 = e.k('sube', 0, 0.08), re = e.k('cabeza', 0, 0.1), f = 0.8 + 0.2 * S(A * 11) * S(A * 7.3), hay = s.ve.filter((c) => c.en === 'dentro'), ult = hay.length ? A - Math.max(...hay.map((c) => c.t)) : 9;
    e.pinta('I-fondo', { caja: TODO }); e.veladura({ luces: [[1450, 1045, 240, 0.42 * f, [1, 0.5, 0.14]], [1450, 900, 520, 0.1 * f, [1, 0.6, 0.25]]] });
    if (me > 0) { const b = ch * (1 - sa), y = -Math.abs(S(A * 9)) * 8 * Math.max(b, sa); e.pinta('I-mesaB', { al: me * (1 - ch) }); e.pinta('I-mesaC', { al: ch, j: [[180, 700, 90, 0.03 * S(A * 7), 180, 800, 0, y], [350, 690, 90, 0.03 * S(A * 7 + 1), 350, 800, 0, y], [540, 660, 90, 0.03 * S(A * 7 + 2), 540, 800, 0, y]] }); }
    if (me < 1) { const al = 1 - me, t = 3 * S(A * 27) * (e.de('coge') < 0 ? 1 : 0.3); sombra(e, 360, 1205, 140, 0.6 * al); sombra(e, 600, 1172, 140, 0.6 * al); sombra(e, 900, 1190, 190, 0.6 * al); fig(e, 'I-peqA', 'Pequeño', { al, x: t }); fig(e, 'I-medA', 'Mediano', { al, x: t }); fig(e, 'I-mayA', 'Mayor', { al }); }
    // el lobo baja por la chimenea, y ¡chof!
    if (e.de('baja') >= 0 && ch < 1) { const k = e.k('baja', 0.8, 4.6), c = e.k('cae', 0, 0.28); e.pinta('I-patas', { y: -390 * (1 - k) + 6 * S(A * 5) + 330 * c * c, px: 1450, py: 0, rot: 0.02 * S(A * 3), al: 1 - su(0.35, 0.9, c), j: [[1350, 330, 90, 0.2 * S(A * 4), 1420, 210], [1540, 340, 70, 0.12 * S(A * 5), 1520, 230]] }); }
    if (ch > 0 && sa < 1) { const d = e.de('chof'), b = Math.exp(-4 * d) * S(d * 20); const hi = e.de('hierve') >= 0 ? 1 : 0; if (su1 < 1) fig(e, 'I-loboC', 'Lobo', { al: ch * (1 - su1), x: hi * 5 * S(A * 41), y: -50 * b + 4 * S(A * 8) - hi * 26 * Math.abs(S(A * 11)), alto: 1 + 0.06 * b, rot: hi * 0.03 * S(A * 23) });
      if (hi && !su1 && Math.random() < dt * 22) e.nace({ x: 1330 + Math.random() * 240, y: 830, vx: Math.random() * 160 - 80, vy: -260, g: 700, vida: 0.8, tam: 26, tipo: 0, suma: 0, color: [0.92, 0.7, 0.3] }); }
    if (su1 > 0 && re < 1) { const k = e.k('sube', 0, 0.4), c = e.k('recae', 0, 0.3), t = e.de('tope'), g = t < 0 ? 0 : Math.exp(-3 * t) * S(t * 22); e.pinta('I-patas', { x: 7 * S(A * 31) * (t > 0 ? 1 : 0), y: 330 * (1 - k) * (1 - k) - 40 * k + 20 * g + 330 * c * c, px: 1450, py: 0, rot: 0.05 * S(A * 13), al: su(0.15, 0.6, k) * (1 - su(0.35, 0.9, c)), j: [[1350, 330, 90, 0.4 * S(A * 17), 1420, 210], [1540, 340, 70, 0.4 * S(A * 17 + 2), 1520, 230]] }); }
    if (re > 0 && sa < 1) { const t = e.de('cabeza'), b = Math.exp(-4 * t) * S(t * 20), Y = 512 - 40 * b; e.pinta('w-volador', { caja: [1190, Y, 1725, Y + 326], trozo: [0, 0, 1, 0.53], px: 1452, py: 830, rot: 0.05 * S(A * 7), al: re * (1 - sa), j: [[1235, Y + 60, 100, 0.35 * S(A * 15), 1370, Y + 230], [1520, Y + 60, 100, 0.35 * S(A * 15 + 2), 1470, Y + 230], [1375, Y + 60, 80, 0.2 * S(A * 9), 1400, Y + 200]] }); e.pinta('I-olla', { caja: [1292, 836, 1614, 868], trozo: [0.06, 0.245, 0.94, 0.347], bri: 0.42, al: 1 - sa });
      if (Math.random() < dt * 26) e.nace({ x: 1350 + Math.random() * 200, y: 815, vx: Math.random() * 60 - 30, vy: -90, vida: 0.7, tam: 24, tipo: 0, suma: 0, color: [0.97, 0.85, 0.5] }); if (Math.floor(A * 4) !== s.gl) { s.gl = Math.floor(A * 4); e.son.plop(); } }
    if (hay.length && ult < 0.5) e.pinta('I-olla', { px: 1452, py: 1060, alto: 1 - 0.05 * S(ult * 12.5), al: ch > 0 ? 0 : 1 });
    const bo = e.de('rebota'), hu = e.k('huye', 0, 0.15); if (bo >= 0 && hu < 1) { const k = lim(bo / 0.55), X = -260 + 1080 * k, t = e.de('suelo'), b = t < 0 ? 0 : Math.exp(-5 * t) * S(t * 18);
      if (t < 0) { const y = 1160 - 520 * S(k * Math.PI) - 60 * (1 - k); e.pinta('w-cae', { caja: [X - 327, y - 227, X + 327, y + 227], px: X, py: y, rot: -2 + 2 * k }); }
      else { sombra(e, 820, 1222, 260, 0.75 * (1 - hu)); e.pinta('w-mareado', { caja: [500, 712, 1108, 1243], px: 820, py: 1243, alto: 1 - 0.14 * b, al: 1 - hu, j: [[850, 800, 120, 0.09 * S(A * 3), 840, 930], [1040, 1180, 80, 0.12 * S(A * 5), 960, 1190]] }); for (let i = 0; i < 4; i++) if (Math.random() < dt * 5) { const g = A * 4 + i * 1.57; e.nace({ x: 850 + 150 * Math.cos(g), y: 700 + 34 * S(g), vida: 0.5, tam: 24, tipo: 1, color: [1, 0.85, 0.3] }); } cola(e, 1070, 1130, 0.5); } }
    if (sa > 0 && s.rx > -1700 && (bo < 0 || hu > 0)) { if (s.vez) s.rx -= 30 * dt; s.rx -= 620 * dt; const g = A * 12; pisa(e, 'pl', g); const x = s.rx; cola(e, 1185 + x, 815 - Math.abs(S(g)) * 60, 1, -520); sombra(e, 860 + x, 1228, 210, 0.7); fig(e, 'I-loboD', null, { x, y: -Math.abs(S(g)) * 60, rot: 0.06 * S(g), al: sa }); if (Math.random() < dt * 24) e.nace({ x: 1160 + x, y: 830, vx: 60, vy: -60, vida: 1.3, tam: 38, crece: 2, tipo: 0, suma: 0, color: [0.8, 0.8, 0.82], fuerza: 0.5 }); if (Math.random() < dt * 20) e.nace({ x: 860 + x, y: 1000, vx: 100, vy: -120, g: 900, vida: 0.8, tam: 20, tipo: 0, suma: 0, color: [0.9, 0.68, 0.3] }); }
    vuelan(e, s.ve, () => { e.son.plop(); e.chispas(...OLLA, 20, { v: 420, tipo: 0, color: [0.92, 0.7, 0.3], suma: 0, tam: 26, g: 900 }); }, 260); sueltos(e, s.ve, 'coge', () => 0.62);
    if (Math.random() < dt * 5) e.nace({ x: 1360 + Math.random() * 190, y: 800, vx: 0, vy: -60, vida: 2.4, tam: 50, crece: 1.8, tipo: 0, suma: 0, color: [0.95, 0.93, 0.9], fuerza: 0.22, onda: 1 + Math.random() * 4 }); if (Math.random() < dt * 5) e.nace({ x: 1330 + Math.random() * 240, y: 1070, vx: 4, vy: -90, vida: 1.3, tam: 12, tipo: 0, color: [1, 0.55, 0.15], onda: 1 + Math.random() * 6 });
    e.velo = { osc: 0.26, luces: [[1450, 980, 420, 0.1 * f, [1, 0.55, 0.2]]] };
  },
};

// ---------------------------------------------------------------- 10. La fiesta
const FAROLES = [['rojo', 442, 366, [1, 0.35, 0.25]], ['amarillo', 715, 425, [1, 0.85, 0.35]], ['verde', 1032, 440, [0.5, 1, 0.45]], ['azul', 1332, 412, [0.4, 0.7, 1]], ['rosa', 1630, 350, [1, 0.5, 0.85]]];
const NOTAS = [523, 587, 659, 784, 1046];
export const fiesta = {
  imgs: ['F-fondo', 'F-peqA', 'F-medA', 'F-mayA', 'F-mamaA', 'F-tresC', 'F-mamaC', ...['pe', 'me', 'ma'].flatMap((q) => [1, 2, 3].map((k) => `${q}-b${k}`)), ...FAROLES.map((f) => `F-${f[0]}`)],
  camara: [700, 800, 1.5],
  prepara(e) { e.est = { fa: FAROLES.map(() => 0), mx: 900 }; e.son.cama('viento', 0.03);
    e.sor = [cerdito(e, 'Pequeño', 400, 920, 120), cerdito(e, 'Mediano', 612, 900, 120), cerdito(e, 'Mayor', 865, 850, 140), petalos(e, 130, 1050, 150, BLANCO), petalos(e, 1440, 1180, 180, NARANJA), humo(e, 850, 170, 120), luciernagas(e, 1850, 900, 170), tilin(e, 1200, 160, 180, [1047, 1319, 1568, 2093])];
  },
  async guion(e) {
    const s = e.est; e.camara(620, 820, 1.75, 2.4); await e.di(46); await e.di(47); e.camara(1030, 540, 1.12, 1.6); const f = e.di(48); let t = e.A;
    const enciende = (i) => { if (s.fa[i]) return; const q = s.fa.filter(Boolean).length; s.fa[i] = t = e.A; e.son.nota(NOTAS[q], 1); e.son.coge(); e.chispas(FAROLES[i][1], FAROLES[i][2], 18, { v: 340, color: FAROLES[i][3] }); };
    e.al = { baja: (x, y) => { const c = FAROLES.map(([, a, b], i) => [Math.hypot(a - x, b - y), i]).sort((p, q) => p[0] - q[0])[0]; if (c[0] < 135 && !s.fa[c[1]]) { enciende(c[1]); return true; } } };
    await e.hasta(() => { const i = s.fa.findIndex((q) => !q); e.mano = i >= 0 && e.A - t > 2.6 && !e.habla('Narradora') ? FAROLES[i].slice(1, 3) : null; if (i >= 0 && e.A - t > 9) enciende(i); return i < 0 && e.A - Math.max(...s.fa) > 0.6; }); e.al = {}; e.mano = null; await f;
    e.son.brillo(); e.marca('baile'); s.son = 0; e.camara(850, 780, 1.35, 2); e.al.baja = (x, y) => { e.chispas(x, y, 12, { v: 300 }); e.son.brillo(); }; await e.di(49); await e.hasta(() => s.mx <= 0); e.sor.push(cerdito(e, 'Mamá', 1105, 830, 140)); await e.espera(3); e.marca('abrazo'); e.camara(900, 800, 1.7, 2.4); await e.espera(0.6); await e.di(50); e.camara(1000, 666, 1, 4);
    for (let i = 0; i < 6; i++) { const c = FAROLES[i % 5]; e.chispas(250 + 300 * i, 200 + 60 * (i % 2), 22, { v: 520, vida: 1.7, color: c[3] }); e.son.brillo(); await e.espera(0.45); } await e.espera(1);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, ba = e.de('baile') >= 0 ? 1 : 0, ab = e.k('abrazo', 0, 0.4), al = 1 - ab, viva = s.fa.filter(Boolean).length / 5;
    e.pinta('F-fondo', { caja: TODO, j: VIENTO_ARBOLES(A) }); FAROLES.forEach(([id, x, y], i) => { if (s.fa[i]) e.pinta(`F-${id}`, { al: su(0, 0.3, A - s.fa[i]) * (0.93 + 0.07 * S(A * 3 + i)), px: x, py: y - 70, bri: 0.1 * Math.exp(-3 * (A - s.fa[i])) }); });
    if (ba && !ab) { const q = Math.floor(A * 3.4); if (q !== s.so) { s.so = q; e.son.nota(NOTAS[[0, 2, 3, 2, 4, 3, 2, 1][q % 8]], 0.4, 0, 0.5); } }
    const g = A * (ba ? 5.3 : 2.4), b = (f) => ({ y: -Math.abs(S(g + f)) * (4 + 12 * viva + 14 * ba), rot: 0.045 * S(g + f) * (0.2 + 0.8 * ba), al });
    const una = (id, q, f, w, x = 0) => { sombra(e, F[id].p[0] + x, F[id].p[1], w, 0.65 * al); fig(e, id, q, { ...b(f), x }); };
    if (ab < 1) { if (ba) { if (s.mx > 0) s.mx = Math.max(0, s.mx - 330 * dt); una('F-mamaA', 'Mamá', 2.2, 150, s.mx); } if (!ba) { una('F-mayA', 'Mayor', 1.1, 120); una('F-medA', 'Mediano', 0.5, 110); una('F-peqA', 'Pequeño', 0, 100); }
      else [['ma', 855, 1056, 400, 'Mayor'], ['me', 612, 1062, 340, 'Mediano'], ['pe', 395, 1066, 322, 'Pequeño']].forEach(([id, x, y, h, q], i) => { const c = A * 1.7 + i * 0.33, f = Math.floor(c) % 6, u = c % 1, X = x + 26 * S(c * Math.PI / 3), gira = f === 2, pose = gira ? (u < 0.3 || u > 0.7 ? 1 : 2) : f % 2 ? 3 : 1; sombra(e, X, y, h * 0.32, 0.65 * al); pon(e, `${id}-b${pose}`, X, y - Math.abs(S(u * Math.PI)) * (gira ? 34 : 18) + salto(e, q), h, { al, quien: q, espejo: f > 3, rot: 0.05 * S(c * Math.PI) }); }); }
    if (ab > 0) { sombra(e, 820, 1080, 230, 0.65 * ab); fig(e, 'F-tresC', null, { al: ab, rot: 0.012 * S(A * 1.6) }); sombra(e, 1130, 1068, 140, 0.65 * ab); fig(e, 'F-mamaC', null, { al: ab, rot: 0.012 * S(A * 1.5 + 1) }); if (Math.random() < dt * 4) e.nace({ x: 650 + Math.random() * 600, y: 700, vy: -60, vida: 2.4, tam: 34, tipo: 1, color: [1, 0.6, 0.7], onda: 1 + Math.random() * 6 }); }
    if (Math.random() < dt * 4) e.nace({ x: 100 + Math.random() * 1800, y: 560 + Math.random() * 600, vx: 10, vy: -8, vida: 3, tam: 14, tipo: 0, color: [0.95, 0.85, 0.35], onda: 1 + Math.random() * 6 });
    const l = FAROLES.map(([, x, y, c], i) => [x, y, 240, s.fa[i] ? 0.2 * su(0, 0.4, A - s.fa[i]) : 0, c]); l[1][4] = [1, 0.75, 0.35]; e.velo = { osc: 0.42 - 0.26 * viva, luces: [l[0], l[1], l[3], l[4]] };
  },
};
export const ESCENAS = [[adios, n(1, 5)], [paja, n(6, 8)], [madera, n(9, 11)], [ladrillos, [...n(12, 16), ...n(51, 58)]], [catalejo, n(59, 65)], [soplo, [...n(17, 21), 92, 22, 23]], [rio, n(66, 71)], [cataplum, [...n(24, 27), 92, 28, 29]], [huida, n(30, 33)], [fuerte, [93, 94, ...n(34, 37), 72]],
  [manzano, n(73, 78)], [barril, n(79, 85)], [entra, [...n(86, 91), 38]], [sopa, [...n(39, 43), 95, 96, 44, 97, 45]], [fiesta, n(46, 50)]];
