// Las pruebas del Palacio. Prueba 1: cada cosa con su sombra (el juego «sombras» de Lógica). Va delante de palacio.js (monta.mjs).
const COSAS = ['tetera', 'llave', 'paraguas', 'violin', 'copa', 'farol', 'regadera', 'sombrero'];
// Cada ronda: cuántas cosas, cuántas sombras de más (de nadie) y cuántas sombras torcidas
const RONDAS = { facil: [[2, 0, 0], [3, 0, 0]], normal: [[3, 0, 0], [4, 1, 2]], dificil: [[4, 1, 2], [4, 2, 4]] };
const PARED = 110, DELANTE = PARED - 1.6, SITIOS = [[-1, 1.05], [1, 1.05], [-1, 2.52], [1, 2.52], [-1, 3.99], [1, 3.99]].map(([l, y]) => [l * 2.52, y]);
const FILA = { 2: [[-0.62, 2.75], [0.62, 2.75]], 3: [[-0.72, 2.4], [0, 3.45], [0.72, 2.4]], 4: [[-0.64, 2.4], [0.64, 2.4], [-0.64, 3.5], [0.64, 3.5]] };
const altoDe = (id, w, h) => min(h, w / T[`o-${id}`].a); // lo que mide para caber en una caja de w × h
/** Las sombras y las cosas de una ronda. `quedan`: las que aún no han salido. */
function reparteSombras([n, sobran, torcidas], quedan) {
  const suyas = quedan.splice(0, n), otras = baraja(COSAS.filter((c) => !suyas.includes(c))).slice(0, sobran), todas = baraja([...suyas, ...otras]), altura = n + sobran < 5 ? SITIOS.slice(0, 4) : SITIOS, sitios = baraja(altura).slice(0, todas.length);
  const giros = baraja([...Array(torcidas).fill(1), ...Array(max(0, n - torcidas)).fill(0)]);
  const sombras = todas.map((id, i) => { const k = suyas.indexOf(id), g = k < 0 ? torcidas > 0 && random() < 0.5 : giros[k]; return { id, x: sitios[i][0], y: sitios[i][1], h: altoDe(id, g ? 1.2 : 1.45, g ? 1.15 : 1.3), rot: g ? [0.65, -0.65, 1.35, -1.35][floor(random() * 4)] : 0, sale: s.A + 0.25 * i, no: -9, cerca: 0 }; });
  const cosas = suyas.map((id, i) => { const [x, y] = FILA[n][i], h = altoDe(id, 0.98, 0.92); return { id, x: 0.35, y: 1.7, z: DELANTE, rot: 0, h: 0.05, casa: [x, y, h], sale: s.A + 0.5 + 0.25 * i, fallos: 0, puesta: 0, i }; });
  return { sombras, cosas };
}
/** Hace la prueba entera. `v`: la partida. */
async function pruebaSombras(v, nivel = 'normal') {
  const rondas = RONDAS[nivel], quedan = baraja(COSAS), q = s.pt = s.som = { sombras: [], cosas: [], hechas: 0, total: rondas.reduce((a, r) => a + r[0], 0), velas: [], tengo: null, sel: null, ayuda: null, quieta: 0, entra: 0, abre: 0 };
  s.tope = PARED - 1.05; s.sola = true; s.marco = { ancho: 3.5, alto: 2.78, y: 2.6 }; await di('pm3'); await hasta(() => s.z > s.tope - 0.15, v); if (!sigue(v)) return; s.sola = false; s.meta = 0;
  for (const [i, r] of rondas.entries()) {
    if (i) { for (const o of q.cosas) { o.adios = s.A; chispas(o.x, o.y, PARED - 0.2, 8); } await espera(0.7); if (!sigue(v)) return; }
    Object.assign(q, reparteSombras(r, quedan)); q.quieta = 0; q.ayuda = null; son.uuh(); s.fase = 'sombras'; if (i) { await di(r[2] ? 'sm2' : 'bien'); mision = 'sm1'; } else manda('sm1');
    await hasta(() => q.cosas.every((o) => o.puesta), v); if (!sigue(v)) return; await espera(0.7); await hasta(() => !hablando, v); if (!sigue(v)) return;
  }
  for (const o of q.sombras) if (!q.cosas.some((c) => c.id === o.id)) o.huye = s.A;
  q.cosas.forEach((o) => chispas(o.x, o.y, PARED - 0.2, 10)); await cruzaPuerta(v, 'sm-fin');
}
/** Lo ha conseguido: la puerta del fondo se abre y la cámara la cruza con ella. Deja la pantalla tapada. */
async function cruzaPuerta(v, frase, x = 0) {
  const q = s.pt; s.fase = 'abre'; mision = null; s.celebra = s.A; son.fanfarria(); suma(5); if (frase) await di(frase); await espera(0.4); if (!sigue(v)) return;
  q.abre = s.A; son.chirrido(); await espera(1.1); if (!sigue(v)) return; son.sube(); chispas(x, 2, PARED - 0.3, 26, { tam: 0.22 }); s.celebra = -9; s.meta = x; await espera(0.8); if (!sigue(v)) return;
  s.tope = PARED + 0.4; s.sola = true; s.marco = { d: 2.2, y: 1.9, x, v: 1.6 }; await espera(1.5); if (!sigue(v)) return; await tapa(true); s.sola = false;
}
/** La cámara de las pruebas y las escenas: encuadra `ancho` × `alto` metros (a cada lado del centro) en el plano `z`, o se pone a `d` metros. */
function mueveMarco(dt) {
  const m = s.marco; if (!m) return; const q = { d: m.d ?? max((m.ancho ?? 3.5) * fx, (m.alto ?? 2.78) * fy), y: m.y ?? 2.6, x: m.x ?? 0, p: m.p ?? 0, z: m.z ?? PARED }, k = 1 - exp(-dt * (m.v ?? 2.2));
  if (!s.mv || s.foco < 0.03) s.mv = { ...q }; for (const c in q) s.mv[c] = mez(s.mv[c], q[c], k); const { d, y, x, p, z } = s.mv, t = s.A - s.tiembla, b = QUIETO ? 0 : max(0, 1 - t / 0.9) ** 2 * 0.14;
  s.focoA = 1; s.focoZ = z - d; s.focoY = y + b * sin(t * 39); s.focoP = p; s.focoX = C(z) - C(z - d) - dC(z - d) * d + x + b * sin(t * 47);
}
const acaba = (q, o, h) => { o.puesta = s.A; o.en = h; h.ok = s.A; q.sel = q.ayuda = null; q.quieta = 0; q.velas.push(s.A + 0.55); q.hechas++; son.brillo(); setTimeout(() => { son.llama(); suma(1); }, 550 / PRISA); chispas(h.x, h.y, PARED - 0.2, 16); di(`o-${o.id}`); };
/** Prueba a poner `o` en la sombra `h`. Al fallar no pasa nada malo: la sombra dice que no y la cosa vuelve; a la segunda, se le enseña cuál es. */
function prueba(o, h) {
  const q = s.som; quieta = q.quieta = 0; q.sel = null; if (h.id === o.id) return acaba(q, o, h);
  o.fallos++; h.no = s.A; son.no(); if (o.fallos > 1) { q.ayuda = { o, t: s.A, fija: true }; di('sm-mira'); } else di('casi');
}
const cerca = (l, x, y, z, r) => { let m = null; for (const o of l) { const [a, b, k] = pantalla(o.x, o.y, z ?? o.z), d = hypot(a - x, b - y) / max(r * k, 44); if (d < 1 && (!m || d < m[0])) m = [d, o]; } return m; };
const sombraEn = (q, x, y) => cerca(q.sombras.filter((h) => !h.ok), x, y, PARED, 0.85);
lienzo.addEventListener('pointerdown', (e) => {
  const q = s.som; if (s.fase !== 'sombras' || q.tengo) return; const m = cerca(q.cosas.filter((o) => !o.puesta && s.A > o.sale + 0.3), e.clientX, e.clientY, null, 0.6); quieta = q.quieta = 0;
  if (m) { q.tengo = { o: m[1], id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, mov: 0 }; if (!q.ayuda?.fija || q.ayuda.o !== m[1]) q.ayuda = null; son.toca(1.15); return; }
  const h = sombraEn(q, e.clientX, e.clientY); if (h && q.sel) prueba(q.sel, h[1]); else if (h) { h[1].no = s.A; son.toca(0.85); } else q.sel = null;
});
lienzo.addEventListener('pointermove', (e) => { const g = s.som?.tengo; if (!g || g.id !== e.pointerId) return; g.x = e.clientX; g.y = e.clientY; g.mov = max(g.mov, hypot(g.x - g.x0, g.y - g.y0)); });
for (const t of ['pointerup', 'pointercancel']) lienzo.addEventListener(t, (e) => {
  const q = s.som, g = q?.tengo; if (!g || g.id !== e.pointerId) return; q.tengo = null; if (t === 'pointercancel') return;
  if (g.mov < 18) { q.sel = q.sel === g.o ? null : g.o; return; } // un toque: queda elegida y luego se toca su sombra
  const h = sombraEn(q, g.x, g.y) || sombraEn(q, ...pantalla(g.o.x, g.o.y, g.o.z)); q.sel = null; if (h) prueba(g.o, h[1]);
});
function mueveSombras(dt) {
  const q = s.som; if (!q) return; const { A } = s;
  if (s.fase === 'sombras') { q.quieta = q.tengo ? 0 : q.quieta + dt; if (q.quieta > 14 && !hablando) { q.quieta = 0; const o = q.cosas.find((c) => !c.puesta); if (o) q.ayuda = { o, t: A }; } } else q.tengo = q.sel = null;
  if (q.ayuda && !q.ayuda.fija && A - q.ayuda.t > 5.4) q.ayuda = null;
  const g = q.tengo, h0 = g && g.mov >= 18 ? sombraEn(q, g.x, g.y) : null;
  for (const h of q.sombras) h.cerca = mez(h.cerca, h0?.[1] === h ? 1 : 0, 1 - exp(-dt * 12));
  for (const o of q.cosas) {
    if (A < o.sale) continue; const [x, y, h] = o.casa; let m = [x, y + 0.05 * sin(A * 1.8 + o.i * 2), DELANTE, 0.04 * sin(A * 1.3 + o.i), h * (q.sel === o ? 1.2 : 1)], v = 7;
    if (o.puesta) m = [o.en.x, o.en.y, PARED - 0.1, o.en.rot, o.en.h]; else if (g?.o === o && g.mov >= 18) { const [a, b, k] = pantalla(0, 2.5, DELANTE); m = [(g.x - a) / k, 2.5 - (g.y - b) / k + 0.22, DELANTE, 0, h * 1.12]; v = 22; }
    const k = 1 - exp(-dt * v); o.x = mez(o.x, m[0], k); o.y = mez(o.y, m[1], k); o.z = mez(o.z, m[2], k); o.rot = mez(o.rot, m[3], k); o.h = mez(o.h, m[4], k);
  }
}
const NEGRO = [0.015, 0.015, 0.045];
/** Una puerta: luz detrás, las dos hojas y, por delante, el marco de piedra. Sola, la del final del pasillo: mientras juega se oscurece, para que las cosas resalten. */
function pintaPuerta(x = 0, alto = 4.3, k = s.pt?.abre ? su(0, 1.5, s.A - s.pt.abre) : 0, n = s.pt ? 1 - 0.6 * s.foco * (1 - k) : 1) {
  const z = PARED - 0.05, u = alto / 900, y = -0.02 + 33 * u, tin = [n, n, min(1.2, n * 1.12)];
  if (k > 0) { pinta('hueco', x, y, z, 685 * u * 1.09, { emis: 1, tin: [1, 0.9, 0.62] }); pinta('punto', x, alto * 0.4, z, alto * 0.75, { py: 0.5, w: alto * 0.4, emis: 1, al: 0.8 * k, tin: [1, 0.98, 0.88] }); } else pinta('hueco', x, y, z, 685 * u * 1.09, { tin: [0.1, 0.09, 0.12] }); // detrás de las hojas, oscuro: nunca se ve la pared por una rendija (y un poco más grande: el marco tiene relieve y de lado enseña más)
  for (const [h, l] of [['hoja-i', -1], ['hoja-d', 1]]) pinta(h, x + l * 172.5 * u, y, z, 685 * u, { w: 173 * u * max(0.1, cos(k * 1.47)), px: l < 0 ? 0 : 1, bri: -0.4 * k, tin });
  pinta('puerta', x, -0.02, z, alto, { tin });
}
/** Las velas de encima de la puerta: cuentan lo que lleva hecho. */
function pintaVelas(y = 4.24) { const q = s.pt; if (q.total) pinta('repisa', 0, y - 0.3, PARED - 0.06, 0.34, { w: q.total * 0.38 + 0.35, tin: [0.55, 0.52, 0.55] }); if (q.total) for (let i = 0; i < q.total; i++) { const x = (i - (q.total - 1) / 2) * 0.38, t = s.A - (q.velas[i] ?? 1e9); pinta('velita', x, y, PARED - 0.07, 0.42, { emis: 0.12 }); if (t > 0) flama(x, y, PARED - 0.08, 0, 0.3, su(0, 0.3, t) * 0.95, i * 2); } }
/** Lo que está en la pared: las sombras y las cosas ya puestas. */
function pintaPared() {
  const q = s.som, { A } = s, z = PARED - 0.05;
  for (const h of q.sombras) {
    const t = A - h.no, no = t < 0.7 ? sin(t * 26) * 0.12 * (1 - t / 0.7) : 0, al = su(0, 0.7, A - h.sale) * (h.ok ? su(0.45, 0.15, A - h.ok) : 1) * (h.huye ? su(0.8, 0, A - h.huye) : 1), ay = q.ayuda?.o.id === h.id && !h.ok, e = 1 + 0.08 * h.cerca + (ay ? 0.05 * sin(A * 5) : 0);
    if (ay || h.cerca > 0.02) pinta('punto', h.x, h.y, z, 2.1, { w: 2.1, py: 0.5, emis: 1, al: ay ? 0.5 + 0.15 * sin(A * 5) : 0.28 * h.cerca, tin: [1, 0.86, 0.5] });
    pinta(`o-${h.id}`, h.x + no, h.y, z - 0.01, h.h * e, { py: 0.5, rot: h.rot + 0.03 * sin(A * 1.2 + h.x + h.y) + no * 0.5, tin: NEGRO, al: 0.9 * al });
  }
  for (const o of q.cosas) if (o.puesta && A - o.puesta > 0.35) pintaCosa(o); // las ya puestas se quedan en la pared
}
function pintaCosa(o) {
  const q = s.som, { A } = s; if (A < o.sale) return; const al = o.adios ? su(0.6, 0, A - o.adios) : 1, viva = !o.puesta;
  if (viva) pinta('punto', o.x, o.y, o.z, o.casa[2] * 1.9, { w: 1.75, py: 0.5, emis: 1, al: q.sel === o ? 0.5 + 0.1 * sin(A * 6) : 0.2, tin: q.sel === o ? [1, 0.88, 0.5] : [0.8, 0.75, 1] });
  pinta(`o-${o.id}`, o.x, o.y, o.z - 0.01, o.h, { py: 0.5, rot: o.rot, al, emis: 0.65, bri: 0.12 });
}
/** Las que flotan, por delante de ella; y, si hace falta, el fantasma de la cosa yendo a su sombra. */
function pintaFlotan() {
  const q = s.som, { A } = s, y = q.ayuda, g = q.tengo?.o || q.sel; for (const o of q.cosas) if (o !== g && (!o.puesta || A - o.puesta <= 0.35)) pintaCosa(o); if (g) pintaCosa(g);
  if (y && !y.o.puesta) { const h = q.sombras.find((c) => c.id === y.o.id), t = (A - y.t) % 2.7, k = su(0.2, 1.7, t), [x0, y0, h0] = y.o.casa; pinta(`o-${h.id}`, mez(x0, h.x, k), mez(y0, h.y, k), mez(DELANTE, PARED - 0.15, k), mez(h0, h.h, k), { py: 0.5, rot: h.rot * k, emis: 0.9, al: 0.6 * su(0, 0.2, t) * su(2.6, 2.2, t) }); }
}
