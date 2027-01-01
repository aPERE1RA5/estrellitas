// Escenas de El gato con botas. Las posiciones son las de la lámina (2000 x 1333). Un doblez es [x, y, radio, giro, ejeX, ejeY, dx, dy, escala].
import { su, mez, lim } from './motor.js';
import { TODO, n, sombra, cosa, reparte, enSuelo, vuelan, sueltos, hojas, polvo, pisa, pulsa, gracia, salto, vuelaPajaro, fogata, petalos, tilin, hojarasca, medida, anda } from './figuras.js';
import { tejados, revuelto, raton, pon, soga, colgante, transforma } from './gato-largo.js';
import { torre } from './gato-torre.js';
import { horno, pintaPan, preparaPan, FORMAS_PAN } from './gato-horno.js';
import { camino, conduce, estado, IMGS, sueltaSuelo } from './gato-camino.js';
import { F, fig, pie, cambia, caja, pajaros, gatito } from './gato-figuras.js';
const S = Math.sin;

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
    await pulsa(e, 2, PAN, (k) => { s.roto = k; s.tr = e.A; e.son.chasca(); e.son.raja(); e.chispas(px, py, 12 * k, { v: 230, tipo: 0, suma: 0, color: [0.86, 0.62, 0.32], tam: 16 }); }, { radio: 240, pausa: 0.5 });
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
  imgs: ['2-fondo', '2-gatoD', '2-pieI', '2-pieD', '2-botaI', '2-botaD', '2-capa', '2-sombrero', '2-gatoC', '2-gatoS', '2-reflejo', '2-juanA', '2-juanC', 'r-pA', 'r-pB', 'r-volte', 'r-harina', 'r-listo'],
  camara: [1040, 760, 1.5],
  prepara(e) {
    e.est = { ropa: enSuelo(ROPA) }; e.son.cama('viento', 0.02);
    e.sor = [gatito(e, 1010, 640, 180), gracia(e, 1600, 460, 200, 'juan', () => e.son.brinca()), [520, 660, 220, () => { e.son.aire(); e.chispas(560, 640, 18, { v: 160, tipo: 0, suma: 0, color: [1, 0.98, 0.92], tam: 40, g: 60 }); }], [1330, 600, 130, () => { e.son.brillo(); e.chispas(1330, 560, 12); }], [260, 900, 150, () => { e.son.golpe(); e.chispas(260, 860, 14, { v: 120, tipo: 0, suma: 0, color: [1, 0.98, 0.92], tam: 50, g: 40 }); }]];
  },
  async guion(e) {
    const s = e.est, sitio = (c) => { const q = caja(e, c.id); return [q.x, q.y]; }; e.camara(1030, 680, 1.7, 5); await e.di(6); e.arriba(true); e.marca('ropa'); e.camara(900, 700, 1.02, 1.4); const f = e.di(7);
    for (const c of s.ropa) await reparte(e, [c], { a: sitio, cerca: 260, radio: 150 }); await f; e.arriba(false); // primero las botas, luego la capa y después el sombrero
    e.marca('listo'); e.son.brillo(); e.chispas(1010, 700, 34, { v: 520 }); e.camara(1130, 680, 1.5, 1.4); await e.espera(0.8); await e.di(8);
    // las botas echan a andar solas: del primer tirón, la capa y el sombrero salen volando
    s.pa = 0; s.x = 1000; s.mx = 1000; s.tp = e.A; e.marca('locas'); e.son.aire(); e.son.resbala(); e.tiembla(0.4); e.camara(1030, 770, 1.2, 0.8); await e.di(63); let t = e.A, h = e.di(64), ayuda = 12; const BOTA = () => [s.x + (s.pa % 2 ? -1 : 1) * 325, 1000];
    const da = () => { s.pa++; s.tp = e.A; t = e.A; s.mx = 1000 + (s.pa % 2 ? 60 : -60) + 30 * S(s.pa * 2.1); e.son.golpe(); e.son.toc(); e.tiembla(0.2); e.chispas(s.x + (s.pa % 2 ? 90 : -90), 1200, 8, { v: 200, tipo: 0, suma: 0, color: [0.9, 0.85, 0.75], tam: 28 }); };
    const anda_ = async (n_) => { const a = s.pa; t = e.A; e.al = { baja: (x, y) => { const [bx, by] = BOTA(); if (Math.hypot(x - bx, y - by) < 190 && e.A - s.tp > 0.32) { da(); return true; } } }; await e.hasta(() => { const q = e.A - t; e.mano = q > 4 && !e.habla('Narradora') ? BOTA() : null; if (q > ayuda) { da(); ayuda = 3.2; } return s.pa >= a + n_; }); e.al = {}; e.mano = null; };
    await anda_(4); await h; await e.espera(0.4); e.marca('vuelco'); e.son.resbala(); h = e.di(65); await e.espera(0.75); e.marca('harina'); e.son.golpe(); e.tiembla(1); e.camara(640, 800, 1.35, 0.9);
    for (let i = 0; i < 60; i++) { const a = Math.random() * 6.283, v = Math.random(); e.nace({ x: 430, y: 1000, vx: S(a) * 520 * v, vy: Math.cos(a) * 340 * v - 160, g: 160, vida: 1.6 + Math.random(), tam: 110, crece: 1.6, tipo: 0, suma: 0, color: [1, 0.99, 0.95], fuerza: 0.7 }); } await h; await e.espera(0.5);
    e.marca('achis'); e.son.achis(); await e.espera(0.42); e.chispas(560, 950, 40, { v: 480, tipo: 0, suma: 0, color: [1, 0.99, 0.95], tam: 60, g: 100 }); await e.espera(0.7); e.marca('otra'); s.x = 620; s.mx = 1000; e.son.brinca(); e.camara(1020, 770, 1.15, 1.2); await e.espera(0.7); await anda_(4);
    e.marca('ya'); e.son.brillo(); e.camara(1010, 640, 1.1, 0.8); h = e.di(66); await e.espera(0.9); e.marca('salta'); e.son.brinca(); e.son.aire(); await e.espera(1.15); e.marca('puesto'); e.son.golpe(); e.son.brillo(); e.tiembla(0.4); e.chispas(1010, 800, 34, { v: 560 }); await h; e.camara(1240, 700, 1.25, 2); await e.di(9); await e.espera(0.8);
  },
  dibuja(e) {
    const { A } = e, s = e.est, li = e.k('listo', 0, 0.3), [bi, bd, ca, so] = s.ropa, puesta = (c) => c.en === 'dentro', kc = puesta(ca) ? su(0, 0.3, A - ca.t) : 0, ks = puesta(so) ? su(0.05, 0.35, A - so.t) : 0;
    e.pinta('2-fondo', { caja: TODO }); e.pinta('2-reflejo', { al: e.de('locas') >= 0 && e.de('puesto') < 0 ? 0 : ks, rot: 0.01 * S(A * 1.6), px: 1338, py: 840 }); const y = salto(e, 'gato') + -Math.abs(S(A * 5)) * 16 * li * (A % 5 < 2.4 ? 1 : 0.2), giro = 0.02 * S(A * 2.4) * li;
    if (e.de('locas') < 0 || e.de('puesto') >= 0) pie(e, '2-gatoD', 190); if (kc < 1) { const al = 1 - su(0.5, 1, kc); if (!puesta(bi)) e.pinta('2-pieI', { y, al }); if (!puesta(bd)) e.pinta('2-pieD', { y, al }); fig(e, '2-gatoD', 'Gato', { y, al, alto: 1 }); if (puesta(bi)) e.pinta('2-botaI', { y, al }); if (puesta(bd)) e.pinta('2-botaD', { y, al }); }
    const loco = e.de('locas') >= 0 && e.de('puesto') < 0; if (loco) descontrol(e, s); else if (kc > 0) cambia(e, '2-gatoC', '2-gatoS', 'Gato', ks, { y, rot: giro, al: su(0, 0.5, kc) }); if (puesta(so) && ks < 0.6) e.pinta('2-sombrero', { y });
    pie(e, '2-juanA', 170); cambia(e, '2-juanA', '2-juanC', 'Juan', li, { y: salto(e, 'juan') });
    vuelan(e, s.ropa, (c) => { const q = caja(e, c.id); e.son.plop(); e.chispas(q.x, q.y, 16); }, 200); sueltos(e, s.ropa, 'ropa', (c) => caja(e, c.id).w / c.w);
    polvo(e, [1, 0.9, 0.6], 4); e.velo = { osc: 0.12, rayo: [380, 380, 0.2, 1.0], rayoc: [1, 0.86, 0.5, 0.22] };
  },
};

/** El gato que no manda en sus botas. Su capa y su sombrero esperan en el suelo hasta que da el gran salto. */
function descontrol(e, s) {
  const { A, dt } = e, lo = e.de('locas'), vu = e.de('vuelco'), ot = e.de('otra'), ya = e.de('ya'), sa = e.de('salta'), v = su(0, 0.9, lo), r = su(0.1, 0.75, sa); s.x += Math.sign(s.mx - s.x) * Math.min(Math.abs(s.mx - s.x), 420 * dt);
  const ropa = (id, x0, y0, x1, y1, w, g) => { const k = r > 0 ? 1 - r : v, x = mez(x0, x1, k), y = mez(y0, y1, k) - 260 * S(k * Math.PI); if (k >= 1) sombra(e, x1, y1 + w * 0.3, w * 0.45, 0.5); cosa(e, id, x, y, mez(w * 1.25, w, k), { rot: g * S(k * Math.PI) + (k < 1 ? 0 : 0.06) }); }; // salen volando, y al final vuelven solas a su sitio
  ropa('2-capa', 980, sa >= 0 ? 560 : 850, 1370, 1130, 280, 2.4); const caido = vu >= 0 && ot < 0;
  if (caido) { const k = lim(vu / 0.75), ac = e.de('achis'), ec = ac < 0 ? 0 : ac < 0.4 ? -0.12 * su(0, 0.4, ac) : 0.16 * Math.exp(-5 * (ac - 0.4)); if (k < 1) pon(e, 'r-volte', mez(s.x, 440, k), 1200 - 300 * S(k * Math.PI), 690, { rot: -4 * k, vivo: 0 }); else { sombra(e, 440, 1200, 220, 0.7); pon(e, 'r-harina', 440, 1205, 600, { quien: 'Gato', rot: ec, alto: 1 + ec * 0.4 }); if (Math.random() < dt * 6) e.nace({ x: 380 + Math.random() * 160, y: 760, vy: 40, vida: 1.5, tam: 26, tipo: 0, suma: 0, color: [1, 1, 0.96], fuerza: 0.6 }); } }
  else if (ya >= 0) { const y = sa >= 0 ? -520 * S(su(0, 1.15, sa) * Math.PI) : 0; sombra(e, s.x, 1205, 190, 0.7); if (sa >= 0) pon(e, 'r-pA', s.x + (1000 - s.x) * su(0, 1, sa), 1205 + y, 715, { rot: S(sa * 6) * 0.1, vivo: 0 }); else pon(e, 'r-listo', s.x, 1205, 720, { quien: 'Gato' }); }
  else { const q = A - s.tp, pl = q < 0.3 ? S(q / 0.3 * Math.PI) : 0, ti = 0.05 * S(A * 9), y = -Math.abs(S(A * 8)) * 26 * (1 - pl); sombra(e, s.x, 1205, 200, 0.7); pon(e, s.pa % 2 ? 'r-pB' : 'r-pA', s.x, 1205 + y, 715, { eje: s.pa % 2 ? 0.64 : 0.36, x: (s.pa % 2 ? 1 : -1) * -10, rot: ti, alto: 1 - 0.07 * pl, quien: 'Gato', vivo: 1.6 }); const t_ = Math.floor(A * 2.5); if (t_ !== s.to) { s.to = t_; e.son.toc(); } }
  ropa('2-sombrero', 1000, sa >= 0 ? 420 : 575, 820, 1190, 280, -5);
}

// ---------------------------------------------------------------- 3. Los conejos
const MADRIGUERAS = [[190, 660], [640, 515], [1245, 540], [1545, 640], [1810, 650], [1620, 385]], BOCA_SACO = [1140, 1010];
const GAZAPOS = [['negro', 1], ['gris', 0], ['canela', 1], ['manchas', 2], ['blanco', 0], ['marron', 0]]; // de atrás adelante, y la madriguera de cada uno
export const conejos = {
  imgs: ['3-fondo', '3-gatoA', '3-gatoC', '3-saco', ...GAZAPOS.map(([c]) => `3-${c}`), 'o-zanahoria', '2-gatoC', '2-sombrero', 'c-ladron'],
  camara: [1000, 666, 1],
  prepara(e) {
    const s = e.est = { lad: null, za: enSuelo([[330, 1080], [540, 1170], [770, 1200], [1010, 1195]].map(([x, y], i) => ({ id: 'o-zanahoria', x, y, w: 180, bajo: 0.2, rot: 0.5 + 0.2 * (i % 2) }))), oj: null }; e.son.cama('viento', 0.03);
    e.sor = [gatito(e, 1490, 640, 180), ...MADRIGUERAS.filter((m, i) => i !== 3).map(([x, y]) => [x, y, 85, () => { s.oj = [x, y, e.A]; e.son.brinca(); }]), [1000, 200, 300, () => vuelaPajaro(e, 1000, 260)], ...GAZAPOS.map(([c]) => { const q = caja(e, `3-${c}`); return [q.x, q.y, 105, () => { if (e.de('sale') < 5 || e.de('entran') >= 0) return; e.marca(`g-${c}`); e.son.brinca(); }]; })];
  },
  async guion(e) {
    const s = e.est; e.camara(1200, 720, 1.25, 5); await e.di(10); e.arriba(true); e.marca('zana'); e.camara(900, 760, 1.05, 1.5); const f = e.di(11); await reparte(e, s.za, { a: () => BOCA_SACO, cerca: 260 }); await f; e.arriba(false);
    e.marca('sale'); e.camara(760, 720, 1.2, 1.6); for (let i = 0; i < 6; i++) { const t = e.A + 0.2 + i * 0.75; s[`p${i}`] = t; } const g = e.di(12); await e.espera(5.4); await g;
    e.marca('robo'); e.son.brinca(); e.son.aire(0.6); e.camara(1250, 780, 1.25, 1); await e.espera(0.9); await e.di(67); e.camara(900, 640, 1.1, 1.4); let t = e.A, ag = 0, cogido = false; const h2 = e.di(68), HU = [1, 2, 0]; s.lad = { m: HU[0], t: e.A, va: 0 }; e.son.plop();
    const toca = () => { t = e.A; if (ag < 2) { ag++; s.lad.va = e.A; e.son.rie(1.6); const n_ = HU[ag]; setTimeout(() => { if (e.est === s) { s.lad = { m: n_, t: e.A, va: 0 }; e.son.plop(); t = e.A; } }, 900); } else cogido = true; }; // dos veces se esconde y asoma por otra madriguera; a la tercera, se deja
    e.al = { baja: (x, y) => { const l = s.lad, [a, b] = MADRIGUERAS[l.m]; if (!l.va && e.A - l.t > 0.3 && Math.hypot(x - a, y - b + 80) < 190) { toca(); return true; } } }; await e.hasta(() => { const l = s.lad, [a, b] = MADRIGUERAS[l.m], q = e.A - t; e.mano = !l.va && q > 5 && !e.habla('Narradora') ? [a, b - 90] : null; if (!l.va && q > (ag ? 7 : 13)) toca(); return cogido; }); e.al = {}; e.mano = null;
    s.lad.va = e.A; e.marca('vuelve'); e.son.brillo(); e.son.rie(1.6); e.camara(1250, 740, 1.3, 1.2); await h2; await e.espera(0.9); e.son.plop(); await e.di(13);
    e.marca('entran'); e.camara(980, 800, 1.2, 1.4); const h = e.di(14); await e.espera(4.4); await h; e.son.brillo(); e.marca('anda'); e.camara(1240, 740, 1.15, 3); await e.espera(3.6);
  },
  dibuja(e) {
    const { A } = e, s = e.est, an = e.k('anda', 0, 0.35), ta = Math.max(0, e.de('anda') - 0.5);
    e.pinta('3-fondo', { caja: TODO }); if (an < 1) { sombra(e, 960, 1120, 330, 0.7); e.pinta('3-saco', { al: 1 - su(0.5, 1, an), px: 980, py: 1140, alto: 1 + 0.012 * S(A * 9) * (e.de('entran') > 0 && an <= 0 ? 1 : 0) }); }
    GAZAPOS.forEach(([c, m], i) => {
      const t = e.de('sale') < 0 ? -1 : A - s[`p${i}`]; if (t < 0) return; if (c === 'blanco' && e.de('robo') >= 0 && e.de('vuelve') < 1) return; const id = `3-${c}`, q = caja(e, id), b = e.cajas[id][3], [mx, my] = MADRIGUERAS[m], k = su(0, 1.1, t), te = e.de('entran') < 0 ? -1 : e.de('entran') - 0.3 - (5 - i) * 0.6, v = su(0, 0.6, te); if (te > 0.6) return;
      if (Math.floor(t / 0.36) !== s[id] && t < 1.1) { s[id] = Math.floor(t / 0.36); e.son.brinca(); } if (te > 0 && !s[`e${i}`]) { s[`e${i}`] = 1; e.son.brinca(); setTimeout(() => e.son.plop(), 480); }
      const x = mez(mez(mx, q.x, k), BOCA_SACO[0], v), y = mez(mez(my + 40, b, k), BOCA_SACO[1] + 40, v) - Math.abs(S(k * Math.PI * 3)) * 70 * (k < 1 ? 1 : 0) - 190 * S(v * Math.PI) + salto(e, c, 50); sombra(e, mez(mx, q.x, k), mez(my + 40, b, k) - 4, 90 * k, 0.6 * (1 - v));
      e.pinta(id, { px: q.x, py: b, x: x - q.x, y: y - b, esc: mez(mez(0.3, 1, k), 0.5, v), al: su(0, 0.12, t) * (1 - su(0.8, 1, v)), rot: 0.06 * S(A * 2 + i) * (k < 1 ? 1 : 0.25) + 0.5 * v, alto: 1 + 0.012 * S(A * 3 + i) });
    });
    const x = 330 * ta, g = A * 7, m = ta > 0 ? 1 : 0; if (m) pisa(e, 'p', g); const rb = e.de('robo'), vv = e.de('vuelve'), sin = rb >= 0 && vv < 0.75; robo(e, s, rb, vv); if (sin) { sombra(e, 1545, 1110, 190, 0.7); pon(e, '2-gatoC', 1545, 1115 + salto(e, 'gato'), 600, { espejo: true, quien: 'Gato', b: [0.64, 0.25, 0.03] }); }
    if (an < 1 && !sin) { pie(e, '3-gatoA', 200, 0.7 * (1 - an)); fig(e, '3-gatoA', 'Gato', { al: 1 - su(0.5, 1, an), y: salto(e, 'gato') }); }
    if (an > 0) { pie(e, '3-gatoC', 210, 0.7 * an, 330 + x); fig(e, '3-gatoC', null, { al: su(0, 0.5, an), x: 330 + x, y: -Math.abs(S(g)) * 18 * m, rot: 0.03 * S(g) * m }); }
    vuelan(e, s.za, () => { e.son.plop(); e.chispas(...BOCA_SACO, 12); }, 200); sueltos(e, s.za, 'zana', () => 0.7); pajaros(e); hojas(e); polvo(e);
    const o = s.oj, to = o ? A - o[2] : 9; e.velo = { rayo: [1000, -200, -0.5, 0.5], rayoc: [1, 0.95, 0.6, 0.16], ojos: o ? [o[0], o[1] + 8, 9, su(0, 0.2, to) * (1 - su(1.3, 1.6, to)) * (to % 0.7 < 0.1 && to > 0.3 ? 0 : 1)] : undefined };
  },
};

/** El conejo blanco, con el sombrero del gato: se lo lleva a saltos, asoma por una madriguera y, cuando lo pillan, lo devuelve volando. */
function robo(e, s, rb, vv) {
  if (rb < 0) return; const { A } = e, [hx, hy] = MADRIGUERAS[1];
  if (rb < 1.5) { const k = lim(rb / 1.4), x = mez(1330, hx, k), y = mez(1130, hy + 30, k), w = mez(300, 110, k), q = Math.floor(k * 5); if (q !== s.sq) { s.sq = q; e.son.brinca(); } sombra(e, x, y, w * 0.35, 0.6); pon(e, 'c-ladron', x, y - Math.abs(S(k * Math.PI * 5)) * 90 * (1 - k * 0.6), w * 0.95, { rot: -0.08, vivo: 0, al: 1 - su(0.93, 1, k) }); }
  if (s.lad && vv < 0.4) { const l = s.lad, [x, y] = MADRIGUERAS[l.m], k = su(0, 0.35, A - l.t) * (l.va ? 1 - su(0, 0.3, A - l.va) : 1) * (0.86 + 0.06 * S(A * 3)), w = 250, h = 238; if (k > 0.02) e.pinta('c-ladron', { caja: [x - w / 2, y + 40 - h * k, x + w / 2, y + 40], trozo: [0, 0, 1, k], px: x, py: y + 40, rot: 0.04 * S(A * 4) }); }
  if (vv >= 0 && vv < 0.8) { const [x, y] = MADRIGUERAS[s.lad.m], k = lim(vv / 0.75); cosa(e, '2-sombrero', mez(x, 1490, k), mez(y - 110, 540, k) - 230 * S(k * Math.PI), mez(180, 300, k), { rot: 6.283 * k }); }
}

// ---------------------------------------------------------------- 4. El regalo
const SALTAN = ['blanco', 'marron', 'gris', 'negro', 'canela', 'manchas'], BOCA_4 = [985, 975];
export const regalo = {
  imgs: ['4-fondo', '4-gatoA', '4-gatoC', '4-prinA', '4-prinC', '4-reyC', '4-sacoA', '4-sacoC', ...SALTAN.map((c) => `4-${c}`)],
  camara: [900, 720, 1.2],
  prepara(e) {
    e.est = { sal: [] };
    e.sor = [gatito(e, 480, 780, 170), gracia(e, 1700, 520, 150, 'prin', () => e.son.brillo()), gracia(e, 1385, 520, 170, 'rey', () => { e.son.jojo(); }), [330, 350, 230, () => vuelaPajaro(e, 300, 420)], [870, 350, 180, () => vuelaPajaro(e, 800, 420)],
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
  imgs: ['5-fondo', '5-juanP', '5-juanS', 'f-rio', 't-soga', '5-onda', '5-gatoG', '5-carroza', '5-carrozaV', '5-juanT', '5-gatoT', '5-prinT', '5-reyT', '5-soga2', '5-soga3', '5-juanM', '5-charco', '5-gatoR', '5-prinR', '5-reyR'],
  camara: [800, 700, 1.3],
  prepara(e) {
    e.est = { tira: 0, tt: -9 }; e.son.cama('arroyo', 0.05);
    e.sor = [gracia(e, 1880, 460, 110, 'caballos', () => { if (e.de('para') >= 0) e.son.relincha(); }), [1250, 950, 200, () => { e.son.plop(); s_onda(e, 1250, 950); }], [250, 180, 260, () => vuelaPajaro(e, 300, 260)], [1500, 700, 200, () => vuelaPajaro(e, 1450, 640)]];
  },
  async guion(e) {
    const s = e.est; e.camara(720, 660, 1.6, 4); const f = e.di(20); await e.espera(4.3); e.marca('cae'); e.son.cae(); await e.espera(0.62); e.marca('chof'); e.son.chof(); e.tiembla(0.5); e.chispas(...AGUA, 40, { v: 620, tipo: 0, suma: 0, color: [0.72, 0.88, 0.98], tam: 34, g: 1100 }); e.camara(800, 860, 1.5, 0.8); await f;
    e.marca('grita'); e.camara(620, 880, 1.45, 1.2); await e.di(21); e.marca('para'); e.camara(1640, 500, 2.1, 1.6); for (let i = 0; i < 6; i++) setTimeout(() => e.est === s && e.son.toc(), i * 190); setTimeout(() => e.est === s && e.son.relincha(), 1300); await e.di(22);
    e.marca('corte'); await e.espera(0.45); s.rio = true; e.marca('rio'); s.p = 0; s.max = 0; s.lejos = e.sor; e.sor = [[280, 380, 260, () => vuelaPajaro(e, 300, 300)], [1690, 330, 230, () => vuelaPajaro(e, 1700, 260)], [1850, 1000, 200, () => { e.son.chof(); e.chispas(1800, 1050, 20, { tipo: 0, suma: 0, color: [0.85, 0.95, 1] }); }], [560, 820, 130, () => { e.son.plop(); s_onda(e, 560, 830); }]];
    e.camara(1300, 800, 1.35, 0.01); e.son.chof(); await e.di(75); e.marca('lanza'); e.son.aire(); e.camara(1010, 850, 1.06, 1.2); await e.espera(0.8); s.ag = e.A; e.son.coge(); let t = e.A, ini = null, ay = 12, g = e.di(76), medio = 0;
    const tira = (d) => { s.p = Math.min(1, s.p + d); if (s.p > s.max) s.max = s.p; if (s.p > (s.pt || 0) + 0.055) { s.pt = s.p; s.tt = e.A; e.son.tiron(); e.tiembla(0.2); e.chispas(...juanEn(s), 10, { v: 280, tipo: 0, suma: 0, color: [0.72, 0.88, 0.98], tam: 24, g: 800 }); } };
    e.al = { baja: (x) => { ini = [x, 0]; return true; }, mueve: (x) => { if (!ini || !e.dedo) return; const d = ini[0] - x; ini[0] = x; if (d > 0 && ini[1] < 0.24) { const k = Math.min(d / 1500, 0.24 - ini[1]); ini[1] += k; tira(k); t = e.A; } }, sube: () => { ini = null; } }; // cada tirón vale hasta un cuarto: hay que volver a agarrar la cuerda
    await e.hasta(() => { const q = e.A - t; e.mano = !ini && q > 4 && !e.habla('Narradora') ? [900, 960, 480, 960] : null; if (s.auto) { tira(0.3 * e.dt); if (e.A - s.auto > 0.7) s.auto = 0; } else if (q > ay) { s.auto = e.A; t = e.A; ay = 3.4; } else if (!(ini && q < 0.3)) s.p = Math.max(s.max - 0.1, 0, s.p - 0.035 * e.dt); // la corriente tira de él, pero nunca se lo lleva
      if (s.p > 0.45 && !medio) { medio = 1; g = g.then(() => e.di(23)); } return s.p >= 1; }); e.al = {}; e.mano = null; await g; e.marca('corte'); await e.espera(0.4); s.rio = false; e.sor = s.lejos;
    e.marca('fuera'); e.son.chof(); e.chispas(810, 1080, 36, { v: 560, tipo: 0, suma: 0, color: [0.72, 0.88, 0.98], g: 1000 }); e.camara(900, 760, 1.3, 1.2); await e.espera(1); s.at = e.A; e.son.achis(); await e.espera(0.5); await e.di(24); e.camara(950, 700, 1.1, 1.6); await e.espera(1.4);
    e.sor.push(gatito(e, 480, 900, 170));
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, tc = e.de('cae'), ch = e.de('chof'), fu = e.de('fuera') >= 0 ? 1 : 0, al = 1 - fu, z = A - s.tt, tug = Math.exp(-5 * z) * S(Math.min(z, 0.62) * 5) * 26, hay = (k) => (s.tira >= k ? su(0, 0.3, A - (s[`h${k}`] ??= A)) : 0);
    const co = e.de('corte'), ne = co < 0 ? 0 : co < 0.42 ? su(0, 0.38, co) : 1 - su(0.42, 0.9, co); if (s.rio) { corriente(e, s); e.velo = { fin: ne }; return; }
    e.pinta('5-fondo', { caja: TODO, j: [[150, 120, 200, 0.018 * S(A), 180, 330], [1370, 220, 130, 0.015 * S(A * 1.1), 1400, 480], [1840, 660, 70, 0.04 * S(A * 1.3), 1840, 800], [560, 1100, 70, 0.04 * S(A * 1.2 + 1), 560, 1190]] });
    const kp = e.k('para', 0, 1.8), [h1, h2, h3] = [hay(1), hay(2), hay(3)]; if (kp > 0) { const g = A * 9, o = { x: -230 * (1 - kp), y: 10 * (1 - kp) - Math.abs(S(g)) * 4 * (kp < 1 ? 1 : 0) + salto(e, 'caballos', 12), px: 1760, py: 530, esc: mez(0.72, 1, kp), j: [[1880, 430, 34, 0.05 * S(A * 1.6), 1850, 470]] }; e.pinta('5-carroza', { ...o, al: su(0, 0.2, kp) * (1 - h2) }); if (h2 > 0) e.pinta('5-carrozaV', { ...o, al: Math.min(1, h2 * 2) }); }
    // Juan pesca, se resbala y cae al agua
    if (ch < 0) { const k = Math.max(0, tc); fig(e, '5-juanP', 'Juan', { x: 330 * k, y: -260 * k + 1250 * k * k, rot: 2.2 * k * k, esc: 1 - 0.25 * k }); }
    if (ch >= 0) {
      const nada = al * (1 - h1); e.pinta('5-onda', { al: su(0, 0.3, ch) * al, px: 790, py: 1085, esc: 1 + 0.03 * S(A * 3), x: 24 * (1 - h1), y: -30 * (1 - h1) }); if (Math.random() < dt * 5 * al) s_onda(e, 640 + Math.random() * 330, 1050 + Math.random() * 60);
      if (nada > 0) fig(e, '5-juanS', 'Juan', { x: -390, y: 10 + 12 * S(A * 5) + 60 * (1 - su(0, 0.35, ch)), al: nada * su(0, 0.12, ch) }); if (h1 > 0) fig(e, '5-juanT', 'Juan', { x: tug + 9 * s.tira - 9, y: 6 * S(A * 3), al: al * su(0, 0.6, h1) });
    }
    const ka = e.k('grita', -0.3, 0.7), ag = Math.abs(S(A * 7)) * 10 * (e.habla('Gato') ? 1 : 0); if (e.de('grita') >= 0 && al > 0) { const x = -420 * (1 - ka); pie(e, '5-gatoG', 170, 0.6 * (1 - h1), x); fig(e, '5-gatoG', 'Gato', { x, y: -ag, al: 1 - h1 }); }
    // cada tirón se suma alguien
    const quien = (id, q, k, f, w) => { if (k <= 0 || al <= 0) return; const x = tug * f + 260 * (1 - k); pie(e, id, w, 0.55 * k * al, x); fig(e, id, q, { x, al: Math.min(1, k * 1.6) * al, rot: 0.0016 * tug, y: -Math.abs(S(k * 9)) * 26 * (1 - k) }); };
    if (h1 > 0) e.pinta('5-soga1', { x: tug, al: al * h1 }); if (h2 > 0) e.pinta('5-soga2', { x: tug, al: al * h2 }); if (h3 > 0) e.pinta('5-soga3', { x: tug, al: al * h3 }); quien('5-reyT', 'Rey', h3, 0.7, 210); quien('5-prinT', 'Princesa', h2, 0.85, 140); quien('5-gatoT', 'Gato', h1, 1, 150);
    if (fu > 0) { const a = su(0, 0.6, fu), t = A - (s.at ?? 99), at = t > 0 && t < 1.2 ? (t < 0.36 ? -0.05 * su(0, 0.36, t) : 0.09 * Math.exp(-5 * (t - 0.36))) : 0, ri = S(A * 11) * 3; e.pinta('5-charco', { al: a }); pie(e, '5-reyR', 220, 0.6 * a); fig(e, '5-reyR', 'Rey', { al: a, y: ri }); pie(e, '5-prinR', 130, 0.6 * a); fig(e, '5-prinR', 'Princesa', { al: a, y: -ri }); pie(e, '5-gatoR', 160, 0.6 * a); fig(e, '5-gatoR', 'Gato', { al: a, y: ri + salto(e, 'gato') }); pie(e, '5-juanM', 130, 0.6 * a); fig(e, '5-juanM', 'Juan', { al: a, cabeza: at * 2, rot: at * 0.5, x: 2.5 * S(A * 34) });
      if (Math.random() < dt * 9) e.nace({ x: 690 + Math.random() * 230, y: 700 + Math.random() * 300, vy: 60, g: 700, vida: 0.7, tam: 14, tipo: 0, suma: 0, color: [0.7, 0.86, 0.98] }); }
    pajaros(e, 4); polvo(e); e.velo = { fin: ne, rayo: [900, -100, -0.4, 0.6], rayoc: [1, 0.95, 0.7, 0.1] };
  },
};
/** Dónde está Juan: la corriente lo lleva hacia la cascada, y los tirones, a la orilla. */
const juanEn = (s) => { const k = s.p || 0; return [mez(1440, 1120, k), mez(850, 960, su(0.2, 1, k))]; };
function corriente(e, s) {
  const { A, dt } = e, la = e.de('lanza'), z = A - s.tt, tug = Math.exp(-5 * z) * S(Math.min(z, 0.62) * 5) * 30, q = e.de('rio'); e.pinta('f-rio', { caja: [0, 0, 2370, 1333], j: [[290, 200, 260, 0.014 * S(A), 280, 580], [1690, 330, 170, 0.014 * S(A * 1.1), 1700, 590]] });
  // el agua corre: rayas claras hacia la cascada, y espuma al caer
  if (Math.random() < dt * 26) { const y = 760 + Math.random() * 190; e.nace({ x: 100 + Math.random() * 1250, y, vx: 330, vy: 6, vida: 1, tam: 26, crece: 1.3, tipo: 0, suma: 0, color: [0.92, 0.98, 1], fuerza: 0.4 }); } if (Math.random() < dt * 22) e.nace({ x: 1620 + Math.random() * 260, y: 850 + Math.random() * 60, vx: 40, vy: 260, g: 500, vida: 1, tam: 50, crece: 1.3, tipo: 0, suma: 0, color: [0.95, 0.99, 1], fuerza: 0.45 });
  let [jx, jy] = juanEn(s); if (!s.ag) jx = mez(1050, 1440, su(0, 5, q)); jy += 9 * S(A * 4.4); const J = 1.05, asido = s.ag ? su(0, 0.3, A - s.ag) : 0, mano = [jx - 145 * J * asido, jy - 60];
  // los tres tiran desde la orilla (los mismos dibujos, del revés): primero el gato; luego llegan la princesa y el rey
  const K = 0.86, AX = 985 - tug, AY = 1175, X = (x) => AX - (x - 975) * K, Y = (y) => AY + (y - 1240) * K, uno = (id, quien, k, x0, f = 1) => { if (k <= 0) return; const [a, b, c, d] = e.cajas[id], dx = -620 * (1 - k); if (quien) sombra(e, X((a + c) / 2) + dx, Y(d) - 6, (c - a) * K * 0.42, 0.6); e.pinta(id, { caja: [X(a) + dx, Y(b), X(c) + dx, Y(d)], px: X((a + c) / 2) + dx, py: Y(d), rot: -0.0022 * tug * f, y: -Math.abs(S(k * 14)) * 22 * (k < 1 ? 1 : 0), al: su(0, 0.2, k), j: quien ? [[X((a + c) / 2) + dx, Y(b + (d - b) * 0.2), (d - b) * 0.2, 0.02 * S(A * 2 + a) + (e.habla(quien) ? 0.05 * S(A * 9) : 0), X((a + c) / 2) + dx, Y(b + (d - b) * 0.4)]] : [] }); };
  const kr = su(1.4, 2.6, la), kp = su(0.5, 1.6, la); uno('5-reyT', 'Rey', kr); uno('5-soga3', null, kr >= 1 ? 1 : 0); uno('5-prinT', 'Princesa', kp); uno('5-soga2', null, kp >= 1 ? 1 : 0);
  // la cuerda, del gato a Juan: floja al volar y tirante después
  if (la >= 0) { const k = lim(la / 0.75), a = [X(1140), Y(982)], b = [mez(a[0], mano[0] - tug * 0.8, k), mez(a[1], mano[1], k) - 170 * S(k * Math.PI)]; soga(e, colgante(a, b, k < 1 ? 60 : 8 + 26 * Math.max(0, 1 - Math.abs(tug) / 12) * (1 - s.p)), 13); }
  uno('5-gatoT', 'Gato', 1);
  e.pinta('5-onda', { caja: [jx - 230, jy - 30, jx + 230, jy + 70], px: jx, py: jy, esc: 1 + 0.03 * S(A * 3) }); if (Math.random() < dt * 5) s_onda(e, jx - 90 + Math.random() * 200, jy + 20 + Math.random() * 40);
  const [, , w1, h1] = [0, 0, 418 * J, 222 * J]; if (asido < 1) e.pinta('5-juanS', { caja: [jx - w1 / 2, jy - h1 * 0.86, jx + w1 / 2, jy + h1 * 0.14], px: jx, py: jy, al: 1 - asido, rot: 0.05 * S(A * 5) }); if (asido > 0) e.pinta('5-juanT', { caja: [jx + 148 * J, jy - 235 * J, jx - 149 * J, jy + 19 * J], px: jx, py: jy, al: asido, x: -tug * 0.8, rot: 0.03 * S(A * 4) });
  pajaros(e, 4);
}
/** Un brillo que se abre en el agua. */
const s_onda = (e, x, y) => e.nace({ x, y, vida: 0.9, tam: 30, crece: 2.4, tipo: 0, suma: 0, color: [0.86, 0.95, 1], fuerza: 0.35 });

// ---------------------------------------------------------------- 6. La verdad
const TRAJE = [{ id: '6-chaqueta', w: 230 }, { id: '6-zapatos', w: 210 }, { id: '6-sombrero', w: 230 }].map((c) => ({ ...c, x: 390, y: 860 }));
export const verdad = {
  imgs: ['6-fondo', '6-juanA', '6-juanB', '6-juanC', '6-juanD', '6-juanV', '6-chaqueta', '6-zapatos', '6-sombrero', '6-gatoA', '6-gatoV', '6-prinA', '6-prinV', '6-reyA'],
  camara: [1100, 760, 1.2],
  prepara(e) {
    e.est = { ro: enSuelo(TRAJE) }; e.son.cama('arroyo', 0.03);
    e.sor = [gatito(e, 690, 850, 150), gracia(e, 1310, 620, 150, 'prin', () => e.son.brillo()), gracia(e, 1600, 760, 170, 'rey', () => { e.son.jojo(); }), gracia(e, 1870, 470, 90, 'caballos', () => e.son.relincha()), [360, 1100, 150, () => e.son.chirria()], [500, 700, 170, () => { e.son.plop(); s_onda(e, 520, 700); }], [1300, 180, 220, () => vuelaPajaro(e, 1300, 240)]];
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
const LAGRIMAS = [[1112, 585], [1172, 572], [1100, 640], [1182, 632]];
export const valle = {
  imgs: [...IMGS, '7-valle', '7-campo', '8-ogro', '7-campA', '7-campC', '7-prinA', '7-prinC', '7-juanA', '7-juanC', '7-gatoA', '7-gatoC', 'o-panuelo', 'o-lagrima'],
  camara: [1000, 680, 1.02],
  prepara(e) {
    const s = e.est = { ...estado(), la: LAGRIMAS.map(() => 0), pan: [800, 980] }; e.son.cama('viento', 0.03); sueltaSuelo();
    e.sor = [[1650, 250, 260, () => vuelaPajaro(e, 1600, 200)], [430, 250, 260, () => vuelaPajaro(e, 400, 300)], [1000, 200, 200, () => { e.son.golpe(); }]]; s.otras = [gatito(e, 1650, 830, 170), gracia(e, 620, 560, 150, 'juan', () => e.son.brinca()), gracia(e, 370, 560, 150, 'prin', () => e.son.brillo()), [1370, 1190, 130, () => e.son.chirria()]];
  },
  async guion(e) {
    const s = e.est; e.son.relincha(); e.marca('arre'); let h = e.di(31); const dice = {};
    await conduce(e, s, (u) => { if (u > 22 && !dice[77]) { dice[77] = 1; h = h.then(() => e.di(77)); } if (u > 74 && s.cor > 0 && !dice[78] || u > 150 && !dice[78]) { dice[78] = 1; h = h.then(() => e.di(78)); } }); await h; e.marca('tapa'); await e.espera(0.8); s.campo = true; e.marca('campo'); e.sor.push(...s.otras); e.camara(1000, 700, 1.05, 0.01);
    await e.espera(0.5); e.arriba(true); e.camara(1060, 720, 1.22, 2.2); const g = e.di(32); await e.espera(1.2); e.marca('pan'); e.son.coge(); let t = e.A; const seca = (i) => { if (s.la[i]) return; s.la[i] = t = e.A; e.son.nota([784, 988, 1175, 1568][i % 4], 0.8); e.chispas(...LAGRIMAS[i], 8, { v: 150, tam: 22 }); };
    const cerca = (x, y) => { s.a = [x, y]; LAGRIMAS.forEach(([a, b], i) => { if (Math.hypot(a - x, b - y) < 85) { seca(i); } }); }; e.al = { baja: cerca, mueve: (x, y) => e.dedo && cerca(x, y) };
    await e.hasta(() => { const i = s.la.findIndex((q) => !q); e.mano = i >= 0 && e.A - t > 2.6 && !e.habla('Narradora') ? [...s.pan, ...LAGRIMAS[i]] : null; if (i >= 0 && e.A - t > 8) { s.a = LAGRIMAS[i]; seca(i); } return i < 0 && e.A - Math.max(...s.la) > 0.7; }); e.al = {}; e.mano = null; await g; e.arriba(false);
    e.marca('mejor'); e.son.brillo(); await e.espera(0.9); e.camara(960, 640, 1.6, 1.3); await e.di(33); e.camara(1150, 640, 1.7, 1.2); await e.di(34); e.camara(1000, 690, 1.05, 1.2); e.marca('sombra'); e.son.golpe(); for (const q of [0.9, 1.8, 2.7]) setTimeout(() => { if (e.est === s) { e.son.golpe(); e.tiembla(0.5); } }, q * 1000); e.son.aire(0.8); await e.di(79); e.son.latido(); await e.espera(0.5); e.marca('va'); e.camara(1600, 860, 1.6, 1.3); await e.di(35); e.camara(1300, 666, 1.05, 2); await e.espera(1.2);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, tapa = s.campo ? 1 - e.k('campo', 0.05, 0.7) : e.k('tapa', 0, 0.7);
    if (!s.campo) {
      camino(e, s);
    } else {
      const me = e.k('mejor', 0, 0.35), an = e.k('mejor', 0, 0.9), va = e.k('va', 0, 0.3); e.pinta('7-campo', { caja: TODO, j: [[110, 1000, 110, 0.03 * S(A * 1.2), 110, 1100], [305, 1000, 110, 0.03 * S(A * 1.2 + 1), 305, 1100]] });
      pie(e, '7-juanA', 130); cambia(e, '7-juanA', '7-juanC', 'Juan', me, { y: salto(e, 'juan') }); sombra(e, 1150, 1180, 260, 0.7); cambia(e, '7-campA', '7-campC', 'Campesina', me);
      const x = 480 * an, g = A * 8, y = -Math.abs(S(g)) * 16 * (an > 0 && an < 1 ? 1 : 0) + salto(e, 'prin'), kp = e.k('mejor', 0.75, 1.05); pie(e, '7-prinA', 130, 0.7, x); if (kp < 1) fig(e, '7-prinA', 'Princesa', { x, y: y + 50 * an, al: 1 - su(0.5, 1, kp) }); if (kp > 0) fig(e, '7-prinC', 'Princesa', { y, al: su(0, 0.5, kp) });
      pie(e, '7-gatoA', 150); cambia(e, '7-gatoA', '7-gatoC', 'Gato', va, { y: salto(e, 'gato') });
      LAGRIMAS.forEach(([a, b], i) => { const q = s.la[i] ? 1 - su(0, 0.3, A - s.la[i]) : e.k('campo', 0.6, 1.2), c = ((A * 0.5 + i * 0.37) % 1); cosa(e, 'o-lagrima', a, b + 14 * c, 34, { al: q, esc: q * (0.8 + 0.25 * c), bri: 0.1 * S(A * 5) }); });
      const d = s.a || [800, 980]; s.pan = s.pan.map((v, i) => mez(v, d[i], 1 - Math.exp(-dt * 9))); const q = e.k('pan', 0, 0.35) * (1 - e.k('mejor', 0, 0.4)); if (q > 0) cosa(e, 'o-panuelo', s.pan[0] + 26, s.pan[1] + 34, 140, { al: q, esc: q, rot: 0.08 * S(A * (s.a ? 12 : 2.4)), bri: 0.05 + 0.05 * S(A * 4) }); polvo(e, [0.95, 0.8, 0.35], 4);
      const so = e.de('sombra'); if (so >= 0 && so < 5) { const q = so / 4.2, x0 = mez(-900, 2700, q); e.pinta('8-ogro', { caja: [x0 - 900, 380, x0 + 900, 1900], px: x0, py: 1900, rot: 0.12 + 0.02 * S(so * 3.6), bri: -1, al: 0.42 * su(0, 0.5, so) * (1 - su(4, 4.8, so)), y: -Math.abs(S(so * 3.6)) * 26 }); } // la sombra del ogro cruza el campo a zancadas
    }
    if (e.de('sombra') < 0) pajaros(e, 4); e.velo = { osc: s.campo ? 0.5 * su(0, 1, e.de('sombra')) * (1 - su(3.8, 5.4, e.de('sombra'))) : 0, fin: tapa, rayo: [600, -100, -0.3, 0.7], rayoc: [1, 0.92, 0.62, 0.1] };
  },
};

// ---------------------------------------------------------------- 8. El castillo del ogro
const ANTORCHAS = [[680, 535], [1600, 430]];
export const castillo = {
  imgs: ['8-fondo', '8-abierta', '8-aldaba', '8-gatoA', '8-gatoC', '8-ogro'],
  camara: [900, 760, 1.2],
  prepara(e) {
    const s = e.est = { toca: -9, an: [-9, -9] }; 
    e.sor = [s.ga = gatito(e, 510, 980, 170, 1.15), ...ANTORCHAS.map(([x, y], i) => [x, y, 120, () => { s.an[i] = e.A; e.son.crepita(); e.chispas(x, y - 30, 26, { v: 330, color: [1, 0.6, 0.15], tam: 22, tipo: 0, suma: 1, g: -260 }); }]), [230, 760, 180, () => { e.son.aleteo(); for (let i = 0; i < 4; i++) e.nace({ x: 200 + i * 45, y: 700 + Math.random() * 50, vx: 190 + i * 30, vy: -80 - Math.random() * 60, vida: 2.6, tam: 34, tipo: 2, suma: 0, color: [0.12, 0.12, 0.2], onda: 1 + i }); }]];
  },
  async guion(e) {
    const s = e.est; e.son.golpe(); e.camara(560, 960, 1.7, 3); await e.di(36); e.marca('hondo'); e.son.aire(0.9); e.son.aire(0.8, 1.7); const f = e.di(37); await e.espera(3.2); e.marca('valiente'); e.arriba(true); e.camara(1010, 820, 1.4, 1.6);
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
const LAMP = [600, 1000, 1400], PIV = -260, RUTA = [0, 1, 2, 1, 0], CUELGA = 700; // las lámparas: dónde cuelgan, desde qué altura, por cuáles pasa el gato y lo largo de la cadena
export const magia = {
  imgs: ['9-fondo', '9-gatoA', '9-gatoL', '9-ogro', '9-leon', 'c-lampara', 'g-colA', 'g-colB', 'g-alto', 'g-resbala', 'l-corre', 'l-alza', 'l-frena', 'l-mareo', 'e-apuro', 'e-sacude'],
  camara: [900, 760, 1.15],
  prepara(e) {
    const s = e.est = { f: 0, t: -9, r: -1, an: [0.02, -0.02, 0.02], ve: [0, 0, 0], lx: 1140, lm: 1, tl: -9, sj: -9 }, trigo = [0.95, 0.8, 0.35];
    e.sor = [s.ga = gatito(e, 555, 960, 170), s.og = gracia(e, 1100, 760, 260, 'ogro', () => VOZ_OGRO[s.f](e)), ...TEAS.map(([x, y]) => fogata(e, x, y, 100)), petalos(e, 690, 860, 130, trigo), petalos(e, 1500, 980, 170, trigo), petalos(e, 170, 1000, 170, trigo), [320, 640, 170, () => { e.marca('cruje'); e.son.chirria(); }], [...AGUJERO, 110, () => { e.marca('ojitos'); e.son.chilla(); }]];
  },
  async guion(e) {
    const s = e.est, [ox, oy] = [1110, 760], cambia_ = (f) => { s.f = f; s.t = e.A; transforma(e, ox, oy); };
    e.camara(900, 800, 1.2, 3); await e.di(41); await pulsa(e, 1, [ox, oy], () => cambia_(1), { radio: 340 });
    s.og[2] = 0; await e.espera(0.4); e.son.ruge(); e.marca('sube'); s.ga[2] = 0; setTimeout(() => e.est === s && e.son.maulla(1.35), 250); e.camara(860, 590, 1.12, 1); await e.di(42); // el gato, de un salto, encima del armario
    // y del armario, a la lámpara: se columpia, y salta a la otra cuando sube
    const salta = (a) => { s.de = s.r; s.r = a; s.sj = e.A; s.v0 = 0; e.son.brinca(); e.son.aire(0.5); setTimeout(() => { if (e.est !== s) return; e.son.clonc(); const i = RUTA[a], d = Math.sign((RUTA[a + 1] ?? i - 1) - i) || 1; s.ve[i] += d * 1.5; }, 500); e.camara(mez(1000, LAMP[RUTA[a]], 0.65), 700, 1.08, 0.7); };
    s.corre = true; salta(0); const f = e.di(80); let t = e.A, h = f, pide = 0; const alto = () => { const i = RUTA[s.r], d = RUTA[s.r + 1] - i; return s.an[i] * d < -0.16; };
    const toca = () => { if (e.A - s.sj < 0.75) return; if (alto()) { pide = 0; salta(s.r + 1); t = e.A; if (s.r === 2) h = h.then(() => e.di(81)); } else { const i = RUTA[s.r]; s.ve[i] += Math.sign(s.ve[i] || 1) * 0.55; e.son.chirria(); s.v0 = (s.v0 || 0) + 1; if (s.v0 > 2) pide = pide || e.A; } }; // si aún no está alta, el toque le da impulso
    e.al = { baja: (x, y) => { const [a, b] = manoLamp(s, RUTA[s.r]); if (Math.hypot(x - a, y - b - 130) < 260) { toca(); return true; } } };
    await e.hasta(() => { const i = RUTA[s.r], [a, b] = manoLamp(s, i), q = e.A - t; e.mano = q > 5 && alto() ? [a, b + 130] : null; if (q > (s.r ? 7 : 12)) pide = pide || e.A; if (pide && e.A - s.sj > 0.75 && (alto() || e.A - pide > 4)) { pide = 0; t = e.A; salta(s.r + 1); if (s.r === 2) h = h.then(() => e.di(81)); } return s.r >= RUTA.length - 1 && e.A - s.sj > 0.8; });
    e.al = {}; e.mano = null; await h; s.corre = false; e.marca('mareo'); e.son.resbala(); s.lx = 1100; e.camara(980, 690, 1.06, 1); await e.espera(0.6); s.og[0] = 1100; s.og[1] = 900; s.og[2] = 260; e.son.grunye(0.6);
    const g = e.di(43); await pulsa(e, 1, [1100, 880], () => { cambia_(2); e.son.barrita(); e.tiembla(0.8); }, { radio: 360, ayuda: 6, ya: true }); e.camara(1000, 666, 1, 1.2); await g; await e.espera(0.5); e.marca('sacude'); s.og[2] = 0; e.son.barrita(); await e.espera(0.4); s.ve[0] += 2.2; e.son.clonc(); await e.espera(1.1); e.marca('baja'); e.son.resbala(); e.son.rie(1.4); await e.espera(1.5); e.son.golpe(); e.son.brinca(); await e.espera(1.1);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, z = A - s.t, cr = e.de('cruje'), luz = cr >= 0 ? S(cr * 30) * Math.exp(-4 * cr) : 0, ma = e.de('mareo'), sc = e.de('sacude'), ba = e.k('baja', 0, 1.5); e.pinta('9-fondo', { caja: TODO, j: [[320, 640, 330, 0.008 * luz, 320, 1020]] });
    // las lámparas son péndulos: se frenan solas, y la del gato nunca se para del todo
    const col = s.r >= 0 && ba <= 0 ? RUTA[s.r] : -1; for (let i = 0; i < 3; i++) { let q = Math.min(dt, 0.05); s.ve[i] += (-7.5 * s.an[i] - 0.35 * s.ve[i]) * q; if (i === col && A - s.sj > 0.6 && Math.hypot(s.an[i], s.ve[i] / 2.74) < 0.30) s.ve[i] += Math.sign(s.ve[i] || 1) * 0.9 * q; s.ve[i] = Math.max(-1.5, Math.min(1.5, s.ve[i])); s.an[i] += s.ve[i] * q; }
    LAMP.forEach((x, i) => { const w = 330, h = 294, y = PIV + CUELGA - h; for (let j = 1; j < 5; j++) e.pinta('c-lampara', { caja: [x - w / 2, y - 62 * j, x + w / 2, y - 62 * (j - 1) + 1], trozo: [0, 0, 1, 0.21], px: x, py: PIV, rot: s.an[i] }); e.pinta('c-lampara', { caja: [x - w / 2, y, x + w / 2, y + h], px: x, py: PIV, rot: s.an[i] }); });
    // el ogro, el león y el elefante
    const crece = s.f ? su(0.2, 0.55, z) * (1 + 0.16 * S(lim((z - 0.2) / 0.8) * Math.PI * 2) * Math.exp(-3 * Math.max(0, z - 0.2))) : 1, tie = salto(e, 'ogro', 20);
    const era = (f, k) => { if (f === 0) { sombra(e, 1110, 1165, 260 * k, 0.7); fig(e, '9-ogro', 'Ogro', { esc: k, y: tie }); } else if (f === 1) leon(e, s, k, tie); else elefante(e, s, k, tie, sc, ma); };
    if (s.f && z < 0.3) era(s.f - 1, 1 - su(0, 0.3, z) * 0.85); if (crece > 0.02) era(s.f, crece);
    // el gato: pensando, encima del armario, de lámpara en lámpara y por la trompa abajo
    const sb = e.k('sube', 0, 0.55), ys = salto(e, 'gato', 26), [mx, my] = ARMARIO, q = A - s.sj;
    if (sb < 1) { if (sb <= 0) pie(e, '9-gatoA', 150); fig(e, '9-gatoA', 'Gato', { x: (mx - 555) * sb, y: (my - 1212) * sb - 190 * S(sb * Math.PI) + (sb ? 0 : ys), esc: mez(1, 0.62, sb), rot: -0.3 * S(sb * Math.PI) }); }
    else if (s.r < 0) fig(e, '9-gatoL', 'Gato', { x: 2.2 * S(A * 40), y: ys * 0.6 });
    else if (ba > 0) { const P = [[0.02, 0.02], [0.1, 0.16], [0.24, 0.24], [0.4, 0.1], [0.6, 0.15], [0.84, 0.2], [1.0, 0.5], [1.12, 1.02]], u = Math.min(P.length - 1.001, ba * (P.length - 1)), i = Math.floor(u), k = u - i, x = 600 + 1040 * mez(P[i][0], P[i + 1][0], k), y = 470 + 660 * mez(P[i][1], P[i + 1][1], k); if (ba >= 1) sombra(e, x, y + 40, 120, 0.7); pon(e, 'g-resbala', x, y + (ba >= 1 ? 40 - Math.abs(S(A * 6)) * 14 : 6), 290, { vivo: 1, rot: ba < 1 ? 0.15 : 0 }); }
    else { const i = RUTA[s.r], [hx, hy] = manoLamp(s, i), d = Math.sign((RUTA[s.r + 1] ?? i - 1) - i) || 1, rot = s.an[i];
      if (q < 0.5) { const [ax, ay] = s.r ? manoLamp(s, RUTA[s.r - 1]) : [mx, my - 260], k = q / 0.5; pon(e, 'g-alto', mez(ax, hx, k), mez(ay, hy, k) + 260 - 170 * S(k * Math.PI), 260, { espejo: hx < ax, vivo: 0 }); }
      else { const id = s.ve[i] * d < 0 ? 'g-colA' : 'g-colB', H = 285, [, , a, b] = medida(e, id), w = H * a / b, ej = id === 'g-colA' ? 0.36 : 0.74, m = d < 0 ? -1 : 1; e.pinta(id, { caja: [hx - m * w * ej, hy - 12, hx + m * w * (1 - ej), hy - 12 + H], px: hx, py: hy, rot: rot * 1.25, j: [[hx, hy + 80, 80, 0.04 * S(A * 3) + (e.habla('Gato') ? 0.06 * S(A * 9) : 0), hx, hy + 130]] }); } }
    TEAS.forEach(([a, b, r]) => { if (Math.random() < dt * 5) e.nace({ x: a + Math.random() * 20 - 10, y: b - 30, vx: Math.random() * 20 - 10, vy: -70 - Math.random() * 60, vida: 0.8, tam: 8 + r / 22, tipo: 0, suma: 1, color: [1, 0.55, 0.15] }); }); polvo(e, [0.95, 0.8, 0.4], 3);
    const oj = e.de('ojitos'); e.velo = { osc: 0.2, ojos: [AGUJERO[0], AGUJERO[1] + 6, 12, oj >= 0 && oj < 1.4 && A % 2.6 > 0.14 ? su(0, 0.3, oj) : 0], luces: TEAS.slice(0, 3).map(([a, b, r], i) => [a, b - 20, r, 0.16 + 0.04 * S(A * 11 + i * 2) + 0.03 * S(A * 23 + i), [1, 0.62, 0.25]]).concat([[1000, 380, 620, 0.12 + 0.02 * S(A * 9), [1, 0.75, 0.35]]]) };
  },
};
/** Dónde están las manos del gato en la lámpara `i`: en su aro, que se mueve con ella. */
const manoLamp = (s, i) => [LAMP[i] - (CUELGA - 40) * S(s.an[i]), PIV + (CUELGA - 40) * Math.cos(s.an[i])];
function leon(e, s, k, y) {
  const { A, dt } = e, ma = e.de('mareo'), Y = 1150; if (ma >= 0) { sombra(e, s.lx, Y, 210 * k, 0.7); pon(e, 'l-mareo', s.lx, Y + y, 560 * k, { rot: 0.06 * S(A * 2.2) }); for (let i = 0; i < 3; i++) { const a = A * 2.6 + i * 2.1; if (Math.random() < dt * 9) e.nace({ x: s.lx - 60 + 170 * S(a), y: Y - 590 + 34 * Math.cos(a), vida: 0.6, tam: 34, tipo: 2, color: [1, 0.9, 0.4] }); } return; }
  if (!s.corre) { sombra(e, 1110, 1140, 300 * k, 0.7); fig(e, '9-leon', 'Ogro', { esc: k, y }); return; }
  const meta = LAMP[RUTA[Math.max(0, s.r)]] - LAMP[RUTA[Math.max(0, s.r)]] * 0.02, d = meta - s.lx, q = A - s.sj; let id, H; const ant = s.lx;
  if (q < 0.45 && s.r > 0) { id = 'l-frena'; H = 330; s.lx += s.lm * 160 * (0.45 - q) * dt * 3; } else if (Math.abs(d) > 70) { s.lm = Math.sign(d); s.lx += Math.sign(d) * Math.min(Math.abs(d), 640 * dt); id = 'corre'; } else { id = 'l-alza'; H = 520; }
  sombra(e, s.lx, Y, 230, 0.7); const E = s.lm < 0; if (id === 'corre') { s.lu = (s.lu || 0) + Math.abs(s.lx - ant); anda(e, 'l-corre', s.lu, s.lx, Y, 0.78, { ciclo: 760, espejo: E }); pisa(e, 'p', s.lu / 120); } else pon(e, id, s.lx, Y - (id === 'l-alza' ? Math.abs(S(A * 4)) * 40 : 0), H, { espejo: E, rot: id === 'l-alza' ? 0.03 * S(A * 6) : 0 }); if (id === 'l-alza' && Math.floor(A * 0.7) !== s.ru) { s.ru = Math.floor(A * 0.7); e.son.grunye(0.7); }
}
function elefante(e, s, k, y, sc) { const { A } = e; if (sc >= 0) { sombra(e, 1200, 1135, 380, 0.7); e.pinta('e-sacude', { caja: [600, 470, 1640, 1130], px: 1200, py: 1130, j: [[690, 560, 150, 0.12 * S(sc * 13) * (sc < 1.6 ? 1 : 0), 860, 640], [1080, 650, 110, 0.05 * S(A * 2.6), 1000, 650]] }); } else { sombra(e, 1130, 1160, 400 * k, 0.8); pon(e, 'e-apuro', 1130, 1165 + y, 850 * k, { rot: 0.012 * S(A * 8), j: [[1230, 700, 170, 0.05 * S(A * 2.6), 1150, 620]] }); } }

// ---------------------------------------------------------------- 10. Pan para todos
const LUCES = [[212, 160, 200], [1850, 170, 200], [455, 345, 170], [1628, 355, 170]], SOLO = [1790, 1165], COHETES = [[1, 0.45, 0.4], [1, 0.85, 0.35], [0.5, 1, 0.55], [0.5, 0.75, 1], [1, 0.55, 0.95]], NOTAS = [392, 494, 587, 659, 784], TONADA = [0, 2, 3, 2, 4, 3, 2, 1, 0, 2, 4, 2, 3, 1, 0, 0];
const CORAZON = Array.from({ length: 41 }, (_, i) => { const a = i / 40 * 2 * Math.PI; return [S(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]; });
const CONEJOS = [['10-marron', 560, 0, 1], ['10-blanco', 1140, 2, 1], ['10-manchas', 1720, 4, -1]]; // el dibujo de `manchas` mira a la izquierda
export const banquete = {
  imgs: ['10-fondo', '10-campA', '10-reyA', '10-prinA', '10-juanA', '10-gatoA', '10-raton', '10-reyes', '10-novios', '10-gatoC', ...CONEJOS.map((c) => c[0]), 'o-trozo', ...FORMAS_PAN.map((f) => `p-${f}-h`)],
  camara: [960, 740, 1.1],
  prepara(e) {
    const s = e.est = { pan: enSuelo([{ id: 'o-trozo', x: 1720, y: 800, w: 120, bajo: 0.3 }]), co: 0, ult: 0, luz: [], tr: null, dib: 0 }; preparaPan(e); e.son.cama('viento', 0.02);
    const rie = (alto) => () => e.son.rie(alto);
    s.lejos = [gracia(e, 340, 800, 190, 'camp', rie(1.05)), gracia(e, 685, 780, 200, 'rey', rie(0.55)), gracia(e, 980, 760, 140, 'prin', rie(1.4)), gracia(e, 1210, 760, 130, 'juan', rie(1.15)), gatito(e, 1455, 960, 150), gracia(e, 1815, 1160, 130, 'raton', () => e.son.chilla())];
    s.fijas = [...LUCES.slice(0, 2).map(([x, y]) => tilin(e, x, y, 120)), ...LUCES.slice(2).map(([x, y]) => fogata(e, x, y, 90)), [1000, 150, 330, () => { e.son.brillo(); e.chispas(900 + Math.random() * 300, 130, 12, { v: 160 }); }], tilin(e, 1000, 430, 170, [1047, 1319, 1568, 2093]), hojarasca(e, 60, 780, 130)];
    e.sor = [...s.lejos, ...s.fijas];
  },
  async guion(e) {
    const s = e.est; e.camara(980, 720, 1.7, 1.6); let f = e.di(49); await e.espera(1.6); e.camara(840, 780, 1.2, 2.2); await e.espera(2.4); e.camara(1650, 1000, 1.65, 2.2); await f; e.camara(1700, 1060, 2, 1.4); await e.di(50);
    e.arriba(true); e.marca('trozo'); e.son.coge(); e.camara(1600, 960, 1.5, 1.2); f = e.di(51); await reparte(e, s.pan, { a: () => SOLO, cerca: 230, radio: 150 }); await f; e.arriba(false);
    e.marca('come'); for (let i = 0; i < 4; i++) { e.son.chasca(); await e.espera(0.22); } e.son.brillo(); e.son.chilla(); for (let i = 0; i < 6; i++) e.nace({ x: 1760 + i * 22, y: 1050, vx: i * 8 - 20, vy: -70 - i * 6, vida: 2.2, tam: 34, tipo: 1, color: [1, 0.6, 0.7], onda: i });
    await e.di(52); e.marca('ven'); e.son.brinca(); e.camara(1500, 860, 1.6, 1); await e.espera(1.1); // de un salto, al sombrero del gato
    e.marca('fiesta'); e.son.brillo(); e.sor = [...s.fijas, gracia(e, 510, 800, 230, 'camp', () => { e.son.rie(1.05); e.son.rie(0.55); }), gracia(e, 1100, 780, 210, 'juan', () => { e.son.rie(1.15); e.son.rie(1.4); }), gatito(e, 1510, 960, 160), gracia(e, 1530, 710, 70, 'raton', () => e.son.chilla()), [1000, 1230, 230, () => { e.son.brinca(); e.marca('g-conejos'); }]]; e.camara(1000, 666, 1, 1.8);
    const cohete = (x, y) => { s.co++; s.ult = e.A; const color = COHETES[s.co % 5]; e.son.cohete(); for (let i = 0; i < 9; i++) setTimeout(() => e.est === s && e.nace({ x: x + Math.random() * 6, y: 560 - (560 - y) * i / 9, vy: 30, vida: 0.5, tam: 20, tipo: 0, color: [1, 0.85, 0.5] }), i * 50); setTimeout(() => { if (e.est !== s) return; e.son.estalla(); s.luz = [x, y, e.A, color]; e.chispas(x, y, 64, { v: 430, vida: 1.6, g: 150, color, tam: 46 }); e.chispas(x, y, 14, { v: 240, vida: 1.3, g: 120, color: [1, 1, 0.9], tam: 22 }); }, 470); };
    // un toque: un cohete. Si dibuja en el cielo, el cohete estalla con su dibujo
    const pinta_ = (pts) => { s.co++; s.dib++; s.ult = e.A; const color = COHETES[s.co % 5]; let l = 0; const L = [0]; for (let i = 1; i < pts.length; i++) L.push(l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const n_ = Math.min(80, Math.max(24, Math.round(l / 22))), en = (d) => { let i = 1; while (i < L.length - 1 && L[i] < d) i++; const k = lim((d - L[i - 1]) / Math.max(1, L[i] - L[i - 1])); return [mez(pts[i - 1][0], pts[i][0], k), mez(pts[i - 1][1], pts[i][1], k)]; }, [cx, cy] = en(l / 2);
      e.son.cohete(); for (let i = 0; i < 8; i++) setTimeout(() => e.est === s && e.nace({ x: cx, y: 620 - (620 - cy) * i / 8, vy: 30, vida: 0.4, tam: 22, tipo: 0, color: [1, 0.85, 0.5] }), i * 55); setTimeout(() => { if (e.est !== s) return; e.son.estalla(); e.son.brillo(); s.luz = [cx, cy, e.A, color]; for (let i = 0; i < n_; i++) { const [x, y] = en(l * i / (n_ - 1)); e.nace({ x, y, vx: Math.random() * 14 - 7, vy: Math.random() * 14 - 7, g: 5, vida: 3.2 + Math.random() * 0.6, tam: 40, tipo: i % 2 ? 2 : 0, color }); } e.chispas(cx, cy, 20, { v: 380, vida: 1.1, color, tam: 26 }); }, 470); };
    e.al = { baja: (x, y) => { if (y < 640 && e.A - s.ult > 0.3) { s.tr = [[x, y]]; return true; } }, mueve: (x, y) => { const t = s.tr; if (!t || !e.dedo) return; const [a, b] = t[t.length - 1]; if (Math.hypot(x - a, y - b) > 12 && t.length < 400) { t.push([x, Math.min(y, 700)]); e.nace({ x, y, vida: 1.4, tam: 26, tipo: 0, color: [1, 0.95, 0.7] }); s.ult = e.A; } }, sube: () => { const t = s.tr; s.tr = null; if (!t) return; let l = 0; for (let i = 1; i < t.length; i++) l += Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); if (l > 140) pinta_(t); else cohete(t[0][0], Math.max(70, Math.min(t[0][1], 430))); } };
    s.ult = e.A; f = e.di(53); await e.hasta(() => { e.mano = !s.tr && e.A - s.ult > 3 && !e.habla('Narradora') ? [1080, 210] : null; if (e.A - s.ult > (s.co ? 5 : 8)) cohete(600 + 137 * (s.co * 3 % 7), 130 + 60 * (s.co % 3)); return s.co >= 3 && e.A - s.ult > 1; }); await f;
    f = e.di(103); s.ult = e.A; const antes = s.dib, t0 = e.A; await e.hasta(() => { const q = e.A - s.ult; e.mano = !s.tr && q > 4 && !e.habla('Narradora') ? [860, 170, 1160, 330] : null; if (q > (s.dib > antes ? 6 : 13)) { s.tr = null; pinta_(CORAZON.map(([x, y]) => [1000 + 170 * x, 260 + 170 * y])); } return s.dib >= antes + 2 && q > 3.4 || e.A - t0 > 60 && q > 3; }); e.al = {}; e.mano = null; await f;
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
    pintaPan(e, 1815, 775, 190, { al: 1, base: true });
    vuelan(e, s.pan, () => { e.son.plop(); }, 130); sueltos(e, s.pan, 'trozo', () => 0.6);
    if (p.en === 'dentro' && e.k('come', 0, 1.1) < 1) cosa(e, 'o-trozo', SOLO[0] - 12, SOLO[1] + 6, 72 * (1 - e.k('come', 0, 1.1))); // se lo come a mordisquitos
    if (fi > 0) {
      const g = A * 5.3, cr = e.de('g-conejos'), par = (id, q, gr, f, w) => { sombra(e, F[id].p[0], F[id].p[1], w, 0.65 * fi); fig(e, id, q, { al: fi, x: 16 * S(g / 2 + f), y: -Math.abs(S(g + f)) * 20 + salto(e, gr), rot: 0.028 * S(g / 2 + f) }); };
      par('10-reyes', null, 'camp', 0, 380); par('10-novios', 'Juan', 'juan', 1, 250); par('10-gatoC', 'Gato', 'gato', 2, 150);
      CONEJOS.forEach(([id, x0, f, mira], i) => { const v = A * 0.55 + f, x = x0 + 150 * S(v), va = Math.cos(v) > 0 ? 1 : -1, bote = Math.abs(S(A * 6 + i)) * (30 + (cr >= 0 && cr < 0.9 ? 60 * S(cr / 0.9 * Math.PI) : 0)), c = e.cajas[id], w = c[2] - c[0], h = c[3] - c[1], y = 1270 - 14 * (i % 2); sombra(e, x, y + 8, 90, 0.6 * fi); e.pinta(id, { caja: va === mira ? [x - w / 2, y - h, x + w / 2, y] : [x + w / 2, y - h, x - w / 2, y], px: x, py: y, y: -bote, rot: 0.05 * S(A * 6 + i) * va, al: fi }); });
      const q = Math.floor(A * 3.4); if (q !== s.so) { s.so = q; const n_ = NOTAS[TONADA[q % 16]]; if (!e.habla('Juan') && !e.habla('Gato')) e.son.nota(n_, 0.4, 0, 0.5); }
    }
    const [lx, ly, lt, lc] = s.luz, br = lt ? su(0, 0.12, A - lt) * Math.exp(-1.6 * (A - lt)) : 0, l = LUCES.map(([a, b, r], i) => [a, b, r, 0.12 + 0.03 * S(A * 3 + i), [1, 0.75, 0.35]]); if (br > 0.02) l[0] = [lx, ly, 620, 0.3 * br, lc];
    e.velo = { osc: 0.2 - 0.06 * fi, luces: l };
  },
};
const N_ = (...l) => l.flat();
export const ESCENAS = [[molino, n(1, 5)], [botas, N_(n(6, 8), n(63, 66), 9)], [conejos, N_(n(10, 12), 67, 68, 13, 14)], [tejados, n(69, 74)], [regalo, N_(n(15, 19), n(57, 62))], [rio, N_(n(20, 22), 75, 76, 23, 24)], [verdad, n(25, 30)], [valle, N_(31, 77, 78, n(32, 34), 79, 35)], [castillo, n(36, 40)], [magia, N_(41, 42, 80, 81, 43)], [revuelto, n(82, 87)], [torre, n(88, 94)], [raton, N_(95, n(44, 47))], [horno, N_(48, n(96, 102))], [banquete, N_(n(49, 53), 103, n(54, 56))]];
