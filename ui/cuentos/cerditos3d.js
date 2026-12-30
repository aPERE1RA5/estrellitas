// Tres escenas de Los tres cerditos con la casa en 3D: se levanta ladrillo a ladrillo, vuela en haces de paja y se cae tabla a tabla. El motor las usa en lugar de las de cerditos.js
// (`en3d`) si llegan sus archivos (cuentos/cerditos/c3-*); si no (sin internet, con el cuento descargado de antes), se cuenta la de siempre. `datos` y `hoja` los pone el motor.
import { su, mez, lim } from './motor.js';
import { anda, TODO, sombra, reparte, enSuelo, vuelan, sueltos, hojas, polvo, pisa, humo } from './figuras.js';
import { soplo, cataplum, ladrillos, fig, F, VIENTO_ARBOLES, VENTANAS, LADRILLOS, cerdito, lobo, infla, soplido, soplaTu, rafaga, llega } from './cerditos.js';
import { crearPaja, crearCasa } from './casas3d.js';
const S = Math.sin;

// ---------------------------------------------------------------- 5. La casa de paja
let CASA = null;
export const paja3 = {
  ...soplo, archivo: 'c3-paja', imgs: soplo.imgs.filter((n) => !/^P-t\d/.test(n)),
  prepara(e) { soplo.prepara(e); e.est.px = 470; CASA = crearPaja(e.gl, { ...paja3.datos, hoja: paja3.hoja }); CASA.nuevo(); },
  fin() { CASA?.fin(); CASA = null; },
  async guion(e) {
    const s = e.est; e.son.golpe(); e.camara(1480, 720, 1.45, 3.4); await e.di(17); await e.hasta(() => s.lx <= 0); e.sor.push(lobo(e, 1540, 700, 230)); for (let i = 0; i < 3; i++) { s.toc = e.A; e.son.toc(); await e.espera(0.32); } await e.di(18);
    e.marca('asoma'); e.sor.push(cerdito(e, 'Pequeño', 915, 750, 120)); e.son.coge(); e.camara(960, 760, 2, 1.2); await e.di(19); e.camara(1440, 640, 1.7, 1.2); await e.di(20);
    e.marca('coge'); e.camara(1520, 740, 1.5, 1.2); const f = e.di(21); await infla(e, 4, [1540, 750]); await f; await soplaTu(e, [1540, 750]);
    e.marca('sopla'); e.sor.length = 4; s.aire = 0; soplido(e, 3); e.tiembla(0.7); e.camara(1050, 640, 1.02, 0.8); const suena = async () => {
      const a = async (t, f2) => { await e.hasta(() => e.de('sopla') >= t); f2(); }; await a(0.5, () => { e.son.raja(); }); await a(0.95, () => { e.tiembla(1.1); e.son.hojas(); e.son.raja(); }); await a(1.35, () => { e.son.aire(1); e.son.hojas(); }); await a(1.9, () => { e.tiembla(0.9); e.son.raja(); e.son.hojas(); }); await a(2.5, () => { e.son.hojas(); }); await a(3.05, () => { e.son.clonc(); }); await a(3.4, () => { e.son.clonc(); e.tiembla(0.4); });
      await a(3.5, () => { e.camara(1130, 780, 1.45, 0.9); }); await a(3.65, () => { e.son.chirria(); }); await a(4.72, () => { e.son.cae(); e.son.golpe(); e.son.clonc(); e.tiembla(1.4); for (let i = 0; i < 14; i++) e.nace({ x: 1240 + Math.random() * 260, y: 1010 + Math.random() * 70, vx: Math.random() * 260 - 130, vy: -40 - Math.random() * 50, vida: 1.1, tam: 60 + Math.random() * 50, crece: 1.6, tipo: 0, suma: 0, color: [0.86, 0.76, 0.56], fuerza: 0.6 }); });
    }; const q = suena(); await e.di(22); await q; await e.espera(0.7);
    e.marca('huye'); e.son.oink(1.45); e.camara(560, 800, 1.35, 1.4); await e.di(23); await e.hasta(() => s.px < -760);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, so = e.de('sopla'), co = e.k('coge', 0, 0.3), ks = e.k('sopla', 0, 0.2), tira = so > 0 ? su(0, 0.3, so) * (1 - su(3, 3.6, so)) : 0, v = 1 + 1.4 * e.k('coge', 0, 1) + 3 * tira, cam = e.vista();
    if (so < 0) e.pinta('P-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, v) }); else {
      e.pinta('P-prado-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, v) }); if (so < 0.9) e.pinta('P-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, v), al: 1 - su(0.1, 0.9, so) }); CASA.sombras(cam, so);
      if (e.de('huye') < 0 && so > 1.8) { const tm = 5 * S(A * 44), x = s.px; sombra(e, 560 + x, 1003, 130, 0.6 * su(1.8, 2, so)); fig(e, 'P-peqD', null, { x: x + tm, y: -25, al: su(1.8, 2, so) }); }
      CASA.pinta(cam, so, { A, dt, tiembla: tira });
    }
    const as = e.k('asoma', 0, 0.3) * (1 - su(1.8, 2.1, so)); if (as > 0) e.pinta('P-ventana', { al: as, x: so > 0 ? 3 * S(A * 41) : 0, j: [[908, 800, 16, 0, 0, 0, 0, 5 * e.boca('Pequeño')], [908, 760, 50, 0.03 * S(A * 7), 908, 830]] });
    if (e.de('huye') >= 0) { s.px -= 470 * dt; const g = A * 11; pisa(e, 'pp', g); const x = s.px, y = -25 * lim((x + 100) / 570); sombra(e, 560 + x, 1030 + y, 130, 0.6); anda(e, 'pe-corre', -x, 560 + x, 1032 + y, 0.9, { ciclo: 440, espejo: true }); if (Math.random() < dt * 9) e.nace({ x: 640 + x, y: 1020, vx: 90, vy: -30, vida: 0.6, tam: 40, crece: 1.6, tipo: 0, suma: 0, color: [0.85, 0.75, 0.55], fuerza: 0.5 }); }
    s.ai = mez(s.ai, s.aire / 4, 1 - Math.exp(-9 * dt)); const pega = A - (s.toc ?? -9) < 0.16 ? 1 : 0;
    if (co < 1) llega(e, 'P-loboA', 330, { al: 1 - su(0.5, 1, co), x: -8 * pega });
    if (co > 0 && ks < 1) { sombra(e, 1630, 1070, 210, 0.8); fig(e, 'P-loboC', null, { al: su(0, 0.5, co) * (1 - su(0.5, 1, ks)), aire: s.ai, cabeza: -0.12 * s.ai, alto: 1 + 0.03 * s.ai }); }
    if (ks > 0) { sombra(e, 1620, 1010, 230, 0.8); fig(e, 'P-loboD', null, { al: su(0, 0.5, ks), x: -10 * tira + 5 * S(A * 38) * tira, rot: -0.025 * tira }); if (tira > 0.3) rafaga(e, 1235, 555, { lleva: null }); }
    const am = so < 0 ? 1 : 1 - 0.5 * su(1, 3, so); hojas(e, 1.2 * v); e.velo = { osc: 0.42 * am * su(0, 1.5, A), niebla: 0.2 };
  },
};

// ---------------------------------------------------------------- 6. La casa de madera
const AIRE_M = [-0.451, 0.892], ASTILLA = { col: [[0.62, 0.43, 0.22], [0.75, 0.56, 0.32], [0.42, 0.27, 0.13], [0.86, 0.7, 0.45]] };
let MADERA = null;
export const madera3 = {
  ...cataplum, archivo: 'c3-madera', cajas: { 'M-claro-fondo': { de: 'M-fondo', caja: [0, 25, 1988, 1090] } }, imgs: [...cataplum.imgs.filter((n) => !/^M-t\d|M-bosque/.test(n)), 'M-claro-fondo'],
  prepara(e) { cataplum.prepara(e); e.est.t = -1; MADERA = crearCasa(e.gl, { ...madera3.datos, hoja: madera3.hoja, suelo: (x, y) => (x > -0.05 && x < 4.05 && y > -0.05 && y < 6.13 ? 0 : -0.3) }); MADERA.casa(); MADERA.limpia(); },
  fin() { MADERA?.fin(); MADERA = null; },
  async guion(e) {
    const s = e.est; 
      e.camara(1060, 740, 1.75, 2); const f = e.di(24); let t = e.A; const cierra = (i) => { if (s.ve[i]) return; s.ve[i] = t = e.A; e.son.chirria(); setTimeout(() => { e.son.toc(); e.tiembla(0.2); }, 260); };
      e.al = { baja: (x, y) => VENTANAS.forEach(([a, b], i) => { if (Math.hypot(a - x, b - y) < 165) cierra(i); }) };
      await e.hasta(() => { const i = s.ve.findIndex((q) => !q); e.mano = i >= 0 && e.A - t > 2.2 ? VENTANAS[i] : null; if (i >= 0 && e.A - t > 8) cierra(i); return i < 0 && e.A - Math.max(...s.ve) > 0.7; }); e.al = {}; e.mano = null; await f;
      e.marca('viene'); e.son.golpe(); e.camara(1440, 720, 1.4, 1.6); await e.hasta(() => s.lx <= 0); e.sor.push(lobo(e, 1640, 700, 230)); for (let i = 0; i < 3; i++) { s.toc = e.A; e.son.toc(); await e.espera(0.32); } await e.di(25);
      e.camara(1080, 740, 1.9, 1); await e.di(26); e.camara(1500, 640, 1.6, 1.1); await e.di(27);
    e.marca('coge'); e.camara(1560, 720, 1.45, 1); await infla(e, 4, [1570, 730]); await soplaTu(e, [1570, 730]);
    e.marca('sopla'); e.sor.length = 4; s.aire = 0; soplido(e, 1.8); e.tiembla(0.6); e.camara(1130, 640, 1.06, 0.8); const g = e.di(28); await e.espera(0.35); e.son.raja(); e.son.chirria(); await e.espera(1.95); s.otra = e.A; soplido(e, 2.6); e.tiembla(0.9); e.son.raja(); await e.espera(0.5); e.son.chirria(); await g;
    e.marca('cae'); s.t = 0; const a = async (t, f) => { await e.hasta(() => s.t >= t); f(); }, polvo_ = (n, z = 1) => { for (let i = 0; i < n; i++) e.nace({ x: 700 + Math.random() * 950, y: 840 + Math.random() * 150, vx: Math.random() * 340 - 170, vy: -50 - Math.random() * 90, vida: 1.7, tam: 100 + Math.random() * 90, crece: 1.5, tipo: 0, suma: 0, color: [0.8, 0.72, 0.58], fuerza: 0.5 * z }); };
    const suena = (async () => { for (let i = 0; i < 6; i++) await a(0.6 + i * 0.11, () => e.son.clonc()); await a(1.3, () => { e.son.raja(); e.tiembla(0.8); }); await a(1.62, () => { e.son.golpe(); e.son.cae(); e.tiembla(1.6); polvo_(26); }); for (let i = 0; i < 5; i++) await a(1.75 + i * 0.13, () => { e.son.clonc(); polvo_(5, 0.8); }); await a(2.1, () => e.camara(1080, 780, 1.42, 1)); await a(2.45, () => e.son.chirria()); await a(3.3, () => { e.son.cae(); e.son.golpe(); e.tiembla(0.9); for (let i = 0; i < 10; i++) e.nace({ x: 900 + Math.random() * 260, y: 985 + Math.random() * 40, vx: Math.random() * 260 - 130, vy: -40 - Math.random() * 50, vida: 1.1, tam: 60 + Math.random() * 50, crece: 1.6, tipo: 0, suma: 0, color: [0.82, 0.74, 0.6], fuerza: 0.6 }); }); })();
    await a(1.25, () => {}); await e.di(29); await suena; await e.espera(0.8); e.son.oink(1.45); e.son.oink(1.2); s.px = 0; e.marca('huyen'); e.camara(620, 800, 1.3, 1.3); await e.hasta(() => s.px < -1320);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, so = e.de('sopla'), ca = e.de('cae'), co = e.k('coge', 0, 0.3), ks = e.k('sopla', 0, 0.2), hu = e.de('huyen'), r1 = so > 0 ? su(0, 0.3, so) * (1 - su(1.5, 1.9, so)) : 0; if (ca >= 0) s.t += dt; const t = s.t, r2 = s.otra ? su(0, 0.3, A - s.otra) * (1 - su(1.5, 2, t)) : 0, tira = Math.max(r1, r2), v = 1.3 + 3 * tira, cam = e.vista(), M = MADERA;
    if (so < 0.6) e.pinta('M-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, v) }); if (so >= 0) { e.pinta('M-claro-fondo', { caja: TODO, al: su(0, 0.5, so), j: VIENTO_ARBOLES(A, v) }); }
    if (so < 0) {
      e.pinta('M-ventIzq', { j: [[866, 780, 12, 0, 0, 0, 0, 4 * e.boca('Pequeño')], [866, 740, 40, 0.03 * S(A * 6), 866, 800]] }); e.pinta('M-ventDer', { j: [[1258, 782, 12, 0, 0, 0, 0, 4 * e.boca('Mediano')], [1255, 740, 45, 0.03 * S(A * 6 + 2), 1255, 810]] });
      const hm = e.boca('Mediano'); ['Izq', 'Der'].forEach((l, i) => { if (s.ve[i]) e.pinta(`M-cierra${l}`, { x: i ? 5 * hm * S(A * 40) : 0, al: su(0.12, 0.3, A - s.ve[i]) }); else if (A > 0.8) e.veladura({ luces: [[...VENTANAS[i], 90, 0.14 + 0.08 * S(A * 5 + i), [1, 0.8, 0.35]]] }); });
    } else {
      if (ca >= 0) { M.vuelo(madera3.datos.cae, t); const su_ = madera3.datos.cae.suelta; s.van ??= new Set(); su_.forEach((z, i) => { if (t >= z && !s.van.has(i)) { s.van.add(i); M.suelta([...M.pose.subarray(i * 8, i * 8 + 3)], M.tipo[i] === 'teja' ? 1 : 3, ASTILLA); } }); }
      else { // tiembla: se tuerce y cruje; las tejas aletean en oleadas
        M.tuerce(0.022 * r1 * S(A * 9) + 0.03 * r1 + r2 * (0.035 + 0.03 * S(A * 8)), AIRE_M); const P = M.pose; for (let i = 0; i < M.n; i++) { const q = i * 8, w = tira * (M.tipo[i] === 'teja' ? 1 : 0.25); P[q] += 0.012 * w * S(A * 43 + i); P[q + 1] += 0.012 * w * S(A * 39 + i * 2); if (M.tipo[i] === 'teja') { const o = Math.max(0, S(A * 7 - P[q + 1] * 1.4 + i * 0.35)) ** 3; P[q + 2] += 0.07 * o * w; P[q + 4] -= 0.09 * o * w; } if (tira > 0.4 && Math.random() < dt * 0.12) M.suelta([P[q], P[q + 1], P[q + 2]], 1, ASTILLA); }
      }
      if (ca >= 0) M.sombras(cam, 0.4 * su(1.2, 2, t));
      if (t > 1.9 && hu < 0) { const a = su(1.95, 2.3, t), tm = 4 * S(A * 44); [['M-peqD', 960, 940, 0.6, 1], ['M-medD', 1130, 950, 0.66, -1]].forEach(([id, x, y, k, l]) => { const [px, py] = F[id].p; sombra(e, x, y, 100 * k, 0.5 * a); fig(e, id, null, { x: x - px + tm * l, y: y - py, esc: k, al: a }); }); }
      M.pinta(cam, dt);
    }
    if (hu >= 0) { s.px -= 430 * dt; const g = A * 11; pisa(e, 'pp', g); [['M-medD', 1130, 950, 0.66, 0], ['M-peqD', 960, 940, 0.6, 1]].forEach(([id, x0, y0, k0, fa]) => { const [px, py] = F[id].p, u = su(0, 420, -s.px), k = mez(k0, 1, u), x = x0 + s.px, y = mez(y0, 1035, u); sombra(e, x, y, 125 * k, 0.5); const c = (id === 'M-medD' ? 0.86 : 0.8) * k; void px; void py; anda(e, id === 'M-medD' ? 'me-corre' : 'pe-corre', fa * 90 - s.px, x, y, c, { ciclo: 440, espejo: true }); if (Math.random() < dt * 6) e.nace({ x: x + 60, y, vx: 90, vy: -30, vida: 0.6, tam: 40, crece: 1.6, tipo: 0, suma: 0, color: [0.82, 0.74, 0.58], fuerza: 0.45 }); }); }
    e.pinta('M-tronco'); s.ai = mez(s.ai, s.aire / 4, 1 - Math.exp(-9 * dt)); const pega = A - (s.toc ?? -9) < 0.16 ? 1 : 0;
    if (e.de('viene') >= 0 && co < 1) llega(e, 'P-loboA', 330, { al: 1 - su(0.5, 1, co), x: 105 - 8 * pega });
    if (co > 0 && ks < 1) { sombra(e, 1680, 1060, 210, 0.7); fig(e, 'M-loboC', null, { al: su(0, 0.5, co) * (1 - su(0.5, 1, ks)), aire: s.ai, cabeza: -0.12 * s.ai, alto: 1 + 0.03 * s.ai }); }
    if (ks > 0) { sombra(e, 1710, 1005, 230, 0.8); fig(e, 'M-loboD', null, { al: su(0, 0.5, ks), x: -10 * tira + 5 * S(A * 38) * tira, rot: -0.025 * tira }); if (tira > 0.3) rafaga(e, 1350, 500, { lleva: [0.45, 0.5, 0.2] }); }
    hojas(e, 1.4 * v); e.velo = { osc: 0.62, niebla: 0.3, luces: [[1000, 420, 520, 0.16, [1, 0.5, 0.2]], [862, 742, 80, so < 0 && !s.ve[0] ? 0.12 : 0, [1, 0.8, 0.4]]] };
  },
};

// ---------------------------------------------------------------- 4. La casa de ladrillos
const MORTERO = { col: [[0.78, 0.68, 0.6], [0.86, 0.78, 0.7], [0.66, 0.57, 0.5]], l: [0.012, 0.035], w: [0.012, 0.03], f: 0.4 }, DIA = 2.5, FIN = 3.7; // lo que dura cada día y lo que tarda el tejado
const planea = (C) => { // cuándo y desde dónde llega cada pieza: [etapa, segundo, altura, giros, lado]
  const D = ladrillos3.datos.malla, mia = new Map(D.ella.map((i, k) => [i, k])), al = (i) => C.centro[i][2], r = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return x - Math.floor(x); };
  return C.tipo.map((t, i) => {
    const z = al(i), y = C.centro[i][1], g = [0, 1, 2].map((k) => (r(i, k) - 0.5) * 1.6); if (mia.has(i)) return { mia: mia.get(i) };
    if (/ladrillo|piedra|atras|dentro/.test(t)) { if (z < 0.28 || (t === 'dentro' && z < 0.3)) return { e: 0 }; const d = z < 1.15 ? 0 : z < 2.3 ? 1 : 2, u = [(z - 0.28) / 0.87, (z - 1.15) / 1.15, (z - 2.3) / 3.6][d]; return { e: 1, t: d * DIA + (t === 'dentro' ? 0.5 : 0.15) + (lim(u) * 0.78 + r(i, 3) * 0.12) * (DIA - 0.75), h: t === 'dentro' ? 0 : 0.9 + r(i, 4) * 0.7, g: t === 'dentro' ? null : g, q: t === 'dentro' ? 0.3 : 1 }; }
    if (t === 'viga' && D.cara[i] === 'WL') return { e: 2, t: 0.1 + r(i, 3) * 0.3, h: 1.2, g: g.map((x) => x * 0.3) };
    if (t === 'viga') return { e: 2, t: 0.35, h: 1.6, g: g.map((x) => x * 0.2) };
    if (t === 'teja') { const f = Math.max(0, Math.floor((z - 2.4) / 0.3)); return { e: 2, t: 0.6 + f * 0.24 + (y / 7.4) * 0.34 + r(i, 3) * 0.05, h: 0.8, g: g.map((x) => x * 0.8), teja: 1 }; }
    if (t === 'cumbre' || t === 'plomo') return { e: 2, t: 2.55 + (y / 7.4) * 0.5, h: 0.7, g: g.map((x) => x * 0.6) };
    return { e: 2, t: { puerta: 0.5, cristal: 0.9, poyo: 0.7, hoja: 1.25 }[t] + r(i, 3) * 0.15, h: 0, sale: 0.9 }; // puerta y ventanas entran desde delante
  });
};
let OBRA = null;
export const ladrillos3 = {
  ...ladrillos, archivo: 'c3-ladrillos', cajas: { 'L-prado-fondo': { de: 'L-fondo', caja: [568, 136, 1676, 1000] }, 'L-delante': [567, 817, 1621, 1004], 'L-andamio': [559, 485, 991, 1028], 'L-monton': [578, 899, 1242, 1042] }, imgs: [...ladrillos.imgs.filter((n) => !/media|tocho/.test(n)), 'L-prado-fondo', 'L-delante', 'L-andamio', 'L-monton'], camara: [900, 700, 1.05],
  prepara(e) {
    ladrillos.prepara(e); const s = e.est; OBRA = crearCasa(e.gl, { ...ladrillos3.datos, hoja: ladrillos3.hoja, suelo: () => 0 }); s.plan = planea(OBRA); s.o = 0; s.f = -1; s.puso = []; s.van = new Set(); s.son = 0; OBRA.limpia();
    const L = LADRILLOS.map((c, i) => ({ ...c, x: 720 + (i % 4) * 165 + (i > 3 ? 50 : 0), y: i > 3 ? 1255 : 1150 })); s.la = enSuelo(L); s.hueco = (n) => OBRA.enLamina(OBRA.centro[ladrillos3.datos.malla.ella[Math.min(7, n)]]).slice(0, 2);
  },
  fin() { OBRA?.fin(); OBRA = null; },
  async guion(e) {
    const s = e.est; e.marca('obra'); e.camara(930, 640, 1.18, 7); const f = e.di(12); await f; await e.hasta(() => s.o >= DIA * 3 + 0.3); await e.espera(0.4); e.camara(1640, 800, 1.9, 1.6); await e.di(13); e.camara(560, 860, 1.7, 1.6); await e.di(14);
    e.arriba(true); e.marca('coge'); e.camara(1010, 965, 1.55, 1.6); let cuenta = e.di(15), van = 0; s.uno = () => { const q = 51 + van++; cuenta = cuenta.then(() => e.di(q)); };
    await reparte(e, s.la, { a: (c) => s.hueco(c.n ?? s.la.filter((q) => q.n !== undefined).length), cerca: 330, radio: 95 }); await cuenta; await cuenta; e.arriba(false);
    e.marca('listo'); s.f = 0; s.son = 0; e.son.brillo(); e.camara(1080, 600, 1.12, 1.4); await e.hasta(() => s.f >= FIN); e.son.brillo(); e.chispas(1120, 520, 40, { v: 620 }); e.sor.push(humo(e, 850, 170, 140)); e.camara(1000, 666, 1, 1.6); await e.espera(1.6);
    e.marca('ojos'); e.sor = [cerdito(e, 'Mayor', 470, 860, 190)]; e.son.callan(); e.son.cama('viento', 0.1); setTimeout(() => e.son.golpe(), 400); e.camara(420, 620, 1.7, 5); await e.di(16); await e.espera(0.4);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, C = OBRA, P = C.pose, o = e.k('ojos', 0, 2.2), li = su(FIN - 0.35, FIN, s.f), quita = su(0, 0.7, s.f); if (e.de('obra') > 0.3 && s.o < 99) s.o += dt; if (s.f >= 0) s.f += dt;
    const noche = s.o < DIA * 3 ? su(0.8, 0.95, (s.o / DIA) % 1) * (1 - 0) + (s.o > DIA ? 1 - su(0, 0.14, (s.o / DIA) % 1) : 0) : 0, tono = [1 - 0.42 * noche, 1 - 0.36 * noche, 1 - 0.16 * noche], tono2 = { bri: -0.2 * noche };
    if (li < 1) {
      e.pinta('L-prado-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, 1) }); C.casa();
      s.plan.forEach((p, i) => { const q = i * 8; let t = p.e === 0 ? 9 : p.e === 1 ? s.o - p.t : p.e === 2 ? (s.f < 0 ? -1 : s.f - p.t) : s.puso[p.mia] ? A - s.puso[p.mia] : -1; if (t <= 0) { P[q + 7] = 0; return; }
        if (p.mia !== undefined) { const k = su(0, 0.22, t); P[q] -= 0.22 * (1 - k); return; } const cae = 0.34, k = lim(t / cae); if (k < 1) { const u = 1 - k * k; if (p.sale) P[q] -= p.sale * (1 - su(0, 1, k)); else { P[q + 2] += p.h * u; if (p.teja) P[q] -= 0.35 * u; } if (p.g) for (let j = 0; j < 3; j++) P[q + 3 + j] = p.g[j] * u * 0.5; P[q + 7] = Math.min(1, k * 5); return; }
        if (t < cae + 0.3) P[q + 2] += 0.05 * Math.sin(Math.min(1, (t - cae) / 0.2) * Math.PI) * (p.sale ? 0 : 1); // un botecito al llegar
        if (!s.van.has(i) && p.e) { s.van.add(i); if (A > s.son + (p.e === 1 ? 0.13 : 0.075) && p.q !== 0.3) { s.son = A; (p.teja ? e.son.clonc : p.sale ? e.son.toc : e.son.clonc)(); if (p.e === 1) C.suelta(C.centro[i], 3, MORTERO); } } });
      C.pinta(e.vista(), dt, tono); e.pinta('L-delante', tono2); if (quita < 1) { e.pinta('L-andamio', { y: 60 * quita, al: 1 - quita, ...tono2 }); e.pinta('L-monton', { al: 1 - quita, ...tono2 }); }
    }
    if (li > 0) e.pinta('L-fondo', { caja: TODO, al: li, j: VIENTO_ARBOLES(A, 1 + o) });
    const b = (A * 0.55) % 2, v = b < 1 ? b : 2 - b, al = 1 - o; sombra(e, 1730, 915, 62, 0.6 * al); sombra(e, 1870, 918, 62, 0.6 * al); fig(e, 'L-peqA', 'Pequeño', { al, y: -10 * Math.abs(S(A * 3)) }); fig(e, 'L-medA', 'Mediano', { al, y: -10 * Math.abs(S(A * 3 + 1)) }); e.pinta('L-pelota', { px: 1799, py: 900, x: mez(-24, 24, v), y: -150 * S(v * Math.PI) - 20, rot: A * 3, al });
    const hay = s.la.filter((c) => c.en === 'dentro'), tr = s.o < DIA * 3 ? -7 * Math.abs(S(A * 7)) * (1 - noche) : 0, fin = su(0.5, 1, li); fig(e, 'L-mayA', 'Mayor', { al: 1 - fin, y: hay.length && A - hay.at(-1).t < 0.4 ? -8 : tr }); fig(e, 'L-mayC', 'Mayor', { al: su(0, 0.5, li) });
    vuelan(e, s.la, (c) => { s.puso[c.n] = A; const i = ladrillos3.datos.malla.ella[c.n], [x, y] = s.hueco(c.n); C.suelta([C.centro[i][0] - 0.12, C.centro[i][1], C.centro[i][2]], 9, MORTERO); e.son.clonc(); e.chispas(x, y, 9, { v: 160 }); s.uno(); }, 90); sueltos(e, s.la, 'coge', () => 0.42);
    if (A > s.pio && !o) { s.pio = A + 3 + Math.random() * 5; e.son.pio(0.9); } hojas(e); if (!o) polvo(e);
    const van = s.la.filter((q) => q.n !== undefined).length, pide = e.de('coge') > 0.5 && s.f < 0 && van < 8 ? [[...s.hueco(van), 46, 0.3 + 0.16 * S(A * 4), [1, 0.85, 0.4]]] : [], par = (A % 3.4) < 0.14 ? 0 : 1, so = lim((s.o / DIA) % 1), dia = s.o < DIA * 3;
    e.velo = { osc: 0.95 * o + 0.62 * noche, niebla: 0.3 * o, rayo: [100, 40, dia ? mez(0.05, 0.6, so) : 0.3, 1.05], rayoc: [1, 0.88, 0.58, 0.14 * (1 - o) * (1 - noche)], ojos: [306, 600, 21, e.k('ojos', 1.2, 2.2) * par], luces: [[1330, 760, 190, 0.18 * o, [1, 0.72, 0.3]], ...pide] };
  },
};
