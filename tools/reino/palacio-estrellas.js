// Las estrellas en el Palacio: su constelación (el gato del sillón) y a qué alcanza el destello. Lo común, en cielo.js. Va detrás de palacio-cuarto.js.
const COSTE = 14; // estrellas para encender cada una de las grandes
// La constelación del Palacio, el gato del sillón: sus estrellas (medidas en la lámina AD-2, de 1000 de ancho, en el orden en que se encienden) y qué líneas las unen
const GATO = [[114, 61], [156, 86], [199, 86], [242, 61], [246, 147], [223, 184], [130, 184], [108, 147], [108, 262], [120, 310], [177, 318], [234, 310], [247, 262], [268, 277], [267, 218], [284, 181]], GATO_EN = [106.5, 60, 291.5, 322]; // y dónde está el dibujo en la lámina
const LINEAS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [6, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 5], [11, 13], [13, 14], [14, 15]];

/** A lo que alcanza la ola de luz: las velas se encienden, los retratos se ríen, los ojos se van y las estrellas vienen a ella. */
function alcanza(o) {
  if (o.t === 'vela' && !(o.on > 0)) { o.on = s.A; son.llama(); chispas(o.x, 2.1, o.z, 8, { c: [1, 0.75, 0.3] }); } if (o.t === 'retrato') { o.ve = o.rie = s.A; if (o.z - s.z < 14) son.risas(); if (!o.dio) { o.dio = 1; suma(1); } }
  if (o.t === 'ojos' && !o.va) o.va = 0.01; if (o.t === 'estrella' && !o.ya && o.z - s.z < 13) o.iman = s.A; if (o.t === 'armadura') { o.paso = 0; o.anda = false; }
  if (o.t === 'fantasma' && !o.pilla && abs(o.x) < 3.4) { o.pilla = s.A; o.adios = s.A + 2.2; son.risas(); suma(1); }
}
const CON_GATO = new Set(['galeria', 'tunel', 'fantasmas']);

const CIELO = { clave: 'reino-prueba-estrellas', puntos: GATO, lineas: LINEAS, en: GATO_EN, coste: COSTE, fondo: 'cielo', dibujo: 'ge-frente', ojos: 'ge-mira', abajo: ['ge-mira', 104], voz: ['ci4', 'ci5'], saluda: () => son.miau(), alcanza, acompana: () => CON_GATO.has(s.acto), fases: /^(paseo|saluda|susto|cine|velas)$/ };

// --- El gato de estrellas (orden AD, estrellas.py): sentado, andando de espaldas con la cola aparte, cazando y dormido
PINTA.estelar = (o) => {
  const { A } = s, al = 0.94 * o.al, f = s.paso * 1.15, anda = lim(s.vel / 3), bote = o.y + abs(sin(f)) * 0.07 * anda; if (al < 0.02) return; pinta('punto', o.x, 0, o.z, 1.3, { w: 1.5, py: 0.5, plano: true, emis: 1, al: 0.3 * al, tin: [0.55, 0.7, 1] }); pinta('punto', o.x, 0.42 + bote, o.z, 1.7, { py: 0.5, emis: 1, al: 0.26 * al, tin: [0.55, 0.7, 1] });
  if (o.quieto > 12 && A - o.mimo > 4) { pinta('ge-duerme', o.x, 0, o.z, 0.52 + 0.012 * sin(A * 1.8), { w: 0.52 * T['ge-duerme'].a, emis: 0.7, al }); }
  else if (o.quieto > 0.7) { const t = A - o.mimo, k = t < 1 ? abs(sin(t * 9)) * 0.1 * (1 - t) : 0; pinta(t < 2.2 || A % 4.3 > 4.1 ? 'ge-frente' : 'ge-mira', o.x, k, o.z, 0.95 * su(0.7, 0.95, o.quieto) + 0.01, { w: 0.95 * T['ge-frente'].a, emis: 0.7, al, rot: 0.02 * sin(A * 1.6) + k * 0.5 }); }
  else if (o.va) pinta('ge-caza', o.x, bote, o.z, 0.95, { emis: 0.7, al, esp: o.va.x < s.x ? -1 : 1 });
  else { pinta('ge-espalda', o.x, bote, o.z, 0.86, { emis: 0.7, al, rot: 0.045 * sin(f) * anda }); pinta('ge-cola', o.x - 0.13, bote + 0.44, o.z - 0.005, 0.5, { px: 0.92, py: 0.04, esp: -1, emis: 0.7, al, rot: 0.05 + 0.13 * sin(A * 3.2) }); }
  if (random() < 0.12) parte({ x: o.x + (random() - 0.5) * 0.5, y: 0.2 + random() * 0.6, z: o.z - 0.02, vy: 0.2, vida: 0.9, tam: 0.1, c: [0.8, 0.9, 1] }); if (s.fase === 'paseo') tocables.push([o.x, 0.45, o.z, 0.5, () => { if (A - o.mimo < 1) return; o.mimo = A; son.miau(); chispas(o.x, 0.8, o.z, 10, { c: [0.75, 0.88, 1] }); }]);
};

/** Solo el cielo, para probarlo desde la portada. */
async function actoCielo(v) { if (!await monta(v, /^(ella-|cielo)/, { acto: 'cielo', vacio: false, cine: cineLamina('cielo', () => {}) })) return; s.vacio = true; $('pasa').onclick = null; const c = s; c.vacio = false; c.cine = null; c.sinElla = true; await cielo(v); s.cine = null; s.vacio = true; }
const PRUEBAS = { 11: { acto: actoCielo, bolsa: { n: 120 } }, 12: { acto: actoCielo, bolsa: { n: 260 } }, 13: { desde: 1, bolsa: { dadas: COSTE * GATO.length, entero: true, carga: 20 } } };
