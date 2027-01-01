// El Mar Profundo: el estado, el bucle, las escenas y el arranque. Va detrás de todo lo demás.
const C = () => 0, dC = () => 0, H = () => 0, noche = [1, 1, 1], ponLuces = () => {}, son = { ...hazSon('hierba') }, CINE = null, PINTA = {};
const CIELO = { clave: 'reino-prueba-estrellas-mar', animal: 'caballito', antes: null, puntos: CABA, lineas: [], en: [0, 0, 1, 1], coste: 14, luz: [250, 8.5], voz: ['n73', 'n73'], alcanza: () => {}, acompana: () => false, hayVara: () => false, fases: /^$/ };
const nuevo = () => ({ A: 0, n: 0, x: 0, z: 0, y: 0, vy: 0, vel: 0, meta: 0, quiso: 0, paso: 0, g: 0, giro: -9, brinco: 3.4, celebra: -9, susto: -9, tiembla: -9, fase: 'inicio', acto: '', tw: [], parts: [], cosas: [], trozos: [], vuela: [], camF: null, camK: 3, corte: true, toques: null, puntos: null, alAvanzar: null });
let s = nuevo(), nivelAhora = 'normal';
/** Dónde se ve un punto del mar: [x, y, píxeles por metro, metros hasta allí]. `dondeElla` (cielo.js) pregunta por s.x, s.z: se le contesta con su sitio de verdad. */
pantalla = (x, y, z) => { if (x === s.x && z === s.z && s.fase !== 'inicio') { if (lu.monta) [x, y, z] = [lu.x, lu.y + 0.8, lu.z]; else { x += cx(s.z); y += suelo(x, z); } } const v = [x - cam.p[0], y - cam.p[1], z - cam.p[2]], p = (b) => v[0] * b[0] + v[1] * b[1] + v[2] * b[2], d = p(cam.F), k = foco() * HH / 2 / max(d, 0.05); return [W / 2 + p(cam.R) * k, HH / 2 - p(cam.U) * k, k, d]; };
const suma = (n) => { s.n += n; alSumar(n); $('cuenta').textContent = s.n; $('estrellas').animate?.([{ scale: 1.25 }, { scale: 1 }], 220); };
const lleva3 = (o, d, t, lineal) => new Promise((r) => { s.tw = s.tw.filter((w) => w.o !== o || !Object.keys(d).some((k) => k in w.d)); s.tw.push({ o, d, de: Object.fromEntries(Object.keys(d).map((k) => [k, o[k] ?? 0])), t: 0, dura: QUIETO ? 0.01 : t, lineal, r }); });
let nVelo = 0; /** Destapa la pantalla, pero después de tres imágenes pintadas debajo: los tirones de estrenar un sitio se los lleva el velo. */
const abreVelo = () => { const n = ++nVelo; let k = 3; const f = () => { if (n !== nVelo) return; if (--k < 0) $('velo').classList.remove('va'); else requestAnimationFrame(f); }; requestAnimationFrame(f); };
const tapa = async (como = '') => { nVelo++; $('velo').className = `va ${como}`; await espera(0.95); };
const FUERA = Symbol('fuera');
/** Una escena de película: bandas negras y ⏭. Si la pasa, se deja a medias y sigue lo de después. Devuelve si se sigue jugando. */
async function pelicula(v, guion) {
  let fuera_ = false; const ok = () => { if (fuera_ || !sigue(v)) throw FUERA; }; s.fase = 'cine'; document.body.classList.add('cine'); $('pasa').hidden = false; $('mandos').hidden = true; abreVelo(); $('pasa').onclick = () => { fuera_ = true; hablando?.(); calla(); };
  try { await guion({ espera: async (t) => { const f = s.A + t; await hasta(() => fuera_ || s.A >= f, v); ok(); }, di: async (n) => { await di(n); ok(); } }); } catch (e) { if (e !== FUERA) throw e; }
  if (!sigue(v)) return false; s.tw = []; s.sigueA = null; document.body.classList.remove('cine'); $('pasa').hidden = true; $('mandos').hidden = false; return true;
}
function avanza(dt) {
  s.A += dt; lu.A = s.A; for (const w of s.tw) { w.t += dt; const k = lim(w.t / w.dura), e = w.lineal ? k : k * k * (3 - 2 * k); for (const q in w.d) w.o[q] = mez(w.de[q], w.d[q], e); if (k >= 1) w.r(); } s.tw = s.tw.filter((w) => w.t < w.dura); if (s.fase === 'inicio' || s.fase === 'fin') { portada(dt); mueveBur(dt); return; }
  s.alAvanzar?.(dt); for (const f of s.sigueA || []) f(); for (const k of s.vuela) k.t += dt; s.vuela = s.vuela.filter((k) => k.t < 1.1); mueveBur(dt); mueveArena(dt); gestos(dt);
  if (s.camF) { const [p, m] = s.camF(), k = s.corte ? 1 : 1 - exp(-dt * s.camK), t = s.A - s.tiembla, b = QUIETO ? 0 : max(0, 1 - t / 0.9) ** 2 * 0.10; cam.p = cam.p.map((v, i) => mez(v, p[i], k)); cam.m = cam.m.map((v, i) => mez(v, m[i], k)); if (!sinSuelo && !s.sinTope) cam.p[1] = max(cam.p[1], suelo(cam.p[0], cam.p[2]) + 0.3); if (!s.alAire) cam.p[1] = min(cam.p[1], -0.3); cam.p[0] += b * sin(t * 47); ejes(); } else if (s.corte) { const g = cam.g, d = HH > W ? 8.6 : 5.3; cam.p = [lu.x - sin(g) * d, lu.y + 2.1, lu.z - cos(g) * d]; cam.m = [lu.x + sin(g) * 3, lu.y + 0.4, lu.z + cos(g) * 3]; ejes(); } else camaraLuna(dt); s.corte = false; cam.g3 = atan2(cam.F[0], cam.F[2]);
  // burbujas del casco cuando va a pie
  if (!lu.monta && s.A > (s.sopla ?? 1)) { s.sopla = s.A + 2.8 + random() * 1.5; const q = s.buza; if (q?.cabeza) burbujas(q.cabeza[0] + 0.1, q.cabeza[1] + 0.2, q.cabeza[2], 7, 0.5); }
  recuerda(dt, (s.fase === 'paseo' && s.vel < 0.1) || (s.fase === 'juego' && !dedo) || s.fase === 'red' || s.fase === 'mimo'); $('salta').hidden = s.fase !== 'paseo' || s.acto !== 'arena'; $('salta').classList.toggle('late', s.fase === 'paseo' && s.y === 0 && !!s.arena?.v.some((k) => k.t === 'medusa' && k.z - s.z > 0.8 && k.z - s.z < 3.2)); if (!$('destello').hidden) $('destello').hidden = true;
}
/** Detrás de la portada: Luna, tranquila, por el arrecife. */
function portada(dt) { lu.se = lu.monta = true; lu.fase = 'nada'; mueveLuna(dt); camaraLuna(dt); }
/** La nitidez: `mide` (comun.js) la baja cuando va justa; aquí vuelve a subir si van bien 4 s seguidos, y si subirla la hace ir mal, ese es su tope. */
res = min(res, 1.1); /* empieza sin apurar: si va suelta, sube sola en unos segundos */ const NI = { t: 0, n: 0, malos: 0, res: 0, tope: min(devicePixelRatio || 1, 1.5), subio: -99, de: 0 };
function subeNitidez() {
  const t = performance.now(), ms = t - NI.t; NI.t = t; if (ms > 500 || $('velo').classList.contains('va')) { NI.n = NI.malos = 0; return; } if (res < NI.res - 0.01 && t - NI.subio < 25000) NI.tope = max(0.8, NI.de); NI.res = res;
  NI.n++; NI.malos += ms > 21; if (NI.n < 240) return; const bien = NI.malos / NI.n < 0.05; NI.n = NI.malos = 0; if (bien && res < NI.tope - 0.02) { NI.de = res; res = NI.res = min(NI.tope, res * 1.1); NI.subio = t; medidas(); }
}
/** Lo más nítido que se pinta aquí: en lo hondo, a oscuras, menos (no se nota, y la tablet va suelta). Se cambia con la pantalla tapada. */
function topeNitidez(k) { NI.tope = min(devicePixelRatio || 1, k); NI.n = NI.malos = 0; if (res > NI.tope) { res = NI.res = NI.tope; medidas(); } }
function cuadro() { if (!lu.b) return; subeNitidez(); tocables = s.toques?.() || []; pintaMar(); }
const dePuntos = (n) => (e) => { abreAudio(); s.puntos?.[n]?.(e); }; for (const [t, n] of [['pointerdown', 'baja'], ['pointermove', 'mueve'], ['pointerup', 'sube'], ['pointercancel', 'sube']]) lienzo.addEventListener(t, dePuntos(n));
const ACTOS = [actoArena, actoRed, actoVuelo, actoPuerta, actoCiudad, actoSilabas, actoFaro, actoSalon, actoTiburon, actoGaleon, actoAbismo, actoRayo, actoFarol, actoCielo, actoChimenea, actoCueva], PRUEBAS = { 4: { desde: 2, salta: ENTRA_TUNEL - 26 }, 6: { desde: 4 } }; for (let i = 5; i < ACTOS.length; i++) PRUEBAS[15 + i] = { desde: i, ...(ACTOS[i] === actoCielo ? { bolsa: { n: 270 } } : {}) }; // los botones: 0-3 (el 4, el túnel), 6 la ciudad y, del 20 en adelante, lo que viene después
async function empieza(desde = 0, _ = false, nivel = nivelAhora, cuantos = 99) {
  abreAudio(); const v = ++vivo; document.querySelectorAll('.fauces').forEach((d) => { d.style.visibility = 'hidden'; }); hablando?.(); empiezaMedida(); lentos = 0; pintaDuros = pintaClaros = null; s = nuevo(); const p = PRUEBAS[desde]; llenaBolsa(desde ? PRUEBAS[desde]?.bolsa || {} : undefined); s.salta = p?.salta; desde = p?.desde ?? desde; cinto(['varita', 'zapatos', 'cinta', 'polvera', ...(desde > 14 ? ['capa'] : [])]); joyasQue(desde > 12 ? 4 : 3); vaciaTrozos(); $('cinto').hidden = false; mision = null; if (desde > 2) s.trozos = [1, 1, 1, 1, 0, 1], s.trozos.forEach((k, i) => k && marcaTrozo(i)); $('portada').hidden = true; $('mandos').hidden = true; await tapa('agua'); await texturasDe('mar'); ponRuta(); if (!sigue(v)) return; CIU.on = false; s.solo = desde > 0; sinLuces(); s.tinta = desde > 5;
  for (const acto of ACTOS.slice(desde, desde + cuantos)) { s.toques = s.puntos = s.sol = null; await acto(v, nivel); if (!sigue(v)) return; }
  mision = null; s.fase = 'fin'; $('fluidez').textContent = fluidez(); $('mandos').hidden = true; $('pasa').hidden = true; document.body.classList.remove('cine'); $('portada').hidden = false; $('velo').className = ''; Object.assign(lu, { ...LU0, b: lu.b, p: lu.p }); sinSuelo = false; CIU.on = false; sinLuces(); hondo = 0; barcoArriba = [0, 0, 0, 0]; pintaDuros = pintaClaros = null; monton.h = 0; ponMundo(ARRECIFE); cam.p = [lu.x, lu.y + 2, lu.z - 6];
}
const LU0 = { ...lu, y: -8, u: 10, x: enC(10)[0], z: enC(10)[2], g: rumbo(10) };
for (const b of document.querySelectorAll('[data-desde]')) b.addEventListener('click', () => empieza(+b.dataset.desde));
for (const b of document.querySelectorAll('[data-nivel]')) b.addEventListener('click', () => { nivelAhora = b.dataset.nivel; for (const o of document.querySelectorAll('[data-nivel]')) o.classList.toggle('puesto', o === b); });
// --- arranque
window.paseo = { get ac() { return ac; }, get s() { return s; }, get lu() { return lu; }, get cam() { return cam; }, prisa: (n) => { PRISA = n; }, empieza, di, pantalla: (...a) => pantalla(...a), salta, cuadro, avanza, gl, toca: () => tocables, get mision() { return mision; }, get bolsa() { return bolsa; }, get tris() { return tris; }, memoria: () => MEMO / 1048576 };
try {
  for (const [n, rep] of [['luz', 1], ['grano', 1], ['sillar', 1], ['tosca', 1], ['silueta'], ['rostro'], ['piel'], ['traje'], ['casco'], ['estrella'], ['mano'], ['buza'], ['pulpo'], ['pielp', 1], ['casa'], ['ballena'], ['ballenae'], ...(DATOS.img.cara ? [['cara']] : [])]) tex3(n, await foto(DATOS.img[n]), rep, !/luz|silueta/.test(n));
  await hazMosaico(); await traeLuna(); Object.assign(lu, LU0); cam.g = lu.g; cam.p = [lu.x - sin(lu.g) * 6, lu.y + 2, lu.z - cos(lu.g) * 6]; medidas(); calienta(); document.body.dataset.listo = '1'; requestAnimationFrame(bucle);
} catch (e) { $('fluidez').textContent = `No se ha podido abrir: ${e.message}`; throw e; }
