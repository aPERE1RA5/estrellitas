// Lo que se mueve en el camino del Bosque (troncos que se columpian y troncos que ruedan) y el río, que se baja jugando en un tronco hueco. Va detrás de bosque.js.
// Los troncos son mallas hechas aquí con la corteza de «tronco»: no se descarga nada más.
const FASES = 12, RUEDA_H = 0.74, ESLORA = 1; // media barca, en metros
/** Sube una malla: puntos [x, y, z (hacia nosotros), u, v (de su dibujo, hacia abajo), nx, ny, nz]. */
function subeMalla(n, v, t) { const d = new DataView(new ArrayBuffer(v.length * 16)); v.forEach((p, i) => { [p[0], p[1], p[2], p[3], 1 - p[4]].forEach((q, j) => d.setInt16(i * 16 + j * 2, Math.round(q * 8192), true)); [p[5], p[6], p[7]].forEach((q, j) => d.setInt8(i * 16 + 10 + j, Math.round(lim(q, -1, 1) * 127))); }); subeVol(n, d.buffer, new Uint16Array(t).buffer, t.length); }
/** El dibujo de los troncos: a la izquierda, la corteza (seguida dando la vuelta); a la derecha, los anillos y la madera de dentro. También el remolino y la espuma. */
async function hazTroncos() {
  if (T['m:madera']) return; const im = new Image(); im.src = DATOS.img.tronco; await im.decode(); const lz = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const [c, g] = lz(512, 256); for (const [q, y] of [[1, 0], [-1, 256]]) { g.save(); g.translate(0, y); g.scale(1, q); g.drawImage(im, 126, 20, 326, 124, 0, 0, 384, 128); g.restore(); } g.fillStyle = '#c9a274'; g.fillRect(384, 0, 128, 192); g.drawImage(im, 2, 6, 112, 160, 384, 32, 128, 128); g.fillStyle = '#6d4a2c'; g.fillRect(384, 192, 128, 64); g.strokeStyle = '#4a2f1b'; g.lineWidth = 2; for (let y = 196; y < 256; y += 9) { g.beginPath(); g.moveTo(384, y); g.bezierCurveTo(420, y + 5, 470, y - 4, 512, y + 2); g.stroke(); } if (DATOS.img.veta) { const v = new Image(); v.src = DATOS.img.veta; await v.decode(); const [k, q] = lz(512, 256), n = 256; q.save(); q.translate(0, n); q.rotate(-PI / 2); for (const x of [0, n]) q.drawImage(v, 0, x, n, n); q.restore(); const p = q.getImageData(0, 0, 384, 256), o = g.getImageData(0, 0, 384, 256); for (let i = 0; i < p.data.length; i += 4) { const h = min(1.18, max(0.45, p.data[i + 2] / 145)) * (1 + (p.data[i] - 128) / 420); for (let j = 0; j < 3; j++) o.data[i + j] *= h; } g.putImageData(o, 0, 0); } // las grietas de una corteza de verdad, oscurecidas sobre la pintada
  textura('m:madera', c);
  const [r, a] = lz(256, 256); a.lineCap = 'round'; for (let b = 0; b < 5; b++) for (let i = 0; i < 46; i++) { const f = (i) => { const k = i / 46, an = b * 1.257 + k * 5.2; return [128 + cos(an) * (10 + 112 * k), 128 + sin(an) * (10 + 112 * k)]; }, [x, y] = f(i), [p, q] = f(i + 1); a.strokeStyle = `rgba(${b % 2 ? '235,250,255' : '150,205,225'},${0.75 * sin(i / 46 * PI)})`; a.lineWidth = 2 + 7 * i / 46; a.beginPath(); a.moveTo(x, y); a.lineTo(p, q); a.stroke(); } textura('m:remolino', r);
  const [e, h] = lz(128, 128); let z = 7; const az = () => (z = (z * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { const an = az() * 6.3, d = Math.sqrt(az()) * 50, R = 3 + az() * 9 * (1 - d / 70); h.fillStyle = `rgba(238,250,255,${0.18 + 0.4 * az()})`; h.beginPath(); h.arc(64 + cos(an) * d, 64 + sin(an) * d, R, 0, 7); h.fill(); } textura('m:espuma', e);
  for (let f = 0; f < FASES; f++) { const n = `m:r${f}`; T[n] = T['m:madera']; if (VOL[n]) continue; // la corteza se repite cada media vuelta: doce posturas bastan para verlo rodar
    const N = 16, X = 5, v = [], t = [], giro = f / FASES * PI, R = (i, j) => 0.5 * (0.93 + 0.05 * sin((i % (N / 2)) / N * 4 * PI + j * 1.3) + 0.03 * sin(j * 2.1)); for (let j = 0; j <= X; j++) for (let i = 0; i <= N; i++) { const b = i / N * 2 * PI + giro, q = R(i, j); v.push([j / X, 0.5 + q * cos(b), q * sin(b), 0.005 + 0.74 * j / X, i / N, 0, cos(b), sin(b)]); }
    for (let j = 0; j < X; j++) for (let i = 0; i < N; i++) { const p = j * (N + 1) + i; t.push(p, p + 1, p + N + 1, p + 1, p + N + 2, p + N + 1); } for (const [x, j, l] of [[0, 0, -1], [1, X, 1]]) { const c0 = v.length; v.push([x, 0.5, 0, 0.875, 0.375, l, 0, 0.2]); for (let i = 0; i <= N; i++) { const b = i / N * 2 * PI + giro, q = R(i, j); v.push([x, 0.5 + q * cos(b), q * sin(b), 0.875 + 0.115 * sin(b), 0.375 - 0.23 * cos(b), l, 0, 0.2]); if (i < N) t.push(c0, c0 + i + 1, c0 + i + 2); } } subeMalla(n, v, t); }
  for (const n of ['m:canoa', 'm:popa']) T[n] = T['m:madera']; if (VOL['m:canoa']) return;
  // la barca: un tronco abierto por arriba, en metros. `canoa` = lo de dentro y el borde (va detrás de ella); `popa` = la corteza y el corte de atrás (va delante)
  const N = 12, Y = 0.4, G = ESLORA, an = (i) => 0.3 - i / N * (PI + 0.6), pone = (v, r, i, z, u, w, s1) => { const b = an(i); v.push([r * cos(b), Y + r * sin(b), z, u, w, s1 * cos(b), s1 * sin(b), 0.15]); }, junta = (v, t, r0, z0, r1, z1, uv0, uv1, s1) => { const b = v.length; for (let i = 0; i <= N; i++) { pone(v, r0, i, z0, ...uv0(i / N), s1); pone(v, r1, i, z1, ...uv1(i / N), s1); if (i < N) t.push(b + i * 2, b + i * 2 + 1, b + i * 2 + 2, b + i * 2 + 1, b + i * 2 + 3, b + i * 2 + 2); } }, tapaM = (v, t, r, z, uv, nz) => { const c0 = v.length; v.push([0, Y + 0.06, z, ...uv(0, 0), 0, 0, nz]); for (let i = 0; i <= N; i++) { const b = an(i); v.push([r * cos(b), Y + r * sin(b), z, ...uv(cos(b), sin(b)), 0, 0, nz]); if (i < N) t.push(c0, c0 + i + 1, c0 + i + 2); } };
  { const v = [], t = [], d = (k) => (i) => [0.76 + 0.23 * k, 0.77 + 0.21 * i]; junta(v, t, 0.5, G, 0.5, -G, d(0), d(1), -1); tapaM(v, t, 0.5, -G, (x, y) => [0.875 + 0.1 * x, 0.88 + 0.1 * y], 0.6); for (const i of [0, N]) { const b = an(i), c0 = v.length; for (const [r, z, u] of [[0.5, G, 0.77], [0.63, G, 0.8], [0.5, -G, 0.95], [0.63, -G, 0.98]]) v.push([r * cos(b), Y + r * sin(b), z, u, 0.06, 0, 1, 0.2]); t.push(c0, c0 + 1, c0 + 2, c0 + 1, c0 + 3, c0 + 2); } subeMalla('m:canoa', v, t); }
  { const v = [], t = []; junta(v, t, 0.63, 0, 0.63, -2 * G, (i) => [0.01, i], (i) => [0.74, i], 1); tapaM(v, t, 0.63, 0, (x, y) => [0.875 + 0.112 * x, 0.375 - 0.22 * abs(y)], 1); subeMalla('m:popa', v, t); }
}

// --- Obstáculos que se mueven
const PRISA_BOSQUE = { facil: { vaiven: 1.25, cada: 4.4, rueda: 2 }, normal: { vaiven: 1.6, cada: 3.3, rueda: 2.7 }, dificil: { vaiven: 1.95, cada: 2.5, rueda: 3.4 } };
const COLUMPIO = { y: 4.35, largo: 3.2, media: 0.85 }, enColumpio = (o) => { const a = 0.78 * sin(s.A * o.v + o.z); return [COLUMPIO.largo * sin(a), COLUMPIO.y - COLUMPIO.largo * cos(a), a]; };
/** Un tronco colgado del arco de raíces con dos cuerdas: va y viene por delante del paso. */
PINTA.columpio = (o) => { const [x, y] = enColumpio(o), z = o.z - 0.42, { media: m } = COLUMPIO; sombra(x, z, 1, 0.8); for (const l of [-1, 1]) { tramo('soga', [l * m * 0.78, COLUMPIO.y + 0.25, z], [x + l * m * 0.78, y + 0.22, z], 0.11, { emis: 0.12 }); } pinta('tronco2', x, y, z - 0.03, 0.66, { w: m * 2.1, py: 0.5, emis: 0.14 }); for (const l of [-1, 1]) pinta('soga', x + l * m * 0.78, y, z - 0.5, 0.12, { w: 0.62, py: 0.5, rot: PI / 2, emis: 0.12 }); };
PINTA.rodante = (o) => { pinta('sombra', o.x, 0, o.z, 0.9, { w: 3.9, py: 0.5, plano: true }); const k = ((o.rueda / (RUEDA_H / 2)) % PI + PI) % PI; pinta(`m:r${floor(k / PI * FASES) % FASES}`, o.x, 0.04 * abs(sin(o.rueda * 2.3)), o.z, RUEDA_H, { w: 3.3, tin: [0.72, 0.62, 0.5] }); };
/** Pone en el acto los columpios (`cuelga`: en qué arcos) y los tramos por los que bajan rodando troncos (`rueda`: [de, a]). Si le dan, cae y se levanta: no quita nada. */
function peligros(nivel, { cuelga = [], rueda = [] }) {
  const N = PRISA_BOSQUE[suave ? 'facil' : nivel], una = s, antes = s.alAvanzar, tramos = rueda.map(([a, b]) => ({ a, b, t: 0 })); let dicho = 0, golpes = 0; s.cosas.push(...cuelga.map((z) => ({ t: 'columpio', z, v: N.vaiven, ido: 0 })));
  const cerca = (z) => { if (!dicho && z - s.z < 8.5 && s.fase === 'paseo') { dicho = 1; di('pel'); } };
  s.alAvanzar = (dt) => {
    for (const o of s.cosas) {
      if (o.t === 'columpio' && !o.ido) { const d = o.z - 0.42 - s.z; cerca(o.z); if (d < -0.8) { o.ido = 1; suma(2); son.brillo(); continue; } const [x, , a] = enColumpio(o); if (d < 9 && a * (o.a ?? a) < 0) suena('soga', 0.5 * su(9, 3, d)); o.a = a;
        if (s.fase === 'paseo' && d > -0.25 && d < 0.55 && abs(x - s.x) < COLUMPIO.media + 0.28) { s.fase = 'susto'; s.susto = s.A; s.vel = 0; s.tiembla = s.A; son.tropiezo(); suena('toc', 0.9, 0.7); chispas(s.x, 1.2, s.z + 0.2, 14); lleva3(s, { z: o.z - 2.4 }, 0.4); if (golpes++ < 3) di('pel2'); setTimeout(() => { if (s === una && s.fase === 'susto') s.fase = 'paseo'; }, 1200 / PRISA); } }
      if (o.t === 'rodante') { if (s.fase === 'paseo' || s.fase === 'saluda') { o.z -= N.rueda * dt; o.rueda += N.rueda * dt; } if (o.ya && !o.dio && o.z < s.z - 0.6) { o.dio = 1; if (s.A - s.giro > 1.2) suma(1); } }
    }
    for (const r of tramos) if (s.fase === 'paseo' && s.z > r.a - 6 && s.z < r.b - 5) { cerca(s.z); r.t -= dt; if (r.t < 0) { r.t = N.cada; const z = s.z + 19; if (!s.cosas.some((o) => o.t === 'valla' && o.z > s.z && o.z < z + 1)) { s.cosas.push({ t: 'rodante', x: 0, z, rueda: 0 }); suena('toc', 0.6, 0.6); } } }
    if (s.cosas.some((o) => o.t === 'rodante' && o.z < s.z - 6)) s.cosas = s.cosas.filter((o) => o.t !== 'rodante' || o.z > s.z - 6);
    return antes?.(dt);
  };
}

// --- El río: se baja en un tronco hueco. Con el dedo se lleva a los lados; no se puede caer, y sin tocar nada también llega
const RIO = { facil: { v: 5, paso: 8, largo: 135 }, normal: { v: 5.8, paso: 7, largo: 160 }, dificil: { v: 6.6, paso: 6.2, largo: 185 } }, ORILLA = 3.5, CALLES = [-2.1, 0, 2.1];
PINTA.corriente = (o) => { o.z = s.z + 39; for (let i = 17; i >= 0; i--) { const d = ((i * 2.31 + 900 - s.A * 1.5) % 40), x = sin(i * 7.7) * 2.9; pinta('m:espuma', x, 0.01, s.camara.z + 1.2 + d, 2.4, { w: 0.34, py: 0.5, plano: true, al: 0.5 * su(0, 2, d), emis: 0.25 }); } };
PINTA.piedra = (o) => { pinta('m:espuma', o.x, 0, o.z - 0.1, 1.5 + 0.12 * sin(s.A * 5 + o.z), { w: 2.7, py: 0.5, plano: true, emis: 0.35 }); pinta('roca', o.x, -0.28, o.z, o.h, { esp: o.esp, emis: 0.08 }); for (const l of [-1, 0, 1]) pinta('m:espuma', o.x + l * 0.55, 0.02, o.z - 0.35, 0.36 + 0.08 * sin(s.A * 7 + l * 2 + o.z), { w: 0.9, py: 0.4, emis: 0.35, al: 0.95 }); };
PINTA.flota = (o) => { const y = -0.24 + 0.05 * sin(s.A * 2 + o.z); pinta('m:espuma', o.x, 0, o.z, 0.9, { w: 2.9, py: 0.5, plano: true, emis: 0.3, al: 0.8 }); pinta(`m:r${floor((s.A * 0.35 + o.z) % 1 * FASES)}`, o.x, y, o.z, 0.62, { w: 2, emis: 0.1 }); };
PINTA.nenu = (o) => { pinta('nenufar', o.x, -0.12 + 0.03 * sin(s.A * 2 + o.z), o.z, 0.85, { emis: 0.2 }); if (!o.sube) { const b = max(0, sin(s.A * 3 + o.z)) ** 6 * 0.18; pinta('rana', o.x, 0.12 + b, o.z - 0.02, 0.62, { emis: 0.25 }); } };
PINTA.gira = (o) => { pinta('punto', o.x, 0, o.z, 3.8, { w: 3.8, py: 0.5, plano: true, tin: [0.02, 0.08, 0.12], al: 0.8 }); pinta('m:remolino', o.x, 0.01, o.z, 3.6, { w: 3.6, py: 0.5, plano: true, rot: -s.A * 2.6, emis: 0.4 }); };
/** Un salto del río: una línea de espuma de orilla a orilla. */
PINTA.salto = (o) => { for (let i = -5; i <= 5; i++) { pinta('m:espuma', i * 0.72, -0.02, o.z + 0.12 * (i % 2), 0.62 + 0.16 * sin(s.A * 9 + i * 2.2), { w: 1.25, py: 0.35, emis: 0.45 }); pinta('m:espuma', i * 0.72, 0, o.z - 0.7, 1.5, { w: 1.1, py: 0.5, plano: true, emis: 0.35, al: 0.8 }); } };
PINTA.varada = (o) => barca(o.x, 0, o.z, {}, null);
/** La barca con quien vaya dentro: primero lo de dentro, luego ella y las ranas, y por último la popa, que les tapa las piernas. */
function barca(x, y, z, { rot = 0, vuelta = 0 } = {}, dentro) {
  if (cos(vuelta) < 0) vuelta += PI; // por los dos lados es igual: así la punta de cerca es siempre la popa
  const c = cos(vuelta), n = sin(vuelta), q = { w: 1, px: 0, rot, dir: vuelta ? [c || 1e-6, -n] : [0, 0], emis: 0.12 }; pinta('m:canoa', x, y - 0.12, z, 1, q); dentro?.(); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); pinta('m:popa', x - ESLORA * n, y - 0.12, z - ESLORA * c, 1, q); gl.disable(gl.CULL_FACE); // la popa se coloca por su punta: si no, el agua la tapa
}
async function actoRio(v, nivel) {
  const N = RIO[suave ? 'facil' : nivel], Z0 = 9, FIN = Z0 + N.largo, C0 = [], az = (n) => floor(random() * n); let antes = 1, k = 0;
  for (let z = Z0 + 15; z < FIN - 12; z += N.paso, k++) {
    if (k % 6 === 4) { C0.push({ t: 'salto', z }, ...[-1, 0, 1].map((i) => ({ t: 'estrella', x: i * 0.9, z: z + 2.2 + abs(i) * 0.4, y: 1.7 }))); continue; }
    if (k === 9) { C0.push({ t: 'gira', x: 0, z: z + 1 }); continue; }
    let libre = az(3); if (libre === antes) libre = (libre + 1 + az(2)) % 3; antes = libre; const otras = [0, 1, 2].filter((i) => i !== libre), dos = nivel === 'dificil' || (nivel === 'normal' && k % 2);
    if (k % 6 === 2) C0.push({ t: 'flota', x: 0, z, v: 0.7 + random() * 0.4, f: random() * 6 }); else (dos ? otras : [otras[az(2)]]).forEach((i) => C0.push({ t: 'piedra', x: CALLES[i], z: z + random() * 0.8, h: 1.25 + random() * 0.35, esp: random() < 0.5 ? 1 : -1 }));
    if (k % 6 === 2) continue; if (k % 3 === 1) C0.push({ t: 'nenu', x: CALLES[libre], z }); else for (let i = 0; i < 3; i++) C0.push({ t: 'estrella', x: CALLES[libre], z: z - 0.9 + i * 0.9, y: 0.75 });
  }
  const orillas = ladera(3, FIN + 40, { lejos: 1.5, matas: ['juncos', 'helecho', 'juncos', 'setas-no', 'roca', 'juncos'] }).map((o) => (o.arbol || o.z < Z0 || o.z > FIN + 10 ? o : { ...o, x: o.x + Math.sign(o.x) * 0.95 })), va = { t: 'varada', x: 0, z: Z0 + 0.6 };
  if (!await monta(v, new RegExp(`^(${FUERA_DE_CASA}|agua|tronco$|salpica|juncos|nenufar|rana|ella-(tobogan|nenufar|mareada))`), { acto: 'rio', agua: [Z0, FIN + 9], cauce: ORILLA, atras: 0.7, niebla: 15, tinta: [0.03, 0.06, 0.05], ancho: 1, cosas: [...orillas, { t: 'corriente', z: 40 }, va, ...C0, { t: 'arco', z: Z0 + 42, h: 9 }, { t: 'arco', z: FIN - 26, h: 9, esp: -1 }, ...hileras(3, 7, [0])], bichos: 0.6 })) return; s.vacio = true; await hazTroncos(); s.vacio = false; if (!sigue(v)) return;
  const una = s, ranas = [], b = { rot: 0, giro: 0, golpe: -9, y0: 0, dando: 0 }; let sube = false, dichos = 0; destapa(); s.sinSalto = true; di('rio1'); await espera(0.3); await llega(Z0 - 1.6, v); if (!sigue(v)) return;
  s.fase = 'toca'; mision = 'rio1'; const de = s.A; s.toques = () => (sube ? [] : [[0, 0.6, va.z, 1.3, () => { sube = true; }]]); await hasta(() => sube || s.A - de > 9, v); if (!sigue(v)) return; s.toques = null; s.fase = 'saluda';
  son.salta(); s.vy = 5.2; await lleva3(s, { z: va.z, x: 0 }, 0.85, true); if (!sigue(v)) return; s.cosas = s.cosas.filter((o) => o !== va); son.agua(); for (let i = 0; i < 2; i++) s.cosas.push({ t: 'salpica', x: i ? 0.9 : -0.9, z: s.z - 0.3, t0: s.A });
  Object.assign(s, { fase: 'huye', y: 0, vy: 0, quiso: 0, meta: 0, ancho: 2.5 }); s.cam.y = 2.55; $('salta').hidden = true;
  const moja = (n = 2) => { son.agua(); for (let i = 0; i < n; i++) s.cosas.push({ t: 'salpica', x: s.x + (i % 2 ? 0.75 : -0.75) * (1 + floor(i / 2) * 0.6), z: s.z + 0.9 - i * 0.3, t0: s.A }); };
  s.pintaElla = () => {
    const { A } = s, y = s.y + 0.05 * sin(A * 2.6), t = lim((A - b.giro) / 2.1), g = b.giro && t < 1 ? t * t * (3 - 2 * t) * 4 * PI : 0, c = cos(g), n = s.vacila > A ? 'mareada' : 'tobogan', brinca = max(0, 1 - (A - b.golpe) * 1.6) * abs(sin((A - b.golpe) * 12)) * 0.16;
    if (s.y < 0.1) pinta('m:espuma', s.x, 0, s.z + 0.2, 3.3, { w: 1.95 + 0.1 * sin(A * 8), py: 0.5, plano: true, emis: 0.4, al: 0.9, rot: -g });
    barca(s.x, y, s.z, { rot: b.rot * 0.5, vuelta: g + b.rot * 0.7 }, () => { const id = E && T[`ella-${n}`] ? `ella-${n}` : 'cuerpo', de = c < 0 && T['ella-mareada'] ? 'ella-mareada' : id, m = de === 'ella-mareada'; pinta(de, s.x, y + (m ? -0.28 : 0.06) + brinca, s.z, m ? 1.55 : 1.15, { w: (m ? 1.55 : 1.15) * T[de].a * max(0.12, abs(c)), rot: b.rot * 0.4 + 0.03 * sin(A * 6), lejos: 0, emis: 0.42 }); ranas.forEach((r, i) => { const q = min(1, (A - r) / 0.5), X = [-0.42, 0.42, 0][i], Z = [0.55, 0.6, 0.95][i]; pinta('rana', s.x + X * c, y + 0.42 + sin(q * PI) * 0.7 + brinca * 1.5 + 0.03 * abs(sin(A * 4 + i)), s.z - Z * (i === 2 ? -1 : 1), 0.44, { emis: 0.25 }); }); });
  };
  let vel = 1, aire = null, dice = false, llegada = false; manda('rio2');
  s.alAvanzar = (dt) => {
    if (s.fase !== 'huye') return; const { A } = s, metido = b.giro && A - b.giro < 2.1; vel = mez(vel, metido ? 0.5 : A - b.golpe < 0.5 ? 1.5 : N.v, 1 - exp(-dt * 2)); s.vel = vel; s.z += vel * dt; const x0 = s.x; if (!metido) { s.meta = lim(s.quiso, -2.5, 2.5); haciaLado(dt, 3.4, 5); } b.rot = mez(b.rot, lim((x0 - s.x) / max(dt, 0.001) / 5, -0.45, 0.45), 1 - exp(-dt * 7));
    if (aire) { const k = (s.z - aire.z) / aire.l; s.y = 4 * aire.h * k * (1 - k); if (k >= 1) { s.y = 0; aire = null; s.tiembla = A; moja(4); suena('plof', 0.8); b.golpe = A - 0.2; if (s.z >= FIN) llegada = true; } }
    for (const o of s.cosas) {
      const d = o.z - s.z; if (d < -3 || d > 6 || o.ya) { if (o.t === 'flota') o.x = 1.9 * sin(A * o.v + o.f); continue; }
      if (o.t === 'estrella' && abs(d) < 0.7 && abs(o.x - s.x) < 1.05 && abs(o.y - s.y - 0.7) < 1) { o.ya = 1; suma(1); son.estrella(s.n); chispas(o.x, o.y + 0.2, o.z, 9); }
      if (o.t === 'nenu' && abs(d) < 1.1 && abs(o.x - s.x) < 1.35) { o.ya = o.sube = 1; suma(2); son.brinco(); if (ranas.length < 3) ranas.push(A); chispas(o.x, 0.6, o.z, 8, { c: [0.6, 1, 0.5] }); }
      if (o.t === 'salto' && d < 0.3) { o.ya = 1; aire = { z: s.z, l: 4.6, h: 1.35 }; son.tobogan(); s.celebra = A; }
      if (o.t === 'gira' && d < 1.1) { o.ya = 1; if (abs(o.x - s.x) < 1.6) { b.giro = A; vel = 0.7; son.sube(); di('rio3'); lleva3(s, { x: 0 }, 0.8); s.quiso = 0; setTimeout(() => { if (s === una) { s.vacila = s.A + 1.3; suma(2); } }, 2100 / PRISA); } else suma(1); }
      if (o.t === 'flota') o.x = 1.9 * sin(A * o.v + o.f);
      if ((o.t === 'piedra' && abs(d - 0.7) < 0.6 && abs(o.x - s.x) < 1.12 || o.t === 'flota' && abs(d - 0.9) < 0.6 && abs(o.x - s.x) < 1.5) && !aire) { o.ya = 1; b.golpe = A; vel = -0.6; s.tiembla = A; suena('toc', 1, 0.7); son.tropiezo(); moja(2); const l = o.x - s.x > 0 ? -1 : 1, q = s.x + l * 1.5; s.quiso = abs(q) > 2.4 ? s.x - l * 2.4 : q; if (dichos++ < 1) di('rio2'); }
    }
    if (!dice && s.z > FIN - 17) { dice = true; di('rio4'); } if (!aire && !llegada && s.z >= FIN - 7.5) { aire = { z: s.z, l: 7.5, h: 2.7 }; son.tobogan(); son.sube(); s.celebra = A; }
    mueveLuz(dt); vuelaChispas(dt); mueveCamara(dt); return true;
  };
  await hasta(() => llegada, v); if (!sigue(v)) return; mision = null; s.fase = 'saluda'; s.alAvanzar = null; for (let i = 0; i < 6; i++) { moja(2); s.cosas.push({ t: 'salpica', x: (i - 2.5) * 0.7, z: s.z - 1.6, t0: s.A }); await espera(0.09); } await tapa(); if (!sigue(v)) return;
  // en la orilla, empapada y con un nenúfar en la cabeza; las ranas saltan alrededor
  s.cosas = s.cosas.filter((o) => o.t !== 'corriente' && o.t !== 'salpica'); Object.assign(s, { z: FIN + 12, x: 0, meta: 0, quiso: 0, vel: 0, y: 0, vy: 0, tope: FIN + 12, ancho: 1.6 }); s.cam.y = 2.25; s.atras = 0; s.cosas.push(...[-1.15, 1.2, 1.9].slice(0, max(1, ranas.length)).map((x, i) => ({ t: 'adorno', id: 'rana', x, y: 0, z: FIN + 12.3 + i * 0.5, h: 0.62, bota: 5 + i, emis: 0.2, sombra: 0.3 })));
  s.pintaElla = () => { if (T['ella-nenufar']) { sombra(s.x, s.z, 0.4); pinta('ella-nenufar', s.x, 0.02 * abs(sin(s.A * 5)), s.z, 1.7, { lejos: 0, emis: 0.4 }); } else princesa(); }; destapa(); son.arpa(); await espera(0.5); suma(5); son.fanfarria(); await di('rio5'); if (!sigue(v)) return; await espera(0.8); s.pintaElla = null; chispas(0, 0.8, s.z, 20, { c: [0.7, 0.9, 1] }); s.sinSalto = false; mision = 'n4'; await llega(FIN + 24, v); if (sigue(v)) await tapa();
}
