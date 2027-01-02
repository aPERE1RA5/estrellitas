// Lo común a las dos mitades de las Nubes, la subida (7A) y el castillo (7B): el estado, el bucle, las escenas de película y cómo se mueve todo en una lámina. Va detrás de volcan-laminas.js. Sale de volcan-final.js.
const vertical = () => HH > W * 1.05, hzV = (m) => 440 * 2 ** ((m - 69) / 12), TONADA = [67, 71, 69, 74, 72, 71, 67, 69, 71, 76, 74, 71, 67, 71, 69, 62];
/** Lleva la cámara de una lámina a [x, y, z], con otro encuadre en vertical. */
const miraL = (f, a, b, t = 0) => { const [x, y, z] = vertical() ? b : a; if (!t) Object.assign(f, { x, y, z }); else return lleva3(f, { x, y, z }, t); };
/** Lleva `o` a (x, y) de un salto de `al` de alto. */
const arcoL = (o, x, y, t, al = 90) => { const k = { q: 0 }, x0 = o.x, y0 = o.y, sg = () => { const q = k.q; o.x = mez(x0, x, q); o.y = mez(y0, y, q) - 4 * al * q * (1 - q); }; s.sigueA = [...(s.sigueA || []), sg]; suena('salta', 0.5); return lleva3(k, { q: 1 }, t, true).then(() => { sg(); s.sigueA = (s.sigueA || []).filter((w) => w !== sg); }); };
/** Una frase sin esperarla, y su promesa por si luego hay que esperar. */
const dice = (e, n) => { const d = e.di(n); d.catch(() => {}); return d; };
const C = () => 0, dC = () => 0, H = () => 0, son = { ...hazSon('piedra') };
const nuevo = () => ({ A: 0, n: 0, x: 0, z: 0, y: 0, vy: 0, vel: 0, meta: 0, quiso: 0, paso: 0, giro: -9, brinco: 4.6, celebra: -9, susto: -9, ultimo: 0, tiembla: -9, fase: 'inicio', acto: '', tw: [], parts: [], mallas: [], camF: null, camK: 4, corte: true, toques: null, alAvanzar: null });
let s = nuevo(), nivelAhora = 'normal';
pantalla = (x, y, z) => (s.cine ? (Array.isArray(x) ? [...aPx(x[0], x[1]), enc[4], 1] : [W / 2, HH / 2, 1, 1]) : Array.isArray(x) ? aPantalla(x) : RUT ? aPantalla(enRuta(x, y, z)) : [W / 2, HH / 2, 1, 1]); // `comun.js` pregunta en metros del camino
const suma = (n) => { s.n += n; alSumar(n); $('cuenta').textContent = s.n; $('estrellas').animate?.([{ scale: 1.25 }, { scale: 1 }], 220); };
let noche = [1, 1, 1]; const ponLuces = () => {}, PINTA = {};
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
  if (s.cine?.cuarto) mueveCine(s.cine, dt); else if (s.cine) mueveLamina(dt); s.alAvanzar?.(dt); for (const p of s.parts) { p.t += dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } s.parts = s.parts.filter((p) => p.t < p.vida);
  if (s.camF) { const [p, m] = s.camF, k = s.corte ? 1 : 1 - exp(-dt * s.camK), t = A - s.tiembla, b = QUIETO ? 0 : max(0, 1 - t / 0.9) ** 2 * 0.09; for (let i = 0; i < 3; i++) { cam.p[i] = mez(cam.p[i], p[i], k); cam.m[i] = mez(cam.m[i], m[i], k); } const g = cam.p[0]; cam.p[0] += b * sin(t * 47); ejes(b * 0.12 * sin(t * 39)); cam.p[0] = g; s.corte = false; }
  recuerda(dt, (s.fase === 'paseo' && s.vel < 0.1) || (s.fase === 'juego' && !dedo)); $('salta').hidden = s.fase !== 'paseo' && !(s.fase === 'huye' && s.conSalto); $('salta').classList.toggle('late', !!s.pista && s.y === 0); if (!$('destello').hidden) $('destello').hidden = true;
}
/** La nitidez: `mide` (comun.js) la baja cuando va justa; aquí vuelve a subir si van bien 4 s seguidos, y si subirla la hace ir mal, ese es su tope. */
res = min(res, 1.1); /* empieza sin apurar: si va suelta, sube sola en unos segundos */ const NI = { t: 0, n: 0, malos: 0, res: 0, tope: min(devicePixelRatio || 1, 1.5), subio: -99, de: 0 };
function subeNitidez() {
  const t = performance.now(), ms = t - NI.t; NI.t = t; if (ms > 500 || $('velo').classList.contains('va')) { NI.n = NI.malos = 0; return; } if (res < NI.res - 0.01 && t - NI.subio < 25000) NI.tope = max(0.8, NI.de); NI.res = res;
  NI.n++; NI.malos += ms > 21; if (NI.n < 240) return; const bien = NI.malos / NI.n < 0.05; NI.n = NI.malos = 0; if (bien && res < NI.tope - 0.02) { NI.de = res; res = NI.res = min(NI.tope, res * 1.1); NI.subio = t; medidas(); }
}
function cuadro() { subeNitidez(); tocables = (s.toques?.() || []).map(([p, r, f]) => [p, 0, 0, r, f]); if (s.cine?.cuarto) { const f = s.cine; gl.viewport(0, 0, lienzo.width, lienzo.height); ponLapiz(); encuadra(f); f.cuarto(f); } else if (s.cine) pintaLamina(); else { pintaVolcan(); if (s.encima) { enPx(); s.encima(); } } }
