// El estado, el bucle, las escenas de película y el arranque de la subida a las Nubes (7A). Va detrás de todo lo demás. Sale de volcan-final.js.
const CIELO = { clave: 'reino-prueba-estrellas-nubes', animal: 'fenix', antes: 'fenix', puntos: [[500, 300]], lineas: [], en: [0, 0, 1, 1], coste: 13, luz: [330, 9], fondo: 'cielo-n', dibujo: 'estrella', voz: ['c25', 'c25'], saluda: () => {}, alcanza: () => {}, acompana: () => false, hayVara: () => false, fases: /^$/ };
const ACTOS = [actoCoser, actoSube, actoVuelo, actoAbrazo, actoNubes, actoEscalera];
/** Los dibujos de cada sitio: lo demás se suelta. */
const DE_SITIO = [/^(crater|farol|cesta|p-|aguja|ovillo|tijera|bebe-|rac-[123]$|barca-c|sal-p|ella-(mira|rie|duda|senala|c5))/, /^(cielo-n|farol-c|cesta|isla-|rac-[123]$|raiz|pajaro|nube-|reino-a|castillo-l|bebe-(coge|sopla2|tapa|oh)|ella-c)/, /^$/, /^(abrazo|candil|bebe-(farol|lado)|ella-(mira|rie|ofrece))/, /^(cielo-n|copo-|nube-|isla-6|castillo$|escal-l|bebe-lado|ella-(mira|rie|duda|ofrece|senala))/, /^(cielo-n|copo-|nube-|isla-|rac-[123]$|cadena|castillo$|losas|raiz|farolp-e|tiz-farol|capa-a|puertac|bebe-(lado|adios)|ella-(vuela|atras))/];
REPITE.test = (n) => /^(crist|losas$|nada)/.test(n);
const CINTO_DE = () => ['varita', 'zapatos', 'cinta', 'polvera', 'capa', 'cristal'];
async function empieza(desde = 0, _ = false, nivel = nivelAhora, cuantos = 99) {
  abreAudio(); document.getElementById('marco')?.remove(); const v = ++vivo; hablando?.(); empiezaMedida(); mision = null; $('portada').hidden = true; $('mandos').hidden = true; quitaBotones(); await tapa(); if (!sigue(v)) return; s.mallas.forEach(sueltaMalla); s = nuevo(); llenaBolsa(desde ? {} : undefined); cinto(CINTO_DE(desde)); joyasQue(5); $('cinto').hidden = false;
  for (let i = desde; i < ACTOS.length && i < desde + cuantos; i++) {
    if (i > desde) { await tapa(); if (!sigue(v)) return; const pts = s.n; s.mallas.forEach(sueltaMalla); s = nuevo(); s.n = pts; } quitaBotones(); MUNDO = null; RUT = null; lento = 1; for (const l of LUZ) l.c = [0, 0, 0]; if (i !== 5) sueltaCampo(); await dibujosDe(DE_SITIO[i]); if (!sigue(v)) return; await ACTOS[i](v, nivel); if (!sigue(v)) return; }
  mision = null; quitaBotones(); s.cine = null; s.fase = 'fin'; $('fluidez').textContent = fluidez(); $('mandos').hidden = true; $('pasa').hidden = true; document.body.classList.remove('cine'); MUNDO = null; sueltaCampo(); await dibujosDe(DE_SITIO[1]); s.mallas.forEach(sueltaMalla); s = nuevo(); s.fase = 'fin'; hazPortada(); $('portada').hidden = false; $('velo').className = '';
}
for (const b of document.querySelectorAll('[data-desde]')) b.addEventListener('click', () => empieza(+b.dataset.desde));
for (const b of document.querySelectorAll('[data-nivel]')) b.addEventListener('click', () => { nivelAhora = b.dataset.nivel; for (const o of document.querySelectorAll('[data-nivel]')) o.classList.toggle('puesto', o === b); });
/** Detrás de la portada: las islas con sus faroles, subiendo despacio. */
function hazPortada() { RUT = PLANA; const I = Array.from({ length: 14 }, (_, i) => ({ k: 1 + i % 6, x: (i % 2 ? 1 : -1) * (4 + (i * 3.7) % 13), y: i * 5, z: 4 + (i * 5) % 18, h: 5 + i % 4 })); MUNDO = { ...LUZ_NUBES, dibujos: () => I.flatMap((o) => { const y = (((o.y - s.A * 0.5) % 70) + 70) % 70 - 30, p = [o.x, y, o.z]; return [{ p, f: () => { pintaM(`isla-${o.k}`, p, o.h, { py: 0.5, emis: 0.3 }); const q = [o.x, y - o.h * 0.3, o.z]; luce(q, 1.6, [1, 0.62, 0.25], 0.25); pintaM(`rac-${1 + o.k % 3}`, q, o.h * 0.34, { py: 1, rot: 0.06 * sin(s.A + o.k), emis: 1 }); } }]; }) }; s.camF = [[0, 2, -14], [0, 2.4, 0]]; s.corte = true; }
window.paseo = { get faltan() { return [...FALTAN]; }, get ac() { return ac; }, get s() { return s; }, get cam() { return cam; }, prisa: (n) => { PRISA = n; }, empieza, di, pantalla: (...a) => pantalla(...a), aPantalla, salta, cuadro, avanza, gl, toca: () => tocables, get mision() { return mision; }, get tris() { return tris; }, memoria: () => (s.memoriaMarco || 0) + (MEMO + Object.values(T).reduce((a, t) => a + t.w * t.h * 4 * 1.33, 0) + REF.w * REF.h * 6) / 1048576 };
try {
  joyasQue(5);
  for (const n of ['sombra', 'punto', 'chispa', ...(E ? [] : ['cuerpo', 'coleta', 'brazo', 'pierna', 'suela'])]) await deSvg(n, ...PIEZAS[n]);
  await dibujosDe(DE_SITIO[1]); hazPortada(); medidas(); cuadro(); calienta(); document.body.dataset.listo = '1'; requestAnimationFrame(bucle);
} catch (e) { $('fluidez').textContent = `No se ha podido abrir: ${e.message}`; throw e; }

document.head.insertAdjacentHTML('beforeend', '<style>@media (max-height:640px){#cinto{gap:5px;top:84px}#cinto button{width:64px;height:64px}}</style>');
