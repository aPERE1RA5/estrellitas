// El bosque de noche de Hansel y Gretel: un laberinto de verdad (hay caminos que no llevan a ningún sitio) que se recorre con el farol.
// Solo se ve lo que alumbra. Dos veces hay que tapar el farol y quedarse quieta mientras pasa algo. Todo tiene ayuda: si no toca, los niños siguen solos.
import { su, mez, lim } from './motor.js';
import { hojarasca, luciernagas, petalos, seta, sombra, medida, pisa } from './figuras.js';
const S = Math.sin, azar = Math.random, ANCHO = 3110;
/** Lo que mide un niño de pie según dónde pisa. */
const alto = (y) => 72 + Math.max(0, y - 190) * 0.112;

// Los caminos, medidos sobre la lámina: [desde, hasta, puntos]
const TRAMOS = [
  ['entrada', 'seta', [[20, 1272], [220, 1200], [420, 1125], [580, 1050], [648, 985], [630, 920], [545, 872], [462, 812], [478, 742], [585, 695], [715, 655], [770, 600]]],
  ['seta', 'fondoA', [[770, 600], [740, 545], [560, 515], [420, 480], [290, 440], [246, 380], [300, 318], [430, 270], [545, 262], [680, 292], [790, 330], [880, 318], [935, 250], [1050, 200], [1200, 185], [1360, 200], [1442, 240], [1440, 285]]],
  ['seta', 'tela', [[770, 600], [800, 540], [900, 478], [1015, 442], [1095, 470], [1160, 540], [1225, 585]]],
  ['tela', 'rayo', [[1225, 585], [1330, 535], [1440, 478], [1560, 432], [1700, 416], [1810, 445], [1838, 500], [1780, 552], [1640, 592], [1548, 640], [1548, 692], [1630, 745], [1720, 795], [1795, 850]]],
  ['tela', 'rayo', [[1225, 585], [1235, 660], [1330, 712], [1372, 780], [1300, 850], [1130, 912], [985, 985], [945, 1060], [1010, 1130], [1180, 1185], [1380, 1200], [1560, 1172], [1645, 1100], [1590, 1040], [1535, 985], [1570, 925], [1680, 878], [1795, 850]]],
  ['rayo', 'fondoB', [[1795, 850], [1900, 790], [2030, 740], [2200, 715], [2340, 700], [2420, 640], [2385, 580], [2250, 525], [2090, 475], [2040, 425], [2090, 368], [2060, 325], [1930, 297], [1790, 275], [1740, 240], [1830, 198], [1980, 188], [2120, 200]]],
  ['rayo', 'charco', [[1795, 850], [1900, 880], [2010, 935], [2090, 1010], [2190, 1080], [2330, 1145], [2500, 1170], [2680, 1135], [2790, 1060], [2790, 980], [2720, 910], [2640, 850], [2620, 800]]],
  ['fondoB2', 'charco', [[2340, 700], [2400, 762], [2500, 782], [2620, 800]]],
  ['charco', 'salida', [[2620, 800], [2740, 735], [2880, 675], [2925, 600], [2860, 525], [2720, 470], [2560, 418], [2478, 360], [2540, 305], [2670, 278], [2765, 245], [2780, 212], [2835, 197]]],
];
/** Los caminos como una red de puntos cada 12: { p: [[x, y]], v: [[vecinos]], de: { nombre: punto } }. */
export function red() {
  const p = [], v = [], de = {}, une = (a, b) => { v[a].push(b); v[b].push(a); }, nuevo = (x, y) => { p.push([x, y]); v.push([]); return p.length - 1; };
  for (const [a, b, C] of TRAMOS) {
    let c = C; for (let k = 0; k < 2; k++) c = [c[0], ...c.slice(0, -1).flatMap((q, i) => { const r = c[i + 1]; return [[q[0] * 0.75 + r[0] * 0.25, q[1] * 0.75 + r[1] * 0.25], [q[0] * 0.25 + r[0] * 0.75, q[1] * 0.25 + r[1] * 0.75]]; }), c.at(-1)]; // esquinas redondas
    if (!(a in de)) de[a] = a === 'fondoB2' ? p.reduce((m, q, i) => (Math.hypot(q[0] - C[0][0], q[1] - C[0][1]) < Math.hypot(p[m][0] - C[0][0], p[m][1] - C[0][1]) ? i : m), 0) : nuevo(...C[0]); // el atajo sale de la mitad de un camino
    let ant = de[a]; for (let i = 0; i < c.length - 1; i++) { const d = Math.hypot(c[i + 1][0] - c[i][0], c[i + 1][1] - c[i][1]), m = Math.max(1, Math.round(d / 12)); for (let k = 1; k <= m; k++) { const fin = i === c.length - 2 && k === m; let q; if (fin && b in de) q = de[b]; else { q = nuevo(mez(c[i][0], c[i + 1][0], k / m), mez(c[i][1], c[i + 1][1], k / m)); if (fin) de[b] = q; } une(ant, q); ant = q; } }
  }
  return { p, v, de };
}
/** Pasos desde `i` a cada punto (como mucho `tope`) y por dónde se llega. */
export function lejania({ v }, i, tope = 1e9) { const d = new Map([[i, 0]]), por = new Map(); let l = [i]; while (l.length) { const s = []; for (const a of l) if (d.get(a) < tope) for (const b of v[a]) if (!d.has(b)) { d.set(b, d.get(a) + 1); por.set(b, a); s.push(b); } l = s; } return { d, por }; }

// Quién vive ahí: sus ojos brillan en la oscuridad y, al alumbrarlos, se ve quién es. Los que no son de nadie se apagan
const VIVEN = [{ id: 'n-buho', x: 955, y: 742, w: 104, r: 9, oy: -86, son: 'ulula' }, { id: 'n-zorro', id2: 'n-zorroB', x: 1665, y: 575, w: 82, r: 8, oy: -92, son: 'ronronea' }, { id: 'n-rana', x: 2318, y: 905, w: 78, r: 7, oy: -58, son: 'croa' }, { id: 'n-rana', x: 2548, y: 912, w: 66, r: 6, oy: -50, son: 'croa', espejo: true },
  { x: 330, y: 610, r: 11 }, { x: 780, y: 940, r: 10 }, { x: 1230, y: 800, r: 12 }, { x: 2130, y: 640, r: 12 }, { x: 2560, y: 1010, r: 11 }, { x: 1330, y: 300, r: 9 }, { x: 2960, y: 860, r: 12 }];
const RUIDOS = [{ x: 470, y: 770, r: 34 }, { x: 1795, y: 850, r: 185 }], PADRES = [[1000, 445]];
const TELA = [1210, 505];

export const crearLaberinto = ({ nino, camina, ave }) => ({
  ancho: ANCHO, imgs: ['f-lab', 'lab-tela', 'lab-seta', 'lab-arbolA', 'lab-arbolB', 'lab-rayo', 'o-farol', 'n-buho', 'n-rana', 'n-zorro', 'n-zorroB', 'g-anda', 'h-anda', 'g-lejos', 'h-lejos', 'g-farol', 'g-tapa', 'g-chsss', 'g-senala', 'h-punos', 'h-brazos', 'd-miedo'],
  camara: [420, 1000, 1.5],
  prepara(e) {
    const R = red(), i = lejania(R, R.de.entrada).por; let ini = R.de.entrada; for (let k = 0; k < 9; k++) ini = R.v[ini].find((q) => i.get(q) === ini) ?? ini;
    e.est = { R, i: ini, x: R.p[ini][0], y: R.p[ini][1], cola: [], ruta: [], dx: 1, dy: 0, paso: 0, luz: 1, mira: null, tela: 0, ojos: VIVEN.map(() => ({ v: 1, visto: false })), hechos: new Set(), ruido: null, fuera: lejania(R, R.de.salida) };
    e.son.cama('viento', 0.05);
    e.sor = [seta(e, 660, 480, 110), luciernagas(e, 2430, 870, 120), hojarasca(e, 200, 720, 130, [0.2, 0.35, 0.25]), hojarasca(e, 2300, 620, 120, [0.2, 0.35, 0.25]), petalos(e, 480, 670, 70, [0.85, 0.35, 0.3]), hojarasca(e, 1200, 1040, 130, [0.2, 0.35, 0.25])];
  },
  async guion(e) {
    const s = e.est, { R } = s, Z = () => [s.x + s.dx * 50, s.y - 110, 2.05];
    e.camara(300, 1120, 2, 5); await e.di(16); e.marca('farol'); e.son.brillo(); await e.di(17); e.sigue = Z; const dicho = e.di(18); let t = e.A, tocando = false;
    /** Va hacia el dedo: al punto de los caminos más cercano al que se llega sin dar un rodeo. */
    let menos = Infinity, tb = e.A, lleva = 0; // si pasa mucho rato sin acercarse a la salida, la ayuda la lleva un trecho aunque no pare de tocar
    const hacia = (x, y) => { if (e.A < lleva) return; const { d, por } = lejania(R, s.i, 34); let m = s.i, c = Math.hypot(s.x - x, (s.y - y) * 1.15); for (const [q] of d) { const z = Math.hypot(R.p[q][0] - x, (R.p[q][1] - y) * 1.15) + d.get(q) * 0.5; if (z < c - 4) { c = z; m = q; } } const r = []; for (let q = m; q !== s.i; q = por.get(q)) r.unshift(q); if (r.length) t = e.A; s.ruta = r; };
    /** Hacia la salida, unos pasos: la ayuda. */
    const guia = (k) => { const r = []; let q = s.i; while (r.length < k && s.fuera.por.has(q)) { q = s.fuera.por.get(q); r.push(q); } return r; };
    let baja = 0; const manejo = { baja: (x, y) => { tocando = true; baja = e.A; if (tela(x, y)) return true; hacia(x, y); return true; }, mueve: (x, y) => { if (!tela(x, y)) hacia(x, y); }, sube: () => { tocando = false; if (e.A > lleva && e.A - baja > 0.45) s.ruta = s.ruta.slice(0, 2); } /* un toque corto = «ve allí»; al soltar después de llevarlos, se paran */ };
    const cerca = () => s.tela < 1 && Math.hypot(s.x - 1225, s.y - 585) < 95, tela = (x, y) => { if (!cerca() || Math.hypot(x - TELA[0], y - TELA[1]) > 175) return false; const q = s.tp ? Math.hypot(x - s.tp[0], y - s.tp[1]) : 40; s.tp = [x, y]; t = e.A; s.tela = Math.min(1, s.tela + q / 620); if (azar() < 0.3) { e.son.chasca(); e.chispas(x, y, 3, { color: [0.9, 0.95, 1], v: 150, tam: 16 }); } if (s.tela >= 1) { s.tt = e.A; e.son.brillo(); e.chispas(TELA[0], TELA[1], 22, { color: [0.9, 0.95, 1], v: 320 }); } return true; };
    e.al = manejo;
    await e.hasta(() => {
      if (e.al === manejo) {
        if (tocando && e.dedo) { const q = e.mundo(e.dedo); if (!(cerca() && Math.hypot(q[0] - TELA[0], q[1] - TELA[1]) < 175)) hacia(...q); }
        const g = guia(22), q = g.at(-1); e.mano = !tocando && !s.ruta.length && e.A - t > 5.4 && q !== undefined ? [s.x, s.y - 40, ...R.p[q]] : null; if (cerca() && s.pegada) e.mano = tocando ? null : [TELA[0] - 90, TELA[1] - 60, TELA[0] + 90, TELA[1] + 60];
        if (!tocando && e.A - t > 21.6) { if (s.pegada && cerca()) { s.tela = 1; s.tt = e.A; e.son.brillo(); } s.ruta = guia(26); t = e.A - 16.8; }
        const falta = s.fuera.d.get(s.i); if (menos - falta > 40) { menos = falta; tb = e.A; } if (e.A - tb > 30) { if (s.pegada && cerca()) { s.tela = 1; s.tt = e.A; e.son.brillo(); } menos = falta; tb = e.A - 18; lleva = e.A + 8; s.ruta = guia(26); }
      }
      RUIDOS.forEach((r, k) => { if (!s.ruido && !s.hechos.has(`r${k}`) && Math.hypot(s.x - r.x, s.y - r.y) < r.r) { s.hechos.add(`r${k}`); s.ruido = ruido(k); } });
      if (!s.ruido && !s.hechos.has('padres') && Math.hypot(s.x - PADRES[0][0], s.y - PADRES[0][1]) < 60) { s.hechos.add('padres'); s.ruido = padres(); }
      return s.i === R.de.salida || (s.fuera.d.get(s.i) < 4 && !s.ruido);
    });
    e.al = {}; e.mano = null; s.ruta = []; e.sigue = null; e.marca('sale'); e.son.brillo(); await dicho; e.camara(2700, 330, 1.7, 2.4); await e.espera(2.6);

    /** Algo pasa por el bosque: con el farol tapado, sigue su camino; si lo destapa, se para a mirar. */
    async function ruido(k) {
      s.ruta = []; e.al = {}; e.mano = null; if (k === 0) await dicho; e.son.cruje(); e.son.hojas(); e.tiembla(0.4); e.marca('ruido'); if (k === 0) await e.di(19); const veinte = k === 0 ? e.di(20) : null; let tapa = false, tt = e.A, solo = false; s.pasa = 0; s.lado = k ? -1 : 1; if (k) e.son.grunye(0.4);
      e.al = { baja: () => { tapa = true; return true; }, sube: () => { tapa = false; } };
      await e.hasta(() => {
        if (e.A - tt > 10 && !tapa) solo = true; const q = tapa || solo; s.tapado = q; e.mano = !q && e.A - tt > 2 ? [s.x + 20, s.y - alto(s.y) * 0.45] : null;
        if (q) s.pasa += e.dt / (k ? 4.4 : 3.6); const l = Math.floor(e.A / (q ? 0.95 : 0.7)); if (l !== s.lat) { s.lat = l; e.son.latido(); } if (q && Math.floor(s.pasa * 9) !== s.pis) { s.pis = Math.floor(s.pasa * 9); e.son.paso(); if (s.pis % 3 === 0) e.son.hojas(); } return s.pasa >= 1;
      });
      e.al = {}; e.mano = null; s.tapado = false; s.pasa = null; await veinte; e.son.brillo(); await e.espera(0.5); t = e.A; tocando = false; e.al = manejo; s.ruido = null;
    }
    /** Muy lejos, los faroles de sus padres. */
    async function padres() {
      s.ruta = []; e.al = {}; e.mano = null; e.marca('padres'); s.lejos = e.A; e.sigue = null; e.camara(1210, 330, 1.75, 2); e.son.aire(0.8); await e.di(21); await e.di(22); e.marca('sevan'); e.sigue = Z; await e.espera(0.8); t = e.A; tocando = false; e.al = manejo; s.ruido = null;
    }
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, { R } = s, v = S(A * 0.9) + 0.5 * S(A * 2.1), H = alto(s.y);
    e.pinta('f-lab', { caja: [0, 0, ANCHO, 1333], j: [[150, 90, 190, 0.012 * v, 130, 330], [1100, 290, 170, 0.012 * S(A * 1.1), 1060, 440], [1340, 310, 150, 0.012 * v, 1370, 440], [2520, 90, 190, 0.012 * v, 2420, 300], [2430, 870, 90, 0, 0, 0, 0, 3 * S(A * 1.8)], [2950, 120, 170, 0.012 * S(A), 2950, 320]] });
    // andar: de punto en punto
    let queda = 235 * dt * (0.55 + H / 380), mv = false; s.pegada = false;
    while (queda > 0 && s.ruta.length) { const q = s.ruta[0], [a, b] = R.p[q], d = Math.hypot(a - s.x, b - s.y); if (s.tela < 1 && b > 570 && b < 660 && a > 1190 && a < 1290 && b > s.y) { s.pegada = true; s.ruta = []; break; } mv = true; if (d > 0.5) { s.dx = mez(s.dx, (a - s.x) / d, 0.2); s.dy = mez(s.dy, (b - s.y) / d, 0.2); } if (d <= queda) { s.x = a; s.y = b; s.i = q; s.ruta.shift(); queda -= d; s.paso += d; s.cola.unshift([a, b, s.dx, s.dy]); if (s.cola.length > 14) s.cola.pop(); } else { s.x += (a - s.x) / d * queda; s.y += (b - s.y) / d * queda; s.paso += queda; queda = 0; } }
    if (!s.pegada) s.pegada = s.tela < 1 && Math.hypot(s.x - 1228, s.y - 590) < 40;
    if (mv) pisa(e, 'p', s.paso / 22);
    const tp = s.tapado || false; s.luz = mez(s.luz, tp ? 0.16 : 1, 1 - Math.exp(-dt * (tp ? 9 : 3)));
    // quien vive ahí
    const lx = s.x + (s.dx < 0 ? -1 : 1) * H * 0.2, ly = s.y - H * 0.4, radio = (e.de('farol') < 0 ? 150 : mez(150, 350, e.k('farol', 0, 0.6))) * s.luz * (0.72 + H / 520) * (1 + 0.025 * S(A * 11) * S(A * 7.3)), tras = [];
    VIVEN.forEach((q, i) => {
      const o = s.ojos[i], d = Math.hypot(q.x - lx, q.y + (q.oy || 0) - ly), vis = d < radio * 0.82; if (q.id) { const k = q.id2 && o.t && A - o.t > 0.8 && A - o.t < 2.4 ? q.id2 : q.id, h = q.w * medida(e, k)[3] / medida(e, k)[2]; if (q.id !== 'n-buho') sombra(e, q.x, q.y - 2, q.w * 0.4, 0.6); ave(e, k, q.x, q.y - h / 2 - (o.t && A - o.t < 0.6 ? Math.abs(S((A - o.t) * 10)) * 12 : 0), k === q.id ? q.w : q.w * 351 / 273, { espejo: q.espejo, alto: 1 + 0.015 * S(A * 3 + i) }); }
      if (vis && !o.visto && s.luz > 0.7) { o.visto = true; o.t = A; if (q.id) { e.son[q.son](); e.chispas(q.x, q.y + (q.oy || -30), 8, { v: 170, tam: 20 }); } else e.son.hojas(); }
      o.v = mez(o.v, vis || (!q.id && o.visto) ? 0 : 1, 1 - Math.exp(-dt * (vis ? 14 : 3))); const pa = 1 - lim(S(A * (1.1 + i * 0.13) + i * 2) * 14 - 13); if (o.v > 0.02 && d < 1000) tras.push([d, [q.x, q.y + (q.oy || 0), q.r, 0.95 * o.v * pa]]);
    });
    // los dos hermanos, con lo que les queda por delante
    const [hx0, hy, hdx, hdy] = s.cola[Math.min(s.cola.length - 1, 5)] || [s.x - 62, s.y + 12, 1, 0], hh = alto(hy) * 0.96, falta = Math.max(0, H * 0.42 - Math.abs(hx0 - s.x)); s.lat2 = mez(s.lat2 || 0, falta * (hx0 > s.x + 4 ? 1 : -1), 1 - Math.exp(-dt * 6)); const hx = hx0 + s.lat2, asus = s.ruido && s.pasa !== null && s.pasa !== undefined, delante = [];
    delante.push([s.y, () => { if (asus || tp) nino(e, tp ? 'g-tapa' : 'g-chsss', s.x, s.y, H, { quien: 'Gretel', espejo: s.dx < 0 }); else if (mv) { camina(e, 'g', s.paso, s.x, s.y, H, s.dx, s.dy); farol(e, s, H); } else nino(e, 'g-farol', s.x, s.y, H, { quien: 'Gretel', espejo: s.dx < 0 }); }]);
    delante.push([hy, () => { if (mv) camina(e, 'h', s.paso + 90, hx, hy, hh, hdx, hdy); else nino(e, asus ? 'h-brazos' : 'h-punos', hx, hy, hh, { quien: 'Hansel', espejo: hdx < 0, rot: asus ? 0.02 * S(A * 23) : 0 }); }]);
    if (s.y < 655) delante.push([655, () => e.pinta('lab-seta')]); const te = s.tela < 1 ? 1 : 1 - su(0, 0.7, A - s.tt); // la telaraña y sus dos árboles
    delante.push([648, () => { if (s.y < 648 || hy < 648) { e.pinta('lab-arbolA'); e.pinta('lab-arbolB'); } if (te > 0) e.pinta('lab-tela', { al: te * (1 - 0.6 * (s.tela < 1 ? s.tela : 0)), px: TELA[0], py: TELA[1], esc: 1 + 0.5 * (1 - te), j: [[TELA[0], TELA[1], 120, 0, 0, 0, 5 * S(A * 1.6), 4 * S(A * 1.3)], [...(s.tp || TELA), 60, 0, 0, 0, 0, 26 * s.tela]] }); }]);
    if (s.y < 1000 && s.x > 1560) delante.push([1000, () => e.pinta('lab-rayo')]);
    delante.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
    if (azar() < dt * 2.5) e.nace({ x: lx + azar() * 700 - 350, y: ly + azar() * 400 - 200, vx: 6, vy: -8, vida: 4, tam: 9, tipo: 0, color: [1, 0.85, 0.5], fuerza: 0.5 * s.luz, onda: 1 + azar() * 6 });
    // lo que pasa mientras el farol está tapado: dos ojos grandes, de lado a lado
    let ll = tras.sort((a, b) => a[0] - b[0]).map(([, q]) => q); if (s.pasa !== null && s.pasa !== undefined && s.ruido) { const q = s.pasa, z = s.lado, p = tp ? q : mez(q, 0.5, 0.0); ll = [[s.x + z * mez(-520, 520, p), s.y - H * 1.75 + 16 * S(p * 38), tp ? 21 : 26, su(0, 0.08, q) * (1 - su(0.92, 1, q)) * (tp ? 0.95 : 1)], ...ll]; }
    const pd = e.k('padres', 0.6, 1.8) * (1 - e.k('sevan', 0, 1.6)); if (pd > 0) ll = [[1120 + 26 * S(A * 0.7), 120 + 5 * S(A * 5), 17, 1 + pd * (0.75 + 0.2 * S(A * 9))], [1240 + 30 * S(A * 0.6 + 1), 112 + 5 * S(A * 5.6), 15, 1 + pd * (0.7 + 0.2 * S(A * 8))]];
    const sa = e.k('sale', 0, 1.6), am = su(700, 150, Math.hypot(s.x - 2790, s.y - 200)); // al acercarse a la salida, amanece
    e.velo = { osc: 0.1 * (1 - sa), foco: [lx, ly, radio + 900 * sa + 260 * am, 0.965 * (1 - 0.55 * pd) * (1 - sa)], luces: [[lx, ly, 170 * s.luz + 20, 0.2 * s.luz * (1 - sa), [1, 0.62, 0.25]]], tras: [...ll, ...(sa < 1 ? [] : [])].slice(0, 4) };
  },
});
/** El farol en la mano mientras anda, balanceándose. */
function farol(e, s, H) { const m = s.dx < 0 ? -1 : 1, x = s.x + m * H * 0.17, y = s.y - H * 0.43, w = H * 0.15, h = w * medida(e, 'o-farol')[3] / medida(e, 'o-farol')[2]; e.pinta('o-farol', { caja: [x - w / 2, y, x + w / 2, y + h], px: x, py: y, rot: 0.14 * S(s.paso / 20) }); }
