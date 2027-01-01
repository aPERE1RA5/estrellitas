// El gato con botas, escena 14: la llave del granero, el trigo, y su pan (molerlo, amasarlo, darle forma, escribirle una letra y hornearlo).
// Lo que hace ella se queda en `mio` y sale en la mesa de la fiesta. No se guarda: cada vez que se cuenta el cuento, un pan nuevo.
import { su, mez, lim } from './motor.js';
import { sombra, medida, fogata, tilin } from './figuras.js';
import { pon } from './gato-largo.js';
const S = Math.sin, K = Math.cos, PX = 1120, PY = 1085; // el sitio de la mesa donde se hace todo
export const FORMAS_PAN = ['gato', 'corazon', 'estrella', 'conejo'];
const mio = { forma: 'gato', lona: null };
/** Sube la letra que escribió (cada escena tiene sus propias texturas). */
export const preparaPan = (e) => { if (mio.lona) e.lienzo('mi-letra', mio.lona); };
/** Su pan, de ancho `w`, apoyado en (x, y): `c` = cuánto se ha cocido (0…1). */
export function pintaPan(e, x, y, w, { c = 1, al = 1, base = false, forma = mio.forma, letra = true, rot = 0, j = [], alto = 1 } = {}) {
  const k = 1 + 0.16 * c, dib = (id, a) => { const [, , p, q] = medida(e, id), W = w * k, H = W * q / p; e.pinta(id, { caja: [x - W / 2, y - H, x + W / 2, y], px: x, py: y, al: a, rot, j, alto }); return H; }; if (base) sombra(e, x, y - w * 0.05, w * 0.5, 0.6 * al);
  if (c < 1) dib(`p-${forma}-c`, al); const H = c > 0 ? dib(`p-${forma}-h`, al * c) : w * k * 0.88; if (letra && mio.lona) { const L = w * k * 0.62; e.pinta('mi-letra', { caja: [x - L / 2, y - H * 0.42 - L / 2, x + L / 2, y - H * 0.42 + L / 2], px: x, py: y, al: al * 0.95, rot, j, alto }); }
}
/** Dar vueltas con el dedo alrededor de (x, y) hasta `vueltas`. En cualquier sentido. Si no gira, se ayuda sola, despacio. */
async function gira(e, [x, y], vueltas, haz, { ayuda = 12, r = 190 } = {}) {
  let ant = null, tot = 0, t = e.A, auto = false; const t0 = e.A; const an = (a, b) => Math.atan2(b - y, a - x), suma = (d) => { tot += Math.abs(d); haz(d, tot / 6.283 / vueltas); };
  e.al = { baja: (a, b) => { ant = an(a, b); return true; }, mueve: (a, b) => { if (ant === null || !e.dedo) return; const n = an(a, b); let d = n - ant; if (d > Math.PI) d -= 6.283; if (d < -Math.PI) d += 6.283; ant = n; if (Math.abs(d) < 1.2 && Math.hypot(a - x, b - y) > 25) { suma(d); if (Math.abs(d) > 0.01) { t = e.A; auto = false; } } }, sube: () => { ant = null; } };
  await e.hasta(() => { const q = e.A - t, a = e.A * 2.2; e.mano = ant === null && q > 4 && !e.habla('Narradora') ? [x + r * K(a), y + r * 0.8 * S(a)] : null; if (q > ayuda || e.A - t0 > 34) auto = true; if (auto) suma(Math.min(0.2, 1.9 * e.dt)); return tot >= vueltas * 6.283; }); e.al = {}; e.mano = null;
}
const OJO_LL = [1268, 760];
export const horno = {
  imgs: ['f-granero', 'f-cocina', 'o-llave', 'p-base', 'p-piedra', 'p-mango', 'p-masa', 't-trigo', ...FORMAS_PAN.flatMap((f) => [`p-${f}-c`, `p-${f}-h`]), '6-prinA', '6-juanV', '6-gatoA'], ancho: 2370,
  camara: [1180, 640, 1.05],
  prepara(e) {
    mio.forma = 'gato'; mio.lona = null; e.est = { modo: 'puerta', g: 0, ll: 0, ha: 0, hu: [], el: null };
    e.sor = [fogata(e, 245, 260, 130), fogata(e, 2115, 260, 130), [940, 1180, 200, () => { e.son.hojas(); e.chispas(940, 1120, 18, { tipo: 2, suma: 0, color: [0.95, 0.78, 0.3] }); }], [970, 700, 110, () => { e.son.clonc(); }]];
  },
  async guion(e) {
    const s = e.est; e.camara(800, 700, 1.25, 1.6); await e.di(48); e.camara(1230, 740, 1.35, 1.4); let f = e.di(96);
    await gira(e, OJO_LL, 1.25, (d) => { s.g += d; const q = Math.floor(s.g * 2.2); if (q !== s.q) { s.q = q; e.son.clonc(); } }, { r: 230 }); await f; e.marca('abre'); e.son.golpe(); e.son.cruje(); e.tiembla(0.7); f = e.di(97); await e.espera(0.4);
    e.marca('trigo'); e.son.hojas(); e.son.aire(1.2); e.camara(1185, 666, 1, 1.4); await e.espera(2.4); await f; e.marca('tapa'); e.son.hojas(); await e.espera(1.0);
    s.modo = 'cocina'; e.marca('cocina'); e.arriba(true); e.camara(PX, 850, 1.18, 0.01); e.sor = [fogata(e, 1810, 640, 130), tilin(e, 440, 390, 170, [523, 659, 784]), [360, 800, 170, () => { e.son.golpe(); e.chispas(300, 700, 16, { tipo: 0, suma: 0, color: [1, 1, 0.95], tam: 60, v: 130, g: 30 }); }], [740, 560, 130, () => { e.marca('g-juan'); e.son.brinca(); }], [1490, 700, 120, () => { e.marca('g-gato'); e.son.maulla(); }]];
    f = e.di(98); await gira(e, [PX, PY - 170], 2.4, (d, k) => { s.ha = k; s.g += d; const q = Math.floor(s.g * 1.4); if (q !== s.q) { s.q = q; e.son.suena('cruje', 0.45, 0.7); } if (Math.random() < 0.5) e.nace({ x: PX - 215 + Math.random() * 60, y: PY - 40, vx: -40, vy: 50, g: 200, vida: 0.8, tam: 34, tipo: 0, suma: 0, color: [1, 0.99, 0.94], fuerza: 0.8 }); }, { r: 210 }); await f; e.son.brillo(); await e.espera(0.4);
    // amasar: donde aprieta, se hunde
    s.t0 = e.A; e.marca('masa'); e.son.plop(); let t = e.A, n = 0; f = e.di(99); const da = (x, y) => { n++; t = e.A; s.hu.push([x, y, e.A]); if (s.hu.length > 4) s.hu.shift(); s.an = n; e.son.barro(); e.son.suena('plop', 0.7, 0.7); e.chispas(x, y, 7, { v: 130, tipo: 0, suma: 0, color: [1, 1, 0.95], tam: 36 }); };
    e.al = { baja: (x, y) => { if (Math.abs(x - PX) < 360 && Math.abs(y - PY + 140) < 260) { if (e.A - t > 0.18 || !n) da(Math.max(PX - 190, Math.min(PX + 190, x)), Math.max(PY - 260, Math.min(PY - 60, y))); return true; } } }; await e.hasta(() => { const q = e.A - t; e.mano = q > 4 && !e.habla('Juan') ? [PX + 110 * S(n * 2.4), PY - 150] : null; if (q > (n ? 4 : 11)) da(PX + 130 * S(n * 2.4), PY - 150 + 40 * K(n * 1.7)); return n >= 6 && q > 0.6; }); e.al = {}; e.mano = null; await f;
    // la forma
    e.marca('formas'); e.son.brillo(); t = e.A; let el = -1; f = e.di(100); e.al = { baja: (x, y) => { FORMAS_PAN.forEach((_, i) => { if (Math.hypot(x - FX(i), y - PY + 90) < 125) el = i; }); return el >= 0; } }; await e.hasta(() => { const q = e.A - t; e.mano = q > 6 && !e.habla('Narradora') ? [FX(Math.floor(e.A / 1.5) % 4), PY - 90] : null; if (q > 15 && el < 0) el = 0; return el >= 0; }); e.al = {}; e.mano = null; s.el = el; mio.forma = FORMAS_PAN[el]; e.marca('elegida'); e.son.plop(); e.son.brillo(); await f; await e.espera(0.3);
    // la letra: lo que dibuje, tal cual, se queda en el pan
    const lona = document.createElement('canvas'), c = lona.getContext('2d'); lona.width = lona.height = 512; Object.assign(c, { lineCap: 'round', lineJoin: 'round' }); mio.lona = lona; e.lienzo('mi-letra', lona); const L = ANCHO_P * 0.62, cx = PX, cy = PY - ALTO_P * 0.42, U = (x, y) => [256 + (x - cx) / L * 512, 256 + (y - cy) / L * 512]; let ult = null, hay = 0, lev = 0; const t0 = e.A;
    const trazos = [], raya = (a, b) => { if (a === b || !trazos.length || trazos.at(-1).at(-1) !== a) trazos.push([a]); trazos.at(-1).push(b); c.clearRect(0, 0, 512, 512); for (const [w, col, dy] of [[56, 'rgba(255,250,232,.9)', 6], [44, '#8a4a1c', 0], [20, '#6a3410', -3]]) { c.lineWidth = w; c.strokeStyle = col; for (const z of trazos) { c.beginPath(); z.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x + (i ? 0.1 : 0), y + dy)); c.stroke(); } } e.lienzo('mi-letra', lona); }; // como un surco en la masa
    e.camara(PX, 930, 1.5, 1); t = e.A; f = e.di(101); e.al = { baja: (x, y) => { if (Math.hypot(x - cx, y - cy) > L * 0.95) return; ult = U(x, y); raya(ult, ult); hay = 1; lev = 0; t = e.A; return true; }, mueve: (x, y) => { if (!ult || !e.dedo) return; const p = U(x, y); if (Math.hypot(p[0] - ult[0], p[1] - ult[1]) < 5) return; raya(ult, p); ult = p; t = e.A; }, sube: () => { if (ult) lev = e.A; ult = null; } };
    const A_ = [[130, 440], [256, 80], [382, 440], null, [185, 300], [327, 300]]; let au = -1, pu = null, pi = -1; // si no se anima, se escribe una A, despacio
    await e.hasta(() => { const q = e.A - t; e.mano = !hay && q > 5 && !e.habla('Narradora') ? [cx, cy - 80, cx - 60, cy + 90] : null; if (!hay && q > 15) { hay = 1; au = 0; } if (au >= 0) { const a0 = au; au += e.dt * 1.5; for (let i = Math.floor(a0); i <= Math.min(4, Math.floor(au)); i++) { const p = A_[i], r = A_[i + 1]; if (!p || !r) continue; const b = Math.min(1, au - i), q = [mez(p[0], r[0], b), mez(p[1], r[1], b)]; raya(pu && i !== 4 || pi === i ? pu : p, q); pu = q; pi = i; } if (au > 5) { au = -1; lev = e.A; } } return lev && !ult && au < 0 && e.A - lev > 2.4 || e.A - t0 > 55; }); e.al = {}; e.mano = null; await f;
    // al horno
    e.son.brillo(); e.marca('horno'); e.son.brinca(); e.camara(1740, 620, 1.75, 1.4); f = e.di(102); await e.espera(1.1); e.marca('cuece'); e.son.crepita(); await e.espera(3.6); await f; e.son.suena('campana', 0.8, 1.4); e.son.brillo(); e.chispas(1810, 600, 30, { v: 360 }); e.marca('fuera'); e.camara(1500, 760, 1.2, 1.4); await e.espera(2.2);
  },
  dibuja(e) { const s = e.est, ta = e.de('tapa'), co = e.de('cocina'); e.velo = {}; if (s.modo === 'puerta') puerta(e); else cocina(e); if (ta >= 0 && co < 0) lluvia(e, 26); if (co >= 0 && co < 0.25) lluvia(e, 14); e.velo.fin = ta >= 0 && co < 0 ? su(0.55, 0.95, ta) : co >= 0 ? 1 - su(0, 0.6, co) : 0; },
};
const ANCHO_P = 460, ALTO_P = 410, FX = (i) => PX + (i - 1.5) * 215;
const lluvia = (e, n) => { for (let i = 0; i < n * e.dt * 30; i++) e.nace({ x: Math.random() * 2370, y: Math.random() * 1333, vx: 0, vy: 260, vida: 1.1, tam: 330, tipo: 0, suma: 0, color: [0.95, 0.76, 0.3], fuerza: 1 }); };
function puerta(e) {
  const { A, dt } = e, s = e.est, ab = e.de('abre'), tr = e.de('trigo'), k = su(0.35, 1.5, ab), W = 2370, H = 1333; e.pinta('f-granero', { caja: [0, 0, W, H] });
  if (k > 0) { // las dos hojas se abren, y detrás está todo el trigo
    const hoja = (a, b, c, d) => e.pinta('f-granero', { caja: [a, 0, b, 1168], trozo: [c / W, 0, d / W, 1168 / H], bri: -0.25 * k }), hueco = [612, 1762]; const c = 575 * k * 0.72; e.pinta('negro', { caja: [1187 - c, 60, 1187 + c, 1168], al: 0.92 }); const lle = su(0.45, 1.3, ab); e.pinta('t-trigo', { caja: [1187 - c, mez(1100, 250, lle), 1187 + c, 1168], trozo: [0.5 - 0.5 * k, 0, 0.5 + 0.5 * k, mez(0.1, 1, lle)] }); hoja(hueco[0], 1187 - c, hueco[0], 1187); hoja(1187 + c, hueco[1], 1187, hueco[1]); }
  if (tr >= 0) for (let i = 0; i < dt * 95; i++) { const a = Math.random() * 2 - 1; e.nace({ x: 1187 + a * 330, y: 420 + Math.random() * 600, vx: a * 520, vy: -160 - Math.random() * 260, g: 900, vida: 1.5, tam: 26 + 90 * Math.random(), tipo: Math.random() < 0.6 ? 0 : 2, suma: 0, color: Math.random() < 0.5 ? [0.96, 0.78, 0.32] : [0.86, 0.62, 0.2] }); }
  const hu = su(0.1, 0.7, tr); sombra(e, 440, 1290, 150, 0.7); pon(e, '6-prinA', 440 - 220 * hu, 1300, 800, { quien: 'Princesa' }); sombra(e, 1960, 1290, 130, 0.7); pon(e, '6-gatoA', 1960 + 190 * hu, 1300 - Math.abs(S(tr * 9)) * 50 * (tr > 0 && tr < 1.4 ? 1 : 0), 560, { quien: 'Gato' });
  if (k < 0.05) { const w = 380, h = w * 374 / 570, [x, y] = OJO_LL, en = su(0, 0.7, e.A - 0.3); e.pinta('o-llave', { caja: [x - w * 0.95, y - h * 0.69, x + w * 0.05, y + h * 0.31], px: x, py: y, rot: -0.45 + s.g, x: -120 * (1 - en), al: en, bri: 0.08 + 0.08 * S(A * 4) }); }
  [[245, 270], [2115, 270]].forEach(([a, b]) => { if (Math.random() < dt * 5) e.nace({ x: a + Math.random() * 30 - 15, y: b, vy: -100, vida: 0.9, tam: 30, tipo: 0, suma: 1, color: [1, 0.55, 0.15] }); }); e.velo = { osc: 0.14, luces: [[245, 250, 420, 0.2 + 0.03 * S(A * 9), [1, 0.65, 0.3]], [2115, 250, 420, 0.2 + 0.03 * S(A * 8 + 1), [1, 0.65, 0.3]]] };
}
/** Quien está detrás de la mesa: se ve de cintura para arriba. */
const tras = (e, id, x, y, alto, quien) => { const [, , w, h] = medida(e, id), k = alto / h, W = w * k, T = 992, f = (T - y) / alto, ha = e.habla(quien) ? 1 : 0, t = e.de(quien === 'Juan' ? 'g-juan' : 'g-gato'), dy = t >= 0 && t < 0.7 ? -Math.abs(S(t * 8.98)) * 26 : 0; e.pinta(id, { caja: [x - W / 2, y + dy, x + W / 2, T], trozo: [0, 0, 1, Math.min(1, f)], j: [[x, y + alto * 0.17, alto * 0.24, 0.025 * S(e.A * 1.9 + x) + 0.035 * ha * S(e.A * 7), x, y + alto * 0.36]] }); };
function cocina(e) {
  const { A, dt } = e, s = e.est, ma = e.de('masa'), fo = e.de('formas'), el = e.de('elegida'), ho = e.de('horno'), cu = e.de('cuece'), fu = e.de('fuera'); e.pinta('f-cocina', { caja: [0, 0, 2370, 1333] }); tras(e, '6-juanV', 740, 400, 880, 'Juan'); tras(e, '6-gatoA', 1490, 560, 640, 'Gato');
  if (ma < 0.4) { // el molino: la piedra no se mueve, pero su mango y sus marcas dan vueltas (es un círculo visto de lado)
    const al = 1 - su(0, 0.35, ma), w = 470, h = w * 377 / 392, x0 = PX - w / 2, y0 = PY - 60 - h, cy = y0 + h * 0.40; sombra(e, PX, PY + 20, 320, 0.7 * al); e.pinta('p-base', { caja: [PX - 330, PY - 320, PX + 330, PY - 320 + 660 * 367 / 453 - 120], al }); if (s.ha > 0.05) for (let i = 0; i < 3; i++) e.pinta('p-masa', { caja: [PX - 330 - 60 * s.ha * (1 + i * 0.4), PY + 46 - 70 * s.ha * (1.2 - i * 0.3), PX - 330 + 90 * s.ha * (1 + i * 0.4), PY + 60], bri: 0.4, al });
    e.pinta('p-piedra', { caja: [x0, y0, x0 + w, y0 + h], al }); const en = (a, r) => [PX + K(a) * w * r, cy + S(a) * h * r * 0.62]; for (let i = 0; i < 5; i++) { const [x, y] = en(s.g + 1.1 + i * 1.23, i % 2 ? 0.36 : 0.25); e.pinta('negro', { caja: [x - 13, y - 4, x + 13, y + 4], al: 0.35 * al }); }
    const [mx, my] = en(s.g - 0.5, 0.36), mw = w * 0.15; e.pinta('p-mango', { caja: [mx - mw / 2, my - h * 0.335, mx + mw / 2, my + h * 0.025], al }); }
  if (ma >= 0 && fo < 0.35) { const k = su(0, 0.45, ma), an = s.an || 0, w = ANCHO_P * (1 + 0.035 * an) * k, h = w * 0.75 * (1 - 0.03 * an); sombra(e, PX, PY - 4, w * 0.5, 0.6 * k); e.pinta('p-masa', { caja: [PX - w / 2, PY - h, PX + w / 2, PY], px: PX, py: PY, al: 1 - su(0, 0.3, fo), alto: 1 + 0.01 * S(A * 3), j: s.hu.map(([x, y, t]) => { const z = A - t, q = Math.exp(-2.4 * z) * su(0, 0.08, z); return [x, y, 130, 0, x, y, 0, 26 * q, 1 - 0.5 * q]; }) }); }
  if (fo >= 0 && el < 0.4) FORMAS_PAN.forEach((f, i) => { if (i === s.el) return; const k = su(0.1 * i, 0.1 * i + 0.4, fo) * (1 - su(0, 0.35, el)); if (k > 0.02) pintaPan(e, FX(i), PY - 10 - Math.abs(S(A * 2.4 + i * 0.8)) * 12, 185 * k, { c: 0, base: true, forma: f, letra: false }); });
  if (s.el !== null) { const q = su(0, 0.5, el), h = su(0, 1, ho), c = su(0.3, 3.4, cu), f = su(0, 0.9, fu), x = mez(mez(mez(FX(s.el), PX, q), 1810, h), PX + 60, f), y = mez(mez(PY - 10 * (1 - q), 735, h), PY, f) - 230 * S(h * Math.PI) * (h < 1 ? 1 : 0) - 160 * S(f * Math.PI) * (f < 1 ? 1 : 0), w = mez(mez(mez(185, ANCHO_P, q), 190, h), 400, f);
    pintaPan(e, x, y, w, { c, base: h <= 0 || f >= 1, letra: !!mio.lona, alto: 1 + 0.02 * S(A * 6) * (cu >= 0 && fu < 0 ? 1 : 0) }); if ((cu > 1 || f >= 1) && Math.random() < dt * 5) e.nace({ x: x + Math.random() * 80 - 40, y: y - w * 0.8, vy: -70, vida: 1.6, tam: 50, crece: 2, tipo: 0, suma: 0, color: [1, 1, 1], fuerza: 0.35, onda: 2 }); }
  if (Math.random() < dt * 7) e.nace({ x: 1750 + Math.random() * 120, y: 690, vy: -90, vida: 0.7, tam: 26, tipo: 0, suma: 1, color: [1, 0.55, 0.15] }); e.velo = { osc: 0.08, luces: [[1810, 640, 420, 0.2 + 0.04 * S(A * 9) + (cu >= 0 && fu < 0 ? 0.12 : 0), [1, 0.6, 0.25]], [1370, 450, 380, 0.1, [1, 0.95, 0.75]]] };
}
