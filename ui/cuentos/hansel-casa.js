// Hansel y Gretel, escenas 6 a 10: dentro de la casa de dulce. Recibe de hansel.js cómo se pinta a cada uno (`nino`, `camina`, `ave`).
import { su, mez, lim } from './motor.js';
import { petalos, tilin, humo, luciernagas, sombra, cosa, medida, anda, pisa, pulsa, reparte, enSuelo, vuelan, sueltos, gracia, salto, n } from './figuras.js';
const S = Math.sin, azar = Math.random, LARGA = 2370, CAJA = [0, 0, LARGA, 1333], MIGA = [0.72, 0.42, 0.18];

/** Una jaula colgada de su cadena, con quien esté dentro. (x, y) = el centro de su suelo. */
export function jaula(e, x, y, alto, dentro, { abierta = false, rot = 0, techo = -20 } = {}) {
  const id = abierta ? 'o-jaulaB' : 'o-jaula', k = alto / 759, w = medida(e, id)[2] * k, x0 = x - 240 * k, caja = [x0, y - alto, x0 + w, y], o = { caja, px: x, py: techo, rot }, g = 27, h = g * 76 / 26;
  for (let b = y - alto + 12; b > techo; b -= h) e.pinta('o-cadena', { caja: [x - g / 2, b - h, x + g / 2, b], px: x, py: techo, rot });
  e.pinta(id, o); dentro?.(x + (y - techo) * -S(rot) * 0.96, y - 46 * k, rot); e.pinta(`${id}F`, o);
}
/** Las cosas con luz propia que hay por el aire de la cocina. */
const pavesas = (e, x, y, w, color = [0.75, 0.35, 1]) => { if (azar() < e.dt * 14) e.nace({ x: x + (azar() < 0.5 ? -1 : 1) * w * (0.36 + 0.2 * azar()), y, vx: azar() * 40 - 20, vy: -120 - azar() * 120, vida: 1.6, tam: 14 + azar() * 14, tipo: 0, color, fuerza: 0.8, onda: 1 + azar() * 6 }); };

export function crearCasa({ nino, camina, ave }) {
  // ---------------------------------------------------------------- 6. La casa de dulce
  // cada dulce: dónde está, su ancho, cuánto aguanta antes de soltarse y qué se ve al final
  const DULCES = [{ id: 'y-galleta', aguanta: 130, tras: 'x-galletaB', tam: 200, quien: 'h' }, { id: 'y-nata', aguanta: 190, quien: 'g' }, { id: 'y-gelatina', aguanta: 210, quien: 'h' }, { id: 'y-cristal', aguanta: 90, tras: 'x-cristalB', tam: 170, quien: 'g' },
    { id: 'y-regaliz', aguanta: 330, quien: 'g' }, { id: 'y-choco', aguanta: 110, tras: 'x-chocoB', tam: 190, quien: 'h' }]; // recortados de la propia pared (hansel3.py): cada uno sabe su sitio y deja su hueco (y-…H)
  const NIN = { h: [1330, 1372, 560], g: [960, 1378, 565] }, BO = { h: [1330, 990], g: [960, 980] }, VALLA = [[300, 'j-2', 1215, 300], [560, 'j-5', 1215, 300], [170, 'j-1', 1330, 330], [430, 'j-3', 1330, 330], [690, 'j-4', 1330, 330]], ENTERA = [[335, 'j-1'], [480, 'j-2'], [625, 'j-3'], [1790, 'j-4'], [1935, 'j-5']]; // las cinco galletas, delante de la valla: son los niños que la bruja ya ha hechizado
  const dulce = {
    ancho: LARGA, imgs: ['f-casa', 'f-pared', 'd-espalda', ...DULCES.flatMap((d) => [d.id, `${d.id}H`, ...(d.tras ? [d.tras] : [])]), 'o-halo', 'j-1', 'j-2', 'j-3', 'j-4', 'j-5', 'g-senala', 'g-come', 'g-susto', 'g-nose', 'h-punos', 'h-come', 'd-miedo'],
    camara: [1185, 666, 1],
    prepara(e) {
      e.est = { d: DULCES.map((c) => { const [a, b, p, q] = e.cajas[c.id]; return { ...c, x: (a + p) / 2, y: (b + q) / 2, w: p - a, h: q - b }; }).map((c) => ({ ...c, dx: 0, dy: 0, en: 'puesto', t: -9 })), com: { h: -9, g: -9 }, llora: 0 };
      e.sor = [tilin(e, 2100, 900, 110, [330, 392, 494]), petalos(e, 1410, 520, 70, [1, 0.35, 0.3]), petalos(e, 1410, 700, 70, [0.4, 0.8, 0.3]), petalos(e, 1690, 930, 80, [1, 0.3, 0.35]), petalos(e, 180, 740, 90, [0.7, 0.4, 0.9]), petalos(e, 1780, 560, 80, [0.6, 0.35, 0.8])];
    },
    async guion(e) {
      const s = e.est; let c = null, m = s.d[0]; e.son.brillo(); e.camara(1185, 720, 1.12, 5); await e.espera(1.4); await e.di(109); e.camara(1185, 800, 2.1, 1.7); await e.espera(1.1); e.marca('cerca'); await e.espera(0.55); e.camara(1100, 700, 1.05, 0.05); e.marca('pared'); e.sigue = () => { const [, , a, b] = e.vista(); return a > b ? [mez(1130, m.x, 0.42), 650, 1.04] : [mez(m.x, NIN[m.quien][0], 0.5), 700, 1]; }; await e.di(27); let t = e.A, van = 0, habla = Promise.resolve();
      const suelta = (d) => {
        d.en = 'boca'; d.t = e.A; d.ini = [d.x + d.dx, d.y + d.dy]; if (c === d) c = null; van++; const [x, y] = d.ini;
        if (d.id === 'y-regaliz') { e.son.tiron(); e.son.chasca(); } else if (d.id === 'y-gelatina') { e.son.plop(); e.son.barro(); } else if (d.id === 'y-nata') { e.son.plop(); e.son.resbala(); } else if (d.id === 'y-cristal') { e.son.raja(); e.son.brillo(); } else { e.son.cruje(); e.son.chasca(); }
        e.chispas(x, y, 14, { tipo: 0, suma: 0, color: { 'y-nata': [1, 0.98, 0.94], 'y-gelatina': [0.6, 0.35, 0.75], 'y-cristal': [1, 0.55, 0.15], 'y-regaliz': [0.15, 0.13, 0.15], 'y-choco': [0.35, 0.18, 0.09] }[d.id] || MIGA, v: 280, tam: 15, g: 900 });
        if (d.id === 'y-galleta') habla = habla.then(() => e.di(28)); if (d.id === 'y-cristal') habla = habla.then(() => e.di(29));
      };
      const quedan = () => s.d.filter((d) => d.en === 'puesto');
      e.al = {
        baja: (x, y) => { c = quedan().map((d) => [Math.hypot(d.x - x, d.y - y), d]).filter(([q, d]) => q < Math.max(d.w, d.h) * 0.5 + 45).sort((a, b) => a[0] - b[0])[0]?.[1] || null; if (c) { c.g = [x, y]; c.toque = e.A; e.son.coge(); return true; } },
        mueve: (x, y) => { if (!c) return; if (e.lejos(x, y)) t = e.A; c.dx = x - c.g[0]; c.dy = y - c.g[1]; if (Math.hypot(c.dx, c.dy) > c.aguanta) suelta(c); },
        sube: () => { if (c) { c.toca = (c.toca || 0) + 1; c.bota = e.A; if (c.toca >= 2) suelta(c); c = null; } },
      };
      await e.hasta(() => { const d = quedan()[0]; e.mano = d && !c && e.A - t > 4.8 ? [d.x, d.y, ...BO[d.quien].map((v, i) => mez([d.x, d.y][i], v, 0.6))] : null; if (d && !c && e.A - t > 19.2) { suelta(d); t = e.A - 13.44; } if (!c) m = d || m; return !d && e.A - Math.max(...s.d.map((q) => q.t)) > 1.5; });
      e.al = {}; e.mano = null; await habla;
      // el niño de galleta que llora
      e.marca('valla'); e.camara(520, 960, 1.62, 1.8); await e.espera(1.2); await e.di(30); await pulsa(e, 2, [430, 1130], () => { s.llora++; e.son.nota(s.llora === 1 ? 440 : 392, 0.5); e.marca('lagrima'); }, { radio: 230, ayuda: 14, pausa: 0.9 });
      // la puerta
      e.marca('miedo'); e.son.chirria(); e.son.cama('viento', 0.05); e.camara(1560, 800, 1.3, 2.6); e.tiembla(0.4); await e.espera(1.2); e.son.latido(); await e.di(31); e.son.latido(); await e.espera(0.8);
    },
    dibuja(e) {
      const { A, dt } = e, s = e.est, mi = e.k('miedo', 0, 1.6), te = mi * S(A * 31) * 2.2, pa = e.de('pared'); if (pa < 0) { // primero, la casa entera, con ellos dos acercándose por el camino
        e.pinta('f-casa', { caja: CAJA, j: [[190, 250, 190, 0, 0, 0, 5 * S(A * 1.1), 3 * S(A * 1.4)], [2170, 250, 190, 0, 0, 0, 5 * S(A * 1.2 + 1), 3 * S(A * 1.5)], [1060, 200, 130, 0, 0, 0, 9 * S(A * 0.7), 5 * S(A * 0.9)]] });
        ENTERA.forEach(([x, id], i) => { sombra(e, x, 1016, 58, 0.55); nino(e, id, x, 1020, 172, { sin: true, rot: 0.03 * S(A * 1.6 + i * 1.3), bri: 0.05 }); });
        const k = su(0, 6.5, A), y = mez(1330, 1130, k), h = mez(430, 300, k); sombra(e, 1185, y - 4, h * 0.36, 0.6); nino(e, 'd-espalda', 1185, y, h, { sin: true, y: k < 1 ? -6 * Math.abs(S(A * 5)) : 0, rot: k < 1 ? 0.014 * S(A * 5) : 0 });
        if (azar() < dt * 9) e.nace({ x: azar() * LARGA, y: 150 + azar() * 900, vx: 8, vy: 14, vida: 4, tam: 9 + azar() * 12, tipo: azar() < 0.3 ? 1 : 0, color: [1, 0.92, 0.65], fuerza: 0.8, onda: 1 + azar() * 6 });
        e.velo = { osc: 0.02, fin: su(0, 0.5, e.de('cerca')), rayo: [700, -100, 0.5, 0.8], rayoc: [1, 0.85, 0.6, 0.14], luces: [[1185, 780, 520, 0.08, [1, 0.8, 0.5]]] }; return;
      }
      e.pinta('f-pared', { caja: CAJA, j: [[2240, 860, 420, 0, 0, 0, te * 1.6, 0], [170, 300, 110, 0, 0, 0, 0, 3 * S(A * 1.2)], [920, 330, 110, 0, 0, 0, 0, 3 * S(A * 1.5)]] });
      VALLA.forEach(([x, id, y, h], i) => { const ll = i === 3 ? e.de('lagrima') : -1; sombra(e, x, y - 4, 130, 0.6); nino(e, id, x, y, h, { sin: true, rot: 0.012 * S(A * 1.4 + i) + (ll >= 0 && ll < 0.8 ? 0.03 * S(ll * 26) : 0), bri: i === 3 && e.de('valla') >= 0 && e.de('lagrima') < 0 ? 0.06 * (1 + S(A * 5)) : 0 }); });
      if (e.de('lagrima') >= 0 && azar() < dt * 5) e.nace({ x: 468, y: 1092, vx: 4, vy: 30, g: 420, vida: 0.8, tam: 17, tipo: 0, suma: 0, color: [0.75, 0.9, 1] });
      // los dulces en la pared: mientras se cogen, la pared se apaga un poco y los que quedan brillan
      const qu = e.de('valla') < 0 ? s.d.filter((d) => d.en === 'puesto') : []; s.osc = mez(s.osc ?? 0, qu.length ? 1 : 0, 1 - Math.exp(-dt * 2)); if (s.osc > 0.01) e.pinta('negro', { caja: CAJA, al: 0.4 * s.osc });
      for (const d of s.d) {
        const h = d.h; e.pinta(`${d.id}H`, {}); if (d.en === 'puesto') { { const w = Math.max(d.w, h) * (1.9 + 0.2 * S(A * 3 + d.x)); e.pinta('o-halo', { caja: [d.x - w / 2, d.y - w / 2, d.x + w / 2, d.y + w / 2], al: Math.abs(d.dx) + Math.abs(d.dy) > 4 ? 0.3 : 0.75 + 0.2 * S(A * 3 + d.x) }); }
          const q = Math.hypot(d.dx, d.dy); if (e.al.baja && !(e.dedo && q)) { const k = Math.exp(-dt * 9); d.dx *= k; d.dy *= k; }
          const bo = d.bota ? Math.exp(-5 * (A - d.bota)) * S((A - d.bota) * 24) : 0, av = Math.max(0, S(A * 2.2 - s.d.indexOf(d) * 1.05)) ** 6, bri = 0.12 + 0.24 * av, goma = d.id === 'y-regaliz' || d.id === 'y-gelatina' || d.id === 'y-nata', rot = d.rot || 0;
          if (goma) { const c = Math.cos(-rot), z = S(-rot), lx = d.dx * c - d.dy * z, ly = d.dx * z + d.dy * c, w = d.w; const J = d.id === 'y-regaliz' ? [[d.x + 20, d.y, h * 0.5, 0, 0, 0, lx, ly, 1]] : [[d.x, d.y + h * 0.1, w * 0.62, 0, 0, 0, lx * 0.92, ly * 0.92, 1 + 0.12 * bo]]; e.pinta(d.id, { caja: [d.x - w / 2, d.y - h / 2, d.x + w / 2, d.y + h / 2], px: d.x, py: d.y, rot, bri, alto: 1 + (d.id === 'y-gelatina' ? 0.05 * S(A * 7) + 0.2 * bo : 0.1 * bo), j: J }); }
          else { const k = Math.min(1, q / d.aguanta), v = q > 4 ? S(A * 60) * 3 * k : 0; if (q > 4) e.pinta('sombra', { caja: [d.x - d.w * 0.5, d.y - h * 0.4, d.x + d.w * 0.62, d.y + h * 0.66], al: 0.5 * k }); cosa(e, d.id, d.x + d.dx * 0.16 + v, d.y + d.dy * 0.16, d.w, { rot: rot + 0.05 * bo + 0.0012 * d.dx + 0.02 * av * S(A * 22), bri }); }
        } else if (d.en === 'boca') {
          const k = (A - d.t) / 0.75, [x, y] = BO[d.quien], id = d.tras || d.id; if (k > 1) { if (!d.dado) { d.dado = 1; s.com[d.quien] = A; e.son.bocado(); setTimeout(() => e.son.bocado(), 260); e.chispas(x, y, 12, { tipo: 0, suma: 0, color: MIGA, v: 200, tam: 11, g: 900 }); } continue; }
          const q = su(0, 1, k); cosa(e, id, mez(d.ini[0], x, q), mez(d.ini[1], y, q) - 90 * S(q * Math.PI), (d.tam || d.w) * mez(1, Math.min(1, 95 / (d.tam || d.w)), q), { rot: (d.rot || 0) * (1 - q) + q * 5 });
        }
      }
      // ellos, de cara al muro
      if (e.de('valla') < 0) for (const q of ['h', 'g']) { const [x, y, h] = NIN[q], c = A - s.com[q], co = c < 1.3; nino(e, `${q}-${co ? 'come' : q === 'h' ? 'punos' : 'senala'}`, x, y, h, { sin: true, quien: q === 'h' ? 'Hansel' : 'Gretel', y: co ? -10 * Math.abs(S(c * 11)) : 0, espejo: q === 'g' && co }); }
      else if (mi < 0.1) nino(e, 'g-nose', 900, 1372, 540, { sin: true, quien: 'Gretel', espejo: true }); else nino(e, 'd-miedo', 1330, 1380, 570, { sin: true, rot: 0.008 * S(A * 23) });
      e.velo = { fin: 1 - su(0, 0.6, pa), osc: 0.02 + 0.42 * mi, rayo: [300, -100, -0.6, 0.8], rayoc: [1, 0.9, 0.6, 0.12 * (1 - mi)], ojos: mi ? [2190, 700, 34, 0.9 * su(1.2, 2.2, e.de('miedo'))] : [0, 0, 1, 0], luces: qu.length ? qu.slice(0, 4).map((d) => [d.x, d.y, Math.max(d.w, d.h) * 0.75, 0.2 + 0.1 * S(A * 3 + d.x), [1, 0.85, 0.5]]) : [[540, 740, 260, 0.1, [1, 0.7, 0.3]]] };
    },
  };

  // ---------------------------------------------------------------- 7. La viejecita
  const PLATOS = enSuelo([{ id: 'o-tortitas', x: 1585, y: 662, w: 118 }, { id: 'o-tortitas', x: 1702, y: 660, w: 118 }, { id: 'o-tortitas', x: 1818, y: 662, w: 118 }]), MESA = [[505, 945], [640, 965], [775, 940]];
  const sombraB = (e, id, x, y, alto, al, o = {}) => { const [, , a, b] = medida(e, id), w = alto * a / b; e.pinta(id, { caja: [x - w / 2, y - alto, x + w / 2, y], px: x, py: y, al, bri: -1, ...o }); };
  const vieja = {
    ancho: LARGA, imgs: ['f-sala', 'q-merienda', 'o-tortitas', 'o-vela', 'a-frente', 'a-lado', 'a-tortitas', 'so-1', 'so-2', 'so-3', 'd-mano', 'd-miedo', 'g-senala', 'h-punos'],
    camara: [1500, 760, 1.1],
    prepara(e) {
      e.est = { pl: PLATOS.map((c) => ({ ...c })), vx: 700, an: 0, vela: null };
      e.sor = [tilin(e, 420, 640, 110), petalos(e, 110, 760, 110, [1, 0.5, 0.7]), petalos(e, 130, 430, 100, [0.5, 0.7, 1]), tilin(e, 850, 400, 100, [659, 784, 988]), tilin(e, 1530, 400, 100, [587, 740, 880]), petalos(e, 1430, 1130, 200, [1, 0.6, 0.3], 22)];
    },
    async guion(e) {
      const s = e.est; e.camara(1700, 800, 1.2, 4); await e.di(32); e.marca('sirve'); e.camara(1160, 760, 1.12, 2.4); await e.di(97);
      await reparte(e, s.pl, { a: (c) => MESA[c.n ?? 1], radio: 100, ayuda: 19, cerca: 260 }); await e.di(33); e.marca('come'); e.son.brillo(); e.camara(680, 820, 1.6, 2.2); await e.espera(1.6); e.son.bocado(); await e.di(34); e.son.bocado();
      // la sombra
      e.marca('oscuro'); e.son.latido(); await e.espera(0.8); await e.di(35); e.camara(930, 780, 1.18, 2); const di36 = e.di(36); let t = e.A - 1, suj = false; const va = (x) => { const v = Math.max(440, Math.min(860, x)); const d = Math.abs(v - s.vx); s.an += d; s.vx = v; if (d > 4) t = e.A; };
      e.al = { baja: (x, y) => { if (Math.hypot(x - s.vx, y - 880) < 260) { suj = true; e.son.coge(); return true; } }, mueve: (x) => { if (suj) va(x); }, sube: () => { suj = false; } };
      let paso = 0; await e.hasta(() => { e.mano = !suj && e.A - t > 4.4 ? [s.vx, 880, s.vx > 640 ? 460 : 840, 880] : null; if (!suj && e.A - t > 16.8) { const v = 650 + 200 * S((e.A - t - 16.8) * 1.6); s.an += Math.abs(v - s.vx); s.vx = v; } const p = Math.floor(s.an / 330); if (p !== paso) { paso = p; e.son.latido(); if (p === 2) e.son.chirria(); } return s.an > 1300; });
      e.al = {}; e.mano = null; await di36; e.marca('sola'); e.son.ruge(); e.camara(1080, 720, 1.05, 1.6); e.son.latido(); await e.espera(1.2); e.son.latido(); await e.espera(1.4);
    },
    dibuja(e) {
      const { A } = e, s = e.est, co = e.k('come', 0, 0.6), os = e.k('oscuro', 0, 1), so = e.k('sola', 0, 2); e.pinta('f-sala', { caja: CAJA, j: [[330, 700, 150, 0, 0, 0, 5 * S(A * 1.1), 0], [500, 660, 130, 0, 0, 0, 5 * S(A * 1.3), 0], [850, 330, 150, 0.03 * S(A * 1.2), 850, 100], [1530, 330, 150, 0.03 * S(A * 1.3 + 1), 1530, 100]] });
      // su sombra: al principio es la de una viejecita; al mover la vela, no
      if (os > 0) { const k = (640 - s.vx) / 200, x = 1110 + 150 * k + 60 * so, al = 0.62 * os, q = su(200, 620, s.an), alto = mez(560, 640, q) * (1 + 0.05 * k) + 170 * so, v = Math.floor(A * 1.1) % 2, gira = 0.02 * S(A * 1.6); sombraB(e, 'a-lado', x, 990, 540, al * (1 - q), { rot: gira }); const id = so ? 'so-3' : v ? 'so-1' : 'so-2'; sombraB(e, id, x + 40, 1010 + 60 * so, alto, al * q, { rot: gira, j: [[x + 170, 700, 170, 0.12 * S(A * 3), x + 60, 760]] }); }
      if (e.de('come') < 0 || co < 1) {
        const en = su(0.6, 4, A); nino(e, e.de('sirve') >= 0 && s.pl.some((p) => p.en === 'suelo') ? 'a-lado' : 'a-frente', 1330, 1130, 520, { quien: 'Bruja', al: 1 - co, espejo: e.de('sirve') >= 0 });
        if (en < 1) { camina(e, 'g', en * 700, mez(2150, 1010, en), mez(1170, 1230, en), 400, -1, 0); camina(e, 'h', en * 700 - 90, mez(2280, 1140, en), mez(1190, 1250, en), 385, -1, 0); pisa(e, 'p', en * 30); } else { nino(e, 'g-senala', 1010, 1230, 400, { al: 1 - co, espejo: true, quien: 'Gretel' }); nino(e, 'h-punos', 1140, 1250, 385, { al: 1 - co, espejo: true, quien: 'Hansel' }); }
        vuelan(e, s.pl, () => { e.son.toc(); }, 120); for (const p of s.pl) { if (p.en === 'dentro') cosa(e, 'o-tortitas', ...p.a, 126, { al: 1 - co }); else if (e.de('sirve') < 0) cosa(e, 'o-tortitas', p.x, p.y, p.w); if (azar() < e.dt * 1.2) e.nace({ x: p.px, y: p.py - 40, vx: 0, vy: -46, vida: 1.6, tam: 34, crece: 1.2, tipo: 0, suma: 0, color: [1, 1, 1], fuerza: 0.16, onda: 1 + azar() * 6 }); } if (e.de('sirve') >= 0) sueltos(e, s.pl, 'sirve');
      }
      if (co > 0) e.pinta('q-merienda', { al: co, j: [[400, 770, 90, 0.02 * S(A * 1.3), 400, 850], [905, 760, 90, 0.025 * S(A * 1.6 + 1), 905, 850], [660, 640, 100, 0.02 * S(A * 1.1), 660, 740]] });
      // la vela, sobre el mantel
      if (os > 0) { const y = 930 + 20 * (1 - Math.abs(s.vx - 640) / 220), h = cosa(e, 'o-vela', s.vx, y - 92, 132, { al: os }); s.ll = [s.vx + 2, y - 92 - h * 0.42]; if (azar() < e.dt * 9 * os) e.nace({ x: s.ll[0], y: s.ll[1], vx: 0, vy: -40, vida: 0.5, tam: 26, tipo: 0, color: [1, 0.7, 0.25] }); }
      const f = 0.9 + 0.1 * S(A * 11) * S(A * 7.3); e.velo = { osc: 0.58 * os + 0.1 * so, luces: [[1665, 900, 170, 0.12 * f, [1, 0.6, 0.25]], ...(os && s.ll ? [[...s.ll, 480, 0.4 * os * f, [1, 0.72, 0.36]]] : []), [850, 420, 200, 0.12 * (1 - os), [1, 0.8, 0.5]], [1530, 420, 200, 0.12 * (1 - os), [1, 0.8, 0.5]]].slice(0, 4) };
    },
  };

  // ---------------------------------------------------------------- 8. ¡Atrapados!
  const SALIDAS = [{ id: 'q-puerta', x: 1800, y: 1215, c: [2090, 770] }, { id: 'q-ventana', x: 610, y: 1262, c: [385, 640] }, { id: 'q-chimenea', x: 1530, y: 1120, c: [1665, 880] }], JAU = [1270, 1240];
  const atrapa = {
    ancho: LARGA, imgs: ['f-sala', 'f-oscura', 'q-puerta', 'q-ventana', 'q-chimenea', 't-1', 't-2', 't-3', 't-4', 't-5', 't-6', 'b-anda', 'b-agarra', 'b-rie', 'b-manda', 'd-miedo', 'g-corre', 'h-corre', 'g-nose', 'g-susto', 'h-brazos', 'h-triste', 'o-jaula', 'o-jaulaF', 'o-cadena'],
    camara: [1300, 780, 1.2],
    prepara(e) { e.est = { x: 850, y: 1262, u: 0, dir: 1, meta: null, ce: [], bx: 1430, by: 1200, bu: 0 }; e.sor = [tilin(e, 850, 420, 110, [330, 311, 294]), tilin(e, 1530, 420, 110, [294, 277, 262]), petalos(e, 110, 760, 110, [0.6, 0.4, 0.8]), petalos(e, 130, 430, 100, [0.5, 0.6, 1]), petalos(e, 1430, 1130, 130, [0.7, 0.4, 0.9])]; },
    async guion(e) {
      const s = e.est; e.camara(1330, 700, 1.35, 5); e.marca('cambia'); e.son.latido(); for (let i = 1; i < 6; i++) { await e.espera(0.85); e.son.latido(); e.son[i % 2 ? 'cruje' : 'chirria'](); e.tiembla(0.2 + i * 0.09); } e.marca('ya'); e.son.estalla(); e.tiembla(1); await e.di(37); e.camara(1200, 800, 1.1, 1.6); const di38 = e.di(38); e.marca('corre');
      let t = e.A - 1, dicho = di38; const faltan = () => SALIDAS.filter((q) => !s.ce.includes(q)), manda = (x, y) => { s.meta = [Math.max(420, Math.min(1960, x)), 1230]; const q = faltan().find((r) => Math.hypot(r.c[0] - x, r.c[1] - y) < 330); s.va = q || null; if (q) { t = e.A; s.meta = [q.x, q.y]; } };
      e.al = { baja: (x, y) => { manda(x, y); return true; }, mueve: manda };
      await e.hasta(() => {
        const q = faltan()[0]; if (q && !s.va && e.A - t > (s.ce.length ? 8 : 16)) { s.va = q; s.meta = [q.x, q.y]; } e.mano = q && !s.va && e.A - t > 4.4 ? [s.x, s.y - 160, q.c[0], q.c[1]] : null;
        const c = faltan().find((r) => Math.hypot(r.x - s.x, (r.y - s.y) * 0.8) < 270); if (c) { s.ce.push(c); c.t = e.A; e.marca(c.id); e.son.golpe(); e.son.clonc(); e.tiembla(0.9); e.chispas(...c.c, 16, { tipo: 0, suma: 0, color: [0.6, 0.55, 0.6], v: 320, tam: 30, g: 200 }); s.va = null; s.meta = null; t = e.A; if (s.ce.length === 1) dicho = di38.then(() => e.di(39)); }
        return !q && e.A - t > 3.5;
      });
      e.al = {}; e.mano = null; await dicho;
      // la mano… y la jaula
      e.marca('agarra'); s.bx0 = s.bx; s.meta = [JAU[0] - 190, 1262]; e.camara(1250, 800, 1.32, 1.4); e.son.latido(); await e.espera(1.4); e.marca('jaula'); e.son.cruje(); await e.espera(0.55); e.son.golpe(); e.son.clonc(); e.tiembla(1.3); e.chispas(JAU[0], JAU[1], 26, { tipo: 0, suma: 0, color: [0.6, 0.55, 0.55], v: 420, tam: 34 }); await e.di(40); e.marca('manda'); await e.di(41); await e.di(110); e.camara(1120, 950, 1.75, 2.4); e.marca('juntos'); await e.di(42); await e.espera(0.5);
    },
    dibuja(e) {
      const { A, dt } = e, s = e.est, os = e.k('cambia', 0.8, 4.2), j = [[330, 700, 150, 0, 0, 0, 7 * S(A * 1.6), 0], [500, 660, 130, 0, 0, 0, 7 * S(A * 1.9), 0], [850, 330, 150, 0.05 * S(A * 1.7), 850, 100], [1530, 330, 150, 0.05 * S(A * 1.8 + 1), 1530, 100]];
      if (os < 1) e.pinta('f-sala', { caja: CAJA, j }); e.pinta('f-oscura', { caja: CAJA, j, al: os });
      for (const c of s.ce) { const k = lim((A - c.t) / 0.14), g = 1 + 0.5 * (1 - k); e.pinta(c.id, { al: k, px: c.c[0], py: c.c[1], esc: g }); }
      // los niños corren hacia donde ella señala
      let mv = false; const v = e.de('agarra') >= 0 ? 700 : 620; if (s.meta) { const dx = s.meta[0] - s.x, dy = s.meta[1] - s.y, d = Math.hypot(dx, dy); if (d > 12) { mv = true; const q = Math.min(d, v * dt); s.x += dx / d * q; s.y += dy / d * q; s.u += q; s.dir = Math.sign(dx) || s.dir; } } const ja = e.de('jaula'), K = 430;
      // la bruja: cambia, ríe y va detrás
      const ca = e.de('cambia'), i = Math.min(5, Math.max(0, (ca - 0.6) / 0.85)), a = Math.floor(i), f = su(0.55, 1, i - a), H = 760; let bruja;
      if (e.de('corre') < 0.4) bruja = () => { nino(e, `t-${a + 1}`, s.bx, s.by, H, { quien: 'Bruja', al: 1, rot: 0.01 * S(A * 28) * os }); if (f > 0 && a < 5) nino(e, `t-${a + 2}`, s.bx, s.by, H, { al: f, sin: true, rot: 0.01 * S(A * 28) }); };
      else if (e.de('agarra') < 0) { const o = s.x + (s.bx < s.x ? -430 : 430), d = o - s.bx, q = Math.abs(d) > 30 ? Math.sign(d) * Math.min(Math.abs(d), 250 * dt) : 0; s.bx += q; s.bu += Math.abs(q); s.bd = Math.sign(s.x - s.bx); bruja = () => { sombra(e, s.bx, s.by, 170, 0.7); anda(e, 'b-anda', s.bu, s.bx, s.by, H / 650, { ciclo: 400, espejo: s.bd < 0, pies: q ? 1 : 0 }); }; }
      else { const k = su(0, 1.3, e.de('agarra')), X = JAU[0] + 480; s.bx = mez(s.bx0 ?? X, X, k); s.bu += k < 1 ? dt * 420 : 0; const id = ja >= 0.4 ? (e.de('manda') >= 0 ? 'b-manda' : 'b-rie') : 'b-agarra'; bruja = () => { if (k < 0.85) { sombra(e, s.bx, s.by, 170, 0.7); anda(e, 'b-anda', s.bu, s.bx, s.by, H / 650, { ciclo: 400, espejo: s.bx > s.x }); } else nino(e, id, X, s.by, H, { quien: 'Bruja', espejo: true }); }; }
      bruja();
      const G = 415; if (e.de('corre') < 0) nino(e, 'd-miedo', s.x, s.y, G * 1.04, { rot: 0.01 * S(A * 25) });
      else if (ja < 0.45) { if (mv) { pisa(e, 'p', s.u / 40); camina(e, 'g', s.u, s.x + 85 * s.dir, s.y, G, s.dir, 0, { corre: true }); camina(e, 'h', s.u - 120, s.x - 85 * s.dir, s.y + 12, G * 0.97, s.dir, 0, { corre: true }); } else nino(e, 'd-miedo', s.x, s.y, G * 1.04, { rot: 0.01 * S(A * 25) }); }
      if (ja >= 0) { const k = lim(ja / 0.5), y = mez(-60, JAU[1], k * k), bo = ja > 0.5 ? Math.exp(-6 * (ja - 0.5)) * S((ja - 0.5) * 26) : 0; if (ja >= 0.45) sombra(e, JAU[0], JAU[1] - 12, 210, 0.85); jaula(e, JAU[0], y - 14 * Math.abs(bo), 640, ja >= 0.45 ? (x, q) => nino(e, 'h-brazos', x, q, 385, { quien: 'Hansel', sin: true }) : null, { rot: 0.012 * bo }); if (ja >= 0.45) nino(e, e.de('juntos') >= 0 ? 'g-nose' : 'g-susto', JAU[0] - 300, 1262, G, { quien: 'Gretel' }); }
      if (os > 0.4 && azar() < dt * 5) e.nace({ x: azar() * LARGA, y: 1250, vx: 0, vy: -60, vida: 3, tam: 22, tipo: 0, color: [0.6, 0.3, 0.9], fuerza: 0.45, onda: 1 + azar() * 6 });
      const r = e.de('ya') >= 0 ? Math.exp(-3 * e.de('ya')) : 0; e.velo = { osc: 0.34 * os, luces: [[850, 430, 260, 0.2 * os, [0.7, 0.4, 1]], [1530, 430, 260, 0.2 * os, [0.7, 0.4, 1]], [1430, 700, 900, 0.8 * r, [0.8, 0.5, 1]]] };
    },
  };

  // ---------------------------------------------------------------- 9. La cocina de la bruja
  const COSAS = { seta: { id: 'o-seta', x: 742, y: 742, w: 104 }, calcetin: { id: 'o-calcetin', x: 858, y: 738, w: 92 }, ojo: { id: 'o-ojo', x: 1528, y: 746, w: 98 }, moco: { id: 'o-moco', x: 1640, y: 740, w: 76 } }, RECETA = [[45, ['seta', 'calcetin']], [46, ['ojo', 'seta', 'moco']], [47, ['calcetin', 'moco', 'seta', 'ojo']]], CAL = [1190, 1222, 480], BOCA_C = [1190, 817];
  const cocina = {
    ancho: LARGA, imgs: ['f-cocina', 'o-caldero', 'o-liq1', 'o-liq2', 'o-liq3', 'o-liq4', 'o-seta', 'o-calcetin', 'o-ojo', 'o-moco', 'o-cucharon', 'o-gafas', 'o-gafasB', 'o-tarros', 'q-vacioA', 'q-vacioB', 'j-1', 'j-2', 'j-3', 'j-4', 'j-5', 'r-quieto', 'r-pimienta', 'r-rie', 'b-manda', 'b-rie', 'b-picor', 'b-estornuda', 'b-cae', 'b-ciega', 'g-nose', 'g-senala', 'g-susto'],
    camara: [1190, 760, 1.05],
    prepara(e) {
      e.est = { col: 0, van: [], sale: {}, gi: 0, cu: null, bo: -9 }; 
      e.sor = [petalos(e, 640, 920, 90, [0.8, 0.5, 1]), petalos(e, 1690, 930, 90, [0.7, 0.9, 0.3]), tilin(e, 910, 400, 90), tilin(e, 1445, 430, 90, [494, 587, 740]), petalos(e, 160, 460, 120, [1, 0.6, 0.3]), luciernagas(e, 2060, 700, 150)];
    },
    async guion(e) {
      const s = e.est, cae = (k) => { s.van.push({ k, t: e.A, de: s.cog?.k === k ? [s.cog.px, s.cog.py] : [COSAS[k].x, COSAS[k].y] }); s.sale[k] = e.A; };
      e.camara(800, 800, 1.2, 3); await e.di(43); e.camara(840, 520, 1.55, 1.6); e.marca('galletas'); await e.espera(0.8); await e.di(111); e.camara(1190, 800, 1.24, 2); await e.di(44);
      for (const [frase, lista] of RECETA) {
        e.marca('pide'); await e.di(frase); e.marca('echa'); let i = 0, t = e.A, mal = 0; const prueba = (k) => { if (k === lista[i]) { cae(k); i++; mal = 0; e.son.brillo(); t = e.A; } else { mal++; e.son.hipo(); s.no = { k, t: e.A }; t = e.A - 1; } };
        e.al = {
          baja: (x, y) => { const k = Object.keys(COSAS).map((q) => [Math.hypot(COSAS[q].x - x, COSAS[q].y - y), q]).filter(([d]) => d < 95).sort((a, b) => a[0] - b[0])[0]?.[1]; if (k && e.A - (s.sale[k] ?? -9) > 0.7) { s.cog = { k, px: COSAS[k].x, py: COSAS[k].y, d: [COSAS[k].x - x, COSAS[k].y - y], m: 0 }; e.son.coge(); return true; } },
          mueve: (x, y) => { if (s.cog) { const a = x + s.cog.d[0], b = y + s.cog.d[1]; s.cog.m += Math.hypot(a - s.cog.px, b - s.cog.py); s.cog.px = a; s.cog.py = b; if (e.lejos(x, y)) t = e.A; } },
          sube: () => { const c = s.cog; if (c && (c.m < 20 || Math.hypot(c.px - BOCA_C[0], c.py - BOCA_C[1]) < 280)) prueba(c.k); s.cog = null; },
        };
        await e.hasta(() => { const k = lista[i], c = k && COSAS[k]; s.pista = k && (mal >= 2 || e.A - t > 9.6) ? k : null; e.mano = c && !s.cog && e.A - t > 12 ? [c.x, c.y, ...BOCA_C] : null; if (c && !s.cog && e.A - t > 24) { prueba(k); t = e.A - 16.8; } return i >= lista.length; });
        e.al = {}; e.mano = null; s.pista = null; await e.espera(0.9); s.col = Math.min(3, s.col + 1); s.bo = e.A; e.son.cazuela(); e.son.plop(); e.chispas(...BOCA_C, 20, { color: [[0.6, 0.9, 0.3], [0.8, 0.4, 0.9], [1, 0.6, 0.3], [0.5, 0.7, 1]][s.col], v: 330 }); if (frase < 47) { e.marca('rie'); await e.espera(0.8); }
      }
      // remover, dando vueltas
      e.marca('remueve'); e.camara(1190, 860, 1.6, 1.6); s.cu = [BOCA_C[0] + 100, BOCA_C[1]]; s.an = 0; const di48 = e.di(48); let t = e.A, suj = false; const gira = (x, y) => { const a = Math.atan2((y - BOCA_C[1]) * 2.6, x - BOCA_C[0]); let d = a - s.an; d -= Math.round(d / 6.283) * 6.283; if (Math.abs(d) < 1.6) s.gi += Math.abs(d); s.an = a; t = e.A; };
      e.al = { baja: (x, y) => { if (Math.hypot(x - BOCA_C[0], y - BOCA_C[1] + 60) < 420) { suj = true; s.an = Math.atan2((y - BOCA_C[1]) * 2.6, x - BOCA_C[0]); return true; } }, mueve: (x, y) => { if (suj) gira(x, y); }, sube: () => { suj = false; } }; let u = 0;
      await e.hasta(() => { const c = e.A * 2.6; e.mano = !suj && e.A - t > 4 ? [BOCA_C[0] + 150 * Math.cos(c), BOCA_C[1] + 58 * S(c)] : null; if (!suj && e.A - t > 16.8) { s.an += e.dt * 4; s.gi += e.dt * 4; } const v = Math.floor(s.gi / 6.283); if (v !== u) { u = v; s.col = v % 4; s.bo = e.A; e.son.resbala(); e.son.nota([392, 440, 523, 587, 659][v % 5], 0.7); e.chispas(...BOCA_C, 16, { color: [[0.6, 0.9, 0.3], [0.8, 0.4, 0.9], [1, 0.6, 0.3], [0.5, 0.7, 1]][s.col], v: 300 }); } return s.gi > 26; });
      e.al = {}; e.mano = null; await di48; s.cu = null;
      // los ratones, la pimienta y el estornudo
      e.marca('ratones'); e.camara(1100, 960, 1.35, 2); e.son.chilla(); await e.di(49);
      await pulsa(e, 3, [1010, 1210], (q) => { s.pim = e.A; e.marca('pica'); e.son.chasca(); e.son.resbala(); for (let i = 0; i < 14; i++) e.nace({ x: 960 + azar() * 60, y: 1080, vx: -190 - azar() * 160, vy: -200 - azar() * 180, vida: 1.6, tam: 26, crece: 1.3, tipo: 0, suma: 0, color: [0.25, 0.2, 0.18], fuerza: 0.4, onda: 1 + azar() * 6 }); if (q === 3) e.marca('tercera'); }, { radio: 270, ayuda: 14, pausa: 0.6 });
      await inhala(e, s);
      // ¡ACHÍS! Sale todo volando hacia un lado, y ella hacia el otro
      e.marca('achis'); e.camara(1250, 740, 1.02, 0.45); e.son.achis(); e.son.soplido(); e.son.ruge(); e.tiembla(2.2); const di102 = e.di(102); e.chispas(690, 640, 34, { tipo: 0, suma: 0, color: [0.8, 0.95, 0.85], v: 900, tam: 24 });
      [0.12, 0.3, 0.5, 0.75].forEach((t, i) => e.espera(t).then(() => e.son[['clonc', 'raja', 'clonc', 'parte'][i]]())); await e.espera(0.62); e.marca('choca'); e.son.golpe(); e.son.parte(); e.son.cazuela(); e.tiembla(1.6); for (let i = 0; i < 12; i++) e.nace({ x: 40 + azar() * 260, y: 700 + azar() * 500, vx: 120 + azar() * 260, vy: -90 - azar() * 120, vida: 1.6, tam: 110, crece: 1.4, tipo: 0, suma: 0, color: [0.45, 0.34, 0.27], fuerza: 0.5 });
      await e.espera(0.35); e.son.raja(); e.chispas(930, 1250, 14, { color: [0.85, 0.95, 1], v: 240 }); await di102; for (let i = 0; i < 3; i++) e.espera(0.3 + i * 0.45).then(() => e.son.clonc()); await e.espera(1.3);
      e.marca('ciega'); e.camara(900, 830, 1.25, 1.6); e.son.chilla(); await e.di(50); e.son.chilla(); e.marca('mira'); await e.espera(1);
    },
    dibuja(e) {
      const { A, dt } = e, s = e.est, ai = s.ai || 0, ACH = e.de('achis'), so = ACH >= 0 ? Math.exp(-1.6 * ACH) : 0, cu = 0.34 * ai + 0.05 * ai * S(A * 13) - so * (1.1 + 0.25 * S(A * 24)) + (ACH >= 0 ? 0.35 * Math.exp(-0.7 * ACH) * S(ACH * 5) : 0); // lo que cuelga del techo: hacia ella al coger aire, y de golpe hacia el otro lado
      e.pinta('f-cocina', { caja: CAJA, j: [[850, 420, 130, 0.03 * S(A * 1.2) + cu, 850, 260], [1500, 420, 130, 0.03 * S(A * 1.4) + cu, 1500, 260], [1290, 460, 90, 0.05 * S(A * 1.1) + cu, 1290, 360], [1190, 1000, 170, 0, 0, 0, 0, 12 * S(A * 6), 1 + 0.05 * S(A * 8)]] });
      tarros(e, s, ai); enCuerda(e, cu, ACH);
      // las cosas de la receta, en las hornacinas
      for (const [k, c] of Object.entries(COSAS)) { if (s.cog?.k === k || ACH >= 0) continue; const q = su(0, 0.4, A - (s.sale[k] ?? -9) - 0.5), no = s.no?.k === k ? A - s.no.t : 9, pi = s.pista === k; if (q > 0) cosa(e, c.id, c.x + (no < 0.7 ? 12 * S(no * 30) * (1 - no / 0.7) : 0), c.y, c.w, { esc: q * (pi ? 1.12 + 0.06 * S(A * 7) : 1), bri: pi ? 0.2 : 0.06 + 0.04 * S(A * 3 + c.x), rot: 0.04 * S(A * 1.6 + c.x) }); }
      // el caldero, sobre el fuego
      const [cx, cy, cw] = CAL, k = cw / 634, bo = Math.exp(-4 * (A - s.bo)) * S((A - s.bo) * 22), x0 = cx - cw / 2, y0 = cy - 623 * k, o = { px: cx, py: cy, alto: 1 + 0.03 * bo }; sombra(e, cx, cy - 26, 250, 0.7); e.pinta('o-caldero', { caja: [x0, y0, x0 + cw, cy], ...o }); const L = e.cajas['o-liq1'].map((v, i) => (i % 2 ? y0 : x0) + v * k); e.pinta(`o-liq${s.col + 1}`, { caja: L, ...o, j: [[cx, BOCA_C[1], 150, s.cu ? 0.12 * S(s.an) : 0.03 * S(A * 2), cx, BOCA_C[1], 0, 0]] });
      const co = [[0.65, 0.95, 0.3], [0.85, 0.45, 0.95], [1, 0.6, 0.3], [0.5, 0.75, 1]][s.col]; if (azar() < dt * (s.cu ? 12 : 5)) e.nace({ x: cx - 130 + azar() * 260, y: BOCA_C[1] - 10, vx: 0, vy: -70 - azar() * 90, vida: 2, tam: 24 + azar() * 34, tipo: azar() < 0.35 ? 1 : 0, suma: 1, color: co, fuerza: 0.6, onda: 1 + azar() * 6 }); pavesas(e, cx, 1180, 620);
      for (const v of s.van) { const q = (A - v.t) / 0.7; if (q < 1) cosa(e, COSAS[v.k].id, mez(v.de[0], BOCA_C[0], q), mez(v.de[1], BOCA_C[1], q) - 230 * S(q * Math.PI), COSAS[v.k].w * mez(1.15, 0.7, q), { rot: q * 5 }); else if (!v.ya) { v.ya = 1; s.bo = A; e.son.plop(); e.chispas(...BOCA_C, 14, { tipo: 0, color: co, v: 300, tam: 20, g: 900 }); } }
      if (s.cu) { const x = BOCA_C[0] + 125 * Math.cos(s.an), y = BOCA_C[1] + 34 * S(s.an), w = 210, h = w * 334 / 248; e.pinta('o-cucharon', { caja: [x - w * 0.25, y - h * 0.82, x + w * 0.75, y + h * 0.18], px: x, py: y, rot: 0.2 * Math.cos(s.an), trozo: [0, 0, 1, 0.94] }); }
      // la bruja y Gretel
      const pi = e.de('pica'), ac = e.de('achis'), [vx, , va] = e.vista(), B = [470 - Math.max(0, vx - va / 2 - 150) * 1.2, 1255, 780], ci = e.de('ciega'); let id = e.de('echa') > e.de('pide') || e.de('echa') < 0 ? 'b-manda' : 'b-rie'; if (e.de('ratones') >= 0) id = 'b-manda'; if (e.de('ciega') >= 0) id = 'b-ciega'; else if (ac >= 0) id = 'b-estornuda'; else if (pi >= 0) id = 'b-picor'; else if (e.de('rie') >= 0 && e.de('rie') < 1.6 || s.cu) id = 'b-rie';
      if (ac >= 0.16 && ci < 0) { // sale disparada hacia atrás, y se pega el golpe fuera de la vista
        const q = (ac - 0.16) / 0.46; if (q < 1.3) nino(e, 'b-cae', B[0] - 1050 * q, B[1] - 330 * S(Math.min(1, q) * 2.6), B[2] * 0.94, { sin: true, rot: -0.5 - 0.9 * q });
      } else if (ci >= 0) { const q = su(0, 1.7, ci), m = q < 1; if (m) pisa(e, 'b', q * 5); nino(e, 'b-ciega', mez(-330, B[0], q), B[1] - (m ? 10 * Math.abs(S(q * 15.7)) : 0), B[2], { quien: 'Bruja', rot: (m ? 0.05 * S(q * 15.7) : 0.02 * S(A * 2)) }); }
      else { const hin = ai * (1 + 0.02 * S(A * 34)); nino(e, id, B[0] - 24 * ai, B[1], B[2] * (1 + 0.07 * hin), { quien: 'Bruja', rot: pi >= 0 && ac < 0 ? -0.05 * su(0, 1.6, e.de('tercera')) + 0.008 * S(A * 30) * (1 + ai) - 0.17 * ai : 0, j: ai > 0 ? [[B[0] + 30, B[1] - 440, 250, 0, 0, 0, 0, 0, 1 + 0.42 * hin], [B[0] + 120, B[1] - 640, 90, 0, 0, 0, 0, 0, 1 + 0.3 * hin]] : [] }); }
      if (ac >= 0 && ac < 0.75) { const q = ac / 0.75; cosa(e, 'o-gafas', mez(660, 930, q), mez(560, 1240, q * q) - 160 * S(q * Math.PI), 120, { rot: q * 9 }); } else if (ac >= 0.75) { sombra(e, 930, 1262, 60, 0.6); cosa(e, 'o-gafasB', 930, 1248, 125, { rot: 0.12 }); }
      const ra = e.k('ratones', 0, 2.4); if (ra > 0) { const x = mez(1900, 1010, ra), q = s.pim ? A - s.pim : 9, b = Math.abs(S(A * 9)) * 8 * (ra < 1 ? 1 : 0), sa = q < 0.6 ? 0.22 * S(q * 21) : 0; if (ac < 0.2) { nino(e, 'r-pimienta', x, 1268 - b, 215, { espejo: true, rot: sa, bri: ra >= 1 && ac < 0 ? 0.05 + 0.05 * S(A * 5) : 0 }); nino(e, 'r-quieto', x + 230, 1282 - b * 0.6, 200, { espejo: true, rot: sa * 0.4 }); } else { nino(e, 'r-rie', x + 150, 1282 - 14 * Math.abs(S(A * 8)), 215); nino(e, 'r-rie', x + 330, 1268 - 14 * Math.abs(S(A * 8 + 1)), 200, { espejo: true }); } }
      if (ACH >= 0 && ACH < 1.1) nino(e, 'g-susto', 1660 + 150 * su(0, 0.3, ACH), 1262, 430, { rot: 0.24 * so, j: [[1810, 900, 120, 0.3 * so, 1810, 1000]] }); // el viento la empuja
      else nino(e, ai > 0.05 ? 'g-susto' : e.de('echa') >= 0 && !s.cu && ACH < 0 ? 'g-senala' : 'g-nose', 1660 - 50 * ai + (ACH >= 0 ? 150 * (1 - su(1.1, 1.9, ACH)) : 0), 1262, 430, { quien: 'Gretel', espejo: true, rot: -0.08 * ai });
      if (ai > 0.03 && ACH < 0) for (let i = 0; i < 2; i++) if (azar() < dt * 34 * ai) { const y = 380 + azar() * 800, x = 1000 + azar() * 1000; e.nace({ x, y, vx: -(x - 640) / 0.9, vy: (640 - y) / 0.9, vida: 0.85, tam: 16 + azar() * 26, tipo: azar() < 0.3 ? 1 : 0, color: [0.8, 0.75, 0.95], fuerza: 0.7 }); }
      if (ACH >= 0 && ACH < 1.3) for (let i = 0; i < 3; i++) if (azar() < dt * 60) e.nace({ x: 640 + azar() * 300, y: 560 + azar() * 300, vx: 1500 + azar() * 1500, vy: azar() * 900 - 450, vida: 0.9, tam: 26 + azar() * 60, crece: 1, tipo: 0, suma: 0, color: [0.82, 0.86, 0.84], fuerza: 0.35 });
      vuelanTarros(e, s, COSAS);
      if (s.cog) cosa(e, COSAS[s.cog.k].id, s.cog.px, s.cog.py, COSAS[s.cog.k].w * 1.25, { bri: 0.12 });
      const f = 0.85 + 0.15 * S(A * 9) * S(A * 6.3); e.velo = { osc: 0.2, luces: [[1190, 1090, 380, 0.3 * f, [0.75, 0.35, 1]], [1190, 800, 260, 0.14, co], ...(s.pista ? [[COSAS[s.pista].x, COSAS[s.pista].y, 130, 0.4, [1, 0.9, 0.5]]] : [])] };
    },
  };

  /** Mantener el dedo = la bruja coge aire; al soltarlo, estornuda. Si suelta pronto, se desinfla un poco. Si no toca, lo hace sola. */
  async function inhala(e, s) {
    s.ai = 0; e.camara(760, 800, 1.36, 0.9); await e.di(100); e.camara(860, 780, 1.28, 2.5); let suj = false, sola = false, ya = false, t = e.A, son = 0, lleno = 0, voz = null, dicha = false;
    e.al = { baja: () => { suj = true; return true; }, sube: () => { suj = false; if (s.ai > 0.6) ya = true; else if (s.ai > 0.08) e.son.hipo(); } };
    await e.hasta(() => {
      if (e.A - t > 17 && !suj) sola = true; const va = suj || sola; s.ai = va ? Math.min(1, s.ai + e.dt / 2.3) : ya ? s.ai : Math.max(0, s.ai - e.dt / 1.6); e.mano = !va && !ya && e.A - t > 4 ? [830, 900] : null;
      if (va && s.ai > 0.05 && !voz) voz = e.di(101).then(() => { dicha = true; }); if (va && e.A - son > 0.62) { son = e.A; e.son.traga(1 + 5 * s.ai); if (s.ai > 0.4) e.son.clonc(); e.tiembla(0.25 + 0.5 * s.ai); }
      if (s.ai >= 1) { lleno ||= e.A; if (e.A - lleno > (sola ? 0.8 : 5)) ya = true; } return ya && dicha;
    }); e.al = {}; e.mano = null; s.ai = 1; await e.espera(0.22); s.ai = 0;
  }
  /** Las cinco galletas, colgadas de una cuerda en la cocina: esperan a que la bruja se las coma. */
  const cuelga = (u) => [mez(545, 1125, u), 232 + 46 * S(u * Math.PI)];
  function enCuerda(e, cu = 0, ACH = -1) {
    const ga = e.de('galletas'), mira = ga >= 0 && ga < 5, hilo = (a, b, w) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); e.pinta('negro', { caja: [a[0], a[1] - w / 2, a[0] + d, a[1] + w / 2], px: a[0], py: a[1], rot: Math.atan2(b[1] - a[1], b[0] - a[0]), bri: 0.2 }); };
    for (let i = 0; i < 10; i++) hilo(cuelga(i / 10), cuelga((i + 1.05) / 10), 7);
    [1, 2, 3, 4, 5].forEach((i) => { const [x, y] = cuelga((i - 0.5) / 5), r = 0.05 * S(e.A * 1.5 + i * 1.4) + (mira ? 0.07 * S(e.A * 9 + i) : 0) + cu * 0.9 + (ACH >= 0 ? 0.3 * Math.exp(-1.2 * ACH) * S(ACH * 14 + i) : 0), c = Math.cos(r), z = S(r); hilo([x, y], [x - 34 * z, y + 34 * c], 5); nino(e, `j-${i}`, x, y + 182, 152, { sin: true, px: x, py: y, rot: r, bri: mira ? 0.1 : -0.04 }); });
  }
  /** Los tarros de la cocina: en su balda hasta que coge aire; entonces tiemblan y se van hacia ella. */
  function tarros(e, s, ai) {
    if (e.de('tercera') < 0) return; const { A } = e, L = e.cajas['o-tarros.lista'], ACH = e.de('achis'); e.pinta('q-vacioA'); e.pinta('q-vacioB');
    if (ACH < 0) for (const [i, [x0, y0, x1, y1, a, b, c, d]] of L.entries()) { const t = ai * ai, x = -16 * ai + 3 * t * S(A * 41 + i * 2), y = -7 * t * Math.abs(S(A * 27 + i)); e.pinta('o-tarros', { caja: [x0, y0, x1, y1], trozo: [a, b, c, d], x, y, px: x0 + 8, py: y1, rot: -0.09 * t - 0.04 * t * S(A * 31 + i * 1.7) }); }
  }
  /** …y al estornudar salen por el aire: unos se rompen en el suelo, otros vienen hacia quien mira. El calcetín se queda pegado en la pantalla. */
  function vuelanTarros(e, s, COSAS) {
    const ACH = e.de('achis'); if (ACH < 0) return; const { A, dt } = e, L = e.cajas['o-tarros.lista'], [vx, vy, vw] = e.vista(), C3 = [[1, 0.5, 0.3], [0.8, 0.4, 0.9], [1, 0.85, 0.35], [0.5, 0.85, 0.4]];
    if (!s.vue) {
      s.vue = L.map(([x0, y0, x1, y1, ...tr], i) => { const x = (x0 + x1) / 2, at = x < 560, ca = i % 4 === 1 && x > 560; return { x, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0, tr, t0: at ? 0.5 + azar() * 0.2 : Math.max(0, x - 640) / 4200, vx: at ? azar() * 420 - 90 : 700 + azar() * 900 + (2370 - x) * 0.25, vy: (at ? -260 : -520) - azar() * 520, vz: ca ? 1.7 + azar() * 1.5 : azar() * 0.35, r: 0, vr: (azar() - 0.3) * 13, so: 1130 + azar() * 170, k: 1, c: C3[i % 4] }; });
      for (const [k, c] of Object.entries(COSAS)) if (k !== 'calcetin') s.vue.push({ id: c.id, x: c.x, y: c.y, w: c.w, t0: (c.x - 640) / 4200, vx: 800 + azar() * 500, vy: -500 - azar() * 400, vz: k === 'ojo' ? 2.6 : 0.6, r: 0, vr: 9, so: 1240, k: 1, bota: 1 });
    }
    for (const q of s.vue) {
      if (q.fin) continue; if (ACH > q.t0) { q.vy += 1700 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; if (!q.para) q.k += q.vz * dt; if (q.vz > 1) q.vy -= 900 * dt; }
      if (q.y > q.so && q.vz < 1) { if (q.bota || q.w > 95) { q.y = q.so; q.vy *= -0.45; q.vx *= 0.6; q.vr *= 0.5; q.para = 1; if (Math.abs(q.vy) < 90) { q.vy = q.vx = q.vr = 0; } } else { q.fin = 1; e.son.raja(); e.chispas(q.x, q.y, 6, { tipo: 0, color: [0.75, 0.9, 1], v: 320, tam: 14, g: 1100 }); e.chispas(q.x, q.y, 5, { tipo: 0, suma: 0, color: q.c, v: 300, tam: 22, g: 1200, vida: 1.2 }); continue; } }
      if (q.x > 2600 || q.y > 1900 || q.k > 7) { q.fin = 1; continue; }
      const w = q.w * q.k; if (q.id) cosa(e, q.id, q.x, q.y, w, { rot: q.r }); else { const h = q.h * q.k; e.pinta('o-tarros', { caja: [q.x - w / 2, q.y - h / 2, q.x + w / 2, q.y + h / 2], trozo: q.tr, px: q.x, py: q.y, rot: q.r }); }
    }
    const c = COSAS.calcetin, q = lim(ACH / 0.55), pe = ACH - 0.55, x = vx - vw * 0.2, y = vy - vw * 0.08; // el calcetín
    if (q < 1) cosa(e, c.id, mez(c.x, x, q), mez(c.y, y, q) - 160 * S(q * Math.PI), mez(c.w, vw * 0.24, q * q), { rot: q * 7 });
    else { if (!s.pega) { s.pega = 1; e.son.chof(); } const ba = Math.max(0, pe - 0.9); if (ba < 3.2) cosa(e, c.id, x + 6 * S(ba * 6), y + vw * (0.03 * ba + 0.055 * ba * ba * ba), vw * 0.24, { rot: 7 + 0.08 * S(ba * 5), alto: 1 + 0.16 * Math.exp(-7 * pe) * S(pe * 34) + 0.05 * Math.min(2, ba) }); }
  }

  // ---------------------------------------------------------------- 10. El huesito
  const JA = [1520, 1120, 640], HU = [1428, 1052], NOCHES = [{ lado: -1, tarda: 3, aguanta: 5.5 }, { lado: 1, tarda: 2.1, aguanta: 4.6 }, { lado: -1, tarda: 1.4, aguanta: 3.8 }];
  const hueso = {
    ancho: LARGA, imgs: ['f-cocina', 'o-jaula', 'o-jaulaF', 'o-cadena', 'o-hueso', 'h-brazos', 'h-triste', 'h-punos', 'g-senala', 'g-nose', 'g-susto', 'b-andaS', 'b-ciega', 'b-mandaS', 'j-1', 'j-2', 'j-3', 'j-4', 'j-5', 'r-saluda', 'r-rie'],
    camara: [1700, 700, 1.3],
    prepara(e) { e.est = { no: -1, hx: HU[0], hy: HU[1], bu: 0, luna: 0 }; e.sor = [luciernagas(e, 2060, 620, 150), petalos(e, 1690, 930, 90, [0.7, 0.9, 0.3]), tilin(e, 1500, 420, 100, [494, 587, 740]), petalos(e, 640, 920, 90, [0.8, 0.5, 1]), tilin(e, 1290, 460, 90), gracia(e, 1130, 1215, 90, 'raton', () => e.son.chilla())]; },
    async guion(e) {
      const s = e.est, di51 = (async () => { e.camara(1900, 660, 1.6, 0.1); e.son.ulula(); await e.espera(2.6); e.camara(1480, 800, 1.32, 2); })(); await di51; await e.di(98);
      for (let i = 0; i < 3; i++) {
        const N = NOCHES[i]; if (i) { e.marca('pasa'); e.son.ulula(); await e.espera(0.9); } s.no = i; s.N = N; s.t0 = e.A; s.hecho = null; s.hx = HU[0]; s.hy = HU[1]; const dice = i === 0 ? e.di(51).then(() => e.di(52)).then(() => e.di(99)).then(() => { s.turno = 1; return e.di(53); }) : Promise.resolve(); await e.espera(N.tarda); e.son.latido(); if (i === 0) await e.hasta(() => s.turno); let suj = null, t = e.A; const llega = e.A, META = () => [JA[0] + N.lado * 262, 862];
        e.al = { baja: (x, y) => { if (Math.hypot(x - s.hx, y - s.hy) < 170) { suj = [s.hx - x, s.hy - y]; e.son.coge(); return true; } }, mueve: (x, y) => { if (suj) { s.hx = x + suj[0]; s.hy = y + suj[1]; if (e.lejos(x, y)) t = e.A; } }, sube: () => { suj = null; } };
        let tarde = false; await e.hasta(() => { const [a, b] = META(); if (!suj && Math.hypot(s.hx - a, s.hy - b) > 130 && !tarde) { const k = 1 - Math.exp(-e.dt * 5); s.hx = mez(s.hx, HU[0], k); s.hy = mez(s.hy, HU[1], k); } e.mano = !suj && !tarde && e.A - t > 4 ? [...HU, a, b] : null; if (!suj && e.A - llega > N.aguanta * (i ? 1.8 : 2.6)) { if (!tarde) { tarde = true; e.marca('raton'); e.son.chilla(); } const k = 1 - Math.exp(-e.dt * 4); s.hx = mez(s.hx, a, k); s.hy = mez(s.hy, b, k); } return Math.hypot(s.hx - a, s.hy - b) < 125; });
        e.al = {}; e.mano = null; [s.hx, s.hy] = META(); s.hecho = e.A; e.son.clonc(); e.son.toc(); e.chispas(s.hx, s.hy, 12, { color: [1, 0.95, 0.8], v: 220 }); await dice; if (i === 0) await e.di(54); else { await e.espera(1.1); } if (i === 2) { e.marca('harta'); await e.di(55); e.son.golpe(); e.tiembla(0.6); await e.espera(0.6); }
      }
    },
    dibuja(e) {
      const { A, dt } = e, s = e.est, N = s.N; e.pinta('f-cocina', { caja: CAJA, j: [[850, 420, 130, 0.03 * S(A * 1.2), 850, 260], [1500, 420, 130, 0.03 * S(A * 1.4), 1500, 260], [1190, 1000, 170, 0, 0, 0, 0, 10 * S(A * 6), 1 + 0.05 * S(A * 8)]] }); enCuerda(e); pavesas(e, 1190, 1100, 260);
      // la bruja llega a tientas, cada noche por un lado
      const H = 780, ha = e.de('harta'); if (N) { const k = lim((A - s.t0) / N.tarda), fin = JA[0] + N.lado * 440, x = mez(JA[0] + N.lado * 1150, fin, k); if (k < 1) { sombra(e, x, 1262, 170, 0.7); s.bu += 710 / N.tarda * dt; pisa(e, 'b', s.bu / 60); anda(e, 'b-andaS', s.bu, x, 1262, H / 650, { ciclo: 400, espejo: N.lado > 0 }); } else nino(e, ha >= 0 ? 'b-mandaS' : 'b-ciega', fin, 1262, H, { quien: 'Bruja', espejo: N.lado > 0, j: [[fin - N.lado * 160, 880, 190, 0.1 * S(A * 3.2), fin - N.lado * 40, 850, s.hecho ? 0 : 14 * S(A * 2.1), 10 * S(A * 2.7)]] }); }
      const mi = s.hecho && A - s.hecho < 1 ? Math.exp(-4 * (A - s.hecho)) * S((A - s.hecho) * 20) : 0; sombra(e, JA[0], 1230, 190, 0.5); const casa = N && !s.hecho && Math.hypot(s.hx - HU[0], s.hy - HU[1]) < 25, pinta = () => cosa(e, 'o-hueso', s.hx, s.hy, 128, { rot: 0.75 + 0.05 * S(A * 3) * !casa, bri: 0.08 + 0.06 * S(A * 5) }); jaula(e, JA[0], JA[1], JA[2], (x, y, r) => { nino(e, N && !s.hecho && A - s.t0 > N.tarda * 0.5 ? 'h-brazos' : 'h-punos', x + 30, y, 385, { quien: 'Hansel', sin: true, espejo: true, px: JA[0], py: -20, rot: r }); if (casa) pinta(); }, { rot: 0.012 * S(A * 1.3) + 0.03 * mi });
      if (N && !casa) { if (ha >= 0) s.hy = Math.min(1250, s.hy + dt * 900 * Math.min(1, ha + 0.2)); if (ha < 0 || s.hy < 1250) pinta(); else { sombra(e, s.hx, 1262, 60, 0.6); pinta(); } }
      nino(e, s.hecho ? 'g-senala' : N && N.lado < 0 ? 'g-nose' : 'g-susto', N && N.lado < 0 ? 1980 : 1080, 1268, 420, { quien: 'Gretel', espejo: !(N && N.lado > 0) });
      const ra = e.de('raton'); nino(e, ra >= 0 && ra < 3 ? 'r-saluda' : 'r-rie', N && N.lado < 0 ? 2160 : 900, 1285 + (ra >= 0 && ra < 3 ? -30 * Math.abs(S(ra * 7)) : 0) + salto(e, 'raton'), 170);
      // muy lejos, entre los árboles, los faroles de papá y mamá
      const ve = N && N.lado > 0 && A - s.t0 > 0.6 ? 0 : 1, f1 = 1960 + ((A * 22) % 240), f = 0.8 + 0.2 * S(A * 8) * S(A * 5.1), pa = e.de('pasa'); e.velo = { osc: 0.24, fin: pa >= 0 && pa < 1.6 ? su(0, 0.7, pa) * (1 - su(0.9, 1.6, pa)) : 0, luces: [[1190, 1050, 330, 0.22 * f, [0.75, 0.35, 1]], [f1, 790 + 6 * S(A * 4), 34, 0.75 * f * ve, [1, 0.72, 0.3]], [f1 + 62, 800 + 6 * S(A * 4 + 1), 30, 0.65 * f * ve, [1, 0.72, 0.3]], [2060, 640, 260, 0.1, [0.4, 0.6, 1]]] };
    },
  };
  return [[dulce, [...n(27, 31), 109]], [vieja, [...n(32, 36), 97]], [atrapa, [...n(37, 42), 110]], [cocina, [...n(43, 50), 100, 101, 102, 111]], [hueso, [...n(51, 55), 98, 99]]];
}
