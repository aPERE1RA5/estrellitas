// Juego «unir puntos»: unir los puntos en orden (1, 2, 3… o A, B, C…) y descubrir el dibujo sorpresa.
//
// Se puede ARRASTRAR con el dedo o el S Pen desde un punto al siguiente (una goma elástica sigue al
// puntero), o simplemente TOCAR cada punto en orden. Cada punto se dice en voz alta («uno», «dos»…; o el
// nombre de la letra). Al unir el último, el dibujo se cierra, se rellena de color, aparece su dibujo
// y se dice qué es: «¡Es una corona!».
//
// Nunca se castiga: si toca un punto que no es, se sacude un poco y el siguiente late en dorado (ayuda,
// con su nombre en voz alta). La ayuda también aparece sola si tarda mucho en decidirse.
//
// Cada ítem de la asignatura es un dibujo:
//   { "id": "corona", "decir": "una corona", "emoji": "👑", "color": "#ffca28",
//     "etiquetas": "letras",           // opcional: A, B, C… en vez de 1, 2, 3…
//     "emojiPos": [50, 76], "emojiTam": 20,   // opcional: dónde y de qué tamaño sale el dibujo final
//     "puntos": [[14, 80], [14, 38], …] }   // en orden, en una caja de 0 a 100 (mínimo 9 de separación)
import { el, boton, esperar, azar, svg, aUnidades } from '../ui/dom.js';
import { svgEmoji } from '../ui/ilustraciones.js';
import { distancia, puntoCercano, centro } from '../core/geometria.js';
import { esPalma } from '../ui/lapiz.js';
import { NUMEROS, ABECEDARIO } from '../core/numeros.js';

const RADIO_PUNTO = 5;
const RADIO_TOQUE = 8; // zona donde cuenta un toque (más grande que el punto)
const SEGUNDOS_AYUDA = 9;

const valido = (it) => Array.isArray(it.puntos) && it.puntos.length >= 4
  && it.puntos.length <= (it.etiquetas === 'letras' ? ABECEDARIO.length : NUMEROS.length);

export const fraseBusca = (letras, nombre) => (letras ? `Busca la ${nombre}.` : `Busca el ${nombre}.`);

export default {
  id: 'unir-puntos',
  icono: '🔢',
  disponible: true,
  unicos: true,
  maxItems: 3,

  itemsValidos(asignatura) {
    return asignatura.items.filter(valido);
  },

  admite(asignatura) {
    return this.itemsValidos(asignatura).length >= 2;
  },

  admiteItems(asignatura, items) {
    return items.every(valido);
  },

  frases(asignatura) {
    const frases = [];
    for (const it of this.itemsValidos(asignatura)) {
      const letras = it.etiquetas === 'letras';
      frases.push(`¡Es ${it.decir}!`);
      for (let k = 0; k < it.puntos.length; k++) {
        const nombre = letras ? ABECEDARIO[k].decir : NUMEROS[k];
        frases.push(nombre, fraseBusca(letras, nombre));
      }
    }
    return frases;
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
  const puntos = item.puntos;
  const n = puntos.length;
  const letras = item.etiquetas === 'letras';
  const etiqueta = (k) => (letras ? ABECEDARIO[k].letra : String(k + 1));
  const nombre = (k) => (letras ? ABECEDARIO[k].decir : NUMEROS[k]);

  const relleno = svg('polygon', { class: 'pt-relleno', points: puntos.map((p) => p.join(',')).join(' '), fill: item.color || '#ffd54f' });
  const lineas = svg('g', { class: 'pt-lineas' });
  const goma = svg('line', { class: 'pt-goma', x1: 0, y1: 0, x2: 0, y2: 0, style: 'display:none' });
  const [cx, cy] = item.emojiPos || centro(puntos); // dónde aparece el dibujo final (por defecto, el centro)
  const emoji = svgEmoji(item.emoji || '⭐', cx, cy, (item.emojiTam || 22) * 1.15, 'pt-emoji'); // el dibujo que aparece al final
  const bolas = puntos.map(([x, y], k) => svg('g', { class: 'pt-punto', 'data-n': k + 1 },
    svg('circle', { class: 'pt-bola', cx: x, cy: y, r: RADIO_PUNTO }),
    svg('text', {
      class: 'pt-etiqueta', x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': letras ? 5.6 : 5,
    }, etiqueta(k))));
  const lienzo = svg('svg', { class: 'lienzo-puntos', viewBox: '0 0 100 100', 'aria-hidden': 'true' },
    relleno, lineas, goma, emoji.nodo, bolas);

  const hablar = () => ctx.decir(comun.puntosIntro, { idioma: asignatura.idioma });
  const pantalla = el('div.juego-puntos',
    el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
    el('div.zona-trazo', lienzo));
  pantalla.dataset.item = item.id; // lo usa la prueba automática
  pantalla.dataset.frase = comun.puntosIntro; // para las notas del modo prueba
  contenedor.replaceChildren(pantalla);

  return new Promise((resolver) => {
    let ultimo = -1; // el último punto unido
    let fallos = 0;
    let ayudas = 0;
    let arrastrando = false;
    let hecho = false;
    let temporizador = null;
    senal.addEventListener('abort', () => {
      clearTimeout(temporizador);
      resolver(null);
    }, { once: true });

    const linea = (a, b) => svg('line', { class: 'pt-linea', x1: puntos[a][0], y1: puntos[a][1], x2: puntos[b][0], y2: puntos[b][1] });

    function armarAyuda() {
      clearTimeout(temporizador);
      temporizador = setTimeout(() => {
        if (hecho || senal.aborted) return;
        ayudas++;
        ayudar();
        armarAyuda();
      }, SEGUNDOS_AYUDA * 1000);
    }

    /** El siguiente punto late en dorado y se dice cuál es. */
    function ayudar() {
      const k = ultimo + 1;
      bolas.forEach((b, i) => b.classList.toggle('siguiente', i === k));
      ctx.decir(fraseBusca(letras, nombre(k)), { idioma: asignatura.idioma });
    }

    function conectar(k) {
      if (k > 0) lineas.append(linea(k - 1, k));
      bolas[k].classList.add('hecho');
      bolas.forEach((b) => b.classList.remove('siguiente'));
      ultimo = k;
      ctx.sonar('toque');
      ctx.decir(nombre(k), { idioma: asignatura.idioma });
      armarAyuda();
      if (k === n - 1) terminar();
    }

    function fallo(k) {
      fallos++;
      ctx.sonar('casi');
      bolas[k].classList.add('sacude');
      setTimeout(() => bolas[k].classList.remove('sacude'), 450);
      ayudar();
    }

    const moverGoma = (q) => {
      goma.setAttribute('x1', puntos[ultimo][0]);
      goma.setAttribute('y1', puntos[ultimo][1]);
      goma.setAttribute('x2', q[0]);
      goma.setAttribute('y2', q[1]);
      goma.style.display = '';
    };

    lienzo.addEventListener('pointerdown', (e) => {
      if (hecho || esPalma(e)) return;
      e.preventDefault();
      const q = aUnidades(lienzo, e);
      const k = puntoCercano(puntos, q, RADIO_TOQUE);
      if (k === ultimo + 1) conectar(k);
      else if (k >= 0 && k !== ultimo && !bolas[k].classList.contains('hecho')) fallo(k);
      // Desde el último punto unido se puede arrastrar hasta el siguiente.
      if (!hecho && ultimo >= 0 && distancia(q, puntos[ultimo]) <= RADIO_TOQUE * 1.5) {
        arrastrando = true;
        lienzo.setPointerCapture(e.pointerId);
        moverGoma(q);
      }
    });
    lienzo.addEventListener('pointermove', (e) => {
      if (!arrastrando || hecho) return;
      const q = aUnidades(lienzo, e);
      moverGoma(q);
      if (puntoCercano(puntos, q, RADIO_TOQUE * 0.85) === ultimo + 1) {
        conectar(ultimo + 1);
        if (!hecho) moverGoma(q);
      }
    });
    const soltar = () => {
      arrastrando = false;
      goma.style.display = 'none';
    };
    lienzo.addEventListener('pointerup', soltar);
    lienzo.addEventListener('pointercancel', soltar);

    async function terminar() {
      hecho = true;
      arrastrando = false;
      goma.style.display = 'none';
      clearTimeout(temporizador);
      if (item.cerrado !== false) lineas.append(linea(n - 1, 0));
      relleno.classList.add('visible');
      emoji.nodo.classList.add('visible');
      ctx.sonar('acierto');
      ctx.celebrar?.(lienzo, { cantidad: 24 });
      await ctx.decir(`¡Es ${item.decir}!`, { idioma: asignatura.idioma });
      await esperar(1400, senal); // un momento para disfrutar del dibujo
      const fallosTotales = fallos + ayudas;
      resolver({ item: item.id, acierto: fallosTotales <= 1, intentos: 1 + fallosTotales, confusiones: [], modo: 'unir-puntos' });
    }

    armarAyuda();
    hablar();
  });
}
