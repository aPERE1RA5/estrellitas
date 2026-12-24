// La habitación secreta del Palacio: el cuarto de jugar de una niña. Va detrás de palacio-tramos.js.
// Sin prueba y sin prisa: una lámina entera, ella anda por el cuarto y todo hace algo al tocarlo. En vertical, la cámara la sigue.
/** La nana (compuesta para el Reino): es también la canción del final del viaje. Notas [tono, tiempos]. */
const NANA = [[72, 2], [79, 1], [76, 2], [74, 1], [81, 2], [79, 1], [76, 3], [72, 2], [77, 1], [81, 2], [79, 1], [74, 1], [76, 1], [77, 1], [72, 3]];
const hz = (m) => 440 * 2 ** ((m - 69) / 12), cajita = (m, en = 0, dur = 1.3) => { tono(hz(m), hz(m), dur, 0.09, 'triangle', en); tono(hz(m + 12), hz(m + 12), dur * 0.6, 0.035, 'sine', en); };
const tocaNana = (a, b, paso = 0.36) => { let t = 0; for (const [m, d] of NANA.slice(a, b)) { cajita(m, t); t += d * paso; } return t; };
// Dónde va cada cosa en la lámina (1000 × 667; `y`, donde se apoya), dónde se pone ella al tocarla y el centro y radio de lo que se toca
const CUARTO = {
  puerta: { id: 'c-puerta', x: 278, y: 490, h: 124, sit: [330, 545], ty: 60, r: 58 }, comoda: { id: 'c-comoda', x: 392, y: 502, h: 112, sit: [318, 552], ty: 42, r: 46 }, caja: { id: 'c-caja', x: 390, y: 407, h: 66, sit: [318, 552], ty: 34, r: 42 },
  casita: { id: 'c-casita', x: 507, y: 505, h: 166, sit: [412, 565], ty: 80, r: 68 }, mesilla: { id: 'c-mesilla', x: 612, y: 510, h: 168, sit: [660, 575], ty: 100, r: 62 }, dibujo: { id: 'c-dibujo', x: 505, y: 310, h: 132, sit: [440, 552], ty: 66, r: 62 },
  baul: { id: 'c-baul', x: 146, y: 585, h: 98, sit: [246, 578], ty: 50, r: 62 }, caballo: { id: 'c-caballo', x: 322, y: 626, h: 112, sit: [425, 600], ty: 55, r: 58 }, conejo: { id: 'c-conejo', x: 690, y: 627, h: 112, sit: [620, 615], ty: 65, r: 54 }, tizon: { id: 'c-tizon', x: 852, y: 566, h: 84, sit: [745, 622], ty: 26, r: 62 },
}, VENTANAS = [[1133, 375], [1232, 375], [1331, 375], [1133, 500], [1331, 500], [1232, 233]].map(([x, y]) => [(x - 1034.4) / 394.2 - 0.5, 1 - (y - 103.4) / 515.2]), JUGUETES = [['trompo', 492, 584, 48], ['pelota', 445, 624, 40], ['sombrero', 562, 622, 34]];
let vistoCuarto = false; // en la app se guardará en estado/reino (solo se añade)

/** La puertecita del corredor: torcida, con una línea de luz por debajo. */
PINTA.puertecita = (o) => {
  const { A } = s; const g = A - (o.golpe ?? -9); pinta('c-puerta', o.x, 0, o.z, o.h, { emis: 0.12, rot: g < 0.9 ? 0.02 * sin(g * 38) * (1 - g / 0.9) : 0 }); if (!o.ve) return; const k = su(0, 1, A - o.ve) * (0.8 + 0.2 * sin(A * 3)); pinta('punto', o.x + 0.02, 0.05, o.z - 0.02, 0.3, { w: 1.5, py: 0.5, emis: 1, al: 0.9 * k, tin: [1, 0.85, 0.5] }); pinta('punto', o.x, o.h * 0.5, o.z - 0.03, 2.6, { py: 0.5, emis: 1, al: 0.22 * k, tin: [1, 0.85, 0.5] });
  if (s.fase === 'toca') tocables.push([o.x, o.h * 0.5, o.z, 0.95, () => { o.va = 1; }]);
};
/** Tras el cuervo, la cámara va a la puertecita: llaman desde dentro y se oye la nana muy bajito. Si la toca, entra; si toca la grande o espera, sigue la historia. */
const toctoc = () => { for (const t of [0, 0.22, 0.6]) { tono(190, 90, 0.09, 0.22, 'triangle', t); soplo(420, 1.5, 0.05, 0.14, t); } };
async function secreta(v) {
  const p = s.cosas.find((o) => o.t === 'puertecita'); let grande = false; s.fase = 'escucha'; await espera(0.6); if (!sigue(v)) return;
  s.marco = { ancho: 1.5, alto: 1.25, y: 1.15, x: 2.1, v: 2.4 }; await espera(1); if (!sigue(v)) return; toctoc(); p.golpe = s.A; await espera(0.9); if (!sigue(v)) return; p.ve = s.A; son.brillo(); tocaNana(0, 8, 0.3); s.fase = 'toca'; mision = 'se1'; await espera(1.6); if (!sigue(v)) return;
  if (!p.va) await di('se1'); if (!sigue(v)) return; s.marco = { ancho: 3.6, alto: 2.78, y: 2.5 }; s.cosas.push({ t: 'tocaGrande', z: PARED, f: () => { grande = true; } });
  const t0 = s.A; let otra = false; await hasta(() => { if (!otra && s.A > t0 + 9) { otra = true; toctoc(); p.golpe = s.A; di('se1'); } return p.va || grande || s.A > t0 + 20; }, v); mision = null; if (!sigue(v)) return; s.fase = 'escucha'; if (!p.va) { p.ve = 0; return; }
  son.chirrido(); chispas(p.x, 0.8, p.z - 0.2, 14); s.sola = true; s.meta = 1.6; await espera(0.8); await tapa(); if (!sigue(v)) return; const antes = s; await cuarto(v); if (!sigue(v)) return; await prepara(/^(cortina|c-puerta)/); if (!sigue(v)) return; const { n } = s; s = Object.assign(antes, { n, sola: false }); p.ve = 0; destapa(); await espera(0.7); if (vistoCuarto && sigue(v)) { await di('pen-ay'); s.susto = s.A; await espera(1.1); }
}
PINTA.tocaGrande = (o) => { if (s.fase === 'toca') tocables.push([0, 1.6, PARED, 1.4, o.f]); };

// --- El cuarto
let enCuarto = null;
const enLamina = (e) => [(e.clientX - W / 2) / enc[4] + enc[0], (e.clientY - HH / 2) / enc[4] + enc[1]];
lienzo.addEventListener('pointerdown', (e) => { if (enCuarto && s.fase === 'cuarto' && dedo?.id === e.pointerId) enCuarto.toca(...enLamina(e)); });
function pintaCuarto(f, e) {
  const { A } = s, o = f.o, L = (x, y, r, fu, c) => { const [a, b] = aPx(x, y); alumbra(a, b, r * e, fu, c); }, lam = f.luz, t = (k) => A - o[k].toca, caja = o.caja, gira = caja.n >= 3 && t('caja') < 9 ? 1 : 0;
  noche = [0.13, 0.15, 0.27].map((q, i) => q * (suave ? 1.6 : 1) + lam * [0.42, 0.36, 0.3][i]);
  L(f.sx, f.sy, 108 * (1 + 0.02 * sin(A * 5)), 0.85 * (1 - 0.6 * lam), [1, 0.95, 0.82]); L(o.mesilla.x, 395, 430, 0.55 * lam * (1 + 0.02 * sin(A * 9)), [1, 0.8, 0.5]); L(210, 520, 190, 0.32, [0.6, 0.78, 1]); L(f.ex, f.ey - 70, 110, 0.4, [1, 0.92, 0.78]); if (o.casita.n) L(o.casita.x, 430, 130, 0.07 * o.casita.n * (1 - 0.8 * lam), [1, 0.8, 0.45]);
  gl.useProgram(CINE.p); usa(CUAD); ponLuces(CINE); gl.uniform4f(CINE.u('enc'), ...enc.slice(0, 4)); trozo('c-cuarto', 500, 667, 667, { w: 1000 });
  // la sombra del conejo, enorme, en la pared
  const tc = t('conejo'), sc = tc < 4.6 ? su(0, 0.7, tc) * su(4.6, 4, tc) : 0; if (sc > 0) trozo('punto', 715, 250, 430, { py: 0.5, emis: 1, al: 0.42 * sc * (1 - 0.6 * lam), tin: [0.75, 0.72, 0.6] }); if (sc > 0) trozo('c-conejo', 750 - 40 * sc, 470, 270 + 90 * sc, { tin: [0.01, 0.01, 0.06], al: 0.78 * sc, rot: 0.13 * sin(A * 3.4) });
  const som = (x, y, w, al = 0.42) => trozo('punto', x, y - 1, w * 0.2, { w, py: 0.5, tin: [0, 0, 0.02], al });
  const cosa = (k, m = {}) => { const q = o[k], h = m.h ?? q.h; if (k !== 'dibujo' && k !== 'caja') som(q.x, q.y, h * T[m.id || q.id].a * 0.95); trozo(m.id || q.id, q.x + (m.dx || 0), q.y - (m.sube || 0), h, m); }, dt = (k, d = 0.9) => { const q = t(k); return q < d ? sin(q * 18) * (1 - q / d) : 0; };
  const brilla = (x, y, h, c = [1, 0.8, 0.4], al = 0.5) => trozo('punto', x, y, h, { py: 0.5, emis: 1, al, tin: c });
  const capas = [[o.dibujo.y - 300, () => cosa('dibujo', { rot: 0.05 * dt('dibujo') + 0.006 * sin(A) })],
    [o.puerta.y, () => { cosa('puerta'); brilla(o.puerta.x + 22, o.puerta.y - 55, 34, [1, 0.9, 0.5], f.dada ? 0.5 + 0.2 * sin(A * 3) : 0.2); }],
    [o.comoda.y, () => { const ab = o.comoda.n % 2 === 1; cosa('comoda', { id: ab ? 'c-comoda2' : 'c-comoda' }); }],
    [o.comoda.y + 1, () => {
      const q = caja, w = q.h * 211.1 / 245.2, X = q.x + dt('caja', 0.5) * 1.2, k = q.h / 245.2;
      trozo('c-caja', X, q.y, q.h); if (q.n) { const u = gira ? A * 2.4 : 0; if (gira) brilla(X, q.y - 52, 74, [1, 0.85, 0.45], 0.4); trozo('c-estrella', X + 2, q.y - 24, 50, { w: 50 * T['c-estrella'].a * (gira ? max(0.12, abs(cos(u))) : 1), emis: gira ? 0.6 : 0.1 }); }
      trozo('c-manivela', X - w / 2 + (243 - 58.9) * k, q.y - (312.9 - 188) * k, 40.9 * k, { px: 0.08, py: 0.05, rot: -(f.mani || 0) }); }],
    [o.casita.y, () => { const q = o.casita, h = q.h, w = h * T['c-casita'].a; cosa('casita', { rot: 0.012 * dt('casita') }); VENTANAS.forEach(([u, v], i) => { if (!q.on[i]) return; const X = q.x + u * w, Y = q.y - v * h; trozo('punto', X, Y, 26, { w: 18, py: 0.5, emis: 1, al: 0.9, tin: [1, 0.74 + 0.08 * (1 - lam), 0.24] }); brilla(X, Y, 48, [1, 0.75, 0.35], 0.3); }); }],
    [o.mesilla.y, () => { const q = o.mesilla, y = q.y - q.h * 0.695; cosa('mesilla'); if (lam > 0.01) { brilla(q.x - 2, y + 3, 120, [1, 0.78, 0.4], 0.5 * lam); trozo('llama', q.x - 2, y + 9, 17 * lam * (1 + 0.08 * sin(A * 11)), { emis: 1, rot: 0.05 * sin(A * 5) }); } }],
    [o.tizon.y, () => {
      const q = o.tizon, tz = t('tizon'); if (!q.n) { if (!suave && sin(A * 0.7) < -0.75) return; ojitos((l) => { const g = (A + 1) % 3.1 > 2.95 ? 0.1 : 1; trozo('punto', q.x + l, 562, 13 * g, { w: 12, py: 0.5, emis: 1, tin: [1, 0.88, 0.35] }); trozo('punto', q.x + l, 562, 5 * g, { py: 0.5, tin: [0, 0, 0.03] }); }, 1, 7); return; }
      const duerme = q.n > 2, id = duerme ? 'c-tizon-duerme' : tz > 2.4 || q.n > 1 ? 'c-tizon-tapa' : 'c-tizon', k = su(0, 0.45, q.n === 1 ? tz : 9); som(q.x, q.y + 58, 90 * k); trozo(id, q.x, mez(q.y, q.y + 60, k), duerme ? 56 : 84, { al: k, emis: 0.12, rot: id === 'c-tizon-tapa' && tz < 4 ? 0.02 * sin(A * 22) : 0, w: (duerme ? 56 : 84) * T[id].a * (1 + (duerme ? 0.012 * sin(A * 1.6) : 0)) }); }],
    [o.baul.y, () => { const q = o.baul; cosa('baul', q.n ? { id: 'c-baul2', h: q.h * 201.6 / 154.3 } : { rot: 0.03 * dt('baul') }); }],
    [o.caballo.y, () => { const n = t('caballo'), k = n < 5 ? sin(n * 4) * 0.13 * su(5, 2, n) : 0; cosa('caballo', { rot: k, dx: k * 40 }); }],
    [o.conejo.y, () => { const u = sc > 0 ? 26 * sc : 0; cosa('conejo', { sube: u, rot: 0.1 + (sc ? 0.13 * sin(A * 3.4) : 0) }); }]];
  for (const j of f.jug) { const n = A - j.sale; if (n < 0) continue; const k = su(0, 0.8, n), x = mez(o.baul.x, j.x, k), y = mez(o.baul.y - 50, j.y, k) - sin(k * PI) * 95, tt = A - j.toca, bota = tt < 1.4 ? abs(sin(tt * 7)) * 34 * (1 - tt / 1.4) : 0; capas.push([y, () => { som(x, y, j.h * 0.9); if (j.id === 'trompo') { const g = tt < 5 ? su(5, 3.8, tt) : 0; trozo('c-trompo', x + 16 * g * sin(A * 1.7), y, j.h, { rot: mez(0.55, 0.42 + 0.1 * sin(A * 6), g), py: 0.02, w: j.h * T['c-trompo'].a * (1 - 0.1 * g * abs(sin(A * 20))) }); } else trozo(`c-${j.id}`, x, y - bota, j.h, { rot: (1 - k) * 5 + (j.id === 'pelota' ? j.gira || 0 : 0.1 * sin(bota)), py: j.id === 'pelota' ? 0.5 : 0 , px: 0.5 }); }]); }
  capas.push([f.ey, () => { const an = f.anda, b = an ? abs(sin(A * 9)) * 3 : 0, h = f.eh; som(f.ex, f.ey, h * 0.6); trozo(f.cara, f.ex, f.ey - b, h, { w: h * T[f.cara].a, esp: f.mira2, rot: an ? 0.035 * sin(A * 9) : 0.006 * sin(A * 2), emis: 0.25, px: f.cara === 'ella-varita' ? 0.45 : 0.5 }); if (f.cara === 'ella-varita') { const X = f.ex + f.mira2 * h * T['ella-varita'].a * 0.46, Y = f.ey - b - h * 0.943; brilla(X, Y, h * 0.42, [1, 0.92, 0.6], 0.32); } }]);
  for (const [, d] of capas.sort((a, b) => a[0] - b[0])) d();
  if (f.est) { brilla(f.estx, f.esty, 150 * f.est, [1, 0.88, 0.45], 0.55); trozo('estrella', f.estx, f.esty, 62 * f.est, { py: 0.5, emis: 1, rot: 0.15 * sin(A * 2) }); }
  for (const h of f.humo) { const q = h.t / h.vida; trozo('chispa', h.x, h.y, h.tam * (1 - 0.4 * q), { py: 0.5, al: 1 - q * q, tin: h.c, emis: 1, rot: h.x + q * 3 }); }
}
async function cuarto(v) {
  if (!await monta(v, /^c-/, { acto: 'cuarto', z: 0 })) return; const f = s.cine = { ...cine(), cuarto: pintaCuarto, x: 278, y: 333, z: 1, luz: suave ? 1 : 0, sx: 300, sy: 430, ex: 330, ey: 530, eh: 128, cara: 'ella-varita', mira2: 1, anda: 0, va: [430, 600], jug: [], est: 0, estx: 0, esty: 0, dada: false, o: {}, vio: false };
  for (const k in CUARTO) f.o[k] = { ...CUARTO[k], n: 0, toca: -99, on: [] }; if (suave) f.o.mesilla.n = 1; let salir = false, notas = 0, zoom = 0; const una = s, sigo = () => sigue(v) && s === una;
  const brillos = (x, y, m, c = [1, 0.86, 0.4]) => { for (let i = 0; i < m && f.humo.length < 90; i++) { const a = random() * 6.28, q = 20 + random() * 50; f.humo.push({ x, y, vx: cos(a) * q, vy: sin(a) * q - 15, t: 0, vida: 0.6 + random() * 0.7, tam: 9 + random() * 13, c }); } };
  // la estrella de la nana: cuando ha encendido la lamparita y ha visto el dibujo
  const regalo = async () => { if (f.dada || !f.vio || !f.o.mesilla.n) return; f.dada = true; await hasta(() => !hablando && !zoom, v); await espera(0.7); if (!sigo()) return; f.va = null; f.cara = 'ella-alegre'; Object.assign(f, { estx: f.ex, esty: 60 }); tocaNana(0, 8, 0.3); lleva2({ est: 1 }, 0.5); await lleva2({ esty: f.ey - f.eh - 34 }, 2.2); if (!sigo()) return; son.brillo(); brillos(f.estx, f.esty, 26); suma(10); await di('se6'); await espera(0.6); if (!sigo()) return; lleva2({ est: 0 }, 0.5); f.cara = 'ella-varita'; vistoCuarto = true; };
  const HACE = {
    puerta: () => { salir = true; }, comoda: (q) => { son.crujido(); soplo(400, 1.2, 0.25, 0.2); if (q.n === 1) di('se3'); },
    caja: (q) => { lleva2({ mani: (f.mani || 0) + 2 * PI }, 1); son.crujido(); if (q.n < 3) tocaNana((q.n - 1) * 4, q.n * 4, 0.3); else { q.n = 3; if (s.A > notas) notas = s.A + tocaNana(0, NANA.length); brillos(q.x, q.y - 60, 14); } },
    casita: (q, x, y) => { const h = q.h, w = h * T['c-casita'].a, libres = VENTANAS.map(([u, a], i) => [hypot(q.x + u * w - x, q.y - a * h - y), i]).filter(([, i]) => !q.on[i]).sort((a, b) => a[0] - b[0]); if (!libres.length) { q.on = []; q.n = 0; son.apaga(3); return; } q.on[libres[0][1]] = 1; q.n = q.on.filter(Boolean).length; cajita([72, 74, 76, 79, 81, 84][q.n - 1]); if (q.n === 6) { [72, 76, 79, 84, 79, 84].forEach((m, i) => cajita(m, 0.5 + i * 0.17)); brillos(q.x, q.y - 90, 24); } },
    mesilla: (q) => { if (!f.dada) q.n = 1; const enc2 = q.n % 2 === 1; lleva2({ luz: enc2 ? 1 : 0 }, 0.8); if (enc2) { son.llama(); brillos(q.x, 385, 12); } else son.apaga(2); regalo(); },
    dibujo: async (q) => { if (zoom) return; zoom = 1; f.vio = true; son.brillo(); lleva2({ z: HH > W ? 1.35 : 2.4, x: q.x, y: q.y - 60 }, 1.1); await di('se4'); await espera(1.3); if (!sigo()) return; await lleva2({ z: 1, y: 333, x: HH > W ? f.ex : 500 }, 1); zoom = 0; regalo(); },
    baul: (q) => { if (f.jug.length) { son.crujido(); f.jug.forEach((j) => { if (j.id !== 'trompo') j.toca = s.A; }); return; } son.chirrido(); f.jug = JUGUETES.map(([id, x, y, h], i) => ({ id, x, y, h, sale: s.A + 0.4 + i * 0.35, toca: s.A + 1.2 + i * 0.35 })); setTimeout(() => sigo() && son.brinco(), 700 / PRISA); brillos(q.x, q.y - 90, 12, [0.8, 0.75, 0.65]); },
    caballo: () => { for (let i = 0; i < 5; i++) { soplo(320, 3, 0.09, 0.22, i * 0.78); tono(i % 2 ? 190 : 230, 180, 0.1, 0.04, 'triangle', i * 0.78 + 0.1); } }, conejo: () => { son.uuh(); setTimeout(() => sigo() && di('se5'), 1700 / PRISA); },
    tizon: (q) => { if (q.n > 3) q.n = 3; if (q.n < 3) { di('ti-bajo'); if (q.n === 1) son.ojos(); } else tono(170, 120, 0.9, 0.05); },
  };
  enCuarto = { toca: (x, y) => {
    if (zoom || !sigo()) return; quieta = 0; let mejor = null; const mira = (q, d, h) => { if (d < 1 && (!mejor || d < mejor[0])) mejor = [d, q, h]; }, m = 40 / enc[4]; // nunca menos de 80 px de ancho
    for (const j of f.jug) if (s.A > j.sale + 0.9) mira(j, hypot(x - j.x, y - (j.y - j.h / 2)) / max(j.h * 0.62, m), () => { j.toca = s.A; if (j.id === 'trompo') for (let i = 0; i < 14; i++) tono(500 + 30 * (i % 3), 480, 0.12, 0.03, 'triangle', i * 0.2); else son.brinco(); });
    for (const k in f.o) { const q = f.o[k], n1 = k === 'tizon' && q.n ? 32 : 0; mira(q, hypot(x - q.x, y - (q.y - q.ty + n1)) / max(q.r, m), () => { if (s.A - q.toca < 0.45) return; q.toca = s.A; q.n++; if (!q.dio && k !== 'puerta') { q.dio = 1; suma(1); } if (!f.est) f.va = q.sit; HACE[k](q, x, y); }); }
    if (mejor) mejor[2](); else if (!f.est) f.va = [lim(x, 60, 930), lim(y + 20, 530, 640)];
  } };
  let pista = 3; s.alAvanzar = (dt) => {
    $('salta').hidden = true; recuerda(dt, !dedo); const [px, py] = [(puntero.x - W / 2) / enc[4] + enc[0], (puntero.y - HH / 2) / enc[4] + enc[1]], t = dedo || performance.now() - puntero.t < 2500, k = 1 - exp(-dt * (t ? 12 : 3)); f.sx = mez(f.sx, t ? px : f.ex + 70, k); f.sy = mez(f.sy, t ? py : f.ey - 110, k);
    if (dedo && performance.now() - dedo0 > 350 && !zoom && !f.est && hypot(px - f.ex, 0) > 60) f.va = [lim(px, 60, 930), f.va?.[1] ?? f.ey]; // con el dedo puesto, va hacia él
    if (f.va) { const dx = f.va[0] - f.ex, dy = f.va[1] - f.ey, d = hypot(dx, dy), p = min(d, dt * 230); if (d > 2) { f.ex += dx / d * p; f.ey += dy / d * p; if (abs(dx) > 12) f.mira2 = dx > 0 ? 1 : -1; if (!f.anda) f.anda = s.A; if (floor((s.A - dt) * 9 / PI) !== floor(s.A * 9 / PI)) son.paso(); } else { f.va = null; f.anda = 0; } } else f.anda = 0;
    f.eh = mez(122, 172, lim((f.ey - 510) / 130)); if (!zoom) f.x = mez(f.x, HH > W ? f.ex : 500, 1 - exp(-dt * 3.5)); for (const j of f.jug) if (j.id === 'pelota') j.gira = (j.gira || 0) + dt * (s.A - j.toca < 1.4 ? 7 : 0);
    pista -= dt; if (pista < 0) { pista = 2.6; const l = Object.values(f.o).filter((q) => !q.dio && q.id !== 'c-puerta'); if (l.length) { const q = baraja(l)[0]; for (let i = 0; i < 3; i++) f.humo.push({ x: q.x + (random() - 0.5) * 40, y: q.y - q.ty + (random() - 0.5) * 30, vx: 0, vy: -8, t: 0, vida: 1.1, tam: 15, c: [1, 0.93, 0.65] }); } }
  };
  s.fase = 'cuarto'; destapa(); $('sale').hidden = false; $('sale').onclick = () => { salir = true; }; manda('se2'); await hasta(() => salir && !zoom && !f.est, v); $('sale').hidden = true; enCuarto = null; if (!sigue(v)) return; mision = null; son.chirrido(); f.va = CUARTO.puerta.sit; await espera(0.6); await tapa(); s.cine = null; s.vacio = true;
}
let dedo0 = 0; lienzo.addEventListener('pointerdown', () => { dedo0 = performance.now(); });
const actoCuarto = (v) => cuarto(v);
