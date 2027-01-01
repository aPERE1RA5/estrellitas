// El estado, el bucle, las escenas de película y el arranque del Volcán. Va detrás de todo lo demás.
const C = () => 0, dC = () => 0, H = () => 0, son = { ...hazSon('piedra') };
const nuevo = () => ({ A: 0, n: 0, x: 0, z: 0, y: 0, vy: 0, vel: 0, meta: 0, quiso: 0, paso: 0, giro: -9, brinco: 4.6, celebra: -9, susto: -9, ultimo: 0, tiembla: -9, fase: 'inicio', acto: '', tw: [], parts: [], mallas: [], camF: null, camK: 4, corte: true, toques: null, alAvanzar: null });
let s = nuevo(), nivelAhora = 'normal';
pantalla = (x, y, z) => aPantalla(Array.isArray(x) ? x : enRuta(x, y, z)); // `comun.js` pregunta en metros del camino
const alSumar = () => {}, suma = (n) => { s.n += n; $('cuenta').textContent = s.n; $('estrellas').animate?.([{ scale: 1.25 }, { scale: 1 }], 220); };
const parteM = (p, vel, c, vida = 0.7, g = 3, tam = 0.16) => { if (s.parts.length < 150) s.parts.push({ x: p[0], y: p[1], z: p[2], vx: vel[0], vy: vel[1], vz: vel[2], t: 0, vida: vida * (0.7 + random() * 0.6), g, tam: tam * (0.7 + random() * 0.8), c }); };
const chispasM = (p, n, c = [1, 0.82, 0.35]) => { for (let i = 0; i < n; i++) { const a = random() * 6.28, b = random() * 2 - 0.6, v = 0.9 + random() * 2; parteM(p, [cos(a) * v, b * v + 1, sin(a) * v], c); } };
const lleva3 = (o, d, t, lineal) => new Promise((r) => { s.tw = s.tw.filter((w) => w.o !== o || !Object.keys(d).some((k) => k in w.d)); s.tw.push({ o, d, de: Object.fromEntries(Object.keys(d).map((k) => [k, o[k] ?? 0])), t: 0, dura: QUIETO ? 0.01 : t, lineal, r }); });
const tapa = async (como = '') => { $('velo').className = `va ${como}`; await espera(0.95); }, FUERA = Symbol('fuera');
/** Una escena de película: bandas negras y ⏭. Si la pasa, se deja a medias y sigue lo de después. Devuelve si la ha visto entera. */
async function pelicula(v, guion) {
  let fuera_ = false; const ok = () => { if (fuera_ || !sigue(v)) throw FUERA; }; s.fase = 'cine'; document.body.classList.add('cine'); $('pasa').hidden = false; $('mandos').hidden = true; $('velo').className = ''; $('pasa').onclick = () => { fuera_ = true; hablando?.(); calla(); };
  try { await guion({ espera: async (t) => { const f = s.A + t; await hasta(() => fuera_ || s.A >= f, v); ok(); }, di: async (n) => { await di(n); ok(); } }); } catch (e) { if (e !== FUERA) throw e; }
  if (!sigue(v)) return false; s.tw = []; s.sigueA = null; document.body.classList.remove('cine'); $('pasa').hidden = true; $('mandos').hidden = false; return !fuera_;
}
function avanza(dt) {
  s.A += dt; const { A } = s; for (const w of s.tw) { w.t += dt; const k = lim(w.t / w.dura), e = w.lineal ? k : k * k * (3 - 2 * k); for (const q in w.d) w.o[q] = mez(w.de[q], w.d[q], e); if (k >= 1) w.r(); } s.tw = s.tw.filter((w) => w.t < w.dura); for (const f of s.sigueA || []) f();
  if (s.fase === 'paseo') { // anda hacia el dedo mientras lo tenga puesto
    const quiere = dedo && A - s.giro > 0.8; s.vel = mez(s.vel, quiere ? s.rapidez * lim((s.tope - s.z + 2) / 1.6, 0.12) : 0, 1 - exp(-dt * (quiere ? 5 : 9))); if (s.y > 0 && s.vel < 3) s.vel = mez(s.vel, dedo ? 3.6 : 2.4, 1 - exp(-dt * 6)); if (A - s.giro < 0.75) s.vel = max(s.vel, 2.2); const antes = s.paso; s.z += s.vel * dt; s.paso += dt * s.vel * 2.3; if (s.y <= 0.02 && s.vel > 0.6 && floor(antes / PI) !== floor(s.paso / PI)) { son.paso(); s.pisa?.(); } s.meta = lim(s.quiso, -s.ancho, s.ancho); haciaLado(dt, 5 * lim(s.vel / 2));
    if (s.y > 0 || s.vy > 0) { s.vy -= 11.5 * dt; s.y = max(0, s.y + s.vy * dt); if (s.y === 0) { s.vy = 0; son.cae(); } } if (s.vel > 0.1 || A - s.ultimo > 14) s.ultimo = A;
  } else { s.vel = 0; s.ultimo = A; }
  s.alAvanzar?.(dt); for (const p of s.parts) { p.t += dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } s.parts = s.parts.filter((p) => p.t < p.vida);
  if (s.camF) { const [p, m] = s.camF, k = s.corte ? 1 : 1 - exp(-dt * s.camK), t = A - s.tiembla, b = QUIETO ? 0 : max(0, 1 - t / 0.9) ** 2 * 0.09; for (let i = 0; i < 3; i++) { cam.p[i] = mez(cam.p[i], p[i], k); cam.m[i] = mez(cam.m[i], m[i], k); } const g = cam.p[0]; cam.p[0] += b * sin(t * 47); ejes(b * 0.12 * sin(t * 39)); cam.p[0] = g; s.corte = false; }
  recuerda(dt, (s.fase === 'paseo' && s.vel < 0.1) || (s.fase === 'juego' && !dedo)); $('salta').hidden = s.fase !== 'paseo'; $('salta').classList.toggle('late', !!s.pista && s.y === 0);
}
/** La nitidez: `mide` (comun.js) la baja cuando va justa; aquí vuelve a subir si van bien 4 s seguidos, y si subirla la hace ir mal, ese es su tope. */
const NI = { t: 0, n: 0, malos: 0, res: 0, tope: min(devicePixelRatio || 1, 1.5), subio: -99, de: 0 };
function subeNitidez() {
  const t = performance.now(), ms = t - NI.t; NI.t = t; if (ms > 500 || $('velo').classList.contains('va')) { NI.n = NI.malos = 0; return; } if (res < NI.res - 0.01 && t - NI.subio < 25000) NI.tope = max(0.8, NI.de); NI.res = res;
  NI.n++; NI.malos += ms > 21; if (NI.n < 240) return; const bien = NI.malos / NI.n < 0.05; NI.n = NI.malos = 0; if (bien && res < NI.tope - 0.02) { NI.de = res; res = NI.res = min(NI.tope, res * 1.1); NI.subio = t; medidas(); }
}
function cuadro() { subeNitidez(); tocables = (s.toques?.() || []).map(([p, r, f]) => [p, 0, 0, r, f]); pintaVolcan(); }
const ACTOS = [actoLago, actoCascaron];
async function empieza(desde = 0, _ = false, nivel = nivelAhora, cuantos = 99) {
  abreAudio(); const v = ++vivo; hablando?.(); empiezaMedida(); mision = null; $('portada').hidden = true; $('mandos').hidden = true; await tapa(); if (!sigue(v)) return; s.mallas.forEach(sueltaMalla); s = nuevo(); $('cuenta').textContent = 0;
  for (const [i, acto] of ACTOS.slice(desde, desde + cuantos).entries()) { if (i) { await tapa(); if (!sigue(v)) return; const pts = s.n; s.mallas.forEach(sueltaMalla); s = nuevo(); s.n = pts; } for (const l of LUZ) l.c = [0, 0, 0]; await acto(v, nivel); if (!sigue(v)) return; }
  mision = null; s.fase = 'fin'; $('fluidez').textContent = fluidez(); $('mandos').hidden = true; $('pasa').hidden = true; document.body.classList.remove('cine'); $('portada').hidden = false; $('velo').className = '';
}
for (const b of document.querySelectorAll('[data-desde]')) b.addEventListener('click', () => empieza(+b.dataset.desde));
for (const b of document.querySelectorAll('[data-nivel]')) b.addEventListener('click', () => { nivelAhora = b.dataset.nivel; for (const o of document.querySelectorAll('[data-nivel]')) o.classList.toggle('puesto', o === b); });
/** Detrás de la portada: el lago, y la cámara que lo cruza despacio. */
function hazPortada() { const G = hazLago(); s.mallas = [G.piso, G.pared]; MUNDO = { ...LUZ_LAGO, duros: () => pintaLago(G), dibujos: () => { alumbra(G.canta); return []; } }; s.alAvanzar = () => { const a = s.A * 0.6, u = 8 + a % 90, p = RUT.en(u, 0.8 * sin(a * 0.2)), m = RUT.en(u + 9, 0); p[1] = 2.1; m[1] = 1.7; s.camF = [p, m]; if (floor(s.A / 0.9) !== s.toque) { s.toque = floor(s.A / 0.9); const c = G.canta[floor(random() * G.canta.length)]; c.on = s.A; } }; }
window.paseo = { get ac() { return ac; }, get s() { return s; }, get cam() { return cam; }, prisa: (n) => { PRISA = n; }, empieza, di, pantalla: (...a) => pantalla(...a), aPantalla, salta, cuadro, avanza, gl, toca: () => tocables, get mision() { return mision; }, get tris() { return tris; }, memoria: () => (MEMO + Object.values(T).reduce((a, t) => a + t.w * t.h * 4 * 1.33, 0) + REF.w * REF.h * 6) / 1048576 };
try {
  joyasQue(4); const foto = async (u) => { const i = new Image(); i.src = u; await i.decode(); return createImageBitmap(i, { premultiplyAlpha: 'premultiply' }); };
  await Promise.all(Object.entries(DATOS.img).map(async ([n, u]) => { const im = await foto(u), rep = /^(cristal|roca|cascara|lava)$/.test(n); gl.activeTexture(gl.TEXTURE0); textura(n, im, rep); if (rep) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); im.close(); }));
  for (const n of ['sombra', ...(E ? [] : ['cuerpo', 'coleta', 'brazo', 'pierna', 'suela'])]) await deSvg(n, ...PIEZAS[n]);
  hazPortada(); medidas(); cuadro(); calienta(); document.body.dataset.listo = '1'; requestAnimationFrame(bucle);
} catch (e) { $('fluidez').textContent = `No se ha podido abrir: ${e.message}`; throw e; }
