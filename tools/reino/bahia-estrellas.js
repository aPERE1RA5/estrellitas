// Las estrellas en la Bahía: la constelación de la ballena y a qué alcanza el destello. Lo común, en cielo.js; quien la acompaña, en animales.js. Va detrás de bahia-cuarto.js.
const COSTE = 18; // estrellas para encender cada una de las grandes
// La ballena (medida sobre `ba-ojo`, 719 × 400): cola, lomo, hocico, barriga y aleta
const BALLENA_P = [[190, 6], [112, 66], [6, 36], [160, 140], [270, 134], [400, 146], [565, 134], [712, 186], [612, 280], [490, 335], [440, 262], [296, 388], [330, 304], [205, 220]], BALLENA_EN = [0, 0, 719, 400];
const LINEAS = [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 3]];
function alcanza(o) { const cer = o.z - s.z < 14; if (o.t === 'estrella' && !o.ya && cer) o.iman = s.A; if (o.t === 'deco' && abs(o.x) < 8) { o.toca = s.A; if (cer) chispas(o.x, o.h * 0.7, o.z, 3, { c: [0.7, 0.9, 1], tam: 0.2 }); } if (o.t === 'pirata' && cer) { o.espera = 3.5; o.anda = 0; } }
const CIELO = { animal: 'ballena', antes: 'zorro', clave: 'reino-prueba-estrellas-bahia', puntos: BALLENA_P, lineas: LINEAS, en: BALLENA_EN, coste: COSTE, fondo: 'cielo', dibujo: 'ba-duerme', ojos: 'ba-ojo', abajo: ['ba-ojo', 84], voz: ['n53', 'n54'], saluda: () => { suena('uuh', 0.5, 0.45); son.brillo(); }, alcanza, acompana: () => s.acto === 'playa' || s.acto === 'bodega', hayVara: () => s.acto !== 'playa' || !!s.h, fases: /^(paseo|saluda|cine|toca)$/ };
/** El cielo, y si la ballena está entera, su vuelo alrededor del barco (la escena en 3D ya probada). */
async function actoCielo(v) {
  if (!await monta(v, /^(ella-|cielo|ba-|z-|ge-)/, { acto: 'cielo', cine: lamina('cielo', () => {}) })) return; s.cine = null; s.sinElla = true; const ya = bolsa.entero; await cielo(v); if (!sigue(v)) return; const vuela = bolsa.entero && !ya; s.cine = null; s.vacio = true; $('que').hidden = false;
  if (vuela || window.VUELA) await marco(v, 'ballena', { arranca: (w) => { w.barco.HACE.paseo(); }, fin: (w) => w.barco.e.modo === 'vuelta' });
}
const secretoYa = (v, n) => { secreto = true; return actoEscondite(v, n); };
