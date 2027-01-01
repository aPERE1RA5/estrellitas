// Las cinco escenas nuevas de Los tres cerditos (guion en docs/disenos/tres-cerditos-largo.md): el catalejo, el río de las tortugas, el manzano y «¿por dónde entra?»; el barril está en cerditos-barril.js.
// Posiciones en la lámina (ancho × 1333). Los dibujos salen de tools/cuentos/cerditos_largo.py.
import { su, mez, lim } from './motor.js';
import { n, crearFig, sombra, cosa, medida, hojas, pisa, anda, postura, buho, luciernagas, petalos, conPajaros, hojarasca, rana, tilin } from './figuras.js';
const S = Math.sin, TODO = (w) => [0, 0, w, 1333], AGUA = [0.75, 0.9, 1];

/** Un dibujo suelto con los pies en (x, y) y `alto` de alto; respira y mueve la cabeza. `quien`: mueve la cabeza al hablar. */
export function pon(e, id, x, y, alto, { espejo = false, eje = 0.5, quien = null, vivo = 1, j = [], ...o } = {}) {
  const [, , w, h] = medida(e, id), k = alto / h, a = w * k, s = espejo ? -1 : 1, { A } = e, ha = quien && e.habla(quien) ? 1 : 0, f = x * 0.01, x0 = x - s * eje * a;
  e.pinta(id, { px: x, py: y, caja: [x0, y - alto, x0 + s * a, y], ...o, j: [[x, y - alto * 0.8, alto * 0.24, vivo * (0.022 * S(A * 1.9 + f) + 0.04 * ha * S(A * 9)), x, y - alto * 0.6], [x, y - alto * 0.4, alto * 0.24, 0, 0, 0, 0, -alto * 0.006 * vivo * S(A * 2.2 + f)], ...j] });
  return a;
}
const salpica = (e, x, y, k = 1, cuantas = 18) => e.chispas(x, y, cuantas, { v: 420 * k, tipo: 0, suma: 0, color: AGUA, tam: 26 * k, g: 1300 * k, vida: 0.9 });
/** Toquecitos y arrastres que no hacen nada no retrasan la ayuda: `t` solo cambia cuando ha avanzado de verdad. */

// ---------------------------------------------------------------- 5. El catalejo
const BUSCA = [{ id: 'conejo', x: 1020, y: 1085, n: 61 }, { id: 'buho', x: 330, y: 640, n: 62 }], RABO = [2470, 800];
export const catalejo = {
  imgs: ['f-noche', 'k-conejo', 'k-buho', 'k-rabo', 'k-tronco', 'k-loboA', 'k-loboB', 'ma-otea', 'me-otea', 'pe-tiembla', 'pe-corre', 'me-corre', 'ma-corre'], ancho: 3110,
  camara: [1560, 800, 1.35],
  prepara(e) { e.est = { x: 1560, y: 760, mx: 1560, my: 760, r: 0, ve: {}, ru: 0 }; e.son.cama('viento', 0.07);
    e.sor = [buho(e, 2150, 260, 260), luciernagas(e, 640, 830, 170), luciernagas(e, 1330, 930, 150), luciernagas(e, 2060, 900, 150), hojarasca(e, 1000, 300, 240, [0.3, 0.42, 0.2]), hojarasca(e, 2950, 1180, 200, [0.3, 0.42, 0.2])];
  },
  async guion(e) {
    const s = e.est; await e.espera(0.9); e.son.hojas(); e.son.cruje(); await e.di(59); e.camara(1560, 700, 1.05, 1.6); const f = e.di(60); await e.espera(0.4); e.marca('mira'); e.sigue = () => [s.x, 690, 1.12];
    let t = e.A, meta = null; const cerca = (q) => Math.hypot(s.x - q.x, s.y - q.y) < 175, ap = (x, y) => { s.mx = Math.max(60, Math.min(3050, x)); s.my = Math.max(170, Math.min(1180, y)); };
    e.al = { baja: (x, y) => { s.dedo = true; ap(x, y); return true; }, mueve: ap, sube: () => { s.dedo = false; } };
    const busca = async (lista, tarda) => { // hasta que el círculo se para un momento sobre algo de la lista
      let sobre = null, d0 = e.A, q; t = e.A; await e.hasta(() => {
        if (s.dedo && e.dedo) ap(...e.mundo(e.dedo)); q = lista.find(cerca); if (q !== sobre) { sobre = q; d0 = e.A; } const otra = lista.reduce((a, b) => (Math.abs(a.x - s.x) < Math.abs(b.x - s.x) ? a : b));
        e.mano = !q && e.A - t > 5 && !e.habla('Narradora') ? [s.x, s.y, otra.x, otra.y] : null; if (e.A - t > tarda) { meta = otra; s.mx = otra.x; s.my = otra.y; } return q && e.A - d0 > 0.35; });
      meta = null; e.mano = null; return q; };
    for (const faltan = [...BUSCA]; faltan.length;) { const q = await busca(faltan, 15); faltan.splice(faltan.indexOf(q), 1); s.ve[q.id] = e.A; await f; if (q.id === 'buho') { e.son.ulula(); e.son.aleteo(); } else { e.son.plop(); e.son.hojas(); } e.chispas(q.x, q.y - 40, 14, { v: 240 }); await e.di(q.n); }
    e.marca('rabo'); e.son.hojas(); await e.di(63); await busca([{ x: RABO[0], y: RABO[1] }], 13); e.al = {}; s.dedo = false; e.marca('esconde'); e.son.tiron(); s.mx = 2560; s.my = 760; await e.espera(1.3); e.son.callan(); await e.espera(0.5);
    e.marca('cara'); e.son.ruge(); e.tiembla(1); await e.espera(0.35); await e.di(64); e.marca('sonrie'); e.son.grunye(1); e.tiembla(0.4); await e.espera(1.1);
    e.marca('corren'); e.son.oink(1.45); e.son.oink(1.2); e.sigue = null; e.camara(1560, 800, 1.2, 0.9); await e.di(65); await e.espera(0.6);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, mi = e.k('mira', 0, 0.8), co = e.de('corren'), ca = e.de('cara'), v = (id) => (s.ve[id] ? A - s.ve[id] : -1);
    const paso = 1 - Math.exp(-dt * 5); s.x = mez(s.x, s.mx, paso); s.y = mez(s.y, s.my, paso);
    e.pinta('f-noche', { caja: TODO(3110), j: [[300, 150, 260, 0.012 * S(A), 380, 400], [2800, 150, 260, 0.012 * S(A * 1.1 + 2), 2780, 400], [1250, 300, 200, 0.014 * S(A * 1.2), 1230, 560]] });
    // el conejo: primero solo se le ven las orejas moviéndose
    { const t = v('conejo'), q = t < 0 ? 0 : su(0, 0.25, t) * (1 - su(2.2, 2.6, t)), or = 0.07 * S(A * 6) * (S(A * 1.3) > 0.2 ? 1 : 0.2); cosa(e, 'k-conejo', 1020, 1080, 330, { esc: 1 + 0.05 * S(q * Math.PI), j: [[1022, 995, 60, or, 1022, 1050], [1022, 1010, 80, 0, 0, 0, 0, -26 * q]] }); }
    { const t = v('buho'), q = t < 0 ? 0 : su(0, 0.2, t) * (1 - su(1.8, 2.4, t)); cosa(e, 'k-buho', 326, 660, 400, { al: 0.98, j: [[318, 640, 42, 0.12 * S(A * 1.4) * (1 - q) + 0.3 * S(A * 9) * q, 318, 700], [318, 670, 60, 0, 0, 0, 0, 0, 1 + 0.12 * q]] }); }
    // el rabo asoma por detrás del árbol grande y, al mirarlo, se esconde
    const ra = e.k('rabo', 0.2, 0.9) * (1 - e.k('esconde', 0, 0.3)); if (ra > 0) { const x1 = 2790, x0 = x1 - 460; e.pinta('k-rabo', { caja: [x1, 690, x0, 968], x: 250 * (1 - ra), j: [[2380, 860, 90, 0.35 * S(A * 3.4), 2520, 830], [2480, 850, 90, 0.16 * S(A * 3.4 - 0.7), 2600, 820]] }); } e.pinta('k-tronco');
    if (ca < 0 || co >= 0) { // los tres, mirando al bosque; al final, cada uno a su casa
      const al = co < 0 ? 1 - su(0, 0.5, e.de('mira')) : 1; if (co < 0 && al > 0) { [['pe-tiembla', 1290, 1220, 330], ['me-otea', 1560, 1240, 370], ['ma-otea', 1840, 1235, 420]].forEach(([id, x, y, h], i) => { sombra(e, x, y - 4, h * 0.3, 0.6 * al); pon(e, id, x + (i ? 0 : 3 * S(A * 34)), y, h, { al, quien: i === 2 ? 'Mayor' : null }); }); }
      if (co >= 0) { s.co = (s.co || 0) + 640 * dt; [['pe-corre', 1290, 1220, 0.8, -1, 1], ['me-corre', 1560, 1240, 0.88, 1, 0.9], ['ma-corre', 1840, 1235, 1, 1, 1.05]].forEach(([id, x, y, k, d, v2]) => { const u = s.co * v2, X = x + d * u; sombra(e, X, y, 120 * k, 0.55); anda(e, id, u, X, y, k, { ciclo: 460, espejo: d < 0 }); }); pisa(e, 'pc', s.co / 45); }
    }
    if (Math.random() < dt * 5) e.nace({ x: 200 + Math.random() * 2700, y: 780 + Math.random() * 300, vx: 12, vy: -10, vida: 3, tam: 15, tipo: 0, color: [0.95, 0.9, 0.4], onda: 1 + Math.random() * 6 }); hojas(e, 0.8);
    const r = mez(1500, 320, mi) * (co >= 0 ? 1 + 6 * su(0, 0.6, co) : 1), abre = co >= 0 ? 1 - su(0.1, 0.6, co) : mi;
    if (ca >= 0 && co < 0) { // la cara del lobo llena el catalejo
      const k = su(0, 0.16, ca), so = e.k('sonrie', 0, 0.2), h = mez(180, 700, k) * (1 + 0.03 * S(A * 26) * (1 - so)), w = h * 0.8, x = s.x, y = s.y; e.pinta('negro', { caja: [x - 420, y - 420, x + 420, y + 420], al: 0.9 * k }); for (const [id, al] of [['k-loboA', 1 - so], ['k-loboB', so]]) if (al > 0) e.pinta(id, { al, px: x, py: y, caja: [x - w / 2, y - h * 0.52, x + w / 2, y + h * 0.48], j: [[x, y + h * 0.18, h * 0.12, 0, 0, 0, 0, h * 0.02 * S(A * 18)]] });
    }
    e.velo = { osc: 0.25, foco: [s.x, s.y, r, abre], niebla: 0.15, tras: abre > 0.5 && ca < 0 ? [[318, 640, 15, s.ve.buho ? 0 : 0.5 * (A % 3.1 < 0.15 ? 0 : 1)]] : [], luces: [[1850, 130, 260, 0.12, [0.7, 0.8, 1]]] };
  },
};

// ---------------------------------------------------------------- 7. El río de las tortugas
const PASOS = [[1130, 1082, 1.06], [1455, 1062, 1], [1700, 975, 0.88], [1925, 898, 0.77], [2120, 832, 0.67], [2285, 778, 0.59], [2245, 672, 0.52]], TT = PASOS.slice(1, 6), LARGO = 3.9;
/** Lo hundida que está la tortuga `i` (0 = arriba, 1 = bajo el agua). */
const hunde = (e, i) => { const s = e.est; if (s.en === i + 1 && !s.salta) return s.pesa < 5.5 ? 0.1 * lim(s.pesa) : 0.1 + 0.5 * S(lim((s.pesa - 5.5) / 2) * Math.PI); if (s.va === i + 1) return 0; const u = ((e.A + i * 1.37) % LARGO) / LARGO; return su(0.56, 0.68, u) * (1 - su(0.88, 1, u)); };
export const rio = {
  imgs: ['f-rio', 't-nada', 't-susto', 't-cierra', 't-concha', 't-guino', 'pe-corre', 'pe-toma', 'pe-vuela', 'pe-salta', 'pe-cae', 'pe-posa', 'pe-espera', 'pe-b3', 'w-galopa', 'w-salta', 'w-cae', 'w-empapa'], ancho: 3110,
  camara: [900, 800, 1.25],
  prepara(e) { e.est = { en: 0, pesa: 0, va: 0, u: 0, lx: -300, saca: 0 }; e.son.cama('arroyo', 0.05);
    e.sor = [conPajaros(e, 2200, 220, 300), hojarasca(e, 250, 160, 260), petalos(e, 540, 1110, 130, [0.95, 0.25, 0.2]), petalos(e, 1780, 1090, 130, [1, 0.98, 0.9]), rana(e, 2700, 1130, 190), conPajaros(e, 2850, 200, 230)];
  },
  async guion(e) {
    const s = e.est; e.son.golpe(); e.marca('llega'); const f = e.di(66); await e.hasta(() => s.u >= 1); await f; e.arriba(true); e.sigue = () => { const [x, y] = PASOS[Math.min(6, s.en + (s.salta ? 1 : 0))]; return [x + 190, y - 150, 1.28]; };
    const g = e.di(67); let t = e.A - 2; const brinca = () => { const i = s.en; if (s.salta || i >= 6) return; s.va = i + 1; s.salta = e.A; t = e.A; e.son.brinca(); };
    const intenta = () => { if (s.salta || s.en >= 6) return false; const i = s.en; if (i === 5 || hunde(e, i) < 0.25) { brinca(); return true; } e.son.plop(); s.no = e.A; e.chispas(PASOS[i + 1][0], PASOS[i + 1][1], 7, { v: 120, tipo: 0, suma: 0, color: AGUA, tam: 16, g: 300 }); return false; };
    e.al = { baja: (x, y) => { const [a, b, k] = PASOS[Math.min(6, s.en + 1)]; if (Math.hypot(a - x, (b - y) * 1.1) < Math.max(150, 235 * k)) { intenta(); return true; } } };
    let dijo = false; await e.hasta(() => {
      const [a, b] = PASOS[Math.min(6, s.en + 1)], arriba = s.en >= 5 || hunde(e, s.en) < 0.2; e.mano = !s.salta && s.en < 6 && e.A - t > 5 && !e.habla('Narradora') && arriba ? [a, b - 40] : null; if (e.A - t > 12 && arriba) brinca();
      if (s.salta && e.A - s.salta > 0.95) { s.salta = 0; s.en = s.va; s.va = 0; s.pesa = 0; s.pisa = e.A; if (s.en < 6) { e.son.chof(); salpica(e, PASOS[s.en][0], PASOS[s.en][1], 0.5, 9); if (s.en === 2 && !dijo) { dijo = true; e.di(68); } } else e.son.paso(); }
      return s.en >= 6 && e.A - s.pisa > 0.5; });
    e.al = {}; e.mano = null; await g; e.arriba(false); e.sigue = null; e.marca('lobo'); e.son.grunye(1); e.camara(1050, 850, 1.3, 1.1); await e.hasta(() => s.lx >= 1040); await e.di(69); e.marca('wsalta'); e.son.brinca(); e.camara(1480, 860, 1.35, 0.7); await e.espera(0.35); e.marca('susto'); e.son.plop(); await e.espera(0.5); e.marca('chof'); e.son.chof(); e.son.golpe(); e.tiembla(1.1); salpica(e, 1470, 1060, 1.7, 60); await e.di(70);
    e.marca('fuera'); e.son.chof(); e.camara(1130, 880, 1.5, 1.2); await e.espera(0.8); e.marca('rie'); await e.di(71); e.son.achis(); await e.espera(0.4); e.marca('adios'); e.camara(2030, 760, 1.5, 1.4); await e.espera(1); e.son.oink(1.45); e.son.brillo(); await e.espera(1.7);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, lo = e.de('lobo'), ws = e.de('wsalta'), ch = e.de('chof'), su_ = e.de('susto'), fu = e.de('fuera'), ad = e.de('adios'); if (!s.salta) s.pesa += dt;
    e.pinta('f-rio', { caja: TODO(3110), j: [[1500, 850, 300, 0, 0, 0, 5 * S(A * 0.8), 3 * S(A * 1.1)], [2300, 900, 260, 0, 0, 0, 4 * S(A * 0.9 + 2), 3 * S(A * 1.2)], [2250, 200, 240, 0.013 * S(A), 2200, 480], [250, 140, 250, 0.012 * S(A * 1.1), 300, 420], [2280, 1030, 110, 0.04 * S(A * 1.3), 2150, 1230], [2700, 1050, 160, 0.03 * S(A * 1.2 + 1), 2700, 1300]] });
    for (let i = 4; i >= 0; i--) { // las tortugas, de lejos a cerca; bajo el agua se ven borrosas y azuladas
      const [x, y, k] = TT[i]; let q = su_ >= 0 ? su(0.25 + i * 0.05, 0.6 + i * 0.05, su_) * (1 - (fu >= 0 && i === 0 ? su(1.4, 1.9, fu) : 0)) : hunde(e, i); const lleva = s.en === i + 1 && !s.salta, bota = s.en === i + 1 && s.pisa ? Math.exp(-5 * (A - s.pisa)) * S((A - s.pisa) * 16) * 16 * k : 0, h = 215 * k, yy = y + 34 * k + q * 95 * k + 6 * k * S(A * 2 + i) + bota, x2 = x + 7 * S(A * 0.7 + i * 2);
      const id = fu > 1.4 && i === 0 ? 't-guino' : su_ >= 0 ? (su_ < 0.3 ? 't-susto' : 't-cierra') : lleva && s.pesa < 0.5 ? 't-susto' : q > 0.35 ? 't-concha' : 't-nada', al = 1 - 0.97 * su(0.45, 0.95, q);
      e.pinta('sombra', { caja: [x2 - 190 * k, y - 14 * k, x2 + 190 * k, y + 66 * k], al: 0.55 * al }); if (al > 0.05) { const [, , w, a] = medida(e, id), W = h * w / a * (id === 't-nada' ? 0.92 : id === 't-guino' ? 0.8 : 0.86), H = W * a / w; e.pinta(id, { al, px: x2, py: yy, rot: 0.03 * S(A * 1.7 + i), caja: [x2 - W / 2, yy - H * 0.74, x2 + W / 2, yy + H * 0.26], j: [[x2 + W * 0.36, yy - H * 0.55, H * 0.24, 0.1 * S(A * 2.1 + i), x2 + W * 0.2, yy - H * 0.25], [x2 + W * 0.1, yy + H * 0.12, H * 0.2, 0.2 * S(A * 3.2 + i), x2 + W * 0.1, yy]] }); }
      if (Math.random() < dt * (q > 0.3 ? 7 : 1)) e.nace({ x: x + (Math.random() - 0.5) * 200 * k, y: y + 20 * k, vy: -16, vida: 0.9, tam: 20 * k, tipo: 0, suma: 0, color: AGUA, fuerza: 0.6, crece: 0.8 });
      e.pinta('sombra', { caja: [x - 170 * k, y + 40 * k, x + 170 * k, y + 74 * k], al: 0.25 * al });
    }
    if (lo >= 0 && ws < 0) { s.lx = Math.min(1040, s.lx + 760 * dt); const m = s.lx < 1040; if (m) { pisa(e, 'pl', s.lx / 50); sombra(e, s.lx, 1090, 260, 0.7); anda(e, 'w-galopa', s.lx, s.lx, 1100, 1.02, { ciclo: 1150, pies: 0.4 }); } else { sombra(e, 1040, 1090, 240, 0.7); postura(e, 'w-galopa', 3, 1040, 1100, 1.02, { j: [[1290, 850, 110, 0.05 * S(A * 6), 1150, 900]] }); } }
    if (ws >= 0 && ch < 0) { const k = lim(ws / 0.85), x = mez(1040, 1480, k), y = mez(1100, 1080, k) - 330 * S(k * Math.PI * 0.94); k < 0.62 ? pon(e, 'w-salta', x, y, 400, { vivo: 0, rot: -0.2 + 0.5 * k }) : pon(e, 'w-cae', x, y, 370, { vivo: 0, rot: 0.3 * k }); }
    if (ch >= 0 && fu < 0.05) { const k = su(0, 0.5, ch); if (k < 1) pon(e, 'w-cae', 1480, 1090 + 260 * k, 370, { al: 1 - k, vivo: 0 }); if (ch < 1.6 && Math.random() < dt * 22) e.nace({ x: 1400 + Math.random() * 160, y: 1050 + Math.random() * 40, vy: -40, vida: 0.9, tam: 34, tipo: 0, suma: 0, color: AGUA, fuerza: 0.7 }); }
    if (fu >= 0) { const k = su(0, 0.6, fu); sombra(e, 1010, 1108, 190, 0.6 * k); pon(e, 'w-empapa', mez(1240, 1010, k) + 4 * S(A * 36), mez(1190, 1116, k) - 90 * S(k * Math.PI), 455, { al: su(0, 0.2, fu), quien: 'Lobo', j: [[830, 1040, 100, 0.12 * S(A * 7), 900, 980]] }); if (Math.random() < dt * 16) e.nace({ x: 880 + Math.random() * 260, y: 800 + Math.random() * 220, vx: Math.random() * 60 - 30, vy: 20, g: 700, vida: 0.7, tam: 15, tipo: 0, suma: 0, color: AGUA }); }
    // el cerdito: llega corriendo, salta de tortuga en tortuga y espera bailando de los nervios
    const pe = () => {
      if (s.u < 1) { s.u = Math.min(1, s.u + dt * 0.34); const x = mez(120, 1105, s.u); pisa(e, 'pp', x / 45); sombra(e, x, 1078, 120, 0.6); return anda(e, 'pe-corre', x, x, 1088, 0.98, { ciclo: 420 }); }
      const [x0, y0, k0] = PASOS[s.en], q = s.en > 0 && s.en < 6 ? hunde(e, s.en - 1) : 0, base = s.en > 0 && s.en < 6 ? -78 * k0 + q * 95 * k0 + 6 * k0 * S(A * 2 + s.en - 1) : 0;
      if (s.salta) { const [x1, y1, k1] = PASOS[s.va], t = A - s.salta, k = lim((t - 0.2) / 0.75), d = s.va < 6 ? -78 * k1 : 0, x = mez(x0, x1, k), K = mez(k0, k1, k), y = mez(y0 + base, y1 + d, k) - 210 * K * S(k * Math.PI), id = t < 0.2 ? 'pe-toma' : k < 0.4 ? 'pe-vuela' : k < 0.72 ? 'pe-salta' : 'pe-cae'; return pon(e, id, x, y, (id === 'pe-toma' ? 340 : 360) * K, { vivo: 0, alto: t < 0.2 ? 1 - 0.1 * S(t * 15) : 1, espejo: s.va === 6 }); }
      if (s.en === 6) { sombra(e, x0, y0, 90 * k0, 0.6); return pon(e, ad >= 0 || fu >= 0 ? 'pe-b3' : 'pe-posa', x0, y0 - (ad >= 0 ? Math.abs(S(A * 6)) * 26 : 0), 360 * k0, { vivo: 1 }); }
      const no = s.no && A - s.no < 0.5 ? S((A - s.no) * 25) * 0.08 : 0, t = s.en ? s.pesa : 9, baila = t > 0.5; if (!s.en) sombra(e, x0, y0 - 2, 120, 0.6);
      if (s.en && s.pesa > 6 && !s.moja) { s.moja = 1; e.son.chof(); salpica(e, x0, y0, 0.6, 14); e.son.oink(1.6); } if (s.pesa > 8) { s.pesa = 1; s.moja = 0; }
      return pon(e, baila ? 'pe-espera' : 'pe-posa', x0, y0 + base - (baila ? Math.abs(S(A * 7)) * 16 * k0 : 0), 365 * k0, { rot: no + (baila ? 0.04 * S(A * 7) : 0.05 * S(t * 20) * (1 - t)), quien: 'Pequeño', espejo: false });
    }; pe();
    if (s.u >= 1 && !s.salta && s.en < 5 && hunde(e, s.en) < 0.25) { const [x, y, k] = TT[s.en]; e.veladura({ luces: [[x, y - 20, 170 * k, 0.16 + 0.08 * S(A * 6), [1, 0.95, 0.5]]] }); }
    if (Math.random() < dt * 5) e.nace({ x: 1300 + Math.random() * 1500, y: 800 + Math.random() * 200, vida: 1.2, tam: 22, tipo: 1, color: [0.9, 0.97, 1], fuerza: 0.7 }); hojas(e, 0.8); e.velo = { rayo: [700, 0, -0.2, 0.7], rayoc: [1, 0.95, 0.7, 0.09] };
  },
};

// ---------------------------------------------------------------- 11. El manzano
const RAMA = [1080, 596], CUELGA = [1240, 455], GRAV = 1500, FUERZA = 5.4, LOBO_X = 1880, LOBO_Y = 1215, ALTO_L = 590;
const BLANCOS = [[LOBO_X - 178, 800], [LOBO_X - 168, 832], [2205, 748], [2130, 470]]; // la nariz, la boca, el sombrero del espantapájaros y muy, muy lejos
/** El tiro que pasa por el blanco saliendo de `CUELGA`: la velocidad, si tarda `t` segundos. */
const tiro = ([x, y], t) => [(x - CUELGA[0]) / t, (y - CUELGA[1] - 0.5 * GRAV * t * t) / t], TARDA = [0.78, 0.74, 0.95, 1.15];
export const manzano = {
  imgs: ['f-manzano', 'y-manzana', 'y-apunta', 'y-lanza', 'y-rie', 'w-pide', 'w-relame', 'w-nariz', 'w-muerde', 'w-otea', 'w-galopa', 'w-anda', 'o-manzana', 'o-mordida', 'o-espanta', 'o-espanta0', 'o-sombrero', 'w-gorro', 'o-diana'], ancho: 2370,
  camara: [1100, 560, 1.5],
  prepara(e) { e.est = { i: -1, lx: 1000, tira: null, vuela: null, caidas: [], n: 0 }; e.son.cama('viento', 0.03);
    e.sor = [conPajaros(e, 420, 200, 260), hojarasca(e, 850, 170, 220), petalos(e, 2130, 1150, 170, [0.95, 0.25, 0.2]), petalos(e, 1850, 1190, 100, [1, 0.98, 0.9]), hojarasca(e, 170, 1200, 190), conPajaros(e, 2020, 760, 110)];
  },
  async guion(e) {
    const s = e.est; e.son.pio(); e.camara(1060, 540, 1.55, 5); await e.di(73); e.marca('viene'); e.son.golpe(); e.camara(1650, 760, 1.3, 1.6); await e.hasta(() => s.lx <= 0); await e.di(74); e.camara(1140, 520, 1.6, 1); await e.di(75); e.camara(1480, 690, 1.12, 1.4); e.arriba(true);
    const g = e.di(76); let t = e.A; const limita = (x, y) => { const dx = x - CUELGA[0], dy = y - CUELGA[1], d = Math.hypot(dx, dy) || 1, k = Math.min(1, 235 / d); return [CUELGA[0] + dx * k, CUELGA[1] + dy * k]; };
    const lanza = (vx, vy, seguro) => { // si va bien encaminada, se endereza un poco para que dé justo en el blanco
      const b = BLANCOS[s.i], [ax, ay] = tiro(b, TARDA[s.i]), casi = seguro || Math.hypot(vx - ax, vy - ay) < 330 + 130 * s.n; s.vuela = casi ? { t: e.A, vx: ax, vy: ay, da: TARDA[s.i], x0: CUELGA[0], y0: CUELGA[1] } : { t: e.A, vx, vy, x0: CUELGA[0], y0: CUELGA[1] }; s.tira = null; s.t0 = e.A; t = e.A; s.n++; e.son.latigazo(); e.son.aire(0.8); };
    e.al = { baja: (x, y) => { if (s.i >= 0 && !s.vuela && s.lista && Math.hypot(x - CUELGA[0], y - CUELGA[1]) < 210) { s.coge = [CUELGA[0] - x, CUELGA[1] - y]; s.tira = limita(x + s.coge[0], y + s.coge[1]); e.son.tiron(); return true; } }, mueve: (x, y) => { if (s.tira && s.coge) s.tira = limita(x + s.coge[0], y + s.coge[1]); },
      sube: () => { if (!s.tira || !s.coge) return; s.coge = null; const dx = CUELGA[0] - s.tira[0], dy = CUELGA[1] - s.tira[1]; if (Math.hypot(dx, dy) < 40) { s.tira = null; return; } lanza(dx * FUERZA, dy * FUERZA); } };
    for (let i = 0; i < 4; i++) {
      s.i = i; s.n = 0; s.lista = true; if (i) e.camara(1480, 690, 1.12, 1.2); t = e.A - (i ? 1 : 0); if (i === 3) { e.camara(1560, 660, 1.06, 1); }
      const [ax, ay] = tiro(BLANCOS[i], TARDA[i]), ideal = [CUELGA[0] - ax / FUERZA, CUELGA[1] - ay / FUERZA], id2 = limita(...ideal);
      await e.hasta(() => { const quieta = !s.tira && !s.vuela; e.mano = quieta && e.A - t > 5 && !e.habla('Narradora') ? [...CUELGA, ...id2] : null; if (quieta && e.A - t > 16) { s.auto = e.A; s.tira = [...CUELGA]; s.coge = null; } if (s.auto) { const k = lim((e.A - s.auto) / 0.7); s.tira = [mez(CUELGA[0], id2[0], k), mez(CUELGA[1], id2[1], k)]; if (k >= 1) { s.auto = 0; lanza(0, 0, true); } }
        if (s.tira && !s.auto && e.A - t > 30) { s.coge = null; lanza(0, 0, true); }
        const v = s.vuela; if (!v) return false; const q = e.A - v.t; if (v.da) return q >= v.da; const x = v.x0 + v.vx * q, y = v.y0 + v.vy * q + 0.5 * GRAV * q * q; if (y > 1180 || x > 2420 || x < -60) { s.vuela = null; if (y > 1180) { s.caidas.push([x, 1180 + Math.random() * 40]); e.son.plop(); e.chispas(x, 1180, 8, { tipo: 2, suma: 0, color: [0.4, 0.55, 0.16], v: 200 }); } s.falla = e.A; e.son.rie(0.7); } return false; });
      s.vuela = null; s.lista = false; e.mano = null; if (!i) await g; const [bx, by] = BLANCOS[i];
      if (i === 0) { e.marca('nariz'); e.son.toc(); e.son.golpe(); e.tiembla(0.6); e.chispas(bx, by, 18, { v: 420 }); e.camara(1760, 780, 1.6, 0.6); await e.di(77); await e.espera(0.9); }
      if (i === 1) { e.marca('boca'); e.son.toc(); e.chispas(bx, by, 14, { v: 320 }); e.camara(1760, 800, 1.6, 0.6); await e.espera(1.1); e.marca('come'); for (let q = 0; q < 3; q++) { e.son.bocado(); await e.espera(0.4); } e.son.hipo(); await e.espera(0.5); }
      if (i === 2) { e.marca('gorro'); e.son.latigazo(); e.son.aleteo(); e.chispas(bx, by, 18, { tipo: 2, suma: 0, color: [0.9, 0.72, 0.28], v: 300 }); e.camara(1930, 720, 1.5, 0.7); await e.espera(1.1); e.son.plop(); e.son.rie(1.3); await e.espera(1); }
      if (i === 3) { e.marca('lejos'); e.son.aire(1); e.arriba(false); e.camara(1900, 780, 1.35, 1); await e.di(78); await e.espera(0.4); }
    }
    e.al = {}; s.i = -1; e.marca('rie'); e.camara(1120, 520, 1.7, 1.4); e.son.rie(1.25); await e.espera(1); e.son.oink(1); await e.espera(1.2);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, vi = e.de('viene'), na = e.de('nariz'), bo = e.de('boca'), co = e.de('come'), go = e.de('gorro'), le = e.de('lejos'), ri = e.de('rie');
    e.pinta('f-manzano', { caja: TODO(2370), j: [[420, 200, 280, 0.012 * S(A), 700, 560], [900, 150, 260, 0.01 * S(A * 1.1 + 1), 850, 500], [1400, 350, 200, 0.012 * S(A * 1.2), 1180, 590], [2140, 1130, 120, 0.03 * S(A * 1.4), 2140, 1300], [1500, 460, 90, 0.02 * S(A * 1.6 + 1), 1380, 520]] });
    // el espantapájaros, plantado en el campo
    { const x = 2205, y = 1075, h = 350, gol = go >= 0 ? Math.exp(-3 * go) * S(go * 16) * 0.12 : 0.012 * S(A * 1.3); e.pinta('sombra', { caja: [x - 60, y - 12, x + 60, y + 12], al: 0.7 }); pon(e, go >= 0 ? 'o-espanta0' : 'o-espanta', x, y, h, { vivo: 0.2, rot: gol }); }
    s.caidas.forEach(([x, y]) => { sombra(e, x, y + 24, 34, 0.5); cosa(e, 'o-manzana', x, y, 52, { rot: x }); });
    // el lobo: llega, pide, se relame; con la nariz roja, con la manzana en la boca, con el sombrero puesto y, al final, detrás de la manzana como un perro
    if (vi >= 0) {
      if (s.lx > 0) { s.lx = Math.max(0, s.lx - 330 * dt); const x = LOBO_X + s.lx; pisa(e, 'pl', s.lx / 90); sombra(e, x, LOBO_Y, 190, 0.7); anda(e, 'w-anda', -s.lx, x, LOBO_Y, 1.03, { ciclo: 430, espejo: true }); }
      else if (le < 1.5) {
        const id = go >= 1.05 ? 'w-gorro' : le >= 0 ? 'w-otea' : na >= 0 && (bo < 0 && na < 3.4) ? 'w-nariz' : bo >= 0 && (co < 1.4) ? 'w-muerde' : na < 0 && s.i < 0 ? 'w-pide' : 'w-relame', gol = na >= 0 && na < 0.6 ? S(na * 22) * 0.12 * (1 - na / 0.6) : bo >= 0 && bo < 0.4 ? S(bo * 20) * 0.08 : 0, ma = co >= 0 && co < 1.3 ? 6 * S(A * 24) : 0, X = LOBO_X + 20;
        sombra(e, X, LOBO_Y, 190, 0.7); pon(e, id, X, LOBO_Y, id === 'w-gorro' ? ALTO_L * 709 / 599 : id === 'w-otea' ? ALTO_L - 10 : id === 'w-muerde' ? ALTO_L - 20 : id === 'w-nariz' ? ALTO_L - 40 : ALTO_L, { quien: 'Lobo', rot: gol, y: -Math.abs(ma) * 0.5, j: [[X + 180, LOBO_Y - 250, 100, 0.12 * S(A * 4), X + 60, LOBO_Y - 180]] });
      } else { const u = (le - 1.5) * 520, k = lim(u / 1500), x = LOBO_X - 60 + u, y = mez(LOBO_Y, 1120, k), z = mez(1.3, 0.95, k); if (x < 2850) { pisa(e, 'pl', u / 90); sombra(e, x, y, 260 * z, 0.6); anda(e, 'w-galopa', u, x, y, z, { ciclo: 900, pies: 0.4 }); } }
    }
    if (go >= 0) { const k = lim(go / 1.05), hx = mez(2205, LOBO_X - 75, su(0, 1, k)), hy = mez(745, 610, k) - 230 * S(k * Math.PI), hu = Math.max(0, le - 1.5); if (hu <= 0) { if (k < 1) cosa(e, 'o-sombrero', hx, hy, mez(190, 250, k), { rot: mez(0, 0.62 - 2 * Math.PI, k) }); } else cosa(e, 'o-sombrero', hx - 60 * hu, Math.min(1190, hy + 520 * hu * hu), 230, { rot: -0.14 - 3 * Math.min(0.9, hu) }); }
    // el Mayor, sentado en la rama; la manzana que se estira
    const [mx, my] = RAMA, ap = !!s.tira, la = s.t0 && A - s.t0 < 0.9, id = ri >= 0 || (na >= 0 && na > 0.4 && !s.lista) ? 'y-rie' : ap ? 'y-apunta' : la ? 'y-lanza' : 'y-manzana', h = 410; pon(e, id, mx, my + h * 0.285, h, { eje: { 'y-manzana': 0.4, 'y-apunta': 0.52, 'y-lanza': 0.46, 'y-rie': 0.44 }[id], quien: 'Mayor', y: ri >= 0 ? -Math.abs(S(A * 9)) * 7 : 0, j: [[mx + 60, my + 90, 60, 0.12 * S(A * 2.4), mx + 30, my + 20]] });
    if (s.lista && !s.vuela && s.i >= 0) {
      const [x, y] = s.tira || [CUELGA[0], CUELGA[1] + 5 * S(A * 3)], b = BLANCOS[s.i], lat = 0.5 + 0.5 * S(A * 5), r = 104 + 18 * lat, [ax, ay] = tiro(b, TARDA[s.i]);
      e.veladura({ osc: 0.2, luces: [[...b, 210, 0.13 + 0.05 * lat, [1, 0.92, 0.5]], [...CUELGA, 170, 0.12, [1, 0.92, 0.6]], [1080, 520, 230, 0.1, [1, 0.95, 0.8]]] }); // aquí es donde hay que dar
      e.pinta('o-diana', { caja: [b[0] - r, b[1] - r, b[0] + r, b[1] + r], px: b[0], py: b[1], rot: A * 0.25, al: 0.95 });
      if (!s.tira) for (let i = 1; i < 9; i++) { const q = i / 9, t = q * TARDA[s.i], on = Math.max(0, 1 - Math.abs((A * 0.8) % 1.25 - q) * 5); e.pinta('o-diana', { caja: [-13, -13, 13, 13].map((v, w) => v * (1 + 0.7 * on) + (w % 2 ? CUELGA[1] + ay * t + 0.5 * GRAV * t * t : CUELGA[0] + ax * t)), al: 0.45 + 0.55 * on }); }
      if (s.tira) { const vx = (CUELGA[0] - x) * FUERZA, vy = (CUELGA[1] - y) * FUERZA; for (let i = 1; i < 12; i++) { const t = i * 0.085, px = CUELGA[0] + vx * t, py = CUELGA[1] + vy * t + 0.5 * GRAV * t * t; cosa(e, 'o-manzana', px, py, 34 - i * 1.6, { al: 0.75 - i * 0.05, bri: 0.25 }); } }
      cosa(e, 'o-manzana', x, y, 96, { rot: s.tira ? Math.atan2(CUELGA[1] - y, CUELGA[0] - x) * 0.4 : 0.05 * S(A * 2.4), bri: 0.06 + 0.06 * S(A * 5) });
    }
    if (s.vuela) { const v = s.vuela, q = A - v.t; cosa(e, 'o-manzana', v.x0 + v.vx * q, v.y0 + v.vy * q + 0.5 * GRAV * q * q, 90, { rot: q * 12 }); }
    if (na >= 0 && na < 0.9) { const q = na; cosa(e, 'o-manzana', BLANCOS[0][0] - 170 * q, BLANCOS[0][1] - 260 * q + 0.5 * 1500 * q * q, 84, { rot: -q * 9 }); }
    if (co >= 0 && co < 1.3 && Math.random() < dt * 26) e.nace({ x: BLANCOS[1][0], y: BLANCOS[1][1] + 20, vx: Math.random() * 240 - 120, vy: -120, g: 900, vida: 0.7, tam: 15, tipo: 0, suma: 0, color: Math.random() < 0.5 ? [0.85, 0.15, 0.1] : [1, 0.96, 0.8] });
    if (le >= 0) { const q = le * 0.55 + 0.9; if (q < 2.4) cosa(e, 'o-manzana', 2130 + 230 * (q - 0.9), 470 - 160 * (q - 0.9) + 330 * (q - 0.9) ** 2, 60 * (1 - (q - 0.9) * 0.55), { rot: q * 9 }); }
    hojas(e, 1); if (Math.random() < dt * 0.25) e.son.pio(1); e.velo = { rayo: [1900, 0, -0.75, 0.2], rayoc: [1, 0.93, 0.65, 0.1] };
  },
};

// ---------------------------------------------------------------- 13. ¿Por dónde entra?
const SITIOS = { ranura: [1184, 688, 165], llave: [1342, 725, 105], ventana: [1905, 560, 300] }, ORDEN = ['ranura', 'llave', 'ventana'], HUECO = [1190, 1052];
export const entra = {
  imgs: ['f-puerta', 'q-marco', 'q-tapa', 'q-ojillo', 'q-hocico', 'q-dedos', 'q-larga', 'q-cola', 'pe-tiembla', 'me-tiembla', 'ma-tiembla', 'pe-tira', 'me-tira', 'ma-sopla', 'me-otea', 'pe-otea', 'pe-b3', 'me-b3', 'ma-otea', 'ma-b3', 'w-anda', 'w-oye'], ancho: 2370,
  camara: [1250, 700, 1.1],
  prepara(e) { e.est = { k: -1, sx: -500, lar: 0, est: 0 }; e.son.cama('viento', 0.1); 
    e.sor = [tilin(e, 300, 700, 130, [659, 784, 880]), hojarasca(e, 430, 230, 150, [0.45, 0.5, 0.25]), [200, 440, 130, () => { e.son.crepita(); e.chispas(200, 440, 14, { color: [1, 0.75, 0.3], tipo: 0, suma: 1, v: 200, g: -160 }); }], [730, 600, 110, () => { e.son.hojas(); e.marca('abrigo'); }]];
  },
  async guion(e) {
    const s = e.est; e.marca('ronda'); await e.di(86); await e.hasta(() => s.sx > 1900); e.camara(620, 860, 1.6, 1.1); await e.di(87); e.camara(1500, 680, 1.12, 1.4); await e.di(88);
    for (let i = 0; i < 3; i++) {
      const q = ORDEN[i], [x, y, r] = SITIOS[q]; s.k = i; s.suena = -9; let t = e.A, dio = false; e.marca('busca');
      e.al = { baja: (a, b) => { if (Math.hypot(a - x, b - y) < r) { dio = true; return true; } if (ORDEN.some((o) => Math.hypot(a - SITIOS[o][0], b - SITIOS[o][1]) < SITIOS[o][2])) { e.son.toc(); return true; } } };
      await e.hasta(() => { if (e.A - s.suena > 1.5) { s.suena = e.A; if (i === 0) { e.son.clonc(); setTimeout(() => e.son.clonc(), 180); } else if (i === 1) { e.son.tictac(); e.son.huele(); } else { e.son.chirria(); setTimeout(() => e.son.huele(), 400); } } e.mano = e.A - t > 6 ? [x, y] : null; if (e.A - t > 14) dio = true; return dio; }); e.al = {}; e.mano = null; s.suena = -9;
      if (i === 0) { e.camara(x, y, 2.7, 0.8); await e.espera(0.4); e.marca('dedos'); e.son.cruje(); await e.espera(1.3); e.marca('clac'); e.son.clonc(); e.son.golpe(); e.tiembla(0.5); e.chispas(x, y, 14); await e.di(89); e.marca('nodedos'); await e.espera(0.4); }
      if (i === 1) { e.camara(x + 60, y, 2.7, 0.8); await e.espera(0.3); e.marca('ojo'); e.son.brillo(); await e.espera(1.5); e.marca('sopla'); e.camara(x + 150, y + 90, 1.7, 0.6); await e.espera(0.3); e.son.aire(1); for (let j = 0; j < 40; j++) e.nace({ x: 1405 + Math.random() * 20, y: 735 + Math.random() * 26 - 13, vx: -260 - Math.random() * 260, vy: Math.random() * 130 - 65, vida: 0.5 + Math.random() * 0.5, tam: 26, crece: 1.6, tipo: 0, suma: 0, color: [0.72, 0.68, 0.6], fuerza: 0.5 }); await e.espera(0.5); e.marca('noojo'); await e.espera(0.4); e.son.achis(); e.tiembla(0.9); await e.espera(1.2); }
      if (i === 2) { e.camara(x, y + 20, 1.75, 0.8); await e.espera(0.3); e.marca('morro'); e.son.golpe(); e.tiembla(0.3); await e.espera(1.7); e.marca('toc'); e.son.toc(); e.son.toc(); e.tiembla(0.5); e.chispas(x, y + 40, 18); e.son.oink(0.6); await e.espera(0.9); }
      e.camara(1500, 680, 1.12, 1.2);
    }
    s.k = -1; e.marca('cola'); e.son.hojas(); e.camara(900, 930, 1.35, 1.4); const f = e.di(90); let t = e.A, coge = null; const L = 620; // cuánto se puede estirar
    e.al = { baja: (x, y) => { if (s.suelta) return false; const p = punta(s); if (Math.hypot(x - p[0], y - p[1]) < 220 || (x < HUECO[0] && Math.abs(y - p[1]) < 170)) { coge = x + s.lar; e.son.tiron(); return true; } }, mueve: (x) => { if (coge === null) return; const l = Math.max(0, Math.min(L, coge - x)); if (l > s.lar + 60) { e.son.cruje(); } if (l > s.lar) t = e.A; s.lar = Math.max(s.lar, l); }, sube: () => { coge = null; if (s.lar > L * 0.55) s.suelta = e.A; } };
    await e.hasta(() => { const p = punta(s); e.mano = coge === null && !s.suelta && e.A - t > 4.5 && !e.habla('Narradora') ? [p[0], p[1], p[0] - 420, p[1] + 60] : null; if (!s.suelta && e.A - t > 14) { coge = null; s.lar = Math.min(L, s.lar + 380 * e.dt); if (s.lar >= L) s.suelta = e.A; } if (coge !== null && s.lar >= L && e.A - t > 6) s.suelta = e.A; return !!s.suelta; });
    e.al = {}; e.mano = null; coge = null; await f; e.son.latigazo(); await e.espera(0.16); e.son.golpe(); e.son.golpe(); e.tiembla(1.4); e.marca('zas'); e.chispas(1190, 1000, 26, { v: 500 }); e.camara(1200, 720, 1.15, 0.6); await e.di(91); await e.espera(0.5);
    e.marca('sube'); e.camara(1880, 560, 1.6, 1.2); await e.di(38); e.marca('tejado'); for (let i = 0; i < 5; i++) setTimeout(() => { e.son.clonc(); e.tiembla(0.18); }, i * 260); e.camara(1250, 560, 1.25, 1.2); await e.espera(1.7);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, su1 = (m, a = 0, b = 0.25) => e.k(m, a, b), ve = e.de('zas'), sube = e.de('sube'), tab = A - (s.suena ?? -9), tem = tab < 0.7 ? S(tab * 50) * (1 - tab / 0.7) : 0, f = 0.9 + 0.1 * S(A * 9) * S(A * 5.3), te = e.de('tejado'), ab = e.de('abrigo');
    e.pinta('f-puerta', { caja: TODO(2370), j: [[740, 700, 90, ab >= 0 ? 0.12 * S(ab * 8) * Math.exp(-2 * ab) : 0.008 * S(A), 725, 440], ...(ve >= 0 && ve < 0.8 ? [[1190, 650, 330, 0, 0, 0, 0, 10 * S(ve * 40) * (1 - ve / 0.8)]] : [])] });
    // por la ventana pasa su sombra
    const noche = (id, x, y, h, o) => { const [, , w, a] = medida(e, id), W = h * w / a; e.pinta(id, { caja: [x - W / 2, y - h, x + W / 2, y], px: x, py: y, bri: -0.86, ...o }); };
    if (e.de('ronda') >= 0 && s.sx < 2500) { s.sx += dt * (s.sx < 1300 ? 900 : 230); if (s.sx > 1300) { pisa(e, 'pn', s.sx / 40); const u = s.sx; if (u > 1500 && u < 2300) { postura(e, 'w-anda', Math.floor(u / 55) % 6, u, 960, 1.05, { bri: -0.86 }); } } }
    if (s.k === 2 && e.de('morro') < 0) { const k = su(0, 0.4, e.de('busca')); noche('w-oye', 1905 + 30 * S(A * 1.6), 1050 - 120 * k, 640, { al: k }); }
    const mo = su1('morro', 0, 0.2) * (1 - su1('toc', 0.1, 0.35)); if (mo > 0) { const h = 640 * (0.86 + 0.14 * mo), x = 1912, y = 452 + 330 * (1 - mo); e.pinta('q-hocico', { caja: [x - h / 2, y - h / 2, x + h / 2, y + h / 2], px: x, py: y + 120, esc: 1 + 0.015 * S(A * 4), j: [[x, y + 40, 60, 0, 0, 0, 0, 0, 1.08 + 0.04 * S(A * 4)], [x, y + 170, 70, 0, 0, 0, 0, 7 * S(A * 7)]] }); if (Math.random() < dt * 5) e.nace({ x: x + (Math.random() < 0.5 ? -50 : 50), y: y + 20, vida: 1, tam: 60, crece: 1.2, tipo: 0, suma: 0, color: [0.9, 0.95, 1], fuerza: 0.4 }); }
    if (sube >= 0 && te < 0.9) noche('w-oye', 1905, 1010 - 420 * su(0.1, 1, Math.max(0, te)), 640, { al: su(0, 0.3, sube), rot: 0.02 * S(A * 3) });
    if ((s.sx > 1400 && s.sx < 2500) || s.k === 2 || sube >= 0) tapaVentana(e); if ((s.sx > 1500 && s.sx < 2300) || s.k === 2 || sube >= 0) e.pinta('q-marco', { x: s.k === 2 && e.de('morro') < 0 ? 1.6 * tem : 0 });
    // la ranura: golpea, asoman los dedos y ¡clac!
    { const de = su1('dedos', 0, 0.4), cl = e.de('clac'), no = su1('nodedos', 0, 0.2);
      if (s.k === 0 && de <= 0) e.pinta('q-tapa', { px: 1184, py: 668, alto: 1 - 0.35 * Math.abs(tem), y: -4 * Math.abs(tem) });
      else if (de > 0 && no < 1) {
        const r = cl >= 0 ? 1 : 0, ab = cl < 0 ? 0.42 : mez(0.42, 0.62, su(0, 0.07, cl)), sale = de * (1 - no), Y = 673 - 74 * (1 - sale), x0 = 1184 + (r ? 4 * S(A * 60) : 0), dedo = (i) => 0.16 * S(A * 7 + i) * (1 - r);
        e.pinta('sombra', { caja: [1128, 690, 1240, 770], al: 0.55 * sale }); for (let i = 0; i < 3; i++) e.pinta('negro', { caja: [1131, 673, 1237, 701] });
        cosa(e, 'q-dedos', x0, Y + 41, 98, { j: [[1156, 725, 20, dedo(0), 1156, 695], [1184, 730, 20, dedo(1), 1184, 695], [1212, 725, 20, dedo(2), 1212, 695]] });
        e.pinta('f-puerta', { caja: [1120, 600, 1250, 670], trozo: [1120 / 2370, 600 / 1333, 1250 / 2370, 670 / 1333] }); e.pinta('sombra', { caja: [1126, 668, 1242, 668 + 50 * ab + 16], al: 0.9 });
        e.pinta('q-tapa', { px: 1184, py: 668, alto: ab, bri: 0.05 });
      } }
    // el ojo de la cerradura
    { const o = su1('ojo', 0, 0.3) * (1 - su1('noojo', 0, 0.12)); if (s.k === 1 && o <= 0 && e.de('ojo') < 0) { cosa(e, 'q-ojillo', 1343 + 1.4 * tem, 728, 44, { bri: -0.8 }); } if (o > 0) { const par = A % 2.1 < 0.12 ? 0.2 : 1; cosa(e, 'q-ojillo', 1343, 728, 48, { al: o, j: [[1343 + 5 * S(A * 1.7), 724, 14, 0, 0, 0, 3 * S(A * 1.7), 0, par]] }); } }
    // los tres hermanos
    const t = 2.5 * S(A * 34), so = e.de('sopla') >= 0 && e.de('sopla') < 2.2, co = e.de('cola') >= 0 && ve < 0, ale = ve >= 0.3 && sube < 0, y0 = 1215;
    if (!co) { sombra(e, 420, y0, 120, 0.6); pon(e, ale ? 'pe-b3' : s.k >= 0 ? 'pe-otea' : 'pe-tiembla', 420 + (s.k < 0 && !ale ? t : 0), y0 - (ale ? Math.abs(S(A * 7)) * 26 : 0), 370, {}); sombra(e, 690, y0 + 20, 130, 0.6); pon(e, ale ? 'me-b3' : s.k >= 0 || e.habla('Mediano') ? 'me-otea' : 'me-tiembla', 690 + (s.k < 0 && !ale ? -t : 0), y0 + 20 - (ale ? Math.abs(S(A * 7 + 1)) * 26 : 0), 410, { quien: 'Mediano' }); }
    { const x = so ? 1530 : 1600, h = so ? 560 : 480; sombra(e, x, 1240, 150, 0.6); pon(e, so ? 'ma-sopla' : ale ? 'ma-b3' : s.k >= 0 || co ? 'ma-otea' : 'ma-tiembla', x + (s.k < 0 && !co && !ale ? t : 0), 1240, h, { espejo: true, quien: 'Mayor' }); }
    // la cola: se estira como una goma, y ¡zas!
    if (co) { const k = su1('cola', 0, 0.5); if (s.suelta) s.lar = Math.max(-60, s.lar - 5200 * dt); const [px, py] = punta(s), lar = Math.max(0, s.lar), an = Math.atan2(py - HUECO[1], px - HUECO[0]), d = Math.hypot(px - HUECO[0], py - HUECO[1]) * k, gor = 150 * (1 - 0.42 * lim(lar / 620)), id = lar > 90 ? 'q-larga' : 'q-cola'; sombra(e, (px + HUECO[0]) / 2, (py + HUECO[1]) / 2 + 30, d * 0.45, 0.5); e.pinta(id, { caja: [HUECO[0], HUECO[1] - gor / 2, HUECO[0] + d, HUECO[1] + gor / 2], px: HUECO[0], py: HUECO[1], rot: an, j: lar > 90 ? [[HUECO[0] + d / 2, HUECO[1], d * 0.3, 0, 0, 0, 0, 3 * S(A * 50)]] : [[HUECO[0] + d * 0.8, HUECO[1], 110, 0.3 * S(A * 4), HUECO[0] + d * 0.4, HUECO[1]]] }); e.pinta('f-puerta', { caja: [960, 960, 1420, 1050], trozo: [960 / 2370, 960 / 1333, 1420 / 2370, 1050 / 1333] });
      const ti = lar > 20 && !s.suelta; [['me-tira', 90, 120, 470], ['pe-tira', -170, 146, 420]].forEach(([id2, dx, dy, h], i) => { const x = Math.max(150 + (1 - i) * 200, px + dx - 205), y = py + dy + 90; sombra(e, x, y, 130, 0.6); pon(e, id2, x, y, h, { rot: ti ? -0.06 + 0.02 * S(A * 18 + i) : 0, x: s.suelta ? -40 : 0 }); }); }
    if (te >= 0 && Math.random() < dt * 20) e.nace({ x: 500 + Math.random() * 1500, y: 130, vy: 40, g: 260, vida: 1.6, tam: 14, tipo: 0, suma: 0, color: [0.8, 0.72, 0.6], fuerza: 0.7 });
    e.velo = { osc: 0.42, luces: [[200, 440, 420, 0.2 * f, [1, 0.62, 0.25]], [1900, 480, 330, 0.12, [0.45, 0.6, 1]], ...(s.k >= 0 && tab < 0.7 && e.de('busca') < e.A ? [[...SITIOS[ORDEN[s.k]].slice(0, 2), 110, 0.2 * (1 - tab / 0.7), [1, 0.85, 0.5]]] : [])] };
  },
};
/** Vuelve a pintar la pared de alrededor de la ventana, para que lo que hay fuera solo se vea por los cristales. */
function tapaVentana(e) { for (const [a, b, c, d] of [[1240, 0, 1692, 1333], [2138, 0, 2370, 1333], [1692, 0, 2138, 272], [1692, 768, 2138, 1333]]) e.pinta('f-puerta', { caja: [a, b, c, d], trozo: [a / 2370, b / 1333, c / 2370, d / 1333] }); }
/** La punta de la cola: por debajo de la puerta, hacia la izquierda. */
function punta(s) { return [HUECO[0] - 250 - s.lar * 0.95, HUECO[1] + 46 - Math.min(26, s.lar * 0.2)]; }
