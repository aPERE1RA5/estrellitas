// El castillo (7B), lo común a sus partes: ella, Remiendos, el muñeco de trapo, elegir tocando, el rayo y las escaleras que giran. Va detrás de nubes-motor.js.
const PLANA = { largo: 999, marco: (u) => ({ p: [0, 0, u], F: [0, 0, 1], R: [1, 0, 0], N: [0, 1, 0], g: 0, c: 0 }), en: (u, x = 0, y = 0) => [x, y, u] };
Object.assign(PROP, { balcon: 1, atras: 1, senala: 1 });
let COMPA = null; try { COMPA = localStorage.getItem('reino-prueba-companero'); } catch { /* sin memoria */ } // el animal de estrellas que ha elegido para acompañarla
const ANIM = { conejo: ['cn-mira', 0.75], gato: ['ge-mira', 0.74], zorro: ['z-mira', 0.8], ballena: ['ba-ojo', 0.66], caballito: ['caballito', 0.82], fenix: ['fe-pie', 0.8] }, FLOTA = { ballena: 1, caballito: 1 };
/** El caballito de mar de estrellas del Mar Profundo (allí sale en 3D, mar-jefe.js): el mismo dibujo, con sus mismas estrellas. */
async function hazCaballito() {
  if (T.caballito) return; const P = [[0.60, 0.50], [0.36, 0.62], [0.16, 0.74], [-0.14, 0.76], [-0.24, 0.50], [-0.34, 0.24], [-0.38, -0.04], [-0.30, -0.30], [-0.16, -0.52], [0.02, -0.70], [0.22, -0.82], [0.40, -0.76], [0.42, -0.60], [0.28, -0.55]], q = ([x, y]) => [(x + 0.75) * 150 + 6, (1.05 - y) * 150 + 6], g = [9, 10, 27, 30, 27, 36, 41, 33, 24, 17, 13, 10, 8, 6]; let c = '', d = '';
  for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 8; k++) { const u = k / 8, [a, b] = q(P[i]), [e, f] = q(P[i + 1]), r = mez(g[i], g[i + 1], u), x = mez(a, e, u), y = mez(b, f, u); c += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r + 2.5).toFixed(1)}"/>`; d += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"/>`; }
  const aleta = 'M74 124Q30 104 12 130Q20 146 10 164Q40 184 74 170Z', cresta = 'M88 30L98 6L110 24L126 4L130 28Z', panza = [0.5, 1, 1.6, 2.2, 2.8, 3.4].map((k) => { const y = 128 + k * 24; return `<path d="M${70 + k * 5} ${y}Q${88 + k * 5} ${y + 8} ${106 + k * 4} ${y - 2}" stroke="#cfe4ff" stroke-opacity=".7" stroke-width="3" fill="none" stroke-linecap="round"/>`; }).join('');
  const luz = P.map(q).map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 4 : 5.500}" fill="#fff"/><circle cx="${x}" cy="${y}" r="10" fill="#fff" fill-opacity=".25"/>`).join('');
  await deSvg('caballito', 225, 300, `<path d="${aleta}${cresta}" fill="#9fd0ff" stroke="#4b5aa8" stroke-width="3" stroke-linejoin="round"/><g fill="#4b5aa8">${c}</g><g fill="#8fa6f0">${d}</g><path d="M70 96Q30 190 78 268" stroke="#c9d8ff" stroke-opacity=".55" stroke-width="16" fill="none" stroke-linecap="round"/>${panza}${luz}<circle cx="128" cy="62" r="11" fill="#fff"/><circle cx="131" cy="63" r="7" fill="#1c2250"/><circle cx="134" cy="60" r="2.600" fill="#fff"/>`);
}
/** El animal elegido, a su lado en las láminas: por fuera, para no tapar a nadie; la sigue un poco tarde. Los que nadan, flotan. */
const AL_LADO = { f: null, A: 0, x: 0, y: 0, l: 1, t: -9 };
function pintaCompa(e) {
  const [n, k] = ANIM[COMPA] || []; if (!n || !T[n] || e.al < 0.5 || s.sinCompa) return; const { A } = s, q = AL_LADO, media = W / 2 / enc[4], h = e.h * 0.56 * k, hueco = e.h * 0.36 + h * 0.34; let l = e.lado ?? (e.x < 500 ? -1 : 1); if (!e.lado && abs(e.x + l * (hueco + h * 0.45) - enc[0]) > media) l = -l;
  const tx = e.x + l * hueco, ty = (e.aire ? q.y : e.y) - 3, d = A - q.A; if (q.f !== s.cine || d < 0 || d > 0.6) Object.assign(q, { f: s.cine, x: tx, y: ty }); else { q.x = mez(q.x, tx, 1 - exp(-d * 4.5)); q.y = mez(q.y, ty, 1 - exp(-d * 5)); } q.A = A;
  const va = abs(tx - q.x) > 8, bote = FLOTA[COMPA] ? h * (0.32 + 0.1 * sin(A * 1.9)) : va ? abs(sin(A * 9)) * h * 0.16 : 0, mimo = A - q.t < 1 ? abs(sin((A - q.t) * 7)) * h * 0.35 : 0; if (va) q.m = tx > q.x ? 1 : -1; else q.m = l < 0 ? 1 : -1;
  sombraL(q.x, q.y - 2, h * 0.34, 0.45); luzL(q.x, q.y - h * 0.5 - bote, h * 0.85, [0.55, 0.65, 1], 0.26); trozo(n, q.x, q.y - bote - mimo, h * respira(1, 2), { esp: q.m * (n === 'caballito' ? 1 : -1), rot: 0.03 * sin(A * 2), emis: 0.5 }); if (random() < 0.03) chispasL(q.x, q.y - h * 0.6, 1, [0.7, 0.8, 1], { g: -20, v: 0.3, tam: 7 });
}
/** Lo mismo en los sitios en 3D: va junto a ella, medio paso por detrás. `l`, la lista de dibujos. */
const A3 = { x: 0, A: 0, l: 1 };
function compa3(l, { y = 0, alto = 0.95, atras = 0.3, tiembla = 0, ancho = 1.6, x = s.x, z = s.z } = {}) {
  const [n, k] = ANIM[COMPA] || []; if (!n || !T[n]) return; const { A } = s, d = A - A3.A, h = alto * k; if (x > ancho * 0.35) A3.l = -1; else if (x < -ancho * 0.35) A3.l = 1; const tx = x + A3.l * 0.82; A3.x = d < 0 || d > 0.6 ? tx : mez(A3.x, tx, 1 - exp(-d * 5)); A3.A = A;
  const q = [A3.x + (tiembla ? 0.02 * sin(A * 34) : 0), y + (FLOTA[COMPA] ? 0.35 + 0.08 * sin(A * 2) : s.vel > 0.5 ? abs(sin(s.paso)) * 0.14 : 0), z - atras]; l.push({ p: q, f: () => { pintaM('sombra', [q[0], y + 0.02, q[2]], 0.7, { w: 0.7, py: 0.5, plano: { R: [1, 0, 0], F: [0, 0, 1] }, al: 0.6 }); luce(mas(q, [0, h * 0.5, 0.05]), h * 0.9, [0.55, 0.65, 1], 0.3); pintaM(n, q, h, { emis: 0.7, esp: A3.l * (n === 'caballito' ? -1 : 1), rot: 0.04 * sin(A * 2) }); } });
}
/** A qué altura mira la cámara en una lámina que se juega, y dónde pisan: en horizontal se ven 525 de las 667 unidades de alto. */
const YC = () => (vertical() ? 333 : 372), PISO = () => (vertical() ? 642 : 622);
/** Para andar sola si no toca: un dedo de mentira, que se quita en cuanto toca de verdad. */
const dedoSolo = (x = W / 2) => { if (!dedo) { dedo = { id: -7, y: 0, t: 0, falso: 1 }; } if (dedo.falso) s.quiso = lim((x - W / 2) / 100, -2, 2); }; lienzo.addEventListener('pointerdown', () => { if (dedo?.falso) dedo = null; }, true);
// --- Quien sale en las láminas: { x, y (los pies), h (lo que mide de pie), modo, va, esp, rot }
const hazElla = (x, y, h, modo = 'mira') => ({ x, y, h, modo, va: 0, esp: 1, rot: 0, al: 1, aire: 0 });
function pintaElla(e) {
  if (COMPA) pintaCompa(e);
  if (e.al < 0.01) return; const { A } = s; if (e.va === 1) return ellaAnda(e.x, e.y, e.h, e.esp, e.x + e.y * 0.6);
  if (e.modo === 'atras') { const q = e.va === 2 ? sin(A * 8.5) : 0; sombraL(e.x, e.y - 2, e.h * 0.26, 0.55); trozo('ella-atras', e.x, e.y - abs(q) * e.h * 0.03, e.h * 0.98, { rot: 0.03 * q, esp: q < 0 ? -1 : 1, al: e.al }); return; }
  if (e.aire) { trozo(`ella-${e.modo}`, e.x, e.y, e.h * (PROP[e.modo] ?? 1), { rot: e.rot, al: e.al, esp: e.esp }); return; }
  ellaL(e.modo, e.x, e.y, e.h * respira(0.7), { rot: e.rot, al: e.al, esp: e.modo === 'senala' ? -e.esp : e.esp });
}
/** Anda hasta (x, y). De lado o, si va hacia el fondo, de espaldas (`fondo`). */
const andaA = async (e, x, y, vel = 190, h = e.h, fondo = false) => { const t = hypot(x - e.x, (y - e.y) * 2) / vel, m = e.modo; if (fondo) e.modo = 'atras'; else e.esp = x >= e.x ? 1 : -1; e.va = fondo ? 2 : 1; await lleva3(e, { x, y, h }, t, true); e.va = 0; if (!fondo) e.esp = 1; else e.modo = m; };
const hazRem = (x, y, h, cara = 3) => ({ x, y, h, cara, rot: 0, al: 1, habla: 0, suelo: 1 });
/** Remiendos: al hablar se estira y encoge, y va dando saltitos si se mueve. */
function pintaRem(r) { if (r.al < 0.01) return; const { A } = s, q = r.habla ? sin(A * 15) * 0.045 : 0.015 * sin(A * 2.2), b = r.va ? abs(sin(A * 8)) * r.h * 0.22 : 0; if (r.suelo) sombraL(r.x, r.y - 2, r.h * 0.42, 0.5); trozo(`rem-${r.cara}`, r.x, r.y - b, r.h * (1 + q), { w: r.h * (T[`rem-${r.cara}`]?.a ?? 1) * (1 - q), rot: r.rot + (r.va ? 0.1 * sin(A * 8) : 0), al: r.al }); }
const habla = async (o, f, n, cara) => { if (cara) o.cara = cara; o.habla = 1; await f(n); o.habla = 0; };
/** El muñeco de trapo vestido de bruja. `n`: 1 quieto, 2 brazo arriba, 3 señala, 4 agachado, 5 torcido, 6 caído. */
const pintaMu = (m) => { if (m.al < 0.01) return; const h = m.n === 6 ? m.h * 0.47 : m.h; sombraL(m.x, m.y - 2, m.h * 0.3, 0.5); trozo(`mu-${m.n}`, m.x, m.y, h * respira(0.8), { esp: m.esp ?? -1, al: m.al ?? 1, rot: 0.03 * sin(s.A * 1.6) * (m.n === 6 ? 0 : 1) }); };
/** Un rayo de luz de `a` a `b`, desde `k0` hasta `k` (de 0 a 1). */
function rayoL([x0, y0], [x1, y1], k, c = [0.62, 0.25, 1], g = 17, k0 = 0) { const n = 34, { A } = s, L = hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L; for (let i = floor(n * k0); i < n * k; i++) { const u = i / n, o = (sin(u * 21 - A * 26) * 5 + sin(u * 47 + A * 31) * 3) * sin(u * PI), x = mez(x0, x1, u) + nx * o, y = mez(y0, y1, u) + ny * o; luzL(x, y, g * 1.7, c, 0.34); luzL(x, y, g * 0.6, [1, 0.85, 1], 0.5); } if (k > 0.02) luzL(mez(x0, x1, k), mez(y0, y1, k), g * 3.4, c, 0.8); }
/** Espera a que toque la buena. `l()`: lo que se puede tocar ahora, [{ x, y, r }]; `es(o)`: si es esa. Tras dos fallos, o si tarda, `s.brilla` dice que la buena brille; y si no toca, se hace solo. Devuelve los fallos. */
async function elige(v, l, es, { acierta, falla, tope = 30 } = {}) {
  let ya = null, fallos = 0; const t0 = s.A; s.fase = 'juego'; const buena = () => l().find(es), da = (o) => { if (ya) return; quieta = 0; if (es(o)) ya = o; else { fallos++; suena('toc', 0.7, 0.8); falla?.(o, fallos); } };
  s.brilla = () => !ya && (fallos > 1 || s.A - t0 > 13 + fallos * 3); s.toques = () => (ya ? [] : l().map((o) => [[o.x, o.y], o.r, () => da(o)])); s.sol = () => { const o = !ya && buena(); return o ? { a: aPx(o.x, o.y) } : null; };
  await hasta(() => ya || s.A - t0 > tope + fallos * 4, v); const solo = !ya; ya ??= buena(); s.toques = s.sol = s.brilla = null; quieta = 0; if (!sigue(v)) return fallos; await acierta?.(ya, solo); return solo ? max(1, fallos) : fallos;
}
const brillaL = (x, y, r, c = [1, 0.85, 0.4]) => { if (s.brilla?.()) luzL(x, y, r * (1.25 + 0.2 * sin(s.A * 6)), c, 0.6); };
// --- Letras y números en pergamino, y las cosas que se dibujan aquí
const PERG = '<path d="M14 10Q50 4 86 10Q96 50 88 90Q50 97 12 90Q4 50 14 10Z" fill="#fff3d6" stroke="#6b4a2a" stroke-width="4"/>', texto = (t, k = 1) => `<text x="50" y="${t.length > 1 ? 70 : 74}" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="${t.length > 1 ? 56 : 68 * k}" text-anchor="middle" fill="#3b2560">${t}</text>`;
const hazLetras = async (l) => { for (const c of new Set(l)) if (!T[`le-${c}`]) await deSvg(`le-${c}`, 100, 100, PERG + texto(String(c))); };
const hazNums = async (n) => { for (let i = 0; i <= n; i++) if (!T[`nu-${i}`]) await deSvg(`nu-${i}`, 100, 100, `<text x="50" y="74" font-family="Nunito,system-ui,sans-serif" font-weight="900" font-size="${i > 9 ? 64 : 76}" text-anchor="middle" fill="#4a2a78" stroke="#fff6da" stroke-width="9" paint-order="stroke" stroke-linejoin="round">${i}</text>`); };

// --- 🌀 Las escaleras que giran: un pozo de piedra con puertas. Sale por una, la plataforma da media vuelta y el tramo de escalones queda delante de la siguiente
async function escaleras(v, de, a, voz) {
  s.cine = null; s.acto = 'escaleras'; RUT = PLANA; alSuelo = () => 0; PIE = [0, 1, 0]; const R_ = 7.2, N = 9, ang = { g: de }, el = { r: 5.6, mira: 1, va: 0, al: 1 }, pu = { de: 1, a: 0 }; const w = [], t = [], m2 = [], t2 = [];
  for (let i = 0; i < N; i++) { const r = 1.75 + i * 0.46, y = 0.16 * (i + 1); caja(w, t, [0, y - 0.14, r + 0.23], [1.0, 0.14, 0.25], undefined, 0.35); } // el tramo sube hacia +z y gira entero
  for (const l of [-1, 1]) { const o = nor([0, 0.16, 0.46]); caja(m2, t2, [l * 1.04, 1.48, 3.85], [0.05, 0.05, 2.35], [[1, 0, 0], cru(o, [1, 0, 0]), o], 1); for (let i = 0; i < 6; i++) caja(m2, t2, [l * 1.04, 0.16 * (i * 1.8 + 1) + 0.32, 1.95 + i * 0.83], [0.045, 0.42, 0.045], undefined, 1); }
  const disco = rejilla(3, 30, (i, j) => { const r = i < 3 ? i * 0.95 : 1.9, g = -j / 30 * 2 * PI, y = i < 3 ? 0.02 : -0.5; return [sin(g) * r, y, cos(g) * r, sin(g) * r * 0.36 + 0.5, cos(g) * r * 0.36 + y, 0]; }), col = rejilla(6, 20, (i, j) => { const g = -j / 20 * 2 * PI, r = 1.3, y = -0.3 - i * 2; return [sin(g) * r, y, cos(g) * r, j / 5, y * 0.25, min(1, 0.2 + i * 0.16)]; });
  const pozo = rejilla(8, 40, (i, j) => { const g = j / 40 * 2 * PI, y = -8 + i * 2.6; return [sin(g) * R_, y, cos(g) * R_, j / 40 * 9, -y / 5, max(0, (-y - 1) / 9) + max(0, (y - 8) / 12)]; }); const tra = mallaDe(w, t), bar = mallaDe(m2, t2); s.mallas = [disco, col, pozo, tra, bar];
  const giro = (g) => [cos(g), 0, -sin(g), 0, 1, 0, sin(g), 0, cos(g)], sitio = (g, r, y) => [sin(g) * r, y, cos(g) * r], altoR = (r) => (r < 1.75 ? 0 : 0.16 * (floor((r - 1.75) / 0.46) + 1));
  const PU = [-1.05, -0.35, 0.35, 1.05]; MUNDO = { fondo: 'cielo-n', hor: 0.5, niebla: 0.02, claro: 0.9, amb: [0.52, 0.5, 0.68], aba: [0.3, 0.27, 0.4], agua: false,
    duros() { solido(pozo, 't-piedra', { k: [1, 0, 0.05, 0.02], tin: [0.62, 0.6, 0.8] }); solido(col, 't-piedra', { k: [1, 0, 0, 0.02] }); const M_ = giro(ang.g); solido(disco, 't-piedra', { k: [0.9, 0.05, 0.03, 0.02], M: M_ }); solido(tra, 'baldosa', { k: [1, 0.05, 0.03, 0.01], M: M_, tin: [0.95, 0.9, 0.9] }); solido(bar, 'teca', { k: [0.5, 0.1, 0.03, 0.01], M: M_ }); },
    dibujos() { const l = [], { A } = s; for (const g of PU) { const p = sitio(g, R_ - 0.55, altoR(5.8)), ab = g === de ? pu.de : g === a ? pu.a : 0; l.push({ p, f: () => { if (ab > 0.5) { luce(mas(p, [0, 1.2, 0]), 2.2, [1, 0.8, 0.45], 0.55); pintaM('puerta-a', p, 2.75, { emis: 0.4, px: 0.36 }); } else pintaM('puerta-c', p, 2.75, { emis: 0.25 }); pintaM('punto', mas(p, [0, -0.1, -0.1]), 0.5, { w: 2.4, py: 0.5, al: 0.5, tin: [0.1, 0.08, 0.12] }); } }); }
      for (const [x, y, z, n] of [[-2.7, 4.6, 4.2, 1], [2.6, 5.2, 4.4, 6], [0.2, 5.9, 5, 4]]) l.push({ p: [x, y, z], f: () => { pintaM(`lam-${n}`, [x, y, z], 1.1, { emis: 1, rot: 0.05 * sin(A + x) }); luce([x, y + 0.5, z], 2.4, [1, 0.72, 0.35], 0.5); } });
      const q = sitio(ang.g, el.r, altoR(el.r) + 0.02); l.push({ p: q, f: () => { const k = el.va ? abs(sin(A * 9)) * 0.05 : 0; pintaM('sombra', mas(q, [0, 0.02, 0]), 1, { w: 1, py: 0.5, plano: { R: [1, 0, 0], F: [0, 0, 1] }, al: 0.8 }); if (el.mira > 0) pintaM('ella-atras', mas(q, [0, k, 0]), 1.55, { emis: 0.45, esp: el.va && sin(A * 9) < 0 ? -1 : 1 }); else pintaM(el.va ? `ella-lado${1 + floor(A * 9) % 6}` : 'ella-sorpresa', mas(q, [0, k, 0]), 1.55, { emis: 0.45, esp: -sign(sin(ang.g)) || 1 }); } });
      if (COMPA) compa3(l, { x: q[0], y: q[1], z: q[2], atras: 0.1, ancho: 0.01 }); const r = mas(q, [0.85 * cos(ang.g), 0.2 + abs(sin(A * 4)) * 0.25, -0.3]); l.push({ p: r, f: () => pintaM(`rem-${s.remG ?? 3}`, r, 0.8, { emis: 0.45, rot: 0.08 * sin(A * 3) }) }); return l; } };
  LUZ[0].p = [0, 5, 2]; LUZ[0].k = 0.05; LUZ[0].c = [1.1, 0.8, 0.5]; s.camF = [[0, 3.6, -6.1], [0, 1.0, 3.2]]; if (HH > W) s.camF = [[0, 4.6, -6.6], [0, 0.9, 2.6]]; s.camK = 2; s.corte = true; $('velo').className = '';
  await pelicula(v, async (e) => { await e.espera(0.3); el.mira = -1; el.va = 1; await lleva3(el, { r: 0.2 }, 1.9, true); el.va = 0; pu.de = 0; suena('portazo', 0.5); await e.espera(0.3); s.tiembla = s.A; suena('retumba', 0.9); s.remG = 6; if (voz) dice(e, voz); suena('rodar', 0.8, 0.7, 0.2); await lleva3(ang, { g: a }, 2.6); s.tiembla = s.A; suena('golpe', 0.7); s.remG = 3; await e.espera(0.3); pu.a = 1; suena('chirrido', 0.6); el.mira = 1; el.va = 1; await lleva3(el, { r: 5.9 }, 2.1, true); el.va = 0; await e.espera(0.1); });
  await tapa(); s.mallas.forEach(sueltaMalla); s.mallas = []; MUNDO = null; s.camF = null; for (const q of LUZ) q.c = [0, 0, 0];
}
/** Pasa a la parte siguiente por las escaleras, con sus dibujos. */
const ESCALERAS = /^(t-muro|t-suelo|t-piedra|baldosa|teca|puerta-|lam-[146]$|cielo-n|rem-|ella-(atras|sorpresa))/;
/** La grieta del suelo, con el cielo debajo. */
const hazGrieta = async () => { if (!T.grieta) await deSvg('grieta', 300, 120, '<path d="M4 60L40 34L74 52L108 16L150 40L190 10L222 46L262 30L296 62L258 84L226 78L192 110L148 84L112 104L80 82L38 92Z" fill="#0d1233" stroke="#2a2018" stroke-width="7" stroke-linejoin="round"/><path d="M40 50L74 66L108 34L150 56L190 30L222 60L262 46" fill="none" stroke="#5a6ab8" stroke-opacity=".6" stroke-width="5"/>'); };
