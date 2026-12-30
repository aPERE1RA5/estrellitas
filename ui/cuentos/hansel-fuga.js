// Hansel y Gretel, escenas 11 a 15: la llave, el horno, la casa que se cae, los niños de galleta y el cisne. Recibe de hansel.js cómo se pinta a cada uno.
import { su, mez, lim } from './motor.js';
import { petalos, tilin, luciernagas, hojarasca, conPajaros, rana, seta, humo, sombra, cosa, medida, anda, postura, pisa, pulsa, gracia, salto, n } from './figuras.js';
import { jaula } from './hansel-casa.js';
import { crearCasa } from './casas3d.js';
const S = Math.sin, azar = Math.random, LARGA = 2370, CAJA = [0, 0, LARGA, 1333], MIGA = [0.72, 0.42, 0.18];
/** Humo o polvo que se queda un rato. */
const nubarron = (e, x, y, tam, color, fuerza = 0.5, vy = -40) => e.nace({ x, y, vx: azar() * 120 - 60, vy, vida: 2.2 + azar() * 1.4, tam, crece: 1.4, tipo: 0, suma: 0, color, fuerza, onda: 1 + azar() * 6 });

// El dibujo de azúcar de cada galleta (medido sobre AM-22: de 0 a 1 en su dibujo), y cómo se cuenta
const FORMAS = {
  1: '412448 378460 355482 347510 354538 369564 391587 414606 437625 466641 488661 516656 543635 570617 596594 618574 641554 651529 653502 647474 619455 581450 545456 515475 480468 449453',
  2: '493421 469449 451480 423501 376503 333513 349542 384562 405588 397622 388656 421665 456646 496634 536648 575663 605654 601619 592585 615556 647535 656508 611503 564500 541473 524442',
  3: '504441 466450 432464 403486 383512 372541 372573 380602 398628 426648 456665 493672 534674 573668 607653 631632 591628 553621 521603 499579 490549 490517 506492 534471 568457 545443',
  4: '494423 456441 442474 416492 370492 339514 341548 374569 392597 374629 391659 430671 470660 501644 534664 577671 610652 624622 608590 632567 661543 656508 620489 574491 556465 537434',
  5: '494463 457474 424493 387505 353523 326548 335575 362596 395613 430623 462639 499649 530635 543609 577596 615605 650618 669597 658567 668539 674509 643502 609519 569520 537501 534469',
};
const forma = (i) => FORMAS[i].split(' ').map((p) => [p.slice(0, 3) / 1000, p.slice(3) / 1000]);

export function crearFuga({ nino, camina, ave, raya }) {
  // ---------------------------------------------------------------- 11. La llave
  const LLAVE = [1868, 790], JB = [660, 1165, 640];
  const llave = {
    ancho: LARGA, imgs: ['f-llave', 'q-duerme', 'q-ojo', 'o-llave', 'o-jaula', 'o-jaulaF', 'o-jaulaB', 'o-jaulaBF', 'o-cadena', 'g-puntas', 'g-chsss', 'g-senala', 'h-punos', 'h-brazos', 'd-abrazo', 'd-miedo', 'r-quieto'],
    camara: [1300, 760, 1.12],
    prepara(e) { e.est = { x: 930, u: 0, dir: 1, meta: 930, ojo: -9, abre: 0, k: null, sueno: 0 }; e.sor = [luciernagas(e, 290, 640, 170), tilin(e, 800, 560, 100, [587, 740, 880]), tilin(e, 800, 760, 100, [494, 587, 740]), petalos(e, 2200, 220, 130, [0.8, 0.8, 0.9]), gracia(e, 1290, 1250, 90, 'raton', () => e.son.chilla())]; },
    async guion(e) {
      const s = e.est; e.camara(1620, 760, 1.35, 5); await e.di(56); e.camara(1150, 830, 1.25, 2.2); const di57 = e.di(57);
      // de puntillas: si va deprisa, el suelo cruje y ella abre un ojo
      let t = e.A - 1, suj = false, ant = null, v = 0, dicho = di57, sustos = 0; const META = 1560, ojea = () => { if (e.A - s.ojo < 2.6) return; s.ojo = e.A; sustos++; e.son.chirria(); e.son.latido(); setTimeout(() => e.son.latido(), 420); };
      const mira = () => { const q = e.A - s.ojo; return q >= 0 && q < 2.3; }; s.mira = mira;
      e.sigue = () => [mez(s.x, 1800, 0.35), 820, 1.3];
      e.al = { baja: (x, y) => { suj = true; ant = [x, y, e.A]; v = 0; if (!mira()) s.meta = x; return true; }, mueve: (x, y) => { if (!suj) return; const d = Math.hypot(x - ant[0], y - ant[1]), q = Math.max(0.012, e.A - ant[2]); v = mez(v, d / q, 0.18); ant = [x, y, e.A]; if (e.lejos(x, y)) t = e.A; if (mira()) { if (d > 30 && e.A - s.ojo > 1 && !s.mas) { s.mas = 1; s.ojo = e.A - 0.3; e.son.chirria(); } return; } s.mas = 0; if (v > 1500 && sustos < 5) { v = 0; ojea(); s.meta = s.x; } else s.meta = x; }, sube: () => { suj = false; s.meta = s.x; } };
      await e.hasta(() => {
        if (!mira()) { if (suj && ant) s.meta = Math.max(s.meta, Math.min(META, ant[0])); if (!suj && e.A - t > 16.8) s.meta = META; const d = Math.max(0, Math.min(META, s.meta) - s.x), p = Math.min(d, 150 * e.dt); if (p > 0) { s.x += p; s.u += p; s.anda = e.A; } } else if (!suj) t = Math.max(t, e.A - 5);
        if (s.x > 1240 && !s.mitad) { s.mitad = 1; dicho = di57.then(() => e.di(58)); s.meta = s.x; ojea(); }
        e.mano = !suj && !mira() && e.A - t > 4.6 ? [s.x + 40, 1060, s.x + 300, 1060] : null; return s.x >= META - 8;
      });
      e.al = {}; e.mano = null; e.sigue = null; await dicho; await e.hasta(() => !mira());
      // la llave, despacito
      e.marca('cerca'); e.camara(1780, 860, 1.95, 1.8); await e.espera(1.2); t = e.A; suj = false; const MANO = [1668, 1010]; s.k = [...LLAVE];
      e.al = { baja: (x, y) => { if (Math.hypot(x - s.k[0], y - s.k[1]) < 130) { suj = true; ant = [x, y, e.A]; v = 0; e.son.coge(); return true; } }, mueve: (x, y) => { if (!suj) return; const d = Math.hypot(x - ant[0], y - ant[1]); v = mez(v, d / Math.max(0.012, e.A - ant[2]), 0.18); ant = [x, y, e.A]; if (e.lejos(x, y)) t = e.A; if (mira()) return; s.suelta = 1; s.k = [mez(s.k[0], x, 0.4), mez(s.k[1], y, 0.4)]; if (v > 1500 && sustos < 7) { v = 0; ojea(); } }, sube: () => { suj = false; } };
      await e.hasta(() => { e.mano = !suj && !mira() && e.A - t > 4.2 ? [...s.k, ...MANO] : null; if (!suj && e.A - t > 16.8) { s.suelta = 1; const k = 1 - Math.exp(-e.dt * 2.2); s.k = [mez(s.k[0], MANO[0], k), mez(s.k[1], MANO[1], k)]; } return Math.hypot(s.k[0] - MANO[0], s.k[1] - MANO[1]) < 70; });
      e.al = {}; e.mano = null; s.tiene = 1; e.son.brillo(); e.chispas(...MANO, 16, { color: [1, 0.9, 0.5], v: 220 }); await e.di(59);
      // de vuelta, a la jaula
      e.marca('vuelve'); s.dir = -1; e.sigue = () => [s.x - 120, 850, 1.35]; await e.hasta(() => { const p = Math.min(s.x - 905, 330 * e.dt); s.x -= p; s.u += p; s.anda = e.A; return s.x <= 906; }); e.sigue = null; e.camara(760, 930, 1.7, 1.2);
      await pulsa(e, 1, [JB[0] + 115, JB[1] - 210], () => { s.tiene = 0; e.son.clonc(); e.marca('gira'); }, { radio: 220, ayuda: 14 }); await e.espera(0.4); e.marca('abre'); e.son.chirria(); e.son.brillo(); await e.espera(0.9); e.marca('fuera'); e.son.brinca(); await e.espera(0.7); e.marca('abrazo'); await e.di(60);
      // ¡los dos ojos!
      e.marca('despierta'); s.ojo = e.A + 0.4; e.son.latido(); e.camara(1660, 700, 1.5, 0.9); await e.espera(0.8); e.son.latido(); e.marca('fija'); await e.di(61); e.son.latido(); await e.espera(0.5);
    },
    dibuja(e) {
      const { A, dt } = e, s = e.est, q = A - s.ojo, oj = Math.max(su(0, 0.18, q) * (1 - su(2, 2.3, q)), e.k('fija', 0, 0.1)), me = 0.013 * S(A * 1.25) * (1 - oj), j = [[1900, 760, 430, me, 1880, 1230], [1860, 640, 60, 0, 0, 0, 0, 12 * e.boca('Bruja') + 5 * (0.5 + 0.5 * S(A * 1.25)) * (1 - oj)]];
      e.pinta('f-llave', { caja: CAJA, j }); if (!s.suelta) e.pinta('q-duerme', { j }); if (oj > 0) e.pinta('q-ojo', { j, al: oj });
      if (oj < 0.1 && Math.floor(A / 5.03) !== s.ro) { s.ro = Math.floor(A / 5.03); e.son.ronca(); } if (oj < 0.1 && azar() < dt * 1.6) e.nace({ x: 1880, y: 560, vx: 20, vy: -56, vida: 2.6, tam: 26, crece: 1.1, tipo: 0, suma: 0, color: [0.8, 0.85, 1], fuerza: 0.35, onda: 1 + azar() * 6 });
      // la jaula y Hansel
      const ab = e.de('abre') >= 0, fu = e.de('fuera'), H = 385, m = salto(e, 'raton'); nino(e, 'r-quieto', 1290, 1285 + m, 150); sombra(e, JB[0], 1240, 190, 0.6);
      jaula(e, JB[0], JB[1], JB[2], fu < 0 ? (x, y, r) => nino(e, e.de('gira') >= 0 ? 'h-brazos' : 'h-punos', x, y, H, { quien: 'Hansel', sin: true, px: JB[0], py: -20, rot: r }) : null, { abierta: ab, rot: 0.01 * S(A * 1.2) + (fu >= 0 ? 0.05 * Math.exp(-2 * fu) * S(fu * 6) : 0) });
      // Gretel, de puntillas; quieta, con el dedo en los labios
      const an = A - (s.anda ?? -9) < 0.12, E = 430 / 545; if (e.de('abrazo') >= 0) nino(e, e.de('fija') >= 0 ? 'd-miedo' : 'd-abrazo', 930, 1262, 425, { quien: 'Hansel', rot: e.de('fija') >= 0 ? 0.01 * S(A * 24) : 0 });
      else {
        if (fu >= 0) { const k = lim(fu / 0.7); nino(e, 'h-brazos', mez(JB[0], 840, k), mez(JB[1] - 40, 1262, k) - 150 * S(k * Math.PI), H, { sin: k < 1 }); }
        if (an) { pisa(e, 'p', s.u / 46); sombra(e, s.x, 1260, 85, 0.65); anda(e, 'g-puntas', s.u, s.x, 1262, E, { ciclo: 300, espejo: s.dir < 0 }); } else nino(e, oj > 0.3 ? 'g-chsss' : e.de('cerca') >= 0 && !s.tiene && e.de('gira') < 0 ? 'g-senala' : 'g-chsss', s.x, 1262, 425, { quien: 'Gretel', espejo: s.dir < 0 });
      }
      if (s.suelta && e.de('gira') < 0) { const [x, y] = s.tiene ? [s.x + 78 * s.dir, 1045 + (an ? 5 * S(s.u / 23) : 0)] : s.k; cosa(e, 'o-llave', x, y, 84, { bri: 0.1 + 0.08 * S(A * 5), rot: 0.1 * S(A * 3) }); }
      e.velo = { osc: 0.16 + 0.3 * e.k('fija', 0, 1.2), rayo: [250, 420, 0.95, 0.35], rayoc: [0.5, 0.7, 1, 0.16], luces: [[280, 640, 260, 0.14, [0.45, 0.65, 1]], ...(oj > 0 ? [[1908, 590, 80, 0.3 * oj, [1, 0.25, 0.15]]] : []), ...(s.k ? [[...(s.tiene ? [s.x + 78 * s.dir, 1045] : s.k), 80, 0.3, [1, 0.85, 0.4]]] : [])] };
    },
  };

  // ---------------------------------------------------------------- 12. El horno
  const BOCA_H = [1615, 800];
  const horno = {
    ancho: LARGA, imgs: ['f-horno', 'q-cierra', 'so-3', 'so-2', 'b-andaS', 'b-mandaS', 'b-rieS', 'b-asoma', 'b-cuelga', 'b-mano1', 'b-mano2', 'q-labio', 'b-cae', 'g-nose', 'g-empuja', 'g-chsss', 'g-senala', 'h-empuja', 'h-punos', 'd-miedo', 'd-abrazo', 'o-humo', ...[1, 2, 3, 4, 5, 6, 7].map((i) => `o-fuelle${i}`)],
    camara: [900, 720, 1.1],
    prepara(e) { e.est = { bx: -200, bu: 0, as: 0, van: 0, ab: 0.42, n: 0, tira: 0, so: -9 }; e.sor = [tilin(e, 1130, 660, 110, [392, 494, 587]), petalos(e, 1200, 960, 120, [1, 0.95, 0.85]), tilin(e, 2230, 640, 90, [440, 554, 659]), petalos(e, 2270, 1160, 130, [1, 0.95, 0.85]), petalos(e, 460, 1010, 90, [1, 0.6, 0.3]), petalos(e, 820, 970, 90, [0.8, 0.5, 1])]; },
    async guion(e) {
      const s = e.est; e.marca('sombra'); e.son.latido(); e.camara(880, 760, 1.18, 3); await e.espera(1.1); e.son.latido(); await e.espera(1); e.son.latido(); e.marca('entra'); await e.espera(1.5); await e.di(62); e.camara(1330, 820, 1.28, 2); e.marca('duda'); await e.di(63); e.marca('va'); const di64 = e.di(64); await e.espera(1.7); await di64;
      // espera… espera… ¡ahora!
      e.marca('asoma'); e.camara(1380, 860, 1.42, 2.4); const di65 = e.di(65); let t = e.A, ini = null, ya = false; await Promise.race([di65, e.hasta(() => e.A - t > 5.5)]); e.marca('lista'); e.son.brillo(); t = e.A;
      const empuja = () => { if (!ya) { ya = true; } };
      e.al = { baja: (x, y) => { ini = [x, y]; s.dedo = 0; return true; }, mueve: (x, y) => { if (ini) { if (e.lejos(x, y)) t = e.A; s.dedo = lim((x - ini[0]) / 260); if (x - ini[0] > 170) empuja(); } }, sube: () => { ini = null; s.dedo = 0; s.van++; e.son.golpe(); if (s.van >= 2) empuja(); } };
      await e.hasta(() => { e.mano = !ini && !ya && e.A - t > 3.9 ? [1090, 1010, 1420, 1010] : null; if (!ini && e.A - t > 16.8) empuja(); return ya; });
      e.al = {}; e.mano = null; e.marca('empuja'); e.son.golpe(); e.son.brinca(); e.tiembla(1); await e.espera(0.3); await fuelle(e, s); e.marca('cae'); e.son.estalla(); const di66 = e.di(66); await e.espera(1.8); e.marca('cierra'); e.son.golpe(); e.son.clonc(); e.tiembla(1.3); await di66;
      // el cerrojo
      await pulsa(e, 1, [1720, 780], () => { e.marca('cerrojo'); e.son.clonc(); e.son.raja(); e.chispas(1860, 790, 14, { v: 240 }); }, { radio: 260, ayuda: 12 }); await e.espera(0.4);
      e.marca('humo'); e.son.cohete(); e.tiembla(0.8); e.camara(1500, 700, 1.15, 2); await e.di(67); e.marca('tiembla'); e.son.cruje(); e.tiembla(1); for (let i = 0; i < 3; i++) setTimeout(() => e.son.cruje(), 500 * i); await e.di(68); e.son.parte(); e.tiembla(1.2); await e.espera(0.4);
    },
    dibuja(e) {
      const tb = e.de('traba'), { A, dt } = e, s = e.est, H = 760, so = Math.exp(-3 * (A - s.so)), en = e.de('entra'), va = e.de('va'), as = e.k('asoma', 0, 1), em = e.de('empuja'), ca = e.de('cae'), ci = e.de('cierra'), te = e.k('tiembla', 0, 1), hu = e.de('humo');
      s.jh = [[1615, 780, 170, ci < 0 ? 0.5 * S(A * 0.8) + 0.9 * s.tira * S(A * 2.1) : 0, 1615, 780, 0, 0, 1 + 0.06 * S(A * 3) + 0.2 * so], [1615, 940, 150, 0, 0, 0, 0, 10 * S(A * 5)], [1615, 560, 190, 0, 0, 0, 0, -26 * so], [1615, 400, 230, 0, 0, 0, 0, -10 * so, 1 + 0.07 * so]]; e.pinta('f-horno', { caja: CAJA, j: s.jh }); // al soplarle, la boca se abre y ruge
      // la sombra, que llena la pared antes de que se la vea
      { const k = e.k('sombra', 0, 3), f = 1 - e.k('duda', 0, 1.4), al = 0.62 * k * f; if (al > 0) { const h = mez(420, 1010, k), [, , a, b] = medida(e, 'so-3'), w = h * a / b, x = mez(230, 590, k); e.pinta('so-3', { caja: [x - w / 2, 1000 - h, x + w / 2, 1000], px: x, py: 1000, al, rot: 0.02 * S(A * 1.7), j: [[x + w * 0.35, 1000 - h * 0.6, h * 0.22, 0.13 * S(A * 3), x, 1000 - h * 0.6]] }); } }
      // la bruja
      const FX = 1395; if (tb >= 0 && ca < 0) agarrada(e, s, tb, so); else if (ca < 0) {
        let m = null; if (en >= 0) { const k = va >= 0 ? su(0, 1.6, va) : 0, x = va >= 0 ? mez(700, FX - 40, k) : mez(-220, 700, su(0, 1.5, en)); m = Math.abs(x - s.bx) > 0.6 && (en < 1.5 || (va >= 0 && va < 1.6)); s.bu += Math.abs(x - s.bx); s.bx = x;
          if (m) { pisa(e, 'b', s.bu / 60); sombra(e, x, 1262, 170, 0.7); anda(e, 'b-andaS', s.bu, x, 1262, H / 650, { ciclo: 400 }); }
          else if (as > 0) { const li = e.de('lista') >= 0 ? 1 : 0.8 * (0.5 + 0.5 * S(e.de('asoma') * 2.2)); s.as = mez(s.as, li, 1 - Math.exp(-dt * 4)); nino(e, 'b-asoma', FX, 1258, H, { quien: 'Bruja', rot: 0.1 * s.as + (em >= 0 ? 0.25 * su(0, 0.3, em) : 0), bri: li === 1 ? 0.04 + 0.04 * S(A * 8) : 0, j: [[FX - 90, 760, 150, 0.03 * S(A * 6), FX - 60, 900]] }); }
          else nino(e, e.de('duda') >= 0 ? 'b-rieS' : 'b-mandaS', x, 1262, H, { quien: 'Bruja' }); }
      } else if (ca < 1.7) { const k = lim(ca / 1.7), q = su(0, 1, k); const [, , a, b] = medida(e, 'b-cae'), h = 590, w = h * a / b, x = mez(1640, BOCA_H[0], su(0, 0.6, k)) + 90 * (1 - k) * S(k * 14), y = mez(790, BOCA_H[1], su(0, 0.6, k)) + 60 * (1 - k) * Math.cos(k * 14) - 60 * (1 - k); e.pinta('b-cae', { caja: [x - w / 2, y - h / 2, x + w / 2, y + h / 2], px: x, py: y, esc: mez(0.78, 0.06, q), rot: q * 7, al: 1 - su(0.85, 1, k), bri: 0.3 * q }); if (azar() < dt * 60) e.nace({ x: BOCA_H[0], y: BOCA_H[1], vx: azar() * 500 - 250, vy: azar() * 400 - 200, vida: 0.8, tam: 30, tipo: 1, color: [0.9, 0.5, 1] }); }
      if (ci >= 0) { const k = lim(ci / 0.12), te2 = Math.exp(-5 * ci) * S(ci * 40) * 6 + (hu >= 0 ? 2.5 * S(A * 40) * (1 - su(2, 5, hu)) : 0); e.pinta('q-cierra', { al: k, x: te2, bri: 0.05 + 0.05 * S(A * 5) }); }
      // el humo morado, con sus formas
      if (hu >= 0) { for (let i = 0; i < 4; i++) { const k = (hu - i * 0.7) / 3.4; if (k > 0 && k < 1) { const x = 1615 + (i % 2 ? 1 : -1) * 260 * k, y = 640 - 520 * k; cosa(e, 'o-humo', x, y, 330 + 420 * k, { al: 0.72 * S(k * Math.PI), rot: (i % 2 ? 1 : -1) * 0.5 * k }); } } if (azar() < dt * 40) e.nace({ x: 1450 + azar() * 330, y: 620 + azar() * 360, vx: azar() * 160 - 80, vy: -140 - azar() * 160, vida: 2.4, tam: 26 + azar() * 34, tipo: azar() < 0.5 ? 1 : 0, color: azar() < 0.5 ? [0.8, 0.4, 1] : [1, 0.6, 0.9], onda: 1 + azar() * 6 }); }
      if (te > 0 && azar() < dt * 22) e.nace({ x: azar() * LARGA, y: 100, vx: 0, vy: 60, g: 700, vida: 1.6, tam: 14 + azar() * 16, tipo: 0, suma: 0, color: MIGA });
      // los niños
      const K = 425, em1 = em >= 0 && em < 1.1 ? su(0, 0.25, em) : 0; pintaFuelle(e, s, tb); if (tb >= 0 && ca < 1.3) alFuelle(e, s, tb, K); else if (ca >= 1.3) nino(e, te > 0 || ci < 1 ? 'd-miedo' : 'd-abrazo', 740, 1268, K, { quien: 'Hansel', y: hu >= 0 && !te ? -14 * Math.abs(S(A * 6)) : 0 });
      else if (as > 0) { const q = e.de('lista') >= 0 ? 1 : 0, X = 1085 + 150 * em1 + 40 * (s.dedo || 0) + 5 * S(A * 6) * q; if (q) { nino(e, 'h-empuja', X - 130, 1280, K * 0.95); nino(e, 'g-empuja', X, 1270, K); } else { nino(e, 'h-punos', 930, 1280, K * 0.95); nino(e, 'g-chsss', 1060, 1270, K, { quien: 'Gretel' }); } }
      else if (e.de('duda') >= 0 && va < 0.2) { nino(e, 'g-nose', 1080, 1268, K, { quien: 'Gretel', espejo: true }); nino(e, 'h-punos', 1230, 1280, K * 0.95, { espejo: true }); } else nino(e, 'd-miedo', va >= 0 ? mez(1100, 980, su(0, 1, va)) : 1100, 1268, K, { rot: 0.008 * S(A * 24) });
      const f = 0.85 + 0.15 * S(A * 8) * S(A * 5.3); e.velo = { osc: 0.2 + 0.18 * e.k('sombra', 0, 2) * (1 - e.k('duda', 0, 1)), luces: [[...BOCA_H, ci >= 0 ? 380 : 520 + 260 * so, (ci >= 0 ? 0.22 : tb >= 0 && ca < 0 ? 0.1 + 0.16 * so : 0.36 + 0.3 * so) * f, [0.8, 0.35, 1]], [1615, 390, 260, 0.2 * f, [0.8, 0.35, 1]], ...(ca >= 0 && ca < 1.9 ? [[...BOCA_H, 900, 0.6 * S(lim(ca / 1.9) * Math.PI), [0.9, 0.5, 1]]] : [])] };
    },
  };

  /** Se ha agarrado al marco: con cada soplido del fuelle, el horno tira más de ella. Subir y bajar el dedo mueve el fuelle; un toque da un soplido. */
  const SOPLOS = 5;
  async function fuelle(e, s) {
    e.marca('traba'); e.son.tiron(); e.camara(1290, 830, 1.2, 1.2); e.son.resbala(); e.arriba(true); await e.di(103); let t = e.A, ini = null, m = 0, meta = 0, sola = -9, pend = false, listo = false, pica = null; const di104 = e.di(104);
    const sopla = () => { if (s.n >= SOPLOS) return; const ay = e.A - t > 9; s.n++; s.so = e.A; t = ay ? e.A - 13.4 : e.A; listo = false; e.son.soplido(); e.son.ruge(); e.tiembla(0.5 + 0.25 * s.n); for (let i = 0; i < 16; i++) e.nace({ x: 1440 + azar() * 60, y: 1150 - azar() * 60, vx: 250 + azar() * 260, vy: -260 - azar() * 420, vida: 1, tam: 20 + azar() * 34, tipo: azar() < 0.4 ? 1 : 0, color: [0.85, 0.45, 1] }); if (s.n === 3) pica = di104.then(() => e.di(105)); };
    e.al = { baja: (x, y) => { ini = y; m = 0; return true; }, mueve: (x, y) => { if (ini === null) return; m += Math.abs(y - ini) > 25 ? 1 : 0; if (e.lejos(x, y)) t = e.A; meta = lim((1235 - y) / 260); }, sube: () => { if (m < 2 && e.A - sola > 0.62 && !pend) { sola = e.A; pend = true; } ini = null; meta = 0; } };
    await e.hasta(() => {
      const q = e.A - sola, solo = q < 0.62 ? S(Math.min(1, q / 0.55) * Math.PI) ** 0.8 : 0; s.ab += (Math.max(ini === null ? 0 : meta, solo, ini === null && q > 0.62 ? 0.42 : 0) - s.ab) * (1 - Math.exp(-e.dt * 16));
      if (s.ab > 0.55 && !listo) { listo = true; e.son.aire(0.7); } if (listo && s.ab < 0.24 && ini !== null) sopla(); if (pend && q > 0.5) { pend = false; sopla(); } // el soplido no depende de que dé tiempo a pintar el fuelle abierto
      e.mano = ini === null && q > 1.5 && e.A - t > 4.5 ? [930, 960, 930, 1190] : null; if (ini === null && !pend && e.A - t > 15) { sola = e.A; pend = true; t = e.A - 13.4; } return s.n >= SOPLOS && e.A - s.so > 0.35;
    }); e.al = {}; e.mano = null; await di104; await pica; e.arriba(false);
  }
  /** La bruja, dentro de la boca del horno, con las dos manos clavadas en el labio: el horno tira de ella hacia el fondo y las uñas resbalan. */
  const LABIO = [1605, 942], MANO = [340, 385]; // el borde donde se agarra, y dónde están sus manos en el dibujo (b-cuelga)
  function agarrada(e, s, tb, so) {
    const { A, dt } = e; s.tira += (s.n / SOPLOS - s.tira) * (1 - Math.exp(-dt * 7)); const en = su(0, 0.42, tb), p = s.tira, dentro = en > 0.55, k = mez(1.23, 1 - 0.26 * p - 0.05 * so, en), rs = p > 0.05 ? 5 * S(A * 29) * (0.3 + p) : 1.5 * S(A * 23), X = mez(1290, LABIO[0], en) + rs + 34 * p, Y = mez(985, LABIO[1], en) - 170 * S(en * Math.PI) - 5 * so;
    const [, , w, h] = medida(e, 'b-cuelga'), x0 = X - MANO[0] * k, y0 = Y - MANO[1] * k, o = { px: X, py: Y, rot: -0.5 * S(en * Math.PI) + 0.05 * S(A * 13) * (0.3 + p) - 0.09 * so - 0.05 * p }, j = [[x0 + 160 * k, y0 + 150 * k, 170 * k, 0.09 * S(A * 11) + 0.12 * so, x0 + 300 * k, y0 + 260 * k]];
    const cuerpo = () => (en < 0.5 ? nino(e, 'b-asoma', mez(1395, 1500, en), 1258 - 190 * S(en * Math.PI), 760 * mez(1, 0.9, en), { sin: true, rot: 0.35 + 0.5 * en }) : e.pinta('b-cuelga', { caja: [x0, y0, x0 + w * k, y0 + h * k], ...o, j, bri: 0.03 })), labio = () => e.pinta('q-labio', { j: s.jh });
    if (dentro) { cuerpo(); labio(); } else { labio(); cuerpo(); }
    if (dentro) { const u = su(0.55, 0.8, en); for (const [id, a, b, r] of [['b-mano1', 350, 312, 1], ['b-mano2', 263, 309, 0]]) { const [, , mw, mh] = medida(e, id), kk = mez(k, 1, 0.6), hx = X + (a - MANO[0]) * kk + (r ? 40 * p : -24 * p), hy = Y + (b - MANO[1]) * kk + 9 * p * S(A * 31 + r * 2); e.pinta(id, { caja: [hx, hy, hx + mw * kk, hy + mh * kk], px: hx + mw * kk * 0.4, py: hy, al: u, rot: (r ? -1 : 1) * 0.07 * p }); } if (so > 0.5 && azar() < dt * 30) e.nace({ x: X + azar() * 120 - 60, y: Y + 8, vx: azar() * 120 - 60, vy: 60, g: 500, vida: 0.6, tam: 10, tipo: 0, suma: 0, color: [0.55, 0.28, 0.12] }); }
    if (azar() < dt * (14 + 60 * so)) { const a = 2.2 + azar() * 2.6, r = 420 + azar() * 420; e.nace({ x: BOCA_H[0] + r * Math.cos(a), y: BOCA_H[1] - r * S(a) * 0.6, vx: -r * Math.cos(a) / 0.8, vy: r * S(a) * 0.6 / 0.8, vida: 0.8, tam: 14 + azar() * 24, tipo: 0, suma: 0, color: azar() < 0.5 ? [0.93, 0.86, 0.72] : [0.8, 0.5, 0.95], fuerza: 0.8 }); } // harina y azúcar, hacia dentro
  }
  const sitioF = (tb) => (tb < 0 ? 270 : mez(270, 880, su(0.1, 1.2, tb))); // espera en un rincón, y Hansel lo empuja hasta el horno
  function pintaFuelle(e, s, tb) { const x = sitioF(tb), w = 580, h = w * 430 / 640, i = 1 + Math.round(6 * lim(s.ab)), hin = 1 + 0.04 * Math.exp(-6 * (e.A - s.so)) * S((e.A - s.so) * 30); sombra(e, x + w * 0.45, 1296, w * 0.52, 0.85); e.pinta(`o-fuelle${i}`, { caja: [x, 1300 - h, x + w, 1300], px: x + w * 0.9, py: 1290, alto: hin, bri: 0.35 }); }
  function alFuelle(e, s, tb, K) {
    const x = sitioF(tb), q = su(0.1, 1.2, tb), an = q < 1, u = x; if (an) pisa(e, 'p', u / 60); const ab = s.ab, X = x - 62;
    nino(e, 'g-senala', X - 215, 1262, K, { quien: 'Gretel', y: -9 * Math.abs(S(e.A * 7)) * (an ? 0 : 1) }); nino(e, 'h-empuja', X, 1282 - (an ? 8 * Math.abs(S(u / 40)) : 0), K * 0.95, { quien: 'Hansel', rot: an ? 0.05 : 0.4 - 0.62 * ab, alto: an ? 1 : 0.88 + 0.14 * ab });
  }

  // ---------------------------------------------------------------- 13. La casa se cae
  // lo que hay que saltar, en metros de pasillo: `cae` = viene del techo justo antes
  const TRABAS = [['o-galletas', 1700, 230], ['o-viga', 2750, 300, 1], ['o-baldosaB', 3750, 330], ['o-columna', 4700, 320, 1], ['o-helado', 5650, 230, 1], ['o-baldosaB', 6500, 340], ['o-viga', 7400, 310, 1], ['o-galletas', 8150, 240]], FINAL = 9100, VEL = 590, PX = 960, YP = 1246;
  const derrumbe = {
    ancho: LARGA, imgs: ['f-pasillo', 'f-claro', 'f-ruinas', 'o-casa', 'o-trozos', 'o-galletas', 'o-viga', 'o-baldosaB', 'o-columna', 'o-helado', 'o-bizcocho', 'o-ola', 'o-cofre', 'o-cofreB', 'g-corre', 'h-corre', 'd-salta', 'd-vuela', 'd-espalda', 'd-miedo', 'g-senala', 'g-empuja', 'g-susto', 'h-empuja', 'h-come', 'h-brazos', 'h-punos', 'o-cuerda', 'y-galleta'],
    camara: [1080, 760, 1.12],
    prepara(e) { e.est = { X: 0, v: VEL, u: 0, sal: -9, ola: 0, tro: -9, tr: TRABAS.map(([id, x, w, cae]) => ({ id, x, w, cae })), toca: 0, hi: 0, hm: 0, ti: 0, tg: -9 }; e.sor = [tilin(e, 600, 400, 110), petalos(e, 1450, 700, 110, [1, 0.5, 0.6]), petalos(e, 1920, 620, 120, [1, 0.7, 0.4]), hojarasca(e, 300, 170, 200), conPajaros(e, 2150, 170, 200), petalos(e, 420, 700, 110, [1, 0.5, 0.7])]; },
    async guion(e) {
      const s = e.est; e.marca('corre'); e.tiembla(0.6); const dice = e.di(69), salta = () => { if (e.A - s.sal > 0.78) { s.sal = e.A; e.son.brinca(); } };
      e.al = { baja: () => { s.toca = e.A; salta(); return true; } };
      await e.hasta(() => { const o = s.tr.find((q) => q.x - s.X - PX > -40), d = o ? o.x - s.X - PX : 9e3; e.mano = d < 520 && d > 60 && e.A - s.sal > 0.8 && (s.cho || 0) + (s.toca ? 0 : 1) > 0 ? [PX, 1010] : null; if (d < 245 && d > 180 && (!s.toca || e.A - s.toca > 6)) salta(); return s.X >= FINAL; });
      e.al = {}; e.mano = null; await dice;
      // fuera: ¡salta!
      e.marca('fuera'); e.camara(1190, 820, 1.32, 0.05); e.tiembla(0.8); await e.espera(0.5); e.marca('brinco'); e.son.brinca(); const di70 = e.di(70); await e.espera(1.3); await di70; await cuerda(e, s);
      // ¡PUM! Y luego llueven galletas
      e.marca('cae'); s.t = 0; e.camara(1190, 640, 1.03, 0.35); e.son.estalla(); e.son.parte(); e.son.golpe(); e.tiembla(2.4); e.chispas(1190, 800, 40, { v: 900, color: [1, 0.9, 0.6], tam: 40 }); for (let i = 0; i < 14; i++) nubarron(e, 760 + azar() * 860, 1010 - azar() * 420, 210, [0.98, 0.93, 0.85], 0.6, -90);
      await e.espera(0.7); e.son.cohete(); await e.espera(0.9); for (let i = 0; i < 9; i++) { e.son[['clonc', 'golpe', 'toc', 'raja', 'clonc', 'golpe', 'clonc', 'toc', 'cae'][i]](); e.tiembla(0.8 - i * 0.07); await e.espera(0.17); } await e.espera(0.9);
      e.marca('ruinas'); e.camara(1010, 900, 1.35, 1.2); await e.espera(0.5); e.marca('coscorron'); await e.espera(0.55); e.son.toc(); e.tiembla(0.3); await e.espera(0.75); e.marca('come'); e.son.bocado(); await e.espera(0.55); e.son.bocado(); await e.espera(0.7);
      e.marca('cofre'); e.son.brillo(); e.camara(1130, 950, 1.55, 1.8); await e.di(71); await pulsa(e, 1, [1300, 1130], () => { e.marca('abre'); e.son.chirria(); e.son.brillo(); [659, 784, 988, 1319].forEach((f, i) => e.son.nota(f, 0.6, i * 0.1)); e.chispas(1300, 1100, 30, { color: [1, 0.85, 0.35], v: 420 }); }, { radio: 240, ayuda: 14 }); await e.espera(1.2);
    },
    dibuja(e) {
      const { A, dt } = e, s = e.est; if (e.de('fuera') < 0) {
        // --- corriendo por el pasillo: la casa pasa y ellos se quedan en su sitio
        const tro = A - s.tro, frena = tro < 0.7 ? 0.45 : 1; if (e.de('corre') >= 0) { const d = VEL * frena * Math.min(1, e.de('corre') / 0.6) * dt; s.X += d; s.u += d; } const o = -(s.X % 3000), T = 4 * S(A * 39);
        for (const x of [o, o + 3000]) if (x < LARGA) e.pinta('f-pasillo', { caja: [x, T, x + 3000.5, 1333 + T], j: [600, 1450, 2320].map((l, i) => [x + l, 390, 120, 0.22 * S(A * 4 + i), x + l, 150]) });
        const p = A - s.sal, alt = (q) => (q > 0 && q < 0.78 ? 235 * S(q / 0.78 * Math.PI) : 0), yg = alt(p), yh = alt(p - 0.12);
        for (const q of s.tr) {
          const x = q.x - s.X, [, , a, b] = medida(e, q.id), h = q.w * b / a; if (x > LARGA + 400 || x < -500) continue; const hoy = q.id === 'o-baldosaB';
          if (hoy) { e.pinta(q.id, { caja: [x - q.w / 2, YP - 44, x + q.w / 2, YP + 62] }); if (azar() < dt * 6) nubarron(e, x, YP, 40, [0.4, 0.25, 0.15], 0.3); }
          else { const k = q.cae ? lim((LARGA * 0.86 - x) / 420) : 1; if (q.cae && k > 0 && !q.sue) { q.sue = 1; e.son.cruje(); } if (k >= 1 && !q.dio) { q.dio = 1; if (q.cae) { e.son.golpe(); e.tiembla(0.8); for (let i = 0; i < 6; i++) nubarron(e, x + azar() * 200 - 100, YP, 70, [0.75, 0.6, 0.45], 0.45); } } sombra(e, x, YP + 14, q.w * 0.5 * k, 0.7); cosa(e, q.id, x, mez(-160, YP + 20 - h / 2, k * k), q.w, { rot: (1 - k) * 2.2 }); }
          if (!q.pas && x < PX - 10) { q.pas = 1; if (yg < 70) { s.tro = A; s.cho = (s.cho || 0) + 1; s.ola = Math.min(1, s.ola + 0.5); e.son.hipo(); e.chispas(PX, YP - 60, 14, { tipo: 0, suma: 0, color: MIGA, v: 260, tam: 18, g: 800 }); e.tiembla(0.4); } else { s.cho = 0; e.son.nota([523, 587, 659, 698, 784, 880, 988, 1047][s.tr.indexOf(q)], 0.6); e.chispas(PX, YP - 120, 9, { v: 200 }); } }
        }
        // la ola de nata, siempre detrás
        s.ola = Math.max(0, s.ola - dt * 0.18); { const W = 1150, h = W * 456 / 702, x = 40 + 230 * s.ola + 26 * S(A * 2.3), y = 1350; for (const [dx, m] of [[-620, 0.9], [0, 1]]) e.pinta('o-ola', { caja: [x + dx - W / 2, y - h * m, x + dx + W / 2, y], px: x + dx, py: y, rot: 0.03 * S(A * 3 + dx), alto: 1 + 0.04 * S(A * 4 + dx), j: [[x + dx + W * 0.2, y - h * 0.75, 260, 0.08 * S(A * 3.4), x + dx, y - h * 0.4]] }); if (azar() < dt * 16) e.nace({ x: x + 400 + azar() * 160, y: 900 + azar() * 300, vx: 160 + azar() * 160, vy: -160, g: 600, vida: 0.9, tam: 22 + azar() * 20, tipo: 0, suma: 0, color: [1, 0.98, 0.94] }); }
        const cae = tro < 0.7 ? 0.16 * S(tro / 0.7 * Math.PI) : 0; if (!yg) pisa(e, 'p', s.u / 95); camina(e, 'h', s.u + 160, PX - 175, YP + 10 - yh, 415, 1, 0, { corre: true, rot: cae }); camina(e, 'g', s.u, PX, YP - yg, 430, 1, 0, { corre: true, rot: cae });
        if (azar() < dt * 9) nubarron(e, azar() * LARGA, 60, 70, [0.6, 0.45, 0.3], 0.35, 120); if (azar() < dt * 16) e.nace({ x: azar() * LARGA, y: 80, vx: -250, vy: 90, g: 800, vida: 1.4, tam: 12 + azar() * 20, tipo: 0, suma: 0, color: azar() < 0.5 ? MIGA : [0.32, 0.17, 0.09] });
        e.velo = { osc: 0.08, fin: su(FINAL - 160, FINAL - 10, s.X), luces: [600, 1450, 2320].map((l) => [((l + o) % 3000 + 3000) % 3000, 420, 220, 0.18, [0.75, 0.4, 1]]) }; return;
      }
      // --- fuera
      const c = e.de('cae'), fin = e.k('ruinas', -0.7, 0.4), te = c < 0 && s.hm < 1 ? 1 : 0, H3 = CASA3; e.pinta('f-claro', { caja: CAJA }); if (fin > 0 && !H3) e.pinta('f-ruinas', { caja: CAJA, al: fin }); s.hm += (s.hi - s.hm) * (1 - Math.exp(-dt * 9)); const hm = s.hm + 0.5 * Math.exp(-4 * (A - s.tg)) * S((A - s.tg) * 17);
      if (H3) casa3(e, s, H3, c, hm, fin);
      else if (c < 0) e.pinta('o-casa', { x: 5 * S(A * 43), rot: 0.008 * S(A * 31), px: 1190, py: 1060, esc: 1 + 0.035 * hm, j: [[1190, 420, 330, 0.025 * S(A * 9), 1190, 900], [860, 640, 220, 0.02 * S(A * 11), 900, 1000], [1520, 640, 220, 0.02 * S(A * 10), 1500, 1000]] });
      else if (fin < 1) { // cada pedazo cae por su cuenta: primero lo de abajo, y lo demás detrás
        const L = e.cajas['o-trozos.lista']; if (!s.pz) s.pz = L.map(([x0, y0, x1, y1], i) => ({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0, vx: ((x0 + x1) / 2 - 1190) * 0.55 + azar() * 80 - 40, vy: -60 - azar() * 90, r: 0, vr: azar() * 5 - 2.5, t: 0.05 + 0.55 * (1 - (y1 - 210) / 890) * azar() + 0.1 * azar(), so: 960 + azar() * 110, i }));
        for (const q of s.pz) { if (c > q.t && !q.ya) { q.vy += 1500 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; if (q.y > q.so && q.vy > 0) { q.y = q.so; if (Math.abs(q.vy) < 170) q.ya = 1; else if (azar() < 0.5) nubarron(e, q.x, q.y, 90, [0.95, 0.85, 0.7], 0.5); q.vy *= -0.32; q.vx *= 0.55; q.vr *= 0.5; } } }
        for (const q of [...s.pz].sort((a, b) => a.so - b.so)) { const [, , , , u0, v0, u1, v1] = L[q.i]; e.pinta('o-trozos', { caja: [q.x - q.w / 2, q.y - q.h / 2, q.x + q.w / 2, q.y + q.h / 2], px: q.x, py: q.y, rot: q.r, trozo: [u0, v0, u1, v1], al: 1 - fin }); }
        if (c < 1.6 && azar() < dt * 34) nubarron(e, 780 + azar() * 820, 1010 - azar() * 160, 190 + azar() * 160, [0.97, 0.9, 0.8], 0.55);
      }
      if (te && azar() < dt * 20) e.nace({ x: 700 + azar() * 1000, y: 420 + azar() * 200, vx: 0, vy: 0, g: 800, vida: 1.1, tam: 14 + azar() * 16, tipo: 0, suma: 0, color: MIGA });
      if (fin > 0 && fin < 1 && azar() < dt * 60) e.nace({ x: 700 + azar() * 980, y: 1030 - azar() * 180, vx: azar() * 80 - 40, vy: -40, vida: 0.9, tam: 240, crece: 0.8, tipo: 0, suma: 0, color: [0.97, 0.9, 0.8], fuerza: 0.6 }); const co = e.de('cofre'), ab = e.de('abre'); if (co >= 0) { const k = lim(co / 0.7), y = mez(1010, 1200, su(0, 1, k)) - 150 * S(k * Math.PI), id = ab >= 0 ? 'o-cofreB' : 'o-cofre', [, , a, b] = medida(e, id), w = ab >= 0 ? 252 : 240, h = w * b / a; sombra(e, 1300, 1196, 140, 0.7 * k); e.pinta(id, { caja: [1300 - w / 2, y - h, 1300 + w / 2, y], px: 1300, py: y, rot: (1 - k) * 0.8, bri: 0.05 + 0.05 * S(A * 4), alto: 1 + (ab >= 0 ? 0.08 * Math.exp(-5 * ab) * S(ab * 24) : 0) }); if (ab >= 0 && azar() < dt * 14) e.nace({ x: 1200 + azar() * 200, y: 1080, vx: azar() * 60 - 30, vy: -90, vida: 1.4, tam: 24, tipo: 1, color: [1, 0.88, 0.4] }); }
      // salen de un salto por la puerta
      const b = e.de('brinco'), k = b >= 0 ? lim(b / 1.05) : 0, X = mez(1190, 950, k), Y = mez(1060, 1262, k); if (e.de('fuera') >= 0 && b < 0) nino(e, 'd-vuela', 1190, 1062, 190, { sin: true, al: su(0.1, 0.4, e.de('fuera')) }); else if (k < 1) nino(e, 'd-salta', X, Y - 230 * S(k * Math.PI), mez(190, 430, k), { sin: true, quien: 'Gretel' }); else if (co < 0) fuera(e, s, b, c); else { nino(e, 'h-brazos', 1020, 1262, 400, { quien: 'Hansel', y: -10 * Math.abs(S(A * 6)) }); nino(e, 'g-senala', 860, 1255, 420, { quien: 'Gretel' }); }
      e.velo = { osc: 0.03, fin: 1 - su(0, 0.4, e.de('fuera')), rayo: [700, -100, -0.4, 0.9], rayoc: [1, 0.85, 0.55, 0.12], luces: ab >= 0 ? [[1300, 1090, 230, 0.35, [1, 0.8, 0.35]]] : [] };
    },
  };

  const POMO = [1247, 902]; let CASA3 = null;
  /** La cuerda de regaliz que cuelga de la puerta: tres tirones, y a cada uno la casa se hincha más. */
  async function cuerda(e, s) {
    e.marca('cuelga'); e.son.resbala(); e.camara(1080, 830, 1.24, 1.2); await e.di(106); e.marca('coge'); const di107 = e.di(107); let t = e.A, ini = null, van = 0, ult = -9, sola = -9, pend = false; e.son.coge();
    const tiron = () => { if (e.A - ult < 0.75 || van >= 3) return; van++; t = e.A - t > 9 ? e.A - 13 : e.A; ult = s.tg = e.A; s.hi = [0, 1, 2.3, 3.8][van]; e.son.tiron(); e.son.cruje(); e.son.traga(van * 2); e.tiembla(0.5 + 0.35 * van); for (let i = 0; i < 10; i++) e.nace({ x: 760 + azar() * 860, y: 420 + azar() * 300, vx: 0, vy: 0, g: 800, vida: 1.2, tam: 14 + azar() * 18, tipo: 0, suma: 0, color: MIGA }); };
    e.al = { baja: (x) => { ini = x; s.dedo = 0; return true; }, mueve: (x, y) => { if (ini === null) return; if (e.lejos(x, y)) t = e.A; s.dedo = lim(Math.abs(ini - x) / 260); if (s.dedo > 0.8) { tiron(); ini = x; } }, sube: () => { if ((s.dedo || 0) < 0.15 && e.A - ult > 0.75) { sola = e.A; pend = true; } ini = null; s.dedo = 0; } };
    await e.hasta(() => { const q = e.A - sola; if (pend && q > 0.25) { pend = false; tiron(); } s.ti += (Math.max(s.dedo || 0, q < 0.3 ? 1 : 0, 0.9 * Math.exp(-3 * (e.A - s.tg))) - s.ti) * (1 - Math.exp(-e.dt * 14)); e.mano = ini === null && van < 3 && e.A - t > 4.5 ? [960, 1040, 700, 1070] : null; if (ini === null && !pend && e.A - t > 15) { sola = e.A; pend = true; t = e.A - 13; } return van >= 3 && e.A - ult > 0.5; });
    e.al = {}; e.mano = null; await di107; e.marca('parte'); e.son.latigazo(); e.son.raja(); s.ti = 0; s.hi = 4.6; const di108 = e.di(108); e.camara(1130, 760, 1.12, 1.6); for (let i = 0; i < 4; i++) { await e.espera(0.38); s.hi += 0.55; e.son.cruje(); e.son.traga(3 + i); e.tiembla(0.7 + i * 0.25); } await di108; e.son.latido(); await e.espera(0.35);
  }
  /** Los dos, fuera de la casa: miran, tiran de la cuerda, se asustan y, al final, a Hansel le cae una galleta. */
  function fuera(e, s, b, c) {
    const { A } = e, cg = e.de('coge'), pa = e.de('parte'), cu = e.de('cuelga'), co = e.de('coscorron'), ti = s.ti, X = 905 - 95 * ti - 30 * s.hm * (pa < 0 ? 1 : 0), gi = -0.08 - 0.26 * ti, mano = [X + 178 * Math.cos(gi) + 244 * S(gi), 1268 + 178 * S(gi) - 244 * Math.cos(gi)]; // sus manos, según se echa hacia atrás
    if (cu >= 0 && pa < 0) { // la cuerda, colgando o tirante
      const a = POMO, z = cg >= 0 ? [mez(1205, mano[0], su(0, 0.35, cg)), mez(1150, mano[1], su(0, 0.35, cg))] : [1205 + 10 * S(A * 2.2), 1150], co2 = 70 * (1 - ti) * (cg >= 0 ? 1 : 0.2), q = su(0, 0.4, cu), N = 15; let [px, py] = a;
      for (let i = 1; i <= N; i++) { const k = i / N * q, x = mez(a[0], z[0], k), y = mez(a[1], z[1], k) + co2 * 4 * k * (1 - k) + 5 * ti * S(A * 60 + i), l = Math.hypot(x - px, y - py) + 5, mx = (x + px) / 2, my = (y + py) / 2; e.pinta('o-cuerda', { caja: [mx - l / 2, my - 10, mx + l / 2, my + 10], px: mx, py: my, rot: Math.atan2(y - py, x - px) }); px = x; py = y; }
    }
    if (cg >= 0 && pa < 0) { nino(e, 'h-empuja', X - 165, 1282, 405, { quien: 'Hansel', rot: -0.1 - 0.26 * ti }); nino(e, 'g-empuja', X, 1268, 425, { quien: 'Gretel', rot: gi }); }
    else if (pa >= 0 && co < 0) { const k = su(0, 0.5, pa), y = c >= 0 && c < 0.5 ? -70 * S(c / 0.5 * Math.PI) : 0; if (pa < 1 && c < 0) { nino(e, 'g-susto', mez(X, 860, k), 1262, 425, { quien: 'Gretel', espejo: true }); nino(e, 'h-brazos', mez(X - 165, 690, k), 1275, 405, { quien: 'Hansel' }); } else nino(e, 'd-miedo', 860, 1268, 425, { quien: 'Gretel', y, rot: 0.01 * S(A * 26) }); }
    else if (co >= 0) { const g = e.de('come'), k = lim(co / 0.55), bo = co - 0.55, W = 150; nino(e, 'g-senala', 860, 1255, 420, { quien: 'Gretel' }); nino(e, g >= 0 ? 'h-come' : 'h-punos', 1040, 1262, 400, { quien: 'Hansel', alto: bo > 0 ? 1 - 0.14 * Math.exp(-7 * bo) * Math.cos(bo * 26) : 1 }); if (g < 0) cosa(e, 'y-galleta', 1040 + (bo > 0 ? 20 * bo : 0), k < 1 ? mez(100, 838, k * k) : 838 - 240 * S(lim(bo / 0.75) * Math.PI) + 190 * lim(bo / 0.75) ** 3, W * (bo > 0 ? 1 - 0.3 * bo : 1), { rot: co * 7 }); else if (azar() < e.dt * 20) e.nace({ x: 1070, y: 1000, vx: azar() * 80 - 40, vy: 40, g: 700, vida: 0.8, tam: 12, tipo: 0, suma: 0, color: MIGA }); }
    else nino(e, 'd-espalda', 950, 1270, 440, { y: -20 * Math.exp(-4 * (b - 1.05)) * Math.abs(S((b - 1.05) * 14)) });
  }
  /** La casa de verdad, en piezas: se hincha, revienta y llueve (el vuelo lo calcula Blender: tools/cuentos/casa-dulce/). */
  const O3 = [1.3, 0.9, 1.1];
  function casa3(e, s, M, c, hm, fin) {
    const { A, dt } = e, cam = e.vista(), P = M.pose, te = c < 0 ? 0.6 + 0.35 * hm : 0; if (fin >= 1) return e.pinta('f-ruinas', { caja: CAJA });
    if (c >= 0) { s.t += dt * (s.t < 0.22 ? 1 : s.t < 1 ? 0.55 : 1); M.vuelo(casa3D.datos.cae, s.t); } else { M.casa(); if (hm > 0.05) e.pinta('c3-dentro', { px: 1190, py: 1000, esc: 1 + 0.02 * hm }); }
    const h = Math.max(0, hm) * (c >= 0 ? 1 - su(0, 0.12, s.t) : 1); for (let i = 0; i < M.n; i++) { const q = i * 8, k = 0.03 * h * (1 + 0.25 * S(A * 7 + i)), w = 0.005 * te; P[q] += (P[q] - O3[0]) * k + w * S(A * 41 + i * 1.3); P[q + 1] += (P[q + 1] - O3[1]) * k; P[q + 2] += Math.max(0, P[q + 2] - 0.3) * k * 0.8 + w * Math.abs(S(A * 37 + i * 2.1)); P[q + 3] += 0.02 * h * S(i * 7.1) * 0.5; P[q + 5] += 0.02 * h * S(i * 3.7); P[q + 7] = 1 + 0.02 * h; }
    if (c >= 0) { s.sal3 ??= new Set(); casa3D.datos.cae.suelta.forEach((z, i) => { if (s.t >= z && !s.sal3.has(i)) { s.sal3.add(i); M.suelta([P[i * 8], P[i * 8 + 1], P[i * 8 + 2]], 2, { f: 1.6, col: [MIGA, [0.32, 0.17, 0.09], [0.98, 0.94, 0.86], [0.9, 0.3, 0.35]], l: [0.03, 0.07], w: [0.015, 0.035] }); } }); M.sombras(cam, 0.4 * su(0.4, 1.2, s.t)); }
    M.pinta(cam, dt); if (fin > 0) e.pinta('f-ruinas', { caja: CAJA, al: fin });
  }
  const casa3D = {
    ...derrumbe, archivo: 'c3-casa', cajas: { 'c3-dentro': [640, 210, 1755, 1100] }, imgs: [...derrumbe.imgs.filter((i) => i !== 'o-trozos'), 'c3-dentro'],
    prepara(e) { derrumbe.prepara(e); CASA3 = crearCasa(e.gl, { ...casa3D.datos, hoja: casa3D.hoja }); CASA3.casa(); CASA3.limpia(); },
    fin() { CASA3?.fin(); CASA3 = null; },
  };
  derrumbe.en3d = async () => casa3D; // si no llega, se cuenta con la casa pintada

  // ---------------------------------------------------------------- 14. Los niños de galleta
  const FILA = [[1, 420], [2, 800], [3, 1180], [4, 1560], [5, 1940]], HJ = 400, YJ = 1262, CIS = [1250, 480];
  const punto = (i, x, [u, v]) => { const w = HJ * 420 / 553; return [x + (u - 0.5) * w, YJ - HJ * (1 - v)]; };
  const galletas = {
    ancho: LARGA, imgs: ['f-ruinas', ...[1, 2, 3, 4, 5].flatMap((i) => [`j-${i}`, `i-${i}`]), 'o-luz', 'o-cofreB', 'z-canta', 'z-v1', 'z-v2', 'c-vuela', 'k-enfada', 'k-puno', 'k-patada', 'k-corre1', 'k-corre2', 'k-corre3', 'g-senala', 'g-nose', 'h-punos', 'h-brazos', 'u-v1', 's-v1', 's-v2'],
    camara: [1180, 880, 1.3],
    prepara(e) { e.est = { cual: -1, va: 0, li: [], P: FILA.map(([i, x]) => forma(i).map((p) => punto(i, x, p))) }; e.sor = [hojarasca(e, 300, 170, 200), hojarasca(e, 2150, 170, 190), petalos(e, 390, 700, 110, [1, 0.5, 0.7]), petalos(e, 2010, 700, 110, [1, 0.6, 0.4]), seta(e, 2230, 1000, 90), petalos(e, 1190, 830, 120, [1, 0.95, 0.85])]; },
    async guion(e) {
      const s = e.est; e.camara(1180, 960, 1.4, 4); await e.di(72); let di73 = null, voz = Promise.resolve();
      for (let c = 0; c < 5; c++) {
        const P = s.P[c], X = FILA[c][1], N = P.length; s.va = 0; s.cual = c; e.camara(X, 1070, 2.3, 1.3); if (!c) di73 = e.di(73); let t = e.A, suj = false; const une = () => { s.va++; if (s.va % 3 === 1) e.son.nota([523, 587, 659, 698, 784, 880, 988, 1047, 1175][Math.floor(s.va / 3)], 0.5); e.chispas(...P[(s.va - 1) % N], 4, { color: [1, 0.9, 0.6], v: 110, tam: 18 }); };
        const toca = (x, y) => { let k = 0; while (s.va < N && k++ < 7) { let hay = -1; for (let q = 0; q < 3 && s.va + q < N; q++) { const [a, b] = P[s.va + q]; if (Math.hypot(a - x, b - y) < 30) hay = q; } if (hay < 0) break; for (let q = 0; q <= hay; q++) une(); t = e.A; } };
        e.al = { baja: (x, y) => { suj = true; toca(x, y); return true; }, mueve: (x, y) => { if (e.lejos(x, y)) t = e.A; toca(x, y); }, sube: () => { suj = false; } };
        await e.hasta(() => { const a = P[s.va % N], b = P[(s.va + 4) % N]; e.mano = !suj && s.va < N && e.A - t > 4.2 ? [...a, ...b] : null; if (s.va < N && e.A - t > (suj ? 10 : 17)) { une(); t += 0.16; } return s.va >= N; });
        e.al = {}; e.mano = null; e.marca(`r${c}`); s.li[c] = e.A; e.son.raja(); e.son.cruje(); await e.espera(0.55); e.marca(`n${c}`); e.son.brillo(); e.son.rie(1.3 + c * 0.08); e.tiembla(0.3); e.chispas(X, 1060, 30, { tipo: 0, suma: 0, color: MIGA, v: 420, tam: 22, g: 800 }); e.chispas(X, 1040, 20, { v: 340 }); await e.espera(0.9);
      }
      s.cual = -1; await di73; e.camara(1180, 860, 1.12, 1.8); e.marca('todos'); await e.di(74);
      // el pájaro de azúcar
      e.marca('pajaro'); e.son.pio(1.3); e.son.aleteo(); const di75 = e.di(75); await e.espera(1.7); await pulsa(e, 1, CIS, () => { e.marca('cisne'); e.son.brillo(); [523, 659, 784, 1047, 1319].forEach((f, i) => e.son.nota(f, 0.6, i * 0.11)); e.chispas(...CIS, 40, { color: [1, 0.97, 1], v: 520 }); }, { radio: 260, ayuda: 12, ya: true }); await di75; await e.espera(2);
      // la bruja, tan pequeña
      e.marca('mini'); e.son.plop(); e.camara(1270, 1010, 1.7, 1.4); e.sor.push(gracia(e, 1300, 1190, 130, 'mini', () => e.son.chilla())); await e.di(76); const di77 = e.di(77); await e.espera(0.8); e.marca('huye'); e.son.pio(1); e.son.aleteo(); e.son.chilla(); e.camara(1500, 940, 1.25, 2); await di77; await e.espera(1.6);
    },
    dibuja(e) {
      const { A, dt } = e, s = e.est; e.pinta('f-ruinas', { caja: CAJA, j: [[330, 150, 200, 0.012 * S(A * 0.9), 300, 400], [2120, 150, 200, 0.012 * S(A * 1.1), 2100, 400]] }); { const w = 230, h = w * 676 / 662; sombra(e, 1370, 1058, 130, 0.6); e.pinta('o-cofreB', { caja: [1370 - w / 2, 1060 - h, 1370 + w / 2, 1060] }); }
      const mi = e.de('mini'), hu = e.de('huye');
      FILA.forEach(([i, x], c) => {
        const r = e.de(`r${c}`), v = e.de(`n${c}`), b = Math.abs(S(A * 5 + c * 1.3)) * 26 * (v > 1 ? Math.max(0.25, 1 - su(0, 1.5, e.de('pajaro'))) : 0);
        if (v < 0) { nino(e, `j-${i}`, x, YJ, HJ, { rot: r >= 0 ? 0.05 * S(r * 60) : 0.01 * S(A * 1.4 + c), bri: r >= 0 ? 0.7 * su(0.1, 0.55, r) : 0 }); const P = s.P[c], N = P.length, m = s.cual === c ? s.va : 0; if (s.cual === c || r >= 0) { for (let q = 0; q < Math.min(r >= 0 ? N : m, N); q++) raya(e, P[q], P[(q + 1) % N], 30, 0.95); if (r < 0 && m < N) { const [a, d] = P[m]; e.pinta('o-luz', { caja: [a - 26 - 5 * S(A * 6), d - 22, a + 26 + 5 * S(A * 6), d + 22], al: 0.9 }); } } }
        else { const k = lim(v / 0.4); nino(e, `i-${i}`, x, YJ, 430, { y: -b, quien: 'Niños', alto: k + 0.2 * S(k * Math.PI), esc: 1, j: [[x - 107, 1062, 75, 0.18 * S(A * 6 + c), x - 50, 1030], [x + 107, 1062, 75, -0.18 * S(A * 6 + c), x + 50, 1030]] }); }
      });
      { const q = s.cual, lado = q < 0 ? 985 : FILA[q][1] - 230; if (mi < 0) { s.nx = mez(s.nx ?? 990, lado, 1 - Math.exp(-dt * 3)); nino(e, e.de('todos') >= 0 ? 'g-senala' : 'g-nose', s.nx, 1275, 400, { quien: 'Gretel' }); if (e.de('todos') >= 0) nino(e, 'h-brazos', 1375, 1282, 390, { quien: 'Hansel', al: su(0, 0.6, e.de('todos')) }); } else { nino(e, 'g-senala', 960, 1285, 400, { quien: 'Gretel' }); nino(e, 'h-brazos', 1100, 1292, 395, { quien: 'Hansel', y: hu < 0 ? -12 * Math.abs(S(A * 6)) : 0 }); } }
      // el pájaro, y luego el cisne
      const pa = e.de('pajaro'), ci = e.de('cisne'); if (pa >= 0) { const k = su(0, 1.6, pa), x = mez(2100, CIS[0], k), y = mez(200, CIS[1], k) - 60 * S(k * Math.PI) + 16 * S(A * 2); if (ci < 0.5) ave(e, Math.floor(A * 9) % 2 ? 'z-v1' : 'z-v2', x, y, 240 * (1 + (ci > 0 ? ci * 1.5 : 0)), { espejo: true, bri: ci >= 0 ? su(0, 0.5, ci) : 0.06 }); if (ci >= 0.3) { const q = su(0.3, 0.9, ci), E = 0.8 * mez(0.4, 1, q); postura(e, 'c-vuela', Math.floor(A * 7) % 6, CIS[0] + 240 * E, CIS[1] + 24 * S(A * 3), E, { al: q, bri: 0.5 * (1 - su(0.5, 1.4, ci)) }); } if (azar() < dt * 30) e.nace({ x: x - 100 + azar() * 200, y: y + 20, vx: azar() * 40 - 20, vy: 30, g: 120, vida: 1.6, tam: 10 + azar() * 16, tipo: azar() < 0.5 ? 1 : 0, color: [1, 0.97, 1] }); }
      // la bruja de galleta
      if (mi >= 0) { const g = salto(e, 'mini', 50), h = 185; if (hu < 0) { const k = lim(mi / 0.4), pat = Math.floor(mi * 3.4) % 3; nino(e, ['k-enfada', 'k-puno', 'k-patada'][pat], 1300, 1275 - 90 * S(k * Math.PI) + g - 16 * Math.abs(S(mi * 11)), h * k + 1, { quien: 'Bruja' }); } else { const x = 1300 + 420 * hu; if (x < LARGA + 200) { nino(e, hu < 0.4 ? 'k-corre3' : `k-corre${1 + Math.floor(A * 9) % 3}`, x, 1275 - 24 * Math.abs(S(A * 13)), h); if (azar() < dt * 14) e.nace({ x, y: 1240, vx: -60, vy: -80, g: 600, vida: 0.7, tam: 13, tipo: 0, suma: 0, color: MIGA }); } [['u-v1', 0, 0], ['s-v1', -150, 60], ['s-v2', -260, -50]].forEach(([id, dx, dy], i) => { const q = su(0, 0.9, hu), X = mez(300 - i * 200, x - 190 + dx, q), Y = mez(300, 1010 + dy, q) + 40 * S(A * 6 + i); ave(e, i ? (Math.floor(A * 10 + i) % 2 ? 's-v1' : 's-v2') : id, X, Y, i ? 150 : 230, { rot: 0.2 }); }); } }
      if (azar() < dt * 5) e.nace({ x: azar() * LARGA, y: 300 + azar() * 800, vx: 8, vy: -14, vida: 4, tam: 9 + azar() * 12, tipo: 0, color: [1, 0.9, 0.6], fuerza: 0.7, onda: 1 + azar() * 6 });
      e.velo = { osc: 0.03, rayo: [760, -100, -0.4, 0.9], rayoc: [1, 0.85, 0.55, 0.16], luces: ci >= 0 ? [[...CIS, 420, 0.45 * Math.exp(-ci * 0.9) + 0.06, [1, 0.95, 1]]] : [] };
    },
  };

  // ---------------------------------------------------------------- 15. El cisne
  const AIRE = 3110, CASAS = [{ x: 1460, y: 905, p: [1470, 1040], n: [0, 1] }, { x: 2625, y: 1020, p: [2600, 1130], n: [2, 3] }, { x: 2255, y: 690, p: [2250, 790], n: [4] }], HOGAR = [2680, 520], NUBES = [[420, 330, 420, 'o-dia1'], [1050, 620, 380, 'o-dia2'], [1820, 420, 420, 'o-dia1'], [2180, 930, 330, 'o-dia2'], [2960, 760, 330, 'o-dia1']];
  const cisne = {
    ancho: AIRE, imgs: ['f-aire', 'f-fiesta', 'c-vuela', 'o-dia1', 'o-dia2', 'o-piedra1', 'o-cofre', 'o-cofreB', ...[1, 2, 3, 4, 5].map((i) => `v-${i}`), 'g-senala', 'h-brazos', 'd-mano', 'e-abrazo', 'e-brindis', 'o-miga', 's-come', 's-v1', 's-v2', 'u-canta', 'u-v1', 'z-canta'],
    camara: [500, 800, 1.2],
    prepara(e) { e.est = { x: 380, y: 860, vx: 60, vy: 0, dir: 1, ca: CASAS.map((c) => ({ ...c })), nu: NUBES.map(([x, y, w, id]) => ({ x, y, w, id, t: -9 })), luz: 0, meta: null, mig: [], av: 0 }; e.sor = [petalos(e, 440, 950, 110, [1, 1, 1]), petalos(e, 1470, 950, 110, [1, 0.85, 0.5]), tilin(e, 2060, 1090, 120), petalos(e, 2620, 1060, 110, [1, 0.85, 0.5]), petalos(e, 1700, 300, 180, [1, 0.8, 0.5]), hojarasca(e, 340, 720, 130)]; },
    async guion(e) {
      const s = e.est; e.sigue = () => [s.x + 170 * s.dir, mez(s.y, 700, 0.3), 1.4]; const di78 = e.di(78); let t = e.A - 0.5, suj = false, voz = di78; const t0 = e.A; s.vuela = 1; const quedan = () => s.ca.filter((c) => !c.t);
      e.al = { baja: (x, y) => { suj = true; s.meta = [x, y]; return true; }, mueve: (x, y) => { if (suj) { if (e.lejos(x, y)) t = e.A; s.meta = [x, y]; } }, sube: () => { suj = false; } };
      await e.hasta(() => {
        if (e.dedo && suj) s.meta = e.mundo(e.dedo); const q = quedan()[0], d = q ? [q.x, q.y - 150] : HOGAR; if (!suj && (e.A - t > 15.6 || e.A - (s.dejo || t0) > 75)) s.meta = d; e.mano = !suj && e.A - t > 4.5 ? [s.x, s.y, mez(s.x, d[0], Math.min(1, 420 / Math.hypot(d[0] - s.x, d[1] - s.y))), mez(s.y, d[1], Math.min(1, 420 / Math.hypot(d[0] - s.x, d[1] - s.y)))] : null;
        for (const c of quedan()) if (Math.hypot(c.x - s.x, c.y - 110 - s.y) < 230) { s.dejo = c.t = e.A; c.de = [s.x, s.y]; c.k = s.k; e.son.brillo(); e.son.rie(1.4); e.son.campana(); e.chispas(c.x, c.y, 18, { color: [1, 0.85, 0.4], v: 280 }); if (!suj) t = e.A - 10.8; }
        const lej = Math.hypot(HOGAR[0] - s.x, HOGAR[1] - s.y); if (!s.d79 && !quedan().length) { s.d79 = 1; voz = voz.then(() => e.di(79)); } if (s.d79 && !s.d80 && lej < 620) { s.d80 = 1; voz = voz.then(() => e.di(80)); } return !quedan().length && lej < 170;
      });
      e.al = {}; e.mano = null; await voz; e.marca('baja'); await e.espera(0.9);
      // en casa
      e.sigue = null; e.marca('casa'); e.sor = [humo(e, 1980, 270, 120), rana(e, 480, 1130, 130), tilin(e, 620, 440, 170, [784, 988, 1175]), tilin(e, 1220, 520, 150, [659, 784, 988]), petalos(e, 2150, 1240, 120, [1, 0.8, 0.3]), hojarasca(e, 300, 150, 180, [0.3, 0.45, 0.3])]; e.son.cama('arroyo', 0.05); e.camara(1400, 880, 1.45, 0.05); e.son.brillo(); await e.espera(0.6); await e.di(81); await e.di(82); await e.di(83); e.camara(1450, 960, 1.45, 1.4); await e.di(112);
      await pulsa(e, 3, [1350, 1080], (k) => { e.son.bellota(); for (let i = 0; i < 3; i++) s.mig.push({ x0: 1350, y0: 950, x: 1290 + azar() * 460, y: 1235 + azar() * 50, t: e.A + i * 0.08 }); s.av = k; e.son.aleteo(); e.son.pio(1 + k * 0.1); }, { radio: 330, ayuda: 12, pausa: 0.7 }); await e.di(84); e.marca('brindis'); e.son.brillo(); e.son.campana(); e.camara(1350, 830, 1.12, 3.5); for (let i = 0; i < 5; i++) { e.chispas(500 + i * 330, 330 + 90 * S(i * 2), 16, { color: [[1, 0.8, 0.4], [1, 0.6, 0.7], [0.7, 0.85, 1]][i % 3], v: 380 }); e.son.nota([523, 659, 784, 1047, 1319][i], 0.6, i * 0.12); } await e.di(85); await e.espera(1);
    },
    dibuja(e) {
      const { A, dt } = e, s = e.est, ho = e.de('casa'); if (ho < 0) {
        e.pinta('f-aire', { caja: [0, 0, AIRE, 1333] });
        // el cisne va hacia donde está el dedo; más pequeño cuanto más lejos
        const ba = e.de('baja'), m = ba >= 0 ? [HOGAR[0], HOGAR[1] + 40] : s.meta || [s.x + 60, 780], dx = m[0] - s.x, dy = m[1] - s.y, d = Math.hypot(dx, dy) || 1, V = Math.min(430, d * 1.5); s.vx = mez(s.vx, dx / d * V, 1 - Math.exp(-dt * 2.4)); s.vy = mez(s.vy, dy / d * V, 1 - Math.exp(-dt * 2.4)); if (s.vuela) { s.x = Math.max(200, Math.min(AIRE - 180, s.x + s.vx * dt)); s.y = Math.max(190, Math.min(1080, s.y + s.vy * dt)); } if (Math.abs(s.vx) > 40) s.dir = Math.sign(s.vx); s.giro = mez(s.giro ?? 1, s.dir, 1 - Math.exp(-dt * 7)); const k = s.k = mez(0.5, 1, su(330, 900, s.y)) * (ba >= 0 ? 1 - 0.6 * su(0, 0.9, ba) : 1);
        for (const c of [...s.nu].sort((a, b) => a.y - b.y)) { const q = A - c.t; if (Math.hypot((c.x - s.x) / c.w, (c.y - s.y) / 170) < 0.5 && q > 3) { c.t = A; e.son.aire(0.5); for (let i = 0; i < 10; i++) nubarron(e, c.x + azar() * 200 - 100, c.y, 90, [1, 0.97, 0.95], 0.45, -20); } const g = q < 1.4 ? S(q / 1.4 * Math.PI) : 0; cosa(e, c.id, c.x + 24 * S(A * 0.3 + c.x), c.y, c.w * (1 + 0.16 * g), { al: 0.85 - 0.4 * g, bri: 0.05 }); }
        // quienes van montados asoman por detrás del lomo
        const D = s.giro < 0 ? -1 : 1, X = s.x + 290 * k * D, Y = s.y, ro = Math.max(-0.22, Math.min(0.22, s.vy * 0.0006)) * D, f = Math.floor(A * 7) % 6, su2 = 9 * S(A * 7 * 1.047) * k, van = [0, 1, 2, 3, 4].filter((i) => !s.ca.some((c) => c.t && c.n.includes(i)));
        const fila = [...van.map((i) => `v-${i + 1}`), 'h-brazos', 'g-senala'], L = 235 * k, x0 = s.x - 130 * k * D; fila.forEach((id, i) => { const u = fila.length < 2 ? 0.5 : i / (fila.length - 1), x = x0 + (u * L) * D, y = Y + 52 * k + su2 + (x - s.x) * ro; nino(e, id, x, y, (id[0] === 'v' ? 205 : 215) * k, { sin: true, espejo: D < 0, quien: id[0] === 'g' ? 'Gretel' : 'Hansel', px: x, py: y, y: -4 * Math.abs(S(A * 5 + i)) }); });
        postura(e, 'c-vuela', f, X, Y + su2, k, { espejo: D < 0, rot: ro, px: s.x, py: s.y });
        // los que ya llegan a su casa
        for (const c of s.ca) if (c.t) { const q = A - c.t; c.n.forEach((i, w) => { const u = lim((q - w * 0.35) / 1.8); if (u <= 0) return; const x = mez(c.de[0], c.p[0] + w * 46, su(0, 1, u)), y = mez(c.de[1], c.p[1], u * u) , h = mez(205 * (c.k || 0.6), 78, u); nino(e, `v-${i + 1}`, x + 26 * S(u * 9) * (1 - u), y, h, { sin: u < 1, rot: 0.14 * S(u * 9) * (1 - u), y: u >= 1 ? -7 * Math.abs(S(A * 6 + i)) : 0 }); if (u < 1 && azar() < dt * 20) e.nace({ x, y: y - h, vx: 0, vy: 0, vida: 1, tam: 14, tipo: 1, color: [1, 0.95, 0.7] }); }); }
        // la piedra de Hansel: brilla más cuanto más cerca está su casa
        const lej = Math.hypot(HOGAR[0] - s.x, HOGAR[1] - s.y), lu = lim(1 - lej / 1900), px = x0 + L * D * 0.84, py = Y - 130 * k; if (lu > 0.02) cosa(e, 'o-piedra1', px, py, 30 * k + 8, { bri: 0.2 + 0.5 * lu }); if (azar() < dt * 12 * lu) e.nace({ x: px, y: py, vx: azar() * 80 - 40, vy: -30, vida: 1, tam: 20 + 20 * lu, tipo: 1, color: [0.8, 0.9, 1] });
        const fa = 0.8 + 0.2 * S(A * 8); e.velo = { fin: ba >= 0 ? su(0.35, 0.9, ba) : 0, luces: [[px, py, 40 + 40 * lu, 0.08 + 0.14 * lu * (0.85 + 0.15 * S(A * 6)), [0.7, 0.85, 1]], [2650, 610, 46, 0.7 * fa, [1, 0.75, 0.3]], [2735, 612, 40, 0.6 * fa, [1, 0.75, 0.3]]] }; return;
      }
      // --- la cabaña, de noche, con la mesa puesta (la lámina mide 2370: va centrada en el ancho de la escena)
      const br = e.k('brindis', 0, 0.8); e.pinta('f-fiesta', { caja: CAJA, j: [[240, 1130, 130, 0, 0, 0, 5 * S(A * 1.6), 4 * S(A * 2.3)], [820, 1230, 120, 0, 0, 0, 5 * S(A * 2.4), 5 * S(A * 3.1)]] }); e.pinta('f-fiesta', { caja: [2 * LARGA, 0, LARGA, 1333] });
      { const w = 250, h = w * 676 / 662; sombra(e, 1720, 1242, 145, 0.6); e.pinta('o-cofreB', { caja: [1720 - w / 2, 1245 - h, 1720 + w / 2, 1245], bri: 0.04 }); }
      const pers = (id, x, y, h, al) => { const [, , a, b] = medida(e, id), w = h * a / b; sombra(e, x, y - 8, w * 0.46, 0.6 * al); e.pinta(id, { caja: [x - w / 2, y - h, x + w / 2, y], px: x, py: y, al, alto: 1 + 0.006 * S(A * 1.8), j: [[x - w * 0.18, y - h * 0.8, h * 0.2, 0.016 * S(A * 1.2), x - w * 0.15, y - h * 0.6], [x + w * 0.16, y - h * 0.78, h * 0.2, 0.016 * S(A * 1.4 + 1), x + w * 0.15, y - h * 0.6]] }); };
      if (br < 1) pers('e-abrazo', 1350, 1165, 500, 1 - br); if (br > 0) pers('e-brindis', 1350, 1185, 455, br);
      for (const g of s.mig) { const k = lim((A - g.t) / 0.5); if (k <= 0) continue; if (!g.com) cosa(e, 'o-miga', mez(g.x0, g.x, k), mez(g.y0, g.y, k) - 90 * S(k * Math.PI), 17, { rot: k * 5 }); if (k >= 1 && A - g.t > 1.6 && !g.com) g.com = 1; }
      const avs = [['s', 1330, 1270, 120, 1], ['u', 1570, 1290, 170, 1], ['s', 1440, 1300, 115, 2], ['s', 1690, 1312, 120, 2], ['u', 1240, 1300, 165, 3], ['s', 1840, 1290, 118, 3]]; avs.forEach(([q, x, y, w, v], i) => { if (s.av < v) return; s.en ??= {}; s.en[i] ??= A + 0.12 * i; const k = lim((A - s.en[i]) / 1.1), z = su(0, 1, k); if (k <= 0) return; if (k < 1) ave(e, q === 'u' ? 'u-v1' : Math.floor(A * 10 + i) % 2 ? 's-v1' : 's-v2', mez(x + 700, x, z), mez(150, y - w * 0.3, z), w, { espejo: true, rot: -0.2 * (1 - z) }); else { sombra(e, x, y, w * 0.3, 0.5); ave(e, q === 'u' ? 'u-canta' : 's-come', x, y - w * 0.36, w, { espejo: i % 2 === 1, rot: q === 's' ? 0.16 * Math.max(0, S(A * 7 + i * 2)) : 0.03 * S(A * 4), alto: 1 }); } });
      if (azar() < dt * 5) e.nace({ x: azar() * LARGA, y: 600 + azar() * 600, vx: 6, vy: -10, vida: 4, tam: 15, tipo: 0, color: [1, 0.92, 0.45], fuerza: 0.8, onda: 1 + azar() * 6 }); if (br > 0 && azar() < dt * 9) e.nace({ x: azar() * LARGA, y: -20, vx: -10, vy: 90, vida: 8, tam: 22, tipo: 2, suma: 0, color: [[1, 0.6, 0.65], [1, 0.85, 0.4], [0.75, 0.85, 1]][Math.floor(azar() * 3)], onda: 1 + azar() * 6 });
      const f = 0.85 + 0.15 * S(A * 9) * S(A * 6.1); e.velo = { fin: 1 - su(0, 0.6, ho), osc: 0.03, luces: [[1555, 1110, 170, 0.3 * f * (1 - br), [1, 0.7, 0.3]], [620, 440, 330, 0.16 * f, [1, 0.72, 0.35]], [1220, 510, 280, 0.14 * f, [1, 0.72, 0.35]], [1870, 850, 260, 0.2 * f, [1, 0.75, 0.35]]] };
    },
  };
  return [[llave, n(56, 61)], [horno, [...n(62, 68), 103, 104, 105]], [derrumbe, [...n(69, 71), 106, 107, 108]], [galletas, n(72, 77)], [cisne, [...n(78, 85), 112]]];
}
