// El Palacio, del túnel de las armaduras al jefe. Va detrás de palacio.js (monta.mjs).
// Los tramos y las pruebas acaban siempre en la pared del fondo (z = PARED), cada uno con lo suyo delante.
const FUERA = Symbol('fuera');
/** Lleva los valores `d` de `o` a su sitio en `t` segundos (hasta que cambie la escena). */
const lleva3 = (o, d, t, lineal) => new Promise((r) => { s.tw = s.tw.filter((w) => w.o !== o || !Object.keys(d).some((k) => k in w.d)); s.tw.push({ o, d, de: Object.fromEntries(Object.keys(d).map((k) => [k, o[k] ?? (/^(al|alto|anchoK|esp)$/.test(k) ? 1 : 0)])), t: 0, dura: QUIETO ? 0.01 : t, lineal, r }); });
/** Una escena de película con lo que ya hay en pantalla: bandas negras y ⏭. Si la pasa, se deja a medias y sigue lo de después. */
async function escena(v, guion) {
  const de = s, f = {}; let fuera = false; const ok = () => { if (fuera || !sigue(v) || s !== de) throw FUERA; }; s.fase = 'cine'; document.body.classList.add('cine'); $('pasa').hidden = false; $('mandos').hidden = true;
  $('pasa').onclick = () => { fuera = true; hablando?.(); calla(); };
  Object.assign(f, { espera: async (t) => { const fin = s.A + t; await hasta(() => fuera || s !== de || s.A >= fin, v); ok(); }, di: async (n) => { await di(n); ok(); }, va: async (...a) => { await Promise.race([lleva3(...a), hasta(() => fuera || s !== de, v)]); ok(); } });
  try { await guion(f); } catch (e) { if (e !== FUERA) throw e; }
  if (!sigue(v) || s !== de) return; s.tw = []; document.body.classList.remove('cine'); $('pasa').hidden = true; $('mandos').hidden = false;
}

const dibujoDe = (id) => (T[`o-${id}`] ? `o-${id}` : id), dimeCosa = (id) => di(DATOS.voz[`o-${id}`] ? `o-${id}` : `n-${id}`);
const caben = (n, w, h) => min(h, w / T[n].a);
/** Un dibujo suelto que se puede mover: { t: 'adorno', id, x, y, z, h, … }. */
Object.assign(PINTA, {
  adorno: (o) => { if (o.sombra) sombra(o.x, o.z, o.sombra); const h = o.h * (o.alto ?? 1); pinta(o.id, o.x, o.y + (o.bota ? abs(sin(s.A * o.bota + o.x)) * 0.12 : 0), o.z, h, { w: o.h * T[o.id].a * (o.anchoK ?? 1), esp: o.esp ?? 1, rot: (o.rot ?? 0) + (o.mece ? o.mece * sin(s.A * 1.7 + o.x) : 0), al: o.al ?? 1, emis: o.emis ?? 0, py: o.py ?? 0, onda: o.onda ?? 0 }); },
  // El arco con sus dos armaduras: `o.k` = 0 las lanzas arriba, 1 cruzadas en aspa cerrando el paso. Al bajar, el mango pasa por detrás de la armadura; el puño, siempre por delante
  arco: (o) => { const h = 5.1, k = o.k || 0, y = 2.605, tiembla = o.avisa ? 0.02 * sin(s.A * 55) : 0; pinta('sombra', 0, 0, o.z, 0.9, { w: 5, py: 0.5, plano: true }); pinta('arco-sin', 0, -0.03, o.z, h); for (const l of [-1, 1]) {
    pinta('arco-lanza', 0, 0, o.z + (k > 0.25 ? 0.12 - 0.02 * l : -0.08 - 0.02 * l), 5.02, { py: 0.433, ox: l * 0.87, oy: y, rot: l * (0.515 + 1.9 * k) + tiembla, emis: 0.12 * k + (o.avisa ? 0.15 : 0) });
    if ((o.avisa || k > 0.02) && !suave) for (const q of [-0.045, 0.045]) pinta('punto', l * 1.28 + q * 1.6, 3.18, o.z - 0.16, 0.12, { py: 0.5, emis: 1, al: 0.95, tin: [1, 0.8, 0.25] }); }
    pinta('arco-mano', 0, -0.03, o.z - 0.2, h); },
  armadura: (o) => { sombra(o.x, o.z, 0.55); pinta('armadura', o.x, 0, o.z, 2.5, { esp: o.x < 0 ? 1 : -1 }); },
  achis: (o) => { const t = s.A - (o.sale || 1e9), k = t > 0 && t < 1.6; sombra(o.x, o.z, 0.6); pinta(k ? 'achis' : 'armadura', o.x, 0, o.z, 2.5, { esp: -1, rot: k ? -0.08 * sin(t * 9) * (1.6 - t) : 0 }); },
  tela2: (o) => { const k = o.quema ? su(0, 1.1, s.A - o.quema) : 0; for (const [x, y, h, r] of [[0, 2, 3.7, 0], [-0.4, 1.4, 2.6, 0.5], [0.5, 2.6, 2.5, -0.4]]) pinta('telarana', x, y, o.z, h * (1 + 0.15 * k), { py: 0.5, w: h, rot: r + 0.02 * sin(s.A + x), al: 0.95 * (1 - k), emis: 0.45 + 0.5 * k, tin: [1, 1 - 0.35 * k, 1 - 0.7 * k] }); },
  gemela: (o) => { const h = 2.2; pinta('punto', o.x, 1.2, o.z, 2.8, { w: 1.6, py: 0.5, emis: 1, al: o.on || s.fase !== 'velas' ? 0 : 0.28 + 0.12 * sin(s.A * 4), tin: [1, 0.85, 0.5] }); PINTA.vela(o); if (s.fase === 'velas') tocables.push([o.x, h * 0.6, o.z, 0.9, () => { if (o.on) return; o.on = s.A; son.llama(); chispas(o.x, 2.1, o.z, 14, { c: [1, 0.75, 0.3] }); suma(1); }]); },
});
const hileras = (z0, z1, xs, salta = () => false) => { const r = []; let n = 0; for (let z = z0; z < z1; z += 1.8) { const k = n++ % 7, c = floor(n / 7) % xs.length; if (k < 4 && !salta(z)) r.push({ t: 'estrella', x: xs[c], z, y: 0.55 }); } return r; };

// --- Tramo 2: el túnel de las armaduras
// Cada pareja cruza las lanzas cuando ella se acerca y las sube al rato. Hay que esperar y pasar cuando están arriba; si va contra ellas, la echan para atrás. Nunca bajan con ella debajo.
const LANZAS = { facil: { abajo: 1.7, arriba: 3.4 }, normal: { abajo: 2, arriba: 2.5 }, dificil: { abajo: 2.2, arriba: 1.8 } };
async function actoTunel(v, nivel) {
  const N = LANZAS[nivel], G = [57, 65, 73, 82, 90, 98].map((z) => ({ t: 'arco', z, k: 0, avisa: 0, t0: 0, ve: 0 }));
  if (!await monta(v, /^(arco-|armadura|achis|agujero|mesa|cortina|c-puerta)/, { z: 51, acto: 'tunel', ancho: 0.5, tinta: [0.015, 0.03, 0.04], cosas: [...G, ...[[61, -1], [69, 1], [77, -1], [86, 1], [94, -1]].map(([z, l]) => ({ t: 'armadura', x: l * 2.75, z })), ...fondoFalta(), { t: 'achis', x: 2.1, z: 102 }, { t: 'tela2', z: 81.8 }, { t: 'gemela', x: -1.75, z: 80.6, on: 0 }, { t: 'gemela', x: 1.75, z: 80.6, on: 0 }, ...hileras(54, 100, [-0.4, 0, 0.4], (z) => abs(z - 81) < 3.5)] })) return;
  const una = s; let toc = 0, golpes = 0;
  const baja = (o) => { o.t0 = s.A; o.va = 1; lleva3(o, { k: 1 }, 0.24, true); son.clonc(); chispas(0, 1.5, o.z - 0.2, 10, { c: [1, 0.85, 0.5] }); }, sube = (o) => { o.t0 = s.A; o.va = 0; lleva3(o, { k: 0 }, 0.45); son.crujido(); };
  s.alAvanzar = (dt) => {
    const { A } = s; for (const o of G) {
      const d = o.z - s.z; if (o.pasada || (o.z === 82 && s.cosas.some((c) => c.t === 'tela2'))) continue; // la de la telaraña, cuando ya no está
      if (d < -1.3) { o.pasada = 1; o.avisa = 0; suma(o.dado ? 1 : 2); son.brillo(); setTimeout(() => s === una && baja(o), 350 / PRISA); continue; } // ha pasado: las cruzan detrás de ella
      if (!o.ve) { if (d < 4.6) { o.ve = 1; baja(o); } continue; }
      if (o.va) { if (A - o.t0 > N.abajo) sube(o); } else { const t = A - o.t0, bajo = d < 1 && d > -1.3; o.avisa = t > N.arriba - 0.7 && !bajo ? 1 : 0; if (t > N.arriba && !bajo) { o.avisa = 0; baja(o); } }
      if (o.k > 0.45 && d > -0.2 && d < 0.62 && s.fase === 'paseo') { // contra las lanzas: ¡clonc!, y un par de pasos atrás
        o.dado = 1; s.fase = 'susto'; s.susto = A; s.vel = 0; s.tiembla = A; son.clonc(); son.tropiezo(); chispas(s.x, 1.2, s.z + 0.3, 16, { c: [1, 0.85, 0.5] }); lleva3(s, { z: o.z - 1.9 }, 0.35); if (golpes++ < 3) di('tu6'); setTimeout(() => { if (s === una && s.fase === 'susto') s.fase = 'paseo'; }, 1300 / PRISA); }
    }
    const ac = s.cosas.find((o) => o.t === 'achis'); if (ac && !ac.sale && ac.z - s.z < 5) { ac.sale = A; s.susto = A; son.achis(); son.clonc(); chispas(ac.x - 0.4, 2, ac.z - 0.2, 16, { tex: 'punto', c: [0.8, 0.85, 0.95], tam: 0.16 }); setTimeout(() => s === una && di('tu4'), 1500 / PRISA); }
    if (s.fase === 'paseo' && s.z < 78 && s.vel > 1 && A > toc + 9) { toc = A; son.crujido(); }
  };
  destapa(); manda('tu5'); await espera(0.4); await llega(77.6, v); if (!sigue(v)) return;
  s.fase = 'velas'; s.meta = 0; s.marco = { z: 81, ancho: 2.7, alto: 2.2, y: 2 }; s.clara = 0.35; manda('tu2'); const velas = s.cosas.filter((o) => o.t === 'gemela'), t0 = s.A; let avisa = 0;
  await hasta(() => { if (s.A > t0 + 16 + 14 * avisa && !velas.every((o) => o.on)) { avisa++; const o = velas.find((q) => !q.on); if (avisa > 1) { o.on = s.A; son.llama(); } else di('tu2'); } return velas.every((o) => o.on); }, v); if (!sigue(v)) return;
  await espera(0.5); if (!sigue(v)) return; const w = s.cosas.find((o) => o.t === 'tela2'); w.quema = s.A; son.llama(); son.sube(); for (let i = 0; i < 4; i++) chispas((i - 1.5) * 0.7, 1 + random() * 2.4, 81.6, 12, { c: [1, 0.7, 0.3] }); suma(3); s.celebra = s.A; await espera(1.3); if (!sigue(v)) return;
  s.cosas = s.cosas.filter((o) => o !== w); s.marco = null; s.focoA = 0; s.clara = 0; s.celebra = -9; manda('tu3').then(() => { if (sigue(v) && mision === 'tu3' && s.fase === 'paseo') di('pen-apagad'); }); await llega(104.6, v); if (!sigue(v)) return; await espera(0.4); await tapa();
}

// --- Prueba 2: ¿qué se han llevado? (el juego «¿Qué falta?»). Tizón hace tres trastadas: se lleva una cosa, deja una de más y cambia dos de sitio
const MESA_COSAS = ['tetera', 'paraguas', 'violin', 'copa', 'farol', 'regadera', 'sombrero', 'jarron', 'candelabro', 'arpa'], FALTA = [[4, 3], [4, 3], [5, 3], [6, 3], [6, 4, 1], [7, 4, 1], [7, 4, 1]]; // por medio nivel: cuántas en la mesa, cuántas para elegir y si además cambian de sitio
const sitioMesa = (i, n) => 0.45 + (i - (n - 1) / 2) * min(0.86, 4.7 / n), MESA_Z = PARED - 1;
/** Lo que hay delante de la pared del fondo: ya se ve desde el túnel, así que no aparece de repente. */
const fondoFalta = () => [{ t: 'mesa', z: MESA_Z }, { t: 'puertecita', x: 2.3, z: PARED - 0.2, h: 1.95 }, { t: 'adorno', id: 'cortina', x: 2.45, y: 0, z: PARED - 0.35, h: 3.5, anchoK: 1.1, cortina: 1, onda: 0.03 }];
PINTA.mesa = (o) => {
  if (!s.pt) { pinta('sombra', 0.45, 0, o.z, 1.2, { w: 6, py: 0.5, plano: true }); pinta('mesa', 0.45, -0.03, o.z, 1.45, { w: 5.3 }); return; }
  const q = s.pt, { A } = s, k = 1 - s.apagon, n = q.mesa.length, toca = s.fase === 'toca' && q.modo !== 'falta'; pinta('sombra', 0.45, 0, o.z, 1.2, { w: 6, py: 0.5, plano: true }); pinta('mesa', 0.45, -0.03, o.z, 1.45, { w: 5.3 });
  q.mesa.forEach((c, i) => { if (!c) return; const d = dibujoDe(c.id), h = caben(d, min(0.8, 4.4 / n), 0.92), x = c.x ??= sitioMesa(i, n), t = A - c.sale; if (t < 0) return; const e = su(0, 0.35, t); const no = A - (c.no ?? -9), z = no < 0.7 ? sin(no * 26) * 0.08 * (1 - no / 0.7) : 0, luz = c.ok || (q.pista && q.son?.includes(c.id));
    if (luz || toca) pinta('punto', x, 1.22 + h * 0.5, o.z - 0.01, luz ? 1.5 : 1.05, { py: 0.5, emis: 1, al: (luz ? 0.65 + 0.15 * sin(A * 5) : 0.2) * k, tin: luz ? [1, 0.86, 0.5] : [0.8, 0.75, 1] }); pinta(d, x + z, 1.22 + (c.y ?? 0), o.z - 0.02, h * e, { emis: 0.45 * k, bri: 0.08 * k, al: c.al ?? 1, rot: 0.02 * sin(A * 1.1 + i) }); if (toca) tocables.push([x, 1.22 + h * 0.5, o.z, min(0.5, 2.4 / n), () => q.elige(c)]); });
  if (q.hueco !== null && s.apagon < 0.5) { const x = q.hx, a = q.pista ? 0.6 + 0.2 * sin(A * 5) : 0.22; pinta('punto', x, 1.62, o.z - 0.03, 1.1, { w: 0.9, py: 0.5, emis: 1, al: a, tin: [1, 0.86, 0.5] }); if (q.pista) { const d = dibujoDe(q.era); pinta(d, x, 1.22, o.z - 0.04, caben(d, min(0.8, 4.4 / n), 0.92), { emis: 0.9, al: 0.35 + 0.2 * sin(A * 4) }); } }
};
PINTA.opciones = (o) => { const q = s.pt; q.ops.forEach((c, i) => {
  const n = q.ops.length, d = dibujoDe(c.id), t = s.A - c.sale; if (t < 0) return; const x = c.x ?? (i - (n - 1) / 2) * 1.3, y = c.y ?? 3.2 + 0.05 * sin(s.A * 1.8 + i * 2), e = su(0, 0.4, t) * (c.va ? 1 : 1), no = s.A - (c.no ?? -9), z = c.no && no < 0.7 ? sin(no * 26) * 0.1 * (1 - no / 0.7) : 0, br = q.pista && c.id === q.era;
  pinta('punto', x, y, o.z, 1.75, { w: 1.7, py: 0.5, emis: 1, al: (br ? 0.6 + 0.15 * sin(s.A * 5) : 0.26) * e, tin: br ? [1, 0.86, 0.5] : [0.8, 0.75, 1] }); pinta(d, x + z, y, o.z - 0.01, caben(d, 1.05, 1.05) * e, { py: 0.5, emis: 0.65, bri: 0.1, rot: 0.04 * sin(s.A * 1.3 + i) });
  if (s.fase === 'toca') tocables.push([x, y, o.z, 0.62, () => q.elige(c)]);
}); };
async function actoFalta(v, nivel) {
  const E = escala('mesa', nivel), modos = ['falta', ...baraja(['sobra', 'cambio'])]; if (!await monta(v, /^(mesa|jarron|arpa|cortina|tizon|c-puerta)/, { z: 104.6, acto: 'falta', tinta: [0.02, 0.015, 0.03] })) return;
  const q = s.pt = { total: 3, modo: 'falta', son: [], velas: [], abre: 0, mesa: [], ops: [], hueco: null, hx: 0, era: '', pista: false, elige: () => {} }; s.cosas = [...fondoFalta(), { t: 'opciones', z: PARED - 1.9 }];
  destapa(); s.marco = { ancho: 3.7, alto: 2.78, y: 2.6 }; s.clara = 1; s.tope = PARED - 1.2; s.sola = true; s.meta = -2.55; di('fl1'); await hasta(() => s.z > s.tope - 0.15, v); if (!sigue(v)) return; s.sola = false;
  let ojos = null;
  for (const [i, modo] of modos.entries()) {
    const [n, ops, mueve] = E.fino(FALTA), usa = baraja(distintas('mesa', MESA_COSAS, n)), fuera = MESA_COSAS.filter((c) => !usa.includes(c)), bien = []; let fallos = 0; Object.assign(q, { modo, ops: [], hueco: null, pista: false, son: [] }); s.fase = 'escucha';
    q.mesa = usa.map((id, k) => ({ id, sale: s.A + 0.18 * k })); son.brinco(); await hasta(() => !hablando, v); if (i) await di('fl2'); await espera(2.4 + 0.45 * n); if (!sigue(v)) return;
    // se va la luz: algo aletea en la oscuridad
    lleva3(s, { apagon: 1 }, 0.35); son.apaga(2); await espera(0.55); if (!sigue(v)) return; son.aleteo(); ojos = { t: 'ojos2', z: PARED - 2.2, x: -3, y: 2.6 }; if (!suave) { s.cosas.push(ojos); lleva3(ojos, { x: 3, y: 2 }, 1.5); } di('pen-risa'); await espera(1.9); if (!sigue(v)) return; s.cosas = s.cosas.filter((o) => o !== ojos);
    const k = floor(random() * n), recoloca = (l) => { l.forEach((c) => { c.x = undefined; }); q.mesa = l; }; let voz = 'fl3', ayuda = 'fl4';
    if (modo === 'falta') { q.son = [usa[k]]; q.era = usa[k]; q.hx = sitioMesa(k, n); q.mesa[k] = null; if (mueve) recoloca(baraja(q.mesa.filter(Boolean))); else q.hueco = k; }
    else if (modo === 'sobra') { const mas = una('sobra', fuera), l = [...q.mesa]; l.splice(floor(random() * (n + 1)), 0, { id: mas, sale: -9 }); q.son = [mas]; recoloca(mueve ? baraja(l) : l); voz = 'fl-sobra'; ayuda = 'fl-esta'; }
    else { const a = floor(random() * n), b = (a + 1 + floor(random() * (n - 1))) % n, l = [...q.mesa]; [l[a], l[b]] = [l[b], l[a]]; q.son = [l[a].id, l[b].id]; recoloca(l); voz = 'fl-cambio'; ayuda = 'fl-estas'; }
    await lleva3(s, { apagon: 0 }, 0.35); if (!sigue(v)) return; await hasta(() => !hablando, v); if (!sigue(v)) return;
    if (modo === 'falta') q.ops = baraja([q.era, ...baraja(fuera).slice(0, ops - 1)]).map((id, j) => ({ id, sale: s.A + 0.15 * j })); s.fase = 'toca'; manda(voz);
    const enseña = () => { q.pista = true; if (modo === 'falta') q.hueco ??= 0; di(ayuda); };
    q.elige = (c) => { if (bien.length === q.son.length || bien.includes(c)) return; quieta = 0; if (q.son.includes(c.id)) { bien.push(c); c.ok = 1; if (bien.length < q.son.length) son.brillo(); return; } fallos++; c.no = s.A; son.no(); if (fallos > 1) enseña(); else di('casi'); };
    const t0 = s.A; await hasta(() => { if (s.A > t0 + 40 && !q.pista) enseña(); return bien.length === q.son.length; }, v); if (!sigue(v)) return;
    s.fase = 'escucha'; mision = null; E.apunta(fallos); son.brillo(); const [b1, b2] = bien;
    if (modo === 'falta') { dimeCosa(b1.id); q.ops = [b1]; b1.x = 0; b1.y = 3.2; lleva3(b1, { x: q.hx, y: 1.7 }, 0.6); }
    else if (modo === 'sobra') { dimeCosa(b1.id); q.hx = b1.x; b1.y = 0; b1.al = 1; lleva3(b1, { y: 1.6, al: 0 }, 0.8); }
    else { di('bien'); q.hx = (b1.x + b2.x) / 2; for (const [c, x] of [[b1, b2.x], [b2, b1.x]]) lleva3(c, { x }, 0.6); }
    await espera(0.65); if (!sigue(v)) return; q.velas.push(s.A); son.llama(); suma(2); chispas(q.hx, 1.7, MESA_Z, 16); q.pista = false; await espera(1.2); if (!sigue(v)) return;
  }
  // 🎬 El cuervo: era Tizón, y se le cae la llave de la puerta
  q.ops = []; q.hueco = null; son.fanfarria(); s.celebra = s.A; suma(5); await di('fl5'); if (!sigue(v)) return; const cu = { t: 'adorno', modo: 'vuela', get id() { return this.modo === 'vuela' ? 'tizon-v' + (1 + floor(s.A * 11) % 6) : this.modo === 'viene' ? 'tizon-f' + (1 + floor(s.A * 8) % 4) : this.modo; }, x: -4.4, y: 3.6, z: PARED - 2.6, h: 1.2, rot: 0, emis: 0.25 }, ll = { t: 'adorno', id: 'o-llave', x: -4, y: 3.4, z: PARED - 2.65, h: 0.75, rot: 1.2, emis: 0.7 }, co = s.cosas.find((o) => o.cortina); s.celebra = -9;
  await escena(v, async (e) => {
    s.cosas.push(cu, ll); s.marco = { ancho: 2.6, alto: 1.9, y: 3, x: -0.6, v: 2.6 }; son.aleteo(); e.va(ll, { x: 2.2, y: 2.4 }, 1.9).catch(() => {}); di('ti-mio'); s.marco = { ancho: 2.4, alto: 1.7, y: 2.7, x: 1.5, v: 2 }; await e.va(cu, { x: 2.5, y: 2.6 }, 1.9);
    son.plof(); s.tiembla = s.A; di('ti-uf'); chispas(2.6, 2.8, PARED - 2.7, 14, { tex: 'punto', c: [0.2, 0.18, 0.25], tam: 0.2 }); cu.modo = 'tizon'; cu.h = 0.95; cu.z = PARED - 0.45; s.marco = { ancho: 2.2, alto: 1.5, y: 2.45, x: 2, v: 2.4 }; e.va(cu, { x: 2.5, y: 1.85, rot: 0.22 }, 0.6).catch(() => {}); tira(co); await e.va(ll, { y: 0.55, x: 1.2, rot: 5.4 }, 0.7); son.brillo(); await e.espera(0.5); await e.di('tz1'); cu.modo = 'tizon-pena'; cu.rot = 0; cu.h = 0.85; await e.di('pen-tizon');
    son.aleteo(); { const pl = { t: 'pluma', x: 2.4, y: 2.5, z: PARED - 0.5, t0: s.A, h: 0.2 }; s.cosas.push(pl); } cu.modo = 'viene'; cu.h = 1.5; cu.y = 1.5; e.va(cu, { x: 1.1, y: 4.4, z: s.z - 2.4 }, 1.5).catch(() => {}); s.marco = { ancho: 3.5, alto: 2.78, y: 2.6 }; await e.va(ll, { x: s.x + 0.3, y: 1.4, h: 0.6, rot: 6.28 }, 1); son.sube(); await e.espera(0.5);
  }); if (!sigue(v)) return; s.cosas = s.cosas.filter((o) => o !== cu && o !== ll && o.t !== 'opciones'); chispas(s.x + 0.3, 1.4, s.z, 14); s.marco = { ancho: 3.5, alto: 2.78, y: 2.6 };
  const me = s.cosas.find((o) => o.t === 'mesa'); if (me) { son.crujido(); s.cosas = s.cosas.filter((o) => o !== me); chispas(0.4, 1, MESA_Z, 24, { tam: 0.25 }); } await secreta(v); if (!sigue(v)) return; await cruzaPuerta(v, null);
}
/** La cortina se descuelga: cae entera, cada vez más deprisa, y queda tendida en el suelo a un lado, sin tapar la puertecita. */
const tira = (o) => { o.t = 'cae'; o.t0 = s.A; };
PINTA.cae = (o) => { const t = s.A - o.t0, y = -4.2 * t * t, k = lim((t - 0.75) / 0.25); if (k < 1) pinta('cortina', o.x, y, o.z, o.h, { w: o.h * T.cortina.a * o.anchoK, rot: -0.25 * t, onda: 0.12 }); if (k > 0) pinta('cortina', 0.55, 0, PARED - 1.05, 2.7, { w: 1.5, py: 0.5, plano: true, rot: 1.45, al: k }); };
/** La pluma de Tizón: se le cae al irse y se queda enganchada en la puertecita, como si la señalara. */
PINTA.pluma = (o) => { const t = s.A - o.t0, k = lim(t / 2.8), m = (1 - k) * sin(t * 2.6), x = mez(o.x, 2.12, k) + 0.4 * m, y = mez(o.y, 1.2, k); pinta('punto', x, y, o.z, 0.7, { py: 0.5, emis: 1, al: 0.16 + 0.08 * sin(s.A * 3), tin: [0.7, 0.75, 1] }); pinta('pluma', x, y, o.z - 0.02, o.h, { py: 0.5, emis: 0.45, rot: mez(0.1, 0.85, k) + 0.7 * m + 0.05 * k * sin(s.A * 1.7) }); };
PINTA.ojos2 = (o) => ojitos((l) => { const y = o.y + 0.2 * sin(s.A * 9); pinta('punto', o.x + l, y, o.z, 0.5, { py: 0.5, emis: 1, tin: [1, 0.9, 0.35] }); pinta('punto', o.x + l, y, o.z - 0.01, 0.16, { py: 0.5, tin: [0, 0, 0.02] }); }, 1, 0.24);

// --- Tramo 3: la sala de los fantasmas
PINTA.fantasma = (o) => { const x = o.x + (o.cruza ? 0 : 0.25 * sin(s.A * 0.9 + o.z)), y = o.y + 0.14 * sin(s.A * 1.6 + o.z), al = 0.9 * (o.z < s.z - 0.3 ? mez(0.9, 0.25, lim((s.z - o.z) / 1.5)) : 1) * (o.cruza ? su(3.6, 2.6, abs(x)) : 1) * (1 - su(0, 0.7, s.A - (o.adios || 1e9))); pinta(o.pilla ? 'f-tapa' : o.id, x, y, o.z, o.h, { esp: o.esp ?? 1, al, emis: 0.42, onda: 0.05 * sin(s.A * 2 + o.z), rot: o.pilla ? 0.05 * sin(s.A * 16) : 0.03 * sin(s.A * 1.2) }); };
PINTA.amigo = (o) => { const h = o.sigue ? 0.8 : 0.95; if (!o.sale && !o.sigue) { if (abs(sin(s.A * 0.8)) > 0.5) pinta('mini-asoma', o.x - 0.55, 0.75, o.z, 0.9, { emis: 0.4, al: 0.95 }); return; } pinta('punto', o.x, o.y + 0.35, o.z, 1.9, { py: 0.5, emis: 1, al: 0.35, tin: [0.8, 0.9, 1] }); pinta(o.sigue ? (s.vel > 0.5 ? 'mini-espalda' : 'mini') : 'mini', o.x, o.y + 0.08 * sin(s.A * 2.4), o.z - 0.01, h, { emis: 0.6, rot: 0.06 * sin(s.A * 1.8) }); };
async function actoFantasmas(v) {
  const F = [[58, 'f-susto'], [66, 'f-risa'], [75, 'f-lazo'], [92, 'f-susto'], [99, 'f-risa']];
  if (!await monta(v, /^(f-|mini|cortina|reloj|sillon|jarron|libros|arpa|mesita)/, { z: 50, acto: 'fantasmas', tinta: [0.03, 0.02, 0.08], cosas: [...F.map(([z, id], i) => ({ t: 'fantasma', id, z, x: (i % 2 ? 1 : -1) * 4.4, y: 0.9, h: 2, cruza: i % 2 ? -1 : 1, esp: i % 2 ? -1 : 1 })), { t: 'fantasma', id: 'f-lazo', z: 63, x: 2.5, y: 1.6, h: 1.8 }, { t: 'fantasma', id: 'f-risa', z: 81, x: -2.4, y: 1.5, h: 1.8 }, { t: 'fantasma', id: 'f-susto', z: 96, x: 2.4, y: 1.5, h: 1.9 },
    ...[[54, -2.7, 'reloj', 2.9], [60, 2.7, 'jarron', 1.7], [70, -2.7, 'sillon', 1.6], [78, -2.7, 'mesita', 1.6], [88, 2.8, 'libros', 1.1], [94, -2.7, 'arpa', 2.2], [101, 2.7, 'reloj', 2.9]].map(([z, x, id, h]) => ({ t: 'mueble', id, x, z, h, toca: -9 })), { t: 'mueble', id: 'cortina', x: 2.75, z: 85, h: 3.6, toca: -9, secreta: 1 }, { t: 'amigo', x: 2.6, y: 0.5, z: 84.9 }, ...[[52, 2.5], [57, -2.6], [68, 2.6], [73, -2.6], [80, 2.6], [90, -2.6], [97, -2.6], [103, 2.5]].map(([z, x]) => ({ t: 'vela', x, z, on: 0, luz: 0 })), ...hileras(53, 104, [0, -1.1, 1.1])] })) return;
  const am = s.cosas.find((o) => o.t === 'amigo'), co = s.cosas.find((o) => o.secreta), una = s; let dicho = 0;
  s.alAvanzar = (dt) => {
    for (const o of s.cosas) { if (o.t !== 'fantasma') continue; const d = o.z - s.z; if (o.cruza && d < 11 && d > -2 && !o.pilla) { o.x += o.cruza * dt * 1.5; if (!o.uh) { o.uh = 1; if (o.z < 60) di('fa-uh'); else son.uuh(); } } if (!o.pilla && d > 1 && d < 13 && ledan(o.x, o.y + 1.2, o.z) > 0.72 && abs(o.x) < 3) { o.pilla = s.A; son.risas(); suma(1); if (dicho++ === 0) di('fa-ay'); setTimeout(() => { if (s === una) o.adios = s.A; }, 2200 / PRISA); } }
    s.cosas = s.cosas.filter((o) => o.t !== 'fantasma' || !(o.adios && s.A - o.adios > 0.8));
    if (!am.sigue && !am.sale && s.z > 74 && !am.avisa) { am.avisa = 1; di('fa2'); }
    if (!am.sale && !am.sigue && (co.toca > 0 && s.A - co.toca < 1)) { am.sale = s.A; son.brillo(); suma(3); di('fa-amigo').then(() => { if (s === una) { am.sigue = 1; di('fa3'); } }); }
    if (!am.sale && !am.sigue && s.z < 84 && s.z > 78 && s.vel < 0.1 && abs(sin(s.A * 0.5)) > 0.995) co.toca = max(co.toca, -5);
    if (am.sigue) { const k = 1 - exp(-dt * 3); am.x = mez(am.x, s.x - 0.95, k); am.y = mez(am.y, 1.1, k); am.z = mez(am.z, s.z + 0.35, 1 - exp(-dt * 6)); }
  };
  s.alMirar = () => { if (am.sale) { const [x, y, m] = pantalla(am.x, am.y + 0.4, am.z); alumbra(x, y, m * 1.9, 0.6, [0.75, 0.85, 1]); } };
  destapa(); manda('fa1'); await espera(0.4); await llega(105, v); if (!sigue(v)) return; s.amiga = !!am.sigue; conAmigo = !!am.sigue || conAmigo; await espera(0.2); await tapa();
}
let conAmigo = false;

// --- Prueba 3: la puerta de la letra (Vocales y Letras)
const LETRA = { arpa: 'a', estrella: 'e', tetera: 't', paraguas: 'p', violin: 'v', copa: 'c', farol: 'f', regadera: 'r', sombrero: 's' }, SUYAS = Object.keys(LETRA);
// Tres maneras: ¿cuál empieza por la…? («si»), ¿cuál NO empieza por la…? («no») y ¿por qué letra empieza? («cual»: las letras están en las puertas)
const LETRAS = [[3, 'ae'], [3, 'aets'], [3, 'aetcrs'], [4, 'tcrspvf'], [4, 'pvfcr'], [4, 'aeptvcfrs']], FAMILIA = { c: ['copa', 'candelabro', 'casita'], r: ['regadera', 'raton', 'reloj'], p: ['paraguas', 'pelota'], s: ['sombrero', 'sillon'] };
const RETRATO = { casita: 'c-casita', pelota: 'c-pelota', raton: 'raton-mini' }, OSCURAS = ['candelabro', 'reloj'], dibujoLetra = (id) => RETRATO[id] || dibujoDe(id);
/** La medalla con una letra (`no`: tachada, para «la que no»), en la textura `tex`. */
function medalla(l, tex = 'letra', no = false) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), G = g.createRadialGradient(100, 90, 10, 128, 128, 120); G.addColorStop(0, '#fff6d8'); G.addColorStop(1, '#f3c65a'); g.fillStyle = G; g.strokeStyle = '#8a5a1c'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#4b2f86'; g.font = '900 170px Nunito, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l.toUpperCase(), 128, 138); if (no) { g.strokeStyle = '#e0662f'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(54, 202); g.lineTo(202, 54); g.stroke(); } if (T[tex]) gl.deleteTexture(T[tex].t); textura(tex, c); }
function pintaLetras() {
  const q = s.pt, { A } = s; for (const p of q.puertas) {
    const k = p === q.buena && q.abre ? su(0, 1.5, A - q.abre) : p.ab, br = q.pista && p.id === q.era; pintaPuerta(p.x, p.h, k * (p === q.buena && q.abre ? 1 : 0.6), 0.62 + 0.3 * k); if (br) pinta('punto', p.x, p.h + (p.tex ? 0.38 : 0.9), PARED - 0.08, 2.6, { w: 2, py: 0.5, emis: 1, al: 0.5 + 0.15 * sin(A * 5), tin: [1, 0.86, 0.5] });
    if (p.f > 0.02) { const y = mez(0.3, p.h + 0.05, p.f), t = A - p.no, z = t < 0.7 ? sin(t * 26) * 0.1 * (1 - t / 0.7) : 0, H = p.alto * (0.4 + 0.6 * p.f), d = dibujoLetra(p.id), hh = caben(d, 0.95, 0.85) * (0.3 + 0.7 * p.f); pinta(p.fan, p.x + z, y + 0.05 * sin(A * 2 + p.x), PARED - 0.1, H, { emis: 0.45, al: 0.95 * p.f, onda: 0.04 * sin(A * 2 + p.x), rot: p.ok ? 0.12 * sin(A * 9) : 0 }); pinta('punto', p.x + z, y + H * 0.05 + hh / 2, PARED - 0.11, hh * 1.75, { w: max(hh, hh * T[d].a) * 1.7, py: 0.5, al: (OSCURAS.includes(p.id) ? 0.85 : 0.5) * p.f, tin: OSCURAS.includes(p.id) ? [1, 0.95, 0.8] : [0.2, 0.12, 0.42] }); pinta(d, p.x + z, y + H * 0.05, PARED - 0.12, hh, { emis: 0.7, bri: 0.12, rot: 0.03 * sin(A * 1.6 + p.x) }); }
    if (p.tex) { const t = A - p.no, z = t < 0.7 ? sin(t * 26) * 0.1 * (1 - t / 0.7) : 0, e = su(0, 0.4, A - p.t0) * (1 - k); pinta('punto', p.x + z, p.h + 0.38, PARED - 0.1, 1.9, { py: 0.5, emis: 1, al: 0.4 * e, tin: [1, 0.9, 0.6] }); pinta(p.tex, p.x + z, p.h + 0.38, PARED - 0.12, 1.05 * max(e, 0.01), { py: 0.5, emis: 1, al: e }); }
    if (s.fase === 'toca') { tocables.push([p.x, p.h * 0.5, PARED, q.puertas.length > 3 ? 0.8 : 1.05, () => q.toca(p)]); if (p.f > 0.5 || p.tex) tocables.push([p.x, p.h + 0.8, PARED, 0.85, () => q.toca(p)]); }
  }
  for (let i = 0; i < q.total; i++) { const t = A - (q.velas[i] ?? 1e9), x = q.era ? 1.1 + i * 0.36 : (i - (q.total - 1) / 2) * 0.36; pinta('velita', x, 4.55, PARED - 0.07, 0.42, { emis: 0.12 }); if (t > 0) flama(x, 4.55, PARED - 0.08, 0, 0.3, su(0, 0.3, t), i * 2); }
  const g = q.trae; if (g) { const e = g.f, H = 1.9, d = dibujoLetra(g.id), hh = caben(d, 1.1, 1); pinta(g.fan, 0, 2.98 + 0.07 * sin(A * 1.9), PARED - 0.14, H * (0.4 + 0.6 * e), { emis: 0.45, al: 0.95 * e, onda: 0.04 * sin(A * 2) }); pinta('punto', 0, 3.58, PARED - 0.15, hh * 1.75, { w: max(hh, hh * T[d].a) * 1.7, py: 0.5, al: 0.5 * e, tin: [0.2, 0.12, 0.42] }); pinta(d, 0, 3.09 + 0.07 * sin(A * 1.9), PARED - 0.16, hh * e, { emis: 0.7, bri: 0.12, al: e }); if (s.fase === 'toca') tocables.push([0, 3.8, PARED, 0.8, () => di(`fa-${g.id}`)]); }
  if (q.era && !g && T.letra) { pinta('punto', 0, 4.72, PARED - 0.09, 1.9, { py: 0.5, emis: 1, al: 0.4 + 0.1 * sin(A * 3), tin: [1, 0.9, 0.6] }); pinta('letra', 0, 4.72, PARED - 0.1, 0.98 * su(0, 0.4, A - q.tl), { py: 0.5, emis: 1, rot: 0.05 * sin(A * 1.7) }); }
}
async function actoLetra(v, nivel) {
  const E = escala('letra', nivel), modos = ['si', ...baraja(['no', 'cual'])]; if (!await monta(v, /^(f-|mini|arpa|candelabro|reloj|sillon|raton-mini|c-casita|c-pelota)/, { z: 102, acto: 'letra', tinta: [0.16, 0.13, 0.15] })) return;
  const q = s.pt = { total: 3, velas: [], abre: 0, puertas: [], era: '', pista: false, tl: 0, toca: () => {}, buena: null, trae: null }; s.fondo = pintaLetras; if (conAmigo) s.cosas.push({ t: 'amigo', sigue: 1, sale: 1, x: -2.9, y: 0.9, z: PARED - 1.4 }); const dichas = [];
  /** Prepara las puertas de una ronda. Devuelve cuál es la buena, la letra de la pregunta y sus frases. */
  const pone = (modo) => {
    const [n, letras] = E.fino(LETRAS), nueva = (l) => { const id = una('letra', l.filter((c) => !dichas.includes(c)).length ? l.filter((c) => !dichas.includes(c)) : l); dichas.push(id); return id; }; let ids, buena, letra, r;
    if (modo === 'no') { letra = una('letra-no', Object.keys(FAMILIA).filter((l) => FAMILIA[l].length >= n - 1)); buena = nueva(SUYAS.filter((c) => LETRA[c] !== letra)); ids = [buena, ...baraja(FAMILIA[letra]).slice(0, n - 1)]; r = { voz: `no-${letra}` }; }
    else { buena = nueva(SUYAS.filter((c) => letras.includes(LETRA[c]))); letra = LETRA[buena]; ids = [buena, ...baraja(SUYAS.filter((c) => c !== buena && !dichas.includes(c))).slice(0, n - 1)]; r = { voz: modo === 'si' ? `b-${letra}` : 'le-cual' }; }
    const f = baraja(['f-susto', 'f-risa', 'f-lazo', 'f-tapa']); q.modo = modo; q.trae = null; q.puertas = baraja(ids).map((id, i) => ({ id, x: (i - (n - 1) / 2) * (n > 3 ? 1.68 : 2.2), h: n > 3 || modo === 'cual' ? 1.95 : 2.4, alto: n > 3 ? 1.6 : 1.75, fan: f[i], ab: 0, f: 0, no: -9, t0: 1e9 })); s.meta = n > 3 || modo === 'cual' ? 0 : 1.1;
    if (modo === 'cual') q.puertas.forEach((p, i) => { p.letra = LETRA[p.id]; p.tex = `letra-${i}`; medalla(p.letra, p.tex); }); return { ...r, buena, letra, fan: f[3] };
  };
  let r = pone(modos[0]); destapa(); s.marco = { ancho: 3.8, alto: 3.12, y: 2.93 }; s.clara = 1; s.tope = PARED - 0.9; s.sola = true; manda('le1'); await hasta(() => s.z > s.tope - 0.15, v); if (!sigue(v)) return; s.sola = false;
  for (const [i, modo] of modos.entries()) {
    if (i) { s.fase = 'escucha'; q.era = ''; if (q.trae) lleva3(q.trae, { f: 0 }, 0.4); for (const p of q.puertas) lleva3(p, { f: 0, ab: 0 }, 0.5); await di('le-otra'); await espera(0.3); if (!sigue(v)) return; r = pone(modo); q.pista = false; son.crujido(); mision = modo === 'cual' ? null : 'le1'; }
    let fallos = 0, bien = null; const { buena, letra, voz } = r;
    if (modo === 'cual') { // un fantasma enseña una cosa, y ella busca su letra en las puertas
      q.trae = { id: buena, fan: r.fan, f: 0 }; son.uuh(); lleva3(q.trae, { f: 1 }, 0.6); await espera(0.7); if (!sigue(v)) return; await di(`fa-${buena}`); if (!sigue(v)) return; q.puertas.forEach((p, k) => { p.t0 = s.A + k * 0.2; }); q.era = buena; s.fase = 'toca'; const dice = () => cadena(repes ? [voz, `fa-${buena}`] : [voz], () => sigue(v) && s.fase === 'toca'); mision = dice; quieta = repes = 0; dice();
    } else { // primero se abren todas: las toca ella y, si tarda, se abren solas
      let ult = s.A; const abre = (p) => { if (p.ab > 0) return; ult = s.A; quieta = 0; p.ab = 0.01; son.chirrido(); lleva3(p, { ab: 1 }, 0.5); setTimeout(() => { son.uuh(); lleva3(p, { f: 1 }, 0.6); di(`fa-${p.id}`); }, 350 / PRISA); };
      s.fase = 'toca'; q.toca = abre; await hasta(() => { if (s.A > ult + 9 && !hablando) { const p = q.puertas.find((o) => !o.ab); if (p) abre(p); } return q.puertas.every((p) => p.f > 0.95); }, v); if (!sigue(v)) return; await hasta(() => !hablando, v); if (!sigue(v)) return;
      medalla(letra, 'letra', modo === 'no'); q.tl = s.A; q.era = buena; son.brillo(); manda(voz);
    }
    q.toca = (p) => { if (bien) return; quieta = 0; if (p.id === buena) { bien = p; return; } fallos++; p.no = s.A; son.no(); if (fallos > 1) { q.pista = true; di(`x-${LETRA[buena]}`); } else di('casi'); };
    await hasta(() => bien, v); if (!sigue(v)) return; s.fase = 'escucha'; mision = null; E.apunta(fallos); bien.ok = 1; q.velas.push(s.A); son.llama(); son.brillo(); suma(2); if (modo === 'cual') { son.chirrido(); lleva3(bien, { ab: 1 }, 0.5); } chispas(bien.x, modo === 'cual' ? bien.h + 0.38 : bien.h + 0.9, PARED - 0.2, 20); await di(`x-${LETRA[buena]}`); await espera(0.5); if (!sigue(v)) return; q.buena = bien;
  }
  if (q.trae) lleva3(q.trae, { f: 0 }, 0.5);
  for (const p of q.puertas) if (p !== q.buena) lleva3(p, { f: 0, ab: 0 }, 0.6); lleva3(q.buena, { f: 0 }, 1); await cruzaPuerta(v, 'le-fin', q.buena.x);
}

// --- Prueba 4: la Armadura Gigante (Cuerpo humano). Las partes, medidas en la lámina AB-13 sobre la postura «quieta»
const GIG = { 'g-quieta': [82.1, 31.7, 290.1, 331.7, 185], 'g-quieta2': [82.1, 66.9, 290.1, 331.7, 185], 'g-espada': [695.5, 26.8, 931.5, 333.3, 812], 'g-pisa': [69.3, 352.2, 300.5, 639, 180], 'g-casco': [413.9, 355.4, 596.6, 639.4, 500], 'g-sentada': [646.6, 419.1, 949.1, 640.2, 820] }, GU = 4.9 / 300, GZ = PARED - 2.4;
const PARTES = { pie: [[147, 317], [222, 317]], mano: [[108, 233]], antebrazo: [[109, 196]], hombro: [[128, 135], [237, 135]], costillas: [[181, 172]], muslo: [[161, 262], [211, 262]] }, enG = ([u, w]) => [(u - 185) * GU, (331.7 - w) * GU];
const ARMA = { facil: [[1, 1], [1, 1], [2, 1]], normal: [[1, 1], [2, 1], [3, 1]], dificil: [[2, 1], [3, 0], [3, 0]] };
PINTA.gigante = (o) => {
  const { A } = s, b = GIG[o.pose], h = (b[3] - b[1]) * GU, t = A - o.golpe, k = t < 0.5 ? sin(t * 30) * 0.05 * (1 - t / 0.5) : 0, q = s.pt; sombra(0, o.z, 1.9); pinta(o.pose, k, o.y, o.z, h, { w: (b[2] - b[0]) * GU, px: (b[4] - b[0]) / (b[2] - b[0]), rot: k * 0.5 + 0.008 * sin(A * 1.3) + (o.rot || 0), bri: o.brilla || 0 });
  if (o.dormida > 0.01) pinta('punto', 0.02, (331.7 - 100) * GU, o.z - 0.01, 0.42, { w: 0.95, py: 0.5, tin: [0.01, 0.01, 0.02], al: 1 * o.dormida }); if (o.dormida > 0.01) pinta('punto', 0.02, (331.7 - 100) * GU, o.z - 0.012, 0.3, { w: 0.8, py: 0.5, tin: [0.01, 0.01, 0.02], al: o.dormida });
  if (q?.senala) for (const p of PARTES[q.senala]) { const [x, y] = enG(p), g = 1 + 0.18 * sin(A * 8); pinta('punto', x, y, o.z - 0.02, 1.15 * g, { py: 0.5, emis: 1, al: 0.75, tin: [1, 0.9, 0.45] }); pinta('chispa', x, y, o.z - 0.03, 0.9 * g, { py: 0.5, emis: 1, al: 0.9, rot: A }); }
  if (s.fase === 'toca') for (const n in PARTES) for (const p of PARTES[n]) { const [x, y] = enG(p); tocables.push([x, y, o.z, n === 'costillas' ? 0.62 : n === 'mano' || n === 'antebrazo' ? 0.42 : 0.5, () => q.toca(n, x, y)]); }
};
PINTA.rayo = (o) => { pinta('punto', o.x, o.y, o.z, 0.7, { py: 0.5, emis: 1, al: 0.7, tin: [1, 0.92, 0.5] }); pinta('chispa', o.x, o.y, o.z - 0.01, 0.6, { py: 0.5, emis: 1, rot: s.A * 9 }); };
/** El salto de los zapatitos: hasta las lámparas, y de paso coge las estrellas que hay por el aire. */
async function supersalto(v, vy) {
  const L = Array.from({ length: 8 }, (_, i) => ({ t: 'estrella', x: s.x + 0.5 * sin(i * 2.1), y: 1.7 + i * 0.6, z: s.z - 0.05 })); s.cosas.push(...L); await espera(0.45); if (!sigue(v)) return; s.vy = vy; s.y = 0.03; s.giro = -9; son.salta(); suena('silbido', 0.5, 1.5); chispas(s.x, 0.2, s.z, 24); s.marco.y = 5.2; let baja = false;
  await hasta(() => { for (const o of L) if (!o.ya && s.y + 1.2 > o.y) { o.ya = 1; suma(1); son.estrella(s.n); chispas(o.x, o.y, o.z, 9); } if (s.vy < 0 && !baja) { baja = true; s.marco.y = 2.4; } if (s.y > 0.2) parte({ x: s.x + (random() - 0.5) * 0.5, y: s.y + 0.1, z: s.z, vida: 0.7, tam: 0.2 }); return baja && s.y === 0; }, v); if (!sigue(v)) return; s.tiembla = s.A - 0.4; chispas(s.x, 0.1, s.z, 16, { tex: 'punto', c: [0.8, 0.76, 0.66], tam: 0.2 }); s.celebra = s.A; son.risas?.(); await espera(1);
}
async function actoArmadura(v, nivel) {
  const rondas = ARMA[nivel], g = { t: 'gigante', pose: 'g-quieta', y: 0, z: GZ, golpe: -9, dormida: 1 };
  if (!await monta(v, /^(g-|penacho|raton|zapatos|armadura|lampara)/, { z: 98, acto: 'armadura', sala: 1.7, tinta: [0.05, 0.045, 0.05], cosas: [g, ...[-1, 1].flatMap((l) => [101, 104.5, 108].map((z) => ({ t: 'adorno', id: 'armadura', x: l * 4.7, y: 0, z, h: 1.9, esp: -l, sombra: 0.4 }))), ...[-3.6, 3.6].map((x) => ({ t: 'adorno', id: 'lampara', x, y: 8.6, z: 107, h: 2.6, py: 1, mece: 0.02 }))] })) return;
  const q = s.pt = { total: 0, velas: [], senala: null, toca: () => {} }; s.fondo = () => {}; s.clara = 0.35; s.marco = { z: GZ, ancho: 3.8, alto: 3.2, y: 2.8 }; s.meta = -2.7; s.tope = GZ - 1; s.sola = true; destapa(); di('ar1'); await hasta(() => s.z > s.tope - 0.15, v); if (!sigue(v)) return; s.sola = false; await hasta(() => !hablando, v);
  // 🎬 Despierta: de los pies al casco, y dos luces se encienden dentro
  await escena(v, async (e) => {
    s.marco = { z: GZ, ancho: 1.5, alto: 1.1, y: 0.7, v: 2.4 }; await e.espera(1.2); s.marco = { z: GZ, ancho: 1.5, alto: 1.1, y: 3.75, v: 0.95 }; son.crujido(); await e.espera(3); son.ojos(); await e.va(g, { dormida: 0 }, 0.4); son.clonc(); await e.espera(0.9);
    s.marco = { z: GZ, ancho: 3.3, alto: 2.9, y: 2.6, v: 3 }; g.pose = 'g-pisa'; await e.va(g, { y: 0.25 }, 0.5); g.y = 0; g.pose = 'g-espada'; s.tiembla = s.A; s.susto = s.A; son.temblor(); son.clonc(); for (let i = 0; i < 4; i++) chispas(-1.2 + i * 0.8, 0.3, GZ - 0.3, 8, { tex: 'punto', c: [0.7, 0.66, 0.6], tam: 0.22 }); await e.di('pen-pase'); await e.espera(0.5);
  }); if (!sigue(v)) return; Object.assign(g, { pose: 'g-quieta', dormida: 0, y: 0 }); s.marco = { z: GZ, ancho: 3.8, alto: 3.2, y: 2.8 }; s.clara = 0.85;
  let antes = [];
  for (const [i, [n, muestra]] of rondas.entries()) {
    const orden = baraja(Object.keys(PARTES).filter((p) => !antes.includes(p))).slice(0, n); antes = orden; let paso = 0, fallos = 0, ocupado = false, turno = 0; q.orden = orden; q.paso = () => paso;
    const canta = async (desde = 0, brilla = muestra) => { const yo = ++turno, sigo = () => sigue(v) && turno === yo; for (let k = desde; k < n; k++) { if (k > desde) { await di('ar-luego'); if (!sigo()) return; } if (brilla) { q.senala = orden[k]; g.golpe = s.A; son.clonc(); } await di(`c-${orden[k]}`); await espera(0.35); if (!sigo()) return; q.senala = null; await espera(0.15); if (!sigo()) return; } };
    s.fase = 'escucha'; await espera(0.4); await di(i === 0 ? 'ar2' : i === rondas.length - 1 ? 'ar4' : n > 1 ? 'ar3' : 'le-otra'); if (!sigue(v)) return; await canta(); if (!sigue(v)) return; mision = () => canta(paso); quieta = repes = 0; s.fase = 'toca';
    q.toca = async (p, x, y) => {
      if (ocupado || paso >= n) return; ocupado = true; turno++; hablando?.(); q.senala = null; quieta = 0; const r = { t: 'rayo', x: s.x + 0.4, y: 1.45, z: GZ - 0.9 }; s.cosas.push(r); son.rayo(); await lleva3(r, { x, y, z: GZ - 0.1 }, 0.24, true); s.cosas = s.cosas.filter((o) => o !== r); ocupado = false; if (!sigue(v)) return;
      if (p === orden[paso]) { paso++; fallos = 0; g.golpe = s.A; son.clonc(); son.brillo(); suma(1); chispas(x, y, GZ - 0.2, 20); return; } fallos++; son.no(); chispas(x, y, GZ - 0.2, 5, { c: [0.8, 0.8, 0.9] }); if (fallos > 1) { q.senala = orden[paso]; await di('ar-mira'); if (sigue(v) && q.senala) di(`c-${orden[paso]}`); } else { await di('casi'); if (sigue(v) && s.fase === 'toca' && !hablando) canta(paso, false); }
    };
    await hasta(() => paso >= n, v); if (!sigue(v)) return; turno++; q.senala = null; s.fase = 'escucha'; mision = null; await espera(0.4); if (!sigue(v)) return;
    if (i < rondas.length - 1) { son.fanfarria(); g.pose = i ? 'g-quieta2' : 'g-casco'; g.golpe = s.A; if (!i) { await espera(1); if (!sigue(v)) return; const pe = { t: 'adorno', id: 'penacho', x: 0.4, y: 4.2, z: GZ - 0.1, h: 0.75, rot: 0 }; s.cosas.push(pe); g.pose = 'g-quieta2'; lleva3(pe, { x: 2.5, y: 0.05, rot: -1.4 }, 0.9); await espera(0.95); son.plof(); } else for (let k = 0; k < 3; k++) { son.clonc(); chispas(random() - 0.5, 2.5, GZ - 0.2, 10, { c: [0.7, 0.7, 0.75], tam: 0.18 }); g.golpe = s.A; await espera(0.35); if (!sigue(v)) return; } }
  }
  // se sienta de golpe, se le abre el peto… y dentro había tres ratones
  await escena(v, async (e) => {
    s.tiembla = s.A; son.temblor(); son.clonc(); g.pose = 'g-sentada'; g.golpe = s.A; chispas(0, 0.6, GZ - 0.3, 24, { tex: 'punto', c: [0.7, 0.66, 0.6], tam: 0.25 }); suma(5); s.celebra = s.A; son.fanfarria(); await e.di('ar-fin'); s.celebra = -9;
    const R = [['raton-mini', -1.45, 0.95], ['raton-gafas', 0.35, 1.25], ['raton-gorra', 2.35, 1.3]].map(([id, x, h], i) => ({ t: 'adorno', id, x: 0, y: 1.55, z: GZ - 0.3 - i * 0.02, h: 0.5, fin: [x, h], emis: 0.15 })); s.marco = { z: GZ, ancho: 3.5, alto: 2.3, y: 1.85, x: -0.1, v: 2 };
    for (const r of R) { s.cosas.push(r); son.brinco(); e.va(r, { x: r.fin[0], h: r.fin[1] }, 0.6).catch(() => {}); await e.va(r, { y: 2.3 }, 0.3); await e.va(r, { y: 0 }, 0.3); r.sombra = 0.4; } R.forEach((r) => { r.bota = 7; }); son.risas(); await e.di('ra-uy'); R.forEach((r) => { r.bota = 0; });
    const za = { t: 'adorno', id: 'zapatos', x: -1.4, y: 0.6, z: GZ - 0.5, h: 0.4, emis: 0.8 }; s.cosas.push(za); chispas(-1.4, 0.9, GZ - 0.5, 14); di('ra-toma'); await e.va(za, { y: 1.9, h: 0.75 }, 0.9); await e.espera(1.6); await e.va(za, { x: s.x, y: 0.1, h: 0.4 }, 0.7); son.sube(); chispas(s.x, 0.3, s.z, 26); s.cosas = s.cosas.filter((o) => o !== za); calza(true); s.celebra = s.A; await e.di('za1'); await e.espera(0.8);
  }); if (!sigue(v)) return; await calza(true); s.cosas = s.cosas.filter((o) => o.id !== 'zapatos'); s.fase = 'saluda'; s.celebra = -9; s.clara = 1;
  await leccion('zapatos', v, async () => { s.marco = { z: s.z, x: s.x, ancho: 2.4, alto: 2.9, y: 2.7, v: 5 }; await supersalto(v, 10.6); }); if (!sigue(v)) return; await espera(0.4); await tapa();
}
