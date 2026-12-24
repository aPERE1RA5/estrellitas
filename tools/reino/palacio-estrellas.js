// Para qué sirven las estrellas (en prueba). Va detrás de palacio-cuarto.js.
// 1) Cada 25 llenan la Varita, y suelta un gran destello. 2) Al final de la zona vuelan al cielo y encienden una constelación.
// 3) Entera, la constelación baja y acompaña a la princesa. Nunca se pierden, nunca cierran el paso y no son las estrellas de la app.
const LLENA = 25, COSTE = 14; // estrellas para llenar la Varita, y para encender cada una de las grandes
// La constelación del Palacio, el gato del sillón: sus estrellas (en el dibujo de 300 × 340, en el orden en que se encienden) y qué líneas las unen
const GATO = [[90, 22], [125, 47], [175, 47], [210, 22], [222, 104], [192, 150], [108, 150], [78, 104], [62, 250], [76, 314], [150, 322], [224, 314], [238, 250], [274, 286], [285, 226], [256, 182]];
const LINEAS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [6, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 5], [11, 13], [13, 14], [14, 15]];

// --- La bolsa: lo que lleva encima, lo que ya está en el cielo y lo que tiene cargado la Varita. En la app irá en estado/reino (solo se añade)
const BOLSA = 'reino-prueba-estrellas', bolsa = { n: 0, dadas: 0, carga: 0, gato: false }; let deMentira = false; // con los botones de probar no se guarda
const abreBolsa = () => { try { Object.assign(bolsa, { n: 0, dadas: 0, carga: 0, gato: false }, JSON.parse(localStorage.getItem(BOLSA) || '{}')); } catch { /* sin memoria: empieza de cero */ } };
const guardaBolsa = () => { if (!deMentira) try { localStorage.setItem(BOLSA, JSON.stringify(bolsa)); } catch { /* igual */ } };
const encendidas = () => min(GATO.length, floor(bolsa.dadas / COSTE));
/** Prepara la bolsa al empezar: la guardada, o la de los botones de probar. */
function llenaBolsa(prueba) { deMentira = !!prueba; abreBolsa(); if (prueba) Object.assign(bolsa, { n: 0, dadas: 0, carga: 0, gato: false }, prueba); s.n = bolsa.n; $('cuenta').textContent = s.n; avisos = 0; flash = -99; ponCarga(); }
/** Cada vez que coge estrellas. */
function alSumar(n) { bolsa.n = s.n; if (s.A - flash > 5) { const antes = bolsa.carga; bolsa.carga = min(LLENA, antes + n); if (bolsa.carga >= LLENA && antes < LLENA) { son.sube(); llenaEn = s.A; } } ponCarga(); guardaBolsa(); }

// --- El botón de la Varita: se va llenando; cuando está lleno, brilla
$('mandos').insertAdjacentHTML('beforeend', '<button id="destello" aria-label="Soltar la luz de la varita" hidden><svg viewBox="0 0 64 64"><path d="M40 27L15 57" stroke="#e9d3a0" stroke-width="7" stroke-linecap="round"/><path fill="#fff" d="M44 2Q47 15 61 14Q51 22 56 35Q44 28 33 36Q36 23 26 14Q40 15 44 2Z"/></svg></button>');
document.head.insertAdjacentHTML('beforeend', '<style>#destello{position:fixed;left:26px;bottom:30px;width:118px;height:118px;border:0;border-radius:50%;padding:0;display:grid;place-items:center;touch-action:none;background:conic-gradient(#ffd45e calc(var(--k)*360deg),#ffffff38 0);box-shadow:0 12px 24px #0008}#destello::before{content:"";position:absolute;inset:9px;border-radius:50%;background:#3b2d5e}#destello svg{position:relative;width:62px;opacity:.55}#destello:active{translate:0 4px}#destello.lleno{animation:llena .7s ease-in-out infinite alternate}#destello.lleno::before{background:#f0b429}#destello.lleno svg{opacity:1}@keyframes llena{to{scale:1.14;box-shadow:0 0 44px 12px #ffd45ecc}}</style>');
const ponCarga = () => { $('destello').style.setProperty('--k', bolsa.carga / LLENA); $('destello').classList.toggle('lleno', bolsa.carga >= LLENA); };
let flash = -99, onda = 0, llenaEn = 0, avisos = 0;
const brillaTodo = () => (s.fase === 'inicio' ? 0 : su(0, 0.45, s.A - flash) * su(5, 3, s.A - flash)); // sube y baja despacio: nada de fogonazos
function destello() {
  if (s.fase !== 'paseo' && s.fase !== 'huye') return; if (bolsa.carga < LLENA) { tono(520, 640, 0.12, 0.05); $('destello').animate?.([{ rotate: '0deg' }, { rotate: '-9deg' }, { rotate: '9deg' }, { rotate: '0deg' }], 260); return; }
  bolsa.carga = 0; ponCarga(); guardaBolsa(); flash = s.A; onda = 0; quieta = 0; son.arpa(); son.brillo(); chispas(s.x + 0.35, 1.6 + s.y, s.z - 0.05, 40, { tam: 0.3, vida: 1.3 }); if (s.h) { s.h.dist = min(9, s.h.dist + 3); } else di('de2');
}
$('destello').addEventListener('pointerdown', (e) => { e.preventDefault(); abreAudio(); destello(); });
/** A lo que alcanza la ola de luz: las velas se encienden, los retratos se ríen, los ojos se van y las estrellas vienen a ella. */
function alcanza(o) {
  if (o.t === 'vela' && !(o.on > 0)) { o.on = s.A; son.llama(); chispas(o.x, 2.1, o.z, 8, { c: [1, 0.75, 0.3] }); } if (o.t === 'retrato') { o.ve = o.rie = s.A; if (o.z - s.z < 14) son.risas(); if (!o.dio) { o.dio = 1; suma(1); } }
  if (o.t === 'ojos' && !o.va) o.va = 0.01; if (o.t === 'estrella' && !o.ya && o.z - s.z < 13) o.iman = s.A; if (o.t === 'armadura') { o.paso = 0; o.anda = false; }
  if (o.t === 'fantasma' && !o.pilla && abs(o.x) < 3.4) { o.pilla = s.A; o.adios = s.A + 2.2; son.risas(); suma(1); }
}
/** Cada fotograma: el botón, la ola de luz, las estrellas que vienen solas y el gato. */
function mueveEstrellas(dt) {
  const { A } = s, puede = (s.fase === 'paseo' || (s.fase === 'huye' && !s.h?.plana)) && !s.sola; if ($('destello').hidden === puede) $('destello').hidden = !puede;
  if (puede && s.fase === 'paseo' && bolsa.carga >= LLENA && avisos < 2 && A - llenaEn > 1.2 + avisos * 14 && !hablando && !s.sola) { avisos++; di('de1'); }
  if (A - flash < 4 && A >= flash) { const lejos = (A - flash) * 13; for (const o of s.cosas) { const d = o.z - s.z; if (d > -2 && d <= lejos && d < 34 && o.ola !== flash) { o.ola = flash; alcanza(o); } } }
  for (const o of s.cosas) { if (!o.iman || o.ya) continue; const k = 1 - exp(-dt * 9 * lim((A - o.iman) * 2, 0.15)); o.x = mez(o.x, s.x + 0.35, k); o.y = mez(o.y, 1.4 + s.y, k); o.z = mez(o.z, s.z, k); if (A - o.iman > 0.75) { o.ya = 1; suma(1); son.estrella(s.n); chispas(s.x + 0.35, 1.5 + s.y, s.z, 5); } }
  if (!bolsa.gato || !CON_GATO.has(s.acto)) return; let g = s.cosas.find((o) => o.t === 'estelar'); if (!g) s.cosas.push(g = { t: 'estelar', x: s.x + 1, z: s.z + 0.4, y: 0, al: 0, va: null, quieto: 0, mimo: -9 });
  g.al = mez(g.al, /^(paseo|saluda|susto|cine|velas)$/.test(s.fase) ? 1 : 0, 1 - exp(-dt * 4)); g.quieto = s.vel > 0.4 || g.va ? 0 : g.quieto + dt;
  if (!g.va) { const o = s.cosas.find((q) => q.t === 'estrella' && !q.ya && !q.iman && q.z - s.z < -0.15 && q.z - s.z > -2.2); if (o && s.fase === 'paseo') { g.va = o; g.salta = A; tono(700, 1250, 0.14, 0.05); } } // la que se le escapa a ella, la caza él
  const v = g.va, m = v && !v.ya ? [v.x, s.z - 0.1] : [s.x + (s.x > 1.1 ? -1 : 1), s.z + 0.4], k = 1 - exp(-dt * (v ? 11 : 4)); g.x = mez(g.x, m[0], k); g.z = mez(g.z, m[1], 1 - exp(-dt * 9)); if (v) { const t = (A - g.salta) / 0.42; g.y = max(0, sin(lim(t) * PI)) * 0.55; if (t > 0.5 && !v.iman) v.iman = A - 0.2; if (t >= 1) { g.va = null; g.y = 0; } }
}
const CON_GATO = new Set(['galeria', 'tunel', 'fantasmas']);

// --- El gato de estrellas (dibujo provisional, hasta que llegue la orden AD)
const AZUL = '<defs><radialGradient id="g" cx=".42" cy=".3" r=".85"><stop offset="0" stop-color="#b9d4ff"/><stop offset=".45" stop-color="#6d8fe0"/><stop offset="1" stop-color="#3a3f9a"/></radialGradient><radialGradient id="p" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#e6f0ff"/><stop offset="1" stop-color="#9db9f2"/></radialGradient></defs>', TRAZO = 'stroke="#2b2f78" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
const luceros = (l) => l.map(([x, y, r]) => `<path fill="#fff3b8" d="M${x} ${y - r}Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y}Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r}Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y}Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z"/>`).join('');
const COLA = '<path fill="url(#g)" d="M214 318Q262 322 276 290Q290 256 286 224Q282 188 258 180Q240 178 242 196Q262 206 260 236Q258 276 226 284Z"/>', CABEZA = '<path fill="url(#g)" d="M90 20Q74 62 78 104Q82 158 150 160Q218 158 222 104Q226 62 210 20Q190 30 176 47Q150 41 124 47Q110 30 90 20Z"/>', CUERPO = '<path fill="url(#g)" d="M108 146Q64 200 60 254Q58 306 78 318Q150 330 222 318Q242 306 240 254Q236 200 192 146Z"/>';
const GATOS = {
  'ge-frente': [300, 340, `${AZUL}<g ${TRAZO}>${COLA}${CUERPO}<path fill="url(#p)" stroke="none" d="M118 164Q104 214 122 250Q150 268 178 250Q196 214 182 164Q150 178 118 164Z"/><path fill="url(#g)" d="M116 232Q108 296 104 312Q118 326 140 316Q148 280 146 240M184 232Q192 296 196 312Q182 326 160 316Q152 280 154 240"/>${CABEZA}<path fill="#f3b8d8" stroke="none" d="M96 38Q88 62 92 80Q104 64 116 56ZM204 38Q212 62 208 80Q196 64 184 56Z"/><path fill="url(#p)" stroke="none" d="M120 122Q132 106 150 114Q168 106 180 122Q176 148 150 150Q124 148 120 122Z"/><path fill="none" d="M104 100Q116 88 128 100M172 100Q184 88 196 100M150 124V132Q140 142 132 134M150 132Q160 142 168 134"/><path fill="#e58ab8" stroke="none" d="M142 116H158L150 125Z"/><path fill="none" stroke="#e9f1ff" stroke-width="2.5" d="M112 126L78 120M112 133L80 138M188 126L222 120M188 133L220 138"/></g>${luceros([[90, 24, 9], [210, 24, 9], [150, 62, 11], [84, 246, 9], [150, 212, 12], [216, 262, 8], [270, 268, 8], [258, 190, 8], [128, 294, 7], [98, 196, 6], [200, 196, 6]])}`],
  'ge-espalda': [240, 300, `${AZUL}<g ${TRAZO}><path fill="url(#g)" d="M66 268Q58 294 80 296H100Q106 280 100 262M174 268Q182 294 160 296H140Q134 280 140 262"/><path fill="url(#g)" d="M120 112Q160 112 180 170Q206 226 186 262Q164 284 120 284Q76 284 54 262Q34 226 60 170Q80 112 120 112Z"/><path fill="none" stroke-opacity=".45" d="M120 134V236"/><path fill="url(#g)" d="M52 6Q48 46 54 74Q58 128 120 132Q182 128 186 74Q192 46 188 6Q162 14 142 36Q120 31 98 36Q78 14 52 6Z"/></g>${luceros([[56, 13, 8], [184, 13, 8], [120, 72, 11], [74, 212, 9], [160, 186, 8], [128, 254, 8], [88, 162, 6], [84, 96, 6], [160, 102, 6]])}`],
  'ge-cola': [130, 190, `${AZUL}<g ${TRAZO}><path fill="url(#g)" d="M8 176Q58 166 72 126Q82 92 70 62Q60 24 88 10Q112 4 114 24Q100 34 104 60Q114 98 100 136Q80 184 14 188Z"/></g>${luceros([[98, 22, 8], [88, 84, 7], [66, 158, 7]])}`],
};
PINTA.estelar = (o) => {
  const { A } = s, al = 0.94 * o.al, f = s.paso * 1.15, anda = lim(s.vel / 3), bote = o.y + abs(sin(f)) * 0.07 * anda; if (al < 0.02) return; pinta('punto', o.x, 0, o.z, 1.3, { w: 1.5, py: 0.5, plano: true, emis: 1, al: 0.3 * al, tin: [0.55, 0.7, 1] }); pinta('punto', o.x, 0.42 + bote, o.z, 1.7, { py: 0.5, emis: 1, al: 0.26 * al, tin: [0.55, 0.7, 1] });
  if (o.quieto > 0.7) { const t = A - o.mimo, k = t < 1 ? abs(sin(t * 9)) * 0.1 * (1 - t) : 0; pinta('ge-frente', o.x, k, o.z, 0.95 * su(0.7, 0.95, o.quieto) + 0.01, { w: 0.95 * T['ge-frente'].a, emis: 0.75, al, rot: 0.02 * sin(A * 1.6) + k * 0.5 }); }
  else { pinta('ge-cola', o.x + 0.1, bote + 0.14, o.z + 0.01, 0.58, { px: 0.08, emis: 0.75, al, rot: 0.14 * sin(A * 3.2) - 0.12, onda: 0.1 * sin(A * 3.2 - 0.7) }); pinta('ge-espalda', o.x, bote, o.z, 0.8, { emis: 0.75, al, rot: 0.05 * sin(f) * anda }); }
  if (random() < 0.12) parte({ x: o.x + (random() - 0.5) * 0.5, y: 0.2 + random() * 0.6, z: o.z - 0.02, vy: 0.2, vida: 0.9, tam: 0.1, c: [0.8, 0.9, 1] }); if (s.fase === 'paseo') tocables.push([o.x, 0.45, o.z, 0.5, () => { if (A - o.mimo < 1) return; o.mimo = A; son.miau(); chispas(o.x, 0.8, o.z, 10, { c: [0.75, 0.88, 1] }); }]);
};

// --- El cielo (dibujo provisional): un lienzo pintado una vez, con su vía láctea y las copas de los árboles abajo
function haceCielo() {
  const c = document.createElement('canvas'), w = c.width = 1500, h = c.height = 1000, g = c.getContext('2d'); let sem = 7; const az = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
  const G = g.createLinearGradient(0, 0, 0, h); for (const [k, q] of [[0, '#0d1238'], [0.45, '#1d2a66'], [0.75, '#41509a'], [1, '#7f7fc0']]) G.addColorStop(k, q); g.fillStyle = G; g.fillRect(0, 0, w, h);
  const nube = (x, y, r, q, a) => { const R = g.createRadialGradient(x, y, 0, x, y, r); R.addColorStop(0, `rgba(${q},${a})`); R.addColorStop(1, `rgba(${q},0)`); g.fillStyle = R; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  for (let i = 0; i < 150; i++) { const k = az(), x = k * 1900 - 200, y = 760 - k * 760 + (az() + az() - 1) * 210; nube(x, y, 60 + az() * 150, ['150,140,230', '110,150,235', '215,170,225', '70,80,170'][i % 4], 0.05 + az() * 0.05); } for (let i = 0; i < 70; i++) nube(az() * w, az() * h, 90 + az() * 220, i % 2 ? '10,14,50' : '90,100,190', 0.08);
  for (let i = 0; i < 620; i++) { const k = az(), via = i % 2, x = via ? k * 1900 - 200 : az() * w, y = via ? 760 - k * 760 + (az() + az() - 1) * 190 : az() ** 1.3 * 860, r = 0.7 + az() ** 4 * 2.6; g.fillStyle = `rgba(${['255,255,255', '255,240,200', '200,220,255'][i % 3]},${0.35 + az() * 0.6})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  // la niebla, las copas de lejos y las de cerca, y una loma donde se pone ella
  for (const [y0, q, n, t] of [[835, '#34407f', 46, 46], [880, '#232b5e', 34, 62]]) { nube(750, y0 + 40, 900, '140,150,215', 0.1); g.fillStyle = q; for (let i = 0; i <= n; i++) for (let j = 0; j < 7; j++) { g.beginPath(); g.arc(i * w / n + (az() - 0.5) * 50, y0 + 30 + abs(i - n / 2) / n * -70 + (az() - 0.5) * 50, t * (0.4 + az() * 0.6), 0, 7); g.fill(); } g.fillRect(0, y0 + 40, w, h); }
  const L = g.createLinearGradient(0, 890, 0, h); L.addColorStop(0, '#33417c'); L.addColorStop(1, '#141a44'); g.fillStyle = L; g.beginPath(); g.moveTo(0, h); g.lineTo(0, 985); g.quadraticCurveTo(750, 830, w, 985); g.lineTo(w, h); g.fill();
  for (let i = 0; i < 420; i++) { const x = az() * w, y = 985 - 77 * (1 - ((x - 750) / 750) ** 2) + az() ** 2 * 60; g.strokeStyle = `rgba(${i % 3 ? '96,112,184' : '30,38,92'},.75)`; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 6); g.quadraticCurveTo(x + 2, y - 6, x + (az() - 0.5) * 16, y - 10 - az() * 12); g.stroke(); }
  textura('cielo', c);
}
const EN_CIELO = { x: 500, y: 101, h: 288 }, enCielo = ([x, y]) => { const k = EN_CIELO.h / 340; return [EN_CIELO.x + (x - 150) * k, EN_CIELO.y + y * k]; };
const suelta = (i) => { const a = (i * 0.61803) % 1, b = (i * 0.75488 + 0.31) % 1; return [40 + a * 920, 30 + b * 470, 5 + ((i * 7) % 5) * 1.6]; }; // dónde queda cada estrella pequeña: siempre en el mismo sitio
function pintaCielo(f) {
  const { A } = s; noche = [1, 1, 1]; gl.useProgram(CINE.p); usa(CUAD); ponLuces(CINE); gl.uniform4f(CINE.u('enc'), ...enc.slice(0, 4)); trozo('cielo', 500, 667, 667, { w: 1000, emis: 1 });
  const luz = (x, y, r, k, tin = [1, 0.9, 0.55]) => { trozo('punto', x, y, r * 3.4, { py: 0.5, emis: 1, al: 0.34 * k, tin }); trozo('chispa', x, y, r * 2 * (1 + 0.12 * sin(A * 3 + x)), { py: 0.5, emis: 1, al: k, tin: [1, 0.97, 0.8], rot: 0.12 * sin(A + y) }); };
  for (let i = 0; i < min(170, f.chicas); i++) { const [x, y, r] = suelta(i); trozo('chispa', x, y, r * (1.7 + 0.5 * sin(A * 2.2 + i * 1.7)), { py: 0.5, emis: 1, al: 0.55 + 0.35 * sin(A * 1.7 + i * 2.3), tin: i % 3 ? [1, 0.93, 0.66] : [0.75, 0.86, 1] }); }
  if (f.pista > 0.01) trozo('ge-frente', EN_CIELO.x, EN_CIELO.y + EN_CIELO.h, EN_CIELO.h, { emis: 1, al: 0.24 * f.pista, tin: [0.8, 0.88, 1] });
  if (f.gato > 0.01) { const k = f.baja; trozo('punto', mez(EN_CIELO.x, 392, k), mez(EN_CIELO.y + EN_CIELO.h * 0.55, 585, k) - f.arco, mez(480, 190, k), { py: 0.5, emis: 1, al: 0.42 * f.gato, tin: [0.6, 0.75, 1] }); trozo('ge-frente', mez(EN_CIELO.x, 392, k), mez(EN_CIELO.y + EN_CIELO.h, 632, k) - f.arco, mez(EN_CIELO.h, 104, k), { emis: 1, al: f.gato * 0.95, rot: 0.025 * sin(A * 1.6) + 0.25 * sin(k * PI) }); }
  const P = GATO.map(enCielo), on = (i) => su(0, 0.5, A - (f.on[i] ?? 1e9)), k0 = 1 - 0.5 * f.gato;
  for (const [a, b] of LINEAS) { const k = min(on(a), on(b)); if (k < 0.01) continue; const [x, y] = P[a], [u, v] = P[b], d = hypot(u - x, v - y); trozo('punto', (x + u) / 2, (y + v) / 2, 5, { w: d * 1.12 * k, py: 0.5, emis: 1, al: 0.8 * k0, tin: [0.72, 0.84, 1], rot: Math.atan2(y - v, u - x) }); }
  P.forEach(([x, y], i) => { const k = on(i); if (k > 0) luz(x, y, 10 + 9 * k * su(0.9, 0.3, A - f.on[i]), k); else if (i === f.sigue) { trozo('punto', x, y, 40 + 10 * sin(A * 4), { py: 0.5, emis: 1, al: 0.3, tin: [1, 0.9, 0.6] }); trozo('chispa', x, y, 17 + 4 * sin(A * 4), { py: 0.5, emis: 1, al: 0.75 }); } else trozo('punto', x, y, 7, { py: 0.5, emis: 1, al: 0.32, tin: [0.7, 0.8, 1] }); });
  // ella, de espaldas, con la varita en alto
  const n = T['ella-varita'] ? (s.A - f.fiesta < 2.6 ? 'ella-salta' : 'ella-varita') : 'cuerpo', b = n === 'ella-salta' ? abs(sin(A * 6)) * 14 : 0; trozo('punto', 500, 634, 16, { w: 100, py: 0.5, tin: [0, 0, 0.1], al: 0.5 }); trozo(n, 500, 638 - b, 160, { emis: 0.92, tin: [0.86, 0.88, 1], px: n === 'ella-varita' ? 0.45 : 0.5 }); if (n === 'ella-varita') luz(...VARA, 9 + 5 * su(0.4, 0, A - f.tiro), 0.9);
  for (const e of f.vuelan) { const k = lim(e.t / e.dura), q = k * k * (3 - 2 * k), x = mez(VARA[0], e.x, q) + sin(k * PI) * e.c, y = mez(VARA[1], e.y, q); luz(x, y, e.r, 1); }
  for (const h of f.humo) { const q = h.t / h.vida; trozo('chispa', h.x, h.y, h.tam, { py: 0.5, al: 1 - q, tin: h.c, emis: 1, rot: h.x + q * 3 }); }
}
const VARA = [542, 487];
/** Le toca al cielo: ella suelta sus estrellas y se enciende el dibujo. Acaba con el gato a su lado (si está entero). */
async function cielo(v) {
  if (!s.n && !bolsa.dadas) return; const antes = $('pasa').onclick, mandos = $('mandos').hidden, viejo = s.cine, era = s.fase, tenia = bolsa.gato; await tapa(); if (!sigue(v)) return; haceCielo(); let pasa = false, listo = false, tocada = s.A, solas = 0;
  const f = s.cine = { ...cineLamina('cielo', () => {}), cuarto: pintaCielo, x: 500, y: 345, z: 1, vuelan: [], on: Array.from({ length: encendidas() }, () => -9), chicas: bolsa.dadas, sigue: encendidas(), pista: 0, gato: tenia ? 1 : 0, baja: tenia ? 1 : 0, arco: 0, fiesta: -9, tiro: -9 }, sigo = () => sigue(v) && s.cine === f;
  const lanza = () => { // un puñado por toque: una grande para el dibujo y las demás, pequeñas, por el cielo
    if (!listo || s.n <= 0) return; const faltan = GATO.length - f.sigue, m = min(s.n, faltan > 0 ? COSTE : max(COSTE, Math.ceil(s.n / 5))), de = bolsa.dadas; tocada = f.tiro = s.A; s.n -= m; bolsa.n = s.n; bolsa.dadas += m; guardaBolsa(); $('cuenta').textContent = s.n; soplo(900, 1, 0.2, 0.08); tono(500, 1500, 0.35, 0.05);
    for (let i = 0; i < min(m, 12); i++) { const [x, y] = suelta((de + i) % 170); f.vuelan.push({ x, y, c: (random() - 0.5) * 120, r: 5, t: -i * 0.05, dura: 0.9 + random() * 0.3, chica: m / min(m, 12) }); }
    const ahora = encendidas(); for (let i = f.sigue; i < ahora; i++) { const [x, y] = enCielo(GATO[i]); f.vuelan.push({ x, y, c: (random() - 0.5) * 90, r: 11, t: 0, dura: 0.95, i }); } f.sigue = max(f.sigue, ahora);
  };
  s.fase = 'cielo'; f.toca = () => { solas = 0; if (s.A - f.tiro > 0.22) lanza(); }; document.body.classList.remove('cine'); $('mandos').hidden = false; $('salta').hidden = $('destello').hidden = $('que').hidden = true; $('estrellas').hidden = false; $('pasa').hidden = false; $('pasa').onclick = () => { pasa = true; hablando?.(); };
  s.tw = []; const mueve = s.alAvanzar; s.alAvanzar = (dt) => {
    for (const e of f.vuelan) { e.t += dt; if (e.t < e.dura || e.ya) continue; e.ya = 1; if (e.i === undefined) { f.chicas = min(bolsa.dadas, f.chicas + e.chica); continue; } f.on[e.i] = s.A; const m = NANA[e.i % NANA.length][0]; cajita(m, 0, 1.6); for (let i = 0; i < 8; i++) { const a = random() * 6.28, q = 20 + random() * 60; f.humo.push({ x: e.x, y: e.y, vx: cos(a) * q, vy: sin(a) * q, t: 0, vida: 0.7 + random() * 0.5, tam: 8 + random() * 7, c: [1, 0.92, 0.6] }); } } f.vuelan = f.vuelan.filter((e) => !e.ya);
    if (listo && s.n > 0 && s.A - tocada > (pasa ? 0.08 : solas ? 1.1 : 4.5)) { solas = 1; lanza(); } // si no toca, salen solas
  };
  const ya = (t) => { const fin = s.A + t; return hasta(() => pasa || s.A >= fin, v); }, bien = async (n) => { if (!pasa) await di(n); };
  $('velo').classList.remove('va'); await ya(0.8); if (!sigo()) return; if (s.n > 0) { await bien('ci1'); if (!sigo()) return; listo = true; tocada = s.A; if (!pasa) di('ci2'); await hasta(() => s.n <= 0 && !f.vuelan.length, v); if (!sigo()) return; f.chicas = bolsa.dadas; await ya(0.7); if (!sigo()) return; }
  if (encendidas() < GATO.length) { lleva2({ pista: 1 }, 1.1); son.sube(); await bien('ci3'); await ya(1.2); if (!sigo()) return; lleva2({ pista: 0 }, 0.8); await ya(0.6); }
  else if (tenia) { f.fiesta = s.A; son.fanfarria(); await bien('ci6'); await ya(1); }
  else { // 🎬 el dibujo se llena, abre los ojos y baja con ella
    f.sigue = -1; tocaNana(0, 4, 0.3); lleva2({ gato: 1 }, 1.8); await ya(1.9); if (!sigo()) return; son.miau(); await bien('ci4'); await ya(0.4); if (!sigo()) return; son.arpa(); lleva2({ arco: 60 }, 0.6); lleva2({ baja: 1 }, 1.5); await ya(0.7); lleva2({ arco: 0 }, 0.9); await ya(1); if (!sigo()) return; Object.assign(f, { gato: 1, arco: 0, baja: 1, fiesta: s.A }); f.pasa = []; bolsa.gato = true; guardaBolsa(); son.fanfarria(); await bien('ci5'); await ya(1.4);
  }
  if (!sigo()) return; await tapa(); if (!sigue(v)) return; mision = null; s.cine = viejo; s.alAvanzar = mueve; s.fase = era; gl.deleteTexture(T.cielo.t); delete T.cielo; $('que').hidden = false; $('mandos').hidden = mandos; $('pasa').onclick = antes; $('pasa').hidden = !antes;
}
lienzo.addEventListener('pointerdown', () => { if (s.fase === 'cielo') s.cine?.toca?.(); });
/** Solo el cielo, para probarlo desde la portada. */
async function actoCielo(v) { if (!await monta(v, /^ella-/, { acto: 'cielo', vacio: false, cine: cineLamina('cielo', () => {}) })) return; s.vacio = true; $('pasa').onclick = null; const c = s; c.vacio = false; c.cine = null; c.sinElla = true; await cielo(v); s.cine = null; s.vacio = true; }
const PRUEBAS = { 11: { acto: actoCielo, bolsa: { n: 120 } }, 12: { acto: actoCielo, bolsa: { n: 260 } }, 13: { desde: 1, bolsa: { dadas: COSTE * GATO.length, gato: true, carga: 20 } } };
await Promise.all(Object.entries(GATOS).map(([n, [w, h, d]]) => deSvg(n, w, h, d)));
$('vacia').addEventListener('click', () => { try { localStorage.removeItem(BOLSA); } catch { /* nada que borrar */ } abreBolsa(); $('fluidez').textContent = 'Cielo vacío: empieza de cero.'; });
