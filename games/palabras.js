// Juego «palabras»: formar una palabra con letras, bajo su dibujo.
//
// Se ve un dibujo (el sol, el gato, la corona…) y debajo, huecos vacíos: uno por letra. Abajo hay letras
// sueltas (las de la palabra y alguna de más). Se arrastran con el dedo o el S Pen a su hueco (o se tocan:
// van solas a su sitio si les toca). Cada letra que se coloca se dice en voz alta y, al completar la palabra,
// se dice entera. Si una letra no va ahí, vuelve con su grupo sin ningún castigo; tras dos intentos, el hueco
// y la letra que tocan laten en dorado.
//
// Cada ítem es una palabra: { "id": "sol", "texto": "SOL", "decir": "sol", "emoji": "☀️" } (texto en mayúsculas,
// solo letras del abecedario español). La dificultad adaptativa elige la longitud: de 3 letras a 6.
// Configuración opcional en la asignatura: "palabras": { "distractores": 2 }  (letras de más que sobran).
import { el, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { crearVisual } from '../ui/visual.js';
import { arrastrable, dentroDe } from '../ui/arrastrar.js';
import { visualDe } from './elegir.js';
import { ABECEDARIO, nombreDeLetra } from '../core/numeros.js';

const LETRAS = new Set(ABECEDARIO.map((l) => l.letra));
const MAX_LETRAS_POR_NIVEL = { 2: 3, 3: 4, 4: 6, 5: 9 }; // dificultad adaptativa: palabras más largas cuanto mejor va
const DELTA_DISTRACTORES = { 2: -1, 3: 0, 4: 1, 5: 2 };

export const fraseForma = (item) => `Forma la palabra ${item.decir}.`;

const valida = (it) => typeof it.texto === 'string' && it.texto.length >= 2 && [...it.texto].every((c) => LETRAS.has(c)) && !!it.emoji;

export default {
  id: 'palabras',
  icono: '🔤',
  disponible: true,
  unicos: true,
  maxItems: 5,

  /** Palabras con las que se puede jugar; con `opciones` (nivel), solo las de longitud adecuada. */
  itemsValidos(asignatura, { opciones } = {}) {
    const max = MAX_LETRAS_POR_NIVEL[opciones] ?? Infinity;
    return asignatura.items.filter((it) => valida(it) && it.texto.length <= max);
  },

  admite(asignatura) {
    return this.itemsValidos(asignatura).length >= 3;
  },

  admiteItems(asignatura, items) {
    return items.every(valida);
  },

  frases(asignatura) {
    const frases = [];
    for (const it of this.itemsValidos(asignatura)) frases.push(fraseForma(it), it.decir);
    const usadas = new Set(this.itemsValidos(asignatura).flatMap((it) => [...it.texto]));
    frases.push(...[...usadas].map(nombreDeLetra));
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
  const letras = [...item.texto];
  const nDistractores = Math.max(0, (asignatura.palabras?.distractores ?? 2) + (DELTA_DISTRACTORES[ctx.opciones] ?? 0));
  const distractores = barajar(ABECEDARIO.map((l) => l.letra).filter((l) => !letras.includes(l))).slice(0, nDistractores);

  const huecos = letras.map((letra) => {
    const h = el('div.hueco-letra');
    h.dataset.esperada = letra; // lo usa la prueba automática
    return h;
  });
  const fichas = barajar([...letras, ...distractores]).map((letra) => {
    const f = el('div.ficha-letra', letra);
    f.dataset.letra = letra; // lo usa la prueba automática
    return f;
  });

  // Guía según el nivel: con el nivel más bajo cada hueco muestra su letra en tenue (como calcar); con el medio, solo la primera.
  huecos.forEach((h, k) => {
    if (ctx.opciones <= 2 || (ctx.opciones === 3 && k === 0)) h.append(el('span.fantasma-letra', h.dataset.esperada));
  });
  fichas.forEach((f, k) => {
    f.classList.add('rebota');
    f.style.setProperty('--i', k);
  });
  const frase = fraseForma(item);
  const hablar = () => ctx.decir(frase, { idioma: asignatura.idioma });
  const dibujo = el('div.estimulo', crearVisual(visualDe('emoji', item, undefined, { asignatura: asignatura.id })));
  const zonaHuecos = el('div.huecos-letras', huecos);
  const pantalla = el('div.juego-palabras',
    el('div.enunciado', dibujo, boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
    zonaHuecos,
    el('div.fichas-letras', fichas));
  pantalla.dataset.frase = frase; // para las notas del modo prueba
  contenedor.replaceChildren(pantalla);

  return new Promise((resolver) => {
    let puestas = 0;
    let fallos = 0;
    senal.addEventListener('abort', () => resolver(null), { once: true });

    const huecoLibre = (letra) => huecos.find((h) => !h.classList.contains('lleno') && h.dataset.esperada === letra);

    function poner(ficha, hueco) {
      hueco.append(ficha);
      hueco.classList.add('lleno');
      ficha.classList.add('puesta');
      huecos.concat(fichas).forEach((x) => x.classList.remove('pista'));
      ctx.sonar('toque');
      ctx.decir(nombreDeLetra(ficha.dataset.letra), { idioma: asignatura.idioma });
      if (++puestas === letras.length) terminar();
    }

    // Pista (también a demanda con el 💡, sin contar como fallo): el primer hueco libre y las letras que sirven laten en dorado.
    function darPista() {
      const libre = huecos.find((h) => !h.classList.contains('lleno'));
      huecos.concat(fichas).forEach((x) => x.classList.remove('pista'));
      libre?.classList.add('pista');
      fichas.filter((f) => !f.classList.contains('puesta') && f.dataset.letra === libre?.dataset.esperada)
        .forEach((f) => f.classList.add('pista'));
      ctx.decir(comun.pista);
    }
    pantalla.querySelector('.enunciado').append(boton('💡', () => { ctx.marcarPista?.(); darPista(); }, { clase: 'altavoz', etiqueta: 'Pista' }));

    function equivocar(ficha) {
      fallos++;
      ctx.sonar('casi');
      animar(ficha, 'casi');
      if (fallos >= 1) {
        darPista(); // ya tras el primer fallo se guía
      } else {
        ctx.decir(comun.palabrasCasi);
      }
    }

    function alSoltar(ficha, ev, { movido }) {
      const letra = ficha.dataset.letra;
      if (!movido) {
        // Un toque: si la letra hace falta, va sola a su hueco.
        const libre = huecoLibre(letra);
        if (libre) poner(ficha, libre);
        else equivocar(ficha);
        return;
      }
      const hueco = huecos.find((h) => !h.classList.contains('lleno') && dentroDe(ev, h, 14));
      if (!hueco) return; // soltada fuera de los huecos: se queda con las demás
      if (hueco.dataset.esperada === letra) poner(ficha, hueco);
      else equivocar(ficha);
    }

    for (const ficha of fichas) {
      arrastrable(ficha, {
        puede: () => !ficha.classList.contains('puesta'),
        alSoltar: (ev, o) => alSoltar(ficha, ev, o),
      });
    }

    async function terminar() {
      ctx.sonar('acierto');
      ctx.celebrar?.(zonaHuecos, { cantidad: 20 });
      await ctx.decir(item.decir, { idioma: asignatura.idioma }); // la palabra entera
      await ctx.decir(azar(comun.acierto));
      await esperar(350, senal);
      resolver({ item: item.id, acierto: fallos <= 1, intentos: 1 + fallos, confusiones: [], modo: 'palabras' });
    }

    hablar();
  });
}
