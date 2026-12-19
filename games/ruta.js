// Juego «ruta»: primeros pasos para programar. Se le dice a la princesa el camino con flechas (⬆️⬇️⬅️➡️) hasta su castillo.
//
// Se pone una fila de flechas (el «programa») y se pulsa ▶️: la princesa las sigue una a una, casilla a casilla. Si llega al
// castillo, ¡bien! Si se choca con un árbol, se sale del tablero o se acaba la fila sin llegar, vuelve al principio con un
// «casi» (sin castigo) y la fila se queda como estaba para poder cambiarla: ↩️ quita la última flecha. Tras dos intentos
// aparece el camino punteado como guía. Es lógica secuencial: pensar los pasos antes de hacerlos.
//
// Cada ítem es un mapa: { "id": "ruta-1", "ruta": { "cols": 3, "filas": 3, "salida": [0,1], "meta": [2,1], "obstaculos": [[1,0]] } }
// (columna, fila; empiezan en 0 arriba a la izquierda). La dificultad adaptativa elige mapas de 4 pasos como máximo (nivel 2),
// 6 (nivel 3) o todos (nivel 4). Opcional en la asignatura: "ruta": { "personaje": "👸", "meta": "🏰", "obstaculo": "🌳", "decir": "…" }
import { el, boton, esperar, azar, animar } from '../ui/dom.js';
import { crearVisual } from '../ui/visual.js';

const DECIR = 'Lleva a la princesa hasta el castillo.';
const DIRS = { A: [0, -1, '⬆️', 'Arriba'], B: [0, 1, '⬇️', 'Abajo'], I: [-1, 0, '⬅️', 'Izquierda'], D: [1, 0, '➡️', 'Derecha'] };
const MAX_PASOS_POR_NIVEL = { 2: 4, 3: 6, 4: 8, 5: 99 }; // nota 7: el nivel 3 (opciones 4) pedía como mucho 6 pasos y se quedaba corto
const MIN_PASOS_POR_NIVEL = { 4: 5, 5: 7 }; // los niveles altos no repiten los mapas de dos o tres pasos
const MS_PASO = 380;

const mismo = (a, b) => a[0] === b[0] && a[1] === b[1];
const valida = (it) => {
  const r = it.ruta;
  if (!r || !(r.cols >= 2) || !(r.filas >= 2) || !r.salida || !r.meta) return false;
  const dentro = ([c, f]) => c >= 0 && c < r.cols && f >= 0 && f < r.filas;
  return dentro(r.salida) && dentro(r.meta) && (r.obstaculos || []).every(dentro) && !mismo(r.salida, r.meta)
    && !(r.obstaculos || []).some((o) => mismo(o, r.salida) || mismo(o, r.meta)) && rutaMasCorta(r) !== null;
};

/** Camino más corto de la salida a la meta: cadena de letras (A arriba, B abajo, I izquierda, D derecha) o null si no hay. */
export function rutaMasCorta(r) {
  const libre = (c, f) => c >= 0 && c < r.cols && f >= 0 && f < r.filas && !(r.obstaculos || []).some((o) => o[0] === c && o[1] === f);
  const visto = new Set([r.salida.join()]);
  let cola = [{ pos: r.salida, camino: '' }];
  while (cola.length) {
    const siguiente = [];
    for (const { pos, camino } of cola) {
      if (mismo(pos, r.meta)) return camino;
      for (const [letra, [dc, df]] of Object.entries(DIRS)) {
        const n = [pos[0] + dc, pos[1] + df];
        if (!libre(...n) || visto.has(n.join())) continue;
        visto.add(n.join());
        siguiente.push({ pos: n, camino: camino + letra });
      }
    }
    cola = siguiente;
  }
  return null;
}

/** Ejecuta un programa sobre un mapa: { pasos: casillas visitadas, llega, bloqueado } (puro, con pruebas). */
export function ejecutar(r, programa) {
  let pos = r.salida;
  const pasos = [];
  for (const letra of programa) {
    const [dc, df] = DIRS[letra];
    const n = [pos[0] + dc, pos[1] + df];
    const fuera = n[0] < 0 || n[0] >= r.cols || n[1] < 0 || n[1] >= r.filas;
    if (fuera || (r.obstaculos || []).some((o) => mismo(o, n))) return { pasos, llega: false, bloqueado: true };
    pos = n;
    pasos.push(n);
    if (mismo(pos, r.meta)) return { pasos, llega: true, bloqueado: false };
  }
  return { pasos, llega: false, bloqueado: false };
}

export default {
  id: 'ruta',
  icono: '🧭',
  disponible: true,
  unicos: true,
  maxItems: 5,

  itemsValidos(asignatura, { opciones } = {}) {
    const max = MAX_PASOS_POR_NIVEL[opciones] ?? Infinity;
    const min = MIN_PASOS_POR_NIVEL[opciones] ?? 0;
    return asignatura.items.filter((it) => valida(it) && rutaMasCorta(it.ruta).length <= max && rutaMasCorta(it.ruta).length >= min);
  },

  admite(asignatura) {
    return this.itemsValidos(asignatura).length >= 3;
  },

  admiteItems(asignatura, items) {
    return items.every(valida);
  },

  frases(asignatura) {
    return [asignatura.ruta?.decir || DECIR, 'arriba', 'abajo', 'izquierda', 'derecha'];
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
  const r = item.ruta;
  const cfg = asignatura.ruta || {};
  const solucion = rutaMasCorta(r);
  const maxPasos = Math.min(9, solucion.length + 3);
  const emoji = (e) => crearVisual({ tipo: 'emoji', valor: e });

  // Tablero
  const camino = new Set(ejecutar(r, solucion).pasos.map((p) => p.join()));
  const celdas = [];
  for (let f = 0; f < r.filas; f++) {
    for (let c = 0; c < r.cols; c++) {
      const celda = el('div.celda-ruta');
      celda.dataset.celda = `${c},${f}`;
      if ((r.obstaculos || []).some((o) => o[0] === c && o[1] === f)) celda.append(emoji(cfg.obstaculo || '🌳'));
      if (mismo([c, f], r.meta)) { celda.classList.add('meta'); celda.append(emoji(cfg.meta || '🏰')); }
      if (camino.has(`${c},${f}`)) celda.dataset.guia = '1';
      celdas.push(celda);
    }
  }
  const personaje = el('div.personaje-ruta', emoji(cfg.personaje || '👸'));
  const ponerPersonaje = (pos) => {
    personaje.style.setProperty('--c', pos[0]);
    personaje.style.setProperty('--f', pos[1]);
  };
  ponerPersonaje(r.salida);
  const tablero = el('div.tablero-ruta', { style: { '--cols': r.cols, '--filas': r.filas } }, celdas, personaje);

  // Programa y botones
  const programa = [];
  const huecos = Array.from({ length: maxPasos }, () => el('div.paso-ruta'));
  const fila = el('div.programa-ruta', huecos);
  const pintarPrograma = () => huecos.forEach((h, k) => {
    h.replaceChildren(...(programa[k] ? [emoji(DIRS[programa[k]][2])] : []));
    h.classList.toggle('con-flecha', !!programa[k]);
  });
  const flechas = Object.entries(DIRS).map(([letra, [, , icono, nombre]]) => {
    const b = boton(emoji(icono), () => anadir(letra), { clase: 'flecha-ruta', etiqueta: nombre });
    b.dataset.dir = letra; // lo usa la prueba automática
    return b;
  });
  const quitar = boton('↩️', () => {
    if (ocupado || !programa.length) return;
    programa.pop();
    ctx.sonar('toque');
    pintarPrograma();
  }, { clase: 'herramienta-ruta', etiqueta: 'Quitar la última flecha' });
  const borrarTodo = boton('🗑️', () => {
    if (ocupado || !programa.length) return;
    programa.length = 0;
    ctx.sonar('toque');
    pintarPrograma();
  }, { clase: 'herramienta-ruta', etiqueta: 'Borrar todo el camino' });
  const ir = boton('▶️', () => correr(), { clase: 'ir-ruta verde', etiqueta: 'Ir' });

  const frase = cfg.decir || DECIR;
  const hablar = () => ctx.decir(frase, { idioma: asignatura.idioma });
  const pantalla = el('div.juego-ruta',
    el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
    el('div.zona-ruta', tablero),
    fila,
    el('div.mandos-ruta', ...flechas, quitar, borrarTodo, ir));
  pantalla.dataset.frase = frase; // para las notas del modo prueba
  pantalla.dataset.solucion = solucion; // lo usa la prueba automática
  pantalla.dataset.mapa = item.id;
  contenedor.replaceChildren(pantalla);

  let ocupado = false;
  let fallos = 0;
  let correr = () => {}; // se define dentro de la promesa (necesita resolver)

  function anadir(letra) {
    if (ocupado) return;
    if (programa.length >= maxPasos) return animar(fila, 'casi');
    programa.push(letra);
    ctx.sonar('toque');
    pintarPrograma();
  }

  // Tras el segundo fallo: la fila se vacía y se ve la solución completa: cada flecha aparece, se dice y la princesa da su
  // paso. Al terminar vuelve al inicio, el camino queda punteado y ella lo repite con sus flechas.
  async function demostrar() {
    programa.length = 0;
    pintarPrograma();
    await ctx.decir(comun.rutaMira);
    for (const letra of solucion) {
      if (senal.aborted) return;
      programa.push(letra);
      pintarPrograma();
      const paso = ctx.decir(DIRS[letra][3].toLowerCase());
      ponerPersonaje(ejecutar(r, programa.join('')).pasos.at(-1));
      await Promise.all([esperar(MS_PASO + 250, senal), paso]);
    }
    ctx.sonar('estrella');
    await esperar(600, senal);
    programa.length = 0;
    pintarPrograma();
    ponerPersonaje(r.salida);
    tablero.classList.add('con-guia');
  }

  return new Promise((resolver) => {
    senal.addEventListener('abort', () => resolver(null), { once: true });

    correr = async () => {
      if (ocupado) return;
      if (!programa.length) {
        animar(fila, 'ladea');
        return ctx.decir(comun.rutaVacio);
      }
      ocupado = true;
      pantalla.classList.add('corriendo');
      const { pasos, llega } = ejecutar(r, programa);
      for (const pos of pasos) {
        ponerPersonaje(pos);
        ctx.sonar('toque');
        await esperar(MS_PASO, senal);
        if (senal.aborted) return;
      }
      if (llega) {
        ctx.sonar('acierto');
        ctx.celebrar?.(tablero.querySelector('.meta'), { cantidad: 18 });
        await ctx.decir(azar(comun.acierto));
        await esperar(350, senal);
        return resolver({ item: item.id, acierto: fallos <= 1, intentos: 1 + fallos, confusiones: [], modo: 'ruta' });
      }
      // No llegó: vuelve a la salida y la fila se queda como estaba.
      fallos++;
      ctx.sonar('casi');
      animar(personaje, 'casi');
      await esperar(500, senal);
      ponerPersonaje(r.salida);
      if (fallos === 2) {
        await demostrar();
      } else if (fallos > 2) {
        tablero.classList.add('con-guia');
        ctx.decir(azar(comun.pista));
      } else {
        ctx.decir(comun.rutaCasi);
      }
      pantalla.classList.remove('corriendo');
      ocupado = false;
    };

    hablar();
  });
}
