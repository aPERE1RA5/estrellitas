// Juego «trazar»: seguir un camino con el dedo o el S Pen (prelectoescritura).
//
// Se lleva a un personaje (la princesa, el conejito…) por un camino punteado hasta su meta
// (el castillo, la zanahoria…). El camino ya recorrido se pinta de color. Sirve para trazos básicos
// (rectas, curvas, zigzag, bucles, espirales) y, más adelante, para las letras: cada ítem tiene
// "trazos", una lista ordenada de trazos, y cada trazo una lista de puntos [x, y] en una caja de 0 a 100
// (el orden y la dirección son los que se enseñan en su clase).
//
// Nunca se castiga: si se sale del camino, el personaje se queda esperando donde iba y basta con
// volver a poner el dedo o el lápiz cerca de él. Tras varias salidas, el camino brilla (ayuda).
// El lápiz es más preciso que el dedo (camino más estrecho) y se ignora la palma apoyada.
//
// Configuración en el JSON de la asignatura:
//   "trazar": { "parejas": [ { "personaje": "👸", "meta": "🏰", "frase": "Lleva a la princesa hasta el castillo." } ] }
import { el, boton, esperar, azar, animar, svg, aUnidades } from '../ui/dom.js';
import { svgEmoji } from '../ui/ilustraciones.js';
import { remuestrear, distancia, seguir } from '../core/geometria.js';
import { esPalma } from '../ui/lapiz.js';

// Anchura del camino (media, en unidades de 0 a 100) según con qué se dibuje.
const TOLERANCIA = { pen: 7, touch: 10, mouse: 8 };
// La dificultad adaptativa (2 a 4) ensancha o estrecha el camino.
const FACTOR = { 2: 1.35, 3: 0.85, 4: 0.6, 5: 0.45 }; // nota 6: desde el nivel 2 el camino se estrecha bastante más
const SALIDAS_SIN_AYUDA = 3; // hasta aquí cuenta como «a la primera»

const valido = (it) => Array.isArray(it.trazos) && it.trazos.length > 0
  && it.trazos.every((t) => Array.isArray(t) && t.length >= 2);

export default {
  id: 'trazar',
  icono: '✏️',
  disponible: true,
  unicos: true,
  maxItems: 5,

  itemsValidos(asignatura) {
    return asignatura.items.filter(valido);
  },

  admite(asignatura) {
    return !!asignatura.trazar?.parejas?.length && this.itemsValidos(asignatura).length >= 3;
  },

  admiteItems(asignatura, items) {
    return !!asignatura.trazar?.parejas?.length && items.every(valido);
  },

  frases(asignatura) {
    return asignatura.trazar.parejas.map((p) => p.frase);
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

const puntosTexto = (lista) => lista.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

function ronda(ctx, item) {
  const { asignatura, contenedor, comun, senal } = ctx;
  const pareja = azar(asignatura.trazar.parejas);
  const trazos = item.trazos.map((t) => remuestrear(t, 1));
  const factor = FACTOR[ctx.opciones] ?? 1;
  let tol = TOLERANCIA.touch * factor;

  const caminos = trazos.map((t) => svg('polyline', { class: 'camino-ancho', points: puntosTexto(t), 'stroke-width': tol * 2 }));
  const guias = trazos.map((t) => svg('polyline', { class: 'guia', points: puntosTexto(t) }));
  const progresos = trazos.map(() => svg('polyline', { class: 'progreso', points: '' }));
  const inicios = trazos.map((t) => svg('circle', { class: 'inicio', cx: t[0][0], cy: t[0][1], r: 2.4 }));
  const flecha = svg('path', { class: 'flecha', d: 'M-3.2 -3.6 L3.8 0 L-3.2 3.6 Z' });
  const ultimo = trazos.at(-1).at(-1);
  const ficha = svgEmoji(pareja.personaje, trazos[0][0][0], trazos[0][0][1], 15, 'ficha'); // el personaje que se lleva
  const meta = svgEmoji(pareja.meta, ultimo[0], ultimo[1], 15, 'meta');

  const lienzo = svg('svg', { class: 'lienzo-trazo', viewBox: '0 0 100 100', 'aria-hidden': 'true' },
    caminos, guias, progresos, inicios, flecha, meta.nodo, ficha.nodo);

  const hablar = () => ctx.decir(pareja.frase, { idioma: asignatura.idioma });
  const pantalla = el('div.juego-trazar',
    el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
    el('div.zona-trazo', lienzo));
  pantalla.dataset.item = item.id; // lo usa la prueba automática
  pantalla.dataset.frase = pareja.frase; // para las notas del modo prueba
  contenedor.replaceChildren(pantalla);

  return new Promise((resolver) => {
    let s = 0; // trazo actual
    let i = 0; // hasta dónde se ha llegado en ese trazo
    let salidas = 0;
    let dibujando = false;
    let fuera = false;
    let hecho = false;
    senal.addEventListener('abort', () => resolver(null), { once: true });

    const trazo = () => trazos[s];
    let pasos = null;
    const caminar = () => { // el personaje da saltitos mientras avanza
      ficha.nodo.classList.add('camina');
      clearTimeout(pasos);
      pasos = setTimeout(() => ficha.nodo.classList.remove('camina'), 280);
    };

    function pintar() {
      const t = trazo();
      progresos[s].setAttribute('points', puntosTexto(t.slice(0, i + 1)));
      ficha.mover(t[i][0], t[i][1]);
    }

    /** La flechita de «por aquí se empieza», en el inicio del trazo actual. */
    function ponerFlecha() {
      const t = trazo();
      const a = t[0];
      const b = t[Math.min(8, t.length - 1)];
      const grados = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      flecha.setAttribute('transform', `translate(${b[0].toFixed(1)} ${b[1].toFixed(1)}) rotate(${grados.toFixed(0)})`);
      flecha.style.display = '';
    }

    function empezarTrazo() {
      i = 0;
      guias.forEach((g, k) => g.classList.toggle('actual', k === s));
      pintar();
      ponerFlecha();
    }

    function terminarTrazo() {
      i = trazo().length - 1;
      pintar();
      dibujando = false;
      if (s < trazos.length - 1) {
        s++;
        ctx.sonar('estrella');
        empezarTrazo();
      } else {
        ganar();
      }
    }

    function procesar(q) {
      const { dentro, indice } = seguir(trazo(), i, q, tol);
      if (!dentro) {
        if (!fuera) {
          fuera = true;
          salidas++;
          animar(ficha.nodo, 'pulso'); // el personaje espera: se vuelve a poner el dedo junto a él
          if (salidas > SALIDAS_SIN_AYUDA) guias[s].classList.add('ayuda');
        }
        return;
      }
      fuera = false;
      if (indice > i) {
        const antes = i;
        i = indice;
        if (i > 4) flecha.style.display = 'none';
        pintar();
        caminar();
        if (Math.floor(i / 15) > Math.floor(antes / 15)) ctx.sonar('toque');
        if (i >= trazo().length - 3) terminarTrazo();
      }
    }

    lienzo.addEventListener('pointerdown', (e) => {
      if (hecho || esPalma(e)) return;
      e.preventDefault();
      tol = (TOLERANCIA[e.pointerType] ?? 9) * factor;
      caminos.forEach((c) => c.setAttribute('stroke-width', tol * 2));
      const q = aUnidades(lienzo, e);
      // Hay que volver a empezar junto al personaje, donde se quedó.
      if (distancia(q, trazo()[i]) > tol * 2.4) {
        animar(ficha.nodo, 'pulso');
        return;
      }
      dibujando = true;
      fuera = false;
      lienzo.setPointerCapture(e.pointerId);
    });
    lienzo.addEventListener('pointermove', (e) => {
      if (!dibujando || hecho) return;
      const eventos = e.getCoalescedEvents?.();
      for (const ev of eventos?.length ? eventos : [e]) procesar(aUnidades(lienzo, ev));
    });
    const levantar = () => { dibujando = false; };
    lienzo.addEventListener('pointerup', levantar);
    lienzo.addEventListener('pointercancel', levantar);

    async function ganar() {
      hecho = true;
      guias.forEach((g) => g.classList.add('ganado'));
      flecha.style.display = 'none';
      ctx.sonar('acierto');
      ctx.celebrar?.(meta.nodo, { cantidad: 18 });
      animar(meta.nodo, 'pulso');
      await ctx.decir(azar(salidas <= SALIDAS_SIN_AYUDA ? comun.acierto : comun.aciertoTarde));
      await esperar(400, senal);
      resolver({
        item: item.id,
        acierto: salidas <= SALIDAS_SIN_AYUDA,
        intentos: 1 + Math.floor(salidas / (SALIDAS_SIN_AYUDA + 1)),
        confusiones: [],
        modo: 'trazar',
      });
    }

    empezarTrazo();
    hablar();
  });
}
