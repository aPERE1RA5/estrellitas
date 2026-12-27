// Las estrellas en el Palacio: su constelación (el gato del sillón) y a qué alcanza el destello. Lo común, en cielo.js; el gato se dibuja en animales.js. Va detrás de palacio-cuarto.js.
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

const CIELO = { luz: [405, 6], animal: 'gato', antes: 'conejo', clave: 'reino-prueba-estrellas', puntos: GATO, lineas: LINEAS, en: GATO_EN, coste: COSTE, fondo: 'cielo', dibujo: 'ge-frente', ojos: 'ge-mira', abajo: ['ge-mira', 104], voz: ['ci4', 'ci5'], saluda: () => son.miau(), alcanza, acompana: () => CON_GATO.has(s.acto), fases: /^(paseo|saluda|susto|cine|velas)$/ };


/** Solo el cielo, para probarlo desde la portada. */
async function actoCielo(v) { if (!await monta(v, /^(ella-|cielo)/, { acto: 'cielo', vacio: false, cine: cineLamina('cielo', () => {}) })) return; s.vacio = true; $('pasa').onclick = null; const c = s; c.vacio = false; c.cine = null; c.sinElla = true; await cielo(v); s.cine = null; s.vacio = true; }
const PRUEBAS = { 16: { acto: async (v) => { if (await monta(v, /^c-/, { vacio: true })) await cuarto(v); } }, 11: { acto: actoCielo, bolsa: { n: 120 } }, 12: { acto: actoCielo, bolsa: { n: 260 } }, 13: { desde: 1, bolsa: { dadas: COSTE * GATO.length, entero: true, carga: 20 } }, 14: { desde: 1, bolsa: { visita: true, carga: 20 } }, 15: { acto: actoCielo, bolsa: { n: 260, visita: true } } };
