// El gato con botas, lo que se añadió al alargarlo (docs/disenos/gato-con-botas-largo.md): los tejados (4), el ogro revuelto (11) y el ratón en la terraza (13).
// La carroza, en gato-camino.js; la torre, en gato-torre.js; el pan, en gato-horno.js.
import { su, mez, lim } from './motor.js';
import { sombra, cosa, medida, pulsa, gracia, salto, vuelaPajaro, fogata, petalos, hojarasca, postura, anda, pisa } from './figuras.js';
import { fig, pie, cambia, gatito, pajaros } from './gato-figuras.js';
const S = Math.sin;

/** Un dibujo suelto de `alto` con los pies en (x, y): respira y, si habla `quien`, mueve la cabeza. `b` = su boca, en fracciones [x, y, radio]. */
export function pon(e, id, x, y, alto, { espejo = false, eje = 0.5, quien = null, vivo = 1, b = null, j = [], ...o } = {}) {
  const [, , w, h] = medida(e, id), k = alto / h, a = w * k, s = espejo ? -1 : 1, { A } = e, ha = quien && e.habla(quien) ? 1 : 0, f = x * 0.01, x0 = x - s * eje * a;
  const boca = b && quien ? [[x0 + s * a * b[0], y - alto * (1 - b[1]), alto * b[2], 0, 0, 0, 0, alto * b[2] * 0.26 * e.boca(quien)]] : [];
  e.pinta(id, { px: x, py: y, caja: [x0, y - alto, x0 + s * a, y], ...o, j: [[x, y - alto * 0.8, alto * 0.24, vivo * (0.02 * S(A * 1.9 + f) + 0.035 * ha * S(A * 7)), x, y - alto * 0.6], [x, y - alto * 0.4, alto * 0.24, 0, 0, 0, 0, -alto * 0.006 * vivo * S(A * 2.2 + f)], ...boca, ...j] });
  return a;
}
/** Una cuerda por unos puntos, de grueso `g`: el mismo trocito, uno detrás de otro. */
export function soga(e, puntos, g = 15, al = 1) {
  for (let i = 1; i < puntos.length; i++) { const [a, b] = puntos[i - 1], [c, d] = puntos[i], l = Math.hypot(c - a, d - b) + 3, x = (a + c) / 2, y = (b + d) / 2; e.pinta('t-soga', { caja: [x - l / 2, y - g / 2, x + l / 2, y + g / 2], px: x, py: y, rot: Math.atan2(d - b, c - a), al, trozo: [0, 0, Math.min(1, l / (g * 6.5)), 1] }); }
}
export const colgante = (a, b, cae, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return [mez(a[0], b[0], k), mez(a[1], b[1], k) + cae * 4 * k * (1 - k)]; });
/** El humo con el que el ogro se convierte en otra cosa. */
export function transforma(e, x, y, r = 300, fuerza = 0.4) {
  e.son.golpe(); e.son.aire(); e.son.brillo(); e.tiembla(fuerza);
  for (let i = 0; i < 46; i++) { const a = Math.random() * 6.283, q = Math.random(); e.nace({ x: x + S(a) * r * 0.85 * q, y: y + Math.cos(a) * r * q, vx: S(a) * 130, vy: Math.cos(a) * 80 - 50, vida: 1.1 + Math.random() * 0.8, tam: r * 0.63, crece: 1.5, tipo: 0, suma: 0, color: i % 3 ? [0.78, 0.74, 0.86] : [0.6, 0.45, 0.8], fuerza: 0.75 }); }
  e.chispas(x, y, 26, { v: r * 1.7, color: [0.85, 0.6, 1] });
}

// ---------------------------------------------------------------- 4. Los tejados del palacio
const PISO = 900, VA = 470, GX = 760, ALTO_G = 300; // altura del caballete, velocidad, dónde se ve al gato y cuánto mide
const TRAMOS = [[-900, 2100], [2430, 4350], [4740, 6500], [7060, 8500], [8800, 12500]]; // los tejados: de metro a metro (en puntos de lámina)
const COSAS = [[1250, 'chi1'], [1850, 'palomas'], [2950, 'buhar'], [3450, 'chi2'], [4080, 'palomas'], [5200, 'chi1'], [5960, 'chi2'], [7450, 'chi1'], [7980, 'palomas'], [9250, 'chi1'], [9650, 'buhar']];
const ROPA = [6470, 7100], FIN = 10250, ALTOS = { chi1: [190, 158], chi2: [280, 120] };
const enTejado = (u) => TRAMOS.some(([a, b]) => u > a && u < b);
export const tejados = {
  imgs: ['f-palacio', 'f-tejados', 'u-firme', 'u-alto', 'u-asombra', 'g-anda', 'g-corre', 'g-agacha', 'g-despega', 'g-alto', 'g-cae', 'g-posa', 'g-cuelga', 'g-tela', 'c-saco', 'c-vuela', 't-tejas', 't-chi1', 't-chi2', 't-cuerda', 't-buhar', 't-balcon', 't-losa'], ancho: 2370,
  camara: [900, 900, 1.5],
  prepara(e) {
    e.est = { modo: 'puerta', x: -120, u: 0, y: 0, vy: 0, v: 0, ropa: -9, cu: -1, cosas: COSAS.map(([u, q]) => ({ u, q })), polvo: -9 }; e.son.cama('viento', 0.05);
    e.sor = [gracia(e, 1180, 800, 160, 'guardia', () => e.son.grunye(0.4)), [160, 700, 260, () => { e.son.hojas(); vuelaPajaro(e, 200, 600); }], fogata(e, 780, 590, 110), fogata(e, 1597, 590, 110), [1180, 60, 200, () => vuelaPajaro(e, 1180, 80)]];
  },
  async guion(e) {
    const s = e.est; e.camara(1000, 840, 1.35, 5); await e.di(69); e.arriba(true); e.marca('alto'); e.son.golpe(); e.camara(1010, 820, 1.7, 1.2); await e.di(70); e.marca('mira'); await e.di(71);
    e.marca('sube'); e.camara(820, 640, 1.3, 1); await e.espera(0.35); e.son.brinca(); e.son.aire(0.8); await e.espera(0.55); e.marca('uy'); await e.espera(0.9); e.marca('corte'); await e.espera(0.5);
    s.modo = 'tejado'; e.arriba(false); e.marca('tejado'); e.camara(1010, 690, 1.02, 0.01);
    e.sor = [[1700, 220, 260, () => vuelaPajaro(e, 1700, 240)], [1000, 1180, 330, () => { e.son.toc(); e.son.clonc(); e.chispas(1000, 1180, 10, { tipo: 2, suma: 0, color: [0.8, 0.4, 0.3] }); }], [GX - 60, 760, 170, () => { e.son.brinca(); e.marca('g-conejos'); }]];
    let ini = null, quieto = e.A, lejos = 0; const f = e.di(72);
    const da = (k) => { if (s.y > 0 || s.cu >= 0) return false; s.vy = mez(820, 1330, lim(k)); s.y = 1; s.k = lim(k); e.son.brinca(); e.son.aire(0.5); s.posa = -9; return true; };
    // el dedo hacia arriba: sale en cuanto sube un poco, y mientras sigue subiendo, salta más
    e.al = { baja: (x, y) => { ini = [x, y, 0]; }, mueve: (x, y) => { if (!ini || !e.dedo) return; const d = ini[1] - y; if (!ini[2] && d > 70) { if (da(0.25)) ini[2] = e.A; } else if (ini[2] && e.A - ini[2] < 0.3 && s.vy > 0) { const k = lim(d / 420); if (k > s.k) { s.vy += (k - s.k) * 510; s.k = k; } } }, sube: () => { ini = null; } };
    let uno = 0; await e.hasta(() => {
      const para = s.para >= 0, t = e.A - quieto; if (s.u > lejos + 60) { lejos = s.u; quieto = e.A; } if (s.u > 6700 && !uno) { uno = 1; f.then(() => e.di(73)); }
      e.mano = para && t > 3 && !ini ? [GX + 330, 900, GX + 330, 420] : null; if (para && t > (s.ayuda ? 6 : 11)) { s.ayuda ??= 0; da(s.ayuda++ ? 0.95 : 0.75); } return s.u >= FIN - 10; });
    e.al = {}; e.mano = null; await f; e.marca('balcon'); e.son.brinca(); e.camara(1160, 660, 1.35, 1.2); await e.espera(0.75); e.marca('tela'); e.son.resbala(); const g = e.di(74); await e.espera(1.6); e.son.plop(); e.marca('entra'); await g; await e.espera(0.4);
  },
  dibuja(e) { const s = e.est, c = e.de('corte'), t = e.de('tejado'); e.velo = {}; if (s.modo === 'puerta') puerta(e); else tejado(e); e.velo.fin = Math.max(c >= 0 && t < 0 ? su(0, 0.45, c) : 0, t >= 0 ? 1 - su(0, 0.5, t) : 0, e.k('entra', 0.6, 1.1)); },
};
/** El saco con los conejos, a la espalda. */
const saco = (e, x, y, w, rot = 0) => { const [, , a, b] = medida(e, 'c-saco'), h = w * b / a, bo = salto(e, 'conejos', 14); e.pinta('c-saco', { caja: [x - w / 2, y - h, x + w / 2, y], px: x, py: y, rot, alto: 1 + 0.02 * S(e.A * 9), j: [[x, y - h * 0.8, h * 0.3, 0.05 * S(e.A * 8), x, y - h * 0.4, 0, bo]] }); };
function puerta(e) {
  const { A, dt } = e, s = e.est, al = e.de('alto'), su_ = e.de('sube'), uy = e.de('uy'), llega = lim((s.x + 120) / 860), va = al < 0 && llega < 1; if (va) s.x += 205 * dt;
  e.pinta('f-palacio', { caja: [0, 0, 2370, 1333], j: [[110, 700, 300, 0.012 * S(A), 100, 1200]] });
  const gx = 1180, gy = 1055; sombra(e, gx, gy, 130, 0.7); const ge = salto(e, 'guardia', 20); if (uy >= 0) pon(e, 'u-asombra', gx, gy + ge, 440, { quien: 'Guardia', y: -Math.abs(S(uy * 9)) * 16 * (uy < 1.4 ? 1 : 0) }); else if (al >= 0) pon(e, 'u-alto', gx + 40, gy + ge, 440 * 0.97, { quien: 'Guardia', eje: 0.57, b: [0.4, 0.24, 0.03] }); else pon(e, 'u-firme', gx, gy + ge, 440, { quien: 'Guardia' });
  const x = s.x, y = 1215, H = 330; if (su_ < 0) { sombra(e, x, y, 130, 0.7); saco(e, x - 84, y - 62, 190, 0.05 * S(A * 6) * (va ? 1 : 0)); if (va) { anda(e, 'g-anda', x, x, y, H / 460, { ciclo: 380 }); pisa(e, 'p', x / 68); } else postura(e, 'g-anda', 2, x, y, H / 460, { j: [[x, y - H * 0.85, H * 0.24, 0.03 * S(A * 2) + (e.habla('Gato') ? 0.05 * S(A * 8) : 0), x, y - H * 0.65]], y: e.habla('Gato') ? -Math.abs(S(A * 6)) * 6 : 0 }); }
  else { const k = lim((su_ - 0.35) / 0.75), X = mez(x, 470, k), Y = y - 1250 * S(k * Math.PI / 2); if (su_ < 0.35) { sombra(e, x, y, 130, 0.7); saco(e, x - 84, y - 50, 190); pon(e, 'g-agacha', x, y, H * 0.86, { alto: 1 - 0.14 * su(0, 0.3, su_) }); } else { saco(e, X - 100, Y - 40, 190, -0.5); pon(e, 'g-despega', X, Y, H * 0.95, { rot: -0.65, vivo: 0 }); } }
  e.velo = { osc: 0.12, luces: [[780, 590, 260, 0.16 + 0.03 * S(A * 7), [1, 0.7, 0.3]], [1597, 590, 260, 0.16 + 0.03 * S(A * 6 + 1), [1, 0.7, 0.3]]] }; pajaros(e, 5);
}
const TEJA = [0.117, 0.004, 0.566, 0.815], ANCHO_T = 330, CAE_T = 480;
function tejado(e) {
  const { A, dt } = e, s = e.est, ba = e.de('balcon'), t0 = e.de('tejado'), piso = PISO, X = (u) => u - s.u + GX;
  // andar, caer y chocar: si hay una chimenea delante se para y espera; si falta tejado, se queda colgado del canalón y sube solo
  s.para = -1; for (let q_ = ba < 0 ? Math.max(1, Math.ceil(e.dt / 0.03)) : 0, dt = e.dt / (q_ || 1); q_ > 0; q_--) { s.para = -1; // a pasitos: si la tablet va a tirones, salta igual
    let v = VA * su(0.3, 1.4, t0) * (1 + 0.1 * su(4000, 9000, s.u)); const dl = s.cosas.find((c) => ALTOS[c.q] && c.u > s.u + 100 && c.u - s.u < 175 && s.y < ALTOS[c.q][0] - 40), encima = s.cosas.find((c) => ALTOS[c.q] && Math.abs(c.u - s.u) <= 100 && s.vy < 0 && s.y < ALTOS[c.q][0]);
    if (encima) { s.y = ALTOS[encima.q][0]; s.vy = 640; e.son.toc(); e.chispas(GX, piso - s.y, 8, { v: 160, tipo: 0, suma: 0, color: [0.4, 0.36, 0.36], tam: 40 }); } // si pisa la chimenea, da otro botecito
    if (s.cu >= 0) v = 0; else if (dl) { v = 0; s.para = 1; if (!dl.pum) { dl.pum = 1; e.son.clonc(); e.tiembla(0.3); e.chispas(GX + 120, piso - 120, 10); } s.u = Math.min(s.u, dl.u - 172); }
    s.v = v; const borde = TRAMOS.find(([a, b]) => s.u < b && s.u + 1200 > b); if (s.y <= 0 && s.cu < 0 && borde && borde[1] - s.u < 60 && borde[1] < FIN) { v = 0; s.v = 0; s.para = 1; } // al filo del tejado también espera: nadie se tira sin querer
    s.u = Math.min(FIN, s.u + v * dt);
    if (s.y > 0 || s.vy) { s.vy -= 2350 * dt; const y0 = s.y; s.y += s.vy * dt; const ropa = s.u > ROPA[0] - 60 && s.u < ROPA[1] + 60;
      if (ropa && s.vy < 0 && y0 > 120 && s.y <= 120) { s.vy = 1180; s.y = 121; s.ropa = A; e.son.brinca(); e.son.plop(); e.chispas(GX, piso - 120, 14, { tipo: 0, suma: 0, color: [1, 1, 1] }); }
      else if (s.y <= 0 && enTejado(s.u)) { s.y = 0; s.vy = 0; s.posa = A; e.son.toc(); e.chispas(GX, piso, 6, { v: 140, tipo: 2, suma: 0, color: [0.8, 0.42, 0.3] }); }
      else if (s.y < -70 && s.cu < 0) { const sig = TRAMOS.find(([a]) => a > s.u); s.cu = A; s.vy = 0; s.u0 = s.u; s.u1 = sig[0] + 60; e.son.maulla(1.3); e.son.clonc(); } }
    if (s.cu >= 0) { const q = A - s.cu; s.vy = 0; if (q < 0.25) s.u = mez(s.u0, s.u1 - 75, q / 0.25); if (q > 1.1) { s.u = mez(s.u1 - 75, s.u1, lim((q - 1.1) / 0.4)); } s.y = q < 1.1 ? -120 : mez(-120, 0, su(1.1, 1.5, q)); if (q > 1.5) { s.cu = -1; s.y = 0; s.posa = A; e.son.toc(); } }
  }
  const lejos = lim(s.u / FIN), bx = -lejos * 900, z = mez(1, 1.22, lejos); e.pinta('f-tejados', { caja: [bx - 60, -120 * (z - 1) - 60, bx - 60 + 3110 * z, 1420 * z - 120 * (z - 1) - 60] });
  // los tejados, a trozos iguales, con sus sombras y el canalón
  for (const [a, b] of TRAMOS) {
    if (X(b) < -300 || X(a) > 2500) continue; const n = Math.max(1, Math.round((b - a) / ANCHO_T)), w = (b - a) / n;
    e.pinta('t-losa', { caja: [X(a) + 26, piso + CAE_T - 60, X(b) - 26, piso + CAE_T + 200], bri: 0.05 }); for (let i = 0; i < n; i++) { const x = X(a + i * w); if (x + w > -60 && x < 2430) e.pinta('t-tejas', { caja: [x - 1, piso - 8, x + w + 1, piso + CAE_T], trozo: TEJA }); }
    e.pinta('negro', { caja: [X(b) - 5, piso, X(b) + 1, piso + CAE_T], al: 0.8 }); e.pinta('negro', { caja: [X(a) - 1, piso, X(a) + 5, piso + CAE_T], al: 0.8 });
  }
  { const r = A - s.ropa, w = ROPA[1] - ROPA[0] + 90, x = X(ROPA[0]) - 45, h = w * 0.47, cae = r < 1.2 ? 90 * Math.exp(-3 * r) * Math.cos(r * 14) : 0; if (x < 2500 && x + w > -100) e.pinta('t-cuerda', { caja: [x, piso - 235, x + w, piso - 235 + h], j: [[x + w * 0.45, piso - 190, 200, 0, 0, 0, 0, cae], [x + w * 0.3, piso - 90, 120, 0.05 * S(A * 2), x + w * 0.3, piso - 190], [x + w * 0.66, piso - 90, 120, 0.06 * S(A * 2.3 + 1), x + w * 0.66, piso - 190]] }); }
  for (const c of s.cosas) {
    const x = X(c.u); if (x < -400 || x > 2800) continue;
    if (ALTOS[c.q]) { const [h, w] = ALTOS[c.q], H = h * 1.22; e.pinta(`t-${c.q}`, { caja: [x - w * 0.62, piso + 34 - H, x + w * 0.62, piso + 34] }); if (Math.random() < dt * 2.2) e.nace({ x: x + 10, y: piso - h - 10, vx: 14, vy: -60, vida: 2, tam: 46, crece: 2.2, tipo: 0, suma: 0, color: [0.93, 0.88, 0.88], fuerza: 0.4, onda: 1 + Math.random() * 6 }); }
    if (c.q === 'buhar') { const w = 420, h = w * 0.74; e.pinta('t-buhar', { caja: [x - w / 2, piso + 70, x + w / 2, piso + 70 + h] }); }
    if (c.q === 'palomas') { if (!c.ya && x < GX + 260) { c.ya = A; e.son.aleteo(); e.son.aleteo(); } const q = c.ya ? A - c.ya : 0; for (let i = 0; i < 4; i++) { const v = Math.max(0, q - i * 0.08); if (v > 2.4) continue; const X1 = x + i * 84 + v * (170 + i * 40), Y1 = piso - 4 - v * (330 - i * 30) - 60 * v * v; e.pinta('c-vuela', { caja: [X1 + 50, Y1 - 112, X1 - 50, Y1], px: X1, py: Y1, alto: v > 0 ? 0.8 + 0.3 * S(A * 24 + i) : 0.72, rot: v > 0 ? 0 : 0.05 * S(A * 4 + i) }); } }
  }
  const wx = X(FIN + 330); if (wx < 2700) { // la pared del palacio y su balcón
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) e.pinta('f-palacio', { caja: [wx - 70 + i * 420, -80 + j * 380, wx - 70 + i * 420 + 421, -80 + j * 380 + 381], trozo: i % 2 ? [0.83, 0.42, 0.70, 0.70] : [0.70, 0.42, 0.83, 0.70], bri: 0.06 }); e.pinta('negro', { caja: [wx - 76, -80, wx - 70, 1400], al: 0.6 });
    const bw = 600, bh = bw * 586 / 442, b0 = wx - 20, b1 = piso - 640, o = { caja: [b0, b1, b0 + bw, b1 + bh] }, te = e.de('tela'); e.pinta('t-balcon', { ...o, j: te >= 0 ? [[b0 + bw * 0.34, b1 + bh * 0.62, 150, 0.09 * S(te * 7) * Math.exp(-te), b0 + bw * 0.4, b1 + bh * 0.27]] : [] });
    if (ba >= 0) { const k = lim(ba / 0.7), px = b0 + bw * 0.44, arriba = b1 + bh * 0.52, qt = su(0, 1.5, te), en = e.de('entra'); if (k < 1) { pon(e, 'g-despega', mez(GX, px, k), mez(piso, arriba, k) - 260 * S(k * Math.PI), 300, { vivo: 0, rot: -0.2 }); } else if (en < 0.5) { const Y = mez(arriba, b1 + bh * 0.9, qt); saco(e, px - 96, Y - 30, 150, 0.25); pon(e, 'g-tela', px, Y, 290, { rot: 0.06 * S(A * 7), al: 1 - su(0.1, 0.5, en) }); } }
  }
  if (ba < 0) {
    const Y = piso - s.y, r = A - (s.posa ?? -9), al = 1 / (1 + Math.max(0, s.y) / 260), bo = s.y > 0 ? 0 : Math.abs(S(A * 11)) * 8 * (s.v > 0 ? 1 : 0); if (enTejado(s.u) && s.cu < 0) sombra(e, GX, piso + 6, 120 * al, 0.7 * al);
    if (s.cu >= 0) { saco(e, GX - 62, Y + 330, 150, 0.12 * S(A * 9)); pon(e, 'g-cuelga', GX + 40, Y + 340, 340, { rot: 0.09 * S(A * 7), eje: 0.6 }); }
    else { const sx = s.y > 0 ? GX - 88 : GX - 92; saco(e, sx, Y - 78 - bo - (s.y > 0 ? 24 : 0), 165, s.y > 0 ? -0.15 : 0.07 * S(A * 11));
      if (s.y > 0) { const id = s.vy > 380 ? 'g-despega' : s.vy > -260 ? 'g-alto' : 'g-cae'; pon(e, id, GX, Y + 14, id === 'g-despega' ? 310 : 275, { vivo: 0, rot: s.vy > 380 ? -0.12 : 0 }); }
      else if (r < 0.16) pon(e, 'g-posa', GX, Y, 268, { vivo: 0 }); else if (s.v > 0) { anda(e, 'g-corre', s.u, GX, Y, ALTO_G / 460, { ciclo: 640 }); pisa(e, 'p', s.u / 105); } else pon(e, 'g-agacha', GX, Y, 268, { rot: 0.015 * S(A * 8) }); }
  }
  pajaros(e, 5); e.velo = { rayo: [1500, 700, -1.4, 1.4], rayoc: [1, 0.72, 0.42, 0.05] };
}

// ---------------------------------------------------------------- 11. El ogro revuelto
export const BICHOS = ['leon', 'elefante', 'pato', 'cerdo', 'rana', 'pulpo'], TEAS_S = [[638, 480, 200], [1040, 605, 90], [1578, 500, 150], [1778, 310, 240]];
const VOZ = { leon: (e) => e.son.ruge(), elefante: (e) => e.son.barrita(), pato: (e) => { e.son.suena('croa', 1.1, 1.7); e.son.suena('croa', 1, 1.6, 0.22); }, cerdo: (e) => e.son.oink(1), rana: (e) => e.son.croa(), pulpo: (e) => { e.son.chof(); e.son.suena('plop', 1, 0.7, 0.15); } };
const OX = 1090, OY = 1185, KO = 1.13, ZONAS = [['c', 440], ['b', 780], ['p', 1070]];
export const revuelto = {
  imgs: ['9-fondo', '9-ogro', '9-gatoR', 'g-rie', ...BICHOS.flatMap((b) => ['c', 'b', 'p'].map((p) => `m-${b}-${p}`))],
  camara: [900, 760, 1.15],
  prepara(e) {
    e.est = { es: [0, 0, 0], cu: [-9, -9, -9], an: [0, 0, 0], di: [1, 1, 1], ti: [0, 0, 0], van: 0, hecho: false };
    e.sor = [gatito(e, 330, 900, 170), ...TEAS_S.map(([x, y]) => fogata(e, x, y, 100)), petalos(e, 170, 1000, 170, [0.95, 0.8, 0.35]), petalos(e, 1600, 1000, 170, [0.95, 0.8, 0.35])];
  },
  async guion(e) {
    const s = e.est; e.camara(620, 900, 1.5, 3); await e.di(82); e.camara(1040, 720, 1.2, 1.2); await e.di(83); transforma(e, OX, 760, 360, 0.6); s.es = [0, 2, 2]; s.hecho = true; s.t = e.A; await e.espera(0.7); e.son.ruge(); await e.espera(0.8); e.marca('rie'); e.son.rie(1.3);
    e.camara(1010, 690, 1.02, 1.4); let t = e.A, ini = null, h = Promise.resolve(); const f = e.di(84), zona = (y) => (y < 610 ? 0 : y < 960 ? 1 : 2);
    const gira = (z, d) => { if (e.A - s.cu[z] < 0.42) return; s.an[z] = s.es[z]; s.es[z] = (s.es[z] + d + 6) % 6; s.di[z] = d; s.cu[z] = e.A; s.ti[z] = 0; s.van++; t = e.A; e.son.aire(0.7); e.son.plop(); const n = BICHOS[s.es[z]]; setTimeout(() => { if (e.est !== s) return; VOZ[n](e); e.chispas(OX, ZONAS[z][1], 12, { v: 300 }); }, 230); if (s.van === 2) h = f.then(() => e.di(85)); if (s.van === 5) h = h.then(() => { e.marca('rie'); e.son.rie(1.3); return e.di(86); }); };
    e.al = { baja: (x, y) => { if (Math.abs(x - OX) < 420 && y > 180) { ini = [x, y, zona(y)]; return true; } }, mueve: (x) => { if (!ini || !e.dedo) return; const d = x - ini[0]; s.ti[ini[2]] = Math.max(-150, Math.min(150, d)); if (Math.abs(d) > 130) { gira(ini[2], d > 0 ? 1 : -1); ini = null; } }, sube: () => { if (ini) { if (Math.abs(s.ti[ini[2]]) < 26) gira(ini[2], 1); else s.ti[ini[2]] = 0; } ini = null; } }; // un toque también vale
    const t0 = e.A; await e.hasta(() => { const z = s.van % 3, q = e.A - t; e.mano = !ini && q > 5 && !e.habla('Narradora') ? [OX - 150, ZONAS[z][1], OX + 150, ZONAS[z][1]] : null; if (q > (s.van ? 9 : 13)) gira(z, 1); return s.van >= 7 && e.A - t0 > 22 && e.A - t > 1.6 || s.van >= 5 && e.A - t0 > 55; });
    e.al = {}; e.mano = null; await f; await h; e.marca('harto'); e.son.grunye(1); e.tiembla(0.8); await e.espera(0.5); transforma(e, OX, 760, 360, 0.7); s.hecho = false; s.t2 = e.A; e.camara(1080, 600, 1.55, 0.9); await e.espera(0.6); await e.di(87);
    e.marca('crece'); e.son.ruge(); e.tiembla(1.2); for (let i = 0; i < 3; i++) setTimeout(() => e.est === s && transforma(e, OX, 700 - i * 120, 380 + i * 80, 1), i * 380); await e.espera(1.3); e.marca('negro'); await e.espera(0.6);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, cr = e.k('crece', 0, 1.3), z = A - (s.t ?? -9), z2 = s.t2 ? A - s.t2 : -1, ri = e.de('rie'); e.pinta('9-fondo', { caja: [0, 0, 2000, 1333], bri: -0.35 * cr });
    sombra(e, OX, OY + 6, 300 + 200 * cr, 0.8);
    if (!s.hecho) { const k = z2 >= 0 ? su(0.15, 0.6, z2) : 1; if (k > 0.02) fig(e, '9-ogro', 'Ogro', { x: OX - 1110, y: OY - 1165 + (z2 >= 0 ? 5 * S(A * 40) : 0), esc: k * (1 + 0.55 * cr), bri: -0.6 * cr, cabeza: z2 >= 0 ? 0.05 * S(A * 17) : 0, al: 1 - su(0.8, 1, cr) }); }
    else {
      // anda según las patas que lleve: a saltos, a pasitos o a coletazos
      const n = BICHOS[s.es[2]], g = A * ({ rana: 3.4, pato: 7, pulpo: 3, elefante: 3.2, leon: 4, cerdo: 5.4 })[n], bote = n === 'rana' ? 46 * Math.max(0, S(g)) ** 2 : 9 * Math.abs(S(g)), ladea = (n === 'pato' ? 0.045 : 0.02) * S(g), ha = e.de('harto'), ti = ha >= 0 ? 7 * S(A * 44) : 0, k = su(0.1, 0.5, z), yb = -bote, on = n === 'pulpo' ? 0.05 * S(g * 1.7) : 0;
      const pieza = (i, p, id, o, al) => e.pinta(`m-${BICHOS[id]}-${p}`, { x: OX + ti + o.x, y: OY + o.y, esc: KO * k, rot: o.rot, al, alto: o.alto || 1, j: o.j });
      const trozo = (i, p, o) => { const q = (A - s.cu[i]) / 0.34, d = s.di[i]; if (q >= 1) return pieza(i, p, s.es[i], { ...o, x: o.x + s.ti[i] * 0.6 }, 1); const v = su(0, 1, q); pieza(i, p, s.an[i], { ...o, x: o.x + d * 620 * v, rot: o.rot + d * 0.35 * v }, 1 - su(0.4, 0.95, q)); pieza(i, p, s.es[i], { ...o, x: o.x - d * 620 * (1 - v) + 26 * d * S(lim(q) * Math.PI), rot: o.rot - d * 0.35 * (1 - v) }, su(0.1, 0.6, q)); };
      trozo(2, 'p', { x: 0, y: yb * 0.75, rot: ladea * 0.4, j: [[-90, -60, 90, on, -80, -260], [90, -60, 90, -on, 80, -260]] }); trozo(1, 'b', { x: 0, y: yb, rot: ladea, j: [[-200, -330, 110, 0.07 * S(g * 0.9), -130, -460], [200, -330, 110, -0.07 * S(g * 0.9 + 0.6), 130, -460], [0, -330, 120, 0, 0, 0, 0, 0, 1 + 0.02 * S(A * 3)]] });
      trozo(0, 'c', { x: 0, y: yb - 3 * S(g * 2), rot: ladea * 1.6 + 0.02 * S(A * 1.6) + (e.habla('Ogro') ? 0.05 * S(A * 10) : 0), j: s.es[0] === 1 ? [[20, -400, 110, 0.12 * S(A * 1.8), 0, -560], [-190, -640, 110, 0.09 * S(A * 2.4), -90, -620], [190, -640, 110, -0.09 * S(A * 2.4), 90, -620]] : [] });
      const q = Math.floor(g / Math.PI); if (q !== s.pa) { s.pa = q; if (z > 0.5) (n === 'pulpo' || n === 'rana' ? e.son.plop : n === 'pato' ? e.son.toc : e.son.paso)(); }
    }
    const gx = 330, gy = 1180; sombra(e, gx, gy, 150, 0.7); if (ri >= 0 && ri < 3.2 || e.habla('Gato') && s.van > 3) pon(e, 'g-rie', gx, gy, 460, { espejo: true, quien: 'Gato', y: -Math.abs(S(A * 9)) * 14 + salto(e, 'gato') }); else { fig(e, '9-gatoR', 'Gato', { x: gx - 690, y: gy - 1130 + salto(e, 'gato'), rot: s.hecho ? 0 : 0.01 * S(A * 3) }); }
    TEAS_S.forEach(([a, b, r]) => { if (Math.random() < dt * 4) e.nace({ x: a + Math.random() * 20 - 10, y: b - 30, vx: Math.random() * 20 - 10, vy: -70 - Math.random() * 60, vida: 0.8, tam: 8 + r / 22, tipo: 0, suma: 1, color: [1, 0.55, 0.15] }); });
    e.velo = { osc: 0.2 + 0.5 * cr, fin: e.k('negro', 0, 0.5), luces: TEAS_S.map(([a, b, r], i) => [a, b - 20, r, 0.16 + 0.04 * S(A * 11 + i * 2) + 0.03 * S(A * 23 + i), [1, 0.62, 0.25]]) };
  },
};

// ---------------------------------------------------------------- 13. El ratón, en la terraza de la torre
const HOYO = [2005, 965], DX = 1330, DY = 860, RX = 1300, RY = 1130;
export const raton = {
  imgs: ['f-terraza', 'f-almenas', 'd-cara1', 'd-cara3', 'd-cara4', 'd-raton', '9-raton', '9-gatoR', '9-gatoA', 'o-llave'], ancho: 2370,
  camara: [1080, 640, 1.2],
  prepara(e) {
    e.est = { f: 0, hip: -9 }; e.son.cama('viento', 0.06);
    e.sor = [e.est.ga = gatito(e, 640, 960, 170), e.est.og = gracia(e, DX, 520, 300, 'ogro', () => { e.son.grunye(0.6); }), [1590, 240, 150, () => { e.son.ulula(); e.son.brillo(); }], [340, 340, 130, () => { e.son.crepita(); e.chispas(355, 300, 24, { v: 300, color: [1, 0.6, 0.15], tam: 22, tipo: 0, suma: 1, g: -260 }); }], [HOYO[0], HOYO[1] - 30, 110, () => { e.marca('ojitos'); e.son.chilla(); }], [800, 450, 260, () => { e.son.golpe(); e.marca('rayo'); }]];
  },
  async guion(e) {
    const s = e.est, hipa = () => { s.hip = e.A; e.son.hipo(); e.tiembla(0.35); const [x, y] = [DX - 190, 640]; for (let i = 0; i < 12; i++) e.nace({ x, y, vx: -260 - Math.random() * 260, vy: 60 - Math.random() * 130, vida: 0.7, tam: 60, crece: 0.8, tipo: 0, suma: 1, color: [1, 0.45, 0.1] }); };
    let sigue = true; (async () => { while (sigue && e.est === s) { hipa(); await e.espera(2.1); } })(); await e.di(95); e.camara(880, 860, 1.5, 1.4); await e.di(44); e.camara(1240, 640, 1.2, 1.2); await e.di(45); sigue = false;
    await pulsa(e, 1, [DX, 560], () => { s.f = 1; s.t = e.A; transforma(e, DX, 620, 420, 0.8); e.son.clonc(); s.llave = e.A; }, { radio: 420, ya: true, ayuda: 9 }); s.og[1] = 1050; s.og[0] = RX; s.og[2] = 130; await e.espera(0.5); e.son.chilla(); e.camara(1260, 990, 1.9, 1.8);
    let f = e.di(46); await e.espera(1.3); s.hr = e.A; e.son.suena('hipo', 1, 1.8); await e.espera(0.6); e.marca('baja'); s.ga[0] = 960; s.ga[1] = 960; e.son.brinca(); await f; f = e.di(47); await e.espera(0.3);
    for (let i = 0; i < 2; i++) { e.marca('puja'); e.son.tiron(); await e.espera(0.75); e.son.plop(); e.chispas(RX, 1010, 8, { tipo: 0, suma: 0, color: [0.7, 0.6, 0.85], v: 160, tam: 26 }); await e.espera(0.35); }
    e.marca('huye'); s.og[2] = 0; e.son.chilla(); e.camara(1700, 960, 1.6, 1.8); await e.espera(1.8); e.marca('ojitos'); await f; e.camara(1320, 1010, 1.9, 1.2); e.son.brillo(); await e.espera(1.4); // en el suelo ha quedado la llave
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, z = A - (s.t ?? -9), h = A - s.hip, ho = h < 1.1 ? S(Math.min(1, h / 0.5) * Math.PI) : 0, ry = e.de('rayo'), luz = ry >= 0 && ry < 1 ? Math.exp(-3 * ry) : 0;
    e.pinta('f-terraza', { caja: [0, 0, 2370, 1333], bri: 0.25 * luz });
    if (!s.f || z < 0.35) { const k = s.f ? 1 - 0.8 * su(0, 0.35, z) : 1, id = h < 0.75 && !s.f ? 'd-cara4' : e.habla('Ogro') ? 'd-cara1' : 'd-cara3', H = 900, w = H * 0.7; // asoma por encima de las almenas, con el cuello detrás
      const [, , a, b] = medida(e, id), kk = H / 668, W = a * kk, eje = { 'd-cara4': 0.575, 'd-cara3': 0.5, 'd-cara1': 0.49 }[id], x0 = DX - W * eje, y1 = DY + 16 * S(A * 1.1) - 40 * ho; e.pinta(id, { caja: [x0, y1 - b * kk, x0 + W, y1], px: DX, py: DY, esc: k, al: s.f ? 1 - su(0.1, 0.35, z) : 1, rot: 0.02 * S(A * 0.9) - 0.03 * ho, y: salto(e, 'ogro', 20), j: [[DX, y1 - H * 0.3, w * 0.5, 0, 0, 0, 0, 8 * e.boca('Ogro')]] });
      e.pinta('f-almenas', { bri: 0.25 * luz }); }
    if (s.llave) { const q = A - s.llave, k = lim(q / 0.7), y = mez(620, 1165, k * k) - (k >= 1 ? Math.abs(S((q - 0.7) * 9)) * 40 * Math.exp(-4 * (q - 0.7)) : 0); if (k >= 1) sombra(e, 1480, 1190, 70, 0.6); cosa(e, 'o-llave', 1480, y, 130, { rot: k < 1 ? q * 9 : 0.3, bri: 0.08 + 0.1 * S(A * 4) }); }
    const hu = e.k('huye', 0, 1.7), pu = e.de('puja'), kr = s.f ? su(0.2, 0.55, z) * (1 + 0.16 * S(lim((z - 0.2) / 0.8) * Math.PI * 2) * Math.exp(-3 * Math.max(0, z - 0.2))) : 0;
    if (kr > 0.02 && hu < 1) { const g = A * 16, c = hu > 0 ? 1 : 0, hr = A - (s.hr ?? -9), X = mez(RX, HOYO[0], hu), Y = mez(RY, HOYO[1] + 26, hu), k = kr * mez(1, 0.5, hu); sombra(e, X, Y + 4, 90 * k, 0.7); if (z < 2.6 && !c) pon(e, 'd-raton', X, Y, 235 * k, { quien: 'Ogro', y: -30 * (hr < 0.4 ? S(hr / 0.4 * Math.PI) : 0) + salto(e, 'ogro', 40) }); else fig(e, '9-raton', 'Ogro', { x: X - 1055, y: Y - 1135 - 34 * Math.abs(S(g)) * c + salto(e, 'ogro', 40), esc: k, espejo: c > 0, rot: 0.06 * S(g) * c, alto: 1 + (pu >= 0 && pu < 0.75 ? 0.3 * S(pu / 0.75 * Math.PI) : 0) }); if (c) pisa(e, 'p', g / 2); }
    const ba = e.k('baja', 0, 0.55), ys = salto(e, 'gato', 26); if (ba <= 0) { pie(e, '9-gatoA', 150, 0.7, 85); fig(e, '9-gatoA', 'Gato', { x: 85, y: -40 + ys }); } else { const x = mez(640, 940, ba); sombra(e, x, 1175, 190, 0.7); fig(e, '9-gatoR', 'Gato', { x: x - 690, y: 40 - 150 * S(ba * Math.PI) + (ba < 1 ? 0 : ys) }); }
    if (Math.random() < dt * 5) e.nace({ x: 355 + Math.random() * 20 - 10, y: 300, vy: -90, vida: 0.8, tam: 20, tipo: 0, suma: 1, color: [1, 0.55, 0.15] });
    const oj = e.de('ojitos'); e.velo = { osc: 0.16, ojos: [HOYO[0], HOYO[1] - 24, 11, oj >= 0 && (hu >= 1 || oj < 1.4) && A % 2.6 > 0.14 ? su(0, 0.3, oj) : 0], luces: [[1590, 240, 420, 0.12, [0.7, 0.8, 1]], [355, 300, 240, 0.22 + 0.04 * S(A * 11), [1, 0.6, 0.25]], [DX - 200, 640, 520, 0.5 * (h < 0.8 ? 1 - h / 0.8 : 0), [1, 0.5, 0.15]], [900, 300, 1400, 0.35 * luz, [0.7, 0.8, 1]]] };
  },
};
