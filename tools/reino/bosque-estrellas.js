// Las estrellas en el Bosque: su constelación, el zorro de seis colas, y a qué alcanza el destello. Lo común, en cielo.js; el zorro se dibuja en animales.js. Va detrás de bosque-cuarto.js.
const COSTE = 20; // estrellas para encender cada una de las grandes
// El zorro (medido sobre `z-frente`, 481 × 440): orejas y cara, las patas, y las seis puntas de las colas (las últimas: se encienden contando)
const ZORRO = [[158, 14], [318, 14], [336, 110], [240, 172], [146, 110], [176, 300], [180, 418], [300, 418], [306, 300], [30, 340], [40, 240], [78, 104], [402, 104], [444, 240], [452, 340]], ZORRO_EN = [0, 0, 481, 440];
const LINEAS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [3, 5], [5, 6], [6, 7], [7, 8], [8, 3], [5, 9], [5, 10], [5, 11], [8, 12], [8, 13], [8, 14]];
/** Ya entero: las colas se encienden contando del uno al seis. */
async function cuentaColas(f, bien, ya, sigo) { await bien('n76'); if (!sigo()) return; for (let i = 0; i < 6; i++) { f.cola = i; f.colaT = s.A; const [x, y] = enCielo(ZORRO[9 + i]); for (let k = 0; k < 10; k++) { const a = random() * 6.28; f.humo.push({ x, y, vx: cos(a) * 50, vy: sin(a) * 50, t: 0, vida: 0.9, tam: 12, c: [1, 0.92, 0.6] }); } cajita(72 + [0, 2, 4, 5, 7, 9][i], 0, 1.2); await bien(NUM(i + 1)); await ya(0.35); if (!sigo()) return; } f.cola = undefined; }
/** A lo que alcanza la ola de luz: setas, ojos, estrellas; y todo lo de los lados se mece. */
function alcanza(o) {
  const cerca = o.z - s.z < 14; if (o.t === 'estrella' && !o.ya && cerca) o.iman = s.A; if (o.t === 'ojos' && !o.va) o.va = 0.01; if (o.t === 'deco' && abs(o.x) < 8) { o.toca = s.A; if (o.id === 'setas-no' && !o.on) { o.on = s.A; if (!o.dio) { o.dio = 1; suma(1); } } if (cerca) chispas(o.x, o.arbol ? 3 : o.h * 0.7, o.z, 3, { c: [0.6, 1, 0.8], tam: 0.2 }); }
}
const CON_ZORRO = new Set(['camino', 'pantano', 'huellas']);
const CIELO = { luz: [330, 7], animal: 'zorro', antes: 'gato', clave: 'reino-prueba-estrellas-bosque', puntos: ZORRO, lineas: LINEAS, en: ZORRO_EN, coste: COSTE, fondo: 'cielo', dibujo: 'z-frente', ojos: 'z-mira', abajo: ['z-mira', 104], voz: ['n77', 'ci5'], saluda: () => son.brillo(), alcanza, cuenta: cuentaColas, acompana: () => CON_ZORRO.has(s.acto) && !s.enAgua, fases: /^(paseo|saluda|cine|toca)$/,
  extra: (f) => { if (f.cola === undefined) return; for (let i = 0; i <= f.cola; i++) { const [x, y] = enCielo(ZORRO[9 + i]), k = i === f.cola ? su(0, 0.3, s.A - f.colaT) : 1; trozo('punto', x, y, 90 * k, { py: 0.5, emis: 1, al: 0.6 * k, tin: [1, 0.88, 0.5] }); trozo('chispa', x, y, 46 * k, { py: 0.5, emis: 1, al: k }); } } };
/** Solo el cielo, para probarlo desde la portada. */
async function actoCielo(v) { if (!await monta(v, /^(ella-|cielo|z-|ge-)/, { acto: 'cielo', cine: lamina('cielo', () => {}) })) return; s.cine = null; s.sinElla = true; await cielo(v); s.cine = null; s.vacio = true; }
const PRUEBAS = { 21: { acto: actoCuarto, bolsa: { n: 20 } }, 22: { acto: actoCielo, bolsa: { n: 120 } }, 23: { acto: actoCielo, bolsa: { n: 310, visita: true } }, 24: { desde: 1, bolsa: { dadas: COSTE * ZORRO.length, entero: true, carga: 20 } }, 25: { desde: 1, bolsa: { visita: true, carga: 20 } } };
