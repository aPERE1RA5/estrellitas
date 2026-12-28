// Los regalos de cada episodio y sus poderes, común a todas las zonas (docs/disenos/reino-objetos.md). Va detrás de cielo.js.
// Cada poder tiene su dibujo: sale en la pantalla y se repasa con el dedo (`gesto`). Vale en cualquier dirección, a trozos y torcido; si no toca, se hace solo.
// `leccion` = lo que pasa siempre al ganar uno: se ve en grande, la voz dice qué es y cómo se usa, lo prueba, y se guarda en el cinturón (`cinto`), donde se toca para oír qué hace.
const ARCO6 = [[0.95, 0.42, 0.42], [1, 0.65, 0.33], [1, 0.87, 0.4], [0.5, 0.84, 0.55], [0.45, 0.73, 1], [0.76, 0.58, 0.95]], rgb = (c) => `rgb(${c.map((q) => Math.round(q * 255))})`;
const quebrada = (P) => (k) => { const q = k * (P.length - 1), i = min(P.length - 2, floor(q)); return [mez(P[i][0], P[i + 1][0], q - i), mez(P[i][1], P[i + 1][1], q - i)]; };
/** `en(k)`: la forma, de 0 a 1, en una caja de -1 a 1. `icono`: dónde se ve el regalo mientras se dibuja. Voces: 1 qué es, 2 cómo se hace, 3 al conseguirlo, 4 en el cinturón. */
const PODER = {
  varita: { color: '#ffb3d4', voz: 'pv', nombre: 'La varita de flor', icono: null, en: (k) => [sin(2 * PI * k), -cos(2 * PI * k)] },
  zapatos: { color: '#ffd45e', voz: 'pz', nombre: 'Los zapatitos de estrella', icono: [0, 1.32], en: quebrada([[-0.72, -0.8], [0, 0.8], [0.72, -0.8]]) },
  cinta: { color: '#fff', voz: 'pc', nombre: 'La cinta de arcoíris', icono: [-1, 0.95], en: (k) => [-cos(PI * k), 0.55 - 1.2 * sin(PI * k)] },
  polvera: { color: '#fff1b0', voz: 'pp', nombre: 'La polvera de nácar', icono: [1.02, 0.95], en: quebrada([[-1, -0.8], [-0.42, 0.72], [0.22, -0.66], [0.86, 0.6]]) },
};
// --- Los dibujos de los regalos: los de Gemini si están (dibujos/poderes/<id>.webp) y, si no, estos
const CONCHA = (y, a) => `<path d="M50 ${y + 38}C20 ${y + 40} 2 ${y + 22} 8 ${y + 8}C12 ${y - 6} 26 ${y - 4} 28 ${y - 10}C34 ${y - 20} 44 ${y - 16} 50 ${y - 20}C56 ${y - 16} 66 ${y - 20} 72 ${y - 10}C74 ${y - 4} 88 ${y - 6} 92 ${y + 8}C98 ${y + 22} 80 ${y + 40} 50 ${y + 38}Z" fill="url(#${a})" stroke="#5a6f9c" stroke-width="3"/><path d="M50 ${y + 36}L50 ${y - 16}M46 ${y + 36}L28 ${y - 6}M54 ${y + 36}L72 ${y - 6}M42 ${y + 35}L12 ${y + 10}M58 ${y + 35}L88 ${y + 10}" stroke="#9db4dc" stroke-width="2.2" fill="none"/>`;
const NACAR = '<defs><linearGradient id="na" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#dcebff"/><stop offset=".7" stop-color="#ffe3f2"/><stop offset="1" stop-color="#bcd4fb"/></linearGradient><radialGradient id="es" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#cfeaff"/><stop offset="1" stop-color="#8fbdf0"/></radialGradient></defs>';
const REGALO = {
  varita: '<path d="M44 52L20 92" stroke="#c98a5a" stroke-width="7"/><g transform="translate(56 36)" stroke="#a8667f" stroke-width="2.5" fill="#ffd7e6">' + [0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="M0 0Q-15 -14 0 -32Q15 -14 0 0Z"/>`).join('') + '<circle r="7" fill="#ffd45e"/></g>',
  zapatos: '<path d="M12 60Q14 44 26 48Q36 60 58 58Q84 60 86 76Q86 84 74 84H20Q10 80 12 60Z" fill="#f2b93a" stroke="#8a5a14" stroke-width="3"/><path d="M24 50Q36 34 50 57" fill="none" stroke="#8a5a14" stroke-width="5"/><path d="M70 50l4 9 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1Z" fill="#fff3c0" stroke="#8a5a14" stroke-width="2"/>',
  cinta: ARCO6.map((c, i) => `<path d="M22 ${66 + i * 3.6}C30 ${26 + i * 4.4} 48 ${22 + i * 4.4} 52 ${44 + i * 4}S74 ${62 + i * 3.2} 92 ${12 + i * 4.4}" fill="none" stroke="${rgb(c)}" stroke-width="4.800"/>`).join('') + '<path d="M30 70L6 96L16 62Q24 60 30 70Z" fill="#fff6e0" stroke="#b08a4a" stroke-width="3"/><path d="M14 72L25 77M11 82L18 86" stroke="#d8b26a" stroke-width="2.500"/>',
  polvera: NACAR + CONCHA(48, 'na') + '<circle cx="50" cy="86" r="5" fill="#f4cf6a" stroke="#8a6a24" stroke-width="2"/>',
  'polvera-a': NACAR + `<g transform="translate(0 -14) scale(1 .92)">${CONCHA(36, 'na')}</g><circle cx="50" cy="32" r="22" fill="url(#es)" stroke="#f4cf6a" stroke-width="4"/><path d="M38 28L48 18M40 38L58 20" stroke="#fff" stroke-width="3.500"/><ellipse cx="50" cy="78" rx="42" ry="15" fill="url(#na)" stroke="#5a6f9c" stroke-width="3"/><ellipse cx="50" cy="75" rx="30" ry="9" fill="#ffd9ea" stroke="#c98aa8" stroke-width="2"/><path d="M36 72Q34 58 50 58Q66 58 64 72Q50 80 36 72Z" fill="#fff" stroke="#c9b3c4" stroke-width="2"/><circle cx="50" cy="57" r="4" fill="#f4cf6a" stroke="#8a6a24" stroke-width="1.500"/>`,
};
const svgRegalo = (id) => `<svg viewBox="0 0 100 100" stroke-linecap="round" stroke-linejoin="round">${REGALO[id].replace(/"(na|es)"|#(na|es)\)/g, (m) => m.replace(/na|es/, (q) => `${q}-${id}`))}</svg>`;
const dibujoRegalo = (id) => (DATOS.poder?.[id] ? `<img alt="" src="${DATOS.poder[id]}">` : svgRegalo(id)), urlRegalo = (id) => DATOS.poder?.[id] || `data:image/svg+xml,${encodeURIComponent(svgRegalo(id).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" '))}`;
/** Lo deja listo para pintarlo dentro de la escena, como una textura más (`regalo-<id>`). */
const texRegalo = async (...ids) => { for (const id of ids) if (!T[`regalo-${id}`]) { const i = new Image(); i.src = urlRegalo(id); await i.decode(); textura(`regalo-${id}`, i); } };

document.head.insertAdjacentHTML('beforeend', `<style>#cinto{position:fixed;left:16px;top:90px;display:flex;flex-direction:column;gap:8px}#cinto button{width:68px;height:68px;border-radius:50%;border:3px solid #ffffffa0;background:#3b2d5eb8;padding:0;display:grid;place-items:center;touch-action:none}#cinto button:active{scale:.92}#cinto img,#cinto svg{width:46px;height:46px;object-fit:contain}
#sale:not([hidden])~#cinto,body:has(#sale:not([hidden])) #cinto{display:none}
#gesto{position:fixed;inset:0;z-index:5;touch-action:none;background:radial-gradient(#1a124000,#1a1240a8);animation:gesto-sale .25s ease-out}#gesto svg{width:100%;height:100%}#gesto.ya{pointer-events:none;opacity:0;scale:1.12;transition:opacity .5s ease-in,scale .5s}@keyframes gesto-sale{from{opacity:0}}
#regalo{position:fixed;left:50%;top:40%;width:min(34vw,34vh);aspect-ratio:1;translate:-50% -50%;z-index:5;pointer-events:none;animation:regalo-sale .7s cubic-bezier(.3,1.6,.5,1)}#regalo img,#regalo svg{position:absolute;inset:10%;width:80%;height:80%;object-fit:contain}#regalo::before{content:"";position:absolute;inset:-45%;border-radius:50%;background:radial-gradient(#fff6cfd8,#ffe08a70 38%,#ffe08a00 68%)}
@keyframes regalo-sale{from{scale:0;translate:-50% 20%}}@media (prefers-reduced-motion:reduce){#gesto,#regalo{animation:none}#gesto.ya{transition:none}}</style>`);
$('mandos').insertAdjacentHTML('beforeend', '<div id="cinto"></div>');
// --- El cinturón
let suyos = [];
const cinto = (l) => { suyos = [...l]; $('cinto').innerHTML = ''; for (const id of suyos) { const b = document.createElement('button'); b.dataset.poder = id; b.setAttribute('aria-label', PODER[id].nombre); b.innerHTML = dibujoRegalo(id); b.addEventListener('pointerdown', (e) => { e.preventDefault(); abreAudio(); b.animate?.([{ rotate: '0deg' }, { rotate: '-10deg' }, { rotate: '10deg' }, { rotate: '0deg' }], 350); suena('brillo', 0.6); quieta = 0; if (!hablando) di(`${PODER[id].voz}4`); }); $('cinto').append(b); } };
const gana = (id) => { if (!suyos.includes(id)) cinto([...suyos, id]); $('cinto').querySelector(`[data-poder="${id}"]`)?.animate?.([{ scale: 0 }, { scale: 1.4 }, { scale: 1 }], 700); };

// --- El dibujo que se repasa con el dedo
const NG = 48; let enGesto = null;
/** Sale la forma del poder y espera a que la repase. `voz`: qué se dice (se repite si se queda parada); `tope`: a los cuántos segundos se hace solo; `corta()`: hay que acabar ya. Devuelve si hay que hacer lo que toca (false = se ha salido de la escena). */
function gesto(id, v, { voz = null, tope = 26, corta = () => false, fuera = () => false } = {}) {
  enGesto?.(false); const P = PODER[id], caja = document.createElement('div'), hecho = new Uint8Array(NG + 1), NOTAS = [72, 74, 76, 79, 81, 84]; let pts = [], pos = null, total = 0, nota = 0, t = 0, tq = 9, u = 0, ult = performance.now(), solo = 0, acaba = null, cuadroG = 0, r = 0;
  caja.id = 'gesto'; caja.innerHTML = `<svg stroke-linecap="round" stroke-linejoin="round" fill="none"><path class="via" stroke="#fff" stroke-opacity=".34" stroke-width="66"/><path class="via" stroke="#fff" stroke-opacity=".85" stroke-width="5" stroke-dasharray="1 22"/><g class="dado"></g><image width="110" height="110"/><circle class="pulso" r="40" fill="#fff" fill-opacity=".5"/><circle class="bola" r="27" fill="${P.color}" stroke="#fff" stroke-width="6"/><g class="mano"><path d="M-7 8V-24a8 8 0 0 1 16 0V4l22 6q9 4 7 14l-5 24q-2 10-12 10H4Q-3 58-7 52L-22 30q-4-8 4-12 6-3 11 6Z" fill="#ffe0c2" stroke="#6b4630" stroke-width="4"/></g></svg>`;
  const $$ = (q) => caja.querySelector(q), mide = () => { // en su sitio: el círculo, alrededor de ella; lo demás, en el centro
    let x = W / 2, y = HH * 0.47, a = min(W * 0.3, 340), b = min(HH * 0.27, 240); if (id === 'varita') { r = lim(min(W, HH) * 0.27, 110, 215); a = b = r; const q = dondeElla(); x = lim(q[0], r + 110, W - r - 60); y = lim(q[1], r + 60, HH - r - 60); }
    pts = Array.from({ length: NG + 1 }, (_, i) => { const [p, q] = P.en(i / NG); return [x + p * a, y + q * b]; }); for (const w of caja.querySelectorAll('.via')) w.setAttribute('d', `M${pts.map((p) => p.map((q) => q.toFixed(1)).join(' ')).join('L')}`); const im = $$('image'); if (P.icono) { im.setAttribute('href', urlRegalo(id === 'polvera' ? 'polvera-a' : id)); im.setAttribute('x', lim(x + P.icono[0] * a - 55, 4, W - 114)); im.setAttribute('y', lim(y + P.icono[1] * b - 55, 4, HH - 114)); } else im.remove(); pinta1(); };
  /** Lo ya repasado, con el color del poder: la Cinta deja sus seis colores. */
  const pinta1 = () => { const T0 = []; for (let i = 0; i <= NG; i++) if (hecho[i]) { if (i && hecho[i - 1]) T0.at(-1).push(i); else T0.push([i]); } const tira = (d) => T0.map((l) => `M${l.map((i) => { const p = pts[max(0, i - 1)], q = pts[min(NG, i + 1)], h = hypot(q[0] - p[0], q[1] - p[1]) || 1; return `${(pts[i][0] - (q[1] - p[1]) / h * d).toFixed(1)} ${(pts[i][1] + (q[0] - p[0]) / h * d).toFixed(1)}`; }).join('L')}${l.length < 2 ? 'h.1' : ''}`).join('');
    $$('.dado').innerHTML = id === 'cinta' ? ARCO6.map((c, i) => `<path d="${tira((i - 2.5) * -9)}" stroke="${rgb(c)}" stroke-width="10.500"/>`).join('') : `<path d="${tira(0)}" stroke="${P.color}" stroke-opacity=".5" stroke-width="58"/><path d="${tira(0)}" stroke="${P.color}" stroke-width="36"/><path d="${tira(0)}" stroke="#fff" stroke-width="13"/>`; };
  const da = (i) => { if (hecho[i]) return; hecho[i] = 1; total++; while (nota < 6 && total / NG > (nota + 0.5) / 6) cajita(NOTAS[nota++], 0, 0.8); }, junto = (x, y) => { const R = 62; for (let i = 0; i <= NG; i++) if (!hecho[i] && hypot(pts[i][0] - x, pts[i][1] - y) < R) da(i); };
  const toca = (e) => { e.preventDefault(); if (acaba) return; tq = 0; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const x = q.clientX, y = q.clientY, [a, b] = pos || [x, y], n = max(1, Math.ceil(hypot(x - a, y - b) / 24)); for (let i = 1; i <= n; i++) junto(mez(a, x, i / n), mez(b, y, i / n)); pos = [x, y]; } pinta1(); };
  caja.addEventListener('pointerdown', (e) => { abreAudio(); caja.setPointerCapture?.(e.pointerId); pos = null; toca(e); }); caja.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') toca(e); }); for (const n of ['pointerup', 'pointercancel']) caja.addEventListener(n, () => { pos = null; });
  dedo = null; document.body.append(caja); mide(); addEventListener('resize', mide); suena('brillo', 0.6); if (voz) di(voz); const antes = lento; if (s.fase === 'huye' || s.fase === 'paseo') lento = 0.22; let dicho = 0;
  return new Promise((ok) => {
    const fin = (q) => { if (acaba === 'fin') return; acaba = 'fin'; cancelAnimationFrame(cuadroG); removeEventListener('resize', mide); lento = antes; enGesto = null; if (q) { caja.classList.add('ya'); setTimeout(() => caja.remove(), 520); } else caja.remove(); ok(q); }; enGesto = fin;
    const paso = (a) => {
      const dt = lim((a - ult) / 1000, 0, 0.1) * PRISA; ult = a; t += dt; tq += dt; quieta = 0; if (!sigue(v) || fuera()) return fin(false);
      if (total >= NG * 0.86) { for (let i = 0; i <= NG; i++) hecho[i] = 1; pinta1(); son.arpa(); return fin(true); }
      if (t > tope || corta()) { solo += dt * NG / 0.7; for (let i = 0; i < min(NG + 1, solo); i++) da(i); pinta1(); } // si no lo hace, se hace solo
      const guia = tq > 1.1 && !solo; for (const q of ['.bola', '.mano', '.pulso']) $$(q).style.opacity = guia ? 1 : 0; // la bolita enseña el camino hasta que ella toca, y vuelve si se para
      if (guia) { u = (u + dt / 2.6) % 1.25; const [x, y] = pts[Math.round(min(1, u) * NG)], g = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; $$('.bola').style.transform = g; $$('.mano').style.transform = `${g} translate(-2px,26px)`; $$('.pulso').style.transform = `${g} scale(${(1 + 0.25 * sin(t * 6)).toFixed(3)})`; } else u = 0;
      if (voz && t > 11 * (dicho + 1) && !hablando && tq > 3) { dicho++; di(voz); } cuadroG = requestAnimationFrame(paso);
    }; cuadroG = requestAnimationFrame(paso);
  });
}
/** La ceremonia de un regalo, igual para todos. `hace`: lo que pasa de verdad en la escena en cuanto lo dibuja. Se puede saltar con ⏭ si se está en una película. */
async function leccion(id, v, hace, dibujo = id) {
  const b = $('pasa'), era = b.onclick; let fuera = false; if (era) b.onclick = () => { fuera = true; era(); }; const sigo = () => sigue(v) && !fuera, q = PODER[id].voz, c = document.createElement('div'); c.id = 'regalo'; c.innerHTML = dibujoRegalo(dibujo); document.body.append(c); son.arpa(); suena('brillo', 0.9, 1, 0.25);
  try { mision = null; await di(`${q}1`); await c.animate?.([{ scale: 1, opacity: 1 }, { scale: 0.2, opacity: 0 }], QUIETO ? 1 : 300).finished.catch(() => {}); c.remove(); if (!sigo()) return; if (!await gesto(id, v, { voz: `${q}2`, fuera: () => fuera })) return; await hace?.(); if (!sigo()) return; await di(`${q}3`); } finally { c.remove(); if (era && b.onclick) b.onclick = era; if (sigue(v)) gana(id); }
}

// --- La Varita: con la flor abierta del todo, se toca y se hace el círculo
let circulos = 0;
async function pideDestello() { if (enGesto || (s.fase !== 'paseo' && s.fase !== 'huye')) return; if (bolsa.carga < LLENA) { destello(); return; } if (await gesto('varita', vivo, { voz: circulos++ < 2 ? 'pv2' : null, tope: s.fase === 'huye' ? 4 : 16 })) destello(); }
$('destello').addEventListener('pointerdown', (e) => { e.preventDefault(); abreAudio(); pideDestello(); });

// --- La Cinta, dentro de una lámina: un arco de `a` a `b` que se desenrolla (`k` de 0 a 1), con `alto` de flecha y ondeando
function cintaL([x0, y0], [x1, y1], alto, k, g = 4.5, al = 1) {
  if (k < 0.01) return; const n = 26, { A } = s, en = (u) => [mez(x0, x1, u) + 0, mez(y0, y1, u) - 4 * alto * u * (1 - u) + 3 * sin(A * 2.6 + u * 9) * sin(u * PI)]; for (let i = 0; i < n * k; i++) { const u = i / n, w = min(k, (i + 1) / n), [a, b] = en(u), [c, d] = en(w), h = hypot(c - a, d - b) || 1, nx = (d - b) / h, ny = -(c - a) / h; ARCO6.forEach((t, j) => { const o = (2.5 - j) * g; trozo(T.lisa ? 'lisa' : 'punto', (a + c) / 2 + nx * o, (b + d) / 2 + ny * o, g * 1.12, { w: h * 1.12, py: 0.5, rot: -Math.atan2(d - b, c - a), tin: t, emis: 0.9, al }); }); } }
