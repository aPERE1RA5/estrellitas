// El Volcán, las escenas pintadas: la ciudad, la pastelería, el taller, Retumbo y el cráter son sus láminas (1000 × 667, la y hacia abajo), y lo que se mueve va encima.
// `lamina(fondo, pinta)` la pone y `pintaLamina` la dibuja. También, lo común a los sitios nuevos: cargar y soltar dibujos, la mano que enseña, tocar y arrastrar.
const empiezaCapas = () => {}, VOL = {}, trozoVol = () => {}, CINE = hazCine(), COLOR_GEMA = {}, gema = () => {};
// --- Los dibujos de cada sitio se cargan al entrar y se sueltan al salir
const SIEMPRE = /^(ella-(?!tobogan|varita|atras|ofrece|abraza|mira|rie|duda|ruega|banco|brinca|senala|v\d|amasa|sopla|galleta|encoge|asoma|vuela|equi|toca|balcon|pen|cara|b\d)|estrella$|sombra$|punto$|mano$|lava$|bebe-(frente|atras|salta)$)/, REPITE = /^(cristal|roca|cascara|lava|tabla|losa|pared|muro)$/;
const foto = async (u) => { const i = new Image(); i.src = u; await i.decode(); return createImageBitmap(i, { premultiplyAlpha: 'premultiply' }); };
const trae = async (n) => { if (T[n] || !DATOS.img[n]) return; const im = await foto(DATOS.img[n]), rep = REPITE.test(n); if (T[n]) { im.close(); return; } gl.activeTexture(gl.TEXTURE0); textura(n, im, rep); if (rep) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); im.close(); };
/** Deja cargado solo lo que necesita este sitio (`vale`: los nombres), y lo prepara para que no dé un tirón al salir. */
const DIENTE = '<path d="M22 20Q34 10 50 18Q66 10 78 20Q88 32 80 52Q76 64 74 84Q70 98 62 86L56 64Q50 56 44 64L38 86Q30 98 26 84Q24 64 20 52Q12 32 22 20Z" fill="#fffdf4" stroke="#4a3a35" stroke-width="4" stroke-linejoin="round"/><path d="M30 26Q26 36 29 46" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M70 30Q76 42 70 56" stroke="#d9cdb4" stroke-width="5" stroke-linecap="round" fill="none"/>';
async function dibujosDe(vale) { if (!T.diente) await deSvg('diente', 100, 100, DIENTE); for (const n of Object.keys(T)) if (!SIEMPRE.test(n) && !vale.test(n) && DATOS.img[n]) { gl.deleteTexture(T[n].t); delete T[n]; } await Promise.all(Object.keys(DATOS.img).filter((n) => SIEMPRE.test(n) || vale.test(n)).map(trae)); calienta(); }

// --- La lámina
const luzL = (x, y, r, c, al = 1) => { if (al < 0.01) return; gl.blendFunc(gl.ONE, gl.ONE); trozo('punto', x, y, r * 2, { py: 0.5, tin: c, al }); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); };
const sombraL = (x, y, r, al = 0.5) => trozo('sombra', x, y, r * 0.5, { w: r * 2, py: 0.5, al, tin: [0.15, 0.1, 0.08] });
const anchoL = () => W / enc[4], altoL = () => HH / enc[4];
/** Cuántas unidades de la lámina se ven a cada lado del centro, con la cámara `z`. Lo que se toca cabe ahí en horizontal y en vertical. */
const mitadL = (z = 1) => W / 2 / (max(W / 1000, HH / 667) * z), mitadA = (z = 1) => HH / 2 / (max(W / 1000, HH / 667) * z);
const dePx = (x, y) => [(x - W / 2) / enc[4] + enc[0], (y - HH / 2) / enc[4] + enc[1]];
function lamina(fondo, pinta_, o = {}) { s.cine = { fondo, x: 500, y: 333, z: 1, tin: [1, 1, 1], chis: [], pinta: pinta_, ...o }; return s.cine; }
const chispasL = (x, y, n, c = [1, 0.85, 0.4], o = {}) => { const f = s.cine; if (!f) return; for (let i = 0; i < n && f.chis.length < 170; i++) { const a = random() * 6.283, v = (30 + random() * 70) * (o.v ?? 1); f.chis.push({ x: x + cos(a) * 9, y: y + sin(a) * 9, vx: cos(a) * v, vy: sin(a) * v - 30, g: o.g ?? 90, t: 0, vida: (o.vida ?? 0.8) * (0.6 + random() * 0.7), tam: (o.tam ?? 9) * (0.6 + random() * 0.8), c, luz: o.luz ?? 1 }); } };
const ponLapiz = () => { gl.bindVertexArray(null); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(CINE.p); gl.enableVertexAttribArray(0); usa(CUAD); gl.uniform4f(CINE.u('enc'), ...enc.slice(0, 4)); gl.activeTexture(gl.TEXTURE0); usa3 = null; };
function pintaLamina() {
  const f = s.cine, t = s.A - s.tiembla, k = QUIETO ? 0 : max(0, 1 - t / 0.9) ** 2 * 7, e = max(W / 1000, HH / 667) * max(1, f.z), mx = W / 2 / e, my = HH / 2 / e, cx = lim(f.x, mx, 1000 - mx) + k * sin(t * 47) / f.z, cy = lim(f.y, my, 667 - my) + k * sin(t * 39 + 1) / f.z; enc = [cx, cy, 2 * e / W, 2 * e / HH, e];
  gl.viewport(0, 0, lienzo.width, lienzo.height); gl.depthMask(true); ponLapiz(); if (f.fondo) trozo(f.fondo, 500, 671, 675, { w: 1012, tin: f.tin }); f.pinta(f);
  for (const c of f.chis) { const q = c.t / c.vida; if (c.luz) luzL(c.x, c.y, c.tam * (1.1 - q * 0.6), c.c, 0.55 * min(1, q * 9) * (1 - q * q)); else trozo('punto', c.x, c.y, c.tam * 2 * (1 + q), { py: 0.5, tin: c.c, al: (1 - q) * 0.42 * min(1, q * 8) }); } f.encima?.(f);
}
const mueveLamina = (dt) => { const f = s.cine; for (const c of f.chis) { c.t += dt; c.vy += c.g * dt; c.x += c.vx * dt; c.y += c.vy * dt; } f.chis = f.chis.filter((c) => c.t < c.vida); };
/** La mano que enseña, siempre del mismo tamaño en la pantalla. En una lámina, en sus unidades; en 3D, con `enPx` delante, en píxeles. */
const manoL = (x, y, px = 120) => { const h = px / enc[4]; trozo('mano', x + h * 0.10, y + h * 0.86, h); };
/** Para pintar encima de un sitio en 3D con píxeles de la pantalla. */
const enPx = () => { enc = [W / 2, HH / 2, 2 / W, 2 / HH, 1]; ponLapiz(); };
/** Ella en una lámina: los pies en (x, y). Cada postura guarda su proporción (`alto`: lo que mide de pie). */
const PROP = { agacha: 0.72, ofrece: 0.96, ruega: 0.66, banco: 0.95, brinca: 0.95, duda: 1, mira: 1, rie: 1, abraza: 0.98, amasa: 0.76, sopla: 1, galleta: 1, encoge: 0.88, asoma: 0.78, toca: 1, alegre: 1, sorpresa: 1, piensa: 1 };
function ellaL(n, x, y, alto, o = {}) { const k = `ella-${n}`; if (!T[k]) return falta(k); sombraL(x, y - 2, alto * 0.26, 0.55); trozo(k, x, y, alto * (PROP[n] ?? 1), { esp: o.esp ?? 1, ...o }); }
/** Anda de lado por una lámina: un paso por cada trozo que avanza. */
function ellaAnda(x, y, alto, mira_, paso) { const n = `ella-lado${1 + floor(abs(paso) / (alto * 0.16)) % 6}`; sombraL(x, y - 2, alto * 0.27, 0.55); trozo(n, x, y - abs(sin(paso / alto * 9)) * alto * 0.015, alto, { esp: mira_ }); }
const bebeL = (n, x, y, alto, o = {}) => { const k = `bebe-${n}`; if (!T[k]) return falta(k); sombraL(x, y - 2, alto * 0.34, 0.5); trozo(k, x, y, alto, o); };
const respira = (k = 1, f = 0) => 1 + 0.012 * k * sin(s.A * 2.1 + f);

// --- Tocar y arrastrar
const dePuntos = (n) => (e) => { s.puntos?.[n]?.(e.clientX, e.clientY, e); }; for (const [t, n] of [['pointerdown', 'baja'], ['pointermove', 'mueve'], ['pointerup', 'sube'], ['pointercancel', 'sube']]) lienzo.addEventListener(t, dePuntos(n));
/** Botones redondos para elegir una respuesta: [{ dibujo (html), voz, ...}]. Devuelve cuál; `al`: qué hacer con cada toque (true = vale). */
document.head.insertAdjacentHTML('beforeend', `<style>#elige{position:fixed;left:50%;bottom:20px;translate:-50% 0;display:flex;gap:26px;z-index:3}#elige button{width:min(20vw,148px);aspect-ratio:1;border-radius:50%;border:5px solid #ffffffd0;background:#3b2d5ee0;padding:0;display:grid;place-items:center;touch-action:none;box-shadow:0 8px 0 #1f1638,0 14px 26px #0008}#elige button:active{scale:.94}#elige img,#elige svg{width:76%;height:76%;object-fit:contain;pointer-events:none}#elige button.pista{animation:late .6s ease-in-out infinite alternate;border-color:#ffe08a}#elige button.no{opacity:.4}
#listo{position:fixed;right:26px;bottom:26px;width:118px;height:118px;border-radius:50%;border:6px solid #c9f2d3;background:#3f9d63;box-shadow:0 8px 0 #24633c,0 12px 24px #0008;display:grid;place-items:center;touch-action:none;z-index:3}#listo[hidden]{display:none}#listo:active{translate:0 5px}#listo svg{width:66px}#listo.late{animation:late .5s ease-in-out infinite alternate}</style>`);
document.body.insertAdjacentHTML('beforeend', '<button id="listo" aria-label="Ya está" hidden><svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M10 34L26 50L54 16"/></svg></button>');
const quitaBotones = () => { document.getElementById('elige')?.remove(); $('listo').hidden = true; $('listo').classList.remove('late'); $('listo').onclick = null; const d = document.getElementById('susto'); if (d) d.style.opacity = 0; };
function botones(l, al) { document.getElementById('elige')?.remove(); const c = document.createElement('div'); c.id = 'elige'; l.forEach((q, i) => { const b = document.createElement('button'); b.innerHTML = q.dibujo; b.setAttribute('aria-label', q.nombre || ''); b.dataset.i = i; b.onclick = () => { abreAudio(); quieta = 0; al(i, b); }; c.append(b); }); document.body.append(c); return c; }
/** El botón verde de «ya está». */
const pideListo = (f) => { const b = $('listo'); b.hidden = false; b.onclick = () => { abreAudio(); suena('toque', 0.7); f(); }; };
const numV = (n) => `k${n}`;
/** Una cara sencilla de emoción, para los botones. */
const CARAS_E = { enfadado: ['#ff9d6e', '<path d="M22 34L42 44M78 34L58 44" /><path d="M34 74Q50 62 66 74"/>', 52], triste: ['#8fc1f5', '<path d="M24 42L42 34M76 42L58 34"/><path d="M34 76Q50 64 66 76"/><path d="M30 60Q24 70 30 74Q36 70 30 60Z" fill="#3b82d6" stroke="none"/>', 52], asustado: ['#d5b7f3', '<path d="M24 32Q32 24 42 30M76 32Q68 24 58 30"/><ellipse cx="50" cy="74" rx="9" ry="11" fill="#3b2d5e"/>', 50], contento: ['#ffe08a', '<path d="M32 66Q50 84 68 66"/>', 48] };
const caraE = (n) => { const [c, t, y] = CARAS_E[n], r = n === 'asustado' ? 9 : 6; return `<svg viewBox="0 0 100 100"><circle cx="50" cy="52" r="44" fill="${c}" stroke="#3b2d5e" stroke-width="4"/><g stroke="#3b2d5e" stroke-width="5.500" stroke-linecap="round" fill="none"><circle cx="34" cy="${y}" r="${r}" fill="${n === 'asustado' ? '#fff' : '#3b2d5e'}"/><circle cx="66" cy="${y}" r="${r}" fill="${n === 'asustado' ? '#fff' : '#3b2d5e'}"/>${n === 'asustado' ? `<circle cx="34" cy="${y}" r="2"/><circle cx="66" cy="${y}" r="2"/>` : ''}${t}</g></svg>`; };
PODER.capa = { color: '#c9b6ff', voz: 'pk', nombre: 'La capa de medusa', icono: [1.05, 0.9], en: (k) => [-cos(PI * k), 0.6 - 1.25 * sin(PI * k)] };
PODER.cristal = { color: '#9ff0c6', voz: 'pg', nombre: 'El cristal de la nana', icono: [1.05, -0.9], en: (k) => { const a = k * 2 * PI, r = 0.5 * (1 - cos(a)) ; return [0.66 * sin(a) * sin(a / 2) ** 1.4, -0.95 + 1.75 * r]; } };
