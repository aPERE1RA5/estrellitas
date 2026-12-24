// Escenas de El gato con botas. Las posiciones son las de la lámina (2000 x 1333). Un doblez es [x, y, radio, giro, ejeX, ejeY, dx, dy, escala].
import { su, mez, lim } from './motor.js';
import { TODO, n, crearFig, sombra, cosa, reparte, enSuelo, vuelan, sueltos, hojas, polvo, pisa, crearCamino, pulsa, gracia, salto, vuelaPajaro, fogata, petalos, tilin, hojarasca } from './figuras.js';
const S = Math.sin;

// Cada recorte: p = pies, c = cabeza [x, y, radio, ejeX, ejeY], b = boca, t = pecho, m = lo que se mueve [x, y, radio, ejeX, ejeY, cuánto, velocidad]
const F = {
  '1-juanA': { p: [520, 1230], c: [510, 520, 150, 500, 660], b: [545, 628, 16], t: [470, 780, 130], m: [] },
  '1-juanC': { p: [520, 1230], c: [510, 520, 150, 500, 660], b: [545, 628, 20], t: [470, 780, 130], m: [] },
  '1-gatoA': { p: [890, 1178], c: [800, 870, 90, 830, 960], b: [785, 885, 12], t: [830, 1000, 90], m: [[1030, 1150, 60, 960, 1130, 0.06, 1.5]] },
  '1-gatoC': { p: [890, 1178], c: [810, 865, 90, 830, 960], b: [796, 895, 12], t: [830, 1010, 90], m: [[1030, 1150, 60, 960, 1130, 0.09, 3]] },
  '2-gatoD': { p: [1000, 1200], c: [1010, 610, 120, 1020, 720], b: [1030, 672, 16], t: [1030, 850, 110], m: [[810, 850, 90, 890, 1010, 0.05, 1.6]] },
  '2-gatoC': { p: [1000, 1200], c: [1010, 610, 120, 1020, 720], b: [1030, 672, 16], t: [1030, 850, 110], m: [[790, 850, 70, 850, 1000, 0.05, 1.6]] },
  '2-gatoS': { p: [1000, 1200], c: [1010, 600, 130, 1020, 720], b: [1032, 672, 16], t: [1030, 850, 110], m: [[790, 850, 70, 850, 1000, 0.07, 2.4]] },
  '2-juanA': { p: [1620, 1200], c: [1560, 390, 130, 1590, 510], b: [1555, 468, 18], t: [1610, 650, 130], m: [] },
  '2-juanC': { p: [1620, 1200], c: [1560, 390, 130, 1590, 510], b: [1555, 468, 18], t: [1610, 650, 130], m: [[1485, 610, 50, 1550, 690, 0.12, 13]] },
  '3-gatoA': { p: [1570, 1100], c: [1490, 610, 130, 1500, 730], b: [1463, 690, 14], t: [1550, 820, 110], m: [[1300, 840, 60, 1400, 820, 0.07, 2.6], [1780, 830, 70, 1760, 960, 0.08, 1.7]] },
  '3-gatoC': { p: [1060, 1170], c: [1070, 540, 110, 1060, 660], b: [1060, 640, 10], t: [1060, 800, 90], m: [[770, 700, 110, 850, 820, 0.04, 9], [690, 1100, 60, 800, 1060, 0.1, 5]] },
  '4-gatoA': { p: [460, 1190], c: [560, 710, 100, 520, 790], b: [556, 776, 12], t: [500, 880, 90], m: [[270, 830, 70, 300, 950, 0.07, 1.6], [730, 990, 90, 650, 900, 0.04, 2]] },
  '4-gatoC': { p: [460, 1190], c: [470, 680, 100, 490, 770], b: [500, 735, 10], t: [490, 880, 90], m: [[250, 850, 70, 290, 950, 0.08, 2]] },
  '4-prinA': { p: [1740, 985], c: [1700, 390, 80, 1700, 480], b: [1694, 428, 10], t: [1720, 560, 80], m: [] },
  '4-prinC': { p: [1700, 1010], c: [1630, 650, 90, 1660, 740], b: [1622, 704, 14], t: [1690, 790, 80], m: [[1500, 890, 60, 1590, 820, 0.07, 3]] },
  '4-reyC': { p: [1370, 990], c: [1385, 390, 60, 1385, 480], b: [1378, 440, 12], t: [1380, 640, 70], m: [] },
  '5-juanP': { p: [620, 740], c: [630, 430, 90, 640, 530], b: [628, 470, 8], t: [610, 600, 80], m: [[900, 420, 170, 730, 600, 0.02, 1.3], [760, 860, 60, 750, 770, 0.06, 1.7], [670, 880, 50, 680, 790, -0.06, 1.7]] },
  '5-juanS': { p: [1230, 1050], c: [1215, 920, 60, 1215, 985], b: [1205, 963, 10], t: [1230, 1010, 50], m: [[1050, 890, 50, 1110, 970, 0.2, 8], [1390, 900, 50, 1330, 980, -0.2, 8]] },
  '5-gatoG': { p: [450, 1230], c: [480, 810, 100, 480, 910], b: [516, 856, 14], t: [500, 1000, 90], m: [] },
  '5-juanT': { p: [830, 1090], c: [790, 930, 70, 790, 1000], b: [800, 973, 12], t: [780, 1050, 50], m: [] },
  '5-gatoT': { p: [1150, 1235], c: [1165, 890, 80, 1160, 960], b: [1180, 935, 10], t: [1160, 1050, 80], m: [[985, 1060, 40, 1010, 1090, 0.12, 2]] },
  '5-prinT': { p: [1400, 1225], c: [1435, 760, 70, 1430, 830], b: [1425, 800, 10], t: [1420, 870, 70], m: [] },
  '5-reyT': { p: [1730, 1230], c: [1730, 760, 90, 1730, 850], b: [1720, 812, 10], t: [1720, 950, 90], m: [] },
  '5-juanM': { p: [810, 1210], c: [820, 480, 110, 820, 590], b: [853, 548, 16], t: [800, 720, 110], m: [] },
  '5-gatoR': { p: [470, 1210], c: [490, 810, 110, 490, 900], b: [505, 835, 12], t: [480, 1000, 90], m: [[610, 890, 50, 560, 940, 0.2, 5], [270, 970, 70, 310, 1070, 0.1, 1.8]] },
  '5-prinR': { p: [1160, 1210], c: [1170, 520, 90, 1170, 610], b: [1163, 565, 10], t: [1170, 690, 80], m: [] },
  '5-reyR': { p: [1500, 1220], c: [1480, 640, 110, 1480, 740], b: [1475, 690, 12], t: [1490, 900, 110], m: [] },
  '6-gatoA': { p: [690, 1115], c: [690, 760, 90, 690, 830], b: [718, 805, 10], t: [700, 900, 80], m: [] },
  '6-gatoV': { p: [690, 1115], c: [710, 760, 90, 700, 830], b: [721, 800, 10], t: [700, 900, 80], m: [] },
  '6-juanA': { p: [1000, 1130], c: [1000, 450, 100, 1000, 550], b: [1000, 512, 12], t: [1000, 640, 100], m: [] },
  '6-juanB': { p: [1000, 1130], c: [1000, 450, 100, 1000, 550], b: [1000, 512, 12], t: [1000, 640, 100], m: [] },
  '6-juanC': { p: [1000, 1130], c: [1000, 450, 100, 1000, 550], b: [1000, 512, 12], t: [1000, 640, 100], m: [] },
  '6-juanD': { p: [1000, 1130], c: [1000, 440, 120, 1000, 550], b: [997, 520, 12], t: [1000, 640, 100], m: [] },
  '6-juanV': { p: [1000, 1130], c: [1000, 450, 100, 1000, 550], b: [1008, 512, 14], t: [1000, 640, 100], m: [[870, 900, 70, 890, 800, 0.03, 1.4]] },
  '6-prinA': { p: [1310, 1115], c: [1300, 520, 90, 1310, 600], b: [1288, 564, 10], t: [1310, 680, 80], m: [] },
  '6-prinV': { p: [1310, 1115], c: [1300, 520, 90, 1310, 600], b: [1287, 568, 12], t: [1310, 680, 80], m: [[1130, 760, 50, 1210, 720, 0.07, 2.4]] },
  '6-reyA': { p: [1610, 1125], c: [1600, 640, 100, 1600, 730], b: [1587, 680, 14], t: [1600, 850, 100], m: [] },
  '7-carroza': { p: [450, 1215], c: [640, 1030, 50, 590, 1070], b: [640, 1060, 1], t: [600, 1080, 40], m: [[700, 1040, 40, 660, 1070, 0.04, 8]] },
  '7-gatoF': { p: [210, 430], c: [290, 90, 90, 290, 170], b: [315, 150, 8], t: [270, 230, 60], m: [[70, 300, 60, 150, 310, 0.14, 7], [80, 205, 60, 180, 190, 0.1, 9], [340, 380, 60, 300, 320, 0.22, 9], [120, 390, 60, 180, 340, -0.22, 9]] },
  '7-campA': { p: [1150, 1180], c: [1150, 490, 100, 1170, 600], b: [1140, 570, 14], t: [1150, 690, 100], m: [] },
  '7-campC': { p: [1150, 1180], c: [1150, 490, 100, 1170, 600], b: [1141, 567, 14], t: [1150, 690, 100], m: [] },
  '7-prinA': { p: [340, 1080], c: [370, 450, 80, 360, 540], b: [382, 506, 10], t: [340, 620, 70], m: [] },
  '7-prinC': { p: [820, 1130], c: [890, 460, 80, 880, 540], b: [890, 503, 12], t: [850, 640, 70], m: [[1080, 610, 40, 980, 660, 0.06, 3]] },
  '7-juanA': { p: [600, 1080], c: [620, 420, 80, 610, 500], b: [630, 472, 8], t: [600, 620, 80], m: [] },
  '7-juanC': { p: [600, 1080], c: [620, 420, 80, 610, 500], b: [630, 472, 8], t: [600, 620, 80], m: [] },
  '7-gatoA': { p: [1660, 1165], c: [1640, 730, 90, 1650, 810], b: [1628, 766, 10], t: [1650, 900, 80], m: [[1840, 900, 60, 1820, 1000, 0.08, 1.6]] },
  '7-gatoC': { p: [1660, 1165], c: [1640, 730, 90, 1650, 810], b: [1632, 783, 14], t: [1650, 920, 80], m: [[1500, 770, 50, 1580, 820, 0.1, 4], [1840, 900, 60, 1820, 1000, 0.08, 2.4]] },
  '8-gatoC': { p: [600, 1245], c: [595, 865, 85, 610, 930], b: [628, 893, 12], t: [610, 990, 60], m: [[715, 955, 50, 670, 985, 0.1, 2.6], [445, 1030, 50, 480, 1100, 0.1, 1.6]] },
  '8-ogro': { p: [1110, 1180], c: [1095, 435, 140, 1095, 555], b: [1080, 515, 34], t: [1090, 670, 170], v: [1070, 700, 110], m: [[1178, 880, 60, 1175, 810, 0.09, 2.2]] }, // la llave se balancea
  '9-gatoA': { p: [555, 1212], c: [560, 830, 95, 570, 880], b: [572, 842, 12], t: [570, 980, 70], m: [[405, 980, 50, 425, 1060, 0.1, 1.6]] },
  '9-ogro': { p: [1110, 1165], c: [1095, 450, 140, 1095, 560], b: [1090, 508, 30], t: [1100, 640, 150], v: [1080, 720, 110], m: [[800, 720, 70, 900, 690, 0.1, 2.2], [1470, 720, 70, 1360, 690, -0.1, 2.2], [1005, 890, 45, 1000, 835, 0.1, 2.3]] },
  '9-leon': { p: [1110, 1140], c: [970, 640, 180, 1000, 780], b: [970, 735, 40], t: [1000, 850, 110], m: [[1415, 985, 50, 1330, 950, 0.12, 2.4]] },
  '9-elefante': { p: [1100, 1105], c: [930, 520, 180, 1000, 620], b: [880, 690, 25], t: [1050, 780, 140], m: [[730, 330, 110, 760, 560, 0.08, 1.8], [1150, 560, 110, 1060, 560, 0.04, 2.6], [1365, 900, 45, 1345, 800, 0.15, 2]] },
  '9-gatoL': { p: [390, 375], c: [460, 270, 80, 430, 310], b: [467, 322, 12], t: [370, 300, 60], m: [[290, 170, 60, 290, 250, 0.07, 9]] },
  '9-gatoE': { p: [400, 360], c: [395, 190, 80, 405, 235], b: [408, 215, 10], t: [400, 280, 50], m: [[262, 260, 45, 285, 325, 0.1, 1.8], [490, 370, 40, 475, 335, 0.12, 3]] },
  '9-gatoR': { p: [690, 1130], c: [750, 790, 110, 720, 870], b: [765, 850, 12], t: [720, 910, 70], m: [[500, 1130, 55, 480, 1080, 0.05, 1.7]] },
  '9-raton': { p: [1055, 1135], c: [1040, 970, 75, 1050, 1015], b: [1023, 1014, 8], t: [1050, 1060, 40], m: [[1145, 1010, 40, 1135, 1080, 0.1, 3], [1000, 1030, 20, 1010, 1050, 0.2, 5]] },
  '10-campA': { p: [325, 1195], c: [360, 580, 100, 360, 660], b: [385, 632, 12], t: [340, 760, 90], m: [[435, 760, 60, 430, 800, 0.04, 3]] },
  '10-reyA': { p: [690, 1190], c: [690, 590, 130, 690, 700], b: [700, 668, 12], t: [690, 780, 120], m: [] },
  '10-prinA': { p: [980, 1185], c: [980, 600, 100, 990, 680], b: [970, 645, 12], t: [980, 780, 80], m: [] },
  '10-juanA': { p: [1210, 1195], c: [1205, 580, 110, 1210, 670], b: [1200, 637, 12], t: [1210, 780, 100], m: [] },
  '10-gatoA': { p: [1455, 1210], c: [1450, 800, 110, 1455, 890], b: [1438, 856, 12], t: [1455, 980, 90], m: [[1610, 980, 55, 1590, 1060, 0.1, 1.8]] },
  '10-raton': { p: [1820, 1250], c: [1805, 1110, 60, 1810, 1150], b: [1783, 1148, 7], t: [1805, 1190, 40], m: [[1905, 1250, 30, 1875, 1235, 0.12, 2]] },
  '10-reyes': { p: [510, 1190], c: [360, 590, 100, 360, 680], b: [388, 630, 12], t: [610, 800, 120], m: [[675, 590, 110, 675, 700, 0.03, 2.2]] },
  '10-novios': { p: [1090, 1170], c: [980, 590, 110, 980, 670], b: [1002, 660, 12], t: [980, 760, 90], m: [[1215, 600, 100, 1215, 690, 0.03, 2]] },
  '10-gatoC': { p: [1515, 1210], c: [1500, 850, 100, 1500, 920], b: [1487, 881, 12], t: [1500, 990, 90], m: [[1650, 980, 50, 1640, 1050, 0.1, 3], [1515, 710, 60, 1515, 790, 0.05, 4]] },
  '8-gatoA': { p: [510, 1230], c: [520, 850, 90, 520, 930], b: [542, 876, 10], t: [520, 1040, 80], m: [[360, 1030, 50, 385, 1100, 0.1, 1.6]] },
};
const fig = crearFig(F);
const pie = (e, id, w, al = 0.7, x = 0) => sombra(e, F[id].p[0] + x, F[id].p[1], w, al);
/** El mismo personaje en dos posturas: `k` de 0 (la primera) a 1. */
const cambia = (e, a, b, quien, k, o = {}) => { const { al = 1 } = o; fig(e, a, quien, { ...o, al: al * (1 - su(0.5, 1, k)) }); fig(e, b, quien, { ...o, al: al * su(0, 0.5, k) }); };
const caja = (e, id) => { const [a, b, c, d] = e.cajas[id]; return { x: (a + c) / 2, y: (b + d) / 2, w: c - a }; };
const pajaros = (e, cada = 3) => { const s = e.est; s.pio ??= 1; if (e.A > s.pio) { s.pio = e.A + cada + Math.random() * 5; e.son.pio(0.85 + Math.random() * 0.4); } };
const gatito = (e, x, y, r, alto = 1) => gracia(e, x, y, r, 'gato', () => e.son.maulla(alto));

// ---------------------------------------------------------------- 1. Medio pan para cada uno
const PAN = [1290, 900], ANCHO_PAN = 380, MEDIO = 0.64; // las mitades enseñan la miga: juntas son un poco más anchas que el pan entero
export const molino = {
  imgs: ['1-fondo', '1-juanA', '1-juanC', '1-gatoA', '1-gatoC', '1-aspa', '1-eje', 'o-pan', 'o-panI', 'o-panD'],
  camara: [1000, 666, 1],
  prepara(e) {
    const s = e.est = { g: 0, vel: 0, roto: 0, mitad: enSuelo([{ id: 'o-panD', x: PAN[0] + 130, y: PAN[1] + 40, w: ANCHO_PAN * MEDIO }]) }; e.son.cama('viento', 0.03);
    e.sor = [gatito(e, 850, 1000, 170), gracia(e, 510, 560, 150, 'juan', () => e.son.brinca()), [1490, 420, 240, () => { s.vel += 1.6; e.son.chirria(); }], [300, 230, 260, () => vuelaPajaro(e, 300, 260)], [1740, 1130, 180, () => { e.son.brillo(); e.chispas(1740, 1100, 14, { tipo: 2, suma: 0, color: [1, 0.85, 0.25] }); }]];
  },
  async guion(e) {
    const s = e.est, [px, py] = PAN; e.camara(700, 780, 1.4, 7); await e.di(1); e.camara(620, 720, 1.65, 2); await e.di(2);
    e.arriba(true); e.marca('pan'); e.son.coge(); e.camara(930, 820, 1.16, 1.4); const f = e.di(3); await e.espera(0.8);
    await pulsa(e, 2, PAN, (k) => { s.roto = k; s.tr = e.A; e.son.chasca(); e.son.puntada(); e.son.soplo(1400, 0.8, 0.18, 0.4); e.chispas(px, py, 12 * k, { v: 230, tipo: 0, suma: 0, color: [0.86, 0.62, 0.32], tam: 16 }); }, { radio: 240, pausa: 0.5 });
    e.marca('juan'); await e.espera(0.5); await reparte(e, s.mitad, { a: () => [800, 930], cerca: 240, radio: 190 }); await f; e.arriba(false);
    e.marca('gira'); e.son.ronronea(); e.camara(820, 900, 1.8, 1.4); await e.espera(1.6); await e.di(4); e.camara(600, 760, 1.6, 1.2); await e.di(5); e.camara(1000, 666, 1, 2); await e.espera(1.8);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, [px, py] = PAN, kj = e.k('juan', 0.35, 0.7), gira = e.k('gira', 0, 2.5);
    s.vel += (0.75 * gira - s.vel) * (1 - Math.exp(-dt * 0.9)); s.g += s.vel * dt;
    e.pinta('1-fondo', { caja: TODO, j: [[1700, 1120, 90, 0.02 * S(A * 1.3), 1700, 1200]] });
    for (let i = 0; i < 4; i++) e.pinta('1-aspa', { px: 1490, py: 378, rot: s.g + i * Math.PI / 2 }); e.pinta('1-eje', { px: 1490, py: 378, rot: s.g });
    cambia(e, '1-juanA', '1-juanC', 'Juan', kj, { rot: 0.03 * S(A * 20) * (salto(e, 'juan') ? 1 : 0) }); const m = s.mitad[0], kg = m.en === 'dentro' ? su(0, 0.35, A - m.t) : 0; pie(e, '1-gatoA', 170); cambia(e, '1-gatoA', '1-gatoC', 'Gato', kg, { y: salto(e, 'gato') });
    // el pan crece desde las manos de Juan; con dos toques se parte
    const kp = e.k('pan', 0, 0.8); if (kp > 0 && kj < 1) { const [x, y] = [mez(620, px, kp), mez(770, py, kp) - 120 * S(kp * Math.PI)], z = A - (s.tr ?? -9), abre = s.roto ? 10 + 6 * S(z * 30) * Math.exp(-6 * z) + (s.roto > 1 ? 60 * su(0, 0.3, z) : 0) : 0, esc = mez(0.3, 1, kp) * (1 + 0.02 * S(A * 3)), kv = e.k('juan', 0, 0.45);
      sombra(e, x, py + 190, 200 * kp, 0.5 * (1 - kv)); const w = ANCHO_PAN * MEDIO; if (!s.roto) cosa(e, 'o-pan', x, y, ANCHO_PAN, { esc, bri: 0.05 + 0.05 * S(A * 4) }); else cosa(e, 'o-panI', mez(x - abre - 118 * esc, 650, kv), mez(y, 770, kv) - 130 * S(kv * Math.PI), w, { esc: mez(esc, 0.3, kv), rot: -abre * 0.002, al: 1 - su(0.8, 1, kv), bri: 0.05 + 0.05 * S(A * 4) });
      if (s.roto && kv <= 0) cosa(e, 'o-panD', x + abre + 118 * esc, y, w, { esc, rot: abre * 0.002, bri: 0.05 + 0.05 * S(A * 4) }); }
    vuelan(e, s.mitad, () => { e.son.plop(); e.chispas(800, 930, 16); }); if (e.de('juan') > 0) sueltos(e, s.mitad.map((c) => c), 'juan', () => 0.3);
    if (gira && Math.random() < dt * 2) e.nace({ x: 820 + Math.random() * 120, y: 800, vy: -46, vida: 2.2, tam: 30, tipo: 1, color: [1, 0.6, 0.7], onda: 1 + Math.random() * 6 });
    pajaros(e); polvo(e); e.velo = { rayo: [120, 0, 0.3, 1.1], rayoc: [1, 0.86, 0.55, 0.14] };
  },
};

// ---------------------------------------------------------------- 2. Las botas
const ROPA = [{ id: '2-botaI', x: 430, y: 1120, w: 150 }, { id: '2-botaD', x: 650, y: 1150, w: 168 }, { id: '2-capa', x: 1320, y: 1070, w: 260 }, { id: '2-sombrero', x: 290, y: 1000, w: 300 }];
export const botas = {
  imgs: ['2-fondo', '2-gatoD', '2-pieI', '2-pieD', '2-botaI', '2-botaD', '2-capa', '2-sombrero', '2-gatoC', '2-gatoS', '2-reflejo', '2-juanA', '2-juanC'],
  camara: [1040, 760, 1.5],
  prepara(e) {
    e.est = { ropa: enSuelo(ROPA) }; e.son.cama('viento', 0.02);
    e.sor = [gatito(e, 1010, 640, 180), gracia(e, 1600, 460, 200, 'juan', () => e.son.brinca()), [520, 660, 220, () => { e.son.soplo(300, 1, 0.8, 0.4); e.chispas(560, 640, 18, { v: 160, tipo: 0, suma: 0, color: [1, 0.98, 0.92], tam: 40, g: 60 }); }], [1330, 600, 130, () => { e.son.brillo(); e.chispas(1330, 560, 12); }], [260, 900, 150, () => { e.son.golpe(); e.chispas(260, 860, 14, { v: 120, tipo: 0, suma: 0, color: [1, 0.98, 0.92], tam: 50, g: 40 }); }]];
  },
  async guion(e) {
    const s = e.est, sitio = (c) => { const q = caja(e, c.id); return [q.x, q.y]; }; e.camara(1030, 680, 1.7, 5); await e.di(6); e.arriba(true); e.marca('ropa'); e.camara(900, 700, 1.02, 1.4); const f = e.di(7);
    for (const c of s.ropa) await reparte(e, [c], { a: sitio, cerca: 260, radio: 150 }); await f; e.arriba(false); // primero las botas, luego la capa y después el sombrero
    e.marca('listo'); e.son.brillo(); e.chispas(1010, 700, 34, { v: 520 }); e.camara(1130, 680, 1.5, 1.4); await e.espera(0.8); await e.di(8); e.camara(1240, 700, 1.25, 2); await e.di(9); await e.espera(0.8);
  },
  dibuja(e) {
    const { A } = e, s = e.est, li = e.k('listo', 0, 0.3), [bi, bd, ca, so] = s.ropa, puesta = (c) => c.en === 'dentro', kc = puesta(ca) ? su(0, 0.3, A - ca.t) : 0, ks = puesta(so) ? su(0.05, 0.35, A - so.t) : 0;
    e.pinta('2-fondo', { caja: TODO }); e.pinta('2-reflejo', { al: ks, rot: 0.01 * S(A * 1.6), px: 1338, py: 840 }); const y = salto(e, 'gato') + -Math.abs(S(A * 5)) * 16 * li * (A % 5 < 2.4 ? 1 : 0.2), giro = 0.02 * S(A * 2.4) * li;
    pie(e, '2-gatoD', 190); if (kc < 1) { const al = 1 - su(0.5, 1, kc); if (!puesta(bi)) e.pinta('2-pieI', { y, al }); if (!puesta(bd)) e.pinta('2-pieD', { y, al }); fig(e, '2-gatoD', 'Gato', { y, al, alto: 1 }); if (puesta(bi)) e.pinta('2-botaI', { y, al }); if (puesta(bd)) e.pinta('2-botaD', { y, al }); }
    if (kc > 0) cambia(e, '2-gatoC', '2-gatoS', 'Gato', ks, { y, rot: giro, al: su(0, 0.5, kc) }); if (puesta(so) && ks < 0.6) e.pinta('2-sombrero', { y });
    pie(e, '2-juanA', 170); cambia(e, '2-juanA', '2-juanC', 'Juan', li, { y: salto(e, 'juan') });
    vuelan(e, s.ropa, (c) => { const q = caja(e, c.id); e.son.plop(); e.son.tono(500, 900, 0.14, 0.1); e.chispas(q.x, q.y, 16); }, 200); sueltos(e, s.ropa, 'ropa', (c) => caja(e, c.id).w / c.w);
    polvo(e, [1, 0.9, 0.6], 4); e.velo = { osc: 0.12, rayo: [380, 380, 0.2, 1.0], rayoc: [1, 0.86, 0.5, 0.22] };
  },
};

// ---------------------------------------------------------------- 3. Los conejos
const MADRIGUERAS = [[190, 660], [640, 515], [1245, 540], [1545, 640], [1810, 650], [1620, 385]], BOCA_SACO = [1140, 1010];
const GAZAPOS = [['negro', 1], ['gris', 0], ['canela', 1], ['manchas', 2], ['blanco', 0], ['marron', 0]]; // de atrás adelante, y la madriguera de cada uno
export const conejos = {
  imgs: ['3-fondo', '3-gatoA', '3-gatoC', '3-saco', ...GAZAPOS.map(([c]) => `3-${c}`), 'o-zanahoria'],
  camara: [1000, 666, 1],
  prepara(e) {
    const s = e.est = { za: enSuelo([[330, 1080], [540, 1170], [770, 1200], [1010, 1195]].map(([x, y], i) => ({ id: 'o-zanahoria', x, y, w: 180, bajo: 0.2, rot: 0.5 + 0.2 * (i % 2) }))), oj: null }; e.son.cama('viento', 0.03);
    e.sor = [gatito(e, 1490, 640, 180), ...MADRIGUERAS.filter((m, i) => i !== 3).map(([x, y]) => [x, y, 85, () => { s.oj = [x, y, e.A]; e.son.brinca(); }]), [1000, 200, 300, () => vuelaPajaro(e, 1000, 260)], ...GAZAPOS.map(([c]) => { const q = caja(e, `3-${c}`); return [q.x, q.y, 105, () => { if (e.de('sale') < 5 || e.de('entran') >= 0) return; e.marca(`g-${c}`); e.son.brinca(); }]; })];
  },
  async guion(e) {
    const s = e.est; e.camara(1200, 720, 1.25, 5); await e.di(10); e.arriba(true); e.marca('zana'); e.camara(900, 760, 1.05, 1.5); const f = e.di(11); await reparte(e, s.za, { a: () => BOCA_SACO, cerca: 260 }); await f; e.arriba(false);
    e.marca('sale'); e.camara(760, 720, 1.2, 1.6); for (let i = 0; i < 6; i++) { const t = e.A + 0.2 + i * 0.75; s[`p${i}`] = t; } const g = e.di(12); await e.espera(5.4); await g; e.camara(1250, 740, 1.3, 1.4); await e.di(13);
    e.marca('entran'); e.camara(980, 800, 1.2, 1.4); const h = e.di(14); await e.espera(4.4); await h; e.son.brillo(); e.marca('anda'); e.camara(1240, 740, 1.15, 3); await e.espera(3.6);
  },
  dibuja(e) {
    const { A } = e, s = e.est, an = e.k('anda', 0, 0.35), ta = Math.max(0, e.de('anda') - 0.5);
    e.pinta('3-fondo', { caja: TODO }); if (an < 1) { sombra(e, 960, 1120, 330, 0.7); e.pinta('3-saco', { al: 1 - su(0.5, 1, an), px: 980, py: 1140, alto: 1 + 0.012 * S(A * 9) * (e.de('entran') > 0 && an <= 0 ? 1 : 0) }); }
    GAZAPOS.forEach(([c, m], i) => {
      const t = e.de('sale') < 0 ? -1 : A - s[`p${i}`]; if (t < 0) return; const id = `3-${c}`, q = caja(e, id), b = e.cajas[id][3], [mx, my] = MADRIGUERAS[m], k = su(0, 1.1, t), te = e.de('entran') < 0 ? -1 : e.de('entran') - 0.3 - (5 - i) * 0.6, v = su(0, 0.6, te); if (te > 0.6) return;
      if (Math.floor(t / 0.36) !== s[id] && t < 1.1) { s[id] = Math.floor(t / 0.36); e.son.brinca(); } if (te > 0 && !s[`e${i}`]) { s[`e${i}`] = 1; e.son.brinca(); setTimeout(() => e.son.plop(), 480); }
      const x = mez(mez(mx, q.x, k), BOCA_SACO[0], v), y = mez(mez(my + 40, b, k), BOCA_SACO[1] + 40, v) - Math.abs(S(k * Math.PI * 3)) * 70 * (k < 1 ? 1 : 0) - 190 * S(v * Math.PI) + salto(e, c, 50); sombra(e, mez(mx, q.x, k), mez(my + 40, b, k) - 4, 90 * k, 0.6 * (1 - v));
      e.pinta(id, { px: q.x, py: b, x: x - q.x, y: y - b, esc: mez(mez(0.3, 1, k), 0.5, v), al: su(0, 0.12, t) * (1 - su(0.8, 1, v)), rot: 0.06 * S(A * 2 + i) * (k < 1 ? 1 : 0.25) + 0.5 * v, alto: 1 + 0.012 * S(A * 3 + i) });
    });
    const x = 330 * ta, g = A * 7, m = ta > 0 ? 1 : 0; if (m) pisa(e, 'p', g); if (an < 1) { pie(e, '3-gatoA', 200, 0.7 * (1 - an)); fig(e, '3-gatoA', 'Gato', { al: 1 - su(0.5, 1, an), y: salto(e, 'gato') }); }
    if (an > 0) { pie(e, '3-gatoC', 210, 0.7 * an, 330 + x); fig(e, '3-gatoC', null, { al: su(0, 0.5, an), x: 330 + x, y: -Math.abs(S(g)) * 18 * m, rot: 0.03 * S(g) * m }); }
    vuelan(e, s.za, () => { e.son.plop(); e.chispas(...BOCA_SACO, 12); }, 200); sueltos(e, s.za, 'zana', () => 0.7); pajaros(e); hojas(e); polvo(e);
    const o = s.oj, to = o ? A - o[2] : 9; e.velo = { rayo: [1000, -200, -0.5, 0.5], rayoc: [1, 0.95, 0.6, 0.16], ojos: o ? [o[0], o[1] + 8, 9, su(0, 0.2, to) * (1 - su(1.3, 1.6, to)) * (to % 0.7 < 0.1 && to > 0.3 ? 0 : 1)] : undefined };
  },
};

// ---------------------------------------------------------------- 4. El regalo
const SALTAN = ['blanco', 'marron', 'gris', 'negro', 'canela', 'manchas'], BOCA_4 = [985, 975];
export const regalo = {
  imgs: ['4-fondo', '4-gatoA', '4-gatoC', '4-prinA', '4-prinC', '4-reyC', '4-sacoA', '4-sacoC', ...SALTAN.map((c) => `4-${c}`)],
  camara: [900, 720, 1.2],
  prepara(e) {
    e.est = { sal: [] };
    e.sor = [gatito(e, 480, 780, 170), gracia(e, 1700, 520, 150, 'prin', () => e.son.brillo()), gracia(e, 1385, 520, 170, 'rey', () => { [0, 0.16, 0.32].forEach((t) => e.son.tono(210, 150, 0.13, 0.22, { tipo: 'triangle', en: t })); }), [330, 350, 230, () => vuelaPajaro(e, 300, 420)], [870, 350, 180, () => vuelaPajaro(e, 800, 420)],
      ...SALTAN.map((c) => { const q = caja(e, `4-${c}`); return [q.x, q.y, 105, () => { if (e.est.sal.length < 6) return; e.marca(`g-${c}`); e.son.brinca(); }]; })];
  },
  async guion(e) {
    const s = e.est; e.camara(560, 800, 1.6, 2); await e.di(15); e.camara(900, 760, 1.15, 2); await e.di(16); e.arriba(true); e.camara(900, 860, 1.1, 1.4); let cuenta = e.di(17), van = 0;
    await pulsa(e, 6, [985, 1000], () => { s.sal.push(e.A); const q = 57 + van++; e.son.brinca(); e.son.hojas(); e.chispas(...BOCA_4, 12); cuenta = cuenta.then(() => e.di(q)); }, { radio: 230, pausa: 0.7 }); await cuenta; await cuenta; e.arriba(false);
    e.marca('listo'); e.son.brillo(); e.camara(1540, 690, 1.45, 1.4); await e.di(18); e.camara(1380, 560, 1.7, 1.3); await e.di(19); e.camara(1000, 700, 1.02, 2); await e.espera(1.4);
  },
  dibuja(e) {
    const { A } = e, s = e.est, li = e.k('listo', 0, 0.3), ab = s.sal.length ? su(0, 0.2, A - s.sal[0]) : 0, t = A - (s.sal.at(-1) ?? -9), bote = Math.exp(-6 * t) * S(t * 26);
    e.pinta('4-fondo', { caja: TODO }); const ri = salto(e, 'rey', 9); if (li > 0 || ri) fig(e, '4-reyC', 'Rey', { al: Math.max(li, ri ? 1 : 0), alto: 1, cabeza: ri * 0.004 });
    pie(e, '4-prinA', 120, 0.5 * (1 - li)); cambia(e, '4-prinA', '4-prinC', 'Princesa', li, { y: salto(e, 'prin') });
    const conejo = (c, i) => { const h = A - s.sal[i]; if (!(h > 0)) return; const id = `4-${c}`, q = caja(e, id), b = e.cajas[id][3], k = su(0, 0.65, h), x = mez(BOCA_4[0], q.x, k), y = mez(BOCA_4[1], b, k) - 260 * S(k * Math.PI) * (1 - 0.3 * k) - (k >= 1 ? Math.abs(S(A * 4.4 + i * 1.3)) * 26 : 0) + salto(e, c, 60); sombra(e, q.x, b, 100 * k, 0.55 * k); e.pinta(id, { px: q.x, py: b, x: x - q.x, y: y - b, esc: mez(0.5, 1, k), al: su(0, 0.1, h), rot: (k >= 1 ? 0.05 * S(A * 4.4 + i * 1.3) : -0.3 * S(k * Math.PI) * Math.sign(q.x - BOCA_4[0])) }); };
    [2].forEach((i) => conejo(SALTAN[i], i)); pie(e, '4-gatoA', 180); cambia(e, '4-gatoA', '4-gatoC', 'Gato', li, { y: salto(e, 'gato') });
    const mueve = s.sal.length < 6 ? 0.012 * S(A * 11) * (A % 2.2 < 0.8 ? 1 : 0) : 0; sombra(e, 985, 1172, 170, 0.6); e.pinta('4-sacoA', { al: 1 - su(0.5, 1, ab), px: 985, py: 1175, rot: mueve, bri: 0.04 * S(A * 4) }); e.pinta('4-sacoC', { al: su(0, 0.5, ab), px: 985, py: 1175, rot: mueve, alto: 1 + 0.07 * bote });
    [1, 0, 3, 4, 5].forEach((i) => conejo(SALTAN[i], i)); polvo(e, [1, 0.9, 0.6], 3); e.velo = { rayo: [330, 60, 0.0, 0.75], rayoc: [1, 0.9, 0.62, 0.16] };
  },
};

// ---------------------------------------------------------------- 5. ¡Al agua!
const AGUA = [820, 1040];
export const rio = {
  imgs: ['5-fondo', '5-juanP', '5-juanS', '5-onda', '5-gatoG', '5-carroza', '5-carrozaV', '5-juanT', '5-gatoT', '5-prinT', '5-reyT', '5-soga1', '5-soga2', '5-soga3', '5-juanM', '5-charco', '5-gatoR', '5-prinR', '5-reyR'],
  camara: [800, 700, 1.3],
  prepara(e) {
    e.est = { tira: 0, tt: -9 }; e.son.cama('arroyo', 0.05);
    e.sor = [gracia(e, 1880, 460, 110, 'caballos', () => { if (e.de('para') >= 0) e.son.relincha(); }), [1250, 950, 200, () => { e.son.plop(); s_onda(e, 1250, 950); }], [250, 180, 260, () => vuelaPajaro(e, 300, 260)], [1500, 700, 200, () => vuelaPajaro(e, 1450, 640)]];
  },
  async guion(e) {
    const s = e.est; e.camara(720, 660, 1.6, 4); const f = e.di(20); await e.espera(4.3); e.marca('cae'); e.son.tono(900, 260, 0.5, 0.14); await e.espera(0.62); e.marca('chof'); e.son.chof(); e.tiembla(0.5); e.chispas(...AGUA, 40, { v: 620, tipo: 0, suma: 0, color: [0.72, 0.88, 0.98], tam: 34, g: 1100 }); e.camara(800, 860, 1.5, 0.8); await f;
    e.marca('grita'); e.camara(620, 880, 1.45, 1.2); await e.di(21); e.marca('para'); e.camara(1640, 500, 2.1, 1.6); for (let i = 0; i < 6; i++) setTimeout(() => e.est === s && e.son.toc(), i * 190); setTimeout(() => e.est === s && e.son.relincha(), 1300); await e.di(22);
    e.arriba(true); e.camara(1130, 900, 1.08, 1.4); const g = e.di(23); await e.espera(0.6);
    await pulsa(e, 5, [1100, 1000], (k) => { s.tira = k; s.tt = e.A; e.son.tiron(); if (k < 4) e.son.plop(); e.tiembla(0.25); e.chispas(830, 1080, 12, { v: 300, tipo: 0, suma: 0, color: [0.72, 0.88, 0.98], tam: 24, g: 800 }); }, { radio: 420, pausa: 0.65, listo: () => e.A > 1 }); await g; e.arriba(false);
    e.marca('fuera'); e.son.chof(); e.chispas(810, 1080, 36, { v: 560, tipo: 0, suma: 0, color: [0.72, 0.88, 0.98], g: 1000 }); e.camara(900, 760, 1.3, 1.2); await e.espera(1); s.at = e.A; e.son.achis(); await e.espera(0.5); await e.di(24); e.camara(950, 700, 1.1, 1.6); await e.espera(1.4);
    e.sor.push(gatito(e, 480, 900, 170));
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, tc = e.de('cae'), ch = e.de('chof'), fu = e.k('fuera', 0, 0.5), al = 1 - su(0.4, 1, fu), z = A - s.tt, tug = Math.exp(-5 * z) * S(Math.min(z, 0.62) * 5) * 26, hay = (k) => (s.tira >= k ? su(0, 0.3, A - (s[`h${k}`] ??= A)) : 0);
    e.pinta('5-fondo', { caja: TODO, j: [[150, 120, 200, 0.018 * S(A), 180, 330], [1370, 220, 130, 0.015 * S(A * 1.1), 1400, 480], [1840, 660, 70, 0.04 * S(A * 1.3), 1840, 800], [560, 1100, 70, 0.04 * S(A * 1.2 + 1), 560, 1190]] });
    const kp = e.k('para', 0, 1.8), [h1, h2, h3] = [hay(1), hay(2), hay(3)]; if (kp > 0) { const g = A * 9, o = { x: -230 * (1 - kp), y: 10 * (1 - kp) - Math.abs(S(g)) * 4 * (kp < 1 ? 1 : 0) + salto(e, 'caballos', 12), px: 1760, py: 530, esc: mez(0.72, 1, kp), j: [[1880, 430, 34, 0.05 * S(A * 1.6), 1850, 470]] }; e.pinta('5-carroza', { ...o, al: su(0, 0.2, kp) * (1 - h2) }); if (h2 > 0) e.pinta('5-carrozaV', { ...o, al: Math.min(1, h2 * 2) }); }
    // Juan pesca, se resbala y cae al agua
    if (ch < 0) { const k = Math.max(0, tc); fig(e, '5-juanP', 'Juan', { x: 330 * k, y: -260 * k + 1250 * k * k, rot: 2.2 * k * k, esc: 1 - 0.25 * k }); }
    if (ch >= 0) {
      const nada = al * (1 - h1); e.pinta('5-onda', { al: su(0, 0.3, ch) * al, px: 790, py: 1085, esc: 1 + 0.03 * S(A * 3), x: 24 * (1 - h1), y: -30 * (1 - h1) }); if (Math.random() < dt * 5 * al) s_onda(e, 640 + Math.random() * 330, 1050 + Math.random() * 60);
      if (nada > 0) fig(e, '5-juanS', 'Juan', { x: -390, y: 10 + 12 * S(A * 5) + 60 * (1 - su(0, 0.35, ch)), al: nada * su(0, 0.12, ch) }); if (h1 > 0) fig(e, '5-juanT', 'Juan', { x: tug + 9 * s.tira - 9, y: 6 * S(A * 3), al: al * su(0, 0.6, h1) });
    }
    const ka = e.k('grita', -0.3, 0.7), ag = Math.abs(S(A * 7)) * 10 * (e.habla('Gato') ? 1 : 0); if (e.de('grita') >= 0 && h1 < 1) { const x = -420 * (1 - ka); pie(e, '5-gatoG', 170, 0.6 * (1 - h1), x); fig(e, '5-gatoG', 'Gato', { x, y: -ag, al: 1 - h1 }); }
    // cada tirón se suma alguien
    const quien = (id, q, k, f, w) => { if (k <= 0 || al <= 0) return; const x = tug * f + 260 * (1 - k); pie(e, id, w, 0.55 * k * al, x); fig(e, id, q, { x, al: Math.min(1, k * 1.6) * al, rot: 0.0016 * tug, y: -Math.abs(S(k * 9)) * 26 * (1 - k) }); };
    if (h1 > 0) e.pinta('5-soga1', { x: tug, al: al * h1 }); if (h2 > 0) e.pinta('5-soga2', { x: tug, al: al * h2 }); if (h3 > 0) e.pinta('5-soga3', { x: tug, al: al * h3 }); quien('5-reyT', 'Rey', h3, 0.7, 210); quien('5-prinT', 'Princesa', h2, 0.85, 140); quien('5-gatoT', 'Gato', h1, 1, 150);
    if (fu > 0) { const a = su(0, 0.6, fu), t = A - (s.at ?? 99), at = t > 0 && t < 1.2 ? (t < 0.36 ? -0.05 * su(0, 0.36, t) : 0.09 * Math.exp(-5 * (t - 0.36))) : 0, ri = S(A * 11) * 3; e.pinta('5-charco', { al: a }); pie(e, '5-reyR', 220, 0.6 * a); fig(e, '5-reyR', 'Rey', { al: a, y: ri }); pie(e, '5-prinR', 130, 0.6 * a); fig(e, '5-prinR', 'Princesa', { al: a, y: -ri }); pie(e, '5-gatoR', 160, 0.6 * a); fig(e, '5-gatoR', 'Gato', { al: a, y: ri + salto(e, 'gato') }); pie(e, '5-juanM', 130, 0.6 * a); fig(e, '5-juanM', 'Juan', { al: a, cabeza: at * 2, rot: at * 0.5, x: 2.5 * S(A * 34) });
      if (Math.random() < dt * 9) e.nace({ x: 690 + Math.random() * 230, y: 700 + Math.random() * 300, vy: 60, g: 700, vida: 0.7, tam: 14, tipo: 0, suma: 0, color: [0.7, 0.86, 0.98] }); }
    pajaros(e, 4); polvo(e); e.velo = { rayo: [900, -100, -0.4, 0.6], rayoc: [1, 0.95, 0.7, 0.1] };
  },
};
/** Un brillo que se abre en el agua. */
const s_onda = (e, x, y) => e.nace({ x, y, vida: 0.9, tam: 30, crece: 2.4, tipo: 0, suma: 0, color: [0.86, 0.95, 1], fuerza: 0.35 });

// ---------------------------------------------------------------- 6. La verdad
const TRAJE = [{ id: '6-chaqueta', w: 230 }, { id: '6-zapatos', w: 210 }, { id: '6-sombrero', w: 230 }].map((c) => ({ ...c, x: 390, y: 860 }));
export const verdad = {
  imgs: ['6-fondo', '6-juanA', '6-juanB', '6-juanC', '6-juanD', '6-juanV', '6-chaqueta', '6-zapatos', '6-sombrero', '6-gatoA', '6-gatoV', '6-prinA', '6-prinV', '6-reyA'],
  camara: [1100, 760, 1.2],
  prepara(e) {
    e.est = { ro: enSuelo(TRAJE) }; e.son.cama('arroyo', 0.03);
    e.sor = [gatito(e, 690, 850, 150), gracia(e, 1310, 620, 150, 'prin', () => e.son.brillo()), gracia(e, 1600, 760, 170, 'rey', () => { [0, 0.16, 0.32].forEach((t) => e.son.tono(210, 150, 0.13, 0.22, { tipo: 'triangle', en: t })); }), gracia(e, 1870, 470, 90, 'caballos', () => e.son.relincha()), [360, 1100, 150, () => e.son.chirria()], [500, 700, 170, () => { e.son.plop(); s_onda(e, 520, 700); }], [1300, 180, 220, () => vuelaPajaro(e, 1300, 240)]];
  },
  async guion(e) {
    const s = e.est; e.camara(1450, 700, 1.4, 2); await e.di(25); e.arriba(true); e.camara(800, 760, 1.18, 1.4); const f = e.di(26);
    for (const [i, c] of s.ro.entries()) { e.marca(`sale${i}`); e.son.coge(); await reparte(e, [c], { a: () => { const q = caja(e, c.id); return [q.x, q.y]; }, cerca: 260, radio: 170 }); await e.espera(0.35); } await f; e.arriba(false);
    e.son.brillo(); e.chispas(1000, 700, 28, { v: 480 }); await e.espera(0.6); e.camara(1000, 700, 1.4, 3); await e.di(27); e.marca('verdad'); e.camara(1010, 620, 1.75, 1.6); await e.di(28); e.marca('gato'); e.camara(740, 860, 1.75, 1.3); await e.di(29);
    e.marca('prin'); e.camara(1240, 700, 1.5, 1.4); await e.di(30); e.son.brillo(); e.camara(1050, 700, 1.1, 2); await e.espera(1.6);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, k = s.ro.map((c) => (c.en === 'dentro' ? su(0, 0.3, A - c.t) : 0)), v = e.k('verdad', 0, 0.35);
    e.pinta('6-fondo', { caja: TODO, j: [[150, 120, 200, 0.018 * S(A), 180, 330], [1370, 220, 130, 0.015 * S(A * 1.1), 1400, 480], [1870, 440, 40, 0.05 * S(A * 1.6) + 0.02 * salto(e, 'caballos', 10), 1850, 480]] });
    pie(e, '6-reyA', 190); fig(e, '6-reyA', 'Rey', { y: salto(e, 'rey', 16) }); pie(e, '6-prinA', 130); cambia(e, '6-prinA', '6-prinV', 'Princesa', e.k('prin', 0, 0.3), { y: salto(e, 'prin') }); pie(e, '6-gatoA', 140); cambia(e, '6-gatoA', '6-gatoV', 'Gato', e.k('gato', -0.1, 0.3), { y: salto(e, 'gato') });
    const ps = ['6-juanA', '6-juanB', '6-juanC', '6-juanD', '6-juanV'], ks = [1, ...k, v]; pie(e, '6-juanA', 130); let i = 0; while (i < 4 && ks[i + 1] > 0) i++; const y = -30 * S(Math.min(1, ks[i]) * Math.PI) * (i && i < 4 ? 1 : 0); if (i) cambia(e, ps[i - 1], ps[i], 'Juan', ks[i], { y }); else fig(e, ps[0], 'Juan');
    vuelan(e, s.ro, (c) => { const q = caja(e, c.id); e.son.plop(); e.chispas(q.x, q.y, 18); }, 160); s.ro.forEach((c, j) => { if (e.de(`sale${j}`) < 0) return; const q = e.k(`sale${j}`, 0, 0.4); if (c.en === 'suelo') cosa(e, c.id, c.px, c.py - 60 * q, c.w, { esc: mez(0.3, 1, q), al: q, rot: 0.03 * S(A * 2.4), bri: 0.06 + 0.06 * S(A * 4), y: 130 * (1 - q) }); else sueltos(e, [c], `sale${j}`, () => caja(e, c.id).w / c.w); });
    if (e.de('prin') > 0 && Math.random() < dt * 3) e.nace({ x: 960 + Math.random() * 420, y: 520, vy: -50, vida: 2.4, tam: 32, tipo: 1, color: [1, 0.6, 0.7], onda: 1 + Math.random() * 6 }); pajaros(e, 4); polvo(e);
    e.velo = { rayo: [900, -100, -0.4, 0.6], rayoc: [1, 0.95, 0.7, 0.12] };
  },
};

// ---------------------------------------------------------------- 7. El camino del valle
const { pasos: PASOS, total: TOTAL, donde, apunta } = crearCamino([[-330, 1330, 1.1], [330, 1241, 1], [550, 1179, 0.86], [700, 1136, 0.78], [850, 1101, 0.7], [1003, 1064, 0.62], [1137, 1028, 0.55], [1203, 992, 0.5], [1218, 960, 0.46], [1190, 931, 0.43], [1110, 908, 0.4], [997, 891, 0.37], [923, 880, 0.35], [867, 863, 0.33], [855, 847, 0.32], [890, 831, 0.31], [983, 820, 0.29], [1150, 806, 0.27], [1270, 786, 0.25], [1343, 765, 0.24], [1371, 745, 0.23]]);
const LAGRIMAS = [[1112, 585], [1172, 572], [1100, 640], [1182, 632]];
export const valle = {
  imgs: ['7-valle', '7-carroza', '7-gatoF', '7-campo', '7-campA', '7-campC', '7-prinA', '7-prinC', '7-juanA', '7-juanC', '7-gatoA', '7-gatoC', 'o-panuelo', 'o-lagrima'],
  camara: [700, 900, 1.3],
  prepara(e) {
    const s = e.est = { u: 60, meta: 0, vel: 0, paso: 0, la: LAGRIMAS.map(() => 0), pan: [800, 980] }; e.son.cama('viento', 0.03);
    e.sor = [[1650, 280, 260, () => { e.son.golpe(); vuelaPajaro(e, 1600, 200); }], [430, 280, 260, () => vuelaPajaro(e, 400, 300)], [240, 1000, 190, () => { e.son.hojas(); e.chispas(240, 960, 14, { tipo: 2, suma: 0, color: [0.92, 0.76, 0.3] }); }]]; s.otras = [gatito(e, 1650, 830, 170), gracia(e, 620, 560, 150, 'juan', () => e.son.brinca()), gracia(e, 370, 560, 150, 'prin', () => e.son.brillo()), [1370, 1190, 130, () => e.son.chirria()]];
  },
  async guion(e) {
    const s = e.est; s.meta = PASOS[1]; e.son.relincha(); const f = e.di(31); e.sigue = () => { const [x, y, k] = donde(s.u), z = Math.min(2.7, 1.25 * k ** -0.55); return [x + 90 * k, y - 170 * k, z]; };
    let quieta = e.A, dentro = false; const lleva = (x, y) => { const [a, b, k] = donde(s.u), antes = s.meta; s.meta = Math.max(s.meta, Math.abs(x - a) < 290 * k && Math.abs(y - b + 120 * k) < 220 * k ? Math.min(TOTAL, s.u + 110) : apunta(x, y, s.u)); if (s.meta > antes) quieta = e.A; };
    e.al = { baja: (x, y) => { dentro = true; lleva(x, y); if (e.A - (s.rel ?? -9) > 5) { s.rel = e.A; e.son.relincha(); } }, mueve: (x, y) => { if (dentro) lleva(x, y); }, sube: () => { dentro = false; s.meta = Math.min(s.meta, s.u + 700); } };
    await e.hasta(() => { if (e.dedo && dentro) lleva(...e.mundo(e.dedo)); const solo = e.A - quieta, [x, y, k] = donde(s.u), [x2, y2] = donde(Math.min(TOTAL, s.u + 420)); e.mano = solo > 2 && s.vel < 30 && !e.habla('Narradora') ? [x, y - 60 * k, x2, y2 - 30 * k] : null; if (solo > 6) { s.meta = Math.min(TOTAL, s.u + 1000); quieta = e.A - 3; } return s.u >= TOTAL - 4; });
    e.al = {}; e.mano = null; await f; e.marca('tapa'); await e.espera(0.8); e.sigue = null; s.campo = true; e.marca('campo'); e.sor.push(...s.otras); e.camara(1000, 700, 1.05, 0.01);
    await e.espera(0.5); e.arriba(true); e.camara(1060, 720, 1.22, 2.2); const g = e.di(32); await e.espera(1.2); e.marca('pan'); e.son.coge(); let t = e.A; const seca = (i) => { if (s.la[i]) return; s.la[i] = t = e.A; e.son.tono(700 + i * 120, 1000 + i * 120, 0.2, 0.12); e.chispas(...LAGRIMAS[i], 8, { v: 150, tam: 22 }); };
    const cerca = (x, y) => { s.a = [x, y]; LAGRIMAS.forEach(([a, b], i) => { if (Math.hypot(a - x, b - y) < 85) { seca(i); } }); }; e.al = { baja: cerca, mueve: (x, y) => e.dedo && cerca(x, y) };
    await e.hasta(() => { const i = s.la.findIndex((q) => !q); e.mano = i >= 0 && e.A - t > 2.6 && !e.habla('Narradora') ? [...s.pan, ...LAGRIMAS[i]] : null; if (i >= 0 && e.A - t > 8) { s.a = LAGRIMAS[i]; seca(i); } return i < 0 && e.A - Math.max(...s.la) > 0.7; }); e.al = {}; e.mano = null; await g; e.arriba(false);
    e.marca('mejor'); e.son.brillo(); await e.espera(0.9); e.camara(960, 640, 1.6, 1.3); await e.di(33); e.camara(1150, 640, 1.7, 1.2); await e.di(34); e.marca('va'); e.camara(1600, 860, 1.6, 1.3); await e.di(35); e.camara(1300, 666, 1.05, 2); await e.espera(1.2);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, tapa = s.campo ? 1 - e.k('campo', 0.05, 0.7) : e.k('tapa', 0, 0.7);
    if (!s.campo) {
      e.pinta('7-valle', { caja: TODO }); s.vel = mez(s.vel, s.u < s.meta - 3 ? 430 : 0, 1 - Math.exp(-dt * 5)); s.u = Math.min(s.u + s.vel * dt, Math.max(s.meta, s.u)); const m = lim(s.vel / 240); s.paso += dt * (1 + 10 * m); if (m > 0.3) { const q = Math.floor(s.paso / 1.4); if (q !== s.q) { s.q = q; e.son.toc(); } }
      const pone = (id, u, k0, fase, bote) => { const [x, y, k] = donde(u), [x1] = donde(u - 14), [x2] = donde(u + 14), g = s.paso + fase, [px, py] = F[id].p, k1 = k * k0; sombra(e, x, y, (id === '7-carroza' ? 270 : 110) * k1, 0.6); fig(e, id, null, { x: x - px, y: y - py - Math.abs(S(g)) * bote * k1 * (0.1 + 0.9 * m), esc: k1, rot: 0.012 * S(g) * m, espejo: x2 < x1 }); };
      const delante = [['7-carroza', s.u, 0.92, 0, 9], ['7-gatoF', s.u + 470, 0.5, 1, 40]]; delante.sort((a, b) => donde(a[1])[1] - donde(b[1])[1]).forEach((a) => pone(...a));
      if (m > 0.4 && Math.random() < dt * 12) { const [x, y, k] = donde(s.u - 230); e.nace({ x, y: y - 10, vy: -20, vida: 0.8, tam: 60 * k, crece: 1.6, tipo: 0, suma: 0, color: [0.86, 0.78, 0.58], fuerza: 0.5 }); }
    } else {
      const me = e.k('mejor', 0, 0.35), an = e.k('mejor', 0, 0.9), va = e.k('va', 0, 0.3); e.pinta('7-campo', { caja: TODO, j: [[110, 1000, 110, 0.03 * S(A * 1.2), 110, 1100], [305, 1000, 110, 0.03 * S(A * 1.2 + 1), 305, 1100]] });
      pie(e, '7-juanA', 130); cambia(e, '7-juanA', '7-juanC', 'Juan', me, { y: salto(e, 'juan') }); sombra(e, 1150, 1180, 260, 0.7); cambia(e, '7-campA', '7-campC', 'Campesina', me);
      const x = 480 * an, g = A * 8, y = -Math.abs(S(g)) * 16 * (an > 0 && an < 1 ? 1 : 0) + salto(e, 'prin'), kp = e.k('mejor', 0.75, 1.05); pie(e, '7-prinA', 130, 0.7, x); if (kp < 1) fig(e, '7-prinA', 'Princesa', { x, y: y + 50 * an, al: 1 - su(0.5, 1, kp) }); if (kp > 0) fig(e, '7-prinC', 'Princesa', { y, al: su(0, 0.5, kp) });
      pie(e, '7-gatoA', 150); cambia(e, '7-gatoA', '7-gatoC', 'Gato', va, { y: salto(e, 'gato') });
      LAGRIMAS.forEach(([a, b], i) => { const q = s.la[i] ? 1 - su(0, 0.3, A - s.la[i]) : e.k('campo', 0.6, 1.2), c = ((A * 0.5 + i * 0.37) % 1); cosa(e, 'o-lagrima', a, b + 14 * c, 34, { al: q, esc: q * (0.8 + 0.25 * c), bri: 0.1 * S(A * 5) }); });
      const d = s.a || [800, 980]; s.pan = s.pan.map((v, i) => mez(v, d[i], 1 - Math.exp(-dt * 9))); const q = e.k('pan', 0, 0.35) * (1 - e.k('mejor', 0, 0.4)); if (q > 0) cosa(e, 'o-panuelo', s.pan[0] + 26, s.pan[1] + 34, 140, { al: q, esc: q, rot: 0.08 * S(A * (s.a ? 12 : 2.4)), bri: 0.05 + 0.05 * S(A * 4) }); polvo(e, [0.95, 0.8, 0.35], 4);
    }
    pajaros(e, 4); e.velo = { fin: tapa, rayo: [600, -100, -0.3, 0.7], rayoc: [1, 0.92, 0.62, 0.1] };
  },
};

// ---------------------------------------------------------------- 8. El castillo del ogro
const ANTORCHAS = [[680, 535], [1600, 430]];
export const castillo = {
  imgs: ['8-fondo', '8-abierta', '8-aldaba', '8-gatoA', '8-gatoC', '8-ogro'],
  camara: [900, 760, 1.2],
  prepara(e) {
    const s = e.est = { toca: -9, an: [-9, -9] }; e.son.cama('fuego', 0.05);
    e.sor = [s.ga = gatito(e, 510, 980, 170, 1.15), ...ANTORCHAS.map(([x, y], i) => [x, y, 120, () => { s.an[i] = e.A; e.son.crepita(); e.chispas(x, y - 30, 26, { v: 330, color: [1, 0.6, 0.15], tam: 22, tipo: 0, suma: 1, g: -260 }); }]), [230, 760, 180, () => { e.son.aleteo(); for (let i = 0; i < 4; i++) e.nace({ x: 200 + i * 45, y: 700 + Math.random() * 50, vx: 190 + i * 30, vy: -80 - Math.random() * 60, vida: 2.6, tam: 34, tipo: 2, suma: 0, color: [0.12, 0.12, 0.2], onda: 1 + i }); }]];
  },
  async guion(e) {
    const s = e.est; e.son.golpe(); e.camara(560, 960, 1.7, 3); await e.di(36); e.marca('hondo'); e.son.soplo(700, 0.8, 1.4, 0.14); e.son.soplo(500, 0.8, 1.6, 0.12, 1.7); const f = e.di(37); await e.espera(3.2); e.marca('valiente'); e.arriba(true); e.camara(1010, 820, 1.4, 1.6);
    await pulsa(e, 3, [1151, 790], () => { s.toca = e.A; setTimeout(() => { e.son.toc(); e.son.golpe(); e.tiembla(0.45); e.chispas(1151, 815, 8, { v: 180, tam: 20 }); }, 90); }, { radio: 210, pausa: 0.6 }); await f; e.arriba(false);
    await e.espera(0.7); e.marca('abre'); e.son.chirria(); setTimeout(() => e.est === s && e.son.chirria(), 700); e.camara(1130, 640, 1.6, 2.4); await e.espera(1.5); e.marca('ojos'); e.son.grunye(0.5); await e.espera(1.3);
    e.marca('sale'); s.ga[0] = 660; for (let i = 0; i < 3; i++) setTimeout(() => { if (e.est === s) { e.son.golpe(); e.tiembla(0.4); } }, i * 520); e.camara(1090, 720, 1.25, 1.8); await e.espera(1.1); await e.di(38); // sale de lo oscuro a zancadas
    e.sor.push(gracia(e, 1100, 700, 240, 'ogro', () => { e.son.grunye(0.7); e.son.golpe(); e.tiembla(0.25); }));
    e.marca('saluda'); e.camara(800, 800, 1.24, 1.2); await e.di(39); e.marca('no'); e.tiembla(0.7); e.son.golpe(); e.camara(1090, 640, 1.5, 0.9); await e.di(40); await e.espera(0.8);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, ab = e.k('abre', 0, 1.2), th = e.de('hondo'), va = e.k('valiente', 0, 0.6), miedo = 1 - va, hondo = th > 0 && th < 3.4 ? S(Math.min(1, th / 1.7) * Math.PI / 2) * (1 - su(1.8, 3.2, th)) : 0;
    e.pinta('8-fondo', { caja: TODO }); if (ab > 0) e.pinta('8-abierta', { caja: TODO, al: ab }); else { const t = A - s.toca, k = t < 0.09 ? t / 0.09 : 1 - su(0.09, 0.32, t); e.pinta('8-aldaba', { px: 1151, py: 722, alto: 1 - 0.55 * (t < 0.09 ? k : Math.max(0, k)), bri: 0.05 + 0.06 * S(A * 4) }); }
    // el ogro: primero solo los ojos, y luego viene hacia la puerta
    const sa = e.k('sale', 0, 1.7), no = e.de('no'), pat = no >= 0 && no < 1.4 ? Math.abs(S(no * 9)) * 16 : 0;
    if (sa > 0) { const z = S(sa * Math.PI * 3), q = sa < 1 ? 1 : 0, lejos = 1 - sa; sombra(e, 1100 + 80 * lejos, 1168, 240, 0.8 * sa); fig(e, '8-ogro', 'Ogro', { x: 80 * lejos, y: -50 * lejos - Math.abs(z) * 18 * q - pat + salto(e, 'ogro', 22), esc: 0.8 + 0.2 * sa, rot: 0.025 * z * q, al: su(0, 0.35, sa), bri: -0.85 * (1 - su(0.3, 1, sa)), cabeza: no >= 0 && no < 2.4 ? 0.07 * S(no * 13) : 0 }); }
    const atras = su(0.1, 0.6, e.de('sale')), x = 190 * va - 60 * atras, m = va > 0 && va < 1 || atras > 0 && atras < 1 ? 1 : 0, g = A * 8, qui = e.k('saluda', 0, 0.4), yg = -Math.abs(S(g)) * 14 * m + salto(e, 'gato'); if (m) pisa(e, 'p', g); pie(e, '8-gatoA', 150, 0.8, x);
    fig(e, '8-gatoA', 'Gato', { al: 1 - su(0.5, 1, qui), x: x + 2.6 * S(A * 36) * miedo * (1 - hondo), y: yg, alto: 1 + 0.035 * hondo, j: [[520, 1040, 100, 0, 520, 1040, 0, 0, 1 + 0.09 * hondo]] }); if (qui > 0) fig(e, '8-gatoC', 'Gato', { al: su(0, 0.5, qui), x: x - 90, y: yg - 15 }); // se quita el sombrero
    ANTORCHAS.forEach(([a, b]) => { if (Math.random() < dt * 9) e.nace({ x: a + Math.random() * 30 - 15, y: b - 20, vx: Math.random() * 30 - 15, vy: -90 - Math.random() * 70, vida: 0.8, tam: 18, tipo: 0, suma: 1, color: [1, 0.55, 0.15] }); });
    const par = A % 3.1 < 0.14 ? 0 : 1; e.velo = { osc: 0.34, niebla: 0.35, ojos: [1182, 610 + 5 * S(A * 1.3), 25, e.k('ojos', 0, 0.7) * par * (1 - su(0.35, 0.7, sa))], luces: ANTORCHAS.map(([a, b], i) => [a, b, 230, 0.24 + 0.05 * S(A * 11 + i * 2) + 0.03 * S(A * 23 + i) + 0.35 * Math.exp(-2.4 * (A - s.an[i])), [1, 0.6, 0.22]]) };
  },
};

// ---------------------------------------------------------------- 9. La magia del ogro
const FORMAS = ['9-ogro', '9-leon', '9-elefante', '9-raton'], TEAS = [[638, 480, 200], [1040, 605, 90], [1578, 500, 150], [1778, 310, 240]], AGUJERO = [1838, 1062], ARMARIO = [400, 365];
const VOZ_OGRO = [(e) => e.son.grunye(0.7), (e) => e.son.ruge(), (e) => e.son.barrita(), (e) => e.son.chilla()];
export const magia = {
  imgs: ['9-fondo', '9-gatoA', '9-gatoL', '9-gatoE', '9-gatoR', ...FORMAS],
  camara: [900, 760, 1.15],
  prepara(e) {
    const s = e.est = { f: 0, t: -9 }; e.son.cama('fuego', 0.05);
    const trigo = [0.95, 0.8, 0.35];
    e.sor = [s.ga = gatito(e, 555, 960, 170), s.og = gracia(e, 1100, 760, 260, 'ogro', () => VOZ_OGRO[s.f](e)), ...TEAS.map(([x, y]) => fogata(e, x, y, 100)), petalos(e, 690, 860, 130, trigo), petalos(e, 1500, 980, 170, trigo), petalos(e, 170, 1000, 170, trigo),
      [320, 640, 170, () => { e.marca('cruje'); e.son.chirria(); }], [...AGUJERO, 110, () => { e.marca('ojitos'); e.son.chilla(); }], tilin(e, 1450, 630, 90)];
  },
  async guion(e) {
    const s = e.est, [ox, oy] = [1110, 760];
    const cambia_ = (f) => { s.f = f; s.t = e.A; e.son.golpe(); e.son.soplo(500, 0.7, 0.9, 0.4); e.son.brillo(); e.tiembla(0.4); const alto = f === 3 ? 900 : oy; for (let i = 0; i < 46; i++) { const a = Math.random() * 6.283, r = Math.random(); e.nace({ x: ox + S(a) * 250 * r, y: alto + Math.cos(a) * 300 * r, vx: S(a) * 130, vy: Math.cos(a) * 80 - 50, vida: 1.1 + Math.random() * 0.8, tam: 190, crece: 1.5, tipo: 0, suma: 0, color: i % 3 ? [0.78, 0.74, 0.86] : [0.6, 0.45, 0.8], fuerza: 0.75 }); } e.chispas(ox, oy, 26, { v: 520, color: [0.85, 0.6, 1] }); };
    e.camara(900, 800, 1.2, 3); await e.di(41); await pulsa(e, 1, [ox, oy], () => cambia_(1), { radio: 340 });
    s.og[0] = 1000; await e.espera(0.4); e.son.ruge(); e.marca('sube'); s.ga[0] = 390; s.ga[1] = 270; s.ga[2] = 140; setTimeout(() => e.est === s && e.son.maulla(1.35), 250); e.camara(860, 590, 1.12, 1); await e.di(42); // el gato, de un salto, encima del armario
    let f = e.di(43); await pulsa(e, 1, [ox, oy], () => cambia_(2), { radio: 360, ayuda: 5, ya: true }); await e.espera(0.4); e.son.barrita(); e.camara(1000, 666, 1, 1.4); await f; await e.espera(0.4);
    e.marca('listo'); e.camara(560, 420, 1.6, 1.6); await e.di(44); e.camara(940, 600, 1.1, 1.2); await e.di(45); await pulsa(e, 1, [ox, 640], () => cambia_(3), { radio: 380 });
    s.og[0] = 1060; s.og[1] = 1040; s.og[2] = 130; e.son.chilla(); e.camara(1020, 960, 1.8, 1.8); f = e.di(46); await e.espera(1.2); e.marca('baja'); s.ga[0] = 700; s.ga[1] = 920; s.ga[2] = 170; e.son.brinca(); await f;
    f = e.di(47); await e.espera(0.4); for (let i = 0; i < 2; i++) { e.marca('puja'); e.son.tiron(); await e.espera(0.75); e.son.plop(); e.chispas(1060, 1010, 8, { tipo: 0, suma: 0, color: [0.7, 0.6, 0.85], v: 160, tam: 26 }); await e.espera(0.35); }
    e.marca('huye'); s.og[2] = 0; e.son.chilla(); e.camara(1480, 980, 1.5, 1.8); await e.espera(1.8); e.marca('ojitos'); await f; await e.espera(1);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, z = A - s.t, cr = e.de('cruje'), luz = cr >= 0 ? S(cr * 30) * Math.exp(-4 * cr) : 0; e.pinta('9-fondo', { caja: TODO, j: [[320, 640, 330, 0.008 * luz, 320, 1020]] });
    // quien era se encoge dentro del humo, y quien es crece con un rebote
    const quien = (f, k, o = {}) => { const id = FORMAS[f], p = F[id].p; sombra(e, p[0] + (o.x || 0), p[1] + (o.y || 0), [260, 300, 330, 90][f] * k, 0.7 * k); fig(e, id, 'Ogro', { ...o, y: (o.y || 0) + salto(e, 'ogro', f === 3 ? 40 : 20), esc: k * (o.esc || 1), al: su(0, 0.25, k), cabeza: e.de('g-ogro') >= 0 && e.de('g-ogro') < 1.2 ? 0.05 * S(A * 16) : 0 }); };
    if (s.f && z < 0.3) quien(s.f - 1, 1 - su(0, 0.3, z) * 0.85); const kf = s.f ? su(0.2, 0.55, z) * (1 + 0.16 * S(lim((z - 0.2) / 0.8) * Math.PI * 2) * Math.exp(-3 * Math.max(0, z - 0.2))) : 1;
    const hu = e.k('huye', 0, 1.7), pu = e.de('puja');
    if (kf > 0.02 && hu < 1) { const g = A * 16, [ax, ay] = AGUJERO, corre = hu > 0 ? 1 : 0; quien(s.f, kf, s.f < 3 ? {} : { x: mez(0, ax - 1055, hu), y: mez(0, ay + 55 - 1135, hu) - 34 * Math.abs(S(g)) * corre, esc: mez(1, 0.46, hu), espejo: corre > 0, rot: 0.06 * S(g) * corre, alto: 1 + (pu >= 0 && pu < 0.75 ? 0.3 * S(pu / 0.75 * Math.PI) : 0) }); if (corre) pisa(e, 'p', g / 2); }
    // el gato: abajo pensando, de un salto al armario, y otra vez abajo
    const sb = e.k('sube', 0, 0.55), ba = e.k('baja', 0, 0.55), li = e.k('listo', 0, 0.4), ys = salto(e, 'gato', 26), [mx, my] = ARMARIO;
    if (sb < 1) { if (sb <= 0) pie(e, '9-gatoA', 150); fig(e, '9-gatoA', 'Gato', { x: (mx - 555) * sb, y: (my - 1212) * sb - 190 * S(sb * Math.PI) + (sb ? 0 : ys), esc: mez(1, 0.62, sb), rot: -0.3 * S(sb * Math.PI) }); }
    else if (ba <= 0) cambia(e, '9-gatoL', '9-gatoE', 'Gato', li, { x: li ? 0 : 2.2 * S(A * 40), y: ys * 0.6 });
    else { if (ba >= 1) pie(e, '9-gatoR', 190); fig(e, '9-gatoR', 'Gato', { x: (mx - 690) * (1 - ba), y: (my - 1130) * (1 - ba) - 150 * S(ba * Math.PI) + (ba < 1 ? 0 : ys), esc: mez(0.6, 1, ba) }); }
    TEAS.forEach(([a, b, r]) => { if (Math.random() < dt * 5) e.nace({ x: a + Math.random() * 20 - 10, y: b - 30, vx: Math.random() * 20 - 10, vy: -70 - Math.random() * 60, vida: 0.8, tam: 8 + r / 22, tipo: 0, suma: 1, color: [1, 0.55, 0.15] }); }); polvo(e, [0.95, 0.8, 0.4], 3);
    const oj = e.de('ojitos'); e.velo = { osc: 0.2, ojos: [AGUJERO[0], AGUJERO[1] + 6, 12, oj >= 0 && (hu >= 1 || oj < 1.4) && A % 2.6 > 0.14 ? su(0, 0.3, oj) : 0], luces: TEAS.map(([a, b, r], i) => [a, b - 20, r, 0.16 + 0.04 * S(A * 11 + i * 2) + 0.03 * S(A * 23 + i), [1, 0.62, 0.25]]) };
  },
};

// ---------------------------------------------------------------- 10. Pan para todos
const LUCES = [[212, 160, 200], [1850, 170, 200], [455, 345, 170], [1628, 355, 170]], SOLO = [1790, 1165], COHETES = [[1, 0.45, 0.4], [1, 0.85, 0.35], [0.5, 1, 0.55], [0.5, 0.75, 1], [1, 0.55, 0.95]], NOTAS = [392, 494, 587, 659, 784], TONADA = [0, 2, 3, 2, 4, 3, 2, 1, 0, 2, 4, 2, 3, 1, 0, 0];
const CONEJOS = [['10-marron', 560, 0, 1], ['10-blanco', 1140, 2, 1], ['10-manchas', 1720, 4, -1]]; // el dibujo de `manchas` mira a la izquierda
export const banquete = {
  imgs: ['10-fondo', '10-campA', '10-reyA', '10-prinA', '10-juanA', '10-gatoA', '10-raton', '10-reyes', '10-novios', '10-gatoC', ...CONEJOS.map((c) => c[0]), 'o-trozo'],
  camara: [960, 740, 1.1],
  prepara(e) {
    const s = e.est = { pan: enSuelo([{ id: 'o-trozo', x: 1720, y: 800, w: 120, bajo: 0.3 }]), co: 0, ult: 0, luz: [] }; e.son.cama('viento', 0.02);
    const rie = (alto) => () => e.son.rie(alto);
    s.lejos = [gracia(e, 340, 800, 190, 'camp', rie(1.05)), gracia(e, 685, 780, 200, 'rey', rie(0.55)), gracia(e, 980, 760, 140, 'prin', rie(1.4)), gracia(e, 1210, 760, 130, 'juan', rie(1.15)), gatito(e, 1455, 960, 150), gracia(e, 1815, 1160, 130, 'raton', () => e.son.chilla())];
    s.fijas = [...LUCES.slice(0, 2).map(([x, y]) => tilin(e, x, y, 120)), ...LUCES.slice(2).map(([x, y]) => fogata(e, x, y, 90)), [1000, 150, 330, () => { e.son.brillo(); e.chispas(900 + Math.random() * 300, 130, 12, { v: 160 }); }], tilin(e, 1000, 430, 170, [1047, 1319, 1568, 2093]), hojarasca(e, 60, 780, 130)];
    e.sor = [...s.lejos, ...s.fijas];
  },
  async guion(e) {
    const s = e.est; e.camara(980, 720, 1.7, 1.6); await e.di(48); e.camara(840, 780, 1.2, 1.6); let f = e.di(49); await e.espera(3.2); e.camara(1650, 1000, 1.65, 2.2); await f; e.camara(1700, 1060, 2, 1.4); await e.di(50);
    e.arriba(true); e.marca('trozo'); e.son.coge(); e.camara(1600, 960, 1.5, 1.2); f = e.di(51); await reparte(e, s.pan, { a: () => SOLO, cerca: 230, radio: 150 }); await f; e.arriba(false);
    e.marca('come'); for (let i = 0; i < 4; i++) { e.son.chasca(); await e.espera(0.22); } e.son.brillo(); e.son.chilla(); for (let i = 0; i < 6; i++) e.nace({ x: 1760 + i * 22, y: 1050, vx: i * 8 - 20, vy: -70 - i * 6, vida: 2.2, tam: 34, tipo: 1, color: [1, 0.6, 0.7], onda: i });
    await e.di(52); e.marca('ven'); e.son.brinca(); e.camara(1500, 860, 1.6, 1); await e.espera(1.1); // de un salto, al sombrero del gato
    e.marca('fiesta'); e.son.brillo(); e.sor = [...s.fijas, gracia(e, 510, 800, 230, 'camp', () => { e.son.rie(1.05); e.son.rie(0.55); }), gracia(e, 1100, 780, 210, 'juan', () => { e.son.rie(1.15); e.son.rie(1.4); }), gatito(e, 1510, 960, 160), gracia(e, 1530, 710, 70, 'raton', () => e.son.chilla()), [1000, 1230, 230, () => { e.son.brinca(); e.marca('g-conejos'); }]]; e.camara(1000, 666, 1, 1.8);
    const cohete = (x, y) => { s.co++; s.ult = e.A; const color = COHETES[s.co % 5]; e.son.cohete(); for (let i = 0; i < 9; i++) setTimeout(() => e.est === s && e.nace({ x: x + Math.random() * 6, y: 560 - (560 - y) * i / 9, vy: 30, vida: 0.5, tam: 20, tipo: 0, color: [1, 0.85, 0.5] }), i * 50); setTimeout(() => { if (e.est !== s) return; e.son.estalla(); s.luz = [x, y, e.A, color]; e.chispas(x, y, 64, { v: 430, vida: 1.6, g: 150, color, tam: 46 }); e.chispas(x, y, 14, { v: 240, vida: 1.3, g: 120, color: [1, 1, 0.9], tam: 22 }); }, 470); };
    e.al = { baja: (x, y) => { if (y < 560 && e.A - s.ult > 0.35) { cohete(x, Math.max(70, Math.min(y, 430))); return true; } } }; s.ult = e.A; f = e.di(53);
    await e.hasta(() => { e.mano = e.A - s.ult > 2.4 && !e.habla('Narradora') ? [1080, 210] : null; if (e.A - s.ult > (s.co ? 5 : 8)) cohete(600 + 137 * (s.co * 3 % 7), 130 + 60 * (s.co % 3)); return s.co >= 5 && e.A - s.ult > 1.4; }); e.mano = null; await f;
    e.camara(1230, 780, 1.45, 2); await e.di(54); await e.di(55); e.camara(1000, 666, 1, 2.4); f = e.di(56); for (let i = 0; i < 6; i++) { cohete(520 + 190 * i, 120 + 70 * (i % 2)); await e.espera(0.6); } await f; await e.espera(1.2);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, fi = e.k('fiesta', 0, 0.45), al = 1 - fi, ve = e.k('ven', 0, 0.8), p = s.pan[0];
    e.pinta('10-fondo', { caja: TODO }); LUCES.slice(2).forEach(([a, b]) => { if (Math.random() < dt * 3) e.nace({ x: a + Math.random() * 20 - 10, y: b, vy: -40, vida: 1, tam: 12, tipo: 0, suma: 1, color: [1, 0.7, 0.3] }); });
    if (al > 0) {
      const g = A * 2.4, uno = (id, q, gr, f, w) => { pie(e, id, w, 0.65 * al); fig(e, id, q, { y: -Math.abs(S(g + f)) * 5 + salto(e, gr), rot: 0.008 * S(g + f), al }); };
      uno('10-campA', 'Campesina', 'camp', 0, 150); uno('10-reyA', 'Rey', 'rey', 0.8, 190); uno('10-prinA', 'Princesa', 'prin', 1.6, 120); uno('10-juanA', 'Juan', 'juan', 2.4, 110); uno('10-gatoA', 'Gato', 'gato', 3.2, 130);
      const co = e.de('come'), feliz = co >= 0 ? -Math.abs(S(A * 7)) * 14 : 0; pie(e, '10-raton', 80 * (1 - ve), 0.7 * al); fig(e, '10-raton', 'Ogro', { al, x: (1500 - 1820) * ve, y: (795 - 1250) * ve - 260 * S(ve * Math.PI) + (ve ? 0 : feliz + salto(e, 'raton', 30)), esc: mez(1, 0.62, ve), cabeza: co >= 0 && co < 1 ? 0.08 * S(co * 26) : 0 });
    }
    vuelan(e, s.pan, () => { e.son.plop(); }, 130); sueltos(e, s.pan, 'trozo', () => 0.6);
    if (p.en === 'dentro' && e.k('come', 0, 1.1) < 1) cosa(e, 'o-trozo', SOLO[0] - 12, SOLO[1] + 6, 72 * (1 - e.k('come', 0, 1.1))); // se lo come a mordisquitos
    if (fi > 0) {
      const g = A * 5.3, cr = e.de('g-conejos'), par = (id, q, gr, f, w) => { sombra(e, F[id].p[0], F[id].p[1], w, 0.65 * fi); fig(e, id, q, { al: fi, x: 16 * S(g / 2 + f), y: -Math.abs(S(g + f)) * 20 + salto(e, gr), rot: 0.028 * S(g / 2 + f) }); };
      par('10-reyes', null, 'camp', 0, 380); par('10-novios', 'Juan', 'juan', 1, 250); par('10-gatoC', 'Gato', 'gato', 2, 150);
      CONEJOS.forEach(([id, x0, f, mira], i) => { const v = A * 0.55 + f, x = x0 + 150 * S(v), va = Math.cos(v) > 0 ? 1 : -1, bote = Math.abs(S(A * 6 + i)) * (30 + (cr >= 0 && cr < 0.9 ? 60 * S(cr / 0.9 * Math.PI) : 0)), c = e.cajas[id], w = c[2] - c[0], h = c[3] - c[1], y = 1270 - 14 * (i % 2); sombra(e, x, y + 8, 90, 0.6 * fi); e.pinta(id, { caja: va === mira ? [x - w / 2, y - h, x + w / 2, y] : [x + w / 2, y - h, x - w / 2, y], px: x, py: y, y: -bote, rot: 0.05 * S(A * 6 + i) * va, al: fi }); });
      const q = Math.floor(A * 3.4); if (q !== s.so) { s.so = q; const n_ = NOTAS[TONADA[q % 16]]; if (!e.habla('Juan') && !e.habla('Gato')) e.son.tono(n_ / 2, n_ / 2, 0.24, 0.06, { tipo: 'triangle' }); }
    }
    const [lx, ly, lt, lc] = s.luz, br = lt ? su(0, 0.12, A - lt) * Math.exp(-1.6 * (A - lt)) : 0, l = LUCES.map(([a, b, r], i) => [a, b, r, 0.12 + 0.03 * S(A * 3 + i), [1, 0.75, 0.35]]); if (br > 0.02) l[0] = [lx, ly, 620, 0.3 * br, lc];
    e.velo = { osc: 0.2 - 0.06 * fi, luces: l };
  },
};
export const ESCENAS = [[molino, n(1, 5)], [botas, n(6, 9)], [conejos, n(10, 14)], [regalo, [...n(15, 19), ...n(57, 62)]], [rio, n(20, 24)], [verdad, n(25, 30)], [valle, n(31, 35)], [castillo, n(36, 40)], [magia, n(41, 47)], [banquete, n(48, 56)]];
