// ✨ Pintar con luciérnagas: la calma antes de la araña. Siguen el dedo y dejan luz por donde pasa; lo que dibuja cobra vida y se va. Va detrás de bosque-pruebas.js.
// No es una prueba y no se puede perder: con pasar cerca vale, una luciérnaga va delante enseñando por dónde y, si no toca, lo acaban ellas.
// Cada figura son trozos cerrados (medidos desde su centro, con la y hacia abajo); `eje` = por dónde se dobla cada uno.
const ALA = 'M8 -6C30 -128 168 -142 166 -62C164 2 86 12 28 14C104 18 138 66 108 106C76 140 20 92 8 44Z', alReves = (d) => d.replace(/(-?\d+) (-?\d+)/g, (_, x, y) => `${-x} ${y}`);
const FIGURAS_LUZ = [
  { id: 'mariposa', voz: 'lu2', c: [1, 0.62, 0.85], ojos: [[-7, -48], [7, -48]], trozos: [{ d: ALA, eje: [0, 0] }, { d: alReves(ALA), eje: [0, 0] }, { d: 'M0 -66C16 -66 15 -40 10 -34C14 10 10 60 0 72C-10 60 -14 10 -10 -34C-15 -40 -16 -66 0 -66Z', eje: [0, 0], suelto: 1 }] },
  { id: 'pez', voz: 'lu3', c: [0.5, 0.85, 1], ojos: [[96, -20]], trozos: [{ d: 'M152 4C96 -100 -56 -104 -104 0C-56 104 96 100 152 4Z', eje: [0, 0] }, { d: 'M-98 0C-130 -30 -150 -66 -172 -76C-158 -26 -158 26 -172 76C-150 66 -130 30 -98 0Z', eje: [-98, 0] }] },
  { id: 'conejo', voz: 'lu4', c: [1, 0.85, 0.5], ojos: [[112, -44]], trozos: [{ d: 'M-112 128C-160 122 -168 62 -122 58C-112 -12 -46 -36 26 -16C30 -58 58 -84 96 -84C142 -82 168 -52 160 -26C152 2 118 6 100 10C108 52 98 86 88 104C116 104 122 128 100 130C40 134 -60 134 -112 128Z', eje: [-40, 128] }, { d: 'M66 -78C36 -112 26 -160 48 -168C78 -166 92 -116 90 -86Z', eje: [78, -80] }, { d: 'M98 -84C96 -122 116 -162 136 -154C152 -136 134 -98 122 -78Z', eje: [110, -80] }] },
];
const LUCES = { facil: { cerca: 50, basta: 0.68 }, normal: { cerca: 42, basta: 0.76 }, dificil: { cerca: 34, basta: 0.84 } }, SITIO_LUZ = [500, 262];
/** Prepara una figura: los puntos de su contorno y, de cada trozo, su relleno de luz como textura. */
function hazFigura(q) {
  if (q.puntos) for (const t of q.trozos) if (T[t.tex]) { gl.deleteTexture(T[t.tex].t); delete T[t.tex]; } q.puntos = [];
  q.trozos.forEach((t, k) => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', t.d); const L = p.getTotalLength(), n = Math.round(L / 13), xs = [], ys = []; for (let i = 0; i < n; i++) { const o = p.getPointAtLength(i / n * L); q.puntos.push({ x: o.x, y: o.y, k, on: 0, suelto: t.suelto }); xs.push(o.x); ys.push(o.y); }
    const x0 = min(...xs) - 14, y0 = min(...ys) - 14, w = max(...xs) + 14 - x0, h = max(...ys) + 14 - y0, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), G = g.createRadialGradient(w / 2, h * 0.45, 4, w / 2, h / 2, max(w, h) * 0.62), col = q.c.map((v) => Math.round(v * 255)); G.addColorStop(0, `rgba(255,255,240,.92)`); G.addColorStop(1, `rgba(${col},.62)`);
    g.translate(-x0, -y0); g.fillStyle = G; g.shadowColor = `rgba(${col},1)`; g.shadowBlur = 12; g.setTransform(1, 0, 0, 1, 0, 0); g.translate(-x0, -y0); g.fill(new Path2D(t.d)); t.tex = `luz-${q.id}-${k}`; textura(t.tex, c); t.caja = [x0 + w / 2, y0 + h / 2, w, h];
  });
}
/** Cómo está la figura en cada momento `t` de su vida: dónde, cuánto mide, girada, y cada trozo (ancho, alto, giro). */
function viveFigura(q, t) {
  const m = max(0, t - 1), { A } = s, [X, Y] = SITIO_LUZ, r = { x: X, y: Y, e: 1 + 0.06 * sin(lim(t / 0.8) * PI), rot: 0, sx: 1, sy: 1, al: 1, de: (k) => [1, 1, 0] };
  if (q.id === 'mariposa') { const a = t > 0.5 ? 0.42 + 0.58 * abs(cos(A * 6.5)) : 1; r.de = (k) => [k < 2 ? a : 1, 1, 0]; r.x += 120 * sin(m * 1.7) * lim(m); r.y -= 14 * m * m * m + 14 * sin(m * 6) * lim(m); r.rot = 0.2 * sin(m * 1.7) * lim(m); r.e *= 1 - 0.13 * m; r.al = su(4, 3.2, m); }
  if (q.id === 'pez') { r.de = (k) => [k ? 0.72 + 0.28 * cos(A * 9) : 1, 1, k ? 0.3 * sin(A * 9) : 0]; r.x += 26 * m * m * m; r.y += 26 * sin(m * 2.4) * lim(m); r.rot = -0.12 * cos(m * 2.4) * lim(m); r.e *= 1 - 0.08 * m; r.al = su(3.6, 2.8, m); }
  if (q.id === 'conejo') { const f = (m * 1.5) % 1, salta = m > 0 ? sin(f * PI) : 0; r.x += 105 * m * lim(m); r.y += -78 * salta + 46 * lim(m); r.sy = m > 0 ? 0.9 + 0.14 * salta : 1; r.sx = 2 - r.sy; r.rot = m > 0 ? 0.16 * cos(f * PI) : 0; r.de = (k) => [1, 1, k ? 0.2 * sin(A * 8 + k) + 0.25 * salta : 0]; r.e *= 1 - 0.09 * m; r.al = su(3.6, 2.9, m); }
  return r;
}
/** Lleva un punto de la figura a la lámina: primero lo dobla su trozo y luego se mueve la figura entera. */
const gira2 = (x, y, a) => [x * cos(a) + y * sin(a), y * cos(a) - x * sin(a)];
function ponPunto(r, tr, k, x, y) { const [a, b, g] = r.de(k), [ex, ey] = tr.eje, [u, w] = gira2((x - ex) * a, (y - ey) * b, g), [p, q] = gira2((u + ex) * r.sx * r.e, (w + ey) * r.sy * r.e, r.rot); return [r.x + p, r.y + q]; }
function pintaFigura(q, t, f) {
  const { A } = s, vive = t >= 0, r = vive ? viveFigura(q, t) : { x: SITIO_LUZ[0], y: SITIO_LUZ[1], e: 1, rot: 0, sx: 1, sy: 1, al: 1, de: () => [1, 1, 0] }, en = (tr, k, x, y) => ponPunto(r, tr, k, x, y); if (r.al < 0.01) return;
  if (vive) { resplandor(r.x, r.y, 520 * r.e, q.c, 0.34 * r.al * lim(t / 0.7)); q.trozos.forEach((tr, k) => { const [cx, cy, w, h] = tr.caja, [x, y] = en(tr, k, cx, cy), [a, b, g] = r.de(k); trozo(tr.tex, x, y, h * b * r.sy * r.e, { w: w * a * r.sx * r.e, py: 0.5, emis: 1, al: 0.85 * r.al * lim(t / 0.7), rot: r.rot + g }); }); }
  q.puntos.forEach((p, i) => { const [x, y] = en(q.trozos[p.k], p.k, p.x, p.y); if (p.on) { const k = su(0, 0.3, A - p.on), l = 0.75 + 0.25 * sin(A * 4 + i * 0.9); if (i % 2 === 0) trozo('punto', x, y, 40 * r.e, { py: 0.5, emis: 1, al: 0.36 * k * l * r.al, tin: q.c }); trozo('punto', x, y, (10 + 3 * l) * r.e, { py: 0.5, emis: 1, al: k * r.al, tin: [1, 1, 0.8] }); } else if (!p.suelto) { const l = 0.5 + 0.5 * sin(A * 3 - i * 0.25); trozo('punto', x, y, 10.5 + 3 * l, { py: 0.5, emis: 1, al: (0.7 + 0.3 * l) * f.sale, tin: [0.82, 0.96, 1] }); }; });
  if (vive && t > 0.6) { const ab = (A % 2.7) > 2.55 ? 0.12 : 1; for (const [x, y] of q.ojos) { const [a, b] = en({ eje: [0, 0] }, -1, x, y), R = (q.ojos.length > 1 ? 10 : 20) * r.e; trozo('lisa2', a, b, R * ab, { w: R, py: 0.5, emis: 1, al: r.al, tin: [0.09, 0.08, 0.22] }); trozo('lisa2', a + R * 0.16, b - R * 0.2 * ab, R * 0.34 * ab, { w: R * 0.34, py: 0.5, emis: 1, al: r.al }); } }
}
DIBUJOS.lisa2 = [64, 64, '<circle cx="32" cy="32" r="30" fill="#fff"/>'];
/** Lo que ha dibujado ella: se cierra, abre los ojos, le salen alas y echa a volar. */
function pintaSuyo(o) {
  const { A } = s, t = A - o.t0, m = max(0, t - 0.9), x = o.x + 60 * sin(m * 2 + o.f) * lim(m), y = o.y - 26 * m * m - 10 * sin(m * 7) * lim(m), e = 1 - 0.1 * m, al = su(4, 3.2, m), a = 0.4 + 0.6 * abs(cos(A * 8)), h = o.r * 1.15 * su(0.3, 0.9, t); if (al < 0.01) return;
  if (h > 1) for (const l of [-1, 1]) { const w = h * T['luz-mariposa-0'].a * a; trozo('luz-mariposa-0', x + l * w * 0.5, y, h * e, { w: w * e, py: 0.5, esp: l, emis: 1, al: 0.8 * al }); }
  o.p.forEach(([u, w], i) => { const X = x + u * e, Y = y + w * e; if (i % 2 === 0) trozo('punto', X, Y, 40 * e, { py: 0.5, emis: 1, al: 0.36 * al, tin: o.c }); trozo('punto', X, Y, 13 * e, { py: 0.5, emis: 1, al, tin: [1, 1, 0.8] }); });
  if (t > 0.6) for (const l of [-1, 1]) { const R = min(30, o.r * 0.3) * e, X = x + l * R * 0.75, ab = (A + o.f) % 2.4 > 2.25 ? 0.12 : 1; trozo('lisa2', X, y, R * 1.35 * ab, { w: R * 1.35, py: 0.5, emis: 1, al }); trozo('lisa2', X + 1, y, R * 0.7 * ab, { w: R * 0.7, py: 0.5, emis: 1, al, tin: [0.09, 0.08, 0.22] }); }
}
async function actoLuces(v, nivel) {
  const N = LUCES[nivel], bichos = Array.from({ length: 11 }, (_, i) => ({ x: 300 + 40 * i, y: 200 + (i * 97) % 260, f: i * 1.9 })), el = { n: 'varita', y: 652, h: 150 };
  const f = lamina('claro', () => {
    const { A } = s, m = medio(); lucesDe(6, 0.5);
    for (const [n, x, h] of [['ardilla', 500 - m * 0.8, 92], ['erizo', 500 + m * 0.8, 84]]) { const b = A - f.fiesta < 1.8 ? abs(sin((A - f.fiesta) * 8 + x)) * 14 : 0; somb(x, 648, h * 0.9); trozo(n, x, 648 - b, h, { emis: 0.3, esp: n === 'erizo' ? -1 : 1 }); }
    if (f.fig) pintaFigura(f.fig, f.vive ? A - f.vive : -1, f); for (const o of f.suyos) pintaSuyo(o); f.trazo.forEach(([x, y], i) => { if (i % 2 === 0) trozo('punto', x, y, 42, { py: 0.5, emis: 1, al: 0.36, tin: f.color }); trozo('punto', x, y, 13, { py: 0.5, emis: 1, al: 1, tin: [1, 1, 0.8] }); });
    somb(500, el.y, el.h * 0.6); suya(el.n, 500, el.y - (A - f.fiesta < 1.8 && el.n !== 'varita' ? abs(sin((A - f.fiesta) * 7)) * 12 : 0), el.h, { emis: 0.5 + 0.1 * f.corona }); if (f.corona > 0.01) resplandor(500, el.y - el.h * 0.88, el.h * 1.5, [1, 0.95, 0.6], 0.14 * f.corona);
    for (const b of bichos) bicho(b.x, b.y, 8 - 2.4 * f.corona, b.f);
  }, { fig: null, vive: 0, sale: 0, suyos: [], trazo: [], color: [1, 0.7, 0.9], corona: 0, fiesta: -9, base: suave ? [0.72, 0.8, 0.98] : [0.42, 0.5, 0.72], focos: () => [[500, 590, 190, 0.5, [1, 0.95, 0.82]], [bichos[0].x, bichos[0].y, 210, 0.45, [0.85, 1, 0.5]], [560, 130, 380, 0.25, [0.7, 0.85, 1]]] });
  if (!await montaLamina(v, /^(claro|ardilla|erizo)/, f, { acto: 'luces', fase: 'escucha' })) return; const una = s; for (const q of FIGURAS_LUZ) hazFigura(q); calienta();
  let dedo2 = null, ult = s.A, notas = 0, guia = 0; const llega2 = (i) => { const a = i / bichos.length; return [500 + (a - 0.5) * 74, el.y - el.h * (0.93 + (i % 2 ? 0.17 : 0.04) - 0.09 * abs(a - 0.5))]; };
  const enciende = (p) => { if (p.on) return; p.on = s.A; if (notas++ % 5 === 0) cajita([72, 74, 76, 79, 81, 84, 81, 79, 76, 74][floor(notas / 5) % 10], 0, 0.8); }, pasa = (x, y) => { if (!f.fig || f.vive) return; for (const p of f.fig.puntos) if (hypot(SITIO_LUZ[0] + p.x - x, SITIO_LUZ[1] + p.y - y) < N.cerca) enciende(p); };
  f.baja = (x, y) => { dedo2 = [x, y]; ult = s.A; if (f.libre) f.trazo = [[x, y]]; else pasa(x, y); };
  f.mueve = (x, y) => { if (!dedo2) return; ult = s.A; quieta = 0; const [a, b] = dedo2, d = hypot(x - a, y - b), n = max(1, Math.ceil(d / 16)); if (f.libre) { if (d < 11) return; for (let i = 1; i <= n && f.trazo.length < 110; i++) f.trazo.push([mez(a, x, i / n), mez(b, y, i / n)]); if (f.trazo.length % 7 === 0) cajita(72 + [0, 2, 4, 7, 9, 12][floor(f.trazo.length / 7) % 6], 0, 0.7); } else for (let i = 1; i <= n; i++) pasa(mez(a, x, i / n), mez(b, y, i / n)); dedo2 = [x, y]; };
  f.sube = () => { dedo2 = null; if (f.libre) nace(); };
  /** Suelta el dedo: si ha dibujado algo, cobra vida (lo muy pequeño también vale: se redondea). */
  const nace = () => { let l = f.trazo; f.trazo = []; if (!l.length || f.suyos.length >= 6) return; if (l.length < 7) { const [x, y] = l[0]; l = Array.from({ length: 16 }, (_, i) => [x + 34 * cos(i / 16 * 6.283), y + 34 * sin(i / 16 * 6.283)]); } const xs = l.map((p) => p[0]), ys = l.map((p) => p[1]), x = (min(...xs) + max(...xs)) / 2, y = (min(...ys) + max(...ys)) / 2; f.suyos.push({ p: l.map(([a, b]) => [a - x, b - y]), x, y, r: lim(max(max(...xs) - min(...xs), max(...ys) - min(...ys)), 60, 190), t0: s.A, f: random() * 6, c: f.color }); f.hechos++; f.color = [[1, 0.7, 0.9], [0.6, 0.9, 1], [1, 0.85, 0.5], [0.7, 1, 0.75]][f.hechos % 4]; f.fiesta = s.A; son.arpa(); son.brillo(); suma(1); brillos(f, x, y, 16); };
  s.alAvanzar = (dt) => {
    const { A } = s; let g = null; if (f.fig && !f.vive) { guia += dt * 16; const l = f.fig.puntos.filter((p) => !p.suelto), faltan = l.filter((p) => !p.on); if (faltan.length) { const p = l[floor(guia) % l.length]; g = [SITIO_LUZ[0] + p.x, SITIO_LUZ[1] + p.y]; } if (A - ult > 16 && s.fase === 'juego' && !dedo2) for (let i = 0; i < 1; i++) { const p = faltan[0]; if (p && A > (f.sola || 0)) { f.sola = A + 0.07; enciende(p); } } }
    bichos.forEach((b, i) => { const [x, y] = f.corona > 0 ? llega2(i) : dedo2 && s.fase === 'juego' ? [dedo2[0] + 26 * cos(A * 3 + b.f), dedo2[1] + 26 * sin(A * 3.7 + b.f)] : i === 0 && g ? g : [500 + (i - 5) * 34 + 40 * sin(A * 0.7 + b.f), 440 + 34 * sin(A * 0.9 + b.f * 2)], k = 1 - exp(-dt * (dedo2 ? 5 + (i % 5) * 1.6 : i === 0 && g ? 7 : 2.4)); b.x = mez(b.x, x, k); b.y = mez(b.y, y, k); });
    f.suyos = f.suyos.filter((o) => A - o.t0 < 5);
  };
  await espera(0.4); if (!sigue(v)) return; son.brillo();
  for (const [i, q] of FIGURAS_LUZ.entries()) {
    f.fig = q; f.vive = 0; f.sale = 0; notas = 0; guia = 0; lleva3(f, { sale: 1 }, 0.9); ult = s.A; if (!i) manda('lu1'); else mision = 'lu1'; quieta = repes = 0; s.fase = 'juego';
    const l = q.puntos.filter((p) => !p.suelto); await hasta(() => l.filter((p) => p.on).length >= l.length * N.basta, v); if (!sigue(v)) return; s.fase = 'escucha'; mision = null; dedo2 = null; q.puntos.forEach((p) => { p.on ||= s.A; }); son.sube(); await espera(0.45); if (!sigue(v)) return;
    f.vive = f.fiesta = s.A; son.arpa(); suma(3); brillos(f, ...SITIO_LUZ, 26, q.c); if (q.id === 'conejo') for (let k = 0; k < 4; k++) suena('salta', 0.5, 1.2, 1 + k * 0.67); else if (q.id === 'pez') suena('agua', 0.5, 1.2, 1); else suena('aleteo', 0.35, 1.5, 1); await Promise.all([hasta(() => !hablando, v).then(() => sigue(v) && di(q.voz)), espera(4.4)]); if (!sigue(v)) return; f.fig = null;
  }
  // y ahora, lo que ella quiera
  f.libre = 1; f.hechos = 0; ult = s.A; s.fase = 'juego'; manda('lu5'); const t0 = s.A; await hasta(() => f.hechos >= 3 || (!dedo2 && s.A - ult > (f.hechos ? 7 : 20)) || s.A - t0 > 60, v); if (!sigue(v)) return; if (f.trazo.length) nace(); s.fase = 'escucha'; mision = null; dedo2 = null; f.libre = 0; await espera(f.hechos ? 2.4 : 0.2); if (!sigue(v)) return;
  await escena(v, async (e) => { el.n = 'alegre'; e.cam({ x: 500, y: 520, z: 1.75 }, 1.6); f.corona = 0.01; await e.espera(0.5); son.sube(); await e.va(f, { corona: 1 }, 1.4); f.fiesta = s.A; son.fanfarria(); suma(3); brillos(f, 500, 505, 24, [1, 1, 0.6]); await e.di('lu6'); await e.espera(0.7); });
  if (sigue(v) && s === una) { for (const q of FIGURAS_LUZ) for (const t of q.trozos) if (T[t.tex]) { gl.deleteTexture(T[t.tex].t); delete T[t.tex]; } await tapa(); }
}
