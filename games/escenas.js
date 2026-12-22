// Juego «escenas» (nociones espaciales): «Busca la imagen en la que el gato está encima de la caja».
//
// Se ven varias escenitas (el animal y la caja en distinta posición) y hay que tocar la que cuadra con lo que se dice.
// Es el camino inverso de «lugar» (allí se coloca el animal; aquí se reconoce dónde está). Cubre encima/debajo/dentro/izquierda/
// derecha, cerca/lejos y delante/detrás. Las escenas que se ofrecen son siempre del mismo grupo (cerca y lejos no se mezclan con
// derecha, que también está «cerca»), y a más nivel hay más escenas entre las que elegir.
//
// Si se toca otra escena: «casi» (sin castigo) y se repite la pregunta; al segundo fallo la buena late en dorado, se dice
// la frase completa y se sigue. Cada ítem: { "id": "arriba", "decir": "arriba",
//   "escena": { "grupo": "a", "frase": "encima de", "ancla": [50, 66, 42], "animal": [50, 24, 30], "delante": true } }
//   (posiciones [x, y, tamaño] en una caja de 0 a 100; "delante" = el animal se dibuja por delante de la caja).
// Usa los animales y la caja de la clave "lugar" de la asignatura.
import { el, boton, esperar, azar, barajar, animar, svg } from '../ui/dom.js';
import { svgEmoji } from '../ui/ilustraciones.js';
import { sabido } from '../core/acierto.js';

const OPCIONES_POR_NIVEL = { 2: 3, 3: 4, 4: 5, 5: 5 };
/** Con qué otras escenas se puede comparar: las de su grupo o, si lleva «con», solo esas (fuera ↔ dentro: arriba o al lado también es «fuera»). */
export const rivalesDe = (asignatura, it) => asignatura.items.filter((o) => o.id !== it.id && valida(o)
  && (it.escena.con ? it.escena.con.includes(o.id) : o.escena.grupo === it.escena.grupo));
const valida = (it) => !!it.escena?.frase && !!it.escena.grupo && Array.isArray(it.escena.ancla) && Array.isArray(it.escena.animal);

export const fraseEscena = (animal, it) => `Busca la imagen en la que ${animal.nombre} está ${it.escena.frase} la caja.`;
export const fraseDicha = (animal, it) => `${animal.nombre[0].toUpperCase()}${animal.nombre.slice(1)} está ${it.escena.frase} la caja.`;

/** Dibuja una escenita (SVG de 100×100) con el animal y la caja puestos como dice el ítem. */
export function dibujarEscena(it, animal, ancla) {
  const { ancla: a, animal: b, delante } = it.escena;
  const caja = svgEmoji(ancla, a[0], a[1], a[2]).nodo;
  const bicho = svgEmoji(animal.emoji, b[0], b[1], b[2]).nodo;
  return svg('svg', { class: 'mini-escena', viewBox: '0 0 100 100', 'aria-hidden': 'true' },
    svg('rect', { x: 2, y: 2, width: 96, height: 96, rx: 12, fill: '#f6f3ff', stroke: '#d6ccf5', 'stroke-width': 2 }),
    ...(delante === false ? [bicho, caja] : [caja, bicho]));
}

export default {
  id: 'escenas',
  icono: '🖼️',
  disponible: true,
  unicos: true,
  maxItems: 5,

  itemsValidos(asignatura) {
    return asignatura.items.filter((it) => valida(it) && rivalesDe(asignatura, it).length >= 1);
  },

  admite(asignatura) {
    return (asignatura.lugar?.animales?.length || 0) >= 3 && this.itemsValidos(asignatura).length >= 3;
  },

  admiteItems(asignatura, items) {
    return items.every(valida);
  },

  frases(asignatura) {
    const f = [];
    for (const it of this.itemsValidos(asignatura)) for (const a of asignatura.lugar.animales) f.push(fraseEscena(a, it), fraseDicha(a, it));
    return f;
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
  const animal = azar(asignatura.lugar.animales);
  const ancla = asignatura.lugar.ancla || '📦';
  const otros = barajar(rivalesDe(asignatura, item));
  const cuantas = Math.min(otros.length + 1, OPCIONES_POR_NIVEL[ctx.opciones] ?? 3);
  const opciones = barajar([item, ...otros.slice(0, cuantas - 1)]);

  let elegir = () => {}; // se define dentro de la promesa (necesita resolver)
  const botones = opciones.map((it) => {
    const b = boton(dibujarEscena(it, animal, ancla), () => elegir(it, b), { clase: 'opcion-escena', etiqueta: 'Escena' });
    b.dataset.escena = it.id; // lo usa la prueba automática
    return b;
  });
  const frase = fraseEscena(animal, item);
  const hablar = () => ctx.decir(frase, { idioma: asignatura.idioma });
  const pantalla = el('div.juego-escenas',
    el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
    el('div.opciones-escena', botones));
  pantalla.dataset.frase = frase; // para las notas del modo prueba
  pantalla.dataset.escena = item.id; // lo usa la prueba automática
  contenedor.replaceChildren(pantalla);

  return new Promise((resolver) => {
    let fallos = 0;
    let ocupado = false;
    const confusiones = new Set();
    senal.addEventListener('abort', () => resolver(null), { once: true });

    elegir = async (it, boton) => {
      if (ocupado) return;
      ocupado = true;
      if (it.id === item.id) {
        boton.classList.add('correcta');
        ctx.sonar('acierto');
        ctx.celebrar?.(boton, { cantidad: 16 });
        await ctx.decir(fraseDicha(animal, item), { idioma: asignatura.idioma });
        await ctx.decir(azar(comun.acierto));
        await esperar(350, senal);
        return resolver({ item: item.id, acierto: sabido(fallos, cuantas), intentos: 1 + fallos, confusiones: [...confusiones], modo: 'escenas' });
      }
      fallos++;
      confusiones.add(it.id);
      ctx.sonar('casi');
      animar(boton, 'casi');
      if (fallos >= 2) {
        const buena = botones.find((b) => b.dataset.escena === item.id);
        buena.classList.add('pista');
        await ctx.decir(comun.lugarMira);
        await ctx.decir(fraseDicha(animal, item), { idioma: asignatura.idioma });
        await esperar(500, senal);
        return resolver({ item: item.id, acierto: false, intentos: 1 + fallos, confusiones: [...confusiones], modo: 'escenas' });
      }
      ocupado = false; // se puede volver a elegir mientras se oye el ánimo
      ctx.decir(comun.lugarCasi);
    };

    hablar();
  });
}
