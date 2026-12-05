// Juego «laberinto»: llevar a un personaje por los pasillos de un laberinto hasta su meta, con el dedo o el S Pen.
//
// Los laberintos se generan al momento (cada vez es uno distinto), con pasillos largos y muchas vueltas,
// y no tienen más que un camino entre la salida y la meta. El tamaño sale de cada ítem (de 4×3 a 9×7)
// y la dificultad adaptativa lo sube o lo baja una casilla. Se puede jugar con laberintos complicados
// porque en casa ya los resuelve en papel.
//
// El personaje sigue al dedo o al lápiz SOLO por los pasillos: si se intenta atravesar una pared, se queda
// donde estaba (sin castigo). Al volver hacia atrás, el rastro se deshace. Si lleva mucho rato atascada
// sin avanzar, el camino se ilumina un poco (ayuda).
//
// Configuración en el JSON de la asignatura (ítems con "laberinto": { "cols": 6, "filas": 5 }):
//   "laberinto": { "parejas": [ { "personaje": "👸", "meta": "🏰", "frase": "Busca el camino de la princesa hasta el castillo." } ] }
import { el, boton, esperar, azar, animar, svg, aUnidades } from '../ui/dom.js';
import { svgEmoji } from '../ui/ilustraciones.js';
import { distancia } from '../core/geometria.js';
import { esPalma } from '../ui/lapiz.js';

const CELDA = 10; // unidades del dibujo por casilla
const SEGUNDOS_PISTA = 30; // sin avanzar durante tanto tiempo, se ilumina el camino
const DELTA_POR_NIVEL = { 2: -1, 3: 1, 4: 2, 5: 3 }; // dificultad adaptativa: casillas de más o de menos (el 3 ya es exigente)
const RAMAS_POR_NIVEL = { 2: 0, 3: 0.35, 4: 0.5, 5: 0.6 }; // más bifurcaciones y callejones sin salida cuanto mayor es el nivel
const MAX_COLS = 16; // tope de «comprobar» (tools/comprobar.mjs)
const MAX_FILAS = 12;

// ---------------------------------------------------------------- lógica pura (se prueba en Node)

/** Generador pseudoaleatorio con semilla: mismos números cada vez (para probar y repetir laberintos). */
export function azarConSemilla(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clavePaso = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);

/**
 * Laberinto «perfecto» (un solo camino entre dos casillas cualesquiera). Método del «árbol que crece»: casi siempre
 * sigue desde la última casilla (pasillos largos) y, con probabilidad `ramas`, sigue desde una casilla cualquiera
 * (más bifurcaciones y callejones sin salida: más difícil). Con `ramas` = 0 son pasillos muy largos y fáciles.
 * Las casillas se numeran por filas: celda = fila * cols + columna. `pasos` = pasillos abiertos.
 */
export function generarLaberinto(cols, filas, azarFn = Math.random, ramas = 0) {
  const id = (c, f) => f * cols + c;
  const visitada = new Uint8Array(cols * filas);
  const pasos = new Set();
  const activas = [[0, 0]];
  visitada[0] = 1;
  while (activas.length) {
    const k = ramas > 0 && azarFn() < ramas ? Math.floor(azarFn() * activas.length) : activas.length - 1;
    const [c, f] = activas[k];
    const libres = [[1, 0], [-1, 0], [0, 1], [0, -1]]
      .map(([dc, df]) => [c + dc, f + df])
      .filter(([x, y]) => x >= 0 && y >= 0 && x < cols && y < filas && !visitada[id(x, y)]);
    if (!libres.length) {
      activas.splice(k, 1);
      continue;
    }
    const [x, y] = libres[Math.floor(azarFn() * libres.length)];
    visitada[id(x, y)] = 1;
    pasos.add(clavePaso(id(c, f), id(x, y)));
    activas.push([x, y]);
  }
  return { cols, filas, pasos };
}

/** Casillas a las que se puede ir desde `celda` (sin atravesar paredes). */
export function vecinosAbiertos(lab, celda) {
  const { cols, filas, pasos } = lab;
  const c = celda % cols;
  const f = Math.floor(celda / cols);
  const res = [];
  for (const [dc, df] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const x = c + dc;
    const y = f + df;
    if (x < 0 || y < 0 || x >= cols || y >= filas) continue;
    const otra = y * cols + x;
    if (pasos.has(clavePaso(celda, otra))) res.push(otra);
  }
  return res;
}

/** El camino más corto entre dos casillas (lista de casillas, incluidas las dos), o null. */
export function caminoEntre(lab, desde, hasta) {
  const anterior = new Map([[desde, null]]);
  const cola = [desde];
  for (let k = 0; k < cola.length; k++) {
    const actual = cola[k];
    if (actual === hasta) break;
    for (const v of vecinosAbiertos(lab, actual)) {
      if (!anterior.has(v)) {
        anterior.set(v, actual);
        cola.push(v);
      }
    }
  }
  if (!anterior.has(hasta)) return null;
  const camino = [];
  for (let c = hasta; c !== null; c = anterior.get(c)) camino.push(c);
  return camino.reverse();
}

/** Cruces de la solución donde hay otro camino por el que equivocarse (cuantos más, más difícil). */
export const decisiones = (lab, solucion) => solucion.slice(1, -1).filter((c) => vecinosAbiertos(lab, c).length > 2).length;

/** De varios laberintos generados, el más difícil: camino largo y muchos cruces en él. */
export function mejorLaberinto(cols, filas, azarFn = Math.random, intentos = 8, ramas = 0) {
  let mejor = null;
  for (let k = 0; k < intentos; k++) {
    const lab = generarLaberinto(cols, filas, azarFn, ramas);
    const solucion = caminoEntre(lab, 0, cols * filas - 1);
    const puntos = solucion.length + 3 * decisiones(lab, solucion);
    if (!mejor || puntos > mejor.puntos) mejor = { ...lab, solucion, puntos };
  }
  return mejor;
}

// ---------------------------------------------------------------- el juego

const valido = (it) => Number.isInteger(it.laberinto?.cols) && Number.isInteger(it.laberinto?.filas)
  && it.laberinto.cols >= 3 && it.laberinto.filas >= 3;

export default {
  id: 'laberinto',
  icono: '🌀',
  disponible: true,
  unicos: true,
  maxItems: 3, // un laberinto grande lleva un buen rato

  // Según el nivel (dificultad adaptativa): el 2 usa laberintos pequeños y medianos; del 3 en adelante, solo los grandes
  // (a partir de 7 columnas; en el 4, de 9 o más), porque la familia pidió laberintos bastante más difíciles.
  itemsValidos(asignatura, { opciones } = {}) {
    const todos = asignatura.items.filter(valido);
    const [min, max] = { 2: [0, 9], 3: [7, 14], 4: [9, 14], 5: [11, 14] }[opciones] || [0, 99];
    const de = todos.filter((it) => it.laberinto.cols >= min && it.laberinto.cols <= max);
    return de.length >= 2 ? de : todos;
  },

  admite(asignatura) {
    return !!asignatura.laberinto?.parejas?.length && this.itemsValidos(asignatura).length >= 2;
  },

  admiteItems(asignatura, items) {
    return !!asignatura.laberinto?.parejas?.length && items.every(valido);
  },

  frases(asignatura) {
    return asignatura.laberinto.parejas.map((p) => p.frase);
  },

  async jugar(ctx) {
    const resultados = [];
    for (const item of ctx.items) {
      if (ctx.senal.aborted) break;
      const r = await ronda(ctx, item);
      if (!r) break;
      resultados.push(r);
      ctx.alResultado(r);
    }
    return resultados;
  },
};

function ronda(ctx, item) {
  const { asignatura, contenedor, comun, senal } = ctx;
  const delta = DELTA_POR_NIVEL[ctx.opciones] ?? 0;
  const cols = Math.min(MAX_COLS, Math.max(3, item.laberinto.cols + delta));
  const filas = Math.min(MAX_FILAS, Math.max(3, item.laberinto.filas + delta));
  const lab = mejorLaberinto(cols, filas, Math.random, 24, RAMAS_POR_NIVEL[ctx.opciones] ?? 0);
  const salida = 0;
  const meta = cols * filas - 1;
  const pareja = azar(asignatura.laberinto.parejas);

  const centroDe = (celda) => [(celda % cols) * CELDA + CELDA / 2, Math.floor(celda / cols) * CELDA + CELDA / 2];
  const puntos = (celdas) => celdas.map((c) => centroDe(c).join(',')).join(' ');

  // Los pasillos son «tubos» claros sobre el fondo oscuro: cada paso abierto es un segmento entre centros.
  const pasillos = [...lab.pasos].map((clave) => {
    const [a, b] = clave.split('-').map(Number);
    const [x1, y1] = centroDe(a);
    const [x2, y2] = centroDe(b);
    return `M${x1} ${y1}L${x2} ${y2}`;
  }).join('');

  const dibujo = (clase, emoji, celda) => {
    const [x, y] = centroDe(celda);
    return svgEmoji(emoji, x, y, 8.6, clase);
  };
  const rastro = svg('polyline', { class: 'lab-rastro', points: '' });
  const pista = svg('polyline', { class: 'lab-pista', points: '' });
  const ficha = dibujo('ficha', pareja.personaje, salida);
  const lienzo = svg('svg', {
    class: 'lienzo-laberinto', viewBox: `0 0 ${cols * CELDA} ${filas * CELDA}`, 'aria-hidden': 'true',
  },
  svg('rect', { class: 'lab-fondo', width: cols * CELDA, height: filas * CELDA, rx: 3 }),
  svg('path', { class: 'lab-pasillos', d: pasillos }),
  pista, rastro, dibujo('meta', pareja.meta, meta).nodo, ficha.nodo);
  lienzo.style.setProperty('--p', cols / filas); // proporción del lienzo (ver .lienzo-laberinto en el CSS)

  const hablar = () => ctx.decir(pareja.frase, { idioma: asignatura.idioma });
  const pantalla = el('div.juego-laberinto',
    el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
    el('div.zona-trazo', lienzo));
  // Datos para la prueba automática (tools/prueba-navegador.mjs) y las notas del modo prueba.
  pantalla.dataset.cols = cols;
  pantalla.dataset.filas = filas;
  pantalla.dataset.camino = JSON.stringify(lab.solucion);
  pantalla.dataset.frase = pareja.frase;
  contenedor.replaceChildren(pantalla);

  return new Promise((resolver) => {
    let actual = salida;
    const recorrido = [salida]; // casillas desde la salida hasta donde está (se deshace al volver atrás)
    let arrastrando = false;
    let hecho = false;
    let ayudas = 0;
    let ultimoGolpe = 0;
    let temporizador = null;
    senal.addEventListener('abort', () => {
      clearTimeout(temporizador);
      resolver(null);
    }, { once: true });

    function pintar() {
      rastro.setAttribute('points', puntos(recorrido));
      ficha.mover(...centroDe(actual));
    }

    function armarPista() {
      clearTimeout(temporizador);
      pista.setAttribute('points', '');
      temporizador = setTimeout(darPista, SEGUNDOS_PISTA * 1000);
    }

    function darPista() {
      if (hecho || senal.aborted) return;
      const camino = caminoEntre(lab, actual, meta);
      pista.setAttribute('points', puntos(camino.slice(0, 7)));
      ayudas++;
      animar(ficha.nodo, 'pulso');
      ctx.decir(comun.pista);
      temporizador = setTimeout(darPista, SEGUNDOS_PISTA * 1000);
    }

    let pasos = null;
    const caminar = () => { // el personaje da saltitos mientras avanza
      ficha.nodo.classList.add('camina');
      clearTimeout(pasos);
      pasos = setTimeout(() => ficha.nodo.classList.remove('camina'), 280);
    };

    function paso(celda) {
      if (recorrido.length >= 2 && recorrido.at(-2) === celda) recorrido.pop();
      else recorrido.push(celda);
      actual = celda;
      pintar();
      caminar();
      armarPista();
      if (actual === meta) ganar();
    }

    /** Borra el camino equivocado: vuelve hasta el último cruce (o a la salida si no hay ninguno). */
    function volverAlCruce() {
      if (hecho || recorrido.length < 2) return;
      do { recorrido.pop(); } while (recorrido.length > 1 && vecinosAbiertos(lab, recorrido.at(-1)).length <= 2);
      actual = recorrido.at(-1);
      ctx.sonar('toque');
      pintar();
      armarPista();
    }

    function empezarDeNuevo() {
      if (hecho || recorrido.length < 2) return;
      recorrido.length = 1;
      actual = salida;
      ctx.sonar('toque');
      pintar();
      armarPista();
    }

    pantalla.querySelector('.enunciado').append(
      boton('↩️', volverAlCruce, { clase: 'altavoz', etiqueta: 'Borrar el camino hasta el último cruce' }),
      boton('🔄', empezarDeNuevo, { clase: 'altavoz', etiqueta: 'Empezar el laberinto de nuevo' }));

    function golpe() {
      const ahora = performance.now();
      if (ahora - ultimoGolpe < 600) return;
      ultimoGolpe = ahora;
      ctx.sonar('casi');
      animar(ficha.nodo, 'pulso');
    }

    /** Lleva al personaje hacia la casilla donde está el puntero, siguiendo los pasillos (nunca atraviesa paredes). */
    function moverA(objetivo) {
      if (objetivo === actual) return;
      const camino = caminoEntre(lab, actual, objetivo);
      if (!camino || camino.length - 1 > 2) {
        golpe();
        return;
      }
      for (const celda of camino.slice(1)) paso(celda);
    }

    const celdaDe = (q) => {
      const c = Math.floor(q[0] / CELDA);
      const f = Math.floor(q[1] / CELDA);
      return c < 0 || f < 0 || c >= cols || f >= filas ? null : f * cols + c;
    };

    lienzo.addEventListener('pointerdown', (e) => {
      if (hecho || esPalma(e)) return;
      e.preventDefault();
      // Hay que coger al personaje (o ponerse muy cerca de él) para llevarlo.
      if (distancia(aUnidades(lienzo, e), centroDe(actual)) > CELDA * 1.7) {
        animar(ficha.nodo, 'pulso');
        return;
      }
      arrastrando = true;
      lienzo.setPointerCapture(e.pointerId);
    });
    lienzo.addEventListener('pointermove', (e) => {
      if (!arrastrando || hecho) return;
      const eventos = e.getCoalescedEvents?.();
      for (const ev of eventos?.length ? eventos : [e]) {
        const celda = celdaDe(aUnidades(lienzo, ev));
        if (celda !== null) moverA(celda);
      }
    });
    const soltar = () => { arrastrando = false; };
    lienzo.addEventListener('pointerup', soltar);
    lienzo.addEventListener('pointercancel', soltar);

    async function ganar() {
      hecho = true;
      clearTimeout(temporizador);
      pista.setAttribute('points', '');
      rastro.classList.add('ganado');
      ctx.sonar('acierto');
      ctx.celebrar?.(ficha.nodo, { cantidad: 22 });
      await ctx.decir(azar(ayudas === 0 ? comun.acierto : comun.aciertoTarde));
      await esperar(400, senal);
      resolver({ item: item.id, acierto: ayudas === 0, intentos: 1 + ayudas, confusiones: [], modo: 'laberinto' });
    }

    pintar();
    armarPista();
    hablar();
  });
}
