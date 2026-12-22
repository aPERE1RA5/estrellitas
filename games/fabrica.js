// Juego «fábrica de sílabas»: juntar una consonante con una vocal para formar una sílaba (P + A = «pa»).
//
// Se ve la consonante, grande, a la izquierda y las vocales (A E I O U) a la derecha. Se dice la sílaba («pa»)
// y hay que llevar la consonante a la vocal que la completa (arrastrando con el dedo o el S Pen, o tocando la vocal).
// Al acertar, las dos letras se juntan en una sola ficha, se dice la sílaba y una palabra que empieza así («pa de pato»).
//
// Si se prueba otra vocal, no pasa nada malo: la consonante vuelve y se dice qué sílaba salía («pe»), para que
// aprenda el sonido de cada combinación. Tras el primer fallo, la vocal buena brilla; tras el segundo, las letras se
// juntan solas y se explica (siempre termina bien).
//
// Cada ítem es una sílaba: { "id": "pa", "texto": "PA", "decir": "pa", "consonante": "P", "vocal": "A",
//   "ejemplos": [{ "emoji": "🦆", "palabra": "pato" }] }
// Configuración opcional: "fabrica": { "decir": "Junta las letras para decir {decir}." }
import { el, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { arrastrable, dentroDe } from '../ui/arrastrar.js';
import { crearVisual } from '../ui/visual.js';
import { sabido } from '../core/acierto.js';
import { visualDe } from './elegir.js';
import { rellenar } from '../core/frases.js';

export const VOCALES = ['A', 'E', 'I', 'O', 'U'];
const VOCALES_POR_NIVEL = { 2: 3, 3: 4, 4: 5, 5: 5 }; // dificultad adaptativa: más vocales entre las que elegir
const COLOR_VOCAL = { A: '#ffd9d2', E: '#ffe8b3', I: '#d6f5d6', O: '#d4e8ff', U: '#ead9ff' };

export const fraseFabrica = (asignatura, item) => rellenar(asignatura.fabrica?.decir || 'Junta las letras para decir {decir}.', item);
export const fraseEjemplo = (item, ejemplo) => `${item.decir} de ${ejemplo.palabra}`;

const valida = (it) => typeof it.consonante === 'string' && it.consonante.length === 1 && VOCALES.includes(it.vocal) && !!it.decir && !!it.texto;

export default {
  id: 'fabrica',
  icono: '🧩',
  disponible: true,
  unicos: true,
  maxItems: 5,

  itemsValidos(asignatura) {
    return asignatura.items.filter(valida);
  },

  admite(asignatura) {
    return this.itemsValidos(asignatura).length >= 5;
  },

  admiteItems(asignatura, items) {
    return items.every(valida);
  },

  frases(asignatura) {
    const frases = [];
    for (const it of this.itemsValidos(asignatura)) {
      frases.push(fraseFabrica(asignatura, it), it.decir);
      for (const ej of it.ejemplos || []) frases.push(fraseEjemplo(it, ej));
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
  const cuantas = VOCALES_POR_NIVEL[ctx.opciones] ?? 5;
  const otras = barajar(VOCALES.filter((v) => v !== item.vocal)).slice(0, cuantas - 1);
  const vocales = VOCALES.filter((v) => v === item.vocal || otras.includes(v)); // siempre en orden alfabético
  const silabaDe = (v) => asignatura.items.find((o) => o.consonante === item.consonante && o.vocal === v);

  const ficha = el('div.ficha-consonante', item.consonante);
  ficha.dataset.consonante = item.consonante; // lo usa la prueba automática
  const casillas = vocales.map((v) => {
    const c = el('button.vocal-fab', { type: 'button', 'aria-label': `Vocal ${v}` }, v);
    c.dataset.vocal = v;
    c.style.setProperty('--color', COLOR_VOCAL[v]);
    return c;
  });
  const zonaVocales = el('div.vocales-fab', casillas);
  const mesa = el('div.mesa-fabrica', el('div.sitio-consonante', ficha), zonaVocales);

  const frase = fraseFabrica(asignatura, item);
  const hablar = () => ctx.decir(frase, { idioma: asignatura.idioma });
  const pantalla = el('div.juego-fabrica', el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })), mesa);
  pantalla.dataset.frase = frase; // para las notas del modo prueba
  pantalla.dataset.item = item.id; // lo usa la prueba automática
  contenedor.replaceChildren(pantalla);

  return new Promise((resolver) => {
    let fallos = 0;
    let ocupado = false;
    senal.addEventListener('abort', () => resolver(null), { once: true });

    const buena = () => casillas.find((c) => c.dataset.vocal === item.vocal);
    const quitarPista = () => casillas.forEach((c) => c.classList.remove('pista'));
    function darPista() {
      quitarPista();
      buena().classList.add('pista');
      ctx.decir(azar(comun.pista));
    }
    pantalla.querySelector('.enunciado').append(boton('💡', () => { ctx.marcarPista?.(); darPista(); }, { clase: 'altavoz', etiqueta: 'Pista' }));

    /** Las dos letras se juntan en una sola ficha y se dice la sílaba y una palabra que empieza así. */
    async function unir({ ayudada }) {
      ocupado = true;
      quitarPista();
      const hecha = el('div.silaba-unida', el('span.cons', item.consonante), el('span.voc', { style: `background:${COLOR_VOCAL[item.vocal]}` }, item.vocal));
      hecha.dataset.silaba = item.id;
      const ejemplo = item.ejemplos?.length ? azar(item.ejemplos) : null;
      mesa.replaceChildren(hecha);
      mesa.classList.add('unido');
      ctx.sonar('acierto');
      ctx.celebrar?.(hecha, { cantidad: ayudada ? 8 : 20 });
      animar(hecha, 'pulso');
      await ctx.decir(item.decir, { idioma: asignatura.idioma });
      if (ejemplo) {
        mesa.append(el('div.ejemplo-fab', crearVisual(visualDe('ejemplo.emoji', item, ejemplo, { asignatura: asignatura.id }))));
        await ctx.decir(fraseEjemplo(item, ejemplo), { idioma: asignatura.idioma });
      }
      await ctx.decir(azar(ayudada ? comun.aciertoTarde : comun.acierto));
      await esperar(350, senal);
      resolver({ item: item.id, acierto: sabido(fallos, cuantas), intentos: 1 + fallos, confusiones: [], modo: 'fabrica' });
    }

    async function elegirVocal(casilla) {
      if (ocupado) return;
      if (casilla.dataset.vocal === item.vocal) return unir({ ayudada: fallos > 0 });
      ocupado = true;
      fallos++;
      ctx.sonar('casi');
      animar(casilla, 'casi');
      const salida = silabaDe(casilla.dataset.vocal);
      if (salida) await ctx.decir(salida.decir, { idioma: asignatura.idioma }); // lo que dice con esa vocal
      if (senal.aborted) return;
      if (fallos >= 2) return unir({ ayudada: true }); // se juntan solas y se explica
      await ctx.decir(azar(comun.fabricaCasi));
      darPista();
      ocupado = false;
    }

    casillas.forEach((c) => c.addEventListener('click', () => elegirVocal(c)));
    arrastrable(ficha, {
      puede: () => !ocupado,
      alSoltar: (ev, { movido }) => {
        if (!movido) return;
        const destino = casillas.find((c) => dentroDe(ev, c, 14));
        if (destino) elegirVocal(destino);
      },
    });

    hablar();
  });
}
