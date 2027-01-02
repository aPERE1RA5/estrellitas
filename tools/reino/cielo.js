// Las estrellas del Reino y su cielo, común a todas las zonas. Va detrás de comun.js.
// 1) Cada 25 llenan la Varita, y suelta un gran destello. 2) Al final de la zona vuelan al cielo y encienden una constelación.
// 3) Entera, la constelación baja y acompaña a la princesa, también en la zona siguiente (animales.js). Solo se pierde alguna si la pillan o tropieza en una persecución (`pierde`): se la ve volar al cielo. Las del cielo no se pierden nunca. Nunca cierran el paso y no son las estrellas de la app.
// Cada zona pone su `CIELO`: { clave (dónde se guarda), puntos, lineas y en (la constelación, medida sobre su dibujo), coste (estrellas por punto), fondo, dibujo, ojos, abajo: [dibujo, alto],
//   voz: [quién es, ha bajado], saluda, alcanza(o), acompana(), fases } y, si quiere, { hayVara(), ola(lejos), lado(), fijo(), extra(f) }; su `CINE` (hazCine), `noche`, `ponLuces` y `PINTA.estelar`.

// --- La nana: la canción del final del viaje, en cajita de música
const NANA = [[72, 2], [79, 1], [76, 2], [74, 1], [81, 2], [79, 1], [76, 3], [72, 2], [77, 1], [81, 2], [79, 1], [74, 1], [76, 1], [77, 1], [72, 3]];
const hz = (m) => 440 * 2 ** ((m - 69) / 12), cajita = (m, en = 0, dur = 1.3) => { notaArpa(hz(m), 0.75, en, dur); notaArpa(hz(m + 12), 0.3, en, dur * 0.8); };
const tocaNana = (a, b, paso = 0.36) => { let t = 0; for (const [m, d] of NANA.slice(a, b)) { cajita(m, t); t += d * paso; } return t; };

// --- Láminas
// Las escenas de película van en la lámina, en unidades de 1000 × 667, con la y hacia abajo
const hazCine = (luces = '', luz = 'vec3(1.)') => prog(`precision highp float;attribute vec2 q;varying vec2 uv;uniform vec4 dim;uniform vec4 giro;uniform vec2 pos;uniform vec4 enc;void main(){uv=vec2(giro.w<0.?1.-q.x:q.x,1.-q.y);vec2 o=(q-dim.zw)*dim.xy;float s=sin(giro.x),c=cos(giro.x);o=vec2(o.x*c-o.y*s,o.x*s+o.y*c);gl_Position=vec4((pos.x+o.x-enc.x)*enc.z,(enc.y-pos.y+o.y)*enc.w,0.,1.);}`,
`precision highp float;varying vec2 uv;uniform sampler2D t;uniform vec4 tin;uniform float emis;${luces}void main(){vec4 c=texture2D(t,uv);c.rgb*=tin.rgb*mix(${luz},vec3(1.),emis);gl_FragColor=c*tin.a;}`);
/** Lleva valores de la película a su sitio en `t` segundos, con suavidad. */
const lleva2 = (d, t, lineal) => new Promise((r) => { const f = s.cine; if (!f) return r(); f.pasa = f.pasa.filter((p) => !Object.keys(d).some((k) => k in p.d)); f.pasa.push({ d, de: Object.fromEntries(Object.keys(d).map((k) => [k, f[k]])), t: 0, dura: QUIETO ? 0.01 : t, lineal, r }); });
let enc = [500, 333, 1, 1, 1];
const aPx = (x, y) => [(x - enc[0]) * enc[4] + W / 2, (y - enc[1]) * enc[4] + HH / 2];
function trozo(n, x, y, h, { w = h * T[n].a, px = 0.5, py = 0, rot = 0, esp = 1, al = 1, emis = 0, tin = [1, 1, 1] } = {}) { if (al < 0.01) return; if (n === 'joya') { gema((x - enc[0]) * enc[2], (enc[1] - y + h * (0.5 - py)) * enc[3], h * 0.52 * enc[2], h * 0.52 * enc[3], s.A * 1.1, COLOR_GEMA['joya-2'], al); return; } const u = CINE.u; gl.uniform2f(u('pos'), x, y); gl.uniform4f(u('dim'), w, h, px, py); gl.uniform4f(u('giro'), rot, 0, 0, esp); gl.uniform4f(u('tin'), ...tin, al); gl.uniform1f(u('emis'), emis); gl.bindTexture(gl.TEXTURE_2D, T[n].t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); if (VOL[n]) trozoVol(...arguments); }
/** Una lámina entera; si la pantalla es más ancha, sigue a los lados con su reflejo (con `pliegue`, en penumbra y con una sombra en la unión: que no parezca que ahí se toca algo) */
function fondoEntero(n, pliegue, o = {}) {
  const lados = W / 2 / enc[4] > 500, q = pliegue ? 0.4 : 1; if (lados) for (const x of [-499.5, 1499.5]) trozo(n, x, 667, 667, { w: 1000, esp: -1, ...o, tin: [q, q, q] });
  trozo(n, 500, 667, 667, { w: 1000, ...o }); if (lados && pliegue) for (const x of [-8, 1008]) trozo('punto', x, 333, 2600, { w: 150, py: 0.5, tin: [0.01, 0.01, 0.04], al: 0.9 });
}
/** Dónde mira la cámara en una lámina: deja puesto `enc` y devuelve [px por unidad, centro x, centro y]. */
function encuadra(f) {
  empiezaCapas();
  const { A } = s, t = A - (s.tiembla ?? -9), k = QUIETO ? 0 : max(0, 1 - t / 0.9) ** 2 * 7, ancha = W / HH >= 1.4, alto = f.cuarto ? HH : HH * (ancha ? 0.9 : 0.78), llena = max(W / 1000, alto / 667); // lo que dejan libre las bandas negras (ver .banda en palacio.html)
  // En una pantalla ancha manda el alto, para no cortar a nadie por las rodillas: la acción se aleja, y el cuarto y el cielo se ven enteros, con su reflejo a los lados
  const e = f.cuarto ? (ancha ? min(llena, alto / 667) : llena) * f.z : max(llena, min(llena, alto / 600) * f.z), mx = min(500, W / 2 / e), my = min(333.5, alto / 2 / e);
  const cx = lim(f.x, mx, 1000 - mx) + k * sin(t * 47) / f.z, cy = lim(f.y, my, 667 - my) + k * sin(t * 39 + 1) / f.z; enc = [cx, cy, 2 * e / W, 2 * e / HH, e]; return [e, cx, cy];
}
const mueveCine = (f, dt) => { for (const p of f.pasa) { p.t += dt; const k = lim(p.t / p.dura), e = p.lineal ? k : k * k * (3 - 2 * k); for (const q in p.d) f[q] = mez(p.de[q], p.d[q], e); if (k >= 1) p.r(); } f.pasa = f.pasa.filter((p) => p.t < p.dura); for (const h of f.humo) { h.t += dt; h.x += h.vx * dt; h.y += h.vy * dt; } f.humo = f.humo.filter((h) => h.t < h.vida); };
const cubre = async () => { $('velo').className = 'va'; await espera(0.95); };

// --- La bolsa: lo que lleva encima, lo que ya está en el cielo y lo que tiene cargado la Varita. En la app irá en estado/reino (solo se añade)
const LLENA = 25, VACIA = { n: 0, dadas: 0, perdidas: 0, carga: 0, entero: false, vara: false, visita: false }, bolsa = { ...VACIA }; let deMentira = false; // con los botones de probar no se guarda
const abreBolsa = () => { try { const b = JSON.parse(localStorage.getItem(CIELO.clave) || '{}'); if (b.gato) b.entero = true; Object.assign(bolsa, VACIA, b); bolsa.visita = !!CIELO.antes && ($('visita') ? $('visita').classList.contains('puesto') : yaEsta(CIELO.antes)); } catch { /* sin memoria: empieza de cero */ } };
const guardaBolsa = () => { if (!deMentira) try { localStorage.setItem(CIELO.clave, JSON.stringify(bolsa)); } catch { /* igual */ } };
const encendidas = () => min(CIELO.puntos.length, floor(bolsa.dadas / CIELO.coste));
/** Los recuerdos de las habitaciones secretas: `palacio`, `bosque`, `bahia`, `mar`. Se guardan al encontrarlos y vuelven a salir en el dormitorio del castillo. */
/** Una estampa en grande, con lo demás a oscuras (Penumbra de niña, en las habitaciones secretas). */
const cromo = (n, al) => { if (al < 0.01 || !T[n]) return; const e = enc[4], h = min(HH / e * 0.84, W / e * 0.8 / T[n].a) * (0.9 + 0.1 * al); for (let i = 0; i < 2; i++) trozo('punto', enc[0], enc[1], 2600, { w: 3400, py: 0.5, emis: 1, al: 0.92 * al, tin: [0.03, 0.02, 0.06] }); trozo(n, enc[0], enc[1], h, { py: 0.5, al, rot: -0.02, emis: 1 }); };
const CLAVE_R = 'reino-prueba-recuerdos', recuerdosQue = () => { try { return JSON.parse(localStorage.getItem(CLAVE_R) || 'null'); } catch { return null; } };
const guardaRecuerdo = (id) => { const l = recuerdosQue() || []; if (!l.includes(id)) try { localStorage.setItem(CLAVE_R, JSON.stringify([...l, id])); } catch { /* igual */ } };
/** Prepara la bolsa al empezar: la guardada, o la de los botones de probar. */
function llenaBolsa(prueba) { deMentira = !!prueba; abreBolsa(); if (prueba) Object.assign(bolsa, VACIA, prueba); s.n = bolsa.n; $('cuenta').textContent = s.n; avisos = 0; flash = -99; ponCarga(); }
/** Cada vez que coge estrellas. */
function alSumar(n) { if (n >= 3) caen(n); bolsa.n = s.n; if (s.A - flash > 5) { const antes = bolsa.carga; bolsa.carga = min(LLENA, antes + n); if (bolsa.carga >= LLENA && antes < LLENA) { son.sube(); llenaEn = s.A; } } ponCarga(); guardaBolsa(); }

// --- Las que se pierden y las que se ganan (pedido por la familia, 27 dic.). Van por encima de la página, así que se ven igual en el camino, en una lámina o en un marco 3D
const arriba = () => bolsa.dadas + bolsa.perdidas; // las que hay en el cielo: las perdidas se quedan allí, pequeñitas, pero no encienden el dibujo
/** Dónde está ella en la pantalla. */
const dondeElla = () => { let q = null; try { if (!s.cine && !document.getElementById('marco')) q = pantalla(s.x, 1.1 + (s.y || 0), s.z); } catch { /* sin sitio: el de siempre */ } return q && isFinite(q[0]) && isFinite(q[1]) ? [lim(q[0], 60, W - 60), lim(q[1], HH * 0.3, HH - 60)] : [W / 2, HH * 0.7]; };
/** Una estrella que vuela de un punto a otro: arco suave y, al llegar, `ya`. */
function vuela(de, a, tam, dura, en, sube, ya) {
  const i = new Image(); i.src = DATOS.img.estrella; i.alt = ''; i.className = 'estrella-va'; i.style.cssText = `position:fixed;left:0;top:0;width:${tam}px;z-index:4;pointer-events:none;opacity:0;filter:drop-shadow(0 0 8px #ffe08a)`; document.body.append(i);
  const x = (k) => mez(de[0], a[0], k) + sin(k * PI) * a[2], y = (k) => mez(de[1], a[1], sube ? k ** 1.6 : k * k), p = (k, e, o) => ({ transform: `translate(${x(k) - tam / 2}px,${y(k) - tam / 2}px) scale(${e}) rotate(${(k * a[2]).toFixed(0)}deg)`, opacity: o });
  const g = i.animate(QUIETO ? [{ transform: p(0, 1, 1).transform, opacity: 1 }, { transform: p(0, 1, 1).transform, opacity: 0 }] : sube ? [p(0, 0.3, 0), p(0.04, 1.35, 1), p(0.2, 1.15, 1), p(0.45, 1, 1), p(0.7, 0.75, 1), p(0.88, 0.5, 0.9), p(1, 0.15, 0)] : [p(0, 0.3, 0), p(0.2, 0.8, 1), p(0.4, 0.9, 1), p(0.6, 1, 1), p(0.8, 1, 1), p(0.95, 0.9, 1), p(1, 0.3, 0)], { duration: dura * 1000 / PRISA, delay: en * 1000 / PRISA, fill: 'backwards', easing: 'linear' });
  const fin = () => { i.remove(); ya?.(); }; g.onfinish = fin; g.oncancel = () => i.remove();
}
/** Pasa una prueba o encuentra algo grande: las estrellas le caen del cielo. */
function caen(n) { if (s.fase === 'inicio' || s.fase === 'cielo') return; const q = dondeElla(), m = min(n, 8); for (let i = 0; i < m; i++) vuela([q[0] + (i - (m - 1) / 2) * 70 + (random() - 0.5) * 30, -40], [q[0] + (random() - 0.5) * 40, q[1], (random() - 0.5) * 60], 50, 0.85 + random() * 0.25, i * 0.07, false); }
const TOPE_PERDER = 10; let quejas = 0; // en cada parte, como mucho, lo que se gana al acabarla: por mucho que le cueste, nunca sale perdiendo
/** La han pillado (2) o ha tropezado en una persecución (1): salen de ella y se van al cielo. Nunca baja de cero, y si no lleva ninguna no se dice nada. La voz, la primera vez y luego una de cada tres: que no canse. */
function pierde(n) {
  n = min(n, s.n, TOPE_PERDER - (s.perdidas || 0)); if (n <= 0) return 0; const una = s, q = dondeElla(); s.perdidas = (s.perdidas || 0) + n; s.n -= n; bolsa.n = s.n; bolsa.perdidas += n; guardaBolsa(); $('cuenta').textContent = s.n; $('estrellas').animate?.([{ scale: 1 }, { scale: 0.86 }, { scale: 1 }], 420);
  for (let i = 0; i < n; i++) vuela(q, [lim(q[0] + (i % 2 ? 1 : -1) * (90 + random() * 130), 50, W - 50), 30, (i % 2 ? 1 : -1) * 70], 78, 2.1, i * 0.35, true, () => { if (s === una) son.brillo(); }); [79, 76, 72].forEach((m, i) => cajita(m, 0.1 + i * 0.16, 0.9));
  if (quejas++ % 3 === 0) { const voz = quejas > 1 ? 'pe3' : n > 1 ? 'pe2' : 'pe1', t0 = s.A, id = setInterval(() => { if (s !== una || s.A - t0 > 6) clearInterval(id); else if (!hablando && s.A - t0 > 0.5) { clearInterval(id); di(voz); } }, 120); }
  return n;
}

// --- El botón de la Varita: se va llenando; cuando está lleno, brilla
$('mandos').insertAdjacentHTML('beforeend', '<button id="destello" aria-label="Soltar la luz de la varita" hidden><svg viewBox="0 0 64 64"><path d="M29 37L9 59" stroke="#c98a5a" stroke-width="6" stroke-linecap="round"/><g transform="translate(35 28)">' + [0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a})"><path class="petalo" d="M0 0Q-14 -11 0 -27Q14 -11 0 0Z" fill="#ffe3ee" stroke="#e58fb4" stroke-width="2"/></g>`).join('') + '<circle r="6" fill="#ffd45e" stroke="#e0a52a" stroke-width="1.500"/></g></svg></button>');
document.head.insertAdjacentHTML('beforeend', '<style>#destello{position:fixed;left:26px;bottom:30px;width:118px;height:118px;border:0;border-radius:50%;padding:0;display:grid;place-items:center;touch-action:none;background:conic-gradient(#ffd45e calc(var(--k)*360deg),#ffffff38 0);box-shadow:0 12px 24px #0008}#destello::before{content:"";position:absolute;inset:9px;border-radius:50%;background:#3b2d5e}#destello svg{position:relative;width:86px}#destello .petalo{transition:scale .5s cubic-bezier(.3,1.6,.5,1)}#destello:active{translate:0 4px}#destello.lleno{animation:llena .7s ease-in-out infinite alternate}#destello.lleno::before{background:#f0b429}@keyframes llena{to{scale:1.14;box-shadow:0 0 44px 12px #ffd45ecc}}</style>');
/** La flor abre un pétalo cada cinco estrellas: con los cinco abiertos, está llena. */
const ponCarga = () => { const p5 = min(5, floor(bolsa.carga / LLENA * 5 + 1e-6)); $('destello').dataset.p = p5; $('destello').style.setProperty('--p', p5); $('destello').style.setProperty('--k', bolsa.carga / LLENA); $('destello').classList.toggle('lleno', bolsa.carga >= LLENA); };
let flash = -99, onda = 0, llenaEn = 0, avisos = 0;
const brillaTodo = () => (s.fase === 'inicio' ? 0 : su(0, 0.45, s.A - flash) * su(5, 3, s.A - flash)); // sube y baja despacio: nada de fogonazos
/** `libre`: la primera vez, recién regalada, en mitad de una escena. */
function destello(libre) {
  if (s.fase !== 'paseo' && s.fase !== 'huye' && !libre) return; if (bolsa.carga < LLENA && !libre) { son.toca(1.2); $('destello').animate?.([{ rotate: '0deg' }, { rotate: '-9deg' }, { rotate: '9deg' }, { rotate: '0deg' }], 260); return; }
  bolsa.carga = 0; ponCarga(); guardaBolsa(); flash = s.A; onda = 0; quieta = 0; son.destello(); chispas(s.x + 0.35, 1.6 + s.y, s.z - 0.05, 40, { tam: 0.3, vida: 1.3 }); if (s.h) { s.h.dist = min(9, s.h.dist + 3); } else if (!libre) di('de2');
}
/** Cada fotograma: el botón, la ola de luz, las estrellas que vienen solas y quien la acompaña (la constelación entera). */
function mueveEstrellas(dt) {
  const { A } = s, puede = (s.fase === 'paseo' || (s.fase === 'huye' && !s.h?.plana)) && !s.sola && (!CIELO.hayVara || CIELO.hayVara()); if ($('destello').hidden === puede) $('destello').hidden = !puede;
  if (puede && s.fase === 'paseo' && bolsa.carga >= LLENA && avisos < 2 && A - llenaEn > 1.2 + avisos * 14 && !hablando && !s.sola) { avisos++; di('de1'); }
  if (A - flash < 4 && A >= flash) { const lejos = (A - flash) * 13; CIELO.ola?.(lejos); for (const o of s.cosas) { const d = o.z - s.z; if (d > -2 && d <= lejos && d < 34 && o.ola !== flash) { o.ola = flash; CIELO.alcanza(o); } } }
  for (const o of s.cosas) { if (!o.iman || o.ya) continue; const k = 1 - exp(-dt * 9 * lim((A - o.iman) * 2, 0.15)); o.x = mez(o.x, s.x + 0.35, k); o.y = mez(o.y, 1.4 + s.y, k); o.z = mez(o.z, s.z, k); if (A - o.iman > 0.75) { o.ya = 1; suma(1); son.estrella(s.n); chispas(s.x + 0.35, 1.5 + s.y, s.z, 5); } }
  const id = quien(); if (!id || !CIELO.acompana()) return; let g = s.cosas.find((o) => o.t === 'estelar'); if (!g) s.cosas.push(g = { t: 'estelar', id, x: s.x + 1, z: s.z + 0.4, y: 0, al: 0, va: null, quieto: 0, mimo: -9 });
  g.al = mez(g.al, CIELO.fases.test(s.fase) ? 1 : 0, 1 - exp(-dt * 4)); const fijo = CIELO.fijo?.(); g.quieto = !fijo && s.vel > 0.4 || g.va ? 0 : g.quieto + dt;
  if (!g.va) { const o = s.cosas.find((q) => q.t === 'estrella' && !q.ya && !q.iman && q.z - s.z < -0.15 && q.z - s.z > -2.2); if (o && s.fase === 'paseo') { g.va = o; g.salta = A; suena('salta', 0.6, 1.2); } } // la que se le escapa a ella, la caza él
  const v = g.va, m = v && !v.ya ? [v.x, s.z - 0.1] : fijo || [s.x + (CIELO.lado?.() ?? (s.x > 1.1 ? -1 : 1)), s.z + 0.4], k = 1 - exp(-dt * (v ? 11 : 4)); g.x = mez(g.x, m[0], k); g.z = mez(g.z, m[1], 1 - exp(-dt * 9)); if (v) { const t = (A - g.salta) / 0.42; g.y = max(0, sin(lim(t) * PI)) * 0.55; if (t > 0.5 && !v.iman) v.iman = A - 0.2; if (t >= 1) { g.va = null; g.y = 0; } }
}

// --- El cielo
const EN_CIELO = { x: 500, y: 101, h: 288 }, enCielo = ([x, y]) => { const [x0, y0, x1, y1] = CIELO.en, k = EN_CIELO.h / (y1 - y0); return [EN_CIELO.x + (x - (x0 + x1) / 2) * k, EN_CIELO.y + (y - y0) * k]; };
const suelta = (i) => { const a = (i * 0.61803) % 1, b = (i * 0.75488 + 0.31) % 1; return [40 + a * 920, 30 + b * 470, 5 + ((i * 7) % 5) * 1.6]; }; // dónde queda cada estrella pequeña: siempre en el mismo sitio
/** La luz de Penumbra: una lucecita dorada, lejos, que parece una estrella y no lo es. Es su castillo: en cada zona está un poco más arriba y se ve un poco más. Nadie la nombra. `r` = su tamaño en la lámina. */
const luzLejana = (x, y, r) => { const { A } = s, t = 0.9 + 0.1 * sin(A * 1.3); trozo('punto', x, y, r * 7, { py: 0.5, emis: 1, al: 0.3 * t, tin: [1, 0.66, 0.24] }); trozo('punto', x, y, r * 2.4, { py: 0.5, emis: 1, al: 0.75 * t, tin: [1, 0.76, 0.34] }); trozo('punto', x, y, r, { py: 0.5, emis: 1, al: 1, tin: [1, 0.95, 0.75] }); for (const a of [0, PI / 2]) trozo('punto', x, y, r * 0.34, { w: r * 5.5 * t, py: 0.5, emis: 1, al: 0.75, tin: [1, 0.84, 0.5], rot: a }); };
function pintaCielo(f) {
  const { A } = s; noche = [1, 1, 1]; gl.useProgram(CINE.p); usa(CUAD); ponLuces(CINE); gl.uniform4f(CINE.u('enc'), ...enc.slice(0, 4)); fondoEntero(CIELO.fondo, false, { emis: 1 });
  const luz = (x, y, r, k, tin = [1, 0.9, 0.55]) => { trozo('punto', x, y, r * 3.4, { py: 0.5, emis: 1, al: 0.34 * k, tin }); trozo('chispa', x, y, r * 2 * (1 + 0.12 * sin(A * 3 + x)), { py: 0.5, emis: 1, al: k, tin: [1, 0.97, 0.8], rot: 0.12 * sin(A + y) }); };
  for (let i = 0; i < min(170, f.chicas); i++) { const [x, y, r] = suelta(i); trozo('chispa', x, y, r * (1.7 + 0.5 * sin(A * 2.2 + i * 1.7)), { py: 0.5, emis: 1, al: 0.55 + 0.35 * sin(A * 1.7 + i * 2.3), tin: i % 3 ? [1, 0.93, 0.66] : [0.75, 0.86, 1] }); }
  luzLejana(500 + min(236, W / 2 / enc[4] * 0.8), CIELO.luz[0], CIELO.luz[1]);
  if (f.pista > 0.01) trozo(CIELO.dibujo, EN_CIELO.x, EN_CIELO.y + EN_CIELO.h, EN_CIELO.h, { emis: 1, al: 0.24 * f.pista, tin: [0.8, 0.88, 1] });
  if (f.gato > 0.01) { const k = f.baja; trozo('punto', mez(EN_CIELO.x, 392, k), mez(EN_CIELO.y + EN_CIELO.h * 0.55, 585, k) - f.arco, mez(480, 190, k), { py: 0.5, emis: 1, al: 0.42 * f.gato, tin: [0.6, 0.75, 1] }); const [n, h] = k > 0.97 ? CIELO.abajo : [f.despierto && A % 4.3 < 4.1 ? CIELO.ojos : CIELO.dibujo, mez(EN_CIELO.h, 104, k)]; trozo(n, mez(EN_CIELO.x, 392, k), mez(EN_CIELO.y + EN_CIELO.h, 632, k) - f.arco, h, { emis: 1, al: f.gato * 0.95, rot: 0.025 * sin(A * 1.6) + 0.25 * sin(k * PI) }); }
  if (f.viene && f.adios < 1) { const { espalda: [n, h], salta } = ANIMALES[f.viene], k = f.adios, y = 634 - 470 * k; trozo('punto', 604 + 40 * k, y - 48, 190, { py: 0.5, emis: 1, al: 0.4 * (1 - k * k), tin: [0.6, 0.75, 1] }); trozo(k > 0 ? salta : n, 604 + 40 * k, y - (k > 0 ? 0 : abs(sin(A * 1.3)) * 2), h * (1 - 0.35 * k), { emis: 1, al: 0.95 * (1 - k ** 3) }); } // quien venía de la zona anterior
  CIELO.extra?.(f); const P = CIELO.puntos.map(enCielo), on = (i) => su(0, 0.5, A - (f.on[i] ?? 1e9)), k0 = 1 - 0.5 * f.gato;
  for (const [a, b] of CIELO.lineas) { const k = min(on(a), on(b)); if (k < 0.01) continue; const [x, y] = P[a], [u, v] = P[b], d = hypot(u - x, v - y); trozo('punto', (x + u) / 2, (y + v) / 2, 5, { w: d * 1.12 * k, py: 0.5, emis: 1, al: 0.8 * k0, tin: [0.72, 0.84, 1], rot: Math.atan2(y - v, u - x) }); }
  P.forEach(([x, y], i) => { const k = on(i); if (k > 0) luz(x, y, 10 + 9 * k * su(0.9, 0.3, A - f.on[i]), k); else if (i === f.sigue) { trozo('punto', x, y, 40 + 10 * sin(A * 4), { py: 0.5, emis: 1, al: 0.3, tin: [1, 0.9, 0.6] }); trozo('chispa', x, y, 17 + 4 * sin(A * 4), { py: 0.5, emis: 1, al: 0.75 }); } else trozo('punto', x, y, 7, { py: 0.5, emis: 1, al: 0.32, tin: [0.7, 0.8, 1] }); });
  // ella, de espaldas, con la varita en alto
  const n = T['ella-varita'] ? (s.A - f.fiesta < 2.6 ? 'ella-salta' : 'ella-varita') : 'cuerpo', b = n === 'ella-salta' ? abs(sin(A * 6)) * 14 : 0; trozo('punto', 500, 634, 16, { w: 100, py: 0.5, tin: [0, 0, 0.1], al: 0.5 }); trozo(n, 500, 638 - b, 160, { emis: 0.92, tin: [0.86, 0.88, 1], px: n === 'ella-varita' ? 0.45 : 0.5 }); if (n === 'ella-varita') luz(...VARA, 9 + 5 * su(0.4, 0, A - f.tiro), 0.9);
  for (const e of f.vuelan) { const k = lim(e.t / e.dura), q = k * k * (3 - 2 * k), x = mez(VARA[0], e.x, q) + sin(k * PI) * e.c, y = mez(VARA[1], e.y, q); luz(x, y, e.r, 1); }
  for (const h of f.humo) { const q = h.t / h.vida; trozo('chispa', h.x, h.y, h.tam, { py: 0.5, al: 1 - q, tin: h.c, emis: 1, rot: h.x + q * 3 }); }
}
const VARA = [542, 487];
/** Le toca al cielo: ella suelta sus estrellas y se enciende el dibujo. Acaba con el dibujo a su lado (si está entero) y la pantalla tapada: quien llama la destapa (`velo`). */
async function cielo(v) {
  if (!s.n && !bolsa.dadas) return; const antes = $('pasa').onclick, mandos = $('mandos').hidden, viejo = s.cine, era = s.fase, tenia = bolsa.entero; await cubre(); if (!sigue(v)) return; let pasa = false, listo = false, tocada = s.A, solas = 0;
  const f = s.cine = { pasa: [], humo: [], cuarto: pintaCielo, x: 500, y: 345, z: 1, vuelan: [], on: Array.from({ length: encendidas() }, () => -9), chicas: arriba(), sigue: encendidas(), pista: 0, gato: tenia ? 1 : 0, baja: tenia ? 1 : 0, arco: 0, fiesta: -9, tiro: -9, despierto: tenia, viene: !tenia && bolsa.visita ? CIELO.antes : null, adios: 0 }, sigo = () => sigue(v) && s.cine === f;
  const lanza = () => { // un puñado por toque: una grande para el dibujo y las demás, pequeñas, por el cielo
    if (!listo || s.n <= 0) return; const faltan = CIELO.puntos.length - f.sigue, m = min(s.n, faltan > 0 ? CIELO.coste : max(CIELO.coste, Math.ceil(s.n / 5))), de = arriba(); tocada = f.tiro = s.A; s.n -= m; bolsa.n = s.n; bolsa.dadas += m; guardaBolsa(); $('cuenta').textContent = s.n; son.brillo();
    for (let i = 0; i < min(m, 12); i++) { const [x, y] = suelta((de + i) % 170); f.vuelan.push({ x, y, c: (random() - 0.5) * 120, r: 5, t: -i * 0.05, dura: 0.9 + random() * 0.3, chica: m / min(m, 12) }); }
    const ahora = encendidas(); for (let i = f.sigue; i < ahora; i++) { const [x, y] = enCielo(CIELO.puntos[i]); f.vuelan.push({ x, y, c: (random() - 0.5) * 90, r: 11, t: 0, dura: 0.95, i }); } f.sigue = max(f.sigue, ahora);
  };
  s.fase = 'cielo'; f.toca = () => { solas = 0; if (s.A - f.tiro > 0.22) lanza(); }; document.body.classList.remove('cine'); $('mandos').hidden = false; $('salta').hidden = $('destello').hidden = $('que').hidden = true; $('estrellas').hidden = false; $('pasa').hidden = false; $('pasa').onclick = () => { pasa = true; hablando?.(); };
  s.tw = []; const mueve = s.alAvanzar; s.alAvanzar = (dt) => {
    for (const e of f.vuelan) { e.t += dt; if (e.t < e.dura || e.ya) continue; e.ya = 1; if (e.i === undefined) { f.chicas = min(arriba(), f.chicas + e.chica); continue; } f.on[e.i] = s.A; const m = NANA[e.i % NANA.length][0]; cajita(m, 0, 1.6); for (let i = 0; i < 8; i++) { const a = random() * 6.28, q = 20 + random() * 60; f.humo.push({ x: e.x, y: e.y, vx: cos(a) * q, vy: sin(a) * q, t: 0, vida: 0.7 + random() * 0.5, tam: 8 + random() * 7, c: [1, 0.92, 0.6] }); } } f.vuelan = f.vuelan.filter((e) => !e.ya);
    if (listo && s.n > 0 && s.A - tocada > (pasa ? 0.08 : solas ? 1.1 : 4.5)) { solas = 1; lanza(); } // si no toca, salen solas
  };
  const ya = (t) => { const fin = s.A + t; return hasta(() => pasa || s.A >= fin, v); }, bien = async (n) => { if (!pasa) await di(n); };
  $('velo').classList.remove('va'); await ya(0.8); if (!sigo()) return; if (s.n > 0) { await bien('ci1'); if (!sigo()) return; listo = true; tocada = s.A; if (!pasa) di('ci2'); await hasta(() => s.n <= 0 && !f.vuelan.length, v); if (!sigo()) return; f.chicas = arriba(); await ya(0.7); if (!sigo()) return; }
  if (encendidas() < CIELO.puntos.length) { lleva2({ pista: 1 }, 1.1); son.sube(); await bien('ci3'); await ya(1.2); if (!sigo()) return; lleva2({ pista: 0 }, 0.8); await ya(0.6); }
  else if (tenia) { f.fiesta = s.A; son.fanfarria(); await bien('ci6'); await ya(1); }
  else { // 🎬 el dibujo se llena, abre los ojos y baja con ella
    f.sigue = -1; tocaNana(0, 4, 0.3); lleva2({ gato: 1 }, 1.8); await ya(1.9); if (!sigo()) return; CIELO.saluda(); f.despierto = true; if (CIELO.cuenta) await CIELO.cuenta(f, bien, ya, sigo); if (!sigo()) return; await bien(CIELO.voz[0]); await ya(0.4); if (!sigo()) return; son.arpa(); lleva2({ arco: 60 }, 0.6); lleva2({ baja: 1 }, 1.5); await ya(0.7); lleva2({ arco: 0 }, 0.9); await ya(1); if (!sigo()) return; Object.assign(f, { gato: 1, arco: 0, baja: 1, fiesta: s.A }); f.pasa = []; bolsa.entero = true; guardaBolsa(); son.fanfarria(); await bien(CIELO.voz[1]); if (!sigo()) return; if (f.viene) { ANIMALES[f.viene].saluda(); await ya(0.5); son.arpa(); lleva2({ adios: 1 }, 1.5); await ya(1.5); if (!sigo()) return; f.adios = 1; for (let i = 0; i < 14; i++) f.humo.push({ x: 644, y: 120, vx: (random() - 0.5) * 120, vy: (random() - 0.5) * 120, t: 0, vida: 1, tam: 12, c: [0.8, 0.9, 1] }); } await ya(1.4); // el de la zona anterior vuelve de un salto al cielo: solo la sigue uno
  }
  if (!sigo()) return; await cubre(); if (!sigue(v)) return; mision = null; s.cine = viejo; s.alAvanzar = mueve; s.fase = era; $('que').hidden = false; $('mandos').hidden = mandos; $('pasa').onclick = antes; $('pasa').hidden = !antes;
}
lienzo.addEventListener('pointerdown', () => { if (s.fase === 'cielo') s.cine?.toca?.(); });
$('vacia')?.addEventListener('click', () => { try { localStorage.removeItem(CIELO.clave); } catch { /* nada que borrar */ } abreBolsa(); $('fluidez').textContent = 'Cielo vacío: empieza de cero.'; });
