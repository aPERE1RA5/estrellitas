// El estado, el bucle y el arranque del castillo (7B). Va detrás de todo lo demás. Sale de nubes-final.js.
const DRAGON_P = [[316, 203], [245, 163], [188, 150], [405, 170], [450, 165], [478, 182], [535, 168], [645, 185], [745, 125], [870, 113], [755, 167], [548, 306], [605, 285], [457, 370], [495, 458], [467, 492], [597, 422], [594, 475], [668, 436], [800, 430]], DRAGON_L = [[2, 1], [1, 0], [0, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [7, 10], [7, 12], [12, 11], [0, 13], [11, 13], [13, 14], [14, 15], [14, 16], [16, 17], [16, 18], [18, 19]];
const CIELO = { clave: 'reino-prueba-estrellas-nubes', animal: 'dragon', antes: 'fenix', puntos: DRAGON_P, lineas: DRAGON_L, en: [100, 93.8, 800, 471.8], coste: 12, luz: [330, 9], fondo: 'cielo', dibujo: 'dr-est', ojos: 'dr-est', abajo: ['dr-alegre', 120], voz: ['h90', 'h91'], saluda: () => { suena('aleteo', 1, 0.9); son.brillo(); }, alcanza: () => {}, acompana: () => false, hayVara: () => false, fases: /^$/ };
const AMBOS = (r) => new RegExp(`${ESCALERAS.source}|${r.source}`);
/** Los sitios del castillo, en orden: [qué se hace, sus dibujos]. */
const SITIOS = [
  [async (v, n) => { await actoRemiendos(v, n); if (sigue(v)) { await tapa(); await escaleras(v, -0.35, 0.35, 'h28'); } }, AMBOS(/^(salon|b-(conejo|fantasma|unicornio|capitan|sala)$|cn-mira|ge-mira|z-mira|ba-ojo|cb-cierra|fe-pie|ella-(mira|duda|rie))/)],
  [async (v, n) => { await actoLetras(v, n); if (sigue(v)) { await tapa(); await escaleras(v, 0.35, 1.05); } }, AMBOS(/^(letras|libro-|mu-|pan$|pez$|ge-mira|nube-1|ella-(mira|duda|ofrece))/)],
  [async (v, n) => { await actoNumeros(v, n); if (sigue(v)) { await tapa(); await escaleras(v, 1.05, -0.35); } }, AMBOS(/^(patio|losa-r|plato|piedra|bola-t|mu-|nube-[123]|ella-(mira|duda|brinca))/)],
  [async (v, n) => { await actoFormas(v, n); }, /^(formas|mu-|rem-|puerta-|ella-(mira|duda|ofrece))/],
  [actoPuerta, /^(t-muro|baldosa|puerta-|lam-[16]$|rem-|dormi|foto|recuerdo|pluma|caracola|c-estrella|ella-(mira|duda|atras|ofrece))/],
  [actoPasillo, /^(pasillo|t-muro|t-suelo|puerta-|lam-3|sm-1|sombra-b|garra-3|tiz-5|cielo-n|ella-atras)/],
  [actoDuelo, /^(lamparas|pen-a|pen-s1|joya-|l-(corre|mira)|bola|u-g|b-(unicornio|capitan)$|ella-(atras|brinca|ofrece|mira|duda))/],
  [actoSombra, /^(lamparas|rota|pen-(a6|s)|sombra-g|sm-1|garra-3|tiz-[1358]|puerta-a|ella-(atras|mira|duda|abraza|brinca))/],
  [actoHuida, /^(t-|baldosa|cielo-n|nube-|esc-|garra-|sombra-|lam-3|puerta-a|pen-s[34]|tiz-3|ella-(atras|sorpresa))/],
  [actoLuces, /^(torre|tn-|sombra-g|sm-|pen-(s5|c|b1)|farolp-|rem-|cielo$|dr-|fe-|cn-mira|ge-mira|z-mira|ba-ojo|cb-cierra|ella-(pen1|balcon|varita|atras|mira|duda|senala|brinca))/],
  [actoJoyas, /^(fuente|joya-|farolp-e|pen-(b1|b2|b3|b4)|reino-|castillo$|b-(conejo|unicornio|capitan|pulpo|sala|fantasma)|nube-|ella-(mira|rie|senala))/],
  [actoArreglo, /^(camerino|espejo|pen-b[567]|pluma|cuchara|b-raton|ella-(v|cara|ofrece|rie))/],
  [actoBaile, /^(baile|pen-f|comp-|nino-|b-|dr-alegre|tiz-[67]|sobre|mapa|bebe-(alegre|risa)|mama-canta|pulgas-|rem-4|nube-|ge-mira|cn-mira|z-mira|ba-ojo|cb-cierra|fe-pie|ella-(v|b\d))/],
];
const ACTOS = SITIOS.map((q) => q[0]), DE_SITIO = SITIOS.map((q) => q[1]);
REPITE.test = (n) => /^(t-(muro|suelo|teja|fuera|piedra)|baldosa|teca)$/.test(n);
const CINTO_DE = () => ['varita', 'zapatos', 'cinta', 'polvera', 'capa', 'cristal'];
async function empieza(desde = 0, _ = false, nivel = nivelAhora, cuantos = 99) {
  abreAudio(); document.getElementById('marco')?.remove(); const v = ++vivo; hablando?.(); empiezaMedida(); mision = null; $('portada').hidden = true; $('mandos').hidden = true; quitaBotones(); await tapa(); if (!sigue(v)) return; s.mallas.forEach(sueltaMalla); s = nuevo(); llenaBolsa(desde ? {} : undefined); cinto(CINTO_DE(desde)); joyasQue(5); $('cinto').hidden = false;
  for (let i = desde; i < ACTOS.length && i < desde + cuantos; i++) {
    if (i > desde) { await tapa(); if (!sigue(v)) return; const pts = s.n; s.mallas.forEach(sueltaMalla); s = nuevo(); s.n = pts; } quitaBotones(); MUNDO = null; RUT = null; lento = 1; for (const l of LUZ) l.c = [0, 0, 0]; if (desde && !ANIM[COMPA]) COMPA = 'zorro'; await dibujosDe({ test: (n) => DE_SITIO[i].test(n) || n === ANIM[COMPA]?.[0] }); if (!sigue(v)) return; await ACTOS[i](v, nivel); if (!sigue(v)) return; }
  mision = null; quitaBotones(); s.cine = null; s.fase = 'fin'; $('fluidez').textContent = fluidez(); $('mandos').hidden = true; $('pasa').hidden = true; document.body.classList.remove('cine'); MUNDO = null; await dibujosDe(/^salon$/); s.mallas.forEach(sueltaMalla); s = nuevo(); s.fase = 'fin'; hazPortada(); $('portada').hidden = false; $('velo').className = '';
}
for (const b of document.querySelectorAll('[data-desde]')) b.addEventListener('click', () => empieza(+b.dataset.desde));
for (const b of document.querySelectorAll('[data-nivel]')) b.addEventListener('click', () => { nivelAhora = b.dataset.nivel; for (const o of document.querySelectorAll('[data-nivel]')) o.classList.toggle('puesto', o === b); });
/** Detrás de la portada: el salón, con sus luces. */
function hazPortada() { lamina('salon', () => { const { A } = s; luzL(500, 360, 150, [1, 0.8, 0.45], 0.2 + 0.05 * sin(A * 2)); for (let i = 0; i < 20; i++) { const k = (A * 0.04 + i * 0.37) % 1; luzL(200 + (i * 167) % 620, 600 - 480 * k, 5, [1, 0.85, 0.5], 0.5 * sin(k * PI)); } }); }
window.paseo = { compa: (id) => { COMPA = id; }, get faltan() { return [...FALTAN]; }, get ac() { return ac; }, get s() { return s; }, get cam() { return cam; }, prisa: (n) => { PRISA = n; }, empieza, di, pantalla: (...a) => pantalla(...a), aPantalla, salta, cuadro, avanza, gl, toca: () => tocables, get mision() { return mision; }, get tris() { return tris; }, memoria: () => (s.memoriaMarco || 0) + (MEMO + Object.values(T).reduce((a, t) => a + t.w * t.h * 4 * 1.33, 0) + REF.w * REF.h * 6) / 1048576 };
try {
  joyasQue(5);
  for (const n of ['sombra', 'punto', 'chispa', ...(E ? [] : ['cuerpo', 'coleta', 'brazo', 'pierna', 'suela'])]) await deSvg(n, ...PIEZAS[n]);
  await dibujosDe(/^salon$/); hazPortada(); medidas(); cuadro(); calienta(); document.body.dataset.listo = '1'; requestAnimationFrame(bucle);
} catch (e) { $('fluidez').textContent = `No se ha podido abrir: ${e.message}`; throw e; }

document.head.insertAdjacentHTML('beforeend', '<style>@media (max-height:640px){#cinto{gap:5px;top:84px}#cinto button{width:64px;height:64px}}</style>');
