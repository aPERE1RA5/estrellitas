// Lo que comparten todas las zonas del Reino: WebGL, texturas, sonidos, voz y la princesa. Va delante del código de cada zona (monta.mjs).
const { floor, sin, cos, abs, min, max, PI, hypot, exp, random } = Math;
const lim = (v, a = 0, b = 1) => max(a, min(b, v)), mez = (a, b, k) => a + (b - a) * k, su = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const $ = (id) => document.getElementById(id), espera = (s) => new Promise((r) => setTimeout(r, s * 1000 / PRISA));
let PRISA = 1; // las pruebas lo suben
let lento = 1; // mientras dibuja un poder con el dedo, todo va más despacio (poderes.js)

// --- WebGL: el suelo (una malla) y los dibujos (rectángulos de pie, siempre de frente)
const lienzo = $('lienzo'), gl = lienzo.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
const calienta = calor(gl); // calor.js: con la pantalla tapada, prepara los dibujos nuevos para que no den un tirón al salir
const prog = (v, f) => {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
  gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p);
  const u = {}; return { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) };
};
const buf = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return b; };
const usa = (b) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); };
gl.enableVertexAttribArray(0);
const CUAD = buf([0, 0, 1, 0, 0, 1, 1, 1]), T = {};
gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
function textura(n, im, rep = false) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, rep ? (e === gl.TEXTURE_WRAP_S ? gl.MIRRORED_REPEAT : gl.REPEAT) : gl.CLAMP_TO_EDGE);
  if (rep) { const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
  if (typeof GRUESOS !== 'undefined' && GRUESOS[n]) infla(n, im, ...GRUESOS[n]); // los que llevan volumen (volumen.js)
  T[n] = { t, w: im.width, h: im.height, a: im.width / im.height };
}
const deSvg = async (n, w, h, s) => { const i = new Image(); i.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}">${s}</svg>`)}`; await i.decode(); const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; c.getContext('2d').drawImage(i, 0, 0); textura(n, c); };

// --- Dibujos hechos aquí (provisionales): la princesa de espaldas por piezas, el tronco, el charco…
const LINEA = 'stroke-linecap="round" stroke-linejoin="round"';
const PIEZAS = {
  cuerpo: [200, 270, `<defs><radialGradient id="p" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#9a6a43"/><stop offset=".6" stop-color="#7d5130"/><stop offset="1" stop-color="#5d3a20"/></radialGradient><linearGradient id="v" x1="0" x2="1"><stop offset="0" stop-color="#b897d6"/><stop offset=".35" stop-color="#d9c3ee"/><stop offset="1" stop-color="#ab88cc"/></linearGradient></defs>
  <g ${LINEA} stroke="#6d4b86" stroke-width="3"><rect x="91" y="98" width="18" height="24" fill="#eebf98" stroke="#8a5a3a"/>
  <path fill="url(#v)" d="M74 122Q100 112 126 122L128 166Q152 205 166 250Q155 262 144 254Q133 266 122 256Q111 268 100 257Q89 268 78 256Q67 266 56 254Q45 262 34 250Q48 205 72 166Z"/>
  <path fill="none" stroke="#a383c4" stroke-width="2.5" d="M84 176Q74 212 66 246M100 178V248M116 176Q126 212 134 246"/>
  <ellipse cx="66" cy="130" rx="17" ry="15" fill="#d9c3ee"/><ellipse cx="134" cy="130" rx="17" ry="15" fill="#c3a5df"/>
  <path fill="#f3a7c4" stroke="#b8638a" d="M71 160Q100 170 129 160L129 171Q100 181 71 171Z"/><path fill="#f7b9d0" stroke="#b8638a" d="M96 172L78 214L92 208L99 180L108 208L122 214L104 172Z"/><path fill="#f7b9d0" stroke="#b8638a" d="M100 170Q70 148 66 166Q64 184 100 174Q136 184 134 166Q130 148 100 170Z"/><ellipse cx="100" cy="171" rx="8" ry="7" fill="#ef8fb4" stroke="#b8638a"/></g>
  <g ${LINEA} stroke="#4a2d18" stroke-width="3"><ellipse cx="52" cy="72" rx="7" ry="10" fill="#eebf98" stroke="#8a5a3a"/><ellipse cx="148" cy="72" rx="7" ry="10" fill="#eebf98" stroke="#8a5a3a"/><path fill="url(#p)" d="M100 14Q150 14 151 66Q152 92 134 104Q100 116 66 104Q48 92 49 66Q50 14 100 14Z"/>
  <path fill="none" stroke-width="2" stroke="#5d3a20" d="M100 16Q98 60 100 108M86 22Q66 50 64 96M114 22Q134 50 136 96M93 40Q80 70 82 104M107 40Q120 70 118 104"/><path fill="none" stroke="#c2946a" stroke-width="4" opacity=".55" d="M70 40Q78 28 90 25"/></g>
  <path fill="#f6cf57" stroke="#a87a1c" stroke-width="3" ${LINEA} d="M66 34L62 10L80 20L100 2L120 20L138 10L134 34Q100 22 66 34Z"/><circle cx="100" cy="17" r="4.5" fill="#f078a4" stroke="#a83c67" stroke-width="1.5"/>`],
  coleta: [60, 80, `<g ${LINEA} stroke="#4a2d18" stroke-width="3"><path fill="#7d5130" d="M30 10Q56 20 52 48Q48 72 30 76Q34 62 24 58Q6 46 14 24Q18 12 30 10Z"/><path fill="none" stroke="#5d3a20" stroke-width="2" d="M30 16Q42 36 34 68M24 20Q22 40 28 56"/><ellipse cx="30" cy="11" rx="10" ry="7" fill="#f3a7c4" stroke="#b8638a"/></g>`],
  brazo: [36, 84, `<path ${LINEA} fill="#f1c6a1" stroke="#8a5a3a" stroke-width="3" d="M10 8Q18 2 26 8L25 56Q30 66 24 76Q16 82 11 74Q8 66 11 56Z"/>`],
  pierna: [44, 90, `<g ${LINEA} stroke-width="3"><path fill="#f1c6a1" stroke="#8a5a3a" d="M13 2H31L29 62H15Z"/><path fill="#fff" stroke="#b9a9c9" d="M14 44H30L29 64H15Z"/><path fill="#b58ad6" stroke="#6d4b86" d="M10 62Q22 56 34 62Q38 82 22 86Q6 82 10 62Z"/><path fill="none" stroke="#6d4b86" d="M12 78Q22 84 32 78"/></g>`],
  suela: [44, 60, `<g ${LINEA} stroke-width="3"><path fill="#f1c6a1" stroke="#8a5a3a" d="M13 2H31L30 26H14Z"/><path fill="#fff" stroke="#b9a9c9" d="M13 16H31V28H13Z"/><path fill="#8f66b3" stroke="#5a3b74" d="M22 22Q38 24 35 42Q33 57 22 57Q11 57 9 42Q6 24 22 22Z"/><path fill="none" stroke="#b58ad6" d="M14 46H30"/></g>`],
  sombra: [128, 128, '<defs><radialGradient id="s"><stop offset="0" stop-color="#2e3a1c" stop-opacity=".5"/><stop offset=".6" stop-color="#2e3a1c" stop-opacity=".28"/><stop offset="1" stop-color="#2e3a1c" stop-opacity="0"/></radialGradient></defs><rect width="128" height="128" fill="url(#s)"/>'],
  punto: [64, 64, '<defs><radialGradient id="s"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="64" height="64" fill="url(#s)"/>'],
  chispa: [64, 64, '<path fill="#fff" d="M32 2Q35 29 62 32Q35 35 32 62Q29 35 2 32Q29 29 32 2Z"/>'],
};

// --- Sonido (los efectos, en sones.js)
let ac = null, bus = null; const salida = () => bus || altoTotal(); // `bus`: por dónde sale el sonido (eco, izquierda o derecha)
const abreAudio = () => { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); cargaSones(); };
// La voz sale por el reproductor del navegador, no por la mesa de efectos (`ac`): en la tablet, calcular una sala en directo no llega a tiempo y suena a interferencia. Su sala ya viene grabada en cada frase (masteriza.py).
// Dos reproductores que se turnan: la frase que se interrumpe se apaga en un momento en vez de cortarse.
window.VOZ_SUENA = () => !!hablando; // los sonidos (también los de los marcos) bajan mientras se habla
const altavoces = [new Audio(), new Audio()]; let turnoVoz = 0, hablando = null;
const calla = () => { const a = altavoces[turnoVoz]; a.onended = a.onerror = null; if (a.paused) return; const yo = a.de = {}, de = a.volume; let v = de; const baja = () => { if (a.de !== yo) return; v -= 0.2 * de; if (v <= 0.01) a.pause(); else { a.volume = v; setTimeout(baja, 18); } }; baja(); };
const di = (n) => new Promise((ok) => { hablando?.(); calla(); const fin = () => { clearTimeout(tope); if (hablando === fin) hablando = null; ok(); }; hablando = fin; const tope = setTimeout(fin, 14000 / PRISA); if (PRISA > 1) { fin(); return; }
  const a = altavoces[turnoVoz = 1 - turnoVoz]; a.de = null; a.volume = DATOS.alto?.[n] ?? 1; /* todas las voces, igual de altas (sones.mjs) */ a.src = DATOS.voz[n]; a.onended = a.onerror = fin; a.play().catch((e) => { if (e.name !== 'AbortError') fin(); }); });

// --- La misión: las cinco joyas (las que ya tiene, encendidas) y qué toca ahora. Al tocarlas se repite en voz; si se queda parada, se repite sola
const COLORES = ['#ff8fbe', '#ffa63d', '#6fc8ff', '#ffd45e', '#7fdca6'];
let mision = null, quieta = 0, repes = 0, tengo = 0;
const repite = () => (typeof mision === 'function' ? mision() : di(mision)); // la misión puede ser una frase o algo que decir paso a paso
const manda = (n) => { mision = n; quieta = repes = 0; return di(n); };
const joyasQue = (n) => { tengo = n; $('que').innerHTML = COLORES.map((c, i) => `<svg viewBox="0 0 40 34"><path d="M8 2H32L39 12L20 33L1 12Z" fill="${i < n ? c : '#ffffff40'}" stroke="${i < n ? '#5a3b66' : '#ffffffb0'}" stroke-width="2.5" stroke-linejoin="round"/>${i < n ? '<path d="M1 12H39M8 2L14 12L20 33L26 12L32 2" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.6"/>' : ''}</svg>`).join('') + '<svg viewBox="0 0 40 34" class="voz"><path d="M4 12H11L20 4V30L11 22H4Z" fill="#fff"/><path d="M26 11Q30 17 26 23M31 7Q38 17 31 27" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>'; };
$('mandos').insertAdjacentHTML('afterbegin', '<button id="que" aria-label="¿Qué hay que hacer?"></button>'); joyasQue(0);
document.head.insertAdjacentHTML('beforeend', '<style>#que{position:fixed;left:16px;top:12px;height:68px;padding:0 14px;border:3px solid #ffffffb0;border-radius:34px;background:#3b2d5ecc;display:flex;align-items:center;gap:5px;touch-action:none}#que svg{width:24px}#que .voz{width:34px;margin-left:5px}#que:active{scale:.94}@media (max-width:760px){#que{padding:0 9px;gap:2px}#que svg{width:19px}#que .voz{width:28px}}</style>');
$('que').addEventListener('click', () => { if (mision && !hablando && s.fase !== 'escucha') repite(); quieta = 0; });
const recuerda = (dt, parada) => { quieta = parada && !hablando ? quieta + dt : 0; if (mision && quieta > (repes ? 30 : 12)) { quieta = 0; repes++; repite(); } };

// --- La princesa (la dibuja `pinta`, que cada zona hace a su manera; `s` es el estado de la zona)
const M = 1.45 / 270; // metros por unidad del dibujo de la princesa
// La princesa de la familia, si vienen sus piezas (tools/reino/princesa.py): medidas en la lámina; pies en y = 1275, centro en x = 1432.
const E = DATOS.ella, ALTA = 1.62, U = ALTA / 1217;
function ellaEntera(n, y, rot, ancho = 1) { const [x0, y0, x1, y1] = E[n], k = ALTA / (n === 'salta' || n === 'arriba' ? 848 : 955); pinta(`ella-${n}`, s.x, y + 0.7, s.z, (y1 - y0) * k, { w: (x1 - x0) * k * max(0.04, abs(ancho)), py: 0.7 / ((y1 - y0) * k), rot, lejos: 0 }); }
/** Hacia un lado: a `rapidez` (cuánto se acerca por segundo), pero nunca más deprisa de lo que dan sus pies. */
const haciaLado = (dt, rapidez, tope = 3.6) => { s.x += lim((s.meta - s.x) * (1 - exp(-dt * rapidez)), -tope * dt, tope * dt); };
/** Lo que se está moviendo de lado, sacado de dónde estaba en la imagen anterior: sirve en todas las zonas sin que ninguna tenga que decirlo. */
function mideLado() { const { A } = s, d = A - (s.pisaA ?? A), x = s.x - (s.pisaX ?? s.x); s.pisaA = A; s.pisaX = s.x; s.lat ??= 0; s.pasoL ??= 0; s.perfil ??= 0; if (d <= 0) return; if (abs(x) < 0.2 + 4 * d) { s.lat = mez(s.lat, x / d, 1 - exp(-d * 12)); s.pasoL += abs(x); } const quiere = T['ella-lado6'] && abs(s.lat) > 0.5 && s.vel < abs(s.lat) * 0.8; if (quiere) s.mira = s.lat > 0 ? 1 : -1; s.perfil = lim(s.perfil + (quiere ? d : -d) / 0.16); }
function ella() {
  mideLado(); const { A } = s, m = lim(max(s.vel, abs(s.lat)) / 3.2), f = s.paso + s.pasoL * 3, tg = A - s.giro, ce = A - s.celebra, su2 = A - s.susto, so = A - s.ultimo;
  if (tg < 0.75) { sombra(s.x, s.z, 0.34, 0.6); ellaEntera('salta', sin(tg / 0.75 * PI) * 0.55, -su(0, 1, tg / 0.75) * 2 * PI); return; }
  if (s.y > 0.12) { sombra(s.x, s.z, 0.42 * (1 - lim(s.y) * 0.4), 0.55); ellaEntera('salta', s.y - 0.1, 0.05 * sin(A * 6)); return; }
  // de frente: se da la vuelta (se estrecha y se ensancha), lo celebra y vuelve a girarse
  const frente = ce >= 0 && ce < 2.8 ? ['alegre', ce, 2.8] : su2 < 1.3 ? ['sorpresa', su2, 1.3] : s.fase === 'paseo' && s.vel < 0.05 && so > 5 && so < 8 ? ['piensa', so - 5, 3] : null;
  if (frente) { const [n, t, d] = frente, v = min(su(0, 0.22, t), su(d, d - 0.22, t)); if (v > 0.5) { const b = n === 'alegre' ? abs(sin(t * 5.5)) * 0.3 : 0.01 * sin(A * 3); sombra(s.x, s.z, 0.42, 0.9 - b); ellaEntera(n, b, n === 'alegre' ? 0.06 * sin(t * 5.5) : 0, v * 2 - 1); return; } s.vuelta = 1 - v * 2; } else s.vuelta = 1;
  // de lado: se gira y corre de perfil, un paso por cada trozo que avanza
  if (!frente && s.perfil > 0) { if (s.perfil > 0.5) { const n = `ella-lado${1 + floor(s.pasoL / 0.26) % 6}`; sombra(s.x, s.z, 0.44, 0.95); pinta(n, s.x, 0.03 * abs(sin(s.pasoL * 4)), s.z, ALTA, { w: ALTA * T[n].a * (s.perfil * 2 - 1), esp: s.mira, lejos: 0 }); s.vuelta = 0; return; } s.vuelta = 1 - s.perfil * 2; }
  const lado = lim((s.meta - s.x) * 0.5, -0.5, 0.5) * m, bote = abs(sin(f)) * 0.075 * m + 0.006 * sin(A * 2.2), rot = -lado * 0.16 + 0.03 * sin(f) * m, eje = 0.72, c = cos(rot), q = sin(rot), an = max(0.04, s.vuelta); sombra(s.x, s.z, 0.44, 0.95);
  // (px, py): por dónde gira la pieza, en la lámina; el lado derecho es el reflejo del izquierdo
  const pon1 = (n, px, py, o = {}) => { const { l = -1, sube = 0, alto = 1, esc = 1, cx = px, cy = py, r = 0, onda = 0 } = o, [x0, y0, x1, y1] = E[n], w = (x1 - x0) * U * esc, h = (y1 - y0) * U * esc * alto, a = (l > 0 ? 1432 - cx : cx - 1432) * U * an, b = (1275 - cy + sube) * U + bote - eje, fx1 = (px - x0) / (x1 - x0); pinta(`ella-${n}`, s.x, eje, s.z, h, { w: w * an, px: l > 0 ? 1 - fx1 : fx1, py: (y1 - py) / (y1 - y0), ox: a * c - b * q, oy: a * q + b * c, rot: rot + r, esp: l > 0 ? -1 : 1, onda, lejos: 0 }); };
  for (const l of [-1, 1]) { const g = sin(f + (l > 0 ? PI : 0)), k = max(0, g) * m, abre = l * lim(s.lat / 3, -1, 1) * 0.16 / U * cos(f + (l > 0 ? PI : 0)); if (k > 0.3) pon1('suela', 1187, 905, { l, cx: 1338 + abre, cy: 1112 - 16 * k, esc: 1.437, alto: 0.8 + 0.12 * k, r: -l * 0.03 }); else pon1('pierna', 1343, 1277, { l, cx: 1343 + abre, sube: 60 * k + min(0, g) * 4 * m - bote / U * (1 - k), r: 0 }); }
  for (const l of [-1, 1]) { const g = sin(f + (l > 0 ? 0 : PI)) * m; if (l > 0 && E.vara && !s.sinVara) { pon1('vara', 1590, 640, { r: 0.03 * sin(f) * m + 0.02 * sin(A * 1.9) + (s.apunta || 0) }); continue; } pon1('brazo', 1275, 668, { l, alto: 1 - 0.3 * max(0, g), r: -l * (-0.05 * m - 0.13 * g + 0.02 * sin(A * 2.2)) }); }
  pon1('cuerpo', 1432, 735, { onda: 0.022 * sin(f + 0.5) * m + 0.004 * sin(A * 1.7) + lado * 0.05 });
  pon1('pelo', 1432, 330, { sube: 5 * sin(f * 2 - 0.9) * m, r: 0.02 * sin(f - 0.4) * m + 0.01 * sin(A * 1.3), onda: 0.04 * sin(f - 0.9) * m + 0.007 * sin(A * 1.9) + lado * 0.12 });
}
function princesa() {
  if (E) { ella(); return; }
  const { A } = s, m = lim(s.vel / 3.2), f = s.paso, aire = s.y > 0.02 ? 1 : 0, tg = A - s.giro, vuelta = tg < 0.75 ? su(0, 1, tg / 0.75) * 2 * PI : 0, alto = tg < 0.75 ? sin(tg / 0.75 * PI) * 0.55 : 0;
  const ce = A - s.celebra, fiesta = ce >= 0 && ce < 2.6 ? 1 : 0, bote = abs(sin(f)) * 0.07 * m * (1 - aire) + 0.008 * sin(A * 2.4) + fiesta * abs(sin(ce * 6)) * 0.28, y = s.y + bote + alto, lado = lim((s.meta - s.x) * 0.5, -0.5, 0.5) * m, rot = -lado * 0.16 + 0.035 * sin(f) * m - vuelta;
  sombra(s.x, s.z, 0.42 * (1 - lim(y, 0, 1) * 0.4), 0.95 - lim(y) * 0.4);
  // cada pieza gira con el cuerpo alrededor de la barriga
  const eje = 150 * M, pieza = (n, ux, uy, h, o = {}) => { const a = (ux - 100) * M, b = (270 - uy) * M + 0.2 - eje, c = cos(rot), q = sin(rot); pinta(n, s.x, y + eje, s.z, h * M, { ox: a * c - b * q, oy: a * q + b * c, py: 1, lejos: 0, ...o, rot: rot + (o.rot || 0) }); };
  for (const l of [-1, 1]) { const g = sin(f + (l > 0 ? PI : 0)), arriba = (aire ? 0.55 : max(0, g) * m); pieza(arriba > 0.35 ? 'suela' : 'pierna', 100 + l * 19, 232 - arriba * 16, arriba > 0.35 ? 60 * (0.9 + 0.1 * arriba) : 90 * (1 - 0.16 * arriba) * (1 + 0.05 * min(0, g) * m), { rot: l * 0.05 * m }); }
  for (const l of [-1, 1]) { const g = sin(f + (l > 0 ? 0 : PI)) * m; pieza('brazo', 100 + l * 38, 128, 84 * (1 - 0.16 * max(0, g)), { esp: l, py: 0.95, rot: fiesta || aire ? l * (2.2 + 0.25 * sin(A * 14)) : l * (0.22 + 0.2 * m + 0.14 * g) }); }
  pieza('cuerpo', 100, 0, 270, { bri: s.moja > 0 ? 0.06 : 0 });
  for (const l of [-1, 1]) pieza('coleta', 100 + l * 52, 84, 80, { esp: l, py: 0.88, rot: l * (0.28 + 0.12 * abs(sin(f)) * m) + 0.07 * sin(f * 1 + 0.6) * m + 0.03 * sin(A * 2) - lado * 0.4 + (aire ? l * 0.5 : 0) });
}

// --- Mandos, cámara y bucle. Cada zona pone `s` (su estado), `C`, `H` y `dC` (por dónde va el camino), `avanza(dt)` y `cuadro()`.
let modo = 'dedo', dedo = null, W = 1, HH = 1, fx = 1, fy = 1, zoom = 1, res = min(devicePixelRatio || 1, 1.5), vivo = 0, tocables = [];
const parte = (o) => { if (s.parts.length < 160) s.parts.push({ t: 0, vida: 1, vx: 0, vy: 0, vz: 0, g: 0, tam: 0.12, tex: 'chispa', c: [1, 0.86, 0.3], rot: random() * 6, ...o }); };
const chispas = (x, y, z, n, o = {}) => { for (let i = 0; i < n; i++) { const a = random() * 6.28, v = 0.8 + random() * 1.8; parte({ x, y, z, vx: cos(a) * v, vy: sin(a) * v + 1, g: 2.5, vida: 0.6 + random() * 0.6, tam: 0.1 + random() * 0.14, ...o }); } };
function medidas() { W = innerWidth; HH = innerHeight; lienzo.width = W * res; lienzo.height = HH * res; const a = W / HH; fy = min(1 / Math.tan(0.43), a / Math.tan(0.47)); fx = fy / a; }
addEventListener('resize', medidas);
/** Dónde se ve en pantalla (px) un punto del mundo, y cuántos px mide allí un metro. */
function pantalla(x, y, z, ox = 0, oy = 0) { const c = s.camara, d = z - c.z, vx = x + C(z) - C(c.z) - dC(c.z) * d - c.x + ox, vy = y + H(z) - H(c.z) - c.y - 0.0001 * d * d + oy, sp = sin(c.p), cp = cos(c.p), zz = d * cp - vy * sp; return [(vx * fx / zz + 1) * W / 2, (1 - (vy * cp + d * sp) * fy / zz) * HH / 2, fy * HH / 2 / zz, zz]; }
const sigue = (v) => v === vivo;
const hasta = (ok, v) => new Promise((r) => { const mira = () => (!sigue(v) || ok() ? r() : setTimeout(mira, 40)); mira(); });
const baraja = (l) => { const m = [...l]; for (let i = m.length - 1; i > 0; i--) { const j = floor(random() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; } return m; };
// --- La fluidez, medida solo con lo que ella ve (nada de lo que pasa con la pantalla tapada): en total, el primer minuto contra el último (una tablet caliente va más despacio) y los dos segundos y medio en que aparece cada parte
let muestra = [], porActo = {}, minutos = [], alSalir = null, estaba = '', recien = 0, tapado = true, jugado = 0, ultimo = 0, lentos = 0;
const empiezaMedida = () => { muestra = []; porActo = {}; minutos = []; alSalir = { n: 0, malos: 0, peor: 0, donde: '' }; estaba = ''; recien = jugado = lentos = 0; tapado = true; };
function mide(ms) {
  if (!alSalir || s.fase === 'inicio' || s.fase === 'fin' || $('velo').classList.contains('va')) { tapado = true; return; }
  if (tapado) { tapado = false; recien = 0; return; } if (ms > 3000) return; // el primero cuenta aún lo tapado; y más de 3 s es que la tablet estaba a otra cosa
  const a = s.acto || s.fase || '?', malo = ms > 40; if (a !== estaba) { estaba = a; recien = 0; } muestra.push(ms); jugado += ms; recien += ms; const pa = porActo[a] ||= [0, 0], m = minutos[floor(jugado / 60000)] ||= { n: 0, ms: 0, malos: 0 }; pa[0]++; pa[1] += malo; m.n++; m.ms += ms; m.malos += malo;
  if (recien < 2500) { alSalir.n++; alSalir.malos += malo; if (ms > alSalir.peor) { alSalir.peor = ms; alSalir.donde = a; } }
  if (s.vacio) return; /* en un marco manda su propia nitidez */ lentos = lentos * 0.985 + (ms > 24 ? 0.015 : 0); if (lentos > 0.6 && res > 0.8 && muestra.length > 90) { res = max(0.75, res * 0.85); lentos = 0; medidas(); }
}
function bucle(t) {
  requestAnimationFrame(bucle); const ms = t - ultimo; ultimo = t; if (ms <= 0) return; mide(ms);
  let q = min(ms / 1000, 0.05) * PRISA * lento; while (q > 0) { avanza(min(q, 0.034)); q -= 0.034; } cuadro();
}
const coma = (v, d = 1) => v.toFixed(d).replace('.', ',');
/** El primer minuto y el último entero (si ha jugado al menos tres). */
const alCalentarse = () => { const l = minutos.filter((m) => m?.ms > 40000), f = (m) => `${Math.round(1000 * m.n / m.ms)} (${coma(m.malos / m.n * 100)} %)`; return l.length < 3 ? '' : ` · primer minuto ${f(l[0])} y último ${f(l.at(-1))}`; };
const fluidez = () => { if (!muestra.length) return ''; const ms = muestra.reduce((a, b) => a + b, 0) / muestra.length, malos = muestra.filter((x) => x > 40).length / muestra.length * 100; return `Fluidez: ${Math.round(1000 / ms)} imágenes por segundo · tirones: ${coma(malos)} % · nitidez ${coma(res, 2)}${alCalentarse()}${alSalir.n ? ` · al aparecer cada parte: ${coma(alSalir.malos / alSalir.n * 100)} %, la peor espera ${Math.round(alSalir.peor)} ms (${alSalir.donde})` : ''}${peores()}${ajustes()}`; };
/** Las tres partes con más tirones, para saber qué aligerar. */
const peores = () => { const l = Object.entries(porActo).filter(([, [n, m]]) => n > 120 && m / n > 0.02).sort(([, a], [, b]) => b[1] / b[0] - a[1] / a[0]).slice(0, 3); return l.length ? ` · más en: ${l.map(([k, [n, m]]) => `${k} ${Math.round(m / n * 100)} %`).join(', ')}` : ''; };

// --- El dedo: mientras lo mantiene, anda hacia él; un gesto hacia arriba (o el botón) salta
const salta = () => { if ((s.fase !== 'paseo' && s.fase !== 'huye') || s.y > 0.02 || s.A - s.giro < 0.75) return; s.vy = s.brinco || 4.7; s.y = 0.03; son.salta(); };
let puntero = { x: 0, y: 0, t: -1e9 }; // dónde tocó por última vez
const lleva = (e) => { puntero = { x: e.clientX, y: e.clientY, t: performance.now() }; const [, , px] = pantalla(0, 0, s.z), [cx] = pantalla(0, 0, s.z); if (s.fase === 'paseo' || s.fase === 'huye') s.quiso = lim((e.clientX - cx) / px, -5, 5); };
lienzo.addEventListener('pointerdown', (e) => {
  abreAudio(); let mejor = null; for (const [x, y, z, r, f] of tocables) { const [a, b, m, d] = pantalla(x, y, z); if (d < 0.8) continue; const q = hypot(a - e.clientX, b - e.clientY) / max(r * m, 38); if (q < 1 && (!mejor || q < mejor[0])) mejor = [q, f]; }
  if (mejor) { mejor[1](); if (s.fase !== 'paseo' && s.fase !== 'huye') return; } // mientras pasea, tocar algo no le impide andar
  if (dedo && e.pointerId !== dedo.id) return salta(); // el segundo dedo, salta
  dedo = { id: e.pointerId, y: e.clientY, t: e.timeStamp }; lienzo.setPointerCapture?.(e.pointerId); lleva(e);
});
lienzo.addEventListener('pointermove', (e) => { if (!dedo || e.pointerId !== dedo.id) return; if (dedo.y - e.clientY > 55 && e.timeStamp - dedo.t < 320) { salta(); dedo.y = -1e4; } else if (e.timeStamp - dedo.t > 320) { dedo.y = e.clientY; dedo.t = e.timeStamp; } lleva(e); });
for (const t of ['pointerup', 'pointercancel']) lienzo.addEventListener(t, (e) => { if (dedo?.id === e.pointerId) dedo = null; });
$('salta').addEventListener('pointerdown', (e) => { e.preventDefault(); abreAudio(); salta(); });
addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'ArrowUp') salta(); if (e.key === 'ArrowLeft') s.quiso = max(-4, s.meta - 1.3); if (e.key === 'ArrowRight') s.quiso = min(4, s.meta + 1.3); if (e.key === 'w') s.guia = !s.guia; });
addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { dedo = null; altavoces.forEach((a) => a.pause()); ac?.suspend(); } else { tapado = true; ac?.resume(); } });
