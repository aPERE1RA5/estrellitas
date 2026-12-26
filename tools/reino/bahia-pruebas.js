// Las cuatro pruebas de la Bahía que van en una lámina: el bote torcido (peso), el disfraz (escuchar), la contraseña (sílabas) y los huesos de Tres Dientes. El cañón va en su marco.
const NUM = (k) => `n${80 + k}`, BLANCO = [1, 1, 1];
/** Un dibujo de ella (o el de reserva, si no están los de la familia). */
const suya = (n, x, y, h, o = {}) => { if (o.sombra !== 0) somb(x, y, h * 0.42, 0.4 * (o.al ?? 1)); trozo(T[`ella-${n}`] ? `ella-${n}` : 'cuerpo', x, y, h, { emis: 0.3, ...o }); };
const cerca = (x, y, X, Y, r) => hypot(x - X, y - Y) < r;
/** Deja libres los toques de la lámina. */
const suelta3 = (f) => { f.baja = f.mueve = f.sube = null; };

// --- Prueba 1: el bote torcido. Se inclina de verdad según lo que pesa cada lado
const PESA = { saco: 1, cofre: 2, 'barril-c': 3 }, ALTO_C = { saco: 62, cofre: 56, 'barril-c': 76 };
const CARGAS = [ // por nivel: rondas de [lo que ya lleva a la izquierda, lo que hay en la orilla]
  [['s', 'ssss'], ['ss', 'ssss'], ['sss', 'sssss'], ['ssss', 'sssss']], [['ss', 'csss'], ['c', 'ssss'], ['cs', 'csss'], ['cc', 'cssss'], ['css', 'ccsss']], [['bs', 'ccss'], ['b', 'csss'], ['bc', 'bcsss'], ['cc', 'bsss'], ['bcs', 'bccs']], [['bb', 'cccs'], ['bcc', 'bbss'], ['bbs', 'bccs'], ['ccs', 'bcs']]], LETRA_C = { s: 'saco', c: 'cofre', b: 'barril-c' };
async function actoBote(v, nivel) {
  const E1 = escala('bote', nivel), b = { incl: 0, va: 0, x: 500, y: 500, w: 330, sale: 0, vela: 0 }, el = { n: 'senala', x: 330, y: 634, h: 178, al: 1 }; let cosas = [], mano = null, pista = 0, bal = { k: 0, d: 'cofre' };
  const X = () => 500, sitio = (i, lado) => { const f = i < 3 ? 0 : 1, j = i < 3 ? i : i - 3; return [lado * (34 + (f ? 20 : 0) + j * 40), f ? -46 : -24]; }, peso = (l) => cosas.filter((c) => c.lado === l).reduce((a, c) => a + PESA[c.id], 0), enBote = ([x, y]) => { const c = cos(b.incl), q = sin(b.incl); return [b.x + x * c + y * q, b.y + 30 + b.sube + (-x * q + y * c)]; };
  const orilla = (i, n) => { const a = min(medio() - 30, 330), x = X() + (n > 1 ? (i / (n - 1) - 0.5) * 2 : 0) * a * 0.92 + 20; return [x, 652 - (x - 200) * 0.045]; }; b.sube = 0;
  const donde = (c) => { if (c === mano) return [c.x, c.y]; if (c.lado) { const l = cosas.filter((q) => q.lado === c.lado && q !== mano); return enBote(sitio(l.indexOf(c), c.lado)); } const l = cosas.filter((q) => !q.fijo); return orilla(l.indexOf(c), l.length); };
  const f = lamina('cueva', () => {
    const { A } = s; b.sube = 3 * sin(A * 1.1); b.incl = mez(b.incl, b.va, 0.045); const giro = b.incl + 0.012 * sin(A * 0.9), dib = (c) => { const [x, y] = donde(c); c.px = mez(c.px ?? x, x, c === mano ? 1 : 0.22); c.py = mez(c.py ?? y, y, c === mano ? 1 : 0.22); if (!c.lado && c !== mano) somb(c.px, c.py, 60, 0.55); trozo(c.id, c.px, c.py, ALTO_C[c.id] * (c.lado ? b.w / 330 : 1), { rot: c.lado ? giro : 0, emis: 0.1 }); if (c.brilla && s.A - c.brilla < 2) resplandor(c.px, c.py - 26, 110, [1, 0.9, 0.5], 0.4); };
    for (let i = 0; i < 5; i++) trozo('punto', 200 + i * 150 + 30 * sin(A * 0.4 + i), 230 + 40 * sin(i * 2), 90, { w: 170, py: 0.5, al: 0.07 + 0.04 * sin(A * 1.3 + i), tin: [0.6, 1, 0.95], emis: 1 });
    trozo('punto', b.x, b.y + 16, 46, { w: b.w * 1.15, py: 0.5, al: 0.45, tin: [0, 0.12, 0.16] }); if (b.vela > 0) trozo('vela-b', b.x - 8, b.y - 34 + b.sube, 200 * b.vela, { rot: giro });
    // la barca por dentro, la carga metida en ella y, por delante, su costado: así va dentro de verdad
    const kb = b.w / 330; trozo('bote', b.x, b.y + 30 + b.sube, b.w * 0.319, { w: b.w, rot: giro }); const l = cosas.filter((c) => c.lado && c !== mano).sort((p, q) => donde(p)[1] - donde(q)[1]); for (const c of l) dib(c); if (el.enBote) suya('sentada', b.x + 66 * kb, b.y + (30 - 14) * 1 + b.sube, 118 * kb, { sombra: 0, rot: giro });
    trozo('bote-f', b.x, b.y + 30 + b.sube, b.w * 0.319, { w: b.w, rot: giro }); for (let i = 0; i < 8; i++) trozo('punto', b.x + (i - 3.5) * 46 * kb, b.y + 32 + 2 * sin(A * 1.7 + i), 26 * kb, { w: 84 * kb, py: 0.5, al: 0.9, tin: [0.2, 0.42, 0.42] }); for (let i = 0; i < 2; i++) { const t = (A * 0.35 + i / 2) % 1; trozo('punto', b.x, b.y + 30 + 12 * t, 7, { w: b.w * (0.95 + 0.3 * t), py: 0.5, al: 0.35 * (1 - t), tin: [0.8, 0.97, 0.95], emis: 0.5 }); }
    if (abs(b.incl) > 0.1) { const l = sign(b.va); trozo('salpica', b.x - l * 150, b.y + 26, 34 + 8 * sin(A * 8), { py: 0.4, al: 0.7 }); }
    if (!el.enBote) { const x = 500 - medio() * (medio() > 400 ? 0.8 : 0.72); suya(mano ? 'piensa' : el.n, x, 648, el.h, { al: el.al, esp: mano || el.n !== 'senala' ? 1 : -1 }); }
    for (const c of cosas) if (!c.lado && c !== mano) dib(c); if (mano) dib(mano);
    if (bal.k > 0.01) { const y = 250, k = bal.k, X0 = 500; trozo('lisa', X0, y + 116, 250, { w: 300, al: 0.6 * k, tin: [0.05, 0.12, 0.2] }); trozo('balanza', X0, y + 100, 190, { al: k, emis: 0.5 }); const n = bal.d === 'cofre' ? 2 : 3; trozo(bal.d, X0 - 66, y + 62, 40, { al: k, emis: 0.5 }); for (let i = 0; i < n; i++) trozo('saco', X0 + 66 + (i - (n - 1) / 2) * 24, y + 62, 32, { al: k, emis: 0.5 }); }
  }, { base: [1.02, 1.02, 1.02], z: 1.22, y: 420 });
  if (!await montaLamina(v, /^(cueva|bote|bote-f|vela-b|saco|cofre$|barril-c|balanza|salpica|ella-)/, f, { acto: 'bote', fase: 'saluda' })) return;
  for (let ronda = 0; ronda < 3; ronda++) {
    const [izq, pie] = una(`bote${floor(E1.L)}`, E1.de(CARGAS)); cosas = [...[...izq].map((c) => ({ id: LETRA_C[c], lado: -1, fijo: 1 })), ...baraja([...pie]).map((c) => ({ id: LETRA_C[c], lado: 0 }))]; const mide = () => { const d = peso(1) - peso(-1); b.va = -lim(d * 0.055, -0.2, 0.2); return d; }; mide(); son.crujido(); son.agua();
    let fallos = 0, toques = 0, hecho = false, desde = s.A, dicho9 = false; await espera(0.5); if (!sigue(v)) return; s.fase = 'juego'; manda(ronda ? 'n15' : 'n8'); mision = 'n8';
    f.baja = (x, y) => { let m = null; for (const c of cosas) { if (c.fijo) continue; const d = hypot(x - c.px, y - (c.py - ALTO_C[c.id] / 2)); if (d < 52 && (!m || d < m[0])) m = [d, c]; } if (!m) return; mano = m[1]; mano.dx = mano.px - x; mano.dy = mano.py - y; mano.x = mano.px; mano.y = mano.py; mano.de = [x, y, s.A]; mano.era = mano.lado; mano.lado = 0; mide(); suena('cesta', 0.8); };
    f.mueve = (x, y) => { if (mano) { mano.x = x + mano.dx; mano.y = y + mano.dy - 10; } };
    f.sube = () => { if (!mano) return; const c = mano, toque = hypot(c.x - c.px, c.y - c.py) < 3 && s.A - c.de[2] < 0.35 && cerca(c.x - c.dx, c.y - c.dy + 10, c.de[0], c.de[1], 14); mano = null; c.lado = toque ? (c.era ? 0 : 1) : c.y < b.y + 62 && abs(c.x - b.x) < b.w * 0.62 ? 1 : 0; if (cosas.filter((q) => q.lado === 1).length > 6) c.lado = 0; toques++; desde = s.A; const d = mide(); if (c.lado) { suena('golpe', 0.4, 1.3); son.agua(); } else suena('toque', 0.7); if (d > 0 && c.lado) { fallos++; s.tiembla = s.A - 0.4; if (!hablando || fallos === 1) di('n10'); } else if (!dicho9 && ronda === 0 && c.lado && d) { dicho9 = true; di('n9'); } };
    s.sol = () => { const d = peso(1) - peso(-1), l = cosas.filter((c) => !c.fijo && (d < 0 ? !c.lado && PESA[c.id] <= -d : c.lado)).sort((a, b) => PESA[b.id] - PESA[a.id])[0] || (d < 0 && cosas.find((c) => c.lado === 1)); if (mano || !d || !l) return; f.baja(l.px, l.py - 30); if (l.fijo || !mano) return; f.mueve(l.era ? 500 : b.x + 60, l.era ? 680 : b.y - 40); f.sube(); };
    const ayuda = async () => { if (E1.L < 1 && !cosas.some((c) => c.id !== 'saco')) { di('n11'); return; } for (const [d, n] of [['cofre', 'n12'], ['barril-c', 'n13']]) { if (!cosas.some((c) => c.id === d)) continue; bal.d = d; await lleva3(bal, { k: 1 }, 0.5); await di(n); await espera(0.6); await lleva3(bal, { k: 0 }, 0.4); } };
    while (sigue(v) && !hecho) { await espera(0.12); if (mano || !toques) { if (!toques && s.A - desde > 18) { desde = s.A; const c = cosas.find((q) => !q.fijo); if (c) c.brilla = s.A; } continue; } const d = peso(1) - peso(-1); if (d === 0 && s.A - desde > 1.1) hecho = true; else if (d < 0 && s.A - desde > 9 && !pista) { pista = 1; di('n11'); } else if (d !== 0 && s.A - desde > 20) { pista = 0; desde = s.A; fallos++; await ayuda(); const c = cosas.find((q) => (d < 0 ? !q.lado && !q.fijo && PESA[q.id] <= -d : q.lado === 1)); if (c) c.brilla = s.A; } }
    if (!sigue(v)) return; suelta3(f); s.fase = 'escucha'; mision = null; E1.apunta(fallos); son.bien(); brillos(f, b.x, b.y - 40, 26); suma(fallos ? 2 : 4); await di('n14'); await espera(0.5); if (!sigue(v)) return; for (const c of cosas) if (c.lado === 1) c.lado = 0; if (ronda < 2) { cosas = []; await espera(0.4); }
  }
  await escena(v, async (e) => { cosas = cosas.filter((c) => c.lado); el.n = 'alegre'; suena('tela', 1); await e.va(b, { vela: 1 }, 1.1); await e.di('n16'); son.salta(); el.enBote = true; b.va = 0; son.agua(); await e.espera(0.6); e.va(b, { x: 200, w: 170, y: 440 }, 3.2).catch(() => {}); e.cam({ x: 300, z: 1.25, y: 360 }, 3); await e.espera(2.8); }); if (sigue(v)) await tapa();
}
const sign = Math.sign;

// --- Prueba 2A: el disfraz. Pulgas lo dice todo de una vez, y ella se viste de memoria
// Dónde va cada cosa en su cuerpo (medido en `ella-corre1`, que mira de frente): [x, y, alto], en fracciones de su altura
// (de momento, sobre `ella-sentada`, que está quieta y de frente; con las láminas AJ-69…71 cada prenda vendrá dibujada en su sitio)
const ROPA = { 'somb-n': [0, 0.1, 0.29], 'somb-r': [0, 0.1, 0.29], 'pan-r': [0, 0.415, 0.2], 'pan-l': [0, 0.415, 0.2], parche: [-0.052, 0.243, 0.085], bigote: [0.004, 0.317, 0.055], aro: [0.1, 0.33, 0.06], fajin: [0.012, 0.555, 0.2] };
const PEDIDOS = { g4: ['somb-n', 'parche', 'bigote'], g5: ['somb-r', 'pan-r', 'parche'], g6: ['somb-n', 'pan-l', 'bigote', 'aro'] };
async function actoDisfraz(v, nivel) {
  const el = { n: 'sentada', x: 500, y: 625, h: 430, cara: [] }, pu = { n: 'pulgas-saluda', al: 1 }, lo = { al: 0, t: 0, x: 0, y: 0, mira: null }, puesto = new Set(); let guia = null, modo = 'viste', piel = 0;
  const lado = (i) => [500 + (i % 2 ? 1 : -1) * min(195, medio() - 48), 160 + floor(i / 2) * (medio() > 330 ? 118 : 104)], ORDEN = ['somb-n', 'somb-r', 'pan-r', 'pan-l', 'parche', 'bigote', 'aro', 'fajin'], PINT = ['cicatriz', 'barba', 'pecas'];
  const enElla = (n) => { const [x, y, h] = ROPA[n]; return [el.x + x * el.h, el.y - (1 - y) * el.h + h * el.h * 0.5, h * el.h]; }, vuelo = {};
  const f = lamina('camarote', () => {
    const { A } = s; const px = 500 - (medio() > 330 ? 330 : 172), py = medio() > 330 ? 632 : 655; somb(px, py, 110); trozo(pu.n, px, py, medio() > 330 ? 330 : 190, { emis: 0.25, rot: 0.015 * sin(A * 2) }); if (modo === 'viste') { pu.x = px; pu.y = py - 100; if (!hablando && s.fase === 'juego') resplandor(px, py - 120, 120 + 14 * sin(A * 3), [1, 0.9, 0.6], 0.2); }
    suya(el.n, el.x, el.y, el.h, { emis: 0.4 }); if (T['ella-sentada']) for (const n of el.cara) { const [x, y, h] = { cicatriz: [0.055, 0.29, 0.07], barba: [0.004, 0.375, 0.13], pecas: [0.004, 0.282, 0.05] }[n]; trozo(n, el.x + x * el.h, el.y - (1 - y) * el.h, h * el.h, { emis: 0.4, py: 0.5 }); }
    if (modo !== 'paseo') for (const n of ['fajin', 'pan-r', 'pan-l', 'aro', 'bigote', 'parche', 'somb-n', 'somb-r']) { const i = ORDEN.indexOf(n), k = vuelo[n] = mez(vuelo[n] ?? 0, puesto.has(n) ? 1 : 0, 0.2); if (modo === 'pinta' && k < 0.5) continue; const [a, b] = lado(i), [x, y, h] = enElla(n), H = n === 'bigote' || n === 'parche' ? 44 : 82; if (k < 0.5) { trozo('punto', a, b + 4, 112, { w: 118, py: 0.5, al: 0.5, tin: [0.12, 0.07, 0.03] }); } const gu = guia === n; if (gu) resplandor(mez(a, x, k), mez(b, y - h / 2, k), 150, [1, 0.88, 0.4], 0.7); const mal = lo.mira === n; trozo(n, mez(a, x, k), mez(b + H / 2, y, k), mez(H * (1 + 0.03 * sin(A * 2 + i)), h, k), { emis: 0.35, rot: mal ? 0.12 * sin(A * 9) : 0 }); }
    if (modo === 'pinta') PINT.forEach((n, i) => { const x = 500 + (i - 1) * 118, y = 560 + 18; trozo('ficha', x, y, 108 + (el.cara.includes(n) ? 0 : 3 * sin(A * 3 + i)), { py: 0.5, emis: 0.35 }); trozo(n, x, y, 56, { py: 0.5, emis: 0.5 }); if (el.cara.includes(n)) trozo('aro2', x, y, 106, { py: 0.5, emis: 1, tin: [1, 0.85, 0.4] }); });
    if (modo === 'pinta') { const x = 500 + min(195, medio() - 48), y = 330; resplandor(x, y, 170 + 20 * sin(A * 4), [1, 0.9, 0.5], 0.35); trozo('espejo', x, y + 85, 170, { emis: 0.4 }); }
    if (lo.al > 0.01) trozo(floor(A * 7) % 2 || lo.quieto ? 'loro-v' : 'loro', lo.x, lo.y, lo.quieto ? 90 : 100, { al: lo.al, esp: lo.esp ?? 1, rot: lo.quieto ? 0.25 : 0.1 * sin(A * 6), py: 0.5, emis: 0.3 });
  }, { base: [1.02, 0.97, 0.92], focos: [[350, 280, 320, 0.35, [1, 0.72, 0.4]]] });
  if (!await montaLamina(v, /^(camarote|pulgas|loro|somb-|pan-|parche|bigote$|aro$|fajin|ficha|espejo|cicatriz|barba|pecas|ella-)/, f, { acto: 'disfraz', fase: 'saluda' })) return;
  const rondas = { facil: ['g4'], normal: ['g4', 'g5'], dificil: ['g5', 'g6'] }[nivel];
  for (const [r, voz] of rondas.entries()) {
    const pide = PEDIDOS[voz]; let fallos = 0, ultimo = 0, revisa = false; puesto.clear(); pu.n = 'pulgas-calla'; s.fase = 'escucha'; if (!r) await di('n22'); if (!sigue(v)) return; mision = voz; await di(voz); if (!sigue(v)) return; pu.n = 'pulgas-saluda'; s.fase = 'juego';
    f.baja = (x, y) => { if (revisa) return; let m = null; ORDEN.forEach((n, i) => { const [X, Y] = puesto.has(n) ? (([a, b, h]) => [a, b - h / 2])(enElla(n)) : lado(i), d = hypot(x - X, y - Y); if (d < (puesto.has(n) ? 44 : 62) && (!m || d < m[0])) m = [d, n]; }); if (!m) { if (cerca(x, y, pu.x, pu.y, 95)) { pu.n = 'pulgas-calla'; di(voz).then(() => { pu.n = 'pulgas-saluda'; }); return; } return; } const n = m[1]; ultimo = s.A; lo.mira = guia = null; if (puesto.has(n)) { puesto.delete(n); suena('tela', 0.6, 0.9); return; } const par = { 'somb-n': 'somb-r', 'somb-r': 'somb-n', 'pan-r': 'pan-l', 'pan-l': 'pan-r' }[n]; if (par) puesto.delete(par); puesto.add(n); suena('tela', 0.9, 1.1); suena('toque', 0.5); };
    s.sol = () => { const n = pide.find((q) => !puesto.has(q)); if (!revisa && n) f.baja(...lado(ORDEN.indexOf(n))); };
    let bien = false; while (!bien) {
      await hasta(() => puesto.size >= pide.length && s.A - ultimo > 1.6 && !hablando, v); if (!sigue(v)) return; revisa = true; const mal = [...puesto].find((n) => !pide.includes(n)) || pide.find((n) => !puesto.has(n)); Object.assign(lo, { al: 1, quieto: false }); suena('aleteo', 1); const t0 = s.A; s.pasa2 = 1; while (sigue(v) && s.A - t0 < 1.7) { const a = (s.A - t0) / 1.7 * 6.28 - 1.57; lo.x = el.x + cos(a) * 150; lo.y = el.y - el.h * 0.72 + sin(a) * 46; lo.esp = sin(a) < 0 ? 1 : -1; await espera(0.02); }
      if (!sigue(v)) return; if (!mal) { bien = true; break; } fallos++; const [x, y] = enElla(puesto.has(mal) ? mal : 'pan-r'); Object.assign(lo, { quieto: true, x: x + 95, y: y - 60, esp: -1, mira: puesto.has(mal) ? mal : null }); suena('cuervo', 0.5, 1.5); await di('g7'); if (!sigue(v)) return; pu.n = 'pulgas-calla'; const dice = di(voz); if (fallos > 1) { for (const n of pide) { guia = n; suena('ojos', 0.7); await espera(1.1); } guia = null; } await dice; pu.n = 'pulgas-saluda'; lleva3(lo, { al: 0 }, 0.6); ultimo = s.A; for (const n of [...puesto]) if (!pide.includes(n)) puesto.delete(n); revisa = false; ultimo = s.A + 1;
    }
    lleva3(lo, { al: 0 }, 0.5); suelta3(f); son.bien(); brillos(f, el.x, el.y - el.h * 0.6, 30); suma(fallos ? 2 : 5); await espera(0.9); if (!sigue(v)) return; if (r < rondas.length - 1) await espera(0.4);
  }
  // se pinta la cara: aquí todo vale
  mision = null; modo = 'pinta'; f.cx = 0; lleva3(f, { y: 300 }, 0.8); lleva3(el, { h: 520, y: 700 }, 0.8); await di('g8'); if (!sigue(v)) return; s.fase = 'juego'; mision = 'g8'; let ya = false; const de = s.A; f.baja = (x, y) => { PINT.forEach((n, i) => { if (cerca(x, y, 500 + (i - 1) * 118, 578, 62)) { el.cara = el.cara.includes(n) ? el.cara.filter((q) => q !== n) : [...el.cara, n]; suena('deslizar', 0.35, 1.8); piel = s.A; if (el.cara.includes(n)) { brillos(f, 500 + (i - 1) * 118, 578, 8); suma(1); } } }); if (cerca(x, y, 500 + min(195, medio() - 48), 330, 95) && s.A - de > 1) ya = true; };
  await hasta(() => ya || (piel && s.A - piel > 9) || s.A - de > 30, v); if (!sigue(v)) return; mision = null; suelta3(f); s.fase = 'saluda'; son.risas(); son.arpa(); brillos(f, 500, 300, 36); s.disfraz = 1; await espera(1.2); if (sigue(v)) await tapa();
}

// --- Prueba 2B: la contraseña de los golpes. Una palabra pirata, y un golpe por cada trozo
const CLAVES = [[['z2', 2, 'g11'], ['z3', 2, 'g12'], ['z4', 3, 'g13'], ['z5', 2, 'g14']], [['z5', 2, 'g14'], ['z6', 3, 'g15'], ['z7', 4, 'g16'], ['z4', 3, 'g13']], [['z8', 1, 'g17'], ['z9', 3, 'g18'], ['z10', 5, 'g19'], ['z7', 4, 'g16']], [['z8', 1, 'g17'], ['z10', 5, 'g19'], ['z7', 4, 'g16'], ['z9', 3, 'g18']]];
async function actoPuerta(v, nivel) {
  const E1 = escala('silabas', nivel), ce = [0, 0, 0], ojos = { abre: 0, n: 'cz1', y: 0 }, golpes = [], pu = { n: 'pulgas-calla' }, el = { n: 'piensa' }; let puerta = 0, cuenta = 0, pista = 0; const AL = [500, 505, 132];
  const f = lamina('puerta', (f, e) => {
    const { A } = s; // la mirilla: se asoman los ojos de la Zurda
    if (ojos.abre > 0.01) { const [x0, y0] = aPx(352, 238), [x1, y1] = aPx(648, 300), al = (y1 - y0) * ojos.abre; gl.enable(gl.SCISSOR_TEST); gl.scissor(x0 * res, (HH - (y0 + y1) / 2 - al / 2) * res, (x1 - x0) * res, al * res); trozo(ojos.n, 500 + 26 * sin(A * 0.7), 372 + ojos.y + (T[ojos.n] ? 76 : 0), 290, { emis: 0.42, rot: ojos.n === 'cz2' ? 0.03 * sin(A * 30) : 0 }); gl.disable(gl.SCISSOR_TEST); empiezaCapas(); for (const x of [383, 420, 578, 614]) trozo('lisa', x, 302, 70, { w: 9, tin: [0.34, 0.32, 0.31] }); }
    ce.forEach((k, i) => { const x = 642, y = 372 + i * 78; trozo(k > 0.5 ? 'cerrojo-a' : 'cerrojo', x, y + 32, 64, { rot: 0.04 * sin(k * PI) }); if (k > 0 && k < 1) resplandor(x, y, 120, [1, 0.9, 0.5], 0.6 * sin(k * PI)); });
    const la = pista ? 0.5 + 0.5 * sin(A * 5) : 0; if (la) resplandor(AL[0], AL[1] - 60, 190, [1, 0.88, 0.45], 0.5 * la); trozo('aldaba', AL[0], AL[1], AL[2], { emis: 0.15, rot: s.A - (f.llama ?? -9) < 0.5 ? 0.1 * sin((s.A - f.llama) * 25) : 0 });
    for (const g of golpes) { const t = A - g.t; if (t < 0.9) { trozo('aro2', g.x, g.y, 60 + 170 * t, { py: 0.5, al: 1 - t / 0.9, emis: 1, tin: [1, 0.9, 0.55], rot: t }); } }
    for (let i = 0; i < cuenta; i++) resplandor(500 + (i - (cuenta - 1) / 2) * 34, 345, 34, [1, 0.88, 0.5], 0.9);
    const m = min(195, medio() - 60); suya(el.n, 500 - m * 0.62, 652, 215, { emis: 0.35 }); somb(500 - m - 12, 655, 70); trozo(pu.n, 500 - m - 12, 655, 205, { emis: 0.25 }); if (puerta) trozo('lisa', 500, 667, 667, { w: 2400, al: puerta, emis: 1, tin: [1, 0.86, 0.6] });
  }, { base: [0.72, 0.68, 0.72], focos: [[500, 268, 190, 0.5, [1, 0.85, 0.65]], [148, 230, 300, 0.75, [1, 0.75, 0.42]], [852, 230, 300, 0.75, [1, 0.75, 0.42]], [500, 420, 300, 0.35, [1, 0.8, 0.6]]] });
  if (!await montaLamina(v, /^(puerta|cz|cerrojo|aldaba|pulgas-(calla|saluda)|ella-)/, f, { acto: 'puerta', fase: 'escucha' })) return;
  const toc = (x = 500 + (random() - 0.5) * 120, y = 400 + (random() - 0.5) * 60) => { golpes.push({ x, y, t: s.A }); if (golpes.length > 8) golpes.shift(); suena('golpe', 0.7, 1.25); suena('pisada', 0.5, 1.4); s.tiembla = s.A - 0.72; };
  await espera(0.4); await di('g9'); if (!sigue(v)) return; const ej = di('g10'); await espera(1.15); toc(470); await espera(0.55); toc(530); await ej; if (!sigue(v)) return; pu.n = 'pulgas-calla'; suena('chirrido', 0.7); await lleva3(ojos, { abre: 1 }, 0.25); await di('z1'); if (!sigue(v)) return;
  for (let r = 0; r < 3; r++) {
    const lista = E1.de(CLAVES), [voz, n, trozos] = una(`clave${floor(E1.L)}`, lista.filter((q) => !f.dichas?.includes(q[0]))) || lista[0]; (f.dichas ||= []).push(voz); let fallos = 0, bien = false; if (!r) { await di('n23'); if (!sigue(v)) return; }
    ojos.n = 'cz1'; await di(voz); if (!sigue(v)) return; mision = async () => { if (!r) await di('n23'); await di(voz); };
    while (!bien) {
      cuenta = 0; pista = 0; let acaba = false, ult = s.A; s.fase = 'juego'; f.baja = (x, y) => { if (cerca(x, y, AL[0], AL[1] - 58, 62) && cuenta) { f.llama = s.A; suena('clonc', 0.6, 1.4); acaba = true; return; } if (x < 270 || x > 730 || y < 200 || y > 590 || cuenta > 7) return; cuenta++; ult = s.A; toc(x, y); };
      s.sol = () => { if (cuenta < n) f.baja?.(400, 420); else f.baja?.(AL[0], AL[1] - 58); }; await hasta(() => { pista = cuenta && s.A - ult > 1.8; return acaba || (cuenta && s.A - ult > 9); }, v); if (!sigue(v)) return; suelta3(f); s.fase = 'escucha'; pista = 0; await espera(0.5); if (cuenta === n) { bien = true; break; }
      fallos++; ojos.n = 'cz2'; son.grunido(); await di('z11'); if (!sigue(v)) return; ojos.n = 'cz1'; cuenta = 0; if (fallos > 1) { pu.n = 'pulgas-calla'; const d = di(trozos); for (let i = 0; i < n; i++) { await espera(i ? 0.75 : 0.25); toc(500 + (i - (n - 1) / 2) * 50, 400); cuenta = i + 1; } await d; await espera(0.4); cuenta = 0; pu.n = 'pulgas-calla'; } else await di(voz); if (!sigue(v)) return;
    }
    E1.apunta(fallos); mision = null; ojos.n = 'cz3'; suena('clac', 1); lleva3(ce, { [r]: 1 }, 0.6); suma(fallos ? 2 : 4); son.bien(); await espera(0.8); cuenta = 0; await di(r < 2 ? 'z12' : 'z13'); if (!sigue(v)) return;
  }
  el.n = 'alegre'; pu.n = 'pulgas-saluda'; suena('chirrido', 1, 0.7); suena('portazo', 0.6, 0.7); await lleva3(f, { z: 1.5, y: 400 }, 1.2); if (sigue(v)) await tapa();
}

// --- Prueba 3: Tres Dientes se desmonta. Siete huesos, cada uno en su sitio (las medidas, de la hoja AJ-11: 1000 × 1333)
const HUESOS = { craneo: ['t3', 'n28'], columna: ['t4', 'n29'], costillas: ['t5', 'n30'], pelvis: ['t6', 'n31'], humero: ['t7', 'n32'], femur: ['t8', 'n33'], tibia: ['t9', 'n34'] };
async function actoHuesos(v, nivel) {
  const E1 = escala('huesos', nivel), K = 0.385, X0 = () => 500 - 500 * K, Y0 = 110, CAJA = { craneo: [369, 46, 605, 357], costillas: [299, 365, 701, 686], pelvis: [347, 699, 652, 887], humero: [190, 398, 343, 608], femur: [319, 800, 419, 1030], tibia: [313, 1031, 399, 1190], columna: [451, 349, 550, 759] };
  const facil = E1.L < 1, extras = E1.L >= 2, que = facil ? ['craneo', 'costillas', 'pelvis', 'femur'] : Object.keys(HUESOS), casa = (n) => { const [a, b, c, d] = CAJA[n]; return [X0() + (a + c) / 2 * K, Y0 + d * K, (d - b) * K]; }, el = { n: 'rodillas' }, td = { habla: 0, suelta: 0 };
  let piezas = [], mano = null, pide = null, brilla = null; const sueltas = baraja([...que, ...(extras ? ['remo', 'jarra', 'silla'] : [])]);
  const suelo = (i, n) => { const m = min(medio() - 40, 430), iz = i % 2 ? 1 : -1, q = floor(i / 2); return medio() > 330 ? [500 + iz * (210 + (q % 2) * 105), 432 + q * 48] : i < (n > 7 ? 6 : 4) ? [500 + iz * (118 + (q % 2) * 48), 420 + q * 52] : [500 + (i - (n > 7 ? 6 : 4) - (n > 7 ? 1.5 : 1)) * 62, 612]; }; // de pie, los últimos van abajo, entre ella y Pulgas
  piezas = sueltas.map((n, i) => { const [x, y] = suelo(i, sueltas.length), h = CAJA[n] ? (CAJA[n][3] - CAJA[n][1]) * K : { remo: 130, jarra: 66, silla: 96 }[n]; return { n, x: 500 + (random() - 0.5) * 60, y: 300, i, a: x, b: y, h, rot: (random() - 0.5) * 6, puesto: CAJA[n] ? 0 : -1 }; }); const cab = piezas.find((p) => p.n === 'craneo');
  const dibH = (p, x, y, o = {}) => { const [n, k] = CAJA[p.n] ? [`h-${p.n}`, 1] : [p.n, 1]; trozo(n, x, y, p.h * k * (p === mano ? 1.12 : 1), { py: 0.5, emis: 0.35, ...o }); };
  const f = lamina('cocina', () => {
    const { A } = s; trozo('punto', 500, 560, 130, { w: 420, py: 0.5, al: 0.3, emis: 1, tin: [0.6, 0.78, 1] });
    if (!facil || true) for (const n of que) { const p = piezas.find((q) => q.n === n), [x, y, h] = casa(n), hueco = E1.L < 2 || brilla === n || (mano && mano.n === n && E1.L < 2); if (p.puesto < 1 && hueco) { trozo(`h-${n}`, x, y, h, { al: brilla === n ? 0.7 + 0.3 * sin(A * 6) : 0.55, tin: brilla === n ? [1, 0.85, 0.4] : [0.04, 0.07, 0.14], emis: 1 }); if (n === 'humero' || n === 'femur' || n === 'tibia') trozo(`h-${n}`, 1000 - x, y, h, { esp: -1, al: 0.35, tin: [0.04, 0.07, 0.14], emis: 1 }); } }
    const pn = (n) => piezas.find((q) => q.n === n)?.puesto === 1, todo = td.entero; if (todo > 0) { trozo('h-resto', 500, Y0 + 1294 * K, (1294 - 398) * K, { w: 942 * K, al: todo, emis: 0.3 }); }
    for (const n of ['columna', 'pelvis', 'costillas', 'humero', 'femur', 'tibia', 'craneo']) if (pn(n)) { const p = piezas.find((q) => q.n === n), [x, y] = casa(n); dibH(p, x, y - p.h / 2, { rot: 0.02 * sin(A * 2 + x) }); if (['humero', 'femur', 'tibia'].includes(n)) dibH(p, 1000 - x, y - p.h / 2, { esp: -1 }); } else if (todo > 0 && !que.includes(n)) { const [x, y, h] = casa(n); trozo(`h-${n}`, x, y, h, { al: todo, emis: 0.3 }); if (['humero', 'femur', 'tibia'].includes(n)) trozo(`h-${n}`, 1000 - x, y, h, { esp: -1, al: todo, emis: 0.3 }); }
    { const an = medio() > 330, k = an ? 1 : 0.6, m = an ? min(medio() - 60, 400) : medio() - 50; suya(el.n, 500 - m, 664, (el.n === 'rodillas' ? 158 : 225) * k); somb(500 + m, 660, 90 * k); trozo(T['pulgas-calla'] ? 'pulgas-calla' : 'pulgas', 500 + m, 662, 228 * k, { emis: 0.25 }); }
    for (const p of piezas) { if (p.puesto === 1) continue; if (p !== mano) { if (!p.no) [p.a, p.b] = suelo(p.i, piezas.length); p.x = mez(p.x, p.a, 0.09); p.y = mez(p.y, p.b, 0.09); p.rot *= 0.94; } if (p !== mano) somb(p.x, p.y + p.h * 0.42, p.h * 0.8, 0.35); const hab = p === cab && td.habla ? 0.09 * abs(sin(A * 13)) : 0; dibH(p, p.x, p.y - hab * 20, { rot: p.rot + (p === cab ? 0.05 * sin(A * 1.3) + hab : 0) + (p.no > 0 ? 0.3 * sin(A * 20) : 0) }); if (p.no) p.no = max(0, p.no - 0.03); }
    if (mano) dibH(mano, mano.x, mano.y);
  }, { base: [0.72, 0.8, 1], focos: [[500, 330, 330, 0.55, [0.7, 0.85, 1]]] });
  if (!await montaLamina(v, /^(cocina|h-|remo$|jarra|silla|pulgas-(calla|saluda)|ella-)/, f, { acto: 'huesos', fase: 'escucha' })) return; for (let i = 0; i < 6; i++) suena('toc', 0.7, 0.9 + i * 0.07, 0.1 + i * 0.1);
  const habla = async (n) => { td.habla = 1; await di(n); td.habla = 0; }; await espera(0.9); await habla('t2'); if (!sigue(v)) return; await di('n27'); if (!sigue(v)) return; let fallos = 0;
  const orden = facil ? [null] : baraja(que); // en fácil, el que quiera; si no, los pide por su nombre
  for (const n of orden) {
    pide = n; if (n) { mision = () => habla(HUESOS[n][0]); await habla(HUESOS[n][0]); if (!sigue(v)) return; } else mision = 'n27'; s.fase = 'juego'; let malos = 0; s.sol = () => { const p = piezas.find((q) => q.puesto === 0 && (!pide || q.n === pide)); if (!p || mano || !f.baja || s.fase !== 'juego') return; const [x, y, h] = casa(p.n); f.baja(p.x, p.y); if (!mano) return; f.mueve(x + (mano.dx ? -mano.dx : 0), y - h / 2 - (mano.dy || 0)); f.sube(); };
    await new Promise((ok) => {
      const lista = () => (facil ? que.every((q) => piezas.find((p) => p.n === q).puesto === 1) : piezas.find((p) => p.n === n).puesto === 1);
      f.baja = (x, y) => { if (s.fase !== 'juego') return; let m = null; for (const p of piezas) { if (p.puesto === 1) continue; const d = hypot(x - p.x, y - p.y); if (d < max(48, p.h * 0.55) && (!m || d < m[0])) m = [d, p]; } if (m) { mano = m[1]; mano.dx = mano.x - x; mano.dy = mano.y - y; suena('toc', 0.8, 1.2); if (brilla && brilla !== mano.n) brilla = null; } };
      f.mueve = (x, y) => { if (mano) { mano.x = x + mano.dx; mano.y = y + mano.dy; } };
      f.sube = async () => {
        if (!mano) return; const p = mano, sitio = que.map((q) => { const [x, y, h] = casa(q), l = ['humero', 'femur', 'tibia'].includes(q); return [min(hypot(p.x - x, p.y - (y - h / 2)), l ? hypot(p.x - 1000 + x, p.y - (y - h / 2)) : 1e9), q]; }).sort((a, b) => a[0] - b[0])[0]; mano = null; if (sitio[0] > 75) return;
        const [x, y] = casa(sitio[1]); if (sitio[1] === p.n && (!pide || pide === p.n)) { p.puesto = 1; brilla = null; suena('clac', 1, 1.2); son.brillo(); brillos(f, x, y - p.h / 2, 18); suma(malos ? 1 : 2); if (facil) { di(HUESOS[p.n][1]); } if (lista()) { suelta3(f); s.fase = 'escucha'; ok(); } return; }
        // se equivoca: el hueso se queda puesto un momento y se ve qué pasa
        malos++; fallos++; s.fase = 'escucha'; p.a = x; p.b = y - 30; p.no = 1; suena('crujido', 0.6, 1.3); const [ax, by] = suelo(sueltas.indexOf(p.n), sueltas.length); await espera(0.5); await habla(CAJA[p.n] ? 't10' : 't11'); if (!sigue(v)) return ok(); p.a = ax; p.b = by; if (malos > 1) { brilla = pide || p.n; await di(HUESOS[brilla][1]); } if (!sigue(v)) return ok(); s.fase = 'juego';
      }; hasta(() => false, v).then(ok);
    }); if (!sigue(v)) return; if (n) { await di(HUESOS[n][1]); if (!sigue(v)) return; }
  }
  E1.apunta(fallos > que.length ? 2 : fallos); mision = null; suelta3(f); s.fase = 'escucha'; await lleva3(td, { entero: 1 }, 0.8); if (!sigue(v)) return; son.bien(); await espera(0.4); el.n = 'sorpresa'; suena('voz2', 0.5, 1.2); await espera(0.6); el.n = 'alegre'; suena('risa', 0.8); suma(4); await habla('t12'); if (sigue(v)) await tapa();
}
