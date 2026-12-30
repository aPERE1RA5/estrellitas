// Las escenas que alargan Caperucita Roja (29 dic.; guion en docs/disenos/caperucita-larga.md): los animales paran al lobo, el puente viejo, el escondite y la barriga del lobo.
import { su, mez, lim } from './motor.js';
import { hojarasca, buho, luciernagas, petalos, tilin, fogata, seta, sombra, cosa, medida, postura, anda, crearCamino, pisa } from './figuras.js';
import { crearPuente, TABLAS, lejos } from './puente.js';
const S = Math.sin, azar = Math.random, VERDE = [0.4, 0.58, 0.18], BARRO = [0.36, 0.24, 0.13];

// ---------------------------------------------------------------- 5. El atajo: los animales paran al lobo
const CICLO = 3040, PISO = 1178, TROTE = 940; // la lámina se repite cada 3040; el lobo corre a 940 por segundo
const FASE = [800, 1860, 800, 1860]; // en qué trozo de la lámina se para cada trampa
// Matas que pasan por delante, más deprisa: [dibujo, sitio respecto a la trampa]. Con el paisaje parado quedan a los lados, sin tapar nada
const MATAS = [['a-mata', -1900], ['a-helecho', -1150], ['a-mata', -330], ['a-helecho', 2330]];
const TUMBO = 0.8;
export const atajo = {
  imgs: ['a-fondo', 'a-ardi1', 'a-ardi2', 'a-ardi3', 'a-erizo1', 'a-erizo2', 'a-erizo3', 'a-rana1', 'a-rana2', 'a-rana3', 'a-tronco', 'a-tronco2', 'a-mata', 'a-helecho', 'a-rama', 'a-encina', 'a-barro', 'a-bellotas', 'l-galopa', 'l-cae'],
  camara: [1000, 760, 1.12],
  prepara(e) {
    e.est = { x: 0, par: [1e7, 1e7, 1e7, 1e7], lx: -500, lu: 0, corre: false, caida: null, zar: 0, zv: 0, zt: 0, bell: [], ang: 0, av: 0, tira: false, rana: 0, rt: -9, erizo: null, sueltas: 0 };
    e.sor = [hojarasca(e, 260, 200, 200), hojarasca(e, 1740, 220, 200), petalos(e, 1000, 1000, 130, [1, 0.6, 0.75]), seta(e, 300, 1040, 110)];
  },
  async guion(e) {
    const s = e.est; let pie = -1;
    /** El paisaje corre hasta la trampa `i`; el lobo se queda atrás. */
    const va = async (i, dur = 2.4) => { s.de = s.x; const m = s.x + 1900; s.a = s.par[i] = m + (((FASE[i] - m) % CICLO) + CICLO) % CICLO; dur *= 0.6 + (s.a - s.x) / 5500; s.t0 = e.A; s.dur = dur; e.son.aire(0.5); await e.hasta(() => s.x >= s.a); s.lx = -620; };
    /** Llega corriendo hasta `x`. */
    const llega = async (x) => { s.corre = true; await e.hasta(() => { const p = Math.floor(s.lu / 170); if (p !== pie) { pie = p; e.son.paso(); } return s.lx >= x; }); s.corre = false; };
    const cae = (pose, desliza = 0) => { s.caida = { pose, t: e.A, x: s.lx, d: desliza }; }, sigue = async () => { s.lx = s.caida.x + s.caida.d; s.caida = null; await llega(2650); };
    const ocioso = (seg) => { const t = s.toco; return e.A - t > seg; };

    // corre que te corre, y los animales lo ven pasar
    s.lx = 780; s.quieto = true; s.corre = true; s.v = TROTE; e.camara(880, 820, 1.25, 5); const uno = e.di(61); await e.espera(1.6); e.marca('miran'); await uno; s.v = 0; s.quieto = false;
    const dos = e.di(62); await va(0); s.corre = false;

    // 1. la ardilla: sacude la rama y llueven bellotas
    e.camara(930, 720, 1.16, 1.6); s.toco = e.A; let coge = null; const echa = () => { if (s.sueltas >= 3) return; s.sueltas++; e.son.hojas(); for (let i = 0; i < 6; i++) s.bell.push({ x: 780 + azar() * 460, y: 640 + azar() * 130, vx: azar() * 160 - 80, vy: -60, r: azar() * 6, s: 0, q: i % 3 }); };
    const sacude = (k) => { s.zar += k; s.zv += (azar() < 0.5 ? -1 : 1) * k * 0.004; while (s.sueltas < Math.min(3, Math.floor(s.zar / 420))) echa(); };
    e.al = { baja: (x, y) => { if (x < 520 || x > 1420 || y > 1000) return; coge = [x, y]; s.toco = e.A; s.zv += 2.6; sacude(210); return true; }, mueve: (x, y) => { if (!coge) return; const d = Math.hypot(x - coge[0], y - coge[1]); s.zv += (x - coge[0]) * 0.02; sacude(d * 0.8); coge = [x, y]; s.toco = e.A; }, sube: () => { coge = null; } };
    await e.hasta(() => { const q = Math.floor(e.A * 1.6) % 2; e.mano = ocioso(1.4) && !coge ? [760 + q * 60, 620, 1080, 640] : null; if (ocioso(11)) { sacude(430); s.toco = e.A - 9.6; } return s.sueltas >= 3; });
    e.al = {}; e.mano = null; await dos; e.son.brillo(); await llega(700); cae(0, 250); e.son.resbala(); s.pisadas = true; await e.espera(0.75); s.caida.pose = 1; e.son.golpe(); e.tiembla(0.7); e.chispas(s.caida.x + 250, PISO - 20, 18, { tipo: 2, color: VERDE, v: 420 }); e.marca('rie1'); e.son.rie(1.7); await e.espera(1.9); await sigue();

    // 2. el erizo: hecho una bola, se rueda hasta el camino
    s.erizo = { x: 1330, y: 985, r: 0, en: 'bola' }; await va(1); e.camara(1090, 830, 1.24, 1.4); s.toco = e.A; let bola = null; const E = s.erizo;
    const rueda = () => { E.en = 'rueda'; E.t = e.A; E.de = [E.x, E.y]; e.son.brinca(); };
    e.al = { baja: (x, y) => { if (E.en === 'bola' && Math.hypot(x - E.x, y - E.y) < 190) { bola = [E.x - x, E.y - y, x, y]; s.toco = e.A; e.son.coge(); return true; } }, mueve: (x, y) => { if (!bola || E.en !== 'bola') return; const nx = lim((x + bola[0] - 700) / 800) * 800 + 700, ny = Math.max(960, Math.min(1165, y + bola[1])); E.r += (nx - E.x) / 85; E.x = nx; E.y = ny; s.toco = e.A; if (E.y > 1095) { bola = null; rueda(); } }, sube: () => { if (bola && E.en === 'bola' && Math.hypot(E.x + -bola[0] - bola[2], E.y - bola[1] - bola[3]) < 20) rueda(); bola = null; } };
    await e.hasta(() => { e.mano = E.en === 'bola' && ocioso(1.4) && !bola ? [E.x, E.y, 1000, 1140] : null; if (E.en === 'bola' && ocioso(11)) rueda(); return E.en === 'puesto'; });
    e.al = {}; e.mano = null; await llega(905); cae(2); e.son.chilla(); e.tiembla(0.5); e.chispas(E.x, PISO - 60, 14, { v: 320 }); const ay = e.di(63); await e.espera(1); e.marca('rie2'); e.son.rie(1.5); await ay; await sigue();

    // 3. la rama: se estira hacia atrás y se suelta
    await va(2); e.camara(1040, 740, 1.16, 1.4); s.toco = e.A; let viene = false, dada = false;
    const suelta = () => { if (!s.tira) return; s.tira = false; s.av = -9; s.latigo = e.A; e.son.latigazo(); };
    e.al = { baja: (x, y) => { if (y < 330 || y > 1120 || x < 560 || dada || s.latigo) return; s.tira = true; s.toco = e.A; e.son.cruje(); s.quiere = 0.2; s.pd = [x, y]; return true; }, mueve: (x, y) => { if (s.tira) { s.toco = e.A; s.quiere = lim(0.2 + Math.hypot(x - s.pd[0], y - s.pd[1]) / 430); } }, sube: suelta };
    await e.hasta(() => {
      e.mano = ocioso(1.4) && !s.tira && !s.latigo ? [760, 800, 1230, 660] : null; if (ocioso(11) && !s.tira && !s.latigo) { s.tira = s.solo = true; e.son.cruje(); s.quiere = 0.95; s.toco = e.A; }
      if (s.solo) s.toco = e.A; if ((s.latigo || (s.tira && s.ang > 0.32)) && !viene) { viene = s.corre = true; }
      if (s.lx > 560 && s.tira) suelta(); return s.latigo && s.lx > 560;
    });
    e.al = {}; e.mano = null; s.corre = false; dada = true; cae(3); s.av += 5; e.son.golpe(); e.son.chilla(); e.tiembla(0.9); e.chispas(s.lx + 90, 800, 24, { tipo: 2, color: VERDE, v: 480 }); e.chispas(s.lx + 90, 760, 12, { v: 300 }); await e.espera(2.1); s.latigo = 0; await sigue();

    // 4. la rana: tres saltos y, al charco
    await va(3); e.camara(1080, 860, 1.22, 1.4); s.toco = e.A; const brinca = () => { if (s.rana >= 3 || e.A - s.rt < 0.75) return; s.rana++; s.rt = s.toco = e.A; e.son.croa(); if (s.rana === 3) { s.corre = true; s.lx = 160; } };
    e.al.baja = (x, y) => { const [a, b] = RANA[s.rana]; if (Math.hypot(x - a, y - b + 60) < 210) { brinca(); return true; } };
    await e.hasta(() => { const [a, b] = RANA[Math.min(2, s.rana)]; e.mano = s.rana < 3 && ocioso(1.3) ? [a, b - 60] : null; if (ocioso(8)) brinca(); return s.rana >= 3 && e.A - s.rt > 0.62; });
    e.al = {}; e.mano = null; e.son.chof(); await llega(780); cae(0, 230); e.son.resbala(); await e.espera(0.5); s.caida = { pose: 4, t: e.A, x: 1010, d: 0 }; e.son.barro(); e.tiembla(0.9); e.camara(1020, 900, 1.5, 1.2);
    for (let i = 0; i < 34; i++) e.nace({ x: 1010 + azar() * 240 - 120, y: PISO - 30, vx: azar() * 1000 - 500, vy: -300 - azar() * 620, g: 1500, vida: 1.1, tam: 18 + azar() * 30, tipo: 0, suma: 0, color: BARRO });
    e.marca('rie4'); await e.espera(0.5); e.son.croa(); await e.di(64); const fin = e.di(65); await e.espera(1.6); s.caida.pose = 5; s.caida.x = 1040; e.marca('sacude'); e.son.chof(); await e.espera(1.3); e.marca('seco'); await fin; e.camara(1000, 820, 1.16, 1.4); await sigue();
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est;
    if (s.v) s.x += s.v * dt; else if (s.a && s.x < s.a) { const k = lim((A - s.t0) / s.dur); s.x = k >= 1 ? s.a : mez(s.de, s.a, su(0, 1, k)); }
    if (s.corre) { s.lu += TROTE * dt; if (!s.quieto) s.lx += TROTE * dt; }
    const x0 = -(s.x % CICLO), v = S(A * 0.9) + 0.5 * S(A * 2.1), en = (X) => X - s.x; // el sitio X del bosque, en la pantalla
    for (const k of [0, 1]) { const x = x0 + k * CICLO; if (x < 2000 && x > -CICLO) e.pinta('a-fondo', { caja: [x, 0, x + CICLO, 1333], j: [[x + 260, 110, 170, 0.014 * v, x + 330, 300], [x + 1000, 100, 160, 0.014 * S(A * 1.1), x + 1050, 280], [x + 2250, 100, 180, 0.014 * v, x + 2330, 300]] }); }
    // los que miran pasar al lobo
    const mi = e.k('miran', 0, 0.4); for (const [id, X, y, w, f] of [['a-ardi1', 1950, 1000, 190, 0], ['a-rana1', 2480, 1040, 190, 2]]) if (Math.abs(en(X) - 1000) < 1250) { sombra(e, en(X), y, w * 0.45, 0.6); const h = w * medida(e, id)[3] / medida(e, id)[2]; cosa(e, id, en(X), y - h / 2, w, { y: -Math.abs(S(A * 7 + f)) * 16 * mi, alto: 1 + 0.01 * S(A * 3 + f) }); }

    // --- la ardilla y su rama
    const a = en(s.par[0]); if (Math.abs(a) < 2300) {
      s.zv += -s.zt * 60 * dt; s.zv *= Math.exp(-dt * 3.2); s.zt = Math.max(-1.3, Math.min(1.3, s.zt + s.zv * dt * 6)); const z = s.zt * 0.07 + 0.008 * v;
      const T = 470 + a, rx = T + 66, ry = 420; tronco(e, 'a-tronco', T, 1075, 2.05);
      e.pinta('a-encina', { caja: [rx - 26, ry - 95, rx + 830, ry + 608], px: rx, py: ry, rot: z - 0.32, j: [[rx + 560, ry + 330, 330, z * 0.9, rx + 160, ry + 120]] });
      const ri = e.k('rie1', 0, 0.2), al = e.k('rie1', 2, 2.4), sx = rx + 330 * Math.cos(z), sy = ry + 40 + 330 * S(z); const id = ri > 0 ? 'a-ardi3' : s.sueltas > 0 || Math.abs(s.zt) > 0.25 ? 'a-ardi2' : 'a-ardi1'; cosa(e, id, sx, sy - 88 - Math.abs(S(A * 9)) * 14 * Math.max(ri * (1 - al), Math.min(1, Math.abs(s.zt) * 2)), id === 'a-ardi2' ? 235 : 190, { rot: z * 1.4, alto: 1 + 0.008 * S(A * 3) });
      for (const b of s.bell) { if (!b.s || b.vy) { b.vy += 1700 * dt; b.y += b.vy * dt; b.x += b.vx * dt; b.r += dt * 7 * (b.vx > 0 ? 1 : -1); const f = PISO - 30 + (b.q * 34); if (b.y > f) { b.y = f; b.vy *= -0.36; b.vx *= 0.7; b.s++; e.son.bellota(); if (b.s > 3) b.vy = 0; } } const w = 54, c = [[0, 0.03, 0.42, 0.62], [0.52, 0, 1, 0.55], [0.32, 0.38, 0.72, 1]][b.q]; e.pinta('a-bellotas', { caja: [b.x + a - w / 2, b.y - w / 2, b.x + a + w / 2, b.y + w / 2], px: b.x + a, py: b.y, rot: b.r, trozo: c }); }
    }
    // --- el charco y la rana
    const d = en(s.par[3]); if (Math.abs(d) < 2300) {
      cosa(e, 'a-barro', 1010 + d, PISO + 6, 760, { alto: 1 + 0.02 * S(A * 5) * Math.exp(-2 * Math.max(0, A - s.rt)) });
    }
    // --- la rama que da un latigazo: nace de un tronco a la derecha y apunta a la izquierda
    const c = en(s.par[2]); if (Math.abs(c) < 2300) {
      if (s.tira) { s.ang = mez(s.ang, (s.quiere || 0) * 0.92, 1 - Math.exp(-dt * 9)); s.av = 0; } else { s.av += -s.ang * 260 * dt; s.av *= Math.exp(-dt * 2.6); s.ang = Math.max(-0.5, s.ang + s.av * dt); }
      const T = 1560 + c, rx = T - 60, ry = 560, g = s.ang; tronco(e, 'a-tronco2', T, 1080, 2.05);
      e.pinta('a-rama', { caja: [rx + 28, ry - 330, rx - 900, ry + 170], px: rx, py: ry, rot: g * 0.75 - 0.2 + 0.01 * v, j: [[rx - 640, ry - 60, 470, g * 0.75, rx - 300, ry - 110]] });
    }
    // --- el erizo
    const b = en(s.par[1]), E = s.erizo; if (E && Math.abs(b) < 2300) {
      if (E.en === 'rueda') { const k = lim((A - E.t) / 0.7), q = su(0, 1, k), nx = mez(E.de[0], 1000, q); E.r += (nx - E.x) / 85; E.x = nx; E.y = mez(E.de[1], 1160, q); if (k >= 1) { E.en = 'puesto'; e.son.plop(); } }
      const ri = e.k('rie2', 0, 0.2); if (e.de('rie2') < 0 || A - e.de('rie2') < 0) { sombra(e, E.x + b, E.y + 8, 88, 0.7); cosa(e, 'a-erizo2', E.x + b, E.y - 74, 165, { rot: E.r }); } else { E.x = mez(E.x, 1330, 1 - Math.exp(-dt * 3)); E.y = mez(E.y, 1010, 1 - Math.exp(-dt * 3)); sombra(e, E.x + b, E.y + 8, 80, 0.7); cosa(e, 'a-erizo3', E.x + b, E.y - 82 - Math.abs(S(A * 9)) * 16 * ri, 165, { rot: 0.05 * S(A * 9) }); }
    }

    // --- el lobo
    const C = s.caida, y = PISO + 6;
    if (!C && s.lx > -600 && s.lx < 2600) { sombra(e, s.lx, y, 270, 0.6); anda(e, 'l-galopa', s.lu, s.lx, y, 1, { ciclo: 1000, pies: 0.12, onda: 0.1 }); if (azar() < dt * 14) e.nace({ x: s.lx - 220, y: y - 10, vx: -120, vy: -60, g: 120, vida: 0.7, tam: 26, crece: 1.6, tipo: 0, suma: 0, color: [0.62, 0.5, 0.34], fuerza: 0.5 }); }
    if (C) {
      const t = A - C.t, k = lim(t / 0.75), q = 1 - (1 - k) ** 2, x = C.x + C.d * (C.pose < 2 ? q : 1); let o = {}; sombra(e, x, y, 200, 0.65);
      if (C.pose === 0) o = { rot: 0.1 * S(t * 16), x: 0 }; else if (C.pose === 1) o = { alto: 1 + 0.1 * Math.exp(-6 * t) * S(t * 26), rot: 0.02 * S(t * 5) };
      else if (C.pose === 2) o = { y: -Math.abs(S(t * 8)) * 70, rot: 0.07 * S(t * 8) }; else if (C.pose === 3) o = { rot: -0.22 * Math.exp(-2.2 * t) + 0.06 * S(t * 5) };
      else if (C.pose === 4) o = { alto: 1 + 0.12 * Math.exp(-5 * t) * S(t * 22) }; else { const z = 1 - e.k('seco', 0, 0.3); o = { x: 14 * S(A * 41) * z, rot: 0.05 * S(A * 37) * z }; if (z > 0.3 && azar() < dt * 50) e.nace({ x: x + azar() * 200 - 100, y: y - 160, vx: azar() * 900 - 450, vy: -100 - azar() * 420, g: 1100, vida: 0.9, tam: 12 + azar() * 20, tipo: 0, suma: 0, color: BARRO }); }
      postura(e, 'l-cae', C.pose, x, y, TUMBO * (C.pose === 5 ? 1.12 : 1), o);
      if (C.pose === 1 || C.pose === 3) for (let i = 0; i < 3; i++) { const w = A * 3 + i * 2.1; if (azar() < dt * 9) e.nace({ x: x + (C.pose === 1 ? 60 : 10) + Math.cos(w) * 90, y: y - 440 + S(w) * 22, vida: 0.5, tam: 30, tipo: 1, color: [1, 0.9, 0.4] }); }
    }
    if (Math.abs(d) < 2300) { // la rana salta por delante
      const i = s.rana, k = lim((A - s.rt) / 0.6), p = RANA[Math.max(0, i - 1)], q = RANA[i], vu = i > 0 && k < 1, x = d + (vu ? mez(p[0], q[0], k) : q[0]), yy = (vu ? mez(p[1], q[1], k) : q[1]) - (vu ? 210 * S(k * Math.PI) : 0), ri = e.k('rie4', 0.6, 0.8);
      if (i === 3 && k >= 1) { if (ri > 0) { sombra(e, 1450 + d, 1058, 85, 0.6); cosa(e, 'a-rana3', 1450 + d, 960 - Math.abs(S(A * 9)) * 16, 180); } } else { sombra(e, x, (vu ? mez(p[1], q[1], k) : q[1]) + 6, 85, 0.6); cosa(e, vu ? 'a-rana2' : 'a-rana1', x, yy - 72, vu ? 260 : 185, { alto: vu ? 1 : 1 + 0.02 * S(A * 6) }); }
    }
    for (const P of [1900, ...s.par]) for (const [id, X] of MATAS) { const w = medida(e, id)[2] * 1.15, x = 1000 + (P + X - s.x - 1000) * 1.3; if (x > -w && x < 2000 + w) { const h = w * medida(e, id)[3] / medida(e, id)[2]; cosa(e, id, x, 1500 - h / 2, w, { bri: -0.12, j: [[x, 1500 - h, w * 0.5, 0.03 * v, x, 1500]] }); } }
    if (azar() < dt * 1.2) e.nace({ x: azar() * 2000, y: -20, vx: -14 - (s.v || 0) * 0.5, vy: 46, vida: 14, tam: 24, tipo: 2, suma: 0, color: [0.45, 0.6, 0.18], onda: 1 + azar() * 6 });
    if (azar() < dt * 3) e.nace({ x: azar() * 2000, y: 200 + azar() * 700, vx: 5, vy: 9, vida: 5, tam: 11, tipo: 0, color: [0.8, 0.75, 0.35], fuerza: 0.6, onda: 1 + azar() * 6 });
    e.velo = { osc: 0.1, rayo: [1100, -100, -0.6, 0.4], rayoc: [1, 0.95, 0.62, 0.13] };
  },
};
const RANA = [[1500, 1050], [1350, 1080], [1190, 1110], [1010, 1170]];
/** Un tronco que llega hasta arriba: la base en (x, y). */
function tronco(e, id, x, y, k) { const [, , w, h] = medida(e, id); sombra(e, x, y - 20, w * k * 0.42, 0.7); e.pinta(id, { caja: [x - w * k / 2, y - h * k * 1.02, x + w * k / 2, y] }); }

// ---------------------------------------------------------------- 8. El puente viejo
const MALAS = new Set([1, 3, 4, 8, 11, 12]), PARA = 6, TAM = 0.6; // las tablas rotas; en la 6 brillan dos ojos
const BUHO = { x: 1508, y: 446, w: 190 };
const SENDA = crearCamino([[1700, 852, 0.55], [1850, 838, 0.53], [2010, 800, 0.47], [2110, 735, 0.36], [2150, 668, 0.27], [2085, 612, 0.19], [1985, 570, 0.13], [1945, 520, 0.09], [1950, 490, 0.07]]);
export const puente = {
  ancho: 2370, imgs: ['n-fondo', 'n-buhoA', 'n-vuela1', 'n-vuela2', 'n-tabla', 'n-tablaR', 'n-tablaP', 'c-puente', 'c-lejos', 'c-espalda', 'c-anda'],
  camara: [1200, 640, 1],
  prepara(e) {
    e.est = { u: -2.4, i: -1, p: crearPuente(e), reloj: () => e.A, modo: 'anda', paso: 0, y: 0, vy: 0, ojos: 0, senda: 0 }; e.son.cama('arroyo', 0.05); e.son.cama('viento', 0.05, 2);
    e.sor = [luciernagas(e, 300, 640, 170), hojarasca(e, 250, 150, 200, [0.2, 0.35, 0.3]), hojarasca(e, 1700, 180, 180, [0.2, 0.35, 0.3]), tilin(e, 985, 170, 90, [1047, 1319, 1568, 2093]), luciernagas(e, 2210, 700, 150), petalos(e, 1200, 1180, 150, [0.7, 0.88, 1], 10)];
  },
  async guion(e) {
    const s = e.est, { p } = s, sitio = () => dondeC(s);
    e.camara(1180, 600, 1.06, 6); await e.di(66); const sigue = () => { const [x, y] = sitio(); return [x + 90, y - 190, 1.7]; };
    s.meta = -0.6; e.sigue = sigue; const f = e.di(67); await e.hasta(() => s.u >= s.meta - 0.01); await f;
    // tabla a tabla
    let dicho = e.di(68); s.toco = e.A; s.i = -1; const sana = (i) => i < 0 || !MALAS.has(i), sig = () => { let i = s.i + 1; while (!sana(i)) i++; return i; };
    const pasa = (i) => { if (s.salto || i > PARA) return; s.salto = { de: s.u, a: i + 0.5, t: e.A }; s.toco = e.A; s.i = i; if (i === 2) dicho = dicho.then(() => e.di(69)); };
    e.al.baja = (x, y) => {
      let m = null; for (let i = 0; i <= PARA; i++) { const [a, b] = p.sitio(i + 0.5), d = Math.hypot(a - x, (b - y) * 0.55); if (d < 95 && (!m || d < m[1])) m = [i, d]; } if (!m) return; const [i] = m; if (i <= s.i) return true; s.toco = e.A;
      if (MALAS.has(i)) { if (!p.rotas.has(i)) { p.rompe(i); e.son.parte(); e.tiembla(0.4); setTimeout(() => e.son.plop(), 900); } return true; }
      pasa(Math.min(i, s.i + 3) === i ? i : sig()); return true;
    };
    await e.hasta(() => { const [a, b] = p.sitio(sig() + 0.5); e.mano = !s.salto && s.i < PARA && e.A - s.toco > 1.6 ? [a, b] : null; if (!s.salto && s.i < PARA && e.A - s.toco > 9) pasa(sig()); return s.i >= PARA && !s.salto; });
    e.al = {}; e.mano = null; await dicho;
    // dos ojos
    e.marca('ojos'); e.son.golpe(); e.son.cama('arroyo', 0.012); e.camara(1300, 560, 1.32, 2.2); await e.di(70); let toca = false; s.toco = e.A;
    e.al.baja = (x, y) => { if (Math.hypot(x - BUHO.x, y - BUHO.y) < 210) return (toca = true); };
    await e.hasta(() => { e.mano = e.A - s.toco > 0.9 ? [BUHO.x, BUHO.y + 60] : null; const l = Math.floor(e.A / 1.05); if (l !== s.late) { s.late = l; e.son.latido(); } return toca || e.A - s.toco > 10; });
    e.al = {}; e.mano = null; e.marca('buho'); e.son.ulula(); await e.espera(1); e.marca('vuela'); e.son.aleteo(); e.son.cama('arroyo', 0.05); await e.di(71);
    // el puente se rompe: ¡corre!
    e.sigue = sigue; await e.espera(0.4); s.modo = 'corre'; s.cae = -0.5; s.toco = e.A; p.rompe(0); e.son.parte(); e.tiembla(1.2); const corre = e.di(72); let baja = null;
    e.al = { baja: (x) => { baja = x; return true; }, mueve: (x) => { baja = x; }, sube: () => { baja = null; } };
    await e.hasta(() => {
      if (e.dedo && baja !== null) baja = e.mundo(e.dedo)[0]; const [x, y] = sitio(); s.va = baja !== null && baja > x + 25; if (s.va) s.toco = e.A; if (e.A - s.toco > 5) s.va = true; // si no toca, corre sola
      e.mano = !s.va && e.A - s.toco > 0.7 ? [x + 60, y - 60, x + 330, y - 60] : null;
      return s.u >= TABLAS - 0.6;
    });
    e.al = {}; e.mano = null; s.modo = 'salta'; s.st = e.A; e.son.brinca(); for (let i = 0; i < TABLAS; i++) if (i < s.cae + 1) p.rompe(i); await e.espera(0.35); p.suelto = true; e.son.cruje(); await e.espera(0.35); e.son.golpe(); e.tiembla(0.7);
    e.camara(1500, 760, 1.25, 1.2); await e.hasta(() => p.golpeo || e.A - s.st > 2.6); e.son.golpe(); e.son.parte(); e.tiembla(1.3); e.chispas(1640, 1010, 26, { tipo: 0, suma: 0, color: [0.55, 0.55, 0.6], v: 420, g: 700 });
    await corre; e.camara(1720, 700, 1.75, 1.4); await e.di(73);
    // y al fondo, la casita
    s.modo = 'senda'; e.camara(1960, 610, 1.5, 5); await e.hasta(() => s.senda >= SENDA.total); e.son.brillo(); await e.espera(0.8);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, { p } = s, v = S(A * 0.9) + 0.5 * S(A * 2.1), oj = e.k('ojos', 0, 1.2) * (1 - e.k('buho', 0, 0.8));
    e.pinta('n-fondo', { caja: [0, 0, 2370, 1333], j: [[250, 120, 180, 0.014 * v, 300, 260], [700, 150, 150, 0.018 * S(A * 1.1), 620, 300], [1330, 120, 150, 0.018 * S(A * 1.2 + 1), 1480, 260], [1750, 110, 160, 0.016 * v, 1900, 200], [1130, 1000, 120, 0, 0, 0, 0, 5 * S(A * 3)], [90, 1120, 150, 0.022 * S(A * 1.3), 90, 1333]] });
    // el búho en su rama
    const vu = e.de('vuela'), ve = e.k('buho', 0, 0.5); if (vu < 0) cosa(e, 'n-buhoA', BUHO.x, BUHO.y, BUHO.w, { al: ve, bri: -0.12 + 0.12 * ve, alto: 1 + 0.02 * S(A * 3) + 0.06 * Math.exp(-3 * Math.max(0, e.de('buho'))) * S(A * 20) * (ve > 0 ? 1 : 0) });
    else if (vu < 3.4) { const k = vu / 3.4, f = Math.floor(vu * 7) % 2; cosa(e, f ? 'n-vuela1' : 'n-vuela2', BUHO.x + 60 - 900 * k, BUHO.y - 90 - 130 * S(k * 3.1), 250 * (1 + 0.5 * S(k * 3)), { rot: 0.12 * S(vu * 14) }); }
    // el puente
    const u0 = s.u; if (s.salto) { const k = lim((A - s.salto.t) / 0.62); s.u = mez(s.salto.de, s.salto.a, su(0, 1, k)); s.y = -70 * S(k * Math.PI) * Math.min(1, (s.salto.a - s.salto.de) / 1.4); if (k >= 1) { s.salto = null; s.y = 0; p.pisa(s.u - 0.5, 4); e.son.cruje(); } }
    else if (s.modo === 'anda' && s.u < (s.meta ?? -9)) { s.u += dt * 1.5; pisa(e, 'q', s.u * 5.2); }
    if (s.modo === 'corre') {
      const i = Math.floor(s.u), hueco = (k) => k >= 0 && k < TABLAS && (p.rotas.has(k) || MALAS.has(k));
      if (s.brinco) { const k = lim((A - s.brinco.t) / s.brinco.d); s.u = mez(s.brinco.de, s.brinco.a, k); s.y = -130 * S(k * Math.PI); if (k >= 1) { s.brinco = null; s.y = 0; p.pisa(s.u - 0.5, 8); e.son.cruje(); e.tiembla(0.3); } }
      else if (s.va) { if (hueco(i + 1) && s.u - i > 0.45) { let j = i + 1; while (hueco(j)) j++; s.brinco = { t: A, de: s.u, a: j + 0.35, d: 0.42 + 0.12 * (j - i - 1) }; e.son.brinca(); for (let k = i + 1; k < j; k++) p.rompe(k); } else { s.u += dt * 2.6; pisa(e, 'q', s.u * 6); if (Math.floor(s.u) !== i) p.pisa(s.u, 5); } }
      const tope = s.u - (s.va ? 1.5 : 1.15); if (s.cae < tope) { s.cae = Math.min(tope, s.cae + dt * Math.max(2.4, (tope - s.cae) * 2)); const k = Math.floor(s.cae); if (!p.rotas.has(k)) { p.rompe(k); e.son.parte(); e.tiembla(0.45); } }
    }
    const [x, y, k] = dondeC(s), sobre = s.u > -0.1 && s.u < TABLAS && s.modo !== 'salta' && s.modo !== 'senda'; p.peso = sobre && s.y > -8 ? { i: s.u } : null; p.mueve(dt);
    p.baranda(1); p.suelo(MALAS); p.cae();
    // ella
    if (s.modo === 'senda') { s.senda = Math.min(SENDA.total, s.senda + dt * 430); const q = s.senda / SENDA.total, id = q < 0.52 ? 'c-lejos' : 'c-espalda', [cx, cy, ck] = SENDA.donde(s.senda); sombra(e, cx, cy, 90 * ck / 0.55, 0.6); pisa(e, 'q', s.senda / 62); anda(e, id, s.senda * ck, cx, cy, ck * 1.02, { ciclo: 300, espejo: q > 0.66, al: 1 - su(0.94, 1, q) }); } else {
      const mv = Math.abs(s.u - u0) > 1e-4, esc = TAM * k / 0.9; let id = 'c-puente', f = 0, o = {}; const [, y0] = s.y < -8 ? dondeC({ ...s, y: 0 }) : [0, y];
      if (s.modo === 'salta') { const t = A - s.st; f = t < 0.62 ? 5 : e.de('buho') > 0 ? 2 : 0; o = { rot: t < 0.62 ? -0.08 : 0 }; }
      else if (s.modo === 'corre') f = s.brinco ? 5 : s.va ? 3 + Math.floor(s.u * 2.2) % 2 : 2; else if (s.salto) f = 1; else if (oj > 0.3) f = 2;
      if (s.modo !== 'salta' || A - s.st > 0.62) sombra(e, x, y0 + 2, 70, sobre || s.u < 0 || s.modo === 'salta' ? 0.55 : 0.3);
      if (s.modo === 'anda' && !s.salto && mv && s.u < 0) anda(e, 'c-anda', (s.u + 3) * 90, x, y, esc * 0.92, { ciclo: 330 }); else postura(e, id, f, x, y, esc, { alto: 1 + 0.006 * S(A * 2), j: [[x - 110, y - 210, 110, 0.05 * S(A * 3) + (f === 2 ? 0.06 * S(A * 17) : 0), x - 30, y - 330], [x + 10, y - 470, 110, 0.02 * S(A * 1.3), x, y - 380]], ...o, rot: (o.rot || 0) + (f === 2 ? 0.025 * S(A * 9) : 0) });
    }
    p.baranda(0);
    if (azar() < dt * 2.4) e.nace({ x: 200 + azar() * 2000, y: 400 + azar() * 600, vx: 6, vy: -8, vida: 4, tam: 16, tipo: 0, color: [0.9, 0.95, 0.4], fuerza: 0.7 * (1 - oj), onda: 1 + azar() * 6 });
    if (azar() < dt * 2) e.nace({ x: 900 + azar() * 700, y: 700 + azar() * 300, vx: 16, vy: -6, vida: 6, tam: 120, crece: 1, tipo: 0, suma: 0, color: [0.6, 0.7, 0.85], fuerza: 0.1, onda: 1 + azar() * 6 });
    const ab = 1 - lim(S(A * 1.9) * 12 - 11);
    e.velo = { osc: 0.2 + 0.65 * oj, niebla: 0.25 + 0.4 * oj, ojos: [BUHO.x - 5, BUHO.y - 72, 9, oj * ab], luces: [[985, 175, 420, 0.1, [0.6, 0.75, 1]], [1950, 470, 120, 0.22, [1, 0.7, 0.3]]] };
  },
};
/** Dónde está ella: en tierra a la izquierda (u < 0), sobre las tablas o en tierra a la derecha. */
function dondeC(s) {
  if (s.modo === 'senda') return SENDA.donde(s.senda); const { u, p } = s, y = s.y || 0;
  if (s.modo === 'salta') { const t = lim((s.reloj() - s.st) / 0.62), a = s.desde || (s.desde = p.sitio(TABLAS - 0.61)), [bx, by, bk] = [1700, 852, 0.914]; return [mez(a[0], bx, t), mez(a[1], by, t) - 150 * S(t * Math.PI), bk]; }
  if (u < 0) { const [x, yy, k] = lejos(468 + u * 118, 868, 0.5); return [x, yy, k]; }
  const [x, yy, k] = p.sitio(Math.min(TABLAS - 0.01, u)); return [x, yy + y - 3, k];
}

// ---------------------------------------------------------------- 11. Que no te vea
// Cada escondite: su dibujo (ella ya escondida, sacada de la misma lámina), por dónde sale y dónde se señala
const ESCONDE = [{ id: 'h-baul', p: [500, 985, 0.62], c: [196, 760] }, { id: 'h-mesa', p: [930, 1075, 0.7], c: [930, 960] }, { id: 'h-reloj', p: [1655, 925, 0.6], c: [1604, 720] }, { id: 'h-cortina', p: [1840, 925, 0.6], c: [1812, 750] }];
const VAS = [null, [[500, 985, 0.62], [640, 1085, 0.7], [930, 1100, 0.72]], [[1010, 1100, 0.72], [1260, 1040, 0.68], [1500, 965, 0.63], [1640, 930, 0.6]], [[1655, 930, 0.6], [1740, 945, 0.61], [1810, 930, 0.6]]].map((c) => c && crearCamino(c));
const PUERTA_L = [2030, 1030, 0.68], LY = 1205, LK = 1.02;
export const escondite = {
  ancho: 2370, imgs: ['h-fondo', 'h-baul', 'h-mesa', 'h-reloj', 'h-cortina', 'c-puntas', 'c-pluma', 'l-acecha', 'l-busca', 'q-pluma1', 'q-pluma2', 'q-eh', 'q-oh'],
  camara: [820, 700, 1.1],
  prepara(e) {
    e.est = { en: -1, u: 0, x: 620, y: 1085, k: 0.72, pose: 2, lx: 1300, lp: 'fuera', lt: 0, lu: 0, lm: -1, plumas: [], plazo: 0 }; e.son.cama('viento', 0.03, 2);
    e.sor = [fogata(e, 540, 830, 110), tilin(e, 1510, 450, 130, [988, 784, 659]), tilin(e, 790, 380, 80), tilin(e, 90, 420, 130, [784, 988]), hojarasca(e, 380, 330, 100, [0.4, 0.5, 0.35]), [1190, 480, 170, () => { e.son.brillo(); e.chispas(1190, 440, 9, { v: 160, color: [0.7, 0.85, 1] }); }]];
  },
  async guion(e) {
    const s = e.est, pone = (p) => { s.lp = p; s.lt = e.A; }, ve = () => e.vista()[2], lejosDe = () => { const d = ve() < 1250 ? 500 : 9999; return (s.en >= 0 ? s.en : (s.leg || 1) - 1) < 1 ? Math.min(1830, s.x + d) : Math.max(520, s.x - d); }; // y siempre por el lado al que ella no va // en vertical se ve poco a lo ancho: ronda más cerca, para que siempre se vea si mira
    // salta por encima de ella y se estrella
    e.marca('salta'); e.son.grunye(1.2); e.son.aire(1); const uno = e.di(74); await e.espera(0.85); e.marca('pumba'); e.son.golpe(); e.son.parte(); e.tiembla(1.6); s.lp = 'suelo'; s.lx = 1450; for (let i = 0; i < 22; i++) e.nace({ x: 1450 + azar() * 300 - 150, y: 1080, vx: azar() * 500 - 250, vy: -240 - azar() * 420, g: 260, vida: 3, tam: 26, tipo: 2, suma: 0, color: [0.92, 0.92, 0.95], onda: 1 + azar() * 6 }); await uno;
    const dos = e.di(75); s.pose = -1; s.corre = { t: e.A, de: [620, 1085, 0.72], a: ESCONDE[0].p }; e.camara(560, 800, 1.35, 1.4); await e.hasta(() => e.A - s.corre.t > 1.1); s.corre = null; s.en = 0; e.son.plop(); await dos;
    pone('anda'); s.meta = 1500; e.sigue = () => { const [x, y] = s.en >= 0 ? ESCONDE[s.en].c : [s.x, s.y - 200], m = ve() < 1250 ? Math.sign(s.lx - x) * Math.min(420, Math.abs(s.lx - x) * 0.8) : x < 1200 ? 330 : -260; return [x + m * 0.62, mez(y, 800, 0.6), 1.14]; };
    await e.di(76); let habla = e.di(77), huele = false; const HUELE = () => { if (huele) return; huele = true; habla = habla.then(() => e.di(78)); };
    const lobo = () => { // su ronda: se aleja, escucha, mira y vuelta a empezar
      const t = e.A - s.lt, d = Math.sign(s.meta - s.lx) || 1;
      if (s.lp === 'anda') { const v = Math.min(Math.abs(s.meta - s.lx), 150 * e.dt); s.lm = d; if (Math.abs(s.meta - s.lx) > 8) { s.lx += d * v; s.lu += v; pisa(e, 'q', s.lu / 62); } else if (t > 1.2 && s.husmea !== s.lt) { s.husmea = s.lt; e.son.huele(); } if (t > 3.4 && Math.abs(s.meta - s.lx) < 260) { pone('oye'); e.son.cruje(); } else if (t > 6) { pone('oye'); } }
      else if (s.lp === 'oye' && t > 1) { pone('mira'); e.son.grunye(0.5); s.avisa = ['q-eh', e.A]; } else if (s.lp === 'mira' && t > 2.1) { pone('anda'); s.meta = lejosDe() + (azar() * 240 - 120); s.lx += 0; }
      else if (s.lp === 'huele') { const x = s.x + (s.x < 1200 ? 330 : -330), q = Math.sign(x - s.lx); if (Math.abs(x - s.lx) > 12) { { const v = Math.min(Math.abs(x - s.lx), 420 * e.dt); s.lx += q * v; s.lu += v; } // sin pasarse: a tirones, iba y volvía y no llegaba nunca
        s.lm = q; s.lt = e.A; } else { s.lm = s.x > s.lx ? 1 : -1; const l = Math.floor(e.A / 0.8); if (l !== s.late) { s.late = l; e.son.latido(); } if (t > 0.3 && t < 0.4) e.son.huele(); if (t > 0.6) HUELE(); if (t > 3.2) { pone('anda'); s.meta = lejosDe(); } } }
    };
    for (let i = 1; i < 4; i++) {
      // Cualquier toque la hace andar hacia el escondite siguiente: con el dedo puesto anda, y al levantarlo se para. Si el lobo la ve moverse, vuelve corriendo al escondite de antes y él va a olisquearlo.
      const via = VAS[i]; let dedo = false, hasta = 0, solo = false, vistas = 0; const ini = e.A; s.toco = e.A; s.u = s.ub = 0; s.leg = i;
      e.al = {
        baja: () => { if (s.corre) return true; if (s.lp === 'huele') { s.tiembla = e.A; e.son.toc(); return true; } dedo = true; hasta = e.A + (s.lp === 'anda' ? 1 : 0.4); if (s.en >= 0) { s.en = -1; e.son.coge(); } return true; }, // el reloj de la ayuda no vuelve a cero por tocar: solo si de verdad avanza
        sube: () => { dedo = false; if (s.lp !== 'anda') hasta = 0; },
      };
      await e.hasta(() => {
        if (s.corre) { if (e.A - s.corre.t < s.corre.d) return false; s.corre = null; s.u = s.ub = 0; s.en = i - 1; [s.x, s.y] = ESCONDE[s.en].p; s.escondida = e.A; e.son.plop(); }
        if (e.dedo && !dedo && s.lp === 'anda' && e.A - s.lt > 0.3 && e.A - ini > 0.7) e.al.baja(); // el dedo ya estaba puesto: también cuenta
        lobo(); const mira = s.lp === 'mira', peligro = mira || s.lp === 'oye'; if (s.u - s.ub > 90) { s.ub = s.u; s.toco = e.A; } if (!solo && !dedo && e.A - s.toco > 11 && !peligro && s.lp !== 'huele' && !e.habla('Narradora')) { solo = true; if (s.en >= 0) { s.en = -1; e.son.coge(); } }
        if (solo && peligro) { solo = false; s.toco = e.A - 9.5; }
        const anda1 = (dedo || solo || e.A < hasta) && s.lp !== 'huele' && s.en < 0; if (anda1) s.u = Math.min(via.total, s.u + 205 * e.dt);
        if (anda1 && mira && e.A - s.lt > 0.6 && s.u < via.total) { // ¡la ha visto!
          s.avisa = ['q-oh', e.A]; e.son.golpe(); e.son.grunye(1); hasta = 0; dedo = solo = false; pone('huele');
          if (++vistas < 3) { const [x, y, k] = via.donde(s.u), a = ESCONDE[i - 1].p; s.corre = { t: e.A, d: Math.max(0.35, Math.hypot(x - a[0], y - a[1]) / 620), de: [x, y, k], a }; [s.x, s.y] = a; }
        }
        s.mueve = anda1; if (s.en < 0 && !s.corre) [s.x, s.y, s.k] = via.donde(s.u); const c = ESCONDE[i].c, desde = s.en >= 0 ? ESCONDE[s.en].c : [s.x, s.y - 160]; e.mano = !anda1 && s.lp === 'anda' && e.A - s.toco > 1.6 && !e.habla('Narradora') ? [...desde, ...c] : null;
        return s.u >= via.total;
      });
      e.al = {}; e.mano = null; s.mueve = false; s.en = i; [s.x, s.y] = ESCONDE[i].p; s.escondida = e.A; e.son.plop(); e.son.brillo(); e.chispas(...ESCONDE[i].c, 10, { v: 220 }); if (s.lp === 'huele') pone('anda');
      if (i === 2) HUELE(); if (s.lp === 'anda') s.meta = lejosDe();
    }
    HUELE(); await habla; // ya casi: una pluma
    let ronda = true; const vigila = e.hasta(() => { if (ronda) { if (s.lp !== 'anda') pone('anda'); s.meta = 520; lobo(); } return !ronda; });
    e.sigue = null; e.camara(1960, 760, 1.5, 2); s.en = -1; s.corre = { t: e.A, de: [1830, 935, 0.6], a: PUERTA_L }; const pl = e.di(79); await e.hasta(() => e.A - s.corre.t > 1.1); s.corre = null; [s.x, s.y, s.k] = PUERTA_L; s.pose = 0; s.boca = true;
    const cara = [2042, 1030 - 0.68 * 455]; s.sopla = 0; s.toco = e.A; const nace = () => s.plumas.push({ id: `q-pluma${1 + s.plumas.length % 2}`, x: cara[0] - 60 + azar() * 160, y: 330, vx: 0, vy: 0, r: azar() * 6, t: e.A }); nace(); e.marca('plumas'); let ant = null;
    const toca = (x, y) => { const vx = ant ? x - ant[0] : 0; ant = [x, y]; for (const q of s.plumas) if (!q.ida && q !== s.ultima && Math.hypot(q.x - x, q.y - y) < 150) { q.vx = (vx || (q.x - x)) > 0 ? 420 : -420; q.vy = -420; q.toques = (q.toques || 0) + 1; if (q.toques >= 2) q.ida = true; s.sopla++; s.toco = e.A; e.son.aire(0.6); return true; } };
    e.al = { baja: (x, y) => { ant = null; return toca(x, y); }, mueve: toca };
    await e.hasta(() => {
      const viva = s.plumas.find((q) => !q.ida); if (!viva) { if (s.plumas.length < 3) nace(); else return true; } const q = s.plumas.find((z) => !z.ida); if (s.plumas.length === 3 && q) s.ultima = q;
      e.mano = q && q !== s.ultima && e.A - s.toco > 1.8 && !e.habla('Narradora') ? [q.x - 70, q.y, q.x + 150, q.y - 60] : null; if (q && q !== s.ultima && e.A - s.toco > 7) toca(q.x - 10, q.y);
      return s.ultima && s.ultima.y >= cara[1] - 14;
    });
    e.al = {}; e.mano = null; await pl; s.pose = 1; s.picor = e.A; await e.espera(0.5); const achis = e.di(80); await e.espera(0.9); s.pose = 2; e.son.achis(); e.tiembla(0.8); e.chispas(cara[0] + 40, cara[1] + 30, 16, { tipo: 0, suma: 0, color: [0.85, 0.9, 1], v: 380, tam: 14 }); s.ultima.ida = true; s.ultima.vx = 600; s.ultima.vy = -200; await achis; s.pose = 3; await e.espera(0.4);
    ronda = false; await vigila; s.lm = 1; pone('mira'); e.son.golpe(); s.lx = 1180; e.camara(1480, 720, 1.2, 0.8); await e.espera(0.7); pone('senala'); await e.di(81); pone('ataca'); e.camara(1900, 800, 1.5, 0.9); e.son.grunye(1.3); await e.espera(0.85); e.tiembla(1.2);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, f = 0.8 + 0.2 * S(A * 11) * S(A * 7.3), pn = S(A * 3.1), ruge = e.boca('Lobo');
    e.pinta('h-fondo', { caja: [0, 0, 2370, 1333], j: [[1510, 660, 85, 0.1 * pn, 1510, 560], [1030, 520, 130, 0.01 * S(A), 1010, 280], [1360, 520, 130, -0.01 * S(A * 1.1), 1370, 280], [795, 370, 90, 0.025 * S(A * 0.9), 795, 190], [545, 850, 70, 0.04 * S(A * 6), 545, 900, 0, 0, 1 + 0.04 * S(A * 9)]] });
    if (Math.sign(pn) !== s.tic) { s.tic = Math.sign(pn); if (e.de('pumba') > 0) e.son.tictac(0.7); }
    // ella: escondida en su sitio o de puntillas
    const oculta = (i) => { const t = A - (s.escondida || 0), b = i === s.en ? 1 : 0; const miedo = (['mira', 'huele'].includes(s.lp) || A - (s.tiembla ?? -9) < 0.4) && b ? 1 : 0; e.pinta(ESCONDE[i].id, { al: b, rot: 0.006 * miedo * S(A * 38), alto: 1 + 0.012 * S(A * 2.3), px: ESCONDE[i].c[0], py: ESCONDE[i].c[1] + 200, bri: 0.04 * Math.exp(-3 * t) }); };
    if (s.en >= 0) oculta(s.en);
    const nina = () => {
      if (s.en >= 0) return; let { x, y, k } = s;
      if (s.corre) { const q = lim((A - s.corre.t) / (s.corre.d || 1.1)), [a, b, c] = s.corre.de, [a2, b2, c2] = s.corre.a; x = mez(a, a2, q); y = mez(b, b2, q); k = mez(c, c2, q); sombra(e, x, y, 105 * k, 0.6); s.pu = (s.pu || 0) + (s.corre.d ? 560 : 300) * dt; pisa(e, 'n', s.pu / 45); return anda(e, 'c-puntas', s.pu, x, y, k * 1.12, { ciclo: 300, espejo: a2 < a }); }
      sombra(e, x, y, 105 * k, 0.6);
      if (s.pose >= 0) { const ag = s.pose === 2 && e.de('salta') < 1.4 && !s.boca ? 0.72 : 1, es = s.pose === 2 && s.boca ? Math.exp(-4 * Math.max(0, A - (s.picor || 0) - 1.4)) : 0; return postura(e, 'c-pluma', s.pose, x, y, k * 1.02, { cols: 4, filas: 1, alto: ag * (1 + 0.006 * S(A * 2.2) + (s.pose === 1 ? 0.03 * lim((A - s.picor) / 1.2) : 0)), rot: 0.12 * es + (s.pose === 3 ? 0.008 * S(A * 23) : 0) }); }
      s.pu = (s.pu || 0) + (s.mueve ? 205 * k * dt : 0); if (s.mueve) pisa(e, 'n', s.pu / 45); const que = s.lp === 'huele' && !s.mueve; if (que) return postura(e, 'c-pluma', 3, x, y, k * 0.98, { cols: 4, filas: 1, rot: 0.01 * S(A * 25) });
      anda(e, 'c-puntas', s.pu, x, y, k * 1.1, { ciclo: 300, rot: s.mueve ? 0 : 0.008 * S(A * 2) });
    };
    nina();
    // el lobo
    const lob = (x, y, k, m, o = {}) => { sombra(e, x, y, 240 * k, 0.7); return { x, y, k, espejo: m < 0, ...o }; }, t = A - s.lt;
    if (s.lp === 'fuera') { const q = lim(e.de('salta') / 0.85); if (e.de('salta') >= 0) { const x = mez(-420, 1450, q), y = mez(980, 1130, q) - 330 * S(q * Math.PI); sombra(e, x, 1180, 230, 0.5); postura(e, 'l-busca', 2, x, y, 1.25, { rot: 0.35 + 0.7 * q, bri: -0.16 }); } }
    else if (s.lp === 'suelo') { const q = e.de('pumba'); postura(e, 'l-busca', 1, 1450, LY + 20, LK, { alto: 0.72 + 0.08 * S(q * 20) * Math.exp(-4 * q), rot: 0.06 * S(q * 9) * Math.exp(-2 * q) }); sombra(e, 1450, LY, 260, 0.6); }
    else {
      const a = ['anda', 'huele'].includes(s.lp), d = s.lp === 'huele' ? s.x + (s.x < 1200 ? 330 : -330) : s.meta, mv = a && Math.abs(d - s.lx) > 12, haciaElla = s.x > s.lx ? 1 : -1; let y = LY, k = LK, x = s.lx;
      if (s.lp === 'ataca') { const q = lim(t / 0.85); x = mez(s.lx, 1880, q); y = mez(LY, LY + 60, q); k = LK * (1 + 0.35 * q); s.lu += 700 * dt; }
      const o = lob(x, y, k, s.lp === 'mira' || s.lp === 'oye' ? haciaElla : s.lm);
      if (mv || s.lp === 'ataca') anda(e, 'l-acecha', s.lu, x, y, k * 1.08, { ciclo: 330, espejo: o.espejo, bri: s.lp === 'ataca' ? -0.05 : 0 });
      else { const p = s.lp === 'oye' ? 4 : s.lp === 'mira' ? 3 : s.lp === 'senala' ? 5 : s.lp === 'huele' ? 1 : Math.floor(t * 0.6) % 2, es = p === 3 || p === 4 ? !o.espejo : o.espejo, h = 640; postura(e, 'l-busca', p, x, y, k, { espejo: es, alto: 1 + 0.012 * S(A * 2.2) + (p === 0 || p === 1 ? 0.008 * S(A * 15) : 0), j: [[x, y - h * 0.86, 150, 0.03 * S(A * 1.3) + 0.05 * ruge * S(A * 9), x, y - h * 0.62]] }); }
    }
    // lo que piensa: ¿? cuando mira y no la ve, ¡! cuando la ha visto
    if (s.avisa) { const q = A - s.avisa[1], oh = s.avisa[0] === 'q-oh', d = oh ? 1.5 : 1.9; if (q < d && !['fuera', 'suelo'].includes(s.lp)) { const h = su(0, 0.18, q) * (1 + 0.25 * Math.exp(-6 * q)); cosa(e, s.avisa[0], s.lx + 40, LY - 730 - (oh ? 10 * Math.abs(S(q * 14)) : 0), 105, { esc: h, al: 1 - su(d - 0.25, d, q), rot: oh ? 0 : 0.14 * S(q * 5) }); } }
    // las plumas
    for (const q of s.plumas) { if (q.ida && A - q.t > 14) continue; const u = q === s.ultima, tx = 2042 + 60 * S(A * 1.4) * (u ? lim((640 - q.y) / 200) : 1); q.vx = mez(q.vx, (tx - q.x) * (q.ida ? 0 : 1.1), dt * 1.6); q.vy = mez(q.vy, q.ida ? 60 : 88, dt * 1.7); if (q.ida) q.vx += (q.vx > 0 ? 1 : -1) * 260 * dt; q.x += q.vx * dt; q.y = Math.min(u ? 712 : 900, q.y + q.vy * dt); cosa(e, q.id, q.x, q.y, u ? 60 : 74, { rot: q.r + 0.7 * S(A * 1.7 + q.r) }); if (!u && !q.ida && q.y > 690) { q.vy = -300; e.son.aire(0.3); } }
    if (azar() < dt * 4) e.nace({ x: 500 + azar() * 90, y: 850, vx: 6, vy: -70, vida: 1.4, tam: 12, tipo: 0, color: [1, 0.55, 0.15], onda: 1 + azar() * 6 });
    const al = s.lp === 'mira' || s.lp === 'huele' ? 1 : s.lp === 'oye' ? 0.5 : 0; s.al = mez(s.al || 0, al, 0.06);
    e.velo = { osc: 0.24 + 0.3 * s.al, fin: s.lp === 'ataca' ? su(0.55, 0.85, t) : 0, luces: [[545, 850, 420, 0.2 * f, [1, 0.5, 0.18]], [1190, 480, 420, 0.1, [0.5, 0.7, 1]]] };
  },
};

// ---------------------------------------------------------------- 13. Dentro de la barriga
const TRASTOS = [['q-trompeta', 1130, 1130, 250, (e) => e.son.trompeta()], ['q-reloj', 860, 1150, 165, (e) => e.son.despierta()], ['q-pecera', 1010, 905, 190, (e) => { e.son.plop(); setTimeout(() => e.son.plop(), 260); }], ['q-bota', 1330, 1200, 210, (e) => { e.son.clonc(); setTimeout(() => e.son.rie(1.7), 300); }], ['q-rueda', 1280, 900, 215, (e) => [1568, 1976, 1568, 1976].forEach((f, i) => e.son.nota(f, 0.6, i * 0.12))], ['q-chistera', 250, 1165, 205, (e) => { e.son.brillo(); e.son.pio(1.2); }], ['q-queso', 670, 1255, 180, (e) => { e.son.bocado(); }], ['q-calcetin', 1180, 560, 150, (e) => e.son.rie(1.5)]].map(([id, x, y, w, suena]) => ({ id, x, y, w, suena }));
const COMPAS = [2, 3, 4], VEO = 330;
export const barriga = {
  ancho: 2370, imgs: ['b-fondo', 'b-cape', 'b-cape2', 'b-abuela', 'b-abuela2', 'b-nota0', 'b-nota1', 'q-paraguas', 'q-luci1', 'q-luci2', ...TRASTOS.map((t) => t.id)],
  camara: [640, 760, 1.25],
  prepara(e) { e.est = { lu: [505, 905], va: [505, 905], tr: TRASTOS.map((t) => ({ ...t, t: -9 })), vistos: 0, notas: 0, dadas: 0, toque: -9, golpe: -9, hipo: -9, par: 0 }; e.son.cama('viento', 0.03);
    e.sor = [luciernagas(e, 160, 420, 170), petalos(e, 1190, 200, 200, [0.85, 0.5, 0.65], 9), [2250, 250, 160, () => { e.son.clonc(); e.tiembla(0.3); }], [560, 720, 170, () => { e.son.rie(1.35); e.marca('g-cape'); }]];
  },
  async guion(e) {
    const s = e.est; await e.di(82); await e.di(83); e.marca('luz'); e.son.brillo(); e.camara(760, 800, 1.18, 3); const dicho = e.di(84); s.toco = e.A; let lleva = false, fin = false;
    const lleve = (x, y) => { s.va = [Math.max(120, Math.min(2260, x)), Math.max(230, Math.min(1250, y))]; s.toco = e.A; }, ve = (t) => { if (e.A - t.t < 1) return; t.t = e.A; t.suena(e); e.chispas(t.x, t.y - 60, 10, { v: 220 }); if (!t.visto) { t.visto = true; s.vistos++; } };
    e.al = { baja: (x, y) => { lleva = true; lleve(x, y); const t = s.tr.find((q) => Math.hypot(q.x - x, q.y - y) < 120); if (t) ve(t); return true; }, mueve: (x, y) => { if (lleva) lleve(x, y); }, sube: () => { lleva = false; } };
    e.sigue = () => [mez(s.lu[0], 1000, 0.12), mez(s.lu[1], 760, 0.45), 1.2];
    await e.hasta(() => {
      const [x, y] = s.lu; for (const t of s.tr) if (!t.visto && Math.hypot(t.x - x, t.y - y) < 175) ve(t); const libre = s.vistos >= 3, q = libre ? { x: 1840, y: 720 } : s.tr.filter((t) => !t.visto).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
      if (lleva && e.dedo) lleve(...e.mundo(e.dedo)); // el dedo quieto sigue llevándola: la cámara se mueve debajo
      e.mano = !lleva && e.A - s.toco > 2 && !e.habla('Narradora') ? [x, y, mez(x, q.x, Math.min(1, 420 / Math.hypot(q.x - x, q.y - y))), mez(y, q.y, Math.min(1, 420 / Math.hypot(q.x - x, q.y - y)))] : null; if (!lleva && e.A - s.toco > 9) { s.va = [q.x, q.y]; s.toco = e.A - 5.5; }
      if (Math.hypot(1840 - x, 720 - y) < 260) { if (libre) fin = true; else if (!(e.A - s.par < 1.2)) { s.par = e.A; e.son.rie(0.9); } } return fin;
    });
    e.al = {}; e.mano = null; s.va = [1500, 420]; await dicho; e.marca('paraguas'); e.son.aire(0.8); e.son.brillo(); e.camara(1780, 720, 1.35, 1.4); await e.di(85); e.marca('claro'); await e.di(86);
    e.camara(1150, 760, 1.02, 2); e.marca('toca'); e.son.plop(); await e.di(87); s.pan = true;
    // el ritmo: la abuelita da los golpes y ella los repite. Cuenta cuántos, no lo deprisa que va
    let habla = e.di(88); const pum = () => { s.golpe = e.A; e.son.tambor(); e.chispas(1700, 740, 5, { v: 200 }); };
    const hip = async (n) => { s.hipo = e.A; e.son.hipo(); e.tiembla(1.5); e.chispas(1180, 1100, 24, { v: 560 }); await e.espera(0.2); if (n) await e.di(n); else await e.espera(0.6); };
    for (const [r, cuantas] of COMPAS.entries()) {
      let paso = 0.55, mal = 0, bien = false; await habla;
      while (!bien) {
        s.total = cuantas; s.notas = 0; s.dadas = 0; s.turno = 'abuela'; await e.espera(0.5); for (let i = 0; i < cuantas; i++) { pum(); s.notas = i + 1; await e.espera(paso); } await e.espera(0.35); s.turno = 'ella'; s.notas = 0; s.toco = e.A; let ult = e.A;
        const da = () => { if (s.dadas >= cuantas || e.A - s.toque < 0.12) return; s.dadas++; s.notas = s.dadas; s.toque = ult = e.A; e.son.cazuela(); e.chispas(800, 760, 7, { v: 240 }); }; e.al.baja = () => { da(); return true; };
        await e.hasta(() => { if (mal >= 2 && e.A - ult > 0.6) da(); e.mano = s.dadas === 0 && e.A - s.toco > 1.6 ? [790, 760] : null; return s.dadas >= cuantas || e.A - ult > (s.dadas ? 3 : 7); });
        e.al = {}; e.mano = null; bien = s.dadas >= cuantas; if (!bien) { mal++; paso = 0.8; }
      }
      await e.espera(0.35); s.turno = null; await hip([89, 90, 0][r]);
    }
    e.camara(1185, 600, 1, 3); await hip(0); await e.di(91); await e.espera(0.3);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, luz = e.k('luz', 0, 0.8), cla = e.k('claro', 0, 1.2), th = A - s.hipo, hi = Math.exp(-3.2 * th) * Math.abs(S(th * 11)) * (th < 2 ? 1 : 0), bote = (i) => -hi * (120 + 60 * S(i * 2.3)), r = 0.5 + 0.5 * S(A * 1.1);
    s.lu = s.lu.map((v, i) => mez(v, s.va[i], 1 - Math.exp(-dt * 7)));
    e.pinta('b-fondo', { caja: [0, 0, 2370, 1333], j: [[1185, 300, 420, 0, 0, 0, 0, 0, 1 + 0.018 * r + 0.06 * hi], [250, 600, 260, 0, 0, 0, 0, 0, 1 + 0.02 * (1 - r) + 0.05 * hi], [2150, 500, 260, 0, 0, 0, 0, 0, 1 + 0.02 * r + 0.05 * hi], [1850, 1000, 260, 0, 0, 0, 0, -14 * hi]] });
    const toca = e.k('toca', 0, 0.3), hc = e.boca('Caperucita'), ha = e.boca('Abuela'), tg = A - s.golpe, tt = A - s.toque, gol = Math.exp(-9 * tg) * S(Math.min(1, tg * 7) * Math.PI), goc = Math.exp(-9 * tt) * S(Math.min(1, tt * 7) * Math.PI), sal = -Math.abs(S(e.de('g-cape') * 9)) * 26 * (e.de('g-cape') > 0 && e.de('g-cape') < 0.7 ? 1 : 0);
    // la abuelita en su cojín, y el paraguas que la tapa
    const ab = e.k('paraguas', 0, 0.2), oa = { px: 1850, py: 1230, y: -10 * hi, alto: 1 + 0.004 * S(A * 1.7) };
    if (ab > 0) { e.pinta('b-abuela', { ...oa, al: ab * (1 - toca), j: [[1862, 540, 130, 0.03 * S(A * 1.2) + 0.04 * ha * S(A * 5), 1862, 680], [1855, 590, 26, 0, 0, 0, 0, 6 * ha], [1560, 580, 90, 0.12 * S(A * 4), 1680, 660], [2160, 610, 90, -0.12 * S(A * 4 + 1), 2020, 680]] }); e.pinta('b-abuela2', { ...oa, al: toca, j: [[1850, 510, 130, 0.03 * S(A * 1.4) + 0.05 * gol, 1850, 660], [1845, 575, 28, 0, 0, 0, 0, 6 * ha], [1570, 640, 90, -0.5 * gol + 0.04 * S(A * 2), 1660, 720], [1800, 760, 80, 0.12 * gol, 1880, 760]] }); }
    const pa = e.de('paraguas'), pk = pa < 0 ? 0 : lim(pa / 1.6); if (pk < 1) { const w = 900; sombra(e, 1830, 1200, 380, 0.7 * (1 - pk)); cosa(e, 'q-paraguas', 1830 - 500 * pk, 800 - 900 * pk * pk + (pa < 0 ? 5 * S(A * 1.6) : 0) + bote(1) * 0.3, w * (1 - 0.35 * pk), { rot: -2.2 * pk + 0.02 * S(A * 1.6) + (s.par && A - s.par < 0.8 ? 0.05 * S((A - s.par) * 30) : 0) }); }
    // las cosas que se ha comido el lobo
    s.tr.forEach((t, i) => { const q = A - t.t, h = t.w * medida(e, t.id)[3] / medida(e, t.id)[2], b = q < 0.9 ? Math.abs(S(q * 10)) * (1 - q / 0.9) : 0, col = t.id === 'q-calcetin'; if (!col) sombra(e, t.x, t.y + h * 0.44, t.w * 0.5, 0.65); cosa(e, t.id, t.x, t.y - b * 46 + bote(i + 2) * (col ? 0.3 : 1), t.w, { rot: 0.16 * S(q * 16) * (q < 0.9 ? 1 - q / 0.9 : 0) + (col ? 0.1 * S(A * 1.3) : 0) + 0.5 * hi * S(i * 5), bri: q < 0.9 ? 0.1 * (1 - q / 0.9) : 0, ...(col ? { px: t.x, py: t.y - h / 2 } : {}) }); });
    // ella
    sombra(e, 580, 1175, 170, 0.6 * (1 - hi)); const oc = { px: 590, py: 1190, y: bote(0) * 0.8 + sal, alto: 1 + 0.004 * S(A * 1.9) };
    e.pinta('b-cape', { ...oc, al: 1 - toca, j: [[570, 540, 140, 0.025 * S(A * 1.1) + 0.04 * hc * S(A * 5), 570, 670], [622, 590, 18, 0, 0, 0, 0, 5 * hc], [440, 900, 110, 0.04 * S(A * 1.3), 500, 740], [730, 830, 60, 0.06 * S(A * 1.6), 690, 770]] });
    e.pinta('b-cape2', { ...oc, al: toca, j: [[580, 530, 140, 0.03 * S(A * 1.5) - 0.05 * goc, 580, 670], [635, 570, 20, 0, 0, 0, 0, 5 * hc], [440, 900, 110, 0.04 * S(A * 1.3), 500, 740], [690, 720, 70, 0.42 * goc, 610, 790], [790, 800, 80, -0.05 * goc, 700, 800]] });
    // la luciérnaga
    if (luz > 0) { const [x, y] = s.lu, fy = y + 16 * S(A * 3.1), al = Math.floor(A * 9) % 2; cosa(e, al ? 'q-luci1' : 'q-luci2', x + 10 * S(A * 1.9), fy, 92, { esc: luz, rot: 0.1 * S(A * 2) }); if (azar() < dt * 8) e.nace({ x, y: fy + 20, vx: azar() * 40 - 20, vy: 24, vida: 0.9, tam: 20, tipo: 1, color: [1, 0.92, 0.4] }); }
    // los golpes: tantos redondeles como hay que dar
    if (s.turno && s.total) { const n = s.total, w = 130; for (let i = 0; i < n; i++) { const x = 1185 + (i - (n - 1) / 2) * (w + 30), on = i < s.notas, u = s.notas - 1 === i ? Math.exp(-6 * (s.turno === 'ella' ? tt : tg)) : 0; cosa(e, on ? 'b-nota1' : 'b-nota0', x, 330 - 26 * u, w, { esc: 1 + 0.3 * u }); } }
    const k = 1 - 0.97 * cla; e.velo = { osc: 0.15, foco: [s.lu[0], s.lu[1], mez(60, VEO, luz) * (1 + 0.03 * S(A * 5)), (luz > 0 ? 1 : 0.86) * k * 0.95], luces: [[s.lu[0], s.lu[1], 300, 0.28 * luz, [1, 0.85, 0.35]], [1185, 700, 900, 0.1 * cla, [1, 0.6, 0.6]]] };
  },
};
