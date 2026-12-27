// Las pruebas del Bosque que se juegan en una lámina: la merienda (Contar), el pedido escondido (Números), ¿dónde se esconden? (Nociones espaciales) y la Araña Gigante (Unir puntos). Va delante de bosque.js.
// Todo se coloca con `medio()`: en vertical solo se ve el centro de la lámina, y ahí cabe la prueba entera.
const NUM = (k) => `n${80 + k}`, GRIS = [0.72, 0.77, 0.88], BLANCO = [1, 1, 1];
/** Un dibujo de ella (o el de reserva, si no están los de la familia). */
const suya = (n, x, y, h, o = {}) => trozo(T[`ella-${n}`] ? `ella-${n}` : 'cuerpo', x, y, h, { emis: 0.35, ...o });
/** El unicornio de una lámina: gris mientras no tiene su joya. */
function caballo(n, x, y, h, { k = 0, tin = GRIS, ...o } = {}) { somb(x, y, h * T[n].a * 0.95, 0.5); if (k > 0) resplandor(x, y - h * 0.55, h * 1.5, [0.75, 0.88, 1], 0.4 * k); trozo(n, x, y, h, { tin: tin.map((v) => mez(v, 1.05, k)), emis: 0.28 + 0.5 * k, ...o }); }

// --- Prueba 1 y 2: coger lo que pide y tocar la campanita
// La merienda se pide de tres maneras, una por ronda: contar, completar lo que ya hay y dos frutas a la vez. Los números salen al azar. Una entrada por cada medio nivel (nivel.js)
const CUENTA = [[3, 4, 5], [4, 5, 6], [5, 6, 7], [6, 7, 8], [8, 9, 10]], FALTAN = [[1], [1, 2], [2, 3], [3, 4], [3, 4, 5]], PEDIDO = [[2, 5], [3, 6], [4, 8], [5, 9], [6, 10]];
const DOS = [[[1, 2], [2, 1], [2, 2]], [[2, 2], [1, 3], [3, 1]], [[2, 3], [3, 2], [3, 3]], [[3, 3], [4, 2], [2, 4]], [[3, 4], [4, 3], [4, 5], [5, 4]]];
const FRUTAS = ['manzana', 'pera', 'mora'], PIDE = { 3: { manzana: 'n11' }, 4: { pera: 'n12' }, 5: { mora: 'n13', manzana: 'n14' }, 6: { pera: 'n15' }, 7: { mora: 'n16' }, 8: { manzana: 'n17' }, 9: { pera: 'n18' }, 10: { mora: 'n19' } };
/** Lo que pide el unicornio: `pide` = [[cuántas, fruta]…]; `ya` = las que ya hay en el cesto; `voces` = lo que se dice, en orden. */
function encargo(como, E) {
  if (como === 'dos') { const [a, b] = una('merienda-dos', E.fino(DOS)), [x, y] = baraja(FRUTAS); return { pide: [[a, x], [b, y]], ya: 0, voces: ['q-dos', `q-${a}-${x}`, `q-${b}-${y}`] }; }
  const n = una(`merienda-${como}`, E.fino(CUENTA)); if (como === 'cuenta') { const id = baraja(Object.keys(PIDE[n]))[0]; return { pide: [[n, id]], ya: 0, voces: [PIDE[n][id]] }; }
  return { pide: [[n, baraja(FRUTAS)[0]]], ya: n - baraja(E.fino(FALTAN))[0], voces: ['q-ya', NUM(n)] };
}
/** El unicornio en el claro: `u.cerca` va de 0 (al fondo del camino) a 1 (a su lado). Tamaño y sitio salen de la misma perspectiva, para que siempre pise el suelo. */
function enElClaro(u, q) {
  if (u.cerca === undefined) return; const { A } = s, k = u.cerca, y = mez(474, 592, k), h = 1.72 * (y - 402), x = mez(500 - q.m * 0.03, 500 - q.m * 0.42, k ** 0.8), anda = A < (u.anda ?? -1) ? abs(sin(A * 9)) * h * 0.02 : 0;
  u.x = x; somb(x, y + 1, h * 0.72, 0.6); somb(x, y - h * 0.02, h * 0.36, 0.55); if ((u.k ?? 0) > 0) resplandor(x, y - h * 0.55, h * 1.5, [0.75, 0.88, 1], 0.4 * u.k); trozo(u.n, x, y - anda, h, { esp: u.esp ?? 1, rot: 0.006 * sin(A * 1.2), tin: GRIS.map((v) => mez(v * mez(0.86, 1, k), 1.05, u.k ?? 0)), emis: 0.28 + 0.5 * (u.k ?? 0) });
  for (let i = 0; i < 3; i++) trozo('punto', x + (i - 1) * h * 0.3 + h * 0.05 * sin(A * 0.5 + i), y + h * 0.01, h * 0.12, { w: h * 0.62, py: 0.5, al: 0.2, tin: [0.6, 0.74, 0.82], emis: 0.35 }); // la niebla de la hierba, a sus pies
}
/** Dónde va cada cosa, según lo ancha que sea la pantalla. */
const sitioClaro = () => { const m = medio(); return { m, uni: [500 - m * 0.4, 470], cesto: [500 + m * 0.3, 535], campana: [500 + m * 0.83, 520], tarro: [500 + m * 0.83, 400] }; };
function laminaClaro(o = {}) {
  return lamina('claro', (f, e) => {
    const { A } = s, q = sitioClaro(), [ux, uy] = q.uni, u = f.uni; lucesDe(f.bichos ?? 9);
    enElClaro(u, q);
    if (f.pide) { const x = ux + q.m * 0.36, y = 250 + 4 * sin(A * 1.5); trozo('punto', x, y, 104, { py: 0.5, emis: 1, al: 0.9 * f.pide.al, tin: [0.96, 0.97, 1] }); f.pide.ids.forEach((id, i, l) => trozo(id, x + (i - (l.length - 1) / 2) * 42, y + 25, l.length > 1 ? 42 : 50, { emis: 1, al: f.pide.al })); }
    if (f.cifra) pintaCifra(f);
    if (f.cosas.length) {
      const [cx, cy] = q.cesto, H = 150, k = H / 360, [bx, by] = q.campana; somb(cx, cy, 170); trozo('cesto', cx, cy, H, { emis: 0.25 }); f.cosas.forEach((c) => { c.lugar = donde(f, c, q, k); if (c !== f.llevo) { const v = 1 - exp(-f.dt * 11); c.x = mez(c.x ?? c.lugar[0], c.lugar[0], v); c.y = mez(c.y ?? c.lugar[1], c.lugar[1], v); } });
      const una = (c) => { const h = c.lugar[2] * (c === f.llevo ? 1.25 : 1) * (1 + 0.35 * su(0.5, 0, A - (c.bota ?? -9))); if (!c.en && c !== f.llevo) somb(c.x, c.y, h, 0.4); if (c.id === 'flor-luna') resplandor(c.x, c.y - h * 0.6, h * 1.7, [0.8, 0.85, 1], 0.22); trozo(c.id, c.x, c.y - (c.brinca ? abs(sin((A - c.brinca) * 14)) * 7 * su(0.6, 0.2, A - c.brinca) : 0), h, { emis: 0.45, rot: 0.03 * sin(A * 1.4 + c.i) }); };
      f.cosas.filter((c) => c.en && c !== f.llevo).sort((a, b) => a.y - b.y).forEach(una); trozo('cesto-d', cx, cy, H, { emis: 0.25 }); f.cosas.filter((c) => !c.en && c !== f.llevo).sort((a, b) => a.y - b.y).forEach(una);
      const late = f.cosas.some((c) => c.en) && s.fase === 'juego' ? 0.05 * sin(A * 4) : 0; resplandor(bx, by - 30, 150, [1, 0.88, 0.5], 0.22 + late * 3); trozo('campana', bx, by - 74, 78 * (1 + late), { py: 1, emis: 0.5, rot: A - f.suena < 1.4 ? 0.3 * sin((A - f.suena) * 14) * (1 - (A - f.suena) / 1.4) : 0 });
      if (f.tarro) { const [tx, ty] = q.tarro; resplandor(tx, ty - 34, 130, [0.85, 1, 0.5], 0.34 + 0.08 * sin(A * 3)); trozo('tarro', tx, ty, 76, { emis: 0.8 }); }
      if (f.llevo) una(f.llevo);
    }
    f.encima?.(f, e);
  }, { uni: { n: 'u-frente', cerca: 0 }, cosas: [], suena: -9, dt: 0.016, base: suave ? [0.82, 0.86, 1] : [0.66, 0.72, 0.9], focos: (f) => [[570, 145, 420, 0.35, [0.7, 0.85, 1]], [f.uni.x ?? 400, 420, 260, 0.35, [0.85, 0.92, 1]], [sitioClaro().cesto[0], 520, 260, 0.35, [1, 0.92, 0.75]], ...(f.uni.k ? [[f.uni.x ?? 400, 330, 520, 0.5 * f.uni.k, [0.8, 0.9, 1]]] : [])], ...o });
}
/** El sitio de una fruta: su rincón en la hierba o su hueco en el cesto. Devuelve [x, y, alto]. */
function donde(f, c, { m, cesto: [cx, cy] }, k) {
  if (c.en) { const l = f.cosas.filter((q) => q.en).sort((a, b) => a.en - b.en), i = l.indexOf(c), fila = floor(i / 5), n = min(5, l.length - fila * 5), h = f.flores ? 50 : 38; return [cx + (i % 5 - (n - 1) / 2) * 23 + (fila % 2) * 6, cy - 150 + (232 + fila * 9) * k + (f.flores ? 4 : 3), h]; }
  const n = f.cosas.length, por = n > 9 ? Math.ceil(n / 2) : n, fila = floor(c.i / por), en = fila ? n - por : por, paso = min(92, (m * 2 - 34) / por); return [500 + (c.i % por - (en - 1) / 2) * paso, n > 9 ? 594 + fila * 55 : 625, n > 9 ? 46 : 54];
}
let turnoFruta = 0; const ordena = (dice) => { mision = dice; quieta = repes = 0; return dice(); };
/** Una ronda: coger lo que pide (`[[cuántas, fruta]…]`) y tocar la campanita. `ya` = cuántas hay ya en el cesto; `otras` = lo que no es. Devuelve los fallos. */
async function ronda(v, f, { pide, ya = 0, otras = [], sobran = 3, dice }) {
  const L = baraja([...pide.flatMap(([n, id]) => Array(n + sobran).fill(id)), ...otras]), vale = pide.map(([, id]) => id); f.pideN = pide; f.cosas = L.map((q, i) => ({ id: q, i, en: 0 })); let fallos = 0, bien = null; const c0 = f.cosas; for (const c of c0) { c.x = 500 + (random() - 0.5) * 200; c.y = 760; }
  c0.filter((c) => c.id === vale[0]).slice(0, ya).forEach((c) => { c.en = ++turnoFruta; [c.x, c.y] = sitioClaro().cesto; });
  const dentro = (id) => f.cosas.filter((c) => c.en && (!id || c.id === id)).sort((a, b) => a.en - b.en), mete = (c, si) => { if (si && !vale.includes(c.id)) { son.no(); di('n22'); c.en = 0; c.brinca = s.A; return; } if (!!c.en === si) return; c.en = si ? ++turnoFruta : 0; c.bota = s.A; if (si) son.fruta(min(12, dentro().length)); else suena('cesta', 0.8, 0.8); };
  const cerca = (x, y) => { let b = null, d = 1e9; for (const c of f.cosas) { const [a, o, h] = c.lugar || [0, 0, 0], q = hypot(a - x, o - h / 2 - y); if (q < (c.en ? 20 : 36) && q < d) { d = q; b = c; } } return b; };
  f.baja = (x, y) => { const q = sitioClaro(), [bx, by] = q.campana; if (hypot(x - bx, y - by + 35) < 46) { f.suena = s.A; son.campana(); if (bien === null && dentro().length) bien = dentro().length; return; } if (f.tarro && hypot(x - q.tarro[0], y - q.tarro[1] + 38) < 46) { f.tarro(); return; } const c = cerca(x, y); if (c) { f.llevo = c; f.desde = [x, y, s.A]; } };
  f.mueve = (x, y) => { if (!f.llevo) return; if (hypot(x - f.desde[0], y - f.desde[1]) > 12) f.arrastra = 1; if (f.arrastra) { f.llevo.x = x; f.llevo.y = y + 24; } };
  f.sube = (x, y) => { const c = f.llevo; f.llevo = null; if (!c) return; if (!f.arrastra) mete(c, !c.en); else { const [cx, cy] = sitioClaro().cesto; mete(c, abs(x - cx) < 105 && y < cy + 25 && y > cy - 190); } f.arrastra = 0; };
  s.fase = 'juego'; ordena(dice);
  const cuenta = async () => { for (const [n, id] of pide) for (let k = 0; k < n; k++) { if (!k && pide.length > 1) { await di(`q-${n}-${id}`); if (!sigue(v)) return; } let c = dentro(id)[k]; if (!c) { c = f.cosas.find((q) => !q.en && q.id === id); if (!c) break; c.en = ++turnoFruta; c.bota = s.A; await espera(0.35); } c.brinca = c.bota = s.A; son.fruta(k); await di(NUM(k + 1)); if (!sigue(v)) return; } };
  while (sigue(v)) {
    await hasta(() => bien !== null, v); if (!sigue(v)) return; f.llevo = null; bien = null; const mal = pide.map(([n, id]) => dentro(id).length - n).filter((d) => d); s.fase = 'escucha'; await espera(0.5);
    if (!mal.length) { await cuenta(); break; } fallos++; if (fallos >= 2) { f.ayuda?.(); await di('n23'); if (!sigue(v)) return; await cuenta(); for (const [n, id] of pide) dentro(id).slice(n).forEach((c) => { c.en = 0; }); await espera(0.4); break; }
    await di(mal[0] < 0 ? 'n20' : 'n21'); if (!sigue(v)) return; s.fase = 'juego';
  }
  if (!sigue(v)) return; f.baja = f.mueve = f.sube = null; brillos(f, sitioClaro().cesto[0], 460, 24); son.brillo(); return fallos;
}
async function actoMerienda(v, nivel) {
  const f = laminaClaro(), casa = () => sitioClaro(); if (!await montaLamina(v, /^(claro|u-(frente|baja)|manzana|pera|mora$|cesto|campana)/, f, { acto: 'merienda', fase: 'escucha' })) return; const E = escala('merienda', nivel), modos = ['cuenta', ...baraja(['completa', 'dos'])]; manda('n9'); await espera(2); await hasta(() => !hablando, v);
  for (let i = 0; i < 3 && sigue(v); i++) {
    const { pide, ya, voces } = encargo(modos[i], E), ids = pide.map(([, id]) => id), dos = ids.length > 1, otras = FRUTAS.filter((x) => !ids.includes(x)); f.pide = { ids, al: 1 }; let otra = false;
    const fallos = await ronda(v, f, { pide, ya, sobran: dos && E.L >= 2 ? 1 : 2, otras: otras.flatMap((x) => Array(E.L < 1 ? 1 : 2).fill(x)), dice: () => { const primera = i === 0 && !otra; otra = true; return cadena(primera ? ['n10', ...voces] : voces, () => sigue(v) && s.fase === 'juego'); } }); if (!sigue(v)) return; E.apunta(fallos);
    son.casco(0, 1); son.casco(0.3, 0.8); f.uni.anda = s.A + 1.8; lleva3(f.uni, { cerca: (i + 1) / 3 }, 1.8); await espera(0.3); await di('n24'); if (!sigue(v)) return; suma(5); f.pide = null; f.cosas = []; await espera(0.6);
  }
  mision = null; s.fase = 'escucha'; await tapa();
}
/** Los puntos de luz con que se dibuja una cifra. */
function puntosDe(n) { const c = document.createElement('canvas'); c.width = 200; c.height = 150; const g = c.getContext('2d', { willReadFrequently: true }); g.font = '900 150px Nunito, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 100, 82); const d = g.getImageData(0, 0, 200, 150).data, P = []; for (let y = 4; y < 150; y += 9) for (let x = 4 + (y % 18 > 8 ? 4 : 0); x < 200; x += 9) if (d[(y * 200 + x) * 4 + 3] > 150) P.push([x - 100, y - 75]); return P; }
function pintaCifra(f) { const c = f.cifra, { A } = s, q = sitioClaro(), X = 500 + q.m * 0.1, Y = 235, k = c.k; if (k < 0.01) return; trozo('punto', X, Y, 460, { py: 0.5, al: 0.82 * k, tin: [0.02, 0.05, 0.12], emis: 1 }); resplandor(X, Y, 330, [0.7, 0.95, 0.5], 0.12 * k); c.P.forEach(([x, y], i) => { const r = 1 - su(0, 1, c.junta), a = i * 2.4 + A * 0.5; bicho(X + x * 1.5 + cos(a) * 210 * r + 1.2 * sin(A * 2 + i), Y + y * 1.5 + sin(a * 1.3) * 130 * r + 1.2 * cos(A * 2.3 + i), 12, i * 1.3, k); }); }
async function actoPedido(v, nivel) {
  const f = laminaClaro({ uni: { n: 'u-frente', cerca: 1 }, flores: 1, bichos: 5 }), E = escala('pedido', nivel); if (!await montaLamina(v, /^(claro|u-(frente|baja|lado)|flor-luna|cesto|campana|tarro|ella-acaricia|pen-(rama|tapa|c\d))/, f, { acto: 'pedido', fase: 'escucha' })) return;
  await di('n25'); const van = [];
  for (let i = 0; i < 3 && sigue(v); i++) {
    const [a, b] = E.fino(PEDIDO), n = una('pedido', Array.from({ length: b - a + 1 }, (_, k) => a + k).filter((k) => !van.includes(k))), c = f.cifra = { n, P: puntosDe(n), k: 0, junta: 0 }; van.push(n); let fija = false, turno = 0; const ver = async (t) => { const yo = ++turno; lleva3(c, { k: 1 }, 0.5); son.sube(); await lleva3(c, { junta: 1 }, 1.3); await espera(t); if (fija || yo !== turno || !sigue(v)) return; lleva3(c, { junta: 0 }, 1.2); await lleva3(c, { k: 0 }, 1.1); };
    s.fase = 'escucha'; await ver(3); if (!sigue(v)) return; f.tarro = () => { f.miro = 1; ver(2.6); };
    const fallos = await ronda(v, Object.assign(f, { ayuda: () => { fija = true; turno++; lleva3(c, { k: 1, junta: 1 }, 0.8); } }), { pide: [[n, 'flor-luna']], sobran: 3, dice: async () => { await di('n26'); if (i === 0 || repes) await di('n27'); } }); if (!sigue(v)) return; E.apunta(fallos);
    fija = true; lleva3(c, { k: 1, junta: 1 }, 0.8); son.casco(0, 0.8); suma(5); await espera(0.5); await di(i < 2 ? 'n28' : 'n29'); if (!sigue(v)) return; s.fase = 'escucha'; f.tarro = null; f.cosas = []; await lleva3(c, { k: 0 }, 0.7);
  }
  if (!sigue(v)) return; mision = null; await caricia(v, f);
}
/** 🎬 La primera caricia. */
async function caricia(v, f) {
  await tapa(); if (!sigue(v)) return; const p = { al: 0, id: 'pen-rama', tiem: 0 }, pi = { al: 0, x: 792, corre: 0 }, el = { x: 500 - 250, k: 0 }; let u = { n: 'u-baja', esp: -1 }; Object.assign(f, { cifra: null, cosas: [], uni: { n: 'u-frente' }, z: 1.25, y: 400, toque: 0 });
  f.encima = () => { const { A } = s; caballo(u.n, 585 + (u.dx ?? 0), 625, 300, { esp: u.esp, k: el.k * 0.7 }); suya('acaricia', el.x, 632, 215); if (el.k > 0.02) { trozo('chispa', 474, 336, 130 * el.k * (1 + 0.1 * sin(A * 9)), { py: 0.5, emis: 1, al: el.k, rot: A }); resplandor(474, 336, 420 * el.k, [0.85, 0.93, 1], 0.6 * el.k); }
    if (pi.al > 0) { const co = pi.corre, h = 205, t = 0.6 + 0.4 * sin(A * 11), an = pi.al; trozo('punto', pi.x, 596, 22, { w: 120, py: 0.5, tin: [0, 0, 0.02], al: 0.42 * an }); trozo(co ? 'pen-c' + (1 + floor(A * 9.5) % 6) : 'pen-tapa', pi.x + (co ? 0 : 0.7 * sin(A * 33)), 594, h, { al: an, emis: 0.2, tin: [0.8, 0.85, 0.98] }); resplandor(pi.x + (co ? -17 : 15), 594 - h * (co ? 0.42 : 0.52), 85 * t, [1, 0.8, 0.4], 0.5 * an * t); } // ya en el suelo: tapa su lamparita y huye a pie
    if (p.al > 0) { const q = A - (p.salto ?? -9), casi = 1 - 0.8 * su(0, 0.2, q) * su(1.7, 0.9, q), t = (0.65 + 0.35 * sin(A * 9) * p.tiem) * casi; trozo(p.id, 745 + (p.tiem ? 1.1 * sin(A * 31) : 0), 385 - (q < 0.4 ? 9 * sin(q / 0.4 * PI) : 0), 300, { al: p.al, emis: 0.22, tin: [0.82, 0.87, 0.98] }); resplandor(793, 267, 110 * t, [1, 0.8, 0.4], 0.55 * p.al * t); } // sentada en una rama que sale del árbol de la derecha
     };
  $('velo').classList.remove('va'); await escena(v, async (e) => {
    e.cam({ z: 1.5, y: 430, x: 500 }, 3); await e.va(el, { x: 452 }, 1.6); await e.espera(0.5); son.resopla(); await e.espera(0.7); son.brillo(); son.arpa(); e.va(el, { k: 1 }, 0.5).catch(() => {}); brillos(f, 474, 340, 40, [0.85, 0.93, 1], 1.4); await e.espera(1.6); await e.va(el, { k: 0 }, 0.8); son.aullido(0.55); await e.espera(0.9); u = { n: 'u-lado', esp: 1, dx: 20 }; son.casco(0, 1.6); s.tiembla = s.A; await e.espera(1.6);
    e.cam({ z: 1.45, y: 215, x: W < HH * 1.2 ? 745 : 660 }, 1.6); e.va(p, { al: 1 }, 0.3).catch(() => {}); await e.espera(1); await e.di('pen-1');
    // el aullido, ahora más cerca: ella da un bote, y la llama casi se le apaga
    son.aullido(0.85); await e.espera(0.45); p.id = 'pen-rama2'; p.tiem = 1; p.salto = s.A; s.tiembla = s.A; son.apaga(1); await e.espera(0.7); await e.di('pen-2'); son.fuu(); await e.va(p, { al: 0 }, 0.3); e.cam({ z: 1.75, y: 480, x: W < HH * 1.2 ? 790 : 700 }, 0.9); await e.va(pi, { al: 1 }, 0.4); await e.espera(1.1); son.aullido(0.6); await e.espera(0.9); pi.corre = 1; suena('paso-hierba', 0.7); await e.va(pi, { x: 1120 }, 1.5, true); pi.al = 0; e.cam({ z: 1.4, y: 440, x: 500 }, 1.4); await e.di('q-susto'); await e.di('n30'); await e.espera(0.3);
  }); if (sigue(v)) await tapa();
}

// --- Prueba 3: ¿dónde se esconden? El mismo animal en varios sitios, y solo uno es el que se dice. Al final lo coloca ella
/** Cada cosa del bosque: el animal que sale con ella y sus sitios, [x, y, alto, pintado detrás, hacia dónde mira]. `cosa` la pinta; `casa` = donde espera el animal cuando lo coloca ella. */
const LUGARES = {
  tronco: { id: 'erizo', casa: [500, 662, 92], cosa: () => { somb(500, 598, 330); trozo('hueco', 500, 605, 215, { emis: 0.12 }); }, dentro: [421, 554, 78], fuera: [660, 628, 92, 0, -1], fuera2: [345, 640, 92], encima: [560, 428, 84, 1, -1] },
  arbol: { id: 'buho', casa: [500, 665, 92], cosa: () => { somb(500, 612, 240); trozo('a-frondoso', 500, 616, 430, { emis: 0.1 }); trozo('rama', 610, 372, 120, { py: 0.5, emis: 0.12 }); trozo('rama', 390, 412, 120, { py: 0.5, emis: 0.12, esp: -1 }); }, arriba: [608, 372, 88, 0, -1], arriba2: [392, 412, 84], abajo: [636, 636, 92, 0, -1], abajo2: [362, 640, 92] },
  piedra: { id: 'rana', casa: [345, 655, 84], cosa: () => { somb(500, 588, 260); trozo('roca', 500, 592, 200, { emis: 0.12 }); }, delante: [520, 648, 86], detras: [440, 445, 92, 1], sobre: [560, 408, 80, 0, -1], lado: [676, 606, 84, 0, -1] },
  unicornio: { id: 'ciervo', casa: [650, 668, 112], cosa: () => caballo('u-lado', 430, 600, 280, {}), cerca: [560, 625, 116], cerca2: [340, 640, 116, 0, -1], lejos: [682, 470, 70], lejos2: [616, 446, 58, 1, -1] },
  lados: { id: 'ardilla', casa: [500, 668, 96], cosa: () => { somb(500, 612, 240); trozo('a-frondoso', 500, 616, 430, { emis: 0.1 }); }, izquierda: [346, 630, 100], derecha: [656, 630, 100, 0, -1], tras: [566, 560, 100, 1, -1] },
};
/** Las preguntas: su frase para buscarlo, su frase para colocarlo y los otros sitios (los que no valen). */
const DONDE = {
  dentro: ['tronco', 'n37', 'q-p-dentro', ['fuera', 'encima', 'fuera2']], fuera: ['tronco', 'n38', null, ['dentro']], encima: ['tronco', 'q-encima', 'q-p-encima', ['dentro', 'fuera', 'fuera2']],
  arriba: ['arbol', 'n39', 'q-p-arriba', ['abajo', 'abajo2']], abajo: ['arbol', 'n40', null, ['arriba', 'arriba2']],
  delante: ['piedra', 'n41', 'q-p-delante', ['sobre', 'lado']], detras: ['piedra', 'n42', 'q-p-detras', ['delante', 'lado']], sobre: ['piedra', 'q-sobre', 'q-p-sobre', ['delante', 'lado']], lado: ['piedra', 'q-lado', 'q-p-lado', ['detras', 'delante']],
  cerca: ['unicornio', 'n43', 'q-p-cerca', ['lejos', 'lejos2']], lejos: ['unicornio', 'n44', 'q-p-lejos', ['cerca', 'cerca2']],
  izquierda: ['lados', 'n45', 'q-p-izquierda', ['derecha', 'tras']], derecha: ['lados', 'n46', 'q-p-derecha', ['izquierda', 'tras']], tras: ['lados', 'q-tras', 'q-p-tras', ['izquierda', 'derecha']],
};
const FACILES = ['dentro', 'fuera', 'arriba', 'abajo', 'delante'], MEDIAS = ['dentro', 'encima', 'arriba', 'abajo', 'delante', 'detras', 'sobre', 'cerca', 'lejos'], TODAS = [...MEDIAS, 'lado', 'izquierda', 'derecha', 'tras'];
async function actoAnimales(v, nivel) {
  const f = lamina('espesura', () => {
    const { A } = s, P = f.par; lucesDe(5, 0.7); f.huellas.forEach((t, i) => { const k = su(0, 0.6, A - t), a = (i + 0.5) / f.total, x = 500 + (a - 0.5) * medio() * 1.5, y = 652 - (i % 2) * 14; resplandor(x, y, 56, [0.6, 0.95, 1], 0.5 * k); trozo('huella', x, y, 24, { py: 0.5, emis: 1, al: k, tin: [0.75, 1, 1], rot: 1.3 }); });
    if (!P) return; const sinSombra = ['dentro', 'arriba', 'arriba2', 'encima', 'sobre'];
    const anima = (n, a, [x, y, h, , esp = 1]) => { const t = A - a.t, b = a.bien ? abs(sin(t * 7)) * 22 * su(1.6, 1, t) : 0, r = a.mal && t < 0.8 ? sin(t * 20) * 0.12 * (1 - t / 0.8) : 0.02 * sin(A * 1.7 + x); if (a.luz) resplandor(x, y - h * 0.5, h * 2.6, [1, 0.9, 0.5], 0.42 + 0.14 * sin(A * 4)); if (!sinSombra.includes(n)) somb(x, y, h, 0.4); trozo(P.id, x, y - b, h, { rot: r, emis: a.bien ? 0.7 : 0.4, esp }); };
    // al colocarlo ella: un aro de luz en cada sitio posible, y el animal en su mano
    const aro = (n) => { const [x, y, h] = P[n], late = f.pista === n; resplandor(x, y - h * 0.45, h * (late ? 2.6 : 1.7), late ? [1, 0.88, 0.45] : [0.7, 0.9, 1], late ? 0.75 + 0.18 * sin(A * 5) : 0.62 + 0.08 * sin(A * 2 + x)); trozo('aro', x, y - h * 0.45, h * 0.95, { py: 0.5, emis: 1, al: 0.95, tin: late ? [1, 0.88, 0.45] : BLANCO, rot: A * 0.15 }); };
    const L = Object.keys(f.an), detras = (n) => P[n][3]; L.filter(detras).forEach((n) => anima(n, f.an[n], P[n])); P.cosa(); L.filter((n) => !detras(n)).forEach((n) => anima(n, f.an[n], P[n])); f.sitios.forEach(aro);
    if (f.mano) { const m = f.mano, v2 = 1 - exp(-0.016 * 11); if (!m.coge) { m.x = mez(m.x, P.casa[0], v2); m.y = mez(m.y, P.casa[1], v2); somb(m.x, m.y, P.casa[2], 0.45); } trozo(P.id, m.x, m.y, P.casa[2] * (m.coge ? 1.12 : 1 + 0.03 * sin(A * 4)), { emis: 0.55, rot: m.coge ? 0.08 * sin(A * 7) : 0 }); }
  }, { par: null, an: {}, sitios: [], pista: null, mano: null, huellas: [], total: 8, base: suave ? [0.85, 0.9, 1] : [0.66, 0.74, 0.92], focos: [[560, 140, 430, 0.35, [0.7, 0.85, 1]], [500, 520, 330, 0.5, [1, 0.95, 0.82]]] });
  if (!await montaLamina(v, /^(espesura|hueco|a-frondoso|rama$|roca|u-lado|erizo|buho$|rana|ciervo|ardilla)/, f, { acto: 'animales', fase: 'escucha' })) return;
  const E = escala('animales', nivel), Q = distintas('animales', E.de([FACILES, MEDIAS, TODAS]), E.de([3, 4, 5])), pon = distintas('coloca', E.de([['dentro', 'arriba', 'delante'], ['dentro', 'encima', 'arriba', 'delante', 'detras', 'sobre', 'cerca', 'lejos'], Object.keys(DONDE).filter((n) => DONDE[n][2])]), E.de([1, 2, 3])); f.total = Q.length + pon.length;
  const premio = async (n, fallos, voz) => { const [x, y, h] = f.par[n]; s.fase = 'escucha'; f.an[n].luz = 1; f.baja = f.mueve = f.sube = null; brillos(f, x, y - h / 2, 26); son.brinco(); son.arpa(); suma(fallos ? 2 : 4); E.apunta(fallos); f.huellas.push(s.A + 0.6); await di(voz); if (!sigue(v)) return; await espera(0.7); f.par = f.pista = null; await espera(0.3); };
  await di('n36'); if (!sigue(v)) return;
  for (const sitio of Q) {
    const [cosa, voz, , no] = DONDE[sitio], P = LUGARES[cosa], otros = baraja(no).slice(0, 1 + floor(E.L)); f.par = P; f.busca = sitio; f.an = Object.fromEntries([sitio, ...otros].map((n) => [n, { t: -9 }])); son.brillo(); s.fase = 'juego'; manda(voz); let fallos = 0, ya = false;
    f.baja = (x, y) => { let b = null, d = 1e9; for (const n in f.an) { const [a, o, h] = P[n], r = hypot(a - x, o - h / 2 - y); if (r < max(48, h * 0.62) && r < d) { d = r; b = n; } } if (!b || ya) return; f.an[b].t = s.A; if (b === sitio) { ya = true; f.an[b].bien = 1; return; } f.an[b].mal = 1; son.no(); fallos++; if (fallos >= 2) { f.an[sitio].luz = 1; di('n48'); } else di('n47').then(() => { if (sigue(v) && !ya && f.par === P) di(voz); }); };
    await hasta(() => ya, v); if (!sigue(v)) return; await premio(sitio, fallos, 'n49'); if (!sigue(v)) return;
  }
  // y ahora los esconde ella
  await di('q-coloca'); if (!sigue(v)) return;
  for (const sitio of pon) {
    const [cosa, , voz, no] = DONDE[sitio], P = LUGARES[cosa], m = { x: P.casa[0], y: P.casa[1], coge: false }; Object.assign(f, { par: P, an: {}, pista: null, busca: sitio, sitios: [sitio, ...no], mano: m }); son.brinco(); s.fase = 'juego'; manda(voz); let fallos = 0, ya = false, desde = null;
    const suelta = (x, y) => { let b = null, d = 82; for (const n of f.sitios) { const [a, o, h] = P[n], r = hypot(a - x, o - h * 0.45 - y); if (r < d) { d = r; b = n; } } if (!b || ya) return; if (b === sitio) { ya = true; f.mano = null; f.sitios = []; f.an = { [sitio]: { t: s.A, bien: 1 } }; return; } son.no(); fallos++; if (fallos >= 2) { f.pista = sitio; di('n48'); } else di('casi').then(() => { if (sigue(v) && !ya && f.par === P) di(voz); }); };
    f.baja = (x, y) => { if (ya) return; quieta = 0; const h = P.casa[2]; if (hypot(m.x - x, m.y - h / 2 - y) < max(52, h * 0.7)) { m.coge = true; desde = [x, y]; } else suelta(x, y); };
    f.mueve = (x, y) => { if (m.coge) { m.x = x; m.y = y + P.casa[2] * 0.45; } }; f.sube = (x, y) => { if (!m.coge) return; m.coge = false; if (hypot(x - desde[0], y - desde[1]) > 24) suelta(x, y); };
    await hasta(() => ya, v); if (!sigue(v)) return; await premio(sitio, fallos, 'bien'); if (!sigue(v)) return;
  }
  son.fanfarria(); mision = null; await di('n50'); if (sigue(v)) await tapa();
}

// --- Prueba 4: la Araña Gigante. Unir los números en orden para volver a tejer la tela
// Cada tela, distinta: más larga según el nivel, empezando por otro número y, la última (en difícil o si va muy bien), hacia atrás. Devuelve los números en el orden en que se unen.
const tela = (i, L) => { const n = min(14, [4, 5, 6, 7, 8, 9, 10][min(6, floor(L * 2))] + i * 2); if (i === 2 && L >= 2) return Array.from({ length: min(10, n) }, (_, k) => min(10, n) - k); const de = i === 1 && L >= 1 ? una('tela', [2, 3, 4, 5, 6].filter((k) => k + n - 1 <= 15)) : 1; return Array.from({ length: n }, (_, k) => de + k); };
const vozNum = (k) => (k === 1 ? 'n91' : k > 10 ? `n${81 + k}` : NUM(k)), OJOS = [[247.5, 173, 6.6], [267.5, 173, 6.6], [236, 167, 3.9], [279.5, 167, 3.9], [236, 159, 2.9], [279.5, 159, 2.9], [246, 185, 2.8], [270, 185, 2.8]].map(([x, y, r]) => [(x - 31.2) / 452.4 - 0.5, (y - 57.7) / 277.6, r / 277.6]);
/** Un hilo de seda entre dos puntos de la lámina. */
const hilo = (x, y, u, v, g = 3, al = 1, tin = [0.86, 0.92, 1]) => { const d = hypot(u - x, v - y); if (d > 1) trozo('fila', (x + u) / 2, (y + v) / 2, g * 2.2, { w: d, py: 0.5, emis: 1, al, tin, rot: Math.atan2(y - v, u - x) }); };
/** La araña: `x`, `y` = dónde está el centro de sus ojos; `h`, su alto; `on`, cuántos ojos tiene encendidos. Los ojos se ven siempre. */
function pintaArana(a) {
  const { A } = s, h = a.h, w = h * T.ar.a, rot = (a.rot || 0) + 0.008 * sin(A * 0.9), top = a.y - 0.415 * h, c = cos(rot), q = sin(rot); pintaArana3D(a, rot);
  OJOS.slice(0, a.on).forEach(([ox, oy, r], i) => { const X = ox * w, Y = oy * h, x = a.x + X * c + Y * q * 1, y = top + Y * c - X * q, R = r * h, p = 1 - 0.95 * su(0.09, 0, abs(((A + i * 0.13) % 5.3) - 5.1)); trozo('punto', x, y, R * 4.6, { py: 0.5, emis: 1, al: 0.42 * a.al, tin: [1, 0.18, 0.12] }); trozo('punto', x, y, R * 2.7 * p, { w: R * 2.7, py: 0.5, emis: 1, al: a.al, tin: [1, 0.36, 0.2] }); trozo('punto', x - R * 0.3, y - R * 0.4, R * 0.75 * p, { py: 0.5, emis: 1, al: a.al, tin: [1, 0.9, 0.7] }); });
}
/** Dónde se cuelgan los nudos: alrededor del centro, sin pisarse, y no en fila: hay que buscar el número. */
function nudos(n) {
  const m = min(330, medio() - 38), fuera = n <= 6 ? n : Math.ceil(n * 0.62), P = []; for (let i = 0; i < n; i++) { const d = i < fuera, k = d ? fuera : n - fuera, a = (d ? i : i - fuera) / k * 6.283 - 1.3 + (d ? 0 : 0.4), r = d ? 1 : 0.44; P.push([500 + cos(a) * m * r, 385 + sin(a) * 215 * r * (n - fuera === 1 && !d ? 0 : 1)]); }
  let L = P; for (let t = 0; t < 40; t++) { L = baraja(P); if (L.every((p, i) => !i || hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) > 70)) break; } return L;
}
async function actoArana(v, nivel) {
  const a = { x: 500, y: 90, h: 10, on: 0, al: 0, emis: 0.05 }, j = { x: 500, y: 330, h: 64, al: 1 }, pa = [], el = { x: 500, y: 690, al: 0, n: 'atras' };
  const f = lamina('cueva', () => {
    const { A } = s; const [bx, by] = [500, 385], m = min(330, medio() - 38), R = f.red; for (let i = 0; i < 9; i++) { const g = i / 9 * 6.283 - 1.3; hilo(bx, by, bx + cos(g) * m * 1.5, by + sin(g) * 330, 1.5, 0.16 + 0.5 * R); if (R > 0) for (const r of [0.4, 0.7, 1]) { const g2 = g + 6.283 / 9; hilo(bx + cos(g) * m * r, by + sin(g) * 215 * r, bx + cos(g2) * m * r, by + sin(g2) * 215 * r, 2, 0.6 * R); } }
    if (a.al > 0.01) pintaArana(a);
    for (const p of pa) trozo('ar-pata', p.x, p.y, p.h, { esp: p.esp, emis: 0.03, rot: p.rot ?? 0 });
    const vib = A - f.vibra < 0.9 ? sin((A - f.vibra) * 60) * 5 * (1 - (A - f.vibra) / 0.9) : 0; f.hechos.forEach(([p, q]) => hilo(p[0], p[1] + vib, q[0], q[1] - vib, 3.4, 0.95)); if (f.tira) hilo(...f.tira, 3, 0.8, [1, 0.95, 0.75]);
    if (j.al > 0.01) { resplandor(j.x, j.y, j.h * 3.4, [1, 0.62, 0.2], (0.5 + 0.1 * sin(A * 2)) * j.al); trozo('joya', j.x, j.y, j.h, { py: 0.5, emis: 0.9, al: j.al, rot: 0.05 * sin(A * 1.6) }); }
    for (const q of f.nudos) { const k = su(0, 0.4, A - q.t0), late = q.k === f.toca && f.pista ? 1 : 0, y = q.y + vib * 0.5; if (late || q.ya) resplandor(q.x, y, late ? 130 + 20 * sin(A * 6) : 88, late ? [1, 0.88, 0.4] : [0.6, 0.85, 1], late ? 0.75 : 0.4); trozo(`nudo-${q.k}`, q.x, y, (q.k === f.toca && f.pista ? 72 + 5 * sin(A * 6) : 64) * k * f.nal, { py: 0.5, emis: q.ya ? 0.75 : 0.62, al: f.nal, tin: q.ya ? [1, 0.9, 0.6] : BLANCO }); }
    if (el.al > 0) suya(el.n, el.x, el.y, el.h ?? 170, { al: el.al, emis: 0.3 }); f.encima?.();
  }, { nudos: [], hechos: [], vibra: -9, toca: 0, red: 0, nal: 1, base: suave ? [0.72, 0.76, 0.92] : [0.4, 0.44, 0.6], luz: 1, focos: () => [[f.px ?? 500, f.py ?? 380, 230, s.fase === 'juego' ? 0.6 : 0.2, [1, 0.94, 0.8]], [j.x, j.y, 260, 0.5 * j.al, [1, 0.65, 0.3]], [600, 60, 380, 0.3, [0.7, 0.85, 1]]] });
  if (!await montaLamina(v, /^(cueva|ar$|ar-|joya|ella-(atras|sorpresa|alegre|frente))/, f, { acto: 'arana', fase: 'cine' })) return;
  // 🎬 La cueva
  Object.assign(el, { al: 1, y: 655 }); await escena(v, async (e) => {
    f.x = 500; f.y = 420; e.cam({ z: 1.35, y: 380 }, 4); await e.espera(0.6); await e.di('n56'); await e.va(el, { y: 632 }, 0.7); son.paso(); son.hilo(); f.vibra = s.A; await e.espera(1.5); await e.di('n57'); son.patas(5); await e.espera(1);
    if (!suave) { const p1 = { x: 500 - medio() * 0.6, y: -40, h: 760, esp: 1 }, p2 = { x: 500 + medio() * 0.62, y: -40, h: 760, esp: -1 }; pa.push(p1); await e.va(p1, { y: 660 }, 2.1); son.golpe(); s.tiembla = s.A; await e.espera(0.9); pa.push(p2); await e.va(p2, { y: 672 }, 1.6); son.golpe(); s.tiembla = s.A; el.n = 'sorpresa'; await e.espera(0.6); }
    Object.assign(a, { x: 500, y: 150, h: suave ? 190 : 420, al: 0.0 }); e.cam({ z: 1.15, y: suave ? 330 : 240 }, 2); e.va(a, { al: 1 }, 2.4).catch(() => {}); for (const n of suave ? [1, 2] : [1, 2, 4, 8]) { await e.espera(n > 2 ? 0.55 : 0.9); a.on = n; son.ojos(); suena('tambor', 0.45, 0.7); } await e.espera(0.4); await e.di('n58'); son.patas(8); await e.espera(0.6);
  }); if (!sigue(v)) return; pa.length = 0; Object.assign(f, { x: 500, y: 333, z: 1 }); el.al = 0; Object.assign(a, { x: 500, y: 150, h: suave ? 90 : 170, on: suave ? 2 : 8, al: suave ? 0.8 : 1 }); j.y = 385; j.h = 44;
  const E = escala('araña', nivel); let dados = 0, k = 0; const acerca = (cual, parte) => { dados++; k = (cual + parte) / 3; lleva3(a, { h: suave ? mez(90, 230, k) : mez(170, 760, k), y: suave ? mez(150, 160, k) : mez(150, 255, k), rot: (dados % 2 ? 1 : -1) * 0.03, emis: mez(0.05, 0.12, k) }, 0.9); son.patas(3 + floor(k * 5)); if (k > 0.35 && !suave) { son.golpe(); s.tiembla = s.A - 0.45; } };
  for (let i = 0; i < 3; i++) {
    const N = tela(i, E.L), de = N[0], atras = N[1] < de, fin = N.length; let va = 0, total = 0; const P = nudos(fin); Object.assign(f, { nudos: P.map(([x, y], q) => ({ x, y, k: N[q], t0: s.A + q * 0.07, ya: false })), hechos: [], toca: de, pista: false, nal: 1 }); let fallos = 0, ultimo = null, agarra = null; const el1 = (x, y) => f.nudos.find((q) => hypot(q.x - x, q.y - y) < 44);
    const une = (q) => { q.ya = true; if (ultimo) { f.hechos.push([[ultimo.x, ultimo.y], [q.x, q.y]]); acerca(i, va / (fin - 1)); } son.teje(q.k); di(vozNum(q.k)); brillos(f, q.x, q.y, 8, [0.8, 0.92, 1]); ultimo = q; f.toca = N[++va] ?? 0; f.pista = false; fallos = 0; quieta = 0; };
    f.baja = (x, y) => { f.px = x; f.py = y; const q = el1(x, y); if (!q) { if (ultimo) agarra = ultimo; return; } if (q === ultimo) { agarra = q; return; } if (q.ya) return; if (q.k === f.toca) { une(q); agarra = q; return; } fallos++; total++; f.vibra = s.A; son.hilo(); lleva3(a, { rot: x < 500 ? 0.16 : -0.16 }, 0.35); if (fallos >= 2) { f.pista = true; di('n63'); } else di(atras ? 'q-no-atras' : 'n62'); };
    f.mueve = (x, y) => { f.px = x; f.py = y; if (!agarra || !ultimo) return; const q = el1(x, y); if (q && q.k === f.toca) { une(q); agarra = q; } f.tira = va >= fin ? null : [ultimo.x, ultimo.y, x, y]; }; f.sube = () => { agarra = null; f.tira = null; };
    s.fase = 'juego'; const como = () => cadena([...(i === 0 || repes ? ['n59'] : []), ...(atras && repes ? ['q-atras'] : []), ...(de === 1 ? ['n60'] : ['q-empieza', vozNum(de)])], () => sigue(v) && f.toca === de);
    if (atras) { s.fase = 'escucha'; mision = null; f.toca = 0; await espera(0.6); await di('q-atras'); if (!sigue(v)) return; await di('q-mira'); for (const k of N.slice(0, 3)) { if (!sigue(v)) return; f.toca = k; f.pista = true; son.teje(k); await di(vozNum(k)); await espera(0.35); } if (!sigue(v)) return; f.toca = de; f.pista = false; await espera(0.3); s.fase = 'juego'; }
    ordena(como); await hasta(() => va >= fin, v); if (!sigue(v)) return; f.baja = f.mueve = f.sube = f.tira = null; s.fase = 'escucha'; await espera(0.9); E.apunta(total > 3 ? 2 : min(1, total)); suma(6); son.brillo(); await di(['n64', 'n65', 'bien'][i]); if (!sigue(v)) return; f.red = (i + 1) / 3; await lleva3(f, { nal: 0 }, 0.5); f.hechos = []; f.nudos = [];
  }
  // 🎬 Baja la cabeza hasta ella, se inclina y le da la joya
  mision = null; Object.assign(el, { al: 1, n: 'atras', y: 655, h: 175 }); await escena(v, async (e) => {
    j.al = 0; e.cam({ z: 1.1, y: 400 }, 1); son.latido(); await e.espera(1); son.latido(); await e.va(a, suave ? { y: 250, h: 330, rot: 0 } : { y: 345, h: 1250, rot: 0 }, 3.2); son.golpe(); s.tiembla = s.A; await e.espera(1.5); son.latido(); await e.espera(1.3); const g = { al: 0 }; f.encima = () => { if (g.al > 0) { trozo('ar-saluda', 500, 545, suave ? 330 : 470, { al: g.al, emis: 0.22, py: 0 }); suya(el.n, el.x, el.y, el.h, { al: 1, emis: 0.45 }); if (j.al > 0) { resplandor(j.x, j.y, 200, [1, 0.65, 0.25], 0.7); trozo('joya', j.x, j.y, j.h, { py: 0.5, emis: 1 }); } } };
    e.va(a, { al: 0 }, 1).catch(() => {}); lleva3(f, { luz: 1.7 }, 2); await e.va(g, { al: 1 }, 1.1); await e.di('n66'); Object.assign(j, { x: 560, y: 380, h: 50, al: 1 }); son.arpa(); await e.va(j, { x: 500, y: 455, h: 66 }, 1.8); el.n = 'alegre'; tiene = 2; joyasQue(2); son.fanfarria(); brillos(f, 500, 455, 50, [1, 0.7, 0.3], 1.4); await e.di('n67'); await e.espera(1);
  }); if (sigue(v)) { tiene = 2; await tapa(); }
}
