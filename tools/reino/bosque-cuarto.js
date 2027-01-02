// La habitación secreta del Bosque: el árbol hueco (orden AF). Quieta, opcional y sin prueba. Va detrás de bosque-tramos.js.
// Coordenadas de la lámina de 1000 × 667. En vertical la cámara va hacia lo que toca.
const ARBOL = [
  { id: 'papel', x: 238, y: 400, sit: 330, ty: 350, r: 56 }, // el dibujo del cuervo chiquitín (orden AP)
  { id: 'velas', x: 330, y: 268, sit: 380, ty: 238, r: 62 }, { id: 'nido', x: 345, y: 432, sit: 390, ty: 405, r: 52 }, { id: 'rayitas', x: 805, y: 300, sit: 730, ty: 262, r: 62 }, { id: 'grabado', x: 545, y: 420, sit: 560, ty: 345, r: 84 },
  { id: 'mantita', x: 640, y: 560, sit: 600, ty: 520, r: 76 }, { id: 'luna', x: 640, y: 60, sit: 610, ty: 70, r: 80 }, { id: 'setas', x: 815, y: 425, sit: 730, ty: 395, r: 74 },
];
function pintaArbol(f) {
  const { A } = s; trozo('mantita', 640, 570, 96, { emis: 0.12, rot: A - f.manta < 1 ? 0.05 * sin((A - f.manta) * 14) : 0 });
  const v = su(0, 0.9, A - f.velas); if (v > 0) resplandor(330, 225, 330, [1, 0.75, 0.35], 0.5 * v * (0.9 + 0.1 * sin(A * 9))); trozo('v-no', 332, 270, 68, { al: 1 - v, emis: 0.1 }); trozo('v-si', 332, 270, 80, { al: v, emis: 0.85 });
  trozo('papel-nina', 240, 402, 104, { emis: 0.2 + 0.25 * max(0, 1 - (A - f.papel)), rot: -0.05 });
  trozo('nido', 345, 440, 66, { emis: 0.15 }); if (!f.pluma) { trozo('pluma', 352, 415, 62, { rot: 0.3 + (A - f.nido < 1.4 ? 0.25 * sin((A - f.nido) * 9) : 0), emis: 0.3 }); }
  trozo('rayitas', 805, 306, 84, { emis: 0.12 }); const n = f.raya; for (let i = 0; i < n; i++) { const g = floor(i / 5), k = i % 5, x = 805 + (g - 1) * 36 + (k < 4 ? (k - 1.5) * 5.6 : 0), y = 264 - (g - 1) * 5; trozo('punto', x, y, 26, { w: k < 4 ? 7 : 30, py: 0.5, emis: 1, al: 0.75, tin: [1, 0.85, 0.4], rot: k < 4 ? 0 : 0.5 }); }
  const g = su(0, 1, A - f.dibujo); if (g > 0) resplandor(545, 345, 260, [1, 0.8, 0.45], 0.45 * g); trozo('grabado', 545, 425, 150, { emis: 0.15 + 0.4 * g });
  ['s1', 's2', 's4', 's3', 's5'].forEach((id, i) => { const t = A - (f.seta[i] ?? -9), h = [34, 42, 46, 60, 68][i], x = 750 + i * 33; if (t < 1) resplandor(x, 400, 80, [0.5, 1, 0.8], 0.6 * (1 - t)); trozo(id, x, 432, h * (t < 0.5 ? 1 + 0.18 * sin(t * 12) * (1 - t * 2) : 1), { emis: t < 1 ? 0.7 * (1 - t) + 0.12 : 0.12 }); });
  const lu = su(0, 0.8, A - f.luna) * su(5, 3.5, A - f.luna); if (lu > 0) { resplandor(640, 70, 330, [0.75, 0.88, 1], 0.6 * lu); trozo('punto', 640, 330, 640, { w: 250, py: 0.5, emis: 1, al: 0.22 * lu, tin: [0.75, 0.88, 1] }); }
  lucesDe(4, 0.7); if (f.todo && !f.pluma) resplandor(352, 395, 110 + 20 * sin(A * 5), [1, 0.88, 0.5], 0.7);
  somb(f.ex, 628, 120); const lado = `lado${1 + floor(A * 10) % 6}`, deLado = f.anda && T[`ella-${lado}`]; if (deLado) suya(lado, f.ex, 632, 165, { emis: 0.45, esp: f.hacia ?? 1 }); const m = f.anda ? abs(sin(A * 9)) * 6 : 0; if (!deLado) suya(f.pluma && A - f.pluma < 3 ? 'alegre' : 'atras', f.ex, 632 - m, 165, { emis: 0.45, rot: f.anda ? 0.04 * sin(A * 9) : 0 }); if (f.pluma && A - f.pluma < 3) { const k = su(0, 0.6, A - f.pluma); resplandor(f.ex, 430, 170 * k, [1, 0.9, 0.5], 0.6); trozo('pluma', f.ex, 430, 80 * k, { py: 0.5, emis: 0.6, rot: 0.2 * sin(A * 2) }); }
  cromo('papel-nina', f.cro);
}
async function cuarto(v, solo = false) {
  await tapa(); if (!sigue(v)) return; const casa = s, prep = solo ? null : { ...s }; const usa1 = /^(arbol|v-(no|si)|mantita|nido|pluma|papel-nina|grabado|rayitas|s[1-5]$|ella-)/;
  await Promise.all(Object.entries(DATOS.img).filter(([n]) => !T[n] && usa1.test(n)).map(async ([n, u]) => { const i = new Image(); i.src = u; await i.decode(); textura(n, i); })); if (!sigue(v)) return;
  const f = lamina('arbol', pintaArbol, { velas: 1e9, dibujo: 1e9, nido: -9, papel: -9, cro: 0, manta: -9, luna: -99, raya: 0, seta: [], ex: 440, anda: false, pluma: 0, todo: false, z: W / HH < 1 ? 1 : 1, x: 500, y: 333, base: [0.7, 0.72, 0.9], focos: (q) => [[640, 200, 420, 0.4, [0.75, 0.88, 1]], [q.ex, 540, 260, 0.45, [1, 0.94, 0.8]], ...(s.A > q.velas ? [[330, 225, 420, 0.7, [1, 0.8, 0.45]]] : [])] });
  s = Object.assign(nuevo(), { A: casa.A, n: casa.n, acto: 'cuarto', fase: 'escucha', cine: f }); document.body.classList.remove('cine'); $('mandos').hidden = false; $('salta').hidden = $('destello').hidden = true; let fuera = false, ocupada = false; $('sale').hidden = false; $('sale').onclick = () => { fuera = true; }; $('velo').classList.remove('va'); son.aire(0.6); f.velas = f.dibujo = 1e9;
  tocaNana(0, 5, 0.42); di('n52'); mision = 'n52'; s.fase = 'juego'; const una = s, acaba = () => { if (f.velas < 1e8 && f.dibujo < 1e8 && !f.todo) { f.todo = true; } };
  const va = async (o) => { const m = medio(); if (m < 420) lleva3(f, { x: lim(o.sit, m, 1000 - m) }, 0.8); f.hacia = o.sit < f.ex ? -1 : 1; f.anda = abs(o.sit - f.ex) > 8; await lleva3(f, { ex: o.sit }, max(0.25, abs(o.sit - f.ex) / 330)); f.anda = false; };
  const hace = {
    velas: async () => { f.velas = min(f.velas, s.A); for (let i = 0; i < 7; i++) setTimeout(son.llama, i * 110 / PRISA); if (!f.v1) { f.v1 = 1; suma(1); await di('n53'); } }, grabado: async () => { f.dibujo = min(f.dibujo, s.A); son.arpa(); if (!f.g1) { f.g1 = 1; suma(1); await di('n54'); } },
    nido: async () => { f.nido = s.A; if (f.todo && !f.pluma) { f.pluma = s.A; guardaRecuerdo('bosque'); son.fanfarria(); suma(3); await di('n55'); await espera(1.2); return; } son.crujido(); await espera(0.7); }, mantita: async () => { f.manta = s.A; son.tela(); tocaNana(0, 5, 0.38); await espera(1.4); },
    papel: async () => { f.papel = s.A; son.brillo(); await lleva3(f, { cro: 1 }, 0.7); await di('n99'); await espera(1.6); if (s === una) await lleva3(f, { cro: 0 }, 0.6); },
    luna: async () => { f.luna = s.A; son.brillo(); await espera(1); }, rayitas: async () => { for (f.raya = 0; f.raya < 15 && s === una;) { f.raya++; notaArpa(420 + f.raya * 30, 0.5, 0, 0.5); await espera(0.13); } await espera(0.8); if (s === una) f.raya = 0; }, setas: async () => { /* suenan solas al tocarlas */ },
  };
  f.baja = (x, y) => { let b = null, d = 1e9; for (const o of ARBOL) { const q = hypot(o.x - x, o.ty - y) / o.r; if (q < 1 && q < d) { d = q; b = o; } } if (!b) { const m = medio(); if (m < 420) lleva3(f, { x: lim(x, m, 1000 - m) }, 0.8); return; } if (b.id === 'setas') { const i = lim(Math.round((x - 750) / 33), 0, 4); f.seta[i] = s.A; notaArpa([523, 587, 659, 784, 880][i], 1); return; } if (ocupada) return; ocupada = true; (async () => { await va(b); if (s === una) await hace[b.id](); acaba(); ocupada = false; if (f.todo && !f.pluma && s === una) { mision = 'n52'; const m = medio(); if (m < 420) lleva3(f, { x: 400 }, 0.8); } })(); };
  await hasta(() => fuera || (f.pluma && s.A - f.pluma > 9 && !hablando), v); if (!sigue(v)) return; $('sale').hidden = true; f.baja = null; await tapa(); if (!sigue(v)) return; const n = s.n; for (const q of Object.keys(T)) if (/^(arbol|v-no|v-si|mantita|nido|pluma|papel-nina|grabado|rayitas|s[1-5])$/.test(q)) { gl.deleteTexture(T[q].t); delete T[q]; } s = casa; s.n = n; s.fase = 'saluda'; if (!solo) destapa();
}
async function actoCuarto(v) { if (!await monta(v, /^ella-/, { acto: 'cuarto', cine: lamina('arbol', () => {}) })) return; s.vacio = true; await cuarto(v, true); }
